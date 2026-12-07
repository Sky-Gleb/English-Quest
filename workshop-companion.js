/* Cosmetic display only. Kept outside the question-rendering container, so
 * lesson redraws and microphone controls are unaffected. */
'use strict';
(() => {
    const W = window.QuestWorkshop, A = window.QuestWorkshopArt;
    const home = document.getElementById('homeCharacter');
    const practice = document.body.classList.contains('quest-exercise') || (document.body.classList.contains('audio-room') && !location.search.includes('mode=diagnostics'));
    // The same artwork used by the training hub also identifies each audio room.
    const audioIcon=document.getElementById('roomIcon');
    if(audioIcon){
        const room=new URLSearchParams(location.search).get('room');
        audioIcon.dataset.art=({echo:'mic',listen:'headphones',dragon:'dragon'})[room]||'mic';
    }
    let companion;
    if (practice) {
        const main = document.querySelector('main');
        if (main) {
            companion = document.createElement('div');
            companion.className = 'quest-companion';
            const canvas = document.createElement('canvas');
            canvas.className = 'quest-character';
            canvas.setAttribute('aria-hidden', 'true');
            const label = document.createElement('span');
            label.className = 'moonstones';
            companion.append(canvas, label);
            const header = main.querySelector('header');
            if (header)
                header.after(companion);
            else
                main.prepend(companion);
        }
    }
    let busy = false;
    function update() { if (busy)
        return; busy = true; try {
        const s = W.refresh();
        for (const node of document.querySelectorAll('[data-moonstones]'))
            node.textContent = W.balance(s);
        if (home)
            A.draw(home, s.look);
        if (companion) {
            A.draw(companion.querySelector('canvas'), s.look, { petOnly: true });
            companion.querySelector('span').textContent = '◆ ' + W.balance(s);
        }
    }
    catch (e) {
        console.warn('Workshop storage unavailable', e);
    }
    finally {
        busy = false;
    } }
    // Tracker emits an event only after the actual report has been saved.
    window.addEventListener('quest-workshop-progress', update);
    window.addEventListener('quest-reports-changed', update);
    window.addEventListener('storage', update);
    window.addEventListener('pageshow', update);
    update();
})();
