// THE BLOCK – Prüfung „Schaden, Unfälle, Werkstatt“ (Spur B, Paket B7; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0533-ausbau-b; Bauzettel docs/plan/bauzettel-schaden-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b7-ausgangswert.txt. Hilfen (Welt, Sicht, Plätze, Spuren) wie test/k3-autoklau.cjs.
// Gesamtwelt mit den Daten der Probe-Spieldatei der Spur (F58, F75): Verkehr, Läufer, NPC I/II, Polizei I/II, Verkehr ↔ Leute (B4), Polizeiwagen (B5), Autoklau (B6), Schaden (B7) – gebaut mit gesamt.js wie das Spiel.
// Szenen je Regel (LB9), gemessen am Verhalten der Welt (Verkehr, Läufer, Polizei, Ereignisse – LB12), Sollwerte nur aus der eigenen Tabelle SOLL (F66); Geometrie (Umriss, Abstand) in eigener Rechnung.
// Aufruf: node test/k3-schaden.cjs [--ohne-gegenproben] [--nur S1,S9]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
// jede Szene baut eine eigene Welt aus frisch gelesenen Daten (F71); der Speicher wächst je Welt um rund 10 MB (gemessen 29.11., auch reines JSON.parse) – mehr Speicher für den Lauf
if (!process.execArgv.some(a => a.startsWith('--max-old-space-size'))) { const r = cp.spawnSync(process.execPath, ['--max-old-space-size=4096', __filename].concat(process.argv.slice(2)), { stdio: 'inherit' }); process.exit(r.status === null ? 1 : r.status); }
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['S1 Schaden je Stoß', 'S2 Stufen', 'S3 Zustand bleibt am Wagen', 'S4 Unfallwagen bleibt stehen und fährt weiter', 'S5 Wrack', 'S6 Angefahren ist eine Tat',
  'S7 Fahrerflucht', 'S8 Werkstatt', 'S9 Gleichlauf', 'S10 Langlauf', 'S11 Spielstart', 'S12 Unberührt'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Schaden B7 (test/k3-schaden.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
const AUSGANG = path.join(ROOT, 'art/karte3/ausbau-b/b7-ausgangswert.txt');
let K3, V3, GS;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); GS = require(path.join(DIR, 'gesamt.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
if (!fs.existsSync(path.join(DIR, 'schaden.js'))) {
  const z = ['Ausgangswert: src/k3/schaden.js fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !NUR && !fs.existsSync(AUSGANG)) fs.writeFileSync(AUSGANG, z.join('\n') + '\n'); process.exit(1);
}
let AK, SC; try { AK = require(path.join(DIR, 'autoklau.js')); SC = require(path.join(DIR, 'schaden.js')); } catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
// ein Abbruch ist rot – in allen Prüfungen dieses Laufs
process.on('uncaughtException', e => { console.log('ABBRUCH: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); if (MUT) console.log('ROT: ' + PRUEF.map(p => p.split(' ')[0]).join(',')); process.exit(MUT ? 0 : 1); });

// ---------- Sollwerte (eigene Tabelle, F66; Zahlen: Bauzettel Abschnitt 2, Wahlen W46–W50) ----------
const SOLL = {
  k: 0.15, ab_v: 2, unfall_v: 4, stufen: [60, 25, 0], bleib_min: 35, bleib_max_min: 120, masse: 1300, flucht_m: 40, flucht_min: 5, sehen_person: 40, hoeren_person: 20, sehen_flucht: 40,
  werkstatt_m: 30, werkstatt_dm: 750, werkstatt_min: 10, steht_v: 1, auf_10: 10, min_dm: 10, park_L: 4.3, park_B: 1.7, farben: 10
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
  OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), WT: lade('wagentypen'), VL: lade('verkehrsleute'), PW: lade('polizeiwagen'), AK, SC });
function welt(o = {}) {
  const M = MOD(); if (o.ohne) M.SC = null;
  const nur = ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'verkehrsleute', 'polizeiwagen', 'autoklau', 'schaden'].concat(o.dazu || []);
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

function einheitBei(T, x, y, d, frei = true, tol = 0.6) {
  // eine Streife genau d m (± tol) neben (x, y) auf das Spurnetz (Lage alle 0,5 m), mit (frei) oder ohne freie Sicht; Fassung 2: genau statt ± 6 m (zweiter Prüfer, Befund 14)
  const P = T.P, rs = [...new Set(P.nahe_punkte(x, y, d + 8).map(q => q.r))].sort((a, b) => a - b); let b = null, bf = Infinity;
  for (const r of rs) for (let s = 0; s <= P.RLEN[r]; s += 0.5) { const [qx, qy] = P.punkt(r, s), f = Math.abs(Math.hypot(qx - x, qy - y) - d); if (f < bf && f <= tol && P.frei(qx, qy, x, y) === frei) { bf = f; b = { r, d: s, x: qx, y: qy }; } }
  if (!b) return null; const u = P.einheiten.find(e => e.art === 'streife'); P.stelle(u, b.r, b.d, { halt: true }); return { u, q: b, d: Math.hypot(b.x - x, b.y - y) };
}

// ---------- Szenen: Auto des Spielers rammt einen Wagen des Verkehrs ----------
// gerade freie Spur nahe dem Ort (Länge ≥ 90 m, Endpunkte fast gerade), Wagen X bei 55 m (steht: wunsch 0; fährt langsam: vmax), das Auto des Spielers 3 m dahinter auf derselben Linie
function geradeSpur(T, x, y) { const V = T.V, L = [];
  for (const s of V.seg.values()) { if (s.art !== 'spur' || s.L.l < 90 || s.autos.length || s.v0 < 8) continue; const a = V3.lage(s.L, 0), b = V3.lage(s.L, s.L.l); if (Math.hypot(b.x - a.x, b.y - a.y) < s.L.l * 0.98) continue;
    const q = V3.lage(s.L, s.L.l / 2); L.push([Math.hypot(q.x - x, q.y - y), s]); }
  L.sort((p, q) => p[0] - q[0] || (p[1].id < q[1].id ? -1 : 1)); return L.length ? L[0][1] : null; }
function autoAuf(T, s, d, w) { const q = V3.lage(s.L, Math.max(0, d - w.l / 2)), q2 = V3.lage(s.L, Math.min(s.L.l, d - w.l / 2 + 0.5)), q1 = V3.lage(s.L, Math.max(0, d - w.l / 2 - 0.5));
  w.x = q.x; w.y = q.y; w.a = Math.atan2(q2.y - q1.y, q2.x - q1.x); const sp = T.W.spieler; sp.x = w.x; sp.y = w.y; }
function neuesAuto(id = 'T1') { return { id, farbe: 3, x: 0, y: 0, a: 0, v: 0, l: 4.4, b: 1.75 }; }
// rammen: X auf der Spur (vx: 0 steht, sonst langsam), Spieler fährt mit vp auf; nach dem Kontakt hält er an (v 0) und bleibt (1 s). Ergebnis: X, w, Unfall-Ereignis, Δv
function rammen(T, vp, vx = 0, o = {}) {
  const V = T.V, s = o.seg || geradeSpur(T, T.W.spieler.x, T.W.spieler.y); if (!s) return null;
  const X = V.neu(s.id, 55, Object.assign(vx ? { v: vx, klasse: 'normal', vmax: vx } : { v: 0, klasse: 'normal', wunsch: 0 }, o.typ ? { typ: o.typ, klasse: o.klasse || 'gross', laenge: o.laenge } : {}, o.modell ? { modell: o.modell } : {})); X.weg = [];
  const w = o.w || neuesAuto(); T.auto = w; let pd = X.d - X.l - 3; w.v = vp; autoAuf(T, s, pd, w); const r0 = T.W.runde; let kontakt = null;
  for (let i = 0; i < 30 * 8 && kontakt === null; i++) { pd += vp / RUNDEN; autoAuf(T, s, pd, w); T.W.schritt(); if (V.autos.includes(X) && ueberlappt(rW(w), rV(V, X))) kontakt = T.W.runde; }
  w.v = 0; lauf(T, 1);
  const e = T.ev.find(x => (x.art === 'unfall' || x.art === 'rempler') && x.d.auto === X.nr && x.r >= r0);
  return { X, w, e, dv: vp - vx, seg: s, kontakt };
}
const zu = w => (w && w.zustand !== undefined ? w.zustand : 100);

// ================= S1 Schaden je Stoß =================
if (will('S1')) {
  const f = [], t = [];
  for (const [vp, saat] of [[3, 201], [7, 202], [14, 203], [1.5, 204]]) {
    const T = welt({ saat, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, vp); if (!R) { f.push('keine Spur'); continue; }
    const soll = R.dv >= SOLL.ab_v ? Math.min(100, SOLL.k * R.dv * R.dv) : 0, ist = 100 - zu(R.w), istX = 100 - zu(R.X);
    if (Math.abs(ist - soll) > 0.6) f.push('Δv ' + R.dv + ': Spieler-Auto −' + ist.toFixed(1) + ' % (soll −' + soll.toFixed(1) + ')');
    if (Math.abs(istX - soll) > 0.6) f.push('Δv ' + R.dv + ': getroffener Wagen −' + istX.toFixed(1) + ' % (soll −' + soll.toFixed(1) + ')');
    if (R.dv >= SOLL.ab_v && !R.e) f.push('Δv ' + R.dv + ': kein Stoß von B4 (Fall leer)');
    t.push('Δv ' + R.dv + ' m/s: −' + ist.toFixed(1) + ' % (Wagen −' + istX.toFixed(1) + ' %)');
  }
  // Masse: ein leichter Wagen (Modell kleinwagen_alt, 780 kg) gegen das Spieler-Auto (ohne Modell 1 300 kg): Faktor 2·m_anderer/(m_eigen + m_anderer)
  { const T = welt({ saat: 206, leute: 0, dichte: 0 }); T.W.schritt(); const s = geradeSpur(T, T.W.spieler.x, T.W.spieler.y); const R = rammen(T, 8, 0, { seg: s, modell: 'kleinwagen_alt' });
    if (!R || !R.e) f.push('Masse: kein Stoß'); else { const m = 780, M = SOLL.masse, fx = 2 * M / (m + M), fw = 2 * m / (m + M), sx = SOLL.k * R.dv * R.dv * fx, sw = SOLL.k * R.dv * R.dv * fw;
      if (Math.abs(100 - zu(R.X) - sx) > 0.6 || Math.abs(100 - zu(R.w) - sw) > 0.6) f.push('Masse 780/1300 kg: Wagen −' + (100 - zu(R.X)).toFixed(1) + ' (soll −' + sx.toFixed(1) + '), Spieler −' + (100 - zu(R.w)).toFixed(1) + ' (soll −' + sw.toFixed(1) + ')');
      else t.push('780 kg gegen 1 300 kg: −' + sx.toFixed(1) + ' / −' + sw.toFixed(1) + ' %'); } }
  // nur Stöße des Spielers zählen (B4 wer 'spieler'): ein Unfall des Verkehrs macht dem Spieler-Auto nichts
  { const T = welt({ saat: 207, leute: 0, dichte: 0 }); T.W.schritt(); const w = neuesAuto(); T.auto = w; const s = geradeSpur(T, T.W.spieler.x, T.W.spieler.y), X = T.V.neu(s.id, 55, { v: 0, klasse: 'normal', wunsch: 0 });
    T.W.ereignisse.melde('unfall', { x: w.x, y: w.y, reichweite: 60, dauer: 30, von: 'test', daten: { wer: 'verkehr', auto: X.nr, v: 12 } }); lauf(T, 0.5); if (zu(w) !== 100 || zu(X) !== 100) f.push('Unfall des Verkehrs (wer verkehr) gibt Schaden: Spieler ' + zu(w) + ', Wagen ' + zu(X)); else t.push('Unfall des Verkehrs: kein Schaden am Spieler-Auto'); }
  // Wand (Motor): stoss(14) → −29,4 %; zweimal → −58,8 %; nie unter 0
  { const T = welt({ saat: 205, leute: 0, dichte: 0 }); T.W.schritt(); const w = neuesAuto(); T.auto = w; T.SC.stoss(14); lauf(T, 0.2); const a = 100 - zu(w);
    if (Math.abs(a - SOLL.k * 196) > 0.6) f.push('Wand 14 m/s: −' + a.toFixed(1) + ' %'); T.SC.stoss(14); T.SC.stoss(30); lauf(T, 0.2); if (zu(w) !== 0) f.push('nach drei Wänden ' + zu(w) + ' % (soll 0, nie darunter)');
    T.SC.stoss(1.9); t.push('Wand 14 m/s: −' + a.toFixed(1) + ' %, dann 0 %');
    const T2 = welt({ saat: 205, leute: 0, dichte: 0 }); T2.W.schritt(); const w2 = neuesAuto(); T2.auto = w2; T2.SC.stoss(1.9); lauf(T2, 0.2); if (zu(w2) !== 100) f.push('Wand 1,9 m/s: Schaden ' + (100 - zu(w2)).toFixed(1) + ' %');
    const T3 = welt({ saat: 205, leute: 0, dichte: 0 }); T3.W.schritt(); T3.auto = null; T3.SC.stoss(14); lauf(T3, 0.2); }
  pruef(P_('S1'), !f.length, f.length ? f : t);
}

// ================= S2 Stufen =================
if (will('S2')) {
  const f = [], t = [];
  const T = welt({ saat: 211, leute: 0, dichte: 0 }); T.W.schritt(); const w = neuesAuto(); T.auto = w;
  const auf = z => { const d = zu(w) - z; if (d > 0) T.SC.stoss(Math.sqrt(d / SOLL.k)); lauf(T, 0.3); };
  const n = () => ['auto_beschaedigt', 'auto_raucht', 'auto_kaputt'].map(a => ev(T, a).length).join('/');
  // je Schwelle: knapp darüber nichts, knapp darunter genau diese Stufe (zweiter Prüfer, Befund 1)
  for (const [z, soll] of [[61, '0/0/0'], [59, '1/0/0'], [55, '1/0/0'], [26, '1/0/0'], [24, '1/1/0'], [20, '1/1/0'], [3, '1/1/0'], [0, '1/1/1']]) { auf(z); if (n() !== soll) f.push('bei ' + z + ' %: Stufen ' + n() + ' (soll ' + soll + ')'); }
  const e = ['auto_beschaedigt', 'auto_raucht', 'auto_kaputt'].map(a => ev(T, a).length); if (e.join() !== '1,1,1') f.push('Stufen-Ereignisse ' + e.join('/') + ' (soll je einmal)');
  if (!w.kaputt) f.push('bei 0 % nicht kaputt'); if (T.SC.stufe(w) !== 'kaputt') f.push('Stufe bei 0 %: ' + T.SC.stufe(w));
  t.push('59 % beschädigt, 24 % raucht, 0 % kaputt – je einmal gemeldet');
  pruef(P_('S2'), !f.length, f.length ? f : t);
}

// ================= S3 Zustand bleibt am Wagen =================
if (will('S3')) {
  const f = [], t = [];
  const T = welt({ saat: 221, leute: 0, dichte: 0 }); T.W.schritt(); const w1 = neuesAuto('A'), w2 = neuesAuto('B'); T.auto = w1; T.SC.stoss(10); lauf(T, 0.2); const z1 = zu(w1);
  T.auto = null; lauf(T, 0.5); T.auto = w2; lauf(T, 0.5); if (zu(w2) !== 100 || T.SC.zustand_von(w2) !== 100) f.push('anderer Wagen beginnt bei ' + T.SC.zustand_von(w2) + ' %'); T.SC.stoss(5); lauf(T, 0.2);
  T.auto = w1; lauf(T, 0.5); if (zu(w1) !== z1) f.push('erster Wagen nach dem Wechsel ' + zu(w1) + ' % statt ' + z1); if (zu(w2) >= 100) f.push('zweiter Wagen ohne Schaden'); else if (Math.abs(zu(w2) - (100 - SOLL.k * 25)) > 0.01) f.push('zweiter Wagen ' + zu(w2).toFixed(2) + ' % nach 5 m/s (soll ' + (100 - SOLL.k * 25).toFixed(2) + ': Zustand je Wagen)');
  // ein geklauter Wagen (B6) beginnt bei 100 %
  T.auto = null; const sp = T.W.spieler, p = plaetze(T, sp.x, sp.y, 200, 1)[0]; neben(T, p, 1.0); T.AK.versuche(); lauf(T, 3.2); if (!T.auto) f.push('Fall leer: nichts geklaut'); else if (zu(T.auto) !== 100) f.push('geklauter Wagen beginnt bei ' + zu(T.auto) + ' %');
  t.push('Wagen A ' + z1.toFixed(1) + ' % bleibt, B eigener Zustand, geklauter Wagen 100 %');
  // ein beschädigter Unfallwagen, den man klaut (B6), behält seinen Zustand; ein Wrack ist kein Raubziel (zweiter Prüfer, Befund 3)
  { const T2 = welt({ saat: 222, leute: 0, dichte: 0 }); T2.W.schritt(); const R = rammen(T2, 13, 3); if (!R || !R.e) f.push('kein Unfall'); else { const X = R.X, zx = zu(X); T2.auto = null; lauf(T2, 3); nebenA(T2, X, 1.0); const r = T2.AK.versuche(); lauf(T2, 1.8);
      if (!r || !r.ok || !T2.auto) f.push('Unfallwagen nicht geklaut (' + (r && r.grund) + ')'); else if (Math.abs(zu(T2.auto) - zx) > 0.01) f.push('geklauter Unfallwagen ' + zu(T2.auto) + ' % statt ' + zx.toFixed(1)); else t.push('geklauter Unfallwagen behält ' + zx.toFixed(1) + ' %'); } }
  { const T3 = welt({ saat: 223, leute: 0, dichte: 0 }); T3.W.schritt(); const R = rammen(T3, 34, 3); if (!R || !R.e) f.push('kein Unfall (Wrack)'); else if (zu(R.X) > 0) f.push('Wrack: Wagen noch ' + zu(R.X).toFixed(1) + ' %'); else { T3.auto = null; lauf(T3, 3); nebenA(T3, R.X, 1.0); const r = T3.AK.versuche(); if (r && r.ok) f.push('Wrack geklaut'); else t.push('Wrack: ' + (r && r.grund)); } }
  // stehender B6-Wagen (auf der Spur, im Verkehr): wer ihn rammt, beschädigt den B6-Wagen selbst; keine Wartepflicht am eigenen Auto (Befunde 6, 7)
  { const T4 = welt({ saat: 224, leute: 0, dichte: 0 }), V4 = T4.V; T4.W.schritt(); const sp = T4.W.spieler, s = geradeSpur(T4, sp.x, sp.y), Y = V4.neu(s.id, 55, { v: 0.3, klasse: 'normal' }); Y.weg = []; nebenA(T4, Y, 1.0); T4.AK.versuche(); lauf(T4, 1.8); const g6 = T4.auto;
    if (!g6) f.push('B6: nichts geklaut'); else { T4.auto = null; sp.x += 10; lauf(T4, 1.5); const geist = V4.autos.find(x => x.typ === 'stehengelassen'); if (!geist) f.push('B6-Wagen steht nicht im Verkehr'); else {
      const w2 = neuesAuto('C'); T4.auto = w2; let pd = geist.d - geist.l - 3; w2.v = 10; autoAuf(T4, s, pd, w2); for (let i = 0; i < 60 && !ueberlappt(rW(w2), rV(V4, geist)); i++) { pd += 10 / RUNDEN; autoAuf(T4, s, pd, w2); T4.W.schritt(); } w2.v = 0; lauf(T4, 1);
      if (zu(g6) >= 100) f.push('B6-Wagen ohne Schaden (Schaden am Verkehrs-Objekt)'); const r0 = T4.W.runde; for (let i = 0; i < 30 * 6; i++) { w2.x += 8 / RUNDEN; sp.x = w2.x; sp.y = w2.y; T4.W.schritt(); } lauf(T4, 1);
      if (ev(T4, 'fahrerflucht', r0).length) f.push('Fahrerflucht am eigenen B6-Wagen'); else t.push('B6-Wagen gerammt: ' + zu(g6).toFixed(1) + ' %, keine Fahrerflucht'); } } }
  pruef(P_('S3'), !f.length, f.length ? f : t);
}

// ================= S4 Unfallwagen =================
if (will('S4')) {
  const f = [], t = [];
  const sp_ = T => T.W.uhr.t;
  // (a) ohne Meldung: steht nach dem Bremsweg, bleibt 10 Spielminuten, fährt dann weiter; außer Sicht 150 m schützt ihn vor der Blase
  { const T = welt({ saat: 231, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 10, 3); if (!R || !R.e || R.e.art !== 'unfall') f.push('(a) kein Unfall'); else {
      const X = R.X, t0 = R.e.t; let steht = null; lauf(T, 8, () => { if (steht === null && V_(T, X) && X.v < 0.05) steht = T.W.uhr.t; });
      if (steht === null) f.push('(a) Unfallwagen hält nicht');
      const sp = T.W.spieler; T.auto = null; sp.x += 150; sp.blick = Math.atan2(-(X ? 0 : 0), 1); const k = T.V.koerper(X); sp.x = k.x + 150; sp.y = k.y; sp.blick = 0;
      let fort = false, faehrt = null; lauf(T, (SOLL.bleib_min * 60 - (T.W.uhr.t - t0)) / 30 - 1, () => { if (!V_(T, X)) fort = true; if (X.v > 0.3) faehrt = T.W.uhr.t; });
      if (fort) f.push('(a) Unfallwagen vor ' + SOLL.bleib_min + ' Spielminuten fort (außer Sicht, Blase/Regel 18)'); if (faehrt !== null) f.push('(a) fährt nach ' + ((faehrt - t0) / 60).toFixed(1) + ' Spielminuten (soll ≥ ' + SOLL.bleib_min + ')');
      sp.x = k.x + 30; sp.y = k.y; let los = null; lauf(T, 15, () => { if (los === null && V_(T, X) && X.v > 2) los = T.W.uhr.t; });
      if (los === null) f.push('(a) fährt nach ' + (SOLL.bleib_min + 7) + ' Spielminuten nicht weiter'); else t.push('(a) steht ' + ((los - t0) / 60).toFixed(1) + ' Spielminuten, fährt dann weiter'); } }
  // (b) mit offener Meldung (B5b): steht länger als 10, höchstens 60 Spielminuten
  { const T = welt({ saat: 232, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 10, 3); if (!R || !R.e) f.push('(b) kein Unfall'); else {
      const X = R.X, t0 = R.e.t; T.W.ereignisse.melde('unfall_meldung', { x: R.e.x, y: R.e.y, reichweite: 0, dauer: 60 * T.W.uhr.tempo, von: 'test', daten: { ereignis: R.e.nr, art: 'unfall', nr: 0 } });
      T.auto = null; const k = T.V.koerper(X), sp = T.W.spieler; sp.x = k.x + 30; sp.y = k.y;
      // die Meldung bleibt offen (die Streife kommt nicht): der Wagen steht bis zur Höchstdauer
      let faehrt = null, offen12 = false; lauf(T, (SOLL.bleib_max_min * 60 + 120 - (T.W.uhr.t - t0)) / 30, () => { const m = (T.W.uhr.t - t0) / 60; const j = T.PW.unfaelle.find(q => q.ev === R.e.nr); if (j) j.t = T.W.uhr.t; if (m > 40 && m < 40.1) offen12 = !!j;
        if (faehrt === null && V_(T, X) && X.v > 2) faehrt = m; });
      if (!offen12) f.push('(b) Meldung bei 40 Spielminuten nicht offen (Fall ungültig)');
      if (faehrt === null) f.push('(b) fährt nach ' + (SOLL.bleib_max_min + 2) + ' Spielminuten nicht weiter'); else if (faehrt < SOLL.bleib_max_min - 1) f.push('(b) fährt nach ' + faehrt.toFixed(1) + ' Spielminuten, obwohl die Meldung offen ist');
      else if (faehrt > SOLL.bleib_max_min + 1) f.push('(b) steht ' + faehrt.toFixed(1) + ' Spielminuten (höchstens ' + SOLL.bleib_max_min + ')');
      else t.push('(b) mit Meldung: steht ' + (faehrt || 0).toFixed(1) + ' Spielminuten'); } }
  // (c) Rempler (Δv 3): kein Halt
  { const T = welt({ saat: 233, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 6, 3); if (!R || !R.e) f.push('(c) kein Stoß'); else { const X = R.X; T.auto = null; T.W.spieler.x += 0; let v = 0; lauf(T, 5, () => { if (V_(T, X)) v = Math.max(v, X.v); }); if (R.e.art !== 'rempler') f.push('(c) Δv 3 kein Rempler (' + R.e.art + ')'); if (v < 2.5) f.push('(c) Rempler: Wagen hält (' + v.toFixed(1) + ' m/s)'); else t.push('(c) Rempler: fährt weiter'); } }
  // (d) Folgewagen: fährt vorbei oder wartet, überlappt nie
  { const T = welt({ saat: 234, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 10, 3); if (!R || !R.e) f.push('(d) kein Unfall'); else { const X = R.X; T.auto = null; const k = T.V.koerper(X), sp = T.W.spieler; sp.x = k.x - Math.sin(k.a) * 8; sp.y = k.y + Math.cos(k.a) * 8;
      lauf(T, 6); const Y = T.V.neu(R.seg.id, 0, { v: 8, klasse: 'normal' }); Y.weg = []; let ue = 0, vor = false; lauf(T, 40, () => { if (!V_(T, Y)) { vor = true; return false; } Y.warten = Math.min(Y.warten, 40); if (V_(T, X) && ueberlappt(rV(T.V, Y), rV(T.V, X))) ue++; if (Y.d - Y.l > X.d) vor = true; });
      if (ue) f.push('(d) Folgewagen überlappt den Unfallwagen in ' + ue + ' Runden'); else t.push('(d) Folgewagen ' + (vor ? 'fährt vorbei' : 'wartet')); } }
  // (e) Wagen der Kerne (Bus): kein Schaden, kein Halt (zweiter Prüfer, Befund 4)
  { const T = welt({ saat: 235, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 12, 3, { typ: 'bus', klasse: 'gross', laenge: 11 }); if (!R || !R.e) f.push('(e) kein Stoß mit dem Bus'); else { const X = R.X; T.auto = null; let v = 0; lauf(T, 8, () => { if (V_(T, X)) v = Math.max(v, X.v); });
      if (zu(X) !== 100) f.push('(e) Bus nimmt Schaden (' + zu(X).toFixed(1) + ' %)'); if (v < 2.5) f.push('(e) Bus hält nach dem Unfall'); if (T.SC.unfallwagen.size) f.push('(e) Bus als Unfallwagen'); else t.push('(e) Bus: kein Schaden, fährt weiter'); } }
  pruef(P_('S4'), !f.length, f.length ? f : t);
}
function V_(T, a) { return T.V.autos.includes(a); }

// ================= S5 Wrack =================
if (will('S5')) {
  const f = [], t = [];
  const T = welt({ saat: 241, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 30, 3); if (!R || !R.e) f.push('kein Unfall'); else {
    const X = R.X; if (zu(X) !== 0) f.push('Δv 27: Wagen ' + zu(X).toFixed(1) + ' % (soll 0)'); { const K = ev(T, 'auto_kaputt'); if (K.length !== (zu(R.w) <= 0 ? 1 : 0) || K.some(e => e.d.wagen !== R.w.id)) f.push('Stufen-Ereignis auch für den Wagen des Verkehrs (' + K.length + ')'); } T.auto = null; const k = T.V.koerper(X), sp = T.W.spieler; sp.x = k.x + 20; sp.y = k.y; sp.blick = Math.PI;
    let fort = false, v = 0; lauf(T, (SOLL.bleib_max_min + 5) * 2, () => { if (!V_(T, X)) fort = true; else v = Math.max(v, X.v); });
    if (fort) f.push('Wrack im Blick fortgenommen'); if (v > 0.5) f.push('Wrack fährt (' + v.toFixed(1) + ' m/s)');
    sp.x = k.x + 100; sp.blick = 0; lauf(T, 1.2); if (V_(T, X)) f.push('Wrack außer Sicht (100 m, weggedreht) nach 1,2 s noch da'); else t.push('Wrack: steht im Blick ' + (SOLL.bleib_max_min + 5) + ' Spielminuten, außer Sicht (100 m) fort'); }
  pruef(P_('S5'), !f.length, f.length ? f : t);
}

// ================= S6 Angefahren ist eine Tat =================
function anfahren(T, vp, m0) {
  // ein Läufer auf dem Gehweg nahe dem Ort; das Auto des Spielers fährt mit vp auf ihn zu (aus 6 m)
  const F = T.F, sp = T.W.spieler; let m = F.leute.filter(x => F.K[x.e][2] === 'gehweg').sort((a, b) => Math.hypot(F.lage(a).x - sp.x, F.lage(a).y - sp.y) - Math.hypot(F.lage(b).x - sp.x, F.lage(b).y - sp.y) || a.nr - b.nr)[0];
  if (m0) m = m0; if (!m) return null; const q = F.lage(m), w = neuesAuto(); T.auto = w; w.a = q.a + Math.PI / 2; let s = -6 - w.l / 2; const r0 = T.W.runde;
  // der Läufer bleibt stehen (sonst geht er bis zum Aufprall weiter, und der Abstand zur Streife stimmt nicht)
  for (let i = 0; i < 30 * 3; i++) { m.v = 0; s += vp / RUNDEN; const ql = F.lage(m); w.x = ql.x + Math.cos(w.a) * s; w.y = ql.y + Math.sin(w.a) * s; w.v = vp; sp.x = w.x; sp.y = w.y; T.W.schritt(); if (T.ev.some(e => e.art === 'angefahren' && e.r >= r0)) break; }
  w.v = 0; lauf(T, 0.5); return { m, w, e: T.ev.find(e => e.art === 'angefahren' && e.r >= r0) };
}
if (will('S6')) {
  const f = [], t = []; let zeugen = 0;
  for (const saat of [251, 252, 253]) {
    const T = welt({ saat, ort: ORT(MARKT) }); lauf(T, 5); const A = anfahren(T, 6); if (!A || !A.e) { f.push('saat ' + saat + ': kein Anfahren'); continue; }
    const tat = ev(T, 'unfall_person')[0]; if (!tat) { f.push('saat ' + saat + ': keine Tat unfall_person'); continue; }
    if (Math.hypot(tat.x - A.e.x, tat.y - A.e.y) > 3) f.push('saat ' + saat + ': Tat ' + Math.hypot(tat.x - A.e.x, tat.y - A.e.y).toFixed(1) + ' m vom Anfahren');
    const Z = T.N.zeugen.filter(z => z.ereignis === tat.nr); zeugen += Z.length; for (const z of Z) { if (z.d > SOLL.sehen_person + 0.5) f.push('Zeuge in ' + z.d + ' m'); if (!z.sah && z.d > SOLL.hoeren_person + 0.5) f.push('Zeuge hörte in ' + z.d + ' m'); }
    t.push('saat ' + saat + ': Tat, ' + Z.length + ' Zeugen');
  }
  if (!zeugen) f.push('Fall leer: keine Zeugen');
  // Streife 38 m mit Sicht → Stufe 1, 4 Punkte (Schwere 2 × 2); 42 m → nicht
  for (const [d, soll] of [[SOLL.sehen_person - 2, true], [SOLL.sehen_person + 2, false]]) {
    // ein Läufer am Bahnhof, zu dem es eine Stelle des Spurnetzes in genau d m mit freier Sicht gibt
    const T = welt({ saat: 254, ort: ORT(BAHNHOF) }); lauf(T, 3); const F = T.F; let m = null, E = null;
    for (const x of F.leute.filter(y => F.K[y.e][2] === 'gehweg').slice(0, 40)) { const q = F.lage(x); E = einheitBei(T, q.x, q.y, d); if (E) { m = x; break; } }
    if (!m) { f.push('keine Stelle ' + d + ' m an 40 Läufern'); continue; }
    const A = anfahren(T, 6, m); if (!A || !A.e) { f.push(d + ' m: kein Anfahren'); continue; } const st = fa(T).stufe, pk = fa(T).punkte;
    const dd = Math.hypot(E.q.x - A.e.x, E.q.y - A.e.y); if (Math.abs(dd - d) > 1.5) { f.push('Abstand Streife – Anfahren ' + dd.toFixed(1) + ' statt ' + d + ' (Fall nicht gültig)'); continue; }
    if (!!st !== soll) f.push('Streife ' + dd.toFixed(1) + ' m: Stufe ' + st); if (soll && pk !== 4) f.push('Anfahren gesehen: ' + pk + ' Punkte (soll 4)'); t.push('Streife ' + dd.toFixed(1) + ' m → Stufe ' + st + (st ? ' (' + pk + ' P.)' : ''));
  }
  pruef(P_('S6'), !f.length, f.length ? f : t);
}

// ================= S7 Fahrerflucht =================
if (will('S7')) {
  const f = [], t = [];
  const fall = (o) => { const T = welt({ saat: o.saat, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, o.vp ?? 10, 0); if (!R || !R.e) return null; const k = T.V.koerper(R.X), u = { x: k.x, y: k.y };
    const E = o.streife ? einheitBei(T, u.x, u.y, o.streife) : null; if (o.warten) lauf(T, o.warten * 2);
    const w = R.w, sp = T.W.spieler, dir = w.a + Math.PI / 2; w.v = 8; const r0 = T.W.runde; let s = 0;
    while (s < o.weg) { s += 8 / RUNDEN; w.x = R.w.x + 0; w.x = u.x + Math.cos(dir) * (s + 4); w.y = u.y + Math.sin(dir) * (s + 4); sp.x = w.x; sp.y = w.y; T.W.schritt(); }
    w.v = 0; lauf(T, 1.5); return { T, R, u, E, fl: ev(T, 'fahrerflucht', r0) }; };
  const a = fall({ saat: 261, weg: SOLL.flucht_m + 5 }); if (!a) f.push('(a) kein Unfall'); else { if (a.fl.length !== 1) f.push('(a) 45 m weg: ' + a.fl.length + ' Taten Fahrerflucht'); else { if (Math.hypot(a.fl[0].x - a.u.x, a.fl[0].y - a.u.y) > 6) f.push('(a) Tat nicht am Unfallort'); t.push('45 m weg: Fahrerflucht am Unfallort'); } }
  const b = fall({ saat: 262, weg: SOLL.flucht_m - 9 }); if (b && b.fl.length) f.push('(b) nur 35 m weg: Fahrerflucht'); else t.push('35 m weg: keine');
  const c = fall({ saat: 263, weg: SOLL.flucht_m + 5, warten: SOLL.flucht_min + 1 }); if (c && c.fl.length) f.push('(c) nach ' + (SOLL.flucht_min + 1) + ' Spielminuten weg: Fahrerflucht'); else t.push((SOLL.flucht_min + 1) + ' Spielminuten gewartet: keine');
  const d = fall({ saat: 264, weg: SOLL.flucht_m + 5, vp: 3 }); if (d && d.fl.length) f.push('(d) nach einem Rempler: Fahrerflucht'); else t.push('Rempler: keine');
  // (e) eine Streife 30 m vom Unfallort mit Sicht sieht die Flucht: Fahndung mit dem Auto in der Beschreibung
  const e = fall({ saat: 265, weg: SOLL.flucht_m + 5, streife: 30 }); if (!e || !e.E) f.push('(e) keine Stelle für die Streife'); else { const B = fa(e.T).beschreibung || {};
    if (!fa(e.T).stufe) f.push('(e) Streife 30 m sieht die Fahrerflucht nicht'); else if (B.auto !== e.T.P.merkmale().auto) f.push('(e) Beschreibung ohne das Auto (' + B.auto + ')'); else t.push('Streife 30 m: Fahndung mit Auto'); }
  // (f) die Streife sieht die Fahrerflucht: 2 Punkte (Schwere 1 × 2)
  if (e && e.E && fa(e.T).stufe) { const T = e.T, n = T.P.meldungen.filter(m => m.art === 'fahrerflucht' && m.quelle === 'polizei').length; if (!n) f.push('(f) keine Meldung der Streife zur Fahrerflucht'); const pk = fa(T).punkte; if (pk !== 2) f.push('(f) Fahrerflucht gesehen: ' + pk + ' Punkte (soll 2)'); else t.push('Fahrerflucht gesehen: 2 Punkte'); }
  // (g) der Fahrer des getroffenen Wagens ruft an: ohne Zeugen und ohne Streife kommt eine Meldung mit dem Auto (zweiter Prüfer, Befund 15)
  if (a) { const T = a.T; let ok = false; lauf(T, 90, () => { if (fa(T).stufe) { ok = true; return false; } }); const B = fa(T).beschreibung || {}; if (!ok) f.push('(g) Fahrerflucht ohne Zeugen: der Fahrer meldet nicht in 90 s'); else if (B.auto !== T.P.merkmale().auto) f.push('(g) Meldung des Fahrers ohne Auto'); else t.push('Fahrer meldet die Fahrerflucht mit dem Auto'); }
  // (h) zwei Unfälle an einem Ort (zwei Wagen, 20 m auseinander, gleich nacheinander): eine Fahrerflucht (Befund 8); (i) Sprung 300 m: keine (Befund 9); (j) Festnahme: keine
  // derselbe Wagen zweimal geht nicht: B4 meldet je Wagen höchstens alle 10 s (= 5 Spielminuten = flucht_s)
  { const T = welt({ saat: 266, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 10, 0); if (R && R.e) { const w = R.w, s = R.seg, r00 = R.e.r;
      const X2 = T.V.neu(s.id, R.X.d + 20, { v: 0, klasse: 'normal', wunsch: 0 }); X2.weg = []; let pd = X2.d - X2.l - 3; w.v = 10; autoAuf(T, s, pd, w); T.W.schritt();
      for (let i = 0; i < 60 && !T.ev.some(x => x.art === 'unfall' && x.d.auto === X2.nr); i++) { pd += 10 / RUNDEN; autoAuf(T, s, pd, w); T.W.schritt(); } w.v = 0; lauf(T, 0.5);
      const u2 = T.ev.find(x => x.art === 'unfall' && x.d.auto === X2.nr), k = T.V.koerper(X2);
      for (let i = 0; i < 30 * 8; i++) { w.x = k.x - Math.sin(k.a) * (i / 4); w.y = k.y + Math.cos(k.a) * (i / 4); T.W.spieler.x = w.x; T.W.spieler.y = w.y; T.W.schritt(); } lauf(T, 1);
      const n = ev(T, 'fahrerflucht', r00).length;
      // der Fall muss zwei Unfälle enthalten (Regel 4), sonst prüft er die Zusammenlegung nicht
      if (!u2) f.push('(h) kein zweiter Unfall'); else if (n !== 1) f.push('(h) zwei Unfälle an einem Ort: ' + n + ' Fahrerfluchten'); else t.push('zwei Unfälle an einem Ort (20 m): eine Fahrerflucht'); } else f.push('(h) kein erster Unfall'); }
  { const T = welt({ saat: 267, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 10, 0); if (R && R.e) { const r0 = T.W.runde; R.w.x += 300; T.W.spieler.x = R.w.x; T.W.spieler.y = R.w.y; lauf(T, 2); if (ev(T, 'fahrerflucht', r0).length) f.push('(i) Sprung 300 m: Fahrerflucht'); else t.push('Sprung: keine Fahrerflucht'); } }
  { const T = welt({ saat: 268, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 10, 0); if (R && R.e) { T.W.ereignisse.melde('festnahme', { x: R.w.x, y: R.w.y, reichweite: 0, dauer: 60, von: 'test', daten: { stufe: 1, eingezogen: { waffen: 0, ware: 0 }, kaution: 0 } }); lauf(T, 0.2);
      const r0 = T.W.runde; for (let i = 0; i < 30 * 8; i++) { R.w.x += 7 / RUNDEN; T.W.spieler.x = R.w.x; T.W.spieler.y = R.w.y; T.W.schritt(); } lauf(T, 1); if (ev(T, 'fahrerflucht', r0).length) f.push('(j) nach der Festnahme: Fahrerflucht'); else t.push('nach der Festnahme: keine Fahrerflucht'); } }
  // (k) Anfahren: Wartepflicht – sofort 45 m weg ist Fahrerflucht (Befund 2, K04)
  { const T = welt({ saat: 269, ort: ORT(MARKT) }); lauf(T, 3); const A = anfahren(T, 6); if (!A || !A.e) f.push('(k) kein Anfahren'); else { const r0 = T.W.runde, w = A.w; for (let i = 0; i < 30 * 8; i++) { w.x += Math.cos(w.a) * 7 / RUNDEN; w.y += Math.sin(w.a) * 7 / RUNDEN; T.W.spieler.x = w.x; T.W.spieler.y = w.y; T.W.schritt(); } lauf(T, 1);
      if (!ev(T, 'fahrerflucht', r0).length) f.push('(k) nach dem Anfahren weggefahren: keine Fahrerflucht'); else t.push('Anfahren und weg: Fahrerflucht');
      const fl = ev(T, 'fahrerflucht', r0)[0]; if (fl) { const Z = T.N.zeugen.filter(z => z.ereignis === fl.nr); if (Z.some(z => !z.sah)) f.push('(k) Fahrerflucht nur gehört (soll: nur gesehen)'); } } }
  pruef(P_('S7'), !f.length, f.length ? f : t);
}

// ================= S8 Werkstatt =================
if (will('S8')) {
  const f = [], t = [];
  const WK = D0.k3p2.werkstaetten;
  const szene = (o = {}) => { const T = welt({ saat: 271, leute: 0, dichte: 0, stunde: o.stunde ?? 14 }); T.W.schritt(); const Wk = WK[o.wk ?? 4], w = neuesAuto(); T.auto = w; w.zustand = o.zustand ?? 40;
    const d = o.ab ?? 20; w.x = Wk.x + d; w.y = Wk.y; w.v = o.v ?? 0; const sp = T.W.spieler; sp.x = w.x; sp.y = w.y; if (o.zu_fuss) T.auto = null;
    if (o.geld !== 0) T.G.schoepfe('sp:bar', o.geld ?? 100000, 'w', 'entwickler'); return { T, w, Wk }; };
  const bar = T => { const S = T.G.stand('sp:bar'); return S.s + S.w; }, kasse = (T, Wk) => { const S = T.G.stand('kasse:' + Wk.id); return S ? S.s + S.w : 0; };
  { const { T, w, Wk } = szene(); const b0 = bar(T), r = T.SC.repariere(), soll = Math.max(SOLL.min_dm, Math.round(SOLL.werkstatt_dm * 0.6 / SOLL.auf_10) * SOLL.auf_10) * 100;
    if (!r || !r.ok) f.push('Reparatur abgelehnt (' + (r && r.grund) + ')'); else {
      if (b0 - bar(T) !== soll) f.push('bezahlt ' + (b0 - bar(T)) / 100 + ' DM statt ' + soll / 100); if (kasse(T, Wk) !== soll) f.push('Kasse der Werkstatt ' + kasse(T, Wk) / 100 + ' DM');
      lauf(T, SOLL.werkstatt_min * 2 - 1); if (zu(w) >= 100) f.push('nach ' + (SOLL.werkstatt_min - 0.5) + ' Spielminuten schon repariert'); lauf(T, 2); if (zu(w) !== 100 || w.kaputt) f.push('nach ' + (SOLL.werkstatt_min + 0.5) + ' Spielminuten ' + zu(w) + ' %');
      if (!ev(T, 'auto_repariert').length) f.push('kein Ereignis auto_repariert'); t.push('40 % → 450 DM, 10 Spielminuten, 100 %'); } }
  // kaputt (0 %) an der Werkstatt: 750 DM
  { const { T, w } = szene({ zustand: 0 }); w.kaputt = true; const b0 = bar(T), r = T.SC.repariere(); if (!r || !r.ok || b0 - bar(T) !== SOLL.werkstatt_dm * 100) f.push('kaputt: ' + (r && (r.ok ? (b0 - bar(T)) / 100 + ' DM' : r.grund))); else { lauf(T, SOLL.werkstatt_min * 2 + 1); if (w.kaputt || zu(w) !== 100) f.push('kaputt: nach der Reparatur ' + zu(w) + ' %, kaputt ' + w.kaputt); else t.push('kaputt → 750 DM, danach heil'); } }
  // 99,5 %: mindestens 10 DM
  { const { T } = szene({ zustand: 99.5 }); const b0 = bar(T), r = T.SC.repariere(); if (!r || !r.ok || b0 - bar(T) !== SOLL.min_dm * 100) f.push('99,5 %: ' + (r && (r.ok ? (b0 - bar(T)) / 100 + ' DM' : r.grund)) + ' (soll ' + SOLL.min_dm + ' DM)'); }
  // 98,5 %: 750 × 0,015 = 11,25 DM → auf 10 DM gerundet 10 DM (nicht aufgerundet 20)
  { const { T } = szene({ zustand: 98.5 }); const b0 = bar(T), r = T.SC.repariere(); if (!r || !r.ok || b0 - bar(T) !== 1000) f.push('98,5 %: ' + (r && (r.ok ? (b0 - bar(T)) / 100 + ' DM' : r.grund)) + ' (soll 10 DM)'); }
  // Samstag (Tag 5): 10 Uhr offen, 14 Uhr zu (7–13 Uhr)
  for (const [h, soll] of [[10, true], [14, false]]) { const { T } = szene({ stunde: 5 * 24 + h }); const r = T.SC.repariere(); if (!!(r && r.ok) !== soll) f.push('Samstag ' + h + ' Uhr: ' + (r && (r.ok ? 'offen' : r.grund)) + ' (soll ' + (soll ? 'offen' : 'zu') + ')'); else t.push('Samstag ' + h + ' Uhr: ' + (soll ? 'offen' : 'zu')); }
  for (const [name, o, grund] of [['35 m weg', { ab: SOLL.werkstatt_m + 5 }, 1], ['geschlossen (19 Uhr)', { stunde: 19 }, 1], ['fährt 2 m/s', { v: 2 }, 1], ['zu Fuß', { zu_fuss: true }, 1], ['zu wenig Geld', { geld: 10000 }, 1], ['heil', { zustand: 100 }, 1]]) {
    const { T, w } = szene(o), b0 = bar(T), z0 = zu(w), r = T.SC.repariere(); lauf(T, SOLL.werkstatt_min * 2 + 1);
    if (r && r.ok) f.push(name + ': repariert'); if (bar(T) !== b0) f.push(name + ': Geld gebucht'); if (zu(w) !== z0) f.push(name + ': Zustand geändert'); t.push(name + ' → ' + (r && r.grund)); void grund; }
  pruef(P_('S8'), !f.length, f.length ? f : t);
}

// ================= S9 Gleichlauf =================
if (will('S9')) {
  const f = [], t = [];
  for (const [ort, saat] of [[BAHNHOF, 281], [MARKT, 282]]) {
    const s = o => { const T = welt(Object.assign({ saat, ort: ORT(ort), polizei_nah: true }, o)); lauf(T, 40); return T.W.pruefsumme(); };
    const a = s({}), b = s({}), c = s({ ohne: true }); if (a !== b) f.push(ort + ': zwei Läufe ungleich'); if (a !== c) f.push(ort + ': mit Kern ' + a + ', ohne ' + c); t.push(ort.split('–')[1].trim() + ': ' + a + ' = ' + c);
  }
  { const s2 = () => { const T = welt({ saat: 283, leute: 0, dichte: 0 }); T.W.schritt(); const R = rammen(T, 10, 3); lauf(T, 5); return [T.W.pruefsumme(), R && R.e ? 1 : 0, T]; };
    const a = s2(), b = s2(); if (a[0] !== b[0]) f.push('mit Unfall: zwei Läufe ungleich'); if (!a[1]) f.push('Fall leer: kein Unfall');
    const T = a[2], s1 = T.W.pruefsumme(); const w = T.auto || neuesAuto(); const z0 = w.zustand; w.zustand = (z0 ?? 100) - 1; const s3 = T.W.pruefsumme(); w.zustand = z0; if (s3 === s1) f.push('Zustand des Kerns nicht in der Prüfsumme'); else t.push('mit Unfall gleich, Zustand in der Prüfsumme'); }
  pruef(P_('S9'), !f.length, f.length ? f : t);
}

// ================= S10 Langlauf =================
if (will('S10')) {
  const f = [], t = []; let n = 0, uw = 0;
  for (const [ort, saat] of [[BAHNHOF, 291], [MARKT, 292], [BAHNHOF, 293]]) {
    const T = welt({ saat, ort: ORT(ort), polizei_nah: true }), V = T.V; lauf(T, 3); const w = neuesAuto(); let ue = 0;
    for (let k = 0; k < 10; k++) {
      const s = geradeSpur(T, T.W.spieler.x, T.W.spieler.y); if (!s) break; const R = rammen(T, 8 + (k % 3) * 4, 0, { seg: s, w }); if (R && R.e) n++;
      T.auto = null; lauf(T, 6, () => { for (const [, U] of T.SC.unfallwagen) { const X = U.a; if (!V.autos.includes(X)) continue; for (const a of V.autos) { if (a === X) continue; const kk = V.koerper(a), kx = V.koerper(X); if (Math.abs(kk.x - kx.x) > 8 || Math.abs(kk.y - kx.y) > 8) continue; if (ueberlappt(rV(V, a), rV(V, X))) ue++; } } });
      w.zustand = 100; w.kaputt = false;
    }
    lauf(T, (SOLL.bleib_max_min + 2) * 2); for (const [, U] of T.SC.unfallwagen) if (!U.wrack && V.autos.includes(U.a)) uw++;
    if (ue) f.push('saat ' + saat + ': ' + ue + ' Runden Überlappen mit einem Unfallwagen');
  }
  if (!n) f.push('Fall leer: kein Unfall'); if (uw) f.push(uw + ' Unfallwagen stehen nach ' + (SOLL.bleib_max_min + 2) + ' Spielminuten noch');
  t.push(n + ' Unfälle, keine Überlappung, keiner steht über ' + SOLL.bleib_max_min + ' Spielminuten');
  pruef(P_('S10'), !f.length, f.length ? f : t);
}

// ================= S11 Spielstart =================
if (will('S11')) {
  const f = []; const T = welt({ saat: 301, leute: 0, dichte: 0, polizei_nah: true }); const w = neuesAuto(); T.auto = w; T.SC.stoss(10); T.W.schritt(); lauf(T, 0.2);
  if (Math.abs(100 - zu(w) - SOLL.k * 100) > 0.6) f.push('Stoß in der ersten Runde: ' + zu(w) + ' %');
  pruef(P_('S11'), !f.length, f.length ? f : ['Stoß in der ersten Runde zählt (' + zu(w).toFixed(1) + ' %)']);
}

// ================= S12 Unberührt =================
if (will('S12')) {
  const f = [], crypto = require('crypto'), sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  const SHA = { 'src/k3/npc.js': '544490488bfcbbc8b83f52ada5cb22f512372c38', 'src/k3/fuss.js': 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8', 'src/k3/polizei.js': 'e919e5afa62469149576e01684e65e407ba95f77',
    'src/k3/fahren.js': '9cdb3bd8afc8222ec7219df72c096a4c6b0b4c96', 'src/k3/npc2.js': 'd409eedc0629fca1dc7b73dcdbe4fbb2d05b82e0', 'tools/welt_motor.html': 'a933aeda99ab156f896248957b1170853621c544',
    'src/k3/polizei2.js': '355ffa61b8546734affdc08a336c404b5dc07f8a' };
  for (const [d, h] of Object.entries(SHA)) if (sha(d) !== h) f.push(d + ' geändert');
  for (const d of ['src/k3/verkehr.js', 'src/k3/verkehrsleute.js', 'src/k3/polizeiwagen.js', 'src/k3/autoklau.js']) if (!STAND_B[d] || STAND_B[d].sha1 !== sha(d)) f.push(d + ' nicht im Stand der Spur');
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(P_('S12'), !f.length, f.length ? f : ['npc.js, npc2.js, polizei.js, polizei2.js, fuss.js, fahren.js, Motor unverändert; verkehr.js, verkehrsleute.js, polizeiwagen.js, autoklau.js wie test/k3-stand-b.json']);
}

// ---------- Ergebnis ----------
let ok = 0; for (const p of PRUEF) { const g = erg.get(p) === true; if (g) ok++; log('  ' + (g ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' · ')); }
const rot = PRUEF.filter(p => erg.get(p) !== true).map(p => p.split(' ')[0]);
if (MUT) { console.log('ROT: ' + rot.join(',')); process.exit(0); }
log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen');
if (OHNE) process.exit(ok === PRUEF.length ? 0 : 1);
// Gegenproben (test/k3-schaden-mutationen.cjs): je Zeile eine Kopie von src/k3 mit einer verfälschten Stelle; muss in den genannten Prüfungen rot werden; der unveränderte Kern im selben Modus ROT leer (F73)
{
  const MU = require(path.join(ROOT, 'test/k3-schaden-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b7-'));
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
