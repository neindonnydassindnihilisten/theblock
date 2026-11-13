const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
const t0=Date.now();await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForFunction(()=>window.__TB&&__TB.Game.running);console.log('boot ms',Date.now()-t0);
await p.waitForTimeout(400);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const sim=(sec)=>p.evaluate((sec)=>{const G=__TB.Game;for(let i=0;i<sec*60;i++){if(!G.paused)G.step(1/60)}return 1},sec);
console.log(await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World,t=performance.now();for(let i=0;i<120;i++)G.step(1/60);const a=(performance.now()-t)/120;const t1=performance.now();for(let i=0;i<30;i++)T.Render.frame(1/60);const f=performance.now();return{stepMs:+a.toFixed(2),frameMs:+((f-t1)/30).toFixed(2),cars:W.cars.length,peds:W.peds.length,blocks:W.blocks.list.filter(b=>b.claim).length,own:[0,1,2,-1].map(g=>G.ownedBy(g).length),shops:G.shops.length}}));
// Schwimmen
const sw=await p.evaluate(()=>{const T=__TB,G=T.Game,L=T.World.L;let w=null;for(let y=0;y<L.h&&!w;y+=3)for(let x=0;x<L.w;x+=3)if(L.get(x,y)===4&&L.get(x+2,y)===4&&L.get(x,y+2)===4&&L.get(x-2,y)===4){w={x:x+.5,y:y+.5};break}G.player.x=w.x;G.player.y=w.y;T.Render.snap();G.heat=0;for(let i=0;i<60*30;i++)G.step(1/60);return{hp:G.player.hp,swim:+G.swim.toFixed(1),dying:G.dying}});console.log('swim30',sw);
await p.waitForTimeout(200);await p.screenshot({path:'test/o1-swim.png'});
const sw2=await p.evaluate(()=>{const T=__TB,G=T.Game;for(let i=0;i<60*20;i++)G.step(1/60);return{hp:G.player.hp|0,swim:+G.swim.toFixed(1)}});console.log('swim50',sw2);
await p.evaluate(()=>{const G=__TB.Game;G.player.x=G.shops[0].x;G.player.y=G.shops[0].y+.8;G.player.hp=100;G.swim=0;__TB.Render.snap()});
// Drops
const dr=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World;let g=0,a=0;const n0=G.picksL.length;for(let i=0;i<30;i++){const q=W.peds.find(k=>0);}
 const mk=[];for(let i=0;i<20;i++){G.war=null;const m=T.__sp?0:0}
 return n0});
const dr2=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World;const n0=G.picksL.filter(k=>k.ttl!==undefined).length;const h=G.hangouts.find(k=>k.mem.length)||null;const fig=W.peds.filter(q=>q.team>=0&&q.team<3&&!q.dead);for(const q of fig.slice(0,6)){q.wp=q.wp==='faust'?'pistole':q.wp;q.hp=1;q.x=G.player.x+1;q.y=G.player.y+1}
 return{n:fig.length}});
console.log('gang',dr2);
const cop=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World;const before=G.picksL.filter(k=>k.ttl!==undefined).length;
 const ped=W.peds.find(q=>q.team>=0&&q.team<3&&!q.dead&&!q.car)||W.peds.find(q=>q.team===-1&&!q.car&&!q.dead);ped.team=0;ped.wp='mp';ped.x=G.player.x+.3;ped.y=G.player.y;const inv=G.inv.mp||0;G.player.hp=100;
 ped.hp=1;ped.state='guard';ped.keep=false;
 T.World.shots.push({x:ped.x-.3,y:ped.y,vx:10,vy:0,life:.2,dmg:30,owner:G.player,team:3,shooter:G.player,col:'#000',px:ped.x,py:ped.y,a:0});
 for(let i=0;i<20;i++)G.step(1/60);return{dead:ped.dead,drops:G.picksL.filter(k=>k.ttl!==undefined).length-before,inv:G.inv}});
console.log('drop',cop);
await p.waitForTimeout(150);
// Karte
await p.keyboard.press('m');await p.waitForTimeout(350);await p.screenshot({path:'test/o2-map.png'});
await p.evaluate(()=>{const M=document.querySelector('#mapPlus');M.click();M.click();M.click();M.click();M.click()});await p.waitForTimeout(120);await p.screenshot({path:'test/o3-mapzoom.png'});
await p.mouse.click(760,420);await p.waitForTimeout(100);console.log('way',await p.evaluate(()=>__TB.Game.way));
await p.keyboard.press('m');await p.waitForTimeout(200);console.log('closed',await p.evaluate(()=>({modal:__TB.UI.modalOpen,paused:__TB.Game.paused})));
await p.screenshot({path:'test/o4-radar.png'});
// Szenen: jede Art einmal im Bild
for(const k of ['beat','snatch','crash','deal']){
 const r=await p.evaluate((k)=>{const T=__TB,G=T.Game;G.player.hp=100;G.heat=0;G.updWanted();const S=window.__Sc;S.list.length=0;const s=window.__SC[k]();if(!s)return{k,none:true};S.list.push(s);G.player.x=s.x+2.4;G.player.y=s.y+2.2;T.Render.snap();for(let i=0;i<40;i++)G.step(1/60);return{k,n:S.list.length}},k);
 await p.waitForTimeout(450);await p.screenshot({path:`test/o5-${k}.png`});console.log(r);
}
await p.evaluate(()=>{window.__Sc.t=0});await sim(60);
console.log('szenen',await p.evaluate(()=>({n:window.__Sc.list.length,t:+window.__Sc.t.toFixed(1)})));
console.log(errs.slice(0,6).join('\n')||'no errors');await b.close()})()
