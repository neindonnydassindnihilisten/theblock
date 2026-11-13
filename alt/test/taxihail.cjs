/* Taxi winken an vielen Stellen: kommt es schnell, ohne wegzufahren? Hält ein freies Taxi, das vorbeifährt? */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{__TB.Game.money=5000;__TB.Hud.dirty=true});
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const N=+(process.argv[2]||10),res=[];
for(let k=0;k<N;k++){
 const pos=await p.evaluate(k=>{const {T,DIRS,isRoadT}=__figs,G=__TB.Game,L=__TB.World.L,P=G.player,list=Viertel.list();const v=list[k%list.length];
  for(let t=0;t<600;t++){const x=Math.floor(v.cx+(Math.random()-.5)*40),y=Math.floor(v.cy+(Math.random()-.5)*40);if(L.get(x,y)!==T.WALK)continue;if(!DIRS.some(([a,b])=>isRoadT(L.get(x+a,y+b))))continue;P.x=x+.5;P.y=y+.5;return v.name}return null},k);
 if(!pos)continue;await step(240);
 const free=await p.evaluate(()=>{const P=__TB.Game.player;return __TB.World.cars.filter(c=>c.type==='taxi'&&!c.dead&&c.ai==='traffic'&&!c.pass.length&&Math.hypot(c.x-P.x,c.y-P.y)<40).length});
 await p.evaluate(()=>__figs.Taxi.hail());
 const r0=await p.evaluate(()=>{const R=__figs.Taxi.ride,P=__TB.Game.player;return R&&{d:Math.round(Math.hypot(R.c.x-P.x,R.c.y-P.y)),spawned:!!R.spawned}});
 let t=0,ph='pick',maxUp=0,last=r0?r0.d:0,minD=1e9;
 for(;t<90&&ph==='pick';t++){await step(60);const s=await p.evaluate(()=>{const R=__figs.Taxi.ride,P=__TB.Game.player;return R?{ph:R.ph,d:Math.hypot(R.c.x-P.x,R.c.y-P.y)}:{ph:'none',d:0}});ph=s.ph;minD=Math.min(minD,s.d);if(s.d-minD>maxUp)maxUp=s.d-minD}
 const fin=await p.evaluate(()=>{const R=__figs.Taxi.ride,P=__TB.Game.player;return R?Math.round(Math.hypot(R.c.x-P.x,R.c.y-P.y)*10)/10:null});
 res.push({wo:pos,frei:free,start:r0&&r0.d,neu:r0&&r0.spawned,ph,s:t,entfernt:Math.round(maxUp),endAbst:fin});console.log(JSON.stringify(res[res.length-1]));
 await p.evaluate(()=>{const T=__figs.Taxi;if(T.ride){T.release(T.ride.c);T.ride=null}});}

/* B: freies Taxi fährt vorbei -> es soll halten */
let passOk=0,passN=0;
for(let k=0;k<6;k++){
 const r=await p.evaluate(k=>{const {T,DIRS,isRoadT}=__figs,G=__TB.Game,L=__TB.World.L,P=G.player,W=__TB.World;const v=Viertel.list()[(k*3+1)%Viertel.list().length];
  for(let t=0;t<800;t++){const x=Math.floor(v.cx+(Math.random()-.5)*40),y=Math.floor(v.cy+(Math.random()-.5)*40);if(L.get(x,y)!==T.WALK)continue;if(!DIRS.some(([a,b])=>isRoadT(L.get(x+a,y+b))))continue;P.x=x+.5;P.y=y+.5;
   /* Taxi 14 Felder vor dem Spieler auf der Spur, Richtung Spieler */
   const n=[...W.lanes.map.values()].filter(n=>{const d=Math.hypot(n.p.x-P.x,n.p.y-P.y);if(d<10||d>16)return false;const[a,b]=DIRS[n.d];return (P.x-n.p.x)*a+(P.y-n.p.y)*b>8})[0];if(!n)continue;
   for(const c of W.cars)if(c.type==='taxi'&&c.ai==='traffic'&&!c.pass.length)c.pass.push({fake:1,fig:{skin:'#000'}});
   const c=__figs.spawnCar('taxi',0,0,0);c.x=n.p.x;c.y=n.p.y;c.a=Math.atan2(DIRS[n.d][1],DIRS[n.d][0]);c.node=n;c.path=[];c.ai='traffic';
   const dr0=W.peds.find(q=>q.car&&q.car.driver===q&&q.car.type!=='taxi'&&q.team===-1);if(dr0){dr0.car.driver=null;dr0.car=c;c.driver=dr0}return {id:c.id,d:Math.round(Math.hypot(c.x-P.x,c.y-P.y)),v:v.name}}return null},k);
 if(!r)continue;
 await p.evaluate(id=>{const W=__TB.World,c=W.cars.find(q=>q.id===id);const P=__TB.Game.player;const ped=W.peds.find(q=>!q.isPlayer&&!q.car&&!q.dead&&q.team===-1)||null;
  /* Fahrer aus dem Verkehr leihen */
  const dr=W.peds.find(q=>q.car&&q.car.driver===q&&q.car.type!=='taxi'&&q.team===-1);if(dr&&c&&!c.driver){const o=dr.car;o.driver=null;dr.car=c;c.driver=dr}},r.id);
 await p.evaluate(()=>__figs.Taxi.hail());
 await p.evaluate(()=>{for(const c of __TB.World.cars)c.pass=c.pass.filter(q=>!q.fake)});
 const who=await p.evaluate(id=>{const R=__figs.Taxi.ride,X=__figs.Taxi,W=__TB.World,P=__TB.Game.player;const c=W.cars.find(q=>q.id===id);if(!R)return 'keins';if(R.c.id===id)return 'vorbeifahrendes';if(!c)return 'anderes (meins weg)';const D=X.route(P.x,P.y,4.4);return 'anderes(neu '+R.spawned+', meins '+Math.round(X.cost(c,D))+' fahrer '+!!c.driver+', anderes '+Math.round(X.cost(R.c,D))+' luft '+Math.round(Math.hypot(R.c.x-P.x,R.c.y-P.y))+')'},r.id);
 let ph='pick',t=0;for(;t<40&&ph==='pick';t++){await step(30);ph=await p.evaluate(()=>__figs.Taxi.ride?__figs.Taxi.ride.ph:'none')}
 passN++;if(who==='vorbeifahrendes'&&ph==='wait'){passOk++;if(passOk===1){await p.waitForTimeout(300);await p.screenshot({path:'test/taxi-haelt.png'})}}console.log('vorbei',r.v,r.d,who,ph,(t/2)+' s');
 await p.evaluate(()=>{const T=__figs.Taxi;if(T.ride){T.release(T.ride.c);T.ride=null}})}
console.log('vorbeifahrendes Taxi hält:',passOk,'/',passN);
/* C: Spieler geht dem Taxi entgegen und über die Straße */
let walkOk=0;
for(let k=0;k<5;k++){await p.evaluate(()=>{});await step(120);await p.evaluate(()=>__figs.Taxi.hail());let ph='pick',t=0,maxUp=0,minD=1e9;
 for(;t<120&&ph==='pick';t++){await p.evaluate(()=>{const R=__figs.Taxi.ride,P=__TB.Game.player;if(!R)return;const c=R.c,d=Math.hypot(c.x-P.x,c.y-P.y);if(d<16&&d>2){P.x+=(c.x-P.x)/d*.35;P.y+=(c.y-P.y)/d*.35}});await step(30);
  const s=await p.evaluate(()=>{const R=__figs.Taxi.ride,P=__TB.Game.player;return R?{ph:R.ph,d:Math.hypot(R.c.x-P.x,R.c.y-P.y)}:{ph:'none',d:0}});ph=s.ph;minD=Math.min(minD,s.d);maxUp=Math.max(maxUp,s.d-minD)}
 console.log('entgegen',ph,(t/2)+' s','entfernt',Math.round(maxUp));if(ph==='wait'&&maxUp<12)walkOk++;
 await p.evaluate(()=>{const T=__figs.Taxi;if(T.ride){T.release(T.ride.c);T.ride=null}})}
console.log('entgegengehen klappt:',walkOk,'/ 5');
const ok=res.filter(r=>r.ph==='wait');console.log('angekommen',ok.length,'/',res.length,'Schnitt',ok.length?Math.round(ok.reduce((a,r)=>a+r.s,0)/ok.length):'-','s, weggefahren >15:',res.filter(r=>r.entfernt>15).length);
console.log(errs.length?errs:'no errors');await b.close()})();
