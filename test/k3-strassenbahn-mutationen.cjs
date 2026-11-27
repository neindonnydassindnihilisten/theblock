// THE BLOCK – Gegenproben der Prüfung Straßenbahn (Gamedesign-Lauf 12, 26.11.2026; F65, F68, F71, F73): je Zeile [Name, Stelle im Kern, Ersatz].
// Jede Mutation muss im selben Modus wie der Vergleichslauf mindestens eine Prüfung rot machen, die ohne Mutation grün ist.
'use strict';
// Ohne Wirkung und deshalb gestrichen (F72a, Lauf 12): „Schlüssel wie beim Bus“ (der Verkehr trägt den Halt-Schlüssel nur innerhalb einer Runde in belegt ein –
// der Bus-Kern sah in 90 s mit nahen Bahnen nie einen fremden Schlüssel) und „Verspätung nach dem Wechsel vergessen“ (die Abfahrt am Abfahrts-Halt setzt sie neu).
module.exports = [
  ['M01 Takt 60 statt 30 Spielminuten', 'takt: 1800,', 'takt: 3600,'],
  ['M02 Wagen 12 statt 18,1 m', 'wagen_l: 18.1,', 'wagen_l: 12,'],
  ['M03 Gleiswechsel 0 statt 4 s', 'wechsel_s: 4,', 'wechsel_s: 0,'],
  ['M04 Wende an der Ankunft statt an der Abfahrt', '(i === e + 1 ? WENDE : HALT)', '(i === e ? WENDE : HALT)'],
  ['M05 Rest des Umlaufs dehnt auch den Gleiswechsel', 'for (let i = 0; i < m; i++) if (!wx[i]) { fahr[i] *= dehn;', 'for (let i = 0; i < m; i++) if (true) { fahr[i] *= dehn;'],
  ['M06 Einsteigen auch am Ankunfts-Halt', "for (const h of this.halte.values()) { if (h.ankunft) continue;", 'for (const h of this.halte.values()) {'],
  ['M07 Fahrscheine nicht gemeinsam', 'get scheine() { return this._quelle ? this._quelle.scheine : (this._eigene || 0); }', 'get scheine() { return this._eigene || 0; }'],
  ['M08 Schreiben in den eigenen Zähler', 'set scheine(v) { if (this._quelle) this._quelle.scheine = v; else this._eigene = v; }', 'set scheine(v) { this._eigene = v; }'],
  // M09 „fahrend im Gleiswechsel einsetzen“ (Stelle in setze) seit Lauf 14 ohne Wirkung und gestrichen (F72a): darf_setzen sperrt den Gleiswechsel schon vor setze –
  // geprüft in der Gesamtprüfung (H10 „Halten im Gleiswechsel“, H6); Lauf 14: 29 von 30 rot, M09 grün.
  ['M10 Typ bleibt Bus beim Einsetzen', "if (r !== false && b.a) b.a.typ = 'tram'; return r;", 'return r;'],
  ['M11 Typ bleibt Bus nach der Ankunft', "ankunft(b, t) { super.ankunft(b, t); b.a.typ = 'tram'; }", 'ankunft(b, t) { super.ankunft(b, t); }'],
  ['M12 Gleiswechsel ohne Platzprüfung', "if (!this.frei_gleis(a, seg, h.d)) { this.z.wechsel_wartet++; return; }", ''],
  ['M13 Platzprüfung mit dem 9-m-Feld (platzFrei)', 'if (!this.frei_gleis(a, seg, h.d))', 'if (!this.V.platzFrei(seg, h.d, 0))'],
  ['M14 Platzprüfung ohne die Spur', 'for (const x of s.autos) if (x !== a && x.d > d - l - 3 && x.d - x.l < d + 3) return false;', ''],
  ['M15 Platzprüfung ohne Kasten in der Welt', 'for (const x of V.autos) if (x !== a && V.ueberlappen(k, V.kasten(x))) return false;', ''],
  ['M16 Gleiswechsel an den falschen Halt', 'this.halt_an(b, j, t + this.T.wechsel_s', 'this.halt_an(b, (j + 1) % K.plan.m, t + this.T.wechsel_s'],
  ['M17 Abschnitt nach dem Wechsel falsch (Runde)', 'a2.abschnitt = i; a2.wunsch = b.wunsch;', 'a2.abschnitt = j; a2.wunsch = b.wunsch;'],
  ['M19 Versatz 10 Spielminuten', 'versatz: { T1: 0 }', 'versatz: { T1: 600 }'],
  ['M20 Wagenlänge nicht an den Bus-Kern', 'bus_l: REGELN.wagen_l,', ''],
  ['M21 Gleiswechsel als normaler Abschnitt', "if (h.ankunft) { st.push([['S' + h.r + '_' + h.spur, h.d, h.d, WECHSEL]]); fahr.push(WECHSEL); wx.push(true); continue; }", "if (h.ankunft && false) { st.push([]); }"],
  ['M22 Wechsel ohne Gleiswechsel (normale Abfahrt)', 'if (h.ankunft) return this.wechsel(b, t);', ''],
  ['M25 Platzprüfung ohne Abstand in der Spur', 'x.d > d - l - 3 && x.d - x.l < d + 3', 'x.d > d - l && x.d - x.l < d'],
  ['M26 nach 23 Uhr leer zurück von der Endstelle', '        if (h.ende && !this.im_dienst_t(t)) return;', ''],
  ['M27 Warten vor dem Gleiswechsel vergessen (fern)', '        if (warten) b.vsp = Math.max(b.vsp, t - (runde + b.K.plan.ab[i]));', ''],
  ['M28 Gleiswechsel nah ohne Zeit', 'this.halt_an(b, j, t + this.T.wechsel_s * this.spielsek, h.d);', 'this.halt_an(b, j, t, h.d);'],
  ['M29 Abfahrten an der Ankunft', 'return h && h.ankunft ? [] : super.abfahrten(haltId, t, max);', 'return super.abfahrten(haltId, t, max);'],
  ['M30 Klasse Pkw nach dem Gleiswechsel', "const a2 = V.neu(seg, h.d, { v: 0, klasse: 'gross',", "const a2 = V.neu(seg, h.d, { v: 0, klasse: 'pkw',"],
  ['M31 Kasten der Platzprüfung nur 3 m', 'Math.atan2(f.y - h.y, f.x - h.x), l + 2, V.breite(l) + 0.6)', 'Math.atan2(f.y - h.y, f.x - h.x), 3, V.breite(l) + 0.6)'],
  ['M32 Kasten der Platzprüfung schmal', 'l + 2, V.breite(l) + 0.6)', 'l + 2, 0.4)'],
  ['M24 Wende am Halt 0 als Halt', 'const roh = norm + fest + (m - 2) * HALT + 2 * WENDE,', 'const roh = norm + fest + (m - 1) * HALT + 1 * WENDE,']
];
