const path = require('path');
const esbuild = require('esbuild');

module.exports = function esbuildDevLoader(source) {
  const callback = this.async();
  const ext = path.extname(this.resourcePath).toLowerCase();
  let loader = 'jsx';

  if (ext === '.ts') {
    loader = 'ts';
  } else if (ext === '.tsx') {
    loader = 'tsx';
  } else if (ext === '.mjs') {
    loader = 'js';
  }

  esbuild
    .transform(source, {
      loader,
      jsx: 'automatic',
      target: 'es2020',
      sourcefile: this.resourcePath,
      sourcemap: false,
    })
    .then(
      (result) => callback(null, result.code),
      (err) => callback(err)
    );
};
