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
    function addArt(){
        const icons=['art-report.png','art-nav-training.png','art-book.png','art-forge.png'];
        document.querySelectorAll('#overviewCards .metric').forEach((metric,i)=>{
            if(metric.querySelector('img'))return;
            const img=document.createElement('img');img.className='metric-art';img.src=icons[i]||'art-book.png';img.alt='';metric.prepend(img);
        });
    }
    new MutationObserver(addArt).observe(document.getElementById('overviewCards'),{childList:true});
    addArt();
    highlight();
    period.hidden = true;
    document.getElementById('overviewPeriodLabel').hidden = true;
    tabs.hidden = false;
})();
