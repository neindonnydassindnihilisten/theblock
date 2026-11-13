/* Werkstatt und Baumarkt (V56): Auto aufs Feld, Tuning kaufen, Werte prüfen, Garage-Auto behält Tuning nach Speichern, Baumarkt-Werkzeug */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2000);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const go=(k,car)=>p.evaluate(([k,car])=>{const G=__TB.Game,s=G.shops.find(s=>s.s===k);if(!s)return 'kein '+k;G.money=60000;const P=G.player;
 if(car){let c=G.car;if(!c){c=__TB.spawnCar?__TB.spawnCar(car,s.x,s.y,0):null;if(!c){c=__TB.makeCar(car,s.x,s.y,0);c.id=9999;__TB.World.cars.push(c)}G.enterCar?G.enterCar(c):(G.car=c,c.driver=P,P.car=c)}c.x=s.x;c.y=s.y;c.vx=c.vy=0;P.x=s.x;P.y=s.y}else{if(G.car){G.exitCar&&G.exitCar()}P.x=s.x;P.y=s.y+.6}
 __TB.UI.shop(s);return 'ok'},[k,car||null]);
/* 1) Werkstatt mit Auto */
console.log('tuner',await go('tuner','kritz'));await p.waitForTimeout(600);await p.screenshot({path:'test/tuner-1.png'});
const v0=await p.evaluate(()=>{const c=__TB.Game.car;return{top:c.d.top,acc:c.d.acc,hp:c.maxhp,nitro:!!c.d.nitro}});
await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.screenshot({path:'test/tuner-2-motor.png'});
for(let i=0;i<4;i++){await p.keyboard.press('Tab');await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(250)}
await p.screenshot({path:'test/tuner-3-nitro.png'});
const v1=await p.evaluate(()=>{const c=__TB.Game.car;return{top:c.d.top,acc:c.d.acc,hp:c.maxhp,nitro:!!c.d.nitro,tune:c.tune,money:__TB.Game.money}});
console.log('vorher',v0,'nachher',v1);
await p.evaluate(()=>Laden.close());await p.waitForTimeout(200);
/* 2) Garage-Auto behält Tuning nach Speichern und Laden */
const g=await p.evaluate(()=>{const G=__TB.Game;G.garage=[{type:'kritz',color:'#aa3344',broken:false,tune:{motor:2,reifen:1}}];const s=G.shops.find(s=>s.s==='tuner');const c=__TB.Garage.spawnAt(s,0);const snap=G.snapshotSave();G.applySave(snap);const c2=__TB.Garage.spawnAt(s,0);return{spawnTop:c.d.top,tune:c.tune,after:G.garage[0].tune,top2:c2.d.top}});
console.log('garage',g);
/* 3) Baumarkt zu Fuß */
console.log('baumarkt',await go('baumarkt'));await p.waitForTimeout(600);await p.screenshot({path:'test/baumarkt-1.png'});
await p.keyboard.press('Enter');await p.waitForTimeout(250);for(let i=0;i<6;i++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(80)}await p.keyboard.press('Enter');await p.waitForTimeout(250);
await p.screenshot({path:'test/baumarkt-2.png'});
console.log('werkzeug',await p.evaluate(()=>JSON.stringify(__TB.Game.werkzeug)),'speedTresor',await p.evaluate(()=>Werkzeug.speed('Tresor')));
await p.evaluate(()=>Laden.close());
/* 4) Fronten von oben am Tag */
await p.evaluate(()=>{const G=__TB.Game,s=G.shops.find(s=>s.s==='tuner');G.player.x=s.x;G.player.y=s.y+3;G.clock=13;__TB.Render.snap&&__TB.Render.snap()});await p.waitForTimeout(1500);await p.screenshot({path:'test/tuner-4-front.png'});
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
