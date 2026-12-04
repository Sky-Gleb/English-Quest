# English Quest 4.0 — parent reports

A small static website for English practice. No installation, server-side code,
accounts or third-party libraries are required. The four original adventures
and their exercises are preserved. The new feature is local reporting.

## Install on your existing GitHub Pages site

1. Extract the ZIP. Open your English-Quest repository on GitHub.
2. Select **Add file → Upload files**. Upload the contents of the folder, not
   the ZIP or the folder itself. Keep every file at the repository root.
3. Replace index.html, lessons.json and all four lesson HTML files. Add the
   new JavaScript, parent page, and stylesheet. README.md is optional.
4. Commit to main. Check the deployment in the Actions tab. Refresh the site
   when deployment completes. The lesson catalogue revision is now 2, which
   changes the lesson URLs and helps prevent an old cached game from loading.
5. On the learner's phone, play a few questions, return to the homepage, and
   open **Vanhemmalle / Parent area**. Check the dashboard and export a report.

The existing website address stays the same. The parent page is parent.html.
If you see the old site after deployment, try a hard refresh or reopen the tab.

## Source code map

| File | Purpose |
|---|---|
| `index.html` | Adventure menu, fullscreen, and automatic catalogue updates |
| `lessons.json` | List of available adventures and their revision numbers |
| `lesson-01.html` | Original Breakfast Mission (older exercise format) |
| `lesson-02.html` – `lesson-04.html` | Other adventures, with lesson data and their game engine |
| `tracking.js` | Shared local reporting API used by all four lessons |
| `skills.js` | Labels connecting exercises in lessons 2–4 to English skills |
| `parent.html` | Structure of the parent dashboard |
| `parent.css` | Parent dashboard appearance and mobile layout |
| `parent.js` | Dashboard calculations, filters, text and JSON exports |

HTML defines the screen. CSS controls appearance. JavaScript controls behavior.
JSON is structured data: it is not executable code and does not allow comments.
JavaScript comments begin with `//`, or are enclosed in `/* ... */`.

## How reporting works

The game already has a current mission (`m`), question (`q`), screen (`mode`),
and answer (`typed`, `selected`, etc.). These are temporary variables.
Reporting is separate from the on-screen feedback. The engine calls:

```js
QuestTracker.start(lessonId, title, totalQuestions); // one new play-through
QuestTracker.visit(m, q, reportQuestion());          // question shown
QuestTracker.attempt(answer, isCorrect);             // answer submitted
QuestTracker.hint();                                // hint opened
QuestTracker.leave(skipped);                        // question left
QuestTracker.finish();                              // final screen reached
```

Each session has a unique storage key beginning `englishQuest.report.v1.`.
The report contains dates, lesson ID, question details, submitted answers,
correctness, hint openings, and question outcome. Every event is saved
immediately; leaving a lesson early retains its partial report. A second
play-through creates a separate report rather than overwriting the first.

For spelling, only submissions with Tarkista count as attempts. Deleting or
changing a letter is not a mistake. Preferences in lesson 1 are ungraded,
and their personal answer text is not retained. If the learner clicks Skip
after correctly answering a question, the correct outcome is preserved.

`parent.js` reads the reports, calculates summaries, and creates files locally.
No reporting data is uploaded or placed in the repository. The text export is
for sharing with ChatGPT; JSON preserves machine-readable question details.
Both follow the selected lesson filter.

## What the metrics mean

- Independent answer: first submitted answer correct with no hint opening.
  A reference table or answer shown before hiding a spelling word may still
  have helped. This is a practical indicator, not proof of unaided recall.
- Correct eventually: a correct submitted answer, even after retries or hints.
- Wrong attempts: number of incorrect submitted answers, not number of words
  the learner cannot spell. A question may have multiple attempts.
- Hint openings: each transition from hidden to shown. Closing a hint does
  not count; opening it again counts again.
- Skipped: a question explicitly skipped without a correct answer.
- Unfinished: a displayed question left without a correct answer or explicit
  skip. Questions never displayed are not counted as errors.
- Reached lesson end: final screen reached, even if some items were skipped.

The topic summaries count occurrences across sessions. A high retry count
may indicate a topic worth revisiting, but should not be treated as a grade.
The "Questions needing attention" section includes graded items with a
wrong attempt, hint or skip. The full history includes all seen items.

## Add another lesson later

Use one of lessons 2–4 as a template. Update the `L` lesson object (title,
ID, prompts, choices, answers, hints and story) and the theme/scene as needed.
The shared engine recognizes three question types: `choice`, `tiles`, `spell`.
Update `skills.js` with the lesson's skill labels in mission order (either a
single topic string for the mission, or an array of per-question topics).
The engine falls back to the mission title if no skill label is provided.
Add the new entry to `lessons.json` with the matching ID, HTML file, and
revision. Increment `revision` when replacing a lesson. Do not remove the
tracking script imports or the six QuestTracker calls.

## Privacy and limitations

Reports stay in localStorage on the same origin (website), browser profile
and device. A parent's computer will not automatically receive the phone's
reports. Open the dashboard on the phone and export them. Private browsing,
clearing site data, changing domain, or a full/blocked browser store can
prevent persistence or remove reports. The game continues if saving fails.

The parent page is deliberately separate from gameplay, but it is NOT
password-protected. Anyone using the same browser profile can open it. This
is not an access-control system. The site source is public, so do not add
names, school results, or exported reports to GitHub. Export only when you
intend to share. Delete reports only after closing active lesson tabs; an
active session could otherwise save again. Reports made before the update
cannot be reconstructed. This release does not provide resume functionality,
cross-device synchronization or automatic lesson generation.

## Verification

The four original lessons (88 questions total) were exercised in Chromium
with a mobile viewport and simulated storage/network, because the execution
environment blocks ordinary website navigation. Verified incorrect answers,
corrected answers, hints toggled twice, skipping, spelling with letter buttons,
word tiles, reaching the end, partial-session retention, dashboard filters,
JSON/text export content and local deletion. The real hosted URL, native
phone storage and native file download still require a smoke test after upload.
