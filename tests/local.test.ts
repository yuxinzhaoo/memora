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
  const dir = mkdtempSync(join(tmpdir(), "yimo-"));
  const path = join(dir, "memory.db");
  const old = new DatabaseSync(path);
  old.exec(`CREATE TABLE memories(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, content TEXT,
      category TEXT, source TEXT, updated INTEGER, version INTEGER);
      INSERT INTO memories VALUES(1,'旧记录','hello','其他','MCP',1000,1)`);
  old.close();
  const storage = sqlite(path);
  const token = storage.connections({
    action: "create",
    name: "test",
    space: "work",
  }).token!;
  const ui = memoryCore(storage);
  const client = new Client({ name: "test", version: "1" });
  const call = (name: string, args: Record<string, unknown>) =>
    client.callTool({ name, arguments: args });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["dist/yimo.cjs"],
        env: { YIMO_DB: path, YIMO_CONNECTION: token },
      }),
    );
    assert.deepEqual(
      (await client.listTools()).tools.map((t) => t.name),
      ["recall", "remember", "update_memory", "forget"],
    );
    assert.doesNotMatch(JSON.stringify(await call("recall", {})), /旧记录/);
    await ui.save({ ...(await ui.list())[0], space: "work" });
    assert.match(
      JSON.stringify(await call("recall", { query: "HELLO" })),
      /旧记录/,
    );
    const entry = { title: "偏好", content: "简短" };
    assert.ok(!(await call("remember", entry)).isError);
    const [created] = await ui.list();
    assert.equal(created.title, entry.title);
    assert.equal(created.space, "work");
    storage.connections({ action: "change", id: 1, space: "personal" });
    assert.doesNotMatch(JSON.stringify(await call("recall", {})), /旧记录/);
    assert.ok((await call("forget", { id: created.id, version: 1 })).isError);
    assert.ok(
      (await call("remember", { ...entry, id: created.id, version: 1 }))
        .isError,
    );
    storage.connections({ action: "change", id: 1, space: "work" });
    const key = { id: created.id, version: created.version };
    await ui.save({ ...key, ...entry, content: "更新" }, "手动编辑");
    assert.ok((await call("update_memory", { ...key, ...entry })).isError);
    assert.ok((await call("forget", key)).isError);
    assert.ok(
      !(await call("update_memory", { ...key, ...entry, version: 2 })).isError,
    );
    assert.ok(!(await call("forget", { ...key, version: 3 })).isError);
    assert.equal((await ui.list()).length, 1);
    storage.connections({ action: "remove", id: 1 });
    assert.ok((await call("remember", entry)).isError);
    assert.ok((await call("remember", { ...entry, title: " " })).isError);
  } finally {
    await client.close();
    storage.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
