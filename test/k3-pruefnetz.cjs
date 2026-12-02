// THE BLOCK – Prüfnetze: kleine gebaute Netze im Format des Spurnetzes Karte 3 (wie D.k3v.netz der Probe-Spieldatei; Generator tools/karte3/spurnetz3.py),
// für Szenen, die es auf der Karte nicht oder nur an wenigen Stellen gibt (Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Befund 13 des zweiten Prüfers B1b–B1d:
// Fehlervarianten blieben grün, weil die Karte die Stelle nicht hat). Nur Daten, keine Spielregel; die Prüfung rechnet Lage und Kästen selbst.
'use strict';
const laenge = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
// Kreisbogen um (cx, cy) mit Radius r von Winkel w0 nach w1 (Bogenmaß), Punkte höchstens 0,5 m auseinander
function kreis(cx, cy, r, w0, w1) { const n = Math.max(2, Math.ceil(Math.abs(w1 - w0) * r / 0.5)), P = []; for (let i = 0; i <= n; i++) { const w = w0 + (w1 - w0) * i / n; P.push([cx + r * Math.cos(w), cy + r * Math.sin(w)]); } return P; }
// gerade Strecke von a nach b, Punkte höchstens 5 m auseinander
function gerade(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 5)), P = []; for (let i = 0; i <= n; i++) P.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); return P; }
const verbinde = (...L) => { const P = []; for (const l of L) for (const q of l) if (!P.length || Math.hypot(q[0] - P[P.length - 1][0], q[1] - P[P.length - 1][1]) > 1e-6) P.push(q); return P; };
// knoten: [{art, regel}], richtungen: [{nach, kl?, tempo?, kante? (gleiche Kante = Gegenrichtungen), spuren: [p, …]}], boegen: [{knoten, von: [r, i], nach: [r, i], p, art?, tempo?, feinde?, weicht?}], phasen?
function netz(o) {
  const N = { knoten: o.knoten.map((k, id) => Object.assign({ id, art: 'durch', regel: 'frei' }, k)), richtungen: [], boegen: [], phasen: o.phasen || {}, parken: o.parken || [] };
  o.richtungen.forEach((r, id) => N.richtungen.push({ id, kante: r.kante ?? 1000 + id, kl: r.kl || 'sammel', von: r.von ?? 0, nach: r.nach, tempo: r.tempo ?? 13.89, kreisel: false, ein: false, w: 7, tram: false, park: false, einspurig: false,
    spuren: r.spuren.map((p, i) => ({ i, p, l: +laenge(p).toFixed(2), d: 1.5 + 3 * i })) }));
  o.boegen.forEach((b, id) => N.boegen.push({ id, knoten: b.knoten, von: b.von, nach: b.nach, art: b.art || 'gerade', p: b.p, l: +laenge(b.p).toFixed(2), tempo: b.tempo ?? 5.5, feinde: b.feinde || [], weicht: b.weicht || [] }));
  return N;
}
module.exports = { netz, kreis, gerade, verbinde, laenge };
