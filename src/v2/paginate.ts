import type { OperationSpec, PageItem, RequestInput } from './types';

interface CursorPage<TItem> {
  data?: TItem[];
  pagination?: { nextCursor?: string | null; hasMore?: boolean };
}

export async function* paginate<TResponse>({ operation, input, fetchPage }: {
  operation: OperationSpec;
  input: RequestInput | undefined;
  fetchPage: (input: RequestInput | undefined) => Promise<TResponse>;
}): AsyncGenerator<PageItem<TResponse>, void, undefined> {
  const location = operation.cursor ?? 'query';
  let pageInput = input;
  let cursor: unknown = cursorOf({ input, location });
  for (;;) {
    const page = (await fetchPage(pageInput)) as CursorPage<PageItem<TResponse>>;
    yield* page.data ?? [];
    const nextCursor = page.pagination?.nextCursor;
    if (!page.pagination?.hasMore || !nextCursor) return;
    if (nextCursor === cursor) throw new Error(`${operation.method} ${operation.path} answered the cursor it was sent (${cursor}); stopping to avoid an endless loop.`);
    cursor = nextCursor;
    pageInput = withCursor({ input, location, cursor: nextCursor });
  }
}

function withCursor({ input, location, cursor }: {
  input: RequestInput | undefined;
  location: 'query' | 'body';
  cursor: string;
}): RequestInput {
  if (location === 'body') return { ...input, body: { ...(input?.body as Record<string, unknown> | undefined), cursor } };
  return { ...input, query: { ...input?.query, cursor } };
}

function cursorOf({ input, location }: { input: RequestInput | undefined; location: 'query' | 'body' }): unknown {
  const source = location === 'body' ? (input?.body as Record<string, unknown> | undefined) : input?.query;
  return source?.['cursor'];
}
