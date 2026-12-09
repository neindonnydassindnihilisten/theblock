// THE BLOCK – Licht-Kern in Node (Auftrag 2026-12-09-1348-licht). Aufruf: node test/k3-licht.cjs
const L = require('../src/k3/licht.js'); const E = []; const ok = (n, b, t) => { if (!b) E.push(n + ': ' + t); };
const s = h => L.sonne(h), f = h => L.farben(h);
ok('LK1', s(12).tag && s(12).dir[1] > 0.45 && s(12).dir[2] > 0.3, 'Mittagssonne hoch im Süden');
ok('LK2', s(8).dir[0] > 0.5 && s(17).dir[0] < -0.4, 'morgens Osten, abends Westen');
ok('LK3', !s(23).tag && !s(3).tag, 'nachts keine Sonne');
const hell = h => { const c = f(h); return c.himmel[1] + c.sonne[1] * s(h).dir[1]; };
ok('LK4', hell(23) < 0.4 * hell(12) && hell(23) > 0.15 * hell(12), 'Nacht 15–40 % vom Mittag: ' + (hell(23) / hell(12)).toFixed(2));
ok('LK5', f(23).laternen === 1 && f(12).laternen === 0 && f(19.5).laternen > 0.8, 'Laternen nachts an, mittags aus');
ok('LK6', L.fensterAnteil(21) >= .3 && L.fensterAnteil(21) <= .7 && L.fensterAnteil(3) <= .15 && L.fensterAnteil(12) === 0, 'Fensteranteil');
let n = 0, an = 0; for (let i = 0; i < 4000; i++) { const x = i * 3.7, y = (i % 7) * 3, z = i * 1.3; n++; if (L.fensterAn(x, y, z, 21)) an++; }
ok('LK7', Math.abs(an / n - L.fensterAnteil(21)) < 0.04, 'Zufall trifft den Anteil: ' + (an / n).toFixed(3));
let bleibt = true; for (let i = 0; i < 2000; i++) { const x = i * 2.1, z = i * .7; if (L.fensterAn(x, 3, z, 2) && !L.fensterAn(x, 3, z, 21)) bleibt = false; } ok('LK8', bleibt, 'nachts an ⇒ abends an (gleiche Fenster)');
ok('LK9', L.ladenOffen('Kiosk', 2) && !L.ladenOffen('Bäcker', 2) && L.ladenOffen('Bäcker', 10), 'Läden');
// Laternen an einer geraden Straße: Gehweg bei z=0, Fahrbahn z>1.5
const G = { punkte: [[0, 0], [200, 0]], kanten: [[0, 1, 'gehweg', 200]] }, lat = L.laternen(G, (x, z) => z > 1.5 && z < 9);
ok('LK10', lat.length >= 6 && lat.length <= 8 && lat.every(q => q.z > .8 && q.z < 1.5 && q.rz > 0), 'Laternen am Fahrbahnrand: ' + lat.length);
ok('LK11', L.laternen(G, () => false).length === 0, 'ohne Fahrbahn keine Laterne');
console.log(E.length ? E.join('\n') : 'alle grün'); console.log('ERGEBNIS: ' + (11 - E.length) + ' von 11'); process.exit(E.length ? 1 : 0);
