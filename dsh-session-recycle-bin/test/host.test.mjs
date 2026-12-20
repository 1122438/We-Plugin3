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
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const host = await import('../index.js');
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');

// ── 身份 ──────────────────────────────────────────────────────────────────
assert.equal(host.name, 'session-recycle-bin');
assert.equal(host.version, manifest.version, 'version 要读本包的 package.json（路径从 lib/ 下挪到根目录后曾漏改）');
assert.equal(manifest.version, '1.0.0');
assert.equal(typeof host.apply, 'function');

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

console.log('host.test.mjs: all assertions passed');
