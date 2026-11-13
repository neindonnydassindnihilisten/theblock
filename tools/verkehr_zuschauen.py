# THE BLOCK – Zuschau-Bild für Verkehr 2: python3 tools/verkehr_zuschauen.py art/karte2  →  dist/verkehr-zuschauen.html
# Eine einzelne HTML-Datei (offline, per Doppelklick). Rechnet den neuen Verkehr live im Browser: Karte 2 als Grundriss, Autos nach Klasse und
# Fraktion eingefärbt, Ampeln, Sichtkreis um den Spieler. Klick setzt den Spieler, „Fahrt“ fährt eine Runde durch die Stadt.
# Nicht online (Arbeitsregel); wird nur als Datei weitergegeben.
import sys, json, base64, io
from PIL import Image
ORD = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2'
im = Image.open(ORD + '/grundriss.png').convert('RGB'); S = 2; im = im.resize((768 * S, 768 * S), Image.LANCZOS)
b = io.BytesIO(); im.save(b, 'JPEG', quality=72); bg = base64.b64encode(b.getvalue()).decode()
netz = open(ORD + '/spurnetz.json').read(); bel = open(ORD + '/belegung.json').read(); fz = open('daten/fahrzeuge.json').read(); kern = open('src/v2/verkehr2.js').read()
html = '''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Verkehr zuschauen</title>
<style>
:root{--papier:#f3efe4;--tinte:#1d1c1a;--grau:#6b665c;--rand:#c9c2b2}
*{box-sizing:border-box}body{margin:0;background:var(--papier);color:var(--tinte);font:14px/1.4 system-ui,sans-serif;display:flex;height:100vh;overflow:hidden}
#karte{flex:1;position:relative;min-width:0}canvas{display:block;width:100%;height:100%;cursor:crosshair}
#seite{width:320px;border-left:1px solid var(--rand);padding:14px 16px;overflow:auto;background:#fbf9f3}
h1{font-size:18px;margin:0 0 4px}.klein{color:var(--grau);font-size:12px}
label{display:block;margin:10px 0 4px;font-weight:600}input[type=range]{width:100%}
.knopf{border:1px solid var(--tinte);background:#fff;padding:5px 10px;border-radius:6px;cursor:pointer;font:inherit;margin:2px 4px 2px 0}.knopf.an{background:var(--tinte);color:#fff}
table{width:100%;border-collapse:collapse;margin-top:6px;font-size:13px}td{padding:2px 0}td:last-child{text-align:right;font-variant-numeric:tabular-nums}
.f{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:6px;vertical-align:-1px;border:1px solid rgba(0,0,0,.35)}
.zahl{font-variant-numeric:tabular-nums}
@media (max-width:760px){body{flex-direction:column}#seite{width:auto;height:45vh;border-left:0;border-top:1px solid var(--rand)}}
</style></head><body>
<div id="karte"><canvas id="cv"></canvas></div>
<div id="seite">
<h1>Verkehr zuschauen</h1><div class="klein">Karte 2 · neuer Verkehr (ferne Stufe) · Belegung und Wagenklassen aus San Andreas, Fraktionen geschätzt</div>
<label>Uhrzeit: <span id="uhrT" class="zahl"></span></label><input id="uhr" type="range" min="0" max="23" value="22">
<div><button class="knopf" id="we">Wochenende</button><button class="knopf" id="fahrt">Fahrt</button><button class="knopf" id="tempo">Tempo ×1</button></div>
<label>Zoom</label><input id="zoom" type="range" min="1" max="16" step="0.25" value="9">
<div class="klein" style="margin-top:6px">Klick in die Karte setzt den Spieler. Autos entstehen und verschwinden nur außerhalb des Kreises (Sichtweite).</div>
<label>Zone am Spieler</label><div id="zone" class="klein"></div>
<label>Autos um den Spieler</label><div id="soll" class="zahl"></div>
<label>Fraktionen</label><table id="frak"></table>
<label>Klassen</label><table id="kl"></table>
<label>Zähler seit Start</label><table id="zaehl"></table>
</div>
<script>
const NETZ=__NETZ__,BELEG=__BELEG__,FZ=__FZ__;
__KERN__
const {Sim,Blase}=window.Verkehr2;
const FARBE={arm:'#8d6e4f',normal:'#4f7cac',gehoben:'#2f5f8a',chef:'#1b1b1b',arbeiter:'#d8d4c8',gross:'#a3a39a',taxi:'#f2c230',zweirad:'#7a7a7a',besonders:'#4fb39a'};
const FRAKFARBE={'Kiezgrößen':'#d6338a','Hafenleute':'#ef7d22','Polizei':'#2e9e5b','Karte 1':'#888'};
const NAME={arm:'arm',normal:'normal',gehoben:'gehoben',chef:'Chef',arbeiter:'Arbeiter',gross:'groß',taxi:'Taxi',zweirad:'Zweirad',besonders:'besonders'};
const MASS={};for(const f of FZ.fahrzeuge)MASS[f.id]=f;
const cv=document.getElementById('cv'),g=cv.getContext('2d'),bg=new Image();bg.src='data:image/jpeg;base64,__BG__';
let sim,bl,stunde=22,we=false,fahrt=false,tempo=1,zoom=9,px=420,py=515,seg=0,tt=0,campx=px,campy=py;
const WEG=[[396,575],[399,440],[403,300],[405,190],[404,130],[312,127],[226,126],[224,300],[222,350],[300,395],[399,440],[396,575]];
function neu(){sim=new Sim(JSON.parse(JSON.stringify(NETZ)),{saat:1});bl=new Blase(sim,BELEG,{stunde,sicht:24,fahrzeuge:FZ,wochenende:we});bl.setze(px,py,0,0);bl.fuellen();}
function groesse(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;}
addEventListener('resize',groesse);
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1,s=zoom*d;px=campx+((e.clientX-r.left)*d-cv.width/2)/s;py=campy+((e.clientY-r.top)*d-cv.height/2)/s;fahrt=false;document.getElementById('fahrt').classList.remove('an');bl.setze(px,py,0,0);});
document.getElementById('uhr').oninput=e=>{stunde=+e.target.value;bl.stunde=stunde;anzeige();};
document.getElementById('zoom').oninput=e=>{zoom=+e.target.value;};
document.getElementById('we').onclick=e=>{we=!we;e.target.classList.toggle('an',we);bl.wochenende=we;};
document.getElementById('fahrt').onclick=e=>{fahrt=!fahrt;e.target.classList.toggle('an',fahrt);if(fahrt){seg=0;tt=0;}};
document.getElementById('tempo').onclick=e=>{tempo=tempo===1?4:tempo===4?10:1;e.target.textContent='Tempo ×'+tempo;};
function schritt(){
 for(let n=0;n<tempo;n++){
  if(fahrt){const V=4.6*0.1;tt+=V;let a=WEG[seg],b=WEG[(seg+1)%WEG.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(tt>=L){tt-=L;seg=(seg+1)%WEG.length;a=WEG[seg];b=WEG[(seg+1)%WEG.length];L=Math.hypot(b[0]-a[0],b[1]-a[1]);}
   px=a[0]+(b[0]-a[0])*tt/L;py=a[1]+(b[1]-a[1])*tt/L;bl.setze(px,py,(b[0]-a[0])/L*4.6,(b[1]-a[1])/L*4.6);}
  sim.schritt(0.1);bl.schritt(0.1);}
}
function zeichnen(){
 const d=devicePixelRatio||1,s=zoom*d,W=cv.width,H=cv.height;campx+=(px-campx)*0.15;campy+=(py-campy)*0.15;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#e9e4d6';g.fillRect(0,0,W,H);
 g.setTransform(s,0,0,s,W/2-campx*s,H/2-campy*s);
 if(bg.complete)g.drawImage(bg,0,0,768,768);
 // Ampeln: Haltepunkt je Zufahrt rot oder grün
 for(const k of sim.N.knoten){if(!k.ph)continue;if(Math.abs(k.x-campx)>W/s/2+10||Math.abs(k.y-campy)>H/s/2+10)continue;const ph=sim.phase(k),seen=new Set();
  for(const b of sim.B){if(b.kn!==k.id)continue;const key=b.von[0]+'_'+b.von[1];if(seen.has(key))continue;seen.add(key);const gr=[...sim.B].some(q=>q.kn===k.id&&q.von[0]===b.von[0]&&q.von[1]===b.von[1]&&ph.frei.has(q.id));
   g.fillStyle=gr?'#24c45a':'#e0372b';g.beginPath();g.arc(b.p[0][0],b.p[0][1],0.45,0,7);g.fill();}}
 // Sichtkreis
 g.strokeStyle='rgba(29,28,26,.55)';g.lineWidth=0.25;g.setLineDash([1.2,0.8]);g.beginPath();g.arc(px,py,bl.sicht,0,7);g.stroke();g.setLineDash([]);
 // Autos
 for(const c of sim.autos){const q=sim.lage(c),m=MASS[c.typ]||{laenge_m:4.5,breite_m:1.8},L=m.laenge_m/3,B=Math.max(0.35,m.breite_m/3);
  g.save();g.translate(q.x,q.y);g.rotate(q.a);g.fillStyle=c.fraktion?FRAKFARBE[c.fraktion]:(FARBE[c.klasse]||'#555');g.strokeStyle='#111';g.lineWidth=0.08;
  g.fillRect(-L/2,-B/2,L,B);g.strokeRect(-L/2,-B/2,L,B);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(L/2-L*0.28,-B/2+0.06,L*0.18,B-0.12);
  if(c.v<0.05&&c.warte>8){g.fillStyle='#e0372b';g.beginPath();g.arc(-L/2,0,0.22,0,7);g.fill();}
  g.restore();}
 // Spieler
 g.fillStyle='#1d1c1a';g.beginPath();g.arc(px,py,0.9,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=0.25;g.stroke();
}
function zeile(t,farbe,wert){return '<tr><td>'+(farbe?'<span class="f" style="background:'+farbe+'"></span>':'')+t+'</td><td>'+wert+'</td></tr>';}
function anzeige(){
 document.getElementById('uhrT').textContent=String(stunde).padStart(2,'0')+':00 '+(we?'(Wochenende)':'(Werktag)');
 const {z,t}=bl.tabelle(px,py),fe=bl.fenster();
 document.getElementById('zone').textContent=(z.art||'?')+' → '+z.gang+(z.crew?' · Revier/Heimat: '+z.crew+' ('+z.rolle+')':'')+' · Leute im Zeitfenster: '+t.leute[fe];
 const nah=sim.autos.filter(c=>Math.hypot(sim.lage(c).x-px,sim.lage(c).y-py)<bl.sicht+12);
 document.getElementById('soll').textContent='Soll '+bl.ziel()+' · Ist '+nah.length+' (im Umkreis von Sicht + 36 m)';
 const fr={},kl={};for(const c of nah){if(c.fraktion)fr[c.fraktion]=(fr[c.fraktion]||0)+1;else kl[c.klasse]=(kl[c.klasse]||0)+1;}
 document.getElementById('frak').innerHTML=['Kiezgrößen','Hafenleute','Polizei'].map(k=>zeile(k,FRAKFARBE[k],fr[k]||0)).join('');
 document.getElementById('kl').innerHTML=Object.keys(FARBE).map(k=>zeile(NAME[k],FARBE[k],kl[k]||0)).join('');
 const S=sim.S,lang=sim.autos.filter(c=>c.warte>45).length;
 document.getElementById('zaehl').innerHTML=zeile('Minuten gerechnet','',(sim.t/60).toFixed(1))+zeile('Zusammenstöße','',S.zusammen)+zeile('wartet jetzt über 45 s','',lang)+zeile('längste Wartezeit (s)','',Math.round(S.maxWarte))+zeile('erzeugt / entfernt','',bl.Z.erzeugt+' / '+(bl.Z.weit+bl.Z.liegengeblieben))+zeile('im Bild erzeugt / entfernt','',bl.Z.inSichtErzeugt+' / '+bl.Z.inSichtEntfernt);
}
let tz=0;function loop(){schritt();zeichnen();if(++tz%15===0)anzeige();requestAnimationFrame(loop);}
groesse();neu();anzeige();loop();
window.__V={get sim(){return sim},get bl(){return bl},setze:(x,y,h,z)=>{px=x;py=y;campx=x;campy=y;if(h!==undefined){stunde=h;bl.stunde=h;}if(z)zoom=z;bl.setze(x,y,0,0);},laufe:n=>{for(let i=0;i<n;i++){sim.schritt(0.1);bl.schritt(0.1);}},zeichnen,anzeige};
</script></body></html>'''
html = html.replace('__NETZ__', netz).replace('__BELEG__', bel).replace('__FZ__', fz).replace('__BG__', bg).replace('__KERN__', kern.replace('</script>', '<\\/script>'))
import os; os.makedirs('dist', exist_ok=True); open('dist/verkehr-zuschauen.html', 'w').write(html)
print('geschrieben: dist/verkehr-zuschauen.html', len(html) // 1024, 'KB')
