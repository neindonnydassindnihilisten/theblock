const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(700);
await p.screenshot({path:'test/l0-title.png'});
await p.click('#bPlay');await p.waitForTimeout(200);await p.keyboard.press('Enter');await p.waitForTimeout(2500);
await p.screenshot({path:'test/l1-foot.png'});
// Klau-Moment
await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World;const f=G.player;const c=W.cars.filter(k=>k.ai==='traffic'&&k.driver&&k.driver.team===-1).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];c.vx=c.vy=0;f.x=c.x;f.y=c.y+.9;c.pass.length;window.__c=c});
await p.waitForTimeout(200);await p.screenshot({path:'test/l2-before.png'});
await p.keyboard.press('e');await p.waitForTimeout(520);await p.screenshot({path:'test/l3-jack.png'});
await p.waitForTimeout(300);
await p.keyboard.down('w');await p.waitForTimeout(2300);await p.keyboard.down('Shift');await p.waitForTimeout(500);await p.keyboard.down('d');await p.keyboard.down('Space');await p.waitForTimeout(450);
await p.screenshot({path:'test/l4-drift.png'});
await p.keyboard.up('Space');await p.keyboard.up('d');await p.keyboard.up('Shift');await p.keyboard.up('w');
// Gang-Treffpunkt ansehen
await p.evaluate(()=>{const T=__TB,G=T.Game;if(G.car)G.exitCar();const h=G.hangouts.find(k=>k.b.owner===0);G.player.x=h.x-3;G.player.y=h.y+.5;G.respect[0]=-60;T.Render.snap();window.__h=h});
await p.waitForTimeout(1600);await p.screenshot({path:'test/l5-gang.png'});
console.log(await p.evaluate(()=>{const h=__h,G=__TB.Game;return{active:h.active,mem:h.mem.length,hp:G.player.hp,says:__TB.World.says.length,turbo:G.turbo}}));
console.log(errs.join('\n')||'no errors');await b.close()})()
