import {ModerationConfig} from "../../config/moderation.js";
import {ModerationRule} from "../types.js";
import {createContextualAbuseRule} from "./contextualAbuseRule.js";
import {createExcessiveCapsRule} from "./excessiveCapsRule.js";
import {createExcessiveMentionsRule} from "./excessiveMentionsRule.js";
import {createInviteAndLinkRule} from "./inviteAndLinkRule.js";
import {createSpamBurstRule} from "./spamBurstRule.js";

export function createDefaultRules(config: ModerationConfig): ModerationRule[] {
  const rules: ModerationRule[] = [];

  if (config.ruleSpamBurstEnabled) {
    rules.push(createSpamBurstRule(config));
  }
  if (config.ruleExcessiveMentionsEnabled) {
    rules.push(createExcessiveMentionsRule(config));
  }
  if (config.ruleInviteLinkEnabled) {
    rules.push(createInviteAndLinkRule(config));
  }
  if (config.ruleExcessiveCapsEnabled) {
    rules.push(createExcessiveCapsRule(config));
  }
  if (config.ruleContextualAbuseEnabled) {
    rules.push(createContextualAbuseRule(config));
  }

  return rules;
}
