// THE BLOCK – Prüfung B1f „Lange Wagen neben der Nachbarspur an Knicken“ (Spur B, Lauf 10, 29.11.2026, Auftrag 2026-11-29-0918-ausbau-b; Bauzettel docs/plan/bauzettel-nebenspur-ab.md).
// Befund: Ladetest B1 2-mal rot in 50 Läufen – ein 12-m-Wagen der Blase neben einem 4,4-m-Wagen auf der Nachbarspur des Wallrings; am Knick der Spur schneidet die Sehne des langen Kastens
// in die Nachbarspur (art/karte3/ausbau-b/b10-b1-flackern.txt). Die Prüfung rechnet die Kästen selbst aus art/karte3/spurnetz.json (Sehne Nase–Heck über die Linie, eigene Trennachsen-Probe;
// LB26: nicht mit den Hilfen des Kerns) und zählt dazu den Zähler des Kerns (z.zusammenstoss).
// Sollwerte nur aus der eigenen Tabelle SOLL (F66). Aufruf: node test/k3-nebenspur.cjs [--ohne-gegenproben] [--nur N1,N2]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['N1 Fall aus dem Ladetest (Wallring, 12 m neben 4,4 m)', 'N2 Alle Engstellen der Stadt (eigene Abtastung)', 'N3 Der Hintere gibt nach, der Vordere fährt wie allein',
  'N4 Unberührt: gerade Stücke und kurze Wagen', 'N5 Langlauf Wallring (Zufallsverkehr, ein Drittel lange Wagen)', 'N6 Stand der Dateien',
  'N7 Spät gesehen: Start 15 m vor der Engstelle', 'N8 Sanft: wer nachgibt, bremst komfortabel', 'N9 Anfahren aus dem Stand neben einem langen Wagen', 'N10 Gleiche Lage: genau einer gibt nach',
  'N11 Langer Wagen steht in der Engstelle', 'N12 Spurwechsel neben einen langen Wagen', 'N13 Bus (Kern-Wagen) statt Sattelzug', 'N14 Beide stehen nebeneinander: einer fährt (Regel 8)',
  'N15 Langer Wagen wartet vor dem Knick und fährt an: der Nachbar hält nicht in seinem Weg (B1h)'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log;
const erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung B1f Nachbarspur (test/k3-nebenspur.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
let V3;
try { require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const N = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/spurnetz.json'), 'utf8'));

// ---------- Sollwerte (eigene Tabelle, F66): Quelle je Zeile ----------
const SOLL = {
  // Längen: Sattelzug 12 m (daten/fahrzeuge.json über wagentypen.js), Klasse gross 7,5 m, normal 4,4 m (verkehr.js LAENGE); Breite nach Länge wie der Zähler des Kerns: über 6 m 2,4, unter 2,5 m 0,8, sonst 1,75
  lang: 12, gross: 7.5, kurz: 4.4, breite: l => l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75,
  // „Berührung“: Eindringtiefe über 15 cm auf allen Trennachsen (so zählt der Kern z.zusammenstoss; verkehr.js ueberlappen) – eigene Rechnung
  spiel: 0.15,
  // N1: Fall aus dem Ladetest (b10-b1-flackern.txt): Spur _1 lang (Nase „vor“ m vor ihrer Engstelle 12/4,4 m), _0 kurz, Versatz der Nase −8 … +8 m in 2-m-Schritten, beide 9 m/s; ohne Regel mindestens 3 Versätze mit Berührung (Fall nicht leer)
  n1: [101, 97], versatz: [-8, -6, -4, -2, 0, 2, 4, 6, 8],
  // Starttempo: das Tempo der Richtung im Spurnetz (art/karte3/spurnetz.json, richtungen[].tempo; Wallring 13,89 m/s) – Befund 10 des zweiten Prüfers (vorher 9 m/s ohne Quelle)
  tempo: r => N.richtungen[r].tempo, n1_leer_min: 3, n1_s: 12,
  // Start: Nase so viele Meter Weg vor der Engstelle (vor dem Anfang der Spur: im Bogen davor, der aus derselben Richtung in die Spur führt wie der des anderen) – vor: 30 m (rund 3,3 s bei 9 m/s,
  // innerhalb der 4 s, die der Kern vorausschaut: verkehr.js NB.zeit_s), spaet: 15 m (N7)
  vor: 30, spaet: 15,
  // N8: wer nachgibt, bremst bei Start vor_n8 = 40 m davor (2,9 s bei 13,89 m/s; bei 30 m standen beide schon nebeneinander, und zurückfallen ging nur mit über 5 m/s² – gemessen 29.11.)
  // höchstens so stark (verkehr.js kannHalten: „komfortabel bremsen mit 3,5 m/s²“) oder wie der andere selbst bremst + n8_folge
  brems_max: 3.5, n8_nach: 10, n8_folge: 0.5, vor_n8: 40,
  // N9: langer Wagen mit 3 m/s, Nase 12 m vor der Engstelle; der andere steht 1–5 m hinter dessen Nase (Tempo 0) und fährt an; 15 s. N10: gleiche Lage 5 m vor der Engstelle, nur die erste Messung (0,1 s; danach liegen sie nicht mehr gleich)
  n9_v: 3, n9_vor: 12, n9_versatz: [1, 3, 5], n9_s: 15, n10_vor: 5, n10_k: 1, n10_hinten: 0.5,
  // N2 (Paar 12/2,1 nach Befund 7: Zweirad 2,1 m; die Straßenbahn, 18,1 m, fährt nur auf den Gleisrichtungen, und dort gibt es keine Engstelle – abgetastet vom zweiten Prüfer, b1f-zweiter-pruefer.md): Abtastung aller Spurpaare gleicher Richtung in 0,5-m-Schritten; Start „vor“ m vor der Engstelle (wie N1); Paare (lang, kurz) wie gemessen; je Engstelle 30 s; beide kommen mindestens 30 m weiter (oder bis 1 m vor das Ende ihrer Spur)
  abtast: 0.5, paare: [[12, 4.4], [12, 7.5], [7.5, 7.5], [12, 12], [12, 2.1]], n2_s: 30, n2_weiter: 30, n2_min_stellen: 8,
  // N3: der Vordere fährt wie allein: Tempo je Schritt höchstens 0,05 m/s anders; der Hintere ist im Mittel langsamer als ohne Regel (Fall nicht leer)
  n3_dv: 0.05, n3_klar: 2,
  // N4: Spurpaare ohne Engstelle (Abtastung mit 12/12) und zwei 4,4-m-Wagen auf Engstellen-Richtungen: Lage und Tempo gleich bis 1 mm
  n4_eps: 0.001, n4_paare: 6, n4_ende: 0,
  // N5: Wallring-Richtungen mit Engstelle; alle 2,5 s auf jeder Spur ein Wagen am Anfang (wenn frei), ein Drittel lang (12 oder 7,5 m); am Ende der Spur fort; 10 Spielminuten, drei Saaten;
  // Durchsatz mit Regel mindestens 85 % von ohne Regel (Wahl W59: lange Wagen nehmen am Knick beide Spuren – etwas Durchsatz darf es kosten); gezählt werden Berührungen derselben Richtung
  // (eigene Rechnung und Zähler des Kerns); die Gegenrichtung am Knick (Lauf 10 gefunden, eigener Befund B1g) steht nur im Beleg
  n5_takt: 2.5, n5_s: 600, n5_saaten: [301, 302, 303], n5_anteil_lang: 1 / 3, n5_durchsatz: 0.85, n5_min_lang_paare: 20,
  // N5: niemand steht länger als 45 s am Stück (verkehr.md Regel 18: so lange darf ein Wagen stehen, dann nimmt ihn der letzte Ausweg heraus)
  n5_steht_s: 45,
  // N11: langer Wagen steht (Höchsttempo 0,001 m/s) mit der Nase an seiner Engstelle; der andere kommt mit dem Tempo der Richtung, Nase n11_vor m vor seiner Stelle; 15 s – kürzer als die
  // kleinste Geduld (verkehr.js STIL.forsch.geduld_s 15 s, ab Stand gezählt): danach fährt nach Regel 8 einer (N14). N12: langer Wagen 25 m vor der Engstelle, der kurze 2, 6 oder 10 m hinter dessen Heck (auch noch im Bogen davor)
  // auf dessen Spur, sein Weg geht aus der Nachbarspur (er wechselt), beide 9 m/s; 20 s
  // N15 (B1h, Lauf 13, 29.11.): der lange Wagen steht mit der Nase n15_vor m vor seiner Engstelle (wie vor einer Zone der Gegenrichtung, B1g: vor ihm ein Hindernis, Kreis n15_r m, n15_h m vor der Nase)
  // und fährt nach n15_los s an (Hindernis weg); der andere kommt mit dem Tempo der Richtung, Nase n15_abstand m hinter der eigenen Stelle; n15_s s (unter den 45 s von Regel 18); beide kommen n15_weiter m weiter.
  // Gemessen 29.11., Lauf 13 (art/karte3/ausbau-b/b13-ursache.txt): im Langlauf N5 hielt der Nachbar neben dem wartenden Sattelzug, beim Anfahren schwenkte der in ihn – Regel 8 löste das Patt mit Berührung
  n15_vor: [0, 3, 6], n15_los: [3, 6, 10], n15_abstand: 30, n15_s: 40, n15_weiter: 10, n15_min: 60, n15_h: 2, n15_r: 0.5,
  n11_vor: 40, n11_s: 15, n14_versatz: [-12, -10, -8, -6, -4, -2, 0], n14_s: 60, n14_weiter: 10, n12_vor: 25, n12_hinter: [2, 6, 10], n12_v: 9, n12_s: 20,
};

// ---------- eigene Geometrie ----------
const spur = (r, i) => N.richtungen[r].spuren.find(s => s.i === i);
function linieE(p) { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, s, l: s[s.length - 1] }; }
function punktE(L, d) {
  if (d <= 0) { const a = L.p[0], b = L.p[1], w = Math.atan2(b[1] - a[1], b[0] - a[0]); return [a[0] + Math.cos(w) * d, a[1] + Math.sin(w) * d]; }
  if (d >= L.l) { const n = L.p.length, a = L.p[n - 2], b = L.p[n - 1], w = Math.atan2(b[1] - a[1], b[0] - a[0]); return [b[0] + Math.cos(w) * (d - L.l), b[1] + Math.sin(w) * (d - L.l)]; }
  let k = 1; while (L.s[k] < d) k++; const t = (d - L.s[k - 1]) / (L.s[k] - L.s[k - 1]), a = L.p[k - 1], b = L.p[k]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
// Kasten als vier Ecken: Sehne von der Heckmitte (d − l auf der Linie) zur Nase (d)
function ecken(L, d, l) { const f = punktE(L, d), h = punktE(L, d - l), dx = f[0] - h[0], dy = f[1] - h[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, b = SOLL.breite(l) / 2;
  const mx = (f[0] + h[0]) / 2, my = (f[1] + h[1]) / 2, hl = l / 2; return [[mx + ux * hl - uy * b, my + uy * hl + ux * b], [mx + ux * hl + uy * b, my + uy * hl - ux * b], [mx - ux * hl + uy * b, my - uy * hl - ux * b], [mx - ux * hl - uy * b, my - uy * hl + ux * b]]; }
function beruehrt(P, Q) {   // Trennachsen-Probe an den Kanten beider Vierecke; Berührung = auf jeder Achse über SOLL.spiel ineinander
  for (const E of [P, Q]) for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4], nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny); const ax = nx / n, ay = ny / n;
    let p0 = Infinity, p1 = -Infinity, q0 = Infinity, q1 = -Infinity; for (const c of P) { const v = c[0] * ax + c[1] * ay; p0 = Math.min(p0, v); p1 = Math.max(p1, v); } for (const c of Q) { const v = c[0] * ax + c[1] * ay; q0 = Math.min(q0, v); q1 = Math.max(q1, v); }
    if (Math.min(p1, q1) - Math.max(p0, q0) <= SOLL.spiel) return false; }
  return true;
}
const LIN = new Map(); const lin = (r, i) => { const k = r + '_' + i; if (!LIN.has(k)) LIN.set(k, linieE(spur(r, i).p)); return LIN.get(k); };
// Engstellen: für Längen (la auf Spur i, lb auf Spur j) die Lagen der Nasen, an denen sich die Kästen berühren (nur Nasen ab der eigenen Länge: das Heck liegt dann auf der Spur)
function engstellen(la, lb) { const R = [];
  for (const r of N.richtungen) { if (r.spuren.length < 2) continue;
    for (const si of r.spuren) for (const sj of r.spuren) { if (si.i === sj.i) continue; const Li = lin(r.id, si.i), Lj = lin(r.id, sj.i); let e = null;
      for (let di = la; di <= Li.l; di += SOLL.abtast) { const P = ecken(Li, di, la), fi = punktE(Li, di);
        for (let dj = lb; dj <= Lj.l; dj += SOLL.abtast) { const fj = punktE(Lj, dj); if (Math.abs(fi[0] - fj[0]) > la + lb || Math.abs(fi[1] - fj[1]) > la + lb) continue;
          if (beruehrt(P, ecken(Lj, dj, lb))) { if (!e) e = { r: r.id, i: si.i, j: sj.i, la, lb, di, dj, n: 0 }; e.n++; } } }
      if (e) R.push(e); } }
  return R; }

// ---------- Szenen ----------
function welt() { return new V3.Verkehr(N, {}); }
// zwei (oder mehr) Wagen setzen und rechnen; misst je Schritt (alle 0,1 s) die eigene Berührung zwischen allen Paaren auf verschiedenen Spuren
function lauf(wagen, sek, o = {}) {
  const V = o.V || welt(); if (o.aus && V3.NB) V3.NB.lang_m = Infinity;
  // ziel −1: ohne Weg und ohne Ziel gälte ein Wagen beim Einbiegen aus dem Bogen in die Spur als angekommen (verkehr.js: fertig)
  const A = wagen.map(w => V.neu(w.seg || 'S' + w.r + '_' + w.i, w.d, { laenge: w.l, klasse: w.l > 6 ? 'gross' : 'normal', v: w.v, ziel: w.ziel === undefined ? -1 : w.ziel, typ: w.typ, vmax: w.vmax }));
  // mit Weg (zielR): der Kern plant ihn wie für die Wagen der Blase (fahrt) – am Ende der Spur geht es durch die Kreuzung weiter
  A.forEach((a, x) => { if (wagen[x].zielR !== undefined) V.fahrt(a, wagen[x].zielR); if (wagen[x].bogen !== undefined) { a.weg = [wagen[x].bogen]; a.ziel = N.boegen[wagen[x].bogen].nach[0]; } });
  const spurD = A.map(() => []), tempo = A.map(() => []), segs = A.map(() => []); let ber = 0;
  try {
    for (let k = 0; k < sek * 30; k++) {
      if (o.jeSchritt) o.jeSchritt(k, A, V);   // N15: Anfahren nach einer festen Zeit
      V.schritt(1 / 30);
      if (k % 3 !== 2) continue;
      for (let x = 0; x < A.length; x++) { spurD[x].push(A[x].d); tempo[x].push(A[x].v); segs[x].push(A[x].seg); }
      for (let x = 0; x < A.length; x++) for (let y = x + 1; y < A.length; y++) { const a = A[x], b = A[y]; if (a.seg === b.seg || a.seg[0] !== 'S' || b.seg[0] !== 'S') continue;
        const [ra, ia] = a.seg.slice(1).split('_').map(Number), [rb, ib] = b.seg.slice(1).split('_').map(Number); if (ra !== rb) continue;
        if (a.d < a.l || b.d < b.l) continue;
        if (beruehrt(ecken(lin(ra, ia), a.d, a.l), ecken(lin(rb, ib), b.d, b.l))) ber++; }
    }
  } finally { if (o.aus && V3.NB) V3.NB.lang_m = NB0; }
  return { ber, kern: V.z.zusammenstoss, A, spurD, tempo, segs, V };
}
// stärkste Verzögerung eines Wagens (aus dem Tempo alle 0,1 s)
const brems = (t, nur) => { let m = 0; for (let k = 1; k < t.length; k++) if (!nur || nur(k)) m = Math.max(m, (t[k - 1] - t[k]) / 0.1); return m; };
// Schritte, in denen der Wagen x noch vor dem Ende seiner Engstelle + n8_nach liegt (im Bogen vor der Spur oder auf der Spur bis dort; nicht in späteren Bögen) – danach hält ein Wagen ohne Weg am Ende der Spur (keine Messung der Regel)
const vorEnde = (m, x, lane, dz) => { const k0 = m.segs[x].indexOf(lane), k1 = k0 < 0 ? -1 : m.segs[x].findIndex((s, k) => k > k0 && s !== lane); return k => (k0 < 0 || k < k0) ? m.segs[x][k][0] === 'B' : ((k1 < 0 || k < k1) && m.spurD[x][k] <= dz + SOLL.n8_nach); };
// Aufstellen: Nase an Lage p der Spur i (p < 0.5: im Bogen davor, p Meter vor dem Anfang der Spur); der Bogen kommt aus der Richtung, die auch in die Spur j des anderen führt
const rein = (r, i) => N.boegen.filter(q => q.nach[0] === r && q.nach[1] === i);
function aufstellen(r, i, j, p) {
  if (p >= 0.5) return { seg: 'S' + r + '_' + i, d: p };
  const Bj = rein(r, j), B = rein(r, i).find(q => Bj.some(z => z.von[0] === q.von[0] && z.von[1] !== q.von[1])); if (!B) return null;
  const L = linieE(B.p), d = L.l + p; return d >= 0.5 ? { seg: 'B' + B.id, d } : null;
}
// ein Paar an einer Engstelle e, beide Nasen „vor“ m Weg vor ihrer Stelle (Versatz o zusätzlich für den zweiten)
// mit Weg über die Kreuzung am Ende (wie die Wagen der Blase; Befund 11 des zweiten Prüfers: ohne Weg hielten die Wagen am Ende der Spur, und wer vorn bremste, war ein Kunstfall):
// je Wagen der Bogen aus seiner Spur in dieselbe Straße, sonst der erste
// (der Bogen geht aus der eigenen Spur – kein Spurwechsel; mit V.fahrt plante der Kern teils über die andere Spur, und der Wagen wechselte allein, aber nicht neben dem anderen)
const ausfahrt = (r, i) => { const B = N.boegen.filter(q => q.von[0] === r && q.von[1] === i); const g = B.find(q => N.richtungen[q.nach[0]].strasse === N.richtungen[r].strasse && N.richtungen[q.nach[0]].kante !== N.richtungen[r].kante) || B[0]; return g ? g.id : undefined; };
function paar(e, vor, o = 0) { const a = aufstellen(e.r, e.i, e.j, e.di - vor), b = aufstellen(e.r, e.j, e.i, e.dj - vor + o); if (!a || !b) return null;
  const v = SOLL.tempo(e.r); return [Object.assign(a, { l: e.la, v, bogen: ausfahrt(e.r, e.i) }), Object.assign(b, { l: e.lb, v, bogen: ausfahrt(e.r, e.j) })]; }
// steht ein Wagen im Bogen vor seiner Spur (unter 0,3 m/s)? Befund 3 des zweiten Prüfers: nicht in der Kreuzung stehen bleiben (StVO § 11 Abs. 1, aus dem Wissen)
const standImBogen = (m, x, lane) => { const k0 = m.segs[x].indexOf(lane); for (let k = 0; k < (k0 < 0 ? m.segs[x].length : k0); k++) if (m.segs[x][k][0] === 'B' && m.tempo[x][k] < 0.3) return true; return false; };
// wer gibt nach: der mit der Nase weiter hinten (Lage auf der eigenen Spur, vor dem Anfang negativ)
const lageNase = w => w.seg[0] === 'S' ? w.d : w.d - linieE(N.boegen[+w.seg.slice(1)].p).l;
const NB0 = V3.NB ? V3.NB.lang_m : null;

// ---------- N1 ----------
if (will('N1')) {
  const P = P_('N1'); let ber = 0, kern = 0, leer = 0, faelle = 0; const b = [];
  for (const r of SOLL.n1) { const e = engstellen(SOLL.lang, SOLL.kurz).find(q => q.r === r && q.i === 1 && q.j === 0); if (!e) { b.push('Richtung ' + r + ': keine Engstelle 12/4,4 m auf Spur 1/0'); continue; }
    for (const o of SOLL.versatz) {
    const w = paar(e, SOLL.vor, o); if (!w) { b.push('Richtung ' + r + ': nicht aufstellbar'); continue; }
    const m = lauf(w, SOLL.n1_s), m0 = V3.NB ? lauf(w, SOLL.n1_s, { aus: true }) : m; faelle++;
    ber += m.ber; kern += m.kern; if (m0.ber > 0) leer++;
    if (m.ber || m.kern) b.push('Richtung ' + r + ', Versatz ' + o + ' m: ' + m.ber + ' Berührungen (Kern ' + m.kern + ')');
  } }
  const leerOk = !V3.NB || leer >= SOLL.n1_leer_min;
  pruef(P, faelle === SOLL.n1.length * SOLL.versatz.length && ber === 0 && kern === 0 && leerOk, faelle + ' Fälle: ' + ber + ' Berührungen (eigene Rechnung), Kern zählt ' + kern + (V3.NB ? ' · ohne Regel ' + leer + ' Fälle mit Berührung (mindestens ' + SOLL.n1_leer_min + ')' : ' · Kern ohne NB (Regel fehlt)') + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- N2 ----------
let ENG = null; const eng = () => ENG || (ENG = SOLL.paare.map(([la, lb]) => engstellen(la, lb)).flat());
if (will('N2')) {
  const P = P_('N2'), E = eng(); let ber = 0, kern = 0, haengt = 0; const b = [];
  let ohne = 0, stand = 0;
  for (const e of E) {
    const Li = lin(e.r, e.i), Lj = lin(e.r, e.j);
    // Startlage: beide „vor“ m Weg vor der Engstelle, mit dem gemessenen Versatz, Tempo 9 m/s (vor dem Anfang der Spur im Bogen davor)
    const w = paar(e, SOLL.vor); if (!w) { ohne++; continue; }
    const m = lauf(w, SOLL.n2_s); ber += m.ber; kern += m.kern; for (let x = 0; x < 2; x++) if (standImBogen(m, x, 'S' + e.r + '_' + (x ? e.j : e.i))) stand++;
    // weiter: irgendwann auf der eigenen Spur mindestens n2_weiter m über den Start hinaus (oder bis 1 m vor ihr Ende), oder nach der Spur schon weitergefahren
    const weiter = m.A.map((a, x) => { const L = x ? Lj : Li, lane = 'S' + e.r + '_' + (x ? e.j : e.i), ziel = Math.min(Math.max(0, lageNase(w[x])) + SOLL.n2_weiter, L.l - 1); let auf = false;
      for (let k = 0; k < m.segs[x].length; k++) { if (m.segs[x][k] === lane) { auf = true; if (m.spurD[x][k] >= ziel) return true; } else if (auf) return true; } return false; });
    if (!weiter.every(Boolean)) { haengt++; b.push('hängt: Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m'); }
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ' Spur ' + e.i + '/' + e.j + ' ' + e.la + '/' + e.lb + ' m: ' + m.ber + ' (Kern ' + m.kern + ')');
  }
  pruef(P, E.length >= SOLL.n2_min_stellen && ohne <= E.length / 4 && ber === 0 && kern === 0 && haengt === 0 && stand === 0, E.length + ' Engstellen (mindestens ' + SOLL.n2_min_stellen + ', davon ' + ohne + ' nicht aufstellbar, höchstens ein Viertel; ' + SOLL.paare.map(p => p.join('/')).join(', ') + ' m): ' + ber + ' Berührungen, Kern ' + kern + ', ' + haengt + ' kommen nicht weiter, ' + stand + '-mal steht einer im Bogen davor' + (b.length ? ' · ' + b.slice(0, 5).join('; ') : ''));
}
// ---------- N3 ----------
if (will('N3')) {
  const P = P_('N3'); let fehlV = 0, langsamer = 0, faelle = 0; const b = [];
  for (const r of SOLL.n1) { const e = engstellen(SOLL.lang, SOLL.kurz).find(q => q.r === r && q.i === 1 && q.j === 0); if (!e) continue;
    for (const o of SOLL.versatz) {
    if (o === 0) continue;
    const w = paar(e, SOLL.vor, o); if (!w) continue; const f = { r };
    const q1 = lageNase(w[1]), vorn = (q1 > 0 ? q1 * lin(r, 1).l / lin(r, 0).l : q1) > lageNase(w[0]) ? 1 : 0, hinten = 1 - vorn;
    const m = lauf(w, SOLL.n1_s), allein = lauf([w[vorn]], SOLL.n1_s), ohne = lauf(w, SOLL.n1_s, { aus: true }); faelle++;
    // nur Fälle mit klarer Rangfolge am Start (Nasen mindestens n3_klar m auseinander, umgerechnet auf Spur 1; vor dem Anfang der Spur nicht umgerechnet wie im Kern) – sonst kann sie wechseln
    const p1 = lageNase(w[1]), p1u = p1 > 0 ? p1 * lin(r, 1).l / lin(r, 0).l : p1; if (Math.abs(p1u - lageNase(w[0])) < SOLL.n3_klar) continue;
    const lane = 'S' + r + '_' + (vorn ? 0 : 1), dz = vorn ? e.dj : e.di, fen = vorEnde(m, vorn, lane, dz);
    const dv = Math.max(0, ...m.tempo[vorn].map((v, k) => fen(k) ? Math.abs(v - allein.tempo[0][k]) : 0));
    if (dv > SOLL.n3_dv) { fehlV++; b.push('Richtung ' + f.r + ', Versatz ' + o + ': der Vordere ' + dv.toFixed(2) + ' m/s anders'); }
    // gefahrene Strecke aus dem Tempo (alle 0,1 s; die Lage springt am Ende der Spur auf den Bogen)
    const strecke = t => t.reduce((s, v) => s + v * 0.1, 0), mit = strecke(m.tempo[hinten]), oh = strecke(ohne.tempo[hinten]);
    if (ohne.ber > 0 && mit < oh - 0.5) langsamer++;
    if (ohne.ber > 0 && !(mit < oh - 0.5)) b.push('Richtung ' + f.r + ', Versatz ' + o + ': der Hintere nicht langsamer (' + mit.toFixed(1) + ' / ' + oh.toFixed(1) + ' m)');
  } }
  pruef(P, fehlV === 0 && langsamer >= SOLL.n1_leer_min && b.filter(x => /nicht langsamer/.test(x)).length === 0, faelle + ' Fälle: der Vordere ' + fehlV + '-mal anders als allein (Grenze ' + SOLL.n3_dv + ' m/s); der Hintere in ' + langsamer + ' Fällen mit Berührung ohne Regel langsamer' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- N4 ----------
if (will('N4')) {
  const P = P_('N4'); let abw = 0, faelle = 0; const b = [];
  if (!V3.NB) pruef(P, false, 'Kern ohne NB (Regel fehlt)');
  else {
    const mitEng = new Set(engstellen(SOLL.lang, SOLL.lang).map(e => e.r));
    const frei = N.richtungen.filter(r => r.spuren.length >= 2 && !mitEng.has(r.id) && Math.min(...r.spuren.map(s => lin(r.id, s.i).l)) > 40).slice(0, SOLL.n4_paare);
    const vergleiche = (w, txt) => { const m = lauf(w, 8), o = lauf(w, 8, { aus: true }); faelle++;
      // verglichen wird, bis eine Nase im Lauf ohne Regel n4_ende m vor das Ende ihrer Spur kommt (0: bis zum Ende der Spur; in Fassung 2 mit den Bögen aus der Nachbarspur waren es 15 m,
      // die Bögen sind wieder gestrichen)
      const bis = o.tempo[0].findIndex((_, k) => w.some((q, x) => { const s = o.segs[x][k]; return s[0] !== 'S' || o.spurD[x][k] > lin(+s.slice(1).split('_')[0], +s.split('_')[1]).l - SOLL.n4_ende; }));
      const K = bis < 0 ? o.tempo[0].length : bis;
      let d = 0; for (let x = 0; x < w.length; x++) for (let k = 0; k < K; k++) d = Math.max(d, Math.abs(m.spurD[x][k] - o.spurD[x][k]), Math.abs(m.tempo[x][k] - o.tempo[x][k]));
      if (d > SOLL.n4_eps) { abw++; b.push(txt + ': ' + d.toFixed(3)); } };
    // mit Weg geradeaus in die nächste Richtung (wie die Wagen der Blase): am Ende der Spur geht es über die Kreuzung weiter, wo die Regel nicht gilt (dort regelt G13 die Freigabe)
    // je Richtung jede Ausfahrt am Ende (geradeaus, links, rechts): beide Wagen mit demselben Ziel
    const ausf = r => N.richtungen.filter(q => q.von === r.nach && q.kante !== r.kante).map(q => q.id);
    let mitWeg = 0;
    for (const r of frei) { for (const o of [-4, 0, 4]) vergleiche([{ r: r.id, i: 1, d: 14, l: SOLL.lang, v: SOLL.tempo(r.id) }, { r: r.id, i: 0, d: 14 + o, l: SOLL.gross, v: SOLL.tempo(r.id) }], 'gerade Richtung ' + r.id + ' Versatz ' + o);
      for (const z of ausf(r)) { mitWeg++; vergleiche([{ r: r.id, i: 1, d: 30, l: SOLL.lang, v: SOLL.tempo(r.id), zielR: z }, { r: r.id, i: 0, d: 30, l: SOLL.gross, v: SOLL.tempo(r.id), zielR: z }], 'Richtung ' + r.id + ' mit Weg nach ' + z); }
      // zwei 12-m-Wagen 25 m vor dem Ende, beide mit Weg in dieselbe Richtung, in die aus beiden Spuren ein Bogen führt (gemessen 29.11.: an der Kaistraße, Richtung 1, berühren sich ihre Kästen
      // erst in den Bögen – das ist Sache der Freigabe, die Regel darf dort nicht schon auf der Spur bremsen)
      const bs = N.boegen.filter(q => q.von[0] === r.id), z2 = bs.find(q => bs.some(p => p.von[1] !== q.von[1] && p.nach[0] === q.nach[0])), L = lin(r.id, 0).l;
      if (z2) for (const o of [-4, 0, 4]) { mitWeg++; vergleiche([{ r: r.id, i: 1, d: L - 25, l: SOLL.lang, v: SOLL.tempo(r.id), zielR: z2.nach[0] }, { r: r.id, i: 0, d: L - 25 + o, l: SOLL.lang, v: SOLL.tempo(r.id), zielR: z2.nach[0] }], 'Richtung ' + r.id + ' zwei 12 m mit Weg nach ' + z2.nach[0] + ', Versatz ' + o); } }
    b.push(mitWeg + ' Fälle mit Weg über die Kreuzung');
    for (const r of SOLL.n1) for (const o of [-4, -2, 0, 2]) vergleiche([{ r, i: 1, d: 20, l: SOLL.kurz, v: SOLL.tempo(r) }, { r, i: 0, d: 20 + o, l: SOLL.kurz, v: SOLL.tempo(r) }], 'zwei kurze, Richtung ' + r + ' Versatz ' + o);
    pruef(P, frei.length >= SOLL.n4_paare && mitWeg >= 6 && abw === 0, faelle + ' Fälle (' + frei.length + ' Richtungen ohne Engstelle, dazu zwei 4,4-m-Wagen an den Engstellen): ' + abw + ' fahren anders als ohne Regel' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
  }
}
// ---------- N5 ----------
if (will('N5')) {
  const P = P_('N5'); const E = engstellen(SOLL.lang, SOLL.kurz), RS = [...new Set(E.map(e => e.r))].filter(r => N.richtungen[r].strasse === 'Wallring');
  const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const lang = (saat, aus) => {
    const V = welt(), Z = zufall(saat); if (aus && V3.NB) V3.NB.lang_m = Infinity; let ber = 0, durch = 0, langPaare = 0, naechst = 0; const kern = { gleich: 0, gegen: 0, sonst: 0 }; let stehMax = 0; const steh = new Map();
    // Zähler des Kerns nach Art: beide auf Spuren derselben Richtung / der Gegenrichtung derselben Kante / sonst (Bogen, Anfang der Spur)
    const st0 = V.stoss.bind(V), rOf = x => x.seg && x.seg[0] === 'S' ? +x.seg.slice(1).split('_')[0] : null;
    V.stoss = (a, b, wie) => { if (wie === 'welt') { const ra = rOf(a), rb = rOf(b); if (ra !== null && ra === rb) kern.gleich++; else if (ra !== null && rb !== null && N.richtungen[ra].kante === N.richtungen[rb].kante) kern.gegen++; else kern.sonst++; } return st0(a, b, wie); };
    try {
      for (let k = 0; k < SOLL.n5_s * 30; k++) {
        if (k >= naechst) { naechst += SOLL.n5_takt * 30;
          for (const r of RS) for (const s of N.richtungen[r].spuren) { const l = Z() < SOLL.n5_anteil_lang ? (Z() < 0.5 ? SOLL.lang : SOLL.gross) : SOLL.kurz, id = 'S' + r + '_' + s.i;
            if (V.platzFrei(id, l + 0.5, 8, l)) V.neu(id, l + 0.5, { laenge: l, klasse: l > 6 ? 'gross' : 'normal', v: 8 }); } }
        V.schritt(1 / 30);
        if (k % 3 !== 2) continue;
        for (const a of [...V.autos]) { const L = V.seg.get(a.seg).L.l; if (a.seg[0] === 'S' && a.d >= L - 1.5) { durch++; V.entferne(a, 'test'); continue; }
          // gegenseitiges Warten (Befund 13): längste Zeit, die ein Wagen am Stück steht
          const s0 = a.v < 0.3 ? (steh.get(a.nr) || 0) + 0.1 : 0; steh.set(a.nr, s0); stehMax = Math.max(stehMax, s0); }
        for (const r of RS) { const sp = N.richtungen[r].spuren; for (const si of sp) for (const sj of sp) { if (si.i >= sj.i) continue;
          for (const a of V.seg.get('S' + r + '_' + si.i).autos) for (const b of V.seg.get('S' + r + '_' + sj.i).autos) { if (Math.abs(a.d - b.d) > a.l + b.l + 2 || a.d < a.l || b.d < b.l) continue;
            if (a.l > 6 || b.l > 6) langPaare++;
            if (beruehrt(ecken(lin(r, si.i), a.d, a.l), ecken(lin(r, sj.i), b.d, b.l))) ber++; } } }
      }
    } finally { if (aus && V3.NB) V3.NB.lang_m = NB0; }
    return { ber, durch, langPaare, kern, steht: stehMax };
  };
  let ber = 0, kern = 0, schlecht = 0, lp = 0; const b = [];
  for (const s of SOLL.n5_saaten) { const m = lang(s, false), o = lang(s, true); ber += m.ber; kern += m.kern.gleich; lp += m.langPaare;
    const q = o.durch ? m.durch / o.durch : 0; if (q < SOLL.n5_durchsatz) schlecht++;
    if (m.steht > SOLL.n5_steht_s) schlecht++;
    b.push('saat ' + s + ': längstes Stehen ' + m.steht.toFixed(1) + ' s (ohne Regel ' + o.steht.toFixed(1) + '), ' + m.ber + ' Berührungen (ohne Regel ' + o.ber + '), Kern derselben Richtung ' + m.kern.gleich + ' (ohne Regel ' + o.kern.gleich + '; Gegenrichtung ' + m.kern.gegen + ', sonst ' + m.kern.sonst + ' – nicht Teil von B1f, Befund B1g), durch ' + m.durch + ' / ' + o.durch + ' (' + (100 * q).toFixed(0) + ' %)'); }
  pruef(P, RS.length >= 4 && ber === 0 && kern === 0 && schlecht === 0 && lp >= SOLL.n5_min_lang_paare, RS.length + ' Richtungen des Wallrings, ' + SOLL.n5_s / 60 + ' Spielminuten je Saat, Nachbarn mit langem Wagen nah ' + lp + '-mal · ' + b.join(' · '));
}
// ---------- N7 ----------
// spät gesehen (die Blase setzt Wagen auch nah an eine Engstelle, ein Spurwechsel bringt zwei nebeneinander): Start 15 m vor der Engstelle; stark bremsen ist erlaubt, berühren nicht
if (will('N7')) {
  const P = P_('N7'), E = eng(); let ber = 0, kern = 0, faelle = 0, stand = 0; const b = [];
  for (const e of E) { const w = paar(e, SOLL.spaet); if (!w) continue; const m = lauf(w, SOLL.n2_s); faelle++; ber += m.ber; kern += m.kern; for (let x = 0; x < 2; x++) if (standImBogen(m, x, 'S' + e.r + '_' + (x ? e.j : e.i))) stand++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ' Spur ' + e.i + '/' + e.j + ' ' + e.la + '/' + e.lb + ' m: ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= E.length * 3 / 4 && ber === 0 && kern === 0 && stand === 0, faelle + ' von ' + E.length + ' Engstellen, Start ' + SOLL.spaet + ' m davor: ' + ber + ' Berührungen, Kern ' + kern + ', ' + stand + '-mal steht einer im Bogen davor' + (b.length ? ' · ' + b.slice(0, 5).join('; ') : ''));
}
// ---------- N8 ----------
if (will('N8')) {
  // Grenze je Wagen: brems_max, oder so stark, wie der andere im selben Fenster selbst bremst (+ n8_folge) – wer einem bremsenden Wagen folgt, bremst mit (Wahl W60)
  const P = P_('N8'), E = eng(); let schlimm = -Infinity, wo = '', faelle = 0, nach = 0, max = 0;
  for (const e of E) { const w = paar(e, SOLL.vor_n8); if (!w) continue; const m = lauf(w, SOLL.n2_s), o = lauf(w, SOLL.n2_s, { aus: true }); faelle++;
    const lane = x => 'S' + e.r + '_' + (x ? e.j : e.i), dz = x => x ? e.dj : e.di, bm = [0, 1].map(x => brems(m.tempo[x], vorEnde(m, x, lane(x), dz(x))));
    for (let x = 0; x < 2; x++) { const bo = brems(o.tempo[x], vorEnde(o, x, lane(x), dz(x))), grenze = Math.max(SOLL.brems_max, bm[1 - x] + SOLL.n8_folge); if (bm[x] > bo + 0.05) nach++; max = Math.max(max, bm[x]);
      if (bm[x] - grenze > schlimm) { schlimm = bm[x] - grenze; wo = 'Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m, Wagen ' + (x + 1) + ': ' + bm[x].toFixed(2) + ' m/s², der andere ' + bm[1 - x].toFixed(2); } } }
  pruef(P, faelle >= E.length * 3 / 4 && nach >= SOLL.n1_leer_min && schlimm <= 0, faelle + ' Engstellen, Start ' + SOLL.vor_n8 + ' m davor: stärkste Verzögerung ' + max.toFixed(2) + ' m/s²; am nächsten an der Grenze (höchstens ' + SOLL.brems_max + ' oder der andere + ' + SOLL.n8_folge + '): ' + wo + ' · ' + nach + '-mal bremst einer stärker als ohne Regel (Fall nicht leer)');
}
// ---------- N9 ----------
// der Hintere steht (Tempo 0) knapp hinter der Nase eines langen Wagens, der langsam in die Engstelle rollt; er fährt an – wer nur mit seinem jetzigen Tempo vorausschaut, sieht die Berührung zu spät
if (will('N9')) {
  const P = P_('N9'), E = eng().filter(e => e.la > 6 && e.lb < e.la); let ber = 0, kern = 0, faelle = 0, leer = 0; const b = [];
  for (const e of E) for (const o of SOLL.n9_versatz) {
    const a = aufstellen(e.r, e.i, e.j, e.di - SOLL.n9_vor), c = aufstellen(e.r, e.j, e.i, e.di - SOLL.n9_vor - o); if (!a || !c || a.seg[0] !== 'S' || c.seg[0] !== 'S') continue;
    const w = [Object.assign(a, { l: e.la, v: SOLL.n9_v }), Object.assign(c, { l: e.lb, v: 0 })];
    const m = lauf(w, SOLL.n9_s), m0 = lauf(w, SOLL.n9_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber > 0) leer++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m, ' + o + ' m hinter der Nase: ' + m.ber + ' (Kern ' + m.kern + ')');
  }
  pruef(P, faelle >= 10 && leer >= SOLL.n1_leer_min && ber === 0 && kern === 0, faelle + ' Fälle (langer Wagen mit ' + SOLL.n9_v + ' m/s, ' + SOLL.n9_vor + ' m vor der Engstelle; der andere steht ' + SOLL.n9_versatz.join('/') + ' m hinter dessen Nase): ' + ber + ' Berührungen, Kern ' + kern + ' · ohne Regel ' + leer + ' Fälle mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- N10 ----------
// zwei gleich lange Wagen auf den beiden Spuren, die Nase des zweiten genau auf die Lage des ersten umgerechnet (Länge der Spuren wie im Kern), n10_vor m vor der Engstelle des ersten:
// genau einer bremst in der ersten Messung (der mit der höheren Nummer)
if (will('N10')) {
  const P = P_('N10'), E = eng().filter(e => e.la === e.lb); let faelle = 0, faelle2 = 0, falsch = 0; const b = [];
  for (const e of E) {
    const da = e.di - SOLL.n10_vor; if (da < e.la) continue;
    const a = { seg: 'S' + e.r + '_' + e.i, d: da }, c = { seg: 'S' + e.r + '_' + e.j, d: da * lin(e.r, e.j).l / lin(e.r, e.i).l };
    const w = [Object.assign(a, { l: e.la, v: SOLL.tempo(e.r), bogen: ausfahrt(e.r, e.i) }), Object.assign(c, { l: e.lb, v: SOLL.tempo(e.r), bogen: ausfahrt(e.r, e.j) })], m = lauf(w, SOLL.n2_s), o = lauf(w, SOLL.n2_s, { aus: true });
    const lane = x => 'S' + e.r + '_' + (x ? e.j : e.i), dz = x => x ? e.dj : e.di;
    // nur die ersten n10_k Messungen: danach rechnen die Spuren verschieden lang um, und wer vorn ist, kann wechseln
    const bremst = [0, 1].map(x => m.tempo[x].some((v, k) => k < SOLL.n10_k && o.tempo[x][k] - v > SOLL.n3_dv / 5));
    if (!bremst[0] && !bremst[1]) continue; faelle++;
    if (bremst[0] || !bremst[1]) { falsch++; b.push('Richtung ' + e.r + ' ' + e.la + ' m: Nr. 1 ' + (bremst[0] ? 'bremst' : 'fährt') + ', Nr. 2 ' + (bremst[1] ? 'bremst' : 'fährt')); }
    // dazu: Nr. 1 liegt n10_hinten m hinter Nr. 2 – dann bremst Nr. 1, nicht die höhere Nummer (Fehlervariante W3 des zweiten Prüfers: Gleichstand bis 1 m)
    const c2 = { seg: c.seg, d: c.d + SOLL.n10_hinten * lin(e.r, e.j).l / lin(e.r, e.i).l }, w2 = [Object.assign({}, w[0]), Object.assign(c2, { l: e.lb, v: SOLL.tempo(e.r), bogen: w[1].bogen })];
    const m2 = lauf(w2, 2), o2 = lauf(w2, 2, { aus: true }), br2 = [0, 1].map(x => m2.tempo[x].some((v, k) => k < SOLL.n10_k && o2.tempo[x][k] - v > SOLL.n3_dv / 5));
    if (br2[0] || br2[1]) { faelle2++; if (!br2[0] || br2[1]) { falsch++; b.push('Richtung ' + e.r + ', Nr. 1 ' + SOLL.n10_hinten + ' m hinten: Nr. 1 ' + (br2[0] ? 'bremst' : 'fährt') + ', Nr. 2 ' + (br2[1] ? 'bremst' : 'fährt')); } }
  }
  pruef(P, faelle >= 2 && faelle2 >= 2 && falsch === 0, faelle + ' Fälle gleicher Lage (' + SOLL.n10_vor + ' m vor der Engstelle, gleich lang), ' + faelle2 + ' mit Nr. 1 ' + SOLL.n10_hinten + ' m hinten: ' + falsch + '-mal nicht genau der Zweite' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- N11 ----------
if (will('N11')) {
  const P = P_('N11'), E = eng().filter(e => e.la > 6); let ber = 0, kern = 0, faelle = 0, leer = 0; const b = [];
  for (const e of E) { const a = aufstellen(e.r, e.i, e.j, e.di), c = aufstellen(e.r, e.j, e.i, e.dj - SOLL.n11_vor); if (!a || !c) continue;
    const w = [Object.assign(a, { l: e.la, v: 0, vmax: 0.001, bogen: ausfahrt(e.r, e.i) }), Object.assign(c, { l: e.lb, v: SOLL.tempo(e.r), bogen: ausfahrt(e.r, e.j) })];
    const m = lauf(w, SOLL.n11_s), o = lauf(w, SOLL.n11_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (o.ber > 0) leer++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m: ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= 10 && leer >= SOLL.n1_leer_min && ber === 0 && kern === 0, faelle + ' Fälle: ' + ber + ' Berührungen, Kern ' + kern + ' · ohne Regel ' + leer + ' Fälle mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- N12 ----------
if (will('N12')) {
  const P = P_('N12'), E = eng().filter(e => e.la > 6 && e.lb < 6); let ber = 0, kern = 0, faelle = 0, wechsel = 0, leer = 0; const b = [];
  for (const e of E) for (const hinter of SOLL.n12_hinter) { const a = aufstellen(e.r, e.i, e.j, e.di - SOLL.n12_vor), c = aufstellen(e.r, e.i, e.j, e.di - SOLL.n12_vor - e.la - hinter); if (!a || !c || a.seg[0] !== 'S') continue;
    const zb = ausfahrt(e.r, e.j); if (zb === undefined) continue;
    const w = [Object.assign(a, { l: e.la, v: SOLL.n12_v, bogen: ausfahrt(e.r, e.i) }), Object.assign(c, { l: e.lb, v: SOLL.n12_v, bogen: zb })];
    const m = lauf(w, SOLL.n12_s), o = lauf(w, SOLL.n12_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (o.kern) leer++; if (m.segs[1].includes('S' + e.r + '_' + e.j)) wechsel++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m: ' + m.ber + ' (Kern ' + m.kern + ')'); }
  // (ohne Regel berühren sie sich hier auch nicht: der Spurwechsel des Kerns wartet selbst, bis neben dem langen Wagen Platz ist – Regressionsprüfung)
  pruef(P, faelle >= 8 && wechsel >= faelle / 2 && ber === 0 && kern === 0, faelle + ' Fälle, ' + wechsel + '-mal hat der kurze Wagen die Spur gewechselt (mindestens die Hälfte): ' + ber + ' Berührungen, Kern ' + kern + ' · ohne Regel ' + leer + ' Fälle mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- N13 ----------
if (will('N13')) {
  const P = P_('N13'); let ber = 0, kern = 0, faelle = 0, leer = 0; const b = [];
  for (const r of SOLL.n1) { const e = engstellen(SOLL.lang, SOLL.kurz).find(q => q.r === r && q.i === 1 && q.j === 0); if (!e) continue;
    for (const o of SOLL.versatz) { const w = paar(e, SOLL.vor, o); if (!w) continue; w[0].typ = 'bus'; const m = lauf(w, SOLL.n1_s), m0 = lauf(w, SOLL.n1_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber) leer++;
      if (m.ber || m.kern) b.push('Richtung ' + r + ', Versatz ' + o + ': ' + m.ber + ' (Kern ' + m.kern + ')'); } }
  pruef(P, faelle === SOLL.n1.length * SOLL.versatz.length && leer >= SOLL.n1_leer_min && ber === 0 && kern === 0, faelle + ' Fälle wie N1, der lange Wagen mit typ „bus“: ' + ber + ' Berührungen, Kern ' + kern + ' · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- N14 ----------
// beide stehen nebeneinander in der Engstelle (Tempo 0, ohne Berührung, auch mit der Zugabe der Regel; Versatz −12 … 0 m), beide mit Weg: nach Regel 8 fährt einer, keiner wartet für immer
// (zweiter Prüfer B1f, Runde 2: 58 von 337 solchen Fällen standen nach 40 s noch beide). Berührungen beim Lösen werden gezählt, nicht verboten (so war es vor B1f in jedem dieser Fälle).
if (will('N14')) {
  const P = P_('N14'), E = engstellen(SOLL.lang, SOLL.kurz); let faelle = 0, haengt = 0, ber = 0, berOhne = 0; const b = [];
  for (const e of E) for (const o of SOLL.n14_versatz) {
    const a = aufstellen(e.r, e.i, e.j, e.di), c = aufstellen(e.r, e.j, e.i, e.dj + o); if (!a || !c || a.seg[0] !== 'S' || c.seg[0] !== 'S') continue;
    const P0 = ecken(lin(e.r, e.i), a.d, e.la), Q0 = ecken(lin(e.r, e.j), c.d, e.lb); if (beruehrt(P0, Q0)) continue;
    const w = [Object.assign(a, { l: e.la, v: 0, bogen: ausfahrt(e.r, e.i) }), Object.assign(c, { l: e.lb, v: 0, bogen: ausfahrt(e.r, e.j) })];
    const m = lauf(w, SOLL.n14_s), o0 = lauf(w, SOLL.n14_s, { aus: true }); faelle++; ber += m.ber; berOhne += o0.ber;
    const weg = [0, 1].map(x => { const lane = 'S' + e.r + '_' + (x ? e.j : e.i), k = m.segs[x].length - 1; return m.segs[x][k] !== lane || m.spurD[x][k] - w[x].d > SOLL.n14_weiter; });
    if (!weg[0] || !weg[1]) { haengt++; if (b.length < 4) b.push('Richtung ' + e.r + ', Versatz ' + o + ': steht noch'); }
  }
  // beim Lösen nicht mehr Berührungen als ohne Regel (Schritte mit Berührung, eigene Rechnung)
  pruef(P, faelle >= 20 && haengt === 0 && ber <= berOhne, faelle + ' Fälle (12/4,4 m, beide stehen ohne Berührung, ' + SOLL.n14_s + ' s): ' + haengt + '-mal kommt einer nicht ' + SOLL.n14_weiter + ' m weiter · Schritte mit Berührung ' + ber + ' (ohne Regel ' + berOhne + ', höchstens so viele)' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- N15 ----------
// B1h (Lauf 13): ein langer Wagen wartet vor dem Knick und fährt dann an; der Nachbar derselben Richtung darf nicht so neben ihm halten, dass der lange Wagen beim Anfahren in ihn schwenkt.
// Keine Berührung (eigene Rechnung und Zähler des Kerns), und beide kommen weiter. Fall nicht leer: ohne Regel (NB aus) berühren sich die Kästen in mindestens n1_leer_min Fällen.
if (will('N15')) {
  const P = P_('N15'), E = eng().filter(e => e.la > 6); let ber = 0, kern = 0, faelle = 0, haengt = 0, leer = 0; const b = [];
  for (const e of E) for (const vor of SOLL.n15_vor) for (const t of SOLL.n15_los) {
    const a = aufstellen(e.r, e.i, e.j, e.di - vor), c = aufstellen(e.r, e.j, e.i, e.dj - vor - SOLL.n15_abstand); if (!a || !c || a.seg[0] !== 'S') continue;
    const w = [Object.assign(a, { l: e.la, v: 0, bogen: ausfahrt(e.r, e.i) }), Object.assign(c, { l: e.lb, v: SOLL.tempo(e.r), bogen: ausfahrt(e.r, e.j) })];
    // er wartet wie vor einer Zone der Gegenrichtung: ein Hindernis (Kreis n15_r m) n15_h m vor seiner Nase auf seiner Linie, nach t s weg – sein Höchsttempo bleibt (er will fahren)
    const H = punktE(lin(e.r, e.i), a.d + SOLL.n15_h), los = (k, A, V) => { if (k === 0) V.hindernisse = [{ x: H[0], y: H[1], r: SOLL.n15_r }]; if (k === Math.round(t * 30)) V.hindernisse = []; };
    const m = lauf(w, SOLL.n15_s, { jeSchritt: los }), o = lauf(w, SOLL.n15_s, { aus: true, jeSchritt: los }); faelle++; ber += m.ber; kern += m.kern; if (o.ber > 0) leer++;
    // weiter wie N2: mindestens n15_weiter m über die Startlage hinaus oder bis 1 m vor das Ende der Spur (beim ersten Lauf gefunden: Richtung 318, die Spur endet 8 m vor dem Start an einer Ampel)
    const weg = [0, 1].map(x => { const lane = 'S' + e.r + '_' + (x ? e.j : e.i), k = m.segs[x].length - 1, ziel = Math.min((w[x].seg === lane ? w[x].d : 0) + SOLL.n15_weiter, lin(e.r, x ? e.j : e.i).l - 1); return m.segs[x][k] !== lane || m.spurD[x][k] >= ziel; });
    if (!weg[0] || !weg[1]) { haengt++; if (b.length < 6) b.push('hängt: Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m, vor ' + vor + ' m, los nach ' + t + ' s'); }
    if ((m.ber || m.kern) && b.length < 6) b.push('Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m, vor ' + vor + ' m, los nach ' + t + ' s: ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= SOLL.n15_min && leer >= SOLL.n1_leer_min && ber === 0 && kern === 0 && haengt === 0, faelle + ' Fälle (mindestens ' + SOLL.n15_min + '): ' + ber + ' Berührungen, Kern ' + kern + ', ' + haengt + ' kommen nicht ' + SOLL.n15_weiter + ' m weiter · ohne Regel ' + leer + ' Fälle mit Berührung' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- N6 ----------
if (will('N6')) {
  const P = P_('N6'); const s = fs.readFileSync(path.join(DIR, 'verkehr.js'), 'utf8'), b = [];
  const markiert = (s.match(/AUSBAU-B Anfang \(B1f/g) || []).length === 2 && (s.match(/AUSBAU-B \(B1f\)/g) || []).length >= 2, nb = /const NB = \{/.test(s);
  let unv = true; try { cp.execFileSync('git', ['diff', '--quiet', 'HEAD', '--', 'src/k3/fahren.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html'], { cwd: ROOT }); } catch (e) { unv = false; }
  if (!markiert) b.push('verkehr.js: Marken AUSBAU-B Anfang (B1f) nicht zweimal oder Einzelmarken AUSBAU-B (B1f) fehlen'); if (!nb) b.push('verkehr.js ohne NB'); if (!unv) b.push('fahren.js, Motor oder Hauptspieldatei geändert');
  pruef(P, markiert && nb && unv, b.length ? b.join('; ') : 'verkehr.js markiert (AUSBAU-B B1f, NB); fahren.js, Motor, Hauptspieldatei unverändert');
}

// ---------- Ergebnis ----------
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
let gruen = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) gruen++; console.log('  ' + (ok ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' | ')); }
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-nebenspur-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-nebenspur-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b1f-'));
  const kopie = (m) => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]);
      for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', [__filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern im selben Modus: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER: der Vergleichslauf ist nicht grün'));
    let rot = 0; const gruenG = [], zeilen = new Array(MU.length);
    const eine = async (i) => { const m = MU[i], d = kopie(m);
      if (!d) { zeilen[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden (zählt nicht)'; gruenG.push(m[0]); return; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : '';
      if (/LÄDT NICHT/.test(o) || !mm) { zeilen[i] = '  ✔ ' + m[0] + ' – verfälschter Kern lädt nicht oder bricht ab (zählt als rot)'; rot++; }
      else if (r) { rot++; zeilen[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { zeilen[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gruenG.push(m[0]); } };
    let naechste = 0; const arbeiter = async () => { while (naechste < MU.length) await eine(naechste++); };
    await Promise.all([arbeiter(), arbeiter()]);
    console.log(zeilen.join('\n'));
    if (rot !== MU.length || rot0 !== '') gruen = Math.min(gruen, PRUEF.length - 1);
    console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gruenG.length ? ' (NICHT rot: ' + gruenG.join('; ') + ')' : ''));
    process.exit(gruen === PRUEF.length ? 0 : 1);
  })();
} else {
  console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + (NUR ? ' (Teil-Lauf, ohne Gegenproben)' : ''));
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
