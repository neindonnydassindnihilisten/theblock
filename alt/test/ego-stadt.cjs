/* Ego-Sicht im Kiez mit den Körpern der Draufsicht: AT="x,y,grad;..." UHR=13 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
await p.evaluate(()=>FP.toggle());await p.waitForTimeout(2500);
const spots=(process.env.AT||'137,62,0;137,62,90;120,66,200;108,143,270').split(';').map(s=>s.split(',').map(Number)),U=+(process.env.UHR||13),N=process.env.NAME||'ego-stadt';let i=0;
for(const[x,y,g]of spots){await p.evaluate(([x,y,g,U])=>{const G=__TB.Game,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.clock=U;FP.yaw=g*Math.PI/180;FP.pitch=.12},[x,y,g,U]);await p.waitForTimeout(2500);await p.screenshot({path:`test/${N}-${++i}.png`})}
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
