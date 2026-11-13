/* Kiez von Hand (V56): Start, Verkehr läuft (nichts hängt), Bilder von oben an mehreren Stellen und Ego */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1400,height:830}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{const W=__TB.World,L=W.L;return JSON.stringify({name:L.name,w:L.w,bloecke:W.blocks.list.length,spuren:W.lanes.keys.length,laeden:L.obj.filter(o=>o.k==='shop').length,viertel:Viertel.at(50,50)&&Viertel.at(50,50).k,props:W.props.length})}));
const spots=(process.env.AT||'137,58;95,92;40,70;160,135;45,150;80,130').split(';').map(s=>s.split(',').map(Number));let i=0;
for(const[x,y]of spots){await p.evaluate(([x,y])=>{const G=__TB.Game,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.clock=13},[x,y]);await p.waitForTimeout(2500);await p.screenshot({path:`test/kiez-${++i}.png`});
 console.log(x,y,await p.evaluate(()=>{const C=__TB.World.cars.filter(c=>c.ai==='traffic');return JSON.stringify({autos:C.length,steht:C.filter(c=>Math.hypot(c.vx,c.vy)<.3).length,leute:__TB.World.peds.length})}))}
// Verkehr 25 s laufen lassen: wie viele hängen?
await p.evaluate(()=>{const P=__TB.Game.player;P.x=95.5;P.y=92.5});await p.waitForTimeout(1000);
const r=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World;const C0=W.cars.filter(c=>c.ai==='traffic').map(c=>({c,x:c.x,y:c.y}));for(let i=0;i<60*25;i++)G.step(1/60);
 const still=C0.filter(q=>W.cars.includes(q.c)&&Math.hypot(q.c.x-q.x,q.c.y-q.y)<3);return JSON.stringify({vorher:C0.length,kaumBewegt:still.length,wo:still.slice(0,6).map(q=>[q.c.x|0,q.c.y|0])})});console.log('Verkehr',r);
await p.screenshot({path:'test/kiez-verkehr.png'});
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
