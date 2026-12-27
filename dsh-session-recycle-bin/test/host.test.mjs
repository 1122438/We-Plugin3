/**
 * Host half smoke tests (no DSH runtime needed): the host module imports only
 * node: builtins, so it loads directly under Node.
 *
 * Covers: manifest identity/version, settings validation, trash-id shape, and
 * the 0.3.0 route hygiene (every webServer.register declares auth: 'required',
 * and the cheap ping route exists).
 *
 * Run: node test/host.test.mjs
 */
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const host = await import('../index.js');
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');

// ── 身份 ──────────────────────────────────────────────────────────────────
assert.equal(host.name, 'session-recycle-bin');
assert.equal(host.version, manifest.version, 'version 要读本包的 package.json（路径从 lib/ 下挪到根目录后曾漏改）');
assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
assert.equal(typeof host.apply, 'function');
assert.equal(manifest.engines.dsh, '>=0.3.0-rc.4 <0.5.0-0',
	'0.4.0-rc.1 要放行；0.3.0-rc.4 以下与 0.5.0 起仍拦');

// ── 设置校验（纯函数） ────────────────────────────────────────────────────
assert.equal(host.validateSettingsPatch({ retentionDays: 30 }).ok, true);
assert.equal(host.validateSettingsPatch({ retentionDays: 31 }).ok, false);
assert.equal(host.validateSettingsPatch({ retentionDays: 31 }).code, 'settings-invalid');
assert.equal(host.validateSettingsPatch({ sweepIntervalHours: 0 }).ok, false);
assert.equal(host.validateSettingsPatch({ sweepIntervalHours: 169 }).ok, false);
assert.equal(host.validateSettingsPatch({ sweepIntervalHours: 1.5 }).ok, false);
assert.equal(host.validateSettingsPatch({ autoClean: 'yes' }).ok, false);
assert.equal(host.validateSettingsPatch({ entryPlacement: 'sidebar' }).ok, false);
assert.equal(host.validateSettingsPatch(null).ok, false);
assert.equal(host.validateSettingsPatch([]).ok, false);
assert.deepEqual(host.validateSettingsPatch({ retentionDays: 7, entryPlacement: 'menu' }).value,
	{ retentionDays: 7, entryPlacement: 'menu' });
assert.deepEqual(host.SETTINGS_DEFAULTS, {
	schema: 1, autoClean: true, retentionDays: 30, sweepOnBoot: true,
	sweepIntervalHours: 6, entryPlacement: 'icon',
});
assert.deepEqual([...host.ENTRY_PLACEMENTS], ['icon', 'menu']);

// ── 回收站条目 id 形状 ────────────────────────────────────────────────────
assert.equal(host.isTrashId('t-20261210T130833-268e84'), true);
assert.equal(host.isTrashId('t-20261210T130833-268e8'), false);
assert.equal(host.isTrashId('../../etc'), false);
assert.equal(host.isTrashId(''), false);

// ── 路由卫生：0.3.0 的 auth 默认是 required —— 显式写出来，别靠默认值 ─────
const authCount = (source.match(/^\s*auth: 'required',$/gm) ?? []).length;
assert.equal(authCount, 6, '6 处 webServer.register 都要显式 auth: required（5 原有 + ping）');

for (const path of [
	'/session-purge/state', '/session-purge/trash', '/session-purge/restore',
	'/session-purge/purge', '/session-purge/empty', '/session-purge/sweep',
	'/session-purge/settings', '/session-purge/delete', '/session-purge/undo',
	'/session-purge/ping',
]) {
	assert.ok(source.includes("path: '" + path + "'") || source.includes("postRoute('" + path + "'"),
		'路由丢了: ' + path);
}
assert.ok(source.includes("path: '/session-purge/ping'"), '批量层的廉价探针路由必须在');
assert.ok(!source.includes("new URL('../package.json'"), '根目录的 index.js 不能再去读上一级的 package.json');


// ── 0.3.0 适配优化：locateSessionDirectory 优先用 sessionPersistence.stat(id) ──
{
	const calls = { stat: 0, list: 0, locate: 0 };
	const snapshot = { header: { id: 'session-abc', cwd: 'C:\\work' }, revision: 'r1' };
	const persistence = {
		async stat(id) { calls.stat += 1; return id === 'session-abc' ? snapshot : undefined; },
		async list() { calls.list += 1; throw new Error('list() should not be called when stat() exists'); },
		locate(meta) {
			calls.locate += 1;
			assert.equal(meta.id, 'session-abc', 'locate 拿到的是 session header');
			return { kind: 'jsonl', path: 'C:\\root\\proj\\session-abc\\session.v5.jsonl.zstd' };
		},
	};
	const ctx = { get(name) { return name === 'sessionPersistence' ? persistence : undefined; } };
	const found = await host.locateSessionDirectory(ctx, 'session-abc');
	assert.equal(found.ok, true);
	assert.equal(found.dir, 'C:\\root\\proj\\session-abc');
	assert.equal(found.sessionsRoot, 'C:\\root');
	assert.equal(found.cwd, 'C:\\work');
	assert.deepEqual(calls, { stat: 1, list: 0, locate: 1 }, '有 stat() 就不该再 list() 整个会话库');

	const missing = await host.locateSessionDirectory(ctx, 'session-missing');
	assert.equal(missing.ok, false);
	assert.equal(missing.code, 'unknown');
}
// 老 persistence 没有 stat：仍回退 list()
{
	const persistence = {
		async list() { return [{ header: { id: 'session-old', cwd: 'C:\\work' } }]; },
		locate() { return { kind: 'jsonl', path: 'C:\\root\\proj\\session-old\\session.v4.jsonl.zstd' }; },
	};
	const ctx = { get(name) { return name === 'sessionPersistence' ? persistence : undefined; } };
	const found = await host.locateSessionDirectory(ctx, 'session-old');
	assert.equal(found.ok, true);
	assert.equal(found.dir, 'C:\\root\\proj\\session-old');
}

// ── listTrashEntries：并发读元数据，排序与错误隔离不变 ─────────────────────
{
	const home = mkdtempSync(join(tmpdir(), 'we3-trash-'));
	try {
		const trash = join(home, 'session-purge', 'trash');
		mkdirSync(trash, { recursive: true });
		const meta = (trashId, id, deletedAt) => ({
			schema: 1, trashId, id, title: null, cwd: null,
			originalDir: 'C:\\sessions\\p\\' + id, sessionsRoot: 'C:\\sessions',
			deletedAt, sizeBytes: 1, wasArchived: false, status: 'trashed',
		});
		const older = meta('t-20261210T130833-268e84', 'session-old', '2026-12-10T13:08:33.000Z');
		const newer = meta('t-20261211T125101-5e6a94', 'session-new', '2026-12-11T12:51:01.000Z');
		writeFileSync(join(trash, older.trashId + '.json'), JSON.stringify(older));
		writeFileSync(join(trash, newer.trashId + '.json'), JSON.stringify(newer));
		writeFileSync(join(trash, 't-20261209T000000-aaaaaa.json'), '{not json');
		writeFileSync(join(trash, '.state.json'), '{}');
		const ctx = { get(name) { return name === 'dshHomePath' ? () => home : undefined; } };
		const logged = [];
		const origError = console.error;
		console.error = (...args) => { logged.push(String(args[0])); };
		let entries;
		try { entries = await host.listTrashEntries(ctx); } finally { console.error = origError; }
		assert.ok(logged.some((line) => line.includes('could not read bin metadata')), '坏元数据要被记录而不是让整次列举失败');
		assert.deepEqual(entries.map((e) => e.id), ['session-new', 'session-old'], '按删除时间倒序；坏元数据与点文件被忽略');
		// trashSummary(ctx, entries) 复用已读列表，结果与现读一遍一样（GET /trash 不再扫两遍）
		const origError2 = console.error;
		let freshSum;
		console.error = () => {};
		try { freshSum = await host.trashSummary(ctx); } finally { console.error = origError2; }
		const reuseSum = await host.trashSummary(ctx, entries);
		assert.deepEqual(reuseSum, freshSum);
		assert.equal(reuseSum.count, 2);
		assert.ok(source.includes('trashSummary(ctx, entries)'), 'GET /trash 要把 entries 传给 trashSummary');
	}
	finally {
		rmSync(home, { recursive: true, force: true });
	}
}

// ── DSH 0.4：Workspace.path 没了，诊断路径改读默认环境的主目录 ─────────────
assert.equal(
	host.workspaceLocation(
		{ environments: { mainDirectory: (id) => (id === 'env-1' ? 'C:\\work' : undefined) } },
		{ defaultEnvironmentId: 'env-1', path: 'C:\\legacy' },
	),
	'C:\\work',
	'0.4 用 environments.mainDirectory(defaultEnvironmentId)',
);
assert.equal(host.workspaceLocation({}, { path: 'C:\\legacy' }), 'C:\\legacy',
	'旧版回退到 workspace.path');
assert.ok(source.includes('workspaceLocation(workspaces, workspace)'),
	'未归组警告要用 0.4/0.3 都能取到目录的辅助函数');

console.log('host.test.mjs: all assertions passed');
