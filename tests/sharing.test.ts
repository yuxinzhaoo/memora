import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { handle } from "../apps/cloud/http";

test("two MCP clients share a record and reject stale updates", async () => {
  const endpoint = new URL("http://localhost:3000/mcp");
  const records = new Map<string, Record<string, unknown>>();
  // Simulate PostgREST for one owner. The SQL tests exercise RLS separately.
  async function connect(name: string) {
    const db = createClient("http://localhost:54321", "mock", {
      global: {
        fetch: async (input, init) => {
          const params = new URL(String(input)).searchParams;
          const method = init?.method;
          if (method === "GET") return Response.json([...records.values()]);
          const id = params.get("id")?.slice(3) ?? crypto.randomUUID();
          const row = records.get(id);
          if (
            method !== "POST" &&
            (!row || String(row.version) !== params.get("version")?.slice(3))
          ) {
            return Response.json({ message: "conflict" }, { status: 406 });
          }
          if (method === "DELETE") {
            records.delete(id);
            return Response.json({ id });
          }
          const updated = {
            ...JSON.parse(String(init?.body)),
            id,
            version: Number(row?.version ?? 0) + 1,
          };
          records.set(id, updated);
          return Response.json(updated);
        },
      },
    });
    const client = new Client({ name, version: "1" });
    await client.connect(
      new StreamableHTTPClientTransport(endpoint, {
        fetch: async (input, init) => handle(new Request(input, init), db),
      }),
    );
    return client;
  }
  const a = await connect("first"),
    b = await connect("second");
  try {
    const fact = { title: "偏好", content: "简短" };
    await a.callTool({ name: "remember", arguments: fact });
    const recall = async (client: Client) => {
      const result = await client.callTool({ name: "recall", arguments: {} });
      return JSON.parse((result.content as { text: string }[])[0].text);
    };
    const [row] = await recall(b);
    assert.equal(row.content, fact.content);
    const args = { ...fact, id: row.id, version: row.version, content: "详细" };
    await b.callTool({ name: "update_memory", arguments: args });
    assert.equal((await recall(a))[0].content, "详细");
    assert.ok(
      (await a.callTool({ name: "update_memory", arguments: args })).isError,
    );
    await a.callTool({ name: "forget", arguments: { id: row.id, version: 2 } });
    assert.deepEqual(await recall(b), []);
  } finally {
    await Promise.all([a.close(), b.close()]);
  }
});
