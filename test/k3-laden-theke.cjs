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
//  HT7 fest: zweimal eingerichtet gleich; Zustand als JSON und zurück gibt denselben Zettel
// --gegenprobe: Mutationen des Kerns (Option mut): hakenvorn, ohnewand, zeigweit, kaufzu, kaufdoppelt, verkaeuferstarr, ohnesucht – jede muss ihre Regel rot machen.
const fs = require('fs'), path = require('path'), cp = require('child_process'), G = require('./lib/h0-geo.cjs');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..'), lies = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const KERN = path.resolve(arg('--kern', path.join(ROOT, 'src/k3/laden_theke.js'))), MUT = arg('--mut', '');
// feste Tabellen (Herkunft: Bauzettel WH78, WH80)
const NICHT_AN_DER_WAND = ['Kleidungsstück'];            // Besitzer polizei2.js, noch nicht angeschlossen (H2b3)
const SUCHT_WARE = 'Schachtel Zigaretten';               // Besitzer sucht.js
const H_MIN = 1.0, H_MAX = 2.0, ABST = 0.35, AUGE = 1.6, WINKEL_DANEBEN = 30 * Math.PI / 180, TAG = 1440;

if (process.argv.includes('--gegenprobe')) {
  const M = { hakenvorn: 'HT2', ohnewand: 'HT2', zeigweit: 'HT4', kaufzu: 'HT5', kaufdoppelt: 'HT5', verkaeuferstarr: 'HT6', ohnesucht: 'HT5' };
  let rot = 0; const z = [];
  for (const m in M) { const r = cp.spawnSync(process.execPath, [__filename, '--kern', KERN, '--mut', m].concat(arg('--nr') ? ['--nr', arg('--nr')] : []), { encoding: 'utf8' });
    const ist = new RegExp(M[m] + ' ROT').test(r.stdout); if (ist) rot++; z.push(m + ' → ' + M[m] + (ist ? ' rot' : ' GRÜN (Gegenprobe versagt)')); }
  console.log(z.join('\n')); console.log('Gegenproben ' + rot + ' von ' + Object.keys(M).length + ' rot'); process.exit(rot === Object.keys(M).length ? 0 : 1);
}

const S = lies('art/karte3/h-innen/soll.json'), WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
S.ladenArt = {}; for (const l of WD.laeden) S.ladenArt[l.id] = l.art;
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), SU = require(path.join(ROOT, 'src/k3/sucht.js'));
const Gen = require(path.join(ROOT, 'src/k3/innen_gen.js')).InnenGen.erstelle(S, '');
let LT; try { LT = require(KERN); if (!LT.Theke || !LT.einrichten) throw new Error('Theke/einrichten fehlen'); } catch (e) { console.log('HT0 ROT Kern fehlt: ' + String(e).slice(0, 160)); for (const r of ['HT1', 'HT2', 'HT3', 'HT4', 'HT5', 'HT6', 'HT7']) console.log(r + ' ROT (kein Kern)'); console.log('ERGEBNIS ROT'); process.exit(1); }

const kopie = o => JSON.parse(JSON.stringify(o));
const W = new K3.Welt({ saat: 1, uhr: { start: 10 * 3600, tempo: 30 } }), g = new G3.Geld({ orte: kopie(GO) }), wd = kopie(WD), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
let th; const su = new SU.Sucht({ wirtschaft: w, geld: g, laeden: wd, gewahrsam: () => false, unterwegs: () => false, auto: () => false, drin: () => false, im_laden: id => th.im_laden(id) }); su.verbinde(W);   // im_laden so verdrahtet wie in der Welt (WH81)
W.spieler = { x: 0, y: 0, blick: 0 };
th = new LT.Theke({ gen: Gen, wirtschaft: w, geld: g, sucht: su, welt: W, mut: MUT });
const bar = () => { const t = g.stand('sp:bar'); return t.s + t.w; }, kasse = L => { const t = g.stand(L.kasse); return t ? t.s + t.w : 0; };
const vorn = b => [Math.sin(b), Math.cos(b)], winkel = (dx, dy) => Math.atan2(dx, dy);
const wdiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
const setzeZeit = (L, offen) => { for (let tag = 0; tag < 7; tag++) for (let h = 0; h < 24; h++) { const mi = h * 60 + 30; if (!!w.offen(L, tag, mi) === offen) { W.uhr.t = tag * TAG * 60 + mi * 60; return true; } } return false; };
const an = (p, blick) => { W.spieler = { x: p[0], y: p[1], blick }; };

const B = {}; const add = (r, nr, t) => (B[r] = B[r] || []).push(nr + ': ' + t);
const nurNr = arg('--nr') ? new Set(arg('--nr').split(',').map(Number)) : null;
let nLaden = 0, nHaken = 0, nKauf = 0, nSucht = 0, nOhneWare = 0, nHalle = 0, nRaumlos = 0;
for (const k of S.haeuser) {
  if (!k.laeden || !k.laeden.length) continue; if (nurNr && !nurNr.has(k.nr)) continue;
  let H; try { H = Gen.haus(k.nr); } catch (e) { continue; } if (!H || !H.laeden) continue;
  for (const E of H.laeden) {
    if (!E.verkauf || !E.verkauf.length || !E.kunde) { nRaumlos++; continue; }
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
    const ku = E.kunde, ve = E.verkaeufer, d0 = [ve[0] - ku[0], ve[1] - ku[1]], dl = Math.hypot(d0[0], d0[1]) || 1, dir = [d0[0] / dl, d0[1] / dl];
    const tm = tres ? tres.poly.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]) : [(ku[0] + ve[0]) / 2, (ku[1] + ve[1]) / 2];
    const polys = E.verkauf.map(id => H.raeume.find(r => r.id === id)).filter(Boolean).map(r => r.poly);
    for (const h of R.haken) {
      const p = h.p, t = (p[0] - tm[0]) * dir[0] + (p[2] - tm[1]) * dir[1], hoehe = p[1] - y0;
      if (!(t > 0)) add('HT2', k.nr, E.id + ' ' + h.n + ' auf der Kundenseite (t ' + t.toFixed(2) + ')');
      if (!polys.some(P => G.drin(P, p[0], p[2]) || G.randAbst(P, p[0], p[2]) < 0.06)) add('HT2', k.nr, E.id + ' ' + h.n + ' nicht über dem Verkaufsraum');
      if (h.wand === 'tresen') { if (!tres || Math.abs(p[1] - tres.y1) > 0.1) add('HT2', k.nr, E.id + ' ' + h.n + ' Auslage nicht auf Tresenhöhe'); }
      else { if (!(hoehe >= H_MIN - 1e-6 && hoehe <= H_MAX + 1e-6)) add('HT2', k.nr, E.id + ' ' + h.n + ' Höhe ' + hoehe.toFixed(2));
        const q = [p[0] + dir[0] * 0.12, p[2] + dir[1] * 0.12]; if (Gen.frei(k.nr, q[0], q[1], y0, 0.02)) add('HT2', k.nr, E.id + ' ' + h.n + ' hängt nicht an einer Wand (0,12 m dahinter frei)'); }
    }
    for (let i = 0; i < R.haken.length; i++) for (let j = i + 1; j < R.haken.length; j++) { const a = R.haken[i].p, b = R.haken[j].p; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < ABST) add('HT2', k.nr, E.id + ' Haken zu nah ' + R.haken[i].n + '/' + R.haken[j].n); }
    // HT3
    for (const h of R.haken) if (!Gen.strahl(k.nr, [ku[0], y0 + AUGE, ku[1]], h.p)) add('HT3', k.nr, E.id + ' ' + h.n + ' vom Kunden nicht zu sehen');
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
      const Z = th.zettel(); if (!Z || !Z.werte || !Z.bild || Z.text !== h.n) add('HT4', k.nr, E.id + ' Zettel ' + JSON.stringify(Z).slice(0, 100));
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
      th.schritt(0.1);
      // nein-Fälle: nichts bewegt
      const still = (name, fn, vorher) => { const b1 = bar(), k1 = kasse(L), l1 = X.bestand; if (vorher) vorher(); const q = fn(); if (q && q.ok) add('HT5', k.nr, E.id + ' ' + h.n + ' ' + name + ': Kauf ging'); if (bar() !== b1 || kasse(L) !== k1 || X.bestand !== l1) add('HT5', k.nr, E.id + ' ' + h.n + ' ' + name + ': etwas bewegt'); };
      if (h.n === SUCHT_WARE) su.kippen = 0;
      th.zeige_weg(); still('ohne Zettel', () => th.kaufe());
      an(ku, b); th.zeige(); const lv = X.bestand; X.bestand = 0; still('leer', () => th.kaufe()); X.bestand = lv;
      { const rest = bar(); if (rest > 0) g.vernichte('sp:bar', rest, 'entwickler'); an(ku, b); th.zeige(); still('kein Geld', () => th.kaufe()); g.schoepfe('sp:bar', 1000000, 's', 'entwickler'); }
      th.zeige_weg();
    }
    // HT4 daneben: 30° neben jedem Haken
    for (const h of R.haken) { const b = winkel(h.p[0] - ku[0], h.p[2] - ku[1]);
      for (const s of [1, -1]) { const bb = b + s * WINKEL_DANEBEN; if (R.haken.some(q => wdiff(winkel(q.p[0] - ku[0], q.p[2] - ku[1]), bb) < WINKEL_DANEBEN / 2)) continue; an(ku, bb); const z = th.zeige(); if (z && z.ok) add('HT4', k.nr, E.id + ' 30° neben ' + h.n + ' zeigt ' + (z.ware && z.ware.n)); th.zeige_weg(); } }
    // HT4 Verkäuferseite
    { const h = R.haken[0]; an(ve, winkel(h.p[0] - ve[0], h.p[2] - ve[1])); const z = th.zeige(); if (z && z.ok) add('HT4', k.nr, E.id + ' vom Verkäuferplatz gezeigt'); th.zeige_weg(); }
    // HT5 zu, HT6 zu
    if (setzeZeit(L, false)) { th.schritt(0.1); const V = th.verkaeufer(); if (V && V.da) add('HT6', k.nr, E.id + ' Verkäufer da, obwohl zu');
      const h = R.haken[0]; an(ku, winkel(h.p[0] - ku[0], h.p[2] - ku[1])); const z = th.zeige(); const b1 = bar(); const q = z && z.ok ? th.kaufe() : null; if (q && q.ok) add('HT5', k.nr, E.id + ' Kauf, obwohl zu'); if (bar() !== b1) add('HT5', k.nr, E.id + ' zu: Geld bewegt'); th.zeige_weg(); }
    // HT7 fest
    { const R2 = LT.einrichten(H, E.id, { gen: Gen, waren: L.ware.map((x, i) => ({ n: x.n, i })), mut: MUT }); if (JSON.stringify(R2) !== JSON.stringify(R)) add('HT7', k.nr, E.id + ' zweimal eingerichtet anders'); }
    th.verlasse();
  }
}
console.log('HT0 Zählung: ' + nLaden + ' Läden mit Warenwand, ' + nHaken + ' Haken, ' + nKauf + ' Käufe, davon ' + nSucht + ' Zigaretten über die Sucht; ohne Warenwand: ' + nHalle + ' Hallen, ' + nOhneWare + ' ohne Wand-Ware (Dienst), ' + nRaumlos + ' ohne Raum oder ohne Kundenplatz (Hallen, Läden ohne eigenen Raum)');
let rot = 0;
for (const r of ['HT0', 'HT1', 'HT2', 'HT3', 'HT4', 'HT5', 'HT6', 'HT7']) { const b = B[r] || []; if (r === 'HT0' && !nLaden) b.push('keine Läden'); if (b.length) { rot++; console.log(r + ' ROT ' + b.length + ' · ' + b.slice(0, process.argv.includes('--alle') ? 1e9 : 6).join(' · ')); } else console.log(r + ' grün'); }
console.log(rot ? 'ERGEBNIS ROT (' + rot + ' Regeln)' : 'ALLES GRÜN'); process.exit(rot ? 1 : 0);
