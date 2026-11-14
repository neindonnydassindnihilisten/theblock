// Prüft das Prüfwerkzeug (Lehre aus F28: auch die Messung messen): Rechnet tools/welt_lesen.py dasselbe wie der Motor?
// Schreibt für 20.000 zufällige Punkte (fester Startwert) Höhe, Boden, Feldart und „frei“ aus dem Motor nach welt-lesen-motor.json;
// danach vergleicht `python3 tools/welt_lesen_vergleich.py <json> <spieldatei>`.  Aufruf aus einem Arbeitsordner: node …/test/welt-lesen-gleich.cjs [spieldatei]
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const DATEI=process.argv[2]||path.join(__dirname,'../dist/der-block-welt.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
 await p.goto('file://'+DATEI+'?m=1');await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:120000});
 const r=await p.evaluate(()=>{let s=12345;const zf=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;const out=[];const WX=D.w*D.feld,WZ=D.h*D.feld;
  // Hälfte gleichmäßig, Hälfte an Brücken (dort sind die Fallen)
  const KZ_=[];if(window.__kantenZellen)for(const c of window.__kantenZellen())KZ_.push(c);   // seit 14.11.: jeder vierte Punkt in einer Zelle mit Bruchkante
  for(let k=0;k<20000;k++){let x,z;if(k%4===2&&KZ_.length){const c=KZ_[Math.floor(zf()*KZ_.length)];x=(c[0]+.5+zf())*D.feld;z=(c[1]+.5+zf())*D.feld}else if(k%2){x=zf()*WX;z=zf()*WZ}else{const B=D.bruecken[k%D.bruecken.length],P=B.p[Math.floor(zf()*B.p.length)];x=P[0]+(zf()-.5)*40;z=P[1]+(zf()-.5)*40}
   x=+x.toFixed(3);z=+z.toFixed(3);   // erst runden, dann rechnen – sonst liegen Punkte an Feldgrenzen im Motor und im Prüfwerkzeug auf verschiedenen Seiten
   out.push([x,z,+__hoehe(x,z).toFixed(3),+__boden(x,z).toFixed(3),__feldtyp(x,z),__frei(x,z,.38)?1:0,+(__markY(x,z,true)-__boden(x,z)).toFixed(3)])}return out});   // 7.: Markierung einer Brückenlinie über der Laufhöhe (seit 13.11., 18:22)
 fs.writeFileSync('welt-lesen-motor.json',JSON.stringify(r));console.log('Punkte',r.length);await b.close()})();
