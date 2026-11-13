/* Läuft der abgespeckte Kern? Startet, spielt 10 s, prüft auf Fehler. */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1200,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true}).catch(e=>errs.push('Style: '+e.message));
await p.click('#bPlay').catch(e=>errs.push('bPlay: '+e.message));await p.waitForTimeout(400);
await p.keyboard.press('Enter');await p.waitForTimeout(2500);
const st=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World;return{spieler:!!G.player,pos:G.player?[Math.round(G.player.x),Math.round(G.player.y)]:null,autos:W.cars.length,leute:W.peds.length,karte:W.L?W.L.w:0}}).catch(e=>({fehler:e.message}));
console.log('Start:',JSON.stringify(st));
for(const k of ['KeyW','KeyD','KeyS','KeyA']){await p.keyboard.down(k);await p.waitForTimeout(500);await p.keyboard.up(k)}
await p.keyboard.press('KeyO');await p.waitForTimeout(1500);   // Ego-Sicht
await p.keyboard.press('KeyO');await p.waitForTimeout(600);
const st2=await p.evaluate(()=>({pos:[Math.round(__TB.Game.player.x),Math.round(__TB.Game.player.y)]})).catch(e=>({fehler:e.message}));
console.log('nach Laufen + Ego:',JSON.stringify(st2));
await p.screenshot({path:'test/kern.png'});
console.log(errs.length?'FEHLER:\n'+[...new Set(errs)].slice(0,12).join('\n'):'keine Fehler');await b.close()})();
