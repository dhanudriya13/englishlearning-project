/* 03-core.js — shared state, helpers, persistence, speech, UI sounds.
   Hard rules: works with speech unavailable, storage unavailable and
   Web Audio unavailable — every capability is wrapped and optional. */
(function(CAL){
'use strict';
var D = CAL.D;

/* Mutable shared objects (never reassigned, only mutated) */
CAL.ui    = { sound:true, calm:false, lang:0, profile:0, unlockAll:false, voice:'', showTr:true, speed:0, topic:D.TOPIC_DEFAULT };
CAL.state = { stars:0, daysPlayed:0, lastDay:'', lessons:{}, earned:0, shop:{owned:{}, theme:'classic', hat:'none'},
              stats:{answers:0, correct:0, wrong:0, plays:0, perfect:0},
              activity:{}, streak:{cur:0, best:0, last:''} };
CAL.vars  = { app:null, tab:'learn', resetArmed:false };

var h = CAL.h = {};

/* ---------- generic helpers ---------- */
h.shuffle = function(a){
  var b = a.slice();
  for (var i=b.length-1;i>0;i--){
    var j=Math.floor(Math.random()*(i+1)), t=b[i]; b[i]=b[j]; b[j]=t;
  }
  return b;
};
h.pickN = function(arr,k,excl){
  var pool = arr.filter(function(x){ return excl.indexOf(x) === -1; });
  return h.shuffle(pool).slice(0,k);
};
h.rand = function(arr){ return arr[Math.floor(Math.random()*arr.length)]; };
h.esc = function(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
};
h.$ = function(id){ return document.getElementById(id); };
h.today = function(){
  try { return new Date().toISOString().slice(0,10); } catch(e){ return 'day'; }
};
h.motionOK = function(){
  if (CAL.ui.calm) return false;
  try { return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  catch(e){ return true; }
};

/* ---------- i18n ---------- */
h.t = function(k){ return D.T[k][CAL.ui.lang]; };
h.tf = function(key, map){
  var s = D.T[key][CAL.ui.lang];
  if (map) for (var k in map) if (map.hasOwnProperty(k)) s = s.split('{'+k+'}').join(map[k]);
  return s;
};
h.lessonName = function(id){ return D.LESSONS[id].nm[CAL.ui.lang] || D.LESSONS[id].nm[0]; };

/* ---------- topics ---------- */
h.topicById = function(id){
  var r = null;
  D.TOPICS.forEach(function(t){ if (t.id === id) r = t; });
  return r;
};
/* The current topic. Falls back to the default if the saved id is unknown
   or a "coming soon" placeholder (so a stale pref can never strand a child). */
h.topic = function(){
  var t = h.topicById(CAL.ui.topic);
  if (!t || t.soon) t = h.topicById(D.TOPIC_DEFAULT);
  return t || D.TOPICS[0];
};
/* resolved topic units (D.UNITS entries) / Learn card sets (D.CARD_TOPICS) */
h.topicUnits = function(){
  var ids = h.topic().units || [];
  var out = [];
  ids.forEach(function(id){
    D.UNITS.forEach(function(u){ if (u.id === id) out.push(u); });
  });
  return out;
};
h.topicCards = function(){
  var ids = h.topic().cards || [];
  var out = [];
  ids.forEach(function(id){
    D.CARD_TOPICS.forEach(function(c){ if (c.id === id) out.push(c); });
  });
  return out;
};
h.topicName = function(){ var t = h.topic(); return t.nm[CAL.ui.lang] || t.nm[0]; };

/* ---------- persistence ---------- */
h.storeKey = function(){ var p=D.PROFILES[CAL.ui.profile].id; return p==='p1' ? 'cal' : 'cal_'+p; };

h.loadPrefs = function(){
  try {
    var raw = localStorage.getItem('cal_prefs');
    if (raw){
      var p = JSON.parse(raw);
      if (p && typeof p === 'object'){
        CAL.ui.sound    = p.sound    !== false;
        CAL.ui.calm     = p.calm     === true;
        CAL.ui.lang     = p.lang     === 1 ? 1 : 0;
        CAL.ui.profile  = (p.profile===1||p.profile===2) ? p.profile : 0;
        CAL.ui.unlockAll= p.unlockAll=== true;
        CAL.ui.voice    = (typeof p.voice === 'string') ? p.voice : '';
        CAL.ui.showTr   = p.showTr   !== false;
        CAL.ui.speed    = p.speed    === 1 ? 1 : 0;
        CAL.ui.topic    = (typeof p.topic === 'string') ? p.topic : CAL.ui.topic;
      }
    }
  } catch(e){ /* ignore */ }
  document.body.classList.toggle('calm', CAL.ui.calm);
};
h.savePrefs = function(){
  try {
    localStorage.setItem('cal_prefs', JSON.stringify({
      sound:CAL.ui.sound, calm:CAL.ui.calm, lang:CAL.ui.lang,
      profile:CAL.ui.profile, unlockAll:CAL.ui.unlockAll, voice:CAL.ui.voice, showTr:CAL.ui.showTr,
      speed:CAL.ui.speed, topic:CAL.ui.topic
    }));
  } catch(e){ /* ignore */ }
};

function blankLessons(){ var o={}; D.ORDER.forEach(function(id){ o[id]={stars:0,plays:0}; }); return o; }
function blankStats(){ return {answers:0, correct:0, wrong:0, plays:0, perfect:0}; }
function num0(v){ return (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.floor(v) : 0; }
function dayBefore(iso){
  try { return new Date(new Date(iso + 'T00:00:00Z').getTime() - 86400000).toISOString().slice(0,10); }
  catch(e){ return ''; }
}
/* today's activity bucket {s:tars, p:lays, c:orrect, w:rong} — created on demand */
function actToday(){
  var t = h.today(), a = CAL.state.activity[t];
  if (!a) a = CAL.state.activity[t] = {s:0, p:0, c:0, w:0};
  return a;
}
/* the log only ever keeps the last 60 days — plenty for the week chart */
function pruneActivity(){
  var keys = Object.keys(CAL.state.activity).sort();
  while (keys.length > 60){ delete CAL.state.activity[keys.shift()]; }
}

h.loadState = function(){
  var st = CAL.state;
  st.stars = 0; st.daysPlayed = 0; st.lastDay = ''; st.lessons = blankLessons();
  st.earned = 0; st.shop = {owned:{}, theme:'classic', hat:'none'};
  st.stats = blankStats(); st.activity = {}; st.streak = {cur:0, best:0, last:''};
  try {
    var raw = localStorage.getItem(h.storeKey());
    if (raw){
      var s = JSON.parse(raw);
      if (s && typeof s === 'object'){
        if (typeof s.stars === 'number' && isFinite(s.stars) && s.stars >= 0) st.stars = Math.floor(s.stars);
        if (typeof s.earned === 'number' && isFinite(s.earned) && s.earned >= 0) st.earned = Math.floor(s.earned);
        else st.earned = st.stars;   /* pre-store saves: assume none spent */
        if (s.shop && typeof s.shop === 'object'){
          if (s.shop.owned && typeof s.shop.owned === 'object') st.shop.owned = s.shop.owned;
          if (typeof s.shop.theme === 'string') st.shop.theme = s.shop.theme;
          if (typeof s.shop.hat  === 'string') st.shop.hat  = s.shop.hat;
        }
        if (typeof s.daysPlayed === 'number' && isFinite(s.daysPlayed) && s.daysPlayed > 0) st.daysPlayed = Math.floor(s.daysPlayed);
        if (typeof s.lastDay === 'string') st.lastDay = s.lastDay;
        if (s.lessons && typeof s.lessons === 'object'){
          for (var id in st.lessons) if (st.lessons.hasOwnProperty(id)){
            var L = s.lessons[id];
            if (L && typeof L === 'object'){
              st.lessons[id].stars = (typeof L.stars==='number' && L.stars>=0 && L.stars<=3) ? Math.floor(L.stars) : 0;
              st.lessons[id].plays = (typeof L.plays==='number' && L.plays>0)  ? Math.floor(L.plays) : 0;
            }
          }
        } else if (s.done && typeof s.done === 'object'){
          /* migrate the old prototype's {done:{id:1}, play:{}} shape */
          var map = { day:'days', mon:['mon1','mon2'], pre:'pre', story:'story', tap:'tap', thank:'thank' };
          for (var gid in s.done){
            var tgt = map[gid]; if (!tgt) continue;
            (Array.isArray(tgt)?tgt:[tgt]).forEach(function(lid){
              if (!st.lessons[lid]) return;
              st.lessons[lid].stars = 2;
              st.lessons[lid].plays = (s.play && s.play[gid]) || 1;
            });
          }
        }
        /* progress statistics (added later than the original save shape —
           every field is optional and validated, old saves just start at 0) */
        if (s.stats && typeof s.stats === 'object'){
          for (var sk in st.stats) if (st.stats.hasOwnProperty(sk)) st.stats[sk] = num0(s.stats[sk]);
        }
        if (s.activity && typeof s.activity === 'object'){
          for (var day in s.activity){
            var a = s.activity[day];
            if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !a || typeof a !== 'object') continue;
            st.activity[day] = { s:num0(a.s), p:num0(a.p), c:num0(a.c), w:num0(a.w) };
          }
          pruneActivity();
        }
        if (s.streak && typeof s.streak === 'object'){
          st.streak.cur  = num0(s.streak.cur);
          st.streak.best = num0(s.streak.best);
          if (typeof s.streak.last === 'string') st.streak.last = s.streak.last;
        }
      }
    }
  } catch(e){ /* storage unavailable: run in memory */ }

  /* days played: counts calendar days touched, never resets, never scolds.
     The streak counts consecutive days touched — gentle by design: opening
     the app keeps it alive, a missed day simply starts a new streak, and the
     best streak is kept forever as a proud record. */
  var today = h.today();
  if (st.lastDay !== today){
    st.streak.cur = (st.streak.last === dayBefore(today)) ? st.streak.cur + 1 : 1;
    st.streak.last = today;
    if (st.streak.cur > st.streak.best) st.streak.best = st.streak.cur;
    st.lastDay = today; st.daysPlayed += 1; h.saveState();
  }
};
h.saveState = function(){
  try { localStorage.setItem(h.storeKey(), JSON.stringify(CAL.state)); }
  catch(e){ /* ignore */ }
};
h.addStars = function(n){
  CAL.state.stars += n; CAL.state.earned += n;
  actToday().s += n;                                   /* feeds the week chart */
  h.saveState(); if (CAL.shell) CAL.shell.updateBar();
};
/* ---------- progress statistics tracking (Progress tab reads these) ---------- */
h.trackAnswer = function(correct){
  var s = CAL.state.stats, a = actToday();
  s.answers++;
  if (correct){ s.correct++; a.c++; } else { s.wrong++; a.w++; }
  h.saveState();
};
h.trackLessonDone = function(perfect){
  var s = CAL.state.stats, a = actToday();
  s.plays++; a.p++;
  if (perfect) s.perfect++;
  pruneActivity();
  h.saveState();
};
/* the last n day-keys (same UTC calendar h.today() uses), oldest first */
h.lastNDays = function(n){
  var out = [];
  try {
    var now = new Date();
    var base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    for (var i = n - 1; i >= 0; i--) out.push(new Date(base - i * 86400000).toISOString().slice(0,10));
  } catch(e){ for (var k = 0; k < n; k++) out.push(''); }
  return out;
};
h.lessonDone = function(id){ return CAL.state.lessons[id] && CAL.state.lessons[id].plays > 0; };
h.unitOf = function(id){
  var u = null;
  D.UNITS.forEach(function(x){ if (x.id === D.UNIT_OF[id]) u = x; });
  return u;
};
h.lessonStars = function(id){ var l = CAL.state.lessons[id]; return l ? l.stars : 0; };
h.playsOf = function(id){ var l = CAL.state.lessons[id]; return l ? l.plays : 0; };
h.isGold = function(id){ return h.playsOf(id) >= D.GOLD_AT; };
h.doneCount = function(){ return D.ORDER.filter(function(id){ return h.lessonDone(id); }).length; };
/* Unlock rule: the FIRST quiz of each chapter is always open, so a child can
   start any topic any time. Within a chapter, quizzes unlock in order.
   The teacher "unlock all" setting bypasses everything. */
h.isUnlocked = function(id){
  if (CAL.ui.unlockAll) return true;
  var u = h.unitOf(id);
  if (!u) return true;
  var i = u.lessons.indexOf(id);
  if (i <= 0) return true;
  return h.lessonDone(u.lessons[i-1]);
};

/* ---------- speech (speechSynthesis, en-GB preferred, rate 0.75) ---------- */
function speechOK(){ return ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance === 'function'); }

var voiceList = [];
function refreshVoices(){
  try { if (speechOK()) voiceList = window.speechSynthesis.getVoices() || []; } catch(e){}
}
if (speechOK()){
  refreshVoices();
  try {
    if ('onvoiceschanged' in window.speechSynthesis) window.speechSynthesis.onvoiceschanged = refreshVoices;
    else window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
  } catch(e){}
}
/* Voice choice, most fun first — same safety order as before:
   en-GB (PRD) > any English > browser default. Within each tier we prefer
   expressive "Natural/Neural" cloud voices, then names known to sound lively
   (Microsoft Aria/Zira/Sonia/Skye, Google UK English, Samantha, Karen…),
   then female-sounding defaults before flat robot ones. */
var LIVELY = /(natural|neural|online|enhanced)/i;
var NICE   = /(aria|zira|serena|sonia|skye|charlotte|helena|kate|fiona|moira|karen|libby|pippa|amelia|ava|allison|susan|samantha|zoe|jenny|google)/i;
function pickVoices(list){
  var isFem = function(v){ return /(female|woman|girl)/i.test(v.name); };
  var lively = list.filter(function(v){ return LIVELY.test(v.name); });
  var nice   = list.filter(function(v){ return NICE.test(v.name); });
  var niceF  = nice.filter(isFem);
  var fem    = list.filter(isFem);
  return lively[0] || niceF[0] || nice[0] || fem[0] || list[0] || null;
}
function applyVoice(u){
  if (!voiceList.length) refreshVoices();
  if (!voiceList.length){ u.lang = 'en-US'; return; }
  /* teacher/child picked a specific voice actor in Settings — honour it */
  if (CAL.ui.voice){
    var chosen = voiceList.filter(function(v){ return v.voiceURI === CAL.ui.voice; })[0];
    if (chosen){ u.voice = chosen; u.lang = chosen.lang; return; }
  }
  /* clips are American — let the fallback match: en-US first, then en-GB,
     then any English */
  var us = voiceList.filter(function(v){ return /^en[-_]US/i.test(v.lang); });
  var gb = voiceList.filter(function(v){ return /^en[-_]GB/i.test(v.lang); });
  var en = voiceList.filter(function(v){ return /^en/i.test(v.lang); });
  var v  = pickVoices(us) || pickVoices(gb) || pickVoices(en) || null;
  u.lang = v ? v.lang : 'en-US';
  if (v && u.voice !== v) u.voice = v;
}

/* voices for the Settings picker: English first, "Natural" ones flagged */
h.voices = function(){
  refreshVoices();
  var scored = voiceList.map(function(v){
    var en = /^en/i.test(v.lang);
    return { uri:v.voiceURI, name:v.name, lang:v.lang,
             en:en, lively:LIVELY.test(v.name), nice:NICE.test(v.name) };
  });
  scored.sort(function(a,b){
    return (b.en-a.en) || (b.lively-a.lively) || (b.nice-a.nice) ||
           (b.name < a.name ? -1 : 1);
  });
  return scored;
};

/* prosody presets — all a bit more energised than classic TTS:
   content stays slow enough to follow, praise and stories get bounce.
   A small random pitch wobble keeps repeats from sounding robotic. */
var WOB = function(){ return Math.random()*0.1 - 0.05; };
var STYLE = {
  content:{ rate: 0.82, pitch: 1.2  },   /* questions, sentences, answers */
  story:  { rate: 0.88, pitch: 1.3  },   /* story reading: animated */
  cheer:  { rate: 1.05, pitch: 1.5  },   /* praise: bright and quick     */
  gentle: { rate: 0.85, pitch: 1.3  }    /* "good try": warm, encouraging */
};
CAL.STYLE = STYLE;

/* ---------- mobile unlock (iOS Safari & friends) ----------
   Phones freeze speech and Web Audio until a touch has actually tried to
   make a sound — getVoices() alone is not enough on iOS. unlockAudio() runs
   inside the first gestures: (1) it creates/resumes the AudioContext with a
   silent one-frame buffer, (2) it speaks a volume-0 utterance. One success
   marks the whole page session audible, so later auto-speech (timers, round
   starts) works too. Chrome tolerates everything anyway; this is for Safari,
   Samsung Internet and locked-down Android WebViews. Returns true when the
   page can stop probing. */
var speechReady = false;
var unlockTries = 0;
h.speechReady = function(){ return speechReady; };
h.unlockAudio = function(){
  unlockTries++;
  try {  /* Web Audio: create/resume inside the gesture, kick it with silence */
    var ac = audioCtx();
    if (ac){
      var buf = ac.createBuffer(1, 1, ac.sampleRate || 22050);
      var src = ac.createBufferSource();
      src.buffer = buf; src.connect(ac.destination); src.start(0);
      if (ac.state === 'running') speechReady = true;
    }
  } catch(e){}
  try {  /* Speech: silent probe — but never interrupt real speech, and never
            touch the engine while a SpeechRecognition session is open */
    if (speechOK() && !CAL.vars.recActive){
      var syn = window.speechSynthesis;
      if (syn.speaking || syn.pending) return false;
      refreshVoices();
      var u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      applyVoice(u);
      /* old Safari fires onend but no onstart — listen to both */
      u.onstart = u.onend = function(){ speechReady = true; };
      syn.speak(u);
    }
  } catch(e){}
  /* replay the one line a screen wanted before the first tap */
  if (pendingAuto && CAL.ui.sound){
    var p = pendingAuto; pendingAuto = null;
    h.speak(p.text, p.style);
  }
  return speechReady || unlockTries >= 8;
};

/* ---------- voice clips (pre-generated MP3s, see tools/) ----------
   h.speak() prefers the recorded clip for the exact text (CAL.VOICE is the
   generated map text -> {id, kind}). If the clip is missing, blocked or the
   text was never recorded, it falls back to speechSynthesis so the app never
   goes silent. Files live in audio/<id>.mp3 (Bahasa lines in audio/id/). */
function clipFor(text){
  var v = (window.CAL && CAL.VOICE) ? CAL.VOICE[text] : null;
  if (!v) return null;
  return 'audio/' + (v.kind === 'id' ? 'id/' : '') + v.id + '.mp3';
}
var clipCache = {};                 /* src -> { state, el?, probe? }   */
var clipEl = null;                  /* the one voice clip playing now   */
var clipToken = 0;                  /* invalidates stolen/finished plays */
var pendingAuto = null;             /* auto line blocked until the first tap */
function stopClip(){
  clipToken++;
  if (clipEl){ try { clipEl.pause(); } catch(e){} clipEl = null; }
}

function fallbackSpeak(text, style, fin){
  if (!speechOK()){ setTimeout(fin, 300); return; }
  try {
    stopClip();
    var syn = window.speechSynthesis;
    if (speakTimer){ clearTimeout(speakTimer); speakTimer = null; }
    var s = (typeof style === 'string' && STYLE[style]) ? STYLE[style] : STYLE.content;
    var u = new SpeechSynthesisUtterance(text);
    applyVoice(u);
    u.lang = u.voice ? u.voice.lang : 'en-US';   /* clips are American: match them */
    u.rate  = s.rate * (CAL.ui.speed ? 0.8 : 1); /* already slow; Settings -> slower */
    u.pitch = Math.min(2, Math.max(0, s.pitch + WOB()));
    u.volume = 1;
    u.onstart = function(){ speechReady = true; };
    u.onend = fin; u.onerror = fin;
    var go = function(){
      speakTimer = null;
      try { syn.speak(u); } catch(e){ fin(); return; }
      /* safety net: some browsers skip onend when the tab sleeps */
      setTimeout(fin, 1500 + String(text).length * 110);
    };
    /* Chrome drops speak() called in the same task as cancel() */
    if (syn.speaking || syn.pending){
      syn.cancel();
      speakTimer = setTimeout(go, 90);
    } else {
      go();
    }
  } catch(e){ fin(); }
}

function playClip(src, rate, text, style, fin){
  stopClip(); stopTTS();
  var token = ++clipToken;
  var entry = clipCache[src];
  var el = entry && (entry.el || entry.probe);    /* reuse the preloaded element */
  if (!el){
    el = new Audio();
    el.preload = 'auto';
    el.src = src;
    if (!entry) entry = clipCache[src] = { state: 'loading' };
    entry.el = el;
    el.addEventListener('canplaythrough', function(){ entry.state = 'ok'; });
    el.addEventListener('error', function(){ entry.state = 'bad'; });
  } else if (!entry.el){ entry.el = el; }
  var done = function(){ if (token === clipToken){ clipToken++; clipEl = null; fin(); } };
  el.onended = done;
  el.onerror = function(){
    if (token !== clipToken) return;
    entry.state = 'bad';
    clipToken++; clipEl = null;
    /* file missing or unreadable: never go silent — use the browser voice */
    fallbackSpeak(text, style, fin);
  };
  clipEl = el;
  var fire = function(){
    if (token !== clipToken) return;
    try { el.playbackRate = rate; } catch(e){}
    try { el.preservesPitch = true; el.webkitPreservesPitch = true; } catch(e){}
    var p = el.play();
    if (p && p.then) p.then(function(){ speechReady = true; }, function(){});
    if (p && p.catch) p.catch(function(err){
      if (token !== clipToken) return;
      if (err && err.name === 'NotAllowedError'){
        entry.state = 'ok';
        pendingAuto = { text: text, style: style };  /* replay after the first tap */
        clipToken++; clipEl = null;
        fin();
        return;
      }
      entry.state = 'bad';
      done();
    });
  };
  if (el.readyState >= 3) fire();
  else { el.addEventListener('loadeddata', function once(){ el.removeEventListener('loadeddata', once); if (token === clipToken) fire(); }); el.load(); }
}

var speakTimer = null;
function stopTTS(){
  try { if (speechOK()) window.speechSynthesis.cancel(); } catch(e){}
}
h.speak = function(text, style, opts){
  opts = opts || {};
  var done = false;
  var fin = function(){ if (done) return; done = true; if (opts.onDone) try { opts.onDone(); } catch(e){} };
  if (!CAL.ui.sound || !text){ fin(); return; }
  var rate = CAL.ui.speed ? 0.85 : 1;              /* Settings: Normal / Slow */
  var src = clipFor(text);
  if (src && (!clipCache[src] || clipCache[src].state !== 'bad')){
    pendingAuto = null;                            /* user-driven plays win */
    playClip(src, rate, text, style, fin);
    return;
  }
  fallbackSpeak(text, style, fin);
};
/* warm the HTTP cache for clips a screen is about to speak */
h.preload = function(texts){
  (texts || []).forEach(function(t){
    var src = clipFor(t);
    if (!src) return;
    if (!clipCache[src]){
      clipCache[src] = { state: 'loading' };
      var probe = new Audio();
      probe.preload = 'auto';
      probe.addEventListener('canplaythrough', function(){ clipCache[src].state = 'ok'; clipCache[src].el = clipCache[src].el || probe; });
      probe.addEventListener('error', function(){ clipCache[src].state = 'bad'; });
      probe.src = src;
      clipCache[src].probe = probe;
    }
  });
};
/* speak several lines one after the other (praise + answer, word + cheer…).
   A ticket number lets stopSpeech() cut the chain short on navigation. */
h.speakQueue = function(lines, style){
  var q = (lines || []).filter(Boolean);
  CAL.vars.__q = (CAL.vars.__q || 0) + 1;
  var ticket = CAL.vars.__q;
  (function step(){
    if (!q.length) return;
    h.speak(q.shift(), style, { onDone: function(){
      if (ticket === CAL.vars.__q) setTimeout(step, 130);
    } });
  })();
};
/* praise / try-again variety: random, never the same line twice in a row */
var lastVaried = {};
function vary(key, arr){
  if (!arr || !arr.length) return '';
  if (arr.length === 1) return arr[0];
  var x = h.rand(arr);
  while (x === lastVaried[key]) x = h.rand(arr);
  lastVaried[key] = x;
  return x;
}
h.praise    = function(){ return vary('praise', D.PRAISE); };
h.retryLine = function(){ return vary('retry', D.RETRY); };
/* the celebration voice: quick and bouncy — praise only, never content */
h.cheer = function(text){ h.speak(text, 'cheer'); };
h.stopSpeech = function(){
  CAL.vars.__q = (CAL.vars.__q || 0) + 1;   /* drop any pending queue chain */
  if (speakTimer){ clearTimeout(speakTimer); speakTimer = null; }
  stopClip();
  pendingAuto = null;
  try { if (speechOK()) window.speechSynthesis.cancel(); } catch(e){}
};

/* ---------- UI sounds (Web Audio, generated — no asset files) ---------- */
var actx = null;
function audioCtx(){
  if (!CAL.ui.sound) return null;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = actx || new AC();
    if (actx.state === 'suspended') actx.resume();
    return actx;
  } catch(e){ return null; }
}
function blip(ac, freq, at, dur, type, vol){
  try {
    var t0 = ac.currentTime + at;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  } catch(e){}
}
var sfx = CAL.sfx = {
  /* short, friendly, never harsh */
  tap: function(){ var a=audioCtx(); if(a) blip(a, 780, 0, .06, 'triangle', .05); },
  select: function(){ var a=audioCtx(); if(a) blip(a, 880, 0, .07, 'triangle', .06); },
  correct: function(){ var a=audioCtx(); if(a){ blip(a, 660, 0, .12, 'triangle', .12); blip(a, 880, .1, .18, 'triangle', .12); } },
  tryagain: function(){ var a=audioCtx(); if(a){ blip(a, 392, 0, .16, 'sine', .09); blip(a, 330, .16, .22, 'sine', .09); } },
  /* spoken word didn't match the target: a clear but gentle descending
     "wrong" (three soft triangle tones) — distinct from tryagain, never harsh */
  wrong: function(){ var a=audioCtx(); if(a){ [330,262,196].forEach(function(f,i){ blip(a, f, i*.14, .17, 'triangle', .11); }); } },
  complete: function(){ var a=audioCtx(); if(a){ [523,659,784,1046].forEach(function(f,i){ blip(a, f, i*.12, .2, 'triangle', .12); }); } },
  star: function(){ var a=audioCtx(); if(a) blip(a, 1320, 0, .1, 'triangle', .08); }
};

})(window.CAL);
