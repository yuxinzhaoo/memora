import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "../../packages/mcp-server";
import { sqlite } from "../../packages/storage/sqlite";
import { resolve } from "node:path";

process.umask(0o077);
const path = resolve(
  process.env.YIMO_DB ||
    process.env.MEMORA_DB ||
    process.env.REMEBER_DB ||
    resolve(__dirname, "../data/memory.db"),
);
if (process.argv[2] === "ui") {
  Object.assign(process.env, {
    HOSTNAME: "127.0.0.1",
    PORT: "8765",
    YIMO_DB: path,
    YIMO_STDIO: __filename,
    NEXT_TELEMETRY_DISABLED: "1",
  });
  require(resolve(__dirname, "web/server.js"));
} else {
  createServer(sqlite(path, process.env.YIMO_CONNECTION || ""), true)
    .connect(new StdioServerTransport())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
