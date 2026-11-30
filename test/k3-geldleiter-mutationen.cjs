// THE BLOCK – Gegenproben der Messung Geld-Leiter A12 (F65): verfälschte Kerne, die eine Prüfung rot machen müssen, die beim unveränderten Kern (im selben Modus --kurz) grün ist.
// Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz]. Paket A12 (Ausbau-Lauf 15 der Spur A, 29.11.2026, Auftrag 2026-11-29-1248-ausbau-a).
module.exports = [
  // × 2000 statt × 200 (voller Lauf Lauf 15: × 200 blieb unter dem Überfall, keine neue rote Stelle)
  ['GL2 sauberer Lohn ohne Deckel × 2000', 'src/k3/arbeit.js', 'const viertel = Math.floor(min / this.R.takt_min) * Math.round(this.R.stunde_pf * this.R.takt_min / 60), soll = Math.min(viertel, Math.max(0, this.R.monat_max_pf - this.monat_pf));',
    'const viertel = Math.floor(min / this.R.takt_min) * Math.round(this.R.stunde_pf * this.R.takt_min / 60), soll = viertel * 2000;'],
  ['GL4 Beute × 20', 'src/k3/betriebe.js', 'return Math.min(pf(this.R.beute_max), Math.round(this.tagesumsatz(s) * anteil', 'return Math.min(20 * pf(this.R.beute_max), Math.round(20 * this.tagesumsatz(s) * anteil'],
  ['GL5 Pfand aus dem Nichts', 'src/k3/kleinkram.js', "if (!this.g.buche(L.kasse, 'sp:bar', b, 'pfand', { wie: 'nur_sauber' }))", "if ((this.g.stand('sp:bar').s += b, false))"],
  ['GL1 Telefon zahlt sauber', 'src/k3/telefon.js', "if (this.g.schoepfe('sp:bar', X.lohn_pf, 'w', 'auswaerts')) lohn = X.lohn_pf;", "if (this.g.schoepfe('sp:bar', X.lohn_pf, 's', 'auswaerts')) lohn = X.lohn_pf;"],
  ['GL1 Pfand bringt nichts', 'src/k3/kleinkram.js', 'pfand_pf: 25,', 'pfand_pf: 0,'],
  // Varianten des zweiten Prüfers (Lauf 15); V1, V3, V6–V9 wirken nur auf Teile von GL3/GL4, die schon am unveränderten Kern rot sind – erst nach einer Entscheidung prüfbar (Bauzettel Abschnitt 7)
  ['Prüfer V2 Tagelohn aus dem Nichts', 'src/k3/kleinkram.js', "if (b > 0 && !this.g.buche_schwarz(this.w.pool.id, 'sp:bar', b, 'tagelohn')) b = 0;", "if (b > 0 && !this.g.schoepfe('sp:bar', b, 'w', 'auswaerts')) b = 0;"],
  ['Prüfer V4 Kurier immer zu spät', 'src/k3/telefon.js', 'kurier_v: [3.5, 4.25, 5.0]', 'kurier_v: [350, 425, 500]'],
  ['Prüfer V5 Festnahmen nicht gezählt', 'src/k3/polizei2.js', 'this.z.festnahmen++;', ''],
  // Fassung 4 (Lauf 18, 30.11.2026, Auftrag 2026-11-30-0108-ausbau-a): Weg „ware_labor“ – das Labor muss wirklich liefern
  ['GL1 Labor stellt nichts her', 'src/k3/labor.js', 'takt_s: 3600,', 'takt_s: 3600000000,'],
  ['GL1 Labor-Kauf scheitert (Wohnung nicht mit Schwarzgeld)', 'src/k3/immobilien.js', 'schwarz_kauf: true', 'schwarz_kauf: false'],
  // Lauf 19 (30.11.2026, Auftrag 2026-11-30-0558-ausbau-a): Weg „kurier“ (A7a)
  ['GL1 Kurier bringt nichts', 'src/k3/kurier.js', 'je_pf: 1200, mehr_pf: 200,', 'je_pf: 0, mehr_pf: 0,'],
  ['GL5 Kurier-Lohn aus dem Nichts', 'src/k3/kurier.js', "if (this.g.buche(L.kasse, 'sp:bar', b, 'kurier', { wie: 'nur_sauber' })) g = b;", "if (this.g.schoepfe('sp:bar', b, 's', 'auswaerts')) g = b;"]
];
