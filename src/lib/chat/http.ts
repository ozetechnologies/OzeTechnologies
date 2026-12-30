import { z } from "zod";
import {
  allowPaidModels,
  getAdminToken,
  getOverrides,
  getProviderConfigs,
  setOverrides,
} from "./config";
import { getCacheSnapshot, invalidateCache } from "./cache";
import { getIngestStatus, ingestSiteKnowledge } from "./ingest";
import {
  clearTraining,
  deleteTraining,
  ensureTrainingLoaded,
  getTrainingSnapshot,
  saveAdminTraining,
} from "./training";
import { getProviderHealth } from "./llm/health";
import { chatMetrics } from "./metrics";
import { answerQuestion } from "./rag";
import { clientKey, rateLimit } from "./rate-limit";
import type { ChatMessage, StreamEvent } from "./types";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().max(4000),
      }),
    )
    .max(8)
    .optional(),
});

function sse(event: StreamEvent) {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function handleChatRequest(request: Request) {
  if (!rateLimit(clientKey(request))) {
    return Response.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = chatSchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json({ error: "Please enter a shorter question." }, { status: 400 });
  }

  const history = (parsed.data.history ?? []) as ChatMessage[];
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const event of answerQuestion(parsed.data.message, history)) {
          controller.enqueue(encoder.encode(sse(event)));
        }
      } catch {
        controller.enqueue(
          encoder.encode(
            sse({
              type: "error",
              message: "The assistant is temporarily unavailable. Please try again shortly.",
            }),
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
    },
  });
}

function authorized(request: Request) {
  const token = getAdminToken();
  if (!token) return false;
  const header = request.headers.get("authorization") ?? "";
  return header === `Bearer ${token}`;
}

export async function handleAdminRequest(request: Request) {
  if (!getAdminToken()) {
    return Response.json({ error: "Admin access is not configured." }, { status: 503 });
  }
  if (!authorized(request)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (request.method === "GET") {
    await ensureTrainingLoaded();
    return Response.json({
      ingest: getIngestStatus(),
      providers: getProviderConfigs().map((provider) => ({
        id: provider.id,
        enabled: provider.enabled,
        priority: provider.priority,
        model: provider.model,
      })),
      health: getProviderHealth(),
      cache: getCacheSnapshot(),
      training: getTrainingSnapshot(),
      metrics: {
        requests: chatMetrics.requests,
        failures: chatMetrics.failures,
        fallbacks: chatMetrics.fallbacks,
        cacheHits: chatMetrics.cacheHits,
        lastProvider: chatMetrics.lastProvider,
        lastModel: chatMetrics.lastModel,
        lastLatencyMs: chatMetrics.lastLatencyMs,
        lastTimeToFirstTokenMs: chatMetrics.lastTimeToFirstTokenMs,
        estimatedCostUsd: chatMetrics.estimatedCostUsd,
      },
      overrides: getOverrides(),
      allowPaidModels: allowPaidModels(),
    });
  }

  const body = (await request.json().catch(() => null)) as {
    action?: string;
    crawlOrigin?: string;
    overrides?: Parameters<typeof setOverrides>[0];
    id?: string;
    question?: string;
    answer?: string;
    variants?: string[];
  } | null;

  if (body?.action === "reindex") {
    invalidateCache();
    const index = await ingestSiteKnowledge(
      body.crawlOrigin ? { crawlOrigin: body.crawlOrigin } : undefined,
    );
    return Response.json({ ok: true, version: index.version, chunks: index.chunks.length });
  }

  if (body?.action === "configure" && body.overrides) {
    setOverrides(body.overrides);
    return Response.json({ ok: true, providers: getProviderConfigs() });
  }

  if (body?.action === "invalidate-cache") {
    invalidateCache();
    return Response.json({ ok: true });
  }

  if (body?.action === "train-save") {
    try {
      const entry = await saveAdminTraining({
        question: body.question ?? "",
        answer: body.answer ?? "",
        variants: body.variants,
      });
      return Response.json({ ok: true, entry });
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : "Unable to save training." },
        { status: 400 },
      );
    }
  }

  if (body?.action === "train-delete" && body.id) {
    const removed = await deleteTraining(body.id);
    return Response.json({ ok: removed });
  }

  if (body?.action === "train-clear") {
    await clearTraining();
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Unknown admin action." }, { status: 400 });
}
