const {chromium,devices}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,6).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);
await p.screenshot({path:'test/n0-title.png'});
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(250);await p.keyboard.press('Enter');await p.waitForTimeout(400);
// Cypher ansehen
await p.evaluate(()=>{const T=__TB,G=T.Game;const c=G.cyphers[0];G.player.x=c.x+15;G.player.y=c.y;T.Render.snap();window.__c=c});
await p.waitForTimeout(700);
await p.evaluate(()=>{const T=__TB,G=T.Game,c=__c;G.player.x=c.x+2.4;G.player.y=c.y+2;T.Render.snap()});
await p.waitForTimeout(500);await p.screenshot({path:'test/n1-cypher.png'});
console.log('cypher',await p.evaluate(()=>({n:__TB.Game.cyphers.length,active:__c.active,mem:__c.mem.length})));
// Crew-Treffpunkt von weitem
await p.evaluate(()=>{const T=__TB,G=T.Game,h=G.hangouts.find(k=>k.b.owner===0);G.player.x=h.x+16;G.player.y=h.y+1;T.Render.snap();window.__h=h});
await p.waitForTimeout(800);
await p.evaluate(()=>{const T=__TB,G=T.Game,h=__h;G.player.x=h.x+2.6;G.player.y=h.y+2.4;T.Render.snap()});
await p.waitForTimeout(500);await p.screenshot({path:'test/n2-kings.png'});
console.log('hang',await p.evaluate(()=>({active:__h.active,mem:__h.mem.length})));
await p.evaluate(()=>{const T=__TB,G=T.Game;G.player.hp=100;const c=T.World.cars.find(k=>k.ai==='traffic');G.player.x=c.x;G.player.y=c.y-1;T.Render.snap();G.wp='flinte';G.inv.flinte=20});await p.mouse.move(300,300);await p.mouse.down();await p.waitForTimeout(350);await p.screenshot({path:'test/n3-flinte.png'});await p.mouse.up();
console.log(errs.join('\n')||'no errors');
const ctx=await b.newContext({...devices['iPhone 13'],hasTouch:true});const q=await ctx.newPage();q.on('pageerror',e=>errs.push('PHONE '+e.message));
await q.goto('file:///home/claude/theblock/alt/dist/test.html');await q.waitForTimeout(800);await q.screenshot({path:'test/n4-phone-title.png'});
await q.tap('#bPlay');await q.waitForTimeout(300);await q.screenshot({path:'test/n5-phone-style.png'});
await q.tap('button:has-text("Fertig")');await q.waitForTimeout(300);await q.screenshot({path:'test/n6-phone-book.png'});
console.log(await q.evaluate(()=>({sw:document.documentElement.scrollWidth,w:innerWidth})));
console.log(errs.join('\n')||'no errors');await b.close()})()
