/* Shared calculations. No DOM, network calls or new student record format.
 * These functions use calendar dates rather than dividing milliseconds by 24h,
 * so daylight saving changes do not break a streak. */
'use strict';
window.QuestOverview = (() => {
    const SETTINGS_KEY = 'englishQuest.preferences.v1';
    const defaults = { practiceEnabled: false, practiceTime: '18:00', weeklyEnabled: false, weeklyTime: '19:00' };
    function preferences() {
        try {
            const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
            const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
            return { practiceEnabled: saved.practiceEnabled === true, weeklyEnabled: saved.weeklyEnabled === true,
                practiceTime: validTime(saved.practiceTime) ? saved.practiceTime : defaults.practiceTime,
                weeklyTime: validTime(saved.weeklyTime) ? saved.weeklyTime : defaults.weeklyTime };
        } catch { return { ...defaults }; }
    }
    function savePreferences(value) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(value)); }
    function dayKey(value = new Date()) {
        const d = new Date(value);
        if (!Number.isFinite(d.getTime())) return '';
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    function shift(date, days) {
        const d = new Date(date); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d;
    }
    function monday(date) { const d = new Date(date); return shift(d, -((d.getDay() + 6) % 7)); }
    // Merely opening a lesson or skipping all questions is not practice.
    function participated(q) { return (q.attempts || []).length > 0 || q.outcome === 'responded' || q.outcome === 'correct'; }
    function practicedSessions(sessions) { return sessions.filter(s => dayKey(s.startedAt) && s.questions.some(participated)); }
    function activity(sessions) {
        const days = new Map();
        for (const s of practicedSessions(sessions)) {
            const key = dayKey(s.startedAt);
            days.set(key, (days.get(key) || 0) + 1);
        }
        return days;
    }
    function streaks(days, now = new Date()) {
        const today = dayKey(now); const keys = [...days.keys()].filter(k => k <= today).sort();
        let best = 0, run = 0, previous = '';
        for (const key of keys) {
            const date = new Date(key + 'T12:00:00');
            run = previous === dayKey(shift(date, -1)) ? run + 1 : 1;
            best = Math.max(best, run); previous = key;
        }
        let cursor = days.has(today) ? new Date(now) : shift(now, -1), current = 0;
        while (days.has(dayKey(cursor))) { current++; cursor = shift(cursor, -1); }
        return { current, best, activeDays: keys.length };
    }
    function weekRange(which, now = new Date()) {
        const start = shift(monday(now), which === 'previous' ? -7 : 0);
        const end = which === 'previous' ? shift(start, 6) : now;
        return { start: dayKey(start), end: dayKey(end) };
    }
    function between(sessions, start, end) { return sessions.filter(s => { const day = dayKey(s.startedAt); return day && day >= start && day <= end; }); }
    // Speech machine estimates are deliberately not mixed with graded answers.
    function category(q) {
        const skill = String(q.skill || '');
        if (/^Audio: listening/.test(skill)) return 'Listening';
        if (/^Audio:/.test(skill)) return 'Speaking (participation)';
        if (/^Vocabulary/i.test(skill)) return 'Vocabulary';
        if (/Spelling/i.test(skill)) return 'Spelling';
        if (/Sentence/i.test(skill)) return 'Sentence construction';
        // Match the existing grammar engine's rule families, including articles and questions.
        if (/^(grammar|articles|regular plurals|questions|negatives|likes|possessives|ability|time|commands|place|possession)\b/i.test(skill)) return 'Grammar';
        if (/Reading/i.test(skill)) return 'Reading';
        return 'Other practice';
    }
    function summarize(sessions) {
        const active = practicedSessions(sessions);
        const groups = new Map(); const words = new Set(); const difficulties = new Map();
        let answered = 0, independent = 0;
        for (const session of active) for (const q of session.questions) {
            if (!participated(q) && q.outcome !== 'skipped' && !q.hints) continue;
            const name = category(q);
            if (!groups.has(name)) groups.set(name, { name, answered: 0, independent: 0, reviewed: 0, participation: 0 });
            const group = groups.get(name);
            if (participated(q)) group.participation++;
            if (name === 'Vocabulary' && participated(q) && q.prompt) words.add(String(q.prompt).trim().toLowerCase());
            const graded = q.graded && name !== 'Speaking (participation)';
            if (!graded) continue;
            const attempts = q.attempts || [];
            if (attempts.length) {
                answered++; group.answered++;
                if (q.outcome === 'correct' && attempts.length === 1 && attempts[0].correct === true && !q.hints) { independent++; group.independent++; }
            }
            if (attempts.some(a => a.correct === false) || q.hints || q.outcome === 'skipped') {
                group.reviewed++;
                const key = String(q.skill || name);
                difficulties.set(key, (difficulties.get(key) || 0) + 1);
            }
        }
        return { sessions: active.length, finished: active.filter(s => s.finishedAt).length, days: activity(active).size,
            words: words.size, answered, independent, groups: [...groups.values()], difficulties: [...difficulties].sort((a,b) => b[1]-a[1]) };
    }
    return { preferences, savePreferences, dayKey, shift, monday, participated, practicedSessions, activity, streaks, weekRange, between, summarize };
})();
