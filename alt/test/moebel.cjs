/* Gezeichnete Stadtmöbel in der Ego-Sicht: Blick den Gehweg entlang, Tag und Nacht */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const shots=[['city',13],['platte',13],['altstadt',13],['china',22.5],['kiez',23],['hafen',13]];
for(const [k,clock] of shots){
 const r=await p.evaluate(([k,clock])=>{const G=__TB.Game,P=G.player,L=__TB.World.L,T=__TB.T,V=Viertel.list().find(v=>v.k===k);if(!V)return 'kein '+k;
  /* Gehweg nahe der Mitte des Viertels, Blick auf die nächste Hauswand */
  let best=null,bd=1e9;for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){if(L.get(x,y)!==T.WALK)continue;const v=Viertel.at(x,y);if(!v||v.k!==k)continue;const d=Math.hypot(x-V.cx,y-V.cy);if(d<bd){for(const [dx,dy,a] of [[0,-1,-Math.PI/2],[0,1,Math.PI/2],[1,0,0],[-1,0,Math.PI]])if(L.get(x+dx*2,y+dy*2)===T.BUILD&&L.get(x-dx*3,y-dy*3)!==T.BUILD){bd=d;best={x,y,a,dx,dy}}}}
  if(!best)return 'kein Platz '+k;P.x=best.x+.5-best.dx*3.2;P.y=best.y+.5-best.dy*3.2;G.clock=clock;if(!FP.active())FP.toggle();FP.yaw=best.a+Math.PI/2+.25;FP.pitch=-.04;P.x=best.x+.5-best.dx*1.2;P.y=best.y+.5-best.dy*1.2;return k+' '+best.x+','+best.y},[k,clock]);
 console.log(r);await p.waitForTimeout(1800);await p.screenshot({path:'test/moebel-'+k+'.png'})}
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
