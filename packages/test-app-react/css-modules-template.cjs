/**
 * Types a CSS module for `import * as css`.
 * The plugin's default template puts classes on the default export, so
 * `css.className` and `css['class-name']` are missing from the namespace.
 */
const isIdentifier = (name) => /^[A-Za-z_$][\w$]*$/.test(name);

module.exports = (_dts, { classes }) => {
	const fields = Object.keys(classes).map((name) => {
		const key = isIdentifier(name) ? name : JSON.stringify(name);
		return `\t${key}: string;`;
	});
	return `declare const css: {\n${fields.join('\n')}\n\t[key: string]: string;\n};\nexport = css;\n`;
};
