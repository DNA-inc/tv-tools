/**
 * Sass renderer for typescript-plugin-css-modules.
 *
 * Stylesheets `@use` virtual token modules such as `../Typography/sizes`.
 * The app resolves those in sass-theme-importer.ts. This renderer does the
 * same, or the plugin emits an empty class map and `css.className` is missing.
 */
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { fileURLToPath, pathToFileURL } = require('node:url');
const sass = require('sass');
const ts = require('typescript');

const PACKAGE_DIR = __dirname;
const COMPONENTS_DIR = path.join(PACKAGE_DIR, 'src/components');
const TOKENS_PATH = path.join(COMPONENTS_DIR, 'Theme/tokens.ts');
const VIRTUAL_QUERY = 'tv-tools-theme-tokens';
const UNIT_ALIASES = { unitless: '', percent: '%' };

let tokensModule;

const loadTokens = () => {
	if (tokensModule) {
		return tokensModule;
	}
	const source = fs.readFileSync(TOKENS_PATH, 'utf8');
	const { outputText } = ts.transpileModule(source, {
		compilerOptions: {
			module: ts.ModuleKind.CommonJS,
			target: ts.ScriptTarget.ES2022,
		},
		fileName: TOKENS_PATH,
	});
	const loaded = new Module(TOKENS_PATH);
	loaded.filename = TOKENS_PATH;
	loaded.paths = Module._nodeModulePaths(path.dirname(TOKENS_PATH));
	loaded._compile(outputText, TOKENS_PATH);
	tokensModule = loaded.exports;
	return tokensModule;
};

const renderValue = (tokenValue) => {
	const [unit, amount] = Object.entries(tokenValue)[0];
	const cssUnit = unit in UNIT_ALIASES ? UNIT_ALIASES[unit] : unit;
	return `${amount}${cssUnit}`;
};

const renderModule = (entries) =>
	Object.entries(entries)
		.map(
			([cssProperty, cssPropertyValue]) =>
				`$${cssProperty}: ${renderValue(cssPropertyValue)};`,
		)
		.join('\n') + '\n';

const bindingFromResolvedPath = (resolvedPath) => {
	const { scssTokenBindings } = loadTokens();
	const dir = path.dirname(resolvedPath);
	const rawBase = path.basename(resolvedPath, path.extname(resolvedPath));
	const moduleBaseName = rawBase.startsWith('_') ? rawBase.slice(1) : rawBase;
	return (
		scssTokenBindings.find(
			(binding) =>
				path.join(COMPONENTS_DIR, binding.folder) === dir &&
				binding.moduleBaseName === moduleBaseName,
		) ?? null
	);
};

const themeImporter = {
	canonicalize(url, context) {
		const containing = context.containingUrl
			? fileURLToPath(context.containingUrl)
			: '';
		const resolved = path.resolve(
			containing ? path.dirname(containing) : COMPONENTS_DIR,
			url,
		);
		const binding = bindingFromResolvedPath(resolved);
		if (!binding) {
			return null;
		}
		const virtualUrl = pathToFileURL(
			path.join(
				COMPONENTS_DIR,
				binding.folder,
				`_${binding.moduleBaseName}.scss`,
			),
		);
		virtualUrl.search = VIRTUAL_QUERY;
		return virtualUrl;
	},
	load(canonicalUrl) {
		if (canonicalUrl.search !== `?${VIRTUAL_QUERY}`) {
			return null;
		}
		const binding = bindingFromResolvedPath(fileURLToPath(canonicalUrl));
		if (!binding) {
			return null;
		}
		const { tokens } = loadTokens();
		const entries = tokens[binding.tokensKey];
		if (!entries) {
			return null;
		}
		return { contents: renderModule(entries), syntax: 'scss' };
	},
};

module.exports = (css, { fileName }) =>
	sass
		.compileString(css, {
			importers: [themeImporter],
			loadPaths: [path.dirname(fileName)],
			syntax: 'scss',
			url: pathToFileURL(fileName),
		})
		.css.toString();
