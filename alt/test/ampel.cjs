/* Ampeln: halten Autos bei Rot, fährt der Verkehr trotzdem? */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(()=>({ampeln:Ampel.K.length,haltepunkte:Ampel.HP.length,ohne:Ampel.K.filter(k=>k.hp.length<2).length}))));
const k=await p.evaluate(()=>{const P=__TB.Game.player;let b=null,bd=1e9;for(const k of Ampel.K){const d=Math.hypot(k.x-P.x,k.y-P.y);if(k.hp.length>=3&&d<bd){bd=d;b=k}}P.x=b.x+6;P.y=b.y+7;__TB.Render.baseZoom=30;__TB.Render.minZoom=26;__TB.Render.snap();window.__k=b;window.__rot=0;window.__durch=0;return[b.x,b.y,b.hp.length]});console.log('Kreuzung',k);
/* 60 s zählen: Autos, die bei Rot über den Haltepunkt fahren (schneller als 2), und Autos, die bei Rot stehen */
await p.evaluate(()=>{window.__iv=setInterval(()=>{for(const c of __TB.World.cars){if(c.ai!=='traffic')continue;for(const h of __k.hp){const d=Math.hypot(c.x-h.x,c.y-h.y);if(d<1.6&&Ampel.licht(h)===0){const v=Math.hypot(c.vx,c.vy);if(v>2.5)__durch++;else __rot++}}}},200)});
await p.waitForTimeout(25000);await p.screenshot({path:'test/ampel-1.png'});await p.waitForTimeout(35000);
console.log(JSON.stringify(await p.evaluate(()=>({stehenBeiRot:__rot,fahrenBeiRot:__durch,autos:__TB.World.cars.length}))));
console.log(errs.length?errs.slice(0,6):'no errors');await b.close()})();
