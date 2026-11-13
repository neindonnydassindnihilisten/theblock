/* Hochbahn: fahren die Züge, halten sie, kann man mitfahren? */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>({z:Bahn.zuege.map(z=>[Math.round(z.s),z.dir,z.st,z.at,+z.v.toFixed(1)]),gast:!!Bahn.gast,wartet:Bahn.wartet,P:[Math.round(__TB.Game.player.x),Math.round(__TB.Game.player.y)],hs:Bahn.hs.map(Math.round),len:Math.round(Bahn.len)}));
console.log(JSON.stringify(await st()));
/* zum Bahnhof Mitte, Zug 0 kurz davor setzen, E drücken */
await p.evaluate(()=>{const h=Bahn.B.bhf[2],P=__TB.Game.player,o=Bahn.frei(h);P.x=o[0];P.y=o[1];__TB.Render.baseZoom=24;__TB.Render.minZoom=20;__TB.Render.snap();const z=Bahn.zuege[0];z.s=Bahn.hs[2]-40;z.dir=1;z.off=1;z.st='fahrt';z.v=10;z.letzter=1});
await p.waitForTimeout(600);console.log('hinweis',await p.evaluate(()=>__TB.Game.prompt?__TB.Game.prompt():null).catch(()=>null));
await p.keyboard.press('KeyE');await p.waitForTimeout(400);console.log(JSON.stringify(await st()));await p.waitForTimeout(3200);await p.screenshot({path:'test/bahn-1-einfahrt.png'});
await p.waitForTimeout(9000);console.log(JSON.stringify(await st()));await p.waitForTimeout(16000);await p.screenshot({path:'test/bahn-2-fahrt.png'});console.log(JSON.stringify(await st()));
await p.keyboard.press('KeyE');await p.waitForTimeout(30000);console.log(JSON.stringify(await st()));await p.screenshot({path:'test/bahn-3-raus.png'});
console.log(errs.length?errs.slice(0,6):'no errors');await b.close()})();
