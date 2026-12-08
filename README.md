# Cali's Calendar Club

A calm, gamified English learning website for elementary children — including children with
special needs — based on Unit 6, "My Calendar". See `PRD.md` for the principles. The UI follows
a lesson-path flow (structure, motion and feedback patterns inspired by language-learning apps)
but is fully original: mascot **Cali** (an SVG calendar character), our own name, colours and
sounds. No hearts, no timers, no failure screens, no competition.

## Structure

Navigation: **Learn** (study material, no stars) · **Quiz** (the lesson path) · **Stickers** · **Store** · **Settings**.

Store: children spend stars on 5 color themes and 4 hats for Cali. Spending is always a
confirmed, deliberate choice; stars are re-earnable by replaying; owned items re-equip for
free forever; "not enough stars" is a gentle nudge — nothing is ever taken away or lost.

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
css/30-screens.css  home path, lesson player, exercises, feedback, celebration, stickers, settings, birthday
css/40-fx.css       keyframes + decoration-only effects (all disabled by Calm / reduced-motion)
js/01-content.js    ALL learning content as data: units, lessons, exercises, EN/ID strings
js/02-icons.js      inline SVG pictograms + Cali mascot (no emoji for learning content)
js/03-core.js       state, storage, speech (en-GB + voice picker, energy styles), Web Audio UI sounds
js/04-shell.js      top bar, bottom tabs / sidebar, router, confirm dialog, toast, confetti
js/05-path.js       Quiz tab: winding unit path with locked / current / done nodes
js/06-lesson.js     lesson player: progress, retry-at-end queue, feedback, celebration
js/07-exercises.js  the five exercise kinds (choice, match, build, gap, listen)
js/08-rewards.js    sticker book
js/09-settings.js   profiles, sound/calm/language, voice picker, teacher "unlock all", reset
js/10-birthday.js   My Birthday activity
js/11-learn.js      Learn tab: unscored study cards (PRD §4.3) with a "Try the quiz" bridge
js/12-store.js      Store: spend stars on color themes and Cali hats (voluntary, nothing lost)
js/99-app.js        boot
build.js            zero-dependency bundler → dist/index.html
qa/                 Playwright checks (see below)
```

Adding a lesson: append to `D.LESSONS` in `js/01-content.js` and add its id to a unit's
`lessons` list in `D.UNITS`. No UI code changes needed.

## Run

- Just open `index.html` (or `dist/index.html`) in a browser, **or**
- `python3 -m http.server` (any static server works; there is no backend)

## Build (optional single-file artifact)

```
node build.js     # writes dist/index.html — everything inlined, no dependencies
```

Fonts come from Google Fonts when online; the app falls back to system fonts offline and
everything else works.

## Save data (localStorage, wrapped in try/catch — the app works without it)

- `cal` / `cal_p2` / `cal_p3` — per-profile progress:
  `{stars, earned, daysPlayed, lastDay, lessons:{id:{stars, plays}}, shop:{owned, theme, hat}}`
  (the old `{done, play}` shape is migrated automatically; stars carry over)
- `cal_prefs` — `{sound, calm, lang, profile, unlockAll}`

"Days played" counts calendar days touched. It never resets and never scolds; reset keeps it.

## Accessibility rules honored (PRD §2 + redesign brief)

- No timers/lives/loss anywhere; wrong answers come back at the end of the lesson as practice.
- One task per screen; touch targets ≥ 60px; works at 360px wide with no horizontal scroll.
- Full keyboard support: `Enter` checks/continues, `1-3` pick options, `Esc` asks to leave,
  `←`/`→` flip Learn cards.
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
```

Both exit non-zero on any failure and expect "ALL GREEN".
