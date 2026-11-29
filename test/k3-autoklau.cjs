// THE BLOCK – Prüfung „Autos klauen“ (Spur B, Paket B6; Ausbau-Lauf B 8, 29.11.2026, Auftrag 2026-11-29-0349-ausbau-b; Bauzettel docs/plan/bauzettel-autoklau-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b6-ausgangswert.txt.
// Gesamtwelt mit den Daten der Probe-Spieldatei der Spur (F58, F75): Verkehr, Läufer, NPC I/II, Polizei I/II, Verkehr ↔ Leute (B4), Polizeiwagen (B5), Autoklau (B6) – gebaut mit gesamt.js wie das Spiel.
// Szenen je Regel (LB9), gemessen am Verhalten der Welt (Verkehr, Läufer, Polizei, Ereignisse – LB12), Sollwerte nur aus der eigenen Tabelle SOLL (F66); Geometrie (Umriss, Abstand) in eigener Rechnung.
// Aufruf: node test/k3-autoklau.cjs [--ohne-gegenproben] [--nur K1,K9]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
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
  aufbruch: { hoeren: 8, sehen: 25 }, raub: { hoeren: 15, sehen: 30 }, alarm_art: { hoeren: 40, sehen: 25 },
  weg_m: 250, max_wagen: 4, hindernis_m: 1.8, farben: 10, punkte_aufbruch: 1, punkte_raub: 2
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
  const nur = ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'verkehrsleute', 'polizeiwagen', 'autoklau'];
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
  // nach 1 s geht er 2,0 m weg (noch dran), nach 2 s auf 2,8 m (abgebrochen)
  lauf(T, 1); sp.x = p.x + s.nx * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4); sp.y = p.y + s.ny * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4);
  lauf(T, 1); sp.x = p.x + s.nx * (SOLL.park_B / 2 + SOLL.bleib_m + 0.3); sp.y = p.y + s.ny * (SOLL.park_B / 2 + SOLL.bleib_m + 0.3);
  lauf(T, 2.5); if (T.auto) f.push('trotz Weggehen im Wagen');
  if (V.belegt.get(p.id) !== 'fest') f.push('Platz nach dem Abbruch ' + V.belegt.get(p.id) + ' statt fest');
  if (ev(T, 'auto_aufbruch').length !== 1) f.push('Tat nach dem Abbruch nicht mehr da (' + ev(T, 'auto_aufbruch').length + ' Ereignisse)');
  // 2,0 m weg ohne Abbruch: ein zweiter Lauf, der bei 2,1 m bleibt, sitzt nach 3 s im Wagen
  { const T2 = welt({ saat: 41, leute: 0 }), sp2 = T2.W.spieler; T2.W.schritt(); neben(T2, p, 1.0); T2.AK.versuche(); lauf(T2, 1); sp2.x = p.x + s.nx * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4); sp2.y = p.y + s.ny * (SOLL.park_B / 2 + SOLL.bleib_m - 0.4);
    lauf(T2, 2.5); if (!T2.auto) f.push('bei ' + (SOLL.bleib_m - 0.4) + ' m vom Wagen abgebrochen'); }
  // neuer Versuch geht
  neben(T, p, 1.0); const b = T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.2); if (!b || !b.ok || !T.auto) f.push('zweiter Versuch geht nicht (' + (b && b.grund) + ')');
  t.push('Abbruch bei ' + (SOLL.bleib_m + 0.3) + ' m, kein Abbruch bei ' + (SOLL.bleib_m - 0.4) + ' m, Platz bleibt fest, Tat bleibt, zweiter Versuch geht');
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
    const e = ev(T, 'auto_raub'); if (e.length !== 1) { f.push('saat ' + saat + ': ' + e.length + ' Ereignisse auto_raub'); continue; }
    const op = e[0].d.opfer, m = T.F.leute.find(q => q.nr === op);
    if (!m) f.push('saat ' + saat + ': kein Fahrer als Läufer (opfer ' + op + ')');
    else { const q = T.F.lage(m); const d0 = Math.hypot(q.x - kk.x, q.y - kk.y); if (d0 > SOLL.fahrer_m) f.push('saat ' + saat + ': Fahrer ' + d0.toFixed(1) + ' m vom Wagen'); if (!T.P.melder.has(op)) f.push('saat ' + saat + ': Fahrer ist kein Melder der Polizei'); }
    const zw = ev(T, 'zeuge_will_melden').filter(x => x.d.nr === op); if (!zw.length || zw[0].d.ereignis !== e[0].nr || !zw[0].d.beschreibung) f.push('saat ' + saat + ': Meldung des Fahrers fehlt oder ohne Tat/Beschreibung');
    n++; t.push('saat ' + saat + ': Wagen ' + nr + ' (' + l + ' m) nach ' + (raus / RUNDEN).toFixed(2) + ' s, rollt ' + weg.toFixed(2) + ' m, Fahrer ' + (m ? Math.hypot(T.F.lage(m).x - kk.x, T.F.lage(m).y - kk.y).toFixed(1) + ' m' : '–'));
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
function einheitBei(T, x, y, d, frei = true) {
  // eine Streife auf einen Punkt des Spurnetzes in etwa d m Abstand, mit (frei) oder ohne freie Sicht
  const P = T.P, L = P.nahe_punkte(x, y, d + 6).filter(q => Math.abs(Math.hypot(q.x - x, q.y - y) - d) <= 6 && (P.frei(q.x, q.y, x, y) === frei)).sort((a, b) => Math.abs(Math.hypot(a.x - x, a.y - y) - d) - Math.abs(Math.hypot(b.x - x, b.y - y) - d) || a.r - b.r || a.d - b.d);
  if (!L.length) return null; const u = P.einheiten.find(e => e.art === 'streife'); P.stelle(u, L[0].r, L[0].d, { halt: true }); return { u, q: L[0], d: Math.hypot(L[0].x - x, L[0].y - y) };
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
  for (const [d, soll, art] of [[18, true, 'park'], [45, false, 'park'], [24, true, 'raub'], [40, false, 'raub']]) {
    const T = welt({ saat: 84, leute: 0 }), sp = T.W.spieler; T.W.schritt(); let x, y;
    if (art === 'park') { const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); x = p.x; y = p.y; } else { const a = stehender(T, sp.x, sp.y, 0.3); nebenA(T, a, 1.0); const k = T.V.koerper(a); x = k.x; y = k.y; }
    const E = einheitBei(T, x, y, d); if (!E) { f.push(art + ' ' + d + ' m: keine Stelle für die Streife'); continue; }
    T.AK.versuche(); lauf(T, 0.2); const st = fa(T).stufe, pk = fa(T).punkte;
    // Punkte (Polizei I: Schwere × 2, wenn eine Einheit es sieht): Aufbruch 1, Raub 2 – wie raub_passant
    if (soll && pk !== (art === 'raub' ? SOLL.punkte_raub : SOLL.punkte_aufbruch) * 2) f.push(art + ': ' + pk + ' Punkte statt ' + (art === 'raub' ? SOLL.punkte_raub : SOLL.punkte_aufbruch) * 2);
    if (!!st !== soll) f.push(art + ': Streife ' + E.d.toFixed(0) + ' m → Fahndung ' + st + ' (soll ' + (soll ? '≥ 1' : '0') + ')');
    if (!soll) { lauf(T, 60); if (fa(T).stufe) f.push(art + ': ohne Zeugen und Sicht nach 60 s Fahndung ' + fa(T).stufe); }
    t.push(art + ' Streife ' + E.d.toFixed(0) + ' m: Stufe ' + st);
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
  // (b) Sachfahndung: vor der Anzeige nicht, danach bis 40 m ja, 45 m nein, hinter der Wand nein, lackiert nein, Lücke 60 s
  const szene = (o) => { const T = welt({ saat: o.saat, leute: 0, tempo: o.tempo || 30 }), sp = T.W.spieler; T.W.schritt(); const p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); T.AK.versuche(); lauf(T, SOLL.aufbruch_s + 0.1); return { T, p, w: T.auto }; };
  { const { T, w } = szene({ saat: 102 }); const E = einheitBei(T, w.x, w.y, 20); lauf(T, 5); if (fa(T).stufe) f.push('vor der Anzeige erkannt (Stufe ' + fa(T).stufe + ')'); else t.push('vor der Anzeige: 20 m, nicht erkannt'); if (!E) f.push('keine Stelle 20 m'); }
  const nachAnzeige = (saat, tempo) => { const s = szene({ saat, tempo }); const { T } = s; lauf(T, (SOLL.anzeige_min[1] + 5) * 60 / tempo, () => !ev(T, 'auto_angezeigt').length); if (!ev(T, 'auto_angezeigt').length) f.push('saat ' + saat + ': keine Anzeige'); return s; };
  for (const [d, soll, frei, nacht] of [[25, true, true], [SOLL.erkennen_m - 3, true, true], [SOLL.erkennen_m + 5, false, true], [SOLL.erkennen_m * SOLL.nacht + 5, false, true, 1], [SOLL.erkennen_m * SOLL.nacht - 4, true, true, 1]]) {
    const { T, w } = nachAnzeige(103 + Math.round(d), 300); T.W.uhr.tempo = 30; if (nacht) T.W.uhr.t = Math.floor(T.W.uhr.t / 86400) * 86400 + 23 * 3600;
    const E = einheitBei(T, w.x, w.y, d, frei); if (!E) { f.push('keine Stelle ' + d + ' m'); continue; }
    lauf(T, 1.5); const st = fa(T).stufe, B = fa(T).beschreibung || {};
    if (!!st !== soll) f.push((nacht ? 'nachts ' : '') + 'Streife ' + E.d.toFixed(1) + ' m' + (frei ? '' : ' hinter der Wand') + ': Stufe ' + st + ' (soll ' + (soll ? '≥ 1' : '0') + ')');
    if (st && B.auto !== T.P.merkmale().auto) f.push('erkannt, aber Beschreibung ohne das Auto (' + B.auto + ')');
    if (st) erkannt++; t.push((nacht ? 'nachts ' : '') + E.d.toFixed(1) + ' m' + (frei ? '' : ' Wand') + ' → Stufe ' + st);
    if (soll && st && d === 25) {
      // Lücke: nach dem Ende der Fahndung nicht vor 60 s wieder, danach ja
      // nach dem Ende fährt die Streife wieder (Zugriff → Streife): sie wird wieder 25 m neben ihn gestellt
      T.P.ende(); einheitBei(T, w.x, w.y, 25); lauf(T, SOLL.erkannt_luecke_s - 5); if (fa(T).stufe) f.push('wieder erkannt nach ' + (SOLL.erkannt_luecke_s - 5) + ' s'); lauf(T, 7); if (!fa(T).stufe) f.push('nach ' + (SOLL.erkannt_luecke_s + 2) + ' s nicht wieder erkannt'); else t.push('Lücke 60 s eingehalten');
      // lackiert: nicht mehr gesucht
      T.P.ende(); einheitBei(T, w.x, w.y, 25); T.Q.lackiere((w.farbe + 3) % SOLL.farben, w.id); lauf(T, SOLL.erkannt_luecke_s + 5); if (fa(T).stufe) f.push('lackiert und trotzdem erkannt'); else t.push('lackiert: nicht erkannt');
    }
  }
  // hinter einer Wand: an der Karte gibt es bis 38 m vom Bordstein keine Stelle des Spurnetzes mit Wand dazwischen (an 8 Wagen gesucht, Fassung 1) – also eine Wand im Prüfnetz-Sinn (LB1):
  // die Sichtprüfung von Polizei I (P.frei) meldet für diese Einheit „Wand“, sonst bleibt alles wie an der Karte
  { const { T, w } = nachAnzeige(130, 300); T.W.uhr.tempo = 30; const E = einheitBei(T, w.x, w.y, 25); if (!E) f.push('keine Stelle 25 m (Wand)'); else {
    const fr0 = T.P.frei.bind(T.P), q = E.q; T.P.frei = (ax, ay, bx, by) => (Math.hypot(ax - q.x, ay - q.y) < 1 || Math.hypot(bx - q.x, by - q.y) < 1) ? false : fr0(ax, ay, bx, by);
    lauf(T, 1.5); if (fa(T).stufe) f.push('hinter der Wand (' + E.d.toFixed(1) + ' m) erkannt'); else t.push(E.d.toFixed(1) + ' m hinter einer Wand (Prüfnetz) → Stufe 0');
    T.P.frei = fr0; lauf(T, 1.5); if (!fa(T).stufe) f.push('ohne die Wand an derselben Stelle nicht erkannt'); } }
  // in Gewahrsam (Polizei II) sieht ihn keiner
  { const { T, w } = nachAnzeige(140, 300); T.W.uhr.tempo = 30; const E = einheitBei(T, w.x, w.y, 25); T.Q.gewahrsam = { ort: { x: w.x, y: w.y } }; lauf(T, 1.5); if (fa(T).stufe) f.push('in Gewahrsam erkannt'); else t.push('in Gewahrsam: nicht erkannt'); void E; }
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
  // Verhalten: je 4 Plätze mit und ohne Alarm
  const L = plaetze(T, sp.x, sp.y, 400, 400), mitA = L.filter(p => T.AK.alarm(p, tag0)).slice(0, 4), ohneA = L.filter(p => !T.AK.alarm(p, tag0)).slice(0, 4);
  if (mitA.length < 4) f.push('Fall leer: nur ' + mitA.length + ' Plätze mit Alarm bis 400 m');
  for (const [p, soll] of mitA.map(p => [p, true]).concat(ohneA.map(p => [p, false]))) {
    const T2 = welt({ saat: 111, leute: 0 }); T2.W.schritt(); neben(T2, p, 1.0); const r0 = T2.W.runde; T2.AK.versuche(); lauf(T2, 0.3);
    const e = ev(T2, 'auto_alarm'); if (!!e.length !== soll) f.push('Platz ' + p.id + ': auto_alarm ' + e.length + ' (soll ' + (soll ? 1 : 0) + ')');
    if (e.length) { if (Math.abs(e[0].dauer - SOLL.alarm_s * T2.W.uhr.tempo) > 1e-6) f.push('Alarm ' + e[0].dauer / T2.W.uhr.tempo + ' s statt ' + SOLL.alarm_s); if (e[0].r > r0 + 1) f.push('Alarm erst nach ' + (e[0].r - r0) + ' Runden'); }
  }
  pruef(P_('K9'), !f.length, f.length ? f : t);
}

// ================= K10 Hindernis =================
if (will('K10')) {
  const f = [], t = [];
  // (a) Wagen mitten auf der Spur stehengelassen: der nächste hält davor, auch nach 60 s
  for (const saat of [121, 122]) {
    const T = welt({ saat, leute: 0, dichte: 0 }), V = T.V; T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); nebenA(T, a, 1.0); const seg = a.seg;
    T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2); const w = T.auto; if (!w) { f.push('saat ' + saat + ': kein Wagen'); continue; }
    T.auto = null; T.W.spieler.x += 30; T.W.spieler.y += 30;
    const Y = V.neu(seg, 0, { v: 8, klasse: 'normal' }); Y.weg = []; let ueber = 0, vmin = 99;
    lauf(T, 60, () => { if (!V.autos.includes(Y)) return false; Y.warten = 0; Y.steht = 0; if (ueberlappt(rV(V, Y), rW(w))) ueber++; vmin = Math.min(vmin, Y.v); });
    if (!V.autos.includes(Y)) f.push('saat ' + saat + ': Folgewagen fort (vorbeigefahren oder abgeräumt)');
    if (ueber) f.push('saat ' + saat + ': Folgewagen überlappt den stehengelassenen Wagen in ' + ueber + ' Runden');
    if (vmin > 0.1) f.push('saat ' + saat + ': Folgewagen hält nie (vmin ' + vmin.toFixed(2) + ')');
    const k = V.autos.includes(Y) ? V.koerper(Y) : null; t.push('saat ' + saat + ': Folgewagen steht ' + (k ? (Math.hypot(k.x - w.x, k.y - w.y) - (Y.l + w.l) / 2).toFixed(1) + ' m dahinter' : '–'));
  }
  // (d) halb auf der Spur (1,2 m neben der Spurmitte): der nächste hält davor; (e) kein neuer Wagen entsteht auf ihm (platzFrei), 40 m davor schon
  for (const saat of [125, 126]) {
    const T = welt({ saat, leute: 0, dichte: 0 }), V = T.V; T.W.schritt(); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); nebenA(T, a, 1.0); const seg = a.seg, dW = a.d;
    T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2); const w = T.auto; if (!w) { f.push('saat ' + saat + ': kein Wagen'); continue; } T.auto = null; T.W.spieler.x += 30; T.W.spieler.y += 30;
    const li = saat === 125 ? 1 : -1; w.x += -Math.sin(w.a) * li * 1.2; w.y += Math.cos(w.a) * li * 1.2; lauf(T, 0.1);
    if (V.platzFrei(seg, dW, 0, 4.4)) f.push('saat ' + saat + ': platzFrei auf dem stehengelassenen Wagen'); if (!V.platzFrei(seg, Math.max(0, dW - 40), 0, 4.4) && dW > 45) f.push('saat ' + saat + ': platzFrei 40 m davor nicht frei');
    const Y = V.neu(seg, 0, { v: 8, klasse: 'normal' }); Y.weg = []; let ueber = 0;
    lauf(T, 30, () => { if (!V.autos.includes(Y)) return false; Y.warten = 0; Y.steht = 0; if (ueberlappt(rV(V, Y), rW(w))) ueber++; });
    if (ueber) f.push('saat ' + saat + ': Wagen 1,2 m neben der Spurmitte – Folgewagen überlappt in ' + ueber + ' Runden'); else t.push('saat ' + saat + ': halb auf der Spur – Folgewagen hält, kein Entstehen darauf');
  }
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
      T.auto = null; const c = V.autos.filter(a => !a.typ && !a.einsatz && Math.abs(a.v) < 0.5 && SOLL.klassen.includes(a.klasse) && a.l <= SOLL.laenge_max && Math.hypot(V.koerper(a).x - sp.x, V.koerper(a).y - sp.y) < 120).sort((x, y) => x.nr - y.nr)[0];
      if (c) { nebenA(T, c, 0.8); const r = T.AK.versuche(); versuche++; if (r && r.ok) { const nr = c.nr; lauf(T, SOLL.raus_s + 0.2, () => { for (const x of V.stoesse || []) if ((x.a[0] === nr || x.b[0] === nr) && x.r === undefined) { x.r = 1; stoss++; } }); if (T.auto) geklaut++; } }
      const n0 = V.z.erzeugt; lauf(T, 5 - (c ? SOLL.raus_s + 0.2 : 0), () => { const ids = new Set(); for (const a of V.autos) { if (ids.has(a)) doppelt++; ids.add(a); }
        for (const w of T.AK.wagen) { if (w === T.auto) continue; for (const a of V.autos) { const k = V.koerper(a); if (Math.abs(k.x - w.x) > 8 || Math.abs(k.y - w.y) > 8) continue; if (ueberlappt(rV(V, a), rW(w))) { if (a.ak_neu === undefined) a.ak_neu = a.d < 6; if (a.ak_neu) entstanden++; else { ueber++; if (!erst) erst = 'saat ' + saat + ': Wagen ' + a.nr + ' ' + a.seg + ' d ' + a.d.toFixed(1) + ' v ' + a.v.toFixed(1) + ' frei ' + (a.frei !== null) + ' in ' + w.id + ' (' + w.herkunft + ', ' + Math.round(T.W.runde / RUNDEN) + ' s)'; } } } } });
    }
  }
  if (!geklaut) f.push('Fall leer: nichts geklaut');
  if (stoss) f.push(stoss + ' Stöße mit dem gehaltenen Wagen'); if (doppelt) f.push(doppelt + ' doppelte Wagen'); if (ueber) f.push(ueber + ' Runden: Verkehr fährt in einen stehengelassenen Wagen (zuerst ' + erst + ')');
  t.push(versuche + ' Versuche, ' + geklaut + ' geklaut, Stöße 0, Überlappen ' + ueber + (entstanden ? ', dazu ' + entstanden + ' Runden mit einem am Spuranfang entstandenen Wagen (Grenze, Bauzettel)' : ''));
  pruef(P_('K14'), !f.length, f.length ? f : t);
}

// ================= K15 Opfer =================
if (will('K15')) {
  const f = [], t = []; let n = 0;
  for (const saat of [181, 182, 183]) {
    const T = welt({ saat, ort: ORT(BAHNHOF) }); lauf(T, 3); const a = stehender(T, T.W.spieler.x, T.W.spieler.y, 0.3); if (!a) continue; nebenA(T, a, 1.0); T.AK.versuche(); lauf(T, SOLL.raus_s + 0.2);
    const e = ev(T, 'auto_raub')[0]; if (!e) { f.push('saat ' + saat + ': kein Raub'); continue; } const op = e.d.opfer, m = T.F.leute.find(q => q.nr === op); if (!m) { t.push('saat ' + saat + ': Fahrer fern (kein Gehweg)'); continue; }
    if (T.N.zeugen.some(z => z.ereignis === e.nr && z.nr === op)) f.push('saat ' + saat + ': Fahrer ist Zeuge seines eigenen Raubs');
    const q0 = T.F.lage(m); let vmin = 99; lauf(T, 3, i => { if (i >= 30 && T.F.leute.includes(m)) vmin = Math.min(vmin, m.v); });
    const q1 = T.F.leute.includes(m) ? T.F.lage(m) : null;
    if (vmin < SOLL.melden_v - 1e-6) f.push('saat ' + saat + ': Fahrer geht nur ' + vmin.toFixed(2) + ' m/s'); if (q1 && Math.hypot(q1.x - q0.x, q1.y - q0.y) < 2) f.push('saat ' + saat + ': Fahrer steht');
    n++; t.push('saat ' + saat + ': Fahrer geht ' + (q1 ? Math.hypot(q1.x - q0.x, q1.y - q0.y).toFixed(1) : '?') + ' m in 3 s, kein Zeuge seiner selbst');
  }
  if (!n) f.push('Fall leer');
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
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', [__filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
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
