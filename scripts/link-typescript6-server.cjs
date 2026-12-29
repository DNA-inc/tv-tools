/**
 * The package named "typescript" is @typescript/typescript6. It reexports the
 * TypeScript 6 API and does not ship tsserver.js or the lib.*.d.ts files.
 * Editors look for node_modules/typescript/lib/tsserver.js and load the
 * standard library from that same directory. Without these links, Array,
 * Math, Map, and Record are reported as undefined.
 *
 * The real server and the lib files live in @typescript/old. Link anything
 * that the shim does not already provide. Do not replace typescript.js:
 * require("typescript") must keep using the shim.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const fromDir = path.join(root, 'node_modules/@typescript/old/lib');
const toDir = path.join(root, 'node_modules/typescript/lib');

if (!fs.existsSync(fromDir) || !fs.existsSync(toDir)) {
	console.error(
		'link-typescript6-server: expected node_modules/typescript/lib and node_modules/@typescript/old/lib',
	);
	process.exit(1);
}

let linked = 0;
for (const name of fs.readdirSync(fromDir)) {
	const target = path.join(toDir, name);
	if (
		fs.existsSync(target) ||
		fs.lstatSync(target, { throwIfNoEntry: false })
	) {
		continue;
	}
	fs.symlinkSync(path.relative(toDir, path.join(fromDir, name)), target);
	linked += 1;
}

if (linked > 0) {
	console.log(
		`link-typescript6-server: linked ${linked} TypeScript 6 server files`,
	);
}
