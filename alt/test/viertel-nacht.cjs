/* Viertel: Ansicht je Viertel (Kamera dorthin, Screenshot) */
const {chromium}=require('playwright');const only=process.argv[2];(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(600);
const L=await p.evaluate(()=>Viertel.list().map(d=>({k:d.k,name:d.name,cx:d.cx,cy:d.cy})));
for(const d of L){if(only&&d.k!==only)continue;
 const ok=await p.evaluate(d=>{const G=__TB.Game,W=__TB.World,P=G.player,Lv=W.L;
  // freie Gehwegstelle nahe dem Mittelpunkt, die wirklich in diesem Viertel liegt
  let best=null,bd=1e9;for(let y=Math.floor(d.cy)-45;y<d.cy+45;y++)for(let x=Math.floor(d.cx)-45;x<d.cx+45;x++){const t=Lv.get(x,y);if(t!==__TB.T.WALK&&t!==__TB.T.GRASS&&t!==__TB.T.HOF)continue;const v=Viertel.at(x,y);if(!v||v.k!==d.k)continue;const want=VK[d.k].st||[];let hit=0;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const i=(y+c)*Lv.w+x+a;if(Lv.t[i]===5&&want.includes(Lv.st[i])&&want[0]!==undefined)hit++}if(want.length&&hit<6)continue;const dd=Math.hypot(x-d.cx,y-d.cy);if(dd<bd){bd=dd;best={x,y}}}
  if(!best)return false;__TB.Game.clock=23;P.x=best.x+.5;P.y=best.y+.5;G.wanted=0;G.heat=0;return true},d);
 if(!ok)continue;await p.waitForTimeout(1500);await p.screenshot({path:`test/vn-${d.k}${d.name.includes('Süd')?'2':''}.png`});
 console.log(d.name,await p.evaluate(()=>document.getElementById('hZone')?.innerText))}
console.log(errs.length?errs:'no errors');await b.close()})();
