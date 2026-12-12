// THE BLOCK – Gegenproben zu LW (Stufe 2, Runde 3): absichtlich falsche Fassungen der gebauten Spieldatei; jede muss test/leben-welt.cjs rot machen,
// und zwar an dem Teil, den sie trifft. Aufruf aus einem Arbeitsordner: node /home/user/theblock/test/leben-welt-gegenproben.cjs [spieldatei] [name,…]   (rund 70 s je Probe)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const datei = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist', 'der-block-leben.html')), NUR = process.argv[3] ? process.argv[3].split(',') : null;
const PROBEN = [
  ['kaesten_unter_dem_boden', 'LW11', 'y0 += y; y1 += y;', ''],
  ['ohne_sichtprobe', 'LW4', 'belegung: D.belegung, sichtbar, frei: geradeFrei', 'belegung: D.belegung, sichtbar: () => false, frei: geradeFrei'],
  ['neue_figur_bleibt_fern', 'LW14', "if ((f.st === 'nah' || s === 'nah') && !f.neu && this.imBild(f.x, f.z)) return;", "if ((f.st === 'nah' || s === 'nah') && this.imBild(f.x, f.z)) return;"],
  ['stehplatz_ungeprueft', 'LW3', 'belegung: D.belegung, sichtbar, frei: geradeFrei', 'belegung: D.belegung, sichtbar'],
  ['leute_nicht_im_spielstand', 'LW8', "W.anmelden('leute', { reihe: 'leute', schritt, springe: (von, bis) => setze(bis), zustand });", "W.anmelden('leute', { reihe: 'leute', schritt, springe: (von, bis) => setze(bis), ohneZustand: true });"],
  ['sprungpunkt_ohne_uhr', 'LW7', '"lichtUhr":17,"soll":"17 Uhr vor dem', '"soll":"17 Uhr vor dem'],
  ['zeitsprung_tot', 'LW9', "W.anmelden('leute', { reihe: 'leute', schritt, springe: (von, bis) => setze(bis), zustand });", "W.anmelden('leute', { reihe: 'leute', schritt, springe: () => {}, zustand });"],
  ['hilfe_tagesplan_fehlt', 'LW6', "knopf('Tagesplan dieser Person zeigen',", "if (0) knopf('Tagesplan dieser Person zeigen',"],
  ['leute_rasen', 'LW2', 'if (geh(n, V * sek)) {', 'if (geh(n, V * sek * 4)) {'],
  ['fern_in_der_naehe_unsichtbar', 'LW15', "if (st === 'fern' && !(W.stufen.abstand(p.id) <= NAH_M)) {", "if (st === 'fern') {"],
  ['fern_in_der_naehe_rast', 'LW15', "const nah = st !== 'fern' || W.stufen.abstand(p.id) <= NAH_M;", "const nah = st !== 'fern';"],
  ['sprung_ins_haus', 'LW6', "t = drin ? L.punkt(O[p.ort].k) : [p.x, p.z], a = (p.blick || 0) + Math.PI;", "t = [p.x, p.z], a = (p.blick || 0) + Math.PI; if (drin) { sp.x = p.x; sp.z = p.z; fest(); return true; }"],
  ['tuer_im_haus', 'LW5', "if (!O[von].aussen) { p.x = NP[O[von].k][0]; p.z = NP[O[von].k][1]; }", "if (!O[von].aussen) { p.x = NP[O[von].k][0] + 4; p.z = NP[O[von].k][1] + 4; }"],
];
const html = fs.readFileSync(datei, 'utf8'); let gut = 0, n = 0;
for (const [name, teil, alt, neu] of PROBEN) {
  if (NUR && !NUR.includes(name)) continue; n++;
  const zahl = html.split(alt).length - 1;
  if (zahl !== 1) { console.log(`FEHLT ${name}: Stelle ${zahl}-mal gefunden`); continue; }
  const f = path.join(require('os').tmpdir(), 'leben-gegenprobe-' + name + '.html'); fs.writeFileSync(f, html.replace(alt, neu));
  let out = '';
  try { out = execFileSync('node', [path.join(__dirname, 'leben-welt.cjs'), f, '--json'], { encoding: 'utf8', maxBuffer: 1 << 24, timeout: 600000 }); } catch (e) { out = e.stdout || ''; }
  let r = null; try { r = JSON.parse(out.trim().split('\n').pop()); } catch (e) { }
  const rot = r ? r.teile.filter(t => !t[1]).map(t => t[0].split(' ')[0]) : ['Absturz'], ok = rot.includes(teil);
  gut += ok; console.log(`${ok ? 'rot (gut)' : 'FALSCH   '} ${name} → ${teil}: rot ${rot.join(', ') || 'nichts'}`); fs.unlinkSync(f);
}
console.log(`Gegenproben LW: ${gut} von ${n} rot am richtigen Teil`); process.exit(gut === n ? 0 : 1);
