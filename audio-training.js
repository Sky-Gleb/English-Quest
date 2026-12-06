/* English Quest 5.5 audio rooms.
 * SpeechRecognition checks intelligibility through word matching, NOT phonemes.
 * The microphone only starts after a user gesture. Local recognition is preferred;
 * provider recognition is blocked unless an adult explicitly enables it on this device.
 * Recorded clips live only in RAM and are discarded on navigation / next question.
 * The dragon is a finite scripted conversation, never an unrestricted AI chatbot.
 */
'use strict';
(() => {
    const $ = id => document.getElementById(id);
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    const LANG = 'en-US';
    const consentKey = 'englishQuest.speechProviderConsent.v1';
    const mode = new URLSearchParams(location.search).get('room');
    const kind = ['echo', 'listen', 'dragon'].includes(mode) ? mode : 'echo';
    const rooms = {
        echo: {
            name: 'The Echo Cave',
            icon: '🎙️',
            intro: 'Kuuntele englanninkielinen sana ja toista se.',
            rules: 'Voit kuunnella sanan monta kertaa. Puhu, jos haluat, tai äänitä oma äänesi ja vertaa. Voit myös ohittaa sanan.'
        },
        listen: {
            name: 'The Listening Tower',
            icon: '👂',
            intro: 'Kuuntele ja löydä oikea sana.',
            rules: 'Kuuntele sana. Valitse sen suomennos. Voit kuunnella uudelleen tai pyytää sanan näkyviin.'
        },
        dragon: {
            name: 'The Talking Dragon',
            icon: '🐉',
            intro: 'Juttele ystävällisen lohikäärmeen kanssa.',
            rules: 'Lohikäärme kysyy lyhyitä kysymyksiä. Voit vastata puhumalla tai painaa valitsemaasi vastausta. Molemmat tavat ovat sallittuja.'
        }
    };
    const room = rooms[kind];
    let questions = [], index = 0, matched = false, revealed = false, listened = false, participated = false;
    let activeRecognition = null, recognitionTimer = null, localReady = false, generation = 0;
    let recorder = null, stream = null, recordTimer = null, clip = null, pendingRecord = false;
    let speaking = false, playbackRun = 0, playbackTimer = null;
    // No browser recognizer may silently switch to a remote service.
    // Beginner note: Check whether the chosen recognition provider is permitted by the parent.
    function providerAllowed() {
        try {
            return localStorage.getItem(consentKey) === 'yes';
        }
        catch {
            return false;
        }
    }
    async function checkLocal() {
        localReady = false;
        try {
            if (Speech && 'processLocally' in Speech.prototype && typeof Speech.available === 'function') {
                localReady = (await Speech.available({ langs: [LANG], processLocally: true })) === 'available';
            }
        }
        catch { /* On-device pack unavailable. Leave recognition off. */ }
        updateControls();
    }
    const hasRecognition = () => !!Speech && (localReady || providerAllowed());
    function status(text) {
        $('feedback').textContent = text;
    }
    const current = () => questions[index];
    function shuffled(list) {
        const a = [...list];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }
    // Whole-utterance matching: don't accept unrelated speech containing a word.
    const normal = s => String(s || '').toLowerCase().normalize('NFC').replace(/[’‘]/g, "'")
        .replace(/\bi'm\b/g, 'i am').replace(/\bdon't\b/g, 'do not').replace(/\bcan't\b/g, 'cannot')
        .replace(/\bcan not\b/g, 'cannot').replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
    function matches(text, expected) {
        return expected.some(e => normal(e) === normal(text));
    }
    function updateControls() {
        const busy = !!activeRecognition || !!recorder || pendingRecord || speaking;
        $('speak').disabled = busy || matched || !hasRecognition();
        $('stopSpeech').hidden = !activeRecognition;
        $('record').disabled = busy || matched || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder;
        $('stopRecord').disabled = !recorder;
        $('discard').disabled = !clip;
        $('listen').disabled = busy;
        $('slow').disabled = busy;
        $('choices').querySelectorAll('button').forEach(b => b.disabled = busy || matched || (kind === 'listen' && !listened && !revealed));
        $('next').disabled = kind === 'listen' && !matched;
        $('skip').hidden = matched;
        $('recognitionHelp').textContent = localReady ? 'Puheentunnistus toimii laitteella.' : providerAllowed() && Speech ? 'Puheentunnistus voi käyttää selaimen verkkopalvelua.' : 'Automaattinen puheentunnistus ei ole käytössä. Voit silti äänittää ja kuunnella tai valita vastauksen.';
        $('modeInfo').textContent = kind === 'listen' ? 'Tarvitset englanninkielisen puheäänen laitteellasi.' : $('recognitionHelp').textContent;
    }
    function stopPlayback() {
        playbackRun++;
        clearTimeout(playbackTimer);
        speaking = false;
        try {
            window.speechSynthesis?.cancel();
        }
        catch { }
        ;
    }
    function stopRecognition() {
        clearTimeout(recognitionTimer);
        const r = activeRecognition;
        activeRecognition = null;
        if (r) {
            try {
                r.abort();
            }
            catch { }
        }
    }
    function discardClip() {
        const a = $('recording');
        a.pause();
        a.removeAttribute('src');
        a.load();
        a.hidden = true;
        if (clip)
            URL.revokeObjectURL(clip);
        clip = null;
    }
    function stopCapture(discard = true) {
        pendingRecord = false;
        clearTimeout(recordTimer);
        const r = recorder;
        recorder = null;
        if (r && r.state !== 'inactive') {
            try {
                r.stop();
            }
            catch { }
        }
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            stream = null;
        }
        if (discard)
            discardClip();
    }
    function cleanup() {
        generation++;
        stopPlayback();
        stopRecognition();
        stopCapture();
    }
    // Beginner note: Play the model pronunciation using the browser’s speech synthesis.
    function say(text, slow = false, onDone = () => { }) {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
            status('Ääni ei ole käytettävissä. Voit näyttää sanan tai ohittaa.');
            return false;
        }
        stopPlayback();
        const run = playbackRun;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = LANG;
        u.rate = slow ? .72 : .92;
        const english = speechSynthesis.getVoices().filter(v => /^en\b/i.test(v.lang));
        // Prefer local English voices; only public lesson text may go to a TTS provider.
        u.voice = english.find(v => v.localService && v.lang === LANG) || english.find(v => v.localService) || english.find(v => v.lang === LANG) || english[0] || null;
        speaking = true;
        updateControls();
        const done = (ok) => {
            if (run !== playbackRun)
                return;
            playbackRun++;
            clearTimeout(playbackTimer);
            speaking = false;
            if (ok)
                onDone();
            else
                status('Ääni ei käynnistynyt. Voit yrittää uudelleen tai ohittaa.');
            updateControls();
        };
        u.onend = () => done(true);
        u.onerror = () => done(false);
        playbackTimer = setTimeout(() => {
            if (run === playbackRun) {
                stopPlayback();
                status('Ääni ei käynnistynyt. Kokeile uudelleen.');
                updateControls();
            }
        }, 15000);
        try {
            speechSynthesis.speak(u);
        }
        catch {
            done(false);
        }
        return true;
    }
    function play(slow) {
        if (!current())
            return;
        discardClip();
        const q = current();
        say(kind === 'dragon' ? q.prompt : q.en, slow, () => {
            if (kind === 'listen') {
                listened = true;
                status('Valitse suomennos.');
            }
        });
    }
    function reveal() {
        if (kind !== 'listen' || matched || revealed)
            return;
        revealed = true;
        QuestTracker.hint();
        $('prompt').textContent = current().en;
        status('Voit käyttää sanaa apuna.');
        updateControls();
    }
    // Beginner note: Start an optional recognition attempt. A machine match is not a phoneme-level assessment.
    function recognise() {
        if (!hasRecognition() || activeRecognition || recorder || pendingRecord || speaking || matched)
            return;
        discardClip();
        const token = generation;
        let r;
        try {
            r = new Speech();
            r.lang = LANG;
            r.continuous = false;
            r.interimResults = false;
            r.maxAlternatives = 3;
            if (localReady) {
                if (!('processLocally' in r))
                    throw Error('Local recognition unavailable');
                r.processLocally = true;
                if (r.processLocally !== true)
                    throw Error('Local recognition unavailable');
            }
            else if (!providerAllowed())
                return;
        }
        catch {
            status('Puheentunnistus ei käynnistynyt. Voit äänittää itse.');
            return;
        }
        activeRecognition = r;
        status('Kuuntelen…');
        updateControls();
        const valid = () => activeRecognition === r && token === generation;
        const end = () => {
            clearTimeout(recognitionTimer);
            activeRecognition = null;
            updateControls();
        };
        r.onresult = e => {
            if (!valid())
                return;
            const alternatives = Array.from(e.results || []).flatMap(result => result.isFinal === false ? [] : Array.from(result));
            const usable = alternatives.filter(a => normal(a.transcript));
            if (!usable.length) {
                status('En kuullut sanaa. Kokeile halutessasi uudelleen.');
                return;
            }
            const q = current();
            const accepted = kind === 'dragon' ? q.answers : q.answers || [q.en];
            const hit = usable.find(a => matches(a.transcript, accepted));
            // Do not save raw transcripts, which could contain personal information.
            // A failed match is explicitly recorded as machine mismatch, not a phoneme error.
            QuestTracker.attempt(hit ? 'Matched by speech recognizer' : 'Not matched by speech recognizer', !!hit);
            end();
            try {
                r.abort();
            }
            catch { }
            if (hit) {
                matched = true;
                status('Great! I understood you!');
                if (kind === 'dragon')
                    showReply(q, accepted.find(a => matches(hit.transcript, [a])));
            }
            else
                status('En saanut selvää tällä kertaa. Voit yrittää uudelleen tai jatkaa.');
            updateControls();
        };
        r.onerror = () => {
            if (!valid())
                return;
            end();
            status('Kuuntelu ei onnistunut. Voit yrittää uudelleen, äänittää itse tai jatkaa.');
        };
        r.onend = () => {
            if (!valid())
                return;
            end();
            status('En kuullut selvää vastausta. Voit yrittää uudelleen.');
        };
        recognitionTimer = setTimeout(() => {
            if (valid()) {
                stopRecognition();
                status('Kuuntelu päättyi. Voit kokeilla uudelleen.');
                updateControls();
            }
        }, 12000);
        try {
            r.start();
        }
        catch {
            stopRecognition();
            status('Mikrofoni ei ole käytettävissä.');
            updateControls();
        }
    }
    // Beginner note: Capture a temporary local clip for self-comparison.
    async function record() {
        if (pendingRecord || recorder || activeRecognition || speaking || matched)
            return;
        discardClip();
        const token = generation;
        pendingRecord = true;
        updateControls();
        try {
            const s = await navigator.mediaDevices.getUserMedia({ audio: true });
            // The permission dialog can resolve after a navigation or a skipped word.
            if (token !== generation || !pendingRecord || document.hidden) {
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
                if (token !== generation || recorder !== r)
                    return;
                recorder = null;
                stream = null;
                clearTimeout(recordTimer);
                if (parts.length) {
                    participated = true;
                    clip = URL.createObjectURL(new Blob(parts, { type: r.mimeType || parts[0].type }));
                    $('recording').src = clip;
                    $('recording').hidden = false;
                    status('Kuuntele oma äänesi, jos haluat.');
                }
                updateControls();
            };
            r.onerror = () => {
                if (recorder !== r)
                    return;
                stopCapture();
                status('Äänitys ei onnistunut.');
                updateControls();
            };
            r.start();
            status('Äänitetään…');
            recordTimer = setTimeout(() => {
                if (recorder === r && r.state === 'recording')
                    r.stop();
            }, 12000);
        }
        catch {
            if (token === generation) {
                stopCapture();
                status('Äänitys ei onnistunut. Tarkista mikrofonin lupa.');
            }
        }
        finally {
            if (token === generation) {
                pendingRecord = false;
                updateControls();
            }
        }
    }
    function listenChoice(answer) {
        if (matched || (!listened && !revealed) || speaking)
            return;
        const q = current();
        const correct = answer === q.fi;
        QuestTracker.attempt(answer, correct);
        if (correct) {
            matched = true;
            status('Great work!');
        }
        else
            status('Hyvä yritys! Kuuntele uudelleen tai kokeile toista vastausta.');
        updateControls();
    }
    // A small dialogue tree: every valid option changes the dragon's response.
    // Answers are visible scaffolding, not free-form conversation assessment.
    function dialogue(level) {
        // Each scene has five scripted turns. Choose only scenes allowed by
        // the learner's current curriculum. New conversations can be added here.
        const cafe = [
            {
                prompt: 'Hello! Are you hungry?',
                answers: ['Yes, I am.', 'No, I am not.'],
                replies: ['Me too! Welcome to my café.', 'That is okay. Welcome to my café.']
            },
            {
                prompt: 'Do you like apples?',
                answers: ['Yes, I do.', 'No, I do not.'],
                replies: ['Apples are delicious!', 'That is okay. Everyone likes different food.']
            },
            {
                prompt: 'Would you like milk or water?',
                answers: ['Milk, please.', 'Water, please.'],
                replies: ['Here is your milk.', 'Here is your water.']
            },
            {
                prompt: 'Are you happy?',
                answers: ['Yes, I am.', 'No, I am not.'],
                replies: ['Wonderful!', 'That is okay. You can take a break.']
            },
            {
                prompt: 'Thank you for visiting! See you!',
                answers: ['Thank you!', 'Goodbye!'],
                replies: ['You are welcome!', 'See you next time!']
            }
        ];
        const market = [
            {
                prompt: 'Hello! Do you like bananas?',
                answers: ['Yes, I do.', 'No, I do not.'],
                replies: ['I like bananas too!', 'That is okay.']
            },
            {
                prompt: 'Would you like bread or cheese?',
                answers: ['Bread, please.', 'Cheese, please.'],
                replies: ['Here is your bread.', 'Here is your cheese.']
            },
            {
                prompt: 'Do you like carrots?',
                answers: ['Yes, I do.', 'No, I do not.'],
                replies: ['Carrots are nice!', 'That is okay.']
            },
            {
                prompt: 'Would you like juice or water?',
                answers: ['Juice, please.', 'Water, please.'],
                replies: ['Here is your juice.', 'Here is your water.']
            },
            { prompt: 'See you soon!', answers: ['See you!', 'Goodbye!'], replies: ['See you next time!', 'Bye!'] }
        ];
        const scenes = [cafe, market];
        if (level >= 7)
            scenes.push([
                {
                    prompt: 'Hello! Do you like dogs?',
                    answers: ['Yes, I do.', 'No, I do not.'],
                    replies: ['Dogs are fun!', 'That is okay.']
                },
                {
                    prompt: 'Can you swim?',
                    answers: ['Yes, I can.', 'No, I cannot.'],
                    replies: ['Amazing!', 'That is okay. We can learn together.']
                },
                {
                    prompt: 'Can you run?',
                    answers: ['Yes, I can.', 'No, I cannot.'],
                    replies: ['Great!', 'That is okay.']
                },
                { prompt: 'Can a bird fly?', answers: ['Yes, it can.'], replies: ['Yes! Birds can fly.'] },
                {
                    prompt: 'Thank you for helping!',
                    answers: ['You are welcome!', 'Goodbye!'],
                    replies: ['See you soon!', 'Bye!']
                }
            ]);
        if (level >= 12)
            scenes.push([
                {
                    prompt: 'Welcome to my home! Do you have a pet?',
                    answers: ['Yes, I do.', 'No, I do not.'],
                    replies: ['Pets are lovely.', 'That is okay. I have a dragon friend.']
                },
                {
                    prompt: 'Do you have a bed?',
                    answers: ['Yes, I do.', 'No, I do not.'],
                    replies: ['A bed is nice.', 'That is okay.']
                },
                {
                    prompt: 'Do you have a chair?',
                    answers: ['Yes, I do.', 'No, I do not.'],
                    replies: ['A chair is useful.', 'That is okay.']
                },
                {
                    prompt: 'Do you like my room?',
                    answers: ['Yes, I do.', 'No, I do not.'],
                    replies: ['Thank you!', 'That is okay.']
                },
                { prompt: 'See you next time!', answers: ['See you!', 'Goodbye!'], replies: ['Bye!', 'See you soon!'] }
            ]);
        return scenes[Math.floor(Math.random() * scenes.length)];
    }
    function showReply(q, answer) {
        const i = q.answers.indexOf(answer);
        const reply = q.replies[i] || 'Thank you!';
        $('dragonReply').textContent = '🐉 ' + reply;
        $('dragonReply').hidden = false;
        say(reply);
    }
    function tapDialogue(answer) {
        if (matched || activeRecognition || recorder || pendingRecord || speaking)
            return;
        // Button responses are participation, not evidence of spoken ability.
        matched = true;
        participated = true;
        status('Great!');
        showReply(current(), answer);
        updateControls();
    }
    // Beginner note: Build the selected audio room’s exercises within the learner’s reached curriculum.
    function makeQuestions() {
        const level = QuestRevision.level();
        if (kind === 'dragon')
            return dialogue(level);
        const skill = kind === 'listen' ? 'Audio: listening' : 'Audio: speech recognition';
        const words = QuestAudioMemory.draw(level, skill, 8);
        const pool = QuestVocabulary.catalogue().filter(w => w.level <= level);
        return words.map(w => ({ ...w, options: shuffled([w.fi, ...shuffled([...new Set(pool.filter(x => x.en !== w.en && x.fi !== w.fi).map(x => x.fi))]).slice(0, 2)]) }));
    }
    // Beginner note: Draw the current audio exercise or conversation turn.
    function render() {
        cleanup();
        matched = false;
        revealed = false;
        listened = false;
        participated = false;
        const q = current();
        if (!q) {
            QuestTracker.finish();
            $('exercise').hidden = true;
            $('finish').hidden = false;
            return;
        }
        $('progress').textContent = `Harjoitus ${index + 1} / ${questions.length}`;
        $('prompt').textContent = kind === 'listen' ? 'Minkä sanan kuulet?' : kind === 'dragon' ? q.prompt : q.en;
        $('meaning').textContent = kind === 'echo' ? q.fi : kind === 'dragon' ? 'Valitse vastaus tai sano se ääneen.' : '';
        $('dragonReply').hidden = true;
        $('reveal').hidden = kind !== 'listen';
        $('speechControls').hidden = kind === 'listen';
        $('skip').hidden = false;
        $('next').textContent = index === questions.length - 1 ? 'Valmis!' : 'Seuraava →';
        $('choices').replaceChildren();
        const options = kind === 'listen' ? q.options : kind === 'dragon' ? q.answers : [];
        options.forEach(value => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = value;
            b.addEventListener('click', () => kind === 'listen' ? listenChoice(value) : tapDialogue(value));
            $('choices').append(b);
        });
        const detail = kind === 'listen' ? { skill: 'Audio: listening', prompt: q.en, expected: q.fi } : kind === 'echo' ? { skill: 'Audio: speech recognition', prompt: q.fi, expected: q.en } : { skill: 'Audio: conversation recognition', prompt: q.prompt, expected: q.answers.join(' / ') };
        QuestTracker.visit(0, index, { mission: room.name, ...detail, graded: true });
        status(kind === 'listen' ? 'Paina Kuuntele aloittaaksesi.' : 'Voit kuunnella niin monta kertaa kuin haluat.');
        updateControls();
    }
    function start() {
        questions = makeQuestions();
        index = 0;
        QuestTracker.start('training-' + kind, room.name, questions.length);
        $('welcome').hidden = true;
        $('finish').hidden = true;
        $('exercise').hidden = false;
        render();
    }
    // Beginner note: End this exercise and move to the next one.
    function advance(skip) {
        if (!current())
            return;
        if (participated && !skip)
            QuestTracker.participate();
        QuestTracker.leave(skip && !matched);
        index++;
        render();
    }
    $('roomTitle').textContent = room.name;
    $('roomIcon').textContent = room.icon;
    $('roomIntro').textContent = room.intro;
    $('roomRules').textContent = room.rules;
    $('start').onclick = start;
    $('restart').onclick = start;
    $('listen').onclick = () => play(false);
    $('slow').onclick = () => play(true);
    $('reveal').onclick = reveal;
    $('speak').onclick = recognise;
    $('stopSpeech').onclick = () => {
        stopRecognition();
        status('Kuuntelu lopetettu.');
        updateControls();
    };
    $('record').onclick = record;
    $('stopRecord').onclick = () => {
        if (recorder?.state === 'recording')
            recorder.stop();
    };
    $('discard').onclick = () => {
        discardClip();
        updateControls();
    };
    $('skip').onclick = () => advance(true);
    $('next').onclick = () => advance(false);
    // Stop mic and clear in-memory recordings when the user leaves or backgrounds the app.
    window.addEventListener('pagehide', cleanup);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cleanup();
            updateControls();
        }
        else
            checkLocal();
    });
    checkLocal();
    updateControls();
})();
