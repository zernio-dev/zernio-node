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
  let pageInput = input;
  for (;;) {
    const page = (await fetchPage(pageInput)) as CursorPage<PageItem<TResponse>>;
    yield* page.data ?? [];
    const nextCursor = page.pagination?.nextCursor;
    if (!page.pagination?.hasMore || !nextCursor) return;
    pageInput = withCursor({ input, location: operation.cursor ?? 'query', cursor: nextCursor });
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
