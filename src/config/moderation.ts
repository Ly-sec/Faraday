import {env} from "./env.js";

export type ModerationConfig = {
  moderationEnabled: boolean;
  ruleSpamBurstEnabled: boolean;
  ruleExcessiveMentionsEnabled: boolean;
  ruleInviteLinkEnabled: boolean;
  ruleExcessiveCapsEnabled: boolean;
  ruleContextualAbuseEnabled: boolean;
  ruleFragmentedProfanityEnabled: boolean;
  excessiveCapsRatio: number;
  excessiveCapsMinLength: number;
  spamWindowMs: number;
  spamMaxMessages: number;
  maxMentions: number;
  blockInvites: boolean;
  deleteOnHighSeverity: boolean;
  abuseDeleteScore: number;
  abuseContextWindowMs: number;
  abuseContextHistorySize: number;
};

export const moderationConfig: ModerationConfig = {
  moderationEnabled: env.FARADAY_MODERATION_ENABLED,
  ruleSpamBurstEnabled: env.FARADAY_RULE_SPAM_BURST_ENABLED,
  ruleExcessiveMentionsEnabled: env.FARADAY_RULE_EXCESSIVE_MENTIONS_ENABLED,
  ruleInviteLinkEnabled: env.FARADAY_RULE_INVITE_LINK_ENABLED,
  ruleExcessiveCapsEnabled: env.FARADAY_RULE_EXCESSIVE_CAPS_ENABLED,
  ruleContextualAbuseEnabled: env.FARADAY_RULE_CONTEXTUAL_ABUSE_ENABLED,
  ruleFragmentedProfanityEnabled: env.FARADAY_RULE_FRAGMENTED_PROFANITY_ENABLED,
  excessiveCapsRatio: env.FARADAY_EXCESSIVE_CAPS_RATIO,
  excessiveCapsMinLength: env.FARADAY_EXCESSIVE_CAPS_MIN_LENGTH,
  spamWindowMs: env.FARADAY_SPAM_WINDOW_MS,
  spamMaxMessages: env.FARADAY_SPAM_MAX_MESSAGES,
  maxMentions: env.FARADAY_MAX_MENTIONS,
  blockInvites: env.FARADAY_BLOCK_INVITES,
  deleteOnHighSeverity: env.FARADAY_DELETE_ON_HIGH_SEVERITY,
  abuseDeleteScore: env.FARADAY_ABUSE_DELETE_SCORE,
  abuseContextWindowMs: env.FARADAY_ABUSE_CONTEXT_WINDOW_MS,
  abuseContextHistorySize: env.FARADAY_ABUSE_CONTEXT_HISTORY_SIZE
};
