/* 07-birthday.js — My Birthday screen */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, S = CAL.screens;

S.renderBirthday = function(focusSel){
  CAL.vars.current = { name:'bday' };
  var birthday = CAL.vars.birthday;
  var mOpts = D.MONTHS.map(function(m,i){ return '<option value="'+i+'"'+(i===birthday.m?' selected':'')+'>'+m+'</option>'; }).join('');
  var maxD = D.MONTH_LEN[birthday.m];
  if (birthday.d > maxD) birthday.d = maxD;
  var dOpts = '';
  for (var d=1; d<=maxD; d++){
    dOpts += '<option value="'+d+'"'+(d===birthday.d?' selected':'')+'>'+D.oForm(d)+'</option>';
  }
  var sayText = 'My birthday is in '+D.MONTHS[birthday.m]+'. It is on the '+D.ORD[birthday.d]+' of '+D.MONTHS[birthday.m]+'.';

  h.render(
    '<section class="screen">'
    + '<h1 id="pageTitle" tabindex="-1"><span class="hico">'+CAL.ico('cake',34,true)+'</span> '+h.t('bdayTitle')+'</h1>'
    + '<div class="bdayform">'
    +   '<span class="field"><label for="selM">'+h.t('month')+'</label><select id="selM">'+mOpts+'</select></span>'
    +   '<span class="field"><label for="selD">'+h.t('day')+'</label><select id="selD">'+dOpts+'</select></span>'
    + '</div>'
    + '<div class="bdaycard pop">'
    +   CAL.ico(D.MONTH_ICO[birthday.m], 72)
    +   '<div class="numbig" style="font-size:clamp(2.2rem,10vw,3.4rem)">'+birthday.d+'<span class="sup">'+D.oSuffix(birthday.d)+'</span></div>'
    +   '<p class="sent">My birthday is in <b>'+D.MONTHS[birthday.m]+'</b>.</p>'
    +   '<p class="sent">It is on <b>'+D.oForm(birthday.d)+' '+D.MONTHS[birthday.m]+'</b>.</p>'
    + '</div>'
    + '<div class="row center">'
    +   '<button class="btn primary" id="sayBtn" type="button">'+h.esc(h.t('sayit'))+'</button>'
    +   '<button class="btn" id="mapBtn" type="button">'+h.esc(h.t('backmap'))+'</button>'
    + '</div></section>', focusSel || 'pageTitle');

  h.$('selM').addEventListener('change', function(e){ birthday.m = parseInt(e.target.value,10); S.renderBirthday('selM'); });
  h.$('selD').addEventListener('change', function(e){ birthday.d = parseInt(e.target.value,10); S.renderBirthday('selD'); });
  h.$('sayBtn').addEventListener('click', function(){ h.speak(sayText); });
  h.$('mapBtn').addEventListener('click', S.renderHome);
};

})(window.CAL);
