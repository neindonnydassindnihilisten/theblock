/* Große Heists: Bank, Juwelier, Geldtransporter von Anfang bis Ende */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{__TB.Game.money=60000;__TB.Game.shield=1e9;__TB.Game.ruf=200;__figs.Heist.done={juwelier:1,transporter:1};__TB.Hud.dirty=true});
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++){__TB.Game.step(1/60);__TB.Game.copsAt=__TB.Game.t+999;__TB.Game.shield=1e9}},n);
const st=()=>p.evaluate(()=>{const M=__figs.M,m=M.cur;return m?{h:m.heist,i:m.i,say:m.steps[m.i]&&m.steps[m.i].say,loot:m.loot,note:document.querySelector('#hNote')?.innerText,wanted:__TB.Game.wanted,bag:__figs.Heist.bag}:null});
const tp=(car)=>p.evaluate(car=>{const G=__TB.Game,q=__figs.M.target();if(!q)return 'kein Ziel';const o=car&&G.car?G.car:G.player;o.x=q.x+(car?0:.1);o.y=q.y;if(o.vx!==undefined){o.vx=0;o.vy=0}return 'ok'},car);
let shots=[];const shot=async n=>{await p.waitForTimeout(150);await p.screenshot({path:`test/heist${n}.png`});shots.push(n)};
// Menü beim Hehler
await p.evaluate(()=>{const G=__TB.Game,k=G.shops.find(s=>s.s==='waffen');G.player.x=k.x;G.player.y=k.y;__TB.UI.shop(k)});await p.waitForTimeout(200);
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.innerText==='Großes Ding').click());await p.waitForTimeout(200);await shot('1-menu');
const rows=await p.evaluate(()=>[...document.querySelectorAll('[data-h]')].map(b=>b.innerText.replace(/\n/g,' | ')));console.log(rows);
await p.evaluate(()=>__TB.UI.closeModal());
/* --- Bank --- */
const m0=await p.evaluate(()=>__TB.Game.money);
await p.evaluate(()=>__figs.Heist.start('bank'));await step(5);console.log('Bank',await st());
await p.evaluate(()=>{const c=__figs.M.target();const P=__TB.Game.player;P.x=c.x+1;P.y=c.y;__TB.Game.enterCar(c)});await step(5);console.log(await st());
await tp(true);await step(5);await p.evaluate(()=>__TB.Game.exitCar());await step(40);console.log(await st());
await tp(false);await step(60);await shot('2-tresor');console.log(await st());
for(let k=0;k<30;k++){await p.evaluate(()=>{const q=__figs.M.target(),P=__TB.Game.player;if(q&&__figs.M.cur&&__figs.M.cur.i===2){P.x=q.x;P.y=q.y}});await step(60);const s=await st();if(!s||s.i>2)break}
console.log('Tresor auf',await st());await shot('3-beute');
await p.evaluate(()=>{const c=__figs.M.target();const P=__TB.Game.player;P.x=c.x+1;P.y=c.y;__TB.Game.enterCar(c)});await step(5);console.log(await st());
await tp(true);await step(30);const m1=await p.evaluate(()=>__TB.Game.money);console.log('Bank fertig',await st(),'Beute',m1-m0,'Fahndung',await p.evaluate(()=>__TB.Game.wanted));
await p.evaluate(()=>{const G=__TB.Game;G.exitCar&&G.car&&G.exitCar();G.heat=0;G.updWanted()});await step(10);
/* --- Juwelier --- */
await p.evaluate(()=>__figs.Heist.start('juwelier'));await step(5);console.log('Juwelier',await st());
await tp(false);await step(5);console.log(await st());
await tp(false);await step(5);console.log(await st());
for(let k=0;k<5;k++){await tp(false);await step(3)}await shot('4-vitrinen');console.log(await st());
await tp(false);await step(5);console.log('Juwelier fertig',await st(),'Geld',await p.evaluate(()=>__TB.Game.money));
await p.evaluate(()=>{const G=__TB.Game;G.heat=0;G.updWanted()});
/* --- Transporter --- */
await p.evaluate(()=>__figs.Heist.start('transporter'));await step(30);console.log('Transporter',await st());
await p.evaluate(()=>{const v=__figs.M.target(),P=__TB.Game.player;P.x=v.x+2;P.y=v.y+1;});await step(10);await shot('5-transporter');
await p.evaluate(()=>{const v=__figs.M.target();v.hp=v.maxhp*.4});await step(5);console.log(await st());
for(let k=0;k<12;k++){await tp(false);await step(60);const s=await st();if(!s||s.i>1)break}
console.log('Tür auf',await st());await step(10);await shot('6-saecke');
for(let k=0;k<4;k++){await tp(false);await step(3)}console.log(await st());
const m2=await p.evaluate(()=>__TB.Game.money);await tp(false);await step(5);console.log('Transporter fertig',await st(),'Beute',await p.evaluate(()=>__TB.Game.money)-m2,'done',await p.evaluate(()=>__figs.Heist.done));
// Speichern
console.log('save',await p.evaluate(()=>JSON.stringify(__TB.Game.snapshotSave().heist)));
console.log(errs.length?errs:'no errors');await b.close()})();
