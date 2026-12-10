// THE BLOCK – Strang H, H2b3 Prüfung zuerst (Lauf H 18, Auftrag 2026-12-10-0050-h2b3, Bauzettel docs/plan/bauzettel-laden-theke-mh.md Abschnitt H2b3).
// Frage 14 (Kurzstand H) ohne Antwort → Vorschlag nach Vorgabe 4b: Essen macht satt und heilt, Arznei heilt (leben.js), Kleidung wechselt die Kleidung (polizei2.js);
// Bier, Zeitung usw. bleiben „bezahlt und verbraucht“. Bezahlt wird immer über die Wirtschaft (Preis des Zettels, Lager), die Wirkung hält der Kern der Ware.
// Prüft den Kern src/k3/laden_theke.js mit den echten Kernen leben.js und polizei2.js auf denselben Daten wie das Spiel (soll.json, wirtschaft.json, leben-daten.json, geld-orte.json).
// Feste Tabellen unten (LH6: nie aus dem Prüfling).
// Aufruf: node test/k3-laden-wirkung.cjs [--kern <modul>] [--mut <name>] [--nr a,b] [--gegenprobe] [--alle]
//  LW0 jede Ware an der Wand trägt im Zettel die Wirkung der Tabelle (satt / heilt / kleidung / kippen / null); jede Wirkungsart kommt mindestens einmal vor (sonst „nicht geprüft“)
//  LW1 Essen: Kauf geht; Bargeld −Preis, Kasse +Preis, Lager −1; Leben +essen_plus (bis zum Höchstwert), satt bis jetzt + satt_s, Mahlzeiten +1, Ereignis spieler_geheilt (wie: essen)
//  LW2 Essen abgelehnt, wenn satt oder gesund (Regeln von leben.iss): kein Pfennig, kein Lager, Leben und satt gleich
//  LW3 Arznei: Leben +verband_plus, Verbände +1, satt unverändert; gesund → nein, nichts bewegt
//  LW4 Kleidung: neue Kleidung (kleidung ≠ vorher, eigene = kleidung), Zähler +1, Ereignis kleidung_neu; jedes Kleidungsgeschäft mit Store hat das Kleidungsstück an der Wand; in Gewahrsam → nein, nichts bewegt
//  LW5 ohne Wirkung (alle übrigen Waren außer Zigaretten): bezahlt, Leben, satt, Kleidung unverändert
//  LW6 gesperrt (im Auto / Krankenhaus laut leben.darf_handeln): Essen und Arznei nein, nichts bewegt
//  LW7 kein Geld: nein, Leben, satt, Kleidung gleich
//  Fassung 2 (Lauf H 18, zweiter Prüfer 14 Befunde): Leben über Leben3.verknuepfe wie im Spiel (F58); Ereignisdaten (laden, kosten); LW6 auch Gewahrsam, Unterschlupf, Fahrgast;
//  LW4 auch im Auto und im Unterschlupf, und mit Fahndung (Beschreibung bekommt die neue Kleidung, gesehen); LW8 ohne übergebenen Kern: keine Wirkung im Zettel, Kauf nur bezahlt
// --gegenprobe: Mutationen des Kerns (Option mut): wirkungweg, vorbezahlt, verbandessen, kleidungweg, allesessen, ohnesperre – jede muss ihre Regel rot machen.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..'), lies = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const KERN = path.resolve(arg('--kern', path.join(ROOT, 'src/k3/laden_theke.js'))), MUT = arg('--mut', '');
// feste Tabellen (Herkunft: Bauzettel H2b3, Wahlen WH88–WH90; Waren aus daten/wirtschaft.json)
// MH-M Ü3 (Auftrag 2026-12-10-1140-ue3): Waren und Wirkung je Ware aus der einen Tabelle daten/wirtschaft.json „wirkung“ (Daten, nicht der Prüfling – LH6);
// vorher fest: Essen 'Döner oder Mahlzeit' … +10 / 2 h, Kleidung 'Kleidungsstück'
const WT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'daten/wirtschaft.json'), 'utf8')).wirkung || {}, wtn = a => Object.keys(WT).filter(n => WT[n].art === a);
const ESSEN = wtn('essen');
const ARZNEI = wtn('verband'), KLEIDUNG = wtn('kleidung'), SUCHT = ['Schachtel Zigaretten'];
const SOLL = n => ESSEN.includes(n) ? 'satt' : ARZNEI.includes(n) ? 'heilt' : KLEIDUNG.includes(n) ? 'kleidung' : SUCHT.includes(n) ? 'kippen' : null;
const ESSEN_PLUS = 10, VERBAND_PLUS = 25, SATT_S = 7200, TAG = 1440;   // leben.js REGELN (Stand 27.11.), hier fest abgeschrieben
const REGELN = ['LW0', 'LW1', 'LW2', 'LW3', 'LW4', 'LW5', 'LW6', 'LW7', 'LW8'];

if (process.argv.includes('--gegenprobe')) {
  const M = { wirkungweg: 'LW1', ohnedaten: 'LW1', vorbezahlt: 'LW2', verbandessen: 'LW3', kleidungweg: 'LW4', allesessen: 'LW5', ohnesperre: 'LW6', wirkungohnekern: 'LW8' };
  let rot = 0; const z = [];
  for (const m in M) { const r = cp.spawnSync(process.execPath, [__filename, '--kern', KERN, '--mut', m].concat(arg('--nr') ? ['--nr', arg('--nr')] : []), { encoding: 'utf8' });
    const ist = new RegExp(M[m] + ' ROT').test(r.stdout); if (ist) rot++; const auch = (r.stdout.match(/LW\d ROT/g) || []).map(x => x.slice(0, 3)).filter(x => x !== M[m]); z.push(m + ' → ' + M[m] + (ist ? ' rot' : ' GRÜN (Gegenprobe versagt)') + (auch.length ? ' (dazu rot: ' + auch.join(', ') + ')' : '')); }
  console.log(z.join('\n')); console.log('Gegenproben ' + rot + ' von ' + Object.keys(M).length + ' rot'); process.exit(rot === Object.keys(M).length ? 0 : 1);
}

const S = lies('art/karte3/h-innen/soll.json'), WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), LD = lies('art/karte3/leben-daten.json');
S.ladenArt = {}; for (const l of WD.laeden) S.ladenArt[l.id] = l.art;
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), SU = require(path.join(ROOT, 'src/k3/sucht.js'));
const LE = require(path.join(ROOT, 'src/k3/leben.js')), P2 = require(path.join(ROOT, 'src/k3/polizei2.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const Gen = require(path.join(ROOT, 'src/k3/innen_gen.js')).InnenGen.erstelle(S, '');
let LT; try { LT = require(KERN); if (!LT.Theke) throw new Error('Theke fehlt'); } catch (e) { console.log('LW0 ROT Kern fehlt: ' + String(e).slice(0, 160)); for (const r of REGELN.slice(1)) console.log(r + ' ROT (kein Kern)'); console.log('ERGEBNIS ROT'); process.exit(1); }

const kopie = o => JSON.parse(JSON.stringify(o));
const W = new K3.Welt({ saat: 1, uhr: { start: 10 * 3600, tempo: 30 } }), g = new G3.Geld({ orte: kopie(GO) }), wd = kopie(WD), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
let th; const su = new SU.Sucht({ wirtschaft: w, geld: g, laeden: wd, gewahrsam: () => false, unterwegs: () => false, auto: () => false, drin: () => false, im_laden: id => th.im_laden(id) }); su.verbinde(W);
W.spieler = { x: 0, y: 0, blick: 0 };
const be = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); be.verbinde(W);
let imAuto = false; const MB = { fahrt: null };
const P = { fahndung: { stufe: 0, beschreibung: null }, einheiten: [], sicht() {}, einsatz() {}, R: { erkennen_m: 30, nacht: 1 }, nacht: () => false, lage: () => null, frei: () => true };   // Polizei I nur als Hülle (Einheiten setzt LW4 Fahndung)
const q2 = new P2.Polizei2(P, { daten: { klamotten: [] }, geld: g, wuerfel: K3.wuerfel, auto: () => (imAuto ? { id: 'a1', farbe: 0 } : null) }); q2.verbinde(W);
const le = LE.verknuepfe ? LE.verknuepfe({ W, G: g, Q: q2, MB, daten: kopie(LD), im_auto: () => imAuto }) : null;   // wie leben_probe.js (F58)
if (!le) { console.log('LW0 ROT verknuepfe fehlt (leben.js)'); process.exit(1); }
th = new LT.Theke({ gen: Gen, wirtschaft: w, geld: g, sucht: su, betriebe: be, leben: le, polizei2: q2, welt: W, mut: MUT });
const th0 = new LT.Theke({ gen: Gen, wirtschaft: w, geld: g, sucht: su, betriebe: be, welt: W, mut: MUT });   // LW8: ohne Leben und Polizei II
const ohneKern = { satt: 0, kleidung: 0 }; let fahndungGeprueft = 0;
const ev = []; { const m0 = W.ereignisse.melde.bind(W.ereignisse); W.ereignisse.melde = (art, d) => { ev.push(art + ':' + JSON.stringify((d && d.daten) || {})); return m0(art, d); }; }
const bar = () => { const t = g.stand('sp:bar'); return t.s + t.w; }, kasse = L => { const t = g.stand(L.kasse); return t ? t.s + t.w : 0; };
const winkel = (dx, dy) => Math.atan2(dx, dy);
const setzeZeit = (L, offen) => { for (let tag = 0; tag < 7; tag++) for (let h = 0; h < 24; h++) { const mi = h * 60 + 30; if (!!w.offen(L, tag, mi) === offen) { W.uhr.t = tag * TAG * 60 + mi * 60; return true; } } return false; };
let BODEN = 0; const an = (p, blick) => { W.spieler = { x: p[0], y: p[1], blick, boden: BODEN }; };
const B = {}; const add = (r, nr, t) => (B[r] = B[r] || []).push(nr + ': ' + t);
const nurNr = arg('--nr') ? new Set(arg('--nr').split(',').map(Number)) : null;
const gesehen = { satt: 0, heilt: 0, kleidung: 0, kippen: 0, null: 0 }, n = { laden: 0, haken: 0, klamotten: 0 };
const geld = () => g.schoepfe('sp:bar', 1000000, 's', 'entwickler');
geld();

for (const k of S.haeuser) {
  if (!k.laeden || !k.laeden.length) continue; if (nurNr && !nurNr.has(k.nr)) continue;
  let H; try { H = Gen.haus(k.nr); } catch (e) { continue; } if (!H || !H.laeden) continue;
  for (const E of H.laeden) {
    if (!E.verkauf || !E.verkauf.length || !E.kunde || E.vorlage === 'halle') continue;
    const L = w.laeden.get(E.id); if (!L) continue;
    if (!setzeZeit(L, true)) continue;
    const r0 = th.betrete(k.nr, E.id); if (!r0 || !r0.ok) continue;
    const R = th.einrichtung(); n.laden++;
    BODEN = R.y; const ku = R.kunde;
    // LW4 Teil: jedes Kleidungsgeschäft mit Store hat das Kleidungsstück an der Wand
    if (L.ware.some(x => KLEIDUNG.includes(x.n))) { n.klamotten++; if (!R.haken.some(h => KLEIDUNG.includes(h.n))) add('LW4', k.nr, E.id + ' Kleidungsstück hängt nicht an der Wand'); }
    for (const h of R.haken) {
      n.haken++;
      const X = L.ware.find(x => x.n === h.n), i = L.ware.indexOf(X), soll = SOLL(h.n);
      const zeig = () => { an(ku, winkel(h.p[0] - ku[0], h.p[2] - ku[1])); const z = th.zeige(); return z && z.ok && z.ware.n === h.n; };
      if (!zeig()) { add('LW0', k.nr, E.id + ' ' + h.n + ' nicht zeigbar (nicht geprüft)'); continue; }
      const Z = th.zettel(); const ist = Z && Z.werte ? Z.werte.wirkung : undefined;
      gesehen[String(soll)]++;
      if (ist !== soll) add('LW0', k.nr, E.id + ' ' + h.n + ' Wirkung ' + JSON.stringify(ist) + ' statt ' + JSON.stringify(soll));
      if (X.bestand < 3) X.bestand = 3;
      // Grundzustand je Ware
      const neu = () => { le.leben = 50; le.satt_bis = 0; le.krankenhaus = null; le.liegt_bis = 0; imAuto = false; MB.fahrt = null; q2.gewahrsam = null; q2.drin = null; P.einheiten = []; P.fahndung = { stufe: 0, beschreibung: null }; if (bar() < 100000) geld(); };
      const stand = () => ({ b: bar(), k: kasse(L), l: X.bestand, le: le.leben, sa: le.satt_bis, kl: q2.kleidung, m: le.z.mahlzeiten, v: le.z.verbaende, kz: q2.z.kleidung });
      const still = (r, name, q, s0) => { const s1 = stand(); if (q && q.ok) add(r, k.nr, E.id + ' ' + h.n + ' ' + name + ': Kauf ging'); for (const f in s0) if (s0[f] !== s1[f]) { add(r, k.nr, E.id + ' ' + h.n + ' ' + name + ': ' + f + ' ' + s0[f] + ' → ' + s1[f]); break; } };
      if (soll === 'kippen') continue;   // Zigaretten prüft k3-laden-theke.cjs (HT5, über die Sucht)
      // Kauf im Grundzustand
      neu(); zeig(); const p = w.preis(L, i), s0 = stand(); ev.length = 0;
      const r = th.kaufe(), s1 = stand();
      const geldOk = r && r.ok && s0.b - s1.b === p && s1.k - s0.k === p && s0.l - s1.l === 1;
      if (soll === 'satt') {
        if (!geldOk) add('LW1', k.nr, E.id + ' ' + h.n + ' Kauf ' + JSON.stringify(r) + ' Bargeld −' + (s0.b - s1.b) + ' Preis ' + p);
        else { const ESSEN_PLUS = WT[h.n].leben, SATT_S = Math.round(WT[h.n].satt_h * 3600);   // MH-M Ü3: je Ware
          if (s1.le - s0.le !== Math.min(ESSEN_PLUS, 100 - s0.le)) add('LW1', k.nr, E.id + ' ' + h.n + ' Leben +' + (s1.le - s0.le));
          if (s1.sa !== W.uhr.t + SATT_S) add('LW1', k.nr, E.id + ' ' + h.n + ' satt bis ' + s1.sa + ' statt ' + (W.uhr.t + SATT_S));
          if (s1.m - s0.m !== 1) add('LW1', k.nr, E.id + ' ' + h.n + ' Mahlzeiten +' + (s1.m - s0.m));
          if (!ev.some(e => e.startsWith('spieler_geheilt:') && e.includes('"wie":"essen"') && e.includes('"laden":"' + E.id + '"') && e.includes('"kosten":' + p))) add('LW1', k.nr, E.id + ' ' + h.n + ' kein Ereignis spieler_geheilt (essen, laden, kosten)'); }
        // LW2 satt (direkt danach) und gesund
        zeig(); { const t0 = stand(); still('LW2', 'satt', th.kaufe(), t0); }
        neu(); le.leben = 100; zeig(); { const t0 = stand(); still('LW2', 'gesund', th.kaufe(), t0); }
      } else if (soll === 'heilt') {
        if (!geldOk) add('LW3', k.nr, E.id + ' ' + h.n + ' Kauf ' + JSON.stringify(r) + ' Bargeld −' + (s0.b - s1.b) + ' Preis ' + p);
        else { const VERBAND_PLUS = WT[h.n].leben;   // MH-M Ü3
          if (s1.le - s0.le !== VERBAND_PLUS) add('LW3', k.nr, E.id + ' ' + h.n + ' Leben +' + (s1.le - s0.le) + ' statt +' + VERBAND_PLUS);
          if (s1.v - s0.v !== 1) add('LW3', k.nr, E.id + ' ' + h.n + ' Verbände +' + (s1.v - s0.v));
          if (s1.sa !== s0.sa || s1.m !== s0.m) add('LW3', k.nr, E.id + ' ' + h.n + ' Arznei macht satt');
          if (!ev.some(e => e.startsWith('spieler_geheilt:') && e.includes('"wie":"verband"') && e.includes('"laden":"' + E.id + '"') && e.includes('"kosten":' + p))) add('LW3', k.nr, E.id + ' ' + h.n + ' kein Ereignis spieler_geheilt (verband, laden, kosten)'); }
        neu(); le.leben = 100; zeig(); { const t0 = stand(); still('LW3', 'gesund', th.kaufe(), t0); }
      } else if (soll === 'kleidung') {
        if (!geldOk) add('LW4', k.nr, E.id + ' ' + h.n + ' Kauf ' + JSON.stringify(r) + ' Bargeld −' + (s0.b - s1.b) + ' Preis ' + p);
        else { if (s1.kl === s0.kl || q2.eigene !== s1.kl) add('LW4', k.nr, E.id + ' ' + h.n + ' Kleidung ' + s0.kl + ' → ' + s1.kl + ' (eigene ' + q2.eigene + ')');
          if (s1.kz - s0.kz !== 1) add('LW4', k.nr, E.id + ' ' + h.n + ' Zähler Kleidung +' + (s1.kz - s0.kz));
          if (!ev.some(e => e.startsWith('kleidung_neu:') && e.includes('"laden":"' + E.id + '"') && e.includes('"gesehen":false'))) add('LW4', k.nr, E.id + ' ' + h.n + ' kein Ereignis kleidung_neu (laden, gesehen)');
          if (s1.le !== s0.le || s1.sa !== s0.sa) add('LW4', k.nr, E.id + ' ' + h.n + ' Kleidung ändert Leben/satt'); }
        neu(); q2.gewahrsam = { test: 1 }; zeig(); { const t0 = stand(); still('LW4', 'Gewahrsam', th.kaufe(), t0); }
        neu(); imAuto = true; zeig(); { const t0 = stand(); still('LW4', 'im Auto', th.kaufe(), t0); }
        neu(); q2.drin = { art: 'unterschlupf' }; zeig(); { const t0 = stand(); still('LW4', 'Unterschlupf', th.kaufe(), t0); }
        // Fahndung: eine Streife sieht die Figur und die Beschreibung passt → die neue Kleidung kommt in die Beschreibung, Ereignis gesehen
        if (!fahndungGeprueft) { neu(); const u = { id: 'u1', zustand: 'streife' }; P.einheiten = [u]; P.lage = () => ({ x: W.spieler.x + 5, y: W.spieler.y }); P.fahndung = { stufe: 1, beschreibung: { kleidung: q2.kleidung, auto: null } };
          zeig(); ev.length = 0; const q = th.kaufe(); fahndungGeprueft++;
          if (!q || !q.ok || P.fahndung.beschreibung.kleidung !== q2.kleidung || !ev.some(e => e.startsWith('kleidung_neu:') && e.includes('"gesehen":true'))) add('LW4', k.nr, E.id + ' Fahndung: Beschreibung ' + JSON.stringify(P.fahndung.beschreibung) + ' Kleidung ' + q2.kleidung + ' Kauf ' + JSON.stringify(q && q.ok));
          P.lage = () => null; }
      } else {
        if (!geldOk) add('LW5', k.nr, E.id + ' ' + h.n + ' Kauf ' + JSON.stringify(r) + ' Bargeld −' + (s0.b - s1.b) + ' Preis ' + p);
        else if (s1.le !== s0.le || s1.sa !== s0.sa || s1.kl !== s0.kl || s1.m !== s0.m || s1.v !== s0.v) add('LW5', k.nr, E.id + ' ' + h.n + ' ohne Wirkung, aber Leben/satt/Kleidung geändert');
      }
      // LW6 gesperrt (nur Waren, die leben.js hält)
      if (soll === 'satt' || soll === 'heilt') {
        neu(); imAuto = true; zeig(); { const t0 = stand(); still('LW6', 'im Auto', th.kaufe(), t0); }
        neu(); le.krankenhaus = { seit: 0, bis: W.uhr.t + 3600, ort: { x: W.spieler.x, y: W.spieler.y } }; zeig(); { const t0 = stand(); still('LW6', 'Krankenhaus', th.kaufe(), t0); }
        neu(); q2.gewahrsam = { test: 1 }; zeig(); { const t0 = stand(); still('LW6', 'Gewahrsam', th.kaufe(), t0); }
        neu(); q2.drin = { art: 'unterschlupf' }; zeig(); { const t0 = stand(); still('LW6', 'Unterschlupf', th.kaufe(), t0); }
        neu(); MB.fahrt = { test: 1 }; zeig(); { const t0 = stand(); still('LW6', 'Fahrgast', th.kaufe(), t0); }
      }
      // LW7 kein Geld
      neu(); { const rest = bar(); if (rest > 0) g.vernichte('sp:bar', rest, 'entwickler'); zeig(); const t0 = stand(); still('LW7', 'kein Geld', th.kaufe(), t0); geld(); }
      neu(); th.zeige_weg();
      // LW8 ohne übergebenen Kern (je Wirkungsart die ersten drei Haken): Zettel ohne Wirkung, Kauf bezahlt, keine Wirkung
      if ((soll === 'satt' || soll === 'heilt' || soll === 'kleidung') && ohneKern[soll === 'kleidung' ? 'kleidung' : 'satt']++ < 3) {
        neu(); const r1 = th0.betrete(k.nr, E.id); an(ku, winkel(h.p[0] - ku[0], h.p[2] - ku[1])); const z0 = r1 && r1.ok ? th0.zeige() : null;
        if (!z0 || !z0.ok) add('LW8', k.nr, E.id + ' ' + h.n + ' ohne Kern nicht zeigbar (nicht geprüft)');
        else { const Z0 = th0.zettel(); if (Z0.werte.wirkung !== null) add('LW8', k.nr, E.id + ' ' + h.n + ' ohne Kern Wirkung im Zettel ' + JSON.stringify(Z0.werte.wirkung));
          const t0 = stand(), q = th0.kaufe(), t1 = stand(); if (!q || !q.ok) add('LW8', k.nr, E.id + ' ' + h.n + ' ohne Kern kein Kauf ' + JSON.stringify(q));
          else if (t1.le !== t0.le || t1.sa !== t0.sa || t1.kl !== t0.kl) add('LW8', k.nr, E.id + ' ' + h.n + ' ohne Kern trotzdem Wirkung'); }
        th0.verlasse(); th.betrete(k.nr, E.id);
      }
    }
    th.verlasse();
  }
}
for (const a of ['satt', 'heilt', 'kleidung', 'null']) if (!gesehen[a] && !nurNr) add('LW0', '-', 'Wirkung ' + a + ' an keiner Wand gefunden (nicht geprüft)');
if (!n.klamotten && !nurNr) add('LW4', '-', 'kein Kleidungsgeschäft mit Store (nicht geprüft)');
if (!fahndungGeprueft && !nurNr) add('LW4', '-', 'Fahndung nicht geprüft');
if ((!ohneKern.satt || !ohneKern.kleidung) && !nurNr) add('LW8', '-', 'ohne Kern nicht geprüft');
console.log('Läden mit Store ' + n.laden + ', Haken ' + n.haken + ', Kleidungsgeschäfte ' + n.klamotten + ' · Wirkung satt ' + gesehen.satt + ', heilt ' + gesehen.heilt + ', kleidung ' + gesehen.kleidung + ', kippen ' + gesehen.kippen + ', ohne ' + gesehen.null + (MUT ? ' · Mutation ' + MUT : ''));
let rot = 0;
for (const r of REGELN) { const b = B[r] || []; if (b.length) { rot++; console.log(r + ' ROT ' + b.length + ' · ' + b.slice(0, process.argv.includes('--alle') ? 1e9 : 6).join(' · ')); } else console.log(r + ' grün'); }
console.log(rot ? 'ERGEBNIS ROT (' + rot + ' Regeln)' : 'ALLES GRÜN');
process.exit(rot ? 1 : 0);
