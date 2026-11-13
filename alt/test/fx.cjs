/* Gezeichnete Effekte: Explosion, Flammen, Rauch, Spuren am Boden (Bild test/neu-fx.png) */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{const G=__TB.Game,P=G.player;G.shield=1e9;G.clock=13;
 const x=P.x,y=P.y-2;window.explosion(x+3,y,2.2,0,-1);window.explosion(x-3,y+1,1.4,0,-1,true);for(let k=0;k<6;k++)window.addFlame(x-3+k*.4,y+2.5,9,-1);
 for(let k=0;k<4;k++)Fx.smoke(x+1+k*.5,y-1.5,1.4);__TB.World.chunks.mark(x-1,y+3,{k:'ink',r:16,s:5,c:'#d6339a'});__TB.World.chunks.mark(x+1.5,y+3,{k:'glass',s:7});__TB.World.chunks.mark(x+4,y+2.5,{k:'scorch',r:40,s:3});__TB.World.chunks.mark(x+6,y,{k:'rub',r:40,s:9})});
for(let i=0;i<10;i++)await p.evaluate(()=>{for(let j=0;j<2;j++)__TB.Game.step(1/60)});
await p.waitForTimeout(300);await p.screenshot({path:'test/neu-fx.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
