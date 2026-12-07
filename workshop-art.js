/* English Quest 8.1 — consistent, layered pixel art.
 * The reference character is traced into transparent layers in workshop-sprites.js.
 * Coordinates are native pixels. Clothing changes never replace the face.
 * The drawing functions have no access to rewards or learning records. */
'use strict';
window.QuestWorkshopArt = (() => {
    const C = window.QuestCatalog, W = window.QuestWorkshop, S = window.QuestSpriteData;
    const ink = '#29232d';
    const natural = {cat:['#bd987d','#e4c4a0','#fff0d3'],lizard:['#42654a','#7f9d64','#c0d29a'],dragon:['#466a68','#7ba39b','#c1d5bc'],fox:['#95583b','#c58a56','#f0d7b4'],owl:['#685442','#a48b6d','#e4d6b6'],frog:['#436745','#81a767','#c2d99c'],rabbit:['#9d9688','#d3c9b8','#eee4d0'],bat:['#4e425c','#82738f','#bfb0c2'],mushroom:['#925e57','#c58b80','#f0d9b8']};
    const suffix = id => id.split('-').slice(1).join('-');
    function drawScene(canvas, look, {petOnly = false, item = null} = {}) {
        canvas.width = 92; canvas.height = 116;
        const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
        const rect = (x,y,w,h,c) => {g.fillStyle=c; g.fillRect(x,y,w,h);};
        const shape = (points,c,outline=ink) => {
            g.fillStyle=c; g.beginPath(); points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
            if(outline){g.strokeStyle=outline;g.lineWidth=1;g.stroke();}
        };
        const dot = (x,y,c) => {rect(x-1,y,3,1,c);rect(x,y-1,1,3,c);};
        const flower = (x,y,c,center='#e5c27a')=>{dot(x,y,c);rect(x,y,1,1,center);};
        const colors = k => C.byId[W.palette(look,k)].colors;
        // Use the source colour for the free outfit; all other dyes change only cloth.
        function layer(name,palette=null,filter=()=>true) {
            for(const [x,y,w,original,role] of S[name]) {
                if(filter(x,y)) rect(x,y,w,1,palette && role>=0 ? palette[Math.min(role,palette.length-1)] : original);
            }
        }
        function paletteFor(k){return W.palette(look,k)==='palette-purple'?null:colors(k);}
        function hair(back=true) {
            const type=suffix(look.hair), h=C.byId[look.haircolor].colors, dye=look.haircolor==='haircolor-brown'?null:h;
            const short=['classic','short','bun','pony','twins'].includes(type);
            if(back){
                // The same hairline and face stay aligned across all styles.
                if(type==='bun') {shape([[38,26],[40,20],[46,18],[52,20],[55,25],[52,30],[41,31]],h[0]);shape([[41,23],[46,21],[51,23],[52,27],[42,27]],h[1],null);}
                if(type==='pony'||type==='twins'){shape([[57,36],[64,39],[68,47],[66,57],[61,64],[56,60],[59,51],[54,44]],h[1]);rect(62,45,2,9,h[2]);if(type==='twins')shape([[30,38],[23,40],[19,49],[21,61],[27,64],[30,57],[26,47]],h[1]);}
                if(type==='long'||type==='wave'||type==='curly'){shape([[26,42],[34,42],[35,54],[32,69],[35,78],[27,81],[20,75],[23,62],[20,51]],h[0]);shape([[25,46],[30,45],[29,60],[26,71],[29,76],[25,77],[23,72]],h[1],null);shape([[55,41],[61,44],[63,57],[60,68],[64,77],[57,81],[51,75],[54,59]],h[1]);rect(58,54,2,12,h[2]);}
                layer('hair',dye,(x,y)=>!short||y<63);
                if(type==='wave'){for(const [x,y] of [[24,60],[23,68],[26,75],[58,59],[59,67],[57,74]]){rect(x,y,3,2,h[2]);rect(x-1,y+2,2,2,h[1]);}}
                if(type==='short') {shape([[23,44],[27,47],[30,57],[26,60],[23,57]],h[1]);}
            } else {
                // Keep the original bangs in all outfits. Tint only brown hair pixels,
                // never the skin or eyes, on the extracted face layer.
                for(const [x,y,w,original] of S.face){
                    let col=original; if(dye && y<45){const r=parseInt(original.slice(1,3),16),gg=parseInt(original.slice(3,5),16),b=parseInt(original.slice(5,7),16);if(r<190&&r>gg*1.12&&r>b*1.15)col=h[r<90?0:r<145?1:2];}rect(x,y,w,1,col);
                }
                if(type==='braids'||type==='side'){if(type==='side'){shape([[25,50],[30,51],[30,61],[24,70],[20,68],[24,59]],h[1]);rect(23,66,4,2,'#d7bc91');}for(let i=0;i<5;i++){const y=58+i*4;shape([[56,y],[60,y-1],[62,y+2],[58,y+5],[55,y+3]],h[i%2?1:0]);rect(58,y+1,2,2,h[2]);}rect(57,78,3,2,'#d7bc91');}
                if(type==='curly'){for(const [x,y] of [[22,54],[20,61],[23,68],[60,51],[62,58],[60,66]]){shape([[x-2,y-2],[x+2,y-2],[x+4,y],[x+3,y+4],[x-1,y+5],[x-3,y+2]],h[1]);rect(x-1,y-1,2,2,h[2]);}}
            }
        }
        function boots(){const p=colors('shoes');layer('boots',paletteFor('shoes'));const t=suffix(look.shoes);if(t==='boots'){rect(38,93,6,6,p[1]);rect(49,93,6,6,p[1]);rect(38,94,6,1,p[3]);rect(49,94,6,1,p[3]);}if(t==='ribbon'){flower(41,99,p[3]);flower(52,99,p[3]);}if(t==='slippers'){rect(38,100,7,2,p[2]);rect(48,100,8,2,p[2]);}}
        function robe(){const p=colors('robe'),t=suffix(look.robe);layer('robe',paletteFor('robe'));
            // Extra details follow the same proportions and four-colour dye roles.
            if(['cloak','traveller','royal'].includes(t)) {shape([[37,61],[54,61],[59,70],[61,87],[56,91],[54,73],[38,73],[34,91],[28,88],[31,71]],p[0]);shape([[36,63],[53,63],[56,68],[46,71],[36,68]],p[1]);rect(35,65,21,1,p[3]);dot(46,68,p[3]);}
            if(t==='layered'){shape([[34,78],[55,78],[58,84],[31,84]],p[2]);shape([[32,86],[57,86],[60,91],[29,91]],p[1]);rect(33,90,25,1,p[3]);}
            if(t==='herbalist'||t==='apron'){shape([[40,73],[51,73],[54,89],[36,89]],p[2]);rect(40,81,10,5,p[1]);if(t==='herbalist'){flower(44,82,'#a4bc83');flower(48,85,'#d6bd81');}}
            if(t==='celestial'||t==='flower'){for(const [x,y] of [[36,75],[51,80],[41,86],[54,88]])flower(x,y,t==='flower'?'#dca8b1':p[3]);}
            if(t==='winter'){rect(34,63,20,3,p[3]);rect(29,88,30,3,p[3]);rect(32,77,5,3,p[3]);rect(56,73,4,3,p[3]);}
            if(t==='traveller'){rect(30,75,5,8,p[2]);rect(31,76,3,2,p[3]);rect(56,73,3,9,p[2]);}
            if(t==='royal'){rect(35,70,2,17,p[3]);rect(53,70,2,17,p[3]);dot(45,76,p[2]);}
            if(t==='ribbon'){shape([[39,69],[44,72],[49,69],[49,76],[44,74],[39,76]],p[2]);rect(44,72,2,3,p[3]);}
            if(t==='knight'){shape([[37,69],[53,69],[53,79],[45,83],[37,79]],p[2]);shape([[40,71],[50,71],[50,77],[45,80],[40,77]],p[0]);dot(45,75,p[3]);}
        }
        function hat(){const p=colors('hat'),t=suffix(look.hat);
            if(['classic','wide','celestial','flower','leaf','ribbon','moon'].includes(t)){
                if(t==='wide'){g.save();g.translate(-5,0);g.scale(1.13,1);}
                layer('hat',paletteFor('hat'));
                if(t==='wide')g.restore();
                if(t!=='flower'){// A small band and buckle replace the floral ornament.
                    const cloth=paletteFor('hat')?p[0]:'#624771';
                    shape([[18,34],[24,28],[30,25],[35,27],[38,30],[29,34],[24,36]],cloth,null);
                    shape([[24,32],[31,27],[38,26],[38,28],[30,30],[25,34]],p[3],null);
                }
                if(t==='celestial'||t==='moon'){dot(35,18,p[3]);dot(43,23,p[2]);if(t==='moon'){shape([[42,14],[45,13],[43,17],[46,20],[42,20],[39,17]],p[3],null);}}
                if(t==='leaf'){shape([[23,30],[19,24],[25,24],[30,29]],'#79936d');shape([[29,29],[32,23],[36,24],[33,29]],'#acbc8d');}
                if(t==='ribbon'){shape([[21,29],[28,31],[34,27],[35,34],[29,33],[23,37]],p[2]);rect(28,30,3,3,p[3]);}
            }else if(t==='hood'){shape([[24,47],[23,34],[26,25],[34,20],[48,19],[58,25],[63,35],[62,48],[58,48],[56,36],[52,30],[35,30],[29,38],[28,47]],p[0]);shape([[27,33],[33,25],[46,22],[55,27],[58,32],[50,28],[34,29]],p[1]);rect(25,41,3,6,p[2]);rect(58,41,3,6,p[2]);}
            else if(t==='crown'){shape([[25,33],[24,23],[31,28],[36,19],[43,27],[51,19],[57,28],[62,23],[60,34]],p[3]);rect(27,32,31,3,p[0]);dot(43,29,p[2]);}
            else if(t==='beret'){shape([[22,31],[24,24],[34,20],[47,20],[57,24],[60,31],[53,35],[25,35]],p[0]);shape([[25,28],[34,22],[46,22],[55,26],[54,30],[28,31]],p[1]);rect(40,18,3,3,p[2]);rect(27,32,27,2,p[3]);}
            else if(t==='mushroom'){shape([[16,32],[20,25],[29,18],[44,16],[57,21],[66,30],[65,35],[17,35]],p[0]);shape([[20,30],[28,21],[43,18],[56,23],[62,30]],p[1]);for(const [x,y] of [[30,24],[45,21],[55,27]])flower(x,y,p[3],p[3]);rect(20,33,42,2,p[2]);}
            else {shape([[24,32],[28,22],[35,16],[46,16],[55,22],[59,32]],p[0]);shape([[30,25],[36,19],[45,19],[51,24],[53,29],[29,29]],p[1]);rect(24,30,35,5,p[3]);flower(40,14,p[2],p[3]);}
        }
        function broom(){const t=suffix(look.broom),p=colors('broom');layer('broom',paletteFor('broom'));
            if(t==='willow'){shape([[74,43],[77,43],[69,69],[66,70]],p[1]);rect(69,64,2,3,p[3]);}
            if(t==='crystal'){shape([[77,33],[82,40],[77,48],[72,40]],p[2]);shape([[77,35],[79,40],[77,44],[75,40]],p[3],null);}
            if(t==='moon'){shape([[76,36],[81,36],[77,40],[79,44],[83,42],[82,47],[76,48],[72,44],[72,40]],p[3]);}
            if(t==='star')dot(77,40,p[3]);if(t==='flower'){flower(77,40,'#dfb5b4');flower(73,45,'#d7c58c');}if(t==='leaf'){shape([[75,45],[76,35],[84,34],[83,41]],'#79936d');rect(77,39,2,4,'#c7d5a5');}
            if(t==='ribbon'){shape([[64,80],[69,82],[74,79],[75,85],[69,84],[64,87]],p[2]);rect(69,81,2,3,p[3]);}
        }
        function witch(){hair();boots();robe();hair(false);hat();broom();}
        function familiar(){
            const pet=W.pet(look), species=suffix(look.pet), f=C.byId[pet.fur].colors||natural[species], eye=C.byId[pet.eyes].colors?.[0]||'#5e4036', a=colors('accessory');
            g.save();g.translate(petOnly?14:2,petOnly?22:72);g.scale(petOnly?1.8:1,petOnly?1.8:1);
            const tail=suffix(pet.tail), head=suffix(pet.head), face=suffix(pet.face), neck=suffix(pet.neck);
            // Each familiar has a distinct silhouette, using the same dark outline,
            // shaded pixels and expressive little face as the reference cat.
            if(tail!=='natural'){shape([[22,24],[27,25],[31,20],[31,14],[35,13],[37,17],[35,25],[29,30],[22,29]],f[0]);rect(32,18,2,5,f[1]);if(tail==='fluffy'){shape([[30,12],[35,10],[39,15],[38,22],[33,26]],f[1]);rect(35,15,2,5,f[2]);}if(tail==='curled'){shape([[29,16],[29,12],[34,10],[38,13],[38,17],[35,20],[32,18]],f[1]);}if(tail==='striped'){rect(32,17,5,2,f[2]);rect(29,24,5,2,f[2]);}if(tail==='star')dot(35,13,a[3]);if(tail==='ribbon'){shape([[30,18],[34,20],[38,17],[39,23],[34,22],[30,25]],a[2]);}}
            if(species==='cat'){
                g.save();g.translate(0,-82);layer('cat',pet.fur==='fur-natural'?null:f,(x,y)=>tail==='natural'||x>3);g.restore();
                if(pet.eyes!=='eyes-natural'){rect(8,12,2,3,eye);rect(17,12,2,3,eye);}
            } else {
                // Body, feet and tail behind the head.
                if(['fox','lizard','dragon'].includes(species)&&tail==='natural'){shape([[21,24],[28,24],[32,18],[34,12],[38,15],[37,23],[31,30],[23,30]],f[0]);shape([[28,25],[33,19],[36,15],[35,23],[30,28]],f[1]);}
                shape([[8,18],[23,18],[28,23],[28,30],[24,34],[8,34],[4,30],[4,24]],f[0]);shape([[9,20],[23,20],[25,25],[24,31],[8,31],[7,25]],f[1]);shape([[12,24],[20,24],[23,30],[10,30]],f[2],null);rect(7,32,7,3,f[0]);rect(20,32,7,3,f[0]);rect(9,32,3,1,f[2]);rect(22,32,3,1,f[2]);
                if(species==='fox'){shape([[3,15],[3,2],[9,4],[15,9],[22,9],[28,4],[32,2],[31,17],[27,24],[8,24]],f[0]);shape([[5,5],[12,10],[6,12]],f[2],null);shape([[30,5],[24,10],[30,12]],f[2],null);shape([[6,13],[12,10],[23,10],[29,13],[28,19],[24,23],[9,23],[6,19]],f[1]);shape([[7,18],[13,17],[17,21],[21,17],[27,18],[24,24],[10,24]],f[2],null);}
                else if(species==='rabbit'){for(const x of [8,21]){shape([[x,13],[x-2,2],[x+1,-2],[x+5,0],[x+6,13]],f[0]);rect(x+1,1,2,10,'#d3a29b');}shape([[5,13],[9,8],[24,8],[29,13],[30,19],[26,24],[8,24],[4,19]],f[1]);rect(11,21,12,3,f[2]);}
                else if(species==='owl'){shape([[5,12],[5,4],[11,8],[22,8],[29,4],[29,20],[24,25],[9,25],[4,20]],f[1]);shape([[7,12],[11,10],[16,13],[21,10],[26,12],[26,21],[21,24],[11,24],[7,21]],f[2]);shape([[15,18],[20,18],[17,23]],'#c5a16a');shape([[3,20],[8,23],[10,29],[5,31],[2,26]],f[0]);shape([[26,23],[31,20],[32,26],[29,31],[24,29]],f[0]);}
                else if(species==='frog'){shape([[4,13],[4,7],[8,3],[13,4],[16,10],[19,10],[22,4],[27,3],[31,7],[31,13],[34,17],[30,23],[6,23],[1,17]],f[1]);rect(5,19,24,3,f[2]);rect(8,5,3,3,f[2]);rect(24,5,3,3,f[2]);}
                else if(species==='bat'){shape([[8,14],[0,6],[-4,7],[-2,18],[2,21],[5,18],[10,22]],f[0]);shape([[25,14],[34,6],[38,7],[36,18],[32,21],[29,18],[24,22]],f[0]);shape([[5,13],[7,3],[13,10],[21,10],[27,3],[29,13],[29,20],[24,25],[9,25],[5,20]],f[1]);rect(9,8,2,5,'#c9a1aa');rect(25,8,2,5,'#c9a1aa');}
                else if(species==='mushroom'){shape([[8,17],[26,17],[26,27],[23,33],[10,33],[7,28]],f[2]);shape([[0,17],[3,9],[9,4],[24,4],[30,9],[34,17],[30,20],[4,20]],f[0]);shape([[4,15],[10,7],[23,7],[29,12],[31,17],[4,17]],f[1]);for(const [x,y] of [[10,10],[23,10],[17,15]])flower(x,y,f[2],f[2]);}
                else {shape([[3,15],[5,10],[12,8],[24,8],[30,13],[31,20],[27,25],[6,25],[2,21]],f[1]);rect(5,20,22,3,f[2]);if(species==='dragon'){shape([[7,10],[7,3],[13,7],[13,11]],f[2]);shape([[22,10],[26,3],[29,6],[28,13]],f[2]);shape([[25,26],[32,15],[36,24],[30,30]],f[0]);shape([[28,25],[32,19],[33,25]],f[2],null);}else {for(const [x,y] of [[7,12],[16,10],[25,13]])rect(x,y,2,1,f[2]);}}
                const ey=species==='mushroom'?24:species==='frog'?9:15;
                for(const x of [10,23]){rect(x,ey,4,6,ink);rect(x+1,ey+2,2,3,eye);rect(x,ey,2,2,'#fff0d3');}rect(8,ey+6,4,1,'#d89b91');rect(25,ey+6,4,1,'#d89b91');rect(16,ey+6,3,1,ink);rect(17,ey+7,1,1,ink);
            }
            // Shared accessory anchors, with species-aware height adjustments.
            const e=species==='cat'?12:species==='frog'?9:species==='mushroom'?24:15, left=species==='cat'?6:8, right=species==='cat'?15:21;
            if(face!=='none'){g.strokeStyle=a[3];g.lineWidth=1;for(const x of face==='monocle'?[right]:[left,right]){if(face==='round'||face==='monocle'){g.beginPath();g.ellipse(x+3,e+2,4,4,0,0,Math.PI*2);g.stroke();}else{g.strokeRect(x-1,e-1,8,7);if(face==='heart'){rect(x,e-2,2,2,a[3]);rect(x+4,e-2,2,2,a[3]);}}}if(face!=='monocle')rect(left+7,e+1,right-left-6,1,a[3]);}
            const top=species==='cat'?3:species==='rabbit'?8:4;
            if(head==='bow'||head==='ribbon'){shape([[5,top],[11,top+2],[17,top-1],[18,top+6],[12,top+4],[6,top+7]],a[2]);rect(11,top+2,3,3,a[3]);if(head==='ribbon')rect(15,top+6,2,5,a[1]);}
            if(head==='crown'){for(let x=6;x<26;x+=5)flower(x,top,'#e1b5b4');}
            if(head==='witch'){shape([[3,top+4],[11,top+1],[16,top-8],[22,top+1],[30,top+4],[30,top+7],[3,top+7]],a[0]);rect(11,top+1,11,2,a[3]);}
            if(head==='star')dot(16,top,a[3]);if(head==='beret'){shape([[5,top+3],[9,top-1],[22,top-1],[28,top+3],[25,top+6],[7,top+6]],a[1]);rect(15,top-3,3,2,a[2]);}
            if(neck!=='none'){const y=species==='cat'?20:25;rect(8,y,17,3,a[1]);if(neck==='scarf'||neck==='bandana')shape([[19,y+1],[25,y+1],[26,y+7],[21,y+6]],a[2]);if(neck==='bell'||neck==='pendant')flower(16,y+4,a[3]);if(neck==='collar')rect(15,y,4,3,a[3]);}
            g.restore();
        }
        // Item previews show the actual equipped design, isolated on a neutral stage.
        if(petOnly){familiar();return;}
        if(item && ['hat','robe','hair','broom','shoes','haircolor'].includes(item.category)){
            g.save();
            if(item.category==='hat'){g.translate(-12,10);g.scale(1.2,1.2);hat();}
            else if(item.category==='robe'){g.translate(-12,-47);robe();}
            else if(item.category==='broom'){g.translate(-31,-8);broom();}
            else if(item.category==='shoes'){g.translate(-27,-80);boots();}
            else {g.translate(-5,-10);hair();hair(false);}
            g.restore();return;
        }
        witch();familiar();
    }
    // Shop icons are cropped to their own visible pixels, rather than showing a
    // tiny garment surrounded by the entire character's transparent canvas.
    function draw(canvas,look,options={}) {
        if(!options.item){drawScene(canvas,look,options);return;}
        const source=document.createElement('canvas'); drawScene(source,look,options);
        const g=source.getContext('2d'), data=g.getImageData(0,0,source.width,source.height).data;
        let left=source.width,top=source.height,right=-1,bottom=-1;
        for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++){
            if(data[(y*source.width+x)*4+3]>100){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
        }
        canvas.width=80;canvas.height=72;
        if(right<left)return;
        const w=right-left+1,h=bottom-top+1,scale=Math.min(68/w,60/h);
        const out=canvas.getContext('2d');out.imageSmoothingEnabled=false;
        const dw=Math.round(w*scale),dh=Math.round(h*scale);
        out.drawImage(source,left,top,w,h,Math.round((80-dw)/2),Math.round((72-dh)/2),dw,dh);
    }
    return {draw};
})();
