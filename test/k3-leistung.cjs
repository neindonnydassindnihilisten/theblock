// THE BLOCK – Rechenzeit der Simulation Karte 3 (Auftrag 2026-11-18-0048). Nur Rechnung, ohne Bild und ohne Grafikkarte.
// Aufruf: node test/k3-leistung.cjs [minuten=3]
// Misst je Stelle (Bahnhof, Markt, Meile, Endstelle) die Rechenzeit eines Spielschritts (1/30 s) mit Verkehr und Blase,
// Durchschnitt und 99-%-Wert, und wie viele Autos dabei unterwegs sind. Grenze (eigene Wahl): im Mittel unter 1 ms,
// 99 % unter 4 ms – bei 60 Bildern je Sekunde bleiben 16,7 ms je Bild, die Simulation soll davon höchstens ein Viertel nehmen.
const fs = require('fs'), path = require('path');
const K3 = require('../src/k3/fundament.js'); const { Verkehr, Blase } = require('../src/k3/verkehr.js');
const N = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/spurnetz.json')));
const BEL = JSON.parse(fs.readFileSync(path.join(__dirname, '../daten/belegung-sa.json')));
const LG = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/lage.json')));
const MIN = +(process.argv[2] || 3);
const ORT = n => LG.orte.find(o => o.n.startsWith(n)).p;
const STELLEN = [['Bahnhof', ORT('Bahnhof')], ['Markt', ORT('Markt')], ['Meile', ORT('Meile')], ['Endstelle', ORT('Endstelle')]];
const sicht = (p, sp) => Math.hypot(p.x - sp.x, p.y - sp.y) < 120;
let fehl = 0; const zeilen = [];
for (const [name, [x, y]] of STELLEN) for (const stunde of [8, 17]) {
  const w = new K3.Welt({ saat: 1 }); w.uhr.stelle(stunde); w.spieler = { x, y, blick: 0 };
  const V = new Verkehr(N, { sichtbar: p => sicht(p, w.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar: sicht });
  w.melde_an('blase', 'stadt', B); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  for (let m = 0; m < 30 * 60; m++) w.schritt();                       // eine Minute einschwingen, nicht gemessen
  const t = []; let autos = 0;
  for (let m = 0; m < MIN * 60 * 30; m++) { const a = process.hrtime.bigint(); w.schritt(); t.push(Number(process.hrtime.bigint() - a) / 1e6); autos += V.autos.length; }
  t.sort((p, q) => p - q);
  const mittel = t.reduce((s, v) => s + v, 0) / t.length, p99 = t[Math.floor(t.length * 0.99)], max = t[t.length - 1];
  const ok = mittel < 1 && p99 < 4; if (!ok) fehl++;
  zeilen.push(`${(name + ' ' + stunde + ' Uhr').padEnd(18)} Autos im Mittel ${(autos / t.length).toFixed(0).padStart(3)}  Schritt ${mittel.toFixed(3)} ms, 99 % ${p99.toFixed(3)} ms, höchstens ${max.toFixed(1)} ms  ${ok ? 'ok' : 'FEHLER'}`);
}
console.log(zeilen.join('\n'));
console.log(fehl ? `LEISTUNG: ${fehl} Stellen über der Grenze` : 'LEISTUNG: ok');
process.exit(fehl ? 1 : 0);
