// THE BLOCK – Prüfung Ware nehmen, Teil A10b: Rausch, Absturz, Gewöhnung, Nüchternheit (Ausbau-Lauf 13 der Spur A, 29.11.2026; Bauzettel docs/plan/bauzettel-sucht-ab.md, Abschnitte 7–11).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/rausch-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-rausch-mutationen.cjs.
// Sollwerte in der Tabelle SOLL dieses Tests (F66). Läuft auf denselben Daten wie die Probe-Spieldatei (wirtschaft.json, daten/wirtschaft.json, geld-orte.json – F58). Stürzt unter keinem verfälschten Kern ab (LA8).
// Schnittstelle (K3.Rausch3): new Rausch({ ware, sucht, gewahrsam(), unterwegs(), auto(), regeln }): nimm(sorte) → { ok, sorte, rest } | { ok: false, grund },
//   lage(sorte) → { phase: 'rausch'|'absturz'|null, abhaengig, zustand: 'ruhig'|'verlangen'|'entzug', seit_s (null: nie) }, wirkung() → { tempo, puste, schlag, schaden_ein, heilung, ruhe },
//   nuechtern() (21 Spieltage ohne Ware), letzte, tage, abh, z, schritt, zustand, pruefe; Modul: REGELN, phase_nach(sorte, seit_s, R), zustand_nach(seit_s, R).
//   Gründe: gewahrsam, am_steuer, unterwegs, keine_ware, unbekannt. Ware (ware.js, markiert A10b): nimm_heraus(sorte) → ja/nein. Gegenproben an ware.js mit --ware <datei>.
// Aufruf: node test/k3-rausch.cjs [--ohne-gegenproben]      intern: --kern <datei>, --ware <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js'));
const WA = require(arg('--ware') || path.join(ROOT, 'src/k3/ware.js')), SU = require(path.join(ROOT, 'src/k3/sucht.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/rausch.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['R1 Tasche und Geld', 'R2 Sperren', 'R3 Rausch und Absturz nach Zeit', 'R4 Wirkung', 'R5 Gewöhnung', 'R6 Nüchternheit mit Sucht', 'R7 Ereignisse und Gleichlauf'];
const H = 3600, TAG = 86400, M = 60;
// Bauzettel Abschnitt 10 (alte Dauer in echten Sekunden × 30 = Spielsekunden; Wirkungen aus erfahrung-altes-spiel.json WARE; abhängig nach Nutt u. a. 2007 ab Tabak 2,21)
const SOLL = {
  sorten: {
    w1: { rausch_s: 30 * M, r: { tempo: 1.22, puste: 2.2, schlag: 1.25 }, absturz_s: 20 * M, a: { tempo: 0.85, puste: 0.6, schaden_ein: 1.1 }, abh: true },
    w2: { rausch_s: 45 * M, r: { heilung: 0.35, schaden_ein: 0.88, tempo: 0.92 }, absturz_s: 15 * M, a: { puste: 0.8 }, abh: false },
    w3: { rausch_s: 55 * M, r: { heilung: 0.3, schaden_ein: 0.84, tempo: 0.86 }, absturz_s: 20 * M, a: { puste: 0.75, tempo: 0.9 }, abh: false },
    w4: { rausch_s: 60 * M, r: { puste: 3, tempo: 1.1, schlag: 1.1 }, absturz_s: 30 * M, a: { schaden_ein: 1.15, tempo: 0.9 }, abh: false },
    w5: { rausch_s: 45 * M, r: { tempo: 1.32, puste: 3 }, absturz_s: 25 * M, a: { tempo: 0.75, puste: 0.5 }, abh: false },
    w6: { rausch_s: 75 * M, r: { heilung: 0.15 }, absturz_s: 0, a: null, abh: false },
    w7: { rausch_s: 40 * M, r: { schaden_ein: 0.5, heilung: 0.5, tempo: 0.72 }, absturz_s: 45 * M, a: { schaden_ein: 1.3, tempo: 0.8, puste: 0.6 }, abh: true },
    w8: { rausch_s: 1350, r: { tempo: 1.28, puste: 2 }, absturz_s: 750, a: { tempo: 0.85, puste: 0.6 }, abh: false },
    w9: { rausch_s: 1050, r: { schlag: 2.2, tempo: 1.15, heilung: -0.4 }, absturz_s: 15 * M, a: { tempo: 0.8, schaden_ein: 1.2 }, abh: false }
  },
  gew_tage: 3, gew_fenster: 7, verlangen_s: 12 * H, entzug_s: 24 * H, entzug_bis_tage: 7, frei_s: 21 * TAG,
  ruhe_verlangen: 0.9, ruhe_entzug: 0.6, nuechtern_s: 21 * TAG, ereignis_m: 5, ereignis_s: 60
};
const FELDER = ['tempo', 'puste', 'schlag', 'schaden_ein', 'heilung'];
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Ware nehmen A10b (test/k3-rausch.cjs) ===');
let RA; try { RA = require(KERN); if (!RA.Rausch || !RA.phase_nach || !RA.zustand_nach) throw new Error('kein Rausch im Modul'); if (typeof WA.Ware.prototype.nimm_heraus !== 'function') throw new Error('ware.js ohne nimm_heraus'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/rausch-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Soll aus der Tabelle (unabhängig vom Kern) ----------
const SORTEN = Object.keys(SOLL.sorten);
const phaseSoll = (k, s) => s === null || s < 0 ? null : s < SOLL.sorten[k].rausch_s ? 'rausch' : s < SOLL.sorten[k].rausch_s + SOLL.sorten[k].absturz_s ? 'absturz' : null;
const zustandSoll = s => s >= SOLL.frei_s ? 'frei' : s >= SOLL.entzug_bis_tage * TAG ? 'verlangen' : s >= SOLL.entzug_s ? 'entzug' : s >= SOLL.verlangen_s ? 'verlangen' : 'ruhig';
// Wirkung aus einer Liste [{ sorte, phase: rausch|absturz|entzug|verlangen }]
function wSoll(L) {
  const w = { tempo: 1, puste: 1, schlag: 1, schaden_ein: 1, heilung: 0, ruhe: 1 };
  for (const { sorte, phase } of L) { const S = SOLL.sorten[sorte], e = phase === 'rausch' ? S.r : (phase === 'absturz' || phase === 'entzug') ? S.a : null;
    if (e) for (const f of FELDER) if (e[f] !== undefined) { if (f === 'heilung') w.heilung += e[f]; else w[f] *= e[f]; }
    if (phase === 'entzug') w.ruhe = Math.min(w.ruhe, SOLL.ruhe_entzug); if (phase === 'verlangen') w.ruhe = Math.min(w.ruhe, SOLL.ruhe_verlangen); }
  return w;
}
const gleichW = (a, b) => a && FELDER.concat('ruhe').every(f => typeof a[f] === 'number' && Math.abs(a[f] - b[f]) < 1e-9);
const kopie = o => JSON.parse(JSON.stringify(o));
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: 1, uhr: { start: o.start ?? 10 * H, tempo: o.tempo ?? 30 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const wa = new WA.Ware({ wirtschaft: w, geld: g, daten: wd, saat: 1 }); W.melde_an('ware', 'folgen', wa); wa.verbinde(W);
  let su = null; if (o.sucht !== false) { su = new SU.Sucht({ wirtschaft: w, geld: g, laeden: wd }); W.melde_an('sucht', 'folgen', su); su.verbinde(W); }
  const zs = { gewahrsam: false, unterwegs: false, auto: false }; let k = null;
  if (o.mitKern !== false) { k = new RA.Rausch({ ware: wa, sucht: su, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, auto: () => zs.auto, regeln: o.regeln }); W.melde_an('rausch', 'folgen', k); k.verbinde(W); }
  W.spieler = { x: 100, y: 200, blick: 0 }; const ev = []; W.ereignisse.hoere(e => ev.push(e));
  if (o.fuelle !== false) for (const s of SORTEN) wa.einlege(s, 3);
  return { W, g, w, wa, su, k, zs, ev };
}
const ok = r => !!(r && r.ok);
const erwarte = (f, name, r, soll) => { if (soll === true ? !ok(r) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
const step = (T, n = 1) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const LG = (T, s) => { try { return T.k.lage(s) || {}; } catch (e) { return { fehler: e.message }; } };
const WK = T => { try { return T.k.wirkung(); } catch (e) { return null; } };
const toepfe = g => { const m = new Map(); for (const [id, t] of g.t) m.set(id, t.s + t.w); return m; };

// ---------- R1 Tasche und Geld ----------
{
  const f = [];
  { const T = welt(); step(T); const g0 = toepfe(T.g);
    for (const s of SORTEN) { const v = kopie(T.wa.tasche), r = T.k.nimm(s); erwarte(f, 'nimm ' + s, r, true);
      for (const x of SORTEN) if (T.wa.tasche[x] !== v[x] - (x === s ? 1 : 0)) f.push(s + ': Tasche ' + x + ' ' + v[x] + '→' + T.wa.tasche[x]);
      if (ok(r) && (r.sorte !== s || r.rest !== v[s] - 1)) f.push(s + ': Antwort ' + JSON.stringify(r)); step(T); }
    const g1 = toepfe(T.g); let abw = 0; for (const [id, v] of g0) if (g1.get(id) !== v) abw++; if (abw) f.push(abw + ' Töpfe anders nach dem Nehmen');
    const p = T.g.pruefe(); if (Object.values(p).some(v => v)) f.push('geld.pruefe ' + JSON.stringify(p)); const q = T.wa.pruefe(); if (Object.values(q).some(v => v)) f.push('ware.pruefe ' + JSON.stringify(q)); }
  // ohne Stück: nichts; unbekannte Sorte; nicht einmal ein Rausch
  { const T = welt({ fuelle: false }); step(T); const r = T.k.nimm('w1'); erwarte(f, 'ohne Stück', r, 'keine_ware'); if (LG(T, 'w1').phase !== null) f.push('ohne Stück ein Rausch: ' + JSON.stringify(LG(T, 'w1')));
    erwarte(f, 'unbekannte Sorte', T.k.nimm('w10'), 'unbekannt'); erwarte(f, 'Sorte toString', T.k.nimm('toString'), 'unbekannt');
    T.wa.einlege('w2', 1); erwarte(f, 'andere Sorte als die da ist', T.k.nimm('w1'), 'keine_ware'); if (T.wa.tasche.w2 !== 1) f.push('w2 abgezogen beim Nehmen von w1'); erwarte(f, 'letztes Stück', T.k.nimm('w2'), true); if (T.wa.tasche.w2 !== 0) f.push('letztes Stück: ' + T.wa.tasche.w2); erwarte(f, 'danach leer', T.k.nimm('w2'), 'keine_ware'); }
  // ware.nimm_heraus allein: nur ein Stück, nie unter 0, unbekannte Sorte nein
  { const T = welt({ mitKern: false, fuelle: false }); T.wa.einlege('w3', 2); const a = T.wa.nimm_heraus('w3'), b = T.wa.nimm_heraus('w3'), c = T.wa.nimm_heraus('w3'), d = T.wa.nimm_heraus('w99');
    if (a !== true || b !== true || c !== false || d !== false || T.wa.tasche.w3 !== 0 || 'w99' in T.wa.tasche) f.push('nimm_heraus: ' + JSON.stringify([a, b, c, d, T.wa.tasche.w3])); }
  pruef('R1 Tasche und Geld', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'je Sorte genau ein Stück dieser Sorte weniger; ohne Stück und unbekannt nichts; kein Topf ändert sich; geld.pruefe und ware.pruefe 0');
}

// ---------- R2 Sperren ----------
{
  const f = [];
  const T = welt(); step(T);
  for (const [k, g] of [['gewahrsam', 'gewahrsam'], ['auto', 'am_steuer'], ['unterwegs', 'unterwegs']]) { T.zs[k] = true; const v = T.wa.tasche.w1, e0 = T.ev.length; erwarte(f, 'nimm ' + k, T.k.nimm('w1'), g); step(T); step(T);
    if (T.wa.tasche.w1 !== v || LG(T, 'w1').phase !== null || T.ev.slice(e0).some(e => e.art === 'ware_nehmen')) f.push(k + ': Stück oder Rausch trotz Sperre'); T.zs[k] = false; }
  // Sperre vor der Prüfung auf Ware: auch ohne Stück der Grund der Sperre
  { const U = welt({ fuelle: false }); step(U); U.zs.gewahrsam = true; erwarte(f, 'Gewahrsam ohne Stück', U.k.nimm('w1'), 'gewahrsam'); }
  erwarte(f, 'nach den Sperren zu Fuß', T.k.nimm('w1'), true);
  pruef('R2 Sperren', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Gewahrsam, am Steuer, als Fahrgast gesperrt (Tasche bleibt, kein Rausch, kein Ereignis); danach zu Fuß ja');
}

// ---------- R3 Rausch und Absturz nach Zeit ----------
{
  const f = [];
  for (const s of SORTEN) { const S = SOLL.sorten[s];
    for (const g of [0, S.rausch_s, S.rausch_s + S.absturz_s]) for (const d of [g - 1, g, g + 1]) { if (d < 0) continue; const a = RA.phase_nach(s, d), b = phaseSoll(s, d); if (a !== b) f.push('phase_nach(' + s + ', ' + d + ') = ' + a + ' statt ' + b); }
    // in der Welt: genommen um t0, dann die Uhr auf die Grenzen
    const T = welt(); step(T); const t0 = T.W.uhr.t; T.k.nimm(s); if (T.k.letzte[s] !== t0) f.push(s + ': letzte ' + T.k.letzte[s] + ' statt ' + t0);
    for (const d of [0, S.rausch_s - 1, S.rausch_s, S.rausch_s + S.absturz_s - 1, S.rausch_s + S.absturz_s, 6 * H]) { T.W.uhr.t = t0 + d; const L = LG(T, s); if (L.phase !== phaseSoll(s, d) || L.seit_s !== d) f.push(s + ' nach ' + d + ' s: ' + JSON.stringify(L) + ' statt ' + phaseSoll(s, d)); }
    // über Schritte: genau so wie über die Uhr
    const U = welt(); step(U); const u0 = U.W.uhr.t; U.k.nimm(s); U.W.laufe(S.rausch_s + 60); const L = LG(U, s), d = U.W.uhr.t - u0; if (L.phase !== phaseSoll(s, d)) f.push(s + ' über Schritte ' + d + ' s: ' + L.phase); }
  if (phaseSoll('w6', SOLL.sorten.w6.rausch_s) !== null || RA.phase_nach('w6', SOLL.sorten.w6.rausch_s) !== null) f.push('[Ware 6] mit Absturz');
  // nie genommen
  { const T = welt(); step(T); for (const s of SORTEN) { const L = LG(T, s); if (L.phase !== null || L.seit_s !== null || L.abhaengig) f.push('nie genommen ' + s + ': ' + JSON.stringify(L)); } }
  // Nachlegen derselben Sorte: Rausch neu ab jetzt, der Absturz der ersten entfällt
  { const T = welt(); step(T); const t0 = T.W.uhr.t, S = SOLL.sorten.w1; T.k.nimm('w1'); T.W.uhr.t = t0 + S.rausch_s + 60; if (LG(T, 'w1').phase !== 'absturz') f.push('Fall: kein Absturz');
    T.k.nimm('w1'); const t1 = T.W.uhr.t; if (LG(T, 'w1').phase !== 'rausch') f.push('Nachlegen im Absturz: ' + LG(T, 'w1').phase);
    T.W.uhr.t = t1 + S.rausch_s - 1; if (LG(T, 'w1').phase !== 'rausch') f.push('Nachlegen: Rausch endet früher'); T.W.uhr.t = t1 + S.rausch_s; if (LG(T, 'w1').phase !== 'absturz') f.push('Nachlegen: kein Absturz danach');
    // mitten im Rausch nachgelegt: der Rausch dauert ab dem zweiten Stück
    const U = welt(); step(U); const u0 = U.W.uhr.t; U.k.nimm('w1'); U.W.uhr.t = u0 + 600; U.k.nimm('w1'); U.W.uhr.t = u0 + 600 + S.rausch_s - 1; if (LG(U, 'w1').phase !== 'rausch') f.push('Nachlegen im Rausch: Rausch ab dem ersten gezählt'); }
  // zwei Sorten zugleich: jede für sich
  { const T = welt(); step(T); const t0 = T.W.uhr.t; T.k.nimm('w1'); T.W.uhr.t = t0 + 600; T.k.nimm('w2'); T.W.uhr.t = t0 + SOLL.sorten.w1.rausch_s; const a = LG(T, 'w1').phase, b = LG(T, 'w2').phase; if (a !== 'absturz' || b !== 'rausch') f.push('zwei Sorten: ' + a + ', ' + b); }
  // Uhr zurückgestellt: kein Rausch aus der Zukunft
  { const T = welt({ start: 20 * H }); step(T); T.k.nimm('w4'); T.W.uhr.t -= 5 * H; step(T); const L = LG(T, 'w4'); if (L.phase !== null || !(L.seit_s >= 0)) f.push('Uhr zurück: ' + JSON.stringify(L)); erwarte(f, 'nehmen nach Uhr zurück', T.k.nimm('w4'), true); if (LG(T, 'w4').phase !== 'rausch') f.push('nach Uhr zurück: kein neuer Rausch'); }
  pruef('R3 Rausch und Absturz nach Zeit', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'je Sorte Rausch-Ende und Absturz-Ende davor, darauf, danach (reine Funktion und Welt, Uhr und Schritte); [Ware 6] ohne Absturz; Nachlegen neu; zwei Sorten; Uhr zurück');
}

// ---------- R4 Wirkung ----------
{
  const f = [];
  { const T = welt({ sucht: false }); step(T); const w = WK(T); if (!gleichW(w, wSoll([]))) f.push('nichts genommen: ' + JSON.stringify(w)); }
  for (const s of SORTEN) { const S = SOLL.sorten[s], T = welt({ sucht: false }); step(T); const t0 = T.W.uhr.t; T.k.nimm(s);
    T.W.uhr.t = t0 + 1; let w = WK(T); if (!gleichW(w, wSoll([{ sorte: s, phase: 'rausch' }]))) f.push(s + ' Rausch: ' + JSON.stringify(w));
    if (S.absturz_s) { T.W.uhr.t = t0 + S.rausch_s + 1; w = WK(T); if (!gleichW(w, wSoll([{ sorte: s, phase: 'absturz' }]))) f.push(s + ' Absturz: ' + JSON.stringify(w)); }
    T.W.uhr.t = t0 + S.rausch_s + S.absturz_s + 1; w = WK(T); if (!gleichW(w, wSoll([]))) f.push(s + ' danach: ' + JSON.stringify(w)); }
  // zwei und drei Sorten: multipliziert, heilung addiert
  { const T = welt({ sucht: false }); step(T); const t0 = T.W.uhr.t; T.k.nimm('w2'); T.k.nimm('w9'); T.k.nimm('w5'); T.W.uhr.t = t0 + 60; const w = WK(T), s = wSoll([{ sorte: 'w2', phase: 'rausch' }, { sorte: 'w9', phase: 'rausch' }, { sorte: 'w5', phase: 'rausch' }]);
    if (!gleichW(w, s)) f.push('drei Sorten: ' + JSON.stringify(w) + ' statt ' + JSON.stringify(s));
    T.W.uhr.t = t0 + SOLL.sorten.w9.rausch_s + 10; const w2 = WK(T), s2 = wSoll([{ sorte: 'w2', phase: 'rausch' }, { sorte: 'w9', phase: 'absturz' }, { sorte: 'w5', phase: 'rausch' }]); if (!gleichW(w2, s2)) f.push('Rausch und Absturz: ' + JSON.stringify(w2)); }
  pruef('R4 Wirkung', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'je Sorte Rausch und Absturz aus der Tabelle, danach alles 1; drei Sorten multipliziert, heilung addiert');
}

// ---------- R5 Gewöhnung ----------
{
  const f = []; let langlauf = '';
  for (const g of [0, SOLL.verlangen_s, SOLL.entzug_s, SOLL.entzug_bis_tage * TAG, SOLL.frei_s]) for (const s of [g - 1, g, g + 1]) { if (s < 0) continue; const a = RA.zustand_nach(s), b = zustandSoll(s); if (a !== b) f.push('zustand_nach(' + s + ') = ' + a + ' statt ' + b); }
  // je Spieltag ein Stück, 10 Uhr: an Tag 0, 1 nein, an Tag 2 ja (3 Tage in 7)
  // eigene Welt ohne die Füllung (Tasche 30): 20 Stück der Sorte, dann je Spieltag (10 Uhr) eins
  const tage = (s, liste, o = {}) => { const T = welt({ start: 10 * H, fuelle: false, regeln: o.regeln }); step(T); T.wa.einlege(s, 20); for (const d of liste) { T.W.uhr.t = d * TAG + 10 * H; T.k.nimm(s); } return T; };
  { const T = tage('w7', [0, 1]); if (LG(T, 'w7').abhaengig) f.push('2 Tage: abhängig'); T.W.uhr.t = 2 * TAG + 10 * H; T.k.nimm('w7'); if (!LG(T, 'w7').abhaengig) f.push('3. Tag: nicht abhängig'); }
  { const T = tage('w7', [0, 0, 0, 0]); if (LG(T, 'w7').abhaengig) f.push('4 Stück an einem Tag: abhängig'); }
  { const T = tage('w1', [1, 4, 7]); if (!LG(T, 'w1').abhaengig) f.push('Tage 1, 4, 7: nicht abhängig'); }
  { const T = tage('w1', [1, 4, 8]); if (LG(T, 'w1').abhaengig) f.push('Tage 1, 4, 8: abhängig (nicht in 7)'); }
  // Tagesgrenze: 23:59 und 00:01 sind zwei Spieltage
  { const T = welt({ start: 23 * H + 59 * M }); step(T); T.wa.einlege('w7', 1); T.k.nimm('w7'); T.W.uhr.t = TAG + 60; T.k.nimm('w7'); T.W.uhr.t = TAG + 2 * H; T.k.nimm('w7'); if (LG(T, 'w7').abhaengig) f.push('3 Stück an 2 Tagen über Mitternacht: abhängig');
    T.W.uhr.t = 2 * TAG + 60; T.k.nimm('w7'); if (!LG(T, 'w7').abhaengig) f.push('Tag 0, 1, 2 (über Mitternacht): nicht abhängig'); }
  for (const s of SORTEN.filter(x => !SOLL.sorten[x].abh)) { const T = tage(s, [0, 1, 2, 3, 4]); if (LG(T, s).abhaengig) f.push(s + ' (nicht abhängig machend) nach 5 Tagen abhängig'); }
  // abhängig: Zustände nach der letzten Dosis; Grenzen davor/darauf; frei nach 21 Tagen; danach braucht es wieder 3 Tage
  { const T = tage('w7', [0, 1, 2]); const t0 = T.k.letzte.w7;
    for (const g of [SOLL.verlangen_s, SOLL.entzug_s, SOLL.entzug_bis_tage * TAG, SOLL.frei_s]) for (const d of [g - 1, g]) { T.W.uhr.t = t0 + d; const L = LG(T, 'w7'), z = zustandSoll(d); const soll = z === 'frei' ? { abhaengig: false, zustand: 'ruhig' } : { abhaengig: true, zustand: z }; if (L.abhaengig !== soll.abhaengig || L.zustand !== soll.zustand) f.push('nach ' + d + ' s: ' + JSON.stringify(L) + ' statt ' + JSON.stringify(soll)); }
    T.W.uhr.t = t0 + SOLL.frei_s + TAG; step(T); T.k.nimm('w7'); if (LG(T, 'w7').abhaengig) f.push('nach dem Freiwerden ein Stück: gleich wieder abhängig');
    T.W.uhr.t += TAG; T.k.nimm('w7'); T.W.uhr.t += TAG; T.k.nimm('w7'); if (!LG(T, 'w7').abhaengig) f.push('nach dem Freiwerden 3 Tage: nicht wieder abhängig'); }
  // Wirkung im Entzug und Verlangen
  { const T = tage('w1', [0, 1, 2]), t0 = T.k.letzte.w1; T.W.uhr.t = t0 + 30 * H; let w = WK(T); const s = SOLL.sorten.w1; const e = wSoll([{ sorte: 'w1', phase: 'entzug' }]);
    // die Sucht (A10a) liegt dann rund 3,3 Tage nach der letzten Kippe (Entwöhnung, Entzug 1: Ruhe 0,8) – die kleinere zählt, also 0,6
    if (!w || Math.abs(w.tempo - e.tempo) > 1e-9 || Math.abs(w.schaden_ein - e.schaden_ein) > 1e-9 || Math.abs(w.ruhe - SOLL.ruhe_entzug) > 1e-9) f.push('Entzug [Ware 1]: ' + JSON.stringify(w) + ' (Absturz ' + JSON.stringify(s.a) + ')');
    const U = welt({ start: 10 * H, sucht: false }); step(U); for (const d of [0, 1, 2]) { U.W.uhr.t = d * TAG + 10 * H; U.wa.einlege('w1', 1); U.k.nimm('w1'); } const u0 = U.k.letzte.w1; U.W.uhr.t = u0 + 13 * H; w = WK(U); if (!gleichW(w, wSoll([{ sorte: 'w1', phase: 'verlangen' }]))) f.push('Verlangen: ' + JSON.stringify(w));
    U.W.uhr.t = u0 + 30 * H; w = WK(U); if (!gleichW(w, e)) f.push('Entzug ohne Sucht: ' + JSON.stringify(w) + ' statt ' + JSON.stringify(e));
    U.W.uhr.t = u0 + 30 * H + 60; U.k.nimm('w1'); w = WK(U); if (!gleichW(w, wSoll([{ sorte: 'w1', phase: 'rausch' }]))) f.push('nach dem Stück im Entzug: ' + JSON.stringify(w)); }
  // Zeitsprung: über Schritte (1 Tag) wie über die Uhr; Uhr zurück löscht keinen Tag der Vergangenheit, aber die der Zukunft
  { const a = tage('w7', [0, 1, 2]), b = tage('w7', [0, 1, 2]), t0 = a.k.letzte.w7; a.W.uhr.t = t0 + 26 * H; b.W.laufe(26 * H); const La = LG(a, 'w7'), Lb = LG(b, 'w7');
    if (La.zustand !== 'entzug' || Lb.zustand !== La.zustand || Lb.abhaengig !== La.abhaengig) f.push('Zeitsprung: ' + JSON.stringify([La, Lb])); }
  { const T = tage('w7', [0, 3]); if (LG(T, 'w7').abhaengig) f.push('Fall: Tage 0 und 3 schon abhängig'); T.W.uhr.t = 1 * TAG + 12 * H; step(T); T.k.nimm('w7'); if (LG(T, 'w7').abhaengig) f.push('Uhr zurück: Tag aus der Zukunft zählt mit');
    // Gegenstück ohne Zurückstellen: Tage 0, 1, 3 machen abhängig (der Fall oben misst also wirklich den gestrichenen Tag 3)
    const U = tage('w7', [0, 1, 3]); if (!LG(U, 'w7').abhaengig) f.push('Fall: Tage 0, 1, 3 nicht abhängig'); }
  // Langlauf: [Ware 7] jeden Tag bis Tag 10, dann nichts – Tag abhängig, Stunden im Entzug, Tag frei; Gelegenheit: jede Woche [Ware 1] – nie abhängig
  { const T = welt({ start: 0, fuelle: false }); step(T); let abh = -1, frei = -1, entzug = 0; T.wa.einlege('w7', 11);
    for (let h = 0; h < 30 * 24; h++) { T.W.uhr.t = h * H + 1; const d = Math.floor(h / 24); if (d <= 10 && h % 24 === 12) T.k.nimm('w7'); const L = LG(T, 'w7'); if (abh < 0 && L.abhaengig) abh = d; if (abh >= 0 && frei < 0 && !L.abhaengig) frei = d; if (L.zustand === 'entzug') entzug++; }
    if (abh !== 2 || frei !== -1) f.push('Langlauf: abhängig an Tag ' + abh + ', frei an Tag ' + frei + ' (frei erst 21 Tage nach Tag 10)');
    T.W.uhr.t = T.k.letzte.w7 + SOLL.frei_s; step(T); const fr = LG(T, 'w7'); if (fr.abhaengig) f.push('Langlauf: 21 Tage nach der letzten Dosis noch abhängig');
    const G = welt({ start: 0, fuelle: false }); step(G); G.wa.einlege('w1', 10); let gab = 0; for (let d = 0; d < 60; d++) { G.W.uhr.t = d * TAG + 20 * H; if (d % 7 === 0) G.k.nimm('w1'); if (LG(G, 'w1').abhaengig) gab++; } if (gab) f.push('Gelegenheit: ' + gab + ' Tage abhängig');
    // Entzug ab 24 h nach der letzten Dosis (Tag 10, 12 Uhr) bis Tag 17, 12 Uhr: 6 × 24 Stunden
    if (entzug !== (SOLL.entzug_bis_tage * TAG - SOLL.entzug_s) / H) f.push('Langlauf: ' + entzug + ' Stunden Entzug statt ' + (SOLL.entzug_bis_tage * TAG - SOLL.entzug_s) / H);
    langlauf = 'Langlauf 30 Spieltage: [Ware 7] täglich bis Tag 10 – abhängig ab Tag ' + abh + ', ' + entzug + ' Spielstunden Entzug, frei ab Tag 31 (nach dem Lauf); jede Woche [Ware 1] in 60 Tagen: ' + gab + ' Tage abhängig'; }
  pruef('R5 Gewöhnung', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + '3 Spieltage in 7 (Tagesgrenze, 1/4/7 ja, 1/4/8 nein, ein Tag nein), nur [Ware 1] und [Ware 7]; 12 h, 24 h, Tag 7, Tag 21 davor/darauf; Wirkung im Entzug und Verlangen; Zeitsprung; Uhr zurück; ' + langlauf);
  R5_LANG = langlauf;
}
var R5_LANG;

// ---------- R6 Nüchternheit mit Sucht ----------
{
  const f = [];
  // nie Ware, 22 Tage keine Kippe: Nichtraucher, ganz nüchtern, Puste 1,15
  { const T = welt(); step(T); T.W.uhr.t += 22 * TAG; const w = WK(T), L = T.su.lage(); if (L.stufe !== 'nichtraucher') f.push('Fall: kein Nichtraucher'); if (!T.k.nuechtern() || !w || Math.abs(w.puste - 1.15) > 1e-9) f.push('ganz nüchtern: ' + JSON.stringify(w)); }
  // Ware nach 1 Tag, dann 20 Tage: Nichtraucher, nicht nüchtern – Puste 1,0; nach einem Tag mehr (21 Tage ohne Ware) 1,15; genau auf der Grenze
  { const T = welt(); step(T); T.W.uhr.t += TAG; T.k.nimm('w6'); const t1 = T.W.uhr.t; T.W.uhr.t = t1 + SOLL.nuechtern_s - 1; let w = WK(T); if (T.su.lage().stufe !== 'nichtraucher') f.push('Fall: kein Nichtraucher (' + T.su.lage().stufe + ')');
    if (T.k.nuechtern() || !w || Math.abs(w.puste - 1) > 1e-9) f.push('Nichtraucher mit Ware vor 21 Tagen − 1 s: ' + JSON.stringify(w) + ' nüchtern ' + T.k.nuechtern());
    T.W.uhr.t = t1 + SOLL.nuechtern_s; w = WK(T); if (!T.k.nuechtern() || !w || Math.abs(w.puste - 1.15) > 1e-9) f.push('genau 21 Tage ohne Ware: ' + JSON.stringify(w)); }
  // Raucher: Puste 0,9 × Rausch; Ruhe die kleinere (Sucht Entzug 2 = 0,6 gegen Ware ohne Entzug 1)
  { const T = welt(); step(T); T.k.nimm('w5'); const w = WK(T), s = wSoll([{ sorte: 'w5', phase: 'rausch' }]); if (!w || Math.abs(w.puste - 0.9 * s.puste) > 1e-9 || Math.abs(w.tempo - s.tempo) > 1e-9 || w.ruhe !== 1) f.push('Raucher im Rausch: ' + JSON.stringify(w));
    T.W.uhr.t += 9 * H; const w2 = WK(T); if (!w2 || Math.abs(w2.ruhe - 0.6) > 1e-9) f.push('Raucher im Entzug 2: Ruhe ' + (w2 && w2.ruhe)); }
  // die Sucht bleibt unverändert: Prüfsumme der Sucht gleich mit und ohne Nehmen
  { const a = welt(), b = welt(); step(a); step(b); for (const s of SORTEN) a.k.nimm(s); a.k.wirkung(); a.k.nuechtern(); step(a, 20); step(b, 20); if (JSON.stringify(a.su.zustand()) !== JSON.stringify(b.su.zustand())) f.push('Sucht verändert durchs Nehmen'); }
  // nüchtern zählt das jüngste Stück jeder Sorte: [Ware 1] vor 30 Tagen, [Ware 2] vor 2 Tagen – nicht nüchtern; umgekehrt dasselbe
  for (const [alt, neu] of [['w1', 'w2'], ['w2', 'w1']]) { const T = welt({ sucht: false }); step(T); T.k.nimm(alt); T.W.uhr.t += 28 * TAG; T.k.nimm(neu); T.W.uhr.t += 2 * TAG; if (T.k.nuechtern()) f.push('jüngstes Stück ' + neu + ' vor 2 Tagen, ' + alt + ' vor 30: nüchtern'); }
  // nüchtern ohne Sucht: nur die Ware zählt
  { const T = welt({ sucht: false }); step(T); if (!T.k.nuechtern()) f.push('nie genommen: nicht nüchtern'); T.k.nimm('w2'); if (T.k.nuechtern()) f.push('nach dem Stück nüchtern'); const w = WK(T); if (!gleichW(w, wSoll([{ sorte: 'w2', phase: 'rausch' }]))) f.push('ohne Sucht: ' + JSON.stringify(w)); }
  pruef('R6 Nüchternheit mit Sucht', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Nichtraucher ohne Ware 1,15, mit Ware in 21 Tagen 1,0 (Grenze genau); Raucher 0,9 × Rausch; Ruhe die kleinere; Sucht unverändert');
}

// ---------- R7 Ereignisse und Gleichlauf ----------
{
  const f = [];
  { const T = welt(); step(T); T.k.nimm('w3'); T.zs.gewahrsam = true; T.k.nimm('w3'); T.zs.gewahrsam = false; T.k.nimm('w99'); step(T); step(T); const e = T.ev.filter(x => x.art === 'ware_nehmen');
    if (e.length !== 1) f.push(e.length + ' Ereignisse statt 1'); else { const x = e[0]; if (x.x !== 100 || x.y !== 200 || x.reichweite !== SOLL.ereignis_m || x.dauer !== SOLL.ereignis_s || !x.daten || x.daten.sorte !== 'w3') f.push('Ereignis: ' + JSON.stringify(x)); }
    if (T.k.z.ereignisse !== 1) f.push('Zähler Ereignisse ' + T.k.z.ereignisse); }
  { const lauf = (fn) => { const T = welt(); step(T); if (fn) fn(T); step(T, 3); return JSON.stringify(T.k.zustand()); };
    const a = lauf(), b = lauf(); if (a !== b) f.push('gleiche Welten, andere Prüfsumme');
    if (lauf(T => T.k.nimm('w1')) === a) f.push('Prüfsumme sieht kein Stück');
    if (lauf(T => T.k.nimm('w99')) === a) f.push('Prüfsumme sieht keine Ablehnung (Zähler)');
    const c = lauf(T => { T.k.nimm('w1'); }), d = lauf(T => { T.W.uhr.t += 60; T.k.nimm('w1'); }); if (c === d) f.push('Prüfsumme sieht die Zeit des Stücks nicht');
    // gleiche Stücke zu gleichen Zeiten, nur die Schwelle der Gewöhnung anders (4 Tage): die Prüfsumme muss die Abhängigkeit sehen
    const drei = T => { for (const d_ of [0, 1, 2]) { T.W.uhr.t = d_ * TAG + 10 * H; T.k.nimm('w7'); } };
    const e = (() => { const T = welt(); step(T); drei(T); step(T, 3); return T; })(), g = (() => { const T = welt({ regeln: { gew_tage: 4 } }); step(T); drei(T); step(T, 3); return T; })();
    if (!LG(e, 'w7').abhaengig || LG(g, 'w7').abhaengig) f.push('Fall: Schwelle wirkt nicht'); else if (JSON.stringify(e.k.zustand()) === JSON.stringify(g.k.zustand())) f.push('Prüfsumme sieht die Abhängigkeit nicht');
    // jedes Feld des Zustands einzeln verändert (LA21 d): die Prüfsumme muss es sehen
    { const z0 = JSON.stringify(e.k.zustand()), feld = (name, fn) => { const alt = JSON.stringify(e.k.zustand()); fn(e.k); if (JSON.stringify(e.k.zustand()) === alt) f.push('Prüfsumme sieht ' + name + ' nicht'); };
      feld('die Abhängigkeit (Feld)', k => { k.abh.w7 = !k.abh.w7; }); feld('einen Tag der Gewöhnung', k => { k.tage.w7 = k.tage.w7.slice(1); }); feld('die letzte Zeit einer Sorte', k => { k.letzte.w3 = 5; });
      for (const zf of Object.keys(e.k.z)) feld('den Zähler ' + zf, k => { k.z[zf] += 1; }); if (z0 === JSON.stringify(e.k.zustand())) f.push('Fall leer: nichts verändert'); }
    const T = welt(); step(T); const p = T.k.pruefe(); if (Object.values(p).some(v => v)) f.push('pruefe ' + JSON.stringify(p)); }
  pruef('R7 Ereignisse und Gleichlauf', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'ein Ereignis je Stück am Spieler (5 m, 60 s, Sorte), keines bei Ablehnung; Prüfsumme gleich und sieht Stück, Zeit, Abhängigkeit');
}

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-rausch-mutationen.cjs'))) {
  const MU = require('./k3-rausch-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rausch-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-rausch-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('ware.js') ? '--ware' : '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/rausch-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R5_LANG + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
