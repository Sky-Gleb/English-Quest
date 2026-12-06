/* Parent settings and audio summary. Consent is device-local, not synced.
 * No audio or raw recognition transcript is stored anywhere by English Quest.
 * Device administrators must supervise this opt-in: the parent page has no PIN.
 */
'use strict';
(() => {
    const $ = id => document.getElementById(id);
    const key = 'englishQuest.speechProviderConsent.v1';
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    function consentState() {
        try {
            $('speechConsent').checked = localStorage.getItem(key) === 'yes';
        }
        catch {
            $('speechConsent').checked = false;
        }
    }
    if ($('speechConsent')) $('speechConsent').addEventListener('change', () => {
        const checked = $('speechConsent').checked;
        if (checked && !confirm('Allow the browser’s speech provider to process microphone audio on this device when local recognition is unavailable? This may send a child’s voice to that provider. Review its privacy terms first.')) {
            $('speechConsent').checked = false;
            return;
        }
        try {
            if (checked)
                localStorage.setItem(key, 'yes');
            else
                localStorage.removeItem(key);
            $('speechSettingStatus').textContent = checked ? 'Provider recognition enabled on this device.' : 'Provider recognition disabled on this device.';
        }
        catch {
            $('speechSettingStatus').textContent = 'Browser storage is not available. Consent was not saved.';
        }
        consentState();
    });
    function supportsLocal() {
        return !!Speech && 'processLocally' in Speech.prototype && typeof Speech.available === 'function';
    }
    async function checkPack() {
        const b = $('installSpeechPack');
        b.disabled = true;
        if (!supportsLocal()) {
            $('speechPackStatus').textContent = 'On-device speech recognition is not available through this browser. Recording and playback may still work.';
            return;
        }
        try {
            const state = await Speech.available({ langs: ['en-US'], processLocally: true });
            $('speechPackStatus').textContent = state === 'available' ? 'English on-device recognition is ready.' : state === 'downloadable' || state === 'downloading' ? 'The browser can install the English recognition language pack.' : 'The English pack is not available.';
            b.disabled = state !== 'downloadable' || typeof Speech.install !== 'function';
        }
        catch {
            $('speechPackStatus').textContent = 'Could not check the local language pack.';
        }
    }
    if ($('installSpeechPack')) $('installSpeechPack').onclick = async () => {
        $('installSpeechPack').disabled = true;
        $('speechPackStatus').textContent = 'Installing the English language pack…';
        try {
            await Speech.install({ langs: ['en-US'], processLocally: true });
        }
        catch { }
        await checkPack();
    };
    // Summary is derived from existing session records; no new database schema.
    // Beginner note: Render audio skill history separately from ordinary reading and spelling grades.
    function renderAudio() {
        const rows = QuestAudioMemory.progress();
        const sessions = QuestTracker.readAll().sessions.filter(s => /^training-/.test(s.lessonId));
        const speech = sessions.flatMap(s => s.questions).filter(q => q.skill === 'Audio: speech recognition' || q.skill === 'Audio: conversation recognition');
        const listen = sessions.flatMap(s => s.questions).filter(q => q.skill === 'Audio: listening');
        const items = [
            ['Audio sessions', sessions.length],
            ['Listening answers matched', listen.filter(q => q.outcome === 'correct').length],
            ['Recogniser matched', speech.filter(q => q.outcome === 'correct').length],
            ['No automatic assessment', speech.filter(q => q.outcome === 'responded').length]
        ];
        $('audioMetrics').replaceChildren(...items.map(([label, count]) => {
            const box = document.createElement('div');
            box.className = 'metric';
            const n = document.createElement('strong');
            n.textContent = count;
            const t = document.createElement('span');
            t.textContent = label;
            t.className = 'muted';
            box.append(n, t);
            return box;
        }));
        const list = $('audioWords');
        list.replaceChildren();
        for (const row of rows.sort((a, b) => a.streak - b.streak || b.retries - a.retries || a.en.localeCompare(b.en))) {
            const el = document.createElement('div');
            el.className = 'skill';
            const label = document.createElement('strong');
            label.textContent = `${row.en} — ${row.fi}`;
            const details = document.createElement('p');
            details.className = 'muted';
            details.textContent = `${row.skill === 'Audio: listening' ? 'Listening' : 'Speech recognition'} · ${row.correct}/${row.seen} matched · ${row.retries} retries · ${row.skipped} skips · ${row.hints} hints`;
            el.append(label, details);
            list.append(el);
        }
        if (!rows.length)
            list.textContent = 'No listening or automatic word-recognition practice recorded yet.';
    }
    if ($('audioMetrics')) {
    window.addEventListener('pageshow', renderAudio);
    window.addEventListener('quest-reports-changed', renderAudio);
    window.addEventListener('storage', renderAudio);
    $('refresh').addEventListener('click', renderAudio);
    renderAudio();
    }
    if ($('speechConsent')) {
        consentState();
        checkPack();
    }
})();
