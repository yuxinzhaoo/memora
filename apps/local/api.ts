import { memoryCore } from "../../packages/memory-core";
import { local } from "../cloud/config";

const origin = "http://127.0.0.1:8765";
export async function dispatch(req: Request, config = false) {
  if (!local || !process.env.YIMO_STDIO || !process.env.YIMO_DB)
    return new Response(null, { status: 404 });
  const headers = req.headers;
  if (
    headers.get("host") !== "127.0.0.1:8765" ||
    headers.get("x-yimo") !== "1" ||
    (headers.has("origin") && headers.get("origin") !== origin)
  )
    return new Response(null, { status: 403 });
  const json = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  const { sqlite } = await import("../../packages/storage/sqlite");
  const store = sqlite(process.env.YIMO_DB);
  try {
    if (config) {
      const { items, token } = store.connections(
        req.method === "POST" ? await req.json() : undefined,
      );
      return json({
        items,
        config: token
          ? {
              mcpServers: {
                "yimo-local": {
                  command: process.execPath,
                  args: [process.env.YIMO_STDIO],
                  env: { YIMO_DB: process.env.YIMO_DB, YIMO_CONNECTION: token },
                },
              },
            }
          : undefined,
      });
    }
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
