/* Drogen neu (V54): Stoff-Auswahl (I), Nehmen mit Händen (Ego) und Wölkchen (oben), Bildeffekte, Joint/Kippe drehen.
   Bilder test/drogen-*.png */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:660}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const shots=[];const shot=async n=>{const f=`test/drogen-${n}.png`;await p.screenshot({path:f});shots.push(f)};
await p.evaluate(()=>{const G=__TB.Game;G.clock=13;G.wanted=0;G.heat=0;G.ware={};for(const k of Object.keys(__figs.WARE))G.ware[k]=2;G.dreh=6;G.rolled=[];__TB.Hud.dirty=true});
await step(3);await p.waitForTimeout(300);await shot('1-hud');
await p.keyboard.press('KeyI');await p.waitForTimeout(500);await shot('2-auswahl');
const menu=await p.evaluate(()=>[...document.querySelectorAll('.stoffitem')].map(b=>b.dataset.k+(b.disabled?'(aus)':'')).join(' '));
/* 1 = Schnee per Ziffer */
await p.keyboard.press('Digit1');await step(30);await p.waitForTimeout(200);await shot('3-oben-ziehen');await step(120);await p.waitForTimeout(200);
const st1=await p.evaluate(()=>({schnee:__TB.Game.ware.schnee,buffs:__TB.Game.buffs.map(b=>b.k),filter:document.getElementById('cv').style.filter.slice(0,60)}));
/* Ego: jede Art, Bild A und B */
await p.evaluate(()=>{FP.toggle();const u=document.getElementById('fpui');void u});await p.waitForTimeout(2500);
for(const k of ['pep','teile','pappe','h','kruste']){
 await p.evaluate(k=>{__TB.Game.buffs=[];__figs.Street.konsum=null;__figs.Street.use(k)},k);await p.waitForTimeout(600);await p.evaluate(()=>{__figs.Street.konsum.t=.3});await p.waitForTimeout(150);await shot(`4-ego-${k}-a`);
 await p.evaluate(()=>{const K=__figs.Street.konsum;if(K)K.t=K.dur*.62});await p.waitForTimeout(150);await shot(`4-ego-${k}-b`);await step(140);await p.waitForTimeout(300)}
/* Wirkung sehen: Teile pumpen, Pappe verbiegt, H dunkler Rand */
for(const k of ['teile','pappe','h']){await p.evaluate(k=>{const G=__TB.Game;G.buffs=[];G.ware[k]=1;__figs.Street.take(k)},k);await step(90);await p.waitForTimeout(500);await shot(`5-wirkung-${k}`)}
await p.evaluate(()=>{__TB.Game.buffs=[]});await step(5);
/* Joint mit MJ drehen: zu Fuß öffnet das Dreh-Minispiel, hinten im Taxi drehen die Ego-Hände */
await p.evaluate(()=>__figs.Street.use('mj'));await p.waitForTimeout(700);await shot('6-joint-minispiel');
const rollTitle=await p.evaluate(()=>document.querySelector('#modal h2')?.textContent||'');
await p.evaluate(()=>__TB.UI.closeModal());
const press=async n=>{for(let i=0;i<n;i++){await p.keyboard.down('KeyK');await p.waitForTimeout(120);await p.keyboard.up('KeyK');await p.waitForTimeout(120)}};
await p.evaluate(()=>{const G=__TB.Game,P=G.player;const c=__TB.makeCar?__TB.makeCar('taxi',P.x+1,P.y,0):null;if(c){__TB.World.cars.push(c);G.car=c;G.seat='pass';P.car=c}});
await p.evaluate(()=>{FP.ts=null;__figs.Street.use('schoki')});await press(2);await p.waitForTimeout(300);await shot('7-taxi-schoki');
await press(2);await press(3);await press(1);await press(2);await p.waitForTimeout(200);
const j=await p.evaluate(()=>__TB.Game.rolled.map(o=>o.kind+':'+o.ware).join(','));
await p.evaluate(()=>{FP.ts=null;__TB.Game.rolled=[]});
await press(1);await press(2);await press(3);await p.waitForTimeout(300);await shot('8-taxi-kippe-rollen');await press(1);await p.waitForTimeout(300);await shot('8-taxi-kippe-fertig');
const k2=await p.evaluate(()=>FP.ts&&FP.ts.st);
console.log('Dreh-Minispiel:',rollTitle);
console.log(shots.join(' '));console.log('Auswahl:',menu);console.log('nach Schnee:',JSON.stringify(st1));console.log('gedreht:',j,'Kippe-Stand:',k2);
console.log(errs.length?errs:'no errors');await b.close()})();
