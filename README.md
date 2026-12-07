# My Calendar Adventure

A gamified English learning website for elementary children (Unit 6: My Calendar). See `PRD.md`.

## Structure

```
index.html        dev entry: markup + links to css/ and js/ (works via file:// or any static server)
css/base.css      theme, top bar, buttons, base motion rules
css/screens.css   home, learn, game and birthday layout
css/fx.css        celebration effects (confetti, floats, drops, rank-up)
js/01-data.js     words, lessons, games, profiles, ranks, EN/ID strings
js/02-icons.js    inline SVG pictogram set (~30 consistent icons; no emoji for learning content)
js/03-core.js     state, storage, speech, i18n, screen plumbing
js/04-fx.js       celebration engine (calm-mode & reduced-motion safe)
js/05-home.js     map screen
js/06-learn.js    lesson cards
js/07-games.js    7 games + endings
js/08-birthday.js My Birthday
js/09-app.js      top bar wiring + init
build.js          zero-dependency bundler → dist/index.html
```

## Run

- Just open `index.html` in a browser, **or**
- `python3 -m http.server` (any static server works; there is no backend)

## Build (optional single-file artifact)

```
node build.js     # writes dist/index.html — everything inlined, no dependencies
```

Hosting: serve `dist/index.html` anywhere, or just upload the folder. Fonts come from Google
Fonts when online; the site falls back to system fonts offline and everything else works.

## Save data

- `localStorage["cal"]` — profile 1 progress: `{stars, done, play}`
- `localStorage["cal_p2"]`, `["cal_p3"]` — other profiles
- `localStorage["cal_prefs"]` — sound, calm, language, active profile

## Accessibility rules honored (PRD §2)

No timers/lives/loss; one task per screen; ≥52px targets; visible focus; never color- or
sound-only; `prefers-reduced-motion` and Calm mode disable every animation, including the
celebration confetti.
