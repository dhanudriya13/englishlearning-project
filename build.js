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

/* ---- inline the bunny mascot PNGs as data URIs (dist stays one file) ---- */
const bunnySrc = path.join(root, 'assets', 'bunny');
if (fs.existsSync(bunnySrc)) {
  let bunnyN = 0, bunnyBytes = 0;
  for (const f of fs.readdirSync(bunnySrc).filter(n => n.endsWith('.png'))) {
    const p = path.join(bunnySrc, f);
    const uri = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    out = out.split('assets/bunny/' + f).join(uri);
    bunnyN++; bunnyBytes += fs.statSync(p).size;
  }
  console.log('Inlined ' + bunnyN + ' bunny mascot images (' + (bunnyBytes / 1024).toFixed(0) + ' KB) as data URIs');
} else {
  console.log('No assets/bunny/ folder found — mascot images left as file references');
}

/* ---- copy other static assets (images referenced by URL, not inlined) ---- */
function copyDir(src, dst) {
  let n = 0;
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src, { withFileTypes: true })) {
    if (f.name === '.DS_Store') continue;
    const s = path.join(src, f.name), d = path.join(dst, f.name);
    if (f.isDirectory()) { n += copyDir(s, d); }
    else { fs.copyFileSync(s, d); n++; }
  }
  return n;
}
const assetsSrc = path.join(root, 'assets');
if (fs.existsSync(assetsSrc)) {
  const n = copyDir(assetsSrc, path.join(root, 'dist', 'assets'));
  console.log('Copied ' + n + ' asset files to dist/assets/');
}

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'index.html'), out);
console.log('Built dist/index.html (' + (Buffer.byteLength(out) / 1024).toFixed(1) + ' KB, single file)');

/* ---- copy the pre-generated voice clips next to index.html (no base64!) ---- */
function copyClips(src, dst) {
  let n = 0, bytes = 0;
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, f.name), d = path.join(dst, f.name);
    if (f.isDirectory()) { const r = copyClips(s, d); n += r[0]; bytes += r[1]; }
    else if (f.name.endsWith('.mp3')) { fs.copyFileSync(s, d); n++; bytes += fs.statSync(s).size; }
  }
  return [n, bytes];
}
const audioSrc = path.join(root, 'audio');
if (fs.existsSync(audioSrc)) {
  const [n, bytes] = copyClips(audioSrc, path.join(root, 'dist', 'audio'));
  console.log('Copied ' + n + ' voice clips (' + (bytes / 1048576).toFixed(2) + ' MB) to dist/audio/');
} else {
  console.log('No audio/ folder found — skipping voice clip copy (run tools/gen-audio.js)');
}
