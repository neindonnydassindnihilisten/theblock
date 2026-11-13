/* V21: Bausteine aus dem Update des Kollegen – Straßenbäume, helle Kreuzungen, Gehweg, Tags nur an Wänden, Crew-Farbtheme */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const info=await p.evaluate(()=>{const G=__TB.Game,L=__TB.World.L,P=G.player,T=__figs.T,isR=__figs.isRoadT;
 const cross=(x,y)=>L.get(x,y)===T.ROAD&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>isR(L.get(x+a,y+b)));
 /* Stelle mit Straßenbaum und Kreuzung in der Nähe, nah am Start */
 let best=null,bd=1e9;for(const i of L.stree){const x=i%L.w,y=(i/L.w)|0;let c=0;for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++)if(cross(x+a,y+b))c++;if(!c)continue;const d=Math.hypot(x-P.x,y-P.y);if(d<bd){bd=d;best={x,y}}}
 P.x=best.x+2.5;P.y=best.y+1.5;G.clock=13;return {trees:L.stree.size,at:best,theme:getComputedStyle(document.documentElement).getPropertyValue('--crew')}});
console.log(info);await step(90);await p.waitForTimeout(400);await p.screenshot({path:'test/v21-1-strasse.png'});
/* Bodenschriftzüge: Doodles ohne Text */
const ground=await p.evaluate(()=>typeof groundTag);console.log('groundTag gibt es noch (wird nicht mehr aufgerufen):',ground);
/* Theme: Kings-Farben setzen und zurück */
const th=await p.evaluate(()=>{window.Theme.apply(0);const a=getComputedStyle(document.documentElement).getPropertyValue('--crew').trim();window.Theme.apply(3);const c=getComputedStyle(document.documentElement).getPropertyValue('--crew').trim();return [a,c]});console.log('Theme Kings/eigene Crew:',th);
await p.evaluate(()=>{window.Theme.apply(0);__TB.UI.bag&&__TB.UI.bag()});await p.waitForTimeout(400);await p.screenshot({path:'test/v21-2-theme.png'});
await p.evaluate(()=>{__TB.UI.closeModal&&__TB.UI.closeModal();window.Theme.apply(3)});
console.log(errs.length?errs:'no errors');await b.close()})();
