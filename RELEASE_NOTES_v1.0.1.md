# v1.0.1 · 会话回收站 · Session Recycle Bin

基础半边（上游 `dsh-session-purge` 的 Host 与回收站 UI）也纳入检查与优化。
宿主仍是 DSH 0.3.0-rc.4，`app.asar` 未变。

## 验证

- 实机：会话右键菜单仍有「移入回收站」；侧栏垃圾桶图标、底部「批量」开关仍在。
- 上游仓库 main（=0.5.11）的 141 条测试跑在「我们的 Host + bin-client」上：
  **140 通过**；唯一失败的是 1.0.0 有意禁掉的 npm 更新检查用例。
- `npm run verify` 全绿（本次加了 2 组 host 测试覆盖新逻辑）。

## 性能（基础半边）

- `locateSessionDirectory` 改用 0.3.0 的 `sessionPersistence.stat(id)`，不再 `list()` 全量列举；
  没有 stat 的旧 persistence 回退 list。
- `listTrashEntries` 并发读元数据（`Promise.all`）：批量 N 条时 N×N 次串行 readFile 变并发批。
- 设置页图标观察者（每 150ms）加早退：没有对话框时不做跨文档 querySelectorAll。

## 修复

- 观察者早退加 `typeof document.querySelector === "function"` 守卫（兼容上游的假 DOM 测试）。

完整内容见 [CHANGELOG](./dsh-session-recycle-bin/CHANGELOG.md) 与 [技术报告 §9](./TECHNICAL-REPORT.md)。
