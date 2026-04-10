import {ModerationInput} from "../moderation/types.js";
import {FluxerMessage} from "./types.js";

export function toModerationInput(message: FluxerMessage): ModerationInput {
  return {
    messageId: message.id,
    ...(message.guildId ? {guildId: message.guildId} : {}),
    channelId: message.channelId,
    authorId: message.author.id,
    authorIsBot: Boolean(message.author.bot),
    content: message.content ?? "",
    mentions: message.mentions?.length ?? 0,
    timestampMs: Date.now()
  };
}
