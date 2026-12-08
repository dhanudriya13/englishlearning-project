#!/usr/bin/env node
/* tools/build-manifest.js — build the speech manifest for pre-generated
   ElevenLabs MP3s, plus the runtime lookup map js/02b-voicemap.js.

   Collects EVERY string the app can ever speak (see js/0x-*.js h.speak /
   h.speakQueue call sites) straight from the content data in js/01-content.js,
   including the dynamic combinations:
     - birthday sentence  : 12 months × the days of that month
     - celebration lines  : per UI language (English + Bahasa kind "id")
   Re-run this whenever lessons change, then:  node tools/gen-audio.js

   id = first 10 hex chars of sha1(text + voiceId + kind + settings), so any
   change of text, voice or voice settings produces a new file name and old
   files are simply never requested again.
   Usage: node tools/build-manifest.js [--quiet] */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const quiet = process.argv.includes('--quiet');
const log = (...a) => { if (!quiet) console.log(...a); };

const cfg = JSON.parse(fs.readFileSync(path.join(root, 'tools/tts.config.json'), 'utf8'));

/* ---- load the content module the way the browser does (no DOM needed) ---- */
const sandbox = { window: {}, console: { log(){}, warn(){}, error(){} } };
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'js/01-content.js'), 'utf8'), sandbox,
                { filename: 'js/01-content.js' });
const D = sandbox.window.CAL.D;

/* ---- collection with kind priority (a text keeps its first, liveliest kind) */
const KIND_PRIORITY = ['praise', 'tryagain', 'id', 'word', 'instruction', 'sentence'];
const byText = new Map();
function add(text, kind){
  text = String(text == null ? '' : text).trim();
  if (!text) return;
  if (/^\d+$/.test(text)) return;                       /* bare digits are never spoken */
  if (!cfg.kinds[kind]) throw new Error('unknown kind: ' + kind);
  const prev = byText.get(text);
  if (prev && KIND_PRIORITY.indexOf(prev.kind) <= KIND_PRIORITY.indexOf(kind)) return;
  byText.set(text, { kind });
}

/* word vs sentence: long or punctuated strings get the sentence bucket */
function classifyWord(t){
  return (String(t).split(/\s+/).length >= 3 || /[.!?]/.test(t)) ? 'sentence' : 'word';
}
const DAYS_ID = new Set(D.DAYS_ID);
function wordKind(t){ return DAYS_ID.has(t) ? 'id' : classifyWord(t); }
function tf(t, v){ let s = t; for (const k in v) s = s.split('{' + k + '}').join(v[k]); return s; }

/* ================= 1. every lesson step ================= */
for (const id of Object.keys(D.LESSONS)){
  for (const step of D.LESSONS[id].steps){
    if (step.say) add(step.say, step.type === 'story' ? 'sentence' : 'instruction');

    (step.options || []).forEach(o => {
      const spoken = o.say || o.text;                   /* mkChoice: correct.say || text */
      if (spoken) add(spoken, wordKind(spoken));
    });
    if (step.target) add(step.target, wordKind(step.target));

    (step.pairs || []).forEach(p => {                   /* match: both sides + answer line */
      add(p.l, wordKind(p.l)); add(p.r, wordKind(p.r));
    });
    if (step.pairs && step.pairs.length){
      add(step.pairs.map(p => p.l + ', ' + p.r).join('. '), 'sentence');  /* ctl.answerSay */
    }
    if (step.type === 'gap' && step.sentence){          /* fbHear reads the filled sentence */
      add(step.sentence.replace('___', step.answer), 'sentence');
    }
    if (step.type === 'build' && step.mode === 'words'){
      add(step.words.join(' '), 'sentence');
    }
  }
}

/* ================= 2. learn-mode cards ================= */
for (const t of D.CARD_TOPICS){
  for (const c of t.cards) add(c.say, 'sentence');
}

/* ================= 3. My Birthday activity (all combinations) ================= */
add('My birthday. When is your birthday?', 'instruction');
for (let m = 0; m < 12; m++){
  for (let d = 1; d <= D.MONTH_LEN[m]; d++){
    add('My birthday is in ' + D.MONTHS[m] + '. It is on the ' + D.ORD[d] + ' of ' + D.MONTHS[m] + '.', 'sentence');
  }
}

/* ================= 4. praise / try-again variety ================= */
D.PRAISE.forEach(p => add(p, 'praise'));
D.RETRY.forEach(p => add(p, 'tryagain'));

/* ================= 5. celebration + notMatch lines, both UI languages ======
   Mirrors 06-lesson.js celebrate() and 07-exercises.js shellSay():
   spoken as a queue of three sentences: header, star msg, sticker msg.   */
for (let li = 0; li < 2; li++){
  const spokenKind = li === 1 ? 'id' : 'sentence';
  add(D.T.youDidIt[li] + ' ' + D.T.lessonDone[li], li === 1 ? 'id' : 'praise');
  ['oneStarMsg','twoStarMsg','threeStarMsg'].forEach(k => add(D.T[k][li], li === 1 ? 'id' : 'praise'));
  add(D.T.hadSticker[li], li === 1 ? 'id' : 'praise');
  for (const a of [1, 2]) add(tf(D.T.playForGold[li], { a }), li === 1 ? 'id' : 'tryagain');
  add(D.T.notMatch[li], li === 1 ? 'id' : 'tryagain');
  for (const lessonId of D.ORDER){
    const nm = D.LESSONS[lessonId].nm[li] || D.LESSONS[lessonId].nm[0];
    add(tf(D.T.gotSticker[li], { n: nm }), spokenKind);
    add(tf(D.T.goldenNew[li],  { n: nm }), spokenKind);
  }
}

/* ================= 6. settings preview line ================= */
add('Today is the first of June! Great job!', 'sentence');

/* ================= emit manifest + runtime map ================= */
function settingsKey(kind){
  const s = cfg.kinds[kind];
  return ['stability','similarity_boost','style','speed'].map(k => k + '=' + s[k]).join(';');
}
const entries = [...byText.entries()].map(([text, e]) => ({
  id: crypto.createHash('sha1')
      .update(text + '|' + cfg.voiceId + '|' + e.kind + '|' + settingsKey(e.kind))
      .digest('hex').slice(0, 10),
  text, kind: e.kind
})).sort((a, b) =>
  (KIND_PRIORITY.indexOf(a.kind) - KIND_PRIORITY.indexOf(b.kind)) ||
  a.text.localeCompare(b.text));

fs.mkdirSync(path.join(root, 'audio'), { recursive: true });
fs.mkdirSync(path.join(root, 'audio/id'), { recursive: true });
fs.writeFileSync(path.join(root, 'audio/manifest.json'), JSON.stringify(entries, null, 1) + '\n');

const map = {};
for (const e of entries) map[e.text] = { id: e.id, kind: e.kind };
fs.writeFileSync(path.join(root, 'js/02b-voicemap.js'),
  '/* 02b-voicemap.js — GENERATED by tools/build-manifest.js — DO NOT EDIT.\n' +
  '   Exact text -> pre-recorded clip lookup for h.speak(). Regenerate with:\n' +
  '   node tools/build-manifest.js && node tools/gen-audio.js */\n' +
  'window.CAL = window.CAL || {};\n' +
  'CAL.VOICE = ' + JSON.stringify(map) + ';\n');

/* ================= stats ================= */
const stats = {};
let chars = 0;
for (const e of entries){ stats[e.kind] = (stats[e.kind] || 0) + 1; chars += e.text.length; }
log('Manifest: ' + entries.length + ' lines, ' + chars + ' characters total');
for (const k of KIND_PRIORITY) if (stats[k]) log('  ' + k.padEnd(12) + stats[k]);
log('Wrote audio/manifest.json and js/02b-voicemap.js');
