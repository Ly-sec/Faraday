import {logger} from "../core/logger.js";
import {BotRuntime} from "./types.js";

function toDebugPreview(content: string | undefined, maxLength = 180): string | null {
  const normalized = (content ?? "").replace(/\s+/g, " ").trim();
  if (!normalized) {
    return null;
  }

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength)}...`;
}

export function createRuntime(): BotRuntime {
  return {
    async deleteMessage(message): Promise<void> {
      if (message.delete) {
        await message.delete();
      }
    },

    logModerationAction(payload): void {
      const debugMessagePreview = payload.action === "delete" ? toDebugPreview(payload.message.content) : null;

      logger.info("moderation.action", {
        action: payload.action,
        guildId: payload.message.guildId,
        channelId: payload.message.channelId,
        authorId: payload.message.author.id,
        messageId: payload.message.id,
        rules: payload.hits.map((hit) => hit.ruleId),
        ...(debugMessagePreview ? {deletedMessagePreview: debugMessagePreview} : {})
      });
    }
  };
}
