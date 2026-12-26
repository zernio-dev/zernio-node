/**
 * Example: Create and publish a post
 *
 * This publishes immediately to the first available X account.
 * Set ZERNIO_API_KEY, then run: npx tsx examples/create-post.ts
 */

import Zernio, { ZernioV2Error } from '@zernio/node';

async function main() {
  // Initialize the client (uses ZERNIO_API_KEY env var by default)
  const zernio = new Zernio();

  try {
    // List connected X accounts
    const accountsData = await zernio.v2.accounts.listAccounts({
      query: { platform: 'twitter', status: 'connected', excludeHidden: true },
    });
    console.log('Connected accounts:');
    for (const account of accountsData.data) {
      console.log(`  - ${account.platform}: @${account.username} (${account.id})`);
    }

    // Find a Twitter account
    const twitterAccount = accountsData.data.find((a) => !a.needsReconnection && a.platformStatus === 'active');
    if (!twitterAccount) {
      console.log('No X account ready to publish. Skipping post creation.');
      return;
    }

    // Create a post (publish immediately)
    const post = await zernio.v2.posts.createPost({
      body: {
        content: 'Hello from the Zernio SDK! This is a test post. 🚀',
        platforms: [
          {
            platform: 'twitter',
            accountId: twitterAccount.id,
          },
        ],
        publishNow: true,
      },
    });

    console.log('\nPost accepted for publishing.');
    console.log(`  ID: ${post.id}`);
    console.log(`  Status: ${post.status}`);
  } catch (error) {
    if (error instanceof ZernioV2Error) {
      console.error(`API Error (${error.status}): ${error.message}`);
      if (error.code) {
        console.error(`  Code: ${error.code}`);
      }
    } else {
      throw error;
    }
  }
}

main();
