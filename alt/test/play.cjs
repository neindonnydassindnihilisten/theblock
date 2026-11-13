const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(500);
await p.screenshot({path:'test/s2-intro.png'});
await p.keyboard.press('Enter');await p.waitForTimeout(400);
const st=()=>p.evaluate(()=>{const T=__TB,G=T.Game;return{cars:T.World.cars.length,peds:T.World.peds.length,x:G.player.x,y:G.player.y,car:G.car&&G.car.type,fps:window.__fps,t:G.t,paused:G.paused,sp:G.car?Math.hypot(G.car.vx,G.car.vy):0,modal:T.UI.modalOpen}});
console.log(await st());
await p.waitForTimeout(1500);
await p.screenshot({path:'test/s3-foot.png'});
// In Auto setzen
await p.evaluate(()=>{const T=__TB,G=T.Game;let best=null,bd=1e9;for(const c of T.World.cars){const d=Math.hypot(c.x-G.player.x,c.y-G.player.y);if(d<bd){bd=d;best=c}}G.player.x=best.x;G.player.y=best.y+.5;});
await p.keyboard.press('e');await p.waitForTimeout(300);
console.log(await st());
await p.keyboard.down('w');await p.waitForTimeout(2500);
console.log(await st());
await p.screenshot({path:'test/s4-drive.png'});
await p.keyboard.down('d');await p.keyboard.down('Space');await p.waitForTimeout(700);await p.keyboard.up('Space');await p.keyboard.up('d');await p.waitForTimeout(800);
await p.screenshot({path:'test/s5-drift.png'});
await p.keyboard.up('w');
console.log(await st());
console.log(errs.slice(0,8).join('\n')||'no errors');
await b.close();})()
