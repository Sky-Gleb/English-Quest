/* Parent controls. The game never asks a child for credentials. */
'use strict';
(() => {
    const $ = id => document.getElementById(id);
    let busy = false;
    function state() {
        const connected = !!QuestSync.get();
        $('syncForm').hidden = connected;
        $('syncNow').disabled = !connected || busy;
        $('verifyCloud').disabled = !connected || busy;
        $('syncDisconnect').disabled = !connected || busy;
        $('syncForm').querySelector('button').disabled = busy;
        if (connected)
            $('syncStatus').textContent = 'Connected. Syncs on return to the library or dashboard when online.';
    }
    function status(message) {
        $('syncStatus').textContent = message;
    }
    // Beginner note: Run a parent-initiated cloud or backup action and show the result.
    async function task(fn) {
        if (busy)
            return;
        busy = true;
        state();
        try {
            await fn();
        }
        catch (e) {
            status(e.message || 'Cloud sync unavailable. Local reports are safe.');
        }
        finally {
            busy = false;
            const message = $('syncStatus').textContent;
            state();
            status(message);
        }
    }
    $('syncForm').addEventListener('submit', e => {
        e.preventDefault();
        const password = $('syncPassword').value;
        $('syncPassword').value = '';
        task(() => QuestSync.connect($('syncUrl').value, $('syncKey').value, $('syncEmail').value, password));
    });
    $('syncNow').addEventListener('click', () => task(() => QuestSync.sync()));
    $('verifyCloud').addEventListener('click', () => task(async () => {
        $('cloudVerification').textContent = 'Checking authentication and access controls…';
        try {
            $('cloudVerification').textContent = await QuestSync.verifyConnection();
        }
        catch (e) {
            $('cloudVerification').textContent = 'Verification could not pass: ' + e.message;
        }
    }));
    $('syncDisconnect').addEventListener('click', () => {
        QuestSync.disconnect();
        $('cloudVerification').textContent = '';
        state();
        status('Disconnected. Local records are retained; cloud copies remain.');
    });
    window.addEventListener('quest-sync-status', e => status(e.detail));
    $('backupAll').addEventListener('click', () => {
        try {
            const u = URL.createObjectURL(new Blob([QuestSync.backup()], { type: 'application/json' }));
            const a = document.createElement('a');
            a.href = u;
            a.download = 'English-Quest-full-backup.json';
            document.body.append(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(u), 1000);
        }
        catch (e) {
            $('importStatus').textContent = e.message;
        }
    });
    $('importReport').addEventListener('change', async (e) => {
        const f = e.target.files[0];
        if (!f)
            return;
        if (!confirm('Merge the learning records in this file into this device?')) {
            e.target.value = '';
            return;
        }
        try {
            const r = await QuestSync.importFile(f);
            $('importStatus').textContent = `Imported: ${r.added} added, ${r.updated} updated, ${r.unchanged} already present.`;
        }
        catch (err) {
            $('importStatus').textContent = 'Import could not finish: ' + err.message;
        }
        finally {
            e.target.value = '';
        }
    });
    state();
})();
