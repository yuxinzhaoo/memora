import { z } from "zod";

const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((v) => !v.includes("\0"));
export const fields = {
  title: text(120),
  content: text(12000),
  category: text(32).default("其他"),
};
export const identity = {
  id: z.union([z.string().uuid(), z.number().int().positive().safe()]),
  version: z.number().int().positive().safe(),
};
// Web only. MCP schemas strip any client-supplied space.
const record = z.object({
  ...fields,
  space: z.enum(["personal", "work"]).nullish(),
});
const key = z.object(identity);
export type Key = z.infer<typeof key>;
export type Entry = z.infer<typeof record>;
export type Memory = Entry & Key & { source: string; updated_at: string };
export interface Store {
  read(query: string, limit?: number): Promise<Memory[]>;
  create(entry: Entry, source: string): Promise<Memory>;
  replace(key: Key, entry: Entry, source: string): Promise<Memory>;
  remove(key: Key): Promise<unknown>;
}

export function recallSchema(local = false) {
  return {
    query: z.string().trim().max(120).default(""),
    limit: z
      .number()
      .int()
      .min(1)
      .max(local ? 200 : 30)
      .default(local ? 30 : 10),
  };
}
export const sourceField = text(64).default("MCP");

export function memoryCore(store: Store, local = false) {
  return {
    list: () => store.read(""),
    recall(input: unknown) {
      const { query, limit } = z.object(recallSchema(local)).parse(input);
      return store.read(query, limit);
    },
    save(input: unknown, source = "MCP") {
      const entry = record.parse(input);
      const stamp = sourceField.parse(source);
      if (
        input &&
        typeof input === "object" &&
        ("id" in input || "version" in input)
      )
        return store.replace(key.parse(input), entry, stamp);
      return store.create(entry, stamp);
    },
    forget(input: unknown) {
      return store.remove(key.parse(input));
    },
  };
}
