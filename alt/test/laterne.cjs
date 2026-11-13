/* V74: Laternen als 3D-Masten in Der Block – Draufsicht und Ego-Sicht, Tag und Nacht */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const W=+(process.env.WAIT||5000),AT=(process.env.AT||'150,236').split(',').map(Number);
const lamp=await p.evaluate(([x,y])=>{const L=__TB.World.props.all.filter(q=>q.k==='lamp').sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];const P=__TB.Game.player;P.x=L.x+1.5;P.y=L.y+1.5;__TB.Game.clock=13;__TB.Render.baseZoom=40;__TB.Render.minZoom=36;__TB.Render.snap();return{x:L.x,y:L.y,a:L.a,n:__TB.World.props.all.length}},AT);
console.log(lamp);
await p.waitForTimeout(W);await p.screenshot({path:'test/laterne-1-oben.png'});
await p.evaluate(()=>{__TB.Game.clock=23});await p.waitForTimeout(2500);await p.screenshot({path:'test/laterne-2-oben-nacht.png'});
await p.evaluate(([x,y,a])=>{const P=__TB.Game.player,ca=a-Math.PI/2;P.x=x-Math.cos(a)*6+Math.cos(ca)*2.5;P.y=y-Math.sin(a)*6+Math.sin(ca)*2.5;__TB.Game.clock=13;FP.toggle();FP.yaw=a;FP.pitch=.15},[lamp.x,lamp.y,lamp.a]);
await p.waitForTimeout(W);await p.screenshot({path:'test/laterne-3-ego.png'});
await p.evaluate(()=>{__TB.Game.clock=23});await p.waitForTimeout(2500);await p.screenshot({path:'test/laterne-4-ego-nacht.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
