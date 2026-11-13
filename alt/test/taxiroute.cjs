/* Taxi-Strecken: von der Mitte zu jedem Viertel, Zeit bis zur Ankunft (ohne Spielerfahrt) */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const res=await p.evaluate(()=>{const W=__TB.World,G=__TB.Game,X=__figs.Taxi,out=[];
 for(const v of Viertel.list()){const c=W.cars.find(c=>c.ai==='traffic'&&c.driver&&c.type!=='bus'&&c.type!=='truck');if(!c){out.push(v.name+': kein Auto');continue}
  const q=X.snap(v.cx,v.cy);c.keep=true;X.send(c,q.x,q.y,3.2);c.taxi.fast=true;G.player.x=c.x;G.player.y=c.y;let t=0,ok=false,max=0;
  for(let i=0;i<60*100;i++){G.player.x=c.x;G.player.y=c.y+1.5;G.step(1/60);if(c.taxi&&c.taxi.stop){ok=true;t=i/60;break}if(c.dead||!c.driver)break}
  out.push(`${v.name}: ${ok?Math.round(t)+' s':'NICHT angekommen ('+Math.round(Math.hypot(c.x-q.x,c.y-q.y))+' weg)'}`);c.taxi=null;c.ai='traffic';c.keep=false}
 return out});
console.log(res.join('\n'));console.log(errs.length?errs:'no errors');await b.close()})();
