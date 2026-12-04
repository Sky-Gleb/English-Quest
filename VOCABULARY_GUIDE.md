# English Quest 5.2 — cumulative vocabulary

## Deploy over 5.1

Upload all files in this update to the root of your existing GitHub Pages repository in a single commit. Replace the 20 lesson HTML files, quest-game.js, lessons.json and sw.js. Add vocabulary.js and this guide. Keep the existing index.html, app.js, dashboard, tracker, styles and manifest. No deletion of browser data is necessary. Close and reopen the installed app when online after deployment; refresh if needed. If you play offline, download the adventures again using the app settings after the new version is active.

## What changes

The vocabulary bank contains 322 English/Finnish entries in 20 groups. Each group becomes eligible at its numbered lesson. A new play-through of Lesson 1 draws six food words. Lessons 2–20 each draw three words from the current group plus two from earlier groups. The order and Finnish answer buttons are shuffled. The selection stays fixed within the current play-through. There is no requirement to finish previous lessons before playing a later one, and review words might not have appeared in earlier attempts.

Each spelling mission keeps two randomly selected original spelling targets and draws the remaining three words from that play-through's vocabulary when possible. If there are insufficient suitable words, earlier/current vocabulary supplies the remaining spelling targets. Multiword expressions and capitalized proper nouns are recognition-only because the original letter keyboard has no space or shift key. Grammar, sentence-building, personal preference and reading questions are unchanged. The parent dashboard records the exact generated question and answer, not the original static word list. Existing reports retain their original format.

## Edit the word bank

Open `vocabulary.js`. The `GROUPS` array contains pairs of English and Finnish words. For example:

```js
{ level: 1, topic: "Food", words: [
    ["apple", "omena"],
    ["bread", "leipä"],
    ["pear", "päärynä"],
] },
```

Add a new pair to the appropriate group, keeping the spelling and Finnish translation accurate. Keep at least six entries per group and avoid repeating English words or Finnish meanings unnecessarily. Use lowercase for common words and normal capitalization for weekdays. Change the `newCount` formula in `draw()` if you want to alter the current/review ratio. Keep the number of questions unchanged unless you also intend to change the lesson length. A new lesson beyond 20 needs a matching vocabulary group and a lesson catalogue entry.

## Code map

- `vocabulary.js`: editable vocabulary data and commented selection functions (`draw`, `choices`, `spellWords`, `legacy`, `prepare`).
- `lesson-01.html`: adapts the original array-based lesson to the shared bank.
- `lesson-02.html` through `lesson-04.html`: uses the shared bank but retains the original lesson engines.
- `quest-game.js`: the shared engine for lessons 5–20 prepares the random questions before starting the tracker.
- `lessons.json`: all existing lesson IDs are preserved; their revision numbers are incremented.
- `sw.js`: cache version 5.2 includes the new vocabulary script in the offline download.

The word bank does not access the network, store new personal data, or track mastery. Random draws are not guaranteed to be different on consecutive attempts. Prior errors are still recorded but are not yet weighted when selecting new questions. No changes were made to the tracker or dashboard.

## Testing

All 20 lessons were played through in Chromium at a mobile viewport using simulated resource loading and local storage. Eighty draws per lesson (1,600 total) were checked for valid options, level bounds, current/review balance and spellable answers. Exact generated prompts, retries, hints, skips, and the dashboard text export were checked. JavaScript syntax was validated for the new vocabulary script, engine and service worker. Live GitHub deployment and the actual phone's service-worker/offline update behavior remain to be verified.
