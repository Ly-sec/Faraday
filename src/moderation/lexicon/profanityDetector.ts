import {Profanity} from "@2toad/profanity";

const detector = new Profanity({
  languages: ["en"],
  wholeWord: true
});

function tokenize(text: string): string[] {
  return text.match(/[a-z']+/gi) ?? [];
}

export type ProfanityDetection = {
  hasProfanity: boolean;
  profaneTokenCount: number;
  hasObfuscatedProfanity: boolean;
  matchedTokens: string[];
};

export function detectProfanity(normalized: string, compactLettersOnly: string): ProfanityDetection {
  const tokens = tokenize(normalized);
  let profaneTokenCount = 0;
  const matchedTokens: string[] = [];

  for (const token of tokens) {
    if (detector.exists(token)) {
      profaneTokenCount += 1;
      matchedTokens.push(token.toLowerCase());
    }
  }

  const normalizedLettersOnly = normalized.replace(/[^a-z]/g, "");
  const compactDiffersFromPlain = compactLettersOnly !== normalizedLettersOnly;

  return {
    hasProfanity: detector.exists(normalized) || profaneTokenCount > 0,
    profaneTokenCount,
    hasObfuscatedProfanity: compactDiffersFromPlain && compactLettersOnly.length >= 4 && detector.exists(compactLettersOnly),
    matchedTokens
  };
}
