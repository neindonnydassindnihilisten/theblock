// THE BLOCK – Gegenproben der Prüfung B1f „Lange Wagen neben der Nachbarspur“ (Spur B, Lauf 10, 29.11.2026; Bauzettel docs/plan/bauzettel-nebenspur-ab.md): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz, Prüfungen].
// Jede Stelle muss genau einmal im Kern vorkommen; jede Mutation muss mindestens eine der genannten Prüfungen rot machen (je Regel und je Zahl der Regel eine).
'use strict';
const LANG = 'if (x === a || x.fort || (a.l <= NB.lang_m && x.l <= NB.lang_m)) continue;', HINTEN = 'if (((xp < ca.pos && !gleich) || (gleich && x.nr > a.nr)) && x.v >= NB.steh_v) continue;';
const STUFE = 'brems = Math.max(brems, hi * NB.brems_schritt);';
module.exports = [
  ['M1 Regel aus (keiner gibt nach)', 'verkehr.js', LANG, 'continue;', 'N1,N2,N7'],
  ['M2 der Vordere gibt nach statt des Hinteren', 'verkehr.js', HINTEN, 'if (((xp > ca.pos && !gleich) || (gleich && x.nr < a.nr)) && x.v >= NB.steh_v) continue;', 'N3'],
  ['M3 nur wer selbst lang ist, gibt nach', 'verkehr.js', LANG, 'if (x === a || x.fort || a.l <= NB.lang_m) continue;', 'N1,N2'],
  ['M4 nur wenn beide lang sind', 'verkehr.js', LANG, 'if (x === a || x.fort || a.l <= NB.lang_m || x.l <= NB.lang_m) continue;', 'N1,N2'],
  ['M5 Vorausschau 1 s statt 4 s', 'verkehr.js', 'zeit_s: 4.0', 'zeit_s: 1.0', 'N1,N2,N7,N8'],
  ['M6 ohne Anfahren in der Vorausschau', 'verkehr.js', 'anfahr: 1.8', 'anfahr: 0', 'N8,N10'],
  ['M7 Rand 1 m statt 0,12 m', 'verkehr.js', 'rand_m: 0.12', 'rand_m: 1.0', 'N4'],
  ['M8 ohne Rand', 'verkehr.js', 'rand_m: 0.12', 'rand_m: 0', 'N1,N2,N7'],
  ['M9 Grenze 12 m statt 6 m (Klasse gross 7,5 m nicht mehr dabei)', 'verkehr.js', 'lang_m: 6.0', 'lang_m: 12.0', 'N2'],
  ['M10 auch über die Kreuzung hinaus (Ende der Spur nicht beachtet)', 'verkehr.js', 'if (ca.pos + sa > ca.L) return false;', '', 'N8,N10'],
  ['M11 Bögen davor nicht angesehen', 'verkehr.js', 'return R && R.spuren.length > 1 ? { r: n.r, i: n.i, pos: a.d - s.L.l, L: n.L.l } : null;', 'return null;', 'N2,N7,N8'],
  ['M12 nur die Nachbarspur, nicht die Bögen in sie', 'verkehr.js', 'for (const b of this.nbRein(id)) kand.push(...this.seg.get(b).autos);', '', 'N2,N7,N8'],
  ['M13 halbe Bremsung', 'verkehr.js', STUFE, 'brems = Math.max(brems, hi * NB.brems_schritt / 2);', 'N1,N2,N7'],
  ['M14 immer volle Bremsung', 'verkehr.js', STUFE, 'brems = Math.max(brems, NB.brems_max);', 'N8'],
  ['M15 Bremsung nicht angewandt', 'verkehr.js', "if (f.nbBrems) acc = Math.min(acc, -(seg.art === 'bogen' ? Math.min(f.nbBrems, Math.max(0, (a.v - NB.bogen_v) / dt)) : f.nbBrems));", '', 'N1,N2,N7'],
  ['M16 Kern ohne Marke', 'verkehr.js', '// AUSBAU-B Anfang (B1f, Lauf 10', '// (B1f, Lauf 10', 'N6'],
  ['M17 der Hintere nicht einen Schritt voraus', 'verkehr.js', 'const ta = t_ + NB.schritt_s,', 'const ta = t_,', 'N2,N7'],
  ['M18 Stufen von 2 m/s² statt 0,25', 'verkehr.js', 'brems_schritt: 0.25', 'brems_schritt: 2', 'N8'],
  ['M19 der andere steht in der Vorausschau', 'verkehr.js', 'this.kastenAuf(bx, x, x.d + wegX(t_), ox)', 'this.kastenAuf(bx, x, x.d, ox)', 'N8'],
  ['M20 höchstens 3 m/s² (reicht spät nicht)', 'verkehr.js', 'brems_max: 9.0', 'brems_max: 3.0', 'N7'],
  ['M21 ohne Rangfolge bei gleicher Lage (beide geben nach)', 'verkehr.js', HINTEN, 'if ((xp < ca.pos && !gleich) && x.v >= NB.steh_v) continue;', 'N10'],
  ['M22 steht der Hintere, gibt der Vordere trotzdem nicht nach', 'verkehr.js', ' && x.v >= NB.steh_v) continue;', ') continue;', 'N11'],
  ['M23 der andere nur bremsend vorausgesagt', 'verkehr.js', 'wegeX = [t_ => x.v * t_].concat(', 'wegeX = [].concat(', 'N1,N2,N7,N8'],
  ['M24 der Hintere nur schneller werdend vorausgesagt', 'verkehr.js', 'wegAlt = [weg0, ta => a.v * ta].concat(', 'wegAlt = [weg0].concat(', 'N7,N8'],
  ['M25 ohne Deckel beim Schnellerwerden', 'verkehr.js', 'vcap = Math.max(a.v, Math.min(sg.v0 * a.wunsch, a.vmax || 99));', 'vcap = 99;', 'N4,N8'],
  ['M26 Bögen aus der Nachbarspur nicht angesehen', 'verkehr.js', 'for (const j of ts.raus) for (const x of this.seg.get(\'B\' + j).autos) if (x.d < x.l) kand.push(x);', '', 'N2,N7,N11'],
  ['M27 ohne seitlichen Versatz', 'verkehr.js', 'const dx = o ? o.x : 0, dy = o ? o.y : 0;', 'const dx = 0, dy = 0;', 'N12'],
  ['M28 im Bogen bis zum Stand', 'verkehr.js', 'bogen_v: 3.0', 'bogen_v: 0', 'N8'],
  ['M29 das Heck vor der Linie gerade statt über die Linien davor', 'verkehr.js', 'const q = s - a.l, h = q >= 0 ? bahn(q) : this.hinten({ seg: a.seg, d: 0, her: a.her }, -q);', 'const q = s - a.l, h = q >= 0 ? bahn(q) : (() => { const s0 = this.seg.get(a.seg), st = lage(s0.L, 0); return { x: st.x + Math.cos(st.w) * q, y: st.y + Math.sin(st.w) * q }; })();', 'N2,N7'],
  ['M30 Bremsen des anderen nicht gemerkt', 'verkehr.js', 'a.nbAcc = acc;', 'a.nbAcc = 0;', 'N8']
];
