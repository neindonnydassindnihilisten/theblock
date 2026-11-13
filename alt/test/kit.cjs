const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const vp=process.argv[2]==='phone'?{width:390,height:780}:{width:1200,height:820};
const p=await b.newPage({viewport:vp});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1200);
const pre=process.argv[2]==='phone'?'kp':'k';
await p.click('#bPlay');await p.waitForTimeout(600);
// eventuelles Intro wegklicken, bis der Designer offen ist
for(let i=0;i<4&&!(await p.$('#kPrev'));i++){const btn=await p.$('.modal .btn.pri, .slip .btn.pri');if(btn)await btn.click();await p.waitForTimeout(500)}
await p.screenshot({path:`test/${pre}1-designer.png`});
await p.click('[data-cat="hair"]');await p.waitForTimeout(200);
const parts=await p.$$('.kitpart');await parts[5].click();await p.waitForTimeout(200);
await p.click('[data-col="#d12f2b"]');await p.waitForTimeout(200);
await p.click('[data-cat="jacket"]');await p.waitForTimeout(200);const pj=await p.$$('.kitpart');await pj[1].click();await p.click('[data-col="#f2c53d"]');await p.waitForTimeout(200);
await p.click('[data-cat="pants"]');await p.waitForTimeout(200);await p.$eval('#kSag',e=>{e.value=100;e.dispatchEvent(new Event('input'))});await p.waitForTimeout(200);
await p.screenshot({path:`test/${pre}2-parts.png`});
await p.click('#kPaint');await p.waitForTimeout(300);
const box=await (await p.$('#kDraw')).boundingBox();
const line=async(pts,col,w)=>{await p.click(`[data-pc="${col}"]`);if(w)await p.click(`[data-pw="${w}"]`);await p.mouse.move(box.x+pts[0][0]*box.width,box.y+pts[0][1]*box.height);await p.mouse.down();for(const[x,y]of pts.slice(1))await p.mouse.move(box.x+x*box.width,box.y+y*box.height,{steps:8});await p.mouse.up()};
// Zickzack-Haare oben auf den Kopf
const z=[];for(let i=0;i<=14;i++)z.push([.32+i*.026,i%2?.05:.12]);await line(z,'#7fd3e0','6');
await line([[.36,.25],[.42,.27],[.5,.26],[.58,.27],[.64,.25]],'#26262a','3');
await line([[.42,.62],[.5,.58],[.58,.62]],'#e0559b','6');
await p.waitForTimeout(200);await p.screenshot({path:`test/${pre}3-paint.png`});
await p.click('#kCopy');await p.waitForTimeout(200);
await p.click('#kPaint');await p.waitForTimeout(300);await p.screenshot({path:`test/${pre}4-done.png`});
await p.click('.modal .btn.pri, .slip .btn.pri');await p.waitForTimeout(600);
const st=await p.evaluate(()=>({img:__TB.Style.look.img,kit:!!__TB.Style.look.kit,draw:(__TB.Style.look.kit.draw||'').length}));console.log(st);
// Blackbook überspringen
const later=await p.$('text=Später');if(later)await later.click();await p.waitForTimeout(1500);
for(let i=0;i<3;i++){const btn=await p.$('.modal .btn.pri');if(btn){await btn.click();await p.waitForTimeout(400)}}
await p.evaluate(()=>{const R=__TB.Render;if(R.cam)R.cam.zoom=2.2});await p.waitForTimeout(500);
await p.keyboard.down('ArrowDown');await p.waitForTimeout(500);await p.keyboard.up('ArrowDown');await p.waitForTimeout(300);
await p.screenshot({path:`test/${pre}5-game.png`});
console.log(errs.length?errs:'no errors');await b.close()})()
