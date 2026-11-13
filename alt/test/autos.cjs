/* Gezeichnete Autos: alle Arten in einer Reihe, Draufsicht und Ego-Sicht (Profil-Modell) */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const info=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player,L=W.L,T=__TB.T,makeCar=__TB.makeCar;
 /* lange gerade Straße suchen */
 /* Kiez ist 192x192 - ueber die ganze Karte suchen, laengste gerade Fahrbahn nehmen */
 let best=null,bl=0;for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-30;x++){let k=0;while(k<40&&L.get(x+k,y)===T.ROAD&&L.get(x+k,y+1)===T.ROAD&&L.get(x+k,y-1)===T.ROAD)k++;if(k>bl){bl=k;best={x,y}}}
 if(!best)return{fehler:'keine Strasse gefunden'};
 W.cars.length=0;W.peds.length=W.peds.filter(q=>q.isPlayer).length;const types=Object.keys(__TB.CARS||{});
 const ks=['kritz','klammer','limo','sport','van','taxi','bus','truck','moped','eis','sani','cop','panzer','kuli','filz','leucht','crew'];
 let x=best.x+1;for(const k of ks){const c=makeCar(k,x,best.y+.5,0);c.parked=true;c.keep=true;c.ai=null;W.cars.push(c);x+=c.d.len+.5}
 P.x=best.x-3;P.y=best.y+.5;G.clock=13;window.__row={x0:best.x,x1:x,y:best.y};return {best,n:ks.length}});
console.log(info);
await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Render.zoomT=1.6});await p.waitForTimeout(600);await p.screenshot({path:'test/autos-oben.png'});
await p.evaluate(()=>{FP.toggle();const P=__TB.Game.player,r=window.__row;P.x=r.x0+6;P.y=r.y+3.2;FP.yaw=-Math.PI/2-.35;FP.pitch=-.05});await p.waitForTimeout(1500);await p.screenshot({path:'test/autos-ego1.png'});
await p.evaluate(()=>{const P=__TB.Game.player,r=window.__row;P.x=r.x0+18;P.y=r.y+3.2;FP.yaw=-Math.PI/2-.3});await p.waitForTimeout(1200);await p.screenshot({path:'test/autos-ego2.png'});
await p.evaluate(()=>{const P=__TB.Game.player,r=window.__row;P.x=r.x0+30;P.y=r.y+3.2;FP.yaw=-Math.PI/2-.3});await p.waitForTimeout(1200);await p.screenshot({path:'test/autos-ego3.png'});
await p.evaluate(()=>{const P=__TB.Game.player,r=window.__row;P.x=r.x0-2.5;P.y=r.y+1.6;FP.yaw=-.25});await p.waitForTimeout(1200);await p.screenshot({path:'test/autos-ego4.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
