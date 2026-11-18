// THE BLOCK – Benannte Personen Karte 3, ferne Stufe (ohne Bild). Bauzettel docs/plan/bauzettel-simulation-k3.md.
// Aufruf: node test/k3-leute.cjs   → Rückgabewert 0 nur, wenn alle Prüfungen bestehen.
// Misst über eine Spielwoche: jede Person zu jeder Zeit an genau einer Stelle (verbindungen.md 3: „an zwei Orten oder nirgends“ darf nie passieren),
// Kneipen füllen sich abends, unterwegs zur Stoßzeit mehr als nachts, Läden leer, wenn sie zu sind, Kiezgrößen nachts auf der Meile.
const fs = require('fs'), path = require('path');
const K3 = require('../src/k3/fundament.js'); const { Leute } = require('../src/k3/leute.js');
const B = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/bevoelkerung.json')));
let fehl = 0; const ok = (b, t) => { console.log((b ? 'ok     ' : 'FEHLER ') + t); if (!b) fehl++; };
const w = new K3.Welt({ saat: 1, uhr: { start: 0 } }); const L = new Leute(B); w.melde_an('leute', 'leute', L);
const stunde = {}; let nirgends = 0, doppelt = 0, ladenZu = 0, schritte = 0; const t0 = Date.now();
for (let m = 0; m < 7 * 24 * 60; m += 10) {                       // eine Woche in Schritten zu 10 Spielminuten
  w.uhr.t = m * 60; L.schritt(0, w); schritte++;
  const h = Math.floor((m % 1440) / 60), tag = Math.floor(m / 1440), we = tag % 7 >= 5;
  let unterwegs = 0, kneipe = 0, meile = 0;
  for (let i = 0; i < L.lage.length; i++) {
    const l = L.lage[i]; if (!l || (!l.ort && !l.unterwegs)) nirgends++;
    if (l.unterwegs) unterwegs++;
    if (l.ort && l.ort.startsWith('L:')) {
      const O = B.orte[l.ort], au = O.auf[we ? (tag % 7 === 5 ? 'samstag' : 'sonntag') : 'werktag'], mm = m % 1440;
      if (l.taetigkeit !== 'arbeit' && (!au || mm < au[0] - 1 || mm > au[1] + 1)) ladenZu++;
      if (['kneipe', 'hafenkneipe', 'gaststaette_schale'].includes(O.art)) kneipe++;
      if ((O.viertel || '').includes('Meile') && B.personen[i].gruppe === 'kiezgroesse') meile++;
    }
  }
  if (!we) { const s = stunde[h] = stunde[h] || { n: 0, unterwegs: 0, kneipe: 0, meile: 0 }; s.n++; s.unterwegs += unterwegs; s.kneipe += kneipe; s.meile += meile; }
}
const mittel = (h, k) => stunde[h][k] / stunde[h].n;
ok(nirgends === 0, `jede Person zu jeder Zeit an einer Stelle (nirgends: ${nirgends} in ${schritte} Zeitpunkten)`);
ok(ladenZu === 0, `niemand in einem Laden, der zu ist (${ladenZu})`);
ok(mittel(7, 'unterwegs') > 3 * mittel(3, 'unterwegs'), `Stoßzeit: unterwegs 7 Uhr ${mittel(7, 'unterwegs').toFixed(0)} gegen 3 Uhr ${mittel(3, 'unterwegs').toFixed(0)}`);
ok(mittel(20, 'kneipe') > 2 * mittel(10, 'kneipe') + 1, `Kneipen abends voller: 20 Uhr ${mittel(20, 'kneipe').toFixed(1)}, 10 Uhr ${mittel(10, 'kneipe').toFixed(1)}`);
ok(mittel(22, 'meile') > mittel(10, 'meile') + 1, `Kiezgrößen nachts auf der Meile: 22 Uhr ${mittel(22, 'meile').toFixed(1)}, 10 Uhr ${mittel(10, 'meile').toFixed(1)}`);
// Gegenprobe: eine Person mit Loch im Plan muss als „nirgends“ auffallen
const B2 = JSON.parse(JSON.stringify(B)); B2.personen[0].plan.werktag = [[0, 600, 'zuhause', 'H:gibtsnicht', '-'], [600, 1440, 'zuhause', B2.personen[0].wohnung, '-']];
const L2 = new Leute(B2); const l0 = L2.wo(0, 3600); ok(l0.x === null, 'Gegenprobe: Ort, den es nicht gibt, hat keine Lage');
console.log(`Woche gerechnet in ${((Date.now() - t0) / 1000).toFixed(1)} s; Werktag je Stunde unterwegs: ${Object.keys(stunde).map(h => h + ':' + mittel(h, 'unterwegs').toFixed(0)).join(' ')}`);
process.exit(fehl ? 1 : 0);
