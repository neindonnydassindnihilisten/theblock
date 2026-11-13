const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);
await p.evaluate(()=>{const S=__TB.Style;S.hasProfile=true;S.look.kit=__figs.KIT.def();S.look.kit.sag=.8;S.look.kit.c.jacket='#ef8a17';S.look.kit.hair='hair_cornrows'});
await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(400);
await p.evaluate(()=>{const G=__TB.Game;G.money=2360;__figs.KIT.apply(__TB.Style.look);G.player.fig=__TB.Style.look});
await p.waitForTimeout(600);await p.screenshot({path:'test/v8-fuss.png'});
await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;const c=W.cars.find(k=>!k.dead&&k.d.nitro)||W.cars.find(k=>!k.dead);P.x=c.x;P.y=c.y;G.enterCar(c)});
await p.keyboard.press('Digit2');await p.keyboard.down('KeyW');await p.keyboard.down('KeyA');await p.waitForTimeout(900);await p.screenshot({path:'test/v8-auto.png'});await p.keyboard.up('KeyW');await p.keyboard.up('KeyA');
console.log(errs.length?errs:'no errors');await b.close()})()
