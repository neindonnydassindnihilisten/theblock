/* Nebenjobs: Taxi-Job (abholen, abliefern, Trinkgeld, Feierabend) und Kurier vom Kiosk */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const J=()=>p.evaluate(()=>{const j=__figs.Jobs.job;return j&&{k:j.k,ph:j.ph,n:j.n,sum:j.sum,fare:j.fare,limit:j.limit,cust:!!j.cust,hud:document.querySelector('#hJob').innerText}});
// Taxi neben den Spieler stellen und einsteigen
await p.evaluate(()=>{const G=__TB.Game,P=G.player,L=__TB.World.L;let bx=P.x,by=P.y,bd=1e9;for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const t=L.get(Math.floor(P.x)+x,Math.floor(P.y)+y);if(t===1&&x*x+y*y<bd){bd=x*x+y*y;bx=Math.floor(P.x)+x+.5;by=Math.floor(P.y)+y+.5}}const c=__figs.spawnCar('taxi',bx,by,0);G.enterCar(c)});await step(10);
console.log('im Taxi',await p.evaluate(()=>({seat:__TB.Game.seat,type:__TB.Game.car&&__TB.Game.car.type,hud:document.querySelector('#hJob').innerText})));
await p.keyboard.press('KeyJ');await step(5);console.log('start',await J());
await step(60);await p.waitForTimeout(200);await p.screenshot({path:'test/job1-wartet.png'});
// zum Fahrgast
await p.evaluate(()=>{const c=__TB.Game.car,q=__figs.Jobs.job.pick;c.x=q.x+1;c.y=q.y;c.vx=c.vy=0});await step(10);
const a=await J();console.log('eingestiegen',a);
await step(30);await p.waitForTimeout(200);await p.screenshot({path:'test/job2-fahrt.png'});
const m0=await p.evaluate(()=>__TB.Game.money);
await p.evaluate(()=>{const c=__TB.Game.car,q=__figs.Jobs.job.drop;c.x=q.x+1;c.y=q.y;c.vx=c.vy=0});await step(10);
const m1=await p.evaluate(()=>__TB.Game.money);console.log('abgeliefert',await J(),'verdient',m1-m0,'Fahrpreis',a.fare);
// zu langsam: zweiter Fahrgast steigt aus
await p.evaluate(()=>{const c=__TB.Game.car,q=__figs.Jobs.job.pick;c.x=q.x+1;c.y=q.y;c.vx=c.vy=0});await step(10);
await p.evaluate(()=>{__figs.Jobs.job.t=__figs.Jobs.job.limit+21});await step(3);console.log('zu langsam',await J());
await p.keyboard.press('KeyJ');await step(3);console.log('Feierabend',await J(),await p.evaluate(()=>__TB.World.peds.filter(q=>q.keep&&q.state==='hail').length));
// aussteigen, Kurier vom Kiosk
await p.evaluate(()=>{const G=__TB.Game;G.exitCar&&G.exitCar()});await step(5);
await p.evaluate(()=>{const G=__TB.Game,k=G.shops.find(s=>s.s==='bude');G.player.x=k.x;G.player.y=k.y;__TB.UI.shop(k)});await p.waitForTimeout(300);
await p.screenshot({path:'test/job3-kiosk.png'});
const btn=await p.evaluate(()=>[...document.querySelectorAll('button')].some(b=>b.innerText==='Kurier-Job'));console.log('Knopf',btn);
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.innerText==='Kurier-Job').click());await step(5);console.log('Kurier',await J());
await step(30);await p.waitForTimeout(200);await p.screenshot({path:'test/job4-kurier.png'});
const k0=await p.evaluate(()=>__TB.Game.money);
for(let i=0;i<6;i++){await p.evaluate(()=>{const P=__TB.Game.player,q=__figs.Jobs.job.drop;P.x=q.x;P.y=q.y});await step(3)}
console.log('Kurier fertig',await J(),'verdient',await p.evaluate(()=>__TB.Game.money)-k0);
console.log(errs.length?errs:'no errors');await b.close()})();
