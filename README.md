# Memora

**Switch assistants without losing context.** Memora gives your AI assistants a shared memory library through the Model Context Protocol (MCP). Review, edit, or delete memories in a browser.

[Open Memora](https://memora-azure-omega.vercel.app/) · [中文指南](README.zh-CN.md) · [内网离线安装](LOCAL.md#离线安装)

## Choose a setup

| Goal | Start here | Storage |
| --- | --- | --- |
| Use one account across devices | [Hosted web app](docs/cloud.md) | Hosted PostgreSQL |
| Share memories between assistants on one computer | [Local install](docs/local.md) | Local SQLite |
| Run on an isolated network | [Build an offline bundle](docs/local.md#offline-installation) | Separate SQLite database per workstation |
| Run your own web service | [Deploy Next.js and Supabase (中文)](DEVELOPMENT.md) | Your Supabase project |

The offline edition serves one user per installation. For fully offline use, your assistant and model must also work inside your network.

## Try the hosted service

1. [Sign in](https://memora-azure-omega.vercel.app/) and create a memory named **Meeting notes**. Enter “Put action items first, with an owner and due date for each.”
2. Add an MCP server named `memora` in your assistant. Select **Streamable HTTP**, paste the URL below, and authorize with the same account through OAuth.

   ```text
   https://memora-azure-omega.vercel.app/mcp
   ```

3. Ask “Use Memora to look up Meeting notes. How should you format my next summary?” Edit the preference in your browser and ask another connected assistant to check the change.

Each authorized assistant can read, edit, and delete all memories in your account. Only connect clients you trust.

## Common tasks

- [Connect WorkBuddy or Codex locally](docs/local.md#connect-an-assistant) using STDIO and `memora-local`.
- [Configure a remote client](docs/cloud.md#tested-clients) with the Codex CLI or JSON.
- [Choose manual or automatic recall](docs/cloud.md#choose-when-to-use-memory) with assistant instructions.
- [Move memories between editions](docs/local.md#transfer-and-backup) using JSON. The libraries do not sync automatically.
