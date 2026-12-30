export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type KnowledgeChunk = {
  id: string;
  title: string;
  url: string;
  text: string;
  hash: string;
  embedding: number[];
};

export type KnowledgeIndex = {
  version: string;
  updatedAt: string;
  source: "site-data" | "crawl" | "mixed";
  chunks: KnowledgeChunk[];
  embedder: "local" | "gemini";
};

export type RetrievedChunk = KnowledgeChunk & {
  score: number;
};

export type ProviderId = "openrouter" | "groq" | "gemini" | "cloudflare";

export type ProviderConfig = {
  id: ProviderId;
  enabled: boolean;
  priority: number;
  model: string;
  timeoutMs: number;
  retries: number;
  cooldownMs: number;
};

export type LlmUsage = {
  promptTokens?: number;
  completionTokens?: number;
};

export type StreamEvent =
  | { type: "meta"; sources: { title: string; url: string }[]; cached: boolean }
  | { type: "token"; text: string }
  | {
      type: "done";
      provider: string;
      model: string;
      cached: boolean;
      latencyMs: number;
      timeToFirstTokenMs: number | null;
    }
  | { type: "error"; message: string };

export type ProviderHealth = {
  id: ProviderId;
  failures: number;
  successes: number;
  lastError: string | null;
  openUntil: number;
  lastLatencyMs: number | null;
};
