/**
 * Fallback for `tsc`, which does not run language-service plugins.
 * `import * as css` uses the module itself, so the classes are `export =`.
 */
declare module '*.module.scss' {
	const classes: { readonly [key: string]: string };
	export = classes;
}

declare module '*.scss';
