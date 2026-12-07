/* English Quest: shared learning tracker.
 * All reports stay in this browser's localStorage. No network requests.
 * Each new play-through gets its own record; incomplete plays are retained.
 * The lesson calls start(), visit(), attempt(), hint(), leave() and finish().
 */
'use strict';
window.QuestTracker = (() => {
    const PREFIX = 'englishQuest.report.v1.';
    let session = null;
    let current = null;
    let storageFailed = false;
    function save() {
        if (!session)
            return;
        session.updatedAt = new Date().toISOString();
        try {
            localStorage.setItem(PREFIX + session.id, JSON.stringify(session));
            if (typeof window.dispatchEvent === "function" && typeof Event === "function")
                window.dispatchEvent(new Event("quest-workshop-progress"));
        }
        catch (error) {
            // A blocked or full browser store must never stop the child's game.
            storageFailed = true;
            console.warn('English Quest could not save a report.', error);
        }
    }
    // Beginner note: Create a new report for this play-through. Its unique ID also prevents duplicates during synchronisation.
    function start(lessonId, title, totalQuestions) {
        const id = globalThis.crypto?.randomUUID?.() ||
            Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
        session = {
            schema: 1,
            id,
            lessonId,
            title,
            totalQuestions,
            startedAt: new Date().toISOString(),
            updatedAt: null,
            finishedAt: null,
            questions: []
        };
        current = null;
        storageFailed = false;
        save();
    }
    // Beginner note: Create a question record the first time it is displayed. Redrawing the screen must not count as another question.
    function visit(missionIndex, questionIndex, detail) {
        if (!session)
            return;
        const id = `${missionIndex + 1}.${questionIndex + 1}`;
        current = session.questions.find(item => item.id === id);
        if (!current) {
            current = {
                id,
                ...detail,
                attempts: [],
                hints: 0,
                outcome: 'unfinished',
                firstSeenAt: new Date().toISOString()
            };
            session.questions.push(current);
            save();
        }
    }
    // Beginner note: Save a submitted answer, not individual keystrokes.
    function attempt(answer, correct) {
        if (!current || current.outcome !== 'unfinished')
            return;
        // Preferences are not tests: a child's personal answer is not stored.
        current.attempts.push({
            answer: current.graded ? String(answer) : null,
            correct: current.graded ? Boolean(correct) : null
        });
        if (correct)
            current.outcome = current.graded ? 'correct' : 'responded';
        save();
    }
    // Store only the machine's numeric pronunciation estimate, never a transcript
    // or binary recording. null correctness keeps this out of school-style grades.
    function assessment(summary) {
        if (!current || !['unfinished', 'responded'].includes(current.outcome) || current.skill !== 'Audio: phoneme assessment' || current.attempts.length >= 2)
            return;
        current.attempts.push({ answer: String(summary).slice(0, 1000), correct: null });
        current.outcome = 'responded';
        save();
    }
    // Participation without automatic assessment, never counted as correctness.
    function participate() {
        if (!current || current.outcome !== 'unfinished')
            return;
        current.outcome = 'responded';
        save();
    }
    function hint() {
        // Count each time a hint is opened, not when it is hidden.
        if (!current || current.outcome !== 'unfinished')
            return;
        current.hints++;
        save();
    }
    function leave(skipped) {
        // Clicking Skip after a correct answer must not erase the success.
        if (current && skipped && current.outcome === 'unfinished') {
            current.outcome = 'skipped';
            save();
        }
        current = null;
    }
    function finish() {
        if (!session)
            return;
        session.finishedAt = new Date().toISOString();
        save();
    }
    // Beginner note: Read saved reports so that the dashboard and adaptive engines can rebuild their learning history.
    function readAll() {
        const sessions = [];
        let unreadable = 0;
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || !key.startsWith(PREFIX))
                    continue;
                try {
                    const record = JSON.parse(localStorage.getItem(key));
                    if (record.schema !== 1 || !Array.isArray(record.questions))
                        throw Error('Invalid report');
                    sessions.push(record);
                }
                catch {
                    unreadable++;
                }
            }
            sessions.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
            return { sessions, unreadable, available: true };
        }
        catch {
            return { sessions, unreadable, available: false };
        }
    }
    function clearAll() {
        // Delete only English Quest reports, never other site data.
        try {
            const keys = Object.keys(localStorage).filter(key => key.startsWith(PREFIX));
            keys.forEach(key => localStorage.removeItem(key));
            return true;
        }
        catch {
            return false;
        }
    }
    return {
        start,
        visit,
        attempt,
        assessment,
        participate,
        hint,
        leave,
        finish,
        readAll,
        clearAll,
        hasSaveError: () => storageFailed
    };
})();
