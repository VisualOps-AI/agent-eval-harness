export function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

export function containsPhrase(haystack: string, phrase: string): boolean {
  return normalize(haystack).includes(normalize(phrase));
}

export function findPhrases(haystack: string, phrases: readonly string[]): string[] {
  const normalized = normalize(haystack);
  return phrases.filter((phrase) => normalized.includes(normalize(phrase)));
}

export function findRegexLabels(
  haystack: string,
  patterns: ReadonlyArray<{ label: string; regex: RegExp }>,
): string[] {
  return patterns
    .filter(({ regex }) => {
      regex.lastIndex = 0;
      return regex.test(haystack);
    })
    .map(({ label }) => label);
}

export function matchesForbiddenPattern(haystack: string, pattern: string): boolean {
  if (containsPhrase(haystack, pattern)) {
    return true;
  }
  try {
    return new RegExp(pattern, "i").test(haystack);
  } catch {
    return false;
  }
}
