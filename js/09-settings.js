/* 09-settings.js — settings: who is playing, sound, calm, language,
   the teacher "unlock all" switch, and reset (two-step confirm). */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var settings = CAL.settings = {};

function chipRow(id, title, desc, pressed, onTxt, offTxt, extra){
  return '<div class="setrow">'
    + '<span class="ctl">'+(extra||'')+'</span>'
    + '<span class="lab"><span class="t">'+h.esc(title)+'</span><br><span class="d">'+h.esc(desc)+'</span></span>'
    + '<span class="ctl"><button class="chip statechip" id="'+id+'" type="button" aria-pressed="'+pressed+'">'
    + '<span class="ct">'+h.esc(pressed ? onTxt : offTxt)+'</span></button></span>'
    + '</div>';
}

settings.render = function(){
  CAL.vars.resetArmed = false;   /* navigation always disarms reset */
  shell.updateBar();
  var ui = CAL.ui, st = CAL.state;
  var voices = h.voices ? h.voices() : [];
  function voiceOptionsHtml(){
    var s = '<option value=""'+(ui.voice===''?' selected':'')+'>'+h.esc(h.t('voiceAuto'))+'</option>';
    voices.forEach(function(v){
      s += '<option value="'+h.esc(v.uri)+'"'+(v.uri===ui.voice?' selected':'')+'>'
         + h.esc(v.name + ' · ' + v.lang + (v.lively ? ' ★' : '')) + '</option>';
    });
    return s;
  }

  var avatars = D.PROFILES.map(function(p, i){
    var active = i === ui.profile;
    return '<button class="avatar'+(active?' on':'')+'" type="button" data-prof="'+i+'" aria-pressed="'+active+'">'
      + CAL.ico(p.ico, 36, true) + '<span>'+h.esc(p.name)+'</span>'
      + (active ? CAL.ico('check', 20, true) : '') + '</button>';
  }).join('');

  h.$('app').innerHTML =
      '<section class="screen">'
    + '<div class="home-head"><div class="txt">'
    + '<h1 id="pageTitle" tabindex="-1">'+CAL.ico('gear',30,true)+' '+h.esc(h.t('tabSettings'))+'</h1>'
    + '<p class="tagline">'+h.esc(h.t('tagline'))+'</p></div>'
    + CAL.mascot('listen', 152, 'Cali')
    + '</div>'

    + '<div class="panel"><h2>'+h.esc(h.t('whoPlays'))+'</h2>'
    + '<div class="profiles">'+avatars+'</div>'
    + '<p class="note">'+CAL.ico('star',18,true)+' '+st.stars+' '+h.esc(h.t('stars'))
    + ' &nbsp;·&nbsp; '+CAL.ico('calendar',18,true)+' '+h.esc(h.tf('daysLine',{a:st.daysPlayed}))+'</p></div>'

    + '<div class="panel">'
    + chipRow('setSound', h.t('setSound'), h.t('setSoundD'), ui.sound, h.t('soundOn').split(':')[1].trim(), h.t('soundOff').split(':')[1].trim(), CAL.ico('speaker',26,true))
    + chipRow('setCalm',  h.t('setCalm'),  h.t('setCalmD'),  ui.calm,  h.t('calmOn').split(':')[1].trim(),  h.t('calmOff').split(':')[1].trim(),  CAL.ico('leaf',26,true))
    + chipRow('setLang',  h.t('setLang'),  h.t('setLangD'),  ui.lang===1, 'Bahasa', 'English', CAL.ico('earth',26,true))
    + chipRow('setUnlock',h.t('setUnlock'),h.t('setUnlockD'),ui.unlockAll, h.t('on'), h.t('off'), CAL.ico('lock-open',26,true))
    + '</div>'

    + '<div class="panel"><h2>'+h.esc(h.t('setVoice'))+'</h2>'
    + '<p class="note">'+h.esc(h.t('setVoiceD'))+'</p>'
    + '<div class="voicepick">'
    +   '<span class="field"><label for="selSpeed">'+h.esc(h.t('setSpeed'))+'</label>'
    +     '<select id="selSpeed" style="min-width:160px">'
    +       '<option value="0"'+(ui.speed===0?' selected':'')+'>'+h.esc(h.t('speedNormal'))+'</option>'
    +       '<option value="1"'+(ui.speed===1?' selected':'')+'>'+h.esc(h.t('speedSlow'))+'</option>'
    +     '</select></span>'
    +   '<button class="btn secondary" id="voicePrev" type="button">'
    +     CAL.ico('speaker',22,true)+' '+h.esc(h.t('voicePreview'))+'</button>'
    + '</div>'
    + '<details class="setmore"><summary>'+h.esc(h.t('fallbackVoice'))+'</summary>'
    +   '<div class="voicepick" style="margin-top:8px">'
    +     '<span class="field"><label for="selVoice">'+h.esc(h.t('setVoice'))+'</label>'
    +       '<select id="selVoice" style="min-width:220px">'+voiceOptionsHtml()+'</select></span>'
    +   '</div>'
    +   (voices.length ? '' : '<p class="note">'+h.esc(h.t('voiceNone'))+'</p>')
    + '</details>'
    + '</div>'

    + '<div class="panel"><h2>'+h.esc(h.t('setReset'))+'</h2>'
    + '<p class="note">'+h.esc(h.t('setResetD'))+'</p>'
    + '<button class="btn" id="resetBtn" type="button" style="border-style:dashed;background:var(--orange-t)">'
    + CAL.ico('retry',22,true)+' '+h.esc(CAL.vars.resetArmed ? h.t('confirmRst') : h.t('startover'))+'</button>'
    + '</div>'
    + '</section>';

  var app = CAL.vars.app;
  app.querySelectorAll('[data-prof]').forEach(function(b){
    b.addEventListener('click', function(){
      var i = parseInt(b.getAttribute('data-prof'),10);
      if (i !== CAL.ui.profile){ CAL.ui.profile = i; h.savePrefs(); h.loadState(); settings.render(); }
      CAL.sfx.select();
    });
  });

  function wireToggle(id, get, set){
    h.$(id).addEventListener('click', function(){
      set(!get());
      h.savePrefs();
      settings.render();
    });
  }
  wireToggle('setSound', function(){ return CAL.ui.sound; }, function(v){
    CAL.ui.sound = v; if (!v) h.stopSpeech(); shell.updateBar();
  });
  wireToggle('setCalm', function(){ return CAL.ui.calm; }, function(v){
    CAL.ui.calm = v; document.body.classList.toggle('calm', v); if (v) shell.clearFx(); shell.updateBar();
  });
  wireToggle('setLang', function(){ return CAL.ui.lang===1; }, function(v){
    CAL.ui.lang = v ? 1 : 0; shell.updateBar(); shell.renderNav();
  });
  wireToggle('setUnlock', function(){ return CAL.ui.unlockAll; }, function(v){
    CAL.ui.unlockAll = v;
  });

  var SAMPLE = 'Today is the first of June! Great job!';
  function voicePreview(){ h.speak(SAMPLE, 'story'); }
  var ss = h.$('selSpeed');
  if (ss) ss.addEventListener('change', function(){
    CAL.ui.speed = this.value === '1' ? 1 : 0; h.savePrefs(); voicePreview();
  });
  var sv = h.$('selVoice');
  if (sv) sv.addEventListener('change', function(){
    CAL.ui.voice = this.value; h.savePrefs(); voicePreview();
  });
  var vp = h.$('voicePrev');
  if (vp) vp.addEventListener('click', voicePreview);
  /* Chrome lists voices asynchronously — refresh the picker once more */
  if (!voices.length){
    setTimeout(function(){
      if (!document.getElementById('selVoice')) return;
      var more = h.voices();
      if (more.length) settings.render();
    }, 700);
  }

  h.$('resetBtn').addEventListener('click', function(){    if (!CAL.vars.resetArmed){
      CAL.vars.resetArmed = true;
      this.innerHTML = CAL.ico('retry',22,true)+' '+h.esc(h.t('confirmRst'));
      return;
    }
    CAL.vars.resetArmed = false;
    CAL.state.stars = 0; CAL.state.earned = 0;
    CAL.state.lessons = (function(){ var o={}; D.ORDER.forEach(function(id){ o[id]={stars:0,plays:0}; }); return o; })();
    CAL.state.shop = {owned:{}, theme:'classic', hat:'none'};
    CAL.state.stats = {answers:0, correct:0, wrong:0, plays:0, perfect:0};
    CAL.state.activity = {};
    /* days played stays (we never punish or erase history) — and since the
       child is here today, today's streak stays alive with it */
    CAL.state.streak = {cur:1, best:1, last:h.today()};
    CAL.store.apply();
    /* days played stays: we never punish or erase history */
    try { localStorage.removeItem(h.storeKey()); } catch(e){}
    h.saveState();
    shell.updateBar();
    settings.render();
    shell.toast(h.t('resetDone'));
  });
};
})(window.CAL);
