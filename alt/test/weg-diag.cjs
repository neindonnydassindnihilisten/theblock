/* Wo werden Autos entfernt, weil sie länger als 45 s warten, und worauf warteten sie? (Verkehr.wegLog)
   Aufruf: SEITE=test-karte2.html AT='470,545' SEK=300 node test/weg-diag.cjs */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});
await p.goto('file:///home/claude/theblock/alt/dist/'+(process.env.SEITE||'test.html'));await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const [x,y]=(process.env.AT||'470,545').split(',').map(Number);
const r=await p.evaluate(([x,y,SEK])=>{const G=__TB.Game,W=__TB.World,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.god=true;__TB.Render.snap();G.paused=true;for(let i=0;i<SEK*60;i++)G.step(1/60);G.paused=false;
 const L=Verkehr.wegLog||[],ort={},gr={};for(const[a,b,g]of L){const k=(Math.round(a/6)*6)+','+(Math.round(b/6)*6);ort[k]=(ort[k]||0)+1;const gk=typeof g==='string'?g:JSON.stringify(g);gr[gk]=(gr[gk]||0)+1}
 return{weg:L.length,autos:W.cars.length,orte:Object.entries(ort).sort((a,b)=>b[1]-a[1]).slice(0,25),gruende:Object.entries(gr).sort((a,b)=>b[1]-a[1]).slice(0,12)}},[x,y,+(process.env.SEK||300)]);
console.log(JSON.stringify(r));await b.close()})();
