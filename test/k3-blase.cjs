// THE BLOCK – Verkehr Karte 3 um den Spieler (Blase), ohne Bild. Bauzettel docs/plan/bauzettel-verkehr-k3.md, „Woran fertig“.
// Aufruf: node test/k3-blase.cjs [minuten=10] [saaten=2]   → je Stelle × Uhrzeit × Saat ein Lauf; dazu eine Fahrt quer durch die Stadt mit 50 km/h.
// Sicht des Spielers (eigene Annahme für die Messung): alles bis 60 m, nach vorn ±50° bis 200 m; der Blick dreht sich einmal je Minute (Spieler schaut sich um).
const fs = require('fs'), path = require('path');
const K3 = require('../src/k3/fundament.js'); const { Verkehr, Blase } = require('../src/k3/verkehr.js');
const N = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/spurnetz.json')));
const BEL = JSON.parse(fs.readFileSync(path.join(__dirname, '../daten/belegung-sa.json')));
const LG = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/lage.json')));
const MIN = +(process.argv[2] || 10), SAATEN = +(process.argv[3] || 2);
const ORT = n => LG.orte.find(o => o.n.startsWith(n)).p;
const STELLEN = [['Bahnhof', ORT('Bahnhof')], ['Markt (Altstadt)', ORT('Markt')], ['Platte Ost, Endstelle', ORT('Endstelle')], ['Meile', ORT('Meile')], ['Nordvorstadt', [1062, 642]], ['Gewerbe', [1880, 1160]]];
function sichtbar(p, sp) { const dx = p.x - sp.x, dy = p.y - sp.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 200) return false; let w = Math.atan2(dy, dx) - sp.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 50 * Math.PI / 180; }
function lauf(x, y, stunde, saat, fahrt) {
  const w = new K3.Welt({ saat }); w.uhr.stelle(stunde); w.spieler = { x, y, blick: 0 };
  const V = new Verkehr(N, { sichtbar: p => sichtbar(p, w.spieler), neuesZiel: (a, v) => { a.weg = []; a.ziel = null; } });
  const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar });
  w.melde_an('blase', 'stadt', B); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  let ich = null;
  if (fahrt) { ich = V.neu(fahrt.seg, 5, { v: 10, klasse: 'normal' }); V.fahrt(ich, fahrt.ziel); ich.wunsch = 1.0; }
  let imBildWeg = 0, imBildNeu = 0, imBildEingeparkt = 0, langWarten = 0, max = 0; const sichtbarVorher = new Set(), bekannt = new Set(), wegSichtbar = new Set();
  for (let m = 0; m < MIN * 60 * 30; m++) {
    if (!fahrt) w.spieler.blick = (m / 30) * 2 * Math.PI / 60;
    else if (V.autos.includes(ich)) { const q = V.lage(ich); w.spieler.x = q.x; w.spieler.y = q.y; w.spieler.blick = q.a; }
    const vorher = new Map(V.autos.map(a => [a.nr, a])); w.schritt();
    for (const [nr, a] of vorher) if (!V.autos.includes(a) && !V.geparkt.has(nr) && sichtbar(V.lage(a), w.spieler)) wegSichtbar.add(nr);   // im Moment des Verschwindens sichtbar?
    for (const a of V.autos) if (!bekannt.has(a.nr)) { bekannt.add(a.nr); if (a !== ich && sichtbar(V.lage(a), w.spieler)) imBildNeu++; }   // selbst gemessen, nicht der Zähler der Blase
    if (m % 15 === 0) {                                   // im Bild verschwunden? (war sichtbar, ist jetzt nicht mehr da und nicht eingeparkt)
      const jetzt = new Set(); for (const a of V.autos) if (sichtbar(V.lage(a), w.spieler)) jetzt.add(a.nr);
      for (const nr of sichtbarVorher) if (!V.autos.some(a => a.nr === nr) && !(ich && nr === ich.nr)) { if (V.geparkt.has(nr)) imBildEingeparkt++; else if (wegSichtbar.has(nr)) imBildWeg++; }   // das Auto des Spielers zählt nicht
      sichtbarVorher.clear(); for (const nr of jetzt) sichtbarVorher.add(nr);
      for (const a of V.autos) { max = Math.max(max, a.warten); }
    }
  }
  langWarten = V.autos.filter(a => a.warten > 120).length;           // über 2 min und noch da (gesehen: Regel 18 entfernt nur Ungesehene nach 45 s; die stehen bei „über 45 s entfernt“)
  return { V, B, imBildWeg, imBildNeu, imBildEingeparkt, langWarten, max, ist: B.z.ist / Math.max(1, B.z.n), soll: B.z.soll / Math.max(1, B.z.n) };
}
const t0 = Date.now(); let fehl = 0; const zeilen = [];
const summe = { zusammenstoss: 0, streift_geparkt: 0, im_bild_erzeugt: 0, im_bild_weg: 0, im_bild_eingeparkt: 0, lang: 0, laeufe: 0, rot_gefahren: 0, harte_bremsung: 0, ueber45: 0 };
function addiere(r) { summe.laeufe++; summe.zusammenstoss += r.V.z.zusammenstoss; summe.streift_geparkt += r.V.z.streift_geparkt || 0; summe.im_bild_erzeugt += r.imBildNeu; summe.im_bild_weg += r.imBildWeg; summe.im_bild_eingeparkt += r.imBildEingeparkt;
  summe.lang += r.langWarten; summe.rot_gefahren += r.V.z.rot_gefahren; summe.harte_bremsung += r.V.z.harte_bremsung; summe.ueber45 += r.V.z.entfernt_haengt; }
for (const [n, [x, y]] of STELLEN) for (const h of [8, 14, 22]) for (let s = 1; s <= SAATEN; s++) {
  const r = lauf(x, y, h, s); addiere(r);
  zeilen.push(`${n.padEnd(22)} ${String(h).padStart(2)} Uhr Saat ${s}: Soll ${r.soll.toFixed(1)} Ist ${r.ist.toFixed(1)} Autos, Zusammenstöße ${r.V.z.zusammenstoss}/${r.V.z.streift_geparkt || 0}, im Bild erzeugt ${r.imBildNeu}, verschwunden ${r.imBildWeg}, eingeparkt ${r.imBildEingeparkt}, Rot ${r.V.z.rot_gefahren}, harte Bremsung ${r.V.z.harte_bremsung}, über 45 s entfernt ${r.V.z.entfernt_haengt}, über 2 min ${r.langWarten}, längste Wartezeit ${r.max.toFixed(0)} s`);
}
// Fahrt quer durch die Stadt: Spieler im Auto von der Nordwest-Chaussee bis zur Kaistraße
const start = N.richtungen.find(r => r.strasse === 'Nordwest-Chaussee'), ziel = N.richtungen.filter(r => r.strasse === 'Kaistraße').pop();
for (let s = 1; s <= SAATEN; s++) {
  const r = lauf(start.spuren[0].p[0][0], start.spuren[0].p[0][1], 14, s, { seg: 'S' + start.id + '_0', ziel: ziel.id }); addiere(r);
  zeilen.push(`Fahrt Nordwest-Chaussee → Kaistraße, Saat ${s}: Soll ${r.soll.toFixed(1)} Ist ${r.ist.toFixed(1)}, Zusammenstöße ${r.V.z.zusammenstoss}/${r.V.z.streift_geparkt || 0}, im Bild erzeugt ${r.imBildNeu}, verschwunden ${r.imBildWeg}, eingeparkt ${r.imBildEingeparkt}, Rot ${r.V.z.rot_gefahren}, harte Bremsung ${r.V.z.harte_bremsung}, über 2 min ${r.langWarten}`);
}
console.log(zeilen.join('\n'));
console.log(`\n${summe.laeufe} Läufe zu ${MIN} min in ${((Date.now() - t0) / 1000).toFixed(0)} s. Summe: ${JSON.stringify(summe)}`);
for (const [k, ok] of [['Zusammenstöße 0 (Rechtecke in der Welt)', summe.zusammenstoss === 0], ['kein fahrendes Auto streift ein geparktes', summe.streift_geparkt === 0], ['im Bild erzeugt 0 (selbst gemessen)', summe.im_bild_erzeugt === 0],
  ['im Bild verschwunden 0', summe.im_bild_weg === 0], ['kein Auto wartet über 2 min', summe.lang === 0], ['bei Rot in die Kreuzung 0', summe.rot_gefahren === 0], ['unmögliche Bremsung (über 9,5 m/s²) 0', summe.harte_bremsung === 0]]) { console.log((ok ? 'ok     ' : 'FEHLER ') + k); if (!ok) fehl++; }
process.exit(fehl ? 1 : 0);
