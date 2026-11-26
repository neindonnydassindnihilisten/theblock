// THE BLOCK – Prüfung ÖPNV I (Gamedesign-Lauf 9, 26.11.2026, Auftrag 2026-11-26-0929-gamedesign; Bauzettel docs/plan/bauzettel-oepnv-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/oepnv-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65):
// test/k3-oepnv-mutationen.cjs, je Zeile eine verfälschte Kopie von src/k3/oepnv.js, auf der dieser Test rot werden muss (nur zählt, wenn der Kern lädt – F68).
// Läuft auf denselben Daten wie die Probe-Spieldatei (F58): art/karte3/spurnetz.json, oepnv-daten.json, geld-orte.json, daten/belegung-sa.json, art/karte3/lage.json.
// Gemessen wird am Verkehr und an der Welt (Lage, Tempo, Sicht, Spur), nicht an Zählern des Kerns (F56); Sollwerte stehen in der Tabelle SOLL (F66).
// Aufruf: node test/k3-oepnv.cjs [--kurz] [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const G3 = require(path.join(ROOT, 'src/k3/geld.js'));
const V3 = require(path.join(ROOT, 'src/k3/verkehr.js')); const { Verkehr, Blase, lage } = V3;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const N = lies('art/karte3/spurnetz.json'), GO = lies('art/karte3/geld-orte.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const OD0 = lies('art/karte3/oepnv-daten.json');
const A_ = process.argv, KURZ = A_.includes('--kurz'), MUT = A_.includes('--mutation'), OHNE = A_.includes('--ohne-gegenproben') || MUT;
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/oepnv.js');
const PRUEF = ['O1 Daten (Halte, Wege)', 'O2 Fahrplan im Takt', 'O3 fern auf dem Weg', 'O4 nie im Blick erscheinen', 'O5 hält an jedem Halt', 'O6 Verspätung', 'O7 aufräumen', 'O8 Fahrschein', 'O9 Verkehr', 'O10 Gleichlauf, unberührt'];
const log = MUT ? () => {} : console.log;
const erg = new Map(); const beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); if (!ok || !MUT) { beleg[name] = (beleg[name] || []).concat(b); } }
log('=== Prüfung ÖPNV I (test/k3-oepnv.cjs) ===');
if (!fs.existsSync(KERN)) {
  for (const p of PRUEF) console.log('  ✗ ' + p + ' – Kern fehlt (' + path.relative(ROOT, KERN) + ')');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'); process.exit(1);
}
const OM = require(KERN);

// ---------- Sollwerte (Bauzettel Abschnitt 4; eigene Tabelle des Tests, nicht aus dem Kern – F66) ----------
const SOLL = { takt: 3600, halt_echt: 8, wende_echt: 20, faktor: 0.8, spielsek: 30, von: 5 * 3600, bis: 23 * 3600, versatz: { L1: 0, L2: 1200, L3: 2400 },
  erz: [110, 230], weg_m: 260, bus_l: 12, preis: 320, automat_m: 3, kl: ['haupt', 'sammel'], abstand_min: 250, umweg_max: 2.5 };
const HALT = SOLL.halt_echt * SOLL.spielsek, WENDE = SOLL.wende_echt * SOLL.spielsek;
// Sicht des Tests (wie k3sicht im Motor, Kamera hinter der Figur): alles bis 60 m, nach vorn ±60° bis 240 m
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
const kopie = () => JSON.parse(JSON.stringify(OD0));             // jede Welt eigene Daten (F71)

// ---------- eigener Fahrplan aus den Daten (Stücke, Fahrzeiten) ----------
const V0 = new Verkehr(N, {});
function stuecke(h, n, w) {                                       // Stücke des Wegs von Halt h zu Halt n: [seg, von, bis]
  const S = []; let seg = 'S' + h.r + '_' + h.spur, von = h.d;
  for (const bid of w) { const b = N.boegen[bid]; S.push([seg, von, V0.seg.get(seg).L.l]); S.push(['B' + bid, 0, V0.seg.get('B' + bid).L.l]); seg = 'S' + b.nach[0] + '_' + b.nach[1]; von = 0; }
  S.push([seg, von, Math.min(n.d, V0.seg.get(seg).L.l)]);
  return S;
}
function plan(L) {
  const m = L.halte.length, e = L.hin - 1, fahr = [], st = [];
  for (let i = 0; i < m; i++) { const S = stuecke(L.halte[i], L.halte[(i + 1) % m], L.wege[i]); st.push(S); fahr.push(S.reduce((s, q) => s + (q[2] - q[1]) / (SOLL.faktor * V0.seg.get(q[0]).v0), 0) * SOLL.spielsek); }
  const roh = fahr.reduce((a, b) => a + b, 0) + (m - 2) * HALT + 2 * WENDE, n = Math.ceil(roh / SOLL.takt), U = n * SOLL.takt, extra = (U - roh) / 2;
  const an = new Array(m).fill(0), ab = new Array(m).fill(0); ab[0] = 0;
  for (let i = 1; i < m; i++) { an[i] = ab[i - 1] + fahr[i - 1]; ab[i] = an[i] + (i === e ? WENDE + extra : HALT); }
  an[0] = ab[m - 1] + fahr[m - 1];
  return { m, e, fahr, st, roh, n, U, an, ab, an0: an[0] };
}
const hashZ = arr => { let h = 0x811C9DC5; for (const v of arr) h = Math.imul(h ^ (Math.round(v * 1000) | 0), 0x01000193) >>> 0; return h; };
function welt(saat, start, o = {}) {
  const W = new K3.Welt({ saat, uhr: { start } }), G = new G3.Geld({ orte: GO }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
  const V = new Verkehr(N, { sichtbar: p => sicht(p, W.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar: sicht, faktor: o.faktor ?? 1 });
  if (o.blase !== false) W.melde_an('blase', 'stadt', B);
  W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
  for (const p of N.parken) if (K3.wuerfel(p.id, W.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');
  const OD = kopie(), O = o.ohne ? null : new OM.Oepnv({ verkehr: V, geld: G, daten: OD, sichtbar: p => sicht(p, W.spieler) });
  if (O) { W.melde_an('oepnv', 'folgen', O); O.verbinde(W); }
  return { W, G, V, B, O, OD };
}
const busse = V => V.autos.filter(a => a.typ === 'bus');

// ================= O1 Daten =================
{
  const f = [], R = N.richtungen; let halte = 0, abschnitte = 0;
  if (OD0.linien.length < 3) f.push('nur ' + OD0.linien.length + ' Linien');
  for (const L of OD0.linien) {
    const m = L.halte.length, ids = new Set();
    if (L.hin < 3 || m < 2 * L.hin - 2 - 2) f.push(L.id + ': hin ' + L.hin + ' / ' + m + ' Halte');
    for (const [i, h] of L.halte.entries()) {
      halte++; const r = R[h.r]; if (ids.has(h.r)) f.push(L.id + ': Richtung ' + h.r + ' doppelt'); ids.add(h.r);
      if (!SOLL.kl.includes(r.kl) || r.kreisel || r.einspurig) f.push(h.id + ': Straße ' + r.kl + (r.kreisel ? ' Kreisel' : '') + (r.einspurig ? ' einspurig' : ''));
      const rechts = r.spuren.reduce((a, b) => (b.d > a.d ? b : a)).i; if (h.spur !== rechts) f.push(h.id + ': Spur ' + h.spur + ' statt rechts ' + rechts);
      const l = V0.seg.get('S' + h.r + '_' + h.spur).L.l; if (h.d < 25 - 0.05 || h.d > l - 20 + 0.05) f.push(h.id + ': vorn ' + h.d + ' bei Länge ' + l.toFixed(1));
      const q = lage(V0.seg.get('S' + h.r + '_' + h.spur).L, h.d - 6); if (Math.hypot(q.x - h.x, q.y - h.y) > 0.2) f.push(h.id + ': Lage weicht ab');
      // Schild auf der Bordsteinseite: rechts der Fahrtrichtung (Rechtsverkehr: (sin w, −cos w) zeigt nach links in diesem Netz? – gemessen über die Gegenrichtung)
      const g = V0.gegen.get(h.r), ds = Math.hypot(h.sx - h.x, h.sy - h.y); if (Math.abs(ds - 4.5) > 0.2) f.push(h.id + ': Schild ' + ds.toFixed(1) + ' m neben der Spur');
      if (g !== undefined) { const gq = lage(V0.seg.get('S' + g + '_0').L, V0.seg.get('S' + g + '_0').L.l / 2); const dg = Math.hypot(gq.x - h.sx, gq.y - h.sy), dh = Math.hypot(gq.x - h.x, gq.y - h.y); if (dg < dh) f.push(h.id + ': Schild zur Straßenmitte'); }
      const n = L.halte[(i + 1) % m], w = L.wege[i]; abschnitte++;
      const soll = V0.weg(h.r, n.r, true); if (JSON.stringify(soll) !== JSON.stringify(w)) f.push(h.id + ': Weg ≠ Wegsuche des Verkehrs');
      let rr = h.r; for (const bid of w) { const b = N.boegen[bid]; if (b.von[0] !== rr) { f.push(h.id + ': Weg mit Lücke'); break; } rr = b.nach[0]; const kl = R[rr].kl; if (rr !== n.r && (kl === 'wohn' || kl === 'gasse')) f.push(h.id + ': Weg über ' + kl + ' ' + rr); }
      if (rr !== n.r) f.push(h.id + ': Weg endet nicht am nächsten Halt');
      const S = stuecke(h, n, w), len = S.reduce((s, q) => s + q[2] - q[1], 0), luft = Math.hypot(n.x - h.x, n.y - h.y);
      const wende = i === L.hin - 1 || i === m - 1;
      if (!wende && !h.anker && !n.anker && len < SOLL.abstand_min) f.push(h.id + ' → ' + n.id + ': nur ' + Math.round(len) + ' m');
      if (!wende && luft > 150 && len > SOLL.umweg_max * luft) f.push(h.id + ' → ' + n.id + ': Umweg ' + Math.round(len) + ' m bei ' + Math.round(luft) + ' m Luftlinie');
      if (h.ende !== (i === 0 || i === L.hin - 1)) f.push(h.id + ': Endhalt falsch');
    }
  }
  pruef(PRUEF[0], !f.length, f.length ? f.slice(0, 6) : [OD0.linien.length + ' Linien, ' + halte + ' Halte, ' + abschnitte + ' Abschnitte – Wege = Wegsuche, lückenlos, ohne Wohnstraßen']);
}

// ================= O2 Fahrplan =================
{
  const { W, O } = welt(3, 8 * 3600, { blase: false }); const f = [];
  for (const L of OD0.linien) {
    const P = plan(L), K = O.linien.find(x => x.id === L.id); if (!K) { f.push(L.id + ' fehlt im Kern'); continue; }
    const kp = K.plan; if (kp.U !== P.U || kp.n !== P.n) f.push(L.id + ': Umlauf ' + kp.U + '/' + kp.n + ' statt ' + P.U + '/' + P.n);
    for (let i = 0; i < P.m; i++) { if (Math.abs(kp.ab[i] - P.ab[i]) > 1 || Math.abs((kp.an[i] ?? 0) - P.an[i]) > 1) { f.push(L.id + ' Halt ' + i + ': an/ab ' + Math.round(kp.an[i]) + '/' + Math.round(kp.ab[i]) + ' statt ' + Math.round(P.an[i]) + '/' + Math.round(P.ab[i])); break; } }
    // Abfahrten am Tag 1 an drei Halten: genau im Takt, im Fenster 5–23 Uhr, versetzt
    for (const hi of [0, 1, P.e]) {
      const h = L.halte[hi], A = O.abfahrten(h.id, 86400, 200).filter(a => a.linie === L.id).map(a => a.t).filter(t => t < 2 * 86400);
      if (!A.length) { f.push(h.id + ': keine Abfahrten'); continue; }
      for (let j = 1; j < A.length; j++) if (Math.abs(A[j] - A[j - 1] - SOLL.takt) > 0.5) { f.push(h.id + ': Abstand ' + (A[j] - A[j - 1]) + ' s'); break; }
      const tags = A.map(t => t - 86400); if (tags[0] < SOLL.von || tags[tags.length - 1] >= SOLL.bis) f.push(h.id + ': erste/letzte ' + tags[0] / 3600 + '/' + tags[tags.length - 1] / 3600 + ' h');
      const ph = ((A[0] - 86400 - SOLL.versatz[L.id] - P.ab[hi]) % SOLL.takt + SOLL.takt) % SOLL.takt; if (Math.abs(ph) > 1 && Math.abs(ph - SOLL.takt) > 1) f.push(h.id + ': Abfahrt nicht nach Plan (Rest ' + ph.toFixed(1) + ' s)');
      if (A.length < Math.floor((SOLL.bis - SOLL.von) / SOLL.takt) - 1) f.push(h.id + ': nur ' + A.length + ' Abfahrten');
    }
    // Nacht: 0:30–4:30 kein Bus (fern), 23:00 auch nicht; 5:30 und 22:30 Busse da
    for (const [hh, soll] of [[0.5, 0], [3, 0], [4.5, 0], [23.01, 0], [5.5, 1], [14, 1], [22.9, 1]]) { const n = O.im_dienst(L.id, 86400 + hh * 3600).length; if (soll ? n !== P.n : n !== 0) f.push(L.id + ' um ' + hh + ' h: ' + n + ' Busse im Dienst (soll ' + (soll ? P.n : 0) + ')'); }
  }
  // Gegen-Rechnung: der Halt dauert mindestens 8 echte s, die Wende mindestens 20 s
  const P1 = plan(OD0.linien[0]); if (P1.ab[1] - P1.an[1] < HALT - 0.01 || P1.ab[P1.e] - P1.an[P1.e] < WENDE - 0.01) f.push('Plan des Tests selbst falsch');
  pruef(PRUEF[1], !f.length, f.length ? f.slice(0, 6) : OD0.linien.map(L => { const P = plan(L); return L.id + ': Umlauf ' + (P.U / 60) + ' Spielmin (' + P.n + ' Busse), Fahrzeit roh ' + Math.round(P.roh / 30) + ' echte s'; }).join(' · '));
}

// ================= O3 fern: Lage auf dem Weg, vorwärts, Verspätung =================
{
  const { W, O } = welt(4, 1 * 86400 + 5 * 3600, { blase: false }); const f = []; let proben = 0, halt_ok = 0;
  W.spieler.x = -5000; W.spieler.y = -5000;                         // fern: kein Bus kommt in den Verkehr
  const P = new Map(OD0.linien.map(L => [L.id, plan(L)])), vor = new Map();
  // Verspätung von Hand: ein Bus jeder Linie 600 Spielsekunden spät (Schnittstelle des Kerns); sie darf nur an Endhalten schrumpfen
  for (const L of O.linien) { const b = O.busse.find(x => x.linie === L.id); if (b) b.vsp = 600; }
  const vsp0 = new Map(O.busse.map(b => [b.id, b.vsp]));
  for (let k = 0; k < 2 * 60 * 30 * 4; k++) {                       // 4 echte Minuten = 2 Spielstunden
    W.schritt(); if (k % 15) continue;
    for (const b of O.busse) {
      if (b.vsp < 0) f.push(b.id + ': Verspätung negativ');
      const q = O.lage_fern(b, W.uhr.t); if (!q) continue; proben++;
      const S = V0.seg.get(q.seg); if (!S) { f.push(b.id + ': Stück ' + q.seg + ' gibt es nicht'); continue; }
      const p = lage(S.L, q.d); if (Math.hypot(p.x - q.x, p.y - q.y) > 0.5) f.push(b.id + ': Lage ' + Math.hypot(p.x - q.x, p.y - q.y).toFixed(1) + ' m neben dem Stück');
      const L = OD0.linien.find(x => x.id === b.linie), PL = P.get(b.linie), St = PL.st[q.abschnitt];
      const j = St.findIndex(s => s[0] === q.seg && q.d >= s[1] - 0.01 && q.d <= s[2] + 0.01); if (j < 0) f.push(b.id + ': ' + q.seg + ' @' + q.d.toFixed(1) + ' liegt nicht im Abschnitt ' + q.abschnitt);
      const fort = q.abschnitt * 1e5 + (j < 0 ? 0 : St.slice(0, j).reduce((s, x) => s + x[2] - x[1], 0) + q.d - St[j][1]);
      const v = vor.get(b.id); if (v && v.runde === q.runde && fort < v.fort - 0.5) f.push(b.id + ': rückwärts ' + v.fort.toFixed(1) + ' → ' + fort.toFixed(1));
      vor.set(b.id, { fort, runde: q.runde });
      if (q.steht) { const h = L.halte[q.halt]; if (q.seg !== 'S' + h.r + '_' + h.spur || Math.abs(q.d - h.d) > 0.5) f.push(b.id + ': steht nicht am Halt ' + h.id); else halt_ok++; }
      const alt = vsp0.get(b.id); if (b.vsp < alt - 0.5 && !(q.steht && L.halte[q.halt].ende) && !b._endhalt) f.push(b.id + ': Verspätung schrumpft außerhalb des Endhalts (' + alt + ' → ' + b.vsp + ')');
      b._endhalt = q.steht && L.halte[q.halt].ende; vsp0.set(b.id, b.vsp);
    }
  }
  const spaet = O.busse.filter(b => b.vsp > 0).length;
  pruef(PRUEF[2], !f.length && proben > 500 && halt_ok > 20, f.length ? [...new Set(f)].slice(0, 6) : [proben + ' Lagen auf dem Weg, vorwärts; ' + halt_ok + ' am Halt; Verspätung nur am Endhalt kleiner (noch spät: ' + spaet + ')']);
}

// ================= O4–O7, O9: Langlauf mit Verkehr an Halten =================
const ORTE = [];
{ const L1 = OD0.linien[0], L2 = OD0.linien[1], L3 = OD0.linien[2];
  ORTE.push({ n: 'Markt (L1)', h: L1.halte.find(h => h.anker === 'Markt') }, { n: 'Bahnhof (L2/L3)', h: L2.halte.find(h => h.anker === 'Bahnhof') },
    { n: 'Endhalt L3', h: L3.halte[0] }, { n: 'Zwischenhalt L1', h: L1.halte[2], gehen: true }); }
const UHR = KURZ ? [14] : [8, 22.5];
const M = { erschienen: 0, im_blick: [], zu_nah: [], verschwand_im_blick: [], halte: 0, uebersprungen: [], zu_kurz: [], vor_plan: [], falsche_spur: [], ev_ohne_bus: 0, ev: 0, abfahrten: 0,
  stoss_bus: 0, stoesse: 0, wohn: [], haengt: [], doppelt: [], rest: [], fern_im_verkehr: [], vsp: [], vsp_zurueck: [], fern_bus: [], weiter: 0, nacht_bus: 0, gesehen: new Set() };
function langlauf(ort, stunde, saat, sek) {
  const S = welt(saat, 86400 + stunde * 3600), { W, V, O } = S, h = ort.h;
  const L = OD0.linien.find(l => l.halte.includes(h)) || OD0.linien.find(l => l.halte.some(x => x.id === h.id));
  W.spieler.x = h.sx; W.spieler.y = h.sy; W.spieler.blick = Math.atan2(h.y - h.sy, h.x - h.sx);
  const da = new Map(), PL = new Map(OD0.linien.map(l => [l.id, plan(l)])), H = new Map(); for (const l of OD0.linien) for (const x of l.halte) H.set(x.id, Object.assign({ L: l.id }, x));
  W.ereignisse.hoere(e => { M.ev++; const x = H.get(e.daten && e.daten.halt); const a = V.autos.find(a => a.typ === 'bus' && a.bus === (e.daten && e.daten.bus)); if (!x || !a || a.seg !== 'S' + x.r + '_' + a.seg.split('_')[1] || Math.abs(a.d - x.d) > 3) M.ev_ohne_bus++; }, ['bus_haelt']);
  let gehen = 0;
  for (let k = 0; k < sek * 30; k++) {
    if (ort.gehen && k % 2 === 0) { const i = Math.floor(gehen / 400) % L.halte.length, a = L.halte[i], b = L.halte[(i + 1) % L.halte.length], t = (gehen % 400) / 400; W.spieler.x = a.sx + (b.sx - a.sx) * t; W.spieler.y = a.sy + (b.sy - a.sy) * t; W.spieler.blick = Math.atan2(b.sy - a.sy, b.sx - a.sx); gehen += 1.4 / 15; }
    const st0 = (V.stoesse || []).length;
    W.schritt();
    for (const s of (V.stoesse || []).slice(st0)) { M.stoesse++; if ([s.a, s.b].some(x => x && busse(V).some(a => a.nr === x[0]))) M.stoss_bus++; }
    if (k % 3) continue;
    const jetzt = busse(V), sp = W.spieler, t = W.uhr.t;
    const dayt = t % 86400; if ((dayt < SOLL.von - 60 || dayt > SOLL.bis + 3600) && jetzt.some(a => a.dienst !== false)) M.nacht_bus++;
    const ids = jetzt.map(a => a.bus); if (new Set(ids).size !== ids.length) M.doppelt.push(ids.join());
    for (const a of jetzt) {
      const q = V.lage(a), d = Math.hypot(q.x - sp.x, q.y - sp.y), seg = V.seg.get(a.seg);
      let z = da.get(a.nr);
      if (!z) { z = { a, steht: 0, halte: [], seit: t, zuletzt: null, lage: q }; da.set(a.nr, z); M.erschienen++; M.gesehen.add(a.bus);
        if (!a.am_halt_erschienen && d < SOLL.erz[0] - 0.5) M.zu_nah.push(Math.round(d)); if (sicht(q, sp)) M.im_blick.push(a.bus + '@' + Math.round(d)); }
      z.lage = q; z.a = a; z.sichtbar = sicht(q, sp);
      if (seg.art === 'spur' && SOLL.kl.indexOf(N.richtungen[seg.r].kl) < 0 && a.dienst !== false) M.wohn.push(a.bus + ' auf ' + N.richtungen[seg.r].kl);
      // am Halt? (Lage auf der Halt-Richtung, ≤ 3 m von der Haltlinie, Tempo < 0,3)
      const x = seg.art === 'spur' ? [...H.values()].find(x => x.r === seg.r && x.L === a.linie) : null;
      if (x && Math.abs(a.d - x.d) <= 3 && a.v < 0.3) {
        if (!z.halt || z.halt.id !== x.id) { z.halt = { id: x.id, an: t, spur: seg.i, soll: x.spur, ab_plan: a.ab_plan }; }
      } else if (z.halt && a.v > 0.5) {
        const hz = z.halt, i = PL.get(a.linie) && OD0.linien.find(l => l.id === a.linie).halte.findIndex(y => y.id === hz.id);
        M.halte++; M.abfahrten++; z.halte.push(hz.id);
        if (t - hz.an < HALT - 31) M.zu_kurz.push(hz.id + ' ' + Math.round((t - hz.an) / 30) + ' s');
        if (hz.ab_plan !== undefined && t < hz.ab_plan - 31) M.vor_plan.push(hz.id + ' ' + Math.round((hz.ab_plan - t) / 30) + ' s zu früh');
        if (hz.spur !== hz.soll) M.falsche_spur.push(hz.id + ' Spur ' + hz.spur);
        // Plan-Abfahrt aus der eigenen Tabelle: Rundenbeginn des Busses (a.runde) + ab des Halts; Rundenbeginn muss im Takt der Linie liegen
        const PLL = PL.get(a.linie), rb = a.runde; if (rb !== undefined) { const ph = (((rb - SOLL.versatz[a.linie]) % SOLL.takt) + SOLL.takt) % SOLL.takt; if (ph > 1 && ph < SOLL.takt - 1) M.vor_plan.push(a.linie + ': Runde nicht im Takt (' + ph + ')'); if (i >= 0 && t < rb + PLL.ab[i] - 31) M.vor_plan.push(hz.id + ' vor eigenem Plan'); }
        z.halt = null;
      }
      if (seg.art === 'spur' && a.v < 0.3 && a.warten > 40 && !z.halt) M.haengt.push(a.bus + ' wartet ' + Math.round(a.warten) + ' s');
    }
    // verschwunden: im Blick? (Sprung gibt es hier nicht); danach muss der Kern ihn fern führen
    for (const [nr, z] of [...da]) if (!jetzt.includes(z.a)) {
      if (!V.autos.includes(z.a)) {
        const neu = jetzt.find(a => a.nr === nr);            // am Halt neu eingesetzt (gleiche Nummer): weiter derselbe Bus
        if (neu) { z.a = neu; continue; }
        if (z.sichtbar) M.verschwand_im_blick.push(z.a.bus + '@' + Math.round(Math.hypot(z.lage.x - sp.x, z.lage.y - sp.y)));
        // Reihenfolge der Halte: aufeinanderfolgende Halte der Linie (keiner übersprungen)
        const Ld = OD0.linien.find(l => l.id === z.a.linie);
        for (let j = 1; j < z.halte.length; j++) { const i0 = Ld.halte.findIndex(y => y.id === z.halte[j - 1]), i1 = Ld.halte.findIndex(y => y.id === z.halte[j]); if ((i0 + 1) % Ld.halte.length !== i1) M.uebersprungen.push(z.halte[j - 1] + ' → ' + z.halte[j]); }
        const b = O.busse.find(b => b.id === z.a.bus); if (b && b.modus === 'nah') M.fern_im_verkehr.push(b.id + ' noch nah, Wagen weg');
        if (b && b.modus === 'fern') { M.vsp.push(b.vsp); const q = O.lage_fern(b, t); if (q) { const d = Math.hypot(q.x - z.lage.x, q.y - z.lage.y); if (d > 40) M.vsp_zurueck.push(b.id + ': fern ' + Math.round(d) + ' m vom Wagen'); } }
        da.delete(nr);
      }
    }
    for (const b of O.busse) if (b.modus === 'fern' && jetzt.some(a => a.bus === b.id)) M.fern_bus.push(b.id);
  }
  // Reste: Halt-Schlüssel in belegt/geparkt
  for (const [k, v] of V.belegt) if (String(k).startsWith('HALT')) M.rest.push(k);
  for (const nr of V.geparkt) if (busse(V).some(a => a.nr === nr)) M.rest.push('geparkt ' + nr);
  for (const [, z] of da) { const Ld = OD0.linien.find(l => l.id === z.a.linie); for (let j = 1; j < z.halte.length; j++) { const i0 = Ld.halte.findIndex(y => y.id === z.halte[j - 1]), i1 = Ld.halte.findIndex(y => y.id === z.halte[j]); if ((i0 + 1) % Ld.halte.length !== i1) M.uebersprungen.push(z.halte[j - 1] + ' → ' + z.halte[j]); } }
  return S;
}
const SEK = KURZ ? 150 : 300;
let lauf = 0;
for (const o of ORTE) for (const u of UHR) { langlauf(o, u, 11 + lauf, SEK); lauf++; }
// Spielstart (Tag 0, 8 Uhr, Montag) am Markt und Nacht (3 Uhr): Busse ja / nein
{ const S = welt(21, 8 * 3600); S.W.spieler.x = ORTE[0].h.sx; S.W.spieler.y = ORTE[0].h.sy; for (let k = 0; k < 30 * 60; k++) S.W.schritt(); M.start_busse = S.O.busse.filter(b => b.modus !== 'aus').length; M.start_nah = busse(S.V).length;
  const T = welt(22, 3 * 3600); T.W.spieler.x = ORTE[0].h.sx; T.W.spieler.y = ORTE[0].h.sy; for (let k = 0; k < 30 * 60; k++) T.W.schritt(); M.nacht_nah = busse(T.V).length; M.nacht_dienst = T.O.busse.filter(b => b.modus !== 'aus').length; }
// fern: Spieler weit weg → kein Bus im Verkehr
{ const S = welt(23, 86400 + 14 * 3600); S.W.spieler.x = 5; S.W.spieler.y = 5; for (let k = 0; k < 30 * 90; k++) S.W.schritt(); M.fern_nah = busse(S.V).filter(a => { const q = S.V.lage(a); return Math.hypot(q.x - 5, q.y - 5) > SOLL.weg_m; }).length; }
log('Langlauf: ' + lauf + ' Läufe zu ' + SEK + ' echten s; ' + M.erschienen + ' Busse erschienen, ' + M.halte + ' Halte, Ereignisse bus_haelt ' + M.ev);
pruef(PRUEF[3], !M.im_blick.length && !M.zu_nah.length && !M.verschwand_im_blick.length && M.erschienen >= (KURZ ? 3 : 8) && M.start_busse > 0 && M.nacht_nah === 0 && M.nacht_dienst === 0 && M.fern_nah === 0,
  ['erschienen ' + M.erschienen + ', im Blick ' + M.im_blick.length + ' ' + M.im_blick.slice(0, 3) + ', unter 110 m ' + M.zu_nah.length + ' ' + M.zu_nah.slice(0, 3) + ', im Blick verschwunden ' + M.verschwand_im_blick.length + ' ' + M.verschwand_im_blick.slice(0, 3) +
   '; Tag 0 8 Uhr ' + M.start_busse + ' im Dienst (' + M.start_nah + ' nah); 3 Uhr ' + M.nacht_dienst + '/' + M.nacht_nah + '; fern im Verkehr ' + M.fern_nah]);
pruef(PRUEF[4], M.halte >= (KURZ ? 3 : 10) && !M.uebersprungen.length && !M.zu_kurz.length && !M.vor_plan.length && !M.falsche_spur.length && M.ev > 0 && M.ev_ohne_bus === 0,
  ['Halte ' + M.halte + ', übersprungen ' + M.uebersprungen.length + ' ' + M.uebersprungen.slice(0, 3) + ', zu kurz ' + M.zu_kurz.length + ' ' + M.zu_kurz.slice(0, 3) + ', vor Plan ' + M.vor_plan.length + ' ' + M.vor_plan.slice(0, 3) +
   ', falsche Spur ' + M.falsche_spur.length + ' ' + M.falsche_spur.slice(0, 3) + ', bus_haelt ' + M.ev + ' (ohne Bus ' + M.ev_ohne_bus + ')']);
{ const v = M.vsp.slice().sort((a, b) => a - b), q = p => v.length ? Math.round(v[Math.min(v.length - 1, Math.floor(p * v.length))] / 30) : null;
  M.vsp_median = q(0.5); M.vsp_90 = q(0.9);
  pruef(PRUEF[5], v.length >= (KURZ ? 1 : 3) && !M.vsp_zurueck.length && v.every(x => x >= 0),
    ['zurück in den Fahrplan: ' + v.length + ' Busse, Verspätung Median ' + M.vsp_median + ' / 90 % ' + M.vsp_90 + ' echte s; fern weit vom Wagen ' + M.vsp_zurueck.length + ' ' + M.vsp_zurueck.slice(0, 3)]); }
pruef(PRUEF[6], !M.rest.length && !M.doppelt.length && !M.fern_im_verkehr.length && !M.fern_bus.length && M.nacht_bus === 0,
  ['Reste ' + M.rest.length + ' ' + M.rest.slice(0, 3) + ', doppelt ' + M.doppelt.length + ', Kern nah ohne Wagen ' + M.fern_im_verkehr.length + ', Kern fern mit Wagen ' + M.fern_bus.length + ', nachts im Dienst ' + M.nacht_bus]);
pruef(PRUEF[8], M.stoss_bus === 0 && !M.wohn.length && !M.haengt.length,
  ['Zusammenstöße mit Bus ' + M.stoss_bus + ' (alle ' + M.stoesse + '), auf Wohnstraße/Gasse ' + M.wohn.length + ' ' + M.wohn.slice(0, 2) + ', festgefahren ' + M.haengt.length + ' ' + [...new Set(M.haengt)].slice(0, 3)]);

// ================= O8 Fahrschein =================
{
  const f = []; const L = OD0.linien[0], mit = L.halte.find(h => h.automat && !h.ende), ohne = L.halte.find(h => !h.automat);
  const fall = (h, dm, bar, schwarz) => {
    const S = welt(31, 86400 + 10 * 3600, { blase: false }), { W, G, O } = S;
    const B = G.stand('sp:bar'); const ab = B.s + B.w; if (ab) G.vernichte('sp:bar', ab, 'entwickler');
    if (bar - schwarz > 0) G.schoepfe('sp:bar', bar - schwarz, 's', 'entwickler'); if (schwarz > 0) G.schoepfe('sp:bar', schwarz, 'w', 'entwickler');
    const nx = (h.sx - h.x) / 4.5, ny = (h.sy - h.y) / 4.5; W.spieler.x = h.sx + nx * dm; W.spieler.y = h.sy + ny * dm;
    const k0 = G.stand('kasse:oepnv'), vk = k0 ? k0.s + k0.w : null, s0 = B.s, w0 = B.w, n0 = O.scheine;
    const ok = O.kaufe_schein();
    const k1 = G.stand('kasse:oepnv'), p = G.pruefe();
    return { ok, kasse: k1 ? k1.s + k1.w - (vk || 0) : null, ds: s0 - B.s, dw: w0 - B.w, scheine: O.scheine - n0, geld: Object.values(p).every(v => v === 0) };
  };
  const a = fall(mit, 2.9, 1000, 0); if (!a.ok || a.kasse !== SOLL.preis || a.ds !== SOLL.preis || a.scheine !== 1 || !a.geld) f.push('2,9 m mit Automat: ' + JSON.stringify(a));
  const b = fall(mit, 3.1, 1000, 0); if (b.ok || b.kasse || b.scheine) f.push('3,1 m: ' + JSON.stringify(b));
  if (ohne) { const c = fall(ohne, 1, 1000, 0); if (c.ok || c.scheine) f.push('Halt ohne Automat: ' + JSON.stringify(c)); } else f.push('kein Halt ohne Automat in L1');
  const d = fall(mit, 1, SOLL.preis - 1, 0); if (d.ok || d.scheine || d.ds) f.push('3,19 DM: ' + JSON.stringify(d));
  const e = fall(mit, 1, SOLL.preis, 0); if (!e.ok || e.scheine !== 1) f.push('genau 3,20 DM: ' + JSON.stringify(e));
  const g = fall(mit, 1, 1000, 200); if (!g.ok || g.dw !== 200 || g.ds !== 120 || !g.geld) f.push('schwarz zuerst: ' + JSON.stringify(g));
  const en = fall(L.halte[0], 1, 1000, 0); if (!en.ok) f.push('Endhalt mit Automat: ' + JSON.stringify(en));
  pruef(PRUEF[7], !f.length, f.length ? f : ['2,9 m ja / 3,1 m nein, ohne Automat nein, 3,19 DM nein, 3,20 DM ja, schwarz zuerst (2,00 + 1,20), genau 320 Pf an kasse:oepnv, Geld-Prüfung 0']);
}

// ================= O10 Gleichlauf, unberührt =================
{
  const f = [], summe = () => { const S = welt(41, 86400 + 9 * 3600); S.W.spieler.x = ORTE[1].h.sx; S.W.spieler.y = ORTE[1].h.sy; for (let k = 0; k < 30 * 60; k++) S.W.schritt(); return S.W.pruefsumme(); };
  const a = summe(), b = summe(); if (a !== b) f.push('Prüfsumme ' + a + ' ≠ ' + b);
  const sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  for (const d of ['src/k3/verkehr.js', 'src/k3/fahren.js', 'src/k3/fuss.js', 'src/k3/geld.js', 'src/k3/fundament.js', 'tools/welt_motor.html']) {
    let alt = ''; try { alt = cp.execSync('git -C ' + ROOT + ' show fe30aff:' + d + ' | sha1sum', { encoding: 'utf8' }).split(' ')[0]; } catch (e) { alt = '?'; }
    if (alt !== sha(d)) f.push(d + ' geändert');
  }
  pruef(PRUEF[9], !f.length, f.length ? f : ['Prüfsumme zweimal ' + a + '; verkehr.js, fahren.js, fuss.js, geld.js, fundament.js, welt_motor.html unverändert']);
}

let n = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) n++; log((ok ? '  ✔ ' : '  ✗ ') + p + ' – ' + (beleg[p] || []).join(' | ')); }
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
console.log('ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen');
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-oepnv-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-oepnv-mutationen.cjs')), src = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oepnv-'));
  let rot = 0, fehlt = []; const zeilen = [];
  for (const [name, alt, neu] of MU) {
    if (!src.includes(alt)) { fehlt.push(name + ' (Stelle fehlt)'); continue; }
    const k = path.join(tmp, 'oepnv.js'); fs.writeFileSync(k, src.replace(alt, neu));
    let out = ''; try { out = cp.execFileSync('node', [__filename, '--kern', k, '--mutation', KURZ ? '--kurz' : ''], { encoding: 'utf8', timeout: 900000 }); } catch (e) { out = (e.stdout || '') + ' LÄDT NICHT'; }
    const m = /ROT: (.*)/.exec(out), r = m ? m[1].trim() : '';
    if (m && r) rot++; else fehlt.push(name + (m ? ' (grün)' : ' (lädt nicht – zählt nicht, F68)'));
    zeilen.push(name + ': ' + (m ? (r || 'grün') : 'lädt nicht')); log('  Gegenprobe ' + name + ': ' + (m ? (r || 'GRÜN') : 'lädt nicht'));
  }
  const txt = 'ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (fehlt.length ? ' – nicht erkannt: ' + fehlt.join(', ') : '');
  console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/oepnv-test.txt'), txt + '\n' + zeilen.join('\n') + '\n');
  process.exit(n === PRUEF.length && rot === MU.length ? 0 : 1);
}
process.exit(n === PRUEF.length ? 0 : 1);
