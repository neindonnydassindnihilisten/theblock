// THE BLOCK – Daten Straßenbahn (ÖPNV II, Teil 9c; Gamedesign-Lauf 12, 26.11.2026, Auftrag 2026-11-26-1826-gamedesign; Bauzettel docs/plan/bauzettel-strassenbahn-gd.md).
// Legt die Linie T1 (Platzhalter) auf das Gleis der Karte: die Richtungen mit Feld `tram` (Bahnhofstraße und Magistrale, Nordtor am Wallring bis zur
// Endstelle am Ort „Endstelle und Kaufhalle“), innere Spur (Gleis in Straßenmitte, straßenbündig), je Kreuzung der gerade Bogen innere Spur → innere Spur.
// Endstellen ohne Wendeschleife (die Karte hat keine): Zweirichtungswagen, Gleiswechsel an der Endstelle – je Endstelle ein Ankunfts-Halt (Gleis der
// Ankunft, nur aussteigen) und ein Abfahrts-Halt (Gegengleis, gleiche Stelle gespiegelt). Format wie oepnv-daten.json (Kern ÖPNV I liest es).
// Aufruf: node tools/karte3/tram_daten.cjs [ausgabe]   → art/karte3/tram-daten.json
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..');
const { Verkehr, lage } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const N = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/spurnetz.json'), 'utf8'));
const V = new Verkehr(N, {});
const R = {
  wagen_l: 18.1, vorn_min_hinten: 7, vorn_rest: 20, gehweg_m: 1.0,
  start_knoten: 7, ende_knoten: 63,                                  // Nordtor (Wallring) … Endstelle (Ort „Endstelle und Kaufhalle“, lage.json)
  // Zwischenhalte nach Lage (y der Haltestelle, Nord-Süd-Achse x = 1175); Namen sind Platzhalter
  zwischen: [['Bahnhof', 1112], ['Nordvorstadt', 800], ['Plattenstraße', 585]],
  automat: ['Nordtor', 'Bahnhof', 'Endstelle']
};
const fehler = [];
const T = N.richtungen.filter(r => r.tram);
const innen = r => N.richtungen[r].spuren.reduce((a, b) => (b.d < a.d ? b : a)).i;
// Kette der Gleis-Richtungen von Knoten a nach Knoten b
function kette(a, b) { const k = []; let n = a; const seen = new Set();
  while (n !== b) { const r = T.find(x => x.von === n && !seen.has(x.id) && !k.some(y => N.richtungen[y].von === x.nach)); if (!r) { fehler.push('Gleis bricht ab an Knoten ' + n); return k; } k.push(r.id); seen.add(r.id); n = r.nach; if (k.length > 40) break; }
  return k; }
const nord = kette(R.start_knoten, R.ende_knoten), sued = kette(R.ende_knoten, R.start_knoten);
const bogen = (r1, r2) => { const b = N.boegen.find(x => x.von[0] === r1 && x.nach[0] === r2 && x.von[1] === innen(r1) && x.nach[1] === innen(r2) && x.art === 'gerade'); if (!b) fehler.push('kein gerader Bogen innen ' + r1 + ' → ' + r2); return b ? b.id : null; };
const L_ = r => V.seg.get('S' + r + '_' + innen(r)).L;
// Halt auf Richtung r, Front bei d; Schild auf dem Gehweg rechts der Fahrtrichtung (weg von der Gegenrichtung), 1 m hinter dem Bordstein
function halt(r, d, anker, schild_von) {
  const sp = innen(r), L = L_(r), m = lage(L, d - R.wagen_l / 2), w = N.richtungen[r].w, dsp = N.richtungen[r].spuren[sp].d;
  let nx = Math.sin(m.w), ny = -Math.cos(m.w); const g = V.gegen.get(r);
  const q = lage(L_(g), L_(g).l / 2), mm = lage(L, L.l / 2); if ((q.x - mm.x) * nx + (q.y - mm.y) * ny > 0) { nx = -nx; ny = -ny; }
  const ab = w / 2 - dsp + R.gehweg_m, h = { r, spur: sp, d: +d.toFixed(1), x: +m.x.toFixed(1), y: +m.y.toFixed(1), sx: +(m.x + nx * ab).toFixed(1), sy: +(m.y + ny * ab).toFixed(1), strasse: N.richtungen[r].strasse, kl: N.richtungen[r].kl, anker };
  if (schild_von) { h.sx = schild_von.sx; h.sy = schild_von.sy; }
  return h;
}
const fenster = r => [R.wagen_l + R.vorn_min_hinten, L_(r).l - R.vorn_rest];
// Halt nahe y (auf der Kette): Richtung, deren Fenster die Lage enthält oder ihr am nächsten liegt
function halt_bei_y(k, y, anker) {
  let best = null;
  for (const r of k) { const L = L_(r), [a, b] = fenster(r); if (b < a) continue;
    for (let d = a; d <= b + 0.01; d += 0.5) { const m = lage(L, d - R.wagen_l / 2), c = Math.abs(m.y - y); if (!best || c < best.c) best = { c, r, d }; } }
  return halt(best.r, best.d, anker);
}
// Endstellen: Abfahrt auf der ersten Richtung ab dem Endknoten; Ankunft gespiegelt auf der Gegenrichtung
// Front der Abfahrt bei Wagenlänge + 20 m: so liegt auch die gespiegelte Ankunft im Fenster (Front ≤ Länge − 20 m, Heck ≥ 7 m)
const ab_d = r => Math.min(fenster(r)[1], R.wagen_l + R.vorn_rest);
const abS = halt(nord[0], ab_d(nord[0]), 'Nordtor'), abN = halt(sued[0], ab_d(sued[0]), 'Endstelle');
// eigenes Schild auf dem Gehweg rechts der Ankunft: ausgestiegen wird rechts, nicht über das Gegengleis (zweiter Prüfer 1.4)
const spiegel = (ab, anker) => { const g = V.gegen.get(ab.r), d = L_(g).l - ab.d + R.wagen_l; return halt(g, d, anker); };
const anS = spiegel(abS, 'Nordtor'), anN = spiegel(abN, 'Endstelle');
const zwN = R.zwischen.map(([n, y]) => halt_bei_y(nord, y, n));
const zwS = zwN.slice().reverse().map(h => { const g = V.gegen.get(h.r), L = L_(g); return halt(g, Math.min(fenster(g)[1], Math.max(fenster(g)[0], L.l - h.d + R.wagen_l)), h.anker); });
const hin = [abS, ...zwN, anN], zur = [abN, ...zwS, anS], halte = hin.concat(zur);
halte.forEach((h, i) => { h.id = 'T1-H' + String(i + 1).padStart(2, '0'); h.ende = i === 0 || i === hin.length - 1 || i === hin.length || i === halte.length - 1; h.ankunft = i === hin.length - 1 || i === halte.length - 1; h.automat = !h.ankunft && R.automat.includes(h.anker); });
// Wege: Bögen von Halt i zum nächsten auf der Kette; Gleiswechsel (Ankunft → Abfahrt) ohne Bogen
const pos = (k, r) => k.indexOf(r);
const wege = halte.map((h, i) => { const n = halte[(i + 1) % halte.length]; if (h.ankunft) return [];
  const k = hin.includes(h) ? nord : sued, a = pos(k, h.r), b = pos(k, n.r); if (a < 0 || b < 0 || b < a) { fehler.push('Halt ' + h.id + ' → ' + n.id + ' nicht auf der Kette'); return []; }
  if (a === b && n.d <= h.d) fehler.push('Halt ' + h.id + ' → ' + n.id + ' rückwärts');
  const w = []; for (let j = a; j < b; j++) w.push(bogen(k[j], k[j + 1])); return w; });
const strecke = (h, n, w) => { if (!w.length && h.r === n.r) return n.d - h.d; if (!w.length) return 0; let s = L_(h.r).l - h.d; for (const bid of w) { s += V.seg.get('B' + bid).L.l; const r = N.boegen[bid].nach[0]; s += r === n.r ? n.d : L_(r).l; } return s; };
const laengen = halte.map((h, i) => +strecke(h, halte[(i + 1) % halte.length], wege[i]).toFixed(1));
const aus = { stand: '26.11.2026, Gamedesign-Lauf 12', quelle: 'tools/karte3/tram_daten.cjs; spurnetz.json (Feld tram), verkehr.js', regeln: R, gleis: { nord, sued },
  linien: [{ id: 'T1', name: 'Straßenbahn T1 (Platzhalter)', art: 'tram', anker: ['Nordtor', 'Bahnhof', 'Nordvorstadt', 'Plattenstraße', 'Endstelle'], halte, wege, laengen, hin: hin.length, wechsel: halte.map((h, i) => h.ankunft ? i : -1).filter(i => i >= 0) }] };
const AUS = process.argv[2] || path.join(ROOT, 'art/karte3/tram-daten.json');
fs.writeFileSync(AUS, JSON.stringify(aus, null, 0));
console.log('T1', halte.length, 'Halte (hin ' + hin.length + '), Gleis nord ' + nord.length + ' / süd ' + sued.length + ' Richtungen; Abschnitte', laengen.map(Math.round).join(' '));
for (const h of halte) console.log(' ', h.id, h.anker, h.strasse, 'r' + h.r, 'd' + h.d, 'y' + h.y, h.ende ? 'Ende' : '', h.ankunft ? 'Ankunft' : '', h.automat ? 'Automat' : '');
if (fehler.length) { console.log('FEHLER:\n  ' + fehler.join('\n  ')); process.exitCode = 1; }
