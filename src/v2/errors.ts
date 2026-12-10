export interface V2Issue {
  path: string;
  code: string;
  message: string;
}

export interface ZernioV2ErrorFields {
  status: number;
  code: string;
  type: string;
  message: string;
  retryable: boolean;
  param?: string | null;
  issues?: V2Issue[];
  accepted?: string[];
  details?: Record<string, unknown>;
  requestId?: string | null;
  docUrl?: string;
  cause?: unknown;
}

export class ZernioV2Error extends Error {
  readonly status: number;
  readonly code: string;
  readonly type: string;
  readonly param: string | null;
  readonly issues: V2Issue[];
  readonly accepted: string[] | undefined;
  readonly details: Record<string, unknown> | undefined;
  readonly requestId: string | null;
  readonly retryable: boolean;
  readonly docUrl: string | undefined;
  readonly cause: unknown;

  constructor(fields: ZernioV2ErrorFields) {
    super(fields.message);
    this.name = 'ZernioV2Error';
    this.status = fields.status;
    this.code = fields.code;
    this.type = fields.type;
    this.param = fields.param ?? null;
    this.issues = fields.issues ?? [];
    this.accepted = fields.accepted;
    this.details = fields.details;
    this.requestId = fields.requestId ?? null;
    this.retryable = fields.retryable;
    this.docUrl = fields.docUrl;
    this.cause = fields.cause;
  }
}

export type JobFailureReason = 'failed' | 'timeout';

export class ZernioV2JobError extends Error {
  readonly jobId: string;
  readonly reason: JobFailureReason;
  readonly job: unknown;

  constructor({ jobId, reason, job }: { jobId: string; reason: JobFailureReason; job: unknown }) {
    super(reason === 'failed' ? `Job ${jobId} failed${firstJobErrorMessage(job)}` : `Job ${jobId} did not finish in time`);
    this.name = 'ZernioV2JobError';
    this.jobId = jobId;
    this.reason = reason;
    this.job = job;
  }
}

function firstJobErrorMessage(job: unknown): string {
  const errors = (job as { errors?: unknown } | undefined)?.errors;
  const message = Array.isArray(errors) ? (errors[0] as { message?: unknown } | undefined)?.message : undefined;
  return typeof message === 'string' ? `: ${message}` : '';
}

interface ErrorEnvelope {
  error?: Partial<Omit<ZernioV2ErrorFields, 'status' | 'cause'>>;
}

const NOT_IMPLEMENTED = 501;

function isRetryableStatus(status: number): boolean {
  return status === 429 || (status >= 500 && status !== NOT_IMPLEMENTED);
}

export function errorFromResponse({ response, body }: { response: Response; body: unknown }): ZernioV2Error {
  const rawError = (body as { error?: unknown } | undefined)?.error;
  const envelope = typeof rawError === 'object' && rawError !== null ? (rawError as ErrorEnvelope['error']) : undefined;
  const requestId = envelope?.requestId ?? response.headers.get('x-request-id');
  if (!envelope || typeof envelope.code !== 'string') {
    return new ZernioV2Error({
      status: response.status,
      code: `http_${response.status}`,
      type: 'api_error',
      message: typeof rawError === 'string' ? rawError : `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`,
      retryable: isRetryableStatus(response.status),
      requestId,
    });
  }
  return new ZernioV2Error({
    status: response.status,
    code: envelope.code,
    type: envelope.type ?? 'api_error',
    message: envelope.message ?? `HTTP ${response.status}`,
    retryable: envelope.retryable === true,
    param: envelope.param,
    issues: envelope.issues,
    accepted: envelope.accepted,
    details: envelope.details,
    requestId,
    docUrl: envelope.docUrl,
  });
}

export function connectionError({ timedOut, replaySafe, cause }: {
  timedOut: boolean;
  replaySafe: boolean;
  cause: unknown;
}): ZernioV2Error {
  const reason = cause instanceof Error ? cause.message : String(cause);
  return new ZernioV2Error({
    status: 0,
    code: timedOut ? 'timeout' : 'network_error',
    type: 'connection_error',
    message: timedOut ? 'The request timed out before the API answered' : `The API could not be reached: ${reason}`,
    retryable: replaySafe,
    cause,
  });
}

export function deadlineExceededError({ deadlineMs, cause, requestId }: {
  deadlineMs: number | undefined;
  cause: ZernioV2Error | undefined;
  requestId: string | null;
}): ZernioV2Error {
  return new ZernioV2Error({
    status: 0,
    code: 'deadline_exceeded',
    type: 'deadline_exceeded',
    message: `The call did not finish within its deadline of ${deadlineMs} ms`,
    retryable: false,
    requestId,
    cause,
  });
}

export function cancelledError(cause: ZernioV2Error): ZernioV2Error {
  return new ZernioV2Error({
    status: 0,
    code: 'cancelled',
    type: 'cancelled',
    message: 'The call was cancelled by its signal before it finished',
    retryable: false,
    requestId: cause.requestId,
    cause,
  });
}
