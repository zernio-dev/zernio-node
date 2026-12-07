import packageJson from '../package.json';
import { createClient, createConfig, type Client } from '@hey-api/client-fetch';
import {
  acceptConversationRequest,
  activateAutomation,
  activateCreatorCampaign,
  activateSequence,
  activateWorkflow,
  addAccountCallAssets,
  addAccountCallouts,
  addAccountSitelinks,
  addAccountStructuredSnippets,
  addAdConversionAssociations,
  addAdKeywords,
  addBroadcastRecipients,
  addBusinessAgentAllowlistEntry,
  addBusinessAgentWebsite,
  addCommerceDiscountCodes,
  addCommerceMarketingEngagement,
  addCommerceProductImages,
  addConversationLabel,
  addConversionAssociations,
  addDiscordMemberRole,
  addEmailSharedMailbox,
  addImessageGroupParticipant,
  addImessageSandboxContact,
  addMessageReaction,
  addOrgConnectionMailbox,
  addRcsTestDevice,
  addTrackingTagSharedAccount,
  addUsersToAdAudience,
  addWhatsAppGroupParticipants,
  adjustConversions,
  answerManagedAdsInfoRequest,
  appealSmsRegistration,
  applyGoogleRecommendations,
  approveAutomationApproval,
  approveCampaignDraft,
  approveCampaignParticipant,
  approveCampaignSample,
  approveCampaignSubmission,
  approvePartnershipCreator,
  approveWhatsAppGroupJoinRequests,
  archiveLeadForm,
  askManagedAdsOwner,
  askSupportQuestion,
  assignAdAccountUser,
  assignGoogleBusinessLocation,
  assignPageUser,
  assignTrackingTagUser,
  attachAdGroupAssets,
  attachAdLabel,
  attachBrandedCallingNumbers,
  attachCampaignAssets,
  attachNumberToSipTrunk,
  auditConversionTracking,
  autocompleteContacts,
  backtestAutomation,
  backtestAutomationDraft,
  batchAdCatalogProducts,
  batchGetGoogleBusinessReviews,
  blockFacebookUser,
  blockWhatsAppUsers,
  bookmarkPost,
  boostPost,
  browseAdTargeting,
  bulkCreateContacts,
  bulkDeletePosts,
  bulkUpdateAdCampaignStatus,
  bulkUploadPosts,
  calendarAvailability,
  calendarFreeBusy,
  cancelBroadcast,
  cancelCommerceOrder,
  cancelImessageSender,
  cancelPayoutBatch,
  cancelPhoneNumberPortIn,
  cancelRfReservation,
  cancelScheduledEmail,
  cancelTopup,
  cancelTrackingWindow,
  changeCommerceCollectionChannels,
  changeCommerceCollectionProducts,
  changeCommerceInventory,
  changeCommerceProductChannels,
  changeCommerceProductState,
  changeCommerceProductTags,
  changeManagedAdsContactEmail,
  checkManagedAdAccountPage,
  checkManagedMerchantCenter,
  checkPartnershipApprovedCreators,
  checkPhoneNumberAvailability,
  checkPhoneNumberPortability,
  checkTrackingSiteHostname,
  checkTrackingSiteProxy,
  checkTrackingSiteTag,
  checkVerification,
  checkWhatsAppNumberAvailability,
  clearContactFieldValue,
  closeCreatorCampaign,
  closeManagedAdAccount,
  completeGoogleBusinessVerification,
  completeMetaAdsBusinessLogin,
  completeTelegramConnect,
  completeWhatsAppPhoneSelection,
  configureTikTokAdsBrandIdentity,
  confirmAdChange,
  confirmBrandedCallingAuthorizerEmail,
  confirmPayoutBatch,
  confirmTopup,
  connectAdRollAdsCredentials,
  connectAds,
  connectAppLovinAdsCredentials,
  connectAttentiveCredentials,
  connectAwinCredentials,
  connectBlueskyCredentials,
  connectChargebeeCredentials,
  connectCriteoAdsCredentials,
  connectCustomEndpointCredentials,
  connectDiscordChannel,
  connectImpactCredentials,
  connectKlaviyoCredentials,
  connectLineCredentials,
  connectMailchimpCredentials,
  connectManagedAdAccountConversions,
  connectManagedAdAccountPage,
  connectNextdoorAdsCredentials,
  connectOpenAiAdsCredentials,
  connectOutbrainAdsCredentials,
  connectPaddleCredentials,
  connectQuoraAdsCredentials,
  connectShopifyWithToken,
  connectSlackChannel,
  connectSnapchatAdsCredentials,
  connectSpotifyAdsCredentials,
  connectTaboolaAdsCredentials,
  connectTradeDeskAdsCredentials,
  connectTradeDeskAdsPartner,
  connectWebflowWithSiteToken,
  connectWechatCredentials,
  connectWhatsAppCredentials,
  connectWhatsAppEmbeddedSignup,
  connectWhopAdsCredentials,
  connectWordPressWithApplicationPassword,
  countLeads,
  createAccountGroup,
  createAdAccount,
  createAdAudience,
  createAdCampaign,
  createAdCatalog,
  createAdCatalogFeed,
  createAdCatalogFeedUpload,
  createAdCatalogProduct,
  createAdCatalogProductSet,
  createAdConversionDestination,
  createAdCreative,
  createAdCustomConversion,
  createAdInsightsReport,
  createAdLabel,
  createAdNegativeKeywordList,
  createAdRule,
  createAdSet,
  createApiKey,
  createAutomation,
  createAutomationTemplate,
  createBidStrategy,
  createBlog,
  createBlogArticle,
  createBrandedCallingEnterprise,
  createBrandedCallingIdentity,
  createBroadcast,
  createBusinessAgentConnector,
  createBusinessAgentConnectorTool,
  createBusinessAgentFaq,
  createBusinessAgentSkill,
  createBusinessAgentUiSkill,
  createCalendarEvent,
  createCallAd,
  createCampaignAdjustment,
  createCampaignInviteLink,
  createCampaignParticipant,
  createCampaignPayoutBatch,
  createCommentAutomation,
  createCommerceCatalogSync,
  createCommerceCollection,
  createCommerceDiscount,
  createCommerceDraftOrder,
  createCommerceMenu,
  createCommerceMetaobject,
  createCommerceOrderEdit,
  createCommercePage,
  createCommerceProduct,
  createCommerceProductOptions,
  createCommerceProductVariants,
  createCommerceRedirect,
  createCommerceRefund,
  createConnectCustomDomain,
  createContact,
  createConversionAction,
  createConversionAuditMonitor,
  createConversionDestination,
  createCreatorCampaign,
  createCreatorPayoutLogin,
  createCrmActivity,
  createCrmContact,
  createCtwaAd,
  createCustomConversion,
  createCustomConversionGoal,
  createCustomField,
  createDiscordGuildRole,
  createDiscordScheduledEvent,
  createDiscordThread,
  createEmailDraft,
  createEmailLabel,
  createEmailSignature,
  createEventDestination,
  createFacebookDataset,
  createFilePickerSession,
  createFolder,
  createForwardingRule,
  createGoogleAssetGroup,
  createGoogleBusinessLocation,
  createGoogleBusinessMedia,
  createGoogleBusinessPlaceAction,
  createGoogleOrgConnection,
  createHighDemandPeriod,
  createHostedTopup,
  createImapAccount,
  createImessageGroup,
  createImessageOptInLink,
  createInboxConversation,
  createInboxLabel,
  createInviteToken,
  createLead,
  createLeadForm,
  createManagedAdAccountPagePortfolio,
  createManagedAdsDocumentUpload,
  createManagedAdsEnrollment,
  createMessagingAd,
  createMicrosoftOrgConnection,
  createOAuthApp,
  createPartnershipAdCode,
  createPayeeOnboardingLink,
  createPaymentMethodSetupLink,
  createPhoneNumberKycLink,
  createPhoneNumberPortIn,
  createPhoneNumberStockWatch,
  createPinterestBoard,
  createPlatformInvite,
  createPost,
  createProfile,
  createQueueSlot,
  createRcsAgent,
  createRfPrediction,
  createSequence,
  createSharedBudget,
  createSipTrunk,
  createSmsOptOut,
  createSmsSenderId,
  createStandaloneAd,
  createTestLead,
  createTopup,
  createTrackingLink,
  createTrackingSite,
  createTrackingTag,
  createTrackingTagEvent,
  createTransfer,
  createValueRuleSet,
  createVerification,
  createVoiceCall,
  createVoiceWebInboundSession,
  createVoiceWebSession,
  createWebhookSettings,
  createWhatsAppDataset,
  createWhatsAppFlow,
  createWhatsAppGroupChat,
  createWhatsAppGroupInviteLink,
  createWhatsAppNumberKycLink,
  createWhatsAppSandboxSession,
  createWhatsAppTemplate,
  createWorkflow,
  createWorkspace,
  createWorkspaceApiKey,
  createYoutubePlaylist,
  createZernioManagedAdAccount,
  crosspostDiscordMessage,
  deactivateRcsAgent,
  deactivateSmsRegistration,
  declareEmailSendAs,
  declineCampaignSample,
  deleteAccount,
  deleteAccountGroup,
  deleteAd,
  deleteAdAudience,
  deleteAdCampaign,
  deleteAdCatalog,
  deleteAdCatalogProduct,
  deleteAdCatalogProductSet,
  deleteAdComment,
  deleteAdConversionDestination,
  deleteAdCreative,
  deleteAdNegativeKeywordList,
  deleteAdRule,
  deleteAdSet,
  deleteAdVideo,
  deleteAiProviderKey,
  deleteApiKey,
  deleteAutomation,
  deleteAutomationTemplate,
  deleteBlog,
  deleteBlogArticle,
  deleteBrandedCallingEnterprise,
  deleteBrandedCallingIdentity,
  deleteBroadcast,
  deleteBusinessAgentConnector,
  deleteBusinessAgentConnectorTool,
  deleteBusinessAgentFaq,
  deleteBusinessAgentFile,
  deleteBusinessAgentSkill,
  deleteBusinessAgentUiSkill,
  deleteBusinessAgentWebsite,
  deleteCalendarEvent,
  deleteCampaignResultMetric,
  deleteCommentAutomation,
  deleteCommerceCatalogSync,
  deleteCommerceCollection,
  deleteCommerceCollectionMetafields,
  deleteCommerceDiscount,
  deleteCommerceMarketingActivity,
  deleteCommerceMenu,
  deleteCommerceMetaobject,
  deleteCommercePage,
  deleteCommercePriceListPrices,
  deleteCommerceProductMetafields,
  deleteCommerceProductOptions,
  deleteCommerceProductVariants,
  deleteCommerceRedirect,
  deleteConnectCustomDomain,
  deleteContact,
  deleteConversionAuditMonitor,
  deleteConversionDestination,
  deleteCustomField,
  deleteDiscordGuildRole,
  deleteDiscordMessage,
  deleteDiscordScheduledEvent,
  deleteEmailDraft,
  deleteEmailLabel,
  deleteEmailSendAs,
  deleteEmailSignature,
  deleteEventDestination,
  deleteForwardingRule,
  deleteGoogleBusinessMedia,
  deleteGoogleBusinessPlaceAction,
  deleteGoogleBusinessReviewReply,
  deleteInboxComment,
  deleteInboxConversation,
  deleteInboxLabel,
  deleteInboxMessage,
  deleteInboxReviewReply,
  deleteInstagramIceBreakers,
  deleteLead,
  deleteMessengerGetStarted,
  deleteMessengerGreeting,
  deleteMessengerIceBreakers,
  deleteMessengerMenu,
  deleteOAuthApp,
  deleteOAuthClient,
  deleteOrgConnection,
  deletePartnershipAdCode,
  deletePhoneNumberStockWatch,
  deletePost,
  deleteProfile,
  deleteQueueSlot,
  deleteSequence,
  deleteSipTrunk,
  deleteSmsOptOut,
  deleteSmsSenderId,
  deleteTelegramCommands,
  deleteTestLead,
  deleteTrackingLink,
  deleteTrackingSite,
  deleteTrackingTagEvent,
  deleteValueRuleSet,
  deleteWebhookSettings,
  deleteWhatsAppConversationalAutomation,
  deleteWhatsAppFlow,
  deleteWhatsAppGroupChat,
  deleteWhatsAppSandboxSession,
  deleteWhatsAppTemplate,
  deleteWhatsAppTemplateById,
  deleteWhatsappBusinessUsername,
  deleteWorkflow,
  deleteWorkspace,
  denyCampaignParticipant,
  deprecateWhatsAppFlow,
  detachAdLabel,
  detachBrandedCallingNumbers,
  detachNumberFromSipTrunk,
  dialVoiceWebCall,
  disableSmsOnNumber,
  disableVoiceOnNumber,
  disableWhatsAppCalling,
  disableWhatsAppCallingLegacy,
  discardAdChange,
  discoverImapSettings,
  dismissAdsAlert,
  dismissGoogleRecommendations,
  disputeManagedAdReview,
  downloadEmailAttachment,
  downloadFile,
  duplicateAd,
  duplicateAdCampaign,
  duplicateAdSet,
  duplicateCommerceProduct,
  duplicateWorkflow,
  editAdNegativeKeywordListKeywords,
  editCampaignNegativeKeywordLists,
  editCampaignNegativeKeywords,
  editDiscordGuildRole,
  editGoogleAssetGroupAssets,
  editInboxComment,
  editInboxMessage,
  editPost,
  enableSmsOnNumber,
  enableVoiceOnNumber,
  enableWhatsAppCalling,
  enableWhatsAppCallingLegacy,
  endVoiceCall,
  enrollContacts,
  estimateAdReach,
  exchangeOAuthToken,
  exportLogs,
  fetchGoogleBusinessVerificationOptions,
  followUser,
  forwardEmailMessage,
  generateAdPreviews,
  generateKeywordHistoricalMetrics,
  generateKeywordIdeas,
  getAccount,
  getAccountHealth,
  getAccountMetrics,
  getAccountPosts,
  getAd,
  getAdAccountBilling,
  getAdAccountFinance,
  getAdAccountHealth,
  getAdAccountHierarchy,
  getAdAccountLiveEntities,
  getAdAccountMetrics,
  getAdAnalytics,
  getAdAudience,
  getAdBudget,
  getAdCampaignDetails,
  getAdCatalog,
  getAdCatalogBatch,
  getAdCatalogProduct,
  getAdChange,
  getAdComments,
  getAdConversionDestination,
  getAdConversionMetrics,
  getAdCreative,
  getAdInsightsReport,
  getAdMedia,
  getAdMetrics,
  getAdNegativeKeywordList,
  getAdPreviews,
  getAdReview,
  getAdRule,
  getAdRuleHourlyWindows,
  getAdSetDetails,
  getAdSetMetrics,
  getAdSetTargeting,
  getAdSpendStatement,
  getAdTrackingTags,
  getAdTree,
  getAdVideoStatus,
  getAdsActivityLog,
  getAdsAddonAccess,
  getAdsSearchTerms,
  getAdsTimeline,
  getAllAccountsHealth,
  getAmazonAdsConnectUrl,
  getAnalytics,
  getAnalyticsAddonAccess,
  getAnalyticsDashboard,
  getAnalyticsDelta,
  getAnalyticsShareCard,
  getAnalyticsShareCardImage,
  getAutoRecharge,
  getAutomation,
  getAutomationApproval,
  getAutomationCatalog,
  getAutomationControls,
  getAutomationRun,
  getAutomationTemplate,
  getAutomationTestSample,
  getBalance,
  getBestTimeToPost,
  getBilling,
  getBillingDetails,
  getBlog,
  getBlogArticle,
  getBlueskySettings,
  getBrandedCallingEnterprise,
  getBrandedCallingIdentity,
  getBroadcast,
  getBusinessAgentBudget,
  getBusinessAgentBusinessInformation,
  getBusinessAgentConnector,
  getBusinessAgentConnectorLogs,
  getBusinessAgentConnectorTool,
  getBusinessAgentEvent,
  getBusinessAgentFaq,
  getBusinessAgentFile,
  getBusinessAgentSkill,
  getBusinessAgentStatus,
  getBusinessAgentUiSkill,
  getBusinessAgentWebsite,
  getCalendarEvent,
  getCall,
  getCallRecording,
  getCallsUsage,
  getCampaignAdResults,
  getCampaignAdSchedule,
  getCampaignAnalytics,
  getCampaignBidding,
  getCampaignConversionGoals,
  getCampaignDraft,
  getCampaignManagerConnectUrl,
  getCampaignManagerFloodlightReport,
  getCampaignManagerStandardReport,
  getCampaignMetrics,
  getCampaignParticipant,
  getCampaignReport,
  getCampaignResultEvents,
  getCampaignResultProfit,
  getCampaignResultsTotals,
  getCampaignResultsUpload,
  getCampaignSubmission,
  getCampaignTargeting,
  getChargebeeSettings,
  getCommentAutomation,
  getCommentLinkTracking,
  getCommerceCatalogSync,
  getCommerceCollection,
  getCommerceCustomer,
  getCommerceDiscount,
  getCommerceDraftOrder,
  getCommerceMenu,
  getCommerceMetaobject,
  getCommerceOrder,
  getCommercePage,
  getCommerceProduct,
  getCommerceStore,
  getConnectCustomDomain,
  getConnectHandoff,
  getConnectUrl,
  getConnectWelcomeScreen,
  getContact,
  getContactChannels,
  getContentDecay,
  getContentFormatBreakdown,
  getContentRetention,
  getConversionDestination,
  getConversionMetrics,
  getConversionPaths,
  getConversionsQuality,
  getCreatorCampaign,
  getCreatorPayoutStatement,
  getCreatorPayouts,
  getCreatorPortal,
  getCrmContact,
  getCrmDeal,
  getCurrentUser,
  getDailyMetrics,
  getDiscordChannels,
  getDiscordGuildMember,
  getDiscordScheduledEvent,
  getDiscordSettings,
  getDsaDefaults,
  getDsaRecommendations,
  getEmailConnectUrl,
  getEmailDraft,
  getEmailMessage,
  getEmailSignature,
  getEmailThread,
  getEvent,
  getEventsAccuracy,
  getEventsOverview,
  getEventsOverviewDaily,
  getFacebookDemographics,
  getFacebookPageImages,
  getFacebookPageInfo,
  getFacebookPageInsights,
  getFacebookPages,
  getFacebookPostEarnings,
  getFacebookPostReactions,
  getFile,
  getFileShareLink,
  getFollowerStats,
  getGmbAttributeMetadata,
  getGmbLocations,
  getGohighlevelConnectUrl,
  getGohighlevelFunnelTracking,
  getGohighlevelSettings,
  getGoogleAnalyticsConnectUrl,
  getGoogleAnalyticsMetadata,
  getGoogleAssetGroup,
  getGoogleBusinessAttributes,
  getGoogleBusinessFoodMenus,
  getGoogleBusinessLocationDetails,
  getGoogleBusinessPerformance,
  getGoogleBusinessReview,
  getGoogleBusinessReviews,
  getGoogleBusinessSearchKeywords,
  getGoogleBusinessServices,
  getGoogleBusinessVerifications,
  getGoogleSearchConsoleConnectUrl,
  getHubSpotConnectUrl,
  getHubSpotSettings,
  getImessageGroup,
  getImessageSender,
  getInboxAddonAccess,
  getInboxConversation,
  getInboxConversationAnalytics,
  getInboxConversationMessages,
  getInboxHeatmap,
  getInboxMetrics,
  getInboxPostComments,
  getInboxResponseTime,
  getInboxSourceBreakdown,
  getInboxTopAccounts,
  getInboxUnreadCount,
  getInboxVolume,
  getInsightMetrics,
  getInstagramAccountInsights,
  getInstagramAudio,
  getInstagramBusinessDiscovery,
  getInstagramDemographics,
  getInstagramFollowStatus,
  getInstagramFollowerHistory,
  getInstagramIceBreakers,
  getInstagramMentionedComment,
  getInstagramMentionedMedia,
  getInstagramOnlineFollowers,
  getInstagramPublishingLimit,
  getInstagramStoryInsights,
  getIosFourteenCampaignLimits,
  getLatestConversionAudit,
  getLeadForm,
  getLedgerBalances,
  getLinkedInAggregateAnalytics,
  getLinkedInBidPricing,
  getLinkedInDemographics,
  getLinkedInMentions,
  getLinkedInOrgAggregateAnalytics,
  getLinkedInOrganizations,
  getLinkedInPostAnalytics,
  getLinkedInPostReactions,
  getLinkedInSupplyForecast,
  getLogFacets,
  getLogHistogram,
  getLtvCohorts,
  getManagedAdAccountPage,
  getManagedAdsCapabilities,
  getManagedAdsEnrollment,
  getManagedAppAuthorization,
  getManagedMerchantCenter,
  getMediaPresignedUrl,
  getMessageAttachment,
  getMessengerContact,
  getMessengerGetStarted,
  getMessengerGreeting,
  getMessengerIceBreakers,
  getMessengerMenu,
  getMetaConversionAudit,
  getMetaSavedAudience,
  getMetricsCatalog,
  getNextQueueSlot,
  getOAuthApp,
  getOAuthUserInfo,
  getOrgConnection,
  getPaddleSettings,
  getPageWebhookSubscription,
  getPaymentMethodSetupLink,
  getPayoutBatch,
  getPendingOAuthData,
  getPhoneNumber,
  getPhoneNumberClaim,
  getPhoneNumberKycForm,
  getPhoneNumberPortClaim,
  getPhoneNumberPortInOrderRequirements,
  getPhoneNumberPortInRequirements,
  getPhoneNumberRemediation,
  getPinterestAccountInsights,
  getPinterestBoards,
  getPost,
  getPostAuthenticity,
  getPostMetrics,
  getPostSamples,
  getPostTimeline,
  getPostingFrequency,
  getProduct,
  getProfile,
  getProfileLimits,
  getRcsAgent,
  getRcsCapabilities,
  getRedditFeed,
  getRedditFlairs,
  getRedditPostComments,
  getRedditSubreddits,
  getRfPrediction,
  getSalesforceConnectUrl,
  getSalesforceSettings,
  getScheduledEmail,
  getSequence,
  getSharedAutomationTemplate,
  getShopifyConnectUrl,
  getSipTrunk,
  getSlackSettings,
  getSmsRegistration,
  getSmsUsage,
  getStoreSettings,
  getStripeConnectUrl,
  getStripeSettings,
  getSubredditRules,
  getSupportAnswer,
  getSurveyAnswers,
  getTagNewAds,
  getTelegramCommands,
  getTelegramConnectStatus,
  getTikTokAccountInsights,
  getTikTokCreatorInfo,
  getTikTokDemographics,
  getTikTokSmartPlusAdReview,
  getTikTokSmartPlusMaterialReport,
  getTopupInvoice,
  getTopupReceipt,
  getTopupStatement,
  getTrackingLink,
  getTrackingLinkStats,
  getTrackingSite,
  getTrackingSiteDnsSetup,
  getTrackingTag,
  getTrackingTagDiagnostics,
  getTrackingTagStats,
  getTrackingTagStoreInstall,
  getTrackingWindow,
  getTransfer,
  getTweet,
  getUsage,
  getUsageStats,
  getUser,
  getValueRuleSet,
  getVerification,
  getVoiceCall,
  getVoiceCallEstimate,
  getVoiceCallRecording,
  getWebflowConnectUrl,
  getWebhookDeliveryStats,
  getWebhookLogFacets,
  getWebhookLogHistogram,
  getWebhookLogs,
  getWebhookSettings,
  getWechatConnectUrl,
  getWechatIpWhitelist,
  getWechatServerConfig,
  getWhatsAppBlockStatus,
  getWhatsAppBlockedUsers,
  getWhatsAppBusinessProfile,
  getWhatsAppCall,
  getWhatsAppCallEstimate,
  getWhatsAppCallPermissions,
  getWhatsAppCallRecording,
  getWhatsAppCalling,
  getWhatsAppCallingConfig,
  getWhatsAppCommerceSettings,
  getWhatsAppConversationalAutomation,
  getWhatsAppDataset,
  getWhatsAppDisplayName,
  getWhatsAppFlow,
  getWhatsAppFlowJson,
  getWhatsAppFlowPreview,
  getWhatsAppFlowsEncryptionKey,
  getWhatsAppGroupChat,
  getWhatsAppLibraryTemplate,
  getWhatsAppMedia,
  getWhatsAppNumberInfo,
  getWhatsAppNumberKycForm,
  getWhatsAppNumberRemediation,
  getWhatsAppPhoneNumber,
  getWhatsAppPhoneNumbers,
  getWhatsAppPricingAnalytics,
  getWhatsAppSdkConfig,
  getWhatsAppTemplate,
  getWhatsAppTemplateById,
  getWhatsAppTemplates,
  getWhatsappBusinessUsername,
  getWhatsappBusinessUsernameSuggestions,
  getWhopSettings,
  getWixConnectUrl,
  getWordPressAuthUrl,
  getWorkflow,
  getWorkflowVersion,
  getWorkspace,
  getXApiPricing,
  getYouTubeChannelInsights,
  getYouTubeDailyViews,
  getYouTubeDemographics,
  getYouTubeVideoRetention,
  getYoutubeCaptions,
  getYoutubePlaylists,
  getZernioAutomationTemplate,
  grantBusinessPartner,
  handleOAuthCallback,
  hideAdComment,
  hideInboxComment,
  hidePost,
  importEmailSignatures,
  initiateTelegramConnect,
  initiateWhatsAppCall,
  inspectGoogleSearchConsoleUrl,
  installAutomationTemplate,
  installSharedAutomationTemplate,
  installTrackingSiteWithTagManager,
  installTrackingTagOnStore,
  installZernioAutomationTemplate,
  inviteAdAccountToManager,
  inviteAdAccountUser,
  joinCreatorCampaign,
  keepManagedAdAccount,
  launchCampaignAds,
  likeInboxComment,
  likePost,
  linkTrackingSiteAdAccount,
  linkWhatsAppCatalog,
  listAccountCallAssets,
  listAccountCallouts,
  listAccountGroups,
  listAccountSitelinks,
  listAccountStructuredSnippets,
  listAccounts,
  listAdAccountRuleAlerts,
  listAdAccountUserInvitationApprovals,
  listAdAccountUserInvitations,
  listAdAccountUsers,
  listAdAccounts,
  listAdAudiences,
  listAdCampaigns,
  listAdCatalogFeedUploads,
  listAdCatalogFeeds,
  listAdCatalogProductSets,
  listAdCatalogProducts,
  listAdCatalogs,
  listAdChanges,
  listAdConversionAssociations,
  listAdConversionDestinations,
  listAdConversionGoals,
  listAdCreatives,
  listAdCustomConversions,
  listAdGroupAssets,
  listAdImages,
  listAdKeywords,
  listAdLabels,
  listAdNegativeKeywordLists,
  listAdPresets,
  listAdRuleActivity,
  listAdRuleAlerts,
  listAdRuleRuns,
  listAdRuleTemplates,
  listAdRules,
  listAdSets,
  listAdStudies,
  listAdVideos,
  listAds,
  listAdsAlerts,
  listAdsBusinessCenters,
  listAdsByPerformance,
  listAdsInstagramAccounts,
  listAdsInstagramPosts,
  listAdsTikTokIdentities,
  listAdvertisableApplications,
  listAiProviderKeys,
  listApiKeys,
  listAutomationActions,
  listAutomationApprovals,
  listAutomationChecks,
  listAutomationRuns,
  listAutomationTemplates,
  listAutomations,
  listBidStrategies,
  listBlogArticles,
  listBlogs,
  listBrandedCallingCallReasons,
  listBrandedCallingEnterprises,
  listBrandedCallingIdentities,
  listBrandedCallingIdentityNumbers,
  listBroadcastRecipients,
  listBroadcasts,
  listBusinessAgentAllowlist,
  listBusinessAgentConnectorTools,
  listBusinessAgentConnectors,
  listBusinessAgentFaqs,
  listBusinessAgentFiles,
  listBusinessAgentSettings,
  listBusinessAgentSkills,
  listBusinessAgentUiSkills,
  listBusinessAgentWebsites,
  listBusinessPartners,
  listCalendarEventInstances,
  listCalendarEvents,
  listCalendars,
  listCalls,
  listCampaignAssets,
  listCampaignDrafts,
  listCampaignLedger,
  listCampaignManagerProfiles,
  listCampaignNegativeKeywordLists,
  listCampaignNegativeKeywords,
  listCampaignOrders,
  listCampaignParticipants,
  listCampaignPayables,
  listCampaignPayoutBatches,
  listCampaignResultConversionActions,
  listCampaignResultMetrics,
  listCampaignResults,
  listCampaignSamples,
  listCampaignSubmissions,
  listChangelog,
  listCommentAutomationLogs,
  listCommentAutomations,
  listCommerceCatalogSyncs,
  listCommerceChannels,
  listCommerceCollectionMetafields,
  listCommerceCollections,
  listCommerceCustomers,
  listCommerceDiscounts,
  listCommerceInventory,
  listCommerceLocations,
  listCommerceMarkets,
  listCommerceMenus,
  listCommerceMetaobjectDefinitions,
  listCommerceMetaobjects,
  listCommerceOrders,
  listCommercePages,
  listCommercePriceLists,
  listCommerceProductMetafields,
  listCommerceProducts,
  listCommerceRedirects,
  listConnectCustomDomains,
  listConnectedApps,
  listContactGroups,
  listContacts,
  listConversationLabels,
  listConversionActions,
  listConversionAssociations,
  listConversionAuditMonitors,
  listConversionDestinations,
  listCreatorCampaigns,
  listCrmDeals,
  listCrmOwners,
  listCustomConversionGoals,
  listCustomConversions,
  listCustomFields,
  listDiscordGuildMembers,
  listDiscordGuildRoles,
  listDiscordPinnedMessages,
  listDiscordScheduledEvents,
  listEmailDrafts,
  listEmailFolders,
  listEmailLabels,
  listEmailMessages,
  listEmailSendAs,
  listEmailSharedMailboxes,
  listEmailSignatures,
  listEmailThreads,
  listEventDestinations,
  listEventNames,
  listEvents,
  listExternalPosts,
  listFacebookAlbums,
  listFacebookBlockedUsers,
  listFacebookPages,
  listFacebookTaggedPosts,
  listFacebookVisitorPosts,
  listFiles,
  listFormLeads,
  listForwardingRules,
  listGohighlevelAudienceSyncs,
  listGoogleAnalyticsProperties,
  listGoogleAssetGroups,
  listGoogleBusinessCategories,
  listGoogleBusinessLocations,
  listGoogleBusinessMedia,
  listGoogleBusinessPlaceActions,
  listGoogleRecommendations,
  listGoogleSearchConsoleSitemaps,
  listGoogleSearchConsoleSites,
  listHighDemandPeriods,
  listHubSpotContactProperties,
  listImessageAudience,
  listImessageAvailableNumbers,
  listImessageSandboxContacts,
  listImessageSenderOrders,
  listImessageSenders,
  listInboxComments,
  listInboxConversationAnalytics,
  listInboxConversations,
  listInboxLabels,
  listInboxMentions,
  listInboxReviews,
  listInstagramCollaborationInvites,
  listInstagramLiveMedia,
  listInstagramMediaCollaborators,
  listInstagramPages,
  listInstagramStories,
  listInstagramTaggedMedia,
  listLeadForms,
  listLeads,
  listLedgerEntries,
  listLinkedInOrganizations,
  listLocalServicesLeadConversations,
  listLocalServicesLeads,
  listLogs,
  listManagedAdReviews,
  listMetaBusinessUsers,
  listMetaBusinesses,
  listMetaSavedAudiences,
  listOAuthApps,
  listOrgConnectionUsers,
  listOrgConnections,
  listPageUsers,
  listPartnershipAdContent,
  listPartnershipAdPermissions,
  listPartnershipBoostAccess,
  listPartnershipCreatorPosts,
  listPayees,
  listPaymentMethods,
  listPhoneNumberCountries,
  listPhoneNumberPortIns,
  listPhoneNumberStockWatches,
  listPhoneNumbers,
  listPinterestBoardsForSelection,
  listPostAuthenticity,
  listPosts,
  listProducts,
  listProfiles,
  listQueueSlots,
  listRcsAgents,
  listRcsBrands,
  listRcsTestDevices,
  listScheduledEmails,
  listSequenceEnrollments,
  listSequences,
  listSharedBudgets,
  listSipTrunks,
  listSlackChannels,
  listSlackMembers,
  listSmsOptOuts,
  listSmsRegistrations,
  listSmsSenderIds,
  listSnapchatProfiles,
  listSupportAnswers,
  listTagManagerContainers,
  listTikTokAdPixels,
  listTikTokCommercialMusic,
  listTikTokSmartPlusReviews,
  listTopups,
  listTrackingLinks,
  listTrackingSiteAdAccounts,
  listTrackingSiteAdClicks,
  listTrackingSiteRecentHits,
  listTrackingSiteSeenEvents,
  listTrackingSites,
  listTrackingTagEvents,
  listTrackingTagPartners,
  listTrackingTagSharedAccounts,
  listTrackingTagUsers,
  listTrackingTags,
  listTrackingWindows,
  listTransfers,
  listUsers,
  listValueRuleSets,
  listVoiceCalls,
  listWhatsAppAccountEvents,
  listWhatsAppCalls,
  listWhatsAppCatalogs,
  listWhatsAppConversions,
  listWhatsAppFlowResponses,
  listWhatsAppFlowVersions,
  listWhatsAppFlows,
  listWhatsAppGroupChats,
  listWhatsAppGroupJoinRequests,
  listWhatsAppNumberCountries,
  listWhatsAppPhoneNumbers,
  listWhatsAppSandboxSessions,
  listWorkflowExecutionEvents,
  listWorkflowExecutions,
  listWorkflowVersions,
  listWorkflows,
  listWorkspaces,
  lookupSmsNumber,
  markConversationRead,
  moveAccountToProfile,
  moveCampaignParticipant,
  moveWhatsAppNumberToProfile,
  onboardBusinessAgent,
  openTrackingWindow,
  orderImessageSender,
  pauseAutomation,
  pauseCreatorCampaign,
  pauseManagedAdAccount,
  pauseSequence,
  pauseWorkflow,
  pinDiscordMessage,
  pinInboxComment,
  pinPost,
  prefillManagedAdsEnrollment,
  preflightBrandedCallingIdentity,
  preflightSmsRegistration,
  prepareMedia,
  presignCreatorDraftUpload,
  previewAdRule,
  previewAutomation,
  previewAutomationDraft,
  previewCampaignPayoutBatch,
  previewQueue,
  previewTopup,
  publishWhatsAppFlow,
  purchasePhoneNumber,
  purchaseWhatsAppPhoneNumber,
  queryAdInsights,
  queryGoogleAds,
  queryGoogleAnalytics,
  queryGoogleSearchConsoleSearchAnalytics,
  queryMetaAds,
  queryTikTokAds,
  raiseCreatorCampaignBudget,
  readBusinessAgentEvals,
  recheckManagedAdReview,
  recoverCreatorPortalLinks,
  redeliverWebhookEvent,
  refreshBusinessAgentConnectorTools,
  registerImessageSender,
  registerOAuthClient,
  registerWhatsAppNumber,
  reinstateCampaignParticipant,
  rejectAutomationApproval,
  rejectCampaignDraft,
  rejectCampaignSubmission,
  rejectWhatsAppGroupJoinRequests,
  releasePhoneNumber,
  releaseWhatsAppPhoneNumber,
  remediatePhoneNumber,
  remediateWhatsAppNumber,
  removeAccountCallAsset,
  removeAccountCallout,
  removeAccountSitelink,
  removeAccountStructuredSnippet,
  removeAdAccountUser,
  removeAdConversionAssociations,
  removeAdGroupAssets,
  removeAdKeyword,
  removeAdLabel,
  removeBookmark,
  removeBusinessAgentAllowlistEntry,
  removeCampaignAssets,
  removeCampaignParticipant,
  removeCommerceProductImages,
  removeConversationLabel,
  removeConversionAssociations,
  removeCreatorAccount,
  removeCustomConversionGoal,
  removeDiscordMemberRole,
  removeGoogleAssetGroup,
  removeImessageGroupParticipant,
  removeImessageSandboxContact,
  removeMessageReaction,
  removePageUser,
  removePartnershipApprovedCreator,
  removeRcsTestDevice,
  removeTrackingTagFromStore,
  removeTrackingTagSharedAccount,
  removeTrackingTagUser,
  removeUser,
  removeUsersFromAdAudience,
  removeWhatsAppGroupParticipants,
  reopenCampaignSubmission,
  reorderCommerceCollectionProducts,
  reorderCommerceProductImages,
  replaceAdAudienceCompanies,
  replaceAdNegativeKeywordListKeywords,
  replaceBusinessAgentBudget,
  replaceBusinessAgentBusinessInformation,
  replaceCampaignNegativeKeywordLists,
  replaceCampaignNegativeKeywords,
  replaceGoogleListingGroupFilters,
  replyEmailMessage,
  replyToAdComment,
  replyToGoogleBusinessReview,
  replyToInboxPost,
  replyToInboxReview,
  replyToMention,
  replyToPhoneNumberReviewer,
  requestCampaignDraftRevision,
  requestCreatorSample,
  requestPhoneNumberWhatsAppCode,
  requestRcsAgentLaunch,
  requestSmsSenderIdLimitIncrease,
  requestWhatsAppVerificationCode,
  resendBrandedCallingAuthorizerCode,
  resendCampaignParticipantInvite,
  resendManagedAdsVerification,
  resendSmsRegistrationOtp,
  reserveImessageAvailableNumber,
  reserveRfPrediction,
  resetBusinessAgentBusinessInformation,
  respondToInstagramCollaborationInvite,
  respondToPhoneNumberReviewer,
  respondToSmsRegistrationReview,
  restageAdChange,
  restateEvent,
  restoreWorkflowVersion,
  resumeManagedAdAccount,
  resyncPageWebhookSubscription,
  retractEvent,
  retryPost,
  retryTrackingSiteInstall,
  retweetPost,
  reuseSmsRegistrationForNumber,
  reviewPhoneNumberKycPacket,
  reviewPost,
  revokeAdAccountUserInvitation,
  revokeBusinessPartner,
  revokeConnectedApp,
  revokeOAuthToken,
  rotateSipTrunkCredentials,
  rotateTrackingLinkPostbackToken,
  rotateTrackingSiteKey,
  rsvpCalendarEvent,
  runBusinessAgentConnectorTool,
  runCommerceCatalogSync,
  runGoogleAnalyticsRealtimeReport,
  runGoogleAnalyticsReport,
  scheduleBroadcast,
  searchAdInterests,
  searchAdLibrary,
  searchAdTargeting,
  searchAvailablePhoneNumbers,
  searchAvailableWhatsAppNumbers,
  searchCrmContacts,
  searchDiscordGuildMembers,
  searchGoogleBusinessLocations,
  searchInboxConversations,
  searchInstagramAudio,
  searchInstagramHashtag,
  searchReddit,
  searchTikTokLocations,
  searchTweets,
  selectCampaignManagerProfile,
  selectFacebookPage,
  selectGoogleAnalyticsProperty,
  selectGoogleBusinessLocation,
  selectGoogleSearchConsoleSite,
  selectInstagramAccount,
  selectLinkedInOrganization,
  selectPinterestBoard,
  selectSnapchatProfile,
  sendBroadcast,
  sendBusinessAgentEvent,
  sendBusinessAgentTestMessage,
  sendCommerceDraftOrderInvoice,
  sendConversions,
  sendDiscordDirectMessage,
  sendEmailDraft,
  sendEmailMessage,
  sendEvents,
  sendGohighlevelPastWonDeals,
  sendInboxMessage,
  sendPrivateReplyToComment,
  sendRcsMessage,
  sendSms,
  sendTrackingSiteInstallEmail,
  sendTypingIndicator,
  sendWhatsAppConversion,
  sendWhatsAppFlowMessage,
  setAiProviderKey,
  setBusinessAgentConnectorCredentials,
  setCampaignResultEvents,
  setCampaignResultMetric,
  setCampaignResultProfit,
  setCommentModeration,
  setCommerceCollectionMetafields,
  setCommerceDiscountActive,
  setCommercePriceListPrices,
  setCommerceProductMetafields,
  setContactFieldValue,
  setConversationThreadControl,
  setCreatorSparkCode,
  setImessageSubscription,
  setInstagramIceBreakers,
  setManagedAdAccountMonthlyCap,
  setMessengerGetStarted,
  setMessengerGreeting,
  setMessengerIceBreakers,
  setMessengerMenu,
  setPartnershipAdPermission,
  setPartnershipBoostAccess,
  setPostCommentsEnabled,
  setRedditPostFlair,
  setTagNewAds,
  setTelegramCommands,
  setUpAdAccountBilling,
  setWhatsAppConversationalAutomation,
  setWhatsAppFlowsEncryptionKey,
  setWhatsappBusinessUsername,
  settleCampaignParticipant,
  shareBrandedCallingIdentityForm,
  shareSmsRegistration,
  shipCampaignSample,
  startBusinessAgentEvalRun,
  startCreatorConnect,
  startCreatorPayouts,
  startGohighlevelAudienceSync,
  startGoogleBusinessVerification,
  startManagedMerchantCenter,
  startMicrosoftAdminConsent,
  startSmsRegistration,
  startWhatsAppCallerIdVerification,
  stopGohighlevelAudienceSync,
  stopManagedAdAccountSpend,
  submitCreatorDraft,
  submitCreatorPost,
  submitFeedback,
  submitPhoneNumberKyc,
  submitWhatsAppNumberKyc,
  suspendCampaignParticipant,
  syncExternalPosts,
  takeOverAutomation,
  takeOverWorkflow,
  testAutomation,
  testCustomEndpoint,
  testOAuthApp,
  testWebhook,
  transferVoiceCall,
  trashEmailMessage,
  trashFile,
  triggerApiCallWorkflow,
  triggerWorkflow,
  unblockFacebookUser,
  unblockWhatsAppUsers,
  undoAdRuleActivity,
  undoRetweet,
  unenrollContact,
  unfollowUser,
  unhideInboxComment,
  unlikeInboxComment,
  unlikePost,
  unlinkWhatsAppCatalog,
  unpinDiscordMessage,
  unpinInboxComment,
  unpinPost,
  unpublishPost,
  updateAccount,
  updateAccountCallAssets,
  updateAccountCallouts,
  updateAccountGroup,
  updateAccountSitelinks,
  updateAccountStructuredSnippets,
  updateAd,
  updateAdAccount,
  updateAdAccountManagerLink,
  updateAdAudience,
  updateAdCampaign,
  updateAdCampaignStatus,
  updateAdCatalogProduct,
  updateAdCatalogProductSet,
  updateAdChange,
  updateAdConversionDestination,
  updateAdConversionGoals,
  updateAdCreative,
  updateAdGroupAssets,
  updateAdKeyword,
  updateAdLabel,
  updateAdNegativeKeywordList,
  updateAdRule,
  updateAdSet,
  updateAdSetStatus,
  updateAdStatus,
  updateAdTrackingTags,
  updateAiProviderFallback,
  updateAutoRecharge,
  updateAutoUpgrade,
  updateAutomation,
  updateAutomationAdAccountControls,
  updateAutomationControls,
  updateAutomationTemplate,
  updateBidStrategy,
  updateBillingDetails,
  updateBlog,
  updateBlogArticle,
  updateBlueskySettings,
  updateBrandedCallingIdentity,
  updateBroadcast,
  updateBusinessAgentConnector,
  updateBusinessAgentConnectorTool,
  updateBusinessAgentFaq,
  updateBusinessAgentSettings,
  updateBusinessAgentSkill,
  updateBusinessAgentUiSkill,
  updateBusinessAgentWebsite,
  updateCalendarEvent,
  updateCampaignAdSchedule,
  updateCampaignAssets,
  updateCampaignConversionGoals,
  updateCampaignTargeting,
  updateChargebeeSettings,
  updateCommentAutomation,
  updateCommentLinkTracking,
  updateCommerceCollection,
  updateCommerceDiscount,
  updateCommerceMenu,
  updateCommerceMetaobject,
  updateCommerceOrder,
  updateCommercePage,
  updateCommerceProduct,
  updateCommerceProductPrices,
  updateCommerceRedirect,
  updateConnectCustomDomain,
  updateConnectWelcomeScreen,
  updateContact,
  updateContentRetention,
  updateConversionAction,
  updateConversionDestination,
  updateCreatorCampaign,
  updateCrmContact,
  updateCrmDeal,
  updateCustomConversionGoal,
  updateCustomField,
  updateDiscordScheduledEvent,
  updateDiscordSettings,
  updateEmailDraft,
  updateEmailMessage,
  updateEmailSignature,
  updateEmailThread,
  updateFacebookPage,
  updateFacebookPageImages,
  updateFacebookPageInfo,
  updateFile,
  updateForwardingRule,
  updateGmbLocation,
  updateGohighlevelSettings,
  updateGoogleAssetGroup,
  updateGoogleBusinessAttributes,
  updateGoogleBusinessFoodMenus,
  updateGoogleBusinessLocationDetails,
  updateGoogleBusinessPlaceAction,
  updateGoogleBusinessServices,
  updateHubSpotSettings,
  updateImessageGroup,
  updateImessageSender,
  updateInboxConversation,
  updateLead,
  updateLinkedInOrganization,
  updateManagedAdsEnrollment,
  updateOAuthApp,
  updateOrgConnection,
  updatePaddleSettings,
  updatePinterestBoards,
  updatePost,
  updatePostMetadata,
  updateProduct,
  updateProfile,
  updateQueueSlot,
  updateRcsAgent,
  updateRedditSubreddits,
  updateSalesforceSettings,
  updateSequence,
  updateSlackSettings,
  updateStoreSettings,
  updateStripeSettings,
  updateTrackingLink,
  updateTrackingSite,
  updateTrackingTag,
  updateTrackingTagEvent,
  updateValueRuleSet,
  updateWebhookSettings,
  updateWhatsAppBusinessProfile,
  updateWhatsAppCalling,
  updateWhatsAppCallingLegacy,
  updateWhatsAppCommerceSettings,
  updateWhatsAppDisplayName,
  updateWhatsAppFlow,
  updateWhatsAppGroupChat,
  updateWhatsAppTemplate,
  updateWhatsAppTemplateById,
  updateWhopSettings,
  updateWorkflow,
  updateWorkspace,
  updateYoutubeDefaultPlaylist,
  uploadAdImage,
  uploadAdVideo,
  uploadBusinessAgentFile,
  uploadCampaignResults,
  uploadFile,
  uploadMediaDirect,
  uploadPhoneNumberKycDocument,
  uploadPhoneNumberPortInDocument,
  uploadRcsAsset,
  uploadSmsOptInProof,
  uploadSmsOptInProofFile,
  uploadWhatsAppFlowJson,
  uploadWhatsAppNumberKycDocument,
  uploadWhatsAppProfilePhoto,
  upsertCommerceMarketingActivity,
  validateMedia,
  validatePhoneNumberKycAddress,
  validatePost,
  validatePostLength,
  validateSubreddit,
  validateWhatsAppNumberKycAddress,
  verifyConnectCustomDomain,
  verifyCredential,
  verifyGohighlevelFunnelTracking,
  verifyManagedAdsContactEmail,
  verifyOrgConnection,
  verifySmsRegistrationOtp,
  verifyWhatsAppCallerId,
  verifyWhatsAppNumber,
  viewPhoneNumberKycDocument,
  voteRedditThing,
  withdrawAdAccountUserInvitationApproval,
} from './generated/sdk.gen';

import { ZernioApiError, ValidationError, parseApiError } from './errors';
import { sendTrackedEvent, type TrackOptions, type TrackResult } from './track';
import { createV2Client, type V2Client } from './v2/client';
import type { V2Options } from './v2/types';
export interface ClientOptions {
  /**
   * API key for authentication. Defaults to process.env['ZERNIO_API_KEY'] (falls back to LATE_API_KEY).
   */
  apiKey?: string | undefined;

  /**
   * Override the default base URL for the API.
   * @default "https://zernio.com/api"
   */
  baseURL?: string | null | undefined;

  /**
   * Maximum time in milliseconds for each request, response body included. A timed-out call rejects with a `TimeoutError` DOMException. `0` or `Infinity` disables it, and a `signal` passed to a call replaces it for that call. Creates with `publishNow` publish inside the request and can take minutes.
   * @default 300000
   */
  timeout?: number;

  /**
   * Default headers to include with every request.
   */
  defaultHeaders?: Record<string, string>;

  /**
   * Custom fetch used for every request, e.g. to log, trace or proxy calls. It receives the final `Request`, auth header included. A `fetch` passed to a single call replaces it for that call.
   * @default globalThis.fetch
   */
  fetch?: typeof fetch;

  v2?: V2Options;
}
/**
 * API Client for the Zernio API.
 *
 * @example
 * ```typescript
 * import Zernio from '@zernio/node';
 *
 * const zernio = new Zernio({
 *   apiKey: process.env['ZERNIO_API_KEY'], // This is the default and can be omitted
 * });
 *
 * async function main() {
 *   const post = await zernio.posts.create({
 *     body: {
 *       content: 'Hello from the Zernio SDK!',
 *       platforms: [{ platform: 'twitter', accountId: 'acc_123' }],
 *       publishNow: true,
 *     },
 *   });
 *   console.log(post.data);
 * }
 *
 * main();
 * ```
 */
export class Zernio {
  private _timeout: number | undefined;

  private _fetch: typeof fetch | undefined;

  private _headers: Record<string, string> = {};

  /**
   * HTTP client owned by this instance. Every namespace method below is bound
   * to it, so two Zernio instances in the same process never see each other's
   * credentials.
   */
  private _client!: Client;

  /**
   * Wrapper around `_client` that `_bind` injects into operations. Identical
   * to `_client` except that its HTTP methods strip the `client` selector from
   * request options before dispatch (see `_stripClientSelector`).
   */
  private _dispatchClient!: Client;

  /**
   * API key used for authentication.
   */
  apiKey: string;

  /**
   * Base URL for API requests.
   */
  baseURL: string;

  v2: V2Client;

  /**
   * Routes a generated operation through this instance's client, preserving the
   * operation's own signature. Reads `_client` when the method is called, not
   * when it is bound, because class fields initialize before the constructor
   * body runs. Each call gets its own timeout signal.
   */
  private _bind<F>(operation: F): F {
    return ((options?: Record<string, unknown>) => {
      const unsafeParam = Zernio._findDotSegmentParam(options?.['path']);
      if (unsafeParam !== undefined) {
        return Promise.reject(new ValidationError(
          `Path parameter "${unsafeParam}" cannot be empty, "." or "..": the URL parser would send the request to a different endpoint.`,
          { [unsafeParam]: ['must not be empty, "." or ".."'] },
          { code: 'invalid_path_parameter', param: unsafeParam }));
      }
      const withClient = { ...options };
      if (withClient['client'] === undefined) {
        withClient['client'] = this._dispatchClient;
      }
      // A caller signal replaces the timeout instead of joining it: AbortSignal.any needs Node 18.17 and engines allows 18.0.
      if (withClient['signal'] === undefined && this._timeout !== undefined) {
        withClient['signal'] = AbortSignal.timeout(this._timeout);
      }
      return (operation as (opts: unknown) => unknown)(withClient);
    }) as F;
  }

  // WHATWG URL drops "." and ".." segments (and their %2e forms), so a dot-only param can't be escaped, only refused.
  private static _findDotSegmentParam(path: unknown): string | undefined {
    if (!path || typeof path !== 'object') return undefined;
    for (const [name, value] of Object.entries(path)) {
      const segment = Array.isArray(value) ? value.join(',') : value;
      if (typeof segment === 'string' && ['', '.', '..'].includes(segment)) return name;
    }
    return undefined;
  }

  /**
   * TODO: remove once hey-api ships a fix for
   * https://github.com/hey-api/hey-api/issues/4177 and we can upgrade.
   *
   * `_bind` injects the per-instance client into each operation's options
   * under the `client` key, and the generated operations forward that whole
   * options object to @hey-api/client-fetch, which spreads it into the fetch
   * `RequestInit`. Node's undici ignores unknown init fields, but Deno defines
   * its own `client` init option (a `Deno.HttpClient`) and validates it, so
   * `new Request(...)` throws and every SDK call fails on Deno, Deno Deploy,
   * and Supabase Edge Functions. The selector has already done its job by the
   * time an HTTP method runs, so this wrapper strips it before hey-api builds
   * the request. The real client is left untouched — config and interceptors
   * still live on it, and the wrapper delegates everything else to it.
   */
  private static _stripClientSelector(client: Client): Client {
    const wrapped = Object.create(client) as Client;
    const methods = [
      'connect',
      'delete',
      'get',
      'head',
      'options',
      'patch',
      'post',
      'put',
      'trace',
    ] as const;
    for (const method of methods) {
      const dispatch = client[method] as (requestOptions?: unknown) => unknown;
      (wrapped as unknown as Record<string, unknown>)[method] = (
        requestOptions?: Record<string, unknown>
      ) => {
        if (requestOptions && 'client' in requestOptions) {
          const sanitized = { ...requestOptions };
          delete sanitized['client'];
          return dispatch(sanitized);
        }
        return dispatch(requestOptions);
      };
    }
    return wrapped;
  }

  /**
   * validate API
   */
  validate = {
    validatePostLength: this._bind(validatePostLength),
    validatePost: this._bind(validatePost),
    validateMedia: this._bind(validateMedia),
    validateSubreddit: this._bind(validateSubreddit),
  };

  /**
   * metrics API
   */
  metrics = {
    getMetricsCatalog: this._bind(getMetricsCatalog),
    getPostMetrics: this._bind(getPostMetrics),
    getAccountMetrics: this._bind(getAccountMetrics),
    getInsightMetrics: this._bind(getInsightMetrics),
    getInboxMetrics: this._bind(getInboxMetrics),
    getAdMetrics: this._bind(getAdMetrics),
    getCampaignMetrics: this._bind(getCampaignMetrics),
    getAdSetMetrics: this._bind(getAdSetMetrics),
    getAdAccountMetrics: this._bind(getAdAccountMetrics),
    queryMetaAds: this._bind(queryMetaAds),
    queryGoogleAds: this._bind(queryGoogleAds),
    queryTikTokAds: this._bind(queryTikTokAds),
    queryGoogleAnalytics: this._bind(queryGoogleAnalytics),
  };

  /**
   * Analytics API - Get performance metrics
   */
  analytics = {
    getAnalytics: this._bind(getAnalytics),
    getAnalyticsDelta: this._bind(getAnalyticsDelta),
    getYouTubeChannelInsights: this._bind(getYouTubeChannelInsights),
    getLinkedInOrgAggregateAnalytics: this._bind(getLinkedInOrgAggregateAnalytics),
    getTikTokAccountInsights: this._bind(getTikTokAccountInsights),
    getPinterestAccountInsights: this._bind(getPinterestAccountInsights),
    getTikTokDemographics: this._bind(getTikTokDemographics),
    getYouTubeDailyViews: this._bind(getYouTubeDailyViews),
    getYouTubeVideoRetention: this._bind(getYouTubeVideoRetention),
    getFacebookPageInsights: this._bind(getFacebookPageInsights),
    getFacebookPostEarnings: this._bind(getFacebookPostEarnings),
    getInstagramAccountInsights: this._bind(getInstagramAccountInsights),
    getInstagramFollowerHistory: this._bind(getInstagramFollowerHistory),
    getFacebookDemographics: this._bind(getFacebookDemographics),
    getLinkedInDemographics: this._bind(getLinkedInDemographics),
    getInstagramDemographics: this._bind(getInstagramDemographics),
    getInstagramOnlineFollowers: this._bind(getInstagramOnlineFollowers),
    getYouTubeDemographics: this._bind(getYouTubeDemographics),
    getDailyMetrics: this._bind(getDailyMetrics),
    getAnalyticsDashboard: this._bind(getAnalyticsDashboard),
    getBestTimeToPost: this._bind(getBestTimeToPost),
    getContentDecay: this._bind(getContentDecay),
    getPostingFrequency: this._bind(getPostingFrequency),
    getPostTimeline: this._bind(getPostTimeline),
    runGoogleAnalyticsReport: this._bind(runGoogleAnalyticsReport),
    runGoogleAnalyticsRealtimeReport: this._bind(runGoogleAnalyticsRealtimeReport),
    getGoogleAnalyticsMetadata: this._bind(getGoogleAnalyticsMetadata),
    queryGoogleSearchConsoleSearchAnalytics: this._bind(queryGoogleSearchConsoleSearchAnalytics),
    listGoogleSearchConsoleSitemaps: this._bind(listGoogleSearchConsoleSitemaps),
    inspectGoogleSearchConsoleUrl: this._bind(inspectGoogleSearchConsoleUrl),
    getCampaignManagerStandardReport: this._bind(getCampaignManagerStandardReport),
    getCampaignManagerFloodlightReport: this._bind(getCampaignManagerFloodlightReport),
    openTrackingWindow: this._bind(openTrackingWindow),
    listTrackingWindows: this._bind(listTrackingWindows),
    getTrackingWindow: this._bind(getTrackingWindow),
    cancelTrackingWindow: this._bind(cancelTrackingWindow),
    getPostSamples: this._bind(getPostSamples),
    getPostAuthenticity: this._bind(getPostAuthenticity),
    listPostAuthenticity: this._bind(listPostAuthenticity),
    getGoogleBusinessPerformance: this._bind(getGoogleBusinessPerformance),
    getGoogleBusinessSearchKeywords: this._bind(getGoogleBusinessSearchKeywords),
    getContentFormatBreakdown: this._bind(getContentFormatBreakdown),
    getAnalyticsShareCard: this._bind(getAnalyticsShareCard),
    getAnalyticsShareCardImage: this._bind(getAnalyticsShareCardImage),
    listExternalPosts: this._bind(listExternalPosts),
    syncExternalPosts: this._bind(syncExternalPosts),
    getLinkedInAggregateAnalytics: this._bind(getLinkedInAggregateAnalytics),
    getLinkedInPostAnalytics: this._bind(getLinkedInPostAnalytics),
    getLinkedInPostReactions: this._bind(getLinkedInPostReactions),
    getFacebookPostReactions: this._bind(getFacebookPostReactions),
    listFacebookVisitorPosts: this._bind(listFacebookVisitorPosts),
    listFacebookTaggedPosts: this._bind(listFacebookTaggedPosts),
  };

  /**
   * ledger API
   */
  ledger = {
    getLedgerBalances: this._bind(getLedgerBalances),
    listLedgerEntries: this._bind(listLedgerEntries),
  };

  /**
   * treasury API
   */
  treasury = {
    getBalance: this._bind(getBalance),
    getAutoRecharge: this._bind(getAutoRecharge),
    updateAutoRecharge: this._bind(updateAutoRecharge),
    createTopup: this._bind(createTopup),
    listTopups: this._bind(listTopups),
    previewTopup: this._bind(previewTopup),
    createHostedTopup: this._bind(createHostedTopup),
    getTopupReceipt: this._bind(getTopupReceipt),
    getTopupInvoice: this._bind(getTopupInvoice),
    getTopupStatement: this._bind(getTopupStatement),
    confirmTopup: this._bind(confirmTopup),
    cancelTopup: this._bind(cancelTopup),
    listPayees: this._bind(listPayees),
    createPayeeOnboardingLink: this._bind(createPayeeOnboardingLink),
    createTransfer: this._bind(createTransfer),
    listTransfers: this._bind(listTransfers),
    getTransfer: this._bind(getTransfer),
    getPayoutBatch: this._bind(getPayoutBatch),
    confirmPayoutBatch: this._bind(confirmPayoutBatch),
    cancelPayoutBatch: this._bind(cancelPayoutBatch),
    listPaymentMethods: this._bind(listPaymentMethods),
    createPaymentMethodSetupLink: this._bind(createPaymentMethodSetupLink),
    getPaymentMethodSetupLink: this._bind(getPaymentMethodSetupLink),
  };

  /**
   * oauthserver API
   */
  oauthserver = {
    registerOAuthClient: this._bind(registerOAuthClient),
    exchangeOAuthToken: this._bind(exchangeOAuthToken),
    revokeOAuthToken: this._bind(revokeOAuthToken),
    deleteOAuthClient: this._bind(deleteOAuthClient),
    getOAuthUserInfo: this._bind(getOAuthUserInfo),
  };

  /**
   * creatorportal API
   */
  creatorportal = {
    recoverCreatorPortalLinks: this._bind(recoverCreatorPortalLinks),
    getCreatorPortal: this._bind(getCreatorPortal),
    joinCreatorCampaign: this._bind(joinCreatorCampaign),
    startCreatorConnect: this._bind(startCreatorConnect),
    submitCreatorPost: this._bind(submitCreatorPost),
    presignCreatorDraftUpload: this._bind(presignCreatorDraftUpload),
    submitCreatorDraft: this._bind(submitCreatorDraft),
    requestCreatorSample: this._bind(requestCreatorSample),
    removeCreatorAccount: this._bind(removeCreatorAccount),
    setCreatorSparkCode: this._bind(setCreatorSparkCode),
    getCreatorPayouts: this._bind(getCreatorPayouts),
    startCreatorPayouts: this._bind(startCreatorPayouts),
    createCreatorPayoutLogin: this._bind(createCreatorPayoutLogin),
    getCreatorPayoutStatement: this._bind(getCreatorPayoutStatement),
  };

  /**
   * inboxanalytics API
   */
  inboxanalytics = {
    getInboxVolume: this._bind(getInboxVolume),
    getInboxHeatmap: this._bind(getInboxHeatmap),
    getInboxSourceBreakdown: this._bind(getInboxSourceBreakdown),
    getInboxResponseTime: this._bind(getInboxResponseTime),
    getInboxTopAccounts: this._bind(getInboxTopAccounts),
    listInboxConversationAnalytics: this._bind(listInboxConversationAnalytics),
    getInboxConversationAnalytics: this._bind(getInboxConversationAnalytics),
  };

  /**
   * Account Groups API - Organize accounts into groups
   */
  accountGroups = {
    listAccountGroups: this._bind(listAccountGroups),
    createAccountGroup: this._bind(createAccountGroup),
    updateAccountGroup: this._bind(updateAccountGroup),
    deleteAccountGroup: this._bind(deleteAccountGroup),
  };

  /**
   * Media API - Upload and manage media files
   */
  media = {
    getMediaPresignedUrl: this._bind(getMediaPresignedUrl),
    prepareMedia: this._bind(prepareMedia),
  };

  /**
   * Reddit API - Search and feed
   */
  reddit = {
    searchReddit: this._bind(searchReddit),
    getRedditFeed: this._bind(getRedditFeed),
    getRedditPostComments: this._bind(getRedditPostComments),
  };

  /**
   * Usage API - Get usage statistics
   */
  usage = {
    getBilling: this._bind(getBilling),
    getBillingDetails: this._bind(getBillingDetails),
    updateBillingDetails: this._bind(updateBillingDetails),
    getXApiPricing: this._bind(getXApiPricing),
    getUsage: this._bind(getUsage),
    getUsageStats: this._bind(getUsageStats),
    getCallsUsage: this._bind(getCallsUsage),
    getSmsUsage: this._bind(getSmsUsage),
    getAnalyticsAddonAccess: this._bind(getAnalyticsAddonAccess),
    getInboxAddonAccess: this._bind(getInboxAddonAccess),
    getAdsAddonAccess: this._bind(getAdsAddonAccess),
    updateAutoUpgrade: this._bind(updateAutoUpgrade),
  };

  /**
   * Posts API - Create, schedule, and manage social media posts
   */
  posts = {
    listPosts: this._bind(listPosts),
    createPost: this._bind(createPost),
    getPost: this._bind(getPost),
    updatePost: this._bind(updatePost),
    deletePost: this._bind(deletePost),
    bulkUploadPosts: this._bind(bulkUploadPosts),
    bulkDeletePosts: this._bind(bulkDeletePosts),
    hidePost: this._bind(hidePost),
    retryPost: this._bind(retryPost),
    reviewPost: this._bind(reviewPost),
    unpublishPost: this._bind(unpublishPost),
    pinPost: this._bind(pinPost),
    unpinPost: this._bind(unpinPost),
    setPostCommentsEnabled: this._bind(setPostCommentsEnabled),
    editPost: this._bind(editPost),
    updatePostMetadata: this._bind(updatePostMetadata),
  };

  /**
   * commentautomations API
   */
  commentautomations = {
    getCommentLinkTracking: this._bind(getCommentLinkTracking),
    updateCommentLinkTracking: this._bind(updateCommentLinkTracking),
    listCommentAutomations: this._bind(listCommentAutomations),
    createCommentAutomation: this._bind(createCommentAutomation),
    getCommentAutomation: this._bind(getCommentAutomation),
    updateCommentAutomation: this._bind(updateCommentAutomation),
    deleteCommentAutomation: this._bind(deleteCommentAutomation),
    listCommentAutomationLogs: this._bind(listCommentAutomationLogs),
  };

  /**
   * Users API - User management
   */
  users = {
    listUsers: this._bind(listUsers),
    getCurrentUser: this._bind(getCurrentUser),
    getUser: this._bind(getUser),
    removeUser: this._bind(removeUser),
  };

  /**
   * Profiles API - Manage workspace profiles
   */
  profiles = {
    listProfiles: this._bind(listProfiles),
    createProfile: this._bind(createProfile),
    getProfile: this._bind(getProfile),
    updateProfile: this._bind(updateProfile),
    deleteProfile: this._bind(deleteProfile),
    getProfileLimits: this._bind(getProfileLimits),
  };

  /**
   * Accounts API - Manage connected social media accounts
   */
  accounts = {
    listAccounts: this._bind(listAccounts),
    getFollowerStats: this._bind(getFollowerStats),
    getAccount: this._bind(getAccount),
    updateAccount: this._bind(updateAccount),
    moveAccountToProfile: this._bind(moveAccountToProfile),
    deleteAccount: this._bind(deleteAccount),
    getAllAccountsHealth: this._bind(getAllAccountsHealth),
    getAccountHealth: this._bind(getAccountHealth),
    getAccountPosts: this._bind(getAccountPosts),
    getInstagramFollowStatus: this._bind(getInstagramFollowStatus),
    listTikTokCommercialMusic: this._bind(listTikTokCommercialMusic),
    searchTikTokLocations: this._bind(searchTikTokLocations),
    getTikTokCreatorInfo: this._bind(getTikTokCreatorInfo),
    getGoogleBusinessReviews: this._bind(getGoogleBusinessReviews),
    batchGetGoogleBusinessReviews: this._bind(batchGetGoogleBusinessReviews),
    getGoogleBusinessReview: this._bind(getGoogleBusinessReview),
    replyToGoogleBusinessReview: this._bind(replyToGoogleBusinessReview),
    deleteGoogleBusinessReviewReply: this._bind(deleteGoogleBusinessReviewReply),
    listBusinessPartners: this._bind(listBusinessPartners),
    grantBusinessPartner: this._bind(grantBusinessPartner),
    revokeBusinessPartner: this._bind(revokeBusinessPartner),
    getLinkedInMentions: this._bind(getLinkedInMentions),
    getHubSpotSettings: this._bind(getHubSpotSettings),
    updateHubSpotSettings: this._bind(updateHubSpotSettings),
    listHubSpotContactProperties: this._bind(listHubSpotContactProperties),
    getGohighlevelSettings: this._bind(getGohighlevelSettings),
    updateGohighlevelSettings: this._bind(updateGohighlevelSettings),
    listGohighlevelAudienceSyncs: this._bind(listGohighlevelAudienceSyncs),
    startGohighlevelAudienceSync: this._bind(startGohighlevelAudienceSync),
    stopGohighlevelAudienceSync: this._bind(stopGohighlevelAudienceSync),
    getGohighlevelFunnelTracking: this._bind(getGohighlevelFunnelTracking),
    verifyGohighlevelFunnelTracking: this._bind(verifyGohighlevelFunnelTracking),
    sendGohighlevelPastWonDeals: this._bind(sendGohighlevelPastWonDeals),
    getSalesforceSettings: this._bind(getSalesforceSettings),
    updateSalesforceSettings: this._bind(updateSalesforceSettings),
    getStripeSettings: this._bind(getStripeSettings),
    updateStripeSettings: this._bind(updateStripeSettings),
    getStoreSettings: this._bind(getStoreSettings),
    updateStoreSettings: this._bind(updateStoreSettings),
    getPaddleSettings: this._bind(getPaddleSettings),
    updatePaddleSettings: this._bind(updatePaddleSettings),
    getWhopSettings: this._bind(getWhopSettings),
    updateWhopSettings: this._bind(updateWhopSettings),
    getChargebeeSettings: this._bind(getChargebeeSettings),
    updateChargebeeSettings: this._bind(updateChargebeeSettings),
    getSlackSettings: this._bind(getSlackSettings),
    updateSlackSettings: this._bind(updateSlackSettings),
    getBlueskySettings: this._bind(getBlueskySettings),
    updateBlueskySettings: this._bind(updateBlueskySettings),
  };

  /**
   * whatsapp API
   */
  whatsapp = {
    registerWhatsAppNumber: this._bind(registerWhatsAppNumber),
    requestWhatsAppVerificationCode: this._bind(requestWhatsAppVerificationCode),
    verifyWhatsAppNumber: this._bind(verifyWhatsAppNumber),
    getWhatsAppMedia: this._bind(getWhatsAppMedia),
    getWhatsAppTemplates: this._bind(getWhatsAppTemplates),
    createWhatsAppTemplate: this._bind(createWhatsAppTemplate),
    getWhatsAppTemplate: this._bind(getWhatsAppTemplate),
    updateWhatsAppTemplate: this._bind(updateWhatsAppTemplate),
    deleteWhatsAppTemplate: this._bind(deleteWhatsAppTemplate),
    getWhatsAppTemplateById: this._bind(getWhatsAppTemplateById),
    updateWhatsAppTemplateById: this._bind(updateWhatsAppTemplateById),
    deleteWhatsAppTemplateById: this._bind(deleteWhatsAppTemplateById),
    listWhatsAppCatalogs: this._bind(listWhatsAppCatalogs),
    linkWhatsAppCatalog: this._bind(linkWhatsAppCatalog),
    unlinkWhatsAppCatalog: this._bind(unlinkWhatsAppCatalog),
    getWhatsAppCommerceSettings: this._bind(getWhatsAppCommerceSettings),
    updateWhatsAppCommerceSettings: this._bind(updateWhatsAppCommerceSettings),
    getWhatsAppConversationalAutomation: this._bind(getWhatsAppConversationalAutomation),
    setWhatsAppConversationalAutomation: this._bind(setWhatsAppConversationalAutomation),
    deleteWhatsAppConversationalAutomation: this._bind(deleteWhatsAppConversationalAutomation),
    getWhatsAppBusinessProfile: this._bind(getWhatsAppBusinessProfile),
    updateWhatsAppBusinessProfile: this._bind(updateWhatsAppBusinessProfile),
    uploadWhatsAppProfilePhoto: this._bind(uploadWhatsAppProfilePhoto),
    getWhatsAppDisplayName: this._bind(getWhatsAppDisplayName),
    updateWhatsAppDisplayName: this._bind(updateWhatsAppDisplayName),
    getWhatsappBusinessUsername: this._bind(getWhatsappBusinessUsername),
    setWhatsappBusinessUsername: this._bind(setWhatsappBusinessUsername),
    deleteWhatsappBusinessUsername: this._bind(deleteWhatsappBusinessUsername),
    getWhatsappBusinessUsernameSuggestions: this._bind(getWhatsappBusinessUsernameSuggestions),
    getWhatsAppBlockStatus: this._bind(getWhatsAppBlockStatus),
    getWhatsAppBlockedUsers: this._bind(getWhatsAppBlockedUsers),
    blockWhatsAppUsers: this._bind(blockWhatsAppUsers),
    unblockWhatsAppUsers: this._bind(unblockWhatsAppUsers),
    listWhatsAppAccountEvents: this._bind(listWhatsAppAccountEvents),
    getWhatsAppDataset: this._bind(getWhatsAppDataset),
    createWhatsAppDataset: this._bind(createWhatsAppDataset),
    listWhatsAppGroupChats: this._bind(listWhatsAppGroupChats),
    createWhatsAppGroupChat: this._bind(createWhatsAppGroupChat),
    getWhatsAppGroupChat: this._bind(getWhatsAppGroupChat),
    updateWhatsAppGroupChat: this._bind(updateWhatsAppGroupChat),
    deleteWhatsAppGroupChat: this._bind(deleteWhatsAppGroupChat),
    addWhatsAppGroupParticipants: this._bind(addWhatsAppGroupParticipants),
    removeWhatsAppGroupParticipants: this._bind(removeWhatsAppGroupParticipants),
    createWhatsAppGroupInviteLink: this._bind(createWhatsAppGroupInviteLink),
    listWhatsAppGroupJoinRequests: this._bind(listWhatsAppGroupJoinRequests),
    approveWhatsAppGroupJoinRequests: this._bind(approveWhatsAppGroupJoinRequests),
    rejectWhatsAppGroupJoinRequests: this._bind(rejectWhatsAppGroupJoinRequests),
    listWhatsAppConversions: this._bind(listWhatsAppConversions),
    sendWhatsAppConversion: this._bind(sendWhatsAppConversion),
  };

  /**
   * API Keys API - Manage API keys
   */
  apiKeys = {
    verifyCredential: this._bind(verifyCredential),
    listApiKeys: this._bind(listApiKeys),
    createApiKey: this._bind(createApiKey),
    deleteApiKey: this._bind(deleteApiKey),
  };

  /**
   * feedback API
   */
  feedback = {
    submitFeedback: this._bind(submitFeedback),
  };

  /**
   * workspaces API
   */
  workspaces = {
    listWorkspaces: this._bind(listWorkspaces),
    createWorkspace: this._bind(createWorkspace),
    getWorkspace: this._bind(getWorkspace),
    updateWorkspace: this._bind(updateWorkspace),
    deleteWorkspace: this._bind(deleteWorkspace),
    createWorkspaceApiKey: this._bind(createWorkspaceApiKey),
  };

  /**
   * contentretention API
   */
  contentretention = {
    getContentRetention: this._bind(getContentRetention),
    updateContentRetention: this._bind(updateContentRetention),
  };

  /**
   * connectedapps API
   */
  connectedapps = {
    listConnectedApps: this._bind(listConnectedApps),
    revokeConnectedApp: this._bind(revokeConnectedApp),
  };

  /**
   * automations API
   */
  automations = {
    listAiProviderKeys: this._bind(listAiProviderKeys),
    updateAiProviderFallback: this._bind(updateAiProviderFallback),
    setAiProviderKey: this._bind(setAiProviderKey),
    deleteAiProviderKey: this._bind(deleteAiProviderKey),
    listAutomations: this._bind(listAutomations),
    createAutomation: this._bind(createAutomation),
    getAutomationCatalog: this._bind(getAutomationCatalog),
    listAutomationActions: this._bind(listAutomationActions),
    listAutomationChecks: this._bind(listAutomationChecks),
    listAutomationRuns: this._bind(listAutomationRuns),
    getAutomationRun: this._bind(getAutomationRun),
    testAutomation: this._bind(testAutomation),
    getAutomationTestSample: this._bind(getAutomationTestSample),
    previewAutomationDraft: this._bind(previewAutomationDraft),
    getAutomation: this._bind(getAutomation),
    updateAutomation: this._bind(updateAutomation),
    deleteAutomation: this._bind(deleteAutomation),
    activateAutomation: this._bind(activateAutomation),
    pauseAutomation: this._bind(pauseAutomation),
    takeOverAutomation: this._bind(takeOverAutomation),
    previewAutomation: this._bind(previewAutomation),
    listAutomationTemplates: this._bind(listAutomationTemplates),
    createAutomationTemplate: this._bind(createAutomationTemplate),
    getAutomationTemplate: this._bind(getAutomationTemplate),
    updateAutomationTemplate: this._bind(updateAutomationTemplate),
    deleteAutomationTemplate: this._bind(deleteAutomationTemplate),
    installAutomationTemplate: this._bind(installAutomationTemplate),
    getSharedAutomationTemplate: this._bind(getSharedAutomationTemplate),
    installSharedAutomationTemplate: this._bind(installSharedAutomationTemplate),
    getZernioAutomationTemplate: this._bind(getZernioAutomationTemplate),
    installZernioAutomationTemplate: this._bind(installZernioAutomationTemplate),
    getAutomationControls: this._bind(getAutomationControls),
    updateAutomationControls: this._bind(updateAutomationControls),
    updateAutomationAdAccountControls: this._bind(updateAutomationAdAccountControls),
    listAutomationApprovals: this._bind(listAutomationApprovals),
    getAutomationApproval: this._bind(getAutomationApproval),
    approveAutomationApproval: this._bind(approveAutomationApproval),
    rejectAutomationApproval: this._bind(rejectAutomationApproval),
    backtestAutomationDraft: this._bind(backtestAutomationDraft),
    backtestAutomation: this._bind(backtestAutomation),
  };

  /**
   * Invites API - Team invitations
   */
  invites = {
    createInviteToken: this._bind(createInviteToken),
  };

  /**
   * Connect API - OAuth connection flows
   */
  connect = {
    createPlatformInvite: this._bind(createPlatformInvite),
    getConnectUrl: this._bind(getConnectUrl),
    handleOAuthCallback: this._bind(handleOAuthCallback),
    connectAds: this._bind(connectAds),
    completeMetaAdsBusinessLogin: this._bind(completeMetaAdsBusinessLogin),
    getShopifyConnectUrl: this._bind(getShopifyConnectUrl),
    connectShopifyWithToken: this._bind(connectShopifyWithToken),
    getGoogleAnalyticsConnectUrl: this._bind(getGoogleAnalyticsConnectUrl),
    listGoogleAnalyticsProperties: this._bind(listGoogleAnalyticsProperties),
    selectGoogleAnalyticsProperty: this._bind(selectGoogleAnalyticsProperty),
    getGoogleSearchConsoleConnectUrl: this._bind(getGoogleSearchConsoleConnectUrl),
    listGoogleSearchConsoleSites: this._bind(listGoogleSearchConsoleSites),
    selectGoogleSearchConsoleSite: this._bind(selectGoogleSearchConsoleSite),
    getCampaignManagerConnectUrl: this._bind(getCampaignManagerConnectUrl),
    listCampaignManagerProfiles: this._bind(listCampaignManagerProfiles),
    selectCampaignManagerProfile: this._bind(selectCampaignManagerProfile),
    getAmazonAdsConnectUrl: this._bind(getAmazonAdsConnectUrl),
    getHubSpotConnectUrl: this._bind(getHubSpotConnectUrl),
    getGohighlevelConnectUrl: this._bind(getGohighlevelConnectUrl),
    getSalesforceConnectUrl: this._bind(getSalesforceConnectUrl),
    getStripeConnectUrl: this._bind(getStripeConnectUrl),
    getWordPressAuthUrl: this._bind(getWordPressAuthUrl),
    getWixConnectUrl: this._bind(getWixConnectUrl),
    getWebflowConnectUrl: this._bind(getWebflowConnectUrl),
    connectWebflowWithSiteToken: this._bind(connectWebflowWithSiteToken),
    getEmailConnectUrl: this._bind(getEmailConnectUrl),
    connectWordPressWithApplicationPassword: this._bind(connectWordPressWithApplicationPassword),
    configureTikTokAdsBrandIdentity: this._bind(configureTikTokAdsBrandIdentity),
    listInstagramPages: this._bind(listInstagramPages),
    selectInstagramAccount: this._bind(selectInstagramAccount),
    listGoogleBusinessCategories: this._bind(listGoogleBusinessCategories),
    getConnectHandoff: this._bind(getConnectHandoff),
    getConnectWelcomeScreen: this._bind(getConnectWelcomeScreen),
    updateConnectWelcomeScreen: this._bind(updateConnectWelcomeScreen),
    listConnectCustomDomains: this._bind(listConnectCustomDomains),
    createConnectCustomDomain: this._bind(createConnectCustomDomain),
    getConnectCustomDomain: this._bind(getConnectCustomDomain),
    updateConnectCustomDomain: this._bind(updateConnectCustomDomain),
    deleteConnectCustomDomain: this._bind(deleteConnectCustomDomain),
    verifyConnectCustomDomain: this._bind(verifyConnectCustomDomain),
    listOAuthApps: this._bind(listOAuthApps),
    createOAuthApp: this._bind(createOAuthApp),
    getOAuthApp: this._bind(getOAuthApp),
    updateOAuthApp: this._bind(updateOAuthApp),
    deleteOAuthApp: this._bind(deleteOAuthApp),
    testOAuthApp: this._bind(testOAuthApp),
    getPendingOAuthData: this._bind(getPendingOAuthData),
    connectOpenAIAdsCredentials: this._bind(connectOpenAiAdsCredentials),
    connectAppLovinAdsCredentials: this._bind(connectAppLovinAdsCredentials),
    connectSnapchatAdsCredentials: this._bind(connectSnapchatAdsCredentials),
    connectKlaviyoCredentials: this._bind(connectKlaviyoCredentials),
    connectMailchimpCredentials: this._bind(connectMailchimpCredentials),
    connectPaddleCredentials: this._bind(connectPaddleCredentials),
    connectChargebeeCredentials: this._bind(connectChargebeeCredentials),
    connectCustomEndpointCredentials: this._bind(connectCustomEndpointCredentials),
    connectAttentiveCredentials: this._bind(connectAttentiveCredentials),
    connectImpactCredentials: this._bind(connectImpactCredentials),
    connectAwinCredentials: this._bind(connectAwinCredentials),
    connectTradeDeskAdsCredentials: this._bind(connectTradeDeskAdsCredentials),
    connectTradeDeskAdsPartner: this._bind(connectTradeDeskAdsPartner),
    connectTaboolaAdsCredentials: this._bind(connectTaboolaAdsCredentials),
    connectOutbrainAdsCredentials: this._bind(connectOutbrainAdsCredentials),
    connectCriteoAdsCredentials: this._bind(connectCriteoAdsCredentials),
    connectSpotifyAdsCredentials: this._bind(connectSpotifyAdsCredentials),
    connectQuoraAdsCredentials: this._bind(connectQuoraAdsCredentials),
    connectNextdoorAdsCredentials: this._bind(connectNextdoorAdsCredentials),
    connectAdRollAdsCredentials: this._bind(connectAdRollAdsCredentials),
    connectWhopAdsCredentials: this._bind(connectWhopAdsCredentials),
    connectWhatsAppCredentials: this._bind(connectWhatsAppCredentials),
    listWhatsAppPhoneNumbers: this._bind(listWhatsAppPhoneNumbers),
    completeWhatsAppPhoneSelection: this._bind(completeWhatsAppPhoneSelection),
    connectWhatsAppEmbeddedSignup: this._bind(connectWhatsAppEmbeddedSignup),
    getWhatsAppSdkConfig: this._bind(getWhatsAppSdkConfig),
    connectDiscordChannel: this._bind(connectDiscordChannel),
    listSlackChannels: this._bind(listSlackChannels),
    connectSlackChannel: this._bind(connectSlackChannel),
    connectLineCredentials: this._bind(connectLineCredentials),
    getWechatConnectUrl: this._bind(getWechatConnectUrl),
    connectWechatCredentials: this._bind(connectWechatCredentials),
    getWechatIpWhitelist: this._bind(getWechatIpWhitelist),
    getPageWebhookSubscription: this._bind(getPageWebhookSubscription),
    resyncPageWebhookSubscription: this._bind(resyncPageWebhookSubscription),
    getFacebookPages: this._bind(getFacebookPages),
    updateFacebookPage: this._bind(updateFacebookPage),
    getLinkedInOrganizations: this._bind(getLinkedInOrganizations),
    updateLinkedInOrganization: this._bind(updateLinkedInOrganization),
    getPinterestBoards: this._bind(getPinterestBoards),
    updatePinterestBoards: this._bind(updatePinterestBoards),
    createPinterestBoard: this._bind(createPinterestBoard),
    getYoutubeCaptions: this._bind(getYoutubeCaptions),
    getYoutubePlaylists: this._bind(getYoutubePlaylists),
    createYoutubePlaylist: this._bind(createYoutubePlaylist),
    updateYoutubeDefaultPlaylist: this._bind(updateYoutubeDefaultPlaylist),
    getGmbLocations: this._bind(getGmbLocations),
    updateGmbLocation: this._bind(updateGmbLocation),
    createGoogleBusinessLocation: this._bind(createGoogleBusinessLocation),
    searchGoogleBusinessLocations: this._bind(searchGoogleBusinessLocations),
    assignGoogleBusinessLocation: this._bind(assignGoogleBusinessLocation),
    getRedditSubreddits: this._bind(getRedditSubreddits),
    updateRedditSubreddits: this._bind(updateRedditSubreddits),
    getSubredditRules: this._bind(getSubredditRules),
    voteRedditThing: this._bind(voteRedditThing),
    getRedditFlairs: this._bind(getRedditFlairs),
    setRedditPostFlair: this._bind(setRedditPostFlair),
    startMicrosoftAdminConsent: this._bind(startMicrosoftAdminConsent),
    createGoogleOrgConnection: this._bind(createGoogleOrgConnection),
    createMicrosoftOrgConnection: this._bind(createMicrosoftOrgConnection),
    listOrgConnections: this._bind(listOrgConnections),
    getOrgConnection: this._bind(getOrgConnection),
    updateOrgConnection: this._bind(updateOrgConnection),
    deleteOrgConnection: this._bind(deleteOrgConnection),
    verifyOrgConnection: this._bind(verifyOrgConnection),
    listOrgConnectionUsers: this._bind(listOrgConnectionUsers),
    addOrgConnectionMailbox: this._bind(addOrgConnectionMailbox),
    facebook: {
      listFacebookPages: this._bind(listFacebookPages),
      selectFacebookPage: this._bind(selectFacebookPage),
    },
    googleBusiness: {
      listGoogleBusinessLocations: this._bind(listGoogleBusinessLocations),
      selectGoogleBusinessLocation: this._bind(selectGoogleBusinessLocation),
    },
    linkedin: {
      listLinkedInOrganizations: this._bind(listLinkedInOrganizations),
      selectLinkedInOrganization: this._bind(selectLinkedInOrganization),
    },
    pinterest: {
      listPinterestBoardsForSelection: this._bind(listPinterestBoardsForSelection),
      selectPinterestBoard: this._bind(selectPinterestBoard),
    },
    snapchat: {
      listSnapchatProfiles: this._bind(listSnapchatProfiles),
      selectSnapchatProfile: this._bind(selectSnapchatProfile),
    },
    bluesky: {
      connectBlueskyCredentials: this._bind(connectBlueskyCredentials),
    },
    telegram: {
      getTelegramConnectStatus: this._bind(getTelegramConnectStatus),
      initiateTelegramConnect: this._bind(initiateTelegramConnect),
      completeTelegramConnect: this._bind(completeTelegramConnect),
    },
  };

  /**
   * adaccounts API
   */
  adaccounts = {
    createZernioManagedAdAccount: this._bind(createZernioManagedAdAccount),
    getManagedAdAccountPage: this._bind(getManagedAdAccountPage),
    connectManagedAdAccountPage: this._bind(connectManagedAdAccountPage),
    checkManagedAdAccountPage: this._bind(checkManagedAdAccountPage),
    createManagedAdAccountPagePortfolio: this._bind(createManagedAdAccountPagePortfolio),
    getManagedMerchantCenter: this._bind(getManagedMerchantCenter),
    startManagedMerchantCenter: this._bind(startManagedMerchantCenter),
    checkManagedMerchantCenter: this._bind(checkManagedMerchantCenter),
    connectManagedAdAccountConversions: this._bind(connectManagedAdAccountConversions),
    getAdComments: this._bind(getAdComments),
    replyToAdComment: this._bind(replyToAdComment),
    hideAdComment: this._bind(hideAdComment),
    deleteAdComment: this._bind(deleteAdComment),
    listAdsBusinessCenters: this._bind(listAdsBusinessCenters),
    getAdsActivityLog: this._bind(getAdsActivityLog),
    listAdStudies: this._bind(listAdStudies),
    listAdsInstagramAccounts: this._bind(listAdsInstagramAccounts),
    listAdsInstagramPosts: this._bind(listAdsInstagramPosts),
    listAdvertisableApplications: this._bind(listAdvertisableApplications),
    getIosFourteenCampaignLimits: this._bind(getIosFourteenCampaignLimits),
    listMetaBusinesses: this._bind(listMetaBusinesses),
    listMetaBusinessUsers: this._bind(listMetaBusinessUsers),
    listPageUsers: this._bind(listPageUsers),
    assignPageUser: this._bind(assignPageUser),
    removePageUser: this._bind(removePageUser),
    listAdLabels: this._bind(listAdLabels),
    createAdLabel: this._bind(createAdLabel),
    updateAdLabel: this._bind(updateAdLabel),
    removeAdLabel: this._bind(removeAdLabel),
    attachAdLabel: this._bind(attachAdLabel),
    detachAdLabel: this._bind(detachAdLabel),
    listHighDemandPeriods: this._bind(listHighDemandPeriods),
    createHighDemandPeriod: this._bind(createHighDemandPeriod),
    listValueRuleSets: this._bind(listValueRuleSets),
    createValueRuleSet: this._bind(createValueRuleSet),
    getValueRuleSet: this._bind(getValueRuleSet),
    updateValueRuleSet: this._bind(updateValueRuleSet),
    deleteValueRuleSet: this._bind(deleteValueRuleSet),
    listAdNegativeKeywordLists: this._bind(listAdNegativeKeywordLists),
    createAdNegativeKeywordList: this._bind(createAdNegativeKeywordList),
    getAdNegativeKeywordList: this._bind(getAdNegativeKeywordList),
    updateAdNegativeKeywordList: this._bind(updateAdNegativeKeywordList),
    deleteAdNegativeKeywordList: this._bind(deleteAdNegativeKeywordList),
    replaceAdNegativeKeywordListKeywords: this._bind(replaceAdNegativeKeywordListKeywords),
    editAdNegativeKeywordListKeywords: this._bind(editAdNegativeKeywordListKeywords),
    listAccountCallouts: this._bind(listAccountCallouts),
    addAccountCallouts: this._bind(addAccountCallouts),
    updateAccountCallouts: this._bind(updateAccountCallouts),
    removeAccountCallout: this._bind(removeAccountCallout),
    listAccountSitelinks: this._bind(listAccountSitelinks),
    addAccountSitelinks: this._bind(addAccountSitelinks),
    updateAccountSitelinks: this._bind(updateAccountSitelinks),
    removeAccountSitelink: this._bind(removeAccountSitelink),
    listAccountStructuredSnippets: this._bind(listAccountStructuredSnippets),
    addAccountStructuredSnippets: this._bind(addAccountStructuredSnippets),
    updateAccountStructuredSnippets: this._bind(updateAccountStructuredSnippets),
    removeAccountStructuredSnippet: this._bind(removeAccountStructuredSnippet),
    listAccountCallAssets: this._bind(listAccountCallAssets),
    addAccountCallAssets: this._bind(addAccountCallAssets),
    updateAccountCallAssets: this._bind(updateAccountCallAssets),
    removeAccountCallAsset: this._bind(removeAccountCallAsset),
    getAdAccountHierarchy: this._bind(getAdAccountHierarchy),
    inviteAdAccountToManager: this._bind(inviteAdAccountToManager),
    updateAdAccountManagerLink: this._bind(updateAdAccountManagerLink),
    getAdAccountBilling: this._bind(getAdAccountBilling),
    setUpAdAccountBilling: this._bind(setUpAdAccountBilling),
    listAdAccountUserInvitations: this._bind(listAdAccountUserInvitations),
    inviteAdAccountUser: this._bind(inviteAdAccountUser),
    revokeAdAccountUserInvitation: this._bind(revokeAdAccountUserInvitation),
    listAdAccountUserInvitationApprovals: this._bind(listAdAccountUserInvitationApprovals),
    withdrawAdAccountUserInvitationApproval: this._bind(withdrawAdAccountUserInvitationApproval),
    listAdAccountUsers: this._bind(listAdAccountUsers),
    assignAdAccountUser: this._bind(assignAdAccountUser),
    removeAdAccountUser: this._bind(removeAdAccountUser),
    getAdAccountFinance: this._bind(getAdAccountFinance),
    getAdAccountHealth: this._bind(getAdAccountHealth),
    getAdAccountLiveEntities: this._bind(getAdAccountLiveEntities),
    createAdAccount: this._bind(createAdAccount),
    listAdAccounts: this._bind(listAdAccounts),
    updateAdAccount: this._bind(updateAdAccount),
    getManagedAdsEnrollment: this._bind(getManagedAdsEnrollment),
    createManagedAdsEnrollment: this._bind(createManagedAdsEnrollment),
    updateManagedAdsEnrollment: this._bind(updateManagedAdsEnrollment),
    verifyManagedAdsContactEmail: this._bind(verifyManagedAdsContactEmail),
    resendManagedAdsVerification: this._bind(resendManagedAdsVerification),
    changeManagedAdsContactEmail: this._bind(changeManagedAdsContactEmail),
    answerManagedAdsInfoRequest: this._bind(answerManagedAdsInfoRequest),
    prefillManagedAdsEnrollment: this._bind(prefillManagedAdsEnrollment),
    createManagedAdsDocumentUpload: this._bind(createManagedAdsDocumentUpload),
    askManagedAdsOwner: this._bind(askManagedAdsOwner),
    getManagedAdsCapabilities: this._bind(getManagedAdsCapabilities),
    getManagedAppAuthorization: this._bind(getManagedAppAuthorization),
    listManagedAdReviews: this._bind(listManagedAdReviews),
    disputeManagedAdReview: this._bind(disputeManagedAdReview),
    recheckManagedAdReview: this._bind(recheckManagedAdReview),
    getAdBudget: this._bind(getAdBudget),
    getAdSpendStatement: this._bind(getAdSpendStatement),
    setManagedAdAccountMonthlyCap: this._bind(setManagedAdAccountMonthlyCap),
    pauseManagedAdAccount: this._bind(pauseManagedAdAccount),
    resumeManagedAdAccount: this._bind(resumeManagedAdAccount),
    stopManagedAdAccountSpend: this._bind(stopManagedAdAccountSpend),
    keepManagedAdAccount: this._bind(keepManagedAdAccount),
    closeManagedAdAccount: this._bind(closeManagedAdAccount),
    getDsaDefaults: this._bind(getDsaDefaults),
    getDsaRecommendations: this._bind(getDsaRecommendations),
    listCustomConversions: this._bind(listCustomConversions),
    createCustomConversion: this._bind(createCustomConversion),
    listTikTokAdPixels: this._bind(listTikTokAdPixels),
  };

  /**
   * gmbverifications API
   */
  gmbverifications = {
    getGoogleBusinessVerifications: this._bind(getGoogleBusinessVerifications),
    startGoogleBusinessVerification: this._bind(startGoogleBusinessVerification),
    fetchGoogleBusinessVerificationOptions: this._bind(fetchGoogleBusinessVerificationOptions),
    completeGoogleBusinessVerification: this._bind(completeGoogleBusinessVerification),
  };

  /**
   * gmbfoodmenus API
   */
  gmbfoodmenus = {
    getGoogleBusinessFoodMenus: this._bind(getGoogleBusinessFoodMenus),
    updateGoogleBusinessFoodMenus: this._bind(updateGoogleBusinessFoodMenus),
  };

  /**
   * gmblocationdetails API
   */
  gmblocationdetails = {
    getGoogleBusinessLocationDetails: this._bind(getGoogleBusinessLocationDetails),
    updateGoogleBusinessLocationDetails: this._bind(updateGoogleBusinessLocationDetails),
  };

  /**
   * gmbmedia API
   */
  gmbmedia = {
    listGoogleBusinessMedia: this._bind(listGoogleBusinessMedia),
    createGoogleBusinessMedia: this._bind(createGoogleBusinessMedia),
    deleteGoogleBusinessMedia: this._bind(deleteGoogleBusinessMedia),
  };

  /**
   * gmbattributes API
   */
  gmbattributes = {
    getGmbAttributeMetadata: this._bind(getGmbAttributeMetadata),
    getGoogleBusinessAttributes: this._bind(getGoogleBusinessAttributes),
    updateGoogleBusinessAttributes: this._bind(updateGoogleBusinessAttributes),
  };

  /**
   * gmbplaceactions API
   */
  gmbplaceactions = {
    listGoogleBusinessPlaceActions: this._bind(listGoogleBusinessPlaceActions),
    createGoogleBusinessPlaceAction: this._bind(createGoogleBusinessPlaceAction),
    deleteGoogleBusinessPlaceAction: this._bind(deleteGoogleBusinessPlaceAction),
    updateGoogleBusinessPlaceAction: this._bind(updateGoogleBusinessPlaceAction),
  };

  /**
   * gmbservices API
   */
  gmbservices = {
    getGoogleBusinessServices: this._bind(getGoogleBusinessServices),
    updateGoogleBusinessServices: this._bind(updateGoogleBusinessServices),
  };

  /**
   * conversions API
   */
  conversions = {
    testCustomEndpoint: this._bind(testCustomEndpoint),
    createFacebookDataset: this._bind(createFacebookDataset),
    getConversionsQuality: this._bind(getConversionsQuality),
    sendConversions: this._bind(sendConversions),
    adjustConversions: this._bind(adjustConversions),
    listConversionActions: this._bind(listConversionActions),
    createConversionAction: this._bind(createConversionAction),
    listAdConversionGoals: this._bind(listAdConversionGoals),
    updateAdConversionGoals: this._bind(updateAdConversionGoals),
    updateConversionAction: this._bind(updateConversionAction),
    listCustomConversionGoals: this._bind(listCustomConversionGoals),
    createCustomConversionGoal: this._bind(createCustomConversionGoal),
    updateCustomConversionGoal: this._bind(updateCustomConversionGoal),
    removeCustomConversionGoal: this._bind(removeCustomConversionGoal),
    listEvents: this._bind(listEvents),
    sendEvents: this._bind(sendEvents),
    getConversionPaths: this._bind(getConversionPaths),
    getSurveyAnswers: this._bind(getSurveyAnswers),
    getLtvCohorts: this._bind(getLtvCohorts),
    getEventsAccuracy: this._bind(getEventsAccuracy),
    getEventsOverview: this._bind(getEventsOverview),
    getEventsOverviewDaily: this._bind(getEventsOverviewDaily),
    listEventNames: this._bind(listEventNames),
    getEvent: this._bind(getEvent),
    restateEvent: this._bind(restateEvent),
    retractEvent: this._bind(retractEvent),
    listEventDestinations: this._bind(listEventDestinations),
    createEventDestination: this._bind(createEventDestination),
    deleteEventDestination: this._bind(deleteEventDestination),
    listForwardingRules: this._bind(listForwardingRules),
    createForwardingRule: this._bind(createForwardingRule),
    updateForwardingRule: this._bind(updateForwardingRule),
    deleteForwardingRule: this._bind(deleteForwardingRule),
    listTrackingSites: this._bind(listTrackingSites),
    createTrackingSite: this._bind(createTrackingSite),
    getTrackingSite: this._bind(getTrackingSite),
    updateTrackingSite: this._bind(updateTrackingSite),
    deleteTrackingSite: this._bind(deleteTrackingSite),
    rotateTrackingSiteKey: this._bind(rotateTrackingSiteKey),
    checkTrackingSiteProxy: this._bind(checkTrackingSiteProxy),
    checkTrackingSiteTag: this._bind(checkTrackingSiteTag),
    getTrackingSiteDnsSetup: this._bind(getTrackingSiteDnsSetup),
    checkTrackingSiteHostname: this._bind(checkTrackingSiteHostname),
    installTrackingSiteWithTagManager: this._bind(installTrackingSiteWithTagManager),
    retryTrackingSiteInstall: this._bind(retryTrackingSiteInstall),
    sendTrackingSiteInstallEmail: this._bind(sendTrackingSiteInstallEmail),
    listTrackingSiteRecentHits: this._bind(listTrackingSiteRecentHits),
    listTrackingSiteSeenEvents: this._bind(listTrackingSiteSeenEvents),
    listTrackingSiteAdClicks: this._bind(listTrackingSiteAdClicks),
    listTrackingSiteAdAccounts: this._bind(listTrackingSiteAdAccounts),
    linkTrackingSiteAdAccount: this._bind(linkTrackingSiteAdAccount),
    listTagManagerContainers: this._bind(listTagManagerContainers),
    listAdConversionDestinations: this._bind(listAdConversionDestinations),
    createAdConversionDestination: this._bind(createAdConversionDestination),
    getAdConversionDestination: this._bind(getAdConversionDestination),
    updateAdConversionDestination: this._bind(updateAdConversionDestination),
    deleteAdConversionDestination: this._bind(deleteAdConversionDestination),
    listAdConversionAssociations: this._bind(listAdConversionAssociations),
    addAdConversionAssociations: this._bind(addAdConversionAssociations),
    removeAdConversionAssociations: this._bind(removeAdConversionAssociations),
    getAdConversionMetrics: this._bind(getAdConversionMetrics),
    listAdCustomConversions: this._bind(listAdCustomConversions),
    createAdCustomConversion: this._bind(createAdCustomConversion),
    listConversionDestinations: this._bind(listConversionDestinations),
    createConversionDestination: this._bind(createConversionDestination),
    getConversionDestination: this._bind(getConversionDestination),
    updateConversionDestination: this._bind(updateConversionDestination),
    deleteConversionDestination: this._bind(deleteConversionDestination),
    listConversionAssociations: this._bind(listConversionAssociations),
    addConversionAssociations: this._bind(addConversionAssociations),
    removeConversionAssociations: this._bind(removeConversionAssociations),
    getConversionMetrics: this._bind(getConversionMetrics),
  };

  /**
   * accountsettings API
   */
  accountsettings = {
    getFacebookPageInfo: this._bind(getFacebookPageInfo),
    updateFacebookPageInfo: this._bind(updateFacebookPageInfo),
    getFacebookPageImages: this._bind(getFacebookPageImages),
    updateFacebookPageImages: this._bind(updateFacebookPageImages),
    listFacebookAlbums: this._bind(listFacebookAlbums),
    listFacebookBlockedUsers: this._bind(listFacebookBlockedUsers),
    blockFacebookUser: this._bind(blockFacebookUser),
    unblockFacebookUser: this._bind(unblockFacebookUser),
    getMessengerMenu: this._bind(getMessengerMenu),
    setMessengerMenu: this._bind(setMessengerMenu),
    deleteMessengerMenu: this._bind(deleteMessengerMenu),
    getMessengerGetStarted: this._bind(getMessengerGetStarted),
    setMessengerGetStarted: this._bind(setMessengerGetStarted),
    deleteMessengerGetStarted: this._bind(deleteMessengerGetStarted),
    getMessengerGreeting: this._bind(getMessengerGreeting),
    setMessengerGreeting: this._bind(setMessengerGreeting),
    deleteMessengerGreeting: this._bind(deleteMessengerGreeting),
    getMessengerIceBreakers: this._bind(getMessengerIceBreakers),
    setMessengerIceBreakers: this._bind(setMessengerIceBreakers),
    deleteMessengerIceBreakers: this._bind(deleteMessengerIceBreakers),
    getInstagramIceBreakers: this._bind(getInstagramIceBreakers),
    setInstagramIceBreakers: this._bind(setInstagramIceBreakers),
    deleteInstagramIceBreakers: this._bind(deleteInstagramIceBreakers),
    getTelegramCommands: this._bind(getTelegramCommands),
    setTelegramCommands: this._bind(setTelegramCommands),
    deleteTelegramCommands: this._bind(deleteTelegramCommands),
    getWechatServerConfig: this._bind(getWechatServerConfig),
  };

  /**
   * instagram API
   */
  instagram = {
    listInstagramStories: this._bind(listInstagramStories),
    getInstagramPublishingLimit: this._bind(getInstagramPublishingLimit),
    searchInstagramAudio: this._bind(searchInstagramAudio),
    getInstagramAudio: this._bind(getInstagramAudio),
    getInstagramBusinessDiscovery: this._bind(getInstagramBusinessDiscovery),
    searchInstagramHashtag: this._bind(searchInstagramHashtag),
    listInstagramMediaCollaborators: this._bind(listInstagramMediaCollaborators),
    listInstagramLiveMedia: this._bind(listInstagramLiveMedia),
    listInstagramTaggedMedia: this._bind(listInstagramTaggedMedia),
    listInstagramCollaborationInvites: this._bind(listInstagramCollaborationInvites),
    respondToInstagramCollaborationInvite: this._bind(respondToInstagramCollaborationInvite),
    getInstagramMentionedMedia: this._bind(getInstagramMentionedMedia),
    getInstagramMentionedComment: this._bind(getInstagramMentionedComment),
    getInstagramStoryInsights: this._bind(getInstagramStoryInsights),
  };

  /**
   * crm API
   */
  crm = {
    searchCrmContacts: this._bind(searchCrmContacts),
    createCrmContact: this._bind(createCrmContact),
    getCrmContact: this._bind(getCrmContact),
    updateCrmContact: this._bind(updateCrmContact),
    createCrmActivity: this._bind(createCrmActivity),
    listCrmDeals: this._bind(listCrmDeals),
    getCrmDeal: this._bind(getCrmDeal),
    updateCrmDeal: this._bind(updateCrmDeal),
    listCrmOwners: this._bind(listCrmOwners),
  };

  /**
   * discord API
   */
  discord = {
    getDiscordSettings: this._bind(getDiscordSettings),
    updateDiscordSettings: this._bind(updateDiscordSettings),
    getDiscordChannels: this._bind(getDiscordChannels),
    sendDiscordDirectMessage: this._bind(sendDiscordDirectMessage),
    listDiscordGuildRoles: this._bind(listDiscordGuildRoles),
    createDiscordGuildRole: this._bind(createDiscordGuildRole),
    editDiscordGuildRole: this._bind(editDiscordGuildRole),
    deleteDiscordGuildRole: this._bind(deleteDiscordGuildRole),
    listDiscordGuildMembers: this._bind(listDiscordGuildMembers),
    searchDiscordGuildMembers: this._bind(searchDiscordGuildMembers),
    getDiscordGuildMember: this._bind(getDiscordGuildMember),
    addDiscordMemberRole: this._bind(addDiscordMemberRole),
    removeDiscordMemberRole: this._bind(removeDiscordMemberRole),
    deleteDiscordMessage: this._bind(deleteDiscordMessage),
    crosspostDiscordMessage: this._bind(crosspostDiscordMessage),
    createDiscordThread: this._bind(createDiscordThread),
    listDiscordPinnedMessages: this._bind(listDiscordPinnedMessages),
    pinDiscordMessage: this._bind(pinDiscordMessage),
    unpinDiscordMessage: this._bind(unpinDiscordMessage),
    listDiscordScheduledEvents: this._bind(listDiscordScheduledEvents),
    createDiscordScheduledEvent: this._bind(createDiscordScheduledEvent),
    getDiscordScheduledEvent: this._bind(getDiscordScheduledEvent),
    updateDiscordScheduledEvent: this._bind(updateDiscordScheduledEvent),
    deleteDiscordScheduledEvent: this._bind(deleteDiscordScheduledEvent),
  };

  /**
   * slack API
   */
  slack = {
    listSlackMembers: this._bind(listSlackMembers),
  };

  /**
   * Queue API - Manage posting queue
   */
  queue = {
    listQueueSlots: this._bind(listQueueSlots),
    createQueueSlot: this._bind(createQueueSlot),
    updateQueueSlot: this._bind(updateQueueSlot),
    deleteQueueSlot: this._bind(deleteQueueSlot),
    previewQueue: this._bind(previewQueue),
    getNextQueueSlot: this._bind(getNextQueueSlot),
  };

  /**
   * Webhooks API - Configure event webhooks
   */
  webhooks = {
    getWebhookSettings: this._bind(getWebhookSettings),
    createWebhookSettings: this._bind(createWebhookSettings),
    updateWebhookSettings: this._bind(updateWebhookSettings),
    deleteWebhookSettings: this._bind(deleteWebhookSettings),
    getWebhookLogs: this._bind(getWebhookLogs),
    redeliverWebhookEvent: this._bind(redeliverWebhookEvent),
    testWebhook: this._bind(testWebhook),
    getWebhookLogFacets: this._bind(getWebhookLogFacets),
    getWebhookLogHistogram: this._bind(getWebhookLogHistogram),
    getWebhookDeliveryStats: this._bind(getWebhookDeliveryStats),
  };

  /**
   * Logs API - Publishing logs
   */
  logs = {
    exportLogs: this._bind(exportLogs),
    getLogFacets: this._bind(getLogFacets),
    getLogHistogram: this._bind(getLogHistogram),
    listLogs: this._bind(listLogs),
  };

  /**
   * email API
   */
  email = {
    listEmailThreads: this._bind(listEmailThreads),
    getEmailThread: this._bind(getEmailThread),
    updateEmailThread: this._bind(updateEmailThread),
    listEmailMessages: this._bind(listEmailMessages),
    sendEmailMessage: this._bind(sendEmailMessage),
    listScheduledEmails: this._bind(listScheduledEmails),
    getScheduledEmail: this._bind(getScheduledEmail),
    cancelScheduledEmail: this._bind(cancelScheduledEmail),
    getEmailMessage: this._bind(getEmailMessage),
    updateEmailMessage: this._bind(updateEmailMessage),
    trashEmailMessage: this._bind(trashEmailMessage),
    replyEmailMessage: this._bind(replyEmailMessage),
    forwardEmailMessage: this._bind(forwardEmailMessage),
    listEmailDrafts: this._bind(listEmailDrafts),
    createEmailDraft: this._bind(createEmailDraft),
    getEmailDraft: this._bind(getEmailDraft),
    updateEmailDraft: this._bind(updateEmailDraft),
    deleteEmailDraft: this._bind(deleteEmailDraft),
    sendEmailDraft: this._bind(sendEmailDraft),
    listEmailFolders: this._bind(listEmailFolders),
    discoverImapSettings: this._bind(discoverImapSettings),
    createImapAccount: this._bind(createImapAccount),
    listEmailLabels: this._bind(listEmailLabels),
    createEmailLabel: this._bind(createEmailLabel),
    listEmailSendAs: this._bind(listEmailSendAs),
    declareEmailSendAs: this._bind(declareEmailSendAs),
    deleteEmailSendAs: this._bind(deleteEmailSendAs),
    listEmailSharedMailboxes: this._bind(listEmailSharedMailboxes),
    addEmailSharedMailbox: this._bind(addEmailSharedMailbox),
    listEmailSignatures: this._bind(listEmailSignatures),
    createEmailSignature: this._bind(createEmailSignature),
    importEmailSignatures: this._bind(importEmailSignatures),
    getEmailSignature: this._bind(getEmailSignature),
    updateEmailSignature: this._bind(updateEmailSignature),
    deleteEmailSignature: this._bind(deleteEmailSignature),
    deleteEmailLabel: this._bind(deleteEmailLabel),
    downloadEmailAttachment: this._bind(downloadEmailAttachment),
  };

  /**
   * calendar API
   */
  calendar = {
    listCalendars: this._bind(listCalendars),
    listCalendarEvents: this._bind(listCalendarEvents),
    createCalendarEvent: this._bind(createCalendarEvent),
    getCalendarEvent: this._bind(getCalendarEvent),
    updateCalendarEvent: this._bind(updateCalendarEvent),
    deleteCalendarEvent: this._bind(deleteCalendarEvent),
    listCalendarEventInstances: this._bind(listCalendarEventInstances),
    rsvpCalendarEvent: this._bind(rsvpCalendarEvent),
    calendarFreeBusy: this._bind(calendarFreeBusy),
    calendarAvailability: this._bind(calendarAvailability),
  };

  /**
   * files API
   */
  files = {
    listFiles: this._bind(listFiles),
    uploadFile: this._bind(uploadFile),
    createFolder: this._bind(createFolder),
    createFilePickerSession: this._bind(createFilePickerSession),
    getFile: this._bind(getFile),
    updateFile: this._bind(updateFile),
    trashFile: this._bind(trashFile),
    downloadFile: this._bind(downloadFile),
    getFileShareLink: this._bind(getFileShareLink),
  };

  /**
   * messages API
   */
  messages = {
    listInboxConversations: this._bind(listInboxConversations),
    createInboxConversation: this._bind(createInboxConversation),
    getInboxUnreadCount: this._bind(getInboxUnreadCount),
    searchInboxConversations: this._bind(searchInboxConversations),
    getInboxConversation: this._bind(getInboxConversation),
    updateInboxConversation: this._bind(updateInboxConversation),
    deleteInboxConversation: this._bind(deleteInboxConversation),
    getInboxConversationMessages: this._bind(getInboxConversationMessages),
    sendInboxMessage: this._bind(sendInboxMessage),
    editInboxMessage: this._bind(editInboxMessage),
    deleteInboxMessage: this._bind(deleteInboxMessage),
    sendTypingIndicator: this._bind(sendTypingIndicator),
    setConversationThreadControl: this._bind(setConversationThreadControl),
    getMessengerContact: this._bind(getMessengerContact),
    acceptConversationRequest: this._bind(acceptConversationRequest),
    listInboxLabels: this._bind(listInboxLabels),
    createInboxLabel: this._bind(createInboxLabel),
    deleteInboxLabel: this._bind(deleteInboxLabel),
    listConversationLabels: this._bind(listConversationLabels),
    addConversationLabel: this._bind(addConversationLabel),
    removeConversationLabel: this._bind(removeConversationLabel),
    markConversationRead: this._bind(markConversationRead),
    addMessageReaction: this._bind(addMessageReaction),
    removeMessageReaction: this._bind(removeMessageReaction),
    uploadMediaDirect: this._bind(uploadMediaDirect),
    getMessageAttachment: this._bind(getMessageAttachment),
  };

  /**
   * comments API
   */
  comments = {
    listInboxComments: this._bind(listInboxComments),
    getInboxPostComments: this._bind(getInboxPostComments),
    replyToInboxPost: this._bind(replyToInboxPost),
    deleteInboxComment: this._bind(deleteInboxComment),
    editInboxComment: this._bind(editInboxComment),
    setCommentModeration: this._bind(setCommentModeration),
    hideInboxComment: this._bind(hideInboxComment),
    unhideInboxComment: this._bind(unhideInboxComment),
    pinInboxComment: this._bind(pinInboxComment),
    unpinInboxComment: this._bind(unpinInboxComment),
    likeInboxComment: this._bind(likeInboxComment),
    unlikeInboxComment: this._bind(unlikeInboxComment),
    likePost: this._bind(likePost),
    unlikePost: this._bind(unlikePost),
    sendPrivateReplyToComment: this._bind(sendPrivateReplyToComment),
  };

  /**
   * twitterengagement API
   */
  twitterengagement = {
    retweetPost: this._bind(retweetPost),
    undoRetweet: this._bind(undoRetweet),
    bookmarkPost: this._bind(bookmarkPost),
    removeBookmark: this._bind(removeBookmark),
    followUser: this._bind(followUser),
    unfollowUser: this._bind(unfollowUser),
    searchTweets: this._bind(searchTweets),
    getTweet: this._bind(getTweet),
  };

  /**
   * mentions API
   */
  mentions = {
    listInboxMentions: this._bind(listInboxMentions),
    replyToMention: this._bind(replyToMention),
  };

  /**
   * reviews API
   */
  reviews = {
    listInboxReviews: this._bind(listInboxReviews),
    replyToInboxReview: this._bind(replyToInboxReview),
    deleteInboxReviewReply: this._bind(deleteInboxReviewReply),
  };

  /**
   * whatsappcalling API
   */
  whatsappcalling = {
    getWhatsAppCallingConfig: this._bind(getWhatsAppCallingConfig),
    enableWhatsAppCallingLegacy: this._bind(enableWhatsAppCallingLegacy),
    updateWhatsAppCallingLegacy: this._bind(updateWhatsAppCallingLegacy),
    disableWhatsAppCallingLegacy: this._bind(disableWhatsAppCallingLegacy),
    getWhatsAppCallPermissions: this._bind(getWhatsAppCallPermissions),
    initiateWhatsAppCall: this._bind(initiateWhatsAppCall),
    listWhatsAppCalls: this._bind(listWhatsAppCalls),
    getWhatsAppCall: this._bind(getWhatsAppCall),
    getWhatsAppCallRecording: this._bind(getWhatsAppCallRecording),
    getWhatsAppCallEstimate: this._bind(getWhatsAppCallEstimate),
    getWhatsAppCalling: this._bind(getWhatsAppCalling),
    enableWhatsAppCalling: this._bind(enableWhatsAppCalling),
    updateWhatsAppCalling: this._bind(updateWhatsAppCalling),
    disableWhatsAppCalling: this._bind(disableWhatsAppCalling),
    startWhatsAppCallerIdVerification: this._bind(startWhatsAppCallerIdVerification),
    verifyWhatsAppCallerId: this._bind(verifyWhatsAppCallerId),
  };

  /**
   * calls API
   */
  calls = {
    listCalls: this._bind(listCalls),
    getCall: this._bind(getCall),
    getCallRecording: this._bind(getCallRecording),
  };

  /**
   * voice API
   */
  voice = {
    createVoiceCall: this._bind(createVoiceCall),
    listVoiceCalls: this._bind(listVoiceCalls),
    getVoiceCall: this._bind(getVoiceCall),
    endVoiceCall: this._bind(endVoiceCall),
    getVoiceCallRecording: this._bind(getVoiceCallRecording),
    transferVoiceCall: this._bind(transferVoiceCall),
    getVoiceCallEstimate: this._bind(getVoiceCallEstimate),
    createVoiceWebSession: this._bind(createVoiceWebSession),
    createVoiceWebInboundSession: this._bind(createVoiceWebInboundSession),
    dialVoiceWebCall: this._bind(dialVoiceWebCall),
    enableVoiceOnNumber: this._bind(enableVoiceOnNumber),
    disableVoiceOnNumber: this._bind(disableVoiceOnNumber),
    createSipTrunk: this._bind(createSipTrunk),
    listSipTrunks: this._bind(listSipTrunks),
    getSipTrunk: this._bind(getSipTrunk),
    deleteSipTrunk: this._bind(deleteSipTrunk),
    rotateSipTrunkCredentials: this._bind(rotateSipTrunkCredentials),
    attachNumberToSipTrunk: this._bind(attachNumberToSipTrunk),
    detachNumberFromSipTrunk: this._bind(detachNumberFromSipTrunk),
  };

  /**
   * imessage API
   */
  imessage = {
    listImessageSenders: this._bind(listImessageSenders),
    registerImessageSender: this._bind(registerImessageSender),
    listImessageSenderOrders: this._bind(listImessageSenderOrders),
    orderImessageSender: this._bind(orderImessageSender),
    getImessageSender: this._bind(getImessageSender),
    updateImessageSender: this._bind(updateImessageSender),
    cancelImessageSender: this._bind(cancelImessageSender),
    listImessageAudience: this._bind(listImessageAudience),
    listImessageSandboxContacts: this._bind(listImessageSandboxContacts),
    addImessageSandboxContact: this._bind(addImessageSandboxContact),
    removeImessageSandboxContact: this._bind(removeImessageSandboxContact),
    setImessageSubscription: this._bind(setImessageSubscription),
    createImessageOptInLink: this._bind(createImessageOptInLink),
    listImessageAvailableNumbers: this._bind(listImessageAvailableNumbers),
    reserveImessageAvailableNumber: this._bind(reserveImessageAvailableNumber),
    createImessageGroup: this._bind(createImessageGroup),
    getImessageGroup: this._bind(getImessageGroup),
    updateImessageGroup: this._bind(updateImessageGroup),
    addImessageGroupParticipant: this._bind(addImessageGroupParticipant),
    removeImessageGroupParticipant: this._bind(removeImessageGroupParticipant),
  };

  /**
   * sms API
   */
  sms = {
    sendSms: this._bind(sendSms),
    lookupSmsNumber: this._bind(lookupSmsNumber),
    listSmsOptOuts: this._bind(listSmsOptOuts),
    createSmsOptOut: this._bind(createSmsOptOut),
    deleteSmsOptOut: this._bind(deleteSmsOptOut),
    createSmsSenderId: this._bind(createSmsSenderId),
    listSmsSenderIds: this._bind(listSmsSenderIds),
    requestSmsSenderIdLimitIncrease: this._bind(requestSmsSenderIdLimitIncrease),
    deleteSmsSenderId: this._bind(deleteSmsSenderId),
    startSmsRegistration: this._bind(startSmsRegistration),
    listSmsRegistrations: this._bind(listSmsRegistrations),
    preflightSmsRegistration: this._bind(preflightSmsRegistration),
    deactivateSmsRegistration: this._bind(deactivateSmsRegistration),
    getSmsRegistration: this._bind(getSmsRegistration),
    verifySmsRegistrationOtp: this._bind(verifySmsRegistrationOtp),
    resendSmsRegistrationOtp: this._bind(resendSmsRegistrationOtp),
    appealSmsRegistration: this._bind(appealSmsRegistration),
    respondToSmsRegistrationReview: this._bind(respondToSmsRegistrationReview),
    uploadSmsOptInProofFile: this._bind(uploadSmsOptInProofFile),
    uploadSmsOptInProof: this._bind(uploadSmsOptInProof),
    shareSmsRegistration: this._bind(shareSmsRegistration),
    enableSmsOnNumber: this._bind(enableSmsOnNumber),
    disableSmsOnNumber: this._bind(disableSmsOnNumber),
    reuseSmsRegistrationForNumber: this._bind(reuseSmsRegistrationForNumber),
  };

  /**
   * rcs API
   */
  rcs = {
    listRcsBrands: this._bind(listRcsBrands),
    listRcsAgents: this._bind(listRcsAgents),
    createRcsAgent: this._bind(createRcsAgent),
    getRcsAgent: this._bind(getRcsAgent),
    updateRcsAgent: this._bind(updateRcsAgent),
    deactivateRcsAgent: this._bind(deactivateRcsAgent),
    requestRcsAgentLaunch: this._bind(requestRcsAgentLaunch),
    listRcsTestDevices: this._bind(listRcsTestDevices),
    addRcsTestDevice: this._bind(addRcsTestDevice),
    removeRcsTestDevice: this._bind(removeRcsTestDevice),
    uploadRcsAsset: this._bind(uploadRcsAsset),
    sendRcsMessage: this._bind(sendRcsMessage),
    getRcsCapabilities: this._bind(getRcsCapabilities),
  };

  /**
   * brandedcalling API
   */
  brandedcalling = {
    createBrandedCallingEnterprise: this._bind(createBrandedCallingEnterprise),
    listBrandedCallingEnterprises: this._bind(listBrandedCallingEnterprises),
    getBrandedCallingEnterprise: this._bind(getBrandedCallingEnterprise),
    deleteBrandedCallingEnterprise: this._bind(deleteBrandedCallingEnterprise),
    shareBrandedCallingIdentityForm: this._bind(shareBrandedCallingIdentityForm),
    listBrandedCallingCallReasons: this._bind(listBrandedCallingCallReasons),
    createBrandedCallingIdentity: this._bind(createBrandedCallingIdentity),
    listBrandedCallingIdentities: this._bind(listBrandedCallingIdentities),
    preflightBrandedCallingIdentity: this._bind(preflightBrandedCallingIdentity),
    getBrandedCallingIdentity: this._bind(getBrandedCallingIdentity),
    updateBrandedCallingIdentity: this._bind(updateBrandedCallingIdentity),
    deleteBrandedCallingIdentity: this._bind(deleteBrandedCallingIdentity),
    resendBrandedCallingAuthorizerCode: this._bind(resendBrandedCallingAuthorizerCode),
    confirmBrandedCallingAuthorizerEmail: this._bind(confirmBrandedCallingAuthorizerEmail),
    listBrandedCallingIdentityNumbers: this._bind(listBrandedCallingIdentityNumbers),
    attachBrandedCallingNumbers: this._bind(attachBrandedCallingNumbers),
    detachBrandedCallingNumbers: this._bind(detachBrandedCallingNumbers),
  };

  /**
   * whatsapptemplates API
   */
  whatsapptemplates = {
    getWhatsAppLibraryTemplate: this._bind(getWhatsAppLibraryTemplate),
  };

  /**
   * whatsappphonenumbers API
   */
  whatsappphonenumbers = {
    getWhatsAppNumberInfo: this._bind(getWhatsAppNumberInfo),
    getWhatsAppPricingAnalytics: this._bind(getWhatsAppPricingAnalytics),
    getWhatsAppPhoneNumbers: this._bind(getWhatsAppPhoneNumbers),
    purchaseWhatsAppPhoneNumber: this._bind(purchaseWhatsAppPhoneNumber),
    listWhatsAppNumberCountries: this._bind(listWhatsAppNumberCountries),
    searchAvailableWhatsAppNumbers: this._bind(searchAvailableWhatsAppNumbers),
    checkWhatsAppNumberAvailability: this._bind(checkWhatsAppNumberAvailability),
    getWhatsAppNumberKycForm: this._bind(getWhatsAppNumberKycForm),
    submitWhatsAppNumberKyc: this._bind(submitWhatsAppNumberKyc),
    uploadWhatsAppNumberKycDocument: this._bind(uploadWhatsAppNumberKycDocument),
    validateWhatsAppNumberKycAddress: this._bind(validateWhatsAppNumberKycAddress),
    createWhatsAppNumberKycLink: this._bind(createWhatsAppNumberKycLink),
    moveWhatsAppNumberToProfile: this._bind(moveWhatsAppNumberToProfile),
    getWhatsAppNumberRemediation: this._bind(getWhatsAppNumberRemediation),
    remediateWhatsAppNumber: this._bind(remediateWhatsAppNumber),
    getWhatsAppPhoneNumber: this._bind(getWhatsAppPhoneNumber),
    releaseWhatsAppPhoneNumber: this._bind(releaseWhatsAppPhoneNumber),
  };

  /**
   * phonenumbers API
   */
  phonenumbers = {
    listPhoneNumbers: this._bind(listPhoneNumbers),
    getPhoneNumber: this._bind(getPhoneNumber),
    releasePhoneNumber: this._bind(releasePhoneNumber),
    purchasePhoneNumber: this._bind(purchasePhoneNumber),
    getPhoneNumberClaim: this._bind(getPhoneNumberClaim),
    listPhoneNumberCountries: this._bind(listPhoneNumberCountries),
    searchAvailablePhoneNumbers: this._bind(searchAvailablePhoneNumbers),
    checkPhoneNumberAvailability: this._bind(checkPhoneNumberAvailability),
    getPhoneNumberKycForm: this._bind(getPhoneNumberKycForm),
    submitPhoneNumberKyc: this._bind(submitPhoneNumberKyc),
    viewPhoneNumberKycDocument: this._bind(viewPhoneNumberKycDocument),
    uploadPhoneNumberKycDocument: this._bind(uploadPhoneNumberKycDocument),
    validatePhoneNumberKycAddress: this._bind(validatePhoneNumberKycAddress),
    createPhoneNumberKycLink: this._bind(createPhoneNumberKycLink),
    createPhoneNumberPortIn: this._bind(createPhoneNumberPortIn),
    listPhoneNumberPortIns: this._bind(listPhoneNumberPortIns),
    checkPhoneNumberPortability: this._bind(checkPhoneNumberPortability),
    getPhoneNumberPortClaim: this._bind(getPhoneNumberPortClaim),
    uploadPhoneNumberPortInDocument: this._bind(uploadPhoneNumberPortInDocument),
    getPhoneNumberPortInRequirements: this._bind(getPhoneNumberPortInRequirements),
    getPhoneNumberPortInOrderRequirements: this._bind(getPhoneNumberPortInOrderRequirements),
    cancelPhoneNumberPortIn: this._bind(cancelPhoneNumberPortIn),
    reviewPhoneNumberKycPacket: this._bind(reviewPhoneNumberKycPacket),
    getPhoneNumberRemediation: this._bind(getPhoneNumberRemediation),
    remediatePhoneNumber: this._bind(remediatePhoneNumber),
    replyToPhoneNumberReviewer: this._bind(replyToPhoneNumberReviewer),
    respondToPhoneNumberReviewer: this._bind(respondToPhoneNumberReviewer),
    createPhoneNumberStockWatch: this._bind(createPhoneNumberStockWatch),
    listPhoneNumberStockWatches: this._bind(listPhoneNumberStockWatches),
    deletePhoneNumberStockWatch: this._bind(deletePhoneNumberStockWatch),
    requestPhoneNumberWhatsAppCode: this._bind(requestPhoneNumberWhatsAppCode),
  };

  /**
   * whatsappsandbox API
   */
  whatsappsandbox = {
    listWhatsAppSandboxSessions: this._bind(listWhatsAppSandboxSessions),
    createWhatsAppSandboxSession: this._bind(createWhatsAppSandboxSession),
    deleteWhatsAppSandboxSession: this._bind(deleteWhatsAppSandboxSession),
  };

  /**
   * whatsappflows API
   */
  whatsappflows = {
    listWhatsAppFlows: this._bind(listWhatsAppFlows),
    createWhatsAppFlow: this._bind(createWhatsAppFlow),
    getWhatsAppFlow: this._bind(getWhatsAppFlow),
    updateWhatsAppFlow: this._bind(updateWhatsAppFlow),
    deleteWhatsAppFlow: this._bind(deleteWhatsAppFlow),
    getWhatsAppFlowJson: this._bind(getWhatsAppFlowJson),
    uploadWhatsAppFlowJson: this._bind(uploadWhatsAppFlowJson),
    getWhatsAppFlowPreview: this._bind(getWhatsAppFlowPreview),
    listWhatsAppFlowVersions: this._bind(listWhatsAppFlowVersions),
    publishWhatsAppFlow: this._bind(publishWhatsAppFlow),
    deprecateWhatsAppFlow: this._bind(deprecateWhatsAppFlow),
    getWhatsAppFlowsEncryptionKey: this._bind(getWhatsAppFlowsEncryptionKey),
    setWhatsAppFlowsEncryptionKey: this._bind(setWhatsAppFlowsEncryptionKey),
    sendWhatsAppFlowMessage: this._bind(sendWhatsAppFlowMessage),
    listWhatsAppFlowResponses: this._bind(listWhatsAppFlowResponses),
  };

  /**
   * contacts API
   */
  contacts = {
    listContacts: this._bind(listContacts),
    createContact: this._bind(createContact),
    listContactGroups: this._bind(listContactGroups),
    autocompleteContacts: this._bind(autocompleteContacts),
    getContact: this._bind(getContact),
    updateContact: this._bind(updateContact),
    deleteContact: this._bind(deleteContact),
    getContactChannels: this._bind(getContactChannels),
    bulkCreateContacts: this._bind(bulkCreateContacts),
  };

  /**
   * customfields API
   */
  customfields = {
    setContactFieldValue: this._bind(setContactFieldValue),
    clearContactFieldValue: this._bind(clearContactFieldValue),
    listCustomFields: this._bind(listCustomFields),
    createCustomField: this._bind(createCustomField),
    updateCustomField: this._bind(updateCustomField),
    deleteCustomField: this._bind(deleteCustomField),
  };

  /**
   * broadcasts API
   */
  broadcasts = {
    listBroadcasts: this._bind(listBroadcasts),
    createBroadcast: this._bind(createBroadcast),
    getBroadcast: this._bind(getBroadcast),
    updateBroadcast: this._bind(updateBroadcast),
    deleteBroadcast: this._bind(deleteBroadcast),
    sendBroadcast: this._bind(sendBroadcast),
    scheduleBroadcast: this._bind(scheduleBroadcast),
    cancelBroadcast: this._bind(cancelBroadcast),
    listBroadcastRecipients: this._bind(listBroadcastRecipients),
    addBroadcastRecipients: this._bind(addBroadcastRecipients),
  };

  /**
   * supportassistant API
   */
  supportassistant = {
    listSupportAnswers: this._bind(listSupportAnswers),
    askSupportQuestion: this._bind(askSupportQuestion),
    getSupportAnswer: this._bind(getSupportAnswer),
  };

  /**
   * workflows API
   */
  workflows = {
    listWorkflows: this._bind(listWorkflows),
    createWorkflow: this._bind(createWorkflow),
    getWorkflow: this._bind(getWorkflow),
    updateWorkflow: this._bind(updateWorkflow),
    deleteWorkflow: this._bind(deleteWorkflow),
    activateWorkflow: this._bind(activateWorkflow),
    pauseWorkflow: this._bind(pauseWorkflow),
    takeOverWorkflow: this._bind(takeOverWorkflow),
    listWorkflowExecutions: this._bind(listWorkflowExecutions),
    triggerWorkflow: this._bind(triggerWorkflow),
    triggerApiCallWorkflow: this._bind(triggerApiCallWorkflow),
    listWorkflowExecutionEvents: this._bind(listWorkflowExecutionEvents),
    duplicateWorkflow: this._bind(duplicateWorkflow),
    listWorkflowVersions: this._bind(listWorkflowVersions),
    getWorkflowVersion: this._bind(getWorkflowVersion),
    restoreWorkflowVersion: this._bind(restoreWorkflowVersion),
  };

  /**
   * sequences API
   */
  sequences = {
    listSequences: this._bind(listSequences),
    createSequence: this._bind(createSequence),
    getSequence: this._bind(getSequence),
    updateSequence: this._bind(updateSequence),
    deleteSequence: this._bind(deleteSequence),
    activateSequence: this._bind(activateSequence),
    pauseSequence: this._bind(pauseSequence),
    enrollContacts: this._bind(enrollContacts),
    unenrollContact: this._bind(unenrollContact),
    listSequenceEnrollments: this._bind(listSequenceEnrollments),
  };

  /**
   * adcampaigns API
   */
  adcampaigns = {
    listAds: this._bind(listAds),
    listGoogleRecommendations: this._bind(listGoogleRecommendations),
    applyGoogleRecommendations: this._bind(applyGoogleRecommendations),
    dismissGoogleRecommendations: this._bind(dismissGoogleRecommendations),
    listBidStrategies: this._bind(listBidStrategies),
    createBidStrategy: this._bind(createBidStrategy),
    updateBidStrategy: this._bind(updateBidStrategy),
    listSharedBudgets: this._bind(listSharedBudgets),
    createSharedBudget: this._bind(createSharedBudget),
    listAdKeywords: this._bind(listAdKeywords),
    addAdKeywords: this._bind(addAdKeywords),
    updateAdKeyword: this._bind(updateAdKeyword),
    removeAdKeyword: this._bind(removeAdKeyword),
    listAdCampaigns: this._bind(listAdCampaigns),
    createAdCampaign: this._bind(createAdCampaign),
    updateAdCampaignStatus: this._bind(updateAdCampaignStatus),
    getCampaignAdSchedule: this._bind(getCampaignAdSchedule),
    updateCampaignAdSchedule: this._bind(updateCampaignAdSchedule),
    getCampaignBidding: this._bind(getCampaignBidding),
    getAdCampaignDetails: this._bind(getAdCampaignDetails),
    updateAdCampaign: this._bind(updateAdCampaign),
    deleteAdCampaign: this._bind(deleteAdCampaign),
    listCampaignNegativeKeywords: this._bind(listCampaignNegativeKeywords),
    replaceCampaignNegativeKeywords: this._bind(replaceCampaignNegativeKeywords),
    editCampaignNegativeKeywords: this._bind(editCampaignNegativeKeywords),
    bulkUpdateAdCampaignStatus: this._bind(bulkUpdateAdCampaignStatus),
    duplicateAdCampaign: this._bind(duplicateAdCampaign),
    getCampaignTargeting: this._bind(getCampaignTargeting),
    updateCampaignTargeting: this._bind(updateCampaignTargeting),
    listAdSets: this._bind(listAdSets),
    createAdSet: this._bind(createAdSet),
    duplicateAdSet: this._bind(duplicateAdSet),
    duplicateAd: this._bind(duplicateAd),
    getAdSetDetails: this._bind(getAdSetDetails),
    updateAdSet: this._bind(updateAdSet),
    deleteAdSet: this._bind(deleteAdSet),
    getAdSetTargeting: this._bind(getAdSetTargeting),
    updateAdSetStatus: this._bind(updateAdSetStatus),
    getAdTree: this._bind(getAdTree),
    listAdsByPerformance: this._bind(listAdsByPerformance),
    getAdsTimeline: this._bind(getAdsTimeline),
    getAd: this._bind(getAd),
    updateAd: this._bind(updateAd),
    deleteAd: this._bind(deleteAd),
    updateAdStatus: this._bind(updateAdStatus),
    listCampaignAssets: this._bind(listCampaignAssets),
    attachCampaignAssets: this._bind(attachCampaignAssets),
    updateCampaignAssets: this._bind(updateCampaignAssets),
    removeCampaignAssets: this._bind(removeCampaignAssets),
    listAdGroupAssets: this._bind(listAdGroupAssets),
    attachAdGroupAssets: this._bind(attachAdGroupAssets),
    updateAdGroupAssets: this._bind(updateAdGroupAssets),
    removeAdGroupAssets: this._bind(removeAdGroupAssets),
    getAdReview: this._bind(getAdReview),
    getTikTokSmartPlusAdReview: this._bind(getTikTokSmartPlusAdReview),
    listAdsAlerts: this._bind(listAdsAlerts),
    dismissAdsAlert: this._bind(dismissAdsAlert),
    listTikTokSmartPlusReviews: this._bind(listTikTokSmartPlusReviews),
    listCampaignNegativeKeywordLists: this._bind(listCampaignNegativeKeywordLists),
    replaceCampaignNegativeKeywordLists: this._bind(replaceCampaignNegativeKeywordLists),
    editCampaignNegativeKeywordLists: this._bind(editCampaignNegativeKeywordLists),
    boostPost: this._bind(boostPost),
    listGoogleAssetGroups: this._bind(listGoogleAssetGroups),
    createGoogleAssetGroup: this._bind(createGoogleAssetGroup),
    getGoogleAssetGroup: this._bind(getGoogleAssetGroup),
    updateGoogleAssetGroup: this._bind(updateGoogleAssetGroup),
    removeGoogleAssetGroup: this._bind(removeGoogleAssetGroup),
    editGoogleAssetGroupAssets: this._bind(editGoogleAssetGroupAssets),
    replaceGoogleListingGroupFilters: this._bind(replaceGoogleListingGroupFilters),
    createStandaloneAd: this._bind(createStandaloneAd),
    getCampaignConversionGoals: this._bind(getCampaignConversionGoals),
    updateCampaignConversionGoals: this._bind(updateCampaignConversionGoals),
  };

  /**
   * adinsights API
   */
  adinsights = {
    getAdsSearchTerms: this._bind(getAdsSearchTerms),
    listLocalServicesLeads: this._bind(listLocalServicesLeads),
    listLocalServicesLeadConversations: this._bind(listLocalServicesLeadConversations),
    getCampaignAnalytics: this._bind(getCampaignAnalytics),
    generateKeywordIdeas: this._bind(generateKeywordIdeas),
    generateKeywordHistoricalMetrics: this._bind(generateKeywordHistoricalMetrics),
    queryAdInsights: this._bind(queryAdInsights),
    createAdInsightsReport: this._bind(createAdInsightsReport),
    getAdInsightsReport: this._bind(getAdInsightsReport),
    getAdAnalytics: this._bind(getAdAnalytics),
    getTikTokSmartPlusMaterialReport: this._bind(getTikTokSmartPlusMaterialReport),
  };

  /**
   * adrules API
   */
  adrules = {
    listAdRules: this._bind(listAdRules),
    createAdRule: this._bind(createAdRule),
    listAdRuleTemplates: this._bind(listAdRuleTemplates),
    getAdRuleHourlyWindows: this._bind(getAdRuleHourlyWindows),
    listAdRuleActivity: this._bind(listAdRuleActivity),
    undoAdRuleActivity: this._bind(undoAdRuleActivity),
    getAdRule: this._bind(getAdRule),
    updateAdRule: this._bind(updateAdRule),
    deleteAdRule: this._bind(deleteAdRule),
    previewAdRule: this._bind(previewAdRule),
    listAdAccountRuleAlerts: this._bind(listAdAccountRuleAlerts),
    listAdRuleAlerts: this._bind(listAdRuleAlerts),
    listAdRuleRuns: this._bind(listAdRuleRuns),
  };

  /**
   * adchanges API
   */
  adchanges = {
    listAdChanges: this._bind(listAdChanges),
    getAdChange: this._bind(getAdChange),
    updateAdChange: this._bind(updateAdChange),
    discardAdChange: this._bind(discardAdChange),
    restageAdChange: this._bind(restageAdChange),
    confirmAdChange: this._bind(confirmAdChange),
  };

  /**
   * adcampaignresults API
   */
  adcampaignresults = {
    uploadCampaignResults: this._bind(uploadCampaignResults),
    listCampaignResults: this._bind(listCampaignResults),
    getCampaignResultsUpload: this._bind(getCampaignResultsUpload),
    getCampaignResultsTotals: this._bind(getCampaignResultsTotals),
    getCampaignResultEvents: this._bind(getCampaignResultEvents),
    setCampaignResultEvents: this._bind(setCampaignResultEvents),
    getTagNewAds: this._bind(getTagNewAds),
    setTagNewAds: this._bind(setTagNewAds),
    getCampaignResultProfit: this._bind(getCampaignResultProfit),
    setCampaignResultProfit: this._bind(setCampaignResultProfit),
    listCampaignResultMetrics: this._bind(listCampaignResultMetrics),
    listCampaignResultConversionActions: this._bind(listCampaignResultConversionActions),
    setCampaignResultMetric: this._bind(setCampaignResultMetric),
    deleteCampaignResultMetric: this._bind(deleteCampaignResultMetric),
  };

  /**
   * adcreatives API
   */
  adcreatives = {
    generateAdPreviews: this._bind(generateAdPreviews),
    getAdPreviews: this._bind(getAdPreviews),
    getAdMedia: this._bind(getAdMedia),
    listAdsTikTokIdentities: this._bind(listAdsTikTokIdentities),
    listAdCreatives: this._bind(listAdCreatives),
    createAdCreative: this._bind(createAdCreative),
    getAdCreative: this._bind(getAdCreative),
    updateAdCreative: this._bind(updateAdCreative),
    deleteAdCreative: this._bind(deleteAdCreative),
    uploadAdImage: this._bind(uploadAdImage),
    listAdImages: this._bind(listAdImages),
    uploadAdVideo: this._bind(uploadAdVideo),
    listAdVideos: this._bind(listAdVideos),
    getAdVideoStatus: this._bind(getAdVideoStatus),
    deleteAdVideo: this._bind(deleteAdVideo),
    listPartnershipAdContent: this._bind(listPartnershipAdContent),
    listPartnershipAdPermissions: this._bind(listPartnershipAdPermissions),
    setPartnershipAdPermission: this._bind(setPartnershipAdPermission),
    checkPartnershipApprovedCreators: this._bind(checkPartnershipApprovedCreators),
    approvePartnershipCreator: this._bind(approvePartnershipCreator),
    removePartnershipApprovedCreator: this._bind(removePartnershipApprovedCreator),
    listPartnershipCreatorPosts: this._bind(listPartnershipCreatorPosts),
    createPartnershipAdCode: this._bind(createPartnershipAdCode),
    deletePartnershipAdCode: this._bind(deletePartnershipAdCode),
    listPartnershipBoostAccess: this._bind(listPartnershipBoostAccess),
    setPartnershipBoostAccess: this._bind(setPartnershipBoostAccess),
  };

  /**
   * trackingtags API
   */
  trackingtags = {
    getAdTrackingTags: this._bind(getAdTrackingTags),
    updateAdTrackingTags: this._bind(updateAdTrackingTags),
    listTrackingTags: this._bind(listTrackingTags),
    createTrackingTag: this._bind(createTrackingTag),
    getTrackingTag: this._bind(getTrackingTag),
    updateTrackingTag: this._bind(updateTrackingTag),
    listTrackingTagSharedAccounts: this._bind(listTrackingTagSharedAccounts),
    addTrackingTagSharedAccount: this._bind(addTrackingTagSharedAccount),
    removeTrackingTagSharedAccount: this._bind(removeTrackingTagSharedAccount),
    installTrackingTagOnStore: this._bind(installTrackingTagOnStore),
    getTrackingTagStoreInstall: this._bind(getTrackingTagStoreInstall),
    removeTrackingTagFromStore: this._bind(removeTrackingTagFromStore),
    listTrackingTagEvents: this._bind(listTrackingTagEvents),
    createTrackingTagEvent: this._bind(createTrackingTagEvent),
    updateTrackingTagEvent: this._bind(updateTrackingTagEvent),
    deleteTrackingTagEvent: this._bind(deleteTrackingTagEvent),
    listTrackingTagUsers: this._bind(listTrackingTagUsers),
    assignTrackingTagUser: this._bind(assignTrackingTagUser),
    removeTrackingTagUser: this._bind(removeTrackingTagUser),
    listTrackingTagPartners: this._bind(listTrackingTagPartners),
    getTrackingTagDiagnostics: this._bind(getTrackingTagDiagnostics),
    getTrackingTagStats: this._bind(getTrackingTagStats),
  };

  /**
   * reachandfrequency API
   */
  reachandfrequency = {
    createRfPrediction: this._bind(createRfPrediction),
    getRfPrediction: this._bind(getRfPrediction),
    cancelRfReservation: this._bind(cancelRfReservation),
    reserveRfPrediction: this._bind(reserveRfPrediction),
  };

  /**
   * adaudiences API
   */
  adaudiences = {
    listMetaSavedAudiences: this._bind(listMetaSavedAudiences),
    getMetaSavedAudience: this._bind(getMetaSavedAudience),
    listAdAudiences: this._bind(listAdAudiences),
    createAdAudience: this._bind(createAdAudience),
    getAdAudience: this._bind(getAdAudience),
    updateAdAudience: this._bind(updateAdAudience),
    deleteAdAudience: this._bind(deleteAdAudience),
    addUsersToAdAudience: this._bind(addUsersToAdAudience),
    removeUsersFromAdAudience: this._bind(removeUsersFromAdAudience),
    replaceAdAudienceCompanies: this._bind(replaceAdAudienceCompanies),
  };

  /**
   * leadgen API
   */
  leadgen = {
    listLeads: this._bind(listLeads),
    countLeads: this._bind(countLeads),
    updateLead: this._bind(updateLead),
    deleteLead: this._bind(deleteLead),
    createLead: this._bind(createLead),
    listLeadForms: this._bind(listLeadForms),
    createLeadForm: this._bind(createLeadForm),
    getLeadForm: this._bind(getLeadForm),
    archiveLeadForm: this._bind(archiveLeadForm),
    listFormLeads: this._bind(listFormLeads),
    createTestLead: this._bind(createTestLead),
    deleteTestLead: this._bind(deleteTestLead),
  };

  /**
   * adtargeting API
   */
  adtargeting = {
    searchAdInterests: this._bind(searchAdInterests),
    searchAdTargeting: this._bind(searchAdTargeting),
    browseAdTargeting: this._bind(browseAdTargeting),
    estimateAdReach: this._bind(estimateAdReach),
    getLinkedInBidPricing: this._bind(getLinkedInBidPricing),
    getLinkedInSupplyForecast: this._bind(getLinkedInSupplyForecast),
  };

  /**
   * adlibrary API
   */
  adlibrary = {
    searchAdLibrary: this._bind(searchAdLibrary),
  };

  /**
   * productcatalogs API
   */
  productcatalogs = {
    listAdCatalogs: this._bind(listAdCatalogs),
    createAdCatalog: this._bind(createAdCatalog),
    getAdCatalog: this._bind(getAdCatalog),
    deleteAdCatalog: this._bind(deleteAdCatalog),
    listAdCatalogProducts: this._bind(listAdCatalogProducts),
    createAdCatalogProduct: this._bind(createAdCatalogProduct),
    batchAdCatalogProducts: this._bind(batchAdCatalogProducts),
    getAdCatalogBatch: this._bind(getAdCatalogBatch),
    getAdCatalogProduct: this._bind(getAdCatalogProduct),
    updateAdCatalogProduct: this._bind(updateAdCatalogProduct),
    deleteAdCatalogProduct: this._bind(deleteAdCatalogProduct),
    listAdCatalogFeeds: this._bind(listAdCatalogFeeds),
    createAdCatalogFeed: this._bind(createAdCatalogFeed),
    listAdCatalogFeedUploads: this._bind(listAdCatalogFeedUploads),
    createAdCatalogFeedUpload: this._bind(createAdCatalogFeedUpload),
    listAdCatalogProductSets: this._bind(listAdCatalogProductSets),
    createAdCatalogProductSet: this._bind(createAdCatalogProductSet),
    updateAdCatalogProductSet: this._bind(updateAdCatalogProductSet),
    deleteAdCatalogProductSet: this._bind(deleteAdCatalogProductSet),
  };

  /**
   * trackinglinks API
   */
  trackinglinks = {
    listTrackingLinks: this._bind(listTrackingLinks),
    createTrackingLink: this._bind(createTrackingLink),
    getTrackingLink: this._bind(getTrackingLink),
    updateTrackingLink: this._bind(updateTrackingLink),
    deleteTrackingLink: this._bind(deleteTrackingLink),
    rotateTrackingLinkPostbackToken: this._bind(rotateTrackingLinkPostbackToken),
    getTrackingLinkStats: this._bind(getTrackingLinkStats),
  };

  /**
   * messagingads API
   */
  messagingads = {
    createMessagingAd: this._bind(createMessagingAd),
    listAdPresets: this._bind(listAdPresets),
    createCallAd: this._bind(createCallAd),
    createCtwaAd: this._bind(createCtwaAd),
  };

  /**
   * businessagent API
   */
  businessagent = {
    getBusinessAgentStatus: this._bind(getBusinessAgentStatus),
    onboardBusinessAgent: this._bind(onboardBusinessAgent),
    listBusinessAgentSettings: this._bind(listBusinessAgentSettings),
    updateBusinessAgentSettings: this._bind(updateBusinessAgentSettings),
    listBusinessAgentAllowlist: this._bind(listBusinessAgentAllowlist),
    addBusinessAgentAllowlistEntry: this._bind(addBusinessAgentAllowlistEntry),
    removeBusinessAgentAllowlistEntry: this._bind(removeBusinessAgentAllowlistEntry),
    getBusinessAgentBusinessInformation: this._bind(getBusinessAgentBusinessInformation),
    replaceBusinessAgentBusinessInformation: this._bind(replaceBusinessAgentBusinessInformation),
    resetBusinessAgentBusinessInformation: this._bind(resetBusinessAgentBusinessInformation),
    listBusinessAgentFaqs: this._bind(listBusinessAgentFaqs),
    createBusinessAgentFaq: this._bind(createBusinessAgentFaq),
    getBusinessAgentFaq: this._bind(getBusinessAgentFaq),
    updateBusinessAgentFaq: this._bind(updateBusinessAgentFaq),
    deleteBusinessAgentFaq: this._bind(deleteBusinessAgentFaq),
    listBusinessAgentWebsites: this._bind(listBusinessAgentWebsites),
    addBusinessAgentWebsite: this._bind(addBusinessAgentWebsite),
    getBusinessAgentWebsite: this._bind(getBusinessAgentWebsite),
    updateBusinessAgentWebsite: this._bind(updateBusinessAgentWebsite),
    deleteBusinessAgentWebsite: this._bind(deleteBusinessAgentWebsite),
    listBusinessAgentFiles: this._bind(listBusinessAgentFiles),
    uploadBusinessAgentFile: this._bind(uploadBusinessAgentFile),
    getBusinessAgentFile: this._bind(getBusinessAgentFile),
    deleteBusinessAgentFile: this._bind(deleteBusinessAgentFile),
    listBusinessAgentSkills: this._bind(listBusinessAgentSkills),
    createBusinessAgentSkill: this._bind(createBusinessAgentSkill),
    getBusinessAgentSkill: this._bind(getBusinessAgentSkill),
    updateBusinessAgentSkill: this._bind(updateBusinessAgentSkill),
    deleteBusinessAgentSkill: this._bind(deleteBusinessAgentSkill),
    listBusinessAgentUiSkills: this._bind(listBusinessAgentUiSkills),
    createBusinessAgentUiSkill: this._bind(createBusinessAgentUiSkill),
    getBusinessAgentUiSkill: this._bind(getBusinessAgentUiSkill),
    updateBusinessAgentUiSkill: this._bind(updateBusinessAgentUiSkill),
    deleteBusinessAgentUiSkill: this._bind(deleteBusinessAgentUiSkill),
    listBusinessAgentConnectors: this._bind(listBusinessAgentConnectors),
    createBusinessAgentConnector: this._bind(createBusinessAgentConnector),
    getBusinessAgentConnector: this._bind(getBusinessAgentConnector),
    updateBusinessAgentConnector: this._bind(updateBusinessAgentConnector),
    deleteBusinessAgentConnector: this._bind(deleteBusinessAgentConnector),
    setBusinessAgentConnectorCredentials: this._bind(setBusinessAgentConnectorCredentials),
    refreshBusinessAgentConnectorTools: this._bind(refreshBusinessAgentConnectorTools),
    getBusinessAgentConnectorLogs: this._bind(getBusinessAgentConnectorLogs),
    listBusinessAgentConnectorTools: this._bind(listBusinessAgentConnectorTools),
    createBusinessAgentConnectorTool: this._bind(createBusinessAgentConnectorTool),
    getBusinessAgentConnectorTool: this._bind(getBusinessAgentConnectorTool),
    updateBusinessAgentConnectorTool: this._bind(updateBusinessAgentConnectorTool),
    deleteBusinessAgentConnectorTool: this._bind(deleteBusinessAgentConnectorTool),
    runBusinessAgentConnectorTool: this._bind(runBusinessAgentConnectorTool),
    getBusinessAgentBudget: this._bind(getBusinessAgentBudget),
    replaceBusinessAgentBudget: this._bind(replaceBusinessAgentBudget),
    sendBusinessAgentTestMessage: this._bind(sendBusinessAgentTestMessage),
    sendBusinessAgentEvent: this._bind(sendBusinessAgentEvent),
    getBusinessAgentEvent: this._bind(getBusinessAgentEvent),
    readBusinessAgentEvals: this._bind(readBusinessAgentEvals),
    startBusinessAgentEvalRun: this._bind(startBusinessAgentEvalRun),
  };

  /**
   * blogs API
   */
  blogs = {
    listBlogs: this._bind(listBlogs),
    createBlog: this._bind(createBlog),
    getBlog: this._bind(getBlog),
    updateBlog: this._bind(updateBlog),
    deleteBlog: this._bind(deleteBlog),
    listBlogArticles: this._bind(listBlogArticles),
    createBlogArticle: this._bind(createBlogArticle),
    getBlogArticle: this._bind(getBlogArticle),
    updateBlogArticle: this._bind(updateBlogArticle),
    deleteBlogArticle: this._bind(deleteBlogArticle),
  };

  /**
   * products API
   */
  products = {
    listProducts: this._bind(listProducts),
    getProduct: this._bind(getProduct),
    updateProduct: this._bind(updateProduct),
  };

  /**
   * commerce API
   */
  commerce = {
    getCommerceStore: this._bind(getCommerceStore),
    listCommerceOrders: this._bind(listCommerceOrders),
    getCommerceOrder: this._bind(getCommerceOrder),
    updateCommerceOrder: this._bind(updateCommerceOrder),
    createCommerceRefund: this._bind(createCommerceRefund),
    createCommerceOrderEdit: this._bind(createCommerceOrderEdit),
    cancelCommerceOrder: this._bind(cancelCommerceOrder),
    createCommerceDraftOrder: this._bind(createCommerceDraftOrder),
    getCommerceDraftOrder: this._bind(getCommerceDraftOrder),
    sendCommerceDraftOrderInvoice: this._bind(sendCommerceDraftOrderInvoice),
    listCommerceCustomers: this._bind(listCommerceCustomers),
    getCommerceCustomer: this._bind(getCommerceCustomer),
    listCommerceProducts: this._bind(listCommerceProducts),
    createCommerceProduct: this._bind(createCommerceProduct),
    changeCommerceProductState: this._bind(changeCommerceProductState),
    getCommerceProduct: this._bind(getCommerceProduct),
    updateCommerceProduct: this._bind(updateCommerceProduct),
    updateCommerceProductPrices: this._bind(updateCommerceProductPrices),
    listCommerceCollections: this._bind(listCommerceCollections),
    createCommerceCollection: this._bind(createCommerceCollection),
    getCommerceCollection: this._bind(getCommerceCollection),
    updateCommerceCollection: this._bind(updateCommerceCollection),
    deleteCommerceCollection: this._bind(deleteCommerceCollection),
    changeCommerceCollectionProducts: this._bind(changeCommerceCollectionProducts),
    createCommerceProductVariants: this._bind(createCommerceProductVariants),
    deleteCommerceProductVariants: this._bind(deleteCommerceProductVariants),
    createCommerceProductOptions: this._bind(createCommerceProductOptions),
    deleteCommerceProductOptions: this._bind(deleteCommerceProductOptions),
    addCommerceProductImages: this._bind(addCommerceProductImages),
    removeCommerceProductImages: this._bind(removeCommerceProductImages),
    reorderCommerceProductImages: this._bind(reorderCommerceProductImages),
    duplicateCommerceProduct: this._bind(duplicateCommerceProduct),
    listCommerceProductMetafields: this._bind(listCommerceProductMetafields),
    setCommerceProductMetafields: this._bind(setCommerceProductMetafields),
    deleteCommerceProductMetafields: this._bind(deleteCommerceProductMetafields),
    changeCommerceProductChannels: this._bind(changeCommerceProductChannels),
    listCommerceCollectionMetafields: this._bind(listCommerceCollectionMetafields),
    setCommerceCollectionMetafields: this._bind(setCommerceCollectionMetafields),
    deleteCommerceCollectionMetafields: this._bind(deleteCommerceCollectionMetafields),
    changeCommerceCollectionChannels: this._bind(changeCommerceCollectionChannels),
    changeCommerceProductTags: this._bind(changeCommerceProductTags),
    reorderCommerceCollectionProducts: this._bind(reorderCommerceCollectionProducts),
    listCommercePages: this._bind(listCommercePages),
    createCommercePage: this._bind(createCommercePage),
    getCommercePage: this._bind(getCommercePage),
    updateCommercePage: this._bind(updateCommercePage),
    deleteCommercePage: this._bind(deleteCommercePage),
    listCommerceLocations: this._bind(listCommerceLocations),
    listCommerceInventory: this._bind(listCommerceInventory),
    changeCommerceInventory: this._bind(changeCommerceInventory),
    listCommerceChannels: this._bind(listCommerceChannels),
    listCommerceDiscounts: this._bind(listCommerceDiscounts),
    createCommerceDiscount: this._bind(createCommerceDiscount),
    getCommerceDiscount: this._bind(getCommerceDiscount),
    updateCommerceDiscount: this._bind(updateCommerceDiscount),
    deleteCommerceDiscount: this._bind(deleteCommerceDiscount),
    setCommerceDiscountActive: this._bind(setCommerceDiscountActive),
    addCommerceDiscountCodes: this._bind(addCommerceDiscountCodes),
    listCommerceRedirects: this._bind(listCommerceRedirects),
    createCommerceRedirect: this._bind(createCommerceRedirect),
    updateCommerceRedirect: this._bind(updateCommerceRedirect),
    deleteCommerceRedirect: this._bind(deleteCommerceRedirect),
    listCommerceMenus: this._bind(listCommerceMenus),
    createCommerceMenu: this._bind(createCommerceMenu),
    getCommerceMenu: this._bind(getCommerceMenu),
    updateCommerceMenu: this._bind(updateCommerceMenu),
    deleteCommerceMenu: this._bind(deleteCommerceMenu),
    listCommerceMetaobjectDefinitions: this._bind(listCommerceMetaobjectDefinitions),
    listCommerceMetaobjects: this._bind(listCommerceMetaobjects),
    createCommerceMetaobject: this._bind(createCommerceMetaobject),
    getCommerceMetaobject: this._bind(getCommerceMetaobject),
    updateCommerceMetaobject: this._bind(updateCommerceMetaobject),
    deleteCommerceMetaobject: this._bind(deleteCommerceMetaobject),
    listCommerceMarkets: this._bind(listCommerceMarkets),
    listCommercePriceLists: this._bind(listCommercePriceLists),
    setCommercePriceListPrices: this._bind(setCommercePriceListPrices),
    deleteCommercePriceListPrices: this._bind(deleteCommercePriceListPrices),
    upsertCommerceMarketingActivity: this._bind(upsertCommerceMarketingActivity),
    deleteCommerceMarketingActivity: this._bind(deleteCommerceMarketingActivity),
    addCommerceMarketingEngagement: this._bind(addCommerceMarketingEngagement),
    listCommerceCatalogSyncs: this._bind(listCommerceCatalogSyncs),
    createCommerceCatalogSync: this._bind(createCommerceCatalogSync),
    getCommerceCatalogSync: this._bind(getCommerceCatalogSync),
    deleteCommerceCatalogSync: this._bind(deleteCommerceCatalogSync),
    runCommerceCatalogSync: this._bind(runCommerceCatalogSync),
  };

  /**
   * verify API
   */
  verify = {
    createVerification: this._bind(createVerification),
    getVerification: this._bind(getVerification),
    checkVerification: this._bind(checkVerification),
  };

  /**
   * conversionaudit API
   */
  conversionaudit = {
    auditConversionTracking: this._bind(auditConversionTracking),
    getLatestConversionAudit: this._bind(getLatestConversionAudit),
    getMetaConversionAudit: this._bind(getMetaConversionAudit),
    listConversionAuditMonitors: this._bind(listConversionAuditMonitors),
    createConversionAuditMonitor: this._bind(createConversionAuditMonitor),
    deleteConversionAuditMonitor: this._bind(deleteConversionAuditMonitor),
  };

  /**
   * changelog API
   */
  changelog = {
    listChangelog: this._bind(listChangelog),
  };

  /**
   * creatorcampaigns API
   */
  creatorcampaigns = {
    createCreatorCampaign: this._bind(createCreatorCampaign),
    listCreatorCampaigns: this._bind(listCreatorCampaigns),
    getCreatorCampaign: this._bind(getCreatorCampaign),
    updateCreatorCampaign: this._bind(updateCreatorCampaign),
    raiseCreatorCampaignBudget: this._bind(raiseCreatorCampaignBudget),
    activateCreatorCampaign: this._bind(activateCreatorCampaign),
    pauseCreatorCampaign: this._bind(pauseCreatorCampaign),
    closeCreatorCampaign: this._bind(closeCreatorCampaign),
    createCampaignParticipant: this._bind(createCampaignParticipant),
    listCampaignParticipants: this._bind(listCampaignParticipants),
    getCampaignParticipant: this._bind(getCampaignParticipant),
    approveCampaignParticipant: this._bind(approveCampaignParticipant),
    denyCampaignParticipant: this._bind(denyCampaignParticipant),
    suspendCampaignParticipant: this._bind(suspendCampaignParticipant),
    reinstateCampaignParticipant: this._bind(reinstateCampaignParticipant),
    removeCampaignParticipant: this._bind(removeCampaignParticipant),
    moveCampaignParticipant: this._bind(moveCampaignParticipant),
    resendCampaignParticipantInvite: this._bind(resendCampaignParticipantInvite),
    settleCampaignParticipant: this._bind(settleCampaignParticipant),
    createCampaignPayoutBatch: this._bind(createCampaignPayoutBatch),
    listCampaignPayoutBatches: this._bind(listCampaignPayoutBatches),
    previewCampaignPayoutBatch: this._bind(previewCampaignPayoutBatch),
    createCampaignInviteLink: this._bind(createCampaignInviteLink),
    listCampaignSubmissions: this._bind(listCampaignSubmissions),
    getCampaignSubmission: this._bind(getCampaignSubmission),
    approveCampaignSubmission: this._bind(approveCampaignSubmission),
    rejectCampaignSubmission: this._bind(rejectCampaignSubmission),
    reopenCampaignSubmission: this._bind(reopenCampaignSubmission),
    listCampaignDrafts: this._bind(listCampaignDrafts),
    getCampaignDraft: this._bind(getCampaignDraft),
    approveCampaignDraft: this._bind(approveCampaignDraft),
    requestCampaignDraftRevision: this._bind(requestCampaignDraftRevision),
    rejectCampaignDraft: this._bind(rejectCampaignDraft),
    listCampaignSamples: this._bind(listCampaignSamples),
    approveCampaignSample: this._bind(approveCampaignSample),
    declineCampaignSample: this._bind(declineCampaignSample),
    shipCampaignSample: this._bind(shipCampaignSample),
    listCampaignPayables: this._bind(listCampaignPayables),
    createCampaignAdjustment: this._bind(createCampaignAdjustment),
    listCampaignLedger: this._bind(listCampaignLedger),
    listCampaignOrders: this._bind(listCampaignOrders),
    getCampaignReport: this._bind(getCampaignReport),
    launchCampaignAds: this._bind(launchCampaignAds),
    getCampaignAdResults: this._bind(getCampaignAdResults),
  };

  /**
   * @deprecated The `ads` namespace has been split. Use one of these instead:
   * zernio.adcampaigns, zernio.adaccounts, zernio.adcreatives, zernio.adaudiences, zernio.adtargeting, zernio.adinsights, zernio.conversions, zernio.messagingads, zernio.reachandfrequency, zernio.leadgen, zernio.trackingtags.
   * This backward-compatibility alias will be removed in a future major version.
   */
  ads = {
    /** @deprecated Use `zernio.adcampaigns.listAds` instead. */
    listAds: this._bind(listAds),
    /** @deprecated Use `zernio.adcampaigns.listGoogleRecommendations` instead. */
    listGoogleRecommendations: this._bind(listGoogleRecommendations),
    /** @deprecated Use `zernio.adcampaigns.applyGoogleRecommendations` instead. */
    applyGoogleRecommendations: this._bind(applyGoogleRecommendations),
    /** @deprecated Use `zernio.adcampaigns.dismissGoogleRecommendations` instead. */
    dismissGoogleRecommendations: this._bind(dismissGoogleRecommendations),
    /** @deprecated Use `zernio.adcampaigns.listBidStrategies` instead. */
    listBidStrategies: this._bind(listBidStrategies),
    /** @deprecated Use `zernio.adcampaigns.createBidStrategy` instead. */
    createBidStrategy: this._bind(createBidStrategy),
    /** @deprecated Use `zernio.adcampaigns.updateBidStrategy` instead. */
    updateBidStrategy: this._bind(updateBidStrategy),
    /** @deprecated Use `zernio.adcampaigns.listSharedBudgets` instead. */
    listSharedBudgets: this._bind(listSharedBudgets),
    /** @deprecated Use `zernio.adcampaigns.createSharedBudget` instead. */
    createSharedBudget: this._bind(createSharedBudget),
    /** @deprecated Use `zernio.adcampaigns.listAdKeywords` instead. */
    listAdKeywords: this._bind(listAdKeywords),
    /** @deprecated Use `zernio.adcampaigns.addAdKeywords` instead. */
    addAdKeywords: this._bind(addAdKeywords),
    /** @deprecated Use `zernio.adcampaigns.updateAdKeyword` instead. */
    updateAdKeyword: this._bind(updateAdKeyword),
    /** @deprecated Use `zernio.adcampaigns.removeAdKeyword` instead. */
    removeAdKeyword: this._bind(removeAdKeyword),
    /** @deprecated Use `zernio.adcampaigns.listAdCampaigns` instead. */
    listAdCampaigns: this._bind(listAdCampaigns),
    /** @deprecated Use `zernio.adcampaigns.createAdCampaign` instead. */
    createAdCampaign: this._bind(createAdCampaign),
    /** @deprecated Use `zernio.adcampaigns.updateAdCampaignStatus` instead. */
    updateAdCampaignStatus: this._bind(updateAdCampaignStatus),
    /** @deprecated Use `zernio.adcampaigns.getCampaignAdSchedule` instead. */
    getCampaignAdSchedule: this._bind(getCampaignAdSchedule),
    /** @deprecated Use `zernio.adcampaigns.updateCampaignAdSchedule` instead. */
    updateCampaignAdSchedule: this._bind(updateCampaignAdSchedule),
    /** @deprecated Use `zernio.adcampaigns.getCampaignBidding` instead. */
    getCampaignBidding: this._bind(getCampaignBidding),
    /** @deprecated Use `zernio.adcampaigns.getAdCampaignDetails` instead. */
    getAdCampaignDetails: this._bind(getAdCampaignDetails),
    /** @deprecated Use `zernio.adcampaigns.updateAdCampaign` instead. */
    updateAdCampaign: this._bind(updateAdCampaign),
    /** @deprecated Use `zernio.adcampaigns.deleteAdCampaign` instead. */
    deleteAdCampaign: this._bind(deleteAdCampaign),
    /** @deprecated Use `zernio.adcampaigns.listCampaignNegativeKeywords` instead. */
    listCampaignNegativeKeywords: this._bind(listCampaignNegativeKeywords),
    /** @deprecated Use `zernio.adcampaigns.replaceCampaignNegativeKeywords` instead. */
    replaceCampaignNegativeKeywords: this._bind(replaceCampaignNegativeKeywords),
    /** @deprecated Use `zernio.adcampaigns.editCampaignNegativeKeywords` instead. */
    editCampaignNegativeKeywords: this._bind(editCampaignNegativeKeywords),
    /** @deprecated Use `zernio.adcampaigns.bulkUpdateAdCampaignStatus` instead. */
    bulkUpdateAdCampaignStatus: this._bind(bulkUpdateAdCampaignStatus),
    /** @deprecated Use `zernio.adcampaigns.duplicateAdCampaign` instead. */
    duplicateAdCampaign: this._bind(duplicateAdCampaign),
    /** @deprecated Use `zernio.adcampaigns.getCampaignTargeting` instead. */
    getCampaignTargeting: this._bind(getCampaignTargeting),
    /** @deprecated Use `zernio.adcampaigns.updateCampaignTargeting` instead. */
    updateCampaignTargeting: this._bind(updateCampaignTargeting),
    /** @deprecated Use `zernio.adcampaigns.listAdSets` instead. */
    listAdSets: this._bind(listAdSets),
    /** @deprecated Use `zernio.adcampaigns.createAdSet` instead. */
    createAdSet: this._bind(createAdSet),
    /** @deprecated Use `zernio.adcampaigns.duplicateAdSet` instead. */
    duplicateAdSet: this._bind(duplicateAdSet),
    /** @deprecated Use `zernio.adcampaigns.duplicateAd` instead. */
    duplicateAd: this._bind(duplicateAd),
    /** @deprecated Use `zernio.adcampaigns.getAdSetDetails` instead. */
    getAdSetDetails: this._bind(getAdSetDetails),
    /** @deprecated Use `zernio.adcampaigns.updateAdSet` instead. */
    updateAdSet: this._bind(updateAdSet),
    /** @deprecated Use `zernio.adcampaigns.deleteAdSet` instead. */
    deleteAdSet: this._bind(deleteAdSet),
    /** @deprecated Use `zernio.adcampaigns.getAdSetTargeting` instead. */
    getAdSetTargeting: this._bind(getAdSetTargeting),
    /** @deprecated Use `zernio.adcampaigns.updateAdSetStatus` instead. */
    updateAdSetStatus: this._bind(updateAdSetStatus),
    /** @deprecated Use `zernio.adcampaigns.getAdTree` instead. */
    getAdTree: this._bind(getAdTree),
    /** @deprecated Use `zernio.adcampaigns.listAdsByPerformance` instead. */
    listAdsByPerformance: this._bind(listAdsByPerformance),
    /** @deprecated Use `zernio.adcampaigns.getAdsTimeline` instead. */
    getAdsTimeline: this._bind(getAdsTimeline),
    /** @deprecated Use `zernio.adcampaigns.getAd` instead. */
    getAd: this._bind(getAd),
    /** @deprecated Use `zernio.adcampaigns.updateAd` instead. */
    updateAd: this._bind(updateAd),
    /** @deprecated Use `zernio.adcampaigns.deleteAd` instead. */
    deleteAd: this._bind(deleteAd),
    /** @deprecated Use `zernio.adcampaigns.updateAdStatus` instead. */
    updateAdStatus: this._bind(updateAdStatus),
    /** @deprecated Use `zernio.adcampaigns.listCampaignAssets` instead. */
    listCampaignAssets: this._bind(listCampaignAssets),
    /** @deprecated Use `zernio.adcampaigns.attachCampaignAssets` instead. */
    attachCampaignAssets: this._bind(attachCampaignAssets),
    /** @deprecated Use `zernio.adcampaigns.updateCampaignAssets` instead. */
    updateCampaignAssets: this._bind(updateCampaignAssets),
    /** @deprecated Use `zernio.adcampaigns.removeCampaignAssets` instead. */
    removeCampaignAssets: this._bind(removeCampaignAssets),
    /** @deprecated Use `zernio.adcampaigns.listAdGroupAssets` instead. */
    listAdGroupAssets: this._bind(listAdGroupAssets),
    /** @deprecated Use `zernio.adcampaigns.attachAdGroupAssets` instead. */
    attachAdGroupAssets: this._bind(attachAdGroupAssets),
    /** @deprecated Use `zernio.adcampaigns.updateAdGroupAssets` instead. */
    updateAdGroupAssets: this._bind(updateAdGroupAssets),
    /** @deprecated Use `zernio.adcampaigns.removeAdGroupAssets` instead. */
    removeAdGroupAssets: this._bind(removeAdGroupAssets),
    /** @deprecated Use `zernio.adcampaigns.getAdReview` instead. */
    getAdReview: this._bind(getAdReview),
    /** @deprecated Use `zernio.adcampaigns.getTikTokSmartPlusAdReview` instead. */
    getTikTokSmartPlusAdReview: this._bind(getTikTokSmartPlusAdReview),
    /** @deprecated Use `zernio.adcampaigns.listAdsAlerts` instead. */
    listAdsAlerts: this._bind(listAdsAlerts),
    /** @deprecated Use `zernio.adcampaigns.dismissAdsAlert` instead. */
    dismissAdsAlert: this._bind(dismissAdsAlert),
    /** @deprecated Use `zernio.adcampaigns.listTikTokSmartPlusReviews` instead. */
    listTikTokSmartPlusReviews: this._bind(listTikTokSmartPlusReviews),
    /** @deprecated Use `zernio.adcampaigns.listCampaignNegativeKeywordLists` instead. */
    listCampaignNegativeKeywordLists: this._bind(listCampaignNegativeKeywordLists),
    /** @deprecated Use `zernio.adcampaigns.replaceCampaignNegativeKeywordLists` instead. */
    replaceCampaignNegativeKeywordLists: this._bind(replaceCampaignNegativeKeywordLists),
    /** @deprecated Use `zernio.adcampaigns.editCampaignNegativeKeywordLists` instead. */
    editCampaignNegativeKeywordLists: this._bind(editCampaignNegativeKeywordLists),
    /** @deprecated Use `zernio.adcampaigns.boostPost` instead. */
    boostPost: this._bind(boostPost),
    /** @deprecated Use `zernio.adcampaigns.listGoogleAssetGroups` instead. */
    listGoogleAssetGroups: this._bind(listGoogleAssetGroups),
    /** @deprecated Use `zernio.adcampaigns.createGoogleAssetGroup` instead. */
    createGoogleAssetGroup: this._bind(createGoogleAssetGroup),
    /** @deprecated Use `zernio.adcampaigns.getGoogleAssetGroup` instead. */
    getGoogleAssetGroup: this._bind(getGoogleAssetGroup),
    /** @deprecated Use `zernio.adcampaigns.updateGoogleAssetGroup` instead. */
    updateGoogleAssetGroup: this._bind(updateGoogleAssetGroup),
    /** @deprecated Use `zernio.adcampaigns.removeGoogleAssetGroup` instead. */
    removeGoogleAssetGroup: this._bind(removeGoogleAssetGroup),
    /** @deprecated Use `zernio.adcampaigns.editGoogleAssetGroupAssets` instead. */
    editGoogleAssetGroupAssets: this._bind(editGoogleAssetGroupAssets),
    /** @deprecated Use `zernio.adcampaigns.replaceGoogleListingGroupFilters` instead. */
    replaceGoogleListingGroupFilters: this._bind(replaceGoogleListingGroupFilters),
    /** @deprecated Use `zernio.adcampaigns.createStandaloneAd` instead. */
    createStandaloneAd: this._bind(createStandaloneAd),
    /** @deprecated Use `zernio.adcampaigns.getCampaignConversionGoals` instead. */
    getCampaignConversionGoals: this._bind(getCampaignConversionGoals),
    /** @deprecated Use `zernio.adcampaigns.updateCampaignConversionGoals` instead. */
    updateCampaignConversionGoals: this._bind(updateCampaignConversionGoals),
    /** @deprecated Use `zernio.adaccounts.createZernioManagedAdAccount` instead. */
    createZernioManagedAdAccount: this._bind(createZernioManagedAdAccount),
    /** @deprecated Use `zernio.adaccounts.getManagedAdAccountPage` instead. */
    getManagedAdAccountPage: this._bind(getManagedAdAccountPage),
    /** @deprecated Use `zernio.adaccounts.connectManagedAdAccountPage` instead. */
    connectManagedAdAccountPage: this._bind(connectManagedAdAccountPage),
    /** @deprecated Use `zernio.adaccounts.checkManagedAdAccountPage` instead. */
    checkManagedAdAccountPage: this._bind(checkManagedAdAccountPage),
    /** @deprecated Use `zernio.adaccounts.createManagedAdAccountPagePortfolio` instead. */
    createManagedAdAccountPagePortfolio: this._bind(createManagedAdAccountPagePortfolio),
    /** @deprecated Use `zernio.adaccounts.getManagedMerchantCenter` instead. */
    getManagedMerchantCenter: this._bind(getManagedMerchantCenter),
    /** @deprecated Use `zernio.adaccounts.startManagedMerchantCenter` instead. */
    startManagedMerchantCenter: this._bind(startManagedMerchantCenter),
    /** @deprecated Use `zernio.adaccounts.checkManagedMerchantCenter` instead. */
    checkManagedMerchantCenter: this._bind(checkManagedMerchantCenter),
    /** @deprecated Use `zernio.adaccounts.connectManagedAdAccountConversions` instead. */
    connectManagedAdAccountConversions: this._bind(connectManagedAdAccountConversions),
    /** @deprecated Use `zernio.adaccounts.getAdComments` instead. */
    getAdComments: this._bind(getAdComments),
    /** @deprecated Use `zernio.adaccounts.replyToAdComment` instead. */
    replyToAdComment: this._bind(replyToAdComment),
    /** @deprecated Use `zernio.adaccounts.hideAdComment` instead. */
    hideAdComment: this._bind(hideAdComment),
    /** @deprecated Use `zernio.adaccounts.deleteAdComment` instead. */
    deleteAdComment: this._bind(deleteAdComment),
    /** @deprecated Use `zernio.adaccounts.listAdsBusinessCenters` instead. */
    listAdsBusinessCenters: this._bind(listAdsBusinessCenters),
    /** @deprecated Use `zernio.adaccounts.getAdsActivityLog` instead. */
    getAdsActivityLog: this._bind(getAdsActivityLog),
    /** @deprecated Use `zernio.adaccounts.listAdStudies` instead. */
    listAdStudies: this._bind(listAdStudies),
    /** @deprecated Use `zernio.adaccounts.listAdsInstagramAccounts` instead. */
    listAdsInstagramAccounts: this._bind(listAdsInstagramAccounts),
    /** @deprecated Use `zernio.adaccounts.listAdsInstagramPosts` instead. */
    listAdsInstagramPosts: this._bind(listAdsInstagramPosts),
    /** @deprecated Use `zernio.adaccounts.listAdvertisableApplications` instead. */
    listAdvertisableApplications: this._bind(listAdvertisableApplications),
    /** @deprecated Use `zernio.adaccounts.getIosFourteenCampaignLimits` instead. */
    getIosFourteenCampaignLimits: this._bind(getIosFourteenCampaignLimits),
    /** @deprecated Use `zernio.adaccounts.listMetaBusinesses` instead. */
    listMetaBusinesses: this._bind(listMetaBusinesses),
    /** @deprecated Use `zernio.adaccounts.listMetaBusinessUsers` instead. */
    listMetaBusinessUsers: this._bind(listMetaBusinessUsers),
    /** @deprecated Use `zernio.adaccounts.listPageUsers` instead. */
    listPageUsers: this._bind(listPageUsers),
    /** @deprecated Use `zernio.adaccounts.assignPageUser` instead. */
    assignPageUser: this._bind(assignPageUser),
    /** @deprecated Use `zernio.adaccounts.removePageUser` instead. */
    removePageUser: this._bind(removePageUser),
    /** @deprecated Use `zernio.adaccounts.listAdLabels` instead. */
    listAdLabels: this._bind(listAdLabels),
    /** @deprecated Use `zernio.adaccounts.createAdLabel` instead. */
    createAdLabel: this._bind(createAdLabel),
    /** @deprecated Use `zernio.adaccounts.updateAdLabel` instead. */
    updateAdLabel: this._bind(updateAdLabel),
    /** @deprecated Use `zernio.adaccounts.removeAdLabel` instead. */
    removeAdLabel: this._bind(removeAdLabel),
    /** @deprecated Use `zernio.adaccounts.attachAdLabel` instead. */
    attachAdLabel: this._bind(attachAdLabel),
    /** @deprecated Use `zernio.adaccounts.detachAdLabel` instead. */
    detachAdLabel: this._bind(detachAdLabel),
    /** @deprecated Use `zernio.adaccounts.listHighDemandPeriods` instead. */
    listHighDemandPeriods: this._bind(listHighDemandPeriods),
    /** @deprecated Use `zernio.adaccounts.createHighDemandPeriod` instead. */
    createHighDemandPeriod: this._bind(createHighDemandPeriod),
    /** @deprecated Use `zernio.adaccounts.listValueRuleSets` instead. */
    listValueRuleSets: this._bind(listValueRuleSets),
    /** @deprecated Use `zernio.adaccounts.createValueRuleSet` instead. */
    createValueRuleSet: this._bind(createValueRuleSet),
    /** @deprecated Use `zernio.adaccounts.getValueRuleSet` instead. */
    getValueRuleSet: this._bind(getValueRuleSet),
    /** @deprecated Use `zernio.adaccounts.updateValueRuleSet` instead. */
    updateValueRuleSet: this._bind(updateValueRuleSet),
    /** @deprecated Use `zernio.adaccounts.deleteValueRuleSet` instead. */
    deleteValueRuleSet: this._bind(deleteValueRuleSet),
    /** @deprecated Use `zernio.adaccounts.listAdNegativeKeywordLists` instead. */
    listAdNegativeKeywordLists: this._bind(listAdNegativeKeywordLists),
    /** @deprecated Use `zernio.adaccounts.createAdNegativeKeywordList` instead. */
    createAdNegativeKeywordList: this._bind(createAdNegativeKeywordList),
    /** @deprecated Use `zernio.adaccounts.getAdNegativeKeywordList` instead. */
    getAdNegativeKeywordList: this._bind(getAdNegativeKeywordList),
    /** @deprecated Use `zernio.adaccounts.updateAdNegativeKeywordList` instead. */
    updateAdNegativeKeywordList: this._bind(updateAdNegativeKeywordList),
    /** @deprecated Use `zernio.adaccounts.deleteAdNegativeKeywordList` instead. */
    deleteAdNegativeKeywordList: this._bind(deleteAdNegativeKeywordList),
    /** @deprecated Use `zernio.adaccounts.replaceAdNegativeKeywordListKeywords` instead. */
    replaceAdNegativeKeywordListKeywords: this._bind(replaceAdNegativeKeywordListKeywords),
    /** @deprecated Use `zernio.adaccounts.editAdNegativeKeywordListKeywords` instead. */
    editAdNegativeKeywordListKeywords: this._bind(editAdNegativeKeywordListKeywords),
    /** @deprecated Use `zernio.adaccounts.listAccountCallouts` instead. */
    listAccountCallouts: this._bind(listAccountCallouts),
    /** @deprecated Use `zernio.adaccounts.addAccountCallouts` instead. */
    addAccountCallouts: this._bind(addAccountCallouts),
    /** @deprecated Use `zernio.adaccounts.updateAccountCallouts` instead. */
    updateAccountCallouts: this._bind(updateAccountCallouts),
    /** @deprecated Use `zernio.adaccounts.removeAccountCallout` instead. */
    removeAccountCallout: this._bind(removeAccountCallout),
    /** @deprecated Use `zernio.adaccounts.listAccountSitelinks` instead. */
    listAccountSitelinks: this._bind(listAccountSitelinks),
    /** @deprecated Use `zernio.adaccounts.addAccountSitelinks` instead. */
    addAccountSitelinks: this._bind(addAccountSitelinks),
    /** @deprecated Use `zernio.adaccounts.updateAccountSitelinks` instead. */
    updateAccountSitelinks: this._bind(updateAccountSitelinks),
    /** @deprecated Use `zernio.adaccounts.removeAccountSitelink` instead. */
    removeAccountSitelink: this._bind(removeAccountSitelink),
    /** @deprecated Use `zernio.adaccounts.listAccountStructuredSnippets` instead. */
    listAccountStructuredSnippets: this._bind(listAccountStructuredSnippets),
    /** @deprecated Use `zernio.adaccounts.addAccountStructuredSnippets` instead. */
    addAccountStructuredSnippets: this._bind(addAccountStructuredSnippets),
    /** @deprecated Use `zernio.adaccounts.updateAccountStructuredSnippets` instead. */
    updateAccountStructuredSnippets: this._bind(updateAccountStructuredSnippets),
    /** @deprecated Use `zernio.adaccounts.removeAccountStructuredSnippet` instead. */
    removeAccountStructuredSnippet: this._bind(removeAccountStructuredSnippet),
    /** @deprecated Use `zernio.adaccounts.listAccountCallAssets` instead. */
    listAccountCallAssets: this._bind(listAccountCallAssets),
    /** @deprecated Use `zernio.adaccounts.addAccountCallAssets` instead. */
    addAccountCallAssets: this._bind(addAccountCallAssets),
    /** @deprecated Use `zernio.adaccounts.updateAccountCallAssets` instead. */
    updateAccountCallAssets: this._bind(updateAccountCallAssets),
    /** @deprecated Use `zernio.adaccounts.removeAccountCallAsset` instead. */
    removeAccountCallAsset: this._bind(removeAccountCallAsset),
    /** @deprecated Use `zernio.adaccounts.getAdAccountHierarchy` instead. */
    getAdAccountHierarchy: this._bind(getAdAccountHierarchy),
    /** @deprecated Use `zernio.adaccounts.inviteAdAccountToManager` instead. */
    inviteAdAccountToManager: this._bind(inviteAdAccountToManager),
    /** @deprecated Use `zernio.adaccounts.updateAdAccountManagerLink` instead. */
    updateAdAccountManagerLink: this._bind(updateAdAccountManagerLink),
    /** @deprecated Use `zernio.adaccounts.getAdAccountBilling` instead. */
    getAdAccountBilling: this._bind(getAdAccountBilling),
    /** @deprecated Use `zernio.adaccounts.setUpAdAccountBilling` instead. */
    setUpAdAccountBilling: this._bind(setUpAdAccountBilling),
    /** @deprecated Use `zernio.adaccounts.listAdAccountUserInvitations` instead. */
    listAdAccountUserInvitations: this._bind(listAdAccountUserInvitations),
    /** @deprecated Use `zernio.adaccounts.inviteAdAccountUser` instead. */
    inviteAdAccountUser: this._bind(inviteAdAccountUser),
    /** @deprecated Use `zernio.adaccounts.revokeAdAccountUserInvitation` instead. */
    revokeAdAccountUserInvitation: this._bind(revokeAdAccountUserInvitation),
    /** @deprecated Use `zernio.adaccounts.listAdAccountUserInvitationApprovals` instead. */
    listAdAccountUserInvitationApprovals: this._bind(listAdAccountUserInvitationApprovals),
    /** @deprecated Use `zernio.adaccounts.withdrawAdAccountUserInvitationApproval` instead. */
    withdrawAdAccountUserInvitationApproval: this._bind(withdrawAdAccountUserInvitationApproval),
    /** @deprecated Use `zernio.adaccounts.listAdAccountUsers` instead. */
    listAdAccountUsers: this._bind(listAdAccountUsers),
    /** @deprecated Use `zernio.adaccounts.assignAdAccountUser` instead. */
    assignAdAccountUser: this._bind(assignAdAccountUser),
    /** @deprecated Use `zernio.adaccounts.removeAdAccountUser` instead. */
    removeAdAccountUser: this._bind(removeAdAccountUser),
    /** @deprecated Use `zernio.adaccounts.getAdAccountFinance` instead. */
    getAdAccountFinance: this._bind(getAdAccountFinance),
    /** @deprecated Use `zernio.adaccounts.getAdAccountHealth` instead. */
    getAdAccountHealth: this._bind(getAdAccountHealth),
    /** @deprecated Use `zernio.adaccounts.getAdAccountLiveEntities` instead. */
    getAdAccountLiveEntities: this._bind(getAdAccountLiveEntities),
    /** @deprecated Use `zernio.adaccounts.createAdAccount` instead. */
    createAdAccount: this._bind(createAdAccount),
    /** @deprecated Use `zernio.adaccounts.listAdAccounts` instead. */
    listAdAccounts: this._bind(listAdAccounts),
    /** @deprecated Use `zernio.adaccounts.updateAdAccount` instead. */
    updateAdAccount: this._bind(updateAdAccount),
    /** @deprecated Use `zernio.adaccounts.getManagedAdsEnrollment` instead. */
    getManagedAdsEnrollment: this._bind(getManagedAdsEnrollment),
    /** @deprecated Use `zernio.adaccounts.createManagedAdsEnrollment` instead. */
    createManagedAdsEnrollment: this._bind(createManagedAdsEnrollment),
    /** @deprecated Use `zernio.adaccounts.updateManagedAdsEnrollment` instead. */
    updateManagedAdsEnrollment: this._bind(updateManagedAdsEnrollment),
    /** @deprecated Use `zernio.adaccounts.verifyManagedAdsContactEmail` instead. */
    verifyManagedAdsContactEmail: this._bind(verifyManagedAdsContactEmail),
    /** @deprecated Use `zernio.adaccounts.resendManagedAdsVerification` instead. */
    resendManagedAdsVerification: this._bind(resendManagedAdsVerification),
    /** @deprecated Use `zernio.adaccounts.changeManagedAdsContactEmail` instead. */
    changeManagedAdsContactEmail: this._bind(changeManagedAdsContactEmail),
    /** @deprecated Use `zernio.adaccounts.answerManagedAdsInfoRequest` instead. */
    answerManagedAdsInfoRequest: this._bind(answerManagedAdsInfoRequest),
    /** @deprecated Use `zernio.adaccounts.prefillManagedAdsEnrollment` instead. */
    prefillManagedAdsEnrollment: this._bind(prefillManagedAdsEnrollment),
    /** @deprecated Use `zernio.adaccounts.createManagedAdsDocumentUpload` instead. */
    createManagedAdsDocumentUpload: this._bind(createManagedAdsDocumentUpload),
    /** @deprecated Use `zernio.adaccounts.askManagedAdsOwner` instead. */
    askManagedAdsOwner: this._bind(askManagedAdsOwner),
    /** @deprecated Use `zernio.adaccounts.getManagedAdsCapabilities` instead. */
    getManagedAdsCapabilities: this._bind(getManagedAdsCapabilities),
    /** @deprecated Use `zernio.adaccounts.getManagedAppAuthorization` instead. */
    getManagedAppAuthorization: this._bind(getManagedAppAuthorization),
    /** @deprecated Use `zernio.adaccounts.listManagedAdReviews` instead. */
    listManagedAdReviews: this._bind(listManagedAdReviews),
    /** @deprecated Use `zernio.adaccounts.disputeManagedAdReview` instead. */
    disputeManagedAdReview: this._bind(disputeManagedAdReview),
    /** @deprecated Use `zernio.adaccounts.recheckManagedAdReview` instead. */
    recheckManagedAdReview: this._bind(recheckManagedAdReview),
    /** @deprecated Use `zernio.adaccounts.getAdBudget` instead. */
    getAdBudget: this._bind(getAdBudget),
    /** @deprecated Use `zernio.adaccounts.getAdSpendStatement` instead. */
    getAdSpendStatement: this._bind(getAdSpendStatement),
    /** @deprecated Use `zernio.adaccounts.setManagedAdAccountMonthlyCap` instead. */
    setManagedAdAccountMonthlyCap: this._bind(setManagedAdAccountMonthlyCap),
    /** @deprecated Use `zernio.adaccounts.pauseManagedAdAccount` instead. */
    pauseManagedAdAccount: this._bind(pauseManagedAdAccount),
    /** @deprecated Use `zernio.adaccounts.resumeManagedAdAccount` instead. */
    resumeManagedAdAccount: this._bind(resumeManagedAdAccount),
    /** @deprecated Use `zernio.adaccounts.stopManagedAdAccountSpend` instead. */
    stopManagedAdAccountSpend: this._bind(stopManagedAdAccountSpend),
    /** @deprecated Use `zernio.adaccounts.keepManagedAdAccount` instead. */
    keepManagedAdAccount: this._bind(keepManagedAdAccount),
    /** @deprecated Use `zernio.adaccounts.closeManagedAdAccount` instead. */
    closeManagedAdAccount: this._bind(closeManagedAdAccount),
    /** @deprecated Use `zernio.adaccounts.getDsaDefaults` instead. */
    getDsaDefaults: this._bind(getDsaDefaults),
    /** @deprecated Use `zernio.adaccounts.getDsaRecommendations` instead. */
    getDsaRecommendations: this._bind(getDsaRecommendations),
    /** @deprecated Use `zernio.adaccounts.listCustomConversions` instead. */
    listCustomConversions: this._bind(listCustomConversions),
    /** @deprecated Use `zernio.adaccounts.createCustomConversion` instead. */
    createCustomConversion: this._bind(createCustomConversion),
    /** @deprecated Use `zernio.adaccounts.listTikTokAdPixels` instead. */
    listTikTokAdPixels: this._bind(listTikTokAdPixels),
    /** @deprecated Use `zernio.adcreatives.generateAdPreviews` instead. */
    generateAdPreviews: this._bind(generateAdPreviews),
    /** @deprecated Use `zernio.adcreatives.getAdPreviews` instead. */
    getAdPreviews: this._bind(getAdPreviews),
    /** @deprecated Use `zernio.adcreatives.getAdMedia` instead. */
    getAdMedia: this._bind(getAdMedia),
    /** @deprecated Use `zernio.adcreatives.listAdsTikTokIdentities` instead. */
    listAdsTikTokIdentities: this._bind(listAdsTikTokIdentities),
    /** @deprecated Use `zernio.adcreatives.listAdCreatives` instead. */
    listAdCreatives: this._bind(listAdCreatives),
    /** @deprecated Use `zernio.adcreatives.createAdCreative` instead. */
    createAdCreative: this._bind(createAdCreative),
    /** @deprecated Use `zernio.adcreatives.getAdCreative` instead. */
    getAdCreative: this._bind(getAdCreative),
    /** @deprecated Use `zernio.adcreatives.updateAdCreative` instead. */
    updateAdCreative: this._bind(updateAdCreative),
    /** @deprecated Use `zernio.adcreatives.deleteAdCreative` instead. */
    deleteAdCreative: this._bind(deleteAdCreative),
    /** @deprecated Use `zernio.adcreatives.uploadAdImage` instead. */
    uploadAdImage: this._bind(uploadAdImage),
    /** @deprecated Use `zernio.adcreatives.listAdImages` instead. */
    listAdImages: this._bind(listAdImages),
    /** @deprecated Use `zernio.adcreatives.uploadAdVideo` instead. */
    uploadAdVideo: this._bind(uploadAdVideo),
    /** @deprecated Use `zernio.adcreatives.listAdVideos` instead. */
    listAdVideos: this._bind(listAdVideos),
    /** @deprecated Use `zernio.adcreatives.getAdVideoStatus` instead. */
    getAdVideoStatus: this._bind(getAdVideoStatus),
    /** @deprecated Use `zernio.adcreatives.deleteAdVideo` instead. */
    deleteAdVideo: this._bind(deleteAdVideo),
    /** @deprecated Use `zernio.adcreatives.listPartnershipAdContent` instead. */
    listPartnershipAdContent: this._bind(listPartnershipAdContent),
    /** @deprecated Use `zernio.adcreatives.listPartnershipAdPermissions` instead. */
    listPartnershipAdPermissions: this._bind(listPartnershipAdPermissions),
    /** @deprecated Use `zernio.adcreatives.setPartnershipAdPermission` instead. */
    setPartnershipAdPermission: this._bind(setPartnershipAdPermission),
    /** @deprecated Use `zernio.adcreatives.checkPartnershipApprovedCreators` instead. */
    checkPartnershipApprovedCreators: this._bind(checkPartnershipApprovedCreators),
    /** @deprecated Use `zernio.adcreatives.approvePartnershipCreator` instead. */
    approvePartnershipCreator: this._bind(approvePartnershipCreator),
    /** @deprecated Use `zernio.adcreatives.removePartnershipApprovedCreator` instead. */
    removePartnershipApprovedCreator: this._bind(removePartnershipApprovedCreator),
    /** @deprecated Use `zernio.adcreatives.listPartnershipCreatorPosts` instead. */
    listPartnershipCreatorPosts: this._bind(listPartnershipCreatorPosts),
    /** @deprecated Use `zernio.adcreatives.createPartnershipAdCode` instead. */
    createPartnershipAdCode: this._bind(createPartnershipAdCode),
    /** @deprecated Use `zernio.adcreatives.deletePartnershipAdCode` instead. */
    deletePartnershipAdCode: this._bind(deletePartnershipAdCode),
    /** @deprecated Use `zernio.adcreatives.listPartnershipBoostAccess` instead. */
    listPartnershipBoostAccess: this._bind(listPartnershipBoostAccess),
    /** @deprecated Use `zernio.adcreatives.setPartnershipBoostAccess` instead. */
    setPartnershipBoostAccess: this._bind(setPartnershipBoostAccess),
    /** @deprecated Use `zernio.adaudiences.listMetaSavedAudiences` instead. */
    listMetaSavedAudiences: this._bind(listMetaSavedAudiences),
    /** @deprecated Use `zernio.adaudiences.getMetaSavedAudience` instead. */
    getMetaSavedAudience: this._bind(getMetaSavedAudience),
    /** @deprecated Use `zernio.adaudiences.listAdAudiences` instead. */
    listAdAudiences: this._bind(listAdAudiences),
    /** @deprecated Use `zernio.adaudiences.createAdAudience` instead. */
    createAdAudience: this._bind(createAdAudience),
    /** @deprecated Use `zernio.adaudiences.getAdAudience` instead. */
    getAdAudience: this._bind(getAdAudience),
    /** @deprecated Use `zernio.adaudiences.updateAdAudience` instead. */
    updateAdAudience: this._bind(updateAdAudience),
    /** @deprecated Use `zernio.adaudiences.deleteAdAudience` instead. */
    deleteAdAudience: this._bind(deleteAdAudience),
    /** @deprecated Use `zernio.adaudiences.addUsersToAdAudience` instead. */
    addUsersToAdAudience: this._bind(addUsersToAdAudience),
    /** @deprecated Use `zernio.adaudiences.removeUsersFromAdAudience` instead. */
    removeUsersFromAdAudience: this._bind(removeUsersFromAdAudience),
    /** @deprecated Use `zernio.adaudiences.replaceAdAudienceCompanies` instead. */
    replaceAdAudienceCompanies: this._bind(replaceAdAudienceCompanies),
    /** @deprecated Use `zernio.adtargeting.searchAdInterests` instead. */
    searchAdInterests: this._bind(searchAdInterests),
    /** @deprecated Use `zernio.adtargeting.searchAdTargeting` instead. */
    searchAdTargeting: this._bind(searchAdTargeting),
    /** @deprecated Use `zernio.adtargeting.browseAdTargeting` instead. */
    browseAdTargeting: this._bind(browseAdTargeting),
    /** @deprecated Use `zernio.adtargeting.estimateAdReach` instead. */
    estimateAdReach: this._bind(estimateAdReach),
    /** @deprecated Use `zernio.adtargeting.getLinkedInBidPricing` instead. */
    getLinkedInBidPricing: this._bind(getLinkedInBidPricing),
    /** @deprecated Use `zernio.adtargeting.getLinkedInSupplyForecast` instead. */
    getLinkedInSupplyForecast: this._bind(getLinkedInSupplyForecast),
    /** @deprecated Use `zernio.adinsights.getAdsSearchTerms` instead. */
    getAdsSearchTerms: this._bind(getAdsSearchTerms),
    /** @deprecated Use `zernio.adinsights.listLocalServicesLeads` instead. */
    listLocalServicesLeads: this._bind(listLocalServicesLeads),
    /** @deprecated Use `zernio.adinsights.listLocalServicesLeadConversations` instead. */
    listLocalServicesLeadConversations: this._bind(listLocalServicesLeadConversations),
    /** @deprecated Use `zernio.adinsights.getCampaignAnalytics` instead. */
    getCampaignAnalytics: this._bind(getCampaignAnalytics),
    /** @deprecated Use `zernio.adinsights.generateKeywordIdeas` instead. */
    generateKeywordIdeas: this._bind(generateKeywordIdeas),
    /** @deprecated Use `zernio.adinsights.generateKeywordHistoricalMetrics` instead. */
    generateKeywordHistoricalMetrics: this._bind(generateKeywordHistoricalMetrics),
    /** @deprecated Use `zernio.adinsights.queryAdInsights` instead. */
    queryAdInsights: this._bind(queryAdInsights),
    /** @deprecated Use `zernio.adinsights.createAdInsightsReport` instead. */
    createAdInsightsReport: this._bind(createAdInsightsReport),
    /** @deprecated Use `zernio.adinsights.getAdInsightsReport` instead. */
    getAdInsightsReport: this._bind(getAdInsightsReport),
    /** @deprecated Use `zernio.adinsights.getAdAnalytics` instead. */
    getAdAnalytics: this._bind(getAdAnalytics),
    /** @deprecated Use `zernio.adinsights.getTikTokSmartPlusMaterialReport` instead. */
    getTikTokSmartPlusMaterialReport: this._bind(getTikTokSmartPlusMaterialReport),
    /** @deprecated Use `zernio.conversions.testCustomEndpoint` instead. */
    testCustomEndpoint: this._bind(testCustomEndpoint),
    /** @deprecated Use `zernio.conversions.createFacebookDataset` instead. */
    createFacebookDataset: this._bind(createFacebookDataset),
    /** @deprecated Use `zernio.conversions.getConversionsQuality` instead. */
    getConversionsQuality: this._bind(getConversionsQuality),
    /** @deprecated Use `zernio.conversions.sendConversions` instead. */
    sendConversions: this._bind(sendConversions),
    /** @deprecated Use `zernio.conversions.adjustConversions` instead. */
    adjustConversions: this._bind(adjustConversions),
    /** @deprecated Use `zernio.conversions.listConversionActions` instead. */
    listConversionActions: this._bind(listConversionActions),
    /** @deprecated Use `zernio.conversions.createConversionAction` instead. */
    createConversionAction: this._bind(createConversionAction),
    /** @deprecated Use `zernio.conversions.listAdConversionGoals` instead. */
    listAdConversionGoals: this._bind(listAdConversionGoals),
    /** @deprecated Use `zernio.conversions.updateAdConversionGoals` instead. */
    updateAdConversionGoals: this._bind(updateAdConversionGoals),
    /** @deprecated Use `zernio.conversions.updateConversionAction` instead. */
    updateConversionAction: this._bind(updateConversionAction),
    /** @deprecated Use `zernio.conversions.listCustomConversionGoals` instead. */
    listCustomConversionGoals: this._bind(listCustomConversionGoals),
    /** @deprecated Use `zernio.conversions.createCustomConversionGoal` instead. */
    createCustomConversionGoal: this._bind(createCustomConversionGoal),
    /** @deprecated Use `zernio.conversions.updateCustomConversionGoal` instead. */
    updateCustomConversionGoal: this._bind(updateCustomConversionGoal),
    /** @deprecated Use `zernio.conversions.removeCustomConversionGoal` instead. */
    removeCustomConversionGoal: this._bind(removeCustomConversionGoal),
    /** @deprecated Use `zernio.conversions.listEvents` instead. */
    listEvents: this._bind(listEvents),
    /** @deprecated Use `zernio.conversions.sendEvents` instead. */
    sendEvents: this._bind(sendEvents),
    /** @deprecated Use `zernio.conversions.getConversionPaths` instead. */
    getConversionPaths: this._bind(getConversionPaths),
    /** @deprecated Use `zernio.conversions.getSurveyAnswers` instead. */
    getSurveyAnswers: this._bind(getSurveyAnswers),
    /** @deprecated Use `zernio.conversions.getLtvCohorts` instead. */
    getLtvCohorts: this._bind(getLtvCohorts),
    /** @deprecated Use `zernio.conversions.getEventsAccuracy` instead. */
    getEventsAccuracy: this._bind(getEventsAccuracy),
    /** @deprecated Use `zernio.conversions.getEventsOverview` instead. */
    getEventsOverview: this._bind(getEventsOverview),
    /** @deprecated Use `zernio.conversions.getEventsOverviewDaily` instead. */
    getEventsOverviewDaily: this._bind(getEventsOverviewDaily),
    /** @deprecated Use `zernio.conversions.listEventNames` instead. */
    listEventNames: this._bind(listEventNames),
    /** @deprecated Use `zernio.conversions.getEvent` instead. */
    getEvent: this._bind(getEvent),
    /** @deprecated Use `zernio.conversions.restateEvent` instead. */
    restateEvent: this._bind(restateEvent),
    /** @deprecated Use `zernio.conversions.retractEvent` instead. */
    retractEvent: this._bind(retractEvent),
    /** @deprecated Use `zernio.conversions.listEventDestinations` instead. */
    listEventDestinations: this._bind(listEventDestinations),
    /** @deprecated Use `zernio.conversions.createEventDestination` instead. */
    createEventDestination: this._bind(createEventDestination),
    /** @deprecated Use `zernio.conversions.deleteEventDestination` instead. */
    deleteEventDestination: this._bind(deleteEventDestination),
    /** @deprecated Use `zernio.conversions.listForwardingRules` instead. */
    listForwardingRules: this._bind(listForwardingRules),
    /** @deprecated Use `zernio.conversions.createForwardingRule` instead. */
    createForwardingRule: this._bind(createForwardingRule),
    /** @deprecated Use `zernio.conversions.updateForwardingRule` instead. */
    updateForwardingRule: this._bind(updateForwardingRule),
    /** @deprecated Use `zernio.conversions.deleteForwardingRule` instead. */
    deleteForwardingRule: this._bind(deleteForwardingRule),
    /** @deprecated Use `zernio.conversions.listTrackingSites` instead. */
    listTrackingSites: this._bind(listTrackingSites),
    /** @deprecated Use `zernio.conversions.createTrackingSite` instead. */
    createTrackingSite: this._bind(createTrackingSite),
    /** @deprecated Use `zernio.conversions.getTrackingSite` instead. */
    getTrackingSite: this._bind(getTrackingSite),
    /** @deprecated Use `zernio.conversions.updateTrackingSite` instead. */
    updateTrackingSite: this._bind(updateTrackingSite),
    /** @deprecated Use `zernio.conversions.deleteTrackingSite` instead. */
    deleteTrackingSite: this._bind(deleteTrackingSite),
    /** @deprecated Use `zernio.conversions.rotateTrackingSiteKey` instead. */
    rotateTrackingSiteKey: this._bind(rotateTrackingSiteKey),
    /** @deprecated Use `zernio.conversions.checkTrackingSiteProxy` instead. */
    checkTrackingSiteProxy: this._bind(checkTrackingSiteProxy),
    /** @deprecated Use `zernio.conversions.checkTrackingSiteTag` instead. */
    checkTrackingSiteTag: this._bind(checkTrackingSiteTag),
    /** @deprecated Use `zernio.conversions.getTrackingSiteDnsSetup` instead. */
    getTrackingSiteDnsSetup: this._bind(getTrackingSiteDnsSetup),
    /** @deprecated Use `zernio.conversions.checkTrackingSiteHostname` instead. */
    checkTrackingSiteHostname: this._bind(checkTrackingSiteHostname),
    /** @deprecated Use `zernio.conversions.installTrackingSiteWithTagManager` instead. */
    installTrackingSiteWithTagManager: this._bind(installTrackingSiteWithTagManager),
    /** @deprecated Use `zernio.conversions.retryTrackingSiteInstall` instead. */
    retryTrackingSiteInstall: this._bind(retryTrackingSiteInstall),
    /** @deprecated Use `zernio.conversions.sendTrackingSiteInstallEmail` instead. */
    sendTrackingSiteInstallEmail: this._bind(sendTrackingSiteInstallEmail),
    /** @deprecated Use `zernio.conversions.listTrackingSiteRecentHits` instead. */
    listTrackingSiteRecentHits: this._bind(listTrackingSiteRecentHits),
    /** @deprecated Use `zernio.conversions.listTrackingSiteSeenEvents` instead. */
    listTrackingSiteSeenEvents: this._bind(listTrackingSiteSeenEvents),
    /** @deprecated Use `zernio.conversions.listTrackingSiteAdClicks` instead. */
    listTrackingSiteAdClicks: this._bind(listTrackingSiteAdClicks),
    /** @deprecated Use `zernio.conversions.listTrackingSiteAdAccounts` instead. */
    listTrackingSiteAdAccounts: this._bind(listTrackingSiteAdAccounts),
    /** @deprecated Use `zernio.conversions.linkTrackingSiteAdAccount` instead. */
    linkTrackingSiteAdAccount: this._bind(linkTrackingSiteAdAccount),
    /** @deprecated Use `zernio.conversions.listTagManagerContainers` instead. */
    listTagManagerContainers: this._bind(listTagManagerContainers),
    /** @deprecated Use `zernio.conversions.listAdConversionDestinations` instead. */
    listAdConversionDestinations: this._bind(listAdConversionDestinations),
    /** @deprecated Use `zernio.conversions.createAdConversionDestination` instead. */
    createAdConversionDestination: this._bind(createAdConversionDestination),
    /** @deprecated Use `zernio.conversions.getAdConversionDestination` instead. */
    getAdConversionDestination: this._bind(getAdConversionDestination),
    /** @deprecated Use `zernio.conversions.updateAdConversionDestination` instead. */
    updateAdConversionDestination: this._bind(updateAdConversionDestination),
    /** @deprecated Use `zernio.conversions.deleteAdConversionDestination` instead. */
    deleteAdConversionDestination: this._bind(deleteAdConversionDestination),
    /** @deprecated Use `zernio.conversions.listAdConversionAssociations` instead. */
    listAdConversionAssociations: this._bind(listAdConversionAssociations),
    /** @deprecated Use `zernio.conversions.addAdConversionAssociations` instead. */
    addAdConversionAssociations: this._bind(addAdConversionAssociations),
    /** @deprecated Use `zernio.conversions.removeAdConversionAssociations` instead. */
    removeAdConversionAssociations: this._bind(removeAdConversionAssociations),
    /** @deprecated Use `zernio.conversions.getAdConversionMetrics` instead. */
    getAdConversionMetrics: this._bind(getAdConversionMetrics),
    /** @deprecated Use `zernio.conversions.listAdCustomConversions` instead. */
    listAdCustomConversions: this._bind(listAdCustomConversions),
    /** @deprecated Use `zernio.conversions.createAdCustomConversion` instead. */
    createAdCustomConversion: this._bind(createAdCustomConversion),
    /** @deprecated Use `zernio.conversions.listConversionDestinations` instead. */
    listConversionDestinations: this._bind(listConversionDestinations),
    /** @deprecated Use `zernio.conversions.createConversionDestination` instead. */
    createConversionDestination: this._bind(createConversionDestination),
    /** @deprecated Use `zernio.conversions.getConversionDestination` instead. */
    getConversionDestination: this._bind(getConversionDestination),
    /** @deprecated Use `zernio.conversions.updateConversionDestination` instead. */
    updateConversionDestination: this._bind(updateConversionDestination),
    /** @deprecated Use `zernio.conversions.deleteConversionDestination` instead. */
    deleteConversionDestination: this._bind(deleteConversionDestination),
    /** @deprecated Use `zernio.conversions.listConversionAssociations` instead. */
    listConversionAssociations: this._bind(listConversionAssociations),
    /** @deprecated Use `zernio.conversions.addConversionAssociations` instead. */
    addConversionAssociations: this._bind(addConversionAssociations),
    /** @deprecated Use `zernio.conversions.removeConversionAssociations` instead. */
    removeConversionAssociations: this._bind(removeConversionAssociations),
    /** @deprecated Use `zernio.conversions.getConversionMetrics` instead. */
    getConversionMetrics: this._bind(getConversionMetrics),
    /** @deprecated Use `zernio.messagingads.createMessagingAd` instead. */
    createMessagingAd: this._bind(createMessagingAd),
    /** @deprecated Use `zernio.messagingads.listAdPresets` instead. */
    listAdPresets: this._bind(listAdPresets),
    /** @deprecated Use `zernio.messagingads.createCallAd` instead. */
    createCallAd: this._bind(createCallAd),
    /** @deprecated Use `zernio.messagingads.createCtwaAd` instead. */
    createCtwaAd: this._bind(createCtwaAd),
    /** @deprecated Use `zernio.reachandfrequency.createRfPrediction` instead. */
    createRfPrediction: this._bind(createRfPrediction),
    /** @deprecated Use `zernio.reachandfrequency.getRfPrediction` instead. */
    getRfPrediction: this._bind(getRfPrediction),
    /** @deprecated Use `zernio.reachandfrequency.cancelRfReservation` instead. */
    cancelRfReservation: this._bind(cancelRfReservation),
    /** @deprecated Use `zernio.reachandfrequency.reserveRfPrediction` instead. */
    reserveRfPrediction: this._bind(reserveRfPrediction),
    /** @deprecated Use `zernio.leadgen.listLeads` instead. */
    listLeads: this._bind(listLeads),
    /** @deprecated Use `zernio.leadgen.countLeads` instead. */
    countLeads: this._bind(countLeads),
    /** @deprecated Use `zernio.leadgen.updateLead` instead. */
    updateLead: this._bind(updateLead),
    /** @deprecated Use `zernio.leadgen.deleteLead` instead. */
    deleteLead: this._bind(deleteLead),
    /** @deprecated Use `zernio.leadgen.createLead` instead. */
    createLead: this._bind(createLead),
    /** @deprecated Use `zernio.leadgen.listLeadForms` instead. */
    listLeadForms: this._bind(listLeadForms),
    /** @deprecated Use `zernio.leadgen.createLeadForm` instead. */
    createLeadForm: this._bind(createLeadForm),
    /** @deprecated Use `zernio.leadgen.getLeadForm` instead. */
    getLeadForm: this._bind(getLeadForm),
    /** @deprecated Use `zernio.leadgen.archiveLeadForm` instead. */
    archiveLeadForm: this._bind(archiveLeadForm),
    /** @deprecated Use `zernio.leadgen.listFormLeads` instead. */
    listFormLeads: this._bind(listFormLeads),
    /** @deprecated Use `zernio.leadgen.createTestLead` instead. */
    createTestLead: this._bind(createTestLead),
    /** @deprecated Use `zernio.leadgen.deleteTestLead` instead. */
    deleteTestLead: this._bind(deleteTestLead),
    /** @deprecated Use `zernio.trackingtags.getAdTrackingTags` instead. */
    getAdTrackingTags: this._bind(getAdTrackingTags),
    /** @deprecated Use `zernio.trackingtags.updateAdTrackingTags` instead. */
    updateAdTrackingTags: this._bind(updateAdTrackingTags),
    /** @deprecated Use `zernio.trackingtags.listTrackingTags` instead. */
    listTrackingTags: this._bind(listTrackingTags),
    /** @deprecated Use `zernio.trackingtags.createTrackingTag` instead. */
    createTrackingTag: this._bind(createTrackingTag),
    /** @deprecated Use `zernio.trackingtags.getTrackingTag` instead. */
    getTrackingTag: this._bind(getTrackingTag),
    /** @deprecated Use `zernio.trackingtags.updateTrackingTag` instead. */
    updateTrackingTag: this._bind(updateTrackingTag),
    /** @deprecated Use `zernio.trackingtags.listTrackingTagSharedAccounts` instead. */
    listTrackingTagSharedAccounts: this._bind(listTrackingTagSharedAccounts),
    /** @deprecated Use `zernio.trackingtags.addTrackingTagSharedAccount` instead. */
    addTrackingTagSharedAccount: this._bind(addTrackingTagSharedAccount),
    /** @deprecated Use `zernio.trackingtags.removeTrackingTagSharedAccount` instead. */
    removeTrackingTagSharedAccount: this._bind(removeTrackingTagSharedAccount),
    /** @deprecated Use `zernio.trackingtags.installTrackingTagOnStore` instead. */
    installTrackingTagOnStore: this._bind(installTrackingTagOnStore),
    /** @deprecated Use `zernio.trackingtags.getTrackingTagStoreInstall` instead. */
    getTrackingTagStoreInstall: this._bind(getTrackingTagStoreInstall),
    /** @deprecated Use `zernio.trackingtags.removeTrackingTagFromStore` instead. */
    removeTrackingTagFromStore: this._bind(removeTrackingTagFromStore),
    /** @deprecated Use `zernio.trackingtags.listTrackingTagEvents` instead. */
    listTrackingTagEvents: this._bind(listTrackingTagEvents),
    /** @deprecated Use `zernio.trackingtags.createTrackingTagEvent` instead. */
    createTrackingTagEvent: this._bind(createTrackingTagEvent),
    /** @deprecated Use `zernio.trackingtags.updateTrackingTagEvent` instead. */
    updateTrackingTagEvent: this._bind(updateTrackingTagEvent),
    /** @deprecated Use `zernio.trackingtags.deleteTrackingTagEvent` instead. */
    deleteTrackingTagEvent: this._bind(deleteTrackingTagEvent),
    /** @deprecated Use `zernio.trackingtags.listTrackingTagUsers` instead. */
    listTrackingTagUsers: this._bind(listTrackingTagUsers),
    /** @deprecated Use `zernio.trackingtags.assignTrackingTagUser` instead. */
    assignTrackingTagUser: this._bind(assignTrackingTagUser),
    /** @deprecated Use `zernio.trackingtags.removeTrackingTagUser` instead. */
    removeTrackingTagUser: this._bind(removeTrackingTagUser),
    /** @deprecated Use `zernio.trackingtags.listTrackingTagPartners` instead. */
    listTrackingTagPartners: this._bind(listTrackingTagPartners),
    /** @deprecated Use `zernio.trackingtags.getTrackingTagDiagnostics` instead. */
    getTrackingTagDiagnostics: this._bind(getTrackingTagDiagnostics),
    /** @deprecated Use `zernio.trackingtags.getTrackingTagStats` instead. */
    getTrackingTagStats: this._bind(getTrackingTagStats),
  };

  /**
   * Send one conversion event to every destination saved for the profile (`POST /v1/events`). Rate limits, server
   * errors and network failures are retried with backoff; a refused event throws a `TrackError` naming the field
   * to fix. Resolves with the event's `eventId` (generated when you pass none), so your browser pixel can send
   * the same one and the platforms count the conversion once.
   *
   * @example
   * const { eventId } = await zernio.track('Purchase', { profileId, value: 49.9, currency: 'EUR', orderId: 'ord_1', user: { email } });
   */
  track = (eventName: string, options: TrackOptions): Promise<TrackResult> =>
    sendTrackedEvent({
      connection: { apiKey: this.apiKey, baseURL: this.baseURL, headers: this._headers, fetch: this._fetch, timeout: this._timeout },
      eventName,
      options,
    });

  /**
   * Create a new Zernio API client.
   *
   * @param options - Configuration options for the client
   */
  constructor(options: ClientOptions = {}) {
    // Check ZERNIO_API_KEY first, fall back to LATE_API_KEY for backwards compatibility
    const apiKey = options.apiKey ?? process.env['ZERNIO_API_KEY'] ?? process.env['LATE_API_KEY'];

    if (!apiKey) {
      throw new ZernioApiError(
        "The ZERNIO_API_KEY environment variable is missing or empty; either provide it, or instantiate the Zernio client with an apiKey option, like new Zernio({ apiKey: 'sk_...' }). LATE_API_KEY is also supported for backwards compatibility.",
        401,
        'missing_api_key'
      );
    }

    this.apiKey = apiKey;
    this.baseURL = options.baseURL ?? 'https://zernio.com/api';
    // AbortSignal.timeout throws a RangeError outside uint32 integers, and `timeout` was
    // ignored by every earlier release, so no value an integrator already passes may start throwing.
    const timeout = options.timeout ?? 300000;
    this._timeout =
      timeout > 0 && Number.isFinite(timeout) ? Math.min(Math.ceil(timeout), 2 ** 32 - 1) : undefined;

    // One client per instance. Interceptors used to be registered on the
    // module-global client, so every `new Zernio()` stacked another auth
    // interceptor on the same shared client and the last-constructed key won
    // for ALL in-flight requests — one tenant's call could carry another
    // tenant's token. User-Agent and defaultHeaders are applied at config time
    // (not via the interceptor) because Node 20's undici treats User-Agent as a
    // forbidden header on already-constructed Request objects, silently
    // dropping `headers.set('User-Agent', …)`.
    this._headers = {
      'User-Agent': `zernio-node/${packageJson.version}`,
      ...(options.defaultHeaders ?? {}),
    };
    this._fetch = options.fetch;
    this.v2 = createV2Client({
      apiKey: () => this.apiKey,
      headers: options.defaultHeaders,
      fetch: options.fetch,
      options: options.v2,
    });
    this._client = createClient(
      createConfig({
        baseUrl: this.baseURL,
        headers: this._headers,
        fetch: options.fetch,
      })
    );

    // Deno / WinterCG compatibility: operations dispatch through a wrapper
    // that strips the `client` selector from request options (see
    // `_stripClientSelector`).
    this._dispatchClient = Zernio._stripClientSelector(this._client);

    // Add auth interceptor
    this._client.interceptors.request.use((request) => {
      request.headers.set('Authorization', `Bearer ${this.apiKey}`);
      return request;
    });

    // Add error handling interceptor
    this._client.interceptors.response.use(async (response) => {
      if (!response.ok) {
        let body: Record<string, unknown> | undefined;
        try {
          body = (await response.clone().json()) as Record<string, unknown>;
        } catch {
          // Ignore JSON parse errors
        }
        throw parseApiError(response, body);
      }
      return response;
    });
  }
}

/** @deprecated Use Zernio instead */
export const Late = Zernio;

// Default export for convenient usage
export default Zernio;
