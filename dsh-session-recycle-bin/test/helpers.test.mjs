/**
 * 纯逻辑回归：不装 DSH、不开浏览器，用假 React 把 src/client.js 的工厂跑起来。
 * 覆盖五件容易悄悄坏掉的事：
 *   1. 模块包装（id / name / inject / apply）没坏，文件能当浏览器包加载；
 *   2. `/trash` 返回值的分类（moved / already / queued / skipped / failed）；
 *   3. 「可勾选」以 seat 挂载为准：状态点占用 / 归档 / 子会话 / 运行中都不算；
 *   4. 分组（workspace）划分与「分组全选」的补齐/清空；
 *   5. 拖选的目标态是幂等的，并且 busy 期间改不动选择。
 *
 * 运行：node test/helpers.test.mjs
 */

import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../src/batch-client.js', import.meta.url), 'utf8');

let definition = null;
const fakeWindow = {
	__ModuleLoader__: {
		load(def) {
			definition = def;
		},
	},
};

// 客户端包在浏览器里跑；这里给一个最小沙箱：不带 document，任何人在模块
// 顶层碰 DOM 都会立刻 TypeError，从而被抓出来。
const run = new Function('window', 'fetch', 'console', source);
run(fakeWindow, () => Promise.reject(new Error('no network in tests')), console);

assert.ok(definition !== null, 'client.js 没有调用 window.__ModuleLoader__.load');
assert.equal(definition.id, 'dsh-session-recycle-bin');

const ReactStub = {
	useState: (initial) => [initial, () => {}],
	useEffect: () => {},
	createElement: (type, props, children) => ({ type, props, children }),
};

const client = definition.factory((name) => {
	if (name === 'react') return ReactStub;
	throw new Error('unexpected require: ' + name);
});

// ── 1. 模块包装 ─────────────────────────────────────────────────────────────
assert.equal(client.name, 'session-recycle-bin');
assert.deepEqual(client.inject, ['sessions']);
assert.equal(typeof client.apply, 'function');
assert.equal(client.__test.TRASH_PATH, '/session-purge/trash');
assert.equal(client.__test.PING_PATH, '/session-purge/ping');

// ── 2. 返回值分类 ───────────────────────────────────────────────────────────
const {
	classify, composeNotice, toggleOne, setSelected, setMany, toggleGroup,
	selectedIds, setState, getState, freshState, mountSeat, selectableIds, groupList,
	beginDrag, paintDragMany, cellsInSegment, endDrag, dragValue, titleOf, GROUP_REST,
} = client.__test;

assert.equal(classify({ ok: true, mode: 'trashed' }), 'moved');
assert.equal(classify({ ok: true, mode: 'queued' }), 'queued');
assert.equal(classify({ ok: true, mode: 'already' }), 'already', '「本来就在回收站」不是失败');
assert.equal(classify({ ok: false, code: 'live' }), 'skipped');
assert.equal(classify({ ok: false, code: 'busy' }), 'skipped');
assert.equal(classify({ ok: false, code: 'unknown' }), 'failed');
assert.equal(classify({ ok: false, code: 'storage' }), 'failed');
assert.equal(classify(null), 'failed');
assert.equal(client.__test.codeText('unknown'), '会话已不存在');
assert.equal(client.__test.codeText('held'), '主机内部状态不可用，稍后再试');
assert.equal(client.__test.codeText('weird-code'), 'weird-code');

// ── 3. 可勾选集：以 seat 挂载为准 ───────────────────────────────────────────
const rows = {
	'a': { id: 'a', title: '甲', displayTitle: '甲', running: false, cwd: '/repo/甲' },
	'b': { id: 'b', title: '乙', displayTitle: '乙', running: true, cwd: '/repo/甲' },
	'c': { id: 'c', title: '丙', displayTitle: '丙', running: false, origin: 'subagent', cwd: '/repo/甲' },
	'd': { id: 'd', title: '丁', displayTitle: '丁', running: false, cwd: '/repo/甲' },
	'e': { id: 'e', title: '', displayTitle: '某目录', running: false },
	'f': { id: 'f', title: '己', displayTitle: '己', running: false, cwd: '/repo/乙' },
};
client.__test.sessionsSnapshotSource({
	list: { getSnapshot: () => ({ ids: ['a', 'b', 'c', 'd', 'e', 'f'], byId: rows }) },
	refresh: () => Promise.resolve(),
});
client.__test.workspacesSnapshotSource({
	items: [
		{ workspaceId: 'w1', title: '项目甲', path: '/repo/甲', sessionIds: ['a', 'b', 'c', 'd'] },
		{ workspaceId: 'w2', title: '项目乙', path: '/repo/乙', sessionIds: ['f'] },
	],
	archivedSessionIds: ['d'],
});

setState({ mode: true, selected: {}, phase: 'select' });

// 一个都没挂载：谁都不算可勾选（界面上根本看不见勾选框）。
assert.deepEqual(selectableIds(), [], '没有 seat 挂载时不能有任何可勾选项');

// a / b / c / d / e / f 全挂上，再逐条看闸门。
for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) mountSeat(id);
assert.deepEqual(selectableIds(), ['a', 'e', 'f'],
	'运行中/子会话/归档要排除；e 不属于任何 workspace 但可勾');

// f 的 seat 卸载 = 这一行的格子被状态点占了（等交互 / 未读完成 / 有子会话在跑）。
client.__test.unmountSeat('f');
assert.deepEqual(selectableIds(), ['a', 'e'], 'seat 一卸载就不再可勾选');

// 没有 workspaces 快照时，归档集合未知 —— 归档行由 seat 闸门兜底（归档行不挂 seat）。
client.__test.workspacesSnapshotSource(null);
assert.deepEqual(selectableIds(), ['a', 'd', 'e'], '拿不到归档快照时不再凭 state.archived 猜');
client.__test.workspacesSnapshotSource({
	items: [
		{ workspaceId: 'w1', title: '项目甲', path: '/repo/甲', sessionIds: ['a', 'b', 'c', 'd'] },
		{ workspaceId: 'w2', title: '项目乙', path: '/repo/乙', sessionIds: ['f'] },
	],
	archivedSessionIds: ['d'],
});


// 标题取持久标题，不拿 displayTitle（未命名会话的 displayTitle 是目录名/uuid）。
assert.equal(titleOf('a'), '甲');
assert.equal(titleOf('e'), '', '没有持久标题就不要把目录名写进回收站');

// ── 3b. 归档只认 workspaces 快照 ─────────────────────────────────────────────────────────────────
assert.deepEqual(groupList().map((group) => [group.key, group.ids]), [
	['w1', ['a']],
	[GROUP_REST, ['e']],
], 'f 已卸载、b/c 不可勾、d 归档，所以 w1 只剩 a，e 进未分组');

// 分组全选：一次补齐，再一次清空。
toggleGroup('w1');
assert.deepEqual(selectedIds(), ['a']);
toggleGroup('w1');
assert.deepEqual(selectedIds(), [], '已全覆盖时再点 = 清空该分组');

// 全选覆盖所有分组（f 卸载后只剩 a 与 e）。
client.__test.setMany(selectableIds(), true);
assert.deepEqual(selectedIds().sort(), ['a', 'e']);
setMany(selectedIds(), false);
assert.deepEqual(selectedIds(), []);

// 拿不到 workspaces 快照时按 cwd 分组（组名取目录名），分组功能不整体消失。
client.__test.workspacesSnapshotSource(null);
mountSeat('f');
assert.deepEqual(groupList().map((group) => [group.key, group.title, group.ids]), [
	['cwd:/repo/甲', '甲', ['a', 'd']],
	[GROUP_REST, '未分组', ['e']],
	['cwd:/repo/乙', '乙', ['f']],
], 'cwd 兜底分组');
client.__test.workspacesSnapshotSource({
	items: [
		{ workspaceId: 'w1', title: '项目甲', path: '/repo/甲', sessionIds: ['a', 'b', 'c', 'd'] },
		{ workspaceId: 'w2', title: '项目乙', path: '/repo/乙', sessionIds: ['f'] },
	],
	archivedSessionIds: ['d'],
});
client.__test.unmountSeat('f');
setState({ archived: {} });

// ── 5. 拖选与选择态 ─────────────────────────────────────────────────────────
// 段-行相交是「滑动会漏」的修法，两种漏法都要覆盖：
//   1. 快速一划，一次 pointermove 跨了好几行 —— 中间的不能漏；
//   2. 指针横向漂到行标题上（早就不在 16px 勾选框里）—— 仍然算划过。
const cells = [
	{ id: 'a', top: 0, bottom: 20, left: 0, right: 200 },
	{ id: 'b', top: 20, bottom: 40, left: 0, right: 200 },
	{ id: 'c', top: 40, bottom: 60, left: 0, right: 200 },
];
assert.deepEqual(cellsInSegment(cells, { x: 8, y: 5 }, { x: 8, y: 55 }), ['a', 'b', 'c'],
	'一次 move 跨三行，中间的行不能漏');
assert.deepEqual(cellsInSegment(cells, { x: 8, y: 5 }, { x: 180, y: 55 }), ['a', 'b', 'c'],
	'指针压在行标题上（x 早已离开勾选框）也算划过这一行');
assert.deepEqual(cellsInSegment(cells, { x: 8, y: 55 }, { x: 8, y: 5 }), ['a', 'b', 'c'],
	'向上划同样成立');
assert.deepEqual(cellsInSegment(cells, { x: 8, y: 22 }, { x: 8, y: 25 }), ['b'],
	'小范围移动只命中那一行');
assert.deepEqual(cellsInSegment(cells, { x: 8, y: 5 }, { x: 400, y: 55 }), [],
	'划出侧栏（x 远超整行宽度）就不再上色');
assert.deepEqual(cellsInSegment([], { x: 0, y: 0 }, { x: 0, y: 60 }), []);

assert.equal(dragValue(), null, '没在拖的时候没有目标态');

beginDrag('a');
assert.equal(dragValue(), true, '在未选中的格子上按下 → 目标态是选中');
assert.deepEqual(selectedIds(), ['a']);

paintDragMany(['e']);
assert.deepEqual(selectedIds().sort(), ['a', 'e'], '划过的行跟着目标态走');
paintDragMany(['e']);
assert.deepEqual(selectedIds().sort(), ['a', 'e'], '重复划过同一行是幂等的');
paintDragMany(['e', 'a']);
assert.deepEqual(selectedIds().sort(), ['a', 'e'], '一次刷一批也是幂等的');

endDrag();
assert.equal(dragValue(), null);

beginDrag('a');
assert.equal(dragValue(), false, '在已选中的格子上按下 → 目标态是取消');
assert.deepEqual(selectedIds(), ['e']);
endDrag();

// 勾选是纯开关，重复点会取消；空 id 不能被记成一次选择。
setState({ selected: {} });
toggleOne('a');
assert.deepEqual(selectedIds(), ['a']);
toggleOne('a');
assert.deepEqual(selectedIds(), []);
toggleOne('');
assert.deepEqual(selectedIds(), [], '空 id 不能被记成一次选择');

// busy 期间界面上的选择动作全部无效（进度条不能被中途改乱）。
setState({ phase: 'busy', selected: { a: true } });
setSelected('a', false);
setMany(['e'], true);
beginDrag('e');
assert.deepEqual(selectedIds(), ['a'], 'busy 期间改不动选择');
endDrag();
setState({ phase: 'select' });

// ── 6. 结果文案 ─────────────────────────────────────────────────────────────
assert.match(composeNotice({ moved: 3, queued: 0, skipped: 0, failed: 0 }, ''), /已移入 3 个/);
assert.match(composeNotice({ moved: 0, already: 2, queued: 0, skipped: 0, failed: 0 }, ''), /2 个已在回收站/);
assert.match(composeNotice({ moved: 0, queued: 1, skipped: 0, failed: 0 }, ''), /待重启后移入/);
const mixed = composeNotice({ moved: 2, already: 1, queued: 0, skipped: 1, failed: 1 }, 'unknown');
assert.match(mixed, /已移入 2 个/);
assert.match(mixed, /1 个已在回收站/);
assert.match(mixed, /正在运行，已跳过/);
assert.match(mixed, /1 个失败/);
assert.match(mixed, /unknown/);
assert.equal(composeNotice({ moved: 0, queued: 0, skipped: 0, failed: 0 }, ''), '没有可移入的会话');

// 状态对象每次都是新引用（渲染侧靠这个判断要不要重画）。
const before = getState();
setState({ notice: 'x' });
assert.notEqual(getState(), before);
assert.equal(getState().moved, 0);

// freshState 里既没有 setState、也没有外部可依赖的旧字段。
const fresh = freshState();
assert.equal(fresh.mode, false);
assert.deepEqual(fresh.mounted, {});
assert.equal(fresh.dragging, false);
assert.ok(!('totalBytes' in fresh), 'totalBytes 是死代码，不要留');

console.log('helpers.test.mjs: all assertions passed');
