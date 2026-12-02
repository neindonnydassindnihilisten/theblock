// THE BLOCK – Gegenproben der Prüfung Gesamtwelt (Gamedesign-Lauf 13, 26.11.2026; F65, F68, F72, F73): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz].
// Zwei Arten: Fehler im Zusammenbau oder in Messen (gesamt.js) und Fehler in einem anderen Kern, die erst im Zusammenspiel auffallen müssen.
// Jede Mutation muss im selben Modus wie der Vergleichslauf mindestens eine Prüfung rot machen, die ohne Mutation grün ist.
'use strict';
module.exports = [
  // ---------- Lauf 17: Spurwechsel beim Einsetzen (G12/P10, Bauzettel bauzettel-spurwechsel-gd.md) ----------
  ['R01 Einsetzen prüft die eigene Spur statt der Zielspur', 'oepnv.js', 'const z = this.zielspur(q, q.steht ? null : this.weg_ab(b.K, q.abschnitt, q.stueck)),', 'const z = q,'],
  ['R02 kein Spurwechsel beim Einsetzen', 'oepnv.js', "if (!w || !w.length) return q; const b0", "return q; const b0"],
  ['R03 Zielspur an falscher Stelle (20 m weiter)', 'oepnv.js', "d: Math.min(s1.L.l - 1, q.d * s1.L.l / s0.L.l) });", "d: Math.min(s1.L.l - 1, q.d + 20) });"],
  ['R04 Platz der eigenen Spur, Sicht der Zielspur (halber Stand vor Lauf 17)', 'oepnv.js', 'if (this.platz(z.seg, z.d, v)) { if (this.setze', 'if (this.platz(q.seg, q.d, v)) { if (this.setze'],
  ['R06 Sicht der Zielspur im Schritt nicht geprüft', 'oepnv.js', 'if (z === q || !this.sieht_q(z)) {', 'if (true) {'],
  ['R05 Spurwechsel in die falsche Spur', 'oepnv.js', "const s1 = V.seg.get('S' + s0.r + '_' + b0.von[1]); return", "const s1 = V.seg.get('S' + s0.r + '_' + s0.i); return"],
  // ---------- Lauf 15: Prüflücken (G12, Bauzettel bauzettel-feinabstimmung2-gd.md) ----------
  ['Q01 Messen: Meldung zur letzten Tat statt zur gemeldeten', 'gesamt.js', "t0 = this.zeit_nr.get(k);", "t0 = this.taten.length ? this.taten[this.taten.length - 1].t : undefined;"],
  ['Q02 Puffer verschiebt die Ankunft am Endhalt', 'oepnv.js', "const vor = b.puffer === q.runde + ':' + q.halt ? b.puffer_d || 0 : 0;", 'const vor = 0;'],
  ['Q03 Warten endet nicht außerhalb des Bands', 'oepnv.js', '        } else b.halten = null;', '        }'],
  ['Q04 Lücke hinter dem Heck 4 m', 'oepnv.js', 'luecke_m: 8,', 'luecke_m: 4,'],
  ['Q05 kein Aufholen hinter dem Heck', 'oepnv.js', 'x.d > d - l - R.luecke_m - Math.max(0, x.v - v) * 2.5', 'x.d > d - l - R.luecke_m'],
  ['Q06 Bögen davor nicht geprüft', 'oepnv.js', 'muendung_m: 40,', 'muendung_m: 0,'],
  ['Q07 Kasten ohne Rand', 'oepnv.js', 'rand_m: 1 ', 'rand_m: 0 '],
  ['Q08 Kasten nicht geprüft', 'oepnv.js', '      for (const x of V.autos) if (V.ueberlappen(k, V.kasten(x))) return false;\n', ''],
  ['Q09 Schutz verhindert das Abräumen beim Festhängen', 'oepnv.js', '        else a.steht = 0;', '        else { a.steht = 0; a.warten = 0; }'],
  ['Q10 Lackierer ändert das Auto nicht', 'gesamt.js', 'T.auto.farbe = f % farben;', 'T.auto.farbe = T.auto.farbe;'],
  ['Q11 Auto nicht an Polizei II', 'gesamt.js', 'auto: () => (T.auto ? { id: T.auto.id, farbe: T.auto.farbe } : null),', 'auto: () => null,'],
  ['Q12 Bestochene schweigen nicht (schweigt nicht verbunden)', 'gesamt.js', 'schweigt: m => !!(T.N2 && T.N2.schweigt_laeufer(m))', 'schweigt: m => false'],
  // AUSBAU-A, Paket A1 (27.11.2026): Fall P11 – Bestochener ohne Akte (Benannte voll)
  ['A01 gesamt fragt nur die Akte (alter Stand): Bestochener ohne Akte meldet', 'gesamt.js', 'schweigt: m => !!(T.N2 && T.N2.schweigt_laeufer(m))', 'schweigt: m => !!(T.N2 && T.N2.schweigt(m.benannt || T.N2.id_von(m.nr)))'],
  ['A02 Bestochener ohne Akte schweigt nicht (alter Stand npc2.js)', 'npc2.js', 'this.z.bestochen++; this.stumm(m.nr, r, this.R.schweigt_tage.bestochen);', 'this.z.bestochen++; if (!r.temp) this.stumm(m.nr, r, this.R.schweigt_tage.bestochen);'],
  ['A03 Polizei fragt außer Sicht mit der Nummer – Zahl wird nur für Läufer gefunden', 'npc2.js', 'const id = m.benannt || this.id_von(m.nr); if (id) return this.schweigt(id, t);', 'const id = m.benannt || this.id_von(m.nr); if (id) return this.schweigt(id, t); if (m.e === undefined) return false;'],
  // AUSBAU-B Anfang (Lauf 15, 30.11.): Q13 mit dem Rest der Zeile – seit B8 (Autohändler) steht dieselbe Prüfung „offen“ zweimal in gesamt.js, Q13 fand seine Stelle nicht mehr; Bedeutung unverändert
  ['Q13 pleiter Laden gilt als offen', 'gesamt.js', "offen: id => { const s = T.Be && T.Be.S && T.Be.S.get(id); return !s || s.stand === 'offen'; }, regeln: { farben }", 'offen: id => true, regeln: { farben }'],
  // AUSBAU-B Ende
  ['Q14 Taxistand rückt im Blick nach', 'taxi.js', '(b === undefined || b === \'fest\' || b === STAND) && !this.sichtbar(p))', '(b === undefined || b === \'fest\' || b === STAND))'],
  // zweiter Prüfer Lauf 15 (grüne Varianten, am Code durchgedacht) und die Berichtigung in zurueck()
  ['Q15 Puffer nach dem Abräumen am Endhalt doppelt', 'oepnv.js', "        if (K.halte[b.halt].ende) { b.puffer = (b.halt === 0 ? b.runde - K.plan.U : b.runde) + ':' + b.halt; b.puffer_d = 0; } }", '        }'],
  ['Q16 Messen kennt nur Ladenüberfälle als Taten', 'gesamt.js', "if (e.art !== 'polizei_meldung') { this.zeit_nr.set", "if (e.art === 'ueberfall_laden') { this.zeit_nr.set"],
  ['Q17 Messen: Bestechungs-Schlüssel nicht aufgelöst', 'gesamt.js', "const k = typeof d.tat === 'string' && d.tat[0] === 'n' ? +d.tat.slice(1) : d.tat,", 'const k = d.tat,'],
  ['Q18 Puffer: ganze Verspätung als Abzug gemerkt', 'oepnv.js', 'b.puffer_d = v0 - b.vsp;', 'b.puffer_d = v0;'],
  ['Q19 Ankunft beim Einsetzen immer jetzt', 'oepnv.js', 'this.halt_an(b, q.halt, Math.min(t, q.runde + b.vsp + vor + (', 'this.halt_an(b, q.halt, Math.min(t, 1e12 + ('],
  ['Q20 Puffer-Schlüssel mit der Runde des Busses', 'oepnv.js', "const vor = b.puffer === q.runde + ':' + q.halt ?", "const vor = b.puffer === b.runde + ':' + q.halt ?"],
  ['Q21 Puffer gilt an jedem Halt', 'oepnv.js', "const vor = b.puffer === q.runde + ':' + q.halt ? b.puffer_d || 0 : 0;", 'const vor = b.puffer_d || 0;'],
  ['Q22 Puffer nicht abgezogen', 'oepnv.js', 'b.vsp = Math.max(0, b.vsp - puffer);', 'b.vsp = Math.max(0, b.vsp - 0);'],
  ['Q23 Aufholen ohne Tempo des Wagens', 'oepnv.js', 'Math.max(0, x.v - v) * 2.5', 'Math.max(0, x.v) * 2.5'],
  ['Q24 nur der erste Bogen davor', 'oepnv.js', "if (d - l < R.muendung_m && (s.rein || []).some(j =>", "if (d - l < R.muendung_m && (s.rein || []).slice(0, 1).some(j =>"],
  ['Q25 Rand nur seitlich', 'oepnv.js', 'l + 2 * R.rand_m, V.breite(l)', 'l, V.breite(l)'],
  ['Q26 Taxistand rückt sofort nach', 'taxi.js', 'nachruecken_s: 300,', 'nachruecken_s: 0,'],
  ['Q27 Lackierer nimmt die nächste Farbe statt der gewählten', 'gesamt.js', 'T.auto.farbe = f % farben;', 'T.auto.farbe = (T.auto.farbe + 1) % farben;'],
  // ---------- Lauf 14: hinter Autos warten (G11, Befund G-3) – oepnv.js, strassenbahn.js ----------
  ['H01 kein Halten hinter Autos', 'oepnv.js', ' else if (!b.halten) { b.halten = { seit: t, letzte: t }; this.z.gehalten++; }', ''],
  ['H02 Halten ohne Ende', 'oepnv.js', 'bis = Math.min(t, H.seit + this.R.halten_s * this.spielsek)', 'bis = t'],
  ['H03 Bahn hält einen ganzen Takt (60 s)', 'strassenbahn.js', 'versatz: { T1: 0 }, halten_s: 30 };', 'versatz: { T1: 0 }, halten_s: 60 };'],
  ['H03b Bus hält nur 30 s', 'oepnv.js', 'halten_s: 60,', 'halten_s: 30,'],
  ['H11 Sprung der Uhr als Verspätung', 'oepnv.js', '      if (t - b.halten.letzte > this.spielsek) { b.halten = null; return; }\n', ''],
  ['H12 nach dem Ende wächst die Verspätung weiter', 'oepnv.js', 'dt = Math.max(0, bis - H.letzte)', 'dt = Math.max(0, t - H.letzte)'],
  ['H04 Halten beginnt auch im Blick', 'oepnv.js', 'this.z.gehalten++; } } }\n        } else b.halten = null;', 'this.z.gehalten++; } } } else if (!b.halten) b.halten = { seit: t, letzte: t };\n        } else b.halten = null;'],
  ['H05 im Blick nicht weiter gehalten', 'oepnv.js', 'if (abstand && this.darf_setzen(b, q)) {', 'if (abstand && this.darf_setzen(b, q) && (!this.sieht_q(q) || (b.halten = null))) {'],
  ['H06 Verspätung beim Halten nicht erhöht', 'oepnv.js', 'b.vsp += dt; this.z.gehalten_s += dt;', 'this.z.gehalten_s += dt;'],
  ['H07 Platz nur an der Nase (platzFrei)', 'oepnv.js', 'if (this.platz(z.seg, z.d, v)) {', 'if (V.platzFrei(z.seg, z.d, v)) {'],          // Lauf 17: Stelle auf die Zielspur nachgeführt
  ['H08 Halten nur fahrend, nicht am Halt', 'oepnv.js', ' else if (!b.halten) { b.halten = { seit: t, letzte: t }; this.z.gehalten++; }', ' else if (!b.halten && !q.steht) { b.halten = { seit: t, letzte: t }; this.z.gehalten++; }'],
  ['H09 fahrender Wagen nicht vor der Blase geschützt', 'oepnv.js', '        else a.steht = 0;', ''],
  ['H10 Halten im Gleiswechsel', 'strassenbahn.js', 'darf_setzen(b, q) { return q.steht || !b.K.halte[q.abschnitt].ankunft; }', 'darf_setzen(b, q) { return true; }'],
  // ---------- Zusammenbau (gesamt.js) ----------
  ['Z01 Messen nicht zuletzt (Stufe leute)', 'gesamt.js', "W.melde_an('messen', 'folgen', T.mess)", "W.melde_an('messen', 'leute', T.mess)"],
  ['Z02 im Taxi Bus nicht gesperrt', 'gesamt.js', 'if (T.MB) { const alt = T.MB.im_auto; T.MB.im_auto = () => alt() || !!T.TX.fahrt; }', ''],
  ['Z03 in der Bahn Taxi nicht gesperrt', 'gesamt.js', 'if (T.TX) { const alt = T.TX.im_bus; T.TX.im_bus = () => alt() || !!T.MT.fahrt; }', ''],
  ['Z04 Fahndung nicht an Mitfahren (Bus)', 'gesamt.js', "T.MB = new M.MF.Mitfahren({ oepnv: T.O, verkehr: V, geld: G, fahndung: stufe,", "T.MB = new M.MF.Mitfahren({ oepnv: T.O, verkehr: V, geld: G, fahndung: () => 0,"],
  ['Z05 Topf npc:raeuber fehlt', 'gesamt.js', " T.G.topf('npc:raeuber', 'npc', 'raeuber (Platzhalter)');", ''],
  ['Z06 Lieferwagen vor Wirtschaft angemeldet', 'gesamt.js', "W.melde_an('wirtschaft', 'stadt', T.Wi);", "W.melde_an('wirtschaft', 'folgen', T.Wi);"],
  ['Z07 Messen verbraucht Zufall des Verkehrs', 'gesamt.js', 'const T = this.T, V = T.V; this.runde++;', 'const T = this.T, V = T.V; this.runde++; if (V) V.zufall.zahl();'],
  ['Z08 Messen: Warten ab 8 statt 4 m', 'gesamt.js', 'halt_m: 4,', 'halt_m: 8,'],
  // Z09: Stelle in Lauf 15 nach der Änderung in Messen (Zuordnung über daten.tat) nachgezogen
  ['Z09 Messen: Meldung in halben Spielminuten', 'gesamt.js', "min: t0 !== undefined ? Math.round((t - t0) / 6) / 10 : null", "min: t0 !== undefined ? Math.round((t - t0) / 3) / 10 : null"],
  ['Z10 Messen: Fahndungsdauer ab der Tat', 'gesamt.js', 'this.offen.dauer_min = Math.round((t - this.offen.beginn) / 6) / 10;', 'this.offen.dauer_min = Math.round((t - this.offen.beginn) / 6) / 10 + 3;'],
  ['Z11 Messen: Pleiten im falschen Monat', 'gesamt.js', "if (e.art === 'laden_pleite') { const i = Math.floor(t / this.R.monat_s);", "if (e.art === 'laden_pleite') { const i = Math.floor(t / this.R.monat_s) + 1;"],
  ['Z12 Messen: Taxi-Warten doppelt', 'gesamt.js', 'this.taxi.push({ echt_s: Math.round((this.runde - this.ruf.r0) * 10 / 30) / 10 });', 'this.taxi.push({ echt_s: Math.round((this.runde - this.ruf.r0) * 10 / 15) / 10 });'],
  // ---------- Fehler in anderen Kernen, die erst zusammen auffallen ----------
  ['X01 Bus und Bahn erscheinen: nur die Nase außer Sicht (F75)', 'oepnv.js', 'sieht_q(q) {\n', 'sieht_q(q) { return this.sichtbar(V3lage(this, q));\n'],
  ['X02 Bus: erscheinen ohne Sicht-Prüfung', 'oepnv.js', 'if (band && !this.sieht_q(q)) { const z = this.zielspur', 'if (band && (!q.steht || !this.sieht_q(q))) { const z = this.zielspur'],
  ['X03 Taxi zahlt in die falsche Kasse', 'taxi.js', "this.G.bezahle('kasse:taxi', pf, { grund: 'taxi' })", "this.G.bezahle('kasse:oepnv', pf, { grund: 'taxi' })"],
  ['X04 Laden meldet nach 1 statt 3 Spielminuten', 'polizei.js', 'laden_s: 180,', 'laden_s: 60,'],
  ['X05 Überfall bucht keine Beute', 'betriebe.js', "if (beute > 0) this.g.buche_schwarz(L.kasse, 'sp:bar', beute, 'ueberfall');", ''],
  ['X06 Kauf beim Fahrer kostenlos', 'mitfahren.js', "else if (this.G && this.G.bezahle('kasse:oepnv', this.O.R.preis_pf, { grund: 'fahrschein_fahrer' })) wie = 'gekauft';", "else if (this.G) wie = 'gekauft';"],
  ['X07 Ereignis-Kanal: Grenze 3 je Spielminute', 'fundament.js', 'this.grenze = o.grenze ?? 200;', 'this.grenze = o.grenze ?? 3;'],
  ['X08 Pleite nach 3 statt 30 Tagen Not', 'betriebe.js', 'not_tage: 30,', 'not_tage: 3,'],
  // gestrichen (F72a, Lauf 13): „Taxi: Anruf ohne Anfahrt“ – der Kern versucht die Anfahrt in jeder Runde erneut, solange der Ruf gilt; das Taxi kommt nur eine Runde später (im Lauf grün, 28 von 29)
  ['X10 Festnahme im fahrenden Bus (F76)', 'polizei2.js', '&& this.fahrgast() < R.steht_v) nahe = true; }', ') nahe = true; }'],
  ['Z13 Fahrgast-Tempo nicht an Polizei II', 'gesamt.js', 'return w ? Math.abs(w.v || 0) : 0; },', 'return 0; },'],
  // zweiter Prüfer (Lauf 13, Abschnitt 4: neun grüne Varianten) – je eine Szene oder Prüfung dazu
  ['P01 Fahrgast nie festnehmbar (auch im stehenden Bus)', 'gesamt.js', 'return w ? Math.abs(w.v || 0) : 0; },', 'return w ? 99 : 0; },'],
  ['P05 Bus/Bahn vorspulen mit Fahndung', 'mitfahren.js', "if (this.fahndung() > 0) return { ok: false, grund: 'fahndung' };", ''],
  ['P06a Messen: Geld je Spielstunde 0', 'gesamt.js', 'this.geld_h.push({ h, summe: g.summe });', 'this.geld_h.push({ h, summe: 0 });'],
  ['P06b Messen: Ereignisse je Spielminute falsch', 'gesamt.js', 'if (n > this.max_min) this.max_min = n;', 'if (n > this.max_min) this.max_min = n + 1;'],
  ['P08 Sprung räumt den Verkehr nicht', 'gesamt.js', 'if (V) for (const a of [...V.autos]) V.entferne(a); if (T.B)', 'if (T.B)'],
  ['P09 Taxi vorspulen mit Fahndung', 'taxi.js', "      if (this.fahndung() > 0) return { ok: false, grund: 'fahndung' };\n      const t = f.taxi", '      const t = f.taxi'],
];
