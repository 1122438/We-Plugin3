/**
 * Build the single browser bundle from the two source halves:
 *
 *   src/bin-client.js    — the recycle-bin UI (forked from dsh-session-purge 0.5.11, MIT)
 *   src/batch-client.js  — the batch-selection layer (勾选 / 拖选 / 分组全选)
 *
 * Both sources are ordinary `window.__ModuleLoader__.load({ id, factory })`
 * browser bundles. A DSH package exposes ONE `./client` entry, so we evaluate
 * each source against a capture-only loader to get its factory function, then
 * emit one bundle whose factory calls both and whose apply() runs both.
 *
 * No transitive build tooling: this script uses only node: builtins.
 *
 *   node scripts/build-client.mjs          # writes client.js
 *   node scripts/build-client.mjs --check  # exits 1 if client.js is stale
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const PARTS = ['src/bin-client.js', 'src/batch-client.js'];
const OUT = 'client.js';

function captureFactory(rel) {
	const path = join(root, rel);
	const source = readFileSync(path, 'utf8');
	let captured = null;
	const fakeWindow = {
		__ModuleLoader__: {
			load(def) { captured = def; },
		},
	};
	// The source is our own repo file. Evaluating it is the same thing the
	// browser module loader does; nothing runs the factory itself here.
	new Function('window', source)(fakeWindow);
	if (captured === null || typeof captured !== 'object' || typeof captured.factory !== 'function') {
		throw new Error(rel + ': no window.__ModuleLoader__.load({ factory }) definition found');
	}
	return { id: captured.id, factoryText: captured.factory.toString() };
}

const parts = PARTS.map(captureFactory);

const lines = [];
lines.push('/*');
lines.push(' * dsh-session-recycle-bin — browser bundle.');
lines.push(' *');
lines.push(' * GENERATED FILE. Edit src/*.js and run `npm run build:client`.');
lines.push(' *   src/bin-client.js    recycle-bin UI, forked from dsh-session-purge 0.5.11');
lines.push(' *                        (MIT, Copyright (c) 2026 Verdana Mu)');
lines.push(' *   src/batch-client.js  batch-selection layer');
lines.push(' */');
lines.push('window.__ModuleLoader__.load({');
lines.push('\tid: ' + JSON.stringify('dsh-session-recycle-bin') + ',');
lines.push('\tfactory: (require) => {');
lines.push('\t\tvar __parts = [');

for (const part of parts) {
	lines.push('\t\t\t(' + part.factoryText + ')(require),');
}

lines.push('\t\t];');
lines.push('\t\tvar __inject = [];');
lines.push('\t\tfor (var __i = 0; __i < __parts.length; __i++) {');
lines.push('\t\t\tvar __deps = __parts[__i].inject;');
lines.push('\t\t\tif (!Array.isArray(__deps)) continue;');
lines.push('\t\t\tfor (var __j = 0; __j < __deps.length; __j++) {');
lines.push('\t\t\t\tif (__inject.indexOf(__deps[__j]) === -1) __inject.push(__deps[__j]);');
lines.push('\t\t\t}');
lines.push('\t\t}');
lines.push('\t\tfunction apply(ctx) {');
lines.push('\t\t\tfor (var __k = 0; __k < __parts.length; __k++) __parts[__k].apply(ctx);');
lines.push('\t\t}');
lines.push('\t\treturn { name: ' + JSON.stringify('session-recycle-bin') + ', inject: __inject, apply: apply, __parts: __parts };');
lines.push('\t},');
lines.push('});');
lines.push('');

const built = lines.join('\n');

if (process.argv.includes('--check')) {
	const current = existsSync(join(root, OUT)) ? readFileSync(join(root, OUT), 'utf8') : '';
	if (current !== built) {
		console.error('client.js is STALE — run `npm run build:client`');
		process.exit(1);
	}
	console.log('client.js is up to date');
} else {
	writeFileSync(join(root, OUT), built);
	console.log('wrote ' + OUT + ' (' + built.length + ' bytes) from ' + parts.length + ' factories');
}
