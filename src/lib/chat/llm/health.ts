import type { ProviderHealth, ProviderId } from "../types";

const health = new Map<ProviderId, ProviderHealth>();

function ensure(id: ProviderId): ProviderHealth {
  const current = health.get(id);
  if (current) return current;
  const created: ProviderHealth = {
    id,
    failures: 0,
    successes: 0,
    lastError: null,
    openUntil: 0,
    lastLatencyMs: null,
  };
  health.set(id, created);
  return created;
}

export function isCircuitOpen(id: ProviderId) {
  return ensure(id).openUntil > Date.now();
}

export function recordProviderSuccess(id: ProviderId, latencyMs: number) {
  const current = ensure(id);
  current.successes += 1;
  current.failures = 0;
  current.lastError = null;
  current.openUntil = 0;
  current.lastLatencyMs = latencyMs;
}

export function recordProviderFailure(id: ProviderId, error: string, cooldownMs: number) {
  const current = ensure(id);
  current.failures += 1;
  current.lastError = error.slice(0, 180);
  if (current.failures >= 3) current.openUntil = Date.now() + cooldownMs;
}

export function getProviderHealth() {
  return [...health.values()];
}
