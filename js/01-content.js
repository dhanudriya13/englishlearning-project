/* 01-content.js — ALL learning content lives here, as plain data.
   Teachers can add a lesson by adding an entry to D.LESSONS and its id to a
   unit's lesson list — no UI code changes needed.

   A lesson = ordered "steps". Step kinds:
     story    — read/hear a card, no answer, Continue only
     choice   — big display (number/icon/text) + 2-3 picture option cards
     listen   — audio first, then tap the right option (cards or calendar)
     match    — tap matching pairs (4th <-> fourth)
     build    — tap letter/word tiles to build a word or sentence
     gap      — fill the blank with in/on
     activity — special full-screen activity (My Birthday, Letter Brush)

   Every answerable step has: say (en-GB read-aloud), a correct option,
   and a hint shown in the gentle "Good try!" panel. */
window.CAL = window.CAL || {};
(function(CAL){
'use strict';
var D = CAL.D = {};

/* ================= base word data (unchanged content) ================= */
D.DAYS    = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
D.DAYS_ID = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
D.DAY_ICO = ['sun','moon','fire','water','thunder','iron','earth'];
/* two-letter day initials for the Progress week chart, [EN, ID], Sunday-first */
D.DAY_MIN = [['Su','Mo','Tu','We','Th','Fr','Sa'],['Mg','Sn','Sl','Rb','Km','Jm','Sb']];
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

/* Pastel card colours — light tints only, so dark ink text always keeps AA contrast.
   Cards cycle through these with a per-topic offset so no two neighbours match. */
D.PASTELS = ['#dff3e6','#e0efff','#ffe8d3','#eae3f9','#fdf0c8','#fce4ee','#d9f2f0','#eef5d9'];
/* Deeper shade of each pastel (same order): the Learn card's top band and
   the topic tile background, so every card reads in its own colour. */
D.PASTEL_DEEP = ['#b9e4c9','#bcd9ff','#ffcda8','#d5c2f5','#f9e096','#f9c3d9','#aee3dd','#d3e8ae'];

/* Praise the child hears after a right answer (kind "praise" in the voice
   manifest). Randomly picked, never the same line twice in a row.
   Rule: warm, joyful, never any negative wording. */
D.PRAISE = ['Great job!','Well done!','You got it!','Wow, super!','Nice one!','Amazing!','Fantastic!','You are a star!'];
/* Gentle "not yet" lines (kind "tryagain"). Same rule: encourage, never
   discourage — these replace any wording that sounds like a correction. */
D.RETRY = ['Good try! Let\u2019s look again.','Nice try! Listen one more time.','Almost there! Try another one.','Take your time. Tap the speaker to hear it.','That\u2019s okay. Have another go!','So close! Think about it one more time.'];

/* ================= Letter Brush: alphabet practice A–Z =================
   One entry per letter, always in alphabetical order. `u`/`l` are the
   uppercase/lowercase forms the child traces; `word` is the friendly
   example shown on the Learn card and read by the Hear it button. */
D.LETTERS = [
  {u:'A', l:'a', word:'Apple',    phon:'/æ/',  img:'assets/letters/a-apple.jpg'},
  {u:'B', l:'b', word:'Ball',     phon:'/b/',  img:'assets/letters/b-ball.jpg'},
  {u:'C', l:'c', word:'Cat',      phon:'/k/',  img:'assets/letters/c-cat.jpg'},
  {u:'D', l:'d', word:'Dog',      phon:'/d/',  img:'assets/letters/d-dog.jpg'},
  {u:'E', l:'e', word:'Egg',      phon:'/e/',  img:'assets/letters/e-egg.jpg'},
  {u:'F', l:'f', word:'Fish',     phon:'/f/',  img:'assets/letters/f-fish.jpg'},
  {u:'G', l:'g', word:'Grapes',   phon:'/ɡ/',  img:'assets/letters/g-grapes.jpg'},
  {u:'H', l:'h', word:'Hat',      phon:'/h/',  img:'assets/letters/h-hat.jpg'},
  {u:'I', l:'i', word:'Igloo',    phon:'/ɪ/',  img:'assets/letters/i-igloo.jpg'},
  {u:'J', l:'j', word:'Jam',      phon:'/dʒ/', img:'assets/letters/j-jam.jpg'},
  {u:'K', l:'k', word:'Kite',     phon:'/k/',  img:'assets/letters/k-kite.jpg'},
  {u:'L', l:'l', word:'Leaf',     phon:'/l/',  img:'assets/letters/l-leaf.jpg'},
  {u:'M', l:'m', word:'Moon',     phon:'/m/',  img:'assets/letters/m-moon.jpg'},
  {u:'N', l:'n', word:'Nest',     phon:'/n/',  img:'assets/letters/n-nest.jpg'},
  {u:'O', l:'o', word:'Orange',   phon:'/ɒ/',  img:'assets/letters/o-orange.jpg'},
  {u:'P', l:'p', word:'Pumpkin',  phon:'/p/',  img:'assets/letters/p-pumpkin.jpg'},
  {u:'Q', l:'q', word:'Quilt',    phon:'/kw/', img:'assets/letters/q-quilt.jpg'},
  {u:'R', l:'r', word:'Rainbow',  phon:'/r/',  img:'assets/letters/r-rainbow.jpg'},
  {u:'S', l:'s', word:'Sun',      phon:'/s/',  img:'assets/letters/s-sun.jpg'},
  {u:'T', l:'t', word:'Tulip',    phon:'/t/',  img:'assets/letters/t-tulip.jpg'},
  {u:'U', l:'u', word:'Umbrella', phon:'/ʌ/',  img:'assets/letters/u-umbrella.jpg'},
  {u:'V', l:'v', word:'Van',      phon:'/v/',  img:'assets/letters/v-van.jpg'},
  {u:'W', l:'w', word:'Water',    phon:'/w/',  img:'assets/letters/w-water.jpg'},
  {u:'X', l:'x', word:'Xylophone',phon:'/z/',  img:'assets/letters/x-xylophone.jpg'},
  {u:'Y', l:'y', word:'Yo-yo',    phon:'/j/',  img:'assets/letters/y-yoyo.jpg'},
  {u:'Z', l:'z', word:'Zebra',    phon:'/z/',  img:'assets/letters/z-zebra.jpg'}
];
D.letterPhrase = function(x){ return x.u + '. ' + x.u + ' is for ' + x.word + '.'; };
D.letterCards = function(){
  return D.LETTERS.map(function(x){
    return {
      letter:x.u,
      word:x.word,
      phon:x.phon,
      img:x.img,
      big:x.u + x.l,
      sub:x.phon + ' · ' + x.word,
      sent:x.u + ' is for ' + x.word + '.',
      say:D.letterPhrase(x)
    };
  });
};

D.STORY_TEXT  = "Today is 6th April. It is Mala's 9th birthday. We put up balloons. We sing Happy Birthday. Our teacher gives her a cake. Mala is happy!";
D.THANKS_TEXT = 'Thanksgiving is in November. It is a family day. We eat turkey. We say thank you. Children help in the kitchen.';

D.PROFILES = [
  {id:'p1', ico:'lion',     name:'Dhanu'},
  {id:'p2', ico:'elephant', name:'Rewa'},
  {id:'p3', ico:'rabbit',   name:'Sunanda'}
];
D.GOLD_AT = 3; /* plays needed to gold a sticker — practice reward, never lost */

/* ================= exercise builders (data factories) =================
   They only assemble plain objects from the word data above. */
function hintNum(n){ return {k:'hintNum', v:{f:D.oForm(n), w:D.ORD[n]}}; }

/* "Which one is 4th?" — big number card + word options */
function ordChoice(n, wrongNs){
  return {
    type:'choice',
    display:{kind:'num', n:n},
    prompt:{k:'whichOne', v:{a:D.oForm(n)}},
    say:'Which one is the '+D.ORD[n]+'?',
    options:[{text:D.ORD[n], ok:true}].concat(wrongNs.map(function(w){return {text:D.ORD[w]};})),
    hint:hintNum(n)
  };
}
/* listen + word options */
function ordListen(n, wrongNs){
  var ex = ordChoice(n, wrongNs);
  ex.type = 'listen';
  delete ex.display;
  return ex;
}
/* "Tap the 17th." on calendar-page cards */
function calTap(n, wrongNs){
  return {
    type:'listen', style:'calendar',
    prompt:{k:'tapThe', v:{a:D.oForm(n)}},
    say:'Tap the '+D.ORD[n]+'.',
    options:[{text:String(n), ok:true, say:D.ORD[n]}]
      .concat(wrongNs.map(function(w){ return {text:String(w), say:D.ORD[w]}; })),
    hint:hintNum(n)
  };
}
/* day choice with picture cards: "Today is Sunday. What day comes next?" */
function nextDay(i){
  var next = D.DAYS[(i+1)%7];
  var others = [D.DAYS[(i+3)%7], D.DAYS[(i+5)%7]];
  var names = [next, others[0], others[1]];
  return {
    type:'choice',
    prompt:{k:'todayNext', v:{a:D.DAYS[i]}},
    say:'Today is '+D.DAYS[i]+'. What day comes next?',
    options:names.map(function(d,k){ return {text:d, ok:k===0, icon:D.DAY_ICO[D.DAYS.indexOf(d)]}; }),
    hint:{k:'hintDay', v:{i:D.DAYS_ID[(i+1)%7], a:next}}
  };
}
function monthChoice(k, wrongKs){ /* k = 1..12 */
  var ans = D.MONTHS[k-1];
  var names = [ans].concat(wrongKs.map(function(w){return D.MONTHS[w-1];}));
  return {
    type:'choice',
    prompt:{k:'whichMonth', v:{a:D.oForm(k)}},
    say:'Which is the '+D.ORD[k]+' month?',
    options:names.map(function(m){ return {text:m, ok:m===ans, icon:D.MONTH_ICO[D.MONTHS.indexOf(m)]}; }),
    hint:{k:'hintMon', v:{x:ans.slice(0,3)}}
  };
}
function monthListen(k, wrongKs){
  var ex = monthChoice(k, wrongKs);
  ex.type = 'listen';
  return ex;
}
/* pairs [[left,right],…] */
function match(pairs, hintKey, hintV){
  return {
    type:'match',
    prompt:{k:'matchPairs'},
    say:'Match the pairs.',
    pairs:pairs.map(function(p){ return {l:p[0], r:p[1]}; }),
    hint:hintKey ? {k:hintKey, v:hintV} : {k:'hintMatch'}
  };
}
/* tap letters to spell a word */
function buildLetters(word, show, sub){
  return {
    type:'build', mode:'letters', target:word,
    display:show, sub:sub,
    prompt:{k:'buildWord'},
    say:'Spell the word: '+word+'.',
    hint:{k:'hintSpell', v:{x:word.slice(0,2)}}
  };
}
/* tap word tiles to build a sentence */
function buildWords(words, display, sub){
  return {
    type:'build', mode:'words', target:words.join(' '),
    words:words, display:display, sub:sub,
    prompt:{k:'buildSentence'},
    say:'Build the sentence: '+words.join(' ')+'.',
    hint:{k:'hintPre'}
  };
}
/* in/on gap */
function gap(sentence, answer){
  return {
    type:'gap', sentence:sentence, answer:answer, options:['in','on'],
    prompt:{k:'fillBlank'},
    say:sentence.replace('___','blank')+' In or on?',
    hint:{k:'hintPre'}
  };
}
function story(ttl, ico, text, lines, say){
  return {type:'story', ttl:ttl, ico:ico, text:text, lines:lines, say:say||text};
}
/* speaking exercise: the child says the shown word out loud; the browser
   transcribes and fuzzy-matches (Chrome/Edge/Safari). Browsers without
   speech recognition fall back to self-report — never a failure. */
function sayStep(display, target){
  return {
    type:'say', display:display, target:target,
    say:'Say it: '+target+'.',
    hint:{k:'hintSay'}
  };
}

/* ================= STORE: spend stars (voluntary; stars are always
   re-earnable and nothing is ever taken away) =================
   Themes reskin accent colors via CSS variables; hats dress up Cali. */
D.SHOP = {
  themes:[
    {id:'classic',   price:0,  nm:['Classic','Klasik'],                 sw:['#3cb878','#4c8df6','#f5fbf7']},
    {id:'sunset',    price:15, nm:['Sunset','Matahari Terbenam'],       sw:['#ff8f5e','#ffd2a0','#fff8f2']},
    {id:'ocean',     price:20, nm:['Ocean','Laut'],                     sw:['#2bb3c0','#a8e6f0','#f2fafc']},
    {id:'bubblegum', price:25, nm:['Bubblegum','Permen Karet'],         sw:['#f286b6','#ffd6e8','#fff5fa']},
    {id:'forest',    price:30, nm:['Forest','Hutan'],                   sw:['#8fb53f','#d4e8a8','#f6faf0']},
    {id:'galaxy',    price:40, nm:['Galaxy','Galaksi'],                 sw:['#b8a1fb','#e0d4ff','#f5f3fc']},
    {id:'spring',    price:30, nm:['Spring','Musim Semi'],  season:true, ico:'flower',    sw:['#ef82a9','#78c88a','#fff6fa']},
    {id:'summer',    price:30, nm:['Summer','Musim Panas'], season:true, ico:'sun2',      sw:['#f4c53d','#56c2e8','#fffdf2']},
    {id:'autumn',    price:30, nm:['Autumn','Musim Gugur'], season:true, ico:'maple',     sw:['#e98f50','#d99a36','#fff7ef']},
    {id:'winter',    price:30, nm:['Winter','Musim Dingin'],season:true, ico:'snowflake', sw:['#78aef0','#8fa3ee','#f4f8ff']}
  ],
  hats:[
    {id:'none',   price:0,  nm:['No hat','Tanpa topi']},
    {id:'party',  price:10, nm:['Party Hat','Topi Pesta']},
    {id:'cap',    price:15, nm:['Baseball Cap','Topi Baseball']},
    {id:'crown',  price:20, nm:['Crown','Mahkota']},
    {id:'flower', price:25, nm:['Flower','Bunga']}
  ]
};

/* ================= units & lessons (the path) =================
   Node order on the path = unlock order. */
D.UNITS = [
  {id:'ord',  hue:'h-blue',   nm:['Ordinal Numbers','Angka Urutan'], ico:'badge1', lessons:['ord1','ord2','ord3','tap']},
  {id:'days', hue:'h-gold',   nm:['Days','Hari'],                    ico:'sun',    lessons:['days']},
  {id:'mon',  hue:'h-green',  nm:['Months','Bulan'],                 ico:'flower', lessons:['mon1','mon2']},
  {id:'pre',  hue:'h-orange', nm:['In and On','In dan On'],          ico:'onin',   lessons:['pre']},
  {id:'party',hue:'h-blue',   nm:["Mala's Party",'Pesta Mala'],      ico:'cake',   lessons:['story','thank']},
  {id:'bd',   hue:'h-gold',   nm:['My Birthday','Ulang Tahunku'],    ico:'gift',   lessons:['bday']},
  {id:'colors',hue:'h-gold',  nm:['Colors','Warna'],                 ico:'colors', lessons:['colors1']},
  {id:'fam',  hue:'h-gold',   nm:['My Family','Keluargaku'], ico:'heart',   lessons:['fam1']},
  {id:'hob',  hue:'h-blue',   nm:['Hobbies','Hobi'],          ico:'hobbies', lessons:['hob1']},
  {id:'veg',  hue:'h-green',  nm:['Vegetables','Sayuran'],    ico:'carrot',  lessons:['veg1']},
  {id:'letters', hue:'h-orange', nm:['Letter Brush','Kuas Huruf'], ico:'letterbrush', lessons:['letters1']}
];

D.LESSONS = {
  /* --- Ordinal Numbers: 31 cards split into short lessons + date practice --- */
  ord1:{ unit:'ord', hue:'h-blue', ico:'badge1', nm:['1st – 10th','ke-1 s/d ke-10'],
    steps:[
      ordChoice(1,[2,3]),
      ordChoice(4,[5,1]),
      sayStep({kind:'num', n:1}, 'first'),
      match([[D.oForm(2),D.ORD[2]],[D.oForm(3),D.ORD[3]],[D.oForm(5),D.ORD[5]],[D.oForm(10),D.ORD[10]]]),
      ordListen(7,[6,8]),
      buildLetters('third', {kind:'num', n:3}),
      ordChoice(8,[9,7])
    ]},
  ord2:{ unit:'ord', hue:'h-blue', ico:'badge2', nm:['11th – 20th','ke-11 s/d ke-20'],
    steps:[
      ordChoice(11,[1,12]),
      ordChoice(12,[11,20]),
      sayStep({kind:'num', n:11}, 'eleventh'),
      match([[D.oForm(13),D.ORD[13]],[D.oForm(15),D.ORD[15]],[D.oForm(17),D.ORD[17]],[D.oForm(20),D.ORD[20]]]),
      ordListen(14,[4,19]),
      ordChoice(19,[12,10]),
      buildLetters('twelfth', {kind:'num', n:12})
    ]},
  ord3:{ unit:'ord', hue:'h-blue', ico:'badge3', nm:['21st – 31st','ke-21 s/d ke-31'],
    steps:[
      ordChoice(21,[31,23]),
      ordChoice(24,[14,25]),
      sayStep({kind:'num', n:21}, 'twenty-first'),
      match([[D.oForm(22),D.ORD[22]],[D.oForm(27),D.ORD[27]],[D.oForm(30),D.ORD[30]],[D.oForm(31),D.ORD[31]]]),
      ordListen(25,[15,26]),
      ordChoice(30,[13,20]),
      ordChoice(26,[22,27])
    ]},
  tap:{ unit:'ord', hue:'h-blue', ico:'tap', nm:['Date Tap','Ketuk Tanggal'],
    steps:[ calTap(2,[5,9]), calTap(7,[1,4]), calTap(12,[21,2]), calTap(17,[7,13]), calTap(23,[3,31]), calTap(31,[13,30]) ]},

  /* --- Days --- */
  days:{ unit:'days', hue:'h-gold', ico:'sun', nm:['Seven Days','Tujuh Hari'],
    steps:[
      nextDay(0), /* Sunday -> Monday */
      nextDay(3), /* Wednesday -> Thursday */
      match([['Sunday','Minggu'],['Monday','Senin'],['Tuesday','Selasa'],['Thursday','Kamis']], 'hintMatch'),
      sayStep({kind:'icon', icon:'fire'}, 'Tuesday'),
      buildLetters('Tuesday', {kind:'icon', icon:'fire'}, 'Selasa means Tuesday'),
      { type:'listen',
        prompt:{k:'whichOne', v:{a:'Friday'}},
        say:'Listen. Which one is Friday?',
        options:[{text:'Friday', ok:true, icon:'iron'},{text:'Wednesday', icon:'water'},{text:'Sunday', icon:'sun'}],
        hint:{k:'hintDay', v:{i:'Jumat', a:'Friday'}} },
      nextDay(5) /* Friday -> Saturday */
    ]},

  /* --- Months (two short lessons so each stays 5-8 steps) --- */
  mon1:{ unit:'mon', hue:'h-green', ico:'flower', nm:['Months 1–6','Bulan 1–6'],
    steps:[
      monthChoice(1,[3,5]),
      monthChoice(2,[4,6]),
      match([['3rd','March'],['4th','April'],['5th','May'],['6th','June']]),
      sayStep({kind:'icon', icon:'tulip'}, 'March'),
      monthListen(4,[5,3]),
      monthChoice(5,[1,2]),
      buildLetters('March', {kind:'icon', icon:'tulip'}, 'The 3rd month')
    ]},
  mon2:{ unit:'mon', hue:'h-green', ico:'gift', nm:['Months 7–12','Bulan 7–12'],
    steps:[
      monthChoice(7,[6,8]),
      monthChoice(8,[10,7]),
      match([['9th','September'],['10th','October'],['11th','November'],['12th','December']]),
      sayStep({kind:'icon', icon:'gift'}, 'December'),
      monthListen(10,[12,9]),
      monthChoice(12,[7,11]),
      buildLetters('July', {kind:'icon', icon:'melon'}, 'The 7th month')
    ]},

  /* --- In and On --- */
  pre:{ unit:'pre', hue:'h-orange', ico:'onin', nm:['In and On','In dan On'],
    steps:[
      story('In and On','onin', null, [
        {tag:'in + month', txt:'My birthday is in June.'},
        {tag:'on + day',   txt:'The party is on Monday.'},
        {tag:'on + date',  txt:'My birthday is on 3rd June.'}
      ], 'in plus month. My birthday is in June. on plus day. The party is on Monday. on plus date. My birthday is on the third of June.'),
      gap('My birthday is ___ June.', 'in'),
      gap('The party is ___ Monday.', 'on'),
      gap('My birthday is ___ 3rd June.', 'on'),
      sayStep({kind:'icon', icon:'calendar'}, 'My birthday is in June'),
      buildWords(['My','birthday','is','in','June'], {kind:'icon', icon:'calendar'}),
      gap('We play ___ Sunday.', 'on'),
      gap('School starts ___ July.', 'in')
    ]},

  /* --- Mala's Party (story reading, kept from the old game) --- */
  story:{ unit:'party', hue:'h-blue', ico:'cake', nm:["Mala's Party",'Pesta Mala'],
    steps:[
      story("Mala's Party",'cake', D.STORY_TEXT),
      sayStep({kind:'icon', icon:'cake'}, 'Happy Birthday'),
      {type:'choice', prompt:{t:"When is Mala's birthday?"}, say:"When is Mala's birthday?",
       options:[{text:'6th April', ok:true, icon:'calendar'},{text:'16th April', icon:'calendar'},{text:'6th May', icon:'calendar'}],
       hint:{k:'hintStory'}},
      {type:'choice', prompt:{t:'What do we put up?'}, say:'What do we put up?',
       options:[{text:'Balloons', ok:true, icon:'balloon'},{text:'Shoes', icon:'book'},{text:'Books', icon:'book'}],
       hint:{k:'hintStory'}},
      {type:'choice', prompt:{t:'What does the teacher give her?'}, say:'What does the teacher give her?',
       options:[{text:'A cake', ok:true, icon:'cake'},{text:'A ball', icon:'balloon'},{text:'A hat', icon:'gift'}],
       hint:{k:'hintStory'}},
      {type:'choice', prompt:{t:'How does Mala feel?'}, say:'How does Mala feel?',
       options:[{text:'Happy', ok:true, icon:'sun'},{text:'Sad', icon:'rain'},{text:'Angry', icon:'fire'}],
       hint:{k:'hintStory'}}
    ]},
  thank:{ unit:'party', hue:'h-green', ico:'turkey', nm:['Thanksgiving','Thanksgiving'],
    steps:[
      story('Thanksgiving','turkey', D.THANKS_TEXT),
      sayStep({kind:'icon', icon:'turkey'}, 'Thanksgiving'),
      {type:'choice', prompt:{t:'Thanksgiving is in November. True or false?'}, say:'Thanksgiving is in November. True or false?', tf:true,
       options:[{text:'True', ok:true, icon:'check-badge'},{text:'False', icon:'x-badge'}], hint:{k:'hintStory'}},
      {type:'choice', prompt:{t:'We eat pizza. True or false?'}, say:'We eat pizza. True or false?', tf:true,
       options:[{text:'True', icon:'check-badge'},{text:'False', ok:true, icon:'x-badge'}], hint:{k:'hintStory'}},
      {type:'choice', prompt:{t:'We say thank you. True or false?'}, say:'We say thank you. True or false?', tf:true,
       options:[{text:'True', ok:true, icon:'check-badge'},{text:'False', icon:'x-badge'}], hint:{k:'hintStory'}},
      {type:'choice', prompt:{t:'Thanksgiving is in June. True or false?'}, say:'Thanksgiving is in June. True or false?', tf:true,
       options:[{text:'True', icon:'check-badge'},{text:'False', ok:true, icon:'x-badge'}], hint:{k:'hintStory'}}
    ]},

  /* --- My Birthday: the birthday-maker activity --- */
  bday:{ unit:'bd', hue:'h-gold', ico:'gift', nm:['My Birthday','Ulang Tahunku'],
    steps:[ {type:'activity', act:'birthday'} ]},

  /* --- Colors: 4 basic colours (Red, Blue, Yellow, Green) — see colors.pdf.
         Concrete colour balls + words, matching the module's "kartu warna". --- */
  colors1:{ unit:'colors', hue:'h-gold', ico:'colors', nm:['Four Colors','Empat Warna'],
    steps:[
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'red'}},
        say:'Which one is red?',
        options:[{text:'Red', ok:true, icon:'red'},{text:'Blue', icon:'blue'},{text:'Green', icon:'green'}],
        hint:{k:'hintDay', v:{i:'Merah', a:'red'}} },
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'blue'}},
        say:'Which one is blue?',
        options:[{text:'Yellow', icon:'yellow'},{text:'Blue', ok:true, icon:'blue'},{text:'Red', icon:'red'}],
        hint:{k:'hintDay', v:{i:'Biru', a:'blue'}} },
      { type:'listen',
        prompt:{k:'whichOne', v:{a:'yellow'}},
        say:'Listen. Which one is yellow?',
        options:[{text:'Yellow', ok:true, icon:'yellow'},{text:'Green', icon:'green'},{text:'Blue', icon:'blue'}],
        hint:{k:'hintDay', v:{i:'Kuning', a:'yellow'}} },
      match([['Red','Merah'],['Blue','Biru'],['Yellow','Kuning'],['Green','Hijau']], 'hintMatch'),
      sayStep({kind:'icon', icon:'green'}, 'Green'),
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'green'}},
        say:'Which one is green?',
        options:[{text:'Red', icon:'red'},{text:'Yellow', icon:'yellow'},{text:'Green', ok:true, icon:'green'}],
        hint:{k:'hintDay', v:{i:'Hijau', a:'green'}} }
    ]},

  /* --- Family: 4 core family members (Father, Mother, Brother, Sister) —
         see family.pdf. Faces + words, matching the module's finger-family
         flashcards ("kartu tokoh keluarga"). --- */
  fam1:{ unit:'fam', hue:'h-gold', ico:'heart', nm:['My Family','Keluargaku'],
    steps:[
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'father'}},
        say:'Which one is father?',
        options:[{text:'Father', ok:true, icon:'father'},{text:'Mother', icon:'mother'},{text:'Brother', icon:'brother'}],
        hint:{k:'hintDay', v:{i:'Ayah', a:'father'}} },
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'mother'}},
        say:'Which one is mother?',
        options:[{text:'Sister', icon:'sister'},{text:'Mother', ok:true, icon:'mother'},{text:'Brother', icon:'brother'}],
        hint:{k:'hintDay', v:{i:'Ibu', a:'mother'}} },
      { type:'listen',
        prompt:{k:'whichOne', v:{a:'brother'}},
        say:'Listen. Which one is brother?',
        options:[{text:'Brother', ok:true, icon:'brother'},{text:'Sister', icon:'sister'},{text:'Father', icon:'father'}],
        hint:{k:'hintDay', v:{i:'Saudara laki-laki', a:'brother'}} },
      match([['Father','Ayah'],['Mother','Ibu'],['Brother','Saudara laki-laki'],['Sister','Saudara perempuan']], 'hintMatch'),
      sayStep({kind:'icon', icon:'sister'}, 'Sister'),
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'sister'}},
        say:'Which one is sister?',
        options:[{text:'Mother', icon:'mother'},{text:'Brother', icon:'brother'},{text:'Sister', ok:true, icon:'sister'}],
        hint:{k:'hintDay', v:{i:'Saudara perempuan', a:'sister'}} }
    ]},

  /* --- Hobbies: 4 favourite activities (Reading, Singing, Drawing,
         Swimming) — see hobbies.pdf. Object + word, like the TPR props. --- */
  hob1:{ unit:'hob', hue:'h-blue', ico:'hobbies', nm:['My Hobbies','Hobiku'],
    steps:[
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'reading'}},
        say:'Which one is reading?',
        options:[{text:'Reading', ok:true, icon:'reading'},{text:'Drawing', icon:'drawing'},{text:'Swimming', icon:'swimming'}],
        hint:{k:'hintDay', v:{i:'Membaca', a:'reading'}} },
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'singing'}},
        say:'Which one is singing?',
        options:[{text:'Swimming', icon:'swimming'},{text:'Singing', ok:true, icon:'singing'},{text:'Reading', icon:'reading'}],
        hint:{k:'hintDay', v:{i:'Bernyanyi', a:'singing'}} },
      { type:'listen',
        prompt:{k:'whichOne', v:{a:'drawing'}},
        say:'Listen. Which one is drawing?',
        options:[{text:'Drawing', ok:true, icon:'drawing'},{text:'Reading', icon:'reading'},{text:'Singing', icon:'singing'}],
        hint:{k:'hintDay', v:{i:'Menggambar', a:'drawing'}} },
      match([['Reading','Membaca'],['Singing','Bernyanyi'],['Drawing','Menggambar'],['Swimming','Berenang']], 'hintMatch'),
      sayStep({kind:'icon', icon:'swimming'}, 'Swimming'),
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'swimming'}},
        say:'Which one is swimming?',
        options:[{text:'Singing', icon:'singing'},{text:'Drawing', icon:'drawing'},{text:'Swimming', ok:true, icon:'swimming'}],
        hint:{k:'hintDay', v:{i:'Berenang', a:'swimming'}} }
    ]},

  /* --- Vegetables: 4 vegetables (Carrot, Tomato, Corn, Cabbage) — see
         vegetables.pdf. Produce + word, matching the module's market props. --- */
  veg1:{ unit:'veg', hue:'h-green', ico:'carrot', nm:['Four Vegetables','Empat Sayuran'],
    steps:[
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'carrot'}},
        say:'Which one is carrot?',
        options:[{text:'Carrot', ok:true, icon:'carrot'},{text:'Tomato', icon:'tomato'},{text:'Corn', icon:'corn'}],
        hint:{k:'hintDay', v:{i:'Wortel', a:'carrot'}} },
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'tomato'}},
        say:'Which one is tomato?',
        options:[{text:'Cabbage', icon:'cabbage'},{text:'Tomato', ok:true, icon:'tomato'},{text:'Carrot', icon:'carrot'}],
        hint:{k:'hintDay', v:{i:'Tomat', a:'tomato'}} },
      { type:'listen',
        prompt:{k:'whichOne', v:{a:'corn'}},
        say:'Listen. Which one is corn?',
        options:[{text:'Corn', ok:true, icon:'corn'},{text:'Cabbage', icon:'cabbage'},{text:'Carrot', icon:'carrot'}],
        hint:{k:'hintDay', v:{i:'Jagung', a:'corn'}} },
      match([['Carrot','Wortel'],['Tomato','Tomat'],['Corn','Jagung'],['Cabbage','Kubis']], 'hintMatch'),
      sayStep({kind:'icon', icon:'cabbage'}, 'Cabbage'),
      { type:'choice',
        prompt:{k:'whichOne', v:{a:'cabbage'}},
        say:'Which one is cabbage?',
        options:[{text:'Carrot', icon:'carrot'},{text:'Corn', icon:'corn'},{text:'Cabbage', ok:true, icon:'cabbage'}],
        hint:{k:'hintDay', v:{i:'Kubis', a:'cabbage'}} }
    ]},

  /* --- Letter Brush: paint the alphabet A–Z in order with a paintbrush --- */
  letters1:{ unit:'letters', hue:'h-orange', ico:'letterbrush', nm:['Alphabet A–Z','Alfabet A–Z'],
    steps:[ {type:'activity', act:'letterbrush'} ]}
};

D.ordinalCards = function(from,to){
  var c=[];
  for (var n=from;n<=to;n++){
    var w = D.ORD[n];
    var cap = w.charAt(0).toUpperCase() + w.slice(1);   /* "first" → "First." */
    c.push({pic:D.oForm(n), n:n, shape:(n-1)%7, big:w, sub:'Bahasa: ke-'+n, sent:cap+'.', say:cap+'.'});
  }
  return c;
};

/* ================= LEARN: study material (no scoring, PRD §4.3) =================
   The old card viewer content, kept verbatim. `quiz` links a topic to its
   quiz lesson — the last card offers the bridge. */
D.CARD_TOPICS = [
  {id:'ord1', ico:'badge1', hue:'h-blue',   coff:0, nm:['Numbers 1–10','Bilangan 1–10'],  quiz:'ord1', cards:D.ordinalCards(1,10)},
  {id:'ord2', ico:'badge2', hue:'h-blue',   coff:3, nm:['Numbers 11–20','Bilangan 11–20'], quiz:'ord2', cards:D.ordinalCards(11,20)},
  {id:'ord3', ico:'badge3', hue:'h-blue',   coff:5, nm:['Numbers 21–31','Bilangan 21–31'], quiz:'ord3', cards:D.ordinalCards(21,31)},
  {id:'days', ico:'sun',    hue:'h-gold',   coff:1, nm:['Days','Hari'],   quiz:'days',
   cards:D.DAYS.map(function(d,i){
     return {pic:D.DAY_ICO[i], big:d, sub:'Bahasa: '+D.DAYS_ID[i], sent:'Today is '+d+'.', say:d+'. Today is '+d+'.'};
   })},
  {id:'mon', ico:'flower',  hue:'h-green',  coff:4, nm:['Months','Bulan'], quiz:'mon1',
   cards:D.MONTHS.map(function(m,i){
     return {pic:D.MONTH_ICO[i], big:m, sub:'', sent:'The '+D.oForm(i+1)+' month.', say:m+'. The '+D.ORD[i+1]+' month.'};
   })},
  {id:'pre', ico:'onin',    hue:'h-orange', coff:7, nm:['In and On','In dan On'], quiz:'pre',
   cards:[
     {pic:'calendar', big:'in', sub:'in + month', sent:'My birthday is in June.', say:'in. My birthday is in June.'},
     {pic:'balloon',  big:'on', sub:'on + day',   sent:'The party is on Monday.', say:'on. The party is on Monday.'},
     {pic:'cake',     big:'on', sub:'on + date',  sent:'My birthday is on 3rd June.', say:'on. My birthday is on the third of June.'}
   ]},
  {id:'colors', ico:'colors', hue:'h-gold', coff:4, nm:['Colors','Warna'], quiz:'colors1',
    cards:[
      {pic:'red',    photo:{src:'assets/numbers/bunny-colors.jpeg', cols:4, i:0, w:2720, h:1530, band:[318,1385]}, big:'Red',    sub:'Bahasa: Merah',  sent:'The apple is red.',     say:'Red. The apple is red.'},
      {pic:'blue',   photo:{src:'assets/numbers/bunny-colors.jpeg', cols:4, i:1, w:2720, h:1530, band:[318,1385]}, big:'Blue',   sub:'Bahasa: Biru',   sent:'The sky is blue.',      say:'Blue. The sky is blue.'},
      {pic:'yellow', photo:{src:'assets/numbers/bunny-colors.jpeg', cols:4, i:2, w:2720, h:1530, band:[318,1385]}, big:'Yellow', sub:'Bahasa: Kuning', sent:'The banana is yellow.', say:'Yellow. The banana is yellow.'},
      {pic:'green',  photo:{src:'assets/numbers/bunny-colors.jpeg', cols:4, i:3, w:2720, h:1530, band:[318,1385]}, big:'Green',  sub:'Bahasa: Hijau',  sent:'The leaf is green.',    say:'Green. The leaf is green.'}
    ]},
  {id:'fam', ico:'heart', hue:'h-gold', coff:2, nm:['My Family','Keluargaku'], quiz:'fam1',
    cards:[
      {pic:'father', big:'Father', sub:'Bahasa: Ayah',   sent:'This is my father.',   say:'Father. This is my father.'},
      {pic:'mother', big:'Mother', sub:'Bahasa: Ibu',    sent:'This is my mother.',   say:'Mother. This is my mother.'},
      {pic:'brother',big:'Brother',sub:'Bahasa: Saudara laki-laki',  sent:'This is my brother.', say:'Brother. This is my brother.'},
      {pic:'sister', big:'Sister', sub:'Bahasa: Saudara perempuan',  sent:'This is my sister.',  say:'Sister. This is my sister.'}
    ]},
  {id:'hob', ico:'hobbies', hue:'h-blue', coff:5, nm:['Hobbies','Hobi'], quiz:'hob1',
    cards:[
      {pic:'reading', big:'Reading', sub:'Bahasa: Membaca',   sent:'I like reading.',   say:'Reading. I like reading.'},
      {pic:'singing', big:'Singing', sub:'Bahasa: Bernyanyi', sent:'I like singing.',   say:'Singing. I like singing.'},
      {pic:'drawing', big:'Drawing', sub:'Bahasa: Menggambar',sent:'I like drawing.',   say:'Drawing. I like drawing.'},
      {pic:'swimming',big:'Swimming',sub:'Bahasa: Berenang',  sent:'I like swimming.',  say:'Swimming. I like swimming.'}
    ]},
  {id:'veg', ico:'carrot', hue:'h-green', coff:6, nm:['Vegetables','Sayuran'], quiz:'veg1',
    cards:[
      {pic:'carrot',  big:'Carrot',  sub:'Bahasa: Wortel', sent:'The carrot is orange.', say:'Carrot. The carrot is orange.'},
      {pic:'tomato',  big:'Tomato',  sub:'Bahasa: Tomat',  sent:'The tomato is red.',    say:'Tomato. The tomato is red.'},
      {pic:'corn',    big:'Corn',    sub:'Bahasa: Jagung', sent:'The corn is yellow.',   say:'Corn. The corn is yellow.'},
      {pic:'cabbage', big:'Cabbage', sub:'Bahasa: Kubis',  sent:'The cabbage is green.', say:'Cabbage. The cabbage is green.'}
    ]},
  {id:'letters', ico:'letterbrush', hue:'h-orange', coff:7, nm:['Alphabet A–Z','Alfabet A–Z'], quiz:'letters1',
    cards:D.letterCards()}
];

/* flat path order = unlock order */
D.ORDER = D.UNITS.reduce(function(acc,u){ return acc.concat(u.lessons); },[]);

/* ================= topics =================
   The child picks a topic on the very first screen, then the rest of the app
   (Learn / Quiz) shows only that topic's material. A topic owns a set of
   Quiz units (ids from D.UNITS) and a set of Learn card sets (ids from
   D.CARD_TOPICS). `soon:true` marks a disabled "coming soon" placeholder.
   Extra topics are pure data: add one here and it appears on the picker —
   no UI code changes needed once its units/cards exist. */
D.TOPICS = [
  { id:'letters', hue:'h-orange', ico:'letterbrush', coff:7,
    nm:['Letter Brush','Kuas Huruf'],
    dsc:['Paint letters A to Z in order','Lukis huruf A sampai Z berurutan'],
    obj:['Paint all 26 letters of the alphabet in order, A to Z, with a paintbrush using a finger, mouse or stylus.',
         'Melukis ke-26 huruf alfabet secara berurutan, A sampai Z, dengan kuas cat memakai jari, mouse, atau stylus.'],
    units:['letters'],
    cards:['letters'] },
  { id:'calendar', hue:'h-blue',   ico:'calendar', coff:0,
    nm:['My Calendar','Kalender Saya'],
    dsc:['Days, months and birthdays','Hari, bulan, dan ulang tahun'],
    obj:['Use ordinal numbers (1st–31st), name the days and months, use in and on for dates, and talk about my birthday.',
         'Memakai angka urutan (ke-1–ke-31), menyebut hari dan bulan, memakai in dan on untuk tanggal, dan menceritakan ulang tahunku.'],
    units:['ord','days','mon','pre','party','bd'],
    cards:['ord1','ord2','ord3','days','mon','pre'] },
  { id:'colors', hue:'h-gold',  ico:'colors', coff:4,
    nm:['Colors','Warna'],
    dsc:['Red, blue, yellow and green','Merah, biru, kuning, dan hijau'],
    obj:['Name the colours red, blue, yellow and green, and use them in simple sentences like “The apple is red.”',
         'Menyebut warna merah, biru, kuning, dan hijau, serta memakainya dalam kalimat sederhana seperti “The apple is red.”'],
    units:['colors'],
    cards:['colors'] },
  { id:'family', hue:'h-gold',   ico:'heart', coff:2,
    nm:['My Family','Keluargaku'],
    dsc:['Father, mother, brother and sister','Ayah, ibu, saudara laki-laki, dan saudara perempuan'],
    obj:['Name family members — father, mother, brother and sister — and introduce them with “This is my …”.',
         'Menyebut anggota keluarga — ayah, ibu, saudara laki-laki, dan saudara perempuan — serta memperkenalkannya dengan “This is my …”.'],
    units:['fam'],
    cards:['fam'] },
  { id:'hobbies', hue:'h-blue',  ico:'hobbies', coff:5,
    nm:['Hobbies','Hobi'],
    dsc:['Reading, singing, drawing and swimming','Membaca, bernyanyi, menggambar, dan berenang'],
    obj:['Name hobbies — reading, singing, drawing and swimming — and say what I like with “I like …”.',
         'Menyebut hobi — membaca, bernyanyi, menggambar, dan berenang — serta mengatakan yang aku suka dengan “I like …”.'],
    units:['hob'],
    cards:['hob'] },
  { id:'vegetables', hue:'h-green', ico:'carrot', coff:6,
    nm:['Vegetables','Sayuran'],
    dsc:['Carrot, tomato, corn and cabbage','Wortel, tomat, jagung, dan kubis'],
    obj:['Name vegetables — carrot, tomato, corn and cabbage — and describe their colours in simple sentences.',
         'Menyebut sayuran — wortel, tomat, jagung, dan kubis — serta mendeskripsikan warnanya dalam kalimat sederhana.'],
    units:['veg'],
    cards:['veg'] },
  { id:'animals', hue:'h-green',  ico:'lion', coff:1,
    nm:['Animals','Hewan'],
    dsc:['Animal names and sounds','Nama dan suara hewan'],
    obj:['Name animals and their sounds.','Menyebut nama dan suara hewan.'],
    units:[], cards:[], soon:true },
  { id:'food',   hue:'h-orange', ico:'melon', coff:3,
    nm:['Food & Drinks','Makanan & Minuman'],
    dsc:['Yummy food and drinks','Makanan dan minuman enak'],
    obj:['Name food and drinks in English.','Menyebut nama makanan dan minuman dalam bahasa Inggris.'],
    units:[], cards:[], soon:true }
];
D.TOPIC_DEFAULT = 'calendar';

/* ================= UI strings  [English, Bahasa Indonesia] ================= */
D.T = {
  appName:    ["Cali's Calendar Club",'Klub Kalender Cali'],
  tagline:    ['Learn first, then play. Take your time.','Belajar dulu, baru bermain. Santai, tidak perlu terburu-buru.'],
  tabLearn:   ['Learn','Belajar'],
  tabQuiz:    ['Quiz','Kuis'],
  tabStickers:['Stickers','Stiker'],
  tabProgress:['Progress','Kemajuan'],
  tabProgressShort:['Stats','Progres'],
  tabStore:   ['Store','Toko'],
  tabSettings:['Settings','Pengaturan'],
  storeNote:  ['Spend stars on themes and hats for Cali. Stars you spend come back as you play — nothing is ever taken away.','Belanjakan bintang untuk tema dan topi Cali. Bintang akan datang lagi saat kamu bermain — tidak ada yang hilang.'],
  spendable:  ['{a} stars to spend','{a} bintang untuk dipakai'],
  earnedTotal:['{a} stars earned so far','{a} bintang terkumpul'],
  shopThemes: ['Themes','Tema'],
  shopSeasons:['Seasonal themes','Tema Musiman'],
  shopHats:   ['Cali hats','Topi Cali'],
  buy:        ['Buy','Beli'],
  use:        ['Use','Pakai'],
  inUse:      ['In use','Dipakai'],
  ownedLbl:   ['Owned','Dimiliki'],
  free:       ['Free','Gratis'],
  buyQ:       ['Buy {n} for {p} stars?','Beli {n} seharga {p} bintang?'],
  buyNote:    ['You will have {a} stars left. You can use it any time, for free.','Sisa {a} bintang. Bisa dipakai kapan saja, gratis.'],
  buyOk:      ['Buy for {p} stars','Beli {p} bintang'],
  cancelBtn:  ['Not now','Nanti saja'],
  boughtIt:   ['{n} is yours!','{n} milikmu!'],
  notEnough:  ['You have {a} stars. Keep collecting — nothing is lost!','Kamu punya {a} bintang. Terus kumpulkan — tidak ada yang hilang!'],
  learnNote:  ['Read and listen first. No stars, no rush — the quiz is here when you feel ready.','Baca dan dengar dulu. Tidak ada bintang, tidak perlu buru-buru — kuisnya ada di sini saat kamu siap.'],
  allTopics:  ['All topics','Semua materi'],
  topics:     ['Topics','Topik'],
  pickTitle:  ['What do you want to learn today?','Apa yang ingin kamu pelajari hari ini?'],
  pickNote:   ['Pick a topic to start. You can change it any time.','Pilih topik untuk mulai. Kamu bisa menggantinya kapan saja.'],
  objective:  ['Learning objective','Tujuan pembelajaran'],
  objectiveShort:['Objective','Tujuan'],
  objStart:   ['Start learning','Mulai belajar'],
  soonLbl:    ['Coming soon','Segera hadir'],
  soonTip:    ['This topic is coming soon. Try another one!','Topik ini segera hadir. Coba yang lain ya!'],
  changeTopic:['Change topic','Ganti topik'],
  home:       ['Home','Beranda'],
  back:       ['Back','Kembali'],
  next:       ['Next','Lanjut'],
  cardOf:     ['Card {a} of {b}','Kartu {a} dari {b}'],
  nCards:     ['{a} cards','{a} kartu'],
  trOn:       ['Translation: On','Terjemahan: Nyala'],
  trOff:      ['Translation: Off','Terjemahan: Mati'],
  learnAgain: ['Learn again','Belajar lagi'],
  tryQuiz:    ['Try the quiz','Coba kuis'],
  stars:      ['stars','bintang'],
  daysPlayed: ['days played','hari bermain'],
  soundOn:    ['Sound: On','Suara: Nyala'],
  on:         ['On','Nyala'],
  off:        ['Off','Mati'],
  soundOff:   ['Sound: Off','Suara: Mati'],
  calmOn:     ['Calm: On','Tenang: Nyala'],
  calmOff:    ['Calm: Off','Tenang: Mati'],
  langBtn:    ['Bahasa','English'],

  start:      ['START','MULAI'],
  check:      ['CHECK','CEK'],
  cont:       ['CONTINUE','LANJUT'],
  hear:       ['Hear it','Dengar'],
  leaveQ:     ['Leave this lesson?','Tinggalkan pelajaran ini?'],
  leaveNote:  ['Your stars are safe. Nothing is lost.','Bintangmu aman. Tidak ada yang hilang.'],
  keepGoing:  ['Keep learning','Lanjut belajar'],
  leaveBtn:   ['Leave lesson','Keluar pelajaran'],
  lockedTip:  ['Finish “{a}” first. Take your time!','Selesaikan “{a}” dulu ya. Santai!'],
  of:         ['{a} of {b}','{a} dari {b}'],

  matchPairs: ['Match the pairs','Jodohkan pasangan'],
  buildWord:  ['Spell the word','Eja kata ini'],
  buildSentence:['Build the sentence','Susun kalimat ini'],
  fillBlank:  ['Choose the right word','Pilih kata yang benar'],
  listenTap:  ['Listen and tap the right one','Dengar dan ketuk yang benar'],
  sayIt:      ['Say it out loud!','Katakan dengan suara keras!'],
  sayTap:     ['Tap the mic and say the word','Ketuk mikrofon lalu eja kata ini'],
  sayListening:['Listening…','Mendengar…'],
  sayHeard:   ['I heard “{w}”! Great speaking!','Aku dengar “{w}”! Bagus sekali!'],
  sayWrongWord:['I heard “{x}” — that is not “{w}”. Try again!','Aku dengar “{x}” — bukan “{w}”. Coba lagi!'],
  sayNotHeard:['I could not hear it clearly. Try again — take your time.','Aku kurang mendengar. Coba lagi — santai ya.'],
  sayNoMic:   ['This browser cannot listen. Say it out loud, then tap “I said it!”.','Browser ini tidak bisa mendengar. Katakan keras-keras, lalu ketuk “Sudah!”.'],
  sayMicDenied:['Please ask a grown-up to allow the microphone. Or tap “I said it!”.','Minta izin mikrofon ke orang dewasa. Atau ketuk “Sudah!”.'],
  selfPass:   ['I said it!','Sudah!'],
  hintSay:    ['Tap the speaker to hear the example first.','Ketuk tombol suara untuk mendengar contoh.'],
  storyRead:  ['Read the story. Take your time.','Baca ceritanya. Santai ya.'],
  storyGo:    ['I am ready!','Aku siap!'],
  activityNote:['Make your card, read it out, then press the green button.','Buat kartumu, bacakan, lalu tekan tombol hijau.'],
  /* ---- Letter Brush activity ---- */
  lbTitle:    ['Letter Brush','Kuas Huruf'],
  lbSay:      ['Letter Brush. Paint the letters from A to Z.','Kuas Huruf. Lukis huruf dari A sampai Z.'],
  lbNote:     ['Paint A to Z with your finger or mouse.','Lukis A sampai Z dengan jari atau mouse.'],
  lbPrompt:   ['Paint {a} and {b}','Lukis {a} dan {b}'],
  lbWord:     ['{a} is for {w}','{a} untuk {w}'],
  lbStatusStart:['Paint {a} with your finger or mouse!','Lukis {a} dengan jari atau mouse!'],
  lbStatusDone:['Beautiful painting! Tap “{b}”.','Lukisan bagus! Ketuk “{b}”.'],
  lbPaintColors:['Paint colours','Warna cat'],
  lbColorAria:['Paint with {c}','Cat dengan {c}'],
  lbShow:     ['Show me','Tunjukkan'],
  lbClear:    ['Clear','Hapus'],
  lbNextLetter:['Next letter','Huruf berikutnya'],
  lbFinish:   ['Finish','Selesai'],
  lbStep:     ['Letter {a} of 26','Huruf {a} dari 26'],
  lbBoardAria:['Painting board for letter {a}. Draw with a finger, mouse or stylus.','Papan lukis huruf {a}. Gambar dengan jari, mouse, atau stylus.'],
  lbDoneTitle:['A to Z!','A sampai Z!'],
  lbDoneSay:  ['A to Z! You painted all the letters.','A sampai Z! Kamu sudah melukis semua huruf.'],
  iDidIt:     ['I did it!','Aku sudah!'],
  tapThe:     ['Tap the {a}.','Ketuk yang ke-{a}.'],
  caldate:    ['DATE','TANGGAL'],
  matchHowto: ['Tap a card, then find its pair','Ketuk satu kartu, lalu cari pasangannya'],
  whichOne:   ['Which one is {a}?','Yang mana {a}?'],
  todayNext:  ['Today is {a}. What day comes next?','Hari ini {a}. Hari berikutnya apa?'],
  whichMonth: ['Which is the {a} month?','Apa bulan ke-{a}?'],
  inoronsub:  ['Month only: in. Day or date: on.','Bulan saja: in. Hari atau tanggal: on.'],
  hintDay:    ['“{i}” means {a}.','“{i}” artinya {a}.'],
  hintMon:    ['It starts with “{x}”.','Diawali dengan “{x}”.'],
  hintPre:    ['Month only: in. Day or date: on.','Bulan saja: in. Hari atau tanggal: on.'],
  hintStory:  ['Read the story again.','Baca lagi ceritanya.'],
  hintNum:    ['“{f}” reads as “{w}”.','“{f}” dibaca “{w}”.'],
  hintMatch:  ['Say each card, then find its pair.','Bacakan tiap kartu, lalu cari pasangannya.'],
  hintSpell:  ['It starts with “{x}…”.','Diawali dengan “{x}…”.'],

  goodTry:    ['Good try!','Kerja bagus sudah mencoba!'],
  answerIs:   ['The answer is','Jawabannya'],
  retryNote:  ['We will practice this again at the end.','Ini akan kita latih lagi di akhir.'],
  notMatch:   ['Not a match yet. Try another pair!','Belum berpasangan. Coba pasangan lain!'],
  matchedAll: ['You matched them all!','Semua berhasil dipasangkan!'],

  lessonDone: ['Lesson complete!','Pelajaran selesai!'],
  youDidIt:   ['You did it!','Kamu berhasil!'],
  starsEarned:['You earned {a} stars','Kamu mendapat {a} bintang'],
  ptsEarned:  ['+{a} stars this lesson','+{a} bintang dari pelajaran ini'],
  oneStarMsg: ['Great practice — play again any time!','Latihan bagus — main lagi kapan pun!'],
  twoStarMsg: ['Nice work! Almost perfect!','Kerja bagus! Hampir sempurna!'],
  threeStarMsg:['Perfect! First try on everything!','Sempurna! Benar dari percobaan pertama!'],
  gotSticker: ['You earned the {n} sticker!','Kamu dapat stiker {n}!'],
  hadSticker: ['You already have this sticker — nice practice!','Stiker ini sudah kamu punya — latihan yang bagus!'],
  goldenNew:  ['Golden sticker for {n}! You practiced a lot!','Stiker emas untuk {n}! Rajin sekali!'],
  allGold:    ['All stickers are golden!','Semua stiker sudah emas!'],
  playForGold:['Play {a} more times for the golden sticker','Main {a} kali lagi untuk stiker emas'],
  playAgain:  ['Play again','Main lagi'],
  backPath:   ['Continue','Lanjut'],

  bookOf:     ['Stickers: {a} of {b}','Stiker: {a} dari {b}'],
  lessonsDone:['{a} of {b} lessons done','{a} dari {b} pelajaran selesai'],
  champion:   ['You did all {b} lessons. Well done!','Semua {b} pelajaran selesai. Hebat!'],
  stickersIntro:['Finish a lesson to win its sticker. Play it 3 times for gold!','Selesaikan pelajaran untuk dapat stiker. Main 3 kali untuk emas!'],
  stickerEmpty:['Not yet','Belum'],

  /* ---- Progress & statistics screen ---- */
  progressIntro:['Your learning journey, day by day','Perjalanan belajarmu, hari demi hari'],
  statsEmpty: ['Play a lesson and your stars will grow here!','Mainkan pelajaran dan bintangmu akan bertambah di sini!'],
  rocketTitle:['Learning Journey','Perjalanan Belajar'],
  rocketReady:['Ready for takeoff! Play a lesson to lift off.','Siap meluncur! Mainkan pelajaran untuk terbang.'],
  rocketGo:   ['Great flying! Keep going!','Terbang hebat! Terus semangat!'],
  rocketAlmost:['Almost at the stars!','Hampir sampai bintang!'],
  rocketDone: ['You reached the stars! Amazing!','Kamu sampai bintang! Luar biasa!'],
  rocketStart:['Start','Mulai'],
  rocketTopics:['{a} of {b} topics learned','{a} dari {b} topik dipelajari'],
  statStars:  ['Stars earned','Bintang terkumpul'],
  statDays:   ['Days played','Hari bermain'],
  statStreak: ['Day streak','Hari beruntun'],
  statBest:   ['Best: {a}','Rekor: {a}'],
  statLessons:['Lessons done','Pelajaran selesai'],
  statGold:   ['Golden stickers','Stiker emas'],
  statAccuracy:['Correct answers','Jawaban benar'],
  statAccSub: ['{a} of {b} answers','{a} dari {b} jawaban'],
  statPerfect:['Perfect lessons','Pelajaran sempurna'],
  statPlays:  ['Lessons played','Pelajaran dimainkan'],
  weekTitle:  ['This week','Minggu ini'],
  weekTotal:  ['{a} stars · {b} lessons this week','{a} bintang · {b} pelajaran minggu ini'],
  chaptersTitle:['Chapter progress','Kemajuan bab'],
  chapStars:  ['{a} of {b} stars','{a} dari {b} bintang'],
  badgesTitle:['Milestones','Pencapaian'],
  badgesNote: ['Little goals to celebrate — nothing is ever lost!','Target kecil untuk dirayakan — tidak ada yang hilang!'],
  badgeDone:  ['Done!','Selesai!'],
  badgeTodo:  ['Keep going!','Terus semangat!'],
  msFirstLesson:['First lesson','Pelajaran pertama'],
  msPlays10:  ['10 lessons played','Main 10 pelajaran'],
  msStars50:  ['50 stars earned','Kumpulkan 50 bintang'],
  msStars100: ['100 stars earned','Kumpulkan 100 bintang'],
  msFirstGold:['First golden sticker','Stiker emas pertama'],
  msPerfect:  ['A perfect lesson','Pelajaran sempurna'],
  msStreak3:  ['3 days in a row','3 hari berturut-turut'],
  msStreak7:  ['7 days in a row','7 hari berturut-turut'],
  msChampion: ['Every lesson done','Semua pelajaran selesai'],

  bdayTitle:  ['My Birthday','Ulang Tahunku'],
  bdaySub:    ['Say your birthday','Katakan ulang tahunmu'],
  month:      ['Month','Bulan'],
  day:        ['Day','Hari'],
  sayit:      ['Say it with me','Katakan bersamaku'],

  whoPlays:   ['Who is playing?','Siapa yang main?'],
  setSound:   ['Sound','Suara'],
  setSoundD:  ['Cheer sounds and reading aloud','Suara sorak dan membaca keras'],
  setCalm:    ['Calm mode','Mode tenang'],
  setCalmD:   ['No animations, no confetti','Tanpa animasi, tanpa konfeti'],
  setLang:    ['Language','Bahasa'],
  setLangD:   ['Buttons and hints in Bahasa or English','Tombol dan petunjuk Bahasa Indonesia atau English'],
  setUnlock:  ['Teacher: unlock all lessons','Guru: buka semua pelajaran'],
  setUnlockD: ['Children can start any lesson','Anak bisa memulai pelajaran mana pun'],
  setVoice:   ['Reading voice','Suara baca'],
  setVoiceD:  ['Cali reads with a recorded voice. Pick Normal or Slow here.','Cali membaca dengan suara rekaman. Pilih Normal atau Pelan di sini.'],
  setSpeed:   ['Voice speed','Kecepatan suara'],
  speedNormal:['Normal','Normal'],
  speedSlow:  ['Slow','Pelan'],
  fallbackVoice:['Browser fallback voice — used only if a recording is missing','Suara cadangan browser — hanya dipakai jika rekaman tidak ada'],
  voiceAuto:  ['Auto — best available','Otomatis — yang terbaik'],
  voicePreview:['Hear an example','Dengar contoh'],
  voiceNone:  ['No voices found in this browser. Try Edge or Chrome for lively voices.','Tidak ada suara di browser ini. Coba Edge atau Chrome untuk suara yang lebih hidup.'],
  setReset:   ['Reset progress','Atur ulang kemajuan'],
  setResetD:  ['Stars, stickers and lessons start over. Days played stay.','Bintang, stiker, dan pelajaran diulang. Hari bermain tetap.'],
  daysLine:   ['Days played: {a}','Hari bermain: {a}'],
  startover:  ['Start over','Mulai dari awal'],
  confirmRst: ['Tap again to confirm reset','Ketuk lagi untuk menghapus'],
  resetDone:  ['All clean! Start whenever you are ready.','Semua bersih! Mulai kapan pun siap.'],
  okBtn:      ['OK','OK']
};

/* ================= lesson player copy for exercises ================= */
D.UNIT_OF = {};
D.UNITS.forEach(function(u){ u.lessons.forEach(function(l){ D.UNIT_OF[l] = u.id; }); });

})(window.CAL);
