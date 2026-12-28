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
	testEnvironment: 'jsdom',
	transform: {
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
	},
};
