# Yimo

**Switch assistants without losing context.** Yimo gives your AI assistants a shared memory library through the Model Context Protocol (MCP). Review, edit, or delete memories in a browser.

[Open Yimo](https://yimo.dev/) · [中文指南](README.zh-CN.md) · [内网离线安装](LOCAL.md#离线安装)

Memora 致力于打通不同 AI Agent 之间的记忆孤岛，让你能够查看、管理和迁移自己的记忆。

Memora aims to connect memories across AI agents, so you can see,
manage, and carry your context wherever you go.

[中文](#中文) · [English](#english)

> 🚧 **项目处于早期规划阶段 / Early-stage project**
>
> 以下功能和技术方案是项目目标，尚不代表已经实现。
> Features and technical choices below are planned, not necessarily implemented.

1. [Sign in](https://yimo.dev/) and create a memory named **Meeting notes**. Enter “Put action items first, with an owner and due date for each.”
2. Add an MCP server named `yimo` in your assistant. Select **Streamable HTTP**, paste the URL below, and authorize with the same account through OAuth.

   ```text
   https://yimo.dev/mcp
   ```

3. Ask “Use Yimo to look up Meeting notes. How should you format my next summary?” Edit the preference in your browser and ask another connected assistant to check the change.

你的工作 Agent 知道项目进展，个人 Agent 却不知道今天该提醒你什么。换一个 AI 产品，又要重新解释自己的背景、习惯和正在做的事。

与此同时，越来越长的记忆文件里，可能混杂着过时、重复甚至错误的信息，而你很难知道 AI 到底记住了什么。

- [Connect WorkBuddy or Codex locally](docs/local.md#connect-an-assistant) using STDIO and `yimo-local`.
- [Configure a remote client](docs/cloud.md#tested-clients) with the Codex CLI or JSON.
- [Choose manual or automatic recall](docs/cloud.md#choose-when-to-use-memory) with assistant instructions.
- [Move memories between editions](docs/local.md#transfer-and-backup) using JSON. The libraries do not sync automatically.
