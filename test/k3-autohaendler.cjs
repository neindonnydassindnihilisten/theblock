// THE BLOCK – Prüfung „Autohändler, Garage, Tuning“ (Spur B, Paket B8; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0647-ausbau-b; Bauzettel docs/plan/bauzettel-autohaendler-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b8-ausgangswert.txt. Hilfen (Welt, Sicht, Plätze, Spuren) wie test/k3-schaden.cjs.
// Gesamtwelt mit den Daten der Probe-Spieldatei der Spur (F58, F75), gebaut mit gesamt.js wie das Spiel: Verkehr, Läufer, Geld, NPC I/II, Polizei I/II, B4–B7 und B8.
// Szenen je Regel (LB9), gemessen am Verhalten der Welt (Geld-Töpfe, Wagen von B6, Plätze, Schaden – LB12); Sollwerte nur aus der eigenen Tabelle SOLL (F66) und aus daten/ (eigene Rechnung).
// Aufruf: node test/k3-autohaendler.cjs [--ohne-gegenproben] [--nur H1,H9]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
// jede Szene baut eine eigene Welt aus frisch gelesenen Daten (F71); rund 10 MB je Welt (LB20) – mehr Speicher für den Lauf
if (!process.execArgv.some(a => a.startsWith('--max-old-space-size'))) { const r = cp.spawnSync(process.execPath, ['--max-old-space-size=4096', __filename].concat(process.argv.slice(2)), { stdio: 'inherit' }); process.exit(r.status === null ? 1 : r.status); }
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['H1 Angebot', 'H2 Kaufen', 'H3 Stellplatz', 'H4 Einsteigen', 'H5 Bleibt', 'H6 Holen', 'H7 Wrack', 'H8 Farbe', 'H9 Tuning', 'H10 Gleichlauf', 'H11 Langlauf', 'H12 Unberührt'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Autohändler B8 (test/k3-autohaendler.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
const AUSGANG = path.join(ROOT, 'art/karte3/ausbau-b/b8-ausgangswert.txt');
let K3, V3, GS;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); GS = require(path.join(DIR, 'gesamt.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
if (!fs.existsSync(path.join(DIR, 'autohaendler.js'))) {
  const z = ['Ausgangswert: src/k3/autohaendler.js fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !NUR && !fs.existsSync(AUSGANG)) fs.writeFileSync(AUSGANG, z.join('\n') + '\n'); process.exit(1);
}
let AK, SC, AH; try { AK = require(path.join(DIR, 'autoklau.js')); SC = require(path.join(DIR, 'schaden.js')); AH = require(path.join(DIR, 'autohaendler.js')); } catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
// ein Abbruch ist rot – in allen Prüfungen dieses Laufs
process.on('uncaughtException', e => { console.log('ABBRUCH: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); if (MUT) console.log('ROT: ' + PRUEF.map(p => p.split(' ')[0]).join(',')); process.exit(MUT ? 0 : 1); });

// ---------- Sollwerte (eigene Tabelle, F66; Zahlen: Bauzettel Abschnitt 2, Wahlen W51–W54) ----------
const SOLL = {
  pkw: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter'], max: 12, kauf_m: 40, stell_m: 60, reparatur: 0.15, auf_dm: 10, tuner_m: 30, steht_v: 1, griff_m: 1.5,
  stufen: { motor: 3, bremsen: 2, reifen: 2, panzer: 2, nitro: 1 }, faktor: { spitze: 0.07, zug: 0.14, bremse: 0.18, haftung: 0.12, lenkung: 0.07, panzer_schaden: 0.22, panzer_haltbar: 0.35, panzer_masse: 0.12 },
  k: 0.15, park_L: 4.3, park_B: 1.7, b6_max: 4
};
const PREISE = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/preise.json'), 'utf8')).preise, FZ = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/fahrzeuge.json'), 'utf8')).fahrzeuge;
// das Angebot aus den Daten, eigene Rechnung: Pkw mit Preis über im_spiel
const ANGEBOT = FZ.filter(f => f.im_spiel && PREISE.auto[f.im_spiel] !== undefined && SOLL.pkw.includes(f.klasse)).map(f => ({ modell: f.id, preis_dm: PREISE.auto[f.im_spiel], l: f.laenge_m, b: f.breite_m, m: f.masse_kg })).sort((a, b) => a.preis_dm - b.preis_dm);
const RUNDEN = 30, TAG = 86400;
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
function abstandR(px, py, x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w), lx = (px - x) * c + (py - y) * s, ly = -(px - x) * s + (py - y) * c; return Math.hypot(Math.max(0, Math.abs(lx) - L / 2), Math.max(0, Math.abs(ly) - B / 2)); }
function ecken(x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w); return [[L / 2, B / 2], [L / 2, -B / 2], [-L / 2, -B / 2], [-L / 2, B / 2]].map(([u, v]) => [x + c * u - s * v, y + s * u + c * v]); }
function ueberlappt(r1, r2) { const A = ecken(...r1), B = ecken(...r2); for (const P of [A, B]) for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0];
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity; for (const e of A) { const v = e[0] * nx + e[1] * ny; a0 = Math.min(a0, v); a1 = Math.max(a1, v); } for (const e of B) { const v = e[0] * nx + e[1] * ny; b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
  if (a1 <= b0 || b1 <= a0) return false; } return true; }
const rW = w => [w.x, w.y, w.a, w.l, w.b];

// ---------- Daten und Welt ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), NETZ = D0.k3v.netz;
if (!D0.k3ah) { console.log('ROT: LÄDT NICHT – D.k3ah fehlt in der Probe'); process.exit(1); }
const HA = D0.k3ah.haendler[0], TU = D0.k3ah.tuner[0];
const lade = n => require(path.join(DIR, n + '.js'));
const MOD = () => ({ K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3, FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
  OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), WT: lade('wagentypen'), VL: lade('verkehrsleute'), PW: lade('polizeiwagen'), AK, SC, AH });
// Spieler zu Fuß ab m östlich des Händlers (Blick nach Westen, zum Händler)
const beiHaendler = ab => ({ x: HA.x + ab, y: HA.y, blick: Math.PI });
function welt(o = {}) {
  const M = MOD(); if (o.ohne) M.AH = null;
  const nur = ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'verkehrsleute', 'polizeiwagen', 'autoklau', 'schaden', 'autohaendler'].concat(o.dazu || []);
  const sp = Object.assign({ tempo: 0 }, o.ort || beiHaendler(10)), si = o.sichtbar || sicht;
  const T = GS.baue(M, JSON.parse(DSTR), { saat: o.saat ?? 41, start: (o.tag ?? 0) * TAG + (o.stunde ?? 14) * 3600, nur, messen: false, dichte: o.dichte ?? 0, leute: o.leute ?? 0, sichtbar: si, spieler: sp });
  T.si = si; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push({ art: e.art, nr: e.nr, t: T.W.uhr.t, r: T.W.runde, x: e.x, y: e.y, d: e.daten || {} }));
  if (T.P) { T.W.schritt(); for (const u of T.P.einheiten) { const q = T.P.punkt_bei(sp.x + 900, sp.y + 900); T.P.stelle(u, q.r, q.d, { halt: true }); } }
  return T;
}
function motor(T) { if (!T.motor) return; const sp = T.W.spieler; if (T.auto) { sp.x = T.auto.x; sp.y = T.auto.y; } T.V.hindernisse = [{ x: sp.x, y: sp.y, r: T.auto ? 2.4 : 0.5 }]; }
function lauf(T, s) { const n = Math.round(s * RUNDEN); for (let i = 0; i < n; i++) { motor(T); T.W.schritt(); } return n; }
const ev = (T, art, ab) => T.ev.filter(e => e.art === art && (ab === undefined || e.r >= ab));
const pf = dm => Math.round(dm * 100);
const geld = (T, dm, sorte) => T.G.schoepfe('sp:bar', pf(dm), sorte, 'entwickler');
const bar = T => { const b = T.G.stand('sp:bar'); return { s: b.s, w: b.w }; };
const kasse = (T, id) => { const k = T.G.stand('kasse:' + id); return k ? k.s + k.w : 0; };
const summe = T => { let s = 0; for (const t of T.G.toepfe()) s += t.s + t.w; return s; };
const setze = (T, p) => { const sp = T.W.spieler; sp.x = p.x; sp.y = p.y; if (p.blick !== undefined) sp.blick = p.blick; };
const neuesAuto = (id = 'T1') => ({ id, farbe: 3, x: 0, y: 0, a: 0, v: 0, l: 4.4, b: 1.75 });
// freier Bordsteinplatz: nicht belegt, kein Parkverbot (eigene Rechnung aus Daten und Belegung)
const frei = (T, p) => !T.V.belegt.has(p.id) && !(T.V.belegt.verbot && T.V.belegt.verbot(p.id));
function stellSoll(T, aus = []) { let b = null, bd = Infinity; for (const p of NETZ.parken) { const d = Math.hypot(p.x - HA.x, p.y - HA.y); if (d > SOLL.stell_m || !frei(T, p) || aus.includes(p.id)) continue; if (d < bd || (d === bd && p.id < b.id)) { bd = d; b = p; } } return b; }
const platzVon = w => NETZ.parken.find(p => Math.hypot(p.x - w.x, p.y - w.y) < 0.05) || null;
// gekauft: der Eintrag und sein Wagen
function kaufe(T, modell, o = {}) { const r = T.AH.kaufe(modell); return r; }

// ================= H1 Angebot =================
if (will('H1')) {
  const f = [], t = [];
  const T = welt({ saat: 101 }); T.W.schritt(); const A = T.AH.angebot.map(a => ({ modell: a.modell, preis_dm: a.preis_dm }));
  const soll = ANGEBOT.map(a => ({ modell: a.modell, preis_dm: a.preis_dm }));
  if (JSON.stringify(A) !== JSON.stringify(soll)) f.push('Angebot ' + JSON.stringify(A) + ' statt ' + JSON.stringify(soll)); else t.push(A.map(a => a.modell + ' ' + a.preis_dm).join(', '));
  if (!soll.length) f.push('Fall leer: kein Angebot aus den Daten');
  for (const x of ['taxi', 'eiswagen', 'crew_schlitten', 'mofa', 'linienbus', 'streife']) if (A.some(a => a.modell === x)) f.push(x + ' im Angebot');
  // Länge und Masse am gekauften Wagen
  geld(T, 300000, 's'); setze(T, beiHaendler(10));
  for (const a of ANGEBOT) { const r = T.AH.kaufe(a.modell); if (!r || !r.ok) { f.push(a.modell + ' nicht kaufbar (' + (r && r.grund) + ')'); continue; }
    if (Math.abs(r.w.l - a.l) > 1e-9) f.push(a.modell + ': Länge ' + r.w.l + ' statt ' + a.l); if (Math.abs(r.w.b - a.b) > 1e-9) f.push(a.modell + ': Breite ' + r.w.b + ' statt ' + a.b); if (r.w.modell !== a.modell) f.push(a.modell + ': Modell ' + r.w.modell); if (r.dm !== a.preis_dm) f.push(a.modell + ': ' + r.dm + ' DM statt ' + a.preis_dm); }
  if (T.AH.kaufe('taxi').ok) f.push('Taxi kaufbar');
  pruef(P_('H1'), !f.length, f.length ? f : t.concat(['Länge, Breite (Katalog), Modell, Preis am Wagen']));
}

// ================= H2 Kaufen =================
if (will('H2')) {
  const f = [], t = [];
  { const T = welt({ saat: 111 }); T.W.schritt(); geld(T, 1000, 's'); setze(T, beiHaendler(SOLL.kauf_m - 1)); const s0 = summe(T), b0 = bar(T), k0 = kasse(T, HA.id), r0 = T.W.runde;
    const r = T.AH.kaufe('rostlaube'); lauf(T, 0.2);
    if (!r || !r.ok) f.push('39 m: nicht gekauft (' + (r && r.grund) + ')');
    else { const b1 = bar(T); if (b0.s - b1.s !== pf(900) || b1.w !== b0.w) f.push('Bargeld ' + (b0.s - b1.s) / 100 + ' DM sauber weg statt 900'); if (kasse(T, HA.id) - k0 !== pf(900)) f.push('Kasse des Händlers +' + (kasse(T, HA.id) - k0) / 100 + ' statt 900');
      if (summe(T) !== s0) f.push('Geld entstanden oder vergangen: ' + (summe(T) - s0)); if (!ev(T, 'auto_gekauft', r0).length) f.push('kein Ereignis auto_gekauft'); if (T.AH.besitz.length !== 1) f.push('Besitz ' + T.AH.besitz.length);
      t.push('39 m: gekauft, 900 DM sauber vom Bargeld in die Kasse ' + HA.id); } }
  const nein = (o, fn, soll, text) => { const T = welt(Object.assign({ saat: 112 }, o)); T.W.schritt(); if (o.dm) for (const [dm, s] of o.dm) geld(T, dm, s); else geld(T, 1000, 's'); setze(T, beiHaendler(o.ab ?? 10)); if (fn) fn(T);
    const b0 = bar(T), s0 = summe(T), r = T.AH.kaufe(o.modell || 'rostlaube'); const b1 = bar(T);
    if (r && r.ok) f.push(text + ': gekauft'); else if (r.grund !== soll) f.push(text + ': ' + r.grund + ' statt ' + soll); else if (b1.s !== b0.s || b1.w !== b0.w || summe(T) !== s0 || T.AH.besitz.length) f.push(text + ': Geld oder Besitz verändert'); else t.push(text + ': ' + soll); };
  nein({ ab: SOLL.kauf_m + 1 }, null, 'zu_weit', '41 m');
  nein({}, T => { T.auto = neuesAuto(); }, 'im_auto', 'im Wagen');
  nein({ tag: 6 }, null, 'geschlossen', 'Sonntag 14 Uhr');
  nein({ tag: 5, stunde: 14 }, null, 'geschlossen', 'Samstag 14 Uhr');
  nein({ stunde: 6.9 }, null, 'geschlossen', 'Montag 6:54');
  nein({ stunde: 18.1 }, null, 'geschlossen', 'Montag 18:06');
  nein({ dm: [[2000, 'w'], [100, 's']] }, null, 'zu_wenig', 'nur Schwarzgeld');
  nein({ modell: 'turbo_gt' }, null, 'zu_wenig', 'zu wenig sauber');
  nein({ modell: 'gibtsnicht' }, null, 'unbekannt', 'unbekanntes Modell');
  nein({}, T => { T.Q.gewahrsam = { bis: Infinity }; }, 'gewahrsam', 'im Gewahrsam (frei() wie B6, Befund 7)');
  nein({ dazu: ['wirtschaft', 'betriebe'] }, T => { const st = T.Be && T.Be.S && T.Be.S.get(HA.id); if (st) st.stand = 'pleite'; else f.push('Betriebe: Fall leer'); }, 'geschlossen', 'Händler pleite (Betriebe, Befund 10)');
  { const T = welt({ saat: 113, tag: 5, stunde: 12 }); T.W.schritt(); geld(T, 1000, 's'); setze(T, beiHaendler(10)); const r = T.AH.kaufe('rostlaube'); if (!r.ok) f.push('Samstag 12 Uhr: ' + r.grund); else t.push('Samstag 12 Uhr: offen'); }
  { const T = welt({ saat: 114 }); T.W.schritt(); geld(T, 900 * 13, 's'); setze(T, beiHaendler(10)); let n = 0; for (let i = 0; i < SOLL.max; i++) if (T.AH.kaufe('rostlaube').ok) n++; lauf(T, 0.2);
    // einer davon ein Wrack in der Garage: zählt mit (K56)
    { const e = T.AH.besitz[0]; T.auto = e.w; T.SC.stoss(26); T.auto = null; T.W.spieler.x += 500; lauf(T, 1); setze(T, beiHaendler(10)); if (!e.kaputt) f.push('voll: Fall leer (kein Wrack)'); }
    const r = T.AH.kaufe('rostlaube'); if (n !== SOLL.max) f.push('nur ' + n + ' von 12 gekauft'); else if (r.ok || r.grund !== 'voll') f.push('13. Wagen: ' + (r.ok ? 'gekauft' : r.grund)); else t.push('12 Wagen, der 13.: voll'); }
  pruef(P_('H2'), !f.length, f.length ? f : t);
}

// ================= H3 Stellplatz =================
if (will('H3')) {
  const f = [], t = [];
  const T = welt({ saat: 121 }); T.W.schritt(); geld(T, 20000, 's'); setze(T, beiHaendler(10));
  const p1 = stellSoll(T), r1 = T.AH.kaufe('rostlaube');
  // sofort gesperrt (noch vor dem nächsten Schritt: sonst kann der Verkehr den Platz in diesem Schritt als Parkziel nehmen)
  if (p1 && r1.ok && T.V.belegt.get(p1.id) !== AK.MARKE) f.push('Platz ' + p1.id + ' direkt nach dem Kauf nicht gesperrt (' + T.V.belegt.get(p1.id) + ')');
  const p2 = stellSoll(T, p1 ? [p1.id] : []), r2 = T.AH.kaufe('kiste'); lauf(T, 0.5);
  if (!p1 || !p2) f.push('Fall leer: kein freier Platz bis 60 m');
  else if (!r1.ok || !r2.ok) f.push('nicht gekauft');
  else {
    const q1 = platzVon(r1.w), q2 = platzVon(r2.w);
    if (!q1 || q1.id !== p1.id) f.push('erster Wagen auf ' + (q1 ? q1.id : 'keinem Platz') + ' statt dem nächsten freien ' + p1.id);
    if (!q2 || q2.id !== p2.id) f.push('zweiter Wagen auf ' + (q2 ? q2.id : 'keinem Platz') + ' statt ' + p2.id);
    if (q1 && q2 && q1.id === q2.id) f.push('zwei Wagen auf einem Platz');
    for (const r of [r1, r2]) { if (Math.abs(r.w.a - (platzVon(r.w) || { a: NaN }).a) > 1e-6) f.push(r.w.modell + ': Richtung nicht die des Platzes');
      for (const p of NETZ.parken) if (T.V.belegt.get(p.id) === 'fest' && Math.hypot(p.x - r.w.x, p.y - r.w.y) < 8 && ueberlappt(rW(r.w), [p.x, p.y, p.a, SOLL.park_L, SOLL.park_B])) f.push(r.w.modell + ': überlappt geparkten Wagen ' + p.id); }
    for (const q of [q1, q2]) if (q && (T.V.belegt.get(q.id) === 'fest' || !T.V.belegt.has(q.id))) f.push('Platz ' + q.id + ' nach dem Kauf nicht gesperrt (' + T.V.belegt.get(q.id) + ')');
    if (q1 && q2) t.push(p1.id + ' (' + Math.hypot(p1.x - HA.x, p1.y - HA.y).toFixed(1) + ' m), ' + p2.id + ' (' + Math.hypot(p2.x - HA.x, p2.y - HA.y).toFixed(1) + ' m), gesperrt');
  }
  // im Wagen: der Platz wird nicht auf einen belegten gelegt, auch wenn der nächste belegt wird (alle bis auf einen sperren)
  { const T2 = welt({ saat: 122 }); T2.W.schritt(); geld(T2, 2000, 's'); setze(T2, beiHaendler(10)); const fr = NETZ.parken.filter(p => Math.hypot(p.x - HA.x, p.y - HA.y) <= SOLL.stell_m && frei(T2, p)).sort((a, b) => Math.hypot(a.x - HA.x, a.y - HA.y) - Math.hypot(b.x - HA.x, b.y - HA.y));
    if (fr.length < 2) f.push('Fall leer: weniger als 2 freie Plätze'); else { const letzter = fr[fr.length - 1]; for (const p of fr.slice(0, -1)) T2.V.belegt.set(p.id, 'fest'); const r = T2.AH.kaufe('rostlaube'); const q = r.ok ? platzVon(r.w) : null;
      if (!q || q.id !== letzter.id) f.push('alle bis auf ' + letzter.id + ' belegt: Wagen auf ' + (q ? q.id : r.grund)); else t.push('alle belegt bis auf einen (' + Math.hypot(letzter.x - HA.x, letzter.y - HA.y).toFixed(1) + ' m): dort');
      T2.V.belegt.set(letzter.id, 'fest'); const r2 = T2.AH.kaufe('rostlaube'); if (r2.ok) f.push('kein Platz frei: trotzdem gekauft'); else if (r2.grund !== 'kein_platz') f.push('kein Platz frei: ' + r2.grund); else t.push('kein Platz frei: kein_platz, nichts bezahlt'); } }
  // Parkverbot: der nächste freie Platz liegt im Parkverbot – dann der übernächste
  { const T3 = welt({ saat: 123 }); T3.W.schritt(); geld(T3, 2000, 's'); setze(T3, beiHaendler(10)); const q0 = stellSoll(T3), v0 = T3.V.belegt.verbot;
    if (!q0 || !v0) f.push('Fall leer: kein Platz oder kein Parkverbot'); else { T3.V.belegt.verbot = id => id === q0.id || v0(id); const q1 = stellSoll(T3), r = T3.AH.kaufe('rostlaube'), q = r.ok ? platzVon(r.w) : null;
      if (!q || !q1 || q.id !== q1.id) f.push('Parkverbot auf ' + q0.id + ': Wagen auf ' + (q ? q.id : r.grund) + ' statt ' + (q1 && q1.id)); else t.push('Parkverbot am nächsten: der übernächste (' + q.id + ')'); } }
  pruef(P_('H3'), !f.length, f.length ? f : t);
}

// ================= H4 Einsteigen =================
if (will('H4')) {
  const f = [], t = [];
  const T = welt({ saat: 131, leute: 1 }); T.W.schritt(); geld(T, 1000, 's'); setze(T, beiHaendler(10)); const r = T.AH.kaufe('rostlaube'); lauf(T, 2);
  if (!r.ok) f.push('nicht gekauft'); else {
    const w = r.w, sp = T.W.spieler; sp.x = w.x - Math.sin(w.a) * (w.b / 2 + 1.0); sp.y = w.y + Math.cos(w.a) * (w.b / 2 + 1.0);
    if (abstandR(sp.x, sp.y, w.x, w.y, w.a, w.l, w.b) > SOLL.griff_m) { sp.x = w.x + Math.sin(w.a) * (w.b / 2 + 1.0); sp.y = w.y - Math.cos(w.a) * (w.b / 2 + 1.0); }
    const r0 = T.W.runde, nT = T.P ? T.P.taten.size : 0, v = T.AK.versuche(); lauf(T, 1);
    if (!v || !v.ok || v.art !== 'eigen') f.push('F neben dem eigenen Wagen: ' + JSON.stringify(v)); else if (T.auto !== w) f.push('T.auto ist nicht der eigene Wagen'); else t.push('F: eigen, eingestiegen ohne Dauer');
    for (const a of ['auto_aufbruch', 'auto_raub', 'auto_alarm', 'auto_geklaut']) if (ev(T, a, r0).length) f.push('Ereignis ' + a + ' beim eigenen Wagen');
    if (T.P && T.P.taten.size !== nT) f.push('Tat beim Einsteigen'); else t.push('keine Tat, kein Alarm');
  }
  pruef(P_('H4'), !f.length, f.length ? f : t);
}

// ================= H5 Bleibt =================
if (will('H5')) {
  const f = [], t = [];
  const T = welt({ saat: 141 }); T.W.schritt(); geld(T, 9000, 's'); setze(T, beiHaendler(10)); const W = []; for (let i = 0; i < 5; i++) { const r = T.AH.kaufe('rostlaube'); if (r.ok) W.push(r.w); } lauf(T, 1);
  if (W.length !== 5) f.push('nur ' + W.length + ' gekauft');
  // vier fremde stehengelassene Wagen (B6) 100 m hinter dem Spieler (außer Sicht, näher als 250 m)
  // Spieler 130 m östlich, Blick nach Osten: die eigenen Wagen (am Händler) und die fremden (100 m hinter ihm) sind außer Sicht (K27)
  const sp = T.W.spieler; sp.x = HA.x + 130; sp.y = HA.y; sp.blick = 0; if (W.some(w => T.si(w, sp))) f.push('Fall: eigener Wagen im Blick'); const fremd = []; for (let i = 0; i < SOLL.b6_max; i++) { const w = { id: 'GX' + i, x: sp.x - 100, y: sp.y + 8 * i, a: Math.PI / 2, v: 0, l: 4.3, b: 1.7, farbe: 0, herkunft: 'park', t: 0, taten: [], merkmal: null, gesucht: false, anzeige_t: null, erkannt: -Infinity, nr: null, geist: null, ruhe: 0 }; T.AK.wagen.push(w); fremd.push(w); }
  lauf(T, 2); const fr = fremd.filter(w => T.AK.wagen.includes(w)).length, ei = W.filter(w => T.AK.wagen.includes(w)).length;
  if (fr !== SOLL.b6_max) f.push('B6 hält ' + fr + ' fremde statt ' + SOLL.b6_max + ' (eigene zählen mit)'); if (ei !== W.length) f.push('eigene in B6: ' + ei + ' von ' + W.length);
  { const w = { id: 'GX9', x: sp.x - 100, y: sp.y + 40, a: Math.PI / 2, v: 0, l: 4.3, b: 1.7, farbe: 0, herkunft: 'park', t: 0, taten: [], merkmal: null, gesucht: false, anzeige_t: null, erkannt: -Infinity, nr: null, geist: null, ruhe: 0 }; T.AK.wagen.push(w); lauf(T, 1);
    const n = T.AK.wagen.filter(x => !W.includes(x)).length; if (n !== SOLL.b6_max) f.push('fünfter fremder: B6 hält ' + n + ' fremde'); else t.push('B6: höchstens 4 fremde, die 5 eigenen zählen nicht'); }
  // 400 m weg, außer Sicht, 10 Spielminuten
  sp.x += 400; sp.y += 50; lauf(T, 20); const da = W.filter(w => T.AK.wagen.includes(w)).length;
  if (da !== W.length) f.push('400 m weg: ' + (W.length - da) + ' eigene fort'); else t.push('400 m weg, 10 Spielminuten: alle 5 eigenen da');
  if (W.some(w => w.gesucht || w.anzeige_t !== null)) f.push('eigener Wagen gesucht oder angezeigt'); else t.push('nie gesucht');
  if (T.AH.besitz.some(e => !e.kaputt && !T.AK.wagen.includes(e.w))) f.push('Besitz zeigt auf einen Wagen, den B6 nicht mehr hat');
  pruef(P_('H5'), !f.length, f.length ? f : t);
}

// ================= H6 Holen =================
if (will('H6')) {
  const f = [], t = [];
  const T = welt({ saat: 151 }); T.W.schritt(); geld(T, 2000, 's'); setze(T, beiHaendler(10)); const r = T.AH.kaufe('rostlaube'); lauf(T, 0.5);
  if (!r.ok) f.push('nicht gekauft'); else {
    const w = r.w, e = T.AH.besitz[0];
    // steht er schon am Händler, bleibt er beim Holen stehen (kein Sprung im Blick, Befund 9)
    { const x0 = w.x, y0 = w.y, h0 = T.AH.hole(e.id); if (!h0.ok || Math.hypot(w.x - x0, w.y - y0) > 0.01) f.push('steht am Händler: Holen ' + (h0.ok ? 'versetzt ihn ' + Math.hypot(w.x - x0, w.y - y0).toFixed(1) + ' m' : h0.grund)); else t.push('steht am Händler: bleibt stehen'); }
    w.tuning.bremsen = 2; T.auto = w; w.x += 300; w.y += 40; setze(T, { x: w.x, y: w.y }); lauf(T, 0.5); w.zustand = 70; T.auto = null; lauf(T, 1);
    const alt = { x: w.x, y: w.y }; setze(T, beiHaendler(10)); lauf(T, 0.5); const b0 = bar(T), r0 = T.W.runde;
    const h = T.AH.hole(e.id); lauf(T, 0.5);
    if (!h || !h.ok) f.push('Holen: ' + (h && h.grund)); else {
      if (h.dm !== 0 || bar(T).s !== b0.s) f.push('Holen kostet ' + h.dm + ' DM'); if (Math.hypot(w.x - alt.x, w.y - alt.y) < 1) f.push('Wagen steht noch am alten Ort');
      const q = platzVon(w); if (!q || Math.hypot(q.x - HA.x, q.y - HA.y) > SOLL.stell_m) f.push('nach dem Holen nicht auf einem Platz bis 60 m');
      if (T.AK.wagen.filter(x => x === w).length !== 1) f.push('Wagen ' + T.AK.wagen.filter(x => x === w).length + '-mal in B6'); if (T.AK.wagen.some(x => x !== w && Math.hypot(x.x - alt.x, x.y - alt.y) < 1)) f.push('am alten Ort steht noch ein Wagen');
      if (w.zustand !== 70) f.push('Zustand nach dem Holen ' + w.zustand); if (w.tuning.bremsen !== 2) f.push('Tuning nach dem Holen weg (K58)'); if (!ev(T, 'auto_geholt', r0).length) f.push('kein Ereignis auto_geholt');
      if (!f.length) t.push('300 m weg gelassen, geholt: am Stellplatz, 0 DM, Zustand 70 % und Tuning bleiben'); }
    T.auto = w; const h2 = T.AH.hole(e.id); if (h2.ok || h2.grund !== 'drin') f.push('drin: ' + (h2.ok ? 'geholt' : h2.grund)); else t.push('drin: nein'); T.auto = null;
    setze(T, beiHaendler(SOLL.kauf_m + 2)); const h3 = T.AH.hole(e.id); if (h3.ok || h3.grund !== 'zu_weit') f.push('42 m: ' + (h3.ok ? 'geholt' : h3.grund)); else t.push('42 m: zu_weit');
    setze(T, beiHaendler(10)); if (T.AH.hole('E999').ok) f.push('unbekannter Eintrag geholt');
    T.Q.gewahrsam = { bis: Infinity }; { const hg = T.AH.hole(e.id); if (hg.ok || hg.grund !== 'gewahrsam') f.push('im Gewahrsam: ' + (hg.ok ? 'geholt' : hg.grund)); else t.push('im Gewahrsam: nein'); } T.Q.gewahrsam = null;
    // anderswo im Blick: springt nicht (im_blick); außer Sicht: geholt
    T.auto = w; w.x = HA.x + 120; w.y = HA.y; setze(T, { x: w.x, y: w.y }); lauf(T, 0.3); T.auto = null; setze(T, Object.assign(beiHaendler(10), { blick: 0 })); lauf(T, 0.3);
    { const x0 = w.x, hb = T.AH.hole(e.id); if (!T.AK.imBlick(w)) f.push('im Blick: Fall leer'); else if (hb.ok || hb.grund !== 'im_blick') f.push('110 m im Blick: ' + (hb.ok ? 'geholt' : hb.grund)); else if (w.x !== x0) f.push('im Blick versetzt'); else t.push('anderswo im Blick: im_blick'); }
    // kein freier Platz am Händler: kein_platz (K05)
    setze(T, beiHaendler(10)); for (const p of NETZ.parken) if (Math.hypot(p.x - HA.x, p.y - HA.y) <= SOLL.stell_m + 1 && frei(T, p)) T.V.belegt.set(p.id, 'fest');
    { const hk = T.AH.hole(e.id); if (hk.ok || hk.grund !== 'kein_platz') f.push('kein Platz frei: ' + (hk.ok ? 'geholt' : hk.grund)); else t.push('kein Platz frei: kein_platz'); }
  }
  // auf der Spur gelassen: dort ein stehender Wagen im Verkehr (B6) – nach dem Holen ist er dort fort (zweiter Fall: Geist)
  { const T3 = welt({ saat: 153 }); T3.W.schritt(); geld(T3, 2000, 's'); setze(T3, beiHaendler(10)); const r3 = T3.AH.kaufe('rostlaube'); lauf(T3, 0.3);
    let sg = null, bd = Infinity; for (const s2 of T3.V.seg.values()) { if (s2.art !== 'spur' || s2.L.l < 40 || s2.autos.length) continue; const q = V3.lage(s2.L, 20), d = Math.hypot(q.x - HA.x, q.y - HA.y); if (d >= 300 && d < bd) { bd = d; sg = s2; } }   // außer Sicht vom Händler
    if (!r3.ok || !sg) f.push('Geist: Fall leer'); else { const w = r3.w, q = V3.lage(sg.L, 20), q2 = V3.lage(sg.L, 20.5); T3.auto = w; w.x = q.x; w.y = q.y; w.a = Math.atan2(q2.y - q.y, q2.x - q.x); w.v = 0; setze(T3, { x: w.x, y: w.y }); lauf(T3, 0.3); T3.auto = null; T3.W.spieler.x += 3; lauf(T3, 2);
      const g = w.geist; if (!g) f.push('Geist: auf der Spur kein stehender Wagen im Verkehr'); else { setze(T3, beiHaendler(10)); const h = T3.AH.hole(T3.AH.besitz[0].id); lauf(T3, 0.3);
        if (!h.ok) f.push('Geist: Holen ' + h.grund); else if (T3.V.autos.includes(g) || w.geist) f.push('Geist: nach dem Holen steht er noch im Verkehr'); else t.push('auf der Spur gelassen (stehender Wagen im Verkehr), geholt: dort fort'); } } }
  { const T2 = welt({ saat: 152, tag: 6 }); T2.W.schritt(); geld(T2, 2000, 's'); T2.W.uhr.t = 0 * TAG + 14 * 3600; setze(T2, beiHaendler(10)); const r2 = T2.AH.kaufe('rostlaube'); T2.W.uhr.t = 6 * TAG + 14 * 3600; lauf(T2, 0.2);
    const h = r2.ok ? T2.AH.hole(T2.AH.besitz[0].id) : null; if (!h) f.push('Sonntag: Fall leer'); else if (h.ok || h.grund !== 'geschlossen') f.push('Sonntag: ' + (h.ok ? 'geholt' : h.grund)); else t.push('Sonntag: geschlossen'); }
  pruef(P_('H6'), !f.length, f.length ? f : t);
}

// ================= H7 Wrack =================
if (will('H7')) {
  const f = [], t = [];
  const sollDm = Math.round(900 * SOLL.reparatur / SOLL.auf_dm) * SOLL.auf_dm;
  const T = welt({ saat: 161 }); T.W.schritt(); geld(T, 8000, 's'); setze(T, beiHaendler(10)); const r = T.AH.kaufe('rostlaube'); const r1 = T.AH.kaufe('kiste'); lauf(T, 0.5);
  if (!r.ok || !r1.ok) f.push('nicht gekauft'); else {
    const w = r.w, e = T.AH.besitz[0], w1 = r1.w; w.tuning.motor = 1;
    // ein beschädigter (50 %) eigener Wagen außer Sicht bleibt (K19); der andere wird ein Wrack (0 %)
    w1.zustand = 50; T.auto = w; T.SC.stoss(26); lauf(T, 0.2); T.auto = null; if ((w.zustand ?? 100) > 0) f.push('Fall leer: Wagen nicht kaputt (' + w.zustand + ')');
    const sp = T.W.spieler; sp.x = w.x + 10; sp.y = w.y; sp.blick = Math.PI; lauf(T, 5); if (!T.AK.wagen.includes(w)) f.push('Wrack im Blick fort'); else t.push('Wrack im Blick bleibt (5 s)');
    // nah, aber außer Sicht: 70 m weg, Rücken zum Wrack (K47)
    const r0 = T.W.runde; sp.x = w.x + 70; sp.y = w.y; sp.blick = 0; lauf(T, 1);
    if (T.AK.wagen.includes(w)) f.push('Wrack 70 m weg außer Sicht nach 1 s noch da'); else if (!e.kaputt) f.push('Eintrag nicht kaputt'); else if (!ev(T, 'auto_abgeschleppt', r0).length) f.push('kein Ereignis auto_abgeschleppt'); else t.push('70 m weg, außer Sicht: abgeschleppt, in der Garage kaputt');
    sp.x += 400; lauf(T, 3); if (!T.AK.wagen.includes(w1) || T.AH.besitz[1].kaputt) f.push('beschädigter Wagen (50 %) außer Sicht fort'); else t.push('beschädigt (50 %) außer Sicht: bleibt');
    // bezahlt wird mit Bargeld, Schwarzgeld zuerst (wie B7; W52 Fassung 2)
    setze(T, beiHaendler(10)); { const b = bar(T); if (b.s) T.G.buche('sp:bar', 'kasse:' + HA.id, b.s, 'test', { wie: 'nur_sauber' }); } geld(T, sollDm - 10, 'w');
    const h0 = T.AH.hole(e.id); if (h0.ok || h0.grund !== 'zu_wenig') f.push('kaputt, ' + (sollDm - 10) + ' DM: ' + (h0.ok ? 'geholt' : h0.grund)); else t.push((sollDm - 10) + ' DM: zu_wenig');
    geld(T, 1000, 'w'); geld(T, 1000, 's'); const b1 = bar(T), k1 = kasse(T, HA.id); const h = T.AH.hole(e.id); lauf(T, 0.3);
    if (!h.ok) f.push('kaputt holen: ' + h.grund); else {
      if (h.dm !== sollDm) f.push('Reparatur ' + h.dm + ' DM statt ' + sollDm); if (b1.w - bar(T).w !== pf(sollDm) || bar(T).s !== b1.s) f.push('bezahlt ' + (b1.w - bar(T).w) / 100 + ' DM schwarz, ' + (b1.s - bar(T).s) / 100 + ' sauber (soll schwarz zuerst)'); if (kasse(T, HA.id) - k1 !== pf(sollDm)) f.push('Kasse +' + (kasse(T, HA.id) - k1) / 100);
      const w2 = e.w; if (!w2 || !T.AK.wagen.includes(w2)) f.push('nach dem Holen kein Wagen'); else { if ((w2.zustand ?? 100) !== 100 || w2.kaputt) f.push('nach dem Holen ' + w2.zustand + ' %'); if (e.kaputt) f.push('Eintrag noch kaputt'); const q = platzVon(w2); if (!q) f.push('nicht auf einem Platz'); if ((w2.tuning || {}).motor !== 1) f.push('Tuning nach der Reparatur weg (K60)'); }
      if (!f.length) t.push('repariert und geholt: ' + sollDm + ' DM (15 % von 900, auf 10 DM), Schwarzgeld zuerst, 100 %, Tuning bleibt'); }
  }
  // Wrack, das noch beim Händler im Blick steht: Holen repariert es für 15 % (Befund 8)
  { const T3 = welt({ saat: 163 }); T3.W.schritt(); geld(T3, 2000, 's'); setze(T3, beiHaendler(10)); const r3 = T3.AH.kaufe('rostlaube'); lauf(T3, 0.3);
    if (!r3.ok) f.push('Wrack im Blick: Fall leer'); else { const w = r3.w; T3.auto = w; T3.SC.stoss(26); T3.auto = null; setze(T3, beiHaendler(10)); lauf(T3, 1); const im = T3.AK.imBlick(w), h = T3.AH.hole(T3.AH.besitz[0].id);
      if (!im) f.push('Wrack im Blick: Fall leer (nicht im Blick)'); else if (!h.ok || h.dm !== sollDm || (w.zustand ?? 100) !== 100) f.push('Wrack im Blick holen: ' + (h.ok ? h.dm + ' DM, ' + w.zustand + ' %' : h.grund)); else t.push('Wrack im Blick am Händler: ' + sollDm + ' DM, repariert'); } }
  { const T2 = welt({ saat: 162 }); T2.W.schritt(); geld(T2, 200000, 's'); setze(T2, beiHaendler(10)); const r2 = T2.AH.kaufe('turbo_gt'); if (r2.ok) { const e = T2.AH.besitz[0]; T2.auto = r2.w; T2.SC.stoss(40); T2.auto = null; T2.W.spieler.x += 500; lauf(T2, 1); setze(T2, beiHaendler(10));
      const h = T2.AH.hole(e.id), soll = Math.round(125000 * SOLL.reparatur / SOLL.auf_dm) * SOLL.auf_dm; if (!h.ok || h.dm !== soll) f.push('Turbo GT kaputt: ' + (h.ok ? h.dm : h.grund) + ' statt ' + soll); else t.push('Turbo GT: ' + soll + ' DM'); } else f.push('Turbo GT nicht gekauft'); }
  pruef(P_('H7'), !f.length, f.length ? f : t);
}

// ================= H8 Farbe =================
if (will('H8')) {
  const f = [], t = [];
  const T = welt({ saat: 171 }); T.W.schritt(); geld(T, 2000, 's'); setze(T, beiHaendler(10)); const r = T.AH.kaufe('rostlaube'); lauf(T, 0.5);
  if (!r.ok) f.push('nicht gekauft'); else {
    const w = r.w, e = T.AH.besitz[0], f0 = w.farbe, neu = (f0 + 3) % 10; T.auto = w;
    if (!T.Q || typeof T.Q.lackiere !== 'function') f.push('Polizei II ohne lackiere'); else T.Q.lackiere(neu, w.id);
    if (w.farbe !== neu) f.push('Lackierer: Farbe ' + w.farbe + ' statt ' + neu);
    w.x += 200; setze(T, { x: w.x, y: w.y }); lauf(T, 0.3); T.auto = null; lauf(T, 0.5); setze(T, beiHaendler(10)); const h = T.AH.hole(e.id); lauf(T, 0.2);
    if (!h.ok) f.push('Holen: ' + h.grund); else if (e.w.farbe !== neu) f.push('nach dem Holen Farbe ' + e.w.farbe + ' statt ' + neu); else t.push('Farbe ' + f0 + ' → ' + neu + ' (Lackierer) bleibt nach dem Holen');
    // nach Totalschaden und Reparatur: dieselbe Farbe
    T.auto = e.w; T.SC.stoss(26); T.auto = null; T.W.spieler.x += 500; lauf(T, 1); setze(T, beiHaendler(10)); const h2 = T.AH.hole(e.id); lauf(T, 0.2);
    if (!h2.ok) f.push('kaputt holen: ' + h2.grund); else if (e.w.farbe !== neu) f.push('nach der Reparatur Farbe ' + e.w.farbe); else t.push('auch nach der Reparatur');
  }
  pruef(P_('H8'), !f.length, f.length ? f : t);
}

// ================= H9 Tuning =================
if (will('H9')) {
  const f = [], t = [];
  const beiTuner = (T, w, ab) => { w.x = TU.x + ab; w.y = TU.y; w.a = 0; w.v = 0; setze(T, { x: w.x, y: w.y }); };
  const T = welt({ saat: 181, ort: { x: TU.x + 10, y: TU.y, blick: Math.PI } }); T.W.schritt(); geld(T, 2000, 's');
  // gekauft am Händler (Spieler hin und zurück)
  setze(T, beiHaendler(10)); const r = T.AH.kaufe('rostlaube'); lauf(T, 0.3);
  if (!r.ok) f.push('nicht gekauft'); else {
    const w = r.w; T.auto = w; beiTuner(T, w, 10); lauf(T, 0.2); geld(T, 30000, 'w');
    const P = PREISE.tuning, reihe = [['motor', 0], ['motor', 1], ['motor', 2], ['bremsen', 0], ['bremsen', 1], ['reifen', 0], ['reifen', 1], ['panzer', 0], ['nitro', 0]];
    for (const [art, i] of reihe) { const b0 = bar(T), k0 = kasse(T, TU.id), x = T.AH.tune(art); const b1 = bar(T);
      if (!x.ok) { f.push(art + ' ' + (i + 1) + ': ' + x.grund); continue; } if (x.stufe !== i + 1) f.push(art + ': Stufe ' + x.stufe + ' statt ' + (i + 1)); if (x.dm !== P[art][i]) f.push(art + ' ' + (i + 1) + ': ' + x.dm + ' DM statt ' + P[art][i]);
      if ((b0.s + b0.w) - (b1.s + b1.w) !== pf(P[art][i]) || kasse(T, TU.id) - k0 !== pf(P[art][i])) f.push(art + ' ' + (i + 1) + ': Buchung falsch'); if (b0.s !== b1.s) f.push(art + ': sauberes Geld zuerst (soll schwarz zuerst)'); }
    for (const art of ['motor', 'bremsen', 'reifen', 'nitro']) { const x = T.AH.tune(art); if (x.ok || x.grund !== 'voll') f.push(art + ' über die letzte Stufe: ' + (x.ok ? 'getunt' : x.grund)); }
    if (T.AH.tune('spoiler').ok) f.push('unbekannte Art getunt');
    const F = w.fahrwerte || {}, S = SOLL.faktor, nah = (a, b) => Math.abs(a - b) < 1e-9;
    if (!nah(F.spitze, 1 + S.spitze * 3) || !nah(F.zug, 1 + S.zug * 3) || !nah(F.bremse, 1 + S.bremse * 2) || !nah(F.haftung, 1 + S.haftung * 2) || !nah(F.lenkung, 1 + S.lenkung * 2) || F.nitro !== true) f.push('Fahrwerte ' + JSON.stringify(F));
    else t.push('Stufen der Reihe nach, Preise aus preise.json, schwarz zuerst, Kasse ' + TU.id + '; Fahrwerte Spitze ' + F.spitze.toFixed(2) + ', Zug ' + F.zug.toFixed(2) + ', Bremse ' + F.bremse.toFixed(2) + ', Nitro');
    // Panzer: Schaden und Masse
    const m0 = ANGEBOT.find(a => a.modell === 'rostlaube').m;
    const sch = () => { const z0 = w.zustand ?? 100; w.zustand = 100; T.SC.stoss(10); const d = 100 - w.zustand; w.zustand = z0; return d; };
    // Wagen gegen Wagen (1 300 kg): die Masse wirkt zusätzlich im Faktor 2·m_anderer/(m_eigen + m_anderer) (K64)
    const gegen = () => { const z0 = w.zustand ?? 100; w.zustand = 100; T.SC.treffe(w, 10, true, 1300); const d = 100 - w.zustand; w.zustand = z0; return d; };
    const d1 = sch(), m1 = T.SC.m_von(w), g1 = gegen(); const x2 = T.AH.tune('panzer'); const d2 = sch(), m2 = T.SC.m_von(w), g2 = gegen(); const x3 = T.AH.tune('panzer');
    const ds = SOLL.k * 100; if (!x2.ok) f.push('Panzer 2: ' + x2.grund); if (x3.ok || x3.grund !== 'voll') f.push('Panzer 3: ' + (x3.ok ? 'getunt' : x3.grund));
    const pz1 = 1 - S.panzer_schaden, pz2 = (1 - 2 * S.panzer_schaden) / (1 + S.panzer_haltbar);
    if (!nah(d1, ds * pz1) || !nah(d2, ds * pz2)) f.push('Schaden mit Panzer (Wand) ' + d1.toFixed(3) + ' / ' + d2.toFixed(3) + ' statt ' + (ds * pz1).toFixed(3) + ' / ' + (ds * pz2).toFixed(3)); else t.push('Panzer an der Wand: Schaden ' + d1.toFixed(2) + ' / ' + d2.toFixed(2) + ' (ohne ' + ds.toFixed(1) + ')');
    const gs = (m, pz) => ds * 2 * 1300 / (m + 1300) * pz;
    if (!nah(g1, gs(m0 * (1 + S.panzer_masse), pz1)) || !nah(g2, gs(m0 * (1 + 2 * S.panzer_masse), pz2))) f.push('Panzer gegen 1 300 kg: ' + g1.toFixed(3) + ' / ' + g2.toFixed(3) + ' statt ' + gs(m0 * 1.12, pz1).toFixed(3) + ' / ' + gs(m0 * 1.24, pz2).toFixed(3)); else t.push('gegen 1 300 kg: ' + g1.toFixed(2) + ' / ' + g2.toFixed(2));
    if (!nah(m1, m0 * (1 + S.panzer_masse)) || !nah(m2, m0 * (1 + 2 * S.panzer_masse))) f.push('Masse mit Panzer ' + m1 + ' / ' + m2 + ' statt ' + m0 * 1.12 + ' / ' + m0 * 1.24); else t.push('Masse ' + m1.toFixed(0) + ' / ' + m2.toFixed(0) + ' kg');
    // fremder Wagen (geklaut oder Probe): ungetunt voller Schaden; tunen geht auch hier, die Teile bleiben an diesem Wagen (wie im alten Spiel, W53 Fassung 2)
    const fw = neuesAuto('F1'); T.auto = fw; beiTuner(T, fw, 10); fw.zustand = 100; T.SC.stoss(10); if (!nah(100 - fw.zustand, ds)) f.push('fremder Wagen: Schaden ' + (100 - fw.zustand));
    const xf = T.AH.tune('panzer'); if (!xf.ok) f.push('fremder Wagen: ' + xf.grund); else { fw.zustand = 100; T.SC.stoss(10); if (!nah(100 - fw.zustand, ds * pz1)) f.push('fremder Wagen mit Panzer: ' + (100 - fw.zustand)); else t.push('fremder Wagen: tunbar, Panzer wirkt'); }
    // Nitro ab Werk (Turbo GT, erfahrungen.md 3): schon da, der Tuner baut keins ein
    { T.auto = null; setze(T, beiHaendler(10)); geld(T, 130000, 's'); const rt = T.AH.kaufe('turbo_gt'); if (!rt.ok) f.push('Turbo GT: ' + rt.grund); else { const wt = rt.w; T.auto = wt; beiTuner(T, wt, 10); const xn = T.AH.tune('nitro');
      if (!(wt.fahrwerte && wt.fahrwerte.nitro) || xn.ok || xn.grund !== 'voll') f.push('Turbo GT: Nitro ab Werk ' + !!(wt.fahrwerte && wt.fahrwerte.nitro) + ', Tuner ' + (xn.ok ? 'baut ein' : xn.grund)); else t.push('Turbo GT: Nitro ab Werk, Tuner: voll'); }
      // ein Turbo GT, der nicht gekauft ist (geklaut): auch ab Werk mit Nitro
      const gt = Object.assign(neuesAuto('F2'), { modell: 'turbo_gt' }); T.auto = gt; beiTuner(T, gt, 10); const xg = T.AH.tune('nitro'); if (xg.ok || xg.grund !== 'voll') f.push('geklauter Turbo GT: Tuner ' + (xg.ok ? 'baut Nitro ein' : xg.grund)); else t.push('geklauter Turbo GT: Nitro ab Werk'); }
    // Bedingungen
    T.auto = w; beiTuner(T, w, 10);
    const nein = (fn, soll, text) => { fn(); const b0 = bar(T); const x = T.AH.tune('bremsen'); if (x.ok || x.grund !== soll) f.push(text + ': ' + (x.ok ? 'getunt' : x.grund) + ' statt ' + soll); else if (bar(T).s !== b0.s || bar(T).w !== b0.w) f.push(text + ': Geld weg'); else t.push(text + ': ' + soll); };
    // bremsen ist voll – für die Bedingungen ein neuer Wagen ohne Tuning
    T.auto = null; setze(T, beiHaendler(10)); geld(T, 1000, 's'); const r2 = T.AH.kaufe('rostlaube'); if (!r2.ok) { f.push('zweiter Wagen nicht gekauft: ' + r2.grund); pruef(P_('H9'), false, f); } const w2 = r2.w; T.auto = w2; beiTuner(T, w2, 10);
    const w0 = T.W.uhr.t;
    nein(() => { T.auto = null; }, 'zu_fuss', 'zu Fuß'); T.auto = w2;
    nein(() => { w2.v = 3; }, 'faehrt', 'fährt 3 m/s'); w2.v = 0;
    nein(() => { beiTuner(T, w2, SOLL.tuner_m + 2); }, 'zu_weit', '32 m'); beiTuner(T, w2, 10);
    nein(() => { T.W.uhr.t = 6 * TAG + 14 * 3600; }, 'geschlossen', 'Sonntag'); T.W.uhr.t = w0;
    nein(() => { const b = bar(T); if (b.s) T.G.buche('sp:bar', 'kasse:' + HA.id, b.s, 'test', { wie: 'nur_sauber' }); const b2 = bar(T); if (b2.w) T.G.buche('sp:bar', 'kasse:' + HA.id, b2.w, 'test', { wie: 'nur_schwarz' }); geld(T, 600, 'w'); }, 'zu_wenig', '600 DM für 640');
    void r;
  }
  pruef(P_('H9'), !f.length, f.length ? f : t);
}

// ================= H10 Gleichlauf =================
if (will('H10')) {
  const f = [], t = [];
  const s = o => { const T = welt(Object.assign({ saat: 191, leute: 1, dichte: 1 }, o)); lauf(T, 40); return T.W.pruefsumme(); };
  const a = s({}), b = s({}), c = s({ ohne: true }); if (a !== b) f.push('zwei Läufe ungleich'); if (a !== c) f.push('mit Kern ' + a + ', ohne ' + c); else t.push('ohne eigenen Wagen: ' + a + ' = ohne Kern');
  const s2 = () => { const T = welt({ saat: 192, leute: 1, dichte: 1 }); T.W.schritt(); geld(T, 2000, 's'); const r = T.AH.kaufe('rostlaube'); lauf(T, 10); return [T.W.pruefsumme(), r.ok, T]; };
  const x = s2(), y = s2(); if (x[0] !== y[0]) f.push('mit Kauf: zwei Läufe ungleich'); if (!x[1]) f.push('Fall leer: kein Kauf');
  { const T = x[2], e = T.AH.besitz[0], p0 = T.W.pruefsumme(); if (e) { e.kaputt = !e.kaputt; const p1 = T.W.pruefsumme(); e.kaputt = !e.kaputt; if (p1 === p0) f.push('Besitz nicht in der Prüfsumme'); else t.push('mit Kauf gleich, Besitz in der Prüfsumme');
      // Lage, Zustand und Tuning je einzeln (K01–K03)
      const w = e.w, je = (n, fn, zu) => { fn(); const p = T.W.pruefsumme(); zu(); if (p === p0) f.push(n + ' nicht in der Prüfsumme'); };
      je('Lage', () => { w.x += 1; }, () => { w.x -= 1; }); je('Zustand', () => { w.zustand = 50; }, () => { delete w.zustand; }); je('Tuning', () => { w.tuning.reifen = 1; }, () => { delete w.tuning.reifen; }); } }
  pruef(P_('H10'), !f.length, f.length ? f : t);
}

// ================= H11 Langlauf =================
if (will('H11')) {
  const f = [], t = [];
  for (const saat of [201, 202, 203]) {
    const T = welt({ saat, leute: 1, dichte: 1 }); T.motor = true; T.W.schritt(); geld(T, 30000, 's'); setze(T, beiHaendler(10)); const W = [];
    for (const m of ['rostlaube', 'kiste', 'boombox_van']) { const r = T.AH.kaufe(m); if (r.ok) W.push(r.w); }
    if (W.length !== 3) { f.push('saat ' + saat + ': nur ' + W.length + ' gekauft'); continue; }
    const V = T.V;
    // jeden Wagen 30 s fahren (geradeaus mit 8 m/s in Richtung des Platzes, ohne Physik – nur die Lage), aussteigen, zurück zum Händler
    for (const w of W) { T.auto = w; const x0 = w.x, y0 = w.y;
      for (let i = 0; i < 30 * RUNDEN; i++) { w.x = x0 + Math.cos(w.a) * 8 * i / RUNDEN; w.y = y0 + Math.sin(w.a) * 8 * i / RUNDEN; w.v = 8; motor(T); T.W.schritt(); }
      w.v = 0; T.auto = null; const sp = T.W.spieler; sp.x = w.x + 3; sp.y = w.y + 3; lauf(T, 2); setze(T, beiHaendler(10)); lauf(T, 0.5); }
    // alle holen, dann 30 Spielminuten am Händler: keiner fort, keiner auf einem geparkten Wagen oder auf einem anderen eigenen
    let geholt = 0; for (const e of T.AH.besitz) if (T.AH.hole(e.id).ok) geholt++;
    let ueber = 0, fort = 0, eigen = 0; const n = Math.round(30 * 60 / 30 * RUNDEN);
    for (let i = 0; i < n; i++) { motor(T); T.W.schritt(); if (i % 150 !== 0) continue;
      for (const w of W) { if (!T.AK.wagen.includes(w)) fort++; if (w.geist) continue;
        for (const p of NETZ.parken) if (V.belegt.get(p.id) === 'fest' && Math.abs(p.x - w.x) < 8 && Math.abs(p.y - w.y) < 8 && ueberlappt(rW(w), [p.x, p.y, p.a, SOLL.park_L, SOLL.park_B])) ueber++;
        for (const x of W) if (x !== w && !x.geist && ueberlappt(rW(w), rW(x))) eigen++; } }
    if (geholt !== 3) f.push('saat ' + saat + ': ' + geholt + ' von 3 geholt'); if (fort) f.push('saat ' + saat + ': eigener Wagen fort (' + fort + ')'); if (ueber) f.push('saat ' + saat + ': ' + ueber + ' Überlappungen mit geparkten Wagen');
    if (eigen) f.push('saat ' + saat + ': eigene Wagen übereinander'); if (T.AH.besitz.length !== 3) f.push('saat ' + saat + ': Besitz ' + T.AH.besitz.length);
    if (geholt === 3 && !fort && !ueber && !eigen) t.push('saat ' + saat + ': 3 Wagen gefahren, geholt, 30 Spielminuten am Stellplatz, alle da');
  }
  pruef(P_('H11'), !f.length, f.length ? f : t);
}

// ================= H12 Unberührt =================
if (will('H12')) {
  const f = [], crypto = require('crypto'), sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  const SHA = { 'src/k3/npc.js': '544490488bfcbbc8b83f52ada5cb22f512372c38', 'src/k3/fuss.js': 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8', 'src/k3/polizei.js': 'e919e5afa62469149576e01684e65e407ba95f77',
    'src/k3/fahren.js': '9cdb3bd8afc8222ec7219df72c096a4c6b0b4c96', 'tools/welt_motor.html': 'a933aeda99ab156f896248957b1170853621c544', 'src/k3/polizei2.js': '355ffa61b8546734affdc08a336c404b5dc07f8a',
    'src/k3/geld.js': '91d7c93a2eeef41e1ff621877716c7d5cf5d7686', 'src/k3/wirtschaft.js': '4ca8f03ed9f42d7cadd40e49cf135e01646f268f' };
  for (const [d, h] of Object.entries(SHA)) if (sha(d) !== h) f.push(d + ' geändert');
  for (const d of ['src/k3/verkehr.js', 'src/k3/verkehrsleute.js', 'src/k3/polizeiwagen.js', 'src/k3/autoklau.js', 'src/k3/schaden.js']) if (!STAND_B[d] || STAND_B[d].sha1 !== sha(d)) f.push(d + ' nicht im Stand der Spur');
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(P_('H12'), !f.length, f.length ? f : ['npc.js, polizei.js, polizei2.js, fuss.js, fahren.js, geld.js, wirtschaft.js, Motor unverändert; verkehr.js, verkehrsleute.js, polizeiwagen.js, autoklau.js, schaden.js wie test/k3-stand-b.json']);
}

// ---------- Ergebnis ----------
let ok = 0; for (const p of PRUEF) { const g = erg.get(p) === true; if (g) ok++; log('  ' + (g ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' · ')); }
const rot = PRUEF.filter(p => erg.get(p) !== true).map(p => p.split(' ')[0]);
if (MUT) { console.log('ROT: ' + rot.join(',')); process.exit(0); }
log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen');
if (OHNE) process.exit(ok === PRUEF.length ? 0 : 1);
// Gegenproben (test/k3-autohaendler-mutationen.cjs): je Zeile eine Kopie von src/k3 mit einer verfälschten Stelle; muss in den genannten Prüfungen rot werden; der unveränderte Kern im selben Modus ROT leer (F73)
{
  const MU = require(path.join(ROOT, 'test/k3-autohaendler-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b8-'));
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
