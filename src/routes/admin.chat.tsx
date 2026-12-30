import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/chat")({
  head: () => ({
    meta: [{ title: "Chat admin — OZE Technologies" }, { name: "robots", content: "noindex" }],
  }),
  component: ChatAdminPage,
});

type ProviderRow = { id: string; enabled: boolean; priority: number; model: string };

type TrainingRow = {
  id: string;
  question: string;
  variants: string[];
  answer: string;
  uncovered: boolean;
  origin: "auto" | "admin";
  hits: number;
};

type AdminState = {
  ingest?: { state: string; chunks: number; version: string | null; persisted: boolean };
  providers?: ProviderRow[];
  health?: Array<{ id: string; failures: number; successes: number; lastError: string | null }>;
  cache?: { hits: number; misses: number; size: number; semanticHits?: number };
  training?: { size: number; uncovered: number; entries: TrainingRow[] };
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
  const [trainQuestion, setTrainQuestion] = useState("");
  const [trainAnswer, setTrainAnswer] = useState("");
  const [trainVariants, setTrainVariants] = useState("");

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
    return response.ok;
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
        Re-index website knowledge, train common questions the site does not cover, inspect provider
        health, and review cache statistics. This page is not linked from the public site.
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
      {data ? (
        <section className="mt-10 space-y-4">
          <h2 className="font-display-x text-2xl">Training session</h2>
          <p className="text-sm text-muted-foreground">
            When visitors ask a useful software question in different wording, the assistant stores
            that question and answer. If every model is down later, it can reuse the stored answer
            for the same question or a close rewrite. You can also add a question here yourself.
          </p>
          <form
            className="panel space-y-3 rounded-2xl p-4"
            onSubmit={(event) => {
              event.preventDefault();
              void run("train-save", {
                question: trainQuestion,
                answer: trainAnswer,
                variants: trainVariants
                  .split("\n")
                  .map((item) => item.trim())
                  .filter(Boolean),
              }).then((ok) => {
                if (!ok) return;
                setTrainQuestion("");
                setTrainAnswer("");
                setTrainVariants("");
              });
            }}
          >
            <input
              value={trainQuestion}
              onChange={(event) => setTrainQuestion(event.target.value)}
              placeholder="Question people ask"
              className="h-12 w-full rounded-xl border border-input bg-background/60 px-4"
            />
            <textarea
              value={trainVariants}
              onChange={(event) => setTrainVariants(event.target.value)}
              placeholder="Other ways people write it, one per line"
              className="min-h-24 w-full rounded-xl border border-input bg-background/60 px-4 py-3"
            />
            <textarea
              value={trainAnswer}
              onChange={(event) => setTrainAnswer(event.target.value)}
              placeholder="Answer to reuse when the models are down"
              className="min-h-28 w-full rounded-xl border border-input bg-background/60 px-4 py-3"
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-full bg-foreground px-4 py-2 text-background"
              >
                Save trained answer
              </button>
              <button
                type="button"
                className="rounded-full border border-border px-4 py-2"
                onClick={() => void run("train-clear")}
              >
                Clear training
              </button>
            </div>
          </form>
          <p className="text-sm text-muted-foreground">
            {data.training?.size ?? 0} stored questions, {data.training?.uncovered ?? 0} not covered
            by the website.
          </p>
          <div className="space-y-3">
            {(data.training?.entries ?? []).map((entry) => (
              <article key={entry.id} className="panel rounded-2xl p-4">
                <p className="text-sm font-medium">{entry.question}</p>
                {entry.variants.length ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Also asked as: {entry.variants.join(" · ")}
                  </p>
                ) : null}
                <p className="mt-3 text-sm text-muted-foreground">{entry.answer}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>
                    {entry.origin === "admin" ? "Added in training" : "Learned from chat"} ·{" "}
                    {entry.uncovered ? "Not on the website" : "Related to site content"} ·{" "}
                    {entry.hits} reuse{entry.hits === 1 ? "" : "s"}
                  </span>
                  <button
                    type="button"
                    className="rounded-full border border-border px-3 py-1"
                    onClick={() => void run("train-delete", { id: entry.id })}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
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
              training: {
                size: data.training?.size ?? 0,
                uncovered: data.training?.uncovered ?? 0,
              },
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
