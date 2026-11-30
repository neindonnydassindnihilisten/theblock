// THE BLOCK – Messung Kaufkraft (AUSBAU-D, Spur D Stadtdesign, Paket D3; Bauzettel docs/plan/bauzettel-lebensmittel-ab.md).
// Liest nur: lässt den Kern Wirtschaft I (src/k3/wirtschaft.js, unverändert) wie im Langlauf seines Bauzettels 91 Spieltage auf den Daten des Spiels laufen
// (art/karte3/wirtschaft.json, daten/wirtschaft.json, art/karte3/geld-orte.json) und zählt, wie viel Kaufkraft über die Kapazität der Läden hinaus nach
// auswärts geht – je Laden-Gruppe und je Viertel (Zähler je Laden: Nachfrage über kap_tag_pf, wie wirtschaft.js Z. 149).
// Aufruf: node tools/karte3/mess_kaufkraft_d.cjs [tage=91] [--json aus.json]
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js'));
const lies = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const tage = +(process.argv.find(a => /^\d+$/.test(a)) || 91);
const W = new K3.Welt({ saat: 7, uhr: { start: 0, tempo: 60 * 30 } }), g = new G3.Geld({ orte: GO }), w = new W3.Wirtschaft({ daten: WD, tabellen: TAB, geld: g });
W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
// Zähler je Laden: Nachfrage über der Kapazität (dieselbe Bedingung wie im Kern, von außen gemessen vor jedem Tagesabschluss ist nicht möglich –
// deshalb der Unterschied von L.z.verpasst_pf ohne Mangel: verpasst = über Kapazität + Mangel; Mangel getrennt über den Gesamtzähler)
for (let t = 0; t < tage; t++) W.laufe(86400);
const k = w.kennzahlen ? w.kennzahlen() : null;
const je = {}, jeV = {};
const lv = new Map(WD.laeden.map(l => [l.id, l]));
for (const L of w.laeden.values()) {
  const gr = L.gruppe || L.art, v = (lv.get(L.id) || {}).v || '?', x = (L.z.verpasst_pf || 0) / 100;
  (je[gr] = je[gr] || { n: 0, verpasst_dm: 0, umsatz_dm: 0 }); je[gr].n++; je[gr].verpasst_dm += x; je[gr].umsatz_dm += (L.z.umsatz_pf || 0) / 100;
  (jeV[v] = jeV[v] || { n: 0, verpasst_dm: 0 }); jeV[v].n++; jeV[v].verpasst_dm += x;
}
const r = v => Math.round(v);
const notArt = {}; for (const L of w.laeden.values()) { const K = w.G.stand(L.kasse); if (K.s + K.w < L.fix_pf) notArt[L.art] = (notArt[L.art] || 0) + 1; }   // Lauf 3: „in Not“ je Art (wie wirtschaft.js bericht)
const aus = { tage, gesamt: k && { ueber_kapazitaet_dm: k.ueber_kapazitaet_dm, verpasst_dm: k.verpasst_dm, abfluss_dm: k.abfluss_dm, zufluss_dm: k.zufluss_dm, in_not: k.in_not, laeden: w.laeden.size },
  je_gruppe: Object.fromEntries(Object.entries(je).sort((a, b) => b[1].verpasst_dm - a[1].verpasst_dm).map(([a, x]) => [a, { n: x.n, verpasst_dm: r(x.verpasst_dm), je_laden_monat: r(x.verpasst_dm / x.n / tage * 30), umsatz_je_laden_monat: r(x.umsatz_dm / x.n / tage * 30) }])),
  in_not_je_art: notArt,
  je_viertel: Object.fromEntries(Object.entries(jeV).sort((a, b) => b[1].verpasst_dm - a[1].verpasst_dm).map(([a, x]) => [a, { n: x.n, verpasst_dm: r(x.verpasst_dm) }])) };
console.log('KAUFKRAFT (' + tage + ' Spieltage, Wirtschaft I unverändert): über Kapazität nach auswärts ' + (k ? (k.ueber_kapazitaet_dm / 1e6).toFixed(1) : '?') + ' Mio. DM, verpasst gesamt ' + (k ? (k.verpasst_dm / 1e6).toFixed(1) : '?') + ' Mio. DM, Läden in Not ' + (k ? k.in_not : '?') + ' von ' + w.laeden.size);
console.log('je Gruppe (über Kapazität = verpasst ohne Mangel, DM; je Laden und Monat; Umsatz je Laden und Monat):');   // AUSBAU-D Lauf 5: Beschriftung (zweiter Prüfer N6-14)
for (const [a, x] of Object.entries(aus.je_gruppe).slice(0, 16)) console.log('  %s %d Läden · %s DM · %s DM/Monat · Umsatz %s DM/Monat', a.padEnd(14), x.n, x.verpasst_dm.toLocaleString('de-DE'), x.je_laden_monat.toLocaleString('de-DE'), x.umsatz_je_laden_monat.toLocaleString('de-DE'));
console.log('in Not je Art: ' + JSON.stringify(notArt));
console.log('je Viertel (über Kapazität, DM): ' + Object.entries(aus.je_viertel).map(([v, x]) => v + ' ' + x.verpasst_dm.toLocaleString('de-DE')).join(' · '));
const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(aus, null, 1));
