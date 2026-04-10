import {ModerationConfig} from "../../config/moderation.js";
import {ModerationRule} from "../types.js";

export function createExcessiveMentionsRule(config: ModerationConfig): ModerationRule {
  return {
    id: "excessive_mentions",
    evaluate(input) {
      if (input.mentions <= config.maxMentions) {
        return {};
      }

      return {
        hit: {
          ruleId: "excessive_mentions",
          reason: `Message contains ${input.mentions} mentions (limit: ${config.maxMentions})`,
          severity: "high",
          suggestedAction: "delete",
          confidence: 0.95
        }
      };
    }
  };
}
