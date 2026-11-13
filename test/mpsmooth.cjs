/* Wie ruckelig sieht der Gast die Stadt bei 120 ms Laufzeit und 120 ms Schwankung? */
const {chromium}=require('playwright');const fs=require('fs');const MOCK=fs.readFileSync(__dirname+'/mockroom.js','utf8');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1000,height:640}});
await ctx.addInitScript(`try{localStorage.setItem('mockLat','120');localStorage.setItem('mockJit','120')}catch(e){}`);await ctx.addInitScript(MOCK);const errs=[];
const open=async t=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(t+' '+e.message));await p.goto('http://127.0.0.1:8765/test.html');await p.waitForTimeout(600);await p.evaluate(()=>{__TB.Style.hasProfile=true});return p};
const A=await open('H'),B=await open('G');
await A.click('#bMulti');await A.waitForSelector('#mpName');await A.click('#modal button:has-text("Runde eröffnen")');await A.waitForTimeout(800);
await B.click('#bMulti');await B.waitForSelector('#mpList button[data-c]',{timeout:8000});await B.click('#mpList button[data-c]');
await B.waitForFunction(()=>__Net.client&&__TB.UI.mode==='play',null,{timeout:15000});await B.waitForTimeout(2500);
const r=await B.evaluate(()=>new Promise(res=>{const N=__Net,track=new Map();let f=0;const jumps=[];const t0=performance.now();
 const tick=()=>{f++;for(const p of N.peds.values()){if(p.dead)continue;const o=track.get(p);if(o){const d=Math.hypot(p.x-o.x,p.y-o.y);if(o.d!==undefined)jumps.push(Math.abs(d-o.d));track.set(p,{x:p.x,y:p.y,d})}else track.set(p,{x:p.x,y:p.y})}
  if(performance.now()-t0<4000)requestAnimationFrame(tick);else{jumps.sort((a,b)=>a-b);res({frames:f,peds:N.peds.size,cars:N.cars.size,p50:+jumps[jumps.length>>1].toFixed(4),p99:+jumps[Math.floor(jumps.length*.99)].toFixed(4),delay:+N.dl.toFixed(3),rate:+N.rate.toFixed(1),max:__mockStats.max})}};requestAnimationFrame(tick)}));
const hm=await A.evaluate(()=>({peds:__TB.World.peds.length,max:__mockStats.max}));
console.log('gast',r,'host',hm);console.log(errs.length?errs.join('\n'):'no errors');await b.close()})();
