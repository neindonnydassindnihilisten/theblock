/* Gezeichnete Autos mit Mustern, Metall-Lack und Felgen aus der Tauschbörse, Draufsicht und Ego-Sicht */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const info=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player,L=W.L,T=__TB.T,makeCar=__TB.makeCar;
 /* lange gerade Straße suchen */
 let best=null;for(let y=150;y<260&&!best;y++)for(let x=100;x<300;x++){let ok=true;for(let k=0;k<26&&ok;k++)if(L.get(x+k,y)!==T.ROAD||L.get(x+k,y+1)!==T.ROAD||L.get(x+k,y-1)!==T.ROAD)ok=false;if(ok){best={x,y};break}}
 W.cars.length=0;W.peds.length=W.peds.filter(q=>q.isPlayer).length;const types=Object.keys(__TB.CARS||{});
 const ks=[['kritz','#c42bd6','streifen','#d4af37'],['sport','#ffb400','karo','#e6eaef'],['kuli','#3b53e8','flammen','#39ff14'],['limo','#d4af37','',''],['van','#2d3340','flammen','#d4af37'],['klammer','#c9ced6','streifen','#39ff14'],['crew','#7ad400','karo','#e6eaef']];
 let x=best.x+1;for(const[k,col,pat,rim]of ks){const c=makeCar(k,x,best.y+.5,0);c.color=col;c.pat=pat;c.rim=rim;c.parked=true;c.keep=true;c.ai=null;W.cars.push(c);x+=c.d.len+.5}
 P.x=best.x-3;P.y=best.y+.5;G.clock=13;window.__row={x0:best.x,x1:x,y:best.y};return {best,n:ks.length}});
console.log(info);
await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Render.zoomT=1.6});await p.waitForTimeout(600);await p.screenshot({path:'test/tuning-oben.png'});
await p.evaluate(()=>{FP.toggle();const P=__TB.Game.player,r=window.__row;P.x=r.x0+6;P.y=r.y+3.2;FP.yaw=-Math.PI/2-.35;FP.pitch=-.05});await p.waitForTimeout(1500);await p.screenshot({path:'test/tuning-ego1.png'});
await p.evaluate(()=>{const P=__TB.Game.player,r=window.__row;P.x=r.x0+18;P.y=r.y+3.2;FP.yaw=-Math.PI/2-.3});await p.waitForTimeout(1200);await p.screenshot({path:'test/tuning-ego2.png'});
await p.evaluate(()=>{const P=__TB.Game.player,r=window.__row;P.x=r.x0+30;P.y=r.y+3.2;FP.yaw=-Math.PI/2-.3});await p.waitForTimeout(1200);await p.screenshot({path:'test/tuning-ego3.png'});
await p.evaluate(()=>{const P=__TB.Game.player,r=window.__row;P.x=r.x0-2.5;P.y=r.y+1.6;FP.yaw=-.25});await p.waitForTimeout(1200);await p.screenshot({path:'test/tuning-ego4.png'});
for(const[n,dx]of[[1,2.2],[2,6.6],[3,11]]){await p.evaluate(dx=>{const P=__TB.Game.player,r=window.__row;P.x=r.x0+dx;P.y=r.y+2.6;FP.yaw=-Math.PI/2;FP.pitch=-.12},dx);await p.waitForTimeout(1200);await p.screenshot({path:'test/tuning-nah'+n+'.png'})}
console.log(errs.length?errs:'no errors');await b.close()})();
