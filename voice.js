/* Shared voice playback for every audio room. No microphone data enters this module.
 * Default: choose the best available device voice. Optional: authorised neural
 * playback through the private server; fall back to the device on failure. */
'use strict';
window.QuestVoice = (() => {
    const KEY = 'englishQuest.voice.v1';
    const CONSENT = 'englishQuest.neuralVoiceConsent.v1';
    const defaults = { voice: '', rate: .9, mode: 'device' };
    let run = 0, player = null, url = null, timeout = null, utterance = null;
    const cache = new Map(); // Only model lesson audio, in memory, never student speech.
    function owner() {
        const c = window.QuestSync?.get();
        return c ? `${c.url}|${c.userId}` : null;
    }
    function authorised() {
        try { return !!owner() && localStorage.getItem(CONSENT) === owner(); }
        catch { return false; }
    }
    function prefs() {
        try {
            const p = JSON.parse(localStorage.getItem(KEY) || '{}');
            return { voice: typeof p.voice === 'string' ? p.voice : '', rate: Number.isFinite(p.rate) ? Math.min(1.15, Math.max(.7,p.rate)) : defaults.rate, mode: p.mode === 'neural' ? 'neural' : 'device' };
        } catch { return { ...defaults }; }
    }
    function save(p, consent) {
        localStorage.setItem(KEY, JSON.stringify(p));
        if (consent && owner()) localStorage.setItem(CONSENT, owner());
        else localStorage.removeItem(CONSENT);
        cache.clear();
    }
    function voices() {
        return (window.speechSynthesis?.getVoices() || []).filter(v => /^en(?:-|_|$)/i.test(v.lang));
    }
    function preferred(list = voices(), p = prefs()) {
        const chosen = list.find(v => v.voiceURI === p.voice);
        if (chosen) return chosen;
        const rank = v => (v.localService ? 100 : 0) + (/^en-US$/i.test(v.lang) ? 20 : 0) + (/natural|neural|premium|enhanced|high quality/i.test(v.name) ? 30 : 0);
        return [...list].sort((a,b) => rank(b)-rank(a))[0] || null;
    }
    function stop() {
        run++;
        clearTimeout(timeout);
        if (player) { player.onended = null; player.onerror = null; player.pause(); player.removeAttribute('src'); player = null; }
        if (url) { URL.revokeObjectURL(url); url = null; }
        if (utterance) { utterance.onend = null; utterance.onerror = null; utterance = null; }
        window.speechSynthesis?.cancel();
    }
    // onDone receives success and the actual playback source; cancelled requests never call it.
    function play(text, slow, onDone = () => {}, onSource = () => {}) {
        stop();
        const id = run, p = prefs(), account = owner();
        const live = () => run === id && !document.hidden;
        let useNeural = true;
        const neuralLive = () => live() && useNeural && authorised() && owner() === account;
        const done = (ok, source) => { if (live()) { stop(); onDone(ok, source); } };
        const rate = slow ? Math.max(.55, p.rate * .75) : p.rate;
        function device() {
            if (!live()) return;
            if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { done(false,'unavailable'); return; }
            clearTimeout(timeout);
            const u = new SpeechSynthesisUtterance(text);
            utterance = u;
            const v = preferred(voices(), p);
            u.lang = v?.lang || 'en-US'; u.voice = v; u.rate = rate; u.pitch = 1;
            onSource(v ? `Device: ${v.name}` : 'Device default');
            u.onend = () => done(true,'device'); u.onerror = () => done(false,'device');
            timeout = setTimeout(() => done(false,'device'), 15000);
            try { speechSynthesis.speak(u); } catch { done(false,'device'); }
        }
        // If cloud playback fails or takes too long, use the device immediately.
        // Invalidating the cloud branch prevents a late response from playing over it.
        function fallback() {
            if (!live() || !useNeural) return;
            useNeural = false;
            if (player) { player.onended = null; player.onerror = null; player.pause(); player.removeAttribute('src'); player = null; }
            if (url) { URL.revokeObjectURL(url); url = null; }
            device();
        }
        async function neural() {
            const key = account + '|' + text;
            try {
                let blob = cache.get(key);
                if (!blob) {
                    const r = await QuestSync.authenticatedRequest('/functions/v1/quest-pronunciation', { action: 'synthesise', text }, neuralLive);
                    if (!neuralLive()) { fallback(); return; }
                    if (typeof r?.mp3 !== 'string' || r.mp3.length > 600000) throw Error('Audio unavailable');
                    blob = new Blob([Uint8Array.from(atob(r.mp3), c => c.charCodeAt(0))], { type: 'audio/mpeg' });
                    if (!blob.size) throw Error('Empty audio');
                    if (cache.size >= 24) cache.delete(cache.keys().next().value);
                    cache.set(key, blob);
                }
                if (!neuralLive()) { fallback(); return; }
                url = URL.createObjectURL(blob);
                player = new Audio(url); player.playbackRate = rate;
                player.preservesPitch = true;
                clearTimeout(timeout);
                timeout = setTimeout(fallback, 20000);
                player.onended = () => done(true,'neural');
                player.onerror = fallback;
                onSource('Azure neural voice');
                await player.play();
            } catch {
                fallback();
            }
        }
        // Neural output is optional and requires an account-specific opt-in. The
        // only input is the fixed English model text already displayed by the game.
        if (p.mode === 'neural' && authorised() && navigator.onLine !== false) {
            timeout = setTimeout(fallback, 12000);
            onSource('Requesting natural voice…'); neural();
        } else device();
        return true;
    }
    return { prefs, save, voices, preferred, authorised, owner, play, stop };
})();
