/* 06-lesson.js — full-screen lesson player with Duolingo-like structure,
   but no pressure: no hearts, no timers, no failing.
   - one exercise per screen, thick progress bar, X asks before leaving
   - CHECK (disabled until answered) → feedback panel slides up
   - wrong answers come back at the END of the lesson as a gentle retry
   - Back / Next arrows step between questions: free movement both ways,
     and revisiting an answered question is practice only (no new stars)
   - every finish is a celebration; stars are never taken away */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var lesson = CAL.lesson = {};

var run = null;

function denom(){ return run.items.length; }
function pct(){ var d = denom(); return d ? Math.round(run.solved / d * 100) : 0; }

/* warm the voice clips this lesson is about to speak */
function preloadLesson(id){
  var L = D.LESSONS[id]; if (!L || !L.steps) return;
  var out = [];
  L.steps.forEach(function(st){
    if (st.say) out.push(st.say);
    (st.options || []).forEach(function(o){ var sp = o.say || o.text; if (sp && !/^\d+$/.test(sp)) out.push(sp); });
    if (st.target) out.push(st.target);
    if (st.pairs) st.pairs.forEach(function(p){ out.push(p.l); out.push(p.r); });
    if (st.type === 'gap' && st.sentence) out.push(st.sentence.replace('___', st.answer));
    if (st.type === 'activity' && st.act === 'birthday'){
      var bd = CAL.vars.birthday || {m:0, d:1};
      out.push('My birthday is in '+D.MONTHS[bd.m]+'. It is on the '+D.ORD[bd.d]+' of '+D.MONTHS[bd.m]+'.');
    }
  });
  h.preload(out);
}

/* match-the-pairs always comes last in the question list (keeps its relative
   order if there is more than one); other steps keep their original order. */
function orderSteps(steps){
  var rest = [], matches = [];
  steps.forEach(function(s, i){
    (s && s.type === 'match' ? matches : rest).push({ex:s, si:i});
  });
  return rest.concat(matches);
}

/* ================= frame ================= */
lesson.open = function(id){
  var t = h.$('toast'); if (t && t.parentNode) t.parentNode.removeChild(t);
  var L = D.LESSONS[id];
  preloadLesson(id);
  run = {
    id:id, L:L,
    items: orderSteps(L.steps),   /* every question, in a stable order */
    idx: 0,                       /* the one currently on screen */
    done: {},                     /* si -> true once answered correctly */
    solved:0,
    attempts:{}, misses:0, points:0, firstTry:0,
    phase:'q', fb:null, spokeAnswer:false, ended:false
  };
  document.body.classList.add('in-focus');
  var p = h.$('player');
  p.hidden = false;
  p.innerHTML =
      '<div class="pl-top">'
    +   '<button class="xbtn" id="plHome" type="button" aria-label="'+h.esc(h.t('home'))+'">'+CAL.ico('home',30,true)+'</button>'
    +   '<button class="xbtn" id="plX" type="button" aria-label="'+h.esc(h.t('leaveQ'))+'">'+CAL.ico('close',30,true)+'</button>'
    +   '<div class="pl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Lesson progress" id="plBar"><div class="pl-fill" id="plFill"></div></div>'
    +   '<span class="pl-count" id="plCount" aria-hidden="true"></span>'
    + '</div>'
    + '<div class="pl-stage" id="plStage" tabindex="-1"></div>'
    + '<div class="pl-bunny-pop" id="plBunnyPop" aria-hidden="true" hidden></div>'
    + '<div class="pl-foot"><div class="inner" id="plFootInner"></div></div>'
    + '<div class="pl-fb" id="plFb" hidden></div>';
  h.$('plX').addEventListener('click', askLeave);
  h.$('plHome').addEventListener('click', function(){ CAL.sfx.tap(); lesson.close(); });
  renderStep();
};

lesson.isOpen = function(){ return !!run; };
lesson._debug = function(){ return run; };   /* QA/console helper only — no UI depends on it */
lesson.close = function(){
  h.stopSpeech();
  shell.clearFx();
  var p = h.$('player');
  p.hidden = true; p.innerHTML = '';
  document.body.classList.remove('in-focus');
  var r = run; run = null;
  if (r && r.points){ h.addStars(r.points); }   /* points are kept even if you leave early */
  shell.go('quiz');
};
lesson.redraw = function(){ if (run && run.phase==='q') renderStep(); };

function askLeave(){
  shell.confirm({
    title: h.t('leaveQ'),
    note:  h.t('leaveNote'),
    primary: h.t('keepGoing'),
    secondary: h.t('leaveBtn'),
    onOk: function(){},               /* primary = stay, do nothing */
    onCancel: function(){ lesson.close(); }
  });
}

/* ================= step rendering ================= */
function speakPrompt(ctl){
  if (run.spokeThis) return;
  run.spokeThis = true;
  var s = ctl.say || (ctl.ex && ctl.ex.say);
  if (s) h.speak(s, ctl.style || 'content');
}

function renderStep(){
  run.phase = 'q';
  run.spokeThis = false;
  h.$('plFb').hidden = true;
  hideBunnyPop();
  var st = h.$('plStage');
  st.innerHTML = '';
  var item = run.items[run.idx];
  var ctx = {
    finish: function(correct){ grade(correct); },
    announce: shell.announce
  };
  var ctl = CAL.ex.mount(item.ex, st, ctx);
  run.ctl = ctl;
  run.current = item;
  run.checkBtn = null;            /* only a CHECK step owns the button */

  /* progress */
  h.$('plFill').style.width = pct() + '%';
  h.$('plBar').setAttribute('aria-valuenow', String(pct()));
  h.$('plCount').textContent = run.solved + '/' + denom();

  /* footer: Back arrow | main action | Next arrow */
  var fi = h.$('plFootInner');
  fi.innerHTML = '';
  run.prevBtn = mkNav(fi, 'prev');
  if (ctl.kind === 'story'){
    mkBtn(fi, 'btn primary big', ctl.goLabel || h.t('storyGo'), function(){ markDone(run.current); advance(); }, 'plGo');
  } else if (ctl.kind === 'activity'){
    /* the activity owns its flow: either it puts a primary button in the
       footer (Letter Brush) or its own in-stage button calls ctx.finish (Birthday) */
    if (ctl.footBtn){
      run.actBtn = mkBtn(fi, 'btn primary big', h.esc(ctl.footBtn.label), function(){
        if (run.actBtn.disabled) return;
        ctl.footBtn.click();
      }, 'plActivity');
      run.actBtn.disabled = !!ctl.footBtn.disabled;
    } else {
      fi.insertAdjacentHTML('beforeend', '<p style="margin:0;color:var(--ink-2)">'+h.esc(ctl.note || h.t('activityNote'))+'</p>');
    }
  } else if (ctl.auto){
    fi.insertAdjacentHTML('beforeend', '<p style="margin:0;color:var(--ink-2)">'+h.esc(ctl.hintLine || '')+'</p>');
  } else {
    run.checkBtn = mkBtn(fi, 'btn primary big', h.t('check'), onCheck, 'plCheck');
    run.checkBtn.disabled = true;
    if (ctl.ready) run.checkBtn.disabled = !ctl.ready();
    if (ctl.onSelect) ctl.onSelect(function(ok){ run.checkBtn.disabled = !ok; });
  }
  run.nextBtn = mkNav(fi, 'next');

  if (ctl.focusFirst) { var f = st.querySelector(ctl.focusFirst); if (f) f.focus(); }
  else st.focus({preventScroll:true});
  speakPrompt(ctl);
}
function mkBtn(parent, cls, label, fn, id){
  var b = document.createElement('button');
  b.type = 'button'; b.className = cls; b.id = id;
  b.innerHTML = label;
  b.addEventListener('click', fn);
  parent.appendChild(b);
  return b;
}
/* Back / Next arrows flanking the main action (>=60px targets, aria-labelled,
   native <button>s so Tab + Enter work; the next arrow is the back chevron
   flipped in CSS). */
function mkNav(parent, dir){
  var next = dir === 'next';
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn nav' + (next ? ' nx' : '');
  b.id = next ? 'plNext' : 'plPrev';
  b.setAttribute('aria-label', h.esc(h.t(next ? 'next' : 'back')));
  b.innerHTML = CAL.ico('back', 26, true);
  b.disabled = next ? !canNext() : !canPrev();
  b.addEventListener('click', next ? goNext : goPrev);
  parent.appendChild(b);
  return b;
}

/* ================= Back / Next: move freely between questions =================
   Next walks forward (or, on the last question, jumps to anything still
   pending so skipped questions always come home before the celebration);
   Back walks back through seen questions. Answering an already-finished
   question again is practice only — grade() gives feedback but no stars. */
function firstPending(){
  for (var i = 0; i < run.items.length; i++){
    if (!run.done[run.items[i].si]) return i;
  }
  return -1;
}
function canPrev(){ return run.phase === 'q' && h.$('plFb').hidden && run.idx > 0; }
function canNext(){
  if (run.phase !== 'q' || !h.$('plFb').hidden) return false;
  if (run.idx < run.items.length - 1) return true;
  var t = firstPending();
  return t >= 0 && t !== run.idx;    /* at the end only while a pending question exists elsewhere */
}
function goPrev(){ if (!canPrev()) return; CAL.sfx.tap(); run.idx--; renderStep(); }
function goNext(){
  if (!canNext()) return;
  CAL.sfx.tap();
  run.idx = (run.idx < run.items.length - 1) ? run.idx + 1 : firstPending();
  renderStep();
}
function markDone(item){
  if (run.done[item.si]) return;
  run.done[item.si] = true;
  run.solved++;
}
/* the next question to work on after finishing one: forward first, then
   anything still pending behind us (missed or skipped come back at the end) */
function nextPending(from){
  var items = run.items, i;
  for (i = from + 1; i < items.length; i++) if (!run.done[items[i].si]) return i;
  for (i = 0; i <= from; i++) if (!run.done[items[i].si]) return i;
  return -1;
}

/* ================= grading + feedback ================= */
function onCheck(){
  if (!run.ctl || !run.checkBtn || run.checkBtn.disabled) return;
  grade(run.ctl.check());
}
function grade(correct){
  var item = run.current, si = item.si;
  var review = !!run.done[si];        /* already finished once: practice only */
  if (review){
    /* gentle feedback, but no stars, no stats and no un-doing progress —
       tapping Back and Next can never farm rewards or lose lesson stars */
    run.lastPts = 0;
    if (correct) CAL.sfx.correct(); else CAL.sfx.tryagain();
  } else {
    h.trackAnswer(correct);                              /* lifetime + daily stats */
    run.attempts[si] = (run.attempts[si] || 0) + 1;
    if (correct){
      var pts = run.attempts[si] === 1 ? 2 : 1;
      run.points += pts;
      if (run.attempts[si] === 1) run.firstTry++;
      run.lastPts = pts;
      markDone(item);
      CAL.sfx.correct();
    } else {
      run.misses++;
      run.lastPts = 0;
      CAL.sfx.tryagain();
    }
  }
  showFeedback(correct, review);
}
/* Cali pops up BIG in the middle of the question area on feedback —
   she lives in the question section, not in the bottom panel. */
function showBunnyPop(correct){
  var pop = h.$('plBunnyPop'); if (!pop) return;
  /* on a miss she also says an animated encouraging bubble above her head
     (the same "Good try!" the panel below announces for screen readers) */
  pop.innerHTML = (correct ? '' : '<span class="bunny-encourage">'+h.esc(h.t('goodTry'))+'</span>')
    + CAL.mascot(correct ? 'encourage' : 'think', 280, '');
  pop.className = 'pl-bunny-pop' + (correct ? '' : ' wrong');
  pop.hidden = false;
  void pop.offsetWidth;               /* restart the pop-in animation */
  pop.classList.add('show');
  /* clear the stage content while she is up, so she never overlaps any
     question/answer text — she pops into blank space above the panel */
  var st = h.$('plStage'); if (st) st.classList.add('bunny-on');
}
/* confetti burst around the popping bunny on a correct answer
   (shell.confettiBurst already no-ops in Calm / reduced-motion) */
function bunnyConfetti(){
  if (!h.motionOK()) return;
  var el = h.$('plBunnyPop'); if (!el || el.hidden) return;
  var r = el.getBoundingClientRect();
  var cx = Math.round(r.left + r.width/2), cy = Math.round(r.top + r.height/2);
  shell.confettiBurst(cx, cy);
  setTimeout(function(){
    var p = h.$('plBunnyPop');
    if (!h.motionOK() || !p || p.hidden) return;   /* lesson moved on */
    shell.confettiBurst(cx - 110, cy - 30);
    shell.confettiBurst(cx + 110, cy - 30);
  }, 180);
}
function hideBunnyPop(){
  var pop = h.$('plBunnyPop'); if (!pop) return;
  pop.hidden = true; pop.classList.remove('show'); pop.innerHTML = '';
  var st = h.$('plStage'); if (st) st.classList.remove('bunny-on');
}
function advance(){
  h.$('plFb').hidden = true;
  hideBunnyPop();
  h.stopSpeech();
  var t = nextPending(run.idx);
  if (t < 0){ celebrate(); return; }   /* every question is finished */
  run.idx = t;
  renderStep();
}
function fbContinue(){
  if (h.$('plFb').hidden) return;
  advance();
}

function showFeedback(correct, review){
  var fb = h.$('plFb');
  var ctl = run.ctl;
  var praise = h.praise();
  var ans = ctl.answerHtml ? ctl.answerHtml() : '';
  var hint = ctl.hintText ? ctl.hintText() : '';
  var sayAns = ctl.answerSay || ans.replace(/<[^>]+>/g,'');

  /* practice rounds never show (or grant) a star */
  var starSpan = (correct && !review)
    ? ' <span style="color:var(--gold-d)">+'+run.lastPts+' '+h.esc(h.t('stars'))+'</span>' : '';
  var head = correct
    ? CAL.ico('check-badge',34,true)+' '+h.esc(praise) + starSpan
    : CAL.ico('retry',30,true)+' '+h.esc(h.t('goodTry'));
  var ansLine = '<div class="fb-ans">'+CAL.ico(correct?'star':'bulb',22,true)
    + '<span>'+(correct ? '' : h.esc(h.t('answerIs'))+': ')+'<span class="ans">'+ans+'</span></span>'
    + '<button class="mini" id="fbHear" type="button" aria-label="'+h.esc(h.t('hear'))+'">'+CAL.ico('speaker',22,true)+'</button></div>';
  var hintLine = (!correct && hint) ? '<p class="fb-hint">'+CAL.ico('leaf',20,true)+'<span>'+h.esc(hint)+'</span></p>' : '';
  /* a finished question never "comes back" — it is already done */
  var retryLine = (correct || review) ? '' : '<p class="fb-hint">'+CAL.ico('path',20,true)+'<span>'+h.esc(h.t('retryNote'))+'</span></p>';

  fb.className = 'pl-fb' + (correct ? '' : ' wrong');
  fb.setAttribute('role','status');
  fb.innerHTML = '<div class="inner"><div class="fb-main"><div class="fb-head">'+head+'</div>'
    + ansLine + hintLine + retryLine + '</div>'
    + '<button class="btn big '+(correct?'primary':'warn')+'" id="fbCont" type="button">'+h.esc(h.t('cont'))+'</button></div>';
  fb.hidden = false;
  /* the arrows live under the panel while it is up */
  if (run.prevBtn) run.prevBtn.disabled = true;
  if (run.nextBtn) run.nextBtn.disabled = true;
  showBunnyPop(correct);
  if (correct) bunnyConfetti();

  shell.announce((correct ? praise : h.t('goodTry')) + (correct ? '' : ' ' + h.t('answerIs') + ': ' + sayAns));

  h.$('fbHear').addEventListener('click', function(){ h.speak(sayAns); });
  h.$('fbCont').addEventListener('click', advance);
  setTimeout(function(){ var b=h.$('fbCont'); if(b) b.focus(); }, 30);
  if (correct) h.cheer(praise);
  else h.speakQueue([h.retryLine(), sayAns], 'gentle');
}

/* ================= celebration ================= */
function lessonStars(){
  if (run.L.steps.length === 1 && run.L.steps[0].type === 'activity') return 3;
  if (run.misses === 0) return 3;
  if (run.misses <= 2) return 2;
  return 1;
}
function celebrate(){
  run.phase = 'celeb';
  hideBunnyPop();
  var id = run.id, st = lessonStars();
  var earned = run.points;
  if (earned){ h.addStars(earned); run.points = 0; }
  var rec = CAL.state.lessons[id] || {stars:0, plays:0};
  rec.stars = Math.max(rec.stars, st);
  rec.plays += 1;
  CAL.state.lessons[id] = rec;
  h.saveState();
  h.trackLessonDone(st === 3);   /* a 3-star finish counts as a perfect lesson */

  var nm = h.lessonName(id);
  var isNew = rec.plays === 1;
  var goldNew = rec.plays === D.GOLD_AT;
  var msg = st===3 ? h.t('threeStarMsg') : st===2 ? h.t('twoStarMsg') : h.t('oneStarMsg');
  /* sticker message: first win, fresh gold, replay after gold, or keep going */
  var stickerMsg = isNew ? h.tf('gotSticker',{n:nm})
                 : goldNew ? h.tf('goldenNew',{n:nm})
                 : rec.plays > D.GOLD_AT ? h.t('hadSticker')
                 : h.tf('playForGold',{a:D.GOLD_AT-rec.plays});

  var starsHtml = '';
  for (var i=0;i<3;i++){
    starsHtml += '<span class="cs'+(i<st?' on':'')+'">'+CAL.ico(i<st?'star':'star-soft',46,true)+'</span>';
  }

  var stg = h.$('plStage');
  stg.innerHTML =
      '<div class="cele'+(h.motionOK()?'':' soft-bg')+'">'
    +   '<h2 id="celeTitle" class="pop">'+CAL.ico('star',30,true)+' '+h.esc(h.t('youDidIt'))+'</h2>'
    +   '<p class="sub">'+h.esc(h.tf('lessonDone')) + ' — ' + h.esc(nm) + '</p>'
    +   CAL.mascot('cheer', 168, 'Cali cheering')
    +   '<div class="cele-stars" role="img" aria-label="'+h.esc(h.tf('starsEarned',{a:st}))+'">'+starsHtml+'</div>'
    +   '<span class="cele-pts">'+CAL.ico('star',24,true)+' '+h.esc(h.tf('ptsEarned',{a:earned}))+'</span>'
    +   '<p style="font-weight:700;margin:10px 0 0">'+h.esc(msg)+'</p>'
    +   '<div class="cele-msg">'+CAL.ico(goldNew?'gift':'check-badge',26,true)+' '+h.esc(stickerMsg)+'</div>'
    + '</div>';
  h.$('plFootInner').innerHTML = '';
  mkBtn(h.$('plFootInner'), 'btn primary big', h.t('backPath'), function(){ lesson.close(); }, 'plDone');
  h.$('plDone').focus();

  /* gentle rewards, never in calm mode */
  if (h.motionOK()){ shell.confetti(); if (goldNew) shell.confetti(); }
  CAL.sfx.complete();
  h.speakQueue([h.t('youDidIt') + ' ' + h.t('lessonDone'), msg, stickerMsg], 'story');
}

/* ================= keyboard: Enter + 1-3 ================= */
document.addEventListener('keydown', function(e){
  if (!run || h.$('player').hidden) return;
  if (document.querySelector('.modal-dim')) return;      /* dialog owns the keys */
  var tag = (document.activeElement && document.activeElement.tagName) || '';
  if (e.key === 'Enter'){
    if (tag === 'BUTTON' || tag === 'SELECT') return;    /* default activation */
    e.preventDefault();
    if (run.phase === 'celeb'){ lesson.close(); return; }
    if (!h.$('plFb').hidden){ fbContinue(); return; }
    if (run.checkBtn && !run.checkBtn.disabled) onCheck();
    else { var g=h.$('plGo'); if (g) g.click(); }
  } else if (/^[1-9]$/.test(e.key) && run.phase==='q'){
    if (tag === 'SELECT') return;
    var ctl = run.ctl;
    if (ctl && ctl.select){ if (ctl.select(parseInt(e.key,10)-1)) e.preventDefault(); }
  } else if (e.key === 'Escape'){
    e.preventDefault();
    if (run.phase === 'celeb') lesson.close(); else askLeave();
  }
});
})(window.CAL);
