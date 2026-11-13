/* Pfandflasche werfen: Flugbahn, Drehung, Scherben, Treffer */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(500);
const r0=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;G.inv.flasche=5;G.wp='flasche';__TB.Render.z*=1.6;
 const v=W.peds.find(q=>!q.dead&&!q.car&&!q.isPlayer);v.x=P.x+4.5;v.y=P.y+.1;v.vx=v.vy=0;v.state='idle';v.keep=true;window.__v=v;return{hp:v.hp}});
// Ziel mit der Maus: rechts vom Spieler, dann werfen (Leertaste)
const tgt=await p.evaluate(()=>{const R=__TB.Render,v=window.__v,d=R.dpr||1;return{x:(v.x-R.view.cx)*R.view.zoom/d+R.W/2/d,y:(v.y-R.view.cy)*R.view.zoom/d+R.H/2/d}});
await p.mouse.move(tgt.x,tgt.y);await p.waitForTimeout(100);
await p.mouse.down();await p.waitForTimeout(60);await p.mouse.up();
await p.waitForTimeout(150);await p.screenshot({path:'test/b1-flug.png'});
await p.waitForTimeout(400);await p.screenshot({path:'test/b2-scherben.png'});
const r1=await p.evaluate(()=>({hp:window.__v.hp,dead:window.__v.dead,inv:__TB.Game.inv.flasche,thrown:__TB.World.thrown.length}));
// Wurf ins Leere: zerschellt am Boden
await p.mouse.move(tgt.x-200,tgt.y+150);await p.mouse.down();await p.waitForTimeout(60);await p.mouse.up();await p.waitForTimeout(900);
const r2=await p.evaluate(()=>({inv:__TB.Game.inv.flasche,thrown:__TB.World.thrown.length}));
console.log(r0,r1,r2);console.log(errs.length?errs:'no errors');await b.close()})()
