import type { RequestInput, V2AttemptEvent, V2Connection, V2ResponseInfo } from './types';

type AttemptListener = (event: V2AttemptEvent) => void;

export type AttemptReport = Omit<V2AttemptEvent, 'operationId'>;
export type ResponseReport = Omit<V2ResponseInfo, 'operationId'>;

export interface CallObservers {
  attempt: (report: AttemptReport) => void;
  response: (report: ResponseReport) => void;
}

export function observersFor({ operationId, connection, input }: {
  operationId: string;
  connection: V2Connection;
  input: RequestInput | undefined;
}): CallObservers {
  const attemptListeners = [connection.onAttempt, input?.onAttempt].filter(isListener);
  const responseListener = input?.onResponse;
  return {
    attempt: (report) => {
      for (const listener of attemptListeners) callSafely(listener, { operationId, ...report });
    },
    response: (report) => {
      if (responseListener) callSafely(responseListener, { operationId, ...report });
    },
  };
}

function isListener(listener: AttemptListener | undefined): listener is AttemptListener {
  return typeof listener === 'function';
}

function callSafely<T>(listener: (value: T) => void, value: T): void {
  try {
    const result: unknown = listener(value);
    if (result instanceof Promise) result.catch(() => undefined);
  } catch {
    return;
  }
}
