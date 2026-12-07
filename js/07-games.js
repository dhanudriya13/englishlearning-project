/* 06-games.js — question builders + game engine + endings, with celebration FX */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, S = CAL.screens;
var state = CAL.state;

/* =========================================================
   Question builders
   ========================================================= */
function buildNum(){
  var pool = [1,2,3,4,7,11,12,17,22,23,26,30,31];
  var chosen = h.shuffle(pool).slice(0,6).sort(function(a,b){return a-b;});
  return chosen.map(function(n){
    var nums = [];
    for (var i=1;i<=31;i++) nums.push(i);
    var decoyIdx = h.pickN(nums.filter(function(x){return x!==n;}), 2, []);
    var opts = h.shuffle([D.ORD[n], D.ORD[decoyIdx[0]], D.ORD[decoyIdx[1]]]);
    return { n:n, options:opts, answer:D.ORD[n],
      pk:'whichOne', pv:{a:D.oForm(n)}, say:'Which one is '+D.ORD[n]+'?' };
  });
}
function buildDay(){
  var qs = [];
  for (var i=0;i<7;i++){
    var today = D.DAYS[i], next = D.DAYS[(i+1)%7];
    var others = D.DAYS.filter(function(d){ return d !== today && d !== next; });
    var opts = h.shuffle([next].concat(h.pickN(others,2,[])));
    qs.push({ options:opts, answer:next,
      pk:'todayNext', pv:{a:today},
      say:'Today is '+today+'. What day comes next?',
      hk:'hintDay', hv:{i:D.DAYS_ID[(i+1)%7], a:next} });
  }
  return qs;
}
function buildMon(){
  var qs = [];
  for (var k=1;k<=12;k++){
    var ans = D.MONTHS[k-1];
    var others = D.MONTHS.filter(function(m){ return m !== ans; });
    var opts = h.shuffle([ans].concat(h.pickN(others,2,[])));
    qs.push({ mi:k-1, options:opts, answer:ans,
      pk:'whichMonth', pv:{a:D.oForm(k)},
      say:'Which is the '+D.ORD[k]+' month?',
      hk:'hintMon', hv:{x:ans.slice(0,3)} });
  }
  return qs;
}
function buildPre(){
  var items = [
    {s:'My birthday is ___ June.',    a:'in'},
    {s:'The party is ___ Monday.',    a:'on'},
    {s:'My birthday is ___ 3rd June.',a:'on'},
    {s:'Thanksgiving is ___ November.',a:'in'},
    {s:'We play ___ Sunday.',         a:'on'},
    {s:'School starts ___ July.',     a:'in'}
  ];
  return h.shuffle(items).map(function(it){
    return { options:['in','on'], answer:it.a, prompt:it.s,
      say:it.s.replace('___','blank')+' In or on?',
      hk:'hintPre' };
  });
}
function buildStory(){
  var qs = [
    {q:"When is Mala's birthday?", answer:'6th April',     opts:['16th April','6th May']},
    {q:'What do we put up?',       answer:'Balloons',      opts:['Shoes','Books']},
    {q:'What does the teacher give her?', answer:'A cake', opts:['A ball','A hat']},
    {q:'How does Mala feel?',      answer:'Happy',         opts:['Sad','Angry']}
  ];
  return qs.map(function(it){
    return { options:h.shuffle([it.answer].concat(it.opts)), answer:it.answer,
      prompt:it.q, say:it.q, hk:'hintStory' };
  });
}
function buildTap(){
  var pool = [1,2,3,4,7,11,12,17,20,22,23,26,30,31];
  var chosen = h.shuffle(pool).slice(0,6).sort(function(a,b){return a-b;});
  return chosen.map(function(n){
    var decoys = h.pickN(pool.filter(function(x){return x!==n;}), 2, []);
    var opts = h.shuffle([String(n), String(decoys[0]), String(decoys[1])]);
    return { n:n, options:opts, answer:String(n),
      pk:'tapThe', pv:{a:D.oForm(n)}, say:'Tap the '+D.ORD[n]+'.' };
  });
}
function buildThank(){
  var items = [
    {s:'Thanksgiving is in November.', a:'True'},
    {s:'We eat pizza.',                a:'False'},
    {s:'We say thank you.',            a:'True'},
    {s:'Thanksgiving is in June.',     a:'False'}
  ];
  return items.map(function(it){
    return { options:['True','False'], answer:it.a, tf:true,
      prompt:it.s+' — True or False?', say:it.s+' True or false?',
      hk:'hintStory' };
  });
}
var BUILD = { num:buildNum, day:buildDay, mon:buildMon, pre:buildPre, story:buildStory, tap:buildTap, thank:buildThank };

function viewW(){ return Math.max(window.innerWidth  || 0, 320); }
function viewH(){ return Math.max(window.innerHeight || 0, 480); }

/* =========================================================
   Engine
   ========================================================= */
function gameMeta(id){
  for (var i=0;i<D.GAME_INFO.length;i++) if (D.GAME_INFO[i].id===id) return D.GAME_INFO[i];
  return null;
}
S.startGame = function(id){
  var g = gameMeta(id);
  if (!g) return;
  var run = {
    id:id, name:g.name, ico:g.ico,
    phase:(g.intro ? 'intro' : 'q'),
    qs:BUILD[id](), i:0,
    misses:0, gone:[], pointed:false, answered:false, points:0,
    solved:[], unlocked:false
  };
  CAL.vars.run = run;
  CAL.vars.current = { name:'game', run:run };
  if (run.phase==='q') S.renderQuestion(true); else S.renderIntro();
};

function promptOf(q){
  if (q.pk) return h.esc(h.tf(q.pk, q.pv));
  return h.esc(q.prompt);
}

function dotsHtml(run){
  var s = '<span class="dots" aria-hidden="true">';
  for (var i=0;i<run.qs.length;i++){
    var cls = i < run.i ? 'done' : (i === run.i ? 'cur' : '');
    s += '<span class="dot '+cls+'"></span>';
  }
  return s + '</span><span class="qcount">'+h.esc(h.tf('of',{a:run.i+1,b:run.qs.length}))+'</span>';
}

function visualHtml(run){
  if (run.id==='num'){
    var q = run.qs[run.i];
    return '<div class="visual">'+CAL.ico('ladder',44,true)+'<div class="ladder'+(run.answered?' flash':'')+'"><span class="numbig">'+q.n+'<span class="sup">'+D.oSuffix(q.n)+'</span></span></div></div>';
  }
  if (run.id==='day'){
    var t = CAL.ico('train',44,true);
    run.solved.forEach(function(d, k){
      var fresh = run.answered && k === run.solved.length-1;
      t += '<span class="car'+(fresh?' new':'')+'">'+h.esc(d)+'</span>';
    });
    return '<div class="visual"><div class="trainwrap"><div class="train">'+t+'</div></div>'
         + '<p class="qcount">'+h.esc(h.tf('daysTrain',{a:run.solved.length}))+'</p></div>';
  }
  if (run.id==='mon'){
    var flowers = run.solved.map(function(mi, k){
      var fresh = run.answered && k === run.solved.length-1;
      return '<span'+(fresh?' class="grow"':'')+'>'+CAL.ico(D.MONTH_ICO[mi], 36, true)+'</span>';
    }).join('');
    return '<div class="visual"><div class="garden" aria-hidden="true">'+(flowers||'<span>'+CAL.ico('sprout',36,true)+'</span>')+'</div>'
         + '<p class="qcount">'+h.esc(h.tf('flowersG',{a:run.solved.length}))+'</p></div>';
  }
  if (run.id==='pre'){
    return '<div class="visual"><div class="lockbox'+(run.unlocked?' pop unlockpop':'')+'">'
         + CAL.ico(run.unlocked?'lock-open':'lock', 56, true)+'</div></div>';
  }
  if (run.id==='tap'){
    return '<div class="visual"><span class="big-ico" aria-hidden="true">'+CAL.ico('tap', 72, true)+'</span></div>';
  }
  return '<div class="visual"><span class="big-ico" aria-hidden="true">'
       + CAL.ico('balloon', 44, true)+CAL.ico('cake', 56, true)+'</span></div>';
}

function storyBoxHtml(run){
  if (run.id==='story') return '<div class="minirow"><span class="mico" aria-hidden="true">'+CAL.ico('book',30,true)+'</span><span>'+h.esc(D.STORY_TEXT)+'</span></div>';
  if (run.id==='thank') return '<div class="minirow"><span class="mico" aria-hidden="true">'+CAL.ico('turkey',30,true)+'</span><span>'+h.esc(D.THANKS_TEXT)+'</span></div>';
  return '';
}

S.renderQuestion = function(autoSpeak){
  var run = CAL.vars.run;
  CAL.vars.current.name='game'; CAL.vars.current.run=run; CAL.vars.current.phase='q';
  var q = run.qs[run.i];

  var promptHtml = '<p class="prompt">'+promptOf(q).replace('___','<span class="blank">___</span>')+'</p>';
  var subHtml = run.id==='pre' ? '<p class="subq">'+h.t('inoronsub')+'</p>' : '';

  var statusHtml = '';
  if (run.answered){
    statusHtml = '<div class="status ok pop" role="status">'+h.esc(run.praise)+' +'+run.lastPts+' ⭐</div>';
  } else if (run.misses > 0){
    statusHtml = '<div class="status near" role="status">'+h.esc(h.t('goodtry'))+'</div>';
    if (q.hk) statusHtml += '<p class="hint">💡 '+h.esc(h.tf(q.hk, q.hv))+'</p>';
  } else {
    statusHtml = '<div class="status" role="status">&nbsp;</div>';
  }

  var optsHtml = q.options.map(function(opt, idx){
    var cls = 'choice c'+(idx%3), prefix = '';
    if (q.tf) cls += ' tf';
    if (run.id==='tap') cls += ' calpage';
    if (run.gone.indexOf(idx) !== -1){ cls += ' gone'; prefix = '❌ '; }
    if (run.answered && opt === q.answer){ cls += ' got'; prefix = '⭐ '; }
    if (run.pointed && !run.answered && opt === q.answer){ cls += ' point'; prefix = '👉 '; }
    var dis = run.answered || run.gone.indexOf(idx) !== -1;
    var inner = run.id==='tap'
      ? '<span class="phd">'+h.t('calday')+'</span><span class="pnum">'+prefix+h.esc(opt)+'</span>'
      : prefix + h.esc(opt);
    return '<button class="'+cls+'" data-idx="'+idx+'" type="button"'+(dis?' disabled':'')+'>'+inner+'</button>';
  }).join('');

  var isLast = run.i === run.qs.length - 1;
  var nextLabel = isLast ? '🏁 ' + h.t('next') : h.t('next');
  var nextHtml = run.answered
    ? '<button class="btn primary" id="nextBtn" type="button">'+h.esc(nextLabel)+'</button>'
    : '';

  h.render(
    '<section class="screen">'
    + '<div class="gamebar"><h1 id="pageTitle" tabindex="-1"><span class="hico">'+CAL.ico(run.ico,30,true)+'</span> '+h.esc(run.name)+'</h1><div>'+dotsHtml(run)+'</div></div>'
    + storyBoxHtml(run)
    + visualHtml(run)
    + promptHtml
    + subHtml
    + '<div class="row center" style="margin-top:4px"><button class="btn" id="hearBtn" type="button">'+h.esc(h.t('hear'))+'</button></div>'
    + statusHtml
    + '<div id="choices">'+optsHtml+'</div>'
    + '<div class="row center">'+nextHtml
    + '<button class="btn" id="mapBtn" type="button">'+h.esc(h.t('backmap'))+'</button></div>'
    + '</section>');

  h.$('hearBtn').addEventListener('click', function(){ h.speak(q.say); });
  h.$('mapBtn').addEventListener('click', S.renderHome);
  var nb = h.$('nextBtn');
  if (nb){ nb.addEventListener('click', nextQuestion); nb.focus(); }

  CAL.vars.app.querySelectorAll('.choice').forEach(function(b){
    b.addEventListener('click', function(){ pick(parseInt(b.getAttribute('data-idx'),10), b); });
  });

  if (run.answered && !run.spokeAnswer){
    run.spokeAnswer = true;
    h.speak(run.praise);
  }
  if (autoSpeak && !run.answered){
    h.speak(q.say);
  }
};

function pick(idx, btn){
  var run = CAL.vars.run;
  var q = run.qs[run.i];
  if (run.answered || run.gone.indexOf(idx) !== -1) return;
  var correct = q.options[idx] === q.answer;
  if (correct){
    var beforeRank = h.rankIdx();
    run.answered = true;
    run.spokeAnswer = false;
    run.lastPts = run.misses === 0 ? 2 : 1;
    run.points += run.lastPts;
    run.praise = h.rand(D.PRAISE);
    h.addStars(run.lastPts);
    if (run.id==='day') run.solved.push(q.answer);
    if (run.id==='mon') run.solved.push(q.mi);
    if (run.id==='pre') run.unlocked = true;
    S.renderQuestion(false);
    CAL.fx.onCorrect(btn, run.lastPts, beforeRank);   /* confetti + float + maybe rank-up */
  } else {
    run.gone.push(idx);
    run.misses++;
    if (run.misses >= 2) run.pointed = true;
    S.renderQuestion(false);
    var msg = 'Good try! Pick another one.';
    if (q.hk) msg += ' ' + h.tf(q.hk, q.hv);
    if (run.pointed) msg += ' ' + h.t('lookhere') + ' ' + q.answer + '.';
    h.speak(msg);
    /* same full-screen scale as a win, but a calm blue "keep going" tone */
    var goneBtn = CAL.vars.app.querySelector('.choice[data-idx="'+idx+'"]') || btn;
    CAL.fx.onWrong(goneBtn);
    var firstOpen = CAL.vars.app.querySelector('.choice:not([disabled])');
    if (firstOpen) firstOpen.focus();
  }
}

function nextQuestion(){
  var run = CAL.vars.run;
  run.i++;
  run.misses = 0; run.gone = []; run.pointed = false; run.answered = false;
  run.spokeAnswer = false; run.unlocked = false;
  if (run.i >= run.qs.length) S.renderEnd();
  else S.renderQuestion(true);
}

S.renderIntro = function(){
  var run = CAL.vars.run;
  CAL.vars.current.name='game'; CAL.vars.current.run=run; CAL.vars.current.phase='intro';
  var story = run.id==='thank' ? D.THANKS_TEXT : D.STORY_TEXT;
  var mico  = run.id==='thank' ? CAL.ico('turkey',64,true) : CAL.ico('balloon',44,true)+CAL.ico('cake',60,true);
  h.render(
    '<section class="screen">'
    + '<div class="gamebar"><h1 id="pageTitle" tabindex="-1"><span class="hico">'+CAL.ico(run.ico,30,true)+'</span> '+h.esc(run.name)+'</h1></div>'
    + '<div class="visual"><span class="big-ico" aria-hidden="true">'+mico+'</span></div>'
    + '<div class="card pop" style="--hue:'+gameMeta(run.id).hue+'"><p class="sent">'+h.esc(story)+'</p></div>'
    + '<div class="row center">'
    + '<button class="btn" id="hearBtn" type="button">'+h.esc(h.t('hear'))+'</button>'
    + '<button class="btn primary" id="startBtn" type="button">'+h.esc(h.t('startQ'))+'</button>'
    + '<button class="btn" id="mapBtn" type="button">'+h.esc(h.t('backmap'))+'</button>'
    + '</div></section>', 'pageTitle');
  h.$('hearBtn').addEventListener('click', function(){ h.speak(story); });
  h.$('startBtn').addEventListener('click', function(){ run.phase='q'; S.renderQuestion(true); });
  h.$('mapBtn').addEventListener('click', S.renderHome);
  h.speak(story);
};

S.renderEnd = function(){
  var run = CAL.vars.run;
  CAL.vars.current.name='game'; CAL.vars.current.run=run; CAL.vars.current.phase='end';
  if (!run.ended){                      /* award exactly once, even on re-render */
    run.isNew = !state.done[run.id];
    state.done[run.id] = 1;
    state.play[run.id] = h.playsOf(run.id) + 1;
    run.ended = true;
    h.saveState();
  }
  h.updateBar();
  var isNew = run.isNew;
  var plays = h.playsOf(run.id);
  var goldNew = plays === D.GOLD_AT;
  var gold = plays >= D.GOLD_AT;

  var goldMsg;
  if (goldNew)   goldMsg = '<p class="sent">🌟 '+h.esc(h.tf('goldenNew',{n:run.name}))+'</p>';
  else if (gold) goldMsg = '<p class="sent">'+h.esc(h.tf('alreadyGold',{n:run.name}))+'</p>';
  else           goldMsg = '<p class="dsc">'+h.esc(h.tf('playForGold',{a:D.GOLD_AT-plays}))+'</p>';

  var bubbleHtml;
  if (run.bonus === undefined){
    bubbleHtml = '<p class="qcount">'+h.esc(h.t('pickBubble'))+'</p><div class="bubbles" role="group" aria-label="'+h.esc(h.t('pickBubble'))+'">'
      + '<button class="bubble" type="button" data-b="1">🫧</button>'
      + '<button class="bubble" type="button" data-b="2">🫧</button>'
      + '<button class="bubble" type="button" data-b="3">🫧</button></div>'
      + '<div class="row center"><button class="btn" id="skipBtn" type="button">'+h.esc(h.t('noThanks'))+'</button></div>';
  } else if (run.bonus > 0){
    bubbleHtml = '<div class="reward pop">'+h.esc(h.tf('bonusGot',{a:run.bonus}))+'</div>';
  } else {
    bubbleHtml = '';
  }

  h.render(
    '<section class="screen center">'
    + '<h1 id="pageTitle" class="pop" tabindex="-1">'+h.esc(h.tf('finished',{n:run.name}))+'</h1>'
    + '<p class="qcount">'+h.esc(h.tf('roundStars',{a:run.points}))+'</p>'
    + '<div class="stickerdrop" style="font-size:3.4rem;display:inline-block;padding:22px;border-radius:50%;'
    + 'background:conic-gradient(#ff6b6b,#ffd23f,#51cf66,#4dabf7,#9775fa,#ff6b6b);border:4px solid var(--ink)" aria-hidden="true">'
    + '<span style="background:#fff;border-radius:50%;padding:10px 14px;display:inline-block">'+CAL.ico(run.ico,64,true)+(gold?'✨':'')+'</span></div>'
    + '<p class="sent">'+h.esc(h.tf(isNew?'gotSticker':'hadSticker',{n:run.name}))+'</p>'
    + goldMsg
    + bubbleHtml
    + '<p class="qcount">'+h.esc(h.tf('bookOf',{a:h.wonCount(),b:D.GAME_INFO.length}))+'</p>'
    + '<div class="row center">'
    + '<button class="btn primary" id="againBtn" type="button">'+h.esc(h.t('playagain'))+'</button>'
    + '<button class="btn" id="mapBtn" type="button">'+h.esc(h.t('backmap'))+'</button>'
    + '</div></section>', 'pageTitle');

  var fx = CAL.fx;
  if (run.bonus === undefined){
    CAL.vars.app.querySelectorAll('.bubble').forEach(function(b){
      b.addEventListener('click', function(){
        var beforeRank = h.rankIdx();
        run.bonus = h.rand([1,2,3]);
        h.addStars(run.bonus);
        S.renderEnd();
        fx.rain(35);
        fx.burstAtEl(b, 40);
        fx.bigStamp('🎁');
        fx.pillFloat(run.bonus);
        if (h.rankIdx() > beforeRank) fx.rankUp(D.RANKS[h.rankIdx()]);
        h.speak('Surprise! '+run.bonus+' more bonus stars!');
      });
    });
    var sk = h.$('skipBtn');
    if (sk) sk.addEventListener('click', function(){ run.bonus = 0; S.renderEnd(); });
    /* celebration on the finish screen itself */
    fx.glow();
    fx.rain(goldNew ? 70 : 45);
    fx.bigStamp(goldNew ? '🌟' : '🎉');
    fx.burstAt(Math.floor(viewW()/2), Math.floor(viewH()*0.28), goldNew ? 50 : 24);
    if (!run.spokeEnd){ run.spokeEnd = true; h.speak('You finished '+run.name+'! Well done!'); }
  } else if (run.bonus > 0 && !run.spokeEnd){
    run.spokeEnd = true;
  }
  h.$('againBtn').addEventListener('click', function(){ S.startGame(run.id); });
  h.$('mapBtn').addEventListener('click', S.renderHome);
};

})(window.CAL);
