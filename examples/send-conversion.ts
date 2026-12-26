/**
 * Send a purchase with the browser's event ID and the original Unix timestamp in seconds.
 * Use an API key with ads access and the ID of a profile with forwarding rules.
 * Set ZERNIO_API_KEY, ZERNIO_PROFILE_ID, EVENT_ID, EVENT_TIME, BUYER_EMAIL and
 * IDEMPOTENCY_KEY (a unique string per request, up to 255 characters), then run
 * npx tsx examples/send-conversion.ts
 */
import Zernio from '@zernio/node';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error('Set ' + name);
  return value;
}

async function main() {
  const zernio = new Zernio();
  const eventTime = Number(required('EVENT_TIME'));
  if (!Number.isSafeInteger(eventTime) || eventTime <= 0) throw new Error('Expected Unix seconds');
  const result = await zernio.v2.tracking.createTrackingEvents({
    idempotencyKey: required('IDEMPOTENCY_KEY'), // reuse only for retries of this request
    body: {
      profileId: required('ZERNIO_PROFILE_ID'),
      events: [{
        eventName: 'Purchase',
        eventId: required('EVENT_ID'),
        eventTime,
        value: 49.9,
        currency: 'EUR',
        user: { email: required('BUYER_EMAIL') },
      }],
    },
  });
  // Accepted for processing. Check delivery separately with getTrackingEvent using the same eventId and profileId.
  console.log(result.eventsReceived, result.queuedDestinations);
}

main();
