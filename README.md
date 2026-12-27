# 会话回收站 · Session Recycle Bin

给 DeepSeek Harness（DSH）的会话删除加一个**回收站**，再配上**批量清理**：

- 删掉的会话是**原样移入回收站**的目录，随时可以原位复原；
- 侧栏点「批量」后，每个空闲会话行前出现勾选框——可以逐条点、**按住鼠标划过去连续选**、
  或者点**分组名**把某个工作区的可勾选会话整组选上，然后一次移入回收站。

这个包把原来的两个插件合成了一个自包含的插件：`dsh-session-purge` 的回收站
（来源与署名见文末）＋ `dsh-session-purge-batch` 的批量选择层，并适配 DSH **0.3.0 / 0.4.0**。
不再依赖 `dsh-session-purge` 的更新，也不会和它并存（见「从旧插件迁移」）。

> 适用 DSH `0.3.0-rc.4` 起的 0.3 / 0.4 系列（已在 `0.3.0-rc.5` 与 `0.4.0-rc.1` 实机验证）。
> `engines.dsh` 写的是 `>=0.3.0-rc.4 <0.5.0-0`；更低的宿主与 0.5.0 起会被版本门拦下。

## 功能一览

### 回收站（原 dsh-session-purge）

- **会话行菜单** `⋯` →「移入回收站」：在「归档会话」下面，带二次确认。
- **侧栏「工作区」标题旁的垃圾桶图标**：点开是弹窗，按删除时间倒序列出回收站条目
  （标题、原目录、删除时间、大小、会话 id），每条都能**复原**或**真实删除**，
  底部有「清空回收站」与自动清理策略提示。
- **设置 → 回收站**：入口位置（图标 / 菜单）、自动清理开关、保留时长
  （7 / 30 / 90 / 365 天 / 永久）、启动时清理一次、清理周期（1–168 小时）、
  立即清理、打开回收站；页脚显示当前插件版本。
- **默认策略**：自动清理开、保留 30 天、启动时 + 每 6 小时各扫一次。
- **入口位置 = 菜单** 时：回收站变成与「插件 / 自动化任务」并列的一行，打开是整页。

### 批量清理（原 dsh-session-purge-batch）

- 侧栏底部（设置旁边）点「**批量**」进入批量模式；每个可勾选会话行前出现勾选框。
- **点选**：点勾选框；键盘 `Tab` 聚焦后 `Space` / `Enter` 也能切。
- **按住拖选**：按住一个勾选框上下划，指针扫过的行会连续应用同一个目标态
  （按下的那个格子是未选 → 一路选中；已选 → 一路取消）。鼠标、触屏、笔都可以；
  快速划过时按「线段扫过的行」判定，不会因跳帧漏行；横向漂到行标题上也算划过这一行。
- **按分组（文件夹）选**：批量条上的**分组 chips**（按 workspace 分，随侧栏同一份
  `useWorkspaces` 快照；拿不到时按 `cwd` 兜底）。点一下 = 选中该组里全部可勾选会话，
  再点一下 = 清空该组。三种态：无标（没选）／虚线 `1/2`（部分选中）／实心（整组全中）。
  只有一个分组时 chips 自动隐藏。
- **全选所有分组** / **清空选择** / **退出**；确认后逐条移入，带进度；进行中可点「停止」
  或按 `Esc`，跑完当前这一条就收手（剩余未动的条数会写进结果）。
- `Esc` 退出批量模式；确认态下 `Esc` 退回选择态。
- 结果按条数分列：已移入 / 已在回收站 / 待重启后移入 / 正在运行已跳过 / 失败，
  后跟第一条失败原因；完成后有「打开回收站」按钮。

**哪些行可以勾**：只有勾选框真的出现在屏幕上的行才算——运行中、有子会话在活动、
有未读完成、正在等交互（审批 / 提问 / 计划复核）的行，DSH 会把行首 16px 格子换回状态点，
所以它们**没有勾选框、也不会被「全选」选中**。归档行整格留空，同样不参与。
子会话行（`origin === 'subagent'`）不参与批量。判定依据是行首勾选框是否真的挂载了
（`state.mounted`），不是从数据里猜。

## 安装

三种路都行（DSH 0.3.0 的普通插件安装方式）：

**① 本地目录**

```sh
git clone https://github.com/1122438/We-Plugin3
dsh plugin --profile <profile> add ./We-Plugin3/dsh-session-recycle-bin
```

桌面端：插件页 → 添加插件 → 本地目录 → 选 `We-Plugin3/dsh-session-recycle-bin`。

**② 压缩包**

去 [Releases](https://github.com/1122438/We-Plugin3/releases) 下载 `dsh-session-recycle-bin-1.0.4.tgz`。

**③ 插件市场**

等 `awesome-dsh-plugin` 收录。仓库设置了 `dsh-plugin` topic。

装完按提示重载 / 重启，刷新页面。

### 从旧插件迁移

这个包接管了旧的 `dsh-session-purge` 与 `dsh-session-purge-batch` 的全部功能，
**不要三个一起装**（会重复注册 `/session-purge/*` 路由和同名的行首勾选框）：

```sh
dsh plugin --profile <profile> remove dsh-session-purge
dsh plugin --profile <profile> remove dsh-session-purge-batch
```

- 已经存在的回收站**原样保留**：本包继续使用 `<DSH_HOME>/session-purge/` 这个数据目录
  （`trash/`、`settings.json`、`.state.json` 都不动），装上新包后旧条目照常能复原。
- 路由路径也沿用 `/session-purge/...`（历史与状态数据里的 `trashedBy` 标记是新名字，
  不影响读旧条目）。

## 需要知道的

- **删除是可逆的，磁盘不是立刻回收的。** 移入回收站只是把会话目录换个位置；
  空间在「真实删除」、清空或自动清理时才释放。
- **运行中的会话移不进去**：菜单项可点，但确认按钮会置灰并给原因（Host 再校验一次）。
- **恰好开着的空闲会话**：会先安全释放它再移动；释放不了就排进「重启后移入回收站」队列。
- **复原** 会把目录原样移回原位，并按 `cwd` 重新接回原工作区；目录改名 / 不存在时会落「未分组」。
- **回收站位置**：`~/.dsh/session-purge/trash/`；设置：`~/.dsh/session-purge/settings.json`。
- 设置页版本号由 Host 上报；升级插件后要重载 Host（重启 `dsh web` / 桌面端）才会变。

## 相对上游做了什么（本次合并时的改动）

- **合并**：一个包里同时提供 Host（`index.js`，原 `dsh-session-purge/lib/index.js`）与
  浏览器端（`client.js`，由 `src/bin-client.js` + `src/batch-client.js` 生成）。
- **适配 DSH 0.3.0-rc.4**：
  - 6 处 `webServer.register` 都显式写 `auth: 'required'`（0.3.0 的默认值也是它，写出来不吃默认值）；
    `engines.dsh` 改为 `^0.3.0-rc.4`。
  - `index.js` 挪到包根目录后，版本号的 `package.json` 读取路径从 `../package.json` 改为 `./package.json`
    （不改会读不到版本）。
  - 移除上游「去 npm 查 dsh-session-purge 最新版」的更新检查——fork 里那会把别的包的版本
    当成「有新版本」。
- **性能**：
  - 批量模式进入时的存活探测改用新增的 `GET /session-purge/ping`（一个常量响应，不读盘），
    不再调用 `/state` —— 那会跑一次 `diskSessionReport`（逐会话 stat，扫整个会话目录）。
  - 批量层不再需要 `/state`；归档集合只取 `useWorkspaces` 快照里的 `archivedSessionIds`。
  - 拖选按「线段 ∩ 行矩形」判定并一次 `setMany` 批量上色（一次 setState），
    不再逐行 setState；行矩形懒采集（纯点击不触发 layout）。
- **修 bug**：
  - 「打开回收站」按钮在**菜单形态**下原本点的是不存在的 `[data-sd-trash-slot]`（那是图标形态
    的 DOM 注入）→ 现在会退回 `layout.selectPanel('session-purge-trash')`。
  - 指针 `pointerdown` 之后紧跟着的 `click` 会把刚选中的行又切回去（pointerup 先于 click，
    `dragValue` 已被清）→ 用 `clickGuard` 吃掉指针路径的那次 click，键盘路径仍走 `onKeyDown`。
  - 拖选「漏行」：按点判定会漏采样；按线段判定就补上了（见上）。
  - 批量执行加单条 15s 超时（`AbortSignal.timeout`）、可「停止」、`batchRunning` 在
    `finally` 复位；`mode:'already'`（本来就在回收站）不再被算成「已移入」。
  - 结果标题改用会话的持久标题（`row.title`），不再把目录名/uuid 当作标题写进回收站。
  - 删掉不存在的 `row.removed` 检查与死字段 `totalBytes`。

## 开发

```bash
cd dsh-session-recycle-bin
npm run build:client     # 由 src/bin-client.js + src/batch-client.js 生成 client.js
npm run verify           # build + node --check + 全部测试（helpers / render / merge / host）
npm run pack:check       # npm pack --dry-run，看看发布清单
```

- `src/bin-client.js`：回收站的浏览器端（上游 `dsh-session-purge` 0.5.11 的 `client/client.js`，
  仅改名、去更新检查）。
- `src/batch-client.js`：批量层（勾选 / 拖选 / 分组 / 批量条）。
- `client.js`：**生成物**（提交进仓库），勿手改；顶部有生成标记。
- `index.js`：Host 半边（上游 `lib/index.js` 改名 + 0.3.0 适配 + `/ping`）。
- `test/*.mjs`：无 DSH 运行时依赖；`render.test.mjs` 用真 React 的 `createElement`
  （`npm i` 本地有 React 19 时跑全部断言，没有就 SKIP）。
- `locale/*.json`：插件详情页的 `meta.title` / `meta.description`；`icon.svg` 是插件图标。

## 来源与许可

- MIT License，见 [LICENSE](./LICENSE) 与 [LICENSE.upstream](./LICENSE.upstream)。
- 回收站功能（Host 与回收站 UI）fork 自 **dsh-session-purge 0.5.11**，
  原作者 Verdana Mu，MIT。原始项目：<https://github.com/verdana/dsh-session-purge>。
- 批量选择层与 0.3.0 适配由本仓库维护。

---

技术报告（来源声明、改动清单、验证记录）：[TECHNICAL-REPORT.md](./TECHNICAL-REPORT.md)
