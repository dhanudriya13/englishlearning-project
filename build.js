#!/usr/bin/env node
/* build.js — zero-dependency bundler.
   Inlines css/ and js/ into a single self-contained dist/index.html
   (the PRD-friendly artifact: works from file:// and any static host, no build tools needed by users).
   Usage: node build.js */
'use strict';
const fs = require('fs');
const path = require('path');

const root = __dirname;
let out = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const missing = [];

out = out.replace(/<link rel="stylesheet" href="(css\/[^"]+)">\n?/g, (m, file) => {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) { missing.push(file); return m; }
  return '<style>\n/* ' + file + ' */\n' + fs.readFileSync(p, 'utf8') + '\n</style>\n';
});

out = out.replace(/<script src="(js\/[^"]+)"><\/script>\n?/g, (m, file) => {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) { missing.push(file); return m; }
  return '<script>\n/* ' + file + ' */\n' + fs.readFileSync(p, 'utf8') + '\n</script>\n';
});

if (missing.length) {
  console.error('Missing files: ' + missing.join(', '));
  process.exit(1);
}

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'index.html'), out);
console.log('Built dist/index.html (' + (Buffer.byteLength(out) / 1024).toFixed(1) + ' KB, single file)');
