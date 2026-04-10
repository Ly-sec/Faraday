import {ModerationConfig} from "../../config/moderation.js";
import {detectProfanity} from "../lexicon/profanityDetector.js";
import {ModerationInput, ModerationRule, RuleAction, RuleContext, RuleEvaluation, Severity} from "../types.js";

const THREAT_PATTERNS = [/\b(?:kill|hurt|stab|shoot)\s+(yourself|you|him|her|them)\b/i, /\bgo\s+die\b/i, /\bkys\b/i];
const SAFE_CONTEXT_PATTERNS = [/\bfuck\s+yeah\b/i, /\bholy\s+shit\b/i, /\bthis\s+is\s+fucking\s+(awesome|great|wild|insane|crazy)\b/i];
const DIRECT_TARGET_PATTERNS = [/\byou\b/i, /\bur\b/i, /\bu\b/i, /<@!?\d+>/i];

type NormalizedForms = {
  normalized: string;
  compactLettersOnly: string;
};

type ScoreFactor = {
  reason: string;
  weight: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalize(text: string): NormalizedForms {
  const normalized = text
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
    .replaceAll("+", "t");

  const compactLettersOnly = normalized.replace(/[^a-z]/g, "");
  return {normalized, compactLettersOnly};
}

function uppercaseRatio(content: string): number {
  const letters = content.match(/[a-z]/gi) ?? [];
  if (letters.length === 0) {
    return 0;
  }

  const uppercase = letters.filter((char) => char === char.toUpperCase()).length;
  return uppercase / letters.length;
}

function classify(score: number, config: ModerationConfig): {severity: Severity; action: RuleAction} {
  if (score >= config.abuseDeleteScore) {
    return {severity: "high", action: "delete"};
  }

  return {severity: "low", action: "none"};
}

function buildReason(factors: ScoreFactor[]): string {
  const top = [...factors].sort((a, b) => b.weight - a.weight).slice(0, 2);
  if (top.length === 0) {
    return "No abusive indicators";
  }

  return `Risk signals: ${top.map((item) => item.reason).join(", ")}`;
}

function evaluateContent(input: ModerationInput, context: RuleContext, config: ModerationConfig): RuleEvaluation | undefined {
  const {content, mentions, authorId, timestampMs} = input;
  const forms = normalize(content);
  const isDirected = mentions > 0 || DIRECT_TARGET_PATTERNS.some((regex) => regex.test(forms.normalized));
  const hasSafeContext = SAFE_CONTEXT_PATTERNS.some((regex) => regex.test(forms.normalized));
  const profanityDetection = detectProfanity(forms.normalized, forms.compactLettersOnly);
  const severeObfuscationHit = profanityDetection.hasObfuscatedProfanity;
  const threatHit = THREAT_PATTERNS.some((regex) => regex.test(forms.normalized));
  const profanityCount = profanityDetection.profaneTokenCount;
  const hasStrongSingleTokenMatch =
    profanityDetection.matchedTokens.length === 1 && profanityDetection.matchedTokens[0]!.length >= 5 && content.trim().split(/\s+/).length === 1;
  const capsRatio = uppercaseRatio(content);
  const shouty = capsRatio > 0.72 && content.length >= 12;
  const punctuationAggression = /[!?]{3,}/.test(content);
  const hasServerLikeTarget = /\b(?:server|community|chat|guild|channel)\b/i.test(forms.normalized);
  const recentWindowStart = timestampMs - config.abuseContextWindowMs;
  const recentMessages = context
    .getRecentMessageContents(authorId)
    .filter((entry) => entry.timestampMs >= recentWindowStart)
    .slice(-config.abuseContextHistorySize);
  const recentAbusiveCount = recentMessages.reduce((count, entry) => {
    const normalizedRecent = normalize(entry.content);
    const recentProfanity = detectProfanity(normalizedRecent.normalized, normalizedRecent.compactLettersOnly);
    const recentThreat = THREAT_PATTERNS.some((regex) => regex.test(normalizedRecent.normalized));
    return count + (recentProfanity.hasProfanity || recentThreat ? 1 : 0);
  }, 0);

  const factors: ScoreFactor[] = [];

  if (severeObfuscationHit) {
    factors.push({reason: "obfuscated profanity", weight: 0.58});
  }
  if (threatHit) {
    factors.push({reason: "threat language", weight: 0.9});
  }
  if (isDirected) {
    factors.push({reason: "directed at user", weight: 0.2});
  }
  if (profanityCount > 0) {
    factors.push({reason: `profanity x${profanityCount}`, weight: Math.min(0.38, profanityCount * 0.13)});
  }
  if (isDirected && profanityCount > 0) {
    factors.push({reason: "directed profanity combo", weight: 0.42});
  }
  if (hasServerLikeTarget && profanityCount > 0) {
    factors.push({reason: "community-targeted profanity", weight: 0.22});
  }
  if (!isDirected && profanityCount === 1 && !hasSafeContext) {
    factors.push({reason: "standalone profanity", weight: 0.33});
  }
  if (hasStrongSingleTokenMatch) {
    factors.push({reason: "strong lexical profanity", weight: 0.55});
  }
  if (isDirected && !profanityDetection.hasProfanity && /\bsucks?\s+to\s+be\s+you\b/i.test(forms.normalized)) {
    factors.push({reason: "directed hostility", weight: 0.58});
  }
  if (recentAbusiveCount >= 2) {
    factors.push({reason: `abusive streak x${recentAbusiveCount}`, weight: Math.min(0.3, recentAbusiveCount * 0.1)});
  }
  if (shouty) {
    factors.push({reason: "shouting style", weight: 0.08});
  }
  if (punctuationAggression) {
    factors.push({reason: "aggressive punctuation", weight: 0.05});
  }
  if (hasSafeContext && !isDirected) {
    factors.push({reason: "safe contextual phrasing", weight: -0.2});
  }

  if (factors.length === 0) {
    return undefined;
  }

  const rawScore = factors.reduce((total, factor) => total + factor.weight, 0);
  const score = clamp(rawScore, 0, 0.99);
  const classification = classify(score, config);

  if (classification.action === "none") {
    context.setRecentMessageContents(authorId, [...recentMessages, {content, timestampMs}].slice(-config.abuseContextHistorySize));
    return undefined;
  }

  context.setRecentMessageContents(authorId, [...recentMessages, {content, timestampMs}].slice(-config.abuseContextHistorySize));

  return {
    hit: {
      ruleId: "contextual_abuse",
      reason: buildReason(factors),
      severity: classification.severity,
      suggestedAction: classification.action,
      confidence: score
    }
  };
}

export function createContextualAbuseRule(config: ModerationConfig): ModerationRule {
  return {
    id: "contextual_abuse",
    evaluate(input, context) {
      return evaluateContent(input, context, config) ?? {};
    }
  };
}
