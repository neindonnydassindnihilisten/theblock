/* Verkehr 2 mit Belegung um den Spieler messen (Gesamtplan Phase 4: 10 Minuten an fünf Stellen, Zähler für alles Dumme ist null).
   Aufruf: node test/verkehr2-blase.cjs [ordner] [Minuten] [Stunden, z. B. 12,22] [Saaten]   – fünf feste Stellen und eine Fahrt quer durch die Stadt */
const fs = require('fs'), path = require('path'); const { Sim, Blase } = require(path.join(__dirname, '../src/v2/verkehr2.js'));
const ORD = process.argv[2] || 'art/karte2', MIN = +(process.argv[3] || 10), STD = (process.argv[4] || '12,22').split(',').map(Number), SAATEN = (process.argv[5] || '1').split(',').map(Number);
const netz = JSON.parse(fs.readFileSync(ORD + '/spurnetz.json', 'utf8')), beleg = JSON.parse(fs.readFileSync(ORD + '/belegung.json', 'utf8')), fahrzeuge = JSON.parse(fs.readFileSync(path.join(__dirname, '../daten/fahrzeuge.json'), 'utf8')), TYPEN = {}, KLASSEN = {}, FRAK = {}, ERZ = {};
const ORTE = [['Mitte', 470, 545], ['Platte', 300, 120], ['Ostkreuz', 623, 414], ['Kai', 400, 596], ['Kanalviertel', 190, 393], ['Meile', 420, 515]];
const FAHRT = [[396, 575], [399, 440], [403, 300], [405, 190], [404, 130], [312, 127], [226, 126], [224, 300], [222, 350], [300, 395], [399, 440], [396, 575]];
const aus = []; let summe = { zusammen: 0, w45: 0, w120: 0, inSichtErzeugt: 0, inSichtEntfernt: 0, beiRot: 0 };
function lauf(name, stunde, saat, weg) {
  const sim = new Sim(JSON.parse(JSON.stringify(netz)), { saat }), bl = new Blase(sim, beleg, { stunde, sicht: 24, fahrzeuge, wochenende: !!process.env.WE });
  let seg = 0, t = 0, px = weg[0][0], py = weg[0][1]; bl.setze(px, py, 0, 0); bl.fuellen();
  for (let i = 0; i < 200; i++) { sim.schritt(0.1); bl.schritt(0.1); } sim.S = sim.leer(); sim.zs = null; const z0 = Object.assign({}, bl.Z); bl.Z.zielSumme = bl.Z.istSumme = bl.Z.proben = 0; bl.Z.erzeugt = bl.Z.weit = bl.Z.liegengeblieben = 0; bl.Z.naheErzeugt = 1e9;
  const V = 4.6;                                                    /* Spieler fährt 50 km/h */
  for (let i = 0; i < MIN * 600; i++) {
    if (weg.length > 1) { const a = weg[seg], b = weg[(seg + 1) % weg.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); t += V * 0.1; if (t >= L) { t -= L; seg = (seg + 1) % weg.length; } const a2 = weg[seg], b2 = weg[(seg + 1) % weg.length], L2 = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]); px = a2[0] + (b2[0] - a2[0]) * t / L2; py = a2[1] + (b2[1] - a2[1]) * t / L2; bl.setze(px, py, (b2[0] - a2[0]) / L2 * V, (b2[1] - a2[1]) / L2 * V); }
    sim.schritt(0.1); bl.schritt(0.1);
  }
  const b = sim.bericht(), Z = bl.Z, z = bl.zone(px, py);
  const r = { ort: name, stunde, saat, zone: z.art, soll: +(Z.zielSumme / Z.proben).toFixed(1), ist: +(Z.istSumme / Z.proben).toFixed(1), tempo_kmh: b.tempo_kmh, steht: b.steht_anteil, w45: b.wartet_ueber_45s, w120: b.wartet_ueber_120s, laengste: b.laengste_wartezeit_s,
    zusammen: b.zusammenstoesse, auffahren: b.auffahren, erzeugt: Z.erzeugt, weit_entfernt: Z.weit, liegengeblieben: Z.liegengeblieben, inSichtErzeugt: Z.inSichtErzeugt, inSichtEntfernt: Z.inSichtEntfernt, naechste_erzeugung_felder: Z.naheErzeugt > 1e8 ? null : +Z.naheErzeugt.toFixed(1) };
  for (const k in (Z.fraktion || {})) { (FRAK[name] || (FRAK[name] = {}))[k] = ((FRAK[name] || {})[k] || 0) + Z.fraktion[k]; } (ERZ[name] = (ERZ[name] || 0) + Z.erzeugt);
  for (const k in (Z.typen || {})) { TYPEN[k] = (TYPEN[k] || 0) + Z.typen[k]; const f = fahrzeuge.fahrzeuge.find(q => q.id === k); if (f) KLASSEN[f.klasse] = (KLASSEN[f.klasse] || 0) + Z.typen[k]; }
  aus.push(r); summe.zusammen += r.zusammen; summe.w45 += r.w45; summe.w120 += r.w120; summe.inSichtErzeugt += r.inSichtErzeugt; summe.inSichtEntfernt += r.inSichtEntfernt;
  console.log(`${name.padEnd(13)} ${String(stunde).padStart(2)} Uhr · ${String(r.zone).padEnd(15)} Autos soll ${String(r.soll).padStart(4)} ist ${String(r.ist).padStart(4)} · ${String(r.tempo_kmh).padStart(4)} km/h · steht ${String(r.steht).padStart(4)} % · >45 s ${r.w45} · >120 s ${r.w120} · längste ${r.laengste} s · Zusammenstöße ${r.zusammen} · Auffahren ${r.auffahren} · erzeugt ${r.erzeugt} (nächste ${r.naechste_erzeugung_felder}) · weg: weit ${r.weit_entfernt}, liegengeblieben ${r.liegengeblieben} · im Bild erzeugt ${r.inSichtErzeugt}, entfernt ${r.inSichtEntfernt}`);
}
const t0 = Date.now();
for (const saat of SAATEN) for (const st of STD) { for (const [n, x, y] of ORTE) lauf(n, st, saat, [[x, y]]); lauf('Fahrt', st, saat, FAHRT); }
console.log(`\nSumme über ${aus.length} Läufe: Zusammenstöße ${summe.zusammen} · wartet >45 s ${summe.w45} · >120 s ${summe.w120} · im Bild erzeugt ${summe.inSichtErzeugt} · im Bild entfernt ${summe.inSichtEntfernt} · Rechenzeit ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const tot = Object.values(KLASSEN).reduce((a, b) => a + b, 0);
console.log('Klassen im Verkehr: ' + Object.entries(KLASSEN).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + (n / tot * 100).toFixed(0) + ' %').join(' · ') + ' · verschiedene Modelle: ' + Object.keys(TYPEN).length);
console.log('Fraktionen (Anteil an allen erzeugten Autos je Ort): ' + Object.entries(FRAK).map(([o, f]) => o + ': ' + Object.entries(f).map(([k, n]) => k + ' ' + (n / ERZ[o] * 100).toFixed(0) + ' %').join(', ')).join(' · '));
fs.writeFileSync(ORD + '/verkehr2-blase.json', JSON.stringify({ laeufe: aus, summe, klassen: KLASSEN, typen: TYPEN }, null, 1));
