/* Workshop backups deliberately replace one local wallet, rather than merging
 * balances and accidentally permitting the same Moonstones to be spent twice. */
'use strict';
(() => {
    const W = window.QuestWorkshop, status = document.getElementById('workshopBackupStatus');
    document.getElementById('workshopExport').addEventListener('click', () => { try {
        const url = URL.createObjectURL(new Blob([W.backup()], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'english-quest-workshop.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        status.textContent = 'Workshop backup downloaded.';
    }
    catch (e) {
        status.textContent = e.message;
    } });
    document.getElementById('workshopImport').addEventListener('change', async (e) => { try {
        const file = e.target.files[0];
        if (!file)
            return;
        if (file.size > 8 * 1024 * 1024)
            throw Error('Backup too large.');
        const text = await file.text();
        W.clean(JSON.parse(text));
        if (!confirm('Replace the local Workshop wallet, purchases and outfits with this backup? Export the current wallet first if needed.'))
            return;
        W.restore(text);
        status.textContent = 'Workshop restored. Keep only one active shopping device.';
    }
    catch (e) {
        status.textContent = e.message;
    }
    finally {
        e.target.value = '';
    } });
})();
