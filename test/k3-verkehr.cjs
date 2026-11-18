// THE BLOCK – Messung des Verkehrs Karte 3 ohne Bild (Bauzettel docs/plan/bauzettel-verkehr-k3.md, Abschnitt „Woran fertig“).
// Aufruf: node test/k3-verkehr.cjs [autos=600] [minuten=10] [saat=1]   → Zähler; Rückgabewert 0 nur, wenn alle Grenzen eingehalten sind.
// Ganze Stadt als geschlossenes System: Autos parken aus, fahren 450 m bis 2 km zu einem Parkplatz, parken ein; dafür parkt anderswo eins aus (Regel 26).
const fs = require('fs'), path = require('path');
const K3 = require('../src/k3/fundament.js'); const { Verkehr } = require('../src/k3/verkehr.js');
const N = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/spurnetz.json')));
const ANZ = +(process.argv[2] || 600), MIN = +(process.argv[3] || 10), SAAT = +(process.argv[4] || 1);
const w = new K3.Welt({ saat: SAAT });
const P = N.parken, Rr = N.richtungen;
let V;
const z = w.zufall.strang('test');
function ausparken() {
  for (let versuch = 0; versuch < 40; versuch++) {
    const p = P[z.ganz(P.length)]; if (V.belegt.has(p.id) && V.belegt.get(p.id) !== 'fest') continue;
    const seg = 'S' + p.richtung + '_' + (Rr[p.richtung].spuren.length - 1); const S = V.seg.get(seg);
    if (!V.platzFrei(seg, p.s, 0)) continue;
    // Ziel: Parkplatz 450 m bis 2 km Luftlinie entfernt
    let ziel = null; for (let k = 0; k < 30 && ziel === null; k++) { const q = P[z.ganz(P.length)]; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d > 450 && d < 2000 && !V.belegt.has(q.id)) ziel = q.richtung; }
    if (ziel === null) continue;
    V.belegt.delete(p.id);
    let kl = z.gewichtet([['arm', 25], ['normal', 25], ['gehoben', 19], ['chef', 8], ['arbeiter', 5], ['taxi', 8], ['gross', 3], ['zweirad', 4]]); if (kl === 'gross') kl = 'arbeiter';   // Laster parken nicht am Bordstein der Wohnstraßen
    const a = V.neu(seg, p.s, { klasse: kl });
    if (!V.fahrt(a, ziel)) { V.entferne(a); continue; }
    return a;
  }
  return null;
}
V = new Verkehr(N, { angekommen: () => { ausparken(); }, neuesZiel: (a, v) => { const q = P[z.ganz(P.length)]; if (!v.fahrt(a, q.richtung)) a.weg = []; } });
w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('verkehr-wunsch');
for (const p of P) if (z.zahl() < 0.45) V.belegt.set(p.id, 'fest');      // gut die Hälfte der Bordsteinplätze belegt (Entscheidung 20:32 „etwas voller“)
let n = 0; while (V.autos.length < ANZ && n++ < ANZ * 5) ausparken();
const t0 = Date.now(); const stehen = [], tempo = []; const wo = new Map();
for (let m = 0; m < MIN * 60 * 30; m++) {
  w.schritt();
  if (m % 300 === 0) { stehen.push(V.autos.filter(a => a.v < 0.3).length / Math.max(1, V.autos.length)); tempo.push(V.autos.reduce((s, a) => s + a.v, 0) / Math.max(1, V.autos.length)); }
  if (m % 900 === 0) for (const a of V.autos) if (a.warten > 45) { const s = V.seg.get(a.seg); const k = s.art === 'spur' ? Rr[s.r].nach : s.b.knoten; wo.set(k, (wo.get(k) || 0) + 1); }
}
const sek = (Date.now() - t0) / 1000, Z = V.z;
const mittel = a => a.reduce((s, x) => s + x, 0) / a.length;
const lang = V.autos.filter(a => a.warten > 120).length, ueber45 = V.autos.filter(a => a.warten > 45).length;
console.log(`Verkehr Karte 3: ${ANZ} Autos, ${MIN} min Spielzeit (echt), Saat ${SAAT}, gerechnet in ${sek.toFixed(1)} s`);
console.log(`Zähler: ${JSON.stringify(Z)}`);
console.log(`steht im Mittel ${(100 * mittel(stehen)).toFixed(0)} %, Tempo im Mittel ${(3.6 * mittel(tempo)).toFixed(1)} km/h, warten jetzt über 45 s: ${ueber45}, über 2 min: ${lang}`);
console.log('Knoten mit langen Wartezeiten (Knoten: Zahl):', JSON.stringify([...wo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, c]) => [k, N.knoten[k].regel, c])));
if (process.env.STOSS) console.log(JSON.stringify((V.stoesse || []).slice(0, 12)));
const grenzen = [['zusammenstoss', Z.zusammenstoss === 0], ['streift_geparkt', !Z.streift_geparkt], ['rot_gefahren', Z.rot_gefahren === 0], ['harte_bremsung', Z.harte_bremsung === 0], ['wartet über 2 min (entfernt + jetzt)', Z.entfernt_haengt + lang <= ANZ * 0.01], ['angekommen', Z.angekommen > ANZ * MIN / 10]];
let fehl = 0; for (const [n, ok] of grenzen) { console.log((ok ? 'ok     ' : 'FEHLER ') + n); if (!ok) fehl++; }
process.exit(fehl ? 1 : 0);
