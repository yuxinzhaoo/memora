import type { Memory } from "../../packages/memory-core";

async function request<T>(
  url: string,
  method = "GET",
  input?: unknown,
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "X-Yimo": "1", "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify(input),
  });
  if (!res.ok) throw Error("无法访问本机记忆库");
  return res.json();
}
export const localClient = {
  list: () => request<Memory[]>("/api"),
  save: (entry: unknown) => request<Memory>("/api", "POST", entry),
  forget: (key: unknown) => request<boolean>("/api", "DELETE", key),
  connections: (input?: unknown) =>
    request<{
      items: { id: number; name: string; space: "personal" | "work" }[];
      config?: unknown;
    }>("/config", input ? "POST" : "GET", input),
  async insert(rows: unknown[]) {
    for (const row of rows) await localClient.save(row);
  },
};
