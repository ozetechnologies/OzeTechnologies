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

const SOFTWARE_SIGNAL =
  /\b(software|app|apps|application|website|web app|mobile|android|ios|iphone|saas|erp|crm|api|cloud|chatbot|automation|database|dashboard|pos|inventory|billing|booking|system|platform|code|coding|developer|development|react|node|python|flutter|ui|ux|qa|hosting|aws|azure|demo|oze|contact|email|whatsapp|phone|service|services|product|products|project|projects|build|custom|digital|digitize|digitise|clinic|hospital|healthcare|school|education|restaurant|resturant|kitchen|laboratory|lab|jewel|jewellery|jewelry|karkhana|karigar|marriage hall|wedding hall|marquee|hall booking|ecommerce|e-commerce|shop|store|warehouse|accounting|invoice|portal|cms)\b/i;

const ADVICE_SIGNAL =
  /\b(suggest|suggestion|advice|advise|recommend|recommendation|which (one|software|app|tool|stack)|what should i|should i (use|build|choose)|best (software|app|tool|way)|help me (choose|pick|decide))\b/i;

const HELP_SIGNAL =
  /\b(help me|i need|i want|looking for|can you (build|make|help|suggest|advise)|could you (build|make|help|suggest)|do you (build|make|offer|have))\b/i;

const OFF_TOPIC_SIGNAL =
  /\b(personal life|love life|girlfriend|boyfriend|crush|dating|breakup|divorce|relationship|my wife|my husband|horoscope|zodiac|lottery|recipe|cooking|weather|forecast|cricket score|football score|joke|riddle|movie|lyrics|politics|election|meaning of life|how old are you|are you single|marry me|what should i eat|who will win)\b/i;

const GREETING_SIGNAL =
  /^(hi|hello|hey|salam|assalamu alaikum|good morning|good afternoon|good evening)[\s!.]*$/i;

const THANKS_SIGNAL = /^(thanks|thank you|thx|shukriya)[\s!.]*$/i;

export function isGreeting(input: string) {
  return GREETING_SIGNAL.test(normalizeQuestion(input));
}

export function isThanks(input: string) {
  return THANKS_SIGNAL.test(normalizeQuestion(input));
}

export function isSoftwareAdvice(input: string) {
  return ADVICE_SIGNAL.test(input);
}

function historyLooksRelevant(history: { role: string; content: string }[]) {
  return history.some(
    (item) =>
      item.role === "user" &&
      (SOFTWARE_SIGNAL.test(item.content) ||
        ADVICE_SIGNAL.test(item.content) ||
        isAssistantIdentity(item.content) ||
        isCompanyIdentity(item.content)),
  );
}

function editDistance(a: string, b: string) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
  for (let i = 0; i < rows; i += 1) grid[i]![0] = i;
  for (let j = 0; j < cols; j += 1) grid[0]![j] = j;
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      grid[i]![j] = Math.min(
        (grid[i - 1]![j] ?? 0) + 1,
        (grid[i]![j - 1] ?? 0) + 1,
        (grid[i - 1]![j - 1] ?? 0) + cost,
      );
    }
  }
  return grid[a.length]![b.length] ?? Math.max(a.length, b.length);
}

function hasLooseSoftwareTerm(input: string) {
  const words = normalizeQuestion(input)
    .split(" ")
    .filter((word) => word.length >= 4);
  const terms = ["software", "service", "services", "website", "restaurant", "product", "contact"];
  return words.some((word) => terms.some((term) => editDistance(word, term) <= 2));
}

export function isRelevantQuestion(
  question: string,
  history: { role: string; content: string }[] = [],
) {
  if (isAssistantIdentity(question) || isCompanyIdentity(question)) return true;
  if (isGreeting(question) || isThanks(question)) return true;
  if (SOFTWARE_SIGNAL.test(question) || hasLooseSoftwareTerm(question)) return true;
  if (OFF_TOPIC_SIGNAL.test(question)) return false;
  if (ADVICE_SIGNAL.test(question) || HELP_SIGNAL.test(question)) return true;
  if (historyLooksRelevant(history) && isContextDependent(question, history.length)) return true;
  return false;
}

export function isOffTopicQuestion(
  question: string,
  history: { role: string; content: string }[] = [],
) {
  return !isRelevantQuestion(question, history);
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
