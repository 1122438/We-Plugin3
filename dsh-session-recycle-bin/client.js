/*
 * dsh-session-recycle-bin — browser bundle.
 *
 * GENERATED FILE. Edit src/*.js and run `npm run build:client`.
 *   src/bin-client.js    recycle-bin UI, forked from dsh-session-purge 0.5.11
 *                        (MIT, Copyright (c) 2026 Verdana Mu)
 *   src/batch-client.js  batch-selection layer
 */
window.__ModuleLoader__.load({
	id: "dsh-session-recycle-bin",
	factory: (require) => {
		var __parts = [
			((require) => {

	var module = { exports: {} };
	var exports = module.exports;
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	var React = require("react");
	var ReactDOMClient = require("react-dom/client");

	// ── optional UI primitives ───────────────────────────────────────────────
	// `@deepseek-ai/dsh-client-ui-primitives` is a platform seed word: the shell
	// already holds the one instance, so requiring it adds no dependency. The
	// package is optional, so every use is guarded and falls back to the plugin's
	// own styles rather than failing to render.
	var primitives = null;
	try {
		var loadedPrimitives = require("@deepseek-ai/dsh-client-ui-primitives");
		if (loadedPrimitives !== null && typeof loadedPrimitives === "object") {
			primitives = loadedPrimitives;
		}
	} catch (e) {
		primitives = null;
	}

	/** One primitive component by name, or null when this shell does not ship it. */
	function primitive(name) {
		if (primitives === null) return null;
		var value = primitives[name];
		return typeof value === "function" ? value : null;
	}

	// ── dictionaries ─────────────────────────────────────────────────────────
	var DICTS = {
		zh: {
			"menu.trashSession": "移入回收站",
			"dialog.cwd": "目录：{cwd}",
			"dialog.cwdLabel": "目录",
			"dialog.trash.subject": "会话",
			"dialog.trash.reversible": "移入后可在回收站中随时恢复",
			"dialog.trash.title": "移入回收站",
			"dialog.trash.target": "将把「{name}」移入回收站，可随时复原。",
			"dialog.trash.policy": "回收站自动清理：保留 {days} 天",
			"dialog.trash.policyOff": "回收站自动清理：已关闭",
			"dialog.trash.done": "已移入回收站「{name}」。",
			"dialog.trash.openBin": "打开回收站",
			"dialog.trash.queued": "该会话暂驻内存，已转为重启后移入回收站。",
			"dialog.locateFail": "无法定位该会话，请重试或刷新页面后再试。",
			"bin.title": "回收站",
			"bin.count": "{n} 个会话",
			"bin.overline": "已删除会话",
			"bin.panel.subtitle": "可随时复原；到期后由自动清理永久删除。",
			"bin.page.subtitle": "删除的会话会保留在这里，可在保留期内随时复原。",
			"bin.page.footerHint": "永久删除不可恢复",
			"bin.label.size": "占用",
			"bin.label.deleted": "删除于",
			"bin.label.id": "ID",
			"bin.empty.title": "回收站是空的",
			"bin.empty.hint": "删除的会话会先放到这里，可在保留期内随时复原。",
			"bin.untitled": "未命名会话",
			"bin.deletedAt": "删除于 {when}",
			"bin.expiring": "将在下次自动清理时删除",
			"bin.restore": "复原",
			"bin.purge": "真实删除",
			// The affirmative button of the inline confirmation row (the row text
			// already states the consequence, so the button only says "yes").
			"bin.confirm": "确定",
			"bin.purging": "删除中…",
			"bin.restored": "已复原「{name}」",
			"bin.restoreHint": "已复原，刷新页面（Ctrl+Shift+R）后可见",
			"bin.restoreConflict": "该会话已存在，无法复原",
			"bin.restoreMissingCwd": "原始目录已不存在，复原后可能不会显示在列表中",
			"bin.confirmPurge": "永久删除「{name}」？不可恢复。",
			"bin.confirmEmpty": "永久删除全部 {n} 个会话（共 {size}）？不可恢复。",
			"bin.emptyAll": "清空回收站",
			"bin.cancel": "取消",
			"bin.loadMore": "加载更多",
			"bin.loading": "正在读取回收站…",
			"bin.loadFailed": "读取回收站失败",
			"bin.retry": "重试",
			"bin.footer": "共 {n} 个会话 · 占用 {size}",
			"bin.emptyPartial": "有 {n} 个会话未能删除，已保留在列表中",
			"bin.swept": "已自动清理 {n} 个过期会话",
			"bin.policyOn": "自动清理：保留 {days} 天",
			"bin.policyOff": "自动清理：已关闭",
			"bin.openFailed": "无法打开回收站，请稍后重试",
			"bin.close": "关闭",
			"bin.settingsHint": "打开左下角账号菜单 → 设置 → 回收站",
			"settings.section": "回收站",
			"settings.autoClean": "自动清理回收站",
			"settings.autoCleanHint": "关闭后回收站不再自动删除任何条目，只能手动清理。",
			"settings.retention": "保留时长",
			"settings.retentionHint": "超过保留期的条目会在下一次清理时被永久删除。",
			"settings.retention.forever": "永久",
			"settings.retention.days": "{n} 天",
			"settings.sweepOnBoot": "启动时清理一次",
			"settings.sweepOnBootHint": "每次启动 dsh web 时按保留期清理一次。",
			"settings.sweepInterval": "清理周期（小时）",
			"settings.sweepIntervalHint": "1–168 小时；改完立即生效，无需重启。",
			"settings.stats": "共 {n} 个会话 · 占用 {size} · 最近清理：{when}",
			"settings.never": "从未",
			"settings.sweepNow": "立即清理",
			"settings.openBin": "打开回收站",
			"settings.entryPlacement": "入口位置",
			"settings.entryPlacementHint": "图标：工作区那一行的小图标，点开是弹窗；菜单：与「插件 / 自动化任务」并列，点开是整页。",
			"settings.entryPlacement.icon": "图标",
			"settings.entryPlacement.menu": "菜单",
			"settings.saveFailed": "设置保存失败，请重试",
			"settings.unavailable": "暂时读不到回收站设置，请重试",
			"settings.version": "版本 {version}",
			"settings.upToDate": "已是最新版本",
			"settings.updateAvailable": "有新版本 {version} 可用",
			"settings.viewOnNpm": "在 npm 上查看",
			"row.locked": "该会话正在运行——请先停止或等它完成，再移入回收站",
			"row.trash": "移入回收站",
			"row.cancel": "取消",
			"row.working": "处理中…",
			"sidebar.trash": "回收站",
			"sidebar.trashWithCount": "回收站（{n}）",
			"time.justNow": "刚刚",
			"time.minutes": "{n} 分钟前",
			"time.hours": "{n} 小时前",
			"time.days": "{n} 天前",
			"error.live": "会话正在运行——请先停止或等它完成，再移入回收站",
			"error.busy": "会话正在后台整理（压缩/收尾），请稍等几秒再试",
			"error.held": "暂无法安全释放该会话，已转为重启后移入回收站",
			"error.already": "该会话已在回收站中",
			"error.unknown": "未找到该会话的记录（磁盘上可能已不存在）",
			"error.rm": "文件操作失败（文件可能被占用，请稍后重试）",
			"error.storage": "存储服务暂时不可用，请稍后重试",
			"error.unavailable": "运行时缺少所需服务",
			"error.invalid": "无效的会话标识",
			"error.unsupported": "存储后端不支持该操作，或无法确认会话目录",
			"error.conflict": "该会话已存在，无法复原",
			"error.duplicate": "回收站里已有该会话，但目录仍在磁盘上；请先复原或永久删除回收站中的那条",
			"error.origin": "拒绝跨源请求",
			"error.bad-request": "请求格式错误",
			"error.too-large": "请求内容过大",
			"error.internal": "内部错误",
			"error.fallback": "操作失败"
		},
		en: {
			"menu.trashSession": "Move to recycle bin",
			"dialog.cwd": "Folder: {cwd}",
			"dialog.cwdLabel": "Folder",
			"dialog.trash.subject": "Session",
			"dialog.trash.reversible": "You can restore it anytime from the recycle bin.",
			"dialog.trash.title": "Move to recycle bin",
			"dialog.trash.target": "“{name}” will be moved to the recycle bin. You can restore it later.",
			"dialog.trash.policy": "Auto-clean: keep for {days} days",
			"dialog.trash.policyOff": "Auto-clean: off",
			"dialog.trash.done": "Moved “{name}” to the recycle bin.",
			"dialog.trash.openBin": "Open recycle bin",
			"dialog.trash.queued": "This session is resident in memory; it will move to the recycle bin on restart.",
			"dialog.locateFail": "Could not locate this session — retry or reload the page.",
			"bin.title": "Recycle bin",
			"bin.count": "{n} sessions",
			"bin.overline": "Deleted sessions",
			"bin.panel.subtitle": "Restore any time; expired sessions are permanently removed by auto-clean.",
			"bin.page.subtitle": "Deleted sessions stay here and can be restored until the retention period ends.",
			"bin.page.footerHint": "Permanent deletion cannot be undone",
			"bin.label.size": "Size",
			"bin.label.deleted": "Deleted",
			"bin.label.id": "ID",
			"bin.empty.title": "The recycle bin is empty",
			"bin.empty.hint": "Deleted sessions land here and can be restored until the retention period ends.",
			"bin.untitled": "Untitled session",
			"bin.deletedAt": "Deleted {when}",
			"bin.expiring": "Will be removed by the next auto-clean",
			"bin.restore": "Restore",
			"bin.purge": "Delete permanently",
			"bin.confirm": "Confirm",
			"bin.purging": "Deleting…",
			"bin.restored": "Restored “{name}”",
			"bin.restoreHint": "Restored — refresh the page (Ctrl+Shift+R) to see it",
			"bin.restoreConflict": "That session already exists and cannot be restored",
			"bin.restoreMissingCwd": "The original folder no longer exists; the restored session may not appear in the list",
			"bin.confirmPurge": "Permanently delete “{name}”? This cannot be undone.",
			"bin.confirmEmpty": "Permanently delete all {n} sessions ({size})? This cannot be undone.",
			"bin.emptyAll": "Empty the recycle bin",
			"bin.cancel": "Cancel",
			"bin.loadMore": "Load more",
			"bin.loading": "Reading the recycle bin…",
			"bin.loadFailed": "Could not read the recycle bin",
			"bin.retry": "Retry",
			"bin.footer": "{n} sessions · {size}",
			"bin.emptyPartial": "{n} session(s) could not be deleted and stay in the list",
			"bin.swept": "Auto-cleaned {n} expired sessions",
			"bin.policyOn": "Auto-clean: keep {days} days",
			"bin.policyOff": "Auto-clean: off",
			"bin.openFailed": "Could not open the recycle bin — try again",
			"bin.close": "Close",
			"bin.settingsHint": "Open the account menu (bottom left) → Settings → Recycle bin",
			"settings.section": "Recycle bin",
			"settings.autoClean": "Auto-clean the recycle bin",
			"settings.autoCleanHint": "When off, nothing is deleted automatically — only manual clean-up runs.",
			"settings.retention": "Retention period",
			"settings.retentionHint": "Entries older than this are permanently deleted by the next sweep.",
			"settings.retention.forever": "Forever",
			"settings.retention.days": "{n} days",
			"settings.sweepOnBoot": "Sweep once at startup",
			"settings.sweepOnBootHint": "Run one retention sweep each time dsh web starts.",
			"settings.sweepInterval": "Sweep interval (hours)",
			"settings.sweepIntervalHint": "1–168 hours; takes effect immediately, no restart.",
			"settings.stats": "{n} sessions · {size} · last swept: {when}",
			"settings.never": "never",
			"settings.sweepNow": "Clean up now",
			"settings.openBin": "Open the recycle bin",
			"settings.entryPlacement": "Entry position",
			"settings.entryPlacementHint": "Icon: a glyph on the workspace row that opens a dialog. Menu: a row beside Plugins / Automations that opens a full page.",
			"settings.entryPlacement.icon": "Icon",
			"settings.entryPlacement.menu": "Menu",
			"settings.saveFailed": "Could not save the setting — try again",
			"settings.unavailable": "The recycle-bin settings are temporarily unavailable — retry",
			"settings.version": "Version {version}",
			"settings.upToDate": "Up to date",
			"settings.updateAvailable": "Version {version} is available",
			"settings.viewOnNpm": "View on npm",
			"row.locked": "This session is running — stop it (or let it finish) before moving it to the bin",
			"row.trash": "Move to recycle bin",
			"row.cancel": "Cancel",
			"row.working": "Working…",
			"sidebar.trash": "Recycle bin",
			"sidebar.trashWithCount": "Recycle bin ({n})",
			"time.justNow": "just now",
			"time.minutes": "{n} min ago",
			"time.hours": "{n} h ago",
			"time.days": "{n} days ago",
			"error.live": "Session is running — stop it (or let it finish), then retry",
			"error.busy": "Session is settling background work; retry in a few seconds",
			"error.held": "Could not release this session safely; queued for the bin on restart",
			"error.already": "That session is already in the recycle bin",
			"error.unknown": "Session record not found (it may already be gone from disk)",
			"error.rm": "File operation failed (files may be locked; retry shortly)",
			"error.storage": "Session storage is temporarily unavailable; retry shortly",
			"error.unavailable": "Required runtime service is missing",
			"error.invalid": "Invalid session id",
			"error.unsupported": "Storage backend does not support this operation, or the session directory could not be proven",
			"error.conflict": "That session already exists and cannot be restored",
			"error.duplicate": "This session is already in the bin, but its folder is still on disk; restore it or permanently delete the bin entry first",
			"error.origin": "Cross-origin request rejected",
			"error.bad-request": "Malformed request",
			"error.too-large": "Request body is too large",
			"error.internal": "Internal error",
			"error.fallback": "Operation failed"
		}
	};

	var ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.2h11"/><path d="M6.4 4.2V3c0-.44.36-.8.8-.8h1.6c.44 0 .8.36.8.8v1.2"/><path d="M4 4.2l.55 8.9c.03.5.45.9.96.9h4.98c.5 0 .93-.4.96-.9L12 4.2"/><path d="M6.6 7v4.4M9.4 7v4.4"/></svg>';
	/** Same slot, same weight: a tick for the terminal "it worked" state. */
	var OK_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.6l3.1 3.1 6.5-7.3"/></svg>';

	// ── settings nav icon ───────────────────────────────────────────────────
	//
	// The shell derives a settings nav glyph from the section id and falls back
	// to a gear for every community id (`ui-settings-general` navIcon); the
	// `settings.section` contract carries `id`/`order`/`label` but no icon. The
	// plugin therefore marks its own nav row in the DOM and paints the bin glyph
	// through a CSS mask: the shell's gear stays untouched for React to own and
	// is hidden only while our marker is present. The SVG is the exact
	// `IconTrashOutlineRegular` geometry at the shell's nav-icon weight (Medium,
	// 1px stroke), so it sits beside the other settings glyphs without looking
	// borrowed or slightly too bold.
	var SETTINGS_NAV_ATTR = "data-sd-settings-nav";
	var NAV_ICON_MASK = "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221%22%3E%3Cpath%20d%3D%22M1.28149%203.88831H14.7187%22%2F%3E%3Cpath%20d%3D%22M5.41602%203.88833V2.47962C5.41602%202.29282%205.52492%202.11366%205.71876%201.98157C5.9126%201.84948%206.17551%201.77527%206.44964%201.77527H9.55053C9.82466%201.77527%2010.0876%201.84948%2010.2814%201.98157C10.4753%202.11366%2010.5842%202.29282%2010.5842%202.47962V3.88833%22%2F%3E%3Cpath%20d%3D%22M2.57349%203.88831L3.19366%2013.2943C3.21937%2013.5502%203.33952%2013.7872%203.53065%2013.9593C3.72178%2014.1313%203.97016%2014.2259%204.22729%2014.2246H11.7728C12.0299%2014.2259%2012.2783%2014.1313%2012.4694%2013.9593C12.6605%2013.7872%2012.7807%2013.5502%2012.8064%2013.2943L13.4266%203.88831%22%2F%3E%3Cpath%20d%3D%22M6.44946%206.98926V11.1238%22%2F%3E%3Cpath%20d%3D%22M9.55054%206.98926V11.1238%22%2F%3E%3C%2Fsvg%3E\")";

	var CSS = [
		".sd-icon{display:inline-flex;align-items:center;flex:none}",
		".sd-dlg-host{position:fixed;inset:0;z-index:2200;pointer-events:none}",
		"@keyframes sd-dlg-fade{from{opacity:0}to{opacity:1}}",
		"@keyframes sd-dlg-in{from{opacity:0;transform:translate(-50%,-48%) scale(.985)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}",
		".sd-dlg-backdrop{position:fixed;inset:0;z-index:2200;background:rgba(8,10,16,.46);pointer-events:auto;animation:sd-dlg-fade .18s ease-out both}",
		".sd-dlg{position:fixed;z-index:2201;left:50%;top:50%;transform:translate(-50%,-50%);width:404px;max-width:calc(100vw - 40px);max-height:calc(100vh - 40px);overflow:auto;background:var(--dsw-alias-bg-overlay,#1c2030);border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.22));border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.28),0 2px 8px rgba(0,0,0,.12);padding:0;pointer-events:auto;animation:sd-dlg-in .18s cubic-bezier(.2,.8,.2,1) both;--sd-dlg-secondary:var(--dsw-alias-label-secondary,#8a93a6);--sd-dlg-secondary:color-mix(in srgb,var(--dsw-alias-label-secondary,#8a93a6) 50%,var(--dsw-alias-label-primary,#e8ecff))}",
		".sd-dlg-head{display:flex;align-items:flex-start;gap:12px;padding:20px 20px 0}",
		".sd-dlg-mark{display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex:none;border-radius:10px;color:var(--dsw-alias-label-primary,#e8ecff);background:rgba(229,160,0,.12);border:1px solid rgba(229,160,0,.20)}",
		".sd-dlg-mark .sd-icon{color:inherit}",
		".sd-dlg-heading{min-width:0;padding-top:1px}",
		".sd-dlg-title{margin:0;font-size:16px;font-weight:600;line-height:1.3;letter-spacing:-.01em;color:var(--dsw-alias-label-primary,#e8ecff);display:flex;align-items:center;gap:0}",
		".sd-dlg-title .sd-icon{color:var(--dsw-alias-state-warn-primary,#e5a000)}",
		".sd-dlg-subtitle{margin-top:3px;font-size:11.5px;line-height:1.45;color:var(--sd-dlg-secondary,#8a93a6)}",
		".sd-dlg-body{padding:16px 20px 0}",
		".sd-dlg-panel{border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18));background:rgba(127,127,127,.065);border-radius:12px;padding:12px 14px}",
		".sd-dlg-overline{font-size:10.5px;font-weight:600;line-height:1.4;letter-spacing:.08em;text-transform:uppercase;color:var(--sd-dlg-secondary,#8a93a6)}",
		".sd-dlg-subject-name{margin-top:4px;font-size:14px;font-weight:600;line-height:1.4;color:var(--dsw-alias-label-primary,#e8ecff);overflow-wrap:anywhere}",
		".sd-dlg-meta{margin:10px 0 0;padding:10px 0 0;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.16));display:grid;gap:7px}",
		".sd-dlg-row{display:grid;grid-template-columns:76px minmax(0,1fr);align-items:baseline;gap:12px}",
		".sd-dlg-label{margin:0;font-size:10.5px;font-weight:600;line-height:1.6;letter-spacing:.06em;text-transform:uppercase;color:var(--sd-dlg-secondary,#8a93a6)}",
		".sd-dlg-value{margin:0;min-width:0;font-size:12.5px;font-weight:500;line-height:1.55;color:var(--dsw-alias-label-primary,#e8ecff);overflow-wrap:anywhere}",
		".sd-dlg-path{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;font-weight:500;line-height:1.55;letter-spacing:-.01em;word-break:break-all}",
		".sd-dlg-badge{display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border-radius:999px;background:rgba(229,160,0,.14);border:1px solid rgba(229,160,0,.24);color:var(--dsw-alias-label-primary,#e8ecff);font-size:11.5px;font-weight:600;line-height:1.55;white-space:nowrap}",
		".sd-dlg-badge-dot{width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-state-warn-primary,#e5a000);flex:none}",
		".sd-dlg-badge-muted{background:rgba(127,127,127,.10);border-color:var(--dsw-alias-border-l1,rgba(127,127,127,.2));color:var(--sd-dlg-secondary,#8a93a6)}",
		".sd-dlg-text{margin:0;padding:10px 12px;border:1px solid rgba(229,160,0,.24);background:rgba(229,160,0,.08);border-radius:10px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-primary,#e8ecff);word-break:break-word}",
		".sd-dlg-note{margin-top:10px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18));background:rgba(127,127,127,.06);border-radius:10px;font-size:11.5px;line-height:1.55;color:var(--sd-dlg-secondary,#8a93a6)}",
		".sd-dlg-note-warn{border-color:rgba(229,160,0,.24);background:rgba(229,160,0,.09);color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-dlg-err{margin-top:10px;padding:8px 10px;border:1px solid rgba(229,72,77,.26);background:rgba(229,72,77,.09);border-radius:10px;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-state-error-primary,#ff8080);word-break:break-word}",
		".sd-dlg-actions{margin-top:18px;display:flex;justify-content:flex-end;gap:8px;padding:14px 20px 16px;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.16))}",
		".sd-dlg .sd-dlg-btn{height:32px;padding:0 14px;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--sd-dlg-secondary,#8a93a6);font-size:12.5px;font-weight:500;cursor:pointer;white-space:nowrap}",
		".sd-dlg .sd-dlg-btn:hover{background:rgba(127,127,127,.08);color:var(--dsw-alias-label-primary,#e8ecff);border-color:transparent}",
		".sd-dlg .sd-dlg-btn:focus-visible{outline:2px solid var(--dsw-alias-label-primary,#e8ecff);outline-offset:2px}",
		".sd-dlg .sd-dlg-btn:disabled{opacity:.5;cursor:default}",
		".sd-dlg .sd-dlg-btn-primary{background:var(--dsw-alias-label-primary,#e8ecff);color:var(--dsw-alias-bg-overlay,#1c2030);font-weight:600;padding:0 16px}",
		".sd-dlg .sd-dlg-btn-primary:hover{background:var(--dsw-alias-label-primary,#e8ecff);color:var(--dsw-alias-bg-overlay,#1c2030);filter:brightness(1.04)}",
		".sd-dlg .sd-dlg-btn-warn{background:var(--dsw-alias-state-warn-primary,#e5a000);border-color:transparent;color:#1b1b1b;font-weight:600}",
		".sd-dlg .sd-dlg-btn-warn:hover{background:var(--dsw-alias-state-warn-primary,#e5a000);color:#1b1b1b;filter:brightness(1.06)}",
		"@media (prefers-reduced-motion:reduce){.sd-dlg,.sd-dlg-backdrop{animation:none}}",
		".sd-dlg-btn{height:28px;padding:0 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.32));background:transparent;color:var(--dsw-alias-label-secondary,#8a93a6);font-size:12px;cursor:pointer;white-space:nowrap}",
		".sd-dlg-btn:hover{color:var(--dsw-alias-label-primary,#e8ecff);border-color:var(--dsw-alias-label-secondary,#8a93a6)}",
		".sd-dlg-btn:disabled{opacity:.55;cursor:default}",
		".sd-dlg-btn-danger{background:var(--dsw-alias-state-error-primary,#e5484d);border-color:transparent;color:#fff;font-weight:600}",
		".sd-dlg-btn-danger:hover{color:#fff;filter:brightness(1.08)}",
		// A completed move is reported by a top-center toast, not a modal (the
		// confirmation is the only click worth demanding; the host's own archive
		// toast is the convention this follows). The hold drives the fade's
		// delay through the custom property, so unmount and fade cannot drift.
		"@keyframes sd-toast-in{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}",
		"@keyframes sd-toast-out{from{opacity:1}to{opacity:0}}",
		".sd-toast{position:fixed;top:18px;left:50%;transform:translate(-50%,0);z-index:2300;display:flex;align-items:center;gap:8px;max-width:min(520px,calc(100vw - 32px));background:var(--dsw-alias-bg-overlay,#1c2030);border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.22));border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.35);padding:10px 14px;animation:sd-toast-in .22s ease-out both,sd-toast-out .8s ease-in var(--sd-toast-hold,6000ms) both;pointer-events:none}",
		".sd-toast .sd-toast-icon{display:flex;flex:none;color:var(--dsw-alias-state-success-primary,#22c55e)}",
		".sd-toast .sd-toast-text{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-primary,#e8ecff);word-break:break-word}",
		".sd-toast .sd-toast-action{pointer-events:auto;flex:none;background:none;border:none;padding:0;font:inherit;font-size:12px;color:var(--dsw-alias-label-primary,#e8ecff);font-weight:600;cursor:pointer;white-space:nowrap;text-decoration:underline}",
		".sd-toast .sd-toast-action:hover{filter:brightness(1.12)}",
		// Moving a session to the bin is reversible, so the confirming button is
		// neutral rather than danger-red — the destructive colour now belongs to
		// the bin's own "delete permanently" action.
		".sd-dlg-btn-primary{background:var(--dsw-alias-bg-overlay-2,rgba(127,127,127,.18));border-color:transparent;color:var(--dsw-alias-label-primary,#e8ecff);font-weight:600}",
		".sd-dlg-btn-primary:hover{color:var(--dsw-alias-label-primary,#e8ecff);filter:brightness(1.12)}",
		// The queued / nothing-located terminals keep the amber warning look: they
		// are neither a success nor a destructive confirmation.
		".sd-dlg-btn-warn{background:var(--dsw-alias-state-warn-primary,#e5a000);border-color:transparent;color:#1b1b1b;font-weight:600}",
		".sd-dlg-btn-warn:hover{color:#1b1b1b;filter:brightness(1.06)}",
		// ── recycle bin ──────────────────────────────────────────────────────
		".sd-trash-entry{display:inline-flex;align-items:center;flex:none}",
		".sd-bin-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;background:transparent;color:var(--dsw-alias-label-secondary,#8a93a6);border-radius:6px;cursor:pointer}",
		".sd-bin-iconbtn:hover{background:var(--dsw-alias-bg-overlay-2,rgba(127,127,127,.14));color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-root{position:fixed;inset:0;z-index:2300;pointer-events:none}",
		".sd-bin-mask{position:fixed;inset:0;z-index:2300;background:rgba(0,0,0,.32);pointer-events:auto}",
		".sd-bin-card{position:fixed;z-index:2301;left:50%;top:50%;transform:translate(-50%,-50%);width:760px;max-width:calc(100vw - 32px);max-height:calc(100vh - 96px);display:flex;flex-direction:column;background:var(--dsw-alias-bg-overlay,#1c2030);border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.22));border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.35);padding:16px;pointer-events:auto}",
		// The shell's Modal card is `min(380px, 100%)` — a third of what a session
		// list needs, and the reason titles used to be squeezed into ellipses. The
		// doubled class raises specificity so the override cannot lose a
		// stylesheet-order race with the shell's own CSS.
		// The menu shape's page follows the shell's own global pages (see
		// `ui-plugin-manager`'s `.page`): the page itself is the scroll container,
		// so a long list uses the ordinary page scrollbar instead of a nested box,
		// and the title uses the shipped page-title metrics (20px / 500 / 28px)
		// so it sits level with 插件 / 自动化任务.
		".sd-bin-page{display:flex;flex-direction:column;align-items:center;height:100%;box-sizing:border-box;padding:0 clamp(24px,4vw,48px) 48px;overflow:auto}",
		// Container queries, not viewport ones: the width this page actually gets
		// depends on the sidebar (280px wide vs a 56px rail), so the row layout has
		// to key off the column, not the window.
		".sd-bin-page-inner{display:flex;flex-direction:column;gap:24px;width:100%;max-width:1080px;padding-top:28px;flex:0 0 auto;container-type:inline-size;container-name:sd-bin}",
		".sd-bin-page-head{display:flex;align-items:center;gap:10px;flex:none;margin:0;font-size:20px;font-weight:500;line-height:28px;color:var(--dsw-alias-label-primary,#e8ecff)}",
		// The count reads as a quiet pill next to the heading, not as a second title.
		".sd-bin-page-head .sd-bin-head-count{margin:0;padding:2px 9px;border-radius:999px;background:var(--dsw-alias-bg-overlay-2,rgba(127,127,127,.12));font-size:12px;font-weight:400;line-height:18px;color:var(--dsw-alias-label-secondary,#8a93a6)}",
		// The dialog caps its list against the viewport; a page lets the list grow
		// and scrolls as a document, so neither the body nor the list may keep a
		// scroll container of its own (`overflow:auto` there shows a second
		// scrollbar inside the page's own one).
		".sd-bin-page .sd-bin-list{max-height:none;overflow:visible;display:flex;flex-direction:column}",
		".sd-bin-page .sd-bin-body{overflow:visible}",
		// ── page rows ────────────────────────────────────────────────────────
		// Three tiers per entry: title (15/600, primary), meta (12, secondary),
		// full id (11 mono, tertiary). The id is never truncated here — a page has
		// the width for it, and a shortened id is useless when you need to name the
		// session in a bug report. `display:contents` lifts the main column's
		// children into the row grid so title and meta can take different columns.
		".sd-bin-page .sd-bin-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;grid-template-areas:\"title title actions\" \"meta id actions\";column-gap:24px;row-gap:6px;align-items:start;padding:14px;border-radius:10px;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.14))}",
		".sd-bin-page .sd-bin-row:last-child{border-bottom:none}",
		".sd-bin-page .sd-bin-row:hover{background:var(--dsw-alias-bg-overlay-2,rgba(127,127,127,.08))}",
		".sd-bin-page .sd-bin-row-main{display:contents}",
		".sd-bin-page .sd-bin-row-title{grid-area:title;font-size:15px;font-weight:600;line-height:22px;color:var(--dsw-alias-label-primary,#e8ecff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
		".sd-bin-page .sd-bin-row-meta{grid-area:meta;margin:0;display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#8a93a6)}",
		".sd-bin-page .sd-bin-row-meta > span{max-width:none;white-space:normal;overflow-wrap:anywhere;font-size:inherit;color:inherit}",
		".sd-bin-page .sd-bin-row-meta > span + span::before{content:\"·\";margin-right:12px;color:var(--dsw-alias-label-tertiary,#77808f)}",
		".sd-bin-page .sd-bin-row-id{grid-area:id;justify-self:end;align-self:center;display:flex;align-items:baseline;gap:6px;max-width:100%;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary,#77808f);word-break:break-all;text-align:right}",
		".sd-bin-page .sd-bin-row-id-label{flex:none;font-size:9px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;opacity:.65}",
		".sd-bin-page .sd-bin-row-id-value{min-width:0}",
		".sd-bin-page .sd-bin-row-actions{grid-area:actions;align-self:center;flex:none}",
		// Narrow column (sidebar expanded on a laptop, or a split window): drop to
		// one column, left-align the id and move the actions under the text. 780px is
		// where the title starts losing to the id + button columns (~275 + ~180 + gaps).
		"@container sd-bin (max-width:780px){.sd-bin-page .sd-bin-row{grid-template-columns:minmax(0,1fr);grid-template-areas:\"title\" \"meta\" \"id\" \"actions\";row-gap:6px}.sd-bin-page .sd-bin-row-id{justify-self:start;text-align:left}.sd-bin-page .sd-bin-row-actions{justify-self:start;margin-top:4px}}",
		// A page lists many rows, so the destructive action is a quiet red label
		// until hovered: 26 filled red buttons would out-shout every title. The
		// confirmation strip and the dialog keep the filled treatment.
		".sd-bin-page .sd-bin-row-actions .sd-dlg-btn-danger{background:transparent;border-color:transparent;color:var(--dsw-alias-state-error-primary,#e5484d);font-weight:500}",
		".sd-bin-page .sd-bin-row-actions .sd-dlg-btn-danger:hover{background:rgba(229,72,77,.12);color:var(--dsw-alias-state-error-primary,#e5484d)}",
		// A page has a whole column of free space; the dialog's 30px padding would
		// leave the empty state glued to the head. `calc` keeps the footer near the
		// bottom of the viewport instead of floating in the middle of it.
		".sd-bin-page .sd-bin-empty,.sd-bin-page .sd-bin-status{min-height:calc(100vh - 220px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}",
		".sd-bin-glyph{display:inline-flex;align-items:center;justify-content:center}",
		// The shell's Modal card is `min(380px, 100%)` — a third of what a session
		// list needs, and the reason titles used to be squeezed into ellipses. The
		// doubled class raises specificity so the override cannot lose a
		// stylesheet-order race with the shell's own CSS.
		".sd-bin-modal.sd-bin-modal{width:min(760px,100%)}",
		".sd-bin-head .sd-icon{color:var(--dsw-alias-label-secondary,#8a93a6)}",
		".sd-bin-head-close:hover{background:var(--dsw-alias-bg-overlay-2,rgba(127,127,127,.14));color:var(--dsw-alias-label-primary,#e8ecff)}",
		// The panel body has to own a layout context, or the list below has no
		// definite height to overflow against: as a plain block child of the card
		// it would size itself to its own content, `flex:1 1 auto` on the list
		// would be inert, and rows past the fold would simply be clipped instead
		// of scrollable. Being the card's shrinkable flex item (`min-height:0` is
		// what actually allows it to be shorter than its content) is what passes
		// a real height budget down to the list.
		".sd-bin-body{display:flex;flex-direction:column;min-height:0;flex:1 1 auto;overflow:hidden}",
		// `min-height` keeps a short list from collapsing to nothing; `max-height`
		// is the seatbelt for hosts whose Modal caps its card without handing the
		// constraint down to our children — the shell's own card stops at 380px,
		// but that bound does not necessarily reach this node. 280px is the room
		// reserved off a full viewport for everything that must stay visible with
		// the list: the card padding, the head row, the footer and any notice or
		// confirm strip.
		".sd-bin-list{margin-top:10px;min-height:56px;max-height:calc(100vh - 280px);overflow:auto;overscroll-behavior:contain;flex:1 1 auto}",
		".sd-bin-row{display:flex;align-items:flex-start;gap:10px;padding:8px 4px;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18))}",
		".sd-bin-row:last-child{border-bottom:none}",
		".sd-bin-row-main{flex:1 1 auto;min-width:0}",
		// One long project path must not turn a row into three lines.
		".sd-bin-row-meta > span{max-width:26ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
		".sd-bin-row-warn{margin-top:4px;font-size:11px;color:var(--dsw-alias-state-warn-primary,#e5a000)}",
		".sd-bin-row-err{margin-top:4px;font-size:11px;color:var(--dsw-alias-state-error-primary,#ff8080);word-break:break-word}",
		".sd-bin-empty{padding:30px 12px;text-align:center;font-size:12px;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-status{padding:16px 12px;text-align:center;font-size:12px;color:var(--dsw-alias-label-secondary,#8a93a6)}",
		".sd-bin-notice{margin-top:8px;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary,#8a93a6)}",
		".sd-bin-error{margin-top:8px;font-size:11px;line-height:1.6;color:var(--dsw-alias-state-error-primary,#ff8080);word-break:break-word}",
		".sd-bin-confirm{margin-top:8px;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;background:rgba(229,72,77,.12);font-size:11px;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-confirm-text{flex:1 1 auto;line-height:1.6;word-break:break-word}",
		// Stats + policy take a full row of their own, so a narrow modal never
		// breaks a phrase in half; the action row follows.
		".sd-bin-footer-left{flex:1 1 100%;min-width:0;line-height:1.7}",
		".sd-bin-policy-btn:hover{color:var(--dsw-alias-label-primary,#e8ecff);text-decoration:underline}",
		// A quiet chevron is the affordance: a dotted underline at 11px reads as
		// clutter rather than as "this goes somewhere".
		".sd-bin-policy-chevron{margin-left:2px;font-size:10px;opacity:.7}",
		// ── recycle bin: visual refresh, same language as the move dialog ─────
		// The structural `.sd-bin-body` / `.sd-bin-list` rules above are read by
		// client-bin.test.mjs and stay untouched; this block only adds type,
		// surface and spacing. A 50% secondary mix keeps 10–12px labels above
		// 4.5:1 in both themes, exactly like the move dialog.
		".sd-bin-card,.sd-bin-modal,.sd-bin-page{--sd-bin-secondary:var(--dsw-alias-label-secondary,#8a93a6);--sd-bin-secondary:color-mix(in srgb,var(--dsw-alias-label-secondary,#8a93a6) 50%,var(--dsw-alias-label-primary,#e8ecff))}",
		".sd-bin-card{border-radius:16px;padding:0;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.30),0 2px 8px rgba(0,0,0,.12)}",
		".sd-bin-card .sd-bin-head{padding:18px 20px 0}",
		".sd-bin-card .sd-bin-body{padding:0 20px}",
		".sd-bin-card .sd-bin-footer{padding-bottom:18px}",
		".sd-bin-head{display:flex;align-items:flex-start;gap:12px;font-size:16px;font-weight:600;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-head-mark{display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex:none;border-radius:10px;color:var(--dsw-alias-label-primary,#e8ecff);background:rgba(229,160,0,.12);border:1px solid rgba(229,160,0,.20)}",
		".sd-bin-head-mark .sd-icon{color:inherit}",
		".sd-bin-head-text{min-width:0;flex:1 1 auto;padding-top:1px}",
		".sd-bin-head-overline{font-size:10.5px;font-weight:600;line-height:1.4;letter-spacing:.08em;text-transform:uppercase;color:var(--sd-bin-secondary)}",
		".sd-bin-head-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:3px}",
		".sd-bin-head-title{font-size:16px;font-weight:600;line-height:1.3;letter-spacing:-.01em;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-head-sub{margin-top:3px;font-size:11.5px;line-height:1.45;color:var(--sd-bin-secondary)}",
		".sd-bin-head-count{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;background:rgba(127,127,127,.10);border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18));font-size:10.5px;font-weight:600;line-height:1;color:var(--sd-bin-secondary);white-space:nowrap}",
		".sd-bin-head-close{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;flex:none;padding:0;border:none;border-radius:7px;background:transparent;color:var(--sd-bin-secondary);font-size:15px;line-height:1;cursor:pointer}",
		".sd-bin-head-close:hover{background:rgba(127,127,127,.12);color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-modal.sd-bin-modal{width:min(760px,100%);max-height:calc(100vh - 48px);border-radius:16px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.22));box-shadow:0 24px 64px rgba(0,0,0,.30),0 2px 8px rgba(0,0,0,.12);overflow:hidden}",
		".sd-bin-modal.sd-bin-modal h2{font-size:16px;font-weight:600;line-height:1.3;letter-spacing:-.01em}",
		".sd-bin-modal.sd-bin-modal p{font-size:11.5px;line-height:1.45;color:var(--sd-bin-secondary)}",
		".sd-bin-list{display:flex;flex-direction:column;gap:8px;margin-top:12px;padding:2px}",
		".sd-bin-row{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:\"title actions\" \"meta actions\" \"id actions\";column-gap:16px;row-gap:0;align-items:start;padding:12px 12px 11px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18));border-radius:12px;background:rgba(127,127,127,.045)}",
		".sd-bin-row:hover{background:rgba(127,127,127,.07);border-color:var(--dsw-alias-border-l2,rgba(127,127,127,.30))}",
		".sd-bin-row-main{display:contents}",
		".sd-bin-row-title{grid-area:title;font-size:14px;font-weight:600;line-height:1.45;letter-spacing:-.005em;color:var(--dsw-alias-label-primary,#e8ecff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
		".sd-bin-row-meta{grid-area:meta;margin-top:5px;display:flex;flex-wrap:wrap;gap:5px 12px;font-size:12px;line-height:1.5;color:var(--sd-bin-secondary)}",
		".sd-bin-row-meta > span{max-width:none;overflow:visible;white-space:nowrap;font-size:inherit;color:inherit}",
		".sd-bin-field{display:inline-flex;align-items:baseline;gap:5px;min-width:0;max-width:100%}",
		".sd-bin-field-label{flex:none;font-size:10px;font-weight:600;line-height:1.5;letter-spacing:.06em;text-transform:uppercase;color:var(--sd-bin-secondary)}",
		".sd-bin-field-value{min-width:0;font-size:12px;font-weight:500;line-height:1.5;color:var(--dsw-alias-label-primary,#e8ecff);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
		".sd-bin-field-path .sd-bin-field-value{max-width:34ch;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;font-weight:500;letter-spacing:-.01em}",
		".sd-bin-row-id{grid-area:id;display:flex;align-items:baseline;gap:6px;margin-top:5px;max-width:100%;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary,#77808f);word-break:break-all}",
		".sd-bin-row-id-label{flex:none;font-size:9px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;opacity:.75}",
		".sd-bin-row-id-value{min-width:0}",
		".sd-bin-row-warn,.sd-bin-row-err{grid-column:1/-1;margin-top:6px;font-size:11.5px;line-height:1.5}",
		".sd-bin-row-warn{display:inline-flex;align-items:center;gap:5px;justify-self:start;padding:2px 8px;border-radius:999px;background:rgba(229,160,0,.12);border:1px solid rgba(229,160,0,.22);color:var(--dsw-alias-label-primary,#e8ecff);font-size:10.5px;font-weight:600}",
		".sd-bin-row-warn-dot{width:5px;height:5px;flex:none;border-radius:50%;background:var(--dsw-alias-state-warn-primary,#e5a000)}",
		".sd-bin-row-err{color:var(--dsw-alias-state-error-primary,#ff8080);word-break:break-word}",
		".sd-bin-row-actions{grid-area:actions;display:flex;align-items:center;gap:4px;align-self:center;flex:none}",
		".sd-bin-row-actions .sd-dlg-btn{height:30px;padding:0 10px;border-radius:8px;border-color:transparent;background:transparent;color:var(--sd-bin-secondary);font-size:11.5px;font-weight:500}",
		".sd-bin-row-actions .sd-dlg-btn:hover{background:rgba(127,127,127,.10);border-color:transparent;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-row-actions .sd-dlg-btn-danger{background:transparent;border-color:transparent;color:var(--dsw-alias-state-error-primary,#e5484d);font-weight:500}",
		".sd-bin-row-actions .sd-dlg-btn-danger:hover{background:rgba(229,72,77,.12);color:var(--dsw-alias-state-error-primary,#e5484d);filter:none}",
		".sd-bin-confirm{margin-top:10px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border:1px solid rgba(229,72,77,.24);border-radius:10px;background:rgba(229,72,77,.09);font-size:11.5px;line-height:1.55}",
		".sd-bin-confirm .sd-dlg-btn{height:28px;font-size:11.5px}",
		".sd-bin-footer{margin-top:12px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.16));display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:11px;color:var(--sd-bin-secondary)}",
		".sd-bin-footer-left{flex:1 1 auto;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;line-height:1.6}",
		".sd-bin-footer-hint{color:var(--sd-bin-secondary)}",
		".sd-bin-footer-actions{display:flex;align-items:center;gap:8px;flex:none;margin-left:auto}",
		".sd-bin-link{height:24px;padding:0 2px;border:none;background:transparent;color:var(--dsw-alias-state-error-primary,#e5484d);font-size:11.5px;font-weight:500;cursor:pointer;white-space:nowrap}",
		".sd-bin-policy-btn{padding:0;border:none;background:transparent;color:inherit;font-size:11px;cursor:pointer}",
		".sd-bin-policy-chip{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border:1px solid rgba(229,160,0,.28);border-radius:999px;background:rgba(229,160,0,.10);color:var(--dsw-alias-label-primary,#e8ecff);font-size:10.5px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer}",
		".sd-bin-policy-chip:hover{background:rgba(229,160,0,.16);color:var(--dsw-alias-label-primary,#e8ecff);text-decoration:none}",
		".sd-bin-policy-chip.is-off{border-color:var(--dsw-alias-border-l1,rgba(127,127,127,.18));background:rgba(127,127,127,.08);color:var(--sd-bin-secondary)}",
		".sd-bin-policy-chip.is-off:hover{background:rgba(127,127,127,.12)}",
		".sd-bin-policy-dot{width:5px;height:5px;flex:none;border-radius:50%;background:var(--dsw-alias-state-warn-primary,#e5a000)}",
		".sd-bin-policy-chip .sd-bin-policy-chevron{margin-left:1px;font-size:11px;opacity:.6}",
		".sd-bin-empty{padding:44px 12px 40px;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-empty-hint{max-width:64ch;margin:6px auto 0;font-size:11.5px;line-height:1.6;color:var(--sd-bin-secondary)}",
		".sd-bin-status{padding:28px 12px;font-size:12px;color:var(--sd-bin-secondary)}",
		".sd-bin-notice,.sd-bin-error{margin-top:10px;padding:8px 10px;border-radius:9px;font-size:11.5px;line-height:1.55}",
		".sd-bin-notice{border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18));background:rgba(127,127,127,.06);color:var(--sd-bin-secondary)}",
		".sd-bin-error{border:1px solid rgba(229,72,77,.24);background:rgba(229,72,77,.08);color:var(--dsw-alias-state-error-primary,#ff8080);word-break:break-word}",
		".sd-bin-more{height:30px;margin-top:8px;border-radius:9px;font-size:11.5px;border-color:var(--dsw-alias-border-l2,rgba(127,127,127,.30));color:var(--sd-bin-secondary)}",
		// ── page header and page rows ───────────────────────────────────────
		".sd-bin-page{padding:0 clamp(24px,4vw,48px) 52px}",
		".sd-bin-page-inner{max-width:1040px;gap:18px;padding-top:30px}",
		".sd-bin-page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin:0;font-size:inherit;font-weight:400;line-height:normal;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-bin-page-head-main{min-width:0;flex:1 1 auto}",
		".sd-bin-page-eyebrow{font-size:10.5px;font-weight:600;line-height:1.4;letter-spacing:.08em;text-transform:uppercase;color:var(--sd-bin-secondary)}",
		".sd-bin-page-title-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:4px}",
		".sd-bin-page-title{font-size:20px;font-weight:500;line-height:28px;letter-spacing:-.01em;color:var(--dsw-alias-label-primary,#e8ecff);margin:0}",
		".sd-bin-page-sub{margin:6px 0 0;max-width:62ch;font-size:12px;line-height:1.6;color:var(--sd-bin-secondary)}",
		".sd-bin-page-head-aside{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end;padding-bottom:3px}",
		".sd-bin-page-size{display:inline-flex;align-items:baseline;gap:5px;white-space:nowrap}",
		".sd-bin-page-size-label{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--sd-bin-secondary)}",
		".sd-bin-page-size-value{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary,#e8ecff);font-variant-numeric:tabular-nums}",
		".sd-bin-page-head .sd-bin-head-count{height:20px;padding:0 8px;border-radius:999px;background:rgba(127,127,127,.10);border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18));font-size:10.5px;font-weight:600;line-height:1;color:var(--sd-bin-secondary)}",
		".sd-bin-page-body{display:flex;flex-direction:column;min-width:0}",
		".sd-bin-page .sd-bin-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:\"title actions\" \"meta actions\" \"id actions\";column-gap:20px;row-gap:0;align-items:start;padding:14px 16px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18));border-radius:12px;background:rgba(127,127,127,.04)}",
		".sd-bin-page .sd-bin-row:hover{background:rgba(127,127,127,.065);border-color:var(--dsw-alias-border-l2,rgba(127,127,127,.30))}",
		".sd-bin-page .sd-bin-row-title{grid-area:title;font-size:15px;font-weight:600;line-height:22px}",
		".sd-bin-page .sd-bin-row-meta{grid-area:meta;margin-top:6px;gap:4px 14px;font-size:12px;line-height:18px}",
		".sd-bin-page .sd-bin-row-meta > span + span::before{content:none;margin:0}",
		".sd-bin-page .sd-bin-row-id{grid-area:id;justify-self:start;text-align:left;margin-top:6px;font-size:11px;line-height:16px}",
		".sd-bin-page .sd-bin-row-actions{grid-area:actions;justify-self:end;align-self:center;margin-top:0}",
		".sd-bin-page .sd-bin-row-warn,.sd-bin-page .sd-bin-row-err{grid-column:1/-1}",
		"@container sd-bin (max-width:780px){.sd-bin-page-head{align-items:flex-start;flex-direction:column;gap:12px}.sd-bin-page-head-aside{justify-content:flex-start;padding-bottom:0}.sd-bin-page .sd-bin-row{grid-template-columns:minmax(0,1fr);grid-template-areas:\"title\" \"meta\" \"id\" \"actions\";row-gap:0}.sd-bin-page .sd-bin-row-actions{grid-row:auto;justify-self:start;margin-top:8px}}",
		// ── settings page ────────────────────────────────────────────────────
		".sd-set{display:flex;flex-direction:column;gap:0;max-width:760px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-set-heading{margin:0;font-size:18px;font-weight:600;line-height:26px}",
		".sd-set-stats{margin:6px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary,#8a93a6))}",
		".sd-set-row{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:14px 0;border-top:.5px solid var(--dsw-alias-border-l3,var(--dsw-alias-border-l1,rgba(127,127,127,.18)))}",
		".sd-set-row-main{display:flex;flex-direction:column;gap:2px;flex:1 1 220px;min-width:0}",
		".sd-set-label{font-size:14px;line-height:22px;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-set-hint{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary,#8a93a6))}",
		".sd-set-control{flex:none;display:flex;align-items:center;gap:8px;margin-left:auto;padding-top:2px}",
		".sd-set-segment{display:inline-flex;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.32));border-radius:8px;overflow:hidden}",
		".sd-set-segment-btn{height:28px;padding:0 12px;border:none;background:transparent;color:var(--dsw-alias-label-secondary,#8a93a6);font-size:12px;cursor:pointer;white-space:nowrap}",
		".sd-set-segment-btn + .sd-set-segment-btn{border-left:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18))}",
		".sd-set-segment-btn[aria-pressed=true]{background:var(--dsw-alias-bg-overlay-2,rgba(127,127,127,.18));color:var(--dsw-alias-label-primary,#e8ecff);font-weight:600}",
		".sd-set-segment-btn:disabled{opacity:.55;cursor:default}",
		".sd-set-number{width:76px;height:28px;padding:0 8px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.32));background:transparent;color:var(--dsw-alias-label-primary,#e8ecff);font-size:12px}",
		".sd-set-number:disabled{opacity:.55}",
		".sd-set-switch{position:relative;width:36px;height:20px;padding:0;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.32));background:transparent;cursor:pointer}",
		".sd-set-switch span{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-label-secondary,#8a93a6);transition:left .12s ease}",
		".sd-set-switch[aria-checked=true]{background:var(--dsw-alias-state-success-primary,#22c55e);border-color:transparent}",
		".sd-set-switch[aria-checked=true] span{left:18px;background:#fff}",
		".sd-set-switch:disabled{opacity:.55;cursor:default}",
		".sd-set-actions{margin-top:8px;padding-top:16px;border-top:.5px solid var(--dsw-alias-border-l3,var(--dsw-alias-border-l1,rgba(127,127,127,.18)));display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
		".sd-set-notice{margin-top:12px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#8a93a6)}",
		".sd-set-error{margin-top:12px;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary,#ff8080)}",
		// The footer closes the page: version (from the host, not this bundle) and
		// the npm update check, separated from the controls by a rule.
		".sd-set-about{margin-top:24px;padding-top:12px;border-top:.5px solid var(--dsw-alias-border-l3,var(--dsw-alias-border-l1,rgba(127,127,127,.18)));display:flex;flex-direction:column;gap:4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary,#8a93a6))}",
		".sd-set-version{font-variant-numeric:tabular-nums}",
		".sd-set-link{color:var(--dsw-alias-brand-primary,#4c8dff);text-decoration:none}",
		".sd-set-link:hover{text-decoration:underline}",
		// The settings nav glyph: hide the shell's gear and paint the bin in its
		// place. Both rules only apply while the marker below is present.
		// 0.2.1 and earlier hang the `<svg>` straight off the button; 0.2.2
		// wraps it in `<span class="navIcon" aria-hidden="true">`, which the
		// second selector covers. No version branching needed.
		"[data-sd-settings-nav=\"trash\"] > svg," +
		"[data-sd-settings-nav=\"trash\"] > span[aria-hidden=\"true\"]{display:none}",
		"[data-sd-settings-nav=\"trash\"]::before{content:\"\";flex:none;width:16px;height:16px;background-color:currentColor;-webkit-mask:" + NAV_ICON_MASK + " center/16px 16px no-repeat;mask:" + NAV_ICON_MASK + " center/16px 16px no-repeat}",
		".sd-bin-link:hover{text-decoration:underline}",
		".sd-bin-more{display:block;width:100%;height:26px;margin-top:8px;border-radius:8px;border:1px dashed var(--dsw-alias-border-l2,rgba(127,127,127,.32));background:transparent;color:var(--dsw-alias-label-secondary,#8a93a6);font-size:11px;cursor:pointer}",
		".sd-bin-more:hover{color:var(--dsw-alias-label-primary,#e8ecff)}",
		// The retention picker mirrors the shell's General-settings dropdown: a
		// filled pill trigger, and a menu card painted with the menu-surface token
		// (never the UA's own option list, whose white popup is unreadable in dark).
		".sd-set-select{position:relative;display:inline-flex;align-items:center}",
		".sd-set-trigger{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border:none;border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-module-platform,rgba(127,127,127,.14));color:var(--dsw-alias-label-primary,#e8ecff);font:inherit;font-size:13px;line-height:20px;cursor:pointer}",
		".sd-set-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.18))}",
		".sd-set-trigger[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.18))}",
		".sd-set-trigger:disabled{opacity:.55;cursor:default}",
		".sd-set-trigger:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,var(--dsw-alias-brand-primary,#4c8dff));outline-offset:2px}",
		".sd-set-chevron{flex:none;width:12px;height:12px;color:var(--dsw-alias-label-secondary,#8a93a6)}",
		// The menu fill token is translucent (the shell blurs what is behind the card),
		// so it is layered over the module surface: an opaque card keeps the rows below
		// from ghosting through when the backdrop filter is unavailable.
		".sd-set-list{position:absolute;top:calc(100% + 4px);right:0;z-index:1100;box-sizing:border-box;display:flex;flex-direction:column;min-width:136px;max-width:min(360px,calc(100vw - 24px));padding:4px;border:0;border-radius:var(--dsw-radius-lg,16px);background-color:var(--dsw-alias-bg-module-platform,#fff);background-image:linear-gradient(var(--dsw-menu-surface-fill,rgba(255,255,255,0)),var(--dsw-menu-surface-fill,rgba(255,255,255,0)));box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.28));-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter,none);backdrop-filter:var(--dsw-menu-backdrop-filter,none)}",
		".sd-set-option{display:flex;align-items:center;gap:8px;width:100%;min-height:30px;padding:4px 8px;border:none;border-radius:var(--dsw-radius-md,12px);background:transparent;color:var(--dsw-alias-label-primary,#e8ecff);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer}",
		".sd-set-option:hover:not(:disabled),.sd-set-option:focus-visible{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.18));outline:none}",
		".sd-set-option-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
		".sd-set-check{flex:none;width:14px;height:14px;opacity:0;color:var(--dsw-alias-label-primary,#e8ecff)}",
		".sd-set-option[aria-selected=true] .sd-set-check{opacity:1}",
		".sd-set-row[data-inactive=true] .sd-set-label{color:var(--dsw-alias-label-secondary,#8a93a6)}",
		".sd-set-segment-btn:hover:not(:disabled){color:var(--dsw-alias-label-primary,#e8ecff)}"
	].join("\n");

	function insertStyles() {
		var tagId = "dsh-session-recycle-bin/panel.css";
		if (typeof document === "undefined") return function () {};
		var existing = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]");
		if (existing !== null) return function () {};
		var tag = document.createElement("style");
		tag.dataset.plugin = "dsh-session-recycle-bin";
		tag.dataset.pluginCss = tagId;
		tag.textContent = CSS;
		document.head.appendChild(tag);
		return function () { tag.remove(); };
	}

	// ── recycle-bin helpers ──────────────────────────────────────────────────
	//
	// The bin is a modal over the app, so it owns its own state instead of
	// living in a slot store: one module-level store, subscribed by the sidebar
	// entry (for the count in its tooltip) and by the panel itself.

	/** Entries shown before the panel offers "load more". */
	var BIN_PAGE_SIZE = 50;
	/** Sidebar anchor labels, in priority order (the add-workspace icon first). */
	var TRASH_ANCHOR_LABELS = [
		["添加工作区", "Add workspace"],
		["视图选项", "View options"]
	];

	/**
	 * The id the sidebar's global panel list keys our row by, and the key the
	 * `main` slot dispatches to. One value for both: `layout.selectPanel(id)`
	 * throws unless a `main` panel is registered under exactly this key.
	 */
	var TRASH_PANEL_ID = "session-purge-trash";
	/** Sits after the shipped global panels (plugins = 0, schedules = 10). */
	var TRASH_PANEL_ORDER = 20;

	/** 12.4 MB / 812 KB — no locale-dependent formatting surprises. */
	function formatBytes(bytes) {
		if (typeof bytes !== "number" || !isFinite(bytes) || bytes <= 0) return "0 B";
		var units = ["B", "KB", "MB", "GB", "TB"];
		var value = bytes;
		var unit = 0;
		while (value >= 1024 && unit < units.length - 1) {
			value = value / 1024;
			unit++;
		}
		var text = unit === 0
			? String(Math.round(value))
			: value.toFixed(1).replace(/\.0$/, "");
		return text + " " + units[unit];
	}

	/** "删除于 3 天前" — the relative half of an entry's timestamps. */
	function formatRelativeTime(iso, now) {
		var at = typeof iso === "string" ? Date.parse(iso) : NaN;
		if (!isFinite(at)) return "";
		var reference = typeof now === "number" ? now : Date.now();
		var seconds = Math.max(0, Math.floor((reference - at) / 1000));
		if (seconds < 60) return tr("time.justNow");
		if (seconds < 3600) return tr("time.minutes", { n: Math.floor(seconds / 60) });
		if (seconds < 86400) return tr("time.hours", { n: Math.floor(seconds / 3600) });
		return tr("time.days", { n: Math.floor(seconds / 86400) });
	}

	function shortSessionId(id) {
		if (typeof id !== "string") return "";
		return id.length > 16 ? id.slice(0, 16) + "…" : id;
	}

	/** The row title: the captured display title, or a neutral placeholder. */
	function displayTitle(entry) {
		if (entry !== null && entry !== undefined &&
			typeof entry.title === "string" && entry.title.trim() !== "") {
			return entry.title;
		}
		return tr("bin.untitled");
	}

	/** Minimal external store: actions replace state, components re-render. */
	function createStore(initial) {
		var state = initial;
		var listeners = [];
		return {
			get: function () { return state; },
			set: function (patch) {
				state = Object.assign({}, state, patch);
				var current = listeners.slice();
				for (var i = 0; i < current.length; i++) {
					try { current[i](); } catch (e) {}
				}
			},
			subscribe: function (listener) {
				listeners.push(listener);
				return function () {
					listeners = listeners.filter(function (candidate) { return candidate !== listener; });
				};
			}
		};
	}

	function useStore(store) {
		var pair = React.useState(store.get());
		var setState = pair[1];
		React.useEffect(function () {
			setState(store.get());
			return store.subscribe(function () { setState(store.get()); });
		}, [store]);
		return pair[0];
	}

	/** The one bin state every surface reads. */
	var binStore = createStore({
		open: false,
		phase: "idle",          // idle | loading | ready | failed
		entries: [],
		totalBytes: 0,
		settings: null,
		sweep: null,
		notice: null,
		error: null,
		visible: BIN_PAGE_SIZE,
		busyId: null,
		rowErrors: {},
		confirm: null           // { kind: 'purge' | 'empty', id?, name?, busy?, error? }
	});

	/** The retention line shown in the panel footer and the confirm dialog. */
	function binPolicyText() {
		var settings = binStore.get().settings;
		if (settings === null || settings === undefined) return null;
		if (settings.autoClean !== true || !(settings.retentionDays > 0)) return tr("bin.policyOff");
		return tr("bin.policyOn", { days: settings.retentionDays });
	}

	/**
	 * Re-baseline the host-authoritative session list, so a restored session
	 * appears (and a trashed one disappears) without a page reload. `refresh()`
	 * only exists on newer shells; a missing one is reported to the caller as
	 * null, which the caller turns into the "refresh the page" hint.
	 */
	function refreshSessions() {
		try {
			if (sessionsService !== null && typeof sessionsService.refresh === "function") {
				return sessionsService.refresh() || null;
			}
		} catch (e) {}
		return null;
	}

	/** One JSON request against this plugin's own host routes. */
	function binRequest(path, options) {
		var init = Object.assign({ cache: "no-store" }, options || {});
		if (init.body !== undefined && init.headers === undefined) {
			init.headers = { "content-type": "application/json" };
		}
		return fetch(path, init).then(function (response) {
			return response.json().catch(function () { return null; }).then(function (body) {
				return { status: response.status, body: body };
			});
		});
	}

	/** Error text for one refusal code, never the raw key. */
	function binErrorText(code) {
		return tr("error." + (typeof code === "string" && code !== "" ? code : "fallback"));
	}

	/** Load (or reload) the bin contents and the policy that governs them. */
	function refreshBin() {
		// Only a cold load shows the loading line; an in-place refresh keeps the list
		// on screen. (Setting the same phase again still emitted a snapshot and re-rendered.)
		if (binStore.get().phase === "idle") binStore.set({ phase: "loading" });
		return binRequest("/session-purge/trash").then(function (result) {
			var body = result.body;
			if (result.status !== 200 || body === null || body.ok !== true) {
				binStore.set({ phase: "failed", error: tr("bin.loadFailed") });
				return;
			}
			var previousSweep = binStore.get().sweep;
			var notice = null;
			// The host sweeps on its own schedule: report what it removed while
			// the panel was closed instead of silently changing the list.
			if (previousSweep !== null && body.sweep !== undefined && body.sweep !== null &&
				typeof body.sweep.lastSweepAt === "number" &&
				typeof previousSweep.lastSweepAt === "number" &&
				body.sweep.lastSweepAt > previousSweep.lastSweepAt &&
				body.sweep.lastSweepRemoved > 0) {
				notice = tr("bin.swept", { n: body.sweep.lastSweepRemoved });
			}
			binStore.set({
				phase: "ready",
				entries: Array.isArray(body.entries) ? body.entries : [],
				totalBytes: typeof body.totalBytes === "number" ? body.totalBytes : 0,
				settings: body.settings !== undefined ? body.settings : null,
				sweep: body.sweep !== undefined ? body.sweep : null,
				error: null,
				notice: notice !== null ? notice : binStore.get().notice
			});
			rememberVersion(body);
		}, function () {
			binStore.set({ phase: "failed", error: tr("bin.loadFailed") });
		});
	}

	/**
	 * Which entry shape a settings payload asks for. Pure, so the closed set
	 * (`icon` | `menu`) is pinned by the regression suite rather than by a DOM.
	 * @returns `"menu"` or `"icon"`; anything else is the shipped icon shape.
	 */
	function placementOf(settings) {
		return settings !== null && settings !== undefined && settings.entryPlacement === "menu"
			? "menu"
			: "icon";
	}

	/**
	 * Which entry shape the user picked. Read off the live settings rather than a
	 * captured copy: the two stores hold the same host payload, and either may be
	 * the one that has been refreshed most recently.
	 */
	function entryPlacement() {
		var fromSettings = settingsStore.get().settings;
		var settings = fromSettings !== null && fromSettings !== undefined
			? fromSettings
			: binStore.get().settings;
		return placementOf(settings);
	}

	/** The slots service, read live (null on a shell that does not ship one). */
	function liveSlots() {
		try {
			if (ctxRef !== null && typeof ctxRef.get === "function") {
				return ctxRef.get("slots") || null;
			}
		} catch (e) {}
		return null;
	}

	/** The layout service, read live (see `liveLocale` for why it is not cached). */
	function liveLayout() {
		try {
			if (ctxRef !== null && typeof ctxRef.get === "function") {
				return ctxRef.get("layout") || null;
			}
		} catch (e) {}
		return null;
	}

	/** The bin glyph at the size the anchor asks for (the panel row passes 16/18). */
	function iconMarkup(size) {
		var edge = size === 18 ? 18 : 16;
		return ICON.replace('width="16" height="16"', 'width="' + edge + '" height="' + edge + '"');
	}

	/**
	 * Open the bin wherever the current placement says it lives.
	 *
	 * Menu mode selects the sidebar's own panel; if that registration is missing
	 * (a shell that does not declare the slot) the select throws and the dialog
	 * below still works — the entry is never a dead end.
	 */
	function openTrashPanel() {
		if (entryPlacement() === "menu") {
			var layout = liveLayout();
			if (layout !== null && typeof layout.selectPanel === "function") {
				try {
					layout.selectPanel(TRASH_PANEL_ID);
					void refreshBin();
					return;
				} catch (e) {
					// Fall through: the dialog is the degraded-but-working shape.
				}
			}
		}
		binStore.set({ open: true, confirm: null, notice: null, rowErrors: {} });
		void refreshBin();
	}

	function closeTrashPanel() {
		binStore.set({ open: false, confirm: null });
	}

	/**
	 * Compose the report shown after a successful restore. Kept pure so the
	 * copy can be pinned by the unit tests without a DOM.
	 * @param body - the host's `/session-purge/restore` response.
	 * @param entry - the bin entry that was restored.
	 * @param refreshed - result of re-baselining the session list; null when it failed.
	 * @returns the text for the success toast.
	 */
	function restoreNoticeText(body, entry, refreshed) {
		var text = tr("bin.restored", { name: displayTitle(entry) });
		if (body !== null && body !== undefined && body.cwdMissing === true) {
			text = text + " · " + tr("bin.restoreMissingCwd");
		} else if (refreshed === null) {
			text = tr("bin.restoreHint");
		}
		return text;
	}

	/** Restore one entry, report it by toast, then re-baseline the session list. */
	function restoreBinEntry(entry) {
		binStore.set({ busyId: entry.id, error: null, notice: null });
		return binRequest("/session-purge/restore", {
			method: "POST",
			body: JSON.stringify({ sessionId: entry.id })
		}).then(function (result) {
			var body = result.body;
			if (body === null || body.ok !== true) {
				var rowErrors = Object.assign({}, binStore.get().rowErrors);
				rowErrors[entry.id] = binErrorText(body !== null && body !== undefined ? body.code : null);
				binStore.set({ busyId: null, rowErrors: rowErrors });
				return;
			}
			var entries = binStore.get().entries.filter(function (candidate) {
				return candidate.id !== entry.id;
			});
			var refreshed = refreshSessions();
			// The toast is the single report for a completed restore: the row is
			// already gone from the panel, so repeating the same sentence inside
			// it would just compete with the banner for the same news.
			var text = restoreNoticeText(body, entry, refreshed);
			binStore.set({ busyId: null, entries: entries, notice: null });
			showToast(text);
		}, function () {
			binStore.set({ busyId: null, error: tr("bin.loadFailed") });
		});
	}

	function requestBinPurge(entry) {
		binStore.set({ confirm: { kind: "purge", id: entry.id, name: displayTitle(entry), busy: false, error: null } });
	}

	function requestBinEmpty() {
		var state = binStore.get();
		binStore.set({
			confirm: {
				kind: "empty",
				count: state.entries.length,
				size: formatBytes(state.totalBytes),
				busy: false,
				error: null
			}
		});
	}

	function cancelBinConfirm() {
		var confirm = binStore.get().confirm;
		if (confirm !== null && confirm.busy === true) return;
		binStore.set({ confirm: null });
	}

	/**
	 * Sum the sizes the host reported for these rows.
	 *
	 * The footer's byte count comes from the last full read, so every list edit
	 * has to recompute it from the rows that remain — otherwise "共 N 个会话 ·
	 * 占用 X" keeps advertising space that a purge has already reclaimed.
	 */
	function totalOfRows(entries) {
		var total = 0;
		for (var i = 0; i < entries.length; i++) {
			if (typeof entries[i].sizeBytes === "number" && entries[i].sizeBytes > 0) {
				total += entries[i].sizeBytes;
			}
		}
		return total;
	}

	function confirmBinAction() {
		var confirm = binStore.get().confirm;
		if (confirm === null || confirm.busy === true) return;
		var path = confirm.kind === "purge" ? "/session-purge/purge" : "/session-purge/empty";
		var payload = confirm.kind === "purge" ? { sessionId: confirm.id } : { confirm: true };
		binStore.set({ confirm: Object.assign({}, confirm, { busy: true, error: null }) });
		// Returned so callers (and the tests) can await the outcome.
		return binRequest(path, { method: "POST", body: JSON.stringify(payload) }).then(function (result) {
			var body = result.body;
			if (body === null || body.ok !== true) {
				binStore.set({
					confirm: Object.assign({}, confirm, {
						busy: false,
						error: binErrorText(body !== null && body !== undefined ? body.code : null)
					})
				});
				return;
			}
			if (confirm.kind === "empty") {
				// "Emptied" is a batch, and a batch can partly fail: the host names
				// every entry it could not remove in `failed` (ok:true only means the
				// request ran). Clearing the list regardless would hide those rows
				// until the panel is reopened, so keep exactly the ones it reported.
				var failedCodes = {};
				var failedList = Array.isArray(body.failed) ? body.failed : [];
				for (var f = 0; f < failedList.length; f++) {
					var failure = failedList[f];
					if (failure === null || failure === undefined) continue;
					if (typeof failure.trashId !== "string") continue;
					failedCodes[failure.trashId] = failure.code;
				}
				// Nothing failed → the whole list is gone. Otherwise keep exactly the
				// rows the host named.
				var kept = [];
				if (failedList.length > 0) {
					kept = binStore.get().entries.filter(function (candidate) {
						// An entry that cannot be matched to the report is kept: a row
						// that stays visible is recoverable, one that disappears is not.
						if (typeof candidate.trashId !== "string") return true;
						return failedCodes[candidate.trashId] !== undefined;
					});
				}
				var rowErrors = Object.assign({}, binStore.get().rowErrors);
				for (var k = 0; k < kept.length; k++) {
					var code = failedCodes[kept[k].trashId];
					if (code !== undefined) rowErrors[kept[k].id] = binErrorText(code);
				}
				binStore.set({
					confirm: null,
					entries: kept,
					totalBytes: totalOfRows(kept),
					rowErrors: rowErrors,
					notice: kept.length > 0 ? tr("bin.emptyPartial", { n: kept.length }) : null
				});
				return;
			}
			var entries = binStore.get().entries.filter(function (candidate) {
				return candidate.id !== confirm.id;
			});
			binStore.set({ confirm: null, entries: entries, totalBytes: totalOfRows(entries) });
		}, function () {
			binStore.set({
				confirm: Object.assign({}, confirm, { busy: false, error: tr("bin.loadFailed") })
			});
		});
	}

	// ── settings page state ──────────────────────────────────────────────────
	//
	// The page owns one small store; the host route is the single source of
	// truth, so every accepted write replaces the local copy with what the host
	// actually stored — which is also how clamping and validation become visible.

	/** Retention choices, in display order (0 = keep forever). */
	var RETENTION_CHOICES = [7, 30, 90, 365, 0];
	var SWEEP_INTERVAL_MIN = 1;
	var SWEEP_INTERVAL_MAX = 168;
	/** The published package's "latest" document; the only network call the page makes. */
	var UPDATE_REGISTRY_URL = "https://registry.npmjs.org/dsh-session-purge/latest";
	var UPDATE_CHECK_TIMEOUT_MS = 5000;
	var NPM_PACKAGE_URL = "https://www.npmjs.com/package/dsh-session-purge";

	var settingsStore = createStore({
		phase: "idle",     // idle | loading | ready | failed
		settings: null,
		stats: null,
		version: null,     // the RUNNING HOST's version, reported by its routes
		update: null,      // { latest, newer, same } once the npm check resolves
		saving: null,      // the field being written, or "sweep"
		error: null,
		notice: null
	});

	/** Whether the one-shot npm check has been started (it must not repeat). */
	var updateCheckStarted = false;

	/** Keep the version the host reports, from whichever route answered first. */
	function rememberVersion(body) {
		if (body === null || body === undefined) return;
		var value = body.version;
		if (typeof value !== "string" || value === "") return;
		if (settingsStore.get().version !== value) settingsStore.set({ version: value });
	}

	/**
	 * Parse "1.2.3" / "v1.2.3-beta.1" into a numeric core and an optional
	 * prerelease tag. Returns null for anything that is not version-shaped, so
	 * a malformed registry reply can never raise a false update hint.
	 */
	function versionParts(value) {
		if (typeof value !== "string") return null;
		var text = value.trim().replace(/^v/i, "");
		if (text === "") return null;
		var pieces = text.split("-");
		var coreText = pieces[0].split(".");
		if (coreText.length < 1 || coreText.length > 4) return null;
		var core = [];
		for (var i = 0; i < coreText.length; i++) {
			if (!/^\d+$/.test(coreText[i])) return null;
			core.push(parseInt(coreText[i], 10));
		}
		return { core: core, pre: pieces.length > 1 ? pieces.slice(1).join("-") : null };
	}

	/** Semver-ish ordering: -1 / 0 / 1, or null when either side is unparsable. */
	function compareVersions(left, right) {
		var a = versionParts(left);
		var b = versionParts(right);
		if (a === null || b === null) return null;
		var length = Math.max(a.core.length, b.core.length);
		for (var i = 0; i < length; i++) {
			var x = i < a.core.length ? a.core[i] : 0;
			var y = i < b.core.length ? b.core[i] : 0;
			if (x !== y) return x < y ? -1 : 1;
		}
		if (a.pre === b.pre) return 0;
		// A release is newer than any prerelease of the same core version.
		if (a.pre === null) return 1;
		if (b.pre === null) return -1;
		return a.pre < b.pre ? -1 : 1;
	}

	/**
	 * Ask the npm registry for the latest published version, once per page load.
	 *
	 * This is deliberately best-effort: the settings page must never wait on it,
	 * and every failure mode (offline, blocked, CSP, a malformed reply) leaves
	 * the footer with just the version line. It only runs in a real page, so the
	 * DOM-free unit tests never touch the network.
	 */
	function checkForUpdate(current) {
		if (updateCheckStarted) return null;
		if (typeof document === "undefined" || typeof fetch !== "function") return null;
		if (typeof current !== "string" || current === "") return null;
		updateCheckStarted = true;
		var controller = typeof AbortController === "function" ? new AbortController() : null;
		var timer = controller === null ? null : setTimeout(function () {
			try { controller.abort(); } catch (e) {}
		}, UPDATE_CHECK_TIMEOUT_MS);
		function finish(payload) {
			if (timer !== null) clearTimeout(timer);
			var latest = payload !== null && typeof payload === "object" && typeof payload.version === "string"
				? payload.version
				: null;
			if (latest === null) return;
			var order = compareVersions(latest, current);
			if (order === null) return;
			settingsStore.set({ update: { latest: latest, newer: order > 0, same: order === 0 } });
		}
		fetch(UPDATE_REGISTRY_URL, {
			cache: "no-store",
			signal: controller === null ? undefined : controller.signal
		}).then(function (response) {
			if (response === null || response === undefined || response.ok === false) return null;
			return response.json().catch(function () { return null; });
		}).then(finish, function () { finish(null); });
		return null;
	}

	/**
	 * 本包已是独立 fork：不再去 npm 查 dsh-session-purge 的版本 ——
	 * 那会把另一个包的版本当成「有新版本」提示。留着空实现只为调用点不变。
	 */
	function maybeCheckForUpdate() {
		return null;
	}

	/** The retention label for one choice. */
	function retentionLabel(days) {
		return days === 0
			? tr("settings.retention.forever")
			: tr("settings.retention.days", { n: days });
	}

	/** The segmented options the host's retention choices render as. */
	function retentionOptions() {
		var options = [];
		for (var i = 0; i < RETENTION_CHOICES.length; i++) {
			options.push({ value: String(RETENTION_CHOICES[i]), label: retentionLabel(RETENTION_CHOICES[i]) });
		}
		return options;
	}

	/** "最近清理：3 小时前" — "从未" until the host has swept once. */
	function lastSweepText(stats) {
		if (stats === null || stats === undefined || typeof stats.lastSweepAt !== "number") {
			return tr("settings.never");
		}
		return formatRelativeTime(new Date(stats.lastSweepAt).toISOString());
	}

	function refreshSettings() {
		if (settingsStore.get().phase !== "ready") settingsStore.set({ phase: "loading" });
		return binRequest("/session-purge/settings").then(function (result) {
			var body = result.body;
			// Even a failed read may carry the host's version (the route includes
			// it in its error body), so the footer can stay truthful.
			rememberVersion(body);
			if (result.status !== 200 || body === null || body.ok !== true) {
				settingsStore.set({ phase: "failed", error: tr("settings.unavailable") });
				return;
			}
			settingsStore.set({
				phase: "ready",
				settings: body.settings,
				stats: body.stats !== undefined ? body.stats : null,
				error: null
			});
			// The bin panel's policy line reads the same policy.
			binStore.set({ settings: body.settings });
		}, function () {
			settingsStore.set({ phase: "failed", error: tr("settings.unavailable") });
		});
	}

	function saveSetting(field, value) {
		var patch = {};
		patch[field] = value;
		settingsStore.set({ saving: field, error: null, notice: null });
		return binRequest("/session-purge/settings", {
			method: "POST",
			body: JSON.stringify(patch)
		}).then(function (result) {
			var body = result.body;
			if (body === null || body.ok !== true) {
				settingsStore.set({ saving: null, error: tr("settings.saveFailed") });
				return;
			}
			settingsStore.set({ saving: null, settings: body.settings, error: null });
			binStore.set({ settings: body.settings });
			// A sweep may have moved under this write; re-read the stats cheaply.
			void refreshSettings();
		}, function () {
			settingsStore.set({ saving: null, error: tr("settings.saveFailed") });
		});
	}

	function runSweepNow() {
		settingsStore.set({ saving: "sweep", error: null, notice: null });
		return binRequest("/session-purge/sweep", { method: "POST", body: JSON.stringify({}) })
			.then(function (result) {
				var body = result.body;
				if (body === null || body.ok !== true) {
					settingsStore.set({ saving: null, error: tr("settings.saveFailed") });
					return;
				}
				settingsStore.set({
					saving: null,
					notice: body.skipped === "disabled"
						? tr("bin.policyOff")
						: tr("bin.swept", { n: body.removed })
				});
				void refreshBin();
				void refreshSettings();
			}, function () {
				settingsStore.set({ saving: null, error: tr("settings.saveFailed") });
			});
	}

	// ── opening the settings shell from the bin ──────────────────────────────
	//
	// Upstream exposes no documented way for a plugin to open the settings
	// panel, so the plugin presses the shell's own launcher exactly as a user
	// would. Two launcher generations exist:
	//   ≤ 0.2.0  a visible sidebar button whose accessible name is 设置 / Settings
	//   0.2.1+   the account menu (账号菜单 / Account menu) occupies the shell's
	//            `settings.launcher` slot and Settings is a row inside it
	//            (dsh-client-ui-settings-account); the direct button is gone, so
	//            the search becomes two-step: open the account menu, then press
	//            its Settings row.
	// A shell that offers neither degrades to a hint, never to a dead click.

	var SETTINGS_TRIGGER_LABELS = ["设置", "Settings"];
	var ACCOUNT_MENU_LABELS = ["账号菜单", "Account menu"];
	var SETTINGS_MENU_ITEM_LABELS = ["设置", "Settings"];

	/** The first candidate that is visible, outside a menu, and labelled. Pure. */
	function pickLabeledButton(candidates, labels) {
		for (var i = 0; i < candidates.length; i++) {
			var candidate = candidates[i];
			if (candidate.visible !== true || candidate.inMenu === true) continue;
			if (labels.indexOf(candidate.label) !== -1) return candidate.index;
		}
		return -1;
	}

	/**
	 * The index of the settings row in one menu's labels, or -1. Pure.
	 *
	 * Exact equality, not the prefix tolerance the session-row verbs use: a
	 * different row that merely starts with 设置 (设置工作区…) must never be
	 * pressed. The account menu's own row label is exactly 设置 / Settings.
	 * @param labels - labels from {@link menuItemLabels}, in DOM order.
	 * @returns the matching row index, or -1.
	 */
	function pickSettingsMenuItem(labels) {
		if (!Array.isArray(labels)) return -1;
		for (var i = 0; i < labels.length; i++) {
			if (SETTINGS_MENU_ITEM_LABELS.indexOf(labels[i]) !== -1) return i;
		}
		return -1;
	}

	/** Find one visible, non-menu button by accessible name, or null. */
	function findLabeledTrigger(labels) {
		if (typeof document === "undefined") return null;
		var buttons = document.querySelectorAll("button[aria-label]");
		var candidates = [];
		for (var i = 0; i < buttons.length; i++) {
			candidates.push({
				index: i,
				label: buttons[i].getAttribute("aria-label"),
				visible: isVisibleElement(buttons[i]),
				inMenu: typeof buttons[i].closest === "function" && buttons[i].closest('[role="menu"]') !== null
			});
		}
		var picked = pickLabeledButton(candidates, labels);
		return picked < 0 ? null : buttons[picked];
	}

	function findSettingsTrigger() {
		return findLabeledTrigger(SETTINGS_TRIGGER_LABELS);
	}

	function findAccountMenuTrigger() {
		return findLabeledTrigger(ACCOUNT_MENU_LABELS);
	}

	/**
	 * Press the settings row of whichever menu is open now.
	 * @returns whether a row was found and clicked.
	 */
	function clickSettingsMenuItem() {
		if (typeof document === "undefined") return false;
		var menus = document.querySelectorAll('div[role="menu"]');
		for (var m = 0; m < menus.length; m++) {
			var labels = menuItemLabels(menus[m]);
			var index = pickSettingsMenuItem(labels);
			if (index < 0) continue;
			var buttons = menus[m].querySelectorAll('button[role="menuitem"]');
			if (index >= buttons.length) continue;
			buttons[index].click();
			return true;
		}
		return false;
	}

	/**
	 * Open the settings shell through the 0.2.1 account menu.
	 *
	 * The menu is a portal mounted on the commit after its trigger click, so the
	 * row cannot be pressed synchronously; retry on timers for a short window
	 * instead of guessing one frame. Returns whether a trigger was found at all.
	 * @returns whether the account-menu path was attempted.
	 */
	function openSettingsViaAccountMenu() {
		var trigger = findAccountMenuTrigger();
		if (trigger === null) return false;
		closeTrashPanel();
		trigger.click();
		var attempts = 0;
		function attempt() {
			if (clickSettingsMenuItem()) return;
			attempts++;
			if (attempts < 10) {
				setTimeout(attempt, 50);
				return;
			}
			// The menu never exposed a Settings row: say so on the next panel open
			// instead of leaving the click silent.
			binStore.set({ notice: tr("bin.settingsHint") });
		}
		setTimeout(attempt, 0);
		return true;
	}

	function openSettingsFromBin() {
		var trigger = findSettingsTrigger();
		if (trigger !== null) {
			closeTrashPanel();
			trigger.click();
			return;
		}
		if (openSettingsViaAccountMenu()) return;
		binStore.set({ notice: tr("bin.settingsHint") });
	}

	function baseName(p) {
		if (typeof p !== "string" || p === "") return "";
		var parts = p.split("/").filter(function (x) { return x !== ""; });
		return parts.length > 0 ? parts[parts.length - 1] : p;
	}

	// ── session identification helpers ───────────────────────────────────────
	// The upstream session-row menu is built inside dsh-client-ui-workspace and
	// exposes no extension point this plugin can reach, so we work at the DOM
	// level: a capture-phase click listener resolves which session's ⋯ button was
	// pressed (React fiber walk with an aria-label fallback), and a
	// MutationObserver adds the delete item once the menu portal mounts it.
	//
	// The menu shapes this plugin accepts (tools/helpers.test.mjs pins the
	// captured label sets):
	//   the block is 置顶会话 / 重命名 / 分叉会话 / 归档会话, every verb carrying a
	//   keyboard-shortcut keycap that joins the button's textContent, and
	//   plugin-registered rows may follow that block.
	//   0.2.1+   the block gains a trailing 复制 Session ID / Copy Session ID row
	//            (no keycap); it is an extra row to the ordered-subsequence match,
	//            so detection and the archive anchor are unaffected.
	// So detection matches the three built-in verbs as an ordered subsequence
	// (instead of an exact three-item list) and the new row is anchored right
	// after the archive row, keeping it inside the built-in block.

	/** React instance key on a DOM node ("__reactFiber$<random>"), any React 17+. */
	function fiberOf(el) {
		if (el === null || el === undefined || typeof el !== "object") return null;
		var keys = Object.keys(el);
		for (var i = 0; i < keys.length; i++) {
			if (keys[i].lastIndexOf("__reactFiber$", 0) === 0) return el[keys[i]];
		}
		return null;
	}

	/**
	 * Walk up the fiber chain to the SessionNodeItem component fiber, read `node`.
	 *
	 * The session verbs live in the `sidebar.workspaces.session.menu.item` slot,
	 * so the row carries no `onFork`/`onArchive` props. What it does carry is a
	 * `node` with the SessionNode `{ id, title, running }` triple, which is also
	 * what the caller needs — so match on that, plus the row-level
	 * `onOpen`/`onRename*` props that distinguish SessionNodeItem from any other
	 * component that might receive an object with an `id`.
	 */
	function nodeFromFiber(fiber) {
		var f = fiber;
		var depth = 0;
		while (f !== null && f !== undefined && depth < 48) {
			var mp = f.memoizedProps;
			if (mp !== null && typeof mp === "object" &&
				mp.node !== null && typeof mp.node === "object" &&
				typeof mp.node.id === "string" && typeof mp.node.running === "boolean" &&
				mp.node.title !== undefined &&
				(typeof mp.onOpen === "function" ||
					typeof mp.onRenameRequest === "function")) {
				return mp.node;
			}
			f = f.return;
			depth++;
		}
		return null;
	}

	/**
	 * Sessions-store lookup by display title (fallback when the fiber walk and
	 * the row's own `node` are both unavailable, e.g. a WebKit browser that
	 * exposes no React internals).
	 */
	function sessionByTitle(title) {
		try {
			var snap = sessionsService && sessionsService.list ? sessionsService.list.getSnapshot() : null;
			if (snap === null || snap === undefined) return null;
			var ids = snap.ids || [];
			var byId = snap.byId || {};
			var matches = [];
			for (var i = 0; i < ids.length; i++) {
				var s = byId[ids[i]];
				if (s !== undefined && s !== null && s.displayTitle === title) matches.push(s);
			}
			if (matches.length === 1) return matches[0];
		} catch (e) {}
		return null;
	}

	function sessionCwd(id) {
		try {
			var snap = sessionsService && sessionsService.list ? sessionsService.list.getSnapshot() : null;
			if (snap !== null && snap !== undefined && snap.byId && snap.byId[id] !== undefined) {
				return snap.byId[id].cwd || "";
			}
		} catch (e) {}
		return "";
	}

	/** Extract the session title from the ⋯ button's aria-label. */
	function parseAnchorTitle(label) {
		if (typeof label !== "string" || label === "") return null;
		var m = label.match(/^会话“(.*)”的操作$/) || label.match(/^Session actions for (.+)$/);
		return m !== null ? m[1] : null;
	}

	/** Resolve the session behind a ⋯ button: fiber first, aria-label second. */
	function captureSessionFromButton(btn) {
		if (btn === null || btn === undefined) return null;
		var node = null;
		try {
			node = nodeFromFiber(fiberOf(btn));
		} catch (err) { node = null; }
		if (node === null) {
			var title = parseAnchorTitle(btn.getAttribute("aria-label"));
			var s = title !== null ? sessionByTitle(title) : null;
			if (s !== null) node = { id: s.id, title: s.displayTitle, running: s.running === true };
		}
		if (node === null) return null;
		return { id: node.id, title: node.title, running: node.running === true, cwd: sessionCwd(node.id) };
	}

	/**
	 * Resolve the session a right-click landed on.
	 *
	 * The row registers the shell's context-menu trigger, so a right-click opens
	 * the very same menu without any `click` on the row's ⋯ button — the click
	 * capture above never runs, and a freshly loaded page has no capture at all.
	 * The row's fiber still carries the SessionNode, so the same walk works from
	 * whichever descendant the pointer hit; the row's ⋯ button (aria-label) is
	 * the fallback when React internals are unavailable.
	 * @param el - the right-click target.
	 * @returns the capture, or null when no session could be resolved.
	 */
	function captureSessionFromElement(el) {
		if (el === null || el === undefined || typeof el !== "object") return null;
		var node = null;
		try {
			node = nodeFromFiber(fiberOf(el));
		} catch (err) { node = null; }
		if (node !== null) {
			return { id: node.id, title: node.title, running: node.running === true, cwd: sessionCwd(node.id) };
		}
		// The row's own trigger names the session without React internals, but a
		// wider ancestor (the whole list, say) would resolve its FIRST button —
		// another row. Only an ancestor holding exactly one such button may
		// answer, so a miss stays a miss instead of deleting the wrong session.
		var cur = el;
		for (var depth = 0; cur !== null && cur !== undefined && depth < 8; depth++) {
			var buttons = typeof cur.querySelectorAll === "function"
				? cur.querySelectorAll('button[aria-label]')
				: null;
			if (buttons !== null && buttons !== undefined && buttons.length === 1) {
				var cap = captureSessionFromButton(buttons[0]);
				if (cap !== null) return cap;
			}
			cur = cur.parentElement;
		}
		return null;
	}

	// ── DOM injection into the session-row menu ──────────────────────────────

	/**
	 * The built-in session-row verbs, in render order, per locale. The third verb
	 * is a pair: a live row offers 归档会话, an archived row offers 取消归档 in the
	 * same slot — either one is the anchor the delete entry follows, so archived
	 * rows get the entry too.
	 */
	var SESSION_MENU_SEQUENCES = [
		["重命名", "分叉会话", ["归档会话", "取消归档"]],
		["Rename", "Fork session", ["Archive session", "Unarchive session"]]
	];

	/** The archive verb, which anchors where the delete entry is inserted. */
	var ARCHIVE_LABELS = ["归档会话", "Archive session"];
	var UNARCHIVE_LABELS = ["取消归档", "Unarchive session"];

	/**
	 * Read the menu item labels of one `div[role=menu]`.
	 *
	 * The shell renders each action's keyboard shortcut as a separate
	 * `aria-hidden="true"` keycap span INSIDE the menuitem button, so
	 * `button.textContent` yields `"重命名Ctrl+Shift+R"`. Excluding aria-hidden
	 * subtrees yields the localized verb alone; a shell that does not mark the
	 * keycap aria-hidden still matches through the prefix tolerance in
	 * {@link matchesSequence}.
	 * @param menuEl - the candidate `div[role=menu]`.
	 * @returns one trimmed label per menuitem button, in DOM order.
	 */
	function menuItemLabels(menuEl) {
		var btns = menuEl.querySelectorAll("button[role=menuitem]");
		var out = [];
		for (var i = 0; i < btns.length; i++) {
			var parts = [];
			var kids = btns[i].children || [];
			for (var j = 0; j < kids.length; j++) {
				if (kids[j].getAttribute && kids[j].getAttribute("aria-hidden") === "true") continue;
				parts.push(kids[j].textContent || "");
			}
			// A label that is not wrapped in spans (or a button with no children)
			// still reads correctly from the whole button.
			var text = parts.join("").trim() || (btns[i].textContent || "").trim();
			out.push(text);
		}
		return out;
	}

	/**
	 * Do these labels carry one built-in verb sequence, in order?
	 * Extra entries (the pin row before it, the 0.2.1 Copy Session ID row and
	 * plugin rows after it) are allowed; a label may also carry a trailing
	 * shortcut keycap. The archive slot accepts 取消归档 as well, so an archived
	 * row's menu matches even though it has no 归档会话 row.
	 * @param labels - labels from {@link menuItemLabels}.
	 * @returns true when a known sequence appears as an ordered subsequence.
	 */
	function matchesSequence(labels) {
		for (var s = 0; s < SESSION_MENU_SEQUENCES.length; s++) {
			var seq = SESSION_MENU_SEQUENCES[s];
			var at = 0;
			for (var i = 0; i < labels.length && at < seq.length; i++) {
				if (labelIsAny(labels[i], seq[at])) at++;
			}
			if (at === seq.length) return true;
		}
		return false;
	}

	/** Is this label the given verb, tolerating a trailing shortcut keycap? */
	function labelIs(label, verb) {
		if (label === verb) return true;
		return label.length > verb.length && label.slice(0, verb.length) === verb;
	}

	/**
	 * Is this label any one of the given verbs? A sequence step is either one verb
	 * or several verbs that share a slot (the archive slot also offers 取消归档).
	 * @param label - one menu label.
	 * @param verb - a verb, or an array of acceptable verbs for that slot.
	 * @returns true when the label matches any of them.
	 */
	function labelIsAny(label, verb) {
		if (typeof verb === "string") return labelIs(label, verb);
		for (var v = 0; v < verb.length; v++) {
			if (labelIs(label, verb[v])) return true;
		}
		return false;
	}

	/**
	 * Does this div[role=menu] carry the built-in session verbs?
	 * @param menuEl - the candidate `div[role=menu]`.
	 * @returns true when the menu is a session-row action menu.
	 */
	function isSessionMenuDom(menuEl) {
		return matchesSequence(menuItemLabels(menuEl));
	}

	/**
	 * Index of the archive row, whose wrapper the delete entry is cloned from
	 * and inserted after. An archived row shows 取消归档 in that slot instead,
	 * so that verb is the anchor too. Reading the labels (rather than assuming
	 * the row is last) keeps the insert inside the built-in block even though
	 * the menu appends plugin-registered rows behind it.
	 * @param labels - labels from {@link menuItemLabels}.
	 * @returns the archive (or unarchive) row's index, or -1.
	 */
	function archiveIndex(labels) {
		for (var i = 0; i < labels.length; i++) {
			for (var a = 0; a < ARCHIVE_LABELS.length; a++) {
				if (labelIs(labels[i], ARCHIVE_LABELS[a])) return i;
			}
		}
		// An archived (not-yet-restored) row shows 取消归档 instead.
		for (var j = 0; j < labels.length; j++) {
			for (var u = 0; u < UNARCHIVE_LABELS.length; u++) {
				if (labelIs(labels[j], UNARCHIVE_LABELS[u])) return j;
			}
		}
		return -1;
	}

	/** Close the upstream menu the same way its own Escape handler does. */
	function closeUpstreamMenu() {
		try {
			document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
		} catch (e) {}
	}

	/**
	 * Append the "move to recycle bin" item to an open session menu by cloning
	 * the archive item wrapper — inherits the exact upstream classes — then
	 * swapping icon + label and tinting it warning amber rather than danger red,
	 * because the action is reversible. Inserted immediately after the archive
	 * row — or after 取消归档 on an archived row.
	 */
	function injectMenuItem(menuEl) {
		var btns = menuEl.querySelectorAll("button[role=menuitem]");
		var index = archiveIndex(menuItemLabels(menuEl));
		if (index < 0 || index >= btns.length) return;
		var sourceBtn = btns[index];
		var wrap = sourceBtn.parentElement;
		if (wrap === null || wrap.parentElement === null) return;
		var clone = wrap.cloneNode(true);
		clone.setAttribute("data-sd-menu-item", "1");
		var btn = clone.querySelector("button[role=menuitem]");
		if (btn === null) return;

		// Swap icon + label inside the cloned button (first icon span, first
		// text span — ignores trailing decorations like check marks).
		var kids = btn.children || [];
		var iconDone = false, labelDone = false;
		for (var i = 0; i < kids.length; i++) {
			var k = kids[i];
			if (!iconDone && k.querySelector && k.querySelector("svg") !== null) {
				k.innerHTML = ICON;
				iconDone = true;
			} else if (!labelDone && (k.textContent || "").trim() !== "") {
				k.textContent = tr("menu.trashSession");
				labelDone = true;
			}
		}
		// Drop the inherited shortcut keycap (the shell renders
		// `<span aria-hidden="true">` with the archive keys inside the button).
		// Moving to the bin has no binding of its own, and a `Ctrl+Alt+A` keycap
		// on this row would advertise the archive shortcut.
		// Since 0.2.2 the icon container is `<span class="itemIcon"
		// aria-hidden="true">` as well — it carries the row icon, so keep any
		// aria-hidden element that contains an svg.
		var keycaps = clone.querySelectorAll('[aria-hidden="true"]');
		for (var c = 0; c < keycaps.length; c++) {
			if (keycaps[c].querySelector && keycaps[c].querySelector("svg") !== null) continue;
			keycaps[c].remove();
		}

		// The archive row declares `separatorBefore: true`, so the clone
		// can carry a separator that would split this entry off the built-in
		// block. It also inherits permission gating (aria-disabled /
		// aria-describedby) from the row it came from; clearing both keeps the
		// new row actionable and avoids a duplicated id target for AT.
		var stray = clone.querySelector('[role="separator"]');
		if (stray !== null) stray.remove();
		var gated = clone.querySelectorAll("[aria-disabled],[aria-describedby]");
		for (var g = 0; g < gated.length; g++) {
			gated[g].removeAttribute("aria-disabled");
			gated[g].removeAttribute("aria-describedby");
		}

		btn.removeAttribute("aria-haspopup");
		btn.removeAttribute("aria-expanded");
		btn.removeAttribute("aria-keyshortcuts");
		btn.style.color = "var(--dsw-alias-state-warn-primary, #e5a000)";

		var captured = pendingCapture.session;
		btn.title = captured !== null && captured.running ? tr("row.locked") : "";

		btn.addEventListener("click", function (e) {
			e.preventDefault();
			e.stopPropagation();
			// Invariant: one action per click, even when a hot reload left an
			// older copy of this module listening on its own clone.
			// stopImmediatePropagation keeps this instance's dialog the only one.
			e.stopImmediatePropagation();
			if (btn.dataset.sdClaim === "1") return;
			btn.dataset.sdClaim = "1";
			closeUpstreamMenu();
			var cap = pendingCapture.session;
			// The hint is painted when the menu mounts, which can precede the
			// right-click capture; re-read it here so it matches the session the
			// dialog is actually about to remove.
			btn.title = cap !== null && cap !== undefined && cap.running === true ? tr("row.locked") : "";
			openTrashDialog(cap === null || cap === undefined
				? { locateFail: true }
				: { id: cap.id, title: cap.title, running: cap.running, cwd: cap.cwd });
		});

		// Insert immediately after the archive row: the menu appends
		// plugin-registered rows (and a separator group) behind the built-in
		// block, so appending to the viewport would strand the delete entry at
		// the very bottom instead of next to its sibling verbs.
		wrap.parentElement.insertBefore(clone, wrap.nextSibling);
	}

	/** Document-level wiring: click capture + menu mount observer. */
	function installSessionMenuInjection() {
		if (typeof document === "undefined" || document.body === null) return function () {};

		function onClickCapture(e) {
			try {
				var el = e.target;
				var btn = el && typeof el.closest === "function" ? el.closest("button") : null;
				if (btn === null || parseAnchorTitle(btn.getAttribute("aria-label")) === null) {
					return; // not a session ⋯ button — keep last capture
				}
				pendingCapture.session = captureSessionFromButton(btn);
			} catch (err) {}
		}

		/**
		 * Capture the session before the shell opens the menu for a right-click.
		 * Runs in the capture phase on document, i.e. before the row's React
		 * handler, so the delete item injected into that menu already has a
		 * capture to read. A right-click that resolves nothing (empty sidebar,
		 * an open menu's own context menu) leaves the previous capture alone,
		 * which is what the click path does for non-session targets.
		 */
		function onContextMenuCapture(e) {
			try {
				var el = e.target;
				if (el === null || el === undefined || typeof el.closest !== "function") return;
				if (el.closest('[role="menu"]') !== null) return;
				var cap = captureSessionFromElement(el);
				if (cap !== null) pendingCapture.session = cap;
			} catch (err) {}
		}

		function sweep() {
			var menus = document.querySelectorAll('div[role="menu"]');
			for (var i = 0; i < menus.length; i++) {
				var menu = menus[i];
				if (menu.querySelector("[data-sd-menu-item]") !== null) continue;
				if (!isSessionMenuDom(menu)) continue;
				try { injectMenuItem(menu); } catch (err) {}
			}
		}

		/** Only sweep when a mutation batch actually added a role=menu element —
		 *  keeps the observer cheap while the conversation view streams. */
		function onMutate(mutations) {
			for (var i = 0; i < mutations.length; i++) {
				var added = mutations[i].addedNodes;
				for (var j = 0; j < added.length; j++) {
					var n = added[j];
					if (n.nodeType !== 1) continue;
					if ((n.tagName === "DIV" && n.getAttribute && n.getAttribute("role") === "menu") ||
						(n.querySelector && n.querySelector('div[role="menu"]') !== null)) {
						sweep();
						return;
					}
				}
			}
		}

		// `click` stays on document (that is where the shell's own delegation
		// sits); the context menu is opened from the row, and window capture runs
		// ahead of anything document-level, so a shell handler that stops
		// propagation cannot hide the right-click from this capture.
		var contextTarget = (typeof window !== "undefined" && window !== null &&
			typeof window.addEventListener === "function") ? window : document;
		document.addEventListener("click", onClickCapture, true);
		contextTarget.addEventListener("contextmenu", onContextMenuCapture, true);
		var observer = new MutationObserver(onMutate);
		observer.observe(document.body, { childList: true, subtree: true });

		return function () {
			document.removeEventListener("click", onClickCapture, true);
			contextTarget.removeEventListener("contextmenu", onContextMenuCapture, true);
			observer.disconnect();
			var leftovers = document.querySelectorAll("[data-sd-menu-item]");
			for (var i = 0; i < leftovers.length; i++) leftovers[i].remove();
		};
	}

	// ── standalone confirmation dialog (own React root) ──────────────────────

	var dialogHost = null; // { container, root }

	/**
	 * Exactly one dialog host may exist, no matter how many plugin instances
	 * are live (a hot reload can leave a previous copy of this module running).
	 * Adopt an orphaned host left in the DOM, and drop any duplicates.
	 */
	function ensureDialogHost() {
		var existing = document.querySelectorAll(".sd-dlg-host");
		for (var i = 1; i < existing.length; i++) existing[i].remove();
		if (dialogHost !== null && dialogHost.container.isConnected) return dialogHost;
		var container = existing.length > 0 ? existing[0] : document.createElement("div");
		if (existing.length === 0) {
			container.className = "sd-dlg-host";
			document.body.appendChild(container);
		}
		var root = ReactDOMClient.createRoot(container);
		dialogHost = { container: container, root: root };
		return dialogHost;
	}

	function openTrashDialog(target) {
		var host = ensureDialogHost();
		host.root.render(React.createElement(TrashConfirmDialog, {
			target: target,
			policy: binPolicyText(),
			onClose: function () {
				if (dialogHost === null) return;
				dialogHost.root.render(null);
			}
		}));
	}

	// ── standalone success toast (own React root) ────────────────────────────
	//
	// The completed move is the one outcome that needs no further decision from
	// the user, so it reports as a non-blocking banner instead of a modal that
	// costs a click. Shape follows the shell's own toast primitive (which the
	// plugin cannot reach): portal to the body, top-center, role=alert, one
	// actionable link, hold then fade, then unmount.

	var toastHost = null; // { container, root }
	var toastSeq = 0;
	/** Full-opacity hold before the fade starts; matches the host's actionable toasts. */
	var TOAST_HOLD_MS = 6000;
	/** Fade duration; must agree with the stylesheet's sd-toast-out duration. */
	var TOAST_FADE_MS = 800;

	/** Exactly one toast host, with the dialog host's orphan-adoption rules. */
	function ensureToastHost() {
		var existing = document.querySelectorAll(".sd-toast-host");
		for (var i = 1; i < existing.length; i++) existing[i].remove();
		if (toastHost !== null && toastHost.container.isConnected) return toastHost;
		var container = existing.length > 0 ? existing[0] : document.createElement("div");
		if (existing.length === 0) {
			container.className = "sd-toast-host";
			document.body.appendChild(container);
		}
		var root = ReactDOMClient.createRoot(container);
		toastHost = { container: container, root: root };
		return toastHost;
	}

	function dismissToast() {
		if (toastHost !== null) toastHost.root.render(null);
	}

	/**
	 * The banner itself. Keyed by a per-show sequence: re-showing remounts with
	 * a new key, which restarts both the entrance and the timers — the same
	 * contract the shell's primitive documents. Unmount happens after
	 * hold + fade; the stylesheet reads the hold as a custom property, so the
	 * two can no longer disagree and cut the banner down mid-fade.
	 */
	function ToastBanner(props) {
		React.useEffect(function () {
			var timer = setTimeout(dismissToast, TOAST_HOLD_MS + TOAST_FADE_MS);
			return function () { clearTimeout(timer); };
		}, [props.seq]);
		var children = [
			React.createElement("span", {
				key: "i", className: "sd-toast-icon", "aria-hidden": "true",
				dangerouslySetInnerHTML: { __html: OK_ICON }
			}),
			React.createElement("span", { key: "t", className: "sd-toast-text" }, props.text)
		];
		if (props.action) {
			children.push(React.createElement("button", {
				key: "a", type: "button", className: "sd-toast-action",
				onClick: function () { dismissToast(); props.action.onClick(); }
			}, props.action.label));
		}
		return React.createElement("div", {
			key: props.seq, className: "sd-toast", role: "alert",
			style: { "--sd-toast-hold": TOAST_HOLD_MS + "ms" }
		}, children);
	}

	/**
	 * Report a completed action in the top-center banner.
	 * @param text - the message to show.
	 * @param action - optional inline action (label plus handler).
	 */
	function showToast(text, action) {
		if (typeof document === "undefined" || document.body === null) return;
		if (typeof ReactDOMClient === "undefined" || ReactDOMClient === null) return;
		var host = ensureToastHost();
		toastSeq += 1;
		host.root.render(React.createElement(ToastBanner, {
			seq: toastSeq,
			text: text,
			action: action
		}));
	}

	/**
	 * Report a completed move-to-bin. The banner is the whole report: which
	 * session moved and one shortcut into the bin (the same next step the old
	 * success dialog offered, minus the mandatory click).
	 * @param name - display name of the session that moved.
	 */
	function showTrashToast(name) {
		showToast(tr("dialog.trash.done", { name: name }), {
			label: tr("dialog.trash.openBin"), onClick: openTrashPanel
		});
	}

	// ── sidebar entry ────────────────────────────────────────────────────────
	//
	// Upstream's workspace header is one `single` slot occupied by the whole
	// browsing region, so there is no seat to register into: the only way to add
	// a fourth icon beside search / view options / add workspace is to place it
	// in the DOM. `.headerActions` caps at exactly the two shipped icons
	// (`max-width:60px; overflow:hidden`), so the cluster's cap is lifted while
	// the entry is mounted and restored on teardown.

	/** Is this element actually rendered (a wide rail can carry a hidden twin)? */
	function isVisibleElement(element) {
		return typeof element.getClientRects === "function" && element.getClientRects().length > 0;
	}

	/** Describe every candidate anchor in priority order; no DOM choice happens here. */
	function collectTrashAnchorCandidates(buttons) {
		var out = [];
		for (var a = 0; a < TRASH_ANCHOR_LABELS.length; a++) {
			for (var b = 0; b < buttons.length; b++) {
				var button = buttons[b];
				var label = button.getAttribute === undefined ? null : button.getAttribute("aria-label");
				if (TRASH_ANCHOR_LABELS[a].indexOf(label) === -1) continue;
				out.push({
					index: b,
					label: label,
					visible: isVisibleElement(button),
					inMenu: typeof button.closest === "function" && button.closest('[role="menu"]') !== null
				});
			}
		}
		return out;
	}

	/** The first acceptable anchor index, or -1. Pure; pinned by the unit tests. */
	function pickTrashAnchor(candidates) {
		for (var i = 0; i < candidates.length; i++) {
			if (candidates[i].visible === true && candidates[i].inMenu !== true) return candidates[i].index;
		}
		return -1;
	}

	/** The injected sidebar button; reuses the anchor's own classes for parity. */
	function TrashEntryButton(props) {
		var state = useStore(binStore);
		var count = Array.isArray(state.entries) ? state.entries.length : 0;
		var label = count > 0 ? tr("sidebar.trashWithCount", { n: count }) : tr("sidebar.trash");
		var Tooltip = primitive("Tooltip");
		var Icon = primitive("IconTrashOutlineRegular");
		var attributes = {
			type: "button",
			className: props.className || "sd-bin-iconbtn",
			"aria-label": tr("sidebar.trash"),
			"aria-haspopup": "dialog",
			onClick: function (e) {
				e.preventDefault();
				e.stopPropagation();
				openTrashPanel();
			}
		};
		// The upstream Tooltip is only reachable through React; when it is not
		// available the native title attribute still names the button.
		if (Tooltip === null) attributes.title = label;
		var icon = Icon === null
			? React.createElement("span", { className: "sd-icon", dangerouslySetInnerHTML: { __html: ICON } })
			: React.createElement(Icon, { size: props.size });
		var button = React.createElement("button", attributes, icon);
		if (Tooltip === null) return button;
		return React.createElement(Tooltip, { label: label, side: "bottom", delayMs: 500 }, button);
	}

	/** Mount the sidebar entry at its anchor; self-healing and idempotent. */
	function installSidebarTrashEntry() {
		if (typeof document === "undefined" || document.body === null) return function () {};
		var mounted = null;
		var observer = null;
		var scheduled = false;

		function unmount() {
			if (mounted === null) return;
			try { mounted.root.unmount(); } catch (e) {}
			if (mounted.container.parentElement !== null) {
				mounted.container.parentElement.removeChild(mounted.container);
			}
			if (mounted.cluster !== null) mounted.cluster.style.maxWidth = mounted.previousMaxWidth;
			mounted = null;
		}

		function sweep() {
			// Cheap path first: the common case is "nothing changed".
			if (mounted !== null && mounted.anchor.isConnected === true &&
				mounted.container.isConnected === true) {
				return;
			}
			try {
				var buttons = document.querySelectorAll("button[aria-label]");
				var picked = pickTrashAnchor(collectTrashAnchorCandidates(buttons));
				if (picked < 0) {
					entryInjected = false;
					unmount();
					return;
				}
				var anchor = buttons[picked];
				var cluster = anchor.parentElement;
				if (cluster === null) return;
				unmount();
				// 一次热重载（HMR）可能留下上一个模块实例的容器：旧实例的 cleanup 没跑到，
				// 它挂的 React root 就死在那里 —— 表现为图标旁边又多一个「点了没反应」的垃圾桶。
				// 锚点旁只该有一个垃圾桶：先清掉不是我们这次挂上去的残留容器，再插新的。
				var strays = document.querySelectorAll("[data-sd-trash-slot]");
				for (var strayIndex = 0; strayIndex < strays.length; strayIndex++) strays[strayIndex].remove();
				var container = document.createElement("span");
				container.className = "sd-trash-entry";
				container.setAttribute("data-sd-trash-slot", "1");
				anchor.insertAdjacentElement("afterend", container);
				var previousMaxWidth = cluster.style.maxWidth;
				cluster.style.maxWidth = "none";
				// Match the shipped icon's size (16 wide, 18 in the collapsed rail).
				var size = 16;
				var svg = typeof anchor.querySelector === "function" ? anchor.querySelector("svg") : null;
				if (svg !== null && typeof svg.getAttribute === "function") {
					var width = parseInt(svg.getAttribute("width") || "", 10);
					if (width === 16 || width === 18) size = width;
				}
				var root = ReactDOMClient.createRoot(container);
				root.render(React.createElement(TrashEntryButton, {
					className: anchor.className,
					size: size
				}));
				mounted = {
					anchor: anchor,
					cluster: cluster,
					container: container,
					root: root,
					previousMaxWidth: previousMaxWidth
				};
				entryInjected = true;
			} catch (e) {
				entryInjected = false;
			}
		}

		/** Coalesce the app's mutation storm into at most one check per 200 ms. */
		function schedule() {
			if (scheduled) return;
			scheduled = true;
			setTimeout(function () {
				scheduled = false;
				sweep();
			}, 200);
		}

		sweep();
		observer = new MutationObserver(schedule);
		observer.observe(document.body, { childList: true, subtree: true });
		void refreshBin();

		return function () {
			if (observer !== null) observer.disconnect();
			unmount();
		};
	}

	// ── entry placement: icon on the workspace row, or a global panel row ────

	/**
	 * Register the menu shape: a glyph in `sidebar.panellist` and the page it
	 * selects in `main`. Both registrations are disposers; the shell ignores a
	 * slot it does not declare, in which case `dispose` stays null.
	 * @returns a disposer (never null: an empty one when nothing registered).
	 */
	function installMenuEntry() {
		if (ctxRef === null || typeof ctxRef.inject !== "function") return null;
		var dispose = null;
		// `slots.inject` may hand us the scope later than the caller's teardown.
		// `cancelled` makes that late registration undo itself instead of leaving a
		// row behind in a shape the user has already switched away from.
		var cancelled = false;
		try {
			ctxRef.inject(["slots"], function (scope) {
				if (scope === undefined || scope === null || scope.slots === undefined) return;
				var disposeRow = null;
				var disposePage = null;
				try {
					disposeRow = scope.slots.inject("sidebar.panellist", function () {
						return scope.slots.register({
							name: "sidebar.panellist",
							id: TRASH_PANEL_ID,
							order: TRASH_PANEL_ORDER,
							// A thunk, so a language switch relabels the row.
							label: function () { return tr("sidebar.trash"); }
						}, TrashEntryGlyph);
					});
					disposePage = scope.slots.inject("main", function () {
						return scope.slots.register({
							name: "main",
							key: TRASH_PANEL_ID
						}, TrashPage);
					});
					dispose = function () {
						try { disposePage(); } catch (e) {}
						try { disposeRow(); } catch (e) {}
					};
					if (cancelled) {
						dispose();
						dispose = null;
					}
				} catch (e) {
					// The row alone is a trap: clicking it calls selectPanel(id) for a
					// main panel that never registered, and the shell throws. Undo
					// whatever half of the pair actually took effect.
					if (disposePage !== null) { try { disposePage(); } catch (e2) {} }
					if (disposeRow !== null) { try { disposeRow(); } catch (e2) {} }
					dispose = null;
				}
			});
		} catch (e) {
			dispose = null;
		}
		return function () {
			cancelled = true;
			if (dispose !== null) {
				try { dispose(); } catch (e) {}
				dispose = null;
			}
		};
	}

	/**
	 * The placement state machine's next move. Pure, so the three awkward cases
	 * (still loading, a failed read, a ready payload without settings) are pinned
	 * by the regression suite instead of by watching the sidebar.
	 * @param state - the settings store snapshot.
	 * @returns "icon" | "menu" to mount, or null to keep waiting.
	 */
	function entryInstallDecision(state) {
		if (state === null || state === undefined) return "icon";
		var known = state.settings !== null && state.settings !== undefined;
		// idle / loading 时先不装，避免菜单用户刷新时闪一下图标；但**只要请求
		// 已经终结**（成功或失败）就必须装一个出来——ready 而载荷里没有 settings
		// 是异常宿主，此时"再等等"会变成"永远没有入口"。
		if (!known && state.phase !== "failed" && state.phase !== "ready") return null;
		return known ? placementOf(state.settings) : "icon";
	}

	/**
	 * Keep exactly one entry shape mounted, following the stored placement.
	 *
	 * The first decision waits for the settings read: installing the icon
	 * optimistically would flash it for menu users on every reload, and a shell
	 * that never answers falls back to the icon anyway.
	 */
	function installEntryPlacement() {
		var current = null;
		var disposeEntry = null;

		function teardown() {
			if (disposeEntry !== null) {
				try { disposeEntry(); } catch (e) {}
				disposeEntry = null;
			}
		}

		/**
		 * Hand the centre column back, but only when it is showing our page: a
		 * placement flip must not kick the user out of the plugins page.
		 */
		function releasePage() {
			var layout = liveLayout();
			if (layout === null || typeof layout.selectPanel !== "function") return;
			var info = layout.panelInfo;
			var active = info !== undefined && info !== null && typeof info.getSnapshot === "function"
				? info.getSnapshot().activePanelId
				: null;
			if (active !== TRASH_PANEL_ID) return;
			try { layout.selectPanel(null); } catch (e) {}
		}

		function install(placement) {
			teardown();
			releasePage();
			if (placement === "menu" && liveSlots() !== null) {
				// A dialog left open would cover the page it just selected.
				if (binStore.get().open === true) closeTrashPanel();
				var menuDispose = installMenuEntry();
				if (menuDispose !== null) {
					disposeEntry = menuDispose;
					return;
				}
			}
			// Either the user picked the icon, or this shell cannot host the menu
			// shape (no slot registry, or no way to inject into it): the icon always
			// works, so the entry never disappears.
			disposeEntry = installSidebarTrashEntry();
		}

		function apply() {
			var next = entryInstallDecision(settingsStore.get());
			if (next === null || next === current) return;
			current = next;
			install(next);
		}

		apply();
		var unsubscribe = settingsStore.subscribe(apply);
		void refreshSettings();
		return function () {
			unsubscribe();
			teardown();
			// A disabled/updated plugin must not leave the centre column on a page
			// whose registrations just went away.
			releasePage();
		};
	}

	// ── recycle-bin panel (own React root; Modal primitive when available) ───

	var trashPanelHost = null; // { container, root }

	/**
	 * Exactly one panel host may exist, no matter how many plugin instances are
	 * live (a hot reload can leave a previous copy of this module running).
	 */
	function ensureTrashPanelRoot() {
		var existing = document.querySelectorAll(".sd-bin-host");
		for (var i = 1; i < existing.length; i++) existing[i].remove();
		if (trashPanelHost !== null && trashPanelHost.container.isConnected === true) return trashPanelHost;
		var container = existing.length > 0 ? existing[0] : document.createElement("div");
		if (existing.length === 0) {
			container.className = "sd-bin-host";
			document.body.appendChild(container);
		}
		var root = ReactDOMClient.createRoot(container);
		trashPanelHost = { container: container, root: root };
		return trashPanelHost;
	}

	function installTrashPanelMount() {
		if (typeof document === "undefined" || document.body === null) return function () {};
		var host = ensureTrashPanelRoot();
		host.root.render(React.createElement(TrashPanelHost, null));
		void refreshBin();
		return function () { disposeTrashPanelRoot(); };
	}

	function disposeTrashPanelRoot() {
		if (trashPanelHost !== null) {
			try { trashPanelHost.root.unmount(); } catch (e) {}
			trashPanelHost.container.remove();
			trashPanelHost = null;
		}
		var leftovers = document.querySelectorAll(".sd-bin-host");
		for (var i = 0; i < leftovers.length; i++) leftovers[i].remove();
	}

	/** Is this entry already past its retention window (so a sweep will take it)? */
	function isExpiringEntry(entry) {
		var settings = binStore.get().settings;
		if (settings === null || settings === undefined || settings.autoClean !== true) return false;
		var days = settings.retentionDays;
		if (!(days > 0)) return false;
		var at = Date.parse(entry.deletedAt);
		return isFinite(at) && (Date.now() - at) >= days * 86400000;
	}

	/**
	 * One entry row.
	 * @param variant - `"page"` lays the row out for the full-width page: the
	 *   session id gets its own column and is never truncated; the dialog keeps
	 *   the compact shape (short id inside the meta line).
	 */
	function renderBinRow(entry, state, variant) {
		var wide = variant === "page";
		var meta = [{
			key: "time", label: tr("bin.label.deleted"),
			value: formatRelativeTime(entry.deletedAt)
		}];
		if (typeof entry.cwd === "string" && entry.cwd !== "") {
			// The label names the field; the value stays a value. The page also
			// exposes the full path on hover for support/debugging.
			meta.push({
				key: "cwd", label: tr("dialog.cwdLabel"), value: baseName(entry.cwd),
				path: true, title: wide ? entry.cwd : undefined
			});
		}
		if (typeof entry.sizeBytes === "number" && entry.sizeBytes > 0) {
			meta.push({ key: "size", label: tr("bin.label.size"), value: formatBytes(entry.sizeBytes) });
		}
		if (!wide) meta.push({ key: "id", label: tr("bin.label.id"), value: shortSessionId(entry.id), mono: true });
		var parts = [
			React.createElement("div", {
				key: "title", className: "sd-bin-row-title",
				title: wide ? displayTitle(entry) : undefined
			}, displayTitle(entry)),
			React.createElement("div", { key: "meta", className: "sd-bin-row-meta" },
				meta.map(function (item) {
					return React.createElement("span", {
						key: item.key,
						className: "sd-bin-field"
							+ (item.path ? " sd-bin-field-path" : "")
							+ (item.mono ? " sd-bin-field-mono" : ""),
						title: item.title
					}, [
						React.createElement("span", { key: "label", className: "sd-bin-field-label" }, item.label),
						React.createElement("span", { key: "value", className: "sd-bin-field-value" }, item.value)
					]);
				}))
		];
		if (wide) {
			// A page has the width for the real id, and a truncated one is useless
			// for support ("which session is this?"), so it is shown in full and
			// labelled instead of being squeezed into the meta line.
			parts.push(React.createElement("div", {
				key: "id", className: "sd-bin-row-id",
				title: entry.id
			}, [
				React.createElement("span", { key: "label", className: "sd-bin-row-id-label" }, "ID"),
				React.createElement("span", { key: "value", className: "sd-bin-row-id-value" }, entry.id)
			]));
		}
		if (isExpiringEntry(entry)) {
			parts.push(React.createElement("div", { key: "expiring", className: "sd-bin-row-warn" }, [
				React.createElement("span", { key: "dot", className: "sd-bin-row-warn-dot", "aria-hidden": "true" }),
				React.createElement("span", { key: "text" }, tr("bin.expiring"))
			]));
		}
		var rowError = state.rowErrors === undefined ? undefined : state.rowErrors[entry.id];
		if (typeof rowError === "string" && rowError !== "") {
			parts.push(React.createElement("div", { key: "error", className: "sd-bin-row-err" }, rowError));
		}
		var actions;
		if (state.busyId === entry.id) {
			actions = React.createElement("span", { className: "sd-bin-row-meta" }, tr("row.working"));
		} else {
			actions = [
				React.createElement("button", {
					key: "restore", type: "button", className: "sd-dlg-btn",
					onClick: function () { void restoreBinEntry(entry); }
				}, tr("bin.restore")),
				React.createElement("button", {
					key: "purge", type: "button", className: "sd-dlg-btn sd-dlg-btn-danger",
					onClick: function () { requestBinPurge(entry); }
				}, tr("bin.purge"))
			];
		}
		return React.createElement("div", {
			key: entry.id,
			className: wide ? "sd-bin-row sd-bin-row-wide" : "sd-bin-row"
		}, [
			React.createElement("div", { key: "main", className: "sd-bin-row-main" }, parts),
			React.createElement("div", { key: "actions", className: "sd-bin-row-actions" }, actions)
		]);
	}

	/**
	 * A memoized row. renderBinRow reads only state.busyId and state.rowErrors[id],
	 * so the rest of the bin state (confirm / notice / visible / another row's
	 * busyId) no longer rebuilds every visible row on each store change.
	 */
	function BinRowView(props) {
		var rowState = { busyId: props.busy === true ? props.entry.id : null, rowErrors: undefined };
		if (props.rowError !== undefined) {
			rowState.rowErrors = {};
			rowState.rowErrors[props.entry.id] = props.rowError;
		}
		return renderBinRow(props.entry, rowState, props.variant);
	}
	var BinRow = React.memo(BinRowView, function (prev, next) {
		return prev.entry === next.entry && prev.variant === next.variant &&
			prev.busy === next.busy && prev.rowError === next.rowError;
	});

	function renderBinConfirm(confirm) {
		var text = confirm.kind === "purge"
			? tr("bin.confirmPurge", { name: confirm.name })
			: tr("bin.confirmEmpty", { n: confirm.count, size: confirm.size });
		var children = [React.createElement("div", { key: "text", className: "sd-bin-confirm-text" }, text)];
		if (typeof confirm.error === "string" && confirm.error !== "") {
			children.push(React.createElement("div", { key: "error", className: "sd-bin-row-err" }, confirm.error));
		}
		children.push(React.createElement("button", {
			key: "no", type: "button", className: "sd-dlg-btn",
			disabled: confirm.busy === true, onClick: cancelBinConfirm
		}, tr("bin.cancel")));
		children.push(React.createElement("button", {
			key: "yes", type: "button", className: "sd-dlg-btn sd-dlg-btn-danger",
			disabled: confirm.busy === true, onClick: confirmBinAction
		}, confirm.busy === true ? tr("row.working") : tr("bin.confirm")));
		return React.createElement("div", { key: "confirm", className: "sd-bin-confirm" }, children);
	}

	/** The retention line as a quiet amber chip; the dot is the only amber. */
	function renderBinPolicyChip() {
		var policy = binPolicyText();
		if (policy === null) return null;
		var settings = binStore.get().settings;
		var off = !(settings !== null && settings !== undefined
			&& settings.autoClean === true && settings.retentionDays > 0);
		return React.createElement("button", {
			key: "policy", type: "button",
			className: "sd-bin-policy-btn sd-bin-policy-chip" + (off ? " is-off" : ""),
			title: tr("settings.section"), onClick: openSettingsFromBin
		}, [
			off ? null : React.createElement("span", {
				key: "dot", className: "sd-bin-policy-dot", "aria-hidden": "true"
			}),
			React.createElement("span", { key: "text" }, policy),
			React.createElement("span", {
				key: "chevron", className: "sd-bin-policy-chevron", "aria-hidden": "true"
			}, "›")
		]);
	}

	function renderBinFooter(state, count, variant) {
		var page = variant === "page";
		var left = [];
		if (page) {
			left.push(React.createElement("span", {
				key: "hint", className: "sd-bin-footer-hint"
			}, tr("bin.page.footerHint")));
		} else {
			left.push(React.createElement("span", { key: "stats" },
				tr("bin.footer", { n: count, size: formatBytes(state.totalBytes) })));
			var policy = renderBinPolicyChip();
			if (policy !== null) left.push(policy);
		}
		var actions = [];
		if (count > 0) {
			actions.push(React.createElement("button", {
				key: "empty", type: "button", className: "sd-bin-link", onClick: requestBinEmpty
			}, tr("bin.emptyAll")));
		}
		return React.createElement("div", { key: "footer", className: "sd-bin-footer" }, [
			React.createElement("span", { key: "left", className: "sd-bin-footer-left" }, left),
			React.createElement("div", { key: "right", className: "sd-bin-footer-actions" }, actions)
		]);
	}

	/** The panel's contents: loading/empty/list, notices, confirm strip, footer. */
	function TrashPanelBody(props) {
		var state = props.state;
		// The same body serves the dialog and the page; only the row density and
		// the id treatment differ (see renderBinRow).
		var variant = props.variant === "page" ? "page" : "dialog";
		var entries = Array.isArray(state.entries) ? state.entries : [];
		var visible = entries.slice(0, state.visible);
		var children = [];
		if (state.phase === "loading" && entries.length === 0) {
			children.push(React.createElement("div", { key: "loading", className: "sd-bin-status" }, tr("bin.loading")));
		} else if (state.phase === "failed" && entries.length === 0) {
			children.push(React.createElement("div", { key: "failed", className: "sd-bin-status" }, [
				React.createElement("span", { key: "text" }, tr("bin.loadFailed") + " "),
				React.createElement("button", {
					key: "retry", type: "button", className: "sd-bin-link",
					onClick: function () { void refreshBin(); }
				}, tr("bin.retry"))
			]));
		} else if (entries.length === 0) {
			children.push(React.createElement("div", { key: "empty", className: "sd-bin-empty" }, [
				React.createElement("div", { key: "title" }, tr("bin.empty.title")),
				React.createElement("div", { key: "hint", className: "sd-bin-empty-hint" }, tr("bin.empty.hint"))
			]));
		} else {
			children.push(React.createElement("div", { key: "list", className: "sd-bin-list" },
				visible.map(function (entry) {
					return React.createElement(BinRow, {
						key: entry.id,
						entry: entry,
						variant: variant,
						busy: state.busyId === entry.id,
						rowError: state.rowErrors === undefined ? undefined : state.rowErrors[entry.id]
					});
				})));
			if (entries.length > visible.length) {
				children.push(React.createElement("button", {
					key: "more", type: "button", className: "sd-bin-more",
					onClick: function () { binStore.set({ visible: binStore.get().visible + BIN_PAGE_SIZE }); }
				}, tr("bin.loadMore")));
			}
		}
		if (typeof state.notice === "string" && state.notice !== "") {
			children.push(React.createElement("div", { key: "notice", className: "sd-bin-notice" }, state.notice));
		}
		if (typeof state.error === "string" && state.error !== "") {
			children.push(React.createElement("div", { key: "error", className: "sd-bin-error" }, state.error));
		}
		if (state.confirm !== null) children.push(renderBinConfirm(state.confirm));
		children.push(renderBinFooter(state, entries.length, variant));
		// Wrapper matters: every rule above assumes the body is a flex column
		// (`.sd-bin-body`), which is what makes the list scroll and keeps the
		// confirm strip and footer pinned below it.
		return React.createElement("div", { className: "sd-bin-body" }, children);
	}

	/**
	 * The mounted panel. With the Modal primitive the shell owns the card, the
	 * mask, the focus layer and Escape; without it the plugin draws the same
	 * surface with its own classes.
	 */
	function TrashPanelHost() {
		var state = useStore(binStore);
		var Modal = primitive("Modal");
		React.useEffect(function () {
			if (Modal !== null || state.open !== true) return function () {};
			function onKey(e) { if (e.key === "Escape") closeTrashPanel(); }
			document.addEventListener("keydown", onKey);
			return function () { document.removeEventListener("keydown", onKey); };
		}, [state.open, Modal]);
		if (state.open !== true) return null;
		var body = React.createElement(TrashPanelBody, { key: "body", state: state });
		if (Modal !== null) {
			return React.createElement(Modal, {
				open: true,
				onClose: closeTrashPanel,
				title: tr("bin.title"),
				closeLabel: tr("bin.close"),
				description: tr("bin.panel.subtitle"),
				// The shell caps a modal card at 380px; this list needs the room.
				className: "sd-bin-modal"
			}, body);
		}
		return React.createElement("div", { className: "sd-bin-root" }, [
			React.createElement("div", {
				key: "mask", className: "sd-bin-mask",
				onClick: closeTrashPanel
			}),
			React.createElement("div", {
				key: "card", className: "sd-bin-card", role: "dialog",
				"aria-modal": "true", "aria-label": tr("bin.title")
			}, [
				React.createElement("div", { key: "head", className: "sd-bin-head" }, [
					React.createElement("span", { key: "mark", className: "sd-bin-head-mark" },
						React.createElement("span", {
							key: "icon", className: "sd-icon",
							dangerouslySetInnerHTML: { __html: ICON }
						})),
					React.createElement("div", { key: "text", className: "sd-bin-head-text" }, [
						React.createElement("div", {
							key: "overline", className: "sd-bin-head-overline"
						}, tr("bin.overline")),
						React.createElement("div", { key: "title-row", className: "sd-bin-head-title-row" }, [
							React.createElement("span", {
								key: "title", className: "sd-bin-head-title"
							}, tr("bin.title")),
							React.createElement("span", {
								key: "count", className: "sd-bin-head-count"
							}, tr("bin.count", { n: state.entries.length }))
						]),
						React.createElement("div", {
							key: "sub", className: "sd-bin-head-sub"
						}, tr("bin.panel.subtitle"))
					]),
					React.createElement("button", {
						key: "close", type: "button", className: "sd-bin-head-close",
						"aria-label": tr("bin.close"), onClick: closeTrashPanel
					}, "✕")
				]),
				body
			])
		]);
	}

	function disposeDialogHost() {
		if (dialogHost !== null) {
			try { dialogHost.root.unmount(); } catch (e) {}
			dialogHost.container.remove();
			dialogHost = null;
		}
		// Never leave a host behind for a successor instance to re-render into.
		var leftovers = document.querySelectorAll(".sd-dlg-host");
		for (var i = 0; i < leftovers.length; i++) leftovers[i].remove();
	}

	// ── menu placement: the sidebar's global panel list ──────────────────────
	//
	// Upstream pairs every row in that list with a `main` panel keyed by the same
	// id (`layout.selectPanel` throws otherwise), so menu placement registers
	// two cells: the glyph in `sidebar.panellist` and the page in `main`. The
	// page reuses the dialog's body, so both shapes share one state machine.

	/** The glyph the panel row injects; the row owns the button and its click. */
	function TrashEntryGlyph(props) {
		var size = props !== null && props !== undefined && typeof props.size === "number"
			? props.size
			: 16;
		return React.createElement("span", {
			className: "sd-icon sd-bin-glyph",
			dangerouslySetInnerHTML: { __html: iconMarkup(size) }
		});
	}

	/** The bin as a full page in the centre column. */
	function TrashPage() {
		var state = useStore(binStore);
		React.useEffect(function () {
			void refreshBin();
		}, []);
		var count = state.entries.length;
		return React.createElement("div", {
			className: "sd-bin-page",
			role: "region",
			"aria-label": tr("bin.title")
		}, [
			React.createElement("div", { key: "inner", className: "sd-bin-page-inner" }, [
				// No glyph in the page head: the title reads as a page heading, and
				// the sidebar row above it already carries the icon.
				React.createElement("div", { key: "head", className: "sd-bin-page-head" }, [
					React.createElement("div", { key: "main", className: "sd-bin-page-head-main" }, [
						React.createElement("div", {
							key: "eyebrow", className: "sd-bin-page-eyebrow"
						}, tr("bin.overline")),
						React.createElement("div", { key: "title-row", className: "sd-bin-page-title-row" }, [
							React.createElement("div", {
								key: "title", className: "sd-bin-page-title"
							}, tr("bin.title")),
							React.createElement("span", {
								key: "count", className: "sd-bin-head-count"
							}, tr("bin.count", { n: count }))
						]),
						React.createElement("p", {
							key: "sub", className: "sd-bin-page-sub"
						}, tr("bin.page.subtitle"))
					]),
					React.createElement("div", { key: "aside", className: "sd-bin-page-head-aside" }, [
						React.createElement("span", { key: "size", className: "sd-bin-page-size" }, [
							React.createElement("span", {
								key: "label", className: "sd-bin-page-size-label"
							}, tr("bin.label.size")),
							React.createElement("span", {
								key: "value", className: "sd-bin-page-size-value"
							}, formatBytes(state.totalBytes))
						]),
						renderBinPolicyChip()
					])
				]),
				React.createElement("div", { key: "body", className: "sd-bin-page-body" },
					React.createElement(TrashPanelBody, { state: state, variant: "page" }))
			])
		]);
	}

	// ── settings page ────────────────────────────────────────────────────────
	//
	// One page in the shell's Settings panel (`settings.section`). The shell owns
	// the panel, the nav and the scrolling; the page owns its controls and talks
	// to the plugin's own host route. Controls come from the UI primitives when
	// the shell ships them, and from the plugin's own markup otherwise.

	/** A two-state switch: the primitive when present, else the same semantics. */
	function SwitchControl(props) {
		var Switch = primitive("Switch");
		if (Switch !== null) {
			return React.createElement(Switch, {
				checked: props.checked === true,
				onChange: props.onChange,
				label: props.label,
				disabled: props.disabled === true,
				title: props.title
			});
		}
		return React.createElement("button", {
			type: "button",
			role: "switch",
			"aria-checked": props.checked === true,
			"aria-label": props.label,
			title: props.title,
			disabled: props.disabled === true,
			className: "sd-set-switch",
			onClick: function () { props.onChange(props.checked !== true); }
		}, React.createElement("span", null));
	}

	/**
	 * The retention picker: the shell's menu look (filled pill + menu-surface
	 * card), not a native <select>. A native select draws its option list with
	 * the OS widget — a white popup with our near-white label colour in dark
	 * mode, i.e. invisible text — and no CSS reaches inside it. The custom card
	 * paints with the menu tokens, so it reads correctly in both themes.
	 */
	function RetentionControl(props) {
		var [open, setOpen] = React.useState(false);
		var rootRef = React.useRef(null);
		React.useEffect(function () {
			if (!open) return undefined;
			var onPointer = function (event) {
				if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false);
			};
			var onKey = function (event) { if (event.key === "Escape") setOpen(false); };
			document.addEventListener("mousedown", onPointer);
			document.addEventListener("keydown", onKey);
			return function () {
				document.removeEventListener("mousedown", onPointer);
				document.removeEventListener("keydown", onKey);
			};
		}, [open]);
		var options = retentionOptions();
		var current = String(props.value);
		return React.createElement("div", { className: "sd-set-select", ref: rootRef },
			React.createElement("button", {
				type: "button",
				className: "sd-set-trigger",
				"aria-haspopup": "listbox",
				"aria-expanded": open,
				"aria-label": tr("settings.retention"),
				disabled: props.disabled === true,
				onClick: function () { setOpen(!open); }
			}, React.createElement("span", null, retentionLabel(props.value)),
			React.createElement("svg", {
				className: "sd-set-chevron", viewBox: "0 0 12 12", "aria-hidden": "true"
			}, React.createElement("path", {
				d: "M2.5 4.25 6 7.75l3.5-3.5", fill: "none", stroke: "currentColor",
				strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round"
			}))),
			open ? React.createElement("div", {
				key: "list", className: "sd-set-list", role: "listbox",
				"aria-label": tr("settings.retention")
			}, options.map(function (option) {
				return React.createElement("button", {
					key: option.value,
					type: "button",
					role: "option",
					className: "sd-set-option",
					"aria-selected": option.value === current,
					onClick: function () {
						setOpen(false);
						if (option.value !== current) props.onChange(Number(option.value));
					}
				}, React.createElement("span", { className: "sd-set-option-label" }, option.label),
				React.createElement("svg", {
					className: "sd-set-check", viewBox: "0 0 16 16", "aria-hidden": "true"
				}, React.createElement("path", {
					d: "M3.5 8.5 6.5 11.5 12.5 4.5", fill: "none", stroke: "currentColor",
					strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round"
				})));
			})) : null);
	}

	/**
	 * Where the bin entry lives. Both shapes read the same store; the choice only
	 * changes the surface the user meets (see the settings row's hint).
	 */
	function PlacementControl(props) {
		var Segmented = primitive("SegmentedControl");
		var options = [
			{ value: "icon", label: tr("settings.entryPlacement.icon") },
			{ value: "menu", label: tr("settings.entryPlacement.menu") }
		];
		if (Segmented !== null) {
			return React.createElement(Segmented, {
				id: "session-purge-placement",
				value: props.value,
				options: options,
				onChange: props.onChange,
				label: tr("settings.entryPlacement"),
				disabled: props.disabled === true
			});
		}
		return React.createElement("div", {
			className: "sd-set-segment", role: "group", "aria-label": tr("settings.entryPlacement")
		}, options.map(function (option) {
			var active = option.value === props.value;
			return React.createElement("button", {
				key: option.value,
				type: "button",
				className: "sd-set-segment-btn",
				"aria-pressed": active,
				disabled: props.disabled === true,
				onClick: function () { if (!active) props.onChange(option.value); }
			}, option.label);
		}));
	}

	/** The sweep interval: a number input that validates on commit. */
	function IntervalControl(props) {
		var Input = primitive("Input");
		var commit = function (element) {
			var next = Number(element.value);
			if (Number.isInteger(next) && next >= SWEEP_INTERVAL_MIN && next <= SWEEP_INTERVAL_MAX) {
				if (next !== props.value) props.onChange(next);
				return;
			}
			// An illegal value snaps back to what the host actually stored.
			element.value = String(props.value);
		};
		var attributes = {
			key: String(props.value),
			type: "number",
			min: SWEEP_INTERVAL_MIN,
			max: SWEEP_INTERVAL_MAX,
			step: 1,
			defaultValue: props.value,
			disabled: props.disabled === true,
			"aria-label": tr("settings.sweepInterval"),
			onBlur: function (event) { commit(event.currentTarget); },
			onKeyDown: function (event) {
				if (event.key === "Enter") commit(event.currentTarget);
			}
		};
		if (Input !== null) return React.createElement(Input, attributes);
		attributes.className = "sd-set-number";
		return React.createElement("input", attributes);
	}

	/** One settings row: label + hint on the left, the control on the right. */
	function settingsRow(key, label, hint, control, inactive) {
		return React.createElement("div", {
			key: key,
			className: "sd-set-row",
			"data-inactive": inactive === true ? "true" : undefined
		}, [
			React.createElement("div", { key: "main", className: "sd-set-row-main" }, [
				React.createElement("div", { key: "label", className: "sd-set-label" }, label),
				hint === null ? null : React.createElement("div", { key: "hint", className: "sd-set-hint" }, hint)
			]),
			React.createElement("div", { key: "control", className: "sd-set-control" }, control)
		]);
	}

	/** The settings page itself. */
	function SettingsSection(props) {
		var state = useStore(settingsStore);
		var close = props !== null && props !== undefined && typeof props.close === "function"
			? props.close
			: null;
		React.useEffect(function () {
			// A version may already be known from the bin load; start the update
			// check now, and again after the settings read in case only it answered.
			maybeCheckForUpdate();
			void refreshSettings().then(function () { maybeCheckForUpdate(); });
		}, []);

		var settings = state.settings;
		var ready = state.phase === "ready" && settings !== null && settings !== undefined;
		var saving = state.saving;
		var busy = saving !== null;
		var autoClean = ready && settings.autoClean === true;
		var keepForever = ready && !(settings.retentionDays > 0);
		var children = [
			React.createElement("h2", { key: "heading", className: "sd-set-heading" }, tr("settings.section"))
		];

		if (state.phase === "loading" || (state.phase === "idle" && !ready)) {
			children.push(React.createElement("div", { key: "loading", className: "sd-set-stats" }, tr("bin.loading")));
		} else if (state.phase === "failed" && !ready) {
			children.push(React.createElement("div", { key: "failed", className: "sd-set-stats" }, [
				React.createElement("span", { key: "text" }, tr("settings.unavailable") + " "),
				React.createElement("button", {
					key: "retry", type: "button", className: "sd-bin-link",
					onClick: function () { void refreshSettings(); }
				}, tr("bin.retry"))
			]));
		} else if (ready) {
			children.push(React.createElement("div", { key: "stats", className: "sd-set-stats" },
				tr("settings.stats", {
					n: state.stats === null || state.stats === undefined ? 0 : state.stats.count,
					size: formatBytes(state.stats === null || state.stats === undefined ? 0 : state.stats.totalBytes),
					when: lastSweepText(state.stats)
				})));

			children.push(settingsRow("autoClean",
				tr("settings.autoClean"), tr("settings.autoCleanHint"),
				React.createElement(SwitchControl, {
					checked: autoClean,
					disabled: busy,
					label: tr("settings.autoClean"),
					onChange: function (next) { void saveSetting("autoClean", next); }
				})));

			children.push(settingsRow("retention",
				tr("settings.retention"), tr("settings.retentionHint"),
				React.createElement(RetentionControl, {
					value: settings.retentionDays,
					disabled: busy,
					onChange: function (next) { void saveSetting("retentionDays", next); }
				})));

			children.push(settingsRow("sweepOnBoot",
				tr("settings.sweepOnBoot"), tr("settings.sweepOnBootHint"),
				React.createElement(SwitchControl, {
					checked: ready && settings.sweepOnBoot === true,
					// Both schedule controls only mean something while auto-clean
					// is on, so they lock together with it.
					disabled: busy || !autoClean,
					title: autoClean ? undefined : tr("settings.autoCleanHint"),
					label: tr("settings.sweepOnBoot"),
					onChange: function (next) { void saveSetting("sweepOnBoot", next); }
				}), !autoClean));

			children.push(settingsRow("interval",
				tr("settings.sweepInterval"), tr("settings.sweepIntervalHint"),
				React.createElement(IntervalControl, {
					value: settings.sweepIntervalHours,
					disabled: busy || !autoClean,
					onChange: function (next) { void saveSetting("sweepIntervalHours", next); }
				}), !autoClean));

			children.push(settingsRow("placement",
				tr("settings.entryPlacement"), tr("settings.entryPlacementHint"),
				React.createElement(PlacementControl, {
					value: settings.entryPlacement === "menu" ? "menu" : "icon",
					disabled: busy,
					onChange: function (next) { void saveSetting("entryPlacement", next); }
				})));

			var actions = [
				React.createElement("button", {
					key: "sweep", type: "button", className: "sd-dlg-btn",
					disabled: busy || !autoClean || keepForever,
					onClick: function () { void runSweepNow(); }
				}, saving === "sweep" ? tr("row.working") : tr("settings.sweepNow")),
				React.createElement("button", {
					key: "bin", type: "button", className: "sd-dlg-btn sd-dlg-btn-primary",
					onClick: function () {
						if (close !== null) close();
						openTrashPanel();
					}
				}, tr("settings.openBin"))
			];
			children.push(React.createElement("div", { key: "actions", className: "sd-set-actions" }, actions));
		}

		if (typeof state.notice === "string" && state.notice !== "") {
			children.push(React.createElement("div", { key: "notice", className: "sd-set-notice" }, state.notice));
		}
		if (typeof state.error === "string" && state.error !== "") {
			children.push(React.createElement("div", { key: "error", className: "sd-set-error" }, state.error));
		}

		// The footer closes the page with the host's own version. The update line
		// only appears when the (best-effort) npm check produced a comparable
		// answer: an offline page shows the version alone rather than a warning.
		var version = state.version;
		if (typeof version === "string" && version !== "") {
			var about = [
				React.createElement("div", { key: "version", className: "sd-set-version" },
					tr("settings.version", { version: version }))
			];
			var update = state.update;
			if (update !== null && update.newer === true) {
				about.push(React.createElement("div", { key: "update", className: "sd-set-update" },
					React.createElement("a", {
						className: "sd-set-link",
						href: NPM_PACKAGE_URL,
						target: "_blank",
						rel: "noreferrer",
						title: tr("settings.viewOnNpm")
					}, tr("settings.updateAvailable", { version: update.latest }))));
			} else if (update !== null && update.same === true) {
				about.push(React.createElement("div", { key: "update", className: "sd-set-update" },
					tr("settings.upToDate")));
			}
			children.push(React.createElement("div", { key: "about", className: "sd-set-about" }, about));
		}

		return React.createElement("div", { className: "sd-set" }, children);
	}

	/**
	 * Register the page with the shell's settings domain.
	 *
	 * `slots` is resolved through an optional injection (never the module's own
	 * `inject` list): the gate is hard, and a shell without the settings domain
	 * must leave the rest of the plugin alone. `slots.inject` also waits for the
	 * declaration, so registration order cannot matter.
	 */
	function installSettingsSection(ctx) {
		if (ctxRef === null || typeof ctxRef.inject !== "function") return;
		ctxRef.inject(["slots"], function (scope) {
			if (scope === undefined || scope === null || scope.slots === undefined) return;
			try {
				scope.slots.inject("settings.section", function () {
					return scope.slots.register({
						name: "settings.section",
						id: "session-purge",
						// Built-ins run -10..20 and the community convention is 40, so
						// the page lands after the shipped ones.
						order: 50,
						// A thunk: the shell re-reads it on every locale revision, so a
						// language switch relabels the nav row without re-registering.
						label: function () { return tr("settings.section"); }
					}, SettingsSection);
				});
			} catch (e) {
				// A shell without the settings domain: the host route stays the only
				// way in, and nothing else degrades.
			}
		});
	}

	/**
	 * Mark the plugin's settings nav row, so the stylesheet can swap the shell's
	 * fallback gear for the bin glyph (see the icon comment near `ICON`).
	 *
	 * The row is found by its localized label inside a `<nav>`, which is the one
	 * identifying detail the slot contract exposes to the DOM; the marker is an
	 * attribute (not a node) so React keeps ownership of every child it renders.
	 */
	function markSettingsNavIcon() {
		if (typeof document === "undefined") return;
		// 流式输出时 body 的 childList 持续变化，这个函数每 150ms 会被叫一次。
		// 没开设置对话框时既没有 nav 可标，也就别做那次跨全文档的 querySelectorAll。
		if (typeof document.querySelector === "function" &&
			document.querySelector("[role=\"dialog\"]") === null) return;
		var label = tr("settings.section");
		var buttons = document.querySelectorAll("[role=\"dialog\"] nav button");
		for (var i = 0; i < buttons.length; i++) {
			var button = buttons[i];
			var text = typeof button.textContent === "string" ? button.textContent.trim() : "";
			// Marking is one-way: a locale switch may update the label's text
			// without a childList mutation, and removing/re-adding the marker on
			// a transient mismatch would leave the gear on screen. Rows are keyed
			// by section id, so this button is never recycled for another page.
			if (text === label) button.setAttribute(SETTINGS_NAV_ATTR, "trash");
		}
	}

	/** Re-mark the row whenever the settings panel (re)mounts; idempotent. */
	function installSettingsNavIcon() {
		if (typeof document === "undefined" || document.body === null) return function () {};
		var scheduled = false;
		function schedule() {
			if (scheduled) return;
			scheduled = true;
			setTimeout(function () {
				scheduled = false;
				markSettingsNavIcon();
			}, 150);
		}
		markSettingsNavIcon();
		var observer = new MutationObserver(schedule);
		// childList only: the label's text is stable while the row is mounted, and
		// observing characterData would fire for every streamed token in the app.
		observer.observe(document.body, { childList: true, subtree: true });
		return function () { observer.disconnect(); };
	}

	/**
	 * Pure decision for what the confirm dialog does with a /trash response,
	 * split out so the regression suite can pin the contract without a DOM:
	 * a completed move leaves the dialog entirely (the toast takes over), a
	 * queued move and every failure keep it open.
	 * @param res - parsed response body, or null when parsing failed.
	 * @param target - the captured session the dialog was opened for.
	 * @returns `{kind:"queued"}`, `{kind:"trashed", name}` or `{kind:"error", code}`.
	 */
	function trashOutcome(res, target) {
		if (res !== null && res !== undefined && res.ok === true) {
			if (res.mode === "queued") return { kind: "queued" };
			// Remember only the outcome: which session moved and that it worked.
			// The host's name is a fallback for the DOM-capture path, which can
			// only ever produce an id.
			var name = target.title ||
				(typeof res.name === "string" && res.name !== "" ? res.name : null) ||
				target.id;
			return { kind: "trashed", name: name };
		}
		var code = res && typeof res.code === "string" ? res.code : "fallback";
		return { kind: "error", code: code };
	}

	/**
	 * Split "Auto-clean: keep 30 days" into the quiet label and the answer.
	 * Returns null when the copy has no separator, so the caller can fall back
	 * to rendering the whole line instead of hiding it.
	 */
	function splitPolicyText(text) {
		var match = /^([^：:]{1,24})[：:]\s*(.+)$/u.exec(typeof text === "string" ? text : "");
		return match === null ? null : { label: match[1], value: match[2] };
	}

	/**
	 * Two-step confirmation shown when the menu's move-to-bin item is chosen.
	 *
	 * The action is reversible, so the confirming button is neutral (not danger
	 * red). A completed move closes the dialog and reports through the toast —
	 * success needs no further decision, and demanding a click to acknowledge
	 * it would be a second confirmation. Every other terminal state (nothing
	 * located, queued for a restart, an error) stays in the dialog: those still
	 * describe an operation the user should treat with the same care as the
	 * confirmation, and a banner that fades away in seconds cannot carry them.
	 */
	function TrashConfirmDialog(props) {
		var target = (props && props.target) || {};
		var onClose = props && typeof props.onClose === "function" ? props.onClose : function () {};
		var policy = props && typeof props.policy === "string" ? props.policy : null;
		var busyState = React.useState(false);
		var busy = busyState[0];
		var setBusy = busyState[1];
		var errState = React.useState(null);
		var err = errState[0];
		var setErr = errState[1];
		var queuedState = React.useState(false);
		var queued = queuedState[0];
		var setQueued = queuedState[1];

		React.useEffect(function () {
			function onKey(e) { if (e.key === "Escape" && !busy) onClose(); }
			document.addEventListener("keydown", onKey);
			return function () { document.removeEventListener("keydown", onKey); };
		}, [busy, onClose]);

		var locateFail = target.locateFail === true;
		var running = target.running === true;

		function onConfirm() {
			setBusy(true);
			setErr(null);
			fetch("/session-purge/trash", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ sessionId: target.id, title: target.title }),
				cache: "no-store"
			}).then(function (res) {
				return res.json().catch(function () { return null; });
			}).then(function (res) {
				setBusy(false);
				var outcome = trashOutcome(res, target);
				if (outcome.kind === "queued") { setQueued(true); return; }
				if (outcome.kind === "trashed") {
					// Close first: the banner replaces the dialog, it does not
					// stack on top of it. The row must leave the list, and the
					// bin's own count/tooltip must follow — both are
					// re-baselined from the host.
					onClose();
					showTrashToast(outcome.name);
					refreshSessions();
					void refreshBin();
					return;
				}
				setErr(tr("error." + outcome.code));
			}, function (e) {
				setBusy(false);
				setErr(String(e && e.message ? e.message : e));
			});
		}

		var name = target.title || target.id;
		// "Auto-clean: keep 30 days" is two levels of information. Split it so
		// the label can stay quiet and the answer can carry the emphasis.
		var policyParts = policy !== null && !queued ? splitPolicyText(policy) : null;
		var policyOff = policy !== null && policy === tr("bin.policyOff");
		var body = [];
		if (locateFail) {
			body.push(React.createElement("div", { key: "t", className: "sd-dlg-text" }, tr("dialog.locateFail")));
		} else {
			var rows = [];
			if (target.cwd) {
				rows.push(React.createElement("div", { key: "cwd", className: "sd-dlg-row" }, [
					React.createElement("dt", { key: "l", className: "sd-dlg-label" }, tr("dialog.cwdLabel")),
					React.createElement("dd", {
						key: "v", className: "sd-dlg-value sd-dlg-path", title: target.cwd
					}, target.cwd)
				]));
			}
			if (policyParts !== null) {
				var badgeChildren = [];
				if (!policyOff) {
					badgeChildren.push(React.createElement("span", {
						key: "dot", className: "sd-dlg-badge-dot", "aria-hidden": "true"
					}));
				}
				badgeChildren.push(React.createElement("span", { key: "v" }, policyParts.value));
				rows.push(React.createElement("div", { key: "policy", className: "sd-dlg-row" }, [
					React.createElement("dt", { key: "l", className: "sd-dlg-label" }, policyParts.label),
					React.createElement("dd", { key: "v", className: "sd-dlg-value" },
						React.createElement("span", {
							className: policyOff ? "sd-dlg-badge sd-dlg-badge-muted" : "sd-dlg-badge"
						}, badgeChildren))
				]));
			}
			body.push(React.createElement("div", { key: "p", className: "sd-dlg-panel" }, [
				React.createElement("div", { key: "s", className: "sd-dlg-subject" }, [
					React.createElement("div", { key: "o", className: "sd-dlg-overline" }, tr("dialog.trash.subject")),
					React.createElement("div", { key: "n", className: "sd-dlg-subject-name" }, name)
				]),
				rows.length > 0 ? React.createElement("dl", { key: "m", className: "sd-dlg-meta" }, rows) : null
			]));
			// A policy string without a separator still has to be visible; keep
			// the old whole-line fallback instead of dropping information.
			if (policy !== null && !queued && policyParts === null) {
				body.push(React.createElement("div", { key: "p2", className: "sd-dlg-note" }, policy));
			}
			if (running) {
				body.push(React.createElement("div", { key: "r", className: "sd-dlg-note sd-dlg-note-warn" }, tr("row.locked")));
			}
			if (queued) {
				body.push(React.createElement("div", { key: "q", className: "sd-dlg-note" }, tr("dialog.trash.queued")));
			}
		}
		if (err !== null) {
			body.push(React.createElement("div", { key: "e", className: "sd-dlg-err" }, err));
		}

		var actions = [];
		if (queued || locateFail) {
			actions.push(React.createElement("button", {
				key: "ok", type: "button", className: "sd-dlg-btn sd-dlg-btn-warn",
				onClick: onClose, autoFocus: true
			}, tr("bin.close")));
		} else {
			actions.push(React.createElement("button", {
				key: "no", type: "button", className: "sd-dlg-btn", onClick: onClose, disabled: busy,
				autoFocus: true
			}, tr("row.cancel")));
			actions.push(React.createElement("button", {
				key: "yes", type: "button", className: "sd-dlg-btn sd-dlg-btn-primary",
				onClick: onConfirm, disabled: busy || running
			}, busy ? tr("row.working") : tr("row.trash")));
		}

		return React.createElement("div", null, [
			React.createElement("div", { key: "b", className: "sd-dlg-backdrop", onClick: function () { if (!busy) onClose(); } }),
			React.createElement("div", {
				key: "d",
				className: "sd-dlg",
				role: "alertdialog",
				"aria-modal": "true",
				"aria-label": tr("dialog.trash.title")
			}, [
				React.createElement("div", { key: "h", className: "sd-dlg-head" }, [
					React.createElement("span", { key: "i", className: "sd-dlg-mark" },
						React.createElement("span", {
							key: "g", className: "sd-icon",
							dangerouslySetInnerHTML: { __html: ICON }
						})),
					React.createElement("div", { key: "x", className: "sd-dlg-heading" }, [
						React.createElement("h2", { key: "t", className: "sd-dlg-title" },
							React.createElement("span", { key: "l" }, tr("dialog.trash.title"))),
						locateFail ? null : React.createElement("div", { key: "s", className: "sd-dlg-subtitle" }, tr("dialog.trash.reversible"))
					])
				]),
				React.createElement("div", { key: "b", className: "sd-dlg-body" }, body),
				React.createElement("div", { key: "a", className: "sd-dlg-actions" }, actions)
			])
		]);
	}

	// ── module state bound in apply() ────────────────────────────────────────
	var ctxRef = null;
	var sessionsService = null;
	var pendingCapture = { session: null };
	/** Whether the sidebar entry found its anchor (reported by diagnostics). */
	var entryInjected = false;

	/**
	 * The live locale service, resolved on every call rather than captured once
	 * in apply(). Two reasons: the client entry graph does not guarantee the
	 * locale row is active before this plugin's fiber (so an early mount would
	 * otherwise fall back to Chinese forever), and a plain lookup each time also
	 * follows a service the runtime replaced. `ctx.get()` is a property read,
	 * so there is nothing to cache.
	 * @returns the locale service, or null when it is absent or unreadable.
	 */
	function liveLocale() {
		try {
			if (ctxRef !== null && typeof ctxRef.get === "function") {
				return ctxRef.get("locale") || null;
			}
		} catch (e) {}
		return null;
	}

	function tr(key, params) {
		var lid = "zh";
		try {
			var locale = liveLocale();
			if (locale !== null && typeof locale.getLocale === "function") {
				var snap = locale.getLocale();
				if (snap !== undefined && snap !== null && snap.active === "en") lid = "en";
			}
		} catch (e) {}
		var dict = DICTS[lid] || DICTS.zh;
		var text = dict[key];
		if (typeof text !== "string") text = DICTS.zh[key];
		if (typeof text !== "string") text = key;
		if (params !== undefined && params !== null) {
			text = text.replace(/\{(\w+)\}/g, function (all, name) {
				var v = params[name];
				return v === undefined || v === null ? "" : String(v);
			});
		}
		return text;
	}

	var inject = ["sessions"];

	function apply(ctx) {
		ctxRef = ctx;
		sessionsService = ctx.sessions;
		ctx.effect(insertStyles, "session-purge: styles");
		// Append "移入回收站" to the session-row context menu (rename/fork/archive)
		// via DOM-level injection — the row menu is built inside another package
		// and this plugin reaches it at the DOM level (see the comment block
		// above the injection helpers).
		ctx.effect(installSessionMenuInjection, "session-purge: session menu injection");
		// The entry shape follows the stored placement: the fourth icon on the
		// workspace row (a self-healing DOM mount, upstream has no seat there —
		// design.md §2.1), or a row in the sidebar's global panel list backed by
		// a real `main` page (design.md §7.5).
		ctx.effect(installEntryPlacement, "session-purge: sidebar entry");
		ctx.effect(installTrashPanelMount, "session-purge: trash panel");
		// The settings page registers into the shell's settings domain; a shell
		// without it keeps working (the host route remains the only way in).
		installSettingsSection(ctx);
		// The section contract has no icon option, so the nav row is marked for a
		// CSS glyph swap (the shell's own fallback is a gear).
		ctx.effect(installSettingsNavIcon, "session-purge: settings nav icon");
		ctx.effect(function () {
			return function () {
				disposeDialogHost();
				disposeTrashPanelRoot();
			};
		}, "session-purge: overlay hosts");
	}

	exports.name = "session-purge";
	exports.inject = inject;
	exports.apply = apply;
	// @internal Regression-test surface for the pure menu/sidebar helpers (see
	// tools/helpers.test.mjs) and for rendering the dialog and the panel under
	// real React (tools/dialog-render-probe.mjs, tools/trash-panel-probe.mjs).
	// Not plugin API: the host loader only reads name/inject/apply, and nothing
	// here runs until a caller invokes it.
	/**
	 * Bind the context `tr()` reads the locale through, without a real component
	 * tree or `apply()`'s DOM side effects. Used by the regression suite in
	 * tools/helpers.test.mjs; not plugin API.
	 */
	exports.__testMountLocale = function (ctx) {
		ctxRef = ctx;
	};

	exports.__test = {
		SESSION_MENU_SEQUENCES: SESSION_MENU_SEQUENCES,
		TRASH_ANCHOR_LABELS: TRASH_ANCHOR_LABELS,
		menuItemLabels: menuItemLabels,
		matchesSequence: matchesSequence,
		labelIs: labelIs,
		isSessionMenuDom: isSessionMenuDom,
		archiveIndex: archiveIndex,
		nodeFromFiber: nodeFromFiber,
		fiberOf: fiberOf,
		captureSessionFromElement: captureSessionFromElement,
		tr: tr,
		// Recycle-bin surface: pure helpers are unit-tested; the components are
		// rendered by the probes.
		binStore: binStore,
		collectTrashAnchorCandidates: collectTrashAnchorCandidates,
		pickTrashAnchor: pickTrashAnchor,
		placementOf: placementOf,
		entryInstallDecision: entryInstallDecision,
		installMenuEntry: installMenuEntry,
		iconMarkup: iconMarkup,
		TRASH_PANEL_ID: TRASH_PANEL_ID,
		formatBytes: formatBytes,
		formatRelativeTime: formatRelativeTime,
		shortSessionId: shortSessionId,
		displayTitle: displayTitle,
		isExpiringEntry: isExpiringEntry,
		openTrashPanel: openTrashPanel,
		closeTrashPanel: closeTrashPanel,
		refreshBin: refreshBin,
		restoreBinEntry: restoreBinEntry,
		restoreNoticeText: restoreNoticeText,
		requestBinPurge: requestBinPurge,
		requestBinEmpty: requestBinEmpty,
		cancelBinConfirm: cancelBinConfirm,
		confirmBinAction: confirmBinAction,
		binPolicyText: binPolicyText,
		pickLabeledButton: pickLabeledButton,
		// Settings entry: both launcher generations and the account-menu row pick.
		ACCOUNT_MENU_LABELS: ACCOUNT_MENU_LABELS,
		SETTINGS_MENU_ITEM_LABELS: SETTINGS_MENU_ITEM_LABELS,
		pickSettingsMenuItem: pickSettingsMenuItem,
		findSettingsTrigger: findSettingsTrigger,
		findAccountMenuTrigger: findAccountMenuTrigger,
		openSettingsViaAccountMenu: openSettingsViaAccountMenu,
		// Settings page surface.
		settingsStore: settingsStore,
		retentionOptions: retentionOptions,
		retentionLabel: retentionLabel,
		lastSweepText: lastSweepText,
		compareVersions: compareVersions,
		versionParts: versionParts,
		refreshSettings: refreshSettings,
		saveSetting: saveSetting,
		runSweepNow: runSweepNow,
		maybeCheckForUpdate: maybeCheckForUpdate,
		markSettingsNavIcon: markSettingsNavIcon,
		openSettingsFromBin: openSettingsFromBin,
		SettingsSection: SettingsSection,
		SwitchControl: SwitchControl,
		RetentionControl: RetentionControl,
		IntervalControl: IntervalControl,
		TrashConfirmDialog: TrashConfirmDialog,
		// The /trash response contract: success leaves the dialog for the toast.
		trashOutcome: trashOutcome,
		TrashPanelHost: TrashPanelHost,
		TrashPanelBody: TrashPanelBody,
		TrashPage: TrashPage
	};
	return module.exports;
})(require),
			((require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

		var React = require('react');

		var STYLE_ID = 'sd-batch-styles';
		var PLUGIN_ID = 'session-purge-batch';
		/** 原插件的软删除入口（单条）：`{ sessionId, title? }`。 */
		var TRASH_PATH = '/session-purge/trash';
		/** 原插件的诊断/真值接口：拿归档集合（workspaces 快照缺席时的兜底）。 */
		/** 回收站服务的廉价存活探针：GET 只回一个 {ok:true}，不扫盘。 */
		var PING_PATH = '/session-purge/ping';
		/** 单条请求上限：一条挂住的连接不该冻住整条批量链。 */
		var REQUEST_TIMEOUT_MS = 15000;
		/** 「不属于任何 workspace」那一组的 key。 */
		var GROUP_REST = '\u0000rest';
		/** 拖选时效的 body class（拖的时候禁掉文本选中）。 */
		var DRAG_CLASS = 'sd-batch-dragging';

		// ── 文案 ────────────────────────────────────────────────────────────
		var DICTS = {
			zh: {
				'bar.entry': '批量',
				'bar.modeOn': '退出批量选择',
				'bar.modeOff': '批量选择会话',
				'bar.head': '已选 {n} 个会话',
				'bar.headEmpty': '批量选择',
				'bar.hint': '勾选左侧会话，一次移入回收站；按住拖动可以连续选。运行中、等交互的会话不参与勾选。',
				'bar.hintCount': '共 {n} 个可勾选',
				'bar.selectAll': '全选',
				'bar.selectAllAll': '全选所有分组',
				'bar.clear': '清空选择',
				'bar.trash': '移入回收站',
				'bar.trashWithCount': '移入回收站（{n}）',
				'bar.exit': '退出',
				'bar.cancel': '停止',
				'bar.confirm': '把 {n} 个会话移入回收站？移入后随时可在回收站恢复。',
				'bar.confirmYes': '确定移入',
				'bar.confirmNo': '取消',
				'bar.busy': '正在移入 {done}/{total}…',
				'bar.doneMoved': '已移入 {n} 个',
				'bar.doneAlready': '{n} 个已在回收站',
				'bar.doneQueued': '{n} 个待重启后移入',
				'bar.doneSkipped': '{n} 个正在运行，已跳过',
				'bar.doneFailed': '{n} 个失败',
				'bar.doneCancelled': '已停止，{n} 个没动',
				'bar.nothing': '没有可移入的会话',
				'bar.openBin': '打开回收站',
				'bar.openBinHint': '回收站入口：侧栏「工作区」标题旁的垃圾桶图标（或 设置 → 回收站）',
				'bar.ok': '知道了',
				'bar.missing': '回收站服务未响应，请刷新页面或重启 DSH 再试',
				'bar.groupTip': '{name} · 可勾选 {n} 个',
				'group.rest': '未分组',
				'code.unknown': '会话已不存在',
				'code.invalid': '会话 ID 无效',
				'code.unsupported': '后端无法定位会话目录',
				'code.storage': '读写失败',
				'code.rm': '移动失败',
				'code.unavailable': '持久化服务不可用',
				'code.duplicate': '上次搬运未完成，原目录仍在',
				'code.held': '主机内部状态不可用，稍后再试',
				'code.timeout': '请求超时',
				'row.check': '选择此会话',
				'row.uncheck': '取消选择',
			},
			en: {
				'bar.entry': 'Batch',
				'bar.modeOn': 'Exit batch select',
				'bar.modeOff': 'Batch select sessions',
				'bar.head': '{n} selected',
				'bar.headEmpty': 'Batch select',
				'bar.hint': 'Tick sessions on the left to move them into the bin at once; press and drag to paint a run. Running or waiting sessions are not selectable.',
				'bar.hintCount': '{n} selectable',
				'bar.selectAll': 'Select all',
				'bar.selectAllAll': 'Select every group',
				'bar.clear': 'Clear selection',
				'bar.trash': 'Move to bin',
				'bar.trashWithCount': 'Move {n} to bin',
				'bar.exit': 'Exit',
				'bar.cancel': 'Stop',
				'bar.confirm': 'Move {n} sessions into the recycle bin? They stay restorable.',
				'bar.confirmYes': 'Move them',
				'bar.confirmNo': 'Cancel',
				'bar.busy': 'Moving {done}/{total}…',
				'bar.doneMoved': '{n} moved',
				'bar.doneAlready': '{n} already in the bin',
				'bar.doneQueued': '{n} queued until restart',
				'bar.doneSkipped': '{n} running, skipped',
				'bar.doneFailed': '{n} failed',
				'bar.doneCancelled': 'stopped, {n} untouched',
				'bar.nothing': 'Nothing to move',
				'bar.openBin': 'Open bin',
				'bar.openBinHint': 'The bin is the trash icon beside the sidebar Workspaces heading (or Settings → Recycle bin)',
				'bar.ok': 'Got it',
				'bar.missing': 'The recycle-bin service is not responding. Refresh the page or restart DSH.',
				'bar.groupTip': '{name} · {n} selectable',
				'group.rest': 'Ungrouped',
				'code.unknown': 'session no longer exists',
				'code.invalid': 'invalid session id',
				'code.unsupported': 'backend cannot locate the session directory',
				'code.storage': 'read/write failed',
				'code.rm': 'move failed',
				'code.unavailable': 'persistence service unavailable',
				'code.duplicate': 'a previous move left the directory in place',
				'code.held': 'host internals unavailable, try later',
				'code.timeout': 'request timed out',
				'row.check': 'Select this session',
				'row.uncheck': 'Deselect',
			},
		};

		var ctxRef = null;

		/** 当前语言 id（服务缺席时按中文）。 */
		function localeId() {
			try {
				var locale = ctxRef !== null && typeof ctxRef.get === 'function'
					? ctxRef.get('locale')
					: null;
				if (locale !== null && locale !== undefined && typeof locale.getLocale === 'function') {
					var snap = locale.getLocale();
					if (snap !== null && snap !== undefined && snap.active === 'en') return 'en';
				}
			}
			catch (e) { /* 语言服务缺席：按默认中文 */ }
			return 'zh';
		}

		/**
		 * 取一条文案。
		 * @param key - 字典键。
		 * @param params - `{name}` 占位符的值。
		 */
		function tr(key, params) {
			var dict = DICTS[localeId()] || DICTS.zh;
			var text = typeof dict[key] === 'string' ? dict[key] : DICTS.zh[key];
			if (typeof text !== 'string') text = key;
			if (params !== undefined && params !== null) {
				text = text.replace(/\{(\w+)\}/g, function (all, name) {
					var value = params[name];
					return value === undefined || value === null ? '' : String(value);
				});
			}
			return text;
		}

		// ── 状态 ────────────────────────────────────────────────────────────
		//
		// 一个模块级快照 + 订阅者数组。每次 setState 都换**新对象**再 emit，
		// 渲染侧只吃这个对象的字段，所以不必关心 React 的引用比较细节。
		// 之所以不用 React context：三个舱位分属不同 React 子树，模块级 store
		// 是唯一能同时喂饱它们的东西。

		var state = freshState();
		var listeners = [];

		function freshState() {
			return {
				/** 是否处于批量选择模式。 */
				mode: false,
				/** id → true；用对象而非 Set，方便浅比较与快照。 */
				selected: {},
				/** select | confirm | busy | done */
				phase: 'select',
				/** 进度：已完成条数。 */
				done: 0,
				/** 进度：总条数。 */
				total: 0,
				moved: 0,
				/** 主机说「本来就在回收站里」的条数（不是失败）。 */
				already: 0,
				queued: 0,
				skipped: 0,
				failed: 0,
				/** 结果/提示文案；null 表示没有。 */
				notice: null,
				/**
				 * 行首勾选框已挂载的会话：id → 挂载计数。
				 *
				 * 这是「哪些行真的可以勾」的唯一权威——行首格被状态点占用
				 * （运行中 / 等交互 / 未读完成）或归档时，seat 根本不会挂载。
				 * 对象是**原地改写**的（不随 setState 换引用），变更通过
				 * `seatVersion` 通知渲染侧。
				 */
				mounted: {},
				/** `mounted` 的变更计数：订阅者靠它重算「可勾选/分组」条数。 */
				seatVersion: 0,
				/** 拖选进行中（只影响光标与文本选中）。 */
				dragging: false,
				/** 回收站服务是否被证实可用；null = 还没探测。 */
				serviceOk: null,

			};
		}

		function setState(patch) {
			var next = {};
			var key;
			for (key in state) {
				if (Object.prototype.hasOwnProperty.call(state, key)) next[key] = state[key];
			}
			for (key in patch) {
				if (Object.prototype.hasOwnProperty.call(patch, key)) next[key] = patch[key];
			}
			state = next;
			for (var i = 0; i < listeners.length; i++) {
				try { listeners[i](); } catch (e) { /* 一个订阅者炸了不影响其它 */ }
			}
		}

		function subscribe(listener) {
			listeners.push(listener);
			return function () {
				listeners = listeners.filter(function (item) { return item !== listener; });
			};
		}

		/** 订阅 store 并在每次 emit 时强制重渲染。 */
		function useBatchState() {
			var bump = React.useState(0)[1];
			React.useEffect(function () {
				return subscribe(function () { bump(function (n) { return n + 1; }); });
			}, []);
			return state;
		}

		function selectedIds() {
			return Object.keys(state.selected);
		}

		// ── seat 登记（「可勾选」的权威信号） ─────────────────────────────

		var seatDirty = false;
		var seatTimer = null;

		function flushSeats() {
			seatTimer = null;
			if (!seatDirty) return;
			seatDirty = false;
			setState({ seatVersion: state.seatVersion + 1 });
		}

		function pingSeats() {
			seatDirty = true;
			if (seatTimer !== null) return;
			seatTimer = setTimeout(flushSeats, 0);
		}

		/**
		 * 记一次行首勾选框的挂载/卸载。
		 * @param id - 会话 id。
		 * @param delta - +1 挂载，-1 卸载。
		 */
		function noteSeat(id, delta) {
			if (typeof id !== 'string' || id === '') return;
			var next = state.mounted[id] === undefined ? 0 : state.mounted[id];
			next += delta;
			if (next <= 0) delete state.mounted[id];
			else state.mounted[id] = next;
			pingSeats();
		}

		// ── 会话数据（标题 / 运行态 / 可勾选集） ────────────────────────────

		var sessionsService = null;
		/**
		 * 最近一次渲染里读到的 workspaces 快照。
		 *
		 * 分组 chips 与归档过滤都要它，但它只能通过 slot 的 `useWorkspaces`
		 * 标准 props 在渲染期读到；事件处理器（全选/分组选/拖选）读不到 hook，
		 * 所以把上一次渲染的值缓存下来共用。赋值是幂等的，不构成行为副作用。
		 */
		var workspacesSnapshot = null;

		function sessionsSnapshot() {
			try {
				if (sessionsService !== null && sessionsService !== undefined &&
					sessionsService.list !== undefined &&
					typeof sessionsService.list.getSnapshot === 'function') {
					return sessionsService.list.getSnapshot();
				}
			}
			catch (e) { /* 快照读取失败按「没有数据」处理 */ }
			return null;
		}

		function rowOf(id) {
			var snap = sessionsSnapshot();
			if (snap === null || snap === undefined || snap.byId === undefined) return null;
			var row = snap.byId[id];
			return row === undefined || row === null ? null : row;
		}

		/**
		 * 会话的**持久标题**（回收站条目显示用）；空串表示这个会话没有标题。
		 *
		 * 刻意不用 `displayTitle`：未命名会话的 displayTitle 会退化成 workspace
		 * 目录名甚至 session uuid，写进回收站条目就是一条路径或一串十六进制。
		 */
		function titleOf(id) {
			var row = rowOf(id);
			if (row === null) return '';
			return typeof row.title === 'string' ? row.title : '';
		}

		/** 归档集合（来自 workspaces 快照的 registry 级归档表；拿不到就视为空）。 */
		function archivedSet() {
			var set = {};
			var snapshot = workspacesSnapshot;
			if (snapshot !== null && snapshot !== undefined && Array.isArray(snapshot.archivedSessionIds)) {
				for (var i = 0; i < snapshot.archivedSessionIds.length; i++) {
					var id = snapshot.archivedSessionIds[i];
					if (typeof id === 'string') set[id] = true;
				}
			}
			return set;
		}


		/**
		 * 可以参与勾选的会话 id。
		 *
		 * 第一道也是唯一必要的一道：**行首 seat 真的挂载了**（`state.mounted`）。
		 * 后面几条是防御——seat 已经保证了这些行不会挂勾选框，留着是为了在
		 * 快照与挂载短暂不一致时也不出错。
		 */
		function selectableIds() {
			if (state.mode !== true) return [];
			var snap = sessionsSnapshot();
			if (snap === null || snap === undefined || !Array.isArray(snap.ids) || snap.byId === undefined) {
				return [];
			}
			var archived = archivedSet();
			var out = [];
			for (var i = 0; i < snap.ids.length; i++) {
				var id = snap.ids[i];
				var row = snap.byId[id];
				if (row === undefined || row === null) continue;
				if (state.mounted[id] === undefined) continue;
				if (row.running === true) continue;
				// 子会话：删父会话的子目录没有意义，也会让父的 subagent catalog 悬空。
				if (row.origin === 'subagent' || row.parentId !== undefined) continue;
				if (archived[id] === true) continue;
				out.push(id);
			}
			return out;
		}

		/**
		 * 按 workspace 把可勾选会话分组。
		 *
		 * 首选 `useWorkspaces` 的 `items[].sessionIds`（准确的 workspace 归属与标题）；
		 * 拿不到这个快照时退回按 `cwd` 分（同一文件夹一组，标题取目录名），
		 * 这样即使某个 shell 不在 `shell.overlay` 上给标准 props，分组也不会整个消失。
		 * @returns `[{ key, title, ids }]`；`ids` 一定非空。
		 */
		function groupList() {
			var selectable = selectableIds();
			if (selectable.length === 0) return [];
			var allowed = {};
			for (var a = 0; a < selectable.length; a++) allowed[selectable[a]] = true;
			var groups = [];
			var seen = {};
			var snapshot = workspacesSnapshot;
			var hasWorkspaces = snapshot !== null && snapshot !== undefined &&
				Array.isArray(snapshot.items) && snapshot.items.length > 0;
			if (hasWorkspaces) {
				for (var i = 0; i < snapshot.items.length; i++) {
					var view = snapshot.items[i];
					if (view === null || view === undefined || typeof view.workspaceId !== 'string') continue;
					var members = Array.isArray(view.sessionIds) ? view.sessionIds : [];
					var ids = [];
					for (var j = 0; j < members.length; j++) {
						var id = members[j];
						if (allowed[id] === true && seen[id] !== true) {
							ids.push(id);
							seen[id] = true;
						}
					}
					if (ids.length === 0) continue;
					groups.push({ key: view.workspaceId, title: groupTitleOf(view), ids: ids });
				}
			}
			else {
				// 兜底：按 cwd 分。同一目录聚成一组，缺 cwd 的进「未分组」。
				var byPath = {};
				var order = [];
				var snap = sessionsSnapshot();
				for (var b = 0; b < selectable.length; b++) {
					var row = snap !== null && snap.byId !== undefined ? snap.byId[selectable[b]] : null;
					var path = row !== null && row !== undefined && typeof row.cwd === 'string' ? row.cwd : '';
					var bucket = path === '' ? GROUP_REST : path;
					if (byPath[bucket] === undefined) {
						byPath[bucket] = [];
						order.push(bucket);
					}
					byPath[bucket].push(selectable[b]);
					seen[selectable[b]] = true;
				}
				for (var c = 0; c < order.length; c++) {
					var bucketKey = order[c];
					groups.push({
						key: bucketKey === GROUP_REST ? GROUP_REST : 'cwd:' + bucketKey,
						title: bucketKey === GROUP_REST ? tr('group.rest') : lastPathSegment(bucketKey),
						ids: byPath[bucketKey],
					});
				}
			}
			var rest = [];
			for (var k = 0; k < selectable.length; k++) {
				if (seen[selectable[k]] !== true) rest.push(selectable[k]);
			}
			if (rest.length > 0) groups.push({ key: GROUP_REST, title: tr('group.rest'), ids: rest });
			return groups;
		}

		/** 路径的最后一段（组名兜底用）。 */
		function lastPathSegment(path) {
			if (typeof path !== 'string' || path === '') return '';
			var parts = path.split(/[\\/]+/).filter(function (part) { return part !== ''; });
			return parts.length > 0 ? parts[parts.length - 1] : '';
		}

		/** 分组显示名：workspace 标题 → 目录名 → 占位。 */
		function groupTitleOf(view) {
			if (typeof view.title === 'string' && view.title !== '') return view.title;
			var base = lastPathSegment(view.path);
			return base !== '' ? base : tr('group.rest');
		}

		// ── 选择动作 ────────────────────────────────────────────────────────

		/**
		 * 把一条会话设成确定的选中态（幂等：已经是这个值就什么都不做）。
		 * 幂等是拖选能用的前提——指针划过一个格子可能触发多次。
		 */
		function setSelected(id, value) {
			if (typeof id !== 'string' || id === '') return;
			if (state.phase === 'busy') return;
			var on = state.selected[id] === true;
			var want = value === true;
			if (on === want) return;
			var next = {};
			for (var key in state.selected) {
				if (Object.prototype.hasOwnProperty.call(state.selected, key)) next[key] = state.selected[key];
			}
			if (want) next[id] = true;
			else delete next[id];
			var patch = { selected: next, notice: null };
			// 确认态里改选择要退回选择态，否则条数和确认文案会对不上。
			if (state.phase === 'confirm') patch.phase = 'select';
			setState(patch);
		}

		function setMany(ids, value) {
			if (state.phase === 'busy' || !Array.isArray(ids) || ids.length === 0) return;
			var want = value === true;
			var next = {};
			var key;
			for (key in state.selected) {
				if (Object.prototype.hasOwnProperty.call(state.selected, key)) next[key] = state.selected[key];
			}
			for (var i = 0; i < ids.length; i++) {
				if (want) next[ids[i]] = true;
				else delete next[ids[i]];
			}
			var patch = { selected: next, notice: null };
			if (state.phase === 'confirm') patch.phase = 'select';
			setState(patch);
		}

		function toggleOne(id) {
			setSelected(id, state.selected[id] !== true);
		}

		/** 全选 / 反选：已覆盖所有可勾选项时清空。 */
		function toggleSelectAll() {
			var all = selectableIds();
			if (all.length === 0) {
				setMany(all, false);
				return;
			}
			var covered = all.every(function (id) { return state.selected[id] === true; });
			setMany(all, !covered);
		}

		/** 分组全选 / 反选：该分组已全中则清空，否则补齐。 */
		function toggleGroup(key) {
			if (typeof key !== 'string') return;
			var groups = groupList();
			for (var i = 0; i < groups.length; i++) {
				if (groups[i].key !== key) continue;
				var ids = groups[i].ids;
				var covered = ids.every(function (id) { return state.selected[id] === true; });
				setMany(ids, !covered);
				return;
			}
		}

		// ── 拖选 ────────────────────────────────────────────────────────────

		/** 本次拖选的目标态；null 表示没在拖。 */
		var dragValue = null;
		/** 本次拖选缓存的勾选框矩形；null 表示还没采集。 */
		var dragCells = null;
		/** 上一次指针采样点；null 表示还没有采样点。 */
		var dragLast = null;
		/**
		 * 指针按下之后紧跟的那一次 click 应当被忽略。
		 *
		 * 时序是 pointerdown → pointerup → click，而 `endDrag()` 在 pointerup 就
		 * 把 dragValue 清掉了；如果 click 还按 dragValue 判断，就会把 pointerdown
		 * 刚选中的行再切回去。所以按下时立一个标记、由 click 消费掉；
		 * 万一 click 没来（松手在窗口外），用一个 0ms 定时器兜底清掉。
		 */
		var clickGuard = false;
		var clickGuardTimer = null;

		function clearClickGuardSoon() {
			if (clickGuardTimer !== null) clearTimeout(clickGuardTimer);
			clickGuardTimer = setTimeout(function () {
				clickGuardTimer = null;
				clickGuard = false;
			}, 0);
		}

		/**
		 * 在一个勾选框上按下：定下本次拖选的目标态并立即应用。
		 * @param id - 按下那一行的会话 id。
		 * @param x - 指针 x（可选）；给了就能从按下的点开始算线段。
		 * @param y - 指针 y（可选）。
		 * @returns 是否真的开始了一次拖选（busy / 非批量模式下为 false）。
		 */
		function beginDrag(id, x, y) {
			if (state.mode !== true || state.phase === 'busy') return false;
			dragValue = state.selected[id] !== true;
			// 几何缓存**懒采集**：真正第一次 pointermove 时才去量。
			// 纯点击（不拖）因此一次 layout 都不用强制。
			dragCells = null;
			dragLast = typeof x === 'number' && typeof y === 'number' ? { x: x, y: y } : null;
			setSelected(id, dragValue);
			if (state.dragging !== true) setState({ dragging: true });
			return true;
		}

		/**
		 * 一批勾选框一起刷成目标态（一次 setState，避免快速划过时逐行重渲染）。
		 * @param ids - 会话 id 列表。
		 */
		function paintDragMany(ids) {
			if (dragValue === null || !Array.isArray(ids) || ids.length === 0) return;
			setMany(ids, dragValue);
		}

		/**
		 * 缓存当前所有勾选框的矩形（连它所在那一行的宽度）。
		 *
		 * 只用 16px 的勾选框本身做命中测试会漏：手指/鼠标往下划时横向漂一点就
		 * 落到行标题上，`closest('[data-sd-batch-check]')` 立刻返回 null，后面
		 * 整段都不上色。所以把所在行（行本身是 `<button>`）的矩形一起记下来，
		 * x 判定放宽到整行宽度。
		 */
		function collectCells() {
			if (typeof document === 'undefined') return [];
			var nodes = document.querySelectorAll('[data-sd-batch-check]');
			var out = [];
			for (var i = 0; i < nodes.length; i++) {
				var node = nodes[i];
				var id = node.getAttribute('data-session-id');
				if (typeof id !== 'string' || id === '') continue;
				var cell = node.getBoundingClientRect();
				var row = typeof node.closest === 'function' ? node.closest('button') : null;
				var box = row !== null && row !== undefined && row.getBoundingClientRect !== undefined
					? row.getBoundingClientRect()
					: null;
				var usable = box !== null && box.width > 0 && box.height > 0;
				out.push({
					id: id,
					top: usable ? box.top : cell.top,
					bottom: usable ? box.bottom : cell.bottom,
					left: usable ? box.left : null,
					right: usable ? box.right : null,
				});
			}
			return out;
		}

		/**
		 * 纯函数：线段 `from → to` 扫过的勾选框 id（按 cells 顺序）。
		 *
		 * 按「段」而不是「点」判定，是为了补上两次 pointermove 之间的空档——
		 * 快速一划时中间那几行从来没被采样到，按点判就会漏。
		 * @param cells - `collectCells()` 的结果。
		 * @param from - `{x, y}` 上一个采样点。
		 * @param to - `{x, y}` 当前采样点。
		 * @returns 命中行的会话 id 数组。
		 */
		function cellsInSegment(cells, from, to) {
			if (!Array.isArray(cells) || cells.length === 0) return [];
			var minY = Math.min(from.y, to.y);
			var maxY = Math.max(from.y, to.y);
			var pad = 12;
			var ids = [];
			for (var i = 0; i < cells.length; i++) {
				var cell = cells[i];
				// 横向：整行都算（勾选框只有 16px，压在标题上也算「划过这一行」）。
				if (cell.left !== null && cell.right !== null &&
					(to.x < cell.left - pad || to.x > cell.right + pad)) continue;
				// 纵向：这一行的竖带与线段有交集。
				if (cell.bottom < minY || cell.top > maxY) continue;
				ids.push(cell.id);
			}
			return ids;
		}

		function endDrag() {
			if (dragValue === null && state.dragging !== true) {
				clearClickGuardSoon();
				return;
			}
			dragValue = null;
			dragCells = null;
			dragLast = null;
			if (state.dragging === true) setState({ dragging: false });
			clearClickGuardSoon();
		}

		function enterMode() {
			seatDirty = false;
			if (seatTimer !== null) { clearTimeout(seatTimer); seatTimer = null; }
			dragValue = null;
			dragCells = null;
			dragLast = null;
			clickGuard = false;
			// mounted 由 RowCheck 的 effect 在**这次渲染之后**重新登记；先清掉，
			// 免得上次退出时漏掉一次 noteSeat(-1) 留下幽灵可勾选项。
			state.mounted = {};
			setState({
				mode: true,
				phase: 'select',
				selected: {},
				notice: null,
				done: 0,
				total: 0,
				moved: 0,
				already: 0,
				queued: 0,
				skipped: 0,
				failed: 0,
				dragging: false,
			});
			void loadContext();
		}

		function exitMode() {
			dragValue = null;
			if (typeof document !== 'undefined' && document.body !== null) {
				document.body.classList.remove(DRAG_CLASS);
			}
			setState({
				mode: false,
				phase: 'select',
				selected: {},
				notice: null,
				done: 0,
				total: 0,
				dragging: false,
			});
		}

		// ── HTTP ────────────────────────────────────────────────────────────

		function timeoutSignal() {
			try {
				if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
					return AbortSignal.timeout(REQUEST_TIMEOUT_MS);
				}
			}
			catch (e) { /* 老运行时：不加超时 */ }
			return undefined;
		}

		function readBody(response) {
			return response.text().then(function (text) {
				var parsed = null;
				try { parsed = text === '' ? null : JSON.parse(text); }
				catch (e) { parsed = null; }
				if (parsed === null) {
					var error = new Error('HTTP ' + response.status);
					error.status = response.status;
					throw error;
				}
				return parsed;
			});
		}

		function postJson(path, body) {
			var init = {
				method: 'POST',
				credentials: 'same-origin',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(body === undefined ? {} : body),
			};
			var signal = timeoutSignal();
			if (signal !== undefined) init.signal = signal;
			return fetch(path, init).then(readBody);
		}

		function getJson(path) {
			var init = { method: 'GET', credentials: 'same-origin', cache: 'no-store' };
			var signal = timeoutSignal();
			if (signal !== undefined) init.signal = signal;
			return fetch(path, init).then(readBody);
		}

		/**
		 * 探一次 `/state`：只为判断回收站服务在不在，以及拿一份归档集合兜底。
		 * workspaces 快照可用时归档集合不用这里的数据。
		 */
		/**
		 * 探一次回收站服务（GET /session-purge/ping，一个不碰磁盘的廉价路由）。
		 * 批量层与回收站已合并在同一个包里，这里只是确认路由还活着；不再拉
		 * /state —— 那会跑一次全盘 diskSessionReport（逐会话 stat 体积）。
		 */
		function loadContext() {
			return getJson(PING_PATH).then(function (payload) {
				setState({ serviceOk: payload !== null && payload.ok === true });
			}, function () {
				setState({ serviceOk: false });
			});
		}


		// ── 批量执行 ────────────────────────────────────────────────────────

		function askConfirm() {
			if (selectedIds().length === 0) return;
			endDrag();
			setState({ phase: 'confirm', notice: null });
		}

		function cancelConfirm() {
			setState({ phase: 'select' });
		}

		/** 把一条 `/trash` 的返回归类。 */
		function classify(result) {
			if (result === null || typeof result !== 'object') return 'failed';
			if (result.ok === true) {
				// 'already' = 回收站里本来就有这一条（重试/半完成搬运），不是失败。
				if (result.mode === 'queued') return 'queued';
				if (result.mode === 'already') return 'already';
				return 'moved';
			}
			// 主机侧对 live/busy 的拒绝是「现在不合适」，不是故障。
			if (result.code === 'live' || result.code === 'busy') return 'skipped';
			return 'failed';
		}

		/** 失败码翻成人话；不认识的码原样回显，方便排查。 */
		function codeText(code) {
			if (typeof code !== 'string' || code === '') return '';
			var key = 'code.' + code;
			var dict = DICTS[localeId()] || DICTS.zh;
			return typeof dict[key] === 'string' ? dict[key] : (DICTS.zh[key] || code);
		}

		/** 拼结果文案（纯函数，单测覆盖）。 */
		function composeNotice(counts, detail) {
			var parts = [];
			if (counts.moved > 0) parts.push(tr('bar.doneMoved', { n: counts.moved }));
			if (counts.already > 0) parts.push(tr('bar.doneAlready', { n: counts.already }));
			if (counts.queued > 0) parts.push(tr('bar.doneQueued', { n: counts.queued }));
			if (counts.skipped > 0) parts.push(tr('bar.doneSkipped', { n: counts.skipped }));
			if (counts.failed > 0) parts.push(tr('bar.doneFailed', { n: counts.failed }));
			if (parts.length === 0) return tr('bar.nothing');
			var text = parts.join(' · ');
			return detail ? text + '（' + detail + '）' : text;
		}

		var batchRunning = false;
		var cancelRequested = false;

		/** busy 阶段点「停止」/按 Esc：跑完当前这条就收手。 */
		function requestCancel() {
			if (state.phase !== 'busy') return;
			cancelRequested = true;
			setState({ notice: null });
		}

		/**
		 * 串行执行批量移入回收站。
		 *
		 * 为什么串行：主机侧 `trashSession` 已经在一条全局 promise 链上排队，
		 * 并发发只会在这条链上堆起来，还要额外处理「部分成功」；串行还能让
		 * 进度条真实反映磁盘操作（每条 80–150ms，含驻留会话的 scope 释放）。
		 *
		 * `batchRunning` 在 finally 里复位：任何意外抛错都不该把按钮永久锁死。
		 */
		async function runBatch() {
			if (batchRunning) return;
			var ids = selectedIds();
			if (ids.length === 0) return;
			batchRunning = true;
			cancelRequested = false;
			dragValue = null;
			setState({
				phase: 'busy',
				total: ids.length,
				done: 0,
				moved: 0,
				already: 0,
				queued: 0,
				skipped: 0,
				failed: 0,
				notice: null,
				dragging: false,
			});
			var counts = { moved: 0, already: 0, queued: 0, skipped: 0, failed: 0 };
			var detail = '';
			var missing = false;
			var completed = 0;
			try {
				for (var i = 0; i < ids.length; i++) {
					if (cancelRequested) break;
					var id = ids[i];
					var title = titleOf(id);
					try {
						var result = await postJson(TRASH_PATH, title === ''
							? { sessionId: id }
							: { sessionId: id, title: title });
						var kind = classify(result);
						if (kind === 'moved') counts.moved += 1;
						else if (kind === 'already') counts.already += 1;
						else if (kind === 'queued') counts.queued += 1;
						else if (kind === 'skipped') counts.skipped += 1;
						else {
							counts.failed += 1;
							if (detail === '' && result !== null && typeof result === 'object' && result.code) {
								detail = codeText(String(result.code));
							}
						}
					}
					catch (error) {
						var status = error !== null && error !== undefined ? error.status : undefined;
						if (status === 404) {
							// 原插件不在：后面的每一条都会 404，没必要跑完。
							missing = true;
							counts.failed += 1;
							break;
						}
						counts.failed += 1;
						if (detail === '') {
							if (error !== null && error !== undefined && error.name === 'TimeoutError') {
								detail = tr('code.timeout');
							}
							else {
								detail = String(error !== null && error !== undefined && error.message ? error.message : error);
							}
						}
					}
					completed = i + 1;
					setState({
						done: completed,
						moved: counts.moved,
						already: counts.already,
						queued: counts.queued,
						skipped: counts.skipped,
						failed: counts.failed,
					});
				}
			}
			finally {
				batchRunning = false;
			}
			if (missing) {
				setState({
					phase: 'done',
					selected: {},
					serviceOk: false,
					notice: tr('bar.missing'),
				});
				return;
			}
			var left = ids.length - completed;
			var text = composeNotice(counts, detail);
			if (cancelRequested && left > 0) {
				var cancelled = tr('bar.doneCancelled', { n: left });
				text = text === tr('bar.nothing') ? cancelled : text + ' · ' + cancelled;
			}
			setState({
				phase: 'done',
				selected: {},
				notice: text,
			});
			// 让侧栏自己重读列表：删掉的会话从分组里消失，勾选框也跟着走。
			try {
				if (sessionsService !== null && sessionsService !== undefined &&
					typeof sessionsService.refresh === 'function') {
					await sessionsService.refresh();
				}
			}
			catch (e) { /* 刷新失败不影响已完成的删除 */ }
		}

		/** 点开原插件的回收站入口（它把按钮挂在侧栏 DOM 上）。 */
		/**
		 * 打开回收站。
		 *
		 * 图标形态：回收站按钮是 DOM 注入的（[data-sd-trash-slot]），点它。
		 * 菜单形态（设置 → 入口位置 = 菜单）：没有这个 DOM 节点，入口是
		 * sidebar.panellist 里的一行、对应主面板 key session-purge-trash；
		 * 直接让 layout 选中它。
		 */
		function openBin() {
			if (typeof document !== 'undefined') {
				var candidates = [
					'[data-sd-trash-slot] button',
					'[data-sd-trash-slot] [role="button"]',
				];
				for (var i = 0; i < candidates.length; i++) {
					var element = document.querySelector(candidates[i]);
					if (element !== null && typeof element.click === 'function') {
						element.click();
						return true;
					}
				}
			}
			try {
				if (ctxRef !== null && typeof ctxRef.get === 'function') {
					var layout = ctxRef.get('layout');
					if (layout !== null && layout !== undefined && typeof layout.selectPanel === 'function') {
						layout.selectPanel('session-purge-trash');
						return true;
					}
				}
			}
			catch (e) { /* 没有 layout：退到提示文案 */ }
			return false;
		}


		function acknowledge() {
			setState({
				phase: 'select',
				notice: null,
				moved: 0,
				already: 0,
				queued: 0,
				skipped: 0,
				failed: 0,
				done: 0,
				total: 0,
			});
		}

		// ── 图标 ────────────────────────────────────────────────────────────

		var ICON_ENTRY = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">'
			+ '<rect x="2.2" y="2.2" width="11.6" height="11.6" rx="3" stroke="currentColor" stroke-width="1.3"/>'
			+ '<path d="M5.2 8.1l1.9 1.9 3.7-3.9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
			+ '</svg>';

		var ICON_TICK = '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true">'
			+ '<path d="M2.2 6.3l2.2 2.3 5.4-5.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
			+ '</svg>';

		// ── 样式 ────────────────────────────────────────────────────────────

		var CSS = [
			'/* session-purge-batch */',
			'.sd-batch-entry{display:inline-flex;align-items:center;gap:6px;border:none;background:transparent;',
			'color:inherit;font:inherit;font-size:12px;line-height:1;padding:5px 7px;border-radius:8px;cursor:pointer;',
			'opacity:.7;white-space:nowrap}',
			'.sd-batch-entry:hover{background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.14));opacity:1}',
			'.sd-batch-entry.is-active{opacity:1;color:var(--dsw-alias-label-primary,inherit);',
			'background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.16));font-weight:650}',
			'.sd-batch-entry-icon{display:inline-flex;width:16px;height:16px;align-items:center;justify-content:center}',
			'.sd-batch-check{display:inline-flex;align-items:center;justify-content:center;flex:0 0 16px;',
			'width:16px;height:16px;box-sizing:border-box;border-radius:4px;cursor:pointer;user-select:none;',
			'-webkit-user-select:none;touch-action:none;',
			'border:1.5px solid var(--dsw-alias-border-l2,rgba(128,128,128,.55));background:transparent;',
			'color:transparent;transition:background .12s,border-color .12s}',
			'.sd-batch-check:hover{border-color:var(--dsw-alias-label-primary,rgba(128,128,128,.8))}',
			'.sd-batch-check:focus-visible{outline:2px solid var(--dsw-alias-label-primary,#4d6bfe);outline-offset:1px}',
			// 选中态刻意用「文字色作填充、底色作勾」而不是品牌色 + 白：
			// 主题里的 brand-primary 可能是浅色（浅色主题下白勾就消失了），
			// label-primary 与 bg-base 恒为对比色对，两套主题都读得清。
			'.sd-batch-check.is-checked{background:var(--dsw-alias-label-primary,#1b1b1b);',
			'border-color:var(--dsw-alias-label-primary,#1b1b1b);color:var(--dsw-alias-bg-base,#fff)}',
			'.sd-batch-check-tick{display:inline-flex;width:12px;height:12px;align-items:center;justify-content:center}',
			// 拖选期间禁掉文本选中，否则从勾选框划到行标题会开始拖蓝。
			'body.' + DRAG_CLASS + '{user-select:none!important;-webkit-user-select:none!important}',
			'.sd-batch-bar{position:fixed;left:12px;bottom:64px;width:288px;max-width:calc(100vw - 24px);',
			'pointer-events:auto;box-sizing:border-box;padding:11px 12px;border-radius:14px;',
			'border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.34));',
			// 用 layer-1（「主要抬升面」）而不是 bg-overlay：后者可能是半透明色，
			// 没有 backdrop 支撑时整块发灰、白字直接糊掉。
			'background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,inherit);',
			'box-shadow:0 14px 34px rgba(0,0,0,.18);display:flex;flex-direction:column;gap:8px;',
			'font-size:12.5px;line-height:1.5}',
			'.sd-batch-bar-head{display:flex;align-items:center;gap:6px;font-weight:650}',
			'.sd-batch-bar-count{font-size:11px;font-weight:500;opacity:.55;margin-left:auto}',
			'.sd-batch-bar-hint{font-size:11.5px;opacity:.62;line-height:1.55}',
			'.sd-batch-bar-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
			// 分组 chips：一行放不下就换行，超过 ~5 行再滚，条本身高度不会失控。
			'.sd-batch-groups{display:flex;flex-wrap:wrap;gap:4px;max-height:104px;overflow-y:auto;',
			'overscroll-behavior:contain}',
			'.sd-batch-chip{display:inline-flex;align-items:center;gap:5px;max-width:100%;box-sizing:border-box;',
			'border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.34));border-radius:999px;',
			'background:transparent;color:inherit;font:inherit;font-size:11.5px;line-height:1.2;',
			'padding:4px 8px;cursor:pointer;white-space:nowrap}',
			'.sd-batch-chip:hover{background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.12))}',
			'.sd-batch-chip.is-on{border-color:transparent;background:var(--dsw-alias-label-primary,#1b1b1b);',
			'color:var(--dsw-alias-bg-base,#fff)}',
			'.sd-batch-chip.is-part{border-style:dashed;border-color:var(--dsw-alias-label-primary,rgba(128,128,128,.8))}',
			'.sd-batch-chip-name{max-width:116px;overflow:hidden;text-overflow:ellipsis}',
			'.sd-batch-chip-count{opacity:.66;font-variant-numeric:tabular-nums}',
			'.sd-batch-btn{border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.32));background:transparent;',
			'color:inherit;font:inherit;font-size:12px;line-height:1;padding:6px 10px;border-radius:8px;cursor:pointer;',
			'white-space:nowrap}',
			'.sd-batch-btn:hover{background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.12))}',
			// 主操作：label-primary 作填充、bg-base 作文字——与上面勾选框同一个理由，
			// 这两枚 token 在任何主题里都是对比色对，不会再出现「白底白字」。
			'.sd-batch-btn.primary{border-color:transparent;background:var(--dsw-alias-label-primary,#1b1b1b);',
			'color:var(--dsw-alias-bg-base,#fff);font-weight:650}',
			'.sd-batch-btn.primary:hover{background:var(--dsw-alias-label-primary,#1b1b1b);opacity:.88}',
			'.sd-batch-btn.danger{border-color:transparent;background:var(--dsw-alias-state-error-primary,#ef4444);',
			'color:var(--dsw-alias-bg-base,#fff);font-weight:650}',
			'.sd-batch-btn.danger:hover{opacity:.9}',
			'.sd-batch-btn.ghost{border-color:transparent;opacity:.66}',
			// 主操作独占一行、撑满宽度：和小号的次要按钮拉开层级，不会被当成「其中一个」。
			'.sd-batch-btn-block{display:flex;width:100%;justify-content:center;padding:8px 10px}',
			'.sd-batch-btn:disabled{opacity:.4;cursor:default}',
			'.sd-batch-main-row{display:flex;gap:6px}',
			'.sd-batch-progress{height:3px;border-radius:2px;overflow:hidden;',
			'background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.2))}',
			'.sd-batch-progress>i{display:block;height:100%;border-radius:2px;',
			'background:var(--dsw-alias-brand-primary,#4d6bfe);transition:width .18s ease}',
		].join('');

		function insertStyles() {
			if (typeof document === 'undefined' || document.head === null) return function () {};
			if (document.getElementById(STYLE_ID) !== null) return function () {};
			var tag = document.createElement('style');
			tag.id = STYLE_ID;
			tag.textContent = CSS;
			document.head.appendChild(tag);
			return function () {
				if (tag.parentElement !== null) tag.parentElement.removeChild(tag);
			};
		}

		// ── 组件 ────────────────────────────────────────────────────────────

		var h = React.createElement;

		/**
		 * 侧栏底部的批量开关。
		 * @param props - owner props：`{ wide }`。
		 */
		function BatchToggle(props) {
			var snap = useBatchState();
			var active = snap.mode === true;
			var label = active ? tr('bar.modeOn') : tr('bar.modeOff');
			var children = [
				h('span', {
					key: 'icon',
					className: 'sd-batch-entry-icon',
					dangerouslySetInnerHTML: { __html: ICON_ENTRY },
				}),
			];
			if (props !== undefined && props !== null && props.wide === true) {
				children.push(h('span', { key: 'text' }, tr('bar.entry')));
			}
			return h('button', {
				type: 'button',
				className: 'sd-batch-entry' + (active ? ' is-active' : ''),
				title: label,
				'aria-label': label,
				'aria-pressed': active ? 'true' : 'false',
				onClick: function () {
					if (active) exitMode();
					else enterMode();
				},
			}, children);
		}

		/**
		 * 一个会话行标题前的勾选框。
		 *
		 * 单元格只有 16px，且它在整行的 button 里面，所以这里刻意**不用**
		 * `<button>` / `<input>`：嵌套按钮是无效 HTML，React 会告警并且焦点
		 * 行为会乱。改成 `role="checkbox"` 的 span，自己拦掉冒泡与默认行为，
		 * 保证点勾选框不会顺手打开会话。
		 *
		 * 挂载时把自己登记进 `state.mounted`：这份登记表就是「可勾选集合」的
		 * 权威来源（见文件头）。`data-sd-batch-check` / `data-session-id` 供
		 * 文档级 pointermove 做命中测试。
		 * @param props - owner props：`{ sessionId }`。
		 */
		function RowCheck(props) {
			var snap = useBatchState();
			var id = props !== undefined && props !== null ? props.sessionId : null;
			var active = snap.mode === true && typeof id === 'string' && id !== '';
			React.useEffect(function () {
				if (!active) return undefined;
				noteSeat(id, 1);
				return function () { noteSeat(id, -1); };
			}, [active, id]);
			if (!active) return null;
			var checked = snap.selected[id] === true;
			var tick = checked
				? h('span', {
					className: 'sd-batch-check-tick',
					dangerouslySetInnerHTML: { __html: ICON_TICK },
				})
				: null;
			return h('span', {
				className: 'sd-batch-check' + (checked ? ' is-checked' : ''),
				role: 'checkbox',
				'aria-checked': checked ? 'true' : 'false',
				'aria-label': checked ? tr('row.uncheck') : tr('row.check'),
				title: checked ? tr('row.uncheck') : tr('row.check'),
				'data-sd-batch-check': '1',
				'data-session-id': id,
				tabIndex: 0,
				onPointerDown: function (event) {
					event.stopPropagation();
					if (event.button !== undefined && event.button !== 0) return;
					// 目标态在这里定下来：之后划过的行都跟着它走。
					// 紧跟着的 click 由 clickGuard 吃掉，避免同一次点击切两次。
					clickGuard = beginDrag(id, event.clientX, event.clientY);
				},
				// 拦掉 mousedown 的默认动作（原生拖拽 / 文本选中起点）；
				// pointerdown 的 preventDefault 管不到 mousedown。
				onMouseDown: function (event) {
					event.preventDefault();
					event.stopPropagation();
				},
				onClick: function (event) {
					event.preventDefault();
					event.stopPropagation();
					// 指针路径已经在 pointerdown 应用过；这里只服务无障碍/脚本触发的
					// click（role=checkbox 被 AT 激活时没有 pointerdown）。
					if (clickGuard) {
						clickGuard = false;
						return;
					}
					toggleOne(id);
				},
				onKeyDown: function (event) {
					if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
						event.preventDefault();
						event.stopPropagation();
						toggleOne(id);
					}
				},
			}, tick);
		}

		/**
		 * 一个分组 chip：点一下 = 选中/取消这个 workspace 下的全部可勾选会话。
		 * @param group - `{ key, title, ids }`。
		 * @param selected - 当前 selected 快照。
		 */
		function groupChip(group, selected) {
			var on = 0;
			for (var i = 0; i < group.ids.length; i++) {
				if (selected[group.ids[i]] === true) on += 1;
			}
			var stateClass = on === 0 ? '' : (on === group.ids.length ? ' is-on' : ' is-part');
			return h('button', {
				key: group.key,
				type: 'button',
				className: 'sd-batch-chip' + stateClass,
				title: tr('bar.groupTip', { name: group.title, n: group.ids.length }),
				'aria-pressed': on === group.ids.length && on > 0 ? 'true' : 'false',
				onClick: function () { toggleGroup(group.key); },
			}, [
				h('span', { key: 'name', className: 'sd-batch-chip-name' }, group.title),
				h('span', {
					key: 'count',
					className: 'sd-batch-chip-count',
				}, on === 0 ? String(group.ids.length) : (on + '/' + group.ids.length)),
			]);
		}

		/**
		 * 读 workspaces 标准 props（`SnapshotSelectorHook<WorkspaceSnapshot>`）。
		 * 老 shell 没这个 prop 时返回 null；条件在挂载期内恒定，不违反 hooks 顺序。
		 */
		function readWorkspaces(useWorkspaces) {
			if (typeof useWorkspaces !== 'function') return null;
			return useWorkspaces(function (snapshot) { return snapshot; });
		}

		/** 四态批量条。 */
		function BatchBar(props) {
			var snap = useBatchState();
			var workspaceSnapshot = readWorkspaces(
				props !== undefined && props !== null ? props.useWorkspaces : undefined);
			// 缓存给事件处理器与 selectableIds/groupList 共用（幂等赋值）。
			workspacesSnapshot = workspaceSnapshot;

			React.useEffect(function () {
				if (snap.mode !== true) return undefined;
				function onKey(event) {
					if (event.key !== 'Escape') return;
					// busy 期间 Esc = 收手，而不是无视（更不是退出丢掉进度）。
					if (state.phase === 'busy') { requestCancel(); return; }
					if (state.phase === 'confirm') { cancelConfirm(); return; }
					exitMode();
				}
				document.addEventListener('keydown', onKey, true);
				return function () { document.removeEventListener('keydown', onKey, true); };
			}, [snap.mode]);

			// 拖选期间禁文本选中（类挂在 body 上，卸载时一定摘掉）。
			React.useEffect(function () {
				if (typeof document === 'undefined' || document.body === null) return undefined;
				if (snap.dragging !== true) return undefined;
				document.body.classList.add(DRAG_CLASS);
				return function () { document.body.classList.remove(DRAG_CLASS); };
			}, [snap.dragging]);

			if (snap.mode !== true) return null;

			var count = selectedIds().length;
			var selectable = selectableIds();
			var groups = selectable.length === 0 ? [] : groupList();
			var body = [];
			// 次要操作：小号按钮，一行放得下（全选 / 清空 / 取消 / 退出…）。
			var actions = [];
			// 主操作：独占一行、撑满宽度，最多一个。层级靠「整行 + 实心」表达，
			// 不再靠品牌色——主题色可能是浅色，浅色实心配白字就是白底白字。
			var primary = [];

			if (snap.phase === 'busy') {
				body.push(h('div', { key: 'head', className: 'sd-batch-bar-head' }, [
					h('span', {
						key: 't',
						role: 'status',
						'aria-live': 'polite',
					}, tr('bar.busy', { done: snap.done, total: snap.total })),
				]));
				var pct = snap.total > 0 ? Math.round((snap.done / snap.total) * 100) : 0;
				body.push(h('div', { key: 'prog', className: 'sd-batch-progress' },
					h('i', { style: { width: pct + '%' } })));
				body.push(h('div', { key: 'hint', className: 'sd-batch-bar-hint' },
					composeNotice({
						moved: snap.moved,
						already: snap.already,
						queued: snap.queued,
						skipped: snap.skipped,
						failed: snap.failed,
					}, '')));
				actions.push(h('button', {
					key: 'stop',
					type: 'button',
					className: 'sd-batch-btn ghost',
					onClick: requestCancel,
				}, tr('bar.cancel')));
			}
			else if (snap.phase === 'done') {
				body.push(h('div', { key: 'head', className: 'sd-batch-bar-head' }, [
					h('span', {
						key: 't',
						role: 'status',
						'aria-live': 'polite',
					}, snap.notice === null ? tr('bar.nothing') : snap.notice),
				]));
				actions.push(h('button', {
					key: 'ok',
					type: 'button',
					className: 'sd-batch-btn ghost',
					onClick: acknowledge,
				}, tr('bar.ok')));
				primary.push(h('button', {
					key: 'bin',
					type: 'button',
					className: 'sd-batch-btn primary sd-batch-btn-block',
					onClick: function () {
						if (!openBin()) {
							setState({ notice: tr('bar.openBinHint') });
						}
					},
				}, tr('bar.openBin')));
			}
			else if (snap.phase === 'confirm') {
				body.push(h('div', { key: 'head', className: 'sd-batch-bar-head' }, [
					h('span', { key: 't' }, tr('bar.head', { n: count })),
					h('span', { key: 'c', className: 'sd-batch-bar-count' }, tr('bar.entry')),
				]));
				body.push(h('div', { key: 'ask', className: 'sd-batch-bar-hint' },
					tr('bar.confirm', { n: count })));
				primary.push(h('button', {
					key: 'yes',
					type: 'button',
					className: 'sd-batch-btn danger sd-batch-btn-block',
					onClick: function () { void runBatch(); },
				}, tr('bar.confirmYes')));
				actions.push(h('button', {
					key: 'no',
					type: 'button',
					className: 'sd-batch-btn ghost',
					onClick: cancelConfirm,
				}, tr('bar.confirmNo')));
			}
			else {
				body.push(h('div', { key: 'head', className: 'sd-batch-bar-head' }, [
					h('span', { key: 't' }, count > 0 ? tr('bar.head', { n: count }) : tr('bar.headEmpty')),
					h('span', { key: 'c', className: 'sd-batch-bar-count' },
						tr('bar.hintCount', { n: selectable.length })),
				]));
				body.push(h('div', { key: 'hint', className: 'sd-batch-bar-hint' },
					snap.serviceOk === false ? tr('bar.missing') : tr('bar.hint')));
				// 分组 chips：只有一个分组时它和「全选」等价，没必要占位。
				if (groups.length > 1) {
					body.push(h('div', { key: 'groups', className: 'sd-batch-groups' },
						groups.map(function (group) { return groupChip(group, snap.selected); })));
				}
				actions.push(h('button', {
					key: 'all',
					type: 'button',
					className: 'sd-batch-btn',
					onClick: toggleSelectAll,
				}, groups.length > 1 ? tr('bar.selectAllAll') : tr('bar.selectAll')));
				if (count > 0) {
					actions.push(h('button', {
						key: 'clear',
						type: 'button',
						className: 'sd-batch-btn ghost',
						onClick: function () { setMany(selectedIds(), false); },
					}, tr('bar.clear')));
				}
				actions.push(h('button', {
					key: 'exit',
					type: 'button',
					className: 'sd-batch-btn ghost',
					onClick: exitMode,
				}, tr('bar.exit')));
				primary.push(h('button', {
					key: 'trash',
					type: 'button',
					className: 'sd-batch-btn primary sd-batch-btn-block',
					disabled: count === 0 || snap.serviceOk === false,
					onClick: askConfirm,
				}, count > 0 ? tr('bar.trashWithCount', { n: count }) : tr('bar.trash')));
			}

			// 主操作排在次要操作**上面**：视线从标题/提示往下落，先看到的就是它，
			// 不会再把旁边的小字按钮当成「那个删除按钮」。
			var rows = [];
			if (primary.length > 0) {
				rows.push(h('div', { key: 'main', className: 'sd-batch-main-row' }, primary));
			}
			if (actions.length > 0) {
				rows.push(h('div', { key: 'actions', className: 'sd-batch-bar-row' }, actions));
			}
			return h('div', { className: 'sd-batch-bar' }, body.concat(rows));
		}

		// ── 拖选：文档级指针判定 ────────────────────────────────────────────

		/**
		 * 拖选期间在文档上跟指针。
		 *
		 * 判定用的是「线段扫过了哪些行」而不是「指针正压着哪个格子」：
		 *   - 勾选框只有 16px，往下划时横向漂一点就会落到行标题上，
		 *     按元素命中会在那里断掉，后面整段都不上色；
		 *   - pointermove 是采样事件，快速一划两帧之间能跨好几行，
		 *     按点判定会漏掉中间那些行。
		 * 所以按下时缓存各行的矩形，之后每次 move 用 `cellsInSegment` 把线段
		 * 扫过的行一次性刷掉。
		 */
		function installDragTracking() {
			if (typeof document === 'undefined') return function () {};
			function onMove(event) {
				if (dragValue === null) return;
				var x = event.clientX;
				var y = event.clientY;
				if (typeof x !== 'number' || typeof y !== 'number') return;
				var point = { x: x, y: y };
				var from = dragLast !== null ? dragLast : point;
				var cells = dragCells !== null ? dragCells : collectCells();
				dragCells = cells;
				paintDragMany(cellsInSegment(cells, from, point));
				dragLast = point;
			}
			// 拖选中滚轮/触控板滚动会让缓存矩形整体位移：重采一次，并把上一采样点
			// 清掉（几何变了，旧点到新点的那条线段已经不代表指针真实划过的范围）。
			function onScroll() {
				if (dragValue === null) return;
				dragCells = collectCells();
				dragLast = null;
			}
			function onUp() { endDrag(); }
			document.addEventListener('pointermove', onMove, true);
			document.addEventListener('pointerup', onUp, true);
			document.addEventListener('pointercancel', onUp, true);
			document.addEventListener('scroll', onScroll, true);
			window.addEventListener('blur', onUp);
			return function () {
				document.removeEventListener('pointermove', onMove, true);
				document.removeEventListener('pointerup', onUp, true);
				document.removeEventListener('pointercancel', onUp, true);
				document.removeEventListener('scroll', onScroll, true);
				window.removeEventListener('blur', onUp);
				endDrag();
			};
		}

		// ── 注册 ────────────────────────────────────────────────────────────

		/**
		 * 往三个舱位各注册一个组件。
		 *
		 * `slots.inject(name, cb)` 会等到该槽位真的存在再回调，返回一个
		 * disposer；某个槽位在当前 shell 里不存在时直接跳过（不能让整片
		 * 注册因为一个可选槽位而失败）。
		 * @param scope - 带 `slots` 的注入作用域。
		 * @returns 一次性撤销全部注册的函数。
		 */
		function registerSeats(scope) {
			var disposers = [];
			function put(slotName, options, component) {
				var dispose = null;
				try {
					dispose = scope.slots.inject(slotName, function () {
						var spec = { name: slotName };
						for (var key in options) {
							if (Object.prototype.hasOwnProperty.call(options, key)) spec[key] = options[key];
						}
						return scope.slots.register(spec, component);
					});
				}
				catch (error) {
					dispose = null;
				}
				if (typeof dispose === 'function') disposers.push(dispose);
				return dispose;
			}

			// 行首勾选框：每个 idle 会话行的 16px 格子。order 取小值，
			// 保证以后有别的装饰时我们还在最靠前的位置（与状态点同格）。
			put('sidebar.session.row.leading', { id: PLUGIN_ID + '-check', order: 1 }, RowCheck);
			// 侧栏底部开关：排在设置/cost-meter 之后，不抢它们的位置。
			put('sidebar.footer.action', { id: PLUGIN_ID + '-toggle', order: 400 }, BatchToggle);
			// 全帧浮层里的批量条：order 取中间值，避免压住 toast。
			put('shell.overlay', { id: PLUGIN_ID + '-bar', order: 40 }, BatchBar);

			return function () {
				for (var i = 0; i < disposers.length; i++) {
					try { disposers[i](); } catch (e) { /* 重复 dispose 无害 */ }
				}
				disposers = [];
			};
		}

		var inject = ['sessions'];

		function apply(ctx) {
			ctxRef = ctx;
			try {
				sessionsService = ctx.sessions !== undefined ? ctx.sessions : ctx.get('sessions');
			}
			catch (error) {
				sessionsService = null;
			}
			ctx.effect(insertStyles, 'session-purge-batch: styles');
			ctx.effect(installDragTracking, 'session-purge-batch: drag');

			var disposeSeats = null;
			ctx.inject(['slots'], function (scope) {
				if (scope === undefined || scope === null || scope.slots === undefined) return;
				try {
					disposeSeats = registerSeats(scope);
				}
				catch (error) {
					disposeSeats = null;
				}
			});
			ctx.effect(function () {
				return function () {
					if (disposeSeats !== null) {
						try { disposeSeats(); } catch (e) { /* ignore */ }
						disposeSeats = null;
					}
				};
			}, 'session-purge-batch: seats');

			// 退出前把界面收干净：模式关掉，浮层随之卸载。
			ctx.effect(function () {
				return function () {
					if (seatTimer !== null) { clearTimeout(seatTimer); seatTimer = null; }
					if (state.mode === true) exitMode();
				};
			}, 'session-purge-batch: reset');
		}

		exports.name = 'session-recycle-bin';
		exports.inject = inject;
		exports.apply = apply;

		// @internal 单测入口（test/*.test.mjs 用假 React 驱动纯逻辑）。
		exports.__test = {
			tr: tr,
			codeText: codeText,
			classify: classify,
			composeNotice: composeNotice,
			BatchToggle: BatchToggle,
			RowCheck: RowCheck,
			BatchBar: BatchBar,
			groupChip: groupChip,
			selectableIds: selectableIds,
			groupList: groupList,
			sessionsSnapshotSource: function (service) {
				sessionsService = service;
				return sessionsService;
			},
			workspacesSnapshotSource: function (snapshot) {
				workspacesSnapshot = snapshot;
				return workspacesSnapshot;
			},
			getState: function () { return state; },
			setState: setState,
			freshState: freshState,
			noteSeat: noteSeat,
			mountSeat: function (id) { noteSeat(id, 1); },
			unmountSeat: function (id) { noteSeat(id, -1); },
			flushSeats: function () {
				if (seatTimer !== null) { clearTimeout(seatTimer); seatTimer = null; }
				flushSeats();
			},
			toggleOne: toggleOne,
			setSelected: setSelected,
			setMany: setMany,
			toggleGroup: toggleGroup,
			beginDrag: beginDrag,
			paintDragMany: paintDragMany,
			cellsInSegment: cellsInSegment,
			endDrag: endDrag,
			dragValue: function () { return dragValue; },
			requestCancel: requestCancel,
			selectedIds: selectedIds,
			titleOf: titleOf,
			enterMode: enterMode,
			exitMode: exitMode,
			TRASH_PATH: TRASH_PATH,
			PING_PATH: PING_PATH,
			GROUP_REST: GROUP_REST,
		};

		return module.exports;
	})(require),
		];
		var __inject = [];
		for (var __i = 0; __i < __parts.length; __i++) {
			var __deps = __parts[__i].inject;
			if (!Array.isArray(__deps)) continue;
			for (var __j = 0; __j < __deps.length; __j++) {
				if (__inject.indexOf(__deps[__j]) === -1) __inject.push(__deps[__j]);
			}
		}
		function apply(ctx) {
			for (var __k = 0; __k < __parts.length; __k++) __parts[__k].apply(ctx);
		}
		return { name: "session-recycle-bin", inject: __inject, apply: apply, __parts: __parts };
	},
});
