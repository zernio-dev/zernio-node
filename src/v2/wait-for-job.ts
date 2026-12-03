import { sleep } from '../track';
import { parseRetryAfterMs } from '../errors';
import { ZernioV2JobError } from './errors';
import type { SentResponse } from './send-request';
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
  fetchJob: (jobId: string, signal: AbortSignal | undefined) => Promise<SentResponse<Job>>;
}): Promise<Job> {
  const jobId = typeof job === 'string' ? job : job.id;
  const deadline = Date.now() + (options?.timeoutMs ?? DEFAULT_WAIT_TIMEOUT_MS);
  const intervalMs = options?.intervalMs ?? DEFAULT_INTERVAL_MS;
  for (;;) {
    const { data, headers } = await fetchJob(jobId, options?.signal);
    if (data.status === 'succeeded') return data;
    if (data.status === 'failed') throw new ZernioV2JobError({ jobId, reason: 'failed', job: data });
    const waitMs = parseRetryAfterMs(headers) ?? intervalMs;
    if (Date.now() + waitMs > deadline) throw new ZernioV2JobError({ jobId, reason: 'timeout', job: data });
    await sleep({ ms: waitMs, signal: options?.signal });
  }
}
