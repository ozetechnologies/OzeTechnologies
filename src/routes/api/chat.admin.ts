import { createFileRoute } from "@tanstack/react-router";
import { handleAdminRequest } from "@/lib/chat/http";

export const Route = createFileRoute("/api/chat/admin")({
  server: {
    handlers: {
      GET: async ({ request }) => handleAdminRequest(request),
      POST: async ({ request }) => handleAdminRequest(request),
    },
  },
});
