/* Visual controls only. The existing dashboard computes all the statistics. */
'use strict';
(() => {
    const period = document.getElementById('overviewPeriod');
    const tabs = document.getElementById('periodTabs');
    if (!period || !tabs) return;
    function highlight() {
        tabs.querySelectorAll('button').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.period === period.value));
        });
    }
    tabs.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
            // Change the old select control, then ask its existing handler to redraw.
            period.value = button.dataset.period;
            period.dispatchEvent(new Event('change', {bubbles:true}));
        });
    });
    period.addEventListener('change', highlight);
    highlight();
    period.hidden = true;
    document.getElementById('overviewPeriodLabel').hidden = true;
    tabs.hidden = false;
})();
