# Memora

**A shared memory library for your AI assistants.** Save a preference in one assistant, edit it on the web, and let another assistant use it through the Model Context Protocol (MCP).

[Open Memora](https://memora-azure-omega.vercel.app/) · [中文使用指南](README.zh-CN.md) · [Development & self-hosting](DEVELOPMENT.md)

[Deployment options and offline installation (中文)](LOCAL.md) · [Air-gapped setup in English](#offline-installation)

## Run locally

On macOS, double-click `memora-local.command` in a local checkout. On Linux, run `sh memora-local.command`. Use Python 3.12–3.14 with venv and pip. The first run downloads dependencies. Open http://127.0.0.1:8765 and expand **连接本机助手** to copy your stdio configuration. Keep the terminal open for the web UI. The assistant launches its own MCP process.

The single-user edition stores plaintext SQLite data in `data/memory.db` by default, separately from the hosted account. Set `MEMORA_DB` to an absolute path to choose another location. Keep backups outside the repository. Only connect trusted clients. A cloud-based assistant may send retrieved memories to its model provider.

## Offline installation

On a connected machine matching the target OS, architecture and Python minor version, run the [packaging commands](LOCAL.md#离线安装) from the repository root. Transfer only the resulting archive through an approved channel. On the offline machine with Python, pip and venv installed, run the second command block in that section. It installs from local wheels, tests against a temporary database and starts the UI. For subsequent launches use `.venv/bin/python remeber.py ui`.

Each workstation has its own library. Keep the unauthenticated UI on loopback. For fully offline use, choose a local assistant and model. Merge the generated `memora-local` entry into the client's existing `mcpServers`. The UI port is for browsers only. To move memories manually, export JSON in one edition and import it in the other under **记忆迁移** (in Settings on the web). Protect these plaintext files.

## Try it on the web

1. [Sign in](https://memora-azure-omega.vercel.app/) with Google, GitHub, or an email link.
2. Open **记忆库** (Library) and select **新建记忆** (New memory). Give the entry a title, category, and content.
3. Try the title **Meeting notes**, category **Work**, and content **Put action items first, with an owner and due date for each.**
4. Search for `Meeting notes` or filter by category. Select the card to edit or delete it.

## Connect an assistant

Use a client that supports **Streamable HTTP** and **OAuth**. Add a remote MCP server named `memora` with this URL:

```text
https://memora-azure-omega.vercel.app/mcp
```

Leave bearer tokens and custom headers blank. Save the connection, select **Sign in** if prompted, and authorize with the same Memora account you used on the web. Repeat for each assistant.

### Tested clients

| Client | Test result |
| --- | --- |
| Codex | OAuth sign-in, saving a memory, and reading it back succeeded. |
| Muse | Connected successfully in user testing. |

WorkBuddy users can try the JSON configuration below. One test timed out before authorization. If this happens, check whether the app can reach the MCP URL from its own network environment.

**Codex CLI**

```sh
codex mcp add memora --url https://memora-azure-omega.vercel.app/mcp
```

If the browser does not open, run `codex mcp login memora`.

**JSON configuration** for clients that accept `mcpServers` and `streamableHttp`. Merge the entry into your existing server list. Some clients use a different transport field.

```json
{
  "mcpServers": {
    "memora": {
      "type": "streamableHttp",
      "url": "https://memora-azure-omega.vercel.app/mcp"
    }
  }
}
```

### Verify shared memory

Ask your assistant:

> Use Memora to look up “Meeting notes”. How should you format my next meeting summary?

Change the preference on the web. In a fresh conversation with another connected assistant, ask the same question. It should retrieve the updated instructions.

### Choose when to use memory

Open **连接助手** (Connect), select a mode, and copy the generated instructions into your assistant’s system prompt.

- **Manual** — Ask explicitly, for example “Use Memora to remember that I prefer dates in YYYY-MM-DD format.”
- **Automatic** — Ask the assistant to look up relevant context before each task and save durable changes afterward. Your client controls when tools run. These instructions do not restrict permissions.

| Tool | What it does |
| --- | --- |
| `recall` | Search titles, content, and categories by substring. An empty query lists recent entries. |
| `remember` | Create a memory with a title, content, and optional category. |
| `update_memory` | Replace an entry using its current ID and version. |
| `forget` | Delete an entry using its current ID and version. |

If a write conflicts with a newer edit, call `recall` again and review the latest version before retrying.

## Privacy and access

Each authorized assistant can read, create, change, and delete **all memories in your account**. Only authorize trusted clients. Keep passwords, access tokens, and private keys out of memories. To revoke access, go to **设置 → 已授权应用 → 撤销授权**. Existing access tokens may remain valid until they expire.
