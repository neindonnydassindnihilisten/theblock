/* Neuer Look für Straßenkram: Telefon, Immobilienschild, Versteck, Fundsachen, Ladenschild – von oben und aus der Ego-Sicht (Bilder test/neu-*.png) */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const shots=[];
async function both(name,f){
 await p.evaluate(f);await p.evaluate(()=>{const G=__TB.Game;G.clock=13;G.wanted=0;G.heat=0;__TB.Render.z=__TB.Render.baseZoom*1.5;__TB.Render.snap&&__TB.Render.snap()});await step(4);await p.waitForTimeout(900);
 await p.screenshot({path:`test/neu-${name}-oben.png`});shots.push(`test/neu-${name}-oben.png`);
 await p.evaluate(()=>{FP.toggle();__TB.Game.paused=true;const[dx,dy]=window.__d||[0,-1];FP.yaw=Math.atan2(dy,dx);FP.pitch=-.05;const u=document.getElementById('fpui');if(u)u.style.visibility='hidden'});
 await p.waitForTimeout(2500);await p.screenshot({path:`test/neu-${name}-ego.png`});shots.push(`test/neu-${name}-ego.png`);
 await p.evaluate(()=>{__TB.Game.paused=false;FP.toggle();__TB.Render.z=__TB.Render.baseZoom});await p.waitForTimeout(300)}
await both('telefon',()=>{const G=__TB.Game,q=G.phones[2]||G.phones[0];G.player.x=q.x;G.player.y=q.y+3;window.__d=[0,-1];q.shake=0});
await both('immo',()=>{const S=__figs.Street,G=__TB.Game,e=S.estates[3]||S.estates[0];G.player.x=e.x;G.player.y=e.y+3;window.__d=[0,-1]});
await both('funde',()=>{const G=__TB.Game,P=G.player;const s=G.shops.find(s=>s.s==='kopier');P.x=s.x;P.y=s.y+6;const ks=['heal','armor','geld','ammo','dose','zettel','leben','zucker','roller','rausch','tape','platte','cd','flasche','pistole','kalasch','heft'];
 G.picksL=G.picksL.filter(k=>Math.hypot(k.x-P.x,k.y-P.y)>14);ks.forEach((k,i)=>G.picksL.push({x:P.x-3.5+(i%6)*1.4,y:P.y-1.4-Math.floor(i/6)*1.3,p:k,t:0}));window.__d=[0,-1]});
await both('laden',()=>{const G=__TB.Game,s=G.shops.find(s=>s.s==='waffen');G.player.x=s.x;G.player.y=s.y+3;window.__d=[0,-1]});
console.log(shots.join(' '));console.log(errs.length?errs:'no errors');await b.close()})();
