'use strict';
// Local fallback: these adventures still appear if the catalogue cannot be fetched.
const fallback = {
    "schema": 1,
    "lessons": [
        {
            "id": "lesson-01",
            "title": "The Breakfast Mission",
            "description": "Ruokasanat, am / is / are, mieltymykset ja oikeinkirjoitus.",
            "icon": "🍎",
            "file": "lesson-01.html",
            "revision": 5,
            "minutes": 20
        },
        {
            "id": "lesson-02",
            "title": "The Lost Diamond",
            "description": "Yksi ja monta, a / an, am / is / are ja lauseet.",
            "icon": "💎",
            "minutes": 20,
            "file": "lesson-02.html",
            "revision": 5
        },
        {
            "id": "lesson-03",
            "title": "The School Portal",
            "description": "Koulu, viikonpäivät, kysymykset ja mieltymykset.",
            "icon": "🌀",
            "minutes": 20,
            "file": "lesson-03.html",
            "revision": 5
        },
        {
            "id": "lesson-04",
            "title": "The Broken Robot",
            "description": "Kehonosat, omistaminen, whose ja aiempien taitojen kertaus.",
            "icon": "🤖",
            "minutes": 20,
            "file": "lesson-04.html",
            "revision": 5
        },
        {
            "id": "lesson-05",
            "title": "The Village Café",
            "description": "Ruokasanat, mieltymykset ja kysymykset.",
            "icon": "🍞",
            "minutes": 20,
            "file": "lesson-05.html",
            "revision": 4
        },
        {
            "id": "lesson-06",
            "title": "The Missing Backpack",
            "description": "Omistussanat, kenen ja a/an.",
            "icon": "🎒",
            "minutes": 20,
            "file": "lesson-06.html",
            "revision": 4
        },
        {
            "id": "lesson-07",
            "title": "The Animal Rescue",
            "description": "Lemmikit, verbit ja can/can’t.",
            "icon": "🐾",
            "minutes": 20,
            "file": "lesson-07.html",
            "revision": 4
        },
        {
            "id": "lesson-08",
            "title": "The Clock Tower",
            "description": "Kellonajat, verbit ja can-kertaus.",
            "icon": "🕰️",
            "minutes": 20,
            "file": "lesson-08.html",
            "revision": 4
        },
        {
            "id": "lesson-09",
            "title": "The Forest Rules",
            "description": "Luonto, käskyt, kiellot ja kehotukset.",
            "icon": "🌳",
            "minutes": 20,
            "file": "lesson-09.html",
            "revision": 4
        },
        {
            "id": "lesson-10",
            "title": "The Hidden Fox",
            "description": "Metsän eläimet, where ja paikan ilmaukset.",
            "icon": "🦊",
            "minutes": 20,
            "file": "lesson-10.html",
            "revision": 4
        },
        {
            "id": "lesson-11",
            "title": "The Woodland Challenge",
            "description": "Eläimet, can, käskyt ja sijainti.",
            "icon": "🏕️",
            "minutes": 20,
            "file": "lesson-11.html",
            "revision": 4
        },
        {
            "id": "lesson-12",
            "title": "The Dream House",
            "description": "Huoneet, huonekalut ja have.",
            "icon": "🏠",
            "minutes": 20,
            "file": "lesson-12.html",
            "revision": 4
        },
        {
            "id": "lesson-13",
            "title": "The Empty Room",
            "description": "Huonekalut ja don’t have.",
            "icon": "🛋️",
            "minutes": 20,
            "file": "lesson-13.html",
            "revision": 4
        },
        {
            "id": "lesson-14",
            "title": "The Charger Quest",
            "description": "Tietokonesanat ja Do you have?",
            "icon": "🔌",
            "minutes": 20,
            "file": "lesson-14.html",
            "revision": 4
        },
        {
            "id": "lesson-15",
            "title": "The Moon Station",
            "description": "Kulkuneuvot, paikat ja kysymyssanat.",
            "icon": "🚀",
            "minutes": 20,
            "file": "lesson-15.html",
            "revision": 4
        },
        {
            "id": "lesson-16",
            "title": "The Map of Mysteries",
            "description": "Paikat, where, what, who ja whose.",
            "icon": "🗺️",
            "minutes": 20,
            "file": "lesson-16.html",
            "revision": 4
        },
        {
            "id": "lesson-17",
            "title": "The Family Festival",
            "description": "Perhe, am/is/are, omistaminen ja monikko.",
            "icon": "🎪",
            "minutes": 20,
            "file": "lesson-17.html",
            "revision": 4
        },
        {
            "id": "lesson-18",
            "title": "The Potion Kitchen",
            "description": "Ruoka, a/an, monikko ja like.",
            "icon": "🧪",
            "minutes": 20,
            "file": "lesson-18.html",
            "revision": 4
        },
        {
            "id": "lesson-19",
            "title": "The Mystery Arcade",
            "description": "Koulu, tietokoneet, kysymykset ja kielteiset lauseet.",
            "icon": "🎮",
            "minutes": 20,
            "file": "lesson-19.html",
            "revision": 4
        },
        {
            "id": "lesson-20",
            "title": "The Great Quest",
            "description": "Kaikkien aiempien taitojen kertaus.",
            "icon": "🏆",
            "minutes": 20,
            "file": "lesson-20.html",
            "revision": 4
        },
        {
            "id": "lesson-21",
            "title": "The Word Library",
            "description": "Sanaston ja oikeinkirjoituksen kertausta.",
            "icon": "📚",
            "minutes": 15,
            "file": "lesson-21.html",
            "revision": 1,
            "revisionMode": "words"
        },
        {
            "id": "lesson-22",
            "title": "The Grammar Forge",
            "description": "Kieliopin ja lauseiden kertausta.",
            "icon": "🔨",
            "minutes": 15,
            "file": "lesson-22.html",
            "revision": 1,
            "revisionMode": "grammar"
        },
        {
            "id": "lesson-23",
            "title": "The Memory Castle",
            "description": "Sanaston, kieliopin ja oikeinkirjoituksen yhteinen kertaus.",
            "icon": "🏰",
            "minutes": 15,
            "file": "lesson-23.html",
            "revision": 1,
            "revisionMode": "mixed"
        }
    ]
};
const list = document.querySelector('#lessons');
const status = document.querySelector('#status');
const refresh = document.querySelector('#refresh');
const full = document.querySelector('#full');
let catalog = fallback;
let busy = false;

// Four worlds contain the existing lessons; future regular lessons are grouped
// automatically in a fifth world. None of the worlds are locked.
const worlds = [
    { title: 'The Green Valley', subtitle: 'Arjen englantia', art: 'valley' },
    { title: 'The Enchanted Forest', subtitle: 'Luonto ja eläimet', art: 'forest' },
    { title: 'The Forgotten Kingdom', subtitle: 'Koti, tekniikka ja matkat', art: 'kingdom' },
    { title: 'The Crystal Realm', subtitle: 'Kysymykset ja kertaus', art: 'crystal' },
    { title: 'Beyond the Map', subtitle: 'Uusia seikkailuja', art: 'forest' }
];
// Validate the downloaded catalogue before displaying links.
// Beginner note: Check that the lesson catalogue contains safe, valid entries before displaying it.
function validate(d) {
    if (!d || d.schema !== 1 || !Array.isArray(d.lessons) || !d.lessons.length || d.lessons.length > 200)
        throw Error('catalog');
    const ids = new Set();
    for (const x of d.lessons) {
        if (!x || !/^lesson-[0-9]+$/.test(x.id) || ids.has(x.id) || x.file !== x.id + '.html' || typeof x.title !== 'string' || !x.title.trim() || typeof x.description !== 'string' || typeof x.icon !== 'string' || !Number.isInteger(x.revision) || x.revision < 1 || !Number.isInteger(x.minutes) || x.minutes < 1)
            throw Error('lesson');
        ids.add(x.id);
    }
    return d;
}
function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls)
        n.className = cls;
    if (txt !== undefined)
        n.textContent = txt;
    return n;
}
// Navigation only: read the same reports as the dashboard, never modify them.
function completedLessons() {
    const sessions = window.QuestTracker?.readAll().sessions || [];
    return new Set(sessions.filter(s => s.finishedAt && s.questions.some(q =>
        q.attempts?.length || q.outcome === 'responded' || q.outcome === 'correct'
    )).map(s => s.lessonId));
}
function regularLessons() {
    return catalog.lessons.filter(l => !l.revisionMode);
}
function worldLessons(index) {
    const lessons = regularLessons();
    return index === 4 ? lessons.slice(20) : lessons.slice(index * 5, index * 5 + 5);
}
function art(name, className = 'card-art') {
    const image = el('img', className);
    image.src = 'art-' + name + '.png';
    image.alt = '';
    return image;
}
function lessonLink(lesson, completed, revision = false) {
    const link = el('a', 'lesson');
    link.href = './' + lesson.file + '?v=' + lesson.revision;
    const icon = revision ? art(({words:'book', grammar:'forge', mixed:'castle'})[lesson.revisionMode] || 'book') : art(({ 'lesson-01':'valley', 'lesson-02':'portal', 'lesson-03':'book', 'lesson-04':'forge', 'lesson-05':'valley', 'lesson-06':'map', 'lesson-07':'cat', 'lesson-08':'castle', 'lesson-09':'forest', 'lesson-10':'forest', 'lesson-11':'forest', 'lesson-12':'valley', 'lesson-13':'kingdom', 'lesson-14':'gem', 'lesson-15':'kingdom', 'lesson-16':'map', 'lesson-17':'valley', 'lesson-18':'book', 'lesson-19':'crystal', 'lesson-20':'crystal' })[lesson.id] || 'map');
    icon.setAttribute('aria-hidden', 'true');
    const text = el('div');
    text.append(el('strong', 'lesson-title', lesson.title), el('p', 'muted', lesson.description));
    if (!revision) text.append(el('small', 'meta', completed.has(lesson.id) ? '✓ Seikkailu päättynyt' : 'Noin ' + lesson.minutes + ' min'));
    link.append(icon, text, el('span', 'arrow', '›'));
    return link;
}
// Hash routes make Back, Forward and bookmarks work without a server or framework.
function showView() {
    const route = location.hash.slice(1);
    const worldMatch = /^world-([1-5])$/.exec(route);
    const view = worldMatch ? 'world' : ['worlds', 'training'].includes(route) ? route : 'home';
    document.querySelectorAll('[data-view]').forEach(section => {
        section.hidden = section.dataset.view !== view;
    });
    document.querySelectorAll('.quest-nav a').forEach(link => {
        if (link.dataset.tab === (view === 'world' ? 'worlds' : view)) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
    if (worldMatch) {
        const index = Number(worldMatch[1]) - 1;
        document.querySelector('#world-title').textContent = worlds[index].title;
        document.querySelector('#world-banner').src = 'art-' + worlds[index].art + '.png';
        list.replaceChildren(...worldLessons(index).map(l => lessonLink(l, completedLessons())));
        if (!list.children.length) list.append(el('p', 'muted', 'Ei vielä seikkailuja tässä maailmassa.'));
    }
}
function render() {
    const completed = completedLessons();
    const lessons = regularLessons();
    // Recommend the first unfinished adventure. This restarts an adventure,
    // rather than pretending the existing engine can restore a question position.
    const next = lessons.find(l => !completed.has(l.id)) || lessons[0];
    const recommendation = document.querySelector('#continue-adventure');
    recommendation.replaceChildren();
    if (next) {
        const link = el('a', 'continue-link');
        link.href = './' + next.file + '?v=' + next.revision;
        const text = el('div');
        text.append(el('strong', 'lesson-title', next.title), el('p', '', 'Aloita seikkailu'));
        link.append(art(next.id === 'lesson-02' ? 'portal' : worlds[Math.min(4, Math.floor(lessons.indexOf(next)/5))].art), text, el('span', 'play-arrow', '▶'));
        recommendation.append(link);
    }
    const grid = document.querySelector('#world-list');
    grid.replaceChildren();
    worlds.forEach((world, index) => {
        const members = worldLessons(index);
        if (!members.length) return;
        const count = members.filter(l => completed.has(l.id)).length;
        const link = el('a', 'world-card');
        link.href = '#world-' + (index + 1);
        const body = el('div');
        body.append(el('strong', 'lesson-title', world.title));
        const progress = el('progress');
        progress.max = members.length;
        progress.value = count;
        progress.setAttribute('aria-label', count + ' / ' + members.length + ' seikkailua päättynyt');
        body.append(el('small', 'world-count', count + ' / ' + members.length + (count === members.length ? ' ✓' : '')), progress);
        link.append(art(world.art), body, el('span', 'arrow', '›'));
        grid.append(link);
    });
    document.querySelector('#revision-rooms').replaceChildren(...catalog.lessons.filter(l => l.revisionMode).map(l => lessonLink(l, completed, true)));
    showView();
}
window.addEventListener('hashchange', () => {
    showView();
    window.scrollTo(0, 0);
    document.querySelector('[data-view]:not([hidden]) h1')?.focus({preventScroll:true});
});
window.addEventListener('quest-reports-changed', render);
window.addEventListener('storage', render);
window.addEventListener('pageshow', render);
window.addEventListener('DOMContentLoaded', render);
// Fetch a fresh catalogue; retain the last valid list if the network fails.
// Beginner note: Request a fresh lesson catalogue and update the home screen.
async function check() {
    if (busy)
        return;
    busy = true;
    refresh.disabled = true;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 10000);
    try {
        const u = new URL('./lessons.json', document.baseURI);
        u.searchParams.set('check', Date.now().toString());
        const r = await fetch(u, { cache: 'no-store', signal: ctrl.signal });
        if (!r.ok)
            throw Error('network');
        catalog = validate(await r.json());
        render();
        status.textContent = r.headers.get('X-Quest-Offline') === '1' ? 'Offline – viimeksi tallennetut seikkailut' : '✓ Seikkailut ajan tasalla';
    }
    catch {
        status.textContent = 'Päivitys ei onnistu juuri nyt. Voit yrittää uudelleen.';
    }
    finally {
        clearTimeout(timeout);
        busy = false;
        refresh.disabled = false;
    }
}
refresh.addEventListener('click', check);
window.addEventListener('pageshow', check);
window.addEventListener('online', check);
document.addEventListener('visibilitychange', () => {
    if (!document.hidden)
        check();
});
setInterval(() => {
    if (!document.hidden)
        check();
}, 60000);
render();
check();
function fsLabel() {
    full.textContent = document.fullscreenElement ? '⛶ Poistu koko näytöstä' : '⛶ Koko näyttö';
}
full.addEventListener('click', async () => {
    try {
        if (document.fullscreenElement)
            await document.exitFullscreen();
        else if (document.documentElement.requestFullscreen)
            await document.documentElement.requestFullscreen();
        else
            throw Error('unsupported');
    }
    catch {
        status.textContent = 'Selain ei tue koko näyttöä. Voit silti pelata normaalisti.';
    }
    fsLabel();
});
document.addEventListener('fullscreenchange', fsLabel);
