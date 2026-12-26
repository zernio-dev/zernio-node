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

Set `ZERNIO_API_KEY` in your environment. Save each TypeScript example as a separate `.mts` file and run it with `npx tsx example.mts`. This example saves a draft for a connected X account. The v2 client returns each response body directly.

```typescript
import Zernio from '@zernio/node';

const zernio = new Zernio();
const page = await zernio.v2.accounts.listAccounts({
  query: { platform: 'twitter', status: 'connected', excludeHidden: true },
});
const account = page.data.find(a => !a.needsReconnection && a.platformStatus === 'active');
if (!account) throw new Error('Connect an X account first');

const post = await zernio.v2.posts.createPost({
  body: {
    content: 'Hello from Zernio!',
    platforms: [{ platform: 'twitter', accountId: account.id }],
    isDraft: true,
  },
});
console.log(post.id, post.status);
```

To schedule, replace `isDraft` with `scheduledFor` set to a future ISO timestamp. For immediate publishing, replace `isDraft: true` with `publishNow: true` and check the job with `await zernio.v2.waitForJob("job_post_" + post.id)`.

### Send a conversion

Use [createTrackingEvents](https://github.com/zernio-dev/zernio-node/blob/main/examples/send-conversion.ts) with a profile ID and an API key with ads access. Each event needs `eventName`, `eventTime` in Unix seconds, a stable `eventId` and `user`. Reuse the browser event ID for the same conversion. The older `zernio.track()` helper still uses API v1.

## API v2

See the [v2 operations](https://zernio.com/openapi-v2.json) for request fields and response schemas.

The same client and API key reach v2 under `zernio.v2`, at `https://api.zernio.com/v2`. Namespaces follow the v2 tags and method names follow the v2 operation IDs.

Set `VIDEO_URL` to a publicly accessible video URL before running this example.

```typescript
import Zernio, { ZernioV2Error, ZernioV2JobError } from '@zernio/node';

const zernio = new Zernio({ v2: { timeout: 60_000, maxRetries: 3 } });

const page = await zernio.v2.posts.listPosts({ query: { limit: 20 } });

for await (const post of zernio.v2.posts.listPostsAll({ query: { status: 'scheduled' } })) {
  console.log(post.id);
}

try {
  const url = process.env.VIDEO_URL;
  if (!url) throw new Error('Set VIDEO_URL');
  const job = await zernio.v2.media.createMediaPreparation({
    body: { url, target: 'instagram' },
  });
  const finished = await zernio.v2.waitForJob(job, { timeoutMs: 120_000 });
  console.log(finished.result);
} catch (error) {
  if (error instanceof ZernioV2JobError) console.log(error.reason, error.job);
  else if (error instanceof ZernioV2Error) console.log(error.status, error.code, error.param, error.requestId);
  else throw error;
}
```

- v2 methods resolve with the response body and throw a `ZernioV2Error` (`status`, `code`, `type`, `message`, `param`, `issues`, `accepted`, `details`, `retryable`, `requestId`, `docUrl`).
- Operations that require an `Idempotency-Key` get a random one when you pass none (`idempotencyKey` or the header), and every retry of that call reuses it.
- Retries: up to `maxRetries` (3) for GETs and operations that require an `Idempotency-Key` (the API ignores a key sent to any other operation, so it does not make that call replayable) when the error is `retryable` (a 5xx without the v2 error body, such as a gateway 502 or 504, counts as retryable, except 501), a 429 or a 503, or the network failed, honouring `Retry-After`, else exponential backoff with jitter.
- Other writes are sent again only when a Zernio rate limit refused them before any work (a 429 with `details.scope`) or the connection was refused; a 5xx, a platform 429, a timeout or a lost response is thrown without a retry.
- Read-only POSTs without an idempotency key, such as the platform queries under `metrics`, are not replayed after a timeout or a lost response either.
- `timeout` (60 s by default, `0` disables it) applies to each attempt; a per-call `timeout` or `signal` is also accepted.
- Every list paged with a cursor has an `...All` method that yields each item across pages.
- `waitForJob(jobOrId, { timeoutMs, intervalMs })` polls `GET /jobs/{jobId}` until the job succeeds and throws a `ZernioV2JobError` when it fails or the wait runs out.
- v2 types are exported under the `V2` namespace: `import type { V2 } from '@zernio/node'`.

### Retries, deadlines and observing calls

Every v2 method also takes these call options, and `deadline` and `onAttempt` can be set for the whole client under `v2`:

```typescript
import Zernio from '@zernio/node';

const zernio = new Zernio();
const page = await zernio.v2.posts.listPosts({
  query: { limit: 20 },
  deadline: 5_000,
  maxRetries: 2,
  onAttempt: (event) => console.info(event),
  onResponse: ({ status, requestId }) => console.info({ status, requestId }),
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

These tables cover the legacy v1 client. See the [v1 examples and configuration](https://github.com/zernio-dev/zernio-node/blob/f4d38fd1cbfcd364b3123c31df73d7aeb3bebed7/README.md#quick-start) for existing integrations. For new code, use [API v2](https://docs.zernio.com/sdks/node).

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
| `connect.facebook.listFacebookPages()` | List Facebook pages |
| `connect.listGoogleAnalyticsProperties()` | List Google Analytics properties for a pending connect |
| `connect.listGoogleBusinessCategories()` | List Google Business Profile categories |
| `connect.googleBusiness.listGoogleBusinessLocations()` | List Google Business Profile locations |
| `connect.listGoogleSearchConsoleSites()` | List Search Console sites for a pending connect |
| `connect.listInstagramPages()` | List Pages with a linked Instagram account |
| `connect.linkedin.listLinkedInOrganizations()` | List LinkedIn orgs |
| `connect.listOAuthApps()` | List your OAuth apps |
| `connect.listOrgConnections()` | List organization connections |
| `connect.listOrgConnectionUsers()` | List an organization's users |
| `connect.pinterest.listPinterestBoardsForSelection()` | List Pinterest boards |
| `connect.listSlackChannels()` | List Slack channels for the channel picker |
| `connect.snapchat.listSnapchatProfiles()` | List Snapchat profiles |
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
| `connect.telegram.getTelegramConnectStatus()` | Generate Telegram code |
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
| `connect.telegram.completeTelegramConnect()` | Check Telegram status |
| `connect.completeWhatsAppPhoneSelection()` | Complete number selection |
| `connect.configureTikTokAdsBrandIdentity()` | Set TikTok brand identity |
| `connect.connectAdRollAdsCredentials()` | Connect AdRoll conversions |
| `connect.connectAds()` | Connect ads for a platform |
| `connect.connectAppLovinAdsCredentials()` | Connect an AppLovin account (not available yet) |
| `connect.connectAttentiveCredentials()` | Connect an Attentive company |
| `connect.connectAwinCredentials()` | Connect an Awin advertiser |
| `connect.bluesky.connectBlueskyCredentials()` | Connect Bluesky account |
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
| `connect.telegram.initiateTelegramConnect()` | Connect Telegram directly |
| `connect.resyncPageWebhookSubscription()` | Re-subscribe an account to Zernio's webhooks |
| `connect.searchGoogleBusinessLocations()` | Search existing Google listings |
| `connect.selectCampaignManagerProfile()` | Connect the chosen Campaign Manager 360 profile |
| `connect.facebook.selectFacebookPage()` | Select Facebook page |
| `connect.selectGoogleAnalyticsProperty()` | Connect the chosen Google Analytics property |
| `connect.googleBusiness.selectGoogleBusinessLocation()` | Select Google Business Profile location |
| `connect.selectGoogleSearchConsoleSite()` | Connect the chosen Search Console site |
| `connect.selectInstagramAccount()` | Select the Page whose Instagram account to connect |
| `connect.linkedin.selectLinkedInOrganization()` | Select LinkedIn org |
| `connect.pinterest.selectPinterestBoard()` | Select Pinterest board |
| `connect.snapchat.selectSnapchatProfile()` | Select Snapchat profile |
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
| `accountsettings.listFacebookAlbums()` | List a Facebook Page's photo albums |
| `accountsettings.listFacebookBlockedUsers()` | List the people blocked on a Facebook Page |
| `accountsettings.getFacebookPageImages()` | Get a Facebook Page's profile picture and cover |
| `accountsettings.getFacebookPageInfo()` | Get a Facebook Page's public info |
| `accountsettings.getInstagramIceBreakers()` | Get IG ice breakers |
| `accountsettings.getMessengerGetStarted()` | Get FB Get Started button |
| `accountsettings.getMessengerGreeting()` | Get FB greeting text |
| `accountsettings.getMessengerIceBreakers()` | Get FB ice breakers |
| `accountsettings.getMessengerMenu()` | Get persistent menu |
| `accountsettings.getTelegramCommands()` | Get TG bot commands |
| `accountsettings.getWechatServerConfig()` | Get WeChat server config |
| `accountsettings.updateFacebookPageImages()` | Set a Facebook Page's profile picture or cover |
| `accountsettings.updateFacebookPageInfo()` | Update a Facebook Page's public info |
| `accountsettings.deleteInstagramIceBreakers()` | Delete IG ice breakers |
| `accountsettings.deleteMessengerGetStarted()` | Delete FB Get Started button |
| `accountsettings.deleteMessengerGreeting()` | Delete FB greeting text |
| `accountsettings.deleteMessengerIceBreakers()` | Delete FB ice breakers |
| `accountsettings.deleteMessengerMenu()` | Delete persistent menu |
| `accountsettings.deleteTelegramCommands()` | Delete TG bot commands |
| `accountsettings.blockFacebookUser()` | Block a person on a Facebook Page |
| `accountsettings.setInstagramIceBreakers()` | Set IG ice breakers |
| `accountsettings.setMessengerGetStarted()` | Set FB Get Started button |
| `accountsettings.setMessengerGreeting()` | Set FB greeting text |
| `accountsettings.setMessengerIceBreakers()` | Set FB ice breakers |
| `accountsettings.setMessengerMenu()` | Set persistent menu |
| `accountsettings.setTelegramCommands()` | Set TG bot commands |
| `accountsettings.unblockFacebookUser()` | Unblock a person on a Facebook Page |

### Ad Accounts
| Method | Description |
|--------|-------------|
| `adaccounts.listAccountCallAssets()` | List account call assets |
| `adaccounts.listAccountCallouts()` | List account callouts |
| `adaccounts.listAccountSitelinks()` | List account sitelinks |
| `adaccounts.listAccountStructuredSnippets()` | List account snippets |
| `adaccounts.listAdAccounts()` | List ad accounts |
| `adaccounts.listAdAccountUserInvitationApprovals()` | List invitations awaiting multi-party approval |
| `adaccounts.listAdAccountUserInvitations()` | List user access invitations |
| `adaccounts.listAdAccountUsers()` | Ad account users |
| `adaccounts.listAdLabels()` | List ad labels |
| `adaccounts.listAdNegativeKeywordLists()` | List negative keyword lists |
| `adaccounts.listAdsBusinessCenters()` | List TikTok Business Centers |
| `adaccounts.listAdsInstagramAccounts()` | List Instagram ad identities |
| `adaccounts.listAdsInstagramPosts()` | List Instagram posts to boost |
| `adaccounts.listAdStudies()` | A/B tests and lift studies |
| `adaccounts.listAdvertisableApplications()` | List advertisable apps |
| `adaccounts.listCustomConversions()` | List custom conversions |
| `adaccounts.listHighDemandPeriods()` | List high-demand periods |
| `adaccounts.listManagedAdReviews()` | List the Zernio check of ads |
| `adaccounts.listMetaBusinesses()` | Businesses list |
| `adaccounts.listMetaBusinessUsers()` | Business users |
| `adaccounts.listPageUsers()` | Page users of a business |
| `adaccounts.listTikTokAdPixels()` | List TikTok ad pixels |
| `adaccounts.listValueRuleSets()` | List value rule sets |
| `adaccounts.createAdAccount()` | Create ad account |
| `adaccounts.createAdLabel()` | Create a Google Ads label |
| `adaccounts.createAdNegativeKeywordList()` | Create a negative keyword list |
| `adaccounts.createCustomConversion()` | Create custom conversion |
| `adaccounts.createHighDemandPeriod()` | Schedule a budget increase |
| `adaccounts.createManagedAdAccountPagePortfolio()` | Create a business portfolio for the Page |
| `adaccounts.createManagedAdsDocumentUpload()` | Get an upload link for a verification document |
| `adaccounts.createManagedAdsEnrollment()` | Apply for ad accounts by Zernio |
| `adaccounts.createValueRuleSet()` | Create a value rule set |
| `adaccounts.createZernioManagedAdAccount()` | Open an ad account by Zernio |
| `adaccounts.getAdAccountBilling()` | Get ad account billing |
| `adaccounts.getAdAccountFinance()` | Ad account finances |
| `adaccounts.getAdAccountHealth()` | Check an ad account before creating ads |
| `adaccounts.getAdAccountHierarchy()` | Get manager account hierarchy |
| `adaccounts.getAdAccountLiveEntities()` | Read an ad account's campaigns and ad sets live |
| `adaccounts.getAdBudget()` | Get the ad budget of ad accounts by Zernio |
| `adaccounts.getAdComments()` | List comments on an ad |
| `adaccounts.getAdNegativeKeywordList()` | Get a negative keyword list |
| `adaccounts.getAdsActivityLog()` | Ad account change / audit log |
| `adaccounts.getAdSpendStatement()` | Get the ad spend statement |
| `adaccounts.getDsaDefaults()` | Get ad account DSA defaults |
| `adaccounts.getDsaRecommendations()` | Get DSA recommendations |
| `adaccounts.getIosFourteenCampaignLimits()` | Get iOS 14 campaign limits |
| `adaccounts.getManagedAdAccountPage()` | Get the Page step of a Meta ad account by Zernio |
| `adaccounts.getManagedAdsCapabilities()` | What ad accounts by Zernio cannot run |
| `adaccounts.getManagedAdsEnrollment()` | Get the application for ad accounts by Zernio |
| `adaccounts.getManagedAppAuthorization()` | Check a Meta app's authorization of an ad account by Zernio |
| `adaccounts.getManagedMerchantCenter()` | Get the Merchant Center of a Google ad account by Zernio |
| `adaccounts.getValueRuleSet()` | Read a value rule set |
| `adaccounts.updateAccountCallAssets()` | Update account call assets |
| `adaccounts.updateAccountCallouts()` | Update account callouts |
| `adaccounts.updateAccountSitelinks()` | Update account sitelinks |
| `adaccounts.updateAccountStructuredSnippets()` | Update account snippets |
| `adaccounts.updateAdAccount()` | Update ad account settings |
| `adaccounts.updateAdAccountManagerLink()` | Accept, decline, cancel or end a manager link |
| `adaccounts.updateAdLabel()` | Update a Google Ads label |
| `adaccounts.updateAdNegativeKeywordList()` | Rename a negative keyword list |
| `adaccounts.updateManagedAdsEnrollment()` | Add verification details to the application |
| `adaccounts.updateValueRuleSet()` | Replace a value rule set |
| `adaccounts.deleteAdComment()` | Delete an ad comment |
| `adaccounts.deleteAdNegativeKeywordList()` | Delete a negative keyword list |
| `adaccounts.deleteValueRuleSet()` | Delete a value rule set |
| `adaccounts.addAccountCallAssets()` | Add account call assets |
| `adaccounts.addAccountCallouts()` | Add account callouts |
| `adaccounts.addAccountSitelinks()` | Add account sitelinks |
| `adaccounts.addAccountStructuredSnippets()` | Add account snippets |
| `adaccounts.answerManagedAdsInfoRequest()` | Answer the review's request for a detail |
| `adaccounts.askManagedAdsOwner()` | Ask an owner to finish the application |
| `adaccounts.assignAdAccountUser()` | Assign a user to an ad account |
| `adaccounts.assignPageUser()` | Assign a user to a Page |
| `adaccounts.attachAdLabel()` | Attach a Google Ads label |
| `adaccounts.changeManagedAdsContactEmail()` | Deprecated; update a pending application's contact email without sending a code |
| `adaccounts.checkManagedAdAccountPage()` | Re-check the Page step now |
| `adaccounts.checkManagedMerchantCenter()` | Check the Merchant Center website now |
| `adaccounts.closeManagedAdAccount()` | Close an ad account by Zernio |
| `adaccounts.connectManagedAdAccountConversions()` | Connect conversion tracking to an ad account by Zernio |
| `adaccounts.connectManagedAdAccountPage()` | Connect a Page to a Meta ad account by Zernio |
| `adaccounts.detachAdLabel()` | Detach a Google Ads label |
| `adaccounts.disputeManagedAdReview()` | Ask a person to review an ad |
| `adaccounts.editAdNegativeKeywordListKeywords()` | Add or remove negative list keywords |
| `adaccounts.hideAdComment()` | Hide or unhide an ad comment |
| `adaccounts.inviteAdAccountToManager()` | Invite a client account to a manager |
| `adaccounts.inviteAdAccountUser()` | Invite a user to an ad account by email |
| `adaccounts.keepManagedAdAccount()` | Keep an unused ad account by Zernio |
| `adaccounts.pauseManagedAdAccount()` | Pause an ad account by Zernio |
| `adaccounts.prefillManagedAdsEnrollment()` | Look up the business in a public registry |
| `adaccounts.recheckManagedAdReview()` | Ask for a recheck of a paused ad |
| `adaccounts.removeAccountCallAsset()` | Remove account call asset |
| `adaccounts.removeAccountCallout()` | Remove account callout |
| `adaccounts.removeAccountSitelink()` | Remove account sitelink |
| `adaccounts.removeAccountStructuredSnippet()` | Remove account snippet |
| `adaccounts.removeAdAccountUser()` | Remove a user from an ad account |
| `adaccounts.removeAdLabel()` | Remove a Google Ads label |
| `adaccounts.removePageUser()` | Remove a user from a Page |
| `adaccounts.replaceAdNegativeKeywordListKeywords()` | Replace negative list keywords |
| `adaccounts.replyToAdComment()` | Reply to an ad comment |
| `adaccounts.resendManagedAdsVerification()` | Deprecated no-op; email verification codes are no longer sent |
| `adaccounts.resumeManagedAdAccount()` | Resume an ad account by Zernio |
| `adaccounts.revokeAdAccountUserInvitation()` | Revoke a user access invitation |
| `adaccounts.setManagedAdAccountMonthlyCap()` | Set the monthly cap of an ad account by Zernio |
| `adaccounts.setUpAdAccountBilling()` | Set up ad account billing (monthly invoicing) |
| `adaccounts.startManagedMerchantCenter()` | Set up Merchant Center for a Google ad account by Zernio |
| `adaccounts.stopManagedAdAccountSpend()` | Stop all ad spend on an ad account by Zernio |
| `adaccounts.verifyManagedAdsContactEmail()` | Deprecated no-op; email verification codes are no longer required |
| `adaccounts.withdrawAdAccountUserInvitationApproval()` | Withdraw an invitation awaiting multi-party approval |

### Ad Audiences
| Method | Description |
|--------|-------------|
| `adaudiences.listAdAudiences()` | List custom audiences |
| `adaudiences.listMetaSavedAudiences()` | List Meta saved audiences |
| `adaudiences.createAdAudience()` | Create custom audience |
| `adaudiences.getAdAudience()` | Get audience details |
| `adaudiences.getMetaSavedAudience()` | Read a Meta saved audience |
| `adaudiences.updateAdAudience()` | Update an audience |
| `adaudiences.deleteAdAudience()` | Delete custom audience |
| `adaudiences.addUsersToAdAudience()` | Add users to audience |
| `adaudiences.removeUsersFromAdAudience()` | Remove users from audience |
| `adaudiences.replaceAdAudienceCompanies()` | Replace audience companies |

### Ad Campaign Results
| Method | Description |
|--------|-------------|
| `adcampaignresults.listCampaignResultConversionActions()` | List Google conversion actions for formulas |
| `adcampaignresults.listCampaignResultMetrics()` | List your result metrics |
| `adcampaignresults.listCampaignResults()` | List your results per campaign |
| `adcampaignresults.getCampaignResultEvents()` | List the events that count as campaign results |
| `adcampaignresults.getCampaignResultProfit()` | Get your profit setting |
| `adcampaignresults.getCampaignResultsTotals()` | Get your results totals |
| `adcampaignresults.getCampaignResultsUpload()` | Check a results upload |
| `adcampaignresults.getTagNewAds()` | Get the Tag new ads setting |
| `adcampaignresults.deleteCampaignResultMetric()` | Delete a formula |
| `adcampaignresults.setCampaignResultEvents()` | Choose the events that count as campaign results |
| `adcampaignresults.setCampaignResultMetric()` | Name a result metric or define a formula |
| `adcampaignresults.setCampaignResultProfit()` | Set your margin and cost per order |
| `adcampaignresults.setTagNewAds()` | Turn Tag new ads on or off |
| `adcampaignresults.uploadCampaignResults()` | Upload your results per campaign |

### Ad Campaigns
| Method | Description |
|--------|-------------|
| `adcampaigns.listAdCampaigns()` | List campaigns |
| `adcampaigns.listAdGroupAssets()` | List ad-group assets |
| `adcampaigns.listAdKeywords()` | List Search keywords |
| `adcampaigns.listAds()` | List ads |
| `adcampaigns.listAdsAlerts()` | List ads that need attention |
| `adcampaigns.listAdsByPerformance()` | Rank ads by performance |
| `adcampaigns.listAdSets()` | List ad sets |
| `adcampaigns.listBidStrategies()` | List portfolio bid strategies |
| `adcampaigns.listCampaignAssets()` | List campaign assets |
| `adcampaigns.listCampaignNegativeKeywordLists()` | List campaign negative lists |
| `adcampaigns.listCampaignNegativeKeywords()` | List campaign-level negative keywords |
| `adcampaigns.listGoogleAssetGroups()` | List Performance Max asset groups |
| `adcampaigns.listGoogleRecommendations()` | List Google Ads recommendations |
| `adcampaigns.listSharedBudgets()` | List shared budgets |
| `adcampaigns.listTikTokSmartPlusReviews()` | Review status of every TikTok Smart+ ad of an advertiser |
| `adcampaigns.bulkUpdateAdCampaignStatus()` | Pause or resume many campaigns |
| `adcampaigns.createAdCampaign()` | Create a standalone campaign |
| `adcampaigns.createAdSet()` | Create a standalone ad group |
| `adcampaigns.createBidStrategy()` | Create portfolio bid strategy |
| `adcampaigns.createGoogleAssetGroup()` | Create a Performance Max asset group |
| `adcampaigns.createSharedBudget()` | Create a shared budget |
| `adcampaigns.createStandaloneAd()` | Create standalone ad |
| `adcampaigns.getAd()` | Get ad details |
| `adcampaigns.getAdCampaignDetails()` | Get live campaign details |
| `adcampaigns.getAdReview()` | Read the platform's review verdict for an ad |
| `adcampaigns.getAdSetDetails()` | Get live ad-set details |
| `adcampaigns.getAdSetTargeting()` | Read an ad group's targeting and schedule |
| `adcampaigns.getAdsTimeline()` | Get daily account metrics |
| `adcampaigns.getAdTree()` | Get campaign tree |
| `adcampaigns.getCampaignAdSchedule()` | Read a campaign's ad schedule (dayparting) |
| `adcampaigns.getCampaignBidding()` | Read a campaign's current bidding |
| `adcampaigns.getCampaignConversionGoals()` | Get campaign conversion goals |
| `adcampaigns.getCampaignTargeting()` | Read a Google campaign's device, location, excluded location, language, and user list targeting |
| `adcampaigns.getGoogleAssetGroup()` | Get a Performance Max asset group |
| `adcampaigns.getTikTokSmartPlusAdReview()` | Review status of each creative in a TikTok Smart+ ad |
| `adcampaigns.updateAd()` | Update ad |
| `adcampaigns.updateAdCampaign()` | Update a campaign |
| `adcampaigns.updateAdCampaignStatus()` | Pause or resume a campaign |
| `adcampaigns.updateAdGroupAssets()` | Update ad-group assets |
| `adcampaigns.updateAdKeyword()` | Update a Search keyword |
| `adcampaigns.updateAdSet()` | Update an ad set |
| `adcampaigns.updateAdSetStatus()` | Pause or resume a single ad set |
| `adcampaigns.updateAdStatus()` | Pause or resume a single ad |
| `adcampaigns.updateBidStrategy()` | Update portfolio bid strategy |
| `adcampaigns.updateCampaignAdSchedule()` | Replace a campaign's ad schedule (dayparting) |
| `adcampaigns.updateCampaignAssets()` | Update campaign assets |
| `adcampaigns.updateCampaignConversionGoals()` | Update campaign conversion goals |
| `adcampaigns.updateCampaignTargeting()` | Edit a Google campaign's device, location, excluded location, language, user list, or audience mode targeting |
| `adcampaigns.updateGoogleAssetGroup()` | Update a Performance Max asset group |
| `adcampaigns.deleteAd()` | Cancel an ad |
| `adcampaigns.deleteAdCampaign()` | Delete a campaign |
| `adcampaigns.deleteAdSet()` | Delete an ad set |
| `adcampaigns.addAdKeywords()` | Add Search ad-group keywords |
| `adcampaigns.applyGoogleRecommendations()` | Apply Google Ads recommendations |
| `adcampaigns.attachAdGroupAssets()` | Attach ad-group assets |
| `adcampaigns.attachCampaignAssets()` | Attach campaign assets |
| `adcampaigns.boostPost()` | Boost post as ad |
| `adcampaigns.dismissAdsAlert()` | Dismiss an ads alert |
| `adcampaigns.dismissGoogleRecommendations()` | Dismiss Google Ads recommendations |
| `adcampaigns.duplicateAd()` | Duplicate an ad |
| `adcampaigns.duplicateAdCampaign()` | Duplicate a campaign |
| `adcampaigns.duplicateAdSet()` | Duplicate an ad set |
| `adcampaigns.editCampaignNegativeKeywordLists()` | Attach or detach campaign negative lists |
| `adcampaigns.editCampaignNegativeKeywords()` | Add or remove campaign-level negative keywords |
| `adcampaigns.editGoogleAssetGroupAssets()` | Link or unlink asset group assets |
| `adcampaigns.removeAdGroupAssets()` | Remove ad-group assets |
| `adcampaigns.removeAdKeyword()` | Remove a Search keyword |
| `adcampaigns.removeCampaignAssets()` | Remove campaign assets |
| `adcampaigns.removeGoogleAssetGroup()` | Remove a Performance Max asset group |
| `adcampaigns.replaceCampaignNegativeKeywordLists()` | Replace campaign negative lists |
| `adcampaigns.replaceCampaignNegativeKeywords()` | Replace campaign-level negative keywords |
| `adcampaigns.replaceGoogleListingGroupFilters()` | Replace an asset group's listing-group tree |

### Ad Changes
| Method | Description |
|--------|-------------|
| `adchanges.listAdChanges()` | List staged ad changes |
| `adchanges.getAdChange()` | Get a staged ad change |
| `adchanges.updateAdChange()` | Edit or refresh a staged ad change |
| `adchanges.confirmAdChange()` | Confirm a staged ad change |
| `adchanges.discardAdChange()` | Discard a staged ad change |
| `adchanges.restageAdChange()` | Stage a failed ad change again |

### Ad Creatives
| Method | Description |
|--------|-------------|
| `adcreatives.listAdCreatives()` | Creative library |
| `adcreatives.listAdImages()` | Ad image library |
| `adcreatives.listAdsTikTokIdentities()` | List TikTok ad identities |
| `adcreatives.listAdVideos()` | Ad video library |
| `adcreatives.listPartnershipAdContent()` | List partnership ad content |
| `adcreatives.listPartnershipAdPermissions()` | List partnership permissions |
| `adcreatives.listPartnershipBoostAccess()` | List brands allowed to boost a post |
| `adcreatives.listPartnershipCreatorPosts()` | List creator posts |
| `adcreatives.createAdCreative()` | Create a standalone creative |
| `adcreatives.createPartnershipAdCode()` | Create a partnership ad code |
| `adcreatives.getAdCreative()` | Creative details |
| `adcreatives.getAdMedia()` | Direct video and image URLs for an ad |
| `adcreatives.getAdPreviews()` | Render previews of an existing ad |
| `adcreatives.getAdVideoStatus()` | Get ad video processing status |
| `adcreatives.updateAdCreative()` | Rename a creative |
| `adcreatives.deleteAdCreative()` | Delete a creative |
| `adcreatives.deleteAdVideo()` | Delete an ad video |
| `adcreatives.deletePartnershipAdCode()` | Delete a partnership ad code |
| `adcreatives.approvePartnershipCreator()` | Approve a creator |
| `adcreatives.checkPartnershipApprovedCreators()` | Check approved creators |
| `adcreatives.generateAdPreviews()` | Render pre-create ad previews |
| `adcreatives.removePartnershipApprovedCreator()` | Remove an approved creator |
| `adcreatives.setPartnershipAdPermission()` | Set partnership permission |
| `adcreatives.setPartnershipBoostAccess()` | Allow or stop a brand boosting a post |
| `adcreatives.uploadAdImage()` | Upload an ad image from base64 |
| `adcreatives.uploadAdVideo()` | Upload an ad video |

### Ad Insights
| Method | Description |
|--------|-------------|
| `adinsights.listLocalServicesLeadConversations()` | List lead conversations |
| `adinsights.listLocalServicesLeads()` | Google Local Services Ads leads |
| `adinsights.createAdInsightsReport()` | Submit async insights report |
| `adinsights.getAdAnalytics()` | Get ad analytics |
| `adinsights.getAdInsightsReport()` | Poll an async insights report run |
| `adinsights.getAdsSearchTerms()` | Search terms report |
| `adinsights.getCampaignAnalytics()` | Get campaign analytics |
| `adinsights.getTikTokSmartPlusMaterialReport()` | Per-creative performance inside TikTok Smart+ ads |
| `adinsights.generateKeywordHistoricalMetrics()` | Get historical keyword metrics |
| `adinsights.generateKeywordIdeas()` | Generate keyword ideas |
| `adinsights.queryAdInsights()` | Flexible live insights query |

### Ad Library
| Method | Description |
|--------|-------------|
| `adlibrary.searchAdLibrary()` | Search the public Ad Library |

### Ad Rules
| Method | Description |
|--------|-------------|
| `adrules.listAdAccountRuleAlerts()` | List an ad account's open alerts |
| `adrules.listAdRuleActivity()` | List every change ad rules made |
| `adrules.listAdRuleAlerts()` | List a rule's alerts |
| `adrules.listAdRuleRuns()` | List an ad rule's runs |
| `adrules.listAdRules()` | List ad rules |
| `adrules.listAdRuleTemplates()` | List ready-made ad rules |
| `adrules.createAdRule()` | Create an ad rule |
| `adrules.getAdRule()` | Get an ad rule |
| `adrules.getAdRuleHourlyWindows()` | Check whether an ad account has hourly windows |
| `adrules.updateAdRule()` | Update an ad rule |
| `adrules.deleteAdRule()` | Delete an ad rule |
| `adrules.previewAdRule()` | Preview an ad rule |
| `adrules.undoAdRuleActivity()` | Undo a change an ad rule made |

### Ad Targeting
| Method | Description |
|--------|-------------|
| `adtargeting.getLinkedInBidPricing()` | Suggested bid and budget bounds |
| `adtargeting.getLinkedInSupplyForecast()` | Forecast ad delivery |
| `adtargeting.browseAdTargeting()` | Browse targeting categories |
| `adtargeting.estimateAdReach()` | Estimate audience reach |
| `adtargeting.searchAdInterests()` | Search targeting interests |
| `adtargeting.searchAdTargeting()` | Search targeting options |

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
| `brandedcalling.listBrandedCallingCallReasons()` | List pre-approved call reasons |
| `brandedcalling.listBrandedCallingEnterprises()` | List registered businesses |
| `brandedcalling.listBrandedCallingIdentities()` | List caller identities |
| `brandedcalling.listBrandedCallingIdentityNumbers()` | List the numbers on a caller identity |
| `brandedcalling.createBrandedCallingEnterprise()` | Register a business for Branded Calling |
| `brandedcalling.createBrandedCallingIdentity()` | Create a caller identity |
| `brandedcalling.getBrandedCallingEnterprise()` | Get a registered business |
| `brandedcalling.getBrandedCallingIdentity()` | Get a caller identity |
| `brandedcalling.updateBrandedCallingIdentity()` | Edit or resubmit a caller identity |
| `brandedcalling.deleteBrandedCallingEnterprise()` | Delete a registered business |
| `brandedcalling.deleteBrandedCallingIdentity()` | Delete a caller identity |
| `brandedcalling.attachBrandedCallingNumbers()` | Attach numbers to a verified identity |
| `brandedcalling.confirmBrandedCallingAuthorizerEmail()` | Confirm the authorizer's code |
| `brandedcalling.detachBrandedCallingNumbers()` | Detach numbers from an identity |
| `brandedcalling.preflightBrandedCallingIdentity()` | Dry-run a caller identity before creating it |
| `brandedcalling.resendBrandedCallingAuthorizerCode()` | Resend the authorizer's code |
| `brandedcalling.shareBrandedCallingIdentityForm()` | Create a caller identity share link |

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
| `businessagent.listBusinessAgentAllowlist()` | List allowlisted consumers |
| `businessagent.listBusinessAgentConnectors()` | List connectors |
| `businessagent.listBusinessAgentConnectorTools()` | List connector tools |
| `businessagent.listBusinessAgentFaqs()` | List FAQs |
| `businessagent.listBusinessAgentFiles()` | List knowledge files |
| `businessagent.listBusinessAgentSettings()` | List agent settings |
| `businessagent.listBusinessAgentSkills()` | List skills |
| `businessagent.listBusinessAgentUiSkills()` | List UI skills |
| `businessagent.listBusinessAgentWebsites()` | List crawled websites |
| `businessagent.createBusinessAgentConnector()` | Create a connector |
| `businessagent.createBusinessAgentConnectorTool()` | Create a connector tool |
| `businessagent.createBusinessAgentFaq()` | Create a FAQ |
| `businessagent.createBusinessAgentSkill()` | Create a skill |
| `businessagent.createBusinessAgentUiSkill()` | Create a UI skill |
| `businessagent.getBusinessAgentBudget()` | Get usage budgets |
| `businessagent.getBusinessAgentBusinessInformation()` | Get business information |
| `businessagent.getBusinessAgentConnector()` | Get a connector |
| `businessagent.getBusinessAgentConnectorLogs()` | Get connector failure logs |
| `businessagent.getBusinessAgentConnectorTool()` | Get a connector tool |
| `businessagent.getBusinessAgentEvent()` | Get a business event status |
| `businessagent.getBusinessAgentFaq()` | Get a FAQ |
| `businessagent.getBusinessAgentFile()` | Get a knowledge file |
| `businessagent.getBusinessAgentSkill()` | Get a skill |
| `businessagent.getBusinessAgentStatus()` | Get agent setup status |
| `businessagent.getBusinessAgentUiSkill()` | Get a UI skill |
| `businessagent.getBusinessAgentWebsite()` | Get a crawled website |
| `businessagent.updateBusinessAgentConnector()` | Update a connector |
| `businessagent.updateBusinessAgentConnectorTool()` | Update a connector tool |
| `businessagent.updateBusinessAgentFaq()` | Update a FAQ |
| `businessagent.updateBusinessAgentSettings()` | Update agent settings |
| `businessagent.updateBusinessAgentSkill()` | Update a skill |
| `businessagent.updateBusinessAgentUiSkill()` | Update a UI skill |
| `businessagent.updateBusinessAgentWebsite()` | Update a crawled website |
| `businessagent.deleteBusinessAgentConnector()` | Delete a connector |
| `businessagent.deleteBusinessAgentConnectorTool()` | Delete a connector tool |
| `businessagent.deleteBusinessAgentFaq()` | Delete a FAQ |
| `businessagent.deleteBusinessAgentFile()` | Delete a knowledge file |
| `businessagent.deleteBusinessAgentSkill()` | Delete a skill |
| `businessagent.deleteBusinessAgentUiSkill()` | Delete a UI skill |
| `businessagent.deleteBusinessAgentWebsite()` | Remove a crawled website |
| `businessagent.addBusinessAgentAllowlistEntry()` | Allowlist a consumer |
| `businessagent.addBusinessAgentWebsite()` | Add a website to crawl |
| `businessagent.onboardBusinessAgent()` | Create the agent |
| `businessagent.readBusinessAgentEvals()` | Read evaluation data |
| `businessagent.refreshBusinessAgentConnectorTools()` | Refresh MCP connector tools |
| `businessagent.removeBusinessAgentAllowlistEntry()` | Remove an allowlisted consumer |
| `businessagent.replaceBusinessAgentBudget()` | Replace usage budgets |
| `businessagent.replaceBusinessAgentBusinessInformation()` | Replace business information |
| `businessagent.resetBusinessAgentBusinessInformation()` | Reset business information |
| `businessagent.runBusinessAgentConnectorTool()` | Run a connector tool once |
| `businessagent.sendBusinessAgentEvent()` | Send a business event |
| `businessagent.sendBusinessAgentTestMessage()` | Send a test message |
| `businessagent.setBusinessAgentConnectorCredentials()` | Set connector credentials |
| `businessagent.startBusinessAgentEvalRun()` | Start an evaluation run |
| `businessagent.uploadBusinessAgentFile()` | Upload a knowledge file |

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
| `commentautomations.listCommentAutomationLogs()` | List automation logs |
| `commentautomations.listCommentAutomations()` | List comment-to-DM automations |
| `commentautomations.createCommentAutomation()` | Create comment-to-DM automation |
| `commentautomations.getCommentAutomation()` | Get automation details |
| `commentautomations.getCommentLinkTracking()` | Get comment-to-DM link tracking |
| `commentautomations.updateCommentAutomation()` | Update automation settings |
| `commentautomations.updateCommentLinkTracking()` | Turn comment-to-DM link tracking on or off |
| `commentautomations.deleteCommentAutomation()` | Delete automation |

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
| `connectedapps.listConnectedApps()` | List connected apps |
| `connectedapps.revokeConnectedApp()` | Revoke connected app |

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
| `contentretention.getContentRetention()` | Get content retention mode |
| `contentretention.updateContentRetention()` | Turn zero content retention on or off |

### Conversion Audit
| Method | Description |
|--------|-------------|
| `conversionaudit.listConversionAuditMonitors()` | List watched domains |
| `conversionaudit.createConversionAuditMonitor()` | Watch a domain |
| `conversionaudit.getLatestConversionAudit()` | Get a host's latest stored conversion audit |
| `conversionaudit.getMetaConversionAudit()` | Audit a connected Meta pixel from inside Events Manager |
| `conversionaudit.deleteConversionAuditMonitor()` | Stop watching a domain |
| `conversionaudit.auditConversionTracking()` | Audit a site's ad conversion tracking |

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
| `creatorcampaigns.listCampaignDrafts()` | List campaign drafts |
| `creatorcampaigns.listCampaignLedger()` | List campaign ledger |
| `creatorcampaigns.listCampaignOrders()` | List campaign orders |
| `creatorcampaigns.listCampaignParticipants()` | List campaign participants |
| `creatorcampaigns.listCampaignPayables()` | List campaign payables |
| `creatorcampaigns.listCampaignPayoutBatches()` | List payout batches |
| `creatorcampaigns.listCampaignSamples()` | List campaign sample requests |
| `creatorcampaigns.listCampaignSubmissions()` | List campaign submissions |
| `creatorcampaigns.listCreatorCampaigns()` | List creator campaigns |
| `creatorcampaigns.createCampaignAdjustment()` | Create campaign adjustment |
| `creatorcampaigns.createCampaignInviteLink()` | Create campaign invite link |
| `creatorcampaigns.createCampaignParticipant()` | Invite campaign participant |
| `creatorcampaigns.createCampaignPayoutBatch()` | Pay creators with one card payment |
| `creatorcampaigns.createCreatorCampaign()` | Create creator campaign |
| `creatorcampaigns.getCampaignAdResults()` | Get campaign ad results |
| `creatorcampaigns.getCampaignDraft()` | Get campaign draft |
| `creatorcampaigns.getCampaignParticipant()` | Get campaign participant |
| `creatorcampaigns.getCampaignReport()` | Get campaign report |
| `creatorcampaigns.getCampaignSubmission()` | Get campaign submission |
| `creatorcampaigns.getCreatorCampaign()` | Get creator campaign |
| `creatorcampaigns.updateCreatorCampaign()` | Update creator campaign |
| `creatorcampaigns.activateCreatorCampaign()` | Activate creator campaign |
| `creatorcampaigns.approveCampaignDraft()` | Approve campaign draft |
| `creatorcampaigns.approveCampaignParticipant()` | Approve pending campaign participant |
| `creatorcampaigns.approveCampaignSample()` | Approve campaign sample request |
| `creatorcampaigns.approveCampaignSubmission()` | Approve campaign submission |
| `creatorcampaigns.closeCreatorCampaign()` | Close creator campaign |
| `creatorcampaigns.declineCampaignSample()` | Decline campaign sample request |
| `creatorcampaigns.denyCampaignParticipant()` | Deny pending campaign participant |
| `creatorcampaigns.launchCampaignAds()` | Launch campaign posts as ads |
| `creatorcampaigns.moveCampaignParticipant()` | Move participant to another campaign |
| `creatorcampaigns.pauseCreatorCampaign()` | Pause creator campaign |
| `creatorcampaigns.previewCampaignPayoutBatch()` | Preview a payout batch |
| `creatorcampaigns.raiseCreatorCampaignBudget()` | Raise creator campaign budget |
| `creatorcampaigns.reinstateCampaignParticipant()` | Reinstate campaign participant |
| `creatorcampaigns.rejectCampaignDraft()` | Reject campaign draft |
| `creatorcampaigns.rejectCampaignSubmission()` | Reject campaign submission |
| `creatorcampaigns.removeCampaignParticipant()` | Remove campaign participant |
| `creatorcampaigns.reopenCampaignSubmission()` | Reopen campaign submission |
| `creatorcampaigns.requestCampaignDraftRevision()` | Request changes on a campaign draft |
| `creatorcampaigns.resendCampaignParticipantInvite()` | Resend campaign participant invite |
| `creatorcampaigns.settleCampaignParticipant()` | Settle campaign participant |
| `creatorcampaigns.shipCampaignSample()` | Mark campaign sample shipped |
| `creatorcampaigns.suspendCampaignParticipant()` | Suspend campaign participant |

### Creator Portal
| Method | Description |
|--------|-------------|
| `creatorportal.createCreatorPayoutLogin()` | Open the creator's Stripe dashboard |
| `creatorportal.getCreatorPayouts()` | List a creator's earnings history |
| `creatorportal.getCreatorPayoutStatement()` | Download a payout statement |
| `creatorportal.getCreatorPortal()` | Read a creator invite or participant page |
| `creatorportal.joinCreatorCampaign()` | Join a campaign |
| `creatorportal.presignCreatorDraftUpload()` | Get an upload URL for a draft |
| `creatorportal.recoverCreatorPortalLinks()` | Email a creator their campaign links |
| `creatorportal.removeCreatorAccount()` | Remove a connected account |
| `creatorportal.requestCreatorSample()` | Request a product sample |
| `creatorportal.setCreatorSparkCode()` | Set a post's Spark code |
| `creatorportal.startCreatorConnect()` | Start connecting a creator account |
| `creatorportal.startCreatorPayouts()` | Start payout onboarding |
| `creatorportal.submitCreatorDraft()` | Submit a draft for review |
| `creatorportal.submitCreatorPost()` | Submit a post |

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
| `customfields.listCustomFields()` | List custom field definitions |
| `customfields.createCustomField()` | Create custom field |
| `customfields.updateCustomField()` | Update custom field |
| `customfields.deleteCustomField()` | Delete custom field |
| `customfields.clearContactFieldValue()` | Clear custom field value |
| `customfields.setContactFieldValue()` | Set custom field value |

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
| `gmbattributes.getGmbAttributeMetadata()` | Get attribute metadata |
| `gmbattributes.getGoogleBusinessAttributes()` | Get attributes |
| `gmbattributes.updateGoogleBusinessAttributes()` | Update attributes |

### GMB Food Menus
| Method | Description |
|--------|-------------|
| `gmbfoodmenus.getGoogleBusinessFoodMenus()` | Get food menus |
| `gmbfoodmenus.updateGoogleBusinessFoodMenus()` | Update food menus |

### GMB Location Details
| Method | Description |
|--------|-------------|
| `gmblocationdetails.getGoogleBusinessLocationDetails()` | Get location details |
| `gmblocationdetails.updateGoogleBusinessLocationDetails()` | Update location details |

### GMB Media
| Method | Description |
|--------|-------------|
| `gmbmedia.listGoogleBusinessMedia()` | List media |
| `gmbmedia.createGoogleBusinessMedia()` | Upload photo |
| `gmbmedia.deleteGoogleBusinessMedia()` | Delete photo |

### GMB Place Actions
| Method | Description |
|--------|-------------|
| `gmbplaceactions.listGoogleBusinessPlaceActions()` | List action links |
| `gmbplaceactions.createGoogleBusinessPlaceAction()` | Create action link |
| `gmbplaceactions.updateGoogleBusinessPlaceAction()` | Update action link |
| `gmbplaceactions.deleteGoogleBusinessPlaceAction()` | Delete action link |

### GMB Services
| Method | Description |
|--------|-------------|
| `gmbservices.getGoogleBusinessServices()` | Get services |
| `gmbservices.updateGoogleBusinessServices()` | Replace services |

### GMB Verifications
| Method | Description |
|--------|-------------|
| `gmbverifications.getGoogleBusinessVerifications()` | Get verification state |
| `gmbverifications.completeGoogleBusinessVerification()` | Complete a verification |
| `gmbverifications.fetchGoogleBusinessVerificationOptions()` | Fetch verification options |
| `gmbverifications.startGoogleBusinessVerification()` | Start a verification |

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
| `inboxanalytics.listInboxConversationAnalytics()` | List conversation analytics |
| `inboxanalytics.getInboxConversationAnalytics()` | Get conversation analytics |
| `inboxanalytics.getInboxHeatmap()` | Get day × hour heatmap |
| `inboxanalytics.getInboxResponseTime()` | Get inbox response-time stats |
| `inboxanalytics.getInboxSourceBreakdown()` | Get inbox source breakdown |
| `inboxanalytics.getInboxTopAccounts()` | Get top accounts by inbox volume |
| `inboxanalytics.getInboxVolume()` | Get inbox messaging volume |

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
| `leadgen.listFormLeads()` | List leads for a single form |
| `leadgen.listLeadForms()` | List lead forms |
| `leadgen.listLeads()` | List submitted leads |
| `leadgen.createLead()` | Create a lead from your own form |
| `leadgen.createLeadForm()` | Create a lead form |
| `leadgen.createTestLead()` | Create a test lead |
| `leadgen.getLeadForm()` | Get a lead form |
| `leadgen.updateLead()` | Update a lead's status |
| `leadgen.deleteLead()` | Delete a Meta lead |
| `leadgen.deleteTestLead()` | Delete a test lead |
| `leadgen.archiveLeadForm()` | Archive a lead form |
| `leadgen.countLeads()` | Count leads by status |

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
| `messagingads.listAdPresets()` | List ad presets |
| `messagingads.createCallAd()` | Create Click-to-Call ad |
| `messagingads.createCtwaAd()` | Create CTWA ad (deprecated) |
| `messagingads.createMessagingAd()` | Create messaging ad |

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
| `oauthserver.getOAuthUserInfo()` | Get the signed-in user |
| `oauthserver.deleteOAuthClient()` | Delete an OAuth client |
| `oauthserver.exchangeOAuthToken()` | Exchange a code or refresh token |
| `oauthserver.registerOAuthClient()` | Register an OAuth client |
| `oauthserver.revokeOAuthToken()` | Revoke a token |

### Phone Numbers
| Method | Description |
|--------|-------------|
| `phonenumbers.listPhoneNumberCountries()` | List offerable number countries |
| `phonenumbers.listPhoneNumberPortIns()` | List port-in orders |
| `phonenumbers.listPhoneNumbers()` | List phone numbers |
| `phonenumbers.listPhoneNumberStockWatches()` | List stock watches |
| `phonenumbers.createPhoneNumberKycLink()` | Create a hosted KYC link |
| `phonenumbers.createPhoneNumberPortIn()` | Port numbers in |
| `phonenumbers.createPhoneNumberStockWatch()` | Watch an out-of-stock country |
| `phonenumbers.getPhoneNumber()` | Get phone number |
| `phonenumbers.getPhoneNumberClaim()` | Resolve a number claim |
| `phonenumbers.getPhoneNumberKycForm()` | Get KYC form spec |
| `phonenumbers.getPhoneNumberPortClaim()` | Resolve a port claim |
| `phonenumbers.getPhoneNumberPortInOrderRequirements()` | A port-in order's pending requirements |
| `phonenumbers.getPhoneNumberPortInRequirements()` | Country porting requirements |
| `phonenumbers.getPhoneNumberRemediation()` | Get declined requirements |
| `phonenumbers.deletePhoneNumberStockWatch()` | Stop watching a country |
| `phonenumbers.cancelPhoneNumberPortIn()` | Cancel a port-in |
| `phonenumbers.checkPhoneNumberAvailability()` | Check country availability |
| `phonenumbers.checkPhoneNumberPortability()` | Check portability |
| `phonenumbers.purchasePhoneNumber()` | Purchase phone number |
| `phonenumbers.releasePhoneNumber()` | Release phone number |
| `phonenumbers.remediatePhoneNumber()` | Resubmit a declined number |
| `phonenumbers.replyToPhoneNumberReviewer()` | Reply to the regulatory reviewer |
| `phonenumbers.requestPhoneNumberWhatsAppCode()` | Request the WhatsApp verification code for a number |
| `phonenumbers.respondToPhoneNumberReviewer()` | Respond to the regulatory reviewer (message + corrections) |
| `phonenumbers.reviewPhoneNumberKycPacket()` | Pre-review a KYC packet |
| `phonenumbers.searchAvailablePhoneNumbers()` | Search available numbers |
| `phonenumbers.submitPhoneNumberKyc()` | Submit KYC |
| `phonenumbers.uploadPhoneNumberKycDocument()` | Upload a KYC document |
| `phonenumbers.uploadPhoneNumberPortInDocument()` | Upload a porting document |
| `phonenumbers.validatePhoneNumberKycAddress()` | Pre-validate KYC address |
| `phonenumbers.viewPhoneNumberKycDocument()` | View a KYC document on file |

### Product Catalogs
| Method | Description |
|--------|-------------|
| `productcatalogs.listAdCatalogFeeds()` | List a catalog's product feeds |
| `productcatalogs.listAdCatalogFeedUploads()` | List a feed's uploads |
| `productcatalogs.listAdCatalogProducts()` | List a catalog's products |
| `productcatalogs.listAdCatalogProductSets()` | List a catalog's product sets |
| `productcatalogs.listAdCatalogs()` | List Meta product catalogs |
| `productcatalogs.createAdCatalog()` | Create a Meta product catalog |
| `productcatalogs.createAdCatalogFeed()` | Create a product feed |
| `productcatalogs.createAdCatalogFeedUpload()` | Fetch a feed file now |
| `productcatalogs.createAdCatalogProduct()` | Add a product to a catalog |
| `productcatalogs.createAdCatalogProductSet()` | Create a product set |
| `productcatalogs.getAdCatalog()` | Get a product catalog |
| `productcatalogs.getAdCatalogBatch()` | Get a bulk request's status |
| `productcatalogs.getAdCatalogProduct()` | Get a product |
| `productcatalogs.updateAdCatalogProduct()` | Update a product |
| `productcatalogs.updateAdCatalogProductSet()` | Update a product set |
| `productcatalogs.deleteAdCatalog()` | Delete a product catalog |
| `productcatalogs.deleteAdCatalogProduct()` | Delete a product |
| `productcatalogs.deleteAdCatalogProductSet()` | Delete a product set |
| `productcatalogs.batchAdCatalogProducts()` | Create, update or delete products in bulk |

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
| `reachandfrequency.createRfPrediction()` | Create reach-frequency prediction |
| `reachandfrequency.getRfPrediction()` | Get reach-frequency prediction |
| `reachandfrequency.cancelRfReservation()` | Cancel reach-frequency booking |
| `reachandfrequency.reserveRfPrediction()` | Reserve reach-frequency inventory |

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
| `supportassistant.listSupportAnswers()` | List a thread's support answers |
| `supportassistant.getSupportAnswer()` | Get a support answer |
| `supportassistant.askSupportQuestion()` | Ask a support question |

### Tracking links
| Method | Description |
|--------|-------------|
| `trackinglinks.listTrackingLinks()` | List tracking links |
| `trackinglinks.createTrackingLink()` | Create a tracking link |
| `trackinglinks.getTrackingLink()` | Get a tracking link |
| `trackinglinks.getTrackingLinkStats()` | Get a tracking link's results |
| `trackinglinks.updateTrackingLink()` | Update a tracking link |
| `trackinglinks.deleteTrackingLink()` | Delete a tracking link |
| `trackinglinks.rotateTrackingLinkPostbackToken()` | Rotate a tracking link's postback URL |

### Tracking Tags
| Method | Description |
|--------|-------------|
| `trackingtags.listTrackingTagEvents()` | List conversion events |
| `trackingtags.listTrackingTagPartners()` | List partner businesses of a tag |
| `trackingtags.listTrackingTags()` | List tracking tags |
| `trackingtags.listTrackingTagSharedAccounts()` | List accounts it is shared with |
| `trackingtags.listTrackingTagUsers()` | List tag users |
| `trackingtags.createTrackingTag()` | Create a tracking tag |
| `trackingtags.createTrackingTagEvent()` | Create a conversion event |
| `trackingtags.getAdTrackingTags()` | Get ad tracking tags |
| `trackingtags.getTrackingTag()` | Get a tracking tag |
| `trackingtags.getTrackingTagDiagnostics()` | Get tag diagnostics |
| `trackingtags.getTrackingTagStats()` | Get aggregated event stats |
| `trackingtags.getTrackingTagStoreInstall()` | Get store install status |
| `trackingtags.updateAdTrackingTags()` | Set ad tracking tags |
| `trackingtags.updateTrackingTag()` | Update a tracking tag |
| `trackingtags.updateTrackingTagEvent()` | Update a conversion event |
| `trackingtags.deleteTrackingTagEvent()` | Delete a conversion event |
| `trackingtags.addTrackingTagSharedAccount()` | Share with an ad account |
| `trackingtags.assignTrackingTagUser()` | Assign a user to a tag |
| `trackingtags.installTrackingTagOnStore()` | Install on a Shopify, WordPress, Wix or Webflow site |
| `trackingtags.removeTrackingTagFromStore()` | Remove from a Shopify, WordPress, Wix or Webflow site |
| `trackingtags.removeTrackingTagSharedAccount()` | Stop sharing with an account |
| `trackingtags.removeTrackingTagUser()` | Remove a user from a tag |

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
| `twitterengagement.getTweet()` | Look up a tweet |
| `twitterengagement.bookmarkPost()` | Bookmark a tweet |
| `twitterengagement.followUser()` | Follow a user |
| `twitterengagement.removeBookmark()` | Remove bookmark |
| `twitterengagement.retweetPost()` | Retweet a post |
| `twitterengagement.searchTweets()` | Search recent tweets |
| `twitterengagement.undoRetweet()` | Undo retweet |
| `twitterengagement.unfollowUser()` | Unfollow a user |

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
| `whatsappcalling.listWhatsAppCalls()` | List call history for an account |
| `whatsappcalling.getWhatsAppCall()` | Get a single call |
| `whatsappcalling.getWhatsAppCallEstimate()` | Estimate per-minute cost |
| `whatsappcalling.getWhatsAppCalling()` | Get calling config for a number |
| `whatsappcalling.getWhatsAppCallingConfig()` | Get calling config for an account |
| `whatsappcalling.getWhatsAppCallPermissions()` | Check call permission |
| `whatsappcalling.getWhatsAppCallRecording()` | Get a call recording |
| `whatsappcalling.updateWhatsAppCalling()` | Update calling config |
| `whatsappcalling.updateWhatsAppCallingLegacy()` | Update calling config |
| `whatsappcalling.disableWhatsAppCalling()` | Disable calling on a number |
| `whatsappcalling.disableWhatsAppCallingLegacy()` | Disable calling on a number |
| `whatsappcalling.enableWhatsAppCalling()` | Enable calling on a number |
| `whatsappcalling.enableWhatsAppCallingLegacy()` | Enable calling on a number |
| `whatsappcalling.initiateWhatsAppCall()` | Initiate outbound call |
| `whatsappcalling.startWhatsAppCallerIdVerification()` | Start caller-ID verification for a customer-brought number |
| `whatsappcalling.verifyWhatsAppCallerId()` | Confirm the caller-ID verification code |

### WhatsApp Flows
| Method | Description |
|--------|-------------|
| `whatsappflows.listWhatsAppFlowResponses()` | List flow responses |
| `whatsappflows.listWhatsAppFlows()` | List flows |
| `whatsappflows.listWhatsAppFlowVersions()` | List flow versions |
| `whatsappflows.createWhatsAppFlow()` | Create flow |
| `whatsappflows.getWhatsAppFlow()` | Get flow |
| `whatsappflows.getWhatsAppFlowJson()` | Get flow JSON asset |
| `whatsappflows.getWhatsAppFlowPreview()` | Get flow preview URL |
| `whatsappflows.getWhatsAppFlowsEncryptionKey()` | Get Flows encryption key status |
| `whatsappflows.updateWhatsAppFlow()` | Update flow |
| `whatsappflows.deleteWhatsAppFlow()` | Delete flow |
| `whatsappflows.deprecateWhatsAppFlow()` | Deprecate flow |
| `whatsappflows.publishWhatsAppFlow()` | Publish flow |
| `whatsappflows.sendWhatsAppFlowMessage()` | Send flow message |
| `whatsappflows.setWhatsAppFlowsEncryptionKey()` | Register a Flows encryption key |
| `whatsappflows.uploadWhatsAppFlowJson()` | Upload flow JSON |

### WhatsApp Phone Numbers
| Method | Description |
|--------|-------------|
| `whatsappphonenumbers.listWhatsAppNumberCountries()` | List offerable number countries |
| `whatsappphonenumbers.createWhatsAppNumberKycLink()` | Create a hosted KYC link |
| `whatsappphonenumbers.getWhatsAppNumberInfo()` | Get number status |
| `whatsappphonenumbers.getWhatsAppNumberKycForm()` | Get KYC form spec |
| `whatsappphonenumbers.getWhatsAppNumberRemediation()` | Get declined requirements |
| `whatsappphonenumbers.getWhatsAppPhoneNumber()` | Get phone number |
| `whatsappphonenumbers.getWhatsAppPhoneNumbers()` | List phone numbers |
| `whatsappphonenumbers.getWhatsAppPricingAnalytics()` | Get pricing analytics |
| `whatsappphonenumbers.checkWhatsAppNumberAvailability()` | Check country availability |
| `whatsappphonenumbers.moveWhatsAppNumberToProfile()` | Move a number to another profile |
| `whatsappphonenumbers.purchaseWhatsAppPhoneNumber()` | Purchase phone number |
| `whatsappphonenumbers.releaseWhatsAppPhoneNumber()` | Release phone number |
| `whatsappphonenumbers.remediateWhatsAppNumber()` | Resubmit a declined number |
| `whatsappphonenumbers.searchAvailableWhatsAppNumbers()` | Search available numbers |
| `whatsappphonenumbers.submitWhatsAppNumberKyc()` | Submit KYC |
| `whatsappphonenumbers.uploadWhatsAppNumberKycDocument()` | Upload a KYC document |
| `whatsappphonenumbers.validateWhatsAppNumberKycAddress()` | Pre-validate KYC address |

### WhatsApp Sandbox
| Method | Description |
|--------|-------------|
| `whatsappsandbox.listWhatsAppSandboxSessions()` | List your sandbox sessions |
| `whatsappsandbox.createWhatsAppSandboxSession()` | Start a sandbox activation |
| `whatsappsandbox.deleteWhatsAppSandboxSession()` | Revoke a sandbox session |

### WhatsApp Templates
| Method | Description |
|--------|-------------|
| `whatsapptemplates.getWhatsAppLibraryTemplate()` | Look up a library template |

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
