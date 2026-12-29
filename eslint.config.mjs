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
	eslintReact.configs['recommended-typescript'],
	prettier,
	{
		rules: {
			'@eslint-react/exhaustive-deps': 'off',
			'@eslint-react/no-unnecessary-use-prefix': 'off',
			'@eslint-react/no-array-index-key': 'off',
			'@eslint-react/no-children-to-array': 'off',
			'@eslint-react/set-state-in-effect': 'off',
			'@eslint-react/use-state': 'off',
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
