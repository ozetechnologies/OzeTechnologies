# OZE website chat assistant

The assistant is a TanStack Start server feature. The browser never receives provider keys.

## Architecture

- React 19 + TanStack Start 1.168, TypeScript, Tailwind 4, and the existing `motion` package.
- Public chat UI is loaded with `ClientOnly` so it stays off the server render path.
- `POST /api/chat` validates the question, retrieves website knowledge, and streams the answer.
- Knowledge is built from `src/components/site/data.ts`, with an optional same-origin crawl from `/admin/chat`.
- Embeddings are local hashed vectors by default. Gemini embeddings are used when `GEMINI_API_KEY` is set.
- Answers use OpenRouter, then Groq, then Gemini, then Cloudflare Workers AI.
- If a provider is down, misconfigured, or returns an error before the first token, the next provider is tried.
- If every free provider is unavailable, the assistant uses a suitable cached answer or a grounded reply from retrieved website text, including restaurant, services, and contact answers.
- Replies should sound like a person from the studio: confirm what we can do, share real product details, and offer a demo or a next step.
- Personal, lifestyle, and other unrelated questions get a short apology and do not call a model.
- Software suggestions and advice still go through the assistant, including software that is not one of the listed industry products.
- Useful questions that are missing from the website, including rewritten versions of the same question, are stored as training examples after a live model answers them.
- If every model is down later, the assistant reuses a matching trained answer before falling back to website text.
- Admins can add, review, or delete trained questions from `/admin/chat`.
- Knowledge and cache stay in memory unless Lovable creates the optional `chat_knowledge_meta` table. Training examples are kept in memory and in `.data/chat-training.json` when the host can write files.

Lovable manages database migrations in this project. Do not add `supabase/migrations` or edit `drizzle/` by hand. If you want persistence across deploys, ask Lovable to create:

```sql
create table if not exists chat_knowledge_meta (
  id text primary key,
  version text not null,
  updated_at timestamptz not null default now(),
  payload jsonb not null
);
```

Until that table exists, the assistant rebuilds knowledge from the site content when the server starts.

## Setup

1. Copy `.env.example` to `.env`, or add the same names in Lovable Secrets.
2. Set at least one free provider key if you want LLM answers. Without a key, the assistant still answers from website knowledge.
3. Set `CHAT_ADMIN_TOKEN` for the admin console.
4. Restart `npm run dev`.
5. Open the site and use the chat button.
6. Open `/admin/chat` to re-index, crawl, train common questions, or change provider settings.

## Environment variables

| Name                                                                  | Purpose                                         |
| --------------------------------------------------------------------- | ----------------------------------------------- |
| `CHAT_ADMIN_TOKEN`                                                    | Bearer token for `/api/chat/admin`              |
| `CHAT_SITE_URL`                                                       | Optional crawl origin                           |
| `CHAT_ALLOW_PAID_MODELS`                                              | Keep `false` unless paid models are intentional |
| `OPENROUTER_API_KEY` / `OPENROUTER_MODEL`                             | Primary free provider                           |
| `GROQ_API_KEY` / `GROQ_MODEL`                                         | Secondary provider                              |
| `GEMINI_API_KEY` / `GEMINI_MODEL`                                     | Third provider and optional embeddings          |
| `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_MODEL` | Optional fourth provider                        |
| `*_PRIORITY`                                                          | Lower number runs first                         |
| `*_ENABLED`                                                           | Set `false` to skip a configured provider       |
| `CHAT_PROVIDER_TIMEOUT_MS`                                            | Per-provider timeout                            |
| `CHAT_PROVIDER_RETRIES`                                               | Limited retries for retryable errors            |
| `CHAT_PROVIDER_COOLDOWN_MS`                                           | Circuit-breaker cooldown                        |
| `CHAT_CACHE_TTL_MS`                                                   | Semantic cache lifetime                         |
| `CHAT_SEMANTIC_CACHE_THRESHOLD`                                       | Similarity needed to reuse an answer            |
| `CHAT_RETRIEVAL_THRESHOLD`                                            | Minimum retrieval score                         |

Never prefix these with `VITE_`.

## Provider rules

- OpenRouter models must be `openrouter/free` or end in `:free` unless `CHAT_ALLOW_PAID_MODELS=true`.
- Groq’s current default is `openai/gpt-oss-20b`. Older Llama IDs such as `llama-3.1-8b-instant` are retired on Groq’s free and developer tiers.
- Other providers use the free-model allowlist in `src/lib/chat/config.ts`.
- Paid models stay disabled by default and are never selected silently.
- Failover happens only before the first token.
- If streaming starts and then fails, the visitor sees a safe interruption message. The assistant does not stitch a second provider onto a partial answer.
- Authentication and invalid-request errors are not retried indefinitely.
- Visitor-facing errors never include provider names or raw API messages.

## Indexing

Knowledge is indexed from the current site content on first use. It is not crawled every time a visitor opens the chat. Use **Crawl and re-index** after publishing content changes if you want the crawler to refresh page text as well. The crawler stays on the same origin, skips `/api` and `/admin`, respects `robots.txt`, and waits between requests.

Re-indexing updates the knowledge version and the cache checks that version before reuse.

## Deployment

The site already builds with Vite and Nitro. After deploy:

1. Add the same secrets in the host or Lovable Secrets.
2. Confirm `GET /api/chat` returns `{ "ok": true, "ready": true }`.
3. Ask the live assistant a contact question and confirm the streamed answer.
4. Protect `/admin/chat` with a strong `CHAT_ADMIN_TOKEN`.

In-memory knowledge and cache reset when the server process restarts. Ask Lovable for the optional persistence table if you need the index to survive restarts. Trained questions are written to `.data/chat-training.json` when the host allows file writes, and they are loaded again on the next start.

## Troubleshooting

- Chat says it is unavailable: check server logs and provider keys.
- Admin returns 503: `CHAT_ADMIN_TOKEN` is missing.
- Admin returns 401: the bearer token does not match.
- Answers ignore new copy: re-index from `/admin/chat`.
- A provider is skipped: it is cooling down after repeated failures, or its key is missing.
- Answers stay on website text only: no free provider key is configured, or every provider failed and no trained answer matched.
- A rewritten question did not reuse a trained answer: add the extra phrasing in the training session on `/admin/chat`.
- Crawl fails locally: set `CHAT_SITE_URL` to the running origin, usually `http://localhost:8080`.
