/* QA edge-case checks: keyboard-only completion, retry queue, storage blocked,
   reduced motion, file:// dist bundle, Bahasa labels. Run after qa/smoke.js. */
const { firefox } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = __dirname + '/shots'; fs.mkdirSync(OUT, { recursive: true });
let failures = [];
const ok = (c,l)=>{ console.log((c?'PASS  ':'FAIL  ')+l); if(!c) failures.push(l); };

(async () => {
  const b = await firefox.launch();

  /* ---- 1. keyboard-only lesson completion ---- */
  let p = await b.newPage({ viewport:{width:1280,height:860} });
  let errs = [];
  p.on('console', m => m.type()==='error' && errs.push(m.text()));
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload();
  await p.evaluate(() => { CAL.ui.unlockAll = true; CAL.lesson.open('tap'); });
  await p.waitForSelector('.opt.cal');
  for (let i=0;i<12;i++){
    const ph = await p.evaluate(() => { const r=CAL.lesson._debug(); return r ? r.phase : 'closed'; });
    if (ph !== 'q') break;
    const want = await p.evaluate(() => {
      const ex = CAL.lesson._debug().queue[0].ex;
      const corr = ex.options.find(o=>o.ok).text;
      const els = Array.from(document.querySelectorAll('.opts .opt'));
      return els.findIndex(e => e.textContent.includes(corr)) + 1;
    });
    await p.evaluate(() => document.getElementById('plStage').focus());
    await p.keyboard.press(String(want));
    await p.keyboard.press('Enter');                    /* CHECK */
    await p.waitForSelector('#plFb:not([hidden])');
    await p.keyboard.press('Enter');                    /* CONTINUE */
  }
  ok(await p.evaluate(() => { const r=CAL.lesson._debug(); return r && r.phase==='celeb'; }), 'keyboard-only lesson completion');
  await p.keyboard.press('Enter');                      /* finish celebration -> path */
  ok(await p.evaluate(() => !CAL.lesson.isOpen()), 'Enter on celebration returns to path');
  await p.close();

  /* ---- 2. wrong-answer orange panel + retry-at-end ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  errs = [];
  p.on('console', m => m.type()==='error' && errs.push(m.text()));
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.click('#tabbar .tab:nth-child(2)');   /* Quiz */
  await p.click('.node.current');
  await p.waitForSelector('.opts .opt');
  await p.evaluate(() => {
    const ex = CAL.lesson._debug().queue[0].ex;
    const wrong = ex.options.find(o=>!o.ok).text;
    Array.from(document.querySelectorAll('.opts .opt')).find(x=>x.textContent.includes(wrong)).click();
  });
  await p.click('#plCheck');
  await p.waitForSelector('#plFb:not([hidden])');
  await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + '/40-fb-wrong-360.png' });
  ok(await p.evaluate(() => document.querySelector('.pl-fb').classList.contains('wrong')), 'wrong panel uses the soft orange style');
  ok(await p.evaluate(() => document.querySelector('.pl-fb').textContent.includes('Good try')), 'wrong panel says Good try');
  const qlenBefore = await p.evaluate(() => CAL.lesson._debug().queue.length);
  const nSteps = await p.evaluate(() => CAL.D.LESSONS.ord1.steps.length);
  await p.click('#fbCont');
  ok(qlenBefore === nSteps + 1, 'wrong exercise was re-queued at the end (queue=' + qlenBefore + ')');
  ok(errs.length === 0, 'no console errors in wrong flow: ' + JSON.stringify(errs));
  await p.close();

  /* ---- 3. localStorage unavailable ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  errs = [];
  p.on('console', m => m.type()==='error' && errs.push(m.text()));
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get(){ throw new Error('blocked'); } });
  });
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.waitForTimeout(500);
  await p.click('#tabbar .tab:nth-child(2)').catch(()=>{});
  ok(await p.locator('.node.current').count() >= 1, 'boot works with localStorage blocked');
  await p.click('.node.current');
  await p.waitForSelector('.opts .opt');
  ok(await p.locator('#plCheck').count() === 1, 'lesson opens with localStorage blocked');
  ok(errs.length === 0, 'no console errors without storage: ' + JSON.stringify(errs));
  await p.close();

  /* ---- 4. prefers-reduced-motion ---- */
  p = await b.newPage({ viewport:{width:360,height:740}, reducedMotion: 'reduce' });
  errs = [];
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => { CAL.ui.unlockAll=true; CAL.path.render(); });
  await p.click('.node.current');
  await p.waitForSelector('.opts .opt');
  const hop = await p.evaluate(() => getComputedStyle(document.querySelector('.node.current')).animationName);
  ok(hop === 'none', 'reduced motion: node hop disabled');
  await p.close();

  /* ---- 5. dist bundle from file:// ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  errs = [];
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.waitForTimeout(500);
  await p.click('#tabbar .tab:nth-child(2)');
  ok(await p.locator('.node').count() === 11, 'dist/index.html works from file://');
  ok(errs.length === 0, 'no page errors in dist bundle: ' + JSON.stringify(errs));
  await p.close();

  /* ---- 6. Bahasa lesson player + fixed labels ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload();
  await p.click('#btnLang');
  await p.click('#tabbar .tab:nth-child(2)');   /* Quiz, in Bahasa */
  await p.waitForTimeout(250);
  await p.screenshot({ path: OUT + '/41-path-bahasa.png' });
  await p.click('.node.current');
  await p.waitForSelector('.opts .opt');
  await p.waitForTimeout(250);
  await p.screenshot({ path: OUT + '/42-lesson-bahasa.png' });
  const label = await p.evaluate(() => CAL.h.lessonName('tap'));
  ok(label === 'Ketuk Tanggal', 'bahasa lesson label clean: ' + label);
  await p.close();

  await b.close();
  console.log(failures.length ? '\nFAILURES: '+failures.length : '\nALL GREEN');
  process.exit(failures.length ? 1 : 0);
})();
