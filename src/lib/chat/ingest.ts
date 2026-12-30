import { embedTexts } from "./embed";
import { sha256 } from "./hash";
import { chunkDocument, collectSiteDocuments, type SourceDocument } from "./knowledge";
import { crawlSite } from "./crawl";
import { persistIndex, setMemoryIndex } from "./store";
import type { KnowledgeChunk, KnowledgeIndex } from "./types";

export type IngestStatus = {
  state: "idle" | "running" | "ready" | "error";
  version: string | null;
  chunks: number;
  updatedAt: string | null;
  source: KnowledgeIndex["source"] | null;
  persisted: boolean;
  errors: string[];
};

let status: IngestStatus = {
  state: "idle",
  version: null,
  chunks: 0,
  updatedAt: null,
  source: null,
  persisted: false,
  errors: [],
};

export function getIngestStatus() {
  return status;
}

async function buildIndex(docs: SourceDocument[], source: KnowledgeIndex["source"]) {
  const unique = new Map<string, SourceDocument>();
  for (const doc of docs.flatMap((item) => chunkDocument(item))) {
    const hash = await sha256(`${doc.url}\n${doc.text}`);
    if (!unique.has(hash)) unique.set(hash, doc);
  }
  const prepared = [...unique.entries()];
  const embedded = await embedTexts(prepared.map(([, doc]) => `${doc.title}\n${doc.text}`));
  const chunks: KnowledgeChunk[] = [];
  for (let i = 0; i < prepared.length; i += 1) {
    const entry = prepared[i];
    const embedding = embedded.vectors[i];
    if (!entry || !embedding) continue;
    const [hash, doc] = entry;
    chunks.push({
      id: hash.slice(0, 16),
      title: doc.title,
      url: doc.url,
      text: doc.text,
      hash,
      embedding,
    });
  }
  const version = await sha256(chunks.map((chunk) => chunk.hash).join("|"));
  const index: KnowledgeIndex = {
    version,
    updatedAt: new Date().toISOString(),
    source,
    chunks,
    embedder: embedded.embedder,
  };
  const persisted = await persistIndex(index);
  setMemoryIndex(index);
  status = {
    state: "ready",
    version,
    chunks: chunks.length,
    updatedAt: index.updatedAt,
    source,
    persisted: persisted.persisted,
    errors: persisted.persisted ? [] : [persisted.reason ?? "not-persisted"],
  };
  return index;
}

export async function ingestSiteKnowledge(options?: { crawlOrigin?: string }) {
  status = { ...status, state: "running", errors: [] };
  try {
    const docs = collectSiteDocuments();
    let source: KnowledgeIndex["source"] = "site-data";
    if (options?.crawlOrigin) {
      const crawled = await crawlSite(options.crawlOrigin, [
        "/",
        "/about",
        "/services",
        "/products",
        "/portfolio",
        "/contact",
        "/our-history",
        "/blogs",
      ]);
      docs.push(...crawled.docs);
      source = crawled.docs.length ? "mixed" : "site-data";
      status.errors.push(...crawled.errors);
    }
    return await buildIndex(docs, source);
  } catch (error) {
    status = {
      ...status,
      state: "error",
      errors: [error instanceof Error ? error.message : "ingest-failed"],
    };
    throw error;
  }
}

let ingestPromise: Promise<KnowledgeIndex> | null = null;

export async function ensureKnowledge() {
  const { getMemoryIndex, loadPersistedIndex } = await import("./store");
  const current = getMemoryIndex() ?? (await loadPersistedIndex());
  if (current?.chunks.length) return current;
  if (!ingestPromise) {
    ingestPromise = ingestSiteKnowledge().finally(() => {
      ingestPromise = null;
    });
  }
  return ingestPromise;
}
