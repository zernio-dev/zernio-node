import { backoffMs } from '../track';
import type { ZernioV2Error } from './errors';
import type { V2AttemptReason } from './types';

const MAX_RETRY_WAIT_MS = 60_000;

export type AttemptFailure =
  | { kind: 'refused'; error: ZernioV2Error; retryAfterMs: number | undefined }
  | { kind: 'unsent'; error: ZernioV2Error }
  | { kind: 'lost'; error: ZernioV2Error };

export type RetryDecision =
  | { retry: true; waitMs: number; reason: V2AttemptReason }
  | { retry: false; reason: V2AttemptReason };

type RetryCause = { retry: true; reason: V2AttemptReason } | { retry: false; reason: V2AttemptReason };

export function decideRetry({ failure, attempt, maxRetries, replaySafe }: {
  failure: AttemptFailure;
  attempt: number;
  maxRetries: number;
  replaySafe: boolean;
}): RetryDecision {
  const cause = retryCause({ failure, replaySafe });
  if (!cause.retry) return cause;
  if (attempt > maxRetries) return { retry: false, reason: 'max_retries' };
  const askedMs = failure.kind === 'refused' ? failure.retryAfterMs : undefined;
  if (askedMs === undefined) return { retry: true, waitMs: backoffMs(attempt), reason: cause.reason };
  if (askedMs > MAX_RETRY_WAIT_MS) return { retry: false, reason: 'retry_after_too_long' };
  return { retry: true, waitMs: askedMs, reason: cause.reason };
}

function retryCause({ failure, replaySafe }: { failure: AttemptFailure; replaySafe: boolean }): RetryCause {
  if (failure.kind === 'unsent') return { retry: true, reason: 'network_error' };
  if (failure.kind === 'lost') return replaySafe ? { retry: true, reason: connectionReason(failure.error) } : { retry: false, reason: 'not_replay_safe' };
  return replaySafe ? replayableRefusalCause(failure.error) : writeRefusalCause(failure.error);
}

function connectionReason(error: ZernioV2Error): V2AttemptReason {
  return error.code === 'timeout' ? 'timeout' : 'network_error';
}

function replayableRefusalCause(error: ZernioV2Error): RetryCause {
  if (error.status === 429) return { retry: true, reason: 'rate_limited' };
  if (error.status === 503) return { retry: true, reason: 'service_unavailable' };
  return error.retryable ? { retry: true, reason: 'retryable_error' } : { retry: false, reason: 'not_retryable' };
}

function writeRefusalCause(error: ZernioV2Error): RetryCause {
  if (refusedBeforeAnyWork(error)) return { retry: true, reason: 'rate_limited_before_work' };
  return { retry: false, reason: replayableRefusalCause(error).retry ? 'not_replay_safe' : 'not_retryable' };
}

function refusedBeforeAnyWork(error: ZernioV2Error): boolean {
  return error.status === 429 && typeof error.details?.['scope'] === 'string';
}
