// THE BLOCK – Gegenproben der Prüfung B1f „Lange Wagen neben der Nachbarspur“ (Spur B, Lauf 10, 29.11.2026; Bauzettel docs/plan/bauzettel-nebenspur-ab.md): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz, Prüfungen].
// Jede Stelle muss genau einmal im Kern vorkommen; jede Mutation muss mindestens eine der genannten Prüfungen rot machen (je Regel und je Zahl der Regel eine).
'use strict';
const LANG = 'if (x === a || x.fort || (a.l <= NB.lang_m && x.l <= NB.lang_m)) continue;', HINTEN = 'if (xp < ca.pos || (xp === ca.pos && x.nr > a.nr)) continue;';
const STUFE = 'brems = Math.max(brems, hi * NB.brems_schritt);';
module.exports = [
  ['M1 Regel aus (keiner gibt nach)', 'verkehr.js', LANG, 'continue;', 'N1,N2,N7'],
  ['M2 der Vordere gibt nach statt des Hinteren', 'verkehr.js', HINTEN, 'if (xp > ca.pos || (xp === ca.pos && x.nr < a.nr)) continue;', 'N3'],
  ['M3 nur wer selbst lang ist, gibt nach', 'verkehr.js', LANG, 'if (x === a || x.fort || a.l <= NB.lang_m) continue;', 'N1,N2'],
  ['M4 nur wenn beide lang sind', 'verkehr.js', LANG, 'if (x === a || x.fort || a.l <= NB.lang_m || x.l <= NB.lang_m) continue;', 'N1,N2'],
  ['M5 Vorausschau 1 s statt 4 s', 'verkehr.js', 'zeit_s: 4.0', 'zeit_s: 1.0', 'N1,N2,N7,N8'],
  ['M6 ohne Anfahren in der Vorausschau', 'verkehr.js', 'anfahr: 1.8', 'anfahr: 0', 'N8,N10'],
  ['M7 Rand 1 m statt 0,12 m', 'verkehr.js', 'rand_m: 0.12', 'rand_m: 1.0', 'N4'],
  ['M8 ohne Rand', 'verkehr.js', 'rand_m: 0.12', 'rand_m: 0', 'N1,N2,N7'],
  ['M9 Grenze 12 m statt 6 m (Klasse gross 7,5 m nicht mehr dabei)', 'verkehr.js', 'lang_m: 6.0', 'lang_m: 12.0', 'N2'],
  ['M10 auch über die Kreuzung hinaus (Ende der Spur nicht beachtet)', 'verkehr.js', 'if (ca.pos + sa > ca.L || cx.pos + x.v * t_ > ts.L.l) return false;', '', 'N4'],
  ['M11 Bögen davor nicht angesehen', 'verkehr.js', 'return R && R.spuren.length > 1 ? { r: n.r, i: n.i, pos: a.d - s.L.l, L: n.L.l } : null;', 'return null;', 'N2,N7,N8'],
  ['M12 nur die Nachbarspur, nicht die Bögen in sie', 'verkehr.js', 'const kand = this.nbRein(id).reduce((L, b) => L.concat(this.seg.get(b).autos), ts.autos.slice());', 'const kand = ts.autos.slice();', 'N2,N7,N8'],
  ['M13 halbe Bremsung', 'verkehr.js', STUFE, 'brems = Math.max(brems, hi * NB.brems_schritt / 2);', 'N1,N2,N7'],
  ['M14 immer volle Bremsung', 'verkehr.js', STUFE, 'brems = Math.max(brems, NB.brems_max);', 'N8'],
  ['M15 Bremsung nicht angewandt', 'verkehr.js', 'if (f.nbBrems) acc = Math.min(acc, -f.nbBrems);', '', 'N1,N2,N7'],
  ['M16 Kern ohne Marke', 'verkehr.js', '// AUSBAU-B Anfang (B1f, Lauf 10', '// (B1f, Lauf 10', 'N6'],
  ['M17 der Hintere nicht einen Schritt voraus', 'verkehr.js', 'const ta = t_ + NB.schritt_s,', 'const ta = t_,', 'N2,N7'],
  ['M18 Stufen von 2 m/s² statt 0,25', 'verkehr.js', 'brems_schritt: 0.25', 'brems_schritt: 2', 'N8'],
  ['M19 der andere steht in der Vorausschau', 'verkehr.js', 'this.kastenAuf(bx, x, x.d + x.v * t_)', 'this.kastenAuf(bx, x, x.d)', 'N8'],
  ['M20 höchstens 3 m/s² (reicht spät nicht)', 'verkehr.js', 'brems_max: 9.0', 'brems_max: 3.0', 'N7'],
  ['M21 ohne Rangfolge bei gleicher Lage (beide geben nach)', 'verkehr.js', HINTEN, 'if (xp < ca.pos) continue;', 'N10']
];
