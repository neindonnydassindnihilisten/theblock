// THE BLOCK – Prüfung „Verkehrsdynamik“ (Spur B, Paket B3; Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-dynamik-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b3-ausgangswert.txt.
// B3a (D1–D3): Wer hinter einem stehenden Wagen wartet, der nicht in einer Schlange steht (Bus am Halt, Panne), fährt vorbei – über die Nachbarspur derselben Richtung oder über die
// Gegenspur, wenn sie frei ist (verkehr.md Regel 9; StVO § 20 Abs. 1: „nur vorsichtig vorbeifahren“) –, nie in einer Schlange, nie über eine Kreuzung, nie in den Gegenverkehr.
// Gemessen in Prüfnetzen (test/k3-pruefnetz.cjs): Lage und Kästen in eigener Rechnung; der Kasten des Vorbeifahrenden muss zwischen seiner Spur und der Gegenspur liegen.
// Sollwerte nur aus der eigenen Tabelle SOLL (F66). Aufruf: node test/k3-dynamik.cjs [--ohne-gegenproben] [--nur D1,D2]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), KURZ = A_.includes('--kurz');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['D1 Vorbeifahren am stehenden Bus über die Gegenspur', 'D2 Vorbeifahren mit Gegenverkehr', 'D3 Kein Vorbeifahren in der Schlange, an der Haltelinie, vor der Kreuzung',
  'D4 Vorbeifahren über die Nachbarspur derselben Richtung', 'D5 Einsatzwagen: Wagen vor ihm fahren rechts ran, er fährt vorbei', 'D6 Einsatzwagen an der Kreuzung: Vorrang auch bei Rot, Querverkehr wartet',
  'D7 Fahrstile: Anteile, Abstand, Anfahren, Ungeduld', 'D8 Stau an der Ampel bildet sich und löst sich', 'D9 Dichte nach Uhrzeit (San Andreas popcycle)',
  'D10 Vorbeifahren: Sonderfälle (zwei hintereinander, Gasse/Kreisel/Bahn, getrennte Fahrbahn, Kurve, Gegenverkehr am Bus, Einmündung, Fenster, Zeitbedarf)', 'D11 Einsatzwagen: Platz rechts, Vorfahrtstraße, Kreuzung frei, Vorrang über zwei Linien', 'D12 Pulk: Tempo, Platz in der Ausfahrt, nur aus derselben Spur', 'D13 Vordermann im Nachbarbogen nur, wenn er vor einem ist',
  'D14 Einsatzwagen an der Linie neben dem, der ihm Platz macht (B5, Lauf 7)', 'D15 Einsatzwagen bei Rot höchstens 30 km/h in den Knoten, bei Grün nicht gebremst (B5, Lauf 7)'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Verkehrsdynamik B3 (test/k3-dynamik.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
let K3, V3;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
const PN = require(path.join(ROOT, 'test/k3-pruefnetz.cjs'));

// ---------- Sollwerte (eigene Tabelle, F66) ----------
const SOLL = {
  // Straße: zwei Richtungen auf einer Kante, Linien 3 m auseinander, 300 m bis zur Kreuzung; Bus 12 m steht bei 150 m (Halt), Pkw 4,4 m kommt mit 10 m/s von 60 m
  linie: 3.0, strecke: 300, bus_l: 12, bus_d: 150, pkw_l: 4.4, start_d: 60, start_v: 10,
  // wartet der Pkw, bis der Bus 3 s steht, und ist er spätestens 25 s nach dem eigenen Halt vorbei (Nase und Heck vor dem Bus); beim Vorbeifahren höchstens 20 km/h (Wahl, § 20 StVO „vorsichtig“)
  steht_s: 3, vorbei_s: 25, v_vorbei: 20 / 3.6, v_tol: 0.3,
  // Kasten des Vorbeifahrenden: seitlich zwischen eigener Spur und Gegenspur (Zugabe 0,15 m); neben dem Bus ganz auf der Gegenspur (Zugabe 0,3 m)
  seite_tol: 0.15, neben_tol: 0.3,
  // D2: Gegenverkehr 13 m/s; „dicht“ alle 5 s (kein Platz zum Vorbeifahren: der Pkw darf nicht ausscheren), „locker“ alle 14 s (Lücken: er muss in einer vorbei)
  gegen_v: 13, dicht_s: 5, locker_s: 22, d2_s: 160, d2_start_s: 40,
  // Fassung 3 (Befunde 9, 18 des zweiten Prüfers B3): der Gegenverkehr kommt von jenseits der Kreuzung (vorher entstand er 137 m vor dem Fenster auf der Gegenspur – die Lücken waren die Zeit zwischen
  // zwei Erzeugungen) und fährt am haltenden Bus nur 20 km/h: „locker“ alle 22 s (305 m Abstand; Bedarf gerechnet: Fenster 38 m + 11,4 s × 13 m/s + 10 m + Verzug am Bus ≈ 250 m), Lauf 160 s; der Pkw kommt erst nach 40 s (dann ist der Gegenverkehr auf der ganzen Strecke)
  // D3: Schlange an Rot (drei Wagen, 7 m von Nase zu Nase), allein an der Haltelinie bei Rot, Bus 12 m vor der Kreuzung (hinter ihm kein Platz zum Einscheren vor der Kreuzung: 15 m)
  d3_s: 40, vor_kreuzung: 12, kreuzung_frei: 15, kurz_s: 2.5,
  // D4: zwei Spuren je Richtung (3 m), keine Gegenspur nötig
  d4_s: 40,
  // D5 (B3b): § 38 Abs. 1 StVO „sofort freie Bahn zu schaffen“. Vor dem Einsatzwagen fahren 4 Pkw (10 m/s, 25 m Abstand); er kommt mit 15 m/s von hinten. Wer ihn bis 40 m hinter sich hat,
  // fährt rechts ran (seitlich mindestens 1,2 m nach rechts) und bremst bis zum Halt – solange der Einsatzwagen neben ihm ist, höchstens 3 m/s; der Einsatzwagen fährt links versetzt (höchstens 1,0 m) vorbei; danach fahren alle weiter. Keine Berührung, auch nicht
  // mit Gegenverkehr. Alle vier überholt in höchstens 40 s.
  e_strecke: 900, e_vor: 4, e_v: 10, e_abstand: 25, e_v_einsatz: 15, e_hinten_m: 40, e_rechts_min: 1.2, e_neben_v: 3, e_links_max: 1.0, e_s: 40, e_weiter_s: 15,
  // Fassung 3: Einsatzwagen mindestens 0,6 m links; wer Platz gemacht hat, fährt höchstens 3,5 s nach dem Vorbeifahren (Heck 2 m vor ihm) wieder an (Gleiten 1,5 s + Anfahren)
  e_links_min: 0.6, e_los_s: 3.5,
  // D6 (B3b): Kreuzung mit Ampel – der Einsatzwagen hat Rot, der Querverkehr Grün (alle 4 s ein Wagen). Er ist höchstens 15 s nach dem Ankommen an der Linie über die Kreuzung;
  // keiner aus dem Querverkehr fährt in ihn; normale Wagen fahren nicht bei Rot
  // Fassung 2: alle 2 s ein Wagen im Querverkehr (vorher 4 s – dort fand der Einsatzwagen auch ohne Vorrang eine Lücke, Gegenprobe Z04 blieb grün)
  k_quer_s: 2, k_warte_max_s: 15, k_s: 60, k_vorrang_m: 50,
  // Fassung 3: der Einsatzwagen kommt mit 6 m/s (vorher 12): von 50 m bis zur Linie vergehen gut 8 s – genug Zeit, in der der Querverkehr ohne G14 neue Freigaben bekäme (Gegenprobe Z04)
  k_v_einsatz: 6,
  // D7 (B3c, re3-studie R10 „Fahrstil je Auto“; Wahl W24): vorsichtig / normal / forsch – Zeitlücke 1,6 / 1,3 / 1,0 s, Anfahren 1,2 / 1,4 / 1,8 m/s²;
  // Anteile je Klasse (Wahl W24): sonst 20 / 60 / 20 %, Chef 10 / 50 / 40, arm 30 / 60 / 10, groß 40 / 60 / 0. Gemessen: 1 200 Wagen je Klasse (Anteil höchstens 4,5 σ daneben),
  // Abstand hinter einem Vordermann (Wunsch 10 m/s) nach 60 s = (s0 + v·T) ÷ √(1 − (v/v0)⁴) ± 0,3 m mit seinem gemessenen Tempo v (IDM-Gleichgewicht, s0 2,2 m, v0 50 km/h), Anfahren auf 8 m/s: forsch < normal < vorsichtig
  stile: { vorsichtig: { T: 1.6, a: 1.2, geduld_s: 35 }, normal: { T: 1.3, a: 1.4, geduld_s: 25 }, forsch: { T: 1.0, a: 1.8, geduld_s: 15 } },
  // (d) Ungeduld ab 35 / 25 / 15 s (Bauzettel B3c): der Ungeduldige nimmt eine Lücke, die mindestens 4 m kürzer ist (Kern: Zuschlag 1,5 s × 0,6 statt × 1,0 ≈ 0,6 s ≈ 8 m bei 50 km/h)
  geduld_m: 4, anfahr_tol: 0.2,
  stil_anteil: { normal: [0.2, 0.6, 0.2], chef: [0.1, 0.5, 0.4], arm: [0.3, 0.6, 0.1], gross: [0.4, 0.6, 0] }, stil_n: 1200, s0: 2.2, v0: 13.89, abstand_tol: 0.3, takt: 0.1,
  // D8: einspurige Zufahrt 400 m an einer Ampel (Umlauf 60 s, grün 20 s). Abfluss: mit Anfahren und 6-m-Bogen
  // (Tempo 20 km/h) mindestens 6 in 20 s (vor B3d gemessen: 4). Zufluss alle 12 s, 240 s lang (unter der Leistung): Schlange höchstens 8, 90 s nach dem letzten Zufluss alle durch
  // D10 (h): eigene Rechnung des Zeitbedarfs (Bauzettel B3a, W22): hinten 2 m, Gleiten 1,5 s je Seite, Rest 3 s, Zuschlag 10 m
  vb_hinten: 2, vb_gleiten: 1.5, vb_rest: 3, vb_zuschlag: 10,
  st_umlauf: 60, st_gruen: 20, st_zufluss_s: 12, st_dauer_s: 240, st_frei_s: 90, st_schlange_max: 8, st_je_gruen_min: 6,
  // D9: Soll der Blase je Zeitfenster (daten/belegung-sa.json) – Ist im Mittel höchstens 2,0 Autos darunter (wie V4, Wahl W5), an 2 Stellen zu 5 Uhrzeiten je 5 min
  d9_stunden: [3, 8, 13, 17, 22], d9_min: 5, d9_unter: 2.0, d9_ueber: 2.0   // Fassung 3 (Befund 18): auch nicht überfüllt (Verbindungsplan „tags überfüllt“)
};

// ---------- Prüfnetz: eine Straße mit Gegenrichtung, Kreuzung bei 300 m, dahinter weiter ----------
function netz(o = {}) { const { gerade } = PN, L = o.L || SOLL.strecke, y = o.y ?? SOLL.linie, zwei = !!o.zwei;
  const R = [{ nach: 1, kante: 1, spuren: zwei ? [gerade([0, 0], [L, 0]), gerade([0, -y], [L, -y])] : [gerade([0, 0], [L, 0])] }, { nach: 0, kante: 1, spuren: [gerade([L, y], [0, y])] },
    { nach: 2, kante: 2, spuren: [gerade([L + 6, 0], [2 * L, 0])] }, { nach: 1, kante: 2, spuren: [gerade([2 * L, y], [L + 6, y])] }];
  const B = [{ knoten: 1, von: [0, 0], nach: [2, 0], p: gerade([L, 0], [L + 6, 0]) }, { knoten: 1, von: [3, 0], nach: [1, 0], p: gerade([L + 6, y], [L, y]) }];
  if (zwei) B.push({ knoten: 1, von: [0, 1], nach: [2, 0], p: gerade([L, -y], [L + 6, 0]) });
  return PN.netz({ knoten: [{ art: 'rand' }, { art: o.ampel ? 'kreuzung' : 'kreuzung', regel: o.ampel ? 'ampel' : 'vorfahrt' }, { art: 'rand' }], richtungen: R, boegen: B, parken: o.parken || [],
    phasen: o.ampel ? { 1: { umlauf: 200, versatz: 0, phasen: [{ gruen: [0, 1], von: 190, bis: 199 }], gelb: 3 } } : {} }); }
function welt(N, saat) { const w = new K3.Welt({ saat }); w.uhr.stelle(12); Object.assign(w.spieler, { x: -5000, y: -5000, blick: 0 });
  const V = new V3.Verkehr(N, { sichtbar: () => true, neuesZiel: a => { a.weg = []; a.ziel = null; } }); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  // der Halt: wie oepnv.js – nach dem Verkehr wird der Bus an seiner Stelle festgehalten, solange halten() wahr ist
  // H.alle: weitere festgehaltene Wagen [{ a, d, nur_v }] (nur_v: nur das Tempo, Standzeit und Warten laufen weiter – für Wagen, die selbst warten sollen)
  const H = { bus: null, d: 0, an: true, alle: [] }; w.melde_an('halt', 'folgen', { schritt() { if (H.bus && H.an && V.autos.includes(H.bus)) { H.bus.v = 0; H.bus.d = H.d; H.bus.steht = 0; H.bus.warten = 0; }
    for (const h of H.alle) if (V.autos.includes(h.a) && !h.los) { h.a.v = 0; h.a.d = h.d; if (!h.nur_v) { h.a.steht = 0; h.a.warten = 0; } } } });
  return { w, V, H }; }
// eigene Geometrie: Punkt auf einer Spur des Netzes; Kasten (Nase bei d, Heck l dahinter auf der Linie, eine Linie)
function punkt(P, d) { let s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s + l >= d || i === P.length - 1) { const t = l > 1e-9 ? Math.max(0, Math.min(1, (d - s) / l)) : 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }; } s += l; } return { x: P[0][0], y: P[0][1] }; }
function trifft(p, q) { const A = k => [[Math.cos(k.w), Math.sin(k.w)], [-Math.sin(k.w), Math.cos(k.w)]], pa = A(p), qa = A(q);
  for (const ax of [pa[0], pa[1], qa[0], qa[1]]) { const d = Math.abs((q.x - p.x) * ax[0] + (q.y - p.y) * ax[1]);
    const rp = p.hl * Math.abs(pa[0][0] * ax[0] + pa[0][1] * ax[1]) + p.hb * Math.abs(pa[1][0] * ax[0] + pa[1][1] * ax[1]), rq = q.hl * Math.abs(qa[0][0] * ax[0] + qa[0][1] * ax[1]) + q.hb * Math.abs(qa[1][0] * ax[0] + qa[1][1] * ax[1]);
    if (d > rp + rq - 0.15) return false; } return true; }
const breite = l => l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75;
// Kasten aus dem Kern (V.kasten → x, y, Winkel); die Prüfung prüft seine Lage gegen die eigenen Linien (seitlich_ok) und rechnet die Berührungen selbst
const kk = (V, a) => { const k = V.kasten(a); return { x: k.x, y: k.y, w: Math.atan2(k.ax[1], k.ax[0]), hl: a.l / 2, hb: breite(a.l) / 2 }; };
// Lage der Mitte eines Wagens der Richtung 0 quer zur Straße: 0 = eigene Spur (y = 0), SOLL.linie = Gegenspur (y = 3); das Netz läuft in x, darum ist y der Querversatz
const quer = k => k.y;
const stoesse = (V, wagen) => { let n = 0; const da = wagen.filter(a => V.autos.includes(a)); for (let i = 0; i < da.length; i++) for (let j = i + 1; j < da.length; j++) if (trifft(kk(V, da[i]), kk(V, da[j]))) n++; return n; };

// ================= D1 Vorbeifahren am stehenden Bus über die Gegenspur =================
if (will('D1')) {
  const f = [], N = netz(), { w, V, H } = welt(N, 1);
  const bus = V.neu('S0_0', SOLL.bus_d, { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: [0] }); H.bus = bus; H.d = SOLL.bus_d;
  for (let i = 0; i < SOLL.steht_s * 30 + 30; i++) w.schritt();
  const A = V.neu('S0_0', SOLL.start_d, { v: SOLL.start_v, klasse: 'normal', weg: [0] }); let halt = null, vorbei = null, stoss = 0, vmax_neben = 0, seite = 0, neben = Infinity, schief = 0, ausgeschert = null;
  for (let s = 0; s < 60 * 30; s++) { w.schritt(); const t = s / 30; if (!V.autos.includes(A)) break;
    if (halt === null && A.v < 0.3 && A.seg === 'S0_0' && A.d < bus.d - bus.l) halt = t;
    const k = kk(V, A), q = quer(k); stoss += stoesse(V, [A, bus]);
    if (q < -SOLL.seite_tol || q > SOLL.linie + SOLL.seite_tol) schief++; if (q > 1 && ausgeschert === null) ausgeschert = t;
    // neben dem Bus: Nase oder Heck zwischen Heck und Nase des Busses
    if (A.seg === 'S0_0' && A.d > bus.d - bus.l && A.d - A.l < bus.d) { neben = Math.min(neben, q); vmax_neben = Math.max(vmax_neben, A.v); }
    if (vorbei === null && A.seg === 'S0_0' && A.d - A.l > bus.d + 0.5 && Math.abs(q) < SOLL.seite_tol) vorbei = t; }
  if (halt === null && ausgeschert === null) f.push('Fall leer: der Pkw hielt nie hinter dem Bus und scherte nie aus');
  if (vorbei === null) f.push('der Pkw fuhr in 60 s nicht am stehenden Bus vorbei (Halt ' + (halt === null ? '–' : halt.toFixed(1)) + ' s)');
  else if (halt !== null && vorbei - halt > SOLL.vorbei_s) f.push('vorbei erst ' + (vorbei - halt).toFixed(1) + ' s nach dem Halt (Soll höchstens ' + SOLL.vorbei_s + ' s)');
  if (stoss) f.push(stoss + ' Schritte mit Berührung Pkw–Bus'); if (schief) f.push(schief + ' Schritte, in denen der Pkw neben beiden Spuren lag');
  if (neben < Infinity && neben < SOLL.linie - SOLL.neben_tol) f.push('neben dem Bus nur ' + neben.toFixed(2) + ' m seitlich (Soll ganz auf der Gegenspur, ' + SOLL.linie + ' m)');
  if (vmax_neben > SOLL.v_vorbei + SOLL.v_tol) f.push('neben dem Bus ' + (vmax_neben * 3.6).toFixed(0) + ' km/h (Soll höchstens ' + (SOLL.v_vorbei * 3.6).toFixed(0) + ')');
  if (V.z.auffahren) f.push(V.z.auffahren + ' Mal „Auffahren“ gezählt (Befund 4 des zweiten Prüfers B3: der Bus sah den Vorbeifahrenden als Vordermann)');
  pruef(P_('D1'), !f.length, f.length || halt === null ? f.concat(f.length ? [] : ['Fall leer: kein Halt']) : ['hielt bei ' + halt.toFixed(1) + ' s, vorbei bei ' + vorbei.toFixed(1) + ' s, neben dem Bus ' + neben.toFixed(2) + ' m seitlich und höchstens ' + (vmax_neben * 3.6).toFixed(0) + ' km/h, keine Berührung']);
}

// ================= D2 Gegenverkehr =================
if (will('D2')) {
  const f = [], t = [];
  for (const [art, abstand] of [['dicht', SOLL.dicht_s], ['locker', SOLL.locker_s]]) {
    const N = netz(), { w, V, H } = welt(N, 2), gegen = []; const bus = V.neu('S0_0', SOLL.bus_d, { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: [0] }); H.bus = bus; H.d = SOLL.bus_d;
    let A = null, vorbei = null, ausgeschert = null, stoss = 0, hart0 = 0;
    for (let s = 0; s < SOLL.d2_s * 30; s++) { const tt = s / 30;
      if (s % Math.round(abstand * 30) === 0) { const g = V.neu('S3_0', 1, { v: SOLL.gegen_v, klasse: 'normal', weg: [1] }); if (g) { g.wunsch = 1; gegen.push(g); } }   // Fassung 3: über die Kreuzung (Befund 18)
      if (s === 30 * SOLL.d2_start_s) { A = V.neu('S0_0', SOLL.start_d, { v: SOLL.start_v, klasse: 'normal', weg: [0] }); hart0 = V.z.harte_bremsung; }
      w.schritt(); for (const g of [...gegen]) if (V.autos.includes(g) && g.seg === 'S1_0' && g.d > SOLL.strecke - 20) V.entferne(g);
      if (!A || !V.autos.includes(A)) continue; const q = quer(kk(V, A)); if (q > 1 && ausgeschert === null) ausgeschert = tt;
      if (vorbei === null && A.d - A.l > bus.d + 0.5 && Math.abs(q) < SOLL.seite_tol) vorbei = tt; stoss += stoesse(V, [A, bus].concat(gegen)); }
    const hart = V.z.harte_bremsung - hart0;
    if (!A) f.push('Fall leer: ' + art); if (!gegen.some(g => g.seg === 'S1_0' || !V.autos.includes(g))) f.push('Fall leer: ' + art + ' – kein Gegenverkehr kam über die Kreuzung');
    if (stoss) f.push(art + ': ' + stoss + ' Schritte mit Berührung (Gegenverkehr oder Bus)'); if (hart) f.push(art + ': ' + hart + ' harte Bremsungen');
    if (art === 'dicht' && ausgeschert !== null) f.push('dicht: der Pkw scherte bei ' + ausgeschert.toFixed(1) + ' s aus, obwohl alle ' + abstand + ' s ein Wagen entgegenkommt');
    if (art === 'locker' && vorbei === null) f.push('locker: der Pkw fuhr in ' + SOLL.d2_s + ' s nicht vorbei');
    // wer vorbei ist, fährt weiter wie sonst: er kommt bis zur Kreuzung durch (vorher – Fehler beim Bau gefunden – hielt er den Überholten weiter für seinen Vordermann und kroch)
    if (art === 'locker' && A && V.autos.includes(A) && A.seg === 'S0_0') f.push('locker: der Pkw ist nach ' + SOLL.d2_s + ' s noch vor der Kreuzung (bei ' + A.d.toFixed(0) + ' m)');
    t.push(art + ' (alle ' + abstand + ' s): ausgeschert ' + (ausgeschert === null ? 'nie' : ausgeschert.toFixed(1) + ' s') + ', vorbei ' + (vorbei === null ? 'nie' : vorbei.toFixed(1) + ' s') + ', Berührungen ' + stoss + ', harte Bremsungen ' + hart); }
  // (c) während des Vorbeifahrens taucht 70 m vor ihm ein Wagen auf der Gegenspur auf (z. B. aus einer Ausfahrt): er bremst vor dem Vorbeifahrenden, keine Berührung
  { const N = netz(), { w, V, H } = welt(N, 21); const bus = V.neu('S0_0', SOLL.bus_d, { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: [0] }); H.bus = bus; H.d = SOLL.bus_d;
    for (let i = 0; i < SOLL.steht_s * 30 + 30; i++) w.schritt(); const A = V.neu('S0_0', SOLL.start_d, { v: SOLL.start_v, klasse: 'normal', weg: [0] }); let G = null, stoss = 0, hart0 = V.z.harte_bremsung;
    for (let s = 0; s < 60 * 30; s++) { w.schritt(); if (!G && A.vorbei && A.vorbei.k >= 1) { G = V.neu('S1_0', SOLL.strecke - A.d - 70, { v: 10, klasse: 'normal', weg: [] }); if (G) G.wunsch = 1; }
      stoss += stoesse(V, [A, bus].concat(G ? [G] : [])); }
    if (!G) f.push('Fall leer: (c) der Pkw kam nie ganz auf die Gegenspur'); if (stoss) f.push('(c) Gegenverkehr taucht auf: ' + stoss + ' Schritte mit Berührung'); if (V.z.harte_bremsung - hart0) f.push('(c) ' + (V.z.harte_bremsung - hart0) + ' harte Bremsungen');
    t.push('(c) Gegenverkehr taucht während des Vorbeifahrens auf: Berührungen ' + stoss); }
  pruef(P_('D2'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D3 kein Vorbeifahren in der Schlange, an der Haltelinie, vor der Kreuzung =================
if (will('D3')) {
  const f = [], t = [];
  const szene = (art) => { const N = netz({ ampel: art !== 'kreuzung' }), { w, V, H } = welt(N, 3), L = SOLL.strecke, wagen = [];
    if (art === 'schlange') for (let k = 0; k < 3; k++) wagen.push(V.neu('S0_0', L - 0.6 - k * 7, { v: 0, klasse: 'normal', weg: [0] }));
    if (art === 'linie') wagen.push(V.neu('S0_0', L - 0.6, { v: 0, klasse: 'normal', weg: [0] }));
    if (art === 'kreuzung') { const b = V.neu('S0_0', L - SOLL.vor_kreuzung, { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: [0] }); H.bus = b; H.d = L - SOLL.vor_kreuzung; wagen.push(b); }
    // Fassung 2 (Gegenproben V04, V05, V07 blieben grün – in jeder Szene sperrten mehrere Regeln zugleich): je Regel eine Szene, in der nur sie greift
    // halt23: ein Wagen steht 23 m vor der Kreuzung (Haltelinie näher als 25 m, Platz bis zur Kreuzung reicht)
    // kurz: der Vordermann steht nur 2,5 s (unter 3 s)
    // Fassung 3: der Kopf der Schlange steht 20 m vor der Linie (dort darf keiner an ihm vorbei), sieben stehen dahinter bis 69 m vor die Linie – das Ende der Schlange
    //   steht also weit genug vor der Linie und vor der Kreuzung; nur „vor ihm ist 20 m frei“ verbietet das Vorbeifahren (vorher: Panne mit Wagen dahinter – dort ist Vorbeifahren richtig)
    if (art === 'schlange_mitte') { const b = V.neu('S0_0', L - 20, { v: 0, klasse: 'normal', weg: [0] }); H.bus = b; H.d = L - 20; wagen.push(b); for (let k = 1; k <= 7; k++) wagen.push(V.neu('S0_0', L - 20 - 7 * k, { v: 0, klasse: 'normal', weg: [0] })); }
    // halt24 (Fassung 3, vorher 23 m: die Gegenprobe „Linie 23,1 m“ blieb grün): 24,5 m vor der Linie
    if (art === 'halt24') { const b = V.neu('S0_0', L - 24.5, { v: 0, klasse: 'normal', weg: [0] }); H.bus = b; H.d = L - 24.5; wagen.push(b); }
    // Fassung 3 (Befunde 5, 14): lkw – ein Lkw ohne Kern (12 m) hinter einer Panne 27 m vor der Linie: die Linie (25 m) erlaubt es, aber fertig wäre er erst 12 m vor der Kreuzung;
    //   schlange10 – der Kopf steht 20 m vor der Linie, der zweite 10 m hinter ihm (auch das ist eine Schlange: vor ihm weniger als 20 m frei); luecke – der Pkw wartet 20 m hinter der Panne
    if (art === 'lkw') { const b = V.neu('S0_0', L - 27, { v: 0, klasse: 'normal', weg: [0] }); H.bus = b; H.d = L - 27; wagen.push(b); }
    if (art === 'schlange10') { const b = V.neu('S0_0', L - 20, { v: 0, klasse: 'normal', weg: [0] }); H.bus = b; H.d = L - 20; wagen.push(b); const c = V.neu('S0_0', L - 34.4, { v: 0, klasse: 'normal', weg: [0] }); H.alle.push({ a: c, d: c.d, nur_v: true }); wagen.push(c); }
    if (art === 'luecke') { const b = V.neu('S0_0', 150, { v: 0, klasse: 'normal', weg: [0] }); H.bus = b; H.d = 150; wagen.push(b); }
    // kurz (Fassung 3): der Vordermann steht von Anfang an, der Pkw steht dicht dahinter (wartet also gleich); nach 2,5 s fährt der Vordermann weiter – vorher 20 m dahinter fahrend:
    //   der Pkw stand zu kurz, um über VB.warten_s zu kommen (Gegenprobe V07 blieb grün)
    const kurz = art === 'kurz'; let xk = null;
    if (kurz) { xk = V.neu('S0_0', 200, { v: 0, klasse: 'normal', weg: [0] }); H.bus = xk; H.d = 200; wagen.push(xk); }
    else for (let i = 0; i < SOLL.steht_s * 30 + 30; i++) w.schritt();
    const A = art === 'lkw' ? V.neu('S0_0', 60, { v: 8, klasse: 'gross', laenge: 12, weg: [0] }) : art === 'luecke' ? V.neu('S0_0', 150 - 4.4 - 20, { v: 0, klasse: 'normal', weg: [0] })
      : V.neu('S0_0', kurz ? 200 - 4.4 - 2.6 : (['schlange_mitte', 'halt24', 'schlange10'].includes(art) ? 60 : L - 80), { v: kurz ? 0 : 8, klasse: 'normal', weg: [0] }); let aus = null, stoss = 0, halt = false;
    if (art === 'luecke') H.alle.push({ a: A, d: A.d, nur_v: true });
    // Fassung 3: ausscheren darf in diesen Szenen keiner – auch nicht die Wagen der Schlange (Gegenprobe V04: dort scherte der zweite der Schlange aus, und der Pkw wartete hinter ihm)
    for (let s = 0; s < SOLL.d3_s * 30; s++) {
      if (kurz && s === Math.round(SOLL.kurz_s * 30)) H.an = false;
      w.schritt(); if (!V.autos.includes(A)) break; if (A.v < 0.3) halt = true;
      for (const x of [A].concat(wagen)) if (V.autos.includes(x) && x.seg === 'S0_0' && quer(kk(V, x)) > 1 && aus === null) aus = s / 30; stoss += stoesse(V, [A].concat(wagen)); }
    if (!halt) f.push('Fall leer: ' + art + ' (der Pkw hielt nie)'); if (aus !== null) f.push(art + ': ein Wagen scherte bei ' + aus.toFixed(1) + ' s aus'); if (stoss) f.push(art + ': ' + stoss + ' Berührungen');
    t.push(art + ': ausgeschert ' + (aus === null ? 'nie' : aus.toFixed(1) + ' s')); };
  for (const art of ['schlange', 'linie', 'kreuzung', 'schlange_mitte', 'halt24', 'kurz', 'lkw', 'schlange10', 'luecke']) szene(art);
  pruef(P_('D3'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D4 Vorbeifahren über die Nachbarspur derselben Richtung =================
if (will('D4')) {
  const f = [], N = netz({ zwei: true }), { w, V, H } = welt(N, 4);
  const bus = V.neu('S0_0', SOLL.bus_d, { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: [0] }); H.bus = bus; H.d = SOLL.bus_d;
  for (let i = 0; i < SOLL.steht_s * 30 + 30; i++) w.schritt();
  const A = V.neu('S0_0', SOLL.start_d, { v: SOLL.start_v, klasse: 'normal', weg: [0] }); let vorbei = null, gegen = 0, stoss = 0, spur1 = false;
  for (let s = 0; s < SOLL.d4_s * 30; s++) { w.schritt(); if (!V.autos.includes(A)) break; const q = quer(kk(V, A)); if (q > 1) gegen++; if (A.seg === 'S0_1') spur1 = true;
    if (vorbei === null && A.d - A.l > bus.d + 0.5) vorbei = s / 30; stoss += stoesse(V, [A, bus]); }
  if (!spur1) f.push('der Pkw wechselte nicht auf die Nachbarspur'); if (vorbei === null) f.push('der Pkw fuhr in ' + SOLL.d4_s + ' s nicht vorbei'); if (gegen) f.push(gegen + ' Schritte auf der Gegenseite, obwohl eine Nachbarspur frei ist'); if (stoss) f.push(stoss + ' Berührungen');
  pruef(P_('D4'), !f.length, f.length ? f : ['über die Nachbarspur vorbei bei ' + vorbei.toFixed(1) + ' s, keine Berührung']);
}

// ================= D5 Einsatzwagen auf der Strecke =================
if (will('D5')) {
  // eigene, längere Straße (900 m): der Einsatzwagen holt alle vier vor der Kreuzung ein
  const f = [], N = netz({ L: SOLL.e_strecke }), { w, V } = welt(N, 5), vorne = [];
  for (let k = 0; k < SOLL.e_vor; k++) { const a = V.neu('S0_0', 120 + k * SOLL.e_abstand, { v: SOLL.e_v, klasse: 'normal', weg: [0] }); a.wunsch = SOLL.e_v / 13.89; vorne.push(a); }
  const gg = V.neu('S1_0', 30, { v: 12, klasse: 'normal', weg: [] });   // Gegenverkehr
  const E = V.neu('S0_0', 30, { v: SOLL.e_v_einsatz, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 1.3;
  let alle = null, stoss = 0, links = 0; const rechts = new Map(), hielt = new Map(), ueberholt = new Set(), vorbeiT = new Map(), losT = new Map();
  for (let s = 0; s < 80 * 30; s++) { w.schritt(); const t = s / 30; stoss += stoesse(V, [E, gg].concat(vorne));
    if (!V.autos.includes(E)) break; const qe = quer(kk(V, E)); links = Math.max(links, qe);
    for (const a of vorne) { if (!V.autos.includes(a)) continue; const q = quer(kk(V, a)), hinter = a.seg === E.seg && a.d > E.d && a.d - E.d < SOLL.e_hinten_m + a.l;
      if (hinter) rechts.set(a, Math.min(rechts.get(a) ?? 0, q));
      // neben dem Einsatzwagen (Nase oder Heck auf seiner Höhe): schnellstes Tempo
      if (a.seg === E.seg && a.d > E.d - E.l && a.d - a.l < E.d) hielt.set(a, Math.max(hielt.get(a) ?? 0, a.v));
      if (E.seg !== 'S0_0' || E.d - E.l > a.d) ueberholt.add(a);
      // Fassung 3 (Befund 15): wann der Einsatzwagen mit dem Heck 2 m vor ihm ist und wann er wieder fährt (über 1 m/s)
      if (!vorbeiT.has(a) && a.seg === E.seg && E.d - E.l > a.d + 2) vorbeiT.set(a, t); if (vorbeiT.has(a) && !losT.has(a) && a.v > 1) losT.set(a, t); }
    if (alle === null && ueberholt.size === vorne.length) alle = t; }
  if (alle === null) f.push('der Einsatzwagen hat in 80 s nur ' + ueberholt.size + ' von ' + vorne.length + ' Wagen überholt'); else if (alle > SOLL.e_s) f.push('alle überholt erst nach ' + alle.toFixed(1) + ' s');
  for (const a of vorne) { const r = rechts.get(a); if (r === undefined) f.push('Fall leer: Wagen ' + a.nr + ' hatte den Einsatzwagen nie hinter sich'); else if (r > -SOLL.e_rechts_min) f.push('Wagen ' + a.nr + ' fuhr nur ' + (-r).toFixed(2) + ' m nach rechts'); if (!hielt.has(a)) f.push('Fall leer: Wagen ' + a.nr + ' war nie neben dem Einsatzwagen'); else if (hielt.get(a) > SOLL.e_neben_v) f.push('Wagen ' + a.nr + ' neben dem Einsatzwagen ' + hielt.get(a).toFixed(1) + ' m/s (Soll höchstens ' + SOLL.e_neben_v + ')'); }
  if (links < SOLL.e_links_min) f.push('Einsatzwagen nur ' + links.toFixed(2) + ' m nach links (Soll mindestens ' + SOLL.e_links_min + ')'); if (V.z.auffahren) f.push(V.z.auffahren + ' Mal „Auffahren“ gezählt');
  for (const a of vorne) if (vorbeiT.has(a) && (!losT.has(a) || losT.get(a) - vorbeiT.get(a) > SOLL.e_los_s)) f.push('Wagen ' + a.nr + ' fuhr ' + (losT.has(a) ? (losT.get(a) - vorbeiT.get(a)).toFixed(1) + ' s' : 'nie') + ' nach dem Vorbeifahren wieder an (Soll höchstens ' + SOLL.e_los_s + ' s)');
  if (links > SOLL.e_links_max + 0.05) f.push('Einsatzwagen ' + links.toFixed(2) + ' m nach links versetzt (Soll höchstens ' + SOLL.e_links_max + ')'); if (stoss) f.push(stoss + ' Schritte mit Berührung');
  // danach fahren alle weiter: zurück in der Spur und wieder in Fahrt
  for (let s = 0; s < SOLL.e_weiter_s * 30; s++) w.schritt(); const steh = vorne.filter(a => V.autos.includes(a) && (a.v < 1 || Math.abs(quer(kk(V, a))) > 0.1)); if (steh.length) f.push(steh.length + ' Wagen ' + SOLL.e_weiter_s + ' s danach noch am Rand oder stehend');
  pruef(P_('D5'), !f.length, f.length ? f : ['alle ' + vorne.length + ' Wagen fuhren rechts ran (neben ihm höchstens ' + Math.max(...hielt.values()).toFixed(1) + ' m/s), überholt nach ' + alle.toFixed(1) + ' s, Einsatzwagen höchstens ' + links.toFixed(2) + ' m links, keine Berührung']);
}

// ================= D6 Einsatzwagen an der Kreuzung =================
if (will('D6')) {
  const f = [], { gerade } = PN;
  // Kreuzung bei x = 200: Straße West–Ost (Richtung 0 → Bogen 0 → Richtung 1), Querstraße Süd–Nord bei x = 206 (Richtung 2 → Bogen 1 → Richtung 3); Ampel: West–Ost rot, Süd–Nord grün
  const N = PN.netz({ knoten: [{ art: 'rand' }, { art: 'kreuzung', regel: 'ampel' }],
    richtungen: [{ nach: 1, spuren: [gerade([0, 0], [200, 0])] }, { nach: 0, spuren: [gerade([212, 0], [400, 0])] }, { nach: 1, spuren: [gerade([206, -200], [206, -6])] }, { nach: 0, spuren: [gerade([206, 6], [206, 200])] }],
    boegen: [{ knoten: 1, von: [0, 0], nach: [1, 0], p: gerade([200, 0], [212, 0]), feinde: [[1, 6, 6]] }, { knoten: 1, von: [2, 0], nach: [3, 0], p: gerade([206, -6], [206, 6]), feinde: [[0, 6, 6]] }],
    phasen: { 1: { umlauf: 300, versatz: 0, phasen: [{ gruen: [1], von: 0, bis: 290 }, { gruen: [0], von: 292, bis: 299 }], gelb: 3 } } });
  const { w, V } = welt(N, 6), quer_ = []; let E = null, an = null, ueber = null, stoss = 0, rot0 = 0, neu_frei = 0, frei_vorher = 0; const fr = new Map();
  for (let s = 0; s < SOLL.k_s * 30; s++) { const t = s / 30;
    if (s % Math.round(SOLL.k_quer_s * 30) === 0) { const q = V.neu('S2_0', 1, { v: 10, klasse: 'normal', weg: [1] }); if (q) quer_.push(q); }
    if (s === 5 * 30) { E = V.neu('S0_0', 120, { v: SOLL.k_v_einsatz, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = SOLL.k_v_einsatz / SOLL.v0; rot0 = V.z.rot_gefahren; }
    // ein normaler Wagen steht hinter der roten Ampel auf der Querstraße? nein – West–Ost: ein normaler Wagen wartet an Rot neben … (Richtung 0 hat eine Spur: er steht vor dem Einsatzwagen)
    w.schritt(); for (const q of [...quer_]) if (V.autos.includes(q) && q.seg === 'S3_0' && q.d > 30) V.entferne(q);
    // Fassung 2 (Gegenprobe Z04 blieb grün): neue Freigaben im Querverkehr, solange der Einsatzwagen bis 50 m vor der Linie ist oder selbst Freigabe hat (Bauzettel B3b) – Soll 0
    for (const q of quer_) { const vorher = fr.get(q) ?? null; if (V.autos.includes(q) && q.frei !== null && vorher === null) { if (E && V.autos.includes(E) && E.seg === 'S0_0' && (200 - E.d < SOLL.k_vorrang_m || E.frei !== null)) neu_frei++; else frei_vorher++; } fr.set(q, V.autos.includes(q) ? q.frei : null); }
    if (!E) continue; stoss += stoesse(V, [E].concat(quer_)); if (an === null && V.autos.includes(E) && E.seg === 'S0_0' && E.d > 200 - 12) an = t; if (ueber === null && (!V.autos.includes(E) || E.seg === 'S1_0')) ueber = t; }
  if (an === null) f.push('Fall leer: der Einsatzwagen kam nicht an die Linie');
  if (ueber === null) f.push('der Einsatzwagen kam in ' + SOLL.k_s + ' s nicht über die Kreuzung'); else if (an !== null && ueber - an > SOLL.k_warte_max_s) f.push('über die Kreuzung erst ' + (ueber - an).toFixed(1) + ' s nach dem Ankommen');
  if (stoss) f.push(stoss + ' Schritte mit Berührung (Querverkehr)');
  if (quer_.length < 10) f.push('Fall leer: nur ' + quer_.length + ' Wagen im Querverkehr');
  if ((V.z.rot_gefahren || 0) - rot0 > 0) f.push((V.z.rot_gefahren - rot0) + ' Mal „bei Rot gefahren“ gezählt – der Einsatzwagen gehört in einen eigenen Zähler (einsatz_rot), normale Wagen fahren nie bei Rot');
  if (!V.z.einsatz_rot) f.push('der Kern zählt die Fahrt des Einsatzwagens bei Rot nicht (einsatz_rot)');
  if (neu_frei) f.push(neu_frei + ' neue Freigaben im Querverkehr, während der Einsatzwagen kam (bis ' + SOLL.k_vorrang_m + ' m vor der Linie)'); if (frei_vorher < 3) f.push('Fall leer: nur ' + frei_vorher + ' Freigaben im Querverkehr ohne Einsatzwagen');
  pruef(P_('D6'), !f.length, f.length ? f : ['an der Linie ' + an.toFixed(1) + ' s, über die Kreuzung ' + ueber.toFixed(1) + ' s, Querverkehr ' + quer_.length + ' Wagen (Freigaben ohne Einsatzwagen ' + frei_vorher + ', während er kam 0), keine Berührung, einsatz_rot ' + V.z.einsatz_rot]);
}

// ================= D14 Einsatzwagen an der Linie neben dem, der ihm Platz macht =================
// AUSBAU-B (B5, Lauf 7, 29.11.): gefunden mit der Prüfung Polizeiwagen P11 – ein Wagen wartet an Rot vor der Linie, der Einsatzwagen kommt von hinten, der Wagen fährt rechts ran,
// der Einsatzwagen fährt links an ihm vorbei bis an die Linie; dort sperrte ihn der Freiraum des Knotens (G12) an dem Wagen, der ihm Platz machte – beide standen für immer.
if (will('D14')) {
  const f = [], { gerade } = PN;
  const N = PN.netz({ knoten: [{ art: 'rand' }, { art: 'kreuzung', regel: 'ampel' }],
    richtungen: [{ nach: 1, spuren: [gerade([0, 0], [200, 0])] }, { nach: 0, spuren: [gerade([212, 0], [400, 0])] }, { nach: 1, spuren: [gerade([206, -200], [206, -6])] }, { nach: 0, spuren: [gerade([206, 6], [206, 200])] }],
    boegen: [{ knoten: 1, von: [0, 0], nach: [1, 0], p: gerade([200, 0], [212, 0]), feinde: [[1, 6, 6]] }, { knoten: 1, von: [2, 0], nach: [3, 0], p: gerade([206, -6], [206, 6]), feinde: [[0, 6, 6]] }],
    phasen: { 1: { umlauf: 300, versatz: 0, phasen: [{ gruen: [1], von: 0, bis: 290 }, { gruen: [0], von: 292, bis: 299 }], gelb: 3 } } });
  const { w, V } = welt(N, 14); const C = V.neu('S0_0', 150, { v: 0, klasse: 'normal', weg: [0] }); let E = null, an = null, ueber = null, stoss = 0, platz = false, neben = false;
  for (let s = 0; s < SOLL.k_s * 30; s++) { const t = s / 30;
    if (s === 8 * 30) { E = V.neu('S0_0', 60, { v: 10, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 1.2; }
    w.schritt(); if (!E) continue;
    stoss += stoesse(V, [E, C]); if (C.platz && C.platz.wegen === E) platz = true;
    if (V.autos.includes(E) && E.seg === 'S0_0' && E.d - E.l < C.d && E.d > C.d - C.l) neben = true;
    if (an === null && V.autos.includes(E) && E.seg === 'S0_0' && E.d > 200 - 12) an = t; if (ueber === null && (!V.autos.includes(E) || E.seg === 'S1_0')) ueber = t; }
  if (C.d < 190) f.push('Fall leer: der Wagen stand nicht an der Linie (' + C.d.toFixed(1) + ' m)'); if (!platz) f.push('Fall leer: der Wagen machte keinen Platz'); if (!neben) f.push('Fall leer: der Einsatzwagen kam nicht neben ihn');
  if (an === null) f.push('Fall leer: der Einsatzwagen kam nicht an die Linie');
  if (ueber === null) f.push('der Einsatzwagen kam in ' + SOLL.k_s + ' s nicht über die Kreuzung (Grund ' + V.grund + ')'); else if (an !== null && ueber - an > SOLL.k_warte_max_s) f.push('über die Kreuzung erst ' + (ueber - an).toFixed(1) + ' s nach dem Ankommen');
  if (stoss) f.push(stoss + ' Schritte mit Berührung');
  pruef(P_('D14'), !f.length, f.length ? f : ['Wagen an der Linie macht Platz, Einsatzwagen neben ihm an der Linie ' + an.toFixed(1) + ' s, über die Kreuzung ' + ueber.toFixed(1) + ' s, keine Berührung']);
}

// ================= D15 Einsatzwagen bei Rot langsam in den Knoten =================
// AUSBAU-B (B5, Lauf 7, Befund 1.2 des zweiten Prüfers B5): StVO § 35 Abs. 8 – Sonderrechte nur mit gebührender Rücksicht; Sollwert eigene Tabelle (30 km/h, Wahl W38)
if (will('D15')) {
  const f = [], t15 = [], { gerade } = PN, ROT_V = 30 / 3.6;
  for (const [name, gruenWO] of [['Rot', false], ['Grün', true]]) {
    const N = PN.netz({ knoten: [{ art: 'rand' }, { art: 'kreuzung', regel: 'ampel' }],
      richtungen: [{ nach: 1, spuren: [gerade([0, 0], [400, 0])] }, { nach: 0, spuren: [gerade([412, 0], [700, 0])] }, { nach: 1, spuren: [gerade([406, -200], [406, -6])] }, { nach: 0, spuren: [gerade([406, 6], [406, 200])] }],
      boegen: [{ knoten: 1, von: [0, 0], nach: [1, 0], p: gerade([400, 0], [412, 0]), feinde: [[1, 6, 6]] }, { knoten: 1, von: [2, 0], nach: [3, 0], p: gerade([406, -6], [406, 6]), feinde: [[0, 6, 6]] }],
      phasen: { 1: { umlauf: 300, versatz: 0, phasen: gruenWO ? [{ gruen: [0], von: 0, bis: 290 }, { gruen: [1], von: 292, bis: 299 }] : [{ gruen: [1], von: 0, bis: 290 }, { gruen: [0], von: 292, bis: 299 }], gelb: 3 } } });
    const { w, V } = welt(N, 15); const E = V.neu('S0_0', 100, { v: 15, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 1.2; let rein = null, vmax = 0;
    for (let s = 0; s < 40 * 30 && rein === null; s++) { const vor = E.seg; w.schritt(); if (!V.autos.includes(E)) break; if (E.seg === 'S0_0') vmax = Math.max(vmax, E.v); if (vor === 'S0_0' && E.seg === 'B0') rein = E.v; }
    if (rein === null) f.push(name + ': Fall leer – der Einsatzwagen kam nicht in den Knoten');
    else if (!gruenWO && rein > ROT_V + 0.3) f.push('bei Rot mit ' + (rein * 3.6).toFixed(0) + ' km/h in den Knoten (Soll ≤ 30)');
    else if (gruenWO && rein < ROT_V + 2) f.push('bei Grün auf ' + (rein * 3.6).toFixed(0) + ' km/h gebremst (Soll: nicht auf 30 km/h – nur bei Rot)');
    if (vmax < 12) f.push(name + ': Fall leer – vorher nicht schnell (' + (vmax * 3.6).toFixed(0) + ' km/h)');
    if (rein !== null) t15.push(name + ': mit ' + (rein * 3.6).toFixed(0) + ' km/h in den Knoten (vorher bis ' + (vmax * 3.6).toFixed(0) + ' km/h)');
  }
  pruef(P_('D15'), !f.length, f.length ? f : t15);
}

// ================= D7 Fahrstile =================
if (will('D7')) {
  const f = [], t = [], N = netz({ L: 2000 }), { w, V } = welt(N, 7), ST = Object.keys(SOLL.stile);
  // (a) Anteile je Klasse: Wagen nur anlegen und den Stil lesen (ohne Fahrt)
  for (const [kl, soll] of Object.entries(SOLL.stil_anteil)) { const n = { vorsichtig: 0, normal: 0, forsch: 0 }; let ohne = 0;
    for (let i = 0; i < SOLL.stil_n; i++) { const a = V.neu('S0_0', 10, { v: 0, klasse: kl, weg: [] }); if (a.fahrstil in n) n[a.fahrstil]++; else ohne++; V.entferne(a); }
    if (ohne) f.push(kl + ': ' + ohne + ' Wagen ohne Fahrstil'); ST.forEach((st, i) => { const p = soll[i], ist = n[st] / SOLL.stil_n, sg = Math.sqrt(p * (1 - p) / SOLL.stil_n); if (Math.abs(ist - p) > 4.5 * sg + 0.005) f.push(kl + ' ' + st + ': ' + (100 * ist).toFixed(1) + ' % statt ' + (100 * p) + ' %'); });
    t.push(kl + ' ' + ST.map(st => (100 * n[st] / SOLL.stil_n).toFixed(0)).join('/') + ' %'); }
  // Wagen der Kerne (Bus, Bahn, Taxi, Lieferwagen: typ gesetzt) fahren „normal“ – ihre Kerne sind auf das bisherige Fahren abgestimmt
  { let anders = 0; for (let i = 0; i < 300; i++) { const a = V.neu('S0_0', 10, { v: 0, klasse: 'gross', laenge: 12, typ: 'bus', weg: [] }); if (a.fahrstil !== 'normal') anders++; V.entferne(a); } if (anders) f.push(anders + ' von 300 Kern-Wagen nicht „normal“'); }
  // (b) Abstand hinter einem Vordermann mit 10 m/s; (c) Anfahren aus dem Stand auf 8 m/s
  const anf = {};
  for (const st of ST) { for (const a of [...V.autos]) V.entferne(a);
    const L = V.neu('S0_0', 60, { v: 10, klasse: 'normal', weg: [] }); L.wunsch = 10 / SOLL.v0; const F = V.neu('S0_0', 20, { v: 10, klasse: 'normal', weg: [], fahrstil: st }); F.wunsch = 1;
    for (let s = 0; s < 60 * 30; s++) w.schritt(); const gap = L.d - L.l - F.d, P = SOLL.stile[st], vL = L.v, soll = (SOLL.s0 + vL * P.T) / Math.sqrt(1 - Math.pow(vL / SOLL.v0, 4)) - vL * SOLL.takt;   // gemessenes Tempo des Vordermanns; minus einen Takt Fahrt (der Verkehr rechnet in Schritten von 0,1 s, gemessen 28.11.: genau 1,0 m bei 10 m/s in allen drei Stilen)
    if (F.fahrstil !== st) f.push('Fahrstil ' + st + ' nicht gesetzt (' + F.fahrstil + ')'); if (Math.abs(gap - soll) > SOLL.abstand_tol) f.push(st + ': Abstand ' + gap.toFixed(2) + ' m statt ' + soll.toFixed(2) + ' m');
    for (const a of [...V.autos]) V.entferne(a); const G = V.neu('S1_0', 5, { v: 0, klasse: 'normal', weg: [], fahrstil: st }); G.wunsch = 1; let tt = null; for (let s = 0; s < 30 * 30 && tt === null; s++) { w.schritt(); if (G.v >= 8) tt = s / 30; } anf[st] = tt;
    t.push(st + ': Abstand ' + gap.toFixed(2) + ' m (Soll ' + soll.toFixed(2) + '), auf 8 m/s in ' + (tt === null ? '–' : tt.toFixed(1) + ' s')); }
  if (!(anf.forsch < anf.normal && anf.normal < anf.vorsichtig)) f.push('Anfahren nicht forsch < normal < vorsichtig: ' + JSON.stringify(anf));
  // Fassung 3 (Befund 16): Anfahren gegen die eigene Rechnung (freie Straße: dv/dt = a · (1 − (v/v0)⁴), Schritte 0,1 s)
  for (const st of ST) { let v = 0, tt = 0; while (v < 8 && tt < 30) { v += SOLL.stile[st].a * (1 - Math.pow(v / SOLL.v0, 4)) * SOLL.takt; tt += SOLL.takt; } if (anf[st] === null || Math.abs(anf[st] - tt) > SOLL.anfahr_tol) f.push(st + ': auf 8 m/s in ' + anf[st] + ' s, Soll ' + tt.toFixed(1) + ' s'); }
  // (d) Ungeduld (Regel 8) ab 35 / 25 / 15 s Warten: an einer Kreuzung ohne Ampel wartet ein Pkw an der Linie der Nebenstraße, auf der Hauptstraße kommt einer mit Vorfahrt (13,89 m/s).
  //     Gesucht wird der kleinste Abstand des Kommenden, bei dem der Wartende fahren darf (Anfrage an den Kern, ohne Schritt): kurz nach der Schwelle des eigenen Stils muss er
  //     mindestens SOLL.geduld_m kürzer sein als kurz davor; bei derselben Wartezeit sind die Stile verschieden ungeduldig.
  { const PNz = PN, Lh = 100, Ns = PNz.netz({ knoten: [{ art: 'rand' }, { art: 'kreuzung', regel: 'vorfahrt' }, { art: 'rand' }],
      richtungen: [{ von: 0, nach: 1, spuren: [PNz.gerade([0, 0], [Lh, 0])] }, { von: 0, nach: 1, spuren: [PNz.gerade([Lh + 3, -60], [Lh + 3, -3])] },
        { von: 1, nach: 2, spuren: [PNz.gerade([Lh + 6, 0], [Lh + 200, 0])] }, { von: 1, nach: 2, spuren: [PNz.gerade([Lh + 3, 3], [Lh + 3, 200])] }],
      boegen: [{ knoten: 1, von: [0, 0], nach: [2, 0], p: PNz.gerade([Lh, 0], [Lh + 6, 0]), feinde: [[1, 3, 3]], tempo: 13.89 }, { knoten: 1, von: [1, 0], nach: [3, 0], p: PNz.gerade([Lh + 3, -3], [Lh + 3, 3]), feinde: [[0, 3, 3]], weicht: [0] }] });
    const { V: Vs } = welt(Ns, 71), Ls = Vs.seg.get('S1_0').L.l, gr = {};
    const kleinster = (st, warten) => { for (const a of [...Vs.autos]) Vs.entferne(a); const A = Vs.neu('S1_0', Ls - 0.5, { v: 0, klasse: 'normal', weg: [1], fahrstil: st }); A.warten = warten;
      const X = Vs.neu('S0_0', 10, { v: 13.89, klasse: 'normal', weg: [0], fahrstil: 'normal' }); let ab = null;
      for (let dist = 25; dist <= 80; dist += 0.25) { X.d = Lh - dist; Vs.sortiere(Vs.seg.get('S0_0')); Vs.koerperJetzt = new Map(); if (Vs.darf(A, Vs.seg.get('S1_0'))) { ab = dist; break; } } return ab; };
    for (const st of ST) { const g = SOLL.stile[st].geduld_s, vor = kleinster(st, g - 0.1), nach = kleinster(st, g + 0.1); gr[st] = { vor, nach };
      if (vor === null || nach === null) f.push('Fall leer: (d) ' + st + ' darf nie fahren (vor ' + vor + ', nach ' + nach + ')');
      else if (vor - nach < SOLL.geduld_m) f.push('(d) ' + st + ': nach ' + (g + 0.1) + ' s Warten nicht ungeduldiger als nach ' + (g - 0.1) + ' s (ab ' + vor + ' m / ' + nach + ' m)');
      t.push('Ungeduld ' + st + ' (ab ' + g + ' s): fährt ab ' + vor + ' m Abstand, danach ab ' + nach + ' m'); }
    // bei 20 s und 30 s Warten: forsch schon ungeduldig, vorsichtig noch nicht
    const w20 = Object.fromEntries(ST.map(st => [st, kleinster(st, 20)])), w30 = Object.fromEntries(ST.map(st => [st, kleinster(st, 30)]));
    if (!(w20.forsch < w20.normal - SOLL.geduld_m + 0.01 && w20.normal === w20.vorsichtig)) f.push('(d) nach 20 s: forsch nicht allein ungeduldig ' + JSON.stringify(w20));
    if (!(w30.forsch === w30.normal && w30.normal < w30.vorsichtig - SOLL.geduld_m + 0.01)) f.push('(d) nach 30 s: vorsichtig nicht allein geduldig ' + JSON.stringify(w30));
    t.push('nach 20 s ' + JSON.stringify(w20) + ', nach 30 s ' + JSON.stringify(w30)); }
  pruef(P_('D7'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D8 Stau an der Ampel =================
// (a) Abfluss: 12 Wagen stehen an Rot (7 m von Nase zu Nase); im ersten Grün fahren mindestens st_je_gruen_min durch. (b) Zufluss unter der Leistung (alle st_zufluss_s ein Wagen,
// st_dauer_s lang): die Schlange wird nicht länger als st_schlange_max, und st_frei_s nach dem letzten Zufluss sind alle durch; keiner wird herausgenommen, kein Zusammenstoß
if (will('D8')) {
  const f = [], t = [], { gerade } = PN;
  const netzA = () => PN.netz({ knoten: [{ art: 'kreuzung', regel: 'ampel' }, { art: 'rand' }], richtungen: [{ nach: 0, spuren: [gerade([0, 0], [400, 0])] }, { nach: 1, spuren: [gerade([406, 0], [800, 0])] }],
    boegen: [{ knoten: 0, von: [0, 0], nach: [1, 0], p: gerade([400, 0], [406, 0]) }], phasen: { 0: { umlauf: SOLL.st_umlauf, versatz: 0, phasen: [{ gruen: [0], von: 0, bis: SOLL.st_gruen }], gelb: 3 } } });
  const weltA = saat => { const w = new K3.Welt({ saat }); w.uhr.stelle(12); const V = new V3.Verkehr(netzA(), { sichtbar: () => false, neuesZiel: a => { a.weg = []; a.ziel = null; } }); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch'); return { w, V }; };
  { const { w, V } = weltA(8); while (V.zeit < SOLL.st_gruen + 5) w.schritt(); const Q = []; for (let k = 0; k < 12; k++) Q.push(V.neu('S0_0', 399.5 - k * 7, { v: 0, klasse: 'normal', weg: [0] }));
    while (V.zeit < SOLL.st_umlauf) w.schritt(); let n = 0; while (V.zeit < SOLL.st_umlauf + SOLL.st_gruen) { w.schritt(); } n = Q.filter(a => !V.autos.includes(a) || a.seg !== 'S0_0').length;
    if (n < SOLL.st_je_gruen_min) f.push('Abfluss: im ersten Grün nur ' + n + ' von 12 Wagen durch (Soll mindestens ' + SOLL.st_je_gruen_min + ')'); if (V.z.zusammenstoss) f.push('Abfluss: ' + V.z.zusammenstoss + ' Zusammenstöße'); t.push('Abfluss ' + n + ' Wagen in ' + SOLL.st_gruen + ' s Grün'); }
  { const { w, V } = weltA(9), alle = []; let schlange = 0, letzt = null, fertig = null;
    for (let s = 0; s < (SOLL.st_dauer_s + SOLL.st_frei_s + 30) * 30; s++) { const tt = s / 30;
      if (tt < SOLL.st_dauer_s && s % Math.round(SOLL.st_zufluss_s * 30) === 0) { const a = V.neu('S0_0', 1, { v: 10, klasse: 'normal', weg: [0] }); if (a) { alle.push(a); letzt = tt; } }
      w.schritt(); for (const a of [...alle]) if (V.autos.includes(a) && a.seg === 'S1_0' && a.d > 20) V.entferne(a);
      schlange = Math.max(schlange, V.seg.get('S0_0').autos.filter(a => a.v < 0.3).length); if (fertig === null && tt > SOLL.st_dauer_s && !alle.some(a => V.autos.includes(a))) fertig = tt; }
    if (alle.length < 15) f.push('Fall leer: nur ' + alle.length + ' Wagen'); if (schlange < 2) f.push('Fall leer: nie mehr als ' + schlange + ' Wagen in der Schlange');
    if (schlange > SOLL.st_schlange_max) f.push('Zufluss: Schlange bis ' + schlange + ' Wagen (Soll höchstens ' + SOLL.st_schlange_max + ')');
    if (fertig === null || fertig - letzt > SOLL.st_frei_s) f.push('Zufluss: Stau löst sich nicht – ' + (fertig === null ? 'Wagen bleiben' : (fertig - letzt).toFixed(0) + ' s nach dem letzten Zufluss'));
    if (V.z.entfernt_haengt) f.push(V.z.entfernt_haengt + ' Wagen als festgefahren herausgenommen'); if (V.z.zusammenstoss) f.push(V.z.zusammenstoss + ' Zusammenstöße');
    t.push('Zufluss ' + alle.length + ' Wagen: Schlange bis ' + schlange + ', alle durch ' + (fertig === null ? '–' : (fertig - letzt).toFixed(0) + ' s') + ' nach dem letzten'); }
  // (c) Kreuzung freihalten (Gegenprobe F06): ein Wagen fährt im ersten Grün allein durch und bleibt 6 m hinter dem Bogen stehen (Panne); an Rot sammeln sich 4 dahinter.
  //     Im nächsten Grün darf keiner in den Bogen fahren und dort stehen bleiben – der Pulk gilt nur hinter einem, der fährt
  { const { w, V } = weltA(10), X = V.neu('S0_0', 370, { v: 10, klasse: 'normal', weg: [0] }); let fest = false, Q = [], imBogen = 0, wartet = false;
    while (V.zeit < SOLL.st_umlauf + SOLL.st_gruen + 5) { w.schritt();
      if (!fest && V.autos.includes(X) && X.seg === 'S1_0' && X.d >= 6) fest = true; if (fest) { X.v = 0; X.d = 6; X.warten = 0; }   // warten 0: sonst nimmt ihn Regel 18 nach 45 s heraus (ungesehen) – beim Bau gefunden
      if (!Q.length && V.zeit > SOLL.st_gruen + 5) for (let k = 0; k < 4; k++) Q.push(V.neu('S0_0', 399.5 - k * 7, { v: 0, klasse: 'normal', weg: [0] }));
      if (V.zeit > SOLL.st_umlauf && V.zeit < SOLL.st_umlauf + SOLL.st_gruen) { if (V.seg.get('B0').autos.some(a => a !== X && a.v < 0.5)) imBogen++; const h = V.seg.get('S0_0').autos[0]; if (h && h.v < 0.3 && 400 - h.d < 3) wartet = true; } }
    if (!fest || !Q.length || !wartet || !V.autos.includes(X)) f.push('Fall leer: (c) ' + (!fest ? 'der Wagen kam nicht hinter den Bogen' : !V.autos.includes(X) ? 'der stehende Wagen wurde herausgenommen' : 'keiner wartete im Grün an der Linie'));
    if (imBogen) f.push('(c) hinter dem stehenden Wagen fuhr einer in den Bogen und stand dort (' + imBogen + ' Schritte)'); t.push('Kreuzung frei hinter einem Stehenden: im Bogen gestanden ' + imBogen + ' Schritte'); }
  pruef(P_('D8'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D9 Dichte nach Uhrzeit =================
if (will('D9')) {
  const f = [], t = [], PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-b.html'), sx = fs.readFileSync(PROBE, 'utf8'), i0 = sx.indexOf('const D={') + 8;
  let k = 0, inS = false, esc = false, j = i0; for (; j < sx.length; j++) { const c = sx[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === '{') k++; else if (c === '}') { if (--k === 0) break; } }
  const D = JSON.parse(sx.slice(i0, j + 1)), LG = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/lage.json'), 'utf8')), ORT = n => LG.orte.find(o => o.n.startsWith(n)).p;
  const sicht = (p, s) => { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let a = Math.atan2(dy, dx) - s.blick; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < 1.05; };
  const solls = [];
  for (const [n, [x, y]] of [['Bahnhof', ORT('Bahnhof')], ['Markt', ORT('Markt')]]) for (const h of SOLL.d9_stunden) {
    const N = JSON.parse(JSON.stringify(D.k3v.netz)), w = new K3.Welt({ saat: 9 }); w.uhr.stelle(h); Object.assign(w.spieler, { x, y, blick: 0 });
    const V = new V3.Verkehr(N, { sichtbar: p => sicht(p, w.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } }), B = new V3.Blase(V, { beleg: D.k3v.beleg, viertel: D.k3v.viertel, sichtbar: sicht, faktor: 1 });
    w.melde_an('blase', 'stadt', B); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch'); for (const p of N.parken) if (K3.wuerfel(p.id, w.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');
    let ist = 0, r = 0; for (let s = 0; s < SOLL.d9_min * 60 * 30; s++) { w.spieler.blick = (s / 30) * 2 * Math.PI / 60; w.schritt(); if (s > 600) { r++; for (const a of V.autos) { const q = V.lage(a); if (Math.hypot(q.x - x, q.y - y) < 260) ist++; } } }
    const soll = B.z.soll / Math.max(1, B.z.n), mi = ist / r; solls.push(soll); if (soll - mi > SOLL.d9_unter) f.push(n + ' ' + h + ' Uhr: Ist ' + mi.toFixed(1) + ' statt Soll ' + soll.toFixed(1)); if (mi - soll > SOLL.d9_ueber) f.push(n + ' ' + h + ' Uhr: überfüllt – Ist ' + mi.toFixed(1) + ', Soll ' + soll.toFixed(1)); t.push(n + ' ' + h + ' Uhr ' + mi.toFixed(1) + '/' + soll.toFixed(1)); }
  pruef(P_('D9'), !f.length, f.length ? f.concat([t.join(', ')]) : ['Ist/Soll: ' + t.join(', ') + ' (Soll aus popcycle; nachts kaum weniger Autos – so die Daten von San Andreas)']);
}

// ================= D10 Vorbeifahren: Sonderfälle (Fassung 3, Befunde 7–9, 14, 18 des zweiten Prüfers B3) =================
if (will('D10')) {
  const f = [], t = [], L = SOLL.strecke;
  const busWelt = (N, saat, bd = SOLL.bus_d, bus = true) => { const wg = N.boegen.length ? [0] : [], W_ = welt(N, saat), b = W_.V.neu('S0_0', bd, bus ? { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: wg } : { v: 0, klasse: 'normal', weg: wg }); W_.H.bus = b; W_.H.d = bd;
    for (let i = 0; i < SOLL.steht_s * 30 + 30; i++) W_.w.schritt(); return Object.assign(W_, { b }); };
  const laufe = (W_, sek, je) => { for (let s = 0; s < sek * 30; s++) { W_.w.schritt(); if (je && je(s / 30) === false) break; } };
  // (a) zwei Pkw hinter dem Bus: einer nach dem anderen, beide vorbei; kein „Auffahren“
  { const W_ = busWelt(netz(), 101), A1 = W_.V.neu('S0_0', 60, { v: 10, klasse: 'normal', weg: [0] }), A2 = W_.V.neu('S0_0', 40, { v: 10, klasse: 'normal', weg: [0] }); let beide = 0, stoss = 0; const vb = new Set();
    laufe(W_, 90, () => { if (A1.vorbei && A2.vorbei) beide++; for (const a of [A1, A2]) if (!W_.V.autos.includes(a) || a.seg !== 'S0_0' || a.d - a.l > W_.b.d + 0.5) vb.add(a); stoss += stoesse(W_.V, [A1, A2, W_.b]); });
    if (beide) f.push('(a) ' + beide + ' Schritte zwei zugleich auf der Gegenspur'); if (vb.size < 2) f.push('(a) nur ' + vb.size + ' von 2 in 90 s vorbei'); if (stoss) f.push('(a) ' + stoss + ' Berührungen'); if (W_.V.z.auffahren) f.push('(a) „Auffahren“ ' + W_.V.z.auffahren + ' Mal');
    t.push('(a) zwei hinter dem Bus: vorbei ' + vb.size + ', zugleich ' + beide + ', Auffahren ' + W_.V.z.auffahren); }
  // (b) Gasse, Kreisel, Bahn auf der Spur: nie über die Gegenspur
  for (const fl of ['einspurig', 'kreisel', 'tram']) { const N = netz(); N.richtungen[0][fl] = true; const W_ = busWelt(N, 102), A = W_.V.neu('S0_0', 60, { v: 10, klasse: 'normal', weg: [0] }); let aus = 0;
    laufe(W_, 40, () => { if (A.vorbei) aus++; }); if (aus) f.push('(b) ' + fl + ': der Pkw fuhr über die Gegenspur'); t.push('(b) ' + fl + ': ' + (aus ? 'vorbei' : 'nie vorbei')); }
  // (c) Gegenspur 8 m entfernt (getrennte Fahrbahn): nie hinüber
  { const W_ = busWelt(netz({ y: 8 }), 103), A = W_.V.neu('S0_0', 60, { v: 10, klasse: 'normal', weg: [0] }); let aus = 0; laufe(W_, 40, () => { if (A.vorbei) aus++; }); if (aus) f.push('(c) Gegenspur 8 m weit: der Pkw fuhr hinüber'); t.push('(c) Gegenspur 8 m: ' + (aus ? 'vorbei' : 'nie vorbei')); }
  // (d) Kurve (Halbmesser 25 m, Gegenspur innen 22 m): der Bus steht in der Kurve – nicht vorbei (Bauzettel, Grenzen)
  { const { gerade, kreis, verbinde } = PN, P0 = verbinde(gerade([0, 0], [100, 0]), kreis(100, 25, 25, -Math.PI / 2, 0), gerade([125, 25], [125, 200])), P1 = verbinde(gerade([122, 200], [122, 25]), kreis(100, 25, 22, 0, -Math.PI / 2), gerade([100, 3], [0, 3]));
    const N = PN.netz({ knoten: [{ art: 'rand' }, { art: 'rand' }], richtungen: [{ von: 0, nach: 1, kante: 1, spuren: [P0] }, { von: 1, nach: 0, kante: 1, spuren: [P1] }], boegen: [] });
    const W_ = busWelt(N, 104, 130), A = W_.V.neu('S0_0', 60, { v: 10, klasse: 'normal', weg: [] }); let aus = 0, halt = false; laufe(W_, 40, () => { if (A.vorbei) aus++; if (A.v < 0.3) halt = true; });
    if (!halt) f.push('Fall leer: (d) der Pkw hielt nicht hinter dem Bus in der Kurve'); if (aus) f.push('(d) Kurve: der Pkw fuhr über die Gegenspur'); t.push('(d) Bus in der Kurve: ' + (aus ? 'vorbei' : 'nie vorbei')); }
  // (e) § 20 Abs. 1 StVO: der Gegenverkehr fährt am haltenden Bus höchstens 20 km/h, ohne harte Bremsung; an einer Panne (kein Bus) nicht gebremst
  for (const bus of [true, false]) { const W_ = busWelt(netz(), 105, SOLL.bus_d, bus), G = W_.V.neu('S3_0', 150, { v: 13, klasse: 'normal', weg: [1] }); G.wunsch = 1; let vm = 0, da = false; const h0 = W_.V.z.harte_bremsung, bl = bus ? SOLL.bus_l : 4.4;
    laufe(W_, 40, () => { if (W_.V.autos.includes(G) && G.seg === 'S1_0' && G.d > L - SOLL.bus_d && G.d - G.l < L - SOLL.bus_d + bl) { da = true; vm = Math.max(vm, G.v); } });
    if (!da) f.push('Fall leer: (e) der Gegenverkehr kam nicht am ' + (bus ? 'Bus' : 'Wagen') + ' vorbei');
    if (bus && vm > SOLL.v_vorbei + SOLL.v_tol) f.push('(e) Gegenverkehr am haltenden Bus ' + (vm * 3.6).toFixed(0) + ' km/h'); if (!bus && vm < 10) f.push('(e) Gegenverkehr an einer Panne (kein Bus) gebremst auf ' + (vm * 3.6).toFixed(0) + ' km/h');
    if (W_.V.z.harte_bremsung - h0) f.push('(e) ' + (W_.V.z.harte_bremsung - h0) + ' harte Bremsungen'); t.push('(e) Gegenverkehr ' + (bus ? 'am Bus' : 'an der Panne') + ' höchstens ' + (vm * 3.6).toFixed(0) + ' km/h'); }
  // (f) Einmündung in die Gegenspur (die Kreuzung ist 59,6 m vor dem Ende des Vorbeifahrens): ein Wagen wartet dort an der Linie (f1) oder steht im Bogen (f2) – nicht vorbei, solange er da ist
  for (const art of ['f1', 'f2']) { const W_ = busWelt(netz(), 106, L - 67), Ls3 = W_.V.seg.get('S3_0').L.l, C = art === 'f1' ? W_.V.neu('S3_0', Ls3 - 0.5, { v: 0, klasse: 'normal', weg: [1] }) : W_.V.neu('B1', 2, { v: 0, klasse: 'normal', weg: [] });
    W_.H.alle.push({ a: C, d: C.d }); const A = W_.V.neu('S0_0', L - 120, { v: 10, klasse: 'normal', weg: [0] }); let aus = 0, steht = 0; laufe(W_, 30, () => { if (A.vorbei) aus++; if (A.v < 0.3) steht++; });
    if (steht < 5 * 30) f.push('Fall leer: (' + art + ') der Pkw stand nicht hinter dem Bus'); if (aus) f.push('(' + art + ') der Pkw fuhr vorbei, während ' + (art === 'f1' ? 'einer an der Linie der Einmündung wartete' : 'einer im Bogen in die Gegenspur stand')); t.push('(' + art + ') ' + (aus ? 'vorbei' : 'nicht vorbei')); }
  // (g)/(h) Anfrage an den Kern ohne Schritt: Panne bei 150 m, Pkw dicht dahinter, steht und wartet
  const anfrage = (xd = 150) => { const W_ = welt(netz(), 107), V_ = W_.V, x = V_.neu('S0_0', xd, { v: 0, klasse: 'normal', weg: [0] }), A = V_.neu('S0_0', xd - 4.4 - 2.6, { v: 0, klasse: 'normal', weg: [0] }); x.stand = 10; A.warten = 5; A.stand = 5;
    const geht = () => { A.vorbei = null; V_.vorbeiSchritt(A, V_.seg.get('S0_0'), 0.1); const g = !!A.vorbei; A.vorbei = null; return g; }; return { V_, x, A, geht }; };
  // (g) ein Bus der Gegenrichtung steht neben dem Pkw (Nase 3 m hinter ihm, Heck daneben): nicht ausscheren; ist sein Heck vorbei: ausscheren
  { const { V_, A, geht } = anfrage(), w1 = L - (A.d - A.l - 2), Y = V_.neu('S1_0', w1 + 3, { v: 10, klasse: 'gross', laenge: 12, weg: [] }); const g1 = geht(); Y.d = w1 + 12 + 1; V_.sortiere(V_.seg.get('S1_0')); const g2 = geht();
    if (g1) f.push('(g) ausgeschert, obwohl ein Bus der Gegenrichtung mit dem Heck neben ihm ist'); if (!g2) f.push('Fall leer: (g) auch ohne Bus daneben nicht ausgeschert'); t.push('(g) Bus der Gegenrichtung daneben: ' + (g1 ? 'aus' : 'wartet') + ', vorbei: ' + (g2 ? 'aus' : 'wartet')); }
  // (h) kleinster Abstand eines Entgegenkommenden (13 m/s) zum Ende des Fensters, ab dem der Kern ausschert – gegen die eigene Rechnung: v·T + Zuschlag, T = Strecke ÷ 20 km/h + 2 × Gleiten + Rest
  { const { V_, x, A, geht } = anfrage(), ende = x.d + A.l + SOLL.vb_hinten + 1, w0 = L - (ende + 5), T = (ende - (A.d - A.l)) / SOLL.v_vorbei + 2 * SOLL.vb_gleiten + SOLL.vb_rest, soll = 13 * T + SOLL.vb_zuschlag;
    const Y = V_.neu('S1_0', 1, { v: 13, klasse: 'normal', weg: [] }); let ab = null; for (let D = 60; D <= Math.min(w0, 250); D += 0.25) { Y.d = w0 - D; if (Y.d < 0) break; if (geht()) { ab = D; break; } }
    if (soll > w0) f.push('Fall leer: (h) Strecke zu kurz für die Rechnung'); else if (ab === null || Math.abs(ab - soll) > 0.5) f.push('(h) ausgeschert ab ' + ab + ' m, Soll ' + soll.toFixed(2) + ' m');
    t.push('(h) Gegenverkehr 13 m/s: ausgeschert ab ' + ab + ' m (Soll ' + soll.toFixed(2) + ')'); }
  // (i) während des Ausscherens (Anteil über 0,35) taucht 45 m vor ihm Gegenverkehr auf: er sieht den Ausscherenden schon (keine Berührung, keine harte Bremsung)
  { const W_ = busWelt(netz(), 108), A = W_.V.neu('S0_0', SOLL.start_d, { v: SOLL.start_v, klasse: 'normal', weg: [0] }); let G = null, stoss = 0; const h0 = W_.V.z.harte_bremsung;
    let pkt = null; laufe(W_, 60, () => { if (pkt === null && A.vorbei && A.vorbei.k >= 0.35 && A.vorbei.k < 0.9) pkt = W_.V.vorbeiPunkte.filter(q => q.gs === 'S1_0').length; if (!G && A.vorbei && A.vorbei.k >= 0.35 && A.vorbei.phase === 'raus') { G = W_.V.neu('S1_0', L - A.d - 45, { v: 10, klasse: 'normal', weg: [] }); if (G) G.wunsch = 0.8; } stoss += stoesse(W_.V, [A, W_.b].concat(G ? [G] : [])); });
    if (!G) f.push('Fall leer: (i) der Pkw scherte nie aus'); if (!pkt) f.push('(i) beim Ausscheren (Anteil 0,35–0,9) sieht der Gegenverkehr ihn nicht (keine Hindernispunkte)'); if (stoss) f.push('(i) ' + stoss + ' Berührungen'); if (W_.V.z.harte_bremsung - h0) f.push('(i) ' + (W_.V.z.harte_bremsung - h0) + ' harte Bremsungen'); t.push('(i) Gegenverkehr beim Ausscheren: Berührungen ' + stoss); }
  // (j) einer nach dem anderen (W22): ist auf der Gegenspur einer im Vorbeifahren (hier weit hinter dem Pkw), schert der Pkw nicht aus – Anfrage an den Kern
  { const { V_, geht } = anfrage(), Y = V_.neu('S1_0', L - 20, { v: 0, klasse: 'normal', weg: [] }); const g0 = geht(); Y.vorbei = { x: null, seg: 'S1_0', gs: 'S0_0', dx: 0, dy: 0, k: 0.5, phase: 'raus' }; const g1 = geht(); Y.vorbei = null;
    if (!g0) f.push('Fall leer: (j) ohne Vorbeifahrenden nicht ausgeschert'); if (g1) f.push('(j) ausgeschert, obwohl auf der Gegenspur einer vorbeifährt'); t.push('(j) einer nach dem anderen: ' + (g1 ? 'zugleich' : 'wartet')); }
  // (k) einer nach dem anderen auf der eigenen Spur: fährt schon einer derselben Spur vorbei, schert der Pkw nicht aus (Anfrage an den Kern)
  { const { V_, A, geht } = anfrage(), Y = V_.neu('S0_0', 30, { v: 5, klasse: 'normal', weg: [0] }); const g0 = geht(); Y.vorbei = { x: null, seg: 'S0_0', gs: 'S1_0', dx: 0, dy: 0, k: 0.5, phase: 'raus' }; const g1 = geht(); Y.vorbei = null;
    if (!g0) f.push('Fall leer: (k) ohne zweiten nicht ausgeschert'); if (g1) f.push('(k) ausgeschert, obwohl auf derselben Spur schon einer vorbeifährt'); t.push('(k) zwei auf einer Spur: ' + (g1 ? 'zugleich' : 'wartet')); }
  // (l) Panne 60 m vor der Kreuzung; Gegenverkehr 40 m vor der Linie jenseits (13 m/s, nicht mehr auf der Gegenspur, außerhalb der 25 m der Einmündung): nicht ausscheren; ist er weit (284 m davor): ausscheren
  { const { V_, geht } = anfrage(L - 60), L3 = V_.seg.get('S3_0').L.l, Y = V_.neu('S3_0', L3 - 40, { v: 13, klasse: 'normal', weg: [1] }); const g1 = geht(); Y.d = 10; V_.sortiere(V_.seg.get('S3_0')); const g2 = geht();
    if (g1) f.push('(l) ausgeschert, obwohl Gegenverkehr gleich über die Kreuzung kommt'); if (!g2) f.push('Fall leer: (l) auch bei fernem Gegenverkehr nicht ausgeschert'); t.push('(l) Gegenverkehr vor der Kreuzung: nah ' + (g1 ? 'aus' : 'wartet') + ', fern ' + (g2 ? 'aus' : 'wartet')); }
  pruef(P_('D10'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D11 Einsatzwagen: Platz rechts, Vorfahrtstraße, Kreuzung frei, Vorrang über zwei Linien (Fassung 3, Befunde 1, 2, 6, 15 des zweiten Prüfers B3) =================
if (will('D11')) {
  const f = [], t = [], { gerade } = PN;
  const zaehl = (V, w) => ({ s: V.z.zusammenstoss, g: V.z.streift_geparkt || 0, a: V.z.auffahren });
  // (a) zwei Spuren: der Einsatzwagen links, vorn 3 Pkw links, daneben 6 in der rechten Spur – wer rechts keinen Platz hat, rückt nicht in die rechte Spur (keine Berührung)
  { const N = netz({ L: SOLL.e_strecke, zwei: true }), { w, V } = welt(N, 111), alle = [];
    for (let k = 0; k < 3; k++) { const a = V.neu('S0_0', 120 + k * 25, { v: 10, klasse: 'normal', weg: [0] }); a.wunsch = 0.72; alle.push(a); }
    for (let k = 0; k < 6; k++) { const a = V.neu('S0_1', 100 + k * 14, { v: 10, klasse: 'normal', weg: [2] }); a.wunsch = 0.72; alle.push(a); }
    const E = V.neu('S0_0', 30, { v: 15, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 1.3; const z0 = zaehl(V); let stoss = 0, platz = 0;
    for (let s = 0; s < 60 * 30; s++) { w.schritt(); stoss += stoesse(V, [E].concat(alle)); platz = Math.max(platz, V.autos.filter(c => c.platz).length); }
    if (!platz) f.push('Fall leer: (a) keiner machte Platz'); if (stoss || V.z.zusammenstoss - z0.s) f.push('(a) zwei Spuren: ' + stoss + ' Schritte mit Berührung (Kern ' + (V.z.zusammenstoss - z0.s) + ')'); if (V.z.auffahren - z0.a) f.push('(a) Auffahren ' + (V.z.auffahren - z0.a));
    t.push('(a) zwei Spuren: Platz machten ' + platz + ', Berührungen ' + stoss); }
  // (a2) zwei Spuren, rechts frei: der Pkw vor dem Einsatzwagen rückt in die rechte Spur; von hinten kommt dort einer schneller (13 m/s) – er sieht ihn und bremst (keine Berührung)
  { const N = netz({ L: SOLL.e_strecke, zwei: true }), { w, V } = welt(N, 116), C = V.neu('S0_0', 200, { v: 8, klasse: 'normal', weg: [0] }); C.wunsch = 0.58; const R = V.neu('S0_1', 175, { v: 13, klasse: 'normal', weg: [2] }); R.wunsch = 1;
    const E = V.neu('S0_0', 165, { v: 12, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 1.1; let stoss = 0, rueck = 0; const z0 = V.z.zusammenstoss;
    for (let s = 0; s < 40 * 30; s++) { w.schritt(); stoss += stoesse(V, [C, R, E]); if (C.platz && C.platz.m * C.platz.k > 0.5) rueck++; }
    if (!rueck) f.push('Fall leer: (a2) der Pkw rückte nie nach rechts'); if (stoss || V.z.zusammenstoss - z0) f.push('(a2) ' + stoss + ' Schritte mit Berührung (der von hinten sah den Ausweichenden nicht)'); t.push('(a2) rechts frei, von hinten einer: Berührungen ' + stoss); }
  // (b) geparkte Wagen rechts (2,2 m neben der Spur, alle 5,4 m): rechts ist kein Platz – keiner streift einen Geparkten, keine Berührung
  { const P = []; for (let x = 100, n = 0; x < 700; x += 5.4, n++) P.push({ id: 'P' + n, richtung: 0, s: x, x: x - 2.15, y: -2.2, a: 0 }); const N = netz({ L: SOLL.e_strecke, parken: P }), { w, V } = welt(N, 112); for (const p of P) V.belegt.set(p.id, 'fest');
    const vorne = []; for (let k = 0; k < 3; k++) { const a = V.neu('S0_0', 150 + k * 25, { v: 10, klasse: 'normal', weg: [0] }); a.wunsch = 0.72; vorne.push(a); }
    const E = V.neu('S0_0', 40, { v: 15, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 1.3; const z0 = zaehl(V); let stoss = 0, platz = 0, raum = Infinity;
    for (let s = 0; s < 60 * 30; s++) { w.schritt(); stoss += stoesse(V, [E].concat(vorne)); for (const c of V.autos) if (c.platz) { platz++; raum = Math.min(raum, c.platz.m); } }
    if (!platz) f.push('Fall leer: (b) keiner sollte Platz machen'); if (!(E.seg !== 'S0_0' || E.d > SOLL.e_strecke - 300)) f.push('(b) der Einsatzwagen steckt fest (bei ' + E.d.toFixed(0) + ' m) – wer keinen Platz hat, soll weiterfahren'); if ((V.z.streift_geparkt || 0) - z0.g) f.push('(b) ' + ((V.z.streift_geparkt || 0) - z0.g) + ' Mal einen Geparkten gestreift'); if (stoss || V.z.zusammenstoss - z0.s) f.push('(b) ' + stoss + ' Berührungen');
    t.push('(b) Geparkte rechts: Platz rechts höchstens ' + (raum === Infinity ? '–' : raum.toFixed(2)) + ' m, gestreift ' + ((V.z.streift_geparkt || 0) - z0.g)); }
  // Kreuzung wie D6 (x = 200), ohne Ampel: Querstraße hat Vorfahrt (der Bogen des Einsatzwagens weicht); Querverkehr alle 2 s
  const kreuz = (o = {}) => PN.netz({ knoten: [{ art: 'rand' }, { art: 'kreuzung', regel: o.ampel ? 'ampel' : 'vorfahrt' }, { art: 'durch' }],
    richtungen: [{ von: 0, nach: o.vor ? 2 : 1, spuren: [gerade([0, 0], [o.vor ? 170 : 200, 0])] }, { von: 1, nach: 0, spuren: [gerade([212, 0], [400, 0])] }, { von: 0, nach: 1, spuren: [gerade([206, -200], [206, -6])] }, { von: 1, nach: 0, spuren: [gerade([206, 6], [206, 200])] }]
      .concat(o.vor ? [{ von: 2, nach: 1, spuren: [gerade([176, 0], [200, 0])] }] : []),
    boegen: [{ knoten: 1, von: [o.vor ? 4 : 0, 0], nach: [1, 0], p: gerade([200, 0], [212, 0]), feinde: [[1, 6, 6]], weicht: o.ampel ? [] : [1] }, { knoten: 1, von: [2, 0], nach: [3, 0], p: gerade([206, -6], [206, 6]), feinde: [[0, 6, 6]] }]
      .concat(o.vor ? [{ knoten: 2, von: [0, 0], nach: [4, 0], p: gerade([170, 0], [176, 0]) }] : []),
    phasen: o.ampel ? { 1: { umlauf: 300, versatz: 0, phasen: [{ gruen: [1], von: 0, bis: 290 }, { gruen: [0], von: 292, bis: 299 }], gelb: 3 } } : {} });
  // (c) ohne Ampel: der Einsatzwagen nimmt sich die Vorfahrt (Querverkehr dicht) – über die Kreuzung höchstens 15 s nach dem Ankommen, keine Berührung
  { const { w, V } = welt(kreuz(), 113), Q = []; let E = null, an = null, ueber = null, stoss = 0;
    for (let s = 0; s < 60 * 30; s++) { const tt = s / 30; if (s % 60 === 0) { const q = V.neu('S2_0', 1, { v: 10, klasse: 'normal', weg: [1] }); if (q) Q.push(q); } if (s === 150) { E = V.neu('S0_0', 120, { v: 10, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 0.72; }
      w.schritt(); for (const q of [...Q]) if (V.autos.includes(q) && q.seg === 'S3_0' && q.d > 30) V.entferne(q); if (!E) continue; stoss += stoesse(V, [E].concat(Q));
      if (an === null && E.seg === 'S0_0' && E.d > 188) an = tt; if (ueber === null && (!V.autos.includes(E) || E.seg === 'S1_0')) ueber = tt; }
    if (an === null) f.push('Fall leer: (c) der Einsatzwagen kam nicht an die Kreuzung'); else if (ueber === null || ueber - an > SOLL.k_warte_max_s) f.push('(c) ohne Ampel: über die Kreuzung ' + (ueber === null ? 'nie' : (ueber - an).toFixed(1) + ' s nach dem Ankommen'));
    if (stoss) f.push('(c) ' + stoss + ' Berührungen'); t.push('(c) Vorfahrtstraße: über die Kreuzung ' + (ueber === null || an === null ? '–' : (ueber - an).toFixed(1) + ' s') + ' nach dem Ankommen, Berührungen ' + stoss); }
  // (c2) Anfrage an den Kern: der Einsatzwagen an der Linie, ein Wagen der Vorfahrtstraße 20 m vor dem Punkt mit 10 m/s ohne Freigabe – er darf (G8 gilt nicht für ihn)
  { const { V } = welt(kreuz(), 117), Ls = V.seg.get('S0_0').L.l, E = V.neu('S0_0', Ls - 0.5, { v: 0, klasse: 'normal', weg: [0], einsatz: true }), Lq = V.seg.get('S2_0').L.l, X = V.neu('S2_0', Lq - 14, { v: 10, klasse: 'normal', weg: [1] }); E.warten = 2;
    V.einsatzDa = true; V.koerperJetzt = new Map(); const ok = V.darf(E, V.seg.get('S0_0')), gr = V.grund; const N2 = V.neu('S0_0', Ls - 30, { v: 0, klasse: 'normal', weg: [0] }); V.entferne(E); V.einsatzDa = false;
    if (!ok) f.push('(c2) der Einsatzwagen darf nicht vor dem Wagen der Vorfahrtstraße (' + gr + ')'); t.push('(c2) Vorfahrt genommen: ' + (ok ? 'ja' : 'nein, ' + gr)); }
  // (d) Kreuzung frei (G4 gilt auch für ihn): hinter der Kreuzung steht ein Wagen 5 m in der Ausfahrt – der Einsatzwagen fährt nicht in die Kreuzung
  { const { w, V, H } = welt(kreuz({ ampel: true }), 114), X = V.neu('S1_0', 5, { v: 0, klasse: 'normal', weg: [] }); H.alle.push({ a: X, d: 5 }); const E = V.neu('S0_0', 120, { v: 10, klasse: 'normal', weg: [0], einsatz: true }); E.wunsch = 0.72; let drin = 0, an = false;
    for (let s = 0; s < 40 * 30; s++) { w.schritt(); if (E.seg === 'B0') drin++; if (E.seg === 'S0_0' && E.d > 190 && E.v < 0.3) an = true; }
    if (!an) f.push('Fall leer: (d) der Einsatzwagen wartete nicht an der Linie'); if (drin) f.push('(d) der Einsatzwagen fuhr in die Kreuzung, obwohl dahinter kein Platz ist (' + drin + ' Schritte)'); t.push('(d) Kreuzung frei: im Bogen ' + drin + ' Schritte'); }
  // (e) Vorrang über zwei Linien: vor der Kreuzung eine kurze Linie (24 m) hinter einem Knick – solange der Einsatzwagen auf seinem Weg bis 50 m vor der Linie ist, keine neue Freigabe im Querverkehr
  { const { w, V } = welt(kreuz({ ampel: true, vor: true }), 115), Q = [], fr = new Map(); let E = null, neu = 0, ohne = 0, ueber = false;
    const rest = () => { if (!E || !V.autos.includes(E)) return Infinity; if (E.seg === 'S0_0') return 170 - E.d + 6 + 24; if (E.seg === 'B2') return 6 - E.d + 24; if (E.seg === 'S4_0') return 24 - E.d; return Infinity; };
    for (let s = 0; s < 60 * 30; s++) { if (s % 60 === 0) { const q = V.neu('S2_0', 1, { v: 10, klasse: 'normal', weg: [1] }); if (q) Q.push(q); } if (s === 150) { E = V.neu('S0_0', 60, { v: 8, klasse: 'normal', weg: [2, 0], einsatz: true }); E.wunsch = 0.6; }
      w.schritt(); for (const q of [...Q]) if (V.autos.includes(q) && q.seg === 'S3_0' && q.d > 30) V.entferne(q);
      for (const q of Q) { const vor = fr.get(q) ?? null; if (V.autos.includes(q) && q.frei !== null && vor === null) { if (rest() < SOLL.k_vorrang_m || (E && E.frei !== null)) neu++; else ohne++; } fr.set(q, V.autos.includes(q) ? q.frei : null); }
      if (E && (E.seg === 'S1_0' || !V.autos.includes(E))) ueber = true; }
    if (ohne < 3) f.push('Fall leer: (e) nur ' + ohne + ' Freigaben im Querverkehr ohne Einsatzwagen'); if (!ueber) f.push('Fall leer: (e) der Einsatzwagen kam nicht über die Kreuzung'); if (neu) f.push('(e) ' + neu + ' neue Freigaben im Querverkehr, während der Einsatzwagen auf seinem Weg bis 50 m vor der Linie war');
    t.push('(e) zwei Linien vor der Kreuzung: neue Freigaben während er kam ' + neu + ' (ohne ihn ' + ohne + ')'); }
  pruef(P_('D11'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D12 Pulk: Tempo, Platz in der Ausfahrt, nur aus derselben Spur (Fassung 3, Befunde 3, 16 des zweiten Prüfers B3) =================
if (will('D12')) {
  const f = [], t = [], { gerade } = PN;
  const netzA = (zwei) => PN.netz({ knoten: [{ art: 'kreuzung', regel: 'ampel' }, { art: 'rand' }], richtungen: [{ nach: 0, spuren: zwei ? [gerade([0, 0], [400, 0]), gerade([0, -3], [400, -3])] : [gerade([0, 0], [400, 0])] }, { nach: 1, spuren: [gerade([406, 0], [800, 0])] }],
    boegen: [{ knoten: 0, von: [0, 0], nach: [1, 0], p: gerade([400, 0], [406, 0]), feinde: zwei ? [[1, 6, 6.71]] : [] }].concat(zwei ? [{ knoten: 0, von: [0, 1], nach: [1, 0], p: gerade([400, -3], [406, 0]), feinde: [[0, 6.71, 6]] }] : []), phasen: { 0: { umlauf: SOLL.st_umlauf, versatz: 0, phasen: [{ gruen: [0].concat(zwei ? [1] : []), von: 0, bis: SOLL.st_gruen }], gelb: 3 } } });
  const weltA = (saat, zwei) => { const w = new K3.Welt({ saat }); w.uhr.stelle(12); const V = new V3.Verkehr(netzA(zwei), { sichtbar: () => true, neuesZiel: a => { a.weg = []; a.ziel = null; } }); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch'); return { w, V }; };
  const bisRot = (w, V) => { while (V.zeit < SOLL.st_gruen + 5) w.schritt(); };
  // (a) der Vordermann kriecht (1,5 m/s, unter PULK_V): der Folger wartet, bis hinter dem Bogen Platz ist wie sonst (Heck des Vordermanns mindestens Länge + 1,5 + 2,5 m in der Ausfahrt)
  { const { w, V } = weltA(121); bisRot(w, V); const X = V.neu('S0_0', 399.5, { v: 0, klasse: 'normal', weg: [0] }), F = V.neu('S0_0', 392.5, { v: 0, klasse: 'normal', weg: [0] }); let beim = null;
    while (V.zeit < SOLL.st_umlauf + SOLL.st_gruen) { w.schritt(); if (V.autos.includes(X) && X.seg !== 'S0_0') X.v = Math.min(X.v, 1.5); if (beim === null && F.seg === 'B0') beim = X.seg === 'S1_0' ? X.d - X.l : X.d - X.l - 6; }
    const soll = 4.4 + 1.5 + (4 - 1.5) - 0.3; if (beim === null) f.push('Fall leer: (a) der Folger kam nicht in den Bogen'); else if (beim < soll) f.push('(a) hinter einem kriechenden Vordermann (1,5 m/s) fuhr der Folger ein, als dessen Heck bei ' + beim.toFixed(1) + ' m war (Soll mindestens ' + soll.toFixed(1) + ')');
    t.push('(a) Vordermann kriecht: Folger fährt ein bei Heck ' + (beim === null ? '–' : beim.toFixed(1)) + ' m'); }
  // (b) Bus (12 m) vorn, Pkw dahinter, in der Ausfahrt steht 22 m hinter der Linie ein Wagen: kein Platz für beide – der Pkw bleibt an der Linie und steht nie mit dem Heck im Bogen
  { const { w, V } = weltA(122), Z = V.neu('S1_0', 22, { v: 0, klasse: 'normal', weg: [] }); bisRot(w, V); const B = V.neu('S0_0', 399.5, { v: 0, klasse: 'gross', laenge: 12, typ: 'bus', weg: [0] }), F = V.neu('S0_0', 399.5 - 12 - 2.6, { v: 0, klasse: 'normal', weg: [0] }); let imBogen = 0, busDrin = false;
    while (V.zeit < SOLL.st_umlauf + SOLL.st_gruen + 10) { w.schritt(); Z.v = 0; Z.d = 22; Z.warten = 0; B.warten = Math.min(B.warten, 1); if (B.seg !== 'S0_0') busDrin = true; if (F.v < 0.5 && (F.seg === 'B0' || (F.seg === 'S1_0' && F.d - F.l < 0))) imBogen++; }
    if (!busDrin) f.push('Fall leer: (b) der Bus fuhr nicht los'); if (imBogen) f.push('(b) hinter dem Bus blieb der Pkw mit dem Heck im Bogen stehen (' + imBogen + ' Schritte)'); t.push('(b) Bus im Pulk, Ausfahrt voll: Pkw im Bogen ' + imBogen + ' Schritte'); }
  // (c) zwei Spuren in eine Ausfahrt: der Vordermann kommt aus der Nachbarspur – das ist kein Pulk; der Folger fährt erst, wenn hinter dem Bogen Platz ist
  { const { w, V } = weltA(123, true); bisRot(w, V); const X = V.neu('S0_1', 399.5, { v: 0, klasse: 'normal', weg: [1] }); X.warten = 20; const F = V.neu('S0_0', 399.5, { v: 0, klasse: 'normal', weg: [0] }); let beim = null, stoss = 0;
    while (V.zeit < SOLL.st_umlauf + SOLL.st_gruen) { w.schritt(); stoss += stoesse(V, [X, F]); if (beim === null && F.seg === 'B0') beim = X.seg === 'S1_0' ? X.d - X.l : -99; }
    if (beim === null) f.push('Fall leer: (c) der Folger kam nicht in den Bogen'); else if (beim < 4.4 + 1.5 - 0.3) f.push('(c) Folger aus der anderen Spur fuhr ein, als das Heck des Vordermanns bei ' + beim.toFixed(1) + ' m war'); if (stoss) f.push('(c) ' + stoss + ' Berührungen');
    t.push('(c) Vordermann aus der Nachbarspur: Folger fährt ein bei Heck ' + (beim === null ? '–' : beim.toFixed(1)) + ' m'); }
  // (d) Anfrage an den Kern: in der Ausfahrt fährt ein Wagen (5 m/s, Heck 2 m hinter dem Bogen) – kam er aus derselben Spur, darf der Folger (Pulk); kam er aus der Nachbarspur, nicht (G4)
  { const { V } = weltA(124, true); V.zeit = 1; const F = V.neu('S0_0', 399.5, { v: 0, klasse: 'normal', weg: [0] }), X = V.neu('S1_0', 6.4, { v: 5, klasse: 'normal', weg: [] }); const frage = her => { X.her = her; V.koerperJetzt = new Map(); return V.darf(F, V.seg.get('S0_0')) ? 'ja' : V.grund; };
    const gleich = frage(['B0']), andere = frage(['B1']); if (gleich !== 'ja') f.push('Fall leer: (d) auch aus derselben Spur kein Pulk (' + gleich + ')'); if (andere === 'ja') f.push('(d) Pulk hinter einem aus der Nachbarspur'); t.push('(d) Pulk: aus derselben Spur ' + gleich + ', aus der Nachbarspur ' + andere); }
  // (e) Bus, Pkw, Pkw an Rot, in der Ausfahrt steht 30 m hinter der Linie ein Wagen: Platz für Bus und ersten Pkw, nicht für den zweiten – der zweite steht nie mit dem Heck im Bogen
  { const { w, V } = weltA(125), Z = V.neu('S1_0', 30, { v: 0, klasse: 'normal', weg: [] }); bisRot(w, V); const B = V.neu('S0_0', 399.5, { v: 0, klasse: 'gross', laenge: 12, typ: 'bus', weg: [0] }), P1 = V.neu('S0_0', 399.5 - 14.6, { v: 0, klasse: 'normal', weg: [0] }), F = V.neu('S0_0', 399.5 - 21.6, { v: 0, klasse: 'normal', weg: [0] }); let imBogen = 0, p1 = false;
    while (V.zeit < SOLL.st_umlauf + SOLL.st_gruen + 10) { w.schritt(); Z.v = 0; Z.d = 30; Z.warten = 0; if (P1.seg === 'S1_0') p1 = true; if (F.v < 0.5 && (F.seg === 'B0' || (F.seg === 'S1_0' && F.d - F.l < 0))) imBogen++; }
    if (!p1) f.push('Fall leer: (e) der erste Pkw kam nicht hinter den Bogen'); if (imBogen) f.push('(e) der zweite Pkw blieb mit dem Heck im Bogen stehen (' + imBogen + ' Schritte)'); t.push('(e) zwei im Pulk hinter dem Bus: zweiter im Bogen ' + imBogen + ' Schritte'); }
  pruef(P_('D12'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D13 Vordermann im Nachbarbogen (beim Ladetest B3 gefunden, 28.11.) =================
// Zwei Bögen aus derselben Spur (geradeaus und links); eine Bahn (18,1 m) ist im linken Bogen 20 m weit, ihr Heck noch 1,9 m im Bogen; ein Pkw ist im geraden Bogen 19,7 m weit (schon an ihr vorbei):
// die Bahn ist nicht sein Vordermann. Steht die Bahn mit der Nase vor ihm (Pkw bei 5 m), ist sie es (wie bisher: wer aus derselben Spur eingebogen ist, steht noch vor einem).
if (will('D13')) {
  const f = [], { gerade, kreis, verbinde } = PN;
  const N = PN.netz({ knoten: [{ art: 'rand' }, { art: 'durch' }, { art: 'rand' }, { art: 'rand' }], richtungen: [{ von: 0, nach: 1, spuren: [gerade([0, 0], [100, 0])] }, { von: 1, nach: 2, spuren: [gerade([124, 0], [300, 0])] }, { von: 1, nach: 3, spuren: [gerade([115, 15], [115, 200])] }],
    boegen: [{ knoten: 1, von: [0, 0], nach: [1, 0], p: gerade([100, 0], [124, 0]) }, { knoten: 1, von: [0, 0], nach: [2, 0], p: verbinde(kreis(100, 15, 15, -Math.PI / 2, 0)) }] });
  const { V } = welt(N, 131), T = V.neu('B1', 20, { v: 3, klasse: 'gross', laenge: 18.1, typ: 'bahn', weg: [] }), A = V.neu('B0', 19.7, { v: 0, klasse: 'normal', weg: [] });
  const r1 = V.voraus0(A); A.d = 5; const r2 = V.voraus0(A);
  if (r1.wer === T.nr) f.push('der Pkw (19,7 m im Bogen) sieht die Bahn im Nachbarbogen als Vordermann (Abstand ' + r1.gap.toFixed(1) + ' m)'); if (r2.wer !== T.nr) f.push('Fall leer: bei 5 m sieht er die Bahn nicht (' + r2.wer + ')');
  pruef(P_('D13'), !f.length, f.length ? f : ['bei 19,7 m: Vordermann ' + (r1.wer ?? 'keiner') + ', bei 5 m: die Bahn (Abstand ' + r2.gap.toFixed(1) + ' m)']);
}

// ---------- Ergebnis ----------
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
let gruen = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) gruen++; console.log('  ' + (ok ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' | ')); }
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-dynamik-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-dynamik-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-'));
  const kopie = m => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]); for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', [__filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER'));
    let rot = 0; const gr = [], z = new Array(MU.length); let i0 = 0;
    const arbeiter = async () => { while (i0 < MU.length) { const i = i0++, m = MU[i], d = kopie(m); if (!d) { z[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden'; gr.push(m[0]); continue; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : ''; if (!mm || /LÄDT NICHT/.test(o)) { z[i] = '  ✗ ' + m[0] + ' – lädt nicht'; gr.push(m[0]); } else if (r) { rot++; z[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { z[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gr.push(m[0]); } } };
    await Promise.all([arbeiter(), arbeiter()]); console.log(z.join('\n'));
    if (rot !== MU.length || rot0 !== '') gruen = Math.min(gruen, PRUEF.length - 1);
    console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gr.length ? ' (NICHT rot: ' + gr.join('; ') + ')' : '')); process.exit(gruen === PRUEF.length ? 0 : 1);
  })();
} else { console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + (NUR ? ' (Teil-Lauf, ohne Gegenproben)' : '')); process.exit(gruen === PRUEF.length ? 0 : 1); }
