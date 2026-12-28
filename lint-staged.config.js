/**
 * @filename: lint-staged.config.js
 * @type {import('lint-staged').Configuration}
 */
const format = 'prettier --write';

export default {
	'*.{ts,tsx}': ['eslint --fix', format, () => 'npm run typecheck'],
	'*.{js,mjs,cjs,json,md,yml,yaml,scss,css,html}': format,
	'.prettierrc': format,
};
