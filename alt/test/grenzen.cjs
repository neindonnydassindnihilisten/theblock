/* Grenzen messen: Rechenzeit eines Spielschritts (ohne Zeichnen) bei wachsender Zahl von Leuten und Autos */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;G.god=true;G.wanted=0;__TB.Render.snap();G.paused=true;const out=[];
 const mess=(n)=>{for(let i=0;i<120;i++)G.step(1/60);const t=performance.now();for(let i=0;i<n;i++)G.step(1/60);return (performance.now()-t)/n};
 const zahl=()=>({leute:W.peds.length,autos:W.cars.length});
 out.push({fall:'normal',...zahl(),ms:+mess(600).toFixed(3)});
 const mp=__TB.makePed,mc=__TB.makeCar;
 for(const ziel of[140,300,600,1000]){let v=0;while(W.peds.length<ziel&&v++<5000){const a=Math.random()*6.283,r=4+Math.random()*26;const x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(W.L.solidAt&&W.L.solidAt(x,y))continue;try{const q=mp('civ',x,y);if(q&&W.peds.indexOf(q)<0)W.peds.push(q)}catch(e){out.push({fehler:String(e)});break}}
  out.push({fall:'Leute '+ziel,...zahl(),ms:+mess(300).toFixed(3)})}
 return out});
console.log(JSON.stringify(r,null,0).replace(/\},/g,'},\n'));if(errs.length)console.log('Fehler',errs.slice(0,3));await b.close()})();
