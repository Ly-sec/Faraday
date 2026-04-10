import {RuleHit} from "../moderation/types.js";

export type FluxerMessage = {
  id: string;
  guildId?: string | null;
  channelId: string;
  author: {
    id: string;
    bot?: boolean;
  };
  content?: string;
  mentions?: unknown[];
  delete?: () => Promise<unknown>;
  reply?: (payload: string | {content: string}) => Promise<unknown>;
  channel?: {
    send?: (payload: string | {content: string}) => Promise<unknown>;
  };
};

export type BotRuntime = {
  deleteMessage(message: FluxerMessage): Promise<void>;
  logModerationAction(payload: {
    action: "warn" | "delete" | "escalate";
    message: FluxerMessage;
    hits: RuleHit[];
  }): void;
};
