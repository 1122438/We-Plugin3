# v1.0.2 · 会话回收站 · Session Recycle Bin

回收站本体的性能整理（无行为变化）：

- `GET /session-purge/trash` 不再把回收站列表扫两遍（`trashSummary` 复用已读 `entries`）。
- 客户端 refresh 时 phase 未变不再 set store，少一次无意义重渲染。
- 回收站列表行 `React.memo`：confirm / notice / visible / 其它行 busy 的变化不再重建全部可见行。

完整见 [CHANGELOG](./dsh-session-recycle-bin/CHANGELOG.md)。宿主 DSH 0.3.0-rc.5。
