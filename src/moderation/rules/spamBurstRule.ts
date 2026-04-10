import {ModerationConfig} from "../../config/moderation.js";
import {ModerationRule} from "../types.js";

export function createSpamBurstRule(config: ModerationConfig): ModerationRule {
  return {
    id: "spam_burst",
    evaluate(input, context) {
      const now = input.timestampMs;
      const windowStart = now - config.spamWindowMs;
      const recent = context.getRecentMessageTimes(input.authorId).filter((t) => t >= windowStart);
      recent.push(now);
      context.setRecentMessageTimes(input.authorId, recent);

      const trimmed = input.content.trim();
      const isSingleLetterMessage = trimmed.length === 1 && /^[a-z]$/i.test(trimmed);
      const dynamicThreshold = config.spamMaxMessages + (isSingleLetterMessage ? 4 : 0);

      if (recent.length <= dynamicThreshold) {
        return {};
      }

      return {
        hit: {
          ruleId: "spam_burst",
          reason: `User posted ${recent.length} messages in ${config.spamWindowMs}ms (threshold ${dynamicThreshold})`,
          severity: "high",
          suggestedAction: "delete",
          confidence: 0.91
        }
      };
    }
  };
}
