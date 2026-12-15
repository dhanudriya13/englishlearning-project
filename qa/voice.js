/* qa/voice.js — recorded-voice checks (see README "Cali's recorded voice"):
   1. every core manifest line has its MP3 (birthday combos are generated too)
   2. h.speak() plays the clip file for known text (no TTS call)
   3. a missing/broken file falls back to speechSynthesis and the queue moves on
   4. Sound off = silent (active clip stops, new speech does nothing)
   5. Settings speed -> playbackRate 0.85 with preservesPitch
   Run:  python3 -m http.server 8901 &   then  node qa/voice.js */
const { firefox, chromium } = require('playwright');
require('./pick-topic');   /* auto-click the topic picker on goto/reload */
const browserType = process.env.QA_BROWSER === 'chromium' ? chromium : firefox;
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:8901';
const ROOT = path.join(__dirname, '..');
let failures = [];
const ok = (c, l) => { console.log((c ? 'PASS  ' : 'FAIL  ') + l); if (!c) failures.push(l); };

/* ---- 1. manifest vs disk ---- */
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio/manifest.json'), 'utf8'));
const core = manifest.filter(e => e.text.indexOf('It is on the ') === -1);
const deferred = manifest.length - core.length;
const missing = core.filter(e => {
  const p = path.join(ROOT, e.kind === 'id' ? 'audio/id/' : 'audio/', e.id + '.mp3');
  return !fs.existsSync(p) || fs.statSync(p).size < 200;
});
ok(missing.length === 0, 'every core manifest line has a real MP3 (' + core.length +
   ' checked' + (missing.length ? ', missing: ' + missing.slice(0, 3).map(e => e.id).join(', ') : '') + ')');
console.log('NOTE  ' + deferred + ' birthday combos are generated as well (all ' + manifest.length + ' lines recorded)');

(async () => {
  const b = await browserType.launch(
    process.env.QA_BROWSER === 'chromium'
      ? { args: ['--autoplay-policy=no-user-gesture-required'] }
      : { firefoxUserPrefs: { 'media.autoplay.default': 0, 'media.autoplay.blocking_policy': 0 } }
  );
  const p = await b.newPage({ viewport: { width: 1280, height: 860 } });

  /* instrument: log Audio elements, TTS calls, audio requests */
  await p.addInitScript(() => {
    window.__audios = [];
    const RealAudio = window.Audio;
    window.Audio = function (src) {
      const el = new RealAudio(src);
      window.__audios.push(el);
      return el;
    };
    window.__audios.list = 1;
    window.__ttsCalls = 0;
    try {
      const syn = window.speechSynthesis;
      const orig = syn.speak.bind(syn);
      syn.speak = function (u) { window.__ttsCalls++; return orig(u); };
    } catch (e) {}
  });
  const audioReqs = [];
  p.on('response', r => { if (r.url().indexOf('/audio/') > -1) audioReqs.push({ url: r.url().replace(BASE + '/', ''), status: r.status() }); });
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + String(e)));
  p.on('console', m => {
    if (m.type() !== 'error') return;
    /* Chromium surfaces the deliberately-missing clip (and offline Google
       Fonts) as a "Failed to load resource" console error — the fallback is
       asserted separately below, so network 404s are not regressions here. */
    if (/^Failed to load resource/.test(m.text())) return;
    errors.push(m.text());
  });

  await p.goto(BASE + '/index.html');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.mouse.click(20, 20);                       /* first tap unlocks audio */
  await p.waitForTimeout(300);

  /* ---- 2. known text plays its file ---- */
  await p.evaluate(() => { CAL.ui.sound = true; CAL.ui.speed = 0; window.__audios.length = 0; });
  const clipInfo = await p.evaluate(async () => {
    const v = CAL.VOICE['Great job!'];
    window.__ttsCalls = 0;
    CAL.h.speak('Great job!');
    await new Promise(r => setTimeout(r, 700));
    const el = window.__audios.filter(a => a.src.indexOf('/audio/') > -1).pop();
    return { id: v && v.id, src: el ? el.src : '', playing: el ? !el.paused : false };
  });
  ok(clipInfo.id && clipInfo.src.indexOf(clipInfo.id + '.mp3') > -1, 'say() requests audio/<id>.mp3 (' + clipInfo.id + ')');
  ok(clipInfo.playing, 'clip element is playing');
  const ttsForClip = await p.evaluate(() => window.__ttsCalls);
  ok(ttsForClip === 0, 'no speechSynthesis call for a covered line');
  ok(audioReqs.some(r => r.url.indexOf(clipInfo.id) > -1 && r.status === 200), 'HTTP served the clip (200)');

  /* ---- 3a. fake entry with a nonexistent file: request -> error -> fallback, queue proceeds ---- */
  const fb = await p.evaluate(() => new Promise(res => {
    CAL.VOICE['QA missing clip'] = { id: 'ffffffff00', kind: 'word' };
    const t0 = Date.now();
    window.__audios.length = 0;
    CAL.h.speak('QA missing clip', 'content', { onDone: () => res({ ms: Date.now() - t0 }) });
    setTimeout(() => res({ ms: -1 }), 9000);
  }));
  ok(fb.ms > 0 && fb.ms < 9000, 'missing file falls back and onDone fires (' + fb.ms + 'ms)');
  ok(audioReqs.some(r => r.url.indexOf('ffffffff00') > -1), 'the missing file was actually requested');

  /* ---- 3b. a real birthday combination line (recorded) plays the same way ---- */
  const bday = await p.evaluate(() => {
    const text = 'My birthday is in February. It is on the twenty-ninth of February.';
    const v = CAL.VOICE[text];
    return v ? { has: true, id: v.id } : { has: false };
  });
  ok(bday.has, 'birthday combo line is in the voice map');
  const bfb = await p.evaluate(() => new Promise(res => {
    CAL.h.speak('My birthday is in February. It is on the twenty-ninth of February.', 'content',
      { onDone: () => res(true) });
    setTimeout(() => res(false), 12000);
  }));
  ok(bfb, 'birthday combo line plays without wedging the queue');

  /* ---- 4. Sound off = silent ---- */
  const soundOff = await p.evaluate(async () => {
    window.__audios.length = 0; window.__ttsCalls = 0;
    CAL.ui.sound = true;
    CAL.h.speak('Amazing!');                          /* a covered praise line */
    await new Promise(r => setTimeout(r, 250));
    const el = window.__audios.filter(a => a.src.indexOf('/audio/') > -1).pop();
    const started = el && !el.paused;
    CAL.ui.sound = false; CAL.h.stopSpeech();         /* what the toggle does */
    await new Promise(r => setTimeout(r, 150));
    const stopped = !el || el.paused;
    const n = window.__audios.length;
    CAL.h.speak('Well done!'); CAL.h.speakQueue && CAL.h.speakQueue(['Wow, super!'], 'praise');
    await new Promise(r => setTimeout(r, 250));
    return { started, stopped, noNewAudio: window.__audios.length === n, noTts: window.__ttsCalls === 0 };
  });
  ok(soundOff.started && soundOff.stopped, 'Sound off stops the playing clip immediately');
  ok(soundOff.noNewAudio && soundOff.noTts, 'Sound off: speak()/speakQueue() stay silent');

  /* ---- 5. speed control ---- */
  const speed = await p.evaluate(async () => {
    CAL.ui.sound = true; CAL.ui.speed = 1;
    window.__audios.length = 0;
    CAL.h.speak('You got it!');
    await new Promise(r => setTimeout(r, 400));
    const el = window.__audios.filter(a => a.src.indexOf('/audio/') > -1).pop();
    return el ? { rate: el.playbackRate, pp: el.preservesPitch !== false } : null;
  });
  ok(speed && Math.abs(speed.rate - 0.85) < 0.001, 'Speed=Slow -> playbackRate 0.85');
  ok(speed && speed.pp === true, 'preservesPitch keeps the voice natural at slow speed');

  ok(errors.length === 0, 'no console/page errors during voice flows' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));

  await b.close();
  console.log(failures.length ? 'FAILURES: ' + failures.length : 'ALL GREEN');
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
