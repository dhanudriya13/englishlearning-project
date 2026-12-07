/* 03-core.js — shared state, helpers, persistence, speech, UI sounds.
   Hard rules: works with speech unavailable, storage unavailable and
   Web Audio unavailable — every capability is wrapped and optional. */
(function(CAL){
'use strict';
var D = CAL.D;

/* Mutable shared objects (never reassigned, only mutated) */
CAL.ui    = { sound:true, calm:false, lang:0, profile:0, unlockAll:false, voice:'', showTr:true };
CAL.state = { stars:0, daysPlayed:0, lastDay:'', lessons:{}, earned:0, shop:{owned:{}, theme:'classic', hat:'none'} };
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
      }
    }
  } catch(e){ /* ignore */ }
  document.body.classList.toggle('calm', CAL.ui.calm);
};
h.savePrefs = function(){
  try {
    localStorage.setItem('cal_prefs', JSON.stringify({
      sound:CAL.ui.sound, calm:CAL.ui.calm, lang:CAL.ui.lang,
      profile:CAL.ui.profile, unlockAll:CAL.ui.unlockAll, voice:CAL.ui.voice, showTr:CAL.ui.showTr
    }));
  } catch(e){ /* ignore */ }
};

function blankLessons(){ var o={}; D.ORDER.forEach(function(id){ o[id]={stars:0,plays:0}; }); return o; }

h.loadState = function(){
  var st = CAL.state;
  st.stars = 0; st.daysPlayed = 0; st.lastDay = ''; st.lessons = blankLessons();
  st.earned = 0; st.shop = {owned:{}, theme:'classic', hat:'none'};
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
      }
    }
  } catch(e){ /* storage unavailable: run in memory */ }

  /* days played: counts calendar days touched, never resets, never scolds */
  var today = h.today();
  if (st.lastDay !== today){ st.lastDay = today; st.daysPlayed += 1; h.saveState(); }
};
h.saveState = function(){
  try { localStorage.setItem(h.storeKey(), JSON.stringify(CAL.state)); }
  catch(e){ /* ignore */ }
};
h.addStars = function(n){ CAL.state.stars += n; CAL.state.earned += n; h.saveState(); if (CAL.shell) CAL.shell.updateBar(); };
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
  if (!voiceList.length){ u.lang = 'en-GB'; return; }
  /* teacher/child picked a specific voice actor in Settings — honour it */
  if (CAL.ui.voice){
    var chosen = voiceList.filter(function(v){ return v.voiceURI === CAL.ui.voice; })[0];
    if (chosen){ u.voice = chosen; u.lang = chosen.lang; return; }
  }
  var gb = voiceList.filter(function(v){ return /^en[-_]GB/i.test(v.lang); });
  var en = voiceList.filter(function(v){ return /^en/i.test(v.lang); });
  var v  = pickVoices(gb) || pickVoices(en) || null;
  u.lang = v ? v.lang : 'en-GB';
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

var speakTimer = null;
h.speak = function(text, style){
  if (!CAL.ui.sound || !speechOK() || !text) return;
  var s = (typeof style === 'string' && STYLE[style]) ? STYLE[style] : STYLE.content;
  try {
    var syn = window.speechSynthesis;
    if (speakTimer){ clearTimeout(speakTimer); speakTimer = null; }
    var u = new SpeechSynthesisUtterance(text);
    applyVoice(u);
    u.rate  = s.rate;
    u.pitch = Math.min(2, Math.max(0, s.pitch + WOB()));
    u.volume = 1;
    var go = function(){
      speakTimer = null;
      try { syn.speak(u); } catch(e){}
    };
    /* Chrome drops speak() called in the same task as cancel() */
    if (syn.speaking || syn.pending){
      syn.cancel();
      speakTimer = setTimeout(go, 90);
    } else {
      go();
    }
  } catch(e){ /* speech unavailable: site still works */ }
};
/* the celebration voice: quick and bouncy — praise only, never content */
h.cheer = function(text){ h.speak(text, 'cheer'); };
h.stopSpeech = function(){
  if (speakTimer){ clearTimeout(speakTimer); speakTimer = null; }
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
  complete: function(){ var a=audioCtx(); if(a){ [523,659,784,1046].forEach(function(f,i){ blip(a, f, i*.12, .2, 'triangle', .12); }); } },
  star: function(){ var a=audioCtx(); if(a) blip(a, 1320, 0, .1, 'triangle', .08); }
};

})(window.CAL);
