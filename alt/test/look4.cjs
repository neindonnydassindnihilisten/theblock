/* Bildschirmfotos für den Stil-Durchgang */
const {chromium}=require('playwright');const tag=process.argv[2]||'a';(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1600);await p.screenshot({path:`test/st-${tag}-title.png`});
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(200);
await p.evaluate(()=>{const G=__TB.Game,W=__TB.World;const s=G.shops.find(k=>k.s==='waffen');G.player.x=s.x+1.5;G.player.y=s.y+1.2;__TB.Render.snap();for(let i=0;i<120;i++)G.step(1/60)});await p.waitForTimeout(800);await p.screenshot({path:`test/st-${tag}-shop.png`});
await p.evaluate(()=>{const G=__TB.Game,W=__TB.World;const kb=W.blocks.list.find(b=>b.claim&&b.owner===0);G.player.x=kb.tag.x+3;G.player.y=kb.tag.y+2;__TB.Render.snap();for(let i=0;i<200;i++)G.step(1/60)});await p.waitForTimeout(800);await p.screenshot({path:`test/st-${tag}-hood.png`});
await p.keyboard.press('Escape');await p.waitForTimeout(400);await p.screenshot({path:`test/st-${tag}-pause.png`});
console.log(errs.length?errs.join('\n'):'no errors');await b.close()})()
