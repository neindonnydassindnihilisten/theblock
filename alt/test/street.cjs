/* Straße: Ware, Rausch, Drehen, Rauch, Verstecke, Immobilien, Überfall, Ticken */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(500);
const S=()=>p.evaluate(()=>window.__S=__figs.Street);await S();
const info=await p.evaluate(()=>{const St=__figs.Street,G=__TB.Game;return{secrets:St.secrets.length,estates:St.estates.length,types:St.estates.map(e=>e.type).join(','),pfand:G.picksL.filter(k=>k.p==='flasche').length}});console.log('Welt',info);
// Ware kaufen beim Hehler und konsumieren
await p.evaluate(()=>{const G=__TB.Game;G.money=99999;G.ware={snief:2,mj:3,schnee:1};G.dreh=2;__TB.Hud.dirty=true});await p.waitForTimeout(300);
await p.keyboard.press('KeyI');await p.waitForTimeout(300);await p.click('.stoffitem[data-k="snief"]');await p.waitForTimeout(2200);
const b1=await p.evaluate(()=>({buffs:__TB.Game.buffs.map(b=>b.name+':'+Math.round(b.t)),spd:__figs.Street.mul('spd'),fx:document.getElementById('cv').style.filter}));console.log('Rausch',b1);
await p.screenshot({path:'test/st1-ware.png'});
// Drehen
await p.keyboard.down('KeyK');await p.waitForTimeout(120);await p.keyboard.up('KeyK');await p.waitForTimeout(400);
await p.click('.shoprow[data-m="mj"]');await p.waitForTimeout(500);
await p.screenshot({path:'test/st2-dreh1.png'});
const box=await (await p.$('#rollC')).boundingBox();const X=f=>box.x+box.width*f,Y=f=>box.y+box.height*f;
await p.mouse.move(X(.35),Y(.38));await p.mouse.down();for(let i=0;i<=60;i++)await p.mouse.move(X(.35+.33*(i%20)/20),Y(.36+.08*Math.floor(i/20)/3),{steps:2});await p.mouse.up();await p.waitForTimeout(300);
await p.screenshot({path:'test/st3-dreh2.png'});
for(let i=0;i<10;i++){await p.keyboard.press(i%2?'KeyD':'KeyA');await p.waitForTimeout(300)}
await p.waitForTimeout(300);await p.screenshot({path:'test/st4-dreh3.png'});
await p.waitForTimeout(900);await p.keyboard.press('Space');await p.waitForTimeout(500);await p.screenshot({path:'test/st5-fertig.png'});await p.waitForTimeout(1800);
const r1=await p.evaluate(()=>({rolled:__TB.Game.rolled,dreh:__TB.Game.dreh,ware:__TB.Game.ware,modal:__TB.UI.modalOpen}));console.log('gedreht',JSON.stringify(r1));
// Rauch: Leute vor den Spieler stellen, K halten, loslassen
await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;P.a=0;let n=0;for(const q of W.peds){if(q.isPlayer||q.dead||q.car||n>2)continue;q.x=P.x+1.6+n*.7;q.y=P.y+(n-1)*.3;q.vx=q.vy=0;q.hp=100;n++}window.__vic=W.peds.filter(q=>!q.isPlayer&&Math.abs(q.y-P.y)<1&&q.x>P.x&&q.x<P.x+4)});
const hm=await p.evaluate(()=>{const R=__TB.Render,P=__TB.Game.player,d=R.dpr||1;return{x:(P.x+3-R.view.cx)*R.view.zoom/d+R.W/2/d,y:(P.y-R.view.cy)*R.view.zoom/d+R.H/2/d}});await p.mouse.move(hm.x,hm.y);
await p.keyboard.down('KeyK');await p.waitForTimeout(1700);await p.screenshot({path:'test/st6-ziehen.png'});await p.keyboard.up('KeyK');await p.waitForTimeout(250);await p.screenshot({path:'test/st7-rauch.png'});
const r2=await p.evaluate(()=>({clouds:__figs.Street.clouds.length,hp:(window.__vic||[]).map(q=>Math.round(q.hp)),rolled:__TB.Game.rolled.length&&__TB.Game.rolled[0].drags,buffs:__TB.Game.buffs.map(b=>b.name)}));console.log('Rauch',r2);
// Immobilie kaufen, Versteck mit Tipp
const r3=await p.evaluate(()=>{const G=__TB.Game,St=__figs.Street,P=G.player;const e=St.estates.find(e=>e.type==='labor')||St.estates[0];P.x=e.x+.3;P.y=e.y+.2;return e.type});await p.waitForTimeout(400);
await p.screenshot({path:'test/st8-immo.png'});await p.keyboard.press('e');await p.waitForTimeout(400);await p.screenshot({path:'test/st9-immo-dlg.png'});await p.click('.slip .btn.pri, .modal .btn.pri');await p.waitForTimeout(300);
const own=await p.evaluate(()=>__figs.Street.estates.filter(e=>e.own).length);
await p.evaluate(()=>{const G=__TB.Game;G.inv.flasche=3;const St=__figs.Street;St.tip({});const s=St.secrets.find(s=>s.hint);G.player.x=s.x;G.player.y=s.y+.5;window.__sec=s});await p.waitForTimeout(300);await p.screenshot({path:'test/st10-versteck.png'});
await p.evaluate(()=>{const G=__TB.Game;G.player.x=window.__sec.x;G.player.y=window.__sec.y});await p.keyboard.press('e');await p.waitForTimeout(500);
const r4=await p.evaluate(()=>({found:__figs.Street.secrets.filter(s=>s.found).length}));
// Speichern und Laden
const r5=await p.evaluate(()=>{const G=__TB.Game,s=G.snapshotSave(),J=JSON.parse(JSON.stringify(s));const before=JSON.stringify(J.street);__figs.Street.init();G.applySave(J);const A=__figs.Street.save(),B=JSON.parse(before);return{same:JSON.stringify(A)===before,diff:Object.keys(A).filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k])).map(k=>k+":"+JSON.stringify(B[k]).slice(0,150)+" -> "+JSON.stringify(A[k]).slice(0,150))}});
console.log('Immo',r3,own,'Versteck',r4,'Speicher',r5);
console.log(errs.length?errs:'no errors');await b.close()})()
