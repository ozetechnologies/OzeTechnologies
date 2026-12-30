import { getApiKey } from "./config";
import { l2Normalize } from "./hash";
import { normalizeQuestion, tokenize } from "./normalize";

const DIM = 384;

function hashToken(token: string) {
  let hash = 2166136261;
  for (let i = 0; i < token.length; i += 1) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function addFeature(vector: number[], feature: string, weight: number) {
  const hash = hashToken(feature);
  const index = hash % DIM;
  const sign = hash & 1 ? 1 : -1;
  vector[index] = (vector[index] ?? 0) + sign * weight;
}

export function embedLocal(text: string) {
  const vector = Array.from({ length: DIM }, () => 0);
  const normalized = normalizeQuestion(text);
  const tokens = tokenize(normalized);
  for (const token of tokens) addFeature(vector, `t:${token}`, 1.4);
  const compact = normalized.replace(/\s+/g, "");
  for (let i = 0; i < compact.length - 2; i += 1) {
    addFeature(vector, `g:${compact.slice(i, i + 3)}`, 0.35);
  }
  return l2Normalize(vector);
}

async function embedGemini(texts: string[]) {
  const key = getApiKey("gemini");
  if (!key) return null;
  const model = process.env["GEMINI_EMBEDDING_MODEL"]?.trim() || "text-embedding-004";
  const vectors: number[][] = [];
  for (const text of texts) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ content: { parts: [{ text: text.slice(0, 6000) }] } }),
      },
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as { embedding?: { values?: number[] } };
    const values = payload.embedding?.values;
    if (!values?.length) return null;
    vectors.push(l2Normalize(values));
  }
  return vectors;
}

export async function embedTexts(texts: string[]) {
  try {
    const remote = await embedGemini(texts);
    if (remote) return { embedder: "gemini" as const, vectors: remote };
  } catch {
    // Local embeddings keep retrieval available when the remote embedder fails.
  }
  return { embedder: "local" as const, vectors: texts.map(embedLocal) };
}

export async function embedQuery(text: string, embedder: "local" | "gemini") {
  if (embedder === "gemini") {
    const remote = await embedGemini([text]);
    if (remote?.[0]) return remote[0];
  }
  return embedLocal(text);
}
