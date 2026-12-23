# Memora

让多个 AI 助手共享你的长期记忆。你可以在一个助手里保存偏好，在网页上修改，再让另一个助手读取最新内容。

[打开 Memora](https://memora-azure-omega.vercel.app/) · [English](README.md) · [本地开发与部署](DEVELOPMENT.md)

[部署方案对比](LOCAL.md) · [内网离线安装](LOCAL.md#离线安装) · [连接 WorkBuddy / Codex](LOCAL.md#连接-workbuddycodex-等本机助手) · [记忆迁移与备份](LOCAL.md#迁移与备份)

## 本地版 Memora Local

1. 下载或克隆仓库，准备好带 venv 和 pip 的 Python 3.12–3.14。macOS 双击 `memora-local.command`，或在 macOS / Linux 终端中运行 `sh memora-local.command`。首次启动需要联网安装依赖。
2. 打开 http://127.0.0.1:8765 ，展开「连接本机助手」，复制配置。把 `memora-local` 合并到助手的 `mcpServers`，选择 STDIO，保存并重连。
3. 试着说「使用 memora-local 记住我喜欢简洁的回答」，然后在本地网页核对。关闭终端会停止网页服务，助手仍可独立启动 MCP 进程。

本地版供单人使用，免登录，默认使用项目中的 `data/memory.db` 明文存储，与云端账号独立。也可在启动前设置环境变量 `MEMORA_DB` 指向自选的绝对路径。备份请放在仓库外。只连接可信助手，云端模型可能收到助手读取的记忆。

## 在网页上管理记忆

1. 用 Google、GitHub 或邮箱链接登录。
2. 进入「记忆库」，点击「新建记忆」。例如，标题填「会议纪要」，分类填「工作」，内容填「先列出行动项，每项注明负责人和截止日期」。
3. 保存后，搜索「会议纪要」或选择「工作」分类。点击记忆卡片即可编辑或删除。

## 连接 AI 助手

在支持 Streamable HTTP 和 OAuth 的客户端中添加远程 MCP 服务，名称填 `memora`，地址填：

```text
https://memora-azure-omega.vercel.app/mcp
```

Bearer Token 和 Headers 留空。保存后按提示打开浏览器，使用与网页端相同的 Memora 账号授权。每个助手都需要单独授权。

### 客户端实测

| 客户端 | 测试结果 |
| --- | --- |
| Codex | 已通过 OAuth 授权，成功写入并读回记忆 |
| Muse | 用户实测连接成功 |

WorkBuddy 可以尝试下方的 JSON 配置。一次测试在授权前遇到连接超时。如遇同样情况，请先检查 WorkBuddy 所在网络能否访问 MCP 地址。

**Codex 命令行**

```sh
codex mcp add memora --url https://memora-azure-omega.vercel.app/mcp
```

如果浏览器没有自动打开，运行 `codex mcp login memora`。

**支持 JSON 的客户端**

如果客户端使用以下格式，将 `memora` 条目合并到已有的 `mcpServers` 中。不同客户端的传输类型字段可能有所不同。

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

### 验证跨助手共享

在助手里输入：

> 请用 Memora 查询「会议纪要」，告诉我下次应该怎样整理会议记录。

在网页上修改这条记忆，再打开另一个已授权助手的新对话，重复提问，核对它能否读到最新内容。

### 选择调用方式

打开网页的「连接助手」，选择模式，把生成的指令复制到助手的系统提示词中。

- **手动** — 由你主动发起。例如「请用 Memora 记住，我习惯用 YYYY-MM-DD 格式显示日期」。
- **自动** — 指示助手每轮先查询相关记忆，结束时按需更新长期偏好和项目决策。实际调用由客户端执行，模式选择仅影响提示词。

| MCP 工具 | 用途 |
| --- | --- |
| `recall` | 按标题、内容和分类做子串搜索，留空返回最近的记忆 |
| `remember` | 新建记忆，填写标题、内容和可选的分类 |
| `update_memory` | 使用当前 ID 和版本号更新记忆 |
| `forget` | 使用当前 ID 和版本号删除记忆 |

遇到版本冲突时，先用 `recall` 重新读取，核对最新内容后再操作。

## 隐私与授权

每个获授权的助手都能读取、新建、修改和删除**当前账号的全部记忆**。只授权你信任的客户端，避免把密码、访问令牌或私钥写进记忆。在「设置 → 已授权应用」中可以撤销授权。已签发的访问令牌可能在到期前仍然有效。
