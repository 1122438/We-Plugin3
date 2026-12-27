# Changelog

## 1.0.4（2026-12-27）

修：DSH 升级到 **0.4.0-rc.1** 后插件整个失效（面板、批量入口都消失）。

- 根因：`engines.dsh` 写死 `^0.3.0-rc.4`，0.4.0-rc.1 不满足 → DSH 以
  `incompatible-version` 跳过这个 bundle。这是版本声明过期，不是代码被 0.4 打坏。
- `engines.dsh` 改为 `>=0.3.0-rc.4 <0.5.0-0`（0.3.0-rc.4 起、0.5.0 之前）。
- 对照 0.4 的升级向导与 0.4.0-rc.1 的包核过所用接口：`sidebar.session.row.leading`
  槽位还在；`sessions.store` / `detachEntered`、`agents.store` / `detachEntered` /
  `enter`、`sessionPersistence.stat(id)` / `locate()` / `list()`、
  `useWorkspaces` 的 `items` / `archivedSessionIds`、`workspaceRegistry` 的
  `resolveByPath` / `attachSession` / `archiveSession` / `unarchiveSession` 都还在
  （`sessionKnown` / `readSessionHeader` 虽不在公开方法表里，运行时仍在）。
- 顺手修一处只影响日志的 0.4 差异：`Workspace.path` 已移除，复原后仍「未归组」的
  警告改用 `environments.mainDirectory(defaultEnvironmentId)` 取目录
  （旧版回退到 `workspace.path`）。
- 实机（0.4.0-rc.1）：bundle 放行并加载；侧栏「添加工作区」旁仍出现「回收站」按钮；
  「批量选择会话」可进入，勾选框、批量条（共 12 个可勾选）与 Host `/ping` 正常。

## 1.0.3（2026-12-25）

修：热重载后侧栏「工作区」标题旁出现**两个垃圾桶**，右边那个点了没反应。

- 根因：一次模块重载（HMR / 插件重载）可能留下旧模块实例注入的
  `[data-sd-trash-slot]` 容器——旧实例的 cleanup 没跑到，挂在它上面的 React root 已经死了。
  上游只为 panel root / dialog root 做了重复清理（`ensureTrashPanelRoot` 等），图标容器没做。
- 现在 `installSidebarTrashEntry` 的 `sweep()` 在插入新图标之前，先移除所有残留的
  `[data-sd-trash-slot]` 容器，再插入自己的那个。

## 1.0.2（2026-12-25）

回收站本体（上游回收站 Host 与 UI）的小型性能整理，无行为变化。宿主 0.3.0-rc.5 上使用正常。

- Host：`trashSummary(ctx, entries?)` 可复用已读列表 → `GET /session-purge/trash` 不再把同一份列表扫两遍
  （一次 entries、一次 summary）。
- 客户端：`refreshBin()` / `refreshSettings()` 重新拉取时 phase 没变就不再 set store（少一次无意义重渲染）。
- 回收站列表行改为 `React.memo`（只比较 entry / variant / busy / rowError）：confirm、notice、visible、
  其它行的 busy 变化不再重建全部可见行。
- 测试：host 增加 trashSummary 复用断言；merge 的假 React 桩加 memo。

## 1.0.1（2026-12-21）

宿主仍是 DSH 0.3.0-rc.4（app.asar 未变）。这一版把**基础半边**（上游回收站的 Host 与 UI）
也纳入 bug 检查与性能优化。

### 实机复核

- 0.3.0-rc.4 的会话右键菜单里仍出现「移入回收站」（菜单新增了「标为未读」，上游的序列识别容忍它）。
- 侧栏垃圾桶图标、底部「批量」开关仍在；重新装载 Host 后 UI 正常。
- 上游仓库 main（=0.5.11）的 141 条测试跑在「我们的 Host + bin-client」上：140 通过；
  唯一失败的是 1.0.0 有意禁掉的 npm 更新检查用例。

### 性能（基础半边）

- `locateSessionDirectory` 改用 0.3.0 的 `sessionPersistence.stat(id)`（单会话快照），
  不再 `list()` 全量列举；没有 stat 的旧 persistence 回退 list。每次移入回收站少一次全库列举。
- `listTrashEntries` 并发读元数据（`Promise.all`）；批量 N 条时的 N×N 次串行 readFile 变并发批。
  排序、坏文件隔离、点文件忽略不变。
- 客户端 `markSettingsNavIcon` 的 150ms 观察者回调加早退：没有 `[role="dialog"]` 时不再
  做跨文档的 querySelectorAll。

### 修复

- 上述观察者早退加了 `typeof document.querySelector === "function"` 守卫
  （上游的假 DOM 测试只 mock 了 querySelectorAll）。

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
