# DSH 0.3.0-rc.4 兼容性核对

日期：2026-12-20。运行中的宿主：@deepseek-ai/dsh-desktop **0.3.0-rc.4**（Node 24.22.3）。

## 结论

本包在 0.3.0-rc.4 上**已加载并实机验证**：`sidebar.session.row.leading` 的 occupant 是
`session-recycle-bin` / `session-purge-batch-check`（active）；`settings.section` 有
`session-recycle-bin` / `session-purge`（active）；侧栏垃圾桶图标、底部「批量」开关、
进入批量模式后的勾选框 / 分组 chips / 计数 / 选中态均已在真实窗口里看到。
`node test/host.test.mjs`、`helpers`、`render`、`merge` 全过。

## 0.2.2-rc.5 → 0.3.0-rc.4 之间读过的升级向导（按发布顺序）

`v0.2.2-rc.5`、`v0.2.3-alpha.1`、`v0.2.3-alpha.2`、`v0.2.3-alpha.3`、`v0.2.3-alpha.4`、
`v0.3.0-alpha.1`、`v0.3.0-rc.1`、`v0.3.0-rc.2`（安装目录 `docs/upgrade-guide/README.md`；
rc.3/rc.4 的向导未随包提供，改读 GitHub release note：rc.4 只有 Bash 参数兼容一项，
rc.3 只有 CUA 默认开启与截图修复，均不涉及本插件）。

与本插件相关、已逐条对照代码的条目：

| 变更 | 对本插件的影响 |
| --- | --- |
| `ctx.sessions` 只剩 `enter / announce / flush / get / list`（v0.2.3-alpha.x） | 上游拆驻留会话用的 `sessions.store` / `sessions.detachEntered` 在 0.3.0-rc.4 的 `SessionStore` 上仍在（`dsh-session-store/lib/index.js`）。 |
| `agents` 创建/恢复统一走 `ctx.agents`（v0.2.3-alpha.4） | 不适用：本插件不创建 Agent，只用 `agents.get / store / detachEntered`；`AgentRegistry` 仍提供 `store` 与 `detachEntered`，`Agent.status / phase` 仍在（`dsh-agent-loop/lib/index.js`）。 |
| `webServer.register` 新增 `auth`，默认 `required` | 6 处注册全部显式 `auth: 'required'`。浏览器同源带 cookie 调用，与之前一致。 |
| React 19 客户端运行时 | 客户端只用 `React.createElement` 与 `useState/useEffect`；实机渲染正常。 |
| `useTheme` / `useDocumentPortal` 等标准 props 新增 | 本插件不手工构造 slot props，不读这些字段；不适用。 |
| list slot 的 DOM 有 item 根、菜单 role 仍是 `menuitem` | 上游用 `div[role=menu]` / `button[role=menuitem]` 与中文/英文的「重命名 · 分叉会话 · 归档会话」文案认会话菜单；0.3.0-rc.4 的 `dsh-client-ui-workspace` 里这些文案没变，Menu 仍渲染 `role="menuitem"`。 |
| `dsh-agent-loop` 不再暴露工厂方法 / 声明式 `agents` 配置 | 不适用（本插件没有这些用法）。 |

## 本次为 0.3.0 做的修改

- 6 处 `webServer.register` 加 `auth: 'required'`（v0.2.3-alpha.4 起默认即 required，显式写出）。
- 包根目录化后 `version` 改读 `./package.json`。
- 新 `/session-purge/ping`：批量层探活用；不再用会扫全盘的 `/state`。
- `engines.dsh: "^0.3.0-rc.4"`。

## 未验/边界

- 没有在 0.3.0-rc.4 上做「真实删除 → 复原 → 清空」的端到端点击（会动到真实会话数据）；
  这些走的是上游 0.5.11 的同一份代码，上游 0.3.0-rc.1 的隔离实跑记录见其 CHANGELOG。
- 上游那个 12-09 的俄语 i18n PR 未合并，所以非中英界面下 DOM 菜单注入的文案锚点不在本包验证范围。
