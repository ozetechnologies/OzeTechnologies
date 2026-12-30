import { getCacheTtlMs, getSemanticThreshold } from "./config";
import { embedLocal } from "./embed";
import { cosine } from "./hash";
import { canonicalQuestion, isContextDependent } from "./normalize";

type CacheEntry = {
  question: string;
  normalized: string;
  embedding: number[];
  answer: string;
  sources: { title: string; url: string }[];
  knowledgeVersion: string;
  createdAt: number;
  hits: number;
};

const CACHE_NS = "assistant-v3";
const exact = new Map<string, CacheEntry>();
const entries: CacheEntry[] = [];

function cacheKey(question: string) {
  return `${CACHE_NS}:${canonicalQuestion(question)}`;
}

export const cacheStats = {
  hits: 0,
  misses: 0,
  semanticHits: 0,
};

function alive(entry: CacheEntry, version: string) {
  return entry.knowledgeVersion === version && Date.now() - entry.createdAt < getCacheTtlMs();
}

export function lookupCache(question: string, knowledgeVersion: string, historyLength: number) {
  if (isContextDependent(question, historyLength)) {
    cacheStats.misses += 1;
    return null;
  }
  const normalized = canonicalQuestion(question);
  const exactHit = exact.get(cacheKey(question));
  if (exactHit && alive(exactHit, knowledgeVersion)) {
    exactHit.hits += 1;
    cacheStats.hits += 1;
    return exactHit;
  }

  const embedding = embedLocal(normalized);
  let best: CacheEntry | null = null;
  let bestScore = 0;
  for (const entry of entries) {
    if (!alive(entry, knowledgeVersion)) continue;
    if (
      (normalized === "assistant identity" ||
        normalized === "company identity" ||
        entry.normalized === "assistant identity" ||
        entry.normalized === "company identity") &&
      normalized !== entry.normalized
    ) {
      continue;
    }
    const score = cosine(embedding, entry.embedding);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  if (best && bestScore >= getSemanticThreshold()) {
    best.hits += 1;
    cacheStats.hits += 1;
    cacheStats.semanticHits += 1;
    return best;
  }
  cacheStats.misses += 1;
  return null;
}

export function storeCache(input: {
  question: string;
  answer: string;
  sources: { title: string; url: string }[];
  knowledgeVersion: string;
  historyLength: number;
}) {
  if (isContextDependent(input.question, input.historyLength)) return;
  if (input.answer.length < 20) return;
  const normalized = canonicalQuestion(input.question);
  const entry: CacheEntry = {
    question: input.question,
    normalized,
    embedding: embedLocal(normalized),
    answer: input.answer,
    sources: input.sources,
    knowledgeVersion: input.knowledgeVersion,
    createdAt: Date.now(),
    hits: 0,
  };
  exact.set(cacheKey(input.question), entry);
  entries.unshift(entry);
  if (entries.length > 200) entries.pop();
}

export function invalidateCache() {
  exact.clear();
  entries.length = 0;
}

export function getCacheSnapshot() {
  return {
    ...cacheStats,
    size: entries.length,
  };
}
