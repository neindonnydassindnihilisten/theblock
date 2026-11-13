const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } }); p.on('pageerror', e => f.push(e.message));
  const U='file:///home/claude/theblock/dist/der-block-rohbau.html';
  await p.goto(U+'?m=1'); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:60000});
  // Abnahme 4: alle Fahrbahn- und Gehwegfelder begehbar?
  const r = await p.evaluate(()=>{const D0=window; let n=0,zu=[],FM=3; for(let j=0;j<768;j++)for(let i=0;i<768;i++){const x=(i+.5)*FM,z=(j+.5)*FM,t=__typ(x,z); if(t!==1&&t!==2)continue; n++; if(!__frei(x,z,.38))zu.push([i,j,t,__blockiert(x,z,0)?1:0])} return {n,zu:zu.length,mitte_im_haus:zu.filter(e=>e[3]).length,fahrbahn:zu.filter(e=>e[2]===1).length,bsp:zu.slice(0,400)}});
  console.log('Felder',r.n,'nicht frei',r.zu,'davon Mitte im Haus',r.mitte_im_haus,'davon Fahrbahn',r.fahrbahn); require('fs').writeFileSync('rb_zu.json',JSON.stringify(r.bsp));
  // Abnahme 2: automatischer Lauf Bahnhof -> Tor
  await p.evaluate(()=>{window.__autolauf(14)}); const t0=Date.now();
  for(;;){ await p.waitForTimeout(3000); const s=await p.evaluate(()=>JSON.stringify({al:window.__al,x:__sp.x,z:__sp.z,i:window.__al&&window.__al.i})); const o=JSON.parse(s); if(o.al.fertig||o.al.haengt||Date.now()-t0>400000){console.log('Lauf',s,'Dauer s',(Date.now()-t0)/1000);break} }
  await p.screenshot({path:'rb_tor.png'});
  console.log('Fehler',JSON.stringify(f)); await b.close();
})();
