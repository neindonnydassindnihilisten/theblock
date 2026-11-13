const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(600);
const out=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World;
 // alle Verkehrsteilnehmer werden Busse: Lange Fahrzeuge an jeder Stelle der Karte testen
 const n=[...W.lanes.keys];const res={spun:0,cars:0,where:{},samples:[]};
 const cars=W.cars.filter(c=>c.ai==='traffic');
 for(const c of cars){c.type='bus';c.d=T.CARS.bus;c.rad=Math.hypot(c.d.len,c.d.wid)/2;c.keep=true;c.acc=0;c.cruise=4.5}
 // Testkamera folgt nicht, Busse bleiben dank keep
 const st=new Map();const t0=performance.now();
 for(let s=0;s<60*180;s++){G.step(1/60);
  if(s%6===0)for(const c of cars){if(c.dead)continue;const o=st.get(c)||{a:c.a,sum:0,x:c.x,y:c.y,t:0,spins:0};const d=Math.abs(((c.a-o.a+Math.PI*3)%(Math.PI*2))-Math.PI);o.a=c.a;o.sum+=d;o.t+=.1;
   if(o.t>=10){const moved=Math.hypot(c.x-o.x,c.y-o.y);if(o.sum>Math.PI*2.2&&moved<9){o.spins++;res.spun++;const k=Math.floor(c.x)+','+Math.floor(c.y);res.where[k]=(res.where[k]||0)+1;if(res.samples.length<6)res.samples.push({x:+c.x.toFixed(1),y:+c.y.toFixed(1),path:c.path.slice(0,2),ai:c.ai})}o.sum=0;o.t=0;o.x=c.x;o.y=c.y}st.set(c,o)}}
 res.cars=cars.length;res.alive=cars.filter(c=>!c.dead&&c.ai).length;res.ms=performance.now()-t0|0;return res});
console.log(JSON.stringify(out,null,0).slice(0,900));
// Spiel: Passanten im Bild, Fahrer beim Klauen
const c2=await (await b.newContext({viewport:{width:1280,height:760}})).newPage();c2.on('pageerror',e=>errs.push('PAGE2 '+e.message));
await c2.goto('file:///home/claude/theblock/alt/dist/test.html');await c2.waitForTimeout(500);await c2.evaluate(()=>{__TB.Style.hasProfile=true});
await c2.click('#bPlay');await c2.waitForTimeout(200);await c2.keyboard.press('Enter');await c2.waitForTimeout(200);
const pop=await c2.evaluate(()=>{const T=__TB,G=T.Game,W=T.World;const rows=[];for(let k=0;k<20;k++){for(let i=0;i<120;i++)G.step(1/60);T.Render.camera(1/60);const v=T.Render.view;let on=0,gang=0,civ=0,civAll=0,gangAll=0;for(const q of W.peds){if(q.dead||q.car)continue;if(q.team===-1)civAll++;else if(q.team<3)gangAll++;if(Math.abs(q.x-v.cx)>v.hw||Math.abs(q.y-v.cy)>v.hh)continue;if(q.team===-1)civ++;else if(q.team<3)gang++}rows.push([civ,gang,civAll,gangAll])}
 const ca=W.cars.find(c=>c.ai==='traffic'&&c.driver);G.player.x=ca.x;G.player.y=ca.y+.5;const dr=ca.driver;G.enterCar(ca);const q0={x:dr.x,y:dr.y,state:dr.state,inList:W.peds.includes(dr),car:!!dr.car};for(let i=0;i<60;i++)G.step(1/60);
 return{rows,view:[T.Render.view.hw*2|0,T.Render.view.hh*2|0],q0,after:{x:dr.x,y:dr.y,dead:dr.dead,inList:W.peds.includes(dr)}}});
console.log(JSON.stringify(pop));
console.log(errs.join('\n')||'no errors');await b.close()})()
