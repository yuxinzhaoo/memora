# Memora

**换个 AI 助手，也记得你。** 让多个助手通过 MCP 共用一份记忆库，随时在网页上查看、修改或删除记忆。

[打开 Memora](https://memora-azure-omega.vercel.app/) · [English](README.md)

## 选择使用方式

| 我想做什么 | 从这里开始 | 记忆存在哪里 |
| --- | --- | --- |
| 在多台设备上使用同一个账号 | [云端登录与助手授权](docs/cloud.zh-CN.md) | 云端 PostgreSQL |
| 让一台电脑上的多个助手共享记忆 | [本机安装](LOCAL.md#本地安装) | 本机 SQLite |
| 在不能访问外网的电脑上使用 | [制作离线包并安装](LOCAL.md#离线安装) | 每台电脑独立的 SQLite |
| 为自己的用户运营 Web 服务 | [部署 Next.js 与 Supabase](DEVELOPMENT.md) | 自己管理的 Supabase 项目 |

离线版供单人使用。团队可以分发同一份安装包，每人独立建库。完全离线使用还需要能在内网运行的助手和模型。

## 第一次使用云端版

1. [登录 Memora](https://memora-azure-omega.vercel.app/)，新建一条记忆，标题填「会议纪要」，内容填「先列行动项，注明负责人和截止日期」。
2. 在助手里添加名为 `memora` 的 MCP 服务，选择 **Streamable HTTP**，填入下方地址。保存后用同一个 Memora 账号完成 OAuth 授权。

   ```text
   https://memora-azure-omega.vercel.app/mcp
   ```

3. 在新对话里问「请用 Memora 查询会议纪要，我希望怎么写？」。修改网页里的偏好，再让另一个已授权的助手查询，检查它能否读到更新。

每个获授权的助手都能读写和删除该账号的全部记忆。只授权可信客户端。

## 常用操作

- [连接本机 WorkBuddy 或 Codex](LOCAL.md#连接助手) · 本地版选择 STDIO，服务名为 `memora-local`。
- [配置云端客户端](docs/cloud.zh-CN.md#客户端实测) · 包含 Codex 命令行和 JSON 示例。
- [选择手动或自动记忆](docs/cloud.zh-CN.md#选择调用方式) · 控制助手何时查询和保存。
- [在云端与本机之间迁移记忆](LOCAL.md#迁移与备份) · 通过 JSON 导入导出，两端不会自动同步。
