/* Aufstieg: Heists erst mit Ruf, Ruf aus kleinen Jobs; Autohändler mit Garage */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
await p.evaluate(()=>{__TB.Game.money=50000;__TB.Hud.dirty=true});
// Heist-Zettel ohne Ruf
await p.evaluate(()=>{__figs.Heist.menu()});await p.waitForTimeout(200);await p.screenshot({path:'test/ruf1-gesperrt.png'});
console.log('gesperrt',await p.evaluate(()=>[...document.querySelectorAll('[data-h]')].map(b=>b.disabled+' '+b.innerText.replace(/\n/g,' | '))));
await p.evaluate(()=>__TB.UI.closeModal());
console.log('start ohne Ruf',await p.evaluate(()=>{__figs.Heist.start('juwelier');return !!__figs.M.cur}));
// Kurier-Tour bringt Ruf
await p.evaluate(()=>{const G=__TB.Game,k=G.shops.find(s=>s.s==='bude');__figs.Jobs.startKurier(k)});
for(let i=0;i<6;i++){await p.evaluate(()=>{const P=__TB.Game.player,q=__figs.Jobs.job&&__figs.Jobs.job.drop;if(q){P.x=q.x;P.y=q.y}});await step(3)}
console.log('Ruf nach Kurier',await p.evaluate(()=>__TB.Game.ruf));
await p.evaluate(()=>{__figs.Ruf.add(6,'test')});await step(2);await p.waitForTimeout(200);await p.screenshot({path:'test/ruf2-frei.png'});
console.log('Juwelier frei?',await p.evaluate(()=>__figs.Ruf.lock('juwelier')),'Transporter',await p.evaluate(()=>__figs.Ruf.lock('transporter')));
await p.evaluate(()=>{__TB.Game.ruf=50});console.log('Transporter ohne Juwelier',await p.evaluate(()=>__figs.Ruf.lock('transporter')));
// Autohändler
const shops=await p.evaluate(()=>__TB.Game.shops.filter(s=>s.s==='autos').map(s=>({x:Math.round(s.x),y:Math.round(s.y),v:(Viertel.at(s.x,s.y)||{}).name})));console.log('Händler',shops);
await p.evaluate(()=>{const G=__TB.Game,k=G.shops.find(s=>s.s==='autos');G.player.x=k.x;G.player.y=k.y});await step(30);
await p.keyboard.press('KeyE');await p.waitForTimeout(300);await p.screenshot({path:'test/ruf3-haendler.png'});
console.log('Prompt',await p.evaluate(()=>document.querySelector('#hPrompt')?.innerText));
await p.evaluate(()=>{const i=__figs.AUTOS?__figs.AUTOS.findIndex(a=>a[0]==='taxi'):-1;Laden.tab=0;Laden.sel=i>=0?i:[...document.querySelectorAll('.ldSlot')].findIndex(b=>/taxi/i.test(b.title));Laden.render();Laden.buy()});await p.waitForTimeout(200);await step(30);
const g1=await p.evaluate(()=>({garage:__TB.Game.garage,out:Object.keys(__figs.Garage.out).length,money:__TB.Game.money}));console.log('gekauft',g1);
await p.waitForTimeout(200);await p.screenshot({path:'test/ruf4-gekauft.png'});
// einsteigen, Taxi-Job geht
await p.evaluate(()=>{const c=__figs.Garage.out[0],G=__TB.Game;G.player.x=c.x+1;G.player.y=c.y;G.enterCar(c)});await step(5);
console.log('drin',await p.evaluate(()=>({seat:__TB.Game.seat,type:__TB.Game.car&&__TB.Game.car.type,wanted:__TB.Game.wanted})));
// kaputt machen
await p.evaluate(()=>{const G=__TB.Game;G.exitCar();const c=__figs.Garage.out[0];c.hp=0;c.lastHitBy=null;});await step(240);
console.log('kaputt',await p.evaluate(()=>__TB.Game.garage));
// speichern/laden
const sv=await p.evaluate(()=>JSON.stringify({ruf:__TB.Game.snapshotSave().ruf,garage:__TB.Game.snapshotSave().garage}));console.log('save',sv);
// reparieren und holen
await p.evaluate(()=>{const G=__TB.Game,k=G.shops.find(s=>s.s==='autos');G.player.x=k.x;G.player.y=k.y;__TB.UI.shop(k)});await p.waitForTimeout(200);await p.screenshot({path:'test/ruf5-garage.png'});
const m0=await p.evaluate(()=>__TB.Game.money);await p.evaluate(()=>{Laden.tab=1;Laden.sel=0;Laden.render();Laden.buy()});await step(5);
console.log('repariert',await p.evaluate(()=>__TB.Game.garage),'kostet',m0-await p.evaluate(()=>__TB.Game.money));
console.log(errs.length?errs:'no errors');await b.close()})();
