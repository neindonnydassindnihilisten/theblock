/* Kollision = was man sieht (V56): Läuft man in gemalte Wände? Kommt man dort hin, wo kein Haus gemalt ist? */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1200,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1200);
/* Stichprobe: an vielen Stellen in jede Richtung laufen und schauen, ob der Spieler in einem
   Haus-Feld landet (dürfte nie passieren) */
const r=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,L=W.L,T=__TB.T;
 /* Seit dem Umbau auf Polygone (10.11.) entscheidet das Haus-Polygon, nicht das Kästchen. */
 const solid=(x,y)=>window.Fest?Fest.drin(x,y):L.get(Math.floor(x),Math.floor(y))===T.BUILD;
 let drin=0,versuche=0,blockiert=0;
 const rnd=(a,b)=>a+Math.random()*(b-a);
 for(let i=0;i<600;i++){
  let x=rnd(4,188),y=rnd(4,188);if(solid(x,y))continue;
  G.player.x=x;G.player.y=y;G.player.vx=G.player.vy=0;
  const a=Math.random()*Math.PI*2;
  for(let k=0;k<30;k++){G.player.vx=Math.cos(a)*4;G.player.vy=Math.sin(a)*4;G.step(1/60)}
  versuche++;
  if(solid(G.player.x,G.player.y))drin++;
  if(Math.hypot(G.player.x-x,G.player.y-y)<.4)blockiert++;
 }
 return{versuche,drin,blockiert}});
console.log('Laufproben',JSON.stringify(r));
/* Autos: fährt der Verkehr irgendwo in Hausfelder? */
const c=await p.evaluate(()=>{const W=__TB.World;let n=0,ges=0;
 for(const c of W.cars){if(c.dead)continue;ges++;if(window.Fest&&Fest.drin(c.x,c.y))n++}return{ges,imHaus:n}});
console.log('Autos',JSON.stringify(c));
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
