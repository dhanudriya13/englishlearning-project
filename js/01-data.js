/* 01-data.js — static content: words, lessons, games, profiles, ranks, i18n strings */
window.CAL = window.CAL || {};
(function(CAL){
'use strict';
var D = CAL.D = {};

D.DAYS    = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
D.DAYS_ID = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
D.DAY_ICO = ['sun','moon','fire','water','thunder','iron','earth'];
D.MONTHS  = ['January','February','March','April','May','June','July','August','September','October','November','December'];
D.MONTH_ICO = ['fireworks','heart','tulip','rain','hibiscus','sun2','melon','kite','book','pumpkin','turkey','gift'];
D.MONTH_LEN = [31,29,31,30,31,30,31,31,30,31,30,31]; /* Feb allows 29 */

/* Ordinal words, index 1..31 */
D.ORD = ['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth',
'eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth','twentieth',
'twenty-first','twenty-second','twenty-third','twenty-fourth','twenty-fifth','twenty-sixth','twenty-seventh','twenty-eighth','twenty-ninth','thirtieth','thirty-first'];

D.oSuffix = function(n){
  var s = n % 100;
  if (s >= 11 && s <= 13) return 'th';
  var m = n % 10;
  return m === 1 ? 'st' : m === 2 ? 'nd' : m === 3 ? 'rd' : 'th';
};
D.oForm = function(n){ return String(n) + D.oSuffix(n); };

D.PRAISE = ['Great job!','Well done!','You got it!','Nice one!','Super!','Amazing!'];

/* Confetti colors */
D.PALETTE = ['#ff6b6b','#ff9f43','#ffd23f','#51cf66','#20c997','#4dabf7','#9775fa','#f783ac'];
/* Softer, cooler palette for "good try" — comfort, not triumph, so a miss never looks like a win */
D.SOFT_PALETTE = ['#a5d8ff','#b197fc','#99e9f2','#d0bfff','#ffc9c9','#96f2d7','#e5dbff','#a5d8ff'];
D.SOFT_GLYPHS = ['🫧','💙','🌈','☁️','💫','🩵','✨'];

D.ordinalCards = function(from,to){
  var c=[];
  for (var n=from;n<=to;n++)
    c.push({pic:D.oForm(n), big:D.ORD[n], sub:'', sent:'Today is the '+D.ORD[n]+'.', say:D.ORD[n]+'. Today is the '+D.ORD[n]+'.'});
  return c;
};

D.LESSONS = {
  ord1:{ name:'Numbers 1–10',  ico:'badge1', hue:'var(--blue-p)',   game:'num', cards:D.ordinalCards(1,10) },
  ord2:{ name:'Numbers 11–20', ico:'badge2', hue:'var(--teal-p)',   game:'num', cards:D.ordinalCards(11,20) },
  ord3:{ name:'Numbers 21–31', ico:'badge3', hue:'var(--violet-p)', game:'tap', cards:D.ordinalCards(21,31) },
  day: { name:'Days', ico:'sun', hue:'var(--yellow-p)', game:'day', cards:D.DAYS.map(function(d,i){
    return {pic:D.DAY_ICO[i], big:d, sub:'Bahasa: '+D.DAYS_ID[i], sent:'Today is '+d+'.', say:d+'. Today is '+d+'.'};
  }) },
  mon: { name:'Months', ico:'calendar', hue:'var(--green-p)', game:'mon', cards:D.MONTHS.map(function(m,i){
    return {pic:D.MONTH_ICO[i], big:m, sub:'', sent:'The '+D.oForm(i+1)+' month.', say:m+'. The '+D.ORD[i+1]+' month.'};
  }) },
  pre: { name:'In and On', ico:'onin', hue:'var(--pink-p)', game:'pre', cards:[
    {pic:'calendar', big:'in', sub:'in + month', sent:'My birthday is in June.', say:'in. My birthday is in June.'},
    {pic:'balloon', big:'on', sub:'on + day',   sent:'The party is on Monday.', say:'on. The party is on Monday.'},
    {pic:'cake', big:'on', sub:'on + date',  sent:'My birthday is on 3rd June.', say:'on. My birthday is on the third of June.'}
  ] }
};

D.STORY_TEXT  = "Today is 6th April. It is Mala's 9th birthday. We put up balloons. We sing Happy Birthday. Our teacher gives her a cake. Mala is happy!";
D.THANKS_TEXT = 'Thanksgiving is in November. It is a family day. We eat turkey. We say thank you. Children help in the kitchen.';

D.GAME_INFO = [
  {id:'num',   name:'Number Ladder',  ico:'ladder', hue:'var(--orange-p)', q:6},
  {id:'day',   name:'Day Train',      ico:'train',  hue:'var(--blue-p)',   q:7},
  {id:'mon',   name:'Month Garden',   ico:'flower', hue:'var(--green-p)',  q:12},
  {id:'pre',   name:'In or On?',      ico:'lock',   hue:'var(--violet-p)', q:6},
  {id:'story', name:"Mala's Party",   ico:'cake',   hue:'var(--pink-p)',   q:4, intro:true},
  {id:'tap',   name:'Date Tap',       ico:'tap',    hue:'var(--teal-p)',   q:6},
  {id:'thank', name:'Thanksgiving',   ico:'turkey', hue:'var(--red-p)',    q:4, intro:true}
];

D.PROFILES = [
  {id:'p1', ico:'lion',     name:'Dhanu'},
  {id:'p2', ico:'elephant', name:'Rewa'},
  {id:'p3', ico:'rabbit',   name:'Sunanda'}
];

/* Ranks: earned by total stars, never lost (PRD: no lost points) */
D.RANKS = [
  {n:0,   ico:'🌱', en:'Sprout',        id:'Tunas'},
  {n:30,  ico:'🌷', en:'Bloomer',       id:'Si Bunga'},
  {n:75,  ico:'☀️', en:'Sunny',         id:'Cerah'},
  {n:130, ico:'⭐', en:'Star Kid',      id:'Anak Bintang'},
  {n:200, ico:'🏆', en:'Calendar Champ',id:'Juara Kalender'}
];
D.GOLD_AT = 3; /* plays needed to gold-plate a sticker */

/* =========================================================
   UI strings  [English, Bahasa Indonesia]
   ========================================================= */
D.T = {
  title:      ['My Calendar Adventure','Petualangan Kalenderku'],
  tagline:    ['Learn first, then play. Take your time.','Belajar dulu, baru bermain. Santai, tidak perlu terburu-buru.'],
  learn:      ['Learn','Belajar'],
  play:       ['Play','Bermain'],
  stickerbook:['Sticker book','Buku stiker'],
  stickersOf: ['Stickers: {a} of {b}','Stiker: {a} dari {b}'],
  bookOf:     ['Sticker book: {a} of {b}','Buku stiker: {a} dari {b}'],
  map:        ['Map','Peta'],
  stars:      ['stars','bintang'],
  soundOn:    ['Sound: On','Suara: Nyala'],
  soundOff:   ['Sound: Off','Suara: Mati'],
  calmOn:     ['Calm: On','Tenang: Nyala'],
  calmOff:    ['Calm: Off','Tenang: Mati'],
  langBtn:    ['🇮🇩 Bahasa','🇬🇧 English'],
  back:       ['← Back','← Kembali'],
  next:       ['Next →','Lanjut →'],
  hear:       ['🔊 Hear it','🔊 Dengar'],
  playgame:   ['▶ Play the game','▶ Mainkan permainan'],
  learnagain: ['↻ Learn again','↻ Belajar lagi'],
  cardOf:     ['Card {a} of {b}','Kartu {a} dari {b}'],
  champion:   ['🏆 Calendar Champion! You did all {b} games. Well done!','🏆 Juara Kalender! Semua {b} permainan selesai. Hebat!'],
  startover:  ['🧹 Start over','🧹 Mulai dari awal'],
  confirmRst: ['⚠️ Tap again to confirm reset','⚠️ Ketuk lagi untuk menghapus'],
  whoPlays:   ['Who is playing?','Siapa yang main?'],
  nCards:     ['{a} cards','{a} kartu'],
  nQ:         ['{a} questions','{a} pertanyaan'],
  storyN:     ['Story + {a} questions','Cerita + {a} pertanyaan'],
  earned:     ['✅','✅'],
  daysTrain:  ['Days in the train: {a} of 7','Hari di kereta: {a} dari 7'],
  flowersG:   ['Flowers in the garden: {a} of 12','Bunga di taman: {a} dari 12'],
  goodtry:    ['Good try! Pick another one.','Sudah bagus! Pilih yang lain.'],
  lookhere:   ['Look here. The answer is','Lihat ini. Jawabannya'],
  whichOne:   ['Which one is {a}?','Yang mana {a}?'],
  todayNext:  ['Today is {a}. What day comes next?','Hari ini {a}. Hari berikutnya apa?'],
  whichMonth: ['Which is the {a} month?','Apa bulan ke-{a}?'],
  tapThe:     ['Tap the {a}.','Ketuk yang ke-{a}.'],
  inoronsub:  ['Choose: in or on?','Pilih: in atau on?'],
  hintDay:    ['“{i}” is {a}.','“{i}” artinya {a}.'],
  hintMon:    ['It starts with “{x}”.','Diawali dengan “{x}”.'],
  hintPre:    ['Month only: in. Day or date: on.','Bulan saja: in. Hari atau tanggal: on.'],
  hintStory:  ['Read the story again.','Baca lagi ceritanya.'],
  startQ:     ['▶ Start the questions','▶ Mulai pertanyaan'],
  finished:   ['🎉 You finished {n}!','🎉 Selesai main {n}!'],
  roundStars: ['Stars this round: +{a} ⭐','Bintang kali ini: +{a} ⭐'],
  gotSticker: ['You earned the {n} sticker!','Kamu dapat stiker {n}!'],
  hadSticker: ['You already have this sticker — nice practice!','Stiker ini sudah kamu punya — latihan yang bagus!'],
  playagain:  ['↻ Play again','↻ Main lagi'],
  backmap:    ['🗺️ Back to map','🗺️ Kembali ke peta'],
  bdayTitle:  ['My Birthday','Ulang Tahunku'],
  bdaySub:    ['Say your birthday','Katakan ulang tahunmu'],
  month:      ['Month','Bulan'],
  day:        ['Day','Hari'],
  sayit:      ['🔊 Say it with me','🔊 Katakan bersamaku'],
  calday:     ['DAY','HARI'],
  of:         ['{a} of {b}','{a} dari {b}'],
  rankLabel:  ['Rank','Level'],
  rankStars:  ['{r} · ⭐ {a} stars','{r} · ⭐ {a} bintang'],
  nextRank:   ['Next: {r} at {n} ⭐','Berikutnya: {r} pada {n} ⭐'],
  topRank:    ['Top rank reached!','Level tertinggi tercapai!'],
  superChamp: ['✨ SUPER Calendar Champion! All {b} stickers are golden!','✨ JUARA SUPER Kalender! Semua {b} stiker emas!'],
  goldenNew:  ['🌟 Golden ✨ sticker for {n}! You practiced!','🌟 Stiker emas ✨ untuk {n}! Rajin sekali!'],
  alreadyGold:['🌟 You have the golden ✨ {n} sticker — you are a star!','🌟 Stiker emas ✨ {n} sudah kamu punya — kamu luar biasa!'],
  playForGold:['Play {a} more times for the golden ✨ sticker','Main {a} kali lagi untuk stiker emas ✨'],
  pickBubble: ['🫧 Pick a bubble for a surprise!','🫧 Pilih gelembung untuk kejutan!'],
  noThanks:   ['No, thank you','Tidak, terima kasih'],
  bonusGot:   ['🎁 Surprise! +{a} bonus ⭐','🎁 Kejutan! +{a} bintang bonus'],
  newRank:    ['🎉 New rank!','🎉 Rank baru!'],
  okBtn:      ['OK 👍','OK 👍']
};

})(window.CAL);
