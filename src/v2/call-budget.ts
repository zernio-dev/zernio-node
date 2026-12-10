export interface AttemptWindow {
  exhausted: boolean;
  timeout: number | undefined;
  cutsAttempt: boolean;
}

export interface CallBudget {
  deadlineMs: number | undefined;
  attemptWindow: (timeout: number | undefined) => AttemptWindow;
  allowsWait: (ms: number) => boolean;
}

export function startBudget(deadlineMs: number | undefined): CallBudget {
  const endsAt = deadlineMs === undefined ? undefined : Date.now() + deadlineMs;
  return {
    deadlineMs,
    attemptWindow: (timeout) => (endsAt === undefined ? { exhausted: false, timeout, cutsAttempt: false } : windowBefore({ endsAt, timeout })),
    allowsWait: (ms) => endsAt === undefined || Date.now() + ms < endsAt,
  };
}

function windowBefore({ endsAt, timeout }: { endsAt: number; timeout: number | undefined }): AttemptWindow {
  const remaining = Math.ceil(endsAt - Date.now());
  if (remaining <= 0) return { exhausted: true, timeout: undefined, cutsAttempt: false };
  if (timeout !== undefined && timeout < remaining) return { exhausted: false, timeout, cutsAttempt: false };
  return { exhausted: false, timeout: remaining, cutsAttempt: true };
}
