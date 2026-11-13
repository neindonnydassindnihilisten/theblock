/* Gänge: R, 1, 2, 3; Lenkrad und Schaltknüppel; Nitro nur in manchen Autos */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const vp=process.argv[2]==='phone'?{width:844,height:390}:{width:1200,height:760};const p=await b.newPage({viewport:vp});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const pre=process.argv[2]==='phone'?'gp':'g';
// Auto auf eine lange gerade Straße stellen und einsteigen
const info=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;let c=W.cars.find(k=>!k.dead&&k.type==='kritz')||W.cars.find(k=>!k.dead);P.x=c.x;P.y=c.y;G.enterCar(c);return{type:c.type,gear:c.gear,nitro:!!c.d.nitro}});
console.log('Auto',info);
const measure=async(keys,ms)=>{for(const k of keys)await p.keyboard.down(k);await p.waitForTimeout(ms);const v=await p.evaluate(()=>{const c=__TB.Game.car;if(!c)return 'kein Auto';const ca=Math.cos(c.a),sa=Math.sin(c.a);return{vf:+(c.vx*ca+c.vy*sa).toFixed(2),gear:c.gear,turbo:c.turbo}});for(const k of keys)await p.keyboard.up(k);return v};
const stop=async()=>{await p.keyboard.down('KeyS');await p.waitForTimeout(1500);await p.keyboard.up('KeyS')};
const res={};
const road=async()=>p.evaluate(()=>{const G=__TB.Game,W=__TB.World,c=G.car;if(!c)return false;let best=null,bs=0;for(const o of W.cars){if(o===c||o.dead||!o.driver)continue;const s=Math.hypot(o.vx,o.vy);if(s>bs){bs=s;best=o}}if(best){c.x=best.x-Math.cos(best.a)*2.5;c.y=best.y-Math.sin(best.a)*2.5;c.a=best.a;c.vx=c.vy=0;best.x+=Math.cos(best.a)*30;best.y+=Math.sin(best.a)*30}return!!best});
for(const g of ['1','2','3']){await p.keyboard.press('Digit'+g);await p.waitForTimeout(150);await road();res['gang'+g]=await measure(['KeyW'],3000);if(g==='3'){await p.keyboard.down('KeyD');await p.waitForTimeout(250);await p.screenshot({path:`test/${pre}1-gang3-lenken.png`});await p.keyboard.up('KeyD')}await stop()}
await p.keyboard.press('KeyR');await p.waitForTimeout(150);await road();res.R=await measure(['KeyW'],2500);await p.screenshot({path:`test/${pre}2-rueckwaerts.png`});await stop();
res.bremseImGang1=await (async()=>{await p.keyboard.press('Digit1');await p.waitForTimeout(100);await stop();return measure(['KeyS'],1200)})();
res.nitroKiste=await (async()=>{await p.keyboard.press('Digit3');await road();return measure(['KeyW','ShiftLeft'],800)})();
await stop();
// Turbo GT mit Nitro
const gt=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World;G.exitCar();const c=W.spawnCarExport?null:null;return true});
const n2=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;const c=W.cars.find(k=>!k.dead&&k.d.nitro);if(!c)return 'kein Nitro-Auto in der Nähe';P.x=c.x;P.y=c.y;G.enterCar(c);G.turbo=1;return c.type});
if(typeof n2==='string'&&n2.startsWith('kein'))res.nitroGT=n2;else{await p.keyboard.press('Digit3');await road();res.nitroGT=Object.assign({auto:n2},await measure(['KeyW','ShiftLeft'],900));await p.screenshot({path:`test/${pre}3-nitro.png`})}
// Antippen der Kulisse schaltet
const box=await (await p.$('#hDrive')).boundingBox();await p.mouse.click(box.x+box.width*.27,box.y+box.height*.91);await p.waitForTimeout(400);res.tippen=await p.evaluate(()=>__TB.Game.car.gear);
console.log(JSON.stringify(res,null,0));console.log(errs.length?errs:'no errors');await b.close()})()
