[← Memora](../README.md) · [中文](../LOCAL.md)

# Run Memora on one computer

Use Node.js 22.13+ with npm on macOS or Linux. No cloud account is required. If the target machine cannot access the internet, skip to [offline installation](#offline-installation).

The local UI has no login. Keep it on loopback and give each user a separate database. Do not forward port 8765 or share the database over a network drive. A cloud assistant may send retrieved content to its provider.

## Local installation

```sh
git clone https://github.com/yuxinzhaoo/memora.git
cd memora
sh memora-local.command
```

The first launch downloads dependencies. Open [the local library](http://127.0.0.1:8765/), create a test memory and refresh to check that it persists. Keep the terminal open while using the UI. Continue to [connect an assistant](#connect-an-assistant).

## Offline installation

Build the Next.js standalone archive on a connected machine matching the target OS and CPU architecture from the repository root. It contains the UI and bundled server, without personal data, credentials or the Node.js runtime.

```sh
npm ci
npm run build:local
tar -czf memora-offline.tar.gz dist/memora.cjs dist/web memora-local.command
```

Transfer the archive using an approved channel. Install Node.js 22.13+ on the target machine, then unpack it in a fresh directory. No npm, Python or network access is required there.

```sh
tar -xzf memora-offline.tar.gz
node dist/memora.cjs ui
```

Open [the local UI](http://127.0.0.1:8765/). Back up the data directory before replacing dist during upgrades. The Python launcher has been removed. Replace the old client entry with the Node.js configuration from **连接助手** and reconnect.

## Connect an assistant

1. Open **连接助手** in the local UI and select **复制配置**. Generate the configuration on the target computer so that the absolute paths match.
2. In WorkBuddy, merge the generated `memora-local` entry into the existing `mcpServers` object. In a form-based client like Codex, choose **STDIO** and copy the command, arguments and `MEMORA_DB` environment variable into the corresponding fields. Omit the `ui` argument. Port 8765 only serves the browser UI.
3. Save and reconnect. Ask the assistant to use `memora-local` to recall your test memory by title. The assistant starts its own process and can keep working after you close the UI server.

Only connect trusted clients. Each one can read, modify and delete all local records.

## Transfer and backup

Open **设置 → 记忆迁移** in either edition. Export JSON from the source, select it on the destination and review the counts before confirming. Title, content and category are copied. Exact duplicates are skipped. Different content under the same title creates separate records. Edits and deletions do not sync.

Both JSON and SQLite are plaintext. For a full backup, stop the UI and all local MCP processes and copy the data directory to protected storage outside the repository. The default database is `data/memory.db`. To change it, set `MEMORA_DB` to an absolute path before starting the UI and regenerate the client configuration.
