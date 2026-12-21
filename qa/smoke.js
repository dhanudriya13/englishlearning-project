/* QA smoke test: boots the app in Playwright Firefox, plays a full lesson,
   checks console errors, overflow, keyboard flow, persistence, calm mode.
   Run:  python3 -m http.server 8901 &   then   node qa/smoke.js */
const { firefox, chromium } = require('playwright');
require('./pick-topic');   /* auto-click the topic picker on goto/reload */
const browserType = process.env.QA_BROWSER === 'chromium' ? chromium : firefox;
const fs = require('fs');

const URL = 'http://127.0.0.1:8901/index.html';
const OUT = __dirname + '/shots'; fs.mkdirSync(OUT, { recursive: true });

let failures = [];
function ok(cond, label){
  console.log((cond ? 'PASS  ' : 'FAIL  ') + label);
  if (!cond) failures.push(label);
}

/* helper: answer the current step correctly using CAL.lesson._debug */
async function answerCurrent(page, { wrong = false } = {}){
  return page.evaluate(({ wrong }) => {
    const run = CAL.lesson._debug();
    if (!run) return 'closed';
    const ex = run.current.ex;
    const q = document.getElementById('plStage');
    const click = el => el && el.click();
    const texts = Array.from(q.querySelectorAll('.opts .opt'));
    if (ex.type === 'story'){ click(document.getElementById('plGo')); return 'story'; }
    if (ex.type === 'activity'){ click(document.getElementById('didBtn')); return 'activity'; }
    if (ex.type === 'say'){
      /* headless browsers have no SpeechRecognition: mic click reveals the
         self-report button, which is exactly the fallback path we want to test */
      click(q.querySelector('#micBtn'));
      click(q.querySelector('#saySelf'));
      return 'say';
    }
    if (ex.type === 'match'){
      const pickAll = () => {
        const l = q.querySelector('.mt:not(.done)[data-side="l"]');
        if (!l) return false;
        const k = l.getAttribute('data-k');
        const r = q.querySelector('.mt[data-side="r"][data-k="'+k+'"]:not(.done)') || q.querySelector('.mt[data-side="r"]:not(.done)');
        if (wrong && r.getAttribute('data-k') === k) return false;
        click(l); click(r);
        return true;
      };
      let guard = 0;
      while (pickAll() && guard++ < 10){}
      return 'match';
    }
    if (ex.type === 'build'){
      const pieces = ex.mode === 'words' ? ex.words : ex.target.split('');
      for (const p of pieces){
        const t = Array.from(q.querySelectorAll('.tiles .tile')).find(x => !x.disabled && x.textContent === p);
        click(t);
      }
      return 'build';
    }
    if (ex.type === 'gap'){
      const want = wrong ? (ex.answer === 'in' ? 'on' : 'in') : ex.answer;
      const b = texts.find(x => x.textContent.includes(want));
      click(b); return 'gap';
    }
    /* choice + listen */
    const corr = ex.options.find(o => o.ok).text;
    const wrongOpt = ex.options.find(o => !o.ok).text;
    const want = wrong ? wrongOpt : corr;
    const b = texts.find(x => x.textContent.includes(want));
    click(b);
    return 'choice';
  }, { wrong });
}

async function checkAndContinue(page){
  await page.click('#plCheck');
  await page.waitForSelector('#plFb:not([hidden])');
  await page.click('#fbCont');
}

async function run(){
  const browser = await browserType.launch();

  /* ============ PHASE 0: topic picker ============ */
  {
    let ctx0 = await browser.newContext({ viewport:{ width:360, height:740 } });
    let page0 = await ctx0.newPage();
    await page0.goto(URL);
    /* the shim clicks the calendar tile on load — that only succeeds if the
       picker really renders first (proof it "shows on load") */
    ok(page0.__pickShimHit >= 1, 'picker shows on load');

    /* put the picker back up to exercise it directly */
    await page0.evaluate(() => CAL.topics.render());
    ok(await page0.evaluate(() => document.body.classList.contains('picking')), 'body.picking set while picking');
    ok(await page0.evaluate(() => getComputedStyle(document.getElementById('tabbar')).display === 'none'), 'tab bar hidden on picker');
    ok(await page0.locator('.ttile').count() === 8, 'eight topic tiles on picker');
    ok(await page0.locator('.ttile.soon').count() === 2, 'two coming-soon tiles');
    ok((await page0.locator('.ttile.soon').count()) >= 0 && await page0.locator('.soon-pill').count() === 2,
       'coming-soon tiles carry a visible pill');
    ok(await page0.locator('.tpick').count() === 6, 'six selectable topics with objective dropdowns');
    ok(await page0.locator('.tpick .tobj[hidden]').count() === 6, 'objective dropdowns start closed');
    ok(await page0.evaluate(() => CAL.D.TOPICS.filter(t => !t.soon).every(t => t.obj && t.obj[0] && t.obj[1])),
       'every topic has an English and Indonesian learning objective');
    await page0.screenshot({ path: OUT + '/00-picker-360.png' });

    await page0.click('.ttile.soon', { force: true });   /* aria-disabled still fires the gentle toast */
    ok(await page0.evaluate(() => document.body.classList.contains('picking')), 'soon tap stays on picker');
    ok(await page0.locator('#toast').count() === 1, 'soon tap shows a gentle toast');

    await page0.click('[data-topic="calendar"].ttile');
    ok(await page0.locator('#tobj-calendar:not([hidden])').count() === 1,
       'tapping a topic opens its learning objective dropdown');
    ok((await page0.locator('#tobj-calendar .objtxt').innerText()).length > 20,
       'My Calendar learning objective text shown');
    ok(await page0.evaluate(() => document.querySelector('[data-topic="calendar"]').getAttribute('aria-expanded') === 'true'),
       'topic tile reports aria-expanded while open');
    await page0.waitForTimeout(250);
    await page0.screenshot({ path: OUT + '/00b-picker-objective-360.png' });
    await page0.click('[data-topic="calendar"].ttile');
    ok(await page0.locator('#tobj-calendar[hidden]').count() === 1,
       'tapping the same topic again closes the dropdown');
    await page0.click('[data-topic="calendar"].ttile');
    await page0.click('[data-start-topic="calendar"]');
    await page0.waitForSelector('.ltile');
    ok(await page0.locator('.ltile').count() === 6, 'My Calendar lands on Learn with 6 tiles');
    ok(await page0.evaluate(() => !document.body.classList.contains('picking')), 'picking removed after choosing');

    await page0.click('#pickChip');
    ok(await page0.evaluate(() => document.body.classList.contains('picking')), 'Topics chip returns to picker');
    ok(await page0.locator('.ttile').count() === 8, 'picker visible after Topics chip');

    const saved = await page0.evaluate(() => {
      try { return JSON.parse(localStorage.getItem('cal_prefs')).topic; } catch(e){ return null; }
    });
    ok(saved === 'calendar', 'saved topic is "calendar" in cal_prefs (' + saved + ')');

    /* Colors topic (from colors.pdf): real topic with 4 learn cards + 1 quiz */
    await page0.click('[data-topic="colors"].ttile');
    ok(await page0.locator('#tobj-colors:not([hidden])').count() === 1
       && (await page0.locator('#tobj-colors .objtxt').innerText()).length > 20,
       'Colors learning objective dropdown shown');
    await page0.click('[data-start-topic="colors"]');
    await page0.waitForSelector('.ltile');
    ok(await page0.locator('.ltile').count() === 1, 'Colors topic lists its learn set');
    await page0.click('.ltile');
    await page0.waitForSelector('.card .word');
    ok(await page0.evaluate(() => document.querySelector('.card .word').textContent) === 'Red',
       'first Colors card is Red');
    ok(await page0.evaluate(() => /of 4/.test(document.getElementById('pageTitle').textContent)),
       'Colors card set has 4 cards');
    await page0.click('#topicsBtn');            /* Home -> Colors learn list */
    await page0.waitForSelector('.ltile');
    await page0.click('#tabbar .tab:nth-child(2)');   /* Quiz */
    await page0.waitForSelector('.node');
    ok(await page0.locator('.node').count() === 1, 'Colors quiz shows its single lesson');

    /* Family / Hobbies / Vegetables (family.pdf, hobbies.pdf, vegetables.pdf):
       each is a real topic with one 4-card learn set and one quiz lesson */
    const newTopics = [
      { id:'family',    first:'Father' },
      { id:'hobbies',   first:'Reading' },
      { id:'vegetables',first:'Carrot'  }
    ];
    for (const t of newTopics) {
      await page0.click('#pickChip');
      await page0.waitForSelector('.ttile');
      await page0.click('[data-topic="'+t.id+'"].ttile');
      ok(await page0.locator('#tobj-'+t.id+':not([hidden])').count() === 1
         && (await page0.locator('#tobj-'+t.id+' .objtxt').innerText()).length > 20,
         t.id + ' learning objective dropdown shown');
      await page0.click('[data-start-topic="'+t.id+'"]');
      await page0.waitForSelector('.ltile');
      ok(await page0.locator('.ltile').count() === 1, t.id + ' topic lists its learn set');
      await page0.click('.ltile');
      await page0.waitForSelector('.card .word');
      ok(await page0.evaluate(() => document.querySelector('.card .word').textContent) === t.first,
         t.id + ' first card is ' + t.first);
      ok(await page0.evaluate(() => /of 4/.test(document.getElementById('pageTitle').textContent)),
         t.id + ' card set has 4 cards');
      await page0.click('#topicsBtn');            /* Home -> that topic's learn list */
      await page0.waitForSelector('.ltile');
      await page0.click('#tabbar .tab:nth-child(2)');   /* Quiz */
      await page0.waitForSelector('.node');
      ok(await page0.locator('.node').count() === 1, t.id + ' quiz shows its single lesson');
    }

    /* Letter Brush: 26 Learn cards A–Z + one brush-tracing activity in order */
    await page0.click('#pickChip');
    await page0.waitForSelector('.ttile');
    await page0.click('[data-topic="letters"].ttile');
    ok(await page0.locator('#tobj-letters:not([hidden])').count() === 1
       && (await page0.locator('#tobj-letters .objtxt').innerText()).length > 20,
       'letters learning objective dropdown shown');
    await page0.click('#btnCalm');                 /* calm mode: Show me is instant */
    await page0.click('[data-start-topic="letters"]');
    await page0.waitForSelector('.ltile');
    ok(await page0.locator('.ltile').count() === 1, 'letters topic lists its learn set');
    await page0.click('.ltile');
    await page0.waitForSelector('.card .word');
    ok(await page0.evaluate(() => document.querySelector('.card .word').textContent) === 'Aa',
       'letters first card is Aa');
    await page0.waitForFunction(() => {
      const img = document.querySelector('.cardpic.realpic img');
      return !!img && img.complete && img.naturalWidth > 0;
    });
    ok(await page0.evaluate(() => {
      const img = document.querySelector('.cardpic.realpic img');
      return !!img && img.getAttribute('src') === 'assets/letters/a-apple.jpg'
        && document.querySelector('.letterphon .ipapill').textContent === '/æ/'
        && document.querySelector('.letterphon .objword').textContent === 'Apple'
        && document.querySelector('.card .sent').textContent === 'A is for Apple.';
    }), 'letters first card shows real apple photo, phonetics and example word');
    ok(await page0.evaluate(() => /of 26/.test(document.getElementById('pageTitle').textContent)),
       'letters card set has 26 cards (A–Z)');
    await page0.click('#nextBtn');
    await page0.waitForTimeout(100);
    ok(await page0.evaluate(() => document.querySelector('.card .word').textContent) === 'Bb',
       'letters second card is Bb');
    await page0.click('#tabbar .tab:nth-child(2)');   /* Quiz */
    await page0.waitForSelector('.node');
    ok(await page0.locator('.node').count() === 1, 'letters quiz shows its single lesson');
    await page0.click('.node.current');
    await page0.waitForSelector('#lbRoot');
    ok((await page0.locator('#lbPrompt').innerText()).includes('Paint A and a'),
       'Letter Brush opens on letter A');
    ok(await page0.locator('#plActivity:disabled').count() === 1,
       'Letter Brush waits for tracing before Next letter');
    /* real brush strokes across the board trace the letter and enable Next */
    const lbBox = await page0.locator('#lbInk').boundingBox();
    for (let row = 0; row < 6; row++){
      const y = lbBox.y + lbBox.height * (0.24 + row * 0.105);
      const xa = lbBox.x + lbBox.width * (row % 2 ? 0.84 : 0.16);
      const xb = lbBox.x + lbBox.width * (row % 2 ? 0.16 : 0.84);
      await page0.mouse.move(xa, y);
      await page0.mouse.down();
      await page0.mouse.move(xb, y, { steps: 12 });
      await page0.mouse.up();
    }
    await page0.waitForTimeout(80);
    ok(await page0.locator('#plActivity:enabled').count() === 1
       && (await page0.locator('#lbStatus').innerText()).includes('Beautiful painting'),
       'painting with the brush completes letter A');
    await page0.click('#plActivity');
    await page0.waitForTimeout(50);
    let ordered = true, allEnabled = true;
    for (let k = 1; k < 26; k++){
      const U = String.fromCharCode(65 + k), L = String.fromCharCode(97 + k);
      const prompt = await page0.locator('#lbPrompt').innerText();
      if (!prompt.includes('Paint ' + U + ' and ' + L)) ordered = false;
      await page0.click('#lbShow');               /* instant in calm mode */
      await page0.waitForTimeout(30);
      if (await page0.locator('#plActivity:disabled').count()) allEnabled = false;
      await page0.click('#plActivity');
      if (k < 25) await page0.waitForTimeout(30);
    }
    ok(ordered, 'Letter Brush walks through B to Z alphabetically');
    ok(allEnabled, 'Show me completes each letter and enables Next letter');
    ok((await page0.locator('#plActivity').innerText()) === 'Finish',
       'last letter turns Next letter into Finish');
    await page0.waitForSelector('#plFb:not([hidden])');
    await page0.click('#fbCont');
    await page0.waitForSelector('.cele');
    ok(await page0.locator('.cele').count() === 1, 'Letter Brush celebration shown');
    await page0.click('#plDone');
    await page0.waitForSelector('.node.done');
    ok(await page0.locator('.node.done').getAttribute('data-lesson') === 'letters1',
       'Letter Brush lesson marked done on the path');
    await ctx0.close();
  }

  /* ============ PHASE 1: 360px touch flow ============ */
  let ctx = await browser.newContext({ viewport:{ width:360, height:740 } });
  let page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + String(e)));

  await page.goto(URL);
  await page.waitForTimeout(600);

  /* --- Learn tab (default) --- */
  ok(await page.locator('#tabbar .tab').count() === 6, 'six tabs in navbar');
  ok(await page.locator('.ltile').count() === 6, 'six learn topics listed');
  await page.click('.ltile');
  await page.waitForSelector('.card .word');
  await page.click('#nextBtn');
  await page.waitForTimeout(150);
  ok(await page.evaluate(() => document.getElementById('pageTitle').textContent.indexOf('2') === 5 ||
                            /2/.test(document.getElementById('pageTitle').textContent)), 'learn card advances to Card 2');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(150);
  ok(await page.evaluate(() => /3/.test(document.getElementById('pageTitle').textContent)), 'ArrowRight flips card');
  await page.click('#topicsBtn');
  await page.waitForSelector('.ltile');

  /* --- Quiz tab (the path) --- */
  await page.click('#tabbar .tab:nth-child(2)');
  await page.waitForTimeout(200);
  ok(await page.locator('.node.current').count() === 6, 'first quiz of each chapter is open (6 START nodes)');
  ok(await page.locator('.node.locked').count() === 5, 'only later-in-chapter quizzes are locked (5)');
  ok(await page.locator('.bubble-start').count() === 6, 'one START bubble per chapter');

  /* locked tap => gentle toast, not an error */
  await page.click('.node.locked');
  ok(await page.locator('#toast').count() === 1, 'locked node shows toast');

  const overflow360 = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  ok(overflow360, 'no horizontal overflow at 360px');
  await page.screenshot({ path: OUT + '/01-home-360.png', fullPage: false });

  /* open the first lesson (let any toast from the locked-tap fade first) */
  await page.locator('#toast').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  await page.click('.node.current');
  await page.waitForSelector('#plStage .opt');
  await page.screenshot({ path: OUT + '/02-lesson-360.png' });

  /* deliberately get the first one wrong -> orange feedback, then keep going */
  await answerCurrent(page, { wrong:true });
  await checkAndContinue(page);
  ok(true, 'wrong answer feedback shown and dismissed');

  /* finish the whole lesson correctly */
  let steps = 0;
  while (steps < 40){
    steps++;
    const ph = await page.evaluate(() => {
      const r = CAL.lesson._debug();
      if (!r) return 'closed';
      return r.phase === 'celeb' ? 'celeb' : 'q';
    });
    if (ph !== 'q') break;
    const kind = await answerCurrent(page);
    if (kind === 'story' || kind === 'activity'){ await page.waitForTimeout(300); continue; }
    if (kind === 'match-none'){ await page.waitForTimeout(300); continue; }
    if (await page.locator('#plCheck:enabled').count()) await page.click('#plCheck');
    await page.waitForSelector('#plFb:not([hidden])');
    await page.click('#fbCont');
  }
  ok(steps < 40, 'lesson completes (steps=' + steps + ')');
  const celeb = await page.locator('.cele').count();
  ok(celeb === 1, 'celebration screen shown');
  const starsOnCeleb = await page.locator('.cele-stars .cs.on').count();
  ok(starsOnCeleb >= 1 && starsOnCeleb <= 3, 'celebration shows 1-3 stars (' + starsOnCeleb + ')');
  await page.screenshot({ path: OUT + '/03-celebrate-360.png' });

  /* continue -> path: node 1 done w/ gold, node 2 current */
  await page.click('#plDone');
  await page.waitForSelector('.node');
  ok(await page.locator('.node.done').count() === 1, 'one done node after lesson');
  const currents = await page.locator('.node.current').evaluateAll(els => els.map(e => e.getAttribute('data-lesson')));
  ok(currents.includes('ord2') && !currents.includes('ord1'), 'next quiz in chapter unlocked (ord2), one START per chapter still: ' + JSON.stringify(currents));
  const topStars = await page.evaluate(() => CAL.state.stars);
  ok(topStars > 0, 'stars persisted in state (' + topStars + ')');
  await page.screenshot({ path: OUT + '/04-path-after-360.png' });

  /* stickers tab */
  await page.click('#tabbar .tab:nth-child(3)');
  ok(await page.locator('.stcard.won').count() === 1, 'one sticker earned');
  await page.screenshot({ path: OUT + '/05-stickers-360.png' });

  /* progress tab: statistics screen reflects the lesson just finished */
  await page.click('#tabbar .tab:nth-child(4)');
  ok((await page.locator('.rocket-panel h2').innerText()).includes('Learning Journey'),
     'rocket progress panel is titled Learning Journey');
  ok(await page.evaluate(() => {
    const trail = document.querySelector('.rj-svg path[pathLength="1000"]');
    const rocket = document.querySelector('.rj-rocket');
    if (!trail || !rocket) return false;
    const total = trail.getTotalLength();
    const offset = parseFloat(trail.getAttribute('stroke-dashoffset'));
    const pt = trail.getPointAtLength(total * (1 - offset / 1000));
    const left = parseFloat(rocket.style.left), top = parseFloat(rocket.style.top);
    return Math.abs(left - pt.x / 7.6) < 0.6 && Math.abs(top - pt.y / 3.2) < 0.6;
  }), 'rocket rides the tip of the glowing trail');
  ok(await page.evaluate(() => {
    const tops = Array.from(document.querySelectorAll('.rj-node')).map(n => n.style.top);
    return tops.length > 1 && tops.every(t => t === tops[0]);
  }), 'rocket lane is horizontal (all checkpoints share one row)');
  ok(await page.locator('.statcard').count() === 8, 'progress tab shows 8 stat cards');
  ok(await page.locator('.wcol').count() === 7, 'week chart has 7 day columns');
  ok(await page.locator('.chaprow').count() >= 1, 'chapter progress rows listed');
  ok(await page.locator('.badge').count() === 9, 'nine milestone badges');
  ok(await page.locator('.badge.won').count() >= 1, 'first-lesson milestone earned');
  ok(await page.evaluate(() => {
    const s = CAL.state;
    return s.stats.plays === 1 && s.stats.answers > 0 && s.streak.cur >= 1
        && (s.activity[CAL.h.today()] || {s:0}).s > 0;
  }), 'lesson tracked: plays, answers, streak and today\u2019s stars');
  await page.screenshot({ path: OUT + '/05b-progress-360.png' });

  /* store tab */
  await page.click('#tabbar .tab:nth-child(5)');
  await page.waitForTimeout(200);
  ok(await page.locator('.shopcard').count() === 15, 'store shows 10 themes (incl. 4 seasonal) + 5 hats');
  /* too expensive right now (11 stars < 15): gentle toast, no modal, no charge */
  const starsBefore = await page.evaluate(() => CAL.state.stars);
  await page.click('[data-buy-theme="sunset"]');
  await page.waitForTimeout(150);
  ok(await page.locator('#toast').count() === 1 && await page.locator('.modal-dim').count() === 0,
     'not-enough-stars is a gentle toast, no purchase');
  ok(await page.evaluate(() => CAL.state.stars) === starsBefore, 'stars untouched by failed buy');
  /* grant stars, buy sunset theme */
  const earnedBeforeBuy = await page.evaluate(() => CAL.state.earned);
  await page.evaluate(() => { CAL.state.stars = 100; CAL.store.render(); });
  await page.click('[data-buy-theme="sunset"]');
  await page.waitForSelector('.modal-dim');
  await page.screenshot({ path: OUT + '/07-buy-confirm-360.png' });
  await page.click('#mcOk');
  await page.waitForTimeout(250);
  ok(await page.evaluate(() => document.body.classList.contains('theme-sunset')), 'sunset theme applied after purchase');
  ok(await page.evaluate(eb => CAL.state.stars === 85 && CAL.state.earned === eb, earnedBeforeBuy),
     'balance debited by price; earned only counts real play');
  /* buy a crown hat */
  await page.click('[data-buy-hat="crown"]');
  await page.waitForSelector('.modal-dim');
  await page.click('#mcOk');
  await page.waitForTimeout(250);
  ok(await page.evaluate(() => CAL.state.shop.hat === 'crown'), 'crown equipped after buy');
  await page.screenshot({ path: OUT + '/08-store-360.png' });
  /* re-equip classic theme for free */
  await page.click('[data-equip-theme="classic"]');
  await page.waitForTimeout(200);
  ok(await page.evaluate(() => !document.body.classList.contains('theme-sunset') && CAL.state.stars === 65),
     'owned items re-equip free; balance unchanged');
  /* theme persists across reload: re-equip sunset, then reload */
  await page.click('[data-equip-theme="sunset"]');
  await page.waitForTimeout(200);

  /* settings tab */
  await page.click('#tabbar .tab:nth-child(6)');
  ok(await page.locator('#setUnlock').count() === 1, 'teacher unlock switch present');
  await page.screenshot({ path: OUT + '/06-settings-360.png' });

  /* persistence across reload */
  const starsNow = await page.evaluate(() => CAL.state.stars);
  await page.reload();
  /* wait for the app (and the shim's auto-pick) to settle before evaluating */
  await page.waitForFunction(() => window.CAL && window.CAL.state && !document.body.classList.contains('picking'));
  const after = await page.evaluate(() => CAL.state.stars);
  ok(after === starsNow, 'stars survive reload (' + after + ')');
  ok(await page.evaluate(() => document.body.classList.contains('theme-sunset')), 'bought theme survives reload');

  /* seasonal themes: four in the store, each with its own ambience */
  await page.click('#tabbar .tab:nth-child(5)');
  await page.waitForTimeout(200);
  ok(await page.locator('[data-buy-theme="spring"],[data-buy-theme="summer"],[data-buy-theme="autumn"],[data-buy-theme="winter"]').count() === 4,
     'store lists spring, summer, autumn and winter themes');
  ok(await page.locator('.shopcard .sbadge').count() === 4, 'seasonal theme cards show their season badge');
  await page.click('[data-buy-theme="autumn"]');
  await page.waitForSelector('.modal-dim');
  await page.click('#mcOk');
  await page.waitForTimeout(250);
  ok(await page.evaluate(() => document.body.classList.contains('theme-autumn') && document.body.classList.contains('has-season')
       && !document.body.classList.contains('theme-sunset') && CAL.state.stars === 35),
     'seasonal theme bought, applied and previous theme class removed');
  ok(await page.evaluate(() => {
    const fx = document.querySelector('.season-fx.season-fx-autumn');
    return !!fx && fx.querySelectorAll('.sf-leaf').length > 0 && fx.querySelectorAll('.sf-maple svg').length > 0;
  }), 'autumn ambience: falling leaves layer built');
  ok(await page.evaluate(() => {
    const top = getComputedStyle(document.getElementById('topbar'), '::after');
    const card = getComputedStyle(document.querySelector('.shopcard'), '::before');
    const body = getComputedStyle(document.body);
    return /svg/.test(getComputedStyle(document.body).getPropertyValue('--season-trim'))
        && /svg/.test(top.backgroundImage) && /svg/.test(card.backgroundImage)
        && /svg/.test(body.getPropertyValue('--season-mark'));
  }), 'autumn component motifs: top bar trim and card watermarks active');
  /* calm mode hides the ambient layer, turning it off brings it back */
  await page.click('#btnCalm');
  await page.waitForTimeout(100);
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.season-fx')).display === 'none'),
     'calm mode hides seasonal ambience');
  await page.click('#btnCalm');
  await page.waitForTimeout(100);
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.season-fx')).display !== 'none'),
     'seasonal ambience returns when calm mode is off');
  await page.click('[data-buy-theme="winter"]');
  await page.waitForSelector('.modal-dim');
  await page.click('#mcOk');
  await page.waitForTimeout(250);
  ok(await page.evaluate(() => {
    const fx = document.querySelector('.season-fx.season-fx-winter');
    return document.body.classList.contains('theme-winter') && CAL.state.stars === 5 && !!fx
        && fx.querySelectorAll('.sf-dot').length === 21 && fx.querySelectorAll('.sf-flake svg').length === 9;
  }), 'winter ambience: snow dots and snowflake layer built');
  await page.screenshot({ path: OUT + '/14-store-winter-360.png' });
  await page.click('[data-equip-theme="sunset"]');
  await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.body.classList.contains('theme-sunset') && !document.body.classList.contains('has-season')
       && !document.querySelector('.season-fx') && CAL.state.stars === 5),
     'switching back to an owned theme is free and clears seasonal ambience');
  await ctx.close();

  /* ============ PHASE 1b: Back / Next arrows inside a lesson ============ */
  {
    const nctx = await browser.newContext({ viewport:{ width:360, height:740 } });
    const np = await nctx.newPage();
    const nerrs = [];
    np.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) nerrs.push(m.text()); });
    np.on('pageerror', e => nerrs.push('pageerror: ' + String(e)));
    await np.goto(URL);
    await np.waitForTimeout(600);
    await np.click('#tabbar .tab:nth-child(2)');
    await np.click('.node.current');
    await np.waitForSelector('#plStage .opt');

    /* arrows present, sized for little fingers, Back off at the start */
    ok(await np.locator('#plPrev').count() === 1 && await np.locator('#plNext').count() === 1,
       'lesson shows Back and Next arrows');
    ok(await np.locator('#plPrev:disabled').count() === 1, 'Back is disabled on the first question');
    ok(await np.evaluate(() => {
      const p = document.getElementById('plPrev').getBoundingClientRect();
      const n = document.getElementById('plNext').getBoundingClientRect();
      return p.width >= 60 && p.height >= 60 && n.width >= 60 && n.height >= 60;
    }), 'both arrows are at least 60x60');
    ok(await np.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
       'no horizontal overflow with the arrows at 360px');
    await np.screenshot({ path: OUT + '/14-nav-360.png' });

    /* answer question 1 correctly, then go Back to it */
    await answerCurrent(np);
    await checkAndContinue(np);
    ok(await np.evaluate(() => CAL.lesson._debug().solved) === 1, 'first question counted as solved');
    await np.click('#plPrev');
    ok(await np.evaluate(() => CAL.lesson._debug().idx) === 0, 'Back returns to the previous question');
    ok(await np.locator('#plCheck:disabled').count() === 1, 'revisited question starts fresh (CHECK disabled)');

    /* practice round, correct: praise but no stars and no progress change */
    const ptsBefore = await np.evaluate(() => CAL.lesson._debug().points);
    await answerCurrent(np);
    await np.click('#plCheck');
    await np.waitForSelector('#plFb:not([hidden])');
    ok(await np.evaluate(() => /\+\s*\d/.test(document.querySelector('.pl-fb').textContent)) === false,
       'practice round shows no +stars line');
    ok(await np.evaluate(() => CAL.lesson._debug().points) === ptsBefore, 'practice round earns no points');
    ok(await np.evaluate(() => CAL.lesson._debug().solved) === 1, 'practice round does not change progress');
    await np.click('#fbCont');
    ok(await np.evaluate(() => CAL.lesson._debug().idx) === 1, 'Continue returns to the pending questions');

    /* practice round, wrong: gentle panel, but nothing counts against the lesson */
    await np.click('#plPrev');
    await answerCurrent(np, { wrong:true });
    await np.click('#plCheck');
    await np.waitForSelector('#plFb:not([hidden])');
    ok(await np.evaluate(() => document.querySelector('.pl-fb').classList.contains('wrong')),
       'practice miss still shows the gentle orange panel');
    ok(await np.evaluate(() => CAL.lesson._debug().misses) === 0, 'practice miss does not count against the lesson');
    ok(await np.evaluate(() => CAL.lesson._debug().points) === ptsBefore, 'practice miss costs no points');
    await np.click('#fbCont');
    ok(await np.evaluate(() => CAL.lesson._debug().idx) === 1, 'back to the pending questions after practice');

    /* Next walks forward, Back walks back */
    await np.click('#plNext');
    ok(await np.evaluate(() => CAL.lesson._debug().idx) === 2, 'Next moves to the following question');
    await np.click('#plPrev');
    ok(await np.evaluate(() => CAL.lesson._debug().idx) === 1, 'Back returns again');

    /* the arrows are real buttons: focus + Enter work */
    await np.evaluate(() => document.getElementById('plNext').focus());
    await np.keyboard.press('Enter');
    ok(await np.evaluate(() => CAL.lesson._debug().idx) === 2, 'Enter on Next steps forward');
    await np.evaluate(() => document.getElementById('plPrev').focus());
    await np.keyboard.press('Enter');
    ok(await np.evaluate(() => CAL.lesson._debug().idx) === 1, 'Enter on Back steps back');

    /* skip to the end; with questions still pending, Next brings them home */
    let g = 0;
    while (g++ < 50 && await np.evaluate(() => {
      const r = CAL.lesson._debug();
      return r && r.phase === 'q' && r.idx < r.items.length - 1;
    })){ await np.click('#plNext'); }
    ok(await np.evaluate(() => { const r = CAL.lesson._debug(); return r.idx === r.items.length - 1; }),
       'Next reaches the last question');
    ok(await np.evaluate(() => !document.getElementById('plNext').disabled),
       'Next offered at the end while a question is still pending');
    await np.click('#plNext');
    ok(await np.evaluate(() => {
      const r = CAL.lesson._debug();
      return r.idx < r.items.length - 1 && !r.done[r.items[r.idx].si];
    }), 'from the end, Next jumps back to a pending question');

    /* the lesson still finishes, unharmed, at full stars */
    let nsteps = 0;
    while (nsteps < 40){
      nsteps++;
      const ph = await np.evaluate(() => {
        const r = CAL.lesson._debug();
        if (!r) return 'closed';
        return r.phase === 'celeb' ? 'celeb' : 'q';
      });
      if (ph !== 'q') break;
      const kind = await answerCurrent(np);
      if (kind === 'story' || kind === 'activity' || kind === 'match-none'){ await np.waitForTimeout(300); continue; }
      if (await np.locator('#plCheck:enabled').count()) await np.click('#plCheck');
      await np.waitForSelector('#plFb:not([hidden])');
      await np.click('#fbCont');
    }
    ok(nsteps < 40, 'lesson completes after free navigation (steps=' + nsteps + ')');
    ok(await np.locator('.cele').count() === 1, 'celebration shown after navigating');
    ok(await np.locator('.cele-stars .cs.on').count() === 3,
       'practice rounds cost nothing: still a 3-star finish');
    ok(await np.locator('#plPrev, #plNext').count() === 0, 'no arrows on the celebration screen');
    await np.screenshot({ path: OUT + '/15-nav-celebrate-360.png' });
    ok(nerrs.length === 0, 'no console errors in navigation flow: ' + JSON.stringify(nerrs));
    await nctx.close();
  }

  /* ============ PHASE 2: 1280px + keyboard-only ============ */
  ctx = await browser.newContext({ viewport:{ width:1280, height:860 } });
  page = await ctx.newPage();
  const errors2 = [];
  page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors2.push(m.text()); });
  page.on('pageerror', e => errors2.push('pageerror: ' + String(e)));
  await page.goto(URL);
  await page.waitForTimeout(500);

  ok(await page.locator('#sidebar .tab').count() === 6, 'sidebar nav at 1280px');
  await page.click('#sidebar .tab:nth-child(2)');   /* Quiz */
  await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + '/10-home-1280.png' });
  const overflow1280 = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  ok(overflow1280, 'no horizontal overflow at 1280px');

  /* keyboard: focus the current node and Enter */
  await page.evaluate(() => document.querySelector('.node.current').focus());
  await page.keyboard.press('Enter');
  await page.waitForSelector('#plStage');
  /* number keys select options, Enter checks/continues (pick the right one:
     option cards are shuffled, so "1" is not always the correct answer) */
  await page.evaluate(() => document.activeElement.blur());
  const key = await page.evaluate(() => {
    const ex = CAL.lesson._debug().current.ex;
    const corr = ex.options.find(o => o.ok).text;
    return Array.from(document.querySelectorAll('.opts .opt'))
      .findIndex(b => b.textContent.includes(corr)) + 1;
  });
  await page.keyboard.press(String(key));
  await page.waitForTimeout(120);
  const enabled = await page.evaluate(() => !document.getElementById('plCheck').disabled);
  ok(enabled, 'number key selects an option and enables CHECK');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#plFb:not([hidden])');
  await page.screenshot({ path: OUT + '/11-feedback-1280.png' });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  ok(await page.evaluate(() => CAL.lesson._debug().solved) >= 1, 'Enter advanced the lesson');
  await page.keyboard.press('Escape');
  ok(await page.locator('.modal-dim').count() === 1, 'Escape opens the leave dialog');
  await page.screenshot({ path: OUT + '/12-leave-1280.png' });
  await page.keyboard.press('Enter');      /* keep learning */
  await page.waitForTimeout(150);
  ok(await page.locator('#player').isVisible(), 'still in lesson after Keep learning');
  /* Home button in the lesson returns to the Quiz path (not the picker) */
  await page.click('#plHome');
  await page.waitForSelector('.node');
  ok(await page.locator('.node').count() >= 1 && !(await page.locator('#player').isVisible()),
     'lesson Home button returns to the Quiz path');
  ok(await page.evaluate(() => !document.body.classList.contains('picking')), 'lesson Home does not open the picker');
  await ctx.close();

  /* ============ PHASE 3: calm mode ============ */
  ctx = await browser.newContext({ viewport:{ width:360, height:740 } });
  page = await ctx.newPage();
  const errors3 = [];
  page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors3.push(m.text()); });
  page.on('pageerror', e => errors3.push('pageerror: ' + String(e)));
  await page.goto(URL);
  await page.click('#tabbar .tab:nth-child(2)');   /* Quiz */
  await page.click('#btnCalm');
  await page.click('.node.current');
  await page.waitForSelector('#plStage .opt');
  await answerCurrent(page);
  await checkAndContinue(page);
  /* finish quickly: click through remaining steps */
  for (let i=0;i<30;i++){
    const ph = await page.evaluate(() => { const r = CAL.lesson._debug(); return r ? r.phase : 'closed'; });
    if (ph !== 'q') break;
    const kind = await answerCurrent(page);
    if (kind === 'story' || kind === 'activity' || kind === 'match-none'){ await page.waitForTimeout(300); continue; }
    if (await page.locator('#plCheck:enabled').count()) await page.click('#plCheck');
    await page.waitForSelector('#plFb:not([hidden])', { timeout: 6000 });
    await page.click('#fbCont');
  }
  const fxCount = await page.evaluate(() => document.querySelectorAll('.fx-layer').length);
  ok(fxCount === 0, 'calm mode: no confetti layers');
  const anims = await page.evaluate(() => getComputedStyle(document.querySelector('.cele-stars .cs.on svg')).animationName);
  ok(anims === 'none', 'calm mode: star animations disabled');
  await page.screenshot({ path: OUT + '/13-celebrate-calm.png' });
  await ctx.close();

  const allErrors = errors.concat(errors2, errors3);
  ok(allErrors.length === 0, 'no console errors (found: ' + JSON.stringify(allErrors.slice(0,6)) + ')');

  await browser.close();
  console.log(failures.length ? '\nFAILURES: ' + failures.length : '\nALL GREEN');
  process.exit(failures.length ? 1 : 0);
}
run().catch(e => { console.error('SMOKE CRASH', e); process.exit(2); });
