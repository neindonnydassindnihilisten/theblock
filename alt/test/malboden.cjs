/* Test-Viertel (V56): gemalter Boden im Kiez, Screenshots von oben (3 Stellen) und Ego */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1400,height:830}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(500);
const spots=(process.env.AT||'236,198;248,214;232,226').split(';').map(s=>s.split(',').map(Number));let i=0;
for(const[x,y]of spots){await p.evaluate(([x,y])=>{const G=__TB.Game,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.clock=13},[x,y]);await p.waitForTimeout(2200);await p.screenshot({path:`test/mal-${++i}.png`})}
await p.evaluate(()=>{const P=__TB.Game.player;P.x=242.5;P.y=200.5;P.a=Math.PI/2});await p.keyboard.press('KeyO');await p.waitForTimeout(3500);await p.screenshot({path:'test/mal-ego.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
