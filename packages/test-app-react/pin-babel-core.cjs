const Module = require('module');
const path = require('path');

// Jest hoists @babel/core 7. babel-loader lives next to that copy, so its
// require('@babel/core') would miss this package's Babel 8.
const babelCore = require.resolve('@babel/core', { paths: [__dirname] });

const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
	if (
		request === '@babel/core' &&
		parent?.filename?.includes(`${path.sep}babel-loader${path.sep}`)
	) {
		return babelCore;
	}
	return resolveFilename.call(this, request, parent, isMain, options);
};
