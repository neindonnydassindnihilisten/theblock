/* Kohle: Anzeige, Tontraeger als Sammelzeug, Tauschboerse, lose Scheine buendeln, Lackierer mit Mustern */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true;__TB.Style.unl=[]});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
await p.evaluate(()=>{__TB.Game.money=12345;__TB.Hud.dirty=true});await step(2);
console.log('HUD',await p.evaluate(()=>({txt:document.querySelector('#hMoney').textContent,icon:!!document.querySelector('#hMoney i.kohle')})));
// Tontraeger aufsammeln
const t0=await p.evaluate(()=>{const G=__TB.Game,k=G.picksL.find(k=>k.p==='tape'&&!(k.t>0));const m0=G.money;G.take(k);return{tt:{...__figs.TT.get()},geld:G.money-m0}});console.log('Kassette',t0);
await p.evaluate(()=>{__TB.Game.tt={ka:14,lp:6,cd:3};__TB.Hud.dirty=true});await step(2);
// Lose Scheine
await p.evaluate(()=>{__figs.Lose.add(3400)});await step(2);await p.waitForTimeout(200);await p.screenshot({path:'test/kohle1-hud.png'});
console.log('lose',await p.evaluate(()=>({lose:__TB.Game.lose,hud:document.querySelector('#hLose').textContent})));
await p.keyboard.press('KeyN');await p.waitForTimeout(300);console.log('Frage',await p.evaluate(()=>[...document.querySelectorAll('#modal button')].map(b=>b.innerText)));
await p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(b=>b.innerText==='Bündeln').click());await p.waitForTimeout(300);
const m0=await p.evaluate(()=>__TB.Game.money);
// Minispiel: im richtigen Moment druecken (Schein ueber dem Stapel = Mitte x 640 bei Leinwand 960)
let shot=false;for(let k=0;k<900;k++){const st=await p.evaluate(()=>{const m=document.querySelector('#lsCv');return m?1:0});if(!st)break;
 await p.waitForTimeout(16);
 // Pixel am Ziel pruefen geht nicht einfach; wir druecken zeitgesteuert: Scheine brauchen (640+200)/v Sekunden
 if(k%3===0){await p.keyboard.press('Space')}if(!shot&&k===40){await p.screenshot({path:'test/kohle2-buendeln.png'});shot=true}}
await p.waitForTimeout(1500);
console.log('gebündelt',await p.evaluate(()=>({lose:__TB.Game.lose,money:__TB.Game.money})),'plus',await p.evaluate(()=>__TB.Game.money)-m0);
// Tauschboerse
await p.evaluate(()=>__figs.Tausch.dlg());await p.waitForTimeout(250);await p.screenshot({path:'test/kohle3-tausch.png',fullPage:false});
for(const id of ['m_flammen','f_gold','l_gold','c_gold','r_dub','k_jacket_satin']){await p.evaluate(id=>{const b=document.querySelector(`[data-u="${id}"]`);if(b&&!b.disabled)b.click()},id);await p.waitForTimeout(150);await p.evaluate(()=>{__TB.UI.closeModal();__figs.Tausch.dlg()});await p.waitForTimeout(100)}
console.log('Freigeschaltet',await p.evaluate(()=>__TB.Style.unl),'Rest',await p.evaluate(()=>__figs.TT.get()));
await p.evaluate(()=>__TB.UI.closeModal());
// Dosen mit V
console.log('Dosen',await p.evaluate(()=>__figs.Tausch.cans().length));
// Lackierer
await p.evaluate(()=>{const G=__TB.Game,P=G.player,L=__TB.World.L;let bx=P.x,by=P.y,bd=1e9;for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const t=L.get(Math.floor(P.x)+x,Math.floor(P.y)+y);if(t===1&&x*x+y*y<bd){bd=x*x+y*y;bx=Math.floor(P.x)+x+.5;by=Math.floor(P.y)+y+.5}}const c=__figs.spawnCar('sport',bx,by,0);G.enterCar(c)});await step(5);
await p.evaluate(()=>{__figs.Tausch.lackDlg(__TB.Game.car,o=>{const c=__TB.Game.car;c.color=o.col||c.color;c.pat=o.pat;c.rim=o.rim})});await p.waitForTimeout(200);
await p.evaluate(()=>{document.querySelector('[data-l="l_gold"]').click();document.querySelector('[data-p="m_flammen"]').click();document.querySelector('[data-r="f_gold"]').click()});await p.waitForTimeout(100);await p.screenshot({path:'test/kohle4-lack.png'});
await p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(b=>b.innerText==='Lackieren').click());await step(5);
console.log('Auto',await p.evaluate(()=>{const c=__TB.Game.car;return{col:c.color,pat:c.pat,rim:c.rim}}));
await p.evaluate(()=>{__TB.Render.baseZoom=60;__TB.Render.snap&&__TB.Render.snap()});await step(5);await p.waitForTimeout(400);await p.screenshot({path:'test/kohle5-auto.png'});
// Radio
await p.evaluate(()=>{const n=[];for(let i=0;i<7;i++){__TB.UI.nextRadio();n.push(__TB.UI.lastStation)}window.__rn=n});console.log('Radio',await p.evaluate(()=>window.__rn));
// Speichern
console.log('save',await p.evaluate(()=>{const s=__TB.Game.snapshotSave();return{tt:s.tt,lose:s.lose}}));
console.log(errs.length?errs:'no errors');await b.close()})();
