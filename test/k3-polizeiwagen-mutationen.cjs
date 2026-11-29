// THE BLOCK – Gegenproben der Prüfung Polizeiwagen (B5): je Zeile eine verfälschte Stelle im Kern; [Name, Datei, von, nach, Prüfungen, die rot werden müssen].
// Eine Regel oder Zahl je Zeile (Anhang E, Regel 1); „von“ muss genau einmal in der Datei stehen. Der Vergleichslauf mit dem unveränderten Kern läuft im selben Modus (F73).
module.exports = [
  // Haken an Polizei I
  ['M01 Einheit liest ihre Lage nicht vom Wagen', 'polizeiwagen.js', 'const k = this.V.koerper(W.a); return { x: k.x, y: k.y, r: u.r, d: u.d }; }', 'return this.lage0(u); }', 'P2'],
  ['M02 Einheit fährt auch mit Wagen fern weiter', 'polizeiwagen.js', '      this.lenke(u, W2);\n', '      return this.fahre0(u, dt);\n', 'P2,P5'],
  ['M03 neues Ziel der Einheit nicht übernommen', 'polizeiwagen.js', 'lenke(u, W) { if (u.weg !== W.wegRef || u.zr !== W.zr || u.zd !== W.zd)', 'lenke(u, W) { if (false)', 'P5,P10,P11'],
  // Weg
  ['M04 Bogen, auf dem der Wagen schon ist, nicht festgehalten', 'polizeiwagen.js', 'const fb = fest ?? (', 'const fb = fest ?? null; void (', 'P5'],
  ['M05 Einheit rückt nicht in die nächste Richtung ihres Wegs', 'polizeiwagen.js', 'if (u.weg.length && u.weg[0] === sg.r) u.weg.shift();', '', 'P5'],
  // M06 gestrichen (Fassung 2): die Nachplanung beim Eintritt in eine unerwartete Richtung war gleichwertig zur Übernahme des festen Bogens (M60) – Code zurückgenommen (LB14)
  ['M07 Ankunft nie erkannt', 'polizeiwagen.js', 'if (u.d >= W.zd - 0.5) W.da = true;', '', 'P5,P11'],
  ['M08 Ankunft schon 20 m vor dem Ziel', 'polizeiwagen.js', 'if (u.d >= W.zd - 0.5) W.da = true;', 'if (u.d >= W.zd - 20) W.da = true;', 'P5,P11'],
  // Lage
  ['M09 Lage der Einheit = Nase statt Mitte des Wagens', 'polizeiwagen.js', "return { r: s.r, d: Math.max(0, a.d - a.l / 2) * this.P.RLEN[s.r] / s.L.l }", "return { r: s.r, d: a.d * this.P.RLEN[s.r] / s.L.l }", 'P2'],
  ['M10 Länge der Streife 4,4 statt 4,8 m', 'polizeiwagen.js', "streife: (kat.get('streife') || {}).laenge_m || this.R.laenge.streife,", 'streife: 4.4,', 'P2'],
  // fern
  // M11 gestrichen (Fassung 2): fern ohne die Lage des Wagens ist gleichwertig – sync() schreibt r/d der Einheit in jeder Runde (gemessen: grün in Fassung 1)
  ['M12 fern ohne neuen Weg', 'polizeiwagen.js', 'if (u.zr !== null && u.zr !== undefined) { if (this.P.plane(u, u.zr, u.zd, u.modus) === null) {', 'if (false) { if (this.P.plane(u, u.zr, u.zd, u.modus) === null) {', 'P6,P14'],
  // Fassung 2: M13 so, dass er wirkt (Fassung 1 entfernte nur einen von drei Wegen, auf denen der Kern den entfernten Wagen bemerkt)
  ['M13 entfernter Wagen nicht bemerkt (alle drei Stellen)', 'polizeiwagen.js', ['return W && W.u === u && !W.a.fort ? W : null; }', '      if (W && W.u === u && W.a.fort) this.fern(W);\n', 'if (a.fort || !V.autos.includes(a)) { this.fern(W); continue; }'], ['return W && W.u === u ? W : null; }', '', ''], 'P1,P2,P6,P15'],
  ['M14 fort auch mitten im Knoten', 'polizeiwagen.js', "if (sg.art === 'spur' && ab(a) > R.weg_m && !this.imBlick(a) && !(", 'if (ab(a) > R.weg_m && !this.imBlick(a) && !(', 'P6'],
  ['M15 fort auch im Blick', 'polizeiwagen.js', "if (sg.art === 'spur' && ab(a) > R.weg_m && !this.imBlick(a) && !(", "if (sg.art === 'spur' && ab(a) > 80 && !(", 'P7'],
  // nah
  ['M16 Wagen auch im Blick gesetzt', 'polizeiwagen.js', 'if (V.imBlickBei(segId, d, l, this.sichtbar)) return null;', '', 'P1'],
  ['M17 Wagen erst ab 100 m statt 245 m', 'polizeiwagen.js', 'if (!q || Math.hypot(q.x - sp.x, q.y - sp.y) > R.erz_m)', 'if (!q || Math.hypot(q.x - sp.x, q.y - sp.y) > 100)', 'P15'],
  ['M18 Wagen ohne Platz gesetzt', 'polizeiwagen.js', 'if (!this.platz(segId, d, v, l)) return false;', '', 'P15'],
  ['M19 Einheit wartet nicht auf den Platz', 'polizeiwagen.js', 'if (!W2) { if (this.wartet(u)) return false; return this.fahre0(u, dt); }', 'if (!W2) { return this.fahre0(u, dt); }', 'P15'],
  ['M20 Wagen mitten auf der Einheit statt mit der Mitte auf ihr', 'polizeiwagen.js', 'u.d * s.L.l / P.RLEN[u.r] + l / 2))', 'u.d * s.L.l / P.RLEN[u.r] + 15))', 'P2,P9'],
  // Tempo, Blaulicht
  ['M21 Blaulicht nie', 'polizeiwagen.js', 'const ein = this.einsatzFahrt(u, t); a.einsatz = ein;', 'const ein = this.einsatzFahrt(u, t); a.einsatz = false;', 'P4'],
  ['M22 Blaulicht schon beim Ausrücken', 'polizeiwagen.js', "((u.zustand === 'unfall' || u.zustand === 'einsatz') && t >= u.ab)", "(u.zustand === 'unfall' || u.zustand === 'einsatz')", 'P4,P11'],
  ['M23 Blaulicht auch auf Streife', 'polizeiwagen.js', 'const ein = this.einsatzFahrt(u, t); a.einsatz = ein;', "const ein = this.einsatzFahrt(u, t); a.einsatz = ein || u.zustand === 'streife';", 'P4'],
  ['M24 Streife mit dem Tempo des Einsatzes', 'polizeiwagen.js', 'a.vmax = ein ? P.R.v_einsatz_max : P.R.v_streife; a.steht = 0;', 'a.vmax = P.R.v_einsatz_max; a.steht = 0;', 'P3'],
  ['M25 Einsatz ohne 1,2 × Straße (nur Straßentempo)', 'polizeiwagen.js', 'a.wunsch = ein ? P.R.v_einsatz_mal : 1;', 'a.wunsch = 1;', 'P3'],
  // Stehen
  ['M26 Probe-Halt nicht befolgt', 'polizeiwagen.js', "sollStehen(u, W) { return u.zustand === 'halt' || ", 'sollStehen(u, W) { return ', 'P9'],
  ['M27 Halten mit voller Bremse', 'polizeiwagen.js', 'const vt = Math.sqrt(2 * this.R.brems * Math.max(0, rest));', 'const vt = 0;', 'P9'],
  ['M28 Stehender Wagen rollt an', 'polizeiwagen.js', 'h.hold = { seg: a.seg, d: a.d }; else a.d = h.hold.d; } else h.hold = null; }', 'h.hold = { seg: a.seg, d: a.d }; } else h.hold = null; }', 'P8,P9'],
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
  ['M40 Unfall: ohne Blaulicht', 'polizeiwagen.js', "((u.zustand === 'unfall' || u.zustand === 'einsatz') && t >= u.ab)", "(u.zustand === 'einsatz' && t >= u.ab)", 'P4,P11'],
  ['M41 Unfall: danach nicht wieder Streife', 'polizeiwagen.js', "else if (t - j.an >= this.R.unfall_bleib_s) { u.zustand = 'streife';", "else if (t - j.an >= this.R.unfall_bleib_s) { u.zustand = 'halt';", 'P11'],
  ['M42 Unfall: Ort der Meldung statt des Unfalls', 'polizeiwagen.js', 'const o = this.orte.get(ev) || { x: e.x, y: e.y };', 'const o = { x: e.x, y: e.y };', 'P11'],
  // Gesamtwelt
  // Fassung 2 (nach dem zweiten Prüfer B5)
  ['M44 Waise bremst nicht', 'polizeiwagen.js', 'this.bremse(a, this.restZeit(w.v0, w.t0), dt); this.halte(a, w); }', '}', 'P8'],
  ['M45 Waise mit Blaulicht', 'polizeiwagen.js', ['W.a.einsatz = false; W.a.blaulicht = false; this.waisen.push(', 'a.einsatz = false; a.blaulicht = false; a.steht = 0; this.bremse(a, this.restZeit(w.v0'], ['this.waisen.push(', 'a.steht = 0; this.bremse(a, this.restZeit(w.v0'], 'P8'],
  ['M46 Waise auch im Blick fort', 'polizeiwagen.js', "if (!this.imBlick(a)) { V.entferne(a, 'polizeiwagen'); this.waisen.splice(", "if (true) { V.entferne(a, 'polizeiwagen'); this.waisen.splice(", 'P8'],
  ['M47 Warten auf den Platz 6 statt 60 s', 'polizeiwagen.js', 'halten_s: 60,', 'halten_s: 6,', 'P15'],
  ['M48 ohne Ziel steht der Wagen nie', 'polizeiwagen.js', '|| W.ohne > this.R.ohne_ziel_s * 30)', '|| false)', 'P9'],
  ['M49 stehende Einheit bekommt keinen Wagen', 'polizeiwagen.js', 'const v = steht ? 0 :', 'if (steht) return null; const v = steht ? 0 :', 'P9'],
  ['M50 Balken nie blau beim Stehen', 'polizeiwagen.js', "a.blaulicht = ein || u.zustand === 'unfall' || u.zustand === 'zugriff' || (u.art !== 'streife' && u.zustand === 'steht');", 'a.blaulicht = ein;', 'P4,P11'],
  ['M51 Ende der Fahndung beendet den Unfall-Einsatz', 'polizeiwagen.js', "if (u.zustand === 'streife' && P.z.enden !== this.enden", "if (false && P.z.enden !== this.enden", 'P11'],
  ['M52 Unfall ohne Ausrücken', 'polizeiwagen.js', 'u.ab = t + P.R.ausruecken_s;', 'u.ab = t;', 'P11'],
  ['M53 Zugriff zählt auch ohne Wagen als Ankunft', 'polizeiwagen.js', "u.zustand === 'zugriff' && this.hat(u))", "u.zustand === 'zugriff')", 'P12'],
  // M54 gestrichen: die Tempo-Klammer nach dem Einsatz war gleichwertig zum IDM (bremst in unter 2 s auf die Grenze) – Klammer zurückgenommen (LB14)
  ['M55 Bogen aus einer anderen Spur gewählt', 'polizeiwagen.js', 'const b = k.find(x => x.von[1] === ln) || k[0];', 'const b = k[k.length - 1];', 'P5'],
  ['M56 Kern nimmt den Wagen nie selbst weg', 'polizeiwagen.js', "if (sg.art === 'spur' && ab(a) > R.weg_m", "if (false && ab(a) > R.weg_m", 'P7'],
  ['M57 Wagen bis 300 statt 245 m', 'polizeiwagen.js', 'erz_m: 245,', 'erz_m: 300,', 'P1'],
  ['M58 Unfall-Streife bekommt keinen Wagen', 'polizeiwagen.js', 'if (this.hat(u) || u.r === null', "if (this.hat(u) || u.zustand === 'unfall' || u.r === null", 'P11'],
  ['M59 Streife 8,5 statt 8 m/s', 'polizeiwagen.js', 'a.vmax = ein ? P.R.v_einsatz_max : P.R.v_streife; a.steht = 0;', 'a.vmax = ein ? P.R.v_einsatz_max : P.R.v_streife + 0.5; a.steht = 0;', 'P3'],
  ['M60 Bogen, den der Verkehr gewählt hat, nicht übernommen', 'polizeiwagen.js', "if (fest !== null && fest !== W.curB && W.zr !== null", "if (false && fest !== W.curB && W.zr !== null", 'P5'],
  ['M61 Umplanen des Verkehrs vor der Freigabe nicht übernommen', 'polizeiwagen.js', "else if (sg.art === 'spur' && W.zr !== null && W.zr !== undefined && !W.da && (a.frei === null", "else if (false && W.zr !== null && W.zr !== undefined && !W.da && (a.frei === null", 'P5'],
  ['M43 Gesamtwelt ohne Polizeiwagen', 'gesamt.js', "if (V && T.P && hat('polizeiwagen') && M.PW) {", 'if (false) {', 'P1,P2,P4,P11']
];
