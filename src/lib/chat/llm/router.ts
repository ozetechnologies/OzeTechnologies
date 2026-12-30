import { getProviderConfigs } from "../config";
import { chatMetrics } from "../metrics";
import type { ChatMessage } from "../types";
import { ProviderError } from "./errors";
import { isCircuitOpen, recordProviderFailure, recordProviderSuccess } from "./health";
import { streamFromProvider, withRetries } from "./stream";

export type FailoverHooks = {
  streamFromProvider?: typeof streamFromProvider;
};

export async function* streamWithFailover(
  messages: ChatMessage[],
  hooks: FailoverHooks = {},
): AsyncGenerator<{ token?: string; provider?: string; model?: string; started: boolean }> {
  const providers = getProviderConfigs().filter((provider) => provider.enabled);
  const run = hooks.streamFromProvider ?? streamFromProvider;
  let lastError: unknown;

  for (const provider of providers) {
    if (isCircuitOpen(provider.id)) continue;
    const startedAt = Date.now();
    let started = false;
    try {
      const stream = await withRetries(provider.retries, () => run(provider, messages));
      for await (const token of stream) {
        if (!token) continue;
        started = true;
        yield { token, started: true, provider: provider.id, model: provider.model };
      }
      if (!started) throw new ProviderError("Empty provider response", 502, true);
      recordProviderSuccess(provider.id, Date.now() - startedAt);
      yield { started: true, provider: provider.id, model: provider.model };
      return;
    } catch (error) {
      lastError = error;
      recordProviderFailure(
        provider.id,
        error instanceof Error ? error.message : "provider-failed",
        provider.cooldownMs,
      );
      if (started) {
        throw new ProviderError("Streaming interrupted", 502, false, true);
      }
      chatMetrics.fallbacks += 1;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("No LLM provider available");
}
