/* 02-icons.js — inline SVG pictogram set (replaces emoji as the main illustrations).
   Style rules: 64x64 viewBox, 4px round ink strokes, max two pastel fills,
   one clear concept per symbol — modeled on AAC/PECS pictogram practice.
   CAL.ico(key, size, hide): hide=true strips the label (use next to duplicate text). */
(function(CAL){
'use strict';
var I = CAL.I = {};

function P(inner, label, size, hide, key){
  if (hide) {
    return '<svg class="ic ic-'+key+'" viewBox="0 0 64 64" width="'+size+'" height="'+size+
           '" role="presentation" aria-hidden="true" focusable="false">'+inner+'</svg>';
  }
  return '<svg class="ic ic-'+key+'" viewBox="0 0 64 64" width="'+size+'" height="'+size+
         '" role="img" aria-label="'+label+'"><title>'+label+'</title>'+inner+'</svg>';
}

var INK = 'stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';

var ICONS = {
  /* days — Indonesian weekday symbols: Minggu=sun, Senin=moon, Selasa=fire,
     Rabu=water, Kamis=thunder, Jumat=iron, Saturday=earth */
  sun:'<circle cx="32" cy="32" r="13" fill="#ffd43b" '+INK+'/>'+
      '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">'+
      '<path d="M32 5v8M32 51v8M5 32h8M51 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"/></g>',
  moon:'<path d="M40 6a26 26 0 1 0 18 45A21 21 0 0 1 40 6z" fill="#d0bfff" '+INK+'/>'+
       '<path d="M50 10l1.6 3.6 3.6 1.6-3.6 1.6L50 20.4l-1.6-3.6-3.6-1.6 3.6-1.6z" fill="#ffd43b" stroke="none"/>',
  fire:'<path d="M32 5c4 9 14 14 14 26a14 14 0 0 1-28 0c0-7 3-10 7-17 1 5 3 7 5 8-1-6-1-11 2-17z" fill="#ffa94d" '+INK+'/>'+
       '<path d="M32 41c3 3 4 5 4 8a4 4 0 0 1-8 0c0-3 1-5 4-8z" fill="#ffd43b" stroke="none"/>',
  water:'<path d="M32 6C23 18 17 25 17 35a15 15 0 0 0 30 0C47 25 41 18 32 6z" fill="#74c0fc" '+INK+'/>'+
        '<path d="M25 37a7 7 0 0 0 4 6" fill="none" stroke="#e7f5ff" stroke-width="4" stroke-linecap="round"/>',
  thunder:'<path d="M38 4L14 34h13L22 60l28-34H36z" fill="#ffd43b" '+INK+'/>',
  iron:'<path d="M32 8l18 10v24L32 52 14 42V18z" fill="#ced4da" '+INK+'/>'+
       '<circle cx="32" cy="30" r="8" fill="#fff" '+INK+'/>',
  earth:'<circle cx="32" cy="32" r="22" fill="#74c0fc" '+INK+'/>'+
        '<path d="M14 26q7-8 14-2t-3 9-11-7z" fill="#69db7c" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'+
        '<path d="M34 38q9-4 13 3t-9 8-4-11z" fill="#69db7c" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',

  /* months */
  fireworks:'<circle cx="32" cy="32" r="7" fill="#ffd43b" '+INK+'/>'+
      '<g fill="none" stroke="#f783ac" stroke-width="4" stroke-linecap="round">'+
      '<path d="M32 4v10M32 50v10M4 32h10M50 32h10M13 13l7 7M44 44l7 7M51 13l-7 7M20 44l-7 7"/></g>',
  heart:'<path d="M32 52S12 40 12 26a10 10 0 0 1 20-4 10 10 0 0 1 20 4c0 14-20 26-20 26z" fill="#ff8fab" '+INK+'/>',
  tulip:'<path d="M22 30c0-12 3-18 10-24 7 6 10 12 10 24a10 10 0 0 1-20 0z" fill="#faa2c1" '+INK+'/>'+
        '<path d="M32 40v18" fill="none" stroke="currentColor" stroke-width="4"/>'+
        '<path d="M32 52c-8 0-11-4-12-9 7-1 11 2 12 9z" fill="#69db7c" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  rain:'<path d="M17 38h30a9 9 0 0 0 1-18 13 13 0 0 0-25-2 8 8 0 0 0-6 20z" fill="#f1f3f5" '+INK+'/>'+
       '<g fill="none" stroke="#4dabf7" stroke-width="4" stroke-linecap="round">'+
       '<path d="M22 44l-3 9M32 44l-3 9M42 44l-3 9"/></g>',
  hibiscus:'<g fill="#ff8787" stroke="currentColor" stroke-width="3">'+
      '<circle cx="32" cy="12" r="9"/><circle cx="47" cy="21" r="9"/><circle cx="42" cy="39" r="9"/><circle cx="22" cy="39" r="9"/><circle cx="17" cy="21" r="9"/></g>'+
      '<circle cx="32" cy="27" r="6" fill="#ffd43b" '+INK+'/>',
  sun2:'<circle cx="32" cy="32" r="13" fill="#ff9f43" '+INK+'/>'+
      '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">'+
      '<path d="M32 5v8M32 51v8M5 32h8M51 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"/></g>',
  melon:'<path d="M8 30a24 24 0 0 0 48 0z" fill="#ff8787" '+INK+'/>'+
        '<path d="M8 30a24 24 0 0 0 48 0" fill="none" stroke="#69db7c" stroke-width="7"/>'+
        '<g fill="currentColor"><circle cx="24" cy="36" r="2"/><circle cx="32" cy="42" r="2"/><circle cx="40" cy="36" r="2"/></g>',
  kite:'<path d="M32 6l17 18-17 22L15 24z" fill="#74c0fc" '+INK+'/>'+
       '<path d="M32 6v40M15 24h34" fill="none" stroke="currentColor" stroke-width="3"/>'+
       '<path d="M32 46c-6 4 2 7-3 10" fill="none" stroke="#f783ac" stroke-width="4" stroke-linecap="round"/>',
  book:'<path d="M10 14h16a6 6 0 0 1 6 6v28a6 6 0 0 0-6-6H10z" fill="#a5d8ff" '+INK+'/>'+
       '<path d="M54 14H38a6 6 0 0 0-6 6v28a6 6 0 0 1 6-6h16z" fill="#d0ebff" '+INK+'/>',
  pumpkin:'<ellipse cx="32" cy="38" rx="22" ry="16" fill="#ff922b" '+INK+'/>'+
          '<path d="M22 26c-5 6-5 18 0 24M42 26c5 6 5 18 0 24" fill="none" stroke="currentColor" stroke-width="3"/>'+
          '<path d="M32 22c-2-6 1-9 5-11" fill="none" stroke="#69db7c" stroke-width="5" stroke-linecap="round"/>',
  turkey:'<path d="M10 40a22 22 0 0 1 44 0z" fill="#ffa94d" '+INK+'/>'+
         '<g fill="none" stroke="currentColor" stroke-width="3">'+
         '<path d="M32 40L20 26M32 40l-6-14M32 40V24M32 40l6-14M32 40l12-14"/></g>'+
         '<circle cx="32" cy="42" r="9" fill="#e8590c" '+INK+'/>'+
         '<circle cx="38" cy="26" r="6" fill="#e8590c" '+INK+'/>'+
         '<path d="M44 26l5-2-2 4z" fill="#ffd43b" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'+
         '<circle cx="39" cy="25" r="1.6" fill="currentColor"/>'+
         '<g fill="none" stroke="currentColor" stroke-width="4"><path d="M29 51l-2 6M35 51l2 6"/></g>',
  gift:'<rect x="12" y="26" width="40" height="26" rx="4" fill="#b197fc" '+INK+'/>'+
       '<rect x="8" y="16" width="48" height="12" rx="4" fill="#9775fa" '+INK+'/>'+
       '<path d="M32 16v36" fill="none" stroke="currentColor" stroke-width="4"/>'+
       '<path d="M32 16c-4-10-16-8-12-1 2 4 8 3 12 1 4-10 16-8 12-1-2 4-8 3-12 1z" fill="#ffd43b" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  calendar:'<rect x="8" y="12" width="48" height="44" rx="6" fill="#fff" '+INK+'/>'+
           '<path d="M8 24h48" fill="none" stroke="currentColor" stroke-width="4"/>'+
           '<path d="M20 6v10M44 6v10" fill="none" stroke="currentColor" stroke-width="4"/>'+
           '<g fill="#4dabf7"><circle cx="20" cy="34" r="3"/><circle cx="32" cy="34" r="3"/><circle cx="44" cy="34" r="3"/><circle cx="20" cy="46" r="3"/><circle cx="32" cy="46" r="3"/></g>'+
           '<circle cx="44" cy="46" r="4.5" fill="#ff6b6b"/>',
  sprout:'<path d="M32 58V28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'+
         '<path d="M32 40c-9 0-14-5-15-14 9-1 14 4 15 14z" fill="#69db7c" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'+
         '<path d="M32 34c9 0 14-5 15-14-9-1-14 4-15 14z" fill="#95d5b2" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  flower:'<g fill="#ff8fab" stroke="currentColor" stroke-width="3">'+
      '<circle cx="32" cy="16" r="7"/><circle cx="45" cy="24" r="7"/><circle cx="40" cy="39" r="7"/><circle cx="24" cy="39" r="7"/><circle cx="19" cy="24" r="7"/></g>'+
      '<circle cx="32" cy="28" r="6" fill="#ffd43b" '+INK+'/>'+
      '<path d="M32 35v23M32 48c6 0 9-3 10-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',

  /* lessons & games */
  badge1:'<rect x="6" y="16" width="52" height="32" rx="8" fill="#a5d8ff" '+INK+'/>'+
         '<text x="32" y="39" font-size="19" text-anchor="middle" fill="#17324d" stroke="none" font-family="Fredoka,sans-serif" font-weight="700">1-10</text>',
  badge2:'<rect x="6" y="16" width="52" height="32" rx="8" fill="#99e9f2" '+INK+'/>'+
         '<text x="32" y="39" font-size="17" text-anchor="middle" fill="#17324d" stroke="none" font-family="Fredoka,sans-serif" font-weight="700">11-20</text>',
  badge3:'<rect x="6" y="16" width="52" height="32" rx="8" fill="#d0bfff" '+INK+'/>'+
         '<text x="32" y="39" font-size="17" text-anchor="middle" fill="#17324d" stroke="none" font-family="Fredoka,sans-serif" font-weight="700">21-31</text>',
  ladder:'<g fill="none" stroke="#ff922b" stroke-width="6" stroke-linecap="round"><path d="M20 4v56M44 4v56"/></g>'+
         '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M20 14h24M20 26h24M20 38h24M20 50h24"/></g>',
  train:'<rect x="8" y="20" width="26" height="18" rx="4" fill="#4dabf7" '+INK+'/>'+
        '<path d="M34 38V26h14l6 7v5z" fill="#74c0fc" '+INK+'/>'+
        '<rect x="13" y="25" width="12" height="8" rx="2" fill="#d0ebff" stroke="currentColor" stroke-width="3"/>'+
        '<circle cx="18" cy="45" r="6" fill="#fff" '+INK+'/>'+
        '<circle cx="44" cy="45" r="6" fill="#fff" '+INK+'/>'+
        '<circle cx="50" cy="12" r="4" fill="#e9ecef" stroke="currentColor" stroke-width="3"/>',
  lock:'<rect x="14" y="28" width="36" height="26" rx="6" fill="#ffd43b" '+INK+'/>'+
       '<path d="M22 28v-6a10 10 0 0 1 20 0v6" fill="none" stroke="currentColor" stroke-width="4"/>'+
       '<circle cx="32" cy="39" r="4" fill="currentColor"/><path d="M32 42v6" fill="none" stroke="currentColor" stroke-width="4"/>',
  'lock-open':'<rect x="14" y="28" width="36" height="26" rx="6" fill="#ffd43b" '+INK+'/>'+
       '<path d="M22 28v-6a10 10 0 0 1 20-4" fill="none" stroke="currentColor" stroke-width="4"/>'+
       '<circle cx="32" cy="39" r="4" fill="currentColor"/><path d="M32 42v6" fill="none" stroke="currentColor" stroke-width="4"/>'+
       '<path d="M48 8l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#69db7c" stroke="none"/>',
  cake:'<path d="M12 32h40v12a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#ffc9c9" '+INK+'/>'+
       '<rect x="16" y="20" width="32" height="12" rx="3" fill="#fff0f6" '+INK+'/>'+
       '<path d="M32 20v-7" fill="none" stroke="currentColor" stroke-width="4"/>'+
       '<ellipse cx="32" cy="8" rx="3" ry="5" fill="#ff9f43" stroke="currentColor" stroke-width="3"/>',
  balloon:'<ellipse cx="32" cy="24" rx="14" ry="17" fill="#ff8787" '+INK+'/>'+
          '<path d="M29 41l3 4 3-4z" fill="#ff8787" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'+
          '<path d="M32 45c-5 5 4 8-1 13" fill="none" stroke="currentColor" stroke-width="3"/>',
  tap:'<rect x="8" y="12" width="48" height="44" rx="6" fill="#fff" '+INK+'/>'+
      '<path d="M8 24h48" fill="none" stroke="currentColor" stroke-width="4"/>'+
      '<circle cx="26" cy="40" r="10" fill="#ffd43b" '+INK+'/>'+
      '<path d="M40 36l16 12-7 2 4 8-4 2-4-8-5 5z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  onin:'<rect x="12" y="32" width="40" height="24" rx="5" fill="#d0bfff" '+INK+'/>'+
       '<path d="M32 48s-8-4.5-8-9.5a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 9.5-8 10.5z" fill="#ff8fab" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'+
       '<path d="M32 8l3.5 7 7.5 1-5.5 5.4 1.3 7.6L32 25l-6.8 4 1.3-7.6L21 16l7.5-1z" fill="#ffd43b" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',

  /* profiles */
  lion:'<g fill="#e8890c" stroke="currentColor" stroke-width="3">'+
       '<circle cx="32" cy="8" r="5"/><circle cx="47" cy="15" r="5"/><circle cx="54" cy="30" r="5"/><circle cx="47" cy="45" r="5"/><circle cx="32" cy="52" r="5"/><circle cx="17" cy="45" r="5"/><circle cx="10" cy="30" r="5"/><circle cx="17" cy="15" r="5"/></g>'+
       '<circle cx="32" cy="30" r="18" fill="#f08c00" '+INK+'/>'+
       '<circle cx="32" cy="32" r="13" fill="#ffd8a8" '+INK+'/>'+
       '<g fill="currentColor"><circle cx="27" cy="29" r="1.8"/><circle cx="37" cy="29" r="1.8"/></g>'+
       '<path d="M32 34l-3-3h6z" fill="#e8590c" stroke="none"/>'+
       '<path d="M32 36v3m-3 0c1 2 5 2 6 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  elephant:'<circle cx="15" cy="28" r="11" fill="#adb5bd" '+INK+'/>'+
           '<circle cx="49" cy="28" r="11" fill="#adb5bd" '+INK+'/>'+
           '<circle cx="32" cy="28" r="15" fill="#ced4da" '+INK+'/>'+
           '<path d="M32 42c0 9-1 12 2 15 3 3 7 1 7-3" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'+
           '<g fill="currentColor"><circle cx="26" cy="26" r="1.8"/><circle cx="38" cy="26" r="1.8"/></g>',
  rabbit:'<g fill="#fff" stroke="currentColor" stroke-width="4">'+
         '<ellipse cx="23" cy="16" rx="6" ry="14"/><ellipse cx="41" cy="16" rx="6" ry="14"/></g>'+
         '<g fill="#ffc9c9" stroke="none"><ellipse cx="23" cy="17" rx="2.6" ry="9"/><ellipse cx="41" cy="17" rx="2.6" ry="9"/></g>'+
         '<circle cx="32" cy="44" r="16" fill="#fff" '+INK+'/>'+
         '<g fill="currentColor"><circle cx="26" cy="41" r="1.8"/><circle cx="38" cy="41" r="1.8"/></g>'+
         '<path d="M32 46l-3-3h6z" fill="#faa2c1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'+
         '<path d="M32 48v3m-3 0c1 2 5 2 6 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
};

var LABELS = {
  sun:'sun', moon:'crescent moon', fire:'fire', water:'water drop', thunder:'lightning bolt',
  iron:'metal nut', earth:'planet earth',
  fireworks:'fireworks', heart:'heart', tulip:'tulip', rain:'rain cloud', hibiscus:'hibiscus flower',
  sun2:'big sun', melon:'watermelon slice', kite:'kite', book:'open book', pumpkin:'pumpkin',
  turkey:'turkey', gift:'gift box', calendar:'calendar', sprout:'sprout', flower:'flower',
  badge1:'numbers one to ten', badge2:'numbers eleven to twenty', badge3:'numbers twenty-one to thirty-one',
  ladder:'ladder', train:'train', lock:'closed lock', 'lock-open':'open lock', cake:'birthday cake',
  balloon:'balloon', tap:'calendar with pointer', onin:'box with heart inside and star on top',
  lion:'lion', elephant:'elephant', rabbit:'rabbit'
};

I.get = function(key, size, hide){
  size = size || 40;
  var inner = ICONS[key];
  if (!inner) return '<span aria-hidden="true">❔</span>';
  return P(inner, LABELS[key] || key, size, !!hide, key);
};
CAL.ico = I.get;

})(window.CAL);
