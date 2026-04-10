import {ModerationConfig} from "../../config/moderation.js";
import {ModerationRule} from "../types.js";

function calculateCapsRatio(content: string): number {
  const letters = content.match(/[a-z]/gi) ?? [];
  if (letters.length === 0) {
    return 0;
  }

  const uppercase = letters.filter((char) => char === char.toUpperCase()).length;
  return uppercase / letters.length;
}

export function createExcessiveCapsRule(config: ModerationConfig): ModerationRule {
  return {
    id: "excessive_caps",
    evaluate(input) {
      if (input.content.length < config.excessiveCapsMinLength) {
        return {};
      }

      const ratio = calculateCapsRatio(input.content);
      if (ratio < config.excessiveCapsRatio) {
        return {};
      }

      return {
        hit: {
          ruleId: "excessive_caps",
          reason: `Caps ratio ${ratio.toFixed(2)} exceeds threshold`,
          severity: "medium",
          suggestedAction: "none",
          confidence: 0.72
        }
      };
    }
  };
}
