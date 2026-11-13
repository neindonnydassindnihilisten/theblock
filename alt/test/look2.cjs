const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,6).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);
await p.screenshot({path:'test/m0-title.png'});
await p.click('#bPlay');await p.waitForTimeout(300);await p.screenshot({path:'test/m1-style.png'});
await p.click('[data-next="hair"]');await p.click('button:has-text("Fertig")');await p.waitForTimeout(300);
// Blackbook: sprühen
const box=await (await p.$('#bkPad')).boundingBox();
await p.click('.can[data-c="#2a78d6"]');await p.click('#bkFat');
await p.mouse.move(box.x+120,box.y+170);await p.mouse.down();
for(let i=0;i<40;i++){const a=i/6;await p.mouse.move(box.x+120+i*7,box.y+150+Math.sin(a)*70);await p.waitForTimeout(12)}
await p.waitForTimeout(700);await p.mouse.up();await p.click('#bkSkinny');await p.click('.can[data-c="#d12f2b"]');
await p.mouse.move(box.x+150,box.y+230);await p.mouse.down();await p.mouse.move(box.x+420,box.y+250,{steps:18});await p.mouse.up();await p.waitForTimeout(350);
await p.screenshot({path:'test/m2-book.png'});
await p.fill('#bkName','zoro');await p.click('button:has-text("Tag speichern")');await p.waitForTimeout(300);
await p.keyboard.press('Enter');await p.waitForTimeout(2200);
await p.screenshot({path:'test/m3-foot.png'});
console.log(await p.evaluate(()=>{const T=__TB;return{tag:!!T.Tag.cv,w:T.Tag.cv&&T.Tag.cv.width,name:T.Tag.name,hair:T.Style.look.hair,prof:T.Style.hasProfile}}));
// Tag setzen
await p.evaluate(()=>{const T=__TB,G=T.Game;const b=G.curBlock||T.World.blocks.list.find(x=>x.claim&&x.owner===-1);G.player.x=b.tag.x;G.player.y=b.tag.y;G.stepBlocks(1/60)});
await p.waitForTimeout(150);await p.keyboard.press('e');await p.waitForTimeout(300);
const d=await p.$('#duPad');console.log('duel',!!d);
if(d){const bx=await d.boundingBox();await p.mouse.move(bx.x+40,bx.y+40);await p.mouse.down();for(let y=30;y<bx.height-20;y+=26){await p.mouse.move(bx.x+bx.width-30,bx.y+y,{steps:9});await p.mouse.move(bx.x+30,bx.y+y+13,{steps:9})}await p.screenshot({path:'test/m4-duel.png'});await p.mouse.up();await p.waitForTimeout(1300)}
console.log(await p.evaluate(()=>({own:__TB.Game.ownedBy(3).length,modal:__TB.UI.modalOpen})));
await p.waitForTimeout(700);await p.screenshot({path:'test/m5-tagged.png'});
// Waffe + freies Sprühen
await p.mouse.move(800,300);await p.keyboard.down('x');await p.mouse.move(900,420,{steps:14});await p.waitForTimeout(250);await p.keyboard.up('x');
await p.mouse.move(420,520);await p.mouse.down();await p.waitForTimeout(450);await p.screenshot({path:'test/m6-shoot.png'});await p.mouse.up();
console.log(errs.slice(0,6).join('\n')||'no errors');await b.close()})()
