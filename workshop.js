/* Moonstones, ownership and equipped items. The learning engine never reads
 * this file: cosmetic rewards cannot change questions or assessment results.
 * Reports are the evidence for earnings; every report ID is credited once. */
'use strict';
window.QuestWorkshop = (() => {
    const C = window.QuestCatalog;
    const KEY = 'englishQuest.workshop.v1';
    const slots = ['hat', 'robe', 'hair', 'haircolor', 'broom', 'shoes', 'pet'];
    const petSlots = ['fur', 'eyes', 'head', 'face', 'neck', 'tail'];
    const paletteSlots = ['hat', 'robe', 'broom', 'shoes', 'accessory'];
    const freshPet = () => ({ name: '', accessoryPalette: 'palette-purple', ...Object.fromEntries(petSlots.map(k => [k, C.groups[k].items[0].id])) });
    function freshLook() {
        return { ...Object.fromEntries(slots.map(k => [k, C.groups[k].items[0].id])), mode: 'match', palettes: Object.fromEntries(paletteSlots.map(k => [k, 'palette-purple'])), pets: {} };
    }
    function fresh() { return { schema: 1, credits: {}, first: [], familiar: [], purchases: [], look: freshLook(), outfits: [null, null, null, null, null] }; }
    function owned(s, id) { return C.free.includes(id) || s.purchases.includes(id); }
    // Sanitize restored looks: no unowned or incompatible items may be equipped.
    function cleanLook(raw, s) {
        const l = freshLook();
        if (!raw || typeof raw !== 'object')
            return l;
        for (const k of slots)
            if (C.byId[raw[k]]?.category === k && owned(s, raw[k]))
                l[k] = raw[k];
        if (['match', 'independent', 'full'].includes(raw.mode))
            l.mode = raw.mode;
        for (const k of paletteSlots)
            if (C.byId[raw.palettes?.[k]]?.category === 'palette' && owned(s, raw.palettes[k]))
                l.palettes[k] = raw.palettes[k];
        for (const p of C.groups.pet.items) {
            if (!owned(s, p.id) || !raw.pets?.[p.id])
                continue;
            const old = raw.pets[p.id], pet = freshPet();
            pet.name = typeof old.name === 'string' ? old.name.trim().slice(0, 24) : '';
            if (C.byId[old.accessoryPalette]?.category === 'palette' && owned(s, old.accessoryPalette))
                pet.accessoryPalette = old.accessoryPalette;
            for (const k of petSlots)
                if (C.byId[old[k]]?.category === k && owned(s, old[k]))
                    pet[k] = old[k];
            l.pets[p.id] = pet;
        }
        return l;
    }
    function clean(raw) {
        if (!raw || raw.schema !== 1 || !Array.isArray(raw.purchases) || !raw.credits || typeof raw.credits !== 'object' || Array.isArray(raw.credits))
            throw Error('Invalid Workshop backup');
        const s = fresh();
        for (const [id, n] of Object.entries(raw.credits))
            if (/^[a-zA-Z0-9_-]{1,100}$/.test(id) && Number.isSafeInteger(n) && n >= 0 && n <= 2000)
                s.credits[id] = n;
        s.first = [...new Set((Array.isArray(raw.first) ? raw.first : []).filter(id => /^lesson-(0[1-9]|1\d|20)$/.test(id)))];
        s.familiar = [...new Set((Array.isArray(raw.familiar) ? raw.familiar : []).filter(x => typeof x === 'string' && x.length <= 1000))].slice(0, 5000);
        s.purchases = [...new Set(raw.purchases.filter(id => C.byId[id]?.price > 0))];
        s.look = cleanLook(raw.look, s);
        s.outfits = s.outfits.map((_, i) => raw.outfits?.[i] ? { name: String(raw.outfits[i].name || '').slice(0, 24), look: cleanLook(raw.outfits[i].look, s) } : null);
        if (balance(s) < 0)
            throw Error('Invalid Workshop balance');
        return s;
    }
    function load() { const raw = localStorage.getItem(KEY); return raw ? clean(JSON.parse(raw)) : fresh(); }
    function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); window.dispatchEvent(new Event('quest-workshop-changed')); return s; }
    function balance(s) { return Object.values(s.credits).reduce((a, b) => a + b, 0) + 20 * s.first.length + 3 * s.familiar.length - s.purchases.reduce((a, id) => a + C.byId[id].price, 0); }
    function regular(id) { return /^lesson-(0[1-9]|1\d|20)$/.test(id); }
    function participated(q) { return (q.attempts || []).length > 0 || ['correct', 'responded'].includes(q.outcome); }
    function independent(q) { return q.graded && q.outcome === 'correct' && q.attempts?.length === 1 && q.attempts[0].correct === true && !q.hints; }
    // A replay is welcome. But repeated attempts on one question, a hint tap,
    // or an empty session never creates extra currency. No deductions, ever.
    function credit(s, reports) {
        const wordDays = new Map();
        for (const report of reports) {
            if (!/^[a-zA-Z0-9_-]{1,100}$/.test(report.id) || !(/^(lesson-\d\d|training-(echo|listen|dragon|phoneme))$/.test(report.lessonId)))
                continue;
            const qs = Array.isArray(report.questions) ? report.questions : [];
            const unique = [...new Map(qs.map(q => [q.id, q])).values()];
            const active = unique.filter(participated);
            let earned = active.length + active.filter(independent).length;
            if (report.finishedAt && active.length >= Math.max(1, Math.ceil(report.totalQuestions / 2))) {
                earned += regular(report.lessonId) ? 15 : report.lessonId.startsWith('lesson-') ? 10 : 8;
                if (report.lessonId === 'training-phoneme')
                    earned += 5;
                if (regular(report.lessonId) && !s.first.includes(report.lessonId))
                    s.first.push(report.lessonId);
            }
            // Max rather than addition: importing a duplicate or older report
            // never pays twice, and deleting reports never removes rewards.
            if (earned > 0)
                s.credits[report.id] = Math.max(s.credits[report.id] || 0, earned);
            for (const q of active.filter(independent)) {
                const mode = /^vocabulary\b/i.test(q.skill) ? 'recognition' : /^spelling\b/i.test(q.skill) ? 'spelling' : null;
                if (!mode || !q.prompt || !q.expected)
                    continue;
                const day = String(q.firstSeenAt || report.startedAt).slice(0, 10);
                if (!/^\d{4}-\d{2}-\d{2}$/.test(day))
                    continue;
                const key = JSON.stringify([mode, String(q.prompt).trim().toLowerCase(), String(q.expected).trim().toLowerCase()]);
                if (key.length > 1000)
                    continue;
                if (!wordDays.has(key))
                    wordDays.set(key, new Set());
                wordDays.get(key).add(day);
            }
        }
        for (const [key, days] of wordDays)
            if (days.size >= 3 && !s.familiar.includes(key))
                s.familiar.push(key);
        return s;
    }
    function refresh() { const s = load(), before = JSON.stringify(s); credit(s, window.QuestTracker?.readAll()?.sessions || []); if (before !== JSON.stringify(s))
        save(s); return s; }
    // Serialize transactions in browsers with Web Locks. Fallback is local-only;
    // do not purchase from multiple tabs or devices at the same time.
    function change(fn) {
        const work = () => { const s = refresh(); fn(s); return save(s); };
        return navigator.locks?.request ? navigator.locks.request(KEY, work) : Promise.resolve().then(work);
    }
    function pet(l) { return l.pets[l.pet] || freshPet(); }
    function palette(l, k) { if (k === 'accessory' && l.mode !== 'full')
        return pet(l).accessoryPalette; const use = (l.mode === 'full' || (l.mode === 'match' && k === 'robe')) ? 'hat' : k; return l.palettes[use] || 'palette-purple'; }
    function equipLook(l, id) {
        const item = C.byId[id];
        if (!item)
            throw Error('Unknown item');
        if (slots.includes(item.category))
            l[item.category] = id;
        else if (petSlots.includes(item.category))
            l.pets[l.pet] = { ...pet(l), [item.category]: id };
        else if (item.category === 'palette') {
            l.palettes.hat = id;
            if (l.mode === 'independent')
                l.palettes.robe = id;
        }
    }
    function buy(id) { return change(s => { const item = C.byId[id]; if (!item)
        throw Error('Unknown item'); if (owned(s, id))
        return; if (balance(s) < item.price)
        throw Error('Tarvitset lisää kuukiviä.'); s.purchases.push(id); }); }
    function equip(id) { return change(s => { if (!owned(s, id))
        throw Error('Avaa esine ensin.'); equipLook(s.look, id); }); }
    function setPalette(k, id) { return change(s => { if (!paletteSlots.includes(k) || C.byId[id]?.category !== 'palette' || !owned(s, id))
        throw Error('Palette not owned'); if (k === 'accessory')
        s.look.pets[s.look.pet] = { ...pet(s.look), accessoryPalette: id };
    else
        s.look.palettes[k] = id; }); }
    function setMode(mode) { return change(s => { if (!['match', 'independent', 'full'].includes(mode))
        throw Error('Invalid mode'); s.look.mode = mode; }); }
    function namePet(name) { return change(s => { s.look.pets[s.look.pet] = { ...pet(s.look), name: String(name).trim().slice(0, 24) }; }); }
    function saveOutfit(i, name) { return change(s => { if (!Number.isInteger(i) || i < 0 || i >= 5)
        throw Error('Invalid slot'); s.outfits[i] = { name: String(name).trim().slice(0, 24) || `Asu ${i + 1}`, look: structuredClone(s.look) }; }); }
    function restoreOutfit(i) { return change(s => { if (!s.outfits[i])
        throw Error('Empty outfit'); const selected = structuredClone(s.outfits[i].look); selected.pets = { ...s.look.pets, [selected.pet]: pet(selected) }; s.look = selected; }); }
    function backup() { return JSON.stringify(refresh(), null, 2); }
    function restore(text) { const s = clean(JSON.parse(text)); return save(s); }
    return { load, refresh, balance, owned, pet, palette, equipLook, buy, equip, setPalette, setMode, namePet, saveOutfit, restoreOutfit, backup, restore, credit, fresh, clean };
})();
