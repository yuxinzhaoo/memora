# Memora

**A shared memory library for your AI assistants.** Save a preference in one assistant, edit it on the web, and let another assistant use it through the Model Context Protocol (MCP).

[Open Memora](https://memora-azure-omega.vercel.app/) · [中文使用指南](README.zh-CN.md) · [Development & self-hosting](DEVELOPMENT.md)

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
