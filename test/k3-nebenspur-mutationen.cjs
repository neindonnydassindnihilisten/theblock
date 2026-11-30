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
  ['M7 Rand 1 m statt 0,12 m', 'verkehr.js', 'rand_m: 0.12', 'rand_m: 1.0', 'N4'],
  ['M8 ohne Rand', 'verkehr.js', 'rand_m: 0.12', 'rand_m: 0', 'N1,N2,N7'],
  ['M9 Grenze 12 m statt 6 m (Klasse gross 7,5 m nicht mehr dabei)', 'verkehr.js', 'lang_m: 6.0', 'lang_m: 12.0', 'N2'],
  ['M10 auch über die Kreuzung hinaus (Ende der Spur nicht beachtet)', 'verkehr.js', 'if (ca.pos + sa > ca.L) return false;', '', 'N4'],
  ['M13 halbe Bremsung', 'verkehr.js', STUFE, 'brems = Math.max(brems, hi * NB.brems_schritt / 2);', 'N1,N2,N7'],
  ['M14 immer volle Bremsung', 'verkehr.js', STUFE, 'brems = Math.max(brems, NB.brems_max);', 'N8'],
  ['M15 Bremsung nicht angewandt', 'verkehr.js', 'if (f.nbBrems) acc = Math.min(acc, -f.nbBrems);', '', 'N1,N2,N7'],
  ['M16 Kern ohne Marke', 'verkehr.js', '// AUSBAU-B Anfang (B1f, Lauf 10', '// (B1f, Lauf 10', 'N6'],
  ['M17 der Hintere nicht einen Schritt voraus', 'verkehr.js', 'const ta = t_ + NB.schritt_s,', 'const ta = t_,', 'N2,N7'],
  ['M18 Stufen von 2 m/s² statt 0,25', 'verkehr.js', 'brems_schritt: 0.25', 'brems_schritt: 2', 'N8'],
  ['M19 der andere steht in der Vorausschau', 'verkehr.js', 'this.kastenAuf(bx, x, x.d + wegX(t_))', 'this.kastenAuf(bx, x, x.d)', 'N1,N2,N7,N8'],
  ['M20 höchstens 3 m/s² (reicht spät nicht)', 'verkehr.js', 'brems_max: 9.0', 'brems_max: 3.0', 'N7'],
  ['M21 ohne Rangfolge bei gleicher Lage (beide geben nach)', 'verkehr.js', HINTEN, 'if ((xp < ca.pos && !gleich) && x.v >= NB.steh_v) continue;', 'N10'],
  ['M22 steht der Hintere, gibt der Vordere trotzdem nicht nach', 'verkehr.js', ' && x.v >= NB.steh_v) continue;', ') continue;', 'N11'],
  ['M23 der andere nur bremsend vorausgesagt', 'verkehr.js', 'wegeX = [t_ => x.v * t_].concat(', 'wegeX = [].concat(', 'N1,N2,N7,N8,N10,N11'],
  ['M32 der Hintere schneller werdend statt gleich schnell', 'verkehr.js', 'const w0 = ta => a.v * ta;', 'const w0 = ta => a.v * ta + 0.9 * ta * ta;', 'N1,N2,N7,N8'],
  ['M33 kein Lösen nach Regel 8 (beide warten für immer)', 'verkehr.js', '{ (a.nbFrei = a.nbFrei || new Set()).add(x.nr); continue; }', '{ }', 'N14'],
  ['M34 Regel 8 ohne Geduld (fährt sofort)', 'verkehr.js', 'wa > (STIL[a.fahrstil] || STIL.normal).geduld_s &&', 'wa >= 0 &&', 'N11'],
  ['M35 Gleichstand bis 1 m', 'verkehr.js', 'const gleich = Math.abs(xp - ca.pos) < 1e-6;', 'const gleich = Math.abs(xp - ca.pos) < 1.0;', 'N10'],
  ['M36 Warten nie gezählt', 'verkehr.js', 'if (f.nbBrems && a.v < NB.steh_v) a.nbWarte = (a.nbWarte || 0) + dt;', 'if (false) a.nbWarte = 0;', 'N14'],
  ['M37 Lage nach dem eigenen Schritt (wer zuerst fuhr, liegt vorn)', 'verkehr.js', 'xp = (xv && xv[0] === x.seg ? xv[1] : x.d) * ca.L / ts.L.l;', 'xp = x.d * ca.L / ts.L.l;', 'N10'],
  ['M38 gleich lang gewartet nur genau gleich', 'verkehr.js', 'warte_gleich_s: 0.15', 'warte_gleich_s: 0', 'N14'],
  ['M30 Bremsen des anderen nicht gemerkt', 'verkehr.js', 'a.nbAcc = acc;', 'a.nbAcc = 0;', 'N8'],
  // B1h (Lauf 13, 29.11.2026; Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md Abschnitt 6): je Teilregel eine
  ['MH1 Anfahren des Vorderen nicht gerechnet', 'verkehr.js', 'w.lang = true; wegeX.push(w);', '', 'N15,N5'],
  ['MH2 Anfahren des Vorderen nur 4 s voraus', 'verkehr.js', '(wegX.lang ? GG.zeit_s : NB.zeit_s)', 'NB.zeit_s', 'N15,N5'],
  ['MH3 ohne Puffer', 'verkehr.js', 'puffer_m: 1.0', 'puffer_m: 0', 'N15,N5'],
  ['MH4 eigenes Anfahren nicht gerechnet', 'verkehr.js', '(b === 0 && !!wAn && trifft1(0, wegX, wAn))', 'false', 'N15,N5'],
  ['MH5 steht der Hintere, gibt der Vordere schon bei der Zugabe nach', 'verkehr.js', "if (xp < ca.pos && !gleich && x.v < NB.steh_v && !wegeX.some(w => trifft1(0, w, null, true) || (!!wAn && trifft1(0, w, wAn, true)))) continue;", '', 'N15,N5'],
  ['MH6 Regel 8 auch gegen einen, der auf den Gegenverkehr wartet', 'verkehr.js', '&& !((x.ggHaltVor ?? x.ggHalt) && wegeX.some(w => trifft1(0, w, wAn || null, true)))', '', 'N5,N15'],
  ['MH7 bleibt nicht hinter der Nase des stehenden Vorderen', 'verkehr.js', 'const halt = x.v < NB.steh_v;', 'const halt = false;', 'N15,N5'],
  ['MH9 keine Suche ohne Puffer (wer schon im Puffer ist, hält mit 9 m/s²)', 'verkehr.js', 'if (hi === Math.round(NB.brems_max / NB.brems_schritt) && x.v < NB.steh_v) { ohneP = true;', 'if (false) { ohneP = true;', 'N8'],
  ['MH10 Halten hinter der Nase sofort statt ab halt_b', 'verkehr.js', 'if (bh >= GG.halt_b || a.nbHalt || D <= 0.05) {', 'if (bh > 0 || D <= 0.05) {', 'N15,N5,N8,N3'],
  // Lauf 13, nach dem Lauf gegen alle Prüfungen (b13-gegenproben-alle.txt): MH2, MH5, MH6, MH10 sind einzeln ohne Wirkung, zusammen nötig – ohne alle vier (Fassung 3) N5 mit 9 Berührungen
  ['MH11 MH2, MH5, MH6 und MH10 zusammen', 'verkehr.js', ['(wegX.lang ? GG.zeit_s : NB.zeit_s)', "if (xp < ca.pos && !gleich && x.v < NB.steh_v && !wegeX.some(w => trifft1(0, w, null, true) || (!!wAn && trifft1(0, w, wAn, true)))) continue;", '&& !((x.ggHaltVor ?? x.ggHalt) && wegeX.some(w => trifft1(0, w, wAn || null, true)))', 'if (bh >= GG.halt_b || a.nbHalt || D <= 0.05) {'], ['NB.zeit_s', '', '', 'if (bh > 0 || D <= 0.05) {'], 'N5'],
  // Lauf 14 (30.11., b14-gegenproben.txt): Teilmengen gegen N5/N15 und gegen alle 15 – nur MH2+MH6 ist rot (N5): beide fangen dieselbe Lage (der Nachbar fährt neben den wartenden langen Wagen),
  // jede allein reicht; MH5 und MH10 sind in keiner Zusammenstellung ohne MH2+MH6 rot (B1h-Teile fangen ihre Folgen ab). M38 ist äquivalent (die Zahl wählt nur, wer fährt), M22 verschiebt nur den Zeitpunkt.
  ['MH12 MH2 und MH6 zusammen', 'verkehr.js', ['(wegX.lang ? GG.zeit_s : NB.zeit_s)', '&& !((x.ggHaltVor ?? x.ggHalt) && wegeX.some(w => trifft1(0, w, wAn || null, true)))'], ['NB.zeit_s', ''], 'N5'],
];
