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
  'G7 Warten (Bus, Bahn, Taxi)', 'G8 Fahrten zusammen', 'G9 Monate fern', 'G10 Gleichlauf, unberührt', 'G11 Hinter Autos (Befund G-3)', 'G12 Prüflücken (Lauf 13/14)'];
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
  // AUSBAU-A (Lauf 5, 28.11.2026): Arbeit und Kleinkram wie in der Probe der Spur (G1 liest ausbau_a_probe.js mit melde_an('arbeit') und melde_an('kleinkram'); war seit Paket A2 rot)
  M.AR = lade('arbeit'); M.KK = lade('kleinkram'); M.AU = lade('aufstieg'); M.IM = lade('immobilien'); M.WA = lade('ware'); M.LA = lade('labor'); M.FD = lade('fund'); M.FM = lade('flohmarkt'); M.TF = lade('telefon'); M.SU = lade('sucht'); M.RA = lade('rausch'); M.SP = lade('spielstand'); M.KU = lade('kurier');   // AUSBAU-A Lauf 18: Kurier vom Kiosk (A7a); Lauf 6: Ware (A6a); Lauf 8: Labor (A6b); Lauf 9: Fund (A8a); Lauf 10: Flohmarkt (A8b); Lauf 11: Telefon (A9)
  // AUSBAU-B Anfang (B4, Auftrag 2026-11-28-2325-ausbau-b): Kern Verkehr ↔ Leute, wenn es ihn gibt – die Probe-Dateien der Spur B melden ihn an (G1 liest alle Probe-Dateien aus welt3.py)
  if (fs.existsSync(path.join(DIR, 'verkehrsleute.js'))) M.VL = lade('verkehrsleute');
  // B5 (Auftrag 2026-11-29-0112-ausbau-b): Polizeiwagen ebenso (Probe-Datei polizeiwagen_probe.js)
  if (fs.existsSync(path.join(DIR, 'polizeiwagen.js'))) M.PW = lade('polizeiwagen');
  // B6 (Auftrag 2026-11-29-0349-ausbau-b): Autoklau ebenso (Probe-Datei autoklau_probe.js)
  if (fs.existsSync(path.join(DIR, 'autoklau.js'))) M.AK = lade('autoklau');
  // B7 (Auftrag 2026-11-29-0533-ausbau-b): Schaden ebenso (Probe-Datei schaden_probe.js)
  if (fs.existsSync(path.join(DIR, 'schaden.js'))) M.SC = lade('schaden');
  // B8 (Auftrag 2026-11-29-0647-ausbau-b): Autohändler ebenso (Probe-Datei autohaendler_probe.js)
  if (fs.existsSync(path.join(DIR, 'autohaendler.js'))) M.AH = lade('autohaendler');
  // B9 (Auftrag 2026-11-29-0754-ausbau-b): Rennen ebenso (Probe-Datei rennen_probe.js)
  if (fs.existsSync(path.join(DIR, 'rennen.js'))) M.RN = lade('rennen');
  // AUSBAU-B Ende
  GS = lade('gesamt');
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }

// ---------- Daten: das Objekt D der Probe-Spieldatei (F58) ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR);
// AUSBAU-A (Lauf 5): Daten der Immobilien (k3im) wie in der Probe-Spieldatei der Spur
const IMD = fs.readFileSync(path.join(ROOT, 'art/karte3/immobilien-daten.json'), 'utf8');
const FDD = fs.readFileSync(path.join(ROOT, 'art/karte3/fund-daten.json'), 'utf8');   // AUSBAU-A Lauf 9: Daten Fund (k3fd)
const FMDD = fs.readFileSync(path.join(ROOT, 'art/karte3/flohmarkt-daten.json'), 'utf8');   // AUSBAU-A Lauf 10: Daten Flohmarkt (k3fm)
const TFDD = fs.readFileSync(path.join(ROOT, 'art/karte3/telefon-daten.json'), 'utf8');   // AUSBAU-A Lauf 11: Daten Telefon-Aufträge (k3tf)
// AUSBAU-A Lauf 18: Haustüren für den Kurier (k3ku) wie welt3.py – aus den Häusern der Daten und den Gehwegen
const KUD = JSON.stringify({ tueren: M.KU.tueren_aus(D0.k3w.haeuser, JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/gehwege.json'), 'utf8'))) });
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDD), k3fm: JSON.parse(FMDD), k3tf: JSON.parse(TFDD), k3ku: JSON.parse(KUD) });   // jede Welt eigene Daten (F71)

// ---------- Sollwerte (Bauzettel Abschnitt 4; eigene Tabelle des Tests – F66) ----------
const SOLL = { spielsek: 30, laden_min: [3, 5], meldung_min_ab: 2, fahndung_ende_min: [20, 60], warten_bus_s: 150, warten_tram_s: 90, taxi_s: 90, steht_v: 1.0, pleiten_monat: 0.03, geld_monat: 0.10,
  ms_runde: 4, geist_runden: 3, halt_m: 4, halt_weg_m: 6, preis_bus: 320, sicht_nah: 60, sicht_fern: 240, kegel: 1.05, d_halt: 3.5, d_taxi: 45, monate: 4,
  reihe_motor: [['blase', 'stadt'], ['verkehr', 'verkehr'], ['fuss', 'leute']], stand: { 'src/k3/oepnv.js': 'b0d6ad6', 'src/k3/strassenbahn.js': '2ec33e4', 'src/k3/polizei2.js': 'b687a8f', 'src/k3/betriebe.js': 'eea47ab', 'src/k3/npc2.js': '0ce007d', 'src/k3/npc.js': '1a1410b', 'src/k3/arbeit.js': 'dcaab24', 'src/k3/kleinkram.js': 'ae8a9ef', 'src/k3/wirtschaft.js': '4e9020a' , 'src/k3/aufstieg.js': 'e27cb36', 'src/k3/immobilien.js': 'f390ebe', 'src/k3/ware.js': 'de9ff88', 'src/k3/labor.js': 'dc2bfdd', 'src/k3/fund.js': '10cd435', 'src/k3/flohmarkt.js': '10cd435', 'src/k3/telefon.js': 'ca843f0', 'src/k3/sucht.js': '4e9020a', 'src/k3/rausch.js': '4a7e206', 'src/k3/spielstand.js': 'f0e818a', 'src/k3/kurier.js': 'fb3b49b'} };   // AUSBAU-A: Lauf 18 – immobilien.js (Befund 12, Schwarz-Anteil beim Verkauf) und spielstand.js (Fassung 3) seit Lauf 18; Lauf 17 – aufstieg.js, betriebe.js, immobilien.js, telefon.js seit A12b (Lauf 15–16, markierte Stellen), spielstand.js seit A12b-Befund 9 (Lauf 17); spielstand.js seit A11a (Lauf 14); ware.js (nimm_heraus) und rausch.js seit A10b (Lauf 13); fund.js (Export kram/tontraeger) und flohmarkt.js seit A8b (Lauf 10); npc.js und kleinkram.js seit Paket A3 (Lauf 5), arbeit.js seit A2 Fassung 2 (Lauf 3); npc.js (Art ticken) und polizei2.js (Haken ware_in_tasche) seit A6a (Lauf 6); immobilien.js (Verkaufs-Zähler), ware.js (einlege), labor.js seit A6b (Lauf 8); fund.js seit A8a (Lauf 9)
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
  T.W.ereignisse.hoere(e => { B.ev.push({ art: e.art, nr: e.nr, t: T.W.uhr.t, x: e.x, y: e.y, d: e.daten || {} }); const m = Math.floor(T.W.uhr.t / 60); B.je_min.set(m, (B.je_min.get(m) || 0) + 1); });
  return T;
}
const PGR = new Map(); for (const q of D0.k3v.netz.parken) { const k = Math.floor(q.x / 50) + ',' + Math.floor(q.y / 50); (PGR.get(k) || PGR.set(k, []).get(k)).push(q); }
function parken_um(x, y, r) { const o = []; const n = Math.ceil(r / 50); const cx = Math.floor(x / 50), cy = Math.floor(y / 50); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const l = PGR.get((cx + i) + ',' + (cy + j)); if (l) o.push(...l); } return o; }
// Wagen der Gamedesign-Kerne (Typ vom Kern gesetzt); alle übrigen sind Autos der Blase (verkehr.js, in diesen Läufen nicht zu ändern) – auch Taxis der Blase (Klasse taxi ohne Typ;
// Lauf 14: ein Taxi der Blase, das bei 241 m mit dem Heck im Blick abgeräumt wurde, zählte als Wagen eines Kerns)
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
    for (const a of V.autos) { const tl = teile(V, a), q = tl[1], s = tl.some(p => sicht(p, sp)); jetzt.set(a.nr, { s, typ: a.typ || a.klasse || 'auto', kern: KERN_TYP.has(a.typ), x: q.x, y: q.y });
      if (!B.autos.has(a.nr) && s && !sprung && !am_kasten(q.x, q.y)) { (KERN_TYP.has(a.typ) ? ALLE.neu_im_bild : ALLE.neu_blase).push((a.typ || a.klasse || 'auto') + ' ' + Math.round(Math.hypot(q.x - sp.x, q.y - sp.y)) + ' m t=' + Math.round(T.W.uhr.t)); } }
    for (const [nr, v] of B.autos) if (!jetzt.has(nr) && v.s && !sprung && !am_kasten(v.x, v.y)) (v.kern ? ALLE.weg_im_bild : ALLE.weg_blase).push(v.typ + ' ' + Math.round(Math.hypot(v.x - sp.x, v.y - sp.y)) + ' m t=' + Math.round(T.W.uhr.t));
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
  // AUSBAU-B Anfang: verkehr.js darf Spur B ändern („verkehr.js ja“, 27.11.); ihr geprüfter Stand steht als Prüfsumme in test/k3-stand-b.json (Wahl W4)
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  // AUSBAU-B Ende
  const sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  // übrige Kerne gegen den Stand vor diesem Lauf (31329a0); was die Gesamtprüfung als Befund behoben hat, gegen den Stand nach dem Befund (SOLL.stand)
  for (const d of fs.readdirSync(path.join(ROOT, 'src/k3')).filter(x => x.endsWith('.js') && x !== 'gesamt.js').map(x => 'src/k3/' + x).concat(['tools/welt_motor.html'])) {
    let alt = ''; try { alt = STAND_B[d] ? STAND_B[d].sha1 : cp.execSync('git -C ' + ROOT + ' show ' + (SOLL.stand[d] || '31329a0') + ':' + d + ' | sha1sum', { encoding: 'utf8' }).split(' ')[0]; } catch (e) { alt = '?'; }
    if (alt !== sha(d)) f.push(d + ' geändert'); }
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  const ms = ALLE.ms[0]; if (!ms || ms[0] > SOLL.ms_runde) f.push('Rechenzeit ' + (ms ? ms[0].toFixed(2) : '–') + ' ms je Runde (Überfall-Szene)');
  pruef(PRUEF[9], !f.length, f.length ? f : ['Prüfsummen zweimal gleich, mit und ohne Messen gleich; übrige Kerne und Motor unverändert seit 31329a0 (' + Object.entries(SOLL.stand).map(([d, h]) => d + ' seit ' + h).join(', ') + '); Rechenzeit ' + ALLE.ms.map(x => x[0].toFixed(2)).join('/') + ' ms je Runde']);
}

// ================= G11 Hinter Autos (Befund G-3; Paket 10b, Lauf 14, Bauzettel bauzettel-feinabstimmung-gd.md Abschnitt 5) =================
// Ein Wagen (Bus, Bahn), der fern ist und laut Fahrplan in den Verkehr kommen dürfte, dessen Platz aber besetzt ist, bleibt fern an der Stelle (Verspätung wächst),
// höchstens SOLL_H.halten_s am Stück; im Blick oder im Gleiswechsel nicht. Gemessen an der Welt: Lage im Fahrplan, Auto im Verkehr, eigene Sicht – Sollwerte in SOLL_H (F66).
const SOLL_H = { band: [113, 125], vor_m: 5, block_s: 20, lang_s: 75, halten_s: { bahn: 30, bus: 60 }, sprung_s: 1200, toleranz_s: 0.5, drift_m: 1.5, einsetzen_s: 1, einsetzen_m: 3, laeuft_m: 5, halt_bis_s: 150,
  lang_bahn: 8, lang_bus: 4, warten_bahn_s: 90, warten_bus_s: 150, vorbei_m: 30, heck_m: 14, haengt_s: 180 };
const MH = { f: [], txt: [] };
function hinter(o) {
  const MODUS = { alles: true }, sichtH = (p, s) => MODUS.alles || sicht(p, s);
  const T = welt(o.saat, o.start, { sichtbar: sichtH, dichte: 0, leute: 0 }), K = o.art === 'bahn' ? T.S : T.O, V = T.V, W = T.W, p0 = ORT(o.ort), h = K.halt_bei(p0.x, p0.y, 12);
  const sp = W.spieler; Object.assign(sp, o.spieler ? o.spieler(K, h) : { x: h.sx, y: h.sy, blick: 0 });
  const r = { name: o.name, ok: true, f: [] }, fehl = x => { r.ok = false; r.f.push(x); };
  // Fall suchen (alles „im Blick“: kein Wagen kommt in den Verkehr), F69: ohne Fall rot
  let b = null, q = null, dvor = new Map();
  for (let k = 0; k < 30 * 900 && !b; k++) { W.schritt(); if (k % 3) continue;
    for (const x of K.busse) { if (x.modus !== 'fern') continue; const y = K.lage_fern(x, W.uhr.t); if (!y) continue; const d = Math.hypot(y.x - sp.x, y.y - sp.y), d0 = dvor.get(x.id); dvor.set(x.id, d);
      if (o.pruefe(K, x, y, d, d0)) { b = x; q = y; break; } } }
  if (!b) { fehl('Fall leer (F69)'); return r; }
  const zu = Math.atan2(q.y - sp.y, q.x - sp.x); sp.blick = o.hinsehen ? zu : zu + Math.PI;
  const blk = V.neu(q.seg, Math.min(V.seg.get(q.seg).L.l - 0.5, q.d + (o.vor ?? SOLL_H.vor_m)), { v: 0, wunsch: 0 }), d0 = blk.d, halte = () => { blk.v = 0; blk.d = d0; blk.steht = 0; blk.warten = 0; blk.weg = []; blk.ziel = null; };
  MODUS.alles = false; const vsp0 = b.vsp, t0 = W.uhr.t, L = (y) => y ? { x: y.x, y: y.y } : null, lag0 = L(q);
  let drift = 0, bewegt = null, vsp_bew = null, ueber = 0, block = true; const dauer = o.block_s ?? SOLL_H.block_s;
  for (let k = 0; k < 30 * dauer; k++) { for (const [ab, w] of o.dreh || []) if (k === ab * 30) sp.blick = zu + w; if (o.sprung && k === o.sprung[0] * 30) { T.sprung(); W.uhr.t += o.sprung[1]; } W.schritt(); halte();
    if (b.a && V.ueberlappen(V.kasten(b.a), V.kasten(blk))) ueber++;
    if (b.modus === 'fern') { const y = K.lage_fern(b, W.uhr.t), m = y ? Math.hypot(y.x - lag0.x, y.y - lag0.y) : 0; if (bewegt === null && m > SOLL_H.drift_m) { bewegt = (k + 1) / 30; vsp_bew = b.vsp; } if (bewegt === null) drift = Math.max(drift, m); } }
  const vsp1 = b.vsp, t1 = W.uhr.t, lag1 = b.modus === 'fern' ? L(K.lage_fern(b, t1)) : null;
  V.entferne(blk); block = false;
  let ein = null, ein_lage = null, ein_sicht = false, am_halt = null; const n_ab = (q.abschnitt + 1) % b.K.plan.m, hz = b.K.halte[n_ab];
  for (let k = 0; k < 30 * SOLL_H.halt_bis_s; k++) { W.schritt();
    if (ein === null && b.modus === 'nah' && b.a) { ein = (k + 1) / 30; const tl = teile(V, b.a); ein_lage = tl[0]; ein_sicht = tl.some(p => sicht(p, sp)); if (!o.halt_bis) break; }
    if (ein !== null && o.halt_bis && b.a && steht_am(T, b.a.typ, hz.x, hz.y, SOLL.d_halt) === b.a) { am_halt = (k + 1) / 30; break; } }
  r.mess = { bahn: b.id, d: Math.round(Math.hypot(q.x - sp.x, q.y - sp.y)), steht: q.steht, vsp_plus: (vsp1 - vsp0) / 30, dauer, drift: +drift.toFixed(2), bewegt, ein, am_halt, ueber };
  o.soll(r, { vsp0, vsp1, vsp_bew, t0, t1, drift, bewegt, ueber, ein, ein_lage, ein_sicht, lag0, lag1, am_halt, fehl, b, q });
  return r;
}
const naht = (K, x, y, d, d0) => !y.steht && y.seg[0] === 'S' && !x.K.halte[y.abschnitt].ankunft && d >= SOLL_H.band[0] && d <= SOLL_H.band[1] && d0 !== undefined && d < d0;
const soll_halten = (r, m) => {
  if (m.bewegt !== null) m.fehl('Lage im Fahrplan bewegt sich nach ' + m.bewegt.toFixed(1) + ' echten s, obwohl der Platz besetzt ist (gehalten werden soll)');
  if (Math.abs((m.vsp1 - m.vsp0) - (m.t1 - m.t0)) > SOLL_H.toleranz_s * 30) m.fehl('Verspätung +' + ((m.vsp1 - m.vsp0) / 30).toFixed(1) + ' s statt +' + ((m.t1 - m.t0) / 30).toFixed(1) + ' s');
  if (m.ueber) m.fehl('Wagen im Verkehr auf dem besetzten Platz (' + m.ueber + ' Runden)');
  if (m.ein === null || m.ein > SOLL_H.einsetzen_s) m.fehl('nach dem Freiwerden ' + (m.ein === null ? 'nicht' : 'erst nach ' + m.ein.toFixed(1) + ' s') + ' im Verkehr');
  else { const dl = m.lag1 ? Math.hypot(m.ein_lage.x - m.lag1.x, m.ein_lage.y - m.lag1.y) : 99; if (dl > SOLL_H.einsetzen_m) m.fehl('eingesetzt ' + dl.toFixed(1) + ' m neben der gehaltenen Stelle'); if (m.ein_sicht) m.fehl('im Blick eingesetzt'); }
};
const soll_ende = (r, m, art) => { const g = SOLL_H.halten_s[art];
  if (m.bewegt === null || Math.abs(m.bewegt - g) > SOLL_H.toleranz_s) m.fehl('gehalten ' + (m.bewegt === null ? 'bis zum Ende (' + SOLL_H.lang_s + ' s)' : m.bewegt.toFixed(1) + ' s') + ' statt ' + g + ' s');
  if (m.vsp_bew !== null && Math.abs((m.vsp_bew - m.vsp0) / 30 - g) > SOLL_H.toleranz_s) m.fehl('Verspätung beim Weiterfahren +' + ((m.vsp_bew - m.vsp0) / 30).toFixed(1) + ' s statt +' + g + ' s');
  if (m.ueber) m.fehl('Wagen im Verkehr auf dem besetzten Platz'); };
const FAELLE_H = [
  { name: 'H1 Bahn am Nordtor', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 81, start: 86400 + 10 * 3600, pruefe: naht, halt_bis: true,
    soll: (r, m) => { soll_halten(r, m); if (m.ein !== null && m.am_halt === null) m.fehl('nach dem Einsetzen nicht am Halt (' + SOLL_H.halt_bis_s + ' s)'); } },
  { name: 'H2 Bahn, Platz lange besetzt', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 82, start: 15 * 3600, pruefe: naht, block_s: SOLL_H.lang_s, soll: (r, m) => soll_ende(r, m, 'bahn') },
  { name: 'H2b Bus, Platz lange besetzt', art: 'bus', ort: 'Test: Bus – Haltestelle am Markt (Linie 1)', saat: 92, start: 86400 + 10 * 3600, pruefe: naht, block_s: SOLL_H.lang_s, soll: (r, m) => soll_ende(r, m, 'bus') },
  // Sprung der Uhr (Vorspulen) während des Wartens: die übersprungene Zeit wird nicht Verspätung (zweiter Prüfer 2.6)
  { name: 'H11 Bahn, Sprung der Uhr', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 91, start: 86400 + 17 * 3600, pruefe: naht, block_s: 8, sprung: [5, SOLL_H.sprung_s],
    soll: (r, m) => { if ((m.vsp1 - m.vsp0) - (m.t1 - m.t0 - SOLL_H.sprung_s) > SOLL_H.toleranz_s * 30 + 30 * 3) m.fehl('Verspätung +' + ((m.vsp1 - m.vsp0) / 30).toFixed(1) + ' s nach einem Sprung von ' + (SOLL_H.sprung_s / 30) + ' s (übersprungene Zeit als Verspätung)'); } },
  { name: 'H3 Bahn im Blick', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 83, start: 86400 + 12 * 3600, pruefe: naht, hinsehen: true, block_s: 3,
    soll: (r, m) => { const dl = m.lag1 ? Math.hypot(m.lag1.x - m.lag0.x, m.lag1.y - m.lag0.y) : 0; if (m.b.modus === 'fern' && dl < SOLL_H.laeuft_m) m.fehl('im Blick gehalten (Lage ' + dl.toFixed(1) + ' m in 3 s)'); if (m.vsp1 !== m.vsp0) m.fehl('Verspätung im Blick +' + ((m.vsp1 - m.vsp0) / 30).toFixed(1) + ' s'); } },
  { name: 'H4 Bus am Markt', art: 'bus', ort: 'Test: Bus – Haltestelle am Markt (Linie 1)', saat: 84, start: 86400 + 9 * 3600, pruefe: naht, halt_bis: true,
    soll: (r, m) => { soll_halten(r, m); if (m.ein !== null && m.am_halt === null) m.fehl('nach dem Einsetzen nicht am Halt'); } },
  { name: 'H5 Bahn am Halt', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 85, start: 86400 + 16 * 3600, vor: 2,
    pruefe: (K, x, y, d) => y.steht && d > 90 && d <= 230 && !x.K.halte[y.halt].ankunft && y.halt !== 0,
    soll: (r, m) => { soll_halten(r, m); if (m.ein !== null && m.b.a && Math.abs(m.b.a.v) > 0.3) m.fehl('am Halt fahrend eingesetzt'); } },
  { name: 'H6 Bahn im Gleiswechsel', art: 'bahn', ort: 'Test: Straßenbahn – Endstelle Nord (Gleiswechsel)', saat: 86, start: 86400 + 11 * 3600, block_s: 2,
    spieler: (K, h) => ({ x: h.sx + 150, y: h.sy, blick: 0 }),
    pruefe: (K, x, y, d) => !y.steht && x.K.halte[y.abschnitt].ankunft && d >= 110 && d <= 255,
    soll: (r, m) => { if (m.vsp1 !== m.vsp0) m.fehl('im Gleiswechsel gehalten: Verspätung +' + ((m.vsp1 - m.vsp0) / 30).toFixed(1) + ' s'); } },
  // im Blick weiter: das Warten beginnt außer Sicht, dann schaut der Spieler 5 s hin und wieder weg – die Bahn bleibt an der Stelle (sonst führe sie unsichtbar zum Halt)
  { name: 'H8 Bahn, Spieler schaut hin', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 88, start: 86400 + 14 * 3600, pruefe: naht, halt_bis: true,
    dreh: [[5, 0], [10, Math.PI]], soll: (r, m) => { soll_halten(r, m); if (m.ein !== null && m.am_halt === null) m.fehl('nach dem Einsetzen nicht am Halt'); } },
  // Heck: ein stehendes Auto 14 m hinter der Nase – für ein 4,5-m-Auto wäre Platz (platzFrei), für die 18-m-Bahn nicht (Befund beim Ausgangswert H5, Lauf 14)
  { name: 'H7 Bahn, Auto am Heck', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 87, start: 86400 + 13 * 3600, vor: -SOLL_H.heck_m,
    pruefe: (K, x, y, d, d0) => naht(K, x, y, d, d0) && y.d >= SOLL_H.heck_m + 6, soll: soll_halten }
];
// H9 Stau: ein Bus im Verkehr, 150–200 m vor dem Spieler, außer Sicht, steht 15 s hinter einem Auto (nicht an der Ampel) – er bleibt im Verkehr (die Blase räumt Stehende ab 120 m nach 5 s ab)
function stau(o) {
  const MODUS = { alles: true }, T = welt(o.saat, o.start, { sichtbar: (p, s) => MODUS.alles || sicht(p, s), dichte: 0, leute: 0 }), K = o.art === 'bahn' ? T.S : T.O, V = T.V, W = T.W, p0 = ORT(o.ort), h = K.halt_bei(p0.x, p0.y, 12), sp = W.spieler;
  Object.assign(sp, { x: h.sx, y: h.sy, blick: 0 }); const r = { name: o.name, ok: true, f: [] }; let b = null, q = null; const dv = new Map();
  for (let k = 0; k < 30 * 900 && !b; k++) { W.schritt(); if (k % 3) continue; for (const x of K.busse) { if (x.modus !== 'fern') continue; const y = K.lage_fern(x, W.uhr.t); if (!y || y.steht || y.seg[0] !== 'S') continue; const d = Math.hypot(y.x - sp.x, y.y - sp.y), d0 = dv.get(x.id); dv.set(x.id, d);
    if (d >= o.band[0] && d <= o.band[1] && d0 !== undefined && d < d0 && V.seg.get(y.seg).L.l - y.d > o.vor + 45) { b = x; q = y; break; } } }
  if (!b) { r.ok = false; r.f.push('Fall leer (F69)'); return r; }
  sp.blick = Math.atan2(q.y - sp.y, q.x - sp.x) + Math.PI; MODUS.alles = false;
  for (let k = 0; k < 30 && b.modus !== 'nah'; k++) W.schritt();
  if (b.modus !== 'nah' || !b.a) { r.ok = false; r.f.push('nicht in den Verkehr gekommen'); return r; }
  const a = b.a, blk = V.neu(a.seg, a.d + o.vor, { v: 0, wunsch: 0 }), d0 = blk.d; let weg = null, stand = 0;
  for (let k = 0; k < 30 * o.s; k++) { W.schritt(); blk.v = 0; blk.d = d0; blk.steht = 0; blk.warten = 0; blk.weg = []; blk.ziel = null; if (Math.abs(a.v) < 0.3) stand++; if (weg === null && !V.autos.includes(a)) weg = (k + 1) / 30; }
  const tl = teile(V, a), dmin = Math.min(...tl.map(p => Math.hypot(p.x - sp.x, p.y - sp.y)));
  if (stand < 30 * 6) { r.ok = false; r.f.push('Fall leer: stand nur ' + (stand / 30).toFixed(1) + ' s'); }
  if (dmin <= 120) { r.ok = false; r.f.push('Fall leer: nur ' + Math.round(dmin) + ' m vom Spieler'); }
  if (weg !== null) { r.ok = false; r.f.push('nach ' + weg.toFixed(1) + ' s aus dem Verkehr genommen (im Stau, außer Sicht, ' + Math.round(dmin) + ' m)'); }
  r.mess = b.id + ' stand ' + (stand / 30).toFixed(0) + ' s im Stau, ' + Math.round(dmin) + ' m vom Spieler' + (weg === null ? ', blieb im Verkehr' : ', abgeräumt nach ' + weg.toFixed(1) + ' s');
  V.entferne(blk); return r;
}
for (const o of [{ name: 'H9 Bus im Stau', art: 'bus', ort: 'Test: Bus – Haltestelle am Markt (Linie 1)', saat: 89, start: 86400 + 11 * 3600, band: [150, 200], vor: 12, s: 15 },
  { name: 'H10 Bahn im Stau', art: 'bahn', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', saat: 90, start: 86400 + 15 * 3600, band: [130, 250], vor: 10, s: 15 }]) {
  const r = stau(o); MH.txt.push(r.name + (r.mess ? ' (' + r.mess + ')' : '')); if (!r.ok) MH.f.push(r.name + ': ' + r.f.join('; ')); }
for (const o of FAELLE_H) { const r = hinter(o); MH.txt.push(r.name + (r.mess ? ' (' + r.mess.bahn + ' ' + r.mess.d + ' m: Verspätung +' + r.mess.vsp_plus.toFixed(1) + ' s in ' + r.mess.dauer + ' s, Lage ±' + r.mess.drift + ' m' + (r.mess.bewegt !== null ? ', läuft nach ' + r.mess.bewegt.toFixed(1) + ' s' : '') + (r.mess.ein !== null ? ', im Verkehr nach ' + r.mess.ein.toFixed(2) + ' s' : '') + (r.mess.am_halt !== null ? ', am Halt nach ' + r.mess.am_halt.toFixed(0) + ' s' : '') + ')' : '')); if (!r.ok) MH.f.push(r.name + ': ' + r.f.join('; ')); }
// Langlauf: hingehen (250 m Gehweg) und warten – volle Welt, eigene Sicht wie G3 (im Bild erschienen/verschwunden, Geister, Zusammenstöße)
{
  const z0 = { neu: ALLE.neu_im_bild.length, weg: ALLE.weg_im_bild.length, geist: ALLE.geister.length, stoss: ALLE.stoss }, w = [];
  const ll = (art, ort, saat, start) => { const T = welt(saat, start), K = art === 'bahn' ? T.S : T.O, p0 = ORT(ort), h = K.halt_bei(p0.x, p0.y, 12); hingehen(T, h.sx, h.sy);
    let s = null, vorbei = 0; const gesehen = new Set(), wer = [], verkehr = [];
    // vom Verkehr abgeräumt, weil er hing (verkehr.js Regel 18, „letzter Ausweg“): danach fährt der Wagen fern weiter – Befund Verkehr (G4), nicht G-3
    const haengt = new Map(), ent = T.V.entferne.bind(T.V); T.V.entferne = (a, g) => { if (g === 'entfernt_haengt' && a.bus) haengt.set(a.bus, T.W.uhr.t); return ent(a, g); };
    lauf(T, (art === 'bahn' ? SOLL_H.warten_bahn_s : SOLL_H.warten_bus_s) + 60, k => { if (k % 3 === 0) for (const b of K.busse) if (b.modus === 'fern') { const y = K.lage_fern(b, T.W.uhr.t); if (y && Math.hypot(y.x - h.sx, y.y - h.sy) <= SOLL_H.vorbei_m && !gesehen.has(b.id + ':' + y.runde + ':' + y.abschnitt)) { gesehen.add(b.id + ':' + y.runde + ':' + y.abschnitt); if (haengt.has(b.id) && T.W.uhr.t - haengt.get(b.id) < SOLL_H.haengt_s * 30) { verkehr.push(b.id + ' t=' + Math.round(T.W.uhr.t) + ' (abgeräumt t=' + Math.round(haengt.get(b.id)) + ')'); continue; } vorbei++; wer.push(b.id + (y.steht ? ' steht H' + y.halt : ' A' + y.abschnitt) + ' t=' + Math.round(T.W.uhr.t)); } }
      if (s === null && steht_am(T, art === 'bahn' ? 'tram' : 'bus', h.x, h.y, SOLL.d_halt)) { s = gewartet(T); return false; } });
    w.push({ art, saat, s, vorbei, wer, verkehr, gehalten: K.z.gehalten || 0, halt: h.id }); };
  for (let i = 0; i < SOLL_H.lang_bahn; i++) ll('bahn', 'Test: Straßenbahn – Nordtor (Endstelle Süd)', 100 + i, (i % 3) * 86400 + (8 + (i * 7) % 14) * 3600 + i * 400);
  for (let i = 0; i < SOLL_H.lang_bus; i++) ll('bus', 'Test: Bus – Haltestelle am Markt (Linie 1)', 120 + i, (i % 3) * 86400 + (8 + (i * 5) % 13) * 3600 + i * 300);
  for (const x of w) { const g = x.art === 'bahn' ? SOLL_H.warten_bahn_s : SOLL_H.warten_bus_s; if (x.s === null || x.s > g) MH.f.push('Langlauf ' + x.art + ' saat ' + x.saat + ': ' + (x.s === null ? 'kam nicht' : Math.round(x.s) + ' s')); if (x.vorbei) MH.f.push('Langlauf ' + x.art + ' saat ' + x.saat + ' an ' + x.halt + ': ' + x.vorbei + '× fern bis ' + SOLL_H.vorbei_m + ' m am Wartenden vorbei (' + x.wer.join(', ') + ')'); }
  MH.weg = ALLE.weg_im_bild.slice(z0.weg);
  const dz = { neu: ALLE.neu_im_bild.length - z0.neu, weg: ALLE.weg_im_bild.length - z0.weg, geist: ALLE.geister.length - z0.geist, stoss: ALLE.stoss - z0.stoss };
  if (dz.neu || dz.weg || dz.geist) MH.f.push('Langlauf: im Bild erschienen ' + dz.neu + ', verschwunden ' + dz.weg + ', Geister ' + dz.geist + (dz.neu ? ' (' + ALLE.neu_im_bild.slice(z0.neu, z0.neu + 3).join('; ') + ')' : '') + (dz.weg ? ' (verschwunden: ' + MH.weg.slice(0, 3).join('; ') + ')' : ''));
  MH.txt.push('Langlauf (hingehen, warten): ' + w.map(x => x.art + ' ' + (x.s === null ? '–' : Math.round(x.s)) + ' s' + (x.vorbei ? ' (' + x.vorbei + '× fern vorbei)' : '')).join(', ') + '; Zusammenstöße ' + dz.stoss);
  const vk = w.filter(x => x.verkehr.length).map(x => x.art + ' saat ' + x.saat + ' an ' + x.halt + ': ' + x.verkehr.join(', '));
  if (vk.length) pruef(PRUEF[3], false, ['Langlauf G11: vom Verkehr abgeräumt (hing) und danach fern am Wartenden vorbei – ' + vk.join('; ')]);
  MESS.hinter = { faelle: MH.txt, lang: w };
}
pruef(PRUEF[10], !MH.f.length, MH.f.length ? MH.f.concat(MH.txt) : MH.txt);

// ================= G12 Prüflücken (Paket 10b Teil 2, Lauf 15, Bauzettel bauzettel-feinabstimmung2-gd.md Abschnitt 5) =================
// Lücken des zweiten Prüfers aus Lauf 14 (Warten, Platz, Festhängen, Puffer am Endhalt) und Lauf 13 (Messen über daten.tat, eigenes Auto, Bestechung, pleiter Laden, Taxistand).
// Gemessen an der Welt (Lage, Tempo, Ereignisse, Geld, Kästen); Sollwerte in SOLL_P (F66); jeder Fall prüft zuerst, dass er etwas enthält (F69).
const SOLL_P = { tat_min: 0.15, paar_m: 12, mitte_m: 7, p1_weg_m: 160, p1_vor_s: 20, ue_s: 8, p1_nach_s: 30, halt_s: 8, halt_tol: [0.25, 0.2], spaet_s: 40, p2_weg_m: 140, p2_spaeter_s: 3.5, p2_weg_s: 2, p2_f_s: 600,
  weg_m: 400, laeuft_m: 5, p3_wartet_s: 4, vsp_tol_s: 0.3, haengt_s: [45, 50], p5_steht_s: 30, p5_abstand_m: 120, sprung_m: 15, nachruecken_s: 10, vorher_s: 5,
  luecke: [7, 9.5], aufholen: [28, 35], aufholen_v: 10, mit_v: 8, mit_luecke: 12, boegen: [30, 41], spalt: [0.5, 1.3, -0.5], kasten_hinter_m: 11, bus_b: 1.2, auto_b: 0.875, bestechen_dm: 1000, blick_s: 30, fern_s: 3,
  p10: { abstand_m: 180, blick_r: 1.2, stueck_m: 30, anfang_m: 20, hinten_m: 3, vorn_m: 12, s: 3, wartet_s: 2, ohne_s: 0.2 } };
const MP = { f: [], txt: [] }, fall = (n, ok, txt) => { MP.txt.push(n + ': ' + txt); if (!ok) MP.f.push(n + ': ' + txt); };
const offen_laeden = T => [...T.Be.S.values()].filter(s => s.tuer && s.handel && s.stand === 'offen');
// P1 Messen ordnet die Meldung der gemeldeten Tat zu (nicht dem letzten Ladenüberfall): zwei Läden nebeneinander, vom selben Punkt aus nacheinander überfallen –
// der erste ruft erst an, wenn der Spieler weg ist (laden_nah_m), also nach dem zweiten Überfall
{
  const T = welt(11, 14 * 3600), NL = D0.k3n.laeden, f0 = [];
  const L_ = offen_laeden(T).filter(s => NL[s.id]).sort((a, b) => a.id < b.id ? -1 : 1); let A = null, Bl = null, mid = null;
  for (const a of L_) { if (A) break; for (const b of L_) { if (b === a) continue; const m = { x: (NL[a.id][0] + NL[b.id][0]) / 2, y: (NL[a.id][1] + NL[b.id][1]) / 2 };
    if (Math.hypot(NL[a.id][0] - NL[b.id][0], NL[a.id][1] - NL[b.id][1]) <= SOLL_P.paar_m && Math.hypot(a.L.x - m.x, a.L.y - m.y) <= SOLL_P.mitte_m && Math.hypot(b.L.x - m.x, b.L.y - m.y) <= SOLL_P.mitte_m) { A = a; Bl = b; mid = m; break; } } }
  let r1 = { ok: false }, r2 = null;
  if (A) { Object.assign(T.W.spieler, mid); lauf(T, SOLL_P.p1_vor_s); r1 = T.Be.ueberfall(A.id); lauf(T, SOLL_P.ue_s); const r = T.Be.ueberfall(Bl.id); if (r.ok) r2 = Bl.id; }
  if (r2) { lauf(T, SOLL_P.ue_s); gehe(T, gehweg(T.W.spieler.x, T.W.spieler.y, SOLL_P.p1_weg_m), 2.0); lauf(T, SOLL_P.p1_nach_s);
    // dazu eine Tat, die kein Ladenüberfall ist (Raub an einem Passanten, über die Ereignisse), und eine Meldung mit dem Schlüssel der Bestechung ('n' + Nummer, polizei.js Zeile 224)
    const sp = T.W.spieler; T.W.ereignisse.melde('raub_passant', { x: sp.x, y: sp.y, reichweite: 30, dauer: 60, von: 'test', daten: {} }); lauf(T, 3);
    const er = T.__b.ev.filter(e => e.art === 'raub_passant').pop(), Tr = er && T.P.taten.get(er.nr); if (Tr) { lauf(T, 4); T.P.meldung(Tr, 'zeuge', true, -1); lauf(T, 2);
      const Tn = T.P.tat({ nr: 'n' + er.nr, art: 'bestechung', x: sp.x, y: sp.y, daten: {} }); lauf(T, 2); T.P.meldung(Tn, 'zeuge', true, -1); lauf(T, 1); } }
  const ev = T.__b.ev, tnr0 = new Map(ev.map(e => [e.nr, e.t])), tnr = { get: k => tnr0.get(typeof k === 'string' && k[0] === 'n' ? +k.slice(1) : k) }, mel = ev.filter(e => e.art === 'polizei_meldung'), mb = T.mess.bericht().meldungen;
  let fremd = 0; const f = [];
  mel.forEach((e, i) => { const t0 = tnr.get(e.d.tat), uel = ev.filter(x => x.art === 'ueberfall_laden' && x.t <= e.t).pop(); if (t0 === undefined) return; if (uel && uel.nr !== e.d.tat) fremd++;
    const soll = (e.t - t0) / 60, m = mb[i]; if (!m || m.min === null || Math.abs(m.min - soll) > SOLL_P.tat_min) f.push('Meldung ' + (i + 1) + ' (' + e.d.quelle + '): Messen ' + (m ? m.min : '–') + ' statt ' + soll.toFixed(1) + ' Spielminuten'); });
  if (!r1.ok || !r2) f.push('Fall leer: Überfälle ' + (A && A.id) + ' ' + r1.ok + ' / ' + r2 + ' (F69)'); if (!fremd) f.push('Fall leer: keine Meldung zu einer Tat, nach der ein weiterer Überfall kam (F69) [' + mel.map(e => e.d.quelle + '/' + e.d.tat + '@' + Math.round(e.t)).join(' ') + '] Überfälle [' + ev.filter(x => x.art === 'ueberfall_laden').map(x => x.nr + '@' + Math.round(x.t)).join(' ') + ']');
  if (mb.length !== mel.length) f.push('Messen zählt ' + mb.length + ' Meldungen statt ' + mel.length);
  for (const [q, n] of [['raub_passant', 'Raub'], ['n', 'Bestechung']]) if (!mel.some(e => q === 'n' ? String(e.d.tat)[0] === 'n' : e.d.art === q)) f.push('Fall leer: keine Meldung zu ' + n + ' (F69)');
  fall('P1 Messen: Meldung → ihre Tat', !f.length, f.length ? f.join('; ') : mel.length + ' Meldungen [' + mel.map(e => e.d.quelle + '/' + e.d.tat + '@' + Math.round(e.t)).join(' ') + '] Überfälle [' + ev.filter(x => x.art === 'ueberfall_laden').map(x => x.nr + '@' + Math.round(x.t)).join(' ') + '] (' + fremd + ' zu der früheren Tat nach dem zweiten Überfall) – Messen rechnet jede ab ihrer Tat');
}
// P2 Puffer am Endhalt (zweiter Prüfer Lauf 14, 2.8, und Lauf 15): ein verspäteter Bus kommt am Endhalt an – er steht 8 s ab seiner Ankunft, wie er auch dorthin kommt:
// (a) fern angekommen, gleich stehend eingesetzt; (b) fern angekommen, 3,5 s später eingesetzt (steht noch 4,5 s); (c) dasselbe wie (a) am Endhalt 1 (Ende der Runde);
// (d) nur fern (Lage im Fahrplan steht 8 s); (e) nah angekommen, nach 2 s vom Verkehr genommen (Spieler weg) – fern fährt er nicht vor Ankunft + 8 s ab;
// (f) fern über den Endhalt (Puffer), am nächsten Halt 3,5 s nach der Ankunft eingesetzt – steht noch 4,5 s (Gegenprobe Q21 blieb ohne diesen Fall grün)
function p2(o) {
  const MODUS = { alles: true }, T = welt(o.saat, 86400 + 9 * 3600, { sichtbar: (p, s) => MODUS.alles || sicht(p, s), dichte: 0, leute: 0 }), K = T.O, W = T.W, sp = W.spieler, f = [];
  const Lk = K.linien[0], P = Lk.plan, H = o.halt0 ? 0 : P.e, he = Lk.halte[H], an = P.an[H], vorher = H === 0 ? P.m - 1 : P.e - 1;
  const w = gehweg(he.sx, he.sy, SOLL_P.p2_weg_m), z = w[w.length - 1]; Object.assign(sp, { x: z[0], y: z[1], blick: Math.atan2(z[1] - he.y, z[0] - he.x) });
  let b = null; for (let k = 0; k < 30 * 900 && !b; k++) { W.schritt(); if (k % 3) continue; for (const x of K.busse) { if (x.modus !== 'fern' || x.linie !== Lk.id) continue; const y = K.lage_fern(x, W.uhr.t);
    if (y && !y.steht && y.abschnitt === vorher && an - y.tau > 5 * 30 && an - y.tau < 60 * 30) { b = x; break; } } }
  if (!b || !he.ende) return { ok: false, txt: 'Fall leer: kein Bus vor ' + he.id + ' (F69)' };
  b.vsp += SOLL_P.spaet_s * 30; if (o.nah) MODUS.alles = false;
  const steht_fern = () => { const y = K.lage_fern(b, W.uhr.t); return !!(y && y.steht && y.halt === H); };
  let ank = null, ein = null, ab = null, stehend = false, weg = null;
  if (o.danach) { let durch = false, H2 = (H + 1) % P.m, h2 = Lk.halte[H2];
    for (let k = 0; k < 30 * SOLL_P.p2_f_s && ank === null; k++) { W.schritt(); const y = K.lage_fern(b, W.uhr.t); if (y && y.steht && y.halt === H) durch = true; if (durch && y && y.steht && y.halt === H2) ank = W.uhr.t; }
    if (ank === null || !(b.puffer_d > 0)) return { ok: false, txt: 'Fall leer: ' + b.id + ' nicht über den Endhalt mit Puffer an ' + h2.id + ' (durch ' + durch + ', an ' + ank + ', Puffer ' + b.puffer_d + ', F69)' };
    const w2 = gehweg(h2.sx, h2.sy, SOLL_P.p2_weg_m), z2 = w2[w2.length - 1]; Object.assign(sp, { x: z2[0], y: z2[1], blick: Math.atan2(z2[1] - h2.y, z2[0] - h2.x) });
    for (let k = 0; k < 30 * 30 && ab === null; k++) { W.schritt(); const t = W.uhr.t; if (MODUS.alles && t >= ank + SOLL_P.p2_spaeter_s * 30) MODUS.alles = false;
      if (ein === null && b.modus === 'nah' && b.a) { ein = t; stehend = Math.abs(b.a.v) < 0.3; }
      if (ein !== null) { const e = T.__b.ev.find(x => x.art === 'bus_faehrt' && x.d.bus === b.id && x.t >= ein); if (e) ab = e.t; } }
    const st2 = ein !== null && ab !== null ? (ab - ein) / 30 : null, soll2 = SOLL_P.halt_s - SOLL_P.p2_spaeter_s;
    if (ein === null || !stehend) return { ok: false, txt: 'Fall leer: ' + b.id + ' an ' + h2.id + (ein === null ? ' nicht eingesetzt' : ' fahrend eingesetzt') + ' (F69)' };
    if (st2 === null || st2 < soll2 - SOLL_P.halt_tol[0] || st2 > soll2 + SOLL_P.halt_tol[1]) return { ok: false, txt: b.id + ' an ' + h2.id + ' nach dem Endhalt: steht ' + (st2 === null ? 'bis zum Ende' : st2.toFixed(1) + ' s') + ' statt ' + soll2 + ' s' };
    return { ok: true, txt: b.id + ' nach dem Endhalt ' + he.id + ' (Puffer) an ' + h2.id + ' ' + SOLL_P.p2_spaeter_s + ' s nach der Ankunft eingesetzt: steht ' + st2.toFixed(1) + ' s' }; }
  for (let k = 0; k < 30 * 200 && ab === null; k++) { W.schritt(); const t = W.uhr.t;
    if (!o.nah) { if (ank === null && b.modus === 'fern' && steht_fern()) { ank = t; if (!o.nur_fern) MODUS.alles = (o.spaeter_s || 0) > 0; }
      if (ank !== null && MODUS.alles && !o.nur_fern && t >= ank + (o.spaeter_s || 0) * 30) MODUS.alles = false;
      if (ein === null && b.modus === 'nah' && b.a) { ein = t; stehend = Math.abs(b.a.v) < 0.3; }
      if (o.nur_fern) { if (ank !== null && !steht_fern()) ab = t; }
      else if (ein !== null) { const e = T.__b.ev.find(x => x.art === 'bus_faehrt' && x.d.bus === b.id && x.t >= ein); if (e) ab = e.t; } }
    else { if (ank === null) { const e = T.__b.ev.find(x => x.art === 'bus_haelt' && x.d.bus === b.id && x.d.halt === he.id); if (e) ank = e.t; }
      if (ank !== null && weg === null && t >= ank + SOLL_P.p2_weg_s * 30) { const fo = D0.orte.map(x => ({ x: x.x, y: x.z })).filter(x => Math.hypot(x.x - he.x, x.y - he.y) > SOLL_P.weg_m)[0]; Object.assign(sp, fo); }
      if (ank !== null && weg === null && b.modus === 'fern') weg = t;
      if (weg !== null && !steht_fern()) ab = t; } }
  const soll = SOLL_P.halt_s - (o.spaeter_s || 0), st = ank !== null && ab !== null ? (ab - (o.nah || o.nur_fern ? ank : ein)) / 30 : null;
  if (o.nah) { if (ank === null || weg === null) return { ok: false, txt: 'Fall leer: ' + b.id + (ank === null ? ' kam nicht nah an' : ' nicht vom Verkehr genommen') + ' (F69)' };
    const s2 = (ab - ank) / 30; if (ab === null || s2 < SOLL_P.halt_s - SOLL_P.halt_tol[0] || s2 > SOLL_P.halt_s + SOLL_P.halt_tol[1]) return { ok: false, txt: b.id + ' nah angekommen, nach ' + SOLL_P.p2_weg_s + ' s abgeräumt: fern ab ' + (ab === null ? '–' : s2.toFixed(1) + ' s') + ' nach der Ankunft statt ' + SOLL_P.halt_s + ' s' };
    return { ok: true, txt: b.id + ' nah angekommen, nach ' + SOLL_P.p2_weg_s + ' s abgeräumt, fern ab ' + s2.toFixed(1) + ' s nach der Ankunft' }; }
  if (ank === null || (!o.nur_fern && (ein === null || !stehend))) return { ok: false, txt: 'Fall leer: ' + b.id + (ank === null ? ' kam nicht an' : ein === null ? ' nicht eingesetzt' : ' fahrend eingesetzt') + ' (F69)' };
  if (st === null || st < soll - SOLL_P.halt_tol[0] || st > soll + SOLL_P.halt_tol[1]) return { ok: false, txt: b.id + ' an ' + he.id + ': steht ' + (st === null ? 'bis zum Ende' : st.toFixed(1) + ' s') + (o.nur_fern ? ' (fern)' : ' nach dem Einsetzen') + ' statt ' + soll + ' s' };
  return { ok: true, txt: b.id + ' ' + SOLL_P.spaet_s + ' s verspätet an ' + he.id + (o.nur_fern ? ', fern' : ', stehend eingesetzt' + (o.spaeter_s ? ' ' + o.spaeter_s + ' s nach der Ankunft' : '')) + ': steht ' + st.toFixed(1) + ' s' };
}
{ const r = [['a', { saat: 202 }], ['b', { saat: 212, spaeter_s: SOLL_P.p2_spaeter_s }], ['c Endhalt 1', { saat: 222, halt0: true }], ['d fern', { saat: 232, nur_fern: true }], ['e nah abgeräumt', { saat: 242, nah: true }], ['f nächster Halt', { saat: 252, danach: true }]].map(([n, o]) => [n, p2(o)]);
  fall('P2 Puffer am Endhalt', r.every(x => x[1].ok), r.map(x => '(' + x[0] + ') ' + x[1].txt).join('; ')); }
// P3 Warten endet außerhalb des Bands (3.2): Bus wartet fern hinter einem Auto, der Spieler geht weit weg – die Lage läuft weiter, die Verspätung wächst nicht
{
  const MODUS = { alles: true }, T = welt(203, 86400 + 10 * 3600, { sichtbar: (p, s) => MODUS.alles || sicht(p, s), dichte: 0, leute: 0 }), K = T.O, V = T.V, W = T.W, sp = W.spieler, f = [];
  const p0 = ORT('Test: Bus – Haltestelle am Markt (Linie 1)'), h = K.halt_bei(p0.x, p0.y, 12); Object.assign(sp, { x: h.sx, y: h.sy, blick: 0 });
  let b = null, q = null; const dv = new Map();
  for (let k = 0; k < 30 * 900 && !b; k++) { W.schritt(); if (k % 3) continue; for (const x of K.busse) { if (x.modus !== 'fern') continue; const y = K.lage_fern(x, W.uhr.t); if (!y) continue; const d = Math.hypot(y.x - sp.x, y.y - sp.y), d0 = dv.get(x.id); dv.set(x.id, d); if (naht(K, x, y, d, d0)) { b = x; q = y; break; } } }
  if (!b) f.push('Fall leer (F69)');
  else { sp.blick = Math.atan2(q.y - sp.y, q.x - sp.x) + Math.PI; const blk = V.neu(q.seg, Math.min(V.seg.get(q.seg).L.l - 0.5, q.d + SOLL_H.vor_m), { v: 0, wunsch: 0 }), d0 = blk.d, halte = () => { blk.v = 0; blk.d = d0; blk.steht = 0; blk.warten = 0; blk.weg = []; blk.ziel = null; };
    MODUS.alles = false; const v0 = b.vsp; for (let k = 0; k < 30 * 5; k++) { W.schritt(); halte(); }
    const v1 = b.vsp, l1 = K.lage_fern(b, W.uhr.t);
    const fernort = D0.orte.map(x => ({ x: x.x, y: x.z })).filter(x => Math.hypot(x.x - q.x, x.y - q.y) > SOLL_P.weg_m)[0]; Object.assign(sp, fernort);
    for (let k = 0; k < 30 * 5; k++) { W.schritt(); halte(); }
    const v2 = b.vsp, l2 = K.lage_fern(b, W.uhr.t), lauf_m = l1 && l2 ? Math.hypot(l2.x - l1.x, l2.y - l1.y) : 0;
    if (v1 - v0 < SOLL_P.p3_wartet_s * 30) f.push('Fall leer: wartete nicht (Verspätung +' + ((v1 - v0) / 30).toFixed(1) + ' s in 5 s)');
    if (b.modus !== 'fern' || lauf_m < SOLL_P.laeuft_m) f.push('außerhalb des Bands: Lage ' + lauf_m.toFixed(1) + ' m in 5 s (' + b.modus + ')');
    if ((v2 - v1) / 30 > SOLL_P.vsp_tol_s) f.push('außerhalb des Bands: Verspätung +' + ((v2 - v1) / 30).toFixed(1) + ' s');
    if (!f.length) MP.p3 = b.id + ' wartete 5 s (+' + ((v1 - v0) / 30).toFixed(1) + ' s), Spieler ' + Math.round(Math.hypot(sp.x - q.x, sp.y - q.y)) + ' m weg: Lage ' + lauf_m.toFixed(0) + ' m in 5 s, Verspätung +' + ((v2 - v1) / 30).toFixed(1) + ' s'; V.entferne(blk); }
  fall('P3 Warten endet außerhalb des Bands', !f.length, f.length ? f.join('; ') : MP.p3);
}
// P4 Platz für den ganzen Wagen (3.5–3.9), beidseitig – am Bus-Kern direkt gefragt, gerade Spur einer Linie, kein anderer Verkehr
{
  const T = welt(204, 86400 + 10 * 3600, { sichtbar: () => false, dichte: 0, leute: 0 }), K = T.O, V = T.V, l = K.R.bus_l, f = [], lg = M.V3.lage;
  const gerade = (L, a, b) => { const p = lg(L, a), q = lg(L, b); return Math.abs(Math.atan2(Math.sin(p.w - q.w), Math.cos(p.w - q.w))) < 0.003; };
  let sid = null; for (const nb of [2, 1]) for (const Lk of K.linien) for (const S of Lk.st) for (const q of S) { const s = V.seg.get(q[0]); if (!sid && q[0][0] === 'S' && s.L.l >= 75 && (s.rein || []).length >= nb && !V.N.richtungen[s.r].einspurig && gerade(s.L, 0, 75)) sid = q[0]; }
  if (!sid) f.push('Fall leer: keine gerade Spur ≥ 75 m mit Bogen davor');
  else {
    const s = V.seg.get(sid), d = 60, P_ = (x, ok) => { const r = []; for (const c of x) r.push(V.neu(c.seg || sid, c.d, { v: c.v || 0, wunsch: 0 })); return [r, ok]; };
    const w0 = lg(s.L, d - SOLL_P.kasten_hinter_m), n = { x: -Math.sin(w0.w), y: Math.cos(w0.w) };
    let fern = null; for (const x of V.seg.values()) { if (fern || !x.L || x.id[0] !== 'S' || x.L.l < 12) continue; const a = lg(x.L, 1), b2 = lg(x.L, 11), w = Math.atan2(b2.y - a.y, b2.x - a.x);
      if (Math.abs(Math.sin(w - w0.w)) < 0.003 && Math.hypot(a.x - w0.x, a.y - w0.y) > 300 && gerade(x.L, 1, 11)) fern = x.id; }
    const neben = (g) => { const a = V.neu(fern, 8, { v: 0, wunsch: 0 }), k = V.koerper(a), off = SOLL_P.bus_b + SOLL_P.auto_b + g; a.quer = { t: 1.5, dx: w0.x + n.x * off - k.x, dy: w0.y + n.y * off - k.y }; return a; };
    // hinter dem Heck in Fahrtrichtung (Rand vorn/hinten): Auto auf der fernen Spur, mit Lücke g hinter dem Heck auf der Linie des Wagens
    const hinten = (g) => { const a = V.neu(fern, 8, { v: 0, wunsch: 0 }), k = V.koerper(a), c = lg(s.L, d - l - g - a.l / 2); a.quer = { t: 1.5, dx: c.x - k.x, dy: c.y - k.y }; return a; };
    const rl = s.rein[s.rein.length - 1];
    const faelle = [['Auto steht ' + SOLL_P.luecke[0] + ' m hinter dem Heck', d, () => [V.neu(sid, d - l - SOLL_P.luecke[0], { wunsch: 0 })], false],
      ['Auto steht ' + SOLL_P.luecke[1] + ' m hinter dem Heck', d, () => [V.neu(sid, d - l - SOLL_P.luecke[1], { wunsch: 0 })], true],
      ['Auto ' + SOLL_P.aufholen_v + ' m/s schneller ' + SOLL_P.aufholen[0] + ' m hinter dem Heck', d, () => [V.neu(sid, d - l - SOLL_P.aufholen[0], { v: SOLL_P.aufholen_v, wunsch: 0 })], false],
      ['Auto ' + SOLL_P.aufholen_v + ' m/s schneller ' + SOLL_P.aufholen[1] + ' m hinter dem Heck', d, () => [V.neu(sid, d - l - SOLL_P.aufholen[1], { v: SOLL_P.aufholen_v, wunsch: 0 })], true],
      ['Heck ' + SOLL_P.boegen[0] + ' m am Spuranfang, Auto im Bogen davor', l + SOLL_P.boegen[0], () => [V.neu('B' + s.rein[0], 0.5, { wunsch: 0 })], false],
      ['Heck ' + SOLL_P.boegen[1] + ' m am Spuranfang, Auto im Bogen davor', l + SOLL_P.boegen[1], () => [V.neu('B' + s.rein[0], 0.5, { wunsch: 0 })], true],
      ['Kasten ' + SOLL_P.spalt[0] + ' m neben dem Wagen', d, () => [neben(SOLL_P.spalt[0])], false], ['Kasten ' + SOLL_P.spalt[1] + ' m neben dem Wagen', d, () => [neben(SOLL_P.spalt[1])], true],
      ['Kasten überlappt den Wagen', d, () => [neben(SOLL_P.spalt[2])], false], ['frei', d, () => [], true],
      ['Wagen ' + SOLL_P.mit_v + ' m/s, Auto ' + SOLL_P.aufholen_v + ' m/s ' + SOLL_P.aufholen[0] + ' m hinter dem Heck', d, () => [V.neu(sid, d - l - SOLL_P.aufholen[0], { v: SOLL_P.aufholen_v, wunsch: 0 })], true, SOLL_P.mit_v],
      ['Wagen ' + SOLL_P.mit_v + ' m/s, Auto ' + SOLL_P.aufholen_v + ' m/s ' + SOLL_P.mit_luecke + ' m hinter dem Heck', d, () => [V.neu(sid, d - l - SOLL_P.mit_luecke, { v: SOLL_P.aufholen_v, wunsch: 0 })], false, SOLL_P.mit_v],
      ['Heck ' + SOLL_P.boegen[0] + ' m am Spuranfang, Auto im letzten Bogen davor (B' + rl + ')', l + SOLL_P.boegen[0], () => [V.neu('B' + rl, 0.5, { wunsch: 0 })], false],
      ['Kasten ' + SOLL_P.spalt[0] + ' m hinter dem Heck', d, () => [hinten(SOLL_P.spalt[0])], false], ['Kasten ' + SOLL_P.spalt[1] + ' m hinter dem Heck', d, () => [hinten(SOLL_P.spalt[1])], true]];
    const txt = [];
    if (!fern) f.push('Fall leer: keine parallele Spur für den Kasten');
    else for (const [name, dd, mach, soll, vw] of faelle) { const autos = mach(); const ist = K.platz(sid, dd, vw || 0); for (const a of autos) V.entferne(a); if (V.autos.length) f.push('Rest im Verkehr'); if (ist !== soll) f.push(name + ': ' + (ist ? 'Platz' : 'kein Platz') + ' statt ' + (soll ? 'Platz' : 'kein Platz')); txt.push(name + ' → ' + (ist ? 'ja' : 'nein')); }
    MP.p4 = sid + ': ' + txt.join(', ');
  }
  fall('P4 Platz für den ganzen Wagen', !f.length, f.length ? f.join('; ') : MP.p4);
}
// P5 Festhängen trotz Schutz (3.10): Bus im Verkehr außer Sicht hinter einem festgehaltenen Auto – nach 45–50 s abgeräumt (verkehr.js Regel 18), danach fern ohne Sprung
{
  const MODUS = { alles: true }, T = welt(205, 86400 + 11 * 3600, { sichtbar: (p, s) => MODUS.alles || sicht(p, s), dichte: 0, leute: 0 }), K = T.O, V = T.V, W = T.W, sp = W.spieler, f = [];
  const p0 = ORT('Test: Bus – Haltestelle am Markt (Linie 1)'), h = K.halt_bei(p0.x, p0.y, 12); Object.assign(sp, { x: h.sx, y: h.sy, blick: 0 });
  let b = null, q = null; const dv = new Map();
  for (let k = 0; k < 30 * 900 && !b; k++) { W.schritt(); if (k % 3) continue; for (const x of K.busse) { if (x.modus !== 'fern') continue; const y = K.lage_fern(x, W.uhr.t); if (!y || y.steht || y.seg[0] !== 'S') continue; const d = Math.hypot(y.x - sp.x, y.y - sp.y), d0 = dv.get(x.id); dv.set(x.id, d);
    if (d >= 150 && d <= 200 && d0 !== undefined && d < d0 && V.seg.get(y.seg).L.l - y.d > 12 + 45) { b = x; q = y; break; } } }
  if (b) { sp.blick = Math.atan2(q.y - sp.y, q.x - sp.x) + Math.PI; MODUS.alles = false; for (let k = 0; k < 30 && b.modus !== 'nah'; k++) W.schritt(); }
  if (!b || b.modus !== 'nah' || !b.a) f.push('Fall leer: kein Bus im Verkehr (F69)');
  else { const a = b.a, blk = V.neu(a.seg, a.d + 12, { v: 0, wunsch: 0 }), d0 = blk.d; let weg = null, letzt = null, nach = null, stand = 0, geist = 0;
    for (let k = 0; k < 30 * 60; k++) { W.schritt(); blk.v = 0; blk.d = d0; blk.steht = 0; blk.warten = 0; blk.weg = []; blk.ziel = null;
      if (weg === null) { if (V.autos.includes(a)) { letzt = V.lage(a); if (Math.abs(a.v) < 0.3) stand++; } else weg = (k + 1) / 30; }
      else { if (b.a === a) geist++; if (nach === null && b.modus === 'fern') { const y = K.lage_fern(b, W.uhr.t); if (y) nach = Math.hypot(y.x - letzt.x, y.y - letzt.y); } } }
    const dmin = Math.hypot(letzt.x - sp.x, letzt.y - sp.y);
    if (stand < 30 * SOLL_P.p5_steht_s || dmin <= SOLL_P.p5_abstand_m) f.push('Fall leer: stand ' + (stand / 30).toFixed(0) + ' s, ' + Math.round(dmin) + ' m vom Spieler');
    if (weg === null || weg < SOLL_P.haengt_s[0] || weg > SOLL_P.haengt_s[1]) f.push('abgeräumt ' + (weg === null ? 'nie (60 s)' : 'nach ' + weg.toFixed(1) + ' s') + ' statt nach ' + SOLL_P.haengt_s.join('–') + ' s');
    else { if (geist > SOLL.geist_runden) f.push('Geist ' + geist + ' Runden'); if (nach === null || nach > SOLL_P.sprung_m) f.push('Lage danach ' + (nach === null ? '–' : nach.toFixed(1) + ' m') + ' neben der Stelle im Verkehr'); }
    MP.p5 = b.id + ' stand ' + (stand / 30).toFixed(0) + ' s hinter einem Auto, ' + Math.round(dmin) + ' m vom Spieler, abgeräumt nach ' + (weg === null ? '–' : weg.toFixed(1)) + ' s, danach fern ' + (nach === null ? '–' : nach.toFixed(1)) + ' m daneben'; V.entferne(blk); }
  fall('P5 Festhängen trotz Schutz', !f.length, f.length ? f.join('; ') + (MP.p5 ? ' (' + MP.p5 + ')' : '') : MP.p5);
}
// P6 Eigenes Auto und Lackierer (M2): im Auto gesehen → Beschreibung = Auto; lackieren an einer offenen Werkstatt; danach andere Farbe, Beschreibung passt nicht
{
  const T = welt(206, 86400 + 10 * 3600, { dichte: 0, leute: 0 }), Wk = D0.k3p2.werkstaetten[0], f = []; Object.assign(T.W.spieler, { x: Wk.x, y: Wk.y });
  T.auto = { id: 'A1', farbe: 3, v: 0 }; T.G.schoepfe('sp:bar', 300000, 's', 'entwickler'); lauf(T, 0.5);
  const Tt = T.P.tat({ nr: 'p6', art: 'raub_passant', x: Wk.x, y: Wk.y, daten: {} }); T.P.meldung(Tt, 'polizei', true, -1);
  const B0 = Object.assign({}, T.P.fahndung.beschreibung), r = T.Q.lackieren(), neu = T.Q.drin && T.Q.drin.farbe; lauf(T, 62);
  const B1 = T.P.fahndung.beschreibung || {};
  if (B0.auto !== 'A1/3') f.push('Fall leer: Beschreibung ' + JSON.stringify(B0) + ' statt Auto A1/3 (F69)');
  else if (!r.ok) f.push('lackieren abgelehnt: ' + r.grund);
  else { if (T.auto.farbe === 3) f.push('Auto nach dem Lackieren noch Farbe 3'); if (T.auto.farbe !== neu) f.push('Auto hat Farbe ' + T.auto.farbe + ' statt der gewählten ' + neu); if (B1.auto === 'A1/' + T.auto.farbe) f.push('Beschreibung passt zum neuen Auto'); if (T.Q.drin) f.push('nach 31 Spielminuten noch in der Werkstatt'); }
  fall('P6 Eigenes Auto, Lackierer', !f.length, f.length ? f.join('; ') : 'gesehen als ' + B0.auto + ', lackiert bei ' + Wk.id + ' → Farbe ' + T.auto.farbe + ', Beschreibung bleibt ' + B1.auto);
}
// P7 Bestochener Melder meldet nicht (M3): nach dem Überfall am Kiosk einen Zeugen, der melden geht, bestechen, weggehen
// P11 (AUSBAU-A, Paket A1): dasselbe, wenn die Obergrenze der Benannten erreicht ist – der Bestochene schweigt als Zahl (ohne Beförderung); die Grenze setzt die Prüfung an der Instanz (eigene Kopie der Regeln, F71)
for (const [PN, VOLL] of [['P7 Bestochener Melder', false], ['P11 Bestochener Melder, Benannte voll', true]]) {
  const T = welt(11, 14 * 3600), o = ORT('Test: Polizei – Überfall am Kiosk (Zeugen melden)'), f = []; Object.assign(T.W.spieler, o);
  if (VOLL) T.N2.R = Object.assign({}, T.N2.R, { max: 0 });
  const A = offen_laeden(T).sort((a, b) => Math.hypot(a.tuer[0] - o.x, a.tuer[1] - o.y) - Math.hypot(b.tuer[0] - o.x, b.tuer[1] - o.y))[0];
  lauf(T, 20); T.Be.ueberfall(A.id); lauf(T, 8); T.G.schoepfe('sp:bar', SOLL_P.bestechen_dm * 300, 's', 'entwickler');
  let M = null, r = null; const versucht = new Set();
  lauf(T, 40, () => { for (const x of T.P.melder.values()) if (x.zustand === 'geht' && x.m && !versucht.has(x.nr)) { versucht.add(x.nr); const q = T.N2.lage0(x.m); Object.assign(T.W.spieler, { x: q.x, y: q.y });
    const e = T.N2.bestechen(x.m, SOLL_P.bestechen_dm); if (e.ausgang === 'nimmt') { M = x; r = e; return false; } } });
  if (M) { const q = T.N2.lage0(M.m), w = gehweg(q.x, q.y, 60); gehe(T, w, 3); lauf(T, 90); }
  const gemeldet = M ? T.P.meldungen.filter(x => x.quelle === 'zeuge' && x.nr === M.nr).length : 0, andere = T.P.meldungen.filter(x => x.quelle === 'zeuge' && (!M || x.nr !== M.nr)).length;
  if (!M) f.push('Fall leer: kein Melder nahm die Bestechung (' + versucht.size + ' versucht, F69)'); else if (gemeldet) f.push('der bestochene Melder ' + M.nr + ' meldete ' + gemeldet + '×');
  if (VOLL && (T.N2.befoerderte.length !== 0 || !(T.N2.z.voll > 0))) f.push('Fall leer: befördert ' + T.N2.befoerderte.length + ', voll ' + T.N2.z.voll);
  if (!VOLL && M && !T.N2.id_von(M.nr)) f.push('Fall leer: der Bestochene ist kein Benannter');
  fall(PN, !f.length, f.length ? f.join('; ') : 'Melder ' + M.nr + ' nahm ' + SOLL_P.bestechen_dm + ' DM und meldete nicht (andere Zeugen: ' + andere + ' Meldungen' + (VOLL ? '; befördert 0, voll ' + T.N2.z.voll : '') + ')');
}
// P8 Pleiter Kleidungsladen (M4): Kleidung kaufen geht – nach „Pleite erzwingen“ desselben Ladens nicht mehr
{
  const T = welt(208, 86400 + 11 * 3600, { dichte: 0, leute: 0 }), f = [];
  const L = D0.k3p2.klamotten.find(k => !D0.k3p2.klamotten.some(j => j !== k && Math.hypot(j.x - k.x, j.y - k.y) <= 10) && T.Be.S.get(k.id) && T.Be.S.get(k.id).stand === 'offen');
  if (!L) f.push('Fall leer: kein einzelner offener Kleidungsladen');
  else { Object.assign(T.W.spieler, { x: L.x, y: L.y }); T.G.schoepfe('sp:bar', 50000, 's', 'entwickler'); lauf(T, 0.5);
    const r1 = T.Q.kaufe_kleidung(), p = T.Be.pleite_erzwingen(L.id); lauf(T, 0.5); const r2 = T.Q.kaufe_kleidung();
    if (!r1.ok || !p.ok) f.push('Fall leer: kaufen ' + (r1.ok || r1.grund) + ', Pleite ' + (p.ok || p.grund)); else if (r2.ok) f.push('Kleidung im pleiten Laden ' + L.id + ' gekauft');
    MP.p8 = L.id + ': vorher gekauft, nach der Pleite ' + (r2.ok ? 'gekauft' : 'abgelehnt (' + r2.grund + ')'); }
  fall('P8 Pleiter Kleidungsladen', !f.length, f.length ? f.join('; ') : MP.p8);
}
// P9 Taxistand rückt nicht im Blick nach (M7): einsteigen, losfahren, sofort aussteigen – der Platz bleibt im Blick leer, außer Sicht rückt ein Taxi nach
{
  const T = welt(209, 86400 + 12 * 3600, { dichte: 0, leute: 0 }), TX = T.TX, f = [], st = TX.staende[0];
  const t0 = TX.taxis.find(x => x.zustand === 'steht' && x.quelle === 'stand' && x.stand === st.id), p = t0 && TX.pid.get(t0.platz);
  let ok = false, im = 0, aus = null, vor = false;
  if (p) { Object.assign(T.W.spieler, { x: p.x + 1, y: p.y }); T.G.schoepfe('sp:bar', 2000, 's', 'entwickler'); lauf(T, 0.2);
    const e = TX.einsteigen(), z = TX.ziele().find(x => x.id !== st.id), g = e.ok && TX.fahre(z.id); lauf(T, 0.1); const a = g && g.ok && TX.aussteigen(); ok = !!(a && a.ok);
    if (ok) { Object.assign(T.W.spieler, { x: p.x + 1, y: p.y, blick: 0 }); const steht = () => TX.taxis.some(x => x.zustand === 'steht' && x.platz === p.id);
      const fo = D0.orte.map(x => ({ x: x.x, y: x.z })).filter(x => Math.hypot(x.x - p.x, x.y - p.y) > SOLL_P.weg_m)[0], t_los = T.W.uhr.t, hier = { x: p.x + 1, y: p.y, blick: 0 };
      // erst außer Sicht, solange die 5 Spielminuten (10 echte s) noch nicht um sind: kein Taxi; dann im Blick: keins; dann außer Sicht: gleich eins
      Object.assign(T.W.spieler, fo); lauf(T, SOLL_P.vorher_s, () => { if (steht()) vor = true; });
      Object.assign(T.W.spieler, hier); lauf(T, SOLL_P.blick_s, () => { if (steht()) im++; });
      Object.assign(T.W.spieler, fo); lauf(T, SOLL_P.fern_s, k => { if (aus === null && steht()) aus = (k + 1) / 30; }); } }
  if (!ok) f.push('Fall leer: einsteigen/losfahren/aussteigen am Stand ging nicht (F69)');
  else { if (vor) f.push('außer Sicht schon vor ' + SOLL_P.nachruecken_s + ' echten s nachgerückt (' + SOLL_P.vorher_s + ' s nach dem Losfahren)'); if (im) f.push('im Blick nachgerückt (' + (im / 30).toFixed(1) + ' s ein Taxi am Platz)'); if (aus === null) f.push('außer Sicht nicht nachgerückt (' + SOLL_P.fern_s + ' s)'); }
  fall('P9 Taxistand', !f.length, f.length ? f.join('; ') : st.id + ' Platz ' + p.id + ': ' + SOLL_P.vorher_s + ' s außer Sicht leer (vor 5 Spielminuten), ' + SOLL_P.blick_s + ' s im Blick leer, danach außer Sicht nach ' + aus.toFixed(1) + ' s nachgerückt');
}
// P10 Spurwechsel beim Einsetzen (Lücke 3.9, Lauf 17, Bauzettel bauzettel-spurwechsel-gd.md): ein Bus fährt fern auf einer Spur, deren nächster Bogen aus der anderen Spur
// derselben Straße geht – eingesetzt wird er gleich in diese Zielspur (oepnv.js setze). Dann gilt für die Zielspur, was Lauf 14 für den Platz beschlossen hat: frei → einsetzen,
// besetzt → fern an der Stelle warten, im Blick → weder einsetzen noch ein Warten beginnen (2.3). (c) mit 12 m vor der Nase: dort sieht platzFrei der eigenen Spur das Auto nicht (zweiter Prüfer 10). Szene am echten Schritt: Lage im Fahrplan festgehalten, Spieler 180 m quer, Sicht nur, wo der Fall sie setzt.
function p10(fall) {
  const O = SOLL_P.p10, MODUS = { pkt: [] }, T = welt(210, 86400 + 10 * 3600, { sichtbar: p => MODUS.pkt.some(q => Math.hypot(p.x - q.x, p.y - q.y) < O.blick_r), dichte: 0, leute: 0 }), K = T.O, V = T.V, W = T.W, l = K.R.bus_l;
  let c = null;
  for (const Lk of K.linien) { if (c) break; for (let i = 0; i < Lk.st.length && !c; i++) for (const q of Lk.st[i]) { if (q[0][0] !== 'S') continue;
    const w = K.weg_ab(Lk, i, q); if (!w.length) continue; const b0 = V.N.boegen[w[0]], s0 = V.seg.get(q[0]);
    if (s0.art !== 'spur' || b0.von[0] !== s0.r || b0.von[1] === s0.i) continue; const s1 = V.seg.get('S' + s0.r + '_' + b0.von[1]), d = (q[1] + q[2]) / 2;
    if (q[2] - q[1] < O.stueck_m || d - l < O.anfang_m || s0.L.l - d < O.vorn_m + 4 || s1.L.l < s0.L.l - 1) continue; c = { Lk, i, q, s0, s1, d, w }; } }
  if (!c) return { ok: false, txt: 'Fall leer: kein Stück mit Spurwechsel vor dem nächsten Bogen (F69)' };
  const b = K.busse.find(x => x.linie === c.Lk.id); K.busse.splice(0, K.busse.length, b);
  const p = M.V3.lage(c.s0.L, c.d), qf = { seg: c.s0.id, d: c.d, x: p.x, y: p.y, abschnitt: c.i, steht: false, halt: null, runde: 0, tau: 0, stueck: c.q }, lf = K.lage_fern.bind(K);
  K.lage_fern = (x, tt) => x === b ? qf : lf(x, tt);
  const n = { x: -Math.sin(p.w || 0), y: Math.cos(p.w || 0) }; Object.assign(W.spieler, { x: p.x + n.x * O.abstand_m, y: p.y + n.y * O.abstand_m });
  const d1 = Math.min(c.s1.L.l - 1, c.d * c.s1.L.l / c.s0.L.l), blk = [];
  if (fall.auto) blk.push(V.neu(fall.auto === 'ziel' ? c.s1.id : c.s0.id, (fall.auto === 'ziel' ? d1 : c.d) + (fall.hinten ? -(l + O.hinten_m) : O.vorn_m), { v: 0, wunsch: 0 }));
  if (fall.blick) MODUS.pkt = [d1, d1 - l / 2, d1 - l].map(x => M.V3.lage(c.s1.L, x));
  const d0 = blk.map(a => a.d), vsp0 = b.vsp; let ein = null, ueber = false;
  for (let k = 0; k < 30 * O.s; k++) { W.schritt(); blk.forEach((a, j) => { a.v = 0; a.d = d0[j]; a.steht = 0; a.warten = 0; a.weg = []; a.ziel = null; });
    if (!ein && b.modus === 'nah' && b.a) ein = { seg: b.a.seg, w0: b.a.weg && b.a.weg[0] }; if (b.a && blk.some(a => V.ueberlappen(V.kasten(b.a), V.kasten(a)))) ueber = true; }
  const warte = (b.vsp - vsp0) / 30, f = [], was = (ein ? 'eingesetzt in ' + ein.seg : 'nicht eingesetzt') + ', wartet ' + warte.toFixed(1) + ' s';
  if (fall.soll === 'ein') { if (!ein) f.push('nicht eingesetzt'); else { if (ein.seg !== c.s1.id) f.push('in ' + ein.seg + ' statt in die Zielspur ' + c.s1.id); if (ein.w0 !== c.w[0]) f.push('Weg beginnt mit ' + ein.w0 + ' statt ' + c.w[0]); } if (warte > O.ohne_s) f.push('wartet ' + warte.toFixed(1) + ' s'); }
  if (fall.soll === 'warten') { if (ein) f.push('eingesetzt in ' + ein.seg); if (warte < O.wartet_s) f.push('wartet nur ' + warte.toFixed(1) + ' s (fährt fern weiter, Befund G-3)'); }
  if (fall.soll === 'nichts') { if (ein) f.push('eingesetzt in ' + ein.seg + ', obwohl die Zielspur im Blick ist'); if (warte > O.ohne_s) f.push('wartet ' + warte.toFixed(1) + ' s, obwohl nur die Sicht das Einsetzen verhindert (2.3)'); }
  if (ueber) f.push('Kasten überlappt das Auto');
  return { ok: !f.length, txt: c.Lk.id + '/' + c.i + ' ' + c.s0.id + '→' + c.s1.id + ': ' + (f.length ? f.join(', ') + ' (' + was + ')' : was), wo: c.s0.id + '→' + c.s1.id };
}
{ const O = SOLL_P.p10, r = [['a Zielspur frei', { soll: 'ein' }], ['b Auto ' + O.hinten_m + ' m hinter dem Heck in der Zielspur', { auto: 'ziel', hinten: true, soll: 'warten' }],
    ['c Auto ' + O.vorn_m + ' m vor der Nase in der Zielspur', { auto: 'ziel', soll: 'warten' }], ['d Auto ' + O.hinten_m + ' m hinter dem Heck in der eigenen Spur, Zielspur frei', { auto: 'eigen', hinten: true, soll: 'ein' }],
    ['e Zielspur im Blick, eigene außer Sicht', { blick: true, soll: 'nichts' }],
    // zweiter Prüfer Lauf 17 (9): im Blick und besetzt – nur die Sicht-Prüfung der Zielspur im Schritt verhindert hier den Beginn des Wartens
    ['f Zielspur im Blick und besetzt (Auto ' + O.hinten_m + ' m hinter dem Heck)', { blick: true, auto: 'ziel', hinten: true, soll: 'nichts' }]].map(([n, o]) => [n, p10(o)]);
  fall('P10 Spurwechsel beim Einsetzen', r.every(x => x[1].ok), r.map(x => '(' + x[0] + ') ' + x[1].txt).join('; ')); }
pruef(PRUEF[11], !MP.f.length, MP.f.length ? MP.f.concat(MP.txt.filter(x => !MP.f.includes(x))) : MP.txt);

let n = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) n++; log((ok ? '  ✔ ' : '  ✗ ') + p + ' – ' + (beleg[p] || []).join(' | ')); }
if (!MUT) fs.writeFileSync(path.join(ROOT, 'art/karte3/gesamt-messung.json'), JSON.stringify({ meldung: MESS.meldung, warten: MESS.warten, sprung: MESS.sprung, taxi: MESS.taxi, festnahme_fahrt: MESS.festnahme_fahrt, fern: { mit: FERN.mit.monat, ohne: FERN.ohne.monat, handel: FERN.mit.handel },
  stoss: ALLE.stoss, stoss_art: ALLE.stoss_art, ms: ALLE.ms, runden: ALLE.runden, ev: ALLE.ev, max_min: ALLE.max_min }, null, 1));
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
console.log('ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen');
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-gesamt-mutationen.cjs'))) {
  // GEGENPROBEN_NUR=<Ausdruck>: nur die Gegenproben, deren Name passt (Lauf 15: die neuen und die an geänderten Stellen – Laufzeit); das Ergebnis nennt dann die Auswahl
  const NUR = process.env.GEGENPROBEN_NUR ? new RegExp(process.env.GEGENPROBEN_NUR) : null, MU = require(path.join(ROOT, 'test/k3-gesamt-mutationen.cjs')).filter(m => !NUR || NUR.test(m[0])), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gesamt-'));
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
    const txt = 'ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (NUR ? ' (Auswahl /' + NUR.source + '/, die übrigen nicht gelaufen)' : '') + (fehlt.length ? ' – nicht erkannt: ' + fehlt.join(', ') : '');
    console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/gesamt-test.txt'), txt + '\n' + zeilen.sort().join('\n') + '\n');
    process.exit(n === PRUEF.length && rot === MU.length ? 0 : 1); })();
} else process.exit(n === PRUEF.length ? 0 : 1);
