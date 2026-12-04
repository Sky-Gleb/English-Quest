# English Quest — Lessons 5–20

## Install on GitHub Pages

This is an additive update for English Quest 4.0, not a full replacement. Extract the ZIP and upload all 20 files at the root of your existing repository. Replace `lessons.json`; leave `index.html`, `lesson-01.html` through `lesson-04.html`, `tracking.js`, `skills.js`, `parent.html`, `parent.css`, `parent.js` and `README.md` in place. The catalogue contains all 20 adventures. Existing local learning reports are not modified by the update. Parent reports from lessons 5–20 work only if the existing version 4.0 tracking and parent files are present.

## Files

- `lesson-05.html` … `lesson-20.html`: each defines `L`, an annotated lesson object. Edit this object to change content. The question objects contain `type`, `prompt`, `answer`, `skill`, `hint`, and `options` or `tiles` as appropriate.
- `quest-game.js`: shared game logic for the new lessons; it uses the existing `QuestTracker` API. A single event listener handles all buttons. `render()` redraws the current screen; `check()` validates submitted answers; `next()` advances the mission. No native text entry is used.
- `quest-game.css`: shared visual theme and mobile layout. Images and theme icons appear on the welcome screen, not vocabulary questions.
- `lessons.json`: menu catalogue. Add a lesson entry and a matching HTML file, and the menu discovers it. Increase the entry's `revision` when changing the lesson file. Increase the CSS/JS query version in lesson HTML when changing shared assets to reduce stale caching.

## Adding or editing questions

`choice`: give a unique set of options and one correct answer. `tiles`: include exactly the words in the answer, shuffled; punctuation at the end of sentences is handled by the engine. `spell`: use lowercase A–Z words (no names requiring capitalisation). `skill`: use a consistent English label so the parent dashboard groups equivalent skills. Reading questions use `Oikein`/`Väärin` and the mission's `story` array. Five missions per lesson: vocabulary, grammar, sentence building, spelling, reading. Each lesson contains 22 questions and is intended for approximately 20 minutes, with optional skips and no timer.

## Data and privacy

The existing tracker stores attempts, hints, skips and outcomes in browser localStorage. It does not send results to GitHub. Open the dashboard in the same browser and device to export results. Earlier reports remain intact. Grammar reference cards and the spelling model can provide support without a hint click, so “independent” means no recorded hint or wrong answer, not necessarily unaided recall. The spelling keyboard teaches letter order, not capitals. Sentence tiles teach word order, not free writing. No claims are made about the exact textbook vocabulary lists; these are original exercises based on the chapter outline. Later chapters are previews if the learner has not yet reached them in class.
