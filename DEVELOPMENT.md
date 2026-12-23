# Memora V2

Next.js App Router + TypeScript + Supabase Auth / Postgres + MCP Streamable HTTP。一个 Vercel 项目同时提供网页和 /mcp。V1 代码、配置和 SQLite 文件仍在原位置，使用说明见 README-v1.md。两套数据互不连通，V2 不会自动认领旧库记录。

## 本地

使用 Node 22，执行 npm ci 和 npm run dev，访问 http://localhost:3000 。未配置 Supabase 时开发环境提供内存预览，刷新即重置，不连接任何账号。生产环境不会显示示例。npm test 使用本地 PGlite 模拟 auth.uid() 和数据库角色，并测试 MCP HTTP 路由。npm run build 生成生产包。

## 连接 Supabase

1. 创建专用 Supabase 项目。在 SQL Editor 中执行 supabase/migrations/001_memories.sql 一次。不要与其他使用相同 authenticated audience 的应用共享此项目。项目中获准访问的 OAuth 客户端可通过数据库 API 操作用户自己的所有记忆。
2. 复制 .env.local.example 到 .env.local。填写项目 URL、Publishable Key 和实际站点根地址（无尾斜杠）。不要放入 service_role 或 secret key。改动后重启开发服务。
3. 在 Authentication 中启用 Email，配置 Site URL。允许登录回调到站点根路径及 /oauth/consent?authorization_id= 后接授权 ID 的路径，限制到自己的确切域名。登录使用一次性邮件链接，生产前配置 SMTP。
4. 启用 OAuth Server，Authorization Path 设置为 /oauth/consent，支持动态注册的客户端需要打开 Dynamic Client Registration。使用非对称 JWT 签名密钥。站点的 /.well-known/oauth-protected-resource/mcp 指向当前项目的 /auth/v1。MCP 要求含 client_id 的 Supabase OAuth access token，普通网页登录令牌不能调用此接口。
5. 在支持 HTTP OAuth 的客户端中添加站点地址加 /mcp。核对授权页面的客户端和回调地址后批准。在连接助手页复制手动或自动指令到客户端。调用时机由客户端控制。撤销授权后已签发的访问令牌可能在到期前继续有效。

## Vercel

以本目录为项目根目录，选择 Next.js。设置上述三个环境变量，NEXT_PUBLIC_SITE_URL 使用实际 HTTPS 地址。配置 Supabase 登录和授权回调与该地址一致。云上不需要 SQLite、Python 或独立常驻进程。部署前排除 .env、data、.workbuddy、mcp.json 等本机文件。不要把生产项目连接到不可信预览分支。

上线验收需在两个独立浏览器会话中分别登录、授权、查询、写入、撤销，确认无法跨账号访问，测试邮件回调和客户端令牌刷新。当前未实现静态 API Key、密码登录或自动数据迁移。

## 旧库导入（可选）

先备份 data/memory.db，在 Supabase Authentication 中核对接收人的用户 UUID。执行 python3 scripts/migrate.py 用户UUID，检查 data/import.sql 后用目标项目 SQL Editor 执行。脚本只读 SQLite，导入标题、内容和分类，时间和版本重新计算，重复执行相同 SQL 不覆盖已导入的记录。生成文件包含私人数据，请勿提交或分享。脚本拒绝覆盖已有文件。
