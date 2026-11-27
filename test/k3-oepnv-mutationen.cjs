// THE BLOCK – Gegenproben der Prüfung ÖPNV I (F65): echte Fehler im Kern. Jede Zeile: [Name, Stelle (genau einmal), Ersatz] in src/k3/oepnv.js.
// test/k3-oepnv.cjs baut je Zeile eine verfälschte Kopie und lässt sich darauf laufen; jede muss mindestens eine Prüfung rot machen, die ohne Mutation grün ist (F68).
// Je Zahl der Regeln mindestens eine (F71).
module.exports = [
  ['O2 Takt 50 Spielminuten', 'takt: 3600, halt_s: 8,', 'takt: 3000, halt_s: 8,'],
  ['O2 Halt 4 s', 'takt: 3600, halt_s: 8,', 'takt: 3600, halt_s: 4,'],
  ['O2 Wende 5 s', 'wende_s: 20, faktor: 0.7,', 'wende_s: 5, faktor: 0.7,'],
  ['O2 Planfaktor 0,6', 'wende_s: 20, faktor: 0.7,', 'wende_s: 20, faktor: 0.6,'],
  ['O2 Betrieb ab 4 Uhr', 'von: 5 * 3600, bis: 23 * 3600,', 'von: 4 * 3600, bis: 23 * 3600,'],
  ['O2 Betrieb bis 24 Uhr', 'von: 5 * 3600, bis: 23 * 3600,', 'von: 5 * 3600, bis: 24 * 3600,'],
  ['O2 Linie 2 ohne Versatz', 'versatz: { L1: 0, L2: 1200, L3: 2400 }', 'versatz: { L1: 0, L2: 0, L3: 2400 }'],
  ['O2 Umlauf nicht aufgerundet', 'n = Math.ceil(roh / R.takt)', 'n = Math.round(roh / R.takt)'],
  ['O3 Lage neben dem Weg', 'return { seg: q[0], d, x: p.x, y: p.y,', 'return { seg: q[0], d, x: p.x + 1, y: p.y,'],
  ['O3 Puffer ohne Abzug des Halts', ': P.ab[i] - P.an[i]) - R.halt_s * this.spielsek, v0', ': P.ab[i] - P.an[i]), v0'],          // Lauf 17: Stelle nachgeführt (seit Lauf 15 nicht gefunden)
  ['O3 Verspätung darf negativ', 'b.vsp = Math.max(0, b.vsp - puffer);', 'b.vsp = b.vsp - puffer - 60;'],
  ['O4 erscheinen ab 60 m', 'erz_m: [110, 255],', 'erz_m: [60, 255],'],
  ['O4 erscheinen bis 300 m', 'erz_m: [110, 255],', 'erz_m: [110, 300],'],
  // Lauf 14: Stellen an den neuen Kern angepasst (eine Sicht-Prüfung für fahrend und stehend, Halten hinter Autos) – Absicht unverändert
  ['O4 erscheinen im Blick', 'if (band && !this.sieht_q(q)) { const z = this.zielspur', 'if (band && (!q.steht || !this.sieht_q(q))) { const z = this.zielspur'],
  ['O4 am Halt im Blick', 'if (band && !this.sieht_q(q)) { const z = this.zielspur', 'if (band && (q.steht || !this.sieht_q(q))) { const z = this.zielspur'],
  ['O4 entfernen im Blick', 'if (d > R.weg_m && !this.sieht_a(a)) { V.entferne(a);', 'if (d > 150) { V.entferne(a);'],
  ['O5 fährt vor Plan', 'if (b.halt !== null && t >= Math.max(b.t_an + R.halt_s * this.spielsek, b.ab_plan)) this.abfahrt(b, t);', 'if (b.halt !== null && t >= b.t_an + R.halt_s * this.spielsek) this.abfahrt(b, t);'],
  ['O5 Halt nicht festgehalten', 'if (b.halt !== null) { a.v = 0; a.d = b.hold_d; a.steht = 0;', 'if (b.halt !== null) { a.steht = 0;'],
  ['O5 überspringt einen Halt', 'ziele(a, K, i) { const n = K.halte[(i + 1) % K.plan.m];', 'ziele(a, K, i) { const n = K.halte[(i + 2) % K.plan.m];'],
  ['O5 kein Rechts-Bogen', 'if (n.rechts !== null) w.push(n.rechts);', ''],
  ['O5 Ereignis am falschen Halt', "von: 'oepnv', daten: { bus: b.id, linie: K.id, halt: K.halte[i].id } });\n    }\n    ankunft", "von: 'oepnv', daten: { bus: b.id, linie: K.id, halt: K.halte[(i + 1) % K.plan.m].id } });\n    }\n    ankunft"],
  ['O6 Verspätung vergessen', 'else b.vsp = Math.max(0, (t - b.runde) - this.planzeit(K, a.abschnitt, a.seg, a.d));', 'else b.vsp = 0;'],
  ['O6 Reststandzeit vergessen', 'if (b.halt !== null) { b.vsp = Math.max(0, b.t_an + this.R.halt_s * this.spielsek - (b.runde + K.plan.ab[b.halt]));', 'if (b.halt !== null) { b.vsp = 0;'],          // Lauf 17: Stelle nachgeführt (seit Lauf 15 nicht gefunden)
  ['O7 Rest in belegt', 'V.geparkt.delete(a.nr); V.belegt.delete(a.parkziel_);', 'V.geparkt.delete(a.nr);'],
  ['O7 Ecken nicht gesperrt', 'for (const id of this.gesperrt) this.V.belegt.set(id, MARKE);', ''],
  ['O7 Ecke nur 5 m', 'ecke_m: 15,', 'ecke_m: 5,'],
  ['O7 Feierabend fährt nicht weiter', "} else { this.abfahrt(b, t); continue; } } else continue; }", "} else continue; } else continue; }"],
  ['O8 Preis 3,00 DM', 'preis_pf: 320,', 'preis_pf: 300,'],
  ['O8 Automat bis 4 m', 'automat_m: 3,', 'automat_m: 4,'],
  ['O8 Schein ohne Automat', 'if (!h || !h.automat) return false;', 'if (!h) return false;'],
  ['O8 Schein ohne Geld', "if (!this.G.bezahle('kasse:oepnv', this.R.preis_pf, { grund: 'fahrschein' })) return false;", "this.G.bezahle('kasse:oepnv', this.R.preis_pf, { grund: 'fahrschein' });"],
  ['O9 Bus auf Wohnstraße (ohne Spurwahl beim Erscheinen und ohne Zielhalt)', 'a.ziel = n.r; a.parkziel = SCHLUESSEL + n.id;', 'a.ziel = null; a.parkziel = SCHLUESSEL + n.id;'],
  // vom zweiten Prüfer (26.11.): eigene Fehlervarianten, die grün blieben
  ['P01 Endhalt 1 nah ohne neue Runde', 'if (i === 0 && a.abschnitt === K.plan.m - 1) { b.runde += K.plan.U; a.runde = b.runde; }', ''],
  ['P02 am Endhalt 1 eingesetzt ohne neue Runde', 'if (q.halt === 0) { b.runde += K.plan.U; a.runde = b.runde; }', ''],
  ['P03 Richtung am Endhalt 2 falsch', 'richtung: h.i < P.e ? K.halte[P.e].anker', 'richtung: h.i <= P.e ? K.halte[P.e].anker'],
  ['P06 Verspätung bleibt über Nacht', "b.modus = 'aus'; b.vsp = 0; b.puffer = null;", "b.modus = 'aus'; b.puffer = null;"],
  ['P08 bus_faehrt am falschen Halt', "halt: K.halte[i].id } });\n    }\n    zurueck", "halt: K.halte[(i + 1) % K.plan.m].id } });\n    }\n    zurueck"],
  ['P09 keine Halte als Plätze', 'for (const h of this.halte.values()) welt.plaetze.neu(', 'if (0) for (const h of this.halte.values()) welt.plaetze.neu('],
  ['P10 erste Abfahrt in der Vergangenheit', 'let j = Math.ceil((t - K.versatz - P.ab[h.i]) / T);', 'let j = Math.floor((t - K.versatz - P.ab[h.i]) / T);'],
  ['O7 Halt ohne Parkverbot', 'halt_frei_m: 15,', 'halt_frei_m: 0,'],
  ['O2 Rest in die Wende statt in die Fahrzeit', 'ab[i] = an[i] + (i === e ? WENDE : HALT); }', 'ab[i] = an[i] + (i === e ? WENDE + (dehn - 1) * fahr.reduce((a, b) => a + b, 0) / dehn : HALT); }'],
  ['O10 Zufall ohne Strang', 'b.wunsch = steht ? 0.85 + 0.25 * this.zufall.zahl() : a.wunsch;', 'b.wunsch = steht ? 0.85 + 0.25 * Math.random() : a.wunsch;'],
  ['O4 nur die Nase geprüft (F75)', 'sieht_q(q) {\n', 'sieht_q(q) { return this.sichtbar(V3lage(this, q));\n'],
  // gestrichen (F72a, Lauf 13): „Heck beim Entfernen nicht geprüft“ – entfernt wird erst ab 260 m, dort ist auch das Heck außer Sicht (240 m); wirken kann es nur beim Feierabend am Halt im Blick, der in keinem Fall vorkommt
];
