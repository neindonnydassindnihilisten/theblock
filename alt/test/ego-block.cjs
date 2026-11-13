/* V73: Ego-Sicht in Der Block – Bewegliches aus der gemeinsamen Stadt: Ampelmasten, Zug am Bahnhof, Blick aus dem fahrenden Zug; dazu Draufsicht zur Kontrolle */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const W=+(process.env.WAIT||5000);
/* 1 Ampel: vor einem Haltepunkt stehen, in Fahrtrichtung schauen */
console.log(await p.evaluate(()=>{const k=Ampel.K.find(k=>Math.hypot(k.x-292,k.y-198)<12)||Ampel.K[0],h=k.hp[0],P=__TB.Game.player;P.x=h.x-Math.cos(h.w)*7;P.y=h.y-Math.sin(h.w)*7;__TB.Game.clock=13;FP.toggle();FP.yaw=h.w;FP.pitch=.12;return{k:[k.x|0,k.y|0],hp:k.hp.length}}));
await p.waitForTimeout(W);await p.screenshot({path:'test/egoblock-1-ampel.png'});
await p.evaluate(()=>{__TB.Game.clock=23});await p.waitForTimeout(2500);await p.screenshot({path:'test/egoblock-2-ampel-nacht.png'});
/* 2 Zug am Bahnhof Mitte von unten */
console.log(await p.evaluate(()=>{const B=__TB.Bahn||window.Bahn,h=B.B.bhf[2],z=B.zuege[0],P=__TB.Game.player;__TB.Game.clock=13;z.s=B.hs[2];z.st='halt';z.t=30;z.v=0;z.at=2;P.x=h.x-h.ty*13-h.tx*8;P.y=h.y+h.tx*13-h.ty*8;FP.yaw=Math.atan2(h.y-P.y,h.x-P.x);FP.pitch=.3;return{zug:[z.s|0,z.st]}}));
await p.waitForTimeout(W);await p.screenshot({path:'test/egoblock-3-zug.png'});
/* 3 mitfahren */
console.log(await p.evaluate(()=>{const B=window.Bahn,z=B.zuege[0];B.gast=z;z.st='fahrt';z.t=0;FP.pitch=-.12;FP.yaw=Math.atan2(B.B.bhf[3].y-B.B.bhf[2].y,B.B.bhf[3].x-B.B.bhf[2].x);return{gast:!!B.gast}}));
await p.waitForTimeout(3500);await p.screenshot({path:'test/egoblock-4-fahrt.png'});
/* 4 Draufsicht: Zug weiter da */
await p.evaluate(()=>{window.Bahn.gast=null;FP.toggle();const B=window.Bahn,z=B.zuege[0],q=B.lage(z.s,0),P=__TB.Game.player;P.x=q.x+6;P.y=q.y+8;__TB.Render.snap()});await p.waitForTimeout(W);await p.screenshot({path:'test/egoblock-5-oben.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
