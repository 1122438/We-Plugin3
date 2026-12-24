# v1.0.3 · 会话回收站 · Session Recycle Bin

修：热重载后侧栏「工作区」标题旁出现**两个垃圾桶**，右边那个点了没反应。

- 根因：模块重载（HMR / 插件重载）可能留下旧实例注入的 `[data-sd-trash-slot]` 容器
  （旧实例的 cleanup 没跑到，挂在它上面的 React root 已死）。上游只为 panel root 等处
  做了重复清理，图标容器没做。
- 现在插入新图标之前，先移除所有残留的 `[data-sd-trash-slot]` 容器，再插入自己那个。

完整见 [CHANGELOG](./dsh-session-recycle-bin/CHANGELOG.md)。宿主 DSH 0.3.0-rc.5。
