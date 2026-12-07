/* Layered pixel art drawn on a small canvas. All coordinates are whole pixels.
 * Each garment uses the same four palette roles: shadow, cloth, highlight, trim.
 * Hair, skin, pet eyes and fur have their own colours, so dyes do not affect them. */
'use strict';
window.QuestWorkshopArt = (() => {
    const C = window.QuestCatalog, W = window.QuestWorkshop;
    const natural = { cat: ['#34313c', '#565260', '#a09ba2'], lizard: ['#42654a', '#7f9d64', '#c0d29a'], dragon: ['#466a68', '#7ba39b', '#c1d5bc'], fox: ['#95583b', '#c58a56', '#f0d7b4'], owl: ['#685442', '#a48b6d', '#e4d6b6'], frog: ['#436745', '#81a767', '#c2d99c'], rabbit: ['#9d9688', '#d3c9b8', '#eee4d0'], bat: ['#4e425c', '#82738f', '#bfb0c2'], mushroom: ['#925e57', '#c58b80', '#f0d9b8'] };
    const suffix = id => id.split('-').slice(1).join('-');
    function draw(canvas, look, { petOnly = false } = {}) {
        const g = canvas.getContext('2d');
        canvas.width = 96;
        canvas.height = 80;
        g.imageSmoothingEnabled = false;
        const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
        const poly = (points, c) => { g.fillStyle = c; g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
        const star = (x, y, c) => { rect(x + 1, y, 2, 4, c); rect(x, y + 1, 4, 2, c); };
        const colors = k => C.byId[W.palette(look, k)].colors;
        function witch() {
            const h = C.byId[look.haircolor].colors, a = colors('hat'), r = colors('robe'), b = colors('broom'), shoe = colors('shoes');
            // Broom behind the character: handle, bristles and design-specific trim.
            const broom = suffix(look.broom);
            rect(58, 19, 3, 44, '#4e3b32');
            rect(59, 19, 1, 44, b[2]);
            poly([[56, 59], [63, 59], [68, 72], [51, 72]], b[0]);
            rect(54, 63, 11, 7, b[1]);
            rect(55, 60, 9, 2, b[3]);
            if (broom === 'willow') {
                rect(52, 68, 16, 2, b[2]);
                rect(61, 23, 2, 17, b[1]);
            }
            if (broom === 'crystal') {
                poly([[59, 11], [64, 17], [59, 24], [54, 17]], b[2]);
                rect(58, 14, 2, 5, b[3]);
            }
            if (broom === 'flower') {
                star(57, 15, '#e1b5b4');
                star(61, 19, '#d7c58c');
            }
            if (broom === 'moon') {
                rect(56, 13, 7, 9, b[3]);
                rect(59, 12, 5, 7, '#253b34');
            }
            if (broom === 'star')
                star(57, 14, b[3]);
            if (broom === 'leaf') {
                poly([[60, 12], [66, 15], [61, 22], [57, 21]], '#92aa73');
            }
            if (broom === 'ribbon') {
                rect(54, 57, 14, 3, b[3]);
                rect(53, 54, 4, 7, b[2]);
                rect(64, 54, 4, 7, b[2]);
            }
            // Hair behind shoulders, then shoes and clothing.
            const hair = suffix(look.hair);
            rect(23, 29, 25, 26, h[0]);
            rect(25, 31, 21, 21, h[1]);
            if (['long', 'wave', 'braids', 'side'].includes(hair)) {
                rect(21, 40, 7, 23, h[0]);
                rect(23, 41, 3, 19, h[2]);
                rect(44, 40, 7, 22, h[0]);
                rect(45, 42, 3, 17, h[1]);
            }
            if (['pony', 'twins', 'bun', 'curly'].includes(hair)) {
                rect(46, 27, 9, 14, h[0]);
                rect(48, 29, 5, 9, h[1]);
                if (hair === 'twins' || hair === 'curly') {
                    rect(16, 30, 9, 15, h[0]);
                    rect(18, 33, 5, 9, h[2]);
                }
                if (hair === 'bun') {
                    rect(30, 18, 12, 9, h[1]);
                }
            }
            if (hair === 'short') {
                rect(23, 46, 25, 8, '#253b34');
            }
            if (hair === 'braids' || hair === 'side') {
                for (let i = 0; i < 4; i++) {
                    rect(22 + i % 2, 48 + i * 4, 5, 3, h[2]);
                    if (hair === 'braids')
                        rect(46 - i % 2, 48 + i * 4, 5, 3, h[2]);
                }
            }
            rect(27, 65, 8, 7, shoe[0]);
            rect(39, 65, 8, 7, shoe[0]);
            rect(25, 70, 10, 3, shoe[1]);
            rect(39, 70, 10, 3, shoe[1]);
            if (suffix(look.shoes) === 'boots') {
                rect(27, 60, 8, 8, shoe[1]);
                rect(39, 60, 8, 8, shoe[1]);
            }
            if (suffix(look.shoes) === 'ribbon') {
                star(27, 69, shoe[3]);
                star(41, 69, shoe[3]);
            }
            if (suffix(look.shoes) === 'slippers') {
                rect(25, 70, 10, 2, shoe[3]);
                rect(39, 70, 10, 2, shoe[3]);
            }
            const robe = suffix(look.robe);
            poly([[27, 47], [46, 47], [51, 53], [51, 59], [47, 59], [52, 68], [21, 68], [25, 59], [21, 59], [21, 53]], r[0]);
            poly([[30, 48], [43, 48], [44, 58], [48, 66], [25, 66], [29, 58]], r[1]);
            rect(27, 59, 19, 2, r[3]);
            rect(33, 58, 5, 4, r[2]);
            rect(24, 66, 25, 2, r[2]);
            rect(21, 57, 5, 5, '#dfad8f');
            rect(47, 57, 5, 5, '#dfad8f');
            if (['cloak', 'traveller', 'royal'].includes(robe)) {
                poly([[26, 47], [47, 47], [53, 67], [45, 69], [44, 52], [29, 52], [28, 69], [20, 67]], r[0]);
                rect(25, 48, 23, 3, r[3]);
                star(35, 51, r[2]);
            }
            if (robe === 'layered') {
                rect(26, 61, 21, 2, r[2]);
                rect(23, 64, 27, 2, r[3]);
            }
            if (robe === 'herbalist' || robe === 'apron') {
                rect(29, 53, 14, 13, r[2]);
                rect(32, 59, 9, 4, r[3]);
                if (robe === 'herbalist') {
                    star(34, 59, '#597b52');
                }
            }
            if (robe === 'celestial' || robe === 'flower') {
                for (const [x, y] of [[30, 54], [41, 61], [27, 64]])
                    star(x, y, robe === 'flower' ? '#dca8b1' : r[3]);
            }
            if (robe === 'winter') {
                rect(25, 47, 24, 4, r[3]);
                rect(24, 65, 25, 3, r[3]);
                rect(21, 56, 5, 3, r[3]);
                rect(47, 56, 5, 3, r[3]);
            }
            if (robe === 'royal') {
                rect(25, 51, 3, 15, r[3]);
                rect(46, 51, 3, 15, r[3]);
            }
            if (robe === 'ribbon') {
                rect(29, 51, 14, 4, r[3]);
                rect(34, 55, 4, 8, r[2]);
            }
            if (robe === 'knight') {
                rect(26, 51, 21, 8, r[2]);
                rect(29, 52, 15, 5, r[0]);
                star(35, 52, r[3]);
            }
            // Face and bangs sit in front of hair, under the hat.
            rect(25, 31, 23, 14, '#e6b99b');
            rect(28, 45, 17, 5, '#e6b99b');
            rect(23, 35, 3, 6, '#d69d85');
            rect(48, 35, 3, 6, '#d69d85');
            rect(30, 37, 4, 6, '#34303a');
            rect(40, 37, 4, 6, '#34303a');
            rect(30, 37, 2, 2, '#fff0d6');
            rect(40, 37, 2, 2, '#fff0d6');
            rect(26, 43, 5, 2, '#d98d83');
            rect(44, 43, 4, 2, '#d98d83');
            rect(35, 46, 3, 1, '#975f58');
            rect(25, 29, 23, 5, h[1]);
            rect(25, 33, 4, 4, h[0]);
            rect(34, 32, 5, 4, h[1]);
            rect(44, 32, 4, 4, h[0]);
            if (hair === 'wave' || hair === 'curly') {
                rect(27, 31, 4, 4, h[2]);
                rect(38, 32, 4, 4, h[2]);
            }
            const hat = suffix(look.hat);
            if (hat === 'hood') {
                poly([[23, 34], [23, 21], [29, 16], [44, 16], [51, 22], [51, 34], [46, 34], [46, 26], [28, 26], [28, 34]], a[0]);
                rect(28, 20, 18, 5, a[1]);
                rect(23, 31, 5, 3, a[2]);
                rect(46, 31, 5, 3, a[2]);
            }
            else if (hat === 'crown') {
                poly([[23, 28], [23, 17], [28, 22], [34, 15], [39, 22], [46, 16], [50, 28]], a[3]);
                rect(23, 27, 27, 5, a[1]);
                rect(35, 23, 5, 5, a[2]);
            }
            else if (hat === 'beret') {
                rect(22, 21, 29, 10, a[0]);
                rect(25, 18, 23, 11, a[1]);
                rect(31, 16, 9, 4, a[2]);
                rect(24, 29, 24, 3, a[3]);
            }
            else if (hat === 'mushroom') {
                poly([[16, 27], [20, 20], [27, 15], [43, 15], [51, 20], [56, 27], [56, 31], [16, 31]], a[1]);
                rect(20, 29, 32, 4, a[0]);
                rect(26, 20, 5, 4, a[3]);
                rect(42, 19, 5, 5, a[3]);
                rect(34, 24, 4, 4, a[2]);
            }
            else if (hat === 'winter') {
                poly([[23, 30], [25, 18], [31, 12], [42, 12], [49, 22], [51, 30]], a[1]);
                rect(21, 27, 32, 6, a[3]);
                rect(34, 8, 8, 7, a[2]);
            }
            else {
                const wide = hat === 'wide';
                poly([[wide ? 11 : 16, 29], [25, 26], [29, 18], [34, 11], [37, 4], [45, 4], [42, 10], [45, 18], [49, 26], [wide ? 61 : 55, 29], [wide ? 61 : 55, 34], [wide ? 11 : 16, 34]], a[0]);
                poly([[35, 12], [39, 8], [39, 19], [45, 26], [28, 26]], a[1]);
                rect(25, 25, 24, 4, a[3]);
                rect(wide ? 12 : 17, 31, wide ? 48 : 37, 2, a[1]);
                rect(35, 24, 6, 6, a[2]);
                if (hat === 'celestial' || hat === 'moon') {
                    star(33, 15, a[3]);
                    star(41, 21, a[2]);
                    if (hat === 'moon') {
                        rect(36, 9, 7, 8, a[3]);
                        rect(39, 8, 5, 5, a[0]);
                    }
                }
                if (hat === 'flower') {
                    star(24, 25, '#e1b5b4');
                    star(29, 23, '#d9b57e');
                    star(43, 25, '#d7a4b2');
                }
                if (hat === 'leaf') {
                    poly([[22, 24], [16, 17], [26, 18], [30, 25]], '#8faa77');
                }
                if (hat === 'ribbon') {
                    rect(25, 23, 9, 6, a[2]);
                    rect(41, 23, 9, 6, a[2]);
                    rect(35, 24, 5, 5, a[3]);
                }
            }
        }
        function familiar() {
            const p = W.pet(look), species = suffix(look.pet), f = C.byId[p.fur].colors || natural[species], eye = C.byId[p.eyes].colors?.[0] || '#e2b85f', a = colors('accessory');
            g.save();
            g.translate(petOnly ? 22 : 64, petOnly ? 29 : 48);
            if (petOnly)
                g.scale(1.7, 1.7);
            // Every species shares accessory anchor points, not a single silhouette.
            const tail = suffix(p.tail);
            if (tail === 'curled') {
                rect(22, 12, 7, 4, f[0]);
                rect(27, 5, 4, 10, f[1]);
                rect(22, 3, 7, 4, f[2]);
            }
            else if (tail === 'fluffy') {
                rect(22, 8, 8, 13, f[0]);
                rect(24, 5, 7, 11, f[1]);
                rect(27, 7, 4, 5, f[2]);
            }
            else if (tail === 'striped' || tail === 'star' || tail === 'ribbon' || ['cat', 'lizard', 'dragon', 'fox', 'bat'].includes(species)) {
                rect(22, 16, 9, 4, f[0]);
                rect(27, 11, 4, 8, f[1]);
                if (tail === 'striped') {
                    rect(24, 16, 2, 4, f[2]);
                    rect(27, 12, 4, 2, f[2]);
                }
                if (tail === 'star')
                    star(27, 8, a[3]);
                if (tail === 'ribbon') {
                    rect(23, 13, 8, 3, a[2]);
                    rect(24, 11, 3, 7, a[3]);
                }
            }
            rect(6, 13, 18, 10, f[0]);
            rect(8, 15, 14, 6, f[1]);
            rect(7, 21, 6, 3, f[0]);
            rect(18, 21, 6, 3, f[0]);
            if (species === 'cat' || species === 'fox') {
                poly([[3, 11], [3, 1], [9, 5], [19, 5], [25, 1], [25, 15], [22, 19], [7, 19]], f[0]);
                rect(6, 6, 17, 11, f[1]);
                rect(5, 3, 4, 4, f[2]);
                rect(20, 3, 4, 4, f[2]);
                if (species === 'fox') {
                    rect(9, 13, 12, 5, f[2]);
                    rect(13, 15, 4, 2, '#403434');
                }
            }
            else if (species === 'rabbit') {
                rect(6, -6, 6, 14, f[0]);
                rect(17, -6, 6, 14, f[0]);
                rect(8, -4, 2, 9, '#d7a6a6');
                rect(19, -4, 2, 9, '#d7a6a6');
                rect(4, 5, 23, 13, f[0]);
                rect(6, 7, 19, 10, f[1]);
            }
            else if (species === 'frog') {
                rect(2, 7, 26, 12, f[0]);
                rect(4, 9, 22, 10, f[1]);
                rect(5, 2, 7, 8, f[1]);
                rect(18, 2, 7, 8, f[1]);
                rect(8, 14, 14, 5, f[2]);
            }
            else if (species === 'owl') {
                rect(4, 4, 23, 17, f[0]);
                rect(6, 6, 19, 13, f[1]);
                rect(7, 7, 8, 9, f[2]);
                rect(17, 7, 8, 9, f[2]);
                rect(13, 14, 5, 4, '#c49b58');
                rect(2, 12, 5, 9, f[0]);
                rect(24, 12, 5, 9, f[0]);
            }
            else if (species === 'bat') {
                poly([[4, 9], [-6, 3], [-4, 17], [5, 18]], f[0]);
                poly([[24, 9], [34, 3], [32, 17], [23, 18]], f[0]);
                rect(5, 2, 5, 8, f[0]);
                rect(21, 2, 5, 8, f[0]);
                rect(5, 7, 21, 13, f[1]);
            }
            else if (species === 'mushroom') {
                rect(10, 9, 12, 13, f[2]);
                poly([[0, 10], [3, 4], [8, 0], [22, 0], [27, 4], [30, 10], [30, 12], [0, 12]], f[1]);
                rect(6, 4, 5, 4, f[2]);
                rect(20, 3, 4, 5, f[2]);
                rect(13, 10, 5, 2, f[0]);
            }
            else {
                rect(3, 5, 23, 14, f[0]);
                rect(5, 7, 19, 10, f[1]);
                rect(2, 12, 7, 5, f[2]);
                if (species === 'dragon') {
                    rect(6, 1, 4, 7, f[2]);
                    rect(21, 1, 4, 7, f[2]);
                    poly([[22, 15], [29, 6], [32, 14], [25, 19]], f[2]);
                }
                else {
                    rect(8, 19, 3, 5, f[2]);
                    rect(19, 19, 3, 5, f[2]);
                }
            }
            const ey = species === 'mushroom' ? 14 : 10;
            rect(9, ey, 4, 5, '#272b30');
            rect(19, ey, 4, 5, '#272b30');
            rect(10, ey + 1, 2, 3, eye);
            rect(20, ey + 1, 2, 3, eye);
            rect(10, ey, 1, 1, '#fff3db');
            rect(20, ey, 1, 1, '#fff3db');
            const face = suffix(p.face);
            if (face !== 'none') {
                const rim = a[3];
                for (const x of (face === 'monocle' ? [18] : [7, 17])) {
                    rect(x, ey - 1, 8, 1, rim);
                    rect(x, ey + 5, 8, 1, rim);
                    rect(x, ey, 1, 5, rim);
                    rect(x + 7, ey, 1, 5, rim);
                    if (face === 'heart') {
                        rect(x + 2, ey - 2, 2, 2, rim);
                        rect(x + 5, ey - 2, 2, 2, rim);
                    }
                    if (face === 'round') {
                        rect(x + 1, ey - 2, 6, 1, rim);
                    }
                }
                if (face !== 'monocle')
                    rect(15, ey + 1, 2, 1, rim);
            }
            const neck = suffix(p.neck);
            if (neck !== 'none') {
                rect(8, 18, 15, 3, a[1]);
                if (neck === 'scarf' || neck === 'bandana')
                    rect(18, 20, 5, 5, a[2]);
                if (neck === 'bell' || neck === 'pendant')
                    rect(13, 20, 4, 4, a[3]);
                if (neck === 'collar')
                    rect(12, 18, 4, 3, a[3]);
            }
            const head = suffix(p.head);
            if (head === 'bow' || head === 'ribbon') {
                rect(7, 0, 6, 5, a[2]);
                rect(16, 0, 6, 5, a[2]);
                rect(13, 1, 3, 3, a[3]);
                if (head === 'ribbon')
                    rect(17, 5, 3, 5, a[1]);
            }
            if (head === 'crown') {
                for (let x = 6; x < 25; x += 6)
                    star(x, 1, '#e1b5b4');
            }
            if (head === 'witch') {
                poly([[6, 4], [12, 2], [16, -6], [21, 2], [27, 4], [27, 6], [6, 6]], a[0]);
                rect(12, 2, 10, 2, a[3]);
            }
            if (head === 'star')
                star(14, -2, a[3]);
            if (head === 'beret') {
                rect(7, 0, 17, 4, a[1]);
                rect(9, -2, 13, 3, a[2]);
            }
            g.restore();
        }
        if (!petOnly) {
            rect(15, 73, 53, 2, '#182a23');
            witch();
        }
        familiar();
    }
    return { draw };
})();
