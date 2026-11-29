// THE BLOCK – Gegenproben zu test/k3-autohaendler.cjs (Spur B, B8; Lauf 9, 29.11.2026): je Zeile [Name, Datei, von, nach, Prüfungen] – „von“ muss genau einmal vorkommen (Arrays: mehrere Stellen).
// Je Regel und Zahl eine (Anhang E, Regel 1); jede muss in den genannten Prüfungen rot werden. Gleichwertige Fälschungen (Stufen über die Zahl der Preise) sind weggelassen und so vermerkt.
'use strict';
module.exports = [
  // Zahlen
  ['M01 13 statt 12 Wagen', 'autohaendler.js', 'max: 12,', 'max: 13,', 'H2'],
  ['M02 Kaufen bis 45 statt 40 m', 'autohaendler.js', 'kauf_m: 40,', 'kauf_m: 45,', 'H2,H6'],
  ['M03 Stellplatz bis 80 statt 60 m', 'autohaendler.js', 'stell_m: 60,', 'stell_m: 80,', 'H3'],
  ['M04 Reparatur 20 statt 15 %', 'autohaendler.js', 'reparatur: 0.15,', 'reparatur: 0.2,', 'H7'],
  ['M05 auf 1 statt 10 DM', 'autohaendler.js', 'auf_dm: 10,', 'auf_dm: 1,', 'H7'],
  ['M06 Tuner bis 35 statt 30 m', 'autohaendler.js', 'tuner_m: 30,', 'tuner_m: 35,', 'H9'],
  ['M07 steht bis 5 statt 1 m/s', 'autohaendler.js', 'steht_v: 1,', 'steht_v: 5,', 'H9'],
  // Stufen über die Zahl der Preise (motor 4, panzer 3) wären gleichwertig (der Preis begrenzt) – deshalb weniger
  ['M08 Motor 2 statt 3 Stufen', 'autohaendler.js', 'stufen: { motor: 3,', 'stufen: { motor: 2,', 'H9'],
  ['M09 Panzer 1 statt 2 Stufen', 'autohaendler.js', 'panzer: 2, nitro: 1 }', 'panzer: 1, nitro: 1 }', 'H9'],
  ['M10 Spitze 0,08 statt 0,07', 'autohaendler.js', 'faktor: { spitze: 0.07,', 'faktor: { spitze: 0.08,', 'H9'],
  ['M11 Zug 0,07 statt 0,14', 'autohaendler.js', 'zug: 0.14,', 'zug: 0.07,', 'H9'],
  ['M12 Bremse 0,12 statt 0,18', 'autohaendler.js', 'bremse: 0.18,', 'bremse: 0.12,', 'H9'],
  ['M13 Haftung 0,14 statt 0,12', 'autohaendler.js', 'haftung: 0.12,', 'haftung: 0.14,', 'H9'],
  ['M14 Lenkung 0,12 statt 0,07', 'autohaendler.js', 'lenkung: 0.07 }', 'lenkung: 0.12 }', 'H9'],
  ['M15 Nitro ohne Wirkung', 'autohaendler.js', "nitro: n('nitro') > 0 }", 'nitro: false }', 'H9'],
  // Kaufen
  ['M16 Kaufen im Auto', 'autohaendler.js', "if (this.spieler_auto()) return this.nein('im_auto');", '', 'H2'],
  ['M17 Kaufen auch geschlossen', 'autohaendler.js', "if (!this.offen(H.auf)) return this.nein('geschlossen');\n      if (this.besitz.length >= R.max)", 'if (this.besitz.length >= R.max)', 'H2'],
  ['M18 kein Höchststand', 'autohaendler.js', "if (this.besitz.length >= R.max) return this.nein('voll');", '', 'H2'],
  ['M19 Kauf mit Schwarzgeld', 'autohaendler.js', "{ nurSauber: true, grund: 'autokauf' }", "{ grund: 'autokauf' }", 'H2'],
  ['M20 Kauf ohne freien Platz', 'autohaendler.js', "if (!this.stellplatz(H)) return this.nein('kein_platz');\n      this.G.topf('kasse:' + H.id, 'kasse', H.id);\n      if (!this.G.bezahle('kasse:' + H.id, Math.round(", "this.G.topf('kasse:' + H.id, 'kasse', H.id);\n      if (!this.G.bezahle('kasse:' + H.id, Math.round(", 'H3'],
  ['M21 weitester statt nächster Platz', 'autohaendler.js', 'if (d < bd || (d === bd && p.id < b.id)) { bd = d; b = p; }', 'if (b === null || d > bd) { bd = d; b = p; }', 'H3'],
  ['M22 Platz trotz Belegung', 'autohaendler.js', 'if (d > this.R.stell_m || V.belegt.has(p.id) || (V.belegt.verbot', 'if (d > this.R.stell_m || (V.belegt.verbot', 'H3'],
  ['M23 Platz im Parkverbot', 'autohaendler.js', ' || (V.belegt.verbot && V.belegt.verbot(p.id))) continue;', ') continue;', 'H3'],
  ['M24 Platz erst im nächsten Schritt gesperrt', 'autohaendler.js', 'this.AK.aufnehmen(w); this.AK.sperre_platz(p.id, w);', 'this.AK.aufnehmen(w);', 'H3'],
  ['M25 nicht in B6 aufgenommen', 'autohaendler.js', 'this.AK.aufnehmen(w); this.AK.sperre_platz(p.id, w);', 'this.AK.sperre_platz(p.id, w);', 'H4,H5'],
  ['M26 Kasse des Tuners statt des Händlers', 'autohaendler.js', "if (!this.G.bezahle('kasse:' + H.id, Math.round(A.preis_dm * 100)", "if (!this.G.bezahle('kasse:' + (this.tuner[0] || H).id, Math.round(A.preis_dm * 100)", 'H2'],
  ['M27 Länge fest 4,3 m', 'autohaendler.js', "l = A.laenge_m;", 'l = 4.3;', 'H1'],
  ['M28 Modell nicht am Wagen', 'autohaendler.js', 'modell: A.modell, besitz: id,', 'modell: null, besitz: id,', 'H1,H9'],
  ['M29 kein Ereignis auto_gekauft', 'autohaendler.js', "this.melde('auto_gekauft',", "void ('auto_gekauft',", 'H2'],
  // Holen
  ['M30 Holen auch drin', 'autohaendler.js', "if (this.spieler_auto() === e.w) return this.nein('drin');", '', 'H6'],
  ['M31 Holen bis 45 m', 'autohaendler.js', "return this.nein('drin');\n      const H = this.naechster(this.haendler, R.kauf_m);", "return this.nein('drin');\n      const H = this.naechster(this.haendler, R.kauf_m + 5);", 'H6'],
  ['M32 Holen auch geschlossen', 'autohaendler.js', "if (!this.offen(H.auf)) return this.nein('geschlossen');\n      if (!this.stellplatz(H)) return this.nein('kein_platz');\n      let dm = 0;", "if (!this.stellplatz(H)) return this.nein('kein_platz');\n      let dm = 0;", 'H6'],
  ['M33 Holen kostet 10 DM', 'autohaendler.js', 'let dm = 0;', 'let dm = 10;', 'H6'],
  ['M34 Reparatur mit Schwarzgeld', 'autohaendler.js', "{ nurSauber: true, grund: 'reparatur' }", "{ grund: 'reparatur' }", 'H7'],
  ['M35 Reparatur ohne Zustand 100', 'autohaendler.js', 'e.w.zustand = 100; e.w.kaputt = false;', 'e.w.kaputt = false;', 'H7'],
  ['M36 Eintrag bleibt kaputt', 'autohaendler.js', 'e.w.kaputt = false; e.kaputt = false;', 'e.w.kaputt = false;', 'H7'],
  ['M37 Holen setzt den Zustand neu', 'autohaendler.js', 'Object.assign(w, { x: p.x, y: p.y, a: p.a, v: 0 });', 'Object.assign(w, { x: p.x, y: p.y, a: p.a, v: 0, zustand: 100 });', 'H6'],
  ['M38 Holen setzt die Farbe neu', 'autohaendler.js', 'Object.assign(w, { x: p.x, y: p.y, a: p.a, v: 0 });', 'Object.assign(w, { x: p.x, y: p.y, a: p.a, v: 0, farbe: 0 });', 'H8'],
  ['M39 alter Wagen bleibt stehen', 'autohaendler.js', 'if (this.AK.wagen.includes(w)) this.AK.nimm(w);\n      Object.assign', 'Object.assign', 'H6'],
  ['M40 kein Ereignis auto_geholt', 'autohaendler.js', "this.melde('auto_geholt',", "void ('auto_geholt',", 'H6'],
  // Wrack
  ['M41 Wrack auch im Blick fort', 'autohaendler.js', 'if (zustandVon(w) <= 0 && !this.AK.imBlick(w)) {', 'if (zustandVon(w) <= 0) {', 'H7'],
  ['M42 Wrack nie abgeschleppt', 'autohaendler.js', 'if (zustandVon(w) <= 0 && !this.AK.imBlick(w)) {', 'if (zustandVon(w) < 0 && !this.AK.imBlick(w)) {', 'H7'],
  ['M43 abgeschleppt, aber nicht kaputt', 'autohaendler.js', 'e.kaputt = true; w.kaputt = true;', 'w.kaputt = true;', 'H7'],
  ['M44 kein Ereignis auto_abgeschleppt', 'autohaendler.js', "this.melde('auto_abgeschleppt',", "void ('auto_abgeschleppt',", 'H7'],
  // Tuning
  ['M45 Tuning zu Fuß', 'autohaendler.js', "if (!w) return this.nein('zu_fuss');", '', 'H9'],
  ['M46 Tuning am fremden Wagen', 'autohaendler.js', "if (!this.eigen(w)) return this.nein('nicht_eigen');", '', 'H9'],
  ['M47 Tuning im Fahren', 'autohaendler.js', "if (Math.abs(q.v || 0) >= R.steht_v) return this.nein('faehrt');", '', 'H9'],
  ['M48 Tuning auch geschlossen', 'autohaendler.js', "if (!this.offen(T.auf)) return this.nein('geschlossen');", '', 'H9'],
  ['M49 Tuning nur mit sauberem Geld', 'autohaendler.js', "{ grund: 'tuning' }", "{ nurSauber: true, grund: 'tuning' }", 'H9'],
  ['M50 Preis der nächsten Stufe', 'autohaendler.js', 'const dm = P[st];', 'const dm = P[Math.min(st + 1, P.length - 1)];', 'H9'],
  ['M51 Kasse des Händlers statt des Tuners', 'autohaendler.js', "this.G.bezahle('kasse:' + T.id, dm * 100,", "this.G.bezahle('kasse:' + this.haendler[0].id, dm * 100,", 'H9'],
  ['M52 Fahrwerte nicht nachgeführt', 'autohaendler.js', 'w.tuning[art] = st + 1; w.fahrwerte = this.fahrwerte(w.tuning);', 'w.tuning[art] = st + 1;', 'H9'],
  ['M53 Stufe springt um 2', 'autohaendler.js', 'w.tuning[art] = st + 1; w.fahrwerte', 'w.tuning[art] = st + 2; w.fahrwerte', 'H9'],
  // Gleichlauf
  ['M54 Besitz nicht in der Prüfsumme', 'autohaendler.js', 'if (!this.besitz.length) return [];', 'return [];', 'H10'],
  ['M55 Kern ohne Wagen in der Prüfsumme', 'autohaendler.js', 'if (!this.besitz.length) return [];', 'if (!this.besitz.length) return [this.runde];', 'H10'],
  // autoklau.js (B8-Stellen)
  ['M56 eigene Wagen fort ab 250 m', 'autoklau.js', 'if (w !== drin && !w.besitz && Math.hypot(w.x - sp.x, w.y - sp.y) > R.weg_m', 'if (w !== drin && Math.hypot(w.x - sp.x, w.y - sp.y) > R.weg_m', 'H5'],
  ['M57 eigene zählen bei höchstens 4', 'autoklau.js', 'while (this.wagen.filter(x => !x.besitz).length > R.max_wagen)', 'while (this.wagen.length > R.max_wagen)', 'H5'],
  ['M58 eigener Wagen gesucht', 'autoklau.js', "herkunft: 'gekauft', t: this.jetzt(), taten: [], merkmal: null, gesucht: false,", "herkunft: 'gekauft', t: this.jetzt(), taten: [], merkmal: null, gesucht: true,", 'H5'],
  ['M59 eigener Wagen angezeigt', 'autoklau.js', 'anzeige_t: null, erkannt: -Infinity, nr: null, geist: null, ruhe: 0 });', 'anzeige_t: this.jetzt() + 60, erkannt: -Infinity, nr: null, geist: null, ruhe: 0 });', 'H5'],
  // schaden.js (B8-Stellen)
  ['M60 Panzer 0,20 statt 0,22', 'schaden.js', 'const PANZER = { schaden: 0.22,', 'const PANZER = { schaden: 0.2,', 'H9'],
  ['M61 Panzer-Masse 0,10 statt 0,12', 'schaden.js', 'masse: 0.12 };', 'masse: 0.1 };', 'H9'],
  ['M62 Panzer ohne Wirkung auf den Schaden', 'schaden.js', 'R.k * v * v * f * panzerSchaden(w))', 'R.k * v * v * f)', 'H9'],
  ['M63 Panzer ohne Wirkung auf die Masse', 'schaden.js', ': this.R.masse_kg) * panzerMasse(w); }', ': this.R.masse_kg); }', 'H9']
];
