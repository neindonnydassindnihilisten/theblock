/* Schusswaffen in der Ego-Sicht: Lage, Mündungsfeuer an der Laufmündung, Leuchtspur zum Fadenkreuz (je Waffe in Ruhe und beim Schuss) */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{FP.toggle();const G=__TB.Game;for(const w of ['pistole','revolver','mp','kalasch','sniper','flinte','abgesaegt','rakete','flamme','blitz']){G.ammo=G.ammo||{};}});await p.waitForTimeout(2500);
const ws=['pistole','revolver','mp','kalasch','sniper','flinte','abgesaegt','rakete','flamme','blitz'];
for(const w of ws){await p.evaluate(w=>{const G=__TB.Game;G.wp=w;FP.hwp=w;FP.hswap=0;FP.kick=0;FP.kickHold=0},w);await p.waitForTimeout(500);
 await p.evaluate(()=>{FP.kickHold=1;FP.lastCd=99;__TB.Game.player.cd=0});await p.waitForTimeout(300);await p.screenshot({path:`test/waffe-${w}.png`})}
console.log(errs.length?errs:'no errors');await b.close()})();
