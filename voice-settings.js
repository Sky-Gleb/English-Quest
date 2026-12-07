/* Adult voice preferences. These settings never authorise microphone uploads. */
'use strict';
(() => {
    const $ = id => document.getElementById(id);
    const p = QuestVoice.prefs();
    $('voiceMode').value = p.mode;
    $('voiceRate').value = p.rate;
    $('voiceCloud').checked = QuestVoice.authorised();
    function refresh() {
        const value = QuestVoice.prefs().voice;
        $('voiceSelect').replaceChildren(new Option('Automatic — prefer quality English voices', ''));
        for (const v of QuestVoice.voices()) $('voiceSelect').append(new Option(`${v.name} (${v.lang}${v.localService ? ', on-device' : ', provider'})`, v.voiceURI));
        $('voiceSelect').value = [...$('voiceSelect').options].some(o => o.value === value) ? value : '';
        $('voiceCloud').disabled = !QuestVoice.owner();
        $('voiceCloud').checked = QuestVoice.authorised();
        $('voiceCloudHelp').textContent = QuestVoice.owner() ? 'Cloud voice uses the private Azure function, sending lesson text only.' : 'Connect a parent account first to enable cloud voice.';
    }
    function save() {
        QuestVoice.stop();
        try {
            QuestVoice.save({ voice: $('voiceSelect').value, mode: $('voiceMode').value, rate: Number($('voiceRate').value) }, $('voiceCloud').checked);
            $('voiceStatus').textContent = 'Saved on this device.';
        } catch { $('voiceStatus').textContent = 'Could not save preferences.'; }
    }
    for (const id of ['voiceSelect','voiceMode','voiceRate','voiceCloud']) $(id).addEventListener('change', save);
    $('voicePreview').onclick = () => QuestVoice.play('Hello, adventurer! Are you ready to explore?', false, (ok, source) => { $('voiceStatus').textContent = ok ? `Played using ${source}.` : 'Voice unavailable. Try another voice.'; }, source => $('voiceStatus').textContent = source);
    window.speechSynthesis?.addEventListener?.('voiceschanged', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('quest-sync-status', refresh);
    window.addEventListener('pagehide', QuestVoice.stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) QuestVoice.stop(); });
    refresh();
})();
