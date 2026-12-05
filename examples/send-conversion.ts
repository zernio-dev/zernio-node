/**
 * Example: send a purchase to every ad platform saved for a profile, deduplicated with the browser pixel.
 *
 * Run with: ZERNIO_API_KEY=... ZERNIO_PROFILE_ID=... npx tsx examples/send-conversion.ts
 */

import Zernio, { TrackError } from '@zernio/node';

async function main() {
  const profileId = process.env['ZERNIO_PROFILE_ID'];
  if (!profileId) {
    console.error('Set ZERNIO_PROFILE_ID to the id of the profile whose ad accounts should receive the event.');
    process.exit(1);
  }
  const zernio = new Zernio();

  try {
    const { eventId, response } = await zernio.track('Purchase', {
      profileId,
      value: 49.9,
      currency: 'EUR',
      orderId: 'ord_1',
      user: {
        email: 'jane@example.com',
        phone: '+34600000000',
        ip: '203.0.113.7',
        userAgent: 'Mozilla/5.0',
        fbp: 'fb.1.1700000000000.1234567890',
        gclid: 'Cj0KCQiA',
      },
      properties: { content_type: 'product' },
    });

    // Give the same id to the pixel: fbq('track', 'Purchase', { value: 49.9, currency: 'EUR' }, { eventID: eventId })
    console.log(`Sent ${eventId}`);
    for (const destination of response.destinations) {
      const outcome = destination.error ?? `${destination.eventsSent ?? 0} sent, ${destination.eventsFailed ?? 0} failed`;
      console.log(`  - ${destination.platform}: ${outcome}`);
    }
  } catch (error) {
    if (error instanceof TrackError) {
      console.error(`Not sent (${error.code}${error.field ? `, fix ${error.field}` : ''}): ${error.message}`);
      process.exit(1);
    }
    throw error;
  }
}

main();
