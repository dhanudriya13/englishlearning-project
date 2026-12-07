/* 02-core.js — shared state, helpers, persistence, speech, screen plumbing */
(function(CAL){
'use strict';
var D = CAL.D;

/* Mutable shared objects (never reassigned, only mutated) */
CAL.ui    = { sound:true, calm:false, lang:0, profile:0 };
CAL.state = { stars:0, done:{}, play:{} };
CAL.vars  = { app:null, resetArmed:false, current:{name:'home'}, learn:null, run:null, birthday:{m:0,d:1} };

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

/* ---------- i18n ---------- */
h.t = function(k){ return D.T[k][CAL.ui.lang]; };
h.tf = function(key, map){
  var s = D.T[key][CAL.ui.lang];
  if (map) for (var k in map) if (map.hasOwnProperty(k)) s = s.split('{'+k+'}').join(map[k]);
  return s;
};

/* ---------- persistence  (progress: "cal" / "cal_p2" / "cal_p3", prefs: "cal_prefs") ---------- */
h.storeKey = function(){ var p=D.PROFILES[CAL.ui.profile].id; return p==='p1' ? 'cal' : 'cal_'+p; };

h.loadPrefs = function(){
  try {
    var raw = localStorage.getItem('cal_prefs');
    if (raw){
      var p = JSON.parse(raw);
      if (p && typeof p === 'object'){
        CAL.ui.sound   = p.sound   !== false;
        CAL.ui.calm    = p.calm    === true;
        CAL.ui.lang    = p.lang    === 1 ? 1 : 0;
        CAL.ui.profile = (p.profile===1||p.profile===2) ? p.profile : 0;
      }
    }
  } catch(e){ /* ignore */ }
  document.body.classList.toggle('calm', CAL.ui.calm);
};
h.savePrefs = function(){
  try { localStorage.setItem('cal_prefs', JSON.stringify({sound:CAL.ui.sound,calm:CAL.ui.calm,lang:CAL.ui.lang,profile:CAL.ui.profile})); }
  catch(e){ /* ignore */ }
};
h.loadState = function(){
  var st = CAL.state;
  st.stars = 0; st.done = {}; st.play = {};
  try {
    var raw = localStorage.getItem(h.storeKey());
    if (raw){
      var s = JSON.parse(raw);
      if (s && typeof s === 'object'){
        st.stars = (typeof s.stars === 'number' && isFinite(s.stars) && s.stars >= 0) ? Math.floor(s.stars) : 0;
        st.done  = (s.done && typeof s.done === 'object') ? s.done : {};
        st.play  = (s.play && typeof s.play === 'object') ? s.play : {};
      }
    }
  } catch(e){ /* storage unavailable: run in memory */ }
};
h.saveState = function(){
  try { localStorage.setItem(h.storeKey(), JSON.stringify(CAL.state)); }
  catch(e){ /* ignore */ }
};
h.addStars = function(n){ CAL.state.stars += n; h.saveState(); h.updateBar(); };
h.wonCount  = function(){ return D.GAME_INFO.filter(function(g){ return CAL.state.done[g.id]; }).length; };
h.playsOf   = function(id){ return CAL.state.play[id] || 0; };
h.isGold    = function(id){ return h.playsOf(id) >= D.GOLD_AT; };
h.goldCount = function(){ return D.GAME_INFO.filter(function(g){ return h.isGold(g.id); }).length; };
h.rankIdx   = function(){
  var i = 0;
  for (var k=0;k<D.RANKS.length;k++) if (CAL.state.stars >= D.RANKS[k].n) i = k;
  return i;
};
h.rankName  = function(r){ return CAL.ui.lang === 0 ? r.en : r.id; };

/* ---------- speech  (speechSynthesis, en-GB preferred, rate 0.75, fully optional) ---------- */
function speechOK(){ return ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance === 'function'); }

/* Voice list loads asynchronously in Chrome — cache it and refresh on voiceschanged. */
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
/* Prefer en-GB (PRD), then any English voice, then the browser default —
   a hard en-GB request can be silently dropped when no such voice exists. */
function applyVoice(u){
  if (!voiceList.length) refreshVoices();
  if (!voiceList.length){ u.lang = 'en-GB'; return; }   /* voices not ready: keep spec value */
  var gb = voiceList.filter(function(v){ return /^en[-_]GB/i.test(v.lang); });
  var en = voiceList.filter(function(v){ return /^en/i.test(v.lang); });
  var v  = gb[0] || en[0] || null;
  u.lang = v ? v.lang : '';
  if (v && u.voice !== v) u.voice = v;
}

var speakTimer = null;
h.speak = function(text){
  if (!CAL.ui.sound || !speechOK()) return;
  try {
    var syn = window.speechSynthesis;
    if (speakTimer){ clearTimeout(speakTimer); speakTimer = null; }
    var u = new SpeechSynthesisUtterance(text);
    applyVoice(u);
    u.rate = 0.75;
    u.volume = 1;
    var go = function(){
      speakTimer = null;
      try { syn.speak(u); } catch(e){}
    };
    /* Chrome drops speak() called in the same task as cancel(): only cancel when
       something is actually talking, and then delay the new utterance one tick. */
    if (syn.speaking || syn.pending){
      syn.cancel();
      speakTimer = setTimeout(go, 90);
    } else {
      go();
    }
  } catch(e){ /* speech unavailable: site still works */ }
};
h.stopSpeech = function(){
  if (speakTimer){ clearTimeout(speakTimer); speakTimer = null; }
  try { if (speechOK()) window.speechSynthesis.cancel(); } catch(e){}
};

/* ---------- top bar ---------- */
h.updateBar = function(){
  var r = D.RANKS[h.rankIdx()];
  var pill = h.$('starPill');
  if (!pill) return;
  pill.innerHTML = '<span aria-hidden="true">'+r.ico+'</span> ⭐ <span id="starCount">'+CAL.state.stars
    + '</span>&nbsp;<span id="starWord">'+h.t('stars')+'</span>';
  pill.setAttribute('aria-label', h.rankName(r) + ', ' + CAL.state.stars + ' ' + h.t('stars'));
  h.$('navMap').textContent    = '🗺️ ' + h.t('map');
  h.$('navSound').textContent  = CAL.ui.sound ? '🔊 ' + h.t('soundOn') : '🔇 ' + h.t('soundOff');
  h.$('navSound').setAttribute('aria-pressed', String(CAL.ui.sound));
  h.$('navCalm').textContent   = CAL.ui.calm ? '🌿 ' + h.t('calmOn') : '🌿 ' + h.t('calmOff');
  h.$('navCalm').setAttribute('aria-pressed', String(CAL.ui.calm));
  h.$('navLang').textContent   = h.t('langBtn');
};

/* ---------- screen plumbing ---------- */
h.render = function(html, focusId){
  h.stopSpeech();
  if (CAL.fx) CAL.fx.clearAll();
  CAL.vars.app.innerHTML = html;
  window.scrollTo(0,0);
  if (focusId){ var el = h.$(focusId); if (el) el.focus(); }
};
h.rerender = function(){
  var cur = CAL.vars.current, S = CAL.screens;
  if (cur.name === 'home')  S.renderHome(true);
  if (cur.name === 'learn') S.renderLesson(false);
  if (cur.name === 'game')  {
    if (cur.run.phase==='intro') S.renderIntro();
    else if (cur.run.phase==='end') S.renderEnd();
    else S.renderQuestion(false);
  }
  if (cur.name === 'bday') S.renderBirthday('pageTitle');
};

})(window.CAL);
