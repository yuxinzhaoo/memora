# 🧠 Memora

**一个属于你的跨平台个人 AI 记忆空间。**

**A personal AI memory space that belongs to you.**

Memora 致力于打通不同 AI Agent 之间的记忆孤岛，让你能够查看、管理和迁移自己的记忆。

Memora aims to connect memories across AI agents, so you can see,
manage, and carry your context wherever you go.

[中文](#中文) · [English](#english)

> 🚧 **项目处于早期规划阶段 / Early-stage project**
>
> 以下功能和技术方案是项目目标，尚不代表已经实现。
> Features and technical choices below are planned, not necessarily implemented.

---

## 中文

### 为什么是 Memora？

你的工作 Agent 知道项目进展，个人 Agent 却不知道今天该提醒你什么。换一个 AI 产品，又要重新解释自己的背景、习惯和正在做的事。

与此同时，越来越长的记忆文件里，可能混杂着过时、重复甚至错误的信息，而你很难知道 AI 到底记住了什么。

**Memora 希望改变这一点：记忆应该属于你，而不是某个 AI 平台。**

### 我们正在构建什么？

Memora 计划以一份结构化记忆为基础，提供两种互补的使用方式：

- **人侧：可视化记忆工坊**  
  查看、编辑和整理记忆，通过拖拽调整优先级，并决定哪些内容需要被遗忘。

- **AI 侧：Remote MCP 接口**  
  让支持 MCP 的 Agent 根据权限读取和写入相关记忆，而不必反复导入整段历史。

### 核心能力

- 🗂️ **结构化记忆**：按当前任务、长期偏好、具体经历和做事方法组织内容。
- 🔀 **工作与生活可控共享**：通过 `work`、`personal`、`shared` 作用域区分可见范围。
- 🎯 **按需召回**：优先提供精简且相关的记忆，需要时再展开来源和历史。
- 🖱️ **拖拽排序**：通过调整卡片顺序，影响记忆的召回优先级。
- 🧹 **用户掌控遗忘**：隐藏已遗忘内容，并通过墓碑机制降低旧数据回流的风险。
- ⚖️ **冲突由人决定**：当新旧信息矛盾时，交由用户确认，而不是静默覆盖。
- ☀️ **DailyBrief**：将授权共享的进展、待办和阻塞整理成精简摘要。
- 📦 **跨平台迁移**：为未来的记忆导入、清洗和导出提供统一契约。

### 设计原则

1. **用户掌控**：记忆应当可查看、可修改、可遗忘。
2. **原始记录优先**：保留精简来源；摘要和索引是可重建的派生视图。
3. **少而相关**：控制上下文预算，避免每次加载全部历史。
4. **权限明确**：不同 Agent 只应访问被授权的作用域。
5. **人来裁决**：重要冲突和迁移内容不应未经确认直接覆盖现有记忆。

### 计划中的技术方向

- PostgreSQL + `pgvector`
- Remote MCP Server
- 按 Agent 划分权限的访问凭据
- 可视化 Web 界面
- 结构化记忆契约及可插拔迁移适配器

> 技术栈和具体实现仍在讨论中，可能发生变化。

### 路线图

- [ ] **Phase 1：云端骨架与协议** — 数据结构、MCP 接口与权限隔离
- [ ] **Phase 2：可视化记忆工坊** — 看板、编辑、排序、遗忘与冲突提示
- [ ] **Phase 3：工作与个人同步** — DailyBrief 与可靠写入流程
- [ ] **Phase 4：开源发布与迁移** — 部署文档及记忆导入、导出适配器

### 参与讨论

Memora 还在早期设计阶段。欢迎分享你对跨 Agent 记忆、隐私控制和迁移体验的想法。

**你的记忆，应该由你掌控。**

---

## English

### Why Memora?

Your work agent knows your project status, but your personal agent
doesn't know what to remind you about. When you switch to a new AI
product, you often have to explain your background, preferences, and
ongoing work all over again.

Meanwhile, growing memory files can accumulate outdated, duplicate, or
incorrect information—and it's not always clear what an AI remembers.

**Memora aims to change that: your memories should belong to you, not
to a single AI platform.**

### What are we building?

Memora is planned around one structured memory store with two
complementary interfaces:

- **For people: a visual memory workspace**  
  Review, edit, and organize memories, adjust their priority by
  dragging cards, and decide what should be forgotten.

- **For agents: a Remote MCP interface**  
  Let MCP-compatible agents read and write relevant memories within
  their granted permissions, without repeatedly importing entire histories.

### Core capabilities

- 🗂️ **Structured memories:** Organize active tasks, lasting
  preferences, experiences, and ways of working.
- 🔀 **Controlled sharing:** Use `work`, `personal`, and `shared`
  scopes to define visibility.
- 🎯 **On-demand retrieval:** Return concise, relevant context first,
  with sources and history available when needed.
- 🖱️ **Drag-to-prioritize:** Adjust retrieval priority by reordering
  memory cards.
- 🧹 **User-controlled forgetting:** Hide forgotten content and use
  tombstones to reduce the risk of old data returning.
- ⚖️ **Human-reviewed conflicts:** Ask the user to resolve
  contradictions instead of silently overwriting memories.
- ☀️ **DailyBrief:** Summarize authorized shared progress, tasks,
  and blockers.
- 📦 **Cross-platform migration:** Provide a common contract for
  future memory import, cleanup, and export.

### Design principles

1. **User control:** Memories should be visible, editable, and forgettable.
2. **Source-first:** Preserve concise source records; summaries and
   indexes are rebuildable views.
3. **Less, but relevant:** Respect context budgets instead of loading
   the entire history every time.
4. **Clear permissions:** Each agent should access only its
   authorized scopes.
5. **Human decisions:** Important conflicts and migrated memories
   should not silently overwrite existing records.

### Planned technical direction

- PostgreSQL + `pgvector`
- Remote MCP server
- Agent-scoped access credentials
- Visual web interface
- A structured memory contract and pluggable migration adapters

> The stack and implementation are still under discussion and may change.

### Roadmap

- [ ] **Phase 1: Cloud foundation and protocol** — data model, MCP
  interface, and access isolation
- [ ] **Phase 2: Visual memory workspace** — board, editing, ordering,
  forgetting, and conflict indicators
- [ ] **Phase 3: Work–personal sync** — DailyBrief and reliable writes
- [ ] **Phase 4: Open-source release and migration** — deployment
  documentation and import/export adapters

### Join the conversation

Memora is in its early design stage. We'd love to hear your ideas
about cross-agent memory, privacy controls, and migration.

**Your memory should be yours to control.**
