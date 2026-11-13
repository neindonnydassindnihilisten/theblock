/* Boden-Probe (V55): je Viertel eine Stelle mit Straße und Gehweg (Altstadt: Platz), Screenshot test/bp-<viertel>.png */
const {chromium}=require('playwright');const only=process.argv[2];(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:830}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(600);
const L=await p.evaluate(()=>Viertel.list().map(d=>({k:d.k,name:d.name,cx:d.cx,cy:d.cy})));const seen=new Set();
for(const d of L){if(only&&d.k!==only)continue;if(seen.has(d.k))continue;seen.add(d.k);
 const ok=await p.evaluate(d=>{const G=__TB.Game,W=__TB.World,P=G.player,Lv=W.L,T=__TB.T;let best=null,bs=-1;
  for(let y=Math.floor(d.cy)-40;y<d.cy+40;y+=2)for(let x=Math.floor(d.cx)-40;x<d.cx+40;x+=2){const v=Viertel.at(x,y);if(!v||v.k!==d.k)continue;if(Lv.get(x,y)!==T.WALK)continue;
   let w=0,r=0,b=0;for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const t=Lv.get(x+a,y+c);if(t===T.WALK)w++;else if(t===T.ROAD)r++;else if(t===T.BUILD)b++}
   const s=d.k==='altstadt'?w-b:Math.min(w,r)*2-b;if(s>bs){bs=s;best={x,y}}}
  if(!best)return false;P.x=best.x+.5;P.y=best.y+.5;G.wanted=0;G.heat=0;return true},d);
 if(!ok)continue;await p.waitForTimeout(1600);await p.screenshot({path:`test/bp-${d.k}.png`})}
console.log(errs.length?errs:'no errors');await b.close()})();
