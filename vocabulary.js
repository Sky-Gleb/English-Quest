/* English Quest 5.3 — adaptive English/Finnish vocabulary.
 * Add a [English, Finnish] pair to the appropriate level to expand the pool.
 * Words from higher levels are never included in an earlier vocabulary draw.
 * Reads local practice reports; no internet requests or new storage keys.
 */
'use strict';
window.QuestVocabulary = (() => {
    const GROUPS = [
        {
            level: 1,
            topic: "Food",
            words: [
                ["apple", "omena"],
                ["bread", "leipä"],
                ["milk", "maito"],
                ["egg", "kananmuna"],
                ["banana", "banaani"],
                ["cheese", "juusto"],
                ["water", "vesi"],
                ["juice", "mehu"],
                ["butter", "voi"],
                ["jam", "hillo"],
                ["pear", "päärynä"],
                ["grapes", "viinirypäleet"],
                ["orange", "appelsiini"],
                ["carrot", "porkkana"],
                ["tomato", "tomaatti"],
                ["cucumber", "kurkku"],
            ]
        },
        {
            level: 2,
            topic: "Family and everyday objects",
            words: [
                ["brother", "veli"],
                ["sister", "sisko"],
                ["mother", "äiti"],
                ["father", "isä"],
                ["toy", "lelu"],
                ["room", "huone"],
                ["ball", "pallo"],
                ["doll", "nukke"],
                ["kite", "leija"],
                ["bike", "polkupyörä"],
                ["train", "juna"],
                ["hat", "hattu"],
                ["box", "laatikko"],
                ["present", "lahja"],
                ["happy", "iloinen"],
                ["tired", "väsynyt"],
                ["small", "pieni"],
                ["big", "iso"],
            ]
        },
        {
            level: 3,
            topic: "School and weekdays",
            words: [
                ["Monday", "maanantai"],
                ["Tuesday", "tiistai"],
                ["Wednesday", "keskiviikko"],
                ["Thursday", "torstai"],
                ["Friday", "perjantai"],
                ["Saturday", "lauantai"],
                ["Sunday", "sunnuntai"],
                ["school", "koulu"],
                ["pencil", "lyijykynä"],
                ["teacher", "opettaja"],
                ["desk", "työpöytä"],
                ["lesson", "oppitunti"],
                ["classroom", "luokkahuone"],
                ["homework", "kotitehtävä"],
                ["student", "oppilas"],
                ["pen", "kynä"],
            ]
        },
        {
            level: 4,
            topic: "Body parts",
            words: [
                ["arm", "käsivarsi"],
                ["hand", "käsi"],
                ["leg", "jalka"],
                ["eye", "silmä"],
                ["head", "pää"],
                ["ear", "korva"],
                ["nose", "nenä"],
                ["mouth", "suu"],
                ["foot", "jalkaterä"],
                ["finger", "sormi"],
                ["knee", "polvi"],
                ["shoulder", "olkapää"],
                ["hair", "hiukset"],
                ["face", "kasvot"],
                ["tooth", "hammas"],
                ["back", "selkä"],
            ]
        },
        {
            level: 5,
            topic: "Food and meals",
            words: [
                ["porridge", "puuro"],
                ["rice", "riisi"],
                ["pasta", "pasta"],
                ["soup", "keitto"],
                ["salad", "salaatti"],
                ["potato", "peruna"],
                ["chicken", "kana"],
                ["fish", "kala"],
                ["meat", "liha"],
                ["yoghurt", "jogurtti"],
                ["honey", "hunaja"],
                ["strawberry", "mansikka"],
                ["blueberry", "mustikka"],
                ["breakfast", "aamiainen"],
                ["lunch", "lounas"],
                ["dinner", "päivällinen"],
            ]
        },
        {
            level: 6,
            topic: "School supplies and belongings",
            words: [
                ["bag", "laukku"],
                ["book", "kirja"],
                ["ruler", "viivain"],
                ["eraser", "pyyhekumi"],
                ["notebook", "vihko"],
                ["scissors", "sakset"],
                ["glue", "liima"],
                ["paper", "paperi"],
                ["pencil case", "penaali"],
                ["folder", "kansio"],
                ["marker", "tussi"],
                ["map", "kartta"],
                ["key", "avain"],
                ["bottle", "pullo"],
                ["backpack", "reppu"],
                ["umbrella", "sateenvarjo"],
            ]
        },
        {
            level: 7,
            topic: "Animals and abilities",
            words: [
                ["dog", "koira"],
                ["cat", "kissa"],
                ["rabbit", "kani"],
                ["bird", "lintu"],
                ["hamster", "hamsteri"],
                ["horse", "hevonen"],
                ["cow", "lehmä"],
                ["sheep", "lammas"],
                ["duck", "ankka"],
                ["swim", "uida"],
                ["run", "juosta"],
                ["jump", "hypätä"],
                ["sing", "laulaa"],
                ["dance", "tanssia"],
                ["fly", "lentää"],
                ["climb", "kiivetä"],
            ]
        },
        {
            level: 8,
            topic: "Time and daily activities",
            words: [
                ["morning", "aamu"],
                ["evening", "ilta"],
                ["clock", "kello"],
                ["sleep", "nukkua"],
                ["read", "lukea"],
                ["afternoon", "iltapäivä"],
                ["night", "yö"],
                ["day", "päivä"],
                ["week", "viikko"],
                ["minute", "minuutti"],
                ["hour", "tunti"],
                ["wake up", "herätä"],
                ["eat", "syödä"],
                ["drink", "juoda"],
                ["write", "kirjoittaa"],
                ["draw", "piirtää"],
            ]
        },
        {
            level: 9,
            topic: "Nature",
            words: [
                ["tree", "puu"],
                ["flower", "kukka"],
                ["river", "joki"],
                ["stone", "kivi"],
                ["forest", "metsä"],
                ["lake", "järvi"],
                ["sea", "meri"],
                ["island", "saari"],
                ["hill", "mäki"],
                ["mountain", "vuori"],
                ["grass", "ruoho"],
                ["leaf", "lehti"],
                ["sand", "hiekka"],
                ["snow", "lumi"],
                ["rain", "sade"],
                ["cloud", "pilvi"],
            ]
        },
        {
            level: 10,
            topic: "Forest animals",
            words: [
                ["fox", "kettu"],
                ["bear", "karhu"],
                ["wolf", "susi"],
                ["owl", "pöllö"],
                ["squirrel", "orava"],
                ["deer", "peura"],
                ["moose", "hirvi"],
                ["hedgehog", "siili"],
                ["hare", "jänis"],
                ["frog", "sammakko"],
                ["snake", "käärme"],
                ["ant", "muurahainen"],
                ["bee", "mehiläinen"],
                ["butterfly", "perhonen"],
                ["spider", "hämähäkki"],
                ["bat", "lepakko"],
            ]
        },
        {
            level: 11,
            topic: "Outdoor adventure",
            words: [
                ["path", "polku"],
                ["bridge", "silta"],
                ["tent", "teltta"],
                ["campfire", "nuotio"],
                ["cave", "luola"],
                ["rope", "köysi"],
                ["torch", "soihtu"],
                ["boot", "saapas"],
                ["glove", "hansikas"],
                ["walk", "kävellä"],
                ["stop", "pysähtyä"],
                ["listen", "kuunnella"],
                ["look", "katsoa"],
                ["help", "auttaa"],
                ["find", "löytää"],
                ["hide", "piiloutua"],
            ]
        },
        {
            level: 12,
            topic: "Rooms and household objects",
            words: [
                ["kitchen", "keittiö"],
                ["bedroom", "makuuhuone"],
                ["bathroom", "kylpyhuone"],
                ["bed", "sänky"],
                ["table", "pöytä"],
                ["living room", "olohuone"],
                ["hallway", "eteinen"],
                ["garden", "puutarha"],
                ["garage", "autotalli"],
                ["stairs", "portaat"],
                ["floor", "lattia"],
                ["wall", "seinä"],
                ["roof", "katto"],
                ["plate", "lautanen"],
                ["cup", "kuppi"],
                ["spoon", "lusikka"],
            ]
        },
        {
            level: 13,
            topic: "Furniture and home",
            words: [
                ["sofa", "sohva"],
                ["door", "ovi"],
                ["window", "ikkuna"],
                ["lamp", "lamppu"],
                ["chair", "tuoli"],
                ["mirror", "peili"],
                ["carpet", "matto"],
                ["shelf", "hylly"],
                ["pillow", "tyyny"],
                ["blanket", "peitto"],
                ["curtain", "verho"],
                ["drawer", "vetolaatikko"],
                ["wardrobe", "vaatekaappi"],
                ["fridge", "jääkaappi"],
                ["oven", "uuni"],
                ["towel", "pyyhe"],
            ]
        },
        {
            level: 14,
            topic: "Technology",
            words: [
                ["computer", "tietokone"],
                ["charger", "laturi"],
                ["keyboard", "näppäimistö"],
                ["mouse", "hiiri (tietokoneen)"],
                ["screen", "näyttö"],
                ["phone", "puhelin"],
                ["tablet", "tabletti"],
                ["camera", "kamera"],
                ["headphones", "kuulokkeet"],
                ["speaker", "kaiutin"],
                ["cable", "kaapeli"],
                ["battery", "akku"],
                ["button", "painike"],
                ["game", "peli"],
                ["video", "video"],
                ["message", "viesti"],
            ]
        },
        {
            level: 15,
            topic: "Transport and space",
            words: [
                ["bus", "bussi"],
                ["car", "auto"],
                ["plane", "lentokone"],
                ["rocket", "raketti"],
                ["boat", "vene"],
                ["ship", "laiva"],
                ["truck", "kuorma-auto"],
                ["helicopter", "helikopteri"],
                ["tram", "raitiovaunu"],
                ["ticket", "lippu"],
                ["wheel", "pyörä (ajoneuvon)"],
                ["road", "tie"],
                ["moon", "kuu"],
                ["star", "tähti"],
                ["planet", "planeetta"],
                ["space", "avaruus"],
            ]
        },
        {
            level: 16,
            topic: "Places and directions",
            words: [
                ["shop", "kauppa"],
                ["park", "puisto"],
                ["library", "kirjasto"],
                ["station", "asema"],
                ["hospital", "sairaala"],
                ["museum", "museo"],
                ["cinema", "elokuvateatteri"],
                ["pool", "uima-allas"],
                ["beach", "ranta"],
                ["city", "kaupunki"],
                ["village", "kylä"],
                ["street", "katu"],
                ["left", "vasen"],
                ["right", "oikea"],
                ["near", "lähellä"],
                ["far", "kaukana"],
            ]
        },
        {
            level: 17,
            topic: "Family and feelings",
            words: [
                ["grandmother", "isoäiti"],
                ["grandfather", "isoisä"],
                ["aunt", "täti"],
                ["uncle", "setä"],
                ["cousin", "serkku"],
                ["friend", "ystävä"],
                ["baby", "vauva"],
                ["family", "perhe"],
                ["sad", "surullinen"],
                ["angry", "vihainen"],
                ["hungry", "nälkäinen"],
                ["thirsty", "janoinen"],
                ["scared", "pelokas"],
                ["excited", "innoissaan"],
                ["kind", "kiltti"],
                ["funny", "hauska"],
            ]
        },
        {
            level: 18,
            topic: "Food and kitchen",
            words: [
                ["lemon", "sitruuna"],
                ["peach", "persikka"],
                ["pineapple", "ananas"],
                ["melon", "meloni"],
                ["onion", "sipuli"],
                ["bell pepper", "paprika"],
                ["peas", "herneet"],
                ["beans", "pavut"],
                ["flour", "jauhot"],
                ["sugar", "sokeri"],
                ["salt", "suola"],
                ["cake", "kakku"],
                ["biscuit", "keksi"],
                ["ice cream", "jäätelö"],
                ["fork", "haarukka"],
                ["knife", "veitsi"],
            ]
        },
        {
            level: 19,
            topic: "Games and activities",
            words: [
                ["player", "pelaaja"],
                ["level", "taso"],
                ["team", "joukkue"],
                ["score", "pistemäärä"],
                ["winner", "voittaja"],
                ["treasure", "aarre"],
                ["diamond", "timantti"],
                ["gold", "kulta"],
                ["block", "palikka"],
                ["build", "rakentaa"],
                ["play", "pelata"],
                ["open", "avata"],
                ["close", "sulkea"],
                ["start", "aloittaa"],
                ["finish", "lopettaa"],
                ["choose", "valita"],
            ]
        },
        {
            level: 20,
            topic: "Everyday revision and descriptions",
            words: [
                ["fast", "nopea"],
                ["slow", "hidas"],
                ["long", "pitkä"],
                ["short", "lyhyt"],
                ["old", "vanha"],
                ["new", "uusi"],
                ["clean", "puhdas"],
                ["dirty", "likainen"],
                ["hot", "kuuma"],
                ["cold", "kylmä"],
                ["strong", "vahva"],
                ["weak", "heikko"],
                ["easy", "helppo"],
                ["hard", "vaikea"],
                ["quiet", "hiljainen"],
                ["loud", "äänekäs"],
            ]
        },
    ];
    // Fisher–Yates shuffle: return a new array without altering the source.
    function shuffle(items) {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }
    const BANK = GROUPS.flatMap(group => group.words.map(([en, fi]) => ({
        en, fi, level: group.level, topic: group.topic
    })));
    // Draw without replacement. Also avoid duplicate Finnish meanings so that
    // two identical answer buttons can never appear in one question.
    function take(items, count, exclude = []) {
        const usedEnglish = new Set(exclude.map(word => word.en.toLowerCase()));
        const usedFinnish = new Set(exclude.map(word => word.fi));
        const result = [];
        for (const word of shuffle(items)) {
            if (result.length >= count)
                break;
            if (usedEnglish.has(word.en.toLowerCase()) || usedFinnish.has(word.fi))
                continue;
            result.push(word);
            usedEnglish.add(word.en.toLowerCase());
            usedFinnish.add(word.fi);
        }
        return result;
    }
    // Original spelling targets are available from the first lesson in which
    // they were taught. Some (such as "they") are not in the thematic bank.
    const ANCHORS = [
        {
            "en": "you",
            "fi": "sinä",
            "level": 1
        },
        {
            "en": "they",
            "fi": "he",
            "level": 1
        },
        {
            "en": "brother",
            "fi": "veli",
            "level": 1
        },
        {
            "en": "this",
            "fi": "tämä",
            "level": 1
        },
        {
            "en": "happy",
            "fi": "iloinen",
            "level": 1
        },
        {
            "en": "apple",
            "fi": "omena",
            "level": 2
        },
        {
            "en": "school",
            "fi": "koulu",
            "level": 3
        },
        {
            "en": "bread",
            "fi": "leipä",
            "level": 3
        },
        {
            "en": "sorry",
            "fi": "pahoillani",
            "level": 3
        },
        {
            "en": "hand",
            "fi": "käsi",
            "level": 4
        },
        {
            "en": "head",
            "fi": "pää",
            "level": 4
        },
        {
            "en": "whose",
            "fi": "kenen",
            "level": 4
        },
        {
            "en": "milk",
            "fi": "maito",
            "level": 5
        },
        {
            "en": "cheese",
            "fi": "juusto",
            "level": 5
        },
        {
            "en": "book",
            "fi": "kirja",
            "level": 6
        },
        {
            "en": "bag",
            "fi": "laukku",
            "level": 6
        },
        {
            "en": "dog",
            "fi": "koira",
            "level": 7
        },
        {
            "en": "bird",
            "fi": "lintu",
            "level": 7
        },
        {
            "en": "swim",
            "fi": "uida",
            "level": 7
        },
        {
            "en": "run",
            "fi": "juosta",
            "level": 7
        },
        {
            "en": "morning",
            "fi": "aamu",
            "level": 8
        },
        {
            "en": "evening",
            "fi": "ilta",
            "level": 8
        },
        {
            "en": "read",
            "fi": "lukea",
            "level": 8
        },
        {
            "en": "tired",
            "fi": "väsynyt",
            "level": 8
        },
        {
            "en": "clock",
            "fi": "kello",
            "level": 8
        },
        {
            "en": "tree",
            "fi": "puu",
            "level": 9
        },
        {
            "en": "river",
            "fi": "joki",
            "level": 9
        },
        {
            "en": "flower",
            "fi": "kukka",
            "level": 9
        },
        {
            "en": "forest",
            "fi": "metsä",
            "level": 9
        },
        {
            "en": "stone",
            "fi": "kivi",
            "level": 9
        },
        {
            "en": "fox",
            "fi": "kettu",
            "level": 10
        },
        {
            "en": "bear",
            "fi": "karhu",
            "level": 10
        },
        {
            "en": "wolf",
            "fi": "susi",
            "level": 10
        },
        {
            "en": "owl",
            "fi": "pöllö",
            "level": 10
        },
        {
            "en": "where",
            "fi": "missä",
            "level": 10
        },
        {
            "en": "bed",
            "fi": "sänky",
            "level": 12
        },
        {
            "en": "table",
            "fi": "pöytä",
            "level": 12
        },
        {
            "en": "room",
            "fi": "huone",
            "level": 12
        },
        {
            "en": "kitchen",
            "fi": "keittiö",
            "level": 12
        },
        {
            "en": "chair",
            "fi": "tuoli",
            "level": 12
        },
        {
            "en": "window",
            "fi": "ikkuna",
            "level": 13
        },
        {
            "en": "door",
            "fi": "ovi",
            "level": 13
        },
        {
            "en": "lamp",
            "fi": "lamppu",
            "level": 13
        },
        {
            "en": "charger",
            "fi": "laturi",
            "level": 14
        },
        {
            "en": "computer",
            "fi": "tietokone",
            "level": 14
        },
        {
            "en": "screen",
            "fi": "näyttö",
            "level": 14
        },
        {
            "en": "bus",
            "fi": "bussi",
            "level": 15
        },
        {
            "en": "train",
            "fi": "juna",
            "level": 15
        },
        {
            "en": "car",
            "fi": "auto",
            "level": 15
        },
        {
            "en": "rocket",
            "fi": "raketti",
            "level": 15
        },
        {
            "en": "who",
            "fi": "kuka",
            "level": 15
        },
        {
            "en": "park",
            "fi": "puisto",
            "level": 16
        },
        {
            "en": "shop",
            "fi": "kauppa",
            "level": 16
        },
        {
            "en": "station",
            "fi": "asema",
            "level": 16
        },
        {
            "en": "present",
            "fi": "lahja",
            "level": 17
        },
        {
            "en": "orange",
            "fi": "appelsiini",
            "level": 18
        },
        {
            "en": "egg",
            "fi": "kananmuna",
            "level": 18
        },
        {
            "en": "pencil",
            "fi": "lyijykynä",
            "level": 19
        }
    ];
    // ----- 1. Learning memory derived from the existing tracker reports -----
    // A word is keyed by its English AND Finnish meaning (not the question's
    // position, which changes on every replay). Recognition and spelling are
    // separate skills. No additional student storage or migration is needed.
    const DAY = 24 * 60 * 60 * 1000;
    const INTERVALS = [0, 1, 3, 7, 14, 30];
    const normalized = value => String(value ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
    const key = word => JSON.stringify([normalized(word.en), normalized(word.fi)]);
    const dayOf = time => new Date(time).toISOString().slice(0, 10);
    function blank() {
        return {
            seen: 0,
            independent: 0,
            wrong: 0,
            hints: 0,
            skipped: 0,
            streak: 0,
            lastCleanDay: null,
            lastSeen: null,
            due: null,
            needsPractice: false
        };
    }
    function modeFor(q) {
        if (!q.graded || typeof q.skill !== 'string')
            return null;
        if (/^vocabulary\b/i.test(q.skill))
            return 'recognition';
        if (/^spelling\b/i.test(q.skill))
            return 'spelling';
        return null;
    }
    function readSessions() {
        // If storage is unavailable, the normal randomized game still works.
        try {
            return window.QuestTracker?.readAll()?.sessions || [];
        }
        catch (_) {
            return [];
        }
    }
    // Beginner note: Turn past question records into a per-word memory. Recognition and spelling are separate modes.
    function buildMemory(sessions = readSessions()) {
        const memory = new Map();
        const events = [];
        for (const session of sessions) {
            for (const q of session.questions || []) {
                const mode = modeFor(q);
                if (!mode || typeof q.prompt !== 'string' || typeof q.expected !== 'string')
                    continue;
                const attempts = Array.isArray(q.attempts) ? q.attempts : [];
                const wrong = attempts.filter(a => a.correct === false).length;
                const hints = Math.max(0, Number(q.hints) || 0);
                // Simply seeing a question or closing the app is not a failure.
                if (!attempts.length && !hints && q.outcome !== 'skipped')
                    continue;
                const time = Date.parse(q.firstSeenAt || session.startedAt);
                if (!Number.isFinite(time))
                    continue;
                const word = mode === 'recognition' ? { en: q.prompt, fi: q.expected } : { en: q.expected, fi: q.prompt };
                events.push({
                    word,
                    mode,
                    time,
                    wrong,
                    hints,
                    skipped: q.outcome === 'skipped',
                    clean: q.outcome === 'correct' && attempts.length === 1 && attempts[0].correct === true && !hints
                });
            }
        }
        // Rebuild in chronological order, independent of report export order.
        events.sort((a, b) => a.time - b.time);
        for (const e of events) {
            const id = key(e.word);
            if (!memory.has(id))
                memory.set(id, { word: e.word, recognition: blank(), spelling: blank() });
            const state = memory.get(id)[e.mode];
            state.seen++;
            state.wrong += e.wrong;
            state.hints += e.hints;
            state.skipped += Number(e.skipped);
            state.lastSeen = e.time;
            if (e.clean) {
                state.independent++;
                const day = dayOf(e.time);
                // Repeated correct taps on the same UTC day do not build mastery.
                if (state.lastCleanDay !== day) {
                    state.streak++;
                    state.lastCleanDay = day;
                    state.due = e.time + DAY * INTERVALS[Math.min(state.streak, INTERVALS.length - 1)];
                }
                state.needsPractice = false;
            }
            else if (e.wrong || e.hints || e.skipped) {
                // Assistance or a skip means revisit soon, not a failing grade.
                state.streak = 0;
                state.lastCleanDay = null;
                state.needsPractice = true;
                state.due = e.time;
            }
        }
        return memory;
    }
    // Beginner note: Look up one word and one skill; unseen words start with an empty state.
    function stateFor(memory, word, mode) {
        return memory.get(key(word))?.[mode] || blank();
    }
    function status(state) {
        if (!state.seen)
            return 'Not practised';
        if (state.needsPractice)
            return 'Needs practice';
        return state.streak >= 3 ? 'Familiar' : 'Learning';
    }
    function due(state, now) {
        return state.due !== null && state.due <= now;
    }
    // ----- 2. Adaptive selection: keep variety and space repeated practice -----
    // Values are deliberately easy to tune. They are sampling weights, not grades.
    const WEIGHTS = {
        difficult: 12,  // A word that needs extra practice.
        due: 6,         // A word whose next review date has arrived.
        unseen: 4,      // A word the learner has not practised yet.
        learning: 1,    // A word still being learned.
        familiar: 0.15  // A familiar word that is not yet due for review.
    };
    // Beginner note: A larger weight means the word is more likely to be drawn. It is not a grade.
    function weight(state, now) {
        if (state.needsPractice)
            return WEIGHTS.difficult;
        if (!state.seen)
            return WEIGHTS.unseen;
        if (due(state, now))
            return WEIGHTS.due;
        return state.streak >= 3 ? WEIGHTS.familiar : WEIGHTS.learning;
    }
    function remaining(pool, chosen) {
        const en = new Set(chosen.map(w => normalized(w.en)));
        const fi = new Set(chosen.map(w => normalized(w.fi)));
        return pool.filter(w => !en.has(normalized(w.en)) && !fi.has(normalized(w.fi)));
    }
    // Weighted random draw without replacement; duplicate prompts or meanings
    // are excluded even when an original spelling target overlaps the bank.
    // Beginner note: Draw one weighted random word from the eligible pool without repeating a selected word.
    function pick(pool, chosen, memory, mode, now, predicate = () => true) {
        const candidates = remaining(pool, chosen).filter(w => predicate(stateFor(memory, w, mode), w));
        if (!candidates.length)
            return false;
        const weights = candidates.map(w => weight(stateFor(memory, w, mode), now));
        let ticket = Math.random() * weights.reduce((sum, w) => sum + w, 0);
        for (let i = 0; i < candidates.length; i++) {
            ticket -= weights[i];
            if (ticket < 0 || i === candidates.length - 1) {
                chosen.push(candidates[i]);
                return true;
            }
        }
        return false;
    }
    function fill(pool, chosen, target, memory, mode, now) {
        while (chosen.length < target && pick(pool, chosen, memory, mode, now)) { }
    }
    // Beginner note: Balance the current topic, new words and review of earlier material.
    function draw(level, count, memory, now) {
        const current = BANK.filter(w => w.level === level);
        const earlier = BANK.filter(w => w.level < level);
        const currentCount = earlier.length ? Math.ceil(count * 0.6) : count;
        const result = [];
        // Reserve one difficult/due word and one unseen current-theme word when
        // available, so neither repeated problems nor new vocabulary disappear.
        if (currentCount)
            pick(current, result, memory, 'recognition', now, s => s.needsPractice);
        if (result.length < currentCount)
            pick(current, result, memory, 'recognition', now, s => !s.seen);
        if (result.length < currentCount)
            pick(current, result, memory, 'recognition', now, s => due(s, now));
        fill(current, result, currentCount, memory, 'recognition', now);
        if (result.length < count)
            pick(earlier, result, memory, 'recognition', now, s => s.needsPractice);
        if (result.length < count)
            pick(earlier, result, memory, 'recognition', now, s => due(s, now));
        fill(earlier, result, count, memory, 'recognition', now);
        fill(current, result, count, memory, 'recognition', now);
        return shuffle(result);
    }
    // Beginner note: Construct answer buttons, including one correct Finnish translation.
    function choices(word, level) {
        // Distractors stay random, from the same theme when possible. No future words.
        const same = BANK.filter(item => item.topic === word.topic && item.level <= level);
        const eligible = BANK.filter(item => item.level <= level);
        const wrong = take(same, 2, [word]);
        if (wrong.length < 2)
            wrong.push(...take(eligible, 2 - wrong.length, [word, ...wrong]));
        return shuffle([word.fi, ...wrong.map(item => item.fi)]);
    }
    // Beginner note: Choose spelling words independently of recognition mastery.
    function spellWords(level, shown, original, count, memory, now) {
        const spellable = w => /^[a-z]{1,24}$/.test(w.en);
        const pool = [...new Map([...BANK.filter(w => w.level <= level), ...ANCHORS.filter(w => w.level <= level), ...original].filter(spellable).map(w => [key(w), w])).values()];
        const result = [];
        // Up to two priority review slots, including earlier original targets.
        for (let i = 0; i < Math.min(2, count); i++) {
            if (!pick(pool, result, memory, 'spelling', now, s => s.needsPractice))
                break;
        }
        // Keep a connection to words in today's recognition mission.
        if (result.length < count)
            pick(shown.filter(spellable), result, memory, 'spelling', now, s => s.streak < 3 || due(s, now));
        if (result.length < count)
            pick(pool, result, memory, 'spelling', now, s => !s.seen);
        if (result.length < count)
            pick(pool, result, memory, 'spelling', now, s => due(s, now));
        fill(pool, result, count, memory, 'spelling', now);
        return shuffle(result);
    }
    // ----- 3. Existing lesson API: generate a stable set at Start / Restart -----
    function legacy(vocab, words, original) {
        const memory = buildMemory(), now = Date.now();
        const shown = draw(1, vocab.length, memory, now);
        const spelling = spellWords(1, shown, original, words.length, memory, now);
        vocab.splice(0, vocab.length, ...shown.map(word => [word.en, word.fi, choices(word, 1)]));
        words.splice(0, words.length, ...spelling.map(word => [word.en, word.fi]));
    }
    // Beginner note: Replace the lesson’s vocabulary and spelling questions before a new play-through starts.
    function prepare(lesson, original) {
        const memory = buildMemory(), now = Date.now();
        const level = Number(lesson.id.slice(-2));
        const vocabulary = lesson.missions[0], spelling = lesson.missions[3];
        const shown = draw(level, vocabulary.questions.length, memory, now);
        const words = spellWords(level, shown, original, spelling.questions.length, memory, now);
        vocabulary.questions = shown.map(word => ({
            type: 'choice',
            prompt: word.en,
            answer: word.fi,
            options: choices(word, level),
            hint: `${word.en} = ${word.fi}.`,
            skill: `Vocabulary: ${word.topic}`
        }));
        spelling.questions = words.map(word => ({
            type: 'spell',
            prompt: word.fi,
            answer: word.en,
            hint: `Sana on ${word.en}. Saat katsoa uudelleen.`,
            skill: 'Spelling'
        }));
    }
    // ----- 4. Parent dashboard and export: read-only progress snapshot -----
    // Beginner note: Convert internal learning states into parent-friendly dashboard records.
    function progress(sessions = readSessions(), now = Date.now()) {
        const memory = buildMemory(sessions);
        const words = new Map();
        for (const word of [...BANK, ...ANCHORS]) {
            const id = key(word), prior = words.get(id);
            if (!prior || word.level < prior.level)
                words.set(id, { ...word });
        }
        // Include older reported pairs even if the current bank has changed.
        for (const [id, entry] of memory)
            if (!words.has(id))
                words.set(id, { ...entry.word, level: null });
        function describe(state) {
            return {
                ...state,
                status: status(state),
                reviewDue: due(state, now),
                nextReview: state.due === null ? null : new Date(state.due).toISOString()
            };
        }
        return [...words.values()].map(word => ({
            ...word,
            recognition: describe(stateFor(memory, word, 'recognition')),
            spelling: describe(stateFor(memory, word, 'spelling'))
        }));
    }
    function catalogue() {
        return BANK.map(word => ({ ...word }));
    }
    // Revision draws from all unlocked groups, prioritising weak and due words.
    function revision(level, recognitionCount, spellingCount) {
        const memory = buildMemory(), now = Date.now(), pool = BANK.filter(w => w.level <= level);
        const chosen = [];
        for (let i = 0; i < Math.ceil(recognitionCount / 2); i++)
            if (!pick(pool, chosen, memory, 'recognition', now, s => s.needsPractice))
                break;
        if (chosen.length < recognitionCount)
            pick(pool, chosen, memory, 'recognition', now, s => !s.seen);
        if (chosen.length < recognitionCount)
            pick(pool, chosen, memory, 'recognition', now, s => due(s, now));
        fill(pool, chosen, recognitionCount, memory, 'recognition', now);
        const spell = spellWords(level, chosen, [], spellingCount, memory, now);
        return { recognition: shuffle(chosen).map(w => ({
                type: 'choice',
                prompt: w.en,
                answer: w.fi,
                options: choices(w, level),
                hint: `${w.en} = ${w.fi}.`,
                skill: `Vocabulary: ${w.topic}`
            })),
            spelling: spell.map(w => ({
                type: 'spell',
                prompt: w.fi,
                answer: w.en,
                hint: `Sana on ${w.en}. Saat katsoa uudelleen.`,
                skill: 'Spelling'
            })) };
    }
    return { legacy, prepare, catalogue, progress, revision };
})();
