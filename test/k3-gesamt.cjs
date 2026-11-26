// THE BLOCK – Prüfung Gesamtwelt (Paket 10a; Gamedesign-Lauf 13, 26.11.2026, Auftrag 2026-11-26-2121-gamedesign; Bauzettel docs/plan/bauzettel-gesamt-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/gesamt-ausgangswert.txt). Alle Kerne zusammen in einer Welt, Daten = das Objekt D der Probe-Spieldatei (F58).
// Gemessen wird an der Welt selbst (Lage, Tempo, Sicht, Ereignisse, Geld-Töpfe), Sollwerte in SOLL (F66); die Zahlen von Messen werden gegen die eigene Messung geprüft (F56).
// Gegenproben: test/k3-gesamt-mutationen.cjs – je Zeile eine verfälschte Kopie einer Datei aus src/k3 (gesamt.js oder ein anderer Kern), im selben Modus (F73), zählt nur, wenn alles lädt (F68).
// Aufruf: node test/k3-gesamt.cjs [--ohne-gegenproben]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), OHNE = A_.includes('--ohne-gegenproben') || MUT;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const PRUEF = ['G1 Zusammenbau wie die Probe', 'G2 Geld über alles', 'G3 nie im Bild, nie doppelt, keine Geister', 'G4 Verkehr des Hauptspiels (Befunde)', 'G5 Ereignisse und Messen', 'G6 Tat, Meldung, Fahndung, Ende',
  'G7 Warten (Bus, Bahn, Taxi)', 'G8 Fahrten zusammen', 'G9 Monate fern', 'G10 Gleichlauf, unberührt'];
const log = MUT ? () => {} : console.log;
const erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); if (!ok || !MUT) beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Gesamtwelt (test/k3-gesamt.cjs) ===');
if (!fs.existsSync(path.join(DIR, 'gesamt.js'))) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, path.join(DIR, 'gesamt.js')) + ' fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !fs.existsSync(path.join(ROOT, 'art/karte3/gesamt-ausgangswert.txt'))) fs.writeFileSync(path.join(ROOT, 'art/karte3/gesamt-ausgangswert.txt'), z.join('\n') + '\n'); process.exit(1);
}
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
  GS = lade('gesamt');
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }

// ---------- Daten: das Objekt D der Probe-Spieldatei (F58) ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR);
const neueD = () => JSON.parse(DSTR);                                   // jede Welt eigene Daten (F71)

// ---------- Sollwerte (Bauzettel Abschnitt 4; eigene Tabelle des Tests – F66) ----------
const SOLL = { spielsek: 30, laden_min: [3, 5], meldung_min_ab: 2, fahndung_ende_min: [20, 60], warten_bus_s: 150, warten_tram_s: 90, taxi_s: 90, steht_v: 1.0, pleiten_monat: 0.03, geld_monat: 0.10,
  ms_runde: 4, geist_runden: 3, halt_m: 4, halt_weg_m: 6, preis_bus: 320, sicht_nah: 60, sicht_fern: 240, kegel: 1.05, d_halt: 3.5, d_taxi: 45, monate: 4,
  reihe_motor: [['blase', 'stadt'], ['verkehr', 'verkehr'], ['fuss', 'leute']], stand: { 'src/k3/oepnv.js': '6e985d7', 'src/k3/polizei2.js': 'f5fd9d5' } };
const STUFEN = ['uhr', 'ereignisse', 'stufen', 'stadt', 'leute', 'verkehr', 'bewegung', 'folgen'];
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < SOLL.sicht_nah) return true; if (d > SOLL.sicht_fern) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < SOLL.kegel; }
const ORT = n => { const o = D0.orte.find(q => q.n === n); if (!o) throw new Error('Sprungpunkt fehlt: ' + n); return { x: o.x, y: o.z, blick: o.blick || 0 }; };
const summeGeld = G => { let s = 0; for (const T of G.toepfe()) s += T.s + T.w; return s; };
const bilanz = G => { const b = G.bilanz; return b.gs + b.gw - b.vs - b.vw; };
const negativ = G => G.toepfe().filter(T => T.s < 0 || T.w < 0).map(T => T.id);
const bar = G => { const T = G.stand('sp:bar'); return T.s + T.w; };
const kasse = (G, id) => { const T = G.stand(id); return T ? T.s + T.w : 0; };

// ---------- Welt und eigene Beobachtung ----------
const ALLE = { mess_fehler: [], neu_im_bild: [], weg_im_bild: [], neu_blase: [], weg_blase: [], geister: [], pruefe: {}, stoss: 0, stoss_art: {}, verworfen: 0, max_min: 0, geld: [], ms: [], runden: 0, ev: 0 };
function welt(saat, start, o = {}) {
  const T = GS.baue(M, neueD(), Object.assign({ saat, start, sichtbar: sicht }, o));
  const B = T.__b = { autos: new Map(), sp: T.spruenge, ev: [], je_min: new Map(), stale: new Map(), ms: 0, n: 0, stoss0: T.V ? T.V.z.zusammenstoss : 0 };
  T.W.ereignisse.hoere(e => { B.ev.push({ art: e.art, t: T.W.uhr.t, x: e.x, y: e.y, d: e.daten || {} }); const m = Math.floor(T.W.uhr.t / 60); B.je_min.set(m, (B.je_min.get(m) || 0) + 1); });
  return T;
}
const PGR = new Map(); for (const q of D0.k3v.netz.parken) { const k = Math.floor(q.x / 50) + ',' + Math.floor(q.y / 50); (PGR.get(k) || PGR.set(k, []).get(k)).push(q); }
function parken_um(x, y, r) { const o = []; const n = Math.ceil(r / 50); const cx = Math.floor(x / 50), cy = Math.floor(y / 50); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const l = PGR.get((cx + i) + ',' + (cy + j)); if (l) o.push(...l); } return o; }
// Wagen der Gamedesign-Kerne (Typ vom Kern gesetzt); alle übrigen sind Autos der Blase (verkehr.js, in diesen Läufen nicht zu ändern)
const KERN_TYP = new Set(['bus', 'tram', 'taxi', 'lieferwagen']);
function beob(T) {
  const B = T.__b, V = T.V, sp = T.W.spieler, sprung = T.spruenge !== B.sp;
  if (V) {
    const jetzt = new Map();
    // stehende Taxis und Lieferwagen sind gezeichnete Kästen am Platz, kein Auto im Verkehr: wer an so einem Kasten in den Verkehr wechselt (oder umgekehrt), erscheint nicht
    const steh = [].concat(T.TX ? T.TX.stehende() : [], T.Lw ? T.Lw.stehende().filter(m => m.zustand === 'steht') : []), alt = B.steh || [];
    // ebenso ein Auto, das in einen Bordsteinplatz einparkt oder ausparkt (geparkte Autos zeichnet der Motor als Kasten am Platz): Platz bis 6 m, dessen Belegung in dieser Runde wechselte
    const um = parken_um(sp.x, sp.y, SOLL.sicht_fern + 20), fest = new Set(um.filter(q => V.belegt.has(q.id)).map(q => q.id)), f0 = B.fest || fest;
    const wechsel = um.filter(q => fest.has(q.id) !== f0.has(q.id)); B.fest = fest;
    const am_kasten = (x, y) => steh.concat(alt).some(m => Math.hypot(m.x - x, m.y - y) <= 4) || wechsel.some(q => Math.hypot(q.x - x, q.y - y) <= 6);
    for (const a of V.autos) { const tl = teile(V, a), q = tl[1], s = tl.some(p => sicht(p, sp)); jetzt.set(a.nr, { s, typ: a.typ || a.klasse || 'auto', x: q.x, y: q.y });
      if (!B.autos.has(a.nr) && s && !sprung && !am_kasten(q.x, q.y)) { (KERN_TYP.has(a.typ) ? ALLE.neu_im_bild : ALLE.neu_blase).push((a.typ || a.klasse || 'auto') + ' ' + Math.round(Math.hypot(q.x - sp.x, q.y - sp.y)) + ' m t=' + Math.round(T.W.uhr.t)); } }
    for (const [nr, v] of B.autos) if (!jetzt.has(nr) && v.s && !sprung && !am_kasten(v.x, v.y)) (KERN_TYP.has(v.typ) ? ALLE.weg_im_bild : ALLE.weg_blase).push(v.typ + ' ' + Math.round(Math.hypot(v.x - sp.x, v.y - sp.y)) + ' m t=' + Math.round(T.W.uhr.t));
    B.autos = jetzt; B.steh = steh.map(m => ({ x: m.x, y: m.y }));
    // Geister: Wagen, die ein Kern führt, die aber nicht mehr im Verkehr sind (länger als SOLL.geist_runden)
    const da = new Set(V.autos), refs = [];
    if (T.O) for (const b of T.O.busse) if (b.a) refs.push(['bus ' + b.id, b.a]);
    if (T.S) for (const b of T.S.busse) if (b.a) refs.push(['bahn ' + b.id, b.a]);
    if (T.TX) for (const x of T.TX.taxis) if (x.a && x.zustand !== 'weg') refs.push(['taxi ' + x.id, x.a]);
    if (T.Lw) for (const g of T.Lw.wagen) if (g.a) refs.push(['lieferwagen ' + g.nr, g.a]);
    if (T.MB && T.MB.fahrt && T.MB.fahrt.bus.a) refs.push(['fahrt bus', T.MB.fahrt.bus.a]);
    if (T.MT && T.MT.fahrt && T.MT.fahrt.bus.a) refs.push(['fahrt bahn', T.MT.fahrt.bus.a]);
    const st = new Map(); for (const [k, a] of refs) if (!da.has(a)) { const n = (B.stale.get(k) || 0) + 1; st.set(k, n); if (n === SOLL.geist_runden + 1) ALLE.geister.push(k + ' t=' + Math.round(T.W.uhr.t)); } B.stale = st;
    const ds = V.z.zusammenstoss - B.stoss0; if (ds > 0) { ALLE.stoss += ds; for (const s of (V.stoesse || []).slice(-ds)) { const ta = [s.a[0], s.b[0]].map(nr => (jetzt.get(nr) || {}).typ || '?').sort().join('+'); ALLE.stoss_art[ta] = (ALLE.stoss_art[ta] || 0) + 1; } B.stoss0 = V.z.zusammenstoss; }
  }
  B.sp = T.spruenge;
}
function lauf(T, sek, jede) {
  const B = T.__b, n = Math.round(sek * 30);
  for (let k = 0; k < n; k++) {
    const a = process.hrtime.bigint(); T.W.schritt(); B.ms += Number(process.hrtime.bigint() - a) / 1e6; B.n++;
    if (T.G) { const h = Math.floor(T.W.uhr.t / 3600); if (h !== B.h) { B.h = h; (B.geld_h || (B.geld_h = new Map())).set(h, summeGeld(T.G)); } }
    beob(T); if (k % 30 === 0) sammle(T); if (jede && jede(k) === false) break;
  }
}
function sammle(T) {
  for (const [k, v] of Object.entries(T.W.pruefe())) if (v) ALLE.pruefe[k] = Math.max(ALLE.pruefe[k] || 0, v);
  const G = T.G; if (G) { const neg = negativ(G); if (summeGeld(G) !== bilanz(G) || neg.length) ALLE.geld.push('t=' + Math.round(T.W.uhr.t) + ' Summe ' + summeGeld(G) + ' ≠ Bilanz ' + bilanz(G) + (neg.length ? ' negativ: ' + neg.slice(0, 4) : '')); }
}
function schluss(T) { const B = T.__b;
  if (T.mess) { const b = T.mess.bericht(); let mx = 0; for (const v of B.je_min.values()) mx = Math.max(mx, v);
    if (b.ereignisse.max_je_min !== mx) ALLE.mess_fehler.push('Messen höchstens ' + b.ereignisse.max_je_min + ' je Spielminute statt ' + mx);
    if (T.G) for (const x of b.geld.stunden) if (B.geld_h && B.geld_h.has(x.h) && B.geld_h.get(x.h) !== x.summe) { ALLE.mess_fehler.push('Messen Geld Stunde ' + x.h + ': ' + x.summe + ' statt ' + B.geld_h.get(x.h)); break; } } ALLE.verworfen += T.W.ereignisse.verworfen; for (const v of B.je_min.values()) ALLE.max_min = Math.max(ALLE.max_min, v); ALLE.ev += B.ev.length; ALLE.ms.push([B.ms / Math.max(1, B.n), B.n]); ALLE.runden += B.n; sammle(T); }
// Weg im Gehwegnetz (Probe-Daten k3f) vom nächsten Punkt bei (x, y) zu einem Punkt rund r m entfernt
function gehweg(x, y, r) {
  const P = D0.k3f.punkte, nb = new Map(); for (const e of D0.k3f.kanten) { const [a, b] = e; (nb.get(a) || nb.set(a, []).get(a)).push(b); (nb.get(b) || nb.set(b, []).get(b)).push(a); }
  let s = 0, sd = 1e9; P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < sd && nb.has(i)) { sd = d; s = i; } });
  const vor = new Map([[s, -1]]), q = [s]; let ziel = s;
  while (q.length) { const i = q.shift(); if (Math.hypot(P[i][0] - x, P[i][1] - y) >= r) { ziel = i; break; } for (const j of nb.get(i) || []) if (!vor.has(j)) { vor.set(j, i); q.push(j); } }
  const w = []; for (let i = ziel; i !== -1; i = vor.get(i)) w.unshift(P[i]); return w;
}
function gehe(T, w, v, jede) {                                          // Spieler läuft den Weg w mit v m/s ab (Blick in Gehrichtung)
  let i = 1; lauf(T, 600, () => { if (i >= w.length) return false; const s = T.W.spieler, dx = w[i][0] - s.x, dy = w[i][1] - s.y, d = Math.hypot(dx, dy), st = v / 30;
    if (d <= st) { s.x = w[i][0]; s.y = w[i][1]; i++; } else { s.x += dx / d * st; s.y += dy / d * st; s.blick = Math.atan2(dy, dx); } if (jede) jede(); });
}
// ein Wagen steht am Haltepunkt, wenn Nase, Mitte oder Heck bis m daran sind und er steht
const teile = (V, a) => { const q = V.lage(a), k = V.koerper(a); return [q, k, { x: 2 * k.x - q.x, y: 2 * k.y - q.y }]; };
const steht_am = (T, typ, x, y, m) => T.V.autos.find(a => (a.typ === typ || a.klasse === typ) && Math.abs(a.v) < 0.3 && teile(T.V, a).some(p => Math.hypot(p.x - x, p.y - y) <= m));
const MESS = { sprung: [], meldung: [], fahndung: [], warten: [], taxi: [], festnahme_fahrt: [], vergleich: [] };

// ================= G1 Zusammenbau wie die Probe =================
{
  const f = [];
  for (const k of ['k3v', 'k3f', 'k3g', 'k3w', 'k3wt', 'k3n', 'k3n2', 'k3p', 'k3p2', 'k3oe', 'k3sb']) if (!D0[k]) f.push('D.' + k + ' fehlt');
  // erwartete Reihenfolge: Motor, dann die melde_an-Aufrufe der Probe-Dateien in der Reihenfolge von welt3.py (gelesen, nicht abgeschrieben)
  const w3 = fs.readFileSync(path.join(ROOT, 'tools/karte3/welt3.py'), 'utf8'), reihe = SOLL.reihe_motor.slice();
  for (const m of w3.matchAll(/open\('tools\/karte3\/(\w+)_probe\.js'\)/g)) { if (m[1] === 'gesamt') continue; const s = fs.readFileSync(path.join(ROOT, 'tools/karte3/' + m[1] + '_probe.js'), 'utf8');
    for (const q of s.matchAll(/W\.melde_an\('(\w+)', '(\w+)'/g)) reihe.push([q[1], q[2]]); }
  const soll = reihe.map((e, n) => ({ name: e[0], r: STUFEN.indexOf(e[1]), n })).sort((a, b) => a.r - b.r || a.n - b.n).map(e => e.name);
  const T = welt(1, 14 * 3600), ist = T.W.systeme.map(e => e.name).filter(n => n !== 'messen');
  if (JSON.stringify(ist) !== JSON.stringify(soll)) f.push('Reihenfolge ' + ist.join(',') + ' ≠ Probe ' + soll.join(','));
  const st = T.W.systeme.find(e => e.name === 'messen'); if (!st || st.stufe !== 'folgen' || T.W.systeme[T.W.systeme.length - 1].name !== 'messen') f.push('Messen nicht als letztes System in „folgen“');
  for (const k of ['W', 'G', 'Wi', 'Lw', 'Be', 'V', 'B', 'F', 'N', 'N2', 'P', 'Q', 'O', 'MB', 'TX', 'S', 'MT', 'mess']) if (!T[k]) f.push('Teil ' + k + ' fehlt');
  if (T.G && !T.G.stand('npc:raeuber')) f.push('Topf npc:raeuber fehlt (geld_probe.js)');
  // Verknüpfungen der Probe: im Taxi kein Bus/keine Bahn, im Bus kein Taxi/keine Bahn, in der Bahn kein Bus/kein Taxi (Zustand gesetzt, Antworten der Kerne gelesen)
  if (T.MB && T.TX && T.MT) {
    T.TX.fahrt = { taxi: {}, zustand: 'steht' }; if (!T.MB.im_auto() || !T.MT.im_auto()) f.push('im Taxi: Bus/Bahn nicht gesperrt'); T.TX.fahrt = null;
    T.MB.fahrt = { bus: {} }; if (!T.TX.im_bus() || !T.MT.im_auto()) f.push('im Bus: Taxi/Bahn nicht gesperrt'); T.MB.fahrt = null;
    T.MT.fahrt = { bus: {} }; if (!T.TX.im_bus() || !T.MB.im_auto()) f.push('in der Bahn: Taxi/Bus nicht gesperrt'); T.MT.fahrt = null;
    if (T.MB.im_auto() || T.MT.im_auto() || T.TX.im_bus()) f.push('zu Fuß gesperrt');
  }
  // Fahndungsstufe für Mitfahren und Taxi aus Polizei I
  if (T.P && T.MB && T.TX) { const s0 = T.P.fahndung.stufe; T.P.fahndung.stufe = 2; if (T.MB.fahndung() !== 2 || T.TX.fahndung() !== 2 || T.MT.fahndung() !== 2) f.push('Fahndung nicht aus Polizei I'); T.P.fahndung.stufe = s0; }
  pruef(PRUEF[0], !f.length, f.length ? f : ['Reihenfolge wie die Probe (' + ist.length + ' Systeme: ' + ist.join(', ') + ', dann messen); Daten = D der Probe-Spieldatei; Verknüpfungen Bus/Taxi/Bahn und Fahndung wie in den Probe-Dateien']);
}

// ================= Szenen nah (alle Systeme, echte Zeit) =================
// SZ1 Überfall am Kiosk (Sprungpunkt der Probe), Weggehen, Meldung, Fahndung bis zum Ende
function szene_ueberfall(saat, start, weg_m, v) {
  const T = welt(saat, start), o = ORT('Test: Polizei – Überfall am Kiosk (Zeugen melden)'); Object.assign(T.W.spieler, o);
  const Lid = [...T.Be.S.values()].filter(s => s.tuer && s.handel).sort((a, b) => Math.hypot(a.tuer[0] - o.x, a.tuer[1] - o.y) - Math.hypot(b.tuer[0] - o.x, b.tuer[1] - o.y))[0].id;
  lauf(T, 20); const b0 = bar(T.G), r = T.Be.ueberfall(Lid); lauf(T, 8); const beute = bar(T.G) - b0;
  const t_ue = (T.__b.ev.find(e => e.art === 'ueberfall_laden') || {}).t;
  gehe(T, gehweg(T.W.spieler.x, T.W.spieler.y, weg_m), v);
  let ende = null; lauf(T, 420, () => { if (ende === null && T.__b.ev.some(e => e.art === 'fahndung_ende')) ende = T.W.uhr.t; if (ende !== null && T.W.uhr.t > ende + 120) return false; });
  const ev = T.__b.ev, mel = ev.filter(e => e.art === 'polizei_meldung'), st = ev.find(e => e.art === 'fahndung_stufe'), fe = ev.find(e => e.art === 'fahndung_ende'), fn = ev.find(e => e.art === 'festnahme'), ges = ev.filter(e => e.art === 'gesichtet');
  const neu = ev.filter(e => e.art === 'polizei_meldung' || e.art === 'gesichtet').map(e => e.t);
  MESS.meldung.push({ saat, laden: Lid, ok: r && r.ok, beute, t_ue, mel: mel.map(e => [e.d.quelle, (e.t - t_ue) / 60]), stufe: st ? (st.t - t_ue) / 60 : null, ende: fe ? (fe.t - t_ue) / 60 : null, letzte: neu.length ? (Math.max(...neu) - t_ue) / 60 : null, fest: fn ? (fn.t - t_ue) / 60 : null, gesehen: ges.length ? (ges[0].t - t_ue) / 60 : null, weg_m, v, dist: Math.round(Math.hypot(T.W.spieler.x - o.x, T.W.spieler.y - o.y)) });
  const m = T.mess && T.mess.bericht(); MESS.vergleich.push(['ueberfall ' + saat, m]);
  schluss(T); return T;
}
// SZ2 Bus am Markt: warten, einsteigen (Kauf beim Fahrer), mitfahren bis zum nächsten Halt, aussteigen
// Messgröße nach einem Sprung: Bahn steht laut Fahrplan am Halt, ist aber fern (nicht im Verkehr, also unsichtbar) – gezählt über lage_fern des Kerns (nur berichtet, keine Sollgrenze)
function unsichtbar_am(T, h) { return T.__fern_am || 0; }
function hingehen(T, sx, sy) { const w = gehweg(sx, sy, 250).reverse(); Object.assign(T.W.spieler, { x: w[0][0], y: w[0][1] }); w.push([sx, sy]); T.__nah = null;
  gehe(T, w, 1.5, () => { const d = Math.hypot(T.W.spieler.x - sx, T.W.spieler.y - sy); if (T.__nah === null && d <= SOLL.halt_m) T.__nah = T.__b.n; else if (d > SOLL.halt_weg_m) T.__nah = null; }); if (T.__nah === null) T.__nah = T.__b.n; }
const gewartet = T => (T.__b.n - (T.__nah ?? 0)) / 30;
function szene_bus(saat, start) {
  const T = welt(saat, start), o = ORT('Test: Bus – Haltestelle am Markt (Linie 1)'), h = T.O.halt_bei(o.x, o.y, 12); hingehen(T, h.sx, h.sy);
  let w = null; const k0 = kasse(T.G, 'kasse:oepnv');
  lauf(T, SOLL.warten_bus_s + 60, k => { if (w === null && steht_am(T, 'bus', h.x, h.y, SOLL.d_halt)) { w = gewartet(T); return false; } });
  MESS.warten.push({ art: 'bus', halt: h.id, saat, s: w });
  let ein = null, aus = null; if (w !== null) { lauf(T, 0.5); ein = T.MB.einsteigen('schein'); }
  if (ein && ein.ok) lauf(T, 240, () => { const f = T.MB.fahrt; if (!f) return false; if (f.halt !== null && f.halt !== f.ein_i && Math.abs(f.bus.a ? f.bus.a.v : 1) < 0.3) { aus = T.MB.aussteigen(); return false; } });
  MESS.warten[MESS.warten.length - 1].fahrt = { ein: ein && ein.ok ? ein.schein : ein && ein.grund, aus: aus && aus.ok, kasse: kasse(T.G, 'kasse:oepnv') - k0 };
  MESS.vergleich.push(['bus ' + saat, T.mess && T.mess.bericht()]); lauf(T, 10); schluss(T); return T;
}
// SZ3 Bahn am Nordtor: warten, einsteigen, im Wagen Taxi und Bus gesperrt, vorspulen bis zur Endstelle (Sprung), danach Geister zählen
function szene_bahn(saat, start, sprung) {
  const T = welt(saat, start), o = ORT('Test: Straßenbahn – Nordtor (Endstelle Süd)'), h = T.S.halt_bei(o.x, o.y, 12); if (sprung) Object.assign(T.W.spieler, o); else hingehen(T, h.sx, h.sy);
  let w = null;
  lauf(T, SOLL.warten_tram_s + 60, k => {
    if (k % 30 === 0) for (const b of T.S.busse) if (b.modus === 'fern') { const q = T.S.lage_fern(b, T.W.uhr.t); if (q && q.steht && b.K.halte[q.halt].id === h.id) T.__fern_am = (T.__fern_am || 0) + 1; }
    if (w === null && steht_am(T, 'tram', h.x, h.y, SOLL.d_halt)) { w = sprung ? k / 30 : gewartet(T); return false; } });
  const r = { art: 'bahn', halt: h.id, saat, s: w, sprung: !!sprung, unsichtbar: unsichtbar_am(T, h) }; (sprung ? MESS.sprung : MESS.warten).push(r); if (sprung) { schluss(T); return T; }
  if (w !== null) { lauf(T, 0.5); const ein = T.MT.einsteigen('schein'); r.ein = ein.ok ? ein.schein : ein.grund;
    if (ein.ok) { r.bus_gesperrt = !T.MB.einsteigen('schein').ok; r.taxi_gesperrt = !!T.TX.sperre(); lauf(T, 3);
      const zl = T.MT.ziele(), ziel = zl[zl.length - 1]; r.ziel = ziel; r.t_vor = T.W.uhr.t; const alt = new Set(T.V.autos.filter(a => a !== T.MT.fahrt.bus.a).map(a => a.nr)); const v = T.MT.vorspulen(ziel); r.t_nach = T.W.uhr.t; r.alt_da = T.V.autos.filter(a => alt.has(a.nr)).length; r.alt_n = alt.size; r.vor = v.ok ? 'ok' : v.grund; lauf(T, 20); } }
  MESS.vergleich.push(['bahn ' + saat, T.mess && T.mess.bericht()]); schluss(T); return T;
}
// SZ4 Taxi: Anruf an der Zelle (Sprungpunkt), warten bis eins steht, einsteigen – im Taxi Bus und Bahn gesperrt –, Ziel, vorspulen, bezahlt
function szene_taxi(saat, start) {
  const T = welt(saat, start), o = ORT('Test: Taxi – Telefonzelle (Taxi rufen)'); Object.assign(T.W.spieler, o);
  lauf(T, 5); const k0 = kasse(T.G, 'kasse:taxi'), b0 = bar(T.G), an = T.TX.anrufen(); let w = null;
  const z = { saat, an: an.ok ? 'ok' : an.grund, s: null };
  // gerufenes Taxi steht: ein stehendes Taxi (Kasten am Bordsteinplatz der Karte) bis SOLL.d_taxi von der Zelle, Platz aus den Daten der Probe geprüft
  const PK = new Map(D0.k3v.netz.parken.map(q => [q.id, q])), steht_t = () => T.TX.taxis.find(x => x.zustand === 'steht' && x.quelle === 'anruf' && PK.has(x.platz) && Math.hypot(PK.get(x.platz).x - o.x, PK.get(x.platz).y - o.y) <= SOLL.d_taxi);
  if (an.ok) lauf(T, SOLL.taxi_s + 60, k => { if (w === null && steht_t()) { w = k / 30; return false; } });
  z.s = w; MESS.taxi.push(z);
  if (w !== null) { const p = PK.get(steht_t().platz); T.W.spieler.x = p.x + 1; T.W.spieler.y = p.y; lauf(T, 0.2);
    const e = T.TX.einsteigen(); z.ein = e.ok; if (e.ok) { z.bus_gesperrt = !T.MB.einsteigen('schein').ok && T.MB.im_auto(); z.bahn_gesperrt = !T.MT.einsteigen('schein').ok && T.MT.im_auto();
      const ziel = T.TX.ziele().find(q => q.id === 'V0') || T.TX.ziele()[0]; const f = T.TX.fahre(ziel.id); z.fahre = f.ok; lauf(T, 15);
      const Tt = T.P.tat({ nr: 't' + saat, art: 'raub_passant', x: T.W.spieler.x, y: T.W.spieler.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); const v0 = T.TX.vorspulen(); z.vor_fahndung = v0.ok ? 'ok' : v0.grund; T.P.ende();
      const v = T.TX.vorspulen(); z.vor = v.ok ? 'ok' : v.grund; lauf(T, 5);
      z.bezahlt = b0 - bar(T.G); z.kasse = kasse(T.G, 'kasse:taxi') - k0; } }
  MESS.vergleich.push(['taxi ' + saat, T.mess && T.mess.bericht()]); schluss(T); return T;
}
// SZ5 Fahndung und Bus: mit Fahndung einsteigen, Streifen nah an den fahrenden Bus – Festnahme nur, wenn der Bus steht
function szene_fahndung_bus(saat, start) {
  const T = welt(saat, start), o = ORT('Test: Bus – Haltestelle am Markt (Linie 1)'); Object.assign(T.W.spieler, o);
  const h = T.O.halt_bei(o.x, o.y, 12); T.O.hierher(h.id); let ok = false;
  lauf(T, 200, () => { if (steht_am(T, 'bus', h.x, h.y, SOLL.d_halt)) { ok = true; return false; } });
  const r = { saat, bus: ok, ein: null, fest_fahrend: 0, fest_stehend: 0, naehe: 0 }; MESS.festnahme_fahrt.push(r);
  if (!ok) { schluss(T); return T; }
  lauf(T, 0.5); const e = T.MB.einsteigen('schein'); r.ein = e.ok ? e.schein : e.grund; if (!e.ok) { schluss(T); return T; }
  const Tt = T.P.tat({ nr: 'g' + saat, art: 'raub_passant', x: T.W.spieler.x, y: T.W.spieler.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1);
  { const zl = T.MB.ziele(), v = T.MB.vorspulen(zl[zl.length - 1]); r.vor_fahndung = v.ok ? 'ok' : v.grund; }
  let n = 0;
  lauf(T, 150, k => {
    const f = T.MB.fahrt, a = f && f.bus.a; if (!f) return false;
    // eine Streife fährt neben dem fahrenden Bus her (jede Runde bis 8 m neben dem Spieler): festnehmen darf sie erst, wenn der Bus steht
    if (a && Math.abs(a.v) >= SOLL.steht_v) { const s = T.W.spieler, u = T.P.einheiten.find(x => x.art === 'streife'); const q = T.P.nahe_punkte(s.x, s.y, 8).sort((p1, p2) => Math.hypot(p1.x - s.x, p1.y - s.y) - Math.hypot(p2.x - s.x, p2.y - s.y))[0]; if (u && q) { T.P.stelle(u, q.r, q.d, { halt: true }); r.naehe++; } }
    const fest = T.__b.ev.filter(x => x.art === 'festnahme').length; if (fest > n) { n = fest; if (a && Math.abs(a.v) >= SOLL.steht_v) r.fest_fahrend++; else r.fest_stehend++; return false; }
  });
  MESS.vergleich.push(['fahndung_bus ' + saat, T.mess && T.mess.bericht()]); schluss(T); return T;
}
let T_ms = null;
// geht 160 m weg und bleibt stehen (Festnahme möglich) – flieht 500 m mit 5 m/s (die Suche reicht höchstens 400 m: Ende ohne Neues)
const S1 = szene_ueberfall(11, 14 * 3600, 160, 2.0); T_ms = S1;
szene_ueberfall(12, 2 * 86400 + 19 * 3600, 500, 5.0);
szene_bus(21, 8 * 3600); szene_bus(22, 3 * 86400 + 17.5 * 3600);
szene_bahn(41, 9 * 3600); szene_bahn(42, 2 * 86400 + 18.5 * 3600); szene_bahn(43, 9 * 3600, true); szene_bahn(44, 2 * 86400 + 20 * 3600, true);
szene_taxi(51, 15 * 3600); szene_taxi(52, 4 * 86400 + 11 * 3600);
szene_fahndung_bus(61, 86400 + 10 * 3600);

// ================= G2 Geld über alles (nah) =================
{
  const f = ALLE.geld.slice(0, 6);
  for (const w of MESS.warten) if (w.art === 'bus' && w.fahrt && w.fahrt.ein === 'gekauft' && w.fahrt.kasse !== SOLL.preis_bus) f.push('Bus beim Fahrer: Kasse +' + w.fahrt.kasse + ' statt ' + SOLL.preis_bus);
  for (const z of MESS.taxi) if (z.vor === 'ok' && (z.bezahlt <= 0 || z.bezahlt !== z.kasse)) f.push('Taxi: bezahlt ' + z.bezahlt + ', Kasse +' + z.kasse);
  for (const m of MESS.meldung) if (m.ok && !(m.beute > 0)) f.push('Überfall ' + m.laden + ' ohne Beute');
  if (!MESS.warten.some(w => w.art === 'bus' && w.fahrt && w.fahrt.ein === 'gekauft')) f.push('Fall leer: keine Busfahrt mit Kauf beim Fahrer (F69)');
  pruef(PRUEF[1], !f.length, f.length ? f : ['Bilanz in allen Szenen je echte Sekunde 0 (Summe aller Töpfe = geschöpft − vernichtet), kein Topf negativ; Bus beim Fahrer +320 Pf an kasse:oepnv; Taxi: bezahlt = Kasse; Überfälle mit Beute']);
}
// ================= G3 nie im Bild, nie doppelt, keine Geister =================
{
  const f = []; const p = Object.entries(ALLE.pruefe).filter(([k]) => k !== 'verkehr.zusammenstoss');
  if (p.length) f.push('Zähler der Kerne: ' + p.map(([k, v]) => k + '=' + v).join(', '));
  if (ALLE.neu_im_bild.length) f.push('im Bild erschienen ' + ALLE.neu_im_bild.length + ': ' + ALLE.neu_im_bild.slice(0, 5).join('; '));
  if (ALLE.weg_im_bild.length) f.push('im Bild verschwunden ' + ALLE.weg_im_bild.length + ': ' + ALLE.weg_im_bild.slice(0, 5).join('; '));
  if (ALLE.geister.length) f.push('Geister ' + ALLE.geister.length + ': ' + ALLE.geister.slice(0, 5).join('; '));
  if (ALLE.runden < 30 * 600) f.push('Fall leer: nur ' + ALLE.runden + ' Runden');
  pruef(PRUEF[2], !f.length, f.length ? f : [ALLE.runden + ' Runden in 11 Szenen: kein Bus, keine Bahn, kein Taxi, kein Lieferwagen im Bild erschienen oder verschwunden (eigene Sicht), keine Geister, alle Zähler der Kerne 0 (Plätze, Benannte, Fahrten, Einheiten …)']);
}
// ================= G4 Zusammenstöße =================
// Verkehr des Hauptspiels (verkehr.js, Blase): in diesen Läufen nicht zu ändern – Befunde für den Verkehr-/Fahren-Chat, gemessen mit derselben eigenen Sicht wie G3
pruef(PRUEF[3], ALLE.stoss === 0 && !ALLE.neu_blase.length && !ALLE.weg_blase.length, [ALLE.stoss + ' Zusammenstöße in ' + ALLE.runden + ' Runden' + (ALLE.stoss ? ' (' + Object.entries(ALLE.stoss_art).map(([k, v]) => k + ' ' + v).join(', ') + ')' : '') +
  '; Autos der Blase im Bild erschienen ' + ALLE.neu_blase.length + (ALLE.neu_blase.length ? ' (' + ALLE.neu_blase.slice(0, 4).join('; ') + ')' : '') + ', verschwunden ' + ALLE.weg_blase.length + (ALLE.weg_blase.length ? ' (' + ALLE.weg_blase.slice(0, 4).join('; ') + ')' : '')]);
// ================= G5 Ereignisse =================
{
  const f = []; if (ALLE.verworfen) f.push(ALLE.verworfen + ' Ereignisse verworfen (Grenze 200 je Spielminute)'); if (!ALLE.ev) f.push('Fall leer: keine Ereignisse');
  const vm = MESS.vergleich.filter(([, m]) => m && m.ereignisse && m.ereignisse.verworfen !== 0); if (vm.length) f.push('Messen meldet verworfene: ' + vm.map(x => x[0]).join(', '));
  // Messen misst wie die eigene Messung (Warten, Taxi, Geld je Spielstunde, Ereignisse je Spielminute) – hier, damit Befunde in G7 die Gegenproben nicht verdecken
  for (const [n, b] of MESS.vergleich) { if (!/^(bus|bahn) /.test(n)) continue; const sa = +n.split(' ')[1], w = MESS.warten.find(x => x.saat === sa); if (!w || w.s === null) continue;
    const bw = b && b.warten && b.warten[0]; if (!bw || Math.abs(bw.echt_s - w.s) > 0.2) f.push(n + ': Messen Warten ' + (bw ? bw.echt_s : '–') + ' s statt ' + w.s.toFixed(1)); }
  for (const [n, b] of MESS.vergleich) { if (!/^taxi /.test(n)) continue; const sa = +n.split(' ')[1], z = MESS.taxi.find(x => x.saat === sa); if (z.s === null) continue;
    const bt = b && b.taxi && b.taxi[0]; if (!bt || Math.abs(bt.echt_s - z.s) > 0.5) f.push(n + ': Messen Taxi ' + (bt ? bt.echt_s : '–') + ' s statt ' + z.s.toFixed(1)); }
  f.push(...ALLE.mess_fehler.slice(0, 4));
  pruef(PRUEF[4], !f.length, f.length ? f : [ALLE.ev + ' Ereignisse, keines verworfen, höchstens ' + ALLE.max_min + ' in einer Spielminute; Messen misst Warten, Taxi, Geld je Spielstunde und Ereignisse je Spielminute wie der Test']);
}
// ================= G6 Tat, Meldung, Fahndung, Ende =================
{
  const f = [];
  for (const m of MESS.meldung) {
    if (!m.ok) { f.push('Überfall ' + m.laden + ' (saat ' + m.saat + ') nicht möglich'); continue; }
    const ld = m.mel.filter(x => x[0] === 'laden');
    if (!ld.length) f.push('saat ' + m.saat + ': Laden meldet nicht'); else if (ld[0][1] < SOLL.laden_min[0] - 0.05 || ld[0][1] > SOLL.laden_min[1]) f.push('saat ' + m.saat + ': Laden meldet nach ' + ld[0][1].toFixed(1) + ' Spielminuten');
    for (const x of m.mel) if (x[1] < SOLL.meldung_min_ab - 0.05) f.push('saat ' + m.saat + ': Meldung (' + x[0] + ') schon nach ' + x[1].toFixed(1) + ' Spielminuten');
    if (m.stufe === null || !m.mel.length || Math.abs(m.stufe - m.mel[0][1]) > 1.01) f.push('saat ' + m.saat + ': Fahndung beginnt ' + m.stufe + ' statt mit der ersten Meldung');
    if (m.ende === null) f.push('saat ' + m.saat + ': Fahndung endet nicht (bis ' + Math.round(420 * 30 / 60 + 30) + ' Spielminuten)');
    else if (m.fest !== null) { if (Math.abs(m.fest - m.ende) > 0.05) f.push('saat ' + m.saat + ': Ende ' + m.ende.toFixed(1) + ' ≠ Festnahme ' + m.fest.toFixed(1)); if (m.gesehen === null || m.gesehen > m.fest) f.push('saat ' + m.saat + ': Festnahme ohne Sichtung'); }
    else if (m.ende - m.letzte < SOLL.fahndung_ende_min[0] - 0.05 || m.ende - m.letzte > SOLL.fahndung_ende_min[1]) f.push('saat ' + m.saat + ': Ende ' + (m.ende - m.letzte).toFixed(1) + ' Spielminuten nach dem letzten Neuen');
  }
  // Messen misst wie die eigene Messung (±1 Spielminute)
  for (const [n, b] of MESS.vergleich) { if (!n.startsWith('ueberfall')) continue; const m = MESS.meldung.find(x => 'ueberfall ' + x.saat === n);
    if (!b || !b.meldungen || !b.fahndungen) { f.push(n + ': Messen ohne Meldungen/Fahndungen'); continue; }
    const ld = m.mel.find(x => x[0] === 'laden'), bl = b.meldungen.find(x => x.quelle === 'laden');
    if (ld && (!bl || Math.abs(bl.min - ld[1]) > 1.01)) f.push(n + ': Messen Laden-Meldung ' + (bl ? bl.min : '–') + ' statt ' + ld[1].toFixed(1));
    const bf = b.fahndungen[0]; if (m.ende !== null && m.stufe !== null && (!bf || bf.dauer_min === null || Math.abs(bf.dauer_min - (m.ende - m.stufe)) > 1.01)) f.push(n + ': Messen Fahndungsdauer ' + (bf ? bf.dauer_min : '–') + ' statt ' + (m.ende - m.stufe).toFixed(1)); }
  if (!MESS.meldung.some(m => m.fest === null && m.ende !== null)) f.push('Fall leer: keine Fahndung, die ohne Festnahme endet (F69)');
  pruef(PRUEF[5], !f.length, f.length ? f : MESS.meldung.map(m => 'saat ' + m.saat + ' (' + m.weg_m + ' m mit ' + m.v + ' m/s, am Ende ' + m.dist + ' m vom Tatort' + (m.fest !== null ? ', gesehen nach ' + m.gesehen.toFixed(1) + ', festgenommen nach ' + m.fest.toFixed(1) : '') + '): Beute ' + (m.beute / 100).toFixed(0) + ' DM, Meldungen ' + m.mel.map(x => x[0] + ' ' + x[1].toFixed(1)).join(', ') + ' Spielminuten, Fahndung ' + m.stufe.toFixed(1) + '–' + m.ende.toFixed(1) + ' (Ende ' + (m.ende - m.letzte).toFixed(1) + ' nach dem letzten Neuen)'));
}
// ================= G7 Warten =================
{
  const f = [];
  for (const w of MESS.warten) { const g = w.art === 'bus' ? SOLL.warten_bus_s : SOLL.warten_tram_s; if (w.s === null || w.s > g) f.push(w.art + ' ' + w.halt + ' (saat ' + w.saat + '): ' + (w.s === null ? 'kam nicht' : Math.round(w.s) + ' s')); }
  for (const z of MESS.taxi) if (z.an !== 'ok' || z.s === null || z.s > SOLL.taxi_s) f.push('Taxi (saat ' + z.saat + '): ' + (z.an !== 'ok' ? 'Anruf ' + z.an : z.s === null ? 'kam nicht' : Math.round(z.s) + ' s'));
  const sp_ = 'nach einem Sprung an den Halt (nur gemessen): ' + MESS.sprung.map(r => r.halt + ' ' + (r.s === null ? 'kam nicht' : Math.round(r.s) + ' s') + ', davon ' + r.unsichtbar + ' s mit einer Bahn fern (unsichtbar) am Halt').join('; ');
  pruef(PRUEF[6], !f.length, (f.length ? f : [MESS.warten.map(w => w.art + ' ' + w.halt + ' ' + Math.round(w.s) + ' s').join(', ') + ' nach dem Hingehen; Taxi ' + MESS.taxi.map(z => Math.round(z.s) + ' s').join(', ') + ' – Messen misst gleich']).concat([sp_]));
}
// ================= G8 Fahrten zusammen =================
{
  const f = [];
  for (const w of MESS.warten.filter(x => x.art === 'bahn')) if (w.s !== null) { if (w.ein !== 'gekauft' && w.ein !== 'entwertet') f.push('Bahn saat ' + w.saat + ': einsteigen ' + w.ein); else { if (!w.bus_gesperrt || !w.taxi_gesperrt) f.push('in der Bahn: Bus ' + (w.bus_gesperrt ? 'gesperrt' : 'frei') + ', Taxi ' + (w.taxi_gesperrt ? 'gesperrt' : 'frei')); if (w.vor !== 'ok') f.push('Bahn vorspulen: ' + w.vor); } }
  for (const z of MESS.taxi) if (z.ein && z.vor_fahndung !== 'fahndung') f.push('Taxi vorspulen mit Fahndung: ' + z.vor_fahndung);
  for (const w of MESS.warten.filter(x => x.art === 'bahn' && x.vor === 'ok')) if (w.alt_da || !(w.alt_n > 0)) f.push('Sprung beim Vorspulen: ' + w.alt_da + ' von ' + w.alt_n + ' Autos noch da');
  for (const z of MESS.taxi) if (z.ein) { if (!z.bus_gesperrt || !z.bahn_gesperrt) f.push('im Taxi: Bus ' + (z.bus_gesperrt ? 'gesperrt' : 'frei') + ', Bahn ' + (z.bahn_gesperrt ? 'gesperrt' : 'frei')); if (z.vor !== 'ok') f.push('Taxi vorspulen: ' + z.vor); }
  for (const r of MESS.festnahme_fahrt) { if (!r.bus || !r.ein) f.push('Fall leer: Fahndung im Bus (saat ' + r.saat + ': Bus ' + r.bus + ', einsteigen ' + r.ein + ')'); if (r.fest_fahrend) f.push('Festnahme im fahrenden Bus (saat ' + r.saat + ')'); if (!r.fest_stehend) f.push('keine Festnahme im stehenden Bus (saat ' + r.saat + ')'); if (r.vor_fahndung !== 'fahndung') f.push('Bus vorspulen mit Fahndung: ' + r.vor_fahndung); if (r.naehe < 3 * 30) f.push('Fall leer: Streife nur ' + r.naehe + ' Runden neben dem fahrenden Bus'); }
  if (!MESS.taxi.some(z => z.ein) || !MESS.warten.some(w => w.art === 'bahn' && w.vor)) f.push('Fall leer: keine Fahrt im Taxi oder in der Bahn');
  pruef(PRUEF[7], !f.length, f.length ? f : ['im Taxi Bus und Bahn gesperrt, in der Bahn Bus und Taxi gesperrt; vorspulen Bahn und Taxi ohne Fahndung ok; mit Fahndung im Bus und Streife daneben: ' + MESS.festnahme_fahrt.map(r => 'Festnahme fahrend ' + r.fest_fahrend + ', stehend ' + r.fest_stehend).join('; ')]);
}

// ================= G9 Monate fern (Geld, Wirtschaft, Betriebe; aktiver Spieler) =================
const FERN = {};
function fern(mitSpieler) {
  const T = GS.baue(M, neueD(), { saat: 7, start: 0, tempo: 1800, nur: ['geld', 'wirtschaft', 'betriebe'], messen: true }), W = T.W, G = T.G, Be = T.Be;
  const ev = []; W.ereignisse.hoere(e => ev.push({ art: e.art, t: W.uhr.t }), ['laden_pleite', 'laden_neu']);
  const einzel = [...Be.S.values()].filter(s => s.handel && s.tuer && Be.einzel(s.L)).sort((a, b) => a.id < b.id ? -1 : 1);
  const kioske = einzel.filter(s => s.L.art === 'kiosk').slice(0, 6), schutz = einzel.filter(s => s.L.art !== 'kiosk').slice(0, 4);
  const geh = (s) => { W.spieler.x = s.tuer[0]; W.spieler.y = s.tuer[1]; };
  const monat = [], fehl = []; let eigen = null, ue = 0;
  for (let tag = 0; tag < SOLL.monate * 30; tag++) {
    W.laufe(Math.max(0, tag * 86400 + 10 * 3600 - W.uhr.t));
    if (mitSpieler) {
      const k = kioske[tag % kioske.length]; geh(k); const r = Be.ueberfall(k.id);
      if (r.ok) { W.uhr.tempo = 30; W.laufe_echt(8); W.uhr.tempo = 1800; ue++; }
      if (tag % 7 === 0) for (const s of schutz) { geh(s); if (!s.schutz) Be.schutzgeld_fordern(s.id); else Be.schutzgeld_abholen(s.id); }
      if (tag === 1) { const s = einzel.find(x => x.L.art === 'kneipe' && Be.kaufbar(x.id)); if (s) { G.schoepfe('sp:bar', Be.preis(s.id) + 100000, 's', 'entwickler'); geh(s); const r2 = Be.kaufen(s.id); if (r2.ok) eigen = s; } }
      if (eigen && tag > 1) { geh(eigen); const sw = G.stand('sp:bar').w; if (sw >= 100000) Be.einlegen(eigen.id, 100000); if (tag % 7 === 0) Be.abholen(eigen.id); }
    }
    if ((tag + 1) % 30 === 0) { monat.push({ geld: summeGeld(G), pleiten: ev.filter(e => e.art === 'laden_pleite' && e.t >= (tag - 29) * 86400 && e.t < (tag + 1) * 86400).length }); }
    if (summeGeld(G) !== bilanz(G) || negativ(G).length) fehl.push('Tag ' + tag + ': Geld');
  }
  const handel = [...Be.S.values()].filter(s => s.handel).length;
  const b = T.mess && T.mess.bericht();
  return { monat, fehl, handel, ue, eigen: eigen && eigen.id, mess: b, ms: 0 };
}
{
  const f = [];
  const t0 = Date.now(); FERN.mit = fern(true); FERN.ohne = fern(false); FERN.s = (Date.now() - t0) / 1000;
  for (const [n, F] of [['mit Spieler', FERN.mit], ['ohne Spieler', FERN.ohne]]) {
    f.push(...F.fehl.slice(0, 3).map(x => n + ': ' + x));
    F.monat.forEach((m, i) => { if (m.pleiten / F.handel > SOLL.pleiten_monat) f.push(n + ': Monat ' + (i + 1) + ' ' + m.pleiten + ' Pleiten von ' + F.handel + ' Läden (' + (100 * m.pleiten / F.handel).toFixed(1) + ' %)'); });
    for (let i = 2; i < F.monat.length; i++) { const a = F.monat[i].geld / F.monat[i - 1].geld - 1; if (Math.abs(a) > SOLL.geld_monat) f.push(n + ': Geldmenge Monat ' + i + '→' + (i + 1) + ' ' + (100 * a).toFixed(1) + ' %'); }
    if (F.monat.length !== SOLL.monate) f.push(n + ': ' + F.monat.length + ' Monate');
    const bp = F.mess && F.mess.pleiten_monat; if (!bp || bp.length < F.monat.length || F.monat.some((m, i) => bp[i] !== m.pleiten)) f.push(n + ': Messen Pleiten ' + JSON.stringify(bp) + ' statt ' + JSON.stringify(F.monat.map(m => m.pleiten)));
  }
  if (FERN.mit.ue < SOLL.monate * 20) f.push('Fall leer: nur ' + FERN.mit.ue + ' Überfälle'); if (!FERN.mit.eigen) f.push('Fall leer: kein eigener Betrieb');
  const txt = n => FERN[n].monat.map(m => (m.geld / 1e8).toFixed(2) + ' Mio./' + m.pleiten).join(' → ');
  pruef(PRUEF[8], !f.length, f.length ? f : ['mit Spieler (' + FERN.mit.ue + ' Überfälle, Schutzgeld an 4 Läden, eigener Betrieb ' + FERN.mit.eigen + '): Geld/Pleiten je Monat ' + txt('mit') + '; ohne: ' + txt('ohne') + ' (' + FERN.mit.handel + ' Läden; ' + FERN.s.toFixed(0) + ' s)']);
}

// ================= G10 Gleichlauf, unberührt, Rechenzeit =================
{
  const f = [];
  const kurz = (o) => { const T = welt(71, 86400 + 12 * 3600, o), oo = ORT('Test: Bus – Bahnhof (Linien 2 und 3)'); Object.assign(T.W.spieler, oo); const s = []; for (let i = 0; i < 6; i++) { for (let k = 0; k < 300; k++) T.W.schritt(); s.push(T.W.pruefsumme()); } return s.join(','); };
  const a = kurz({}), b = kurz({}), c = kurz({ messen: false });
  if (a !== b) f.push('nicht wiederholbar'); if (a !== c) f.push('Messen ändert den Lauf (mit ≠ ohne)');
  const sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  // übrige Kerne gegen den Stand vor diesem Lauf (31329a0); was die Gesamtprüfung als Befund behoben hat, gegen den Stand nach dem Befund (SOLL.stand)
  for (const d of fs.readdirSync(path.join(ROOT, 'src/k3')).filter(x => x.endsWith('.js') && x !== 'gesamt.js').map(x => 'src/k3/' + x).concat(['tools/welt_motor.html'])) {
    let alt = ''; try { alt = cp.execSync('git -C ' + ROOT + ' show ' + (SOLL.stand[d] || '31329a0') + ':' + d + ' | sha1sum', { encoding: 'utf8' }).split(' ')[0]; } catch (e) { alt = '?'; }
    if (alt !== sha(d)) f.push(d + ' geändert'); }
  const ms = ALLE.ms[0]; if (!ms || ms[0] > SOLL.ms_runde) f.push('Rechenzeit ' + (ms ? ms[0].toFixed(2) : '–') + ' ms je Runde (Überfall-Szene)');
  pruef(PRUEF[9], !f.length, f.length ? f : ['Prüfsummen zweimal gleich, mit und ohne Messen gleich; übrige Kerne und Motor unverändert seit 31329a0 (' + Object.entries(SOLL.stand).map(([d, h]) => d + ' seit ' + h).join(', ') + '); Rechenzeit ' + ALLE.ms.map(x => x[0].toFixed(2)).join('/') + ' ms je Runde']);
}

let n = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) n++; log((ok ? '  ✔ ' : '  ✗ ') + p + ' – ' + (beleg[p] || []).join(' | ')); }
if (!MUT) fs.writeFileSync(path.join(ROOT, 'art/karte3/gesamt-messung.json'), JSON.stringify({ meldung: MESS.meldung, warten: MESS.warten, sprung: MESS.sprung, taxi: MESS.taxi, festnahme_fahrt: MESS.festnahme_fahrt, fern: { mit: FERN.mit.monat, ohne: FERN.ohne.monat, handel: FERN.mit.handel },
  stoss: ALLE.stoss, stoss_art: ALLE.stoss_art, ms: ALLE.ms, runden: ALLE.runden, ev: ALLE.ev, max_min: ALLE.max_min }, null, 1));
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
console.log('ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen');
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-gesamt-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-gesamt-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gesamt-'));
  const gruen0 = new Set(PRUEF.filter(p => erg.get(p)).map(p => p.split(' ')[0])), rot0 = PRUEF.filter(p => !erg.get(p)).map(p => p.split(' ')[0]).join(',');
  const kopie = (datei, alt, neu) => { const d = fs.mkdtempSync(path.join(tmp, 'm')); for (const x of fs.readdirSync(DIR)) if (x.endsWith('.js')) fs.copyFileSync(path.join(DIR, x), path.join(d, x));
    if (datei) { const s = fs.readFileSync(path.join(d, datei), 'utf8'); if (!s.includes(alt)) return null; fs.writeFileSync(path.join(d, datei), s.replace(alt, neu)); } return d; };
  let rot = 0; const fehlt = [], zeilen = [];
  // F73: der unveränderte Kern im Mutationsmodus muss genau die Prüfungen rot zeigen, die im Vergleichslauf rot sind
  { const out = cp.execFileSync('node', [__filename, '--kerne', kopie(null), '--mutation'], { encoding: 'utf8', timeout: 3600000 }); const m = /ROT: (.*)/.exec(out);
    if (!m || m[1].trim() !== rot0) { console.log('Mutationsmodus mit unverändertem Kern anders als der Vergleichslauf: ' + (m ? m[1] : out.slice(-300)) + ' statt ' + (rot0 || '–')); process.exit(1); } }
  const lauf1 = ([name, datei, alt, neu]) => new Promise(res => {
    const d = kopie(datei, alt, neu); if (!d) { fehlt.push(name + ' (Stelle fehlt)'); zeilen.push(name + ': Stelle fehlt'); return res(); }
    cp.execFile('node', [__filename, '--kerne', d, '--mutation'], { encoding: 'utf8', timeout: 3600000 }, (e, out) => {
      out = out || ''; const m = /ROT: (.*)/.exec(out), r = m ? m[1].trim().split(',').filter(x => x && gruen0.has(x)).join(',') : '';
      if (m && r && !/LÄDT NICHT/.test(out)) rot++; else fehlt.push(name + (m && !/LÄDT NICHT/.test(out) ? ' (grün)' : ' (lädt nicht – zählt nicht, F68)'));
      zeilen.push(name + ': ' + (m && !/LÄDT NICHT/.test(out) ? (r || 'grün') : 'lädt nicht')); log('  Gegenprobe ' + name + ': ' + (m && !/LÄDT NICHT/.test(out) ? (r || 'GRÜN') : 'lädt nicht')); res(); }); });
  (async () => { const q = MU.slice(); const w = async () => { while (q.length) await lauf1(q.shift()); }; await Promise.all([w(), w()]);
    const txt = 'ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (fehlt.length ? ' – nicht erkannt: ' + fehlt.join(', ') : '');
    console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/gesamt-test.txt'), txt + '\n' + zeilen.sort().join('\n') + '\n');
    process.exit(n === PRUEF.length && rot === MU.length ? 0 : 1); })();
} else process.exit(n === PRUEF.length ? 0 : 1);
