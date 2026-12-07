/* English Quest: parent dashboard.
 * Read the same locally stored sessions as tracking.js, compute practice signals,
 * and export the selected records. This page never transmits reports.
 */
'use strict';
const $ = id => document.getElementById(id);
let records = [];
// A helper that uses textContent, not innerHTML, so answer text stays plain text.
function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined)
        node.textContent = text;
    if (className)
        node.className = className;
    return node;
}
// Speech matches are kept out of the normal answer/grammar metrics. The
// recogniser can mishear even correctly pronounced words.
function speechQuestion(q) {
    return q.skill === 'Audio: speech recognition' || q.skill === 'Audio: conversation recognition' || q.skill === 'Audio: phoneme assessment';
}
function wrong(question) {
    return question.attempts.filter(attempt => attempt.correct === false).length;
}
function independent(question) {
    return question.graded && question.outcome === 'correct' &&
        question.attempts.length === 1 && question.hints === 0;
}
function needsReview(question) {
    return question.graded && (wrong(question) > 0 || question.hints > 0 || question.outcome === 'skipped');
}
function selectedRecords() {
    return records.filter(session => $('filter').value === 'all' || session.lessonId === $('filter').value);
}
function date(value) {
    return new Date(value).toLocaleString();
}
function questionLine(q) {
    if (q.skill === 'Audio: phoneme assessment')
        return `${q.expected} — ${q.prompt} | ${q.attempts.length ? 'Machine estimate recorded' : q.outcome}`;
    if (speechQuestion(q))
        return `${q.prompt} → ${q.expected} | ${q.outcome === 'correct' ? 'recogniser matched' : q.outcome === 'responded' ? 'participated without assessment' : q.outcome} | machine non-matches: ${wrong(q)}`;
    return `${q.prompt} → ${q.expected ?? 'ungraded preference'} | ${q.outcome} | wrong: ${wrong(q)}, hints: ${q.hints}`;
}
function attemptsLine(q) {
    if (q.skill === 'Audio: phoneme assessment')
        return q.attempts.map(a => a.answer).join(' | ') || 'No phoneme assessment.';
    if (speechQuestion(q))
        return q.attempts.length ? 'Recognition outcomes: ' + q.attempts.map(a => a.answer).join(' → ') : 'No automatic speech assessment.';
    if (!q.graded)
        return 'Preference exercise (answer not stored).';
    return q.attempts.length ? 'Submitted: ' + q.attempts.map(a => `${a.answer} (${a.correct ? 'correct' : 'incorrect'})`).join(' → ') : 'No submitted answers.';
}
// Summaries count question occurrences across play-throughs, not unique questions.
// Beginner note: Count practice activity and separate speech estimates from ordinary graded questions.
function summarize(sessions) {
    const entries = sessions.flatMap(session => session.questions.map(question => ({ session, question })));
    const graded = entries.filter(e => e.question.graded && !speechQuestion(e.question));
    const topics = new Map();
    graded.forEach(({ question: q }) => {
        if (!topics.has(q.skill))
            topics.set(q.skill, {
                skill: q.skill,
                seen: 0,
                independent: 0,
                correct: 0,
                wrong: 0,
                hints: 0,
                skipped: 0,
                unfinished: 0,
                review: 0
            });
        const t = topics.get(q.skill);
        t.seen++;
        t.independent += Number(independent(q));
        t.correct += Number(q.outcome === 'correct');
        t.wrong += wrong(q);
        t.hints += q.hints;
        t.skipped += Number(q.outcome === 'skipped');
        t.unfinished += Number(q.outcome === 'unfinished');
        t.review += Number(needsReview(q));
    });
    const skills = [...topics.values()].sort((a, b) => b.review - a.review || b.wrong - a.wrong || a.skill.localeCompare(b.skill));
    return {
        entries,
        graded,
        skills,
        review: graded.filter(e => needsReview(e.question)),
        metrics: [
            ['Play-throughs', sessions.length],
            ['Reached lesson end', sessions.filter(s => s.finishedAt).length],
            ['Graded questions seen', graded.length],
            ['Independent answers', graded.filter(e => independent(e.question)).length],
            ['Correct eventually', graded.filter(e => e.question.outcome === 'correct').length],
            ['Wrong attempts', graded.reduce((n, e) => n + wrong(e.question), 0)],
            ['Hints opened (all)', entries.reduce((n, e) => n + e.question.hints, 0)],
            ['Skipped (all)', entries.filter(e => e.question.outcome === 'skipped').length],
            ['Unfinished (seen)', entries.filter(e => e.question.outcome === 'unfinished').length],
            ['Ungraded questions seen', entries.filter(e => !e.question.graded).length],
            ['Speech prompts seen (separate)', entries.filter(e => speechQuestion(e.question)).length]
        ]
    };
}
function skillLine(t) {
    return `${t.seen} seen · ${t.independent} independent · ${t.correct} correct · ${t.wrong} wrong attempts · ${t.hints} hints · ${t.skipped} skipped · ${t.unfinished} unfinished`;
}
// Beginner note: Draw the dashboard using the current lesson filter.
function render() {
    const sessions = selectedRecords();
    const data = summarize(sessions);
    renderVocabulary();
    renderGrammar();
    renderPhonemes(sessions);
    $('metrics').replaceChildren(...data.metrics.map(([label, count]) => {
        const card = element('div', undefined, 'metric');
        card.append(element('strong', String(count)), element('span', label, 'muted'));
        return card;
    }));
    $('skills').replaceChildren(...data.skills.map(t => {
        const card = element('div', undefined, 'skill');
        card.append(element('strong', t.skill), element('p', skillLine(t), 'muted'));
        return card;
    }));
    if (!data.skills.length)
        $('skills').append(element('p', 'No graded practice recorded yet.', 'muted'));
    $('items').replaceChildren(...data.review.map(({ session, question: q }) => {
        const card = element('div', undefined, 'item');
        card.append(element('p', `${session.title} · ${q.skill}`, 'muted'), element('strong', questionLine(q)), element('p', attemptsLine(q), 'muted'));
        return card;
    }));
    if (!data.review.length)
        $('items').append(element('p', 'No retries, hints or skips on graded items yet.', 'muted'));
    $('history').replaceChildren(...sessions.map(session => {
        const card = element('details');
        card.append(element('summary', `${session.title} — ${date(session.startedAt)}`), element('p', `${session.finishedAt ? 'Reached end' : 'Not finished'} · ${session.questions.length}/${session.totalQuestions} questions seen`, 'muted'));
        session.questions.forEach(q => {
            const item = element('div', undefined, 'skill');
            item.append(element('strong', `${q.id} · ${q.skill}`), element('p', questionLine(q)), element('p', attemptsLine(q), 'muted'));
            card.append(item);
        });
        return card;
    }));
    if (!sessions.length)
        $('history').append(element('p', 'Play a lesson on this device to create the first report.', 'muted'));
    ['exportText', 'exportJson', 'copy'].forEach(id => $(id).disabled = !sessions.length);
}
// Keep pronunciation separate from conventional question correctness. Show
// individual estimates, with dates, so an adult can compare repeated practice.
// Beginner note: Show machine pronunciation estimates in the parent area only.
function renderPhonemes(sessions) {
    const results = sessions.flatMap(s => s.questions.filter(q => q.skill === 'Audio: phoneme assessment' && q.attempts.length).map(q => ({ q, at: q.firstSeenAt })));
    results.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    const panel = $('phonemeResults');
    panel.replaceChildren();
    if (!results.length) {
        panel.append(element('p', 'No advanced assessments recorded yet.', 'muted'));
        return;
    }
    const sounds = QuestPhonemeCoach.history(sessions).sort((a,b) => b.lowDays - a.lowDays || a.lastScore - b.lastScore);
    panel.append(element('h3', 'Sound practice memory'));
    for (const sound of sounds) {
        const guide = QuestPhonemeCoach.SOUNDS[sound.sound];
        panel.append(element('p', `${sound.sound} — ${sound.state} · ${sound.days} practice day(s) · latest estimate ${sound.lastScore}/100 · examples: ${(guide?.examples || sound.words).slice(0,5).join(', ')}`));
    }
    panel.append(element('p', 'Only repeated observations suggest a pattern. Review dates guide selection; they are not mastery grades.', 'muted'));
    panel.append(element('p', `${results.length} assessed practice occurrence(s). Showing up to 50 most recent. All results remain in the session history and exports.`, 'muted'));
    for (const { q, at } of results.slice(0, 50)) {
        const item = element('div', undefined, 'skill');
        item.append(element('strong', `${q.expected} — ${q.prompt}`), element('p', date(at), 'muted'), element('p', attemptsLine(q)));
        panel.append(item);
    }
}
// Beginner note: Reload reports from browser storage, then redraw the dashboard.
function refresh() {
    const result = QuestTracker.readAll();
    records = result.sessions;
    const current = $('filter').value;
    const lessons = new Map(records.map(s => [s.lessonId, s.title]));
    $('filter').replaceChildren(new Option('All lessons', 'all'), ...[...lessons].sort().map(([id, title]) => new Option(title, id)));
    $('filter').value = lessons.has(current) ? current : 'all';
    $('status').textContent = !result.available ? 'Browser storage is unavailable. Reports cannot be read.' : `${records.length} local play-through(s).${result.unreadable ? ` ${result.unreadable} unreadable report(s).` : ''}`;
    render();
}
// Human-readable reports are designed to be pasted into a conversation.
// Beginner note: Build a readable plain-text export for sharing outside the app.
function textReport(sessions) {
    const d = summarize(sessions);
    const lines = [
        'ENGLISH QUEST – PARENT PRACTICE REPORT',
        `Exported: ${new Date().toISOString()}`,
        'Reports are question occurrences, not grades. Independent = first submitted answer correct and no hint; visible references may help.',
        'Ungraded preference answers are not stored. Unseen questions are not treated as incorrect.',
        '',
        'OVERVIEW',
        ...d.metrics.map(([k, v]) => `${k}: ${v}`),
        '',
        'SKILLS',
        ...d.skills.map(t => `${t.skill}: ${skillLine(t)}`),
        '',
        'QUESTION DETAILS'
    ];
    sessions.forEach(s => {
        lines.push('', `${s.title} (${s.lessonId}) | ${s.startedAt} | ${s.finishedAt ? 'Reached end' : 'Not finished'} | ${s.questions.length}/${s.totalQuestions} seen`);
        s.questions.forEach(q => lines.push(`${q.id} [${q.skill}] ${questionLine(q)}`, `  ${attemptsLine(q)}`));
    });
    lines.push('', 'ADAPTIVE GRAMMAR', ...QuestGrammar.progress(sessions).map(r => `${r.rule}: ${r.status}; ${r.independent}/${r.seen} independent; ${r.wrong} wrong; ${r.hints} hints; ${r.skipped} skips`));
    lines.push('', 'ADAPTIVE VOCABULARY (selected sessions)', ...vocabularyReport(sessions));
    lines.push('', 'AUDIO PRACTICE (machine recognition, NOT pronunciation grades)', ...QuestAudioMemory.progress(sessions).map(r => `${r.en} — ${r.fi} | ${r.skill}; ${r.correct}/${r.seen} matched; ${r.retries} retries; ${r.skipped} skips; ${r.hints} hints`));
    lines.push('', 'Use this report to suggest what to revisit. Do not equate retries with a learning diagnosis.');
    return lines.join('\n');
}
// Beginner note: Create a file download locally in the browser.
function download(content, extension, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const link = element('a');
    link.href = url;
    link.download = `English-Quest-report-${new Date().toISOString().slice(0, 10)}.${extension}`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// Vocabulary memory is cumulative across lessons, unlike the session filter.
function skillDescription(state) {
    if (!state.seen)
        return 'Not practised';
    const next = state.reviewDue ? 'review due' : state.nextReview ? 'next review ' + new Date(state.nextReview).toLocaleDateString() : '';
    return `${state.status} · ${state.independent}/${state.seen} unassisted · ${state.streak} successful day(s) in current streak · ${state.wrong} wrong attempts · ${state.hints} hints · ${state.skipped} skips${next ? ' · ' + next : ''}`;
}
function practised(row) {
    return row.recognition.seen || row.spelling.seen;
}
function review(row) {
    return [row.recognition, row.spelling].some(s => s.needsPractice || s.reviewDue);
}
function familiar(row) {
    return [row.recognition, row.spelling].some(s => s.status === 'Familiar');
}
// Beginner note: Display and filter the vocabulary learning history.
function renderVocabulary() {
    const rows = QuestVocabulary.progress(records);
    const counts = [
        ['Words practised', rows.filter(practised).length],
        ['Recognition familiar', rows.filter(r => r.recognition.status === 'Familiar').length],
        ['Spelling familiar', rows.filter(r => r.spelling.status === 'Familiar').length],
        ['Words due for review', rows.filter(review).length]
    ];
    $('vocabMetrics').replaceChildren(...counts.map(([label, count]) => {
        const card = element('div', undefined, 'metric');
        card.append(element('strong', String(count)), element('span', label, 'muted'));
        return card;
    }));
    const search = $('vocabSearch').value.trim().toLowerCase();
    const filter = $('vocabFilter').value;
    const filtered = rows.filter(r => (filter === 'all' || (filter === 'practised' && practised(r)) || (filter === 'review' && review(r)) || (filter === 'familiar' && familiar(r))) && (!search || `${r.en} ${r.fi}`.toLowerCase().includes(search)));
    filtered.sort((a, b) => Number(review(b)) - Number(review(a)) || Number(!!practised(b)) - Number(!!practised(a)) || a.en.localeCompare(b.en));
    $('vocabCount').textContent = `${filtered.length} word(s) shown. ${rows.length} word/meaning pairs including original spelling targets.`;
    $('vocabItems').replaceChildren(...filtered.map(r => {
        const item = element('div', undefined, 'vocab-row');
        item.append(element('h3', `${r.en} — ${r.fi}`), element('p', `Recognition: ${skillDescription(r.recognition)}`, 'muted'), element('p', `Spelling: ${skillDescription(r.spelling)}`, 'muted'));
        return item;
    }));
    if (!filtered.length)
        $('vocabItems').append(element('p', 'No matching practice records yet.', 'muted'));
}
// Beginner note: Display the grammar rule learning history.
function renderGrammar() {
    const rows = QuestGrammar.progress(records);
    $('grammarMemory').replaceChildren(...rows.map(r => {
        const item = element('div', undefined, 'skill');
        item.append(element('strong', r.rule), element('p', `${r.status} · ${r.independent}/${r.seen} independent · ${r.wrong} wrong attempts · ${r.hints} hints · ${r.skipped} skips${r.reviewDue ? ' · review due' : ''}`, 'muted'));
        return item;
    }));
    if (!rows.length)
        $('grammarMemory').append(element('p', 'No grammar practice recorded yet.', 'muted'));
}
function vocabularyReport(sessions) {
    const rows = QuestVocabulary.progress(sessions).filter(practised);
    return rows.length ? rows.map(r => `${r.en} — ${r.fi} | Recognition: ${skillDescription(r.recognition)} | Spelling: ${skillDescription(r.spelling)}`) : ['No vocabulary practice recorded.'];
}
$('vocabSearch').addEventListener('input', renderVocabulary);
$('vocabFilter').addEventListener('change', renderVocabulary);
$('filter').addEventListener('change', render);
$('refresh').addEventListener('click', refresh);
$('exportText').addEventListener('click', () => download(textReport(selectedRecords()), 'txt', 'text/plain;charset=utf-8'));
$('exportJson').addEventListener('click', () => download(JSON.stringify({
    schema: 1,
    exportedAt: new Date().toISOString(),
    sessions: selectedRecords(),
    audio: QuestAudioMemory.progress(selectedRecords()),
    grammar: QuestGrammar.progress(selectedRecords()),
    vocabulary: QuestVocabulary.progress(selectedRecords()).filter(row => row.recognition.seen || row.spelling.seen)
}, null, 2), 'json', 'application/json'));
$('copy').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(textReport(selectedRecords()));
        $('status').textContent = 'Report copied.';
    }
    catch {
        $('status').textContent = 'Clipboard unavailable. Use Download report instead.';
    }
});
window.addEventListener('pageshow', refresh);
window.addEventListener('storage', refresh);
window.addEventListener('quest-reports-changed', refresh);
refresh();
