# Cali's Calendar Club

A calm, gamified English learning website for elementary children — including children with
special needs — based on Unit 6, "My Calendar". See `PRD.md` for the principles. The UI follows
a lesson-path flow (structure, motion and feedback patterns inspired by language-learning apps)
but is fully original: mascot **Cali** (a bunny — PNG poses in `assets/bunny/`, wired to
moments like a friendly guide bird: hello on Home, listening during listen/say steps,
encouraging on correct answers, thinking on "good try", cheering at the end), our own
name, colours and sounds. No hearts, no timers, no failure screens, no competition.

## Structure

Navigation: a **topic picker** (first screen) → **Learn** (study material, no stars) · **Quiz** (the lesson path) · **Stickers** · **Progress** (statistics) · **Store** · **Settings**.

On every load the app opens on a topic picker — "What do you want to learn today?"
with Cali the bunny. Tapping a topic opens a dropdown with that topic's **learning
objective** (English/Bahasa Indonesia) and a **Start learning** button; the child then
continues into Learn / Quiz, and those two screens show only the chosen topic's
material (the `"{Topic} · Topics"` chip at the top, or the brand button, jumps back to
the picker).
"Coming soon" placeholder tiles are gentle — tapping one shows a toast, never an error.
Stickers, Store and Settings stay global. The choice is remembered in `cal_prefs`.
Inside a lesson or a Learn card, a **Home** button (house icon) returns one step to
that section's list — the Quiz path or the Learn topic list — not all the way back to
the picker (use the brand button or the "{Topic} · Topics" chip for that).

Store: children spend stars on 5 color themes, 4 seasonal themes (Spring, Summer, Autumn,
Winter — 30 stars each, grouped under "Seasonal themes") and 4 hats for Cali. Each seasonal
theme brings its own atmosphere, not just a palette: Spring has falling petals and blossoms,
Summer has rising bubbles and a sunny glow, Autumn has tumbling leaves, and Winter has a
snowfall layer with snowflakes. Seasonal themes also decorate shared components (top-bar and
tab-bar trim, section-heading marks, card watermarks, Cali's hero aura/ground and glossy
primary buttons). All of it is decoration and respects Calm mode and reduced motion — the
ambient layer is hidden and animations stop. Spending is always a confirmed, deliberate
choice; stars are re-earnable by replaying; owned items re-equip for free forever; "not
enough stars" is a gentle nudge — nothing is ever taken away or lost.

Progress: the statistics tab shows the child's own journey — lifetime counters (stars earned,
days played, day streak + best streak, lessons done, golden stickers, correct-answer %,
perfect lessons, total plays), a friendly 7-day star chart, chapter progress bars for the
current topic, and milestone badges. Statistics are tracked automatically (`h.trackAnswer` /
`h.trackLessonDone` / daily `activity` log in `js/03-core.js`), never shown as pressure:
empty states encourage, numbers only grow, and a missed day simply starts a new streak.

Speaking exercises ("Say it out loud!") use the browser's Web Speech API to transcribe the
child's voice and fuzzy-match it against the target word. Ground rules: the mic guides, it
never grades — retries are unlimited, near-misses are accepted, a speaking step always ends
in success, and browsers without speech recognition (e.g. Firefox) or denied mic permission
fall back to an honest self-report button. Privacy: Chrome/Edge/Safari send recognition audio
to their own cloud service; the site itself has no backend. If that is not acceptable for a
class, deny mic permission in the browser — the self-report path is used automatically.

```
index.html          dev entry: shell markup + links to css/ and js/ (works via file:// or any static server)
css/10-base.css     design tokens: palette as CSS variables, typography, focus, motion policy
css/20-ui.css       chunky 3D buttons, pills, chips, tabs, sidebar, modal, toast
css/30-screens.css  home path, lesson player, exercises, feedback, celebration, stickers, progress, settings, birthday
css/40-fx.css       keyframes + decoration-only effects (all disabled by Calm / reduced-motion)
js/01-content.js    ALL learning content as data: topics, units, lessons, exercises, EN/ID strings
js/02-icons.js      inline SVG pictograms + Cali the bunny (CAL.mascot mood → assets/bunny/*.png)
js/02b-voicemap.js  GENERATED exact-text → clip-id map for the recorded voice (do not edit)
js/03-core.js       state, storage, voice (MP3-first + speechSynthesis fallback), Web Audio UI sounds
js/04-shell.js      top bar, bottom tabs / sidebar, router, confirm dialog, toast, confetti
js/05-path.js       Quiz tab: winding unit path with locked / current / done nodes
js/06-lesson.js     lesson player: Back/Next question navigation, progress, retry-at-end, feedback, celebration
js/07-exercises.js  the five exercise kinds (choice, match, build, gap, listen)
js/08-rewards.js    sticker book
js/09-settings.js   profiles, sound/calm/language, voice speed + fallback voice, teacher "unlock all", reset
js/10-birthday.js   My Birthday activity
js/10-letterbrush.js Letter Brush activity: paint the alphabet A–Z with a finger, mouse or stylus
js/11-learn.js      Learn tab: unscored study cards (PRD §4.3) with a "Try the quiz" bridge
js/12-store.js      Store: spend stars on color/seasonal themes and Cali hats (voluntary, nothing lost)
js/13-topics.js     topic picker (first screen): choose a topic, then Learn / Quiz show only that topic
js/14-progress.js   Progress tab: statistics cards, 7-day star chart, chapter bars, milestone badges
js/99-app.js        boot
build.js            zero-dependency bundler → dist/index.html (bunny PNGs inlined as data URIs) + copies audio/ → dist/audio/
tools/              voice pipeline: tts.config.json, build-manifest.js, gen-audio.js
assets/bunny/       Cali the bunny poses (320×320 transparent PNG): hello, cheer, encourage, listen, think, streak
audio/              generated MP3 clips (audio/id/ = Bahasa lines) + manifest.json
qa/                 Playwright checks (see below)
vercel.json         static deploy: build `node build.js`, publish `dist/`
```

Adding a lesson: append to `D.LESSONS` in `js/01-content.js` and add its id to a unit's
`lessons` list in `D.UNITS`. No UI code changes needed.

### Topics (the picker)

Topics are data too, in `D.TOPICS` (`js/01-content.js`). Each topic:

```
{ id:'calendar',          // unique id (also saved in cal_prefs.topic)
  hue:'h-blue',           // one of h-blue / h-green / h-gold / h-orange
  ico:'calendar',         // an icon key from js/02-icons.js
  coff:0,                 // colour offset into D.PASTEL_DEEP (tile colour)
  nm:['My Calendar','Kalender Saya'],   // name [EN, ID]
  dsc:['…','…'],          // short description [EN, ID]
  obj:['…','…'],          // learning objective shown in the dropdown [EN, ID]
  units:['ord','days','mon','pre','party','bd'], // Quiz units (ids from D.UNITS)
  cards:['ord1','ord2','ord3','days','mon','pre'] // Learn card sets (ids from D.CARD_TOPICS)
}
```

`D.TOPIC_DEFAULT` (`'calendar'`) is the fallback when a saved topic is unknown or
still `soon:true`. The real topics are **My Calendar**, **Colors** (Red, Blue, Yellow,
Green — from `colors.pdf`), **My Family** (Father, Mother, Brother, Sister — `family.pdf`),
**Hobbies** (Reading, Singing, Drawing, Swimming — `hobbies.pdf`), **Vegetables**
(Carrot, Tomato, Corn, Cabbage — `vegetables.pdf`) and **Letter Brush** (paint the
whole alphabet A–Z in order on an easel with a finger, mouse or stylus — 26 Learn
cards plus one interactive painting lesson with colour choices). Each Letter Brush
Learn card shows a real object photo, the letter pair, its phonics sound and the
example word (for example `Aa · /æ/ · Apple`). The photos live in
`assets/letters/` with sources listed in `assets/letters/CREDITS.md`. The
letter/example lines use the browser fallback voice until clips are recorded. The current topic's unit list lives in `h.topicUnits()`, its Learn
card sets in `h.topicCards()`, its name in `h.topicName()`, and `h.topic()` resolves the
saved id safely. To add a topic: create its lessons (in `D.UNITS`) and card sets (in
`D.CARD_TOPICS`), then add a `D.TOPICS` entry listing those ids — the picker tile appears
automatically. Add `soon:true` (and empty `units`/`cards`) for a "coming soon" placeholder.

## Run

- Just open `index.html` (or `dist/index.html`) in a browser, **or**
- `python3 -m http.server` (any static server works; there is no backend)

## Build (optional single-file artifact)

```
node build.js     # writes dist/index.html — everything inlined (incl. bunny PNGs), no dependencies
```

Fonts come from Google Fonts when online; the app falls back to system fonts offline and
everything else works.

## Cali's recorded voice (ElevenLabs → pre-generated MP3s)

Every spoken line plays a pre-generated MP3 of one friendly voice (currently
**Horatius**, an energetic ElevenLabs character/library voice,
`eleven_multilingual_v2`, `mp3_44100_64` — library voices need a paid plan for API use).
How it works:

- `h.speak(text)` looks the **exact text** up in `js/02b-voicemap.js` (generated) and
  plays `audio/<id>.mp3`; Bahasa lines live in `audio/id/<id>.mp3`.
- Missing/blocked/failed files fall back to the browser's `speechSynthesis`
  (en-US preferred, slow rate), so the app never goes silent.
- Nothing plays before the first tap (mobile autoplay rules); the one line a screen
  wanted is replayed right after that first tap.
- The **Sound** toggle stops playback immediately.
- Voice id / model / per-kind settings (word, sentence, instruction, praise,
  tryagain, id) live in `tools/tts.config.json` — nothing is hardcoded.
- **The API key is never in the repo or the browser**: `tools/gen-audio.js` reads
  `ELEVENLABS_API_KEY` from the environment or from the git-ignored `.env`.
  Speech **recognition** (the "Say it out loud!" exercises) is unchanged.

### Workflow

```
node tools/build-manifest.js        # scan js/01-content.js → audio/manifest.json + js/02b-voicemap.js
node tools/gen-audio.js --dry-run   # count lines/characters first — no API calls
node tools/gen-audio.js --jobs 1    # generate what's missing (free plans reject concurrency)
node tools/gen-audio.js --only praise --force   # redo one kind after tweaking settings
node build.js                       # dist/index.html + dist/audio/ for Vercel
```

The clip id is `sha1(text + voiceId + kind + settings)` (first 10 hex chars): change a
lesson line, the voice or the settings and the id changes, so re-running the commands
above only requests what's genuinely new. `gen-audio.js` never overwrites an existing
file unless you pass `--force`. It stops cleanly on 401/quota/voice-access and retries
429/409/5xx with backoff.

### Character budget (current state)

| set | lines | chars | status |
|---|---|---|---|
| core (words, instructions, sentences, praise, retry, celebration, Bahasa) | 287 | 7,338 | ✅ generated in `audio/` |
| birthday combinations ("… It is on the eleventh of June.") | 366 | 21,727 | ✅ generated in `audio/` |

All 653 lines (29,065 characters) are recorded with Horatius — including every
birthday combination, so nothing falls back to the browser voice. (Previously,
with George, the birthday set was deferred under the free plan's ≈10k chars/month.)

### Swap the voice or hand-record a line

- **New voice:** put its id in `tools/tts.config.json` (`voiceId`/`voiceName`), re-run
  `build-manifest.js`, then `gen-audio.js --jobs 1`, then `node build.js`.
  Note: free plans cannot synthesize *library* voices via the API (`paid_plan_required`)
  — a library voice like Horatius needs a paid plan; on free, use your own Voice Design voice.
- **Human recording:** record any line, encode as mp3, and overwrite the file directly,
  e.g. `cp my-recording.mp3 audio/da4f23fc24.mp3` ("Great job!"). The app plays whatever
  the file contains; the generator never touches existing files (skip-when-not-forced).
  Re-run `node build.js` to refresh `dist/`.

### Bahasa Indonesia lines to check yourself

These 34 lines (kind `id`) are spoken by the English voice — please listen and check the
pronunciation (files in `audio/id/`):

| file | text |
|---|---|
| `ce908eb5a3.mp3` | Kamu berhasil! Pelajaran selesai! |
| `3a2ecbf554.mp3` | Kerja bagus! Hampir sempurna! |
| `7015edb70c.mp3` | Latihan bagus — main lagi kapan pun! |
| `08f6306524.mp3` | Sempurna! Benar dari percobaan pertama! |
| `90e184309a.mp3` | Stiker ini sudah kamu punya — latihan yang bagus! |
| `6f3e0c1ad8.mp3` | Belum berpasangan. Coba pasangan lain! |
| `ffbb5ea4a3.mp3` | Main 1 kali lagi untuk stiker emas |
| `45796afce3.mp3` | Main 2 kali lagi untuk stiker emas |
| `fab904545e.mp3` | Minggu |
| `0bc2846f3f.mp3` | Senin |
| `cc85e221ed.mp3` | Selasa |
| `8d165e2639.mp3` | Kamis |
| `c4563049fa.mp3` | Kamu dapat stiker Bulan 1–6! |
| `7fd1430a85.mp3` | Kamu dapat stiker Bulan 7–12! |
| `f7313dc96f.mp3` | Kamu dapat stiker In dan On! |
| `a8628a8924.mp3` | Kamu dapat stiker ke-1 s/d ke-10! |
| `811dbb86f4.mp3` | Kamu dapat stiker ke-11 s/d ke-20! |
| `88640b869f.mp3` | Kamu dapat stiker ke-21 s/d ke-31! |
| `6b91b2714c.mp3` | Kamu dapat stiker Ketuk Tanggal! |
| `ce1b32e02e.mp3` | Kamu dapat stiker Pesta Mala! |
| `c5445a6977.mp3` | Kamu dapat stiker Thanksgiving! |
| `b596756ae0.mp3` | Kamu dapat stiker Tujuh Hari! |
| `69ec37c87e.mp3` | Kamu dapat stiker Ulang Tahunku! |
| `6c1fd22166.mp3` | Stiker emas untuk Bulan 1–6! Rajin sekali! |
| `5bd29a58e6.mp3` | Stiker emas untuk Bulan 7–12! Rajin sekali! |
| `1a6d014d0a.mp3` | Stiker emas untuk In dan On! Rajin sekali! |
| `968d6b5fa8.mp3` | Stiker emas untuk ke-1 s/d ke-10! Rajin sekali! |
| `bb4c49a493.mp3` | Stiker emas untuk ke-11 s/d ke-20! Rajin sekali! |
| `f7b1c467e9.mp3` | Stiker emas untuk ke-21 s/d ke-31! Rajin sekali! |
| `fc291e5c10.mp3` | Stiker emas untuk Ketuk Tanggal! Rajin sekali! |
| `4a88f7c21d.mp3` | Stiker emas untuk Pesta Mala! Rajin sekali! |
| `4e901e6653.mp3` | Stiker emas untuk Thanksgiving! Rajin sekali! |
| `d5a1e46f02.mp3` | Stiker emas untuk Tujuh Hari! Rajin sekali! |
| `2221dd64ad.mp3` | Stiker emas untuk Ulang Tahunku! Rajin sekali! |

If a line pronounces badly, the quickest fix is a human recording: overwrite
`audio/id/<id>.mp3` (see above).

### Deploy (Vercel)

`vercel.json` sets `buildCommand: node build.js` and `outputDirectory: dist`, so the
deployed site serves `dist/index.html` **and** `dist/audio/` (the bunny PNGs are inlined
into the HTML at build time). Keep the MP3s committed —
Vercel never calls the ElevenLabs API.

## Save data (localStorage, wrapped in try/catch — the app works without it)

- `cal` / `cal_p2` / `cal_p3` — per-profile progress:
  `{stars, earned, daysPlayed, lastDay, lessons:{id:{stars, plays}}, shop:{owned, theme, hat},
    stats:{answers, correct, wrong, plays, perfect}, activity:{'YYYY-MM-DD':{s,p,c,w}},
    streak:{cur, best, last}}`
  (the old `{done, play}` shape is migrated automatically; stars carry over. `stats`/`activity`/
  `streak` are optional in saves — older ones simply start from zero. `activity` keeps 60 days.)
- `cal_prefs` — `{sound, calm, lang, profile, unlockAll, voice, showTr, speed, topic}`

"Days played" counts calendar days touched. It never resets and never scolds; reset keeps it.

## Accessibility rules honored (PRD §2 + redesign brief)

- No timers/lives/loss anywhere; wrong answers come back at the end of the lesson as practice.
- One task per screen; touch targets ≥ 60px; works at 360px wide with no horizontal scroll.
- Full keyboard support: `Enter` checks/continues, `1-3` pick options, `Esc` asks to leave,
  `←`/`→` flip Learn cards, `Tab` + `Enter` drive the lesson's Back/Next arrows.
- During a quiz you can step between questions with **Back** / **Next** arrows: revisiting an
  answered question is practice only (no new stars), and skipped questions come back before the
  lesson ends.
- Visible focus rings, ARIA labels, `aria-live` feedback; every cue also has an icon + text.
- `prefers-reduced-motion` and Calm mode disable all animation and confetti (Calm = none at all).
- Speech (read-aloud) and UI sounds are optional: the app is fully usable without them.

## QA

```
python3 -m http.server 8901 &                 # serve the repo
npx playwright install firefox                # one-time
node qa/smoke.js                              # full touch + keyboard flows, 360/1280, calm
node qa/verify.js                             # edge cases: storage blocked, reduced motion,
                                              # file:// bundle, retry queue, Bahasa
node qa/voice.js                              # recorded voice: manifest coverage, clip routing,
                                              # fallback on missing file, Sound-off silence, speed
```

Both exit non-zero on any failure and expect "ALL GREEN".
