import { TrackError, type ZernioErrorBody } from './errors';

/** Click and browser ids from the ad click or the site's cookies. Sent to the platforms unhashed. */
export interface TrackClickIds {
  fbc?: string;
  fbp?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  li_fat_id?: string;
  ttclid?: string;
  ttp?: string;
  epik?: string;
  rdt_cid?: string;
  rdt_uuid?: string;
  aleid?: string;
  alart?: string;
  axwrt?: string;
  twclid?: string;
  msclkid?: string;
  sccid?: string;
  scid?: string;
  tblci?: string;
  ob_click_id?: string;
  irclickid?: string;
  awc?: string;
  dclid?: string;
  tdid?: string;
  uid2?: string;
  uid2Token?: string;
}

/**
 * The person behind the event. More fields mean higher match rates.
 *
 * Send email, phone, names and address fields in plain text: Zernio normalizes and hashes them per platform before
 * they leave Zernio, and stores email, phone and `externalId` only as SHA-256 hashes. A value you hash yourself
 * cannot be matched (Google, Snapchat, Klaviyo and others need their own normalization or the plain value), so
 * `track()` refuses a SHA-256 `email` or `phone`.
 */
export interface TrackUser extends TrackClickIds {
  email?: string;
  /** Ideally E.164, e.g. `+14155551234`. */
  phone?: string;
  firstName?: string;
  lastName?: string;
  /** Your stable customer id (CRM user id). */
  externalId?: string;
  /** The visitor's IP address, sent as the API's `user.ipAddress`. */
  ip?: string;
  userAgent?: string;
  /** ISO 3166-1 alpha-2, e.g. `us`. Also decides whether EEA/UK/CH consent rules apply. */
  country?: string;
  city?: string;
  state?: string;
  zip?: string;
  /** YYYYMMDD. */
  dob?: string;
  /** `f` or `m`. */
  gender?: string;
  /** Meta lead id from a Lead Ad submission. */
  leadId?: string;
  /** The Zernio tag's visitor id (the `_zid` cookie), to join the event to the tracked visit. */
  visitorId?: string;
  /** Click ids this SDK version does not list yet, sent as given. */
  clickIds?: Record<string, string>;
}

export type TrackConsentSignal = 'GRANTED' | 'DENIED';

/** Google Consent Mode's four signals. A signal left out counts as `DENIED` for visitors in the EEA, the UK and Switzerland. */
export interface TrackConsent {
  adStorage?: TrackConsentSignal;
  adUserData?: TrackConsentSignal;
  adPersonalization?: TrackConsentSignal;
  analyticsStorage?: TrackConsentSignal;
}

export interface TrackOptions {
  /** Profile the event belongs to. Its saved destinations receive the event. */
  profileId: string;
  /**
   * Dedup key shared with your browser pixel. Defaults to `orderId`, else a random UUID. Read it back from the
   * result and give the same one to the pixel so the platforms count the conversion once.
   */
  eventId?: string;
  /** Your order id. Becomes the default `eventId` and is sent to Meta as `order_id`. */
  orderId?: string;
  /** When the conversion happened, as a Date or unix seconds. Defaults to now. */
  eventTime?: Date | number;
  value?: number;
  /** ISO 4217, e.g. `EUR`. */
  currency?: string;
  user?: TrackUser;
  /** Platform fields Zernio does not model, sent as the event's `platformData` (Meta: merged into `custom_data`). */
  properties?: Record<string, unknown>;
  sourceUrl?: string;
  actionSource?: 'web' | 'app' | 'offline' | 'crm' | 'phone_call' | 'system_generated' | 'business_messaging';
  items?: Array<{ id?: string; name?: string; price?: number; quantity?: number; category?: string }>;
  campaign?: { id?: string; name?: string };
  consent?: TrackConsent;
  /** Send to these destinations instead of the profile's saved ones. */
  destinations?: Array<{ accountId: string; destinationId: string }>;
  /** Forwarded as each platform's test code. Test events are not stored. */
  testCode?: string;
  /** `async` answers at once (202) and sends in the background. */
  mode?: 'sync' | 'async';
  /** Aborts the call, retries included. Replaces the client timeout. */
  signal?: AbortSignal;
  /** Attempts before giving up on rate limits, server errors and network failures. @default 3 */
  maxAttempts?: number;
}

export interface TrackDestinationResult {
  accountId?: string;
  destinationId?: string;
  platform?: string;
  eventsSent?: number;
  eventsFailed?: number;
  eventsDropped?: number;
  eventsSkipped?: number;
  failures?: Array<{ eventIndex?: number; eventId?: string; message?: string; code?: string | number; field?: string }>;
  /** Set when the destination could not be reached at all. */
  error?: string;
  /** The send failed for now and Zernio is retrying it. */
  retrying?: boolean;
  traceId?: string;
  [key: string]: unknown;
}

export interface TrackResponse {
  eventsReceived: number;
  stored: boolean;
  testCode: string | null;
  queuedDestinations?: number;
  /** One per destination. A destination that failed does not fail the call: check `error` and `eventsFailed`. */
  destinations: TrackDestinationResult[];
  /** `no_destination`: no forwarding rule took the event, so it was stored but sent to no platform. */
  warnings?: Array<{ code: string; message: string }>;
  [key: string]: unknown;
}

export interface TrackResult {
  /** The event's dedup key, generated when you passed none. */
  eventId: string;
  response: TrackResponse;
}

export interface TrackConnection {
  apiKey: string;
  baseURL: string;
  headers: Record<string, string>;
  fetch: typeof fetch | undefined;
  timeout: number | undefined;
}

const USER_FIELDS = new Set([
  'email', 'phone', 'firstName', 'lastName', 'externalId', 'userAgent', 'country',
  'city', 'state', 'zip', 'dob', 'gender', 'leadId', 'visitorId',
]);
const SHA256_HEX = /^[0-9a-f]{64}$/i;
const UNIX_SECONDS_CEILING = 1e11;
const BASE_DELAY_MS = 500;
const MAX_WAIT_MS = 60_000;

export async function sendTrackedEvent({ connection, eventName, options }: {
  connection: TrackConnection;
  eventName: string;
  options: TrackOptions;
}): Promise<TrackResult> {
  const eventId = options.eventId ?? options.orderId ?? randomId();
  const body = JSON.stringify(buildRequestBody({ eventName, eventId, options }));
  const idempotencyKey = randomId();
  const maxAttempts = attemptsAllowed(options.maxAttempts);
  const signal = options.signal;

  for (let attempt = 1; ; attempt++) {
    let response: Response;
    try {
      response = await postEvents({ connection, body, idempotencyKey, signal });
    } catch (error) {
      if (!isNetworkFailure(error)) throw error;
      if (attempt >= maxAttempts) throw networkFailure({ eventName, error, attempts: attempt });
      await sleep({ ms: backoffMs(attempt), signal });
      continue;
    }

    if (response.ok) return { eventId, response: (await response.json()) as TrackResponse };

    const errorBody = await readErrorBody(response);
    const waitMs = isRetryableStatus(response.status) ? retryWaitMs({ response, attempt }) : undefined;
    if (waitMs === undefined || attempt >= maxAttempts) {
      throw apiFailure({ eventName, status: response.status, body: errorBody, attempts: attempt });
    }
    await sleep({ ms: waitMs, signal });
  }
}

export function buildRequestBody({ eventName, eventId, options }: {
  eventName: string;
  eventId: string;
  options: TrackOptions;
}): Record<string, unknown> {
  refuseUnusableInput({ eventName, options });
  const { profileId, destinations, consent, testCode, mode } = options;
  const event = {
    eventName,
    eventTime: unixSeconds(options.eventTime),
    eventId,
    value: options.value,
    currency: options.currency,
    user: toApiUser(options.user ?? {}),
    items: options.items,
    sourceUrl: options.sourceUrl,
    campaign: options.campaign,
    actionSource: options.actionSource,
    platformData: platformDataOf(options),
  };
  return { profileId, events: [event], destinations, consent, testCode, mode };
}

export function toApiUser(user: TrackUser): Record<string, unknown> {
  const apiUser: Record<string, unknown> = {};
  const clickIds: Record<string, string> = { ...user.clickIds };
  for (const [key, value] of Object.entries(user)) {
    if (value === undefined || key === 'clickIds') continue;
    if (key === 'ip') apiUser['ipAddress'] = value;
    else if (USER_FIELDS.has(key)) apiUser[key] = value;
    else clickIds[key] = value as string;
  }
  if (Object.keys(clickIds).length > 0) apiUser['clickIds'] = clickIds;
  return apiUser;
}

/** The track() option an API `param` such as `events.0.user.clickIds.fbc` points at. */
export function trackFieldOf(param: string | undefined): string | undefined {
  if (!param) return undefined;
  const eventField = param.match(/^events\.\d+\.(.+)$/)?.[1];
  if (eventField === undefined) return param;
  return eventField
    .replace(/^user\.ipAddress$/, 'user.ip')
    .replace(/^user\.clickIds\./, 'user.')
    .replace(/^platformData\.order_id$/, 'orderId')
    .replace(/^platformData\b/, 'properties');
}

function refuseUnusableInput({ eventName, options }: { eventName: string; options: TrackOptions }): void {
  if (!eventName.trim()) throw inputFailure({ eventName, field: 'eventName', message: 'eventName is empty. Pass an event name such as "Purchase" or "Lead".' });
  if (!options.profileId) throw inputFailure({ eventName, field: 'profileId', message: 'profileId is missing. Pass the id of the Zernio profile whose destinations should receive the event.' });
  for (const field of ['email', 'phone'] as const) {
    if (SHA256_HEX.test(options.user?.[field]?.trim() ?? '')) {
      throw inputFailure({
        eventName,
        field: `user.${field}`,
        message: `user.${field} looks like a SHA-256 hash. Send it in plain text: Zernio normalizes and hashes it per platform, and a hash it did not make cannot be matched.`,
      });
    }
  }
  if (typeof options.eventTime === 'number' && options.eventTime > UNIX_SECONDS_CEILING) {
    throw inputFailure({ eventName, field: 'eventTime', message: 'eventTime looks like milliseconds. Pass unix seconds or a Date.' });
  }
}

function unixSeconds(eventTime: Date | number | undefined): number {
  if (eventTime instanceof Date) return Math.floor(eventTime.getTime() / 1000);
  return eventTime ?? Math.floor(Date.now() / 1000);
}

function platformDataOf({ properties, orderId }: TrackOptions): Record<string, unknown> | undefined {
  if (!properties && orderId === undefined) return undefined;
  return { ...properties, ...(orderId === undefined ? {} : { order_id: orderId }) };
}

async function postEvents({ connection, body, idempotencyKey, signal }: {
  connection: TrackConnection;
  body: string;
  idempotencyKey: string;
  signal: AbortSignal | undefined;
}): Promise<Response> {
  const doFetch = connection.fetch ?? globalThis.fetch;
  if (typeof doFetch !== 'function') throw new Error('track() needs fetch: run on Node 18+ or pass the fetch client option.');
  return doFetch(`${connection.baseURL.replace(/\/+$/, '')}/v1/events`, {
    method: 'POST',
    headers: {
      ...connection.headers,
      'Content-Type': 'application/json',
      Authorization: `Bearer ${connection.apiKey}`,
      'Idempotency-Key': idempotencyKey,
    },
    body,
    signal: signal ?? (connection.timeout === undefined ? undefined : AbortSignal.timeout(connection.timeout)),
  });
}

// 409 is the Idempotency-Key of an earlier attempt still being processed; every retry reuses that key, so it is safe.
function isRetryableStatus(status: number): boolean {
  return status === 409 || status === 429 || status >= 500;
}

// fetch rejects with a TypeError when the request never got an answer. Timeouts and aborts are not retried.
function isNetworkFailure(error: unknown): error is TypeError {
  return error instanceof TypeError;
}

function retryWaitMs({ response, attempt }: { response: Response; attempt: number }): number | undefined {
  const askedMs = retryAfterMs({ headers: response.headers, rateLimited: response.status === 429 });
  if (askedMs === undefined) return backoffMs(attempt);
  return askedMs <= MAX_WAIT_MS ? askedMs : undefined;
}

function retryAfterMs({ headers, rateLimited }: { headers: Headers; rateLimited: boolean }): number | undefined {
  const retryAfter = headers.get('Retry-After');
  if (retryAfter !== null) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
    const date = Date.parse(retryAfter);
    if (!Number.isNaN(date)) return Math.max(0, date - Date.now());
  }
  if (!rateLimited) return undefined;
  const reset = Number(headers.get('X-RateLimit-Reset'));
  return reset > 0 ? Math.max(0, reset * 1000 - Date.now()) : undefined;
}

function backoffMs(attempt: number): number {
  const ceiling = BASE_DELAY_MS * 2 ** (attempt - 1);
  return ceiling / 2 + Math.random() * (ceiling / 2);
}

function attemptsAllowed(maxAttempts: number | undefined): number {
  return maxAttempts !== undefined && Number.isFinite(maxAttempts) && maxAttempts >= 1 ? Math.floor(maxAttempts) : 3;
}

function sleep({ ms, signal }: { ms: number; signal: AbortSignal | undefined }): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function readErrorBody(response: Response): Promise<ZernioErrorBody | undefined> {
  try {
    return (await response.json()) as ZernioErrorBody;
  } catch {
    return undefined;
  }
}

function apiFailure({ eventName, status, body, attempts }: {
  eventName: string;
  status: number;
  body: ZernioErrorBody | undefined;
  attempts: number;
}): TrackError {
  const field = trackFieldOf(body?.param);
  const reason = body?.error || body?.message || `HTTP ${status}`;
  const code = body?.code ? ` ${body.code}` : '';
  const fix = field ? ` Fix \`${field}\` and call track() again.` : '';
  const tries = attempts > 1 ? ` after ${attempts} attempts` : '';
  return new TrackError({
    message: `track("${eventName}") failed with ${status}${code}${tries}: ${reason}${fix}`,
    statusCode: status,
    field,
    attempts,
    body,
  });
}

function networkFailure({ eventName, error, attempts }: { eventName: string; error: TypeError; attempts: number }): TrackError {
  const tries = attempts > 1 ? ` after ${attempts} attempts` : '';
  return new TrackError({
    message: `track("${eventName}") could not reach the Zernio API${tries}: ${networkReason(error)}`,
    statusCode: undefined,
    attempts,
    cause: error,
  });
}

// undici rejects with a generic "fetch failed" and keeps the reason (ECONNREFUSED, ENOTFOUND...) on its cause.
function networkReason(error: TypeError): string {
  const code = ((error as { cause?: unknown }).cause as { code?: unknown } | undefined)?.code;
  return typeof code === 'string' ? `${error.message} (${code})` : error.message;
}

function inputFailure({ eventName, field, message }: { eventName: string; field: string; message: string }): TrackError {
  return new TrackError({
    message: `track("${eventName}") was not sent: ${message}`,
    statusCode: 400,
    field,
    attempts: 0,
    body: { error: message, code: 'invalid_track_input' },
  });
}

// Node 18 has no global Web Crypto unless started with --experimental-global-webcrypto, and importing node:crypto
// would break edge bundles. The id is a dedup key, not a secret, so Math.random is enough there.
function randomId(): string {
  const webCrypto = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (webCrypto?.randomUUID) return webCrypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
