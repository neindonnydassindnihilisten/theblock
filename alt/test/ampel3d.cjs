/* V75: Ampeln als Masten am Bordstein – Draufsicht Tag/Nacht und Ego-Sicht an einer großen Kreuzung */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const W=+(process.env.WAIT||5000),AT=(process.env.AT||'292,198').split(',').map(Number);
const k=await p.evaluate(([x,y])=>{const k=Ampel.K.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0],P=__TB.Game.player;P.x=k.x+.5;P.y=k.y+.5;__TB.Game.clock=13;__TB.Render.baseZoom=34;__TB.Render.minZoom=30;__TB.Render.snap();
 return{x:k.x,y:k.y,w:k.w,hp:k.hp.map(h=>[+h.mx.toFixed(1),+h.my.toFixed(1),+h.arm.toFixed(1),__TB.World.L.get(Math.floor(h.mx),Math.floor(h.my))])}},AT);
console.log(JSON.stringify(k));
await p.waitForTimeout(W);await p.screenshot({path:'test/ampel3d-1-oben.png'});
await p.evaluate(()=>{__TB.Game.clock=23});await p.waitForTimeout(2500);await p.screenshot({path:'test/ampel3d-2-oben-nacht.png'});
await p.evaluate(([x,y])=>{const k=Ampel.K.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0],h=k.hp[0],P=__TB.Game.player;P.x=h.x-Math.cos(h.w)*9;P.y=h.y-Math.sin(h.w)*9;__TB.Game.clock=13;FP.toggle();FP.yaw=h.w;FP.pitch=.15},AT);
await p.waitForTimeout(W);await p.screenshot({path:'test/ampel3d-3-ego.png'});
await p.evaluate(()=>{__TB.Game.clock=23});await p.waitForTimeout(2500);await p.screenshot({path:'test/ampel3d-4-ego-nacht.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
