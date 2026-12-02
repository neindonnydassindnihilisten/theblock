// THE BLOCK – Prüfung „Verkehr ↔ Leute“ (Spur B, Paket B4; Ausbau-Lauf B 6, 28.11.2026, Auftrag 2026-11-28-2325-ausbau-b; Bauzettel docs/plan/bauzettel-verkehrsleute-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b4-ausgangswert.txt.
// L1–L7 Erkennen (Prüfnetze aus test/k3-pruefnetz.cjs, Läufer als feste Punkte, Spieler-Auto als Kasten aus der Prüfung): wann ein Anlass ein Ereignis wird und wann nicht.
// R1–R6 Reagieren (Gesamtwelt mit den Daten der Probe-Spieldatei der Spur, NPC I und Polizei I): Wahrnehmung wie NPC I in eigener Rechnung, Anteile der Reaktionen gegen die
// Gewichte der eigenen Tabelle (je Läufer aus seinem Profil gerechnet, Summe ± 4,5 σ), Rang, Melder, keine Fahndung, Gleichlauf. L8 Langlauf mit dem Verkehr der Stadt.
// Sollwerte nur aus der eigenen Tabelle SOLL (F66). Aufruf: node test/k3-verkehrsleute.cjs [--ohne-gegenproben] [--nur L1,R1]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['L1 Hupen und starkes Bremsen vor einem Läufer auf der Fahrbahn', 'L2 Hupen vor dem Spieler', 'L3 Hupen aus Ungeduld, nie in der Schlange an Rot', 'L4 Sirene des Einsatzwagens',
  'L5 Spieler-Auto: Raser, Beinahe-Unfall, angefahren, Zusammenstoß, zu Fuß, Sprung', 'L6 Zusammenstoß im Verkehr', 'L7 Unfall ohne Fahndung, Meldung als eigenes Ereignis',
  'L8 Langlauf in der Stadt: jeder Anlass begründet, keine Flut', 'R1 Wahrnehmung wie NPC I', 'R2 Anteile der Reaktionen nach Profil', 'R3 Helfen geht hin, Polizei rufen geht weg, Opfer liegt, Dauer der Reaktionen',
  'R4 Schimpfen nach dem Ausweichen', 'R5 Rang und Melder', 'R6 Gleichlauf: liest nur, wiederholbar', 'R7 Unberührt: npc.js, fuss.js, verkehr.js, polizei.js, fahren.js, Motor'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Verkehr ↔ Leute B4 (test/k3-verkehrsleute.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
const AUSGANG = path.join(ROOT, 'art/karte3/ausbau-b/b4-ausgangswert.txt');
let K3, V3, N3, FU, P3, VL, GS;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); N3 = require(path.join(DIR, 'npc.js')); FU = require(path.join(DIR, 'fuss.js')); P3 = require(path.join(DIR, 'polizei.js')); GS = require(path.join(DIR, 'gesamt.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
if (!fs.existsSync(path.join(DIR, 'verkehrsleute.js'))) {
  const z = ['Ausgangswert: src/k3/verkehrsleute.js fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !NUR && !fs.existsSync(AUSGANG)) fs.writeFileSync(AUSGANG, z.join('\n') + '\n'); process.exit(1);
}
try { VL = require(path.join(DIR, 'verkehrsleute.js')); } catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
const PN = require(path.join(ROOT, 'test/k3-pruefnetz.cjs'));

// ---------- Sollwerte (eigene Tabelle, F66; Zahlen: Bauzettel Abschnitt 2, Wahlen W29–W31) ----------
const SOLL = {
  hup_fuss_s: 6, hup_fuss_m: 8, hup_spieler_s: 4, hup_spieler_m: 12, hup_wieder_s: 10, steht_v: 0.5, hup_spieler_wieder_s: 1, hup_kegel_grad: 30, hup_ziel_m: 15,
  geduld: { vorsichtig: 35, normal: 25, forsch: 15 }, sirene_s: 4,
  raser_faktor: 1.2, raser_ohne_spur_v: 8, raser_spur_m: 10, raser_quer_m: 8, raser_umkreis_m: 10, raser_wieder_s: 2, rempler_dv: 4, sirene_ziel_m: 30, tel_s: 4,
  beinahe_v: 5, beinahe_m: 1.0, beinahe_wieder_s: 5, beinahe_auto_m: 0.6, beinahe_auto_dv: 4, bremse_a: 6, bremse_m: 10,
  stoss_v: 2, stoss_wieder_s: 10, treffer_r: 0.3, treffer_wieder_s: 10, sprung_m: 3,
  auto_l: 4.3, auto_b: 1.75,
  // Wahrnehmung (Wahl W31): hören / sehen (m), Schwere (Rang wie NPC I)
  // Fassung 2 (Befund 21): Schweren zwischen denen von NPC I (Verbrechen 1, 2, 3)
  arten: { hupen: [40, 30, 0.5], sirene: [150, 60, 0.5], raser: [20, 30, 0.5], rempler: [20, 30, 0.5], beinahe: [25, 30, 1.5], unfall: [60, 50, 1.5], angefahren: [25, 40, 2.5] },
  dauer: { schimpfen: [3, 6], schauen: [2, 4], gaffen: [15, 40], fliehen_fahrbahn: [3, 3], fliehen: [8, 15], helfen: [40, 40], melden: [60, 60], liegt: [20, 20], telefoniert: [4, 4] },
  helfen_m: 5, sigma: 4.5, runden: 200
};
// Gewichte der Reaktionen (Wahl W30) – eigene Rechnung aus dem Profil des Läufers (Angst, Jähzorn, Gesetz, Alter); rolle: ziel | sah | hoerte; fahrbahn: der Läufer quert gerade
function gewichte(art, rolle, p, fahrbahn) {
  const alt = p.alter === 'alt', g = {};
  if (rolle === 'ziel' && art === 'sirene') { g.fliehen_fahrbahn = 60; g.schauen = 40; return g; }
  if (rolle === 'ziel') {
    g.schimpfen = p.jaehzorn * (alt ? 0.5 : 1); g.schauen = 30;
    if (art === 'hupen') { g.fliehen_fahrbahn = fahrbahn ? 40 : 0; g.ignorieren = 10; }
    else { g.fliehen = p.angst * 0.4; g.ignorieren = 5; }
    return g;
  }
  const unf = art === 'unfall' || art === 'angefahren';
  if (rolle === 'hoerte') {
    if (unf) { g.schauen = 40; g.gaffen = (100 - p.angst) * 0.3; g.ignorieren = 30; }
    else { const s = { hupen: 15, sirene: 40, raser: 20, beinahe: 30, rempler: 20 }[art]; g.schauen = s; g.ignorieren = 100 - s; }
    return g;
  }
  if (unf) {
    g.gaffen = (100 - p.angst) * 0.6; g.helfen = alt ? 0 : (p.gesetz * 0.3 + (100 - p.angst) * 0.3) * (art === 'angefahren' ? 1 : 0.5);
    g.melden = p.gesetz * (art === 'angefahren' ? 0.5 : 0.3); g.fliehen = p.angst * 0.15; g.schauen = 20; g.ignorieren = 5; return g;
  }
  if (art === 'hupen') { g.schauen = 25; g.ignorieren = 75; }
  else if (art === 'sirene') { g.schauen = 60; g.ignorieren = 40; }
  else if (art === 'raser') { g.schauen = 40; g.schimpfen = p.jaehzorn * 0.3; g.ignorieren = 40; }
  else if (art === 'rempler') { g.schauen = 40; g.gaffen = (100 - p.angst) * 0.1; g.schimpfen = p.jaehzorn * 0.2; g.ignorieren = 30; }
  else { g.schauen = 40; g.gaffen = (100 - p.angst) * 0.2; g.schimpfen = p.jaehzorn * 0.2; g.ignorieren = 20; }
  return g;
}
// Name der Reaktion in r.zeige (Anzeige des Kerns) ↔ Schlüssel der Gewichte
const ZEIGE = { schimpfen: 'schimpft', schauen: 'schaut', gaffen: 'gafft', fliehen: 'flieht', fliehen_fahrbahn: 'flieht', helfen: 'hilft', melden: 'ruft Polizei', liegt: 'liegt', telefoniert: 'telefoniert' };

// ---------- Prüfnetz-Welten (L1–L7) ----------
const { gerade } = PN;
// Straße 0 → Knoten 0 (Ampel, lange Rot) → Straße 1; Bordsteinplatz P1 neben der Straße 0 bei x = 300
function netzA(o = {}) {
  return PN.netz({ knoten: [{ art: 'kreuzung', regel: 'ampel' }, { art: 'rand' }], richtungen: [{ nach: 0, spuren: [gerade([0, 0], [400, 0])] }, { nach: 1, spuren: [gerade([406, 0], [800, 0])] }],
    boegen: [{ knoten: 0, von: [0, 0], nach: [1, 0], p: gerade([400, 0], [406, 0]) }], parken: [{ id: 'P1', x: 300, y: -3.2, a: 0, richtung: 0, s: 300 }, { id: 'P2', x: 320, y: -1.6, a: 0, richtung: 0, s: 320 }, { id: 'P3', x: 340, y: -3.2, a: 0, richtung: 0, s: 340 }],   // P2 ragt in die Spur (für „Wagen streift Geparkten“)
    phasen: { 0: { umlauf: o.umlauf ?? 600, versatz: 0, phasen: [{ gruen: [0], von: 0, bis: o.gruen ?? 590 }], gelb: 3 } } });
}
function weltL(o = {}) {
  const w = new K3.Welt({ saat: o.saat ?? 3 }); w.uhr.stelle(12);
  const V = new V3.Verkehr(netzA(o), { sichtbar: () => true, neuesZiel: a => { a.weg = []; a.ziel = null; } }); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  const leute = []; const F = { leute, K: [[0, 1, 'gehweg', 1000], [0, 1, 'uebergang', 8]], lage: m => ({ x: m.x, y: m.y, a: m.a ?? 0 }) };
  const S = { auto: null };
  const L = new VL.Verkehrsleute({ verkehr: V, fuss: F, npc: null, stil: V3.STIL, spieler_auto: () => S.auto }); w.melde_an('verkehrsleute', 'folgen', L); L.verbinde(w);
  const ev = []; w.ereignisse.hoere(e => { if (SOLL.arten[e.art] || e.art === 'unfall_meldung') ev.push({ art: e.art, nr: e.nr, t: V.zeit, x: e.x, y: e.y, d: e.daten || {} }); });
  return { w, V, F, L, S, ev, leute };
}
const laeufer = (leute, nr, x, y, e = 0) => { const m = { nr, x, y, a: 0, e, quert: e === 1, s: 0, v: 0 }; leute.push(m); return m; };
// Spieler-Auto: Kasten aus Mitte, Richtung, Länge, Breite; fährt geradeaus
const auto = (x, y, a, v) => ({ x, y, a, v, l: SOLL.auto_l, b: SOLL.auto_b, id: 'A1', farbe: 0 });
const fahre = (c, dt) => { c.x += Math.cos(c.a) * c.v * dt; c.y += Math.sin(c.a) * c.v * dt; };
const lauf = (T, s, jede) => { const n = Math.round(s * 30); for (let k = 0; k < n; k++) { if (jede && jede(k) === false) return; T.w.schritt(); } };
const zahl = (ev, art, f = () => true) => ev.filter(e => e.art === art && f(e)).length;

// ================= L1 Hupen vor einem Läufer auf der Fahrbahn =================
if (will('L1')) {
  const f = [], t = [];
  for (const [name, weg_s, soll] of [['bleibt', 40, 4], ['geht nach 4 s', 4, 0]]) {
    const T = weltL(), { V, leute, ev } = T, m = laeufer(leute, 7, 150, 0, 1), a = V.neu('S0_0', 100, { v: 10, klasse: 'normal', weg: [0] }); let steht = null, weg = false, qs = null;
    lauf(T, 60, k => { const tt = k / 30;
      if (!weg) V.fussHindernisse = [{ x: 150, y: -0.5, bx: 150, by: 0.5, r: 0.4, fuss: 7 }]; else V.fussHindernisse = [];
      if (steht === null && a.v < SOLL.steht_v) steht = tt; if (steht !== null && !weg) qs = V.koerper(a); if (steht !== null && !weg && tt - steht >= weg_s) { weg = true; leute.length = 0; } });
    const h = ev.filter(e => e.art === 'hupen');
    if (steht === null) { f.push(name + ': Fall leer – der Wagen hielt nicht'); continue; }
    if (h.length !== soll) f.push(name + ': ' + h.length + '× gehupt (Soll ' + soll + ')');
    if (soll && h.length) { const d0 = h[0].t - steht; if (d0 < SOLL.hup_fuss_s - 0.2 || d0 > SOLL.hup_fuss_s + 0.5) f.push(name + ': erstes Hupen ' + d0.toFixed(1) + ' s nach dem Halt (Soll ' + SOLL.hup_fuss_s + ' s)');
      for (let i = 1; i < h.length; i++) if (Math.abs(h[i].t - h[i - 1].t - SOLL.hup_wieder_s) > 0.5) f.push(name + ': Abstand ' + (h[i].t - h[i - 1].t).toFixed(1) + ' s (Soll ' + SOLL.hup_wieder_s + ')');
      if (h.some(e => e.d.ziel !== 7 || e.d.auto !== a.nr)) f.push(name + ': Ziel/Auto falsch ' + JSON.stringify(h[0].d));
      if (h.some(e => Math.hypot(e.x - qs.x, e.y - qs.y) > 3)) f.push(name + ': Ort nicht am stehenden Wagen'); }   // Lage, solange er vor dem Läufer steht (danach fährt er weiter)
    t.push(name + ': ' + h.length + '× gehupt' + (h.length ? ', zuerst ' + (h[0].t - steht).toFixed(1) + ' s nach dem Halt' : ''));
  }
  // ein Läufer weiter als 8 m vor dem Wagen (der Wagen steht vor einem anderen Hindernis): kein Ziel
  { const T = weltL(), { V, leute, ev } = T; laeufer(leute, 8, 170, 0, 1); V.hindernisse = [{ x: 150, y: 0, r: 0.5 }]; const a = V.neu('S0_0', 100, { v: 10, klasse: 'normal', weg: [0] });
    lauf(T, 30, () => { V.fussHindernisse = [{ x: 170, y: -0.5, bx: 170, by: 0.5, r: 0.4, fuss: 8 }]; });
    const h = ev.filter(e => e.art === 'hupen' && e.d.ziel === 8); if (h.length) f.push('Läufer 20 m vor dem Wagen als Ziel angehupt'); t.push('Läufer hinter dem Hindernis: ' + h.length); }
  // an Rot (Fassung 2, Befund 1): der Wagen steht als erster an der Linie, vor ihm quert 20 s lang ein Läufer (Fußgänger-Grün) – kein Hupen
  { const T = weltL({ umlauf: 140, gruen: 10, saat: 7 }), { V, leute, ev } = T; while (V.zeit < 12) T.w.schritt(); laeufer(leute, 13, 402, 0, 1); V.neu('S0_0', 399.5, { v: 0, klasse: 'normal', weg: [0] });
    lauf(T, 20, () => { V.fussHindernisse = [{ x: 402, y: -0.5, bx: 402, by: 0.5, r: 0.4, fuss: 13 }]; });
    const h = ev.filter(e => e.art === 'hupen'); if (h.length) f.push('an Rot vor einem querenden Läufer: ' + h.length + '× gehupt'); t.push('an Rot vor einem querenden Läufer: ' + h.length); }
  // starkes Bremsen: ein Läufer tritt 9 m vor einem Wagen mit 12 m/s auf die Fahrbahn → Beinahe-Unfall mit Ziel (Bremsen über 6 m/s²); tritt er 40 m davor auf die Fahrbahn → nichts
  for (const [name, vor_m, soll] of [['9 m vor dem Wagen', 9, 1], ['40 m vor dem Wagen', 40, 0]]) {
    const T = weltL(), { V, leute, ev } = T, a = V.neu('S0_0', 50, { v: 12, klasse: 'normal', weg: [0] }); let x = null, amax = 0, v0 = a.v, z0 = V.zeit;
    lauf(T, 12, () => { if (x === null && a.d >= 100) { x = a.d + vor_m; laeufer(leute, 11, x, 0, 1); } if (x !== null) V.fussHindernisse = [{ x, y: -0.5, bx: x, by: 0.5, r: 0.4, fuss: 11 }];
      if (V.zeit !== z0) { amax = Math.max(amax, (v0 - a.v) / (V.zeit - z0)); v0 = a.v; z0 = V.zeit; } });
    const b = ev.filter(e => e.art === 'beinahe'); if (b.length !== soll || b.some(e => e.d.ziel !== 11 || e.d.auto !== a.nr)) f.push('Läufer ' + name + ': ' + b.length + ' Beinahe-Unfälle (Soll ' + soll + '), stärkstes Bremsen ' + amax.toFixed(1) + ' m/s²');
    if (soll && amax <= SOLL.bremse_a) f.push('Fall leer: ' + name + ' nur ' + amax.toFixed(1) + ' m/s² gebremst'); t.push('Läufer ' + name + ': Bremsen bis ' + amax.toFixed(1) + ' m/s², Beinahe ' + b.length);
  }
  // starkes Bremsen vor etwas anderem (ein Hindernis 9 m vor ihm), während ein Läufer 25 m vor ihm auf der Fahrbahn ist → kein Beinahe-Unfall mit dem Läufer (nur bis 10 m)
  { const T = weltL(), { V, leute, ev } = T, a = V.neu('S0_0', 50, { v: 12, klasse: 'normal', weg: [0] }); let x = null, amax = 0, v0 = a.v, z0 = V.zeit;
    lauf(T, 12, () => { if (x === null && a.d >= 100) { x = a.d + 25; laeufer(leute, 12, x, 0, 1); V.hindernisse = [{ x: a.d + 9 + 0.5, y: 0, r: 0.5 }]; } if (x !== null) V.fussHindernisse = [{ x, y: -0.5, bx: x, by: 0.5, r: 0.4, fuss: 12 }];
      if (V.zeit !== z0) { amax = Math.max(amax, (v0 - a.v) / (V.zeit - z0)); v0 = a.v; z0 = V.zeit; } });
    const b = ev.filter(e => e.art === 'beinahe'); if (amax <= SOLL.bremse_a) f.push('Fall leer: vor dem Hindernis nur ' + amax.toFixed(1) + ' m/s²'); if (b.length) f.push('Läufer 25 m vorn bei starkem Bremsen vor einem Hindernis: Beinahe-Unfall');
    t.push('Bremsen vor einem Hindernis bis ' + amax.toFixed(1) + ' m/s², Läufer 25 m vorn: Beinahe ' + b.length); }
  pruef(P_('L1'), !f.length, f.length ? f : t);
}
// ================= L2 Hupen vor dem Spieler =================
if (will('L2')) {
  const f = [], t = [];
  for (const [name, weg_s, soll] of [['bleibt', 30, 3], ['geht nach 3 s', 3, 0]]) {
    const T = weltL(), { V, ev } = T, a = V.neu('S0_0', 100, { v: 10, klasse: 'normal', weg: [0] }); let steht = null, weg = false;
    lauf(T, 40, k => { const tt = k / 30; V.hindernisse = weg ? [] : [{ x: 150, y: 0, r: 2.4 }]; T.w.spieler.x = 150; T.w.spieler.y = weg ? 40 : 0;
      if (steht === null && a.v < SOLL.steht_v) steht = tt; if (steht !== null && tt - steht >= weg_s) weg = true; });
    const h = ev.filter(e => e.art === 'hupen');
    if (steht === null) { f.push(name + ': Fall leer'); continue; }
    if (h.length !== soll) f.push(name + ': ' + h.length + '× gehupt (Soll ' + soll + ')');
    if (h.length && (h[0].t - steht < SOLL.hup_spieler_s - 0.2 || h[0].t - steht > SOLL.hup_spieler_s + 0.5)) f.push(name + ': erstes Hupen ' + (h[0].t - steht).toFixed(1) + ' s nach dem Halt (Soll ' + SOLL.hup_spieler_s + ')');
    if (h.some(e => e.d.ziel !== 'spieler')) f.push(name + ': Ziel nicht der Spieler');
    t.push(name + ': ' + h.length + '× gehupt');
  }
  // an Rot (Befund 2): das Spieler-Auto wartet 4 m vor der Linie, der Wagen dahinter steht 30 s – kein Hupen
  { const T = weltL({ umlauf: 140, gruen: 10, saat: 8 }), { V, ev } = T; while (V.zeit < 12) T.w.schritt(); V.neu('S0_0', 389, { v: 0, klasse: 'normal', weg: [0] });
    lauf(T, 30, () => { V.hindernisse = [{ x: 396, y: 0, r: 2.4 }]; }); const h = ev.filter(e => e.art === 'hupen'); if (h.length) f.push('hinter dem Spieler an Rot: ' + h.length + '× gehupt'); t.push('hinter dem Spieler an Rot: ' + h.length); }
  // der Spieler steht 25 m vor einem Wagen, der hinter einer Panne wartet: kein Hupen „vor dem Spieler“ (nur bis 12 m)
  { const T = weltL({ saat: 9 }), { V, ev } = T, X = V.neu('S0_0', 200, { v: 0, klasse: 'normal', weg: [0] }), a = V.neu('S0_0', 150, { v: 8, klasse: 'normal', weg: [0], fahrstil: 'vorsichtig' });
    lauf(T, 30, () => { X.v = 0; X.d = 200; X.warten = 0; V.hindernisse = [{ x: 218, y: 0, r: 2.4 }]; }); const h = ev.filter(e => e.art === 'hupen' && e.d.ziel === 'spieler');
    if (h.length) f.push('Spieler 25 m vor dem Wartenden angehupt'); t.push('Spieler 25 m vorn: ' + h.length); }
  // der Spieler hupt: höchstens einmal je Sekunde, Ziel der nächste Läufer vor dem Wagen (bis 15 m, ±30°)
  { const T = weltL(), { L, S, leute, ev } = T; S.auto = auto(100, 0, 0, 0); laeufer(leute, 21, 110, 3); laeufer(leute, 22, 106, 9); laeufer(leute, 23, 95, 1); laeufer(leute, 24, 118, 0.5);
    let n = 0; lauf(T, 3, k => { if (k % 10 === 0) { L.hupe(); n++; } });
    const h = ev.filter(e => e.art === 'hupen' && e.d.wer === 'spieler');
    if (h.length !== 3) f.push('Spieler hupt ' + n + '× in 3 s → ' + h.length + ' Ereignisse (Soll 3)'); if (h.some(e => e.d.ziel !== 21)) f.push('Ziel beim Hupen des Spielers: ' + JSON.stringify(h.map(e => e.d.ziel)) + ' (Soll 21: 10 m, 17°)');
    T.S.auto = null; const n0 = h.length; lauf(T, 2, k => { if (k % 31 === 0) L.hupe(); }); if (ev.filter(e => e.art === 'hupen' && e.d.wer === 'spieler').length !== n0) f.push('zu Fuß gehupt');
    t.push('Spieler hupt: ' + h.length + ' in 3 s, Ziel ' + (h[0] ? h[0].d.ziel : '–') + '; zu Fuß nicht'); }
  { const T = weltL(), { L, S, leute, ev } = T; S.auto = auto(100, 0, 0, 0); laeufer(leute, 25, 118, 0.5); L.hupe(); lauf(T, 0.2);   // nur ein Läufer, 18 m vor dem Wagen: kein Ziel
    const h = ev.filter(e => e.art === 'hupen'); if (h.length !== 1 || (h[0].d.ziel !== null && h[0].d.ziel !== undefined)) f.push('Läufer 18 m vor dem hupenden Spieler als Ziel: ' + JSON.stringify(h.map(e => e.d.ziel))); }
  pruef(P_('L2'), !f.length, f.length ? f : t);
}
// ================= L3 Hupen aus Ungeduld =================
if (will('L3')) {
  const f = [], t = [];
  for (const stil of ['vorsichtig', 'normal', 'forsch']) {
    const T = weltL({ saat: 4 }), { V, ev } = T, X = V.neu('S0_0', 200, { v: 0, klasse: 'normal', weg: [0] }), a = V.neu('S0_0', 120, { v: 10, klasse: 'normal', weg: [0], fahrstil: stil });
    // ungeduldig: eigene Zählung – so lange steht er (unter 0,5 m/s) nicht an Rot (Fassung 2, Befund 3 des zweiten Prüfers: nicht das Warten des Verkehrs, das die Rotzeit mitzählt)
    let ab = null, steh = 0;
    lauf(T, SOLL.geduld[stil] + 45, () => { X.v = 0; X.d = 200; X.warten = 0; steh = a.v < SOLL.steht_v ? steh + 1 : 0; if (ab === null && steh > SOLL.geduld[stil] * 30) ab = V.zeit; });
    const h = ev.filter(e => e.art === 'hupen' && e.d.auto === a.nr), hx = ev.filter(e => e.art === 'hupen' && e.d.auto === X.nr);
    if (a.fahrstil !== stil) f.push(stil + ': Wagen fährt ' + a.fahrstil);
    if (ab === null || !h.length) { f.push(stil + ': ' + (ab === null ? 'Fall leer (nie ungeduldig)' : 'nicht gehupt')); continue; }
    if (Math.abs(h[0].t - ab) > 0.5) f.push(stil + ': erstes Hupen ' + (h[0].t - ab).toFixed(1) + ' s nach dem Ungeduldig-Werden');
    const soll = Math.floor((V.zeit - h[0].t) / SOLL.hup_wieder_s) + 1; if (Math.abs(h.length - soll) > 1) f.push(stil + ': ' + h.length + '× gehupt (Soll etwa ' + soll + ')');
    if (h.some(e => e.d.ziel !== null && e.d.ziel !== undefined)) f.push(stil + ': Hupen aus Ungeduld mit Ziel');
    if (hx.length) f.push(stil + ': der Stehende selbst hupt');
    t.push(stil + ': ab ' + SOLL.geduld[stil] + ' s Warten, ' + h.length + '×');
  }
  // ein Wagen steht allein (Panne, ohne Vordermann) 40 s: er wird ungeduldig, hupt aber nicht – es gibt keinen, den er anhupen könnte
  { const T = weltL({ saat: 6 }), { V, ev } = T, a = V.neu('S0_0', 200, { v: 0, klasse: 'normal', weg: [0], fahrstil: 'forsch' }); lauf(T, 40, () => { a.v = 0; a.d = 200; });
    const h = ev.filter(e => e.art === 'hupen'); if (a.warten < 30) f.push('Fall leer: Panne wartete nur ' + a.warten.toFixed(0) + ' s'); if (h.length) f.push('Panne allein: ' + h.length + '× gehupt'); t.push('Panne allein 40 s: ' + h.length + '× gehupt'); }
  // Schlange an Rot: drei forsche Wagen stehen 100 s an der Linie – keiner hupt
  { const T = weltL({ umlauf: 140, gruen: 10, saat: 5 }), { V, ev } = T; while (V.zeit < 12) T.w.schritt();
    const Q = [0, 1, 2].map(k => V.neu('S0_0', 399.5 - k * 7, { v: 0, klasse: 'normal', weg: [0], fahrstil: 'forsch' })); lauf(T, 100); const w100 = Q.map(a => a.warten); lauf(T, 38);   // bis 10 s nach dem Wechsel auf Grün (Befund 3)
    const h = ev.filter(e => e.art === 'hupen'); if (w100.some(w => w < 60)) f.push('Fall leer: Schlange wartete nicht 60 s'); if (Q.some(a => V.autos.includes(a) && a.seg === 'S0_0' && a.v < 0.5)) f.push('Fall leer: die Schlange fuhr bei Grün nicht an'); if (h.length) f.push('Schlange an Rot und im ersten Grün: ' + h.length + '× gehupt'); t.push('Schlange 128 s an Rot und 10 s Grün: ' + h.length + '× gehupt'); }
  pruef(P_('L3'), !f.length, f.length ? f : t);
}
// ================= L4 Sirene =================
if (will('L4')) {
  const f = [], T = weltL(), { V, ev } = T, a = V.neu('S0_0', 10, { v: 12, klasse: 'normal', weg: [0], einsatz: true }), b = V.neu('S0_0', 60, { v: 10, klasse: 'normal', weg: [0] });
  const pos = []; lauf(T, 20, k => { if (k % 3 === 0) pos.push([V.zeit, V.koerper(a)]); });
  const s = ev.filter(e => e.art === 'sirene'); a.einsatz = false; const n0 = s.length; lauf(T, 10); const s2 = ev.filter(e => e.art === 'sirene');
  if (Math.abs(n0 - 20 / SOLL.sirene_s) > 1) f.push(n0 + ' Sirenen in 20 s (Soll ' + 20 / SOLL.sirene_s + ')');
  for (let i = 1; i < s.length; i++) if (Math.abs(s[i].t - s[i - 1].t - SOLL.sirene_s) > 0.2) f.push('Abstand ' + (s[i].t - s[i - 1].t).toFixed(2) + ' s');
  for (const e of s) { const p = pos.reduce((b0, q) => Math.abs(q[0] - e.t) < Math.abs(b0[0] - e.t) ? q : b0)[1]; if (Math.hypot(p.x - e.x, p.y - e.y) > 4) f.push('Sirene nicht am Einsatzwagen'); }
  if (s.some(e => e.d.auto !== a.nr)) f.push('Sirene eines anderen Wagens'); if (s2.length !== n0) f.push('nach dem Einsatz weiter Sirene');
  // Ziele der Sirene: Läufer auf der Fahrbahn bis 30 m (Befund 10: sie eilen weg), nicht auf dem Gehweg, nicht weiter weg
  { const T2 = weltL(), { V: V2, leute, ev: ev2 } = T2; laeufer(leute, 31, 60, 0, 1); laeufer(leute, 32, 62, 4, 0); laeufer(leute, 33, 150, 0, 1); V2.neu('S0_0', 40, { v: 0, klasse: 'normal', weg: [0], einsatz: true });
    lauf(T2, 0.5); const e = ev2.find(q => q.art === 'sirene'); const z = e && e.d.ziele || []; if (!e || z.length !== 1 || z[0] !== 31) f.push('Ziele der Sirene ' + JSON.stringify(z) + ' (Soll [31]: auf der Fahrbahn 22 m; nicht 32 auf dem Gehweg, nicht 33 in 112 m)'); }
  pruef(P_('L4'), !f.length, f.length ? f : [n0 + ' Sirenen in 20 s, alle ' + SOLL.sirene_s + ' s am Einsatzwagen; danach keine; Ziel nur der Läufer auf der Fahrbahn bis 30 m']);
}
// ================= L5 Spieler-Auto =================
if (will('L5')) {
  const f = [], t = [];
  const pass = (o) => { const T = weltL(), { S, leute, ev, V } = T; for (const q of o.leute) laeufer(leute, q[0], q[1], q[2]);
    if (o.ki) for (const k of o.ki) { const a = V.neu('S0_0', k[0], { v: 0, klasse: 'normal', weg: [0] }); k.push(a); }
    if (o.geparkt) V.belegt.set('P1', 'fest');
    S.auto = o.zufuss ? null : auto(o.x0, o.y, 0, o.v); const c = auto(o.x0, o.y, 0, o.v);
    lauf(T, o.s, k => { if (o.ki) for (const q of o.ki) { q[1].v = 0; q[1].d = q[0]; q[1].warten = 0; }
      if (o.jede) o.jede(k, c); else fahre(c, 1 / 30); if (S.auto) Object.assign(S.auto, { x: c.x, y: c.y, v: c.v, a: c.a, vx: c.vx, vy: c.vy }); T.w.spieler.x = c.x; T.w.spieler.y = c.y; });
    return { ev, T, ki: o.ki }; };
  // (a) Raser: 20 m/s, Läufer 6 m neben der Bahn → ein Ereignis; 9,5 m daneben → keins; 14 m/s → keins
  { const r = pass({ x0: 0, y: 0, v: 20, s: 18, leute: [[1, 100, 6], [2, 250, 9.5]] }), r2 = pass({ x0: 0, y: 0, v: 14, s: 25, leute: [[1, 100, 6]] }), r3 = pass({ x0: 0, y: 0, v: 20, s: 18, leute: [[1, 100, 6]], zufuss: true });
    const n = zahl(r.ev, 'raser'), n2 = zahl(r2.ev, 'raser'), n3 = zahl(r3.ev, 'raser');
    if (n !== 1) f.push('Raser 72 km/h, Läufer 6 m und 9,5 m neben der Bahn: ' + n + ' Ereignisse (Soll 1)'); if (n2) f.push('14 m/s als Raser gemeldet'); if (n3) f.push('zu Fuß als Raser gemeldet');
    const e = r.ev.find(q => q.art === 'raser'); if (e && (Math.abs(e.x - 100) > SOLL.raser_umkreis_m + 1 || Math.abs(e.y) > 1)) f.push('Raser-Ort ' + e.x.toFixed(0) + '/' + e.y.toFixed(0) + ' nicht am Wagen');
    t.push('Raser ' + n + '/' + n2 + '/' + n3 + ' (20 m/s, 14 m/s, zu Fuß; Grenze 1,2 × 50 km/h = 16,7 m/s)'); }
  // Raser ohne Spur in der Nähe (40 m neben der Straße: Platz, Gehweg): ab 8 m/s; dahinter liegende Läufer zählen nicht (Befund 5)
  { const r = pass({ x0: 0, y: 40, v: 9, s: 14, leute: [[1, 100, 46]] }), r2 = pass({ x0: 0, y: 40, v: 7, s: 18, leute: [[1, 100, 46]] }), r3 = pass({ x0: 103, y: 0, v: 20, s: 4, leute: [[1, 100, 3]] });
    if (zahl(r.ev, 'raser') !== 1) f.push('ohne Spur 9 m/s: Raser ' + zahl(r.ev, 'raser') + ' (Soll 1)'); if (zahl(r2.ev, 'raser')) f.push('ohne Spur 7 m/s als Raser'); if (zahl(r3.ev, 'raser')) f.push('Läufer hinter dem Wagen zählt als Raser');
    t.push('ohne Spur ' + zahl(r.ev, 'raser') + '/' + zahl(r2.ev, 'raser') + ' (9/7 m/s), Läufer dahinter ' + zahl(r3.ev, 'raser')); }
  // (b) Beinahe: 8 m/s, Läufer 1,6 m neben der Mitte (0,725 m vom Kasten) → beinahe mit Ziel; 2,2 m (1,325 m) → nichts; 4 m/s → nichts
  { const r = pass({ x0: 50, y: 0, v: 8, s: 25, leute: [[3, 100, 1.6], [4, 200, -2.2]] }), r2 = pass({ x0: 50, y: 0, v: 4, s: 20, leute: [[3, 100, 1.6]] });
    const b = r.ev.filter(e => e.art === 'beinahe'); if (b.length !== 1 || b[0].d.ziel !== 3) f.push('Beinahe: ' + JSON.stringify(b.map(e => e.d.ziel)) + ' (Soll [3])');
    if (zahl(r2.ev, 'beinahe')) f.push('4 m/s als Beinahe-Unfall'); if (zahl(r.ev, 'angefahren')) f.push('nah vorbei als angefahren');
    t.push('Beinahe ' + b.length + ' (Ziel ' + (b[0] ? b[0].d.ziel : '–') + ')'); }
  // vor und zurück an demselben Läufer vorbei (in 4 s zweimal nah): ein Beinahe-Unfall (je Läufer alle 5 s)
  { const r = pass({ x0: 90, y: 0, v: 8, s: 4, leute: [[16, 100, 1.6]], jede: (k, c) => { c.v = k < 60 ? 8 : -8; fahre(c, 1 / 30); } });
    if (zahl(r.ev, 'beinahe') !== 1) f.push('zweimal in 4 s am selben Läufer: ' + zahl(r.ev, 'beinahe') + ' Beinahe (Soll 1)'); }
  // (c) angefahren: 6 m/s, Läufer 0,5 m neben der Mitte → einmal, Opfer; kein Beinahe für ihn; 1,5 m/s → nichts
  { const r = pass({ x0: 50, y: 0, v: 6, s: 15, leute: [[5, 100, 0.5]] }), r2 = pass({ x0: 50, y: 0, v: 1.5, s: 40, leute: [[5, 80, 0.5]] });
    const a = r.ev.filter(e => e.art === 'angefahren'); if (a.length !== 1 || a[0].d.opfer !== 5) f.push('angefahren: ' + JSON.stringify(a.map(e => e.d)) + ' (Soll einmal Opfer 5)');
    if (r.ev.some(e => e.art === 'beinahe' && e.d.ziel === 5)) f.push('Opfer bekam zusätzlich Beinahe'); if (zahl(r2.ev, 'angefahren')) f.push('1,5 m/s als angefahren');
    // 0,2 m neben dem Kasten (Läufer 1,075 m neben der Mitte) zählt als angefahren (Körper 0,3 m); fährt der Wagen 3 s später rückwärts noch einmal über ihn, kein zweites (je Läufer alle 10 s)
    const r3 = pass({ x0: 50, y: 0, v: 6, s: 15, leute: [[9, 100, 1.075]] });
    const r4 = pass({ x0: 90, y: 0, v: 6, s: 6, leute: [[10, 100, 0]], jede: (k, c) => { const tt = k / 30; c.v = tt < 3 ? 6 : -6; fahre(c, 1 / 30); } });
    if (zahl(r3.ev, 'angefahren') !== 1) f.push('0,2 m neben dem Kasten: angefahren ' + zahl(r3.ev, 'angefahren') + ' (Soll 1)'); if (zahl(r4.ev, 'angefahren') !== 1) f.push('vor und zurück über den Läufer: angefahren ' + zahl(r4.ev, 'angefahren') + ' (Soll 1)');
    t.push('angefahren ' + a.length + '; langsam ' + zahl(r2.ev, 'angefahren') + '; 0,2 m daneben ' + zahl(r3.ev, 'angefahren') + '; vor und zurück ' + zahl(r4.ev, 'angefahren')); }
  // (d) Zusammenstoß mit einem stehenden Wagen des Verkehrs: hinein mit 6 m/s, 15 s stehen bleiben → 1; zurück, nach 12 s wieder hinein → 2; nach 5 s noch einmal → weiter 2
  // X steht mit der Nase bei 200 (Heck 195,6); das Spieler-Auto (4,3 m) berührt ihn ab x = 193,45 und fährt bis 194,0 hinein. Ablauf: hinein (t ≈ 4 s), 16 s stehen, zurück auf 182,
  // wieder hinein (t ≈ 24 s, 20 s nach dem ersten → zweites Ereignis), zurück, nach 4 s wieder hinein (kein drittes)
  { const ziel = (c, x) => { if (c.x === x) { c.v = 0; return; } const d = x - c.x; c.v = 6 * Math.sign(d); if (Math.abs(d) <= 6 / 30) c.x = x; else fahre(c, 1 / 30); };   // im Schritt der Berührung fährt er 6 m/s
    const r = pass({ x0: 170, y: 0, v: 6, s: 40, leute: [], ki: [[200]], jede: (k, c) => { const tt = k / 30; c.a = 0;
      if (tt < 20) ziel(c, 194); else if (tt < 22) ziel(c, 182); else if (tt < 26) ziel(c, 194); else if (tt < 28) ziel(c, 182); else ziel(c, 194); } });
    const X = r.ki[0][1], u = r.ev.filter(e => e.art === 'unfall'); if (u.length !== 2 || u.some(e => e.d.auto !== X.nr)) f.push('Zusammenstoß mit stehendem Wagen: ' + u.length + ' Ereignisse ' + JSON.stringify(u.map(e => [e.t.toFixed(1), e.d.auto])) + ' (Soll 2, je Paar höchstens alle ' + SOLL.stoss_wieder_s + ' s, Kontakt neu)');
    if (!u.length) { const k = r.T.V.kasten(X); f.push('(Kasten des Wagens bei ' + k.x.toFixed(1) + ')'); }
    t.push('Zusammenstoß ' + u.length + ' (hinein, stehen, zurück, hinein nach 12 s, nach 5 s)'); }
  // Rempler (Befund 6): mit 3 m/s in den stehenden Wagen → „rempler“, kein „unfall“
  { const r = pass({ x0: 185, y: 0, v: 3, s: 6, leute: [], ki: [[200]], jede: (k, c) => { c.a = 0; if (c.x < 194) { c.v = 3; fahre(c, 1 / 30); if (c.x > 194) c.x = 194; } else c.v = 0; } });
    if (zahl(r.ev, 'rempler') !== 1 || zahl(r.ev, 'unfall')) f.push('3 m/s in einen Stehenden: rempler ' + zahl(r.ev, 'rempler') + ', unfall ' + zahl(r.ev, 'unfall') + ' (Soll 1, 0)'); t.push('Rempler 3 m/s: ' + zahl(r.ev, 'rempler')); }
  // fahrende Wagen (Befund 19): hinter einem fahrenden Wagen mit gleichem Tempo und 0,2 m Überdeckung → nichts (Unterschied 0); ein Wagen kommt entgegen → Zusammenstoß
  { const T = weltL(), { V, S, ev } = T, a = V.neu('S0_0', 100, { v: 8, klasse: 'normal', weg: [0] }); S.auto = auto(0, 0, 0, 0);
    lauf(T, 5, () => { const k = V.koerper(a); Object.assign(S.auto, { x: k.x - a.l / 2 - SOLL.auto_l / 2 + 0.2, y: k.y, a: k.a, v: a.v }); T.w.spieler.x = S.auto.x; T.w.spieler.y = S.auto.y; });
    const n1 = ev.filter(e => e.art === 'unfall' || e.art === 'rempler').length;
    const T2 = weltL(), b = T2.V.neu('S0_0', 100, { v: 10, klasse: 'normal', weg: [0] }); T2.S.auto = auto(160, 0, Math.PI, 5);
    lauf(T2, 6, () => { fahre(T2.S.auto, 1 / 30); T2.w.spieler.x = T2.S.auto.x; T2.w.spieler.y = T2.S.auto.y; }); const u2 = T2.ev.filter(e => e.art === 'unfall');
    if (n1) f.push('gleich schnell hinter einem Fahrenden mit Berührung: ' + n1 + ' Ereignisse'); if (u2.length !== 1 || u2[0].d.auto !== b.nr || !(u2[0].d.v > 10)) f.push('Gegenverkehr: ' + JSON.stringify(u2.map(e => e.d)) + ' (Soll ein Unfall mit über 10 m/s Unterschied)');
    t.push('fahrend gleich schnell ' + n1 + ', entgegen ' + u2.length + (u2[0] ? ' (' + u2[0].d.v + ' m/s)' : '')); }
  // quer rutschend (Befund 22): Wagen zeigt nach Osten, bewegt sich mit 5 m/s nach Norden in einen Läufer → angefahren
  { const r = pass({ x0: 100, y: -3, v: 0, s: 2, leute: [[14, 100, 0.5]], jede: (k, c) => { c.vx = 0; c.vy = 5; c.v = 0; c.y += 5 / 30; } });
    if (zahl(r.ev, 'angefahren') !== 1) f.push('quer rutschend: angefahren ' + zahl(r.ev, 'angefahren') + ' (Soll 1)'); t.push('quer rutschend angefahren ' + zahl(r.ev, 'angefahren')); }
  // (e) knapp an einem stehenden Wagen vorbei: 0,4 m Lücke bei 8 m/s → beinahe und der andere hupt (Ziel Spieler); 1,0 m Lücke → nichts
  { const qa = 0.875 + 0.875; const r = pass({ x0: 100, y: qa + 0.4, v: 8, s: 25, leute: [], ki: [[200]] }), r2 = pass({ x0: 100, y: qa + 1.0, v: 8, s: 25, leute: [], ki: [[200]] });
    const X = r.ki[0][1], b = zahl(r.ev, 'beinahe'), h = r.ev.filter(e => e.art === 'hupen' && e.d.auto === X.nr && e.d.ziel === 'spieler').length;
    if (b !== 1 || h !== 1) f.push('knapp am Wagen vorbei (0,4 m): beinahe ' + b + ', gehupt ' + h + ' (Soll 1, 1)'); if (zahl(r2.ev, 'beinahe') || zahl(r2.ev, 'hupen') || zahl(r.ev, 'unfall')) f.push('1,0 m Lücke oder ohne Berührung: Ereignis');
    t.push('knapp vorbei: beinahe ' + b + ', gehupt ' + h); }
  // (f) geparkter Wagen am Platz P1 (300, −3,2): darüber mit 5 m/s → ein Unfall (geparkt); ohne Belegung → keiner
  { const r = pass({ x0: 280, y: -3.2, v: 5, s: 8, leute: [], geparkt: true }), r2 = pass({ x0: 280, y: -3.2, v: 5, s: 8, leute: [] });
    const u = r.ev.filter(e => e.art === 'unfall'); if (u.length !== 1 || u[0].d.geparkt !== 'P1') f.push('geparkt: ' + JSON.stringify(u.map(e => e.d)) + ' (Soll einmal P1)'); if (zahl(r2.ev, 'unfall')) f.push('freier Platz als Unfall');
    t.push('geparkt ' + u.length); }
  { const T = weltL(), { V, S, ev } = T; V.belegt.set('P1', 'taxi'); S.auto = auto(280, -3.2, 0, 5); lauf(T, 8, () => { fahre(S.auto, 1 / 30); });   // stehendes Taxi am Platz (Belegung 'taxi')
    if (ev.filter(e => e.art === 'unfall' && e.d.geparkt === 'P1').length !== 1) f.push('stehendes Taxi: kein Unfall'); }
  // (g) Sprung: der Wagen springt mit 8 m/s auf einen Läufer und fährt weiter → kein angefahren (Kontakt begann im Sprung); zu Fuß über Läufer → nichts
  { const r = pass({ x0: 50, y: 0, v: 8, s: 4, leute: [[6, 100, 0]], jede: (k, c) => { if (k === 30) c.x = 100; else fahre(c, 1 / 30); } });
    const r2 = pass({ x0: 50, y: 0, v: 8, s: 12, leute: [[6, 100, 0.3]], zufuss: true });
    if (zahl(r.ev, 'angefahren') || zahl(r.ev, 'beinahe')) f.push('Sprung auf einen Läufer als Unfall'); if (r2.ev.length) f.push('zu Fuß: ' + r2.ev.map(e => e.art).join(','));
    t.push('Sprung und zu Fuß: nichts'); }
  pruef(P_('L5'), !f.length, f.length ? f : t);
}
// ================= L6 Zusammenstoß im Verkehr =================
if (will('L6')) {
  const f = [], T = weltL(), { V, ev } = T; const a = V.neu('S0_0', 100, { v: 0, klasse: 'normal', weg: [0] }), b = V.neu('S0_0', 102, { v: 0, klasse: 'normal', weg: [0] });
  lauf(T, 25, () => { a.v = 0; b.v = 0; a.d = 100; b.d = 102; a.warten = 0; b.warten = 0; });
  const u = ev.filter(e => e.art === 'unfall'); const soll = 3;
  if (!V.z.zusammenstoss) f.push('Fall leer: kein Zusammenstoß gezählt');
  if (u.length !== soll) f.push(u.length + ' Unfälle in 25 s bei dauernder Berührung (Soll ' + soll + ': je Paar alle ' + SOLL.stoss_wieder_s + ' s)');
  if (u.some(e => !e.d.autos || !e.d.autos.includes(a.nr) || !e.d.autos.includes(b.nr))) f.push('Wagen im Ereignis falsch'); if (u.some(e => Math.abs(e.x - 98.8) > 4 || Math.abs(e.y) > 2)) f.push('Ort nicht am Stoß');
  const t6 = [u.length + ' Unfälle in 25 s, am Ort, mit beiden Wagen'];
  // drei Wagen, zwei Paare in Berührung: je Paar eigene Sperre (Befund 19)
  { const T2 = weltL(), V2 = T2.V, A = [100, 103, 106].map(d => V2.neu('S0_0', d, { v: 0, klasse: 'normal', weg: [0] })); lauf(T2, 25, () => A.forEach((a, i) => { a.v = 0; a.d = 100 + 3 * i; a.warten = 0; }));
    const u2 = T2.ev.filter(e => e.art === 'unfall'); if (u2.length !== 6) f.push('drei Wagen, zwei Paare: ' + u2.length + ' Unfälle in 25 s (Soll 6)'); t6.push('zwei Paare: ' + u2.length); }
  // ein Wagen des Verkehrs fährt einen querenden Läufer an (er bremst nicht, weil die Prüfung ihn nicht als Hindernis meldet) → angefahren, Opfer, vom Verkehr (Befund 9)
  { const T2 = weltL(), { V: V2, leute, ev: ev2 } = T2; laeufer(leute, 15, 200, 0, 1); V2.neu('S0_0', 150, { v: 10, klasse: 'normal', weg: [0] }); lauf(T2, 8);
    const a2 = ev2.filter(e => e.art === 'angefahren'); if (a2.length !== 1 || a2[0].d.opfer !== 15 || a2[0].d.wer !== 'verkehr') f.push('Wagen fährt Läufer an: ' + JSON.stringify(a2.map(e => e.d)) + ' (Soll einmal Opfer 15 vom Verkehr)'); t6.push('Wagen fährt Läufer an: ' + a2.length); }
  // ein Wagen des Verkehrs streift den geparkten Wagen P2, der in die Spur ragt → rempler vom Verkehr (Befund 9)
  { const T2 = weltL(), { V: V2, ev: ev2 } = T2; V2.neu('S0_0', 290, { v: 8, klasse: 'normal', weg: [0] }); V2.belegt.kommtAn('P2'); lauf(T2, 8);   // kommtAn: an der Sperre des Parkverbots vorbei (ein Platz, der in die Spur ragt, liegt im Verbot – erzwungen, damit es den Fall gibt)
    const r2 = ev2.filter(e => e.art === 'rempler' && e.d.geparkt === 'P2'); if (!(V2.z.streift_geparkt > 0)) f.push('Fall leer: der Wagen streifte P2 nicht'); if (r2.length !== 1) f.push('Wagen streift Geparkten: ' + r2.length + ' Rempler (Soll 1)'); t6.push('streift Geparkten: ' + r2.length); }
  pruef(P_('L6'), !f.length, f.length ? f : t6);
}

// ---------- Gesamtwelt (R1–R6, L7, L8) ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR);
const ORT = n => { const o = D0.orte.find(q => q.n === n); if (!o) throw new Error('Sprungpunkt fehlt: ' + n); return { x: o.x, y: o.z, blick: o.blick || 0 }; };
const lade = n => require(path.join(DIR, n + '.js'));
const MOD = () => ({ K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3, FU, L3: lade('leute'), N3, M2: lade('npc2'), P3, P2: lade('polizei2'),
  OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), WT: fs.existsSync(path.join(DIR, 'wagentypen.js')) ? lade('wagentypen') : null, VL });
function weltG(o = {}) {
  const M = MOD(); if (o.ohne) M.VL = null;
  const nur = ['verkehr', 'fuss', 'npc', 'polizei', 'verkehrsleute'];
  const T = GS.baue(M, JSON.parse(DSTR), { saat: o.saat ?? 11, start: (o.stunde ?? 12) * 3600, nur, messen: false, leute: o.leute ?? 3, dichte: o.dichte ?? 1, vl_stumm: o.stumm, sichtbar: o.sichtbar });
  Object.assign(T.W.spieler, o.ort || ORT('Test: Leute – Markt (Streit, Gefahr)'));
  const ev = []; T.W.ereignisse.hoere(e => ev.push({ art: e.art, nr: e.nr, t: T.W.uhr.t, r: T.W.runde, x: e.x, y: e.y, d: e.daten || {}, von: e.von }));
  return Object.assign(T, { ev });
}
// Wahrnehmung in eigener Rechnung (wie NPC I: Sicht in Blickrichtung ±100°, rundum 3 m, Wand, nachts × 0,6; hören durch Wände halb) – Wand über NPC I (frei, in k3-npc geprüft)
function wahr(N, q, ox, oy, art, stunde) {
  const [h, s] = SOLL.arten[art], d = Math.hypot(ox - q.x, oy - q.y), nacht = stunde >= 21 || stunde < 6, sw = s * (nacht ? 0.6 : 1);
  if (d > Math.max(sw, h)) return { sah: false, hoerte: false, d };
  let w = Math.atan2(oy - q.y, ox - q.x) - q.a; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 180 / Math.PI; const fr = N.frei(q.x, q.y, ox, oy);
  return { sah: d <= sw && (d <= 3 || w <= 100) && fr, hoerte: d <= h * (fr ? 1 : 0.5), d };
}
const STAT = { erwart: {}, var: {}, ist: {}, fehl_wahr: [], ohne_wahr: [], n_ev: 0, n_wahr: 0, ziel: 0 };
// je Gruppe zusätzlich nach Band des Profils (Jähzorn bzw. Angst unter 40, 40–60, über 60), damit Gewichte, die am Profil hängen, nicht im Mittel verschwinden
const band = v => v < 40 ? 'u40' : v <= 60 ? '40-60' : 'ue60';
function zaehle(gruppe, g, ist) {
  const s = Object.values(g).reduce((a, b) => a + b, 0); if (!s) return;
  for (const [k, w] of Object.entries(g)) { if (k === 'ignorieren') continue; const p = w / s, key = gruppe + ':' + (ZEIGE[k] || k); STAT.erwart[key] = (STAT.erwart[key] || 0) + p; STAT.var[key] = (STAT.var[key] || 0) + p * (1 - p); }
  const ign = (g.ignorieren || 0) / s, ki = gruppe + ':keine'; STAT.erwart[ki] = (STAT.erwart[ki] || 0) + ign; STAT.var[ki] = (STAT.var[ki] || 0) + ign * (1 - ign);
  const key = gruppe + ':' + (ist || 'keine'); STAT.ist[key] = (STAT.ist[key] || 0) + 1;
}
let RW = null;
if (['R1', 'R2', 'R3', 'L7', 'R5'].some(will)) {
  // R1/R2/R3/L7: Ereignisse der Prüfung an Läufern am Markt; vor jedem Ereignis 5 s Ruhe, gemessen nur Läufer ohne laufende Reaktion
  const T = weltG({ saat: 12 }), { W, F, N, P, ev } = T; RW = T; W.laufe_echt(20);
  // Lage und Blick der Läufer in dem Augenblick, in dem der Kern das Ereignis verarbeitet (Stufe „folgen“, vor seinen eigenen Reaktionen) – die Prüfung rechnet die Wahrnehmung daran selbst (Befund 18)
  let jetzt = null; { const o = T.VL.reagiere.bind(T.VL); T.VL.reagiere = e => { if (e.von === 'pruefung') jetzt = new Map(F.leute.map(m => [m.nr, F.lage(m)])); o(e); }; }
  const z = W.zufall.strang('pruefung-b4'), arten = ['hupen', 'sirene', 'raser', 'rempler', 'beinahe', 'unfall', 'angefahren'];
  const helfer = [], melder = [], opfer = [], unfaelle = [], offen = [], verh = { n: 0, fehl: [] };
  // Helfer und Melder werden 10 s nach ihrem Start gemessen (Abstand zum Ort gegen den Abstand beim Start)
  const messe = () => { for (const h of offen) if (!h.fertig && T.W.uhr.t - h.t0 >= 10 * T.W.uhr.tempo) { h.fertig = true; const q = F.leute.includes(h.m) ? F.lage(h.m) : null; h.d1 = q ? Math.hypot(q.x - h.ox, q.y - h.oy) : null; h.rest1 = q && P ? P.rest(h.m) : null; const r = N.r.get(h.m.nr); h.tel = !!(r && r.zeige === 'telefoniert') || h.tel; } };   // Melder: Weg zur nächsten Zelle (Polizei I) vorher/nachher
  for (let k = 0; k < SOLL.runden * arten.length; k++) {
    if (k === SOLL.runden * arten.length / 2) W.uhr.stelle(22);   // zweite Hälfte nachts: Sicht × 0,6 (wie NPC I)
    const art = arten[k % arten.length], sp = W.spieler, nah = F.leute.filter(m => { const q = F.lage(m); return Math.hypot(q.x - sp.x, q.y - sp.y) < 60 && !N.r.has(m.nr); });
    messe(); if (!nah.length) { W.laufe_echt(5); continue; }
    const m0 = nah[z.ganz(nah.length)], q0 = F.lage(m0), ox = q0.x + z.zwischen(-3, 3), oy = q0.y + z.zwischen(-3, 3);
    const ziel = art === 'hupen' || art === 'beinahe' ? m0.nr : undefined, op = art === 'angefahren' ? m0.nr : undefined;
    const vorher = new Map(F.leute.map(m => [m.nr, N.r.get(m.nr) || null])), lage0 = new Map(F.leute.map(m => [m.nr, F.lage(m)])), st = W.uhr.stunde;
    const melder_vor = new Set(P ? P.melder.keys() : []);   // beschäftigt: laufende Reaktion gleicher oder höherer Schwere (endet sie in diesem Schritt, ist er frei) oder Melder
    const nr = W.ereignisse.melde(art, { x: ox, y: oy, reichweite: 60, dauer: 30, von: 'pruefung', daten: { wer: 'pruefung', ziel, opfer: op } });
    jetzt = null; W.schritt();   // in diesem Schritt verteilt die Welt das Ereignis, und der Kern rechnet
    STAT.n_ev++;
    if (!jetzt) { STAT.fehl_wahr.push('Ereignis nicht verarbeitet: ' + art); continue; }
    for (const m of F.leute) { if (!lage0.has(m.nr) || !jetzt.has(m.nr)) continue; const r = N.r.get(m.nr), neu = r && r !== vorher.get(m.nr) && r.ev === nr ? r : null;
      const r0 = vorher.get(m.nr); if (r0 || melder_vor.has(m.nr)) { if (neu && op !== m.nr && (melder_vor.has(m.nr) || (r0.schwere >= SOLL.arten[art][2] && r0.dauer - r0.t > 0.1))) STAT.fehl_wahr.push('beschäftigt und doch reagiert: ' + art + ' ' + neu.zeige + (r0 ? ' (lief: ' + r0.art + ', Schwere ' + r0.schwere + ')' : ' (Melder)')); continue; }
      const q = jetzt.get(m.nr), w = op === m.nr ? { sah: true, hoerte: true } : wahr(N, q, ox, oy, art, st);
      if (op === m.nr) { if (!neu || neu.zeige !== 'liegt') STAT.fehl_wahr.push('Opfer ' + (neu ? neu.zeige : 'ohne Reaktion')); else opfer.push({ m, t0: W.uhr.t }); continue; }
      if (!w.sah && !w.hoerte) { if (neu) STAT.ohne_wahr.push(art + ' ' + w.d.toFixed(1) + ' m: ' + neu.zeige); continue; }
      STAT.n_wahr++;
      const rolle = ziel === m.nr ? 'ziel' : w.sah ? 'sah' : 'hoerte'; if (rolle === 'ziel') STAT.ziel++;
      const fb = F.K[m.e] && F.K[m.e][2] === 'uebergang' && m.quert;
      const pr = N.profil(m), gw = gewichte(art, rolle, pr, fb), ist = neu ? neu.zeige : null;
      zaehle(art + '/' + rolle, gw, ist); zaehle(art + '/' + rolle + '/J' + band(pr.jaehzorn), gw, ist); zaehle(art + '/' + rolle + '/A' + band(pr.angst), gw, ist); zaehle(art + '/' + rolle + '/' + (pr.alter === 'alt' ? 'alt' : 'nicht alt'), gw, ist);
      if (neu && (neu.zeige === 'hilft' || neu.zeige === 'ruft Polizei')) { const h = { m, ox, oy, d0: Math.hypot(q.x - ox, q.y - oy), t0: W.uhr.t, rest0: P ? P.rest(m) : null }; offen.push(h); (neu.zeige === 'hilft' ? helfer : melder).push(h); }
    }
    if (art === 'unfall' || art === 'angefahren') unfaelle.push(nr);
    // Verhalten passt zur Anzeige (Befund 17, statt nur r.zeige zu lesen): nach 1 s – stehen (schimpft, schaut, gafft, liegt, telefoniert; auf dem Übergang nur liegt), weg vom Ort (flieht mindestens 2 m),
    // hin (hilft: näher oder bis 5,5 m), unterwegs (ruft Polizei: mindestens 1 m) – nur wer in der Sekunde dieselbe Reaktion behielt
    { const vor1 = F.leute.map(m => [m, N.r.get(m.nr), F.lage(m)]).filter(x => x[1] && x[1].ev === nr && x[1].zeige); W.laufe_echt(1);
      for (const [m, r, q] of vor1) { if (!F.leute.includes(m) || N.r.get(m.nr) !== r) continue; const q1 = F.lage(m), d = Math.hypot(q1.x - q.x, q1.y - q.y), uebg = F.K[m.e][2] === 'uebergang', ort0 = Math.hypot(q.x - ox, q.y - oy), ort1 = Math.hypot(q1.x - ox, q1.y - oy); verh.n++;
        const z_ = r.zeige; let ok = true;
        const amKnoten = m.s <= 0.05 && d <= 2.0;   // am Anfang einer Kante: am Knoten wechselt die Lage der Seite (Ecke 0,3 m, Gehweg m.seite bis 0,8 m, gespiegelt) – fuss.js, ohne Bewegung längs der Kante (beobachtet bis 1,83 m)
        if (['schimpft', 'schaut', 'gafft', 'telefoniert'].includes(z_)) ok = uebg || d <= 0.3 || amKnoten; else if (z_ === 'liegt') ok = d <= 0.3 || amKnoten; else if (z_ === 'flieht') ok = d >= 2 && ort1 > ort0; else if (z_ === 'hilft') ok = ort1 < ort0 || ort1 <= 5.5; else if (z_ === 'ruft Polizei') ok = d >= 1;
        const geht = ['flieht', 'hilft', 'ruft Polizei'].includes(z_), key = geht ? 'geht' : 'steht'; verh[key] = (verh[key] || 0) + 1;
        if (!ok) { verh['falsch_' + key] = (verh['falsch_' + key] || 0) + 1; if (verh.fehl.length < 6 || (!geht && verh.fehl.length < 12)) verh.fehl.push(z_ + ': ' + d.toFixed(2) + ' m in 1 s, zum Ort ' + ort0.toFixed(1) + ' → ' + ort1.toFixed(1) + (uebg ? ' (Übergang)' : '') + (process.env.B4_DEBUG ? ' [' + F.K[m.e][2] + ' v' + m.v.toFixed(2) + ' s' + m.s.toFixed(1) + '/' + F.K[m.e][3].toFixed(1) + ' r.t' + r.t.toFixed(1) + '/' + r.dauer.toFixed(1) + ']' : '')); } } }
    W.laufe_echt(4);
  }
  W.laufe_echt(10); messe(); RW.verh = verh; RW.helfer = helfer; RW.melder = melder; RW.opfer = opfer; RW.unfaelle = unfaelle;
}
// ================= R1 Wahrnehmung =================
if (will('R1')) {
  const f = []; if (STAT.ohne_wahr.length) f.push(STAT.ohne_wahr.length + ' Reaktionen ohne Wahrnehmung: ' + STAT.ohne_wahr.slice(0, 4).join('; ')); if (STAT.fehl_wahr.length) f.push(STAT.fehl_wahr.slice(0, 4).join('; '));
  if (STAT.n_ev < SOLL.runden * 5 || STAT.n_wahr < 300 || STAT.ziel < 40) f.push('Fall leer: ' + STAT.n_ev + ' Ereignisse, ' + STAT.n_wahr + '× wahrgenommen, ' + STAT.ziel + ' Ziele');
  pruef(P_('R1'), !f.length, f.length ? f : [STAT.n_ev + ' Ereignisse, ' + STAT.n_wahr + '× wahrgenommen (' + STAT.ziel + ' als Ziel), keine Reaktion ohne Wahrnehmung, keine bei laufender Reaktion oder Meldung']);
}
// ================= R2 Anteile =================
// dazu Einzelversuche (Fassung 2, Gegenproben R09, R10, R12, R26–R28 blieben grün): je Art 300 Läufer (Unfall 800, angefahren 2000), das Ereignis 1 m neben ihm (rundum gesehen), gezählt nur seine Reaktion – als Ziel (hupen, beinahe) oder als Sehender
if (will('R2')) {
  const T = weltG({ saat: 25, leute: 4 }), { W, F, N } = T; W.laufe_echt(10); let jetzt = null; { const o = T.VL.reagiere.bind(T.VL); T.VL.reagiere = e => { if (e.von === 'pruefung') jetzt = new Map(F.leute.map(m => [m.nr, F.lage(m)])); o(e); }; }
  const opfer_weit = () => F.leute.find(x => !N.r.has(x.nr));
  for (const art of ['hupen', 'beinahe', 'sirene', 'raser', 'rempler', 'unfall', 'angefahren']) { let n = 0, versuch = 0; const soll_n = art === 'angefahren' ? 2000 : art === 'unfall' ? 800 : 300;   // angefahren 2000: helfen ×1 statt ×0,5 muss bei 4,5 σ auffallen (Gegenprobe R10; mit 800 blieb sie grün)
    while (n < soll_n && versuch < 20000) { versuch++; const frei = F.leute.filter(m => !N.r.has(m.nr) && F.K[m.e][2] !== 'uebergang'); if (!frei.length) { W.laufe_echt(3); continue; }
      const m = frei[versuch % frei.length], q = F.lage(m), zl = art === 'hupen' || art === 'beinahe', op = art === 'angefahren' ? (frei.find(x => x !== m && Math.hypot(F.lage(x).x - q.x, F.lage(x).y - q.y) > 80) || null) : null;
      if (art === 'angefahren' && !op) { W.laufe_echt(1); continue; }
      jetzt = null; const nr = W.ereignisse.melde(art, { x: q.x + 1, y: q.y, dauer: 30, von: 'pruefung', daten: zl ? { ziel: m.nr } : op ? { opfer: op.nr } : {} }); W.schritt();
      if (!jetzt || !jetzt.has(m.nr) || !F.leute.includes(m)) continue; const w = wahr(N, jetzt.get(m.nr), q.x + 1, q.y, art, W.uhr.stunde); if (!w.sah && !w.hoerte) continue; n++;   // 1 m daneben kann eine Wand sein: dann nur gehört
      const r = N.r.get(m.nr), ist = r && r.ev === nr ? r.zeige : null, pr = N.profil(m), rolle = zl ? 'ziel' : w.sah ? 'sah' : 'hoerte', gw = gewichte(art, rolle, pr, false), g = 'einzel:' + art + '/' + rolle;
      zaehle(g, gw, ist); zaehle(g + '/J' + band(pr.jaehzorn), gw, ist); zaehle(g + '/A' + band(pr.angst), gw, ist); zaehle(g + '/G' + band(pr.gesetz), gw, ist); zaehle(g + '/' + (pr.alter === 'alt' ? 'alt' : 'nicht alt'), gw, ist); }
    if (n < soll_n) STAT.einzel_leer = (STAT.einzel_leer || []).concat([art + ' ' + n]); }
}
if (will('R2')) {
  const f = [], t = [], keys = new Set([...Object.keys(STAT.erwart), ...Object.keys(STAT.ist)]);
  for (const k of [...keys].sort()) { const e = STAT.erwart[k] || 0, v = STAT.var[k] || 0, i = STAT.ist[k] || 0, s = Math.sqrt(v);
    if (Math.abs(i - e) > SOLL.sigma * s + 0.5) f.push(k + ': ' + i + ' statt ' + e.toFixed(1) + ' ± ' + (SOLL.sigma * s).toFixed(1)); if (e >= 3 && !/\/([JAG]|alt|nicht alt)/.test(k)) t.push(k + ' ' + i + '/' + e.toFixed(0)); }
  if (STAT.einzel_leer) f.push('Fall leer: Einzelversuche ' + STAT.einzel_leer.join(', '));
  for (const k of ['einzel:unfall/sah/alt:gafft', 'unfall/sah:hilft', 'unfall/sah:ruft Polizei', 'unfall/sah:gafft', 'hupen/ziel:schimpft', 'beinahe/ziel:schimpft', 'raser/sah:schimpft', 'sirene/sah:schaut']) if (!(STAT.ist[k] > 0)) f.push('Fall leer: ' + k);
  pruef(P_('R2'), !f.length, f.length ? f : ['beobachtet/erwartet: ' + t.join(', ')]);
}
// ================= R3 Helfen, Polizei rufen, Opfer =================
if (will('R3')) {
  const f = [], T = RW, { F, ev } = T;
  let hin = 0, hn = 0, weg = 0, wn = 0;
  for (const h of RW.helfer) { if (h.d1 === null || h.d1 === undefined) continue; hn++; if (h.d1 <= SOLL.helfen_m + 0.5 || h.d1 < h.d0 - 2) hin++; }
  // Polizei rufen (Fassung 2, Befund 7): der Weg zur nächsten Zelle (Polizei I, rest) wird kürzer, oder er telefoniert schon
  for (const h of RW.melder) { if (h.d1 === null || h.d1 === undefined) continue; wn++; if (h.tel || (h.rest1 !== null && h.rest1 < h.rest0 - 1)) weg++; }
  if (hn < 5 || wn < 3) f.push('Fall leer: ' + hn + ' Helfer, ' + wn + ' Melder nach 10 s noch da');
  if (hin < 0.8 * hn) f.push('nur ' + hin + ' von ' + hn + ' Helfern gingen hin'); if (weg < 0.8 * wn) f.push('nur ' + weg + ' von ' + wn + ' Meldern gingen zur Zelle');
  const um = ev.filter(e => e.art === 'unfall_meldung'), je = new Map(); for (const e of um) je.set(e.d.ereignis, (je.get(e.d.ereignis) || 0) + 1);
  if ([...je.values()].some(n => n > 1)) f.push('mehrere Meldungen je Unfall'); if (!um.length) f.push('Fall leer: keine unfall_meldung');
  if (um.some(e => !RW.unfaelle.includes(e.d.ereignis))) f.push('Meldung ohne Unfall');
  // gemeldet wird an der Zelle oder der Wache (Knoten der Polizei I), nicht am Unfallort
  { const P = T.P, ziele = [...P.tel, P.wache.tuer].map(k => F.P[k]); const weit = um.filter(e => !ziele.some(q => Math.hypot(q[0] - e.x, q[1] - e.y) <= 1)); if (weit.length) f.push(weit.length + ' Meldungen nicht an einer Zelle'); }
  // an einer Telefonzelle (Sprungpunkt der Polizei am Markt): drei Unfälle 12 m davon – wer die Polizei ruft, geht zur Zelle und telefoniert; je Unfall höchstens eine Meldung, auch wenn mehrere anrufen
  { const T4 = weltG({ saat: 23, leute: 4, ort: ORT('Test: Polizei – Telefonzelle am Markt') }), W4 = T4.W, F4 = T4.F, N4 = T4.N, ev4 = T4.ev; W4.laufe_echt(15); const tel = {}, nr4 = [];
    for (let k = 0; k < 3; k++) { const sp = W4.spieler, n = W4.ereignisse.melde('unfall', { x: sp.x + 12 * Math.cos(k * 2), y: sp.y + 12 * Math.sin(k * 2), dauer: 30, von: 'pruefung', daten: {} }); nr4.push(n);
      for (let s_ = 0; s_ < 40 * 30; s_++) { W4.schritt(); for (const [nr, r] of N4.r) if (r.zeige === 'telefoniert') { const e_ = r.ev; (tel[e_] = tel[e_] || new Set()).add(nr); } } }
    const m4 = ev4.filter(e => e.art === 'unfall_meldung'), je4 = {}; for (const e of m4) je4[e.d.ereignis] = (je4[e.d.ereignis] || 0) + 1;
    if (Object.values(je4).some(n => n > 1)) f.push('an der Zelle: mehrere Meldungen je Unfall ' + JSON.stringify(je4)); if (!Object.values(tel).some(x => x.size >= 2)) f.push('Fall leer: an der Zelle telefonierten nie zwei zum selben Unfall (' + JSON.stringify(Object.fromEntries(Object.entries(tel).map(([k, v]) => [k, v.size]))) + ')');
    RW.zelle = { tel: Object.values(tel).map(x => x.size), meld: m4.length }; }
  // Verhalten passt zur Anzeige (aus der Schleife der Runden)
  // stehende Reaktionen (schimpft, schaut, gafft, liegt, telefoniert) ausnahmslos; gehende mindestens 90 % – deren Weg wählt NPC I am Knoten (er kann über den Ort hinweg führen)
  { const V_ = RW.verh, fs = V_.falsch_steht || 0, fg = V_.falsch_geht || 0; if (fs || fg > 0.1 * (V_.geht || 0)) f.push('Verhalten nicht wie angezeigt: stehend ' + fs + ' von ' + (V_.steht || 0) + ', gehend ' + fg + ' von ' + (V_.geht || 0) + ': ' + V_.fehl.join('; ')); if (!(V_.geht > 50)) f.push('Fall leer: nur ' + (V_.geht || 0) + ' gehende Reaktionen beobachtet'); } if (RW.verh.n < 200) f.push('Fall leer: nur ' + RW.verh.n + ' Reaktionen beobachtet');
  // Opfer auf dem Übergang (Befund 4): ein Läufer, der gerade quert, wird angefahren – er bleibt 20 s liegen (bewegt sich höchstens 0,3 m) und geht danach weiter
  { const T3 = weltG({ saat: 19, leute: 3, ort: ORT('Test: Fußgänger – Ampel-Übergang') }), W3 = T3.W, F3 = T3.F, N3_ = T3.N; let m = null;
    for (let k = 0; k < 120 * 30 && !m; k++) { W3.schritt(); m = F3.leute.find(x => F3.K[x.e][2] === 'uebergang' && x.quert && x.s > 1 && x.s < F3.K[x.e][3] - 2 && !N3_.r.has(x.nr)) || null; }
    if (!m) f.push('Fall leer: kein Läufer auf einem Übergang'); else { const q0 = F3.lage(m); W3.ereignisse.melde('angefahren', { x: q0.x, y: q0.y, dauer: 30, von: 'pruefung', daten: { opfer: m.nr } }); W3.schritt(); W3.schritt();
      let dmax = 0; for (let k = 0; k < 19 * 30; k++) { W3.schritt(); if (!F3.leute.includes(m)) break; const q = F3.lage(m); dmax = Math.max(dmax, Math.hypot(q.x - q0.x, q.y - q0.y)); }
      for (let k = 0; k < 6 * 30; k++) W3.schritt(); const q2 = F3.leute.includes(m) ? F3.lage(m) : null;
      if (dmax > 0.3) f.push('Opfer auf dem Übergang bewegte sich ' + dmax.toFixed(2) + ' m, während es liegt'); if (q2 && !(m.v > 0.5)) f.push('Opfer geht nach dem Liegen nicht weiter (Tempo ' + m.v.toFixed(2) + ')');
      RW.ueb = { dmax, v: m.v }; } }
  if (!RW.opfer.length) f.push('Fall leer: kein Opfer');
  // Dauer: je Ziel eines Beinahe-Unfalls die Zeit, bis seine Reaktion endet (schimpft 3–6 s, schaut 2–4 s, flieht 8–15 s) und Opfer liegen 20 s
  const DA = {}; { const T2 = weltG({ saat: 17, leute: 2 }), W2 = T2.W, F2 = T2.F, N2 = T2.N; W2.laufe_echt(5);
    for (let k = 0; k < 80; k++) { const sp = W2.spieler, c = F2.leute.filter(m => !N2.r.has(m.nr) && Math.hypot(F2.lage(m).x - sp.x, F2.lage(m).y - sp.y) < 60); if (!c.length) { W2.laufe_echt(2); continue; }
      const m = c[k % c.length], q = F2.lage(m), art = k % 8 === 7 ? 'angefahren' : k % 8 === 3 ? 'unfall' : 'beinahe';   // unfall: der Läufer selbst sah ihn (gafft, hilft, ruft Polizei)
      W2.ereignisse.melde(art, { x: q.x + 1, y: q.y, dauer: 30, von: 'pruefung', daten: art === 'beinahe' ? { ziel: m.nr } : art === 'unfall' ? {} : { opfer: m.nr } }); W2.schritt(); W2.schritt();
      const r = N2.r.get(m.nr); if (!r || !r.zeige) continue; let n = 0; while (N2.r.get(m.nr) === r && F2.leute.includes(m) && n < 50 * 30) { W2.schritt(); n++; }
      if (F2.leute.includes(m) && N2.r.get(m.nr) !== r) (DA[r.zeige] = DA[r.zeige] || []).push((n + 2) / 30); } }
  const BAND = { schimpft: SOLL.dauer.schimpfen, schaut: SOLL.dauer.schauen, flieht: SOLL.dauer.fliehen, liegt: SOLL.dauer.liegt, gafft: SOLL.dauer.gaffen };
  for (const [z, l] of Object.entries(DA)) { const b = BAND[z]; if (!b) continue; const aus = l.filter(x => x < b[0] - 0.15 || x > b[1] + 0.15); if (aus.length) f.push(z + ': Dauer ' + aus.map(x => x.toFixed(1)).join(', ') + ' s außerhalb ' + b.join('–') + ' s'); }
  for (const z of ['schimpft', 'schaut', 'liegt', 'flieht', 'gafft']) if (!(DA[z] && DA[z].length)) f.push('Fall leer: keine Dauer für „' + z + '“');
  pruef(P_('R3'), !f.length, f.length ? f : ['Dauer ' + Object.entries(DA).map(([z, l]) => z + ' ' + Math.min(...l).toFixed(1) + '–' + Math.max(...l).toFixed(1) + ' s (' + l.length + ')').join(', ') + '; ' + hin + ' von ' + hn + ' Helfern nach 10 s am Ort oder 2 m näher, ' + weg + ' von ' + wn + ' Meldern auf dem Weg zur Zelle oder am Telefon; ' + um.length + ' Meldungen zu ' + je.size + ' Unfällen (je höchstens eine, an einer Zelle); ' + RW.opfer.length + ' Opfer liegen; Verhalten wie angezeigt: stehend ' + (RW.verh.steht || 0) + ' (ohne Ausnahme), gehend ' + ((RW.verh.geht || 0) - (RW.verh.falsch_geht || 0)) + ' von ' + (RW.verh.geht || 0) + '; an der Zelle telefonierten je Unfall ' + (RW.zelle ? RW.zelle.tel.join('/') + ', Meldungen ' + RW.zelle.meld : '–') + '; Opfer auf dem Übergang ' + (RW.ueb ? RW.ueb.dmax.toFixed(2) + ' m bewegt, danach ' + RW.ueb.v.toFixed(1) + ' m/s' : '–')]);
}
// ================= L7 Unfall ohne Fahndung =================
if (will('L7')) {
  const f = [], { ev, P } = RW;
  const z = ev.filter(e => e.art === 'zeuge_will_melden' || e.art === 'polizei_meldung' || e.art === 'fahndung_stufe');
  if (z.length) f.push(z.length + ' Polizei-Ereignisse aus Verkehrs-Anlässen: ' + z.slice(0, 3).map(e => e.art).join(', '));
  if (P && P.fahndung && (P.fahndung.stufe || P.fahndung.punkte)) f.push('Fahndung läuft (Stufe ' + P.fahndung.stufe + ', Punkte ' + P.fahndung.punkte + ')'); if (ev.some(e => e.art === 'panik')) f.push('Panik aus Verkehrs-Anlässen');
  pruef(P_('L7'), !f.length, f.length ? f : ['keine Meldung an die Polizei, keine Fahndung, keine Panik aus ' + STAT.n_ev + ' Ereignissen; Meldungen nur als unfall_meldung']);
}
// ================= R4 Schimpfen nach dem Ausweichen =================
if (will('R4')) {
  const f = [], t = []; let faelle = 0, danach = 0, zu_frueh = 0, erw = 0;
  for (let saat = 30; saat < 70; saat++) {
    const T = weltG({ saat, leute: 1 }), { W, F, N } = T; W.laufe_echt(1);
    F.leute.length = 0; const sp = W.spieler; const g = F.gehwege.filter(g => g.l > 60 && F.K[g.i][2] === 'gehweg').sort((a, b) => Math.hypot(a.x - sp.x, a.y - sp.y) - Math.hypot(b.x - sp.x, b.y - sp.y))[(saat - 30) % 20];
    const m = F.neu(g.i, F.K[g.i][3] / 2, true); m.v = 1.3; const q0 = F.lage(m), ux = Math.cos(q0.a), uy = Math.sin(q0.a), off = [0, 0.3, -0.3, 0.6][saat % 4];   // seitlicher Versatz der Bahn zum Läufer (m)
    const c = auto(q0.x + ux * 30 - uy * off, q0.y + uy * 30 + ux * off, Math.atan2(-uy, -ux), 8); T.auto = c; Object.assign(W.spieler, { x: c.x, y: c.y, blick: c.a });
    let aus = false, ende = null, bein = false, r_vl = null, aus0 = null;   // aus0: Runde, in der das Ausweichen begann (NPC I: 3 s, REGELN.auto.dauer_s)
    for (let k = 0; k < 8 * 30; k++) { fahre(c, 1 / 30); W.spieler.x = c.x; W.spieler.y = c.y; W.schritt();
      const r = N.r.get(m.nr); if (r && r.art === 'ausweichen') { if (!aus) aus0 = W.runde; aus = true; } else if (aus && ende === null) ende = W.runde;
      if (T.ev.some(e => e.art === 'beinahe' && e.d.ziel === m.nr)) bein = true;
      if (aus && r && r.zeige && r.art !== 'ausweichen' && r_vl === null) {   // erst ab dem Ausweichen (vorher kann er auf anderes reagiert haben, z. B. Raser)
        r_vl = W.runde; if (ende === null || (r.zeige !== 'liegt' && W.runde < aus0 + 3 * 30 - 2)) zu_frueh++; } }
    if (process.env.B4_DEBUG) console.log('R4', saat, 'aus', aus, 'bein', bein, 'ende', ende, 'r_vl', r_vl, JSON.stringify(T.ev.filter(e => SOLL.arten[e.art]).map(e => [e.art, e.d.ziel, e.d.opfer])));
    if (aus && bein) { faelle++; if (r_vl !== null) danach++; const gw = gewichte('beinahe', 'ziel', N.profil(m)), s = Object.values(gw).reduce((a, b) => a + b, 0); erw += 1 - gw.ignorieren / s; }
  }
  // dazu 300 Läufer, die gerade ausweichen (Reaktion von NPC I wie in autos(), 1 s): ein Beinahe-Unfall mit ihm als Ziel – erst danach reagiert er, mit den Gewichten des Ziels (Gegenprobe R29)
  let n4 = 0, e4 = 0, v4 = 0, ist4 = 0, frueh4 = 0; { const T = weltG({ saat: 27, leute: 4 }), { W, F, N } = T; W.laufe_echt(10);
    for (let k = 0; k < 3000 && n4 < 300; k++) { const frei = F.leute.filter(m => !N.r.has(m.nr) && F.K[m.e][2] === 'gehweg'); if (!frei.length) { W.laufe_echt(2); continue; }
      const m = frei[k % frei.length], q = F.lage(m); N.r.set(m.nr, { art: 'ausweichen', ev: 0, schwere: 4, x: q.x, y: q.y, t: 0, dauer: 1, v0: m.v, v: m.v, ziel: m.seite, da: false });
      const nr = W.ereignisse.melde('beinahe', { x: q.x + 1, y: q.y, dauer: 30, von: 'pruefung', daten: { ziel: m.nr } }); W.schritt(); let r = null;
      for (let s_ = 0; s_ < 45 && F.leute.includes(m); s_++) { const x = N.r.get(m.nr); if (x && x.zeige && x.ev === nr) { r = x; if (s_ < 28) frueh4++; break; } W.schritt(); }
      if (!F.leute.includes(m)) continue; n4++; const gw = gewichte('beinahe', 'ziel', N.profil(m)), sm = Object.values(gw).reduce((a, b) => a + b, 0), p_ = 1 - gw.ignorieren / sm; e4 += p_; v4 += p_ * (1 - p_); if (r) ist4++; } }
  if (n4 < 300) f.push('Fall leer: nur ' + n4 + ' Ausweichende'); if (frueh4) f.push(frueh4 + '× schon während des Ausweichens (1 s) reagiert');
  if (Math.abs(ist4 - e4) > SOLL.sigma * Math.sqrt(v4) + 0.5) f.push('nach dem Ausweichen reagierten ' + ist4 + ' von ' + n4 + ' (erwartet ' + e4.toFixed(1) + ' ± ' + (SOLL.sigma * Math.sqrt(v4)).toFixed(1) + ')');
  t.push('300 Ausweichende: danach reagierten ' + ist4 + ' (erwartet ' + e4.toFixed(1) + '), schon währenddessen ' + frueh4);
  if (faelle < 12) f.push('Fall leer: nur ' + faelle + ' Läufer wichen aus und bekamen ein Beinahe'); if (zu_frueh) f.push(zu_frueh + '× während des Ausweichens reagiert');
  if (faelle && Math.abs(danach - erw) > SOLL.sigma * Math.sqrt(erw * (1 - erw / faelle)) + 1) f.push('danach reagiert ' + danach + ' von ' + faelle + ' (erwartet ' + erw.toFixed(1) + ')');
  pruef(P_('R4'), !f.length, f.length ? f : [t.join('; ') + '; ' + faelle + ' Läufer wichen dem Spieler aus (Beinahe-Unfall), danach reagierten ' + danach + ' (erwartet ' + erw.toFixed(1) + '), keiner schon während des Ausweichens']);
}
// ================= R5 Rang und Melder =================
if (will('R5')) {
  const f = [], T = weltG({ saat: 13 }), { W, F, N, P } = T; W.laufe_echt(10);
  const sp = W.spieler, nah = F.leute.filter(m => { const q = F.lage(m); return Math.hypot(q.x - sp.x, q.y - sp.y) < 60 && !N.r.has(m.nr); }).slice(0, 12);
  if (nah.length < 2) f.push('Fall leer: ' + nah.length + ' Läufer');
  // (a) laufende Reaktion der Schwere 3 (flieht vor einer Gefahr): Hupen, Beinahe, Unfall gehen nicht vor
  const a = nah[0], b = nah[1]; const qa = F.lage(a); N.starte(a, 'fliehen', 3, [qa.x + 10, qa.y], 999, 30);
  // (b) ein Melder der Polizei (Zeuge eines Raubs) wird von nichts unterbrochen
  const qb = F.lage(b); W.ereignisse.melde('zeuge_will_melden', { x: qb.x, y: qb.y, reichweite: 0, dauer: 60, von: 'npc', daten: { ereignis: 999999, art: 'raub_passant', nr: b.nr, beschreibung: true } }); W.schritt(); W.schritt();
  if (!P || !P.melder.has(b.nr)) f.push('Fall leer: kein Melder');
  const ra = N.r.get(a.nr);
  for (const art of ['hupen', 'beinahe', 'unfall']) { for (const m of [a, b]) { const q = F.lage(m); W.ereignisse.melde(art, { x: q.x + 1, y: q.y, dauer: 30, von: 'pruefung', daten: { ziel: m.nr } }); W.schritt(); W.schritt();
    const r = N.r.get(m.nr); if (m === a && r !== ra) f.push('Fliehender (Schwere 3) reagiert auf ' + art); if (m === b && r && r.zeige) f.push('Melder reagiert auf ' + art + ' (' + r.zeige + ')'); } }
  // (c) umgekehrt (Befund 21): wer auf Hupen schimpft oder schaut (Schwere 0,5), nimmt ein Verbrechen der Schwere 1 (Bedrohung) neben sich wahr und ist für NPC I nicht „beschäftigt“
  W.laufe_echt(45);   // erst alle Reaktionen auf (a) und (b) auslaufen lassen
  let umg = 0, c_ = 0; for (const m of F.leute.filter(x => !N.r.has(x.nr)).slice(0, 30)) { const q = F.lage(m); const hn = W.ereignisse.melde('hupen', { x: q.x + 1, y: q.y, dauer: 30, von: 'pruefung', daten: { ziel: m.nr } }); W.schritt(); W.schritt();
    const r = N.r.get(m.nr); if (!r || !r.zeige || r.ev !== hn) continue; c_++; const q1 = F.lage(m); W.ereignisse.melde('bedrohung', { x: q1.x + 1, y: q1.y, reichweite: 8, dauer: 60, von: 'spieler', daten: {} }); W.schritt(); W.schritt();
    const z = N.zeugen.filter(x => x.nr === m.nr && x.art === 'bedrohung').pop(); if (process.env.B4_DEBUG) console.log('R5c', m.nr, r.zeige, r.schwere, z ? z.reaktion : 'kein Zeuge', N.zeugen.length); if (!z || z.reaktion === 'beschaeftigt') umg++; }
  if (!c_) f.push('Fall leer: keiner reagierte auf Hupen'); if (umg) f.push(umg + ' von ' + c_ + ' Läufern, die auf Hupen reagierten, galten für eine Bedrohung neben sich als beschäftigt');
  pruef(P_('R5'), !f.length, f.length ? f : ['Fliehender (Schwere 3) und Melder der Polizei reagieren nicht auf Hupen, Beinahe, Unfall; ' + c_ + ' Angehupte nehmen eine Bedrohung neben sich als Zeugen wahr (nicht beschäftigt)']);
}
// ================= R6 Gleichlauf =================
if (will('R6')) {
  const f = [];
  const sum = T => { const N = T.N, F = T.F, V = T.V; const z = [V.zustand(), N.zustand(), F.leute.map(m => [m.nr, m.e, +m.s.toFixed(3)])]; return JSON.stringify(z).length + ':' + require('crypto').createHash('sha1').update(JSON.stringify(z)).digest('hex').slice(0, 12); };
  // Bahnhof 8 Uhr, 300 echte s: dort hupen Wagen des Verkehrs (L8) – ein Kern, der beim Erkennen etwas ändert, fiele auf
  const lauf2 = o => { const T = weltG(Object.assign({ saat: 41, stunde: 8, leute: 1, ort: ORT('Test: Bus – Bahnhof (Linien 2 und 3)') }, o)), st = aufFahrbahn(T); Object.assign(T.W.spieler, { x: st.x, y: st.y });
    for (let k = 0; k < 300 * 30; k++) { T.V.hindernisse = [{ x: st.x, y: st.y, r: 0.5 }]; T.W.schritt(); } return { s: sum(T), T }; };   // du stehst auf der Fahrbahn: Wagen hupen
  const ohne = lauf2({ ohne: true }), stumm = lauf2({ stumm: true }), a = lauf2({}), b = lauf2({});
  if (ohne.s !== stumm.s) f.push('der Kern ohne Ereignisse (stumm) ändert Verkehr, Leute oder NPC I');
  const nst = stumm.T.ev.filter(e => SOLL.arten[e.art] || e.art === 'unfall_meldung').length; if (nst) f.push('der stumme Kern meldete ' + nst + ' Ereignisse');
  if (a.s !== b.s || a.T.W.pruefsumme() !== b.T.W.pruefsumme()) f.push('zweimal verschieden');
  if (!stumm.T.VL || !stumm.T.VL.z || !(stumm.T.VL.z.hupen > 0)) f.push('Fall leer: der stumme Kern erkannte kein Hupen');
  pruef(P_('R6'), !f.length, f.length ? f : ['ohne Kern = Kern stumm (Verkehr, NPC I, Läufer gleich nach 300 s am Bahnhof, du auf der Fahrbahn); mit Kern zweimal gleich (' + a.T.W.pruefsumme() + ')']);
}
// Spieler zu Fuß auf der Fahrbahn (wie der Motor: V.hindernisse = Spieler mit 0,5 m): die Mitte einer Spur (mindestens 100 m lang, also über 40 m vor der Haltelinie) einer Haupt- oder Sammelstraße am nächsten am Sprungpunkt
function aufFahrbahn(T) { const sp = T.W.spieler; let best = null, bd = Infinity; for (const r of D0.k3v.netz.richtungen) { if (r.kl !== 'haupt' && r.kl !== 'sammel') continue; for (const s of r.spuren) { const L = PN.laenge(s.p); if (L < 100) continue; const q = V3.lage({ p: s.p, l: L, s: (() => { const a = [0]; for (let i = 1; i < s.p.length; i++) a.push(a[i - 1] + Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1])); return a; })() }, L / 2); const d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d < bd) { bd = d; best = q; } } } return best; }
// ================= L8 Langlauf =================
if (will('L8')) {
  const f = [], t = [];
  for (const [ort, stunde] of [['Test: Leute – Markt (Streit, Gefahr)', 17], ['Test: Bus – Bahnhof (Linien 2 und 3)', 8]]) {
    const T = weltG({ saat: 41, stunde, leute: 1, ort: ORT(ort) }), { W, V, ev, F } = T; let fehl = 0, n = 0; const vorher = new Map(), st = aufFahrbahn(T), steh = new Map(), jeAuto = new Map(), fehlt = [];
    for (let k = 0; k < 300 * 30; k++) { if (k % 3 === 0) for (const a of V.autos) vorher.set(a.nr, { v: a.v, warten: a.warten }); if (k === 150 * 30) Object.assign(W.spieler, { x: st.x, y: st.y }); if (k >= 150 * 30) V.hindernisse = [{ x: st.x, y: st.y, r: 0.5 }]; W.schritt();   // zweite Hälfte: du stehst auf der Fahrbahn
      for (const a of V.autos) { const sg = V.seg.get(a.seg), rot = !!(sg && sg.art === 'spur' && V.amRot(sg)); steh.set(a.nr, a.v < SOLL.steht_v && !rot ? (steh.get(a.nr) || 0) + 1 : 0); }
      for (const e of ev.slice(n)) { if (e.art !== 'hupen' || e.von !== 'verkehr') continue; const a = V.autos.find(x => x.nr === e.d.auto), v0 = vorher.get(e.d.auto);
        const grund = e.d.grund; if (!a && !v0) { fehl++; continue; } const steht = (a ? a.v : v0.v) < SOLL.steht_v;
        // Grund nachgerechnet: er steht; ungeduldig = er stand ohne Rot mindestens so lange wie sein Fahrstil erlaubt (eigene Zählung, steh), sein Vordermann steht; nicht an Rot vor Läufer oder Spieler
        const sg = a && V.seg.get(a.seg), rot = !!(sg && sg.art === 'spur' && V.amRot(sg)), why = [];
        if (!steht) why.push('fährt'); else if (grund === 'ungeduld') { const i = sg ? sg.autos.indexOf(a) : -1, vor = i > 0 ? sg.autos[i - 1] : null; if (!a || (steh.get(a.nr) || 0) < SOLL.geduld[a.fahrstil] * 30 - 1) why.push('nicht lange genug ohne Rot'); if (!vor || vor.v >= SOLL.steht_v) why.push('kein stehender Vordermann'); }
        else if (grund === 'laeufer' || grund === 'spieler') { if (rot) why.push('an Rot'); } else why.push('Grund ' + grund);
        if (why.length) { fehl++; if (fehlt.length < 4) fehlt.push(e.d.auto + ': ' + why.join(', ')); }
        (jeAuto.get(e.d.auto) || jeAuto.set(e.d.auto, []).get(e.d.auto)).push(e.r); }
      n = ev.length; }
    const je = {}; for (const e of ev) if (SOLL.arten[e.art]) je[e.art + '/' + (e.von || '')] = (je[e.art + '/' + (e.von || '')] || 0) + 1;
    const verw = W.ereignisse.verworfen, hup = ev.filter(e => e.art === 'hupen').length;
    if (fehl) f.push(ort + ': ' + fehl + '× gehupt ohne Grund (' + fehlt.join('; ') + ')');
    // keine Flut: je Wagen höchstens alle 10 s (Wahl W29); dazu insgesamt höchstens einmal je Sekunde
    for (const [nr, l] of jeAuto) for (let i = 1; i < l.length; i++) if (l[i] - l[i - 1] < SOLL.hup_wieder_s * 30 - 1) { f.push(ort + ': Wagen ' + nr + ' hupt nach ' + ((l[i] - l[i - 1]) / 30).toFixed(1) + ' s wieder'); break; } if (verw) f.push(ort + ': ' + verw + ' Ereignisse verworfen');
    if (hup > 300) f.push(ort + ': ' + hup + '× gehupt in 5 echten Minuten (mehr als einmal je Sekunde)'); if (je['unfall/verkehr']) f.push(ort + ': Unfälle im Verkehr ' + je['unfall/verkehr']);
    t.push(ort.replace('Test: ', '') + ' ' + stunde + ' Uhr, 5 echte Minuten (ab 2:30 du auf der Fahrbahn), ' + jeAuto.size + ' Wagen hupten: ' + (Object.entries(je).map(([k, v]) => k + ' ' + v).join(', ') || 'nichts') + ', Läufer ' + F.leute.length + ', Wagen ' + V.autos.length);
  }
  if (!t.some(x => /hupen\/verkehr [1-9]/.test(x))) f.push('Fall leer: kein Wagen des Verkehrs hupte (' + t.join(' · ') + ')');
  pruef(P_('L8'), !f.length, f.length ? f : t);
}
// ================= R7 Unberührt =================
if (will('R7')) {
  const f = [], crypto = require('crypto'), sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  // Prüfsummen am Stand 2aed1bf (28.11., Lauf 5; als Zahl, nicht als Commit – F78: flache Klone haben alte Commits nicht)
  const SHA = { 'src/k3/npc.js': '544490488bfcbbc8b83f52ada5cb22f512372c38', 'src/k3/fuss.js': 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8', 'src/k3/polizei.js': 'e919e5afa62469149576e01684e65e407ba95f77',
    'src/k3/fahren.js': '9cdb3bd8afc8222ec7219df72c096a4c6b0b4c96', 'src/k3/npc2.js': 'd409eedc0629fca1dc7b73dcdbe4fbb2d05b82e0', 'tools/welt_motor.html': 'a933aeda99ab156f896248957b1170853621c544' };
  for (const [d, h] of Object.entries(SHA)) if (sha(d) !== h) f.push(d + ' geändert');
  if (!STAND_B['src/k3/verkehr.js'] || STAND_B['src/k3/verkehr.js'].sha1 !== sha('src/k3/verkehr.js')) f.push('src/k3/verkehr.js nicht im Stand der Spur');
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(P_('R7'), !f.length, f.length ? f : ['npc.js, fuss.js, polizei.js, npc2.js, fahren.js, Motor wie 2aed1bf; verkehr.js wie test/k3-stand-b.json']);
}

// ---------- Ergebnis ----------
let ok = 0; for (const p of PRUEF) { const g = erg.get(p) === true; if (g) ok++; log('  ' + (g ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' · ')); }
const rot = PRUEF.filter(p => erg.get(p) !== true).map(p => p.split(' ')[0]);
if (MUT) { console.log('ROT: ' + rot.join(',')); process.exit(0); }
log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen');
if (OHNE) process.exit(ok === PRUEF.length ? 0 : 1);
// Gegenproben (test/k3-verkehrsleute-mutationen.cjs): je Zeile eine Kopie von src/k3 mit einer verfälschten Stelle; muss in den genannten Prüfungen rot werden; der unveränderte Kern im selben Modus ROT leer (F73)
{
  const MU = require(path.join(ROOT, 'test/k3-verkehrsleute-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b4-'));
  const kopie = m => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]); for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', [__filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER'));
    let rot = 0; const gr = [], z = new Array(MU.length); let i0 = 0;
    const arbeiter = async () => { while (i0 < MU.length) { const i = i0++, m = MU[i], d = kopie(m); if (!d) { z[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden'; gr.push(m[0]); continue; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : ''; if (!mm || /LÄDT NICHT/.test(o)) { z[i] = '  ✗ ' + m[0] + ' – lädt nicht'; gr.push(m[0]); } else if (r) { rot++; z[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { z[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gr.push(m[0]); } } };
    await Promise.all([arbeiter(), arbeiter()]); console.log(z.join('\n'));
    const alle = ok === PRUEF.length && rot === MU.length && rot0 === '';
    console.log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gr.length ? ' (NICHT rot: ' + gr.join('; ') + ')' : '')); process.exit(alle ? 0 : 1);
  })();
}
