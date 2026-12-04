/* English Quest — app installation and offline controls.
 * This script is only loaded by the home screen, never during an exercise.
 */
'use strict';
const installButton = document.querySelector('#install-app');
const installInfo = document.querySelector('#install-info');
const offlineButton = document.querySelector('#offline-download');
const appStatus = document.querySelector('#app-status');
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installPrompt = null;
let registration = null;

// Chrome and other supporting browsers provide an optional installation prompt.
window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if (!standalone()) installButton.hidden = false;
});
function installLabel() {
    if (standalone()) {
        installButton.hidden = true;
        installInfo.textContent = '✓ English Quest on asennettu sovelluksena.';
    } else {
        installInfo.textContent = 'iPhone: Safari → Jaa → Lisää Koti-valikkoon. Android: Chrome → ⋮ → Asenna sovellus tai Lisää aloitusnäyttöön.';
    }
}
installLabel();
installButton.addEventListener('click', async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    installButton.hidden = true;
    try { await prompt.prompt(); await prompt.userChoice; } catch (_) {}
});
window.addEventListener('appinstalled', () => {
    installButton.hidden = true;
    installInfo.textContent = '✓ English Quest asennettu. Avaa se aloitusnäytöltä.';
});
// Register only on secure origins (GitHub Pages is HTTPS; localhost works for testing).
async function startOffline() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
        appStatus.textContent = 'Offline-tuki ei ole käytettävissä tässä selaimessa.';
        return;
    }
    try {
        registration = await navigator.serviceWorker.register('./sw.js');
        // ready resolves only when the worker has finished its initial installation.
        let readyTimer;
        try {
            await Promise.race([navigator.serviceWorker.ready, new Promise((_, reject) => {
                readyTimer = setTimeout(() => reject(Error('worker installation timeout')), 35000);
            })]);
        } finally { clearTimeout(readyTimer); }
        offlineButton.disabled = false;
        appStatus.textContent = 'Offline-tuki valmis. Päivitä tallennetut seikkailut tarvittaessa.';
        registration.update().catch(() => {});
    } catch (_) {
        appStatus.textContent = 'Offline-tuki ei käynnistynyt. Voit silti pelata verkossa.';
    }
}
startOffline();
// Explicit download: makes future lessons available offline as well.
offlineButton.addEventListener('click', async () => {
    if (!registration?.active) return;
    offlineButton.disabled = true;
    appStatus.textContent = 'Tallennetaan seikkailuja…';
    const channel = new MessageChannel();
    let timer;
    try {
        const reply = await new Promise((resolve, reject) => {
            channel.port1.onmessage = event => resolve(event.data);
            timer = setTimeout(() => reject(Error('timeout')), 90000);
            registration.active.postMessage({type:'DOWNLOAD_ALL'}, [channel.port2]);
        });
        appStatus.textContent = reply.ok ? '✓ ' + reply.count + ' seikkailua tallennettu offlineen.' : 'Tallennus ei onnistunut. Tarkista internetyhteys ja yritä uudelleen.';
    } catch (_) {
        appStatus.textContent = 'Tallennus ei onnistunut. Yritä uudelleen.';
    } finally {
        clearTimeout(timer);
        channel.port1.close();
        offlineButton.disabled = false;
    }
});
