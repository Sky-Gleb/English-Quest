/* English Quest 7.1: sound coaching and adaptive selection.
 * Learning evidence is rebuilt from the ordinary reports (including old ones).
 * Scores are machine estimates, not diagnoses or school grades. */
'use strict';
window.QuestPhonemeCoach = (() => {
    // These are reference examples, NOT a rule that guesses sounds from spelling.
    // Only words already available at the student's level can be selected.
    const SOUNDS = {
        'ð': { label: 'soinnillinen TH', tip: 'Aseta kielen kärki kevyesti hampaiden väliin. Anna äänen väristä.', examples: ['brother','mother','father','this','that','they','these','those','the','there'] },
        'θ': { label: 'soinniton TH', tip: 'Aseta kielen kärki kevyesti hampaiden väliin ja puhalla ilmaa. Älä käytä ääntä.', examples: ['three','thirteen','thirty','thank you','mouth','teeth','thumb','think','Thursday','bathroom'] },
        'w': { label: 'W', tip: 'Pyöristä huulet hetkeksi ja avaa ne seuraavaan äänteeseen. Älä paina hampaita alahuuleen.', examples: ['water','window','wall','walk','white','where','what','when','why','we','winter','wolf'] },
        'v': { label: 'V', tip: 'Kosketa ylähampailla kevyesti alahuulta ja anna äänen väristä.', examples: ['very','van','vegetables','village','five','seven','eleven','have','love'] },
        'ɹ': { label: 'englannin R', tip: 'Nosta kielen kärkeä hieman koskematta suulakeen. Älä tärytä kieltä.', examples: ['red','run','room','rabbit','rain','rice','train','bread','brother','green'] },
        'æ': { label: 'avoin A', tip: 'Avaa suu reilusti ja pidä kieli suun etuosassa.', examples: ['apple','cat','hat','bag','black','happy','dad','map','hand','sandwich'] },
        'ɪ': { label: 'lyhyt I', tip: 'Pidä suu hieman auki ja sano lyhyt, rento vokaali.', examples: ['milk','fish','big','sit','six','sister','swim','pink','winter','ship'] },
        'i': { label: 'pitkä EE', tip: 'Levitä huulia hieman ja nosta kieltä suun etuosaan.', examples: ['cheese','green','three','tree','feet','see','sheep'] },
        'ʃ': { label: 'SH', tip: 'Pyöristä huulia hieman ja puhalla tasaista ilmaa kielen yli.', examples: ['shoe','shoes','fish','sheep','ship','shop','short','shirt','shower'] },
        'tʃ': { label: 'CH', tip: 'Sulje ilmavirta hetkeksi kielellä ja vapauta se heti SH-äänteeksi.', examples: ['cheese','chair','chicken','chocolate','watch','teacher','kitchen'] },
        'ŋ': { label: 'NG', tip: 'Nosta kielen takaosa suulakeen ja anna äänen kulkea nenän kautta.', examples: ['sing','long','strong','morning','evening','king','song','spring'] },
        'h': { label: 'H', tip: 'Anna ilman virrata kevyesti avoimen suun kautta ennen vokaalia.', examples: ['hat','house','happy','hand','hair','horse','hello','hot','home'] },
        'p': { label: 'P', tip: 'Sulje huulet hetkeksi ja avaa ne pienellä ilmavirran purskahduksella.', examples: ['pear','pen','pencil','pink','pet','apple','paper','park','pizza'] },
        'b': { label: 'B', tip: 'Sulje huulet hetkeksi ja avaa ne äänen väristessä.', examples: ['bread','banana','ball','bike','book','blue','brother','bus'] },
        'ʌ': { label: 'lyhyt UH', tip: 'Rentouta huulet ja pidä kieli lähellä suun keskiosaa.', examples: ['brother','mother','cup','bus','sun','run','under','lunch','duck'] },
        'l': { label: 'L', tip: 'Kosketa kielen kärjellä ylähampaiden takana olevaa harjannetta.', examples: ['leg','like','lamp','lake','lion','little','light','look'] }
    };
    const LOW = 60; // Conservative starting point, not a validated child-specific cutoff.
    const HIGH = 80;
    const DAY = 86400000;
    const norm = word => String(word ?? '').trim().toLowerCase();
    const aliases = new Map([['r','ɹ'], ['iː','i'], ['t͡ʃ','tʃ']]);
    const soundKey = sound => aliases.get(sound) || sound;
    function valid(phonemes) {
        return (Array.isArray(phonemes) ? phonemes : []).filter(p => p && typeof p.sound === 'string' && p.sound.length <= 16 && p.sound.length > 0 && /^[\p{L}\p{M}ːˈˌ]+$/u.test(p.sound) && Number.isFinite(p.accuracy) && p.accuracy >= 0 && p.accuracy <= 100).map(p => ({ sound: soundKey(p.sound), accuracy: p.accuracy }));
    }
    // Compatible with the score-only report format used since version 5.6.
    function parse(answer) {
        if (typeof answer !== 'string' || !answer.startsWith('Azure en-US estimate:')) return [];
        const part = answer.split('; phonemes ')[1];
        if (!part) return [];
        return valid(part.split(', ').map(pair => {
            const [sound, value] = pair.split('=');
            return { sound, accuracy: value && /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : NaN };
        }));
    }
    function feedback(phonemes) {
        const weakest = valid(phonemes).sort((a,b) => a.accuracy - b.accuracy).find(p => p.accuracy < LOW);
        if (!weakest) return null;
        const guide = SOUNDS[weakest.sound];
        return { sound: weakest.sound, label: guide?.label || 'sanan ääntäminen', tip: guide?.tip || 'Kuuntele koko sana hitaasti. Toista se rauhassa.', examples: guide?.examples || [] };
    }
    function history(sessions = QuestTracker.readAll().sessions) {
        const events = [];
        for (const session of sessions) {
            for (const q of session.questions || []) {
                if (q.skill !== 'Audio: phoneme assessment') continue;
                const scores = parse(q.attempts?.at(-1)?.answer);
                const time = Date.parse(q.firstSeenAt || session.startedAt);
                if (!scores.length || !Number.isFinite(time)) continue;
                // One observation per sound per question; repeated positions do not inflate counts.
                const grouped = new Map();
                for (const p of scores) grouped.set(p.sound, Math.min(grouped.get(p.sound) ?? 100, p.accuracy));
                for (const [sound, accuracy] of grouped) events.push({ sound, accuracy, time, word: norm(q.expected) });
            }
        }
        events.sort((a,b) => a.time - b.time);
        const map = new Map();
        for (const event of events) {
            const item = map.get(event.sound) || { sound: event.sound, words: new Set(), days: new Map(), latest: 0, lastScore: 0 };
            const day = new Date(event.time).toISOString().slice(0,10);
            item.words.add(event.word);
            // Same-day retries count as one daily observation (latest attempt).
            item.days.set(day, event.accuracy);
            item.latest = event.time;
            item.lastScore = event.accuracy;
            map.set(event.sound, item);
        }
        return [...map.values()].map(item => {
            const recent = [...item.days.values()].slice(-3);
            const lowDays = recent.filter(n => n < LOW).length;
            const goodDays = recent.filter(n => n >= HIGH).length;
            const state = item.lastScore < LOW ? (lowDays >= 2 ? 'Repeated practice suggested' : 'Review suggested') : goodDays >= 3 ? 'Familiar' : 'Learning';
            const interval = item.lastScore < LOW ? 0 : goodDays >= 3 ? 7 : item.lastScore >= HIGH ? 3 : 1;
            return { sound: item.sound, words: [...item.words], days: item.days.size, lowDays, lastScore: item.lastScore, state, due: item.latest + interval * DAY };
        });
    }
    function draw(pool, count = 5, sessions = QuestTracker.readAll().sessions, now = Date.now(), random = Math.random) {
        const candidates = [...new Map(pool.map(w => [norm(w.en), w])).values()];
        const targets = history(sessions).filter(s => s.due <= now).sort((a,b) => b.lowDays - a.lowDays || a.lastScore - b.lastScore);
        const result = [];
        // Reserve at most three slots for difficult/due sounds, then use a random mix.
        for (const target of targets) {
            if (result.length >= Math.min(3, count)) break;
            const words = new Set([...target.words, ...(SOUNDS[target.sound]?.examples || [])].map(norm));
            const matches = candidates.filter(w => words.has(norm(w.en)));
            if (!matches.length) continue;
            const selected = matches[Math.floor(random() * matches.length)];
            result.push(selected);
            candidates.splice(candidates.indexOf(selected), 1);
        }
        // A single difficult sound can receive a second targeted word if space remains.
        if (targets.length && result.length < Math.min(3, count)) {
            const t = targets[0];
            const words = new Set([...t.words, ...(SOUNDS[t.sound]?.examples || [])].map(norm));
            const matches = candidates.filter(w => words.has(norm(w.en)));
            if (matches.length) {
                const selected = matches[Math.floor(random() * matches.length)];
                result.push(selected); candidates.splice(candidates.indexOf(selected),1);
            }
        }
        while (result.length < count && candidates.length) result.push(candidates.splice(Math.floor(random() * candidates.length),1)[0]);
        return result;
    }
    return { feedback, history, draw, parse, SOUNDS };
})();
