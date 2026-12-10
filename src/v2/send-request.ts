import { parseRetryAfterMs } from '../errors';
import { randomId, sleep } from '../track';
import { cancelledError, connectionError, deadlineExceededError, errorFromResponse, ZernioV2Error } from './errors';
import { startBudget, type CallBudget } from './call-budget';
import { observersFor, type CallObservers } from './call-observers';
import { decideRetry, type AttemptFailure, type RetryDecision } from './retry-decision';
import type { OperationSpec, RequestInput, V2Connection } from './types';

const UNSENT_NETWORK_CODES = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN']);

export interface SentResponse<TData> {
  data: TData;
  status: number;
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
  | { kind: 'cancelled'; reason: unknown }
  | AttemptFailure;

interface Call {
  connection: V2Connection;
  prepared: PreparedRequest;
  signal: AbortSignal | undefined;
  timeout: number | undefined;
  maxRetries: number;
  budget: CallBudget;
  observers: CallObservers;
}

export async function sendRequest<TData>({ connection, operationId, operation, input }: {
  connection: V2Connection;
  operationId: string;
  operation: OperationSpec;
  input: RequestInput | undefined;
}): Promise<SentResponse<TData>> {
  const call = startCall({ connection, operationId, operation, input });
  let lastFinished: ZernioV2Error | undefined;
  for (let attempt = 1; ; attempt++) {
    const window = call.budget.attemptWindow(call.timeout);
    if (window.exhausted) throw deadlineExceededError({ deadlineMs: call.budget.deadlineMs, cause: lastFinished, requestId: lastFinished?.requestId ?? null });
    const outcome = await attemptOnce({ connection, prepared: call.prepared, timeout: window.timeout, signal: call.signal });
    if (outcome.kind === 'ok') return finishCall({ call, attempt, sent: outcome.sent }) as SentResponse<TData>;
    if (outcome.kind === 'cancelled') throw cancelCall({ call, attempt, lastFinished, reason: outcome.reason });
    if (window.cutsAttempt && outcome.error.code === 'timeout') throw cutByDeadline({ call, attempt, error: outcome.error, lastFinished });
    const waitMs = planRetry({ call, attempt, failure: outcome });
    lastFinished = outcome.error;
    await waitBeforeRetry({ call, waitMs, lastFinished });
  }
}

export function normalizeMaxRetries(maxRetries: number | undefined): number | undefined {
  return maxRetries !== undefined && Number.isFinite(maxRetries) && maxRetries >= 0 ? Math.floor(maxRetries) : undefined;
}

function startCall({ connection, operationId, operation, input }: {
  connection: V2Connection;
  operationId: string;
  operation: OperationSpec;
  input: RequestInput | undefined;
}): Call {
  return {
    connection,
    prepared: prepareRequest({ connection, operation, input }),
    signal: input?.signal,
    timeout: input?.timeout === undefined ? connection.timeout : normalizeTimeout(input.timeout),
    maxRetries: normalizeMaxRetries(input?.maxRetries) ?? connection.maxRetries,
    budget: startBudget(input?.deadline === undefined ? connection.deadline : normalizeTimeout(input.deadline)),
    observers: observersFor({ operationId, connection, input }),
  };
}

function finishCall({ call, attempt, sent }: { call: Call; attempt: number; sent: SentResponse<unknown> }): SentResponse<unknown> {
  const requestId = sent.headers.get('x-request-id');
  call.observers.attempt({ attempt, status: sent.status, code: null, requestId, retryable: false, retry: false, reason: 'success', waitMs: null });
  call.observers.response({ status: sent.status, requestId, headers: sent.headers });
  return sent;
}

function cancelCall({ call, attempt, lastFinished, reason }: {
  call: Call;
  attempt: number;
  lastFinished: ZernioV2Error | undefined;
  reason: unknown;
}): unknown {
  call.observers.attempt({ attempt, status: 0, code: 'cancelled', requestId: null, retryable: false, retry: false, reason: 'cancelled', waitMs: null });
  return lastFinished ? cancelledError(lastFinished) : reason;
}

function cutByDeadline({ call, attempt, error, lastFinished }: {
  call: Call;
  attempt: number;
  error: ZernioV2Error;
  lastFinished: ZernioV2Error | undefined;
}): ZernioV2Error {
  call.observers.attempt(failureReport({ attempt, error, decision: { retry: false, reason: 'deadline_exceeded' } }));
  return deadlineExceededError({ deadlineMs: call.budget.deadlineMs, cause: error, requestId: lastFinished?.requestId ?? null });
}

function planRetry({ call, attempt, failure }: { call: Call; attempt: number; failure: AttemptFailure }): number {
  const decision = withinBudget({
    budget: call.budget,
    decision: decideRetry({ failure, attempt, maxRetries: call.maxRetries, replaySafe: call.prepared.replaySafe }),
  });
  call.observers.attempt(failureReport({ attempt, error: failure.error, decision }));
  if (decision.retry) return decision.waitMs;
  if (decision.reason !== 'deadline_exceeded') throw failure.error;
  throw deadlineExceededError({ deadlineMs: call.budget.deadlineMs, cause: failure.error, requestId: failure.error.requestId });
}

function withinBudget({ budget, decision }: { budget: CallBudget; decision: RetryDecision }): RetryDecision {
  return decision.retry && !budget.allowsWait(decision.waitMs) ? { retry: false, reason: 'deadline_exceeded' } : decision;
}

function failureReport({ attempt, error, decision }: { attempt: number; error: ZernioV2Error; decision: RetryDecision }) {
  return {
    attempt,
    status: error.status,
    code: error.code,
    requestId: error.requestId,
    retryable: error.retryable,
    retry: decision.retry,
    reason: decision.reason,
    waitMs: decision.retry ? decision.waitMs : null,
  };
}

async function waitBeforeRetry({ call, waitMs, lastFinished }: { call: Call; waitMs: number; lastFinished: ZernioV2Error }): Promise<void> {
  try {
    await sleep({ ms: waitMs, signal: call.signal });
  } catch {
    throw cancelledError(lastFinished);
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
    replaySafe: operation.method === 'GET' || operation.idempotencyRequired === true,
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
    return { kind: 'ok', sent: { data, status: response.status, headers: response.headers } };
  } catch (error) {
    if (signal?.aborted) return { kind: 'cancelled', reason: signal.reason };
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
