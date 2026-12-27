# v1.0.4 · 会话回收站 · Session Recycle Bin

修：DSH 升级到 **0.4.0-rc.1** 后插件被版本门拦截（`incompatible-version`），整个插件失效。

- `engines.dsh`：`^0.3.0-rc.4` → `>=0.3.0-rc.4 <0.5.0-0`（0.3 / 0.4 系列，0.5.0 之前）。
- 对照 0.4 升级向导核对了所用接口；仅修一处日志里的 `Workspace.path`（0.4 已移除）。
- 0.4.0-rc.1 实机：bundle 加载、侧栏回收站按钮、批量模式与 Host 路由均正常。

完整见 [CHANGELOG](./dsh-session-recycle-bin/CHANGELOG.md)。
