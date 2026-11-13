const {chromium,devices}=require('playwright');(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);
await p.click('#bEdit');await p.waitForTimeout(400);
await p.evaluate(()=>{const E=__TB.Editor;E.cam.z=30});await p.waitForTimeout(100);
const drag=async(x0,y0,x1,y1)=>{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move((x0+x1)/2,(y0+y1)/2,{steps:4});await p.mouse.move(x1,y1,{steps:4});await p.mouse.up()};
// Straßenquadrat mit Linien (Standard: Pinsel, Linie wählen)
await p.click('[data-t="road"]');await p.click('[data-s="line"]');
await drag(300,150,1000,150);await drag(300,650,1000,650);await drag(300,150,300,650);await drag(1000,150,1000,650);await drag(640,150,640,650);
await p.waitForTimeout(150);
await p.click('[data-t="walk"]');await p.click('[data-s="rect"]');await drag(340,190,600,610);await drag(680,190,960,610);
await p.click('[data-t="build"]');await drag(380,240,560,400);await drag(720,260,900,420);await drag(720,470,900,570);
await p.click('[data-t="revier"]');await p.waitForTimeout(100);
await p.selectOption('#eGang','0');await p.mouse.click(450,500);
await p.selectOption('#eGang','1');await p.mouse.click(800,440);
await p.click('[data-t="phone"]');await p.mouse.click(360,500);
await p.click('[data-t="shop"]');await p.mouse.click(420,540);
await p.click('[data-t="start"]');await p.mouse.click(500,520);
await p.click('[data-t="grass"]');await p.click('[data-s="brush"]');await drag(240,300,240,420);
await p.mouse.move(700,700);
await p.waitForTimeout(400);
await p.screenshot({path:'test/s8-editor.png'});
console.log(await p.evaluate(()=>{const E=__TB.Editor;return{blocks:__TB.World.blocks.list.filter(b=>b.claim).map(b=>[b.tiles.length,b.owner]),objs:E.L.obj.length,spawn:E.L.spawn,undo:E.undoS.length}}));
await p.click('#edTest');await p.waitForTimeout(800);
await p.screenshot({path:'test/s9-test.png'});
console.log(await p.evaluate(()=>{const G=__TB.Game;return{mode:__TB.UI.mode,run:G.running,paused:G.paused,lanes:__TB.World.lanes.keys.length,cars:__TB.World.cars.length,peds:__TB.World.peds.length}}));
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.screenshot({path:'test/s10-pause.png'});
await p.click('button:has-text("Zurück zum Editor")');await p.waitForTimeout(300);
const rt=await p.evaluate(()=>{const T=__TB,E=T.Editor,c=T.encodeLevel(E.L),D=T.decodeLevel(c);return{len:c.length,same:D.t.every((v,i)=>v===E.L.t[i]),mode:T.UI.mode}});console.log(rt);
await p.click('#edShare');await p.waitForTimeout(200);await p.screenshot({path:'test/s11-share.png'});
await p.click('#modal button:has-text("Schließen")');
await p.click('#edSave');await p.waitForTimeout(100);await p.click('#edBack');await p.waitForTimeout(500);
await p.click('#bGal');await p.waitForTimeout(400);await p.screenshot({path:'test/s12-gal.png'});
console.log(errs.slice(0,8).join('\n')||'no errors');
// Telefon
const ctx=await b.newContext({...devices['iPhone 13'],hasTouch:true});
const q=await ctx.newPage();q.on('pageerror',e=>errs.push('PHONE '+e.message));
await q.goto('file:///home/claude/theblock/alt/dist/test.html');await q.waitForTimeout(900);
await q.screenshot({path:'test/s13-phone-title.png'});
await q.evaluate(()=>{__TB.Style.hasProfile=true});await q.tap('#bPlay');await q.waitForTimeout(300);await q.screenshot({path:'test/s14-phone-intro.png'});
await q.tap('text=Los geht es');await q.waitForTimeout(1500);await q.screenshot({path:'test/s15-phone-play.png'});
console.log(await q.evaluate(()=>({touch:__TB.Input.touch,scroll:document.documentElement.scrollWidth,w:innerWidth,hidden:document.querySelector('#touch').hidden})));
console.log(errs.slice(0,8).join('\n')||'no errors');
await b.close();})()
