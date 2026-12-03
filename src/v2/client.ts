import packageJson from '../../package.json';
import { operations, type OperationId } from './generated/operations.gen';
import { createNamespaces } from './generated/namespaces.gen';
import { normalizeTimeout, sendRequest } from './send-request';
import { paginate } from './paginate';
import { waitForJob, type WaitForJobOptions } from './wait-for-job';
import type { Job } from './generated/types.gen';
import type { RequestInput, Transport, V2Connection, V2Options } from './types';

const DEFAULT_BASE_URL = 'https://api.zernio.com/v2';
const DEFAULT_TIMEOUT_MS = 60_000;
const DEFAULT_MAX_RETRIES = 3;

export type V2Client = ReturnType<typeof createNamespaces> & {
  waitForJob: (job: string | { id: string }, options?: WaitForJobOptions) => Promise<Job>;
};

export function createV2Client({ apiKey, headers, fetch, options }: {
  apiKey: () => string;
  headers: Record<string, string> | undefined;
  fetch: typeof globalThis.fetch | undefined;
  options: V2Options | undefined;
}): V2Client {
  const connection: V2Connection = {
    apiKey,
    baseURL: options?.baseURL ?? DEFAULT_BASE_URL,
    headers: { 'User-Agent': `zernio-node/${packageJson.version} (v2)`, ...headers },
    fetch,
    timeout: normalizeTimeout(options?.timeout ?? DEFAULT_TIMEOUT_MS),
    maxRetries: normalizeMaxRetries(options?.maxRetries),
  };
  const send = async <TResponse>(operationId: OperationId, input?: RequestInput) =>
    (await sendRequest<TResponse>({ connection, operation: operations[operationId], input })).data;
  const transport: Transport<OperationId> = {
    send,
    paginate: <TResponse>(operationId: OperationId, input?: RequestInput) =>
      paginate<TResponse>({
        operation: operations[operationId],
        input,
        fetchPage: (pageInput) => send<TResponse>(operationId, pageInput),
      }),
  };
  return {
    ...createNamespaces(transport),
    waitForJob: (job, waitOptions) =>
      waitForJob({
        job,
        options: waitOptions,
        fetchJob: ({ jobId, signal, timeout }) =>
          sendRequest<Job>({ connection, operation: operations.getJob, input: { path: { jobId }, signal, timeout } }),
      }),
  };
}

function normalizeMaxRetries(maxRetries: number | undefined): number {
  return maxRetries !== undefined && Number.isFinite(maxRetries) && maxRetries >= 0 ? Math.floor(maxRetries) : DEFAULT_MAX_RETRIES;
}
