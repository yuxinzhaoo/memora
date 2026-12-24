import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { Store, Memory } from "../../memory-core";

function row(value?: Record<string, unknown>) {
  if (!value) throw new Error("记录已变更或删除，请刷新后重试");
  return {
    ...value,
    updated_at: new Date(Number(value.updated)).toISOString(),
  } as Memory;
}

export function sqlite(path: string): Store & { close(): void } {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS memories(
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, content TEXT,
      category TEXT, source TEXT, updated INTEGER, version INTEGER)`);
  return {
    close: () => db.close(),
    async read(query, limit = -1) {
      return db
        .prepare(
          `SELECT * FROM memories WHERE
        instr(lower(title||' '||content||' '||category), lower(?))
        ORDER BY updated DESC,id DESC LIMIT ?`,
        )
        .all(query, limit)
        .map(row);
    },
    async create({ title, content, category }, source) {
      return row(
        db
          .prepare(
            `INSERT INTO memories
        (title,content,category,source,updated,version)
        VALUES(?,?,?,?,?,1) RETURNING *`,
          )
          .get(title, content, category, source, Date.now()),
      );
    },
    async replace({ id, version }, { title, content, category }, source) {
      return row(
        db
          .prepare(
            `UPDATE memories SET title=?,content=?,category=?,
        source=?,updated=?,version=version+1 WHERE id=? AND version=? RETURNING *`,
          )
          .get(title, content, category, source, Date.now(), id, version),
      );
    },
    async remove({ id, version }) {
      row(
        db
          .prepare("DELETE FROM memories WHERE id=? AND version=? RETURNING *")
          .get(id, version),
      );
      return true;
    },
  };
}
