[← Memora](../README.md) · [中文](../LOCAL.md)

# Run Memora on one computer

Use Python 3.12–3.14 with venv and pip on macOS or Linux. No cloud account is required. If the target machine cannot access the internet, skip to [offline installation](#offline-installation).

The local UI has no login. Keep it on loopback and give each user a separate database. Do not forward port 8765 or share the database over a network drive. A cloud assistant may send retrieved content to its provider.

## Local installation

```sh
git clone https://github.com/yuxinzhaoo/memora.git
cd memora
sh memora-local.command
```

The first launch downloads dependencies. Open [the local library](http://127.0.0.1:8765/), create a test memory and refresh to check that it persists. Keep the terminal open while using the UI. Continue to [connect an assistant](#connect-an-assistant).

## Offline installation

On a connected computer matching the target OS, CPU architecture, system libraries and Python minor version, run these commands from the repository root. The archive includes only runtime files, tests and dependency wheels.

```sh
set -e
bundle=$(mktemp -d)
mkdir "$bundle/lib"
cp requirements.txt remeber.py index.html smoke.py memora-local.command "$bundle/"
cp lib/transfer.mjs "$bundle/lib/"
python3 -m pip download --only-binary=:all: -r requirements.txt -d "$bundle/wheels"
tar -czf memora-offline.tar.gz -C "$bundle" .
```

Transfer the archive using an approved channel. On the target computer, install Python with pip and venv from an approved source first. From the directory containing the archive, run the following commands. The smoke test uses a temporary database.

```sh
set -e
mkdir memora-local
tar -xzf memora-offline.tar.gz -C memora-local
cd memora-local
python3 -m venv .venv
.venv/bin/python -m pip install --no-index --find-links=wheels -r requirements.txt
.venv/bin/python -m pip check
.venv/bin/python smoke.py
.venv/bin/python remeber.py ui
```

Open [the local library](http://127.0.0.1:8765/). For subsequent launches run just the last command from the extracted directory.

## Connect an assistant

1. Open **连接本机助手** in the local UI and select **复制配置**. Generate the configuration on the target computer so that the absolute paths match.
2. In WorkBuddy, merge the generated `memora-local` entry into the existing `mcpServers` object. In a form-based client like Codex, choose **STDIO** and copy the command, arguments and `MEMORA_DB` environment variable into the corresponding fields. Omit the `ui` argument. Port 8765 only serves the browser UI.
3. Save and reconnect. Ask the assistant to use `memora-local` to recall your test memory by title. The assistant starts its own process and can keep working after you close the UI server.

Only connect trusted clients. Each one can read, modify and delete all local records.

## Transfer and backup

Open **记忆迁移** in the local UI or **设置 → 记忆迁移** on the hosted site. Export JSON from the source, select it on the destination and review the counts before confirming. Title, content and category are copied. Exact duplicates are skipped. Different content under the same title creates separate records. Edits and deletions do not sync.

Both JSON and SQLite are plaintext. For a full backup, stop the UI and all local MCP processes and copy the data directory to protected storage outside the repository. The default database is `data/memory.db`. To change it, set `MEMORA_DB` to an absolute path before starting the UI and regenerate the client configuration.
