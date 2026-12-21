# 技术报告 — 会话回收站 `dsh-session-recycle-bin` 1.0.0

- 日期：2026-12-20
- 仓库：`D:\Git Hub\We Plugin3`（本地，`main`）
- 插件包：`dsh-session-recycle-bin`（显示名「会话回收站」/ Session Recycle Bin）
- 运行宿主：DeepSeek Harness（DSH）桌面版 **0.3.0-rc.4**，Node 24.22.3

---

## 0. 一页结论

「会话回收站」把两个各自维护的插件合成了一个自包含的插件：

| 来源 | 版本 | 角色 |
| --- | --- | --- |
| [`dsh-session-purge`](https://github.com/verdana/dsh-session-purge)（Verdana Mu，MIT） | 0.5.11 | **基线**：会话「移入回收站 → 复原 / 永久删除 / 按保留期清扫」的 Host 与回收站 UI |
| `dsh-session-purge-batch`（本仓库之前的工作） | 0.2.0 | 批量层：行首勾选、拖选、按分组（工作区）全选、批量条 |

在这个基线上我们做了三件事：**① 合并与改名**（一个包，不再依赖上游更新）；
**② 适配 DSH 0.3.0-rc.4**；**③ 新的批量选择能力 + 一批 bug 修复与性能优化**。
回收站的**存储格式、数据目录、路由路径都沿用了上游**，旧回收站条目装上新包后照常可复原。

已做的验证：`npm run verify` 全绿（4 组测试、约 156 条断言）；
在运行中的 DSH 0.3.0-rc.4 里确认插件两个半边都挂载，并在真实窗口里操作过
批量模式（进入 → 分组选中 → 退出）。**未做**会动真实会话数据的删除/复原端到端点击。

---

## 1. 基于 `dsh-session-purge` 的改动声明

> 本包的 Host 半边与回收站 UI 半边 fork 自 **dsh-session-purge 0.5.11**
> （MIT，Copyright (c) 2026 Verdana Mu，原文见 `dsh-session-recycle-bin/LICENSE.upstream`）。
> 上游的版权与许可完整保留，包内 `LICENSE.upstream` 是上游原文，`LICENSE` 是本仓库的 MIT。
> 批量层与全部 0.3.0 适配由本仓库维护。

### 1.1 明确属于上游的（没有重写，逐字沿用）

- 回收站的数据模型与全部核心逻辑：`trashSession` / `restoreSession` / `purgeSession` /
  `purgeEntry` / `emptyTrash` / `sweepTrash` / `recoverTrash` / `runBootMaintenance`、
  驻留会话的释放闸门（`gateAndRelease` → `tearDownResident`）、路径安全校验、
  `listTrashEntries` / `normalizeEntry` / `settings` 校验与原子写入、定时清理调度器等。
- 路由路径与语义：`/session-purge/{state,trash,restore,purge,empty,sweep,settings,delete,undo}`。
- 磁盘布局：`<DSH_HOME>/session-purge/trash/<trashId>/` + 同名 `.json` 元数据、`.state.json`、
  `settings.json` —— **为了在切换包后旧条目仍然可读、可复原，刻意不变**。
- 浏览器端的回收站弹窗/整页、设置页、行菜单/侧栏图标的 DOM 注入、确认框、toast 等 UI。
- 版本 `0.5.11` 中已有的 0.2.x→0.3.0-rc.1 兼容结论（见其 CHANGELOG）。

### 1.2 我们改的（对上游文件的最小改动，可用 diff 核对）

对上游 `lib/index.js`（2248 行，现为包根的 `index.js`，2277 行）的改动约 **37 行**：

| 改动 | 原因 |
| --- | --- |
| `name` → `'session-recycle-bin'`；`PLUGIN_ID` → `'dsh-session-recycle-bin'` | 独立包的身份。`PLUGIN_ID` 只写进新条目的 `trashedBy`，读旧条目不校验它。 |
| 版本号改读 `./package.json`（原 `../package.json`） | 文件从 `lib/index.js` 挪到包根 `index.js` 后原相对路径会读空。 |
| 5 处原有 `webServer.register` 全部补 `auth: 'required'` | 0.3.0 起该字段默认即 `required`；显式声明，不吃默认值（见 §3）。 |
| 新增 `GET /session-purge/ping` → `{ ok: true, version }`，同样 `auth: 'required'` + 同源检查 | 给批量层一个**不读盘**的存活探针，替代会扫全盘的 `/state`（见 §5）。 |
| 文件头注释加 fork 说明 | 署名与来源。 |

对上游 `client/client.js`（3419 行，现为 `src/bin-client.js`，3420 行）的改动约 **15 行**：

| 改动 | 原因 |
| --- | --- |
| 模块 id、样式 tag 的 `tagId` / `data-plugin` 三位改名 | 不覆盖/不撞上游同名 style 节点。 |
| **禁用**「去 npm registry 查 `dsh-session-purge/latest` 比版本」的更新检查 | fork 继续查上游会把**另一个包的版本**当成「本插件有新版本」。功能上本 fork 不再自报更新。 |
| —（其余逻辑未动） | |

**没有做的事**：没有改上游的删除/复原/清扫语义，没有改存储格式，没有改上游的路由路径，
也没有把上游代码「重写一遍」。

### 1.3 新增的代码（上游没有的）

- `src/batch-client.js`（1584 行）：批量层（下面 §4）。
- `scripts/build-client.mjs`（93 行）+ 生成物 `client.js`（5005 行）：
  把两个 `window.__ModuleLoader__.load({ id, factory })` 源文件合成一个浏览器包。
- `test/*.mjs`（690 行，4 个文件）：helpers / render / merge / host。
- `locale/{zh,en}.json`、`icon.svg`、`docs/compat-0.3.0-rc.4.md`、README、CHANGELOG。

---

## 2. 包结构与运行模型

```
We Plugin3/
├─ TECHNICAL-REPORT.md          本文件
├─ README.md / LICENSE / package.json（根，私有 workspace 脚本）
└─ dsh-session-recycle-bin/
   ├─ package.json              dsh.id / displayName / bundle.patch / client.platform / engines
   ├─ index.js                  Host：上游 lib/index.js + §1.2 改动
   ├─ client.js                 【生成物】浏览器包，勿手改
   ├─ src/bin-client.js         回收站 UI（上游 client/client.js + 改名/去更新检查）
   ├─ src/batch-client.js       批量层（本仓库）
   ├─ scripts/build-client.mjs  由两个 src 生成 client.js（node: 内建即可，无依赖）
   ├─ cordis.patch.yml          只 insert 一行：id session-recycle-bin → name dsh-session-recycle-bin
   ├─ locale/{zh,en}.json       插件详情页 meta.title / meta.description
   ├─ icon.svg
   └─ test/{helpers,render,merge,host}.test.mjs
```

- **Host**（`index.js`）：ESM，只依赖 `node:` 内建。`apply(ctx)` 通过 `ctx.inject(['sessionPersistence'])`
  接启动维护（重启队列 → 修复中断的搬运 → 可选清扫），通过 `ctx.inject(['webServer'])` 注册 10 条路由。
- **浏览器**（`client.js`）：一个 `__ModuleLoader__.load({ id: 'dsh-session-recycle-bin', factory })`。
  `factory(require)` 内依次调用两个源工厂得到 `__bin` 与 `__batch`（两个 `exports` 对象），
  **合并它们的 `inject`（去重）**，`apply(ctx)` 依次调用两个半边的 `apply`。
  这样两个原本独立的浏览器插件变成**同一个包、同一次装载**。
- **改名不改路径**：路由仍是 `/session-purge/*`，数据仍是 `<DSH_HOME>/session-purge/`。
  这是有意的：路由/数据是「对外契约」，包名是「身份」。

### 2.1 路由（10 条，全部 `auth: 'required'` + 同源检查）

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/session-purge/ping` | **新增**。存活探针，常量响应，不读盘 |
| GET | `/session-purge/state` | 磁盘真值：会话清单、归档、大小、驻留、回收站摘要 |
| GET/POST | `/session-purge/trash` | 列回收站条目 / 把一条会话移入回收站（软删） |
| POST | `/session-purge/restore` | 把条目原样移回原目录，并尝试接回工作区 |
| POST | `/session-purge/purge` | 永久删除一条 |
| POST | `/session-purge/empty` | 永久清空（需 `confirm:true`） |
| POST | `/session-purge/sweep` | 立即按保留期清扫 |
| GET/POST | `/session-purge/settings` | 读 / 校验后写入插件设置 |
| POST | `/session-purge/delete` | `/trash` 的弃用别名（仍保留，防旧页面硬删） |
| POST | `/session-purge/undo` | 把会话从「重启后移入」队列里撤下 |

### 2.2 浏览器端占用的槽位（全部 additive，`replaceRisk: none`）

| 槽 | occupant id | 由哪半边注册 | 用途 |
| --- | --- | --- | --- |
| `sidebar.session.row.leading` | `session-purge-batch-check` | batch | 行首 16px 格子的勾选框 |
| `sidebar.footer.action` | `session-purge-batch-toggle` | batch | 侧栏底部「批量」开关 |
| `shell.overlay` | `session-purge-batch-bar` | batch | 批量条（选择/确认/进度/结果） |
| `settings.section` | `session-purge`（order 50） | bin | 「设置 → 回收站」页 |
| `sidebar.panellist` + `main` | `session-purge-trash`（仅当入口位置=菜单） | bin | 菜单形态的回收站入口与整页 |

> 上游的「行菜单 → 移入回收站」与默认的「工作区标题旁垃圾桶图标」**不是槽位**，是 DOM 注入
> （见 §3.3 的兼容性说明）——这部分是上游既有实现，本包未重写。

---

## 3. DSH 0.3.0-rc.4 适配

### 3.1 路径与声明

- `engines.dsh`: `^0.3.0-rc.4`（用运行版本做下界，按 DSH 0.3.0 自带 semver 的 includePrerelease 语义）。
- `version` 读 `./package.json`（见 §1.2）。
- `package.json` 的 `dsh` 字段：`id: session-recycle-bin`、`displayName: 会话回收站`、
  `bundle.patch: ./cordis.patch.yml`、`client.platform: web`、
  `client.inject: ["@deepseek-ai/dsh-client-locale"]`；
  `exports` 增补 `./locale/*.json`、`./icon`。

### 3.2 对照 DSH 0.3.0-rc.4 的实际接口逐条核过

从 0.2.2-rc.5 升到 0.3.0-rc.4 的全部升级向导都读过（安装目录 `docs/upgrade-guide`：
v0.2.2-rc.5、v0.2.3-alpha.1/.2/.3/.4、v0.3.0-alpha.1、v0.3.0-rc.1、v0.3.0-rc.2；rc.3/rc.4
没有随包向导，改读 GitHub release note——rc.4 只有 Bash 参数兼容、rc.3 只有 CUA 相关）。
与本包有关、已对照 `D:/DSH/resources/app/dsh/node_modules/@deepseek-ai/*` 源码确认还在的接口：

| 接口/契约 | 0.3.0-rc.4 的状态 | 证据 |
| --- | --- | --- |
| `ctx.sessions`（`SessionStore`，service 名 `sessions`）的 `store` / `detachEntered` / `flush` | 仍在 | `dsh-session-store/lib/index.js`（`super(ctx, "sessions")`；`detachEntered(entry)`） |
| `ctx.agents`（`AgentRegistry`）的 `store` / `detachEntered` / `get` | 仍在 | `dsh-agent/lib/index.js` |
| `agent.status` / `agent.phase.kind` | 仍在 | `dsh-agent-loop/lib/index.js` |
| `ctx.get('dshHomePath')` / `ctx.get('workspaceRegistry')` / `ctx.get('jobs')` | 仍在 | 服务目录 |
| `webServer.register({ kind, path, handler, auth })`，`auth` 默认 `required` | 可用，6 处都显式写 `auth:'required'` | `dsh-host-webserver/src/index.ts` |
| 客户端 `ctx.get('layout').selectPanel(id)`、`ctx.sessions`、`ctx.get('slots')` | 仍在 | 0.3.0 客户端 bundle / 实机 |
| 槽位 `sidebar.session.row.leading`（owner `{sessionId}`）、`sidebar.footer.action`、`shell.overlay`、`settings.section`、`sidebar.panellist`、`main` | 全部仍在，实机 occupant active | `cordis_inspect` Slots |
| 0.3.0 的会话行首格规则（只有主状态 idle 才把格子让给插件；归档行留空） | 与 0.2.x 相同 | 槽位目录原文 |
| `div[role=menu]` / `button[role=menuitem]` 与中文/英文的「重命名 · 分叉会话 · 归档会话」文案 | 仍成立 | `dsh-client-ui-workspace` 0.3.0-rc.4 的文案与 `ui-primitives` 的 Menu.tsx |

不适用（本插件没用的）：`agents` 创建工厂 / 声明式 agents 配置（v0.2.3-alpha.4 的重构）、
`sessionActivities` 改名、React 19 运行时（只用 `createElement` 与 `useState/useEffect`）、
新增的 `useTheme`/`useDocumentPortal` 等标准 props（不手工构造 slot props）。

### 3.3 已知的上游脆弱面（未重写，仅记录）

上游的「行菜单 → 移入回收站」与默认「图标形态」侧栏入口靠 **DOM 注入**：
找 `div[role="menu"]`、`button[role="menuitem"]`，用**本地化文案** `["重命名","分叉会话",["归档会话","取消归档"]]`
来认位置；图标入口则靠 `button[aria-label]` 找「添加工作区」锚点，并挂一个 200ms 防抖的
`MutationObserver`。0.3.0-rc.4 上这些锚点与文案都还成立（已核对），但语言一变、或宿主改了
菜单文案/DOM，就可能静默失效。规避办法：设置里把「入口位置」改成**菜单**——那条走的是
`sidebar.panellist` 槽位，不依赖文案指纹。**批量层（本仓库新增部分）完全不吃这些 DOM 指纹**：
它只依赖三个 additive 槽 + `/session-purge/*` 路由 + `useWorkspaces` 标准 props。

### 3.4 迁移

- 不要在装 `dsh-session-recycle-bin` 的同时保留 `dsh-session-purge` 与 `dsh-session-purge-batch`
  启用（会重复注册路由与同名 occupant）。本次验证时已在 profile 里停用旧的两个 bundle
  （回滚点：`~/.dsh/profiles/desktop/package.json.bak-weplugin3-20261220-233154`）。
- 旧回收站数据（`~/.dsh/session-purge/`）继续可读；旧条目 `trashedBy` 仍是旧名，读时不校验。

---

## 4. 新增的批量层（本仓库的主要「改进」）

全部在新文件 `src/batch-client.js` 里，不侵入上游回收站 UI。

### 4.1 可勾选 = 「seat 真的挂载了」

DSH 的规则是只有行的**主状态是 idle** 时，才把行首 16px 格让给插件：运行中、有子会话在活动、
未读完成、待交互（审批 / 提问 / 计划复核）的行会被状态点顶掉；归档行整格留空。会话快照里
**没有** `pendingInteraction`/未读完成这些字段，所以不能从数据猜。

做法：`RowCheck` 挂载时把 id 记进 `state.mounted`（计数），卸载时减掉；`selectableIds()` 只认
这张登记表。这样「屏幕上看得见的勾选框」⇄「会被选中的会话」永远一一对应，**全选不会偷偷选中
看不见勾选框的行**。再排除子会话（`origin === 'subagent'` / 有 `parentId`）与归档行（workspaces
快照的 `archivedSessionIds`）。「共 N 个可勾选」与「全选」都来自同一份 `selectableIds()`。

### 4.2 交互

| 能力 | 实现要点 |
| --- | --- |
| 行首勾选框 | `sidebar.session.row.leading` 里的 `role=checkbox` span（不是 button/input：那格嵌在整行 button 里，嵌套按钮是无效 HTML）。`aria-checked`、键盘 `Space`/`Enter` 可切。 |
| 批量条 | `shell.overlay` 里 `position:fixed` 的一小块，四个阶段 `select / confirm / busy / done`，另有 `serviceOk=false` 的提示态。 |
| **按住拖选** | `pointerdown` 定下目标态并存进 `dragValue` → 文档级 `pointermove` 用 `cellsInSegment(prev, cur)` 判断**线段扫过**了哪些行（每行一个 `{top,bottom,left,right}` 矩形，x 放宽到整行宽度）→ 一次 `setMany` 批量上色。行矩形懒采集；滚动时重采并清空上一采样点。 |
| 为什么是线段不是点 | ① `pointermove` 是采样事件，快速划过时中间行从没被采到 → 按点判会漏行；② 勾选框只有 16px，指针漂到标题上就离开元素 → 按元素命中会断段。两条都会表现为「滑动会漏」。 |
| **按分组（文件夹）全选** | 批量条里的 chips：数据取 `useWorkspaces` 标准 props 的 `WorkspaceSnapshot.items[].sessionIds`（workspace 标题）+ `archivedSessionIds`。**拿不到时退回按 `cwd` 分组、标题取目录名**，所以即使某个 shell 不给那个标准 prop 分组也不会消失。点 chip = 补齐该组可勾选项 / 已全覆盖则清空；三态：无标 / 虚线 `1/2` / 实心。只有一个非空分组时 chips 隐藏、全选按钮文案回退成「全选」。 |
| 确认 | 红色整块按钮 `移入回收站（n）`；确认框文案带 n；确认态下可以取消回选择态。 |
| 执行 | 逐条串行 `POST /session-purge/trash`（`{sessionId, title?}`）；每条 `AbortSignal.timeout(15000)`；进行中可点「停止」或按 `Esc`（跑完当前一条就收手，未动的条数进结果）；`batchRunning` 在 `finally` 复位，不会因异常永久锁死。 |
| 结果分类 | `moved`（`ok:true`）、`queued`（mode=queued）、`already`（mode=already，**不算 moved**）、`skipped`（`code: live|busy`）、`failed`（其余，含 `held`/`unknown`/超时）；结果文案按类计数并附第一条失败原因。 |
| 完成后 | 清空 selected，`sessionsService.refresh()` 重读列表（失败不影响已完成的删除）；「打开回收站」按钮：图标形态点 `[data-sd-trash-slot] button`，**菜单形态**退回 `ctx.get('layout').selectPanel('session-purge-trash')`。 |
| 键盘与焦点 | `Esc`：选择态退出、确认态取消、busy 停止。`Tab` 聚焦勾选框。`clickGuard` 吃掉 pointerdown 之后紧跟的那次 click，防同一次点击切两次（pointerup 早于 click，`dragValue` 已被清）。 |
| 标题 | 发给 Host 的 title 用会话的**持久标题** `row.title`（不是 `displayTitle`——未命名会话的 displayTitle 会退化成目录名甚至 uuid，写进回收站条目就是一条路径或十六进制）。 |

### 4.3 批量层的 store

模块级快照 + 订阅者数组（三个槽位分属不同 React 子树，只能共用一个 store）：`mode / phase /
selected / done / total / moved / already / queued / skipped / failed / notice / mounted /
seatVersion / dragging / serviceOk`。`mounted` 原地改写、靠 `seatVersion` 提示重渲染（挂载登记
用合并的 setTimeout 0 通知，避免挂载风暴里 N 次 setState）。

---

## 5. 性能方面的改动

| 改动 | 之前 | 现在 |
| --- | --- | --- |
| 进入批量模式的存活探测 | `GET /session-purge/state` → `diskSessionReport`：遍历所有会话、逐个 stat 体积 | 新增 `GET /session-purge/ping`：常量响应，**零磁盘 IO** |
| 归档集合来源 | `/state` 的 `sessions[].archived`（跟上一项绑定） | `useWorkspaces` 快照的 `archivedSessionIds`（registry 级的活数据，不打请求） |
| 拖选上色 | 逐行 `setSelected` → N 次 setState / 重渲染 | `cellsInSegment` 一次算出命中集，一次 `setMany`（一次 setState） |
| 拖选几何采集 | — | **懒采集**：按下时只记录指针，第一次 pointermove 才 `getBoundingClientRect`；纯点击不触发布局 |
| 包数量 | 两个插件（两个 client bundle、两套观察者与监听器） | 一个包、一个 bundle、两个工厂同一次装载 |
| 批量条文案 | 每次都读 locale 服务 | 同左（不变） |

1.0.0 时上面只动了批量层；**1.0.1 起基础半边也做了三项**（`locateSessionDirectory` 改走
`stat(id)`、`listTrashEntries` 并发读、设置页图标观察者早退），见文末 §9。
仍按上游原样保留的：菜单注入那个 `MutationObserver`（它只在新增 `role=menu` 节点时才扫）。

---

## 6. 自检与验证

### 6.1 自动化（本次自检重跑）

```
npm run verify
  node --check index.js && node --check client.js && node scripts/build-client.mjs --check
  node test/helpers.test.mjs   → all assertions passed   (64 处 assert)
  node test/render.test.mjs    → all assertions passed   (53)
  node test/merge.test.mjs     → all assertions passed   (14)
  node test/host.test.mjs      → all assertions passed   (25)
```

- **helpers**：返回值分类（moved/already/queued/skipped/failed）、seat 闸门（未挂载=不可勾、
  卸载即出集）、workspaces 归档、分组（workspace 与 cwd 兜底）、分组全选/反选、
  拖选的幂等与 busy 期间禁用、段-行相交的两种「漏」、文案。
- **render**：用真 React 19 的 `createElement`（本地 `node_modules/react`，gitignored）跑
  `RowCheck` / `BatchToggle` / `BatchBar` 的四个阶段，校验按钮集、chip 三态、进度宽度、
  pointerdown→click 不双翻转、`aria-*`。
- **merge**：读生成的 `client.js`，用只捕获的 `window.__ModuleLoader__` 确认模块契约、
  `id`、`inject` 合并去重、两个源工厂都在、`apply` 两个都调用到（假 ctx 不碰 DOM）。
- **host**：`name` / `version===package.json` / settings 校验的边界 / trashId 形状 /
  6 处 `auth:'required'` / 10 条路由都在 / 没有 `../package.json` 残留。

### 6.2 实机（DSH 0.3.0-rc.4 桌面端，2026-12-20）

- 安装后 `cordis_inspect` 看到 `sidebar.session.row.leading` 的 occupant：
  `session-recycle-bin / session-purge-batch-check (active)`，`settings.section` 的 occupant：
  `session-recycle-bin / session-purge (active)`；应用重启换端口后（本次自检）再次确认
  `sidebar.session.row.leading` 仍是 `session-recycle-bin / session-purge-batch-check (active)`。
- 真实窗口截图确认：侧栏「工作区」标题旁出现垃圾桶图标；左下角「批量」开关存在。
- 点「批量」：行前出现勾选框，批量条出现「共 16 个可勾选」+ 三个分组 chips
  （莱万丁 4 / DeepSeek 7 / web 5）；点「莱万丁 4」→「已选 4 个会话」，
  「移入回收站（4）」从禁用变可用，chip 变为 4/4 选中态；`Esc` 后退出，批量条与勾选框消失。
- 重启后的自检里宿主未变：`D:/DSH/resources/app/package.json` 版本 0.3.0-rc.4，
  `app.asar` 仍是 2026-12-17 20:00、244857701 字节。

### 6.3 没有验证的

- **未做**「移入 → 复原 → 永久删除 / 清空」的端到端点击（会动到真实会话数据）；
  这条链是上游 0.5.11 的同一份代码，上游对其 0.3.0-rc.1 的隔离实跑记录见其 CHANGELOG。
- 未在 <0.3.0-rc.4 的宿主上验证（`engines.dsh` 已拦）。
- 未验证：非中英界面下的 DOM 菜单注入（上游文案锚点只覆盖 zh/en）；
  拖到列表边缘时**没有自动滚动**（要先滚到目标再拖）；
  行首 16px 格在批量模式下可能和「定时任务」的时钟标挤在同一格（上游槽位规则所致）；
  `role=checkbox` 的 span 嵌在整行 button 里属无效的交互嵌套（上游整行 button 的结构所限）；
  切换界面语言后批量条的文案要等下一次重渲染。

---

## 7. 代码行数与改动规模（参考）

| 文件 | 行数 | 说明 |
| --- | ---: | --- |
| `index.js` | 2277 | 上游 `lib/index.js` 2248 行 + ~37 行改动 |
| `src/bin-client.js` | 3420 | 上游 `client/client.js` 3419 行 + ~15 行改动 |
| `src/batch-client.js` | 1584 | 本仓库新增的批量层 |
| `client.js`（生成） | 5005 | 两个工厂合并后的浏览器包 |
| `scripts/build-client.mjs` | 93 | 合并器 |
| `test/*.mjs` | 690 | 4 个测试文件 |

---

## 8. 许可与致谢

- 本仓库代码：MIT（`LICENSE`）。
- 回收站基线：**dsh-session-purge 0.5.11**，Copyright (c) 2026 Verdana Mu，MIT
  （`LICENSE.upstream`；上游仓库 <https://github.com/verdana/dsh-session-purge>）。
- 批量层与 0.3.0 适配：本仓库。

---

## 9. 1.0.1 补记：基础半边也纳入检查与优化（2026-12-21）

宿主仍是 **0.3.0-rc.4**（`app.asar` 12-17 那个 build 未变）。1.0.0 只对批量层做了
性能与 bug 检查；这一轮把上游的 Host 与回收站 UI 半边也过了一遍。

### 9.1 实机复核（基础 UI 在 0.3.0-rc.4 上仍然成立）

- 在会话行上右键：菜单里出现了「**移入回收站**」（在「归档会话」下面）。
  0.3.0 的菜单多了一项「标为未读」，上游按『重命名 · 分叉会话 · [归档/取消归档]』
  认序列的逻辑容忍了它 → 菜单注入没有坏。
- 侧栏「工作区」标题旁仍有垃圾桶图标；底部「批量」开关在；重新装载 Host 后 UI 仍正常。
- `openSettingsFromBin` 靠文案找的「账号菜单 / 设置」与英文「Account menu / Settings」
  仍能在 0.3.0-rc.4 的 `dsh-client-ui-settings-account/lib/client.js` 里找到。

### 9.2 上游自己的测试跑在我们的代码上

把 GitHub 上 `verdana/dsh-session-purge` main（package.json 0.5.11）整个取下来，跑它自己的
`node --test tools/*.test.mjs`：**上游原版 141 / 141 通过**。

再把 `lib/index.js` 换成我们的 `index.js`、`client/client.js` 换成 `src/bin-client.js`
（`lib/package.json` 放我们的清单以匹配根目录的 `./package.json` 读取）：

```
tests 141 · pass 140 · fail 1
✖ a newer registry version turns into the footer hint
```

**唯一失败的那条是 1.0.0 有意禁掉的 npm 更新检查**（fork 不该拿 dsh-session-purge 的
新版当自己的新版）。其余 140 条——设置校验、trash/restore/purge/sweep、目录安全、
引导队列、客户端纯逻辑——全过。

这轮它抓到了一次回归：新加的观察者早退写成 `document.querySelector(...) === null`，
而上游的假 DOM 只 mock 了 `querySelectorAll` → `TypeError`。已加
`typeof document.querySelector === "function"` 守卫，并有我们自己的 host 测试兜底。

### 9.3 基础半边的三项改动

| 位置 | 改动 | 省了什么 |
| --- | --- | --- |
| Host `locateSessionDirectory` | `sessionPersistence.stat(id)`（0.3.0 新增）拿单会话快照 + `locate(header)`；没有 `stat` 的旧 persistence 仍回退 `list()` | 每次移入回收站原本 `list()` 列举并读整个会话库；批量 N 条 = N 次全库列举 → 每次一次单会话 stat |
| Host `listTrashEntries` | 元数据文件用 `Promise.all` 并发读（排序、逐文件错误隔离、坏/点文件忽略都不变） | 每次移入前都会调一次（查是否已在回收站）→ 批量 N 条时的 N×N 次**串行** `readFile` 变成并发批次 |
| 客户端 `markSettingsNavIcon` | 每 150ms 的观察者回调先看有没有 `[role="dialog"]`；没有就 return | 流式输出时 body childList 持续突变 → 原实现每 150ms 全文档 `querySelectorAll('[role="dialog"] nav button')`；现在常态只做一次 `querySelector` |

新增的 host 测试覆盖：`stat()` 存在时**不得**再调 `list()`、`stat` 返回 undefined → `unknown`、
无 `stat` 时回退 `list()`、`listTrashEntries` 并发读后仍按 `deletedAt` 倒序且坏 JSON 只记日志
不炸整次列举。

### 9.4 仍未做 / 仍已知

- 拖到列表边缘不会自动滚动；批量模式下 16px 状态格可能与「定时任务」时钟标相挤；
  `role=checkbox` 嵌在行 button 里；切换语言后批量条文案不即时重绘（同 1.0.0）。
- 上游菜单/图标注入仍依赖 zh/en 本地化文案与 DOM 结构；0.3.0-rc.4 上实测可用，
  但换语言/换壳仍可能失效（设置里「入口位置=菜单」可绕开）。
- 未做会动真实会话数据的「移入→复原→删除」端到端点击；基础逻辑由上游 141 条测试覆盖。
