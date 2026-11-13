/* Sichtweite der Ego-Sicht: dieselben Blicke weit über die Stadt, Tag und Nacht, dazu Zeit je Bild.
   Aufruf: node test/sicht.cjs [name]  (URL=file:///…/alte.html für den Vergleich) */
const {chromium}=require('playwright');(async()=>{
const NAME=process.argv[2]||'neu',URL=process.env.URL||'file:///home/claude/theblock/alt/dist/test.html';
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(URL);await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const spots=[['strasse',null,0],['kiez',null,.8],['ufer',null,1.6]];
const shots=[],times=[];
/* lange gerade Straße suchen, dazu zwei andere Orte */
const pos=await p.evaluate(()=>{const L=__TB.World.L,T=__TB.T,out=[];
 for(let y=60;y<340&&out.length<1;y+=3)for(let x=60;x<300;x+=3){if(L.get(x,y)!==T.ROAD)continue;let n=0;while(n<90&&L.get(x+n,y)===T.ROAD)n++;if(n>=80){out.push([x+.5,y+.5,0]);break}}
 const S=__TB.Game.shops;out.push([S[5].x+.5,S[5].y+2.5,-Math.PI/2]);out.push([200.5,200.5,Math.PI*.75]);return out});
for(let i=0;i<pos.length;i++){const [x,y,yaw]=pos[i];
 for(const [uhr,n] of [[13,'tag'],[23.5,'nacht']]){
  await p.evaluate(([x,y,yaw,u])=>{const G=__TB.Game;G.clock=u;G.wanted=0;G.heat=0;G.player.x=x;G.player.y=y;if(!FP.on)FP.toggle();G.paused=true;FP.yaw=yaw;FP.pitch=0;const e=document.getElementById('fpui');if(e)e.style.visibility='hidden'},[x,y,yaw,uhr]);
  await p.waitForTimeout(3500);
  const ms=await p.evaluate(()=>new Promise(r=>{let n=0,t0=performance.now();const f=()=>{if(++n>=20)r((performance.now()-t0)/20);else requestAnimationFrame(f)};requestAnimationFrame(f)}));
  const f=`test/sicht-${NAME}-${i}-${n}.png`;await p.screenshot({path:f});shots.push(f);times.push(`${i}-${n} ${ms.toFixed(1)}ms`);
  await p.evaluate(()=>{FP.toggle();__TB.Game.paused=false});await p.waitForTimeout(200)}}
console.log(shots.join(' '));console.log(times.join(' | '));console.log(errs.length?errs:'no errors');await b.close()})();
