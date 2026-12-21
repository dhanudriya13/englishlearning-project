/* 02-icons.js — inline SVG pictograms + Cali the bunny, our mascot.
   Icons: 64x64 viewBox, 4px round ink strokes, max two fills, one clear
   concept per symbol (AAC/PECS practice). Mascot: PNG poses (see below).
   CAL.ico(key,size,hide) / CAL.mascot(mood,size,label,hatOverride) */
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
     Rabu=water, Kamis=thunder, Jumat=iron, Sabtu=earth */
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
           '<circle cx="44" cy="46" r="4.5" fill="#ff9f43"/>',

  /* colors (Colors topic): one vivid ball per colour + a 4-dot topic mark.
     Each colour cue is always paired with its word in the UI, never alone. */
  red:'<circle cx="32" cy="32" r="22" fill="#e03131" '+INK+'/>',
  blue:'<circle cx="32" cy="32" r="22" fill="#1c7ed6" '+INK+'/>',
  yellow:'<circle cx="32" cy="32" r="22" fill="#fcc419" '+INK+'/>',
  green:'<circle cx="32" cy="32" r="22" fill="#37b24c" '+INK+'/>',
  colors:'<circle cx="20" cy="20" r="11" fill="#e03131" '+INK+'/>'+
         '<circle cx="44" cy="20" r="11" fill="#1c7ed6" '+INK+'/>'+
         '<circle cx="20" cy="44" r="11" fill="#fcc419" '+INK+'/>'+
         '<circle cx="44" cy="44" r="11" fill="#37b24c" '+INK+'/>',

  /* family (Family topic): four friendly faces — father, mother, boy, girl,
     told apart by hair + shirt colour. Always paired with the word. */
  father:'<path d="M12 58a20 15 0 0 1 40 0z" fill="#4c8df6" '+INK+'/>'+
         '<circle cx="32" cy="27" r="14" fill="#ffd8a8" '+INK+'/>'+
         '<path d="M18 25a14 14 0 0 1 28 0c-4-7-9-9-14-9s-10 2-14 9z" fill="#495057" '+INK+'/>'+
         '<g fill="currentColor"><circle cx="27" cy="27" r="2"/><circle cx="37" cy="27" r="2"/></g>'+
         '<path d="M27 33q5 4 10 0" fill="none" '+INK+'/>',
  mother:'<path d="M12 58a20 15 0 0 1 40 0z" fill="#f783ac" '+INK+'/>'+
         '<circle cx="32" cy="27" r="14" fill="#ffd8a8" '+INK+'/>'+
         '<circle cx="32" cy="10" r="6" fill="#8a5a44" '+INK+'/>'+
         '<path d="M18 25a14 14 0 0 1 28 0c-4-7-9-9-14-9s-10 2-14 9z" fill="#8a5a44" '+INK+'/>'+
         '<g fill="currentColor"><circle cx="27" cy="27" r="2"/><circle cx="37" cy="27" r="2"/></g>'+
         '<path d="M27 33q5 4 10 0" fill="none" '+INK+'/>',
  brother:'<path d="M14 58a18 16 0 0 1 36 0z" fill="#20c997" '+INK+'/>'+
         '<circle cx="32" cy="29" r="12" fill="#ffd8a8" '+INK+'/>'+
         '<path d="M20 27a12 12 0 0 1 24 0c-3-6-7-8-12-8s-9 2-12 8z" fill="#495057" '+INK+'/>'+
         '<g fill="currentColor"><circle cx="27" cy="29" r="2"/><circle cx="37" cy="29" r="2"/></g>'+
         '<path d="M27 34q5 4 10 0" fill="none" '+INK+'/>',
  sister:'<path d="M14 58a18 16 0 0 1 36 0z" fill="#fcc419" '+INK+'/>'+
         '<circle cx="32" cy="29" r="12" fill="#ffd8a8" '+INK+'/>'+
         '<circle cx="19" cy="24" r="5" fill="#8a5a44" '+INK+'/>'+
         '<circle cx="45" cy="24" r="5" fill="#8a5a44" '+INK+'/>'+
         '<path d="M20 27a12 12 0 0 1 24 0c-3-6-7-8-12-8s-9 2-12 8z" fill="#8a5a44" '+INK+'/>'+
         '<g fill="currentColor"><circle cx="27" cy="29" r="2"/><circle cx="37" cy="29" r="2"/></g>'+
         '<path d="M27 34q5 4 10 0" fill="none" '+INK+'/>',

  /* hobbies (Hobbies topic): one object per activity + a ball topic mark */
  hobbies:'<circle cx="32" cy="34" r="17" fill="#74c0fc" '+INK+'/>'+
          '<path d="M17 27q15 9 30 0M17 41q15-9 30 0" fill="none" '+INK+'/>',
  reading:'<path d="M8 16c8-5 16-4 24 0v32c-8-4-16-3-24 0z" fill="#a5d8ff" '+INK+'/>'+
          '<path d="M56 16c-8-5-16-4-24 0v32c8-4 16-3 24 0z" fill="#a5d8ff" '+INK+'/>'+
          '<path d="M32 16v32" fill="none" '+INK+'/>',
  singing:'<rect x="20" y="6" width="14" height="26" rx="7" fill="#f783ac" '+INK+'/>'+
          '<path d="M14 30a13 13 0 0 0 26 0" fill="none" '+INK+'/>'+
          '<path d="M27 43v8M20 52h14" fill="none" '+INK+'/>'+
          '<circle cx="46" cy="52" r="6" fill="#fcc419" '+INK+'/>'+
          '<path d="M52 52V26q7 3 9 10" fill="none" '+INK+'/>',
  drawing:'<path d="M14 58q10-6 18-2 8 4 18-6" fill="none" stroke="#4c8df6" stroke-width="4" stroke-linecap="round"/>'+
          '<path d="M26 6h12v34l-6 12-6-12z" fill="#fcc419" '+INK+'/>'+
          '<path d="M26 40h12" fill="none" '+INK+'/>',
  swimming:'<circle cx="26" cy="30" r="8" fill="#ffd8a8" '+INK+'/>'+
           '<path d="M34 32q6-12 16-10M18 35q-8 2-12 7" fill="none" '+INK+'/>'+
           '<path d="M8 44q8-7 16 0t16 0t16 0M8 54q8-7 16 0t16 0t16 0" fill="none" stroke="#4c8df6" stroke-width="4" stroke-linecap="round"/>',

  /* vegetables (Vegetables topic): one produce item each + carrot topic mark */
  carrot:'<g fill="none" stroke="#40c057" stroke-width="5" stroke-linecap="round">'+
         '<path d="M32 22V8"/><path d="M32 14q-8-2-11-8"/><path d="M32 14q8-2 11-8"/></g>'+
         '<path d="M20 22h24l-12 34z" fill="#ff922b" '+INK+'/>',
  tomato:'<circle cx="32" cy="37" r="17" fill="#e03131" '+INK+'/>'+
         '<path d="M32 22V12" fill="none" '+INK+'/>'+
         '<g fill="none" stroke="#40c057" stroke-width="5" stroke-linecap="round">'+
         '<path d="M32 22q-7-7-15-5"/><path d="M32 22q7-7 15-5"/></g>',
  corn:'<ellipse cx="32" cy="34" rx="13" ry="20" fill="#fcc419" '+INK+'/>'+
       '<g fill="none" stroke="#e8590c" stroke-width="3" stroke-linecap="round">'+
       '<path d="M24 27q8 4 16 0M23 37q9 4 18 0"/></g>'+
       '<path d="M20 48q-9-4-11-15 9 2 13 8z" fill="#69db7c" '+INK+'/>'+
       '<path d="M44 48q9-4 11-15-9 2-13 8z" fill="#69db7c" '+INK+'/>',
  cabbage:'<circle cx="32" cy="35" r="17" fill="#b2f2bb" '+INK+'/>'+
          '<path d="M32 18v34" fill="none" '+INK+'/>'+
          '<path d="M17 28q10 5 10 14M47 28q-10 5-10 14" fill="none" '+INK+'/>',

  /* Letter Brush (Letter Brush topic): a paintbrush painting the letter A */
  letterbrush:'<text x="23" y="46" font-size="36" text-anchor="middle" fill="#a5d8ff" stroke="currentColor" stroke-width="3" stroke-linejoin="round" font-family="Fredoka,sans-serif" font-weight="700">A</text>'+
              '<path d="M34 55c7-1 13 1 19 5" fill="none" stroke="#4c8df6" stroke-width="5" stroke-linecap="round"/>'+
              '<path d="M39 45L54 17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'+
              '<path d="M51 11l10 6-5 10-9-6z" fill="#ff9f43" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'+
              '<path d="M39 45c-5 1-8 4-9 10 6 1 10-1 13-5z" fill="#f783ac" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>',
  brush:'<path d="M11 53c8-4 16-2 22 4" fill="none" stroke="#4c8df6" stroke-width="5" stroke-linecap="round"/>'+
        '<path d="M27 42L51 14" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>'+
        '<path d="M48 8l10 8-7 9-10-8z" fill="#ff9f43" '+INK+'/>'+
        '<path d="M27 42q-9 1-13 11 9 4 17-2z" fill="#f783ac" '+INK+'/>',

  /* lessons, tabs & UI */
  badge1:'<rect x="6" y="16" width="52" height="32" rx="8" fill="#a5d8ff" '+INK+'/>'+
         '<text x="32" y="39" font-size="19" text-anchor="middle" fill="#243b53" stroke="none" font-family="Fredoka,sans-serif" font-weight="700">1-10</text>',
  badge2:'<rect x="6" y="16" width="52" height="32" rx="8" fill="#99e9f2" '+INK+'/>'+
         '<text x="32" y="39" font-size="17" text-anchor="middle" fill="#243b53" stroke="none" font-family="Fredoka,sans-serif" font-weight="700">11-20</text>',
  badge3:'<rect x="6" y="16" width="52" height="32" rx="8" fill="#d0bfff" '+INK+'/>'+
         '<text x="32" y="39" font-size="17" text-anchor="middle" fill="#243b53" stroke="none" font-family="Fredoka,sans-serif" font-weight="700">21-31</text>',
  flower:'<g fill="#ff8fab" stroke="currentColor" stroke-width="3">'+
      '<circle cx="32" cy="16" r="7"/><circle cx="45" cy="24" r="7"/><circle cx="40" cy="39" r="7"/><circle cx="24" cy="39" r="7"/><circle cx="19" cy="24" r="7"/></g>'+
      '<circle cx="32" cy="28" r="6" fill="#ffd43b" '+INK+'/>'+
      '<path d="M32 35v23M32 48c6 0 9-3 10-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  lock:'<rect x="14" y="28" width="36" height="26" rx="6" fill="#c3d0dc" '+INK+'/>'+
       '<path d="M22 28v-6a10 10 0 0 1 20 0v6" fill="none" stroke="currentColor" stroke-width="4"/>'+
       '<circle cx="32" cy="39" r="4" fill="currentColor"/><path d="M32 42v6" fill="none" stroke="currentColor" stroke-width="4"/>',
  'lock-open':'<rect x="14" y="28" width="36" height="26" rx="6" fill="#ffd43b" '+INK+'/>'+
       '<path d="M22 28v-6a10 10 0 0 1 20-4" fill="none" stroke="currentColor" stroke-width="4"/>'+
       '<circle cx="32" cy="39" r="4" fill="currentColor"/><path d="M32 42v6" fill="none" stroke="currentColor" stroke-width="4"/>',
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
  star:'<path d="M32 5l8 17 19 2.5-14 13 4 19-17-9.5L15 56.5l-4-19 14-13 19-2.5z" fill="#f2b300" '+INK+'/>',
  'star-soft':'<path d="M32 5l8 17 19 2.5-14 13 4 19-17-9.5L15 56.5l-4-19 14-13 19-2.5z" fill="#edf2f6" '+INK+'/>',
  check:'<path d="M12 34l13 13L52 19" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  'check-badge':'<circle cx="32" cy="32" r="24" fill="#dbf3e4" '+INK+'/>'+
                '<path d="M20 33l8 9 16-19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  'x-badge':'<circle cx="32" cy="32" r="24" fill="#edf2f6" '+INK+'/>'+
            '<path d="M23 23l18 18M41 23L23 41" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  close:'<path d="M16 16l32 32M48 16L16 48" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  speaker:'<path d="M14 24h10l14-12v40L24 40H14z" fill="#a5d8ff" '+INK+'/>'+
          '<path d="M46 20a14 14 0 0 1 0 24M52 12a24 24 0 0 1 0 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  'speaker-off':'<path d="M14 24h10l14-12v40L24 40H14z" fill="#edf2f6" '+INK+'/>'+
          '<path d="M46 24l12 14M58 24L46 38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  leaf:'<path d="M32 58C18 50 14 34 18 14c20-4 36 0 38 14 2 16-8 26-24 30z" fill="#95d5b2" '+INK+'/>'+
       '<path d="M34 52c-6-10-8-20-6-32" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  snowflake:'<g fill="none" stroke="#5a93dc" stroke-width="4" stroke-linecap="round">'+
       '<path d="M32 5v54M8.6 18.5l46.8 27M55.4 18.5L8.6 45.5"/>'+
       '<path d="M25 10l7 6 7-6M25 54l7-6 7 6M11 25l9 1-1 9M53 25l-9 1 1 9M11 39l9-1-1-9M53 39l-9-1 1-9"/></g>',
  maple:'<path d="M32 5l5 11 8-5-2 12 12-2-6 10 8 5-12 5 2 8-9-2-2 9h-8l-2-9-9 2 2-8-12-5 8-5-6-10 12 2-2-12 8 5z" fill="#e98f50" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'+
        '<path d="M32 24v24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  path:'<path d="M14 58c14-6 6-18 20-22s14-16 16-26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>'+
       '<circle cx="14" cy="58" r="6" fill="#3cb878" '+INK+'/><circle cx="50" cy="10" r="6" fill="#f2b300" '+INK+'/>',
  gear:'<circle cx="32" cy="32" r="10" fill="#edf2f6" '+INK+'/>'+
       '<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">'+
       '<path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"/></g>',
  retry:'<path d="M48 26a17 17 0 1 1-5-13" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>'+
        '<path d="M47 6l2 10-10 2" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  bulb:'<path d="M32 6a16 16 0 0 1 10 28c-3 3-4 6-4 10H26c0-4-1-7-4-10A16 16 0 0 1 32 6z" fill="#fdf0c8" '+INK+'/>'+
       '<path d="M26 50h12M28 57h8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  back:'<path d="M40 12L18 32l22 20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  home:'<path d="M12 30 32 14l20 16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+
       '<path d="M16 27h32v22a1 1 0 0 1-1 1H17a1 1 0 0 1-1-1z" fill="#a5d8ff" '+INK+'/>'+
       '<path d="M27 50V37h10v13z" fill="#ffd43b" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
  shop:'<path d="M14 22h36l-4 30a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z" fill="#f2b300" '+INK+'/>'+
       '<path d="M24 22v-6a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="4"/>',
  mic:'<rect x="24" y="6" width="16" height="30" rx="8" fill="#4c8df6" '+INK+'/>'+
      '<path d="M16 30a16 16 0 0 0 32 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'+
      '<path d="M32 46v8M24 54h16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  eye:'<path d="M6 32q13-15 26-15t26 15q-13 15-26 15T6 32z" fill="#fff" '+INK+'/>'+
      '<circle cx="32" cy="32" r="7" fill="#4c8df6" '+INK+'/>',
  chart:'<rect x="10" y="34" width="12" height="20" rx="3" fill="#4c8df6" '+INK+'/>'+
        '<rect x="26" y="24" width="12" height="30" rx="3" fill="#3cb878" '+INK+'/>'+
        '<rect x="42" y="14" width="12" height="40" rx="3" fill="#f2b300" '+INK+'/>',
  crown:'<path d="M12 46l4-26 16 12L44 18l4 28z" fill="#f2b300" '+INK+'/>'+
        '<rect x="12" y="46" width="40" height="8" rx="3" fill="#ffd43b" '+INK+'/>',
  rocket:'<path d="M32 6c-9 9-13 20-13 32 0 4 1 8 3 12h20c2-4 3-8 3-12 0-12-4-23-13-32z" fill="#ff8787" '+INK+'/>'+
        '<circle cx="32" cy="28" r="6" fill="#e7f5ff" '+INK+'/>'+
        '<path d="M19 41 8 52l13-5M45 41l10 11-13-5" fill="#ffd43b" '+INK+'/>'+
        '<path d="M26 50c2 5 4 8 6 11 2-3 4-6 6-11" fill="#ffa94d" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  'eye-off':'<path d="M6 32q13-15 26-15t26 15q-13 15-26 15T6 32z" fill="#edf2f6" '+INK+'/>'+
      '<circle cx="32" cy="32" r="7" fill="#c3d0dc" '+INK+'/>'+
      '<path d="M12 12l40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',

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
  turkey:'turkey', gift:'gift box', calendar:'calendar', flower:'flower',
  badge1:'numbers one to ten', badge2:'numbers eleven to twenty', badge3:'numbers twenty-one to thirty-one',
  red:'red', blue:'blue', yellow:'yellow', green:'green', colors:'four colours',
  father:'father', mother:'mother', brother:'brother', sister:'sister',
  hobbies:'ball', reading:'open book', singing:'microphone with a music note',
  drawing:'pencil drawing a line', swimming:'swimmer in water',
  carrot:'carrot', tomato:'tomato', corn:'corn cob', cabbage:'cabbage',
  letterbrush:'letter A with a paintbrush', brush:'paintbrush',
  lock:'closed lock', 'lock-open':'open lock', cake:'birthday cake',
  balloon:'balloon', tap:'calendar with pointer', onin:'box with heart inside and star on top',
  star:'star', 'star-soft':'empty star', check:'check mark',
  'check-badge':'tick badge for true', 'x-badge':'cross badge for false',
  close:'close', speaker:'speaker', 'speaker-off':'speaker off', leaf:'calm leaf',
  snowflake:'snowflake', maple:'maple leaf',
  path:'winding learning path', gear:'settings', retry:'try again', bulb:'hint', back:'back arrow', home:'home',
  eye:'eye', 'eye-off':'eye with a slash', shop:'shopping bag', mic:'microphone',
  chart:'bar chart', crown:'crown', rocket:'rocket',
  lion:'lion', elephant:'elephant', rabbit:'rabbit'
};

I.get = function(key, size, hide){
  size = size || 40;
  var inner = ICONS[key];
  if (!inner) return '<span aria-hidden="true">?</span>';
  return P(inner, LABELS[key] || key, size, !!hide, key);
};
CAL.ico = I.get;

/* a number inside a friendly shape — one shape per card so children
   remember "the 11th lives in the star", not just a bare numeral */
I.numBadge = function(shapeIdx, n, suffix, size, fill){
  var F = fill || '#e0efff';
  var T = '<text x="32" y="__TY" font-size="__FS" text-anchor="middle" fill="#243b53" stroke="none" font-family="Fredoka,sans-serif" font-weight="700">'+n+'<tspan font-size="0.55em" dy="-0.6em">'+suffix+'</tspan></text>';
  var s = SHAPES[shapeIdx % SHAPES.length];
  var inner = s.p.split('__F').join(F) + T.split('__TY').join(String(s.ty)).split('__FS').join(String(s.fs));
  var label = 'the number ' + n + suffix;
  return '<svg class="ic ic-nbadge" viewBox="0 0 64 64" width="'+size+'" height="'+size+
         '" role="img" aria-label="'+label+'"><title>'+label+'</title>'+inner+'</svg>';
};
CAL.numBadge = I.numBadge;

var SHAPES = [
  /* circle */
  {p:'<circle cx="32" cy="32" r="25" fill="__F" '+INK+'/>', ty:39, fs:20},
  /* star */
  {p:'<path d="M32 6l7.6 15.3 16.8 2.4-12.2 11.9 2.9 16.8L32 46l-15.1 6.4 2.9-16.8L7.6 23.7l16.8-2.4z" fill="__F" '+INK+'/>', ty:37, fs:17},
  /* heart */
  {p:'<path d="M32 54S11 41 11 26a10.5 10.5 0 0 1 21-4 10.5 10.5 0 0 1 21 4c0 15-21 28-21 28z" fill="__F" '+INK+'/>', ty:38, fs:17},
  /* balloon */
  {p:'<ellipse cx="32" cy="27" rx="18" ry="21" fill="__F" '+INK+'/>'+
     '<path d="M29 48l3 4 3-4z" fill="__F" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>', ty:34, fs:18},
  /* cloud */
  {p:'<path d="M17 42h30a9 9 0 0 0 1-18 13 13 0 0 0-25-2 8 8 0 0 0-6 20z" fill="__F" '+INK+'/>', ty:38, fs:17},
  /* sun */
  {p:'<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">'+
     '<path d="M32 4v7M32 53v7M4 32h7M53 32h7M12 12l5 5M47 47l5 5M52 12l-5 5M17 47l-5 5"/></g>'+
     '<circle cx="32" cy="32" r="17" fill="__F" '+INK+'/>', ty:38, fs:17},
  /* kite */
  {p:'<path d="M32 5l18 19-18 23L14 24z" fill="__F" '+INK+'/>'+
     '<path d="M32 5v42M14 24h36" fill="none" stroke="currentColor" stroke-width="3"/>', ty:31, fs:15},
  /* flower */
  {p:'<g fill="__F" stroke="currentColor" stroke-width="3">'+
     '<circle cx="32" cy="13" r="8"/><circle cx="48" cy="24" r="8"/><circle cx="42" cy="43" r="8"/>'+
     '<circle cx="22" cy="43" r="8"/><circle cx="16" cy="24" r="8"/></g>'+
     '<circle cx="32" cy="29" r="14" fill="#ffffff" '+INK+'/>', ty:35, fs:16}
];

/* ---------- Cali the bunny: the site's main character ----------
   Mood keys map to the transparent 320x320 PNG poses in assets/bunny/.
   build.js inlines those files as data URIs in dist/index.html, so the
   built site stays a single file; in dev they load from assets/bunny/. */
var BUNNY_SRC = {
  idle:     'assets/bunny/hello.png',     /* waving hello, book in paw */
  hello:    'assets/bunny/hello.png',
  cheer:    'assets/bunny/cheer.png',     /* jumping with confetti */
  encourage:'assets/bunny/encourage.png', /* thumbs up, medal */
  listen:   'assets/bunny/listen.png',    /* headphones on, listening */
  think:    'assets/bunny/think.png',     /* book + pencil, light-bulb idea */
  streak:   'assets/bunny/streak.png'     /* flame trophy: streaks, champion */
};
/* Cali's store hats — small overlays that sit between the bunny's ears.
   Only shown on the front-facing hello pose at preview size and up, where
   they stay readable; the other poses already say enough on their own. */
var BUNNY_HATS = {
  party:'<svg viewBox="40 -4 40 32" focusable="false"><path d="M60 1l15 23H45z" fill="#f286b6" stroke="#243b53" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="4" r="4" fill="#f2b300" stroke="#243b53" stroke-width="3"/></svg>',
  cap:'<svg viewBox="28 6 82 28" focusable="false"><path d="M34 24a26 18 0 0 1 52 0z" fill="#4c8df6" stroke="#243b53" stroke-width="4" stroke-linejoin="round"/><path d="M84 24h20a4 4 0 0 1 0 7H84z" fill="#2b5fc0" stroke="#243b53" stroke-width="4" stroke-linejoin="round"/></svg>',
  crown:'<svg viewBox="36 2 48 26" focusable="false"><path d="M40 24l2-16 9 8 9-12 9 12 9-8 2 16z" fill="#f2b300" stroke="#243b53" stroke-width="4" stroke-linejoin="round"/></svg>',
  flower:'<svg viewBox="74 -2 32 28" focusable="false"><g stroke="#243b53" stroke-width="3"><circle cx="94" cy="16" r="7" fill="#f286b6"/><circle cx="84" cy="10" r="7" fill="#f2b300"/><circle cx="98" cy="6" r="6" fill="#95d5b2"/></g></svg>'
};
/* Every Cali is rendered MASCOT_SCALE× the size callers ask for — the single
   knob for mascot size app-wide. css/20-ui.css caps the rendered box on narrow
   viewports (height follows width), so she never overflows the screen. */
var MASCOT_SCALE = 2;
I.mascot = function(mood, size, label, hatOverride){
  mood = BUNNY_SRC[mood] ? mood : 'idle';
  var req = size || 96;
  size = Math.round(req * MASCOT_SCALE);
  if (label === undefined || label === null) label = 'Cali the bunny friend';
  var hat = (hatOverride !== undefined && hatOverride !== null) ? hatOverride
          : ((CAL.state && CAL.state.shop && CAL.state.shop.hat) || 'none');
  var showHat = !!BUNNY_HATS[hat] && req >= 64 && (mood === 'idle' || mood === 'hello');
  var alt = label
    ? ' alt="'+String(label).replace(/"/g, '&quot;')+'"'
    : ' alt="" aria-hidden="true"';
  return '<span class="bunny" style="width:'+size+'px">'
       + '<img src="'+BUNNY_SRC[mood]+'" width="'+size+'" height="'+size+
         '" decoding="async" onerror="this.style.display=\'none\'"'+alt+'>'
       + (showHat ? '<span class="bunny-hat hat-'+hat+'" aria-hidden="true">'+BUNNY_HATS[hat]+'</span>' : '')
       + '</span>';
};
CAL.mascot = I.mascot;

/* Bunny number photo: crops the 5x2 sprite (assets/numbers/bunny-numbers1-10.jpeg)
   so each number 1-10 shows its matching bunny illustration. */
function escAttr(s){ return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
I.numPhoto = function(n, cls, label){
  n = Math.max(1, Math.min(10, n|0));
  var col = ((n - 1) % 5) * 25;
  var row = Math.floor((n - 1) / 5) * 100;
  return '<span class="'+escAttr(cls||'numphoto')+'" role="img" aria-label="'+escAttr(label||String(n))+'"'
    + ' style="background-image:url(\'assets/numbers/bunny-numbers1-10.jpeg\');'
    + 'background-position:'+col+'% '+row+'%"></span>';
};
CAL.numPhoto = I.numPhoto;

})(window.CAL);
