// THE BLOCK – Prüfung „Straßenrennen bei Nacht“ (Spur B, Paket B9; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0754-ausbau-b; Bauzettel docs/plan/bauzettel-rennen-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b9-ausgangswert.txt. Hilfen wie test/k3-autohaendler.cjs.
// Gesamtwelt mit den Daten der Probe-Spieldatei der Spur (F58, F75), gebaut mit gesamt.js wie das Spiel. Sollwerte nur aus der eigenen Tabelle SOLL (F66); Geometrie (Kurven, Spurnetz) in eigener Rechnung.
// Aufruf: node test/k3-rennen.cjs [--ohne-gegenproben] [--nur R1,R4]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
if (!process.execArgv.some(a => a.startsWith('--max-old-space-size'))) { const r = cp.spawnSync(process.execPath, ['--max-old-space-size=4096', __filename].concat(process.argv.slice(2)), { stdio: 'inherit' }); process.exit(r.status === null ? 1 : r.status); }
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['R1 Treffpunkte', 'R2 Start', 'R3 Strecke', 'R4 Gegner', 'R5 Tore', 'R6 Sieg und Niederlage', 'R7 Abbruch', 'R8 Verkehr', 'R9 Szene', 'R10 Gleichlauf', 'R11 Langlauf', 'R12 Unberührt'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Straßenrennen B9 (test/k3-rennen.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
const AUSGANG = path.join(ROOT, 'art/karte3/ausbau-b/b9-ausgangswert.txt');
let K3, V3, GS;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); GS = require(path.join(DIR, 'gesamt.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
if (!fs.existsSync(path.join(DIR, 'rennen.js'))) {
  const z = ['Ausgangswert: src/k3/rennen.js fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !NUR && !fs.existsSync(AUSGANG)) fs.writeFileSync(AUSGANG, z.join('\n') + '\n'); process.exit(1);
}
let AK, SC, AH, RN; try { AK = require(path.join(DIR, 'autoklau.js')); SC = require(path.join(DIR, 'schaden.js')); AH = require(path.join(DIR, 'autohaendler.js')); RN = require(path.join(DIR, 'rennen.js')); } catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
process.on('uncaughtException', e => { console.log('ABBRUCH: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); if (MUT) console.log('ROT: ' + PRUEF.map(p => p.split(' ')[0]).join(',')); process.exit(MUT ? 0 : 1); });

// ---------- Sollwerte (eigene Tabelle, F66; Zahlen: Bauzettel Abschnitt 2, Wahlen W55–W58) ----------
const SOLL = {
  treffs: 3, abstand_m: 400, nacht: [21, 6], start_m: 15, steht_v: 1, einsatz: 500, gewinn: 1000, count_s: 3,
  min_m: 510, max_m: 1620, runde_m: 40, tor_m: 54, tor_tol: 1, tor_r: 12, verfahren_m: 270,
  gegner: 3, kraft: [0.9, 0.955, 1.01], start_ab: 7.2, start_je: 4.8, start_bis: 5, fehlstart_m: 3, fan_spur_m: 3.5, anfahren: 3.5, bremsen: 7, quer: 7, fenster_m: 20,
  fan_m: 21, fan_seite: 7, szene_max: 6, szene_m: 40
};
const RUNDEN = 30, TAG = 86400;
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }

// ---------- Daten und Welt ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), NETZ = D0.k3v.netz;
if (!D0.k3rn) { console.log('ROT: LÄDT NICHT – D.k3rn fehlt in der Probe'); process.exit(1); }
const TR = D0.k3rn.treffs, RICHT = new Map(NETZ.richtungen.map(r => [r.id, r]));
const lade = n => require(path.join(DIR, n + '.js'));
const MOD = () => ({ K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3, FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
  OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), WT: lade('wagentypen'), VL: lade('verkehrsleute'), PW: lade('polizeiwagen'), AK, SC, AH, RN });
// im Wagen am Treffpunkt (5 m neben dem Punkt auf der Spur), nachts 23 Uhr
function welt(o = {}) {
  const M = MOD(); if (o.ohne) M.RN = null;
  // o.ohne_stoss: ohne Verkehr ↔ Leute (B4) – der Spieler „fährt“ in R6/R11 ohne Physik die Linie ab und streift an engen Bögen geparkte Wagen; das prüft hier nichts
  const nur = ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'verkehrsleute', 'polizeiwagen', 'autoklau', 'schaden', 'autohaendler', 'rennen'].filter(n => !(o.ohne_stoss && n === 'verkehrsleute')).concat(o.dazu || []);
  const t0 = TR[o.treff ?? 0], sp = Object.assign({ tempo: 0, blick: 0 }, o.ort || { x: t0.x, y: t0.y });
  const T = GS.baue(M, JSON.parse(DSTR), { saat: o.saat ?? 51, start: (o.tag ?? 0) * TAG + (o.stunde ?? 23) * 3600, nur, messen: false, dichte: o.dichte ?? 0, leute: o.leute ?? 0, sichtbar: o.sichtbar || sicht, spieler: sp });
  T.ev = []; T.W.ereignisse.hoere(e => T.ev.push({ art: e.art, nr: e.nr, r: T.W.runde, d: e.daten || {} }));
  if (T.P) { T.W.schritt(); for (const u of T.P.einheiten) { const q = T.P.punkt_bei(sp.x + 900, sp.y + 900); T.P.stelle(u, q.r, q.d, { halt: true }); } }
  if (o.im_auto !== false) { T.auto = { id: 'R1', farbe: 2, x: sp.x, y: sp.y, a: 0, v: 0, l: 4.3, b: 1.75 }; }
  return T;
}
function motor(T) { if (!T.motor) return; const sp = T.W.spieler; if (T.auto) { sp.x = T.auto.x; sp.y = T.auto.y; } T.V.hindernisse = [{ x: sp.x, y: sp.y, r: T.auto ? 2.4 : 0.5 }]; }
function lauf(T, s, fn) { const n = Math.round(s * RUNDEN); for (let i = 0; i < n; i++) { if (fn && fn(i) === false) return i; motor(T); T.W.schritt(); } return n; }
const ev = (T, art, ab) => T.ev.filter(e => e.art === art && (ab === undefined || e.r >= ab));
const pf = dm => Math.round(dm * 100);
const geld = (T, dm, sorte) => T.G.schoepfe('sp:bar', pf(dm), sorte, 'entwickler');
const bar = T => { const b = T.G.stand('sp:bar'); return { s: b.s, w: b.w }; };
const summe = T => { let s = 0; for (const t of T.G.toepfe()) s += t.s + t.w; return s; };
// Spieler-Auto an eine Stelle setzen (und die Figur mit)
const setze = (T, x, y, v = 0) => { const w = T.auto; if (w) { w.x = x; w.y = y; w.v = v; } T.W.spieler.x = x; T.W.spieler.y = y; };
// nächster Punkt einer Linie (Abstand)
function abLinie(P, x, y) { let m = Infinity; for (let i = 1; i < P.length; i++) { const ax = P[i - 1][0], ay = P[i - 1][1], dx = P[i][0] - ax, dy = P[i][1] - ay, L = dx * dx + dy * dy; let u = L ? ((x - ax) * dx + (y - ay) * dy) / L : 0; u = Math.max(0, Math.min(1, u)); m = Math.min(m, Math.hypot(x - ax - u * dx, y - ay - u * dy)); } return m; }
// Kurvenradius am Wegpunkt i (eigene Rechnung: Richtungsänderung über ±fenster/2)
function radius(W, i) { const h = Math.round(SOLL.fenster_m / 2 / 5), A = W[Math.max(0, i - h)], B = W[i], C = W[Math.min(W.length - 1, i + h)];
  // Umkreis über die Mittelsenkrechten (eigene Rechnung)
  const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y)); if (Math.abs(d) < 1e-9) return Infinity;
  const ux = ((A.x * A.x + A.y * A.y) * (B.y - C.y) + (B.x * B.x + B.y * B.y) * (C.y - A.y) + (C.x * C.x + C.y * C.y) * (A.y - B.y)) / d, uy = ((A.x * A.x + A.y * A.y) * (C.x - B.x) + (B.x * B.x + B.y * B.y) * (A.x - C.x) + (C.x * C.x + C.y * C.y) * (B.x - A.x)) / d;
  return Math.hypot(A.x - ux, A.y - uy); }
const GEGNER = D0.k3rn.gegner.map((g, i) => ({ vmax: g.vmax_kmh / 3.6 * SOLL.kraft[i], quer: SOLL.quer * SOLL.kraft[i] }));
// Abstand zur nächsten Fahrspur (alle Spuren des Netzes, eigene Rechnung)
function spurAb(x, y) { let m = Infinity; for (const r of NETZ.richtungen) for (const sp of r.spuren) { const P = sp.p; let nah = false; for (const q of P) if (Math.abs(q[0] - x) < 200 && Math.abs(q[1] - y) < 200) { nah = true; break; } if (nah) m = Math.min(m, abLinie(P, x, y)); } return m; }
// gestartetes Rennen bis zum Ende des Countdowns
function starte(T, dm = 600) { geld(T, dm, 'w'); const r = T.RN.starte(); if (r.ok) lauf(T, SOLL.count_s + 0.1); return r; }
// der Spieler fährt die Strecke mit v m/s ab (die Lage nur, ohne Physik); fn(i) jede Runde
function fahre(T, v, max_s, fn) { const K = T.RN.kurs; let s = 0; const n = Math.round(max_s * RUNDEN);
  for (let i = 0; i < n && T.RN.phase; i++) { s += v / RUNDEN; const q = punktBei(K.weg, s); setze(T, q.x, q.y, v); if (fn && fn(i, s) === false) break; motor(T); T.W.schritt(); } return s; }
function punktBei(W, s) { if (s <= 0) return W[0]; for (let i = 1; i < W.length; i++) if (W[i].s >= s) { const u = (s - W[i - 1].s) / ((W[i].s - W[i - 1].s) || 1); return { x: W[i - 1].x + u * (W[i].x - W[i - 1].x), y: W[i - 1].y + u * (W[i].y - W[i - 1].y) }; } return W[W.length - 1]; }

// ================= R1 Treffpunkte =================
if (will('R1')) {
  const f = [], t = [];
  if (TR.length !== SOLL.treffs) f.push(TR.length + ' Treffpunkte');
  for (const q of TR) { const r = RICHT.get(q.r); if (!r || !['haupt', 'schnell'].includes(r.kl)) f.push(q.id + ': keine Hauptstraße'); else if (abLinie(r.spuren[0].p, q.x, q.y) > 1) f.push(q.id + ': nicht auf der Spur'); }
  for (let i = 0; i < TR.length; i++) for (let j = i + 1; j < TR.length; j++) { const d = Math.hypot(TR[i].x - TR[j].x, TR[i].y - TR[j].y); if (d < SOLL.abstand_m) f.push(TR[i].id + '–' + TR[j].id + ' nur ' + d.toFixed(0) + ' m'); }
  for (const [st, soll] of [[23, true], [2, true], [21, true], [5.9, true], [6, false], [12, false], [20.9, false]]) { const T = welt({ saat: 101, stunde: st }); T.W.schritt(); if (!!T.RN.aktiv() !== soll) f.push(st + ' Uhr: aktiv ' + T.RN.aktiv()); }
  if (!f.length) t.push(TR.map(q => q.id + ' (' + q.x.toFixed(0) + ', ' + q.y.toFixed(0) + ')').join(', ') + '; Hauptstraße, auf der Spur, ≥ 400 m; aktiv 21–6 Uhr');
  pruef(P_('R1'), !f.length, f.length ? f : t);
}

// ================= R2 Start =================
if (will('R2')) {
  const f = [], t = [];
  { const T = welt({ saat: 111 }); T.W.schritt(); geld(T, 700, 'w'); geld(T, 200, 's'); const s0 = summe(T), b0 = bar(T), r0 = T.W.runde; const r = T.RN.starte(); lauf(T, 0.2);
    if (!r.ok) f.push('nachts am Treffpunkt im Wagen: ' + r.grund); else { const b1 = bar(T);
      if (b0.w - b1.w !== pf(SOLL.einsatz) || b1.s !== b0.s) f.push('Einsatz: ' + (b0.w - b1.w) / 100 + ' DM schwarz, ' + (b0.s - b1.s) / 100 + ' sauber (soll 500 schwarz zuerst)');
      // die drei Gegner bringen ihre Einsätze von außerhalb mit ('auswaerts'): Kasse der Szene = 4 × 500 DM, Summe + 3 × 500
      const k = T.G.stand('npc:rennszene'); if (!k) f.push('kein Topf der Szene'); else if (k.s + k.w !== pf(4 * SOLL.einsatz)) f.push('Kasse der Szene ' + (k.s + k.w) / 100 + ' DM');
      if (summe(T) - s0 !== pf(3 * SOLL.einsatz)) f.push('Summe aller Töpfe +' + (summe(T) - s0) / 100 + ' DM statt 1 500 (Einsätze der Gegner)');
      if (!ev(T, 'rennen_start', r0).length) f.push('kein Ereignis rennen_start'); { const W0 = T.RN.kurs.weg[0]; if (Math.hypot(T.auto.x - W0.x, T.auto.y - W0.y) > 0.01) f.push('Wagen nicht an der Startlinie'); } if (T.RN.phase !== 'count') f.push('Phase ' + T.RN.phase + ' statt count');
      lauf(T, SOLL.count_s - 0.4); if (T.RN.phase !== 'count') f.push('Countdown nach 2,8 s schon vorbei'); lauf(T, 0.5); if (T.RN.phase !== 'fahrt') f.push('nach 3,3 s Phase ' + T.RN.phase);
      const g = T.RN.starte(); if (g.ok || g.grund !== 'laeuft') f.push('zweiter Start: ' + (g.ok ? 'gestartet' : g.grund));
      if (!f.length) t.push('500 DM schwarz zuerst an die Szene (dazu 3 × 500 der Gegner von außerhalb), Countdown 3 s, zweiter Start: laeuft'); } }
  const nein = (o, fn, soll, text) => { const T = welt(Object.assign({ saat: 112 }, o)); T.W.schritt(); geld(T, o.dm ?? 1000, 'w'); if (fn) fn(T); const b0 = bar(T), s0 = summe(T), r = T.RN.starte(); const b1 = bar(T);
    if (r.ok) f.push(text + ': gestartet'); else if (r.grund !== soll) f.push(text + ': ' + r.grund + ' statt ' + soll); else if (b1.s !== b0.s || b1.w !== b0.w || summe(T) !== s0 || T.RN.phase) f.push(text + ': Geld oder Rennen verändert'); else t.push(text + ': ' + soll); };
  nein({ stunde: 14 }, null, 'tag', '14 Uhr');
  nein({ im_auto: false }, null, 'zu_fuss', 'zu Fuß');
  nein({}, T => { T.auto.v = 3; }, 'faehrt', 'fährt 3 m/s');
  nein({}, T => { const q = TR[0]; setze(T, q.x + SOLL.start_m + 1, q.y); }, 'zu_weit', '16 m');
  nein({}, T => { T.P.fahndung.stufe = 1; }, 'fahndung', 'Fahndung');
  nein({}, T => { T.Q.gewahrsam = { bis: Infinity }; }, 'gewahrsam', 'Gewahrsam');
  nein({}, T => { T.Q.drin = { art: 'lackierer' }; }, 'drin', 'beim Lackierer');
  nein({}, T => { T.auto.zustand = 0; T.auto.kaputt = true; }, 'kaputt', 'Wagen kaputt');
  nein({ stunde: 5.5 }, null, 'zu_spaet', '5:30 Uhr (letzter Start vor 5)');
  nein({ dm: 0 }, T => { const b = bar(T); T.G.schoepfe('sp:bar', pf(499) - b.s - b.w, 's', 'entwickler'); }, 'zu_wenig', '499 DM');
  // ein abgelehnter Start würfelt keine Strecke: danach dieselbe Strecke wie ohne den Versuch (Gleichlauf)
  { const ref = (() => { const T = welt({ saat: 114 }); T.W.schritt(); geld(T, 600, 'w'); const r = T.RN.starte(); return r.ok ? JSON.stringify(r.kurs.segs) : null; })();
    const T = welt({ saat: 114 }); T.W.schritt(); { const B = bar(T); if (B.w) T.G.vernichte('sp:bar', B.w, 'entwickler', { wie: 'nur_schwarz' }); const B2 = bar(T); if (B2.s) T.G.vernichte('sp:bar', B2.s, 'entwickler', { wie: 'nur_sauber' }); }
    const r0 = T.RN.starte(); geld(T, 600, 'w'); const r = T.RN.starte(); if (r0.ok || r0.grund !== 'zu_wenig') f.push('ohne Geld: ' + (r0.ok ? 'gestartet' : r0.grund)); else if (!r.ok || !ref || JSON.stringify(r.kurs.segs) !== ref) f.push('nach abgelehntem Start eine andere Strecke'); else t.push('abgelehnter Start würfelt nichts'); }
  { const T = welt({ saat: 113 }); T.W.schritt(); geld(T, 1000, 'w'); const q = TR[0]; setze(T, q.x + SOLL.start_m - 1, q.y); const r = T.RN.starte(); if (!r.ok) f.push('14 m: ' + r.grund); else t.push('14 m: gestartet'); }
  pruef(P_('R2'), !f.length, f.length ? f : t);
}

// ================= R3 Strecke =================
if (will('R3')) {
  const f = [], t = [];
  const kurse = [];
  for (const [ti, saat] of [[0, 121], [1, 122], [2, 123]]) {
    const T = welt({ saat, treff: ti }); T.W.schritt(); const r = starte(T); if (!r.ok) { f.push('Treffpunkt ' + ti + ': ' + r.grund); continue; } const K = T.RN.kurs; kurse.push(K);
    // jedes Stück: Spur → Bogen → Spur (eigene Rechnung aus dem Netz), Wegpunkte auf den Linien
    const S = K.segs; for (let i = 1; i < S.length; i++) { const a = T.V.seg.get(S[i - 1]), b = T.V.seg.get(S[i]); if (!a || !b) { f.push('unbekanntes Stück ' + S[i]); break; }
      if (a.art === 'spur' && !(b.art === 'bogen' && a.raus.includes(b.b.id))) { f.push(S[i - 1] + ' → ' + S[i] + ' ist kein Bogen dieser Spur'); break; } if (a.art === 'bogen' && a.nach !== S[i]) { f.push(S[i - 1] + ' → ' + S[i] + ' ist nicht das Ziel des Bogens'); break; } }
    const linien = S.map(id => T.V.seg.get(id).L.p); let weg_ab = 0; for (const p of K.weg) { let m = Infinity; for (const P of linien) m = Math.min(m, abLinie(P, p.x, p.y)); weg_ab = Math.max(weg_ab, m); } if (weg_ab > 0.5) f.push('Wegpunkt ' + weg_ab.toFixed(2) + ' m neben dem Netz');
    for (let i = 1; i < K.weg.length; i++) if (Math.hypot(K.weg[i].x - K.weg[i - 1].x, K.weg[i].y - K.weg[i - 1].y) > 6) { f.push('Sprung im Weg'); break; }
    if (K.laenge < SOLL.min_m || K.laenge > SOLL.max_m) f.push('Länge ' + K.laenge.toFixed(0) + ' m');
    const e = K.weg[K.weg.length - 1], dz = Math.hypot(e.x - K.weg[0].x, e.y - K.weg[0].y); if (K.runde && dz > SOLL.runde_m) f.push('Runde schließt erst bei ' + dz.toFixed(0) + ' m');
    const T0 = K.tore; for (let i = 1; i < T0.length - 1; i++) if (Math.abs(T0[i].s - T0[i - 1].s - SOLL.tor_m) > SOLL.tor_tol) { f.push('Tor ' + i + ' im Abstand ' + (T0[i].s - T0[i - 1].s).toFixed(1)); break; }
    if (Math.abs(T0[0].s - SOLL.tor_m) > SOLL.tor_tol) f.push('erstes Tor bei ' + T0[0].s.toFixed(1) + ' m');
    // das letzte Stück enthält das Ziel (die Sperre reicht nicht darüber hinaus)
    { const Ls = T.V.seg.get(S[S.length - 1]).L.p; if (abLinie(Ls, e.x, e.y) > 0.5) f.push('Ziel nicht auf dem letzten Stück'); const vorl = S.length > 1 ? T.V.seg.get(S[S.length - 2]).L.p : null; if (vorl && abLinie(vorl, e.x, e.y) <= 0.01 && abLinie(Ls, e.x, e.y) > 0.01) f.push('ein Stück zu viel'); }
    // eine Gasse nur, wenn es von der Spur davor keinen anderen Weg gab (ohne Gassen, wo es geht)
    for (let i = 2; i < S.length; i++) { const x = T.V.seg.get(S[i]); if (x.art !== 'spur' || RICHT.get(x.r).kl !== 'gasse') continue; const vor = T.V.seg.get(S[i - 2]); const andere = vor.raus.map(b => T.V.seg.get('B' + b)).filter(b => b && T.V.seg.get(b.nach) && RICHT.get(T.V.seg.get(b.nach).r).kl !== 'gasse'); if (andere.length) { f.push('Gasse ' + S[i] + ' trotz anderem Weg'); break; } } if (Math.abs(T0[T0.length - 1].s - K.laenge) > 0.5) f.push('letztes Tor nicht im Ziel');
    // zweites Rennen am selben Platz: andere Strecke
    T.RN.ende(false, 'test'); lauf(T, 0.2); geld(T, 600, 'w'); setze(T, TR[ti].x, TR[ti].y); const r2 = T.RN.starte(); if (!r2.ok) f.push('zweites Rennen: ' + r2.grund); else if (JSON.stringify(T.RN.kurs.segs) === JSON.stringify(K.segs)) f.push('Treffpunkt ' + ti + ': zweite Strecke gleich der ersten');
    t.push(TR[ti].id + ': ' + (K.runde ? 'Runde' : 'Sprint') + ' ' + K.laenge.toFixed(0) + ' m, ' + K.tore.length + ' Tore, ' + S.length + ' Stücke');
  }
  // 12 Strecken (je Treffpunkt 4 Rennen hintereinander): Länge, Gassen; dazu ein erzwungener Sprint (ohne Runde: runde_m 0): das letzte Stück enthält das Ziel
  { const T = welt({ saat: 125 }); T.W.schritt(); let n = 0, lang = 0, gas = 0, Lmin = Infinity, Lmax = 0;
    if (T.RN.R.min_m !== SOLL.min_m || T.RN.R.max_m !== SOLL.max_m) f.push('Grenzen der Strecke ' + T.RN.R.min_m + '–' + T.RN.R.max_m + ' m statt 510–1 620');
    for (let ti = 0; ti < TR.length; ti++) for (let k = 0; k < 4; k++) { setze(T, TR[ti].x, TR[ti].y); geld(T, 600, 'w'); const r = T.RN.starte(); if (!r.ok) continue; n++; const K = r.kurs; Lmin = Math.min(Lmin, K.laenge); Lmax = Math.max(Lmax, K.laenge);
      if (K.laenge < SOLL.min_m - 0.5 || K.laenge > SOLL.max_m + 0.5) lang++;
      const S = K.segs; for (let i = 2; i < S.length; i++) { const x = T.V.seg.get(S[i]); if (x.art !== 'spur' || RICHT.get(x.r).kl !== 'gasse') continue; const vor = T.V.seg.get(S[i - 2]); if (vor.raus.map(b => T.V.seg.get('B' + b)).some(b => b && T.V.seg.get(b.nach) && RICHT.get(T.V.seg.get(b.nach).r).kl !== 'gasse')) { gas++; break; } }
      T.RN.ende(false, 'test'); }
    if (n < 10) f.push('nur ' + n + ' von 12 Rennen gestartet'); if (lang) f.push(lang + ' Strecken außerhalb 510–1 620 m'); if (gas) f.push(gas + ' Strecken mit Gasse trotz anderem Weg'); if (!lang && !gas && n >= 10) t.push(n + ' Strecken ' + Lmin.toFixed(0) + '–' + Lmax.toFixed(0) + ' m, ohne vermeidbare Gasse');
    T.RN.R.runde_m = 0; setze(T, TR[0].x, TR[0].y); geld(T, 600, 'w'); const r = T.RN.starte(); if (!r.ok) f.push('Sprint: ' + r.grund); else { const K = r.kurs, e = K.weg[K.weg.length - 1], S = K.segs; if (K.runde) f.push('Sprint erzwungen, aber Runde');
      if (abLinie(T.V.seg.get(S[S.length - 1]).L.p, e.x, e.y) > 0.5) f.push('Sprint: Ziel nicht auf dem letzten Stück (Sperre reicht darüber hinaus)'); else t.push('Sprint ' + K.laenge.toFixed(0) + ' m, Sperre bis zum Ziel');
      T.RN.ende(false, 'test');
      // mit verschiedenen Höchstlängen (das Ziel fällt mal in einen Bogen, mal in eine Spur): immer auf dem letzten Stück
      let falsch = 0, gez = 0; for (let mx = 560; mx <= 1600; mx += 40) { T.RN.R.max_m = mx; setze(T, TR[0].x, TR[0].y); geld(T, 600, 'w'); const q = T.RN.starte(); if (!q.ok) continue; gez++; const K2 = q.kurs, e2 = K2.weg[K2.weg.length - 1]; if (abLinie(T.V.seg.get(K2.segs[K2.segs.length - 1]).L.p, e2.x, e2.y) > 0.5) falsch++; T.RN.ende(false, 'test'); }
      T.RN.R.max_m = SOLL.max_m; if (falsch) f.push(falsch + ' von ' + gez + ' Sprints sperren über das Ziel hinaus'); else t.push(gez + ' Sprints mit 560–1 600 m: Sperre bis zum Ziel'); } }
  { const k = () => { const T = welt({ saat: 124 }); T.W.schritt(); starte(T); return JSON.stringify(T.RN.kurs && T.RN.kurs.segs); }; if (k() !== k()) f.push('gleiche Saat: andere Strecke'); else t.push('gleiche Saat: gleiche Strecke'); }
  pruef(P_('R3'), !f.length, f.length ? f : t);
}

// ================= R4 Gegner =================
if (will('R4')) {
  const f = [], t = [];
  const T = welt({ saat: 131 }); T.W.schritt(); geld(T, 600, 'w'); const r = T.RN.starte();
  if (!r.ok) f.push('Start: ' + r.grund); else {
    const K = T.RN.kurs, G = T.RN.gegner; if (G.length !== SOLL.gegner) f.push(G.length + ' Gegner');
    const ab0 = i => SOLL.start_ab + SOLL.start_je * i;
    for (let i = 0; i < G.length; i++) { const soll = GEGNER[i].vmax; if (Math.abs(G[i].vmax - soll) > 1e-9) f.push('Gegner ' + i + ': Spitze ' + G[i].vmax + ' statt ' + soll); if (Math.abs(G[i].s + ab0(i)) > 1e-6) f.push('Gegner ' + i + ': Start ' + G[i].s); }
    // aufgestellt: nicht auf dem Spieler, nicht übereinander (Befund 2)
    { const L0 = G.map(g => T.RN.lage_gegner(g)), W0 = K.weg[0]; for (let i = 0; i < L0.length; i++) { if (Math.hypot(L0[i].x - W0.x, L0[i].y - W0.y) < 5) f.push('Gegner ' + i + ' steht auf dem Spieler'); for (let j = i + 1; j < L0.length; j++) if (Math.hypot(L0[i].x - L0[j].x, L0[i].y - L0[j].y) < 4.4) f.push('Gegner ' + i + '/' + j + ' übereinander'); } }
    // Radius des Kerns an Kreisen (10, 20, 50 m) gegen die Wahrheit (Befund 1)
    for (const r0 of [10, 20, 50]) { const Wk = []; for (let k = 0; k < 40; k++) { const a = k * 5 / r0; Wk.push({ x: r0 * Math.cos(a), y: r0 * Math.sin(a), s: k * 5 }); } const rk = T.RN.radius(Wk, 10); if (Math.abs(rk - r0) > r0 * 0.05) f.push('Radius im Kreis ' + r0 + ' m: ' + rk.toFixed(1)); }
    lauf(T, SOLL.count_s - 0.2); if (G.some(g => Math.abs(g.s + ab0(G.indexOf(g))) > 1e-6)) f.push('Gegner fahren im Countdown'); lauf(T, 0.3);
    const v0 = G.map(g => g.v); let zuSchnell = 0, kurve = 0, vmaxK = 0, maxA = 0, maxB = 0; const vor = G.map(g => g.v);
    // der Spieler steht am Start (das Rennen läuft für die Gegner)
    for (let i = 0; i < 400 * RUNDEN && G.some(g => g.ziel_t === null) && T.RN.phase; i++) { motor(T); T.W.schritt(); if (!T.RN.phase) break;
      for (let j = 0; j < G.length; j++) { const g = G[j]; if (g.v > g.vmax + 1e-9) zuSchnell++; maxA = Math.max(maxA, (g.v - vor[j]) * RUNDEN); if (g.ziel_t === null) maxB = Math.max(maxB, (vor[j] - g.v) * RUNDEN); vor[j] = g.v;
        // k: der zuletzt erreichte Wegpunkt (dort gilt sein Kurventempo; vor dem nächsten bremst er gleichmäßig, siehe maxB)
        const k = Math.max(0, Math.min(K.weg.length - 1, Math.floor(g.s / 5))); const vk = Math.sqrt(GEGNER[j].quer * radius(K.weg, k)); if (g.s > 0 && g.v > vk + 0.5) { kurve++; vmaxK = Math.max(vmaxK, g.v - vk); } } }
    void v0;
    if (zuSchnell) f.push(zuSchnell + '-mal über der Spitze'); if (kurve) f.push(kurve + '-mal zu schnell in der Kurve (bis ' + vmaxK.toFixed(1) + ' m/s drüber)'); if (maxA > SOLL.anfahren + 0.01) f.push('Anfahren ' + maxA.toFixed(2) + ' m/s²'); if (maxB > SOLL.bremsen + 0.5) f.push('Bremsen ' + maxB.toFixed(2) + ' m/s² (soll höchstens 7: rechtzeitig vor der Kurve)');
    if (G.some(g => g.prof.some(v => v > g.vmax + 1e-9))) f.push('Tempo-Profil über der Spitze');
    for (const g of G) if (g.ziel_t !== null && (g.s < K.laenge - SOLL.tor_r - 1e-9 || g.s > K.laenge - SOLL.tor_r + g.vmax / RUNDEN + 1e-6)) f.push('Gegner im Ziel bei s = ' + g.s.toFixed(1) + ' (soll ' + (K.laenge - SOLL.tor_r).toFixed(1) + ', 12 m vor der Linie wie der Spieler)');
    const zt = G.map(g => g.ziel_t); if (zt.some(z => z === null)) f.push('nicht alle Gegner im Ziel (' + zt.join(', ') + ')'); else {
      for (let i = 0; i < G.length; i++) { const tmin = K.laenge / G[i].vmax, z = zt[i]; if (z < tmin || z > K.laenge / 10) f.push('Gegner ' + i + ': ' + z.toFixed(1) + ' s für ' + K.laenge.toFixed(0) + ' m (soll zwischen Länge/Spitze und Länge/10 m/s)'); }
      if (Math.max(...zt) - Math.min(...zt) < 0.5) f.push('alle Gegner gleich schnell (' + zt.map(z => z.toFixed(1)).join(' / ') + ' s): die Kraft wirkt nicht');
      if (!f.length) t.push('3 Gegner, Spitze ' + G.map(g => g.vmax.toFixed(1)).join('/') + ' m/s, Kurven ≤ √(7 · Kraft · r), Radius im Kreis richtig, im Ziel nach ' + zt.map(z => z.toFixed(0)).join('/') + ' s (' + K.laenge.toFixed(0) + ' m)'); } }
  pruef(P_('R4'), !f.length, f.length ? f : t);
}

// ================= R5 Tore =================
if (will('R5')) {
  const f = [], t = [];
  const T = welt({ saat: 141 }); T.W.schritt(); const r = starte(T);
  if (!r.ok) f.push('Start: ' + r.grund); else {
    const K = T.RN.kurs, T0 = K.tore[0], T1 = K.tore[1], T2 = K.tore[2], q = punktBei(K.weg, T0.s), n = { x: q.x - T0.x, y: q.y - T0.y };
    void n;
    // zuerst Tor 2 (Tor 1 ausgelassen): zählt nicht
    setze(T, T1.x, T1.y, 10); lauf(T, 0.1); if (T.RN.idx !== 0) f.push('ausgelassenes Tor: idx ' + T.RN.idx); else t.push('Tor 2 vor Tor 1: zählt nicht');
    // 13 m neben Tor 1: nein; 11 m: ja
    setze(T, T0.x + SOLL.tor_r + 1, T0.y, 10); lauf(T, 0.1); if (T.RN.idx !== 0) f.push('13 m: Tor gezählt'); setze(T, T0.x + SOLL.tor_r - 1, T0.y, 10); lauf(T, 0.1); if (T.RN.idx !== 1) f.push('11 m: Tor nicht gezählt (idx ' + T.RN.idx + ')'); else t.push('Tor bis 12 m');
    setze(T, T1.x, T1.y, 10); lauf(T, 0.1); setze(T, T2.x, T2.y, 10); lauf(T, 0.1); if (T.RN.idx !== 3) f.push('der Reihe nach: idx ' + T.RN.idx); else t.push('drei Tore der Reihe nach');
  }
  pruef(P_('R5'), !f.length, f.length ? f : t);
}

// ================= R6 Sieg und Niederlage =================
if (will('R6')) {
  const f = [], t = [];
  { const T = welt({ saat: 151, ohne_stoss: true }); T.W.schritt(); const r = starte(T); if (!r.ok) f.push('Start: ' + r.grund); else { const s0 = summe(T), b0 = bar(T), r0 = T.W.runde;
      fahre(T, 60, 120); lauf(T, 0.2); const E = T.RN.ergebnis;
      if (!E || !E.gewonnen || E.platz !== 1) f.push('schnell: ' + JSON.stringify(E)); else { const b1 = bar(T); if (b1.w - b0.w !== pf(SOLL.gewinn) || b1.s !== b0.s) f.push('Gewinn ' + (b1.w - b0.w) / 100 + ' DM schwarz, ' + (b1.s - b0.s) / 100 + ' sauber');
        // die Kasse ist leer, der Rest (4 × 500 − 1 000) ging mit den Gegnern: Summe − 1 000
        const k = T.G.stand('npc:rennszene'); if (k.s + k.w) f.push('Kasse der Szene nach dem Rennen ' + (k.s + k.w) / 100); if (s0 - summe(T) !== pf(4 * SOLL.einsatz - SOLL.gewinn)) f.push('Summe −' + (s0 - summe(T)) / 100 + ' statt −1 000');
        if (!ev(T, 'rennen_ende', r0).some(e => e.d.gewonnen && e.d.platz === 1)) f.push('kein Ereignis rennen_ende (gewonnen)'); else t.push('vor den Gegnern im Ziel: Platz 1, +1 000 DM Schwarzgeld'); } } }
  { const T = welt({ saat: 152, ohne_stoss: true }); T.W.schritt(); const r = starte(T); if (!r.ok) f.push('Start: ' + r.grund); else { const b0 = bar(T);
      fahre(T, 8, 600); lauf(T, 0.2); const E = T.RN.ergebnis; if (!E || E.gewonnen || E.platz !== 4 || E.grund !== 'zu_langsam') f.push('langsam: ' + JSON.stringify(E)); else if (bar(T).w !== b0.w || bar(T).s !== b0.s) f.push('verloren, aber Geld bekommen'); else t.push('alle Gegner vor ihm im Ziel: aus, Platz 4, nichts'); } }
  // knapper Einlauf: ein Gegner ist im Ziel, dann der Spieler: Platz 2, verloren; Platz im Rennen: hinter allen 4
  { const T = welt({ saat: 153, ohne_stoss: true }); T.W.schritt(); const r = starte(T); if (!r.ok) f.push('Start: ' + r.grund); else { const b0 = bar(T); lauf(T, 5); const p4 = T.RN.platz;
      lauf(T, 600, () => !T.RN.gegner.some(g => g.ziel_t !== null)); const n1 = T.RN.gegner.filter(g => g.ziel_t !== null).length, K = T.RN.kurs, Z = K.tore[K.tore.length - 1];
      T.RN.idx = K.tore.length - 1; setze(T, Z.x, Z.y, 10); lauf(T, 0.2); const E = T.RN.ergebnis;
      if (p4 !== 4) f.push('stehend hinter allen: Platz ' + p4); if (n1 !== 1) f.push('Fall: ' + n1 + ' Gegner im Ziel'); else if (!E || E.gewonnen || E.platz !== 2) f.push('knapp hinter einem: ' + JSON.stringify(E)); else if (bar(T).w !== b0.w) f.push('Platz 2 bekommt Geld'); else t.push('knapp hinter dem ersten Gegner: Platz 2, verloren; im Rennen hinten: Platz 4');
      if (T.P.fahndung.stufe) f.push('das Rennen löst eine Fahndung aus'); } }
  pruef(P_('R6'), !f.length, f.length ? f : t);
}

// ================= R7 Abbruch =================
if (will('R7')) {
  const f = [], t = [];
  const fall = (text, fn, grund) => { const T = welt({ saat: 161 }); T.W.schritt(); const r = starte(T); if (!r.ok) { f.push(text + ': Start ' + r.grund); return; } const b0 = bar(T); fn(T); lauf(T, 0.3); const E = T.RN.ergebnis;
    if (T.RN.phase) f.push(text + ': Rennen läuft weiter'); else if (!E || E.gewonnen || E.grund !== grund) f.push(text + ': ' + JSON.stringify(E)); else if (T.V.gesperrt && T.V.gesperrt.size) f.push(text + ': Sperre bleibt'); else if (T.RN.gegner.length) f.push(text + ': Gegner bleiben');
    else if (bar(T).w !== b0.w || bar(T).s !== b0.s) f.push(text + ': Geld verändert'); else t.push(text + ': ' + grund); };
  fall('280 m vom nächsten Tor', T => { const q = T.RN.kurs.tore[0]; setze(T, q.x + SOLL.verfahren_m + 10, q.y); }, 'verfahren');
  fall('ausgestiegen', T => { T.auto = null; }, 'ausgestiegen');
  fall('Wagen kaputt', T => { T.auto.zustand = 0; T.auto.kaputt = true; }, 'kaputt');
  { const T = welt({ saat: 163 }); T.W.schritt(); geld(T, 600, 'w'); const r = T.RN.starte(); if (!r.ok) f.push('Fehlstart: Start ' + r.grund); else { lauf(T, 1); const W0 = T.RN.kurs.weg[0]; setze(T, W0.x + SOLL.fehlstart_m + 1, W0.y); lauf(T, 0.2); const E = T.RN.ergebnis;
    if (T.RN.phase || !E || E.grund !== 'fehlstart') f.push('im Countdown 4 m gerollt: ' + JSON.stringify(E)); else t.push('im Countdown gerollt: fehlstart'); } }
  { const T = welt({ saat: 164 }); T.W.schritt(); geld(T, 600, 'w'); const r = T.RN.starte(); if (!r.ok) f.push('Stehen: Start ' + r.grund); else { lauf(T, 1); const W0 = T.RN.kurs.weg[0]; setze(T, W0.x + SOLL.fehlstart_m - 1, W0.y); lauf(T, 0.5); if (!T.RN.phase) f.push('2 m im Countdown: abgebrochen');
    lauf(T, 400, () => !!T.RN.phase); const E = T.RN.ergebnis; if (T.RN.phase || !E || E.grund !== 'zu_langsam' || (T.V.gesperrt && T.V.gesperrt.size)) f.push('stehen geblieben: ' + JSON.stringify(E)); else t.push('stehen geblieben: aus, wenn alle Gegner im Ziel sind'); } }
  { const T = welt({ saat: 162 }); T.W.schritt(); const r = starte(T); if (r.ok) { const q = T.RN.kurs.tore[0]; setze(T, q.x + SOLL.verfahren_m - 20, q.y); lauf(T, 0.3); if (!T.RN.phase) f.push('250 m: abgebrochen'); else t.push('250 m: läuft weiter'); } }
  pruef(P_('R7'), !f.length, f.length ? f : t);
}

// ================= R8 Verkehr =================
if (will('R8')) {
  const f = [], t = [];
  const T = welt({ saat: 171, dichte: 1, leute: 0 }); lauf(T, 20);
  // vor dem Start: Wagen auf den Richtungen einer Probe-Strecke zählen – erst nach dem Start ist die Strecke bekannt; daher: Start, dann prüfen
  const vor = new Map(T.V.autos.map(a => [a.nr, { seg: a.seg, typ: a.typ, blick: T.V.imBlick(a, p => sicht(p, T.W.spieler)) }]));
  // ein Taxi und ein Wagen des Zufallsverkehrs auf einem fernen Stück der Strecke (dieselbe Strecke wie in einer Welt mit derselben Saat): das Taxi bleibt, der andere ist fort
  const refK = (() => { const T2 = welt({ saat: 171 }); T2.W.schritt(); geld(T2, 600, 'w'); const q = T2.RN.starte(); return q.ok ? q.kurs : null; })();
  let Xt = null, Xu = null; if (refK) { const fern = refK.segs.map(id => T.V.seg.get(id)).find(x => x.art === 'spur' && x.L.l > 30 && Math.hypot(x.L.p[0][0] - TR[0].x, x.L.p[0][1] - TR[0].y) > 300);
    if (fern) { Xt = T.V.neu(fern.id, 10, { v: 0, klasse: 'taxi', typ: 'taxi', wunsch: 0 }); Xu = T.V.neu(fern.id, 24, { v: 0, klasse: 'normal', wunsch: 0 }); if (Xt) Xt.weg = []; if (Xu) Xu.weg = []; } }
  // ein Wagen im Blick auf dem ersten Stück der Strecke (25 m hinter dem Treffpunkt): bleibt
  const s0id = 'S' + TR[0].r + '_' + TR[0].i, Xb = T.V.neu(s0id, Math.min(T.V.seg.get(s0id).L.l - 1, TR[0].d + 25), { v: 0, klasse: 'normal', wunsch: 0 }); if (Xb) { Xb.weg = []; vor.set(Xb.nr, { seg: s0id, typ: null, blick: T.V.imBlick(Xb, p => sicht(p, T.W.spieler)) }); }
  geld(T, 600, 'w'); const vor2 = new Map(T.V.autos.map(a => [a.nr, { seg: a.seg, typ: a.typ, blick: T.V.imBlick(a, p => sicht(p, T.W.spieler)) }])); for (const [k, v] of vor2) vor.set(k, v);
  // geprüft wird gleich nach dem Start, vor dem nächsten Schritt (die Blase nimmt ferne Wagen sonst selbst)
  const r = T.RN.starte();
  if (!r.ok) f.push('Start: ' + r.grund); else {
    if (!Xb || !vor.get(Xb.nr).blick) f.push('Fall leer: kein Wagen im Blick auf der Strecke'); else if (!T.V.autos.includes(Xb)) f.push('Wagen im Blick auf der Strecke entfernt');
    if (!Xt || !Xu) f.push('Fall leer: kein fernes Stück der Strecke'); else { if (JSON.stringify(T.RN.kurs.segs) !== JSON.stringify(refK.segs)) f.push('Strecke anders als in der Vergleichswelt'); if (!T.V.autos.includes(Xt)) f.push('Taxi auf der Strecke entfernt'); if (T.V.autos.includes(Xu)) f.push('ungesehener Wagen auf der Strecke blieb'); }
    const K = T.RN.kurs, auf = new Set(K.segs), richt = new Set(K.segs.filter(id => T.V.seg.get(id).art === 'spur').map(id => T.V.seg.get(id).r));
    let fortU = 0, blieb = 0, fortG = 0, typB = 0, n = 0;
    for (const [nr, a] of vor) { if (!auf.has(a.seg)) continue; n++; const da = T.V.autos.some(x => x.nr === nr); if (a.typ) { if (!da) f.push('Wagen mit typ ' + a.typ + ' entfernt'); else typB++; continue; } if (a.blick) { if (da) blieb++; else fortG++; } else if (da) blieb++; else fortU++; }
    void blieb;
    if (fortG) f.push(fortG + ' Wagen im Blick entfernt');
    const nochU = T.V.autos.filter(a => !a.typ && !a.einsatz && auf.has(a.seg) && vor.has(a.nr) && !vor.get(a.nr).blick).length; if (nochU) f.push(nochU + ' ungesehene Wagen blieben auf der Strecke');
    lauf(T, SOLL.count_s + 0.1);
    if (!T.V.gesperrt || ![...richt].every(x => T.V.gesperrt.has(x))) f.push('Richtungen der Strecke nicht gesperrt');
    // 60 s: neue Wagen auf gesperrten Richtungen
    const alt = new Set(T.V.autos.map(a => a.nr)); let neuAuf = 0, neuDaneben = 0;
    lauf(T, 60, () => { for (const a of T.V.autos) if (!alt.has(a.nr)) { alt.add(a.nr); const s = T.V.seg.get(a.seg); if (s.art === 'spur' && richt.has(s.r)) neuAuf++; else neuDaneben++; } });
    if (neuAuf) f.push(neuAuf + ' neue Wagen auf der Strecke'); if (!neuDaneben) f.push('Fall leer: auch daneben keine neuen Wagen');
    t.push('Start: ' + fortU + ' ungesehene Wagen fort (von ' + n + ' auf der Strecke), Typ-Wagen bleiben (' + typB + '); 60 s: ' + neuAuf + ' neu auf der Strecke, ' + neuDaneben + ' daneben');
    T.RN.ende(false, 'test'); lauf(T, 0.2); if (T.V.gesperrt && T.V.gesperrt.size) f.push('Sperre nach dem Rennen'); else t.push('nach dem Rennen keine Sperre');
  }
  pruef(P_('R8'), !f.length, f.length ? f : t);
}

// ================= R9 Szene =================
if (will('R9')) {
  const f = [], t = [];
  // der Treffpunkt mit den meisten Bordsteinplätzen bis 40 m (damit die Höchstzahl zählt)
  // ohne Parkverbot (Plätze an Kreuzungen, B1d) – dafür eine Welt nur zum Fragen
  const T00 = welt({ saat: 180 }), vb = T00.V.belegt.verbot || (() => false);
  const nP = q => NETZ.parken.filter(p => Math.hypot(p.x - q.x, p.y - q.y) <= SOLL.szene_m && !vb(p.id)).length, TI = TR.indexOf(TR.slice().sort((a, b) => nP(b) - nP(a))[0]), TM = TR[TI];
  // der Spieler kommt von 140 m (Blick weg vom Treffpunkt): das Treffen steht schon, wenn er hinsieht (nur außer Sicht aufgebaut)
  { const T = welt({ saat: 181, treff: TI, ort: { x: TM.x + 140, y: TM.y, blick: 0 } }); T.W.schritt();
    // die geparkten Wagen am Treffpunkt fahren weg (alle Plätze bis 40 m frei) …
    for (const p of NETZ.parken) if (Math.hypot(p.x - TM.x, p.y - TM.y) <= SOLL.szene_m && T.V.belegt.get(p.id) === 'fest') T.V.belegt.delete(p.id);
    // … und einer der freien Plätze bekommt wieder einen geparkten Wagen: dort steht kein Wagen des Treffens
    const fp = NETZ.parken.filter(p => Math.hypot(p.x - TM.x, p.y - TM.y) <= SOLL.szene_m && !T.V.belegt.has(p.id) && !(T.V.belegt.verbot && T.V.belegt.verbot(p.id))).sort((a, b) => Math.hypot(a.x - TM.x, a.y - TM.y) - Math.hypot(b.x - TM.x, b.y - TM.y))[0];
    if (!fp) f.push('Fall leer: kein freier Platz'); else T.V.belegt.set(fp.id, 'fest');
    lauf(T, 2); const S = T.RN.szene.get(TM.id) || []; if (fp && S.includes(fp.id)) f.push('Treffen auf einem belegten Platz'); if (!S.length) f.push('140 m weg, außer Sicht: kein Treffen aufgebaut');
    T.W.spieler.x = TM.x + 30; T.W.spieler.blick = Math.PI; lauf(T, 1); if ((T.RN.szene.get(TM.id) || []).length !== S.length) f.push('Treffen ändert sich im Blick');
    if (!S.length) f.push('nachts am Treffpunkt kein Tuningtreffen'); if (S.length > SOLL.szene_max) f.push(S.length + ' Wagen');
    for (const id of S) { const p = NETZ.parken.find(q => q.id === id); if (!p || Math.hypot(p.x - TM.x, p.y - TM.y) > SOLL.szene_m) f.push(id + ' weiter als 40 m'); if (T.V.belegt.get(id) !== 'rennen') f.push(id + ' nicht gesperrt (' + T.V.belegt.get(id) + ')'); }
    const frei0 = NETZ.parken.filter(p => Math.hypot(p.x - TM.x, p.y - TM.y) <= SOLL.szene_m && (!T.V.belegt.has(p.id) || T.V.belegt.get(p.id) === 'rennen') && !(T.V.belegt.verbot && T.V.belegt.verbot(p.id))).length;
    if (frei0 < 2) f.push('Fall leer: nur ' + frei0 + ' freie Plätze'); if (S.length !== Math.min(SOLL.szene_max, frei0)) f.push(S.length + ' Wagen bei ' + frei0 + ' freien Plätzen'); else t.push('nachts: ' + S.length + ' Wagen am Treffpunkt (' + frei0 + ' freie Plätze bis 40 m)');
    // Rennen: Szene weg, Fans an der Strecke
    geld(T, 600, 'w'); setze(T, TM.x, TM.y); const r = T.RN.starte(); lauf(T, 0.2);
    if (!r.ok) f.push('Start: ' + r.grund); else { if ((T.RN.szene.get(TM.id) || []).length !== S.length) f.push('Treffen verschwindet beim Start im Blick');
      const F = T.RN.fans, K = T.RN.kurs; if (!F.length) f.push('keine Fans'); let schlecht = 0; for (const x of F) { let m = Infinity; for (const p of K.weg) m = Math.min(m, Math.hypot(p.x - x.x, p.y - x.y)); if (Math.abs(m - SOLL.fan_seite) > 1) schlecht++; }
      // jeder Fan 7 m neben der Strecke (wer an einer engen Ecke auf der Strecke stünde, fehlt – höchstens 15 % der Plätze)
      // erwartet (eigene Rechnung): alle 21 m beidseits 7 m, ohne die auf der Strecke (an engen Ecken) und ohne die auf einer anderen Fahrbahn
      let soll = 0; for (let s0 = SOLL.fan_m; s0 < K.laenge; s0 += SOLL.fan_m) { const a = punktBei(K.weg, s0 - 1), b = punktBei(K.weg, s0 + 1), q = punktBei(K.weg, s0), d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        for (const sg of [-1, 1]) { const x = q.x - (b.y - a.y) / d * sg * SOLL.fan_seite, y = q.y + (b.x - a.x) / d * sg * SOLL.fan_seite; if (K.weg.some(p => Math.hypot(p.x - x, p.y - y) < SOLL.fan_seite - 1)) continue; if (spurAb(x, y) < SOLL.fan_spur_m) continue; soll++; } }
      if (Math.abs(F.length - soll) > Math.max(3, soll * 0.05)) f.push(F.length + ' Fans statt ' + soll); if (schlecht) f.push(schlecht + ' Fans nicht 7 m neben der Strecke');
      { const naheSpur = F.filter(x => spurAb(x.x, x.y) < SOLL.fan_spur_m - 0.05).length; if (naheSpur) f.push(naheSpur + ' Fans auf einer Fahrbahn (näher als 3,5 m an einer Spur)'); }
      const ab = F.filter(x => x.absperr).length; if (ab < F.length * 0.3 || ab > F.length * 0.7) f.push(ab + ' Absperrautos von ' + F.length); if (!f.length) t.push(F.length + ' Fans 7 m neben der Strecke, ' + ab + ' mit Absperrauto'); } }
  // tags, außer Sicht (140 m, Rücken): keins; nachts im Blick (30 m, hinsehend): keins (wird nicht im Blick aufgebaut)
  { const T = welt({ saat: 184, treff: TI, ort: { x: TM.x + 30, y: TM.y, blick: Math.PI } }); for (const p of NETZ.parken) if (Math.hypot(p.x - TM.x, p.y - TM.y) <= SOLL.szene_m && T.V.belegt.get(p.id) === 'fest') T.V.belegt.delete(p.id); lauf(T, 2); if ((T.RN.szene.get(TM.id) || []).length) f.push('nachts im Blick aufgebaut'); else t.push('nachts im Blick: nicht aufgebaut'); }
  { const T = welt({ saat: 182, treff: TI, stunde: 14, ort: { x: TM.x + 140, y: TM.y, blick: 0 } }); for (const p of NETZ.parken) if (Math.hypot(p.x - TM.x, p.y - TM.y) <= SOLL.szene_m && T.V.belegt.get(p.id) === 'fest') T.V.belegt.delete(p.id); let je = 0; lauf(T, 2, () => { je = Math.max(je, (T.RN.szene.get(TM.id) || []).length); }); if (je) f.push('tags zwischendurch ein Treffen (' + je + ' Wagen)'); if ((T.RN.szene.get(TM.id) || []).length) f.push('tags ein Tuningtreffen'); else t.push('tags: keins'); }
  { const T = welt({ saat: 183, treff: TI, ort: { x: TM.x + 140, y: TM.y, blick: 0 } }); for (const p of NETZ.parken) if (Math.hypot(p.x - TM.x, p.y - TM.y) <= SOLL.szene_m && T.V.belegt.get(p.id) === 'fest') T.V.belegt.delete(p.id); lauf(T, 2); const S = [...(T.RN.szene.get(TM.id) || [])];
    // 6 Uhr, im Blick: bleibt
    T.W.spieler.x = TM.x + 30; T.W.spieler.blick = Math.PI; T.W.uhr.t = Math.floor(T.W.uhr.t / 86400 + 1) * 86400 + 6.2 * 3600; lauf(T, 1); if (!S.length) f.push('6 Uhr: Fall leer'); else if ((T.RN.szene.get(TM.id) || []).length !== S.length) f.push('6 Uhr im Blick: Treffen verschwindet'); else t.push('6 Uhr im Blick: bleibt');
    T.W.spieler.x += 600; lauf(T, 2); if ((T.RN.szene.get(TM.id) || []).length || S.some(id => T.V.belegt.get(id) === 'rennen')) f.push('weggefahren: Szene bleibt'); else t.push('weg: Szene abgebaut, Plätze frei'); }
  pruef(P_('R9'), !f.length, f.length ? f : t);
}

// ================= R10 Gleichlauf =================
if (will('R10')) {
  const f = [], t = [];
  // ein Sprungpunkt weit weg von allen Treffpunkten (kein Tuningtreffen)
  const BAHN = D0.orte.find(q => q.n.startsWith('Test:') && TR.every(t => Math.hypot(t.x - q.x, t.y - q.z) > 400));
  const s = o => { const T = welt(Object.assign({ saat: 191, leute: 1, dichte: 1, ort: { x: BAHN.x, y: BAHN.z }, im_auto: false }, o)); lauf(T, 40); return T.W.pruefsumme(); };
  const a = s({}), b = s({}), c = s({ ohne: true }); if (a !== b) f.push('zwei Läufe ungleich'); if (a !== c) f.push('mit Kern ' + a + ', ohne ' + c); else t.push('ohne Rennen (Bahnhof, nachts): ' + a + ' = ohne Kern');
  const s2 = () => { const T = welt({ saat: 192, dichte: 1 }); T.W.schritt(); const r = starte(T); lauf(T, 10); return [T.W.pruefsumme(), r.ok, T]; };
  const x = s2(), y = s2(); if (x[0] !== y[0]) f.push('mit Rennen: zwei Läufe ungleich'); if (!x[1]) f.push('Fall leer: kein Rennen');
  { const T = x[2], p0 = T.W.pruefsumme(); if (T.RN.gegner.length) { T.RN.gegner[0].s += 1; const p1 = T.W.pruefsumme(); T.RN.gegner[0].s -= 1; if (p1 === p0) f.push('Gegner nicht in der Prüfsumme'); else t.push('mit Rennen gleich, Gegner und Tor in der Prüfsumme'); T.RN.idx += 1; const p2 = T.W.pruefsumme(); T.RN.idx -= 1; if (p2 === p0) f.push('Tor des Spielers nicht in der Prüfsumme'); } }
  pruef(P_('R10'), !f.length, f.length ? f : t);
}

// ================= R11 Langlauf =================
if (will('R11')) {
  const f = [], t = [];
  for (const [saat, ti] of [[201, 0], [202, 1], [203, 2]]) {
    const T = welt({ saat, treff: ti, dichte: 1, leute: 1, ohne_stoss: true }); T.motor = true; T.W.schritt(); const r = starte(T); if (!r.ok) { f.push('saat ' + saat + ': ' + r.grund); continue; }
    let nan = 0; fahre(T, 20, 300, () => { for (const g of T.RN.gegner) if (!Number.isFinite(g.s) || !Number.isFinite(g.v)) nan++; });
    lauf(T, 1); const E = T.RN.ergebnis; if (!E || E.grund !== 'ziel') f.push('saat ' + saat + ': ' + JSON.stringify(E)); if (nan) f.push('saat ' + saat + ': NaN');
    if (T.V.gesperrt && T.V.gesperrt.size) f.push('saat ' + saat + ': Sperre bleibt'); if (E && E.grund === 'ziel' && !nan) t.push('saat ' + saat + ': im Ziel, Platz ' + E.platz + ', ' + E.t.toFixed(0) + ' s');
  }
  pruef(P_('R11'), !f.length, f.length ? f : t);
}

// ================= R12 Unberührt =================
if (will('R12')) {
  const f = [], crypto = require('crypto'), sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  const SHA = { 'src/k3/npc.js': '544490488bfcbbc8b83f52ada5cb22f512372c38', 'src/k3/fuss.js': 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8', 'src/k3/polizei.js': 'e919e5afa62469149576e01684e65e407ba95f77',
    'src/k3/fahren.js': '9cdb3bd8afc8222ec7219df72c096a4c6b0b4c96', 'tools/welt_motor.html': 'a933aeda99ab156f896248957b1170853621c544', 'src/k3/polizei2.js': '355ffa61b8546734affdc08a336c404b5dc07f8a',
    'src/k3/geld.js': '91d7c93a2eeef41e1ff621877716c7d5cf5d7686' };
  for (const [d, h] of Object.entries(SHA)) if (sha(d) !== h) f.push(d + ' geändert');
  for (const d of ['src/k3/verkehr.js', 'src/k3/autoklau.js', 'src/k3/schaden.js', 'src/k3/autohaendler.js', 'src/k3/rennen.js']) if (!STAND_B[d] || STAND_B[d].sha1 !== sha(d)) f.push(d + ' nicht im Stand der Spur');
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(P_('R12'), !f.length, f.length ? f : ['npc.js, polizei.js, polizei2.js, fuss.js, fahren.js, geld.js, Motor unverändert; verkehr.js, autoklau.js, schaden.js, autohaendler.js, rennen.js wie test/k3-stand-b.json']);
}

// ---------- Ergebnis ----------
let ok = 0; for (const p of PRUEF) { const g = erg.get(p) === true; if (g) ok++; log('  ' + (g ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' · ')); }
const rot = PRUEF.filter(p => erg.get(p) !== true).map(p => p.split(' ')[0]);
if (MUT) { console.log('ROT: ' + rot.join(',')); process.exit(0); }
log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen');
if (OHNE) process.exit(ok === PRUEF.length ? 0 : 1);
{
  const MU = require(path.join(ROOT, 'test/k3-rennen-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b9-'));
  const kopie = m => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]); for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', ['--max-old-space-size=3072', __filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER'));
    let rotn = 0; const gr = [], z = new Array(MU.length); let i0 = 0;
    const arbeiter = async () => { while (i0 < MU.length) { const i = i0++, m = MU[i], d = kopie(m); if (!d) { z[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden'; gr.push(m[0]); continue; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : ''; if (!mm || /LÄDT NICHT/.test(o)) { z[i] = '  ✗ ' + m[0] + ' – lädt nicht'; gr.push(m[0]); } else if (r) { rotn++; z[i] = '  ✔ ' + m[0] + ' (' + m[1] + ') – rot: ' + r; } else { z[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gr.push(m[0]); } } };
    await Promise.all([arbeiter(), arbeiter()]); console.log(z.join('\n'));
    const alle = ok === PRUEF.length && rotn === MU.length && rot0 === '';
    console.log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rotn + ' von ' + MU.length + ' rot' + (gr.length ? ' (NICHT rot: ' + gr.join('; ') + ')' : '')); process.exit(alle ? 0 : 1);
  })();
}
