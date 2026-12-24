import { memoryCore } from "../../packages/memory-core";
import { local } from "../cloud/config";

const origin = "http://127.0.0.1:8765";
export async function dispatch(req: Request, config = false) {
  if (!local || !process.env.MEMORA_STDIO || !process.env.MEMORA_DB)
    return new Response(null, { status: 404 });
  const headers = req.headers;
  if (
    headers.get("host") !== "127.0.0.1:8765" ||
    headers.get("x-remeber") !== "1" ||
    (headers.has("origin") && headers.get("origin") !== origin)
  )
    return new Response(null, { status: 403 });
  const json = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (config)
    return json({
      mcpServers: {
        "memora-local": {
          command: process.execPath,
          args: [process.env.MEMORA_STDIO],
          env: { MEMORA_DB: process.env.MEMORA_DB },
        },
      },
    });
  const { sqlite } = await import("../../packages/storage/sqlite");
  const store = sqlite(process.env.MEMORA_DB);
  try {
    const core = memoryCore(store, true);
    if (req.method === "GET") return json(await core.list());
    const body = await req.text();
    if (body.length > 100000) return json("内容过长", 413);
    const input = JSON.parse(body);
    return json(
      req.method === "POST"
        ? await core.save(input, "手动编辑")
        : await core.forget(input),
    );
  } catch {
    return json("请检查内容或刷新后重试，记录可能已变更。", 400);
  } finally {
    store.close();
  }
}
