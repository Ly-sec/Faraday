import {z} from "zod";

const EnvSchema = z.object({
  FLUXER_BOT_TOKEN: z.string().min(1, "FLUXER_BOT_TOKEN is required"),
  FARADAY_DEBUG: z.coerce.boolean().default(false),
  FARADAY_LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  FARADAY_MODERATION_ENABLED: z.coerce.boolean().default(true),
  FARADAY_RULE_SPAM_BURST_ENABLED: z.coerce.boolean().default(true),
  FARADAY_RULE_EXCESSIVE_MENTIONS_ENABLED: z.coerce.boolean().default(true),
  FARADAY_RULE_INVITE_LINK_ENABLED: z.coerce.boolean().default(true),
  FARADAY_RULE_EXCESSIVE_CAPS_ENABLED: z.coerce.boolean().default(true),
  FARADAY_RULE_CONTEXTUAL_ABUSE_ENABLED: z.coerce.boolean().default(true),
  FARADAY_RULE_FRAGMENTED_PROFANITY_ENABLED: z.coerce.boolean().default(true),
  FARADAY_EXCESSIVE_CAPS_RATIO: z.coerce.number().min(0).max(1).default(0.75),
  FARADAY_EXCESSIVE_CAPS_MIN_LENGTH: z.coerce.number().int().min(5).default(14),
  FARADAY_SPAM_WINDOW_MS: z.coerce.number().int().min(1000).default(8000),
  FARADAY_SPAM_MAX_MESSAGES: z.coerce.number().int().min(2).default(5),
  FARADAY_MAX_MENTIONS: z.coerce.number().int().min(1).default(5),
  FARADAY_BLOCK_INVITES: z.coerce.boolean().default(true),
  FARADAY_DELETE_ON_HIGH_SEVERITY: z.coerce.boolean().default(true),
  FARADAY_ABUSE_DELETE_SCORE: z.coerce.number().min(0).max(1).default(0.82),
  FARADAY_ABUSE_CONTEXT_WINDOW_MS: z.coerce.number().int().min(1000).default(45000),
  FARADAY_ABUSE_CONTEXT_HISTORY_SIZE: z.coerce.number().int().min(1).max(20).default(6)
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  const readable = parsed.error.issues.map((issue) => `- ${issue.path.join(".")}: ${issue.message}`).join("\n");
  throw new Error(`Invalid environment configuration:\n${readable}`);
}

export const env = parsed.data;
