// THE BLOCK – Gegenproben zu LW (Stufe 2, Runde 3): absichtlich falsche Fassungen der gebauten Spieldatei; jede muss test/leben-welt.cjs rot machen,
// und zwar an dem Teil, den sie trifft. Aufruf aus einem Arbeitsordner: node /home/user/theblock/test/leben-welt-gegenproben.cjs [spieldatei] [name,…]   (rund 70 s je Probe)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const datei = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist', 'der-block-leben.html')), NUR = process.argv[3] ? process.argv[3].split(',') : null;
const PROBEN = [
  ['kaesten_unter_dem_boden', 'LW11', 'y0 += y; y1 += y;', ''],
  ['ohne_sichtprobe', 'LW4', 'reaktionen: D.reaktionen, sichtbar, frei: geradeFrei', 'reaktionen: D.reaktionen, sichtbar: () => false, frei: geradeFrei'],
  ['neue_figur_bleibt_fern', 'LW14', "if ((f.st === 'nah' || s === 'nah') && !f.neu && this.imBild(f.x, f.z)) return;", "if ((f.st === 'nah' || s === 'nah') && this.imBild(f.x, f.z)) return;"],
  ['stehplatz_ungeprueft', 'LW3', 'reaktionen: D.reaktionen, sichtbar, frei: geradeFrei', 'reaktionen: D.reaktionen, sichtbar'],
  ['leute_nicht_im_spielstand', 'LW8', "W.anmelden('leute', { reihe: 'leute', schritt, springe: (von, bis) => setze(bis, von), zustand, hoere:", "W.anmelden('leute', { reihe: 'leute', schritt, springe: (von, bis) => setze(bis, von), ohneZustand: true, hoere:"],
  ['sprungpunkt_ohne_uhr', 'LW7', '"lichtUhr":17,"soll":"17 Uhr vor dem', '"soll":"17 Uhr vor dem'],
  ['zeitsprung_tot', 'LW9', "W.anmelden('leute', { reihe: 'leute', schritt, springe: (von, bis) => setze(bis, von), zustand, hoere:", "W.anmelden('leute', { reihe: 'leute', schritt, springe: () => {}, zustand, hoere:"],
  ['hilfe_tagesplan_fehlt', 'LW6', "knopf('Tagesplan dieser Person zeigen',", "if (0) knopf('Tagesplan dieser Person zeigen',"],
  ['leute_rasen', 'LW2', 'if (geh(n, V * sek)) {', 'if (geh(n, V * sek * 4)) {'],
  ['fern_in_der_naehe_unsichtbar', 'LW15', "if (!(W.stufen.abstand(p.id) <= NAH_M)) {", "if (st === 'fern' || !(W.stufen.abstand(p.id) <= NAH_M)) {"],
  ['fern_in_der_naehe_rast', 'LW15', "const nah = nahe(p); if (!dran && !nah) continue;", "const nah = st !== 'fern'; if (!dran && !nah) continue;"],
  ['sprung_ins_haus', 'LW6', "t = drin ? L.punkt(O[p.ort].k) : [p.x, p.z], a = (p.blick || 0) + Math.PI;", "t = [p.x, p.z], a = (p.blick || 0) + Math.PI; if (drin) { sp.x = p.x; sp.z = p.z; fest(); return true; }"],
  ['tuer_im_haus', 'LW5', "if (!O[von].aussen) { p.x = NP[O[von].k][0]; p.z = NP[O[von].k][1]; }", "if (!O[von].aussen) { p.x = NP[O[von].k][0] + 4; p.z = NP[O[von].k][1] + 4; }"],
  // Runde 4 (12.12.): Zeugen, Marken, Chronik, Gerüchte
  ['tat_knopf_tot', 'LW16', "knopf('Test-Tat hier (hart)', () => { tatHier(true); });", "knopf('Test-Tat hier (hart)', () => { });"],
  ['sicht_durch_waende', 'LW16', "W.setzeSicht((x1,z1,x2,z2)=>{const n=", "W.setzeSicht((x1,z1,x2,z2)=>{return true;const n="],
  ['sicht_grob', 'LW16', "(z2-z1)*(z2-z1))/.5);for(let i=1;i<n;i++){const f=i/n;if(blockiert(", "(z2-z1)*(z2-z1))/3);for(let i=1;i<n;i++){const f=i/n;if(blockiert("],
  ['ohne_marken', 'LW16', "2.05, 2.05 + .32 * g, MARKE[p.reak ? p.reak.art : 'weiter']); nm++; } }", "2.05, 2.05 + .32 * g, MARKE[p.reak ? p.reak.art : 'weiter']); } }"],
  ['reaktionen_fehlen_in_der_datei', 'LW16', 'belegung: D.belegung, reaktionen: D.reaktionen, sichtbar', 'belegung: D.belegung, sichtbar'],
  ['gebiet_fehlt', 'LW16', "W.setzeGebiet((x,z)=>viertel(x,z))", "W.setzeGebiet(()=>'–')"],
  ['gaffer_gehen_im_spiel_weiter', 'LW16', "const rk = p.reak; if (rk && rk.art === 'gaffen') { if (W.uhr.t < rk.bis) continue; p.reak = null; }", "const rk = p.reak;"],
  ['flucht_steht_im_spiel', 'LW16', "(rk && rk.art === 'fliehen' ? RK.fliehen_tempo : 1)", "(rk && rk.art === 'fliehen' ? 0 : 1)"],
  ['klein_wie_hart', 'LW17', "((L.reaktionen || {}).test_tat || {})[hart ? 'hart' : 'klein']", "((L.reaktionen || {}).test_tat || {})['hart']"],
  ['marken_schalter_tot', 'LW17', "knopf('Zeugen-Marken an/aus', () => { ST.marken = !ST.marken; });", "knopf('Zeugen-Marken an/aus', () => { });"],
  ['reaktionen_nicht_im_spielstand', 'LW18', "for (const a of d.rk) P[a[0]].reak = { art: a[1], bis: Math.min(a[2], (d.letzte + 1) * 60 + REAK_MAX), tat: a[3], ort: a[4], x: a[5], z: a[6] }; ", ""],
  ['folgen_bleibt_nach_laden', 'LW18', "if (!p || p.id !== ST.folgtId) { ST.folgt = -1; ST.mit = false; ST.gemerkt = -1; return false; } return true; }", "return true; }"],
  ['alte_fassung_angenommen', 'LW18', "pruefe: (d) => { if (!d || d.fassung !== 3 ||", "pruefe: (d) => { if (!d ||"],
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
