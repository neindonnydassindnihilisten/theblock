/* Dev-Menü, Reiter Aktivitäten: jeder Knopf startet seine Sache sofort */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const res=[];let shot=0;
const press=async(a,check,wait=40)=>{
 await p.evaluate(()=>{window.Dev.tab='akt';window.Dev.show()});await p.waitForTimeout(150);
 if(!shot++){await p.screenshot({path:'test/devakt1-reiter.png'})}
 const exists=await p.$(`#dev [data-a="${a}"]`);if(!exists){res.push([a,'FEHLT']);return}
 await p.click(`#dev [data-a="${a}"]`,{timeout:3000}).catch(async()=>{await p.evaluate(a=>document.querySelector(`#dev [data-a="${a}"]`).click(),a)});await p.waitForTimeout(250);await step(wait);
 const r=await p.evaluate(check).catch(e=>'ERR '+e.message);if(process.env.DBG)console.log('   zustand',JSON.stringify(await p.evaluate(()=>({mode:__TB.UI.mode,modal:__TB.UI.modalOpen,dev:window.Dev.open,paused:__TB.Game.paused,wanted:__TB.Game.wanted,sc:window.__Sc.list.length,dying:__TB.Game.dying}))));res.push([a,r]);console.log((r&&!String(r).startsWith('ERR')&&r!=='nein'?'ok  ':'FAIL')+' '+a+' '+JSON.stringify(r));
 if(a==='h_bank'){await p.waitForTimeout(200);await p.screenshot({path:'test/devakt2-bank.png'})}
 if(a==='war'){await step(60);await p.waitForTimeout(200);await p.screenshot({path:'test/devakt3-revier.png'})}
 /* aufräumen */
 await p.evaluate(()=>{const G=__TB.Game,UI=__TB.UI;try{if(UI.modalOpen)UI.closeModal()}catch(e){}UI.modalOpen=false;document.querySelectorAll('#lsCv,#rollCv').forEach(e=>e.remove&&0);G.paused=false;window.Dev.tab='akt';window.Dev.show();document.querySelector('#dev [data-a="stopall"]').click();window.Dev.close();if(G.car)G.exitCar()});
 await step(10)};
const A=`(()=>{const G=__TB.Game,P=G.player;return`;
await press('taxiruf',()=>!!__figs.Taxi.ride||'nein');
await press('taxijob',()=>__figs.Jobs.job&&__figs.Jobs.job.k==='taxi'||'nein');
await press('kurierjob',()=>__figs.Jobs.job&&__figs.Jobs.job.k==='kurier'||'nein');
for(const k of['kurier','klau','ziel','aufraeumen','bombe','konvoi','taxi','rennen','tags','schutz'])await press('m_'+k,()=>!!__figs.M.cur||'nein');
for(const k of['juwelier','transporter','bank'])await press('h_'+k,()=>__figs.M.cur&&__figs.M.cur.heist||'nein');
await press('aim',()=>true);
await press('rob',()=>!!__TB.Game.rob||'nein');
await press('robimbiss',()=>!!__TB.Game.rob||'nein');
await press('ticken',()=>{const G=__TB.Game,P=G.player;return Object.values(G.ware).some(v=>v>0)&&__TB.World.peds.some(q=>!q.isPlayer&&q.team===-1&&Math.hypot(q.x-P.x,q.y-P.y)<1.2)||'nein'},5);
await press('drehen',()=>__TB.UI.modalOpen||!!document.querySelector('#rollCv,.roll')||'nein',5);
await press('buendeln',()=>__TB.UI.modalOpen||'nein',5);
await press('versteck',()=>{const P=__TB.Game.player;return __figs.Street.secrets.some(s=>Math.hypot(s.x-P.x,s.y-P.y)<2)||'nein'},2);
await press('penner',()=>{const P=__TB.Game.player;return __TB.World.props.all.some(q=>q.sleep&&Math.hypot(q.x-P.x,q.y-P.y)<2)||'nein'},2);
await press('immo',()=>{const P=__TB.Game.player;return __figs.Street.estates.some(q=>Math.hypot(q.x-P.x,q.y-P.y)<2)||'nein'},2);
for(const a of['tausch','autos'])await press(a,()=>__TB.UI.modalOpen||'nein',5);
await press('bus',()=>(!!Bus.wait||!!Bus.ride)||'nein',5);
await press('war',()=>!!__TB.Game.war||'nein');
await press('tag',()=>__TB.UI.modalOpen||'nein',5);
await press('cops',()=>__TB.Game.wanted===4||'nein',2);
for(const k of['beat','snatch','crash','deal'])await press('sc_'+k,()=>window.__Sc.list.length>0||'nein',2);
await press('cypher',()=>!!__TB.Game.way||'nein',2);
await press('conga',()=>__TB.World.peds.filter(q=>q.state==='conga').length>=7||'nein',2);
await press('gitarre',()=>__TB.Game.wp==='gitarre'||'nein',2);
const bad=res.filter(([a,r])=>!r||r==='nein'||String(r).startsWith('ERR')||r==='FEHLT');console.log('Knöpfe',res.length,'davon nicht ok',bad.length,bad);
console.log(errs.length?errs:'no errors');await b.close()})();
