/* Lebendiger Kiez (V56): Steht an jedem Ort zur richtigen Zeit die richtige Zahl Leute?
   Fährt man weg, wird wieder abgebaut. */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1200,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1200);
const orte=await p.evaluate(()=>Leben.orte.map(o=>({art:o.art,x:Math.round(o.x),y:Math.round(o.y)})));
console.log('Orte',JSON.stringify(orte));
const hin=async(o,h,bild)=>{
 await p.evaluate(([x,y,h])=>{const G=__TB.Game;G.clock=h;G.wanted=0;const P=G.player;
  /* von außerhalb anlaufen, damit aufgebaut wird, bevor man hinsieht */
  P.x=x+30;P.y=y+30;__TB.Render.snap()},[o.x,o.y,h]);
 await p.waitForTimeout(1800);
 await p.evaluate(([x,y])=>{const G=__TB.Game,P=G.player,L=__TB.World.L,T=__TB.T;
  /* freies Feld in der Nähe suchen, nie blind in ein Haus stellen */
  /* dorthin schauen, wo die meisten stehen */
  {const O=Leben.orte.find(q=>Math.round(q.x)===x&&Math.round(q.y)===y);if(O&&O.mem.length){let best=O.mem[0],bn=0;for(const m of O.mem){const n=O.mem.filter(k=>Math.hypot(k.x-m.x,k.y-m.y)<4).length;if(n>bn){bn=n;best=m}}x=Math.round(best.x);y=Math.round(best.y)}}
  let bx=x,by=y,bd=1e9;for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++){const t=L.get(Math.floor(x+a),Math.floor(y+b));if(t!==T.WALK&&t!==T.HOF&&t!==T.GRASS)continue;const d=Math.hypot(a,b-3);if(d<bd){bd=d;bx=Math.floor(x+a)+.5;by=Math.floor(y+b)+.5}}
  P.x=bx;P.y=by;__TB.Render.baseZoom=38;__TB.Render.minZoom=34;__TB.Render.snap()},[o.x,o.y]);
 await p.waitForTimeout(2500);
 const n=await p.evaluate(o=>{const L=Leben.orte.filter(q=>q.art===o.art&&Math.round(q.x)===o.x);return L.reduce((a,q)=>a+q.mem.length,0)},o);
 if(bild)await p.screenshot({path:`test/leben-${o.art}.png`});
 return n};
for(const [art,h] of [['markt',11],['bolz',18],['park',14],['ufer',21],['kiosk',23],['halt',8]]){
 const o=orte.find(q=>q.art===art);if(!o){console.log(art,'fehlt');continue}
 const n=await hin(o,h,true);
 const leer=await hin(o,art==='markt'?3:(art==='bolz'?9:(art==='ufer'?9:(art==='park'?3:(art==='halt'?3:12)))),false);
 console.log(`${art.padEnd(6)} um ${String(h).padStart(2)} Uhr: ${n} Leute · zur ruhigen Zeit: ${leer}`);
}
/* Abbauen, wenn man weit weg ist */
await p.evaluate(()=>{const G=__TB.Game;G.player.x=150;G.player.y=170;__TB.Render.snap()});
await p.waitForTimeout(2500);
console.log('weit weg, Markt:',await p.evaluate(()=>Leben.orte.filter(o=>o.art==='markt').reduce((a,o)=>a+o.mem.length,0)));
console.log('Leute gesamt',await p.evaluate(()=>__TB.World.peds.filter(q=>!q.dead).length));
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
