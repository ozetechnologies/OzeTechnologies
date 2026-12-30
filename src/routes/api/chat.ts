import { createFileRoute } from "@tanstack/react-router";
import { handleChatRequest } from "@/lib/chat/http";
import { ensureKnowledge } from "@/lib/chat/ingest";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      GET: async () => {
        const index = await ensureKnowledge();
        return Response.json({ ok: true, ready: index.chunks.length > 0 });
      },
      POST: async ({ request }) => handleChatRequest(request),
    },
  },
});
