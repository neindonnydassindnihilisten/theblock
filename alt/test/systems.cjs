const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(200);
// schnelles Simulieren: 1 s = 60 Schritte ohne Rendern
const sim=(sec)=>p.evaluate((sec)=>{const G=__TB.Game;for(let i=0;i<sec*60;i++){if(!G.paused)G.step(1/60)}return 1},sec);
const R={};
R.perf=await p.evaluate(()=>{const G=__TB.Game,t0=performance.now();for(let i=0;i<300;i++)G.step(1/60);const a=(performance.now()-t0)/300;const r=__TB.Render;const t1=performance.now();for(let i=0;i<30;i++)r.frame(1/60);return{stepMs:+a.toFixed(2),frameMs:+((performance.now()-t1)/30).toFixed(2),cars:__TB.World.cars.length,peds:__TB.World.peds.length}});
console.log('perf',R.perf);
// Alle Auftragsarten
const res=await p.evaluate(()=>{const T=__TB,G=T.Game,M=T.M,out={};const tpl=['kurier','klau','ziel','aufraeumen','bombe','konvoi','taxi','rennen','tags','schutz'];
 return {phones:G.phones.length,shops:G.shops.length,picks:G.picksL.length,blocks:T.World.blocks.list.filter(b=>b.claim).length,hefte:G.hefteAll}});
console.log(res);
await sim(30);
// Fahndung
await p.evaluate(()=>{__TB.Game.crime(200)});await sim(12);
console.log('wanted',await p.evaluate(()=>{const G=__TB.Game,W=__TB.World;return{w:G.wanted,heat:G.heat|0,copCars:W.cars.filter(c=>c.type==='cop').length,tanks:W.cars.filter(c=>c.type==='panzer').length,cops:W.peds.filter(q=>q.team===4&&!q.dead).length,hp:G.player.hp|0,dying:G.dying,lives:G.lives}}));
await p.evaluate(()=>{__TB.Game.lives=9});await sim(6);
console.log('wanted2',await p.evaluate(()=>{const G=__TB.Game;return{w:G.wanted,hp:G.player.hp|0,dying:G.dying,lives:G.lives,paused:G.paused}}));
await p.screenshot({path:'test/s6-police.png'});
await p.evaluate(()=>{const G=__TB.Game;G.heat=0;G.updWanted();G.player.hp=100;G.lives=9;G.shield=99});await sim(10);
// Block erobern: Niemandsland
const conq=await p.evaluate(()=>{const T=__TB,G=T.Game,b=T.World.blocks.list.find(x=>x.claim&&x.owner===-1);G.player.x=b.tag.x;G.player.y=b.tag.y;G.curBlock=null;G.stepBlocks(1/60);G.action();return{name:b.name,tagging:!!G.tagging,cur:G.curBlock&&G.curBlock.name}});
console.log(conq);await p.evaluate(()=>{const T=__TB,G=T.Game;T.Spray.stop();T.UI.closeModal();G.conquer(G.curBlock)});await sim(1);
console.log('owned',await p.evaluate(()=>__TB.Game.ownedBy(3).length));
// Revierkampf
const w=await p.evaluate(()=>{const T=__TB,G=T.Game,b=G.ownedBy(0)[0];G.player.x=b.tag.x;G.player.y=b.tag.y;G.player.hp=100;G.stepBlocks(1/60);G.startWar(b);return b.name});
await p.waitForTimeout(500);await sim(4);
await p.screenshot({path:'test/s7-war.png'});
for(let i=0;i<30;i++){const s=await p.evaluate(()=>{const G=__TB.Game;G.player.hp=100;if(!G.war)return{done:true};const n=G.war.foes.length;for(const q of G.war.foes.slice()){if(q.car&&q.car.dead===false){q.car.lastHitBy=G.player;}__TB.World.peds.includes(q)&&(q.car?(q.car.hp=0,q.car.burn=.01):(q.hp=1,q.dead||(q.hp=0,q.dead=true,q.state='dead')));}return{wave:G.war.wave,waves:G.war.waves,phase:G.war.phase,n}});if(s.done||s.phase==='tag'){console.log('war',s);break}await sim(2)}
await p.evaluate(()=>{const G=__TB.Game;if(G.war&&G.war.phase==='tag'){G.player.x=G.war.b.tag.x;G.player.y=G.war.b.tag.y;G.stepBlocks(1/60);__TB.Spray.stop();__TB.UI.closeModal();G.conquer(G.war.b)}});await sim(1);
console.log('nach krieg',await p.evaluate(()=>{const G=__TB.Game;return{owned:G.ownedBy(3).length,war:!!G.war,tag:!!G.tagging,money:G.money}}));
// Aufträge
const names=['kurier','klau','ziel','aufraeumen','bombe','konvoi','taxi','rennen','tags','schutz'];
for(const n of names){
 const r=await p.evaluate((n)=>{const T=__TB,G=T.Game,M=T.M;if(M.cur)M.clean();G.player.hp=100;const ph=G.phones[0];
  const m=window.__TPL[n](ph.g,1,ph);if(!m)return{n,no:true};m.g=ph.g;m.lvl=1;m.ph=ph;M.run(m);const steps=m.steps.length;return{n,steps,say:m.steps[0].say}},n);
 await sim(1);
 const st=await p.evaluate(()=>{const T=__TB,G=T.Game,M=T.M;const m=M.cur;if(!m)return{ended:true};return{i:m.i,tgt:!!M.target(),timer:m.timer}});
 console.log(r.n,r.steps,JSON.stringify(st));
 await p.evaluate(()=>{const M=__TB.M;if(M.cur)M.clean()});
}
console.log(errs.slice(0,8).join('\n')||'no errors');
await b.close();})()
