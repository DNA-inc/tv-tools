const transform = {
	'^.+\\.[tj]sx?$': [
		'@swc/jest',
		{
			sourceMaps: 'inline',
			module: {
				type: 'commonjs',
			},
			jsc: {
				target: 'es2022',
				parser: {
					syntax: 'typescript',
					tsx: true,
				},
				transform: {
					useDefineForClassFields: true,
					react: {
						runtime: 'automatic',
					},
				},
			},
		},
	],
};

/**
 * Core specs that still drive the HTML5 adapters stay on jsdom.
 * Everything else under packages/tv-tools/src runs on Node.
 */
const html5AdapterSpecs = [
	'<rootDir>/packages/tv-tools/src/input/Input.spec.ts',
	'<rootDir>/packages/tv-tools/src/virtual-keyboard/VirtualKeyboard.spec.ts',
];

export default {
	collectCoverageFrom: [
		'packages/tv-tools/src/**/*.ts',
		'packages/tv-tools-react/src/**/*.{ts,tsx}',
		'!**/*.mock.*',
		'!**/mocks.*',
		'!**/lib.ts',
		'!**/index.ts',
		'!**/index.*.ts',
		'!**/types.ts',
	],
	projects: [
		{
			displayName: 'core',
			testEnvironment: 'node',
			testMatch: ['<rootDir>/packages/tv-tools/src/**/*.spec.ts'],
			testPathIgnorePatterns: [
				'/node_modules/',
				'<rootDir>/packages/tv-tools/src/html5/',
				...html5AdapterSpecs,
			],
			transform,
		},
		{
			displayName: 'html5',
			testEnvironment: 'jsdom',
			testMatch: [
				'<rootDir>/packages/tv-tools/src/html5/**/*.spec.ts',
				'<rootDir>/packages/tv-tools-react/**/*.spec.ts',
				'<rootDir>/packages/tv-tools-react/**/*.spec.tsx',
				'<rootDir>/packages/test-app-react/**/*.spec.ts',
				'<rootDir>/packages/test-app-react/**/*.spec.tsx',
				...html5AdapterSpecs,
			],
			transform,
		},
	],
};
