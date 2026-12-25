[← 返回首页](README.zh-CN.md) · [单机安装](LOCAL.md) · [记忆引擎 v2 设计](docs/memory-engine-v2.md)

# 开发和部署自己的 Yimo Web 服务

一套 Next.js 应用同时提供网页和 `/mcp`。Supabase 负责用户登录、OAuth 授权和 PostgreSQL 数据存储。部署后，助手连接你自己的站点地址加 `/mcp`。

## Web 本地开发

使用 Node.js 22，在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开 [开发预览](http://localhost:3000)。未配置 Supabase 时，开发环境使用内存数据，刷新后重置。需要持久保存到本机时请使用 [SQLite 版](LOCAL.md)。

`npm test` 使用 PGlite 模拟数据库角色及 `auth.uid()`，并测试 MCP HTTP 路由。`npm run build` 生成生产包。

## 连接 Supabase

1. 创建专用 Supabase 项目。在 SQL Editor 中执行 [初始化 SQL](supabase/migrations/001_memories.sql) 一次。不要与其他使用相同 authenticated audience 的应用共享此项目。上线前依次执行 [002](supabase/migrations/002_yimo_source.sql) 和 [003 空间隔离](supabase/migrations/003_agent_spaces.sql)，已执行的迁移跳过。升级前备份。003 生效后旧连接暂停访问，用户需在「连接助手」分配角色，并在编辑记忆时分配空间。
2. 复制 [环境变量模板](.env.local.example) 到 `.env.local`。填写项目 URL、Publishable Key 和实际站点根地址（无尾斜杠）。不要放入 service_role 或 secret key。改动后重启开发服务。
3. 在 Authentication 中启用 Email，配置 Site URL。允许登录回调到站点根路径及 /oauth/consent?authorization_id= 后接授权 ID 的路径，限制到自己的确切域名。登录使用一次性邮件链接，生产前配置 SMTP。
4. 启用 OAuth Server，Authorization Path 设置为 /oauth/consent，支持动态注册的客户端需要打开 Dynamic Client Registration。使用非对称 JWT 签名密钥。站点的 /.well-known/oauth-protected-resource/mcp 指向当前项目的 /auth/v1。MCP 要求含 client_id 的 Supabase OAuth access token，普通网页登录令牌不能调用此接口。
5. 在支持 HTTP OAuth 的客户端中添加站点地址加 /mcp。核对授权页面的客户端和回调地址后批准。在连接助手页复制手动或自动指令到客户端。调用时机由客户端控制。撤销授权后已签发的访问令牌可能在到期前继续有效。

## Vercel

本仓库的官方站点通过 GitHub 关联 Vercel。合并到 `main` 前先运行 `npm test` 和 `npm run build`。推送后在 Vercel Deployments 中核对提交号和生产部署状态。自行部署时请关联自己的仓库。

以本目录为项目根目录，选择 Next.js。设置上述三个环境变量，NEXT_PUBLIC_SITE_URL 使用实际 HTTPS 地址。配置 Supabase 登录和授权回调与该地址一致。云上不需要 SQLite、Python 或独立常驻进程。部署前排除 .env、data、.workbuddy、mcp.json 等本机文件。不要把生产项目连接到不可信预览分支。

上线验收需在两个独立浏览器会话中分别登录、授权、查询、写入、撤销，确认无法跨账号访问，测试邮件回调和客户端令牌刷新。当前未实现静态 API Key、密码登录或自动数据迁移。

## 管理员批量导入旧库

个人用户优先使用[网页 JSON 迁移](LOCAL.md#迁移与备份)。下面的 SQL 流程适用于管理员。

先备份 data/memory.db，在 Supabase Authentication 中核对接收人的用户 UUID。执行 python3 scripts/migrate.py 用户UUID，检查 data/import.sql 后用目标项目 SQL Editor 执行。脚本只读 SQLite，导入标题、内容和分类，时间和版本重新计算，重复执行相同 SQL 不覆盖已导入的记录。生成文件包含私人数据，请勿提交或分享。脚本拒绝覆盖已有文件。

## 代码结构

| 目录 | 职责 |
| --- | --- |
| `app/` | Next.js 路由、OAuth 与 HTTP 身份检查 |
| `apps/web/` | 两端共享的 Next.js 记忆库界面和本机 API 客户端 |
| `apps/cloud/` | 云端登录首页、配置和 Streamable HTTP 传输 |
| `apps/local/` | 本机 SQLite 接口、启动器和 STDIO 入口 |
| `packages/memory-core/` | 字段校验、查询参数、写入与版本控制接口 |
| `packages/mcp-server/` | 两种传输共用的四个工具定义 |
| `packages/storage/` | PostgreSQL / Supabase 和 SQLite 适配器 |
| `packages/ui/` | 两套界面共用的 JSON 迁移逻辑 |

在 Node.js 22.13+ 下运行 `npm test`。本地测试使用独立的临时 SQLite 文件。修改共享代码后运行 `npm run build:local` 并重连本地助手。

## 同一套 Next.js 的两种构建

- `npm run build` 默认构建 Cloud 到 `.next`，通过 Supabase 认证。云端无法使用本机数据库接口。
- `npm run build:local` 在构建时设置 `YIMO_MODE=local`，将 Next.js standalone 运行目录写入 `dist/web`，并生成独立的 `dist/yimo.cjs` 启动器。不要在 Vercel 设置本地模式。
- `node dist/yimo.cjs ui` 只监听 `127.0.0.1:8765`，运行时可通过 `YIMO_DB` 指定本机文件。省略 `ui` 即可运行 STDIO，不会启动网页。两端数据库独立。
- 切换部署模式需要重新构建。离线分发说明见 [Local](LOCAL.md#离线安装)。
