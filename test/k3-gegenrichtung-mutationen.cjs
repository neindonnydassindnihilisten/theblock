// THE BLOCK – Gegenproben der Prüfung B1g „Lange Wagen und die Gegenrichtung an Knicken“ (Spur B, Lauf 11, 29.11.2026; Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md):
// je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz, Prüfungen]. Jede Stelle muss genau einmal im Kern vorkommen; jede Mutation muss mindestens eine der genannten Prüfungen rot machen
// (je Regel und je Zahl der Regel eine). Eine grüne Gegenprobe vor dem Streichen ohne Einschränkung gegen alle Prüfungen laufen lassen (LB31).
// Gestrichen (29.11., Lauf 11, nach dem Lauf gegen alle 19 Prüfungen, art/karte3/ausbau-b/b1g-gegenproben-voll.txt): M5, M12 (Code gestrichen, gleichwertig), M8 (Code gestrichen),
// M11 und M25 (auf einer gemeinsamen Linie oder überall „ragt“ zu sein, ändert keine Rolle, die Berührung entscheidet), M20 (Gegenspuren lang genug), M29, M35, M36 (Mitnahmen in B1f gestrichen),
// M40, M43, M44 (Spurende: auf Karte 3 reicht an keiner der 25 Engstellen der Straßen mit langen Wagen die Zone ans Spurende; die 5 Zonen dort berühren keinen Gegenverkehr –
// nicht messbar auf dieser Karte, der Code bleibt nach Befund 2.5 des zweiten Prüfers; offen im Kurzstand)
'use strict';
const GIBT = 'let gibt = na && nx && aF === xF ? !vorA : r0.tx && xF ? !(r0.ta && aF && vorA) : (r0.ta && !aF);';
const FEST = 'const fest = (c, cl, n) => !!n && (!this.kannHalten(c, n[0] - cl.pos) || !!c.ggDraengt);';
const VORA = 'vorA = a.l < x.l || (a.l === x.l && a.nr < x.nr);';
const GEDULD = 'if (a.v < GG.steh_v && x.v < GG.steh_v && !(x.ggFrei && x.ggFrei.has(a.nr)) && wa > geduld && ';
module.exports = [
  ['M1 Regel aus (keiner wartet)', 'verkehr.js', '{ const gg = this.gegenspur(a, f); if (gg) f.ggBrems = gg; }', '{ }', 'G1,G2,G5'],
  ['M2 Vorrang umgekehrt (der Gegenverkehr wartet)', 'verkehr.js', GIBT, 'let gibt = (r0.ta || r0.tx) && !(na && nx && aF === xF ? !vorA : r0.tx && xF ? !(r0.ta && aF && vorA) : (r0.ta && !aF));', 'G3'],
  ['M3 nie „schon drin oder kann nicht halten“', 'verkehr.js', FEST, 'const fest = () => false;', 'G7,G14'],
  ['M4 „kann nicht mehr halten“ zählt nur, wenn schon drin', 'verkehr.js', '(!this.kannHalten(c, n[0] - cl.pos) || !!c.ggDraengt)', '(cl.pos >= n[0] || !!c.ggDraengt)', 'G7'],
  ['M6 Anfahren des Wartenden nicht vorausgerechnet', 'verkehr.js', 'if (wan) w0.push(wan);', '', 'G9'],
  ['M7 Gegenverkehr nur gleich schnell (nicht schneller)', 'verkehr.js', 'if (x.v >= GG.steh_v) { const w = anfahren(x, cx); if (w) wx.push(w); }', '', 'G16,G11,G10'],
  ['M9 Vorausschau 3 s statt 10 s', 'verkehr.js', 'zeit_s: 10.0', 'zeit_s: 3.0', 'G8,G12,G16'],
  ['M10 Zone nur an den Ecken des Kastens', 'verkehr.js', 'n = Math.max(1, Math.ceil(2 * k.hl / GG.punkt_m)); let ragt = false;', 'n = 1; let ragt = false;', 'G1,G2'],
  ['M13 Regel 8 aus (warten beide, wartet jeder)', 'verkehr.js', GEDULD, 'if (false && a.v < GG.steh_v && x.v < GG.steh_v && !(x.ggFrei && x.ggFrei.has(a.nr)) && wa > geduld && ', 'G14,G11'],
  ['M14 Regel 8 sofort (ohne Geduld)', 'verkehr.js', 'x.ggFrei.has(a.nr)) && wa > geduld && ', 'x.ggFrei.has(a.nr)) && ', 'G14'],
  ['M15 ragen beide: beide warten', 'verkehr.js', VORA, 'vorA = false;', 'G12'],
  ['M16 ragen beide: keiner wartet', 'verkehr.js', VORA, 'vorA = true;', 'G12'],
  ['M17 aneinander vorbei schon 30 m zu früh', 'verkehr.js', 'if (ca.L - (cx.pos - x.l) * f_ < ca.pos - a.l - 1) {', 'if (ca.L - (cx.pos - x.l) * f_ < ca.pos + 30) {', 'G1,G2'],
  ['M18 ohne Rand um die Kästen', 'verkehr.js', 'if (this.ueberlappen(this.groesser(ka), this.groesser(kx))) { if (aIn)', 'if (this.ueberlappen(ka, kx)) { if (aIn)', 'G7,G8,G12,G17,G19'],
  ['M19 immer die stärkste Bremsstufe', 'verkehr.js', 'brems = Math.max(bS >= GG.halt_b || a.ggHalt || a.v < GG.steh_v ? bS : 0, h, brems);', 'brems = Math.max(NB.brems_max, h, brems);', 'G8'],
  ['M21 kürzer als 8 m ohne Zone', 'verkehr.js', 'min_l: 0,', 'min_l: 8,', 'G2'],
  ['M22 Vorausschau in Schritten von 1 s', 'verkehr.js', 'zeit_s: 10.0, schritt_s: 0.1,', 'zeit_s: 10.0, schritt_s: 1.0,', 'G1,G2,G7'],
  ['M23 der Wartende nicht einen Schritt voraus', 'verkehr.js', 'const sa = wA(s_ + GG.schritt_s)', 'const sa = wA(s_)', 'G8,G12,G19'],
  ['M24 Berührung nur, wenn der Wartende in seiner Zone ist', 'verkehr.js', 'const aIn = inZ(za, pa), xIn = inZ(zx, px); if (!aIn && !xIn) continue;', 'const aIn = inZ(za, pa), xIn = false; if (!aIn) continue;', 'G7'],
  ['M26 Drängen aus', 'verkehr.js', "if ((a.ggWarte || 0) > geduld && x.v >= GG.steh_v && (", "if (false && (a.ggWarte || 0) > geduld && x.v >= GG.steh_v && (", 'G19,G5'],
  ['M27 Drängen ohne Rücksicht auf den Gegenverkehr', 'verkehr.js', 'const r1 = trifft(w0, [bremsen(x.v, GG.draengen_b)]); return !(r1.ta || r1.tx); })()) { a.ggDraengt = true; continue; }', 'return true; })()) { a.ggDraengt = true; continue; }', 'G19,G5'],
  ['M28 in einen stehenden Wagen darf man fahren', 'verkehr.js', 'if (!gibt && x.v < GG.steh_v) { const r1 = trifft(w0, [() => 0]); gibt = r1.ta || r1.tx; }', '', 'G17,G5,G14,G11'],
  ['M34 B3a fährt an einem Wartenden vorbei', 'verkehr.js', '      if (x.ggWarte > 0) return;\n', '', 'G18,G15'],
  ['M30 Halt vor der Zone erst mit 9 m/s²', 'verkehr.js', 'halt_b: 2.5,', 'halt_b: 9,', 'G8'],
  ['M31 Halt 3 m in der Zone statt 1 m davor', 'verkehr.js', 'const D = na[0] - cav.pos - 1;', 'const D = na[0] - cav.pos + 3;', 'G1,G2'],
  ['M32 ragen beide: kein Entscheid nach Länge und Nummer', 'verkehr.js', 'let gibt = na && nx && aF === xF ? !vorA : ', 'let gibt = false ? !vorA : ', 'G12'],
  ['M33 Wer wartet, bleibt nicht haltefähig (nur sanft nachgeben)', 'verkehr.js', 'brems = Math.max(bS >= GG.halt_b || a.ggHalt || a.v < GG.steh_v ? bS : 0, h, brems);', 'brems = Math.max(bS >= GG.halt_b || a.ggHalt || a.v < GG.steh_v ? bS : 0, brems);', 'G8,G12'],
  ['M46 wer nachgibt, bremst sofort ganz wenig (nicht erst, wenn es halt_b braucht)', 'verkehr.js', 'brems = Math.max(bS >= GG.halt_b || a.ggHalt || a.v < GG.steh_v ? bS : 0, h, brems);', 'brems = Math.max(bS, h, brems);', 'G9,G15,G12'],
  ['M37 Drängen: Gegenverkehr darf bis 9 m/s² bremsen (Fehlervariante A)', 'verkehr.js', 'draengen_b: 2.5,', 'draengen_b: 9,', 'G19'],
  ['M38 wer gedrängt hat, drängt für immer (Fehlervariante B)', 'verkehr.js', '      if (!na) a.ggDraengt = false;\n', '', 'G19,G3'],
  ['M39 Regel 8 auch gegen fahrenden Gegenverkehr (Fehlervariante C)', 'verkehr.js', 'if (a.v < GG.steh_v && x.v < GG.steh_v && !(x.ggFrei', 'if (a.v < GG.steh_v && !(x.ggFrei', 'G11,G19,G5'],
  ['M41 Warten klingt nie ab (Fehlervariante E)', 'verkehr.js', 'else if (a.ggWarte) a.ggWarte = Math.max(0, a.ggWarte - 2 * dt);', '', 'G19'],
  ['M42 Regel 8 auch gegen einen, der aus eigenem Grund im Weg steht', 'verkehr.js', ' && (wxw > 0 || !blockiert())', '', 'G11'],
  ['M47 wer hält, lässt sofort los (ohne 0,5 s)', 'verkehr.js', 'else if (a.ggHalt && (a.ggLos = (a.ggLos || 0) + 1) < GG.los_n) brems = a.ggB || 0;', '', 'G12,G8'],
  ['M48 wer angefangen hat zu halten, hört unter halt_b auf', 'verkehr.js', 'if (bh >= GG.halt_b || a.ggHalt || a.v * a.v', 'if (bh >= GG.halt_b || a.v * a.v', 'G15,G12'],
  ['M49 der Wartende rechnet nicht mit seinem eigenen Bremsen', 'verkehr.js', 'if (aa < 0 && !a.ggHalt) w0.push(bremsen(a.v, -aa));', '', 'G16,G3'],
  ['M51 der Wartende rechnet nicht mit dem Halt an der Linie vor ihm', 'verkehr.js', 'if (f0 && f0.halt > 0.5 && f0.halt < ca.L - ca.pos + 30 && a.v > 0.5) w0.push(bremsen(a.v, a.v * a.v / (2 * f0.halt)));', '', 'G16,G3'],
  ['M52 Gegenverkehr auf der Spur vor dem Bogen nicht gesehen', 'verkehr.js', 'for (const y of fs.autos) if (y.weg && y.weg[0] === j) { X.push(y); vorher.set(y, y.d - fs.L.l - bs.L.l); } }', '}', 'G12,G2'],
  ['M53 kein sanftes Ende des Haltens', 'verkehr.js', ' if (a.v < 1 && D < 0.3 && a.ggHalt) bh = Math.min(bh, GG.halt_b);', '', 'G12'],
  ['M45 Vorausschau 4 s statt 10 s', 'verkehr.js', 'zeit_s: 10.0', 'zeit_s: 4.0', 'G8,G12'],
  // B1h (Lauf 13, 29.11.2026; Bauzettel Abschnitt 6): Zone nur auf der Strecke
  ['MG1 Zone bis an die Spurenden (ohne Abstand von der Kreuzung)', 'verkehr.js', 'z = z.map(q => [Math.max(q[0], l + GG.kreuz_m), Math.min(q[1], s.L.l - GG.kreuz_m)]).filter(q => q[1] >= q[0]);', '', 'G20'],
  ['MG2 Abstand von der Kreuzung 0 m', 'verkehr.js', 'kreuz_m: 7.5', 'kreuz_m: 0', 'G20'],
  ['MG3 Abstand von der Kreuzung 15 m (nimmt der Strecke den Schutz)', 'verkehr.js', 'kreuz_m: 7.5', 'kreuz_m: 15', 'G9,G11,G17'],
  ['MG4 Heck darf noch vor der Spur liegen', 'verkehr.js', 'Math.max(q[0], l + GG.kreuz_m)', 'Math.max(q[0], GG.kreuz_m)', 'G20'],
];
