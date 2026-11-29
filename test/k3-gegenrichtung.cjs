// THE BLOCK – Prüfung B1g „Lange Wagen und die Gegenrichtung an Knicken“ (Spur B, Lauf 11, 29.11.2026, Auftrag 2026-11-29-1522-ausbau-b; Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md).
// Wunsch des Projektinhabers (29.11., 13:5x): „B baut heute noch ein, dass ein Wagen wartet, wenn die Gegenrichtung am Knick geschnitten würde (langer Wagen wartet nach StVO § 6).“
// Am Knick einer Spurlinie liegt der Kasten eines langen Wagens als Sehne innen über der Linie und reicht in einer Linkskurve über die Mitte in die Gegenspur
// (art/karte3/ausbau-b/b1g-abtastung.txt). Die Prüfung rechnet die Kästen selbst aus art/karte3/spurnetz.json (Sehne Nase–Heck über die Linie, eigene Trennachsen-Probe; LB26)
// und zählt dazu den Zähler des Kerns (z.zusammenstoss). Sollwerte nur aus der eigenen Tabelle SOLL (F66).
// Aufruf: node test/k3-gegenrichtung.cjs [--ohne-gegenproben] [--nur G1,G2]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['G1 Wallring: 12 m gegen 4,4 m am Knick, Gegenverkehr versetzt', 'G2 Alle Engstellen der Stadt (eigene Abtastung)', 'G3 Vorrang: der Gegenverkehr wartet nicht, der lange Wagen wartet',
  'G4 Unberührt: gerade Stücke, Pkw gegen Pkw, ohne Gegenverkehr', 'G5 Langlauf Wallring mit Gegenverkehr', 'G6 Stand der Dateien',
  'G7 Spät: der lange Wagen kann nicht mehr halten, der Gegenverkehr gibt nach', 'G8 Sanft: wer wartet, bremst komfortabel', 'G9 Anfahren aus dem Stand vor dem Knick',
  'G10 Kolonne im Gegenverkehr', 'G11 Gegenverkehr steht am Knick, fährt dann', 'G12 Zwei lange Wagen: höchstens einer wartet', 'G13 Bus (Kern-Wagen) statt Sattelzug',
  'G14 Beide stehen in der Engstelle: einer fährt (Regel 8)', 'G15 Langlauf Wallring: derselben Richtung weiter ohne Berührung (B1f)', 'G16 Gegenverkehr fährt gerade an',
  'G17 Wer drin ist, fährt nicht in einen Stehenden', 'G18 Keiner fährt an einem Wartenden vorbei (B3a)', 'G19 Nach der Geduld drängt der lange Wagen, der Gegenverkehr bremst sanft',
  'G20 Kreuzung frei: keiner wartet wegen der Gegenrichtung in einem Bogen (B1h)', 'G21 Wer vor der Zone zu halten anfängt, hält durch (kein Nachfassen)'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log;
const erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung B1g Gegenrichtung (test/k3-gegenrichtung.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
let V3;
try { require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const NETZ = path.join(ROOT, 'art/karte3/spurnetz.json'), N = JSON.parse(fs.readFileSync(NETZ, 'utf8'));

// ---------- Sollwerte (eigene Tabelle, F66): Quelle je Zeile ----------
const SOLL = {
  // Längen: Sattelzug 12 m (daten/fahrzeuge.json über wagentypen.js), Lkw 8,5 m und 7,5 m (Katalog, Klasse gross), Pkw 4,4 m (verkehr.js LAENGE normal), Zweirad 2,1 m (Katalog);
  // Breite nach Länge wie der Zähler des Kerns: über 6 m 2,4, unter 2,5 m 0,8, sonst 1,75
  lang: 12, kurz: 4.4, breite: l => l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75,
  // „Berührung“: auf allen Trennachsen über 15 cm ineinander (so zählt der Kern z.zusammenstoss; verkehr.js ueberlappen) – eigene Rechnung
  spiel: 0.15,
  // Engstellen der Gegenrichtung: Abtastung in 0,5-m-Schritten, je Kante beide Richtungen, ohne einspurige Gassen (die regelt gasseFrei: verkehr.js G10/G11); Paare (Richtung a, Gegenrichtung b)
  abtast: 0.5, paare: [[12, 4.4], [12, 2.1], [8.5, 4.4], [7.5, 4.4], [12, 12]], min_stellen: 20,
  // nur Straßen, auf denen Wagen über 6 m fahren: Haupt-, Sammel-, Schnellstraßen (verkehr.js LANG_KL und das Verbot für lange Wagen, B2; Buslinien nur auf haupt und sammel –
  // gezählt 29.11. aus art/karte3/oepnv-daten.json). Die Engstellen in Wohnstraßen (88 Paare 12/4,4, 278 Paare 12/12) erreicht kein Wagen über 6 m; sie stehen nur im Beleg von G2
  klassen: ['haupt', 'sammel', 'schnell'],
  // Starttempo: Tempo der Richtung im Spurnetz (richtungen[].tempo; Wallring 13,89 m/s) – LB29
  tempo: r => N.richtungen[r].tempo,
  // G1: Wallring-Engstellen 12/4,4 m; beide „vor“ m Weg vor ihrer Lage bei der ersten Berührung, Gegenverkehr um o m versetzt (positiv: weiter vorn); 20 s; ohne Regel mindestens 3 Fälle mit Berührung
  // g1_stellen: am Wallring gibt es 3 Engstellen 12/4,4 m (art/karte3/ausbau-b/b1g-abtastung.txt: R97/R96, R101/R100, R117/R116)
  vor: 40, versatz: [-20, -15, -10, -5, 0, 5, 10, 15, 20], g1_s: 20, leer_min: 3, g1_stellen: 3,
  // G2: je Engstelle 30 s; beide kommen mindestens 30 m weiter (oder sind aus ihrer Spur heraus)
  g2_s: 30, weiter: 30, g2_versatz: [-10, -5, 0, 5, 10],
  // G3: der Gegenverkehr je Schritt höchstens 0,05 m/s anders als im selben Lauf ohne Regel (bis er aus seiner Spur ist); der lange Wagen in den Fällen mit Berührung ohne Regel langsamer (Strecke 0,5 m weniger)
  dv: 0.05, langsamer_m: 0.5,
  // G3: Vorrang heißt: der Gegenverkehr ist höchstens g3_spaeter_s später aus seiner Spur und bremst höchstens g3_brems stärker als ohne Regel (wartet er, sind es Sekunden)
  g3_spaeter_s: 1.0, g3_brems: 0.5,
  // G4: gleich bis 1 mm (Lage und Tempo), mindestens 6 gerade Kanten
  eps: 0.001, g4_kanten: 6,
  // G5: wie N5 (k3-nebenspur), aber beide Richtungen jeder Wallring-Kante mit Engstelle: alle 2,5 s auf jeder Spur ein Wagen am Anfang (wenn frei), ein Drittel lang (12 oder 7,5 m), 10 Spielminuten,
  // drei Saaten; Durchsatz mit Regel mindestens 85 % von ohne Regel (wie W59); niemand steht länger als 45 s (verkehr.md Regel 18)
  g5_takt: 2.5, g5_s: 600, g5_saaten: [301, 302, 303], g5_anteil_lang: 1 / 3, g5_durchsatz: 0.85, g5_steht_s: 45, g5_ohne_min: 10,
  // G7: der lange Wagen „spaet“ m vor der Berührung (bei 13,89 m/s kann er nicht mehr mit 3,5 m/s² halten: v²/7 = 27,6 m), der Gegenverkehr „vor“ m davor
  // der Gegenverkehr g7_vor m davor (± g7_versatz): er trifft ohne Regel den langen Wagen in dessen Zone und kann noch halten (13,89²/(2 · 25) = 3,9 m/s²); bei 15 m konnte er es auch mit 9 m/s² nicht
  spaet: 15, g7_vor: 28, g7_versatz: [-3, 0, 3],
  // G8: Start vor_g8 m vor der Berührung; wer wartet, bremst höchstens 3,5 m/s² (verkehr.js kannHalten: „komfortabel“) oder wie der andere selbst bremst + 0,5 (W60)
  vor_g8: 60, brems_max: 3.5, folge: 0.5,
  // G9: der lange Wagen steht mit der Nase g9_vor m vor seiner Lage bei der Berührung; Gegenverkehr g9_abst m vor seiner; 30 s
  g9_vor: 8, g9_abst: [30, 45, 60, 75], g9_s: 30,
  // G10: drei Wagen Gegenverkehr, 40/60/80 m vor der Berührung; der lange Wagen 40 m davor; spätestens 15 s nachdem der letzte aus seiner Spur ist, ist der lange 30 m weiter; 45 s
  g10_abst: [40, 60, 80], g10_nach_s: 15, g10_s: 45,
  // G11: Gegenverkehr steht g11_steh_s s mit der Nase an seiner Lage bei der Berührung (Höchsttempo 0,001), dann fährt er; der lange Wagen kommt 40 m davor; spätestens 15 s nach dem Losfahren 30 m weiter
  g11_steh_s: 40, g11_nach_s: 15, g11_s: 70,
  // G12: 12/12 m, beide 40 m davor, Versatz −10 … +10: höchstens einer fährt anders als ohne Regel, 0 Berührungen, beide kommen weiter
  g12_versatz: [-10, -5, 0, 5, 10], g12_max: 40,
  // G14: beide stehen an ihrer Lage bei der Berührung, der Gegenverkehr n m dahinter (ohne Berührung am Start), 60 s: beide kommen 10 m weiter; Berührungen beim Lösen höchstens wie ohne Regel
  g14_versatz: [-14, -12, -10, -8, -6, -4], g14_s: 60, g14_weiter: 10, g14_geduld_s: 24.5,
  // G16: Gegenverkehr g16_abst m vor seiner Lage bei der Berührung mit g16_v m/s (fährt an); der lange Wagen 40 m davor mit dem Tempo der Richtung
  g16_abst: [15, 20, 25, 30, 35], g16_v: [1, 3], g16_s: 25,
  // G17: der lange Wagen drin (Nase 1 m vor der Lage bei der Berührung) mit g17_v m/s; der Gegenverkehr steht an seiner Lage bei der Berührung (Höchsttempo 0,001); 15 s
  g17_v: [1, 2, 3], g17_s: 15,
  // G18: Spuren mit Nachbarspur (zwei Spuren je Richtung); der lange Wagen 12 m vor der Berührung, ein Pkw 3 m hinter ihm, der Gegenverkehr steht g18_steh_s s im Knick; 25 s
  g18_steh_s: 12, g18_s: 25,
  // G19: der lange Wagen hat schon g19_warte_s gewartet (über der Geduld normal, 25 s); Gegenverkehr g19_abst m vor der Berührung mit dem Tempo der Richtung; komfortabel halten kann er,
  // wenn sein Bremsweg mit 3,5 m/s² (+0,5 m, kannHalten) kürzer ist als der Abstand weniger 15 m; dann bremst er höchstens g19_brems (draengen_b + 0,5) und höchstens so stark wie ohne Regel + 0,05
  g19_warte_s: 30, g19_abst: [30, 45, 60, 80, 100], g19_s: 30, g19_brems: 4.0,
  // G20 (B1h, Lauf 13, 29.11.): je Bogen, dessen Ausfahrt auf haupt/sammel/schnell liegt und eine Gegenspur hat: der lange Wagen (12 m) mit der Nase g20_d m im Bogen, Tempo g20_v m/s; ein Pkw auf der
  // Gegenspur – (a) steht mit der Nase 1 m vor deren Ende (an der Haltelinie, Höchsttempo 0,001), (b) kommt gerade aus der Kreuzung (Nase 1 m nach ihrem Anfang, 5 m/s); g20_s s.
  // Gezählt wird, wie oft der lange Wagen im Bogen wegen der Regel steht (ggHalt, unter 0,5 m/s) – verkehr.md Regel 7 „Kreuzung freihalten“ (StVO § 11 Abs. 1) –, und ob er nach g20_s s aus dem Bogen ist.
  // „noch im Bogen“ heißt: noch in dem Bogen, in dem er startete (beim ersten Lauf gefunden: wer weiterfuhr, war nach 20 s schon im nächsten Bogen). Ausgangswert am Kern vor B1h:
  // 2-mal steht er mindestens 1 s wegen der Regel im Bogen (art/karte3/ausbau-b/b13-ausgangswert.txt; V8 fand an denselben Stellen 37 Hänger)
  g20_d: 1, g20_v: 4, g20_s: 20, g20_min: 300,
  // G21 (Lauf 13, nach B1h): Szenen wie G8 (beide g8-Vorlauf davor); „Nachfassen“ = ein Wagen bremst mit mindestens g21_b m/s², fährt wieder an (über g21_an m/s²) und bremst danach
  // noch einmal mit mindestens g21_b, bevor er aus seiner Spur ist. Grund: die Gegenprobe M48 („hört unter halt_b auf“) war nur im Langlauf G15 rot; seit B1h fängt der Nachbar das ab
  // (b13-gegenrichtung.txt) – ihre Wirkung ist das Nachfassen (in G8 stärkste Bremsung 3,25 → 3,50 m/s²)
  g21_b: 2.0, g21_an: 0.3,
};

// ---------- eigene Geometrie (wie test/k3-nebenspur.cjs) ----------
const spur = (r, i) => N.richtungen[r].spuren.find(s => s.i === i);
function linieE(p) { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, s, l: s[s.length - 1] }; }
function punktE(L, d) {
  if (d <= 0) { const a = L.p[0], b = L.p[1], w = Math.atan2(b[1] - a[1], b[0] - a[0]); return [a[0] + Math.cos(w) * d, a[1] + Math.sin(w) * d]; }
  if (d >= L.l) { const n = L.p.length, a = L.p[n - 2], b = L.p[n - 1], w = Math.atan2(b[1] - a[1], b[0] - a[0]); return [b[0] + Math.cos(w) * (d - L.l), b[1] + Math.sin(w) * (d - L.l)]; }
  let k = 1; while (L.s[k] < d) k++; const t = (d - L.s[k - 1]) / (L.s[k] - L.s[k - 1]), a = L.p[k - 1], b = L.p[k]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function ecken(L, d, l) { const f = punktE(L, d), h = punktE(L, d - l), dx = f[0] - h[0], dy = f[1] - h[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, b = SOLL.breite(l) / 2;
  const mx = (f[0] + h[0]) / 2, my = (f[1] + h[1]) / 2, hl = l / 2; return [[mx + ux * hl - uy * b, my + uy * hl + ux * b], [mx + ux * hl + uy * b, my + uy * hl - ux * b], [mx - ux * hl + uy * b, my - uy * hl - ux * b], [mx - ux * hl - uy * b, my - uy * hl + ux * b]]; }
function beruehrt(P, Q) {
  for (const E of [P, Q]) for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4], nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny); const ax = nx / n, ay = ny / n;
    let p0 = Infinity, p1 = -Infinity, q0 = Infinity, q1 = -Infinity; for (const c of P) { const v = c[0] * ax + c[1] * ay; p0 = Math.min(p0, v); p1 = Math.max(p1, v); } for (const c of Q) { const v = c[0] * ax + c[1] * ay; q0 = Math.min(q0, v); q1 = Math.max(q1, v); }
    if (Math.min(p1, q1) - Math.max(p0, q0) <= SOLL.spiel) return false; }
  return true;
}
const LIN = new Map(); const lin = (r, i) => { const k = r + '_' + i; if (!LIN.has(k)) LIN.set(k, linieE(spur(r, i).p)); return LIN.get(k); };
// Kanten mit zwei Richtungen (ohne einspurige Gassen): Richtung → Gegenrichtung
const GEGEN = new Map(); { const kn = new Map(); for (const r of N.richtungen) { if (r.einspurig) continue; const l = kn.get(r.kante) || []; l.push(r.id); kn.set(r.kante, l); }
  for (const l of kn.values()) if (l.length === 2) { GEGEN.set(l[0], l[1]); GEGEN.set(l[1], l[0]); } }
// Engstellen der Gegenrichtung: Wagen la auf Spur i der Richtung r, Wagen lb auf Spur j der Gegenrichtung g; erste Berührung (kleinste Nase di, dazu die kleinste dj)
// Zwischenspeicher je Stand des Spurnetzes (die Rechnung dauert ~25 s; Gegenproben laufen in eigenen Prozessen)
function engstellenAlle() {
  const st = fs.statSync(NETZ), datei = path.join(os.tmpdir(), 'b1g-eng-' + st.size + '-' + Math.round(st.mtimeMs) + '-' + SOLL.paare.map(p => p.join('x')).join('_') + '.json');
  try { return JSON.parse(fs.readFileSync(datei, 'utf8')); } catch (e) {}
  const R = [];
  for (const [la, lb] of SOLL.paare) for (const [r, g] of GEGEN) for (const si of N.richtungen[r].spuren) for (const sj of N.richtungen[g].spuren) {
    const Li = lin(r, si.i), Lj = lin(g, sj.i); let e = null;
    for (let di = la; di <= Li.l && !e; di += SOLL.abtast) { const P = ecken(Li, di, la), fi = punktE(Li, di);
      for (let dj = lb; dj <= Lj.l; dj += SOLL.abtast) { const fj = punktE(Lj, dj); if (Math.abs(fi[0] - fj[0]) > la + lb || Math.abs(fi[1] - fj[1]) > la + lb) continue;
        if (beruehrt(P, ecken(Lj, dj, lb))) { e = { r, i: si.i, g, j: sj.i, la, lb, di, dj }; break; } } }
    if (e) R.push(e);
  }
  try { fs.writeFileSync(datei, JSON.stringify(R)); } catch (e) {}
  return R;
}
let ENG = null, ENG_WOHN = 0; const eng = () => ENG || (ENG = engstellenAlle().filter(e => { const ok = SOLL.klassen.includes(N.richtungen[e.r].kl) && SOLL.klassen.includes(N.richtungen[e.g].kl); if (!ok) ENG_WOHN++; return ok; }));

// ---------- Szenen ----------
function welt() { return new V3.Verkehr(N, {}); }
const NB0 = V3.GG ? V3.GG.min_l : null;
// Aufstellen: Nase an Lage p der Spur (r, i); p < 0.5: im Bogen davor (p Meter vor dem Anfang der Spur)
const rein = (r, i) => N.boegen.filter(q => q.nach[0] === r && q.nach[1] === i);
// ist der Bogen zu kurz, auf der Spur davor (geradeaus in die Spur, wenn es einen solchen Bogen gibt); weg: die Bögen bis in die Spur (r, i)
function aufstellen(r, i, p) {
  if (p >= 0.5) return { seg: 'S' + r + '_' + i, d: p, weg: [] };
  // nie über einen Wendebogen (aus der Gegenrichtung derselben Kante – sonst stand der Gegenverkehr auf der Spur des langen Wagens, gemessen 29.11.)
  const BB = rein(r, i).filter(q => N.richtungen[q.von[0]].kante !== N.richtungen[r].kante), B = BB.find(q => N.richtungen[q.von[0]].strasse === N.richtungen[r].strasse) || BB[0]; if (!B) return null; const L = linieE(B.p), d = L.l + p;
  if (d >= 0.5) return { seg: 'B' + B.id, d, weg: [] };
  const Lv = lin(B.von[0], B.von[1]), dv = Lv.l + d; return dv >= 0.5 ? { seg: 'S' + B.von[0] + '_' + B.von[1], d: dv, weg: [B.id] } : null;
}
// Weg über die Kreuzung am Ende (Befund 11 des zweiten Prüfers B1f): der Bogen aus der eigenen Spur in dieselbe Straße, sonst der erste
const ausfahrt = (r, i) => { const B = N.boegen.filter(q => q.von[0] === r && q.von[1] === i); const g = B.find(q => N.richtungen[q.nach[0]].strasse === N.richtungen[r].strasse && N.richtungen[q.nach[0]].kante !== N.richtungen[r].kante) || B[0]; return g ? g.id : undefined; };
// Wagen w: {r, i, p (Lage der Nase), l, v, typ, vmax}
const wagen = (r, i, p, l, v, x = {}) => { const a = aufstellen(r, i, p); if (!a) return null; const b = ausfahrt(r, i); return Object.assign(a, { r, i, l, v, weg: b === undefined ? a.weg : a.weg.concat([b]) }, x); };
function lauf(W, sek, o = {}) {
  const V = o.V || welt(); if (o.aus && V3.GG) V3.GG.min_l = Infinity;
  const A = W.map(w => V.neu(w.seg, w.d, { laenge: w.l, klasse: w.l > 6 ? 'gross' : 'normal', v: w.v, ziel: -1, typ: w.typ, vmax: w.vmax, fahrstil: w.stil || 'normal' }));
  A.forEach((a, x) => { const w = W[x].weg || []; if (w.length) { a.weg = w.slice(); a.ziel = N.boegen[w[w.length - 1]].nach[0]; } });
  const spurD = A.map(() => []), tempo = A.map(() => []), segs = A.map(() => []); let ber = 0, kernG = 0;
  // Zähler des Kerns: Zusammenstöße zweier Wagen auf Spuren derselben Kante in Gegenrichtung (wie G5); alle übrigen zählt V.z.zusammenstoss mit (Kreuzungen, Bögen)
  const st0 = V.stoss.bind(V), rOf = x => x.seg && x.seg[0] === 'S' ? +x.seg.slice(1).split('_')[0] : null;
  V.stoss = (a, b, wie) => { if (wie === 'welt') { const ra = rOf(a), rb = rOf(b); if (ra !== null && rb !== null && GEGEN.get(ra) === rb) kernG++; } return st0(a, b, wie); };
  try {
    for (let k = 0; k < sek * 30; k++) {
      if (o.jeSchritt) o.jeSchritt(k / 30, A, V);
      V.schritt(1 / 30);
      if (k % 3 !== 2) continue;
      for (let x = 0; x < A.length; x++) { spurD[x].push(A[x].d); tempo[x].push(A[x].v); segs[x].push(A[x].seg); }
      // eigene Berührung zwischen Wagen auf Spuren derselben Kante in Gegenrichtung (beide mit dem Heck auf der Spur)
      for (let x = 0; x < A.length; x++) for (let y = x + 1; y < A.length; y++) { const a = A[x], b = A[y]; if (!V.autos.includes(a) || !V.autos.includes(b) || a.seg[0] !== 'S' || b.seg[0] !== 'S') continue;
        const [ra, ia] = a.seg.slice(1).split('_').map(Number), [rb, ib] = b.seg.slice(1).split('_').map(Number); if (GEGEN.get(ra) !== rb) continue;
        if (a.d < a.l || b.d < b.l) continue;
        if (beruehrt(ecken(lin(ra, ia), a.d, a.l), ecken(lin(rb, ib), b.d, b.l))) ber++; }
    }
  } finally { if (o.aus && V3.GG) V3.GG.min_l = NB0; }
  return { ber, kern: kernG, alle: V.z.zusammenstoss, A, spurD, tempo, segs, V };
}
// ist Wagen x am Ende mindestens n Meter über die Startlage hinaus (oder aus seiner Spur heraus)?
function weiter(m, x, w, n) { const lane = 'S' + w.r + '_' + w.i, L = lin(w.r, w.i).l, ziel = Math.min(Math.max(0, w.seg === lane ? w.d : 0) + n, L - 1); let auf = false;
  for (let k = 0; k < m.segs[x].length; k++) { if (m.segs[x][k] === lane) { auf = true; if (m.spurD[x][k] >= ziel) return true; } else if (auf) return true; } return false; }
// erster Schritt (Index), ab dem Wagen x aus seiner Spur heraus ist (−1: nie)
function raus(m, x, w) { const lane = 'S' + w.r + '_' + w.i; let auf = false; for (let k = 0; k < m.segs[x].length; k++) { if (m.segs[x][k] === lane) auf = true; else if (auf) return k; } return -1; }
const strecke = t => t.reduce((s, v) => s + v * 0.1, 0);
const brems = (t, bis) => { let mx = 0; for (let k = 1; k < Math.min(t.length, bis < 0 ? t.length : bis); k++) mx = Math.max(mx, (t[k - 1] - t[k]) / 0.1); return mx; };
// Paar an einer Engstelle: der lange Wagen „va“ m vor seiner Lage bei der Berührung, der Gegenverkehr „vx“ m vor seiner plus Versatz o
function paar(e, va, vx, o = 0, xa = {}, xx = {}) { const a = wagen(e.r, e.i, e.di - va, e.la, SOLL.tempo(e.r), xa), b = wagen(e.g, e.j, e.dj - vx + o, e.lb, SOLL.tempo(e.g), xx); return a && b ? [a, b] : null; }
// größte Abweichung des Tempos von Wagen x vom selben Lauf ohne Regel (m0), bis x dort aus seiner Spur ist. Verglichen wird mit „ohne Regel“, nicht mit „allein“: beide Spuren
// teilen sich an jedem Ende eine Kreuzung, wo die Freigabe (G-Regeln) den einen schon ohne B1g warten lässt (gemessen 29.11., Richtung 96/97)
function wieOhne(m, m0, x, w) { const k1 = raus(m0, x, w), K = k1 < 0 ? m0.tempo[x].length : k1; let d = 0; for (let k = 0; k < K; k++) d = Math.max(d, Math.abs(m.tempo[x][k] - m0.tempo[x][k])); return d; }
const istWall = e => N.richtungen[e.r].strasse === 'Wallring';

// ---------- G1 ----------
if (will('G1')) {
  const P = P_('G1'), E = eng().filter(e => istWall(e) && e.la === SOLL.lang && e.lb === SOLL.kurz); let ber = 0, kern = 0, leer = 0, faelle = 0; const b = [];
  for (const e of E) for (const o of SOLL.versatz) { const w = paar(e, SOLL.vor, SOLL.vor, o); if (!w) continue;
    const m = lauf(w, SOLL.g1_s), m0 = lauf(w, SOLL.g1_s, { aus: true }); faelle++; ber += m.ber; kern += m.alle; if (m0.ber > 0) leer++;
    if (m.ber || m.alle) b.push('Richtung ' + e.r + '/' + e.g + ', Versatz ' + o + ': ' + m.ber + ' (Kern ' + m.alle + ')'); }
  // Kern: alle Zusammenstöße der beiden, auch in Bögen und am Spurende (zweiter Prüfer B1g, Befund 4.2)
  pruef(P, E.length >= SOLL.g1_stellen && faelle >= E.length * SOLL.versatz.length * 0.75 && leer >= SOLL.leer_min && ber === 0 && kern === 0, E.length + ' Engstellen am Wallring, ' + faelle + ' Fälle: ' + ber + ' Berührungen (eigene Rechnung), Kern ' + kern + ' · ohne Regel ' + leer + ' Fälle mit Berührung (mindestens ' + SOLL.leer_min + ')' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- G2 ----------
if (will('G2')) {
  const P = P_('G2'), E = eng(); let ber = 0, kern = 0, haengt = 0, ohne = 0, faelle = 0, leer = 0, sonst = 0, sonst0 = 0, leerKurz = 0; const b = [];
  // kürzere Paare (unter 12 m) mit mehreren Versätzen (zweiter Prüfer, Gegenprobe M21: das eine 7,5-m-Paar berührte sich ohne Regel mit Versatz 0 nicht)
  for (const e of E) for (const o of e.la < SOLL.lang ? SOLL.g2_versatz : [0]) { const w = paar(e, SOLL.vor, SOLL.vor, o); if (!w) { ohne++; continue; }
    const m = lauf(w, SOLL.g2_s), m0 = lauf(w, SOLL.g2_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber) leer++; sonst += m.alle - m.kern; sonst0 += m0.alle - m0.kern; if (e.la < SOLL.lang && m0.ber) leerKurz++;
    if (!weiter(m, 0, w[0], SOLL.weiter) || !weiter(m, 1, w[1], SOLL.weiter)) { haengt++; if (b.length < 6) b.push('hängt: Richtung ' + e.r + ' ' + e.la + '/' + e.lb + ' m'); }
    if (m.ber || m.kern) b.push('Richtung ' + e.r + '/' + e.g + ' ' + e.la + '/' + e.lb + ' m: ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, E.length >= SOLL.min_stellen && ohne <= E.length / 4 && leer >= SOLL.leer_min && ber === 0 && kern === 0 && haengt === 0 && sonst === 0 && leerKurz >= 1, E.length + ' Engstellen auf ' + SOLL.klassen.join('/') + ' (' + SOLL.paare.map(p => p.join('/')).join(', ') + ' m; mindestens ' + SOLL.min_stellen + ', ' + ohne + ' nicht aufstellbar; ' + ENG_WOHN + ' in Wohnstraßen nicht geprüft – dort fährt kein Wagen über 6 m), ' + faelle + ' Fälle: ' + ber + ' Berührungen, Kern ' + kern + ' (übrige Zusammenstöße der beiden, auch in Bögen ' + sonst + ', ohne Regel ' + sonst0 + ', Soll 0), ' + leerKurz + ' Fälle unter 12 m mit Berührung ohne Regel (mindestens 1), ' + haengt + ' kommen nicht weiter · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.slice(0, 6).join('; ') : ''));
}
// ---------- G3 ----------
if (will('G3')) {
  const P = P_('G3'), E = eng().filter(e => e.la > 6 && e.lb < 6); let anders = 0, langsamer = 0, nicht = 0, faelle = 0, mx = 0; const b = [];
  for (const e of E) for (const o of [-10, 0, 10]) { const w = paar(e, SOLL.vor, SOLL.vor, o); if (!w) continue;
    const m = lauf(w, SOLL.g1_s), m0 = lauf(w, SOLL.g1_s, { aus: true }); if (!m0.ber) continue; faelle++;
    // der Gegenverkehr: nicht später aus seiner Spur als ohne Regel (+ g3_spaeter_s) und nicht stärker gebremst (+ g3_brems); ein Wagen, der hinter der Kreuzung vor seiner Zone wartet,
    // hält die Kreuzung kurz auf – das ist kein Nachgeben des Gegenverkehrs (gemessen 29.11., Richtung 609/608: 0,3 m/s langsamer für 0,5 s)
    const k1 = raus(m, 1, w[1]), k0 = raus(m0, 1, w[1]), spaet = (k1 < 0 ? m.tempo[1].length : k1) - (k0 < 0 ? m0.tempo[1].length : k0), db = brems(m.tempo[1], k1) - brems(m0.tempo[1], k0);
    const d = Math.max(spaet / 10 - SOLL.g3_spaeter_s, db - SOLL.g3_brems); mx = Math.max(mx, spaet / 10); if (d > 0) { anders++; if (b.length < 4) b.push('Richtung ' + e.g + ', Versatz ' + o + ': Gegenverkehr ' + (spaet / 10).toFixed(1) + ' s später, ' + db.toFixed(2) + ' m/s² stärker gebremst als ohne Regel'); }
    if (strecke(m.tempo[0]) < strecke(m0.tempo[0]) - SOLL.langsamer_m) langsamer++; else { nicht++; if (b.length < 6) b.push('Richtung ' + e.r + ', Versatz ' + o + ': der lange Wagen nicht langsamer'); } }
  pruef(P, faelle >= SOLL.leer_min && anders === 0 && nicht === 0, faelle + ' Fälle mit Berührung ohne Regel: der Gegenverkehr ' + anders + '-mal später (über ' + SOLL.g3_spaeter_s + ' s) oder stärker gebremst (über ' + SOLL.g3_brems + ' m/s²) als ohne Regel (am spätesten ' + mx.toFixed(1) + ' s), der lange Wagen ' + langsamer + '-mal langsamer' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- G4 ----------
if (will('G4')) {
  const P = P_('G4'); let abw = 0, faelle = 0; const b = [];
  if (!V3.GG) pruef(P, false, 'Kern ohne GG (Regel fehlt)');
  else {
    const vgl = (W, sek, txt) => { const m = lauf(W, sek), o = lauf(W, sek, { aus: true }); faelle++; let d = 0;
      for (let x = 0; x < W.length; x++) for (let k = 0; k < m.tempo[x].length; k++) d = Math.max(d, Math.abs(m.spurD[x][k] - o.spurD[x][k]), Math.abs(m.tempo[x][k] - o.tempo[x][k]));
      if (d > SOLL.eps) { abw++; b.push(txt + ': ' + d.toFixed(3)); } };
    // gerade Kanten (zwei Stützpunkte je Spur, keine Engstelle) mit zwei langen Wagen gegeneinander
    const mitEng = new Set(eng().map(e => e.r)), gerade = [...GEGEN.keys()].filter(r => !mitEng.has(r) && !mitEng.has(GEGEN.get(r)) && N.richtungen[r].spuren.every(s => s.p.length === 2) && lin(r, N.richtungen[r].spuren[0].i).l > 60).slice(0, SOLL.g4_kanten);
    for (const r of gerade) { const g = GEGEN.get(r), i = N.richtungen[r].spuren[0].i, j = N.richtungen[g].spuren[0].i, L = lin(r, i).l, Lg = lin(g, j).l;
      vgl([wagen(r, i, 14, SOLL.lang, SOLL.tempo(r)), wagen(g, j, Lg - L + 14, SOLL.lang, SOLL.tempo(g))].filter(Boolean), 10, 'gerade Kante ' + r + '/' + g); }
    // Pkw gegen Pkw an den Engstellen (Lagen wie bei 12 m) und der lange Wagen ohne Gegenverkehr
    for (const e of eng().filter(e => e.la > 6 && e.lb < 6)) {
      const a = wagen(e.r, e.i, e.di - SOLL.vor, SOLL.kurz, SOLL.tempo(e.r)), c = wagen(e.g, e.j, e.dj - SOLL.vor, SOLL.kurz, SOLL.tempo(e.g)); if (a && c) vgl([a, c], SOLL.g1_s, 'Pkw/Pkw ' + e.r + '/' + e.g);
      const l = wagen(e.r, e.i, e.di - SOLL.vor, SOLL.lang, SOLL.tempo(e.r)); if (l) vgl([l], SOLL.g1_s, 'allein ' + e.r); }
    pruef(P, gerade.length >= SOLL.g4_kanten && faelle >= 20 && abw === 0, faelle + ' Fälle (' + gerade.length + ' gerade Kanten, Pkw gegen Pkw und lange Wagen allein an Engstellen): ' + abw + ' fahren anders als ohne Regel' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
  }
}
// ---------- G5 ----------
let G5ERG = null;
if (will('G5') || will('G15')) {
  const E = eng().filter(e => e.la === SOLL.lang && e.lb === SOLL.kurz && istWall(e)), RS = [...new Set(E.flatMap(e => [e.r, e.g]))];
  const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const lang = (saat, aus) => {
    const V = welt(), Z = zufall(saat); if (aus && V3.GG) V3.GG.min_l = Infinity; let ber = 0, durch = 0, naechst = 0, stehMax = 0; const kern = { gleich: 0, gegen: 0, sonst: 0 }, steh = new Map();
    const st0 = V.stoss.bind(V), rOf = x => x.seg && x.seg[0] === 'S' ? +x.seg.slice(1).split('_')[0] : null;
    V.stoss = (a, b, wie) => { if (wie === 'welt') { const ra = rOf(a), rb = rOf(b); if (ra !== null && ra === rb) kern.gleich++; else if (ra !== null && rb !== null && N.richtungen[ra].kante === N.richtungen[rb].kante) kern.gegen++; else kern.sonst++; } return st0(a, b, wie); };
    try {
      for (let k = 0; k < SOLL.g5_s * 30; k++) {
        if (k >= naechst) { naechst += SOLL.g5_takt * 30;
          for (const r of RS) for (const s of N.richtungen[r].spuren) { const l = Z() < SOLL.g5_anteil_lang ? (Z() < 0.5 ? SOLL.lang : 7.5) : SOLL.kurz, id = 'S' + r + '_' + s.i;
            if (V.platzFrei(id, l + 0.5, 8, l)) V.neu(id, l + 0.5, { laenge: l, klasse: l > 6 ? 'gross' : 'normal', v: 8 }); } }
        V.schritt(1 / 30);
        if (k % 3 !== 2) continue;
        for (const a of [...V.autos]) { const L = V.seg.get(a.seg).L.l; if (a.seg[0] === 'S' && a.d >= L - 1.5) { durch++; V.entferne(a, 'test'); continue; }
          const s0 = a.v < 0.3 ? (steh.get(a.nr) || 0) + 0.1 : 0; steh.set(a.nr, s0); stehMax = Math.max(stehMax, s0); }
        for (const r of RS) { const g = GEGEN.get(r); if (g === undefined || r > g) continue;
          for (const si of N.richtungen[r].spuren) for (const sj of N.richtungen[g].spuren) for (const a of V.seg.get('S' + r + '_' + si.i).autos) for (const b of V.seg.get('S' + g + '_' + sj.i).autos) {
            if (a.d < a.l || b.d < b.l) continue; if (beruehrt(ecken(lin(r, si.i), a.d, a.l), ecken(lin(g, sj.i), b.d, b.l))) ber++; } }
      }
    } finally { if (aus && V3.GG) V3.GG.min_l = NB0; }
    return { ber, durch, kern, steht: stehMax };
  };
  let ber = 0, gegen = 0, gleich = 0, schlecht = 0, ohneGegen = 0, gleichOhne = 0; const b = [];
  for (const s of SOLL.g5_saaten) { const m = lang(s, false), o = lang(s, true); ber += m.ber; gegen += m.kern.gegen; gleich += m.kern.gleich; gleichOhne += o.kern.gleich; ohneGegen += o.kern.gegen;
    const q = o.durch ? m.durch / o.durch : 0; if (q < SOLL.g5_durchsatz) schlecht++; if (m.steht > SOLL.g5_steht_s) schlecht++;
    b.push('saat ' + s + ': Kern Gegenrichtung ' + m.kern.gegen + ' (ohne Regel ' + o.kern.gegen + '), eigene Rechnung ' + m.ber + ' (ohne ' + o.ber + '), derselben Richtung ' + m.kern.gleich + ' (ohne Regel ' + o.kern.gleich + '), sonst ' + m.kern.sonst + ', längstes Stehen ' + m.steht.toFixed(1) + ' s (ohne Regel ' + o.steht.toFixed(1) + '), durch ' + m.durch + ' / ' + o.durch + ' (' + (100 * q).toFixed(0) + ' %)'); }
  // eine Prüfung je Regel (LB9): G5 die Gegenrichtung, der Durchsatz und das Stehen; G15 derselben Richtung (die Regel B1f darf durch die Wartenden nicht schlechter werden)
  if (will('G5')) pruef(P_('G5'), RS.length >= 4 && ber === 0 && gegen === 0 && schlecht === 0 && (!V3.GG || ohneGegen >= SOLL.g5_ohne_min), RS.length + ' Richtungen des Wallrings, ' + SOLL.g5_s / 60 + ' Spielminuten je Saat · ' + b.join(' · '));
  if (will('G15')) pruef(P_('G15'), gleich === 0 && gleichOhne === 0, 'Zusammenstöße derselben Richtung im Langlauf G5: ' + gleich + ' (ohne Regel ' + gleichOhne + '; Soll 0 wie in k3-nebenspur N5)');
}
// ---------- G6 ----------
if (will('G6')) {
  const P = P_('G6'); const s = fs.readFileSync(path.join(DIR, 'verkehr.js'), 'utf8'), b = [];
  const markiert = (s.match(/AUSBAU-B Anfang \(B1g/g) || []).length >= 2 && (s.match(/AUSBAU-B \(B1g\)/g) || []).length >= 2, gg = /const GG = \{/.test(s);
  let unv = true; try { cp.execFileSync('git', ['diff', '--quiet', 'HEAD', '--', 'src/k3/fahren.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html', 'tools/karte3/spurnetz3.py', 'art/karte3/spurnetz.json'], { cwd: ROOT }); } catch (e) { unv = false; }
  if (!markiert) b.push('verkehr.js: Marken AUSBAU-B Anfang (B1g) nicht mindestens zweimal oder Einzelmarken AUSBAU-B (B1g) fehlen'); if (!gg) b.push('verkehr.js ohne GG'); if (!unv) b.push('fahren.js, Motor, Hauptspieldatei oder Spurnetz geändert');
  pruef(P, markiert && gg && unv, b.length ? b.join('; ') : 'verkehr.js markiert (AUSBAU-B B1g, GG); fahren.js, Motor, Hauptspieldatei, Spurnetz (spurnetz3.py, spurnetz.json) unverändert');
}
// ---------- G7 ----------
if (will('G7')) {
  const P = P_('G7'), E = eng().filter(e => e.la > 6 && e.lb < 6); let ber = 0, kern = 0, faelle = 0, leer = 0, anders = 0; const b = [];
  for (const e of E) for (const o of SOLL.g7_versatz) { const w = paar(e, SOLL.spaet, SOLL.g7_vor, o); if (!w) continue;
    const m = lauf(w, SOLL.g1_s), m0 = lauf(w, SOLL.g1_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber) leer++;
    if (wieOhne(m, m0, 0, w[0]) > SOLL.dv) anders++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + '/' + e.g + ', Versatz ' + o + ': ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= 10 && leer >= SOLL.leer_min && ber === 0 && kern === 0 && anders <= faelle / 10, faelle + ' Fälle (langer Wagen ' + SOLL.spaet + ' m vor der Berührung, Gegenverkehr ' + SOLL.g7_vor + ' m): ' + ber + ' Berührungen, Kern ' + kern + ', der lange Wagen ' + anders + '-mal anders als ohne Regel (höchstens ein Zehntel) · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- G8 ----------
if (will('G8')) {
  const P = P_('G8'), E = eng(); let schlimm = -Infinity, wo = '', faelle = 0, nach = 0, mx = 0, woMx = '';
  for (const e of E) { const w = paar(e, SOLL.vor_g8, SOLL.vor_g8); if (!w) continue; const m = lauf(w, SOLL.g2_s), o = lauf(w, SOLL.g2_s, { aus: true }); faelle++;
    const bis = [0, 1].map(x => raus(m, x, w[x])), bm = [0, 1].map(x => brems(m.tempo[x], bis[x]));
    // gezählt wird nur, was stärker ist als ohne Regel (am alten Kern bremste ein 12-m-Wagen an der Kreuzung von Richtung 449 mit 9 m/s² – nicht die Regel)
    for (let x = 0; x < 2; x++) { const bo = brems(o.tempo[x], raus(o, x, w[x])), grenze = Math.max(SOLL.brems_max, bm[1 - x] + SOLL.folge, bo + 0.05); if (bm[x] > bo + 0.05) nach++; if (bm[x] > bo + 0.05 && bm[x] > mx) { mx = bm[x]; woMx = 'Richtung ' + (x ? e.g : e.r) + ' ' + e.la + '/' + e.lb + ' m, Wagen ' + (x + 1) + ', ohne Regel ' + bo.toFixed(2); }
      if (bm[x] - grenze > schlimm) { schlimm = bm[x] - grenze; wo = 'Richtung ' + (x ? e.g : e.r) + ' ' + e.la + '/' + e.lb + ' m, Wagen ' + (x + 1) + ': ' + bm[x].toFixed(2) + ' m/s²'; } } }
  pruef(P, faelle >= eng().length * 3 / 4 && nach >= SOLL.leer_min && schlimm <= 0, faelle + ' Engstellen, Start ' + SOLL.vor_g8 + ' m davor: stärkste Verzögerung über der ohne Regel ' + mx.toFixed(2) + ' m/s² (' + woMx + '); am nächsten an der Grenze (höchstens ' + SOLL.brems_max + ' oder der andere + ' + SOLL.folge + '): ' + wo + ' · ' + nach + '-mal bremst einer stärker als ohne Regel (Fall nicht leer)');
}
// ---------- G9 ----------
if (will('G9')) {
  const P = P_('G9'), E = eng().filter(e => e.la > 6 && e.lb < 6); let ber = 0, kern = 0, faelle = 0, leer = 0, anders = 0, haengt = 0; const b = [];
  for (const e of E) for (const ab of SOLL.g9_abst) { const a = wagen(e.r, e.i, e.di - SOLL.g9_vor, e.la, 0), c = wagen(e.g, e.j, e.dj - ab, e.lb, SOLL.tempo(e.g)); if (!a || !c || a.seg[0] !== 'S') continue;
    const w = [a, c], m = lauf(w, SOLL.g9_s), m0 = lauf(w, SOLL.g9_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber) leer++;
    if (wieOhne(m, m0, 1, c) > SOLL.dv) anders++; if (!weiter(m, 0, a, SOLL.weiter)) haengt++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ', Gegenverkehr ' + ab + ' m: ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= 20 && leer >= SOLL.leer_min && ber === 0 && kern === 0 && anders === 0 && haengt === 0, faelle + ' Fälle (langer Wagen steht ' + SOLL.g9_vor + ' m vor der Berührung, Gegenverkehr ' + SOLL.g9_abst.join('/') + ' m davor): ' + ber + ' Berührungen, Kern ' + kern + ', Gegenverkehr ' + anders + '-mal anders als ohne Regel, ' + haengt + '-mal kommt der lange nicht weiter · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- G10 ----------
if (will('G10')) {
  const P = P_('G10'), E = eng().filter(e => e.la > 6 && e.lb < 6); let ber = 0, kern = 0, faelle = 0, spaet = 0, leer = 0; const b = [];
  for (const e of E) { const a = wagen(e.r, e.i, e.di - SOLL.vor, e.la, SOLL.tempo(e.r)), C = SOLL.g10_abst.map(ab => wagen(e.g, e.j, e.dj - ab, e.lb, SOLL.tempo(e.g))); if (!a || C.some(c => !c)) continue;
    const w = [a, ...C], m = lauf(w, SOLL.g10_s), m0 = lauf(w, SOLL.g10_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber) leer++;
    const letzt = Math.max(...C.map((c, x) => raus(m, x + 1, c))), ziel = Math.min(Math.max(0, a.seg[0] === 'S' ? a.d : 0) + SOLL.weiter, lin(e.r, e.i).l - 1), lane = 'S' + e.r + '_' + e.i;
    const k = m.segs[0].findIndex((s, k) => (s === lane && m.spurD[0][k] >= ziel) || (k > 0 && m.segs[0][k - 1] === lane && s !== lane));
    if (k < 0 || (letzt >= 0 && k > letzt + SOLL.g10_nach_s * 10)) { spaet++; if (b.length < 4) b.push('Richtung ' + e.r + ': der lange Wagen ' + (k < 0 ? 'nie' : ((k - letzt) / 10).toFixed(1) + ' s nach dem letzten') + ' 30 m weiter'); }
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ': ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= 10 && leer >= SOLL.leer_min && ber === 0 && kern === 0 && spaet === 0, faelle + ' Fälle (drei Wagen Gegenverkehr): ' + ber + ' Berührungen, Kern ' + kern + ', ' + spaet + '-mal kommt der lange Wagen nicht ' + SOLL.g10_nach_s + ' s nach dem letzten weiter · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- G11 ----------
if (will('G11')) {
  const P = P_('G11'), E = eng().filter(e => e.la > 6 && e.lb < 6); let ber = 0, kern = 0, faelle = 0, haengt = 0; const b = [];
  for (const e of E) for (const stil of ['forsch', 'normal', 'vorsichtig']) { const a = wagen(e.r, e.i, e.di - SOLL.vor, e.la, SOLL.tempo(e.r), { stil }), c = wagen(e.g, e.j, e.dj, e.lb, 0, { vmax: 0.001 }); if (!a || !c || c.seg[0] !== 'S') continue;
    const jeSchritt = (t, A) => { if (t >= SOLL.g11_steh_s) A[1].vmax = null; else A[1].warten = 0; };
    const m = lauf([a, c], SOLL.g11_s, { jeSchritt }); faelle++; ber += m.ber; kern += m.kern;
    const lane = 'S' + e.r + '_' + e.i, ziel = Math.min(Math.max(0, a.seg[0] === 'S' ? a.d : 0) + SOLL.weiter, lin(e.r, e.i).l - 1);
    const k = m.segs[0].findIndex((s, k) => (s === lane && m.spurD[0][k] >= ziel) || (k > 0 && m.segs[0][k - 1] === lane && s !== lane));
    if (k < 0 || k > (SOLL.g11_steh_s + SOLL.g11_nach_s) * 10 || !weiter(m, 1, c, SOLL.weiter)) { haengt++; if (b.length < 4) b.push('Richtung ' + e.r + ': ' + (k < 0 ? 'der lange Wagen kommt nicht weiter' : (k / 10).toFixed(1) + ' s')); }
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ' (' + stil + '): ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= 30 && ber === 0 && kern === 0 && haengt === 0, faelle + ' Fälle (alle drei Fahrstile; Gegenverkehr steht ' + SOLL.g11_steh_s + ' s an der Engstelle): ' + ber + ' Berührungen, Kern ' + kern + ', ' + haengt + '-mal hängt einer (der lange spätestens ' + SOLL.g11_nach_s + ' s nach dem Losfahren 30 m weiter)' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- G12 ----------
if (will('G12')) {
  const P = P_('G12'), E = eng().filter(e => e.la > 6 && e.lb > 6).slice(0, SOLL.g12_max); let ber = 0, kern = 0, faelle = 0, beide = 0, haengt = 0, leer = 0, hart = 0; const b = [];
  for (const e of E) for (const o of SOLL.g12_versatz) { const w = paar(e, SOLL.vor, SOLL.vor, o); if (!w) continue;
    const m = lauf(w, SOLL.g1_s), m0 = lauf(w, SOLL.g1_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber) leer++;
    // wer wartet, bremst komfortabel (wie G8, mit dessen Vorlauf von 60 m; bei 40 m und Versatz musste der Nachgebende teils schon am Start mit 4,25 m/s² bremsen;
    // Gegenprobe M16: ohne Entscheid gab später einer mit 4–9 m/s² nach)
    { const w8 = paar(e, SOLL.vor_g8, SOLL.vor_g8, o); if (w8) { const m8 = lauf(w8, SOLL.g1_s), o8 = lauf(w8, SOLL.g1_s, { aus: true });
      const bm = [0, 1].map(x => brems(m8.tempo[x], raus(m8, x, w8[x]))), bo = [0, 1].map(x => brems(o8.tempo[x], raus(o8, x, w8[x])));
      for (let x = 0; x < 2; x++) if (bm[x] > Math.max(SOLL.brems_max, bo[x] + 0.05, bm[1 - x] + SOLL.folge)) { hart++; if (b.length < 6) b.push('Richtung ' + e.r + '/' + e.g + ', Versatz ' + o + ' (60 m Vorlauf): Wagen ' + (x + 1) + ' bremst ' + bm[x].toFixed(2) + ' m/s²'); } } }
    const d = [0, 1].map(x => wieOhne(m, m0, x, w[x])); if (d[0] > SOLL.dv && d[1] > SOLL.dv) { beide++; if (b.length < 4) b.push('Richtung ' + e.r + '/' + e.g + ', Versatz ' + o + ': beide warten'); }
    if (!weiter(m, 0, w[0], SOLL.weiter) || !weiter(m, 1, w[1], SOLL.weiter)) haengt++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + '/' + e.g + ', Versatz ' + o + ': ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= 20 && leer >= SOLL.leer_min && ber === 0 && kern === 0 && beide === 0 && haengt === 0 && hart === 0, faelle + ' Fälle 12/12 m: ' + ber + ' Berührungen, Kern ' + kern + ', ' + beide + '-mal warten beide, ' + hart + '-mal bremst einer bei 60 m Vorlauf über ' + SOLL.brems_max + ' m/s² (und über ohne Regel), ' + haengt + '-mal hängt einer · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- G13 ----------
if (will('G13')) {
  const P = P_('G13'), E = eng().filter(e => istWall(e) && e.la === SOLL.lang && e.lb === SOLL.kurz); let ber = 0, kern = 0, faelle = 0, leer = 0; const b = [];
  for (const e of E) for (const o of SOLL.versatz) { const w = paar(e, SOLL.vor, SOLL.vor, o, { typ: 'bus' }); if (!w) continue;
    const m = lauf(w, SOLL.g1_s), m0 = lauf(w, SOLL.g1_s, { aus: true }); faelle++; ber += m.ber; kern += m.kern; if (m0.ber) leer++;
    if (m.ber || m.kern) b.push('Richtung ' + e.r + ', Versatz ' + o + ': ' + m.ber + ' (Kern ' + m.kern + ')'); }
  pruef(P, faelle >= 20 && leer >= SOLL.leer_min && ber === 0 && kern === 0, faelle + ' Fälle wie G1, der lange Wagen mit typ „bus“: ' + ber + ' Berührungen, Kern ' + kern + ' · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- G14 ----------
// beide stehen (Tempo 0) – der lange Wagen an seiner Lage bei der Berührung, der Gegenverkehr dahinter (ohne Berührung am Start): nach Regel 8 fährt einer, keiner wartet für immer.
// Berührungen beim Lösen werden gezählt, nicht verboten (vor B1g fuhren beide sofort los).
if (will('G14')) {
  const P = P_('G14'), E = eng().filter(e => e.la > 6 && e.lb < 6); let faelle = 0, haengt = 0, ber = 0, berOhne = 0, patt = 0, frueh = 0; const b = [];
  for (const e of E) for (const o of SOLL.g14_versatz) { const a = wagen(e.r, e.i, e.di, e.la, 0), c = wagen(e.g, e.j, e.dj + o, e.lb, 0); if (!a || !c || a.seg[0] !== 'S' || c.seg[0] !== 'S') continue;
    if (beruehrt(ecken(lin(e.r, e.i), a.d, e.la), ecken(lin(e.g, e.j), c.d, e.lb))) continue;
    const m = lauf([a, c], SOLL.g14_s), o0 = lauf([a, c], SOLL.g14_s, { aus: true }); faelle++; ber += m.ber; berOhne += o0.ber;
    // stehen beide länger als 5 s (sie warten aufeinander), fährt der erste nicht vor der Geduld (Fahrstil normal: 25 s; Gegenprobe M14: sofort)
    const k1 = m.tempo[0].findIndex((v, k) => v > 0.3 || m.tempo[1][k] > 0.3); if (k1 > 50) { patt++; if (k1 < SOLL.g14_geduld_s * 10) { frueh++; if (b.length < 4) b.push('Richtung ' + e.r + ', Versatz ' + o + ': einer fährt nach ' + (k1 / 10).toFixed(1) + ' s'); } }
    if (!weiter(m, 0, a, SOLL.g14_weiter) || !weiter(m, 1, c, SOLL.g14_weiter)) { haengt++; if (b.length < 4) b.push('Richtung ' + e.r + ', Versatz ' + o + ': steht noch'); } }
  pruef(P, faelle >= 20 && haengt === 0 && ber <= berOhne && patt >= 1 && frueh === 0, faelle + ' Fälle (beide stehen ohne Berührung, ' + SOLL.g14_s + ' s): ' + haengt + '-mal kommt einer nicht ' + SOLL.g14_weiter + ' m weiter · ' + patt + '-mal warten beide aufeinander, davon ' + frueh + '-mal fährt einer vor ' + SOLL.g14_geduld_s + ' s (Regel 8: nach der Geduld) · Schritte mit Berührung ' + ber + ' (ohne Regel ' + berOhne + ', höchstens so viele)' + (b.length ? ' · ' + b.join('; ') : ''));
}

// ---------- G16 ----------
// der Gegenverkehr fährt gerade an (langsam, wird schneller): wer nur mit seinem jetzigen Tempo rechnet, fährt los und steht im Knick, wenn er kommt (Gegenprobe M7)
if (will('G16')) {
  const P = P_('G16'), E = eng().filter(e => e.la > 6 && e.lb < 6); let ber = 0, kern = 0, faelle = 0, leer = 0, anders = 0; const b = [];
  for (const e of E) for (const ab of SOLL.g16_abst) for (const v of SOLL.g16_v) { const a = wagen(e.r, e.i, e.di - SOLL.vor, e.la, SOLL.tempo(e.r)), c = wagen(e.g, e.j, e.dj - ab, e.lb, v); if (!a || !c) continue;
    const m = lauf([a, c], SOLL.g16_s), m0 = lauf([a, c], SOLL.g16_s, { aus: true }); faelle++; ber += m.ber; kern += m.alle; if (m0.ber) leer++;
    const k1 = raus(m, 1, c), k0 = raus(m0, 1, c), sp = (k1 < 0 ? m.tempo[1].length : k1) - (k0 < 0 ? m0.tempo[1].length : k0), db = brems(m.tempo[1], k1) - brems(m0.tempo[1], k0);
    if (sp / 10 > SOLL.g3_spaeter_s || db > SOLL.g3_brems) { anders++; if (b.length < 4) b.push('Richtung ' + e.g + ', ' + ab + ' m, ' + v + ' m/s: Gegenverkehr ' + (sp / 10).toFixed(1) + ' s später, ' + db.toFixed(2) + ' m/s² stärker gebremst'); }
    if (m.ber || m.alle) b.push('Richtung ' + e.r + ', ' + ab + ' m, ' + v + ' m/s: ' + m.ber + ' (Kern ' + m.alle + ')'); }
  pruef(P, faelle >= 40 && leer >= SOLL.leer_min && ber === 0 && kern === 0 && anders === 0, faelle + ' Fälle (Gegenverkehr ' + SOLL.g16_abst.join('/') + ' m vor der Berührung mit ' + SOLL.g16_v.join('/') + ' m/s): ' + ber + ' Berührungen, Kern ' + kern + ', der Gegenverkehr ' + anders + '-mal später oder stärker gebremst als ohne Regel · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- G17 ----------
// der lange Wagen ist schon drin und fährt langsam; vor ihm steht der Gegenverkehr in seinem Weg: er hält (Gegenprobe M28: wer drin ist, fuhr in den Stehenden)
if (will('G17')) {
  const P = P_('G17'), E = eng().filter(e => e.la > 6 && e.lb < 6); let ber = 0, kern = 0, faelle = 0, leer = 0; const b = [];
  for (const e of E) for (const v of SOLL.g17_v) { const a = wagen(e.r, e.i, e.di - 1, e.la, v), c = wagen(e.g, e.j, e.dj, e.lb, 0, { vmax: 0.001 }); if (!a || !c || a.seg[0] !== 'S' || c.seg[0] !== 'S') continue;
    if (beruehrt(ecken(lin(e.r, e.i), a.d, e.la), ecken(lin(e.g, e.j), c.d, e.lb))) continue;
    const jeSchritt = (t, A) => { A[1].warten = 0; };
    const m = lauf([a, c], SOLL.g17_s, { jeSchritt }), m0 = lauf([a, c], SOLL.g17_s, { aus: true, jeSchritt }); faelle++; ber += m.ber; kern += m.alle; if (m0.ber) leer++;
    if (m.ber || m.alle) b.push('Richtung ' + e.r + ', ' + v + ' m/s: ' + m.ber + ' (Kern ' + m.alle + ')'); }
  pruef(P, faelle >= 10 && leer >= SOLL.leer_min && ber === 0 && kern === 0, faelle + ' Fälle (der lange Wagen drin mit ' + SOLL.g17_v.join('/') + ' m/s, der Gegenverkehr steht an der Engstelle): ' + ber + ' Berührungen, Kern ' + kern + ' · ohne Regel ' + leer + ' mit Berührung' + (b.length ? ' · ' + b.slice(0, 4).join('; ') : ''));
}
// ---------- G18 ----------
// wer vor dem Knick auf den Gegenverkehr wartet, steht im Verkehr wie an einer Ampel: der Pkw dahinter fährt nicht über die Nachbarspur an ihm vorbei (B3a; Gegenprobe M34).
// Der lange Wagen wartet hier auf einen Gegenverkehr, der g18_steh_s s im Knick steht (wie G11), dann fährt
if (will('G18')) {
  const P = P_('G18'), E = eng().filter(e => e.la > 6 && e.lb < 6 && N.richtungen[e.r].spuren.length >= 2); let faelle = 0, wechsel = 0, ber = 0, gewartet = 0; const b = [];
  for (const e of E) { const a = wagen(e.r, e.i, e.di - 12, e.la, 0), c = wagen(e.r, e.i, e.di - 12 - e.la - 3, SOLL.kurz, 0), x = wagen(e.g, e.j, e.dj, e.lb, 0, { vmax: 0.001 });
    if (!a || !c || !x || a.seg[0] !== 'S' || c.seg[0] !== 'S' || x.seg[0] !== 'S') continue;
    const lane = 'S' + e.r + '_' + e.i; let warteMax = 0;
    const jeSchritt = (t, A) => { if (t >= SOLL.g18_steh_s) A[2].vmax = null; else A[2].warten = 0; warteMax = Math.max(warteMax, A[0].ggWarte || 0); };
    const m = lauf([a, c, x], SOLL.g18_s, { jeSchritt }); faelle++; ber += m.ber;
    if (warteMax >= 4) gewartet++;
    if (m.segs[1].some((sg, k) => sg[0] === 'S' && sg !== lane && m.segs[0][k] === lane)) { wechsel++; if (b.length < 4) b.push('Richtung ' + e.r + ': der Pkw wechselt neben den wartenden langen Wagen'); } }
  pruef(P, gewartet >= 2 && wechsel === 0 && ber === 0, faelle + ' Fälle auf Richtungen mit Nachbarspur (der lange Wagen wartet vor der Zone, ein Pkw 3 m dahinter): ' + gewartet + '-mal wartet der lange Wagen mindestens 4 s (mindestens 2: Fall nicht leer), ' + wechsel + '-mal fährt der Pkw über die Nachbarspur vorbei, ' + ber + ' Berührungen' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- G19 ----------
// Drängen nach der Geduld (Regel 8): der lange Wagen steht vor dem Knick und hat schon g19_warte_s gewartet (mehr als die Geduld des Fahrstils normal, 25 s); Gegenverkehr kommt
// g19_abst m vor seiner Lage bei der Berührung. Kann der Gegenverkehr mit 3,5 m/s² halten, fährt der lange Wagen vor ihm (er drängt), der Gegenverkehr bremst höchstens g19_brems;
// kann er es nicht (nah), wartet der lange Wagen noch. Danach gilt er nicht mehr als drängend, und sein Warten klingt ab (Gegenproben M26, M27; Fehlervarianten A, B, E des zweiten Prüfers)
if (will('G19')) {
  const P = P_('G19'), E = eng().filter(e => e.la > 6 && e.lb < 6); let faelle = 0, gedraengt = 0, hart = 0, ber = 0, drPlus = 0, warteHoch = 0; const b = [];
  for (const e of E) for (const ab of SOLL.g19_abst) { const a = wagen(e.r, e.i, e.di - SOLL.g9_vor, e.la, 0), c = wagen(e.g, e.j, e.dj - ab, e.lb, SOLL.tempo(e.g)); if (!a || !c || a.seg[0] !== 'S') continue;
    const lane = 'S' + e.r + '_' + e.i, laneX = 'S' + e.g + '_' + e.j;
    let tIn = -1, tVorbei = -1, tRaus = -1, wRaus = 0, drNach = false, wHoch = false;
    const jeSchritt = (t, A, V) => { const w = A[0]; if (t === 0) w.ggWarte = SOLL.g19_warte_s;
      const q = V.ggLage ? V.ggLage(w) : null, z = q && V.ggZone ? V.ggZone(q.sid, w.l) : [];
      if (tIn < 0 && z.length && q.pos >= z[0][0]) tIn = t;
      if (tRaus < 0 && z.length && q.pos > z[z.length - 1][1]) { tRaus = t; wRaus = w.ggWarte || 0; }
      if (tRaus >= 0 && t > tRaus + 1 && w.ggDraengt) drNach = true;
      if (tRaus >= 0 && t > tRaus + 3 && wRaus > 0 && (w.ggWarte || 0) >= wRaus) wHoch = true;
      const x = A[1]; if (tVorbei < 0 && (x.seg !== laneX || x.d > e.dj + 5)) tVorbei = t; };
    const m = lauf([a, c], SOLL.g19_s, { jeSchritt }), m0 = lauf([a, c], SOLL.g19_s, { aus: true }); faelle++; ber += m.alle;
    // gedrängt: der lange Wagen fährt vor dem Gegenverkehr in seine Zone, und der Gegenverkehr bremst dafür stärker als ohne Regel (er gibt nach); dabei höchstens g19_brems
    const bx = brems(m.tempo[1], raus(m, 1, c)), bx0 = brems(m0.tempo[1], raus(m0, 1, c));
    if (tIn >= 0 && (tVorbei < 0 || tIn < tVorbei) && bx > bx0 + 0.05) gedraengt++;
    if (bx > Math.max(SOLL.g19_brems, bx0 + 0.05)) { hart++; if (b.length < 4) b.push('Richtung ' + e.g + ', ' + ab + ' m: Gegenverkehr bremst ' + bx.toFixed(2) + ' m/s² (ohne Regel ' + bx0.toFixed(2) + ')'); }
    if (drNach) drPlus++; if (wHoch) warteHoch++;
    if (m.ber || m.alle) b.push('Richtung ' + e.r + ', ' + ab + ' m: ' + m.ber + ' (Kern ' + m.alle + ')'); }
  pruef(P, faelle >= 30 && gedraengt >= SOLL.leer_min && hart === 0 && ber === 0 && drPlus === 0 && warteHoch === 0, faelle + ' Fälle (der lange Wagen hat schon ' + SOLL.g19_warte_s + ' s gewartet, Gegenverkehr ' + SOLL.g19_abst.join('/') + ' m davor): ' + gedraengt + '-mal drängt der lange Wagen vor, und der Gegenverkehr gibt nach (mindestens ' + SOLL.leer_min + '), ' + hart + '-mal bremst der Gegenverkehr dabei über ' + SOLL.g19_brems + ' m/s²; ' + ber + ' Zusammenstöße; ' + drPlus + '-mal gilt er nach seiner Zone weiter als drängend, ' + warteHoch + '-mal klingt sein Warten nicht ab' + (b.length ? ' · ' + b.join('; ') : ''));
}

// ---------- G20 ----------
if (will('G20')) {
  const P = P_('G20'), b = []; let faelle = 0, steht = 0, drin = 0;
  const kl = r => SOLL.klassen.includes(N.richtungen[r].kl);
  for (const q of N.boegen) { const nach = q.nach[0], g = GEGEN.get(nach); if (g === undefined || !kl(nach)) continue;
    const G = N.richtungen[g]; if (!G || G.einspurig) continue;
    for (const t of G.spuren) { const Lg = lin(g, t.i).l; if (Lg < 12) continue;
      for (const art of ['steht', 'kommt']) {
        const W = [{ seg: 'B' + q.id, d: SOLL.g20_d, l: SOLL.lang, v: SOLL.g20_v }, art === 'steht' ? { seg: 'S' + g + '_' + t.i, d: Lg - 1, l: SOLL.kurz, v: 0, vmax: 0.001 } : { seg: 'S' + g + '_' + t.i, d: 1 + SOLL.kurz, l: SOLL.kurz, v: 5 }];
        let st = 0; const m = lauf(W, SOLL.g20_s, { jeSchritt: (t_, A, V) => { const x = A[0]; if (V.autos.includes(x) && x.seg[0] === 'B' && x.v < 0.5 && x.ggHalt) st++; } }); faelle++;
        if (st >= 30) { steht++; if (b.length < 5) b.push('Bogen ' + q.id + ' (Ausfahrt ' + nach + '), Pkw ' + art + ': steht ' + (st / 30).toFixed(1) + ' s im Bogen'); }
        if (m.segs[0][m.segs[0].length - 1] === 'B' + q.id) { drin++; if (b.length < 5) b.push('Bogen ' + q.id + ', Pkw ' + art + ': nach ' + SOLL.g20_s + ' s noch im Bogen'); }
      } } }
  pruef(P, faelle >= SOLL.g20_min && steht === 0 && drin === 0, faelle + ' Szenen (mindestens ' + SOLL.g20_min + '): ' + steht + '-mal steht der lange Wagen mindestens 1 s wegen der Regel im Bogen, ' + drin + '-mal ist er nach ' + SOLL.g20_s + ' s noch im Bogen' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- G21 ----------
if (will('G21')) {
  const P = P_('G21'), E = eng(); let faelle = 0, nach = 0, gebremst = 0; const b = [];
  for (const e of E) { const w = paar(e, SOLL.vor_g8, SOLL.vor_g8); if (!w) continue; const m = lauf(w, SOLL.g2_s); faelle++;
    for (let x = 0; x < 2; x++) { const t = m.tempo[x], bis = raus(m, x, w[x]), K = bis < 0 ? t.length : bis; let z = 0;
      for (let k = 1; k < K; k++) { const a = (t[k] - t[k - 1]) / 0.1; if (z === 0 && -a >= SOLL.g21_b) { z = 1; gebremst++; } else if (z === 1 && a > SOLL.g21_an) z = 2; else if (z === 2 && -a >= SOLL.g21_b) { z = 3; break; } }
      if (z === 3) { nach++; if (b.length < 4) b.push('Richtung ' + (x ? e.g : e.r) + ' ' + e.la + '/' + e.lb + ' m, Wagen ' + (x + 1)); } } }
  pruef(P, faelle >= eng().length * 3 / 4 && gebremst >= SOLL.leer_min && nach === 0, faelle + ' Engstellen wie G8: ' + gebremst + '-mal bremst ein Wagen mit mindestens ' + SOLL.g21_b + ' m/s² (Fall nicht leer), ' + nach + '-mal fasst er nach (wieder anfahren, wieder bremsen)' + (b.length ? ' · ' + b.join('; ') : ''));
}
// ---------- Ergebnis ----------
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
let gruen = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) gruen++; console.log('  ' + (ok ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' | ')); }
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-gegenrichtung-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-gegenrichtung-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b1g-'));
  const kopie = (m) => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]);
      for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', ['--max-old-space-size=3072', __filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    // was schon am unveränderten Kern rot ist, macht keine Gegenprobe rot (G5 ist am Stand von Lauf 11 rot – Befund im Bauzettel); die Gegenprobe muss eine andere Prüfung rot machen
    const bekannt = new Set(rot0 === 'LÄDT NICHT' ? [] : rot0.split(',').filter(Boolean));
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern im selben Modus: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – schon am unveränderten Kern rot, zählt bei den Gegenproben nicht'));
    let rot = 0; const gruenG = [], zeilen = new Array(MU.length);
    const eine = async (i) => { const m = MU[i], d = kopie(m);
      if (!d) { zeilen[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden (zählt nicht)'; gruenG.push(m[0]); return; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : '';
      if (/LÄDT NICHT/.test(o) || !mm) { zeilen[i] = '  ✔ ' + m[0] + ' – verfälschter Kern lädt nicht oder bricht ab (zählt als rot)'; rot++; }
      else if (r.split(',').some(k => k && !bekannt.has(k))) { rot++; zeilen[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { zeilen[i] = '  ✗ ' + m[0] + ' – bleibt grün' + (r ? ' (nur schon rote: ' + r + ')' : ''); gruenG.push(m[0]); } };
    let naechste = 0; const arbeiter = async () => { while (naechste < MU.length) await eine(naechste++); };
    await Promise.all([arbeiter(), arbeiter()]);
    console.log(zeilen.join('\n'));
    if (rot !== MU.length || rot0 === 'LÄDT NICHT') gruen = Math.min(gruen, PRUEF.length - 1);
    console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gruenG.length ? ' (NICHT rot: ' + gruenG.join('; ') + ')' : ''));
    process.exit(gruen === PRUEF.length ? 0 : 1);
  })();
} else {
  console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + (NUR ? ' (Teil-Lauf, ohne Gegenproben)' : ''));
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
