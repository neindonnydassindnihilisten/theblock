const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message));
  await p.goto('file:///home/claude/theblock/dist/der-block-rohbau.html?m=1'); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:60000}); console.log('Ladefehler', await p.evaluate('window.__fehler||null'));
  const r = await p.evaluate(()=>{let n=0,zu=0,bsp=[];for(let j=0;j<768;j++)for(let i=0;i<768;i++){const x=(i+.5)*3,z=(j+.5)*3,t=(window.__feldtyp||__typ)(x,z);if(t!==1&&t!==2&&t!==9)continue;n++;if(!__frei(x,z,.38)){zu++;if(bsp.length<8)bsp.push([i,j,t])}}return{n,zu,bsp}}); console.log('Felder',JSON.stringify(r));
  // Brücken: entlang der Mittellinie frei, Bodenhöhe = Brückenhöhe, kein Sprung über 0,5 m
  console.log('Brücken', await p.evaluate(()=>JSON.stringify(window.D_bruecken||null)));
  // Spielzeit über feste Rechenschritte (Lehre F21): ohne Grafikkarte ist jedes Bild langsam; seit dem feinen Gelände (13.11.) reichte die echte Wartezeit nicht mehr
  for (const w of [0,1]) { await p.evaluate(w=>{window.__autolauf(16,w)},w); const t0=Date.now(); for(;;){ const o=JSON.parse(await p.evaluate(()=>new Promise(r=>{__schritt(1/60,30);requestAnimationFrame(()=>r(JSON.stringify(window.__al||{})))}))); if(o.fertig||o.haengt||Date.now()-t0>900000){console.log('Lauf',w,JSON.stringify({fertig:o.fertig,haengt:o.haengt,t:Math.round(o.t),wo:o.wo}));break} } }
  await p.addStyleTag({content:'#hilfe,#dev{display:none}'});
  const S=[['bruecke_schraege',[100*3,301.5*3],-1.57],['bruecke_ring',[150*3,30*3],-1.57],['durchfahrt_achse',[404*3,232*3],0],['durchfahrt_west',[226*3,214*3],0],['hochbahn_kai',[440*3,590*3],1.57],['korbfreunde',[470*3,606*3],0]];
  for(const [n,xz,g] of S){ await p.evaluate(([xz,g])=>{let x=xz[0],z=xz[1];for(let r=0;r<40&&!__frei(x,z,.4);r++)x+=3;__sp.x=x;__sp.z=z;__steht(null);__sp.blick=__kam.gier=g;__sicht(1);__kam.neig=.08},[xz,g]); await p.waitForTimeout(700); await p.screenshot({path:`rby_${n}.png`}); console.log(n, await p.evaluate(()=>JSON.stringify([Math.round(__sp.x/3),Math.round(__sp.z/3),__typ(__sp.x,__sp.z),+__hoehe(__sp.x,__sp.z).toFixed(1),+__boden(__sp.x,__sp.z).toFixed(1)]))) }
  await p.evaluate(()=>{__sicht(0);__kam.hoehe=2400;__sp.x=1152;__sp.z=1152}); await p.waitForTimeout(700); await p.screenshot({path:'rby_ganz.png'});
  console.log('Fehler',JSON.stringify(f)); await b.close();
})();
