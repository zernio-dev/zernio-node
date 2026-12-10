import { sleep } from '../track';
import { parseRetryAfterMs } from '../errors';
import { ZernioV2JobError } from './errors';
import { normalizeTimeout, startDeadline, type SentResponse } from './send-request';
import type { Job } from './generated/types.gen';

export interface WaitForJobOptions {
  timeoutMs?: number;
  intervalMs?: number;
  signal?: AbortSignal;
}

const DEFAULT_WAIT_TIMEOUT_MS = 600_000;
const DEFAULT_INTERVAL_MS = 2_000;

export async function waitForJob({ job, options, fetchJob }: {
  job: string | { id: string };
  options: WaitForJobOptions | undefined;
  fetchJob: (request: { jobId: string; signal: AbortSignal }) => Promise<SentResponse<Job>>;
}): Promise<Job> {
  const jobId = typeof job === 'string' ? job : job.id;
  const timeoutMs = nonNegativeOr(options?.timeoutMs, DEFAULT_WAIT_TIMEOUT_MS);
  const intervalMs = nonNegativeOr(options?.intervalMs, DEFAULT_INTERVAL_MS);
  const deadline = Date.now() + timeoutMs;
  let lastSeen: Job | undefined;
  const wait = startDeadline({
    timeout: Number.isFinite(timeoutMs) ? normalizeTimeout(timeoutMs) ?? 1 : undefined,
    signal: options?.signal,
    reason: () => new ZernioV2JobError({ jobId, reason: 'timeout', job: lastSeen }),
  });
  try {
    for (;;) {
      const { data, headers } = await fetchJob({ jobId, signal: wait.signal }).catch((error: unknown) => {
        throw wait.signal.aborted ? wait.signal.reason : error;
      });
      lastSeen = data;
      if (data.status === 'succeeded') return data;
      if (data.status === 'failed') throw new ZernioV2JobError({ jobId, reason: 'failed', job: data });
      const waitMs = parseRetryAfterMs(headers) ?? intervalMs;
      if (Date.now() + waitMs > deadline) throw new ZernioV2JobError({ jobId, reason: 'timeout', job: data });
      await sleep({ ms: waitMs, signal: wait.signal });
    }
  } finally {
    wait.clear();
  }
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return value !== undefined && value >= 0 ? value : fallback;
}
