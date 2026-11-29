// THE BLOCK – Prüfung Labor in der eigenen Wohnung (Paket A6b, Ausbau-Läufe 7–8 der Spur A, 28.11.2026, Aufträge 2026-11-28-1910-ausbau-a und 2026-11-28-2309-ausbau-a; Bauzettel docs/plan/bauzettel-ware-ab.md, Abschnitt 7).
// Fassung 2 (Lauf 8) nach dem zweiten Prüfer: ein Labor je eigener Wohnung, 1 Stück je Spielstunde, Verkauf und Rückkauf ohne Schritt, Abstand und Fahndung aus den Immobilien, Fälle für seine 7 unentdeckten Fehlervarianten.
// Vor dem Kern geschrieben (Regel 14, F27, F73; Ausgangswert art/karte3/labor-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-labor-mutationen.cjs.
// Sollwerte in der Tabelle SOLL (F66); Kosten und Lager liest der Test selbst aus daten/preise.json und daten/erfahrung-altes-spiel.json. Daten wie die Probe-Spieldatei der Spur
// (art/karte3/wirtschaft.json, art/karte3/immobilien-daten.json, daten/wirtschaft.json, geld-orte – F58); echte Immobilien (Kauf, Verkauf) und echte Ware (Tasche); jede Welt eine eigene Kopie (F71).
// Aufruf: node test/k3-labor.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), IM = require(process.argv.includes('--immobilien') ? process.argv[process.argv.indexOf('--immobilien') + 1] : path.join(ROOT, 'src/k3/immobilien.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), IMD = lies('art/karte3/immobilien-daten.json');
const PREISE = lies('daten/preise.json').preise, ALT = lies('daten/erfahrung-altes-spiel.json').tabellen;
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/labor.js'), WA = require(arg('--ware') || path.join(ROOT, 'src/k3/ware.js'));
const log = MUT ? () => {} : console.log;
const PRUEF = ['LB1 Grundlagen', 'LB2 Einrichten', 'LB3 Herstellen', 'LB4 Abholen', 'LB5 Verkauf und Festnahme', 'LB6 Unberührt', 'LB7 Langlauf'];
// ---------- Sollwerte (Bauzettel Abschnitt 7) ----------
const TAG = 86400, STD = 3600;
// takt_s: altes Spiel „eine Portion pro Spielstunde“ (Labor-Logik des alten Spiels, nur die Zahl; Stelle im Bauzettel); schichten: IMMO.labor.max 1 = höchste Schicht (arm 0, einfach 1); nah_m und gesucht_ab der Immobilien
const SOLL = { kosten_pf: PREISE.immo.labor.kauf * 100, lager: ALT.IMMO.labor.cap, takt_s: STD, schichten: ['arm', 'einfach'].slice(0, ALT.IMMO.labor.max + 1), nah_m: IM.REGELN.nah_m, gesucht_ab: IM.REGELN.gesucht_ab, tasche: 30 };
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Labor (test/k3-labor.cjs) ===');
let LA; try { LA = require(KERN); if (!LA.Labor) throw new Error('kein Labor im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/labor-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const kopie = o => JSON.parse(JSON.stringify(o));
const nach = (a, b) => (a.id < b.id ? -1 : 1);
const WOHN = { arm: IMD.wohnungen.filter(w => w.s === 'arm').sort(nach), einfach: IMD.wohnungen.filter(w => w.s === 'einfach').sort(nach), wohlhabend: IMD.wohnungen.filter(w => w.s === 'wohlhabend').sort(nach) };
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: 1, uhr: { start: o.start ?? (TAG + 12 * STD), tempo: 30 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const T = { W, g, w, gew: false, unt: false, stufe: 0, fest: { n: 0 } };
  T.im = new IM.Immobilien({ wirtschaft: w, geld: g, daten: kopie(IMD), fahndung: () => T.stufe, gewahrsam: () => T.gew, unterwegs: () => T.unt, regeln: o.imRegeln });
  W.melde_an('immobilien', 'folgen', T.im); T.im.verbinde(W);
  T.wa = new WA.Ware({ wirtschaft: w, geld: g, daten: wd, festnahmen: () => T.fest.n, gewahrsam: () => T.gew, unterwegs: () => T.unt }); W.melde_an('ware', 'folgen', T.wa); T.wa.verbinde(W);
  if (o.mitKern !== false) { T.k = new LA.Labor({ immobilien: T.im, ware: T.wa, geld: g, fahndung: () => T.stufe, gewahrsam: () => T.gew, unterwegs: () => T.unt }); W.melde_an('labor', 'folgen', T.k); T.k.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  return T;
}
const sek = (W, n) => W.laufe(n);
const an = (T, X, d = 2) => { T.W.spieler = { x: X.x + d, y: X.y, blick: 0 }; };
const weg = T => { T.W.spieler = { x: 0, y: 0, blick: 0 }; };
const bar = T => { const B = T.g.stand('sp:bar'); return B.s + B.w; };
const menge = T => { let s = 0; for (const t of T.g.toepfe()) s += t.s + t.w; return s; };
const nul = o => Object.values(o).every(v => v === 0);
const fehlerAus = f => (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : '');
// Wohnung kaufen (sauberes Geld aufs Konto) und Bargeld für das Labor
// Lauf 17: seit A12b (Kauf auch mit Schwarzgeld, Schwarzgeld zuerst) nähme der Kauf das Bargeld für das Labor – der Kaufpreis kommt daher als Schwarzgeld dazu, das übrige Bargeld bleibt
const kaufe = (T, X) => { T.g.schoepfe('sp:bar', X.preis_dm * 100, 'w', 'entwickler'); an(T, X); const r = T.im.kaufen(X.id); weg(T); return r; };
const geld = (T, dm, s = 'w') => T.g.schoepfe('sp:bar', dm * 100, s, 'entwickler');
// eingerichtetes Labor in einer einfachen Wohnung (Spielzeit danach: Spielstand t0)
const mit_labor = (o = {}) => { const T = welt(o), X = o.X || WOHN.einfach[0]; sek(T.W, 2); kaufe(T, X); geld(T, 50000); an(T, X); const r = T.k.einrichte(X.id, o.sorte || 'w9'); weg(T); T.X = X; T.r = r; T.t0 = T.W.uhr.t; T.L = () => T.k.labore.get(X.id); T.lg = () => T.k.lager(X.id); return T; };
const vor = (T, s) => { T.W.uhr.t += s - 1; T.W.laufe(1); };

// ---------- LB1 Grundlagen ----------
{
  const f = [], T = welt(); sek(T.W, 2);
  if (T.k.labore.size !== 0) f.push('Labor am Start'); if (!nul(T.k.pruefe())) f.push('pruefe ' + JSON.stringify(T.k.pruefe()));
  const R = LA.REGELN; if (R.kosten_pf !== SOLL.kosten_pf || R.lager_max !== SOLL.lager || R.takt_s !== SOLL.takt_s || JSON.stringify(R.schichten) !== JSON.stringify(SOLL.schichten) || 'max' in R || 'nah_m' in R) f.push('Regeln ' + JSON.stringify(R));
  // die Prüfsumme sieht Lager, Uhr, Sorte, Wohnung, Verkaufs-Zähler, Zähler und Zahl der Labore (zweiter Prüfer V01, V08)
  const A = mit_labor(), L = A.L(), q1 = A.W.pruefsumme(), q = [];
  const dreh = (fn, zurueck) => { fn(); q.push(A.W.pruefsumme()); zurueck(); };
  dreh(() => L.lager++, () => L.lager--); dreh(() => L.seit += 60, () => L.seit -= 60); dreh(() => L.sorte = 'w8', () => L.sorte = 'w9'); dreh(() => L.wohnung = 'W99', () => L.wohnung = A.X.id);
  dreh(() => L.verk++, () => L.verk--); dreh(() => A.k.z.abgeholt++, () => A.k.z.abgeholt--); dreh(() => A.k.labore.set('W98', Object.assign({}, L, { wohnung: 'W98' })), () => A.k.labore.delete('W98'));
  if (new Set([q1, ...q]).size !== 8) f.push('Prüfsumme sieht nicht alles: ' + JSON.stringify([q1, ...q]));
  { const l = L.lager; L.lager = SOLL.lager + 1; const p1 = A.k.pruefe(); L.lager = 1.5; const p2 = A.k.pruefe(); L.lager = l; if (!p1.lager || !p2.lager) f.push('pruefe sieht 13 oder 1,5 im Lager nicht: ' + JSON.stringify([p1, p2])); }
  // pruefe sieht ein verkauftes Labor, das noch nicht weggeräumt ist (ohne Schritt; zweiter Prüfer V02)
  { const X = A.im.wohnungen.get(A.X.id); X.eigen = false; const p3 = A.k.pruefe(); X.eigen = true; X.verkauft_n = (X.verkauft_n || 0) + 1; const p4 = A.k.pruefe(); X.verkauft_n--; if (p3.fremd !== 1 || p4.fremd !== 1 || !nul(A.k.pruefe())) f.push('pruefe sieht das verkaufte Labor nicht: ' + JSON.stringify([p3, p4])); }
  const B = mit_labor(), C = mit_labor(); vor(B, 5 * STD); vor(C, 5 * STD); if (B.W.pruefsumme() !== C.W.pruefsumme()) f.push('Prüfsumme nicht fest');
  pruef(PRUEF[0], !f.length, 'kein Labor am Start, Regeln wie Bauzettel und Quellen (45 000 DM, 12, 1 h, arm und einfach), Prüfsumme sieht Lager, Uhr, Sorte, Wohnung, Verkauf, Zähler, Zahl; pruefe sieht 13, 1,5, verkauft' + fehlerAus(f));
}

// ---------- LB2 Einrichten ----------
{
  const f = [], beleg = [];
  { const T = mit_labor(); if (!T.r.ok) f.push('Fall leer: ' + JSON.stringify(T.r));
    else { if (T.r.pf !== SOLL.kosten_pf) f.push('Kosten ' + T.r.pf); const L = T.L(); if (!L || L.wohnung !== T.X.id || L.sorte !== 'w9' || L.lager !== 0) f.push('Labor ' + JSON.stringify(L)); } }
  // Geld: Bargeld −45 000 DM, Schwarzgeld zuerst; die Geldmenge sinkt um genau so viel (nach auswärts)
  { const T = welt(); sek(T.W, 2); const X = WOHN.arm[0]; kaufe(T, X); geld(T, 30000, 's'); geld(T, 20000, 'w'); const B0 = Object.assign({}, T.g.stand('sp:bar')), m0 = menge(T); an(T, X); const r = T.k.einrichte(X.id, 'w2'); const B1 = T.g.stand('sp:bar');
    if (!r.ok) f.push('arm: ' + JSON.stringify(r)); else { if (B0.w - B1.w !== 2000000 || B0.s - B1.s !== 2500000) f.push('Schwarzgeld zuerst: schwarz −' + (B0.w - B1.w) + ', sauber −' + (B0.s - B1.s)); if (m0 - menge(T) !== SOLL.kosten_pf) f.push('Geldmenge −' + (m0 - menge(T))); }
    beleg.push('arm und einfach: ja; 45 000 DM, Schwarzgeld zuerst, nach auswärts'); }
  // nicht: fremde Wohnung, wohlhabend, unbekannte Sorte, zu weit (4,9 / 5,1 m), gesucht, Gewahrsam, unterwegs, kein Geld – und dabei ändert sich nichts
  { const T = welt(); sek(T.W, 2); geld(T, 150000); const X = WOHN.einfach[1]; an(T, X); const a = T.k.einrichte(X.id, 'w2'); if (a.ok || a.grund !== 'nicht_deine') f.push('fremde Wohnung: ' + JSON.stringify(a));
    const Y = WOHN.wohlhabend[0]; if (!Y) f.push('Fall leer: keine wohlhabende Wohnung'); else { kaufe(T, Y); an(T, Y); const b = T.k.einrichte(Y.id, 'w2'); if (b.ok || b.grund !== 'schicht') f.push('wohlhabend: ' + JSON.stringify(b)); }
    kaufe(T, X); const b0 = bar(T); for (const [s, g] of [['w10', 'unbekannt'], ['toString', 'unbekannt']]) { an(T, X); const c = T.k.einrichte(X.id, s); if (c.ok || c.grund !== g) f.push('Sorte ' + s + ': ' + JSON.stringify(c)); }
    T.W.spieler = { x: X.x + 5.1, y: X.y, blick: 0 }; const d = T.k.einrichte(X.id, 'w2'); if (d.ok || d.grund !== 'zu_weit') f.push('5,1 m: ' + JSON.stringify(d));
    for (const [k, g] of [['stufe', 'gesucht'], ['gew', 'gewahrsam'], ['unt', 'unterwegs']]) { an(T, X); T[k] = k === 'stufe' ? 1 : true; const e = T.k.einrichte(X.id, 'w2'); T[k] = k === 'stufe' ? 0 : false; if (e.ok || e.grund !== g) f.push(k + ': ' + JSON.stringify(e)); }
    if (T.k.labore.size || bar(T) !== b0) f.push('abgewiesene Versuche ändern etwas: ' + T.k.labore.size + ', bar ' + bar(T));
    T.W.spieler = { x: X.x + 4.9, y: X.y, blick: 0 }; const h = T.k.einrichte(X.id, 'w2'); if (!h.ok) f.push('4,9 m: ' + JSON.stringify(h));
    // dieselbe Wohnung: kein zweites; eine zweite eigene Wohnung: eigenes Labor (ein Labor je Wohnung), beide stellen her
    an(T, X); const i = T.k.einrichte(X.id, 'w3'); if (i.ok || i.grund !== 'schon_eins') f.push('zweites in derselben Wohnung: ' + JSON.stringify(i));
    const Z = WOHN.arm[1]; kaufe(T, Z); an(T, Z); const j = T.k.einrichte(Z.id, 'w2'); weg(T); vor(T, 2 * STD);
    if (!j.ok || T.k.labore.size !== 2 || T.k.lager(X.id) !== 2 || T.k.lager(Z.id) !== 2) f.push('zweite Wohnung: ' + JSON.stringify([j, T.k.labore.size, T.k.lager(X.id), T.k.lager(Z.id)])); else beleg.push('je eigene Wohnung ein Labor, beide stellen her'); }
  { const T = welt(); sek(T.W, 2); const X = WOHN.einfach[2]; kaufe(T, X); const B = T.g.stand('sp:bar'); T.g.vernichte('sp:bar', B.s + B.w, 'entwickler'); T.g.schoepfe('sp:bar', SOLL.kosten_pf - 1, 'w', 'entwickler'); an(T, X);
    const a = T.k.einrichte(X.id, 'w2'); if (a.ok || a.grund !== 'kein_geld' || bar(T) !== SOLL.kosten_pf - 1 || T.k.labore.size) f.push('1 Pf zu wenig: ' + JSON.stringify(a)); }
  // Abstand und Fahndungsgrenze kommen aus den Immobilien (eine Wahrheit; zweiter Prüfer Befund 9): dort 6 m und ab Stufe 2 – dann 5,9 m und Stufe 1 ja, 6,1 m nein
  { const T = welt({ imRegeln: { nah_m: 6, gesucht_ab: 2 } }); sek(T.W, 2); const X = WOHN.einfach[3]; kaufe(T, X); geld(T, 50000); T.W.spieler = { x: X.x + 6.1, y: X.y, blick: 0 }; const a = T.k.einrichte(X.id, 'w2');
    T.W.spieler = { x: X.x + 5.9, y: X.y, blick: 0 }; T.stufe = 1; const b = T.k.einrichte(X.id, 'w2'); T.stufe = 0;
    if (a.ok || a.grund !== 'zu_weit' || !b.ok) f.push('Immobilien 6 m / ab Stufe 2: ' + JSON.stringify([a, b])); else beleg.push('Abstand und Fahndung wie die Immobilien'); }
  pruef(PRUEF[1], !f.length, beleg.concat(['fremd, wohlhabend, zweites in derselben Wohnung, falsche Sorte, 5,1 m, gesucht, Gewahrsam, unterwegs, 1 Pf zu wenig: abgewiesen, nichts geändert']).join('; ') + fehlerAus(f));
}

// ---------- LB3 Herstellen ----------
{
  const f = [], beleg = [];
  // auf die Sekunde: 59:59 → 0, 1:00:00 → 1 (zweiter Prüfer V05), dann +3 h → 4, +24 h → 12, +10 Tage → 12
  { const T = mit_labor(); vor(T, SOLL.takt_s - 1); const a = T.lg(); vor(T, 1); const b = T.lg(); vor(T, SOLL.takt_s * 3); const c = T.lg(); vor(T, 24 * STD); const d = T.lg(); vor(T, 10 * TAG); const e = T.lg();
    if (a !== 0 || b !== 1 || c !== 4 || d !== SOLL.lager || e !== SOLL.lager) f.push('59:59 / 1:00:00 / +3 h / +24 h / +10 Tage: ' + [a, b, c, d, e].join(' / ') + ' statt 0 / 1 / 4 / 12 / 12'); else beleg.push('59:59 → 0, 1:00:00 → 1, 4 h → 4, voll bei 12');
    if (T.k.naechstes_s(T.X.id) !== null) f.push('voll: nächstes Stück in ' + T.k.naechstes_s(T.X.id) + ' statt null'); }
  // Zeitsprung ohne Schritt dazwischen (Uhr springt, dann ein Schritt): 3,5 h → 3, das nächste in 30 min (minus der Sekunde des Schritts)
  { const T = mit_labor(); T.W.uhr.t += 3.5 * STD; sek(T.W, 1); const a = T.lg(), n = T.k.naechstes_s(T.X.id); if (a !== 3 || !(Math.abs(n - (1800 - 1)) <= 1)) f.push('Sprung 3,5 h: ' + a + ' Stück, nächstes in ' + n + ' s (3, 1 799)'); }
  // volles Lager wartet: nach dem Abholen erst nach einer Spielstunde das nächste – voll am Ende eines Sprungs, lange voll (zwei Sprünge), voll im selben Aufruf ohne Schritt (zweiter Prüfer V06)
  for (const [was, hin] of [['voll 3 Tage', T => vor(T, 3 * TAG)], ['lange voll (zwei Sprünge)', T => { vor(T, TAG); vor(T, 2 * TAG); }], ['voll ohne Schritt', T => { T.W.uhr.t += 30 * STD + 1800; }]]) {
    const T = mit_labor(); hin(T); an(T, T.X); const r = T.k.abhole(T.X.id); weg(T); vor(T, SOLL.takt_s - 60); const a = T.lg(); vor(T, 60); const b = T.lg();
    if (!r.ok || r.n !== SOLL.lager || a !== 0 || b !== 1) f.push(was + ', abgeholt, dann 59:00 / 1:00:00: ' + JSON.stringify(r) + ' → ' + a + ' / ' + b + ' (0 / 1)'); }
  if (!f.length) beleg.push('volles Lager wartet (auch lange und ohne Schritt): nach dem Abholen erst nach 1 h das nächste');
  pruef(PRUEF[2], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- LB4 Abholen ----------
{
  const f = [], beleg = [];
  { const T = mit_labor(); vor(T, 4.5 * STD); const l0 = T.lg(); an(T, T.X); const t0 = Object.assign({}, T.wa.tasche), b0 = bar(T), r = T.k.abhole(T.X.id);
    if (l0 !== 4 || !r.ok || r.n !== 4 || T.wa.tasche.w9 !== t0.w9 + 4 || T.lg() !== 0 || bar(T) !== b0) f.push('4,5 h, abholen: ' + JSON.stringify([l0, r, T.wa.tasche.w9, T.lg(), bar(T) - b0]));
    // die Uhr läuft weiter: das angefangene Stück (30 min von 1 h) ist nach weiteren 30 Minuten fertig
    weg(T); vor(T, 1800); if (T.lg() !== 1) f.push('angefangenes Stück nach dem Abholen: ' + T.lg() + ' statt 1'); else beleg.push('4 Stück in die Tasche, kein Geld, das angefangene Stück läuft weiter'); }
  // Tasche fast voll: nur was passt, Rest bleibt; volle Tasche: nichts; leer: „leer“
  { const T = mit_labor(); vor(T, 24 * STD); T.wa.tasche.w2 = SOLL.tasche - 5; an(T, T.X); const r = T.k.abhole(T.X.id), l = T.lg(), s = T.k.abhole(T.X.id);
    if (!r.ok || r.n !== 5 || l !== SOLL.lager - 5 || s.ok || s.grund !== 'tasche_voll' || T.wa.in_tasche() !== SOLL.tasche) f.push('Tasche 25 + Lager 12: ' + JSON.stringify([r, l, s, T.wa.in_tasche()]));
    T.wa.tasche.w2 = 0; T.k.abhole(T.X.id); const u = T.k.abhole(T.X.id); if (u.ok || u.grund !== 'leer') f.push('leeres Lager: ' + JSON.stringify(u)); else beleg.push('Tasche 25: 5 abgeholt, 7 bleiben; voll: nichts; leer: „leer“'); }
  // nicht: zu weit (5,1 m), Gewahrsam, unterwegs, Wohnung ohne Labor; aber gesucht ja (Bauzettel: nur das Einrichten ist gesperrt; zweiter Prüfer V03)
  { const T = mit_labor(); vor(T, 3 * STD); T.W.spieler = { x: T.X.x + 5.1, y: T.X.y, blick: 0 }; const a = T.k.abhole(T.X.id); an(T, T.X); T.gew = true; const b = T.k.abhole(T.X.id); T.gew = false; T.unt = true; const c = T.k.abhole(T.X.id); T.unt = false;
    const d = T.k.abhole(WOHN.einfach[3].id);
    if (a.grund !== 'zu_weit' || b.grund !== 'gewahrsam' || c.grund !== 'unterwegs' || d.grund !== 'kein_labor' || T.lg() !== 3 || T.wa.in_tasche() !== 0) f.push('abgewiesen: ' + JSON.stringify([a, b, c, d, T.lg()]));
    T.stufe = 3; an(T, T.X); const e = T.k.abhole(T.X.id); T.stufe = 0; if (!e.ok || e.n !== 3) f.push('gesucht abholen: ' + JSON.stringify(e)); else beleg.push('gesucht abholen geht');
    const U = welt(); sek(U.W, 2); const g = U.k.abhole(WOHN.einfach[0].id); if (g.ok || g.grund !== 'kein_labor') f.push('ohne Labor: ' + JSON.stringify(g)); }
  // Ware.einlege: nie über die Grenze, nie Geld; unbekannte Sorte (auch Namen aus dem Prototyp, zweiter Prüfer V10), halbe und negative Mengen 0 – mit LEERER Tasche geprüft (Lauf 8: mit voller fing die Grenze alles ab)
  { const T = welt(); sek(T.W, 2); const b0 = bar(T), c = T.wa.einlege('x', 3), c2 = T.wa.einlege('toString', 3), e = T.wa.einlege('w3', 1.5), d = T.wa.einlege('w3', -2), t0 = T.wa.in_tasche(), a = T.wa.einlege('w3', 40), b = T.wa.einlege('w3', 1);
    if (c !== 0 || c2 !== 0 || e !== 0 || d !== 0 || t0 !== 0 || a !== SOLL.tasche || b !== 0 || T.wa.in_tasche() !== SOLL.tasche || bar(T) !== b0 || Object.keys(T.wa.tasche).some(k => !WA.REGELN.sorten[k]) || typeof T.wa.tasche.toString !== 'function' || T.wa.z.eingelegt !== SOLL.tasche)
      f.push('einlege x / toString / 1,5 / −2 / 40 / 1: ' + JSON.stringify([c, c2, e, d, t0, a, b, T.wa.in_tasche(), T.wa.z.eingelegt])); }
  // Zähler der Ware von Anfang an (zweiter Prüfer Befund 6): zustand hat vor und nach dem ersten einlege dieselbe Länge
  { const T = welt(); sek(T.W, 2); const n0 = T.wa.zustand().length; T.wa.einlege('w3', 2); if (T.wa.zustand().length !== n0) f.push('Ware.zustand wächst beim ersten einlege: ' + n0 + ' → ' + T.wa.zustand().length); }
  // die Uhr springt ohne Schritt, dann sofort abholen – das Labor rechnet bis jetzt
  { const T = mit_labor(); T.W.uhr.t += 2 * STD; an(T, T.X); const r = T.k.abhole(T.X.id); if (!r.ok || r.n !== 2) f.push('Sprung 2 h ohne Schritt, abholen: ' + JSON.stringify(r) + ' (2)'); else beleg.push('Sprung ohne Schritt: abholen rechnet bis jetzt'); }
  pruef(PRUEF[3], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- LB5 Verkauf und Festnahme ----------
{
  const f = [], beleg = [];
  // Festnahme: das Labor bleibt und stellt im Gewahrsam weiter her (zweiter Prüfer V07)
  { const T = mit_labor(); vor(T, 3 * STD); T.fest.n++; T.gew = true; sek(T.W, 2); const a = T.lg(); vor(T, 2 * STD); const a2 = T.lg(); T.gew = false; if (!T.L() || a !== 3 || a2 !== 5) f.push('Festnahme: Labor ' + JSON.stringify(T.L()) + ', Lager ' + a + ' / ' + a2 + ' (3 / 5)');
    an(T, T.X); const v = T.im.verkaufen(T.X.id); sek(T.W, 1); if (!v.ok) f.push('Fall leer: verkaufen ' + JSON.stringify(v)); else if (T.L()) f.push('nach dem Verkauf noch ein Labor: ' + JSON.stringify(T.L()));
    // wieder gekauft: kein Labor, kein Lager; ein neues Labor kostet wieder
    kaufe(T, T.X); geld(T, 50000); an(T, T.X); const r = T.k.abhole(T.X.id), n = T.k.einrichte(T.X.id, 'w2'); if (r.ok || r.grund !== 'kein_labor' || !n.ok || n.pf !== SOLL.kosten_pf || !T.L() || T.lg() !== 0) f.push('wieder gekauft: ' + JSON.stringify([r, n, T.lg()]));
    // das neue Labor in der einmal verkauften Wohnung bleibt und stellt her (Lauf 8, L44 grün: der Verkaufs-Zähler beim Einrichten)
    weg(T); vor(T, SOLL.takt_s); if (!T.L() || T.lg() !== 1) f.push('neues Labor nach Rückkauf: ' + JSON.stringify([T.L(), T.lg()])); }
  // Verkauf ohne Schritt dazwischen: abholen direkt danach sieht es schon
  { const T = mit_labor(); vor(T, 3 * STD); an(T, T.X); T.im.verkaufen(T.X.id); const r = T.k.abhole(T.X.id); if (r.ok || T.wa.in_tasche() !== 0) f.push('abholen direkt nach dem Verkauf: ' + JSON.stringify(r)); }
  // verkauft und sofort zurückgekauft, ohne Schritt (zweiter Prüfer Befund 5): das Labor ist weg, auch nach Schritten; neues Einrichten kostet wieder, Lager 0
  { const T = mit_labor(); vor(T, 24 * STD); an(T, T.X); const v = T.im.verkaufen(T.X.id); kaufe(T, T.X); sek(T.W, 5); geld(T, 50000); an(T, T.X); const r = T.k.abhole(T.X.id), b0 = bar(T), n = T.k.einrichte(T.X.id, 'w2');
    if (!v.ok || r.ok || r.grund !== 'kein_labor' || T.k.z.verloren !== 1 || !n.ok || b0 - bar(T) !== SOLL.kosten_pf || T.lg() !== 0) f.push('verkauft und zurückgekauft: ' + JSON.stringify([v.ok, r, T.k.z.verloren, n, T.lg()])); else beleg.push('Verkauf und Rückkauf ohne Schritt: Labor weg'); }
  // verkauft, zurückgekauft und sofort neu eingerichtet, alles ohne Schritt (Lauf 8, P V04 grün): das alte Labor ist weg, das neue kostet und beginnt leer
  { const T = mit_labor(); vor(T, 5 * STD); an(T, T.X); T.im.verkaufen(T.X.id); kaufe(T, T.X); geld(T, 50000); an(T, T.X); const b0 = bar(T), n = T.k.einrichte(T.X.id, 'w2');
    if (!n.ok || b0 - bar(T) !== SOLL.kosten_pf || !T.L() || T.L().sorte !== 'w2' || T.lg() !== 0) f.push('ohne Schritt neu eingerichtet: ' + JSON.stringify([n, T.L()])); }
  // zwei Labore, eine Wohnung verkauft: nur dieses Labor ist weg (auch ohne Schritt eingerichtet)
  { const T = mit_labor(), Y = WOHN.arm[0]; kaufe(T, Y); geld(T, 50000); an(T, Y); const e = T.k.einrichte(Y.id, 'w2'); vor(T, 2 * STD); an(T, Y); T.im.verkaufen(Y.id); sek(T.W, 1);
    if (!e.ok || T.k.labore.has(Y.id) || !T.L() || T.lg() !== 2) f.push('zwei Labore, eines verkauft: ' + JSON.stringify([e, [...T.k.labore.keys()], T.lg()])); else beleg.push('zwei Labore: nur das verkaufte ist weg'); }
  pruef(PRUEF[4], !f.length, 'Festnahme: Labor bleibt und stellt weiter her; Verkauf: Labor weg (auch ohne Schritt), wieder gekauft: neu einrichten; ' + beleg.join('; ') + fehlerAus(f));
}

// ---------- LB6 Unberührt ----------
{
  const f = [];
  const lauf = mit => { const T = welt({ mitKern: mit }); T.W.uhr.t = 35 * TAG - 1; T.W.laufe(1); const r = {}; for (const [id, t] of T.g.t) r[id] = [t.s, t.w]; return { geld: JSON.stringify(r), w: JSON.stringify(T.w.zustand()), n: T.g.t.size }; };
  const a = lauf(false), b = lauf(true); if (a.geld !== b.geld || a.w !== b.w) f.push('Welt mit Kern ohne Labor ≠ ohne Kern'); if (a.n < 1000) f.push('Fall leer: ' + a.n + ' Töpfe');
  pruef(PRUEF[5], !f.length, '34 Spieltage: ' + a.n + ' Töpfe und Wirtschaft gleich' + fehlerAus(f));
}

// ---------- LB7 Langlauf: 30 Tage, je 24 Spielstunden nach dem Einrichten abholen ----------
let langlauf = '';
{
  const f = [], T = mit_labor(); let summe = 0;
  for (let d = 2; d <= 31; d++) { vor(T, T.t0 + (d - 1) * TAG - T.W.uhr.t); an(T, T.X); const r = T.k.abhole(T.X.id); if (r.ok) summe += r.n; T.wa.tasche.w9 = 0; weg(T); if (!nul(T.k.pruefe())) f.push('Tag ' + d + ' pruefe ' + JSON.stringify(T.k.pruefe())); }
  if (summe !== 30 * SOLL.lager) f.push(summe + ' Stück statt ' + 30 * SOLL.lager);
  const mitte = (WA.REGELN.sorten.w9.dm[0] + WA.REGELN.sorten.w9.dm[1]) / 2;
  langlauf = '30 Tage täglich abgeholt: ' + summe + ' Stück [Ware 9] (Straßenwert in der Mitte der Spanne rund ' + Math.round(summe * mitte) + ' DM, Labor ' + SOLL.kosten_pf / 100 + ' DM; das Lager ist nach 12 Spielstunden voll)';
  pruef(PRUEF[6], !f.length, langlauf + fehlerAus(f));
}

const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-labor-mutationen.cjs'))) {
  const MU = require('./k3-labor-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'labor-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-labor-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + path.basename(datei)); fs.writeFileSync(fdat, src.replace(alt, neu));
    // Mutationen von ware.js (einlege) laufen mit der verfälschten Ware: --ware <datei>
    // Lauf 8: Mutationen von immobilien.js (Verkaufs-Zähler) mit --immobilien <datei>
    const args = datei.endsWith('ware.js') ? [__filename, '--ware', fdat, '--mutation'] : datei.endsWith('immobilien.js') ? [__filename, '--immobilien', fdat, '--mutation'] : [__filename, '--kern', fdat, '--mutation'];
    const p = cp.spawn(process.execPath, args); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/labor-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
