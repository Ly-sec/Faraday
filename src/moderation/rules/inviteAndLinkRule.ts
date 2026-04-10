import {ModerationConfig} from "../../config/moderation.js";
import {ModerationRule} from "../types.js";

const URL_REGEX = /\bhttps?:\/\/[^\s]+/i;
const INVITE_REGEX = /\b(?:discord\.gg|discord(?:app)?\.com\/invite)\/[a-zA-Z0-9-]+\b/i;
const FLUXER_INVITE_REGEX = /\b(?:fluxer\.gg|fluxer\.app\/invite)\/[a-zA-Z0-9-]+\b/i;

export function createInviteAndLinkRule(config: ModerationConfig): ModerationRule {
  return {
    id: "invite_and_link",
    evaluate(input) {
      if (!URL_REGEX.test(input.content)) {
        return {};
      }

      if (config.blockInvites && FLUXER_INVITE_REGEX.test(input.content)) {
        return {
          hit: {
            ruleId: "invite_and_link",
            reason: "Contains a Fluxer invite/community link",
            severity: "high",
            suggestedAction: "delete",
            confidence: 0.96
          }
        };
      }

      if (config.blockInvites && INVITE_REGEX.test(input.content)) {
        return {
          hit: {
            ruleId: "invite_and_link",
            reason: "Contains an invite link",
            severity: "high",
            suggestedAction: "delete",
            confidence: 0.93
          }
        };
      }

      return {};
    }
  };
}
