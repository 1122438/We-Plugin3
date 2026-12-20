# Changelog

## 1.0.0（2026-12-20）

首个独立版本：把 `dsh-session-purge` 0.5.11 与 `dsh-session-purge-batch` 0.2.0
合并为 `dsh-session-recycle-bin`（会话回收站），适配 DSH **0.3.0-rc.4**。

### 合并与命名

- 插件改名：中文「会话回收站」/ 英文 **Session Recycle Bin**，包名 `dsh-session-recycle-bin`，
  patch 行 id `session-recycle-bin`。
- Host 半边 = 上游 `lib/index.js`（改名 + 0.3.0 适配 + 新增 `/session-purge/ping`）。
- 浏览器半边改为一个生成物 `client.js`：`src/bin-client.js`（上游 `client/client.js`）+
  `src/batch-client.js`（批量层），由 `scripts/build-client.mjs` 合并。
- 沿用 `<DSH_HOME>/session-purge/` 数据目录与 `/session-purge/*` 路由，旧回收站条目照常可复原。
- 去掉上游的「去 npm 查 dsh-session-purge 最新版」检查（fork 里会把别的包当新版）。

### 适配 DSH 0.3.0-rc.4

- 6 处 `webServer.register` 显式写 `auth: 'required'`。
- 包根目录化后 `version` 改读 `./package.json`。
- `engines.dsh` 改为 `^0.3.0-rc.4`。
- 核对 0.3.0-rc.4 契约：`ctx.sessions` 的 `store` / `detachEntered` / `flush`、
  `ctx.agents` 的 `store` / `detachEntered`、`ctx.layout.selectPanel`、三个 additive 槽
  （`sidebar.session.row.leading` / `sidebar.footer.action` / `shell.overlay`）均仍在。

### 性能

- 进入批量模式改探 `GET /session-purge/ping`（常量响应、不读盘），不再调 `/state`
  （原 `diskSessionReport` 会逐会话 stat 一遍）；归档集合改读 `useWorkspaces.archivedSessionIds`。
- 拖选按「线段 ∩ 行矩形」判定并一次 `setMany` 批量上色；行矩形懒采集（纯点击不触发布局）。
- 合并后只装一个包（少两份互相独立的 MutationObserver 脚本）。

### 修复

- 批量条「打开回收站」在入口位置 = 菜单时点不到任何东西 → 退回 `layout.selectPanel`。
- 拖选起点（pointerdown）之后紧跟着的 click 会把刚选中的行切回去 → `clickGuard`。
- 拖选漏行（按点采样会漏、横向漂移会断）→ 按线段与行矩形判定。
- 批量执行：单条 15s 超时、进行中可「停止」/`Esc`、`batchRunning` 在 `finally` 复位。
- `mode:'already'` 不再算成「已移入」。
- 回收站条目标题改用持久标题（`row.title`），不再把目录名/uuid 写进去。
- 删掉不存在的 `row.removed` 检查与死字段 `totalBytes`。
