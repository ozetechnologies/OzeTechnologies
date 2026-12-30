import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { embedLocal } from "./embed";
import { cosine } from "./hash";
import {
  canonicalQuestion,
  isContextDependent,
  isGreeting,
  isOffTopicQuestion,
  isThanks,
  looksLikeInjection,
  tokenize,
} from "./normalize";
import { OFF_TOPIC_REPLY } from "./prompt";

export type TrainingOrigin = "auto" | "admin";

export type TrainingRecord = {
  id: string;
  question: string;
  variants: string[];
  answer: string;
  sources: { title: string; url: string }[];
  uncovered: boolean;
  origin: TrainingOrigin;
  hits: number;
  createdAt: string;
  updatedAt: string;
};

type StoredTraining = {
  id: string;
  question: string;
  variants: string[];
  answer: string;
  sources: { title: string; url: string }[];
  uncovered: boolean;
  origin: TrainingOrigin;
  hits: number;
  createdAt: string;
  updatedAt: string;
  embeddings: number[][];
};

const STORE_PATH = path.join(process.cwd(), ".data", "chat-training.json");
const MAX_ENTRIES = 300;
const MATCH_THRESHOLD = 0.74;
const CLUSTER_THRESHOLD = 0.8;
const GENERIC_TOKENS = new Set([
  "software",
  "app",
  "apps",
  "application",
  "system",
  "suggest",
  "suggestion",
  "advice",
  "advise",
  "recommend",
  "recommendation",
  "help",
  "need",
  "want",
  "build",
  "make",
  "use",
  "used",
  "using",
  "should",
  "would",
  "could",
  "please",
  "looking",
  "custom",
  "good",
  "best",
]);

let entries: StoredTraining[] = [];
let loaded = false;
let persistEnabled = true;

function phrasesOf(entry: Pick<StoredTraining, "question" | "variants">) {
  return [entry.question, ...entry.variants];
}

function stemToken(token: string) {
  if (token.endsWith("ies") && token.length > 5) return `${token.slice(0, -3)}y`;
  if (token.endsWith("s") && !token.endsWith("ss") && token.length > 4) return token.slice(0, -1);
  return token;
}

function tokenOverlap(leftText: string, rightText: string) {
  const left = new Set(tokenize(leftText).map(stemToken));
  const right = new Set(tokenize(rightText).map(stemToken));
  if (!left.size || !right.size) return 0;
  let hits = 0;
  for (const token of left) {
    if (right.has(token)) hits += 1;
  }
  return hits / Math.max(left.size, right.size);
}

function topicTokens(text: string) {
  return tokenize(text)
    .map(stemToken)
    .filter((token) => token.length > 2 && !GENERIC_TOKENS.has(token));
}

function topicScore(leftText: string, rightText: string) {
  const left = new Set(topicTokens(leftText));
  const right = new Set(topicTokens(rightText));
  if (!left.size || !right.size) return 0;
  let hits = 0;
  for (const token of left) {
    if (right.has(token)) hits += 1;
  }
  return hits / Math.min(left.size, right.size);
}

function phraseScore(question: string, candidate: string) {
  const left = canonicalQuestion(question);
  const right = canonicalQuestion(candidate);
  if (left === right) return 1;
  const semantic = cosine(embedLocal(left), embedLocal(right));
  const lexical = tokenOverlap(question, candidate);
  const topic = topicScore(question, candidate);
  if (topic >= 0.99) return Math.max(0.92, semantic, lexical);
  return Math.max(semantic, lexical);
}

function bestScore(question: string, entry: StoredTraining) {
  return Math.max(...phrasesOf(entry).map((phrase) => phraseScore(question, phrase)));
}

function withEmbeddings(
  record: Omit<TrainingRecord, never> & Partial<Pick<StoredTraining, "embeddings">>,
): StoredTraining {
  const phrases = phrasesOf(record);
  return {
    id: record.id,
    question: record.question,
    variants: record.variants,
    answer: record.answer,
    sources: record.sources,
    uncovered: record.uncovered,
    origin: record.origin,
    hits: record.hits,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    embeddings: phrases.map((phrase) => embedLocal(canonicalQuestion(phrase))),
  };
}

function publicRecord(entry: StoredTraining): TrainingRecord {
  return {
    id: entry.id,
    question: entry.question,
    variants: entry.variants,
    answer: entry.answer,
    sources: entry.sources,
    uncovered: entry.uncovered,
    origin: entry.origin,
    hits: entry.hits,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
}

function canTrain(question: string, answer: string, historyLength: number) {
  if (historyLength > 0 && isContextDependent(question, historyLength)) return false;
  if (isGreeting(question) || isThanks(question) || isOffTopicQuestion(question)) return false;
  if (looksLikeInjection(question) || looksLikeInjection(answer)) return false;
  if (answer.trim().length < 40) return false;
  if (answer.includes(OFF_TOPIC_REPLY)) return false;
  return true;
}

async function persist() {
  if (!persistEnabled) return;
  try {
    await mkdir(path.dirname(STORE_PATH), { recursive: true });
    await writeFile(
      STORE_PATH,
      JSON.stringify(
        {
          updatedAt: new Date().toISOString(),
          entries: entries.map(publicRecord),
        },
        null,
        2,
      ),
    );
  } catch {
    // Read-only hosts keep the training set in memory.
  }
}

export function setTrainingPersistEnabled(enabled: boolean) {
  persistEnabled = enabled;
}

export async function ensureTrainingLoaded() {
  if (loaded) return;
  loaded = true;
  if (!persistEnabled) return;
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as { entries?: TrainingRecord[] };
    if (!Array.isArray(parsed.entries)) return;
    entries = parsed.entries
      .filter((entry) => entry?.question && entry?.answer)
      .map((entry) =>
        withEmbeddings({
          id: entry.id || crypto.randomUUID(),
          question: entry.question,
          variants: Array.isArray(entry.variants) ? entry.variants : [],
          answer: entry.answer,
          sources: Array.isArray(entry.sources) ? entry.sources : [],
          uncovered: Boolean(entry.uncovered),
          origin: entry.origin === "admin" ? "admin" : "auto",
          hits: Number(entry.hits) || 0,
          createdAt: entry.createdAt || new Date().toISOString(),
          updatedAt: entry.updatedAt || new Date().toISOString(),
        }),
      );
  } catch {
    entries = [];
  }
}

export async function lookupTraining(question: string, historyLength: number) {
  await ensureTrainingLoaded();
  if (isContextDependent(question, historyLength)) return null;
  let best: StoredTraining | null = null;
  let score = 0;
  for (const entry of entries) {
    const next = bestScore(question, entry);
    if (next > score) {
      best = entry;
      score = next;
    }
  }
  if (!best || score < MATCH_THRESHOLD) return null;
  best.hits += 1;
  best.updatedAt = new Date().toISOString();
  void persist();
  return publicRecord(best);
}

function findCluster(question: string) {
  let best: StoredTraining | null = null;
  let score = 0;
  for (const entry of entries) {
    const next = bestScore(question, entry);
    if (next > score) {
      best = entry;
      score = next;
    }
  }
  if (best && score >= CLUSTER_THRESHOLD) return best;
  return null;
}

function addVariant(entry: StoredTraining, question: string) {
  const normalized = canonicalQuestion(question);
  const known = phrasesOf(entry).some((phrase) => canonicalQuestion(phrase) === normalized);
  if (known) return;
  entry.variants = [question, ...entry.variants].slice(0, 12);
  entry.embeddings = phrasesOf(entry).map((phrase) => embedLocal(canonicalQuestion(phrase)));
}

export async function recordTraining(input: {
  question: string;
  answer: string;
  sources: { title: string; url: string }[];
  uncovered: boolean;
  historyLength: number;
}) {
  await ensureTrainingLoaded();
  if (!canTrain(input.question, input.answer, input.historyLength)) return null;
  const now = new Date().toISOString();
  const cluster = findCluster(input.question);
  if (cluster) {
    addVariant(cluster, input.question);
    cluster.uncovered = cluster.uncovered || input.uncovered;
    if (cluster.origin === "auto" && input.answer.length >= cluster.answer.length) {
      cluster.answer = input.answer;
      cluster.sources = input.sources;
    }
    cluster.updatedAt = now;
    await persist();
    return publicRecord(cluster);
  }

  const created = withEmbeddings({
    id: crypto.randomUUID(),
    question: input.question,
    variants: [],
    answer: input.answer,
    sources: input.sources,
    uncovered: input.uncovered,
    origin: "auto",
    hits: 0,
    createdAt: now,
    updatedAt: now,
  });
  entries.unshift(created);
  if (entries.length > MAX_ENTRIES) entries.pop();
  await persist();
  return publicRecord(created);
}

export async function saveAdminTraining(input: {
  question: string;
  answer: string;
  variants?: string[];
}) {
  await ensureTrainingLoaded();
  const question = input.question.trim();
  const answer = input.answer.trim();
  if (!question || answer.length < 20) {
    throw new Error("Add a question and a longer answer.");
  }
  const variants = (input.variants ?? [])
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12);
  const now = new Date().toISOString();
  const cluster = findCluster(question);
  if (cluster) {
    cluster.question = question;
    cluster.answer = answer;
    cluster.origin = "admin";
    cluster.variants = [...new Set([...variants, ...cluster.variants])].slice(0, 12);
    cluster.embeddings = phrasesOf(cluster).map((phrase) => embedLocal(canonicalQuestion(phrase)));
    cluster.updatedAt = now;
    await persist();
    return publicRecord(cluster);
  }
  const created = withEmbeddings({
    id: crypto.randomUUID(),
    question,
    variants,
    answer,
    sources: [],
    uncovered: true,
    origin: "admin",
    hits: 0,
    createdAt: now,
    updatedAt: now,
  });
  entries.unshift(created);
  if (entries.length > MAX_ENTRIES) entries.pop();
  await persist();
  return publicRecord(created);
}

export async function deleteTraining(id: string) {
  await ensureTrainingLoaded();
  const next = entries.filter((entry) => entry.id !== id);
  const removed = next.length !== entries.length;
  entries = next;
  if (removed) await persist();
  return removed;
}

export async function clearTraining() {
  entries = [];
  loaded = true;
  await persist();
}

export function getTrainingSnapshot() {
  return {
    size: entries.length,
    uncovered: entries.filter((entry) => entry.uncovered).length,
    entries: entries.map(publicRecord),
  };
}

export function resetTrainingForTests() {
  entries = [];
  loaded = true;
  persistEnabled = false;
}
