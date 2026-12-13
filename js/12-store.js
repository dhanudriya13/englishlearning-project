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
  document.body.classList.remove('theme-sunset','theme-ocean','theme-bubblegum','theme-forest','theme-galaxy');
  if (sh.theme && sh.theme !== 'classic'){
    var ok = D.SHOP.themes.some(function(t){ return t.id === sh.theme; });
    if (ok) document.body.classList.add('theme-' + sh.theme);
  }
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
  return '<div class="shopcard'+(inUse?' equipped':'')+'">'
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
    + '<div class="shopgrid">'+D.SHOP.themes.map(themeCard).join('')+'</div>'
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
