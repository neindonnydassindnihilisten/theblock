// THE BLOCK – Prüfung Betriebe / Wirtschaft II (Gamedesign-Lauf 4, 25.11.2026, Auftrag 2026-11-25-1821-gamedesign; Bauzettel docs/plan/bauzettel-betriebe-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/betriebe-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in
// test/k3-betriebe-mutationen.cjs. Werte, gegen die gemessen wird, stehen in der Tabelle SOLL dieses Tests (F66), nicht im Kern.
// Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json, daten/wirtschaft.json, art/karte3/geld-orte.json – F58).
// Aufruf: node test/k3-betriebe.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const A_ = process.argv, MUT = A_.includes('--mutation');
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const G3 = require(A_.includes('--geld') ? A_[A_.indexOf('--geld') + 1] : path.join(ROOT, 'src/k3/geld.js'));
const W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js'));
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/betriebe.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['B1 Geld stimmt', 'B2 Pleite', 'B3 Neueröffnung', 'B4 Überfall', 'B5 Schutzgeld', 'B6 Eigener Betrieb', 'B7 Waschen', 'B8 Wirtschaft unberührt', 'B9 Gleichlauf', 'B10 Daten des Spiels', 'B11 Tresor, Viertel, Alarm'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = { not_tage: 30, leer_tage: 14, nah_m: 8, ueberfall_echt_s: 7, vorsicht_tage: 7, vorsicht_anteil: 0.25, beute_max_dm: 5000, steuer_anteil: 0.15, filiale_ab: 3, schnitt_ab_tage: 7,
  schutz_woche_dm: { klein: 250, mittel: 500, gross: 1000 }, schutz_max_wochen: 4, preis_jahre: 2, preis_min_monate: 3, ruecklage_monate: 2, wasch_anteil: 0.5, pleite_je_monat_max: 0.03, leer_mal_max: 8, ap_min: 1, langlauf_tage: 180,
  // A12b (Lauf 15, 29.11.2026; Entscheidungen des Projektinhabers 29.11.: Tresor nicht in Kiosk, Imbiss, Späti; Viertel wird vorsichtig, Läden rüsten auf; stiller Alarm) – Zahlen A, kippbar
  tresorlos: ['kiosk', 'imbiss', 'currywurst', 'spaeti'], tresor_anteil: 0.3, viertel_halbwert_tage: 7, aufgeruestet_tage: 30 };
const pf = dm => Math.round(dm * 100);
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Betriebe / Wirtschaft II (test/k3-betriebe.cjs) ===');
let B3; try { B3 = require(KERN); } catch (e) {
  log('Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')');
  for (const p of PRUEF) log('  ✗ ' + p + ' – fehlt');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'); process.exit(1);
}
// ---------- Hilfen ----------
const ART = TAB.arten, LD = new Map(WD.laeden.map(l => [l.id, l]));
const NAMEN = {}; for (const l of WD.laeden) if (l.name) NAMEN[l.name] = (NAMEN[l.name] || 0) + 1;
const einzel = l => !ART[l.art].kette && !ART[l.art].gewerbe && !(l.name && NAMEN[l.name] >= SOLL.filiale_ab);   // Filialen (gleicher Name ≥ 3, z. B. Bäckerei-Kette) zählen als Kette (immobilien.md 1)
const SPIELSEK = SOLL.ueberfall_echt_s * 30;   // bei normalem Tempo (1 Spielminute = 2 s) sind 7 s echt 210 Spielsekunden
const groesse = ap => ap <= TAB.gewerbemiete_grenze[0] ? 'klein' : ap <= TAB.gewerbemiete_grenze[1] ? 'mittel' : 'gross';
const fixDM = l => l.ap * TAB.lohnkosten + TAB.gewerbemiete[groesse(l.ap)];                     // Fixkosten je Monat aus den Daten (Lohnkosten + Gewerbemiete)
const wahl = f => WD.laeden.filter(f).sort((a, b) => a.id < b.id ? -1 : 1);
const KIOSK = wahl(l => l.art === 'kiosk' && einzel(l) && l.auf && l.auf.werktag), KNEIPE = wahl(l => l.art === 'kneipe' && einzel(l)), FILIALE = wahl(l => !ART[l.art].kette && !ART[l.art].gewerbe && !einzel(l)), KETTE = wahl(l => l.art === 'tankstelle'), GEW = wahl(l => l.art === 'bank'),
  MITTEL = wahl(l => einzel(l) && groesse(l.ap) === 'mittel' && l.auf && l.auf.werktag && l.auf.werktag[0] < 720);
const tuer = l => l.tuer || [l.x, l.y];
function welt(mitB = true, o = {}) {
  const W = new K3.Welt({ saat: 1, uhr: { start: 0, tempo: 1800 } }), g = new G3.Geld({ orte: GO }), w = new W3.Wirtschaft({ daten: WD, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  let b = null; if (mitB) { b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: o.daten || WD, alarm: o.alarm }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tag: Math.floor(W.uhr.t / 86400), t: W.uhr.t }, e)));
  return { W, g, w, b, ev };
}
const nul = o => Object.values(o).every(v => v === 0);
const geldOk = (g, w) => nul(g.pruefe()) && nul(w.pruefe());
const st = (g, id) => { const T = g.stand(id); return T ? T.s + T.w : 0; };
const bis = (W, tag, std = 0, min = 0) => { const z = tag * 86400 + std * 3600 + min * 60; if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
const stelle = (W, l, d = 1) => { const t = tuer(l); W.spieler = { x: t[0] + d, y: t[1], blick: 0 }; };
let geldFehler = [];
const merke = (g, w, wo) => { if (!geldOk(g, w)) geldFehler.push(wo + ': ' + JSON.stringify(g.pruefe()) + JSON.stringify(w.pruefe())); };
// Tresen nach der Formel des Bauzettels: Tagesumsatz je Öffnungstag × vergangener Anteil der Öffnungszeit (seit Öffnen bzw. letztem Überfall), vorsichtig × 1/4
function fenster(l, tag, mi) {
  const tt = w => w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag', a = l.auf[tt(((tag % 7) + 7) % 7)], v = l.auf[tt((((tag - 1) % 7) + 7) % 7)];
  if (a && mi >= a[0] && mi < a[1]) return [a[0], a[1], mi];
  if (v && v[1] > 1440 && mi < v[1] - 1440) return [v[0], v[1], mi + 1440];
  return null;
}
// A12b: × Anteil am Tresen bei Läden mit Tresor (0,3; ohne Tresor 1) × 1/(1 + Vorsicht des Viertels) – vf aus vfSoll
const tresorF = l => (SOLL.tresorlos.includes(l.art) ? 1 : SOLL.tresor_anteil);
function tresenSoll(w, l, tag, mi, seit, vorsichtig, vf = 1, tf = null) {
  const L = w.laeden.get(l.id), f = fenster(l, tag, mi); if (!f) return 0;
  let offen = 0; for (const k of ['werktag', 'werktag', 'werktag', 'werktag', 'werktag', 'samstag', 'sonntag']) if (l.auf[k]) offen++;
  const jeTag = L.z.umsatz_pf / Math.max(1, L.z.tage) * 7 / offen, von = seit !== null && seit > f[0] ? seit : f[0];
  return Math.min(pf(SOLL.beute_max_dm), Math.round(jeTag * Math.max(0, Math.min(1, (f[2] - von) / (f[1] - f[0]))) * (vorsichtig ? SOLL.vorsicht_anteil : 1) * (tf === null ? tresorF(l) : tf) * vf));
}
// Vorsicht eines Viertels zur Spielzeit t (s): jeder Laden des Viertels zählt mit seinem letzten Überfall vor t, Halbwert 7 Spieltage (A12b; aus den Ereignissen des Kerns gelesen)
function vSoll(ev, v, t) { const letzt = new Map(); for (const e of ev) if (e.art === 'ueberfall_laden' && e.von === 'betriebe' && e.seit < t && LD.get(e.daten.laden).v === v) letzt.set(e.daten.laden, e.seit);
  let s = 0; for (const x of letzt.values()) s += 0.5 ** ((t - x) / (SOLL.viertel_halbwert_tage * 86400)); return s; }
const vfSoll = (ev, l, t) => 1 / (1 + vSoll(ev, l.v, t));

// ---------- B10 Daten ----------
{
  const { b } = welt(); const f = [];
  for (const l of WD.laeden) {
    if (!b.S.has(l.id)) { f.push(l.id + ' fehlt im Kern'); continue; }
    const soll = einzel(l) ? pf(SOLL.schutz_woche_dm[groesse(l.ap)]) : 0;
    if (b.woche_pf(l.id) !== soll) f.push(l.id + ': Schutzgeld ' + b.woche_pf(l.id) + ' ≠ ' + soll);
    if (b.kaufbar(l.id) !== einzel(l)) f.push(l.id + ': kaufbar ' + b.kaufbar(l.id));
    if (typeof b.tresor !== 'function' || b.tresor(l.id) !== !SOLL.tresorlos.includes(l.art)) f.push(l.id + ' (' + l.art + '): Tresor ' + (typeof b.tresor === 'function' ? b.tresor(l.id) : 'fehlt'));   // A12b
  }
  if (!FILIALE.length || FILIALE.some(l => b.kaufbar(l.id) || b.woche_pf(l.id))) f.push('Filialen (' + FILIALE.length + ') kaufbar oder erpressbar');
  pruef('B10 Daten des Spiels', !f.length && KIOSK.length > 1 && KNEIPE.length && KETTE.length && GEW.length && MITTEL.length, WD.laeden.length + ' Läden im Kern; Schutzgeld je Woche nach Größe (Grenzen ' + TAB.gewerbemiete_grenze.join('/') + ' Plätze), kaufbar = Einzelladen (nicht Kette, nicht Gewerbe); Testläden ' + [KIOSK[0], KNEIPE[0], KETTE[0], GEW[0], MITTEL[0]].map(l => l && l.id + ' ' + l.art).join(', ') + (f.length ? ' · FEHLER ' + f.slice(0, 4).join(' · ') : ''));
}

// ---------- B4 Überfall (Kiosk, normales Tempo) ----------
{
  const { W, g, w, b, ev } = welt(), K = KIOSK[0], L = w.laeden.get(K.id), f = [];
  bis(W, 7, 12); W.uhr.tempo = 30; merke(g, w, 'B4 Start');
  stelle(W, K, 30); if (b.ueberfall(K.id).ok) f.push('aus 30 m möglich');
  for (const d of [7.9, 8.1]) {                                       // Grenze der Nähe: eigene Entfernung zu Tür oder Mitte
    stelle(W, K, d); const p = W.spieler, t = tuer(K), soll = Math.min(Math.hypot(p.x - t[0], p.y - t[1]), Math.hypot(p.x - K.x, p.y - K.y)) <= SOLL.nah_m;
    const r = b.ueberfall(K.id); if (r.ok !== soll) f.push('Nähe ' + d + ' m: ' + r.ok + ' statt ' + soll); if (r.ok) { stelle(W, K, 40); W.laufe(2); }
  }
  stelle(W, GEW[0], 1); if (b.ueberfall(GEW[0].id).ok) f.push('Gewerbe (Bank) überfallbar');
  stelle(W, K, 1); const bar0 = g.stand('sp:bar'), s0 = bar0.s, w0 = bar0.w;
  if (!b.ueberfall(K.id).ok) f.push('gültiger Überfall abgewiesen');
  W.laufe(SPIELSEK - 30); if (ev.some(e => e.art === 'ueberfall_laden')) f.push('Beute vor 7 s');
  W.laufe(60); const e1 = ev.find(e => e.art === 'ueberfall_laden');
  if (!e1) f.push('kein Ereignis ueberfall_laden nach 7 s');
  else {
    const tag = Math.floor(W.uhr.t / 86400), mi = Math.floor(e1.seit / 60) % 1440, kasse = st(g, L.kasse);
    const soll = Math.min(kasse + e1.daten.beute, tresenSoll(w, K, tag, mi, null, false));
    if (Math.abs(e1.daten.beute - soll) > 500) f.push('Beute ' + e1.daten.beute + ' ≠ Soll ' + soll);
    if (g.stand('sp:bar').w - w0 !== e1.daten.beute || g.stand('sp:bar').s !== s0) f.push('Beute nicht als Schwarzgeld im Bargeld');
    log('    Überfall Kiosk ' + K.id + ' um ' + W.uhr.text() + ': Beute ' + (e1.daten.beute / 100).toFixed(2) + ' DM (Soll ' + (soll / 100).toFixed(2) + ')');
  }
  merke(g, w, 'B4 nach Überfall 1');
  // Abbruch: weggehen vor 7 s
  W.laufe(3600); stelle(W, K, 1); const n0 = ev.filter(e => e.art === 'ueberfall_laden').length, bw = g.stand('sp:bar').w;
  b.ueberfall(K.id); W.laufe(60); stelle(W, K, 40); W.laufe(400);
  if (ev.filter(e => e.art === 'ueberfall_laden').length !== n0 || g.stand('sp:bar').w !== bw) f.push('Überfall ohne Dabeibleiben ausgezahlt');
  // zweiter Überfall am selben Tag: nur seit dem ersten, und vorsichtig (ein Viertel)
  stelle(W, K, 1); const m1 = Math.floor(e1.seit / 60) % 1440; b.ueberfall(K.id); W.laufe(SPIELSEK + 30);
  const e2 = ev.filter(e => e.art === 'ueberfall_laden')[1];
  if (!e2) f.push('zweiter Überfall ohne Ereignis');
  else { const tag = Math.floor(W.uhr.t / 86400), mi = Math.floor(e2.seit / 60) % 1440, soll = Math.min(st(g, L.kasse) + e2.daten.beute, tresenSoll(w, K, tag, mi, m1, true, vfSoll(ev, K, e2.seit)));
    if (Math.abs(e2.daten.beute - soll) > 500) f.push('zweite Beute ' + e2.daten.beute + ' ≠ Soll ' + soll + ' (seit dem ersten, ein Viertel)');
    log('    zweiter Überfall ' + W.uhr.text() + ': ' + (e2.daten.beute / 100).toFixed(2) + ' DM (Soll ' + (soll / 100).toFixed(2) + ')'); }
  // nach 8 Tagen nicht mehr vorsichtig; bei geschlossenem Laden nichts
  W.uhr.tempo = 1800; bis(W, 7 + SOLL.vorsicht_tage + 1, 3); W.uhr.tempo = 30;
  stelle(W, K, 1); if (b.ueberfall(K.id).ok) f.push('Überfall bei geschlossenem Laden (3 Uhr) möglich');
  W.uhr.tempo = 1800; bis(W, 7 + SOLL.vorsicht_tage + 1, 15); W.uhr.tempo = 30; stelle(W, K, 1); b.ueberfall(K.id); W.laufe(SPIELSEK + 30);
  const e3 = ev.filter(e => e.art === 'ueberfall_laden')[2];
  if (!e3) f.push('dritter Überfall ohne Ereignis');
  else { const tag = Math.floor(W.uhr.t / 86400), mi = Math.floor(e3.seit / 60) % 1440, soll = Math.min(st(g, L.kasse) + e3.daten.beute, tresenSoll(w, K, tag, mi, null, false, vfSoll(ev, K, e3.seit)));
    if (Math.abs(e3.daten.beute - soll) > 500) f.push('Beute nach 8 Tagen ' + e3.daten.beute + ' ≠ Soll ' + soll + ' (nicht mehr vorsichtig)'); }
  merke(g, w, 'B4 Ende');
  // Vorspulen: 7 s sind echte Sekunden – bei Tempo 1800 (1 Spielminute je Runde) nicht nach 4 Runden fertig
  { const S1 = welt(); bis(S1.W, 7, 12); stelle(S1.W, K, 1); S1.b.ueberfall(K.id); S1.W.laufe(10 * 60); if (S1.ev.some(e => e.art === 'ueberfall_laden')) f.push('bei Tempo 1800 nach 10 Runden (0,33 s echt) ausgezahlt');   // Ereignisse kommen eine Runde später an
    S1.W.laufe(SOLL.ueberfall_echt_s * 30 * 60); if (!S1.ev.some(e => e.art === 'ueberfall_laden')) f.push('bei Tempo 1800 nach 7 s echt nicht ausgezahlt');
    // am Tag 14 (7 Tage nach dem Überfall an Tag 7) noch vorsichtig
    bis(S1.W, 14, 15); S1.W.uhr.tempo = 30; stelle(S1.W, K, 1); const m7 = Math.floor(S1.ev.find(e => e.art === 'ueberfall_laden').seit / 60) % 1440; S1.b.ueberfall(K.id); S1.W.laufe(SPIELSEK + 30);
    const e = S1.ev.filter(e => e.art === 'ueberfall_laden')[1], L1 = S1.w.laeden.get(K.id);
    if (!e) f.push('Tag 14: kein Überfall'); else { const soll = Math.min(st(S1.g, L1.kasse) + e.daten.beute, tresenSoll(S1.w, K, 14, Math.floor(e.seit / 60) % 1440, null, true, vfSoll(S1.ev, K, e.seit))); if (Math.abs(e.daten.beute - soll) > 500) f.push('Tag 14 nicht mehr vorsichtig: ' + e.daten.beute + ' ≠ ' + soll); }
    merke(S1.g, S1.w, 'B4 Vorspulen'); }
  // Tankstelle (Kette) mittags: Probe am Ergebnis (Bauzettel: rund 2 000 DM)
  const T = KETTE[0]; W.uhr.tempo = 1800; bis(W, 21, 13); W.uhr.tempo = 30; stelle(W, T, 1); b.ueberfall(T.id); W.laufe(SPIELSEK + 30);
  const e4 = ev.filter(e => e.art === 'ueberfall_laden').find(e => e.daten.laden === T.id);
  const SM = wahl(l => l.art === 'supermarkt' && l.auf && l.auf.werktag)[0]; W.uhr.tempo = 1800; bis(W, 22, 13); W.uhr.tempo = 30; stelle(W, SM, 1); b.ueberfall(SM.id); W.laufe(SPIELSEK + 30);
  const e5 = ev.filter(e => e.art === 'ueberfall_laden').find(e => e.daten.laden === SM.id);
  // A12b: der Supermarkt hat einen Tresor – am Tresen 30 % (vorher: Obergrenze 5 000 DM); Soll nach der Formel mit Tresor und Viertel
  { const soll5 = e5 ? Math.min(st(g, w.laeden.get(SM.id).kasse) + e5.daten.beute, tresenSoll(w, SM, 22, Math.floor(e5.seit / 60) % 1440, null, false, vfSoll(ev, SM, e5.seit))) : -1;
    if (!e5 || !(e5.daten.beute > 0) || Math.abs(e5.daten.beute - soll5) > 500) f.push('Supermarkt mittags: Beute ' + (e5 && e5.daten.beute) + ' statt ' + soll5); else log('    Supermarkt ' + SM.id + ' um 13 Uhr: ' + e5.daten.beute / 100 + ' DM (mit Tresor; Obergrenze ' + SOLL.beute_max_dm + ')'); }
  if (!e4) f.push('Tankstelle nicht überfallbar'); else log('    Tankstelle ' + T.id + ' um 13 Uhr: ' + (e4.daten.beute / 100).toFixed(0) + ' DM (Berliner Zeitung 1995: rund 2 300 DM je Überfall)');
  // Spielstart (Tag 0, 14 Uhr): noch kein Schnitt – Beute aus der Schätzung, nicht 0 (Ladetest 25.11.)
  { const S0 = welt(); bis(S0.W, 0, 14); S0.W.uhr.tempo = 30; stelle(S0.W, K, 1); S0.b.ueberfall(K.id); S0.W.laufe(SPIELSEK + 30);
    const e0 = S0.ev.find(e => e.art === 'ueberfall_laden'), L0 = S0.w.laeden.get(K.id);
    let offen = 0; for (const k of ['werktag', 'werktag', 'werktag', 'werktag', 'werktag', 'samstag', 'sonntag']) if (K.auf[k]) offen++;
    const f0 = e0 && fenster(K, 0, Math.floor(e0.seit / 60) % 1440), sch = L0.ware.reduce((a, x) => a + x.absatz * x.grund_pf, 0) * 7 / offen;   // Schätzung: erwarteter Absatz der Wirtschaft (Bauzettel)
    const soll0 = f0 ? Math.round(sch * (f0[2] - f0[0]) / (f0[1] - f0[0])) : -1;
    if (!e0 || !(e0.daten.beute > pf(100)) || Math.abs(e0.daten.beute - Math.min(soll0, st(S0.g, L0.kasse) + e0.daten.beute)) > 500) f.push('Spielstart: Beute ' + (e0 && e0.daten.beute) + ' ≠ Schätzung ' + soll0); else log('    Spielstart 14 Uhr: Beute ' + (e0.daten.beute / 100).toFixed(2) + ' DM'); merke(S0.g, S0.w, 'B4 Spielstart'); }
  pruef('B4 Überfall', !f.length, 'nur nah und offen, kein Gewerbe; 7 s dabeibleiben; Beute nach Formel; zweiter am selben Tag seit dem ersten × ¼; nach 8 Tagen wieder voll' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}

// ---------- B5 Schutzgeld ----------
{
  const { W, g, w, b, ev } = welt(), K = KIOSK[1], M = MITTEL[0], f = [], LK = w.laeden.get(K.id);
  bis(W, 9, 12); W.uhr.tempo = 30;
  stelle(W, KETTE[0], 1); if (b.schutzgeld_fordern(KETTE[0].id).ok) f.push('Kette zahlt Schutzgeld');
  stelle(W, GEW[0], 1); if (b.schutzgeld_fordern(GEW[0].id).ok) f.push('Gewerbe zahlt Schutzgeld');
  stelle(W, K, 30); if (b.schutzgeld_fordern(K.id).ok) f.push('aus 30 m gefordert');
  stelle(W, K, 1); if (!b.schutzgeld_fordern(K.id).ok) f.push('Kiosk abgewiesen');
  W.uhr.tempo = 1800; bis(W, 9, 14); W.uhr.tempo = 30; stelle(W, M, 1); if (!b.schutzgeld_fordern(M.id).ok) f.push('mittlerer Laden abgewiesen');
  if (!ev.some(e => e.art === 'schutzgeld_gefordert')) W.laufe(60);
  if (!ev.some(e => e.art === 'schutzgeld_gefordert')) f.push('kein Ereignis schutzgeld_gefordert');
  W.uhr.tempo = 1800; const verlauf = [];
  for (let t = 10; t <= 14 + 7 * 5; t++) { bis(W, t, 1); verlauf.push([t, b.S.get(K.id).schutz.offen_pf, b.S.get(M.id).schutz.offen_pf]); }
  for (const [t, ok, om] of verlauf) {
    const montage = Math.floor(t / 7) - 1, wochen = Math.min(SOLL.schutz_max_wochen, Math.max(0, montage));   // Montage nach dem Fordern (Tag 9): Tag 14, 21, 28 …
    if (ok !== wochen * pf(SOLL.schutz_woche_dm.klein) || om !== wochen * pf(SOLL.schutz_woche_dm.mittel)) { f.push('Tag ' + t + ': offen ' + ok + '/' + om + ' ≠ ' + wochen + ' Wochen'); break; }
  }
  W.uhr.tempo = 1800; bis(W, 50, 3); stelle(W, K, 1); if (b.schutzgeld_abholen(K.id).ok) f.push('Schutzgeld um 3 Uhr bei geschlossenem Laden abgeholt');
  W.uhr.tempo = 30; bis(W, 50, 12); stelle(W, K, 1);
  const vor = g.stand('sp:bar').w, s0 = g.stand('sp:bar').s, kasse = st(g, LK.kasse), offen = b.S.get(K.id).schutz.offen_pf;
  const r = b.schutzgeld_abholen(K.id), bez = Math.min(offen, kasse);
  if (!r.ok || g.stand('sp:bar').w - vor !== bez || g.stand('sp:bar').s !== s0 || b.S.get(K.id).schutz.offen_pf !== offen - bez) f.push('Abholen: ' + JSON.stringify(r) + ' offen ' + offen + ' Kasse ' + kasse);
  // Kasse reicht nicht: Rest bleibt offen
  W.uhr.tempo = 1800; bis(W, 57, 12); W.uhr.tempo = 30; stelle(W, K, 1);
  const kk = st(g, LK.kasse); if (kk > pf(100)) g.vernichte(LK.kasse, kk - pf(100), 'entwickler');
  const off2 = b.S.get(K.id).schutz.offen_pf, v2 = g.stand('sp:bar').w; b.schutzgeld_abholen(K.id);
  if (g.stand('sp:bar').w - v2 !== Math.min(off2, pf(100)) || b.S.get(K.id).schutz.offen_pf !== off2 - Math.min(off2, pf(100))) f.push('Kasse 100 DM: gezahlt ' + (g.stand('sp:bar').w - v2) + ', offen ' + b.S.get(K.id).schutz.offen_pf + ' (vorher ' + off2 + ')');
  merke(g, w, 'B5');
  log('    Schutzgeld: Kiosk ' + K.id + ' ' + SOLL.schutz_woche_dm.klein + ' DM/Woche, ' + M.id + ' (' + M.art + ', ' + M.ap + ' Plätze) ' + SOLL.schutz_woche_dm.mittel + ' DM/Woche; abgeholt ' + (bez / 100) + ' DM');
  pruef('B5 Schutzgeld', !f.length, 'nur Einzelläden, nah; montags fällig, nach Größe, höchstens ' + SOLL.schutz_max_wochen + ' Wochen; Abholen zahlt min(offen, Kasse) schwarz, Rest bleibt' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}

// ---------- B6 Eigener Betrieb, B7 Waschen (Kneipe) ----------
{
  const { W, g, w, b, ev } = welt(), E = KNEIPE[0], L = w.laeden.get(E.id), f = [], f7 = [];
  bis(W, 20, 15); W.uhr.tempo = 30;
  { const S0 = welt(); bis(S0.W, 0, 15); const p0 = S0.b.preis(E.id); if (!(p0 > SOLL.preis_min_monate * pf(fixDM(E)))) f.push('Spielstart: Kaufpreis nur das Minimum ' + p0); }
  const ek = ART[E.art].ek, fix = pf(fixDM(E)), jahr = L.z.umsatz_pf / Math.max(1, L.z.tage) * 365, gewinn = jahr * (1 - ek) - 12 * fix;
  const preisSoll = Math.round(Math.max(SOLL.preis_min_monate * fix, SOLL.preis_jahre * gewinn) / 10000) * 10000;
  if (b.preis(E.id) !== preisSoll) f.push('Preis ' + b.preis(E.id) + ' ≠ Soll ' + preisSoll);
  { const Kx = KIOSK[0], Lx = w.laeden.get(Kx.id), fx = pf(fixDM(Kx)), gx = Lx.z.umsatz_pf / Lx.z.tage * 365 * (1 - ART.kiosk.ek) - 12 * fx, sx = Math.round(Math.max(SOLL.preis_min_monate * fx, SOLL.preis_jahre * gx) / 10000) * 10000;
    if (b.preis(Kx.id) !== sx) f.push('Preis Kiosk ' + b.preis(Kx.id) + ' ≠ Soll ' + sx + ' (auf 100 DM)'); }
  stelle(W, E, 1); if (b.kaufen(E.id).ok) f.push('ohne Geld gekauft');
  // A12b (Entscheidung des Projektinhabers 29.11.: Laden auch mit Schwarzgeld): erst Schwarzgeld bar, dann sauberes bar, dann Konto; zu wenig → kein_geld
  { const S2 = welt(); bis(S2.W, 20, 15); const p2 = S2.b.preis(E.id), L2_ = S2.w.laeden.get(E.id), kas = st(S2.g, L2_.kasse), mit2 = Math.max(0, kas - SOLL.ruecklage_monate * pf(fixDM(E)));
    const B0 = S2.g.stand('sp:bar'), K0 = S2.g.stand('sp:konto'), wd = Math.max(0, Math.floor(p2 / 2) - B0.w), sd = p2 - 100 - (B0.w + wd) - B0.s - K0.s;   // Startgeld des Spielers mitgerechnet
    if (sd < 0) f.push('Fall leer: Startgeld über dem Preis'); S2.g.schoepfe('sp:bar', wd, 'w', 'entwickler'); if (sd > 0) S2.g.schoepfe('sp:bar', sd, 's', 'entwickler'); stelle(S2.W, E, 1);
    const r0 = S2.b.kaufen(E.id); if (r0.ok || r0.grund !== 'kein_geld') f.push('1 DM zu wenig (schwarz + sauber): ' + JSON.stringify(r0));
    S2.g.schoepfe('sp:konto', 100, 's', 'entwickler'); const pool0 = st(S2.g, S2.w.pool.id), r1 = S2.b.kaufen(E.id), B = S2.g.stand('sp:bar'), Kt = S2.g.stand('sp:konto');
    if (!r1.ok || B.w !== 0 || B.s !== 0 || Kt.s !== 0 || st(S2.g, S2.w.pool.id) - pool0 !== p2 + mit2) f.push('Kauf schwarz + sauber + Konto: ' + JSON.stringify(r1) + ' Bar ' + B.w + '/' + B.s + ' Konto ' + Kt.s);
    merke(S2.g, S2.w, 'B6 Kauf gemischt'); }
  g.schoepfe('sp:bar', pf(5e6), 'w', 'entwickler');
  stelle(W, KETTE[0], 1); if (b.kaufen(KETTE[0].id).ok) f.push('Kette gekauft');
  if (FILIALE[0]) { stelle(W, FILIALE[0], 1); if (b.kaufen(FILIALE[0].id).ok) f.push('Filiale ' + FILIALE[0].id + ' gekauft'); }
  stelle(W, E, 30); if (b.kaufen(E.id).ok) f.push('aus 30 m gekauft');
  stelle(W, E, 1); const bar0 = g.stand('sp:bar').s, barw0 = g.stand('sp:bar').w, pool0 = st(g, w.pool.id), kas0 = st(g, L.kasse), mit = Math.max(0, kas0 - SOLL.ruecklage_monate * fix), r = b.kaufen(E.id);
  // A12b: nur Schwarzgeld in der Hand – bezahlt schwarz
  if (!r.ok || barw0 - g.stand('sp:bar').w !== preisSoll || g.stand('sp:bar').s !== bar0 || st(g, w.pool.id) - pool0 !== preisSoll + mit || st(g, L.kasse) > SOLL.ruecklage_monate * fix) f.push('Kauf: ' + JSON.stringify(r) + ', Bargeld −' + (bar0 - st(g, 'sp:bar')) + ', Bewohner +' + (st(g, w.pool.id) - pool0));
  merke(g, w, 'B6 Kauf');
  if (b.ueberfall(E.id).ok) f.push('eigener Laden überfallbar'); if (b.schutzgeld_fordern(E.id).ok) f.push('Schutzgeld vom eigenen Laden');
  // Buchungen aus der Kasse an die Bewohner (Entnahme oder Lohn) mitschreiben
  let anPool = 0; const ob = g.buche.bind(g); g.buche = (von, nach, x, gr, o) => { const ok = ob(von, nach, x, gr, o); if (ok && von === L.kasse && nach === w.pool.id) anPool += x; return ok; };
  // B7: Schwarzgeld einlegen
  stelle(W, KNEIPE[1] || KIOSK[0], 1); if (b.einlegen((KNEIPE[1] || KIOSK[0]).id, pf(100)).ok) f7.push('in fremdem Laden eingelegt');
  stelle(W, E, 30); if (b.einlegen(E.id, pf(100)).ok) f7.push('aus 30 m eingelegt');
  let steuer = 0; const ov = g.vernichte.bind(g); g.vernichte = (von, x, senke, o) => { const ok = ov(von, x, senke, o); if (ok && von === L.kasse && o && o.wie === 'sauber_zuerst') steuer += x; return ok; };
  stelle(W, E, 1); const sb = g.stand('sp:bar'); const w0 = sb.w; if (!b.einlegen(E.id, pf(5000)).ok || w0 - g.stand('sp:bar').w !== pf(5000)) f7.push('Einlegen von 5 000 DM Schwarzgeld ging nicht');
  W.uhr.tempo = 1800; const rueck = SOLL.ruecklage_monate * fix; let ueber = 0, tage = 0, maxTag = 0, gew0 = g.bilanz.gewaschen, u0 = L.z.umsatz_pf, wf0 = b.wfach_pf(E.id); const wl = [];
  for (let t = 21; t <= 21 + 40; t++) {
    bis(W, t, 0, 30); const k = st(g, L.kasse), u = L.z.umsatz_pf, gw = g.bilanz.gewaschen, wf = b.wfach_pf(E.id);
    maxTag = Math.max(maxTag, u - u0); if (k > rueck + 2 * (u - u0) + pf(50)) ueber++;
    wl.push([t, gw - gew0, u - u0, wf0]); gew0 = gw; u0 = u; wf0 = wf; tage++;
  }
  const L2 = WD.benannte.filter(x => x.arbeit === E.id).length, lohnSoll = (E.ap - L2) * pf(TAB.lohn_netto);
  if (ueber) f.push(ueber + ' Tage Kasse über Rücklage + Tagesumsatz');
  if (anPool !== 2 * lohnSoll) f.push('an die Bewohner ' + anPool + ' statt 2 Monatslöhne ' + 2 * lohnSoll + ' (Monatsabschlüsse Tag 30 und 60) – Entnahme läuft weiter?');
  const fach = b.fach_pf(E.id); if (!(fach > 0)) f.push('Einnahmen-Fach leer');
  stelle(W, E, 30); if (b.abholen(E.id).ok) f.push('aus 30 m abgeholt');
  stelle(W, E, 1); const bs = g.stand('sp:bar').s, ab = b.abholen(E.id);
  if (!ab.ok || g.stand('sp:bar').s - bs !== fach || b.fach_pf(E.id) !== 0) f.push('Abholen: ' + JSON.stringify(ab) + ' Fach ' + fach);
  merke(g, w, 'B6 Ende');
  // eigener Betrieb geht pleite: Besitz endet, Ungewaschenes kommt schwarz zurück
  stelle(W, E, 1); b.einlegen(E.id, pf(1000)); const wfr = b.wfach_pf(E.id), bw1 = g.stand('sp:bar').w; b.pleite_erzwingen(E.id);
  if (b.S.get(E.id).eigen || b.einlegen(E.id, pf(10)).ok || !nul(b.pruefe())) f.push('nach der Pleite noch eigen oder Einlegen möglich');
  const ab2 = b.abholen(E.id); if (!ab2.ok || g.stand('sp:bar').w - bw1 !== wfr || b.wfach_pf(E.id) !== 0) f.push('nach der Pleite Wasch-Fach nicht zurück: ' + JSON.stringify(ab2) + ' Fach ' + wfr);
  merke(g, w, 'B6 Pleite eigen');
  log('    Kneipe ' + E.id + ': Preis ' + (preisSoll / 100) + ' DM; nach 40 Tagen ' + (fach / 100).toFixed(2) + ' DM abgeholt (sauber); an die Bewohner ' + (anPool / 100) + ' DM (Lohn)');
  pruef('B6 Eigener Betrieb', !f.length, 'Preis nach Formel; Kette, zu weit, ohne Geld abgewiesen; Kaufpreis an die Bewohner; Kasse auf Rücklage, Gewinn im Fach, keine Entnahme; Abholen sauber' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
  // B7 auswerten: je Tag gewaschen ≤ Anteil × Vortagsumsatz, und so viel, wie geht
  let zuviel = 0, zuwenig = 0, summe = 0; for (let i = 1; i < wl.length; i++) { const [t, gw, , wf] = wl[i], grenze = SOLL.wasch_anteil * wl[i][2]; summe += gw;   // Waschen um 0 Uhr des Tags t rechnet mit dem Umsatz des Vortags = Umsatz im Messfenster (t−1, t]
    if (gw > grenze * 1.1 + pf(5)) { zuviel++; if (!MUT) log('    zu viel gewaschen Tag ' + t + ': ' + gw + ' bei Vortagsumsatz ' + wl[i][2]); } if (wf > grenze * 1.2 && gw < grenze * 0.9 - pf(5)) zuwenig++; }
  if (zuviel) f7.push(zuviel + ' Tage mehr als ' + SOLL.wasch_anteil * 100 + ' % des Vortagsumsatzes gewaschen');
  if (zuwenig) f7.push(zuwenig + ' Tage weniger gewaschen als erlaubt, obwohl genug im Fach');
  if (!(summe > 0)) f7.push('nichts gewaschen');
  const gesamt = summe + wl[0][1]; if (Math.abs(steuer - gesamt * SOLL.steuer_anteil) > pf(1) * wl.length) f7.push('Steuer ' + steuer + ' ≠ ' + SOLL.steuer_anteil * 100 + ' % von ' + gesamt);
  const { W: W2, g: g2, w: w2, b: b2 } = welt(); bis(W2, 20, 15); W2.uhr.tempo = 30; g2.schoepfe('sp:bar', pf(5e6), 's', 'entwickler'); stelle(W2, E, 1); if (!b2.kaufen(E.id).ok) f7.push('Kauf mit sauberem Bargeld abgewiesen');
  if (b2.einlegen(E.id, pf(100)).ok) f7.push('sauberes Bargeld als Schwarzgeld eingelegt');
  merke(g, w, 'B7');
  log('    Waschen: ' + (summe / 100).toFixed(2) + ' DM in ' + (wl.length - 1) + ' Tagen sauber geworden');
  pruef('B7 Waschen', !f7.length, 'nur im eigenen Betrieb, nur Schwarzgeld; je Tag höchstens ' + SOLL.wasch_anteil * 100 + ' % des Vortagsumsatzes (±10 % Messrahmen), sonst voll' + (f7.length ? ' · FEHLER ' + f7.join(' · ') : ''));
}

// ---------- B2 Pleite, B3 Neueröffnung ----------
{
  const AN = {}; for (const x of WD.benannte) if (x.arbeit) AN[x.arbeit] = (AN[x.arbeit] || 0) + 1;
  const P = wahl(l => einzel(l) && l.auf && l.auf.werktag && l.auf.werktag[0] <= 600 && l.auf.werktag[1] >= 900 && (AN[l.id] || 0) >= 2)[0], Q = KIOSK[3] || KIOSK[1];   // P: Laden mit Benannten als Angestellten
  const { W, g, w, b, ev } = welt(), f = [], f3 = [];
  const LP = w.laeden.get(P.id), LQ = w.laeden.get(Q.id), fixP = pf(fixDM(P)), fixQ = pf(fixDM(Q));
  bis(W, 10, 12); W.uhr.tempo = 30; stelle(W, P, 1); b.schutzgeld_fordern(P.id); W.uhr.tempo = 1800;
  const P2 = KIOSK[4] || KIOSK[2], LP2 = w.laeden.get(P2.id); let neu2 = null; W.ereignisse.hoere(e => { if (e.daten.laden === P2.id) neu2 = { voll: LP2.ware.length > 0 && LP2.ware.every(x => !(x.soll > 0) || x.bestand >= x.soll), miete: LP2.miete_pf }; }, ['laden_neu']);
  let neuBild = null; W.ereignisse.hoere(e => { if (e.daten.laden === P.id) neuBild = { kasse: st(g, LP.kasse), voll: LP.ware.every(x => !(x.soll > 0) || x.bestand >= x.soll) }; }, ['laden_neu']);
  const arbeiter = WD.benannte.filter(x => x.arbeit === P.id).map(x => x.id);
  bis(W, 20, 1); let qAn = true, tagQ = 20; const D0 = 20; b.pleite_erzwingen(P2.id);
  const druecke = (L, fx) => { const k = st(g, L.kasse); if (k > fx / 2) g.vernichte(L.kasse, k - Math.floor(fx / 2), 'entwickler'); };
  let pleiteTag = null, uP = null, buchP = 0; const ob = g.buche.bind(g); g.buche = (von, nach, x, gr, o) => { const ok = ob(von, nach, x, gr, o); if (ok && von === LP.kasse && b.S.get(P.id).stand === 'leer') buchP += x; return ok; };
  const NT = SOLL.not_tage;
  for (let t = D0; t < D0 + Math.max(NT + SOLL.leer_tage + 6, 2 * NT + 2); t++) {
    for (let m = 0; m < 24; m++) { bis(W, t, m, 30); if (pleiteTag === null) druecke(LP, fixP); if (qAn) druecke(LQ, fixQ); }
    // Q: einen Tag weniger als die Grenze in Not (bei 30: 29 Not-Prüfungen), dann erholt
    if (t === D0 + NT - 1) { qAn = false; g.schoepfe(LQ.kasse, 2 * fixQ, 's', 'entwickler'); }
    // und wieder einen Tag weniger als die Grenze in Not – der Zähler muss neu anfangen
    if (t === D0 + NT + 1) qAn = true;
    if (t === D0 + 2 * NT) { qAn = false; g.schoepfe(LQ.kasse, 2 * fixQ, 's', 'entwickler'); }
    const e = ev.find(x => x.art === 'laden_pleite' && x.daten.laden === P.id);
    if (e && pleiteTag === null) { pleiteTag = Math.floor(e.seit / 86400); uP = LP.z.umsatz_pf;
      if (st(g, LP.kasse) !== 0 || LP.nachfrage !== 0) f.push('nach der Pleite Kasse ' + st(g, LP.kasse) + ', Nachfrage ' + LP.nachfrage);
      if (arbeiter.some(id => { const B = w.benannte.find(x => x.id === id); return B.arbeit || LP.benannte.includes(B); })) f.push('Angestellte behalten die Stelle');
      if (b.S.get(P.id).schutz) f.push('Schutzgeld läuft nach der Pleite weiter');
      if (LP.ap !== 0 || LP.miete_pf !== 0 || LP.auf !== null) f.push('geschlossen, aber für die Wirtschaft noch mit Plätzen/Miete/Öffnungszeiten (Verbindungsplan)');
      if (!arbeiter.length) f.push('Testladen ohne Angestellte'); }
    if (pleiteTag !== null && b.S.get(P.id).stand === 'leer' && (LP.z.umsatz_pf !== uP)) f.push('geschlossen, aber Umsatz');
  }
  if (pleiteTag !== D0 + SOLL.not_tage) f.push('Pleite am Tag ' + pleiteTag + ' statt ' + (D0 + SOLL.not_tage) + ' (' + NT + '. Not-Prüfung um 0 Uhr)');
  if (buchP) f.push('geschlossener Laden bucht ' + buchP + ' (Lohn/Miete/Entnahme)');
  if (ev.some(x => x.art === 'laden_pleite' && x.daten.laden === Q.id)) f.push('Laden mit ' + (NT - 1) + ' Not-Tagen, Erholung, ' + (NT - 1) + ' Not-Tagen geschlossen');
  stelle(W, P, 1); W.uhr.tempo = 30; if (pleiteTag && b.S.get(P.id).stand === 'leer' && (b.ueberfall(P.id).ok || b.schutzgeld_fordern(P.id).ok || b.kaufen(P.id).ok)) f.push('leerer Laden überfall-, schutz- oder kaufbar'); W.uhr.tempo = 1800;
  // ---------- AUSBAU-A, Paket A1, Lauf 2 (27.11.2026): Nachträge nach dem zweiten Prüfer (B05, B06) und nach den Gegenproben („Leerstand verdoppelt sich nicht“ blieb grün) ----------
  // X: Kasse zu jeder 0-Uhr-Prüfung 1 Pfennig unter einem Monat Fixkosten → Pleite genau an der 30. Prüfung; Y: genau ein Monat Fixkosten → nie in Not (die Schwelle selbst);
  // Z: eigener Betrieb des Spielers, Kasse wie X → geht genauso von selbst pleite; V: dreimal hintereinander pleite → 14, 28, 56 Tage leer (seit Not 30 erreicht der Langlauf B3 die zweite Pleite nicht mehr)
  let nachtrag = 'Schwelle/eigener Betrieb/Verdoppeln: Fall leer';
  {
    const T2 = welt(), KK = KIOSK.filter(l => ![P.id, Q.id, P2.id].includes(l.id)), [X, Y, Z, V] = [KK[5], KK[6], KK[7], KK[8]];
    if (!X || !Y || !Z || !V) f.push('Fall leer: zu wenige Kioske für die Schwelle (' + KK.length + ')');
    else {
      const g2 = T2.g, w2 = T2.w, b2 = T2.b, W2 = T2.W, LA = [X, Y, Z], LL = LA.map(l => w2.laeden.get(l.id)), FX = LA.map(l => pf(fixDM(l))), T0 = 3;
      bis(W2, 2, 12); g2.schoepfe('sp:bar', pf(1e6), 's', 'entwickler'); stelle(W2, Z, 1); W2.uhr.tempo = 30; const kz = b2.kaufen(Z.id); W2.uhr.tempo = 1800;
      if (!kz.ok) f.push('Fall leer: eigener Betrieb nicht gekauft (' + JSON.stringify(kz) + ')');
      for (let k = 0; k < 3; k++) if (FX[k] !== LL[k].fix_pf) f.push('Fall leer: Fixkosten ' + LA[k].id + ' ' + LL[k].fix_pf + ' ≠ ' + FX[k]);
      const setze = (L, ziel) => { const k = st(g2, L.kasse); if (k > ziel) g2.vernichte(L.kasse, k - ziel, 'entwickler'); else if (k < ziel) g2.schoepfe(L.kasse, ziel - k, 's', 'entwickler'); };
      const zu = [null, null, null], leer = []; let vAuf = true, vPl = null;
      W2.ereignisse.hoere(e => { if (e.daten.laden !== V.id) return; const t = Math.floor(e.seit / 86400); if (e.art === 'laden_pleite') { vAuf = false; vPl = t; } else { vAuf = true; leer.push(t - vPl); } }, ['laden_pleite', 'laden_neu']);
      for (let i = 0; i <= 102; i++) {
        // V: mittags schließen (das Ereignis trägt dann denselben Spieltag wie der Kern), sobald er wieder offen ist
        bis(W2, T0 + i, 12); if (vAuf && leer.length < 3) { const r = b2.pleite_erzwingen(V.id); if (!r.ok) f.push('Fall leer: Pleite von ' + V.id + ' nicht erzwungen'); }
        // 23:59 – die letzte Spielminute des Tages ist gerechnet (die Welt läuft hier in Schritten von 60 Spielsekunden), der nächste Schritt ist die Prüfung um 0 Uhr
        bis(W2, T0 + i, 23, 59); if (W2.uhr.t !== (T0 + i) * 86400 + 23 * 3600 + 59 * 60) f.push('Fall leer: Uhr steht nicht auf 23:59 (' + W2.uhr.t + ')');
        for (let k = 0; k < 3; k++) if (zu[k] === null && T2.ev.some(e => e.art === 'laden_pleite' && e.daten.laden === LA[k].id)) zu[k] = i;
        if (i <= NT + 4) { if (zu[0] === null) setze(LL[0], FX[0] - 1); if (zu[1] === null) setze(LL[1], FX[1]); if (zu[2] === null) setze(LL[2], FX[2] - 1); }
        if (i === NT + 6 || i === 102) merke(g2, w2, 'B2 Nachtrag Tag ' + (T0 + i));
      }
      if (zu[0] !== NT) f.push('Kasse 1 Pfennig unter einem Monat Fixkosten: Pleite nach ' + zu[0] + ' statt ' + NT + ' Prüfungen');
      if (zu[1] !== null) f.push('Kasse genau ein Monat Fixkosten (nicht in Not): Pleite nach ' + zu[1] + ' Prüfungen');
      if (zu[2] !== NT) f.push('eigener Betrieb in Not: Pleite nach ' + zu[2] + ' statt ' + NT + ' Prüfungen');
      const sollLeer = [1, 2, 4].map(x => x * SOLL.leer_tage); if (JSON.stringify(leer) !== JSON.stringify(sollLeer)) f.push('Leerstand nach 1., 2., 3. Pleite desselben Ladens ' + JSON.stringify(leer) + ' statt ' + JSON.stringify(sollLeer) + ' Tage');
      nachtrag = 'Kasse 1 Pf unter der Schwelle → Pleite nach ' + zu[0] + ' Prüfungen, genau an der Schwelle → ' + (zu[1] === null ? 'keine' : zu[1]) + '; eigener Betrieb → ' + zu[2] + '; Leerstand je Pleite ' + leer.join(', ') + ' Tage';
    }
  }
  merke(g, w, 'B2');
  pruef('B2 Pleite', !f.length, P.id + ' (' + P.art + ', ' + arbeiter.length + ' Benannte angestellt): Kasse täglich unter die Not gedrückt → Pleite am Tag ' + pleiteTag + ' (' + NT + '. Prüfung); ' + (NT - 1) + ' + Erholung + ' + (NT - 1) + ' → bleibt offen; geschlossen ohne Umsatz und Buchungen, Angestellte ohne Stelle, Schutzgeld weg; ' + nachtrag + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
  const en = ev.find(x => x.art === 'laden_neu' && x.daten.laden === P.id), neuTag = en && Math.floor(en.seit / 86400);
  if (!en || neuTag !== pleiteTag + SOLL.leer_tage) f3.push('Neueröffnung am Tag ' + neuTag + ' statt ' + (pleiteTag + SOLL.leer_tage));
  else { const apN = Math.max(SOLL.ap_min, P.ap - 1), fixN = apN * pf(TAB.lohnkosten) + pf(TAB.gewerbemiete[groesse(P.ap)]);   // Nachmieter: ein Platz weniger je Pleite, Miete wie vorher
    if (LP.art !== P.art || JSON.stringify(LP.auf) !== JSON.stringify(P.auf) || LP.ap !== apN || LP.fix_pf !== fixN) f3.push('andere Art/Öffnungszeiten, oder Plätze ' + LP.ap + ' ≠ ' + apN + ' / Fixkosten ' + LP.fix_pf + ' ≠ ' + fixN);
    if (!neuBild || Math.abs(neuBild.kasse - SOLL.ruecklage_monate * fixN) > pf(500)) f3.push('Startkasse ' + (neuBild && neuBild.kasse) + ' ≠ ' + SOLL.ruecklage_monate * fixN);
    if (!neuBild || !neuBild.voll) f3.push('Lager bei der Neueröffnung nicht voll');
    if (!neu2 || !neu2.voll) f3.push('Kiosk ' + P2.id + ': Lager bei der Neueröffnung nicht voll');
    if (!neu2 || neu2.miete !== pf(TAB.gewerbemiete[groesse(P2.ap)]) || LP.miete_pf !== pf(TAB.gewerbemiete[groesse(P.ap)])) f3.push('Nachmieter zahlt andere Miete: ' + (neu2 && neu2.miete));
    const wieder = arbeiter.filter(id => { const B = w.benannte.find(x => x.id === id); return B.arbeit === LP && LP.benannte.includes(B); }).length;
    if (wieder !== Math.min(arbeiter.length, apN) || LP.benannte.length > LP.ap) f3.push('Nachmieter stellt ' + wieder + ' der ' + arbeiter.length + ' alten Angestellten wieder ein (Plätze ' + apN + ')'); }
  merke(g, w, 'B3');
  // Langlauf ohne Spieler: Pleiten je Monat und längster Leerstand
  // Leerstand je Pleite desselben Ladens: 14, 28, 56, 112 Tage (verdoppelt, höchstens 8 ×); gemessen wird an den Ereignissen, nicht am Kern
  const L3 = welt(), nPl = {}, seit = {}, proMonat = []; let zuLang = [];
  L3.W.ereignisse.hoere(e => { const id = e.daten.laden, t = Math.floor(e.seit / 86400);
    if (e.art === 'laden_pleite') { nPl[id] = (nPl[id] || 0) + 1; seit[id] = t; proMonat[Math.floor(t / 30)] = (proMonat[Math.floor(t / 30)] || 0) + 1; }
    else { const soll = SOLL.leer_tage * Math.min(SOLL.leer_mal_max, 2 ** (nPl[id] - 1)); if (t - seit[id] !== soll) zuLang.push(id + ': ' + (t - seit[id]) + ' statt ' + soll + ' Tage leer (' + nPl[id] + '. Pleite)'); delete seit[id]; } }, ['laden_pleite', 'laden_neu']);
  for (let t = 1; t <= SOLL.langlauf_tage; t++) { L3.W.laufe(86400); merke(L3.g, L3.w, 'B3 Langlauf Tag ' + t); }
  for (const [id, t] of Object.entries(seit)) { const soll = SOLL.leer_tage * Math.min(SOLL.leer_mal_max, 2 ** (nPl[id] - 1)); if (SOLL.langlauf_tage - t > soll + 1) zuLang.push(id + ': seit Tag ' + t + ' leer'); }
  const np = Object.values(nPl).reduce((a, b) => a + b, 0), nn = L3.ev.filter(e => e.art === 'laden_neu').length, nl = WD.laeden.filter(l => !ART[l.art].gewerbe).length, jeMonat = np / (SOLL.langlauf_tage / 30) / nl, maxLeer = zuLang.length;
  if (jeMonat > SOLL.pleite_je_monat_max) f3.push('Pleiten je Monat ' + (100 * jeMonat).toFixed(1) + ' %');
  if (zuLang.length) f3.push('Leerstand falsch: ' + zuLang.slice(0, 3).join(' · '));
  log('    Langlauf ' + SOLL.langlauf_tage + ' Spieltage ohne Spieler: ' + np + ' Pleiten (' + (100 * jeMonat).toFixed(2) + ' % je Monat im Schnitt von ' + nl + ' Läden; je Monat ' + Array.from(proMonat, x => x || 0).join(' ') + '), ' + nn + ' Neueröffnungen, ' + Object.values(nPl).filter(x => x > 1).length + ' Läden mehrfach pleite');
  pruef('B3 Neueröffnung', !f3.length, 'nach ' + SOLL.leer_tage + ' Tagen (je weitere Pleite doppelt) gleiche Art, ein Platz weniger, Kasse ' + SOLL.ruecklage_monate + ' Monate Fixkosten, Lager voll, alte Angestellte; Langlauf ' + SOLL.langlauf_tage + ' Tage ≤ ' + SOLL.pleite_je_monat_max * 100 + ' % je Monat im Schnitt' + (f3.length ? ' · FEHLER ' + f3.join(' · ') : ''));
}

// ---------- B11 Tresor, Viertel vorsichtig, aufgerüstet, stiller Alarm (A12b, Lauf 15; Bauzettel bauzettel-ueberfall-ab.md, Abschnitt 2) ----------
// Soll: Läden mit Tresor (alle außer Kiosk, Imbiss, Currywurst, Späti) haben 30 % am Tresen; die Vorsicht eines Viertels (jeder überfallene Laden mit seinem letzten Überfall, Halbwert 7 Tage)
// teilt den Tresen durch (1 + Vorsicht), andere Viertel bleiben; ein überfallener Laden ist 30 Tage aufgerüstet, ein Überfall dort löst den stillen Alarm aus (Ereignis stiller_alarm ohne
// Reichweite, Haken alarm({laden, nr, x, y}) – wiederholt, bis er greift). Die Läden werden aus den Daten gewählt (Spur D ändert sie – keine festen Kennungen).
{
  const f = [], beleg = [], DAY = 86400;
  const offenLang = l => l.auf && l.auf.werktag && l.auf.werktag[0] <= 600 && l.auf.werktag[1] >= 1080 && !ART[l.art].gewerbe;
  const raube = (T, l, tag, std, min = 0) => { T.W.uhr.tempo = 1800; bis(T.W, tag, std, min); T.W.uhr.tempo = 30; stelle(T.W, l, 1); const n0 = T.ev.filter(e => e.art === 'ueberfall_laden').length, r = T.b.ueberfall(l.id); T.W.laufe(SPIELSEK + 30);
    const e = T.ev.filter(e => e.art === 'ueberfall_laden')[n0]; stelle(T.W, l, 40); return ok(r) && e && e.daten.laden === l.id ? e : null; };
  const ok = r => !!(r && r.ok);
  const sollVon = (T, l, e, vorsichtig = false) => Math.min(st(T.g, T.w.laeden.get(l.id).kasse) + e.daten.beute, tresenSoll(T.w, l, Math.floor(e.seit / DAY), Math.floor(e.seit / 60) % 1440, null, vorsichtig, vfSoll(T.ev, l, e.seit)));
  // Tresor: ein Laden mit Tresor, frische Welt, Tag 7, 15 Uhr
  { const TR = wahl(l => !SOLL.tresorlos.includes(l.art) && offenLang(l) && !ART[l.art].kette); const S = TR[0]; if (!S) f.push('Fall leer: kein Laden mit Tresor');
    else { const T = welt(), e = raube(T, S, 7, 15); if (!e) f.push('Laden mit Tresor nicht überfallen'); else { const soll = sollVon(T, S, e), roh = tresenSoll(T.w, S, 7, Math.floor(e.seit / 60) % 1440, null, false, 1, 1);
        if (Math.abs(e.daten.beute - soll) > 500) f.push('Tresor ' + S.id + ': Beute ' + e.daten.beute + ' ≠ ' + soll); if (!(roh > e.daten.beute + 500)) f.push('Fall leer: Tresen ohne Tresor ' + roh + ' nicht größer');
        beleg.push(S.art + ' mit Tresor ' + (e.daten.beute / 100).toFixed(0) + ' DM (ohne Tresor wären es ' + (roh / 100).toFixed(0) + ')'); merke(T.g, T.w, 'B11 Tresor'); } } }
  // Viertel: zwei Läden ohne Tresor im selben Viertel, einer in einem anderen
  const OT = wahl(l => SOLL.tresorlos.includes(l.art) && offenLang(l)), JE = new Map(); for (const l of OT) { if (!JE.has(l.v)) JE.set(l.v, []); JE.get(l.v).push(l); }
  const VV = [...JE.keys()].sort().find(v => JE.get(v).length >= 2), V2 = [...JE.keys()].sort().find(v => v !== VV);
  if (!VV || !V2) f.push('Fall leer: kein Viertel mit zwei Läden ohne Tresor');
  else { const [A, B] = JE.get(VV), C = JE.get(V2)[0], T = welt(), ea = raube(T, A, 7, 12), eb = raube(T, B, 7, 13), ec = raube(T, C, 7, 13, 30);
    if (!ea || !eb || !ec) f.push('Viertel: Überfälle ' + [!!ea, !!eb, !!ec]);
    else {
      for (const [l, e, wer] of [[A, ea, 'erster'], [B, eb, 'zweiter im Viertel'], [C, ec, 'anderes Viertel']]) { const soll = sollVon(T, l, e); if (Math.abs(e.daten.beute - soll) > 500) f.push(wer + ' ' + l.id + ': ' + e.daten.beute + ' ≠ ' + soll); }
      const vb = vfSoll(T.ev, B, eb.seit), vc = vfSoll(T.ev, C, ec.seit); if (!(vb < 0.55 && vb > 0.45) || vc !== 1) f.push('Fall: Faktor zweiter ' + vb.toFixed(3) + ', anderes Viertel ' + vc);
      const roh = tresenSoll(T.w, B, 7, Math.floor(eb.seit / 60) % 1440, null, false, 1); if (!(roh > eb.daten.beute + 300)) f.push('Fall leer: Tresen von ' + B.id + ' ohne Vorsicht ' + roh + ' nicht größer als ' + eb.daten.beute);
      const vi = v => (typeof T.b.vorsicht_viertel === 'function' ? T.b.vorsicht_viertel(v) : NaN);
      { const t = T.W.uhr.t, s1 = vSoll(T.ev, VV, t + 1), s2 = vSoll(T.ev, V2, t + 1); if (!(Math.abs(vi(VV) - s1) < 0.01) || !(Math.abs(vi(V2) - s2) < 0.01)) f.push('vorsicht_viertel ' + vi(VV) + '/' + vi(V2) + ' statt ' + s1.toFixed(3) + '/' + s2.toFixed(3)); }
      T.W.uhr.tempo = 1800; bis(T.W, 14, 13); { const t = T.W.uhr.t, s1 = vSoll(T.ev, VV, t + 1); if (!(Math.abs(vi(VV) - s1) < 0.01) || !(s1 > 0.9 && s1 < 1.1)) f.push('nach 7 Tagen vorsicht_viertel ' + vi(VV) + ' statt ' + s1.toFixed(3)); }
      beleg.push('Viertel ' + VV + ': zweiter Laden ' + (eb.daten.beute / 100).toFixed(0) + ' DM statt ' + (roh / 100).toFixed(0) + ' (× ' + vb.toFixed(2) + '), anderes Viertel × 1, nach 7 Tagen Vorsicht ' + vi(VV).toFixed(2));
      merke(T.g, T.w, 'B11 Viertel'); } }
  // aufgerüstet und stiller Alarm (Haken greift beim dritten Versuch)
  { const A = OT[0], hk = []; let nein = 2; const T = welt(true, { alarm: a => { hk.push(Object.assign({ t: 0 }, a)); if (nein > 0) { nein--; return false; } return true; } });
    const auf = () => (typeof T.b.aufgeruestet === 'function' ? T.b.aufgeruestet(A.id) : null), al = () => T.ev.filter(e => e.art === 'stiller_alarm');
    if (auf() !== false) f.push('vor dem ersten Überfall aufgerüstet: ' + auf());
    const e1 = raube(T, A, 7, 12); if (!e1) f.push('Alarm: erster Überfall fehlt'); T.W.laufe(120);
    if (al().length || hk.length) f.push('stiller Alarm beim ersten Überfall'); if (auf() !== true) f.push('nach dem Überfall nicht aufgerüstet');
    const e2 = raube(T, A, 8, 12); T.W.laufe(120); const a2 = al();
    if (!e2 || a2.length !== 1 || a2[0].daten.laden !== A.id || a2[0].reichweite !== 0 || a2[0].daten.ereignis !== e2.nr) f.push('stiller Alarm beim zweiten Überfall: ' + JSON.stringify(a2.map(e => [e.daten, e.reichweite])) + ' Überfall ' + (e2 && e2.nr));
    if (hk.length !== 3 || hk.some(a => a.laden !== A.id || a.nr !== (e2 && e2.nr) || Math.hypot(a.x - A.x, a.y - A.y) > 0.01)) f.push('Haken alarm: ' + JSON.stringify(hk));
    T.W.uhr.tempo = 1800; bis(T.W, 8 + SOLL.aufgeruestet_tage, 23); const am = auf(); bis(T.W, 8 + SOLL.aufgeruestet_tage + 1, 1); const da = auf();
    if (am !== true || da !== false) f.push('aufgerüstet am Tag ' + (8 + SOLL.aufgeruestet_tage) + ': ' + am + ', am Tag danach ' + da);
    const n0 = hk.length, e3 = raube(T, A, 8 + SOLL.aufgeruestet_tage + 1, 12); T.W.laufe(120); if (!e3 || al().length !== 1 || hk.length !== n0) f.push('nach 30 Tagen noch stiller Alarm');
    { const T2 = welt(); raube(T2, A, 7, 12); raube(T2, A, 8, 12); T2.W.laufe(120); if (T2.ev.filter(e => e.art === 'stiller_alarm').length !== 1) f.push('ohne Haken kein Ereignis stiller_alarm'); if (!nul(T2.b.pruefe())) f.push('pruefe ohne Haken'); }
    beleg.push('stiller Alarm beim zweiten Überfall von ' + A.id + ' (Haken nach ' + hk.length + ' Versuchen), aufgerüstet ' + SOLL.aufgeruestet_tage + ' Tage');
    merke(T.g, T.w, 'B11 Alarm'); }
  // Lauf 17 (zweiter Prüfer A12b, X17): der stille Alarm hängt nicht an der Beute – auch ein Überfall ohne Geld am Tresen (Tresor-Anteil 0 nur in diesem Fall) löst ihn im aufgerüsteten Laden aus
  { const TR = wahl(l => !SOLL.tresorlos.includes(l.art) && offenLang(l) && !ART[l.art].kette), S = TR[0], hk = [];
    if (!S) f.push('Fall leer: kein Laden mit Tresor (X17)');
    else { const T = welt(true, { alarm: a => { hk.push(a); return true; } }); T.b.R.tresor_anteil = 0; const e1 = raube(T, S, 7, 15), e2 = raube(T, S, 8, 15); T.W.laufe(120);
      const al = T.ev.filter(e => e.art === 'stiller_alarm');
      if (!e1 || !e2) f.push('ohne Beute: Überfälle ' + [!!e1, !!e2]);
      else if (e1.daten.beute !== 0 || e2.daten.beute !== 0) f.push('Fall leer: Beute ' + e1.daten.beute + '/' + e2.daten.beute + ' statt 0');
      else if (al.length !== 1 || hk.length !== 1 || hk[0].laden !== S.id) f.push('stiller Alarm ohne Beute: ' + al.length + ' Ereignisse, ' + hk.length + ' Haken');
      beleg.push('stiller Alarm auch ohne Beute (' + S.id + ')'); } }
  // Lauf 16 (zweiter Prüfer A12b, Befund 5 / X19): Läden ohne Viertel in den Daten (Spur D ändert die Läden) zählen zu keinem Viertel und machen sich nicht gegenseitig vorsichtig
  if (VV) { const [A, B] = JE.get(VV), D2 = JSON.parse(JSON.stringify(WD)); for (const l of D2.laeden) if (l.id === A.id || l.id === B.id) delete l.v;
    const T = welt(true, { daten: D2 }), ea = raube(T, A, 7, 12), eb = raube(T, B, 7, 13);
    if (!ea || !eb) f.push('ohne Viertel: Überfälle ' + [!!ea, !!eb]);
    else { const sa = T.b.S.get(A.id), sb = T.b.S.get(B.id), roh = tresenSoll(T.w, B, 7, Math.floor(eb.seit / 60) % 1440, null, false, 1);
      if (sa.v !== null || sb.v !== null) f.push('Laden ohne Viertel hat v = ' + sa.v + '/' + sb.v);
      if (T.b.vorsicht_viertel(undefined) !== 0 || T.b.vorsicht_viertel(null) !== 0) f.push('Schein-Viertel: vorsicht ' + T.b.vorsicht_viertel(undefined) + '/' + T.b.vorsicht_viertel(null));
      if (Math.abs(eb.daten.beute - Math.min(st(T.g, T.w.laeden.get(B.id).kasse) + eb.daten.beute, roh)) > 500) f.push('ohne Viertel: zweiter Laden ' + eb.daten.beute + ' statt ' + roh);
      beleg.push('ohne Viertel: zweiter Laden ' + (eb.daten.beute / 100).toFixed(0) + ' DM (× 1)'); } }
  pruef('B11 Tresor, Viertel, Alarm', !f.length, (f.length ? 'FEHLER ' + f.slice(0, 6).join(' · ') + ' · ' : '') + beleg.join('; '));
}

// ---------- B8 Wirtschaft unberührt, B9 Gleichlauf ----------
{
  const a = welt(true), o = welt(false); a.W.laufe(30 * 86400); o.W.laufe(30 * 86400);
  const gleich = JSON.stringify(a.w.zustand()) === JSON.stringify(o.w.zustand()) && JSON.stringify(a.g.zustand()) === JSON.stringify(o.g.zustand());
  // AUSBAU-A (Lauf 5, Paket A5b): Vergleichsstand e3aa9cf – wirtschaft.js hat dort den Haken vermieter (markierte Stelle; ohne Vermieter wirkungslos), vorher 3e4d052
  // Lauf 12 (Paket A10a): Vergleichsstand 4e9020a – dazu spieler_kauft (markierte Stelle; nur auf Aufruf des Spielers)
  let unv = true; try { cp.execSync('git diff --quiet 4e9020a -- src/k3/wirtschaft.js', { cwd: ROOT }); } catch (e) { unv = false; }
  pruef('B8 Wirtschaft unberührt', gleich && unv, '30 Spieltage ohne Handlungen: Zustand von Wirtschaft und Geld mit Betrieben = ohne: ' + gleich + '; src/k3/wirtschaft.js unverändert seit Lauf 3: ' + unv);
  const p1 = B3.probelauf(K3, G3, W3, WD, TAB, GO), p2 = B3.probelauf(K3, G3, W3, WD, TAB, GO);
  const ok = p1.summe === p2.summe && !p1.fehler && p1.handlungen > 0;
  if (ok && !MUT && !A_.includes('--kern') && !A_.includes('--geld')) fs.writeFileSync(path.join(ROOT, 'art/karte3/betriebe-probelauf.json'), JSON.stringify({ summe: p1.summe, tage: p1.tage, handlungen: p1.handlungen, stand: 'test/k3-betriebe.cjs' }) + '\n');
  pruef('B9 Gleichlauf', ok, 'Probelauf zweimal: Prüfsumme ' + p1.summe + ' = ' + p2.summe + ', ' + p1.handlungen + ' Handlungen, Geldfehler ' + p1.fehler);
}
pruef('B1 Geld stimmt', !geldFehler.length, 'geld.pruefe() und wirtschaft.pruefe() nach jeder Handlung und jedem Tag 0' + (geldFehler.length ? ' · FEHLER ' + geldFehler.slice(0, 3).join(' · ') : ''));

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-betriebe-mutationen.cjs'))) {
  const MU = require('./k3-betriebe-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-mut-'));
  // Lauf 17 (LA29): ein fehlendes Komma verschmolz zwei Einträge zu einem Loch – die Liste wird vor dem Lauf gezählt
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA29)'); process.exit(1); } }
  log('Gegenproben (Mutationen, test/k3-betriebe-mutationen.cjs):'); let rot = 0;
  for (const [name, datei, alt, neu] of MU) {
    const quelle = path.join(ROOT, datei), src = fs.readFileSync(quelle, 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) { log('  ✗ ' + name + ' – Stelle ' + n + '-mal gefunden'); continue; }
    const f = path.join(tmp, path.basename(datei)); fs.writeFileSync(f, src.replace(alt, neu));
    const arg = datei.endsWith('geld.js') ? ['--geld', f] : ['--kern', f];
    const r = cp.spawnSync(process.execPath, [__filename, ...arg, '--mutation'], { encoding: 'utf8', timeout: 600000 });
    const out = (r.stdout || '') + (r.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), erkannt = r.status !== 0 && (!m || +m[1] < +m[2]);
    if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + (m ? ' – ' + m[1] + ' von ' + m[2] : ' – ' + out.split('\n').filter(Boolean).slice(-1)[0]));
  }
  mz = ', Gegenproben ' + rot + ' von ' + MU.length;
  if (rot !== MU.length) erg.push({ name: 'Gegenproben', ok: false });
}
console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz);
process.exit(erg.every(e => e.ok) && gruen === PRUEF.length ? 0 : 1);
