/* 12-store.js — spend stars on themes and Cali hats.
   Guardrails: buying is always a deliberate, confirmed choice; stars are
   re-earnable by replaying; owned items are free to re-equip forever;
   "not enough stars" is a gentle nudge, never a red error. */
(function(CAL){
'use strict';
var D = CAL.D, h = CAL.h, shell = CAL.shell;
var store = CAL.store = {};

store.apply = function(){
  var sh = CAL.state.shop;
  D.SHOP.themes.forEach(function(t){ document.body.classList.remove('theme-' + t.id); });
  var active = null;
  if (sh.theme && sh.theme !== 'classic'){
    D.SHOP.themes.forEach(function(t){ if (t.id === sh.theme) active = t; });
    if (active) document.body.classList.add('theme-' + sh.theme);
  }
  var seasonal = !!(active && active.season);
  document.body.classList.toggle('has-season', seasonal);
  store.seasonFx(seasonal ? active.id : null);
};

/* Seasonal ambience: falling snow / petals / leaves or rising summer bubbles.
   Pure decoration (aria-hidden, pointer-events none): CSS hides the whole
   layer in Calm mode and under prefers-reduced-motion. */
store.seasonFx = function(season){
  var old = document.querySelector('.season-fx');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  if (!season) return;
  var html = '';
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }
  function span(cls, o, inner){
    var st = 'left:' + rnd(0, 100).toFixed(2) + 'vw;width:' + o.size.toFixed(1) + 'px;height:' + o.size.toFixed(1) + 'px'
           + ';--dur:' + o.dur.toFixed(2) + 's;--delay:' + (-rnd(0, o.dur)).toFixed(2) + 's'
           + ';--drift:' + rnd(-(o.drift || 60), (o.drift || 60)).toFixed(0) + 'px'
           + ';--rot:' + rnd(o.rotMin || 0, o.rotMax || 0).toFixed(0) + 'deg;--op:' + rnd(o.opMin, o.opMax).toFixed(2);
    if (o.color) st += ';--c:' + o.color;
    return '<span class="sf ' + cls + '" style="' + st + '">' + (inner || '') + '</span>';
  }
  var i, dur, size;
  if (season === 'winter'){
    for (i = 0; i < 21; i++){
      dur = rnd(10, 19); size = rnd(5, 10);
      html += span('sf-dot', { size:size, dur:dur, drift:55, opMin:.5, opMax:.9 });
    }
    for (i = 0; i < 9; i++){
      dur = rnd(13, 23); size = rnd(14, 26);
      html += span('sf-flake', { size:size, dur:dur, drift:70, rotMin:120, rotMax:360, opMin:.45, opMax:.8 }, CAL.ico('snowflake', 24, true));
    }
  } else if (season === 'spring'){
    var pinks = ['#f6a5c2','#f7b8c9','#fbd3df','#f3a6c8'];
    for (i = 0; i < 15; i++){
      dur = rnd(8, 15); size = rnd(9, 16);
      html += span('sf-petal', { size:size, dur:dur, drift:90, rotMin:180, rotMax:540, opMin:.65, opMax:.95, color:pick(pinks) });
    }
    for (i = 0; i < 7; i++){
      dur = rnd(11, 18); size = rnd(15, 23);
      html += span('sf-bloom', { size:size, dur:dur, drift:75, rotMin:120, rotMax:300, opMin:.6, opMax:.85 }, CAL.ico('flower', 22, true));
    }
  } else if (season === 'summer'){
    for (i = 0; i < 20; i++){
      dur = rnd(9, 17); size = rnd(9, 28);
      html += span('sf-bubble', { size:size, dur:dur, drift:45, opMin:.45, opMax:.85 });
    }
  } else if (season === 'autumn'){
    var leaves = ['#e98f50','#d99a36','#c96a3a','#e7b25a','#c8553d'];
    for (i = 0; i < 17; i++){
      dur = rnd(8, 15); size = rnd(10, 18);
      html += span('sf-leaf', { size:size, dur:dur, drift:95, rotMin:240, rotMax:720, opMin:.65, opMax:.9, color:pick(leaves) });
    }
    for (i = 0; i < 7; i++){
      dur = rnd(10, 18); size = rnd(15, 24);
      html += span('sf-maple', { size:size, dur:dur, drift:80, rotMin:180, rotMax:420, opMin:.6, opMax:.85 }, CAL.ico('maple', 22, true));
    }
  }
  var layer = document.createElement('div');
  layer.className = 'season-fx season-fx-' + season;
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = html;
  document.body.appendChild(layer);
};

function owned(id){ return !!CAL.state.shop.owned[id]; }

function themeCard(t){
  var nm = t.nm[CAL.ui.lang];
  var inUse = CAL.state.shop.theme === t.id;
  var priceLine;
  if (t.price === 0)       priceLine = CAL.ico('star',16,true)+' '+h.esc(h.t('free'));
  else if (inUse)          priceLine = CAL.ico('check',16,true)+' '+h.esc(h.t('inUse'));
  else if (owned('th_'+t.id)) priceLine = CAL.ico('check',16,true)+' '+h.esc(h.t('ownedLbl'));
  else                     priceLine = CAL.ico('star',16,true)+' '+t.price;
  var btn = inUse
    ? '<button class="btn" type="button" disabled>'+h.esc(h.t('inUse'))+'</button>'
    : (t.price === 0 || owned('th_'+t.id))
      ? '<button class="btn secondary" type="button" data-equip-theme="'+t.id+'">'+h.esc(h.t('use'))+'</button>'
      : '<button class="btn primary" type="button" data-buy-theme="'+t.id+'">'+h.esc(h.t('buy'))+' '+t.price+'</button>';
  var badge = (t.season && t.ico) ? '<span class="sbadge" aria-hidden="true">'+CAL.ico(t.ico,20,true)+'</span>' : '';
  return '<div class="shopcard'+(inUse?' equipped':'')+(t.season?' season':'')+'">'
    + badge
    + '<span class="svis"><span class="dots" aria-hidden="true">'
    +   '<span class="sd" style="background:'+t.sw[0]+'"></span>'
    +   '<span class="sd" style="background:'+t.sw[1]+'"></span>'
    +   '<span class="sd" style="background:'+t.sw[2]+'"></span></span></span>'
    + '<span class="sname">'+h.esc(nm)+'</span>'
    + '<span class="sprc">'+priceLine+'</span>'
    + btn + '</div>';
}
function hatCard(t){
  var nm = t.nm[CAL.ui.lang];
  var key = 'hat_'+t.id;
  var inUse = CAL.state.shop.hat === t.id;
  var priceLine;
  if (t.price === 0)       priceLine = CAL.ico('star',16,true)+' '+h.esc(h.t('free'));
  else if (inUse)          priceLine = CAL.ico('check',16,true)+' '+h.esc(h.t('inUse'));
  else if (owned(key))     priceLine = CAL.ico('check',16,true)+' '+h.esc(h.t('ownedLbl'));
  else                     priceLine = CAL.ico('star',16,true)+' '+t.price;
  var btn = inUse
    ? '<button class="btn" type="button" disabled>'+h.esc(h.t('inUse'))+'</button>'
    : (t.price === 0 || owned(key))
      ? '<button class="btn secondary" type="button" data-equip-hat="'+t.id+'">'+h.esc(h.t('use'))+'</button>'
      : '<button class="btn primary" type="button" data-buy-hat="'+t.id+'">'+h.esc(h.t('buy'))+' '+t.price+'</button>';
  return '<div class="shopcard'+(inUse?' equipped':'')+'">'
    + '<span class="svis">'+CAL.mascot('idle', 84, nm, t.id)+'</span>'
    + '<span class="sname">'+h.esc(nm)+'</span>'
    + '<span class="sprc">'+priceLine+'</span>'
    + btn + '</div>';
}

store.render = function(){
  shell.updateBar();
  var st = CAL.state;
  h.$('app').innerHTML =
      '<section class="screen">'
    + '<div class="home-head"><div class="txt">'
    +   '<h1 id="pageTitle" tabindex="-1">'+CAL.ico('shop',30,true)+' '+h.esc(h.t('tabStore'))+'</h1>'
    +   '<p class="tagline">'+h.esc(h.t('storeNote'))+'</p></div>'
    +   CAL.mascot('hello', 152, 'Cali')
    + '</div>'
    + '<div class="shop-balance">'
    +   '<span class="pill gold">'+CAL.ico('star',20,true)+' <span class="num">'+st.stars+'</span> <span class="lbl">'+h.esc(h.t('stars'))+'</span></span>'
    + '</div>'
    + '<p class="progress">'+h.esc(h.tf('spendable',{a:st.stars}))+' &nbsp;·&nbsp; '+h.esc(h.tf('earnedTotal',{a:st.earned}))+'</p>'
    + '<h2 class="sec">'+h.esc(h.t('shopThemes'))+'</h2>'
    + '<div class="shopgrid">'+D.SHOP.themes.filter(function(t){ return !t.season; }).map(themeCard).join('')+'</div>'
    + '<h2 class="sec">'+h.esc(h.t('shopSeasons'))+'</h2>'
    + '<div class="shopgrid">'+D.SHOP.themes.filter(function(t){ return t.season; }).map(themeCard).join('')+'</div>'
    + '<h2 class="sec">'+h.esc(h.t('shopHats'))+'</h2>'
    + '<div class="shopgrid">'+D.SHOP.hats.map(hatCard).join('')+'</div>'
    + '</section>';

  var app = CAL.vars.app;

  function buy(item, kind, key){
    var nm = item.nm[CAL.ui.lang];
    var bal = CAL.state.stars;
    if (item.price > bal){
      shell.toast(h.tf('notEnough',{a:bal}));
      CAL.sfx.tryagain();
      return;
    }
    shell.confirm({
      title: h.tf('buyQ',{n:nm, p:item.price}),
      note:  h.tf('buyNote',{a:bal-item.price}),
      primary: h.tf('buyOk',{p:item.price}),
      secondary: h.t('cancelBtn'),
      onOk: function(){
        CAL.state.stars -= item.price;
        CAL.state.shop.owned[key] = true;
        if (kind === 'theme') CAL.state.shop.theme = item.id;
        else                  CAL.state.shop.hat   = item.id;
        h.saveState();
        store.apply();
        CAL.sfx.complete();
        shell.confettiBurst(Math.round(window.innerWidth/2), Math.round(window.innerHeight*0.35));
        shell.toast(h.tf('boughtIt',{n:nm}));
        store.render();
      }
    });
  }
  function equip(kind, id){
    if (kind === 'theme') CAL.state.shop.theme = id;
    else                  CAL.state.shop.hat   = id;
    h.saveState();
    store.apply();
    CAL.sfx.select();
    store.render();
  }

  app.querySelectorAll('[data-buy-theme]').forEach(function(b){
    b.addEventListener('click', function(){
      var t = find(D.SHOP.themes, b.getAttribute('data-buy-theme'));
      buy(t, 'theme', 'th_'+t.id);
    });
  });
  app.querySelectorAll('[data-equip-theme]').forEach(function(b){
    b.addEventListener('click', function(){ equip('theme', b.getAttribute('data-equip-theme')); });
  });
  app.querySelectorAll('[data-buy-hat]').forEach(function(b){
    b.addEventListener('click', function(){
      var t = find(D.SHOP.hats, b.getAttribute('data-buy-hat'));
      buy(t, 'hat', 'hat_'+t.id);
    });
  });
  app.querySelectorAll('[data-equip-hat]').forEach(function(b){
    b.addEventListener('click', function(){ equip('hat', b.getAttribute('data-equip-hat')); });
  });
};
function find(list, id){
  var r = null;
  list.forEach(function(x){ if (x.id === id) r = x; });
  return r;
}
})(window.CAL);
