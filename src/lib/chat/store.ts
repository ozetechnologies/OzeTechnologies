import type { KnowledgeIndex } from "./types";

let memoryIndex: KnowledgeIndex | null = null;

type SupabaseLike = {
  from: (table: string) => {
    select: (columns: string) => {
      order: (
        column: string,
        options: { ascending: boolean },
      ) => {
        limit: (count: number) => Promise<{ data: unknown; error: { message: string } | null }>;
      };
    };
    delete: () => {
      neq: (column: string, value: string) => Promise<{ error: { message: string } | null }>;
    };
    insert: (rows: unknown) => Promise<{ error: { message: string } | null }>;
  };
};

async function getAdminClient(): Promise<SupabaseLike | null> {
  if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) return null;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return supabaseAdmin as unknown as SupabaseLike;
  } catch {
    return null;
  }
}

export function getMemoryIndex() {
  return memoryIndex;
}

export function setMemoryIndex(index: KnowledgeIndex) {
  memoryIndex = index;
}

export async function loadPersistedIndex(): Promise<KnowledgeIndex | null> {
  const client = await getAdminClient();
  if (!client) return memoryIndex;
  try {
    const { data, error } = await client
      .from("chat_knowledge_meta")
      .select("payload")
      .order("updated_at", { ascending: false })
      .limit(1);
    if (error || !Array.isArray(data) || data.length === 0) return memoryIndex;
    const row = data[0] as { payload?: KnowledgeIndex };
    if (row.payload?.chunks?.length) {
      memoryIndex = row.payload;
      return memoryIndex;
    }
  } catch {
    return memoryIndex;
  }
  return memoryIndex;
}

export async function persistIndex(index: KnowledgeIndex) {
  memoryIndex = index;
  const client = await getAdminClient();
  if (!client) return { persisted: false as const, reason: "supabase-unavailable" };
  try {
    const cleared = await client.from("chat_knowledge_meta").delete().neq("id", "");
    if (cleared.error) return { persisted: false as const, reason: cleared.error.message };
    const inserted = await client.from("chat_knowledge_meta").insert({
      id: index.version,
      version: index.version,
      updated_at: index.updatedAt,
      payload: index,
    });
    if (inserted.error) return { persisted: false as const, reason: inserted.error.message };
    return { persisted: true as const };
  } catch (error) {
    return {
      persisted: false as const,
      reason: error instanceof Error ? error.message : "persist-failed",
    };
  }
}
