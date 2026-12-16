/* qa/pick-topic.js — the app now boots into a topic picker, but the existing
   QA scripts still assume it boots straight into Learn. This shim wraps
   browser launch() so that every page's goto()/reload() clicks the
   "My Calendar" tile (`[data-topic="calendar"].ttile`) whenever the picker is
   visible, letting those scripts run unchanged.

   Public Playwright API only. Load it on top of qa/smoke.js, qa/verify.js and
   qa/voice.js — it monkey-patches the shared `playwright` module, so the
   `firefox` / `chromium` they destructure afterwards is already wrapped. */
const pw = require('playwright');

/* wait until the app has booted (window.CAL.state exists) before we look for
   the picker, so a reload is never observed mid-load by the caller */
async function waitReady(page){
  try { await page.waitForFunction(() => !!(window.CAL && window.CAL.state), null, { timeout: 10000 }); }
  catch (e) { /* page may be intentionally broken (e.g. storage-blocked test) — carry on */ }
}

async function pickTopic(page){
  await waitReady(page);
  try {
    if (!(await page.locator('body.picking').count())) return;
    const tile = page.locator('[data-topic="calendar"].ttile');
    if (!(await tile.count())) return;
    await tile.click();                                   /* opens the objective dropdown */
    const start = page.locator('[data-start-topic="calendar"]');
    if (await start.count()) await start.click();
    page.__pickShimHit = (page.__pickShimHit || 0) + 1;   /* node-side counter for checks */
    await waitReady(page);                                /* app settled on Learn after the pick */
  } catch (e) { /* never break a QA flow just because the picker was odd */ }
}

function wrapPage(page){
  const goto = page.goto.bind(page);
  const reload = page.reload.bind(page);
  page.goto = async function(...args){ const res = await goto(...args); await pickTopic(page); return res; };
  page.reload = async function(...args){ const res = await reload(...args); await pickTopic(page); return res; };
  return page;
}

function wrapContext(ctx){
  const newPage = ctx.newPage.bind(ctx);
  ctx.newPage = async function(...args){ return wrapPage(await newPage(...args)); };
  return ctx;
}

function wrapBrowser(browser){
  const newPage = browser.newPage.bind(browser);
  const newContext = browser.newContext.bind(browser);
  browser.newPage = async function(...args){ return wrapPage(await newPage(...args)); };
  browser.newContext = async function(...args){ return wrapContext(await newContext(...args)); };
  return browser;
}

function wrapType(type){
  if (!type || type.__pickTopicWrapped) return type;
  type.__pickTopicWrapped = true;
  const launch = type.launch.bind(type);
  type.launch = async function(...args){ return wrapBrowser(await launch(...args)); };
  return type;
}

['chromium', 'firefox', 'webkit'].forEach(function(k){ if (pw[k]) wrapType(pw[k]); });

module.exports = { pickTopic };