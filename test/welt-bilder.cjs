const { chromium } = require('playwright');
const DATEI=process.env.DATEI||'der-block-welt.html';
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:960,height:600}}); p.on('pageerror',e=>f.push(e.message)); p.on('console',m=>{if(m.type()==='error')f.push(m.text().slice(0,300))});
  await p.goto('file:///home/claude/theblock/dist/'+DATEI+'?m=1'); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:40000}).catch(e=>f.push('timeout')); console.log('Ladefehler',await p.evaluate('window.__fehler||null'));
  await p.addStyleTag({content:'#hilfe,#dev{opacity:0}'});
  const names=await p.evaluate(()=>[...document.querySelectorAll('#dev button')].map(b=>b.textContent));
  const W=(process.env.ORTE||'Viertel Mitte,Viertel Kanalviertel,Viertel Platte,Viertel Hafen,Kesselhaus Rückseite,Plattenbau,Hafenkneipe (Mitte),Bahnhofsvorplatz').split(',');
  let k=0; for(const w of W){ const i=names.findIndex(n=>n.includes(w)); await p.evaluate(i=>document.querySelectorAll('#dev button')[i].click(),i);   // Knopf anklicken: die Knopfnummer ist nicht die Ortsnummer, seit das Menü gruppiert ist (Befund 14.11.) await p.evaluate(()=>{__sicht(1);__kam.neig=.1}); await p.waitForTimeout(700); await p.screenshot({path:`w_${k++}.png`}) }
  await p.evaluate(()=>{__sicht(0);__kam.hoehe=160;__sp.x=375*3;__sp.z=525*3}); await p.waitForTimeout(700); await p.screenshot({path:`w_${k++}.png`});
  console.log('Fehler',JSON.stringify(f),k); await b.close(); })();
