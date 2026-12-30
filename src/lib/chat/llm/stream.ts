import { assertModelAllowed, getApiKey, getCloudflareAccountId, getSiteUrl } from "../config";
import type { ChatMessage, LlmUsage, ProviderConfig } from "../types";
import { classifyStatus, ProviderError } from "./errors";

export type StreamResult = {
  text: AsyncIterable<string>;
  usage?: LlmUsage;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function tokenText(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function pickStreamToken(payload: unknown) {
  const data = payload as {
    response?: unknown;
    choices?: Array<{ delta?: { content?: unknown } }>;
  };
  return tokenText(data.choices?.[0]?.delta?.content) || tokenText(data.response);
}

async function readSse(
  response: Response,
  pick: (payload: unknown) => string,
): Promise<AsyncIterable<string>> {
  if (!response.body) throw new ProviderError("Empty provider stream", 502, true);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  async function* iterate() {
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n");
      buffer = parts.pop() ?? "";
      for (const line of parts) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const data = trimmed.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const token = pick(JSON.parse(data) as unknown);
          if (token) yield token;
        } catch {
          // Ignore keep-alives and partial provider frames.
        }
      }
    }
  }

  return iterate();
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new ProviderError("Provider timeout", 504, true);
    }
    throw new ProviderError(error instanceof Error ? error.message : "Network error", 503, true);
  } finally {
    clearTimeout(timer);
  }
}

async function streamOpenAiCompat(
  url: string,
  key: string,
  model: string,
  messages: ChatMessage[],
  timeoutMs: number,
  extraHeaders?: Record<string, string>,
) {
  const response = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        ...extraHeaders,
      },
      body: JSON.stringify({ model, messages, stream: true, temperature: 0.2 }),
    },
    timeoutMs,
  );
  if (!response.ok) {
    const { retryable } = classifyStatus(response.status);
    throw new ProviderError(`Provider HTTP ${response.status}`, response.status, retryable);
  }
  return readSse(response, pickStreamToken);
}

async function streamGemini(model: string, messages: ChatMessage[], timeoutMs: number) {
  const key = getApiKey("gemini");
  const system = messages.find((message) => message.role === "system")?.content ?? "";
  const contents = messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));
  const response = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.2 },
      }),
    },
    timeoutMs,
  );
  if (!response.ok) {
    const { retryable } = classifyStatus(response.status);
    throw new ProviderError(`Provider HTTP ${response.status}`, response.status, retryable);
  }
  return readSse(response, (payload) => {
    const data = payload as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  });
}

async function streamCloudflare(model: string, messages: ChatMessage[], timeoutMs: number) {
  const token = getApiKey("cloudflare");
  const account = getCloudflareAccountId();
  const response = await fetchWithTimeout(
    `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ messages, stream: true }),
    },
    timeoutMs,
  );
  if (!response.ok) {
    const { retryable } = classifyStatus(response.status);
    throw new ProviderError(`Provider HTTP ${response.status}`, response.status, retryable);
  }
  return readSse(response, pickStreamToken);
}

export async function streamFromProvider(
  config: ProviderConfig,
  messages: ChatMessage[],
): Promise<AsyncIterable<string>> {
  assertModelAllowed(config.id, config.model);
  const key = getApiKey(config.id);
  if (!key) throw new ProviderError("Provider is not configured", 401, false);

  if (config.id === "openrouter") {
    return streamOpenAiCompat(
      "https://openrouter.ai/api/v1/chat/completions",
      key,
      config.model,
      messages,
      config.timeoutMs,
      {
        "HTTP-Referer": getSiteUrl() || "https://www.ozetechnologies.com",
        "X-Title": "OZE Technologies",
      },
    );
  }
  if (config.id === "groq") {
    return streamOpenAiCompat(
      "https://api.groq.com/openai/v1/chat/completions",
      key,
      config.model,
      messages,
      config.timeoutMs,
    );
  }
  if (config.id === "gemini") return streamGemini(config.model, messages, config.timeoutMs);
  return streamCloudflare(config.model, messages, config.timeoutMs);
}

export async function withRetries<T>(retries: number, run: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      lastError = error;
      const retryable = error instanceof ProviderError ? error.retryable : true;
      if (!retryable || attempt === retries) break;
      const delay = 200 * 2 ** attempt + Math.floor(Math.random() * 120);
      await sleep(delay);
    }
  }
  throw lastError;
}
