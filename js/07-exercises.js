/* 07-exercises.js — the five exercise kinds. Each renderer mounts into the
   player stage and returns a control object the lesson engine drives:

     ctl.ready()        answer chosen? (enables CHECK)
     ctl.check()        -> true/false
     ctl.select(i)      keyboard 1-9
     ctl.auto = true    renderer calls ctx.finish(ok) itself (match, activity)
     ctl.answerHtml() / ctl.hintText()  for the feedback panel
*/
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h;
var ex = CAL.ex = {};

/* ---------- shared bits ---------- */
function promptText(ex){
  var p = ex.prompt;
  if (!p) return '';
  return p.t ? p.t : h.tf(p.k, p.v);
}
/* bunny-colors.jpeg is one composed poster (title + all 4 colours), so the quiz
   keeps the plain colour swatch icons for options — only the Learn card shows it. */
function displayHtml(d){
  if (!d) return '';
  if (d.kind === 'num') {
    if (d.n >= 1 && d.n <= 10 && CAL.numPhoto) {
      return '<div class="pl-disp">'+CAL.numPhoto(d.n, 'numphoto quiz-num', D.oForm(d.n))+'</div>';
    }
    return '<div class="pl-disp"><span class="numbig">'+d.n+'<span class="sup">'+D.oSuffix(d.n)+'</span></span></div>';
  }
  if (d.kind === 'icon') return '<div class="pl-disp">'+CAL.ico(d.icon, 96)+'</div>';
  if (d.kind === 'text') return '<div class="pl-disp"><span class="numbig" style="font-size:2rem">'+h.esc(d.text)+'</span></div>';
  return '';
}
function head(stage, line, opts){
  opts = opts || {};
  var big = opts.roundAudio;
  var speakerBtn = big
    ? '<button class="speaker round" id="plSay" type="button" aria-label="'+h.esc(h.t('hear'))+'">'+CAL.ico('speaker',40,true)+'</button>'
    : '<button class="chip" id="plSay" type="button" style="margin:0 auto">'+CAL.ico('speaker',20,true)+'<span class="ct">'+h.esc(h.t('hear'))+'</span></button>';
  stage.insertAdjacentHTML('beforeend',
      '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:100%">'
    +   '<p class="pl-q" id="plQ">'+h.esc(line)+'</p>'
    +   (opts.sub ? '<p class="pl-sub">'+h.esc(opts.sub)+'</p>' : '')
    +   (opts.mascot ? '<div class="listen-row'+(opts.mascotRow?' row':'')+'">'+CAL.mascot(opts.mascot, opts.mascotSize||96, '')+speakerBtn+'</div>' : speakerBtn)
    + '</div>');
  h.$('plSay').addEventListener('click', function(){ h.speak(opts.say || line, opts.style || 'content'); });
}

function hintOf(ex){ return ex.hint ? h.tf(ex.hint.k, ex.hint.v) : ''; }

/* ---------- speaking support (Web Speech API + forgiving matcher) ---------- */
function normSpoken(s){
  s = String(s).toLowerCase().replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
  /* transcripts often come back as digits: "11th" -> "eleventh" */
  s = s.replace(/\b(\d+)(st|nd|rd|th)?\b/g, function(m, n){
    var v = parseInt(n,10);
    return (v>=1 && v<=31 && D.ORD[v]) ? D.ORD[v] : n;
  });
  return s;
}
function lev(a,b){
  var m=a.length, n=b.length, prev, cur, i, j;
  if (!m) return n; if (!n) return m;
  prev = []; cur = [];
  for (j=0;j<=n;j++) prev[j]=j;
  for (i=1;i<=m;i++){
    cur[0]=i;
    for (j=1;j<=n;j++)
      cur[j] = Math.min(prev[j]+1, cur[j-1]+1, prev[j-1] + (a[i-1]===b[j-1]?0:1));
    prev = cur.slice();
  }
  return prev[n];
}
function wordOk(spoken, target){
  if (spoken === target) return true;
  var lim = target.length <= 5 ? 1 : target.length <= 9 ? 2 : 3;
  return lev(spoken, target) <= lim;
}
function matchSpoken(alt, targetRaw){
  var spoken = normSpoken(alt), target = normSpoken(targetRaw);
  if (!spoken || !target) return false;
  var tt = target.split(/[\s-]+/), st = spoken.split(/[\s-]+/);
  if (tt.length === 1){
    if (st.some(function(w){ return wordOk(w, tt[0]); })) return true;
    /* ASR sometimes splits one word: "thanks giving" -> "thanksgiving" */
    if (st.length > 1) return wordOk(st.join(''), tt[0]);
    return false;
  }
  var hits = tt.filter(function(w){
    return st.indexOf(w) !== -1 || st.some(function(s){ return wordOk(s, w); });
  }).length;
  return hits / tt.length >= 0.75;
}

/* ---------- 6. say it aloud (speech recognition, with self-report fallback) ----------
   The mic guides practice; it never punishes: near-misses are accepted,
   retries are unlimited, CHECK is only enabled after a match or an honest
   "I said it!" — and browsers without speech recognition (or no mic access)
   simply use self-report. */
function mkSay(ex, stage, ctx){
  /* bunny beside "Hear it" here (row, 88px): the stacked layout would push
     the mic + self-report button off small screens */
  head(stage, h.t('sayIt'), {say:ex.say, mascot:'listen', mascotRow:true, mascotSize:88});
  stage.insertAdjacentHTML('beforeend', displayHtml(ex.display));

  var wordEl = document.createElement('p');
  wordEl.className = 'say-word';
  wordEl.textContent = ex.target;
  stage.appendChild(wordEl);

  var supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  var passed = false, attempts = 0, cb = null, listening = false;

  var wrap = document.createElement('div');
  wrap.className = 'say-wrap';
  wrap.innerHTML =
      '<button class="speaker round micbtn" id="micBtn" type="button" aria-label="'+h.esc(h.t('sayTap'))+'">'+CAL.ico('mic',40,true)+'</button>'
    + '<p id="sayStatus" class="say-status" role="status" aria-live="polite">'+h.esc(supported ? h.t('sayTap') : h.t('sayNoMic'))+'</p>'
    + '<button class="btn secondary" id="saySelf" type="button" style="display:'+(supported?'none':'')+'">'
    +   CAL.ico('check',22,true)+' '+h.esc(h.t('selfPass'))+'</button>';
  stage.appendChild(wrap);

  var micBtn = h.$('micBtn'), status = h.$('sayStatus'), selfBtn = h.$('saySelf');
  function afterTry(){ attempts++; selfBtn.style.display = ''; }
  function setPass(){ passed = true; if (cb) cb(true); }

  selfBtn.addEventListener('click', function(){
    CAL.sfx.select();
    status.textContent = h.tf('sayHeard',{w:ex.target});
    setPass();
  });

  micBtn.addEventListener('click', function(){
    if (listening) return;
    if (!supported){ status.textContent = h.t('sayNoMic'); afterTry(); CAL.sfx.tap(); return; }
    /* Chrome drops recognition if speech synthesis or a clip is still busy on
       the same tap: go quiet first, then open the mic. */
    h.stopSpeech();
    CAL.vars.recActive = true;
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    var rec;
    try { rec = new Rec(); }
    catch(e){ CAL.vars.recActive = false; status.textContent = h.t('sayNoMic'); afterTry(); return; }
    rec.lang = 'en-GB'; rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 5;
    listening = true; micBtn.classList.add('listening');
    status.textContent = h.t('sayListening');
    rec.onresult = function(ev){
      var alts = [];
      try {
        for (var i=0;i<ev.results[0].length;i++) alts.push(ev.results[0][i].transcript);
      } catch(e){}
      afterTry();
      var best = null;
      for (var k=0;k<alts.length;k++) if (matchSpoken(alts[k], ex.target)){ best = alts[k]; break; }
      if (best !== null){
        status.textContent = h.tf('sayHeard',{w:ex.target});
        CAL.sfx.correct();
        setPass();
      } else if (alts.length && alts[0].trim()){
        status.textContent = h.tf('sayWrongWord',{x:alts[0], w:ex.target});
        CAL.sfx.wrong();   /* heard, but not the target word: play the wrong sound */
      } else {
        status.textContent = h.t('sayNotHeard');
        CAL.sfx.tryagain();
      }
    };
    rec.onerror = function(ev){
      afterTry();
      status.textContent = (ev && ev.error === 'not-allowed') ? h.t('sayMicDenied') : h.t('sayNotHeard');
    };
    rec.onend = function(){ listening = false; CAL.vars.recActive = false; micBtn.classList.remove('listening'); };
    try { rec.start(); }
    catch(e){ listening = false; CAL.vars.recActive = false; micBtn.classList.remove('listening'); status.textContent = h.t('sayNoMic'); afterTry(); }
  });

  return {
    say: ex.say,
    ready: function(){ return passed; },
    check: function(){ return true; },   /* speaking always ends in success — the mic guides, never grades */
    onSelect: function(fn){ cb = fn; },
    answerHtml: function(){ return h.esc(ex.target); },
    answerSay: ex.target,
    hintText: function(){ return hintOf(ex); }
  };
}

/* ---------- 1. multiple choice (picture cards) ---------- */
function mkChoice(ex, stage, ctx, listenMode){
  var order = h.shuffle(ex.options.map(function(o,i){ return i; }));
  var sel = -1, cb = null;
  var isCal = ex.style === 'calendar';
  var correct = ex.options.filter(function(o){ return o.ok; })[0];

  if (!listenMode){
    head(stage, promptText(ex), {say:ex.say});
  } else {
    head(stage, h.t('listenTap'), {roundAudio:true, say:ex.say, mascot:'listen'});
  }
  stage.insertAdjacentHTML('beforeend', displayHtml(ex.display));

  var wrap = document.createElement('div');
  wrap.className = 'opts';
  wrap.setAttribute('role','group');
  wrap.setAttribute('aria-label', listenMode ? h.t('listenTap') : promptText(ex));
  order.forEach(function(oi, pos){
    var o = ex.options[oi];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt' + (isCal ? ' cal' : '');
    b.setAttribute('aria-pressed','false');
    b.innerHTML = (isCal ? '<span class="chead">'+h.esc(h.t('caldate'))+'</span><span class="cnum">'+h.esc(o.text)+'</span>'
      : '<span class="k" aria-hidden="true">'+(pos+1)+'</span>'
        + (o.icon ? '<span class="oico">'+CAL.ico(o.icon,40,true)+'</span>' : '')
        + '<span class="otx">'+h.esc(o.text)+'</span>')
      + '<span class="sr-only">, '+(pos+1)+'</span>';
    b.addEventListener('click', function(){
      if (sel === pos) return;
      sel = pos;
      CAL.sfx.select();
      wrap.querySelectorAll('.opt').forEach(function(x,xi){
        x.classList.toggle('sel', xi===pos);
        x.setAttribute('aria-pressed', String(xi===pos));
      });
      if (cb) cb(true);
    });
    wrap.appendChild(b);
  });
  stage.appendChild(wrap);

  var ctl = {
    say: ex.say,
    ready: function(){ return sel >= 0; },
    check: function(){ return order[sel] === ex.options.indexOf(correct); },
    select: function(i){
      if (i < 0 || i >= order.length) return false;
      var b = wrap.children[i];
      if (b && !b.disabled){ b.click(); return true; }
      return false;
    },
    onSelect: function(fn){ cb = fn; },
    answerHtml: function(){ return h.esc(correct.text); },
    answerSay: correct.say || correct.text,
    hintText: function(){ return hintOf(ex); }
  };
  return ctl;
}

/* ---------- 2. match pairs ---------- */
function mkMatch(ex, stage, ctx){
  head(stage, h.t('matchPairs'), {say:ex.say});
  var left  = h.shuffle(ex.pairs.map(function(p,i){ return {t:p.l, k:i}; }));
  var right = h.shuffle(ex.pairs.map(function(p,i){ return {t:p.r, k:i}; }));
  var doneCount = 0, misses = 0, finished = false;
  var cur = {l:null, r:null};

  var grid = document.createElement('div');
  grid.className = 'match';
  [['l',left],['r',right]].forEach(function(col){
    var c = document.createElement('div');
    c.className = 'mcol';
    col[1].forEach(function(item, pos){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mt';
      b.setAttribute('data-side', col[0]);
      b.setAttribute('data-k', item.k);
      b.setAttribute('aria-pressed','false');
      b.innerHTML = '<span class="k" aria-hidden="true">'+(col[0]==='l'?String.fromCharCode(65+pos):(pos+1))+'</span><span>'+h.esc(item.t)+'</span>';
      b.addEventListener('click', function(){ tap(b, col[0]); });
      c.appendChild(b);
    });
    grid.appendChild(c);
  });
  stage.appendChild(grid);

  function tap(b, side){
    if (finished || b.classList.contains('done')) return;
    CAL.sfx.select();
    b.classList.add('sel'); b.setAttribute('aria-pressed','true');
    cur[side] = b;
    if (cur.l && cur.r){
      var okPair = cur.l.getAttribute('data-k') === cur.r.getAttribute('data-k');
      if (okPair){
        [cur.l,cur.r].forEach(function(x){ x.classList.remove('sel'); x.classList.add('done'); x.setAttribute('aria-pressed','true'); x.disabled = true; });
        doneCount++;
        h.speakQueue([cur.r.querySelector('span:last-child').textContent, h.praise()], 'story');
        if (doneCount === ex.pairs.length){
          finished = true;
          setTimeout(function(){ ctx.finish(misses === 0); }, 500);
        }
      } else {
        misses++;
        var l = cur.l, r = cur.r;
        [l,r].forEach(function(x){ x.classList.add('bad'); });
        setTimeout(function(){
          [l,r].forEach(function(x){ x.classList.remove('bad','sel'); x.setAttribute('aria-pressed','false'); });
        }, CAL.ui.calm ? 550 : 450);
        shellSay(h.t('notMatch'));
      }
      cur.l = cur.r = null;
    }
  }
  function shellSay(msg){ if (CAL.ui.sound) h.speak(msg); }

  return {
    auto: true,
    say: ex.say,
    hintLine: h.t('matchHowto'),
    answerHtml: function(){
      return ex.pairs.map(function(p){ return h.esc(p.l)+' → '+h.esc(p.r); }).join('<br>');
    },
    answerSay: ex.pairs.map(function(p){ return p.l+', '+p.r; }).join('. '),
    hintText: function(){ return hintOf(ex); }
  };
}

/* ---------- 3. tap-to-build (letters or words) ---------- */
function mkBuild(ex, stage, ctx){
  var words = ex.mode === 'words';
  var pieces = words ? ex.words : ex.target.split('');
  var order = h.shuffle(pieces.map(function(p,i){ return i; }));
  var slots = new Array(pieces.length).fill(null);   /* slot -> piece idx */
  var cb = null, placedCount = 0;

  head(stage, words ? h.t('buildSentence') : h.t('buildWord'),
       {say:ex.say, sub: ex.sub});
  stage.insertAdjacentHTML('beforeend', displayHtml(ex.display));

  var slotsEl = document.createElement('div');
  slotsEl.className = 'build-slots';
  slotsEl.setAttribute('role','group');
  slotsEl.setAttribute('aria-label', words ? h.t('buildSentence') : h.t('buildWord'));
  stage.appendChild(slotsEl);

  var tilesEl = document.createElement('div');
  tilesEl.className = 'tiles';
  order.forEach(function(pi){
    var p = pieces[pi];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile' + (words ? ' small' : ' lt');
    b.setAttribute('data-p', pi);
    b.textContent = p;
    b.addEventListener('click', function(){ place(pi, b); });
    tilesEl.appendChild(b);
  });
  stage.appendChild(tilesEl);

  function renderSlots(){
    slotsEl.innerHTML = '';
    slots.forEach(function(v, si){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot' + (words ? '' : ' lt') + (v === null ? ' empty' : '');
      b.setAttribute('aria-label', v === null ? 'Slot ' + (si+1) + ', empty' : 'Slot ' + (si+1) + ': ' + pieces[v] + '. Tap to remove.');
      if (v === null){ b.innerHTML = '<span class="wd">&nbsp;</span>'; }
      else { b.innerHTML = '<span class="wd">'+h.esc(pieces[v])+'</span>'; }
      if (v !== null) b.addEventListener('click', function(){ remove(si); });
      slotsEl.appendChild(b);
    });
  }
  function place(pi, btn){
    var free = slots.indexOf(null);
    if (free === -1) return;
    slots[free] = pi;
    btn.classList.add('used'); btn.disabled = true;
    placedCount++;
    renderSlots();
    CAL.sfx.tap();
    if (cb) cb(placedCount === pieces.length);
  }
  function remove(si){
    var pi = slots[si];
    if (pi === null) return;
    slots[si] = null; placedCount--;
    var t = tilesEl.querySelector('[data-p="'+pi+'"]');
    if (t){ t.classList.remove('used'); t.disabled = false; }
    renderSlots();
    if (cb) cb(false);
  }
  renderSlots();

  var built = function(){ return slots.map(function(v){ return pieces[v]; }).join(words ? ' ' : ''); };

  return {
    say: ex.say,
    ready: function(){ return placedCount === pieces.length; },
    check: function(){ return built() === (words ? ex.target : ex.target.toLowerCase()) || built() === ex.target; },
    onSelect: function(fn){ cb = fn; },
    select: function(i){
      var open = Array.prototype.filter.call(tilesEl.children, function(t){ return !t.disabled; });
      if (i < open.length){ open[i].click(); return true; }
      return false;
    },
    answerHtml: function(){ return h.esc(ex.target); },
    answerSay: ex.say,
    hintText: function(){ return hintOf(ex); }
  };
}

/* ---------- 4. fill the blank (in / on) ---------- */
function mkGap(ex, stage, ctx){
  head(stage, h.t('fillBlank'), {say:ex.say, sub:h.t('inoronsub')});
  var sel = null, cb = null;

  var gap = document.createElement('p');
  gap.className = 'gap';
  var parts = ex.sentence.split('___');
  gap.innerHTML = h.esc(parts[0]) + '<span class="g" id="gFill">&nbsp;</span>' + h.esc(parts[1]);
  stage.appendChild(gap);

  var wrap = document.createElement('div');
  wrap.className = 'opts';
  wrap.style.maxWidth = '360px';
  var order = h.shuffle(ex.options.map(function(o,i){ return i; }));
  order.forEach(function(oi, pos){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'opt';
    b.innerHTML = '<span class="k" aria-hidden="true">'+(pos+1)+'</span><span class="otx">'+h.esc(ex.options[oi])+'</span>';
    b.addEventListener('click', function(){
      sel = oi;
      CAL.sfx.select();
      var g = h.$('gFill');
      g.textContent = ex.options[oi];
      g.classList.add('filled');
      wrap.querySelectorAll('.opt').forEach(function(x,xi){
        x.classList.toggle('sel', xi===pos); x.setAttribute('aria-pressed', String(xi===pos));
      });
      if (cb) cb(true);
    });
    wrap.appendChild(b);
  });
  stage.appendChild(wrap);

  return {
    say: ex.say,
    ready: function(){ return sel !== null; },
    check: function(){ return sel === ex.options.indexOf(ex.answer); },
    select: function(i){ if (i < order.length){ wrap.children[i].click(); return true; } return false; },
    onSelect: function(fn){ cb = fn; },
    answerHtml: function(){
      return h.esc(parts[0]) + '<b style="background:var(--gold-t);border-radius:8px;padding:0 6px">'+h.esc(ex.answer)+'</b>' + h.esc(parts[1]);
    },
    answerSay: ex.sentence.replace('___', ex.answer),
    hintText: function(){ return hintOf(ex); }
  };
}

/* ---------- 5. story / tip card ---------- */
function mkStory(ex, stage, ctx){
  var ttl = ex.ttl || '';
  head(stage, h.t('storyRead'), {say:ex.say, roundAudio:true, style:'story'});
  var card = document.createElement('div');
  card.className = 'story-card pop';
  var iconRow = ex.ico ? CAL.ico(ex.ico, 52, true) : '';
  var body = ex.lines
    ? '<div class="story-lines">'+ex.lines.map(function(l){
        return '<div class="ln"><span class="tag">'+h.esc(l.tag)+'</span><span>'+h.esc(l.txt)+'</span></div>';
      }).join('')+'</div>'
    : '<p class="body">'+h.esc(ex.text)+'</p>';
  card.innerHTML = '<div class="ttl">'+iconRow+h.esc(ttl)+'</div>'+body;
  stage.appendChild(card);
  return { kind:'story', say: ex.say, style:'story', goLabel: h.t('storyGo') };
}

/* ---------- dispatcher ---------- */
ex.mount = function(exdata, stage, ctx){
  stage.innerHTML = '<div class="step-in" style="display:flex;flex-direction:column;align-items:center;width:100%" id="exRoot"></div>';
  var root = h.$('exRoot');
  switch (exdata.type){
    case 'choice':   return mkChoice(exdata, root, ctx, false);
    case 'listen':   return mkChoice(exdata, root, ctx, true);
    case 'match':    return mkMatch(exdata, root, ctx);
    case 'build':    return mkBuild(exdata, root, ctx);
    case 'gap':      return mkGap(exdata, root, ctx);
    case 'say':      return mkSay(exdata, root, ctx);
    case 'story':    return mkStory(exdata, root, ctx);
    case 'activity':
      if (exdata.act === 'letterbrush' && CAL.letterbrush) return CAL.letterbrush.mount(root, ctx);
      return CAL.birthday.mount(root, ctx);
    default:         return mkChoice(exdata, root, ctx, false);
  }
};
})(window.CAL);
