/* 10-letterbrush.js — Letter Brush activity (inside the lesson player).
   A little painting easel: the child paints the alphabet in order, A to Z,
   with a brush using a finger (touchscreen), mouse or stylus. The dotted
   letters are a gentle guide, never a strict test — any painting effort is
   praised, "Show me" paints a model, and "Clear" starts the letter again. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h;
var lb = CAL.letterbrush = {};

/* logical painting-board coordinates (the canvas scales to fit its frame) */
var W = 360, H = 280;
var GRID = 4;                 /* coverage-mask cell size, in logical units */
var GW = W / GRID, GH = H / GRID;
var BRUSH_R = 15;             /* brush radius, in logical units */
var GOAL = 0.30;              /* share of the dotted letter that finishes it */
var PAINT_GOAL = 150;         /* free painting path length that also finishes */
var TX = W / 2, TY = 148;     /* letter centre on the board */
var FONT_STACK = "'Fredoka', 'Andika', sans-serif";

var PAINTS = [
  {c:'#4c8df6', nm:['Blue','Biru']},
  {c:'#ff8f5e', nm:['Orange','Oranye']},
  {c:'#3cb878', nm:['Green','Hijau']},
  {c:'#9775fa', nm:['Purple','Ungu']},
  {c:'#e64980', nm:['Pink','Merah muda']},
  {c:'#c78b00', nm:['Gold','Emas']}
];
var SPLASHES = [
  {x:26,y:24,r:7,c:'#f783ac'},  {x:37,y:35,r:3,c:'#f783ac'},
  {x:334,y:26,r:6,c:'#ffd43b'}, {x:325,y:39,r:3,c:'#ff9f43'},
  {x:331,y:252,r:7,c:'#69db7c'},{x:319,y:243,r:3,c:'#69db7c'},
  {x:29,y:249,r:6,c:'#74c0fc'}, {x:41,y:240,r:3,c:'#74c0fc'}
];

function fitFont(ctx, text){
  var fs = 200;
  ctx.font = '700 ' + fs + 'px ' + FONT_STACK;
  var w = ctx.measureText(text).width;
  var maxW = W - 44;
  if (w > maxW){
    fs = Math.max(90, Math.floor(fs * maxW / w));
    ctx.font = '700 ' + fs + 'px ' + FONT_STACK;
  }
  return ctx.font;
}

function paintLetter(ctx, text, font, color){
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, TX, TY);
  ctx.restore();
}

lb.mount = function(stage, ctx){
  var letters = D.LETTERS;
  var idx = 0;
  var pair = letters[0].u + letters[0].l;
  var finished = false;

  stage.innerHTML =
      '<section class="lb" id="lbRoot" aria-labelledby="lbTitle">'
    +   '<div class="lb-head">'
    +     CAL.mascot('encourage', 20, '')
    +     '<div class="lb-headtx"><h2 class="lb-title" id="lbTitle">'+CAL.ico('letterbrush',24,true)+' '+h.esc(h.t('lbTitle'))+'</h2>'
    +     '<p class="lb-sub">'+h.esc(h.t('lbNote'))+'</p></div>'
    +   '</div>'
    +   '<div class="lb-strip" id="lbStrip" aria-hidden="true"></div>'
    +   '<p class="lb-prompt" id="lbPrompt"></p>'
    +   '<p class="pl-sub lb-word" id="lbWord"></p>'
    +   '<div class="lb-easel">'
    +     '<div class="lb-board" id="lbBoard">'
    +       '<canvas id="lbGuide" aria-hidden="true"></canvas>'
    +       '<canvas id="lbInk" role="img"></canvas>'
    +     '</div>'
    +   '</div>'
    +   '<div class="lb-palette" id="lbPalette" role="group" aria-label="'+h.esc(h.t('lbPaintColors'))+'"></div>'
    +   '<p class="lb-status" id="lbStatus" role="status" aria-live="polite"></p>'
    +   '<div class="lb-tools">'
    +     '<button class="btn secondary" id="lbHear" type="button">'+CAL.ico('speaker',18,true)+' '+h.esc(h.t('hear'))+'</button>'
    +     '<button class="btn" id="lbShow" type="button">'+CAL.ico('brush',18,true)+' '+h.esc(h.t('lbShow'))+'</button>'
    +     '<button class="btn" id="lbClear" type="button">'+CAL.ico('retry',18,true)+' '+h.esc(h.t('lbClear'))+'</button>'
    +   '</div>'
    + '</section>';

  var root = h.$('lbRoot');
  var strip = h.$('lbStrip'), promptEl = h.$('lbPrompt'), wordEl = h.$('lbWord');
  var board = h.$('lbBoard'), guide = h.$('lbGuide'), ink = h.$('lbInk');
  var palette = h.$('lbPalette');
  var statusEl = h.$('lbStatus');
  var hearBtn = h.$('lbHear'), showBtn = h.$('lbShow'), clearBtn = h.$('lbClear');
  var plStage = h.$('plStage'); if (plStage) plStage.scrollTop = 0;

  function contextFor(cv){
    var dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    var c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return c;
  }
  var g = contextFor(guide);
  var i = contextFor(ink);

  /* ---- coverage mask: which cells of the board belong to the letter ---- */
  var mask = null, covered = null, guideCount = 0, covCount = 0;
  var currentFont = '';

  function buildMask(){
    var off = document.createElement('canvas');
    off.width = GW; off.height = GH;
    var m = off.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.scale(GW / W, GH / H);
    m.font = currentFont;
    m.textAlign = 'center'; m.textBaseline = 'middle';
    m.fillStyle = '#000';
    m.fillText(pair, TX, TY);
    var data;
    try { data = m.getImageData(0, 0, GW, GH).data; }
    catch(e){ mask = null; covered = null; guideCount = 0; covCount = 0; return; }
    mask = new Uint8Array(GW * GH);
    covered = new Uint8Array(GW * GH);
    guideCount = 0; covCount = 0;
    for (var k = 0; k < GW * GH; k++){
      if (data[k * 4 + 3] > 40){ mask[k] = 1; guideCount++; }
    }
  }

  function drawGuide(){
    g.clearRect(0, 0, W, H);

    /* friendly paint dabs in the corners */
    g.save();
    SPLASHES.forEach(function(s){
      g.globalAlpha = .55;
      g.fillStyle = s.c;
      g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
    });
    g.restore();

    /* soft handwriting guide lines */
    g.save();
    g.strokeStyle = 'rgba(76,141,246,.17)';
    g.lineWidth = 2;
    g.setLineDash([7, 9]);
    [50, 140, 224].forEach(function(y){
      g.beginPath(); g.moveTo(16, y); g.lineTo(W - 16, y); g.stroke();
    });
    g.restore();

    /* the letters to paint: pale fill with a dotted outline */
    currentFont = fitFont(g, pair);
    g.save();
    g.font = currentFont;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#e6f0fc';
    g.fillText(pair, TX, TY);
    g.lineWidth = 3.5;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = '#8197ad';
    g.setLineDash([2, 8]);
    g.strokeText(pair, TX, TY);
    g.restore();

    buildMask();
    covCount = 0;
  }

  /* ---- paint + brush state ---- */
  var colorIdx = 0, color = PAINTS[0].c;
  var drawing = false, lastPt = null, hasInk = false, completed = false;
  var paintLen = 0;
  var demoRunning = false, demoToken = 0, demoTimer = null;

  function paintName(p){ return p.nm[CAL.ui.lang] || p.nm[0]; }
  palette.innerHTML = PAINTS.map(function(p, pi){
    return '<button class="lb-paint" type="button" data-paint="'+pi+'" aria-pressed="'+(pi === colorIdx)+'"'
      + ' aria-label="'+h.esc(h.tf('lbColorAria', { c:paintName(p) }))+'" title="'+h.esc(paintName(p))+'"'
      + ' style="--pc:'+p.c+'"></button>';
  }).join('');
  palette.querySelectorAll('[data-paint]').forEach(function(b){
    b.addEventListener('click', function(){
      colorIdx = parseInt(b.getAttribute('data-paint'), 10) || 0;
      color = PAINTS[colorIdx].c;
      palette.querySelectorAll('.lb-paint').forEach(function(x, xi){
        x.setAttribute('aria-pressed', String(xi === colorIdx));
      });
      CAL.sfx.select();
    });
  });

  function stopDemo(){
    demoToken++;
    demoRunning = false;
    if (demoTimer !== null){
      if (window.cancelAnimationFrame) window.cancelAnimationFrame(demoTimer);
      else clearTimeout(demoTimer);
      demoTimer = null;
    }
  }

  function clearInkOnly(){
    i.clearRect(0, 0, W, H);
    if (covered && covered.fill) covered.fill(0);
    covCount = 0; paintLen = 0;
    hasInk = false; drawing = false; lastPt = null;
  }

  function setStartStatus(){
    statusEl.classList.remove('ok');
    statusEl.textContent = h.tf('lbStatusStart', { a: letters[idx].u });
  }

  function markDisc(x, y){
    if (!mask) return;
    var r = Math.ceil(BRUSH_R / GRID);
    var gx = Math.round(x / GRID), gy = Math.round(y / GRID);
    for (var yy = gy - r; yy <= gy + r; yy++){
      if (yy < 0 || yy >= GH) continue;
      for (var xx = gx - r; xx <= gx + r; xx++){
        if (xx < 0 || xx >= GW) continue;
        var dx = xx - gx, dy = yy - gy;
        if (dx * dx + dy * dy > r * r) continue;
        var k = yy * GW + xx;
        if (mask[k] && !covered[k]){ covered[k] = 1; covCount++; }
      }
    }
  }
  function markSegment(x0, y0, x1, y1){
    var dx = x1 - x0, dy = y1 - y0;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var steps = Math.max(1, Math.ceil(dist / (GRID * 0.6)));
    for (var s = 1; s <= steps; s++) markDisc(x0 + dx * s / steps, y0 + dy * s / steps);
  }
  function markAllCovered(){
    if (!mask || !covered) return;
    for (var k = 0; k < mask.length; k++) covered[k] = mask[k];
    covCount = guideCount;
  }

  function drawDot(x, y){
    i.save();
    i.fillStyle = color;
    i.beginPath(); i.arc(x, y, BRUSH_R, 0, Math.PI * 2); i.fill();
    /* a few tiny paint dabs around the first touch: a painted feel */
    var dabs = [[BRUSH_R + 8, -6, 3.2], [-BRUSH_R - 5, 8, 2.4], [BRUSH_R + 4, BRUSH_R + 6, 2]];
    dabs.forEach(function(d){
      i.beginPath(); i.arc(x + d[0], y + d[1], d[2], 0, Math.PI * 2); i.fill();
    });
    i.restore();
  }
  function drawStroke(a, b){
    i.save();
    i.strokeStyle = color;
    i.lineWidth = BRUSH_R * 2;
    i.lineCap = 'round'; i.lineJoin = 'round';
    i.beginPath();
    i.moveTo(a.x, a.y); i.lineTo(b.x, b.y);
    i.stroke();
    i.restore();
  }
  function boardPoint(e){
    var r = ink.getBoundingClientRect();
    var x = (e.clientX - r.left) / (r.width || 1) * W;
    var y = (e.clientY - r.top) / (r.height || 1) * H;
    return { x: Math.max(0, Math.min(W, x)), y: Math.max(0, Math.min(H, y)) };
  }

  function nextLabel(){
    return idx === letters.length - 1 ? h.t('lbFinish') : h.t('lbNextLetter');
  }
  /* the lesson player puts the primary button in its footer for this activity */
  function syncNextBtn(){
    var b = h.$('plActivity');
    if (!b) return;
    b.disabled = finished || !completed;
    b.textContent = nextLabel();
  }

  function updateCompletion(){
    if (completed) return;
    var ratio = guideCount ? covCount / guideCount : 0;
    if ((guideCount && ratio >= GOAL) || paintLen >= PAINT_GOAL) complete(false);
  }

  function complete(viaDemo){
    if (completed) return;
    completed = true;
    board.classList.add('done');
    syncNextBtn();
    statusEl.classList.add('ok');
    statusEl.textContent = h.tf('lbStatusDone', { b: nextLabel() });
    CAL.sfx.correct();
    h.speak(h.praise(), 'cheer');
    if (ctx && ctx.announce) ctx.announce(h.tf('lbStatusDone', { b: nextLabel() }));
    if (viaDemo) stopDemo();
  }

  /* ---- "Show me": paint the letter left to right (instant in calm mode) ---- */
  function demoFrame(token, start, now){
    if (token !== demoToken || !ink.isConnected) { demoRunning = false; return; }
    var p = Math.min(1, (now - start) / 900);
    i.clearRect(0, 0, W, H);
    i.save();
    i.beginPath();
    i.rect(0, 0, W * p, H);
    i.clip();
    paintLetter(i, pair, currentFont, color);
    i.restore();
    if (p < 1){
      /* a little brush head riding along the edge of the paint */
      var bx = Math.max(18, W * p);
      var by = TY + Math.sin(p * Math.PI * 5) * 68;
      i.save();
      i.beginPath(); i.arc(bx, by, BRUSH_R + 3, 0, Math.PI * 2);
      i.fillStyle = '#fff'; i.fill();
      i.lineWidth = 3; i.strokeStyle = '#243b53'; i.stroke();
      i.beginPath(); i.arc(bx, by, BRUSH_R - 4, 0, Math.PI * 2);
      i.fillStyle = color; i.fill();
      i.restore();
      if (window.requestAnimationFrame) demoTimer = window.requestAnimationFrame(function(ts){ demoFrame(token, start, ts); });
      else demoTimer = setTimeout(function(){ demoFrame(token, start, Date.now()); }, 16);
    } else {
      demoRunning = false; demoTimer = null;
      i.clearRect(0, 0, W, H);
      paintLetter(i, pair, currentFont, color);
      hasInk = true;
      markAllCovered();
      complete(true);
    }
  }

  function interruptDemo(){
    if (!demoRunning) return;
    stopDemo();
    clearInkOnly();
    completed = false;
    board.classList.remove('done');
    syncNextBtn();
    setStartStatus();
  }

  function runDemo(){
    if (finished) return;
    stopDemo();
    clearInkOnly();
    completed = false;
    board.classList.remove('done');
    syncNextBtn();
    setStartStatus();
    CAL.sfx.select();
    var token = ++demoToken;
    if (!h.motionOK()){
      paintLetter(i, pair, currentFont, color);
      hasInk = true;
      markAllCovered();
      complete(true);
      return;
    }
    demoRunning = true;
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    demoFrame(token, start, start);
  }

  /* ---- painting: pointer events cover mouse, finger touch and stylus ---- */
  function startAt(pt){
    drawing = true;
    lastPt = pt;
    drawDot(pt.x, pt.y);
    markDisc(pt.x, pt.y);
    hasInk = true;
    updateCompletion();
  }
  function moveTo(pt){
    if (!drawing || !lastPt) return;
    var dx = pt.x - lastPt.x, dy = pt.y - lastPt.y;
    paintLen += Math.sqrt(dx * dx + dy * dy);
    drawStroke(lastPt, pt);
    markSegment(lastPt.x, lastPt.y, pt.x, pt.y);
    lastPt = pt;
    updateCompletion();
  }
  function endStroke(e){
    if (!drawing) return;
    drawing = false; lastPt = null;
    if (e && e.pointerId !== undefined && ink.releasePointerCapture){
      try { ink.releasePointerCapture(e.pointerId); } catch(err){}
    }
  }

  if (window.PointerEvent){
    ink.addEventListener('pointerdown', function(e){
      if (finished) return;
      if (e.pointerType === 'touch' && e.isPrimary === false) return;
      e.preventDefault();
      interruptDemo();
      try { ink.setPointerCapture(e.pointerId); } catch(err){}
      startAt(boardPoint(e));
    });
    ink.addEventListener('pointermove', function(e){
      if (!drawing || finished) return;
      e.preventDefault();
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (!evs || !evs.length) evs = [e];
      for (var k = 0; k < evs.length; k++) moveTo(boardPoint(evs[k]));
    });
    ink.addEventListener('pointerup', endStroke);
    ink.addEventListener('pointercancel', endStroke);
    ink.addEventListener('lostpointercapture', function(){ drawing = false; lastPt = null; });
  } else {
    /* older browsers without Pointer Events: mouse + touch fallback */
    ink.addEventListener('mousedown', function(e){
      if (finished || e.button !== 0) return;
      e.preventDefault();
      interruptDemo();
      startAt(boardPoint(e));
    });
    window.addEventListener('mousemove', function(e){
      if (!drawing || finished) return;
      e.preventDefault();
      moveTo(boardPoint(e));
    });
    window.addEventListener('mouseup', endStroke);
    ink.addEventListener('touchstart', function(e){
      if (finished || !e.touches.length) return;
      e.preventDefault();
      interruptDemo();
      startAt(boardPoint(e.touches[0]));
    }, { passive:false });
    ink.addEventListener('touchmove', function(e){
      if (!drawing || finished || !e.touches.length) return;
      e.preventDefault();
      moveTo(boardPoint(e.touches[0]));
    }, { passive:false });
    ink.addEventListener('touchend', endStroke);
    ink.addEventListener('touchcancel', endStroke);
  }
  ink.addEventListener('contextmenu', function(e){ e.preventDefault(); });

  /* ---- letter navigation ---- */
  function updateStrip(){
    var cells = strip.children;
    for (var k = 0; k < cells.length; k++){
      cells[k].className = 'lb-step' + (k < idx ? ' done' : k === idx ? ' cur' : '');
    }
  }

  function renderLetter(autoSpeak){
    stopDemo();
    clearInkOnly();
    completed = false;
    var L = letters[idx];
    pair = L.u + L.l;

    promptEl.textContent = h.tf('lbPrompt', { a: L.u, b: L.l });
    wordEl.textContent = h.tf('lbWord', { a: L.u, w: L.word });
    board.classList.remove('done');
    ink.setAttribute('aria-label', h.tf('lbBoardAria', { a: L.u }));
    setStartStatus();
    updateStrip();
    drawGuide();
    syncNextBtn();
    if (autoSpeak) h.speak(D.letterPhrase(L), 'content');
  }

  strip.innerHTML = letters.map(function(L){ return '<span class="lb-step">'+h.esc(L.u)+'</span>'; }).join('');

  hearBtn.addEventListener('click', function(){
    CAL.sfx.tap();
    h.speak(D.letterPhrase(letters[idx]), 'content');
  });
  showBtn.addEventListener('click', runDemo);
  clearBtn.addEventListener('click', function(){
    if (finished) return;
    stopDemo();
    clearInkOnly();
    completed = false;
    board.classList.remove('done');
    syncNextBtn();
    setStartStatus();
    CAL.sfx.tap();
  });

  function goNext(){
    if (finished || !completed) return;
    CAL.sfx.select();
    if (idx === letters.length - 1){
      finished = true;
      syncNextBtn();
      stopDemo();
      ctx.finish(true);
      return;
    }
    idx++;
    renderLetter(true);
  }

  renderLetter(false);

  /* if web fonts finish loading after the first paint, refresh the guide */
  if (document.fonts && document.fonts.ready && document.fonts.ready.then){
    document.fonts.ready.then(function(){
      if (!ink.isConnected || hasInk || completed || demoRunning || drawing) return;
      drawGuide();
    });
  }

  return {
    kind: 'activity',
    auto: true,
    say: h.t('lbSay'),
    note: h.t('lbNote'),
    footBtn: {
      label: nextLabel(),
      disabled: true,
      click: goNext
    },
    answerHtml: function(){ return h.esc(h.t('lbDoneTitle')); },
    answerSay: h.t('lbDoneSay')
  };
};
})(window.CAL);
