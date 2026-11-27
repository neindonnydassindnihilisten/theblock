// THE BLOCK – Gegenproben der Prüfung „Befunde Verkehr“ B1 (Spur B, Ausbau-Lauf 1, 27.11.2026; F65, F68, F72, F73): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz].
// Jede Mutation muss im selben Modus wie der Vergleichslauf mindestens eine Prüfung rot machen, die ohne Mutation grün ist; je Regel und je Zahl der Berichtigung mindestens eine.
'use strict';
module.exports = [
  // ---------- B1a: Blase und Regel 18 prüfen den ganzen Wagen ----------
  ['A01 Erzeugen fragt nur die Nase (Stand vor B1a)', 'verkehr.js', 'if (this.V.teileBei(q.s.id, pos, LMAX).some(sicht) ||', 'if (sicht(p) ||'],
  ['A02 Erzeugen: Sicht nur für die halbe Länge', 'verkehr.js', 'this.V.teileBei(q.s.id, pos, LMAX).some(sicht)', 'this.V.teileBei(q.s.id, pos, LMAX / 2).some(sicht)'],
  ['A03 Erzeugen zu streng (30 m)', 'verkehr.js', 'this.V.teileBei(q.s.id, pos, LMAX).some(sicht)', 'this.V.teileBei(q.s.id, pos, 30).some(sicht)'],
  ['A04 Erzeugen ohne Sichtfrage', 'verkehr.js', 'this.V.teileBei(q.s.id, pos, LMAX).some(sicht)', 'this.V.teileBei(q.s.id, pos, LMAX).some(() => false)'],
  ['A05 größte Länge 4,4 m statt 7,5 m', 'verkehr.js', 'const LMAX = Math.max(...Object.values(LAENGE));', 'const LMAX = 4.4;'],
  ['A06 Entfernen (Blase) fragt nur die Nase (Stand vor B1a)', 'verkehr.js', 'if (this.V.imBlick(a, sicht)) continue;', 'if (sicht(q)) continue;'],
  ['A07 Blase entfernt nie', 'verkehr.js', 'if (this.V.imBlick(a, sicht)) continue;', 'if (true) continue;'],
  ['A08 ganzer Wagen ohne die Mitte', 'verkehr.js', 'return !!(sicht(t[0]) || sicht(t[1]) || sicht(t[2]));', 'return !!(sicht(t[0]) || sicht(t[2]));'],
  ['A09 ganzer Wagen ohne das Heck', 'verkehr.js', 'return !!(sicht(t[0]) || sicht(t[1]) || sicht(t[2]));', 'return !!(sicht(t[0]) || sicht(t[1]));'],
  ['A10 ganzer Wagen ohne die Nase', 'verkehr.js', 'return !!(sicht(t[0]) || sicht(t[1]) || sicht(t[2]));', 'return !!(sicht(t[1]) || sicht(t[2]));'],
  ['A11 Regel 18 fragt nur die Nase (Stand vor B1a)', 'verkehr.js', '!(this.o.sichtbar && this.imBlick(a, this.o.sichtbar))', '!(this.o.sichtbar && this.o.sichtbar(this.lage(a)))'],
  ['A12 Regel 18 greift nie', 'verkehr.js', 'if (a.warten > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 4500 && !(this.o.sichtbar && this.imBlick'],
  ['A13 Regel 18 schon nach 40 s', 'verkehr.js', 'if (a.warten > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 40 && !(this.o.sichtbar && this.imBlick'],
  ['A14 Regel 18 erst nach 50 s', 'verkehr.js', 'if (a.warten > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 50 && !(this.o.sichtbar && this.imBlick'],
  ['A15 Blase entfernt Stehende schon nach 3 s', 'verkehr.js', '(d > 120 && a.steht > 5 && !amRot)', '(d > 120 && a.steht > 3 && !amRot)'],
  ['A16 Blase entfernt Stehende erst nach 8 s', 'verkehr.js', '(d > 120 && a.steht > 5 && !amRot)', '(d > 120 && a.steht > 8 && !amRot)'],
  ['A17 Blase entfernt Stehende erst ab 160 m', 'verkehr.js', '(d > 120 && a.steht > 5 && !amRot)', '(d > 160 && a.steht > 5 && !amRot)'],
  ['A18 Heck des Wagens liegt auf der Mitte', 'verkehr.js', 'return [f, k, { x: 2 * k.x - f.x, y: 2 * k.y - f.y }]; }', 'return [f, k, { x: k.x, y: k.y }]; }'],
  ['A19 Erzeugen: Heck vor statt hinter der Nase', 'verkehr.js', 'if (d >= l) h = lage(s.L, d - l); else {', 'if (d >= l) h = lage(s.L, d + l); else {'],
  ['A20 Zähler „im Bild erzeugt“ zählt jeden Wagen', 'verkehr.js', 'if (this.V.imBlick(a, sicht)) this.z.im_bild_erzeugt++;', 'if (true) this.z.im_bild_erzeugt++;']
];
