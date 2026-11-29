// THE BLOCK – Gegenproben der Prüfung Polizeiwagen (B5): je Zeile eine verfälschte Stelle im Kern; [Name, Datei, von, nach, Prüfungen, die rot werden müssen].
// Eine Regel oder Zahl je Zeile (Anhang E, Regel 1); „von“ muss genau einmal in der Datei stehen. Der Vergleichslauf mit dem unveränderten Kern läuft im selben Modus (F73).
module.exports = [
  // Haken an Polizei I
  ['M01 Einheit liest ihre Lage nicht vom Wagen', 'polizeiwagen.js', 'const k = this.V.koerper(W.a); return { x: k.x, y: k.y, r: u.r, d: u.d }; }', 'return this.lage0(u); }', 'P2'],
  ['M02 Einheit fährt auch mit Wagen fern weiter', 'polizeiwagen.js', '      this.lenke(u, W2);\n', '      return this.fahre0(u, dt);\n', 'P2,P5'],
  ['M03 neues Ziel der Einheit nicht übernommen', 'polizeiwagen.js', 'lenke(u, W) { if (', 'lenke(u, W) { if (false && ', 'P5,P10,P11'],
  // Weg
  ['M04 Bogen, auf dem der Wagen schon ist, nicht festgehalten', 'polizeiwagen.js', 'const fb = fest ?? (', 'const fb = fest ?? null; void (', 'P5'],
  ['M05 Einheit rückt nicht in die nächste Richtung ihres Wegs', 'polizeiwagen.js', 'if (u.weg.length && u.weg[0] === sg.r) u.weg.shift();', '', 'P5'],
  ['M06 Abweichung vom Weg nicht neu geplant', 'polizeiwagen.js', 'else if (!(W.plan.length === 0 && sg.r === W.zr)) {', 'else if (false) {', 'P5'],
  ['M07 Ankunft nie erkannt', 'polizeiwagen.js', 'if (u.d >= W.zd - 0.5) W.da = true;', '', 'P5,P11'],
  ['M08 Ankunft schon 20 m vor dem Ziel', 'polizeiwagen.js', 'if (u.d >= W.zd - 0.5) W.da = true;', 'if (u.d >= W.zd - 20) W.da = true;', 'P5,P11'],
  // Lage
  ['M09 Lage der Einheit = Nase statt Mitte des Wagens', 'polizeiwagen.js', "return { r: s.r, d: Math.max(0, a.d - a.l / 2) * this.P.RLEN[s.r] / s.L.l }", "return { r: s.r, d: a.d * this.P.RLEN[s.r] / s.L.l }", 'P2'],
  ['M10 Länge der Streife 4,4 statt 4,8 m', 'polizeiwagen.js', "streife: (kat.get('streife') || {}).laenge_m || this.R.laenge.streife,", 'streife: 4.4,', 'P2'],
  // fern
  ['M11 fern ohne die Lage des Wagens', 'polizeiwagen.js', 'if (W.sync) { u.r = W.sync.r; u.d = W.sync.d; }', '', 'P6'],
  ['M12 fern ohne neuen Weg', 'polizeiwagen.js', 'if (u.zr !== null && u.zr !== undefined) { if (this.P.plane(u, u.zr, u.zd, u.modus) === null) {', 'if (false) { if (this.P.plane(u, u.zr, u.zd, u.modus) === null) {', 'P6,P14'],
  ['M13 entfernter Wagen nicht bemerkt', 'polizeiwagen.js', 'if (a.fort || !V.autos.includes(a)) { this.fern(W); continue; }', '', 'P1,P2,P6'],
  ['M14 fort auch mitten im Knoten', 'polizeiwagen.js', "if (sg.art === 'spur' && ab(a) > R.weg_m && !this.imBlick(a))", 'if (ab(a) > R.weg_m && !this.imBlick(a))', 'P6'],
  ['M15 fort auch im Blick', 'polizeiwagen.js', "if (sg.art === 'spur' && ab(a) > R.weg_m && !this.imBlick(a))", "if (sg.art === 'spur' && ab(a) > 80)", 'P7'],
  // nah
  ['M16 Wagen auch im Blick gesetzt', 'polizeiwagen.js', 'if (V.imBlickBei(segId, d, l, this.sichtbar)) return null;', '', 'P1'],
  ['M17 Wagen erst ab 100 m statt 245 m', 'polizeiwagen.js', 'if (!q || Math.hypot(q.x - sp.x, q.y - sp.y) > R.erz_m)', 'if (!q || Math.hypot(q.x - sp.x, q.y - sp.y) > 100)', 'P15'],
  ['M18 Wagen ohne Platz gesetzt', 'polizeiwagen.js', 'if (!this.platz(segId, d, v, l)) return false;', '', 'P15'],
  ['M19 Einheit wartet nicht auf den Platz', 'polizeiwagen.js', 'if (!W2) { if (this.wartet(u)) return false; return this.fahre0(u, dt); }', 'if (!W2) { return this.fahre0(u, dt); }', 'P15'],
  ['M20 Wagen mitten auf der Einheit statt mit der Mitte auf ihr', 'polizeiwagen.js', 'u.d * s.L.l / P.RLEN[u.r] + l / 2))', 'u.d * s.L.l / P.RLEN[u.r] + 15))', 'P2,P9'],
  // Tempo, Blaulicht
  ['M21 Blaulicht nie', 'polizeiwagen.js', 'const ein = this.einsatzFahrt(u, t); a.einsatz = ein;', 'const ein = this.einsatzFahrt(u, t); a.einsatz = false;', 'P4'],
  ['M22 Blaulicht schon beim Ausrücken', 'polizeiwagen.js', "(u.zustand === 'einsatz' && t >= u.ab)", "u.zustand === 'einsatz'", 'P4'],
  ['M23 Blaulicht auch auf Streife', 'polizeiwagen.js', 'const ein = this.einsatzFahrt(u, t); a.einsatz = ein;', "const ein = this.einsatzFahrt(u, t); a.einsatz = ein || u.zustand === 'streife';", 'P4'],
  ['M24 Streife mit dem Tempo des Einsatzes', 'polizeiwagen.js', 'a.vmax = ein ? P.R.v_einsatz_max : P.R.v_streife; a.steht = 0;', 'a.vmax = P.R.v_einsatz_max; a.steht = 0;', 'P3'],
  ['M25 Einsatz ohne 1,2 × Straße (nur Straßentempo)', 'polizeiwagen.js', 'a.wunsch = ein ? P.R.v_einsatz_mal : 1;', 'a.wunsch = 1;', 'P3'],
  // Stehen
  ['M26 Probe-Halt nicht befolgt', 'polizeiwagen.js', "sollStehen(u, W) { return u.zustand === 'halt' || ", 'sollStehen(u, W) { return ', 'P9'],
  ['M27 Halten mit voller Bremse', 'polizeiwagen.js', 'const vt = Math.sqrt(2 * this.R.brems * Math.max(0, rest));', 'const vt = 0;', 'P9'],
  ['M28 Stehender Wagen rollt an', 'polizeiwagen.js', 'else { a.d = W.hold.d; } } else W.hold = null;', 'else { } } else W.hold = null;', 'P9'],
  ['M29 Stehender Wagen nicht vor der Blase geschützt', 'polizeiwagen.js', 'a.vmax = ein ? P.R.v_einsatz_max : P.R.v_streife; a.steht = 0;', 'a.vmax = ein ? P.R.v_einsatz_max : P.R.v_streife;', 'P9'],
  ['M30 Zugriff fährt am Ziel durch', 'polizeiwagen.js', "haltZiel(u) { return u.zustand === 'zugriff' || ", 'haltZiel(u) { return ', 'P10'],
  // versetzt, Einheit fort
  ['M31 Versetzen nicht bemerkt', 'polizeiwagen.js', 'if (W.sync && (u.r !== W.sync.r || Math.abs(u.d - W.sync.d) > R.versetzt_m)) {', 'if (false) {', 'P9'],
  ['M32 Wagen bleibt, wenn die Einheit fort ist', 'polizeiwagen.js', "if (!da.has(u) || u.zustand === 'anfahrt'", "if (u.zustand === 'anfahrt'", 'P8,P9'],
  // Polizei II
  ['M33 Zugriff zählt nicht als Ankunft', 'polizeiwagen.js', 'if (P.fahndung.stufe && P.fahndung.ankunft === null && P.einheiten.some(', 'if (false && P.einheiten.some(', 'P10'],
  ['M34 Ziel hinter dem Wagen: immer um den Block', 'polizeiwagen.js', 'if (W.sync.d - z <= R.zu_fuss_m) {', 'if (false) {', 'P10'],
  ['M35 Ziel hinter dem Wagen nicht umgesetzt', 'polizeiwagen.js', "if (u.zustand === 'zugriff' && u.kurz !== null && u.kurz !== undefined) {", 'if (false) {', 'P10'],
  // B5b
  ['M36 Unfall: weiteste statt nächste Streife', 'polizeiwagen.js', ".filter(x => x[0] !== null).sort((a, b) => a[0] - b[0] ||", ".filter(x => x[0] !== null).sort((a, b) => b[0] - a[0] ||", 'P11'],
  ['M37 Unfall: auch Streifen im Halt', 'polizeiwagen.js', "const frei = P.einheiten.filter(u => u.art === 'streife' && u.zustand === 'streife' && u.r !== null)", "const frei = P.einheiten.filter(u => u.art === 'streife' && u.r !== null)", 'P11'],
  ['M38 Unfall: 10 statt 20 Spielminuten', 'polizeiwagen.js', 'unfall_bleib_s: 1200,', 'unfall_bleib_s: 600,', 'P11'],
  ['M39 Unfall: Meldung verfällt nicht', 'polizeiwagen.js', 'unfall_warte_s: 1800,', 'unfall_warte_s: 1e9,', 'P11'],
  ['M40 Unfall: ohne Blaulicht', 'polizeiwagen.js', "(u.zustand === 'zugriff' || u.zustand === 'unfall' || (u.zustand", "(u.zustand === 'zugriff' || (u.zustand", 'P4,P11'],
  ['M41 Unfall: danach nicht wieder Streife', 'polizeiwagen.js', "else if (t - j.an >= this.R.unfall_bleib_s) { u.zustand = 'streife';", "else if (t - j.an >= this.R.unfall_bleib_s) { u.zustand = 'halt';", 'P11'],
  ['M42 Unfall: Ort der Meldung statt des Unfalls', 'polizeiwagen.js', 'const o = this.orte.get(ev) || { x: e.x, y: e.y };', 'const o = { x: e.x, y: e.y };', 'P11'],
  // Gesamtwelt
  ['M43 Gesamtwelt ohne Polizeiwagen', 'gesamt.js', "if (V && T.P && hat('polizeiwagen') && M.PW) {", 'if (false) {', 'P1,P2,P4,P11']
];
