/* Gezeichneter Himmel und Boden in der Ego-Sicht: Blick eine lange Straße entlang, Tag, Abend, Nacht (Bild test/himmel.png) */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
/* Straßenfeld mit langer Sicht nach Osten suchen */
await p.evaluate(()=>{const L=__TB.World.L,G=__TB.Game,T=__TB.T;let best=null;
 for(let y=60;y<340;y+=3)for(let x=60;x<300;x+=3){if(L.get(x,y)!==T.ROAD)continue;let n=0;while(n<60&&L.get(x+n,y)===T.ROAD)n++;if(n>=40&&L.get(x,y-2)===T.ROAD===false){best={x,y};break}}
 if(best){G.player.x=best.x+.5;G.player.y=best.y+.5}G.wanted=0;G.heat=0});
const shots=[];
for(const [uhr,n] of [[13,'tag'],[20.3,'abend'],[23.5,'nacht']]){
 await p.evaluate(u=>{__TB.Game.clock=u},uhr);
 await p.evaluate(()=>{if(!FP.on)FP.toggle();__TB.Game.paused=true;FP.yaw=0;FP.pitch=.18;const u=document.getElementById('fpui');if(u)u.style.visibility='hidden'});
 await p.waitForTimeout(2600);await p.screenshot({path:`test/himmel-${n}.png`});shots.push(`test/himmel-${n}.png`);
 await p.evaluate(()=>{FP.toggle();__TB.Game.paused=false});await p.waitForTimeout(300)}
console.log(shots.join(' '),errs.length?errs:'no errors');await b.close()})();
