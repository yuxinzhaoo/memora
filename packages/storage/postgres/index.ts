import type { SupabaseClient } from "@supabase/supabase-js";
import type { Store } from "../../memory-core";

const fields = "id,title,content,category,space,source,version,updated_at";

// Always use the caller's Supabase session. RLS scopes the rows and the
// database trigger assigns source, timestamps and versions.
export function postgres(db: SupabaseClient): Store {
  const table = () => db.from("memories");
  return {
    async read(query, limit) {
      const request = query
        ? db
            .rpc("search_memories", { needle: query, max_rows: limit })
            .select(fields)
        : table().select(fields).order("updated_at", { ascending: false });
      const { data, error } = await (limit ? request.limit(limit) : request);
      if (error) throw error;
      if (!Array.isArray(data)) throw new Error("Invalid response");
      return data.map(row => row.source === "Memora" ? {...row, source:"Yimo"} : row);
    },
    async create(entry) {
      const { data, error } = await table()
        .insert(entry)
        .select(fields)
        .single();
      if (error) throw error;
      return data;
    },
    async replace({ id, version }, entry) {
      const { data, error } = await table()
        .update(entry)
        .eq("id", id)
        .eq("version", version)
        .select(fields)
        .single();
      if (error) throw error;
      return data;
    },
    async remove({ id, version }) {
      const { data, error } = await table()
        .delete()
        .eq("id", id)
        .eq("version", version)
        .select("id")
        .single();
      if (error) throw error;
      return data;
    },
  };
}

export function transferStore(client: SupabaseClient, owner: string) {
  const load = async () => {
    const rows = [];
    for (;;) {
      const { data, error } = await client
        .from("memories")
        .select("title,content,category,space")
        .eq("user_id", owner)
        .order("id")
        .range(rows.length, rows.length + 499);
      if (error) throw error;
      rows.push(...data);
      if (data.length < 500) return rows;
    }
  };
  const insert = async (rows: Record<string, string>[]) => {
    if ((await client.auth.getUser()).data.user?.id !== owner) throw Error();
    const { error } = await client.from("memories").insert(rows);
    if (error) throw error;
  };
  return { load, insert };
}
