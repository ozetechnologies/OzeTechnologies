import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

let localEnvLoaded = false;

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
  if (localEnvLoaded) return;
  localEnvLoaded = true;
  const file = resolve(process.cwd(), ".env");
  if (!existsSync(file)) return;
  const text = readFileSync(file, "utf8");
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
    assignEnv(name, value, true);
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
