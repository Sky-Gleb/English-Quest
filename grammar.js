/* Adaptive grammar: derive rule memory from existing reports; select fresh
 * questions without changing the order of the curriculum. No grades in game.
 * Grammar choice and sentence-building are tracked separately. */
'use strict';
window.QuestGrammar = (() => {
    const DAY = 86400000;
    const intervals = [0, 1, 3, 7, 14, 30];
    const norm = s => String(s || '').toLowerCase().replace(/[’‘]/g, "'");
    const bank = window.QuestGrammarBank;
    // Stable rule names let old and new reports contribute to the same skill.
    function rule(skill, prompt, answer) {
        const s = norm(skill), p = norm(prompt), a = norm(answer);
        if (!/^(grammar|articles|regular plurals|questions|negatives|likes|possessives|sentence order|ability|time|commands|place|possession)\b/.test(s))
            return null;
        const mode = s.startsWith('sentence order') ? 'Sentence order' : 'Grammar';
        let name;
        if (/whose/.test(s))
            name = 'whose';
        else if (/do you like/.test(s))
            name = 'do you like';
        else if (/do you have/.test(s))
            name = 'do you have';
        else if (/don't like/.test(s))
            name = 'don’t like';
        else if (/don't have/.test(s))
            name = 'don’t have';
        else if (/commands/.test(s))
            name = /don't/.test(s) ? 'negative commands' : 'commands';
        else if (/can/.test(s))
            name = /question/.test(s) ? 'can questions' : 'can / can’t';
        else if (/articles/.test(s))
            name = 'a / an';
        else if (/plurals/.test(s))
            name = 'regular plurals';
        else if (/apostrophe|possessive s|possession$/.test(s))
            name = 'possessive ’s';
        else if (/my\/your|this is \/ my/.test(s))
            name = 'my / your';
        else if (/where/.test(s))
            name = 'where';
        else if (/how many/.test(s))
            name = 'how many';
        else if (/questions: what/.test(s))
            name = 'what';
        else if (/questions: who/.test(s))
            name = 'who';
        else if (/question words/.test(s))
            name = 'question words';
        else if (/time/.test(s))
            name = 'telling time';
        else if (/place/.test(s))
            name = 'prepositions of place';
        else if (/have/.test(s))
            name = 'have';
        else if (/like/.test(s))
            name = 'I like';
        else if (/am\/is\/are|i am|they are|plural subject/.test(s)) {
            name = /question/.test(s) ? 'am / is / are questions' : 'am / is / are';
            // Two people or a plural noun is the important recurring difficulty.
            if (name === 'am / is / are' && (a === 'are' || /\bare\b/.test(a)) && !/^(you|we)\b/.test(p))
                name = 'am / is / are (plural subject)';
        }
        else
            name = s.replace(/^[^:]+:\s*/, '');
        return mode + ': ' + name;
    }
    function read() {
        return window.QuestTracker?.readAll()?.sessions || [];
    }
    // Beginner note: Rebuild grammar rule history from dated answers. Same-day practice does not increase the clean-day streak twice.
    function memory(sessions = read(), now = Date.now()) {
        const events = [], result = new Map();
        for (const session of sessions)
            for (const q of session.questions || []) {
                const key = rule(q.skill, q.prompt, q.expected);
                if (!key || !q.graded)
                    continue;
                const attempts = q.attempts || [], hints = q.hints || 0;
                if (!attempts.length && !hints && q.outcome !== 'skipped')
                    continue;
                const time = Date.parse(q.firstSeenAt || session.startedAt);
                if (!Number.isFinite(time))
                    continue;
                events.push({
                    key,
                    time,
                    clean: q.outcome === 'correct' && attempts.length === 1 && attempts[0].correct === true && !hints,
                    wrong: attempts.filter(a => a.correct === false).length,
                    hints,
                    skip: q.outcome === 'skipped'
                });
            }
        events.sort((a, b) => a.time - b.time);
        for (const e of events) {
            const s = result.get(e.key) || {
                rule: e.key,
                seen: 0,
                independent: 0,
                wrong: 0,
                hints: 0,
                skipped: 0,
                streak: 0,
                lastCleanDay: null,
                due: null,
                needsPractice: false
            };
            s.seen++;
            s.wrong += e.wrong;
            s.hints += e.hints;
            s.skipped += Number(e.skip);
            const day = new Date(e.time).toISOString().slice(0, 10);
            if (e.clean) {
                s.independent++;
                if (day !== s.lastCleanDay) {
                    s.streak = Math.min(5, s.streak + 1);
                    s.lastCleanDay = day;
                    s.needsPractice = false;
                }
                s.due = s.needsPractice ? e.time : e.time + intervals[s.streak] * DAY;
            }
            else if (e.wrong || e.hints || e.skip) {
                s.streak = 0;
                s.needsPractice = true;
                s.due = e.time;
                // A correction later today must not inflate the streak.
                s.lastCleanDay = day;
            }
            result.set(e.key, s);
        }
        return result;
    }
    // Beginner note: Prioritise difficult and due rules; reduce the frequency of familiar rules.
    function weight(s, now) {
        if (!s)
            return 4;
        if (s.needsPractice)
            return 12;
        if (s.due !== null && s.due <= now)
            return 6;
        return s.streak >= 3 ? 0.2 : 1;
    }
    function shuffle(a) {
        const r = [...a];
        for (let i = r.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [r[i], r[j]] = [r[j], r[i]];
        }
        return r;
    }
    function id(q) {
        return JSON.stringify([q.type, q.prompt, q.answer]);
    }
    function copy(q) {
        return {
            ...q,
            ...(q.options ? { options: shuffle(q.options) } : {}),
            ...(q.tiles ? { tiles: shuffle(q.tiles) } : {})
        };
    }
    // Beginner note: First choose a grammar rule, then an example of that rule. This avoids favouring large question banks.
    function choose(pool, count, chosen, states, now, preferWeak = false) {
        while (chosen.length < count) {
            let available = pool.filter(q => !chosen.some(c => id(c) === id(q)));
            if (!available.length)
                break;
            // First reserve a slot for a known difficulty, if available.
            if (preferWeak) {
                const weak = available.filter(q => states.get(rule(q.skill, q.prompt, q.answer))?.needsPractice);
                if (weak.length)
                    available = weak;
                preferWeak = false;
            }
            // Sample rules rather than giving rules with large banks an accidental advantage.
            const grouped = new Map();
            for (const q of available) {
                const k = rule(q.skill, q.prompt, q.answer);
                if (!grouped.has(k))
                    grouped.set(k, []);
                grouped.get(k).push(q);
            }
            const groups = [...grouped.entries()];
            const weights = groups.map(([k]) => weight(states.get(k), now) / (1 + chosen.filter(q => rule(q.skill, q.prompt, q.answer) === k).length));
            let x = Math.random() * weights.reduce((a, b) => a + b, 0), i = 0;
            while (i < weights.length - 1 && (x -= weights[i]) >= 0)
                i++;
            const group = groups[i][1];
            chosen.push(group[Math.floor(Math.random() * group.length)]);
        }
        return chosen;
    }
    // Beginner note: Select fresh examples while preserving the current lesson’s curriculum focus.
    function draw(level, type, count, current = [], sessions = read(), now = Date.now(), revision = false) {
        const states = memory(sessions, now), eligible = bank.filter(q => q.level <= level && q.type === type);
        const selected = [];
        // At least half the normal mission stays with the current lesson's rules.
        if (!revision && current.length) {
            const rules = new Set(current.map(q => rule(q.skill, q.prompt, q.answer)));
            const topic = eligible.filter(q => rules.has(rule(q.skill, q.prompt, q.answer)));
            choose([...new Map([...current, ...topic].map(q => [id(q), q])).values()], Math.ceil(count / 2), selected, states, now, true);
        }
        choose(eligible, count, selected, states, now, true);
        choose(current, count, selected, states, now);
        return shuffle(selected.map(copy));
    }
    function legacy(grammar, originals) {
        const current = originals.map(([s, a, answer, hint]) => ({
            type: 'choice',
            prompt: s + ' ___ ' + a,
            answer,
            options: ['am', 'is', 'are'],
            hint,
            skill: 'Grammar: am/is/are'
        }));
        const selected = draw(1, 'choice', grammar.length, current);
        grammar.splice(0, grammar.length, ...selected.map(q => {
            const [s, a] = q.prompt.split(' ___ ');
            return [s, a, q.answer, q.hint];
        }));
    }
    // Beginner note: Replace grammar and sentence-order missions with adaptive questions.
    function prepare(lesson, originals) {
        const level = Number(lesson.id.slice(-2));
        for (const [index, type] of [[1, 'choice'], [2, 'tiles']]) {
            const mission = lesson.missions[index];
            mission.questions = draw(level, type, originals[index].length, originals[index]);
            // A fixed reference from another rule could mislead or reveal answers.
            // Keep it as an optional per-question hint instead.
            mission.ref = null;
            mission.desc = type === 'choice' ? 'Valitse lauseeseen sopiva vaihtoehto.' : 'Kokoa englanninkielinen lause sanapainikkeilla.';
        }
    }
    function progress(sessions = read(), now = Date.now()) {
        return [...memory(sessions, now).values()].map(s => ({
            ...s,
            status: s.needsPractice ? 'Needs practice' : s.streak >= 3 ? 'Familiar' : 'Learning',
            reviewDue: s.due !== null && s.due <= now
        })).sort((a, b) => Number(b.needsPractice) - Number(a.needsPractice) || b.wrong - a.wrong || a.rule.localeCompare(b.rule));
    }
    return { rule, draw, legacy, prepare, progress };
})();
