// THE BLOCK – Strang H, H2b Prüfung zuerst (Lauf H 16, Auftrag 2026-12-09-2250-h2b, Bauzettel docs/plan/bauzettel-laden-theke-mh.md).
// „Richtige Stores“ (Entscheidung 09.12., 00:42): Verkäufer hinter der Theke, Waren an der Wand, mit der Hand zeigen, Zettel mit Bild und Werten, Kaufen.
// Prüft den Kern src/k3/laden_theke.js auf denselben Daten wie das Spiel: Erzeuger innen_gen.js (+ innen_laden.js) aus soll.json mit den Ladenarten aus
// art/karte3/wirtschaft.json, Wirtschaft (daten/wirtschaft.json), Geld (geld-orte.json), Sucht. Feste Tabellen unten (LH6: nie aus dem Prüfling).
// Aufruf: node test/k3-laden-theke.cjs [--kern <modul>] [--mut <name>] [--nr a,b] [--gegenprobe]
//  HT0 Zählung: Läden mit Raum und Tresen (Vorlage ≠ halle) und Wand-Waren; Kern liefert für jeden eine Einrichtung
//  HT1 jede Wand-Ware (Waren der Art laut daten/wirtschaft.json ohne die Tabelle NICHT_AN_DER_WAND) hat genau einen Haken; keine anderen Haken
//  HT2 Lage: Haken auf der Seite des Verkäufers (Projektion auf Kunde→Verkäufer hinter der Tresenmitte), über dem Verkaufsraum des Ladens (Draufsicht),
//      Höhe 1,0–2,0 m über dem Boden (Auslage auf dem Tresen: Tresenhöhe ± 0,1), untereinander ≥ 0,35 m; an der Wand: 0,12 m weiter weg vom Kunden ist nicht frei (Innenwand 0,1 m dick)
//  HT3 Sicht: Strahl vom Kundenplatz (Augen 1,6 m) zu jedem Haken frei (gen.strahl)
//  HT4 Zeigen: am Kundenplatz genau auf Haken i → Ware i; 30° neben jedem Haken → nichts; am Verkäuferplatz → nein (nicht Kundenseite)
//  HT5 Kaufen (Laden offen, Lager da, Geld da): Bargeld genau −Preis (wirtschaft.preis vor dem Kauf), Kasse +Preis, Lager −1; Zigaretten über die Sucht (Kippen mehr);
//      ohne Zettel → nein; zu → nein; kein Geld → nein; leer → nein – jeweils kein Pfennig bewegt, Lager gleich
//  HT6 Verkäufer: offen → da am Verkäuferplatz (≤ 0,05 m), Blick zur Figur (±2°); nach dem Zeigen Blick zum Haken (±2°); zu → nicht da
//  HT7 fest: zweimal eingerichtet gleich; Zustand als JSON und zurück gibt denselben Zettel und „reicht“
//  Fassung 2 (Lauf H 16, zweiter Prüfer): HT2 Wand in Hakenhöhe (Strahl) und hinter dem Verkäufer; HT3 auch der Verkäufer sieht; HT4 Werte des Zettels, Grenze 11°/14°;
//  HT5 Verkäuferseite, eigener Laden, Betrieb nicht offen, zu ohne Bewegung von Kasse und Lager; HT6 „reicht“ 1 s; HT8 Nähe (im Laden, Geschoss darüber, 0,5 m außerhalb, Sucht draußen über 8 m)
// --gegenprobe: Mutationen des Kerns (Option mut): hakenvorn, ohnewand, zeigweit, kaufzu, kaufdoppelt, verkaeuferstarr, ohnesucht – jede muss ihre Regel rot machen.
const fs = require('fs'), path = require('path'), cp = require('child_process'), G = require('./lib/h0-geo.cjs');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..'), lies = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const KERN = path.resolve(arg('--kern', path.join(ROOT, 'src/k3/laden_theke.js'))), MUT = arg('--mut', '');
// feste Tabellen (Herkunft: Bauzettel WH78, WH80)
const NICHT_AN_DER_WAND = [];                            // bis H2b3: ['Kleidungsstück']; seit H2b3 (WH92) hält polizei2.js die Ware, sie hängt an der Wand
const SUCHT_WARE = 'Schachtel Zigaretten';               // Besitzer sucht.js
const H_MIN = 1.0, H_MAX = 2.0, ABST = 0.35, AUGE = 1.6, WINKEL_DANEBEN = 30 * Math.PI / 180, TAG = 1440;

if (process.argv.includes('--gegenprobe')) {
  const M = { hakenvorn: 'HT2', ohnewand: 'HT2', zeigweit: 'HT4', kaufzu: 'HT5', kaufdoppelt: 'HT5', verkaeuferstarr: 'HT6', ohnesucht: 'HT5', imladenimmer: 'HT8' };
  let rot = 0; const z = [];
  for (const m in M) { const r = cp.spawnSync(process.execPath, [__filename, '--kern', KERN, '--mut', m].concat(arg('--nr') ? ['--nr', arg('--nr')] : []), { encoding: 'utf8' });
    const ist = new RegExp(M[m] + ' ROT').test(r.stdout); if (ist) rot++; z.push(m + ' → ' + M[m] + (ist ? ' rot' : ' GRÜN (Gegenprobe versagt)')); }
  console.log(z.join('\n')); console.log('Gegenproben ' + rot + ' von ' + Object.keys(M).length + ' rot'); process.exit(rot === Object.keys(M).length ? 0 : 1);
}

const S = lies('art/karte3/h-innen/soll.json'), WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
S.ladenArt = {}; for (const l of WD.laeden) S.ladenArt[l.id] = l.art;
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), SU = require(path.join(ROOT, 'src/k3/sucht.js'));
const Gen = require(path.join(ROOT, 'src/k3/innen_gen.js')).InnenGen.erstelle(S, '');
let LT; try { LT = require(KERN); if (!LT.Theke || !LT.einrichten) throw new Error('Theke/einrichten fehlen'); } catch (e) { console.log('HT0 ROT Kern fehlt: ' + String(e).slice(0, 160)); for (const r of ['HT1', 'HT2', 'HT3', 'HT4', 'HT5', 'HT6', 'HT7', 'HT8']) console.log(r + ' ROT (kein Kern)'); console.log('ERGEBNIS ROT'); process.exit(1); }

const kopie = o => JSON.parse(JSON.stringify(o));
const B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const W = new K3.Welt({ saat: 1, uhr: { start: 10 * 3600, tempo: 30 } }), g = new G3.Geld({ orte: kopie(GO) }), wd = kopie(WD), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
let th; const su = new SU.Sucht({ wirtschaft: w, geld: g, laeden: wd, gewahrsam: () => false, unterwegs: () => false, auto: () => false, drin: () => false, im_laden: id => th.im_laden(id) }); su.verbinde(W);   // im_laden wie WH81 verlangt; in der Welt (gesamt.js) verdrahtet erst H2b2
W.spieler = { x: 0, y: 0, blick: 0 };
const be = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); be.verbinde(W);
th = new LT.Theke({ gen: Gen, wirtschaft: w, geld: g, sucht: su, betriebe: be, welt: W, mut: MUT });
const bar = () => { const t = g.stand('sp:bar'); return t.s + t.w; }, kasse = L => { const t = g.stand(L.kasse); return t ? t.s + t.w : 0; };
const vorn = b => [Math.sin(b), Math.cos(b)], winkel = (dx, dy) => Math.atan2(dx, dy);
const wdiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
const setzeZeit = (L, offen) => { for (let tag = 0; tag < 7; tag++) for (let h = 0; h < 24; h++) { const mi = h * 60 + 30; if (!!w.offen(L, tag, mi) === offen) { W.uhr.t = tag * TAG * 60 + mi * 60; return true; } } return false; };
let BODEN = 0; const an = (p, blick, boden) => { W.spieler = { x: p[0], y: p[1], blick, boden: boden ?? BODEN }; };

const B = {}; const add = (r, nr, t) => (B[r] = B[r] || []).push(nr + ': ' + t);
const nurNr = arg('--nr') ? new Set(arg('--nr').split(',').map(Number)) : null;
let nUebersprungen = [], nOhneKunde = [], nNieZu = 0, nGrenz = 0, nWh81 = 0, nLaden = 0, nHaken = 0, nKauf = 0, nSucht = 0, nOhneWare = 0, nHalle = 0, nRaumlos = 0;
for (const k of S.haeuser) {
  if (!k.laeden || !k.laeden.length) continue; if (nurNr && !nurNr.has(k.nr)) continue;
  let H; try { H = Gen.haus(k.nr); } catch (e) { add('HT0', k.nr, 'Erzeuger Fehler ' + String(e).slice(0, 80)); continue; } if (!H || !H.laeden) { add('HT0', k.nr, 'kein Haus'); continue; }
  for (const E of H.laeden) {
    if (!E.verkauf || !E.verkauf.length || !E.kunde) { nRaumlos++; const A0 = TAB.arten[E.art]; if (E.vorlage !== 'halle' && !E.ohneRaum && A0 && A0.waren.some(x => !NICHT_AN_DER_WAND.includes(x[0]))) nOhneKunde.push(E.id + '/' + E.art); continue; }
    if (E.vorlage === 'halle') { nHalle++; continue; }
    const A = TAB.arten[E.art], waren = A ? A.waren.map(x => x[0]).filter(n => !NICHT_AN_DER_WAND.includes(n)) : [];
    if (!waren.length) { nOhneWare++; continue; }
    const L = w.laeden.get(E.id); if (!L) { add('HT0', k.nr, E.id + ' nicht in der Wirtschaft'); continue; }
    nLaden++;
    let R; try { R = LT.einrichten(H, E.id, { gen: Gen, waren: L.ware.map((x, i) => ({ n: x.n, i })), mut: MUT }); } catch (e) { add('HT0', k.nr, E.id + ' Fehler ' + String(e).slice(0, 100)); continue; }
    if (!R || !R.haken) { add('HT0', k.nr, E.id + ' keine Einrichtung'); continue; }
    // HT1
    const namen = R.haken.map(h => h.n).sort(), soll = waren.slice().sort();
    if (JSON.stringify(namen) !== JSON.stringify(soll)) add('HT1', k.nr, E.id + ' Haken ' + JSON.stringify(namen) + ' statt ' + JSON.stringify(soll));
    nHaken += R.haken.length;
    // HT2
    const tres = H.moebel.find(m => m.art === 'tresen' && m.laden === E.id), y0 = H.raeume.find(r => r.id === E.verkauf[0]).y;
    BODEN = y0; const ku = E.kunde, ve = E.verkaeufer, d0 = [ve[0] - ku[0], ve[1] - ku[1]], dl = Math.hypot(d0[0], d0[1]) || 1, dir = [d0[0] / dl, d0[1] / dl];
    const tm = tres ? tres.poly.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]) : [(ku[0] + ve[0]) / 2, (ku[1] + ve[1]) / 2];
    const polys = E.verkauf.map(id => H.raeume.find(r => r.id === id)).filter(Boolean).map(r => r.poly);
    for (const h of R.haken) {
      const p = h.p, t = (p[0] - tm[0]) * dir[0] + (p[2] - tm[1]) * dir[1], hoehe = p[1] - y0;
      if (!(t > 0)) add('HT2', k.nr, E.id + ' ' + h.n + ' auf der Kundenseite (t ' + t.toFixed(2) + ')');
      if (!polys.some(P => G.drin(P, p[0], p[2]) || G.randAbst(P, p[0], p[2]) < 0.06)) add('HT2', k.nr, E.id + ' ' + h.n + ' nicht über dem Verkaufsraum');
      if (h.wand === 'tresen') { if (!tres || Math.abs(p[1] - tres.y1) > 0.1) add('HT2', k.nr, E.id + ' ' + h.n + ' Auslage nicht auf Tresenhöhe'); }
      else { if (!(hoehe >= H_MIN - 1e-6 && hoehe <= H_MAX + 1e-6)) add('HT2', k.nr, E.id + ' ' + h.n + ' Höhe ' + hoehe.toFixed(2));
        if (Gen.strahl(k.nr, p, [p[0] + dir[0] * 0.12, p[1], p[2] + dir[1] * 0.12])) add('HT2', k.nr, E.id + ' ' + h.n + ' hängt nicht an einer Wand (0,12 m dahinter in derselben Höhe frei)');
        if (!((p[0] - ve[0]) * dir[0] + (p[2] - ve[1]) * dir[1] > 0)) add('HT2', k.nr, E.id + ' ' + h.n + ' nicht hinter dem Verkäufer'); }
    }
    for (let i = 0; i < R.haken.length; i++) for (let j = i + 1; j < R.haken.length; j++) { const a = R.haken[i].p, b = R.haken[j].p; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < ABST) add('HT2', k.nr, E.id + ' Haken zu nah ' + R.haken[i].n + '/' + R.haken[j].n); }
    // HT3
    for (const h of R.haken) { if (!Gen.strahl(k.nr, [ku[0], y0 + AUGE, ku[1]], h.p)) add('HT3', k.nr, E.id + ' ' + h.n + ' vom Kunden nicht zu sehen'); if (!Gen.strahl(k.nr, [ve[0], y0 + AUGE, ve[1]], h.p)) add('HT3', k.nr, E.id + ' ' + h.n + ' vom Verkäufer nicht zu sehen'); }
    // HT4 + HT6 + HT5
    if (!setzeZeit(L, true)) { add('HT5', k.nr, E.id + ' nie offen'); continue; }
    const r0 = th.betrete(k.nr, E.id); if (!r0 || !r0.ok) { add('HT4', k.nr, E.id + ' betrete ' + JSON.stringify(r0)); continue; }
    an(ku, winkel(tm[0] - ku[0], tm[1] - ku[1])); th.schritt(0.1);
    { const V = th.verkaeufer(); if (!V || !V.da) add('HT6', k.nr, E.id + ' Verkäufer nicht da (offen)');
      else { if (Math.hypot(V.x - ve[0], V.y - ve[1]) > 0.05) add('HT6', k.nr, E.id + ' Verkäufer nicht am Platz');
        if (wdiff(V.blick, winkel(ku[0] - V.x, ku[1] - V.y)) > 2 * Math.PI / 180) add('HT6', k.nr, E.id + ' Verkäufer blickt nicht zur Figur'); } }
    for (const h of R.haken) {
      const b = winkel(h.p[0] - ku[0], h.p[2] - ku[1]); an(ku, b); const z = th.zeige();
      if (!z || !z.ok || !z.ware || z.ware.n !== h.n) { add('HT4', k.nr, E.id + ' auf ' + h.n + ' gezeigt: ' + JSON.stringify(z && (z.ware || z.grund))); continue; }
      th.schritt(0.1); { const V = th.verkaeufer(); if (V && V.da && wdiff(V.blick, winkel(h.p[0] - V.x, h.p[2] - V.y)) > 2 * Math.PI / 180) add('HT6', k.nr, E.id + ' Verkäufer blickt beim Zeigen nicht zum Haken'); }
      const Z = th.zettel(); { const X0 = L.ware.find(x => x.n === h.n), i0 = L.ware.indexOf(X0);
        if (!Z || !Z.werte || Z.text !== h.n || Z.bild !== 'ware:' + E.art + ':' + i0 || Z.werte.preis_pf !== w.preis(L, i0) || Z.werte.grund_pf !== X0.grund_pf
          || Z.werte.besitzer !== (h.n === SUCHT_WARE ? 'sucht' : 'wirtschaft') || Z.werte.lager !== (X0.bestand <= 0 ? 'leer' : w.faktor(L, i0) > 1 ? 'knapp' : 'da')) add('HT4', k.nr, E.id + ' Zettel ' + JSON.stringify(Z).slice(0, 140)); }
      // HT7 Zustand zurück
      { const j = JSON.stringify(th.zustand()); th.setze_zustand(JSON.parse(j)); const Z2 = th.zettel(); if (JSON.stringify(Z2) !== JSON.stringify(Z)) add('HT7', k.nr, E.id + ' Zettel nach Zustand anders'); }
      // HT5 Kauf
      const X = L.ware.find(x => x.n === h.n), i = L.ware.indexOf(X); if (X.bestand < 5) { X.bestand = 5; if (X.soll < 5) X.soll = 5; }
      if (bar() < 1000000) g.schoepfe('sp:bar', 1000000, 's', 'entwickler');
      if (h.n === SUCHT_WARE) su.kippen = 0;
      const p = w.preis(L, i), b0 = bar(), k0 = kasse(L), l0 = X.bestand, kp0 = su.kippen;
      const r = th.kaufe(); nKauf++;
      if (!r || !r.ok) add('HT5', k.nr, E.id + ' ' + h.n + ' Kauf ' + JSON.stringify(r));
      else { if (b0 - bar() !== p) add('HT5', k.nr, E.id + ' ' + h.n + ' Bargeld −' + (b0 - bar()) + ' statt −' + p);
        if (kasse(L) - k0 !== p) add('HT5', k.nr, E.id + ' ' + h.n + ' Kasse +' + (kasse(L) - k0) + ' statt +' + p);
        if (l0 - X.bestand !== 1) add('HT5', k.nr, E.id + ' ' + h.n + ' Lager −' + (l0 - X.bestand));
        if (h.n === SUCHT_WARE) { nSucht++; if (!(su.kippen > kp0)) add('HT5', k.nr, E.id + ' Zigaretten nicht über die Sucht (Kippen ' + kp0 + ' → ' + su.kippen + ')'); } }
      if (r && r.ok) { const V = th.verkaeufer(); if (!V.da || V.zustand !== 'reicht') add('HT6', k.nr, E.id + ' nach dem Kauf nicht „reicht“');
        const j = JSON.stringify(th.zustand()); th.setze_zustand(JSON.parse(j)); if (th.verkaeufer().zustand !== 'reicht') add('HT7', k.nr, E.id + ' „reicht“ nach Zustand weg');
        th.schritt(1.1); if (th.verkaeufer().zustand === 'reicht') add('HT6', k.nr, E.id + ' „reicht“ nach 1,1 s noch'); }
      th.schritt(0.1);
      // nein-Fälle: nichts bewegt
      const still = (name, fn, vorher) => { const b1 = bar(), k1 = kasse(L), l1 = X.bestand; if (vorher) vorher(); const q = fn(); if (q && q.ok) add('HT5', k.nr, E.id + ' ' + h.n + ' ' + name + ': Kauf ging'); if (bar() !== b1 || kasse(L) !== k1 || X.bestand !== l1) add('HT5', k.nr, E.id + ' ' + h.n + ' ' + name + ': etwas bewegt'); };
      if (h.n === SUCHT_WARE) su.kippen = 0;
      th.zeige_weg(); still('ohne Zettel', () => th.kaufe());
      an(ku, b); th.zeige(); const lv = X.bestand; X.bestand = 0; { const Zl = th.zettel(); if (!Zl || Zl.werte.lager !== 'leer') add('HT4', k.nr, E.id + ' Zettel bei leerem Lager nicht „leer“'); } still('leer', () => th.kaufe()); X.bestand = lv;
      an(ku, b); th.zeige(); an(ve, b); still('Verkäuferseite', () => th.kaufe()); an(ku, b);
      { const SB = be.S && be.S.get(E.id); if (SB) { const e0 = SB.eigen, s0 = SB.stand; SB.eigen = true; th.zeige(); still('eigener Laden', () => th.kaufe()); SB.eigen = e0; SB.stand = 'zu_test'; th.zeige(); still('Betrieb nicht offen', () => th.kaufe()); if (th.verkaeufer().da) add('HT6', k.nr, E.id + ' Verkäufer da, obwohl der Betrieb nicht offen ist'); SB.stand = s0; } }
      { const rest = bar(); if (rest > 0) g.vernichte('sp:bar', rest, 'entwickler'); an(ku, b); th.zeige(); still('kein Geld', () => th.kaufe()); g.schoepfe('sp:bar', 1000000, 's', 'entwickler'); }
      th.zeige_weg();
    }
    // HT4 Grenze 12° (WH76): 11° neben einem Haken zeigt ihn (wenn kein anderer näher liegt), 14° neben allen zeigt nichts
    for (const h of R.haken) { const b = winkel(h.p[0] - ku[0], h.p[2] - ku[1]);
      for (const s of [1, -1]) {
        { const bb = b + s * 11 * Math.PI / 180; if (!R.haken.some(q => q !== h && wdiff(winkel(q.p[0] - ku[0], q.p[2] - ku[1]), bb) < 12 * Math.PI / 180)) { nGrenz++; an(ku, bb); const z = th.zeige(); if (!z || !z.ok || z.ware.n !== h.n) add('HT4', k.nr, E.id + ' 11° neben ' + h.n + ' zeigt nicht'); th.zeige_weg(); } }
        { const bb = b + s * 14 * Math.PI / 180; if (!R.haken.some(q => wdiff(winkel(q.p[0] - ku[0], q.p[2] - ku[1]), bb) < 13 * Math.PI / 180)) { an(ku, bb); const z = th.zeige(); if (z && z.ok) add('HT4', k.nr, E.id + ' 14° neben ' + h.n + ' zeigt ' + (z.ware && z.ware.n)); th.zeige_weg(); } } } }
    // HT4 Verkäuferseite
    { const h = R.haken[0]; an(ve, winkel(h.p[0] - ve[0], h.p[2] - ve[1])); const z = th.zeige(); if (z && z.ok) add('HT4', k.nr, E.id + ' vom Verkäuferplatz gezeigt'); th.zeige_weg(); }
    // HT5 zu, HT6 zu
    if (setzeZeit(L, false)) { th.schritt(0.1); const V = th.verkaeufer(); if (V && V.da) add('HT6', k.nr, E.id + ' Verkäufer da, obwohl zu');
      const h = R.haken[0], X = L.ware.find(x => x.n === h.n); an(ku, winkel(h.p[0] - ku[0], h.p[2] - ku[1])); const z = th.zeige(); const b1 = bar(), k1 = kasse(L), l1 = X.bestand; const q = z && z.ok ? th.kaufe() : null; if (q && q.ok) add('HT5', k.nr, E.id + ' Kauf, obwohl zu'); if (bar() !== b1 || kasse(L) !== k1 || X.bestand !== l1) add('HT5', k.nr, E.id + ' zu: etwas bewegt'); th.zeige_weg(); } else nNieZu++;
    // HT8 Nähe (WH81, WH82): im Laden am Kundenplatz ja; auf dem Geschoss darüber nein; 0,5 m außerhalb des Verkaufsraums nein; draußen über 8 m kauft die Sucht nicht
    if (setzeZeit(L, true)) { an(ku, 0); if (!th.im_laden(E.id)) add('HT8', k.nr, E.id + ' am Kundenplatz nicht im Laden'); an(ku, 0, y0 + 3); if (th.im_laden(E.id)) add('HT8', k.nr, E.id + ' Geschoss darüber gilt als im Laden'); an(ku, 0);
      for (const P of polys) for (let i = 0; i < P.length; i++) { const A = P[i], C = P[(i + 1) % P.length], m = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], l = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1; let nn = [-(C[1] - A[1]) / l, (C[0] - A[0]) / l]; if (G.drin(P, m[0] + nn[0] * 0.1, m[1] + nn[1] * 0.1)) nn = [-nn[0], -nn[1]];
        const q = [m[0] + nn[0] * 0.5, m[1] + nn[1] * 0.5]; if (polys.some(Q => G.drin(Q, q[0], q[1]) || G.randAbst(Q, q[0], q[1]) < 0.3)) continue; nWh81++; an(q, 0); if (th.im_laden(E.id)) add('HT8', k.nr, E.id + ' 0,5 m außerhalb gilt als im Laden'); }
      if (L.ware.some(x => x.n === SUCHT_WARE)) { const t = (wd.laeden.find(l => l.id === E.id) || {}).tuer || [L.x, L.y]; let q = null; for (let a = 0; a < 16 && !q; a++) { const c = [t[0] + Math.sin(a * Math.PI / 8) * 9, t[1] + Math.cos(a * Math.PI / 8) * 9]; if (Math.hypot(c[0] - L.x, c[1] - L.y) > 8.5 && !polys.some(Q => G.drin(Q, c[0], c[1]))) q = c; }
        if (q) { su.kippen = 0; an(q, 0); const X = L.ware.find(x => x.n === SUCHT_WARE); if (X.bestand < 5) X.bestand = 5; const r = su.kaufe(E.id); if (!r || r.ok || r.grund !== 'zu_weit') add('HT8', k.nr, E.id + ' Sucht kauft draußen über 8 m: ' + JSON.stringify(r)); } } }
    // HT7 fest
    { const R2 = LT.einrichten(H, E.id, { gen: Gen, waren: L.ware.map((x, i) => ({ n: x.n, i })), mut: MUT }); if (JSON.stringify(R2) !== JSON.stringify(R)) add('HT7', k.nr, E.id + ' zweimal eingerichtet anders'); }
    th.verlasse();
  }
}
console.log('Hinweis: Theke-Läden mit Wand-Ware ohne Kundenplatz (H2a): ' + (nOhneKunde.join(', ') || 'keine') + '; Läden ohne Schließzeit (Fall zu nicht geprüft): ' + nNieZu + '; Grenzfälle 11°: ' + nGrenz + '; Punkte außerhalb (HT8): ' + nWh81);
console.log('HT0 Zählung: ' + nLaden + ' Läden mit Warenwand, ' + nHaken + ' Haken, ' + nKauf + ' Käufe, davon ' + nSucht + ' Zigaretten über die Sucht; ohne Warenwand: ' + nHalle + ' Hallen, ' + nOhneWare + ' ohne Wand-Ware (Dienst), ' + nRaumlos + ' ohne Raum oder ohne Kundenplatz (Hallen, Läden ohne eigenen Raum)');
let rot = 0;
for (const r of ['HT0', 'HT1', 'HT2', 'HT3', 'HT4', 'HT5', 'HT6', 'HT7', 'HT8']) { const b = B[r] || []; if (r === 'HT0' && !nLaden) b.push('keine Läden'); if (b.length) { rot++; console.log(r + ' ROT ' + b.length + ' · ' + b.slice(0, process.argv.includes('--alle') ? 1e9 : 6).join(' · ')); } else console.log(r + ' grün'); }
console.log(rot ? 'ERGEBNIS ROT (' + rot + ' Regeln)' : 'ALLES GRÜN'); process.exit(rot ? 1 : 0);
