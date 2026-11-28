// THE BLOCK – Prüfung Labor in der eigenen Wohnung (Paket A6b, Ausbau-Lauf 7 der Spur A, 28.11.2026, Auftrag 2026-11-28-1910-ausbau-a; Bauzettel docs/plan/bauzettel-ware-ab.md, Abschnitt 7).
// Vor dem Kern geschrieben (Regel 14, F27, F73; Ausgangswert art/karte3/labor-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-labor-mutationen.cjs.
// Sollwerte in der Tabelle SOLL (F66); Kosten und Lager liest der Test selbst aus daten/preise.json und daten/erfahrung-altes-spiel.json. Daten wie die Probe-Spieldatei der Spur
// (art/karte3/wirtschaft.json, art/karte3/immobilien-daten.json, daten/wirtschaft.json, geld-orte – F58); echte Immobilien (Kauf, Verkauf) und echte Ware (Tasche); jede Welt eine eigene Kopie (F71).
// Aufruf: node test/k3-labor.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), IM = require(path.join(ROOT, 'src/k3/immobilien.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), IMD = lies('art/karte3/immobilien-daten.json');
const PREISE = lies('daten/preise.json').preise, ALT = lies('daten/erfahrung-altes-spiel.json').tabellen;
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/labor.js'), WA = require(arg('--ware') || path.join(ROOT, 'src/k3/ware.js'));
const log = MUT ? () => {} : console.log;
const PRUEF = ['LB1 Grundlagen', 'LB2 Einrichten', 'LB3 Herstellen', 'LB4 Abholen', 'LB5 Verkauf und Festnahme', 'LB6 Unberührt', 'LB7 Langlauf'];
// ---------- Sollwerte (Bauzettel Abschnitt 7) ----------
const TAG = 86400, STD = 3600;
const SOLL = { kosten_pf: PREISE.immo.labor.kauf * 100, lager: ALT.IMMO.labor.cap, max: ALT.IMMO.labor.max, takt_s: 2 * STD, nah_m: 5, schichten: ['arm', 'einfach'], tasche: 30 };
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
  T.im = new IM.Immobilien({ wirtschaft: w, geld: g, daten: kopie(IMD), fahndung: () => T.stufe, gewahrsam: () => T.gew, unterwegs: () => T.unt });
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
const kaufe = (T, X) => { T.g.schoepfe('sp:konto', X.preis_dm * 100 + 100, 's', 'entwickler'); an(T, X); const r = T.im.kaufen(X.id); weg(T); return r; };
const geld = (T, dm, s = 'w') => T.g.schoepfe('sp:bar', dm * 100, s, 'entwickler');
// eingerichtetes Labor in einer einfachen Wohnung (Spielzeit danach: Spielstand t0)
const mit_labor = (o = {}) => { const T = welt(o), X = o.X || WOHN.einfach[0]; sek(T.W, 2); kaufe(T, X); geld(T, 50000); an(T, X); const r = T.k.einrichte(X.id, o.sorte || 'w9'); weg(T); T.X = X; T.r = r; T.t0 = T.W.uhr.t; return T; };
const vor = (T, s) => { T.W.uhr.t += s - 1; T.W.laufe(1); };

// ---------- LB1 Grundlagen ----------
{
  const f = [], T = welt(); sek(T.W, 2);
  if (T.k.labor !== null) f.push('Labor am Start'); if (!nul(T.k.pruefe())) f.push('pruefe ' + JSON.stringify(T.k.pruefe()));
  const R = LA.REGELN; if (R.kosten_pf !== SOLL.kosten_pf || R.lager_max !== SOLL.lager || R.max !== SOLL.max || R.takt_s !== SOLL.takt_s || R.nah_m !== SOLL.nah_m || JSON.stringify(R.schichten) !== JSON.stringify(SOLL.schichten)) f.push('Regeln ' + JSON.stringify(R));
  const q0 = T.W.pruefsumme(), A = mit_labor(), q1 = A.W.pruefsumme(); A.k.labor.lager++; const q2 = A.W.pruefsumme(); A.k.labor.lager--; A.k.labor.seit += 60; const q3 = A.W.pruefsumme(); A.k.labor.seit -= 60; A.k.labor.sorte = 'w8'; const q4 = A.W.pruefsumme(); A.k.labor.sorte = 'w9';
  if (new Set([q1, q2, q3, q4]).size !== 4) f.push('Prüfsumme sieht Lager, Uhr oder Sorte nicht: ' + JSON.stringify([q1, q2, q3, q4]));
  { const l = A.k.labor.lager; A.k.labor.lager = SOLL.lager + 1; const p1 = A.k.pruefe(); A.k.labor.lager = 1.5; const p2 = A.k.pruefe(); A.k.labor.lager = l; if (nul(p1) || nul(p2)) f.push('pruefe sieht 13 oder 1,5 im Lager nicht: ' + JSON.stringify([p1, p2])); }
  const B = mit_labor(), C = mit_labor(); vor(B, 5 * STD); vor(C, 5 * STD); if (B.W.pruefsumme() !== C.W.pruefsumme()) f.push('Prüfsumme nicht fest');
  pruef(PRUEF[0], !f.length, 'kein Labor am Start, Regeln wie Bauzettel und Quellen (45 000 DM, 12, eins, 2 h, 5 m), Prüfsumme sieht Lager, Uhr, Sorte' + fehlerAus(f));
}

// ---------- LB2 Einrichten ----------
{
  const f = [], beleg = [];
  { const T = mit_labor(); if (!T.r.ok) f.push('Fall leer: ' + JSON.stringify(T.r));
    else { if (T.r.pf !== SOLL.kosten_pf) f.push('Kosten ' + T.r.pf); if (!T.k.labor || T.k.labor.wohnung !== T.X.id || T.k.labor.sorte !== 'w9' || T.k.labor.lager !== 0) f.push('Labor ' + JSON.stringify(T.k.labor)); } }
  // Geld: Bargeld −45 000 DM, Schwarzgeld zuerst; die Geldmenge sinkt um genau so viel (nach auswärts)
  { const T = welt(); sek(T.W, 2); const X = WOHN.arm[0]; kaufe(T, X); geld(T, 30000, 's'); geld(T, 20000, 'w'); const B0 = Object.assign({}, T.g.stand('sp:bar')), m0 = menge(T); an(T, X); const r = T.k.einrichte(X.id, 'w2'); const B1 = T.g.stand('sp:bar');
    if (!r.ok) f.push('arm: ' + JSON.stringify(r)); else { if (B0.w - B1.w !== 2000000 || B0.s - B1.s !== 2500000) f.push('Schwarzgeld zuerst: schwarz −' + (B0.w - B1.w) + ', sauber −' + (B0.s - B1.s)); if (m0 - menge(T) !== SOLL.kosten_pf) f.push('Geldmenge −' + (m0 - menge(T))); }
    beleg.push('arm und einfach: ja; 45 000 DM, Schwarzgeld zuerst, nach auswärts'); }
  // nicht: fremde Wohnung, wohlhabend, zweites Labor, unbekannte Sorte, zu weit (4,9 / 5,1 m), gesucht, Gewahrsam, unterwegs, kein Geld (49 999,99 DM) – und dabei ändert sich nichts
  { const T = welt(); sek(T.W, 2); geld(T, 100000); const X = WOHN.einfach[1]; an(T, X); const a = T.k.einrichte(X.id, 'w2'); if (a.ok || a.grund !== 'nicht_deine') f.push('fremde Wohnung: ' + JSON.stringify(a));
    const Y = WOHN.wohlhabend[0]; if (!Y) f.push('Fall leer: keine wohlhabende Wohnung'); else { kaufe(T, Y); an(T, Y); const b = T.k.einrichte(Y.id, 'w2'); if (b.ok || b.grund !== 'schicht') f.push('wohlhabend: ' + JSON.stringify(b)); }
    kaufe(T, X); const b0 = bar(T); for (const [s, g] of [['w10', 'unbekannt'], ['toString', 'unbekannt']]) { an(T, X); const c = T.k.einrichte(X.id, s); if (c.ok || c.grund !== g) f.push('Sorte ' + s + ': ' + JSON.stringify(c)); }
    T.W.spieler = { x: X.x + 5.1, y: X.y, blick: 0 }; const d = T.k.einrichte(X.id, 'w2'); if (d.ok || d.grund !== 'zu_weit') f.push('5,1 m: ' + JSON.stringify(d));
    for (const [k, g] of [['stufe', 'gesucht'], ['gew', 'gewahrsam'], ['unt', 'unterwegs']]) { an(T, X); T[k] = k === 'stufe' ? 1 : true; const e = T.k.einrichte(X.id, 'w2'); T[k] = k === 'stufe' ? 0 : false; if (e.ok || e.grund !== g) f.push(k + ': ' + JSON.stringify(e)); }
    if (T.k.labor || bar(T) !== b0) f.push('abgewiesene Versuche ändern etwas: ' + JSON.stringify(T.k.labor) + ', bar ' + bar(T));
    T.W.spieler = { x: X.x + 4.9, y: X.y, blick: 0 }; const h = T.k.einrichte(X.id, 'w2'); if (!h.ok) f.push('4,9 m: ' + JSON.stringify(h));
    const Z = WOHN.arm[1]; kaufe(T, Z); an(T, Z); const i = T.k.einrichte(Z.id, 'w2'); if (i.ok || i.grund !== 'schon_eins') f.push('zweites Labor: ' + JSON.stringify(i)); }
  { const T = welt(); sek(T.W, 2); const X = WOHN.einfach[2]; kaufe(T, X); const B = T.g.stand('sp:bar'); T.g.vernichte('sp:bar', B.s + B.w, 'entwickler'); T.g.schoepfe('sp:bar', SOLL.kosten_pf - 1, 'w', 'entwickler'); an(T, X);
    const a = T.k.einrichte(X.id, 'w2'); if (a.ok || a.grund !== 'kein_geld' || bar(T) !== SOLL.kosten_pf - 1 || T.k.labor) f.push('1 Pf zu wenig: ' + JSON.stringify(a)); }
  pruef(PRUEF[1], !f.length, beleg.concat(['fremd, wohlhabend, zweites, falsche Sorte, 5,1 m, gesucht, Gewahrsam, unterwegs, 1 Pf zu wenig: abgewiesen, nichts geändert']).join('; ') + fehlerAus(f));
}

// ---------- LB3 Herstellen ----------
{
  const f = [], beleg = [];
  { const T = mit_labor(); const L = () => T.k.lager(); vor(T, SOLL.takt_s - 60); const a = L(); vor(T, 60); const b = L(); vor(T, SOLL.takt_s * 3); const c = L(); vor(T, 24 * STD); const d = L(); vor(T, 10 * TAG); const e = L();
    if (a !== 0 || b !== 1 || c !== 4 || d !== SOLL.lager || e !== SOLL.lager) f.push('1:59 / 2:00 / +6 h / +24 h / +10 Tage: ' + [a, b, c, d, e].join(' / ') + ' statt 0 / 1 / 4 / 12 / 12'); else beleg.push('1:59 → 0, 2:00 → 1, 8 h → 4, voll bei 12');
    if (T.k.naechstes_s() !== null) f.push('voll: nächstes Stück in ' + T.k.naechstes_s() + ' statt null'); }
  // Zeitsprung ohne Schritt dazwischen (Uhr springt, dann ein Schritt): 7 h → 3; Lager voll wartet: nach dem Abholen erst 2 h später das nächste
  { const T = mit_labor(); T.W.uhr.t += 7 * STD; sek(T.W, 1); const a = T.k.lager(), n = T.k.naechstes_s(); if (a !== 3 || !(Math.abs(n - (STD - 1)) <= 1)) f.push('Sprung 7 h: ' + a + ' Stück, nächstes in ' + n + ' s (3, 3 599)'); }
  { const T = mit_labor(); vor(T, 3 * TAG); an(T, T.X); const r = T.k.abhole(T.X.id); weg(T); vor(T, SOLL.takt_s - 60); const a = T.k.lager(); vor(T, 60); const b = T.k.lager();
    if (!r.ok || r.n !== SOLL.lager || a !== 0 || b !== 1) f.push('voll 3 Tage, abgeholt, dann 1:59 / 2:00: ' + JSON.stringify(r) + ' → ' + a + ' / ' + b + ' (0 / 1)'); else beleg.push('volles Lager wartet: nach dem Abholen erst nach 2 h das nächste'); }
  // Lauf 8 (L18 grün): das Lager ist voll und wartet lange mit Schritten (zwei Sprünge, voll schon nach dem ersten) – nach dem Abholen trotzdem erst nach 2 h das nächste
  { const T = mit_labor(); vor(T, TAG); vor(T, 2 * TAG); an(T, T.X); const r = T.k.abhole(T.X.id); weg(T); vor(T, SOLL.takt_s - 60); const a = T.k.lager(); vor(T, 60); const b = T.k.lager();
    if (!r.ok || r.n !== SOLL.lager || a !== 0 || b !== 1) f.push('voll seit 2 Tagen, abgeholt, dann 1:59 / 2:00: ' + JSON.stringify(r) + ' → ' + a + ' / ' + b + ' (0 / 1)'); else beleg.push('lange voll: keine angesammelte Zeit'); }
  pruef(PRUEF[2], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- LB4 Abholen ----------
{
  const f = [], beleg = [];
  { const T = mit_labor(); vor(T, 9 * STD); const l0 = T.k.lager(); an(T, T.X); const t0 = Object.assign({}, T.wa.tasche), b0 = bar(T), r = T.k.abhole(T.X.id);
    if (l0 !== 4 || !r.ok || r.n !== 4 || T.wa.tasche.w9 !== t0.w9 + 4 || T.k.lager() !== 0 || bar(T) !== b0) f.push('9 h, abholen: ' + JSON.stringify([l0, r, T.wa.tasche.w9, T.k.lager(), bar(T) - b0]));
    // die Uhr läuft weiter: das angefangene Stück (1 h von 2 h) ist nach einer weiteren Stunde fertig
    weg(T); vor(T, STD); if (T.k.lager() !== 1) f.push('angefangenes Stück nach dem Abholen: ' + T.k.lager() + ' statt 1'); else beleg.push('4 Stück in die Tasche, kein Geld, das angefangene Stück läuft weiter'); }
  // Tasche fast voll: nur was passt, Rest bleibt; volle Tasche: nichts; leer: „leer“
  { const T = mit_labor(); vor(T, 24 * STD); T.wa.tasche.w2 = SOLL.tasche - 5; an(T, T.X); const r = T.k.abhole(T.X.id), l = T.k.lager(), s = T.k.abhole(T.X.id);
    if (!r.ok || r.n !== 5 || l !== SOLL.lager - 5 || s.ok || s.grund !== 'tasche_voll' || T.wa.in_tasche() !== SOLL.tasche) f.push('Tasche 25 + Lager 12: ' + JSON.stringify([r, l, s, T.wa.in_tasche()]));
    T.wa.tasche.w2 = 0; T.k.abhole(T.X.id); const u = T.k.abhole(T.X.id); if (u.ok || u.grund !== 'leer') f.push('leeres Lager: ' + JSON.stringify(u)); else beleg.push('Tasche 25: 5 abgeholt, 7 bleiben; voll: nichts; leer: „leer“'); }
  // nicht: zu weit (5,1 m), Gewahrsam, unterwegs, ohne Labor, fremde Wohnung
  { const T = mit_labor(); vor(T, 6 * STD); T.W.spieler = { x: T.X.x + 5.1, y: T.X.y, blick: 0 }; const a = T.k.abhole(T.X.id); an(T, T.X); T.gew = true; const b = T.k.abhole(T.X.id); T.gew = false; T.unt = true; const c = T.k.abhole(T.X.id); T.unt = false;
    const d = T.k.abhole(WOHN.einfach[3].id);
    if (a.grund !== 'zu_weit' || b.grund !== 'gewahrsam' || c.grund !== 'unterwegs' || d.grund !== 'kein_labor' || T.k.lager() !== 3 || T.wa.in_tasche() !== 0) f.push('abgewiesen: ' + JSON.stringify([a, b, c, d, T.k.lager()]));
    const U = welt(); sek(U.W, 2); const e = U.k.abhole(WOHN.einfach[0].id); if (e.ok || e.grund !== 'kein_labor') f.push('ohne Labor: ' + JSON.stringify(e)); }
  // Ware.einlege: nie über die Grenze, nie Geld; unbekannte Sorte, halbe und negative Mengen 0 – geprüft mit LEERER Tasche (Lauf 8: mit voller Tasche fing die Grenze alles ab, L38/L39 grün)
  { const T = welt(); sek(T.W, 2); const b0 = bar(T), c = T.wa.einlege('x', 3), e = T.wa.einlege('w3', 1.5), d = T.wa.einlege('w3', -2), t0 = T.wa.in_tasche(), a = T.wa.einlege('w3', 40), b = T.wa.einlege('w3', 1);
    if (c !== 0 || e !== 0 || d !== 0 || t0 !== 0 || a !== SOLL.tasche || b !== 0 || T.wa.in_tasche() !== SOLL.tasche || bar(T) !== b0 || 'x' in T.wa.tasche) f.push('einlege falsche Sorte / 1,5 / −2 / 40 / 1: ' + JSON.stringify([c, e, d, t0, a, b, T.wa.in_tasche()])); }
  // Lauf 8 (L26 grün): die Uhr springt ohne Schritt, dann sofort abholen – das Labor rechnet bis jetzt
  { const T = mit_labor(); T.W.uhr.t += 4 * STD; an(T, T.X); const r = T.k.abhole(T.X.id); if (!r.ok || r.n !== 2) f.push('Sprung 4 h ohne Schritt, abholen: ' + JSON.stringify(r) + ' (2)'); else beleg.push('Sprung ohne Schritt: abholen rechnet bis jetzt'); }
  pruef(PRUEF[3], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- LB5 Verkauf und Festnahme ----------
{
  const f = [];
  { const T = mit_labor(); vor(T, 6 * STD); T.fest.n++; T.gew = true; sek(T.W, 2); T.gew = false; const a = T.k.lager(); if (!T.k.labor || a !== 3) f.push('Festnahme: Labor ' + JSON.stringify(T.k.labor) + ', Lager ' + a + ' (3)');
    an(T, T.X); const v = T.im.verkaufen(T.X.id); sek(T.W, 1); if (!v.ok) f.push('Fall leer: verkaufen ' + JSON.stringify(v)); else if (T.k.labor) f.push('nach dem Verkauf noch ein Labor: ' + JSON.stringify(T.k.labor));
    // wieder gekauft: kein Labor, kein Lager; ein neues Labor kostet wieder
    kaufe(T, T.X); geld(T, 50000); an(T, T.X); const r = T.k.abhole(T.X.id), n = T.k.einrichte(T.X.id, 'w2'); if (r.ok || r.grund !== 'kein_labor' || !n.ok || n.pf !== SOLL.kosten_pf || T.k.lager() !== 0) f.push('wieder gekauft: ' + JSON.stringify([r, n, T.k.lager()])); }
  // Verkauf ohne Schritt dazwischen: abholen direkt danach sieht es schon
  { const T = mit_labor(); vor(T, 6 * STD); an(T, T.X); T.im.verkaufen(T.X.id); const r = T.k.abhole(T.X.id); if (r.ok || T.wa.in_tasche() !== 0) f.push('abholen direkt nach dem Verkauf: ' + JSON.stringify(r)); }
  pruef(PRUEF[4], !f.length, 'Festnahme: Labor bleibt; Verkauf: Labor weg (auch ohne Schritt), wieder gekauft: neu einrichten' + fehlerAus(f));
}

// ---------- LB6 Unberührt ----------
{
  const f = [];
  const lauf = mit => { const T = welt({ mitKern: mit }); T.W.uhr.t = 35 * TAG - 1; T.W.laufe(1); const r = {}; for (const [id, t] of T.g.t) r[id] = [t.s, t.w]; return { geld: JSON.stringify(r), w: JSON.stringify(T.w.zustand()), n: T.g.t.size }; };
  const a = lauf(false), b = lauf(true); if (a.geld !== b.geld || a.w !== b.w) f.push('Welt mit Kern ohne Labor ≠ ohne Kern'); if (a.n < 1000) f.push('Fall leer: ' + a.n + ' Töpfe');
  pruef(PRUEF[5], !f.length, '34 Spieltage: ' + a.n + ' Töpfe und Wirtschaft gleich' + fehlerAus(f));
}

// ---------- LB7 Langlauf: 30 Tage, täglich um 12 Uhr abholen ----------
let langlauf = '';
{
  const f = [], T = mit_labor(); let summe = 0;
  // abgeholt wird je volle 24 Spielstunden nach dem Einrichten (am ersten Tag um 12 Uhr fehlten sonst die 2 Spielsekunden bis zum 12. Stück)
  for (let d = 2; d <= 31; d++) { vor(T, T.t0 + (d - 1) * TAG - T.W.uhr.t); an(T, T.X); const r = T.k.abhole(T.X.id); if (r.ok) summe += r.n; T.wa.tasche.w9 = 0; weg(T); if (!nul(T.k.pruefe())) f.push('Tag ' + d + ' pruefe ' + JSON.stringify(T.k.pruefe())); }
  if (summe !== 30 * SOLL.lager) f.push(summe + ' Stück statt ' + 30 * SOLL.lager);
  const mitte = (WA.REGELN.sorten.w9.dm[0] + WA.REGELN.sorten.w9.dm[1]) / 2;
  langlauf = '30 Tage täglich abgeholt: ' + summe + ' Stück [Ware 9] (Straßenwert in der Mitte der Spanne rund ' + Math.round(summe * mitte) + ' DM, Labor ' + SOLL.kosten_pf / 100 + ' DM)';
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
    const args = datei.endsWith('ware.js') ? [__filename, '--ware', fdat, '--mutation'] : [__filename, '--kern', fdat, '--mutation'];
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
