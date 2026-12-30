import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/chat")({
  head: () => ({
    meta: [{ title: "Chat admin — OZE Technologies" }, { name: "robots", content: "noindex" }],
  }),
  component: ChatAdminPage,
});

type ProviderRow = { id: string; enabled: boolean; priority: number; model: string };

type AdminState = {
  ingest?: { state: string; chunks: number; version: string | null; persisted: boolean };
  providers?: ProviderRow[];
  health?: Array<{ id: string; failures: number; successes: number; lastError: string | null }>;
  cache?: { hits: number; misses: number; size: number; semanticHits?: number };
  metrics?: {
    requests: number;
    fallbacks: number;
    lastProvider: string | null;
    lastModel: string | null;
    lastLatencyMs: number | null;
    lastTimeToFirstTokenMs: number | null;
    estimatedCostUsd: number;
  };
};

function ChatAdminPage() {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");
  const [data, setData] = useState<AdminState | null>(null);
  const [providers, setProviders] = useState<ProviderRow[]>([]);
  const [allowPaid, setAllowPaid] = useState(false);

  async function load(nextToken = token) {
    const response = await fetch("/api/chat/admin", {
      headers: { authorization: `Bearer ${nextToken}` },
    });
    const payload = (await response.json()) as AdminState & { error?: string };
    if (!response.ok) {
      setStatus(payload.error || "Unable to load admin data.");
      return;
    }
    setData(payload);
    setProviders(payload.providers ?? []);
    setStatus("Admin data loaded.");
  }

  async function run(action: string, extra?: Record<string, unknown>) {
    const response = await fetch("/api/chat/admin", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ action, ...extra }),
    });
    const payload = (await response.json()) as { error?: string };
    setStatus(response.ok ? `${action} completed.` : payload.error || "Request failed.");
    if (response.ok) await load();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void load();
  }

  return (
    <main className="mx-auto min-h-svh max-w-3xl px-5 py-28">
      <p className="eyebrow">Internal</p>
      <h1 className="font-display-x mt-4 text-4xl">Chat administration</h1>
      <p className="mt-3 text-muted-foreground">
        Re-index website knowledge, inspect provider health, and review cache statistics. This page
        is not linked from the public site.
      </p>
      <form onSubmit={onSubmit} className="mt-8 flex flex-wrap gap-3">
        <input
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Admin token"
          className="h-12 min-w-60 flex-1 rounded-xl border border-input bg-background/60 px-4"
        />
        <button type="submit" className="rounded-full bg-foreground px-5 py-2 text-background">
          Unlock
        </button>
      </form>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-full border border-border px-4 py-2"
          onClick={() => void run("reindex")}
        >
          Re-index site knowledge
        </button>
        <button
          type="button"
          className="rounded-full border border-border px-4 py-2"
          onClick={() =>
            void run("reindex", {
              crawlOrigin: window.location.origin,
            })
          }
        >
          Crawl and re-index
        </button>
        <button
          type="button"
          className="rounded-full border border-border px-4 py-2"
          onClick={() => void run("invalidate-cache")}
        >
          Clear cache
        </button>
      </div>
      {providers.length ? (
        <section className="mt-8 space-y-4">
          <h2 className="font-display-x text-2xl">Providers</h2>
          {providers.map((provider, index) => (
            <div key={provider.id} className="panel grid gap-3 rounded-2xl p-4 md:grid-cols-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={provider.enabled}
                  onChange={(event) =>
                    setProviders((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, enabled: event.target.checked } : item,
                      ),
                    )
                  }
                />
                {provider.id}
              </label>
              <input
                type="number"
                min={1}
                value={provider.priority}
                onChange={(event) =>
                  setProviders((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, priority: Number(event.target.value) || item.priority }
                        : item,
                    ),
                  )
                }
                className="h-10 rounded-xl border border-input bg-background/60 px-3"
                aria-label={`${provider.id} priority`}
              />
              <input
                value={provider.model}
                onChange={(event) =>
                  setProviders((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, model: event.target.value } : item,
                    ),
                  )
                }
                className="h-10 rounded-xl border border-input bg-background/60 px-3 md:col-span-2"
                aria-label={`${provider.id} model`}
              />
            </div>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={allowPaid}
              onChange={(event) => setAllowPaid(event.target.checked)}
            />
            Allow paid models
          </label>
          <button
            type="button"
            className="rounded-full bg-foreground px-4 py-2 text-background"
            onClick={() =>
              void run("configure", {
                overrides: {
                  allowPaidModels: allowPaid,
                  providers: Object.fromEntries(
                    providers.map((provider) => [
                      provider.id,
                      {
                        enabled: provider.enabled,
                        priority: provider.priority,
                        model: provider.model,
                      },
                    ]),
                  ),
                },
              })
            }
          >
            Save provider settings
          </button>
        </section>
      ) : null}
      {status ? <p className="mt-4 text-sm text-muted-foreground">{status}</p> : null}
      {data ? (
        <pre className="panel mt-8 overflow-auto rounded-3xl p-5 text-xs leading-relaxed">
          {JSON.stringify(
            {
              ingest: data.ingest,
              health: data.health,
              cache: data.cache,
              metrics: data.metrics,
            },
            null,
            2,
          )}
        </pre>
      ) : null}
    </main>
  );
}
