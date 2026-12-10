export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface OperationSpec {
  method: HttpMethod;
  path: string;
  idempotencyRequired?: true;
  cursor?: 'query' | 'body';
  job?: true;
  binary?: true;
}

export type V2AttemptReason =
  | 'success'
  | 'retryable_error'
  | 'rate_limited'
  | 'rate_limited_before_work'
  | 'service_unavailable'
  | 'network_error'
  | 'timeout'
  | 'not_retryable'
  | 'not_replay_safe'
  | 'max_retries'
  | 'retry_after_too_long'
  | 'deadline_exceeded'
  | 'cancelled';

export interface V2AttemptEvent {
  operationId: string;
  attempt: number;
  status: number;
  code: string | null;
  requestId: string | null;
  retryable: boolean;
  retry: boolean;
  reason: V2AttemptReason;
  waitMs: number | null;
}

export interface V2ResponseInfo {
  operationId: string;
  status: number;
  requestId: string | null;
  headers: Headers;
}

export interface CallOptions {
  headers?: Record<string, string>;
  idempotencyKey?: string;
  signal?: AbortSignal;
  timeout?: number;
  maxRetries?: number;
  deadline?: number;
  onAttempt?: (event: V2AttemptEvent) => void;
  onResponse?: (response: V2ResponseInfo) => void;
}

export interface RequestInput extends CallOptions {
  path?: Record<string, unknown>;
  query?: Record<string, unknown>;
  body?: unknown;
}

type HeadersOf<TData> = TData extends { headers?: infer H } ? Partial<H> : Record<never, never>;

export type OperationInput<TData> = Omit<TData, 'headers' | 'url'> &
  Omit<CallOptions, 'headers'> & {
    headers?: HeadersOf<TData> & Record<string, string>;
  };

export type PageItem<TResponse> = TResponse extends { data: Array<infer TItem> } ? TItem : unknown;

export interface Transport<TOperationId extends string> {
  send<TResponse>(operationId: TOperationId, input?: RequestInput): Promise<TResponse>;
  paginate<TResponse>(operationId: TOperationId, input?: RequestInput): AsyncGenerator<PageItem<TResponse>, void, undefined>;
}

export interface V2Options {
  baseURL?: string;
  timeout?: number;
  maxRetries?: number;
  deadline?: number;
  onAttempt?: (event: V2AttemptEvent) => void;
}

export interface V2Connection {
  apiKey: () => string;
  baseURL: string;
  headers: Record<string, string>;
  fetch: typeof fetch | undefined;
  timeout: number | undefined;
  maxRetries: number;
  deadline: number | undefined;
  onAttempt: ((event: V2AttemptEvent) => void) | undefined;
}
