/* Kiez: Ego-Sicht an ein paar Stellen, Tag und Nacht – AT="x,y,winkel;..." */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1400,height:830}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const spots=(process.env.AT||'60,66,0;130,62,1.57;100,120,3.1').split(';').map(s=>s.split(',').map(Number));let i=0;
for(const[x,y,a]of spots){for(const clock of[13,23]){await p.evaluate(([x,y,a,c])=>{const G=__TB.Game,P=G.player;P.x=x+.5;P.y=y+.5;P.a=a;G.wanted=0;G.clock=c;if(!window.FP.on)window.FP.toggle();},[x,y,a,clock]);await p.waitForTimeout(2500);await p.screenshot({path:`test/kiezego-${++i}.png`})}}
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
