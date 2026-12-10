import { afterEach, describe, expect, it, vi } from 'vitest';
import packageJson from '../package.json';
import Zernio, { ZernioApiError, ZernioV2Error, ZernioV2JobError, type V2AttemptEvent, type V2Options, type V2ResponseInfo } from '../src';
import { operations } from '../src/v2/generated/operations.gen';

type Step = Response | Error | 'hang';

interface RecordedCall {
  url: string;
  init: RequestInit;
  headers: Record<string, string>;
}

function scriptedFetch(steps: Step[]) {
  const calls: RecordedCall[] = [];
  const fetchStub = vi.fn((url: string, init: RequestInit) => {
    calls.push({ url, init, headers: init.headers as Record<string, string> });
    const step = steps.shift() ?? json(200, {});
    if (step === 'hang') {
      return new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
      });
    }
    return step instanceof Error ? Promise.reject(step) : Promise.resolve(step);
  });
  return { calls, fetch: fetchStub as unknown as typeof fetch };
}

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
}

function apiError(status: number, error: Record<string, unknown>, headers: Record<string, string> = {}): Response {
  return json(
    status,
    {
      error: {
        code: 'some_code',
        type: 'invalid_request_error',
        message: 'Refused',
        param: null,
        issues: [],
        requestId: 'req_1',
        retryable: false,
        docUrl: 'https://docs.zernio.com/errors/some_code',
        ...error,
      },
    },
    headers,
  );
}

function rateLimited(retryAfter: string): Response {
  return apiError(429, { code: 'rate_limited', type: 'rate_limit_error', retryable: true }, { 'Retry-After': retryAfter });
}

function networkFailure(code: string): TypeError {
  return Object.assign(new TypeError('fetch failed'), { cause: { code } });
}

function v2Client(steps: Step[], v2: V2Options = {}) {
  const scripted = scriptedFetch(steps);
  const client = new Zernio({ apiKey: 'sk_test', fetch: scripted.fetch, v2 });
  return { client, calls: scripted.calls };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

afterEach(() => {
  vi.useRealTimers();
});

describe('client.v2 requests', () => {
  it('sends GETs to api.zernio.com/v2 with the bearer key, the v2 user agent and the query', async () => {
    const { client, calls } = v2Client([json(200, { data: [], pagination: { nextCursor: null, hasMore: false } })]);

    const page = await client.v2.posts.listPosts({ query: { limit: 2, status: 'scheduled' } });

    expect(page).toEqual({ data: [], pagination: { nextCursor: null, hasMore: false } });
    expect(calls[0].url).toBe('https://api.zernio.com/v2/posts?limit=2&status=scheduled');
    expect(calls[0].init.method).toBe('GET');
    expect(calls[0].headers['Authorization']).toBe('Bearer sk_test');
    expect(calls[0].headers['User-Agent']).toBe(`zernio-node/${packageJson.version} (v2)`);
    expect(calls[0].headers['Idempotency-Key']).toBeUndefined();
  });

  it('honours the v2 baseURL option, defaultHeaders and the current apiKey', async () => {
    const scripted = scriptedFetch([json(200, {})]);
    const client = new Zernio({
      apiKey: 'sk_old',
      fetch: scripted.fetch,
      defaultHeaders: { 'X-Trace': 'abc' },
      v2: { baseURL: 'http://localhost:3000/v2/' },
    });
    client.apiKey = 'sk_new';

    await client.v2.accounts.listAccounts();

    expect(scripted.calls[0].url).toBe('http://localhost:3000/v2/accounts');
    expect(scripted.calls[0].headers['X-Trace']).toBe('abc');
    expect(scripted.calls[0].headers['Authorization']).toBe('Bearer sk_new');
  });

  it('sends one value per header whatever case the caller used', async () => {
    const { client, calls } = v2Client([json(200, {})]);

    await client.v2.posts.updatePost({
      path: { postId: 'p1' },
      body: { content: 'hi' },
      headers: { authorization: 'Bearer other', 'content-type': 'text/plain', accept: 'text/csv' },
    });

    expect(calls[0].headers).toMatchObject({ Authorization: 'Bearer sk_test', 'Content-Type': 'application/json', accept: 'text/csv' });
    expect(calls[0].headers['authorization']).toBeUndefined();
    expect(calls[0].headers['content-type']).toBeUndefined();
    expect(calls[0].headers['Accept']).toBeUndefined();
  });

  it('encodes path parameters and sends JSON bodies', async () => {
    const { client, calls } = v2Client([json(200, { id: 'p 1' })]);

    await client.v2.posts.updatePost({ path: { postId: 'p 1/x' }, body: { content: 'hi' } });

    expect(calls[0].url).toBe('https://api.zernio.com/v2/posts/p%201%2Fx');
    expect(calls[0].init.method).toBe('PATCH');
    expect(calls[0].headers['Content-Type']).toBe('application/json');
    expect(calls[0].init.body).toBe('{"content":"hi"}');
  });

  it.each(['', '.', '..'])('refuses the path parameter %j before sending', async (postId) => {
    const { client, calls } = v2Client([]);

    await expect(client.v2.posts.getPost({ path: { postId } })).rejects.toMatchObject({
      name: 'ZernioV2Error',
      code: 'invalid_path_parameter',
      param: 'postId',
    });
    expect(calls).toHaveLength(0);
  });

  it('returns a Blob for binary downloads and undefined for empty answers', async () => {
    const { client } = v2Client([
      new Response('raw-bytes', { status: 200, headers: { 'content-type': 'application/octet-stream' } }),
      new Response(null, { status: 204 }),
    ]);

    const file = await client.v2.files.downloadFile({ path: { fileId: 'f1' } });
    const deleted = await client.v2.tracking.deleteTrackingLink({ path: { linkId: 'l1' } });

    expect(file).toBeInstanceOf(Blob);
    expect(await (file as Blob).text()).toBe('raw-bytes');
    expect(deleted).toBeUndefined();
  });
});

describe('client.v2 errors', () => {
  it('throws a ZernioV2Error carrying the whole envelope and does not retry it', async () => {
    const { client, calls } = v2Client([
      apiError(400, {
        code: 'invalid_field',
        param: 'content',
        issues: [{ path: 'content', code: 'too_long', message: 'Too long' }],
        accepted: ['draft'],
        details: { max: 10 },
      }),
    ]);

    const error = await client.v2.posts.listPosts().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ZernioV2Error);
    expect(error).toMatchObject({
      status: 400,
      code: 'invalid_field',
      type: 'invalid_request_error',
      message: 'Refused',
      param: 'content',
      issues: [{ path: 'content', code: 'too_long', message: 'Too long' }],
      accepted: ['draft'],
      details: { max: 10 },
      requestId: 'req_1',
      retryable: false,
      docUrl: 'https://docs.zernio.com/errors/some_code',
    });
    expect(calls).toHaveLength(1);
  });

  it('builds an error from a non-envelope body', async () => {
    const { client } = v2Client([new Response('<html>bad gateway</html>', { status: 502, statusText: 'Bad Gateway' })], { maxRetries: 0 });

    await expect(client.v2.posts.listPosts()).rejects.toMatchObject({
      status: 502,
      code: 'http_502',
      type: 'api_error',
      retryable: true,
    });
  });

  it.each([[500], [502], [503], [504]])('marks a %s without the v2 error body retryable', async (status) => {
    const { client } = v2Client([new Response('upstream error', { status })], { maxRetries: 0 });

    await expect(client.v2.posts.listPosts()).rejects.toMatchObject({ status, code: `http_${status}`, retryable: true });
  });

  it.each([[400], [404], [501]])('keeps a %s without the v2 error body not retryable', async (status) => {
    const { client, calls } = v2Client([new Response('nope', { status })]);

    await expect(client.v2.posts.listPosts()).rejects.toMatchObject({ status, retryable: false });
    expect(calls).toHaveLength(1);
  });

  it('keeps the message of a body whose error is a plain string', async () => {
    const { client } = v2Client([json(404, { error: 'Not found' })]);

    await expect(client.v2.posts.listPosts()).rejects.toMatchObject({ status: 404, code: 'http_404', message: 'Not found' });
  });
});

describe('client.v2 idempotency', () => {
  it('adds a random Idempotency-Key to operations that require one and reuses it across retries', async () => {
    const { client, calls } = v2Client([apiError(503, { code: 'unavailable' }, { 'Retry-After': '0' }), json(201, { id: 'p1' })]);

    await client.v2.posts.createPost({ body: { content: 'hello' } });

    expect(calls).toHaveLength(2);
    expect(calls[0].headers['Idempotency-Key']).toMatch(UUID);
    expect(calls[1].headers['Idempotency-Key']).toBe(calls[0].headers['Idempotency-Key']);
  });

  it('keeps the caller key, from the header in any case or the idempotencyKey option', async () => {
    const { client, calls } = v2Client([json(201, {}), json(201, {})]);

    await client.v2.posts.createPost({ body: {}, headers: { 'idempotency-key': 'mine-1' } });
    await client.v2.posts.createPost({ body: {}, idempotencyKey: 'mine-2' });

    expect(calls[0].headers['Idempotency-Key']).toBe('mine-1');
    expect(calls[0].headers['idempotency-key']).toBeUndefined();
    expect(calls[1].headers['Idempotency-Key']).toBe('mine-2');
  });

  it('sends no key on operations that do not take one', async () => {
    const { client, calls } = v2Client([json(200, {})]);

    await client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' } });

    expect(calls[0].headers['Idempotency-Key']).toBeUndefined();
  });

  it('a new call gets a new key', async () => {
    const { client, calls } = v2Client([json(201, {}), json(201, {})]);

    await client.v2.posts.createPost({ body: {} });
    await client.v2.posts.createPost({ body: {} });

    expect(calls[0].headers['Idempotency-Key']).not.toBe(calls[1].headers['Idempotency-Key']);
  });
});

describe('client.v2 retries', () => {
  it('retries a 429 after Retry-After seconds', async () => {
    const { client, calls } = v2Client([rateLimited('0'), json(200, { data: [] })]);

    await expect(client.v2.accounts.listAccounts()).resolves.toEqual({ data: [] });
    expect(calls).toHaveLength(2);
  });

  it('honours Retry-After as an HTTP date', async () => {
    const past = new Date(Date.now() - 1000).toUTCString();
    const { client, calls } = v2Client([rateLimited(past), json(200, {})]);

    await client.v2.accounts.listAccounts();

    expect(calls).toHaveLength(2);
  });

  it('falls back to details.retryAfterSeconds when the header is missing', async () => {
    const { client, calls } = v2Client([
      apiError(429, { code: 'rate_limited', retryable: true, details: { scope: 'minute', limit: 60, retryAfterSeconds: 0 } }),
      json(200, {}),
    ]);

    await client.v2.accounts.listAccounts();

    expect(calls).toHaveLength(2);
  });

  it.each([[502], [504]])('retries a gateway %s without the v2 error body on a GET', async (status) => {
    const { client, calls } = v2Client([new Response('<html>gateway</html>', { status, headers: { 'Retry-After': '0' } }), json(200, { data: [] })]);

    await expect(client.v2.accounts.listAccounts()).resolves.toEqual({ data: [] });
    expect(calls).toHaveLength(2);
  });

  it('sends a non-keyed POST once when a gateway 502 comes without the v2 error body', async () => {
    const { client, calls } = v2Client([new Response('<html>gateway</html>', { status: 502, headers: { 'Retry-After': '0' } }), json(200, {})]);

    await expect(client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' } })).rejects.toMatchObject({ status: 502 });
    expect(calls).toHaveLength(1);
  });

  it('retries an error the API marks retryable on a GET', async () => {
    const { client, calls } = v2Client([apiError(500, { code: 'internal', retryable: true }, { 'Retry-After': '0' }), json(200, {})]);

    await client.v2.accounts.listAccounts();

    expect(calls).toHaveLength(2);
  });

  it.each([
    ['a retryable 503', apiError(503, { code: 'unavailable', retryable: true }, { 'Retry-After': '0' })],
    ['a retryable 500', apiError(500, { code: 'internal', retryable: true }, { 'Retry-After': '0' })],
    ['a 429 without details.scope', apiError(429, { code: 'platform_rate_limited', retryable: true }, { 'Retry-After': '0' })],
  ])('sends a non-keyed POST once when it gets %s', async (_name, refusal) => {
    const { client, calls } = v2Client([refusal, json(200, {})]);

    await expect(client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' } })).rejects.toBeInstanceOf(ZernioV2Error);
    expect(calls).toHaveLength(1);
  });

  it('retries a non-keyed POST refused by a Zernio limit (429 with details.scope)', async () => {
    const { client, calls } = v2Client([
      apiError(429, { code: 'rate_limited', retryable: true, details: { scope: 'minute', limit: 20, retryAfterSeconds: 0 } }, { 'Retry-After': '0' }),
      json(200, {}),
    ]);

    await client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' } });

    expect(calls).toHaveLength(2);
  });

  it('a caller key on a none POST does not make it replayable (sent once after a 503)', async () => {
    const { client, calls } = v2Client([apiError(503, { code: 'unavailable', retryable: true }, { 'Retry-After': '0' }), json(200, {})]);

    await expect(
      client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' }, idempotencyKey: 'k1' }),
    ).rejects.toMatchObject({ status: 503 });
    expect(calls).toHaveLength(1);
    expect(calls[0].headers['Idempotency-Key']).toBe('k1');
  });

  it('does not retry a 500 the API marks not retryable', async () => {
    const { client, calls } = v2Client([apiError(500, { code: 'internal', retryable: false })]);

    await expect(client.v2.accounts.listAccounts()).rejects.toMatchObject({ status: 500 });
    expect(calls).toHaveLength(1);
  });

  it('stops after 3 retries by default and throws the last error', async () => {
    const { client, calls } = v2Client([rateLimited('0'), rateLimited('0'), rateLimited('0'), rateLimited('0'), json(200, {})]);

    await expect(client.v2.accounts.listAccounts()).rejects.toMatchObject({ status: 429, code: 'rate_limited' });
    expect(calls).toHaveLength(4);
  });

  it('takes maxRetries from the v2 options', async () => {
    const { client, calls } = v2Client([rateLimited('0'), json(200, {})], { maxRetries: 0 });

    await expect(client.v2.accounts.listAccounts()).rejects.toMatchObject({ status: 429 });
    expect(calls).toHaveLength(1);
  });

  it('does not wait out a Retry-After longer than a minute', async () => {
    const { client, calls } = v2Client([rateLimited('3600'), json(200, {})]);

    await expect(client.v2.accounts.listAccounts()).rejects.toMatchObject({ status: 429 });
    expect(calls).toHaveLength(1);
  });

  it('retries a GET after a network error, with backoff', async () => {
    const { client, calls } = v2Client([networkFailure('ECONNRESET'), json(200, { ok: true })], { maxRetries: 1 });

    await expect(client.v2.accounts.listAccounts()).resolves.toEqual({ ok: true });
    expect(calls).toHaveLength(2);
  });

  it('never replays a non-idempotent POST after a lost response', async () => {
    const { client, calls } = v2Client([networkFailure('ECONNRESET'), json(200, {})]);

    const error = await client.v2.connections
      .discoverImapSettings({ body: { email: 'a@example.com' } })
      .catch((caught: unknown) => caught);

    expect(error).toMatchObject({ name: 'ZernioV2Error', status: 0, code: 'network_error', retryable: false });
    expect((error as ZernioV2Error).cause).toBeInstanceOf(TypeError);
    expect(calls).toHaveLength(1);
  });

  it('retries a non-idempotent POST when the connection was refused before sending', async () => {
    const { client, calls } = v2Client([networkFailure('ECONNREFUSED'), json(200, {})], { maxRetries: 1 });

    await client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' } });

    expect(calls).toHaveLength(2);
  });

  it('retries an idempotent POST after a lost response, with the same key', async () => {
    const { client, calls } = v2Client([networkFailure('ECONNRESET'), json(201, {})], { maxRetries: 1 });

    await client.v2.posts.createPost({ body: {} });

    expect(calls).toHaveLength(2);
    expect(calls[1].headers['Idempotency-Key']).toBe(calls[0].headers['Idempotency-Key']);
  });
});

describe('client.v2 timeout', () => {
  it('defaults to 60 seconds per attempt', async () => {
    vi.useFakeTimers();
    const { client } = v2Client(['hang'], { maxRetries: 0 });
    let settled = false;
    const call = client.v2.accounts.listAccounts().finally(() => {
      settled = true;
    });
    call.catch(() => undefined);

    await vi.advanceTimersByTimeAsync(59_999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);

    await expect(call).rejects.toMatchObject({ name: 'ZernioV2Error', code: 'timeout', status: 0 });
  });

  it('applies the timeout to each attempt of a GET and retries it', async () => {
    const { client, calls } = v2Client(['hang', json(200, { ok: true })], { timeout: 50, maxRetries: 1 });

    await expect(client.v2.accounts.listAccounts()).resolves.toEqual({ ok: true });
    expect(calls).toHaveLength(2);
    expect(calls[0].init.signal?.aborted).toBe(true);
  });

  it('does not retry a non-idempotent POST that timed out', async () => {
    const { client, calls } = v2Client(['hang', json(200, {})], { timeout: 50 });

    await expect(client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' } })).rejects.toMatchObject({
      code: 'timeout',
      retryable: false,
    });
    expect(calls).toHaveLength(1);
  });

  it('a per-call timeout replaces the client one', async () => {
    const { client, calls } = v2Client(['hang'], { maxRetries: 0 });

    await expect(client.v2.accounts.listAccounts({ timeout: 30 })).rejects.toMatchObject({ code: 'timeout' });
    expect(calls).toHaveLength(1);
  });

  it('rejects with the caller abort reason and never retries it', async () => {
    const { client, calls } = v2Client(['hang', json(200, {})]);
    const controller = new AbortController();
    const reason = new Error('stop');
    setTimeout(() => controller.abort(reason), 20);

    await expect(client.v2.accounts.listAccounts({ signal: controller.signal })).rejects.toBe(reason);
    expect(calls).toHaveLength(1);
  });
});

describe('client.v2 cursor iterators', () => {
  it('walks every page with the same query and the next cursor', async () => {
    const { client, calls } = v2Client([
      json(200, { data: [{ id: 'a' }, { id: 'b' }], pagination: { nextCursor: 'c2', hasMore: true } }),
      json(200, { data: [{ id: 'c' }], pagination: { nextCursor: null, hasMore: false } }),
    ]);

    const ids: string[] = [];
    for await (const post of client.v2.posts.listPostsAll({ query: { limit: 2, status: 'published' } })) ids.push(post.id);

    expect(ids).toEqual(['a', 'b', 'c']);
    expect(calls.map((call) => call.url)).toEqual([
      'https://api.zernio.com/v2/posts?limit=2&status=published',
      'https://api.zernio.com/v2/posts?limit=2&status=published&cursor=c2',
    ]);
  });

  it('sends the cursor in the body for POST queries', async () => {
    const { client, calls } = v2Client([
      json(200, { data: [1], meta: {}, pagination: { nextCursor: 'n1', hasMore: true } }),
      json(200, { data: [2], meta: {}, pagination: { nextCursor: null, hasMore: false } }),
    ]);

    const rows: unknown[] = [];
    const body = { accountId: 'acc', adAccountId: 'act_1', fields: ['spend'] };
    for await (const row of client.v2.metrics.queryMetaAdsAll({ body })) rows.push(row);

    expect(rows).toEqual([1, 2]);
    expect(JSON.parse(calls[1].init.body as string)).toEqual({ ...body, cursor: 'n1' });
  });

  it('refuses to loop when the API answers the cursor it was sent', async () => {
    const { client, calls } = v2Client([
      json(200, { data: [{ id: 'a' }], pagination: { nextCursor: 'c1', hasMore: true } }),
      json(200, { data: [{ id: 'b' }], pagination: { nextCursor: 'c1', hasMore: true } }),
    ]);

    const seen: unknown[] = [];
    const walk = async () => {
      for await (const account of client.v2.accounts.listAccountsAll()) seen.push(account);
    };

    await expect(walk()).rejects.toThrow('answered the cursor it was sent (c1)');
    expect(seen).toHaveLength(2);
    expect(calls).toHaveLength(2);
  });

  it('stops when the page says there is no more', async () => {
    const { client, calls } = v2Client([json(200, { data: [{ id: 'a' }], pagination: { nextCursor: 'x', hasMore: false } })]);

    const seen: unknown[] = [];
    for await (const account of client.v2.accounts.listAccountsAll()) seen.push(account);

    expect(seen).toHaveLength(1);
    expect(calls).toHaveLength(1);
  });
});

describe('client.v2.waitForJob', () => {
  const job = (status: string) => ({ id: 'job_1', type: 'post_publish', status, progress: { done: 0, total: 1 }, result: null, errors: [], heldUntil: [] });

  it('polls GET /jobs/{id} until the job succeeds, honouring Retry-After', async () => {
    const { client, calls } = v2Client([
      json(200, job('queued'), { 'Retry-After': '0' }),
      json(200, job('running'), { 'Retry-After': '0' }),
      json(200, job('succeeded')),
    ]);

    const finished = await client.v2.waitForJob({ id: 'job_1' }, { intervalMs: 1000 });

    expect(finished.status).toBe('succeeded');
    expect(calls).toHaveLength(3);
    expect(calls[0].url).toBe('https://api.zernio.com/v2/jobs/job_1');
  });

  it('throws a ZernioV2JobError when the job fails', async () => {
    const failed = { ...job('failed'), errors: [{ legId: 'l1', platform: 'x', message: 'Duplicate post' }] };
    const { client } = v2Client([json(200, failed)]);

    const error = await client.v2.waitForJob('job_1').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ZernioV2JobError);
    expect(error).toMatchObject({ jobId: 'job_1', reason: 'failed', message: 'Job job_1 failed: Duplicate post', job: failed });
  });

  it('throws a ZernioV2JobError with reason timeout when the deadline passes inside a poll, without retrying', async () => {
    const { client, calls } = v2Client(['hang', json(200, job('succeeded'))]);

    await expect(client.v2.waitForJob('job_1', { timeoutMs: 50 })).rejects.toMatchObject({
      name: 'ZernioV2JobError',
      reason: 'timeout',
      jobId: 'job_1',
    });
    expect(calls).toHaveLength(1);
  });

  it('waits without a deadline when timeoutMs is Infinity', async () => {
    const { client, calls } = v2Client([json(200, job('running')), json(200, job('succeeded'))]);

    await expect(client.v2.waitForJob('job_1', { timeoutMs: Infinity, intervalMs: 20 })).resolves.toMatchObject({ status: 'succeeded' });
    expect(calls).toHaveLength(2);
  });

  it('throws a ZernioV2JobError with reason timeout when the wait runs out', async () => {
    const { client, calls } = v2Client([json(200, job('running'))]);

    await expect(client.v2.waitForJob('job_1', { timeoutMs: 10, intervalMs: 50 })).rejects.toMatchObject({
      name: 'ZernioV2JobError',
      reason: 'timeout',
    });
    expect(calls).toHaveLength(1);
  });
});

describe('generated v2 operation table', () => {
  it('carries the idempotency, pagination and job metadata of the spec', () => {
    expect(operations.getJob).toEqual({ method: 'GET', path: '/jobs/{jobId}' });
    expect(operations.listPosts).toEqual({ method: 'GET', path: '/posts', cursor: 'query' });
    expect(operations.queryMetaAds).toMatchObject({ method: 'POST', cursor: 'body' });
    expect(operations.createPostJob).toEqual({ method: 'POST', path: '/post-jobs', idempotencyRequired: true, job: true });
  });
});

describe('v1 client is unchanged', () => {
  it('keeps the v1 user agent, base URL and 300 s default timeout', async () => {
    const timeoutSpy = vi.spyOn(AbortSignal, 'timeout');
    let request: Request | undefined;
    const client = new Zernio({
      apiKey: 'sk_test',
      fetch: async (input) => {
        request = input as Request;
        return json(200, { accounts: [] });
      },
    });

    await client.accounts.listAccounts();

    expect(client.baseURL).toBe('https://zernio.com/api');
    expect(request?.url).toBe('https://zernio.com/api/v1/accounts');
    expect(request?.headers.get('User-Agent')).toBe(`zernio-node/${packageJson.version}`);
    expect(timeoutSpy).toHaveBeenCalledWith(300000);
    timeoutSpy.mockRestore();
  });

  it('keeps throwing ZernioApiError with the v1 error shape', async () => {
    const client = new Zernio({
      apiKey: 'sk_test',
      fetch: async () => json(404, { error: 'Not found', code: 'not_found' }),
    });

    const error = await client.accounts.listAccounts().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ZernioApiError);
    expect(error).not.toBeInstanceOf(ZernioV2Error);
    expect(error).toMatchObject({ statusCode: 404, code: 'not_found', message: 'Not found' });
  });
});

describe('client.v2 call controls', () => {
  const unavailable = (requestId: string, retryAfter: string) =>
    apiError(503, { code: 'service_unavailable', type: 'api_error', retryable: true, requestId }, { 'Retry-After': retryAfter });

  it('a per-call maxRetries of 0 overrides the client value (one attempt on a 503)', async () => {
    const { client, calls } = v2Client([unavailable('req_a', '0'), json(200, {})], { maxRetries: 3 });

    await expect(client.v2.accounts.listAccounts({ maxRetries: 0 })).rejects.toMatchObject({ status: 503 });
    expect(calls).toHaveLength(1);
  });

  it('an invalid per-call maxRetries falls back to the client value', async () => {
    const { client, calls } = v2Client([unavailable('req_a', '0'), json(200, { ok: true })], { maxRetries: 1 });

    await expect(client.v2.accounts.listAccounts({ maxRetries: -1 })).resolves.toEqual({ ok: true });
    expect(calls).toHaveLength(2);
  });

  it('a signal aborted during a retry sleep throws a cancelled ZernioV2Error carrying the last attempt', async () => {
    const { client, calls } = v2Client([unavailable('req_503', '10'), json(200, {})]);
    const controller = new AbortController();
    setTimeout(() => controller.abort(new Error('stop')), 20);

    const error = await client.v2.accounts.listAccounts({ signal: controller.signal }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ZernioV2Error);
    expect(error).toMatchObject({ status: 0, code: 'cancelled', type: 'cancelled', retryable: false, requestId: 'req_503' });
    expect((error as ZernioV2Error).cause).toMatchObject({ status: 503, requestId: 'req_503' });
    expect(calls).toHaveLength(1);
  });

  it('a signal aborted during a later attempt throws a cancelled ZernioV2Error', async () => {
    const { client, calls } = v2Client([unavailable('req_503', '0'), 'hang']);
    const controller = new AbortController();
    setTimeout(() => controller.abort(new Error('stop')), 30);

    await expect(client.v2.accounts.listAccounts({ signal: controller.signal })).rejects.toMatchObject({
      code: 'cancelled',
      requestId: 'req_503',
      cause: { status: 503 },
    });
    expect(calls).toHaveLength(2);
  });

  it('stops at once with deadline_exceeded when Retry-After would end past the deadline', async () => {
    const events: V2AttemptEvent[] = [];
    const { client, calls } = v2Client([unavailable('req_503', '10'), json(200, {})]);
    const started = Date.now();

    const error = await client.v2.accounts
      .listAccounts({ deadline: 5_000, onAttempt: (event) => events.push(event) })
      .catch((caught: unknown) => caught);

    expect(Date.now() - started).toBeLessThan(1_000);
    expect(error).toBeInstanceOf(ZernioV2Error);
    expect(error).toMatchObject({ status: 0, code: 'deadline_exceeded', type: 'deadline_exceeded', retryable: false, requestId: 'req_503' });
    expect((error as ZernioV2Error).cause).toMatchObject({ status: 503 });
    expect(events).toEqual([
      expect.objectContaining({ attempt: 1, status: 503, retry: false, reason: 'deadline_exceeded', waitMs: null }),
    ]);
    expect(calls).toHaveLength(1);
  });

  it('cuts an in-flight attempt when the deadline ends and keeps the last finished requestId', async () => {
    const { client, calls } = v2Client([unavailable('req_first', '0'), 'hang']);

    const error = await client.v2.accounts.listAccounts({ deadline: 100 }).catch((caught: unknown) => caught);

    expect(error).toMatchObject({ code: 'deadline_exceeded', requestId: 'req_first', cause: { code: 'timeout', status: 0 } });
    expect(calls).toHaveLength(2);
    expect(calls[1].init.signal?.aborted).toBe(true);
  });

  it('applies the client deadline when the call sets none, and a per-call deadline wins', async () => {
    const fromClient = v2Client(['hang'], { deadline: 30 });
    await expect(fromClient.client.v2.accounts.listAccounts()).rejects.toMatchObject({ code: 'deadline_exceeded', requestId: null });

    const perCall = v2Client(['hang'], { deadline: 60_000, maxRetries: 0 });
    await expect(perCall.client.v2.accounts.listAccounts({ deadline: 30 })).rejects.toMatchObject({ code: 'deadline_exceeded' });
  });

  it('reports every attempt to the client onAttempt, then the call onAttempt (429 then 200)', async () => {
    const order: string[] = [];
    const events: V2AttemptEvent[] = [];
    const scripted = scriptedFetch([rateLimited('0'), json(200, {}, { 'x-request-id': 'req_ok' })]);
    const client = new Zernio({
      apiKey: 'sk_test',
      fetch: scripted.fetch,
      v2: { onAttempt: (event) => order.push(`client:${event.attempt}`) },
    });

    await client.v2.accounts.listAccounts({
      onAttempt: (event) => {
        order.push(`call:${event.attempt}`);
        events.push(event);
      },
    });

    expect(order).toEqual(['client:1', 'call:1', 'client:2', 'call:2']);
    expect(events).toEqual([
      {
        operationId: 'listAccounts',
        attempt: 1,
        status: 429,
        code: 'rate_limited',
        requestId: 'req_1',
        retryable: true,
        retry: true,
        reason: 'rate_limited',
        waitMs: 0,
      },
      {
        operationId: 'listAccounts',
        attempt: 2,
        status: 200,
        code: null,
        requestId: 'req_ok',
        retryable: false,
        retry: false,
        reason: 'success',
        waitMs: null,
      },
    ]);
  });

  it.each([
    ['a 503 on a non-idempotent POST', [unavailable('req_a', '0')], 'not_replay_safe'],
    ['a refusal the API marks not retryable', [apiError(400, {})], 'not_retryable'],
    ['the last allowed attempt', [unavailable('req_a', '0'), unavailable('req_b', '0')], 'max_retries'],
    ['a Retry-After over a minute', [rateLimited('120')], 'retry_after_too_long'],
  ] as const)('names why it stops after %s', async (_label, steps, reason) => {
    const events: V2AttemptEvent[] = [];
    const { client } = v2Client([...steps], { maxRetries: 1 });
    const onAttempt = (event: V2AttemptEvent) => events.push(event);

    const call = reason === 'not_replay_safe'
      ? client.v2.connections.discoverImapSettings({ body: { email: 'a@example.com' }, onAttempt })
      : client.v2.accounts.listAccounts({ onAttempt });
    await call.catch(() => undefined);

    expect(events.at(-1)).toMatchObject({ retry: false, reason, waitMs: null });
  });

  it('reports a network error retry with its backoff wait', async () => {
    const events: V2AttemptEvent[] = [];
    const { client } = v2Client([networkFailure('ECONNRESET'), json(200, {})]);

    await client.v2.accounts.listAccounts({ onAttempt: (event) => events.push(event) });

    expect(events[0]).toMatchObject({ status: 0, code: 'network_error', requestId: null, retry: true, reason: 'network_error' });
    expect(events[0].waitMs).toBeGreaterThan(0);
  });

  it('onResponse gives the status, headers and the requestId from x-request-id on success', async () => {
    const responses: V2ResponseInfo[] = [];
    const { client } = v2Client([json(200, { ok: true }, { 'x-request-id': 'req_200' })]);

    const body = await client.v2.accounts.listAccounts({ onResponse: (response) => responses.push(response) });

    expect(body).toEqual({ ok: true });
    expect(responses).toHaveLength(1);
    expect(responses[0]).toMatchObject({ operationId: 'listAccounts', status: 200, requestId: 'req_200' });
    expect(responses[0].headers.get('x-request-id')).toBe('req_200');
  });

  it('onResponse runs once per page when paginating', async () => {
    const requestIds: Array<string | null> = [];
    const { client } = v2Client([
      json(200, { data: [{ id: 'a' }], pagination: { nextCursor: 'c2', hasMore: true } }, { 'x-request-id': 'req_p1' }),
      json(200, { data: [{ id: 'b' }], pagination: { nextCursor: null, hasMore: false } }, { 'x-request-id': 'req_p2' }),
    ]);

    for await (const post of client.v2.posts.listPostsAll({ onResponse: (response) => requestIds.push(response.requestId) })) expect(post.id).toBeTruthy();

    expect(requestIds).toEqual(['req_p1', 'req_p2']);
  });

  it('a throwing or rejecting onAttempt or onResponse never breaks the call or its retries', async () => {
    const { client, calls } = v2Client([unavailable('req_a', '0'), json(200, { ok: true })]);

    const body = await client.v2.accounts.listAccounts({
      onAttempt: () => {
        throw new Error('listener bug');
      },
      onResponse: async () => {
        throw new Error('async listener bug');
      },
    });

    expect(body).toEqual({ ok: true });
    expect(calls).toHaveLength(2);
  });

  it('waitForJob still throws its timeout ZernioV2JobError when the wait ends during a retry sleep', async () => {
    const { client, calls } = v2Client([unavailable('req_a', '5')]);

    await expect(client.v2.waitForJob('job_1', { timeoutMs: 50 })).rejects.toMatchObject({ name: 'ZernioV2JobError', reason: 'timeout' });
    expect(calls).toHaveLength(1);
  });
});
