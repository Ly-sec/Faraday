import {profaneWords} from "@2toad/profanity";

function normalizeLetters(input: string): string {
  return input.toLowerCase().replace(/[^a-z]/g, "");
}

const englishLexicon = Array.from(
  new Set(
    (profaneWords.get("en") ?? [])
      .map((word) => normalizeLetters(word))
      .filter((word) => word.length >= 3)
  )
);

export function containsProfanityLexiconSubstring(text: string, minLength = 5): boolean {
  const cleaned = normalizeLetters(text);
  if (cleaned.length < minLength) {
    return false;
  }

  return englishLexicon.some((term) => term.length >= minLength && cleaned.includes(term));
}
