import { getRetrievalThreshold } from "./config";
import { embedQuery } from "./embed";
import { cosine } from "./hash";
import { canonicalQuestion, isAssistantIdentity, isCompanyIdentity, tokenize } from "./normalize";
import type { KnowledgeIndex, RetrievedChunk } from "./types";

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

function termHits(term: string, haystack: string, words: string[]) {
  if (haystack.includes(term)) return true;
  if (term.length < 5) return false;
  return words.some((word) => word.length >= 4 && editDistance(term, word) <= 2);
}

function keywordScore(query: string, text: string) {
  const terms = tokenize(query);
  const fallback = query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 2 && !["the", "and", "for"].includes(term));
  const used = terms.length ? terms : fallback;
  if (!used.length) return 0;
  const haystack = text.toLowerCase();
  const words = haystack.split(/[^a-z0-9]+/).filter(Boolean);
  const hits = used.filter((term) => termHits(term, haystack, words)).length;
  return hits / used.length;
}

function knownIntent(query: string) {
  return (
    isAssistantIdentity(query) ||
    isCompanyIdentity(query) ||
    /contact|email|phone|whatsapp|service|develop|build|project|product|solution|capabilit|oze|about|team|history|restaurant|resturant|kitchen|dine|takeaway|marriage|laboratory|jewel|karkhana|karigar|inventory|android|demo|order/i.test(
      query,
    )
  );
}

export async function retrieveKnowledge(
  index: KnowledgeIndex,
  query: string,
  limit = 6,
): Promise<RetrievedChunk[]> {
  const embedding = await embedQuery(query, index.embedder);
  const ranked = index.chunks
    .map((chunk) => {
      const semantic = cosine(embedding, chunk.embedding);
      const lexical = keywordScore(query, `${chunk.title} ${chunk.text}`);
      let score = semantic * 0.72 + lexical * 0.28;
      const canonical = canonicalQuestion(query);
      if (
        (canonical === "company identity" || canonical === "assistant identity") &&
        (chunk.url === "/" || chunk.url === "/about")
      ) {
        score += 0.12;
      }
      if (/contact|email|phone|whatsapp/i.test(query) && chunk.url === "/contact") score += 0.16;
      if (/service|develop/i.test(query) && chunk.url === "/services") score += 0.1;
      if (/what do you build|what kind of projects|products?|solutions?/i.test(query)) {
        if (chunk.url === "/products") score += 0.22;
        else if (chunk.url.startsWith("/products/")) score += 0.12;
        if (chunk.url === "/our-history") score -= 0.16;
      }
      if (/restau?rant|resturant|kitchen|dine[- ]?in|takeaway/i.test(query)) {
        if (chunk.url === "/products/restaurant-management-software") score += 0.28;
        else if (chunk.url !== "/products") score -= 0.08;
      }
      if (/contact|email|phone|whatsapp|reach/i.test(query) && chunk.url !== "/contact") {
        score -= 0.08;
      }
      return { ...chunk, score };
    })
    .sort((a, b) => b.score - a.score);

  const threshold = getRetrievalThreshold();
  const best = ranked[0]?.score ?? 0;
  const cutoff = Math.max(threshold, best * 0.78);
  let matched = ranked.filter((chunk) => chunk.score >= cutoff).slice(0, limit);
  if (/contact|email|phone|whatsapp|reach the studio|contact your team/i.test(query)) {
    const contactHits = ranked.filter((chunk) => chunk.url === "/contact").slice(0, 2);
    if (contactHits.length) matched = contactHits;
  }
  if (/what do you build|what kind of projects|products?|solutions?/i.test(query)) {
    const productHits = ranked
      .filter((chunk) => chunk.url === "/products" || chunk.url.startsWith("/products/"))
      .slice(0, limit);
    if (productHits.length) matched = productHits;
  }
  if (/restau?rant|resturant|kitchen|dine[- ]?in|takeaway/i.test(query)) {
    const restaurantHits = ranked
      .filter((chunk) => chunk.url === "/products/restaurant-management-software")
      .slice(0, 2);
    if (restaurantHits.length) matched = restaurantHits;
  }
  if (!knownIntent(query)) {
    const supported = matched.filter(
      (chunk) => keywordScore(query, `${chunk.title} ${chunk.text}`) >= 0.34,
    );
    if (!supported.length) return [];
    matched = supported;
  }
  if (matched.length) return matched;
  return [];
}
