import { afterEach, describe, expect, it, vi } from 'vitest';
import Zernio, { TrackError, ZernioApiError } from '../src';
import { toApiUser, trackFieldOf } from '../src/track';

const PROFILE_ID = '665f1c2b9a1e4d0012345678';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const OK_BODY = { eventsReceived: 1, stored: true, testCode: null, destinations: [] };

interface SentRequest {
  url: string;
  init: RequestInit;
  body: { profileId: string; events: Array<Record<string, unknown> & { user: Record<string, unknown> }> } & Record<string, unknown>;
  headers: Record<string, string>;
}

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
}

function clientAnswering(...responses: Array<Response | Error>) {
  const sent: SentRequest[] = [];
  const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
    sent.push({ url, init, body: JSON.parse(init.body as string), headers: init.headers as Record<string, string> });
    const next = responses.shift() ?? json(200, OK_BODY);
    if (next instanceof Error) throw next;
    return next;
  });
  const client = new Zernio({
    apiKey: 'sk_test',
    baseURL: 'https://api.test/api',
    defaultHeaders: { 'X-Team': 'growth' },
    fetch: fetchMock as unknown as typeof fetch,
  });
  return { client, sent, fetchMock };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('track() request', () => {
  it('posts one event to /v1/events with the client auth, user agent and default headers', async () => {
    const { client, sent } = clientAnswering();
    const { response } = await client.track('Purchase', { profileId: PROFILE_ID, value: 49.9, currency: 'EUR' });

    expect(response).toEqual(OK_BODY);
    expect(sent).toHaveLength(1);
    expect(sent[0].url).toBe('https://api.test/api/v1/events');
    expect(sent[0].init.method).toBe('POST');
    expect(sent[0].headers['Authorization']).toBe('Bearer sk_test');
    expect(sent[0].headers['User-Agent']).toMatch(/^zernio-node\//);
    expect(sent[0].headers['X-Team']).toBe('growth');
    expect(sent[0].body.profileId).toBe(PROFILE_ID);
    expect(sent[0].body.events[0]).toMatchObject({ eventName: 'Purchase', value: 49.9, currency: 'EUR', user: {} });
  });

  it('works detached from the client, like the namespace methods', async () => {
    const { client, sent } = clientAnswering();
    const { track } = client;

    await track('Lead', { profileId: PROFILE_ID });
    expect(sent[0].headers['Authorization']).toBe('Bearer sk_test');
  });

  it('sends eventTime as unix seconds, now by default', async () => {
    vi.useFakeTimers({ now: new Date('2026-11-30T10:00:00.900Z'), toFake: ['Date'] });
    const { client, sent } = clientAnswering(json(200, OK_BODY), json(200, OK_BODY));

    await client.track('Lead', { profileId: PROFILE_ID });
    await client.track('Lead', { profileId: PROFILE_ID, eventTime: new Date('2026-11-01T00:00:00Z') });

    expect(sent[0].body.events[0].eventTime).toBe(1796032800);
    expect(sent[1].body.events[0].eventTime).toBe(1793491200);
  });

  it('maps properties to platformData and orderId to order_id', async () => {
    const { client, sent } = clientAnswering();
    await client.track('Purchase', { profileId: PROFILE_ID, orderId: 'ord_1', properties: { content_type: 'product' } });

    expect(sent[0].body.events[0].platformData).toEqual({ content_type: 'product', order_id: 'ord_1' });
  });

  it('passes request-level options through', async () => {
    const { client, sent } = clientAnswering();
    await client.track('Lead', {
      profileId: PROFILE_ID,
      testCode: 'TEST123',
      mode: 'async',
      consent: { adUserData: 'GRANTED' },
      destinations: [{ accountId: 'acc_1', destinationId: 'px_1' }],
    });

    expect(sent[0].body).toMatchObject({
      testCode: 'TEST123',
      mode: 'async',
      consent: { adUserData: 'GRANTED' },
      destinations: [{ accountId: 'acc_1', destinationId: 'px_1' }],
    });
  });
});

describe('track() user data', () => {
  it('sends email, phone and names as given, because the API hashes them per platform', async () => {
    const { client, sent } = clientAnswering();
    await client.track('Purchase', {
      profileId: PROFILE_ID,
      user: { email: ' Jane.Doe+promo@Gmail.com ', phone: '+1 (415) 555-1234', firstName: "O'Brien", externalId: 'crm_42' },
    });

    expect(sent[0].body.events[0].user).toEqual({
      email: ' Jane.Doe+promo@Gmail.com ',
      phone: '+1 (415) 555-1234',
      firstName: "O'Brien",
      externalId: 'crm_42',
    });
  });

  it('renames ip to ipAddress and moves click ids under clickIds', () => {
    expect(toApiUser({
      email: 'a@b.co',
      ip: '203.0.113.7',
      userAgent: 'Mozilla/5.0',
      fbp: 'fb.1.1700000000.123',
      fbc: 'fb.1.1700000000.abc',
      gclid: 'Cj0KCQ',
      ttclid: 'tt_1',
      visitorId: 'zid_1',
      clickIds: { newclid: 'n_1' },
    })).toEqual({
      email: 'a@b.co',
      ipAddress: '203.0.113.7',
      userAgent: 'Mozilla/5.0',
      visitorId: 'zid_1',
      clickIds: { newclid: 'n_1', fbp: 'fb.1.1700000000.123', fbc: 'fb.1.1700000000.abc', gclid: 'Cj0KCQ', ttclid: 'tt_1' },
    });
  });

  it('leaves clickIds out when there are none', () => {
    expect(toApiUser({ email: 'a@b.co', phone: undefined })).toEqual({ email: 'a@b.co' });
  });

  // sha256("test@example.com"), and sha256("14155551234") in upper case.
  it.each([
    ['email', '973dfe463ec85785f5f95af5ba3906eedb2d931c24e69824a89ea65dba4e813b'],
    ['phone', 'C6A349DFAAF5C3A368D3135014CC1BC7AEBF18F654F313F9C1D0B018A897B209'],
  ] as const)('refuses a SHA-256 %s before sending', async (field, hashed) => {
    const { client, fetchMock } = clientAnswering();
    const error = await client.track('Lead', { profileId: PROFILE_ID, user: { [field]: hashed } }).catch((e) => e);

    expect(error).toBeInstanceOf(TrackError);
    expect(error).toMatchObject({ field: `user.${field}`, attempts: 0, code: 'invalid_track_input' });
    expect(error.message).toContain('plain text');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses an eventTime in milliseconds', async () => {
    const { client, fetchMock } = clientAnswering();
    const error = await client.track('Lead', { profileId: PROFILE_ID, eventTime: Date.now() }).catch((e) => e);

    expect(error).toMatchObject({ name: 'TrackError', field: 'eventTime' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses a missing profileId', async () => {
    const { client } = clientAnswering();
    await expect(client.track('Lead', { profileId: '' })).rejects.toMatchObject({ field: 'profileId' });
  });
});

describe('track() eventId', () => {
  it('generates a UUID when none is given and returns the one it sent', async () => {
    const { client, sent } = clientAnswering(json(200, OK_BODY), json(200, OK_BODY));

    const first = await client.track('Lead', { profileId: PROFILE_ID });
    const second = await client.track('Lead', { profileId: PROFILE_ID });

    expect(first.eventId).toMatch(UUID);
    expect(sent[0].body.events[0].eventId).toBe(first.eventId);
    expect(second.eventId).not.toBe(first.eventId);
  });

  it('generates a UUID without Web Crypto (Node 18 without the global)', async () => {
    vi.stubGlobal('crypto', undefined);
    try {
      const { client } = clientAnswering();
      const { eventId } = await client.track('Lead', { profileId: PROFILE_ID });
      expect(eventId).toMatch(UUID);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('uses the given eventId, else the orderId', async () => {
    const { client, sent } = clientAnswering(json(200, OK_BODY), json(200, OK_BODY));

    const given = await client.track('Purchase', { profileId: PROFILE_ID, eventId: 'evt_shared', orderId: 'ord_1' });
    const fromOrder = await client.track('Purchase', { profileId: PROFILE_ID, orderId: 'ord_2' });

    expect(given.eventId).toBe('evt_shared');
    expect(fromOrder.eventId).toBe('ord_2');
    expect(sent[1].body.events[0].eventId).toBe('ord_2');
  });
});

describe('track() retries', () => {
  it.each([429, 500, 502, 503])('retries %s and resolves once the API accepts', async (status) => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { client, sent } = clientAnswering(json(status, { error: 'busy' }), json(200, OK_BODY));

    const { response } = await client.track('Lead', { profileId: PROFILE_ID });

    expect(response).toEqual(OK_BODY);
    expect(sent).toHaveLength(2);
  });

  it('reuses the same Idempotency-Key and body on every attempt', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { client, sent } = clientAnswering(json(503, {}), json(503, {}), json(200, OK_BODY));

    await client.track('Lead', { profileId: PROFILE_ID });

    const keys = sent.map((r) => r.headers['Idempotency-Key']);
    expect(keys[0]).toMatch(UUID);
    expect(new Set(keys).size).toBe(1);
    expect(new Set(sent.map((r) => r.init.body)).size).toBe(1);
  });

  it('gives up after 3 attempts with a TrackError saying so', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { client, sent } = clientAnswering(
      json(503, { error: 'Service unavailable', code: 'unavailable' }),
      json(503, { error: 'Service unavailable', code: 'unavailable' }),
      json(503, { error: 'Service unavailable', code: 'unavailable' }),
    );

    const error = await client.track('Lead', { profileId: PROFILE_ID }).catch((e) => e);

    expect(sent).toHaveLength(3);
    expect(error).toBeInstanceOf(TrackError);
    expect(error).toMatchObject({ statusCode: 503, code: 'unavailable', attempts: 3 });
    expect(error.message).toBe('track("Lead") failed with 503 unavailable after 3 attempts: Service unavailable');
  });

  it('waits for exponential backoff with jitter between attempts', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { client, sent } = clientAnswering(json(500, {}), json(500, {}), json(200, OK_BODY));

    const result = client.track('Lead', { profileId: PROFILE_ID });
    await vi.advanceTimersByTimeAsync(249);
    expect(sent).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(sent).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(499);
    expect(sent).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(sent).toHaveLength(3);
    await expect(result).resolves.toMatchObject({ response: OK_BODY });
  });

  it('waits as long as Retry-After says', async () => {
    vi.useFakeTimers();
    const { client, sent } = clientAnswering(json(429, { error: 'Too many requests' }, { 'Retry-After': '2' }), json(200, OK_BODY));

    const result = client.track('Lead', { profileId: PROFILE_ID });
    await vi.advanceTimersByTimeAsync(1999);
    expect(sent).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(sent).toHaveLength(2);
    await expect(result).resolves.toMatchObject({ response: OK_BODY });
  });

  it('does not wait out a Retry-After longer than a minute', async () => {
    const { client, sent } = clientAnswering(json(429, { error: 'Too many requests', code: 'rate_limit_exceeded' }, { 'Retry-After': '3600' }));

    const error = await client.track('Lead', { profileId: PROFILE_ID }).catch((e) => e);

    expect(sent).toHaveLength(1);
    expect(error).toMatchObject({ name: 'TrackError', statusCode: 429, code: 'rate_limit_exceeded', attempts: 1 });
  });

  it('backs off on a 5xx instead of waiting for X-RateLimit-Reset', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const reset = String(Math.floor(Date.now() / 1000) + 3600);
    const { client, sent } = clientAnswering(json(503, {}, { 'X-RateLimit-Reset': reset }), json(200, OK_BODY));

    await expect(client.track('Lead', { profileId: PROFILE_ID })).resolves.toMatchObject({ response: OK_BODY });
    expect(sent).toHaveLength(2);
  });

  it('stops waiting between attempts when the signal aborts', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const { client, sent } = clientAnswering(json(429, {}, { 'Retry-After': '30' }));

    const result = client.track('Lead', { profileId: PROFILE_ID, signal: controller.signal }).catch((e) => e);
    await vi.advanceTimersByTimeAsync(10);
    controller.abort();

    expect(await result).toMatchObject({ name: 'AbortError' });
    expect(sent).toHaveLength(1);
  });

  it.each([NaN, 0, Infinity])('falls back to 3 attempts for maxAttempts %s', async (maxAttempts) => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { client, sent } = clientAnswering(json(500, {}), json(500, {}), json(500, {}), json(500, {}));

    await expect(client.track('Lead', { profileId: PROFILE_ID, maxAttempts })).rejects.toMatchObject({ attempts: 3 });
    expect(sent).toHaveLength(3);
  });

  it('retries a network failure', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { client, sent } = clientAnswering(new TypeError('fetch failed'), json(200, OK_BODY));

    await expect(client.track('Lead', { profileId: PROFILE_ID })).resolves.toMatchObject({ response: OK_BODY });
    expect(sent).toHaveLength(2);
  });

  it('throws a TrackError with the network error as cause when every attempt fails on the network', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const lastFailure = new TypeError('fetch failed');
    const { client, sent } = clientAnswering(new TypeError('fetch failed'), new TypeError('fetch failed'), lastFailure);

    const result = client.track('Lead', { profileId: PROFILE_ID }).catch((e) => e);
    await vi.advanceTimersByTimeAsync(750);
    const error = await result;

    expect(sent).toHaveLength(3);
    expect(error).toBeInstanceOf(TrackError);
    expect(error).toMatchObject({ statusCode: undefined, attempts: 3 });
    expect(error.cause).toBe(lastFailure);
    expect(error.message).toBe('track("Lead") could not reach the Zernio API after 3 attempts: fetch failed');
  });

  it('wraps a network failure with maxAttempts 1 without retrying', async () => {
    const { client, sent } = clientAnswering(new TypeError('fetch failed'));

    const error = await client.track('Lead', { profileId: PROFILE_ID, maxAttempts: 1 }).catch((e) => e);

    expect(sent).toHaveLength(1);
    expect(error).toMatchObject({ name: 'TrackError', statusCode: undefined, attempts: 1 });
    expect(error.message).toBe('track("Lead") could not reach the Zernio API: fetch failed');
  });

  it('names the network reason undici keeps on the cause', async () => {
    const failure = Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } });
    const { client } = clientAnswering(failure);

    const error = await client.track('Lead', { profileId: PROFILE_ID, maxAttempts: 1 }).catch((e) => e);

    expect(error.message).toBe('track("Lead") could not reach the Zernio API: fetch failed (ECONNREFUSED)');
  });

  it('leaves cause unset on a TrackError the API answered', async () => {
    const { client } = clientAnswering(json(400, { error: 'Bad currency' }));

    const error = await client.track('Lead', { profileId: PROFILE_ID }).catch((e) => e);

    expect(Object.prototype.hasOwnProperty.call(error, 'cause')).toBe(false);
  });

  it('keeps a timeout as the TimeoutError fetch rejected with', async () => {
    const timeout = new DOMException('The operation timed out.', 'TimeoutError');
    const { client, sent } = clientAnswering(timeout);

    await expect(client.track('Lead', { profileId: PROFILE_ID })).rejects.toBe(timeout);
    expect(sent).toHaveLength(1);
  });

  it('does not retry an abort', async () => {
    const abort = new DOMException('The operation was aborted.', 'AbortError');
    const { client, sent } = clientAnswering(abort);

    await expect(client.track('Lead', { profileId: PROFILE_ID })).rejects.toBe(abort);
    expect(sent).toHaveLength(1);
  });

  it.each([400, 401, 403, 404, 422])('never retries %s', async (status) => {
    const { client, sent } = clientAnswering(json(status, { error: 'No' }));

    await expect(client.track('Lead', { profileId: PROFILE_ID })).rejects.toMatchObject({ statusCode: status, attempts: 1 });
    expect(sent).toHaveLength(1);
  });

  it('honours maxAttempts', async () => {
    const { client, sent } = clientAnswering(json(500, {}));

    await expect(client.track('Lead', { profileId: PROFILE_ID, maxAttempts: 1 })).rejects.toMatchObject({ statusCode: 500 });
    expect(sent).toHaveLength(1);
  });
});

describe('track() errors', () => {
  it('names the track() field the API refused and how to fix it', async () => {
    const { client } = clientAnswering(json(400, {
      error: 'Use a three-letter currency code',
      type: 'invalid_request_error',
      code: 'invalid_field_value',
      param: 'events.0.currency',
    }));

    const error = await client.track('Purchase', { profileId: PROFILE_ID, currency: 'EURO' }).catch((e) => e);

    expect(error).toBeInstanceOf(TrackError);
    expect(error).toBeInstanceOf(ZernioApiError);
    expect(error).toMatchObject({ statusCode: 400, code: 'invalid_field_value', param: 'events.0.currency', field: 'currency', type: 'invalid_request_error' });
    expect(error.message).toBe(
      'track("Purchase") failed with 400 invalid_field_value: Use a three-letter currency code Fix `currency` and call track() again.',
    );
  });

  it('keeps the message when the API names no field', async () => {
    const { client } = clientAnswering(json(401, { error: 'Invalid API key', code: 'invalid_credentials' }));

    const error = await client.track('Lead', { profileId: PROFILE_ID }).catch((e) => e);

    expect(error.field).toBeUndefined();
    expect(error.isAuthError()).toBe(true);
    expect(error.message).toBe('track("Lead") failed with 401 invalid_credentials: Invalid API key');
  });

  it('falls back to the status when the body is not JSON', async () => {
    const { client } = clientAnswering(new Response('<html>', { status: 404 }));

    await expect(client.track('Lead', { profileId: PROFILE_ID })).rejects.toThrow('track("Lead") failed with 404: HTTP 404');
  });

  it.each([
    ['events.0.currency', 'currency'],
    ['events.0.user.ipAddress', 'user.ip'],
    ['events.0.user.clickIds.fbc', 'user.fbc'],
    ['events.0.platformData.order_id', 'orderId'],
    ['events.0.platformData.content_type', 'properties.content_type'],
    ['events.0.eventTime', 'eventTime'],
    ['profileId', 'profileId'],
    ['destinations.0.accountId', 'destinations.0.accountId'],
    [undefined, undefined],
  ])('maps API param %s to track() field %s', (param, field) => {
    expect(trackFieldOf(param)).toBe(field);
  });
});
