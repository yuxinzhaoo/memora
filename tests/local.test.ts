import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { sqlite } from "../packages/storage/sqlite";
import { memoryCore } from "../packages/memory-core";

test("local STDIO and the UI share legacy SQLite rows and reject stale writes", async () => {
  const dir = mkdtempSync(join(tmpdir(), "memora-"));
  const path = join(dir, "memory.db");
  const old = new DatabaseSync(path);
  old.exec(`CREATE TABLE memories(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, content TEXT,
      category TEXT, source TEXT, updated INTEGER, version INTEGER);
      INSERT INTO memories VALUES(1,'旧记录','hello','其他','MCP',1000,1)`);
  old.close();
  const storage = sqlite(path);
  const ui = memoryCore(storage);
  const client = new Client({ name: "test", version: "1" });
  const call = (name: string, args: Record<string, unknown>) =>
    client.callTool({ name, arguments: args });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["dist/memora.cjs"],
        env: { MEMORA_DB: path },
      }),
    );
    assert.deepEqual(
      (await client.listTools()).tools.map((t) => t.name),
      ["recall", "remember", "update_memory", "forget"],
    );
    assert.match(
      JSON.stringify(await call("recall", { query: "HELLO" })),
      /旧记录/,
    );
    const entry = { title: "偏好", content: "简短" };
    assert.ok(!(await call("remember", entry)).isError);
    const [created] = await ui.list();
    assert.equal(created.title, entry.title);
    const key = { id: created.id, version: created.version };
    await ui.save({ ...key, ...entry, content: "更新" }, "手动编辑");
    assert.ok((await call("update_memory", { ...key, ...entry })).isError);
    assert.ok((await call("forget", key)).isError);
    assert.ok(
      !(await call("update_memory", { ...key, ...entry, version: 2 })).isError,
    );
    assert.ok(!(await call("forget", { ...key, version: 3 })).isError);
    assert.equal((await ui.list()).length, 1);
    assert.ok((await call("remember", { ...entry, title: " " })).isError);
  } finally {
    await client.close();
    storage.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
