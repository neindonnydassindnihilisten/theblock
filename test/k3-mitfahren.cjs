// THE BLOCK – Prüfung Mitfahren (ÖPNV II, Teil 9a; Gamedesign-Lauf 10, 26.11.2026, Auftrag 2026-11-26-1223-gamedesign; Bauzettel docs/plan/bauzettel-mitfahren-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/mitfahren-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65):
// test/k3-mitfahren-mutationen.cjs, je Zeile eine verfälschte Kopie von src/k3/mitfahren.js (zählt nur, wenn der Kern lädt – F68).
// Daten wie die Probe-Spieldatei (F58): art/karte3/spurnetz.json, oepnv-daten.json, geld-orte.json, daten/belegung-sa.json, art/karte3/lage.json.
// Gemessen wird am Verkehr, an der Uhr, an den Töpfen und an der Lage des Spielers; Sollwerte in SOLL (F66), Fahrplan selbst gerechnet (F72).
// Aufruf: node test/k3-mitfahren.cjs [--kurz] [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const G3 = require(path.join(ROOT, 'src/k3/geld.js'));
const V3 = require(path.join(ROOT, 'src/k3/verkehr.js')); const { Verkehr, Blase } = V3;
const OM = require(path.join(ROOT, 'src/k3/oepnv.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const N = lies('art/karte3/spurnetz.json'), GO = lies('art/karte3/geld-orte.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const OD0 = lies('art/karte3/oepnv-daten.json');
const A_ = process.argv, KURZ = A_.includes('--kurz'), MUT = A_.includes('--mutation'), OHNE = A_.includes('--ohne-gegenproben') || MUT;
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/mitfahren.js');
const PRUEF = ['M1 Einsteigen', 'M2 Fahrschein', 'M3 Mitfahren', 'M4 Aussteigen', 'M5 Endstation, Feierabend', 'M6 Vorspulen', 'M7 Kontrolle', 'M8 Schwarzfahren lohnt nicht', 'M9 Bus weg', 'M10 Gleichlauf, unberührt'];
const log = MUT ? () => {} : console.log;
const erg = new Map(); const beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); if (!ok || !MUT) { beleg[name] = (beleg[name] || []).concat(b); } }
log('=== Prüfung Mitfahren (test/k3-mitfahren.cjs) ===');
if (!fs.existsSync(KERN)) {
  for (const p of PRUEF) console.log('  ✗ ' + p + ' – Kern fehlt (' + path.relative(ROOT, KERN) + ')');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'); process.exit(1);
}
const MM = require(KERN);

// ---------- Sollwerte (Bauzettel Abschnitt 4; eigene Tabelle, nicht aus dem Kern – F66) ----------
const SOLL = { ein_m: 4, preis: 320, ebe: 6000, p: 0.04, p_band: [0.025, 0.055], n_min: 2000, raus_m: 1.5, raus_tol: 0.3, mit_tol: 0.5,
  takt: 3600, halt_echt: 8, wende_echt: 20, faktor: 0.7, spielsek: 30, bis: 23 * 3600, versatz: { L1: 0, L2: 1200, L3: 2400 } };
const HALT = SOLL.halt_echt * SOLL.spielsek, WENDE = SOLL.wende_echt * SOLL.spielsek;
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
const kopie = () => JSON.parse(JSON.stringify(OD0));             // jede Welt eigene Daten (F71)

// ---------- eigener Fahrplan (wie test/k3-oepnv.cjs, aus den Daten) ----------
const V0 = new Verkehr(N, {});
function plan(L) {
  const m = L.halte.length, e = L.hin - 1, fahr = [];
  for (let i = 0; i < m; i++) {
    const h = L.halte[i], n = L.halte[(i + 1) % m]; let seg = 'S' + h.r + '_' + h.spur, von = h.d, s = 0;
    for (const bid of L.wege[i]) { const b = N.boegen[bid]; s += (V0.seg.get(seg).L.l - von) / (SOLL.faktor * V0.seg.get(seg).v0); s += V0.seg.get('B' + bid).L.l / (SOLL.faktor * V0.seg.get('B' + bid).v0); seg = 'S' + b.nach[0] + '_' + b.nach[1]; von = 0; }
    s += (Math.min(n.d, V0.seg.get(seg).L.l) - von) / (SOLL.faktor * V0.seg.get(seg).v0); fahr.push(s * SOLL.spielsek);
  }
  const roh = fahr.reduce((a, b) => a + b, 0) + (m - 2) * HALT + 2 * WENDE, n = Math.ceil(roh / SOLL.takt), U = n * SOLL.takt, dehn = (U - 2 * WENDE - (m - 2) * HALT) / fahr.reduce((a, b) => a + b, 0);
  for (let i = 0; i < m; i++) fahr[i] *= dehn;
  const an = new Array(m).fill(0), ab = new Array(m).fill(0);
  for (let i = 1; i < m; i++) { an[i] = ab[i - 1] + fahr[i - 1]; ab[i] = an[i] + (i === e ? WENDE : HALT); }
  an[0] = ab[m - 1] + fahr[m - 1];
  return { m, e, n, U, an, ab };
}
const PL = Object.fromEntries(OD0.linien.map(L => [L.id, plan(L)]));
const LIN = Object.fromEntries(OD0.linien.map(L => [L.id, L]));
const halt = id => { for (const L of OD0.linien) { const i = L.halte.findIndex(h => h.id === id); if (i >= 0) return Object.assign({ L: L.id, i }, L.halte[i]); } return null; };
// Ankünfte laut eigenem Plan an Halt i (i ≥ 1): versatz + k·Takt + an[i] + n·U, im Betrieb
function ankuenfte(Lid, i, von, bis) {
  const P = PL[Lid], r = []; const base = SOLL.versatz[Lid] + P.an[i];
  for (let k = 0; k < P.n; k++) for (let n = Math.floor((von - base - k * SOLL.takt) / P.U) - 1; ; n++) { const t = base + k * SOLL.takt + n * P.U; if (t > bis) break; if (t >= von) r.push({ t, k }); }
  return r.sort((a, b) => a.t - b.t);
}
// eigene Abfahrt laut Plan an Halt i nahe einer Zeit (für Halt 0: Rundenbeginn), Bus k
function abfahrt_plan(Lid, k, i, nahe) { const P = PL[Lid], base = SOLL.versatz[Lid] + k * SOLL.takt + P.ab[i]; const n = Math.round((nahe - base) / P.U); return base + n * P.U; }
// Ankunft am Ziel j (stehend an Halt i abgefahren): max(Ankunft + 8 s, Abfahrt laut Plan) + (an[j] − ab[i]); an[0] = Ende der Runde
function soll_ziel(Lid, k, i, j, t_an) { const P = PL[Lid], ab = abfahrt_plan(Lid, k, i, t_an + HALT); return Math.max(t_an + HALT, ab) + (P.an[j] - P.ab[i]); }
// Ziele in Fahrtrichtung bis zum nächsten Endhalt
function ziele_soll(Lid, i) { const L = LIN[Lid], m = L.halte.length, r = []; for (let j = (i + 1) % m; ; j = (j + 1) % m) { r.push(L.halte[j].id); if (L.halte[j].ende) break; } return r; }
const hashZ = arr => { let h = 0x811C9DC5; for (const v of arr) h = Math.imul(h ^ (Math.round(v * 1000) | 0), 0x01000193) >>> 0; return h; };
const summe_geld = G => { let s = 0; for (const T of G.toepfe()) s += T.s + T.w; return s; };
const kasse = G => { const T = G.stand('kasse:oepnv'); return T ? { s: T.s, w: T.w } : { s: 0, w: 0 }; };
const bar = G => { const T = G.stand('sp:bar'); return T.s + T.w; };
function setze_bar(G, s, w) { const B = G.stand('sp:bar'); const ab = B.s + B.w; if (ab) G.vernichte('sp:bar', ab, 'entwickler'); if (s > 0) G.schoepfe('sp:bar', s, 's', 'entwickler'); if (w > 0) G.schoepfe('sp:bar', w, 'w', 'entwickler'); }

function welt(saat, start, o = {}) {
  const W = new K3.Welt({ saat, uhr: { start } }), G = new G3.Geld({ orte: GO }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
  const V = new Verkehr(N, { sichtbar: p => sicht(p, W.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar: sicht, faktor: 1 });
  if (o.blase !== false) W.melde_an('blase', 'stadt', B);
  W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
  for (const p of N.parken) if (K3.wuerfel(p.id, W.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');
  const O = new OM.Oepnv({ verkehr: V, geld: G, daten: kopie(), sichtbar: p => sicht(p, W.spieler), v3: V3 }); W.melde_an('oepnv', 'folgen', O); O.verbinde(W);
  const S = { W, G, V, B, O, stufe: 0, auto: false, ev: [] };
  S.sprung = () => { for (const a of [...V.autos]) V.entferne(a); B.z.n = 0; };
  if (!o.ohne) { S.M = new MM.Mitfahren({ oepnv: O, verkehr: V, geld: G, fahndung: () => S.stufe, im_auto: () => S.auto, sprung: S.sprung, regeln: o.regeln }); W.melde_an('mitfahren', 'folgen', S.M); S.M.verbinde(W); }
  W.ereignisse.hoere(e => S.ev.push(e), ['fahrt_beginn', 'fahrt_ende', 'kontrolle']);
  return S;
}
const busse = V => V.autos.filter(a => a.typ === 'bus');
const neben = (h, l) => { const dx = h.sx - h.x, dy = h.sy - h.y, d = Math.hypot(dx, dy) || 1; return { x: h.sx + dx / d * l, y: h.sy + dy / d * l }; };
const stelle = (S, p, h) => { S.W.spieler.x = p.x; S.W.spieler.y = p.y; S.W.spieler.blick = Math.atan2(h.y - h.sy, h.x - h.sx); };
const steht_an = (S, h) => busse(S.V).find(a => a.seg.split('_')[0] === 'S' + h.r && Math.abs(a.d - h.d) <= 3 && a.v < 0.3);
// Szene: Bus kommt laut eigenem Plan an Halt h (ab Zeit „ab“), Spieler am Schild; liefert Welt, Wagen, Kennung k, beobachtete Ankunft
function szene(hid, ab, saat, o = {}) {
  const h = halt(hid), A = ankuenfte(h.L, h.i, ab, ab + 86400)[0], S = welt(saat, A.t - 1500, o); stelle(S, { x: h.sx, y: h.sy }, h);
  for (let k = 0; k < 30 * 150; k++) { S.W.schritt(); const a = steht_an(S, h); if (a) { const kk = +String(a.bus).split('#')[1] - 1; return Object.assign(S, { h, a, k: kk, t_an: S.W.uhr.t, plan_an: A.t }); } }
  return Object.assign(S, { h, a: null, leer: true });
}
const fahrt_ende = S => S.ev.filter(e => e.art === 'fahrt_ende');
const M_ = {};

// ================= M1, M2, M4: Einsteigen, Fahrschein, Aussteigen an einem stehenden Bus (L1-H03, Tag 1, 14 Uhr) =================
{ const f1 = [], f2 = [], f4 = [];
try {
  const S = szene('L1-H03', 86400 + 14 * 3600, 61); M_.s1 = S.leer ? 'leer' : { t_an: S.t_an, plan: S.plan_an };
  if (S.leer) { f1.push('Fall leer: kein Bus am Halt'); f2.push('Fall leer'); f4.push('Fall leer'); }
  else {
    const { M, G, O, h } = S, aus = () => { const r = M.aussteigen(); return r && r.ok; };
    const pruefe_raus = (wo) => { const sp = S.W.spieler, d = Math.hypot(sp.x - h.sx, sp.y - h.sy), dot = (sp.x - h.sx) * (h.sx - h.x) + (sp.y - h.sy) * (h.sy - h.y);
      if (Math.abs(d - SOLL.raus_m) > SOLL.raus_tol || dot <= 0) f4.push(wo + ': Spieler ' + d.toFixed(2) + ' m vom Schild, Seite ' + (dot > 0 ? 'Gehweg' : 'Bus')); };
    // Abstand
    stelle(S, neben(h, 4.1), h); if (M.einsteigen('schwarz').ok) f1.push('4,1 m vom Schild eingestiegen');
    stelle(S, neben(h, 3.9), h); S.auto = true; if (M.einsteigen('schwarz').ok) f1.push('im Auto eingestiegen'); S.auto = false;
    for (const hx of ['L2-H03', 'L3-H03']) { const hh = halt(hx); stelle(S, { x: hh.sx, y: hh.sy }, hh); if (M.einsteigen('schwarz').ok) { f1.push('an ' + hx + ' in den Bus von L1-H03 eingestiegen (andere Linie)'); M.aussteigen(); } }
    const h4 = halt('L1-H04'); stelle(S, { x: h4.sx, y: h4.sy }, h4); if (M.einsteigen('schwarz').ok) f1.push('an L1-H04 eingestiegen, Bus steht an L1-H03');
    // M2 mit Schein: entwertet, kein Pfennig
    stelle(S, neben(h, 3.9), h); O.scheine = 1; let g0 = summe_geld(G), b0 = bar(G), k0 = kasse(G);
    const r1 = M.einsteigen('schein'); if (!r1.ok) f1.push('3,9 m nicht eingestiegen: ' + JSON.stringify(r1));
    else { if (O.scheine !== 0) f2.push('Schein nicht entwertet (' + O.scheine + ')'); if (bar(G) !== b0 || kasse(G).s + kasse(G).w !== k0.s + k0.w) f2.push('mit Schein Geld bewegt');
      { const alt = { x: S.W.spieler.x, y: S.W.spieler.y }; stelle(S, neben(h, 1.0), h); if (M.einsteigen('schwarz').ok) f1.push('zweimal eingestiegen (am Schild, schon im Bus)'); S.M.setze_spieler(S.M.fahrt.bus); }
      const sp = S.W.spieler, q = S.V.koerper(S.a); if (Math.hypot(sp.x - q.x, sp.y - q.y) > SOLL.mit_tol) f1.push('nach dem Einsteigen nicht im Bus (' + Math.hypot(sp.x - q.x, sp.y - q.y).toFixed(2) + ' m)');
      if (!aus()) f4.push('Aussteigen am stehenden Bus abgelehnt'); else pruefe_raus('L1-H03'); }
    // ohne Schein: Kauf beim Fahrer 320 Pf
    stelle(S, neben(h, 1.5), h); setze_bar(G, 5000, 0); b0 = bar(G); k0 = kasse(G);
    const r2 = M.einsteigen('schein'); if (!r2.ok) f2.push('Kauf beim Fahrer abgelehnt: ' + JSON.stringify(r2)); else { const k1 = kasse(G); if (b0 - bar(G) !== SOLL.preis || k1.s + k1.w - k0.s - k0.w !== SOLL.preis) f2.push('beim Fahrer ' + (b0 - bar(G)) + ' Pf statt 320 (Schein schon verbraucht?)'); aus(); }
    // 3,19 DM: nicht eingestiegen, nichts bewegt
    stelle(S, neben(h, 1.5), h); setze_bar(G, 119, 200); b0 = bar(G); k0 = kasse(G);
    const r3 = M.einsteigen('schein'); if (r3.ok) { f2.push('mit 3,19 DM eingestiegen'); aus(); } if (bar(G) !== b0 || kasse(G).w !== k0.w || kasse(G).s !== k0.s) f2.push('3,19 DM: Geld bewegt');
    // schwarz zuerst: 2,00 schwarz + 48,00 sauber → 200 w + 120 s
    setze_bar(G, 4800, 200); k0 = kasse(G);
    const r4 = M.einsteigen('schein'); if (!r4.ok) f2.push('Kauf mit 50 DM abgelehnt'); else { const k1 = kasse(G); if (k1.w - k0.w !== 200 || k1.s - k0.s !== 120) f2.push('nicht schwarz zuerst: w ' + (k1.w - k0.w) + ', s ' + (k1.s - k0.s)); aus(); }
    // schwarz: nichts bewegt
    stelle(S, neben(h, 1.5), h); b0 = bar(G); const r5 = M.einsteigen('schwarz'); if (!r5.ok) f1.push('schwarz abgelehnt'); else { if (bar(G) !== b0) f2.push('schwarz Geld bewegt'); aus(); }
    if (Object.values(G.pruefe()).some(x => x !== 0)) f2.push('Geld-Prüfung ' + JSON.stringify(G.pruefe()));
    // fahrender Bus: warten, bis er abfährt, dann am Schild
    stelle(S, neben(h, 1.5), h); let fuhr = false;
    for (let k = 0; k < 30 * 40; k++) { S.W.schritt(); const a = busse(S.V).find(x => x.nr === S.a.nr || x.bus === S.a.bus); if (a && a.v > 1) { fuhr = true; break; } }
    if (!fuhr) f1.push('Fall leer: Bus fuhr nicht ab'); else { if (M.einsteigen('schwarz').ok) f1.push('in den fahrenden Bus eingestiegen'); }
    // Aussteigen ohne Fahrt
    if (M.aussteigen().ok) f4.push('Aussteigen ohne Fahrt angenommen');
  }
} catch (e) { f1.push('Ausnahme im Kern: ' + e.message); }
  M_.f1 = f1; M_.f2 = f2; M_.f4a = f4;
}

// ================= M3, M4, M5: echte Fahrt L1-H03 → H04 → H05 → H06 (Endhalt), Tag 1 15 Uhr, mit Verkehr =================
{ const f3 = [], f4 = [], f5 = [];
try {
  const S = szene('L1-H03', 86400 + 15 * 3600, 62);
  if (S.leer) { f3.push('Fall leer'); f5.push('Fall leer'); }
  else {
    const { M, h } = S; stelle(S, neben(S.h, 1.5), S.h); S.O.scheine = 1;
    if (!M.einsteigen('schein').ok) f3.push('nicht eingestiegen');
    else {
      const id = S.a.bus; let halte = [], fuhr = 0, max_d = 0, raus_fahrend = 0, ende = null, schritte = 0, war_halt = true;
      for (let k = 0; k < 30 * 400 && !ende; k++) {
        S.W.schritt(); schritte++;
        const a = busse(S.V).find(x => x.bus === id), fe = fahrt_ende(S);
        if (fe.length) { ende = fe[0]; break; }
        if (!M.fahrt) continue;
        if (!a) { f3.push('Bus nicht im Verkehr während der Fahrt'); break; }
        const q = S.V.koerper(a), sp = S.W.spieler; max_d = Math.max(max_d, Math.hypot(sp.x - q.x, sp.y - q.y));
        if (a.v > 1) { fuhr++; if (war_halt) { war_halt = false; if (M.aussteigen().ok) raus_fahrend++; } }
        if (a.v < 0.3) for (const id2 of ['L1-H04', 'L1-H05', 'L1-H06']) { const hh = halt(id2); if (a.seg.split('_')[0] === 'S' + hh.r && Math.abs(a.d - hh.d) <= 3 && !halte.includes(id2)) { halte.push(id2); war_halt = true; } }
        if (a.dienst === false && a.v > 1) f5.push('mitgefahren im Bus außer Dienst');
      }
      M_.fahrt = { halte, fuhr, max_d, ende: ende && ende.daten, schritte };
      if (max_d > SOLL.mit_tol) f3.push('Spieler bis ' + max_d.toFixed(2) + ' m neben dem Bus');
      if (halte.length < 2 || fuhr < 30 * 20) f3.push('Fahrt zu kurz (' + halte.join(',') + ', ' + (fuhr / 30).toFixed(0) + ' s gefahren)');
      if (raus_fahrend) f4.push('aus dem fahrenden Bus ausgestiegen (' + raus_fahrend + ')');
      if (!ende) f5.push('nie hinausgesetzt'); else {
        if (ende.daten.grund !== 'endhalt' || ende.daten.halt !== 'L1-H06') f5.push('Ende ' + JSON.stringify(ende.daten) + ' statt Endhalt L1-H06');
        if (!halte.includes('L1-H04') || !halte.includes('L1-H05')) f5.push('vor dem Endhalt hinausgesetzt (Halte ' + halte.join(',') + ')');
        const h6 = halt('L1-H06'), sp = S.W.spieler, d = Math.hypot(sp.x - h6.sx, sp.y - h6.sy); if (Math.abs(d - SOLL.raus_m) > SOLL.raus_tol) f4.push('am Endhalt ' + d.toFixed(2) + ' m vom Schild');
      }
    }
  }
  // Tag 0, 8 Uhr (Spielstart, F67): L2-H03 (Bahnhof) einsteigen, bis zum nächsten Halt, aussteigen
  const T = szene('L2-H03', 8 * 3600, 63);
  if (T.leer) f3.push('Tag 0: Fall leer');
  else { stelle(T, neben(T.h, 1.0), T.h); setze_bar(T.G, 5000, 0); if (!T.M.einsteigen('schein').ok) f3.push('Tag 0: nicht eingestiegen');
    else { const id = T.a.bus, hn = halt('L2-H04'); let raus = null;
      for (let k = 0; k < 30 * 200; k++) { T.W.schritt(); const a = busse(T.V).find(x => x.bus === id); if (a && a.v < 0.3 && a.seg.split('_')[0] === 'S' + hn.r && Math.abs(a.d - hn.d) <= 3) { raus = 1; break; } if (fahrt_ende(T).length) break; }
      T.W.schritt(); T.W.schritt();   // Ereignisse kommen eine Runde später an
      if (!raus) f3.push('Tag 0: nicht am nächsten Halt angekommen'); else { const fe = fahrt_ende(T); if (!fe.length || fe[0].daten.grund !== 'endhalt' || fe[0].daten.halt !== 'L2-H04' || T.M.fahrt) f3.push('Tag 0: am Endhalt L2-H04 ' + JSON.stringify(fe.map(e => e.daten)) + (T.M.fahrt ? ', noch in der Fahrt' : '')); }
    } }
  // Feierabend: Halt i, Ankunft vor 23 Uhr, nächster Halt (kein Endhalt) laut Plan nach 23 Uhr
  let fall = null;
  for (const L of OD0.linien) { const P = PL[L.id]; for (let i = 1; i < L.halte.length - 1 && !fall; i++) { if (L.halte[i].ende || L.halte[i + 1].ende) continue;
    for (const A of ankuenfte(L.id, i, 86400 + 21 * 3600, 86400 + SOLL.bis)) { if (A.t + HALT < 86400 + SOLL.bis - 120 && A.t + P.an[i + 1] - P.an[i] > 86400 + SOLL.bis + 120) { fall = { L: L.id, i, t: A.t }; break; } } } if (fall) break; }
  if (!fall) f5.push('Feierabend: kein passender Fall im Plan');
  else { const hid = LIN[fall.L].halte[fall.i].id, F = szene(hid, fall.t - 60, 64);
    if (F.leer) f5.push('Feierabend: Fall leer'); else { stelle(F, neben(F.h, 1.0), F.h);
      if (!F.M.einsteigen('schwarz').ok) f5.push('Feierabend: nicht eingestiegen'); else { const id = F.a.bus; let e = null, mit_aus = 0;
        const hn0 = halt(LIN[fall.L].halte[fall.i + 1].id); let an_hn = false;
        // bis zum nächsten Halt fährt der Bus nach 23 Uhr noch (außer Dienst) – danach darf niemand mehr drin sein
        for (let k = 0; k < 30 * 200 && !e; k++) { F.W.schritt(); const a = busse(F.V).find(x => x.bus === id); if (a && a.v < 0.3 && a.seg.split('_')[0] === 'S' + hn0.r && Math.abs(a.d - hn0.d) <= 3) an_hn = true; if (F.M.fahrt && a && an_hn && a.dienst === false && a.v > 1) mit_aus++; const fe = fahrt_ende(F); if (fe.length) e = fe[0]; }
        M_.feierabend = e && e.daten;
        if (!e || e.daten.grund !== 'feierabend' || e.daten.halt !== LIN[fall.L].halte[fall.i + 1].id) f5.push('Feierabend: ' + JSON.stringify(e && e.daten) + ' statt am nächsten Halt ' + LIN[fall.L].halte[fall.i + 1].id);
        if (mit_aus) f5.push('Feierabend: ' + (mit_aus / 30).toFixed(1) + ' s im Bus außer Dienst gefahren');
        const hn = halt(LIN[fall.L].halte[fall.i + 1].id); stelle(F, neben(hn, 1.5), hn); if (F.M.einsteigen('schwarz').ok) f5.push('in den Bus außer Dienst eingestiegen');
      } } }
} catch (e) { f3.push('Ausnahme im Kern: ' + e.message); }
  // Bus steht um 23 Uhr am Halt (Spieler drin): die Uhr wird bei der Ankunft am nächsten Halt auf 22:58:20 gestellt und die Ankunft dorthin gelegt
  // (wie „30 Spielminuten warten“ der Probe) – Abfahrt frühestens 23:00:20, also steht der Bus um 23 Uhr; dann muss man dort raus
  { const Z = szene('L1-H03', 86400 + 14 * 3600, 65, { blase: false }), hn = halt('L1-H04'), B = 86400 + SOLL.bis;
    if (Z.leer) f5.push('steht um 23 Uhr: Fall leer'); else { stelle(Z, neben(Z.h, 1.0), Z.h); if (!Z.M.einsteigen('schwarz').ok) f5.push('steht um 23 Uhr: nicht eingestiegen');
      else { const id = Z.a.bus, bus = Z.O.busse.find(x => x.id === id); let an = null, e = null;
        for (let k = 0; k < 30 * 200 && !e; k++) { Z.W.schritt(); const a = busse(Z.V).find(x => x.bus === id);
          if (an === null && a && a.v < 0.3 && a.seg.split('_')[0] === 'S' + hn.r && Math.abs(a.d - hn.d) <= 3) { an = B - 100; Z.W.uhr.t = an; bus.t_an = an; }
          const fe = fahrt_ende(Z); if (fe.length) e = fe[0]; }
        M_.steht23 = e && Object.assign({ seit: ((e.seit % 86400) / 3600).toFixed(4) }, e.daten);
        if (an === null) f5.push('steht um 23 Uhr: Bus kam nicht an L1-H04');
        else if (!e || e.daten.grund !== 'feierabend' || e.daten.halt !== 'L1-H04' || e.seit < B || e.seit > B + 30) f5.push('steht um 23 Uhr: ' + JSON.stringify(M_.steht23) + ' statt Feierabend an L1-H04 um 23 Uhr'); } }
    // Einsteigen: Bus steht, Uhr 22:58:20, Abfahrt nach 23 Uhr → abgelehnt, nichts bezahlt; um 23:00:01 → abgelehnt
    const Y = szene('L1-H03', 86400 + 14 * 3600, 66, { blase: false });
    if (Y.leer) f5.push('Einsteigen vor 23 Uhr: Fall leer'); else { stelle(Y, neben(Y.h, 1.0), Y.h); setze_bar(Y.G, 5000, 0); const bus = Y.O.busse.find(x => x.id === Y.a.bus), b0 = bar(Y.G);
      Y.W.uhr.t = B - 100; bus.t_an = B - 100; if (Y.M.einsteigen('schein').ok) f5.push('um 22:58 eingestiegen, Abfahrt nach 23 Uhr');
      Y.W.uhr.t = B + 1; bus.t_an = B - 100; if (Y.M.einsteigen('schein').ok) f5.push('um 23:00 eingestiegen');
      if (bar(Y.G) !== b0) f5.push('Einsteigen um 23 Uhr: Geld bewegt'); } }
  M_.f3 = f3; M_.f4b = f4; M_.f5 = f5;
}

// ================= M6, M7, M8: Vorspulen und Kontrolle (Langlauf ohne Blase, Vorspulen von Endhalt zu Endhalt) =================
{ const f6 = [], f7 = [], f8 = [];
try {
  // Ablehnungen an einem stehenden Bus (L1-H03, Tag 1, 10 Uhr)
  const S = szene('L1-H03', 86400 + 10 * 3600, 71);
  if (S.leer) f6.push('Fall leer');
  else { const { M } = S; stelle(S, neben(S.h, 1.0), S.h); S.O.scheine = 1; M.einsteigen('schein');
    const zs = (M.ziele() || []).join(','), soll = ziele_soll('L1', 2).join(','); if (zs !== soll) f6.push('Ziele ' + zs + ' statt ' + soll);
    const t0 = S.W.uhr.t;
    for (const z of ['L1-H02', 'L1-H03', 'L1-H07', 'L2-H03', 'L1-H01']) { const r = M.vorspulen(z); if (r && r.ok) { f6.push('Vorspulen nach ' + z + ' angenommen'); break; } }
    S.stufe = 1; if (M.vorspulen('L1-H05').ok) f6.push('mit Fahndung vorgespult'); S.stufe = 0;
    if (S.W.uhr.t !== t0) f6.push('Ablehnung hat die Uhr verstellt');
    const vorher_autos = S.V.autos.filter(a => a.typ !== 'bus').length; if (!vorher_autos) f6.push('Fall leer: kein Verkehr vor dem Vorspulen');
    const soll_t = soll_ziel('L1', S.k, 2, 4, S.t_an), r = M.vorspulen('L1-H05');
    if (!r.ok) f6.push('Vorspulen nach L1-H05 abgelehnt: ' + JSON.stringify(r));
    else { const h5 = halt('L1-H05'), sp = S.W.spieler; M_.vor1 = { soll: soll_t, ist: S.W.uhr.t, andere: S.V.autos.filter(a => a.typ !== 'bus').length };
      // der Verkehr ist geräumt wie bei einem Sprung (die Umgebung füllt sich danach außer Sicht neu)
      if (S.V.autos.some(a => a.bus !== S.a.bus)) f6.push('nach dem Vorspulen ' + S.V.autos.filter(a => a.bus !== S.a.bus).length + ' alte Autos im Verkehr');
      if (!M_.vor1.vorher) M_.vor1.vorher = null;
      if (Math.abs(S.W.uhr.t - soll_t) > 2) f6.push('Uhr ' + S.W.uhr.t + ' statt ' + soll_t + ' (Δ ' + (S.W.uhr.t - soll_t) + ' s)');
      if (Math.abs(Math.hypot(sp.x - h5.sx, sp.y - h5.sy) - SOLL.raus_m) > SOLL.raus_tol) f6.push('nach dem Vorspulen nicht neben dem Schild L1-H05');
      if (M.fahrt) f6.push('nach dem Vorspulen noch in der Fahrt');
      S.W.schritt(); S.W.schritt(); const a = steht_an(S, h5); if (!a) f6.push('Bus steht nach dem Vorspulen nicht an L1-H05');
      const z = S.O.pruefe(); if (z.halt_rest) f6.push('Reste in belegt: ' + z.halt_rest); }
  }
  // fahrend vorspulen: Ziel = Ankunft laut Plan + Verspätung (Plan selbst gerechnet: Bus kam pünktlich, Verspätung aus der eigenen Ankunft)
  const D = szene('L3-H03', 86400 + 11 * 3600, 72, { blase: false, regeln: { p_kontrolle: 1 } });
  if (D.leer) f6.push('fahrend: Fall leer');
  else { stelle(D, neben(D.h, 1.0), D.h); setze_bar(D.G, 100000, 0); D.M.einsteigen('schwarz'); const id = D.a.bus; let los = false;
    for (let k = 0; k < 30 * 40; k++) { D.W.schritt(); const a = busse(D.V).find(x => x.bus === id); if (a && a.v > 3) { los = true; break; } }
    // noch 15 echte s fahren: der Bus fährt schneller als der Plan (0,7 × Straßentempo) und liegt dann vor ihm – Vorspulen darf trotzdem nicht vor dem Plan ankommen
    if (los) for (let k = 0; k < 30 * 15; k++) D.W.schritt();
    if (los && (!D.M.fahrt || D.M.fahrt.bus.halt !== null || D.M.fahrt.abschnitt !== 2)) { f6.push('fahrend: Fall leer (nicht mehr im Abschnitt L3-H03 → H04)'); los = false; }
    if (!los) f6.push('fahrend: Bus fuhr nicht los');
    else { const zs = D.M.ziele().join(','), zsoll = ziele_soll('L3', 2).join(','); if (zs !== zsoll) f6.push('fahrend: Ziele ' + zs + ' statt ' + zsoll);
      D.W.schritt(); D.W.schritt(); const k_vor = D.ev.filter(e => e.art === 'kontrolle').length;
      const t = D.W.uhr.t, P = PL.L3, dep = Math.max(D.t_an + HALT, abfahrt_plan('L3', D.k, 2, D.t_an + HALT)), r = D.M.vorspulen('L3-H05');
      D.W.schritt(); D.W.schritt(); const k_nach = D.ev.filter(e => e.art === 'kontrolle').length;
      // Chance 1: beim Abfahren an L3-H03 eine Kontrolle; beim Vorspulen nur noch der übersprungene Abschnitt H04 → H05 (der laufende ist schon gewürfelt)
      if (k_vor !== 1 || k_nach - k_vor !== 1) f7.push('fahrend: Kontrollen ' + k_vor + ' beim Abfahren, ' + (k_nach - k_vor) + ' beim Vorspulen (Soll 1 und 1)');
      const plan_an = abfahrt_plan('L3', D.k, 2, D.t_an + HALT) + P.an[4] - P.ab[2]; if (r.ok && D.W.uhr.t < plan_an - 2) f6.push('fahrend: vor dem Fahrplan angekommen (' + (D.W.uhr.t - plan_an) + ' s)');
      // fährt er später ab als geplant, kommt er um dieselbe Zeit später an; unterwegs (wenige Sekunden) rechnet der Kern die Lage gegen den Plan – Toleranz 3 echte s
      const soll_t = dep + P.an[4] - P.ab[2]; M_.vor2 = { soll: soll_t, ist: D.W.uhr.t };
      if (!r.ok) f6.push('fahrend: abgelehnt ' + JSON.stringify(r)); else if (Math.abs(D.W.uhr.t - soll_t) > 90 || D.W.uhr.t <= t) f6.push('fahrend: Uhr ' + D.W.uhr.t + ' statt ' + soll_t); } }
  // früher Bus: Uhr während der Fahrt 300 Spielsekunden zurückgestellt (der Bus liegt dann vor dem Plan) – Vorspulen kommt nie vor dem Fahrplan an
  { const D2 = szene('L3-H03', 86400 + 11 * 3600, 79, { blase: false });
    if (D2.leer) f6.push('früher Bus: Fall leer');
    else { stelle(D2, neben(D2.h, 1.0), D2.h); D2.M.einsteigen('schwarz'); const id = D2.a.bus; let los = false;
      for (let k = 0; k < 30 * 40; k++) { D2.W.schritt(); const a = busse(D2.V).find(x => x.bus === id); if (a && a.v > 3) { los = true; break; } }
      if (!los) f6.push('früher Bus: fuhr nicht los');
      else { const P = PL.L3, plan_an = abfahrt_plan('L3', D2.k, 2, D2.t_an + HALT) + P.an[4] - P.ab[2]; D2.W.uhr.t -= 300; const r = D2.M.vorspulen('L3-H05');
        if (!r.ok || D2.W.uhr.t < plan_an - 2) f6.push('früher Bus: angekommen ' + (D2.W.uhr.t - plan_an) + ' s vor dem Fahrplan ' + JSON.stringify(r)); } } }
  // Betriebsschluss genau: Ankunft (Plan + Verspätung) an L1-H04 0,5 Spielsekunden vor 23 Uhr → abgelehnt, nichts verändert; 2 Spielsekunden davor → angenommen
  for (const [vor, soll_ok] of [[0.5, false], [2, true]]) {
    const X = szene('L1-H03', 86400 + 14 * 3600, 78, { blase: false }), B = 86400 + SOLL.bis, P = PL.L1;
    if (X.leer) { f6.push('Betriebsschluss genau: Fall leer'); continue; }
    stelle(X, neben(X.h, 1.0), X.h); X.M.einsteigen('schwarz'); const bus = X.O.busse.find(x => x.id === X.a.bus), T = B - vor - HALT - (P.an[3] - P.ab[2]);
    X.W.uhr.t = T; bus.t_an = T; const r = X.M.vorspulen('L1-H04');
    if (!!r.ok !== soll_ok) f6.push('Betriebsschluss ' + vor + ' Spielsekunden vor 23 Uhr: ' + JSON.stringify(r));
    if (!soll_ok && (X.W.uhr.t !== T || !X.M.fahrt)) f6.push('Betriebsschluss: Ablehnung hat Uhr oder Fahrt verändert');
    if (soll_ok && r.ok && (X.W.uhr.t >= B || r.halt !== 'L1-H04')) f6.push('Betriebsschluss: angekommen ' + (X.W.uhr.t - B) + ' s nach 23 Uhr an ' + r.halt); }
  // Langlauf: Endhalt ↔ Endhalt mit Vorspulen, abwechselnd mit Schein und schwarz (Geld genug), dazu Ablehnung nach 23 Uhr
  let n_ab = 0, n_k = 0, fahrten = 0, schwarz_kosten = 0, schwarz_fahrten = 0, schwarz_ab = 0, betriebsschluss = 0, falsch_bs = 0, uhr_rueck = 0, mehrfach = 0, verloren = 0;
  const L = LIN.L1, P = PL.L1, ZIEL = KURZ ? 600 : SOLL.n_min + 200;
  let R = szene('L1-H02', 86400 + 6 * 3600, 73, { blase: false }), i = 1;
  if (R.leer) f7.push('Langlauf: Fall leer');
  for (let runde = 0; !R.leer && n_ab < ZIEL && runde < 3000; runde++) {
    const { M, G, O, W } = R, h = L.halte[i], art = ['entwertet', 'schwarz', 'gekauft'][runde % 3], schwarz = art === 'schwarz';
    stelle(R, neben(h, 1.0), h);
    if (bar(G) < 20000) { G.schoepfe('sp:bar', 100000, 's', 'entwickler'); G.schoepfe('sp:bar', 4000, 'w', 'entwickler'); }
    O.scheine = art === 'entwertet' ? 1 : 0;
    if (schwarz && G.stand('sp:bar').w < 3000) G.schoepfe('sp:bar', 3000 - G.stand('sp:bar').w, 'w', 'entwickler');
    const a = steht_an(R, Object.assign({}, h)); if (!a) { f7.push('Langlauf: kein Bus an ' + h.id + ' (Runde ' + runde + ')'); break; }
    const k = +String(a.bus).split('#')[1] - 1, t_an = R.t_an;
    if (!M.einsteigen(schwarz ? 'schwarz' : 'schein').ok) { f7.push('Langlauf: nicht eingestiegen an ' + h.id); break; }
    const zl = M.ziele(), j = L.halte.findIndex(x => x.id === zl[zl.length - 1]), soll_t = soll_ziel('L1', k, i, j, t_an), bis = Math.floor(W.uhr.t / 86400) * 86400 + SOLL.bis;
    const k0 = kasse(G), w0 = G.stand('sp:bar').w, ev0 = R.ev.length, t0 = W.uhr.t, r = M.vorspulen(L.halte[j].id);
    if (!r.ok) {
      if (r.grund === 'betriebsschluss' || /schluss/.test(r.grund || '')) { betriebsschluss++; if (soll_t < bis - 1) falsch_bs++; }
      else { f6.push('Langlauf: abgelehnt ' + JSON.stringify(r)); break; }
      M.aussteigen();
      // nächster Morgen: neuer Bus an Halt 2 (L1-H02)
      const t_next = (Math.floor(W.uhr.t / 86400) + 1) * 86400 + 6 * 3600, A = ankuenfte('L1', 1, t_next, t_next + 86400)[0];
      // erst weit weg, bis ÖPNV I alle Busse in den Betriebsschluss genommen hat (fern, Verspätung verfällt) – dann erst die Uhr auf den Morgen
      W.spieler.x += 5000; for (let s = 0; s < 6; s++) W.schritt(); if (W.uhr.sekundeImTag < SOLL.bis) W.uhr.t = Math.floor(W.uhr.t / 86400) * 86400 + SOLL.bis + 60; for (let s = 0; s < 6; s++) W.schritt();
      W.uhr.t = A.t - 1500; R.sprung(); i = 1; const h2 = L.halte[1]; stelle(R, { x: h2.sx, y: h2.sy }, h2); let ok = false;
      for (let s = 0; s < 30 * 150; s++) { W.schritt(); if (steht_an(R, h2)) { ok = true; R.t_an = W.uhr.t; break; } }
      if (!ok) { f7.push('Langlauf: morgens kein Bus'); break; } continue;
    }
    if (soll_t >= bis) f6.push('Langlauf: nach Betriebsschluss vorgespult (Ankunft laut Plan ' + ((soll_t % 86400) / 3600).toFixed(2) + ' Uhr)');
    W.schritt(); W.schritt();
    if (W.uhr.t < t0) uhr_rueck++;
    const ks = R.ev.slice(ev0).filter(e => e.art === 'kontrolle'), fe = R.ev.slice(ev0).filter(e => e.art === 'fahrt_ende');
    const ende_halt = fe.length ? fe[0].daten.halt : null, jj = L.halte.findIndex(x => x.id === ende_halt);
    const ab_n = ((jj - i) % L.halte.length + L.halte.length) % L.halte.length;
    n_ab += ab_n; n_k += ks.length; fahrten++;
    if (jj === j && Math.abs(W.uhr.t - 2 - soll_t) > 2) f6.push('Langlauf: Uhr Δ ' + (W.uhr.t - 2 - soll_t) + ' s an ' + L.halte[j].id);
    if (jj !== j && !ks.some(e => e.daten.ergebnis === 'personalien')) f7.push('Langlauf: Fahrt endete an ' + ende_halt + ' statt ' + L.halte[j].id + ' ohne Personalien');
    const k1 = kasse(G), dk = k1.s + k1.w - k0.s - k0.w;
    if (!schwarz && dk !== 0) f7.push('mit Schein (' + art + ') ' + dk + ' Pf bei Kontrolle');
    if (schwarz && ks.length && k1.w - k0.w !== Math.min(SOLL.ebe, w0)) f7.push('Strafe nicht schwarz zuerst: w ' + (k1.w - k0.w) + ' bei ' + w0 + ' Pf Schwarzgeld');
    if (schwarz) { schwarz_fahrten++; schwarz_ab += ab_n; schwarz_kosten += dk; if (dk !== (ks.length ? SOLL.ebe : 0)) f7.push('schwarz: ' + dk + ' Pf bei ' + ks.length + ' Kontrollen'); if (ks.length > 1) mehrfach++; }
    if (fe.some(e => e.daten.grund === 'verloren')) verloren++;
    i = jj >= 0 ? jj : j; R.t_an = W.uhr.t - 2;
    if (Object.values(G.pruefe()).some(x => x !== 0)) { f7.push('Geld-Prüfung'); break; }
  }
  const rate = n_k / Math.max(1, n_ab); M_.lang = { fahrten, n_ab, n_k, rate: +rate.toFixed(4), betriebsschluss, schwarz_fahrten, mehrfach };
  if (n_ab < ZIEL - 200) f7.push('Langlauf zu kurz: ' + n_ab + ' Abschnitte');
  if (rate < SOLL.p_band[0] || rate > SOLL.p_band[1]) f7.push('Kontrollen je Abschnitt ' + (rate * 100).toFixed(2) + ' % (Soll 2,5–5,5 %)');
  if (!betriebsschluss) f6.push('Langlauf: nie an den Betriebsschluss gekommen (Fall leer)'); if (falsch_bs) f6.push(falsch_bs + '× wegen Betriebsschluss abgelehnt, obwohl die Ankunft davor lag');
  if (uhr_rueck) f6.push('Uhr lief ' + uhr_rueck + '× rückwärts'); if (verloren) f7.push(verloren + ' Fahrten verloren');
  if (!mehrfach && !KURZ) f7.push('Fall leer: nie zwei Kontrollen in einer Fahrt');
  // M8: Erwartung bei 3 Abschnitten aus der gemessenen Rate
  const erw = SOLL.ebe * (1 - Math.pow(1 - rate, 3)); M_.erwartung = Math.round(erw);
  if (!(erw > SOLL.preis)) f8.push('Schwarzfahren über 3 Abschnitte kostet im Mittel ' + (erw / 100).toFixed(2) + ' DM ≤ 3,20 DM');
  if (schwarz_fahrten && schwarz_kosten / schwarz_ab * 3 <= SOLL.preis * 0.5) f8.push('gemessen je 3 Abschnitte nur ' + (schwarz_kosten / schwarz_ab * 3 / 100).toFixed(2) + ' DM');
  // Kontrolle in echter Fahrt: mit Chance 1 (Regel-Übergabe) – schwarz zahlt 60 DM einmal; ohne Geld: Personalien, am nächsten Halt raus
  const E = szene('L1-H03', 86400 + 16 * 3600, 74, { regeln: { p_kontrolle: 1 } });
  if (E.leer) f7.push('echt: Fall leer');
  else { stelle(E, neben(E.h, 1.0), E.h); setze_bar(E.G, 100000, 0); E.M.einsteigen('schwarz'); const id = E.a.bus, b0 = bar(E.G); let ks = 0, e = null;
    for (let k = 0; k < 30 * 300 && !e; k++) { E.W.schritt(); ks = E.ev.filter(x => x.art === 'kontrolle').length; const fe = fahrt_ende(E); if (fe.length) e = fe[0]; }
    if (ks < 2) f7.push('echt: ' + ks + ' Kontrollen bei Chance 1 (soll je Abfahrt eine)'); if (b0 - bar(E.G) !== SOLL.ebe) f7.push('echt: ' + (b0 - bar(E.G)) + ' Pf statt einmal 60 DM (1 000 DM Bargeld)'); }
  const F = szene('L1-H03', 86400 + 16 * 3600, 75, { regeln: { p_kontrolle: 1 } });
  if (F.leer) f7.push('ohne Geld: Fall leer');
  else { stelle(F, neben(F.h, 1.0), F.h); setze_bar(F.G, 5000, 0); F.M.einsteigen('schwarz'); setze_bar(F.G, 5999, 0); const g0 = summe_geld(F.G); let e = null;
    for (let k = 0; k < 30 * 300 && !e; k++) { F.W.schritt(); const fe = fahrt_ende(F); if (fe.length) e = fe[0]; }
    if (!e || e.daten.halt !== 'L1-H04' || e.daten.grund !== 'personalien') f7.push('ohne Geld: ' + JSON.stringify(e && e.daten) + ' statt Personalien, raus an L1-H04');
    if (F.M.offen_pf !== SOLL.ebe) f7.push('ohne Geld: offen ' + F.M.offen_pf + ' statt 6000'); if (bar(F.G) !== 5999 || summe_geld(F.G) !== g0) f7.push('ohne Geld: Geld bewegt'); }
  // nach Personalien (echte Abfahrt) nur noch bis zum nächsten Halt; eine frühere Forderung bleibt und wird addiert
  const Hp = szene('L1-H03', 86400 + 17 * 3600, 77, { regeln: { p_kontrolle: 1 } });
  if (Hp.leer) f7.push('Personalien dann vorspulen: Fall leer');
  else { stelle(Hp, neben(Hp.h, 1.0), Hp.h); setze_bar(Hp.G, 0, 0); Hp.M.offen_pf = 6000; Hp.M.einsteigen('schwarz'); const id = Hp.a.bus; let los = false;
    for (let k = 0; k < 30 * 40; k++) { Hp.W.schritt(); const a = busse(Hp.V).find(x => x.bus === id); if (a && a.v > 3) { los = true; break; } }
    const zs = Hp.M.ziele().join(','), r1 = Hp.M.vorspulen('L1-H06'), r2 = Hp.M.vorspulen('L1-H04');
    if (!los || zs !== 'L1-H04' || r1.ok || !r2.ok || r2.halt !== 'L1-H04') f7.push('nach Personalien: Ziele ' + zs + ', Endhalt ' + JSON.stringify(r1) + ', nächster ' + JSON.stringify(r2));
    if (Hp.M.offen_pf !== 2 * SOLL.ebe) f7.push('Forderung nicht addiert: ' + Hp.M.offen_pf); }
  // Vorspulen ohne Geld: Personalien beim ersten Abschnitt → endet am nächsten Halt, Uhr dort
  const Gv = szene('L1-H02', 86400 + 9 * 3600, 76, { blase: false, regeln: { p_kontrolle: 1 } });
  if (Gv.leer) f7.push('vorspulen ohne Geld: Fall leer');
  else { stelle(Gv, neben(Gv.h, 1.0), Gv.h); setze_bar(Gv.G, 0, 0); Gv.M.einsteigen('schwarz'); const soll_t = soll_ziel('L1', Gv.k, 1, 2, Gv.t_an), r = Gv.M.vorspulen('L1-H06');
    const h3 = halt('L1-H03'), sp = Gv.W.spieler;
    if (!r.ok || Math.abs(Gv.W.uhr.t - soll_t) > 2 || Math.abs(Math.hypot(sp.x - h3.sx, sp.y - h3.sy) - SOLL.raus_m) > SOLL.raus_tol) f7.push('vorspulen ohne Geld: nicht an L1-H03 zur Planzeit (Δ ' + (Gv.W.uhr.t - soll_t) + ' s, ' + JSON.stringify(r) + ')');
    if (Gv.M.offen_pf !== SOLL.ebe) f7.push('vorspulen ohne Geld: offen ' + Gv.M.offen_pf); }
} catch (e) { f6.push('Ausnahme im Kern: ' + e.message); }
  M_.f6 = f6; M_.f7 = f7; M_.f8 = f8;
}

// ================= M9 Bus weg =================
{
  const f = []; try { const S = szene('L1-H03', 86400 + 13 * 3600, 81);
  if (S.leer) f.push('Fall leer');
  else { stelle(S, neben(S.h, 1.0), S.h); S.M.einsteigen('schwarz'); for (let k = 0; k < 30 * 15; k++) S.W.schritt();
    if (!S.M.fahrt) f.push('Fahrt schon vor dem Sprung zu Ende'); S.sprung(); S.W.schritt(); S.W.schritt(); S.W.schritt();
    const fe = fahrt_ende(S); if (S.M.fahrt) f.push('Fahrt ohne Bus geht weiter'); if (!fe.length || fe[fe.length - 1].daten.grund !== 'verloren') f.push('Ende ' + JSON.stringify(fe.map(e => e.daten)) + ' statt verloren');
    const z = S.M.pruefe ? S.M.pruefe() : {}; if (Object.values(z).some(v => v !== 0)) f.push('pruefe ' + JSON.stringify(z)); }
  } catch (e) { f.push('Ausnahme im Kern: ' + e.message); }
  pruef(PRUEF[8], !f.length, f.length ? f : ['Sprung räumt den Bus → Fahrt endet „verloren“, keine Fahrt ohne Bus; Langlauf ohne verlorene Fahrt']);
}

// ================= M10 Gleichlauf, unberührt =================
{
  const f = [];
  // mit drei Fahrten (Vorspulen bis zum Endhalt, Kontrolle mit Chance 1/2 über die Regel-Übergabe: viele Würfe aus dem eigenen Strang) und einer echten Strecke danach
  const lauf = (ohne) => { const S = szene('L1-H03', 86400 + 12 * 3600, 91, { ohne, regeln: { p_kontrolle: 0.5 } }); if (S.leer) return null;
    if (!ohne) { stelle(S, neben(S.h, 1.0), S.h); S.G.schoepfe('sp:bar', 100000, 's', 'entwickler');
      for (let r = 0; r < 3; r++) { if (!S.M.einsteigen('schwarz').ok) return null; S.M.vorspulen(S.M.ziele().slice(-1)[0]); S.W.schritt(); S.W.schritt(); }
      S.M.einsteigen('schwarz'); }
    for (let k = 0; k < 30 * 60; k++) S.W.schritt(); return { summe: S.W.pruefsumme(), o: hashZ(S.O.zustand()), w: S.M.z.abschnitte }; };
  const a = lauf(false), b = lauf(false); if (!a || !b || a.w < 8) f.push('Fall leer (' + JSON.stringify(a) + ')'); else if (a.summe !== b.summe) f.push('Prüfsumme ' + a.summe + ' ≠ ' + b.summe);
  // ÖPNV I unberührt, solange niemand mitfährt
  const c = (() => { const S = szene('L1-H03', 86400 + 12 * 3600, 92, { ohne: true }); for (let k = 0; k < 30 * 60; k++) S.W.schritt(); return hashZ(S.O.zustand()); })();
  const d = (() => { const S = szene('L1-H03', 86400 + 12 * 3600, 92); for (let k = 0; k < 30 * 60; k++) S.W.schritt(); return hashZ(S.O.zustand()); })();
  if (c !== d) f.push('ÖPNV I mit Mitfahren (ohne Fahrt) anders: ' + c + ' ≠ ' + d);
  // AUSBAU-B Anfang: verkehr.js darf Spur B ändern („verkehr.js ja“, 27.11.); ihr geprüfter Stand steht als Prüfsumme in test/k3-stand-b.json (Wahl W4)
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  // AUSBAU-B Ende
  const sha = x => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, x))).digest('hex');
  // oepnv.js: seit Lauf 17 (b0d6ad6, Platz und Sicht der Zielspur beim Spurwechsel; vorher Lauf 15, 091c419, Puffer am Endhalt beim Einsetzen und nach dem Abräumen; vorher Lauf 14, 2ec33e4, Befund G-3; Lauf 13, 6e985d7) gegen diesen Stand
  for (const x of ['src/k3/oepnv.js', 'src/k3/verkehr.js', 'src/k3/geld.js', 'src/k3/fahren.js', 'src/k3/fuss.js', 'src/k3/fundament.js', 'tools/welt_motor.html']) {
    let alt = ''; try { alt = STAND_B[x] ? STAND_B[x].sha1 : cp.execSync('git -C ' + ROOT + ' show ' + (x === 'src/k3/oepnv.js' ? 'b0d6ad6' : 'a993412') + ':' + x + ' | sha1sum', { encoding: 'utf8' }).split(' ')[0]; } catch (e) { alt = '?'; }
    if (alt !== sha(x)) f.push(x + ' geändert');
  }
  pruef(PRUEF[9], !f.length, f.length ? f : ['Prüfsumme zweimal ' + (a && a.summe) + ' (mit Fahrt); ÖPNV I ohne Fahrt gleich; oepnv.js, verkehr.js, geld.js, fahren.js, fuss.js, fundament.js, welt_motor.html unverändert (a993412)']);
}

pruef(PRUEF[0], !M_.f1.length, M_.f1.length ? M_.f1 : ['3,9 m ja / 4,1 m nein, im Auto nein, anderer Halt nein, zweimal nein, fahrender Bus nein (Szene ' + JSON.stringify(M_.s1) + ')']);
pruef(PRUEF[1], !M_.f2.length, M_.f2.length ? M_.f2 : ['Schein entwertet ohne Geld; beim Fahrer 320 Pf; 3,19 DM nein; schwarz zuerst 200 + 120; schwarz nichts; Geld-Prüfung 0']);
pruef(PRUEF[2], !M_.f3.length, M_.f3.length ? M_.f3 : ['Fahrt ' + JSON.stringify(M_.fahrt) + '; Tag 0 Bahnhof ok']);
const f4 = M_.f4a.concat(M_.f4b); pruef(PRUEF[3], !f4.length, f4.length ? f4 : ['nur stehend; 1,5 m neben dem Schild auf der Gehwegseite; ohne Fahrt nein']);
pruef(PRUEF[4], !M_.f5.length, M_.f5.length ? M_.f5 : ['Endhalt L1-H06 (nicht vorher); Feierabend ' + JSON.stringify(M_.feierabend) + '; steht um 23 Uhr ' + JSON.stringify(M_.steht23) + '; Einsteigen 22:58 mit Abfahrt danach und 23:00 nein; nie im Bus außer Dienst']);
pruef(PRUEF[5], !M_.f6.length, M_.f6.length ? M_.f6 : ['Ziele bis Endhalt; rückwärts/hinter Endhalt/andere Linie/Fahndung nein; Uhr = eigener Plan (stehend ±2 Spielsekunden, fahrend ±3 echte s) ' + JSON.stringify([M_.vor1, M_.vor2]) + '; Betriebsschluss ' + (M_.lang || {}).betriebsschluss + '×, nie zu Unrecht']);
pruef(PRUEF[6], !M_.f7.length, M_.f7.length ? M_.f7 : ['Langlauf ' + JSON.stringify(M_.lang) + '; mit Schein nie Geld; schwarz einmal 60 DM; ohne Geld Personalien, raus am nächsten Halt (echt und beim Vorspulen)']);
pruef(PRUEF[7], !M_.f8.length, M_.f8.length ? M_.f8 : ['Erwartung über 3 Abschnitte ' + (M_.erwartung / 100).toFixed(2) + ' DM > 3,20 DM']);

let n = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) n++; log((ok ? '  ✔ ' : '  ✗ ') + p + ' – ' + (beleg[p] || []).join(' | ')); }
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
console.log('ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen');
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-mitfahren-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-mitfahren-mutationen.cjs')), src = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mitfahren-'));
  let rot = 0, fehlt = []; const zeilen = [];
  const gruen0 = new Set(PRUEF.filter(p => erg.get(p)).map(p => p.split(' ')[0]));
  const eine = ([name, alt, neu]) => new Promise(res => {
    if (src.split(alt).length !== 2) { res([name, null, 'Stelle nicht genau einmal']); return; }
    const d = fs.mkdtempSync(path.join(tmp, 'm')), k = path.join(d, 'mitfahren.js'); fs.writeFileSync(k, src.replace(alt, neu));
    cp.execFile('node', [__filename, '--kern', k, '--mutation', '--kurz'], { encoding: 'utf8', timeout: 900000 }, (e, out) => res([name, /ROT: (.*)/.exec(out || ''), e && !out ? 'lädt nicht' : '']));
  });
  (async () => {
    const liste = MU.slice(), erg2 = [];
    const arbeiter = async () => { while (liste.length) erg2.push(await eine(liste.shift())); };
    await Promise.all([arbeiter(), arbeiter()]);
    for (const [name, m, warum] of erg2) {
      const r = m ? m[1].trim().split(',').filter(x => gruen0.has(x)).join(',') : '';
      if (m && r) rot++; else fehlt.push(name + (m ? ' (grün)' : ' (' + (warum || 'lädt nicht') + ' – zählt nicht, F68)'));
      zeilen.push(name + ': ' + (m ? (r || 'grün') : (warum || 'lädt nicht'))); log('  Gegenprobe ' + name + ': ' + (m ? (r || 'GRÜN') : (warum || 'lädt nicht')));
    }
    const txt = 'ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (fehlt.length ? ' – nicht erkannt: ' + fehlt.join(', ') : '');
    console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/mitfahren-test.txt'), txt + '\n' + zeilen.join('\n') + '\n');
    process.exit(n === PRUEF.length && rot === MU.length ? 0 : 1);
  })();
} else process.exit(n === PRUEF.length ? 0 : 1);
