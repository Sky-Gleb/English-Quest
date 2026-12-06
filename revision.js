/* Dedicated practice adventures. Never treat a revision ID as a curriculum level.
 * The highest ordinary lesson actually started is the ceiling. */
'use strict';
window.QuestRevision = (() => {
    // Beginner note: Find the highest ordinary lesson with at least one recorded question.
    function level() {
        const sessions = QuestTracker.readAll().sessions;
        return sessions.reduce((highest, s) => {
            const n = /^lesson-\d+$/.test(s.lessonId) ? Number(s.lessonId.slice(7)) : 0;
            return n >= 1 && n <= 20 && s.questions.length ? Math.max(highest, n) : highest;
        }, 1);
    }
    // Beginner note: Build only the missions needed for the chosen revision room.
    function prepare(lesson) {
        const unlocked = level();
        const mode = lesson.revisionMode;
        const words = QuestVocabulary.revision(unlocked, mode === 'words' ? 10 : mode === 'mixed' ? 5 : 0, mode === 'words' ? 8 : mode === 'mixed' ? 5 : 0);
        const groups = [];
        const add = (title, desc, questions) => {
            if (questions.length)
                groups.push({ title, desc, questions });
        };
        add('Word chest', 'Lue sana ja valitse suomennos.', words.recognition);
        if (mode !== 'words') {
            add('Grammar forge', 'Valitse lauseeseen sopiva vaihtoehto.', QuestGrammar.draw(unlocked, 'choice', mode === 'grammar' ? 9 : 5, [], undefined, Date.now(), true));
            add('Build the bridge', 'Kokoa englanninkielinen lause.', QuestGrammar.draw(unlocked, 'tiles', mode === 'grammar' ? 7 : 4, [], undefined, Date.now(), true));
        }
        add('Secret words', 'Katso sanaa ja kokoa se muistista.', words.spelling);
        lesson.missions = groups;
    }
    return { level, prepare };
})();
