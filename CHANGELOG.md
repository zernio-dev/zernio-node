# Changelog

All notable changes to the Late Node.js SDK will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Ships as 0.4.2, the first release of the 0.4 line. It has no breaking change from 0.3.172: a `^0.3` range stays on 0.3.172, so run `npm install @zernio/node@^0.4` to get the fixes below.

### Added
- `client.v2`: the Zernio API v2 (`https://api.zernio.com/v2`, available from December 7, 2026) as a second namespace generated from the v2 spec, with typed `ZernioV2Error`s, automatic `Idempotency-Key`s, retries that honour `Retry-After`, a 60 s per-attempt timeout, `...All` cursor iterators and `waitForJob()`. v1 is unchanged and supported until March 7, 2027. Ships as 0.3.1: package.json is 0.3.0 and the regeneration workflow bumps the patch before it publishes.
- `zernio.track(eventName, options)`: sends one conversion event to `POST /v1/events`. It returns the event's `eventId` (defaults to `orderId`, else a random UUID) to share with a browser pixel, retries rate limits, server errors and network failures with backoff (3 attempts in total) (respecting `Retry-After`, one `Idempotency-Key` across attempts), and throws a `TrackError` with the API's `code` and the `field` to fix. User data is sent in plain text because the API hashes it per platform; a SHA-256 `email` or `phone` is refused.
- `fetch` client option: a custom fetch used for every request, for logging, tracing, proxying or guarding calls. It receives the final `Request` with the auth header set, and a `fetch` passed to a single call replaces it for that call.

### Changed
- `track()` throws a `TrackError` when the last attempt fails on the network (fetch's `TypeError`), instead of the raw error: `statusCode` 0 (the API could not be reached), `attempts` says how many requests were made, and `cause` holds the network error. Timeouts and aborts still reject with their own `DOMException`, unretried.

### Fixed
- `client.v2`: a 5xx without the v2 error body (a gateway 502 or 504, for example) is now `retryable` (501 excepted), so GETs and keyed operations retry it like the API's own 5xx.
- The `timeout` client option is now applied to every request (it was previously ignored). The default is 300000 ms, and a timed-out call rejects with a `TimeoutError` DOMException. A per-call `signal` replaces the timeout for that call. If you set `timeout` by hand and use `publishNow`, allow for publishes that take minutes. A timed-out create can still complete on the server, so retry it with the same `Idempotency-Key`.

## [0.3.151] - 2026-12-10

### Added
- `client.v2` call options `maxRetries` (per call, wins over the client value), `deadline` (a total budget in ms for the call, retries and waits included, also on the client under `v2`), `onAttempt` (an event after every attempt with its status, code, requestId, retry decision, reason and wait, on the client and per call) and `onResponse` (the successful response's status, requestId and headers). New exported types: `V2AttemptEvent`, `V2AttemptReason`, `V2ResponseInfo`.
- A call that runs out of its `deadline` throws a `ZernioV2Error` with code `deadline_exceeded`, and a `signal` aborted after at least one attempt throws one with code `cancelled`; both carry the last attempt's error as `cause` and its `requestId`. An abort during the first attempt still rejects with the signal's reason, and `waitForJob` behaves as before.

### Changed
- `client.v2`: a `signal` aborted after a finished attempt (during a retry wait or a later attempt) now rejects with a `ZernioV2Error` with code `cancelled`, not with `signal.reason`.

## [0.2.519] - 2026-08-07

### Fixed
- **Security: API keys leaked between client instances.** The auth interceptor was registered on a module-global HTTP client, so every `new Zernio({ apiKey })` stacked another interceptor on the same shared client and the last-constructed key won for **all** in-flight requests. In a process serving more than one tenant (a server handling concurrent requests, a worker looping over accounts), one tenant's call could go out carrying another tenant's token and return their data. Each instance now owns its client, and `baseURL` and `defaultHeaders` are per-instance for the same reason. Upgrade if you construct more than one `Zernio` in a process.

Releases between 0.1.0 and 0.2.518 were automated regenerations from the OpenAPI spec and are not itemised here.

## [0.1.0] - 2025-01-16

### Added
- Initial public release
- Full coverage of Late API endpoints
- TypeScript support with full type definitions
- Support for all 13 social media platforms: Instagram, TikTok, YouTube, LinkedIn, X/Twitter, Facebook, Pinterest, Threads, Bluesky, Reddit, Snapchat, Telegram, and Google Business Profile
- Error handling with specialized error classes (`LateApiError`, `RateLimitError`, `ValidationError`)
- Rate limit information in error responses
- ESLint configuration for code quality
- Comprehensive test suite

### API Coverage
- Posts: create, list, get, update, delete, retry, bulk upload
- Accounts: list, health check, follower stats, Google Business reviews, LinkedIn mentions
- Profiles: create, list, get, update, delete
- Analytics: post metrics, LinkedIn analytics, YouTube daily views
- Account Groups: create, list, update, delete
- Queue: slots management, preview
- Webhooks: settings management, logs, testing
- API Keys: create, list, delete
- Media: presigned URL generation
- Tools: downloads, hashtag checking, transcripts
- Users: list, get
- Usage: stats
- Logs: list, get
- Connect: OAuth flows for all platforms
- Reddit: feed, search
- Invites: platform invites management
