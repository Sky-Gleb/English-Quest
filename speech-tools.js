/* English Quest 5.6. Local microphone test and optional cloud phoneme room.
 * No audio persists: MediaRecorder -> in-memory clip -> optional WAV upload.
 * The diagnostics mode is for adults and does not change learning reports.
 * Recognition, numeric phoneme estimates and normal school answers stay separate. */
'use strict';
(() => {
    const $ = id => document.getElementById(id);
    const diagnostic = new URLSearchParams(location.search).get('mode') === 'diagnostics';
    const consentKey = 'englishQuest.azureSpeechConsent.v1';
    const assessmentSkill = 'Audio: phoneme assessment';
    let words = [], index = 0, stream = null, recorder = null, clip = null, clipUrl = null, timer = null;
    let generation = 0, pending = false, assessing = false, completed = false, playing = false;
    let assessedClip = false, assessmentCount = 0, example = null;
    const current = () => words[index];
    const status = t => {
        $('status').textContent = t;
    };
    const account = () => {
        const c = QuestSync.get();
        return c ? `${c.url}|${c.userId}` : null;
    };
    const allowed = () => {
        try {
            return !!account() && localStorage.getItem(consentKey) === account();
        }
        catch {
            return false;
        }
    };
    const capable = () => !!(isSecureContext && navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    // Beginner note: Enable only the buttons that are safe to use in the current recording or assessment state.
    function controls() {
        const busy = pending || !!recorder || assessing || playing;
        $('record').disabled = busy || !capable();
        $('stop').disabled = !recorder;
        $('discard').disabled = !clip || assessing;
        $('assess').disabled = busy || !clip || !allowed() || assessedClip || (!diagnostic && assessmentCount >= 2);
        $('coachListen').disabled = busy;
        $('generalTip').disabled = busy || diagnostic;
        $('generalTip').hidden = diagnostic;
        $('listen').disabled = busy;
        $('slow').disabled = busy;
        $('heard').disabled = !clip;
        if (diagnostic) {
            $('consent').checked = allowed();
            $('consent').disabled = !account();
            $('owner').textContent = account() ? 'Parent account connected.' : 'Connect in the parent area before enabling cloud assessment.';
        }
        else
            $('privacy').textContent = allowed() ? 'Äänitys lähetetään vain, jos painat arviointipainiketta.' : 'Voit kuunnella omaa ääntäsi. Verkkopalvelun arviointi vaatii aikuisen luvan.';
    }
    // Beginner note: Release the temporary audio clip and remove its playback URL.
    function erase() {
        if (clipUrl)
            URL.revokeObjectURL(clipUrl);
        clipUrl = null;
        clip = null;
        $('playback').pause();
        $('playback').removeAttribute('src');
        $('playback').load();
        $('playback').hidden = true;
    }
    // Invalidate all pending async callbacks when navigating, skipping or hiding.
    function cleanup() {
        generation++;
        pending = false;
        assessing = false;
        playing = false;
        clearTimeout(timer);
        const r = recorder;
        recorder = null;
        try {
            if (r && r.state !== 'inactive')
                r.stop();
        }
        catch { }
        ;
        stream?.getTracks().forEach(t => t.stop());
        stream = null;
        QuestVoice.stop();
        erase();
        controls();
    }
    // Beginner note: Request microphone permission and capture a short, temporary audio clip.
    async function record() {
        if (pending || recorder || assessing || playing)
            return;
        erase();
        assessedClip = false;
        $('heardResult').textContent = '';
        $('scores').replaceChildren();
        $('scores').hidden = true;
        pending = true;
        const g = generation;
        controls();
        try {
            const s = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (g !== generation || document.hidden) {
                s.getTracks().forEach(t => t.stop());
                return;
            }
            stream = s;
            const r = new MediaRecorder(s);
            recorder = r;
            const parts = [];
            r.ondataavailable = e => {
                if (e.data.size)
                    parts.push(e.data);
            };
            r.onstop = () => {
                s.getTracks().forEach(t => t.stop());
                if (g !== generation || recorder !== r)
                    return;
                recorder = null;
                stream = null;
                clearTimeout(timer);
                if (parts.length) {
                    clip = new Blob(parts, { type: r.mimeType || parts[0].type });
                    clipUrl = URL.createObjectURL(clip);
                    $('playback').src = clipUrl;
                    $('playback').hidden = false;
                    status(diagnostic ? 'Recording available. Play it back and check the sound.' : 'Kuuntele oma äänesi, jos haluat.');
                }
                else
                    status(diagnostic ? 'No recording received.' : 'Äänitystä ei saatu.');
                controls();
            };
            r.onerror = () => {
                if (g === generation) {
                    cleanup();
                    status(diagnostic ? 'Recording failed.' : 'Äänitys ei onnistunut.');
                }
            };
            r.start();
            status(diagnostic ? 'Recording… say apple.' : 'Äänitetään…');
            timer = setTimeout(() => {
                if (recorder === r && r.state === 'recording')
                    r.stop();
            }, 10000);
        }
        catch {
            if (g === generation) {
                cleanup();
                status(diagnostic ? 'Microphone failed or permission was denied. Check browser and OS settings.' : 'Mikrofoni ei ole käytössä. Voit jatkaa.');
            }
        }
        finally {
            if (g === generation) {
                pending = false;
                controls();
            }
        }
    }
    // Decode the browser's recording and resample to Azure's canonical PCM WAV.
    // Use OfflineAudioContext for proper resampling; never upload the original blob.
    // Beginner note: Decode and resample the clip to the exact PCM WAV format used by the assessment service.
    async function wav(blob) {
        const C = window.AudioContext || window.webkitAudioContext;
        const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (!C || !O)
            throw Error('Audio conversion not supported');
        const ctx = new C();
        let source;
        try {
            source = await ctx.decodeAudioData(await blob.arrayBuffer());
        }
        finally {
            await ctx.close();
        }
        if (source.duration < .1 || source.duration > 12)
            throw Error('Recording length');
        const length = Math.ceil(source.duration * 16000), offline = new O(1, length, 16000);
        const node = offline.createBufferSource();
        node.buffer = source;
        node.connect(offline.destination);
        node.start();
        const pcm = (await offline.startRendering()).getChannelData(0);
        let energy = 0;
        for (const x of pcm)
            energy += x * x;
        if (Math.sqrt(energy / pcm.length) < .002)
            throw Error('No usable sound detected');
        const bytes = new Uint8Array(44 + length * 2), v = new DataView(bytes.buffer);
        const tag = (i, t) => [...t].forEach((c, j) => bytes[i + j] = c.charCodeAt(0));
        tag(0, 'RIFF');
        v.setUint32(4, bytes.length - 8, true);
        tag(8, 'WAVE');
        tag(12, 'fmt ');
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, 1, true);
        v.setUint32(24, 16000, true);
        v.setUint32(28, 32000, true);
        v.setUint16(32, 2, true);
        v.setUint16(34, 16, true);
        tag(36, 'data');
        v.setUint32(40, length * 2, true);
        for (let i = 0; i < length; i++) {
            const x = Math.max(-1, Math.min(1, pcm[i]));
            v.setInt16(44 + 2 * i, x < 0 ? x * 32768 : x * 32767, true);
        }
        let binary = '';
        for (let i = 0; i < bytes.length; i += 8192)
            binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return btoa(binary);
    }
    function showScores(result) {
        // Adult diagnostics only. Normal play never displays scores or phoneme errors.
        const panel = $('scores');
        panel.replaceChildren();
        const lines = [`Overall estimate: ${result.accuracy ?? 'Not available'}`, ...result.phonemes.map(p => `${p.sound}: ${p.accuracy}/100`)];
        for (const text of lines) {
            const p = document.createElement('p');
            p.textContent = text;
            panel.append(p);
        }
        panel.hidden = false;
    }
    // Beginner note: Send a short recording only when the authorised account and consent are still valid.
    async function assess() {
        if (!clip || !allowed() || assessing || assessedClip || (!diagnostic && assessmentCount >= 2))
            return;
        const g = generation;
        const owner = account();
        const target = current().en;
        assessing = true;
        controls();
        status(diagnostic ? 'Preparing and assessing…' : 'Kuunnellaan harjoitusta…');
        try {
            const encoded = await wav(clip);
            if (g !== generation || document.hidden || !allowed() || owner !== account())
                return;
            const result = await QuestSync.authenticatedRequest('/functions/v1/quest-pronunciation', { action: 'assess', reference: target, wav: encoded }, () => g === generation && !document.hidden && allowed() && owner === account());
            if (g !== generation || document.hidden || owner !== account() || !allowed())
                return;
            if (!result?.assessed || !Array.isArray(result.phonemes) || !result.phonemes.length) {
                status(diagnostic ? 'No reliable phoneme estimate returned. Try again with a clear recording.' : 'Arviota ei saatu tällä kertaa. Voit yrittää uudelleen tai jatkaa.');
                return;
            }
            const safe = result.phonemes.slice(0, 40).filter(p => typeof p.sound === 'string' && p.sound.length <= 16 && Number.isFinite(p.accuracy) && p.accuracy >= 0 && p.accuracy <= 100);
            if (!safe.length)
                throw Error('No phoneme data');
            const accuracy = Number.isFinite(result.accuracy) && result.accuracy >= 0 && result.accuracy <= 100 ? result.accuracy : null;
            assessedClip = true;
            if (diagnostic) {
                showScores({ accuracy, phonemes: safe });
                status('Assessment returned. The values are estimates, not a diagnosis.');
            }
            else {
                QuestTracker.assessment(`Azure en-US estimate: overall ${accuracy ?? 'n/a'}/100; phonemes ${safe.map(p => `${p.sound}=${p.accuracy}`).join(', ')}`);
                completed = true;
                assessmentCount++;
                const advice = QuestPhonemeCoach.feedback(safe);
                if (advice) {
                    showCoach(advice, true);
                    status('Great practice! Kokeillaan yhtä äännettä rauhassa.');
                } else {
                    $('coach').hidden = true;
                    status('Great practice! Hienoa, että puhuit englantia.');
                }
            }
        }
        catch (e) {
            if (g === generation)
                status(diagnostic ? `Assessment unavailable: ${e.message}` : 'Arviointi ei onnistunut. Voit kuunnella äänityksen tai jatkaa.');
        }
        finally {
            if (g === generation) {
                assessing = false;
                controls();
            }
        }
    }
    // Display one concrete cue, never a score or a claim that the child failed.
    function showCoach(advice, fromAssessment) {
        const panel = $('coach');
        $('coachTitle').textContent = fromAssessment ? `Hyvä yritys! Harjoitellaan: ${advice.label}` : `Vinkki: ${advice.label}`;
        $('coachTip').textContent = advice.tip;
        const available = new Set(QuestVocabulary.catalogue().filter(w => w.level <= QuestRevision.level()).map(w => w.en.toLowerCase()));
        example = advice.examples.find(w => available.has(w.toLowerCase()) && w.toLowerCase() !== current().en.toLowerCase()) || current().en;
        $('coachExample').textContent = `Esimerkkisana: ${example}`;
        $('coachListen').hidden = false;
        $('coachRetry').textContent = assessmentCount >= 2 ? 'Hienoa harjoittelua! Voit jatkaa seuraavaan sanaan.' : 'Kuuntele ja äänitä uudelleen, jos haluat. Voit myös jatkaa.';
        panel.hidden = false;
    }
    function generalTip() {
        const word = current().en.toLowerCase();
        const guide = Object.values(QuestPhonemeCoach.SOUNDS).find(g => g.examples.some(w => w.toLowerCase() === word));
        showCoach(guide || { label: 'Kuuntele ja toista', tip: 'Kuuntele koko sana hitaasti ja vertaa omaa ääntäsi malliin.', examples: [] }, false);
    }
    function speak(slow, text = current().en) {
        const g = generation;
        playing = true;
        controls();
        QuestVoice.play(text, slow, ok => {
            if (g !== generation) return;
            playing = false;
            if (!ok) status(diagnostic ? 'Playback failed.' : 'Kuuntelu ei onnistunut.');
            controls();
        });
    }
    // Beginner note: Display a word or the finish screen. Diagnostic mode does not start a student report.
    function render() {
        cleanup();
        completed = false;
        assessedClip = false;
        assessmentCount = 0;
        example = null;
        $('coach').hidden = true;
        $('scores').hidden = true;
        const w = current();
        if (!w) {
            QuestTracker.finish();
            $('exercise').hidden = true;
            $('finish').hidden = false;
            return;
        }
        $('word').textContent = w.en;
        $('meaning').textContent = w.fi;
        $('progress').textContent = diagnostic ? 'Adult device test' : `Harjoitus ${index + 1} / ${words.length}`;
        if (!diagnostic)
            QuestTracker.visit(0, index, { mission: 'Crystal Voice Room', skill: assessmentSkill, prompt: w.fi, expected: w.en, graded: true });
        status('');
        controls();
    }
    function advance(skip) {
        if (!current())
            return;
        if (!completed && clip && !skip)
            QuestTracker.participate();
        QuestTracker.leave(skip && !completed);
        index++;
        render();
    }
    $('record').onclick = record;
    $('stop').onclick = () => {
        if (recorder?.state === 'recording')
            recorder.stop();
    };
    $('discard').onclick = () => {
        erase();
        controls();
    };
    $('assess').onclick = assess;
    $('listen').onclick = () => speak(false);
    $('slow').onclick = () => speak(true);
    $('coachListen').onclick = () => { if (example) speak(true, example); };
    $('generalTip').onclick = generalTip;
    $('skip').onclick = () => advance(true);
    $('next').onclick = () => advance(false);
    if (diagnostic) {
        document.documentElement.lang = 'en';
        $('title').textContent = 'Device & cloud diagnostics';
        $('intro').textContent = 'Run these tests on the actual phone, inside the installed app.';
        $('diagnostics').hidden = false;
        $('parentLink').hidden = false;
        $('navigation').hidden = true;
        $('capabilities').textContent = `Secure context: ${isSecureContext ? 'yes' : 'no'} · Microphone API / recorder: ${capable() ? 'available' : 'unavailable'} · Audio conversion: ${(window.AudioContext || window.webkitAudioContext) && (window.OfflineAudioContext || window.webkitOfflineAudioContext) ? 'available' : 'unavailable'} · Speech playback API: ${window.speechSynthesis ? 'available' : 'unavailable'}. Capability checks do not prove audio quality.`;
        $('cloudCheck').onclick = async () => {
            const b = $('cloudCheck');
            b.disabled = true;
            $('cloudResult').textContent = 'Checking…';
            try {
                $('cloudResult').textContent = await QuestSync.verifyWrite();
            }
            catch (e) {
                $('cloudResult').textContent = 'Not verified: ' + e.message;
            }
            finally {
                b.disabled = false;
            }
        };
        $('serviceCheck').onclick = async () => {
            const b = $('serviceCheck');
            b.disabled = true;
            try {
                const r = await QuestSync.authenticatedRequest('/functions/v1/quest-pronunciation', { action: 'status' });
                $('serviceResult').textContent = r.configured ? `Function reachable and configured. Neural voice: ${r.neuralVoice ? 'enabled' : 'disabled'}. Actual Azure service not yet tested.` : 'Not configured.';
            }
            catch (e) {
                $('serviceResult').textContent = 'Not verified: ' + e.message;
            }
            finally {
                b.disabled = false;
            }
        };
        $('consent').onchange = () => {
            try {
                if ($('consent').checked && account())
                    localStorage.setItem(consentKey, account());
                else
                    localStorage.removeItem(consentKey);
            }
            catch { }
            controls();
        };
        $('heard').onclick = () => {
            $('heardResult').textContent = 'Adult confirmed clear playback on this device. This is not a pronunciation score.';
        };
        words = [{ en: 'apple', fi: 'omena' }];
    }
    else {
        const pool = QuestVocabulary.catalogue().filter(w => w.level <= QuestRevision.level() && /^[A-Za-z][A-Za-z '\-]{0,59}$/.test(w.en));
        words = QuestPhonemeCoach.draw(pool, 5);
        QuestTracker.start('training-phoneme', 'The Crystal Voice Room', words.length);
    }
    window.addEventListener('pagehide', cleanup);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden)
            cleanup();
        else
            controls();
    });
    render();
})();
