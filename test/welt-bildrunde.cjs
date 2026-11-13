// Feste Bildrunde (Regel „Erst messen, dann bauen“, 13.11.2026): immer dieselben Standorte über die ganze Karte, je ein Bild auf Augenhöhe und eins von oben.
// Aufruf aus einem Arbeitsordner: node …/test/welt-bildrunde.cjs [spieldatei]  →  br_<nr>_<name>_auge.png / _oben.png, bildrunde.json
// Danach: python3 tools/bildrunde_blatt.py <arbeitsordner> <stand>   (legt Blätter nach art/welt/pruef/bildrunde/<stand>/; mit zweitem Stand: Vergleich)
// Standorte: Sprungpunkte der Welt (per Name, damit sie Kartenrunden überstehen) und feste Felder für Stellen, an denen Fehler lagen oder liegen können.
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const DATEI=process.argv[2]||path.join(__dirname,'../dist/der-block-welt.html');
const NAMEN=['Bahnhofsvorplatz (Start)','Tor am Kesselhaus','Viertel Platte','Viertel Mitte','Viertel Ostkreuz','Viertel Kanalviertel','Viertel Feld','Viertel Hafen','Viertel Werk',
 'Test: auf Brücke Ring (West)','Test: auf Brücke Kaistraße (West)','Test: auf Brücke Kaistraße (Ost)','Test: auf Brücke Schräge','Test: auf Brücke Kanalbrücke','Test: unter der Ringbrücke',
 'Test: Durchfahrt Westachse','Test: Durchfahrt Achse','Test: Durchfahrt Wallstraße','Test: unter der Hochbahn',
 'Rathaus','Tankstelle','Klinik','Polizeiwache','Hochbahn Fischmarkt','Hochbahn Anleger','Hochbahn Wall','Hochbahn Ostkreuz','Hochbahn Platte Ost','Hochbahn Platte Mitte','Hochbahn Platte West'];
// [Name, Feld x, Feld y, Blick (0 = Norden, π/2 = Osten)]
const FELDER=[['Ring Ost, Talkante',655,30.5,1.571],['Ring Ost, im Tal',700,31,-1.571],['Ring West, Brückenende',205,30.5,-1.571],['Hang, Wohnstraße quer',166.3,226,3.1416],['Hang, Wohnstraße Süd',165.6,262,0],
 ['Hangstraße',188,328,0.6],['Schräge, Rampe',148,316.5,-1.2],['Kanal, Ufer Süd',150,440,3.1416],['Kanalbrücke, Ende',143,422,-1.571],['Kai, Hafenstraße',642,582,-1.571],['Strom, Kaikante',380,628,3.1416],
 ['Werk, Mauer Südwest',226,293,0.9],['Werk, im Gelände',300,270,1.571],['Skaterplatz',203,520,0],['Bolzplatz Platte',624,162,0],['Parkplatz Platte',370,158,0],['Festplatz',451,392,0],['Kanaltal Nord, Ufer',156,175,-1.571],
 ['Westpark',252,255,1.571],['Ostpark',380,255,-1.571],['Werk, Tor von innen',318,280,3.1416],
 ['Ring Ost, auf der neuen Brücke',715,28,1.571],['Ring Ost, unter der neuen Brücke',715,48,0],['Wallstraße, Hang',672,160,0],['Westachse, Unterführung',226,200,0]];   // seit „Boden formen“ Lieferung 1   // seit Kartenrunde 3 (neu hinten angehängt, damit die Nummern der älteren Runden gleich bleiben)
const slug=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const f=[];
 const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>f.push(e.message));
 await p.goto('file://'+DATEI+'?m=1');await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:120000}).catch(()=>f.push('timeout'));
 await p.addStyleTag({content:'#hilfe,#dev,#kopf,#ort,#mess,#sicht{opacity:0}'});
 const orte=await p.evaluate(()=>D.orte.map(o=>({n:o.n,x:o.x,z:o.z,blick:o.blick,unten:o.unten||0})));const L=[];const fehlt=[];
 for(const n of NAMEN){const o=orte.find(q=>q.n===n);if(o)L.push(o);else fehlt.push(n)}
 for(const[n,x,y,g]of FELDER)L.push({n,x:x*3,z:y*3,blick:g,unten:0});
 const aus=[];let k=0;
 for(const o of L){k++;const nr=String(k).padStart(2,'0'),s=slug(o.n);
  const st=await p.evaluate(o=>{__sicht(1);__sp.x=o.x;__sp.z=o.z;__sp.blick=o.blick;__kam.gier=o.blick;__kam.neig=-.06;__steht(o.unten?__hoehe(o.x,o.z):null);return{frei:__frei(o.x,o.z,.38),boden:+__boden(o.x,o.z).toFixed(2),gelaende:+__hoehe(o.x,o.z).toFixed(2),art:__typ(o.x,o.z)}},o);
  await p.waitForTimeout(1100);await p.screenshot({path:`br_${nr}_${s}_auge.png`});
  await p.evaluate(()=>{__sicht(0);__kam.hoehe=75});await p.waitForTimeout(900);await p.screenshot({path:`br_${nr}_${s}_oben.png`});
  aus.push({nr,n:o.n,feld:[+(o.x/3).toFixed(1),+(o.z/3).toFixed(1)],...st})}
 fs.writeFileSync('bildrunde.json',JSON.stringify({datei:path.basename(DATEI),standorte:aus,fehlt},null,1));
 const zu=aus.filter(a=>!a.frei).map(a=>a.n);
 console.log('Bildrunde',aus.length,'Standorte ·',aus.length*2,'Bilder · Sprungpunkte nicht gefunden:',JSON.stringify(fehlt),'· Standort nicht frei:',JSON.stringify(zu));
 console.log('Fehler',JSON.stringify(f));await b.close();process.exit(f.length||fehlt.length?1:0)})();
