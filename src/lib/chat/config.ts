import { ensureServerEnv } from "../server-env";
import type { ProviderConfig, ProviderId } from "./types";

const DEFAULT_MODELS: Record<ProviderId, string> = {
  openrouter: "openrouter/free",
  groq: "openai/gpt-oss-20b",
  gemini: "gemini-2.0-flash",
  cloudflare: "@cf/meta/llama-3.1-8b-instruct",
};

const FREE_ALLOWLIST: Record<ProviderId, string[]> = {
  openrouter: [
    "openrouter/free",
    "meta-llama/llama-3.3-70b-instruct:free",
    "google/gemma-3-27b-it:free",
    "qwen/qwen3-8b:free",
    "mistralai/mistral-7b-instruct:free",
  ],
  groq: [
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
    "qwen/qwen3.8-27b",
    "llama-3.1-8b-instant",
    "llama-3.3-70b-versatile",
    "gemma2-9b-it",
  ],
  gemini: ["gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-1.5-flash"],
  cloudflare: ["@cf/meta/llama-3.1-8b-instruct", "@cf/meta/llama-3.2-3b-instruct"],
};

export type RuntimeOverrides = {
  providers?: Partial<
    Record<ProviderId, Partial<Pick<ProviderConfig, "enabled" | "priority" | "model">>>
  >;
  allowPaidModels?: boolean;
};

let overrides: RuntimeOverrides = {};

export function getOverrides() {
  return overrides;
}

export function setOverrides(next: RuntimeOverrides) {
  overrides = next;
}

function env(name: string) {
  ensureServerEnv();
  return process.env[name]?.trim() ?? "";
}

function envFlag(name: string, fallback: boolean) {
  const value = env(name).toLowerCase();
  if (!value) return fallback;
  return value === "1" || value === "true" || value === "yes";
}

function envNumber(name: string, fallback: number) {
  const value = Number(env(name));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function allowPaidModels() {
  return overrides.allowPaidModels ?? envFlag("CHAT_ALLOW_PAID_MODELS", false);
}

export function isFreeModel(id: ProviderId, model: string) {
  if (id === "openrouter" && (model === "openrouter/free" || model.endsWith(":free"))) return true;
  return FREE_ALLOWLIST[id].includes(model);
}

export function assertModelAllowed(id: ProviderId, model: string) {
  if (allowPaidModels()) return;
  if (!isFreeModel(id, model)) {
    throw new Error(`Paid or unlisted model blocked for ${id}`);
  }
}

export function getProviderConfigs(): ProviderConfig[] {
  const timeoutMs = envNumber("CHAT_PROVIDER_TIMEOUT_MS", 20000);
  const retries = envNumber("CHAT_PROVIDER_RETRIES", 1);
  const cooldownMs = envNumber("CHAT_PROVIDER_COOLDOWN_MS", 60000);

  const ids: ProviderId[] = ["openrouter", "groq", "gemini", "cloudflare"];
  return ids
    .map((id, index) => {
      const override = overrides.providers?.[id];
      const prefix = id.toUpperCase();
      const model = override?.model || env(`${prefix}_MODEL`) || DEFAULT_MODELS[id];
      const enabledEnv = env(`${prefix}_ENABLED`);
      const enabled =
        override?.enabled ?? (enabledEnv ? envFlag(`${prefix}_ENABLED`, true) : hasCredentials(id));
      return {
        id,
        enabled,
        priority: override?.priority ?? envNumber(`${prefix}_PRIORITY`, index + 1),
        model,
        timeoutMs,
        retries,
        cooldownMs,
      } satisfies ProviderConfig;
    })
    .sort((a, b) => a.priority - b.priority);
}

export function hasCredentials(id: ProviderId) {
  if (id === "openrouter") return Boolean(env("OPENROUTER_API_KEY"));
  if (id === "groq") return Boolean(env("GROQ_API_KEY"));
  if (id === "gemini") return Boolean(env("GEMINI_API_KEY") || env("GOOGLE_API_KEY"));
  return Boolean(env("CLOUDFLARE_API_TOKEN") && env("CLOUDFLARE_ACCOUNT_ID"));
}

export function getApiKey(id: ProviderId) {
  if (id === "openrouter") return env("OPENROUTER_API_KEY");
  if (id === "groq") return env("GROQ_API_KEY");
  if (id === "gemini") return env("GEMINI_API_KEY") || env("GOOGLE_API_KEY");
  return env("CLOUDFLARE_API_TOKEN");
}

export function getCloudflareAccountId() {
  return env("CLOUDFLARE_ACCOUNT_ID");
}

export function getAdminToken() {
  return env("CHAT_ADMIN_TOKEN");
}

export function getSiteUrl() {
  return env("CHAT_SITE_URL") || env("SITE_URL") || "";
}

export function getCacheTtlMs() {
  return envNumber("CHAT_CACHE_TTL_MS", 1000 * 60 * 60 * 12);
}

export function getSemanticThreshold() {
  const value = Number(env("CHAT_SEMANTIC_CACHE_THRESHOLD"));
  return Number.isFinite(value) && value > 0 && value <= 1 ? value : 0.9;
}

export function getRetrievalThreshold() {
  const value = Number(env("CHAT_RETRIEVAL_THRESHOLD"));
  return Number.isFinite(value) && value > 0 && value <= 1 ? value : 0.18;
}
