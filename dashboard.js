/* The parent dashboard builds its overview from real existing reports.
 * It does not change the adaptive engine or the report data. */
'use strict';
(() => {
    const $ = id => document.getElementById(id);
    const O = QuestOverview;
    function node(tag, text, cls) {
        const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el;
    }
    function cards(target, pairs) {
        $(target).replaceChildren(...pairs.map(([label, count]) => {
            const el = node('div', undefined, 'metric'); el.append(node('strong', String(count)), node('span', label, 'muted')); return el;
        }));
    }
    function recommendations(data) {
        const target = $('recommendations'); target.replaceChildren();
        const topics = data.groups.filter(g => g.reviewed > 0).sort((a,b) => b.reviewed-a.reviewed).slice(0,3);
        if (!topics.length) { target.append(node('p', data.sessions ? 'Continue with a new adventure or revisit a favourite room.' : 'Start an adventure to build a learning history.')); return; }
        const links = { Vocabulary: ['lesson-21.html','Word Library'], Spelling: ['lesson-21.html','Word Library'], Grammar: ['lesson-22.html','Grammar Forge'], 'Sentence construction': ['lesson-22.html','Grammar Forge'], Listening: ['audio-training.html?room=listen','Listening Tower'], Reading: ['index.html','a regular adventure'], 'Other practice': ['lesson-23.html','Memory Castle'] };
        for (const topic of topics) {
            const [href, label] = links[topic.name] || ['index.html','Adventures'];
            const row = node('p'); const link = node('a', label); link.href = href;
            row.append(node('strong', topic.name + ': '), document.createTextNode(`${topic.reviewed} question(s) with retries, hints or skips. Try `), link); target.append(row);
        }
    }
    function calendar(days, now) {
        const target = $('activityCalendar'); target.replaceChildren(); const start = O.shift(O.monday(now), -49);
        for (let week=0; week<8; week++) {
            const col = node('div', undefined, 'activity-week');
            col.append(node('span', O.dayKey(O.shift(start,week*7)).slice(5), 'muted'));
            for (let d=0; d<7; d++) {
                const key = O.dayKey(O.shift(start,week*7+d)); const count = days.get(key) || 0; const future = key > O.dayKey(now);
                const tile = node('span', future ? '–' : count ? '✓' : '·', 'activity-day' + (count && !future ? ' active' : '') + (future ? ' future' : ''));
                const description = `${key}: ${future ? 'future' : count + ' practice session(s)'}`;
                tile.title = description; tile.setAttribute('aria-label',description); col.append(tile);
            }
            target.append(col);
        }
    }
    function weeklyText() {
        const range = O.weekRange($('weeklyPeriod').value); const data = O.summarize(O.between(QuestTracker.readAll().sessions,range.start,range.end));
        const lines = ['ENGLISH QUEST — WEEKLY PARENT REPORT', `${range.start} to ${range.end} (local dates; by session start)`, '', `Practice days: ${data.days}`, `Practice sessions: ${data.sessions}`, `Reached adventure end: ${data.finished}`, `Vocabulary recognition words practised: ${data.words}`, `Graded questions attempted: ${data.answered}`, `Independent answers: ${data.independent}`, '', 'SKILL PRACTICE'];
        for (const g of data.groups) lines.push(`${g.name}: ${g.answered ? `${g.independent}/${g.answered} independent; ${g.reviewed} to revisit` : `${g.participation} participation occurrence(s); ${g.reviewed ? g.reviewed + ' question(s) to revisit' : 'no graded answers'}`}`);
        lines.push('', 'AREAS TO REVISIT', ...data.difficulties.slice(0,8).map(([skill,count]) => `${skill}: ${count} question(s) with retries, hints or skips`));
        if (!data.difficulties.length) lines.push('No difficulties recorded in this period.');
        lines.push('', 'These figures are practice evidence, not grades or a diagnosis. Speech scores are excluded from graded counts. No active-time measurement or raw audio.');
        return lines.join('\n');
    }
    function render() {
        const sessions = QuestTracker.readAll().sessions; const now = new Date();
        const period = $('overviewPeriod').value;
        const selected = period === 'all' ? sessions : O.between(sessions,O.dayKey(O.shift(now,1-Number(period))),O.dayKey(now));
        const data = O.summarize(selected);
        cards('overviewCards', [['Practice days',data.days],['Practice sessions',data.sessions],['Words practised (recognition)',data.words],['Independent answers',`${data.independent}/${data.answered}`]]);
        const bars = $('skillBars'); bars.replaceChildren();
        for (const g of data.groups) {
            const row = node('div',undefined,'skill-bar'); row.append(node('strong',g.name));
            if (g.answered) { const bar = node('progress'); bar.max = g.answered; bar.value = g.independent; bar.setAttribute('aria-label',g.name+' independent answers'); row.append(bar,node('p',`${g.independent}/${g.answered} independent · ${g.reviewed} question(s) to revisit`,'muted')); }
            else row.append(node('p',`${g.participation} participation occurrence(s); ${g.reviewed ? g.reviewed + ' question(s) to revisit' : 'no graded answers'}`,'muted'));
            bars.append(row);
        }
        if (!data.groups.length) bars.append(node('p','No practice recorded in this period.','muted'));
        recommendations(data);
        const days = O.activity(sessions); const streak = O.streaks(days,now);
        cards('streakCards',[['Current streak',streak.current+' d'],['Longest streak',streak.best+' d'],['Total active days',streak.activeDays]]); calendar(days,now);
        const enabled = O.preferences().weeklyEnabled; $('weeklyReports').hidden = !enabled;
        if (enabled) {
            const range = O.weekRange($('weeklyPeriod').value,now); const w = O.summarize(O.between(sessions,range.start,range.end));
            $('weeklySummary').textContent = `${range.start} – ${range.end} · ${w.days} practice day(s), ${w.sessions} session(s), ${w.independent}/${w.answered} independent answers. ${w.difficulties.length ? 'Most frequent review topic: '+w.difficulties[0][0]+'.' : 'No review topics recorded.'}`;
        }
    }
    $('overviewPeriod').addEventListener('change',render); $('weeklyPeriod').addEventListener('change',render);
    $('weeklyDownload').addEventListener('click',() => {
        const range = O.weekRange($('weeklyPeriod').value); const url = URL.createObjectURL(new Blob([weeklyText()],{type:'text/plain;charset=utf-8'}));
        const link = node('a'); link.href=url; link.download=`English-Quest-week-${range.start}.txt`; document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    $('weeklyCopy').addEventListener('click',async()=>{try {await navigator.clipboard.writeText(weeklyText()); $('weeklyStatus').textContent='Report copied.';} catch { $('weeklyStatus').textContent='Clipboard unavailable. Download the report instead.'; }});
    ['pageshow','storage','quest-reports-changed'].forEach(event => window.addEventListener(event,render)); $('refresh').addEventListener('click',render); render();
})();
