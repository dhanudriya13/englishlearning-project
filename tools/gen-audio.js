#!/usr/bin/env node
/* tools/gen-audio.js — turn audio/manifest.json into MP3s via ElevenLabs.

   Reads tools/tts.config.json (voice, model, per-kind voice settings) and the
   API key from the environment: ELEVENLABS_API_KEY, falling back to the
   (git-ignored) .env file next to index.html. The key is never printed.

   Already-existing audio/<id>.mp3 files are skipped, so re-runs after a
   manifest change only generate the new or changed lines.

   Usage:
     node tools/gen-audio.js --dry-run          # line count + characters, no API call
     node tools/gen-audio.js --limit 5          # generate 5 samples to listen to
     node tools/gen-audio.js                    # generate everything (kind "id" -> audio/id/)
     node tools/gen-audio.js --only praise      # only one kind, --force to overwrite
     node tools/gen-audio.js --only praise,tryagain --force
     node tools/gen-audio.js --jobs 3           # parallel workers (default 2)

   HTTP 429/5xx retry with exponential backoff; 401/quota/voice-access stops
   immediately with a clear message. */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'tools/tts.config.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'audio/manifest.json'), 'utf8'));

function arg(name){
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : null;
}
const DRY   = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const ONLY  = arg('--only');
const IDS   = arg('--ids');
const NOT   = arg('--not');
const LIMIT = parseInt(arg('--limit') || '0', 10);
const JOBS  = Math.max(1, parseInt(arg('--jobs') || '2', 10));

/* ---- API key: env first, then .env. Never printed, ever. ---- */
function readKey(){
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  try {
    const raw = fs.readFileSync(path.join(root, '.env'), 'utf8');
    const m = raw.match(/^ELEVENLABS_API_KEY\s*=\s*(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  } catch (e) { /* no .env */ }
  return null;
}

function fileFor(e){
  return (e.kind === 'id' ? cfg.idDir : cfg.dir) + '/' + e.id + '.mp3';
}
function kindOk(e){
  return !ONLY || ONLY.split(',').map(s => s.trim()).indexOf(e.kind) > -1;
}
const idSet = IDS ? new Set(IDS.split(',').map(s => s.trim())) : null;

let todo = manifest.filter(e => !idSet || idSet.has(e.id))
  .filter(e => !NOT || e.text.indexOf(NOT) === -1)
  .filter(kindOk).filter(e =>
  FORCE || !fs.existsSync(path.join(root, fileFor(e))));

if (DRY){
  const chars = todo.reduce((n, e) => n + e.text.length, 0);
  const per = {};
  todo.forEach(e => per[e.kind] = (per[e.kind] || 0) + 1);
  console.log('DRY RUN — no API calls made.');
  console.log('Manifest lines total : ' + manifest.length);
  console.log('Lines to generate    : ' + todo.length + (FORCE ? ' (--force: all of them)' : ' (already-generated ones skipped)'));
  console.log('Total characters     : ' + chars);
  Object.keys(per).sort().forEach(k => console.log('  ' + k.padEnd(12) + String(per[k]).padStart(4) + ' lines'));
  console.log('Output               : ' + cfg.dir + '/*.mp3  (+ ' + cfg.idDir + '/*.mp3 for kind "id")');
  console.log('Voice                : ' + cfg.voiceName + ' (' + cfg.voiceId + ') · model ' + cfg.modelId + ' · ' + cfg.outputFormat);
  process.exit(0);
}

const key = readKey();
if (!key){
  console.error('No ELEVENLABS_API_KEY found. Put it in the environment or in .env (git-ignored).');
  process.exit(1);
}
const mask = s => String(s).split(key).join('***');
const sleep = ms => new Promise(res => setTimeout(res, ms));
const state = { gen: 0, skip: 0, fail: 0, fatal: null, done: 0, total: todo.length };

async function one(e){
  const url = cfg.endpoint + '/' + cfg.voiceId + '?output_format=' + cfg.outputFormat;
  const backoffs = [1500, 4000, 9000, 18000];
  for (let attempt = 0; attempt <= backoffs.length; attempt++){
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'xi-api-key': key, 'content-type': 'application/json' },
        body: JSON.stringify({ text: e.text, model_id: cfg.modelId, voice_settings: cfg.kinds[e.kind] }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(90000) : undefined
      });
    } catch (err){
      if (attempt < backoffs.length){ await sleep(backoffs[attempt]); continue; }
      throw err;
    }
    if (res.status === 401 || res.status === 403){
      state.fatal = 'API key rejected (' + res.status + '). Check ELEVENLABS_API_KEY in .env.';
      return false;
    }
    if (res.status === 404){
      state.fatal = 'Voice ' + cfg.voiceId + ' not found or not accessible with this key.';
      return false;
    }
    if (res.status === 422 || res.status === 400){
      const body = mask((await res.text()).slice(0, 300));
      if (/quota|characters|subscription/i.test(body)){
        state.fatal = 'ElevenLabs quota exhausted or characters limit hit. Detail: ' + body;
      } else {
        state.fatal = 'Request rejected (HTTP ' + res.status + '): ' + body;
      }
      return false;
    }
    if (res.status === 429 || res.status === 409 || res.status >= 500){
      /* 409 = another request is still running on this plan (concurrency 1) */
      if (attempt < backoffs.length){ await sleep(backoffs[attempt] + Math.floor(Math.random() * 700)); continue; }
      console.error('  giving up on "' + e.text.slice(0, 40) + '" after ' + res.status);
      return false;
    }
    if (res.status === 402){
      state.fatal = 'ElevenLabs payment/quota error (402): ' + mask((await res.text()).slice(0, 300));
      return false;
    }
    if (!res.ok){ console.error('  HTTP ' + res.status + ' for ' + e.id); return false; }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 200) return false;                       /* not real audio */
    const out = path.join(root, fileFor(e));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, buf);
    return true;
  }
  return false;
}

(async () => {
  if (LIMIT > 0 && state.total > LIMIT){
    todo = todo.slice(0, LIMIT);
    state.total = todo.length;
  }
  console.log('Generating ' + state.total + ' clip(s) with voice ' + cfg.voiceId + ' (' + cfg.modelId + ')…');

  async function worker(){
    while (todo.length && !state.fatal){
      const e = todo.shift();
      state.done++;
      const label = '[' + state.done + '/' + state.total + '] ' + e.kind + ' · ' + e.id;
      try {
        const okRun = await one(e);
        if (okRun){ state.gen++; console.log(label + '  ok  "' + e.text.slice(0, 44) + '"'); }
        else if (state.fatal) console.error('\nSTOP: ' + state.fatal);
        else state.fail++;
      } catch (err){
        state.fail++;
        console.error(label + '  ERROR  ' + mask(err && err.message || err));
      }
      await sleep(250);                                        /* be gentle on rate limits */
    }
  }
  await Promise.all(Array.from({ length: Math.min(JOBS, state.total) }, worker));

  console.log('\nDone: ' + state.gen + ' generated, ' + state.fail + ' failed'
    + (state.fatal ? ', stopped early: ' + state.fatal : ''));
  if (state.fatal) console.log('Fix the problem and re-run — existing files are skipped.');
  process.exit(state.fatal || state.fail ? 1 : 0);
})();
