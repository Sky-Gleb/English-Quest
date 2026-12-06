/* English Quest: shared gameplay engine for Lessons 5–20.
 * Lesson files define L (title, missions, questions and skill tags).
 * tracking.js saves session data locally; parent.html reads those reports.
 * This engine manages screens, feedback, word tiles and the A–Z keyboard.
 * Edit question content in the lesson HTML, not here.
 */
'use strict';
// Original spelling targets stay available even when the lesson is replayed.
const originalSpelling = (L.missions[3]?.questions || []).map(q => ({ en: q.answer, fi: q.prompt }));
const originalGrammar = L.missions.map(mission => mission.questions.map(q => ({ ...q })));
const screen = document.querySelector('#screen'), full = document.querySelector('#full');
// Each question gets a human-readable topic for the parent report.
// Beginner note: Convert the current question into the common report format.
function reportQuestion() {
    const mission = L.missions[m];
    const question = mission.questions[q];
    const skill = question.skill;
    return {
        mission: mission.title,
        skill: skill || mission.title,
        prompt: question.prompt,
        expected: question.answer,
        graded: true
    };
}
// Game state: current mission, question, screen and answer.
let m = 0, q = 0, mode = 'home', hint = false, feedback = '', correct = false, covered = false, typed = '', chosen = null, selected = [];
// Escape text before putting it into HTML.
const E = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Beginner note: Generate a button with a data-action attribute. The click handler reads that attribute.
function button(label, act, cls = '', attrs = '') {
    return `<button type="button" class="${cls}" data-action="${E(act)}" ${attrs}>${E(label)}</button>`;
}
function path() {
    return `<div class="path" aria-label="Tehtävä ${m + 1} / ${L.missions.length}">${L.missions.map((_, i) => `<span class="${i < m ? 'done' : i === m ? 'active' : ''}"></span>`).join('')}</div>`;
}
// Reset the temporary answer state between questions.
// Beginner note: Reset only the current answer, leaving the lesson history intact.
function clear() {
    hint = false;
    feedback = '';
    correct = false;
    covered = false;
    typed = '';
    chosen = null;
    selected = [];
}
// Move forward and mark the report finished on the last question.
// Beginner note: Move to the next question or mission and finish the report at the end.
function next() {
    q++;
    clear();
    if (q >= L.missions[m].questions.length) {
        m++;
        q = 0;
        mode = m === L.missions.length ? 'end' : 'intro';
        if (mode === 'end')
            QuestTracker.finish();
    }
    render();
}
function controls(canHint = true) {
    return `<div class="controls">${!correct && canHint ? button(hint ? 'Piilota vihje' : '💡 Vihje', 'hint', 'secondary') : ''}${!correct ? button('Ohita', 'skip', 'secondary') : button('Jatka →', 'next', 'primary')}</div>`;
}
function scene() {
    return `<div class="scene ${E(L.theme)}" aria-hidden="true">${L.scene.map(i => `<span class="icon">${i}</span>`).join('')}</div>`;
}
// Draw the current screen; visiting a question is recorded only once.
// Beginner note: Draw the appropriate screen from the current game state.
function render() {
    if (mode === 'play')
        QuestTracker.visit(m, q, reportQuestion());
    let html = '';
    if (mode === 'home') {
        html = scene() + `<div class="card stack"><p class="kicker">${L.revisionMode ? "Harjoitushuone" : "Seikkailu " + L.id.slice(-2)}</p><h1>${E(L.title)}</h1><p>${E(L.intro)}</p><p class="muted">Saat yrittää uudelleen, pyytää vihjeen tai ohittaa tehtävän. Ääneen puhuminen ei ole pakollista.</p>${button('Aloita seikkailu →', 'start', 'primary big')}</div>`;
    }
    else if (mode === 'end') {
        html = `<div class="card stack"><div class="finish" aria-hidden="true">${L.icon}</div><p class="kicker">Seikkailu päättyi</p><h1>Well done!</h1><p>Harjoittelit englantia omassa tahdissasi. Jokainen yritys auttaa oppimaan.</p><a class="library-link" href="./index.html">← Takaisin seikkailuihin</a>${button('Pelaa uudelleen', 'restart', 'primary')}</div>`;
    }
    else {
        const M = L.missions[m], Q = M.questions[q];
        html = path();
        if (mode === 'intro') {
            html += `<div class="card stack"><p class="kicker">Tehtävä ${m + 1} / ${L.missions.length}</p><h2>${E(M.title)}</h2><p class="muted">${E(M.desc)}</p>${M.ref ? `<div class="reference">${E(M.ref)}</div>` : ''}${button('Aloita →', 'play', 'primary big')}</div>`;
        }
        else {
            let body = `${M.story ? `<div class="story" lang="en">${M.story.map(E).join('<br>')}</div>` : ''}<div class="prompt">${E(Q.prompt)}</div>`;
            if (Q.type === 'choice') {
                body += `<div class="choices ${Q.options.some(x => x.length > 16) ? 'long' : ''}">${Q.options.map((x, i) => button(x, 'answer:' + i, chosen === i ? 'selected' : '', correct ? 'disabled' : '')).join('')}</div>`;
            }
            if (Q.type === 'spell') {
                body += `<div class="word" lang="en">${!covered || correct || hint ? E(Q.answer) : '•••••'}</div>${!covered && !correct ? button('Piilota sana', 'cover', 'primary') : ''}${covered && !correct ? `<div class="spell-answer" role="status" aria-label="Koottu sana" lang="en">${E(typed)}</div><div class="keyboard" role="group" aria-label="Kirjaimet">${[...'abcdefghijklmnopqrstuvwxyz'].map(c => button(c, 'letter:' + c, '', typed.length >= 24 ? 'disabled' : '')).join('')}</div><div class="keyboard-tools">${button('⌫ Poista kirjain', 'backspace', 'secondary', typed ? '' : 'disabled')}${button('Tyhjennä', 'erase', 'secondary', typed ? '' : 'disabled')}</div>${button('Tarkista', 'check', 'primary spell-check', typed ? '' : 'disabled')}` : ''}`;
            }
            if (Q.type === 'tiles') {
                body += `<div class="sentence" aria-label="Koottu lause" lang="en">${selected.map((i, j) => button(Q.tiles[i], 'remove:' + j, '', correct ? 'disabled' : '')).join('')}</div>${correct ? '' : `<div class="tile-bank">${Q.tiles.map((x, i) => button(x, 'tile:' + i, '', selected.includes(i) ? 'disabled' : '')).join('')}</div><div class="keyboard-tools">${button('⌫ Poista sana', 'backspace', 'secondary', selected.length ? '' : 'disabled')}${button('Tyhjennä', 'erase', 'secondary', selected.length ? '' : 'disabled')}</div>${button('Tarkista', 'check', 'primary spell-check', selected.length === Q.tiles.length ? '' : 'disabled')}`}`;
            }
            html += `<div class="card ${Q.type === 'spell' ? 'spell-card' : ''}"><div class="row"><p class="kicker">Tehtävä ${m + 1} / ${L.missions.length}</p><p class="muted">${q + 1} / ${M.questions.length}</p></div><h2>${E(M.title)}</h2><p class="muted">${E(M.desc)}</p>${M.ref ? `<div class="reference">${E(M.ref)}</div>` : ''}${body}${hint ? `<div class="hint">${E(Q.hint)}</div>` : ''}<div class="feedback" role="status" aria-live="polite">${E(feedback)}</div></div>` + controls(Q.type !== 'spell' || covered);
        }
    }
    screen.innerHTML = html;
}
// Beginner note: Compare a submitted answer and give supportive feedback.
function check(a, Q) {
    QuestTracker.attempt(a, a === Q.answer);
    if (a === Q.answer) {
        correct = true;
        feedback = ['Hyvä!', 'Hyvin huomattu!', 'Juuri niin!'][q % 3] + (Q.type === 'tiles' ? ' ' + Q.answer + (Q.prompt.endsWith('?') ? '?' : '.') : '');
    }
    else
        feedback = 'Hyvä yritys! Voit kokeilla uudelleen tai käyttää vihjettä.';
}
// Handle button taps (one listener for all dynamically created buttons).
screen.addEventListener('click', e => {
    const b = e.target.closest('button[data-action]');
    if (!b || b.disabled)
        return;
    const act = b.dataset.action;
    if (act === 'start' || act === 'restart') {
        // Generate the new vocabulary and spelling questions before tracking begins.
        if (L.revisionMode)
            QuestRevision.prepare(L);
        else {
            QuestVocabulary.prepare(L, originalSpelling);
            QuestGrammar.prepare(L, originalGrammar);
        }
        QuestTracker.start(L.id, L.title, L.missions.reduce((sum, mission) => sum + mission.questions.length, 0));
        m = 0;
        q = 0;
        clear();
        mode = 'intro';
        render();
        return;
    }
    if (act === 'play') {
        mode = 'play';
        render();
        return;
    }
    if (mode !== 'play')
        return;
    if (act === 'skip' || act === 'next') {
        QuestTracker.leave(act === 'skip');
        next();
        return;
    }
    if (correct)
        return;
    const Q = L.missions[m].questions[q];
    if (act === 'hint') {
        hint = !hint;
        if (hint)
            QuestTracker.hint();
    }
    if (act === 'cover') {
        covered = true;
        hint = false;
    }
    if (act.startsWith('answer:') && Q.type === 'choice') {
        chosen = Number(act.slice(7));
        check(Q.options[chosen], Q);
    }
    if (Q.type === 'spell' && covered) {
        if (act.startsWith('letter:') && typed.length < 24) {
            typed += act.slice(7);
            feedback = '';
        }
        if (act === 'backspace') {
            typed = typed.slice(0, -1);
            feedback = '';
        }
        if (act === 'erase') {
            typed = '';
            feedback = '';
        }
        if (act === 'check' && typed)
            check(typed, Q);
    }
    if (Q.type === 'tiles') {
        if (act.startsWith('tile:')) {
            let i = Number(act.slice(5));
            if (!selected.includes(i))
                selected.push(i);
            feedback = '';
        }
        if (act.startsWith('remove:')) {
            selected.splice(Number(act.slice(7)), 1);
            feedback = '';
        }
        if (act === 'backspace') {
            selected.pop();
            feedback = '';
        }
        if (act === 'erase') {
            selected = [];
            feedback = '';
        }
        if (act === 'check' && selected.length === Q.tiles.length)
            check(selected.map(i => Q.tiles[i]).join(' '), Q);
    }
    render();
});
// Optional fullscreen controls; unsupported browsers still work.
function fsLabel() {
    full.textContent = document.fullscreenElement ? '⛶ Poistu koko näytöstä' : '⛶ Koko näyttö';
}
full.addEventListener('click', async () => {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        }
        else if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        }
        else {
            throw Error('unsupported');
        }
    }
    catch (e) {
        document.querySelector('#note').textContent = 'Selain ei tue koko näyttöä tässä näkymässä. Voit silti pelata normaalisti.';
    }
    fsLabel();
});
document.addEventListener('fullscreenchange', fsLabel);
render();
