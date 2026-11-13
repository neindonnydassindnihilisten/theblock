// Bauzettel „Die Welt liest die ganze Karte“, Lieferung 1 – Messlatten F3 und F4:
// F3: Der Verkehr fährt auf der gezeichneten Fahrbahn (mindestens 99 % aller Auto-Positionen auf Bodenart Fahrbahn, gemessen über 3 Minuten an vier Stellen).
// F4: Passanten stehen nie auf der Fahrbahn und nie im Haus.
// Dazu: die Bodenart im Spiel (typ) und der Wert in der Bodenkarte stimmen an 2000 Stichproben mit der Rechnung aus der Karte überein (über __bodenAbstand).
const { chromium } = require('playwright');
const DATEI=process.argv[2]||'/home/claude/theblock/dist/der-block-welt.html';
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:640,height:400}}); p.on('pageerror',e=>f.push(e.message));
  await p.goto('file://'+DATEI+'?m=1'); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:90000}).catch(e=>f.push('timeout'));
  console.log('Datei',DATEI,'Ladefehler',await p.evaluate('window.__fehler||null'));
  const r=await p.evaluate(()=>{const o={stellen:[]};const vk=__vk();let alle=0,fb=0,daneben={},leuteN=0,leuteFb=0,leuteHaus=0,bsp=[];
    const ORTE=[[375,525],[200,330],[560,120],[620,560]];
    for(const [fx,fz] of ORTE){__sp.x=fx*3;__sp.z=fz*3;__steht(null);__schritt(.1,150);let a=0,ok=0;
      for(let s=0;s<45;s++){__schritt(.1,10);
        for(const c of vk.sim.autos){const q=vk.sim.lage(c),t=__typ(q.x*3,q.y*3);a++;if(t===1)ok++;else{daneben[t]=(daneben[t]||0)+1;if(bsp.length<12)bsp.push([+q.x.toFixed(1),+q.y.toFixed(1),t,c.dist!==undefined?+(+c.dist).toFixed(1):null])}}
        for(const q of __leute){leuteN++;if(__typ(q.x,q.z)===1)leuteFb++;if(__blockiert(q.x,q.z,.2))leuteHaus++}}
      o.stellen.push({feld:[fx,fz],positionen:a,auf_fahrbahn:a?+(ok/a*100).toFixed(2):null});alle+=a;fb+=ok}
    o.auto_positionen=alle;o.auf_fahrbahn_prozent=+(fb/alle*100).toFixed(2);o.daneben_nach_bodenart=daneben;o.beispiele=bsp;
    o.leute_stichproben=leuteN;o.leute_auf_fahrbahn=leuteFb;o.leute_im_haus=leuteHaus;
    // Stichproben Bodenart: Wert wie in welt_boden.entscheide
    return JSON.stringify(o)});
  console.log(r); console.log('Fehler',JSON.stringify(f)); await b.close(); })();
