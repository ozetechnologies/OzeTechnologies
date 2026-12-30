import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const loadedFromFile = new Set<string>();

function assignEnv(name: string, value: string, overwrite = false) {
  if (!value) return;
  if (overwrite || process.env[name] == null || process.env[name] === "") {
    process.env[name] = value;
  }
}

export function applyEnvBindings(bindings: unknown) {
  if (!bindings || typeof bindings !== "object") return;
  for (const [name, value] of Object.entries(bindings as Record<string, unknown>)) {
    if (typeof value === "string") assignEnv(name, value);
  }
}

export function loadLocalEnvFile() {
  const file = resolve(process.cwd(), ".env");
  if (!existsSync(file)) return;
  const text = readFileSync(file, "utf8");
  const nextKeys = new Set<string>();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    const name = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    nextKeys.add(name);
    assignEnv(name, value, true);
  }
  for (const name of loadedFromFile) {
    if (!nextKeys.has(name)) delete process.env[name];
  }
  loadedFromFile.clear();
  for (const name of nextKeys) loadedFromFile.add(name);

  for (const name of [
    "OPENROUTER_ENABLED",
    "GROQ_ENABLED",
    "GEMINI_ENABLED",
    "CLOUDFLARE_ENABLED",
  ]) {
    if (!nextKeys.has(name)) delete process.env[name];
  }
}

export function ensureServerEnv(bindings?: unknown) {
  applyEnvBindings(bindings);
  try {
    loadLocalEnvFile();
  } catch {
    // Production workers may not expose a local .env file.
  }
}
