// THE BLOCK – Gegenproben der Prüfung Kurier vom Kiosk A7a (F65): echte Fehler im Kern. Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz]. Je Regel und je Zahl mindestens eine.
// Paket A7a (Ausbau-Lauf 18 der Spur A, 30.11.2026, Auftrag 2026-11-30-0108-ausbau-a; Bauzettel docs/plan/bauzettel-kurier-ab.md).
const K = 'src/k3/kurier.js', N = 'src/k3/npc.js';
module.exports = [
  // ---- Zahlen ----
  ['Z 5 Päckchen', K, 'n: 6,', 'n: 5,'],
  ['Z 13 DM je Päckchen', K, 'je_pf: 1200,', 'je_pf: 1300,'],
  ['Z kein Aufschlag', K, 'mehr_pf: 200,', 'mehr_pf: 0,'],
  ['Z Kiosk aus 9 m', K, 'nah_m: 8,', 'nah_m: 9,'],
  ['Z Ziele bis 500 m', K, 'ziel_m: 400,', 'ziel_m: 500,'],
  ['Z Ziele 20 m auseinander', K, 'abstand_m: 30,', 'abstand_m: 20,'],
  ['Z Tür 3 m', K, 'tuer_m: 2,', 'tuer_m: 3,'],
  ['Z Auto 9 m', K, 'auto_m: 8,', 'auto_m: 9,'],
  ['Z Auto steht unter 2 m/s', K, 'steht_v: 1,', 'steht_v: 2,'],
  ['Z Frist langsamer (3,5 m/s)', K, 'tempo_ms: 4.25,', 'tempo_ms: 3.5,'],
  ['Z Frist +48 s', K, 'plus_s: 24,', 'plus_s: 48,'],
  ['Z 4 Runden am Tag', K, 'runden_tag: 3,', 'runden_tag: 4,'],
  ['Z gesucht erst ab 2', K, 'gesucht_ab: 1,', 'gesucht_ab: 2,'],
  ['Z Ereignis 15 m', K, 'ereignis_m: 12,', 'ereignis_m: 15,'],
  ['Z Arbeitgeber Späti', K, "art: 'kiosk',", "art: 'spaeti',"],
  // ---- Sperren beim Annehmen ----
  ['S Gewahrsam', K, "if (this.gewahrsam()) return this._nein('gewahrsam');\n      if (this.unterwegs()) return this._nein('unterwegs');", "if (this.unterwegs()) return this._nein('unterwegs');"],
  ['S Fahrgast', K, "if (this.unterwegs()) return this._nein('unterwegs');\n      if (this.drin())", "if (this.drin())"],
  ['S drinnen', K, "if (this.drin()) return this._nein('drinnen');\n      const b = this.beschaeftigt();", "const b = this.beschaeftigt();"],
  ['S beschäftigt egal', K, 'const b = this.beschaeftigt(); if (b) return this._nein(b);', 'const b = null;'],
  ['S zwei Runden zugleich', K, "if (this.runde) return this._nein('laeuft');", ''],
  ['S gesucht egal', K, "if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');", ''],
  // „S Pleite egal beim Annehmen“ gleichwertig gestrichen (Lauf 19): die Pleite nimmt dem Laden die Öffnungszeiten (betriebe.js L.auf = null), offen() sagt dann schon „zu“ (K5 prüft den Fall)
  ['S Öffnungszeit egal', K, "return !L || !this.w.offen(L, tag, (t - tag * TAG) / 60); }", "return !L; }"],
  ['S Runden je Tag nicht gezählt', K, "this.heute.set(id + '|' + tag, (this.heute.get(id + '|' + tag) || 0) + 1);", ''],
  ['S nur Tür, nicht Mitte (falsch herum: nur Mitte)', K, 'if (Math.min(this._ab(K.tx, K.ty), this._ab(K.x, K.y)) > this.R.nah_m)', 'if (this._ab(K.x, K.y) > this.R.nah_m)'],
  // ---- Ziele ----
  ['G Ziele jeden Tag gleich', K, "wurf(this.saat, 'ku-z', id, tag, k, d.haus)", "wurf(this.saat, 'ku-z', id, 0, k, d.haus)"],
  ['G Abstand der Ziele ungeprüft', K, 'if (Z.every(z => Math.hypot(z.x - d.x, z.y - d.y) >= this.R.abstand_m)) Z.push', 'if (true) Z.push'],
  ['G auch Häuser ohne Bewohner', K, 'if (h.b > 0 && T[h.id] !== undefined', 'if (T[h.id] !== undefined'],
  ['G Ziele um die Mitte statt um die Tür', K, 'filter(d => Math.hypot(d.x - K.tx, d.y - K.ty) <= this.R.ziel_m)', 'filter(d => Math.hypot(d.x - K.x - 30, d.y - K.y) <= this.R.ziel_m)'],
  // ---- Runde ----
  ['R Frist erst 60 s später', K, 'if (t > X.bis_t) { this.z.zu_spaet++;', 'if (t > X.bis_t + 60 * X.tempo) { this.z.zu_spaet++;'],
  ['R Frist immer ab dem Kiosk', K, 'X.bis_t = t + frist_s(z, X.ziele[X.i], this.R) * X.tempo;', 'X.bis_t = t + frist_s({ x: this.kioske.get(X.kiosk).tx, y: this.kioske.get(X.kiosk).ty }, X.ziele[X.i], this.R) * X.tempo;'],
  ['R Frist ohne Tempo (echte = Spielsekunden)', K, 'bis_t: t + frist_s({ x: K.tx, y: K.ty }, A.ziele[0], this.R) * tempo,', 'bis_t: t + frist_s({ x: K.tx, y: K.ty }, A.ziele[0], this.R),'],
  ['R Festnahme nicht am Zähler', K, "if (this.festnahmen() !== X.festn0) return this._ende('festnahme');", ''],
  ['R Gewahrsam beendet nicht', K, "if (this.gewahrsam()) return this._ende('gewahrsam');\n      if (this.festnahmen()", "if (this.festnahmen()"],
  ['R Pleite beendet nicht', K, "if ((s && s.stand !== 'offen') || !this.w.laeden.has(X.kiosk)) return this._ende('kiosk_weg');", ''],
  ['R Runde endet nach 6 nicht', K, 'if (X.i >= X.ziele.length) { this.z.fertig++;', 'if (X.i > X.ziele.length) { this.z.fertig++;'],
  ['R Fahrgast und drinnen übergeben', K, 'if (!da || this.unterwegs() || this.drin()) return;', 'if (!da) return;'],
  ['R Auto fährt noch', K, "Math.abs(A.v || 0) < this.R.steht_v && d <= this.R.auto_m", "d <= this.R.auto_m"],
  ['R Auto nur 2 m', K, "Math.abs(A.v || 0) < this.R.steht_v && d <= this.R.auto_m : d <= this.R.tuer_m", "Math.abs(A.v || 0) < this.R.steht_v && d <= this.R.tuer_m : d <= this.R.tuer_m"],
  ['R zu Fuß 8 m', K, "d <= this.R.auto_m : d <= this.R.tuer_m;", "d <= this.R.auto_m : d <= this.R.auto_m;"],
  ['R aufgeben ohne Ende', K, "if (!this.runde) return this._nein('keine_runde'); this._ende('aufgegeben');", "if (!this.runde) return this._nein('keine_runde');"],
  // ---- Geld ----
  ['L Lohn aus dem Nichts', K, "if (L && b > 0 && this.g.buche(pid, L.kasse, b, 'lohn_ausgleich', { wie: 'nur_sauber' })) {", "if (L && b > 0 && this.g.schoepfe(L.kasse, b, 's', 'auswaerts')) {"],
  ['L Lohn schwarz', K, "if (this.g.buche(L.kasse, 'sp:bar', b, 'kurier', { wie: 'nur_sauber' })) g = b;", "if (this.g.buche_schwarz(L.kasse, 'sp:bar', b, 'kurier')) g = b;"],
  ['L Lohn ohne Kürzung', K, 'b = Math.min(soll, P ? P.s : 0)', 'b = soll'],
  ['L Lohn bleibt in der Kasse', K, "if (this.g.buche(L.kasse, 'sp:bar', b, 'kurier', { wie: 'nur_sauber' })) g = b;", "if (true) g = b;"],   // Lauf 19: vorher „g = b;“ – brach die Klammer mit else (Kern lud nicht, F68)
  ['L Aufschlag nach Ziel statt nach geschafften', K, 'const soll = lohn_pf(X.geschafft, this.R)', 'const soll = lohn_pf(X.geschafft + 1, this.R)'],
  // ---- Ereignis, Leute, Zustand ----
  ['E kein Ereignis', K, "welt.ereignisse.melde('job_kurier',", "if (false) welt.ereignisse.melde('job_kurier',"],
  ['E Ereignis 30 s', K, 'ereignis_s: 60', 'ereignis_s: 30'],
  ['E Leute sehen 20 m', N, "job_kurier: { hoeren: 0, sehen: 12,", "job_kurier: { hoeren: 0, sehen: 20,"],
  ['E Leute hören 12 m', N, "job_kurier: { hoeren: 0, sehen: 12,", "job_kurier: { hoeren: 12, sehen: 12,"],
  ['Zu Prüfsumme ohne Runde', K, 'z.push(X ? 1 : 0); if (X) z.push(X.nr', 'z.push(0); if (false) z.push(X.nr'],
  // ---- Lauf 19 (Fassung 2) ----
  ['R andere Tätigkeit beendet die Runde nicht', K, "if (this.beschaeftigt()) return this._ende('andere_taetigkeit');", ''],
  ['Zu verbrauchte Runden ohne Kiosk', K, "z.push(+String(ki).replace(/\\D/g, ''), +tg, n);", 'z.push(+tg, n);'],
  ['Zu Frist nicht im Stand', K, 'X.lohn_pf, X.seit, X.bis_t, X.festn0);', 'X.lohn_pf, X.festn0);']
];
