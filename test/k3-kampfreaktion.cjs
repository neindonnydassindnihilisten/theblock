// THE BLOCK – Prüfung Reaktionen auf Kampf: Taten für Leute, Zeugen und Polizei; die Polizei schießt zurück (Ausbau-Lauf C 4, 29.11.2026; Bauzettel docs/plan/bauzettel-kampfreaktion-ab.md, Abschnitt 5).
// Vor dem Kern gemessen (Ausgangswert art/karte3/kampfreaktion-ausgangswert.txt, „Kern fehlt“; Lehre LC8: ein Entwurf des Kerns lag beim Schreiben schon vor). Gegenproben sind Mutationen
// des Kerns und der Blöcke AUSBAU-C in npc.js, polizei.js und npc2.js (test/k3-kampfreaktion-mutationen.cjs); im Prüfmodus genügt die erste rote Prüfung. Sollwerte in SOLL (F66);
// jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde nach dem Aufruf lesen (LC6); Grenzen genau und beidseitig (F70, LC2); „Fall leer“ ist rot (F69, F80).
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf, Schuss und Kampfreaktion über ihre verknuepfe().
// Aufruf: node test/k3-kampfreaktion.cjs [--ohne-gegenproben]      intern: --mutation --kern <datei> [--npc <datei>] [--polizei <datei>] [--npc2 <datei>]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const lade = n => require(arg('--' + n) || path.join(ROOT, 'src/k3', n + '.js'));
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/kampfreaktion.js');
const K3 = lade('fundament'), GM = lade('geld'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), N3 = lade('npc'), P3 = lade('polizei'), M2 = lade('npc2');
const log = MUT ? () => {} : console.log;
const PRUEF = ['R1 Taten aus dem Kampf', 'R2 Leute und Zeugen', 'R3 Polizei und Stufen', 'R4 Polizei schießt', 'R5 Langlauf', 'R6 Gleichlauf, Zustand, Tabellen', 'R7 Befunde des zweiten Prüfers (Lauf 4)'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  arten: { koerperverletzung: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' }, schuesse: { hoeren: 150, sehen: 60, schwere: 3, klasse: 'verbrechen' }, toetung: { hoeren: 0, sehen: 40, schwere: 3, klasse: 'verbrechen' },
    polizei_schuss: { hoeren: 150, sehen: 60, schwere: 3, klasse: 'gefahr' } },
  punkte: { koerperverletzung: 1, schuesse: 2, toetung: 3 }, gesehen_mal: 2, stufen: [1, 6, 12], npc2_schwere: { koerperverletzung: 2, schuesse: 3, toetung: 3 },
  salve_pause_s: 10, neu_s: 20, neu_m: 30, ereignis: { dauer: 60, von: 'spieler', reichweite: 0 },
  polizei: { ab_stufe: 2, reich: 30, erkannt_s: 60, zugleich: 2, streife: { takt: 1.5, p: 0.4, schaden: 15 }, sek: { takt: 1, p: 0.5, schaden: 20 }, ereignis_m: 150, dauer: 60, zustaende: ['einsatz', 'sucht', 'steht', 'zugriff'] },
  leben: 100, runden_je_s: 30, alt: 'f9005ac',
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html'],
  nur_block: ['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/npc2.js', 'src/k3/polizei2.js']   // polizei2.js: Block AUSBAU-C des Pakets C8 (Lauf 6, 29.11.)
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD);
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Reaktionen auf Kampf (test/k3-kampfreaktion.cjs) ===');
let KR; try { KR = require(KERN); if (!KR.Kampfreaktion || !KR.verknuepfe) throw new Error('keine Kampfreaktion im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/kampfreaktion-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}

// ---------- Welt ----------
let GW = null;
function welt(o = {}) {
  if (!GW) {
    const M = { K3, G3: GM, W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3, M2: lade('npc2'), P3, P2: lade('polizei2'),
      OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
    const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DSTR = null;
    for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i, j + 1); break; } } }
    if (!DSTR) throw new Error('D nicht gefunden');
    GW = { M, DSTR, GS: lade('gesamt') };
  }
  const D = JSON.parse(GW.DSTR);
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 31, start: (o.stunde ?? 12) * 3600, nur: ['verkehr', 'fuss', 'geld', 'wirtschaft', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false,
    spieler: { x: o.x ?? 1100.5, y: o.y ?? 1728.7, blick: 0, tempo: 0 }, leute: o.leute ?? 0, dichte: o.dichte ?? 0 });
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.benutzt = new Set();
  if (!o.leute) T.N2.mit_benannten = false;
  if (!o.ohneLeben) T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L || null, Q: T.Q, im_auto: () => !!T.auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L || null, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto: () => !!T.auto });
  if (!o.ohneKR) T.R = (o.KR || KR).verknuepfe({ W: T.W, P: o.P ? o.P(T) : T.P, L: T.L || null, N: T.N, K: T.K, F: T.F, im_auto: () => !!T.auto, regeln: o.regeln });
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const gleich = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
function stell(T, o = {}) {
  const F = T.F, x = o.x ?? 1100.5, y = o.y ?? 1728.7; let g = null;
  if (o.kante !== undefined) g = F.gehwege.find(q => q.i === o.kante);
  else { let bd = 1e9; for (const q of F.gehwege) { if (q.l < (o.lang ?? 20) || T.benutzt.has(q.i)) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; g = q; } } T.benutzt.add(g.i); }
  const m = F.neu(g.i, o.s ?? g.l / 2, o.vor ?? true); m.v = o.v ?? 1.3; m.seite = 0.5; m.kante_test = g.i;
  m.npc = { gruppe: 'Normale', frau: false, alter: o.alter || 'mittel', angst: o.angst ?? 0, jaehzorn: o.jaehzorn ?? 100, gesetz: o.gesetz ?? 50 };
  if (!o.fern) { const q = F.lage(m), s = sp(T); s.x = q.x + 4; s.y = q.y; }
  return m;
}
function ran(T, m, d, grad = 0) { const q = T.F.lage(m); let phi = null; for (let k = 0; k < 32 && phi === null; k++) { const w = k * Math.PI / 16; if (T.N.frei(q.x + d * Math.cos(w), q.y + d * Math.sin(w), q.x, q.y)) phi = w; }
  if (phi === null) return null; const s = sp(T); s.x = q.x + d * Math.cos(phi); s.y = q.y + d * Math.sin(phi); s.blick = phi + Math.PI + grad * Math.PI / 180; return phi; }
const faust = (T, m) => { T.K.waehle('faust'); ran(T, m, 1.0); return T.K.schlag(); };
// alle Einheiten der Polizei weit weg (keine sieht die Tat)
const polizei_weg = T => { for (const u of T.P.einheiten) { const z = T.P.punkt_bei(sp(T).x + 1500, sp(T).y - 1200); T.P.stelle(u, z.r, z.d); } };
// gestellte Polizei für R4 (nur die Regeln des Kerns): Einheiten an festen Orten, Stufe von Hand, Wände der Welt
const fakeP = (stufe, einheiten, o = {}) => T => ({ fahndung: { stufe, gesehen_t: o.gesehen_t ?? 1e15, ort: o.ort || null }, einheiten, lage: u => (u.x === undefined ? null : { x: u.x, y: u.y }), frei: (a, b, c, d) => T.N.frei(a, b, c, d) });

// ---------- R1 Taten aus dem Kampf ----------
versuch(0, () => { (() => {
  const f = [];
  // Faust: drei Schläge auf einen = eine Körperverletzung (Ort am Opfer, Felder); dasselbe Opfer wieder erst 20 s nach der Meldung (19,97 s nein, 20 s ja)
  (() => { const T = welt({ ohneLeben: true }), m = stell(T, { angst: 0, jaehzorn: 100 }); schritte(T, 30); const e0 = T.ev.length, N = rd(SOLL.neu_s); let q = null, n = 0;
    for (let k = 0; k < 3; k++) { const r = faust(T, m); if (!r.ok || !r.treffer) { f.push('Fall leer: Schlag ' + k + ' ' + JSON.stringify(r)); return; } if (!q) q = T.F.lage(m); schritte(T, rd(0.3)); n += rd(0.3); }
    schritte(T, 1); n += 1; let E = evs(T, 'koerperverletzung', e0);
    if (E.length !== 1 || E[0].daten.opfer !== m.nr || !gleich(E[0].x, q.x) || !gleich(E[0].y, q.y) || E[0].von !== SOLL.ereignis.von || E[0].dauer !== SOLL.ereignis.dauer || E[0].reichweite !== SOLL.ereignis.reichweite) f.push('drei Schläge: ' + JSON.stringify(E));
    schritte(T, N - 1 - n); faust(T, m); schritte(T, rd(0.3)); E = evs(T, 'koerperverletzung', e0); if (E.length !== 1) f.push('nach 19,97 s wieder gemeldet: ' + E.length);
    faust(T, m); schritte(T, 2); E = evs(T, 'koerperverletzung', e0); if (E.length !== 2) f.push('nach 20 s nicht wieder gemeldet: ' + E.length); })();
  // zwei Opfer: je eine
  (() => { const T = welt({ ohneLeben: true }), a = stell(T), b = stell(T); schritte(T, 30); const e0 = T.ev.length; faust(T, a); schritte(T, rd(0.3)); faust(T, b); schritte(T, 2); const E = evs(T, 'koerperverletzung', e0);
    if (E.length !== 2 || new Set(E.map(e => e.daten.opfer)).size !== 2) f.push('zwei Opfer: ' + JSON.stringify(E.map(e => e.daten))); })();
  // Schüsse: eine Tat je Salve, wieder erst nach 10 s ohne Schuss; Ort am Spieler
  (() => { const T = welt(); T.S.gib('pistole', 2); T.S.waehle('pistole'); sp(T).x += 300; const s = sp(T), x = s.x, y = s.y, e0 = T.ev.length, N = rd(SOLL.salve_pause_s);
    T.S.schiesse(); schritte(T, 2); let E = evs(T, 'schuesse', e0); if (E.length !== 1 || !gleich(E[0].x, x) || !gleich(E[0].y, y) || E[0].daten.waffe !== 'pistole' || E[0].von !== 'spieler') f.push('erster Schuss: ' + JSON.stringify(E));
    schritte(T, N - 3); T.S.schiesse(); schritte(T, 2); E = evs(T, 'schuesse', e0); if (E.length !== 1) f.push('Schuss nach 9,97 s: ' + E.length + ' Taten');
    schritte(T, N - 2); T.S.schiesse(); schritte(T, 2); E = evs(T, 'schuesse', e0); if (E.length !== 2) f.push('Schuss nach 10 s: ' + E.length + ' Taten'); })();
  // Tötung: je Toten eine, Ort am Opfer; dazu die Schüsse
  (() => { const T = welt(); T.S.gib('sniper'); T.S.waehle('sniper'); const m = stell(T); ran(T, m, 5); const q = T.F.lage(m), e0 = T.ev.length, r = T.S.schiesse(); schritte(T, 2); const E = evs(T, 'toetung', e0);
    if (!r.tot || E.length !== 1 || E[0].daten.opfer !== m.nr || !gleich(E[0].x, q.x) || !gleich(E[0].y, q.y) || evs(T, 'schuesse', e0).length !== 1) f.push('Tötung: ' + JSON.stringify([r, E])); })();
  // ohne Kampf keine Tat (eine echte Minute mit Leuten)
  (() => { const T = welt({ leute: 1.2, dichte: 0.5 }), e0 = T.ev.length; schritte(T, 1800); const n = T.ev.slice(e0).filter(e => Object.keys(SOLL.arten).includes(e.art)).length; if (n) f.push('ohne Kampf ' + n + ' Taten'); })();
  // jede Tat-Art mit Dauer und Auslöser (alle drei)
  (() => { const T = welt(); T.S.gib('sniper'); T.S.waehle('sniper'); const m = stell(T); ran(T, m, 5); const e0 = T.ev.length; T.S.schiesse(); schritte(T, 2);
    for (const a of ['schuesse', 'toetung']) { const E = evs(T, a, e0); if (E.length !== 1 || E[0].dauer !== SOLL.ereignis.dauer || E[0].von !== 'spieler' || E[0].reichweite !== 0) f.push(a + ': ' + JSON.stringify(E)); } })();
  pruef(PRUEF[0], f, 'drei Schläge = eine Körperverletzung (Ort, Felder), dasselbe Opfer wieder genau nach 20 s; zwei Opfer zwei Taten; Schüsse je Salve, wieder genau nach 10 s; Tötung je Toten; ohne Kampf nichts');
})(); });

// ---------- R2 Leute und Zeugen ----------
versuch(1, () => { (() => {
  const f = [];
  // ein Zeuge 10 m hinter dem Opfer (schaut hin) sieht die Körperverletzung; das Opfer ist kein Zeuge
  (() => { const T = welt({ ohneLeben: true }), g = T.F.gehwege.find(q => q.l >= 40 && Math.hypot(q.x - 1100, q.y - 1728) < 400); if (!g) { f.push('Fall leer: kein langer Gehweg'); return; }
    const w = stell(T, { kante: g.i, s: 5, v: 0, fern: true, angst: 0, jaehzorn: 0, gesetz: 100 }), m = stell(T, { kante: g.i, s: 15, fern: true, angst: 0, jaehzorn: 100 }); schritte(T, 2);
    const qm = T.F.lage(m), qw = T.F.lage(w); if (!T.N.frei(qw.x, qw.y, qm.x, qm.y)) { f.push('Fall leer: Wand zwischen Zeuge und Opfer'); return; }
    const z0 = T.N.zeugen.length; faust(T, m); schritte(T, 3); const Z = T.N.zeugen.slice(z0).filter(z => z.art === 'koerperverletzung');
    if (!Z.some(z => z.nr === w.nr && z.sah)) f.push('Zeuge sieht es nicht: ' + JSON.stringify(Z)); if (Z.some(z => z.nr === m.nr)) f.push('Opfer als Zeuge'); })();
  // hinter einer Wand: in 5 m nur gehört, in 10 m nichts (Hörweite 15 × 0,5)
  (() => { const T = welt({ ohneLeben: true }); let fall = null;
    for (const g of T.F.gehwege) { if (fall || g.l < 20 || Math.hypot(g.x - 1100, g.y - 1700) > 600) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (const h of T.F.gehwege) { if (h.i === g.i || h.l < 6) continue; const pq = T.F.lage({ e: h.i, vor: true, s: h.l / 2, seite: 0.5 }), d = Math.hypot(pq.x - p.x, pq.y - p.y); if (d > 4 && d < 6 && !T.N.frei(p.x, p.y, pq.x, pq.y)) { fall = { g, h, d }; break; } } }
    if (!fall) { f.push('Fall leer: keine zwei Gehwege mit Wand dazwischen'); return; } const w = stell(T, { kante: fall.h.i, v: 0, fern: true }), m = stell(T, { kante: fall.g.i, fern: true }); schritte(T, 2);
    const z0 = T.N.zeugen.length; faust(T, m); schritte(T, 3); const Z = T.N.zeugen.slice(z0).filter(z => z.nr === w.nr); if (Z.length !== 1 || Z[0].sah || !Z[0].hoerte) f.push('hinter der Wand in ' + fall.d.toFixed(1) + ' m: ' + JSON.stringify(Z)); })();
  // Schüsse hört man bis 150 m (149 m ja, 151 m nein, freie Linie)
  for (const [d, soll] of [[149, true], [151, false]]) (() => { const T = welt(); T.S.gib('pistole'); T.S.waehle('pistole'); let w = null;
    for (let k = 0; k < 40 && !w; k++) { const c = stell(T, { v: 0, fern: true }); if (ran(T, c, d) !== null) w = c; else T.F.entferne(c, 'test'); }
    if (!w) { f.push('Fall leer: keine freie Linie auf ' + d + ' m'); return; } sp(T).blick += Math.PI; const z0 = T.N.zeugen.length; T.S.schiesse(); schritte(T, 3);
    const Z = T.N.zeugen.slice(z0).filter(z => z.nr === w.nr && z.art === 'schuesse'); if ((Z.length > 0) !== soll) f.push('Schüsse in ' + d + ' m: ' + (Z.length ? 'gehört' : 'nicht gehört')); })();
  // Reaktionen über viele Zeugen: einige fliehen, einige melden (NPC I mit den neuen Arten)
  (() => { const T = welt({ ohneLeben: true }); let flieht = 0, meldet = 0, n = 0;
    for (let k = 0; k < 30; k++) { const g = T.F.gehwege.filter(q => q.l >= 40 && Math.hypot(q.x - 1100, q.y - 1728) < 600)[k]; if (!g) break; const w = stell(T, { kante: g.i, s: 5, v: 0, fern: true, angst: 60, jaehzorn: 0, gesetz: 80 }), m = stell(T, { kante: g.i, s: 15, fern: true });
      schritte(T, 2); const z0 = T.N.zeugen.length; faust(T, m); schritte(T, 3); const Z = T.N.zeugen.slice(z0).find(z => z.nr === w.nr); if (Z) { n++; const r = T.N.r.get(w.nr); if (r && r.art === 'fliehen') flieht++; if (Z.will_melden) meldet++; }
      T.F.entferne(w, 'test'); T.F.entferne(m, 'test'); schritte(T, rd(0.4)); }
    if (n < 20 || !flieht || !meldet) f.push('Reaktionen: ' + n + ' Zeugen, ' + flieht + ' fliehen, ' + meldet + ' melden'); MESS.push('Körperverletzung vor ' + n + ' Zeugen (Angst 60, Gesetz 80): ' + flieht + ' fliehen, ' + meldet + ' melden'); })();
  pruef(PRUEF[1], f, 'Zeuge in 10 m sieht es, Opfer kein Zeuge; hinter der Wand nur gehört; Schüsse 149 m gehört, 151 m nicht; über viele Zeugen fliehen und melden');
})(); });

// ---------- R3 Polizei und Stufen ----------
versuch(2, () => { (() => {
  const f = [];
  // ohne Zeugen und ohne Einheit in der Nähe: keine Fahndung
  (() => { const T = welt({ ohneLeben: true }); polizei_weg(T); schritte(T, 30); const m = stell(T); faust(T, m); schritte(T, 90); if (T.P.fahndung.punkte || T.P.fahndung.stufe) f.push('Fahndung ohne Meldung: ' + JSON.stringify(T.P.fahndung)); })();
  // eine Einheit sieht die Tat: Punkte der Art × 2, Stufe danach
  for (const [art, mach] of [['koerperverletzung', (T, g) => { const m = stell(T, { kante: g.i }); faust(T, m); }], ['schuesse', T => { T.S.gib('pistole'); T.S.waehle('pistole'); sp(T).blick = Math.PI / 2; T.S.schiesse(); }]]) (() => {
    const T = welt({ ohneLeben: true }); polizei_weg(T); schritte(T, 30); const s = sp(T); let ort = null;
    for (const g of T.F.gehwege) { if (g.l < 20 || Math.hypot(g.x - 1100, g.y - 1728) > 800) continue; const z = T.P.punkt_bei(g.x, g.y), q = T.P.punkt(z.r, z.d), d = Math.hypot(q[0] - g.x, q[1] - g.y); if (d > 4 && d < 20 && T.N.frei(q[0], q[1], g.x, g.y)) { ort = { g, z }; break; } }
    if (!ort) { f.push('Fall leer: kein Gehweg mit Straße in Sicht'); return; } const u = T.P.einheiten[0]; T.P.stelle(u, ort.z.r, ort.z.d, { halt: true }); s.x = ort.g.x; s.y = ort.g.y; T.benutzt.clear();
    const p0 = T.P.fahndung.punkte; mach(T, ort.g); schritte(T, 3); const p = T.P.fahndung.punkte - p0, soll = SOLL.punkte[art] * SOLL.gesehen_mal;
    if (p !== soll) f.push(art + ' vor der Einheit: ' + p + ' Punkte statt ' + soll); let st = 0; for (let i = 0; i < SOLL.stufen.length; i++) if (T.P.fahndung.punkte >= SOLL.stufen[i]) st = i + 1; if (T.P.fahndung.stufe !== st) f.push(art + ': Stufe ' + T.P.fahndung.stufe + ' statt ' + st); })();
  pruef(PRUEF[2], f, 'ohne Meldung keine Fahndung; vor einer Einheit: Körperverletzung 2, Schüsse 4 Punkte (gesehen doppelt), Stufe danach');
})(); });

// ---------- R4 Polizei schießt ----------
versuch(3, () => { (() => {
  const f = [], P = SOLL.polizei;
  // eine Einheit d Meter vom Spieler in freier Linie (Gehweg), Zustand z
  const aufbau = (stufe, d, o = {}) => { const ein = []; const T = welt({ P: fakeP(stufe, ein) }); schritte(T, 30); let ok = null;
    for (const g of T.F.gehwege) { if (ok || g.l < 20 || Math.hypot(g.x - 1100, g.y - 1728) > 600) continue; for (let k = 0; k < 32 && !ok; k++) { const w = k * Math.PI / 16, x = g.x + d * Math.cos(w), y = g.y + d * Math.sin(w); if (T.N.frei(g.x, g.y, x, y) === !o.wand) ok = { g, x, y }; } }
    if (!ok) throw new Error('Fall leer: kein Ort für ' + d + ' m' + (o.wand ? ' mit Wand' : ''));
    const s = sp(T); s.x = ok.g.x; s.y = ok.g.y; ein.push({ id: o.art === 'sek' ? 'K1' : 'S1', art: o.art || 'streife', zustand: o.zustand || 'einsatz', x: ok.x, y: ok.y }); T.ein = ein; return T; };
  // erst ab Stufe 2; 30 m genau; 30,05 m nicht; Wand nicht; Zustand Streife nicht – je 10 s
  for (const [name, stufe, d, o, soll] of [['Stufe 1', 1, 10, {}, 0], ['Stufe 1, Zugriff', 1, 10, { zustand: 'zugriff' }, 0], ['Stufe 2, 30 m', 2, P.reich, {}, 1], ['30,05 m', 2, P.reich + 0.05, {}, 0], ['Wand', 2, 10, { wand: true }, 0], ['Zustand streife', 2, 10, { zustand: 'streife' }, 0]].concat(P.zustaende.map(z => ['Zustand ' + z, 2, 10, { zustand: z }, 1]))) (() => {
    const T = aufbau(stufe, d, o), z0 = T.R.z.polizei_schuesse; schritte(T, rd(10)); const n = T.R.z.polizei_schuesse - z0; if ((n > 0 ? 1 : 0) !== soll) f.push(name + ': ' + n + ' Schüsse in 10 s'); })();
  // Takt: erster Schuss genau einen Takt nach dem ersten Blick (eine Runde vorher keiner), dann je Takt (Streife und SEK)
  for (const art of ['streife', 'sek']) (() => { const W = P[art], T = aufbau(2, 10, { art }), z0 = T.R.z.polizei_schuesse; schritte(T, 1 + rd(W.takt) - 1); if (T.R.z.polizei_schuesse !== z0) f.push(art + ': Schuss vor dem Takt');
    schritte(T, 1); if (T.R.z.polizei_schuesse !== z0 + 1) f.push(art + ': kein Schuss nach genau einem Takt'); schritte(T, rd(W.takt) - 1); if (T.R.z.polizei_schuesse !== z0 + 1) f.push(art + ': zweiter Schuss zu früh'); schritte(T, 1); if (T.R.z.polizei_schuesse !== z0 + 2) f.push(art + ': zweiter Schuss fehlt'); })();
  // Trefferanteil und Schaden über Leben; Ereignis Feld für Feld
  for (const art of ['streife', 'sek']) (() => { const W = P[art], T = aufbau(2, 10, { art }); let tr = 0, n = 0; const e0 = T.ev.length;
    for (let k = 0; k < 300; k++) { const l0 = T.L.leben, z0 = T.R.z.polizei_schuesse; schritte(T, rd(W.takt)); if (T.R.z.polizei_schuesse > z0) { n++; const dl = l0 - T.L.leben; if (dl) { tr++; if (dl !== Math.min(W.schaden, l0)) f.push(art + ': Schaden ' + dl); } }
      if (T.L.krankenhaus || T.L.leben < 40) { T.L.krankenhaus = null; T.L.leben = SOLL.leben; T.Q.inventar.waffen.length = 0; } }
    if (n < 250 || Math.abs(tr / n - W.p) > 0.07) f.push(art + ': ' + tr + ' von ' + n + ' getroffen (Soll ' + W.p + ')'); MESS.push('Polizei ' + art + ': ' + Math.round(100 * tr / Math.max(1, n)) + ' % Treffer (Soll ' + Math.round(100 * W.p) + ' %)');
    schritte(T, 1); const E = evs(T, 'polizei_schuss', e0); const u = T.ein[0]; if (!E.length || !gleich(E[0].x, u.x) || !gleich(E[0].y, u.y) || E[0].reichweite !== P.ereignis_m || E[0].von !== 'polizei' || E[0].daten.einheit !== u.id || typeof E[0].daten.getroffen !== 'boolean') f.push(art + ': Ereignis ' + JSON.stringify(E[0])); })();
  // gesperrt (in jeder Runde, auch genau in der Runde des Schusses), im Auto, im Krankenhaus: kein Schaden
  for (const [name, an] of [['gewahrsam', T => { T.Q.gewahrsam = { bis: 1e12 }; }], ['drin', T => { T.Q.drin = { art: 'test' }; }], ['fahrgast', T => { T.fahrgast.fahrt = { test: 1 }; }], ['auto', T => { T.auto = { id: 'A1' }; }]]) (() => {
    const T = aufbau(2, 10), W = P.streife; schritte(T, 1 + rd(W.takt) - 1); an(T); const l0 = T.L.leben, z0 = T.R.z.polizei_schuesse; schritte(T, 3 * rd(W.takt)); if (T.L.leben !== l0 || T.R.z.polizei_schuesse !== z0) f.push(name + ': Polizei schießt (' + (T.R.z.polizei_schuesse - z0) + ')'); })();
  (() => { const T = aufbau(2, 10); T.L.schaden(99, 'entwickler'); let n = 0; for (let k = 0; k < 20 && !T.L.krankenhaus; k++) schritte(T, rd(P.streife.takt)); if (!T.L.krankenhaus) { f.push('Fall leer: nicht tot'); return; } const z0 = T.R.z.polizei_schuesse; schritte(T, 3 * rd(P.streife.takt)); if (T.R.z.polizei_schuesse !== z0) f.push('Polizei schießt auf den Toten'); n++; })();
  // die Einheit fährt aus der Reichweite und wieder hinein: neu zielen (wieder erst nach einem Takt)
  (() => { const T = aufbau(2, 10), W = P.streife, u = T.ein[0], x = u.x; schritte(T, 1 + rd(W.takt)); const z0 = T.R.z.polizei_schuesse; u.x += 100; schritte(T, 2); u.x = x; schritte(T, rd(W.takt)); if (T.R.z.polizei_schuesse !== z0) f.push('nach dem Wiederkommen ohne Zielen geschossen'); schritte(T, 1); if (T.R.z.polizei_schuesse !== z0 + 1) f.push('nach dem Wiederkommen kein Schuss'); })();
  pruef(PRUEF[3], f, 'nicht unter Stufe 2; 30 m genau, 30,05 m nicht; Wand; Zustände (einsatz, sucht, steht, zugriff ja, streife nein); Takt genau (Streife, SEK); Trefferanteil 0,4 / 0,6 und Schaden 15 / 25; Ereignis; gesperrt, Auto, tot nicht; neu zielen');
})(); });

// ---------- R5 Langlauf ----------
versuch(4, () => { (() => {
  const f = [];
  const T = welt({ saat: 9, leute: 1.5, dichte: 0.5 }), K = T.K, S = T.S, R = T.R; let fehler = 0, tode = 0, unter = 0, hoch = 0; schritte(T, 300); S.gib('pistole', 6);
  const anv = r => { const s = sp(T); let b = null, bd = r; for (const m of T.F.leute) { const X = K.stand(m); if (X && X.lage === 'tot') continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd && T.N.frei(s.x, s.y, q.x, q.y)) { bd = d; b = m; } }
    if (!b) { let c = null, cd = 150; for (const m of T.F.leute) { const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < cd) { cd = d; c = m; } } if (c && ran(T, c, 2) !== null) return c; return null; } const q = T.F.lage(b); s.blick = Math.atan2(q.y - s.y, q.x - s.x); return b; };
  for (let s = 0; s < 240; s++) {
    if (T.L.krankenhaus) { tode++; T.W.uhr.t = Math.max(T.W.uhr.t, T.L.krankenhaus.bis); schritte(T, 2); const q = sp(T); q.x = 1100.5; q.y = 1728.7; schritte(T, 150); S.gib('pistole', 4); }
    const m = anv(20); if (m) { if (s % 4 === 3) { S.waehle('pistole'); S.schiesse(); } else { S.waehle('faust'); ran(T, m, 1.0); K.schlag(); } }
    const z0 = R.z.polizei_schuesse, st = T.P.fahndung.stufe;
    for (let k = 0; k < 30; k++) { const a = R.z.polizei_schuesse, b = T.P.fahndung.stufe; T.W.schritt(); hoch = Math.max(hoch, T.P.fahndung.stufe); if (R.z.polizei_schuesse > a && b < SOLL.polizei.ab_stufe && T.P.fahndung.stufe < SOLL.polizei.ab_stufe) unter++; }
    if (s % 10 === 0) for (const [k, v] of [...Object.entries(K.pruefe()), ...Object.entries(S.pruefe()), ...Object.entries(R.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 8) f.push('Sekunde ' + s + ': ' + k + ' = ' + v); }
    if (S.munition('pistole').mag + S.munition('pistole').vorrat === 0) S.gib('pistole', 2);
  }
  const z = R.z; if (!z.koerperverletzung || !z.schuesse || !(T.N.zeugen.length > 5) || !hoch) f.push('Fall leer: ' + JSON.stringify(z) + ', Zeugen ' + T.N.zeugen.length + ', höchste Stufe ' + hoch);
  if (unter) f.push(unter + ' Polizeischüsse unter Stufe 2'); if (fehler) f.push(fehler + ' Fehler der Selbstprüfungen');
  MESS.push('Langlauf 4 echte Minuten am Markt: Körperverletzungen ' + z.koerperverletzung + ', Schüsse ' + z.schuesse + ', Tötungen ' + z.toetung + ', Zeugen ' + T.N.zeugen.length + ', höchste Stufe ' + hoch + ', am Ende Stufe ' + T.P.fahndung.stufe + ' (' + T.P.fahndung.punkte + ' Punkte), Polizeischüsse ' + z.polizei_schuesse + ' (Treffer ' + z.polizei_treffer + '), Tode ' + tode);
  pruef(PRUEF[4], f, 'Kampf am Markt 4 echte Minuten: Taten, Zeugen, Fahndung; keine Polizeischüsse unter Stufe 2; Selbstprüfungen und Geld ohne Fehler');
})(); });

// ---------- R6 Gleichlauf, Zustand, Tabellen ----------
versuch(5, () => { (() => {
  const f = [];
  // ohne Kampf laufen alle anderen Systeme mit und ohne Kampfreaktion gleich
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5 }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneKR: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'kampfreaktion' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Kampfreaktion anders'); }
    if (n < 8) f.push('Fall leer: ' + n + ' Systeme'); })();
  // Prüfsumme zweimal gleich und jedes Feld im Zustand
  (() => { const lauf = () => { const T = welt({ ohneLeben: true }), m = stell(T); schritte(T, 30); faust(T, m); T.S.gib('pistole'); T.S.waehle('pistole'); T.S.schiesse(); schritte(T, 60); return T.W.pruefsumme(); }; if (lauf() !== lauf()) f.push('Prüfsumme nicht gleich'); })();
  (() => { const ein = [], T = welt({ P: fakeP(2, ein) }), R = T.R, m = stell(T); schritte(T, 30); faust(T, m); T.S.gib('pistole'); T.S.waehle('pistole'); T.S.schiesse(); const s = sp(T); let w = null; for (let k = 0; k < 32 && w === null; k++) { const a = k * Math.PI / 16; if (T.N.frei(s.x, s.y, s.x + 5 * Math.cos(a), s.y + 5 * Math.sin(a))) w = a; }
    ein.push({ id: 'S7', art: 'streife', zustand: 'einsatz', x: s.x + 5 * Math.cos(w), y: s.y + 5 * Math.sin(w) }); schritte(T, 3);
    if (!R.kv.size || !R.ziel.size) { f.push('Fall leer: Zustand ohne Opfer oder Ziel'); return; } const z0 = JSON.stringify(R.zustand()), p0 = T.W.pruefsumme(), ko = [...R.kv.keys()][0], ki = [...R.ziel.keys()][0];
    for (const [name, an] of [['echte Zeit', () => { R.echt += 0.1; return () => R.echt -= 0.1; }], ['letzter Schuss', () => { R.salve += 0.1; return () => R.salve -= 0.1; }], ['Opfer-Zeit', () => { const v = R.kv.get(ko); R.kv.set(ko, v + 1); return () => R.kv.set(ko, v); }],
      ['letzte Schüsse-Meldung', () => { R.salve_m += 0.1; return () => R.salve_m -= 0.1; }], ['Ort der Schüsse x', () => { R.salve_x += 1; return () => R.salve_x -= 1; }], ['Ort der Schüsse y', () => { R.salve_y += 1; return () => R.salve_y -= 1; }],
      ['Gefahr-Tat', () => { R.gefahr.set(987654, 1); return () => R.gefahr.delete(987654); }], ['Ziel-Nummer', () => { const v = R.ziel.get(ki); R.ziel.delete(ki); R.ziel.set('S98', v); return () => { R.ziel.delete('S98'); R.ziel.set(ki, v); }; }],
      ['Opfer', () => { R.kv.set(999999, 1); return () => R.kv.delete(999999); }], ['Ziel-Zeit', () => { const v = R.ziel.get(ki); R.ziel.set(ki, v + 1); return () => R.ziel.set(ki, v); }], ['Ziel', () => { R.ziel.set('S99', 1); return () => R.ziel.delete('S99'); }],
      ['wartende Ereignisse', () => { R.warte.push({ art: 'x' }); return () => R.warte.pop(); }]]) { const z = an(), z1 = JSON.stringify(R.zustand()), p1 = T.W.pruefsumme(); z(); if (z1 === z0 || p1 === p0) f.push('Zustand ohne ' + name); } })();
  // Tabellen: alte Tabellen von NPC I, Polizei I und NPC II plus genau die neuen Einträge (v21–v24)
  (() => { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kr-alt-')), alt = d => { const z = path.join(tmp, path.basename(d)); fs.writeFileSync(z, cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 })); return require(z); };
    const nA = alt('src/k3/npc.js'), pA = alt('src/k3/polizei.js'), mA = alt('src/k3/npc2.js'), soll_n = Object.assign({}, SOLL.arten, nA.ARTEN, { verdaechtig: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' }, vermummt: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' }, verdaechtiges_verhalten: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' } });   // + die Arten des Pakets C8 (Lauf 6, 29.11.; Bauzettel bauzettel-inventar-ab.md) und C10 (Lauf 10, 30.11.; bauzettel-ermittlung-ab.md)
    if (JSON.stringify(Object.keys(N3.ARTEN).sort()) !== JSON.stringify(Object.keys(soll_n).sort()) || Object.keys(soll_n).some(k => JSON.stringify(N3.ARTEN[k]) !== JSON.stringify(soll_n[k]))) f.push('src/k3/npc.js: ARTEN von NPC I anders als alt + 4 neue (geändert)');   // AUSBAU-GESAMT: mit Dateipfad – byte-gleich mit dem Gesamtstand gilt die Tabelle des Gesamtstands (test/k3-stand-gesamt.cjs)
    const pS = JSON.parse(JSON.stringify(pA.REGELN)); Object.assign(pS.schwere, SOLL.punkte, { verdaechtig: 0, vermummt: 0, verdaechtiges_verhalten: 0, kontrolle_entzogen: 1 }); /* + Paket C8 (Lauf 6, 29.11.; vermummt 0 seit Fassung 4, Lauf 8 – Projektinhaber 29.11., 21:4x) und C10 (Lauf 10) */ if (JSON.stringify(P3.REGELN) !== JSON.stringify(pS)) f.push('REGELN von Polizei I anders als alt + 3 Punkte');
    const mS = JSON.parse(JSON.stringify(mA.REGELN || mA.Npc2 && mA.Npc2.REGELN || {})); if (mS.taeter_spieler) { mS.taeter_spieler.push(...Object.keys(SOLL.npc2_schwere)); Object.assign(mS.schwere, SOLL.npc2_schwere); }
    const mN = M2.REGELN || (M2.Npc2 && M2.Npc2.REGELN); if (!mN || JSON.stringify(mN) !== JSON.stringify(mS)) f.push('REGELN von NPC II anders als alt + 3 Taten'); })();
  // Tabellen: die drei Arten in NPC I, die Punkte in Polizei I
  for (const [a, w] of Object.entries(SOLL.arten)) { const A = N3.ARTEN[a]; if (!A || A.hoeren !== w.hoeren || A.sehen !== w.sehen || A.schwere !== w.schwere || A.klasse !== w.klasse) f.push('NPC I Art ' + a + ': ' + JSON.stringify(A)); if (P3.REGELN.schwere[a] !== SOLL.punkte[a]) f.push('Polizei I Punkte ' + a + ': ' + P3.REGELN.schwere[a]); }
  // bestehende Kerne unverändert; in npc.js und polizei.js nur der Block AUSBAU-C
  (() => { let n = 0, da = true; try { cp.execSync('git cat-file -t ' + SOLL.alt, { cwd: ROOT, stdio: 'pipe' }); } catch (e) { da = false; } if (!da) { f.push('Vergleichs-Commit fehlt im Klon'); return; }
    const alt = d => cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }).toString();
    for (const d of SOLL.unberuehrt) { n++; if (crypto.createHash('sha1').update(alt(d)).digest('hex') !== crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex')) f.push(d + ' geändert'); }
    for (const d of SOLL.nur_block) { n++; const neu = fs.readFileSync(path.join(ROOT, d), 'utf8').replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, ''); if (neu !== alt(d)) f.push(d + ': mehr geändert als der Block AUSBAU-C'); }
    MESS.push(n + ' Dateien geprüft (davon ' + SOLL.nur_block.length + ' nur mit Block AUSBAU-C)'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(PRUEF[5], f, 'alle Systeme ohne Kampf gleich; Prüfsumme zweimal gleich; 7 Felder im Zustand; Tabellen in NPC I und Polizei I; Kerne unverändert, npc.js, polizei.js und npc2.js nur mit Block AUSBAU-C');
})(); });

// ---------- R7 Befunde des zweiten Prüfers (Lauf 4; Bauzettel Abschnitt 6) ----------
versuch(6, () => { (() => {
  const f = [], P = SOLL.polizei;
  const aufbau = (stufe, d, o = {}) => { const ein = []; const T = welt({ P: fakeP(stufe, ein, o) }); schritte(T, 30); let ok = null;
    for (const g of T.F.gehwege) { if (ok || g.l < 20 || Math.hypot(g.x - 1100, g.y - 1728) > 600) continue; for (let k = 0; k < 32 && !ok; k++) { const w = (k + (o.dreh || 0)) * Math.PI / 16, x = g.x + d * Math.cos(w), y = g.y + d * Math.sin(w); if (T.N.frei(g.x, g.y, x, y) === !o.wand && (!o.diagonal || k % 8 === 2)) ok = { g, x, y, w }; } }
    if (!ok) throw new Error('Fall leer: kein Ort für ' + d + ' m'); const s = sp(T); s.x = ok.g.x; s.y = ok.g.y; ein.push({ id: o.id || 'S1', art: o.art || 'streife', zustand: o.zustand || 'einsatz', x: ok.x, y: ok.y }); T.ein = ein; T.ok = ok; if (o.ort) T.R.P.fahndung.ort = { x: s.x + 900, y: s.y, t: 0 }; return T; };
  // Befund 1, 9: das Ziel der Schüsse ist kein Zeuge; wer liegt oder tot ist, meldet nicht
  (() => { const T = welt(); T.S.gib('pistole'); T.S.waehle('pistole'); const m = stell(T, { v: 0 }); ran(T, m, 5); const e0 = T.ev.length, z0 = T.N.zeugen.length, r = T.S.schiesse(); schritte(T, 3);
    const E = evs(T, 'schuesse', e0); if (!r.ziel || E.length !== 1 || E[0].daten.opfer !== m.nr) f.push('Schüsse ohne Opfer: ' + JSON.stringify(E.map(e => e.daten))); if (T.N.zeugen.slice(z0).some(z => z.nr === m.nr && z.art === 'schuesse')) f.push('Ziel ist Zeuge der Schüsse'); })();
  (() => { const T = welt({ ohneLeben: true }); let n = 0, meld = 0;
    for (let k = 0; k < 20; k++) { const g = T.F.gehwege.filter(q => q.l >= 40 && Math.hypot(q.x - 1100, q.y - 1728) < 600)[k]; if (!g) break; const w = stell(T, { kante: g.i, s: 5, v: 0, fern: true, angst: 0, jaehzorn: 0, gesetz: 100 }), m = stell(T, { kante: g.i, s: 15, fern: true });
      T.K.verletze(w, 100, { art: 'stich' }); if (!T.K.liegt(w)) continue; schritte(T, 2); const z0 = T.N.zeugen.length; faust(T, m); schritte(T, 3); const Z = T.N.zeugen.slice(z0).find(z => z.nr === w.nr); if (Z) { n++; if (Z.will_melden) meld++; }
      T.F.entferne(w, 'test'); T.F.entferne(m, 'test'); schritte(T, 1); }
    if (n < 10) f.push('Fall leer: ' + n + ' liegende Zeugen'); if (meld) f.push(meld + ' liegende Zeugen melden'); })();
  // Befund 3: zu Schüssen geht keiner hin (Jähzornige fliehen statt sich einzumischen); Befund 5: Polizeischüsse sind eine Gefahr
  (() => { const T = welt(); T.S.gib('pistole', 4); T.S.waehle('pistole'); let n = 0, ein = 0;
    for (let k = 0; k < 24; k++) { const g = T.F.gehwege.filter(q => q.l >= 30 && Math.hypot(q.x - 1100, q.y - 1728) < 600)[k]; if (!g) break; const w = stell(T, { kante: g.i, s: 5, v: 0, fern: true, angst: 0, jaehzorn: 100, gesetz: 0 }), q = T.F.lage(w), s = sp(T); s.x = q.x + 15; s.y = q.y; s.blick = 0;
      T.R.salve = -Infinity; T.R.salve_m = -Infinity; schritte(T, 1); T.S.schiesse(); schritte(T, 4); const r = T.N.r.get(w.nr); if (r) { n++; if (r.art === 'einmischen') ein++; } T.F.entferne(w, 'test'); schritte(T, rd(0.6)); }
    if (n < 5) f.push('Fall leer: ' + n + ' Reaktionen auf Schüsse'); if (ein) f.push(ein + ' von ' + n + ' gehen auf den Schützen zu'); })();
  (() => { const T = aufbau(2, 10), w = stell(T, { v: 0, fern: true, angst: 100, jaehzorn: 0 }), q = T.F.lage(w); const u = T.ein[0]; u.x = q.x + 20; u.y = q.y; const s = sp(T); s.x = q.x + 25; s.y = q.y;
    const z0 = T.R.z.polizei_schuesse; for (let k = 0; k < 4 && !T.N.r.has(w.nr); k++) schritte(T, rd(P.streife.takt)); if (T.R.z.polizei_schuesse === z0) { f.push('Fall leer: Polizei schießt nicht'); return; } const r = T.N.r.get(w.nr); if (!r || r.art === 'einmischen') f.push('auf Polizeischüsse keine Reaktion: ' + JSON.stringify(r && r.art)); })();
  // Befund 4: Schießerei alle 20 s neu und beim Ortswechsel über 30 m; Prügelei alle 20 s neu
  (() => { const T = welt(); T.S.gib('mp', 6); T.S.waehle('mp'); sp(T).x += 300; const e0 = T.ev.length; for (let k = 0; k < rd(SOLL.neu_s) / 15 + 1; k++) { T.S.schiesse(); schritte(T, 15); } schritte(T, 2); const n1 = evs(T, 'schuesse', e0).length; if (n1 !== 2) f.push('Dauerfeuer 20,5 s: ' + n1 + ' Taten statt 2');
    const e1 = T.ev.length; sp(T).x += SOLL.neu_m + 0.5; schritte(T, 15); T.S.schiesse(); schritte(T, 2); if (evs(T, 'schuesse', e1).length !== 1) f.push('Ortswechsel um 30,5 m: keine neue Tat');
    const e2 = T.ev.length; sp(T).x += SOLL.neu_m; schritte(T, 15); T.S.schiesse(); schritte(T, 2); if (evs(T, 'schuesse', e2).length !== 0) f.push('Ortswechsel um genau 30 m: neue Tat');
    const e3 = T.ev.length; sp(T).x -= 0.5; schritte(T, 15); T.S.schiesse(); schritte(T, 2); if (evs(T, 'schuesse', e3).length !== 0) f.push('Ortswechsel um 29,5 m vom gemeldeten Ort: neue Tat'); })();
  (() => { const T = welt({ ohneLeben: true }), m = stell(T); schritte(T, 30); const e0 = T.ev.length; for (let k = 0; k < 3; k++) { faust(T, m); schritte(T, rd(SOLL.neu_s) / 2); } schritte(T, 2); const n = evs(T, 'koerperverletzung', e0).length; if (n !== 2) f.push('Schläge alle 10 s über 20 s: ' + n + ' Taten statt 2'); })();
  // v10, v17: jede Tötung eine Tat; dasselbe Opfer mit zwei Waffen eine Körperverletzung
  (() => { const T = welt(); T.S.gib('sniper', 2); T.S.waehle('sniper'); const e0 = T.ev.length; for (let k = 0; k < 2; k++) { const m = stell(T); ran(T, m, 5); T.S.schiesse(); schritte(T, rd(1.4) + 1); } schritte(T, 2); if (evs(T, 'toetung', e0).length !== 2) f.push('zwei Tote: ' + evs(T, 'toetung', e0).length + ' Tötungen'); })();
  (() => { const T = welt({ ohneLeben: true }), m = stell(T); schritte(T, 30); T.K.nimm('messer'); const e0 = T.ev.length; faust(T, m); schritte(T, 10); T.K.waehle('messer'); ran(T, m, 1); T.K.schlag(); schritte(T, 3); if (evs(T, 'koerperverletzung', e0).length !== 1) f.push('Faust und Messer an einem: ' + evs(T, 'koerperverletzung', e0).length); })();
  // Befund 2: nur wenn die Polizei dich gerade erkannt hat (genau 60 Spielsekunden ja, 61 nein); v11: der bekannte Ort zählt nicht, nur wo du bist
  for (const [name, alt, soll] of [['erkannt vor 60 s', 60, 1], ['erkannt vor 61 s', 61, 0]]) (() => { const ein = []; let T = null; T = welt({ P: X => { const q = fakeP(2, ein)(X); return q; } }); schritte(T, 30);
    const s = sp(T); let w = null; for (let k = 0; k < 32 && w === null; k++) { const a = k * Math.PI / 16; if (T.N.frei(s.x, s.y, s.x + 10 * Math.cos(a), s.y + 10 * Math.sin(a))) w = a; } ein.push({ id: 'S1', art: 'streife', zustand: 'einsatz', x: s.x + 10 * Math.cos(w), y: s.y + 10 * Math.sin(w) });
    const F = T.R.P.fahndung, z0 = T.R.z.polizei_schuesse, ds = K3.SCHRITT * T.W.uhr.tempo; for (let k = 0; k < rd(4); k++) { F.gesehen_t = T.W.uhr.t + ds - alt; T.W.schritt(); } if ((T.R.z.polizei_schuesse > z0 ? 1 : 0) !== soll) f.push(name + ': ' + (T.R.z.polizei_schuesse - z0) + ' Schüsse'); })();
  (() => { const T = aufbau(2, 10, { ort: true }), z0 = T.R.z.polizei_schuesse; schritte(T, rd(4)); if (T.R.z.polizei_schuesse === z0) f.push('mit fernem bekanntem Ort keine Schüsse'); })();
  // Befund 7: höchstens zwei Einheiten zugleich (die nächsten); v16: Takt je Einheit
  (() => { const T = aufbau(2, 10), s = sp(T), o = T.ok; for (const [id, d] of [['S2', 12], ['S3', 14]]) T.ein.push({ id, art: 'streife', zustand: 'einsatz', x: s.x + d * Math.cos(o.w), y: s.y + d * Math.sin(o.w) });
    const e0 = T.ev.length; schritte(T, rd(10)); const wer = new Set(evs(T, 'polizei_schuss', e0).map(e => e.daten.einheit)); if (wer.size !== SOLL.polizei.zugleich || wer.has('S3')) f.push('zugleich: ' + [...wer]); })();
  (() => { const T = aufbau(2, 10), s = sp(T), o = T.ok; schritte(T, rd(0.5)); T.ein.push({ id: 'S2', art: 'streife', zustand: 'einsatz', x: s.x + 11 * Math.cos(o.w), y: s.y + 11 * Math.sin(o.w) }); const e0 = T.ev.length; schritte(T, rd(3) + 3);
    const E = evs(T, 'polizei_schuss', e0), a = E.filter(e => e.daten.einheit === 'S1').length, b = E.filter(e => e.daten.einheit === 'S2').length; if (a !== 2 || b !== 2) f.push('Takt je Einheit: S1 ' + a + ', S2 ' + b + ' Schüsse in 3 s'); })();
  // Sperre wie Streife (v4, v5); SEK 30 m und Wand (v18, v19); Wand nah (v12); diagonal (v13)
  (() => { const T = aufbau(2, 10, { art: 'sperre', id: 'P1', zustand: 'steht' }); let tr = 0, n = 0; for (let k = 0; k < 200; k++) { const l0 = T.L.leben, z0 = T.R.z.polizei_schuesse; schritte(T, rd(P.streife.takt)); if (T.R.z.polizei_schuesse > z0) { n++; const dl = l0 - T.L.leben; if (dl) { tr++; if (dl !== Math.min(P.streife.schaden, l0)) f.push('Sperre Schaden ' + dl); } } if (T.L.leben < 40 || T.L.krankenhaus) { T.L.krankenhaus = null; T.L.leben = SOLL.leben; T.Q.inventar.waffen.length = 0; } }
    if (n < 150 || Math.abs(tr / n - P.streife.p) > 0.08) f.push('Sperre: ' + tr + ' von ' + n); })();
  for (const [name, d, o] of [['SEK auf 30,05 m', P.reich + 0.05, { art: 'sek', id: 'K1' }], ['SEK hinter der Wand', 10, { art: 'sek', id: 'K1', wand: true }], ['Wand in 5 m', 5, { wand: true }]]) (() => { const T = aufbau(2, d, o), z0 = T.R.z.polizei_schuesse; schritte(T, rd(6)); if (T.R.z.polizei_schuesse !== z0) f.push(name + ': geschossen'); })();
  (() => { const T = aufbau(2, P.reich, { diagonal: true }); const s = sp(T), u = T.ein[0]; const z0 = T.R.z.polizei_schuesse; schritte(T, rd(3)); if (T.R.z.polizei_schuesse === z0) f.push('diagonal 30 m: kein Schuss');
    const dx = (u.x - s.x) / P.reich, dy = (u.y - s.y) / P.reich; u.x = s.x + dx * (P.reich + 1); u.y = s.y + dy * (P.reich + 1); const z1 = T.R.z.polizei_schuesse; schritte(T, rd(4)); if (T.R.z.polizei_schuesse !== z1) f.push('diagonal 31 m: geschossen'); })();
  // v6: Trefferchance hängt nicht vom Abstand ab (auf 29 m 0,4); v7, v8: jeder Schuss ein Ereignis, „getroffen“ wie der Schaden; v1: Dauer; v2: Schaden von der Polizei
  (() => { const T = aufbau(2, 29); const e0 = T.ev.length, z0 = T.R.z.polizei_schuesse;
    for (let k = 0; k < 250; k++) { schritte(T, rd(P.streife.takt)); if (T.L.leben < 40 || T.L.krankenhaus) { T.L.krankenhaus = null; T.L.leben = SOLL.leben; } }
    schritte(T, 2); const E = evs(T, 'polizei_schuss', e0), V = evs(T, 'spieler_verletzt', e0).filter(e => e.daten.art === 'schuss'), n = T.R.z.polizei_schuesse - z0, tr = E.filter(e => e.daten.getroffen === true).length;
    if (n < 200 || Math.abs(tr / n - P.streife.p) > 0.08) f.push('auf 29 m: ' + tr + ' von ' + n); if (E.length !== n || V.length !== tr || E.some(e => e.dauer !== P.dauer)) f.push('Ereignisse: ' + E.length + ' Schüsse, ' + tr + ' getroffen, ' + V.length + ' Schäden, ' + n + ' gezählt');
    if (!V.length || V.some(e => e.daten.von !== 'polizei')) f.push('Schaden nicht von der Polizei: ' + JSON.stringify(V.slice(0, 2).map(e => e.daten))); })();
  // v9: nach dem Auto neu zielen
  (() => { const T = aufbau(2, 10); schritte(T, 1 + rd(P.streife.takt)); T.auto = { id: 'A1' }; schritte(T, 3); T.auto = null; const z0 = T.R.z.polizei_schuesse; schritte(T, rd(P.streife.takt) - 1); if (T.R.z.polizei_schuesse !== z0) f.push('nach dem Aussteigen ohne Zielen'); schritte(T, 2); if (T.R.z.polizei_schuesse !== z0 + 1) f.push('nach dem Aussteigen kein Schuss'); })();
  // v14: die Polizei würfelt nicht im Strang von Polizei I (echte Polizei I, Stufe 2 durch eine gesehene Tötung)
  (() => { const T = welt(); polizei_weg(T); schritte(T, 30); const s = sp(T), u = T.P.einheiten[0], z = T.P.punkt_bei(s.x, s.y), q = T.P.punkt(z.r, z.d); if (Math.hypot(q[0] - s.x, q[1] - s.y) > 25 || !T.N.frei(q[0], q[1], s.x, s.y)) { s.x = q[0] + 3; s.y = q[1]; }
    T.P.stelle(u, z.r, z.d); u.zustand = 'steht'; const Tt = T.P.tat({ nr: 'pr1', art: 'toetung', x: s.x, y: s.y, daten: {} }); if (!Tt.gemeldet) T.P.meldung(Tt, 'polizei', true, u.id); T.P.fahndung.gesehen_t = T.W.uhr.t;
    if (T.P.fahndung.stufe < 2) { f.push('Fall leer: Stufe ' + T.P.fahndung.stufe + ' nach gesehener Tötung'); return; } T.R.ziel.set(u.id, T.R.echt); const zf = JSON.stringify(T.P.zufall || null), z0 = T.R.z.polizei_schuesse; T.R.polizei();
    if (T.R.z.polizei_schuesse !== z0 + 1) f.push('echte Polizei I: kein Schuss (' + u.zustand + ', ' + Math.round(Math.hypot(T.P.lage(u).x - s.x, T.P.lage(u).y - s.y)) + ' m)'); if (JSON.stringify(T.P.zufall || null) !== zf) f.push('Kampfreaktion würfelt im Strang von Polizei I'); })();
  // Befund 13: abgelehnte Meldung zählt nicht – nur die Meldung der Tat wird abgelehnt (der Schlag selbst kommt an), danach geht dieselbe Tat wieder
  (() => { const T = welt({ ohneLeben: true }), m = stell(T); schritte(T, 30); const E = T.W.ereignisse, m0 = E.melde.bind(E); let abgelehnt = 0;
    E.melde = (art, e) => (art === 'koerperverletzung' ? (abgelehnt++, null) : m0(art, e)); const z0 = T.R.z.koerperverletzung; faust(T, m); schritte(T, 2); E.melde = m0;
    if (!abgelehnt) { f.push('Fall leer: keine Meldung abgelehnt'); return; } if (T.R.z.koerperverletzung !== z0) f.push('Tat gezählt, obwohl nicht gemeldet');
    schritte(T, rd(0.5)); const e0 = T.ev.length; faust(T, m); schritte(T, 2); if (evs(T, 'koerperverletzung', e0).length !== 1) f.push('nach der Ablehnung keine neue Meldung'); })();
  // Gegenproben Lauf 4: Tötung allein (ohne Schüsse, etwa später mit dem Messer) ist eine Gefahr – wer sich einmischen will, flieht; bei einer Körperverletzung mischt er sich ein, auch wenn anderswo (2 km) gerade eine Gefahr gilt
  for (const [art, gefahr] of [['toetung', true], ['koerperverletzung', false]]) (() => { const T = welt({ ohneLeben: true }); let n = 0, ein = 0, fl = 0;
    for (let k = 0; k < 16; k++) { const g = T.F.gehwege.filter(q => q.l >= 30 && Math.hypot(q.x - 1100, q.y - 1728) < 600)[k]; if (!g) break; const w = stell(T, { kante: g.i, s: 5, v: 0, fern: true, angst: 0, jaehzorn: 100, gesetz: 0 }), q = T.F.lage(w);
      let ok = null; for (let a = 0; a < 32 && !ok; a++) { const x = q.x + 8 * Math.cos(a * Math.PI / 16), y = q.y + 8 * Math.sin(a * Math.PI / 16); if (T.N.frei(x, y, q.x, q.y)) ok = [x, y]; } if (!ok) { T.F.entferne(w, 'test'); continue; }
      const s = sp(T); s.x = ok[0] + 300; s.y = ok[1]; if (!gefahr) T.R.tat('toetung', ok[0] + 2000, ok[1], { opfer: -1 }); T.R.tat(art, ok[0], ok[1], { opfer: -1 }); schritte(T, 4); const r = T.N.r.get(w.nr); if (r) { n++; if (r.art === 'einmischen') ein++; if (r.art === 'fliehen') fl++; } T.F.entferne(w, 'test'); schritte(T, rd(1)); }
    if (n < 5) f.push(art + ' allein: Fall leer, ' + n + ' Reaktionen'); else if (gefahr ? (ein || !fl) : !ein) f.push(art + ' allein: ' + ein + ' mischen sich ein, ' + fl + ' fliehen von ' + n); })();
  // die Hülle um „schweigt“ ruft NPC II weiter: wer bei NPC II schweigt, schweigt auch mit der Kampfreaktion; wer steht und nicht schweigt, meldet
  (() => { const T = welt(), m = stell(T, { v: 0 }), o = stell(T, { v: 0 }); schritte(T, 2); const r = T.N2.befoerdere(m, 'geschlagen'); if (!r) { f.push('Fall leer: NPC II befördert nicht'); return; } T.N2.stumm(m.nr, r, 7);
    if (T.N.o.schweigt(m) !== true) f.push('wer bei NPC II schweigt, meldet mit der Kampfreaktion'); if (T.N.o.schweigt(o)) f.push('ein Stehender schweigt ohne Grund'); })();
  // eine Einheit ohne Lage schießt nicht; bei gleichem Abstand die kleineren Kennungen (S1, S2 vor S3)
  (() => { const T = aufbau(2, 10); T.ein.push({ id: 'S0', art: 'streife', zustand: 'einsatz' }); const e0 = T.ev.length; schritte(T, rd(4)); const wer = new Set(evs(T, 'polizei_schuss', e0).map(e => e.daten.einheit));
    if (!wer.has('S1')) f.push('ohne Lage: Fall leer'); if (wer.has('S0')) f.push('Einheit ohne Lage schießt'); })();
  (() => { const T = aufbau(2, 10), s = sp(T), u = T.ein[0], d = Math.hypot(u.x - s.x, u.y - s.y), a0 = Math.atan2(u.y - s.y, u.x - s.x); let n = 0;
    for (let k = 1; k < 64 && n < 2; k++) { const a = a0 + k * Math.PI / 32, x = s.x + d * Math.cos(a), y = s.y + d * Math.sin(a); if (T.N.frei(s.x, s.y, x, y) && T.N.frei(x, y, s.x, s.y)) { T.ein.push({ id: n ? 'S0' : 'S3', art: 'streife', zustand: 'einsatz', x, y }); n++; } }
    if (n < 2) { f.push('gleicher Abstand: Fall leer'); return; } const e0 = T.ev.length; schritte(T, rd(4)); const wer = [...new Set(evs(T, 'polizei_schuss', e0).map(e => e.daten.einheit))].sort().join();
    if (wer !== 'S0,S1') f.push('gleicher Abstand: ' + wer + ' statt S0,S1'); })();
  // Treffer gezählt wie der Schaden; nach dem tödlichen Treffer schießt in derselben Runde keine zweite Einheit
  (() => { const T = aufbau(2, 10); let tr = 0; for (let k = 0; k < 60; k++) { const l = T.L.leben; schritte(T, rd(P.streife.takt)); if (T.L.leben < l) tr++; if (T.L.leben < 40) T.L.leben = SOLL.leben; }
    if (!tr) f.push('Treffer: Fall leer'); if (T.R.z.polizei_treffer !== tr) f.push('Treffer gezählt ' + T.R.z.polizei_treffer + ', Schäden ' + tr); })();
  (() => { const ein = [], T = welt({ P: fakeP(2, ein), regeln: { polizei: Object.assign({}, KR.REGELN.polizei, { streife: Object.assign({}, KR.REGELN.polizei.streife, { p: 1 }) }) } }); schritte(T, 30); const s = sp(T); let n = 0;
    for (let k = 0; k < 64 && n < 2; k++) { const a = k * Math.PI / 32, x = s.x + 10 * Math.cos(a), y = s.y + 10 * Math.sin(a); if (T.N.frei(s.x, s.y, x, y) && T.N.frei(x, y, s.x, s.y)) { ein.push({ id: 'S' + (n + 1), art: 'streife', zustand: 'einsatz', x, y }); n++; k += 4; } }
    if (n < 2) { f.push('Tod: Fall leer'); return; } T.L.leben = P.streife.schaden; const z0 = T.R.z.polizei_schuesse; for (let k = 0; k < rd(P.streife.takt) + 2 && !T.L.krankenhaus; k++) T.W.schritt();
    if (!T.L.krankenhaus) { f.push('Tod: nicht gestorben'); return; } if (T.R.z.polizei_schuesse !== z0 + 1) f.push('nach dem tödlichen Treffer weitere Schüsse: ' + (T.R.z.polizei_schuesse - z0)); })();
  // Selbstprüfung: ein Ziel ohne Einheit wird gemeldet; Zustand mit der Zeit einer Gefahr und mit jedem Zähler
  (() => { const T = aufbau(2, 10); schritte(T, 3); T.R.ziel.set('S77', 0); if (T.R.pruefe().ziel_ohne_einheit !== 1) f.push('Selbstprüfung: Ziel ohne Einheit nicht gemeldet'); T.R.ziel.delete('S77');
    T.R.gefahr.set(555, 1); const z0 = JSON.stringify(T.R.zustand()); T.R.gefahr.set(555, 2); if (JSON.stringify(T.R.zustand()) === z0) f.push('Zustand ohne Zeit der Gefahr'); T.R.gefahr.delete(555);
    for (const k of Object.keys(T.R.z)) { const z1 = JSON.stringify(T.R.zustand()); T.R.z[k]++; if (JSON.stringify(T.R.zustand()) === z1) f.push('Zustand ohne Zähler ' + k); T.R.z[k]--; } })();
  // Probelauf: derselbe Ablauf mit dem Kern des Stands (src/k3/kampfreaktion.js) – im Prüfmodus gegen den veränderten Kern (der Kern würfelt nur, wenn die Polizei schießt)
  (() => { const lauf = mod => { const ein = [], T = welt({ P: fakeP(2, ein), KR: mod }); schritte(T, 30); const s = sp(T); let w = null; for (let k = 0; k < 32 && w === null; k++) { const a = k * Math.PI / 16; if (T.N.frei(s.x, s.y, s.x + 10 * Math.cos(a), s.y + 10 * Math.sin(a))) w = a; }
      ein.push({ id: 'S1', art: 'streife', zustand: 'einsatz', x: s.x + 10 * Math.cos(w), y: s.y + 10 * Math.sin(w) }); const folge = []; for (let k = 0; k < 40; k++) { const l = T.L.leben; schritte(T, rd(P.streife.takt)); folge.push(T.L.leben < l ? 1 : 0); if (T.L.leben < 40) T.L.leben = SOLL.leben; } return folge.join(''); };
    const a = lauf(KR), b = lauf(require(path.join(ROOT, 'src/k3/kampfreaktion.js'))); if (!a.includes('1') || !a.includes('0')) f.push('Probelauf: Fall leer ' + a); if (a !== b) f.push('Probelauf weicht vom Kern des Stands ab'); })();
  pruef(PRUEF[6], f, 'Ziel der Schüsse kein Zeuge; Liegende melden nicht; zu Schüssen geht keiner hin; Polizeischüsse sind Gefahr; Dauerfeuer und Prügelei alle 20 s neu, Ortswechsel 30 m; Tötungen je Toten; zwei Waffen ein Opfer; erkannt 60/61 s; ferner Ort; zwei Einheiten zugleich; Takt je Einheit; Sperre; SEK 30 m und Wand; Wand nah; diagonal; Trefferchance auf 29 m; Ereignisse zum Schaden; neu zielen; Strang von Polizei I; Grenze der Meldungen');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--kern') && fs.existsSync(path.join(__dirname, 'k3-kampfreaktion-mutationen.cjs'))) {
  const MU = require('./k3-kampfreaktion-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kampfreaktion-mut-'));
  log('Gegenproben (Mutationen, test/k3-kampfreaktion-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    const args = [__filename, '--mutation', '--kern', datei.endsWith('kampfreaktion.js') ? fdat : KERN];
    if (datei.endsWith('npc.js')) args.push('--npc', fdat); if (datei.endsWith('polizei.js')) args.push('--polizei', fdat); if (datei.endsWith('npc2.js')) args.push('--npc2', fdat);
    const p = cp.spawn(process.execPath, args); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/kampfreaktion-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
