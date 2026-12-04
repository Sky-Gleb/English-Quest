/* English Quest 5.2 — cumulative English/Finnish vocabulary.
 * Add a [English, Finnish] pair to the appropriate level to expand the pool.
 * Words from higher levels are never included in an earlier vocabulary draw.
 * No internet requests, no student data, and no new storage keys.
 */
'use strict';
window.QuestVocabulary = (() => {
    const GROUPS = [
        { level: 1, topic: "Food", words: [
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
        ] },
        { level: 2, topic: "Family and everyday objects", words: [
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
        ] },
        { level: 3, topic: "School and weekdays", words: [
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
        ] },
        { level: 4, topic: "Body parts", words: [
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
        ] },
        { level: 5, topic: "Food and meals", words: [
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
        ] },
        { level: 6, topic: "School supplies and belongings", words: [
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
        ] },
        { level: 7, topic: "Animals and abilities", words: [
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
        ] },
        { level: 8, topic: "Time and daily activities", words: [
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
        ] },
        { level: 9, topic: "Nature", words: [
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
        ] },
        { level: 10, topic: "Forest animals", words: [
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
        ] },
        { level: 11, topic: "Outdoor adventure", words: [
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
        ] },
        { level: 12, topic: "Rooms and household objects", words: [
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
        ] },
        { level: 13, topic: "Furniture and home", words: [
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
        ] },
        { level: 14, topic: "Technology", words: [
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
        ] },
        { level: 15, topic: "Transport and space", words: [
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
        ] },
        { level: 16, topic: "Places and directions", words: [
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
        ] },
        { level: 17, topic: "Family and feelings", words: [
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
        ] },
        { level: 18, topic: "Food and kitchen", words: [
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
        ] },
        { level: 19, topic: "Games and activities", words: [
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
        ] },
        { level: 20, topic: "Everyday revision and descriptions", words: [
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
        ] },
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
            if (result.length >= count) break;
            if (usedEnglish.has(word.en.toLowerCase()) || usedFinnish.has(word.fi)) continue;
            result.push(word);
            usedEnglish.add(word.en.toLowerCase());
            usedFinnish.add(word.fi);
        }
        return result;
    }

    function draw(level, count) {
        const current = BANK.filter(word => word.level === level);
        const earlier = BANK.filter(word => word.level < level);
        // Three current-theme words and two review words in a five-word mission.
        // At level one there is no earlier material, so all six are current.
        const newCount = earlier.length ? Math.ceil(count * 0.6) : count;
        const fresh = take(current, newCount);
        const review = take(earlier, count - fresh.length, fresh);
        const result = [...fresh, ...review];
        if (result.length < count) result.push(...take(current, count - result.length, result));
        return shuffle(result);
    }

    function choices(word, level) {
        // Prefer distractors from the same theme. Never use future-level words.
        const same = BANK.filter(item => item.topic === word.topic && item.level <= level);
        const eligible = BANK.filter(item => item.level <= level);
        const wrong = take(same, 2, [word]);
        if (wrong.length < 2) wrong.push(...take(eligible, 2 - wrong.length, [word, ...wrong]));
        return shuffle([word.fi, ...wrong.map(item => item.fi)]);
    }

    function spellWords(level, shown, original, count) {
        // The existing alphabet keyboard supports single lowercase A–Z words.
        // Capitalized weekdays and multiword phrases stay in recognition tasks.
        const spellable = word => /^[a-z]{1,24}$/.test(word.en);
        const anchors = take(original.filter(spellable), Math.min(2, count));
        const practice = take(shown.filter(spellable), count - anchors.length, anchors);
        const result = [...anchors, ...practice];
        if (result.length < count) result.push(...take(BANK.filter(word => word.level <= level && spellable(word)), count - result.length, result));
        return shuffle(result);
    }

    // Each draw happens at Start/Restart, never while a question is on screen.
    // The tracker therefore records the actual prompt and answer for that play.
    function legacy(vocab, words, original) {
        const shown = draw(1, vocab.length);
        const spelling = spellWords(1, shown, original, words.length);
        vocab.splice(0, vocab.length, ...shown.map(word => [word.en, word.fi, choices(word, 1)]));
        words.splice(0, words.length, ...spelling.map(word => [word.en, word.fi]));
    }

    function prepare(lesson, original) {
        const level = Number(lesson.id.slice(-2));
        const vocabulary = lesson.missions[0];
        const spelling = lesson.missions[3];
        const shown = draw(level, vocabulary.questions.length);
        const words = spellWords(level, shown, original, spelling.questions.length);
        vocabulary.questions = shown.map(word => ({
            type: 'choice', prompt: word.en, answer: word.fi,
            options: choices(word, level), hint: `${word.en} = ${word.fi}.`,
            skill: `Vocabulary: ${word.topic}`
        }));
        spelling.questions = words.map(word => ({
            type: 'spell', prompt: word.fi, answer: word.en,
            hint: `Sana on ${word.en}. Saat katsoa uudelleen.`, skill: 'Spelling'
        }));
    }

    // Read-only copies for tests and future vocabulary review screens.
    function catalogue() { return BANK.map(word => ({ ...word })); }
    return { legacy, prepare, catalogue };
})();
