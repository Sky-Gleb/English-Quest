/* Audio practice is a SEPARATE skill. We derive it from the standard reports,
 * so backups, sync and deletion already work. No transcripts or audio blobs
 * enter the reports. Speech recognition is a machine match, not a grade. */
'use strict';
window.QuestAudioMemory = (() => {
    const norm = s => String(s ?? '').normalize('NFC').trim().toLowerCase();
    const pair = (en, fi) => JSON.stringify([norm(en), norm(fi)]);
    function read() {
        return QuestTracker.readAll().sessions;
    }
    // Beginner note: Reconstruct listening and speech recognition history from ordinary lesson reports.
    function memory(sessions = read()) {
        const map = new Map();
        const events = [];
        for (const session of sessions)
            for (const q of session.questions || []) {
                if (q.skill !== 'Audio: listening' && q.skill !== 'Audio: speech recognition')
                    continue;
                const tries = q.attempts || [];
                // Skips, microphone failures and unsubmitted items are not speech failures.
                if (!tries.length && q.outcome !== 'skipped')
                    continue;
                const listening = q.skill === 'Audio: listening';
                const word = listening ? { en: q.prompt, fi: q.expected } : { en: q.expected, fi: q.prompt };
                const k = q.skill + '|' + pair(word.en, word.fi);
                events.push({
                    k,
                    word,
                    skill: q.skill,
                    at: Date.parse(q.firstSeenAt),
                    tries,
                    hints: q.hints || 0,
                    skipped: q.outcome === 'skipped',
                    matched: q.outcome === 'correct'
                });
            }
        events.sort((a, b) => a.at - b.at);
        for (const e of events) {
            const s = map.get(e.k) || {
                ...e.word,
                skill: e.skill,
                seen: 0,
                correct: 0,
                retries: 0,
                hints: 0,
                skipped: 0,
                streak: 0,
                lastDay: null,
                due: 0
            };
            s.seen++;
            s.correct += Number(e.matched);
            s.retries += e.tries.filter(a => a.correct === false).length;
            s.hints += e.hints;
            s.skipped += Number(e.skipped);
            const clean = e.matched && e.tries.length === 1 && !e.hints;
            const day = new Date(e.at).toISOString().slice(0, 10);
            if (clean) {
                if (s.lastDay !== day) {
                    s.streak = Math.min(5, s.streak + 1);
                    s.lastDay = day;
                }
                s.due = e.at + 86400000 * [0, 1, 3, 7, 14, 30][s.streak];
            }
            else {
                s.streak = 0;
                s.lastDay = day;
                s.due = e.at;
            }
            map.set(e.k, s);
        }
        return map;
    }
    // Weighted random draw without duplicates, within the unlocked curriculum.
    // Beginner note: Select words using their audio practice history rather than spelling mastery.
    function draw(level, skill, count = 8, sessions = read(), now = Date.now()) {
        const m = memory(sessions);
        const pool = [...new Map(QuestVocabulary.catalogue().filter(w => w.level <= level).map(w => [pair(w.en, w.fi), w])).values()];
        const selected = [];
        while (pool.length && selected.length < count) {
            const weights = pool.map(w => {
                const s = m.get(skill + '|' + pair(w.en, w.fi));
                return !s ? 4 : s.due <= now ? (s.streak === 0 ? 10 : 6) : s.streak >= 3 ? .2 : 1;
            });
            let x = Math.random() * weights.reduce((a, b) => a + b, 0), i = 0;
            while (i < weights.length - 1 && (x -= weights[i]) >= 0)
                i++;
            selected.push(pool.splice(i, 1)[0]);
        }
        return selected;
    }
    function progress(sessions = read()) {
        return [...memory(sessions).values()];
    }
    return { draw, progress };
})();
