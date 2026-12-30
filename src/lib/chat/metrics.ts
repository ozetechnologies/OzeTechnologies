export const chatMetrics = {
  requests: 0,
  failures: 0,
  fallbacks: 0,
  cacheHits: 0,
  lastProvider: null as string | null,
  lastModel: null as string | null,
  lastLatencyMs: null as number | null,
  lastTimeToFirstTokenMs: null as number | null,
  estimatedCostUsd: 0,
  events: [] as Array<Record<string, string | number | boolean | null>>,
};

export function recordChatEvent(event: Record<string, string | number | boolean | null>) {
  chatMetrics.events.unshift({ at: Date.now(), ...event });
  if (chatMetrics.events.length > 100) chatMetrics.events.pop();
}
