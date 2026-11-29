// THE BLOCK – Prüfung Telefon-Aufträge: klingelnde Zellen, Kurier, Fahrdienst, Lohn, Ruf, Sperren (Ausbau-Lauf 11 der Spur A, 29.11.2026; Bauzettel docs/plan/bauzettel-telefon-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/telefon-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-telefon-mutationen.cjs.
// Werte, gegen die gemessen wird, stehen in der Tabelle SOLL dieses Tests (F66), nicht im Kern; der feste Zufall ist hier unabhängig nachgebaut (FNV-1a wie fund.js, Schlüssel „tf-…“ laut Bauzettel).
// Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/telefon-daten.json, polizei-daten.json, geld-orte.json, wirtschaft.json – F58). Eine Prüfung stürzt unter keinem
// verfälschten Kern ab (LA8): Ergebnisse werden vor dem Lesen geprüft, Geld wird am Bargeld gemessen.
// Schnittstelle des Kerns (K3.Telefon3): new Telefon({ geld, daten, telefone, aufstieg, fahndung(), festnahmen(), gewahrsam(), drin(), unterwegs(), auto() → {id, v} | null, saat, regeln })
//   klingelnde() → [{id, x, y, v}], abnehmen(id?) → {ok, angebot:{zelle, art, stufe, weg, lohn_pf, a:{x,y}, b:{x,y}}} | {ok:false, grund}, annehmen(), aufgeben(), auftrag (null oder {art, stufe, phase}),
//   zuletzt ({ok, grund, lohn_pf}), z (Zähler), schritt, zustand, pruefe. Gründe: gewahrsam, drinnen, unterwegs, im_auto, fahndung, laeuft, nichts_hier, kein_angebot, zu_weit, vorbei;
//   Ende: zeit, zu_spaet, festnahme, ausgestiegen, aufgegeben.
// Aufruf: node test/k3-telefon.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), AU = require(path.join(ROOT, 'src/k3/aufstieg.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const TD = lies('art/karte3/telefon-daten.json'), PD = lies('art/karte3/polizei-daten.json'), GO = lies('art/karte3/geld-orte.json'), WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/telefon.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['T1 Geld stimmt', 'T2 Zellen und Klingeln', 'T3 Kurier', 'T4 Fahrdienst', 'T5 Lohn und Ruf', 'T6 Stufe nach Ruf', 'T7 Sperren', 'T8 Ereignisse und Gleichlauf', 'T9 Kontrolle am Ziel'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = { fenster_s: 6 * 3600, nah_m: 3, kurier_m: 2, fahrgast_m: 8, steht_v: 1, abhol_s: 300, kurier_v: [3.5, 4.25, 5.0], kurier_plus: 24, fd_anteil: [0.5, 0.6, 0.7], fd_plus: 20,
  lohn_dm: { kurier: 500, fahrdienst: 300 }, lohn_stufe: 0.5, ruf: 3, stufen: [0, 12, 35], sperre_fahndung: 2, art_p: 0.5, uebergabe_m: 10, ereignis_s: 60, viertel: 7,
  kontrolle_p: 0.15, kontrolle_m: 30 };   // A12b (Entscheidung des Projektinhabers 29.11.: Risiko statt weniger Lohn) – Kontrolle am Ziel, Zahlen A
const ZEIG = process.env.ALLE ? 99 : 8;
const pf = dm => Math.round(dm * 100);
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Telefon-Aufträge (test/k3-telefon.cjs) ===');
let TF; try { TF = require(KERN); if (!TF.Telefon) throw new Error('kein Telefon im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/telefon-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- fester Zufall, unabhängig nachgebaut (Bauzettel: FNV-1a über die Teile, gemischt; Schlüssel tf-kl, tf-art, tf-weg) ----------
function wurf(...teile) {
  let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; }
  h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296;
}
const ZELLEN = TD.zellen, ZID = new Map(ZELLEN.map(z => [z.id, z])), VIERTEL = [...new Set(ZELLEN.map(z => z.v))].sort();
const fenster = t => Math.floor(t / SOLL.fenster_s);
// je Viertel die klingelnde Zelle im Fenster (Zellen des Viertels nach Kennung sortiert)
const klingelSoll = (saat, f) => { const M = new Map(); for (const v of VIERTEL) { const L = ZELLEN.filter(z => z.v === v).sort((a, b) => a.id - b.id); M.set(v, L[Math.floor(wurf(saat, 'tf-kl', v, f) * L.length)].id); } return M; };
const artSoll = (saat, zid, f) => wurf(saat, 'tf-art', zid, f) < SOLL.art_p ? 'kurier' : 'fahrdienst';
const wegSoll = (saat, zid, f) => { const z = ZID.get(zid), L = z[artSoll(saat, zid, f)]; return L[Math.floor(wurf(saat, 'tf-weg', zid, f) * L.length)]; };
const stufeSoll = ruf => ruf >= SOLL.stufen[2] ? 2 : ruf >= SOLL.stufen[1] ? 1 : 0;
const lohnSoll = (art, st, L = SOLL.lohn_dm) => pf(Math.round(L[art] * (1 + st * SOLL.lohn_stufe) / 10) * 10);
const fristSoll = (art, weg, st) => art === 'kurier' ? weg.netz_m / SOLL.kurier_v[st] + SOLL.kurier_plus : weg.fahr_s / SOLL.fd_anteil[st] + SOLL.fd_plus;
// ---------- Welt ----------
const kopie = o => JSON.parse(JSON.stringify(o));
function welt(o = {}) {
  const W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 8 * 3600, tempo: o.tempo ?? 30 } }), g = new G3.Geld({ orte: kopie(GO) });
  let w = null; if (o.wirtschaft) { w = new W3.Wirtschaft({ daten: kopie(WD), tabellen: TAB, geld: g }); W.melde_an('wirtschaft', 'stadt', w); w.verbinde(W); }
  W.melde_an('geld', 'folgen', g); g.verbinde(W);
  const au = new AU.Aufstieg({}); W.melde_an('aufstieg', 'folgen', au); au.verbinde(W);
  const zs = { gewahrsam: false, drin: false, unterwegs: false, auto: null, stufe: 0, festn: 0, gesehen: [] };
  let k = null;
  if (o.mitKern !== false) {
    k = new TF.Telefon({ geld: g, daten: o.daten || kopie(TD), telefone: o.telefone || kopie(PD.telefone), aufstieg: au, saat: o.saat ?? 1, regeln: o.regeln,
      fahndung: () => zs.stufe, festnahmen: () => zs.festn, gewahrsam: () => zs.gewahrsam, drin: () => zs.drin, unterwegs: () => zs.unterwegs, auto: () => zs.auto,
      gesehen: o.ohneGesehen ? undefined : e => zs.gesehen.push(Object.assign({ tt: W.uhr.t }, e)) });
    W.melde_an('telefon', 'folgen', k); k.verbinde(W);
  }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, au, k, zs, ev };
}
const an = (T, x, y) => { T.W.spieler = { x, y, blick: 0 }; };
const bar = g => ({ s: g.stand('sp:bar').s, w: g.stand('sp:bar').w });
const ok = r => !!(r && r.ok);
const erwarte = (f, name, r, soll) => { if (soll === true ? !ok(r) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r && { ok: r.ok, grund: r.grund }) + ' statt ' + (soll === true ? 'ok' : soll)); };
const phase = T => (T.k.auftrag ? T.k.auftrag.phase : null);
const ende = T => (T.k.zuletzt ? T.k.zuletzt : {});
const schritt = (T, n = 1) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const ids = L => (Array.isArray(L) ? L.map(z => z.id).sort((a, b) => a - b).join(',') : 'keine Liste');
// eine klingelnde Zelle im jetzigen Fenster mit Angebot der Art (nach dem nachgebauten Zufall); null, wenn keine
const zelleMit = (T, art) => { const f = fenster(T.W.uhr.t), M = klingelSoll(T.W.saat, f); for (const zid of [...M.values()].sort((a, b) => a - b)) if (artSoll(T.W.saat, zid, f) === art) return ZID.get(zid); return null; };
// Start einer Welt an einem Fenster, in dem eine Zelle Angebote der Art hat
function weltMit(art, o = {}) {
  for (let f0 = 2; f0 < 60; f0++) { const T = welt(Object.assign({ start: f0 * SOLL.fenster_s + 60 }, o)); schritt(T); const z = zelleMit(T, art); if (z) return { T, z }; }
  return { T: null, z: null };
}
const nehme = (T, z) => { an(T, z.x + SOLL.nah_m, z.y); const a = T.k.abnehmen(); const b = ok(a) ? T.k.annehmen() : a; return { a, b }; };
// Übergaben eines laufenden Auftrags: Kurier zu Fuß an A, dann an B; Fahrdienst im Auto (stehend) an A, dann an B
function erledige(T, z, o = {}) {
  const f = fenster(T.W.uhr.t), weg = wegSoll(T.W.saat, z.id, f), art = artSoll(T.W.saat, z.id, f);
  if (art === 'fahrdienst') T.zs.auto = { id: 'A1', v: 0 };
  an(T, weg.ax, weg.ay); schritt(T, 2); an(T, weg.bx, weg.by); schritt(T, 2);
  T.zs.auto = null; return { weg, art };
}

// ---------- T2 Zellen und Klingeln ----------
{
  const f = [], beleg = [];
  // Zellen = Telefone von Polizei I (Kennung und Lage, eine Wahrheit)
  { const a = new Map(PD.telefone.map(t => [t[0], t])); if (ZELLEN.length !== PD.telefone.length || ZELLEN.some(z => !a.has(z.id) || Math.hypot(a.get(z.id)[1] - z.x, a.get(z.id)[2] - z.y) > 0.01)) f.push('Zellen ≠ Telefone von Polizei I');
    if (VIERTEL.length !== SOLL.viertel) f.push('Viertel ' + VIERTEL.length + ' statt ' + SOLL.viertel); }
  // je Fenster genau die nachgerechneten Zellen, zwei Spieltage lang (8 Fenster)
  { const T = welt({ start: 0, tempo: 1800 }); let n = 0, rot = 0;
    for (let i = 0; i < 8 * 6 * 60; i++) { schritt(T); if (i % 60 !== 30) continue; const soll = [...klingelSoll(1, fenster(T.W.uhr.t)).values()].sort((a, b) => a - b).join(','), ist = ids(T.k.klingelnde()); n++; if (ist !== soll) { rot++; if (rot < 3) f.push('Fenster ' + fenster(T.W.uhr.t) + ': ' + ist + ' statt ' + soll); } }
    beleg.push(n + ' Proben über 2 Spieltage'); if (n < 40) f.push('Fall leer: ' + n + ' Proben'); }
  // Lage der klingelnden Zellen aus den Daten
  { const T = welt(); schritt(T); const L = T.k.klingelnde(); if (!Array.isArray(L) || L.length !== SOLL.viertel || L.some(q => !ZID.has(q.id) || q.x !== ZID.get(q.id).x || q.y !== ZID.get(q.id).y || q.v !== ZID.get(q.id).v)) f.push('Lage/Viertel der klingelnden Zellen falsch'); }
  // Wechsel genau an der Fenstergrenze (Schritt 1 s Spielzeit): 5:59:59,5 altes, 6:00:00,5 neues Fenster
  { const T = welt({ start: SOLL.fenster_s - 1.5 }); schritt(T); const a = ids(T.k.klingelnde()); schritt(T); const b = ids(T.k.klingelnde());
    const sa = [...klingelSoll(1, 0).values()].sort((x, y) => x - y).join(','), sb = [...klingelSoll(1, 1).values()].sort((x, y) => x - y).join(',');
    if (sa === sb) f.push('Fall leer: Fenster 0 und 1 gleich'); if (a !== sa || b !== sb) f.push('Grenze: vor ' + a + ' / nach ' + b); }
  // solange ein Auftrag läuft, klingelt keine; danach schweigt die angenommene Zelle bis zum nächsten Fenster, die übrigen klingeln
  { const { T, z } = weltMit('kurier'); if (!T) f.push('Fall leer: kein Kurier'); else { const r = nehme(T, z); if (!ok(r.b)) f.push('Annehmen: ' + JSON.stringify(r.b)); schritt(T);
      if (!Array.isArray(T.k.klingelnde()) || T.k.klingelnde().length) f.push('klingelt während eines Auftrags: ' + ids(T.k.klingelnde()));
      T.k.aufgeben(); schritt(T); const L = T.k.klingelnde(); if (!Array.isArray(L) || L.length) f.push('nach dem Ende im selben Fenster: ' + ids(L) + ' (Fassung 2: keine Zelle mehr)');
      an(T, z.x + 1, z.y); erwarte(f, 'abnehmen an der schweigenden Zelle', T.k.abnehmen(), 'nichts_hier');
      // nächstes Fenster: alle 7 wieder
      const f1 = fenster(T.W.uhr.t); T.W.laufe((f1 + 1) * SOLL.fenster_s + 10 - T.W.uhr.t); const L2 = T.k.klingelnde(); if (!Array.isArray(L2) || L2.length !== SOLL.viertel) f.push('nächstes Fenster: ' + ids(L2)); } }
  // Reihenfolge der Daten egal (Zellen je Viertel nach Kennung)
  { const D = kopie(TD); D.zellen.reverse(); const T = welt({ daten: D, start: 5 * SOLL.fenster_s + 60 }); let rot = 0; for (let i = 0; i < 12; i++) { schritt(T); if (ids(T.k.klingelnde()) !== [...klingelSoll(1, fenster(T.W.uhr.t)).values()].sort((a, b) => a - b).join(',')) rot++; T.W.laufe(SOLL.fenster_s); }
    if (rot) f.push('Daten umgekehrt: ' + rot + ' von 12 Fenstern andere Zellen'); }
  // eine Zelle, die Polizei I nicht kennt, klingelt nie (eine Wahrheit)
  { let X = null, fx = -1; for (let ff = 3; ff < 40 && !X; ff++) { const id = [...klingelSoll(1, ff).values()][0]; X = id; fx = ff; }
    const tel = PD.telefone.filter(t => t[0] !== X), T = welt({ telefone: kopie(tel), start: fx * SOLL.fenster_s + 60 }); schritt(T); const L = T.k.klingelnde(), z = ZID.get(X);
    if (!Array.isArray(L) || L.some(q => q.id === X)) f.push('Zelle ' + X + ' ohne Telefon bei Polizei I klingelt'); an(T, z.x, z.y); erwarte(f, 'abnehmen an Zelle ohne Telefon', T.k.abnehmen(), 'nichts_hier'); }
  // die angenommene Zelle klingelt im nächsten Fenster, in dem sie dran ist, wieder
  { let fa = -1, fb = -1, X = null; for (let ff = 2; ff < 200 && fb < 0; ff++) { const A = klingelSoll(1, ff); for (const id of A.values()) { if (artSoll(1, id, ff) !== 'kurier') continue; for (let g2 = ff + 1; g2 < ff + 30; g2++) if ([...klingelSoll(1, g2).values()].includes(id)) { fa = ff; fb = g2; X = id; break; } if (X) break; } }
    if (!X) f.push('Fall leer: Zelle zweimal'); else { const T = welt({ start: fa * SOLL.fenster_s + 60 }); schritt(T); const r = nehme(T, ZID.get(X)); if (!ok(r.b)) f.push('zweimal: annehmen ' + JSON.stringify(r.b)); T.k.aufgeben();
      T.W.laufe(fb * SOLL.fenster_s + 60 - T.W.uhr.t); const L = T.k.klingelnde(); if (!Array.isArray(L) || !L.some(q => q.id === X)) f.push('Zelle ' + X + ' klingelt im Fenster ' + fb + ' nicht wieder (angenommen in ' + fa + ')'); } }
  // ein Auftrag, der ins nächste Fenster läuft: dort klingelt auch keine Zelle
  { let T = null, z = null; for (let f0 = 2; f0 < 60 && !z; f0++) { T = welt({ start: (f0 + 1) * SOLL.fenster_s - 600 }); schritt(T); z = zelleMit(T, 'kurier'); }
    if (!z) f.push('Fall leer: Kurier am Fensterende'); else { nehme(T, z); T.W.laufe(900); const L = T.k.klingelnde(); if (!T.k.auftrag || !Array.isArray(L) || L.length) f.push('Auftrag im nächsten Fenster: klingelnd ' + ids(L) + ', Auftrag ' + phase(T)); } }
  // ein Angebot verfällt beim Fensterwechsel (Fassung 2, Befund 5) – auch in der Prüfsumme
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.k.abnehmen(); const f1 = fenster(T.W.uhr.t); T.W.laufe((f1 + 1) * SOLL.fenster_s + 5 - T.W.uhr.t); if (T.k.angebot) f.push('Angebot nach dem Fensterwechsel noch da');
    const { T: U, z: y } = weltMit('kurier'); an(U, y.x, y.y); U.k.abnehmen(); U.k.annehmen(); U.k.aufgeben(); const g1 = fenster(U.W.uhr.t); U.W.laufe((g1 + 1) * SOLL.fenster_s + 5 - U.W.uhr.t); const L = U.k.klingelnde(); if (!Array.isArray(L) || L.length !== SOLL.viertel) f.push('Fenster nach der Pause: ' + ids(L)); }
  // andere Saat: andere Zellen
  { let g = 0; for (let ff = 0; ff < 40; ff++) { const a = klingelSoll(1, ff), b = klingelSoll(2, ff); for (const v of VIERTEL) if (a.get(v) === b.get(v)) g++; }
    const T = welt({ saat: 2, start: 7 * SOLL.fenster_s + 60 }); schritt(T); if (ids(T.k.klingelnde()) !== [...klingelSoll(2, 7).values()].sort((x, y) => x - y).join(',')) f.push('Saat 2: andere Zellen als nachgerechnet');
    if (g > 0.5 * 40 * VIERTEL.length) f.push('Saat ändert kaum etwas'); }
  pruef('T2 Zellen und Klingeln', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + ZELLEN.length + ' Zellen = Telefone von Polizei I, je Fenster ' + SOLL.viertel + ' klingelnde (eine je Viertel), ' + beleg.join(', '));
}

// ---------- T3 Kurier ----------
{
  const f = [], beleg = [];
  const { T, z } = weltMit('kurier');
  if (!T) f.push('Fall leer: kein Kurier'); else {
    const f0 = fenster(T.W.uhr.t), weg = wegSoll(1, z.id, f0);
    an(T, z.x + SOLL.nah_m + 0.1, z.y); erwarte(f, 'abnehmen 3,1 m', T.k.abnehmen(), 'nichts_hier');
    an(T, z.x + SOLL.nah_m, z.y); const a = T.k.abnehmen(); erwarte(f, 'abnehmen genau 3,0 m', a, true);
    if (ok(a)) { const A = a.angebot || {}; if (A.art !== 'kurier' || A.zelle !== z.id || A.stufe !== 0 || A.lohn_pf !== lohnSoll('kurier', 0) || !A.a || !A.b || A.a.x !== weg.ax || A.a.y !== weg.ay || A.b.x !== weg.bx || A.b.y !== weg.by)
      f.push('Angebot ' + JSON.stringify(A).slice(0, 200) + ' statt Weg ' + weg.a + '→' + weg.b); }
    erwarte(f, 'annehmen', T.k.annehmen(), true); erwarte(f, 'zweites annehmen', T.k.annehmen(), 'kein_angebot');
    an(T, weg.ax + SOLL.kurier_m + 0.1, weg.ay); schritt(T, 3); if (phase(T) !== 'abholen') f.push('Abholung bei 2,1 m: Phase ' + phase(T));
    an(T, weg.ax + SOLL.kurier_m, weg.ay); schritt(T); if (phase(T) !== 'bringen') f.push('Abholung genau 2,0 m: Phase ' + phase(T));
    // Abgabe nur am richtigen Haus: an einem anderen Ziel der Zelle passiert nichts
    const anders = z.kurier.find(x => x.b !== weg.b && Math.hypot(x.bx - weg.bx, x.by - weg.by) > 5); if (!anders) f.push('Fall leer: anderes Ziel'); else { an(T, anders.bx, anders.by); schritt(T, 3); if (phase(T) !== 'bringen') f.push('Abgabe am falschen Haus: Phase ' + phase(T)); }
    an(T, weg.bx + SOLL.kurier_m + 0.1, weg.by); schritt(T, 2); if (phase(T) !== 'bringen') f.push('Abgabe bei 2,1 m: Phase ' + phase(T));
    an(T, weg.bx, weg.by + SOLL.kurier_m); schritt(T); if (phase(T) !== null || ende(T).ok !== true) f.push('Abgabe genau 2,0 m: ' + JSON.stringify(ende(T)));
  }
  // Frist auf der Grenze für alle drei Stufen: der letzte Schritt mit t ≤ Frist schafft es, der nächste nicht (Frist ab dem Schritt der Abholung, Spielzeit = echte s × Tempo)
  for (let st = 0; st < 3; st++) for (const spaet of [false, true]) {
    const { T: U, z: y } = weltMit('kurier'); if (!U) { f.push('Fall leer'); continue; } U.au.ruf = SOLL.stufen[st]; const r = nehme(U, y); if (!ok(r.b)) { f.push('Stufe ' + st + ' annehmen: ' + JSON.stringify(r.b)); continue; }
    const w = wegSoll(1, y.id, fenster(U.W.uhr.t)); an(U, w.ax, w.ay); schritt(U); const t1 = U.W.uhr.t, bis = t1 + fristSoll('kurier', w, st) * U.W.uhr.tempo;
    an(U, w.bx + 50, w.by); while (U.W.uhr.t + 2 * U.W.uhr.tempo * K3.SCHRITT <= bis) schritt(U);
    // jetzt: der nächste Schritt landet ≤ bis, der übernächste > bis
    if (spaet) schritt(U); an(U, w.bx, w.by); schritt(U);
    const e = ende(U), soll_ok = !spaet; if (U.W.uhr.t > bis !== spaet) f.push('Fall: Zeitpunkt ' + (U.W.uhr.t - bis).toFixed(2) + ' s');
    if (phase(U) !== null || e.ok !== soll_ok || (spaet && e.grund !== 'zeit')) f.push('Stufe ' + st + (spaet ? ' einen Schritt zu spät' : ' genau in der Frist') + ': ' + JSON.stringify(e));
    if (!spaet && st === 0) beleg.push('Frist Stufe 0 für ' + w.netz_m + ' m: ' + fristSoll('kurier', w, 0).toFixed(1) + ' s');
  }
  // Abholfrist: 300 echte s ab dem Annehmen (auch bei anderem Tempo der Uhr)
  for (const [spaet, tempo] of [[false, 30], [true, 30], [false, 60], [true, 60]]) {
    const { T: U, z: y } = weltMit('kurier', { tempo }); if (!U) { f.push('Fall leer'); continue; } const r = nehme(U, y); const t0 = U.W.uhr.t, bis = t0 + SOLL.abhol_s * U.W.uhr.tempo;
    const w = wegSoll(1, y.id, fenster(t0)); an(U, w.ax + 40, w.ay); while (U.W.uhr.t + 2 * U.W.uhr.tempo * K3.SCHRITT <= bis) schritt(U); if (spaet) schritt(U); an(U, w.ax, w.ay); schritt(U);
    if (spaet ? (phase(U) !== null || ende(U).grund !== 'zu_spaet') : phase(U) !== 'bringen') f.push('Abholfrist ' + (spaet ? 'überschritten' : 'genau') + ': Phase ' + phase(U) + ' ' + JSON.stringify(ende(U)));
  }
  pruef('T3 Kurier', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'abnehmen bis 3,0 m, Übergaben bis 2,0 m, nur am Ziel; Frist und Abholfrist auf der Grenze (Stufe 0–2); ' + beleg.join(', '));
}

// ---------- T4 Fahrdienst ----------
{
  const f = [], beleg = [];
  const { T, z } = weltMit('fahrdienst');
  if (!T) f.push('Fall leer: kein Fahrdienst'); else {
    const w = wegSoll(1, z.id, fenster(T.W.uhr.t)), r = nehme(T, z); if (!ok(r.b)) f.push('annehmen: ' + JSON.stringify(r.b));
    if (ok(r.a) && (r.a.angebot.art !== 'fahrdienst' || r.a.angebot.lohn_pf !== lohnSoll('fahrdienst', 0))) f.push('Angebot ' + JSON.stringify(r.a.angebot).slice(0, 160));
    an(T, w.ax + 2, w.ay); schritt(T, 2); if (phase(T) !== 'abholen') f.push('zu Fuß eingestiegen');
    T.zs.auto = { id: 'A1', v: SOLL.steht_v }; schritt(T, 2); if (phase(T) !== 'abholen') f.push('eingestiegen bei 1,0 m/s');
    T.zs.auto = { id: 'A1', v: 0 }; an(T, w.ax + SOLL.fahrgast_m + 0.1, w.ay); schritt(T, 2); if (phase(T) !== 'abholen') f.push('eingestiegen bei 8,1 m');
    T.zs.unterwegs = true; an(T, w.ax, w.ay); schritt(T, 2); if (phase(T) !== 'abholen') f.push('eingestiegen als Fahrgast im Bus'); T.zs.unterwegs = false;
    T.zs.auto = { id: 'A1', v: SOLL.steht_v - 0.05 }; an(T, w.ax, w.ay + SOLL.fahrgast_m); schritt(T); if (phase(T) !== 'fahren') f.push('genau 8,0 m bei 0,95 m/s: Phase ' + phase(T));
    T.zs.auto = { id: 'A1', v: 12 }; an(T, w.bx, w.by); schritt(T, 2); if (phase(T) !== 'fahren') f.push('am Ziel bei 12 m/s ausgestiegen');
    T.zs.auto = { id: 'A1', v: 0 }; an(T, w.bx + SOLL.fahrgast_m, w.by); schritt(T); if (phase(T) !== null || ende(T).ok !== true) f.push('Ziel genau 8,0 m stehend: ' + JSON.stringify(ende(T)));
    T.zs.auto = null;
  }
  // Spieler steigt aus → Fahrgast weg; anderes Auto → weg
  for (const wie of ['aus', 'anders']) {
    const { T: U, z: y } = weltMit('fahrdienst'); if (!U) { f.push('Fall leer'); continue; } nehme(U, y); const w = wegSoll(1, y.id, fenster(U.W.uhr.t));
    U.zs.auto = { id: 'A1', v: 0 }; an(U, w.ax, w.ay); schritt(U); if (phase(U) !== 'fahren') { f.push('Fall: nicht eingestiegen'); continue; }
    U.zs.auto = wie === 'aus' ? null : { id: 'A2', v: 0 }; schritt(U); if (phase(U) !== null || ende(U).grund !== 'ausgestiegen') f.push('Spieler ' + (wie === 'aus' ? 'steigt aus' : 'im anderen Auto') + ': ' + JSON.stringify(ende(U)));
  }
  // einsteigen nicht drinnen oder im Gewahrsam (auch mit stehendem Auto); Abholfrist beim Fahrdienst; Autowechsel kurz vor dem Ziel
  for (const k of ['drin', 'gewahrsam']) { const { T: U, z: y } = weltMit('fahrdienst'); if (!U) continue; nehme(U, y); const w = wegSoll(1, y.id, fenster(U.W.uhr.t)); U.zs.auto = { id: 'A1', v: 0 }; U.zs[k] = true; an(U, w.ax, w.ay); schritt(U, 3);
    if (phase(U) !== 'abholen') f.push('Fahrgast steigt ein (' + k + '): Phase ' + phase(U)); }
  for (const spaet of [false, true]) { const { T: U, z: y } = weltMit('fahrdienst'); if (!U) continue; nehme(U, y); const t0 = U.W.uhr.t, bis = t0 + SOLL.abhol_s * U.W.uhr.tempo, w = wegSoll(1, y.id, fenster(t0));
    an(U, w.ax + 40, w.ay); while (U.W.uhr.t + 2 * U.W.uhr.tempo * K3.SCHRITT <= bis) schritt(U); if (spaet) schritt(U); U.zs.auto = { id: 'A1', v: 0 }; an(U, w.ax, w.ay); schritt(U);
    if (spaet ? (phase(U) !== null || ende(U).grund !== 'zu_spaet') : phase(U) !== 'fahren') f.push('Fahrdienst-Abholfrist ' + (spaet ? 'überschritten' : 'genau') + ': Phase ' + phase(U) + ' ' + JSON.stringify(ende(U))); }
  { const { T: U, z: y } = weltMit('fahrdienst'); if (U) { nehme(U, y); const w = wegSoll(1, y.id, fenster(U.W.uhr.t)); U.zs.auto = { id: 'A1', v: 0 }; an(U, w.ax, w.ay); schritt(U); an(U, w.bx + 20, w.by); U.zs.auto = { id: 'A1', v: 5 }; schritt(U);
    U.zs.auto = { id: 'A2', v: 0 }; an(U, w.bx, w.by); schritt(U); if (ende(U).grund !== 'ausgestiegen') f.push('Autowechsel 20 m vor dem Ziel: ' + JSON.stringify(ende(U))); } }
  // Frist auf der Grenze (Stufe 0 bis 2) und Zeitsprung über die Frist
  for (const st of [0, 1, 2]) for (const spaet of [false, true]) {
    const { T: U, z: y } = weltMit('fahrdienst'); if (!U) { f.push('Fall leer'); continue; } U.au.ruf = SOLL.stufen[st]; nehme(U, y); const w = wegSoll(1, y.id, fenster(U.W.uhr.t));
    U.zs.auto = { id: 'A1', v: 0 }; an(U, w.ax, w.ay); schritt(U); const bis = U.W.uhr.t + fristSoll('fahrdienst', w, st) * U.W.uhr.tempo;
    an(U, w.bx + 60, w.by); while (U.W.uhr.t + 2 * U.W.uhr.tempo * K3.SCHRITT <= bis) schritt(U); if (spaet) schritt(U); an(U, w.bx, w.by); schritt(U);
    if (phase(U) !== null || ende(U).ok !== !spaet || (spaet && ende(U).grund !== 'zeit')) f.push('Fahrdienst Stufe ' + st + (spaet ? ' zu spät' : ' genau') + ': ' + JSON.stringify(ende(U)));
    if (st === 0 && !spaet) beleg.push('Frist Stufe 0 für ' + w.fahr_m + ' m (' + w.fahr_s + ' s ohne Verkehr): ' + fristSoll('fahrdienst', w, 0).toFixed(1) + ' s');
  }
  { const { T: U, z: y } = weltMit('fahrdienst'); if (U) { nehme(U, y); const w = wegSoll(1, y.id, fenster(U.W.uhr.t)); U.zs.auto = { id: 'A1', v: 0 }; an(U, w.ax, w.ay); schritt(U);
      an(U, w.bx + 60, w.by); U.W.laufe(3 * 3600); an(U, w.bx, w.by); schritt(U); if (ende(U).ok !== false || ende(U).grund !== 'zeit') f.push('Zeitsprung 3 Spielstunden: ' + JSON.stringify(ende(U))); } }
  pruef('T4 Fahrdienst', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'einsteigen nur im eigenen Auto bis 8,0 m unter 1 m/s, aussteigen am Ziel ebenso, Fahrgast weg beim Aussteigen und Autowechsel, Frist auf der Grenze, Zeitsprung; ' + beleg.join(', '));
}

// ---------- T5 Lohn und Ruf ----------
{
  const f = [], beleg = [];
  for (const art of ['kurier', 'fahrdienst']) for (let st = 0; st < 3; st++) {
    const { T, z } = weltMit(art); if (!T) { f.push('Fall leer ' + art); continue; } T.au.ruf = SOLL.stufen[st]; const r0 = T.au.ruf, b0 = bar(T.g); nehme(T, z); erledige(T, z);
    const b1 = bar(T.g); if (ende(T).ok !== true) f.push(art + ' Stufe ' + st + ' nicht geschafft: ' + JSON.stringify(ende(T)));
    if (b1.w - b0.w !== lohnSoll(art, st) || b1.s !== b0.s) f.push(art + ' Stufe ' + st + ': +' + (b1.w - b0.w) + ' schwarz / +' + (b1.s - b0.s) + ' sauber statt +' + lohnSoll(art, st) + ' schwarz');
    if (T.au.ruf - r0 !== SOLL.ruf) f.push(art + ' Stufe ' + st + ': Ruf +' + (T.au.ruf - r0));
    schritt(T, 30); if (bar(T.g).w !== b1.w || T.au.ruf - r0 !== SOLL.ruf) f.push(art + ' Stufe ' + st + ': später noch einmal bezahlt');
    if (st === 2) beleg.push(art + ' ' + [0, 1, 2].map(s => lohnSoll(art, s) / 100).join('/') + ' DM');
  }
  // Scheitern: kein Geld, kein Ruf
  for (const wie of ['zeit', 'aufgegeben', 'festnahme']) {
    const { T, z } = weltMit('kurier'); if (!T) continue; const b0 = bar(T.g), r0 = T.au.ruf; nehme(T, z); const w = wegSoll(1, z.id, fenster(T.W.uhr.t)); an(T, w.ax, w.ay); schritt(T);
    if (wie === 'zeit') { an(T, w.bx + 50, w.by); T.W.laufe(4 * 3600); } else if (wie === 'aufgegeben') T.k.aufgeben(); else { T.zs.festn++; schritt(T); }
    an(T, w.bx, w.by); schritt(T, 2); const b1 = bar(T.g);
    if (ende(T).ok !== false || ende(T).grund !== wie || b1.w !== b0.w || b1.s !== b0.s || T.au.ruf !== r0) f.push('Scheitern ' + wie + ': ' + JSON.stringify(ende(T)) + ', Geld ' + (b1.w - b0.w) + ', Ruf ' + (T.au.ruf - r0));
  }
  // ohne Aufstieg: Lohn ja, kein Absturz
  { const T = welt({ start: 2 * SOLL.fenster_s + 60 }); const k = new TF.Telefon({ geld: T.g, daten: kopie(TD), telefone: kopie(PD.telefone), saat: 1 }); T.W.melde_an('t2', 'folgen', k); k.verbinde(T.W); schritt(T);
    const L = k.klingelnde(); const z = Array.isArray(L) && L.length ? ZID.get(L[0].id) : null; if (!z) f.push('ohne Aufstieg: keine Zelle'); else { an(T, z.x, z.y); const a = k.abnehmen(); if (!ok(a) || a.angebot.stufe !== 0 || !ok(k.annehmen())) f.push('ohne Aufstieg: ' + JSON.stringify(a)); } }
  // Rundung auf 10 DM (mit anderen Grundlöhnen über regeln): 333 DM → 330 / 500 / 670
  for (let st = 0; st < 3; st++) { const L = { kurier: 333, fahrdienst: 300 }, { T, z } = weltMit('kurier', { regeln: { lohn_dm: L } }); if (!T) continue; T.au.ruf = SOLL.stufen[st]; const b0 = bar(T.g).w; nehme(T, z); erledige(T, z);
    if (bar(T.g).w - b0 !== lohnSoll('kurier', st, L)) f.push('Rundung Stufe ' + st + ': +' + (bar(T.g).w - b0) + ' statt ' + lohnSoll('kurier', st, L)); }
  // ohne eigenes Auto (Übergabe fehlt): nur Kurier-Angebote; ohne Geld: klarer Fehler beim Bau
  { const T = welt({ start: 60, tempo: 1800 }); const k = new TF.Telefon({ geld: T.g, daten: kopie(TD), telefone: kopie(PD.telefone), saat: 1 }); T.W.melde_an('t3', 'folgen', k); k.verbinde(T.W); let fd = 0, n = 0;
    for (let ff = 0; ff < 12; ff++) { T.W.laufe(ff * SOLL.fenster_s + 300 - T.W.uhr.t); for (const q of k.klingelnde()) { an(T, q.x, q.y); const a = k.abnehmen(q.id); if (ok(a)) { n++; if (a.angebot.art !== 'kurier') fd++; } } }
    if (n < 40 || fd) f.push('ohne Auto: ' + fd + ' von ' + n + ' Angeboten Fahrdienst');
    let fehl = ''; try { new TF.Telefon({ daten: kopie(TD) }); } catch (e) { fehl = e.message; } if (!/geld/.test(fehl)) f.push('ohne Geld kein klarer Fehler: ' + (fehl || 'gebaut')); }
  pruef('T5 Lohn und Ruf', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Lohn schwarz bar ' + beleg.join(', ') + ', Ruf +' + SOLL.ruf + ' nur beim Erfolg, Scheitern (Frist, Aufgeben, Festnahme) ohne Geld und Ruf');
}

// ---------- T6 Stufe nach Ruf ----------
{
  const f = [];
  for (const [ruf, st] of [[11, 0], [12, 1], [34, 1], [35, 2], [70, 2]]) {
    const { T, z } = weltMit('kurier'); if (!T) { f.push('Fall leer'); continue; } T.au.ruf = ruf; an(T, z.x, z.y); const a = T.k.abnehmen();
    if (!ok(a) || a.angebot.stufe !== st || a.angebot.lohn_pf !== lohnSoll('kurier', st)) f.push('Ruf ' + ruf + ': ' + JSON.stringify(a && a.angebot && { stufe: a.angebot.stufe, lohn: a.angebot.lohn_pf }) + ' statt Stufe ' + st);
    if (stufeSoll(ruf) !== st) f.push('Soll-Tabelle');
  }
  // Stufe fest ab dem Abnehmen: Ruf danach höher → Lohn der alten Stufe
  { const { T, z } = weltMit('kurier'); if (T) { T.au.ruf = 12; an(T, z.x, z.y); T.k.abnehmen(); T.au.ruf = 40; const b0 = bar(T.g).w; T.k.annehmen(); erledige(T, z); if (bar(T.g).w - b0 !== lohnSoll('kurier', 1)) f.push('Stufe nach dem Abnehmen geändert: +' + (bar(T.g).w - b0)); } }
  pruef('T6 Stufe nach Ruf', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Ruf 11/12 → Stufe 0/1, 34/35 → 1/2; Stufe fest ab dem Abnehmen');
}

// ---------- T7 Sperren ----------
{
  const f = [];
  const zust = [['gewahrsam', T => { T.zs.gewahrsam = true; }, 'gewahrsam'], ['drinnen', T => { T.zs.drin = true; }, 'drinnen'], ['unterwegs', T => { T.zs.unterwegs = true; }, 'unterwegs'],
    ['im Auto', T => { T.zs.auto = { id: 'A1', v: 0 }; }, 'im_auto'], ['Fahndung 2', T => { T.zs.stufe = SOLL.sperre_fahndung; }, 'fahndung']];
  for (const [name, setze, grund] of zust) {
    { const { T, z } = weltMit('kurier'); if (!T) { f.push('Fall leer'); continue; } an(T, z.x, z.y); setze(T); erwarte(f, 'abnehmen ' + name, T.k.abnehmen(), grund); erwarte(f, 'abnehmen mit Kennung ' + name, T.k.abnehmen(z.id), grund); }
    { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); erwarte(f, 'abnehmen frei', T.k.abnehmen(), true); setze(T); erwarte(f, 'annehmen ' + name, T.k.annehmen(), grund); }
    if (grund !== 'fahndung') { const { T, z } = weltMit('kurier'); nehme(T, z); const w = wegSoll(1, z.id, fenster(T.W.uhr.t)); setze(T); an(T, w.ax, w.ay); schritt(T, 3);
      if (phase(T) !== 'abholen' && !(grund === 'gewahrsam' && phase(T) === null)) f.push('Abholung ' + name + ': Phase ' + phase(T)); }
  }
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.zs.stufe = 1; erwarte(f, 'abnehmen Fahndung 1', T.k.abnehmen(), true); erwarte(f, 'annehmen Fahndung 1', T.k.annehmen(), true); }
  // Festnahme am Zähler (auch wenn der Zustand „Gewahrsam“ nicht mehr gilt), auch im Zeitsprung; laufender Auftrag läuft bei Fahndung 3 weiter
  { const { T, z } = weltMit('kurier'); nehme(T, z); T.zs.stufe = 3; schritt(T, 5); if (phase(T) !== 'abholen') f.push('Fahndung beendet den Auftrag'); T.zs.festn++; T.W.laufe(600); if (phase(T) !== null || ende(T).grund !== 'festnahme') f.push('Festnahme im Zeitsprung: ' + JSON.stringify(ende(T))); }
  { const { T, z } = weltMit('kurier'); nehme(T, z); an(T, 0, 0); T.zs.festn++; T.W.uhr.t += SOLL.abhol_s * T.W.uhr.tempo + 60; schritt(T); if (ende(T).grund !== 'festnahme') f.push('Festnahme und Frist im selben Schritt: ' + JSON.stringify(ende(T)) + ' statt festnahme'); }
  { const { T, z } = weltMit('kurier'); T.zs.festn = 4; nehme(T, z); schritt(T, 5); if (phase(T) !== 'abholen') f.push('alte Festnahmen beenden den neuen Auftrag'); }
  // zweites Abnehmen während eines Auftrags; Annehmen nach Weggehen und im nächsten Fenster
  { const { T, z } = weltMit('kurier'); nehme(T, z); an(T, z.x, z.y); erwarte(f, 'abnehmen während Auftrag', T.k.abnehmen(), 'laeuft'); }
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.k.abnehmen(); an(T, z.x + SOLL.nah_m + 0.1, z.y); erwarte(f, 'annehmen nach 3,1 m', T.k.annehmen(), 'zu_weit'); }
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.k.abnehmen(); const f1 = fenster(T.W.uhr.t); T.W.laufe((f1 + 1) * SOLL.fenster_s + 5 - T.W.uhr.t); erwarte(f, 'annehmen im nächsten Fenster (nach Schritten)', T.k.annehmen(), 'kein_angebot'); }
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.k.abnehmen(); T.W.uhr.t = (fenster(T.W.uhr.t) + 1) * SOLL.fenster_s + 5; erwarte(f, 'annehmen nach einem Sprung der Uhr ohne Schritt', T.k.annehmen(), 'vorbei'); if (T.k.angebot) f.push('Angebot nach „vorbei“ noch da'); }
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.k.abnehmen(); an(T, z.x + SOLL.nah_m + 0.1, z.y); schritt(T); an(T, z.x, z.y); erwarte(f, 'annehmen nach Weggehen und Zurückkommen', T.k.annehmen(), 'kein_angebot'); }
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.k.abnehmen(); const gen = [[SOLL.nah_m, 0], [-SOLL.nah_m, 0], [0, SOLL.nah_m], [0, -SOLL.nah_m]].find(([dx, dy]) => Math.hypot(z.x + dx - z.x, z.y + dy - z.y) === SOLL.nah_m && Math.hypot((z.x + dx) - z.x, (z.y + dy) - z.y) === SOLL.nah_m);
    if (!gen) f.push('Fall leer: kein Punkt genau 3,0 m'); else { an(T, z.x + gen[0], z.y + gen[1]); if (Math.hypot(T.W.spieler.x - z.x, T.W.spieler.y - z.y) !== SOLL.nah_m) f.push('Fall: nicht genau 3,0 m'); schritt(T, 3); erwarte(f, 'annehmen nach Schritten genau 3,0 m', T.k.annehmen(), true); } }
  { const { T, z } = weltMit('kurier'); nehme(T, z); T.k.aufgeben(); an(T, z.x, z.y); erwarte(f, 'annehmen nach dem Ende', T.k.annehmen(), 'kein_angebot'); if (T.k.auftrag) f.push('altes Angebot noch einmal angenommen'); }
  { const { T, z } = weltMit('kurier'); const L = T.k.klingelnde(), o2 = Array.isArray(L) && L.find(q => q.id !== z.id); an(T, z.x, z.y); if (!o2) f.push('Fall leer'); else erwarte(f, 'abnehmen mit fremder Kennung', T.k.abnehmen(o2.id), 'nichts_hier'); }
  { const T = welt(); schritt(T); erwarte(f, 'annehmen ohne Abnehmen', T.k.annehmen(), 'kein_angebot'); an(T, 0, 0); erwarte(f, 'abnehmen fern', T.k.abnehmen(), 'nichts_hier'); }
  pruef('T7 Sperren', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Gewahrsam, drinnen, unterwegs, im Auto, Fahndung 2 (1 geht) bei Abnehmen, Annehmen, Abholung; Festnahme am Zähler auch im Sprung; ein Auftrag zugleich; Angebot verfällt');
}

// ---------- T8 Ereignisse und Gleichlauf ----------
{
  const f = [];
  for (const art of ['kurier', 'fahrdienst']) {
    const { T, z } = weltMit(art); if (!T) { f.push('Fall leer'); continue; } nehme(T, z); erledige(T, z); schritt(T, 2);
    const A = T.ev.filter(e => e.von === 'telefon' && e.art !== 'auftrag_kontrolle'), n = a => A.filter(e => e.art === a).length, u = A.filter(e => e.art === 'auftrag_uebergabe');   // Kontrolle: T9
    if (n('auftrag_angenommen') !== 1 || u.length !== 2 || n('auftrag_ende') !== 1 || A.length !== 4) f.push(art + ': ' + A.map(e => e.art).join(','));
    if (u.some(e => e.reichweite !== SOLL.uebergabe_m || e.dauer !== SOLL.ereignis_s)) f.push(art + ' Übergabe-Ereignis ' + JSON.stringify(u.map(e => [e.reichweite, e.dauer])));
    const E = A.find(e => e.art === 'auftrag_ende'); if (!E || !E.daten || E.daten.ok !== true) f.push(art + ' Ende ohne ok');
  }
  { const { T, z } = weltMit('kurier'); nehme(T, z); T.k.aufgeben(); schritt(T, 2); const A = T.ev.filter(e => e.von === 'telefon' && e.art !== 'auftrag_kontrolle'); if (A.map(e => e.art).join(',') !== 'auftrag_angenommen,auftrag_ende') f.push('Aufgeben: ' + A.map(e => e.art).join(',')); }
  // Gleichlauf: zwei gleiche Welten, gleicher Ablauf → gleiche Prüfsumme; Prüfsumme sieht Phase, Frist und Stufe
  { const lauf = () => { const { T, z } = weltMit('kurier'); nehme(T, z); const w = wegSoll(1, z.id, fenster(T.W.uhr.t)); an(T, w.ax, w.ay); schritt(T, 20); return T; };
    const a = lauf(), b = lauf(); if (a.W.pruefsumme() !== b.W.pruefsumme()) f.push('gleiche Welten, andere Prüfsumme');
    const s0 = a.W.pruefsumme(); if (a.k.auftrag) { const P = a.k.auftrag.phase; a.k.auftrag.phase = P === 'bringen' ? 'abholen' : 'bringen'; if (a.W.pruefsumme() === s0) f.push('Prüfsumme sieht die Phase nicht'); a.k.auftrag.phase = P;
      const st = a.k.auftrag.stufe; a.k.auftrag.stufe = st + 1; if (a.W.pruefsumme() === s0) f.push('Prüfsumme sieht die Stufe nicht'); a.k.auftrag.stufe = st;
      for (const k of Object.keys(a.k.auftrag)) if (/bis/.test(k) && typeof a.k.auftrag[k] === 'number') { a.k.auftrag[k] += 7; if (a.W.pruefsumme() === s0) f.push('Prüfsumme sieht ' + k + ' nicht'); a.k.auftrag[k] -= 7; } } else f.push('Fall leer: kein Auftrag'); }
  // andere Saat → andere Angebote (Art je Zelle und Fenster)
  { let g = 0, n = 0; for (const z of ZELLEN.slice(0, 40)) for (let ff = 0; ff < 10; ff++) { n++; if (artSoll(1, z.id, ff) === artSoll(2, z.id, ff)) g++; } if (g > 0.75 * n) f.push('Saat ändert die Art kaum'); }
  // jedes Angebot nachgerechnet (Art und Weg aus dem nachgebauten Zufall), Saat 1 und 2, 24 Fenster
  for (const saat of [1, 2]) { const T = welt({ saat, start: 60, tempo: 1800 }); let n = 0, rot = 0, e = '';
    for (let ff = 0; ff < 24; ff++) { T.W.laufe(ff * SOLL.fenster_s + 300 - T.W.uhr.t); const L = T.k.klingelnde(); if (!Array.isArray(L)) { rot++; continue; }
      for (const q of L) { an(T, q.x, q.y); const a = T.k.abnehmen(q.id), art = artSoll(saat, q.id, ff), w = wegSoll(saat, q.id, ff); n++;
        if (!ok(a) || a.angebot.art !== art || a.angebot.a.x !== w.ax || a.angebot.b.y !== w.by) { rot++; if (!e) e = 'Zelle ' + q.id + ' Fenster ' + ff + ': ' + (a && a.angebot ? a.angebot.art : JSON.stringify(a)) + ' statt ' + art; } } }
    if (n < 100) f.push('Fall leer: ' + n + ' Angebote'); if (rot) f.push('Saat ' + saat + ': ' + rot + ' von ' + n + ' Angeboten anders (' + e + ')'); }
  // Selbstprüfung nach jedem Ende (Erfolg, Frist, Abholfrist, Festnahme, Aufgeben, Aussteigen)
  for (const wie of ['zeit', 'zu_spaet', 'festnahme', 'aufgegeben', 'ausgestiegen']) { const art = wie === 'ausgestiegen' ? 'fahrdienst' : 'kurier', { T, z } = weltMit(art); if (!T) continue; nehme(T, z); const w = wegSoll(1, z.id, fenster(T.W.uhr.t));
    if (wie === 'zeit') { an(T, w.ax, w.ay); schritt(T); an(T, 0, 0); T.W.laufe(4 * 3600); } else if (wie === 'zu_spaet') { an(T, 0, 0); T.W.laufe(SOLL.abhol_s * T.W.uhr.tempo + 30); } else if (wie === 'festnahme') { T.zs.festn++; schritt(T); }
    else if (wie === 'aufgegeben') T.k.aufgeben(); else { T.zs.auto = { id: 'A1', v: 0 }; an(T, w.ax, w.ay); schritt(T); T.zs.auto = null; schritt(T); }
    const p = T.k.pruefe(); if (ende(T).grund !== wie || !p || Object.values(p).some(v => v !== 0)) f.push('Ende ' + wie + ': ' + JSON.stringify(ende(T)) + ' pruefe ' + JSON.stringify(p)); }
  // Prüfsumme sieht Auto, Tempo, Festnahmen-Stand, Lohn und das Angebot
  { const { T, z } = weltMit('fahrdienst'); nehme(T, z); const w = wegSoll(1, z.id, fenster(T.W.uhr.t)); T.zs.auto = { id: 'A1', v: 0 }; an(T, w.ax, w.ay); schritt(T); const X = T.k.auftrag;
    if (!X) f.push('Fall leer'); else { const s0 = T.W.pruefsumme(); for (const [k, v] of [['auto', 'A2'], ['tempo', X.tempo + 1], ['festn0', X.festn0 + 1], ['lohn_pf', X.lohn_pf + 100]]) { const alt = X[k]; X[k] = v; if (T.W.pruefsumme() === s0) f.push('Prüfsumme sieht ' + k + ' nicht'); X[k] = alt; } } }
  { const { T, z } = weltMit('kurier'); an(T, z.x, z.y); T.k.abnehmen(); const s0 = T.W.pruefsumme(), A = T.k.angebot; if (!A) f.push('Fall leer: kein Angebot'); else { T.k.angebot = null; if (T.W.pruefsumme() === s0) f.push('Prüfsumme sieht das Angebot nicht'); T.k.angebot = A; A.weg = (A.weg + 1) % 4; if (T.W.pruefsumme() === s0) f.push('Prüfsumme sieht den Weg des Angebots nicht'); } }
  // Selbstprüfung des Kerns nach allen Fällen 0
  { const { T, z } = weltMit('fahrdienst'); nehme(T, z); erledige(T, z); const p = T.k.pruefe(); if (!p || Object.values(p).some(v => v !== 0)) f.push('pruefe() ' + JSON.stringify(p)); }
  // Lauf 16 (zweiter Prüfer A12b, X24): die Prüfsumme sieht die Kontrolle eines offenen Angebots (abgenommen, noch nicht angenommen)
  { const { T, z } = weltMit('kurier'); if (T) { an(T, z.x + SOLL.nah_m, z.y); const a = T.k.abnehmen(); if (!ok(a) || !T.k.angebot) f.push('Fall leer: kein Angebot');
      else { const p0 = T.W.pruefsumme(); T.k.angebot.kontrolle = !T.k.angebot.kontrolle; const p1 = T.W.pruefsumme(); T.k.angebot.kontrolle = !T.k.angebot.kontrolle; if (p0 === p1) f.push('Prüfsumme sieht die Kontrolle des Angebots nicht'); } } }
  pruef('T8 Ereignisse und Gleichlauf', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'je Auftrag 1 angenommen, 2 Übergaben (10 m, 60 s), 1 Ende; Prüfsumme gleich in gleichen Welten und sieht Phase, Stufe, Fristen');
}

// ---------- T9 Kontrolle am Ziel (A12b, Entscheidung des Projektinhabers 29.11.: „Risiko statt weniger Lohn – Polizei am Ziel, Übergaben sichtbar“) ----------
// Soll (Bauzettel bauzettel-ueberfall-ab.md, Abschnitt 2 b): je Angebot fester Wurf wurf(saat, 'tf-ko', Zelle, Fenster) < 15 % → am Ziel steht eine Kontrolle. Sichtbar ab dem Abholen
// (Ereignis auftrag_kontrolle am Ziel, Reichweite 30 m); wer dort abgibt, wird gesehen (gesehen({art: 'auftrag_uebergabe', x, y, nr}) → Polizei meldet wie eine gesehene Tat); Lohn und Ruf
// bleiben (Risiko statt weniger Lohn). Wer vorher aufgibt, wird nicht gesehen. Ohne Haken gesehen läuft alles wie vorher.
const koSoll = (saat, zid, f) => wurf(saat, 'tf-ko', zid, f) < SOLL.kontrolle_p;
{
  const f = [], beleg = []; let n = 0, nk = 0;
  for (const saat of [1, 2]) { const T = welt({ saat, start: 60, tempo: 1800 });
    for (let ff = 0; ff < 40; ff++) { T.W.laufe(ff * SOLL.fenster_s + 300 - T.W.uhr.t); const L = T.k.klingelnde(); if (!Array.isArray(L) || !L.length) continue;
      const z = ZID.get(L[ff % L.length].id), soll = koSoll(saat, z.id, ff), e0 = T.ev.length, g0 = T.zs.gesehen.length, b0 = bar(T.g).w, r0 = T.au.ruf;
      const r = nehme(T, z); if (!ok(r.b)) { f.push('Annehmen ' + JSON.stringify(r.b)); continue; } const { weg } = erledige(T, z); n++; if (soll) nk++;
      const E = T.ev.slice(e0).filter(e => e.von === 'telefon' && e.art === 'auftrag_kontrolle'), G = T.zs.gesehen.slice(g0), E1 = T.ev.slice(e0).find(e => e.art === 'auftrag_ende');
      if (!ende(T).ok) { f.push('Saat ' + saat + ' Fenster ' + ff + ': Auftrag nicht gelungen ' + JSON.stringify(ende(T))); continue; }
      if (bar(T.g).w - b0 !== ende(T).lohn_pf || ende(T).lohn_pf <= 0) f.push('Lohn bei Kontrolle ' + soll + ': ' + (bar(T.g).w - b0));
      if (!(T.au.ruf > r0)) f.push('Ruf bei Kontrolle ' + soll + ' nicht gestiegen');
      if (soll) {
        if (E.length !== 1 || Math.hypot(E[0].x - weg.bx, E[0].y - weg.by) > 0.01 || E[0].reichweite !== SOLL.kontrolle_m || E[0].dauer < SOLL.ereignis_s) f.push('Fenster ' + ff + ': Kontrolle-Ereignis ' + JSON.stringify(E.map(e => [e.x, e.y, e.reichweite, e.dauer])));
        else if (E1 && E[0].tt >= E1.tt) f.push('Kontrolle erst mit dem Ende sichtbar');
        if (G.length !== 1 || G[0].art !== 'auftrag_uebergabe' || Math.hypot(G[0].x - weg.bx, G[0].y - weg.by) > 0.01 || G[0].nr === undefined) f.push('Fenster ' + ff + ': gesehen ' + JSON.stringify(G));
      } else if (E.length || G.length) f.push('Fenster ' + ff + ' ohne Kontrolle: ' + E.length + ' Ereignisse, ' + G.length + ' gesehen');
    }
    const p = T.k.pruefe(); if (!p || Object.values(p).some(v => v !== 0)) f.push('pruefe() ' + JSON.stringify(p)); }
  beleg.push(n + ' Aufträge, ' + nk + ' mit Kontrolle (Soll-Wurf)'); if (n < 40 || nk < 3 || nk === n) f.push('Fall leer: ' + n + ' Aufträge, ' + nk + ' mit Kontrolle');
  // Anteil über viele Angebote nahe 15 % (der Wurf, nicht der Kern – Fall-Beleg)
  { let a = 0, m = 0; for (const z of ZELLEN) for (let ff = 0; ff < 30; ff++) { m++; if (koSoll(1, z.id, ff)) a++; } beleg.push('Soll-Anteil ' + (100 * a / m).toFixed(1) + ' %'); if (a / m < 0.1 || a / m > 0.2) f.push('Soll-Wurf weicht ab: ' + a + '/' + m); }
  // aufgeben, nachdem die Kontrolle sichtbar ist: nicht gesehen, kein Lohn; ohne Haken: Lohn, kein Absturz; Prüfsumme sieht die Kontrolle
  { let T = null, z = null, ff = 0; for (ff = 2; ff < 80 && !T; ff++) { const W = welt({ start: ff * SOLL.fenster_s + 60 }); schritt(W); const L = [...klingelSoll(1, ff).values()].sort((a, b) => a - b).filter(id => koSoll(1, id, ff)); if (L.length) { T = W; z = ZID.get(L[0]); } }
    if (!T) f.push('Fall leer: keine Zelle mit Kontrolle'); else { ff--; const r = nehme(T, z); if (r.a && r.a.angebot && Object.keys(r.a.angebot).some(q => /kontroll/.test(q))) f.push('Kontrolle schon am Telefon zu sehen (soll: erst nach dem Abholen)'); const art = artSoll(1, z.id, ff), w = wegSoll(1, z.id, ff); if (art === 'fahrdienst') T.zs.auto = { id: 'A1', v: 0 };
      an(T, w.ax, w.ay); schritt(T, 2); const X = T.k.auftrag;
      if (!ok(r.b) || !X) f.push('Fall leer: kein Auftrag mit Kontrolle'); else { const s0 = T.W.pruefsumme(), k = Object.keys(X).find(q => /kontroll/.test(q));
        if (!k) f.push('Auftrag trägt die Kontrolle nicht'); else { const alt = X[k]; X[k] = !alt; if (T.W.pruefsumme() === s0) f.push('Prüfsumme sieht die Kontrolle nicht'); X[k] = alt; }
        const b0 = bar(T.g).w; T.k.aufgeben(); schritt(T, 2); if (T.zs.gesehen.length) f.push('aufgegeben, trotzdem gesehen'); if (bar(T.g).w !== b0) f.push('aufgegeben, trotzdem Lohn');
        if (!T.ev.some(e => e.art === 'auftrag_kontrolle')) f.push('Kontrolle vor dem Aufgeben nicht sichtbar'); }
      const U = welt({ start: ff * SOLL.fenster_s + 60, ohneGesehen: true }); schritt(U); const b1 = bar(U.g).w; const r2 = nehme(U, z); if (ok(r2.b)) { try { erledige(U, z); } catch (e) { f.push('ohne Haken: ' + e.message); } }
      if (!ende(U).ok || bar(U.g).w - b1 !== lohnSoll(art, 0)) f.push('ohne Haken gesehen: ' + JSON.stringify(ende(U)) + ' ' + (bar(U.g).w - b1)); } }
  pruef('T9 Kontrolle am Ziel', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + beleg.join(', ') + '; Kontrolle sichtbar ab dem Abholen (30 m am Ziel), Abgabe dort gesehen, Lohn und Ruf bleiben, Aufgeben entkommt');
}

// ---------- T1 Geld stimmt: zwei Welten mit und ohne Aufträge (Wirtschaft I, 3 Spieltage) – jeder Topf außer Bargeld nach jedem Spieltag gleich (LA6); dazu der Langlauf ----------
let langlauf = '';
{
  const f = [], TAGE = 3;
  const lauf = mit => { const T = welt({ wirtschaft: true, start: 0, tempo: 1800, mitKern: mit }), tage = []; let lohn = 0, n = 0;
    for (let d = 0; d < TAGE; d++) {
      for (let ff = 0; ff < 4; ff++) {
        T.W.laufe(d * 86400 + ff * SOLL.fenster_s + 600 - T.W.uhr.t);
        if (mit) { const L = T.k.klingelnde(); if (Array.isArray(L) && L.length) { const z = ZID.get(L[0].id), b0 = bar(T.g).w; const r = nehme(T, z); if (ok(r.b)) { erledige(T, z); if (ende(T).ok) { n++; lohn += bar(T.g).w - b0; } } } }
      }
      T.W.laufe((d + 1) * 86400 - T.W.uhr.t); const p = T.g.pruefe(); if (Object.values(p).some(v => v)) f.push('geld.pruefe() Tag ' + d + ' ' + JSON.stringify(p));
      const m = new Map(); for (const [id, t] of T.g.t) m.set(id, t.s + t.w); tage.push(m);
    }
    return { T, tage, lohn, n }; };
  const o = lauf(false), m = lauf(true); let abw = 0, erste = '';
  for (let d = 0; d < TAGE; d++) for (const [id, v] of o.tage[d]) { if (id === 'sp:bar') continue; const v2 = m.tage[d].get(id); if (v2 !== v) { abw++; if (!erste) erste = 'Tag ' + d + ' ' + id + ': ' + v2 + ' statt ' + v; } }
  if (o.tage[0].size < 1000) f.push('Fall leer: ' + o.tage[0].size + ' Töpfe'); if (abw) f.push(abw + ' Topf-Stände weichen ab (' + erste + ')');
  if (m.n < 10) f.push('Fall leer: ' + m.n + ' Aufträge');
  const plus = m.tage[TAGE - 1].get('sp:bar') - o.tage[TAGE - 1].get('sp:bar'); if (plus !== m.lohn || m.T.g.stand('sp:bar').s !== o.T.g.stand('sp:bar').s) f.push('Bargeld +' + plus + ' statt +' + m.lohn + ' (sauber ' + (m.T.g.stand('sp:bar').s - o.T.g.stand('sp:bar').s) + ')');
  // Langlauf (Messgröße): 1 Spieltag in echter Zeit, je Angebot die nächste klingelnde Zelle; Wege mit Bezugstempo (zu Fuß 4,0 m/s auf dem Netzweg, Auto holen 60 s, fahren 0,7 × ohne Verkehr)
  { const T = welt({ start: 0 }); T.au.ruf = 0; let x = ZELLEN[0].x, y = ZELLEN[0].y, n = 0, geschafft = 0, lohn = 0; const e0 = T.W.uhr.t, je_st = [0, 0, 0];
    while (T.W.uhr.t < 3 * 86400) {
      const L = T.k.klingelnde(); if (!Array.isArray(L) || !L.length) { T.W.laufe_echt(10); continue; }
      const z = ZID.get(L.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0].id); T.W.laufe_echt(Math.hypot(z.x - x, z.y - y) * 1.32 / 4.0 + 1);
      const r = nehme(T, z); if (!ok(r.b)) { x = z.x; y = z.y; continue; } n++; const A = r.a.angebot, w = wegSoll(1, z.id, fenster(T.W.uhr.t)), b0 = bar(T.g).w;
      if (A.art === 'kurier') { T.W.laufe_echt(w.zelle_m / 4.0); an(T, w.ax, w.ay); schritt(T); T.W.laufe_echt(w.netz_m / 4.0); an(T, w.bx, w.by); schritt(T); }
      else { T.W.laufe_echt(60 + Math.hypot(w.ax - z.x, w.ay - z.y) * 1.32 / (0.7 * 13.89)); T.zs.auto = { id: 'A1', v: 0 }; an(T, w.ax, w.ay); schritt(T); T.W.laufe_echt(w.fahr_s / 0.7); an(T, w.bx, w.by); schritt(T); T.zs.auto = null; }
      if (ende(T).ok) { geschafft++; lohn += bar(T.g).w - b0; je_st[A.stufe]++; } x = T.W.spieler.x; y = T.W.spieler.y;
    }
    const echt_h = (T.W.uhr.t - e0) / T.W.uhr.tempo / 3600;
    if (n < 8 || geschafft !== n) f.push('Langlauf: ' + geschafft + ' von ' + n + ' geschafft (mit Bezugstempo muss jeder gehen)'); if (n > 3 * 4) f.push('Langlauf: ' + n + ' Aufträge in 3 Spieltagen (höchstens einer je Fenster)');
    langlauf = 'Langlauf 3 Spieltage (' + echt_h.toFixed(2) + ' echte Stunden, je Fenster höchstens ein Auftrag, Ruf nur aus Aufträgen von 0 bis ' + T.au.ruf + '; Stufe 0/1/2: ' + je_st.join('/') + '): ' + n + ' Aufträge, ' + geschafft + ' geschafft, ' + (lohn / 100).toFixed(0) + ' DM schwarz, ' + (lohn / 100 / echt_h).toFixed(0) + ' DM je echte Stunde (Tagelohn 8 DM je Spielstunde = ' + (8 * 30).toFixed(0) + ' DM je echte Stunde)'; }
  pruef('T1 Geld stimmt', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + TAGE + ' Tage mit und ohne Aufträge (' + m.n + ' Aufträge): jeder der ' + o.tage[0].size + ' Töpfe außer Bargeld an jedem Tag gleich, Bargeld genau + Löhne, alles schwarz; ' + langlauf);
}

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-telefon-mutationen.cjs'))) {
  const MU = require('./k3-telefon-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'telefon-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-telefon-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    // ein Kern, der nicht lädt oder abbricht, ist keine erkannte Mutation (F68, F73): es zählt nur eine rote Prüfung
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));   // höchstens 2 gleichzeitig
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/telefon-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
