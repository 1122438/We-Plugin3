/**
 * The merged browser bundle: client.js must carry BOTH halves.
 *
 *   - src/bin-client.js   (recycle-bin UI, upstream factory name "session-purge")
 *   - src/batch-client.js (batch layer, factory name "session-purge-batch")
 *
 * Loading it with a capture-only window checks the module contract the DSH
 * browser loader relies on: one `__ModuleLoader__.load({ id, factory })`, a
 * factory returning `{ name, inject, apply }`.
 *
 * Run: node test/merge.test.mjs
 */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');

let definition = null;
const fakeWindow = {
	__ModuleLoader__: {
		load(def) { definition = def; },
	},
};
new Function('window', 'document', source)(fakeWindow, undefined);

assert.ok(definition !== null, 'client.js 没有调用 window.__ModuleLoader__.load');
assert.equal(definition.id, 'dsh-session-recycle-bin');
assert.equal(typeof definition.factory, 'function');

/** Stand-ins for the two modules the bin factory requires at factory time. */
const reactStub = {
	createElement(type, props, ...children) { return { type, props, children }; },
	useState(initial) { return [initial, () => {}]; },
	useEffect() {},
	useRef() { return { current: null }; },
	useMemo(fn) { return fn(); },
	useCallback(fn) { return fn; },
	memo(component, compare) { return component; },
	Fragment: 'Fragment',
};

function fakeRequire(name) {
	if (name === 'react') return reactStub;
	if (name === 'react-dom/client') {
		return {
			createRoot() { return { render() {}, unmount() {} }; },
		};
	}
	if (name === '@deepseek-ai/dsh-client-ui-primitives') throw new Error('optional package absent');
	throw new Error('unexpected require: ' + name);
}

const client = definition.factory(fakeRequire);

assert.equal(client.name, 'session-recycle-bin');
assert.equal(typeof client.apply, 'function');
assert.ok(Array.isArray(client.inject));
assert.ok(client.inject.includes('sessions'), 'inject 要带上两个半边合并后的依赖');
assert.equal(new Set(client.inject).size, client.inject.length, 'inject 不应有重复项');

assert.ok(Array.isArray(client.__parts) && client.__parts.length === 2, '两个工厂都要在');
assert.deepEqual(client.__parts.map((part) => part.name), ['session-purge', 'session-recycle-bin']);

// 合并后的 apply 必须把两个半边的 apply 都跑一遍（用只记录、不落到 DOM 的假 ctx）。
let applied = 0;
for (const part of client.__parts) {
	const original = part.apply;
	part.apply = function (ctx) {
		applied += 1;
		return original.call(this, ctx);
	};
}

const effects = [];
const injected = [];
const fakeCtx = {
	sessions: { list: { getSnapshot: () => ({ ids: [], byId: {} }) } },
	effect(fn, label) { effects.push(label); return () => {}; },
	inject(deps, callback) { injected.push(deps); return () => {}; },
	get() { return undefined; },
};

assert.doesNotThrow(() => client.apply(fakeCtx));
assert.equal(applied, 2, '两个半边的 apply 都被调用了');
assert.ok(effects.length > 0, '合并后的 apply 要注册 effect');
assert.ok(injected.length > 0, '合并后的 apply 要注册 inject');

console.log('merge.test.mjs: all assertions passed');
