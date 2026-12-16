/* QA edge-case checks: keyboard-only completion, retry queue, storage blocked,
   reduced motion, file:// dist bundle, Bahasa labels. Run after qa/smoke.js. */
const { firefox, chromium } = require('playwright');
require('./pick-topic');   /* auto-click the topic picker on goto/reload */
const browserType = process.env.QA_BROWSER === 'chromium' ? chromium : firefox;
const fs = require('fs');
const path = require('path');
const OUT = __dirname + '/shots'; fs.mkdirSync(OUT, { recursive: true });
let failures = [];
const ok = (c,l)=>{ console.log((c?'PASS  ':'FAIL  ')+l); if(!c) failures.push(l); };

(async () => {
  const b = await browserType.launch();

  /* ---- 1. keyboard-only lesson completion ---- */
  let p = await b.newPage({ viewport:{width:1280,height:860} });
  let errs = [];
  p.on('console', m => m.type()==='error' && !/^Failed to load resource/.test(m.text()) && errs.push(m.text()));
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
      const ex = CAL.lesson._debug().current.ex;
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
  p.on('console', m => m.type()==='error' && !/^Failed to load resource/.test(m.text()) && errs.push(m.text()));
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.click('#tabbar .tab:nth-child(2)');   /* Quiz */
  await p.click('.node.current');
  await p.waitForSelector('.opts .opt');
  await p.evaluate(() => {
    const ex = CAL.lesson._debug().current.ex;
    const wrong = ex.options.find(o=>!o.ok).text;
    Array.from(document.querySelectorAll('.opts .opt')).find(x=>x.textContent.includes(wrong)).click();
  });
  await p.click('#plCheck');
  await p.waitForSelector('#plFb:not([hidden])');
  await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + '/40-fb-wrong-360.png' });
  ok(await p.evaluate(() => document.querySelector('.pl-fb').classList.contains('wrong')), 'wrong panel uses the soft orange style');
  ok(await p.evaluate(() => document.querySelector('.pl-fb').textContent.includes('Good try')), 'wrong panel says Good try');
  const nSteps = await p.evaluate(() => CAL.D.LESSONS.ord1.steps.length);
  const afterWrong = await p.evaluate(() => {
    const r = CAL.lesson._debug();
    return { solved: r.solved, pending: r.items.filter(i => !r.done[i.si]).length };
  });
  await p.click('#fbCont');
  const idxAfter = await p.evaluate(() => CAL.lesson._debug().idx);
  ok(afterWrong.solved === 0 && afterWrong.pending === nSteps,
     'wrong answer stays pending for the gentle retry (pending=' + afterWrong.pending + ')');
  ok(idxAfter === 1, 'Continue moves on to the next question (idx=' + idxAfter + ')');
  ok(errs.length === 0, 'no console errors in wrong flow: ' + JSON.stringify(errs));
  await p.close();

  /* ---- 3. localStorage unavailable ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  errs = [];
  p.on('console', m => m.type()==='error' && !/^Failed to load resource/.test(m.text()) && errs.push(m.text()));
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
  ok(await p.evaluate(() => {
    const img = document.querySelector('.bunny img');
    return !!img && img.naturalWidth > 0 && img.src.indexOf('data:image/png') === 0;
  }), 'dist bundle: bunny mascot inlined as data URI and loads');
  await p.close();

  /* ---- 5b. bunny mascot: dev images load, feedback reacts ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  errs = [];
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload();
  await p.click('#tabbar .tab:nth-child(2)');
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('.bunny img'));
    return imgs.length >= 2 && imgs.every(i => i.naturalWidth > 0 && i.src.indexOf('hello.png') !== -1);
  }), 'dev: bunny hello images load on brand + home');
  ok(await p.evaluate(() => {
    const b = document.querySelector('.home-head .bunny'), h = document.querySelector('.home-head');
    if (!b || !h) return false;
    const br = b.getBoundingClientRect(), hr = h.getBoundingClientRect();
    return br.width >= 140 && Math.abs((br.left + br.width/2) - (hr.left + hr.width/2)) < 24;
  }), 'home hero bunny is large and centred');
  await p.click('.node.current');
  await p.waitForSelector('.opts .opt');
  ok(await p.evaluate(() => {
    const pop = document.getElementById('plBunnyPop');
    return !!pop && pop.hidden;
  }), 'bunny pop-up hidden while the question is up');
  await p.evaluate(() => {
    const ex = CAL.lesson._debug().current.ex;
    const wrong = ex.options.find(o=>!o.ok).text;
    Array.from(document.querySelectorAll('.opts .opt')).find(x=>x.textContent.includes(wrong)).click();
  });
  await p.click('#plCheck');
  await p.waitForSelector('#plFb:not([hidden])');
  await p.waitForTimeout(650);   /* let the pop-in animation settle */
  ok(await p.evaluate(() => {
    const wrap = document.querySelector('#plBunnyPop .bunny');
    const img = wrap && wrap.querySelector('img');
    const stage = document.getElementById('plStage').getBoundingClientRect();
    const r = wrap && wrap.getBoundingClientRect();
    return !!img && img.src.indexOf('think.png') !== -1 && img.naturalWidth > 0
        && wrap.offsetWidth >= 260   /* layout width: rect is scaled mid-animation */
        && !document.querySelector('.pl-fb .bunny')   /* not in the bottom panel */
        && Math.abs((r.left + r.width/2) - (stage.left + stage.width/2)) < 30
        && r.top > stage.top && r.bottom < stage.bottom;   /* inside the question area */
  }), 'wrong-answer feedback: big thinking bunny pops up in the question area');
  ok(await p.evaluate(() => {
    const bub = document.querySelector('#plBunnyPop .bunny-encourage');
    const headAnim = getComputedStyle(document.querySelector('.pl-fb.wrong .fb-head')).animationName;
    return !!bub && bub.textContent.indexOf('Good try') !== -1 && headAnim !== 'none';
  }), 'wrong answer: encouraging bubble shows and headline animates');
  ok(await p.evaluate(() => {
    const stageChild = document.querySelector('#plStage > *');
    const bunnyR = document.querySelector('#plBunnyPop .bunny').getBoundingClientRect();
    const popR = document.getElementById('plBunnyPop').getBoundingClientRect();
    const fbR = document.getElementById('plFb').getBoundingClientRect();
    return getComputedStyle(stageChild).visibility === 'hidden'   /* bunny over blank space, no text under her */
        && popR.bottom <= fbR.top + 2;                            /* and clear of the panel text below */
  }), 'bunny pop-up overlaps no text (stage hidden, clear of feedback panel)');
  await p.click('#fbCont');
  /* next question answered correctly -> confetti burst around the bunny */
  await p.waitForSelector('.opts .opt');
  await p.evaluate(() => {
    const ex = CAL.lesson._debug().current.ex;
    const corr = ex.options.find(o=>o.ok).text;
    Array.from(document.querySelectorAll('.opts .opt')).find(x=>x.textContent.includes(corr)).click();
  });
  await p.click('#plCheck');
  await p.waitForSelector('#plFb:not([hidden])');
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => {
    const wrap = document.querySelector('#plBunnyPop .bunny');
    const img = wrap && wrap.querySelector('img');
    const pieces = document.querySelectorAll('.fx-layer .confetti').length;
    return !!img && img.src.indexOf('encourage.png') !== -1
        && pieces > 0
        && !document.querySelector('#plBunnyPop .bunny-encourage');
  }), 'correct answer: confetti burst fires around the encourage bunny');
  await p.screenshot({ path: OUT + '/43-fb-correct-confetti-360.png' });
  await p.click('#fbCont');
  ok(errs.length === 0, 'no page errors in bunny flow: ' + JSON.stringify(errs));
  await p.close();

  /* ---- 5c. Learn cards: every tile/card has its own colour, none white ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  errs = [];
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload();
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => {
    const bgs = Array.from(document.querySelectorAll('.ltile'))
      .map(el => getComputedStyle(el).backgroundColor);
    return bgs.length === 6 && new Set(bgs).size === 6 && bgs.every(c => c !== 'rgb(255, 255, 255)');
  }), 'learn tiles: six distinct non-white colours');
  await p.screenshot({ path: OUT + '/44-learn-tiles-360.png' });
  await p.click('.ltile');
  await p.waitForSelector('.card .word');
  const cardBg1 = await p.evaluate(() => getComputedStyle(document.querySelector('.card')).backgroundColor);
  await p.click('#nextBtn');
  await p.waitForTimeout(250);
  const cardBg2 = await p.evaluate(() => getComputedStyle(document.querySelector('.card')).backgroundColor);
  ok(cardBg1 !== 'rgb(255, 255, 255)' && cardBg2 !== 'rgb(255, 255, 255)' && cardBg1 !== cardBg2,
     'learn cards: consecutive cards coloured and different (' + cardBg1 + ' vs ' + cardBg2 + ')');
  await p.screenshot({ path: OUT + '/45-learn-card-360.png' });
  ok(errs.length === 0, 'no page errors in learn colours flow: ' + JSON.stringify(errs));
  await p.close();

  /* ---- 5d. Say-it-out-loud: a wrong spoken word plays the wrong sound ---- */
  p = await b.newPage({ viewport:{width:360,height:740} });
  errs = [];
  p.on('pageerror', e => errs.push('pageerror: '+String(e)));
  await p.addInitScript(() => {
    window.SpeechRecognition = class {
      start(){
        const self = this;
        setTimeout(() => {
          if (self.onresult) self.onresult({ results: [{ 0:{ transcript:'banana' }, length:1 }] });
          if (self.onend) self.onend();
        }, 10);
      }
      stop(){}
    };
  });
  await p.goto('http://127.0.0.1:8901/index.html');
  await p.evaluate(() => { localStorage.clear(); CAL.ui.unlockAll = true; });
  await p.reload();
  await p.evaluate(() => { CAL.ui.unlockAll = true; CAL.path.render(); });
  await p.click('.node.current');
  await p.waitForSelector('.opts .opt');
  await p.evaluate(() => {
    const run = CAL.lesson._debug();
    const say = run.L.steps.find(s => s.type === 'say');
    run.items = [{ ex: say, si: run.L.steps.indexOf(say) }];
    run.idx = 0; run.done = {}; run.solved = 0;
    CAL.lesson.redraw();
    window.__wrongSfx = 0;
    const ow = CAL.sfx.wrong, ot = CAL.sfx.tryagain;
    window.__trySfx = 0;
    CAL.sfx.wrong = function(){ window.__wrongSfx++; return ow.apply(this, arguments); };
    CAL.sfx.tryagain = function(){ window.__trySfx++; return ot.apply(this, arguments); };
  });
  await p.waitForSelector('#micBtn');
  await p.click('#micBtn');
  await p.waitForTimeout(600);
  ok(await p.evaluate(() => {
    const st = document.getElementById('sayStatus');
    return window.__wrongSfx >= 1 && st && st.textContent.indexOf('banana') !== -1;
  }), 'speaking a wrong word plays the wrong sound effect');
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
