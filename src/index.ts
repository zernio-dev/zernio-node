/**
 * Zernio - Official Node.js library for the Zernio API
 *
 * @example
 * ```typescript
 * import Zernio from '@zernio/node';
 *
 * const zernio = new Zernio();
 *
 * const post = await zernio.posts.create({
 *   body: {
 *     content: 'Hello world!',
 *     platforms: [{ platform: 'twitter', accountId: 'acc_123' }],
 *     publishNow: true,
 *   },
 * });
 * ```
 *
 * @packageDocumentation
 */

// Main client export (Zernio is primary, Late is kept for backwards compatibility)
export { Zernio, Zernio as default, Late, type ClientOptions } from './client';

// Error exports (ZernioApiError is primary, LateApiError is kept for backwards compatibility)
export {
  ZernioApiError,
  LateApiError,
  RateLimitError,
  ValidationError,
  TrackError,
  parseApiError,
} from './errors';

export type {
  TrackOptions,
  TrackResult,
  TrackResponse,
  TrackDestinationResult,
  TrackUser,
  TrackClickIds,
  TrackConsent,
  TrackConsentSignal,
} from './track';

// Re-export generated types for advanced usage
export * from './generated/types.gen';

export { ZernioV2Error, ZernioV2JobError, type V2Issue, type JobFailureReason } from './v2/errors';
export type { V2Client } from './v2/client';
export type { V2Options, CallOptions as V2CallOptions, V2AttemptEvent, V2AttemptReason, V2ResponseInfo } from './v2/types';
export type { WaitForJobOptions } from './v2/wait-for-job';
export type * as V2 from './v2/generated/types.gen';
