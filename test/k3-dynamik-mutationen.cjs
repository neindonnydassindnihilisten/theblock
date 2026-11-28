// THE BLOCK – Gegenproben der Prüfung „Verkehrsdynamik“ B3 (Spur B, Ausbau-Lauf 5, 28.11.2026; F65, F68, F72, F73): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz, Prüfungen].
// Nicht als Gegenprobe (gleichwertig, nachgerechnet 28.11.): „auch über die Kreuzung vorbei“ – die Haltelinien-Regel (25 m) schließt für einen Pkw jeden Fall der Kreuzungs-Regel
// (fertig 15 m vor dem Ende) schon ein; „Einsatzwagen gibt die Freigabe bei Rot zurück“ – die Freigabe wird jeden Schritt neu vergeben, er fährt trotzdem.
'use strict';
const START = 'if (s.art !== \'spur\' || a.typ || a.quer || a.vorbeiSpur || a.platz || a.einsatz || a.v > 0.5 || a.warten < VB.warten_s) return;';
module.exports = [
  ['V01 nie vorbeifahren (Stand vor B3a)', 'verkehr.js', START, 'return;', 'D1,D2,D4'],
  ['V02 Gegenverkehr nicht geprüft', 'verkehr.js', 'for (const y of gs.autos) { if (y.d > w0 && y.d - y.l < w1) return; if (y.d <= w0 && w0 - y.d < Math.max(y.v, 3) * T + 10) return; if (y.vorbei) return; }', '', 'D2'],
  ['V03 Anfahrt des Gegenverkehrs nicht gerechnet', 'verkehr.js', 'if (y.d <= w0 && w0 - y.d < Math.max(y.v, 3) * T + 10) return;', '', 'D2'],
  ['V04 auch in der Schlange vorbei', 'verkehr.js', 'if (i >= 2 && s.autos[i - 2].d - s.autos[i - 2].l - x.d < VB.vor_frei_m) return;', '', 'D3'],
  ['V05 auch an der Haltelinie vorbei', 'verkehr.js', ' || s.L.l - x.d < VB.linie_m) return;', ') return;', 'D3'],
  ['V07 Standzeit des Stehenden egal', 'verkehr.js', ' || (x.stand || 0) < VB.steht_s', '', 'D1,D3'],
  ['V08 schnell vorbei', 'verkehr.js', 'if (a.vorbei) v0 = Math.min(v0, VB.v);', '', 'D1'],
  ['V09 nur halb auf die Gegenspur', 'verkehr.js', 'dx: q.x - p.x, dy: q.y - p.y, k: 0', 'dx: (q.x - p.x) / 2, dy: (q.y - p.y) / 2, k: 0', 'D1'],
  ['V10 zurück, bevor das Heck vorbei ist', 'verkehr.js', 'a.d - a.l > x.d + VB.hinten_m ||', 'a.d > x.d ||', 'D1'],
  ['V11 Gegenverkehr sieht den Vorbeifahrenden nicht', 'verkehr.js', "if (this.vorbeiPunkte && this.vorbeiPunkte.length) { const L = this.vorbeiPunkte.filter(q => q.gs === a.seg);", "if (false) { const L = [];", 'D2'],
  ['V12 Nachbarspur nicht genutzt', 'verkehr.js', 'for (const sp of R.spuren) { if (Math.abs(sp.i - s.i) !== 1) continue;', 'for (const sp of R.spuren) { if (true) continue;', 'D4'],
  ['V13 Reihenfolge auf der Spur nicht nachgeführt', 'verkehr.js', '        this.sortiere(s);\n', '', 'D2'],
  ['V14 der Stehende bleibt Vordermann', 'verkehr.js', 'if (a.vorbei && seg.autos[j] === a.vorbei.x) j--;', '', 'D1'],
  // ---------- B3b Einsatzwagen ----------
  ['Z01 niemand macht Platz', 'verkehr.js', "if (!c.platz && sg.art === 'spur') {", 'if (false) {', 'D5'],
  ['Z02 nur 0,5 m nach rechts', 'verkehr.js', 'rechts_m: 1.4,', 'rechts_m: 0.5,', 'D5'],
  ['Z03 Einsatzwagen hält bei Rot wie alle', 'verkehr.js', 'if (this.phasen[b.knoten] && !a.einsatz) {', 'if (this.phasen[b.knoten]) {', 'D6'],
  ['Z04 kein Vorrang am Knoten (G14 fehlt)', 'verkehr.js', 'if (!a.einsatz && this.einsatzDa) for', 'if (false) for', 'D6'],
  ['Z05 Fahrt bei Rot als normales Rot gezählt', 'verkehr.js', 'if (a.einsatz) this.z.einsatz_rot = (this.z.einsatz_rot || 0) + 1; else this.z.rot_gefahren++;', 'this.z.rot_gefahren++;', 'D6'],
  ['Z06 Einsatzwagen sieht Stehende als Vordermann', 'verkehr.js', 'if (a.einsatz) while (j >= 0 && seg.autos[j].platz && seg.autos[j].platz.wegen === a && seg.autos[j].platz.k > 0.6) j--;', '', 'D5'],
  ['Z07 Einsatzwagen weicht nicht nach links aus', 'verkehr.js', 'links_m: 0.8,', 'links_m: 0,', 'D5'],
  ['Z08 Reihenfolge auf der Spur des Einsatzwagens nicht nachgeführt', 'verkehr.js', "for (const e of this.autos) if (e.einsatz) { const sg = this.seg.get(e.seg); if (sg.art === 'spur') this.sortiere(sg); }", '', 'D5'],
  // ---------- B3c Fahrstile, B3d Abfluss ----------
  ['F01 Fahrstil ohne Wirkung', 'verkehr.js', 'const P_ = STIL[a.fahrstil] || STIL.normal;', 'const P_ = STIL.normal;', 'D7'],
  ['F02 Anteile für alle Klassen gleich', 'verkehr.js', 'const A = STIL_ANTEIL[klasse] || STIL_ANTEIL.standard,', 'const A = STIL_ANTEIL.standard,', 'D7'],
  ['F03 Kern-Wagen mit Zufallsstil', 'verkehr.js', ": a.typ ? 'normal' : stilWahl(klasse, a.nr);", ': stilWahl(klasse, a.nr);', 'D7'],
  ['F04 forsch mit langer Zeitlücke', 'verkehr.js', 'forsch: { T: 1.0, a: 1.8,', 'forsch: { T: 1.6, a: 1.8,', 'D7'],
  ['F05 kein Pulk an der Ampel (Stand vor B3d)', 'verkehr.js', 'const pulk = x => x.v > PULK_V &&', 'const pulk = x => false &&', 'D8'],
  ['F07 forsch erst ab 25 s ungeduldig', 'verkehr.js', 'forsch: { T: 1.0, a: 1.8, geduld_s: 15 }', 'forsch: { T: 1.0, a: 1.8, geduld_s: 25 }', 'D7'],
  ['F08 vorsichtig schon ab 25 s ungeduldig', 'verkehr.js', 'vorsichtig: { T: 1.6, a: 1.2, geduld_s: 35 }', 'vorsichtig: { T: 1.6, a: 1.2, geduld_s: 25 }', 'D7'],
  ['F09 Ungeduld für alle ab 25 s (Stand vor B3c)', 'verkehr.js', 'const geduld = a.warten > (STIL[a.fahrstil] || STIL.normal).geduld_s ? 0.6 : 1.0;', 'const geduld = a.warten > 25 ? 0.6 : 1.0;', 'D7'],
  ['F10 Ungeduld ohne Wirkung', 'verkehr.js', '.geduld_s ? 0.6 : 1.0;', '.geduld_s ? 1.0 : 1.0;', 'D7'],
  ['F06 Pulk auch hinter Stehenden', 'verkehr.js', 'const pulk = x => x.v > PULK_V &&', 'const pulk = x => x.v >= 0 &&', 'D8'],
];
