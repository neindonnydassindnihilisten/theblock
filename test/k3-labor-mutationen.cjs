// THE BLOCK – Gegenproben der Prüfung Labor (test/k3-labor.cjs): Mutationen des Kerns src/k3/labor.js und der neuen Stelle einlege in src/k3/ware.js (F65).
// Je Regel und Zahl des Bauzettels (docs/plan/bauzettel-ware-ab.md, Abschnitt 7) mindestens eine. Lauf 7, 28.11.2026, Auftrag 2026-11-28-1910-ausbau-a.
'use strict';
const K = 'src/k3/labor.js', W = 'src/k3/ware.js';
module.exports = [
  ['L01 Kosten 40 000 DM', K, 'kosten_pf: 4500000,', 'kosten_pf: 4000000,'],
  ['L02 Lager 13', K, 'lager_max: 12,', 'lager_max: 13,'],
  ['L03 zwei Labore', K, 'max: 1,', 'max: 2,'],
  ['L04 Takt 1:50 h', K, 'takt_s: 7200,', 'takt_s: 6600,'],
  ['L05 Haustür 6 m', K, 'nah_m: 5,', 'nah_m: 6,'],
  ['L06 auch wohlhabend', K, "schichten: ['arm', 'einfach'],", "schichten: ['arm', 'einfach', 'wohlhabend'],"],
  ['L07 nur einfach', K, "schichten: ['arm', 'einfach'],", "schichten: ['einfach'],"],
  ['L08 gesucht erst ab Stufe 2', K, 'gesucht_ab: 1', 'gesucht_ab: 2'],
  ['L09 fremde Wohnung', K, "if (!X.eigen) return this._nein('nicht_deine');", ''],
  ['L10 zweites Labor erlaubt', K, "this._pruefe_besitz(); if (this.labor) return this._nein('schon_eins');", 'this._pruefe_besitz();'],
  ['L11 Sorte ungeprüft', K, "if (!this.wa.sorte(sorte)) return this._nein('unbekannt');", ''],
  ['L12 Einrichten im Gewahrsam', K, "if (!X) return this._nein('nicht_moeglich');\n      if (this.gewahrsam()) return this._nein('gewahrsam');", "if (!X) return this._nein('nicht_moeglich');"],
  ['L13 Einrichten aus dem Auto', K, "if (this.gewahrsam()) return this._nein('gewahrsam');\n      if (this.unterwegs()) return this._nein('unterwegs');\n      if (!X.eigen)", "if (this.gewahrsam()) return this._nein('gewahrsam');\n      if (!X.eigen)"],
  ['L14 Einrichten ohne Abstand', K, "if (this._abstand(X) > this.R.nah_m) return this._nein('zu_weit');\n      if (!this.g.vernichte", "if (!this.g.vernichte"],
  ['L15 Geld sauber zuerst', K, "'auswaerts', { wie: 'schwarz_zuerst' })", "'auswaerts', { wie: 'sauber_zuerst' })"],
  ['L16 Geld in eine Kasse statt nach auswärts', K, "this.g.vernichte('sp:bar', this.R.kosten_pf, 'auswaerts', { wie: 'schwarz_zuerst' })", "this.g.buche('sp:bar', 'bank:Schweinspart', this.R.kosten_pf, 'labor', { wie: 'schwarz_zuerst' })"],
  ['L17 Einrichten ohne Geld', K, "if (!this.g.vernichte('sp:bar', this.R.kosten_pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return this._nein('kein_geld');", ''],
  ['L18 volles Lager sammelt Zeit an', K, 'if (L.lager >= this.R.lager_max) { L.seit = t; return; }', 'if (L.lager >= this.R.lager_max) return;'],
  ['L19 Uhr springt auf jetzt (angefangenes Stück verloren)', K, 'L.seit = L.lager >= this.R.lager_max ? t : L.seit + k * this.R.takt_s;', 'L.seit = t;'],
  ['L20 Lager über die Grenze', K, 'const n = Math.min(k, this.R.lager_max - L.lager);', 'const n = k;'],
  ['L21 ein Stück je Schritt (Zeitsprung)', K, 'const k = Math.floor((t - L.seit) / this.R.takt_s); if (k <= 0) return;', 'const k = Math.min(1, Math.floor((t - L.seit) / this.R.takt_s)); if (k <= 0) return;'],
  ['L22 Abholen ohne Abstand', K, "const X = this.im.wohnungen.get(id); if (this._abstand(X) > this.R.nah_m) return this._nein('zu_weit');", 'const X = this.im.wohnungen.get(id);'],
  ['L23 Abholen im Gewahrsam', K, "abhole(id) {\n      if (this.gewahrsam()) return this._nein('gewahrsam');", 'abhole(id) {'],
  ['L24 Abholen aus dem Auto', K, "abhole(id) {\n      if (this.gewahrsam()) return this._nein('gewahrsam');\n      if (this.unterwegs()) return this._nein('unterwegs');", "abhole(id) {\n      if (this.gewahrsam()) return this._nein('gewahrsam');"],
  ['L25 Abholen an fremder Wohnung', K, "if (!L || L.wohnung !== id) return this._nein('kein_labor');", "if (!L) return this._nein('kein_labor');"],
  ['L26 Abholen ohne Herstellen bis jetzt', K, "this._stelle_her(); if (L.lager <= 0) return this._nein('leer');", "if (L.lager <= 0) return this._nein('leer');"],
  ['L27 Lager wird beim Abholen ganz leer', K, 'L.lager -= n; this.z.abgeholt += n;', 'L.lager = 0; this.z.abgeholt += n;'],
  ['L29 Verkauf lässt das Labor', K, 'if (L && !this.im.eigen(L.wohnung)) {', 'if (false) {'],
  ['L30 Verkauf erst im nächsten Schritt erkannt', K, "this._pruefe_besitz(); const L = this.labor; if (!L || L.wohnung !== id) return this._nein('kein_labor');", "const L = this.labor; if (!L || L.wohnung !== id) return this._nein('kein_labor');"],
  ['L31 Festnahme nimmt das Labor', K, 'schritt(dt, welt) { this.welt = welt; this._pruefe_besitz(); this._stelle_her(); }', 'schritt(dt, welt) { this.welt = welt; if (this.gewahrsam()) this.labor = null; this._pruefe_besitz(); this._stelle_her(); }'],
  ['L32 Prüfsumme ohne Lager', K, 'L ? L.lager : -1, L ? L.seit : -1', 'L ? L.seit : -1'],
  ['L33 Prüfsumme ohne Uhr', K, 'L ? L.lager : -1, L ? L.seit : -1', 'L ? L.lager : -1'],
  ['L34 Prüfsumme ohne Sorte', K, 'L ? nr(L.sorte) : -1,', ''],
  ['L35 nächstes Stück falsch bei vollem Lager', K, 'if (!L || L.lager >= this.R.lager_max) return null;', 'if (!L) return null;'],
  ['L36 Einrichten beginnt mit Lager 1', K, "this.labor = { wohnung: id, sorte, lager: 0, seit: this.jetzt() };", "this.labor = { wohnung: id, sorte, lager: 1, seit: this.jetzt() };"],
  ['L37 einlege ohne Grenze', W, 'const k = Math.min(n, this.R.tasche_max - this.in_tasche()); if (k <= 0) return 0;', 'const k = n; if (k <= 0) return 0;'],
  ['L38 einlege unbekannte Sorte', W, "if (!this.sorte(sorte) || !(Number.isInteger(n) && n >= 1)) return 0;", "if (!(Number.isInteger(n) && n >= 1)) return 0;"],
  // Lauf 8: die Bedingung in einlege anders geschrieben, damit die Stelle der Gegenprobe M22 der Ware („halbe Stück erlaubt“) wieder genau einmal vorkommt (LA13); L39 prüft jetzt halbe Stück (negative Mengen fängt schon die Grenze ab)
  ['L39 einlege halbe Stück', W, "if (!this.sorte(sorte) || !(Number.isInteger(n) && n >= 1)) return 0;", "if (!this.sorte(sorte)) return 0;"],
  // Lauf 8 (Gegenproben-Lauf 35/39): Fälle für die nicht erkannten L18, L26 nachgetragen (test LB3, LB4)
  ['L40 Selbstprüfung sieht zu volles Lager nicht', K, 'lager: L && (L.lager < 0 || L.lager > this.R.lager_max || !Number.isInteger(L.lager)) ? 1 : 0', 'lager: 0']
];
