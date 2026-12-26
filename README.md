<p align="center">
  <a href="https://zernio.com">
    <img src="https://zernio.com/brand/icon-primary.png" alt="Zernio" width="60">
  </a>
</p>

<h1 align="center">Zernio Node.js SDK</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@zernio/node"><img src="https://img.shields.io/npm/v/@zernio/node.svg" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" alt="License"></a>
</p>

<p align="center">
  <strong>Marketing infrastructure for agents.</strong>
</p>

The official Node.js SDK for the [Zernio API](https://zernio.com). We provide marketing infrastructure for products and agents: posting, DMs and comments inbox, ads, analytics, white-label creator campaigns, SMS/WhatsApp/calls and conversions, through one API and MCP.

## Installation

```bash
npm install @zernio/node
```

## Quick Start

```typescript
import Zernio from '@zernio/node';

const zernio = new Zernio(); // Uses ZERNIO_API_KEY env var

// Publish to multiple platforms with one call
const { data: post } = await zernio.posts.createPost({
  body: {
    content: 'Hello world from Zernio!',
    platforms: [
      { platform: 'twitter', accountId: 'acc_xxx' },
      { platform: 'linkedin', accountId: 'acc_yyy' },
      { platform: 'instagram', accountId: 'acc_zzz' },
    ],
    publishNow: true,
  },
});

console.log(`Published to ${post.platforms.length} platforms!`);
```

## Configuration

```typescript
const zernio = new Zernio({
  apiKey: 'your-api-key', // Defaults to process.env['ZERNIO_API_KEY']
  baseURL: 'https://zernio.com/api',
  timeout: 300000,
  fetch: myFetch, // optional, wraps every request
});
```

A per-call `signal` overrides `timeout`, and a timed-out call rejects with a `TimeoutError`.

## Examples

### Schedule a Post

```typescript
const { data: post } = await zernio.posts.createPost({
  body: {
    content: 'This post will go live tomorrow at 10am',
    platforms: [{ platform: 'instagram', accountId: 'acc_xxx' }],
    scheduledFor: '2025-02-01T10:00:00Z',
  },
});
```

### Platform-Specific Content

Customize content per platform while posting to all at once:

```typescript
const { data: post } = await zernio.posts.createPost({
  body: {
    content: 'Default content',
    platforms: [
      {
        platform: 'twitter',
        accountId: 'acc_twitter',
        platformSpecificContent: 'Short & punchy for X',
      },
      {
        platform: 'linkedin',
        accountId: 'acc_linkedin',
        platformSpecificContent: 'Professional tone for LinkedIn with more detail.',
      },
    ],
    publishNow: true,
  },
});
```

### Upload Media

```typescript
// 1. Get presigned upload URL
const { data: presign } = await zernio.media.getMediaPresignedUrl({
  body: { filename: 'video.mp4', contentType: 'video/mp4' },
});

// 2. Upload your file
await fetch(presign.uploadUrl, {
  method: 'PUT',
  body: videoBuffer,
  headers: { 'Content-Type': 'video/mp4' },
});

// 3. Create post with media
const { data: post } = await zernio.posts.createPost({
  body: {
    content: 'Check out this video!',
    mediaUrls: [presign.publicUrl],
    platforms: [
      { platform: 'tiktok', accountId: 'acc_xxx' },
      { platform: 'youtube', accountId: 'acc_yyy', youtubeTitle: 'My Video' },
    ],
    publishNow: true,
  },
});
```

### Get Analytics

```typescript
const { data } = await zernio.analytics.getAnalytics({
  query: { postId: 'post_xxx' },
});

console.log('Views:', data.analytics.views);
console.log('Likes:', data.analytics.likes);
console.log('Engagement Rate:', data.analytics.engagementRate);
```

### List Connected Accounts

```typescript
const { data } = await zernio.accounts.listAccounts();

for (const account of data.accounts) {
  console.log(`${account.platform}: @${account.username}`);
}
```

### Embed White-Label Creator Campaigns

Run creator and clipping campaigns inside your own product, isolated per end user via `profileId`, with no hosted Zernio join pages. Each profile can save its own brand payout card for creator payouts (`POST /v2/profiles/{profileId}/payout-card/setup`, embedded Stripe Elements or hosted link) without affecting workspace billing:

```typescript
const { data } = await zernio.creatorcampaigns.createCreatorCampaign({
  body: {
    profileId: 'prof_xxx',
    name: 'Spring launch clips',
    brandName: 'Acme',
    platforms: ['tiktok', 'instagram'],
    settlement: 'external',
    hostedJoinPage: false,
    creatorReturnOrigins: ['https://app.example.com'],
    creatorPortalUrl: 'https://app.example.com/creators',
    economics: { type: 'cpm', ratePer1kCents: 100, minViewsToEarn: 1000, budgetCents: 100000 },
  },
});
```

See [Add creator campaigns to your product](https://docs.zernio.com/guides/creator-campaigns-in-your-product) for the full headless walkthrough.

## Send conversions

```typescript
const zernio = new Zernio();
const { eventId } = await zernio.track('Purchase', { profileId: '66a1f0c2a4b9d3e8f1a2b3c4', value: 49.9, currency: 'EUR', orderId: 'ord_1', user: { email, ip, userAgent, fbp, fbc } });
```

`track()` sends the event to every ad platform destination saved for the profile (`POST /v1/events`). Pass `email`, `phone` and names in plain text: Zernio normalizes and hashes them for each platform and stores them only as SHA-256 hashes, so a value you hash yourself would not match (`track()` refuses one).

**Share the eventId with your browser pixel** so each platform counts the conversion once. `eventId` defaults to `orderId`, else a random UUID, and is returned either way:

```typescript
// Server: create the id, send the event, hand the id to the page
const { eventId } = await zernio.track('Lead', { profileId, user: { email, ip, userAgent } });

// Browser: the same id on the pixel event
fbq('track', 'Lead', {}, { eventID: eventId });
```

Two events for the same order share an event id by default: pass distinct `eventId`s for `InitiateCheckout` and `Purchase`, or a platform may drop the second as a duplicate.

Rate limits (`Retry-After` respected), server errors and network failures are retried with backoff, up to 3 attempts in total. A refused event throws a `TrackError` with the API's `code`, its message and `field`, the `track()` option to fix:

```typescript
import Zernio, { TrackError } from '@zernio/node';

try {
  await zernio.track('Purchase', { profileId, currency: 'EURO' });
} catch (error) {
  if (error instanceof TrackError) console.log(error.field, error.code, error.message); // "currency", "invalid_field_value", ...
}
```

When the API stays unreachable through the last attempt, the `TrackError` has `statusCode` 0 (the API could not be reached) and carries the network error as `cause`; a timeout or an abort rejects as it is, without retries. One destination failing does not fail the call: check `response.destinations[i].error` and `eventsFailed`. Works on Node 18+ and edge runtimes with `fetch` (Vercel Edge, Cloudflare Workers, Deno). See [examples/send-conversion.ts](examples/send-conversion.ts).

## Error Handling

```typescript
import Zernio, { ZernioApiError, RateLimitError, ValidationError } from '@zernio/node';

try {
  await zernio.posts.createPost({ body: { /* ... */ } });
} catch (error) {
  if (error instanceof RateLimitError) {
    console.log(`Rate limited. Retry in ${error.retryAfter ?? error.getSecondsUntilReset()}s`);
  } else if (error instanceof ValidationError) {
    console.log('Invalid request:', error.fields);
  } else if (error instanceof ZernioApiError) {
    console.log(`Error ${error.statusCode}: ${error.message}`);
  }
}
```

## API v2

> API v2 is available from December 7, 2026. API v1 (every namespace above) stays supported until March 7, 2027.

The same client and API key reach v2 under `client.v2`, at `https://api.zernio.com/v2`. Namespaces follow the v2 tags and method names follow the v2 operation ids.

```typescript
import Zernio, { ZernioV2Error, ZernioV2JobError } from '@zernio/node';

const zernio = new Zernio({ v2: { timeout: 60_000, maxRetries: 3 } });

const page = await zernio.v2.posts.listPosts({ query: { limit: 20 } });

for await (const post of zernio.v2.posts.listPostsAll({ query: { status: 'scheduled' } })) {
  console.log(post.id);
}

try {
  const job = await zernio.v2.posts.createPostJob({ body: { /* ... */ } });
  const finished = await zernio.v2.waitForJob(job, { timeoutMs: 120_000 });
  console.log(finished.result);
} catch (error) {
  if (error instanceof ZernioV2JobError) console.log(error.reason, error.job);
  else if (error instanceof ZernioV2Error) console.log(error.status, error.code, error.param, error.requestId);
}
```

- v2 methods resolve with the response body and throw a `ZernioV2Error` (`status`, `code`, `type`, `message`, `param`, `issues`, `accepted`, `details`, `retryable`, `requestId`, `docUrl`).
- Operations that require an `Idempotency-Key` get a random one when you pass none (`idempotencyKey` or the header), and every retry of that call reuses it.
- Retries: up to `maxRetries` (3) for GETs and operations that require an `Idempotency-Key` (the API ignores a key sent to any other operation, so it does not make that call replayable) when the error is `retryable` (a 5xx without the v2 error body, such as a gateway 502 or 504, counts as retryable, except 501), a 429 or a 503, or the network failed, honouring `Retry-After`, else exponential backoff with jitter.
- Other writes are sent again only when a Zernio rate limit refused them before any work (a 429 with `details.scope`) or the connection was refused; a 5xx, a platform 429, a timeout or a lost response is thrown without a retry.
- Read-only POSTs without an idempotency key, such as the platform queries under `metrics`, are not replayed after a timeout or a lost response either.
- `timeout` (60 s by default, `0` disables it) applies to each attempt; a per-call `timeout` or `signal` is also accepted.
- Every list paged with a cursor has an `...All` method that yields each item across pages.
- `waitForJob(jobOrId, { timeoutMs, intervalMs })` polls `GET /jobs/{id}` until the job succeeds and throws a `ZernioV2JobError` when it fails or the wait runs out.
- v2 types are exported under the `V2` namespace: `import type { V2 } from '@zernio/node'`.

### Retries, deadlines and observing calls

Every v2 method also takes these call options, and `deadline` and `onAttempt` can be set for the whole client under `v2`:

```typescript
const page = await zernio.v2.posts.listPosts({
  query: { limit: 20 },
  deadline: 5_000,
  maxRetries: 2,
  onAttempt: (event) => log.info(event),
  onResponse: ({ status, requestId }) => log.info({ status, requestId }),
});
```

- `maxRetries` on a call replaces the client value for that call (`0` sends one attempt). A negative or non-numeric value falls back to the client value.
- `deadline` (ms, none by default) is a budget for the whole call, retries and waits included. Each attempt gets the smaller of `timeout` and the time left, and the SDK never starts a wait that would end after the budget. When the budget runs out it throws a `ZernioV2Error` with `code: 'deadline_exceeded'`, `status: 0` and `retryable: false`; `cause` is the last attempt's error (the timeout error when the budget cut an attempt in flight) and `requestId` is the `requestId` of the last finished attempt's error, so it is `null` when that attempt failed on the network, even if an earlier attempt was answered. A per-call `deadline` of `0`, a negative value or `NaN` turns off the client deadline for that call, like `timeout`. On a paginated `...All` method it applies to each page.
- An aborted `signal` after at least one finished attempt throws a `ZernioV2Error` with `code: 'cancelled'`, `cause` the last finished attempt's error and its `requestId`. An abort during the first attempt still rejects with the signal's reason.
- `onAttempt` is called after every attempt, success included (the client's listener first, then the call's), with `operationId`, `attempt`, `status` (0 for a network error or timeout), `code`, `requestId`, `retryable`, `retry`, `reason` (`success`, `retryable_error`, `rate_limited`, `rate_limited_before_work`, `service_unavailable`, `network_error`, `timeout`, or why it stops: `not_retryable`, `not_replay_safe`, `max_retries`, `retry_after_too_long`, `deadline_exceeded`, `cancelled`) and `waitMs` before the next attempt. `waitForJob` polls report their attempts to the client listener.
- When an abort during the wait between attempts, or a deadline that runs out as that wait ends, stops the call, the last event is the one that announced the retry (`retry: true`) and no further event follows. An abort during an attempt, the first one included, emits one event with `reason: 'cancelled'`.
- `onResponse` is called once with the successful response's `operationId`, `status`, `requestId` (from `x-request-id`) and `headers`, once per page on `...All` methods. Return values are unchanged.
- An error thrown by `onAttempt` or `onResponse` is ignored and never changes the call.

## SDK Reference

### Posts
| Method | Description |
|--------|-------------|
| `posts.listPosts()` | List posts |
| `posts.bulkDeletePosts()` | Delete posts in bulk |
| `posts.bulkUploadPosts()` | Bulk upload from CSV |
| `posts.createPost()` | Create post |
| `posts.getPost()` | Get post |
| `posts.updatePost()` | Update post |
| `posts.updatePostMetadata()` | Update post metadata |
| `posts.deletePost()` | Delete post |
| `posts.editPost()` | Edit published post |
| `posts.hidePost()` | Hide post |
| `posts.pinPost()` | Pin post |
| `posts.retryPost()` | Retry failed post |
| `posts.reviewPost()` | Approve or reject a post |
| `posts.setPostCommentsEnabled()` | Turn comments on or off |
| `posts.unpinPost()` | Unpin post |
| `posts.unpublishPost()` | Unpublish post |

### Accounts
| Method | Description |
|--------|-------------|
| `accounts.getAllAccountsHealth()` | Check accounts health |
| `accounts.listAccounts()` | List accounts |
| `accounts.listBusinessPartners()` | List partner businesses of the Page |
| `accounts.listGohighlevelAudienceSyncs()` | List LeadConnector tag audience syncs |
| `accounts.listHubSpotContactProperties()` | List HubSpot contact properties |
| `accounts.listTikTokCommercialMusic()` | List trending commercial music |
| `accounts.getAccount()` | Get account |
| `accounts.getAccountHealth()` | Check account health |
| `accounts.getAccountPosts()` | List posts published on the platform |
| `accounts.getBlueskySettings()` | Get Bluesky account settings |
| `accounts.getChargebeeSettings()` | Get Chargebee sales settings |
| `accounts.getFollowerStats()` | Get follower stats |
| `accounts.getGohighlevelFunnelTracking()` | Get LeadConnector funnel tracking |
| `accounts.getGohighlevelSettings()` | Get LeadConnector account settings |
| `accounts.getGoogleBusinessReview()` | Get a review |
| `accounts.getGoogleBusinessReviews()` | Get reviews |
| `accounts.getHubSpotSettings()` | Get HubSpot account settings |
| `accounts.getInstagramFollowStatus()` | Check whether an Instagram user follows the account |
| `accounts.getLinkedInMentions()` | Resolve LinkedIn mention |
| `accounts.getPaddleSettings()` | Get Paddle sales settings |
| `accounts.getSalesforceSettings()` | Get Salesforce account settings |
| `accounts.getSlackSettings()` | Get Slack account settings |
| `accounts.getStoreSettings()` | Get Shopify or WooCommerce store settings |
| `accounts.getStripeSettings()` | Get Stripe account settings |
| `accounts.getTikTokCreatorInfo()` | Get TikTok creator info |
| `accounts.getWhopSettings()` | Get Whop sales settings |
| `accounts.updateAccount()` | Update account |
| `accounts.updateBlueskySettings()` | Update Bluesky account settings |
| `accounts.updateChargebeeSettings()` | Update Chargebee sales settings |
| `accounts.updateGohighlevelSettings()` | Update LeadConnector account settings |
| `accounts.updateHubSpotSettings()` | Update HubSpot account settings |
| `accounts.updatePaddleSettings()` | Update Paddle sales settings |
| `accounts.updateSalesforceSettings()` | Update Salesforce account settings |
| `accounts.updateSlackSettings()` | Update Slack account settings |
| `accounts.updateStoreSettings()` | Update Shopify or WooCommerce store settings |
| `accounts.updateStripeSettings()` | Update Stripe account settings |
| `accounts.updateWhopSettings()` | Update Whop sales settings |
| `accounts.deleteAccount()` | Disconnect account |
| `accounts.deleteGoogleBusinessReviewReply()` | Delete a review reply |
| `accounts.batchGetGoogleBusinessReviews()` | Batch get reviews |
| `accounts.grantBusinessPartner()` | Share the Page with a partner business |
| `accounts.moveAccountToProfile()` | Move account to another profile |
| `accounts.replyToGoogleBusinessReview()` | Reply to a review |
| `accounts.revokeBusinessPartner()` | Revoke a partner business from the Page |
| `accounts.searchTikTokLocations()` | Search TikTok location tags |
| `accounts.sendGohighlevelPastWonDeals()` | Send past LeadConnector won deals as conversions |
| `accounts.startGohighlevelAudienceSync()` | Sync a LeadConnector tag to ad audiences |
| `accounts.stopGohighlevelAudienceSync()` | Stop a LeadConnector tag audience sync |
| `accounts.verifyGohighlevelFunnelTracking()` | Check the Zernio tag on a LeadConnector funnel page |

### Profiles
| Method | Description |
|--------|-------------|
| `profiles.listProfiles()` | List profiles |
| `profiles.createProfile()` | Create profile |
| `profiles.getProfile()` | Get profile |
| `profiles.getProfileLimits()` | Get profile call limits |
| `profiles.updateProfile()` | Update profile |
| `profiles.deleteProfile()` | Delete profile |

### Analytics
| Method | Description |
|--------|-------------|
| `analytics.listExternalPosts()` | List an account's synced posts |
| `analytics.listFacebookTaggedPosts()` | List the posts a Facebook Page is tagged in |
| `analytics.listFacebookVisitorPosts()` | List visitor posts on a Facebook Page |
| `analytics.listGoogleSearchConsoleSitemaps()` | List Google Search Console sitemaps |
| `analytics.listPostAuthenticity()` | List authenticity scores |
| `analytics.listTrackingWindows()` | List tracking windows |
| `analytics.getAnalytics()` | Get post analytics |
| `analytics.getAnalyticsDashboard()` | Get an analytics dashboard |
| `analytics.getAnalyticsDelta()` | Analytics changed since a cursor |
| `analytics.getAnalyticsShareCard()` | Get a period's shareable stats |
| `analytics.getAnalyticsShareCardImage()` | Get a period's share card image |
| `analytics.getBestTimeToPost()` | Get best times to post |
| `analytics.getCampaignManagerFloodlightReport()` | Get a Campaign Manager 360 Floodlight report |
| `analytics.getCampaignManagerStandardReport()` | Get a Campaign Manager 360 standard report |
| `analytics.getContentDecay()` | Get content performance decay |
| `analytics.getContentFormatBreakdown()` | Get performance by content format |
| `analytics.getDailyMetrics()` | Get daily aggregated metrics |
| `analytics.getFacebookDemographics()` | Get Facebook Page demographics |
| `analytics.getFacebookPageInsights()` | Get Facebook Page insights |
| `analytics.getFacebookPostEarnings()` | Get Facebook post monetization earnings |
| `analytics.getFacebookPostReactions()` | Get Facebook post reactions |
| `analytics.getGoogleAnalyticsMetadata()` | List Google Analytics (GA4) dimensions and metrics |
| `analytics.getGoogleBusinessPerformance()` | Get Google Business Profile performance metrics |
| `analytics.getGoogleBusinessSearchKeywords()` | Get Google Business Profile search keywords |
| `analytics.getInstagramAccountInsights()` | Get Instagram insights |
| `analytics.getInstagramDemographics()` | Get Instagram demographics |
| `analytics.getInstagramFollowerHistory()` | Get Instagram follower history |
| `analytics.getInstagramOnlineFollowers()` | Get Instagram online followers |
| `analytics.getLinkedInAggregateAnalytics()` | Get LinkedIn aggregate stats |
| `analytics.getLinkedInDemographics()` | Get LinkedIn organization follower demographics |
| `analytics.getLinkedInOrgAggregateAnalytics()` | Get LinkedIn org analytics |
| `analytics.getLinkedInPostAnalytics()` | Get LinkedIn post stats |
| `analytics.getLinkedInPostReactions()` | Get LinkedIn post reactions |
| `analytics.getPinterestAccountInsights()` | Get Pinterest account-level insights |
| `analytics.getPostAuthenticity()` | Get a post's authenticity score |
| `analytics.getPostingFrequency()` | Get frequency vs engagement |
| `analytics.getPostSamples()` | Get post samples |
| `analytics.getPostTimeline()` | Get post analytics timeline |
| `analytics.getTikTokAccountInsights()` | Get TikTok account-level insights |
| `analytics.getTikTokDemographics()` | Get TikTok follower demographics |
| `analytics.getTrackingWindow()` | Get a tracking window |
| `analytics.getYouTubeChannelInsights()` | Get YouTube channel insights |
| `analytics.getYouTubeDailyViews()` | Get YouTube daily views |
| `analytics.getYouTubeDemographics()` | Get YouTube demographics |
| `analytics.getYouTubeVideoRetention()` | Get YouTube video retention curve |
| `analytics.cancelTrackingWindow()` | Cancel a tracking window |
| `analytics.inspectGoogleSearchConsoleUrl()` | Inspect a URL in Google Search Console |
| `analytics.openTrackingWindow()` | Open a tracking window |
| `analytics.queryGoogleSearchConsoleSearchAnalytics()` | Query Google Search Console search analytics |
| `analytics.runGoogleAnalyticsRealtimeReport()` | Run a Google Analytics (GA4) realtime report |
| `analytics.runGoogleAnalyticsReport()` | Run a Google Analytics (GA4) report |
| `analytics.syncExternalPosts()` | Sync an external post |

### Account Groups
| Method | Description |
|--------|-------------|
| `accountGroups.listAccountGroups()` | List groups |
| `accountGroups.createAccountGroup()` | Create group |
| `accountGroups.updateAccountGroup()` | Update group |
| `accountGroups.deleteAccountGroup()` | Delete group |

### Queue
| Method | Description |
|--------|-------------|
| `queue.listQueueSlots()` | List schedules |
| `queue.createQueueSlot()` | Create schedule |
| `queue.getNextQueueSlot()` | Get next available slot |
| `queue.updateQueueSlot()` | Update schedule |
| `queue.deleteQueueSlot()` | Delete schedule |
| `queue.previewQueue()` | Preview upcoming slots |

### Webhooks
| Method | Description |
|--------|-------------|
| `webhooks.createWebhookSettings()` | Create webhook |
| `webhooks.getWebhookDeliveryStats()` | Get delivery stats per webhook |
| `webhooks.getWebhookLogFacets()` | Count webhook deliveries by status and event |
| `webhooks.getWebhookLogHistogram()` | Count webhook deliveries over time |
| `webhooks.getWebhookLogs()` | List webhook delivery logs |
| `webhooks.getWebhookSettings()` | List webhooks |
| `webhooks.updateWebhookSettings()` | Update webhook |
| `webhooks.deleteWebhookSettings()` | Delete webhook |
| `webhooks.redeliverWebhookEvent()` | Redeliver a webhook event |
| `webhooks.testWebhook()` | Send test webhook |

### API Keys
| Method | Description |
|--------|-------------|
| `apiKeys.listApiKeys()` | List keys |
| `apiKeys.createApiKey()` | Create key |
| `apiKeys.deleteApiKey()` | Delete key |
| `apiKeys.verifyCredential()` | Verify credential |

### Media
| Method | Description |
|--------|-------------|
| `media.getMediaPresignedUrl()` | Get upload URL |
| `media.prepareMedia()` | Prepare media for a platform |

### Users
| Method | Description |
|--------|-------------|
| `users.listUsers()` | List users |
| `users.getCurrentUser()` | Get the current user |
| `users.getUser()` | Get user |
| `users.removeUser()` | Remove member |

### Usage
| Method | Description |
|--------|-------------|
| `usage.getAdsAddonAccess()` | Check ads access |
| `usage.getAnalyticsAddonAccess()` | Check Analytics add-on access |
| `usage.getBilling()` | Account billing snapshot (plan, cycle, balance, caps, status) |
| `usage.getBillingDetails()` | Get billing details |
| `usage.getCallsUsage()` | Calling usage and cost |
| `usage.getInboxAddonAccess()` | Check Inbox add-on access |
| `usage.getSmsUsage()` | SMS usage (volumes) |
| `usage.getUsage()` | Usage snapshot (default) or billed-spend metering (with params) |
| `usage.getUsageStats()` | Get plan and usage snapshot (plan, limits, payment status) |
| `usage.getXApiPricing()` | Get X API pricing table |
| `usage.updateAutoUpgrade()` | Turn plan auto-upgrade on or off |
| `usage.updateBillingDetails()` | Update billing details |

### Logs
| Method | Description |
|--------|-------------|
| `logs.listLogs()` | List activity logs |
| `logs.getLogFacets()` | Count activity logs by field value |
| `logs.getLogHistogram()` | Count activity logs over time |
| `logs.exportLogs()` | Export activity logs |

### Connect (OAuth)
| Method | Description |
|--------|-------------|
| `connect.listCampaignManagerProfiles()` | List Campaign Manager 360 profiles for a pending connect |
| `connect.listConnectCustomDomains()` | List the workspace's custom domains |
| `connect.listFacebookPages()` | List Facebook pages |
| `connect.listGoogleAnalyticsProperties()` | List Google Analytics properties for a pending connect |
| `connect.listGoogleBusinessCategories()` | List Google Business Profile categories |
| `connect.listGoogleBusinessLocations()` | List Google Business Profile locations |
| `connect.listGoogleSearchConsoleSites()` | List Search Console sites for a pending connect |
| `connect.listInstagramPages()` | List Pages with a linked Instagram account |
| `connect.listLinkedInOrganizations()` | List LinkedIn orgs |
| `connect.listOAuthApps()` | List your OAuth apps |
| `connect.listOrgConnections()` | List organization connections |
| `connect.listOrgConnectionUsers()` | List an organization's users |
| `connect.listPinterestBoardsForSelection()` | List Pinterest boards |
| `connect.listSlackChannels()` | List Slack channels for the channel picker |
| `connect.listSnapchatProfiles()` | List Snapchat profiles |
| `connect.listWhatsAppPhoneNumbers()` | List numbers for selection |
| `connect.createConnectCustomDomain()` | Add a custom domain |
| `connect.createGoogleBusinessLocation()` | Create Google Business Profile location |
| `connect.createGoogleOrgConnection()` | Start a Google Workspace organization connection |
| `connect.createMicrosoftOrgConnection()` | Start a Microsoft 365 organization connection |
| `connect.createOAuthApp()` | Add an OAuth app |
| `connect.createPinterestBoard()` | Create Pinterest board |
| `connect.createPlatformInvite()` | Create a connect link |
| `connect.createYoutubePlaylist()` | Create YouTube playlist |
| `connect.getAmazonAdsConnectUrl()` | Get Amazon Ads OAuth connect URL |
| `connect.getCampaignManagerConnectUrl()` | Get Campaign Manager 360 OAuth connect URL |
| `connect.getConnectCustomDomain()` | Get a custom domain |
| `connect.getConnectHandoff()` | Get a phone handoff |
| `connect.getConnectUrl()` | Get OAuth connect URL |
| `connect.getConnectWelcomeScreen()` | Get the saved welcome screen |
| `connect.getEmailConnectUrl()` | Get a hosted link to connect any mailbox |
| `connect.getFacebookPages()` | List Facebook pages |
| `connect.getGmbLocations()` | List Google Business Profile locations |
| `connect.getGohighlevelConnectUrl()` | Get LeadConnector OAuth connect URL |
| `connect.getGoogleAnalyticsConnectUrl()` | Get Google Analytics OAuth connect URL |
| `connect.getGoogleSearchConsoleConnectUrl()` | Get Google Search Console OAuth connect URL |
| `connect.getHubSpotConnectUrl()` | Get HubSpot OAuth connect URL |
| `connect.getLinkedInOrganizations()` | List LinkedIn orgs |
| `connect.getOAuthApp()` | Get an OAuth app |
| `connect.getOrgConnection()` | Get an organization connection |
| `connect.getPageWebhookSubscription()` | Read an account's webhook subscription |
| `connect.getPendingOAuthData()` | Get pending OAuth data |
| `connect.getPinterestBoards()` | List Pinterest boards |
| `connect.getRedditFlairs()` | List subreddit flairs |
| `connect.getRedditSubreddits()` | List Reddit subreddits |
| `connect.getSalesforceConnectUrl()` | Get Salesforce OAuth connect URL |
| `connect.getShopifyConnectUrl()` | Get Shopify OAuth connect URL |
| `connect.getStripeConnectUrl()` | Get Stripe connect URL |
| `connect.getSubredditRules()` | Get subreddit rules |
| `connect.getTelegramConnectStatus()` | Generate Telegram code |
| `connect.getWebflowConnectUrl()` | Get Webflow OAuth URL |
| `connect.getWechatConnectUrl()` | Get WeChat QR authorization URL |
| `connect.getWechatIpWhitelist()` | Get WeChat IP whitelist |
| `connect.getWhatsAppSdkConfig()` | Get Embedded Signup SDK config |
| `connect.getWixConnectUrl()` | Get Wix site install URL |
| `connect.getWordPressAuthUrl()` | Get WordPress.com OAuth connect URL |
| `connect.getYoutubeCaptions()` | Get a YouTube video transcript |
| `connect.getYoutubePlaylists()` | List YouTube playlists |
| `connect.updateConnectCustomDomain()` | Turn a custom domain on or off for connect |
| `connect.updateConnectWelcomeScreen()` | Save the welcome screen |
| `connect.updateFacebookPage()` | Update Facebook page |
| `connect.updateGmbLocation()` | Update Google Business Profile location |
| `connect.updateLinkedInOrganization()` | Switch LinkedIn account type |
| `connect.updateOAuthApp()` | Update an OAuth app |
| `connect.updateOrgConnection()` | Update an organization connection |
| `connect.updatePinterestBoards()` | Set default Pinterest board |
| `connect.updateRedditSubreddits()` | Set default subreddit |
| `connect.updateYoutubeDefaultPlaylist()` | Set default YouTube playlist |
| `connect.deleteConnectCustomDomain()` | Remove a custom domain |
| `connect.deleteOAuthApp()` | Remove an OAuth app |
| `connect.deleteOrgConnection()` | Delete an organization connection |
| `connect.addOrgConnectionMailbox()` | Add a mailbox from an organization connection |
| `connect.assignGoogleBusinessLocation()` | Assign Google Business Profile location to another profile |
| `connect.completeMetaAdsBusinessLogin()` | Complete Meta business login |
| `connect.completeTelegramConnect()` | Check Telegram status |
| `connect.completeWhatsAppPhoneSelection()` | Complete number selection |
| `connect.configureTikTokAdsBrandIdentity()` | Set TikTok brand identity |
| `connect.connectAdRollAdsCredentials()` | Connect AdRoll conversions |
| `connect.connectAds()` | Connect ads for a platform |
| `connect.connectAppLovinAdsCredentials()` | Connect an AppLovin account (not available yet) |
| `connect.connectAttentiveCredentials()` | Connect an Attentive company |
| `connect.connectAwinCredentials()` | Connect an Awin advertiser |
| `connect.connectBlueskyCredentials()` | Connect Bluesky account |
| `connect.connectChargebeeCredentials()` | Connect a Chargebee site |
| `connect.connectCriteoAdsCredentials()` | Connect a Criteo partner |
| `connect.connectCustomEndpointCredentials()` | Connect a custom endpoint |
| `connect.connectDiscordChannel()` | Connect a Discord channel |
| `connect.connectImpactCredentials()` | Connect an Impact program |
| `connect.connectKlaviyoCredentials()` | Connect a Klaviyo account |
| `connect.connectLineCredentials()` | Connect LINE Official Account |
| `connect.connectMailchimpCredentials()` | Connect a Mailchimp account |
| `connect.connectNextdoorAdsCredentials()` | Connect Nextdoor Ads conversions |
| `connect.connectOpenAIAdsCredentials()` | Connect an OpenAI Ads account |
| `connect.connectOutbrainAdsCredentials()` | Connect an Outbrain marketer |
| `connect.connectPaddleCredentials()` | Connect a Paddle account |
| `connect.connectQuoraAdsCredentials()` | Connect Quora Ads conversions |
| `connect.connectShopifyWithToken()` | Connect a Shopify store with a custom-app Admin token |
| `connect.connectSlackChannel()` | Connect a Slack channel |
| `connect.connectSnapchatAdsCredentials()` | Connect a Snapchat Ads pixel |
| `connect.connectSpotifyAdsCredentials()` | Connect Spotify Ads conversions |
| `connect.connectTaboolaAdsCredentials()` | Connect a Taboola account |
| `connect.connectTradeDeskAdsCredentials()` | Connect a Trade Desk tracking tag |
| `connect.connectTradeDeskAdsPartner()` | Connect a Trade Desk partner for ads management |
| `connect.connectWebflowWithSiteToken()` | Connect Webflow with a site API token |
| `connect.connectWechatCredentials()` | Connect WeChat Official Account |
| `connect.connectWhatsAppCredentials()` | Connect WhatsApp via credentials |
| `connect.connectWhatsAppEmbeddedSignup()` | Connect WhatsApp from Embedded Signup |
| `connect.connectWhopAdsCredentials()` | Connect a Whop account |
| `connect.connectWordPressWithApplicationPassword()` | Connect self-hosted WordPress with an application password |
| `connect.handleOAuthCallback()` | Complete OAuth callback |
| `connect.initiateTelegramConnect()` | Connect Telegram directly |
| `connect.resyncPageWebhookSubscription()` | Re-subscribe an account to Zernio's webhooks |
| `connect.searchGoogleBusinessLocations()` | Search existing Google listings |
| `connect.selectCampaignManagerProfile()` | Connect the chosen Campaign Manager 360 profile |
| `connect.selectFacebookPage()` | Select Facebook page |
| `connect.selectGoogleAnalyticsProperty()` | Connect the chosen Google Analytics property |
| `connect.selectGoogleBusinessLocation()` | Select Google Business Profile location |
| `connect.selectGoogleSearchConsoleSite()` | Connect the chosen Search Console site |
| `connect.selectInstagramAccount()` | Select the Page whose Instagram account to connect |
| `connect.selectLinkedInOrganization()` | Select LinkedIn org |
| `connect.selectPinterestBoard()` | Select Pinterest board |
| `connect.selectSnapchatProfile()` | Select Snapchat profile |
| `connect.setRedditPostFlair()` | Set Reddit post flair |
| `connect.startMicrosoftAdminConsent()` | Admin-consent link for a Microsoft tenant |
| `connect.testOAuthApp()` | Check an OAuth app's keys |
| `connect.verifyConnectCustomDomain()` | Check a custom domain's DNS records now |
| `connect.verifyOrgConnection()` | Verify an organization connection |
| `connect.voteRedditThing()` | Vote on a Reddit post or comment |

### Reddit
| Method | Description |
|--------|-------------|
| `reddit.getRedditFeed()` | Get subreddit feed |
| `reddit.getRedditPostComments()` | Get the comments of a Reddit post |
| `reddit.searchReddit()` | Search posts |

### Account Settings
| Method | Description |
|--------|-------------|
| `accountSettings.listFacebookAlbums()` | List a Facebook Page's photo albums |
| `accountSettings.listFacebookBlockedUsers()` | List the people blocked on a Facebook Page |
| `accountSettings.getFacebookPageImages()` | Get a Facebook Page's profile picture and cover |
| `accountSettings.getFacebookPageInfo()` | Get a Facebook Page's public info |
| `accountSettings.getInstagramIceBreakers()` | Get IG ice breakers |
| `accountSettings.getMessengerGetStarted()` | Get FB Get Started button |
| `accountSettings.getMessengerGreeting()` | Get FB greeting text |
| `accountSettings.getMessengerIceBreakers()` | Get FB ice breakers |
| `accountSettings.getMessengerMenu()` | Get persistent menu |
| `accountSettings.getTelegramCommands()` | Get TG bot commands |
| `accountSettings.getWechatServerConfig()` | Get WeChat server config |
| `accountSettings.updateFacebookPageImages()` | Set a Facebook Page's profile picture or cover |
| `accountSettings.updateFacebookPageInfo()` | Update a Facebook Page's public info |
| `accountSettings.deleteInstagramIceBreakers()` | Delete IG ice breakers |
| `accountSettings.deleteMessengerGetStarted()` | Delete FB Get Started button |
| `accountSettings.deleteMessengerGreeting()` | Delete FB greeting text |
| `accountSettings.deleteMessengerIceBreakers()` | Delete FB ice breakers |
| `accountSettings.deleteMessengerMenu()` | Delete persistent menu |
| `accountSettings.deleteTelegramCommands()` | Delete TG bot commands |
| `accountSettings.blockFacebookUser()` | Block a person on a Facebook Page |
| `accountSettings.setInstagramIceBreakers()` | Set IG ice breakers |
| `accountSettings.setMessengerGetStarted()` | Set FB Get Started button |
| `accountSettings.setMessengerGreeting()` | Set FB greeting text |
| `accountSettings.setMessengerIceBreakers()` | Set FB ice breakers |
| `accountSettings.setMessengerMenu()` | Set persistent menu |
| `accountSettings.setTelegramCommands()` | Set TG bot commands |
| `accountSettings.unblockFacebookUser()` | Unblock a person on a Facebook Page |

### Ad Accounts
| Method | Description |
|--------|-------------|
| `adAccounts.listAccountCallAssets()` | List account call assets |
| `adAccounts.listAccountCallouts()` | List account callouts |
| `adAccounts.listAccountSitelinks()` | List account sitelinks |
| `adAccounts.listAccountStructuredSnippets()` | List account snippets |
| `adAccounts.listAdAccounts()` | List ad accounts |
| `adAccounts.listAdAccountUserInvitationApprovals()` | List invitations awaiting multi-party approval |
| `adAccounts.listAdAccountUserInvitations()` | List user access invitations |
| `adAccounts.listAdAccountUsers()` | Ad account users |
| `adAccounts.listAdLabels()` | List ad labels |
| `adAccounts.listAdNegativeKeywordLists()` | List negative keyword lists |
| `adAccounts.listAdsBusinessCenters()` | List TikTok Business Centers |
| `adAccounts.listAdsInstagramAccounts()` | List Instagram ad identities |
| `adAccounts.listAdsInstagramPosts()` | List Instagram posts to boost |
| `adAccounts.listAdStudies()` | A/B tests and lift studies |
| `adAccounts.listAdvertisableApplications()` | List advertisable apps |
| `adAccounts.listCustomConversions()` | List custom conversions |
| `adAccounts.listHighDemandPeriods()` | List high-demand periods |
| `adAccounts.listManagedAdReviews()` | List the Zernio check of ads |
| `adAccounts.listMetaBusinesses()` | Businesses list |
| `adAccounts.listMetaBusinessUsers()` | Business users |
| `adAccounts.listPageUsers()` | Page users of a business |
| `adAccounts.listTikTokAdPixels()` | List TikTok ad pixels |
| `adAccounts.listValueRuleSets()` | List value rule sets |
| `adAccounts.createAdAccount()` | Create ad account |
| `adAccounts.createAdLabel()` | Create a Google Ads label |
| `adAccounts.createAdNegativeKeywordList()` | Create a negative keyword list |
| `adAccounts.createCustomConversion()` | Create custom conversion |
| `adAccounts.createHighDemandPeriod()` | Schedule a budget increase |
| `adAccounts.createManagedAdAccountPagePortfolio()` | Create a business portfolio for the Page |
| `adAccounts.createManagedAdsDocumentUpload()` | Get an upload link for a verification document |
| `adAccounts.createManagedAdsEnrollment()` | Apply for ad accounts by Zernio |
| `adAccounts.createValueRuleSet()` | Create a value rule set |
| `adAccounts.createZernioManagedAdAccount()` | Open an ad account by Zernio |
| `adAccounts.getAdAccountBilling()` | Get ad account billing |
| `adAccounts.getAdAccountFinance()` | Ad account finances |
| `adAccounts.getAdAccountHealth()` | Check an ad account before creating ads |
| `adAccounts.getAdAccountHierarchy()` | Get manager account hierarchy |
| `adAccounts.getAdAccountLiveEntities()` | Read an ad account's campaigns and ad sets live |
| `adAccounts.getAdBudget()` | Get the ad budget of ad accounts by Zernio |
| `adAccounts.getAdComments()` | List comments on an ad |
| `adAccounts.getAdNegativeKeywordList()` | Get a negative keyword list |
| `adAccounts.getAdsActivityLog()` | Ad account change / audit log |
| `adAccounts.getAdSpendStatement()` | Get the ad spend statement |
| `adAccounts.getDsaDefaults()` | Get ad account DSA defaults |
| `adAccounts.getDsaRecommendations()` | Get DSA recommendations |
| `adAccounts.getIosFourteenCampaignLimits()` | Get iOS 14 campaign limits |
| `adAccounts.getManagedAdAccountPage()` | Get the Page step of a Meta ad account by Zernio |
| `adAccounts.getManagedAdsCapabilities()` | What ad accounts by Zernio cannot run |
| `adAccounts.getManagedAdsEnrollment()` | Get the application for ad accounts by Zernio |
| `adAccounts.getManagedAppAuthorization()` | Check a Meta app's authorization of an ad account by Zernio |
| `adAccounts.getManagedMerchantCenter()` | Get the Merchant Center of a Google ad account by Zernio |
| `adAccounts.getValueRuleSet()` | Read a value rule set |
| `adAccounts.updateAccountCallAssets()` | Update account call assets |
| `adAccounts.updateAccountCallouts()` | Update account callouts |
| `adAccounts.updateAccountSitelinks()` | Update account sitelinks |
| `adAccounts.updateAccountStructuredSnippets()` | Update account snippets |
| `adAccounts.updateAdAccount()` | Update ad account settings |
| `adAccounts.updateAdAccountManagerLink()` | Accept, decline, cancel or end a manager link |
| `adAccounts.updateAdLabel()` | Update a Google Ads label |
| `adAccounts.updateAdNegativeKeywordList()` | Rename a negative keyword list |
| `adAccounts.updateManagedAdsEnrollment()` | Add verification details to the application |
| `adAccounts.updateValueRuleSet()` | Replace a value rule set |
| `adAccounts.deleteAdComment()` | Delete an ad comment |
| `adAccounts.deleteAdNegativeKeywordList()` | Delete a negative keyword list |
| `adAccounts.deleteValueRuleSet()` | Delete a value rule set |
| `adAccounts.addAccountCallAssets()` | Add account call assets |
| `adAccounts.addAccountCallouts()` | Add account callouts |
| `adAccounts.addAccountSitelinks()` | Add account sitelinks |
| `adAccounts.addAccountStructuredSnippets()` | Add account snippets |
| `adAccounts.answerManagedAdsInfoRequest()` | Answer the review's request for a detail |
| `adAccounts.askManagedAdsOwner()` | Ask an owner to finish the application |
| `adAccounts.assignAdAccountUser()` | Assign a user to an ad account |
| `adAccounts.assignPageUser()` | Assign a user to a Page |
| `adAccounts.attachAdLabel()` | Attach a Google Ads label |
| `adAccounts.changeManagedAdsContactEmail()` | Deprecated; update a pending application's contact email without sending a code |
| `adAccounts.checkManagedAdAccountPage()` | Re-check the Page step now |
| `adAccounts.checkManagedMerchantCenter()` | Check the Merchant Center website now |
| `adAccounts.closeManagedAdAccount()` | Close an ad account by Zernio |
| `adAccounts.connectManagedAdAccountConversions()` | Connect conversion tracking to an ad account by Zernio |
| `adAccounts.connectManagedAdAccountPage()` | Connect a Page to a Meta ad account by Zernio |
| `adAccounts.detachAdLabel()` | Detach a Google Ads label |
| `adAccounts.disputeManagedAdReview()` | Ask a person to review an ad |
| `adAccounts.editAdNegativeKeywordListKeywords()` | Add or remove negative list keywords |
| `adAccounts.hideAdComment()` | Hide or unhide an ad comment |
| `adAccounts.inviteAdAccountToManager()` | Invite a client account to a manager |
| `adAccounts.inviteAdAccountUser()` | Invite a user to an ad account by email |
| `adAccounts.keepManagedAdAccount()` | Keep an unused ad account by Zernio |
| `adAccounts.pauseManagedAdAccount()` | Pause an ad account by Zernio |
| `adAccounts.prefillManagedAdsEnrollment()` | Look up the business in a public registry |
| `adAccounts.recheckManagedAdReview()` | Ask for a recheck of a paused ad |
| `adAccounts.removeAccountCallAsset()` | Remove account call asset |
| `adAccounts.removeAccountCallout()` | Remove account callout |
| `adAccounts.removeAccountSitelink()` | Remove account sitelink |
| `adAccounts.removeAccountStructuredSnippet()` | Remove account snippet |
| `adAccounts.removeAdAccountUser()` | Remove a user from an ad account |
| `adAccounts.removeAdLabel()` | Remove a Google Ads label |
| `adAccounts.removePageUser()` | Remove a user from a Page |
| `adAccounts.replaceAdNegativeKeywordListKeywords()` | Replace negative list keywords |
| `adAccounts.replyToAdComment()` | Reply to an ad comment |
| `adAccounts.resendManagedAdsVerification()` | Deprecated no-op; email verification codes are no longer sent |
| `adAccounts.resumeManagedAdAccount()` | Resume an ad account by Zernio |
| `adAccounts.revokeAdAccountUserInvitation()` | Revoke a user access invitation |
| `adAccounts.setManagedAdAccountMonthlyCap()` | Set the monthly cap of an ad account by Zernio |
| `adAccounts.setUpAdAccountBilling()` | Set up ad account billing (monthly invoicing) |
| `adAccounts.startManagedMerchantCenter()` | Set up Merchant Center for a Google ad account by Zernio |
| `adAccounts.stopManagedAdAccountSpend()` | Stop all ad spend on an ad account by Zernio |
| `adAccounts.verifyManagedAdsContactEmail()` | Deprecated no-op; email verification codes are no longer required |
| `adAccounts.withdrawAdAccountUserInvitationApproval()` | Withdraw an invitation awaiting multi-party approval |

### Ad Audiences
| Method | Description |
|--------|-------------|
| `adAudiences.listAdAudiences()` | List custom audiences |
| `adAudiences.listMetaSavedAudiences()` | List Meta saved audiences |
| `adAudiences.createAdAudience()` | Create custom audience |
| `adAudiences.getAdAudience()` | Get audience details |
| `adAudiences.getMetaSavedAudience()` | Read a Meta saved audience |
| `adAudiences.updateAdAudience()` | Update an audience |
| `adAudiences.deleteAdAudience()` | Delete custom audience |
| `adAudiences.addUsersToAdAudience()` | Add users to audience |
| `adAudiences.removeUsersFromAdAudience()` | Remove users from audience |
| `adAudiences.replaceAdAudienceCompanies()` | Replace audience companies |

### Ad Campaign Results
| Method | Description |
|--------|-------------|
| `adCampaignResults.listCampaignResultConversionActions()` | List Google conversion actions for formulas |
| `adCampaignResults.listCampaignResultMetrics()` | List your result metrics |
| `adCampaignResults.listCampaignResults()` | List your results per campaign |
| `adCampaignResults.getCampaignResultEvents()` | List the events that count as campaign results |
| `adCampaignResults.getCampaignResultProfit()` | Get your profit setting |
| `adCampaignResults.getCampaignResultsTotals()` | Get your results totals |
| `adCampaignResults.getCampaignResultsUpload()` | Check a results upload |
| `adCampaignResults.getTagNewAds()` | Get the Tag new ads setting |
| `adCampaignResults.deleteCampaignResultMetric()` | Delete a formula |
| `adCampaignResults.setCampaignResultEvents()` | Choose the events that count as campaign results |
| `adCampaignResults.setCampaignResultMetric()` | Name a result metric or define a formula |
| `adCampaignResults.setCampaignResultProfit()` | Set your margin and cost per order |
| `adCampaignResults.setTagNewAds()` | Turn Tag new ads on or off |
| `adCampaignResults.uploadCampaignResults()` | Upload your results per campaign |

### Ad Campaigns
| Method | Description |
|--------|-------------|
| `adCampaigns.listAdCampaigns()` | List campaigns |
| `adCampaigns.listAdGroupAssets()` | List ad-group assets |
| `adCampaigns.listAdKeywords()` | List Search keywords |
| `adCampaigns.listAds()` | List ads |
| `adCampaigns.listAdsAlerts()` | List ads that need attention |
| `adCampaigns.listAdsByPerformance()` | Rank ads by performance |
| `adCampaigns.listAdSets()` | List ad sets |
| `adCampaigns.listBidStrategies()` | List portfolio bid strategies |
| `adCampaigns.listCampaignAssets()` | List campaign assets |
| `adCampaigns.listCampaignNegativeKeywordLists()` | List campaign negative lists |
| `adCampaigns.listCampaignNegativeKeywords()` | List campaign-level negative keywords |
| `adCampaigns.listGoogleAssetGroups()` | List Performance Max asset groups |
| `adCampaigns.listGoogleRecommendations()` | List Google Ads recommendations |
| `adCampaigns.listSharedBudgets()` | List shared budgets |
| `adCampaigns.listTikTokSmartPlusReviews()` | Review status of every TikTok Smart+ ad of an advertiser |
| `adCampaigns.bulkUpdateAdCampaignStatus()` | Pause or resume many campaigns |
| `adCampaigns.createAdCampaign()` | Create a standalone campaign |
| `adCampaigns.createAdSet()` | Create a standalone ad group |
| `adCampaigns.createBidStrategy()` | Create portfolio bid strategy |
| `adCampaigns.createGoogleAssetGroup()` | Create a Performance Max asset group |
| `adCampaigns.createSharedBudget()` | Create a shared budget |
| `adCampaigns.createStandaloneAd()` | Create standalone ad |
| `adCampaigns.getAd()` | Get ad details |
| `adCampaigns.getAdCampaignDetails()` | Get live campaign details |
| `adCampaigns.getAdReview()` | Read the platform's review verdict for an ad |
| `adCampaigns.getAdSetDetails()` | Get live ad-set details |
| `adCampaigns.getAdSetTargeting()` | Read an ad group's targeting and schedule |
| `adCampaigns.getAdsTimeline()` | Get daily account metrics |
| `adCampaigns.getAdTree()` | Get campaign tree |
| `adCampaigns.getCampaignAdSchedule()` | Read a campaign's ad schedule (dayparting) |
| `adCampaigns.getCampaignBidding()` | Read a campaign's current bidding |
| `adCampaigns.getCampaignConversionGoals()` | Get campaign conversion goals |
| `adCampaigns.getCampaignTargeting()` | Read a Google campaign's device, location, excluded location, language, and user list targeting |
| `adCampaigns.getGoogleAssetGroup()` | Get a Performance Max asset group |
| `adCampaigns.getTikTokSmartPlusAdReview()` | Review status of each creative in a TikTok Smart+ ad |
| `adCampaigns.updateAd()` | Update ad |
| `adCampaigns.updateAdCampaign()` | Update a campaign |
| `adCampaigns.updateAdCampaignStatus()` | Pause or resume a campaign |
| `adCampaigns.updateAdGroupAssets()` | Update ad-group assets |
| `adCampaigns.updateAdKeyword()` | Update a Search keyword |
| `adCampaigns.updateAdSet()` | Update an ad set |
| `adCampaigns.updateAdSetStatus()` | Pause or resume a single ad set |
| `adCampaigns.updateAdStatus()` | Pause or resume a single ad |
| `adCampaigns.updateBidStrategy()` | Update portfolio bid strategy |
| `adCampaigns.updateCampaignAdSchedule()` | Replace a campaign's ad schedule (dayparting) |
| `adCampaigns.updateCampaignAssets()` | Update campaign assets |
| `adCampaigns.updateCampaignConversionGoals()` | Update campaign conversion goals |
| `adCampaigns.updateCampaignTargeting()` | Edit a Google campaign's device, location, excluded location, language, user list, or audience mode targeting |
| `adCampaigns.updateGoogleAssetGroup()` | Update a Performance Max asset group |
| `adCampaigns.deleteAd()` | Cancel an ad |
| `adCampaigns.deleteAdCampaign()` | Delete a campaign |
| `adCampaigns.deleteAdSet()` | Delete an ad set |
| `adCampaigns.addAdKeywords()` | Add Search ad-group keywords |
| `adCampaigns.applyGoogleRecommendations()` | Apply Google Ads recommendations |
| `adCampaigns.attachAdGroupAssets()` | Attach ad-group assets |
| `adCampaigns.attachCampaignAssets()` | Attach campaign assets |
| `adCampaigns.boostPost()` | Boost post as ad |
| `adCampaigns.dismissAdsAlert()` | Dismiss an ads alert |
| `adCampaigns.dismissGoogleRecommendations()` | Dismiss Google Ads recommendations |
| `adCampaigns.duplicateAd()` | Duplicate an ad |
| `adCampaigns.duplicateAdCampaign()` | Duplicate a campaign |
| `adCampaigns.duplicateAdSet()` | Duplicate an ad set |
| `adCampaigns.editCampaignNegativeKeywordLists()` | Attach or detach campaign negative lists |
| `adCampaigns.editCampaignNegativeKeywords()` | Add or remove campaign-level negative keywords |
| `adCampaigns.editGoogleAssetGroupAssets()` | Link or unlink asset group assets |
| `adCampaigns.removeAdGroupAssets()` | Remove ad-group assets |
| `adCampaigns.removeAdKeyword()` | Remove a Search keyword |
| `adCampaigns.removeCampaignAssets()` | Remove campaign assets |
| `adCampaigns.removeGoogleAssetGroup()` | Remove a Performance Max asset group |
| `adCampaigns.replaceCampaignNegativeKeywordLists()` | Replace campaign negative lists |
| `adCampaigns.replaceCampaignNegativeKeywords()` | Replace campaign-level negative keywords |
| `adCampaigns.replaceGoogleListingGroupFilters()` | Replace an asset group's listing-group tree |

### Ad Changes
| Method | Description |
|--------|-------------|
| `adChanges.listAdChanges()` | List staged ad changes |
| `adChanges.getAdChange()` | Get a staged ad change |
| `adChanges.updateAdChange()` | Edit or refresh a staged ad change |
| `adChanges.confirmAdChange()` | Confirm a staged ad change |
| `adChanges.discardAdChange()` | Discard a staged ad change |
| `adChanges.restageAdChange()` | Stage a failed ad change again |

### Ad Creatives
| Method | Description |
|--------|-------------|
| `adCreatives.listAdCreatives()` | Creative library |
| `adCreatives.listAdImages()` | Ad image library |
| `adCreatives.listAdsTikTokIdentities()` | List TikTok ad identities |
| `adCreatives.listAdVideos()` | Ad video library |
| `adCreatives.listPartnershipAdContent()` | List partnership ad content |
| `adCreatives.listPartnershipAdPermissions()` | List partnership permissions |
| `adCreatives.listPartnershipBoostAccess()` | List brands allowed to boost a post |
| `adCreatives.listPartnershipCreatorPosts()` | List creator posts |
| `adCreatives.createAdCreative()` | Create a standalone creative |
| `adCreatives.createPartnershipAdCode()` | Create a partnership ad code |
| `adCreatives.getAdCreative()` | Creative details |
| `adCreatives.getAdMedia()` | Direct video and image URLs for an ad |
| `adCreatives.getAdPreviews()` | Render previews of an existing ad |
| `adCreatives.getAdVideoStatus()` | Get ad video processing status |
| `adCreatives.updateAdCreative()` | Rename a creative |
| `adCreatives.deleteAdCreative()` | Delete a creative |
| `adCreatives.deleteAdVideo()` | Delete an ad video |
| `adCreatives.deletePartnershipAdCode()` | Delete a partnership ad code |
| `adCreatives.approvePartnershipCreator()` | Approve a creator |
| `adCreatives.checkPartnershipApprovedCreators()` | Check approved creators |
| `adCreatives.generateAdPreviews()` | Render pre-create ad previews |
| `adCreatives.removePartnershipApprovedCreator()` | Remove an approved creator |
| `adCreatives.setPartnershipAdPermission()` | Set partnership permission |
| `adCreatives.setPartnershipBoostAccess()` | Allow or stop a brand boosting a post |
| `adCreatives.uploadAdImage()` | Upload an ad image from base64 |
| `adCreatives.uploadAdVideo()` | Upload an ad video |

### Ad Insights
| Method | Description |
|--------|-------------|
| `adInsights.listLocalServicesLeadConversations()` | List lead conversations |
| `adInsights.listLocalServicesLeads()` | Google Local Services Ads leads |
| `adInsights.createAdInsightsReport()` | Submit async insights report |
| `adInsights.getAdAnalytics()` | Get ad analytics |
| `adInsights.getAdInsightsReport()` | Poll an async insights report run |
| `adInsights.getAdsSearchTerms()` | Search terms report |
| `adInsights.getCampaignAnalytics()` | Get campaign analytics |
| `adInsights.getTikTokSmartPlusMaterialReport()` | Per-creative performance inside TikTok Smart+ ads |
| `adInsights.generateKeywordHistoricalMetrics()` | Get historical keyword metrics |
| `adInsights.generateKeywordIdeas()` | Generate keyword ideas |
| `adInsights.queryAdInsights()` | Flexible live insights query |

### Ad Library
| Method | Description |
|--------|-------------|
| `adLibrary.searchAdLibrary()` | Search the public Ad Library |

### Ad Rules
| Method | Description |
|--------|-------------|
| `adRules.listAdAccountRuleAlerts()` | List an ad account's open alerts |
| `adRules.listAdRuleActivity()` | List every change ad rules made |
| `adRules.listAdRuleAlerts()` | List a rule's alerts |
| `adRules.listAdRuleRuns()` | List an ad rule's runs |
| `adRules.listAdRules()` | List ad rules |
| `adRules.listAdRuleTemplates()` | List ready-made ad rules |
| `adRules.createAdRule()` | Create an ad rule |
| `adRules.getAdRule()` | Get an ad rule |
| `adRules.getAdRuleHourlyWindows()` | Check whether an ad account has hourly windows |
| `adRules.updateAdRule()` | Update an ad rule |
| `adRules.deleteAdRule()` | Delete an ad rule |
| `adRules.previewAdRule()` | Preview an ad rule |
| `adRules.undoAdRuleActivity()` | Undo a change an ad rule made |

### Ad Targeting
| Method | Description |
|--------|-------------|
| `adTargeting.getLinkedInBidPricing()` | Suggested bid and budget bounds |
| `adTargeting.getLinkedInSupplyForecast()` | Forecast ad delivery |
| `adTargeting.browseAdTargeting()` | Browse targeting categories |
| `adTargeting.estimateAdReach()` | Estimate audience reach |
| `adTargeting.searchAdInterests()` | Search targeting interests |
| `adTargeting.searchAdTargeting()` | Search targeting options |

### Automations
| Method | Description |
|--------|-------------|
| `automations.listAiProviderKeys()` | List AI provider keys |
| `automations.listAutomationActions()` | List automation actions |
| `automations.listAutomationApprovals()` | List an automation's approval requests |
| `automations.listAutomationChecks()` | List an automation's checks |
| `automations.listAutomationRuns()` | List an automation's runs |
| `automations.listAutomations()` | List automations |
| `automations.listAutomationTemplates()` | List automation templates |
| `automations.createAutomation()` | Create an automation |
| `automations.createAutomationTemplate()` | Create an automation template |
| `automations.getAutomation()` | Get an automation |
| `automations.getAutomationApproval()` | Get an approval request |
| `automations.getAutomationCatalog()` | Get the automations catalog |
| `automations.getAutomationControls()` | Get automation controls |
| `automations.getAutomationRun()` | Get one run of an automation |
| `automations.getAutomationTemplate()` | Get an automation template |
| `automations.getAutomationTestSample()` | Get a sample test body for an automation |
| `automations.getSharedAutomationTemplate()` | Get a shared automation template |
| `automations.getZernioAutomationTemplate()` | Get a Zernio automation template |
| `automations.updateAiProviderFallback()` | Let members use the workspace's AI keys |
| `automations.updateAutomation()` | Edit an automation |
| `automations.updateAutomationAdAccountControls()` | Update one ad account's controls |
| `automations.updateAutomationControls()` | Turn every ad automation off or on |
| `automations.updateAutomationTemplate()` | Update an automation template |
| `automations.deleteAiProviderKey()` | Remove an AI provider key |
| `automations.deleteAutomation()` | Delete an automation |
| `automations.deleteAutomationTemplate()` | Delete an automation template |
| `automations.activateAutomation()` | Turn an automation on |
| `automations.approveAutomationApproval()` | Approve an approval request |
| `automations.backtestAutomation()` | Backtest a saved automation |
| `automations.backtestAutomationDraft()` | Backtest an unsaved automation |
| `automations.installAutomationTemplate()` | Install an automation template |
| `automations.installSharedAutomationTemplate()` | Install a shared automation template |
| `automations.installZernioAutomationTemplate()` | Install a Zernio automation template |
| `automations.pauseAutomation()` | Turn an automation off |
| `automations.previewAutomation()` | Preview a saved automation |
| `automations.previewAutomationDraft()` | Preview an unsaved automation |
| `automations.rejectAutomationApproval()` | Reject an approval request |
| `automations.setAiProviderKey()` | Set an AI provider key |
| `automations.takeOverAutomation()` | Take over an automation |
| `automations.testAutomation()` | Test an automation on a sample event |

### Blogs
| Method | Description |
|--------|-------------|
| `blogs.listBlogArticles()` | List blog articles |
| `blogs.listBlogs()` | List blogs |
| `blogs.createBlog()` | Create a blog |
| `blogs.createBlogArticle()` | Create a blog article |
| `blogs.getBlog()` | Get a blog |
| `blogs.getBlogArticle()` | Get a blog article |
| `blogs.updateBlog()` | Update a blog |
| `blogs.updateBlogArticle()` | Update a blog article |
| `blogs.deleteBlog()` | Delete a blog |
| `blogs.deleteBlogArticle()` | Delete a blog article |

### Branded Calling
| Method | Description |
|--------|-------------|
| `brandedCalling.listBrandedCallingCallReasons()` | List pre-approved call reasons |
| `brandedCalling.listBrandedCallingEnterprises()` | List registered businesses |
| `brandedCalling.listBrandedCallingIdentities()` | List caller identities |
| `brandedCalling.listBrandedCallingIdentityNumbers()` | List the numbers on a caller identity |
| `brandedCalling.createBrandedCallingEnterprise()` | Register a business for Branded Calling |
| `brandedCalling.createBrandedCallingIdentity()` | Create a caller identity |
| `brandedCalling.getBrandedCallingEnterprise()` | Get a registered business |
| `brandedCalling.getBrandedCallingIdentity()` | Get a caller identity |
| `brandedCalling.updateBrandedCallingIdentity()` | Edit or resubmit a caller identity |
| `brandedCalling.deleteBrandedCallingEnterprise()` | Delete a registered business |
| `brandedCalling.deleteBrandedCallingIdentity()` | Delete a caller identity |
| `brandedCalling.attachBrandedCallingNumbers()` | Attach numbers to a verified identity |
| `brandedCalling.confirmBrandedCallingAuthorizerEmail()` | Confirm the authorizer's code |
| `brandedCalling.detachBrandedCallingNumbers()` | Detach numbers from an identity |
| `brandedCalling.preflightBrandedCallingIdentity()` | Dry-run a caller identity before creating it |
| `brandedCalling.resendBrandedCallingAuthorizerCode()` | Resend the authorizer's code |
| `brandedCalling.shareBrandedCallingIdentityForm()` | Create a caller identity share link |

### Broadcasts
| Method | Description |
|--------|-------------|
| `broadcasts.listBroadcastRecipients()` | List broadcast recipients |
| `broadcasts.listBroadcasts()` | List broadcasts |
| `broadcasts.createBroadcast()` | Create broadcast draft |
| `broadcasts.getBroadcast()` | Get broadcast details |
| `broadcasts.updateBroadcast()` | Update broadcast |
| `broadcasts.deleteBroadcast()` | Delete broadcast |
| `broadcasts.addBroadcastRecipients()` | Add recipients to a broadcast |
| `broadcasts.cancelBroadcast()` | Cancel broadcast |
| `broadcasts.scheduleBroadcast()` | Schedule broadcast for later |
| `broadcasts.sendBroadcast()` | Send broadcast now |

### Business Agent
| Method | Description |
|--------|-------------|
| `businessAgent.listBusinessAgentAllowlist()` | List allowlisted consumers |
| `businessAgent.listBusinessAgentConnectors()` | List connectors |
| `businessAgent.listBusinessAgentConnectorTools()` | List connector tools |
| `businessAgent.listBusinessAgentFaqs()` | List FAQs |
| `businessAgent.listBusinessAgentFiles()` | List knowledge files |
| `businessAgent.listBusinessAgentSettings()` | List agent settings |
| `businessAgent.listBusinessAgentSkills()` | List skills |
| `businessAgent.listBusinessAgentUiSkills()` | List UI skills |
| `businessAgent.listBusinessAgentWebsites()` | List crawled websites |
| `businessAgent.createBusinessAgentConnector()` | Create a connector |
| `businessAgent.createBusinessAgentConnectorTool()` | Create a connector tool |
| `businessAgent.createBusinessAgentFaq()` | Create a FAQ |
| `businessAgent.createBusinessAgentSkill()` | Create a skill |
| `businessAgent.createBusinessAgentUiSkill()` | Create a UI skill |
| `businessAgent.getBusinessAgentBudget()` | Get usage budgets |
| `businessAgent.getBusinessAgentBusinessInformation()` | Get business information |
| `businessAgent.getBusinessAgentConnector()` | Get a connector |
| `businessAgent.getBusinessAgentConnectorLogs()` | Get connector failure logs |
| `businessAgent.getBusinessAgentConnectorTool()` | Get a connector tool |
| `businessAgent.getBusinessAgentEvent()` | Get a business event status |
| `businessAgent.getBusinessAgentFaq()` | Get a FAQ |
| `businessAgent.getBusinessAgentFile()` | Get a knowledge file |
| `businessAgent.getBusinessAgentSkill()` | Get a skill |
| `businessAgent.getBusinessAgentStatus()` | Get agent setup status |
| `businessAgent.getBusinessAgentUiSkill()` | Get a UI skill |
| `businessAgent.getBusinessAgentWebsite()` | Get a crawled website |
| `businessAgent.updateBusinessAgentConnector()` | Update a connector |
| `businessAgent.updateBusinessAgentConnectorTool()` | Update a connector tool |
| `businessAgent.updateBusinessAgentFaq()` | Update a FAQ |
| `businessAgent.updateBusinessAgentSettings()` | Update agent settings |
| `businessAgent.updateBusinessAgentSkill()` | Update a skill |
| `businessAgent.updateBusinessAgentUiSkill()` | Update a UI skill |
| `businessAgent.updateBusinessAgentWebsite()` | Update a crawled website |
| `businessAgent.deleteBusinessAgentConnector()` | Delete a connector |
| `businessAgent.deleteBusinessAgentConnectorTool()` | Delete a connector tool |
| `businessAgent.deleteBusinessAgentFaq()` | Delete a FAQ |
| `businessAgent.deleteBusinessAgentFile()` | Delete a knowledge file |
| `businessAgent.deleteBusinessAgentSkill()` | Delete a skill |
| `businessAgent.deleteBusinessAgentUiSkill()` | Delete a UI skill |
| `businessAgent.deleteBusinessAgentWebsite()` | Remove a crawled website |
| `businessAgent.addBusinessAgentAllowlistEntry()` | Allowlist a consumer |
| `businessAgent.addBusinessAgentWebsite()` | Add a website to crawl |
| `businessAgent.onboardBusinessAgent()` | Create the agent |
| `businessAgent.readBusinessAgentEvals()` | Read evaluation data |
| `businessAgent.refreshBusinessAgentConnectorTools()` | Refresh MCP connector tools |
| `businessAgent.removeBusinessAgentAllowlistEntry()` | Remove an allowlisted consumer |
| `businessAgent.replaceBusinessAgentBudget()` | Replace usage budgets |
| `businessAgent.replaceBusinessAgentBusinessInformation()` | Replace business information |
| `businessAgent.resetBusinessAgentBusinessInformation()` | Reset business information |
| `businessAgent.runBusinessAgentConnectorTool()` | Run a connector tool once |
| `businessAgent.sendBusinessAgentEvent()` | Send a business event |
| `businessAgent.sendBusinessAgentTestMessage()` | Send a test message |
| `businessAgent.setBusinessAgentConnectorCredentials()` | Set connector credentials |
| `businessAgent.startBusinessAgentEvalRun()` | Start an evaluation run |
| `businessAgent.uploadBusinessAgentFile()` | Upload a knowledge file |

### Calendar
| Method | Description |
|--------|-------------|
| `calendar.listCalendarEventInstances()` | List the occurrences of a recurring event |
| `calendar.listCalendarEvents()` | List events in a window |
| `calendar.listCalendars()` | List calendars |
| `calendar.createCalendarEvent()` | Create an event |
| `calendar.getCalendarEvent()` | Get an event |
| `calendar.updateCalendarEvent()` | Update an event |
| `calendar.deleteCalendarEvent()` | Delete an event |
| `calendar.calendarAvailability()` | Find meeting slots across accounts |
| `calendar.calendarFreeBusy()` | Busy blocks for one or more accounts |
| `calendar.rsvpCalendarEvent()` | Respond to an invitation |

### Calls
| Method | Description |
|--------|-------------|
| `calls.listCalls()` | List all calls (unified history) |
| `calls.getCall()` | Get a call (any channel) |
| `calls.getCallRecording()` | Get a call recording |

### Changelog
| Method | Description |
|--------|-------------|
| `changelog.listChangelog()` | List API changelog entries |

### Comment Automations
| Method | Description |
|--------|-------------|
| `commentAutomations.listCommentAutomationLogs()` | List automation logs |
| `commentAutomations.listCommentAutomations()` | List comment-to-DM automations |
| `commentAutomations.createCommentAutomation()` | Create comment-to-DM automation |
| `commentAutomations.getCommentAutomation()` | Get automation details |
| `commentAutomations.getCommentLinkTracking()` | Get comment-to-DM link tracking |
| `commentAutomations.updateCommentAutomation()` | Update automation settings |
| `commentAutomations.updateCommentLinkTracking()` | Turn comment-to-DM link tracking on or off |
| `commentAutomations.deleteCommentAutomation()` | Delete automation |

### Comments (Inbox)
| Method | Description |
|--------|-------------|
| `comments.listInboxComments()` | List commented posts |
| `comments.getInboxPostComments()` | Get post comments |
| `comments.deleteInboxComment()` | Delete comment |
| `comments.editInboxComment()` | Edit comment |
| `comments.hideInboxComment()` | Hide comment |
| `comments.likeInboxComment()` | Like comment |
| `comments.likePost()` | Like post |
| `comments.pinInboxComment()` | Pin comment |
| `comments.replyToInboxPost()` | Reply to comment |
| `comments.sendPrivateReplyToComment()` | Send private reply |
| `comments.setCommentModeration()` | Set comment moderation status |
| `comments.unhideInboxComment()` | Unhide comment |
| `comments.unlikeInboxComment()` | Unlike comment |
| `comments.unlikePost()` | Unlike post |
| `comments.unpinInboxComment()` | Unpin comment |

### Commerce
| Method | Description |
|--------|-------------|
| `commerce.listCommerceCatalogSyncs()` | List catalog syncs |
| `commerce.listCommerceChannels()` | List sales channels |
| `commerce.listCommerceCollectionMetafields()` | List collection metafields |
| `commerce.listCommerceCollections()` | List collections |
| `commerce.listCommerceCustomers()` | List customers |
| `commerce.listCommerceDiscounts()` | List discounts |
| `commerce.listCommerceInventory()` | Get a product's stock |
| `commerce.listCommerceLocations()` | List locations |
| `commerce.listCommerceMarkets()` | List markets |
| `commerce.listCommerceMenus()` | List navigation menus |
| `commerce.listCommerceMetaobjectDefinitions()` | List metaobject definitions |
| `commerce.listCommerceMetaobjects()` | List metaobjects of a type |
| `commerce.listCommerceOrders()` | List orders |
| `commerce.listCommercePages()` | List pages |
| `commerce.listCommercePriceLists()` | List price lists |
| `commerce.listCommerceProductMetafields()` | List product metafields |
| `commerce.listCommerceProducts()` | List products |
| `commerce.listCommerceRedirects()` | List URL redirects |
| `commerce.createCommerceCatalogSync()` | Sync a store into a Meta catalog |
| `commerce.createCommerceCollection()` | Create a collection |
| `commerce.createCommerceDiscount()` | Create a discount |
| `commerce.createCommerceDraftOrder()` | Create a draft order |
| `commerce.createCommerceMenu()` | Create a navigation menu |
| `commerce.createCommerceMetaobject()` | Create a metaobject |
| `commerce.createCommerceOrderEdit()` | Edit an order |
| `commerce.createCommercePage()` | Create a page |
| `commerce.createCommerceProduct()` | Create a product |
| `commerce.createCommerceProductOptions()` | Add options |
| `commerce.createCommerceProductVariants()` | Add variants |
| `commerce.createCommerceRedirect()` | Create a URL redirect |
| `commerce.createCommerceRefund()` | Refund an order |
| `commerce.getCommerceCatalogSync()` | Get a catalog sync |
| `commerce.getCommerceCollection()` | Get a collection |
| `commerce.getCommerceCustomer()` | Get a customer |
| `commerce.getCommerceDiscount()` | Get a discount |
| `commerce.getCommerceDraftOrder()` | Get a draft order |
| `commerce.getCommerceMenu()` | Get a navigation menu |
| `commerce.getCommerceMetaobject()` | Get a metaobject |
| `commerce.getCommerceOrder()` | Get an order |
| `commerce.getCommercePage()` | Get a page |
| `commerce.getCommerceProduct()` | Get a product |
| `commerce.getCommerceStore()` | Get a store |
| `commerce.updateCommerceCollection()` | Update a collection |
| `commerce.updateCommerceDiscount()` | Update a discount |
| `commerce.updateCommerceMenu()` | Replace a navigation menu |
| `commerce.updateCommerceMetaobject()` | Update a metaobject |
| `commerce.updateCommerceOrder()` | Update an order's shipping address |
| `commerce.updateCommercePage()` | Update a page |
| `commerce.updateCommerceProduct()` | Update a product |
| `commerce.updateCommerceProductPrices()` | Update variant prices |
| `commerce.updateCommerceRedirect()` | Update a URL redirect |
| `commerce.deleteCommerceCatalogSync()` | Stop a catalog sync |
| `commerce.deleteCommerceCollection()` | Delete a collection |
| `commerce.deleteCommerceCollectionMetafields()` | Delete collection metafields |
| `commerce.deleteCommerceDiscount()` | Delete a discount |
| `commerce.deleteCommerceMarketingActivity()` | Delete a marketing activity |
| `commerce.deleteCommerceMenu()` | Delete a navigation menu |
| `commerce.deleteCommerceMetaobject()` | Delete a metaobject |
| `commerce.deleteCommercePage()` | Delete a page |
| `commerce.deleteCommercePriceListPrices()` | Remove fixed prices |
| `commerce.deleteCommerceProductMetafields()` | Delete product metafields |
| `commerce.deleteCommerceProductOptions()` | Delete options |
| `commerce.deleteCommerceProductVariants()` | Delete variants |
| `commerce.deleteCommerceRedirect()` | Delete a URL redirect |
| `commerce.addCommerceDiscountCodes()` | Add codes to a discount |
| `commerce.addCommerceMarketingEngagement()` | Report daily engagement |
| `commerce.addCommerceProductImages()` | Add images |
| `commerce.cancelCommerceOrder()` | Cancel an order |
| `commerce.changeCommerceCollectionChannels()` | Publish or unpublish a collection |
| `commerce.changeCommerceCollectionProducts()` | Add or remove products in a collection |
| `commerce.changeCommerceInventory()` | Set or adjust stock |
| `commerce.changeCommerceProductChannels()` | Publish or unpublish a product |
| `commerce.changeCommerceProductState()` | Activate, deactivate, archive or delete products |
| `commerce.changeCommerceProductTags()` | Add or remove tags in bulk |
| `commerce.duplicateCommerceProduct()` | Duplicate a product |
| `commerce.removeCommerceProductImages()` | Remove images |
| `commerce.reorderCommerceCollectionProducts()` | Reorder products in a collection |
| `commerce.reorderCommerceProductImages()` | Reorder images |
| `commerce.runCommerceCatalogSync()` | Run a catalog sync now |
| `commerce.sendCommerceDraftOrderInvoice()` | Send a draft order invoice |
| `commerce.setCommerceCollectionMetafields()` | Set collection metafields |
| `commerce.setCommerceDiscountActive()` | Activate or deactivate a discount |
| `commerce.setCommercePriceListPrices()` | Set fixed prices |
| `commerce.setCommerceProductMetafields()` | Set product metafields |
| `commerce.upsertCommerceMarketingActivity()` | Record a marketing activity |

### Connected Apps
| Method | Description |
|--------|-------------|
| `connectedApps.listConnectedApps()` | List connected apps |
| `connectedApps.revokeConnectedApp()` | Revoke connected app |

### Contacts
| Method | Description |
|--------|-------------|
| `contacts.listContactGroups()` | List contact groups |
| `contacts.listContacts()` | List contacts |
| `contacts.bulkCreateContacts()` | Bulk create contacts |
| `contacts.createContact()` | Create contact |
| `contacts.getContact()` | Get contact |
| `contacts.getContactChannels()` | List channels for a contact |
| `contacts.updateContact()` | Update contact |
| `contacts.deleteContact()` | Delete contact |
| `contacts.autocompleteContacts()` | Search people |

### Content Retention
| Method | Description |
|--------|-------------|
| `contentRetention.getContentRetention()` | Get content retention mode |
| `contentRetention.updateContentRetention()` | Turn zero content retention on or off |

### Conversion Audit
| Method | Description |
|--------|-------------|
| `conversionAudit.listConversionAuditMonitors()` | List watched domains |
| `conversionAudit.createConversionAuditMonitor()` | Watch a domain |
| `conversionAudit.getLatestConversionAudit()` | Get a host's latest stored conversion audit |
| `conversionAudit.getMetaConversionAudit()` | Audit a connected Meta pixel from inside Events Manager |
| `conversionAudit.deleteConversionAuditMonitor()` | Stop watching a domain |
| `conversionAudit.auditConversionTracking()` | Audit a site's ad conversion tracking |

### Conversions
| Method | Description |
|--------|-------------|
| `conversions.listAdConversionAssociations()` | List associated campaigns |
| `conversions.listAdConversionDestinations()` | List conversion destinations |
| `conversions.listAdConversionGoals()` | List account conversion goals |
| `conversions.listAdCustomConversions()` | List custom conversions |
| `conversions.listConversionActions()` | List conversion actions |
| `conversions.listConversionAssociations()` | List associated campaigns |
| `conversions.listConversionDestinations()` | List conversion destinations |
| `conversions.listCustomConversionGoals()` | List custom conversion goals |
| `conversions.listEventDestinations()` | List event destinations |
| `conversions.listEventNames()` | List stored event names |
| `conversions.listEvents()` | List stored events |
| `conversions.listForwardingRules()` | List forwarding rules |
| `conversions.listTagManagerContainers()` | List Google Tag Manager containers |
| `conversions.listTrackingSiteAdAccounts()` | List a profile's ad accounts that can receive conversions |
| `conversions.listTrackingSiteAdClicks()` | List a tracking site's ad clicks by platform |
| `conversions.listTrackingSiteRecentHits()` | List a tracking site's latest hits |
| `conversions.listTrackingSites()` | List tracking sites |
| `conversions.listTrackingSiteSeenEvents()` | List unmapped events seen on a tracking site |
| `conversions.createAdConversionDestination()` | Create a conversion destination |
| `conversions.createAdCustomConversion()` | Create custom conversion |
| `conversions.createConversionAction()` | Create conversion action |
| `conversions.createConversionDestination()` | Create a conversion destination |
| `conversions.createCustomConversionGoal()` | Create a custom conversion goal |
| `conversions.createEventDestination()` | Add an event destination |
| `conversions.createFacebookDataset()` | Get the Page dataset for Messenger events |
| `conversions.createForwardingRule()` | Add a forwarding rule |
| `conversions.createTrackingSite()` | Turn on server-side tracking for a website |
| `conversions.getAdConversionDestination()` | Get a conversion destination |
| `conversions.getAdConversionMetrics()` | Get attribution metrics |
| `conversions.getConversionDestination()` | Get a conversion destination |
| `conversions.getConversionMetrics()` | Get attribution metrics |
| `conversions.getConversionPaths()` | List the touch paths that lead to conversions |
| `conversions.getConversionsQuality()` | Get Event Match Quality |
| `conversions.getEvent()` | Get one stored event and its deliveries |
| `conversions.getEventsAccuracy()` | Get delivery accuracy per destination |
| `conversions.getEventsOverview()` | Get today's tracking overview |
| `conversions.getEventsOverviewDaily()` | Get daily tracking figures |
| `conversions.getLtvCohorts()` | Get buyer cohorts by first purchase month and first channel |
| `conversions.getSurveyAnswers()` | Get post-purchase survey answers |
| `conversions.getTrackingSite()` | Get a tracking site |
| `conversions.getTrackingSiteDnsSetup()` | Get a one-click DNS setup link for a tracking site |
| `conversions.updateAdConversionDestination()` | Update a conversion destination |
| `conversions.updateAdConversionGoals()` | Update account conversion goals |
| `conversions.updateConversionAction()` | Update a conversion action's settings |
| `conversions.updateConversionDestination()` | Update a conversion destination |
| `conversions.updateCustomConversionGoal()` | Update a custom conversion goal |
| `conversions.updateForwardingRule()` | Update a forwarding rule |
| `conversions.updateTrackingSite()` | Update a tracking site |
| `conversions.deleteAdConversionDestination()` | Delete a conversion destination |
| `conversions.deleteConversionDestination()` | Delete a conversion destination |
| `conversions.deleteEventDestination()` | Remove an event destination |
| `conversions.deleteForwardingRule()` | Remove a forwarding rule |
| `conversions.deleteTrackingSite()` | Delete a tracking site |
| `conversions.addAdConversionAssociations()` | Associate campaigns |
| `conversions.addConversionAssociations()` | Associate campaigns |
| `conversions.adjustConversions()` | Adjust uploaded conversions |
| `conversions.checkTrackingSiteHostname()` | Check a tracking site's custom subdomain now |
| `conversions.checkTrackingSiteProxy()` | Check a tracking site's own-domain path |
| `conversions.checkTrackingSiteTag()` | Check the tag on a tracking site's homepage |
| `conversions.installTrackingSiteWithTagManager()` | Install a tracking site's tag through Google Tag Manager |
| `conversions.linkTrackingSiteAdAccount()` | Send a profile's conversions to an ad account |
| `conversions.removeAdConversionAssociations()` | Remove associated campaigns |
| `conversions.removeConversionAssociations()` | Remove associated campaigns |
| `conversions.removeCustomConversionGoal()` | Remove a custom conversion goal |
| `conversions.restateEvent()` | Change a stored event's value |
| `conversions.retractEvent()` | Retract a stored event |
| `conversions.retryTrackingSiteInstall()` | Retry a tracking site's tag install |
| `conversions.rotateTrackingSiteKey()` | Rotate a tracking site's key |
| `conversions.sendConversions()` | Send conversion events to one destination (legacy) |
| `conversions.sendEvents()` | Send events to every destination |
| `conversions.sendTrackingSiteInstallEmail()` | Email a tracking site's install line |
| `conversions.testCustomEndpoint()` | Send a test event to a custom endpoint |

### Creator Campaigns
| Method | Description |
|--------|-------------|
| `creatorCampaigns.listCampaignDrafts()` | List campaign drafts |
| `creatorCampaigns.listCampaignLedger()` | List campaign ledger |
| `creatorCampaigns.listCampaignOrders()` | List campaign orders |
| `creatorCampaigns.listCampaignParticipants()` | List campaign participants |
| `creatorCampaigns.listCampaignPayables()` | List campaign payables |
| `creatorCampaigns.listCampaignPayoutBatches()` | List payout batches |
| `creatorCampaigns.listCampaignSamples()` | List campaign sample requests |
| `creatorCampaigns.listCampaignSubmissions()` | List campaign submissions |
| `creatorCampaigns.listCreatorCampaigns()` | List creator campaigns |
| `creatorCampaigns.createCampaignAdjustment()` | Create campaign adjustment |
| `creatorCampaigns.createCampaignInviteLink()` | Create campaign invite link |
| `creatorCampaigns.createCampaignParticipant()` | Invite campaign participant |
| `creatorCampaigns.createCampaignPayoutBatch()` | Pay creators with one card payment |
| `creatorCampaigns.createCreatorCampaign()` | Create creator campaign |
| `creatorCampaigns.getCampaignAdResults()` | Get campaign ad results |
| `creatorCampaigns.getCampaignDraft()` | Get campaign draft |
| `creatorCampaigns.getCampaignParticipant()` | Get campaign participant |
| `creatorCampaigns.getCampaignReport()` | Get campaign report |
| `creatorCampaigns.getCampaignSubmission()` | Get campaign submission |
| `creatorCampaigns.getCreatorCampaign()` | Get creator campaign |
| `creatorCampaigns.updateCreatorCampaign()` | Update creator campaign |
| `creatorCampaigns.activateCreatorCampaign()` | Activate creator campaign |
| `creatorCampaigns.approveCampaignDraft()` | Approve campaign draft |
| `creatorCampaigns.approveCampaignParticipant()` | Approve pending campaign participant |
| `creatorCampaigns.approveCampaignSample()` | Approve campaign sample request |
| `creatorCampaigns.approveCampaignSubmission()` | Approve campaign submission |
| `creatorCampaigns.closeCreatorCampaign()` | Close creator campaign |
| `creatorCampaigns.declineCampaignSample()` | Decline campaign sample request |
| `creatorCampaigns.denyCampaignParticipant()` | Deny pending campaign participant |
| `creatorCampaigns.launchCampaignAds()` | Launch campaign posts as ads |
| `creatorCampaigns.moveCampaignParticipant()` | Move participant to another campaign |
| `creatorCampaigns.pauseCreatorCampaign()` | Pause creator campaign |
| `creatorCampaigns.previewCampaignPayoutBatch()` | Preview a payout batch |
| `creatorCampaigns.raiseCreatorCampaignBudget()` | Raise creator campaign budget |
| `creatorCampaigns.reinstateCampaignParticipant()` | Reinstate campaign participant |
| `creatorCampaigns.rejectCampaignDraft()` | Reject campaign draft |
| `creatorCampaigns.rejectCampaignSubmission()` | Reject campaign submission |
| `creatorCampaigns.removeCampaignParticipant()` | Remove campaign participant |
| `creatorCampaigns.reopenCampaignSubmission()` | Reopen campaign submission |
| `creatorCampaigns.requestCampaignDraftRevision()` | Request changes on a campaign draft |
| `creatorCampaigns.resendCampaignParticipantInvite()` | Resend campaign participant invite |
| `creatorCampaigns.settleCampaignParticipant()` | Settle campaign participant |
| `creatorCampaigns.shipCampaignSample()` | Mark campaign sample shipped |
| `creatorCampaigns.suspendCampaignParticipant()` | Suspend campaign participant |

### Creator Portal
| Method | Description |
|--------|-------------|
| `creatorPortal.createCreatorPayoutLogin()` | Open the creator's Stripe dashboard |
| `creatorPortal.getCreatorPayouts()` | List a creator's earnings history |
| `creatorPortal.getCreatorPayoutStatement()` | Download a payout statement |
| `creatorPortal.getCreatorPortal()` | Read a creator invite or participant page |
| `creatorPortal.joinCreatorCampaign()` | Join a campaign |
| `creatorPortal.presignCreatorDraftUpload()` | Get an upload URL for a draft |
| `creatorPortal.recoverCreatorPortalLinks()` | Email a creator their campaign links |
| `creatorPortal.removeCreatorAccount()` | Remove a connected account |
| `creatorPortal.requestCreatorSample()` | Request a product sample |
| `creatorPortal.setCreatorSparkCode()` | Set a post's Spark code |
| `creatorPortal.startCreatorConnect()` | Start connecting a creator account |
| `creatorPortal.startCreatorPayouts()` | Start payout onboarding |
| `creatorPortal.submitCreatorDraft()` | Submit a draft for review |
| `creatorPortal.submitCreatorPost()` | Submit a post |

### CRM
| Method | Description |
|--------|-------------|
| `crm.listCrmDeals()` | List CRM deals |
| `crm.listCrmOwners()` | List CRM owners |
| `crm.createCrmActivity()` | Log a CRM activity |
| `crm.createCrmContact()` | Create a CRM contact |
| `crm.getCrmContact()` | Get a CRM contact |
| `crm.getCrmDeal()` | Get a CRM deal |
| `crm.updateCrmContact()` | Update a CRM contact |
| `crm.updateCrmDeal()` | Update a CRM deal |
| `crm.searchCrmContacts()` | Search CRM contacts |

### Custom Fields
| Method | Description |
|--------|-------------|
| `customFields.listCustomFields()` | List custom field definitions |
| `customFields.createCustomField()` | Create custom field |
| `customFields.updateCustomField()` | Update custom field |
| `customFields.deleteCustomField()` | Delete custom field |
| `customFields.clearContactFieldValue()` | Clear custom field value |
| `customFields.setContactFieldValue()` | Set custom field value |

### Discord
| Method | Description |
|--------|-------------|
| `discord.listDiscordGuildMembers()` | List Discord guild members |
| `discord.listDiscordGuildRoles()` | List Discord guild roles |
| `discord.listDiscordPinnedMessages()` | List pinned messages |
| `discord.listDiscordScheduledEvents()` | List Discord scheduled events |
| `discord.createDiscordGuildRole()` | Create a Discord guild role |
| `discord.createDiscordScheduledEvent()` | Create a Discord scheduled event |
| `discord.createDiscordThread()` | Create a Discord public thread |
| `discord.getDiscordChannels()` | List Discord guild channels |
| `discord.getDiscordGuildMember()` | Get a Discord guild member |
| `discord.getDiscordScheduledEvent()` | Get a Discord scheduled event |
| `discord.getDiscordSettings()` | Get Discord account settings |
| `discord.updateDiscordScheduledEvent()` | Update a Discord scheduled event |
| `discord.updateDiscordSettings()` | Update Discord settings |
| `discord.deleteDiscordGuildRole()` | Delete a Discord guild role |
| `discord.deleteDiscordMessage()` | Delete a Discord channel message |
| `discord.deleteDiscordScheduledEvent()` | Delete a Discord scheduled event |
| `discord.addDiscordMemberRole()` | Assign a role to a guild member |
| `discord.crosspostDiscordMessage()` | Crosspost Discord message |
| `discord.editDiscordGuildRole()` | Edit a Discord guild role |
| `discord.pinDiscordMessage()` | Pin a Discord message |
| `discord.removeDiscordMemberRole()` | Remove a role from a guild member |
| `discord.searchDiscordGuildMembers()` | Search Discord guild members |
| `discord.sendDiscordDirectMessage()` | Send a Discord Direct Message |
| `discord.unpinDiscordMessage()` | Unpin a Discord message |

### Email
| Method | Description |
|--------|-------------|
| `email.listEmailDrafts()` | List drafts |
| `email.listEmailFolders()` | List mailbox folders |
| `email.listEmailLabels()` | List labels |
| `email.listEmailMessages()` | List email messages |
| `email.listEmailSendAs()` | List send-as addresses |
| `email.listEmailSharedMailboxes()` | List shared mailboxes |
| `email.listEmailSignatures()` | List signatures |
| `email.listEmailThreads()` | List email threads |
| `email.listScheduledEmails()` | List scheduled emails |
| `email.createEmailDraft()` | Create a draft |
| `email.createEmailLabel()` | Create a label |
| `email.createEmailSignature()` | Create a signature |
| `email.createImapAccount()` | Connect an IMAP mailbox |
| `email.getEmailDraft()` | Get a draft |
| `email.getEmailMessage()` | Get an email message |
| `email.getEmailSignature()` | Get a signature |
| `email.getEmailThread()` | Get an email thread with its messages |
| `email.getScheduledEmail()` | Get a scheduled email |
| `email.updateEmailDraft()` | Update a draft |
| `email.updateEmailMessage()` | Mark read or starred, label, or move a message |
| `email.updateEmailSignature()` | Update a signature |
| `email.updateEmailThread()` | Update every message in a thread |
| `email.deleteEmailDraft()` | Delete a draft |
| `email.deleteEmailLabel()` | Delete a label |
| `email.deleteEmailSendAs()` | Remove a declared send-as address |
| `email.deleteEmailSignature()` | Delete a signature |
| `email.addEmailSharedMailbox()` | Add a shared mailbox |
| `email.cancelScheduledEmail()` | Cancel a scheduled email |
| `email.declareEmailSendAs()` | Declare a send-as address |
| `email.discoverImapSettings()` | Find the mail settings for an address |
| `email.downloadEmailAttachment()` | Download an attachment |
| `email.forwardEmailMessage()` | Forward a message |
| `email.importEmailSignatures()` | Import Gmail signatures |
| `email.replyEmailMessage()` | Reply to a message |
| `email.sendEmailDraft()` | Send a draft |
| `email.sendEmailMessage()` | Send an email |
| `email.trashEmailMessage()` | Move a message to trash |

### Feedback
| Method | Description |
|--------|-------------|
| `feedback.submitFeedback()` | Submit feedback |

### Files
| Method | Description |
|--------|-------------|
| `files.listFiles()` | List files in a folder or search the drive |
| `files.createFilePickerSession()` | Create a hosted Google Picker session |
| `files.createFolder()` | Create a folder |
| `files.getFile()` | Get a file or folder |
| `files.getFileShareLink()` | Get an anyone-with-the-link share link |
| `files.updateFile()` | Rename or move a file |
| `files.downloadFile()` | Download a file |
| `files.trashFile()` | Move a file to the trash |
| `files.uploadFile()` | Upload a file |

### GMB Attributes
| Method | Description |
|--------|-------------|
| `gmbAttributes.getGmbAttributeMetadata()` | Get attribute metadata |
| `gmbAttributes.getGoogleBusinessAttributes()` | Get attributes |
| `gmbAttributes.updateGoogleBusinessAttributes()` | Update attributes |

### GMB Food Menus
| Method | Description |
|--------|-------------|
| `gmbFoodMenus.getGoogleBusinessFoodMenus()` | Get food menus |
| `gmbFoodMenus.updateGoogleBusinessFoodMenus()` | Update food menus |

### GMB Location Details
| Method | Description |
|--------|-------------|
| `gmbLocationDetails.getGoogleBusinessLocationDetails()` | Get location details |
| `gmbLocationDetails.updateGoogleBusinessLocationDetails()` | Update location details |

### GMB Media
| Method | Description |
|--------|-------------|
| `gmbMedia.listGoogleBusinessMedia()` | List media |
| `gmbMedia.createGoogleBusinessMedia()` | Upload photo |
| `gmbMedia.deleteGoogleBusinessMedia()` | Delete photo |

### GMB Place Actions
| Method | Description |
|--------|-------------|
| `gmbPlaceActions.listGoogleBusinessPlaceActions()` | List action links |
| `gmbPlaceActions.createGoogleBusinessPlaceAction()` | Create action link |
| `gmbPlaceActions.updateGoogleBusinessPlaceAction()` | Update action link |
| `gmbPlaceActions.deleteGoogleBusinessPlaceAction()` | Delete action link |

### GMB Services
| Method | Description |
|--------|-------------|
| `gmbServices.getGoogleBusinessServices()` | Get services |
| `gmbServices.updateGoogleBusinessServices()` | Replace services |

### GMB Verifications
| Method | Description |
|--------|-------------|
| `gmbVerifications.getGoogleBusinessVerifications()` | Get verification state |
| `gmbVerifications.completeGoogleBusinessVerification()` | Complete a verification |
| `gmbVerifications.fetchGoogleBusinessVerificationOptions()` | Fetch verification options |
| `gmbVerifications.startGoogleBusinessVerification()` | Start a verification |

### iMessage
| Method | Description |
|--------|-------------|
| `imessage.listImessageAudience()` | List iMessage audience |
| `imessage.listImessageAvailableNumbers()` | List instantly available iMessage numbers |
| `imessage.listImessageSandboxContacts()` | List iMessage sandbox contacts |
| `imessage.listImessageSenderOrders()` | List iMessage sender orders |
| `imessage.listImessageSenders()` | List iMessage senders |
| `imessage.createImessageGroup()` | Start an iMessage group chat |
| `imessage.createImessageOptInLink()` | Create a tracked iMessage opt-in link |
| `imessage.getImessageGroup()` | Get an iMessage group |
| `imessage.getImessageSender()` | Get iMessage sender status |
| `imessage.updateImessageGroup()` | Rename an iMessage group or change its photo |
| `imessage.updateImessageSender()` | Update an iMessage sender |
| `imessage.addImessageGroupParticipant()` | Add a participant to an iMessage group |
| `imessage.addImessageSandboxContact()` | Add an iMessage sandbox contact |
| `imessage.cancelImessageSender()` | Cancel an iMessage sender |
| `imessage.orderImessageSender()` | Order a new iMessage sender |
| `imessage.registerImessageSender()` | Register an iMessage sender |
| `imessage.removeImessageGroupParticipant()` | Remove a participant from an iMessage group |
| `imessage.removeImessageSandboxContact()` | Remove an iMessage sandbox contact |
| `imessage.reserveImessageAvailableNumber()` | Reserve an available iMessage number |
| `imessage.setImessageSubscription()` | Subscribe or opt out an iMessage contact |

### Inbox Analytics
| Method | Description |
|--------|-------------|
| `inboxAnalytics.listInboxConversationAnalytics()` | List conversation analytics |
| `inboxAnalytics.getInboxConversationAnalytics()` | Get conversation analytics |
| `inboxAnalytics.getInboxHeatmap()` | Get day × hour heatmap |
| `inboxAnalytics.getInboxResponseTime()` | Get inbox response-time stats |
| `inboxAnalytics.getInboxSourceBreakdown()` | Get inbox source breakdown |
| `inboxAnalytics.getInboxTopAccounts()` | Get top accounts by inbox volume |
| `inboxAnalytics.getInboxVolume()` | Get inbox messaging volume |

### Instagram
| Method | Description |
|--------|-------------|
| `instagram.listInstagramCollaborationInvites()` | List the collaboration invites an Instagram account received |
| `instagram.listInstagramLiveMedia()` | List the live broadcasts of an Instagram account |
| `instagram.listInstagramMediaCollaborators()` | List the collaborators of an Instagram post |
| `instagram.listInstagramStories()` | List active Instagram stories |
| `instagram.listInstagramTaggedMedia()` | List the posts an Instagram account is tagged in |
| `instagram.getInstagramAudio()` | Get Instagram audio metadata |
| `instagram.getInstagramBusinessDiscovery()` | Look up a public Instagram Business account |
| `instagram.getInstagramMentionedComment()` | Get a comment that mentions an Instagram account |
| `instagram.getInstagramMentionedMedia()` | Get a post that mentions an Instagram account in its caption |
| `instagram.getInstagramPublishingLimit()` | Get Instagram publishing limit |
| `instagram.getInstagramStoryInsights()` | Get Instagram story insights |
| `instagram.respondToInstagramCollaborationInvite()` | Accept or decline an Instagram collaboration invite |
| `instagram.searchInstagramAudio()` | Search Instagram audio |
| `instagram.searchInstagramHashtag()` | Search public Instagram media by hashtag |

### Lead Gen
| Method | Description |
|--------|-------------|
| `leadGen.listFormLeads()` | List leads for a single form |
| `leadGen.listLeadForms()` | List lead forms |
| `leadGen.listLeads()` | List submitted leads |
| `leadGen.createLead()` | Create a lead from your own form |
| `leadGen.createLeadForm()` | Create a lead form |
| `leadGen.createTestLead()` | Create a test lead |
| `leadGen.getLeadForm()` | Get a lead form |
| `leadGen.updateLead()` | Update a lead's status |
| `leadGen.deleteLead()` | Delete a Meta lead |
| `leadGen.deleteTestLead()` | Delete a test lead |
| `leadGen.archiveLeadForm()` | Archive a lead form |
| `leadGen.countLeads()` | Count leads by status |

### Ledger
| Method | Description |
|--------|-------------|
| `ledger.listLedgerEntries()` | List ledger entries |
| `ledger.getLedgerBalances()` | Get ledger balances |

### Mentions
| Method | Description |
|--------|-------------|
| `mentions.listInboxMentions()` | List mentions |
| `mentions.replyToMention()` | Reply to a mention |

### Messages (Inbox)
| Method | Description |
|--------|-------------|
| `messages.listConversationLabels()` | List the labels on a conversation |
| `messages.listInboxConversations()` | List conversations |
| `messages.listInboxLabels()` | List the Page's conversation labels |
| `messages.createInboxConversation()` | Create conversation |
| `messages.createInboxLabel()` | Create a conversation label |
| `messages.getInboxConversation()` | Get conversation |
| `messages.getInboxConversationMessages()` | List messages |
| `messages.getInboxUnreadCount()` | Count unread conversations |
| `messages.getMessageAttachment()` | Resolve message attachment |
| `messages.getMessengerContact()` | Get a Messenger contact's language, time zone and gender |
| `messages.updateInboxConversation()` | Update conversation status |
| `messages.deleteInboxConversation()` | Delete conversation |
| `messages.deleteInboxLabel()` | Delete a conversation label |
| `messages.deleteInboxMessage()` | Delete message |
| `messages.acceptConversationRequest()` | Accept a message request |
| `messages.addConversationLabel()` | Add a label to a conversation |
| `messages.addMessageReaction()` | Add reaction |
| `messages.editInboxMessage()` | Edit message |
| `messages.markConversationRead()` | Mark a conversation as read |
| `messages.removeConversationLabel()` | Remove a label from a conversation |
| `messages.removeMessageReaction()` | Remove reaction |
| `messages.searchInboxConversations()` | Search conversations |
| `messages.sendInboxMessage()` | Send message |
| `messages.sendTypingIndicator()` | Send typing indicator |
| `messages.setConversationThreadControl()` | Change who answers a conversation (handover) |
| `messages.uploadMediaDirect()` | Upload media file |

### Messaging Ads
| Method | Description |
|--------|-------------|
| `messagingAds.listAdPresets()` | List ad presets |
| `messagingAds.createCallAd()` | Create Click-to-Call ad |
| `messagingAds.createCtwaAd()` | Create CTWA ad (deprecated) |
| `messagingAds.createMessagingAd()` | Create messaging ad |

### Metrics
| Method | Description |
|--------|-------------|
| `metrics.getAccountMetrics()` | Read follower and post totals per account, platform or scope over time |
| `metrics.getAdAccountMetrics()` | Read the uploaded results summed across ad accounts |
| `metrics.getAdMetrics()` | Read ad metrics by id, or one ad day by day with breakdowns |
| `metrics.getAdSetMetrics()` | Read the delivery metrics of ad sets over a window |
| `metrics.getCampaignMetrics()` | Read the delivery metrics or the uploaded results of each campaign over a window |
| `metrics.getInboxMetrics()` | Read message volume and response times |
| `metrics.getInsightMetrics()` | Read live account or post insights from the platform |
| `metrics.getMetricsCatalog()` | List the metrics, groupings and limits of each metrics endpoint |
| `metrics.getPostMetrics()` | Read post metrics by id, day by day, as a list, or grouped |
| `metrics.queryGoogleAds()` | Run a Google Ads Query Language search on one customer |
| `metrics.queryGoogleAnalytics()` | Run a GA4 standard or realtime report on one property |
| `metrics.queryMetaAds()` | Run a Meta Marketing API insights query on one ad account |
| `metrics.queryTikTokAds()` | Run a TikTok Marketing API report on one advertiser |

### OAuth Server
| Method | Description |
|--------|-------------|
| `oauthServer.getOAuthUserInfo()` | Get the signed-in user |
| `oauthServer.deleteOAuthClient()` | Delete an OAuth client |
| `oauthServer.exchangeOAuthToken()` | Exchange a code or refresh token |
| `oauthServer.registerOAuthClient()` | Register an OAuth client |
| `oauthServer.revokeOAuthToken()` | Revoke a token |

### Phone Numbers
| Method | Description |
|--------|-------------|
| `phoneNumbers.listPhoneNumberCountries()` | List offerable number countries |
| `phoneNumbers.listPhoneNumberPortIns()` | List port-in orders |
| `phoneNumbers.listPhoneNumbers()` | List phone numbers |
| `phoneNumbers.listPhoneNumberStockWatches()` | List stock watches |
| `phoneNumbers.createPhoneNumberKycLink()` | Create a hosted KYC link |
| `phoneNumbers.createPhoneNumberPortIn()` | Port numbers in |
| `phoneNumbers.createPhoneNumberStockWatch()` | Watch an out-of-stock country |
| `phoneNumbers.getPhoneNumber()` | Get phone number |
| `phoneNumbers.getPhoneNumberClaim()` | Resolve a number claim |
| `phoneNumbers.getPhoneNumberKycForm()` | Get KYC form spec |
| `phoneNumbers.getPhoneNumberPortClaim()` | Resolve a port claim |
| `phoneNumbers.getPhoneNumberPortInOrderRequirements()` | A port-in order's pending requirements |
| `phoneNumbers.getPhoneNumberPortInRequirements()` | Country porting requirements |
| `phoneNumbers.getPhoneNumberRemediation()` | Get declined requirements |
| `phoneNumbers.deletePhoneNumberStockWatch()` | Stop watching a country |
| `phoneNumbers.cancelPhoneNumberPortIn()` | Cancel a port-in |
| `phoneNumbers.checkPhoneNumberAvailability()` | Check country availability |
| `phoneNumbers.checkPhoneNumberPortability()` | Check portability |
| `phoneNumbers.purchasePhoneNumber()` | Purchase phone number |
| `phoneNumbers.releasePhoneNumber()` | Release phone number |
| `phoneNumbers.remediatePhoneNumber()` | Resubmit a declined number |
| `phoneNumbers.replyToPhoneNumberReviewer()` | Reply to the regulatory reviewer |
| `phoneNumbers.requestPhoneNumberWhatsAppCode()` | Request the WhatsApp verification code for a number |
| `phoneNumbers.respondToPhoneNumberReviewer()` | Respond to the regulatory reviewer (message + corrections) |
| `phoneNumbers.reviewPhoneNumberKycPacket()` | Pre-review a KYC packet |
| `phoneNumbers.searchAvailablePhoneNumbers()` | Search available numbers |
| `phoneNumbers.submitPhoneNumberKyc()` | Submit KYC |
| `phoneNumbers.uploadPhoneNumberKycDocument()` | Upload a KYC document |
| `phoneNumbers.uploadPhoneNumberPortInDocument()` | Upload a porting document |
| `phoneNumbers.validatePhoneNumberKycAddress()` | Pre-validate KYC address |
| `phoneNumbers.viewPhoneNumberKycDocument()` | View a KYC document on file |

### Product Catalogs
| Method | Description |
|--------|-------------|
| `productCatalogs.listAdCatalogFeeds()` | List a catalog's product feeds |
| `productCatalogs.listAdCatalogFeedUploads()` | List a feed's uploads |
| `productCatalogs.listAdCatalogProducts()` | List a catalog's products |
| `productCatalogs.listAdCatalogProductSets()` | List a catalog's product sets |
| `productCatalogs.listAdCatalogs()` | List Meta product catalogs |
| `productCatalogs.createAdCatalog()` | Create a Meta product catalog |
| `productCatalogs.createAdCatalogFeed()` | Create a product feed |
| `productCatalogs.createAdCatalogFeedUpload()` | Fetch a feed file now |
| `productCatalogs.createAdCatalogProduct()` | Add a product to a catalog |
| `productCatalogs.createAdCatalogProductSet()` | Create a product set |
| `productCatalogs.getAdCatalog()` | Get a product catalog |
| `productCatalogs.getAdCatalogBatch()` | Get a bulk request's status |
| `productCatalogs.getAdCatalogProduct()` | Get a product |
| `productCatalogs.updateAdCatalogProduct()` | Update a product |
| `productCatalogs.updateAdCatalogProductSet()` | Update a product set |
| `productCatalogs.deleteAdCatalog()` | Delete a product catalog |
| `productCatalogs.deleteAdCatalogProduct()` | Delete a product |
| `productCatalogs.deleteAdCatalogProductSet()` | Delete a product set |
| `productCatalogs.batchAdCatalogProducts()` | Create, update or delete products in bulk |

### Products
| Method | Description |
|--------|-------------|
| `products.listProducts()` | List products |
| `products.getProduct()` | Get a product |
| `products.updateProduct()` | Update a product |

### RCS
| Method | Description |
|--------|-------------|
| `rcs.listRcsAgents()` | List RCS agents |
| `rcs.listRcsBrands()` | List RCS brands |
| `rcs.listRcsTestDevices()` | List RCS test phones |
| `rcs.createRcsAgent()` | Request an RCS agent |
| `rcs.getRcsAgent()` | Get an RCS agent |
| `rcs.getRcsCapabilities()` | Check RCS capability |
| `rcs.updateRcsAgent()` | Update an RCS agent |
| `rcs.addRcsTestDevice()` | Invite an RCS test phone |
| `rcs.deactivateRcsAgent()` | Deactivate an RCS agent |
| `rcs.removeRcsTestDevice()` | Remove an RCS test phone |
| `rcs.requestRcsAgentLaunch()` | Send the launch filing |
| `rcs.sendRcsMessage()` | Send an RCS message |
| `rcs.uploadRcsAsset()` | Upload an RCS logo or banner |

### Reach and Frequency
| Method | Description |
|--------|-------------|
| `reachAndFrequency.createRfPrediction()` | Create reach-frequency prediction |
| `reachAndFrequency.getRfPrediction()` | Get reach-frequency prediction |
| `reachAndFrequency.cancelRfReservation()` | Cancel reach-frequency booking |
| `reachAndFrequency.reserveRfPrediction()` | Reserve reach-frequency inventory |

### Reviews (Inbox)
| Method | Description |
|--------|-------------|
| `reviews.listInboxReviews()` | List reviews |
| `reviews.deleteInboxReviewReply()` | Delete review reply |
| `reviews.replyToInboxReview()` | Reply to review |

### Sequences
| Method | Description |
|--------|-------------|
| `sequences.listSequenceEnrollments()` | List enrollments for a sequence |
| `sequences.listSequences()` | List sequences |
| `sequences.createSequence()` | Create sequence |
| `sequences.getSequence()` | Get sequence with steps |
| `sequences.updateSequence()` | Update sequence |
| `sequences.deleteSequence()` | Delete sequence |
| `sequences.activateSequence()` | Activate sequence |
| `sequences.enrollContacts()` | Enroll contacts in a sequence |
| `sequences.pauseSequence()` | Pause sequence |
| `sequences.unenrollContact()` | Unenroll contact |

### Slack
| Method | Description |
|--------|-------------|
| `slack.listSlackMembers()` | List Slack workspace members |

### SMS
| Method | Description |
|--------|-------------|
| `sms.listSmsOptOuts()` | List SMS opt-outs |
| `sms.listSmsRegistrations()` | List carrier registrations |
| `sms.listSmsSenderIds()` | List alphanumeric sender IDs |
| `sms.createSmsOptOut()` | Record an SMS opt-out |
| `sms.createSmsSenderId()` | Create an alphanumeric sender ID |
| `sms.getSmsRegistration()` | Get a carrier registration |
| `sms.deleteSmsOptOut()` | Remove an SMS opt-out |
| `sms.deleteSmsSenderId()` | Delete an alphanumeric sender ID |
| `sms.appealSmsRegistration()` | Appeal a rejected campaign |
| `sms.deactivateSmsRegistration()` | Deactivate a brand/campaign registration |
| `sms.disableSmsOnNumber()` | Disable SMS on a number |
| `sms.enableSmsOnNumber()` | Enable SMS on a number |
| `sms.lookupSmsNumber()` | Look up carrier + line type |
| `sms.preflightSmsRegistration()` | Pre-check a carrier registration |
| `sms.requestSmsSenderIdLimitIncrease()` | Request a higher sender ID daily limit |
| `sms.resendSmsRegistrationOtp()` | Re-send the sole-prop OTP |
| `sms.respondToSmsRegistrationReview()` | Reply to a change request |
| `sms.reuseSmsRegistrationForNumber()` | Add number to SMS registration |
| `sms.sendSms()` | Send an SMS/MMS |
| `sms.shareSmsRegistration()` | Create a registration share link |
| `sms.startSmsRegistration()` | Start a carrier registration |
| `sms.uploadSmsOptInProof()` | Upload opt-in form proof for an appeal |
| `sms.uploadSmsOptInProofFile()` | Upload opt-in form proof |
| `sms.verifySmsRegistrationOtp()` | Submit the sole-prop OTP |

### Support Assistant
| Method | Description |
|--------|-------------|
| `supportAssistant.listSupportAnswers()` | List a thread's support answers |
| `supportAssistant.getSupportAnswer()` | Get a support answer |
| `supportAssistant.askSupportQuestion()` | Ask a support question |

### Tracking links
| Method | Description |
|--------|-------------|
| `trackingLinks.listTrackingLinks()` | List tracking links |
| `trackingLinks.createTrackingLink()` | Create a tracking link |
| `trackingLinks.getTrackingLink()` | Get a tracking link |
| `trackingLinks.getTrackingLinkStats()` | Get a tracking link's results |
| `trackingLinks.updateTrackingLink()` | Update a tracking link |
| `trackingLinks.deleteTrackingLink()` | Delete a tracking link |
| `trackingLinks.rotateTrackingLinkPostbackToken()` | Rotate a tracking link's postback URL |

### Tracking Tags
| Method | Description |
|--------|-------------|
| `trackingTags.listTrackingTagEvents()` | List conversion events |
| `trackingTags.listTrackingTagPartners()` | List partner businesses of a tag |
| `trackingTags.listTrackingTags()` | List tracking tags |
| `trackingTags.listTrackingTagSharedAccounts()` | List accounts it is shared with |
| `trackingTags.listTrackingTagUsers()` | List tag users |
| `trackingTags.createTrackingTag()` | Create a tracking tag |
| `trackingTags.createTrackingTagEvent()` | Create a conversion event |
| `trackingTags.getAdTrackingTags()` | Get ad tracking tags |
| `trackingTags.getTrackingTag()` | Get a tracking tag |
| `trackingTags.getTrackingTagDiagnostics()` | Get tag diagnostics |
| `trackingTags.getTrackingTagStats()` | Get aggregated event stats |
| `trackingTags.getTrackingTagStoreInstall()` | Get store install status |
| `trackingTags.updateAdTrackingTags()` | Set ad tracking tags |
| `trackingTags.updateTrackingTag()` | Update a tracking tag |
| `trackingTags.updateTrackingTagEvent()` | Update a conversion event |
| `trackingTags.deleteTrackingTagEvent()` | Delete a conversion event |
| `trackingTags.addTrackingTagSharedAccount()` | Share with an ad account |
| `trackingTags.assignTrackingTagUser()` | Assign a user to a tag |
| `trackingTags.installTrackingTagOnStore()` | Install on a Shopify, WordPress, Wix or Webflow site |
| `trackingTags.removeTrackingTagFromStore()` | Remove from a Shopify, WordPress, Wix or Webflow site |
| `trackingTags.removeTrackingTagSharedAccount()` | Stop sharing with an account |
| `trackingTags.removeTrackingTagUser()` | Remove a user from a tag |

### Treasury
| Method | Description |
|--------|-------------|
| `treasury.listPayees()` | List payees |
| `treasury.listPaymentMethods()` | List saved cards |
| `treasury.listTopups()` | List top-ups |
| `treasury.listTransfers()` | List transfers |
| `treasury.createHostedTopup()` | Add funds on a hosted payment page |
| `treasury.createPayeeOnboardingLink()` | Create a payee onboarding link |
| `treasury.createPaymentMethodSetupLink()` | Get a link to add a card |
| `treasury.createTopup()` | Add funds |
| `treasury.createTransfer()` | Create a transfer (removed) |
| `treasury.getAutoRecharge()` | Get auto top-up settings |
| `treasury.getBalance()` | Get balance |
| `treasury.getPaymentMethodSetupLink()` | Get where a card link stands |
| `treasury.getPayoutBatch()` | Get a payout batch |
| `treasury.getTopupInvoice()` | Get a top-up invoice |
| `treasury.getTopupReceipt()` | Get a top-up receipt |
| `treasury.getTopupStatement()` | Get a top-up invoice (alias) |
| `treasury.getTransfer()` | Get a transfer |
| `treasury.updateAutoRecharge()` | Update auto top-up settings |
| `treasury.cancelPayoutBatch()` | Cancel an unpaid payout batch |
| `treasury.cancelTopup()` | Cancel a top-up |
| `treasury.confirmPayoutBatch()` | Confirm a payout batch payment |
| `treasury.confirmTopup()` | Confirm a top-up |
| `treasury.previewTopup()` | Preview a top-up's tax |

### Twitter Engagement
| Method | Description |
|--------|-------------|
| `twitterEngagement.getTweet()` | Look up a tweet |
| `twitterEngagement.bookmarkPost()` | Bookmark a tweet |
| `twitterEngagement.followUser()` | Follow a user |
| `twitterEngagement.removeBookmark()` | Remove bookmark |
| `twitterEngagement.retweetPost()` | Retweet a post |
| `twitterEngagement.searchTweets()` | Search recent tweets |
| `twitterEngagement.undoRetweet()` | Undo retweet |
| `twitterEngagement.unfollowUser()` | Unfollow a user |

### Validate
| Method | Description |
|--------|-------------|
| `validate.validateMedia()` | Validate media URL |
| `validate.validatePost()` | Validate post content |
| `validate.validatePostLength()` | Validate character count |
| `validate.validateSubreddit()` | Check subreddit existence |

### Verify
| Method | Description |
|--------|-------------|
| `verify.createVerification()` | Send a verification code |
| `verify.getVerification()` | Get a verification |
| `verify.checkVerification()` | Check a verification code |

### Voice
| Method | Description |
|--------|-------------|
| `voice.listSipTrunks()` | List SIP trunks |
| `voice.listVoiceCalls()` | List phone calls |
| `voice.createSipTrunk()` | Create a SIP trunk |
| `voice.createVoiceCall()` | Place an outbound phone call |
| `voice.createVoiceWebInboundSession()` | Register a browser to receive calls |
| `voice.createVoiceWebSession()` | Mint a browser softphone session |
| `voice.getSipTrunk()` | Get a SIP trunk |
| `voice.getVoiceCall()` | Get a phone call |
| `voice.getVoiceCallEstimate()` | Estimate call cost |
| `voice.getVoiceCallRecording()` | Get a call recording |
| `voice.deleteSipTrunk()` | Delete a SIP trunk |
| `voice.attachNumberToSipTrunk()` | Attach a number to a SIP trunk |
| `voice.detachNumberFromSipTrunk()` | Detach a number from its SIP trunk |
| `voice.dialVoiceWebCall()` | Dial from the browser softphone |
| `voice.disableVoiceOnNumber()` | Disable phone calling on a number |
| `voice.enableVoiceOnNumber()` | Enable phone calling on a number |
| `voice.endVoiceCall()` | Hang up a live call |
| `voice.rotateSipTrunkCredentials()` | Rotate a SIP trunk's password |
| `voice.transferVoiceCall()` | Blind-transfer a live call |

### WhatsApp
| Method | Description |
|--------|-------------|
| `whatsapp.listWhatsAppAccountEvents()` | List account notifications |
| `whatsapp.listWhatsAppCatalogs()` | List the catalogs linked to a WhatsApp number |
| `whatsapp.listWhatsAppConversions()` | List conversion events |
| `whatsapp.listWhatsAppGroupChats()` | List active groups |
| `whatsapp.listWhatsAppGroupJoinRequests()` | List join requests |
| `whatsapp.createWhatsAppDataset()` | Provision CTWA dataset |
| `whatsapp.createWhatsAppGroupChat()` | Create group |
| `whatsapp.createWhatsAppGroupInviteLink()` | Create invite link |
| `whatsapp.createWhatsAppTemplate()` | Create template |
| `whatsapp.getWhatsAppBlockedUsers()` | List blocked users |
| `whatsapp.getWhatsAppBlockStatus()` | Check if a user is blocked |
| `whatsapp.getWhatsAppBusinessProfile()` | Get business profile |
| `whatsapp.getWhatsappBusinessUsername()` | Get business username |
| `whatsapp.getWhatsappBusinessUsernameSuggestions()` | Get username suggestions |
| `whatsapp.getWhatsAppCommerceSettings()` | Get a number's commerce settings |
| `whatsapp.getWhatsAppConversationalAutomation()` | Get ice breakers and commands |
| `whatsapp.getWhatsAppDataset()` | Get CTWA conversions dataset |
| `whatsapp.getWhatsAppDisplayName()` | Get display name status |
| `whatsapp.getWhatsAppGroupChat()` | Get group info |
| `whatsapp.getWhatsAppMedia()` | Download WhatsApp media |
| `whatsapp.getWhatsAppTemplate()` | Get template |
| `whatsapp.getWhatsAppTemplateById()` | Get template by id |
| `whatsapp.getWhatsAppTemplates()` | List templates |
| `whatsapp.updateWhatsAppBusinessProfile()` | Update business profile |
| `whatsapp.updateWhatsAppCommerceSettings()` | Update a number's commerce settings |
| `whatsapp.updateWhatsAppDisplayName()` | Request display name change |
| `whatsapp.updateWhatsAppGroupChat()` | Update group settings |
| `whatsapp.updateWhatsAppTemplate()` | Update template |
| `whatsapp.updateWhatsAppTemplateById()` | Update template by id |
| `whatsapp.deleteWhatsappBusinessUsername()` | Delete business username |
| `whatsapp.deleteWhatsAppConversationalAutomation()` | Clear ice breakers and commands |
| `whatsapp.deleteWhatsAppGroupChat()` | Delete group |
| `whatsapp.deleteWhatsAppTemplate()` | Delete template |
| `whatsapp.deleteWhatsAppTemplateById()` | Delete template by id |
| `whatsapp.addWhatsAppGroupParticipants()` | Add participants |
| `whatsapp.approveWhatsAppGroupJoinRequests()` | Approve join requests |
| `whatsapp.blockWhatsAppUsers()` | Block users |
| `whatsapp.linkWhatsAppCatalog()` | Link a catalog to a WhatsApp number |
| `whatsapp.registerWhatsAppNumber()` | Register a connected WhatsApp number on the Cloud API |
| `whatsapp.rejectWhatsAppGroupJoinRequests()` | Reject join requests |
| `whatsapp.removeWhatsAppGroupParticipants()` | Remove participants |
| `whatsapp.requestWhatsAppVerificationCode()` | Request a Meta re-verification code for a BYO WhatsApp number |
| `whatsapp.sendWhatsAppConversion()` | Send WhatsApp conversion event |
| `whatsapp.setWhatsappBusinessUsername()` | Set business username |
| `whatsapp.setWhatsAppConversationalAutomation()` | Set ice breakers and commands |
| `whatsapp.unblockWhatsAppUsers()` | Unblock users |
| `whatsapp.unlinkWhatsAppCatalog()` | Unlink a catalog from a WhatsApp number |
| `whatsapp.uploadWhatsAppProfilePhoto()` | Upload profile picture |
| `whatsapp.verifyWhatsAppNumber()` | Verify the Meta re-verification code for a BYO WhatsApp number |

### WhatsApp Calling
| Method | Description |
|--------|-------------|
| `whatsappCalling.listWhatsAppCalls()` | List call history for an account |
| `whatsappCalling.getWhatsAppCall()` | Get a single call |
| `whatsappCalling.getWhatsAppCallEstimate()` | Estimate per-minute cost |
| `whatsappCalling.getWhatsAppCalling()` | Get calling config for a number |
| `whatsappCalling.getWhatsAppCallingConfig()` | Get calling config for an account |
| `whatsappCalling.getWhatsAppCallPermissions()` | Check call permission |
| `whatsappCalling.getWhatsAppCallRecording()` | Get a call recording |
| `whatsappCalling.updateWhatsAppCalling()` | Update calling config |
| `whatsappCalling.updateWhatsAppCallingLegacy()` | Update calling config |
| `whatsappCalling.disableWhatsAppCalling()` | Disable calling on a number |
| `whatsappCalling.disableWhatsAppCallingLegacy()` | Disable calling on a number |
| `whatsappCalling.enableWhatsAppCalling()` | Enable calling on a number |
| `whatsappCalling.enableWhatsAppCallingLegacy()` | Enable calling on a number |
| `whatsappCalling.initiateWhatsAppCall()` | Initiate outbound call |
| `whatsappCalling.startWhatsAppCallerIdVerification()` | Start caller-ID verification for a customer-brought number |
| `whatsappCalling.verifyWhatsAppCallerId()` | Confirm the caller-ID verification code |

### WhatsApp Flows
| Method | Description |
|--------|-------------|
| `whatsappFlows.listWhatsAppFlowResponses()` | List flow responses |
| `whatsappFlows.listWhatsAppFlows()` | List flows |
| `whatsappFlows.listWhatsAppFlowVersions()` | List flow versions |
| `whatsappFlows.createWhatsAppFlow()` | Create flow |
| `whatsappFlows.getWhatsAppFlow()` | Get flow |
| `whatsappFlows.getWhatsAppFlowJson()` | Get flow JSON asset |
| `whatsappFlows.getWhatsAppFlowPreview()` | Get flow preview URL |
| `whatsappFlows.getWhatsAppFlowsEncryptionKey()` | Get Flows encryption key status |
| `whatsappFlows.updateWhatsAppFlow()` | Update flow |
| `whatsappFlows.deleteWhatsAppFlow()` | Delete flow |
| `whatsappFlows.deprecateWhatsAppFlow()` | Deprecate flow |
| `whatsappFlows.publishWhatsAppFlow()` | Publish flow |
| `whatsappFlows.sendWhatsAppFlowMessage()` | Send flow message |
| `whatsappFlows.setWhatsAppFlowsEncryptionKey()` | Register a Flows encryption key |
| `whatsappFlows.uploadWhatsAppFlowJson()` | Upload flow JSON |

### WhatsApp Phone Numbers
| Method | Description |
|--------|-------------|
| `whatsappPhoneNumbers.listWhatsAppNumberCountries()` | List offerable number countries |
| `whatsappPhoneNumbers.createWhatsAppNumberKycLink()` | Create a hosted KYC link |
| `whatsappPhoneNumbers.getWhatsAppNumberInfo()` | Get number status |
| `whatsappPhoneNumbers.getWhatsAppNumberKycForm()` | Get KYC form spec |
| `whatsappPhoneNumbers.getWhatsAppNumberRemediation()` | Get declined requirements |
| `whatsappPhoneNumbers.getWhatsAppPhoneNumber()` | Get phone number |
| `whatsappPhoneNumbers.getWhatsAppPhoneNumbers()` | List phone numbers |
| `whatsappPhoneNumbers.getWhatsAppPricingAnalytics()` | Get pricing analytics |
| `whatsappPhoneNumbers.checkWhatsAppNumberAvailability()` | Check country availability |
| `whatsappPhoneNumbers.moveWhatsAppNumberToProfile()` | Move a number to another profile |
| `whatsappPhoneNumbers.purchaseWhatsAppPhoneNumber()` | Purchase phone number |
| `whatsappPhoneNumbers.releaseWhatsAppPhoneNumber()` | Release phone number |
| `whatsappPhoneNumbers.remediateWhatsAppNumber()` | Resubmit a declined number |
| `whatsappPhoneNumbers.searchAvailableWhatsAppNumbers()` | Search available numbers |
| `whatsappPhoneNumbers.submitWhatsAppNumberKyc()` | Submit KYC |
| `whatsappPhoneNumbers.uploadWhatsAppNumberKycDocument()` | Upload a KYC document |
| `whatsappPhoneNumbers.validateWhatsAppNumberKycAddress()` | Pre-validate KYC address |

### WhatsApp Sandbox
| Method | Description |
|--------|-------------|
| `whatsappSandbox.listWhatsAppSandboxSessions()` | List your sandbox sessions |
| `whatsappSandbox.createWhatsAppSandboxSession()` | Start a sandbox activation |
| `whatsappSandbox.deleteWhatsAppSandboxSession()` | Revoke a sandbox session |

### WhatsApp Templates
| Method | Description |
|--------|-------------|
| `whatsappTemplates.getWhatsAppLibraryTemplate()` | Look up a library template |

### Workflows
| Method | Description |
|--------|-------------|
| `workflows.listWorkflowExecutionEvents()` | Get an execution's timeline |
| `workflows.listWorkflowExecutions()` | List workflow runs |
| `workflows.listWorkflows()` | List workflows |
| `workflows.listWorkflowVersions()` | List a workflow's version history |
| `workflows.createWorkflow()` | Create workflow |
| `workflows.getWorkflow()` | Get workflow with graph |
| `workflows.getWorkflowVersion()` | Get a specific workflow version |
| `workflows.updateWorkflow()` | Update workflow |
| `workflows.deleteWorkflow()` | Delete workflow |
| `workflows.activateWorkflow()` | Activate workflow |
| `workflows.duplicateWorkflow()` | Duplicate a workflow |
| `workflows.pauseWorkflow()` | Pause workflow |
| `workflows.restoreWorkflowVersion()` | Restore a workflow version |
| `workflows.takeOverWorkflow()` | Take over a workflow |
| `workflows.triggerApiCallWorkflow()` | Start an API-triggered workflow |
| `workflows.triggerWorkflow()` | Manually start a workflow run |

### Workspaces
| Method | Description |
|--------|-------------|
| `workspaces.listWorkspaces()` | List workspaces |
| `workspaces.createWorkspace()` | Create workspace |
| `workspaces.createWorkspaceApiKey()` | Create workspace key |
| `workspaces.getWorkspace()` | Get workspace |
| `workspaces.updateWorkspace()` | Rename workspace |
| `workspaces.deleteWorkspace()` | Delete workspace |

### Invites
| Method | Description |
|--------|-------------|
| `invites.createInviteToken()` | Create invite token |

## Requirements

- Node.js 18+
- [Zernio API key](https://zernio.com) (free tier available)

## Links

- [Documentation](https://docs.zernio.com)
- [Dashboard](https://zernio.com/dashboard)
- [Changelog](https://docs.zernio.com/changelog)

## License

Apache-2.0
