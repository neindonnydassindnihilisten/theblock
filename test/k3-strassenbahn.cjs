// THE BLOCK – Prüfung Straßenbahn (ÖPNV II, Teil 9c; Gamedesign-Lauf 12, 26.11.2026, Auftrag 2026-11-26-1826-gamedesign; Bauzettel docs/plan/bauzettel-strassenbahn-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/strassenbahn-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65):
// test/k3-strassenbahn-mutationen.cjs, je Zeile eine verfälschte Kopie von src/k3/strassenbahn.js; zählt nur, wenn der Kern lädt (F68) und im selben Modus (F73).
// Daten wie die Probe-Spieldatei (F58): spurnetz.json, tram-daten.json, oepnv-daten.json, geld-orte.json, belegung-sa.json, lage.json.
// Gemessen wird am Verkehr und an der Welt (Lage, Tempo, Sicht, Spur), Sollwerte in SOLL (F66), nicht aus Feldern des Kerns (F56).
// Aufruf: node test/k3-strassenbahn.cjs [--kurz] [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const G3 = require(path.join(ROOT, 'src/k3/geld.js'));
const V3 = require(path.join(ROOT, 'src/k3/verkehr.js')); const { Verkehr, Blase, lage } = V3;
const OE = require(path.join(ROOT, 'src/k3/oepnv.js')), MF = require(path.join(ROOT, 'src/k3/mitfahren.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const N = lies('art/karte3/spurnetz.json'), GO = lies('art/karte3/geld-orte.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const TD0 = lies('art/karte3/tram-daten.json'), OD0 = lies('art/karte3/oepnv-daten.json');
const A_ = process.argv, KURZ = A_.includes('--kurz'), MUT = A_.includes('--mutation'), OHNE = A_.includes('--ohne-gegenproben') || MUT;
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/strassenbahn.js');
const PRUEF = ['S1 Daten (Gleis, Halte)', 'S2 Fahrplan im Takt', 'S3 nur auf dem Gleis', 'S4 nie im Blick erscheinen', 'S5 hält an jedem Halt', 'S6 Gleiswechsel an der Endstelle', 'S7 Verkehr', 'S8 Mitfahren', 'S9 Fahrschein gemeinsam', 'S10 Gleichlauf, unberührt'];
const log = MUT ? () => {} : console.log;
const erg = new Map(); const beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); if (!ok || !MUT) { beleg[name] = (beleg[name] || []).concat(b); } }
log('=== Prüfung Straßenbahn (test/k3-strassenbahn.cjs) ===');
if (!fs.existsSync(KERN)) {
  for (const p of PRUEF) console.log('  ✗ ' + p + ' – Kern fehlt (' + path.relative(ROOT, KERN) + ')');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'); process.exit(1);
}
let SM; try { SM = require(KERN); } catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }

// ---------- Sollwerte (Bauzettel Abschnitt 4; eigene Tabelle des Tests – F66) ----------
const SOLL = { takt: 1800, halt_echt: 8, wende_echt: 20, wechsel_echt: 4, faktor: 0.7, spielsek: 30, von: 5 * 3600, bis: 23 * 3600, erz: [110, 255], weg_m: 260,
  wagen_l: 18.1, hinten_min: 7, vorn_rest: 20, preis: 320, automat_m: 3, ein_m: 4, spiegel_m: 4.76, automat: ['Nordtor', 'Bahnhof', 'Endstelle'], linie_m: [900, 1100], abstand_m: [180, 400], halt_tol: 0.5, sperre_echt: 90 };
const HALT = SOLL.halt_echt * SOLL.spielsek, WENDE = SOLL.wende_echt * SOLL.spielsek, WECHSEL = SOLL.wechsel_echt * SOLL.spielsek;
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
// Gesamtprüfung Lauf 13 (F75): im Blick ist ein Wagen, sobald Nase, Mitte oder Heck im Blick sind – nicht nur die Nase (V.lage)
function sieht_wagen(V, a, s) { const q = V.lage(a), k = V.koerper(a); return sicht(q, s) || sicht(k, s) || sicht({ x: 2 * k.x - q.x, y: 2 * k.y - q.y }, s); }
const kopie = o => JSON.parse(JSON.stringify(o));                     // jede Welt eigene Daten (F71)
const L0 = TD0.linien[0];
const V0 = new Verkehr(N, {});
// Gleis aus der Karte (nicht aus den Daten der Linie): Richtungen mit Feld tram, innere Spur; Bögen gerade innen → innen
const innen = r => N.richtungen[r].spuren.reduce((a, b) => (b.d < a.d ? b : a)).i;
const GLEIS_R = new Set(N.richtungen.filter(r => r.tram && r.id !== 144 && r.id !== 145).map(r => r.id));
const GLEIS = new Set([...GLEIS_R].map(r => 'S' + r + '_' + innen(r)));
for (const b of N.boegen) if (GLEIS_R.has(b.von[0]) && GLEIS_R.has(b.nach[0]) && b.art === 'gerade' && b.von[1] === innen(b.von[0]) && b.nach[1] === innen(b.nach[0])) GLEIS.add('B' + b.id);

// ---------- eigener Fahrplan aus den Daten ----------
function stuecke(h, n, w) {
  if (h.ankunft) return [['S' + h.r + '_' + h.spur, h.d, h.d]];
  const S = []; let seg = 'S' + h.r + '_' + h.spur, von = h.d;
  for (const bid of w) { const b = N.boegen[bid]; S.push([seg, von, V0.seg.get(seg).L.l]); S.push(['B' + bid, 0, V0.seg.get('B' + bid).L.l]); seg = 'S' + b.nach[0] + '_' + b.nach[1]; von = 0; }
  S.push([seg, von, Math.min(n.d, V0.seg.get(seg).L.l)]); return S;
}
function plan(L) {
  const m = L.halte.length, e = L.hin - 1, fahr = [], st = [], wx = [];
  for (let i = 0; i < m; i++) { const h = L.halte[i], S = stuecke(h, L.halte[(i + 1) % m], L.wege[i]); st.push(S); wx.push(!!h.ankunft);
    fahr.push(h.ankunft ? WECHSEL : S.reduce((s, q) => s + (q[2] - q[1]) / (SOLL.faktor * V0.seg.get(q[0]).v0), 0) * SOLL.spielsek); }
  const norm = fahr.reduce((s, f, i) => s + (wx[i] ? 0 : f), 0), fest = fahr.reduce((s, f, i) => s + (wx[i] ? f : 0), 0);
  const roh = norm + fest + (m - 2) * HALT + 2 * WENDE, n = Math.ceil(roh / SOLL.takt), U = n * SOLL.takt, dehn = (U - 2 * WENDE - (m - 2) * HALT - fest) / norm;
  for (let i = 0; i < m; i++) if (!wx[i]) fahr[i] *= dehn;
  const an = new Array(m).fill(0), ab = new Array(m).fill(0);
  for (let i = 1; i < m; i++) { an[i] = ab[i - 1] + fahr[i - 1]; ab[i] = an[i] + (i === e + 1 ? WENDE : HALT); }
  an[0] = ab[m - 1] + fahr[m - 1];
  return { m, e, fahr, st, roh, n, U, an, ab, an0: an[0] };
}
const P0 = plan(L0);
// eigene Lage im Fahrplan (Verspätung 0): Wagen k aus der Kennung, Zeit in der Runde → Abschnitt, Stück, d; stehend am Halt (zweiter Prüfer 3.7)
function lage_soll(id, t) {
  const k = +String(id).split('#')[1] - 1, tau = (((t - k * SOLL.takt) % P0.U) + P0.U) % P0.U, hp = h => ({ x: lage(V0.seg.get('S' + h.r + '_' + h.spur).L, h.d).x, y: lage(V0.seg.get('S' + h.r + '_' + h.spur).L, h.d).y });
  if (tau >= P0.an0) return Object.assign({ steht: true, halt: 0 }, hp(L0.halte[0]));
  for (let i = 0; i < P0.m; i++) { const ende = i + 1 < P0.m ? P0.an[i + 1] : P0.an0;
    if (i > 0 && tau >= P0.an[i] && tau < P0.ab[i]) return Object.assign({ steht: true, halt: i }, hp(L0.halte[i]));
    if (tau >= P0.ab[i] && tau < ende) { const St = P0.st[i], roh = St.map(q => (q[2] - q[1]) / (SOLL.faktor * V0.seg.get(q[0]).v0)), sum = roh.reduce((a, b) => a + b, 0); let rest = (tau - P0.ab[i]) / (ende - P0.ab[i]) * sum;
      for (let j = 0; j < St.length; j++) { if (rest <= roh[j] || j === St.length - 1) { const d = St[j][1] + (St[j][2] - St[j][1]) * Math.min(1, roh[j] ? rest / roh[j] : 0), p = lage(V0.seg.get(St[j][0]).L, d); return { steht: false, x: p.x, y: p.y, abschnitt: i }; } rest -= roh[j]; } } }
  return null;
}
function welt(saat, start, o = {}) {
  const W = new K3.Welt({ saat, uhr: { start } }), G = new G3.Geld({ orte: GO }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
  const V = new Verkehr(N, { sichtbar: p => sicht(p, W.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  if (o.blase !== false) { const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar: sicht, faktor: 1 }); W.melde_an('blase', 'stadt', B); }
  W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
  for (const p of N.parken) if (K3.wuerfel(p.id, W.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');
  const O = new OE.Oepnv({ verkehr: V, geld: G, daten: kopie(OD0), sichtbar: p => sicht(p, W.spieler), v3: V3 }); W.melde_an('oepnv', 'folgen', O); O.verbinde(W);
  const S = o.ohne ? null : new SM.Strassenbahn({ oepnv_kern: OE, verkehr: V, geld: G, daten: kopie(TD0), sichtbar: p => sicht(p, W.spieler), v3: V3, scheine_von: O });
  if (S) { W.melde_an('strassenbahn', 'folgen', S); S.verbinde(W); }
  let M = null; if (S && o.mitfahren) { M = new MF.Mitfahren({ oepnv: S, verkehr: V, geld: G }); W.melde_an('mitfahren_tram', 'folgen', M); M.verbinde(W); }
  return { W, G, V, O, S, M };
}
const bahnen = V => V.autos.filter(a => a.typ === 'tram');
const H = new Map(L0.halte.map((h, i) => [h.id, Object.assign({ i }, h)]));
const halt_von = (a) => { const s = a.seg; for (const h of L0.halte) if (s === 'S' + h.r + '_' + h.spur && Math.abs(a.d - h.d) <= SOLL.halt_tol && a.v < 0.3) return h; return null; };

const M0 = {};
// ================= S1 Daten =================
{
  const f = [], m = L0.halte.length, e = L0.hin - 1;
  if (TD0.linien.length !== 1 || m !== 2 * L0.hin) f.push('Linien/Halte ' + TD0.linien.length + '/' + m);
  for (const [i, h] of L0.halte.entries()) {
    const r = N.richtungen[h.r];
    if (!GLEIS_R.has(h.r)) f.push(h.id + ': nicht auf dem Gleis (' + h.r + ')');
    if (h.spur !== innen(h.r)) f.push(h.id + ': äußere Spur');
    const l = V0.seg.get('S' + h.r + '_' + h.spur).L.l; if (h.d - SOLL.wagen_l < SOLL.hinten_min - 0.05 || h.d > l - SOLL.vorn_rest + 0.05) f.push(h.id + ': Front ' + h.d + ' bei Länge ' + l.toFixed(1));
    const q = lage(V0.seg.get('S' + h.r + '_' + h.spur).L, h.d - SOLL.wagen_l / 2); if (Math.hypot(q.x - h.x, q.y - h.y) > 0.2) f.push(h.id + ': Lage weicht ab');
    // Schild auf dem Gehweg: weiter von der Straßenmitte als der Bordstein (w/2)
    const g = V0.gegen.get(h.r), mitte = (() => { const a = lage(V0.seg.get('S' + h.r + '_' + h.spur).L, h.d - SOLL.wagen_l / 2), gs = V0.seg.get('S' + g + '_' + innen(g)).L, b = lage(gs, gs.l - (h.d - SOLL.wagen_l / 2)); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; })();
    const ds = Math.hypot(h.sx - mitte.x, h.sy - mitte.y); if (ds < r.w / 2 + 0.3 || ds > r.w / 2 + 2) f.push(h.id + ': Schild ' + ds.toFixed(1) + ' m von der Mitte (Bordstein ' + r.w / 2 + ')');
    { const gl = V0.seg.get('S' + g + '_' + innen(g)).L, gq = lage(gl, gl.l - (h.d - SOLL.wagen_l / 2)); if (Math.hypot(h.sx - gq.x, h.sy - gq.y) <= Math.hypot(h.sx - q.x, h.sy - q.y)) f.push(h.id + ': Schild auf der Seite des Gegengleises (aussteigen links)'); }
    if (!!h.automat !== (!h.ankunft && SOLL.automat.includes(h.anker))) f.push(h.id + ': Automat ' + !!h.automat);
    const endsoll = i === 0 || i === e || i === e + 1 || i === m - 1, ankunftsoll = i === e || i === m - 1;
    if (!!h.ende !== endsoll || !!h.ankunft !== ankunftsoll) f.push(h.id + ': ende/ankunft falsch');
    if (h.ankunft) { const ab = L0.halte[(i + 1) % m], ga = V0.gegen.get(h.r); if (ab.r !== ga) f.push(h.id + ': Abfahrt nicht auf dem Gegengleis');
      const qa = lage(V0.seg.get('S' + ab.r + '_' + ab.spur).L, ab.d - SOLL.wagen_l / 2); if (Math.abs(Math.hypot(qa.x - q.x, qa.y - q.y) - SOLL.spiegel_m) > 0.2) f.push(h.id + ': Mitte der Abfahrt ' + Math.hypot(qa.x - q.x, qa.y - q.y).toFixed(2) + ' m daneben');
      if (L0.wege[i].length) f.push(h.id + ': Gleiswechsel mit Weg'); continue; }
    const n = L0.halte[(i + 1) % m]; let rr = h.r;
    for (const bid of L0.wege[i]) { const b = N.boegen[bid]; if (!GLEIS.has('B' + bid)) f.push(h.id + ': Bogen ' + bid + ' nicht auf dem Gleis'); if (b.von[0] !== rr) { f.push(h.id + ': Lücke'); break; } rr = b.nach[0]; }
    if (rr !== n.r) f.push(h.id + ': Weg endet nicht am nächsten Halt'); if (rr === h.r && n.d <= h.d) f.push(h.id + ': rückwärts');
  }
  // Länge und Haltabstände aus der eigenen Rechnung über die Stücke (zweiter Prüfer 3.11)
  const len = L0.halte.map((h, i) => h.ankunft ? 0 : stuecke(h, L0.halte[(i + 1) % m], L0.wege[i]).reduce((x, q) => x + q[2] - q[1], 0));
  const hinL = len.slice(0, L0.hin - 1).reduce((a, b) => a + b, 0), zurL = len.slice(L0.hin, m - 1).reduce((a, b) => a + b, 0), abst = len.filter(x => x > 0);
  if (hinL < SOLL.linie_m[0] || hinL > SOLL.linie_m[1] || zurL < SOLL.linie_m[0] || zurL > SOLL.linie_m[1]) f.push('Linie ' + Math.round(hinL) + '/' + Math.round(zurL) + ' m');
  if (Math.min(...abst) < SOLL.abstand_m[0] || Math.max(...abst) > SOLL.abstand_m[1]) f.push('Haltabstand ' + Math.round(Math.min(...abst)) + '–' + Math.round(Math.max(...abst)) + ' m');
  M0.linie = [Math.round(hinL), Math.round(zurL), Math.round(Math.min(...abst)), Math.round(Math.max(...abst))];
  pruef(PRUEF[0], !f.length, f.length ? f.slice(0, 6) : [m + ' Halte (Ankunft ' + L0.halte.filter(h => h.ankunft).map(h => h.id) + '), Linie ' + M0.linie[0] + '/' + M0.linie[1] + ' m, Haltabstand ' + M0.linie[2] + '–' + M0.linie[3] + ' m, Wege nur über das Gleis der Karte (' + GLEIS.size + ' Stücke), innere Spur, Ankunft = Spiegel der Abfahrt (4,76 m), Schilder auf dem Gehweg rechts der Fahrtrichtung, Automaten Nordtor/Bahnhof/Endstelle']);
}

// ================= S2 Fahrplan =================
{
  const { W, S } = welt(3, 8 * 3600, { blase: false }); const f = [];
  const K = S.linien[0], kp = K.plan;
  if (kp.U !== P0.U || kp.n !== P0.n) f.push('Umlauf ' + kp.U + '/' + kp.n + ' statt ' + P0.U + '/' + P0.n);
  for (let i = 0; i < P0.m; i++) if (Math.abs(kp.ab[i] - P0.ab[i]) > 1 || Math.abs(kp.an[i] - P0.an[i]) > 1) { f.push('Halt ' + i + ': an/ab ' + Math.round(kp.an[i]) + '/' + Math.round(kp.ab[i]) + ' statt ' + Math.round(P0.an[i]) + '/' + Math.round(P0.ab[i])); break; }
  if (S.busse.length !== P0.n) f.push(S.busse.length + ' Wagen statt ' + P0.n);
  for (const hi of [0, 1, P0.e + 1]) { const h = L0.halte[hi], A = S.abfahrten(h.id, 86400, 200).map(a => a.t).filter(t => t < 2 * 86400);
    if (A.length < Math.floor((SOLL.bis - SOLL.von) / SOLL.takt) - 1) f.push(h.id + ': nur ' + A.length + ' Abfahrten');
    for (let j = 1; j < A.length; j++) if (Math.abs(A[j] - A[j - 1] - SOLL.takt) > 0.5) { f.push(h.id + ': Abstand ' + (A[j] - A[j - 1])); break; }
    const tags = A.map(t => t - 86400); if (tags[0] < SOLL.von || tags[tags.length - 1] >= SOLL.bis) f.push(h.id + ': erste/letzte ' + tags[0] / 3600 + '/' + tags[tags.length - 1] / 3600);
    const ph = ((A[0] - 86400 - P0.ab[hi]) % SOLL.takt + SOLL.takt) % SOLL.takt; if (Math.abs(ph) > 1 && Math.abs(ph - SOLL.takt) > 1) f.push(h.id + ': nicht nach Plan'); }
  for (const [hh, soll] of [[3, 0], [4.9, 0], [23.01, 0], [5.5, 1], [22.9, 1]]) { const n = S.im_dienst('T1', 86400 + hh * 3600).length; if (soll ? n !== P0.n : n) f.push('um ' + hh + ' h ' + n + ' Wagen'); }
  for (const h of L0.halte) { const q = W.plaetze.p.get('HS:' + h.id); if (!q || q.art !== 'haltestelle') f.push(h.id + ': kein Platz'); }
  for (const h of L0.halte.filter(h => h.ankunft)) if (S.abfahrten(h.id, 86400 + 14 * 3600, 3).length) f.push(h.id + ': Abfahrten an der Ankunft');
  if (Math.abs(P0.ab[P0.e + 1] - P0.an[P0.e + 1] - WENDE) > 0.01 || Math.abs(P0.U - P0.an0 - WENDE) > 0.01 || Math.abs(P0.fahr[P0.e] - WECHSEL) > 0.01) f.push('Plan des Tests selbst falsch');
  pruef(PRUEF[1], !f.length, f.length ? f.slice(0, 6) : ['Umlauf ' + P0.U / 60 + ' Spielmin (' + P0.n + ' Wagen), Takt 30 Spielmin an Abfahrten Nordtor/Bahnhof/Endstelle, Gleiswechsel 4 s, Wende 20 s, 5–23 Uhr; Plan nachgerechnet']);
}

// ================= S3 fern auf dem Plan des Tests =================
const M = { fern: 0, fern_neben: [], lagen: 0, neben: [], erschienen: 0, im_blick: [], zu_nah: [], verschwand: [], halte: 0, folge: [], zu_kurz: [], vor_plan: [], plan_geprueft: 0, doppelt: [], stoss: 0, haengt: [], nacht: 0 };
{
  const { W, S } = welt(4, 86400 + 6 * 3600, { blase: false }); W.spieler.x = -5000; W.spieler.y = -5000;
  for (let k = 0; k < 30 * 240; k++) { W.schritt(); if (k % 10) continue;
    for (const b of S.busse) { const q = S.lage_fern(b, W.uhr.t); if (!q) continue; M.fern++;
      const qs = lage_soll(b.id, W.uhr.t); if (b.vsp !== 0 || !qs || Math.hypot(qs.x - q.x, qs.y - q.y) > 1) M.fern_neben.push(b.id + ' fern ' + (qs ? Math.round(Math.hypot(qs.x - q.x, qs.y - q.y)) + ' m' : '–') + ' neben der eigenen Planlage'); else M.fern_zeit = (M.fern_zeit || 0) + 1;
      // stehend: genau am Halt (am Halt 0 zählt der Stand zum letzten Abschnitt der Runde – wie im Kern ÖPNV I); fahrend: auf den Stücken des eigenen Plans
      if (q.steht) { const h = L0.halte[q.halt]; if (q.seg !== 'S' + h.r + '_' + h.spur || Math.abs(q.d - h.d) > 0.5) M.fern_neben.push(b.id + ' steht nicht am Halt ' + h.id); continue; }
      const St = P0.st[q.abschnitt]; if (!St || !St.some(s => s[0] === q.seg && q.d >= Math.min(s[1], s[2]) - 0.01 && q.d <= Math.max(s[1], s[2]) + 0.01)) M.fern_neben.push(b.id + ' ' + q.seg + '@' + q.d.toFixed(1) + ' Abschnitt ' + q.abschnitt);
      if (!GLEIS.has(q.seg)) M.fern_neben.push(b.id + ' fern neben dem Gleis ' + q.seg); } }
}
// ================= S3–S5, S7: Langlauf mit Verkehr =================
function langlauf(h, stunde, saat, sek) {
  const { W, V, S } = welt(saat, 86400 + stunde * 3600); W.spieler.x = h.sx; W.spieler.y = h.sy; W.spieler.blick = Math.atan2(h.y - h.sy, h.x - h.sx);
  const Z = new Map();
  for (let k = 0; k < sek * 30; k++) {
    const st0 = V.z.zusammenstoss + (V.z.streift_geparkt || 0);
    W.schritt();
    const dst = V.z.zusammenstoss + (V.z.streift_geparkt || 0) - st0;
    for (const s of dst ? (V.stoesse || []).slice(-dst) : []) { const key0 = h.id + '@' + stunde + ':' + [s.a && s.a[0], s.b && s.b[0]].sort().join('/'); (M.alle = M.alle || new Set()).add(key0); if ([s.a, s.b].some(x => x && V.autos.some(a => a.nr === x[0] && a.typ !== 'tram' && a.l > 6))) (M.lkw = M.lkw || new Set()).add(key0); }
    for (const s of dst ? (V.stoesse || []).slice(-dst) : []) if ([s.a, s.b].some(x => x && bahnen(V).some(a => a.nr === x[0]))) { M.stoss++; const key = h.id + '@' + stunde + ':' + [s.a[0], s.b[0]].sort().join('/'); if (!(M.vorfall = M.vorfall || new Set()).has(key)) { M.vorfall.add(key); (M.stoss_det = M.stoss_det || []).push(key + ' ' + JSON.stringify(s)); } }
    const t = W.uhr.t, sp = W.spieler, jetzt = bahnen(V);
    const ids = jetzt.map(a => a.bus); if (new Set(ids).size !== ids.length) M.doppelt.push(ids.join());
    for (const a of jetzt) {
      const q = V.lage(a), d = Math.hypot(q.x - sp.x, q.y - sp.y); let z = Z.get(a.bus);
      if (!z) { z = { halte: [], halt: null }; Z.set(a.bus, z); M.erschienen++; if (!a.am_halt_erschienen && d < SOLL.erz[0] - 0.5) M.zu_nah.push(Math.round(d)); if (sieht_wagen(V, a, sp)) M.im_blick.push(a.bus + '@' + Math.round(d)); }
      z.a = a; z.lage = q; z.sicht = sieht_wagen(V, a, sp); z.t = t;
      if (k % 3 === 0) { M.lagen++; if (!GLEIS.has(a.seg)) M.neben.push(a.bus + ' auf ' + a.seg); if (a.klasse !== 'gross') M.neben.push(a.bus + ' Klasse ' + a.klasse); if (Math.abs(a.l - SOLL.wagen_l) > 0.01) M.neben.push(a.bus + ' Länge ' + a.l); }
      const x = halt_von(a);
      if (x && (!z.halt || z.halt.id !== x.id)) { if (z.halt) schliesse(z, a, t); z.halt = { id: x.id, an: t }; }
      else if (!x && z.halt && a.v > 0.5) schliesse(z, a, t);
    }
    for (const [id, z] of [...Z]) if (!jetzt.some(a => a.bus === id)) { if (z.warten > 44) M.haengt.push(id + '@' + h.id + '/' + stunde + ' nach ' + Math.round(z.warten) + ' s'); if (z.sicht) M.verschwand.push(id + '@' + Math.round(Math.hypot(z.lage.x - sp.x, z.lage.y - sp.y))); Z.delete(id); }
    const dayt = t % 86400; if ((dayt < SOLL.von - 60 || dayt > SOLL.bis + 3600) && jetzt.some(a => a.dienst !== false)) M.nacht++;
    // Bauzettel S7: keine Bahn nach 45 s Warten vom Verkehr herausgenommen (wie O9 beim Bus); das längste Warten wird gemessen
    for (const a of jetzt) { M.max_warten = Math.max(M.max_warten || 0, halt_von(a) ? 0 : a.warten); Z.get(a.bus).warten = a.warten; }
  }
}
function schliesse(z, a, t) {
  const hz = z.halt, i = H.get(hz.id).i; M.halte++; z.halte.push(i); z.halt = null;
  if (z.halte.length > 1) { const p = z.halte[z.halte.length - 2]; if ((p + 1) % P0.m !== i) M.folge.push(L0.halte[p].id + ' → ' + hz.id); }
  // stehend eingesetzt (außer Sicht am Halt erschienen): der Beginn des Halts liegt vor der Beobachtung – dieser erste Halt zählt nicht für „zu kurz“
  if (!(a.am_halt_erschienen && z.halte.length === 1) && t - hz.an < HALT - 31) M.zu_kurz.push(hz.id + ' ' + Math.round((t - hz.an) / 30) + ' s');
  // Abfahrt nicht vor dem eigenen Plan: Wagen k aus der Kennung, Runde aus der Ankunft
  const k = +String(a.bus).split('#')[1] - 1, ank = i === 0 ? P0.an0 : P0.an[i], basis0 = k * SOLL.takt;
  if (a.dienst !== false) { const mm = Math.round((hz.an - basis0 - ank) / P0.U), ab_soll = basis0 + mm * P0.U + (i === 0 ? P0.U : 0) + P0.ab[i]; M.plan_geprueft++; if (t < ab_soll - 31) M.vor_plan.push(hz.id + ' ' + Math.round((ab_soll - t) / 30) + ' s vor Plan'); }
}
const ORTE = [L0.halte[1], L0.halte[2], L0.halte[L0.hin], L0.halte[0]], UHR = KURZ ? [14] : [8, 22.5], SEK = KURZ ? 150 : 260;
let lauf = 0; for (const h of ORTE) for (const u of UHR) { langlauf(h, u, 11 + lauf, SEK); lauf++; }
{ const S = welt(22, 3 * 3600); S.W.spieler.x = L0.halte[1].sx; S.W.spieler.y = L0.halte[1].sy; for (let k = 0; k < 30 * 60; k++) S.W.schritt(); M.nacht_nah = bahnen(S.V).length;
  const F = welt(23, 86400 + 14 * 3600); F.W.spieler.x = 5; F.W.spieler.y = 5; for (let k = 0; k < 30 * 60; k++) F.W.schritt(); M.fern_nah = bahnen(F.V).length; }
log('Langlauf: ' + lauf + ' Läufe zu ' + SEK + ' echten s; ' + M.erschienen + ' Bahnen erschienen, ' + M.halte + ' Halte, ' + M.lagen + ' Lagen');
pruef(PRUEF[2], !M.neben.length && !M.fern_neben.length && M.lagen > 500 && M.fern > 500, [M.lagen + ' Lagen im Verkehr, neben dem Gleis ' + M.neben.length + ' ' + [...new Set(M.neben)].slice(0, 3) + '; fern ' + M.fern + ' (Lage = eigener Fahrplan ±1 m: ' + (M.fern_zeit || 0) + '), neben dem Plan ' + M.fern_neben.length + ' ' + M.fern_neben.slice(0, 3)]);
pruef(PRUEF[3], !M.im_blick.length && !M.zu_nah.length && !M.verschwand.length && M.erschienen >= (KURZ ? 3 : 8) && M.nacht_nah === 0 && M.fern_nah === 0,
  ['erschienen ' + M.erschienen + ', im Blick ' + M.im_blick.length + ' ' + M.im_blick.slice(0, 3) + ', unter 110 m ' + M.zu_nah.length + ', im Blick verschwunden ' + M.verschwand.length + ' ' + M.verschwand.slice(0, 3) + '; 3 Uhr ' + M.nacht_nah + ', fern im Verkehr ' + M.fern_nah]);
pruef(PRUEF[4], M.halte >= (KURZ ? 4 : 12) && M.plan_geprueft >= (KURZ ? 4 : 12) && !M.folge.length && !M.zu_kurz.length && !M.vor_plan.length,
  ['Halte ' + M.halte + ', Reihenfolge falsch ' + M.folge.length + ' ' + M.folge.slice(0, 3) + ', zu kurz ' + M.zu_kurz.length + ' ' + M.zu_kurz.slice(0, 3) + ', vor Plan ' + M.vor_plan.length + ' ' + M.vor_plan.slice(0, 3) + ' (eigener Plan ' + M.plan_geprueft + '-mal)']);
pruef(PRUEF[6], M.stoss === 0 && !M.haengt.length && !M.doppelt.length && M.nacht === 0, ['Zusammenstöße mit Bahn ' + M.stoss + ' ' + (M.stoss_det || []).slice(0, 3).join(' ; ') + ' (Vorfälle ' + (M.vorfall ? M.vorfall.size : 0) + '; zum Vergleich alle Vorfälle im Verkehr ' + (M.alle ? M.alle.size : 0) + ', davon mit Lkw/Bus ' + (M.lkw ? M.lkw.size : 0) + '), nach 45 s Warten herausgenommen ' + M.haengt.length + ' ' + M.haengt.slice(0, 3) + ', längstes Warten außerhalb der Halte ' + Math.round(M.max_warten || 0) + ' s' + ', doppelt ' + M.doppelt.length + ', nachts im Dienst ' + M.nacht]);

// ================= S6 Gleiswechsel an der Endstelle =================
function wechsel_szene(an, ab, saat, block, hinten) {
  const { W, V, S } = welt(saat, 86400 + 14 * 3600, { blase: false }); W.spieler.x = an.sx + 30; W.spieler.y = an.sy; W.spieler.blick = 0;
  for (let k = 0; k < 30; k++) W.schritt(); S.hierher(an.id);
  const r = { an: null, auf_ab: null, ab: null, bus: null, doppelt: 0, zwei_lagen: 0, block_wechsel: false, d_ab: null, seg_ab: null };
  let sperre = null;
  for (let k = 0; k < 30 * 200; k++) {
    // Autos, die auf dem Ankunftsgleis hinter der Bahn warten (beide Spuren), dürfen den Gleiswechsel nicht sperren
    if (hinten && r.an !== null && !r.hinten) { r.hinten = [V.neu('S' + an.r + '_' + an.spur, an.d - SOLL.wagen_l - 2.5, { v: 0, klasse: 'pkw', wunsch: 0 }), V.neu('S' + an.r + '_' + (1 - an.spur), an.d - 6, { v: 0, klasse: 'pkw', wunsch: 0 })]; }
    if (r.hinten && r.auf_ab === null) for (const [j, x] of r.hinten.entries()) { if (!V.autos.includes(x)) continue; x.v = 0; x.d = j ? an.d - 6 : an.d - SOLL.wagen_l - 2.5; x.weg = []; x.warten = 0; x.steht = 0; }
    // Sperre auf dem Gegengleis (90 echte s): 'gleis' = Auto an der Abfahrt; 'knapp' = Auto 6 m vor der Front (Heck 1,6 m davor); 'quer' = Auto, das gerade vom Gleis in die äußere Spur wechselt (im Verkehr: schon in der neuen Spur, Versatz zurück zur alten, hier jede Runde neu auf halbem Weg)
    const sp_d = block === 'knapp' ? ab.d + 6 : block === 'quer' ? ab.d - 8 : block === 'quer_vorn' ? ab.d - 1 : block === 'quer_hinten' ? ab.d - 14 : ab.d, quer_ = String(block).startsWith('quer'), sp_s = 'S' + ab.r + '_' + (quer_ ? 1 - ab.spur : ab.spur);
    if (block && sperre === null && r.an !== null) { sperre = V.neu(sp_s, sp_d, { v: 0, klasse: 'pkw', wunsch: 0 }); r.sperre_t = W.uhr.t;
      if (quer_) { const L0_ = V.seg.get('S' + ab.r + '_' + ab.spur).L, L1_ = V.seg.get(sp_s).L, p0 = lage(L0_, sp_d * L0_.l / L1_.l), p1 = lage(L1_, sp_d); r.quer = { t: 0.75, dx: p0.x - p1.x, dy: p0.y - p1.y }; sperre.quer = Object.assign({}, r.quer); } }
    if (sperre && W.uhr.t - r.sperre_t < 30 * SOLL.sperre_echt) { sperre.v = 0; sperre.d = sp_d; sperre.weg = []; sperre.warten = 0; sperre.steht = 0; if (r.quer) sperre.quer = Object.assign({}, r.quer); } else if (sperre && V.autos.includes(sperre)) { V.entferne(sperre); sperre = false; }
    W.schritt(); const t = W.uhr.t, J = bahnen(V);
    if (r.bus === null) { const a = J.find(a => halt_von(a) && halt_von(a).id === an.id); if (a) { r.bus = a.bus; r.an = t; } continue; }
    const mine = J.filter(a => a.bus === r.bus); if (mine.length > 1) r.doppelt++;
    const a = mine[0]; if (!a) { r.verloren = t; break; }
    const x = halt_von(a);
    if (x && x.id === ab.id && r.auf_ab === null) { r.auf_ab = t; r.d_ab = a.d; r.seg_ab = a.seg; if (block && sperre !== false) r.block_wechsel = true; }
    if (r.auf_ab !== null && (!x || x.id !== ab.id) && a.v > 0.5) { r.ab = t; break; }
  }
  return r;
}
{
  const f = [], e = L0.hin - 1;
  for (const [ia, saat] of [[e, 61], [P0.m - 1, 62]]) {
    const an = L0.halte[ia], ab = L0.halte[(ia + 1) % P0.m], r = wechsel_szene(an, ab, saat, false);
    if (r.an === null) { f.push(an.id + ': Szene leer (keine Bahn an der Ankunft)'); continue; }
    if (r.auf_ab === null) { f.push(an.id + ': nie auf dem Gegengleis ' + JSON.stringify(r)); continue; }
    if (r.auf_ab - r.an < HALT - 31) f.push(an.id + ': Gleiswechsel nach ' + ((r.auf_ab - r.an) / 30).toFixed(1) + ' s (Halt 8 s)');
    if (r.auf_ab - r.an > HALT + 3 * 30) f.push(an.id + ': Gleiswechsel erst nach ' + ((r.auf_ab - r.an) / 30).toFixed(1) + ' s');
    if (r.doppelt) f.push(an.id + ': Wagen doppelt ' + r.doppelt);
    if (r.ab === null) f.push(an.id + ': fährt an der Abfahrt nicht ab');
    else { const i = (ia + 1) % P0.m, k = +String(r.bus).split('#')[1] - 1, basis0 = k * SOLL.takt, ank = i === 0 ? P0.an0 : P0.an[i], mm = Math.round((r.auf_ab - basis0 - ank) / P0.U), ab_soll = basis0 + mm * P0.U + (i === 0 ? P0.U : 0) + P0.ab[i];
      if (r.ab < ab_soll - 31) f.push(an.id + ': Abfahrt ' + Math.round((ab_soll - r.ab) / 30) + ' s vor Plan');
      if (r.ab - r.auf_ab < WECHSEL + HALT - 31) f.push(an.id + ': an der Abfahrt nur ' + Math.round((r.ab - r.auf_ab) / 30) + ' s (Gleiswechsel 4 + Halt 8)'); }
    M['wx_' + an.id] = r;
  }
  // wartende Autos hinter der Bahn auf dem Ankunftsgleis: Gleiswechsel trotzdem nach dem Halt (gemessen 26.11.: mit dem 9-m-Feld von platzFrei nie)
  { const an = L0.halte[P0.m - 1], ab = L0.halte[0], r = wechsel_szene(an, ab, 64, false, true); M.wx_hinten = r;
    if (r.an === null || !r.hinten) f.push('Szene „Autos dahinter“ leer'); else if (r.auf_ab === null || r.auf_ab - r.an > HALT + 3 * 30) f.push('Autos hinter der Bahn sperren den Gleiswechsel (' + (r.auf_ab === null ? 'nie' : ((r.auf_ab - r.an) / 30).toFixed(1) + ' s') + ')'); }
  // Gegengleis besetzt: die Bahn wartet an der Ankunft, bis es frei ist
  for (const [art, saat] of [['gleis', 63], ['knapp', 65], ['quer', 66], ['quer_vorn', 68], ['quer_hinten', 69]]) { const an = L0.halte[e], ab = L0.halte[e + 1], r = wechsel_szene(an, ab, saat, art); M['wx_block_' + art] = r; if (art === 'gleis') M.wx_block = r;
    if (r.an === null) f.push('Sperr-Szene ' + art + ' leer'); else if (r.block_wechsel) f.push('Gleiswechsel trotz Sperre (' + art + ')'); else if (r.auf_ab === null) f.push('nach der Sperre nie gewechselt (' + art + ')'); else if (r.auf_ab - r.an < 30 * SOLL.sperre_echt - 31) f.push('Wechsel vor dem Ende der Sperre (' + art + ')');
    // nach 90 s Sperre ist die Bahn spät: die Abfahrt bestimmt die kürzeste Standzeit – Gleiswechsel 4 s + Halt 8 s ab dem Sprung
    else if (art === 'gleis' && (r.ab === null || r.ab - r.auf_ab < WECHSEL + HALT - 31)) f.push('nach der Sperre an der Abfahrt nur ' + (r.ab === null ? '–' : ((r.ab - r.auf_ab) / 30).toFixed(1)) + ' s (4 + 8)'); }
  // wartet die Bahn an der Ankunft auf das Gegengleis und geht der Spieler weg, fährt sie fern nicht ab, als wäre es frei gewesen (zweiter Prüfer 2.4)
  { const an = L0.halte[e], ab = L0.halte[e + 1], S_ = welt(71, 86400 + 14 * 3600, { blase: false }), { W, V } = S_; W.spieler.x = an.sx + 20; W.spieler.y = an.sy; W.spieler.blick = 0;
    for (let k = 0; k < 30; k++) W.schritt(); S_.S.hierher(an.id); let b = null, t_an = null, sperre = null, r = null;
    for (let k = 0; k < 30 * 200 && !r; k++) {
      if (sperre) { sperre.v = 0; sperre.d = ab.d; sperre.weg = []; sperre.warten = 0; }
      W.schritt();
      if (!b) { const a = bahnen(V).find(a => halt_von(a) && halt_von(a).id === an.id); if (a) { b = S_.S.busse.find(x => x.id === a.bus); t_an = W.uhr.t; sperre = V.neu('S' + ab.r + '_' + ab.spur, ab.d, { v: 0, klasse: 'pkw', wunsch: 0 }); } continue; }
      if (W.uhr.t - t_an > 30 * 30 && W.spieler.x > -1000) { W.spieler.x = -5000; W.spieler.y = -5000; }
      if (b.modus === 'fern') { const q = S_.S.lage_fern(b, W.uhr.t + 30); r = { t: W.uhr.t, warten: Math.round((W.uhr.t - t_an) / 30), abschnitt: q && q.abschnitt, steht: q && q.steht, halt: q && q.halt }; } }
    M.wx_weg = r; if (!r) f.push('Szene „weg während des Wartens“ leer'); else if (!((r.steht && r.halt === e) || (!r.steht && r.abschnitt === e))) f.push('fern nach dem Warten schon weiter: ' + JSON.stringify(r)); }
  // Betriebsschluss: Bahn steht nach 23 Uhr im Blick an der Ankunft der Endstelle → Gleiswechsel, dann bleibt sie an der Abfahrt stehen (fährt nicht leer zurück);
  // geht der Spieler weg, rückt sie ungesehen ein (zweiter Prüfer 1.9, 3.5, 3.6)
  { const an = L0.halte[e], ab = L0.halte[e + 1], S_ = welt(70, 86400 + 14 * 3600, { blase: false }), { W, V } = S_; W.spieler.x = an.sx + 20; W.spieler.y = an.sy; W.spieler.blick = 0;
    for (let k = 0; k < 30; k++) W.schritt(); S_.S.hierher(an.id); let bus = null, t_an = null, auf = null, faehrt = false, weg = null;
    for (let k = 0; k < 30 * 200; k++) { W.schritt(); const J = bahnen(V);
      // Grenze der Uhr über einen gesetzten Zustand (Regel 12 der Läufe): steht die Bahn an der Ankunft, springt die Uhr auf 23:00:30
      if (!bus) { const a = J.find(a => halt_von(a) && halt_von(a).id === an.id); if (a) { bus = a.bus; W.uhr.t = Math.floor(W.uhr.t / 86400) * 86400 + 23 * 3600 + 30; t_an = W.uhr.t; } continue; }
      const a = J.find(a => a.bus === bus); if (!a) break; const x = halt_von(a);
      if (x && x.id === ab.id && auf === null) auf = W.uhr.t; if (auf !== null && a.v > 0.5) faehrt = true;
      if (auf !== null && W.uhr.t - auf > 30 * 60) { W.spieler.x = -5000; W.spieler.y = -5000; for (let j = 0; j < 30 * 3; j++) W.schritt(); weg = !bahnen(V).some(a => a.bus === bus); break; } }
    M.feierabend = { bus, t_an: t_an && (t_an % 86400) / 3600, auf: auf && (auf % 86400) / 3600, faehrt, weg };
    if (!bus || (t_an % 86400) < 23 * 3600) f.push('Feierabend-Szene leer ' + JSON.stringify(M.feierabend)); else if (auf === null) f.push('nach 23 Uhr kein Gleiswechsel'); else if (faehrt) f.push('nach 23 Uhr fährt die Bahn von der Endstelle leer zurück'); else if (!weg) f.push('nach 23 Uhr bleibt die Bahn außer Sicht stehen'); }
  // fern im Gleiswechsel und Spieler 150 m daneben (außer Sicht): kein fahrender Wagen darf dort erscheinen (er hätte keinen Weg auf dem Gleis)
  { const S_ = welt(67, 86400 + 14 * 3600, { blase: false }), an = L0.halte[e], b = S_.S.busse[0], t = S_.W.uhr.t; let wx = 0, falsch = [];
    b.vsp = (((t - b.k * SOLL.takt - P0.ab[e] - 2 * 30) % P0.U) + P0.U) % P0.U; S_.W.spieler.x = an.x + 150; S_.W.spieler.y = an.y; S_.W.spieler.blick = 0;
    for (let k = 0; k < 30 * 20; k++) { const q = S_.S.lage_fern(b, S_.W.uhr.t); if (b.modus === 'fern' && q && !q.steht && q.abschnitt === e) wx++; S_.W.schritt();
      for (const a of bahnen(S_.V)) if (a.bus === b.id && (!GLEIS.has(a.seg) || (!a.am_halt_erschienen && a.seg === 'S' + an.r + '_' + an.spur && a.d >= an.d - 1))) falsch.push(a.seg + '@' + a.d.toFixed(1)); }
    if (!wx) f.push('Fall „fern im Gleiswechsel“ leer'); if (falsch.length) f.push('fahrend im Gleiswechsel eingesetzt: ' + [...new Set(falsch)].slice(0, 3)); M.wx_fern = wx; }
  pruef(PRUEF[5], !f.length, f.length ? f.slice(0, 6) : ['Endstelle Nord und Süd: Ankunft → Gegengleis nach ' + ['T1-H05', 'T1-H10'].map(id => M['wx_' + id] ? ((M['wx_' + id].auf_ab - M['wx_' + id].an) / 30).toFixed(1) : '?').join(' / ') + ' echten s, ein Wagen, Abfahrt nicht vor Plan; Gegengleis besetzt → wartet ' + ((M.wx_block.auf_ab - M.wx_block.an) / 30).toFixed(0) + ' s; Autos dahinter → Wechsel nach ' + ((M.wx_hinten.auf_ab - M.wx_hinten.an) / 30).toFixed(1) + ' s']);
}

// ================= S8 Mitfahren (zweite Instanz mitfahren.js) =================
{
  const f = [];
  const geld = (G, pf) => { const B = G.stand('sp:bar'), a = B.s + B.w; if (a) G.vernichte('sp:bar', a, 'entwickler'); if (pf) G.schoepfe('sp:bar', pf, 's', 'entwickler'); };
  // (a) Nordtor → Bahnhof echt mitfahren
  { const { W, V, S, M: MI, G } = welt(71, 86400 + 14 * 3600, { blase: false, mitfahren: true }); geld(G, 1000); const h0 = L0.halte[0], h1 = L0.halte[1];
    W.spieler.x = h0.sx; W.spieler.y = h0.sy; W.spieler.blick = Math.atan2(h0.y - h0.sy, h0.x - h0.sx); for (let k = 0; k < 30; k++) W.schritt(); S.hierher(h0.id);
    let ein = null, raus = null, abst = 0;
    for (let k = 0; k < 30 * 200 && !raus; k++) { W.schritt();
      if (!ein) { const r = MI.einsteigen('schein'); if (r.ok) ein = r; continue; }
      const b = MI.fahrt && MI.fahrt.bus; if (b && b.a) { const q = V.koerper(b.a); abst = Math.max(abst, Math.hypot(q.x - W.spieler.x, q.y - W.spieler.y)); }
      if (b && b.halt === 1) raus = MI.aussteigen(); }
    if (!ein) f.push('Nordtor: nicht eingestiegen'); else if (!raus || !raus.ok || raus.halt !== h1.id) f.push('Bahnhof: nicht ausgestiegen ' + JSON.stringify(raus));
    else { if (abst > 0.5) f.push('Spieler ' + abst.toFixed(1) + ' m neben der Mitte des Wagens'); const d = Math.hypot(W.spieler.x - h1.sx, W.spieler.y - h1.sy); if (Math.abs(d - 1.5) > 0.2) f.push('Ausstieg ' + d.toFixed(1) + ' m vom Schild'); }
    M.m_a = { ein: !!ein, raus }; }
  // (b) am Ankunfts-Halt der Endstelle kein Einsteigen; (c) vorspulen Nordtor → Endstelle, dort raus
  { const e = L0.hin - 1, { W, V, S, M: MI, G } = welt(72, 86400 + 14 * 3600, { blase: false, mitfahren: true }); geld(G, 1000); const an = L0.halte[e];
    W.spieler.x = an.sx; W.spieler.y = an.sy; W.spieler.blick = 0; for (let k = 0; k < 30; k++) W.schritt(); S.hierher(an.id); let gesehen = false, abgelehnt = null;
    for (let k = 0; k < 30 * 200; k++) { W.schritt(); const a = bahnen(V).find(a => halt_von(a) && halt_von(a).id === an.id); if (a) { gesehen = true; const r = MI.einsteigen('schein'); abgelehnt = !r.ok; if (r.ok) MI.aussteigen(); break; } }
    if (!gesehen) f.push('Ankunft Endstelle: Szene leer'); else if (!abgelehnt) f.push('Einsteigen am Ankunfts-Halt möglich');
    M.m_b = { gesehen, abgelehnt }; }
  { const { W, V, S, M: MI, G } = welt(73, 86400 + 14 * 3600, { blase: false, mitfahren: true }); geld(G, 1000); const h0 = L0.halte[0], e = L0.hin - 1;
    W.spieler.x = h0.sx; W.spieler.y = h0.sy; for (let k = 0; k < 30; k++) W.schritt(); S.hierher(h0.id); let r = null, t_an = null, ziele = null, t0 = null;
    for (let k = 0; k < 30 * 200 && !r; k++) { W.schritt(); const a = bahnen(V).find(a => halt_von(a) && halt_von(a).id === h0.id); if (a && t_an === null) t_an = W.uhr.t;
      if (t_an !== null && !MI.fahrt) { if (!MI.einsteigen('schein').ok) continue; ziele = MI.ziele(); t0 = W.uhr.t; const b = MI.fahrt.bus, k_ = +String(b.id).split('#')[1] - 1;
        const mm = Math.round((t_an - k_ * SOLL.takt - P0.an0) / P0.U), ab_plan = k_ * SOLL.takt + mm * P0.U + P0.U + P0.ab[0];
        M.m_soll = Math.max(t_an + HALT, ab_plan) + P0.an[e] - P0.ab[0] + 1; r = MI.vorspulen(ziele[ziele.length - 1]); } }
    if (!r) f.push('Vorspulen: Szene leer'); else {
      if (!r.ok) f.push('Vorspulen ' + JSON.stringify(r)); if (ziele[ziele.length - 1] !== L0.halte[e].id) f.push('letztes Ziel ' + ziele[ziele.length - 1] + ' statt Endstelle'); if (ziele.includes(L0.halte[e + 1].id)) f.push('Ziele über die Endstelle hinaus');
      if (r.ok && Math.abs(W.uhr.t - M.m_soll) > 3) f.push('Uhr ' + W.uhr.t + ' statt ' + Math.round(M.m_soll) + ' (eigener Plan)');
      if (MI.fahrt) f.push('an der Endstelle nicht ausgestiegen'); const d = Math.hypot(W.spieler.x - L0.halte[e].sx, W.spieler.y - L0.halte[e].sy); if (r.ok && Math.abs(d - 1.5) > 0.3) f.push('Ausstieg ' + d.toFixed(1) + ' m vom Schild'); }
    M.m_c = r; }
  pruef(PRUEF[7], !f.length, f.length ? f : ['Nordtor → Bahnhof echt mitgefahren (Figur in der Mitte), 1,5 m neben dem Schild ausgestiegen; am Ankunfts-Halt kein Einsteigen; vorgespult bis zur Endstelle (Uhr = eigener Plan ±3 s), dort raus']);
}

// ================= S9 Fahrschein gemeinsam mit dem Bus =================
{
  const f = [];
  const fall = (fn) => { const S_ = welt(81, 86400 + 10 * 3600, { blase: false, mitfahren: true }); const B = S_.G.stand('sp:bar'), a = B.s + B.w; if (a) S_.G.vernichte('sp:bar', a, 'entwickler'); S_.G.schoepfe('sp:bar', 1000, 's', 'entwickler'); return fn(S_); };
  const stell = (W, h, dm) => { const dx = h.sx - h.x, dy = h.sy - h.y, d = Math.hypot(dx, dy); W.spieler.x = h.sx + dx / d * dm; W.spieler.y = h.sy + dy / d * dm; };
  const bh = OD0.linien[0].halte.find(h => h.automat), mit = L0.halte.find(h => h.automat && !h.ende), ohne = L0.halte.find(h => !h.automat && !h.ankunft);
  fall(({ W, O, S, G }) => { stell(W, bh, 1); const ok = O.kaufe_schein(); if (!ok || O.scheine !== 1 || S.scheine !== 1) f.push('Bus-Schein nicht in der Bahn: Bus ' + O.scheine + ' Bahn ' + S.scheine);
    S.scheine--; if (O.scheine !== 0) f.push('Entwerten in der Bahn ändert den Bus-Zähler nicht'); const p = G.pruefe(); if (!Object.values(p).every(v => v === 0)) f.push('Geld-Prüfung ' + JSON.stringify(p)); });
  fall(({ W, O, S, G }) => { const k0 = G.stand('kasse:oepnv'), v0 = k0 ? k0.s + k0.w : 0; stell(W, mit, 2.9); const ok = S.kaufe_schein(); const k1 = G.stand('kasse:oepnv'); if (!ok || O.scheine !== 1 || (k1.s + k1.w - v0) !== SOLL.preis) f.push('Automat Bahn 2,9 m: ' + ok + ' / ' + O.scheine); });
  fall(({ W, S }) => { stell(W, mit, 3.1); if (S.kaufe_schein()) f.push('Automat Bahn 3,1 m gekauft'); });
  fall(({ W, S }) => { stell(W, ohne, 1); if (S.kaufe_schein()) f.push('Halt ohne Automat gekauft (' + ohne.id + ')'); });
  // Schein am Bus gekauft → beim Einsteigen in die Bahn entwertet (kein Geld)
  fall(({ W, V, O, S, M: MI, G }) => { stell(W, bh, 1); O.kaufe_schein(); const h0 = L0.halte[0]; W.spieler.x = h0.sx; W.spieler.y = h0.sy; for (let k = 0; k < 30; k++) W.schritt(); S.hierher(h0.id);
    const B0 = G.stand('sp:bar').s; let r = null; for (let k = 0; k < 30 * 200 && !r; k++) { W.schritt(); const x = MI.einsteigen('schein'); if (x.ok) r = x; }
    if (!r || r.schein !== 'entwertet' || O.scheine !== 0 || G.stand('sp:bar').s !== B0) f.push('Bus-Schein in der Bahn: ' + JSON.stringify(r) + ' Scheine ' + O.scheine); });
  pruef(PRUEF[8], !f.length, f.length ? f : ['Schein vom Bus-Automaten gilt in der Bahn (ein Zähler), Automat der Bahn 2,9 ja / 3,1 nein, ohne Automat nein, 320 Pf an kasse:oepnv, Geld-Prüfung 0']);
}

// ================= S10 Gleichlauf, unberührt =================
{
  const f = [];
  const summe = () => { const S_ = welt(91, 86400 + 9 * 3600); S_.W.spieler.x = L0.halte[1].sx; S_.W.spieler.y = L0.halte[1].sy; S_.S.hierher(L0.halte[1].id); for (let k = 0; k < 30 * 60; k++) S_.W.schritt(); return S_.W.pruefsumme(); };
  const a = summe(), b = summe(); if (a !== b) f.push('Prüfsumme ' + a + ' ≠ ' + b);
  // Bus-Kern mit und ohne Bahn gleich (fern, Spieler weit weg): Zustand der Busse
  const bus = ohne => { const S_ = welt(92, 86400 + 9 * 3600, { blase: false, ohne }); S_.W.spieler.x = -5000; S_.W.spieler.y = -5000; for (const x of S_.O.busse) x.vsp = 300; for (let k = 0; k < 30 * 120; k++) S_.W.schritt(); return JSON.stringify(S_.O.zustand()) + JSON.stringify(S_.O.busse.map(x => [x.id, x.modus, x.vsp])); };
  if (bus(true) !== bus(false)) f.push('Bus-Kern mit Bahn anders als ohne');
  // (Fall „Schlüssel der Halte getrennt“ gestrichen: er konnte nie anschlagen – der Verkehr trägt den Schlüssel nur innerhalb einer Runde ein; zweiter Prüfer 3.8, F56)
  // AUSBAU-B Anfang: verkehr.js darf Spur B ändern („verkehr.js ja“, 27.11.); ihr geprüfter Stand steht als Prüfsumme in test/k3-stand-b.json (Wahl W4)
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  // AUSBAU-B Ende
  const sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  // oepnv.js: seit Lauf 17 (b0d6ad6, Platz und Sicht der Zielspur beim Spurwechsel; vorher Lauf 15, 091c419, Puffer am Endhalt beim Einsetzen und nach dem Abräumen; vorher Lauf 14, 2ec33e4, Befund G-3; Lauf 13, 6e985d7) gegen diesen Stand
  for (const d of ['src/k3/oepnv.js', 'src/k3/mitfahren.js', 'src/k3/verkehr.js', 'src/k3/fahren.js', 'src/k3/fuss.js', 'src/k3/geld.js', 'src/k3/fundament.js', 'tools/welt_motor.html']) {
    let alt = ''; try { alt = STAND_B[d] ? STAND_B[d].sha1 : cp.execSync('git -C ' + ROOT + ' show ' + (d === 'src/k3/oepnv.js' ? 'b0d6ad6' : 'eb4998a') + ':' + d + ' | sha1sum', { encoding: 'utf8' }).split(' ')[0]; } catch (e) { alt = '?'; }
    if (alt !== sha(d)) f.push(d + ' geändert'); }
  pruef(PRUEF[9], !f.length, f.length ? f : ['Prüfsumme zweimal ' + a + '; Bus-Kern mit und ohne Bahn gleich; oepnv.js, mitfahren.js, verkehr.js, fahren.js, fuss.js, geld.js, fundament.js, welt_motor.html unverändert (eb4998a)']);
}

let n = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) n++; log((ok ? '  ✔ ' : '  ✗ ') + p + ' – ' + (beleg[p] || []).join(' | ')); }
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
console.log('ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen');
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-strassenbahn-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-strassenbahn-mutationen.cjs')), src = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tram-'));
  const gruen0 = new Set(PRUEF.filter(p => erg.get(p)).map(p => p.split(' ')[0]));
  let rot = 0; const fehlt = [], zeilen = [];
  // F73: vor dem ersten Lauf – der unveränderte Kern im Mutationsmodus muss „ROT:“ leer ausgeben
  { const k = path.join(tmp, 'strassenbahn.js'); fs.writeFileSync(k, src); const out = cp.execFileSync('node', [__filename, '--kern', k, '--mutation'].concat(KURZ ? ['--kurz'] : []), { encoding: 'utf8', timeout: 1800000 });
    // rot sein darf dort nur, was auch im Vergleichslauf rot ist (sonst zählte jede Mutation als erkannt – F73)
    const m = /ROT: (.*)/.exec(out), rot0 = PRUEF.filter(p => !erg.get(p)).map(p => p.split(' ')[0]).join(',');
    if (!m || m[1].trim() !== rot0) { console.log('Mutationsmodus mit unverändertem Kern anders als der Vergleichslauf: ' + (m ? m[1] : out.slice(-300)) + ' statt ' + (rot0 || '–')); process.exit(1); } }
  const lauf1 = ([name, alt, neu]) => new Promise(res => {
    if (!src.includes(alt)) { fehlt.push(name + ' (Stelle fehlt)'); return res(); }
    const d = fs.mkdtempSync(path.join(tmp, 'm')), k = path.join(d, 'strassenbahn.js'); fs.writeFileSync(k, src.replace(alt, neu));
    cp.execFile('node', [__filename, '--kern', k, '--mutation'].concat(KURZ ? ['--kurz'] : []), { encoding: 'utf8', timeout: 1800000 }, (e, out) => {
      out = out || ''; const m = /ROT: (.*)/.exec(out), r = m ? m[1].trim().split(',').filter(x => x && gruen0.has(x) && x !== 'LÄDT').join(',') : '';
      if (m && r && !/LÄDT NICHT/.test(out)) rot++; else fehlt.push(name + (m && !/LÄDT NICHT/.test(out) ? ' (grün)' : ' (lädt nicht – zählt nicht, F68)'));
      zeilen.push(name + ': ' + (m && !/LÄDT NICHT/.test(out) ? (r || 'grün') : 'lädt nicht')); log('  Gegenprobe ' + name + ': ' + (m && !/LÄDT NICHT/.test(out) ? (r || 'GRÜN') : 'lädt nicht')); res(); }); });
  (async () => { const q = MU.slice(); const w = async () => { while (q.length) await lauf1(q.shift()); }; await Promise.all([w(), w()]);
    const txt = 'ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (fehlt.length ? ' – nicht erkannt: ' + fehlt.join(', ') : '') + (KURZ ? ' (Modus --kurz)' : '');
    console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/strassenbahn-test.txt'), txt + '\n' + zeilen.sort().join('\n') + '\n');
    process.exit(n === PRUEF.length && rot === MU.length ? 0 : 1); })();
} else process.exit(n === PRUEF.length ? 0 : 1);
