// Bauzettel „Die Welt liest die ganze Karte“, Lieferung 1, Messlatte F2: fünf schräge Straßen von oben und auf Augenhöhe am Bordstein.
// Aufruf (aus einem Arbeitsordner, die Bilder landen dort): node /home/claude/theblock/test/welt-strassen.cjs [vorher|nachher] [datei]
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
const NAME=process.argv[2]||'nachher', DATEI=process.argv[3]||'/home/claude/theblock/dist/der-block-welt.html';
const ORTE=JSON.parse(fs.readFileSync(path.join(__dirname,'welt-strassen-orte.json'),'utf8'));
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:900,height:560}}); p.on('pageerror',e=>f.push(e.message)); p.on('console',m=>{if(m.type()==='error')f.push(m.text().slice(0,300))});
  await p.goto('file://'+DATEI+'?m=1'); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:60000}).catch(e=>f.push('timeout'));
  console.log('Datei',DATEI,'Ladefehler',await p.evaluate('window.__fehler||null'));
  await p.addStyleTag({content:'#hilfe,#dev,#kopf,#ort{opacity:0}'});
  let k=0; for(const o of ORTE){
    await p.evaluate(o=>{__sicht(0);__kam.hoehe=55;__sp.x=o.mx;__sp.z=o.mz;__steht(null)},o); await p.waitForTimeout(900); await p.screenshot({path:`str_${NAME}_${k}_oben.png`});
    await p.evaluate(o=>{__sicht(1);__sp.x=o.x;__sp.z=o.z;__sp.blick=o.gier;__kam.gier=o.gier;__kam.neig=-.18;__steht(null)},o); await p.waitForTimeout(900); await p.screenshot({path:`str_${NAME}_${k}_auge.png`}); k++ }
  console.log('Fehler',JSON.stringify(f),'Bilder',k*2); await b.close(); })();
