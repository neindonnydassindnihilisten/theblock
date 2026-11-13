/* Gezeichnete Autos aus mehreren Winkeln: vorn schräg, vorn, hinten schräg, hinten, oben schräg (Fehler in der Ego-Sicht finden) */
const {chromium}=require('playwright');(async()=>{
const ks=(process.argv[2]||'kritz,sport,van,taxi,truck,moped,cop,crew').split(',');
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,L=W.L,T=__TB.T;
 let best=null;for(let y=150;y<260&&!best;y++)for(let x=100;x<300;x++){let ok=true;for(let dy=-4;dy<=4&&ok;dy++)for(let k=-6;k<8&&ok;k++)if(L.get(x+k,y+dy)!==T.ROAD&&L.get(x+k,y+dy)!==T.SIDEWALK)ok=false;if(ok){best={x,y};break}}
 if(!best)best={x:200,y:200};window.__pos=best;G.clock=13;FP.toggle();
 document.querySelectorAll('#hud,.hud,#hDist,#hMini').forEach(e=>e.style.visibility='hidden')});
await p.waitForTimeout(1500);
/* Kamera rund um das Auto: Winkel relativ zur Fahrtrichtung (0 = von vorn) */
const views=[['1vorn',0,3.4],['2vorn-schraeg',.7,3.0],['3seite',Math.PI/2,4],['4hinten-schraeg',2.4,3.0],['5hinten',Math.PI,3.4],['6oben',.9,2.2]];
for(const k of ks){
 await p.evaluate(k=>{const W=__TB.World,b=window.__pos;W.cars.length=0;W.peds.length=W.peds.filter(q=>q.isPlayer).length;const c=__TB.makeCar(k,b.x+.5,b.y+.5,0);c.parked=true;c.keep=true;c.ai=null;c.color=c.color;W.cars.push(c);window.__c=c;c.x0=c.x;c.y0=c.y},k);
 for(const[n,a,r]of views){
  await p.evaluate(([a,r,n6])=>{__TB.Game.paused=true;const c=window.__c,P=__TB.Game.player;c.x=c.x0;c.y=c.y0;c.a=0;c.vx=c.vy=c.av=0;const fx=Math.cos(c.a),fy=Math.sin(c.a);
   const dx=Math.cos(c.a+a),dy=Math.sin(c.a+a);r=r*c.d.len*.42;P.x=c.x+dx*r;P.y=c.y+dy*r;FP.yaw=Math.atan2(c.y-P.y,c.x-P.x);FP.pitch=n6?-.5:-.12;
   const W=__TB.World;W.cars.length=0;W.cars.push(c);W.peds.length=W.peds.filter(q=>q.isPlayer).length;const u=document.getElementById('fpui');if(u)u.style.visibility='hidden'},[a,r,n==='6oben']);
  await p.waitForTimeout(500);if(n==='1vorn')console.log(k,await p.evaluate(()=>{const P=__TB.Game.player,c=window.__c,q=FP.proj(c.x,.3,c.y);return [P.x,P.y,c.x,c.y,c.d.len,__TB.World.cars.indexOf(c),q?q[2]:-1].map(v=>+v.toFixed?.(2)||v)}));await p.screenshot({path:`test/winkel-${k}-${n}.png`})}}
console.log(errs.length?errs:'no errors');await b.close()})();
