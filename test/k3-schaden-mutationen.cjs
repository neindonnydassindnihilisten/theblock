// THE BLOCK – Gegenproben der Prüfung Schaden (B7): je Zeile eine verfälschte Stelle im Kern; [Name, Datei, von, nach, Prüfungen, die rot werden müssen].
// Eine Regel oder Zahl je Zeile (Anhang E, Regel 1); „von“ muss genau einmal in der Datei stehen. Der Vergleichslauf mit dem unveränderten Kern läuft im selben Modus (F73).
module.exports = [
  // Schaden
  ['M01 Faktor 0,25 statt 0,15', 'schaden.js', 'k: 0.15, ab_v: 2,', 'k: 0.25, ab_v: 2,', 'S1'],
  ['M02 Schaden linear statt quadratisch', 'schaden.js', 'nach = Math.max(0, vor - R.k * v * v * f * panzerSchaden(w))', 'nach = Math.max(0, vor - R.k * 14 * v * f * panzerSchaden(w))', 'S1'],
  ['M03 Schwelle 1 statt 2 m/s', 'schaden.js', 'k: 0.15, ab_v: 2,', 'k: 0.15, ab_v: 1,', 'S1'],
  ['M04 unter 0', 'schaden.js', 'nach = Math.max(0, vor - R.k * v * v * f * panzerSchaden(w))', 'nach = vor - R.k * v * v * f * panzerSchaden(w)', 'S1'],
  ['M05 getroffener Wagen ohne Schaden', 'schaden.js', 'if (ziel) this.treffe(ziel, d.v, false, m_c);', '', 'S1,S5'],
  ['M06 Wand ohne Schaden', 'schaden.js', 'this.z.waende++; return this.treffe(w, v, true);', 'this.z.waende++; return 0;', 'S1,S2,S11'],
  ['M07 Spieler-Auto ohne Schaden durch den Verkehr', 'schaden.js', 'if (c) this.treffe(c, d.v, true, m_a);', '', 'S1'],
  // Stufen
  ['M08 beschädigt ab 50 statt 60 %', 'schaden.js', 'beschaedigt: 60, raucht: 25,', 'beschaedigt: 50, raucht: 25,', 'S2'],
  ['M09 raucht ab 30 statt 25 %', 'schaden.js', 'beschaedigt: 60, raucht: 25,', 'beschaedigt: 60, raucht: 30,', 'S2'],
  ['M10 kaputt nie gesetzt', 'schaden.js', "if (nach <= 0 && !w.kaputt) { w.kaputt = true; this.melde('auto_kaputt'", "if (false) { w.kaputt = true; this.melde('auto_kaputt'", 'S2'],
  ['M11 Stufe jedes Mal gemeldet', 'schaden.js', "if (vor >= R.beschaedigt && nach < R.beschaedigt) this.melde('auto_beschaedigt'", "if (nach < R.beschaedigt) this.melde('auto_beschaedigt'", 'S2'],
  // Zustand am Wagen
  ['M12 Zustand am Kern statt am Wagen (ein Wert für alle Wagen)', 'schaden.js', ['const zustandVon = w => (w && w.zustand !== undefined ? w.zustand : 100);', 'w.zustand = nach;'], ['let ZZ = 100; const zustandVon = w => ZZ;', 'w.zustand = nach; ZZ = nach;'], 'S3'],
  // Unfallwagen
  ['M13 Unfallwagen hält nicht', 'schaden.js', 'if (alter < R.bleib_s || (offen && alter < R.bleib_max_s)) { a.wunsch = 0;', 'if (false) { a.wunsch = 0;', 'S4'],
  ['M14 Unfallwagen 5 statt 10 Spielminuten', 'schaden.js', 'bleib_s: 2100, bleib_max_s: 7200,', 'bleib_s: 1200, bleib_max_s: 7200,', 'S4'],
  ['M15 offene Meldung zählt nicht', 'schaden.js', 'const alter = t - U.t0, offen = !!(this.PW && this.PW.unfaelle && this.PW.unfaelle.some(j => U.evs.includes(j.ev)));', 'const alter = t - U.t0, offen = false;', 'S4'],
  ['M16 höchstens 90 statt 60 Spielminuten', 'schaden.js', 'bleib_s: 2100, bleib_max_s: 7200,', 'bleib_s: 2100, bleib_max_s: 9000,', 'S4,S10'],
  ['M17 Unfallwagen fährt nie weiter', 'schaden.js', 'else { a.wunsch = U.wunsch0; this.unfallwagen.delete(nr); this.z.weiter++; }', 'else { a.wunsch = 0; a.steht = 0; a.warten = 0; a.haengt = 0; }', 'S4,S10'],
  ['M18 Unfallwagen nicht geschützt (Blase, Regel 18)', 'schaden.js', 'if (alter < R.bleib_s || (offen && alter < R.bleib_max_s)) { a.wunsch = 0; a.steht = 0; a.warten = 0; a.haengt = 0; }', 'if (alter < R.bleib_s || (offen && alter < R.bleib_max_s)) { a.wunsch = 0; }', 'S4'],
  ['M19 auch Rempler halten', 'schaden.js', "const unfall = e.art === 'unfall' && d.v >= R.unfall_v;", 'const unfall = d.v >= 2;', 'S4,S7'],
  // Wrack
  ['M20 Wrack auch im Blick fort', 'schaden.js', "if (!V.imBlick(a, this.sichtbar)) { V.entferne(a, 'abgeschleppt');", "if (true) { V.entferne(a, 'abgeschleppt');", 'S5'],
  ['M21 Wrack nie fort', 'schaden.js', "if (!V.imBlick(a, this.sichtbar)) { V.entferne(a, 'abgeschleppt');", "if (false) { V.entferne(a, 'abgeschleppt');", 'S5'],
  ['M22 Wrack fährt weiter', 'schaden.js', 'if (U.wrack || zustandVon(a) <= 0) { U.wrack = true;', 'if (false) { U.wrack = true;', 'S5'],
  // Folgen
  ['M23 Anfahren keine Tat', 'schaden.js', "const nr = this.melde('unfall_person', e.x, e.y, ARTEN.unfall_person.hoeren, 60, { opfer: d.opfer, v: d.v });", 'const nr = -1;', 'S6'],
  ['M24 Anfahren zählt 1 statt 2 Punkte', 'schaden.js', 'const SCHWERE = { unfall_person: 2, fahrerflucht: 1 };', 'const SCHWERE = { unfall_person: 1, fahrerflucht: 1 };', 'S6'],
  ['M25 Anfahren sichtbar bis 50 statt 40 m', 'schaden.js', "unfall_person: { hoeren: 20, sehen: 40,", "unfall_person: { hoeren: 20, sehen: 50,", 'S6'],
  ['M26 Arten nicht eingetragen (gesamt.js)', 'gesamt.js', "if (M.SC && M.N3 && hat('schaden')) M.SC.eintragen(M.N3.ARTEN);", '', 'S6,S7'],
  ['M27 Fahrerflucht ab 30 statt 40 m', 'schaden.js', 'flucht_m: 40, flucht_s: 300,', 'flucht_m: 30, flucht_s: 300,', 'S7'],
  ['M28 Fahrerflucht auch nach 10 Spielminuten', 'schaden.js', 'flucht_m: 40, flucht_s: 300,', 'flucht_m: 40, flucht_s: 600,', 'S7'],
  ['M29 Fahrerflucht nie', 'schaden.js', "this.z.fluchten++; const nr = this.melde('fahrerflucht', F.x, F.y, 0, 60, { unfall: F.ev });", 'this.z.fluchten++; const nr = -1;', 'S7'],
  ['M30 Fahrerflucht am Ort des Spielers statt am Unfallort', 'schaden.js', "const nr = this.melde('fahrerflucht', F.x, F.y, 0, 60, { unfall: F.ev });", "const nr = this.melde('fahrerflucht', sp.x, sp.y, 0, 60, { unfall: F.ev });", 'S7'],
  ['M31 Polizei-Punkte nicht an der Instanz', 'schaden.js', 'if (this.P) this.P.R = Object.assign({}, this.P.R, { schwere: Object.assign({}, this.P.R.schwere, SCHWERE) });', '', 'S6'],
  // Werkstatt
  ['M32 Werkstatt bis 50 statt 30 m', 'schaden.js', 'werkstatt_m: 30, werkstatt_dm: 750,', 'werkstatt_m: 50, werkstatt_dm: 750,', 'S8'],
  ['M33 Werkstatt 1 000 statt 750 DM', 'schaden.js', 'werkstatt_m: 30, werkstatt_dm: 750,', 'werkstatt_m: 30, werkstatt_dm: 1000,', 'S8'],
  ['M34 auch geschlossen', 'schaden.js', "if (!this.offen(Wk.auf)) return this.nein('geschlossen');", '', 'S8'],
  ['M35 auch fahrend', 'schaden.js', "if (Math.abs(q.v || 0) >= R.steht_v) return this.nein('faehrt');", '', 'S8'],
  ['M36 ohne Geld', 'schaden.js', "if (!this.G.bezahle('kasse:' + Wk.id, dm * 100, { grund: 'werkstatt' })) return this.nein('zu_wenig');", "this.G.bezahle('kasse:' + Wk.id, dm * 100, { grund: 'werkstatt' });", 'S8'],
  ['M37 Reparatur sofort', 'schaden.js', 'werkstatt_s: 600, steht_v: 1,', 'werkstatt_s: 0, steht_v: 1,', 'S8'],
  ['M38 kaputt bleibt kaputt', 'schaden.js', 'Q.w.zustand = 100; Q.w.kaputt = false;', 'Q.w.zustand = 100;', 'S8'],
  ['M39 nicht auf 10 DM gerundet', 'schaden.js', 'Math.round(R.werkstatt_dm * (100 - z) / 100 / R.auf_dm) * R.auf_dm', 'Math.round(R.werkstatt_dm * (100 - z) / 100 + 3)', 'S8'],
  ['M40 kein Mindestpreis', 'schaden.js', 'const dm = Math.max(R.min_dm,', 'const dm = Math.max(1,', 'S8'],
  // Gleichlauf
  ['M41 Zustand fehlt in der Prüfsumme', 'schaden.js', 'for (const w of this.beruehrt) z.push(zustandVon(w)); return z;', 'return z;', 'S9'],
  ['M42 Zustand auch ohne Stoß', 'schaden.js', 'if (!this.beruehrt.length && !this.unfallwagen.size && !this.flucht.length && !this.rep) return [];', '', 'S9'],
  ['M43 Gesamtwelt ohne Schaden', 'gesamt.js', "if (V && hat('schaden') && M.SC) {", 'if (false) {', 'S1,S2'],
  // Fassung 2 (nach dem zweiten Prüfer B7)
  ['M44 Wagen der Kerne nehmen Schaden', 'schaden.js', 'const ziel = eig || (a && !a.typ && !a.einsatz ? a : null)', 'const ziel = eig || a', 'S4'],
  ['M45 ohne Masse', 'schaden.js', 'const m = this.m_von(w), mo = gegen === undefined ? m : gegen, f = 2 * mo / (m + mo);', 'const f = 1;', 'S1'],
  ['M46 Schaden am stehenden B6-Wagen statt am Besitzer', 'schaden.js', 'const a = d.auto !== undefined ? V.autos.find(x => x.nr === d.auto) : null, eig = a ? this.besitzer(a) : null;', 'const a = d.auto !== undefined ? V.autos.find(x => x.nr === d.auto) : null, eig = null;', 'S3'],
  ['M47 Wartepflicht auch am eigenen Wagen', 'schaden.js', '        if (eig) continue;\n', '', 'S3'],
  ['M48 jeder Stoß eine eigene Wartepflicht', 'schaden.js', 'const F = this.flucht.find(q => Math.hypot(q.x - x, q.y - y) <= this.R.flucht_m); if (F) { if (a && !F.a) F.a = a; return; }', '', 'S7'],
  ['M49 Sprung leert die Wartepflicht nicht', 'schaden.js', 'if (this.sp_alt && Math.hypot(sp.x - this.sp_alt.x, sp.y - this.sp_alt.y) > 30) this.flucht = [];', '', 'S7'],
  ['M50 Festnahme leert die Wartepflicht nicht', 'schaden.js', "welt.ereignisse.hoere(() => { this.flucht = []; }, ['festnahme']);", '', 'S7'],
  ['M51 Fahrer meldet die Fahrerflucht nicht', 'schaden.js', "if (F.a && V.autos.includes(F.a)) this.melde('zeuge_will_melden',", "if (false) this.melde('zeuge_will_melden',", 'S7'],
  ['M52 Anfahren ohne Wartepflicht', 'schaden.js', "{ opfer: d.opfer, v: d.v }); this.wartepflicht(e.x, e.y, t, nr, null); continue; }", "{ opfer: d.opfer, v: d.v }); continue; }", 'S7'],
  ['M53 Fahrerflucht auch gehört (40 m)', 'schaden.js', 'fahrerflucht: { hoeren: 0, sehen: 40,', 'fahrerflucht: { hoeren: 40, sehen: 40,', 'S7'],
  ['M54 Fahrerflucht 3 statt 1 Punkt', 'schaden.js', 'const SCHWERE = { unfall_person: 2, fahrerflucht: 1 };', 'const SCHWERE = { unfall_person: 2, fahrerflucht: 3 };', 'S7'],
  ['M55 samstags Werktagszeiten', 'schaden.js', 'z = tag < 5 ? auf.werktag : tag === 5 ? auf.samstag : auf.sonntag;', 'z = tag < 6 ? auf.werktag : auf.sonntag;', 'S8'],
  ['M56 aufgerundet', 'schaden.js', 'Math.round(R.werkstatt_dm * (100 - z) / 100 / R.auf_dm) * R.auf_dm', 'Math.ceil(R.werkstatt_dm * (100 - z) / 100 / R.auf_dm) * R.auf_dm', 'S8'],
  ['M57 Stufen-Ereignisse auch für Wagen des Verkehrs', 'schaden.js', '      if (spieler) {\n        const p = this.welt.spieler', '      if (true) {\n        const p = this.welt.spieler', 'S5'],
  ['M58 auch Ereignisse des Verkehrs (wer)', 'schaden.js', "const d = e.daten || {}; if (d.wer === 'spieler') this.warte.push(e); }", "this.warte.push(e); }", 'S1'],
  ['M59 Unfallwagen geklaut ohne Schaden (autoklau.js)', 'autoklau.js', '        if (a.zustand !== undefined) w.zustand = a.zustand;\n', '', 'S3'],
  ['M60 Wrack klaubar (autoklau.js)', 'autoklau.js', '!a.typ && !a.einsatz && !a.kaputt &&', '!a.typ && !a.einsatz &&', 'S3']
];
