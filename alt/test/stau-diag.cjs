/* Staus ansehen: welche Autos stehen länger als 8 s, wo, und worauf warten sie? Aufruf: SEITE=test-karte2.html AT='300,120' SEK=150 node test/stau-diag.cjs */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});
await p.goto('file:///home/claude/theblock/alt/dist/'+(process.env.SEITE||'test.html'));await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
for(const[x,y]of (process.env.AT||'300,120').split(';').map(s=>s.split(',').map(Number))){
 const r=await p.evaluate(([x,y,SEK])=>{const G=__TB.Game,W=__TB.World,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.god=true;__TB.Render.snap();G.paused=true;
  const st=n=>{for(let i=0;i<n;i++)G.step(1/60)};const still=new Map();
  for(let t=0;t<SEK*4;t++){st(15);for(const c of W.cars){if(!c.driver||c.driver.isPlayer||c.parked||c.dead)continue;const sp=Math.hypot(c.vx,c.vy);still.set(c,sp<.3?(still.get(c)||0)+.25:0)}}
  const flat=o=>{const r={};if(!o)return r;for(const k in o){const v=o[k];if(v===null||['number','string','boolean'].includes(typeof v))r[k]=typeof v==='number'?+v.toFixed(2):v;else if(Array.isArray(v))r[k]='['+v.length+']';else if(typeof v==='object')r[k]='{'+Object.keys(v).slice(0,14).join(',')+'}'}return r};
  const out=[];for(const[c,s]of still)if(s>=8&&W.cars.includes(c))out.push({x:+c.x.toFixed(1),y:+c.y.toFixed(1),s,ai:c.ai,vk:flat(c.vk),E:flat(c.vk&&c.vk.E)});
  G.paused=false;return{autos:W.cars.length,stehen:out.length,liste:out.sort((a,b)=>b.s-a.s).slice(0,14)}},[x,y,+(process.env.SEK||150)]);
 console.log(x,y,r.autos,r.stehen);for(const l of r.liste)console.log(JSON.stringify(l))}
await b.close()})();
