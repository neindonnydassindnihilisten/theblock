/* Waffen mit Bildern: Hehler, HUD, in der Hand, Waffenrad */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(500);
await p.evaluate(()=>{const G=__TB.Game;G.money=99999;const s=G.shops.find(k=>k.s==='waffen');G.player.x=s.x;G.player.y=s.y});await p.waitForTimeout(200);
await p.keyboard.press('e');await p.waitForTimeout(400);await p.screenshot({path:'test/w1-hehler.png'});
await p.click('.shoprow[data-k="kalasch"]');await p.waitForTimeout(200);await p.click('.shoprow[data-k="baseball"]');await p.waitForTimeout(200);await p.click('.shoprow[data-k="sniper"]');await p.waitForTimeout(200);await p.click('.shoprow[data-k="kalasch"]');await p.waitForTimeout(200);
await p.click('.slip .btn.pri, .modal .btn.pri');await p.waitForTimeout(300);
// Gangs mit Waffen in der Nähe aufstellen, Zoom rein
await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;__TB.Render.z*=2.2;P.x+=3;P.y+=0;const ws=['kalasch','revolver','baseball','abgesaegt','machete','sniper'];let i=0;for(const q of W.peds){if(q.isPlayer||q.dead||q.car||i>=ws.length)continue;q.x=P.x-3+i*1.3;q.y=P.y+1.6;q.wp=ws[i];q.state='fight';q.vx=q.vy=0;q.target=null;q.a=-1.57+(i%2?3.14:0)*0;q.team=i%3;i++}G.wp='kalasch'});
await p.mouse.move(900,300);await p.waitForTimeout(500);await p.screenshot({path:'test/w2-hand.png'});
await p.mouse.move(600,380);await p.mouse.down({button:'right'});await p.waitForTimeout(400);await p.screenshot({path:'test/w3-rad.png'});await p.mouse.up({button:'right'});
// Schießen mit Scharfschützengewehr, Nahkampf mit Schläger
const r=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;const v=W.peds.find(q=>!q.isPlayer&&!q.dead&&!q.car);v.x=P.x+.7;v.y=P.y;v.hp=100;const h0=v.hp;fireWeaponExport(P,'baseball',0,P.x,P.y,P);const h1=v.hp;v.x=P.x+8;v.y=P.y;fireWeaponExport(P,'sniper',0,P.x+.3,P.y,P);for(let i=0;i<40;i++)G.step(1/60);return{baseball:h0-h1,sniperHp:Math.round(v.hp),dead:v.dead}});
console.log(r);console.log(errs.length?errs:'no errors');await b.close()})()
