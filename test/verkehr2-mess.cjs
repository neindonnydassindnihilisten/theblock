/* Verkehr 2 messen, ohne Bild und ohne Spiel (Gesamtplan Phase 4: „10 Minuten, Zähler für alles Dumme ist null“).
   Aufruf: node test/verkehr2-mess.cjs [spurnetz.json] [Minuten] [Autos je Spur-Kilometer, mit Komma getrennt] [Saaten]
   Beispiel: node test/verkehr2-mess.cjs art/karte2/spurnetz.json 10 8,14,20 1,2,3 */
const fs = require('fs'), path = require('path');
const { Sim } = require(path.join(__dirname, '../src/v2/verkehr2.js'));
const datei = process.argv[2] || 'art/karte2/spurnetz.json', MIN = +(process.argv[3] || 10);
const DICHTEN = (process.argv[4] || '8,14,20').split(',').map(Number), SAATEN = (process.argv[5] || '1').split(',').map(Number);
const netz = JSON.parse(fs.readFileSync(datei, 'utf8')), aus = [];
for (const d of DICHTEN) for (const saat of SAATEN) {
  const t0 = Date.now(), sim = new Sim(netz, { saat }); sim.fuellen(d);
  for (let i = 0; i < 300; i++) sim.schritt(0.1);                  /* 30 s einschwingen, dann zählen */
  sim.S = sim.leer(); sim.zs = null; sim.zsOrt = null; const tStart = sim.t;
  for (let i = 0; i < MIN * 600; i++) sim.schritt(0.1);
  const b = sim.bericht(); b.minuten = +((sim.t - tStart) / 60).toFixed(1); b.dichte_je_km = d; b.saat = saat; b.rechenzeit_s = +((Date.now() - t0) / 1000).toFixed(1);
  b.steht_am_ende_ueber_60s = sim.autos.filter(c => c.warte > 60).length; b.zusammenstoss_orte = (sim.zsOrt || []).slice(0, 5);
  aus.push(b);
  console.log(`Dichte ${d}/km · Saat ${saat} · ${b.autos} Autos · ${b.minuten} min in ${b.rechenzeit_s} s`);
  console.log(`  Tempo ${b.tempo_kmh} km/h · steht ${b.steht_anteil} % · wartet >45 s: ${b.wartet_ueber_45s} · >120 s: ${b.wartet_ueber_120s} · längste ${b.laengste_wartezeit_s} s · am Ende >60 s: ${b.steht_am_ende_ueber_60s}`);
  console.log(`  Zusammenstöße ${b.zusammenstoesse} · Auffahren ${b.auffahren} · Notbremsungen ${b.notbremsungen} · Stau-Löser ${b.stauloeser} · umgeplant ${b.umgeplant} · Spurwechsel ${b.spurwechsel} · hinaus ${b.hinaus} / herein ${b.herein} · eingeparkt ${b.eingeparkt} / ausgeparkt ${b.ausgeparkt}`);
  console.log('  schlimmste Knoten: ' + b.schlimmste_knoten.map(k => `${k.knoten}@${k.x},${k.y} ${k.regel} ${k.wartesekunden}s/${k.durch}`).join(' · '));
}
fs.writeFileSync(path.join(path.dirname(datei), 'verkehr2-messung.json'), JSON.stringify({ netz: datei, laeufe: aus }, null, 1));
