/* Gezeichnete Leute: Passanten (normal und eklig), Crews, Bosse, Bullen in einer Reihe, Draufsicht und Ego-Sicht */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const info=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player,L=W.L,T=__TB.T,F=__figs;
 let best=null;for(let y=150;y<260&&!best;y++)for(let x=100;x<300;x++){let ok=true;for(let k=0;k<30&&ok;k++)for(let d=-2;d<=3&&ok;d++)if(L.get(x+k,y+d)!==T.ROAD&&L.get(x+k,y+d)!==T.WALK)ok=false;if(ok){best={x,y};break}}
 if(!best)return 'keine Fläche';
 W.cars.length=0;W.peds.length=0;W.peds.push(P);
 const figs=[...F.CIVFIG.map(c=>c.fig),...(F.CIVFIG_E||[]).map(c=>c.fig),...F.CREWFIG.map(t=>t[0]),...F.CREWFIG.map(t=>t[1]),...F.BOSSFIG,...F.COPFIG.slice(0,2)];
 const seen=new Set(),uniq=figs.filter(f=>{const k=f.img||JSON.stringify(f);if(seen.has(k))return false;seen.add(k);return true});
 let x=best.x+1,row=0;uniq.forEach((f,i)=>{const q=__TB.makePed(best.x+1+(i%16)*1.15,best.y+.2+Math.floor(i/16)*2.2,-1,{color:'#000',state:'idle',keep:true});q.fig=f;q.a=Math.PI/2;q.speed=0;q.state='idle';q.ai=null;W.peds.push(q)});
 P.x=best.x-3;P.y=best.y+1;G.clock=13;window.__row=best;return {best,n:uniq.length,imgs:uniq.map(f=>f.img)}});
console.log(JSON.stringify(info));
await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Render.zoomT=1.5});await p.waitForTimeout(900);await p.screenshot({path:'test/leute-oben.png'});
await p.evaluate(()=>{FP.toggle();const P=__TB.Game.player,r=window.__row;P.x=r.x0!==undefined?r.x0:r.x+4;P.y=r.y+5.5;FP.yaw=-Math.PI/2+.1;FP.pitch=0});await p.waitForTimeout(1500);await p.screenshot({path:'test/leute-ego1.png'});
await p.evaluate(()=>{const P=__TB.Game.player,r=window.__row;P.x=r.x+12;P.y=r.y+5.5;FP.yaw=-Math.PI/2});await p.waitForTimeout(1200);await p.screenshot({path:'test/leute-ego2.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
