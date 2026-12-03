import Zernio, { ZernioV2Error } from '../src';

const apiKey = process.env['ZERNIO_API_KEY'];
const baseURL = process.env['ZERNIO_V2_BASE_URL'];

async function probe(name: string, run: () => Promise<string>): Promise<boolean> {
  try {
    console.log(`ok   ${name}: ${await run()}`);
    return true;
  } catch (error) {
    const detail = error instanceof ZernioV2Error ? `${error.status} ${error.code} ${error.message} (requestId ${error.requestId})` : String(error);
    console.log(`FAIL ${name}: ${detail}`);
    return false;
  }
}

async function main(): Promise<void> {
  if (!apiKey || !baseURL) throw new Error('Set ZERNIO_API_KEY and ZERNIO_V2_BASE_URL (for example https://api.zernio.com/v2).');
  const v2 = new Zernio({ apiKey, v2: { baseURL } }).v2;

  const results = [
    await probe('accounts.listAccounts', async () => {
      const page = await v2.accounts.listAccounts({ query: { limit: 2 } });
      return `${page.data.length} accounts, hasMore ${page.pagination.hasMore}`;
    }),
    await probe('posts.listPosts limit 2, then the next page', async () => {
      const first = await v2.posts.listPosts({ query: { limit: 2 } });
      const nextCursor = first.pagination.nextCursor;
      if (!nextCursor) return `${first.data.length} posts, single page`;
      const second = await v2.posts.listPosts({ query: { limit: 2, cursor: nextCursor } });
      return `${first.data.length} + ${second.data.length} posts over 2 pages`;
    }),
    await probe('posts.listPostsAll first 3 items', async () => {
      const ids: string[] = [];
      for await (const post of v2.posts.listPostsAll({ query: { limit: 2 } })) {
        ids.push(post.id);
        if (ids.length === 3) break;
      }
      return ids.join(', ') || 'no posts';
    }),
    await probe('operations.listOperations', async () => {
      const catalog = await v2.operations.listOperations();
      return `${JSON.stringify(catalog).length} bytes of catalog`;
    }),
  ];

  if (results.includes(false)) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
