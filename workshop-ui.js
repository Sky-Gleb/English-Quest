/* The shop's screen. Build buttons with DOM APIs; names entered by the player
 * are treated as text, never HTML. A preview never changes saved ownership. */
'use strict';
(() => {
    const C = window.QuestCatalog, W = window.QuestWorkshop, A = window.QuestWorkshopArt;
    const $ = id => document.getElementById(id);
    let state, tab = 'shop', preview = null;
    function el(tag, text, cls) { const e = document.createElement(tag); if (text !== undefined)
        e.textContent = text; if (cls)
        e.className = cls; return e; }
    function option(id, label) { const e = el('option', label); e.value = id; return e; }
    function button(text, action, disabled = false) { const b = el('button', text); b.type = 'button'; b.disabled = disabled; b.addEventListener('click', action); return b; }
    async function act(fn, success) { try {
        await fn();
        preview = null;
        render();
        $('message').textContent = success;
    }
    catch (e) {
        $('message').textContent = e.message || 'Tallennus ei onnistunut.';
    } }
    function selectTab(value) { document.body.dataset.workshopTab = value; tab = value; preview = null; $('shop').hidden = tab !== 'shop'; $('wardrobe').hidden = tab !== 'wardrobe'; $('shopTab').setAttribute('aria-pressed', String(tab === 'shop')); $('wardrobeTab').setAttribute('aria-pressed', String(tab === 'wardrobe')); render(); }
    function renderStage() { const look = preview || state.look; A.draw($('character'), look); $('balance').textContent = W.balance(state); $('petCaption').textContent = W.pet(look).name || C.byId[look.pet].name; $('previewLabel').textContent = preview ? 'Sovitus – ei vielä tallennettu' : ''; }
    function card(item, shop) {
        const box = el('article', undefined, 'item');
        const canvas = el('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        const look = structuredClone(state.look);
        W.equipLook(look, item.id);
        A.draw(canvas, look, { item, petOnly: ['pet', 'fur', 'eyes', 'head', 'face', 'neck', 'tail'].includes(item.category) });
        box.append(canvas, el('strong', item.name));
        if (item.colors) {
            const swatch = el('div', undefined, 'palette-swatch');
            for (const c of item.colors) {
                const s = el('span');
                s.style.background = c;
                swatch.append(s);
            }
            box.append(swatch);
        }
        const has = W.owned(state, item.id);
        box.append(el('span', has ? 'Omistettu' : `◆ ${item.price}`, 'muted'));
        box.append(button('Sovita', () => { preview = look; renderStage(); }));
        if (has)
            box.append(button('Pue / valitse', () => act(() => W.equip(item.id), 'Valittu!')));
        else if (shop)
            box.append(button('Osta', () => act(() => W.buy(item.id), 'Lisätty kokoelmaan!'), W.balance(state) < item.price));
        return box;
    }
    function items() { refreshTiles(); const shop = tab === 'shop', category = $(shop ? 'shopCategory' : 'wardrobeCategory').value; const list = C.groups[category].items.filter(i => shop || W.owned(state, i.id)); $(shop ? 'shopItems' : 'wardrobeItems').replaceChildren(...list.map(i => card(i, shop))); }
    // Illustrated category shortcuts supplement the full accessible dropdown.
    const categoryArt = {pet:'cat',hat:'hat',hair:'hair',robe:'robe',broom:'broom',palette:'gem'};
    function refreshTiles() {
        for (const [selectId, tilesId] of [['shopCategory','shopTiles'],['wardrobeCategory','wardrobeTiles']]) {
            const select = $(selectId), tiles = $(tilesId);
            if (!tiles) continue;
            if (!tiles.children.length) {
                for (const [key, art] of Object.entries(categoryArt)) {
                    const b = button('', () => { select.value=key; select.dispatchEvent(new Event('change')); });
                    const img = el('img'); img.src='art-'+art+'.png'; img.alt='';
                    b.dataset.category=key; b.append(img,el('span',C.groups[key].label)); tiles.append(b);
                }
            }
            for (const b of tiles.children) b.setAttribute('aria-pressed',String(b.dataset.category===select.value));
        }
    }
    function paletteControls() {
        $('paletteMode').value = state.look.mode;
        const keys = state.look.mode === 'full' ? ['hat'] : state.look.mode === 'match' ? ['hat', 'broom', 'shoes', 'accessory'] : ['hat', 'robe', 'broom', 'shoes', 'accessory'];
        const labels = { hat: state.look.mode === 'full' ? 'Koko asu' : state.look.mode === 'match' ? 'Hattu ja kaapu' : 'Hattu', robe: 'Kaapu', broom: 'Luuta', shoes: 'Kengät', accessory: 'Seuralaisen asusteet' };
        $('palettes').replaceChildren();
        const extra=el('details',undefined,'extra-palettes');extra.append(el('summary','Muut asusteiden värit'));
        for (const k of keys) {
            const label = el('label', labels[k]);
            const s = el('select');
            s.setAttribute('aria-label', labels[k]);
            s.dataset.palette = k;
            s.append(...C.groups.palette.items.filter(i => W.owned(state, i.id)).map(i => option(i.id, i.name)));
            s.value = W.palette(state.look, k);
            s.addEventListener('change', () => act(() => W.setPalette(k, s.value), 'Värit tallennettu!'));
            const swatches=el('div',undefined,'wardrobe-swatches');
            for(const item of C.groups.palette.items.filter(i=>W.owned(state,i.id))){
                const b=button('',()=>act(()=>W.setPalette(k,item.id),'Värit tallennettu!'));
                b.title=item.name; b.setAttribute('aria-label',labels[k]+': '+item.name);
                b.setAttribute('aria-pressed',String(item.id===s.value)); b.style.background=item.colors[0];
                for(const color of item.colors){const stripe=el('span');stripe.style.background=color;b.append(stripe);}
                swatches.append(b);
            }
            (k==='hat'||k==='robe'?$('palettes'):extra).append(label, swatches, s);
        }
        if(extra.children.length>1)$('palettes').append(extra);
    }
    function outfits() { $('outfits').replaceChildren(); state.outfits.forEach((saved, i) => { const box = el('div', undefined, 'outfit'), input = el('input'); input.maxLength = 24; input.value = saved?.name || `Asu ${i + 1}`; input.setAttribute('aria-label', `Asun ${i + 1} nimi`); const row = el('div', undefined, 'row'); row.append(button('Tallenna', () => act(() => W.saveOutfit(i, input.value), 'Asu tallennettu!')), button('Pue', () => act(() => W.restoreOutfit(i), 'Asu vaihdettu!'), !saved)); box.append(input, row); $('outfits').append(box); }); }
    function render() { try {
        state = W.refresh();
        renderStage();
        items();
        if (tab === 'wardrobe') {
            paletteControls();
            $('petName').value = W.pet(state.look).name;
            outfits();
        }
    }
    catch (e) {
        $('message').textContent = 'Tallennus ei ole käytettävissä. ' + e.message;
    } }
    for (const id of ['shopCategory', 'wardrobeCategory']) {
        $(id).append(...Object.entries(C.groups).map(([k, v]) => option(k, v.label)));
        $(id).addEventListener('change', () => { preview = null; render(); });
    }
    $('shopTab').addEventListener('click', () => selectTab('shop'));
    $('wardrobeTab').addEventListener('click', () => selectTab('wardrobe'));
    $('paletteMode').addEventListener('change', () => act(() => W.setMode($('paletteMode').value), 'Värit tallennettu!'));
    $('saveName').addEventListener('click', () => act(() => W.namePet($('petName').value), 'Nimi tallennettu!'));
    window.addEventListener('storage', () => { preview = null; render(); });
    window.addEventListener('pageshow', render);
    const wardrobe = $('wardrobe');
    const palettePanel = wardrobe.querySelector('.palette-panel');
    if(palettePanel) wardrobe.prepend(palettePanel);
    selectTab(location.hash === '#wardrobe' ? 'wardrobe' : 'shop');
})();
