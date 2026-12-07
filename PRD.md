# PRD: My Calendar Adventure

## 1. Overview
A gamified English learning website for elementary children with special needs, based on Unit 6, "My Calendar". A working prototype (`index.html`, provided with this PRD) is the reference implementation. Where this PRD and the prototype differ, follow the PRD and report the difference.

**Learning goals:** use ordinal numbers; name days and months; use "on" for days and dates and "in" for months; say and write a birthday.

**Users:** children (primary), often with a teacher or parent beside them. Context suggests Indonesian speakers. Specific needs and reading levels are not yet known.

## 2. Principles (must hold in every feature)
- No timers, lives, lost points or failure screens.
- One task per screen, short simple English.
- Touch targets at least 52px high. Visible keyboard focus.
- Never rely on colour or sound alone.
- 2 or 3 choices per question.
- Respect `prefers-reduced-motion`.

## 3. Technical constraints
- Static site: one `index.html` with vanilla HTML, CSS and JS. No backend, accounts, analytics or build step.
- Progress in `localStorage` key `cal`: `{stars:number, done:{gameId:1}}`. Wrap access in try/catch.
- Read-aloud uses `speechSynthesis`, `lang="en-GB"`, rate 0.75. The site must work fully if speech is unavailable. Browsers may block speech before the first tap.
- Works from 400px wide upward, with no horizontal scroll.
- Fonts: Fredoka (headings), Andika (body), from Google Fonts with fallbacks. Single light theme: background `#dff1fb`, text `#17324d`, accent `#ffd23f`.

## 4. Screens

### 4.1 Top bar (always visible)
Map button, star count, sound on/off, calm mode on/off (disables the pop animation).

### 4.2 Home
Title, "Learn first, then play. Take your time.", Learn tiles, Play tiles, My Birthday tile (in Play), sticker book (x of 5), "Calendar Champion" message when all 5 are won, and a reset button that needs a second tap to confirm.

### 4.3 Learn mode (no scoring)
One card at a time: picture, large word, sentence, "Card x of y", Hear it, Back (disabled on first card), Next. The last card offers Play the game (matching game) and Learn again. Each card is read automatically when sound is on.

| Lesson | Cards | Content | Game |
|---|---|---|---|
| Ordinal Numbers | 31 | 1st/first to 31st/thirty-first; "Today is the first." | Number Ladder |
| Days | 7 | Sunday to Saturday with Indonesian: Minggu, Senin, Selasa, Rabu, Kamis, Jumat, Sabtu | Day Train |
| Months | 12 | January to December, an icon, "The 1st month." | Month Garden |
| In and On | 3 | "in + month: My birthday is in June." / "on + day: The party is on Monday." / "on + date: My birthday is on 3rd June." | In or On? |

### 4.4 Games

| id | Name | Questions |
|---|---|---|
| num | Number Ladder | 6 random from 1,2,3,4,7,11,12,17,22,23,26,30,31, ascending. Show the number, pick its word from 3. |
| day | Day Train | 7, in order from Sunday. Pick the next day from 3. Correct days join a train. Wrong answer hint gives the Indonesian name. |
| mon | Month Garden | 12, in order. "Which is the Nth month?", 3 choices. Hint: first 3 letters. |
| pre | In or On? | 6 shuffled, 2 choices, lock opens when correct. Hint: "Month only: in. Day or date: on." |
| story | Mala's Party | Story, then 4 questions with 3 choices. |

**In or On sentences:** My birthday is ___ June (in). The party is ___ Monday (on). My birthday is ___ 3rd June (on). Thanksgiving is ___ November (in). We play ___ Sunday (on). School starts ___ July (in).

**Story:** "Today is 6th April. It is Mala's 9th birthday. We put up balloons. We sing Happy Birthday. Our teacher gives her a cake. Mala is happy!"

| Question | Correct | Other choices |
|---|---|---|
| When is Mala's birthday? | 6th April | 16th April, 6th May |
| What do we put up? | Balloons | Shoes, Books |
| What does the teacher give her? | A cake | A ball, A hat |
| How does Mala feel? | Happy | Sad, Angry |

### 4.5 Game rules
- Choices are shuffled in num, day and mon.
- Correct: +2 stars on first try, +1 after any miss. Praise, then a Next button.
- Wrong: disable that choice, "Good try! Pick another one." plus hint.
- After 2 misses, point to the correct answer; the child still taps it.
- Progress dots show position. Questions are read aloud, with a Hear it button.
- Finishing awards that game's sticker. Offer Play again and Back to map. Replays earn stars again.

### 4.6 My Birthday
Choose month and date (February allows 29; date list follows the month). Show "My birthday is in {Month}." and "It is on {Nth} {Month}." "Say it with me" reads the date as an ordinal word.

## 5. Acceptance criteria
- All 4 lessons and 5 games can be completed by touch and by keyboard, with no console errors.
- Ordinal suffixes are correct for 1 to 31, including 11th, 12th, 13th.
- Stars and stickers survive a reload; reset clears them.
- Turning sound off stops speech immediately.
- Usable with speech and storage unavailable.

## 6. Backlog (not in the prototype; build only if asked)
1. Split number cards into 1–10, 11–20, 21–31.
2. Remember sound and calm settings.
3. Indonesian instruction toggle.
4. Calendar-grid date tapping game.
5. Thanksgiving true/false reading.
6. Listening activities with recorded audio.
7. Separate profiles for children sharing a device.

## 7. Open questions
- Which needs do the learners have (reading, autism, ADHD, hearing, motor)?
- Which devices and browsers will the class use?
- Where will the site be hosted, and must it work offline?
