const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:960,height:600}}); p.on('pageerror',e=>f.push(e.message)); p.on('console',m=>{if(m.type()==='error')f.push(m.text().slice(0,200))});
  await p.goto('file:///home/claude/theblock/dist/der-block-karoprobe.html?m=1'); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:30000}); console.log('Ladefehler',await p.evaluate('window.__fehler||null'));
  await p.addStyleTag({content:'#hilfe,#dev{opacity:0}'});
  const names=await p.evaluate(()=>[...document.querySelectorAll('#dev button')].map(b=>b.textContent)); const i=names.findIndex(n=>n.includes('Plattenbau')); console.log(names.slice(19));
  for(const nah of [0,1]){ await p.evaluate(i=>__sprung(i),i); await p.evaluate(nah=>{__sicht(1);__kam.neig=.14; if(nah){const b=__sp.blick;for(let k=0;k<200;k++){const nx=__sp.x+Math.sin(b)*.25,nz=__sp.z-Math.cos(b)*.25;if(!__frei(nx,nz,2.2))break;__sp.x=nx;__sp.z=nz}__kam.neig=.05}},nah);
   for(let m=0;m<4;m++){ await p.evaluate(m=>__karo(m),m); await p.waitForTimeout(700); await p.screenshot({path:`kp_${nah}_${m}.png`}) } }
  console.log('Fehler',JSON.stringify(f)); await b.close(); })();
