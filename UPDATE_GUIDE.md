# English Quest 5.4 — grammar, revision adventures and sync

## Install this update

The ZIP contains an `upload` folder. Upload **the contents of that folder** to the root of your existing GitHub Pages repository, replacing matching files. Do not upload the folder itself or the SQL setup file. The update assumes version 5.3 is already deployed. Keep the existing app icons, manifest, app.js, offline.html, tracking.js, skills.js and quest-game.css in the repository. Close every open app/browser tab and reopen while online. Do not clear browser data: that would delete existing learning records. If the service worker is waiting for old windows to close, close them all and reopen. Use the existing offline download button to refresh the offline copy once the update is live.

## What changes

- 20 ordinary adventures retain their existing vocabulary, spelling and reading structure. Grammar and sentence-building prompts now vary each replay. At least half the normal grammar/tiles questions address the current lesson's rules; remaining places can revisit eligible earlier rules. Lesson 1 uses its existing four-question am/is/are mission, with more examples including plural subjects. The initial 175-question grammar bank is drawn from the actual lesson content plus beginner variants. Only the earliest eligible level and rule are used for sampling; no question from a later level is introduced by this engine.
- The three revision adventures are separate from regular lessons. Word Library (10 recognition + 8 spelling), Grammar Forge (9 grammar + 7 sentence building) and Memory Castle (5 recognition + 5 grammar + 4 sentence building + 5 spelling). Each draws a new set every time. The review ceiling is the highest ordinary lesson with at least one recorded question, or lesson 1 if there are no reports. The revision IDs 21–23 never unlock future material. These are shorter focused practice rounds, not tests. They do not include voice features.
- Grammar memory is calculated from existing report data, with separate recognition-of-rule and sentence-building categories. A wrong answer, hint or explicit skip makes a rule more likely to return. A clean answer on a later day starts rebuilding familiarity, and three successful practice days indicate familiarity. Review intervals are 1, 3, 7, 14 and 30 days. Simply opening or abandoning a question without a response is not a failure. The rule matching is heuristic; it is not a diagnostic assessment. Fixed mission references have been removed from the adaptive grammar missions so hints are relevant to the specific question. All original local report keys remain unchanged.
- Parent dashboard and both reports include grammar memory. The JSON backup includes all sessions, independent of the dashboard filter.

## Cross-device transfer without a cloud account (works immediately)

1. On the device used to play, open Parent area → Cross-device synchronisation.
2. Select Download full backup. Keep the JSON file private; it contains detailed learning records.
3. Transfer it using your own trusted file-sharing method, then open Parent area on the second device. Select Import JSON backup and confirm.
4. Imported sessions merge with local sessions by the original unique session ID. More complete versions replace partial versions. Re-importing the same backup does not double-count results. Recognition, spelling and grammar memory are rebuilt from those sessions. This is manual transfer, not automatic cloud sync. Export regularly.

## Optional automatic sync: create your own private Supabase project

No new service is required for playing offline or using manual backup/import. Automatic cloud sync needs a backend because GitHub Pages hosts static public files. The app does not contain project credentials and makes no cloud sync requests before you connect. This is intended for one learner across the parent's own trusted devices.

1. Go to https://supabase.com/dashboard and create a project, e.g. `english-quest-private`. Choose a specific EU region such as Stockholm (if available) or Frankfurt. Review the current plan limits, costs, privacy terms and data location before connecting. Keep the database password private.
2. In SQL Editor, create a new query, paste the complete contents of `sync-setup.sql` (outside the upload folder), and run it. This creates `public.quest_reports`, enables Row Level Security, grants only authenticated access, restricts records to the signed-in account, and provides an invoker-security merge function. Do not disable RLS. The project Data API must be enabled and expose the public schema.
3. In Authentication → Users, create a parent account with your own email and a strong password using the dashboard's Add user / Create user option. Confirm the parent account as required. Disable public signups and anonymous sign-ins in Authentication settings; keep email/password sign-in enabled. Do not make a child account. Use a unique password for this project. Enable MFA on your Supabase management account.
4. In the project's Connect/API keys settings, copy the HTTPS Project URL (`https://<project-ref>.supabase.co`) and the **publishable key** (or legacy `anon` key). NEVER use the secret key, service_role key, database password or a management token. Never commit your credentials, exports or student records to GitHub. See https://supabase.com/docs/guides/getting-started/api-keys and https://supabase.com/docs/guides/database/postgres/row-level-security.
5. Open English Quest → Parent area → Cross-device synchronisation → Cloud connection settings. Enter the project URL, publishable key, parent email/password, read the consent text, check the box and choose Connect and synchronise. Only do this on devices you control. The password is not saved by the app; the browser may independently offer to save it. A refresh/access token is persisted locally for automatic sync. These are sensitive session credentials. The app's parent area is not a password gate. Do not leave an authenticated device with untrusted users. All local learning records will be uploaded to this parent account, so never use one browser for unrelated children/accounts.
6. Repeat on the second device with the SAME project and SAME parent account. Use Sync now. Try a dummy learning session on one device first, return to the library, then sync on the second. Check that the dashboard contains it exactly once. Verify an anonymous or separate test account cannot read another user's records before using real student records. The supplied SQL implements owner-only RLS, but a live security test is still necessary. The cloud service stores report content; this is HTTPS plus access control, not end-to-end encryption.

After connecting, the app syncs when the library or parent dashboard is opened or made visible, when the network returns, and every 60 seconds while either screen is visible. It does not send records while the child is in an exercise; returning to the library triggers the next transfer. Sync may not finish if the device is closed immediately. To guarantee a transfer, wait for the successful sync message in Parent area before closing. Offline play continues normally, and the next successful sync merges new records. If a cloud request fails, local reports remain. If the account token is revoked/expired beyond recovery, disconnect and sign in again. The app downloads and merges remote session snapshots, then uploads local snapshots that are missing or newer. Server-side merge compares progress revision and last update time to prevent a delayed partial snapshot replacing a more complete one. One session is normally authored on one device; conflicting edits to the same imported unfinished session are not independently merged at the answer level (the more complete version wins). Date-based review assumes device clocks are correct.

Disconnect removes the locally stored connection/session tokens, not the cloud copies. It does not remotely revoke other sessions. To delete cloud history, disconnect all devices, remove the rows belonging to the parent account from Supabase using its authenticated/admin tools, and delete or retain local backups as desired. Do not reconnect a device that still holds records you wanted removed; it would upload them again. To fully revoke access, manage the account in Supabase. Clearing local records is blocked in the dashboard while connected, but local storage can still be cleared by the browser. Always export a backup before changes.

## Code map and how to extend it

| File | Purpose |
| --- | --- |
| `grammar-bank.js` | Editable question objects with `level`, `type`, `prompt`, `answer`, `options`/`tiles`, `hint`, and `skill`. Change exercise content here. |
| `grammar.js` | Maps historical skill names to stable rule categories, calculates review state and chooses new exercises. `draw()` handles level ceilings and sampling. |
| `vocabulary.js` | Existing 322-entry vocabulary bank, adaptive selection, plus new `revision()` API. |
| `revision.js` | Builds the three practice adventures from the adaptive engines. |
| `lesson-21.html`–`lesson-23.html` | Dedicated review pages using the shared game engine. |
| `quest-game.js` | Shared renderer; starts either regular or revision practice and uses the existing tracker. |
| `lesson-01.html`–`lesson-04.html` | Legacy inline renderers; grammar integration added while preserving their interface. |
| `tracking.js` (unchanged) | Local session history. No need to migrate or reset it. |
| `sync.js` | Validates and merges reports, manual import/export, optional authenticated REST sync. No secret keys in source. |
| `sync-ui.js` | Parent-only controls and status messages. |
| `sync-setup.sql` | Private backend schema, RLS policy, and conflict-safe merge function. Run on Supabase, not in GitHub. |
| `parent.html` / `.js` / `.css` | Grammar memory and sync interface; export reports. |
| `index.html` / `lessons.json` | Catalogue and separate revision adventure section. |
| `sw.js` | Cache version and public asset list, including new scripts. Never caches cloud requests. |

Example question:

```js
{
  level: 1, // Earliest lesson where this example may be used
  type: 'choice',
  prompt: 'My mom and dad ___ happy.',
  answer: 'are',
  options: ['am', 'is', 'are'],
  hint: 'Mom and dad = they. They are.',
  skill: 'Grammar: am/is/are'
}
```

For tiles, the `tiles` array must have exactly the words of `answer`, including duplicate words when needed; the engine shuffles the tiles. `rule()` in grammar.js maps tags and examples to the categories used in adaptive reports. Add explicit mappings when introducing new skills. The game expects each choice to have exactly one correct option. Keep the Finnish prompts unambiguous. For new regular levels beyond 20, extend the revision level ceiling in `revision.js` and keep revision IDs distinct (the existing 21–23 IDs are reserved). Increment the catalogue `revision` field and the cache version when publishing changes. Avoid editing stored reports manually.

## Validation performed

- Mobile Chromium simulation with real HTML/JS and simulated storage/network: all 20 regular adventures (440 question positions) and the three revision adventures (53 positions at level 20) completed; new catalogue rendered; dashboard and report generation worked; backup merge accepted valid data, rejected malformed records, ignored duplicates and preserved more complete versions.
- Node.js: 1,600 adaptive grammar draws across 20 levels; weak-rule priority, answer/tiles consistency, no future-level material, no duplicates in a draw. Tested same-day correction does not prematurely remove practice priority.
- Separate simulated device contexts: upload/download, no duplicate sessions, offline recovery, opt-out, no password persisted. The simulated server implements the intended merge semantics; it does not prove the actual Postgres function or RLS works in production.
- Live GitHub Pages, actual Supabase authentication, SQL execution, RLS enforcement, phone-specific PWA update behaviour, and native downloads were not tested. No cloud project has been provisioned and automatic cloud sync remains unconfigured. Run a dummy-record test before connecting real learning records.
