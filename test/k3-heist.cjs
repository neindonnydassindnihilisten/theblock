// THE BLOCK – Prüfung Heist I: Juwelier – Werkzeug, Alarm, vier Vitrinen, Schmuck zum Hehler, danach zu heiß (Ausbau-Lauf C 4, 29.11.2026; Bauzettel docs/plan/bauzettel-heist-juwelier-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben und gemessen (Ausgangswert art/karte3/heist-ausgangswert.txt, „Kern fehlt“). Gegenproben sind Mutationen des Kerns (test/k3-heist-mutationen.cjs);
// im Prüfmodus genügt die erste rote Prüfung (LC7). Sollwerte in SOLL (F66); jeder Fall in einer eigenen Funktion (LC5); Zustand des Kerns und Ereignisse eine Runde später lesen (LC6);
// Grenzen genau und beidseitig (F70, LC2); „Fall leer“ ist rot (F69, F80).
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf, Schuss, Kampfreaktion, Crews, Szenen und Heist über ihre verknuepfe().
// Aufruf: node test/k3-heist.cjs [--ohne-gegenproben]      intern: --mutation --kern <datei>
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/heist.js');
const K3 = lade('fundament'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), KRM = lade('kampfreaktion'), CRM = lade('crews'), ZSM = lade('szenen');
const log = MUT ? () => {} : console.log;
const PRUEF = ['H1 Beginnen', 'H2 Vitrinen', 'H3 Hehler', 'H4 Folgen', 'H5 Gleichlauf, Zustand'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  juwelier: { id: 'L119', x: 1022.2, y: 1689.0 }, hehler: { id: 'L145', x: 402.8, y: 1572.1 },
  tuer_m: 3, abbruch_m: 15, werkzeug: ['baseball', 'machete'], kein_werkzeug: ['faust', 'messer', 'schlagring'],
  vitrinen: 4, vitrine_s: 2, vitrine_pf: 250000, hehler_anteil: 0.4, heiss_s: 3 * 86400,
  alarm: { art: 'ueberfall_laden', reichweite: 40, dauer: 600, von: 'heist' }, verkauf: { art: 'schmuck_verkauft', reichweite: 0, dauer: 60, von: 'heist' },
  auf: [420, 1110], runden_je_s: 30, alt: '1a6f0bf', alt_je: { 'src/k3/szenen.js': '791edda',   // Lauf 10: szenen.js Fassung 6 (nach dem zweiten Prüfer; vorher 32e3ade, Fassung 5)
    'src/k3/crews.js': '273af8b' },   // Lauf 7: szenen.js Fassung 3 (Ort 100 m) – gegen diesen Stand gleich
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/npc.js', 'src/k3/npc2.js', 'src/k3/polizei.js', 'src/k3/polizei2.js', 'src/k3/leben.js',
    'src/k3/nahkampf.js', 'src/k3/schuss.js', 'src/k3/kampfreaktion.js', 'src/k3/crews.js', 'src/k3/szenen.js', 'src/k3/wirtschaft.js', 'src/k3/betriebe.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js',
    'tools/welt_motor.html', 'dist/der-block-karte3.html']
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD);
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const CD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/crews-daten.json'), 'utf8'));
const HD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/heist-daten.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Heist I: Juwelier (test/k3-heist.cjs) ===');
let HM; try { HM = require(KERN); if (!HM.Heist || !HM.verknuepfe) throw new Error('kein Heist im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/heist-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}

// ---------- Welt ----------
let GW = null;
function welt(o = {}) {
  if (!GW) {
    const M = { K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
      OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
    const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DSTR = null;
    for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i, j + 1); break; } } }
    if (!DSTR) throw new Error('D nicht gefunden');
    GW = { M, DSTR, GS: lade('gesamt') };
  }
  const D = JSON.parse(GW.DSTR), ort = o.ort || SOLL.juwelier;
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 31, start: o.t ?? 12 * 3600, nur: ['verkehr', 'fuss', 'geld', 'wirtschaft', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false,
    spieler: { x: ort.x, y: ort.y, blick: 0, tempo: 0 }, leute: o.leute ?? 0, dichte: o.dichte ?? 0 });
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null };
  if (!o.leute) T.N2.mit_benannten = false;
  T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L, Q: T.Q, im_auto: () => !!T.auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto: () => !!T.auto });
  T.R = KRM.verknuepfe({ W: T.W, P: T.P, L: T.L, N: T.N, K: T.K, F: T.F, im_auto: () => !!T.auto });
  T.C = CRM.verknuepfe({ W: T.W, F: T.F, N: T.N, K: T.K, L: T.L, P: T.P, daten: JSON.parse(JSON.stringify(CD0)), wuerfel: K3.wuerfel, im_auto: () => !!T.auto, regeln: { anteil: 0 } });
  T.Z = ZSM.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, K: T.K, C: T.C, regeln: { takt_s: 1e9 } });
  if (!o.ohneH) T.H = (o.HM || HM).verknuepfe({ W: T.W, K: T.K, L: T.L, G: T.G, N: T.N, Wi: T.Wi, daten: JSON.parse(JSON.stringify(HD0)), im_auto: () => !!T.auto, regeln: o.regeln });
  if (o.waffe !== null) { const w = o.waffe || 'baseball'; if (w !== 'faust') T.K.nimm(w); T.K.waehle(w); }
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const bar = T => { const B = T.G.stand('sp:bar'); return [B.s, B.w]; };
const geldfehler = T => Object.entries(T.G.pruefe()).filter(([, v]) => v).map(([k, v]) => k + '=' + v);
// eine Richtung vor der Tür, in der bis 3,5 m nichts im Weg ist (beide Richtungen, N.frei ist nicht symmetrisch) – oder (frei false) ab 1 m immer eine Wand (die Tür liegt 0,5 m vor der Wand); dann den Spieler genau d Meter davor stellen
function richtung(T, O, frei = true) {
  for (let k = 0; k < 32; k++) { const w = k * Math.PI / 16; let ok = true; for (const d of (frei ? [0.5, 1, 2, 3, 3.5] : [1, 2, 3, 3.5])) { const px = O.x + d * Math.cos(w), py = O.y + d * Math.sin(w); const f2 = T.N.frei(px, py, O.x, O.y) && T.N.frei(O.x, O.y, px, py); if (f2 !== frei) { ok = false; break; } } if (ok) return w; }
  return null;
}
function stelle(T, O, d, w) { if (w === undefined) w = richtung(T, O); if (w === null) throw new Error('Fall leer: keine freie Richtung vor ' + O.id); sp(T).x = O.x + d * Math.cos(w); sp(T).y = O.y + d * Math.sin(w); return w; }
// bis genau zur Spielzeit t (ganze Sekunden): schnell vorspulen, das letzte Stück mit Tempo 30 (eine Spielsekunde je Runde)
function bis(T, t) { const U = T.W.uhr; while (t - U.t > 7200) { U.tempo = 1800; T.W.schritt(); } U.tempo = 30; while (U.t < t - 1e-6) T.W.schritt(); }
// Polizei und Zeugen zur Ruhe (wie nach einer Festnahme, ohne Gewahrsam): sonst holt Polizei II den Spieler beim langen Warten ab
function ruhe(T) { const P = T.P; for (const X of P.taten.values()) X.gemeldet = true; for (const M of [...P.melder.values()]) P.ende_melder(M, 'nach_festnahme'); P.laden.length = 0; P.ende(); for (const z of T.N.zeugen) z.will_melden = false; }
// Heist beginnen und k Vitrinen einschlagen (je schlage(), dann genau 2 s)
function vitrinen(T, k, f, name) { for (let i = 0; i < k; i++) { const r = T.H.schlage(); if (!r || !r.ok) { f.push(name + ': schlage ' + (i + 1) + ' abgelehnt (' + (r && r.grund) + ')'); return false; } schritte(T, rd(SOLL.vitrine_s)); } return true; }

// ---------- H1 Beginnen ----------
versuch(0, () => { (() => {
  const f = []; const J = SOLL.juwelier;
  // 3,0 m ja, 3,1 m nein; Alarm genau einmal an der Tür, Polizei I nimmt die Tat auf
  for (const [d, soll] of [[3.0, true], [3.1, false], [0.5, true]]) (() => {
    const T = welt(); schritte(T, 2); stelle(T, J, d); const e0 = T.ev.length; const r = T.H.beginne(); schritte(T, 2);
    const A = evs(T, 'ueberfall_laden', e0);
    if (!!(r && r.ok) !== soll) f.push(d.toFixed(1) + ' m: ' + (r && r.ok ? 'beginnt' : 'beginnt nicht (' + (r && r.grund) + ')'));
    if (!soll) { if (A.length) f.push(d.toFixed(1) + ' m: Alarm ohne Heist'); if (T.H.lauf) f.push(d.toFixed(1) + ' m: läuft trotzdem'); return; }
    if (A.length !== 1) { f.push(d.toFixed(1) + ' m: ' + A.length + ' Alarme statt 1'); return; } const a = A[0];
    if (a.von !== SOLL.alarm.von || a.reichweite !== SOLL.alarm.reichweite || a.dauer !== SOLL.alarm.dauer || Math.abs(a.x - J.x) > 1e-6 || Math.abs(a.y - J.y) > 1e-6 || !a.daten || a.daten.laden !== J.id)
      f.push('Alarm: ' + JSON.stringify([a.von, a.reichweite, a.dauer, a.x, a.y, a.daten]));
    if (!T.P.taten.has(a.nr)) f.push('Polizei I kennt die Tat nicht'); else if (T.P.taten.get(a.nr).schwere !== 3) f.push('Tat mit Schwere ' + T.P.taten.get(a.nr).schwere);
    if (!T.H.lauf) f.push('läuft nicht nach dem Beginn');
    const r2 = T.H.beginne(); if (r2 && r2.ok) f.push('zweimal begonnen');
  })();
  // hinter der Wand: in einer Richtung, in der die Tür nicht frei ist, 2 m davor: nein
  (() => { const T = welt(); const w = richtung(T, J, false); if (w === null) { f.push('Wand: Fall leer'); return; } schritte(T, 1); stelle(T, J, 2, w); const r = T.H.beginne(); if (r && r.ok) f.push('beginnt durch die Wand'); })();
  // Werkzeug: Baseballschläger und Machete ja; Faust, Messer, Schlagring nein; Schläger im Inventar, aber Faust in der Hand: nein
  for (const w of [...SOLL.werkzeug, ...SOLL.kein_werkzeug]) (() => {
    const T = welt({ waffe: w }); if (T.K.hand() !== w) { f.push(w + ': Fall leer (in der Hand ' + T.K.hand() + ')'); return; } schritte(T, 1); stelle(T, J, 1); const e0 = T.ev.length; const r = T.H.beginne(); schritte(T, 2);
    const soll = SOLL.werkzeug.includes(w); if (!!(r && r.ok) !== soll) f.push(w + ': ' + (r && r.ok ? 'beginnt' : 'beginnt nicht (' + (r && r.grund) + ')'));
    if (!soll && evs(T, 'ueberfall_laden', e0).length) f.push(w + ': Alarm ohne Heist'); })();
  (() => { const T = welt(); T.K.waehle('faust'); schritte(T, 1); stelle(T, J, 1); const r = T.H.beginne(); if (r && r.ok) f.push('Schläger im Inventar, Faust in der Hand: beginnt'); })();
  // Öffnungszeit: werktags 7:00–18:30 – 18:29 ja, 18:30 nein; 6:59 nein, 7:00 ja; Sonntag 12 Uhr nein
  for (const [name, t, soll] of [['18:29', SOLL.auf[1] * 60 - 60, true], ['18:30', SOLL.auf[1] * 60, false], ['6:59', SOLL.auf[0] * 60 - 60, false], ['7:00', SOLL.auf[0] * 60, true], ['Sonntag 12 Uhr', 6 * 86400 + 12 * 3600, false]]) (() => {
    const T = welt({ t: t - 2 }); schritte(T, 2); if (Math.floor((T.W.uhr.t % 86400) / 60) !== Math.floor((t % 86400) / 60)) { f.push(name + ': Uhr ' + T.W.uhr.t); return; } stelle(T, J, 1); const e0 = T.ev.length; const r = T.H.beginne(); schritte(T, 1);
    if (!!(r && r.ok) !== soll) f.push(name + ': ' + (r && r.ok ? 'beginnt' : 'beginnt nicht (' + (r && r.grund) + ')')); if (!soll && evs(T, 'ueberfall_laden', e0).length) f.push(name + ': Alarm ohne Heist'); })();
  // gesperrt (als Fahrgast) und im Auto: nein
  for (const [name, an] of [['Fahrgast', T => { T.fahrgast.fahrt = {}; }], ['im Auto', T => { T.auto = {}; }]]) (() => { const T = welt(); schritte(T, 1); stelle(T, J, 1); an(T); const e0 = T.ev.length; const r = T.H.beginne(); schritte(T, 1); if (r && r.ok) f.push(name + ': beginnt'); if (evs(T, 'ueberfall_laden', e0).length) f.push(name + ': Alarm'); })();
  pruef(PRUEF[0], f, 'bis 3,0 m vor der Tür ja, 3,1 m und hinter der Wand nein; nur mit Baseballschläger oder Machete in der Hand (Faust, Messer, Schlagring nicht); nur offen (18:29 ja, 18:30 nein, 6:59 nein, 7:00 ja, sonntags nein); Fahrgast und Auto nein; Alarm ueberfall_laden genau einmal an der Tür, Polizei I nimmt die Tat auf (Schwere 3)');
})(); });

// ---------- H2 Vitrinen ----------
versuch(1, () => { (() => {
  const f = []; const J = SOLL.juwelier, P = SOLL.vitrine_pf;
  // je 2 s: eine Runde vorher nicht; 4 Stück zu je 2 500 DM; danach ist der Heist vorbei, die fünfte geht nicht
  (() => { const T = welt(); schritte(T, 1); stelle(T, J, 1); if (!T.H.beginne().ok) { f.push('Vitrinen: Fall leer'); return; } schritte(T, 1);
    for (let i = 0; i < SOLL.vitrinen; i++) { const r = T.H.schlage(); if (!r || !r.ok) { f.push('Vitrine ' + (i + 1) + ': abgelehnt (' + (r && r.grund) + ')'); return; }
      schritte(T, rd(SOLL.vitrine_s) - 1); if (T.H.schmuck_pf !== i * P) f.push('Vitrine ' + (i + 1) + ': eine Runde vor 2 s schon ' + T.H.schmuck_pf);
      schritte(T, 1); if (T.H.schmuck_pf !== (i + 1) * P) f.push('Vitrine ' + (i + 1) + ': nach 2 s ' + T.H.schmuck_pf + ' statt ' + (i + 1) * P);
      if (i < SOLL.vitrinen - 1 && !T.H.lauf) { f.push('nach Vitrine ' + (i + 1) + ' vorbei'); return; } }
    if (T.H.lauf) f.push('nach 4 Vitrinen läuft der Heist weiter'); const r5 = T.H.schlage(); if (r5 && r5.ok) f.push('fünfte Vitrine');
    schritte(T, rd(3)); if (T.H.schmuck_pf !== SOLL.vitrinen * P) f.push('Schmuck nach 4 Vitrinen ' + T.H.schmuck_pf);
    if (geldfehler(T).length) f.push('Geld: ' + geldfehler(T)); })();
  // zweimal schlage() während einer Vitrine: keine doppelte Vitrine, keine kürzere Zeit
  (() => { const T = welt(); schritte(T, 1); stelle(T, J, 1); T.H.beginne(); schritte(T, 1); T.H.schlage(); schritte(T, rd(1)); T.H.schlage(); schritte(T, rd(1) - 1); if (T.H.schmuck_pf !== 0) f.push('zweites schlage() verkürzt'); schritte(T, 1); if (T.H.schmuck_pf !== P) f.push('zweites schlage() während der Vitrine: ' + T.H.schmuck_pf); })();
  // ohne schlage() bringt Warten nichts
  (() => { const T = welt(); schritte(T, 1); stelle(T, J, 1); T.H.beginne(); schritte(T, rd(10)); if (T.H.schmuck_pf !== 0) f.push('Schmuck ohne Einschlagen'); if (!T.H.lauf) f.push('ohne Einschlagen nach 10 s vorbei'); })();
  // 15,0 m bleibt, über 15 m bricht ab; was er hat, behält er; danach geht schlage() nicht mehr
  for (const [d, bleibt] of [[15.0, true], [15.1, false]]) (() => {
    const T = welt(); schritte(T, 1); const w = stelle(T, J, 1); T.H.beginne(); schritte(T, 1); if (!vitrinen(T, 1, f, d + ' m')) return; stelle(T, J, d, w); schritte(T, 2);
    if (!!T.H.lauf !== bleibt) f.push(d.toFixed(1) + ' m: ' + (T.H.lauf ? 'läuft weiter' : 'abgebrochen')); if (T.H.schmuck_pf !== P) f.push(d.toFixed(1) + ' m: Schmuck ' + T.H.schmuck_pf + ' statt ' + P);
    if (!bleibt) { stelle(T, J, 1, w); const r = T.H.schlage(); schritte(T, rd(3)); if ((r && r.ok) || T.H.schmuck_pf !== P) f.push('nach dem Abbruch weiter eingeschlagen'); } })();
  // Einschlagen braucht 3 m: von 3,0 m ja, 3,1 m nein; geht er beim Einschlagen auf 3,1 m, ist die Vitrine nicht fertig
  for (const [d, soll] of [[3.0, true], [3.1, false]]) (() => { const T = welt(); schritte(T, 1); const w = stelle(T, J, 1); T.H.beginne(); schritte(T, 1); stelle(T, J, d, w); const r = T.H.schlage(); schritte(T, rd(SOLL.vitrine_s));
    if (!!(r && r.ok) !== soll || (T.H.schmuck_pf === P) !== soll) f.push('schlage aus ' + d.toFixed(1) + ' m: ' + JSON.stringify([r && r.ok, T.H.schmuck_pf])); })();
  (() => { const T = welt(); schritte(T, 1); const w = stelle(T, J, 1); T.H.beginne(); schritte(T, 1); T.H.schlage(); schritte(T, rd(1)); stelle(T, J, 3.1, w); schritte(T, rd(1) + 2); stelle(T, J, 1, w); schritte(T, rd(2));
    if (T.H.schmuck_pf !== 0) f.push('weggegangen beim Einschlagen: Vitrine trotzdem fertig (' + T.H.schmuck_pf + ')'); if (!T.H.lauf) f.push('3,1 m beim Einschlagen bricht den Heist ab'); })();
  // im Auto, gesperrt, Waffe weg: kein Einschlagen; auch nicht, wenn es mitten in einer Vitrine passiert; danach geht es wieder
  for (const [name, an, aus] of [['im Auto', T => { T.auto = {}; }, T => { T.auto = null; }], ['Fahrgast', T => { T.fahrgast.fahrt = {}; }, T => { T.fahrgast.fahrt = null; }], ['Faust', T => T.K.waehle('faust'), T => T.K.waehle('baseball')], ['Waffe weg', T => { T.Q.inventar.waffen.length = 0; }, T => { T.K.nimm('baseball'); T.K.waehle('baseball'); }]]) (() => {
    const T = welt(); schritte(T, 1); stelle(T, J, 1); T.H.beginne(); schritte(T, 1);
    an(T); const r = T.H.schlage(); schritte(T, rd(SOLL.vitrine_s) + 1); if ((r && r.ok) || T.H.schmuck_pf) f.push(name + ': schlägt ein (' + T.H.schmuck_pf + ')'); aus(T);
    T.H.schlage(); schritte(T, rd(1)); an(T); schritte(T, rd(1) + 1); aus(T); schritte(T, rd(1)); if (T.H.schmuck_pf) f.push(name + ' mitten in der Vitrine: trotzdem fertig');
    const r2 = T.H.schlage(); schritte(T, rd(SOLL.vitrine_s)); if (!(r2 && r2.ok) || T.H.schmuck_pf !== P) f.push(name + ': danach geht es nicht wieder (' + (r2 && r2.grund) + ', ' + T.H.schmuck_pf + ')'); })();
  // ohne Heist: schlage() geht nicht
  (() => { const T = welt(); schritte(T, 1); stelle(T, J, 1); const r = T.H.schlage(); schritte(T, rd(3)); if ((r && r.ok) || T.H.schmuck_pf) f.push('schlage ohne Heist'); })();
  pruef(PRUEF[1], f, 'je 2 s (eine Runde vorher nicht), 4 Stück zu je 2 500 DM, danach vorbei; doppeltes schlage() zählt nicht; über 15 m (15,1) bricht ab, 15,0 nicht, Schmuck bleibt; Einschlagen bis 3,0 m; im Auto, als Fahrgast, mit der Faust, ohne Waffe kein Einschlagen, auch nicht mitten in der Vitrine');
})(); });

// ---------- H3 Hehler ----------
versuch(2, () => { (() => {
  const f = []; const J = SOLL.juwelier, He = SOLL.hehler, P = SOLL.vitrine_pf;
  const mit = (k, o = {}) => { const T = welt(o); schritte(T, 1); stelle(T, J, 1); if (!T.H.beginne().ok) throw new Error('Fall leer: Heist beginnt nicht'); schritte(T, 1); const g = []; if (!vitrinen(T, k, g, 'mit')) throw new Error('Fall leer: ' + g); return T; };
  // 40 % genau, als Schwarzgeld ins Bargeld, Bilanz stimmt; Ereignis am Hehler; danach kein Schmuck
  for (const k of [1, 4]) (() => { const T = mit(k); stelle(T, He, 1); const b0 = bar(T), gw0 = T.G.bilanz.gw, e0 = T.ev.length; const r = T.H.verkaufe(); schritte(T, 2); const b1 = bar(T), soll = Math.round(k * P * SOLL.hehler_anteil);
    if (!r || !r.ok) { f.push(k + ' Vitrinen: Verkauf abgelehnt (' + (r && r.grund) + ')'); return; }
    if (b1[1] - b0[1] !== soll || b1[0] !== b0[0]) f.push(k + ' Vitrinen: Bargeld ' + JSON.stringify([b1[0] - b0[0], b1[1] - b0[1]]) + ' statt [0,' + soll + ']');
    if (T.G.bilanz.gw - gw0 !== soll) f.push(k + ' Vitrinen: Bilanz schwarz ' + (T.G.bilanz.gw - gw0)); if (geldfehler(T).length) f.push('Geld: ' + geldfehler(T));
    if (T.H.schmuck_pf !== 0) f.push(k + ' Vitrinen: Schmuck nach dem Verkauf ' + T.H.schmuck_pf);
    const E = evs(T, SOLL.verkauf.art, e0); if (E.length !== 1 || E[0].von !== SOLL.verkauf.von || E[0].reichweite !== SOLL.verkauf.reichweite || E[0].dauer !== SOLL.verkauf.dauer || Math.abs(E[0].x - He.x) > 1e-6 || Math.abs(E[0].y - He.y) > 1e-6 || !E[0].daten || E[0].daten.betrag !== soll || E[0].daten.wert !== k * P)
      f.push(k + ' Vitrinen: Ereignis ' + JSON.stringify(E.map(e => [e.von, e.reichweite, e.dauer, e.x, e.y, e.daten])));
    const r2 = T.H.verkaufe(); schritte(T, 1); if ((r2 && r2.ok) || bar(T)[1] !== b1[1]) f.push(k + ' Vitrinen: zweimal verkauft'); })();
  // nur am Hehler: 3,0 m ja, 3,1 m nein, am Juwelier nein, hinter der Wand nein
  for (const [name, O, d, soll] of [['3,0 m', He, 3.0, true], ['3,1 m', He, 3.1, false], ['am Juwelier', J, 1, false]]) (() => { const T = mit(1); stelle(T, O, d); const b0 = bar(T); const r = T.H.verkaufe(); schritte(T, 1);
    if (!!(r && r.ok) !== soll) f.push('Hehler ' + name + ': ' + (r && r.ok ? 'verkauft' : 'nicht (' + (r && r.grund) + ')')); if (!soll && (bar(T)[1] !== b0[1] || T.H.schmuck_pf !== P)) f.push('Hehler ' + name + ': Geld oder Schmuck geändert'); })();
  (() => { const T = mit(1); const w = richtung(T, He, false); if (w === null) { f.push('Hehler Wand: Fall leer'); return; } stelle(T, He, 2, w); const r = T.H.verkaufe(); if (r && r.ok) f.push('Hehler durch die Wand'); })();
  // nur offen: 18:29 ja, 18:30 nein (Heist um 18:20)
  for (const [name, t, soll] of [['18:29', SOLL.auf[1] * 60 - 60, true], ['18:30', SOLL.auf[1] * 60, false]]) (() => { const T = mit(1, { t: SOLL.auf[1] * 60 - 600 }); stelle(T, He, 1); bis(T, t); const r = T.H.verkaufe(); schritte(T, 1);
    if (Math.floor((T.W.uhr.t % 86400) / 60) !== Math.floor(t / 60)) { f.push('Hehler ' + name + ': Uhr ' + T.W.uhr.t); return; } if (!!(r && r.ok) !== soll) f.push('Hehler ' + name + ': ' + (r && r.ok ? 'verkauft' : 'nicht (' + (r && r.grund) + ')')); })();
  // ohne Schmuck: nichts; im Auto oder als Fahrgast: nichts
  (() => { const T = welt(); schritte(T, 1); stelle(T, He, 1); const b0 = bar(T), e0 = T.ev.length; const r = T.H.verkaufe(); schritte(T, 2); if ((r && r.ok) || bar(T)[1] !== b0[1] || evs(T, SOLL.verkauf.art, e0).length) f.push('ohne Schmuck verkauft'); })();
  for (const [name, an] of [['im Auto', T => { T.auto = {}; }], ['Fahrgast', T => { T.fahrgast.fahrt = {}; }]]) (() => { const T = mit(1); stelle(T, He, 1); an(T); const b0 = bar(T); const r = T.H.verkaufe(); schritte(T, 1); if ((r && r.ok) || bar(T)[1] !== b0[1] || T.H.schmuck_pf !== P) f.push('Hehler ' + name + ': verkauft'); })();
  // Geld nur über geld.js: ohne Verkauf ändert der Heist kein Geld (Bilanz und Bargeld gleich)
  (() => { const T = mit(4); const gw = T.G.bilanz.gw, b = bar(T); schritte(T, rd(5)); if (T.G.bilanz.gw !== gw || bar(T).join() !== b.join()) f.push('Geld ohne Verkauf geändert ' + JSON.stringify([T.G.bilanz.gw - gw, bar(T)[0] - b[0], bar(T)[1] - b[1]])); })();
  pruef(PRUEF[2], f, '1 und 4 Vitrinen: genau 40 % als Schwarzgeld ins Bargeld, Bilanz und Selbstprüfung des Geldes stimmen, Ereignis am Hehler; nur am Hehler bis 3,0 m (3,1 m, Juwelier, Wand nein), nur offen (18:29 ja, 18:30 nein); ohne Schmuck, im Auto, als Fahrgast nichts; zweimal nicht; ohne Verkauf kein Geld');
})(); });

// ---------- H4 Folgen ----------
versuch(3, () => { (() => {
  const f = []; const J = SOLL.juwelier, P = SOLL.vitrine_pf;
  const mit = (k, o) => { const T = welt(o); schritte(T, 1); stelle(T, J, 1); if (!T.H.beginne().ok) throw new Error('Fall leer: Heist beginnt nicht'); schritte(T, 1); const g = []; if (!vitrinen(T, k, g, 'mit')) throw new Error('Fall leer: ' + g); return T; };
  // Festnahme (Polizei II) und Tod (Leben) nehmen den Schmuck und beenden den Heist; eine Verletzung nicht
  (() => { const T = mit(2); T.Q.festnahme(); schritte(T, 2); if (!evs(T, 'festnahme').length) { f.push('Festnahme: Fall leer'); return; } if (T.H.schmuck_pf !== 0) f.push('Festnahme: Schmuck bleibt ' + T.H.schmuck_pf); if (T.H.lauf) f.push('Festnahme: Heist läuft weiter'); })();
  (() => { const T = mit(2); T.L.schaden(500, 'schlag'); schritte(T, 2); if (!evs(T, 'spieler_tot').length) { f.push('Tod: Fall leer'); return; } if (T.H.schmuck_pf !== 0) f.push('Tod: Schmuck bleibt ' + T.H.schmuck_pf); if (T.H.lauf) f.push('Tod: Heist läuft weiter'); })();
  (() => { const T = mit(2); T.L.schaden(10, 'schlag'); schritte(T, 2); if (!evs(T, 'spieler_verletzt').length) { f.push('Verletzung: Fall leer'); return; } if (T.H.schmuck_pf !== 2 * P) f.push('Verletzung nimmt den Schmuck (' + T.H.schmuck_pf + ')'); if (!T.H.lauf) f.push('Verletzung beendet den Heist'); })();
  // Schmuck aus einem früheren Heist geht bei der Festnahme auch verloren (fertiger Heist, auf dem Weg zum Hehler)
  (() => { const T = mit(4); stelle(T, SOLL.hehler, 40); schritte(T, 2); T.Q.festnahme(); schritte(T, 2); if (T.H.schmuck_pf !== 0) f.push('Festnahme nach dem Heist: Schmuck bleibt'); })();
  // zu heiß: 3 Spieltage ab dem Beginn – eine Spielminute davor noch zu, danach wieder; der Hehler-Verkauf ist davon frei
  (() => { const T = welt(); schritte(T, 1); const w = stelle(T, J, 1); const t0 = T.W.uhr.t; if (!T.H.beginne().ok) { f.push('zu heiß: Fall leer'); return; } schritte(T, 2); stelle(T, J, 40, w); schritte(T, 2); if (T.H.lauf) { f.push('zu heiß: Abbruch fehlt'); return; } ruhe(T);
    stelle(T, J, 1, w); const r1 = T.H.beginne(); if (r1 && r1.ok) f.push('gleich danach wieder begonnen');
    bis(T, t0 + SOLL.heiss_s - 60); ruhe(T); if (T.L.gesperrt()) { f.push('zu heiß: gesperrt (' + T.L.gesperrt() + ')'); return; } const e0 = T.ev.length; const r2 = T.H.beginne(); schritte(T, 1); if (r2 && r2.ok) f.push('eine Spielminute vor 3 Tagen begonnen'); if (evs(T, 'ueberfall_laden', e0).length) f.push('zu heiß: Alarm ohne Heist');
    bis(T, t0 + SOLL.heiss_s); ruhe(T); const r3 = T.H.beginne(); if (!(r3 && r3.ok)) f.push('nach 3 Tagen nicht wieder (' + (r3 && r3.grund) + ', Uhr ' + (T.W.uhr.t - t0) + ')'); })();
  // ein abgelehnter Beginn macht den Laden nicht heiß
  (() => { const T = welt({ waffe: 'faust' }); schritte(T, 1); stelle(T, J, 1); T.H.beginne(); T.K.nimm('baseball'); T.K.waehle('baseball'); const r = T.H.beginne(); if (!(r && r.ok)) f.push('abgelehnter Beginn macht heiß (' + (r && r.grund) + ')'); })();
  pruef(PRUEF[3], f, 'Festnahme und Tod nehmen den Schmuck und beenden den Heist, eine Verletzung nicht; auch nach dem Heist; zu heiß 3 Spieltage ab dem Beginn (eine Spielminute davor noch, danach nicht mehr); ein abgelehnter Beginn macht nicht heiß');
})(); });

// ---------- H5 Gleichlauf, Zustand ----------
versuch(4, () => { (() => {
  const f = []; const J = SOLL.juwelier;
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5 }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneH: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'heist' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Heist (unbenutzt) anders'); }
    if (n < 8) f.push('Fall leer: ' + n + ' Systeme'); })();
  (() => { const lauf = () => { const T = welt({ leute: 1, dichte: 0.5 }); schritte(T, 1); stelle(T, J, 1); T.H.beginne(); schritte(T, 1); const g = []; vitrinen(T, 2, g, 'Gleichlauf'); stelle(T, SOLL.hehler, 1); T.H.verkaufe(); schritte(T, rd(5)); return T.W.pruefsumme() + ':' + JSON.stringify(T.H.zustand()); };
    const a = lauf(), b = lauf(); if (a !== b) f.push('Prüfsumme zweimal verschieden'); })();
  (() => { const T = welt(); schritte(T, 1); stelle(T, J, 1); T.H.beginne(); schritte(T, 1); T.H.schlage(); schritte(T, rd(1)); const H = T.H; if (!H.lauf) { f.push('Zustand: Fall leer'); return; } const z0 = JSON.stringify(H.zustand()); let n = 0;
    for (const [name, an] of [['echte Zeit', () => { H.echt += 1; return () => H.echt -= 1; }], ['Schmuck', () => { H.schmuck_pf += 1; return () => H.schmuck_pf -= 1; }], ['zu heiß bis', () => { H.heiss_bis += 1; return () => H.heiss_bis -= 1; }],
      ['Vitrinen', () => { H.lauf.vitrinen += 1; return () => H.lauf.vitrinen -= 1; }], ['Fortschritt', () => { H.lauf.fort += 0.5; return () => H.lauf.fort -= 0.5; }], ['schlägt', () => { H.lauf.schlaegt = !H.lauf.schlaegt; return () => H.lauf.schlaegt = !H.lauf.schlaegt; }],
      ['Lauf', () => { const v = H.lauf; H.lauf = null; return () => H.lauf = v; }], ['Wartende', () => { H.warte.push({ art: 'x' }); return () => H.warte.pop(); }], ...Object.keys(H.z).map(k => ['Zähler ' + k, () => { H.z[k] += 1; return () => H.z[k] -= 1; }])]) {
      const zur = an(); n++; if (JSON.stringify(H.zustand()) === z0) f.push('Zustand ohne ' + name); zur(); }
    if (JSON.stringify(H.zustand()) !== z0) f.push('Zustand nach dem Zurücksetzen anders');
    for (const [name, an, k] of [['negativ', () => { H.schmuck_pf = -1; }, 'schmuck_negativ'], ['krumm', () => { H.schmuck_pf = 1234; }, 'schmuck_krumm'], ['Vitrinen', () => { H.schmuck_pf = 0; H.lauf.vitrinen = 5; }, 'vitrinen_aus_bereich']]) { an(); if (!H.pruefe()[k]) f.push('Selbstprüfung sieht ' + name + ' nicht'); }
    H.lauf.vitrinen = 1; H.schmuck_pf = SOLL.vitrine_pf; if (Object.values(H.pruefe()).some(v => v)) f.push('Selbstprüfung meldet ohne Fehler: ' + JSON.stringify(H.pruefe())); })();
  (() => { let n = 0; for (const d of SOLL.unberuehrt) { n++; let alt = null; try { alt = cp.execSync('git show ' + ((SOLL.alt_je || {})[d] || SOLL.alt) + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } const ohneB = x => x.toString().replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, '');   // npc.js, polizei.js und polizei2.js: Blöcke AUSBAU-C des Pakets C8 (Lauf 6, 29.11.) – außerhalb der Blöcke gleich
    if (['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/polizei2.js'].includes(d) ? ohneB(fs.readFileSync(path.join(ROOT, d))) !== ohneB(alt) : !fs.readFileSync(path.join(ROOT, d)).equals(alt)) f.push(d + ': geändert'); } MESS.push(n + ' Dateien unverändert'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(PRUEF[4], f, 'alle Systeme mit unbenutztem Heist gleich wie ohne; Prüfsumme zweimal gleich; jedes Feld im Zustand; Selbstprüfung (negativ, krumm, Vitrinen); Kerne unverändert');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--kern') && fs.existsSync(path.join(__dirname, 'k3-heist-mutationen.cjs'))) {
  const MU = require('./k3-heist-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'heist-mut-'));
  log('Gegenproben (Mutationen, test/k3-heist-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    const p = cp.spawn(process.execPath, [__filename, '--mutation', '--kern', fdat]); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/heist-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
