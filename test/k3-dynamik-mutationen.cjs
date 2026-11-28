// THE BLOCK – Gegenproben der Prüfung „Verkehrsdynamik“ B3 (Spur B, Ausbau-Lauf 5, 28.11.2026; F65, F68, F72, F73): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz, Prüfungen].
'use strict';
const START = 'if (s.art !== \'spur\' || a.typ || a.quer || a.vorbeiSpur || a.v > 0.5 || a.warten < VB.warten_s) return;';
module.exports = [
  ['V01 nie vorbeifahren (Stand vor B3a)', 'verkehr.js', START, 'return;', 'D1,D2,D4'],
  ['V02 Gegenverkehr nicht geprüft', 'verkehr.js', 'for (const y of gs.autos) { if (y.d > w0 && y.d - y.l < w1) return; if (y.d <= w0 && w0 - y.d < Math.max(y.v, 3) * T + 10) return; if (y.vorbei) return; }', '', 'D2'],
  ['V03 Anfahrt des Gegenverkehrs nicht gerechnet', 'verkehr.js', 'if (y.d <= w0 && w0 - y.d < Math.max(y.v, 3) * T + 10) return;', '', 'D2'],
  ['V04 auch in der Schlange vorbei', 'verkehr.js', 'if (i >= 2 && s.autos[i - 2].d - s.autos[i - 2].l - x.d < VB.vor_frei_m) return;', '', 'D3'],
  ['V05 auch an der Haltelinie vorbei', 'verkehr.js', ' || s.L.l - x.d < VB.linie_m) return;', ') return;', 'D3'],
  ['V06 auch über die Kreuzung vorbei', 'verkehr.js', 'if (ende > s.L.l - VB.kreuzung_m) return;', '', 'D3'],
  ['V07 Standzeit des Stehenden egal', 'verkehr.js', ' || (x.stand || 0) < VB.steht_s', '', 'D1,D3'],
  ['V08 schnell vorbei', 'verkehr.js', 'if (a.vorbei) v0 = Math.min(v0, VB.v);', '', 'D1'],
  ['V09 nur halb auf die Gegenspur', 'verkehr.js', 'dx: q.x - p.x, dy: q.y - p.y, k: 0', 'dx: (q.x - p.x) / 2, dy: (q.y - p.y) / 2, k: 0', 'D1'],
  ['V10 zurück, bevor das Heck vorbei ist', 'verkehr.js', 'a.d - a.l > x.d + VB.hinten_m ||', 'a.d > x.d ||', 'D1'],
  ['V11 Gegenverkehr sieht den Vorbeifahrenden nicht', 'verkehr.js', "if (this.vorbeiPunkte && this.vorbeiPunkte.length) { const L = this.vorbeiPunkte.filter(q => q.gs === a.seg);", "if (false) { const L = [];", 'D2'],
  ['V12 Nachbarspur nicht genutzt', 'verkehr.js', 'for (const sp of R.spuren) { if (Math.abs(sp.i - s.i) !== 1) continue;', 'for (const sp of R.spuren) { if (true) continue;', 'D4'],
  ['V13 Reihenfolge auf der Spur nicht nachgeführt', 'verkehr.js', '        this.sortiere(s);\n', '', 'D2'],
  ['V14 der Stehende bleibt Vordermann', 'verkehr.js', 'if (a.vorbei && seg.autos[j] === a.vorbei.x) j--;', '', 'D1']
];
