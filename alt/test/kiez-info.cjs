/* Kurzinfo: Blöcke, Besitzer, Läden, Treffpunkte im Kiez (kein Bild) */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1200,height:800}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const W=__TB.World,L=W.L,G=__TB.Game;const own={};for(const b of W.blocks.list)if(b.claim)own[b.owner]=(own[b.owner]||0)+1;
 return JSON.stringify({bloecke:W.blocks.list.length,beansprucht:W.blocks.list.filter(b=>b.claim).length,besitzer:own,treffpunkte:G.hangouts.length,laeden:L.obj.filter(o=>o.k==='shop').map(o=>o.s+'@'+o.x+','+o.y),immobilien:(__TB.Street&&__TB.Street.estates||[]).length,verstecke:(__TB.Street&&__TB.Street.secrets||[]).length})}));
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
