/* Eklige Hände in der Ego-Sicht: dieselbe Waffe sauber und verwahrlost, dazu Lenkrad, Knie und Rauchen */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>FP.toggle());await p.waitForTimeout(2500);
const set=async(w,d)=>{await p.evaluate(([w,d])=>{const G=__TB.Game;G.wp=w;FP.hwp=w;FP.hswap=0;FP.kick=0;FPH.dreck=d;FPH.tick=()=>{}},[w,d]);await p.waitForTimeout(600)};
for(const w of ['pistole','baseball','messer','faust']){for(const d of [0,.45,1]){await set(w,d);await p.screenshot({path:`test/eklig-${w}-${Math.round(d*100)}.png`})}}
const r=await p.evaluate(()=>({meta:Object.keys(FPH.img).filter(k=>/_eklig$/.test(k)).length,loaded:Object.keys(FPH.img).filter(k=>/_eklig$/.test(k)&&FPH.has(k)).length}));console.log(JSON.stringify(r));
console.log(errs.length?errs:'no errors');await b.close()})();
