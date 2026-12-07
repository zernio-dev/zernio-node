export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface OperationSpec {
  method: HttpMethod;
  path: string;
  idempotencyRequired?: true;
  cursor?: 'query' | 'body';
  job?: true;
  binary?: true;
}

export interface CallOptions {
  headers?: Record<string, string>;
  idempotencyKey?: string;
  signal?: AbortSignal;
  timeout?: number;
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
}

export interface V2Connection {
  apiKey: () => string;
  baseURL: string;
  headers: Record<string, string>;
  fetch: typeof fetch | undefined;
  timeout: number | undefined;
  maxRetries: number;
}
