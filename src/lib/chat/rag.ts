import { lookupCache, storeCache } from "./cache";
import { ensureKnowledge } from "./ingest";
import { streamWithFailover, type FailoverHooks } from "./llm/router";
import { chatMetrics, recordChatEvent } from "./metrics";
import {
  isContextDependent,
  isGreeting,
  isOffTopicQuestion,
  isThanks,
  looksLikeInjection,
} from "./normalize";
import {
  buildSystemPrompt,
  buildUserPrompt,
  composeGroundedAnswer,
  OFF_TOPIC_REPLY,
} from "./prompt";
import { retrieveKnowledge } from "./retrieve";
import { ensureTrainingLoaded, lookupTraining, recordTraining } from "./training";
import type { ChatMessage, StreamEvent } from "./types";

function sourcesFrom(chunks: { title: string; url: string }[]) {
  const seen = new Set<string>();
  return chunks
    .filter((chunk) => {
      if (seen.has(chunk.url)) return false;
      seen.add(chunk.url);
      return true;
    })
    .map((chunk) => ({ title: chunk.title, url: chunk.url }));
}

async function* emitText(text: string) {
  const parts = text.split(/(\s+)/);
  for (const part of parts) {
    if (part) yield part;
  }
}

export async function* answerQuestion(
  question: string,
  history: ChatMessage[],
  hooks: FailoverHooks = {},
): AsyncGenerator<StreamEvent> {
  const started = Date.now();
  chatMetrics.requests += 1;
  const index = await ensureKnowledge();
  await ensureTrainingLoaded();
  const cached = lookupCache(question, index.version, history.length);
  if (cached) {
    chatMetrics.cacheHits += 1;
    yield { type: "meta", sources: cached.sources, cached: true };
    for await (const token of emitText(cached.answer)) {
      yield { type: "token", text: token };
    }
    yield {
      type: "done",
      provider: "cache",
      model: "semantic-cache",
      cached: true,
      latencyMs: Date.now() - started,
      timeToFirstTokenMs: Date.now() - started,
    };
    return;
  }

  if (isGreeting(question) || isThanks(question) || isOffTopicQuestion(question, history)) {
    const reply = isGreeting(question)
      ? "Hi, I'm with OZE Technologies. I can help with software, a product suggestion, a demo, or how to reach the team. What do you need?"
      : isThanks(question)
        ? "You're welcome. If you want a software suggestion, a demo, or a way to reach the team, just say so."
        : OFF_TOPIC_REPLY;
    yield { type: "meta", sources: [], cached: false };
    for await (const token of emitText(reply)) {
      yield { type: "token", text: token };
    }
    storeCache({
      question,
      answer: reply,
      sources: [],
      knowledgeVersion: index.version,
      historyLength: history.length,
    });
    const latencyMs = Date.now() - started;
    chatMetrics.lastProvider = "guard";
    chatMetrics.lastModel = "policy";
    chatMetrics.lastLatencyMs = latencyMs;
    chatMetrics.lastTimeToFirstTokenMs = latencyMs;
    yield {
      type: "done",
      provider: "guard",
      model: "policy",
      cached: false,
      latencyMs,
      timeToFirstTokenMs: latencyMs,
    };
    return;
  }

  const retrievalQuery = isContextDependent(question, history.length)
    ? [
        ...history
          .filter((item) => item.role === "user")
          .slice(-2)
          .map((item) => item.content),
        question,
      ]
        .join(" ")
        .trim()
    : question;
  const chunks = await retrieveKnowledge(index, retrievalQuery);
  const sources = sourcesFrom(chunks);
  yield { type: "meta", sources, cached: false };

  if (looksLikeInjection(question) && !chunks.length) {
    const refusal =
      "I can help with our software, products, a demo, or how to reach the team. What do you need?";
    yield { type: "token", text: refusal };
    yield {
      type: "done",
      provider: "guard",
      model: "policy",
      cached: false,
      latencyMs: Date.now() - started,
      timeToFirstTokenMs: Date.now() - started,
    };
    return;
  }

  const messages: ChatMessage[] = [
    { role: "system", content: buildSystemPrompt() },
    { role: "user", content: buildUserPrompt(question, chunks, history) },
  ];

  let answer = "";
  let firstTokenAt: number | null = null;
  let provider = "knowledge";
  let model = "grounded-fallback";

  try {
    for await (const event of streamWithFailover(messages, hooks)) {
      if (event.provider) provider = event.provider;
      if (event.model) model = event.model;
      if (!event.token) continue;
      if (firstTokenAt == null) firstTokenAt = Date.now();
      answer += event.token;
      yield { type: "token", text: event.token };
    }
  } catch (error) {
    if (answer) {
      yield {
        type: "error",
        message: "The answer was interrupted. Please ask again.",
      };
      chatMetrics.failures += 1;
      return;
    }
    const trained = await lookupTraining(question, history.length);
    const fallback = trained?.answer ?? composeGroundedAnswer(question, chunks, history);
    provider = trained ? "training" : "knowledge";
    model = trained ? "stored-answer" : "grounded-fallback";
    if (trained?.sources.length) {
      sources.splice(0, sources.length, ...trained.sources);
    }
    for await (const token of emitText(fallback)) {
      if (firstTokenAt == null) firstTokenAt = Date.now();
      answer += token;
      yield { type: "token", text: token };
    }
    recordChatEvent({
      kind: "fallback",
      reason: trained
        ? "training-memory"
        : error instanceof Error
          ? error.message
          : "providers-unavailable",
    });
  }

  if (provider !== "knowledge" && provider !== "training" && provider !== "guard") {
    await recordTraining({
      question,
      answer,
      sources,
      uncovered: chunks.length === 0,
      historyLength: history.length,
    });
  }

  storeCache({
    question,
    answer,
    sources,
    knowledgeVersion: index.version,
    historyLength: history.length,
  });

  const latencyMs = Date.now() - started;
  chatMetrics.lastProvider = provider;
  chatMetrics.lastModel = model;
  chatMetrics.lastLatencyMs = latencyMs;
  chatMetrics.lastTimeToFirstTokenMs = firstTokenAt ? firstTokenAt - started : null;
  recordChatEvent({ provider, model, latencyMs, cached: false });

  yield {
    type: "done",
    provider,
    model,
    cached: false,
    latencyMs,
    timeToFirstTokenMs: firstTokenAt ? firstTokenAt - started : null,
  };
}
