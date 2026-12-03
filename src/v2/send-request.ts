import { parseRetryAfterMs } from '../errors';
import { backoffMs, randomId, sleep } from '../track';
import { connectionError, errorFromResponse, ZernioV2Error } from './errors';
import type { OperationSpec, RequestInput, V2Connection } from './types';

const MAX_RETRY_WAIT_MS = 60_000;
const UNSENT_NETWORK_CODES = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN']);

export interface SentResponse<TData> {
  data: TData;
  headers: Headers;
}

interface PreparedRequest {
  url: string;
  init: RequestInit;
  replaySafe: boolean;
  binary: boolean;
}

type Outcome =
  | { kind: 'ok'; sent: SentResponse<unknown> }
  | { kind: 'refused'; error: ZernioV2Error; retryAfterMs: number | undefined }
  | { kind: 'unsent'; error: ZernioV2Error }
  | { kind: 'lost'; error: ZernioV2Error };

export async function sendRequest<TData>({ connection, operation, input }: {
  connection: V2Connection;
  operation: OperationSpec;
  input: RequestInput | undefined;
}): Promise<SentResponse<TData>> {
  const prepared = prepareRequest({ connection, operation, input });
  const timeout = input?.timeout === undefined ? connection.timeout : normalizeTimeout(input.timeout);
  const signal = input?.signal;
  for (let attempt = 1; ; attempt++) {
    const outcome = await attemptOnce({ connection, prepared, timeout, signal });
    if (outcome.kind === 'ok') return outcome.sent as SentResponse<TData>;
    const waitMs = retryWaitMs({ outcome, attempt, maxRetries: connection.maxRetries, replaySafe: prepared.replaySafe });
    if (waitMs === undefined) throw outcome.error;
    await sleep({ ms: waitMs, signal });
  }
}

export function normalizeTimeout(timeout: number): number | undefined {
  return timeout > 0 && Number.isFinite(timeout) ? Math.min(Math.ceil(timeout), 2 ** 31 - 1) : undefined;
}

function prepareRequest({ connection, operation, input }: {
  connection: V2Connection;
  operation: OperationSpec;
  input: RequestInput | undefined;
}): PreparedRequest {
  const url = `${connection.baseURL.replace(/\/+$/, '')}${resolvePath(operation.path, input?.path)}${queryString(input?.query)}`;
  const headers = mergeHeaders([{ Accept: 'application/json' }, connection.headers, input?.headers]);
  setHeader(headers, ['Authorization', `Bearer ${connection.apiKey()}`]);
  const callerKey = input?.idempotencyKey ?? idempotencyKeyOf(input?.headers);
  const idempotencyKey = callerKey ?? (operation.idempotencyRequired ? randomId() : undefined);
  if (idempotencyKey !== undefined) setHeader(headers, ['Idempotency-Key', idempotencyKey]);
  const init: RequestInit = { method: operation.method, headers };
  if (input?.body !== undefined) {
    setHeader(headers, ['Content-Type', 'application/json']);
    init.body = JSON.stringify(input.body);
  }
  return {
    url,
    init,
    replaySafe: operation.method === 'GET' || operation.idempotencyRequired === true || callerKey !== undefined,
    binary: operation.binary === true,
  };
}

function resolvePath(template: string, params: Record<string, unknown> | undefined): string {
  return template.replace(/\{([^}]+)\}/g, (_match, name: string) => {
    const value = params?.[name];
    const segment = value === undefined || value === null ? '' : String(value);
    if (['', '.', '..'].includes(segment)) {
      throw new ZernioV2Error({
        status: 0,
        code: 'invalid_path_parameter',
        type: 'invalid_request_error',
        message: `Path parameter "${name}" cannot be missing, empty, "." or "..".`,
        retryable: false,
        param: name,
      });
    }
    return encodeURIComponent(segment);
  });
}

function queryString(query: Record<string, unknown> | undefined): string {
  if (!query) return '';
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined && item !== null) params.append(name, String(item));
    }
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

function idempotencyKeyOf(headers: Record<string, string> | undefined): string | undefined {
  const entry = Object.entries(headers ?? {}).find(([name]) => name.toLowerCase() === 'idempotency-key');
  return entry?.[1];
}

function mergeHeaders(sources: Array<Record<string, string> | undefined>): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const source of sources) {
    for (const entry of Object.entries(source ?? {})) setHeader(merged, entry);
  }
  return merged;
}

function setHeader(headers: Record<string, string>, [name, value]: [string, string]): void {
  for (const existing of Object.keys(headers)) {
    if (existing.toLowerCase() === name.toLowerCase()) delete headers[existing];
  }
  headers[name] = value;
}

async function attemptOnce({ connection, prepared, timeout, signal }: {
  connection: V2Connection;
  prepared: PreparedRequest;
  timeout: number | undefined;
  signal: AbortSignal | undefined;
}): Promise<Outcome> {
  const doFetch = connection.fetch ?? globalThis.fetch;
  if (typeof doFetch !== 'function') throw new Error('client.v2 needs fetch: run on Node 18+ or pass the fetch client option.');
  const deadline = startDeadline({ timeout, signal });
  try {
    const response = await doFetch(prepared.url, { ...prepared.init, signal: deadline.signal });
    if (!response.ok) return await refusal(response);
    const data = await readSuccessBody(response, prepared.binary);
    return { kind: 'ok', sent: { data, headers: response.headers } };
  } catch (error) {
    if (signal?.aborted) throw signal.reason;
    if (error instanceof ZernioV2Error) throw error;
    const timedOut = deadline.signal.aborted;
    const failure = connectionError({ timedOut, replaySafe: prepared.replaySafe, cause: error });
    return !timedOut && neverLeft(error) ? { kind: 'unsent', error: failure } : { kind: 'lost', error: failure };
  } finally {
    deadline.clear();
  }
}

interface Deadline {
  signal: AbortSignal;
  clear: () => void;
}

export function startDeadline({ timeout, signal, reason }: {
  timeout: number | undefined;
  signal: AbortSignal | undefined;
  reason?: () => unknown;
}): Deadline {
  const controller = new AbortController();
  const abortFromCaller = () => controller.abort(signal?.reason);
  if (signal?.aborted) controller.abort(signal.reason);
  else signal?.addEventListener('abort', abortFromCaller, { once: true });
  const timer = timeout === undefined
    ? undefined
    : setTimeout(() => controller.abort(reason ? reason() : new DOMException('The operation timed out.', 'TimeoutError')), timeout);
  return {
    signal: controller.signal,
    clear: () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abortFromCaller);
    },
  };
}

async function refusal(response: Response): Promise<Outcome> {
  const body = await readJsonOrUndefined(response);
  const error = errorFromResponse({ response, body });
  const askedSeconds = error.details?.['retryAfterSeconds'];
  const retryAfterMs = parseRetryAfterMs(response.headers) ?? (typeof askedSeconds === 'number' ? askedSeconds * 1000 : undefined);
  return { kind: 'refused', error, retryAfterMs };
}

async function readJsonOrUndefined(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

async function readSuccessBody(response: Response, binary: boolean): Promise<unknown> {
  if (binary) return response.blob();
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function neverLeft(error: unknown): boolean {
  const code = ((error as { cause?: unknown } | undefined)?.cause as { code?: unknown } | undefined)?.code;
  return error instanceof TypeError && typeof code === 'string' && UNSENT_NETWORK_CODES.has(code);
}

function retryWaitMs({ outcome, attempt, maxRetries, replaySafe }: {
  outcome: Exclude<Outcome, { kind: 'ok' }>;
  attempt: number;
  maxRetries: number;
  replaySafe: boolean;
}): number | undefined {
  if (attempt > maxRetries) return undefined;
  if (outcome.kind === 'unsent') return backoffMs(attempt);
  if (outcome.kind === 'lost') return replaySafe ? backoffMs(attempt) : undefined;
  const retryable = replaySafe ? isRetryableRefusal(outcome.error) : refusedBeforeAnyWork(outcome.error);
  if (!retryable) return undefined;
  if (outcome.retryAfterMs === undefined) return backoffMs(attempt);
  return outcome.retryAfterMs <= MAX_RETRY_WAIT_MS ? outcome.retryAfterMs : undefined;
}

function isRetryableRefusal(error: ZernioV2Error): boolean {
  return error.retryable || error.status === 429 || error.status === 503;
}

function refusedBeforeAnyWork(error: ZernioV2Error): boolean {
  return error.status === 429 && typeof error.details?.['scope'] === 'string';
}
