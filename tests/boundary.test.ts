import { test } from "node:test";
import assert from "node:assert/strict";
import { GET, POST, DELETE } from "../app/api/route";
import { GET as config } from "../app/config/route";

test("cloud routes reject local data and configuration even with launcher variables", async () => {
  process.env.MEMORA_DB = ":memory:";
  process.env.MEMORA_STDIO = "test";
  for (const handler of [GET, POST, DELETE, config]) {
    const request = new Request("http://127.0.0.1:8765/api", {
      headers: {host: "127.0.0.1:8765", "X-Remeber": "1"},
    });
    assert.equal((await handler(request)).status, 404);
  }
});
