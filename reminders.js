/* Gentle foreground reminders. No timers run when the browser is closed.
 * The downloadable calendar events can be used for external reminders. */
'use strict';
(() => {
    const panel = document.getElementById('practiceReminder');
    if (!panel) return; // Settings loads this helper but does not show the child banner.
    const O = QuestOverview;
    const DISMISSED = 'englishQuest.reminderDismissed.v1';
    function refreshReminder() {
        const pref = O.preferences(); const now = new Date(); const today = O.dayKey(now);
        const time = String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
        let dismissed; try { dismissed = localStorage.getItem(DISMISSED); } catch { panel.hidden=true; return; }
        const history = QuestTracker.readAll();
        panel.hidden = !history.available || !pref.practiceEnabled || time < pref.practiceTime || dismissed === today || O.activity(history.sessions).has(today);
    }
    document.getElementById('dismissReminder').addEventListener('click',()=>{ try {localStorage.setItem(DISMISSED,O.dayKey());} catch {} panel.hidden=true; });
    ['pageshow','storage','quest-reports-changed','focus'].forEach(event => window.addEventListener(event,refreshReminder));
    document.addEventListener('visibilitychange',refreshReminder); setInterval(refreshReminder,60000); refreshReminder();
})();
