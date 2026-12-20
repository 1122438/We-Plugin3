# v1.0.0 · 会话回收站 · Session Recycle Bin

给 DeepSeek Harness 的会话删除加一个**回收站**，再配上**批量清理**。

这个包把 `dsh-session-purge` 0.5.11（Verdana Mu，MIT）的回收站与
`dsh-session-purge-batch` 0.2.0 的批量层合成一个自包含插件，并适配 DSH **0.3.0-rc.4**。

## 有什么

- **回收站**：会话行 `⋯` →「移入回收站」（二次确认）；侧栏标题旁的垃圾桶图标 / 设置 → 回收站。
  按删除时间列出条目，可**原位复原**或**彻底删除**；自动清理默认保留 30 天。
- **批量清理**：侧栏底部「批量」进入；逐条点选、**按住拖过连续选**、按工作区分组 chips 全选；
  全选 / 清空 / 退出；确认后逐条移入，带进度、可停止或 `Esc`。
- 只有真正挂载了行首勾选框的行才能勾选：运行中、等待交互、有未读完成、已归档、子会话都不参与。
- 设置 → 回收站：入口位置（图标 / 菜单）、自动清理、保留时长、清理周期、立即清理。
- 迁移友好：沿用 `<DSH_HOME>/session-purge/` 数据目录与 `/session-purge/*` 路由，旧回收站条目照常可复原。
- 单独的来源声明、改动清单与验证记录见 `TECHNICAL-REPORT.md`。

## 安装

**本地目录**

```sh
git clone https://github.com/1122438/We-Plugin3
dsh plugin --profile <profile> add ./We-Plugin3/dsh-session-recycle-bin
```

**压缩包**：下载本 Release 资产 `dsh-session-recycle-bin-1.0.0.tgz`。

```text
SHA-256: ffbf5976123780f8922113a93b75f9298992176f2dcff1f46405c052bc12be2a
```

> 如果之前装过 `dsh-session-purge` 或 `dsh-session-purge-batch`，先卸掉它们——
> 三个一起装会重复注册 `/session-purge/*` 路由和行首勾选框。

## 兼容性

- DSH `^0.3.0-rc.4`（`engines.dsh` 写死；在 0.3.0-rc.4 上实机加载验证）。
- Node `^22.19.0 || >=24.0.0`。
- 来源与许可：回收站半边 fork 自 dsh-session-purge 0.5.11（MIT，Copyright (c) 2026 Verdana Mu）；
  原文许可见 `dsh-session-recycle-bin/LICENSE.upstream`。批量层与 0.3.0 适配由本仓库维护。

## 验证

- `npm run verify` 全绿：4 组测试（helpers / render / merge / host），约 156 条断言。
- 在运行中的 DSH 0.3.0-rc.4 里确认插件两个半边都挂载，并在真实窗口操作过批量模式。
- **未做**会动真实会话数据的删除 / 复原端到端点击。
