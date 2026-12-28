import eslintReact from '@eslint-react/eslint-plugin';
import pluginJs from '@eslint/js';
import prettier from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** @type {import('eslint').Linter.Config[]} */
export default [
	{ files: ['**/*.{js,mjs,cjs,ts,jsx,tsx}'], ignores: ['**/jest.config.js'] },
	{ languageOptions: { globals: globals.browser } },
	pluginJs.configs.recommended,
	...tseslint.configs.recommended,
	prettier,
	{
		plugins: {
			'@eslint-react': eslintReact,
		},
		languageOptions: {
			parserOptions: {
				ecmaFeatures: {
					jsx: true,
				},
			},
		},
		settings: eslintReact.configs.x.settings,
		rules: {
			// Equivalents of eslint-plugin-react recommended + jsx-runtime.
			// The new recommended preset also enables hooks, naming, and React 19
			// migration rules this repo was not linting.
			'@eslint-react/dom-no-dangerously-set-innerhtml-with-children':
				'error',
			'@eslint-react/dom-no-find-dom-node': 'error',
			'@eslint-react/dom-no-hydrate': 'error',
			'@eslint-react/dom-no-render': 'error',
			'@eslint-react/dom-no-render-return-value': 'error',
			'@eslint-react/dom-no-unknown-property': 'error',
			'@eslint-react/dom-no-unsafe-target-blank': 'error',
			'@eslint-react/jsx-no-children-prop': 'error',
			'@eslint-react/jsx-no-comment-textnodes': 'error',
			'@eslint-react/no-component-will-mount': 'error',
			'@eslint-react/no-component-will-receive-props': 'error',
			'@eslint-react/no-component-will-update': 'error',
			'@eslint-react/no-direct-mutation-state': 'error',
			'@eslint-react/no-duplicate-key': 'error',
			'@eslint-react/no-missing-component-display-name': 'error',
			'@eslint-react/no-missing-key': 'error',
			'@typescript-eslint/explicit-member-accessibility': 'error',
			'@typescript-eslint/consistent-type-imports': [
				'error',
				{ prefer: 'type-imports', fixStyle: 'separate-type-imports' },
			],
			'@typescript-eslint/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_',
					destructuredArrayIgnorePattern: '^_',
					varsIgnorePattern: '^_',
				},
			],
		},
	},
];
