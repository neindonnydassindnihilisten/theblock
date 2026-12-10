// THE BLOCK – Prüfung „eine Preis- und Wirkungstabelle“ (Strang M, Paket Ü3; Auftrag 2026-12-10-1140-ue3; Bauzettel docs/plan/bauzettel-waren-mh.md).
// Vor dem Bau geschrieben (F27). Soll aus daten/wirtschaft.json (Tabelle), nie aus dem Prüfling (LH6). Läuft auf denselben Daten wie das Spiel
// (soll.json, art/karte3/wirtschaft.json, leben-daten.json, polizei2-daten.json, geld-orte.json) mit den echten Kernen.
//  WA1 jede Ware mit Wirkung, die es auch als Aktion gibt (Essen am Imbiss, Verband in der Apotheke, Kleidung im Kleidungsladen): Theke und Aktion
//      buchen im selben Ausgangszustand dasselbe (Bargeld, Kasse, Lager, Leben, satt, Kleidung neu)
//  WA2 die Wirkung kommt aus der Tabelle: Leben + tabelle.leben (bis 100), satt bis jetzt + satt_h; Kleidung wechselt
//  WA3 je Ware ein Eintrag: keine Sammelnamen; jede Ware der Wirkungstabelle steht in einem Laden; Essen nicht alle gleich; Kleidungsläden mehr als ein Stück
//  WA4 die Aktion geht über die Wirtschaft: Lager −1, Kasse + Preis der Wirtschaft
//  WA5 Machbar sagt dasselbe wie der Kauf (Geld da / kein Geld / satt / gesund)
// Aufruf: node test/k3-waren.cjs [--gegenprobe] [--mut <name>]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..'), lies = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')), MUT = arg('--mut', '');
const REGELN = ['WA1', 'WA2', 'WA3', 'WA4', 'WA5'];

if (process.argv.includes('--gegenprobe')) {
  const G = { machbarzaehlt: 'WA5', festpreis: 'WA1', wirkungfest: 'WA2', thekeohnedaten: 'WA1', aktionvorbei: 'WA4', machbarfest: 'WA5', sammel: 'WA3' };
  let rot = 0; const z = [];
  for (const m in G) { const r = cp.spawnSync(process.execPath, [__filename, '--mut', m], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const ist = new RegExp(G[m] + ' ROT').test(r.stdout); if (ist) rot++; z.push(m + ' → ' + G[m] + (ist ? ' rot' : ' GRÜN (Gegenprobe versagt)')); }
  console.log(z.join('\n')); console.log('Gegenproben ' + rot + ' von ' + Object.keys(G).length + ' rot'); process.exit(rot === Object.keys(G).length ? 0 : 1);
}

const S = lies('art/karte3/h-innen/soll.json'), WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const LD = lies('art/karte3/leben-daten.json'), P2D = lies('art/karte3/polizei2-daten.json');
if (MUT === 'sammel') TAB.arten.klamotten.waren = [['Kleidungsstück', 49, 1]];
S.ladenArt = {}; for (const l of WD.laeden) S.ladenArt[l.id] = l.art;
const req = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const K3 = req('fundament'), G3 = req('geld'), W3 = req('wirtschaft'), SU = req('sucht'), LE = req('leben'), P2 = req('polizei2'), B3 = req('betriebe'), LT = req('laden_theke');
const AK = req('aktionen'), MB = req('machbar');
let WR = null; try { WR = req('waren'); } catch (e) { WR = null; }
const Gen = req('innen_gen').InnenGen.erstelle(S, '');
const B = {}; const add = (r, t) => (B[r] = B[r] || []).push(t);
const kopie = o => JSON.parse(JSON.stringify(o));

// ---------- Gegenproben (zur Laufzeit) ----------
const HJ = new Map(AK.HANDLUNGEN.map(x => [x.id, x]));
if (MUT === 'festpreis') { HJ.get('kleidung_kaufen').tue = T => T.Q.kaufe_kleidung(); HJ.get('essen').tue = T => T.L.iss(); HJ.get('verband').tue = T => T.L.kaufe_verband(); }
if (MUT === 'aktionvorbei') { HJ.get('essen').tue = T => T.L.iss(); HJ.get('verband').tue = T => T.L.kaufe_verband(); }
if (MUT === 'machbarfest') { MB.M.essen = () => null; MB.M.kleidung_kaufen = () => null; MB.M.verband = () => null; }

// ---------- Welt wie im Spiel (Node) ----------
const W = new K3.Welt({ saat: 1, uhr: { start: 10 * 3600, tempo: 30 } }), g = new G3.Geld({ orte: kopie(GO) }), wd = kopie(WD), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
let th; const su = new SU.Sucht({ wirtschaft: w, geld: g, laeden: wd, gewahrsam: () => false, unterwegs: () => false, auto: () => false, drin: () => false, im_laden: id => th.im_laden(id) }); su.verbinde(W);
W.spieler = { x: 0, y: 0, blick: 0 };
const be = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); be.verbinde(W);
const MBf = { fahrt: null };
const P = { fahndung: { stufe: 0, beschreibung: null }, einheiten: [], sicht() {}, einsatz() {}, R: { erkennen_m: 30, nacht: 1 }, nacht: () => false, lage: () => null, frei: () => true };
const q2 = new P2.Polizei2(P, { daten: kopie(P2D), geld: g, wuerfel: K3.wuerfel, auto: () => null }); q2.verbinde(W);
const le = LE.verknuepfe({ W, G: g, Q: q2, MB: MBf, Wi: w, daten: kopie(LD), im_auto: () => false });
if (MUT === 'wirkungfest') { const f = le.ware_wirkt.bind(le); le.ware_wirkt = (art, d) => f(art, d ? { laden: d.laden, kosten: d.kosten } : d); }   // Wirkung fest (Regeln) statt aus der Tabelle
if (MUT === 'machbarzaehlt') { const f = le.ware_darf_frage.bind(le); le.ware_darf_frage = a => { const g = f(a); if (g) le.z.abgewiesen++; return g; }; }   // machbar mit Zähler (Nebenwirkung)
th = new LT.Theke({ gen: Gen, wirtschaft: w, geld: g, sucht: su, betriebe: be, leben: le, polizei2: q2, welt: W, mut: MUT === 'thekeohnedaten' ? 'ohnedaten' : '' });
const T = { W, G: g, Wi: w, L: le, Q: q2, Su: su, Be: be, auto: null };

const bar = () => { const t = g.stand('sp:bar'); return t.s + t.w; }, kasse = L => { const t = g.stand(L.kasse); return t ? t.s + t.w : 0; };
const setzeBar = pf => { const r = bar(); if (r > 0) g.vernichte('sp:bar', r, 'entwickler'); if (pf > 0) g.schoepfe('sp:bar', pf, 's', 'entwickler'); };
const TAGM = 1440;
const setzeZeit = L => { for (let tag = 0; tag < 7; tag++) for (let h = 0; h < 24; h++) { const mi = h * 60 + 30; if (w.offen(L, tag, mi)) { W.uhr.t = tag * TAGM * 60 + mi * 60; return true; } } return false; };
const winkel = (dx, dy) => Math.atan2(dx, dy);
const AKT = { essen: 'essen', verband: 'verband', kleidung: 'kleidung_kaufen' };
const ORTE = { essen: new Set(LD.essen.map(l => l.id)), verband: new Set(LD.apotheken.map(l => l.id)), kleidung: new Set(P2D.klamotten.map(l => l.id)) };
const WT = TAB.wirkung || {};

// ---------- WA3: Tabelle ----------
const alleWaren = new Map(); for (const [art, A] of Object.entries(TAB.arten)) for (const x of A.waren || []) { if (!alleWaren.has(x[0])) alleWaren.set(x[0], []); alleWaren.get(x[0]).push(art); }
for (const n of ['Kleidungsstück', 'Döner oder Mahlzeit']) if (alleWaren.has(n)) add('WA3', 'Sammelname „' + n + '“ noch in ' + alleWaren.get(n).join(','));
if (!Object.keys(WT).length) add('WA3', 'Tabelle daten/wirtschaft.json hat keinen Block „wirkung“');
for (const n of Object.keys(WT)) if (!alleWaren.has(n)) add('WA3', 'Wirkung für „' + n + '“, aber kein Laden führt die Ware');
const essenWerte = new Set(Object.values(WT).filter(x => x.art === 'essen').map(x => x.leben + '/' + x.satt_h)); if (essenWerte.size < 2) add('WA3', 'alle Essen gleich (' + [...essenWerte].join(',') + ')');
const kl = (TAB.arten.klamotten.waren || []).filter(x => WT[x[0]] && WT[x[0]].art === 'kleidung'); if (kl.length < 2) add('WA3', 'Kleidungsladen führt ' + kl.length + ' Stück mit Wirkung');

// ---------- WA1/WA2/WA4/WA5 je Laden mit Store und Aktionsort ----------
const n = { geprueft: 0, essen: 0, verband: 0, kleidung: 0, machbar: 0 };
const fertig = new Set();
const neu = () => { le.leben = 50; le.satt_bis = 0; le.krankenhaus = null; le.liegt_bis = 0; MBf.fahrt = null; q2.gewahrsam = null; q2.drin = null; setzeBar(1000000); };
const stand = (L, X) => ({ b: bar(), k: kasse(L), l: X.bestand, le: le.leben, sa: le.satt_bis - W.uhr.t, kl: q2.z.kleidung });
const J2 = () => JSON.stringify([le.z, q2.z, w.z]);   // Zähler der Kerne: machbar darf nichts zählen (LM51)
const diff = (a, b) => { const d = {}; for (const f in a) d[f] = b[f] - a[f]; d.sa = b.sa; return d; };
for (const k of S.haeuser) {
  if (!k.laeden || !k.laeden.length) continue;
  let H; try { H = Gen.haus(k.nr); } catch (e) { continue; } if (!H || !H.laeden) continue;
  for (const E of H.laeden) {
    if (!E.verkauf || !E.verkauf.length || !E.kunde || E.vorlage === 'halle') continue;
    const L = w.laeden.get(E.id); if (!L) continue;
    const arten = ['essen', 'verband', 'kleidung'].filter(a => ORTE[a].has(E.id)); if (!arten.length) continue;
    if (!setzeZeit(L)) continue;
    const r0 = th.betrete(k.nr, E.id); if (!r0 || !r0.ok) continue;
    const R = th.einrichtung(), ku = R.kunde;
    for (const h of R.haken) {
      const X = L.ware.find(x => x.n === h.n), i = L.ware.indexOf(X);
      // Soll-Art aus der Tabelle; ohne Tabelle aus der Aktion des Ortes (dann WA2 rot)
      const art = WT[h.n] ? WT[h.n].art : arten[0] === 'kleidung' ? 'kleidung' : arten[0] === 'verband' && /Arznei/.test(h.n) ? 'verband' : arten[0] === 'essen' && !/Cola/.test(h.n) ? 'essen' : null;
      if (!art || !arten.includes(art)) continue;
      fertig.add(h.n); n[art]++; n.geprueft++;   // alle Läden mit Store, alle Waren
      W.spieler = { x: ku[0], y: ku[1], blick: winkel(h.p[0] - ku[0], h.p[2] - ku[1]), boden: R.y };
      const zeig = () => { const z = th.zeige(); return z && z.ok && z.ware.n === h.n; };
      // Theke
      X.bestand = 5; neu(); if (!zeig()) { add('WA1', E.id + ' ' + h.n + ' nicht zeigbar (nicht geprüft)'); continue; }
      const p = w.preis(L, i), a0 = stand(L, X), rT = th.kaufe(), dT = diff(a0, stand(L, X));
      // Aktion: derselbe Ausgangszustand
      const PKT = (art === 'kleidung' ? P2D.klamotten : art === 'essen' ? LD.essen : LD.apotheken).find(o => o.id === E.id), amPunkt = () => { W.spieler = { x: PKT.x, y: PKT.y, blick: 0 }; }, anTheke = () => { W.spieler = { x: ku[0], y: ku[1], blick: winkel(h.p[0] - ku[0], h.p[2] - ku[1]), boden: R.y }; };
      amPunkt(); X.bestand = 5; neu(); const b0 = stand(L, X); let rA;
      try { rA = HJ.get(AKT[art]).tue(T, E.id, h.n); } catch (e) { rA = { ok: false, grund: 'wirft: ' + String(e).slice(0, 80) }; }
      const dA = diff(b0, stand(L, X));
      const s = JSON.stringify;
      if (!rT || !rT.ok) add('WA1', E.id + ' ' + h.n + ' Theke kauft nicht ' + s(rT));
      if (!rA || !rA.ok) add('WA1', E.id + ' ' + h.n + ' Aktion kauft nicht ' + s(rA));
      if (s(dT) !== s(dA)) add('WA1', E.id + ' ' + h.n + ' Theke ' + s(dT) + ' ≠ Aktion ' + s(dA));
      // WA2: Soll aus der Tabelle
      const t = WT[h.n];
      for (const [wo, d] of [['Theke', dT], ['Aktion', dA]]) {
        if (!t) { add('WA2', E.id + ' ' + h.n + ' keine Wirkung in der Tabelle'); break; }
        if (art === 'essen' && (d.le !== Math.min(t.leben, 50) || d.sa !== Math.round(t.satt_h * 3600))) add('WA2', E.id + ' ' + h.n + ' ' + wo + ' Leben +' + d.le + ' satt ' + d.sa + ' statt +' + t.leben + ' / ' + t.satt_h * 3600);
        if (art === 'verband' && d.le !== Math.min(t.leben, 50)) add('WA2', E.id + ' ' + h.n + ' ' + wo + ' Leben +' + d.le + ' statt +' + t.leben);
        if (art === 'kleidung' && d.kl !== 1) add('WA2', E.id + ' ' + h.n + ' ' + wo + ' Kleidung nicht gewechselt');
      }
      // WA1 Standardweg (Taste E, ohne Auswahl): erste Ware der Wirkungsart mit Lager – Soll aus Tabelle und Lager (zweiter Prüfer Befund 6)
      { neu(); for (const x of L.ware) if (x !== X) x.bestand = Math.max(x.bestand, 0); const sollN = (L.ware.find(x => WT[x.n] && WT[x.n].art === art && x.bestand > 0) || {}).n;
        const q = HJ.get(AKT[art]).tue(T, E.id); if (!q || !q.ok || q.ware !== sollN) add('WA1', E.id + ' ohne Auswahl ' + JSON.stringify(q && (q.ware || q.grund)) + ' statt ' + sollN); }
      // WA4
      if (rA && rA.ok && (dA.l !== -1 || dA.k !== p || dA.b !== -p)) add('WA4', E.id + ' ' + h.n + ' Aktion Lager ' + dA.l + ' Kasse +' + dA.k + ' Bargeld ' + dA.b + ' (Preis ' + p + ')');
      // WA5: machbar = Kauf, in vier Lagen
      const lagen = [['Geld', () => {}], ['kein Geld', () => setzeBar(Math.max(0, p - 1))], ['satt', () => { le.satt_bis = W.uhr.t + 3600; }], ['gesund', () => { le.leben = 100; }],
        ['leer', () => { X.bestand = 0; }], ['Gewahrsam', () => { q2.gewahrsam = { test: 1 }; }], ['Fahrgast', () => { MBf.fahrt = { test: 1 }; }], ['weit weg', () => { W.spieler = { x: PKT.x + 30, y: PKT.y, blick: 0 }; }]];   // zweiter Prüfer Ü3 Befund 5
      for (const [nm, f] of lagen) {
        X.bestand = 5; neu(); amPunkt(); f(); const z0 = J2(), m = MB.warum_nicht(T, AKT[art], E.id, h.n); if (J2() !== z0) add('WA5', E.id + ' ' + h.n + ' ' + nm + ': machbar ändert Zähler ' + z0 + ' → ' + J2()); let r; try { r = HJ.get(AKT[art]).tue(T, E.id, h.n); } catch (e) { r = { ok: false }; }
        n.machbar++; if ((m === null) !== !!(r && r.ok)) add('WA5', E.id + ' ' + h.n + ' ' + nm + ': machbar ' + s(m) + ', Kauf ' + s(r && (r.ok || r.grund)));
      }
    }
    th.verlasse();
  }
}
for (const x of Object.keys(WT)) if (Object.values(ORTE).some(o => [...o].some(id => { const L = w.laeden.get(id); return L && L.ware.some(v => v.n === x); })) && !fertig.has(x)) add('WA1', 'nicht geprüft: ' + x + ' (an keinem Store mit Aktion erreicht)');
if (!n.essen || !n.verband || !n.kleidung) add('WA1', 'nicht geprüft: Essen ' + n.essen + ', Verband ' + n.verband + ', Kleidung ' + n.kleidung);
console.log('Kern waren.js: ' + (WR ? 'da' : 'fehlt') + ' · geprüft: ' + JSON.stringify(n) + ' · Waren: ' + [...fertig].join(', ') + (MUT ? ' · Gegenprobe ' + MUT : ''));
let gruen = 0;
for (const r of REGELN) { const b = B[r] || []; if (b.length) { console.log(r + ' ROT (' + b.length + ')'); for (const x of b.slice(0, 6)) console.log('   ' + x); } else { console.log(r + ' grün'); gruen++; } }
console.log('ERGEBNIS: ' + gruen + ' von ' + REGELN.length + ' grün');
process.exit(gruen === REGELN.length ? 0 : 1);
