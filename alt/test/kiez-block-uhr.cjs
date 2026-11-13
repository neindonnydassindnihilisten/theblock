/* Kiez: Blöcke von Hand von oben, herausgezoomt (ZOOM) – AT="x,y;x,y" */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const Z=+(process.env.ZOOM||30),spots=(process.env.AT||'56,87;88,53').split(';').map(s=>s.split(',').map(Number));let i=0;
for(const[x,y]of spots){await p.evaluate(([x,y,Z,U])=>{const G=__TB.Game,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.clock=U;__TB.Render.baseZoom=Z;__TB.Render.minZoom=Z*.9;__TB.Render.snap()},[x,y,Z,+(process.env.UHR||13)]);await p.waitForTimeout(3000);await p.screenshot({path:`test/kiezblock-${++i}.png`})}
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
