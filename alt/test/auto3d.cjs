/* V72: Autos als 3D-Körper in der Draufsicht. Zwei Reihen Autos, Spieler in der Mitte; Bilder neu (3D), alt (flach) und nachts. */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const Z=+(process.env.ZOOM||44);
const info=await p.evaluate((Z)=>{const G=__TB.Game,W=__TB.World,P=G.player,L=W.L,T=__TB.T,makeCar=__TB.makeCar;
 let best=null,bl=0;for(let y=150;y<L.h-150;y++)for(let x=150;x<L.w-60;x++){let k=0;while(k<44&&L.get(x+k,y)===T.ROAD&&L.get(x+k,y+2)===T.ROAD&&L.get(x+k,y-2)===T.ROAD)k++;if(k>bl){bl=k;best={x,y}}}
 W.cars.length=0;W.peds.length=W.peds.filter(q=>q.isPlayer).length;
 const ks=['kritz','klammer','limo','sport','van','taxi','bus','truck','moped','eis','sani','cop','kuli','filz','leucht','crew'];
 let x=best.x+1,row=0;const mid=best.x+bl/2;
 for(const k of ks){const c=makeCar(k,x,best.y+(row?1.6:-1.2),row?Math.PI:0);c.parked=true;c.keep=true;c.ai=null;W.cars.push(c);x+=c.d.len+.6;if(x>best.x+bl-3&&!row){row=1;x=best.x+1}}
 P.x=mid;P.y=best.y+.2;G.clock=13;G.wanted=0;__TB.Render.baseZoom=Z;__TB.Render.minZoom=Z*.9;__TB.Render.snap();window.__auto={best,bl};return{best,bl,n:W.cars.length}},Z);
console.log(info);
const shot=async(f)=>{await p.waitForTimeout(+(process.env.WAIT||4000));await p.screenshot({path:f})};
await shot('test/auto3d-neu.png');
await p.evaluate(()=>{window.__a3=Stadt3D.auto3d;Stadt3D.auto3d=()=>false});await shot('test/auto3d-alt.png');
await p.evaluate(()=>{Stadt3D.auto3d=window.__a3;__TB.Game.clock=23;const c=__TB.World.cars.find(c=>c.type==='cop');if(c)c.ai='chase'});await shot('test/auto3d-nacht.png');
console.log(errs.length?errs:'no errors');await b.close()})();
