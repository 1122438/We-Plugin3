/**
 * 渲染探针：用**真 React 的 createElement** 跑一遍三个组件的渲染函数，
 * 然后把元素树当数据来断言。
 *
 * 为什么不用 react-dom：DSH 只把 `react` 带在 profile 里，没有 `react-dom` /
 * jsdom 可直接 require。所以这里把 hooks 换成最小桩（useState 给一个假 setter、
 * useEffect 空跑），createElement 用真的 —— 于是 React 会真的校验 element 类型
 * 与 children，组件体、props 处理、条件分支都会被执行到；只是没有提交到 DOM 那一步。
 *
 * react 的查找顺序：
 *   1. 本仓库 `node_modules`（`pnpm add -D react` 之后会有）；
 *   2. `DSH_PROFILE_MODULES` 环境变量指向的 node_modules；
 *   3. 本机 DSH profile（`~/.dsh/profiles/desktop/node_modules`）。
 * 三处都找不到时打印 SKIP 并退出 0 —— 这不算失败，纯逻辑测试仍在
 * `test/helpers.test.mjs` 里跑。
 *
 * 运行：node test/render.test.mjs
 */

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

/** 从若干位置里找一个能解析 `react` 的 require。 */
function loadReact() {
	const roots = [import.meta.url];
	const home = process.env.USERPROFILE || process.env.HOME || '';
	if (process.env.DSH_PROFILE_MODULES) {
		roots.push(pathToFileURL(join(process.env.DSH_PROFILE_MODULES, 'index.js')).href);
	}
	if (home !== '') {
		roots.push(pathToFileURL(join(home, '.dsh', 'profiles', 'desktop', 'node_modules', 'index.js')).href);
	}
	for (const root of roots) {
		try {
			const resolved = createRequire(root)('react');
			if (resolved !== null && typeof resolved === 'object' && typeof resolved.createElement === 'function') {
				return resolved;
			}
		}
		catch {
			/* 换个位置再试 */
		}
	}
	return null;
}

const RealReact = loadReact();
if (RealReact === null) {
	console.log('render.test.mjs: SKIP —— 找不到 react（装个 react，或设置 DSH_PROFILE_MODULES 指向 profile 的 node_modules）');
	process.exit(0);
}

const source = readFileSync(new URL('../src/batch-client.js', import.meta.url), 'utf8');

let definition = null;
const fakeWindow = { __ModuleLoader__: { load: (def) => { definition = def; } } };
new Function('window', 'fetch', 'console', source)(fakeWindow, () => Promise.reject(new Error('no net')), console);

// createElement 用真的，hooks 用桩：`useBatchState` 返回模块级 state，
// 所以先 setState 再调用组件，就能取到任意一个阶段的渲染结果。
const ReactShim = {
	createElement: RealReact.createElement,
	useState: (initial) => [initial, () => {}],
	useEffect: () => {},
};

const client = definition.factory((name) => {
	if (name === 'react') return ReactShim;
	throw new Error('unexpected require: ' + name);
});

const { BatchToggle, RowCheck, BatchBar, setState, toggleOne, codeText, mountSeat, freshState } = client.__test;

/** 把元素树摊平成：文本数组 + 类名数组 + 属性数组。 */
function walk(node, out) {
	if (node === null || node === undefined || node === false) return out;
	if (typeof node === 'string' || typeof node === 'number') {
		out.text.push(String(node));
		return out;
	}
	if (Array.isArray(node)) {
		for (const item of node) walk(item, out);
		return out;
	}
	if (typeof node !== 'object') return out;
	const props = node.props || {};
	if (typeof props.className === 'string') out.class.push(props.className);
	out.props.push(props);
	if (props.dangerouslySetInnerHTML && typeof props.dangerouslySetInnerHTML.__html === 'string') {
		out.html.push(props.dangerouslySetInnerHTML.__html);
	}
	walk(props.children, out);
	return out;
}

function inspect(node) {
	const out = walk(node, { text: [], class: [], props: [], html: [] });
	out.flat = out.text.join(' ');
	out.hasClass = (name) => out.class.some((value) => value.split(/\s+/).includes(name));
	out.buttons = out.props.filter((props) => props.type === 'button');
	out.buttonLabels = out.buttons
		.map((props) => (Array.isArray(props.children) ? props.children : [props.children])
			.filter((child) => typeof child === 'string')
			.join(''))
		.filter((label) => label !== '');
	out.chips = out.buttons.filter((props) => typeof props.className === 'string' &&
		props.className.split(/\s+/).includes('sd-batch-chip'));
	return out;
}

/** 会话行快照：a 空闲、b 运行中、c 空闲。 */
client.__test.sessionsSnapshotSource({
	list: {
		getSnapshot: () => ({
			ids: ['session-a', 'session-b', 'session-c'],
			byId: {
				'session-a': { id: 'session-a', title: '甲', displayTitle: '甲', running: false },
				'session-b': { id: 'session-b', title: '乙', displayTitle: '乙', running: true },
				'session-c': { id: 'session-c', title: '丙', displayTitle: '丙', running: false },
			},
		}),
	},
	refresh: () => Promise.resolve(),
});

const TWO_GROUPS = {
	items: [
		{ workspaceId: 'w1', title: '项目甲', path: '/repo/甲', sessionIds: ['session-a'] },
		{ workspaceId: 'w2', title: '项目乙', path: '/repo/乙', sessionIds: ['session-c'] },
	],
	archivedSessionIds: [],
};

const ONE_GROUP = {
	items: [{ workspaceId: 'w1', title: '项目甲', path: '/repo/甲', sessionIds: ['session-a', 'session-c'] }],
	archivedSessionIds: [],
};

/** 按给定的 workspaces 快照渲染一次批量条。 */
function bar(snapshot) {
	return inspect(BatchBar({ useWorkspaces: (select) => select(snapshot) }));
}

// 行首勾选框用假 useEffect，不会自动登记；这里手动模拟「seat 挂载了」。
// 注意顺序：挂载登记写进 state.mounted，而 freshState() 会整体换掉 state，
// 所以只能在重置之后、进入批量模式之后再登记（真实时序也是这样）。

// ── 初始态：批量条不渲染，勾选框不渲染 ────────────────────────────────────
setState(freshState());
assert.equal(BatchBar({ useWorkspaces: (select) => select(TWO_GROUPS) }), null,
	'关掉批量模式时批量条必须完全不渲染');
assert.equal(RowCheck({ sessionId: 'session-a' }), null, '非批量模式下行首不能塞勾选框');

// 开关按钮：非 wide 只出图标，wide 带「批量」字样。
const toggleIdle = inspect(BatchToggle({ wide: true }));
assert.ok(toggleIdle.flat.includes('批量'));
assert.equal(toggleIdle.props[0]['aria-pressed'], 'false');
assert.equal(toggleIdle.html.length, 1, '图标走 dangerouslySetInnerHTML');

// ── 进入批量模式：可勾选数只算 seat 挂载且空闲的行 ───────────────────────
setState({ mode: true, phase: 'select', selected: {}, serviceOk: true, archived: {} });
mountSeat('session-a');
mountSeat('session-c');

const barEmpty = bar(TWO_GROUPS);
assert.ok(barEmpty.hasClass('sd-batch-bar'));
assert.ok(barEmpty.flat.includes('批量选择'));
assert.ok(barEmpty.flat.includes('共 2 个可勾选'), '运行中的会话不计入可勾选：' + barEmpty.flat);
// 两个分组 → 出 chips，全选按钮改叫「全选所有分组」。
assert.equal(barEmpty.chips.length, 2, '每个 workspace 一个分组 chip');
assert.deepEqual(barEmpty.buttonLabels, ['移入回收站', '全选所有分组', '退出']);
const trashButtonEmpty = barEmpty.buttons.find((props) => props.className.includes('primary'));
assert.equal(trashButtonEmpty.disabled, true, '没选东西时「移入回收站」要禁用');

// 只有一个分组时 chips 消失、全选回到普通文案（不值得为等价操作占位）。
const barOneGroup = bar(ONE_GROUP);
assert.equal(barOneGroup.chips.length, 0);
assert.deepEqual(barOneGroup.buttonLabels, ['移入回收站', '全选', '退出']);

// 勾选框：未选中 / 已选中
const checkOff = inspect(RowCheck({ sessionId: 'session-a' }));
assert.equal(checkOff.props[0].role, 'checkbox');
assert.equal(checkOff.props[0]['aria-checked'], 'false');
assert.equal(checkOff.hasClass('is-checked'), false);
assert.equal(checkOff.props[0]['data-session-id'], 'session-a', '拖选命中测试要有 session id');
assert.equal(typeof checkOff.props[0].onClick, 'function');
assert.equal(typeof checkOff.props[0].onPointerDown, 'function', '按下就要定下拖选目标态');
assert.equal(typeof checkOff.props[0].onMouseDown, 'function', '要拦 mousedown，别让行开始拖拽/选中');

toggleOne('session-a');
const checkOn = inspect(RowCheck({ sessionId: 'session-a' }));
assert.equal(checkOn.props[0]['aria-checked'], 'true');
assert.ok(checkOn.hasClass('is-checked'));
assert.equal(checkOn.html.length, 1, '选中态要有对勾');

// ── 选择态：主操作独占一行、排在选项之上、文案带条数 ─────────────────────
const barSelect = bar(TWO_GROUPS);
assert.ok(barSelect.flat.includes('已选 1 个会话'), barSelect.flat);
assert.deepEqual(barSelect.buttonLabels, ['移入回收站（1）', '全选所有分组', '清空选择', '退出']);
const barPrimary = barSelect.buttons.find((props) => props.className.includes('primary'));
assert.equal(barPrimary.disabled, false);
assert.ok(barPrimary.className.includes('sd-batch-btn-block'), '主操作要撑满一行');
assert.ok(barSelect.hasClass('sd-batch-main-row'), '主操作要有自己的行容器');
// 分组 chip 的三种态：全中 is-on / 部分 is-part / 未选无标。
const chipOf = (result, index) => result.chips[index].className;
assert.ok(chipOf(barSelect, 0).includes('is-on'), 'w1 只有 a，已全中');
assert.ok(!chipOf(barSelect, 1).includes('is-on'), 'w2 一个都没选');
assert.ok(barSelect.flat.includes('1/1'), 'chip 上要显示 已选/可勾选：' + barSelect.flat);

// 部分选中的态单独验一次：w1 里两个可勾选项只选一个 → 虚线 is-part。
client.__test.sessionsSnapshotSource({
	list: {
		getSnapshot: () => ({
			ids: ['session-a', 'session-b', 'session-c', 'session-d'],
			byId: {
				'session-a': { id: 'session-a', title: '甲', displayTitle: '甲', running: false },
				'session-b': { id: 'session-b', title: '乙', displayTitle: '乙', running: true },
				'session-c': { id: 'session-c', title: '丙', displayTitle: '丙', running: false },
				'session-d': { id: 'session-d', title: '丁', displayTitle: '丁', running: false },
			},
		}),
	},
	refresh: () => Promise.resolve(),
});
mountSeat('session-d');
setState({ selected: { 'session-a': true } });
const part = bar({
	items: [
		{ workspaceId: 'w1', title: '项目甲', path: '/repo/甲', sessionIds: ['session-a', 'session-c'] },
		{ workspaceId: 'w2', title: '项目乙', path: '/repo/乙', sessionIds: ['session-d'] },
	],
	archivedSessionIds: [],
});
assert.equal(part.chips.length, 2);
assert.ok(part.chips[0].className.includes('is-part'), '只选了一部分 → is-part：' + part.chips[0].className);
assert.ok(!part.chips[1].className.includes('is-on'));
assert.ok(part.flat.includes('1/2'), '部分选中要显示 1/2：' + part.flat);

// ── 确认态 ───────────────────────────────────────────────────────────────
setState({ phase: 'confirm', selected: { 'session-a': true } });
const barConfirm = bar(TWO_GROUPS);
assert.ok(barConfirm.flat.includes('把 1 个会话移入回收站'), barConfirm.flat);
assert.deepEqual(barConfirm.buttonLabels, ['确定移入', '取消']);
const confirmPrimary = barConfirm.buttons.find((props) => props.className.includes('danger'));
assert.ok(confirmPrimary.className.includes('sd-batch-btn-block'));

// ── 进度态：带「停止」，且计数里包含「已在回收站」 ───────────────────────
setState({ phase: 'busy', total: 5, done: 2, moved: 1, already: 1, queued: 1, skipped: 0, failed: 0 });
const barBusy = bar(TWO_GROUPS);
assert.ok(barBusy.flat.includes('正在移入 2/5'), barBusy.flat);
const progress = barBusy.props.find((props) => props.style && typeof props.style.width === 'string');
assert.equal(progress.style.width, '40%', '进度宽度 = done/total');
assert.ok(barBusy.flat.includes('已移入 1 个'));
assert.ok(barBusy.flat.includes('1 个已在回收站'));
assert.ok(barBusy.flat.includes('1 个待重启后移入'));
assert.deepEqual(barBusy.buttonLabels, ['停止'], '卡住时要能收手，而不是只能刷页面');

// ── 结果态 ───────────────────────────────────────────────────────────────
setState({
	phase: 'done',
	selected: {},
	notice: '已移入 2 个 · 1 个正在运行，已跳过',
});
const barDone = bar(TWO_GROUPS);
assert.ok(barDone.flat.includes('已移入 2 个'));
assert.ok(barDone.flat.includes('已跳过'));
assert.deepEqual(barDone.buttonLabels, ['打开回收站', '知道了']);

// ── 服务缺席时按钮禁用且提示换文案 ───────────────────────────────────────
setState({ mode: true, phase: 'select', selected: {}, serviceOk: false });
const barMissing = bar(TWO_GROUPS);
assert.ok(barMissing.flat.includes('回收站服务未响应'), barMissing.flat);
assert.equal(barMissing.buttons.find((props) => props.className.includes('primary')).disabled, true);

// ── 指针路径 vs 键盘路径（同一次点击不能被切两次） ───────────────────────
setState({ mode: true, phase: 'select', selected: {}, serviceOk: true });
const cell = RowCheck({ sessionId: 'session-c' });
const pointerEvent = () => ({ button: 0, stopPropagation() {}, preventDefault() {} });
cell.props.onPointerDown(pointerEvent());
cell.props.onClick(pointerEvent());
assert.equal(client.__test.getState().selected['session-c'], true,
	'pointerdown 选中之后，紧随的 click 不能再把它取消（pointerup 先于 click）');
cell.props.onKeyDown({ key: 'Enter', stopPropagation() {}, preventDefault() {} });
assert.equal(client.__test.getState().selected['session-c'], undefined, '键盘 Enter 仍然能取消选择');
client.__test.endDrag();

// ── 文案映射 ─────────────────────────────────────────────────────────────
assert.equal(codeText('storage'), '读写失败');
assert.equal(codeText('timeout'), '请求超时');

console.log('render.test.mjs: all assertions passed');
