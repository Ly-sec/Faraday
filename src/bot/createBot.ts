import {Client, Events} from "@fluxerjs/core";
import {env} from "../config/env.js";
import {moderationConfig} from "../config/moderation.js";
import {logger} from "../core/logger.js";
import {containsProfanityLexiconSubstring} from "../moderation/lexicon/profanityLexicon.js";
import {ModerationPipeline} from "../moderation/engine/pipeline.js";
import {InMemoryModerationState} from "../moderation/engine/state.js";
import {createDefaultRules} from "../moderation/rules/index.js";
import {handlePipelineResult} from "./actionHandler.js";
import {toModerationInput} from "./messageMapper.js";
import {createRuntime} from "./runtime.js";
import {FluxerMessage} from "./types.js";

type RecentMessageEntry = {
  message: FluxerMessage;
  timestampMs: number;
  lettersOnly: string;
};

type FragmentedDetection = {
  confidence: number;
  entries: RecentMessageEntry[];
};

const BENIGN_FRAGMENT_ALLOWLIST = new Set(["nigeria"]);

function normalizeLetters(text: string | undefined): string {
  return (text ?? "")
    .toLowerCase()
    .replaceAll("0", "o")
    .replaceAll("1", "i")
    .replaceAll("!", "i")
    .replaceAll("|", "i")
    .replaceAll("3", "e")
    .replaceAll("4", "a")
    .replaceAll("@", "a")
    .replaceAll("5", "s")
    .replaceAll("$", "s")
    .replaceAll("7", "t")
    .replaceAll("+", "t")
    .replace(/[^a-z]/g, "");
}

function detectFragmentedProfanity(entries: RecentMessageEntry[]): FragmentedDetection | null {
  const relevant = entries.filter((entry) => entry.lettersOnly.length > 0);
  if (relevant.length < 3) {
    return null;
  }

  const maxWindow = Math.min(8, relevant.length);
  for (let size = maxWindow; size >= 3; size -= 1) {
    for (let start = relevant.length - size; start >= 0; start -= 1) {
      const windowEntries = relevant.slice(start, start + size);
      const hasLongChunk = windowEntries.some((entry) => entry.lettersOnly.length > 3);
      if (hasLongChunk) {
        continue;
      }

      const tinyCount = windowEntries.filter((entry) => entry.lettersOnly.length <= 2).length;
      if (tinyCount < Math.ceil(size * 0.6)) {
        continue;
      }

      const assembled = windowEntries.map((entry) => entry.lettersOnly).join("");
      if (BENIGN_FRAGMENT_ALLOWLIST.has(assembled)) {
        continue;
      }

      if (containsProfanityLexiconSubstring(assembled, 5)) {
        return {
          confidence: 0.9,
          entries: windowEntries
        };
      }
    }
  }

  return null;
}

function uniqueByMessageId(entries: RecentMessageEntry[]): RecentMessageEntry[] {
  const seen = new Set<string>();
  const unique: RecentMessageEntry[] = [];
  for (const entry of entries) {
    if (seen.has(entry.message.id)) {
      continue;
    }
    seen.add(entry.message.id);
    unique.push(entry);
  }
  return unique;
}

function compactPreview(text: string | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

export function createBot(): {connect: () => Promise<void>} {
  const client = new Client();

  const runtime = createRuntime();

  const state = new InMemoryModerationState();
  const pipeline = new ModerationPipeline(createDefaultRules(moderationConfig), state);
  const recentMessagesByUser = new Map<string, RecentMessageEntry[]>();

  client.once(Events.Ready, () => {
    logger.info("bot.ready", {
      tag: client.user?.username ?? "unknown"
    });
  });

  client.on(Events.MessageCreate, async (...args: unknown[]) => {
    const message = args[0] as FluxerMessage;
    if (!moderationConfig.moderationEnabled) {
      return;
    }

    const now = Date.now();
    const currentLetters = normalizeLetters(message.content);
    const recentWindowStart = now - moderationConfig.abuseContextWindowMs;
    const recentForUser = (recentMessagesByUser.get(message.author.id) ?? []).filter((entry) => entry.timestampMs >= recentWindowStart);
    const updatedRecentForUser = [...recentForUser, {message, timestampMs: now, lettersOnly: currentLetters}].slice(
      -Math.max(moderationConfig.abuseContextHistorySize, 10)
    );
    recentMessagesByUser.set(message.author.id, updatedRecentForUser);

    const input = toModerationInput(message);
    if (input.authorIsBot) {
      return;
    }

    const result = pipeline.run(input);
    const fragmentedDetection = moderationConfig.ruleFragmentedProfanityEnabled
      ? detectFragmentedProfanity(updatedRecentForUser)
      : null;
    if (result.action === "none" && !fragmentedDetection) {
      return;
    }

    try {
      if (fragmentedDetection) {
        recentMessagesByUser.set(message.author.id, []);

        const sequenceEntries = uniqueByMessageId(fragmentedDetection.entries);
        const deletedPreview = sequenceEntries
          .map((entry) => compactPreview(entry.message.content))
          .filter((part) => part.length > 0)
          .join(" ");

        for (const entry of sequenceEntries) {
          try {
            await runtime.deleteMessage(entry.message);
          } catch {
          }
        }

        runtime.logModerationAction({
          action: "delete",
          message,
          hits: [
            {
              ruleId: "fragmented_profanity_evasion",
              reason: `Profanity term assembled across ${sequenceEntries.length} messages: ${deletedPreview}`,
              severity: "high",
              suggestedAction: "delete",
              confidence: fragmentedDetection.confidence
            }
          ]
        });
        return;
      }

      await handlePipelineResult(runtime, message, result);
    } catch (error: unknown) {
      logger.error("moderation.handler_failed", {
        messageId: message.id,
        channelId: message.channelId,
        authorId: message.author.id,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  return {
    connect: async () => {
      await client.login(env.FLUXER_BOT_TOKEN);
    }
  };
}
