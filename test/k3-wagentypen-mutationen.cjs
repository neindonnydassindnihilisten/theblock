// THE BLOCK – Gegenproben der Prüfung „Wagentypen im Verkehr“ B2 (Spur B, Ausbau-Lauf 5, 28.11.2026; F65, F68, F72, F73): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz, Prüfungen].
// Jede Mutation muss im selben Modus wie der Vergleichslauf mindestens eine ihrer Prüfungen rot machen; je Regel und je Zahl mindestens eine.
// Nicht als Gegenprobe: „Fraktion nicht ausgeschlossen“ (alle Modelle mit Fraktion stehen im Katalog in den Klassen Einsatz oder Crew und fallen schon über die Klasse heraus – gleichwertig)
// und „eigener Strang fehlt“ (ändert, welche Würfe die Blase mit Typen macht, aber keine Regel; ohne Typen gleich – W6 prüft das).
'use strict';
const WAHL = 'for (const m of K) s += m.gewicht; let r = z.zahl() * s;\n      for (const m of K) { r -= m.gewicht;';
const ZONE = '(!m.zonen.length || m.zonen.some(z => zonen.includes(z)))', ZEIT = "(!m.zeit || m.zeit === zeit || (m.zeit === 'tag' && zeit === 'frueh'))";
module.exports = [
  ['T01 Häufigkeit egal (alle Modelle gleich oft)', 'wagentypen.js', WAHL, 'for (const m of K) s += 1; let r = z.zahl() * s;\n      for (const m of K) { r -= 1;', 'W1'],
  ['T02 Zonen egal', 'wagentypen.js', ZONE, 'true', 'W1,W2'],
  ['T03 Tageszeit egal', 'wagentypen.js', ZEIT, 'true', 'W1,W2'],
  ['T04 Tag-Modelle nicht am frühen Morgen', 'wagentypen.js', ZEIT, '(!m.zeit || m.zeit === zeit)', 'W1'],
  ['T05 Nacht erst ab 22 Uhr', 'wagentypen.js', 'h >= 20 || h < 6', 'h >= 22 || h < 6', 'W1'],
  ['T06 Länge nicht begrenzt', 'wagentypen.js', 'return m.laenge <= max_l && ', 'return ', 'W1,W3'],
  ['T07 kein Ersatz aus „normal“', 'wagentypen.js', "if (!K.length) K = this.liste.filter(m => m.klasse === 'normal' && this.passt(m, zonen, zeit, ml));", '', 'W1'],
  ['T08 Linienbus nicht ausgeschlossen', 'wagentypen.js', "aus: ['linienbus', 'gabelstapler']", "aus: ['gabelstapler']", 'W1'],
  ['T10 Länge 1 m zu lang', 'wagentypen.js', 'laenge: f.laenge_m,', 'laenge: f.laenge_m + 1,', 'W1,W2'],
  ['T11 Höchsttempo in km/h statt m/s', 'wagentypen.js', 'vmax: f.vmax_kmh / 3.6,', 'vmax: f.vmax_kmh,', 'W1,W4'],
  ['T12 Fahrstil ungedämpft', 'wagentypen.js', 'daempfung: 0.5', 'daempfung: 1', 'W4'],
  ['T13 Fahrstil kommt nicht an', 'verkehr.js', ' * (o.stil ?? 1) };', ' };', 'W4'],
  ['T14 Höchsttempo nicht beim Fahren', 'verkehr.js', "seg.art === 'bogen' ? seg.v0 : 99, a.vmax || 99);", "seg.art === 'bogen' ? seg.v0 : 99);", 'W4'],
  ['T15 Anteil „besonders“ fehlt', 'verkehr.js', "if (zt.zahl() < T_.besonders) kl_ = 'besonders';", 'zt.zahl();', 'W2'],
  ['T16 Anteil „besonders“ doppelt', 'verkehr.js', "if (zt.zahl() < T_.besonders) kl_ = 'besonders';", "if (zt.zahl() < 2 * T_.besonders) kl_ = 'besonders';", 'W2'],
  ['T17 lange Modelle auch auf kleinen Straßen', 'verkehr.js', 'LANG_KL.includes(klS) ? Infinity : 6', 'Infinity', 'W3'],
  ['T18 Ausparken ohne Längengrenze', 'verkehr.js', 'max_l: park ? PARK_MAX :', 'max_l: park ? Infinity :', 'W3'],
  ['T19 Sicht und Platz mit der Länge der Klasse', 'verkehr.js', 'const L_ = m_ ? m_.laenge : LAENGE[kl_];', 'const L_ = LAENGE[kl_];', 'W2,W3'],
  ['T20 Platz beim Erzeugen für 4,5 m', 'verkehr.js', 'if (x.d < d && d - l - x.d <', 'if (x.d < d && d - 4.5 - x.d <', 'W3'],
  ['T22 Parkverbot ohne das längste Modell', 'verkehr.js', 'const L2 = LAENGSTE, B2 =', 'const L2 = 7.5, B2 =', 'W5'],
  ['T23 Parkverbot des längsten Modells ohne Bögen', 'verkehr.js', 'else if (gr(s.b.von[0]) && gr(s.b.nach[0])) {', 'else if (false) {', 'W5'],
  ['T24 längstes Modell 8,5 m gerechnet', 'verkehr.js', 'const LAENGSTE = 12.0,', 'const LAENGSTE = 8.5,', 'W5'],
  ['T25 Zone vom ersten Viertel statt vom Ort', 'wagentypen.js', 'const v = this.viertel.find(q => innen(q.p, x, y));', 'const v = this.viertel[0];', 'W1,W2'],
  ['T27 Modell nicht im Wagen', 'verkehr.js', 'modell: o.modell || null,', 'modell: null,', 'W2'],
  ['T28 Parkverbot des längsten Modells auch auf kleinen Straßen', 'verkehr.js', "gr = r => LANG_KL.includes(N.richtungen[r].kl);", 'gr = r => true;', 'W5'],
  ['T29 Fahrstil mit Dämpfung 0,4 (Fehlervariante m01 des zweiten Prüfers B1e/B2)', 'wagentypen.js', 'daempfung: 0.5', 'daempfung: 0.4', 'W4'],
  ['T30 Nacht nur bis 5 Uhr (m02)', 'wagentypen.js', 'h >= 20 || h < 6', 'h >= 20 || h < 5', 'W1'],
  ['T31 Zone aus einem 200-m-Raster (m04)', 'wagentypen.js', 'const v = this.viertel.find(q => innen(q.p, x, y));', 'const v = this.viertel.find(q => innen(q.p, Math.floor(x / 200) * 200 + 100, Math.floor(y / 200) * 200 + 100));', 'W1,W2'],
  ['T32 lange Wagen ohne Ziel in jede Ausfahrt (Befund 7)', 'verkehr.js', 'rausFuer(a, raus) { if (a.l <= 6) return raus;', 'rausFuer(a, raus) { return raus;', 'W3'],
  ['T33 lange Wagen parken ein (Befund 9)', 'verkehr.js', 'if (p && a.l <= PARK_MAX) {', 'if (p) {', 'W3'],
  ['T34 Heck beim Entstehen im Knoten erlaubt (Befund 10)', 'verkehr.js', 'if (pos < L_ + 2) continue;', '', 'W3'],
];
