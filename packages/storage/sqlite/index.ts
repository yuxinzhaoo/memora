import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { z } from "zod";
import type { Memory, Store } from "../../memory-core";

function row(value?: Record<string, unknown>) {
  if (!value) throw Error("记录已变更或不可访问，请刷新后重试");
  return {
    ...value,
    updated_at: new Date(Number(value.updated)).toISOString(),
  } as Memory;
}

const role = z.enum(["personal", "work"]);
const change = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    name: z.string().trim().min(1).max(64),
    space: role,
  }),
  z.object({ action: z.literal("change"), id: z.number().int(), space: role }),
  z.object({ action: z.literal("remove"), id: z.number().int() }),
]);

// Only the local web API calls without a connection. Unconfigured stdio passes "".
export function sqlite(path: string, connection?: string) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  try {
    db.exec(`PRAGMA busy_timeout=5000;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS memories(
        id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, content TEXT,
        category TEXT, source TEXT, updated INTEGER, version INTEGER);
      CREATE TABLE IF NOT EXISTS connections(
        id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL, space TEXT NOT NULL CHECK(space IN ('personal','work')));`);
    if (
      !db
        .prepare(
          "SELECT 1 FROM pragma_table_info('memories') WHERE name='space'",
        )
        .get()
    )
      db.exec(
        "ALTER TABLE memories ADD COLUMN space TEXT CHECK(space IN ('personal','work'))",
      );
    db.exec("COMMIT");
  } catch (error) {
    db.close();
    throw error;
  }
  const owner = connection === undefined;
  const scope = owner
    ? "1"
    : "space=(SELECT space FROM connections WHERE token=?)";
  const args = owner ? [] : [connection!];
  const store: Store = {
    async read(query, limit = -1) {
      return db
        .prepare(
          `SELECT * FROM memories WHERE ${scope} AND
        instr(lower(title||' '||content||' '||category), lower(?))
        ORDER BY updated DESC,id DESC LIMIT ?`,
        )
        .all(...args, query, limit)
        .map(row);
    },
    async create({ title, content, category, space }, source) {
      const target = owner ? "?" : "space FROM connections WHERE token=?";
      return row(
        db
          .prepare(
            `INSERT INTO memories(title,content,category,source,updated,version,space)
        SELECT ?,?,?,?,?,1,${target} RETURNING *`,
          )
          .get(
            title,
            content,
            category,
            source,
            Date.now(),
            owner ? (space ?? null) : connection!,
          ),
      );
    },
    async replace(
      { id, version },
      { title, content, category, space },
      source,
    ) {
      const move = owner && space !== undefined;
      return row(
        db
          .prepare(
            `UPDATE memories SET title=?,content=?,category=?,
        source=?,updated=?,version=version+1${move ? ",space=?" : ""}
        WHERE id=? AND version=? AND ${scope} RETURNING *`,
          )
          .get(
            title,
            content,
            category,
            source,
            Date.now(),
            ...(move ? [space!] : []),
            id,
            version,
            ...args,
          ),
      );
    },
    async remove({ id, version }) {
      row(
        db
          .prepare(
            `DELETE FROM memories WHERE id=? AND version=? AND ${scope} RETURNING *`,
          )
          .get(id, version, ...args),
      );
      return true;
    },
  };
  return {
    ...store,
    close: () => db.close(),
    connections(input?: unknown) {
      if (!owner) throw Error();
      let token;
      if (input !== undefined) {
        const op = change.parse(input);
        if (op.action === "create") {
          token = randomUUID();
          db.prepare(
            "INSERT INTO connections(token,name,space) VALUES(?,?,?)",
          ).run(token, op.name, op.space);
        } else if (op.action === "remove") {
          db.prepare("DELETE FROM connections WHERE id=?").run(op.id);
        } else {
          db.prepare("UPDATE connections SET space=? WHERE id=?").run(
            op.space,
            op.id,
          );
        }
      }
      return {
        token,
        items: db
          .prepare("SELECT id,name,space FROM connections ORDER BY id")
          .all(),
      };
    },
  };
}
