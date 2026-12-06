/* English Quest — app installation and offline controls.
 * This script is only loaded by the home screen, never during an exercise.
 */
'use strict';
// Installation and offline download are different operations.
// A PWA install is controlled by the browser; it is not an APK download.
const installPanel = document.querySelector('#install-panel');
const installButton = document.querySelector('#install-app');
const installInfo = document.querySelector('#install-info');
const offlineButton = document.querySelector('#offline-download');
const appStatus = document.querySelector('#app-status');
const displayMode = matchMedia('(display-mode: standalone)');
const standalone = () => displayMode.matches || navigator.standalone === true;
let installPrompt = null;
let registration = null;
// Keep the panel visible in browser mode, even when a native prompt is absent.
// Beginner note: Show installation controls appropriate to the browser’s current app state.
function updateInstallPanel() {
    if (installPanel) installPanel.hidden = standalone();
}
updateInstallPanel();
displayMode.addEventListener?.('change', updateInstallPanel);
// Chromium may offer a native install prompt once its requirements are met.
// Store the event so the user's button tap can open the system dialog.
window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if (installButton && !standalone())
        installButton.textContent = '↓ Asenna English Quest';
});
// Browser fallback: give actionable instructions instead of a dead button.
// Beginner note: Explain how to install when the browser does not supply an installation prompt.
function showInstallHelp() {
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    installInfo.hidden = false;
    installInfo.textContent = ios
        ? 'Avaa sivu Safarissa → Jaa → Lisää Koti-valikkoon. Valitse Avaa verkkoappina, jos vaihtoehto näkyy.'
        : 'Selain ei tarjoa suoraa asennusta juuri nyt. Android: avaa tämä sivu Chromessa → ⋮ → Asenna sovellus. Valitse Asenna, ei Luo pikakuvake. Firefoxissa tai Bravessa asennus riippuu selaimesta. Tietokoneella voit käyttää Chromen tai Edgen asennusvalikkoa.';
}
installButton?.addEventListener('click', async () => {
    if (standalone()) {
        updateInstallPanel();
        return;
    }
    if (!installPrompt) {
        showInstallHelp();
        return;
    }
    // The saved prompt is single-use. Call it directly from the user gesture.
    const prompt = installPrompt;
    installPrompt = null;
    installButton.disabled = true;
    try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        installInfo.hidden = false;
        installInfo.textContent = choice.outcome === 'accepted'
            ? 'Asennus hyväksytty. Kun sovellus on valmis, avaa se aloitusnäytöltä.'
            : 'Voit asentaa sovelluksen myöhemmin selaimen valikosta.';
    }
    catch (_) {
        showInstallHelp();
    }
    finally {
        installButton.disabled = false;
        installButton.textContent = '↓ Lataa / Asenna sovellus';
    }
});
window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (!installInfo) return;
    installInfo.hidden = false;
    installInfo.textContent = '✓ English Quest asennettu. Avaa se aloitusnäytöltä.';
    updateInstallPanel();
});
// Register only on secure origins (GitHub Pages is HTTPS; localhost works for testing).
// Beginner note: Ask the service worker to cache the current course.
async function startOffline() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
        if (appStatus) appStatus.textContent = 'Offline-tuki ei ole käytettävissä tässä selaimessa.';
        return;
    }
    try {
        registration = await navigator.serviceWorker.register('./sw.js');
        // ready resolves only when the worker has finished its initial installation.
        await navigator.serviceWorker.ready;
        if (offlineButton) offlineButton.disabled = false;
        if (appStatus) appStatus.textContent = 'Offline-tuki valmis. Päivitä tallennetut seikkailut tarvittaessa.';
        registration.update().catch(() => { });
    }
    catch (_) {
        if (appStatus) appStatus.textContent = 'Offline-tuki ei käynnistynyt. Voit silti pelata verkossa.';
    }
}
startOffline();
// Explicit download: makes future lessons available offline as well.
offlineButton?.addEventListener('click', async () => {
    if (!registration?.active)
        return;
    offlineButton.disabled = true;
    if (appStatus) appStatus.textContent = 'Tallennetaan seikkailuja…';
    const channel = new MessageChannel();
    let timer;
    try {
        const reply = await new Promise((resolve, reject) => {
            channel.port1.onmessage = event => resolve(event.data);
            timer = setTimeout(() => reject(Error('timeout')), 90000);
            registration.active.postMessage({ type: 'DOWNLOAD_ALL' }, [channel.port2]);
        });
        if (appStatus) appStatus.textContent = reply.ok ? '✓ ' + reply.count + ' seikkailua tallennettu offlineen.' : 'Tallennus ei onnistunut. Tarkista internetyhteys ja yritä uudelleen.';
    }
    catch (_) {
        if (appStatus) appStatus.textContent = 'Tallennus ei onnistunut. Yritä uudelleen.';
    }
    finally {
        clearTimeout(timer);
        channel.port1.close();
        if (offlineButton) offlineButton.disabled = false;
    }
});
