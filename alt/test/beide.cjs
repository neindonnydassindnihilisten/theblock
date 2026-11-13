/* Dieselbe Stelle von oben und aus der Ego-Sicht (Häuser sollen gleich aussehen) */
const {chromium}=require('playwright');const ks=(process.argv[2]||'altstadt,kiez,china').split(',');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2000);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(600);
for(const k of ks){
 const ok=await p.evaluate(([k,UHR])=>{const d=Viertel.list().find(v=>v.k===k);if(!d)return false;const G=__TB.Game,Lv=__TB.World.L,T=__TB.T;
  let best=null,bd=1e9;for(let y=Math.floor(d.cy)-40;y<d.cy+40;y++)for(let x=Math.floor(d.cx)-40;x<d.cx+40;x++){if(Lv.get(x,y)!==T.WALK)continue;const v=Viertel.at(x,y);if(!v||v.k!==k)continue;
   /* Haus genau nördlich, Straße frei südlich */
   if(Lv.get(x,y-1)!==T.BUILD||Lv.get(x+1,y-1)!==T.BUILD||Lv.get(x-1,y-1)!==T.BUILD)continue;const dd=Math.hypot(x-d.cx,y-d.cy);if(dd<bd){bd=dd;best={x,y}}}
  if(!best)return false;const P=G.player;P.x=best.x+.5;P.y=best.y+1.6;G.wanted=0;G.heat=0;G.clock=UHR;window.__b=best;return true},[k,+(process.env.UHR||13)]);
 if(!ok){console.log('kein Platz',k);continue}
 await p.waitForTimeout(1200);await p.screenshot({path:`test/beide-${k}-oben${process.env.UHR?'-n':''}.png`});
 await p.evaluate(()=>{FP.toggle();__TB.Game.paused=true;FP.yaw=-Math.PI/2;FP.pitch=.18;const u=document.getElementById('fpui');if(u)u.style.visibility='hidden'});
 await p.waitForTimeout(2500);await p.screenshot({path:`test/beide-${k}-ego${process.env.UHR?'-n':''}.png`});
 await p.evaluate(()=>{__TB.Game.paused=false;FP.toggle()});await p.waitForTimeout(400)}
console.log(errs.length?errs:'no errors');await b.close()})();
