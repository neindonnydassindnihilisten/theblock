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
  'D7 Fahrstile: Anteile, Abstand, Anfahren, Ungeduld', 'D8 Stau an der Ampel bildet sich und löst sich', 'D9 Dichte nach Uhrzeit (San Andreas popcycle)'];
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
  gegen_v: 13, dicht_s: 5, locker_s: 14, d2_s: 120,
  // D3: Schlange an Rot (drei Wagen, 7 m von Nase zu Nase), allein an der Haltelinie bei Rot, Bus 12 m vor der Kreuzung (hinter ihm kein Platz zum Einscheren vor der Kreuzung: 15 m)
  d3_s: 40, vor_kreuzung: 12, kreuzung_frei: 15, kurz_s: 2.5,
  // D4: zwei Spuren je Richtung (3 m), keine Gegenspur nötig
  d4_s: 40,
  // D5 (B3b): § 38 Abs. 1 StVO „sofort freie Bahn zu schaffen“. Vor dem Einsatzwagen fahren 4 Pkw (10 m/s, 25 m Abstand); er kommt mit 15 m/s von hinten. Wer ihn bis 40 m hinter sich hat,
  // fährt rechts ran (seitlich mindestens 1,2 m nach rechts) und bremst bis zum Halt – solange der Einsatzwagen neben ihm ist, höchstens 3 m/s; der Einsatzwagen fährt links versetzt (höchstens 1,0 m) vorbei; danach fahren alle weiter. Keine Berührung, auch nicht
  // mit Gegenverkehr. Alle vier überholt in höchstens 40 s.
  e_strecke: 900, e_vor: 4, e_v: 10, e_abstand: 25, e_v_einsatz: 15, e_hinten_m: 40, e_rechts_min: 1.2, e_neben_v: 3, e_links_max: 1.0, e_s: 40, e_weiter_s: 15,
  // D6 (B3b): Kreuzung mit Ampel – der Einsatzwagen hat Rot, der Querverkehr Grün (alle 4 s ein Wagen). Er ist höchstens 15 s nach dem Ankommen an der Linie über die Kreuzung;
  // keiner aus dem Querverkehr fährt in ihn; normale Wagen fahren nicht bei Rot
  // Fassung 2: alle 2 s ein Wagen im Querverkehr (vorher 4 s – dort fand der Einsatzwagen auch ohne Vorrang eine Lücke, Gegenprobe Z04 blieb grün)
  k_quer_s: 2, k_warte_max_s: 15, k_s: 60, k_vorrang_m: 50,
  // Fassung 3: der Einsatzwagen kommt mit 6 m/s (vorher 12): von 50 m bis zur Linie vergehen gut 8 s – genug Zeit, in der der Querverkehr ohne G14 neue Freigaben bekäme (Gegenprobe Z04)
  k_v_einsatz: 6,
  // D7 (B3c, re3-studie R10 „Fahrstil je Auto“; IDM-Spannen T 1,0–2,0 s, a 1,0–2,0 m/s²): vorsichtig / normal / forsch – Zeitlücke 1,6 / 1,3 / 1,0 s, Anfahren 1,2 / 1,4 / 1,8 m/s²;
  // Anteile je Klasse (Wahl W24): sonst 20 / 60 / 20 %, Chef 10 / 50 / 40, arm 30 / 60 / 10, groß 40 / 60 / 0. Gemessen: 1 200 Wagen je Klasse (Anteil höchstens 4,5 σ daneben),
  // Abstand hinter einem Vordermann (Wunsch 10 m/s) nach 60 s = (s0 + v·T) ÷ √(1 − (v/v0)⁴) ± 0,3 m mit seinem gemessenen Tempo v (IDM-Gleichgewicht, s0 2,2 m, v0 50 km/h), Anfahren auf 8 m/s: forsch < normal < vorsichtig
  stile: { vorsichtig: { T: 1.6, a: 1.2, geduld_s: 35 }, normal: { T: 1.3, a: 1.4, geduld_s: 25 }, forsch: { T: 1.0, a: 1.8, geduld_s: 15 } },
  // (d) Ungeduld ab 35 / 25 / 15 s (Bauzettel B3c): der Ungeduldige nimmt eine Lücke, die mindestens 4 m kürzer ist (Kern: Zuschlag 1,5 s × 0,6 statt × 1,0 ≈ 0,6 s ≈ 8 m bei 50 km/h)
  geduld_m: 4,
  stil_anteil: { normal: [0.2, 0.6, 0.2], chef: [0.1, 0.5, 0.4], arm: [0.3, 0.6, 0.1], gross: [0.4, 0.6, 0] }, stil_n: 1200, s0: 2.2, v0: 13.89, abstand_tol: 0.3, takt: 0.1,
  // D8: einspurige Zufahrt 400 m an einer Ampel (Umlauf 60 s, grün 20 s). Abfluss: Sättigung in der Stadt rund 1 800 Wagen je Stunde Grün (2 s Abstand); mit Anfahren und 6-m-Bogen
  // (Tempo 20 km/h) mindestens 6 in 20 s (vor B3d gemessen: 4). Zufluss alle 12 s, 240 s lang (unter der Leistung): Schlange höchstens 8, 90 s nach dem letzten Zufluss alle durch
  st_umlauf: 60, st_gruen: 20, st_zufluss_s: 12, st_dauer_s: 240, st_frei_s: 90, st_schlange_max: 8, st_je_gruen_min: 6,
  // D9: Soll der Blase je Zeitfenster (daten/belegung-sa.json) – Ist im Mittel höchstens 2,0 Autos darunter (wie V4, Wahl W5), an 2 Stellen zu 5 Uhrzeiten je 5 min
  d9_stunden: [3, 8, 13, 17, 22], d9_min: 5, d9_unter: 2.0
};

// ---------- Prüfnetz: eine Straße mit Gegenrichtung, Kreuzung bei 300 m, dahinter weiter ----------
function netz(o = {}) { const { gerade } = PN, L = o.L || SOLL.strecke, y = SOLL.linie, zwei = !!o.zwei;
  const R = [{ nach: 1, kante: 1, spuren: zwei ? [gerade([0, 0], [L, 0]), gerade([0, -y], [L, -y])] : [gerade([0, 0], [L, 0])] }, { nach: 0, kante: 1, spuren: [gerade([L, y], [0, y])] },
    { nach: 2, kante: 2, spuren: [gerade([L + 6, 0], [2 * L, 0])] }, { nach: 1, kante: 2, spuren: [gerade([2 * L, y], [L + 6, y])] }];
  const B = [{ knoten: 1, von: [0, 0], nach: [2, 0], p: gerade([L, 0], [L + 6, 0]) }, { knoten: 1, von: [3, 0], nach: [1, 0], p: gerade([L + 6, y], [L, y]) }];
  if (zwei) B.push({ knoten: 1, von: [0, 1], nach: [2, 0], p: gerade([L, -y], [L + 6, 0]) });
  return PN.netz({ knoten: [{ art: 'rand' }, { art: o.ampel ? 'kreuzung' : 'kreuzung', regel: o.ampel ? 'ampel' : 'vorfahrt' }, { art: 'rand' }], richtungen: R, boegen: B,
    phasen: o.ampel ? { 1: { umlauf: 200, versatz: 0, phasen: [{ gruen: [0, 1], von: 190, bis: 199 }], gelb: 3 } } : {} }); }
function welt(N, saat) { const w = new K3.Welt({ saat }); w.uhr.stelle(12); Object.assign(w.spieler, { x: -5000, y: -5000, blick: 0 });
  const V = new V3.Verkehr(N, { sichtbar: () => true, neuesZiel: a => { a.weg = []; a.ziel = null; } }); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  // der Halt: wie oepnv.js – nach dem Verkehr wird der Bus an seiner Stelle festgehalten, solange halten() wahr ist
  const H = { bus: null, d: 0, an: true }; w.melde_an('halt', 'folgen', { schritt() { if (H.bus && H.an && V.autos.includes(H.bus)) { H.bus.v = 0; H.bus.d = H.d; H.bus.steht = 0; H.bus.warten = 0; } } });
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
  pruef(P_('D1'), !f.length, f.length ? f : ['hielt bei ' + halt.toFixed(1) + ' s, vorbei bei ' + vorbei.toFixed(1) + ' s, neben dem Bus ' + neben.toFixed(2) + ' m seitlich und höchstens ' + (vmax_neben * 3.6).toFixed(0) + ' km/h, keine Berührung']);
}

// ================= D2 Gegenverkehr =================
if (will('D2')) {
  const f = [], t = [];
  for (const [art, abstand] of [['dicht', SOLL.dicht_s], ['locker', SOLL.locker_s]]) {
    const N = netz(), { w, V, H } = welt(N, 2), gegen = []; const bus = V.neu('S0_0', SOLL.bus_d, { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: [0] }); H.bus = bus; H.d = SOLL.bus_d;
    let A = null, vorbei = null, ausgeschert = null, stoss = 0, hart0 = 0;
    for (let s = 0; s < SOLL.d2_s * 30; s++) { const tt = s / 30;
      if (s % Math.round(abstand * 30) === 0) { const g = V.neu('S1_0', 1, { v: SOLL.gegen_v, klasse: 'normal', weg: [] }); if (g) { g.wunsch = 1; gegen.push(g); } }
      if (s === 30 * 8) { A = V.neu('S0_0', SOLL.start_d, { v: SOLL.start_v, klasse: 'normal', weg: [0] }); hart0 = V.z.harte_bremsung; }
      w.schritt(); for (const g of [...gegen]) if (V.autos.includes(g) && g.d > SOLL.strecke - 20) V.entferne(g);
      if (!A || !V.autos.includes(A)) continue; const q = quer(kk(V, A)); if (q > 1 && ausgeschert === null) ausgeschert = tt;
      if (vorbei === null && A.d - A.l > bus.d + 0.5 && Math.abs(q) < SOLL.seite_tol) vorbei = tt; stoss += stoesse(V, [A, bus].concat(gegen)); }
    const hart = V.z.harte_bremsung - hart0;
    if (!A) f.push('Fall leer: ' + art);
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
    if (art === 'halt23') { const b = V.neu('S0_0', L - 23, { v: 0, klasse: 'normal', weg: [0] }); H.bus = b; H.d = L - 23; wagen.push(b); }
    // kurz (Fassung 3): der Vordermann steht von Anfang an, der Pkw steht dicht dahinter (wartet also gleich); nach 2,5 s fährt der Vordermann weiter – vorher 20 m dahinter fahrend:
    //   der Pkw stand zu kurz, um über VB.warten_s zu kommen (Gegenprobe V07 blieb grün)
    const kurz = art === 'kurz'; let xk = null;
    if (kurz) { xk = V.neu('S0_0', 200, { v: 0, klasse: 'normal', weg: [0] }); H.bus = xk; H.d = 200; wagen.push(xk); }
    else for (let i = 0; i < SOLL.steht_s * 30 + 30; i++) w.schritt();
    const A = V.neu('S0_0', kurz ? 200 - 4.4 - 2.6 : (art === 'schlange_mitte' || art === 'halt23' ? 60 : L - 80), { v: kurz ? 0 : 8, klasse: 'normal', weg: [0] }); let aus = null, stoss = 0, halt = false;
    // Fassung 3: ausscheren darf in diesen Szenen keiner – auch nicht die Wagen der Schlange (Gegenprobe V04: dort scherte der zweite der Schlange aus, und der Pkw wartete hinter ihm)
    for (let s = 0; s < SOLL.d3_s * 30; s++) {
      if (kurz && s === Math.round(SOLL.kurz_s * 30)) H.an = false;
      w.schritt(); if (!V.autos.includes(A)) break; if (A.v < 0.3) halt = true;
      for (const x of [A].concat(wagen)) if (V.autos.includes(x) && x.seg === 'S0_0' && quer(kk(V, x)) > 1 && aus === null) aus = s / 30; stoss += stoesse(V, [A].concat(wagen)); }
    if (!halt) f.push('Fall leer: ' + art + ' (der Pkw hielt nie)'); if (aus !== null) f.push(art + ': ein Wagen scherte bei ' + aus.toFixed(1) + ' s aus'); if (stoss) f.push(art + ': ' + stoss + ' Berührungen');
    t.push(art + ': ausgeschert ' + (aus === null ? 'nie' : aus.toFixed(1) + ' s')); };
  for (const art of ['schlange', 'linie', 'kreuzung', 'schlange_mitte', 'halt23', 'kurz']) szene(art);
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
  let alle = null, stoss = 0, links = 0; const rechts = new Map(), hielt = new Map(), ueberholt = new Set();
  for (let s = 0; s < 80 * 30; s++) { w.schritt(); const t = s / 30; stoss += stoesse(V, [E, gg].concat(vorne));
    if (!V.autos.includes(E)) break; const qe = quer(kk(V, E)); links = Math.max(links, qe);
    for (const a of vorne) { if (!V.autos.includes(a)) continue; const q = quer(kk(V, a)), hinter = a.seg === E.seg && a.d > E.d && a.d - E.d < SOLL.e_hinten_m + a.l;
      if (hinter) rechts.set(a, Math.min(rechts.get(a) ?? 0, q));
      // neben dem Einsatzwagen (Nase oder Heck auf seiner Höhe): schnellstes Tempo
      if (a.seg === E.seg && a.d > E.d - E.l && a.d - a.l < E.d) hielt.set(a, Math.max(hielt.get(a) ?? 0, a.v));
      if (E.seg !== 'S0_0' || E.d - E.l > a.d) ueberholt.add(a); }
    if (alle === null && ueberholt.size === vorne.length) alle = t; }
  if (alle === null) f.push('der Einsatzwagen hat in 80 s nur ' + ueberholt.size + ' von ' + vorne.length + ' Wagen überholt'); else if (alle > SOLL.e_s) f.push('alle überholt erst nach ' + alle.toFixed(1) + ' s');
  for (const a of vorne) { const r = rechts.get(a); if (r === undefined) f.push('Fall leer: Wagen ' + a.nr + ' hatte den Einsatzwagen nie hinter sich'); else if (r > -SOLL.e_rechts_min) f.push('Wagen ' + a.nr + ' fuhr nur ' + (-r).toFixed(2) + ' m nach rechts'); if (!hielt.has(a)) f.push('Fall leer: Wagen ' + a.nr + ' war nie neben dem Einsatzwagen'); else if (hielt.get(a) > SOLL.e_neben_v) f.push('Wagen ' + a.nr + ' neben dem Einsatzwagen ' + hielt.get(a).toFixed(1) + ' m/s (Soll höchstens ' + SOLL.e_neben_v + ')'); }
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
  const quer_rot = V.z.rot_gefahren - rot0 - (V.z.einsatz_rot === undefined ? 0 : 0); if (quer_.length < 10) f.push('Fall leer: nur ' + quer_.length + ' Wagen im Querverkehr');
  if ((V.z.rot_gefahren || 0) - rot0 > 0) f.push((V.z.rot_gefahren - rot0) + ' Mal „bei Rot gefahren“ gezählt – der Einsatzwagen gehört in einen eigenen Zähler (einsatz_rot), normale Wagen fahren nie bei Rot');
  if (!V.z.einsatz_rot) f.push('der Kern zählt die Fahrt des Einsatzwagens bei Rot nicht (einsatz_rot)');
  if (neu_frei) f.push(neu_frei + ' neue Freigaben im Querverkehr, während der Einsatzwagen kam (bis ' + SOLL.k_vorrang_m + ' m vor der Linie)'); if (frei_vorher < 3) f.push('Fall leer: nur ' + frei_vorher + ' Freigaben im Querverkehr ohne Einsatzwagen');
  pruef(P_('D6'), !f.length, f.length ? f : ['an der Linie ' + an.toFixed(1) + ' s, über die Kreuzung ' + ueber.toFixed(1) + ' s, Querverkehr ' + quer_.length + ' Wagen (Freigaben ohne Einsatzwagen ' + frei_vorher + ', während er kam 0), keine Berührung, einsatz_rot ' + V.z.einsatz_rot]);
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
    for (const st of ST) { const g = SOLL.stile[st].geduld_s, vor = kleinster(st, g - 1), nach = kleinster(st, g + 1); gr[st] = { vor, nach };
      if (vor === null || nach === null) f.push('Fall leer: (d) ' + st + ' darf nie fahren (vor ' + vor + ', nach ' + nach + ')');
      else if (vor - nach < SOLL.geduld_m) f.push('(d) ' + st + ': nach ' + (g + 1) + ' s Warten nicht ungeduldiger als nach ' + (g - 1) + ' s (ab ' + vor + ' m / ' + nach + ' m)');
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
    const soll = B.z.soll / Math.max(1, B.z.n), mi = ist / r; solls.push(soll); if (soll - mi > SOLL.d9_unter) f.push(n + ' ' + h + ' Uhr: Ist ' + mi.toFixed(1) + ' statt Soll ' + soll.toFixed(1)); t.push(n + ' ' + h + ' Uhr ' + mi.toFixed(1) + '/' + soll.toFixed(1)); }
  pruef(P_('D9'), !f.length, f.length ? f.concat([t.join(', ')]) : ['Ist/Soll: ' + t.join(', ') + ' (Soll aus popcycle; nachts kaum weniger Autos – so die Daten von San Andreas)']);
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
