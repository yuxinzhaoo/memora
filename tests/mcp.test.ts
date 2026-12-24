import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { GET, POST } from "../app/mcp/route";
import { handle } from "../apps/cloud/http";
const endpoint = "http://localhost:3000/mcp";
test("challenge and origin checks", async () => {
  const res = await POST(new Request(endpoint, { method: "POST" }));
  assert.equal(res.status, 401);
  assert.equal((await GET(new Request(endpoint))).status, 401);
  assert.match(
    res.headers.get("www-authenticate")!,
    /oauth-protected-resource\/mcp/,
  );
  assert.equal(
    (
      await POST(
        new Request(endpoint, {
          headers: { Origin: "https://invalid.example" },
        }),
      )
    ).status,
    403,
  );
});
test("MCP tools/list over HTTP", async () => {
  const req = new Request(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  const response = await handle(
    req,
    createClient("http://localhost:54321", "mock"),
  );
  const json = await response.json();
  assert.deepEqual(
    json.result.tools.map((t: { name: string }) => t.name),
    ["recall", "remember", "update_memory", "forget"],
  );
});
