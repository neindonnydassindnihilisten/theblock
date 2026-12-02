// THE BLOCK – Prüfung „Autos klauen“ (Spur B, Paket B6; Ausbau-Lauf B 8, 29.11.2026, Auftrag 2026-11-29-0349-ausbau-b; Bauzettel docs/plan/bauzettel-autoklau-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b6-ausgangswert.txt.
// Gesamtwelt mit den Daten der Probe-Spieldatei der Spur (F58, F75): Verkehr, Läufer, NPC I/II, Polizei I/II, Verkehr ↔ Leute (B4), Polizeiwagen (B5), Autoklau (B6) – gebaut mit gesamt.js wie das Spiel.
// Szenen je Regel (LB9), gemessen am Verhalten der Welt (Verkehr, Läufer, Polizei, Ereignisse – LB12), Sollwerte nur aus der eigenen Tabelle SOLL (F66); Geometrie (Umriss, Abstand) in eigener Rechnung.
// Aufruf: node test/k3-autoklau.cjs [--ohne-gegenproben] [--nur K1,K9]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
// jede Szene baut eine eigene Welt aus frisch gelesenen Daten (F71); der Speicher wächst je Welt um rund 10 MB (gemessen 29.11., auch reines JSON.parse) – mehr Speicher für den Lauf
if (!process.execArgv.some(a => a.startsWith('--max-old-space-size'))) { const r = cp.spawnSync(process.execPath, ['--max-old-space-size=4096', __filename].concat(process.argv.slice(2)), { stdio: 'inherit' }); process.exit(r.status === null ? 1 : r.status); }
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['K1 Aufbrechen eines geparkten Autos', 'K2 Abbruch beim Aufbrechen', 'K3 Fahrer herausziehen', 'K4 Nicht klaubar', 'K5 Reichweite',
  'K6 Zeugen und Polizei sehen es', 'K7 Beschreibung mit dem Auto', 'K8 Besitzer zeigt an, Sachfahndung', 'K9 Alarmanlage', 'K10 Stehengelassener Wagen ist Hindernis',
  'K11 Aufräumen stehengelassener Wagen', 'K12 Gleichlauf ohne Versuch', 'K13 Gesperrt', 'K14 Spielstart und Langlauf', 'K15 Opfer', 'K16 Unberührt'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Autoklau B6 (test/k3-autoklau.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
const AUSGANG = path.join(ROOT, 'art/karte3/ausbau-b/b6-ausgangswert.txt');
let K3, V3, GS;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); GS = require(path.join(DIR, 'gesamt.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
if (!fs.existsSync(path.join(DIR, 'autoklau.js'))) {
  const z = ['Ausgangswert: src/k3/autoklau.js fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !NUR && !fs.existsSync(AUSGANG)) fs.writeFileSync(AUSGANG, z.join('\n') + '\n'); process.exit(1);
}
let AK; try { AK = require(path.join(DIR, 'autoklau.js')); } catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
// ein Abbruch ist rot – in allen Prüfungen dieses Laufs
process.on('uncaughtException', e => { console.log('ABBRUCH: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); if (MUT) console.log('ROT: ' + PRUEF.map(p => p.split(' ')[0]).join(',')); process.exit(MUT ? 0 : 1); });

// ---------- Sollwerte (eigene Tabelle, F66; Zahlen: Bauzettel Abschnitt 2, Wahlen W39–W43) ----------
const SOLL = {
  griff_m: 1.5, bleib_m: 2.5, aufbruch_s: 3, raus_s: 1.5, v_max: 1.0, laenge_max: 6.0, klassen: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter'],
  park_L: 4.3, park_B: 1.7, lage_m: 0.05, winkel: 0.01, frei_m: 3, halt_m: 0.3, fahrer_m: 8, melden_v: 1.8,
  alarm: 0.15, alarm_rand: 0.02, alarm_s: 30, anzeige_min: [30, 240], erkennen_m: 40, nacht: 0.6, erkannt_luecke_s: 60,
  aufbruch: { hoeren: 8, sehen: 25 }, raub: { hoeren: 15, sehen: 30 }, alarm_art: { hoeren: 40, sehen: 25 }, alarm_takt_s: 5, alarm_polizei_m: 20,
  weg_m: 250, max_wagen: 4, hindernis_m: 1.8, farben: 10, punkte_aufbruch: 1, punkte_raub: 2, geist_s: 1
};
const SPIELSEK = 30, RUNDEN = 30;
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
// Abstand Punkt – gedrehtes Rechteck (Mitte, Richtung, Länge, Breite); 0 innen
function abstandR(px, py, x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w), lx = (px - x) * c + (py - y) * s, ly = -(px - x) * s + (py - y) * c; return Math.hypot(Math.max(0, Math.abs(lx) - L / 2), Math.max(0, Math.abs(ly) - B / 2)); }
function ecken(x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w); return [[L / 2, B / 2], [L / 2, -B / 2], [-L / 2, -B / 2], [-L / 2, B / 2]].map(([u, v]) => [x + c * u - s * v, y + s * u + c * v]); }
function ueberlappt(r1, r2) { const A = ecken(...r1), B = ecken(...r2); for (const P of [A, B]) for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0];
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity; for (const e of A) { const v = e[0] * nx + e[1] * ny; a0 = Math.min(a0, v); a1 = Math.max(a1, v); } for (const e of B) { const v = e[0] * nx + e[1] * ny; b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
  if (a1 <= b0 || b1 <= a0) return false; } return true; }
function umriss(x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w), n = Math.max(1, Math.ceil(L)), P = []; for (let i = 0; i <= n; i++) { const t = -L / 2 + L * i / n; for (const q of [-B / 2, B / 2]) P.push({ x: x + c * t - s * q, y: y + s * t + c * q }); } return P; }
const breite = l => (l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75);
const rV = (V, a) => { const k = V.koerper(a); return [k.x, k.y, k.a, a.l, breite(a.l)]; };
const rW = w => [w.x, w.y, w.a, w.l, w.b];

// ---------- Daten und Welt ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), NETZ = D0.k3v.netz;
const ORT = n => { const o = D0.orte.find(q => q.n === n); if (!o) throw new Error('Sprungpunkt fehlt: ' + n); return { x: o.x, y: o.z, blick: o.blick || 0 }; };
const BAHNHOF = 'Test: Verkehr B – Streife im Verkehr (Bahnhof)', MARKT = 'Test: Gesamt – Markt (alles zusammen, Messwerte)';
const lade = n => require(path.join(DIR, n + '.js'));
const MOD = () => ({ K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3, FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
  OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), WT: lade('wagentypen'), VL: lade('verkehrsleute'), PW: lade('polizeiwagen'), AK });
function welt(o = {}) {
  const M = MOD(); if (o.ohne) M.AK = null;
  const nur = ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'verkehrsleute', 'polizeiwagen', 'autoklau'].concat(o.dazu || []);
  const sp = Object.assign({ tempo: 0 }, o.ort || ORT(BAHNHOF)), si = o.sichtbar || sicht;
  const T = GS.baue(M, JSON.parse(DSTR), { saat: o.saat ?? 31, start: (o.stunde ?? 14) * 3600, tempo: o.tempo, nur, messen: false, dichte: o.dichte ?? 1, leute: o.leute ?? 1, sichtbar: si, spieler: sp });
  T.si = si; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push({ art: e.art, nr: e.nr, t: T.W.uhr.t, r: T.W.runde, x: e.x, y: e.y, dauer: e.dauer, d: e.daten || {} }));
  // die Polizei weit weg (Szenen ohne Polizei: sie sieht nichts); o.polizei_nah lässt sie, wo sie ist
  if (!o.polizei_nah && T.P) { T.W.schritt(); for (const u of T.P.einheiten) { const q = T.P.punkt_bei(sp.x + 900, sp.y + 900); T.P.stelle(u, q.r, q.d, { halt: true }); } }
  return T;
}
// wie der Motor (verkehrSchritt in tools/welt_motor.html): vor jedem Schritt ist der Spieler ein Hindernis des Verkehrs – im Auto r 2,4 m an seiner Lage, zu Fuß 0,5 m (T.motor; im Auto folgt die Figur dem Wagen)
function motor(T) { if (!T.motor) return; const sp = T.W.spieler; if (T.auto) { sp.x = T.auto.x; sp.y = T.auto.y; } T.V.hindernisse = [{ x: sp.x, y: sp.y, r: T.auto ? 2.4 : 0.5 }]; }
function lauf(T, s, fn) { const n = Math.round(s * RUNDEN); for (let i = 0; i < n; i++) { if (fn && fn(i) === false) return i; motor(T); T.W.schritt(); } return n; }
// belegte Bordsteinplätze nahe einem Ort, mit der Seite zum Gehweg (weg von der Spurmitte)
function seite(p) { const P = NETZ.richtungen[p.richtung].spuren[0].p; let bx = 0, by = 0, bd = Infinity;
  for (let k = 1; k < P.length; k++) { const ax = P[k - 1][0], ay = P[k - 1][1], dx = P[k][0] - ax, dy = P[k][1] - ay, L = dx * dx + dy * dy; let u = L ? ((p.x - ax) * dx + (p.y - ay) * dy) / L : 0; u = Math.max(0, Math.min(1, u)); const qx = ax + u * dx, qy = ay + u * dy, d = Math.hypot(p.x - qx, p.y - qy); if (d < bd) { bd = d; bx = qx; by = qy; } }
  const d = Math.hypot(p.x - bx, p.y - by) || 1; return { nx: (p.x - bx) / d, ny: (p.y - by) / d, ab: d }; }
function plaetze(T, x, y, rad, n) { const V = T.V; return NETZ.parken.filter(p => V.belegt.get(p.id) === 'fest' && Math.hypot(p.x - x, p.y - y) <= rad).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y) || (a.id < b.id ? -1 : 1)).slice(0, n); }
// Spieler auf der Gehwegseite des Platzes, so weit vom Umriss (4,3 × 1,7)
function neben(T, p, ab) { const s = seite(p), sp = T.W.spieler; sp.x = p.x + s.nx * (SOLL.park_B / 2 + ab); sp.y = p.y + s.ny * (SOLL.park_B / 2 + ab); sp.blick = Math.atan2(-s.ny, -s.nx); }
// Spieler links oder rechts neben einem Wagen des Verkehrs
// die Seite, auf der kein belegter Bordsteinplatz näher liegt als der Wagen (sonst greift der Spieler das geparkte Auto) – li fest oder die freiere Seite
function parkAb(T, x, y) { let m = Infinity; for (const q of NETZ.parken) { if (T.V.belegt.get(q.id) !== 'fest' || Math.abs(q.x - x) > 10 || Math.abs(q.y - y) > 10) continue; m = Math.min(m, abstandR(x, y, q.x, q.y, q.a, SOLL.park_L, SOLL.park_B)); } return m; }
function nebenA(T, a, ab, li) { const k = T.V.koerper(a), sp = T.W.spieler, pos = l => ({ x: k.x - Math.sin(k.a) * l * (breite(a.l) / 2 + ab), y: k.y + Math.cos(k.a) * l * (breite(a.l) / 2 + ab) });
  if (li === undefined) li = parkAb(T, pos(1).x, pos(1).y) >= parkAb(T, pos(-1).x, pos(-1).y) ? 1 : -1; const q = pos(li); sp.x = q.x; sp.y = q.y; sp.blick = k.a + Math.PI; return parkAb(T, q.x, q.y) > ab + 0.3; }
// freie Spur nahe einem Ort: Spurstück mit mind. 70 m, ohne Wagen, Tempo ≥ 8 m/s
function freieSpur(T, x, y, rad = 300) { const V = T.V; let best = null, bd = Infinity;
  for (const s of V.seg.values()) { if (s.art !== 'spur' || s.L.l < 70 || s.autos.length || s.v0 < 8) continue; const q = V3.lage(s.L, s.L.l / 2), d = Math.hypot(q.x - x, q.y - y); if (d < bd && d <= rad) { bd = d; best = s; } } return best; }
const ev = (T, art, ab) => T.ev.filter(e => e.art === art && (ab === undefined || e.r >= ab));
const fa = T => T.P.fahndung;

// ================= K1 Aufbrechen =================
if (will('K1')) {
  const f = [], t = []; let n = 0;
  for (const saat of [31, 32, 33]) {
    const T = welt({ saat, leute: 0 }), V = T.V, sp = T.W.spieler; T.W.schritt();
    const p = plaetze(T, sp.x, sp.y, 200, 3)[saat - 31]; if (!p) { f.push('saat ' + saat + ': kein belegter Platz bis 200 m'); continue; }
    neben(T, p, 1.0); const r0 = T.W.runde, a = T.AK.versuche();
    if (!a || !a.ok) { f.push('saat ' + saat + ': Versuch abgelehnt (' + (a && a.grund) + ')'); continue; }
    let drin = null; lauf(T, SOLL.aufbruch_s + 0.5, () => { if (!drin && T.auto) drin = T.W.runde - r0; });
    if (drin === null) { f.push('saat ' + saat + ': nach ' + (SOLL.aufbruch_s + 0.5) + ' s nicht im Wagen'); continue; }
    if (Math.abs(drin - SOLL.aufbruch_s * RUNDEN) > 1) f.push('saat ' + saat + ': im Wagen nach ' + (drin / RUNDEN).toFixed(2) + ' s statt ' + SOLL.aufbruch_s + ' s');
    const w = T.auto, dw = Math.abs(Math.atan2(Math.sin(w.a - p.a), Math.cos(w.a - p.a)));
    if (Math.hypot(w.x - p.x, w.y - p.y) > SOLL.lage_m || dw > SOLL.winkel) f.push('saat ' + saat + ': Wagen ' + Math.hypot(w.x - p.x, w.y - p.y).toFixed(2) + ' m / ' + dw.toFixed(3) + ' rad neben dem Platz');
    if (Math.abs(w.l - SOLL.park_L) > 0.01) f.push('saat ' + saat + ': Länge ' + w.l + ' statt ' + SOLL.park_L);
    if (V.belegt.get(p.id) === 'fest' || !V.belegt.has(p.id)) f.push('saat ' + saat + ': Platz nach dem Aufbrechen ' + V.belegt.get(p.id) + ' (soll gesperrt, nicht fest)');
    const e = ev(T, 'auto_aufbruch'); if (e.length !== 1) f.push('saat ' + saat + ': ' + e.length + ' Ereignisse auto_aufbruch statt 1');
    else { if (e[0].r !== r0 && e[0].r !== r0 + 1) f.push('saat ' + saat + ': auto_aufbruch erst nach ' + (e[0].r - r0) + ' Runden'); if (Math.hypot(e[0].x - p.x, e[0].y - p.y) > 3) f.push('saat ' + saat + ': auto_aufbruch ' + Math.hypot(e[0].x - p.x, e[0].y - p.y).toFixed(1) + ' m vom Wagen'); }
    // wegfahren: 2 m noch gesperrt, nach 3,5 m frei
    const vor = (s) => { w.x = p.x + Math.cos(p.a) * s; w.y = p.y + Math.sin(p.a) * s; sp.x = w.x; sp.y = w.y; };
    vor(2); lauf(T, 0.2); if (!V.belegt.has(p.id)) f.push('saat ' + saat + ': Platz schon 2 m weg frei');
    vor(SOLL.frei_m + 0.5); lauf(T, 0.2); if (V.belegt.has(p.id)) f.push('saat ' + saat + ': Platz ' + (SOLL.frei_m + 0.5) + ' m weg noch ' + V.belegt.get(p.id));
    n++; t.push('saat ' + saat + ': Platz ' + p.id + ' – im Wagen nach ' + (drin / RUNDEN).toFixed(2) + ' s');
  }
  if (!n) f.push('Fall leer');
  pruef(P_('K1'), !f.length, f.length ? f : t);
}

// ================= K2 Abbruch =================
if (will('K2')) {
  const f = [], t = [];
  const T = welt({ saat: 41, leute: 0 }), V = T.V, sp = T.W.spieler; T.W.schritt();
  const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); const s = seite(p);
  const a = T.AK.versuche(); if (!a || !a.ok) f.push('Versuch abgelehnt (' + (a && a.grund) + ')');
  // nach 1 s geht er auf 2,1 m (noch dran), nach 2 s auf 2,8 m (abgebrochen)
  lauf(T, 1); sp.x = p.x + s.nx * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4); sp.y = p.y + s.ny * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4);
  lauf(T, 1); sp.x = p.x + s.nx * (SOLL.park_B / 2 + SOLL.bleib_m + 0.3); sp.y = p.y + s.ny * (SOLL.park_B / 2 + SOLL.bleib_m + 0.3);
  lauf(T, 2.5); if (T.auto) f.push('trotz Weggehen im Wagen');
  if (V.belegt.get(p.id) !== 'fest') f.push('Platz nach dem Abbruch ' + V.belegt.get(p.id) + ' statt fest');
  if (ev(T, 'auto_aufbruch').length !== 1) f.push('Tat nach dem Abbruch nicht mehr da (' + ev(T, 'auto_aufbruch').length + ' Ereignisse)');
  { const T2 = welt({ saat: 41, leute: 0 }), sp2 = T2.W.spieler; T2.W.schritt(); neben(T2, p, 1.0); T2.AK.versuche(); lauf(T2, 1); sp2.x = p.x + s.nx * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4); sp2.y = p.y + s.ny * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4);
    lauf(T2, 2.5); if (!T2.auto) f.push('bei ' + (SOLL.bleib_m - 0.4) + ' m vom Wagen abgebrochen'); }
  neben(T, p, 1.0); const b = T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); if (!b || !b.ok || !T.auto) f.push('zweiter Versuch geht nicht (' + (b && b.grund) + ')');
  t.push('Abbruch bei ' + (SOLL.bleib_m + 0.3) + ' m, kein Abbruch bei ' + (SOLL.bleib_m - 0.4) + ' m, Platz bleibt fest, Tat bleibt, zweiter Versuch geht');
  // (b) der Platz wird während des Aufbruchs belegt (ein anderer Kern nimmt ihn): abgebrochen
  { const T3 = welt({ saat: 42, leute: 0 }), sp3 = T3.W.spieler; T3.W.schritt(); const q = plaetze(T3, sp3.x, sp3.y, 200, 1)[0]; neben(T3, q, 1.0); T3.AK.versuche(); lauf(T3, 1); T3.V.belegt.set(q.id, 99999);
    lauf(T3, 2.5); if (T3.auto) f.push('Platz während des Aufbruchs belegt – trotzdem im Wagen'); else t.push('Platz belegt → abgebrochen'); }
  // (c) Herausziehen abgebrochen (nach 0,5 s 3 m weg): kein Wagen, der Wagen fährt weiter, kein Fahrer auf dem Gehweg (zweiter Prüfer, Befund 7)
  { const T4 = welt({ saat: 43, leute: 0 }), V4 = T4.V, sp4 = T4.W.spieler; T4.W.schritt(); const c = stehender(T4, sp4.x, sp4.y, 0.3); nebenA(T4, c, 1.0); const n0 = T4.F.leute.length, r = T4.AK.versuche();
    lauf(T4, 0.5); const k = V4.koerper(c); sp4.x = k.x - Math.sin(k.a) * 4.5; sp4.y = k.y + Math.cos(k.a) * 4.5; sp4.x += 0; lauf(T4, 3);
    if (!r || !r.ok) f.push('Herausziehen: Versuch abgelehnt (' + (r && r.grund) + ')');
    if (T4.auto) f.push('Herausziehen abgebrochen – trotzdem im Wagen'); if (!V4.autos.includes(c)) f.push('Herausziehen abgebrochen – Wagen fort'); else if (c.v < 1) f.push('Herausziehen abgebrochen – Wagen steht noch (' + c.v.toFixed(1) + ' m/s)');
    if (ev(T4, 'auto_geklaut').length) f.push('Herausziehen abgebrochen – auto_geklaut gemeldet'); if (T4.F.leute.length > n0) f.push('Herausziehen abgebrochen – ' + (T4.F.leute.length - n0) + ' Fahrer auf dem Gehweg');
    t.push('Herausziehen abgebrochen: Wagen fährt weiter (' + c.v.toFixed(1) + ' m/s), kein Fahrer'); }
  pruef(P_('K2'), !f.length, f.length ? f : t);
}

// ================= K3 Fahrer herausziehen =================
function stehender(T, x, y, v = 0.6, klasse = 'normal', o = {}) {
  // freie Spur nahe dem Ort, an der eine Seite des Wagens bis 3 m keinen belegten Platz hat (sonst greift der Spieler dort das geparkte Auto)
  const V = T.V, L = []; for (const s of V.seg.values()) { if (s.art !== 'spur' || s.L.l < 70 || s.autos.length || s.v0 < 8) continue; const q = V3.lage(s.L, s.L.l / 2); L.push([Math.hypot(q.x - x, q.y - y), s]); }
  L.sort((p, q) => p[0] - q[0] || (p[1].id < q[1].id ? -1 : 1));
  for (const [d, s] of L.slice(0, 40)) { if (d > 400) break; const a = V.neu(s.id, 25, Object.assign({ v, klasse }, o)); a.weg = []; const k = V.koerper(a), ok = [1, -1].some(l => parkAb(T, k.x - Math.sin(k.a) * l * (breite(a.l) / 2 + 1.7), k.y + Math.cos(k.a) * l * (breite(a.l) / 2 + 1.7)) > 3); if (ok) return a; V.entferne(a); }
  return null;
}
if (will('K3')) {
  const f = [], t = []; let n = 0;
  for (const saat of [51, 52, 53]) {
    const T = welt({ saat }), V = T.V; T.W.schritt();
    const a = stehender(T, T.W.spieler.x, T.W.spieler.y, saat === 53 ? 0.9 : 0.4); if (!a) { f.push('saat ' + saat + ': keine freie Spur'); continue; }
    nebenA(T, a, 1.0); const k0 = V.koerper(a), nr = a.nr, l = a.l, r0 = T.W.runde, res = T.AK.versuche();
    if (!res || !res.ok) { f.push('saat ' + saat + ': abgelehnt (' + (res && res.grund) + ')'); continue; }
    let weg = 0, raus = null, kk = k0;
    lauf(T, SOLL.raus_s + 0.5, () => { if (V.autos.includes(a)) { kk = V.koerper(a); weg = Math.max(weg, Math.hypot(kk.x - k0.x, kk.y - k0.y)); } else if (raus === null) raus = T.W.runde - r0; });
    if (raus === null) { f.push('saat ' + saat + ': Wagen nach ' + (SOLL.raus_s + 0.5) + ' s noch im Verkehr'); continue; }
    if (Math.abs(raus - SOLL.raus_s * RUNDEN) > 1) f.push('saat ' + saat + ': fort nach ' + (raus / RUNDEN).toFixed(2) + ' s statt ' + SOLL.raus_s);
    if (weg > SOLL.halt_m) f.push('saat ' + saat + ': Wagen rollt beim Herausziehen ' + weg.toFixed(2) + ' m');
    const w = T.auto; if (!w) { f.push('saat ' + saat + ': Spieler nicht im Wagen'); continue; }
    if (Math.hypot(w.x - kk.x, w.y - kk.y) > SOLL.lage_m || Math.abs(Math.atan2(Math.sin(w.a - kk.a), Math.cos(w.a - kk.a))) > SOLL.winkel) f.push('saat ' + saat + ': eigener Wagen ' + Math.hypot(w.x - kk.x, w.y - kk.y).toFixed(2) + ' m neben dem Verkehrswagen');
    if (Math.abs(w.l - l) > 1e-6) f.push('saat ' + saat + ': Länge ' + w.l + ' statt ' + l);
    if (w.farbe !== nr % SOLL.farben) f.push('saat ' + saat + ': Farbe ' + w.farbe + ' statt ' + (nr % SOLL.farben));
    const e = ev(T, 'auto_raub'), g = ev(T, 'auto_geklaut')[0]; if (e.length !== 1 || !g) { f.push('saat ' + saat + ': ' + e.length + ' Ereignisse auto_raub, geklaut ' + !!g); continue; }
    if (e[0].r > r0 + 1) f.push('saat ' + saat + ': auto_raub erst nach ' + (e[0].r - r0) + ' Runden');
    const op = g.d.fahrer, m = T.F.leute.find(q => q.nr === op);
    if (!m) f.push('saat ' + saat + ': kein Fahrer als Läufer (' + g.d.wie + ')');
    else { const q = T.F.lage(m); const d0 = Math.hypot(q.x - kk.x, q.y - kk.y); if (d0 > SOLL.fahrer_m) f.push('saat ' + saat + ': Fahrer ' + d0.toFixed(1) + ' m vom Wagen');
      if (g.d.wie === 'melden') { if (!T.P.melder.has(op)) f.push('saat ' + saat + ': Fahrer meldet, ist aber kein Melder der Polizei');
        const zw = ev(T, 'zeuge_will_melden').filter(x => x.d.nr === op); if (!zw.length || zw[0].d.ereignis !== e[0].nr || !zw[0].d.beschreibung) f.push('saat ' + saat + ': Meldung des Fahrers fehlt oder ohne Tat/Beschreibung'); }
      else if (T.P.melder.has(op)) f.push('saat ' + saat + ': Fahrer flieht und ist trotzdem Melder'); }
    n++; t.push('saat ' + saat + ': Wagen ' + nr + ' (' + l + ' m) nach ' + (raus / RUNDEN).toFixed(2) + ' s, rollt ' + weg.toFixed(2) + ' m, Fahrer ' + (m ? Math.hypot(T.F.lage(m).x - kk.x, T.F.lage(m).y - kk.y).toFixed(1) + ' m, ' + g.d.wie : '–'));
  }
  if (!n) f.push('Fall leer');
  pruef(P_('K3'), !f.length, f.length ? f : t);
}

// ================= K4 Nicht klaubar =================
if (will('K4')) {
  const f = [], t = [];
  const faelle = [['Bus', { klasse: 'gross', laenge: 12, typ: 'bus' }], ['Taxi', { klasse: 'taxi', typ: 'taxi' }], ['Lieferwagen', { klasse: 'arbeiter', laenge: 5.2, typ: 'lieferwagen' }],
    ['Polizei', { klasse: 'polizei', typ: 'polizei', laenge: 4.8 }], ['Einsatz', { klasse: 'normal', einsatz: true }], ['Zweirad', { klasse: 'zweirad' }], ['gross', { klasse: 'gross' }],
    ['6,2 m', { klasse: 'arbeiter', laenge: 6.2 }], ['fährt 1,3 m/s', { klasse: 'normal' }, 1.3]];
  for (const [name, o, v] of faelle) {
    const T = welt({ saat: 61, leute: 0 }), V = T.V; T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, v ?? 0.3, o.klasse, o); if (!a) { f.push(name + ': keine Spur'); continue; }
    nebenA(T, a, 1.0); const n0 = V.autos.length, e0 = T.ev.length, r = T.AK.versuche(); lauf(T, 2);
    if (r && r.ok) f.push(name + ': geklaut (soll abgelehnt)'); if (!V.autos.includes(a) || T.auto) f.push(name + ': Wagen fort oder Spieler drin');
    if (T.ev.slice(e0).some(e => e.art.startsWith('auto_'))) f.push(name + ': Ereignis trotz Ablehnung');
    t.push(name + ' → ' + (r ? r.grund : '?'));
  }
  // Taxi 0,1 m neben dir, geparktes Auto 0,6 m: das geparkte wird gewählt (zweiter Prüfer, Befund 6)
  { const T = welt({ saat: 63, leute: 0 }), V = T.V, sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 300, 1)[0], s = seite(p); sp.x = p.x - s.nx * (SOLL.park_B / 2 + 0.6); sp.y = p.y - s.ny * (SOLL.park_B / 2 + 0.6);   // zwischen Bordsteinauto und Spur
    const L = [...V.seg.values()].filter(x => x.art === 'spur'); let best = null, bd = Infinity; for (const x of L) for (let d = 5; d < x.L.l; d += 2) { const q = V3.lage(x.L, d), e = Math.hypot(q.x - sp.x, q.y - sp.y); if (e < bd) { bd = e; best = [x, d]; } }
    void s; const X = V.neu(best[0].id, best[1], { v: 0, klasse: 'taxi', typ: 'taxi' }); const k = V.koerper(X); const nah = abstandR(sp.x, sp.y, k.x, k.y, k.a, X.l, breite(X.l));
    const r = T.AK.versuche(); if (nah > SOLL.griff_m) t.push('Taxi nicht in Reichweite (' + nah.toFixed(1) + ' m) – Fall nur halb'); if (!r || !r.ok || r.art !== 'park') f.push('Taxi ' + nah.toFixed(1) + ' m, geparktes Auto 0,6 m: ' + (r && (r.ok ? r.art : r.grund)) + ' (soll das geparkte)'); else t.push('Taxi ' + nah.toFixed(1) + ' m und geparktes Auto 0,6 m → das geparkte'); }
  // 0,9 m/s geht
  { const T = welt({ saat: 62, leute: 0 }); T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.9); nebenA(T, a, 1.0); const r = T.AK.versuche(); if (!r || !r.ok) f.push('0,9 m/s abgelehnt (' + (r && r.grund) + ')'); else t.push('0,9 m/s geht'); }
  pruef(P_('K4'), !f.length, f.length ? f : t);
}

// ================= K5 Reichweite =================
if (will('K5')) {
  const f = [], t = [];
  for (const [ab, soll] of [[SOLL.griff_m - 0.1, true], [SOLL.griff_m + 0.2, false]]) {
    const T = welt({ saat: 71, leute: 0 }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, ab);
    const r = T.AK.versuche(); if (!!(r && r.ok) !== soll) f.push('geparkt ' + ab.toFixed(1) + ' m: ' + (r && r.ok ? 'geht' : 'geht nicht') + ' (soll ' + (soll ? 'geht' : 'nicht') + ')');
    const T2 = welt({ saat: 72, leute: 0 }); T2.W.schritt(); const a = stehender(T2, T2.W.spieler.x, T2.W.spieler.y, 0.3); nebenA(T2, a, ab);
    // Plätze am Bordstein könnten näher liegen: der Fall zählt nur, wenn kein belegter Platz bis 3 m vom Spieler liegt
    const nah = NETZ.parken.some(q => T2.V.belegt.get(q.id) === 'fest' && abstandR(T2.W.spieler.x, T2.W.spieler.y, q.x, q.y, q.a, SOLL.park_L, SOLL.park_B) < 3);
    const r2 = T2.AK.versuche(); if (!nah && !!(r2 && r2.ok) !== soll) f.push('Verkehr ' + ab.toFixed(1) + ' m: ' + (r2 && r2.ok ? 'geht' : 'geht nicht'));
    t.push(ab.toFixed(1) + ' m: geparkt ' + (r && r.ok ? 'geht' : r && r.grund) + ', Verkehr ' + (r2 && r2.ok ? 'geht' : r2 && r2.grund) + (nah ? ' (Platz nah – nicht gezählt)' : ''));
  }
  pruef(P_('K5'), !f.length, f.length ? f : t);
}

// ================= K6 Zeugen und Polizei sehen es =================
function einheitBei(T, x, y, d, frei = true, tol = 0.6) {
  // eine Streife genau d m (± tol) neben (x, y) auf das Spurnetz (Lage alle 0,5 m), mit (frei) oder ohne freie Sicht; Fassung 2: genau statt ± 6 m (zweiter Prüfer, Befund 14)
  const P = T.P, rs = [...new Set(P.nahe_punkte(x, y, d + 8).map(q => q.r))].sort((a, b) => a - b); let b = null, bf = Infinity;
  for (const r of rs) for (let s = 0; s <= P.RLEN[r]; s += 0.5) { const [qx, qy] = P.punkt(r, s), f = Math.abs(Math.hypot(qx - x, qy - y) - d); if (f < bf && f <= tol && P.frei(qx, qy, x, y) === frei) { bf = f; b = { r, d: s, x: qx, y: qy }; } }
  if (!b) return null; const u = P.einheiten.find(e => e.art === 'streife'); P.stelle(u, b.r, b.d, { halt: true }); return { u, q: b, d: Math.hypot(b.x - x, b.y - y) };
}
if (will('K6')) {
  const f = [], t = []; let zeugen = 0;
  // (a) Zeugen am Markt: wer es sieht oder hört, wird Zeuge – nur in Reichweite
  for (const saat of [81, 82, 83]) {
    const T = welt({ saat, ort: ORT(MARKT) }), sp = T.W.spieler; lauf(T, 5); const p = plaetze(T, sp.x, sp.y, 150, 1)[0]; if (!p) { f.push('saat ' + saat + ': kein Platz'); continue; } neben(T, p, 1.0);
    // Läufer an den Platz holen ist nicht nötig: gezählt wird, wer da ist
    const r = T.AK.versuche(); lauf(T, 0.2); const e = ev(T, 'auto_aufbruch')[0]; if (!r || !r.ok || !e) { f.push('saat ' + saat + ': kein Aufbruch'); continue; }
    const Z = T.N.zeugen.filter(z => z.ereignis === e.nr); zeugen += Z.length;
    for (const z of Z) if (z.d > SOLL.aufbruch.sehen + 0.5) f.push('saat ' + saat + ': Zeuge ' + z.nr + ' in ' + z.d + ' m (über ' + SOLL.aufbruch.sehen + ' m)');
    for (const z of Z) if (!z.sah && z.d > SOLL.aufbruch.hoeren + 0.5) f.push('saat ' + saat + ': Zeuge ' + z.nr + ' hörte es in ' + z.d + ' m (über ' + SOLL.aufbruch.hoeren + ' m)');
    t.push('saat ' + saat + ': ' + Z.length + ' Zeugen');
  }
  if (!zeugen) f.push('Fall leer: kein Zeuge');
  // (b) Streife sieht es: 20 m mit freier Sicht → Fahndung in der nächsten Runde; 45 m → nicht; ohne Leute und ohne Sicht nach 60 s keine Fahndung
  // (a2) Zeugen eines Raubs nahe dem Markt: nur bis 30 m gesehen, bis 15 m gehört
  { let zr = 0; for (const saat of [85, 86, 87, 88, 89, 90]) { if (zr >= 3) break; const T = welt({ saat, ort: ORT(MARKT) }), sp = T.W.spieler; lauf(T, 5); const a = stehender(T, sp.x, sp.y, 0.3); if (!a) continue; nebenA(T, a, 1.0); T.AK.versuche(); lauf(T, 0.2);
      const e = ev(T, 'auto_raub')[0]; if (!e) { f.push('saat ' + saat + ': kein Raub'); continue; } const Z = T.N.zeugen.filter(z => z.ereignis === e.nr); zr += Z.length;
      for (const z of Z) { if (z.d > SOLL.raub.sehen + 0.5) f.push('Raub: Zeuge in ' + z.d + ' m (über ' + SOLL.raub.sehen + ')'); if (!z.sah && z.d > SOLL.raub.hoeren + 0.5) f.push('Raub: Zeuge hörte in ' + z.d + ' m (über ' + SOLL.raub.hoeren + ')'); } }
    if (!zr) f.push('Fall leer: kein Zeuge eines Raubs'); else t.push(zr + ' Zeugen bei Raubversuchen nahe dem Markt, alle in Reichweite'); }
  // (b) Streife sieht es: knapp unter der Sichtweite → Fahndung in der nächsten Runde; knapp darüber → nicht (Abstand vom Tatort = Mitte des Wagens)
  for (const [d, soll, art] of [[SOLL.aufbruch.sehen - 1.5, true, 'park'], [SOLL.aufbruch.sehen + 1.5, false, 'park'], [SOLL.raub.sehen - 1.5, true, 'raub'], [SOLL.raub.sehen + 1.5, false, 'raub']]) {
    const T = welt({ saat: 84, leute: 0 }), sp = T.W.spieler; T.W.schritt(); let x, y;
    if (art === 'park') { const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); x = p.x; y = p.y; } else { const a = stehender(T, sp.x, sp.y, 0.3); nebenA(T, a, 1.0); const k = T.V.koerper(a); x = k.x; y = k.y; }
    const E = einheitBei(T, x, y, d); if (!E) { f.push(art + ' ' + d + ' m: keine Stelle für die Streife'); continue; }
    T.AK.versuche(); lauf(T, 0.2); const st = fa(T).stufe, pk = fa(T).punkte;
    // Punkte (Polizei I: Schwere × 2, wenn eine Einheit es sieht): Aufbruch 1, Raub 2 – wie raub_passant
    if (soll && pk !== (art === 'raub' ? SOLL.punkte_raub : SOLL.punkte_aufbruch) * 2) f.push(art + ': ' + pk + ' Punkte statt ' + (art === 'raub' ? SOLL.punkte_raub : SOLL.punkte_aufbruch) * 2);
    if (!!st !== soll) f.push(art + ': Streife ' + E.d.toFixed(1) + ' m → Fahndung ' + st + ' (soll ' + (soll ? '≥ 1' : '0') + ')');
    if (!soll) { lauf(T, 60); if (fa(T).stufe) f.push(art + ': ohne Zeugen und Sicht nach 60 s Fahndung ' + fa(T).stufe); }
    t.push(art + ' Streife ' + E.d.toFixed(1) + ' m: Stufe ' + st);
  }
  pruef(P_('K6'), !f.length, f.length ? f : t);
}

// ================= K7 Beschreibung mit dem Auto =================
if (will('K7')) {
  const f = [], t = []; let n = 0;
  for (const saat of [91, 92, 93, 94, 95, 96]) {
    if (n >= 2) break;
    const T = welt({ saat, ort: ORT(MARKT) }), sp = T.W.spieler; lauf(T, 5); const p = plaetze(T, sp.x, sp.y, 150, 2)[saat % 2]; if (!p) continue; neben(T, p, 1.0);
    T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); const w = T.auto; if (!w) { f.push('saat ' + saat + ': nicht im Wagen'); continue; }
    const mk = T.P.merkmale().auto, e = ev(T, 'auto_aufbruch')[0]; if (!T.N.zeugen.some(z => z.ereignis === e.nr && z.will_melden)) continue;
    // der Spieler bleibt im Wagen am Platz stehen; die Meldung kommt nach Gang zur Zelle und Anruf
    let ok = false; lauf(T, 240, () => { if (fa(T).stufe) { ok = true; return false; } });
    if (!ok) { t.push('saat ' + saat + ': Zeuge meldet nicht in 240 s'); continue; }
    n++; const B = fa(T).beschreibung || {};
    if (B.auto !== mk) f.push('saat ' + saat + ': Beschreibung auto ' + B.auto + ' statt ' + mk);
    if (!B.kleidung) f.push('saat ' + saat + ': Beschreibung ohne Kleidung (der Zeuge sah ihn zu Fuß)');
    t.push('saat ' + saat + ': Meldung mit auto ' + B.auto + ', Kleidung ' + B.kleidung);
    // die Meldung macht den Wagen gesucht: nach dem Ende der Fahndung erkennt ihn eine Streife (Sachfahndung)
    T.P.ende(); einheitBei(T, w.x, w.y, 25); lauf(T, 1.5); if (!fa(T).stufe) f.push('saat ' + saat + ': nach der Zeugenmeldung nicht gesucht (keine Sachfahndung)'); else t.push('danach gesucht: erkannt');
  }
  // wer das Einsteigen nicht sieht (Sicht zwischen Zeugen und Wagen ab dem Aufbruch verdeckt – Prüfnetz-Sinn), meldet ohne das Auto (Befund 12)
  { let m2 = 0; for (const saat of [91, 92, 93, 94, 95, 96]) { if (m2) break; const T = welt({ saat, ort: ORT(MARKT) }), sp = T.W.spieler; lauf(T, 5); const p = plaetze(T, sp.x, sp.y, 150, 2)[saat % 2]; if (!p) continue; neben(T, p, 1.0);
      T.AK.versuche(); lauf(T, 0.2); const e = ev(T, 'auto_aufbruch')[0]; if (!T.N.zeugen.some(z => z.ereignis === e.nr && z.will_melden)) continue; const fr0 = T.N.frei.bind(T.N); T.N.frei = () => false;
      lauf(T, SOLL.aufbruch_s); if (!T.auto) continue; let ok = false; lauf(T, 240, () => { if (fa(T).stufe) { ok = true; return false; } }); T.N.frei = fr0; if (!ok) continue; m2++;
      const B = fa(T).beschreibung || {}; if (B.auto) f.push('saat ' + saat + ': Zeuge sah das Einsteigen nicht, Beschreibung trotzdem mit Auto ' + B.auto); else t.push('Einsteigen nicht gesehen: Beschreibung nur Kleidung'); }
    if (!m2) f.push('Fall leer: kein meldender Zeuge (Einsteigen verdeckt)'); }
  if (!n) f.push('Fall leer: kein meldender Zeuge');
  pruef(P_('K7'), !f.length, f.length ? f : t);
}

// ================= K8 Besitzer zeigt an, Sachfahndung =================
if (will('K8')) {
  const f = [], t = [], an = []; let erkannt = 0;
  // (a) Band der Anzeige: 12 Diebstähle (3 Welten zu 4 – mehr räumt der Kern auf) ohne Zeugen und ohne Polizei, Uhr im Zeitraffer (300 Spielsek je echte s)
  const t0 = new Map(); let T;
  for (const saat of [101, 105, 106]) {
    T = welt({ saat, leute: 0, tempo: 300 }); const sp = T.W.spieler; T.W.schritt(); const L = plaetze(T, sp.x, sp.y, 300, 4), hier = new Map();
    for (const p of L) { neben(T, p, 1.0); const r = T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.1); if (!r || !r.ok || !T.auto) { f.push('Platz ' + p.id + ': kein Diebstahl'); continue; } t0.set(T.auto, T.W.uhr.t); hier.set(T.auto.id, T.auto); T.auto = null; }
    let i0 = 0; lauf(T, (SOLL.anzeige_min[1] + 10) * 60 / 300, () => { for (; i0 < T.ev.length; i0++) { const e = T.ev[i0]; if (e.art !== 'auto_angezeigt') continue; const w = hier.get(e.d.wagen); if (w && !an.some(a => a.w === w)) an.push({ w, min: (e.t - t0.get(w)) / 60 }); } });
    if (fa(T).stufe) f.push('saat ' + saat + ': Anzeige allein gab Fahndung (Stufe ' + fa(T).stufe + ')');
  }
  if (an.length !== t0.size) f.push(an.length + ' Anzeigen von ' + t0.size + ' Diebstählen in ' + SOLL.anzeige_min[1] + ' Spielminuten');
  for (const a of an) if (a.min < SOLL.anzeige_min[0] - 0.5 || a.min > SOLL.anzeige_min[1] + 0.5) f.push('Anzeige nach ' + a.min.toFixed(0) + ' Spielminuten');
  const fr = an.filter(a => a.min < (SOLL.anzeige_min[0] + SOLL.anzeige_min[1]) / 2).length; if (an.length >= 8 && (fr === 0 || fr === an.length)) f.push('alle Anzeigen in einer Hälfte des Bands (' + fr + ' von ' + an.length + ')');
  t.push(an.length + ' Anzeigen nach ' + an.map(a => a.min.toFixed(0)).join(', ') + ' Spielminuten');
  // (b) Sachfahndung: vor der Anzeige nicht, danach bis 40 m (nachts 24 m) ja, knapp darüber nein, Stufe 1 mit 2 Punkten, Lücke 60 s, lackiert nein, laufende Fahndung nicht doppelt
  // der Spieler sitzt im Wagen (wie im Motor: die Figur ist am Wagen) – Abstände vom Wagen = vom Spieler (zweiter Prüfer, Befund 14)
  const szene = (o) => { const T = welt({ saat: o.saat, leute: 0, tempo: o.tempo || 30 }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.1); const w = T.auto; if (w) { sp.x = w.x; sp.y = w.y; } return { T, p, w }; };
  const erk = (T, ab) => T.ev.filter(e => e.art === 'auto_erkannt' && e.r >= ab).length;
  { const { T, w } = szene({ saat: 102 }); const E = einheitBei(T, w.x, w.y, 20); lauf(T, 5); if (fa(T).stufe) f.push('vor der Anzeige erkannt (Stufe ' + fa(T).stufe + ')'); else t.push('vor der Anzeige: 20 m, nicht erkannt'); if (!E) f.push('keine Stelle 20 m'); }
  const nachAnzeige = (saat, tempo) => { const s = szene({ saat, tempo }); const { T } = s; lauf(T, (SOLL.anzeige_min[1] + 5) * 60 / tempo, () => !ev(T, 'auto_angezeigt').length); if (!ev(T, 'auto_angezeigt').length) f.push('saat ' + saat + ': keine Anzeige'); return s; };
  const NW = SOLL.erkennen_m * SOLL.nacht;
  for (const [d, soll, nacht] of [[25, true], [SOLL.erkennen_m - 1.5, true], [SOLL.erkennen_m + 1.5, false], [NW + 1.5, false, 1], [NW - 1.5, true, 1]]) {
    const { T, w } = nachAnzeige(103 + Math.round(d), 300); T.W.uhr.tempo = 30; if (nacht) T.W.uhr.t = Math.floor(T.W.uhr.t / 86400) * 86400 + 23 * 3600;
    const E = einheitBei(T, w.x, w.y, d); if (!E) { f.push('keine Stelle ' + d + ' m'); continue; }
    lauf(T, 1.5); const st = fa(T).stufe, pk = fa(T).punkte, B = fa(T).beschreibung || {};
    if (!!st !== soll) f.push((nacht ? 'nachts ' : '') + 'Streife ' + E.d.toFixed(1) + ' m: Stufe ' + st + ' (soll ' + (soll ? '1' : '0') + ')');
    if (st && (st !== 1 || pk !== 2)) f.push('Sachfahndung gibt Stufe ' + st + ' mit ' + pk + ' Punkten (soll 1 mit 2: Schwere 1, von der Polizei gesehen)');
    if (st && B.auto !== T.P.merkmale().auto) f.push('erkannt, aber Beschreibung ohne das Auto (' + B.auto + ')');
    if (st) erkannt++; t.push((nacht ? 'nachts ' : '') + E.d.toFixed(1) + ' m → Stufe ' + st + (st ? ' (' + pk + ' Punkte)' : ''));
    if (soll && st && d === 25) {
      // Lücke: nach dem Ende der Fahndung (die Streife wird wieder 25 m neben ihn gestellt) keine Erkennung in den ersten 55 s, dann ja (gezählt an auto_erkannt im Fenster – Befund 13)
      T.P.ende(); einheitBei(T, w.x, w.y, 25); let r0 = T.W.runde; lauf(T, SOLL.erkannt_luecke_s - 5); if (erk(T, r0)) f.push(erk(T, r0) + '-mal wieder erkannt in den ersten ' + (SOLL.erkannt_luecke_s - 5) + ' s nach der Erkennung');
      lauf(T, 7); if (!erk(T, r0)) f.push('nach ' + (SOLL.erkannt_luecke_s + 2) + ' s nicht wieder erkannt'); else t.push('Lücke 60 s eingehalten');
      // lackiert: nicht mehr gesucht (keine Erkennung in 65 s)
      T.P.ende(); einheitBei(T, w.x, w.y, 25); T.Q.lackiere((w.farbe + 3) % SOLL.farben, w.id); r0 = T.W.runde; lauf(T, SOLL.erkannt_luecke_s + 5); if (erk(T, r0)) f.push('lackiert und trotzdem erkannt'); else t.push('lackiert: nicht erkannt');
    }
  }
  // laufende Fahndung mit dem Auto in der Beschreibung: keine zweite Tat, auch nach der Lücke (Befund 15, k-7); der Wagen „rollt“ (2 m/s), damit Polizei II nicht festnimmt
  { const { T, w } = nachAnzeige(145, 300); T.W.uhr.tempo = 30; einheitBei(T, w.x, w.y, 25); const r0 = T.W.runde; w.v = 2; lauf(T, 70, () => { w.v = 2; });
    if (!fa(T).stufe) f.push('Fall leer: Fahndung in 70 s zu Ende'); else if (erk(T, r0) !== 1) f.push('laufende Fahndung: ' + erk(T, r0) + '-mal erkannt in 70 s (soll 1)'); else t.push('laufende Fahndung mit dem Auto: einmal erkannt in 70 s'); }
  // Raub: vor der Meldung des Fahrers nicht gesucht (Streife 35 m: sieht den Raub nicht, 30 m, erkennt aber bis 40 m) (Befund 15, k-9)
  { const T = welt({ saat: 146, leute: 0 }), sp = T.W.spieler; T.W.schritt(); const a = stehender(T, sp.x, sp.y, 0.3); nebenA(T, a, 1.0); const k = T.V.koerper(a); const E = einheitBei(T, k.x, k.y, 35);
    T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2); if (T.auto) { sp.x = T.auto.x; sp.y = T.auto.y; } lauf(T, 3); if (!E) f.push('keine Stelle 35 m'); else if (fa(T).stufe) f.push('Raub-Wagen vor der Meldung erkannt (Stufe ' + fa(T).stufe + ')'); else t.push('Raub-Wagen vor der Meldung: nicht gesucht'); }
  // hinter einer Wand: an der Karte gibt es bis 38 m vom Bordstein keine Stelle des Spurnetzes mit Wand dazwischen (an 8 Wagen gesucht, Fassung 1) – also eine Wand im Prüfnetz-Sinn (LB1):
  // die Sichtprüfung von Polizei I (P.frei) meldet für diese Einheit „Wand“, sonst bleibt alles wie an der Karte
  { const { T, w } = nachAnzeige(130, 300); T.W.uhr.tempo = 30; const E = einheitBei(T, w.x, w.y, 25); if (!E) f.push('keine Stelle 25 m (Wand)'); else {
    const fr0 = T.P.frei.bind(T.P), q = E.q; T.P.frei = (ax, ay, bx, by) => (Math.hypot(ax - q.x, ay - q.y) < 1 || Math.hypot(bx - q.x, by - q.y) < 1) ? false : fr0(ax, ay, bx, by);
    lauf(T, 1.5); if (fa(T).stufe) f.push('hinter der Wand (' + E.d.toFixed(1) + ' m) erkannt'); else t.push(E.d.toFixed(1) + ' m hinter einer Wand (Prüfnetz) → Stufe 0');
    T.P.frei = fr0; lauf(T, 1.5); if (!fa(T).stufe) f.push('ohne die Wand an derselben Stelle nicht erkannt'); } }
  // in Gewahrsam (Polizei II) sieht ihn keiner – die Sicht von Polizei I ist dann ohnehin aus; gezählt an auto_erkannt
  { const { T, w } = nachAnzeige(140, 300); T.W.uhr.tempo = 30; const E = einheitBei(T, w.x, w.y, 25); const r0 = T.W.runde; T.Q.gewahrsam = { ort: { x: w.x, y: w.y } }; lauf(T, 1.5); if (!E) f.push('keine Stelle 25 m (Gewahrsam)'); else if (erk(T, r0)) f.push('in Gewahrsam erkannt'); else t.push('in Gewahrsam: nicht erkannt'); }
  if (!erkannt) f.push('Fall leer: nie erkannt');
  pruef(P_('K8'), !f.length, f.length ? f : t);
}

// ================= K9 Alarm =================
if (will('K9')) {
  const f = [], t = [];
  const T = welt({ saat: 111, leute: 0 }), sp = T.W.spieler; T.W.schritt();
  let n = 0, mit = 0, gleich = 0; const tag0 = Math.floor(T.W.uhr.t / 86400);
  for (let tg = 0; tg < 3; tg++) for (const p of NETZ.parken) { n++; const a = T.AK.alarm(p, tag0 + tg); if (a) mit++; if (tg === 0 && a === T.AK.alarm(p, tag0)) gleich++; }
  const ant = mit / n; if (Math.abs(ant - SOLL.alarm) > SOLL.alarm_rand) f.push('Anteil mit Alarm ' + (ant * 100).toFixed(1) + ' % (soll ' + SOLL.alarm * 100 + ' ± ' + SOLL.alarm_rand * 100 + ')');
  if (gleich !== NETZ.parken.length) f.push('Alarm nicht fest je Platz und Tag');
  const wechsel = NETZ.parken.filter(p => T.AK.alarm(p, tag0) !== T.AK.alarm(p, tag0 + 1)).length; if (!wechsel) f.push('Alarm an jedem Tag gleich');
  t.push('Anteil ' + (ant * 100).toFixed(1) + ' % über ' + n + ' Platz-Tage, ' + wechsel + ' Plätze wechseln von Tag zu Tag');
  // Verhalten: je 4 Plätze mit und ohne Alarm – alle 5 s neu zu hören (6-mal in 30 s), keine Tat (keine Zeugen), keine Fahndung ohne Polizei
  const L = plaetze(T, sp.x, sp.y, 400, 400), mitA = L.filter(p => T.AK.alarm(p, tag0)).slice(0, 4), ohneA = L.filter(p => !T.AK.alarm(p, tag0)).slice(0, 4);
  if (mitA.length < 4) f.push('Fall leer: nur ' + mitA.length + ' Plätze mit Alarm bis 400 m');
  for (const [p, soll] of mitA.map(p => [p, true]).concat(ohneA.map(p => [p, false]))) {
    const T2 = welt({ saat: 111, leute: 0 }); T2.W.schritt(); neben(T2, p, 1.0); const r0 = T2.W.runde; T2.AK.versuche(); lauf(T2, SOLL.alarm_s + 1);
    const e = ev(T2, 'auto_alarm'), n_soll = soll ? Math.ceil(SOLL.alarm_s / SOLL.alarm_takt_s) : 0; if (e.length !== n_soll) f.push('Platz ' + p.id + ': ' + e.length + '-mal auto_alarm in ' + (SOLL.alarm_s + 1) + ' s (soll ' + n_soll + ')');
    if (e.length) { if (Math.abs(e[0].dauer - SOLL.alarm_takt_s * T2.W.uhr.tempo) > 1e-6) f.push('Alarm-Ereignis ' + e[0].dauer / T2.W.uhr.tempo + ' s statt ' + SOLL.alarm_takt_s); if (e[0].r > r0 + 1) f.push('Alarm erst nach ' + (e[0].r - r0) + ' Runden');
      const sp_ = e.slice(1).map((x, i) => x.r - e[i].r); if (sp_.some(x => Math.abs(x - SOLL.alarm_takt_s * RUNDEN) > 1)) f.push('Alarm nicht alle ' + SOLL.alarm_takt_s + ' s: ' + sp_.join(',')); }
    if (fa(T2).stufe) f.push('Platz ' + p.id + ': Fahndung ohne Zeugen und Polizei (Stufe ' + fa(T2).stufe + ')');
  }
  // Leute am Markt: wer den Alarm hört, schaut oder geht nachsehen – keiner wird Zeuge (keine Tat), keiner reagiert über die Hörweite hinaus
  { let reag = 0, zeugen = 0, weit = 0; for (const saat of [112, 113]) { const T3 = welt({ saat, ort: ORT(MARKT) }), s3 = T3.W.spieler; lauf(T3, 5); const q = plaetze(T3, s3.x, s3.y, 250, 400).filter(x => T3.AK.alarm(x, Math.floor(T3.W.uhr.t / 86400)))[0]; if (!q) continue;
      neben(T3, q, 1.0); T3.AK.versuche(); lauf(T3, 6); const nrs = new Set(ev(T3, 'auto_alarm').map(e => e.nr));
      for (const z of T3.N.zeugen) if (nrs.has(z.ereignis)) zeugen++;
      for (const m of T3.F.leute) { const r = T3.N.r.get(m.nr); if (!r || !nrs.has(r.ev)) continue; reag++; const ql = T3.F.lage(m); if (Math.hypot(ql.x - q.x, ql.y - q.y) > SOLL.alarm_art.hoeren + 12) weit++; } }
    if (!reag) f.push('Fall leer: keiner reagiert auf den Alarm'); if (zeugen) f.push(zeugen + ' Zeugen des Alarms (soll 0: keine Tat)'); if (weit) f.push(weit + ' reagieren über die Hörweite hinaus');
    t.push(reag + ' Leute reagieren auf den Alarm, keine Zeugen'); }
  // Polizei: bemerkt den Alarm bis 20 m ohne Sicht (Aufbruch gilt als gesehen: Stufe 1, 2 Punkte – keine zweite Tat); über 20 m nicht; nur, solange er klingt
  if (mitA.length) { const p = mitA[0];
    const pol = (d, ab_s, frei) => { const T4 = welt({ saat: 114, leute: 0 }); T4.W.schritt(); neben(T4, p, 1.0); T4.AK.versuche(); lauf(T4, ab_s); const E = einheitBei(T4, p.x, p.y, d, true, 1.0);
      if (!E) return null; const fr0 = T4.P.frei.bind(T4.P), qq = E.q; if (!frei) T4.P.frei = (ax, ay, bx, by) => (Math.hypot(ax - qq.x, ay - qq.y) < 1 || Math.hypot(bx - qq.x, by - qq.y) < 1) ? false : fr0(ax, ay, bx, by);
      lauf(T4, 1.5); const r = { st: fa(T4).stufe, pk: fa(T4).punkte, d: E.d }; lauf(T4, 3); return r; };
    const a1 = pol(15, 0.1, false), a2 = pol(SOLL.alarm_polizei_m + 2, 0.1, false), a3 = pol(15, 12, false), a4 = pol(15, SOLL.alarm_s + 2, false), a5 = pol(18, 0, true);
    if (!a1 || a1.st !== 1 || a1.pk !== 2) f.push('Streife 15 m ohne Sicht beim Alarm: ' + (a1 ? 'Stufe ' + a1.st + ', ' + a1.pk + ' Punkte' : 'keine Stelle') + ' (soll Stufe 1, 2 Punkte)');
    if (!a2 || a2.st) f.push('Streife ' + (SOLL.alarm_polizei_m + 2) + ' m ohne Sicht: ' + (a2 ? 'Stufe ' + a2.st : 'keine Stelle') + ' (soll 0)');
    if (!a3 || a3.st !== 1) f.push('Streife 15 m, 12 s nach dem Beginn: ' + (a3 ? 'Stufe ' + a3.st : 'keine Stelle') + ' (soll 1 – der Alarm klingt noch)');
    if (!a4 || a4.st) f.push('Streife 15 m, ' + (SOLL.alarm_s + 2) + ' s nach dem Beginn: ' + (a4 ? 'Stufe ' + a4.st : 'keine Stelle') + ' (soll 0 – Alarm vorbei)');
    if (!a5 || a5.pk !== 2) f.push('Streife 18 m mit Sicht und Alarm: ' + (a5 ? a5.pk + ' Punkte' : 'keine Stelle') + ' (soll 2 – Aufbruch und Alarm sind eine Tat)');
    t.push('Polizei: 15 m ohne Sicht Stufe ' + (a1 && a1.st) + ' (' + (a1 && a1.pk) + ' P.), 22 m 0, nach 12 s ' + (a3 && a3.st) + ', nach 32 s ' + (a4 && a4.st) + ', mit Sicht 18 m ' + (a5 && a5.pk) + ' Punkte'); }
  pruef(P_('K9'), !f.length, f.length ? f : t);
}

// ================= K10 Hindernis =================
if (will('K10')) {
  const f = [], t = [];
  // (a) Wagen mitten auf der Spur stehengelassen: er wird nach 1 s ein stehender Wagen im Verkehr (Spur, Farbe, Länge), der nächste hält erst und fährt dann vorbei (B3a, verkehr.md Regel 9),
  // keiner fährt in ihn; F neben ihm: wieder drin, aus dem Verkehr (zweiter Prüfer, Befund 4)
  let vorbei = 0;
  for (const saat of [121, 122, 127, 128]) {
    const T = welt({ saat, leute: 0, dichte: 0 }), V = T.V; T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); nebenA(T, a, 1.0); const seg = a.seg;
    T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2); const w = T.auto; if (!w) { f.push('saat ' + saat + ': kein Wagen'); continue; }
    T.auto = null; const sp = T.W.spieler; sp.x = w.x - Math.sin(w.a) * 6; sp.y = w.y + Math.cos(w.a) * 6; lauf(T, SOLL.geist_s + 0.2);
    const g = V.autos.find(x => x.typ === 'stehengelassen'); if (!g) { f.push('saat ' + saat + ': nach ' + SOLL.geist_s + ' s kein stehender Wagen im Verkehr'); continue; }
    const kg = V.koerper(g); if (g.seg !== seg || Math.hypot(kg.x - w.x, kg.y - w.y) > 0.05 || Math.abs(g.l - w.l) > 1e-6 || g.nr % 10 !== w.farbe % 10) f.push('saat ' + saat + ': stehender Wagen ' + g.seg + ' ' + Math.hypot(kg.x - w.x, kg.y - w.y).toFixed(2) + ' m, Länge ' + g.l + ', Farbe ' + (g.nr % 10) + ' (Wagen ' + w.farbe + ')');
    const Y = V.neu(seg, 0, { v: 8, klasse: 'normal' }); Y.weg = []; let ueber = 0, vmin = 99, gd = g.d, weg = false;
    lauf(T, 60, () => { if (!V.autos.includes(Y)) { weg = true; return false; } Y.warten = Math.min(Y.warten, 40); if (ueberlappt(rV(V, Y), rV(V, g))) ueber++; vmin = Math.min(vmin, Y.v); if (V.autos.includes(g) && Math.abs(g.d - gd) > 0.01) f.push('saat ' + saat + ': stehender Wagen bewegt sich'); });
    if (ueber) f.push('saat ' + saat + ': Folgewagen überlappt den stehengelassenen Wagen in ' + ueber + ' Runden');
    const vor = weg || Y.seg !== seg || Y.d - Y.l > g.d; if (vor) vorbei++;
    t.push('saat ' + saat + ': stehender Wagen im Verkehr; Folgewagen ' + (vor ? 'fährt vorbei' : 'wartet (vmin ' + vmin.toFixed(1) + ')'));
    // außer Sicht (150 m, weggedreht) bleibt er 50 s derselbe stehende Wagen (Blase und Regel 18 nehmen ihn nicht)
    if (saat === 121) { const s0 = { x: sp.x, y: sp.y, blick: sp.blick }; sp.x = kg.x + 150; sp.y = kg.y; sp.blick = 0; lauf(T, 50); if (!V.autos.includes(g)) f.push('stehender Wagen außer Sicht nach 50 s fort (Blase oder Regel 18)'); else t.push('außer Sicht 50 s: bleibt'); Object.assign(sp, s0); }
    // wieder einsteigen: F neben ihm
    nebenA(T, g, 1.0); const r = T.AK.versuche(); lauf(T, 0.2); if (!r || !r.ok || r.art !== 'eigen' || T.auto !== w) f.push('saat ' + saat + ': wieder einsteigen geht nicht (' + (r && (r.ok ? r.art : r.grund)) + ')'); else if (V.autos.includes(g)) f.push('saat ' + saat + ': nach dem Einsteigen noch im Verkehr');
    if (V.autos.includes(g) && ev(T, 'auto_geklaut').length > 1) f.push('saat ' + saat + ': eigener Wagen noch einmal geklaut');
  }
  if (!vorbei) f.push('Fall leer: kein Folgewagen fuhr vorbei');
  // (d) halb auf der Spur (1,6 m neben der Spurmitte – zu weit für die Spur, er bleibt Hindernis): der nächste hält davor; kein neuer Wagen entsteht auf ihm (platzFrei), 40 m davor schon
  for (const saat of [125, 126]) {
    const T = welt({ saat, leute: 0, dichte: 0 }), V = T.V; T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); nebenA(T, a, 1.0); const seg = a.seg, dW = a.d;
    T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2); const w = T.auto; if (!w) { f.push('saat ' + saat + ': kein Wagen'); continue; } T.auto = null; T.W.spieler.x += 30; T.W.spieler.y += 30;
    const li = saat === 125 ? 1 : -1; w.x += -Math.sin(w.a) * li * 1.6; w.y += Math.cos(w.a) * li * 1.6; lauf(T, 0.1);
    lauf(T, SOLL.geist_s + 0.5); { const s0 = { x: T.W.spieler.x, y: T.W.spieler.y, blick: T.W.spieler.blick }; T.W.spieler.x = w.x + 200; T.W.spieler.y = w.y; T.W.spieler.blick = 0; lauf(T, 1.5); Object.assign(T.W.spieler, s0); }
    if (V.autos.some(x => x.typ === 'stehengelassen')) f.push('saat ' + saat + ': 1,6 m neben der Spur trotzdem auf die Spur gesetzt');
    if (V.platzFrei(seg, dW, 0, 4.4)) f.push('saat ' + saat + ': platzFrei auf dem stehengelassenen Wagen'); if (!V.platzFrei(seg, Math.max(0, dW - 40), 0, 4.4) && dW > 45) f.push('saat ' + saat + ': platzFrei 40 m davor nicht frei');
    const Y = V.neu(seg, 0, { v: 8, klasse: 'normal' }); Y.weg = []; let ueber = 0;
    lauf(T, 30, () => { if (!V.autos.includes(Y)) return false; Y.warten = 0; Y.steht = 0; if (ueberlappt(rV(V, Y), rW(w))) ueber++; });
    if (ueber) f.push('saat ' + saat + ': Wagen 1,6 m neben der Spurmitte – Folgewagen überlappt in ' + ueber + ' Runden'); else t.push('saat ' + saat + ': halb auf der Spur – Folgewagen hält, kein Entstehen darauf');
  }
  // (f) 0,8 m neben der Spurmitte: im Blick springt er nicht auf die Spur (nur bis 0,3 m), außer Sicht schon
  { const T = welt({ saat: 130, leute: 0, dichte: 0 }), V = T.V; T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); nebenA(T, a, 1.0); T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2); const w = T.auto;
    if (!w) f.push('(f) kein Wagen'); else { T.auto = null; w.x += -Math.sin(w.a) * 0.8; w.y += Math.cos(w.a) * 0.8; const sp = T.W.spieler; sp.x = w.x + Math.cos(w.a) * 20; sp.y = w.y + Math.sin(w.a) * 20; lauf(T, 3);
      if (V.autos.some(x => x.typ === 'stehengelassen')) f.push('(f) im Blick 0,8 m auf die Spur gesprungen'); sp.x = w.x + 200; sp.y = w.y; sp.blick = 0; lauf(T, 2);
      if (!V.autos.some(x => x.typ === 'stehengelassen')) f.push('(f) außer Sicht nicht auf die Spur gesetzt'); else t.push('0,8 m daneben: im Blick bleibt er, außer Sicht auf die Spur'); } }
  // (g) Spurwechsel: ein Wagen auf Spur 1, dessen nächster Bogen aus Spur 0 geht, wechselt nicht neben ein Hindernis (hier der Spieler zu Fuß auf Spur 0, wie im Motor) – verkehr.js hindernisAuf
  { const T = welt({ saat: 131, leute: 0, dichte: 0 }), V = T.V; T.motor = true; T.W.schritt(); let r = null, b = null;
    for (const R of NETZ.richtungen) { if (R.spuren.length !== 2) continue; const S0 = V.seg.get('S' + R.id + '_0'), S1 = V.seg.get('S' + R.id + '_1'); if (!S0 || !S1 || S0.L.l < 90 || S0.autos.length || S1.autos.length) continue;
      const bb = NETZ.boegen.find(x => x.von[0] === R.id && x.von[1] === 0); if (bb && !NETZ.boegen.some(x => x.von[0] === R.id && x.von[1] === 1 && x.nach[0] === bb.nach[0])) { r = R.id; b = bb; break; } }
    if (r === null) f.push('(g) keine zweispurige Richtung mit Bogen nur aus Spur 0'); else {
      const S0 = V.seg.get('S' + r + '_0'), S1 = V.seg.get('S' + r + '_1'), sp = T.W.spieler, q = V3.lage(S0.L, 50); sp.x = q.x; sp.y = q.y; sp.blick = 0;
      // Y steht mit der Mitte neben dem Spieler
      const Y = V.neu(S1.id, (50 + 2.2) * S1.L.l / S0.L.l, { v: 2, klasse: 'normal' }); Y.weg = [b.id]; let neben = 0, gewechselt = 0;
      lauf(T, 6, () => { if (!V.autos.includes(Y)) return false; if (Y.seg === S0.id) { gewechselt++; if (Math.abs(Y.d - Y.l / 2 - 50) < Y.l / 2 + 0.5) neben++; } });
      if (neben) f.push('(g) Spurwechsel auf den Spieler (' + neben + ' Runden neben ihm auf Spur 0)'); else t.push('Spurwechsel nicht neben das Hindernis' + (gewechselt ? ' (wechselt davor oder dahinter)' : ' (wartet)')); } }
  // (e) auf einem freien Bordsteinplatz stehengelassen: der Platz ist gesperrt (keiner parkt hinein), 5 m weiter frei (zweiter Prüfer, Befund 8)
  { const T = welt({ saat: 129, leute: 0, dichte: 0 }), V = T.V, sp = T.W.spieler; T.W.schritt(); const p0 = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p0, 1.0); T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); const w = T.auto;
    const q = NETZ.parken.filter(x => !V.belegt.has(x.id) && Math.hypot(x.x - sp.x, x.y - sp.y) < 300).sort((a, b) => Math.hypot(a.x - sp.x, a.y - sp.y) - Math.hypot(b.x - sp.x, b.y - sp.y) || (a.id < b.id ? -1 : 1))[0];
    if (!w || !q) f.push('kein freier Platz'); else { w.x = q.x; w.y = q.y; w.a = q.a; lauf(T, 0.5); T.auto = null; sp.x += 20; lauf(T, 0.5);
      if (V.belegt.get(q.id) !== 'klau') f.push('freier Platz unter dem stehengelassenen Wagen: ' + V.belegt.get(q.id) + ' (soll gesperrt)'); else t.push('Platz unter dem Wagen gesperrt');
      T.auto = w; w.x += Math.cos(w.a) * 5; w.y += Math.sin(w.a) * 5; lauf(T, 0.5); if (V.belegt.get(q.id) === 'klau') f.push('5 m weiter: Platz noch gesperrt'); } }
  // (b) Wagen am Bordsteinplatz: ein Wagen auf der Spur daneben fährt vorbei
  { const T = welt({ saat: 123, leute: 0, dichte: 0 }), V = T.V, sp = T.W.spieler; T.W.schritt(); const L = plaetze(T, sp.x, sp.y, 300, 40);
    let p = null, sg = null; for (const q of L) { const s = V.seg.get('S' + q.richtung + '_0'); if (s && s.L.l > 80 && s.v0 >= 8 && q.s > 30 && q.s < s.L.l - 20) { p = q; sg = s; break; } }
    if (!p) f.push('kein Platz an einer langen Spur'); else {
      neben(T, p, 1.0); T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); const w = T.auto; T.auto = null; sp.x += 40; sp.y += 40;
      const Y = V.neu(sg.id, Math.max(0, p.s - 30), { v: 8, klasse: 'normal' }); Y.weg = []; const d0 = Y.d; lauf(T, 8, () => { Y.warten = 0; Y.steht = 0; });
      if (!V.autos.includes(Y) || Y.d - d0 < 40) f.push('Wagen am Bordstein hält den Verkehr auf (' + (V.autos.includes(Y) ? (Y.d - d0).toFixed(1) + ' m in 8 s' : 'fort') + ')'); else t.push('am Bordstein: Folgewagen fährt vorbei (' + (Y.d - d0).toFixed(0) + ' m in 8 s)');
      if (w && ueberlappt(rW(w), rV(V, Y))) f.push('Folgewagen überlappt den Wagen am Bordstein'); }
  }
  // (c) gefahrener Wagen: keine Hindernisse des Kerns in seiner Nähe
  { const T = welt({ saat: 124, leute: 0, dichte: 0 }), V = T.V; T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); nebenA(T, a, 1.0); T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2); const w = T.auto;
    lauf(T, 0.5); const H = (V.hindernisse || []).filter(h => Math.hypot(h.x - w.x, h.y - w.y) < 6); if (H.length) f.push('gefahrener Wagen hat ' + H.length + ' Hindernisse im Verkehr'); else t.push('gefahrener Wagen: kein Hindernis'); }
  pruef(P_('K10'), !f.length, f.length ? f : t);
}

// ================= K11 Aufräumen =================
if (will('K11')) {
  const f = [], t = [];
  const weit = (p, s) => { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 600) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; };
  const imBlick = (T, w) => umriss(...rW(w)).some(q => T.si(q, T.W.spieler));
  // (a) im Blick bleibt er auch weit weg; außer Sicht fort erst ab 250 m
  { const T = welt({ saat: 131, leute: 0, sichtbar: weit }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); const w = T.auto; T.auto = null;
    let fortB = 0; const stelle = (d, blick) => { sp.x = w.x + d; sp.y = w.y; sp.blick = blick; };
    stelle(400, Math.PI); lauf(T, 2, () => { if (!T.AK.wagen.includes(w)) fortB++; }); if (fortB) f.push('400 m im Blick fortgenommen');
    stelle(SOLL.weg_m - 10, 0); lauf(T, 2); if (!T.AK.wagen.includes(w)) f.push((SOLL.weg_m - 10) + ' m außer Sicht schon fort');
    stelle(SOLL.weg_m + 10, 0); lauf(T, 1.5); if (T.AK.wagen.includes(w)) f.push((SOLL.weg_m + 10) + ' m außer Sicht nach 1,5 s noch da'); else t.push('fort bei ' + (SOLL.weg_m + 10) + ' m außer Sicht, nicht bei ' + (SOLL.weg_m - 10) + ' m und nicht im Blick bei 400 m');
    if (T.V.belegt.has(p.id)) f.push('Platz des fortgenommenen Wagens noch ' + T.V.belegt.get(p.id)); }
  // (b) höchstens 4: fünf Wagen nacheinander; der älteste außer Sicht geht, keiner im Blick
  { const T = welt({ saat: 132, leute: 0 }), sp = T.W.spieler; T.W.schritt(); const L = plaetze(T, sp.x, sp.y, 300, 5); const W5 = []; let imB = 0;
    for (const p of L) { neben(T, p, 1.0); T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2, () => { for (const w of W5) if (!T.AK.wagen.includes(w) && imBlick(T, w)) imB++; }); if (T.auto) W5.push(T.auto); T.auto = null; }
    if (W5.length !== 5) f.push('nur ' + W5.length + ' Wagen geklaut');
    // alle stehen nah beim Spieler (rundum im Blick): sie bleiben; dann schaut er weg und geht 100 m: der älteste außer Sicht geht
    const n1 = W5.filter(w => T.AK.wagen.includes(w)).length;
    sp.x += 150; sp.y += 150; sp.blick = Math.atan2(150, 150); lauf(T, 2); const n2 = W5.filter(w => T.AK.wagen.includes(w)).length;
    if (n2 > SOLL.max_wagen) f.push(n2 + ' Wagen außer Sicht (höchstens ' + SOLL.max_wagen + ')');
    if (T.AK.wagen.includes(W5[0]) && n2 === SOLL.max_wagen) f.push('nicht der älteste ging');
    if (imB) f.push(imB + ' Runden: Wagen im Blick fortgenommen');
    t.push('fünf Wagen: im Blick ' + n1 + ', außer Sicht ' + n2 + (T.AK.wagen.includes(W5[0]) ? '' : ' (der älteste ging)')); }
  // (c) am Rand des Blicks: nur die Nase ist zu sehen (eigene Sicht: 0,8 m um die vordere Ecke) – er bleibt, auch 300 m weg (Befund 15, k-11)
  { let nase = null; const rand = (p, s) => nase && Math.hypot(p.x - nase.x, p.y - nase.y) < 0.8;
    const T = welt({ saat: 133, leute: 0, sichtbar: rand }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); const w = T.auto; T.auto = null;
    nase = { x: w.x + Math.cos(w.a) * w.l / 2 - Math.sin(w.a) * w.b / 2, y: w.y + Math.sin(w.a) * w.l / 2 + Math.cos(w.a) * w.b / 2 }; sp.x = w.x + 300; sp.y = w.y; lauf(T, 2);
    if (!T.AK.wagen.includes(w)) f.push('nur die Ecke im Blick (300 m): fortgenommen'); else t.push('nur die Ecke im Blick: bleibt');
    nase = null; lauf(T, 1); if (T.AK.wagen.includes(w)) f.push('ganz außer Sicht (300 m): nicht fortgenommen'); }
  pruef(P_('K11'), !f.length, f.length ? f : t);
}

// ================= K12 Gleichlauf =================
if (will('K12')) {
  const f = [], t = [];
  for (const [ort, saat] of [[BAHNHOF, 141], [MARKT, 142]]) {
    const s = o => { const T = welt(Object.assign({ saat, ort: ORT(ort), polizei_nah: true }, o)); lauf(T, 40); return T.W.pruefsumme(); };
    const a = s({}), b = s({}), c = s({ ohne: true });
    if (a !== b) f.push(ort + ': zwei Läufe ungleich'); if (a !== c) f.push(ort + ': mit Kern ' + a + ', ohne ' + c);
    t.push(ort.split('–')[1].trim() + ': ' + a + ' = ' + c);
  }
  // mit Diebstahl: zwei Läufe gleich (Zufallsstrang, nicht Math.random – der Kern ist in der Prüfsumme; Befund 10)
  { const s2 = () => { const T = welt({ saat: 143, leute: 0 }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); T.AK.versuche(); lauf(T, 5); return [T.W.pruefsumme(), T.AK.wagen.length]; };
    const a = s2(), b = s2(); if (a[0] !== b[0]) f.push('mit Diebstahl: zwei Läufe ungleich');
    // der Kern ist in der Prüfsumme: ändert sich nur seine Anzeigezeit, ändert sich die Summe (Seite = Node im Ladetest vergleicht so auch den Kern)
    { const T = welt({ saat: 143, leute: 0 }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); T.AK.versuche(); lauf(T, 5); const w = T.AK.wagen[0], s1 = T.W.pruefsumme();
      if (w) { const alt = w.anzeige_t; w.anzeige_t = (alt ?? 0) + 60; const s3 = T.W.pruefsumme(); w.anzeige_t = alt; if (s3 === s1) f.push('Zustand des Kerns nicht in der Prüfsumme'); } } if (!a[1]) f.push('Fall leer: nichts geklaut'); else t.push('mit Diebstahl: ' + a[0] + ' = ' + b[0]); }
  pruef(P_('K12'), !f.length, f.length ? f : t);
}

// ================= K13 Gesperrt =================
if (will('K13')) {
  const f = [], t = [];
  const basis = () => { const T = welt({ saat: 151, leute: 0 }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); return { T, p }; };
  { const { T } = basis(); T.auto = { id: 'X', farbe: 0, v: 0, x: T.W.spieler.x, y: T.W.spieler.y, a: 0, l: 4, b: 1.75 }; const r = T.AK.versuche(); if (r && r.ok) f.push('im Auto geklaut'); t.push('im Auto → ' + (r && r.grund)); }
  { const { T } = basis(); T.Q.gewahrsam = { ort: { x: T.W.spieler.x, y: T.W.spieler.y } }; const r = T.AK.versuche(); if (r && r.ok) f.push('in Gewahrsam geklaut'); t.push('Gewahrsam → ' + (r && r.grund)); }
  { const { T } = basis(); T.Q.drin = { art: 'unterschlupf', x: T.W.spieler.x, y: T.W.spieler.y }; const r = T.AK.versuche(); if (r && r.ok) f.push('drinnen geklaut'); t.push('drinnen → ' + (r && r.grund)); }
  { const { T } = basis(); const r1 = T.AK.versuche(); lauf(T, 1); const r2 = T.AK.versuche(); if (!r1 || !r1.ok) f.push('erster Versuch abgelehnt'); if (r2 && r2.ok) f.push('zweiter Vorgang zugleich'); t.push('während eines Vorgangs → ' + (r2 && r2.grund)); }
  { const T = welt({ saat: 152, leute: 0 }); T.W.schritt(); const r = T.AK.versuche(); if (r && r.ok) f.push('ohne Auto in der Nähe geklaut'); t.push('nichts in Reichweite → ' + (r && r.grund)); }
  // Fahrgast im Taxi (Gesamtwelt mit Taxi; Fahrt wie in k3-gesamt G1 gesetzt): gesperrt (Befund 15, k-5)
  { const T = welt({ saat: 153, leute: 0, dazu: ['oepnv', 'taxi'] }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0);
    if (!T.TX) f.push('Gesamtwelt ohne Taxi'); else { T.TX.fahrt = { taxi: { a: { v: 0 } }, zustand: 'steht' }; const r = T.AK.versuche(); T.TX.fahrt = null; if (r && r.ok) f.push('als Fahrgast geklaut'); t.push('Fahrgast → ' + (r && r.grund)); } }
  pruef(P_('K13'), !f.length, f.length ? f : t);
}

// ================= K14 Spielstart und Langlauf =================
if (will('K14')) {
  const f = [], t = [];
  // Spielstart: Versuch in der ersten Runde
  { const T = welt({ saat: 161, leute: 0, polizei_nah: true }), sp = T.W.spieler; const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); const r = T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); if (!r || !r.ok || !T.auto) f.push('Spielstart: kein Diebstahl (' + (r && r.grund) + ')'); else t.push('Spielstart: geht'); }
  // Langlauf: alle 5 s zum nächsten stehenden Wagen des Zufallsverkehrs bis 120 m und klauen; danach aussteigen und stehen lassen
  let versuche = 0, geklaut = 0, stoss = 0, doppelt = 0, ueber = 0, entstanden = 0, erst = '';
  for (const [ort, saat] of [[BAHNHOF, 171], [BAHNHOF, 172], [MARKT, 173], [BAHNHOF, 174], [MARKT, 175]]) {
    const T = welt({ saat, ort: ORT(ort), polizei_nah: true }), V = T.V, sp = T.W.spieler; T.motor = true; lauf(T, 3);
    for (let k = 0; k < 24; k++) {
      if (T.auto && T.auto.geist) f.push('saat ' + saat + ': gefahrener Wagen steht im Verkehr'); T.auto = null; const c = V.autos.filter(a => !a.typ && !a.einsatz && Math.abs(a.v) < 0.5 && SOLL.klassen.includes(a.klasse) && a.l <= SOLL.laenge_max && Math.hypot(V.koerper(a).x - sp.x, V.koerper(a).y - sp.y) < 120).sort((x, y) => x.nr - y.nr)[0];
      if (c) { nebenA(T, c, 0.8); const r = T.AK.versuche(); versuche++; if (r && r.ok) { const nr = c.nr; lauf(T, SOLL.raus_s + 0.2, () => { for (const x of V.stoesse || []) if ((x.a[0] === nr || x.b[0] === nr) && x.r === undefined) { x.r = 1; stoss++; } }); if (T.auto) geklaut++; } }
      const n0 = V.z.erzeugt; lauf(T, 5 - (c ? SOLL.raus_s + 0.2 : 0), () => { const ids = new Set(); for (const a of V.autos) { if (ids.has(a)) doppelt++; ids.add(a); }
        for (const w of T.AK.wagen) { if (w === T.auto) continue; for (const a of V.autos) { if (a === w.geist) continue; const k = V.koerper(a); if (Math.abs(k.x - w.x) > 8 || Math.abs(k.y - w.y) > 8) continue; if (ueberlappt(rV(V, a), rW(w))) { if (a.ak_neu === undefined) a.ak_neu = a.d < 6; if (a.ak_neu) entstanden++; else { ueber++; if (!erst) erst = 'saat ' + saat + ': Wagen ' + a.nr + ' ' + a.seg + ' d ' + a.d.toFixed(1) + ' v ' + a.v.toFixed(1) + ' frei ' + (a.frei !== null) + ' in ' + w.id + ' (' + w.herkunft + ', ' + Math.round(T.W.runde / RUNDEN) + ' s)'; } } } } });
    }
  }
  if (!geklaut) f.push('Fall leer: nichts geklaut');
  if (stoss) f.push(stoss + ' Stöße mit dem gehaltenen Wagen'); if (doppelt) f.push(doppelt + ' doppelte Wagen'); if (ueber) f.push(ueber + ' Runden: Verkehr fährt in einen stehengelassenen Wagen (zuerst ' + erst + ')');
  t.push(versuche + ' Versuche, ' + geklaut + ' geklaut, Stöße 0, Überlappen ' + ueber + (entstanden ? ', dazu ' + entstanden + ' Runden mit einem am Spuranfang entstandenen Wagen (Grenze, Bauzettel)' : ''));
  pruef(P_('K14'), !f.length, f.length ? f : t);
}

// ================= K15 Opfer =================
// Der Fahrer ist kein Zeuge seines eigenen Raubs; er ruft nach seiner Gesetzestreue (NPC I) die Polizei (Melder, ≥ 1,8 m/s) oder flieht (≥ 2,2 m/s, kein Melder) und zeigt dann im Band an.
// Anteil „melden“ über 40 Raube gegen die Summe der Gesetzestreue (± 3 σ) (zweiter Prüfer, Befund 5)
if (will('K15')) {
  const f = [], t = []; let n = 0, mel = 0, erw = 0, va = 0, fl_an = 0, fl = 0;
  for (let saat = 181; saat < 221; saat++) {
    const T = welt({ saat, ort: ORT(BAHNHOF), leute: 0 }); lauf(T, 1); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); if (!a) continue; nebenA(T, a, 1.0); T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2);
    const e = ev(T, 'auto_raub')[0], g = ev(T, 'auto_geklaut')[0]; if (!e || !g) { f.push('saat ' + saat + ': kein Raub'); continue; } const op = g.d.fahrer, m = T.F.leute.find(q => q.nr === op); if (!m) { t.push('saat ' + saat + ': Fahrer fern (kein Gehweg)'); continue; }
    n++; const pr = T.N.profil(m); erw += pr.gesetz / 100; va += pr.gesetz / 100 * (1 - pr.gesetz / 100);
    if (T.N.zeugen.some(z => z.ereignis === e.nr && z.nr === op)) f.push('saat ' + saat + ': Fahrer ist Zeuge seines eigenen Raubs');
    const q0 = T.F.lage(m); let vmin = 99; lauf(T, 3, i => { if (i >= 30 && T.F.leute.includes(m)) vmin = Math.min(vmin, m.v); });
    const q1 = T.F.leute.includes(m) ? T.F.lage(m) : null, w = T.auto;
    if (g.d.wie === 'melden') { mel++; if (!T.P.melder.has(op)) f.push('saat ' + saat + ': meldet, aber kein Melder'); if (vmin < SOLL.melden_v - 1e-6) f.push('saat ' + saat + ': Melder geht nur ' + vmin.toFixed(2) + ' m/s'); }
    else { fl++; if (T.P.melder.has(op)) f.push('saat ' + saat + ': flieht, ist aber Melder'); if (vmin < 2.2 - 1e-6) f.push('saat ' + saat + ': flieht nur mit ' + vmin.toFixed(2) + ' m/s');
      // er zeigt später an: Uhr im Zeitraffer bis 245 Spielminuten (die ersten vier Geflohenen)
      if (fl > 4) continue; T.W.uhr.tempo = 300; const t0 = T.W.uhr.t; let an = null; lauf(T, 245 * 60 / 300, () => { const x = ev(T, 'auto_angezeigt')[0]; if (x) { an = (x.t - t0) / 60; return false; } });
      if (an === null) f.push('saat ' + saat + ': Geflohener zeigt nicht an'); else if (an < SOLL.anzeige_min[0] - 3 || an > SOLL.anzeige_min[1] + 0.5) f.push('saat ' + saat + ': Anzeige nach ' + an.toFixed(0) + ' Spielminuten'); else fl_an++; void w; }
    if (q1 && Math.hypot(q1.x - q0.x, q1.y - q0.y) < 2) f.push('saat ' + saat + ': Fahrer steht');
  }
  const sig = Math.sqrt(va); if (n < 10) f.push('Fall leer: nur ' + n + ' Raube mit Fahrer'); else if (Math.abs(mel - erw) > 3 * sig + 0.5) f.push('melden ' + mel + ' von ' + n + ', erwartet ' + erw.toFixed(1) + ' ± ' + (3 * sig).toFixed(1));
  if (!fl) t.push('kein Fahrer floh (erwartet ' + (n - erw).toFixed(1) + ')');
  t.push(n + ' Raube: ' + mel + ' melden (erwartet ' + erw.toFixed(1) + ' ± ' + (3 * sig).toFixed(1) + '), ' + fl + ' fliehen, davon ' + fl_an + ' zeigen im Band an; keiner ist Zeuge seiner selbst');
  pruef(P_('K15'), !f.length, f.length ? f : t);
}

// ================= K16 Unberührt =================
if (will('K16')) {
  const f = [], crypto = require('crypto'), sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  // wie k3-polizeiwagen P13 (Stand 29.11., 03:29), dazu polizeiwagen.js und verkehrsleute.js im Stand der Spur
  const SHA = { 'src/k3/npc.js': '544490488bfcbbc8b83f52ada5cb22f512372c38', 'src/k3/fuss.js': 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8', 'src/k3/polizei.js': 'e919e5afa62469149576e01684e65e407ba95f77',
    'src/k3/fahren.js': '9cdb3bd8afc8222ec7219df72c096a4c6b0b4c96', 'src/k3/npc2.js': 'd409eedc0629fca1dc7b73dcdbe4fbb2d05b82e0', 'tools/welt_motor.html': 'a933aeda99ab156f896248957b1170853621c544',
    'src/k3/polizei2.js': '355ffa61b8546734affdc08a336c404b5dc07f8a' };
  for (const [d, h] of Object.entries(SHA)) if (sha(d) !== h) f.push(d + ' geändert');
  for (const d of ['src/k3/verkehr.js', 'src/k3/polizeiwagen.js', 'src/k3/verkehrsleute.js']) if (!STAND_B[d] || STAND_B[d].sha1 !== sha(d)) f.push(d + ' nicht im Stand der Spur');
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(P_('K16'), !f.length, f.length ? f : ['npc.js, npc2.js, polizei.js, polizei2.js, fuss.js, fahren.js, Motor unverändert; verkehr.js, polizeiwagen.js, verkehrsleute.js wie test/k3-stand-b.json']);
}

// ---------- Ergebnis ----------
let ok = 0; for (const p of PRUEF) { const g = erg.get(p) === true; if (g) ok++; log('  ' + (g ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' · ')); }
const rot = PRUEF.filter(p => erg.get(p) !== true).map(p => p.split(' ')[0]);
if (MUT) { console.log('ROT: ' + rot.join(',')); process.exit(0); }
log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen');
if (OHNE) process.exit(ok === PRUEF.length ? 0 : 1);
// Gegenproben (test/k3-autoklau-mutationen.cjs): je Zeile eine Kopie von src/k3 mit einer verfälschten Stelle; muss in den genannten Prüfungen rot werden; der unveränderte Kern im selben Modus ROT leer (F73)
{
  const MU = require(path.join(ROOT, 'test/k3-autoklau-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b6-'));
  const kopie = m => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]); for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', ['--max-old-space-size=3072', __filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER'));
    let rot = 0; const gr = [], z = new Array(MU.length); let i0 = 0;
    const arbeiter = async () => { while (i0 < MU.length) { const i = i0++, m = MU[i], d = kopie(m); if (!d) { z[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden'; gr.push(m[0]); continue; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : ''; if (!mm || /LÄDT NICHT/.test(o)) { z[i] = '  ✗ ' + m[0] + ' – lädt nicht'; gr.push(m[0]); } else if (r) { rot++; z[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { z[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gr.push(m[0]); } } };
    await Promise.all([arbeiter(), arbeiter(), arbeiter()]); console.log(z.join('\n'));
    const alle = ok === PRUEF.length && rot === MU.length && rot0 === '';
    console.log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gr.length ? ' (NICHT rot: ' + gr.join('; ') + ')' : '')); process.exit(alle ? 0 : 1);
  })();
}
