const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:480,height:300}}); p.on('pageerror',e=>f.push(e.message)); await p.goto('file:///home/claude/theblock/dist/der-block-welt.html?m=1&leute=0'); await p.waitForFunction('window.__fertig'); 
  console.log('Felder', await p.evaluate(()=>{let n=0,zu=0;for(let j=0;j<768;j++)for(let i=0;i<768;i++){const x=(i+.5)*3,z=(j+.5)*3,t=(window.__feldtyp||__typ)(x,z);if(t!==1&&t!==2&&t!==9)continue;n++;if(!__frei(x,z,.38))zu++}return JSON.stringify({n,zu})}));
  for (const w of [0,1]) { await p.evaluate(w=>{__sprung(0);window.__autolauf(16,w)},w); let o,t0=Date.now();
    for(;;){ o=await p.evaluate(()=>new Promise(r=>{__schritt(1/60,30);requestAnimationFrame(()=>r(JSON.stringify(window.__al||{}))) })); o=JSON.parse(o); if(o.fertig||o.haengt||Date.now()-t0>900000)break }
    console.log('Lauf',w,JSON.stringify({fertig:!!o.fertig,haengt:!!o.haengt,t:Math.round(o.t||0),wo:o.wo,abbruch:Date.now()-t0>250000})) }
  console.log('Fehler',JSON.stringify(f)); await b.close(); })();
