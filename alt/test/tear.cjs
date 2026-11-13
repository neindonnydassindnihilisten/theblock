/* Speichern: Seite reißt ab, Reste am Leimrand */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(500);
await p.screenshot({path:'test/t0-leimrand.png',clip:{x:0,y:0,width:1200,height:200}});
await p.evaluate(()=>{const G=__TB.Game;G.money=99999;const s=G.shops.find(k=>k.s==='kopier');G.player.x=s.x;G.player.y=s.y});await p.waitForTimeout(200);
const save=async(shot)=>{await p.keyboard.press('e');await p.waitForTimeout(300);await p.click('.slip .btn.pri, .modal .btn.pri');if(shot){await p.waitForTimeout(250);await p.screenshot({path:'test/t1-reisst.png'});await p.waitForTimeout(450);await p.screenshot({path:'test/t2-faellt.png'})}await p.waitForTimeout(1400)};
await save(true);for(let i=0;i<6;i++)await save(false);
const st=await p.evaluate(()=>({tears:__TB.Game.tears,money:__TB.Game.money}));console.log(st);
await p.screenshot({path:'test/t3-reste.png',clip:{x:0,y:0,width:1200,height:200}});
console.log(errs.length?errs:'no errors');await b.close()})()
