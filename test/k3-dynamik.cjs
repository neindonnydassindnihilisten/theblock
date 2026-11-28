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
  'D4 Vorbeifahren über die Nachbarspur derselben Richtung'];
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
  d3_s: 40, vor_kreuzung: 12, kreuzung_frei: 15,
  // D4: zwei Spuren je Richtung (3 m), keine Gegenspur nötig
  d4_s: 40
};

// ---------- Prüfnetz: eine Straße mit Gegenrichtung, Kreuzung bei 300 m, dahinter weiter ----------
function netz(o = {}) { const { gerade } = PN, L = SOLL.strecke, y = SOLL.linie, zwei = !!o.zwei;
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
  pruef(P_('D2'), !f.length, f.length ? f.concat(t) : t);
}

// ================= D3 kein Vorbeifahren in der Schlange, an der Haltelinie, vor der Kreuzung =================
if (will('D3')) {
  const f = [], t = [];
  const szene = (art) => { const N = netz({ ampel: art !== 'kreuzung' }), { w, V, H } = welt(N, 3), L = SOLL.strecke, wagen = [];
    if (art === 'schlange') for (let k = 0; k < 3; k++) wagen.push(V.neu('S0_0', L - 0.6 - k * 7, { v: 0, klasse: 'normal', weg: [0] }));
    if (art === 'linie') wagen.push(V.neu('S0_0', L - 0.6, { v: 0, klasse: 'normal', weg: [0] }));
    if (art === 'kreuzung') { const b = V.neu('S0_0', L - SOLL.vor_kreuzung, { v: 0, klasse: 'gross', laenge: SOLL.bus_l, typ: 'bus', weg: [0] }); H.bus = b; H.d = L - SOLL.vor_kreuzung; wagen.push(b); }
    for (let i = 0; i < SOLL.steht_s * 30 + 30; i++) w.schritt();
    const A = V.neu('S0_0', L - 80, { v: 8, klasse: 'normal', weg: [0] }); let aus = null, stoss = 0, halt = false;
    for (let s = 0; s < SOLL.d3_s * 30; s++) { w.schritt(); if (!V.autos.includes(A)) break; if (A.v < 0.3) halt = true; const q = quer(kk(V, A)); if (q > 1 && aus === null) aus = s / 30; stoss += stoesse(V, [A].concat(wagen)); }
    if (!halt) f.push('Fall leer: ' + art + ' (der Pkw hielt nie)'); if (aus !== null) f.push(art + ': der Pkw scherte bei ' + aus.toFixed(1) + ' s aus'); if (stoss) f.push(art + ': ' + stoss + ' Berührungen');
    t.push(art + ': ausgeschert ' + (aus === null ? 'nie' : aus.toFixed(1) + ' s')); };
  for (const art of ['schlange', 'linie', 'kreuzung']) szene(art);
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
