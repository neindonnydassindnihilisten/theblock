/* Leuchtreklame: dasselbe Schild von oben und aus der Ego-Sicht, Tag und Nacht */
const {chromium}=require('playwright');const N=+(process.argv[2]||3);(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2000);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(600);
const list=await p.evaluate(N=>{const L=__TB.World.L,T=__TB.T,out=[];for(const[,arr]of __TB.World.props.cells)for(const q of arr){if(q.k!=='neon')continue;const a=Math.round(Math.cos(q.a-Math.PI/2)),b=Math.round(Math.sin(q.a-Math.PI/2));
  const tx=Math.floor(q.x),ty=Math.floor(q.y);if(L.get(tx+a,ty+b)!==T.BUILD)continue;/* Straße frei vor dem Schild */let ok=true;for(let k=1;k<=3;k++)if(L.get(tx-a*k,ty-b*k)===T.BUILD)ok=false;if(ok)out.push({x:q.x,y:q.y,a,b,s:q.s})}
 out.sort((u,v)=>u.s-v.s);const st=Math.max(1,Math.floor(out.length/N));return out.filter((_,i)=>i%st===0).slice(0,N)},N);
console.log(list.length,'Schilder');let i=0;
for(const q of list){i++;
 for(const[nm,clock]of[['tag',13],['nacht',23]]){
  await p.evaluate(([q,clock])=>{const G=__TB.Game,P=G.player;P.x=q.x-q.a*2.4;P.y=q.y-q.b*2.4;G.clock=clock;G.wanted=0;G.heat=0;__TB.Game.paused=false},[q,clock]);
  await p.waitForTimeout(900);await p.evaluate(()=>{__TB.Game.paused=true});await p.waitForTimeout(300);await p.screenshot({path:`test/neon-${i}-${nm}-oben.png`});
  await p.evaluate(q=>{FP.toggle();FP.yaw=Math.atan2(q.b,q.a);FP.pitch=.22;const u=document.getElementById('fpui');if(u)u.style.visibility='hidden'},q);
  await p.waitForTimeout(2500);await p.screenshot({path:`test/neon-${i}-${nm}-ego.png`});
  await p.evaluate(()=>FP.toggle());await p.waitForTimeout(300)}}
console.log(errs.length?errs:'no errors');await b.close()})();
