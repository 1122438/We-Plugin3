/**
 * 会话回收站 · 批量层（浏览器侧）。由 scripts/build-client.mjs 与 src/bin-client.js 合并为 client.js。
 *
 * 在回收站的三个 additive 槽位上加东西（replaceRule: none）：
 *   1. sidebar.session.row.leading  每个会话行前 16px 格子的勾选框
 *   2. sidebar.footer.action        侧栏底部的「批量」开关
 *   3. shell.overlay                选择 / 确认 / 进度 / 结果四态的批量条 + 分组 chips
 *
 * 删除动作走本包 Host 的 POST /session-purge/trash（{ sessionId, title? }），逐条串行 await：
 *   - 主机侧 trashSession 本身全局串行；逐条调用拿到 live / busy / already 等细化结果；
 *   - 每条有 15s 超时、可「停止」、batchRunning 在 finally 复位。
 *
 * 可勾选 = 行首 seat 真的挂载了（state.mounted）。DSH 只在行的主状态是 idle 时把行首格
 * 让给插件：运行中、有子会话在活动、有未读完成、等交互的行会被状态点顶掉，归档行整格留空。
 * 所以不能靠数据猜（快照里没有 pendingInteraction 等字段），只看 RowCheck 的挂载登记。
 * 子会话行（origin=subagent）与归档行另由 selectableIds 排除。
 *
 * 拖选：pointerdown 时定下目标态（dragValue），文档级 pointermove 用「线段 ∩ 行矩形」
 * 判定这次采样扫过了哪些行（cellsInSegment），一次 setMany 批量上色。按线段而不是按点，
 * 快速划过不漏行；x 判定放宽到整行宽度，指针漂到标题上也不断。
 * 跟进来的那次 click 由 clickGuard 吃掉（否则 pointerup 已清 dragValue，会被切回去）。
 */

window.__ModuleLoader__.load({
	id: 'dsh-session-recycle-bin',
	factory: (require) => {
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
	},
});
