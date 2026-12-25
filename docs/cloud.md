[← Yimo](../README.md) · [中文](cloud.zh-CN.md)

# Connect to Yimo Cloud

## Try it on the web

1. [Sign in](https://yimo.dev/) with Google, GitHub, or an email link.
2. Open **记忆库** (Library) and select **新建记忆** (New memory). Give the entry a title, category, and content.
3. Try the title **Meeting notes**, category **Work**, and content **Put action items first, with an owner and due date for each.**
4. Search for `Meeting notes` or filter by category. Select the card to edit or delete it.

## Connect an assistant

Use a client that supports **Streamable HTTP** and **OAuth**. Add a remote MCP server named `yimo` with this URL:

```text
https://yimo.dev/mcp
```

Leave bearer tokens and custom headers blank. Save the connection, select **Sign in** if prompted, and authorize with the same Yimo account you used on the web. Repeat for each assistant.

Choose Personal or Work on consent, or assign an existing client under **连接助手**. Edit the test memory to select the same space. Unassigned records are visible only in the web library.

## Verify shared memory

Ask your assistant:

> Use Yimo to look up “Meeting notes”. How should you format my next meeting summary?

Change the preference on the web. In a fresh conversation with another connected assistant, ask the same question. It should retrieve the updated instructions.

## Tested clients

| Client | Test result |
| --- | --- |
| Codex | OAuth sign-in, saving a memory, and reading it back succeeded. |
| Muse | Connected successfully in user testing. |

WorkBuddy users can [connect locally](local.md#connect-an-assistant) or try the JSON configuration below. One test timed out before authorization. If this happens, check whether the app can reach the MCP URL from its own network environment.

### Codex CLI

```sh
codex mcp add yimo --url https://yimo.dev/mcp
```

If the browser does not open, run `codex mcp login yimo`.

### JSON configuration

For clients that accept `mcpServers` and `streamableHttp`, merge the entry into your existing server list. Some clients use a different transport field.

```json
{
  "mcpServers": {
    "yimo": {
      "type": "streamableHttp",
      "url": "https://yimo.dev/mcp"
    }
  }
}
```

## Choose when to use memory

Open **连接助手** (Connect), select a mode, and copy the generated instructions into your assistant’s system prompt.

- **Manual** — Ask explicitly, for example “Use Yimo to remember that I prefer dates in YYYY-MM-DD format.”
- **Automatic** — Ask the assistant to look up relevant context before each task and save durable changes afterward. Your client controls when tools run. These instructions do not restrict permissions.

| Tool | What it does |
| --- | --- |
| `recall` | Search titles, content, and categories by substring. An empty query lists recent entries. |
| `remember` | Create a memory with a title, content, and optional category. |
| `update_memory` | Replace an entry using its current ID and version. |
| `forget` | Delete an entry using its current ID and version. |

If a write conflicts with a newer edit, call `recall` again and review the latest version before retrying.

## Privacy and access

Each authorized assistant can read, create, change, and delete **memories in its assigned space**. Only authorize trusted clients. Keep passwords, access tokens, and private keys out of memories. To revoke access, go to **连接助手 → 撤销授权**. Existing access tokens may remain valid until they expire.
