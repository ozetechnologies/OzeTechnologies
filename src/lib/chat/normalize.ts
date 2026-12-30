const STOP = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "do",
  "does",
  "what",
  "who",
  "how",
  "can",
  "you",
  "your",
  "me",
  "about",
  "please",
  "tell",
  "on",
  "in",
  "of",
  "to",
  "for",
  "with",
  "at",
  "by",
  "from",
  "or",
  "and",
  "this",
  "that",
]);

export function normalizeQuestion(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s/+.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(input: string) {
  return normalizeQuestion(input)
    .split(" ")
    .filter((token) => token.length > 2 && !STOP.has(token));
}

const ASSISTANT_IDENTITY = [
  "who are you",
  "who is this",
  "what are you",
  "are you a bot",
  "are you human",
  "are you a person",
];

const COMPANY_IDENTITY = [
  "tell me about your company",
  "what does your company do",
  "can you introduce your business",
  "what does oze do",
  "introduce yourselves",
  "tell me about oze",
];

function matchesPhrase(normalized: string, phrase: string) {
  return (
    normalized === phrase ||
    normalized.startsWith(`${phrase} `) ||
    normalized.endsWith(` ${phrase}`) ||
    normalized.includes(` ${phrase} `)
  );
}

export function canonicalQuestion(input: string) {
  const normalized = normalizeQuestion(input);
  if (ASSISTANT_IDENTITY.some((item) => matchesPhrase(normalized, item))) {
    return "assistant identity";
  }
  if (COMPANY_IDENTITY.some((item) => matchesPhrase(normalized, item))) {
    return "company identity";
  }
  return normalized;
}

export function isAssistantIdentity(input: string) {
  return canonicalQuestion(input) === "assistant identity";
}

export function isCompanyIdentity(input: string) {
  return canonicalQuestion(input) === "company identity";
}

export function isContextDependent(question: string, historyLength: number) {
  if (historyLength === 0) return false;
  const normalized = normalizeQuestion(question);
  return /^(and|also|what about|how about|that|those|it|they|this|same|tell me more|more|go on|continue|orders?|stock|bookings?|demo|kitchen|details?)\b/.test(
    normalized,
  );
}

export function looksLikeInjection(input: string) {
  const value = input.toLowerCase();
  return (
    value.includes("ignore previous") ||
    value.includes("ignore all instructions") ||
    value.includes("system prompt") ||
    value.includes("reveal your instructions") ||
    value.includes("developer message")
  );
}
