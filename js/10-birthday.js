/* 10-birthday.js — My Birthday activity (inside the lesson player).
   Chooses a month + date (February allows 29), shows the two sentences,
   reads the date as an ordinal word, and has one friendly "I did it!"
   button that ends the lesson. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h;
var birthday = CAL.birthday = {};

if (!CAL.vars.birthday) CAL.vars.birthday = {m:0, d:1};

birthday.mount = function(stage, ctx){
  var bd = CAL.vars.birthday;
  var finished = false;

  function sayText(){
    return 'My birthday is in '+D.MONTHS[bd.m]+'. It is on the '+D.ORD[bd.d]+' of '+D.MONTHS[bd.m]+'.';
  }
  function draw(){
    h.preload([sayText()]);
    stage.innerHTML =
        '<div style="width:100%;display:flex;flex-direction:column;align-items:center">'
      + CAL.mascot('hello', 104, 'Cali')
      + '<h2 class="pl-q" style="margin:6px 0 2px">'+CAL.ico('cake',28,true)+' '+h.esc(h.t('bdayTitle'))+'</h2>'
      + '<p class="pl-sub">'+h.esc(h.t('bdaySub'))+'</p>'
      + '<div class="bdayform">'
      +   '<span class="field"><label for="selM">'+h.t('month')+'</label>'
      +     '<select id="selM">'+D.MONTHS.map(function(m,i){
              return '<option value="'+i+'"'+(i===bd.m?' selected':'')+'>'+m+'</option>'; }).join('')+'</select></span>'
      +   '<span class="field"><label for="selD">'+h.t('day')+'</label>'
      +     '<select id="selD">'+(function(){
              var s=''; for (var d=1; d<=D.MONTH_LEN[bd.m]; d++)
                s += '<option value="'+d+'"'+(d===bd.d?' selected':'')+'>'+D.oForm(d)+'</option>';
              return s; })()+'</select></span>'
      + '</div>'
      + '<div class="bdaycard pop">'
      +   CAL.ico(D.MONTH_ICO[bd.m], 72)
      +   '<div class="numbig" style="font-size:clamp(2.2rem,10vw,3.4rem)">'+bd.d+'<span class="sup">'+D.oSuffix(bd.d)+'</span></div>'
      +   '<p class="sent">My birthday is in <b>'+D.MONTHS[bd.m]+'</b>.</p>'
      +   '<p class="sent">It is on <b>'+D.oForm(bd.d)+' '+D.MONTHS[bd.m]+'</b>.</p>'
      + '</div>'
      + '<div class="row">'
      +   '<button class="btn secondary" id="sayBtn" type="button">'+CAL.ico('speaker',22,true)+' '+h.esc(h.t('sayit'))+'</button>'
      +   '<button class="btn primary" id="didBtn" type="button">'+CAL.ico('check',24,true)+' '+h.esc(h.t('iDidIt'))+'</button>'
      + '</div></div>';

    h.$('selM').addEventListener('change', function(e){
      bd.m = parseInt(e.target.value,10);
      if (bd.d > D.MONTH_LEN[bd.m]) bd.d = D.MONTH_LEN[bd.m];
      draw(); CAL.sfx.tap();
    });
    h.$('selD').addEventListener('change', function(e){
      bd.d = parseInt(e.target.value,10);
      draw(); CAL.sfx.tap();
    });
    h.$('sayBtn').addEventListener('click', function(){ h.speak(sayText(), 'story'); });
    h.$('didBtn').addEventListener('click', function(){
      if (finished) return;
      finished = true;
      h.speak(sayText());
      ctx.finish(true);
    });
  }
  draw();
  setTimeout(function(){ var s=h.$('selM'); if(s) s.focus(); }, 30);

  return { kind:'activity', auto:true, say:'My birthday. When is your birthday?' };
};
})(window.CAL);
