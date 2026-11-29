// THE BLOCK – Gegenproben der Messung Geld-Leiter A12 (F65): verfälschte Kerne, die eine Prüfung rot machen müssen, die beim unveränderten Kern (im selben Modus --kurz) grün ist.
// Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz]. Paket A12 (Ausbau-Lauf 15 der Spur A, 29.11.2026, Auftrag 2026-11-29-1248-ausbau-a).
module.exports = [
  ['GL2 sauberer Lohn ohne Deckel × 200', 'src/k3/arbeit.js', 'const viertel = Math.floor(min / this.R.takt_min) * Math.round(this.R.stunde_pf * this.R.takt_min / 60), soll = Math.min(viertel, Math.max(0, this.R.monat_max_pf - this.monat_pf));',
    'const viertel = Math.floor(min / this.R.takt_min) * Math.round(this.R.stunde_pf * this.R.takt_min / 60), soll = viertel * 200;'],
  ['GL4 Beute × 20', 'src/k3/betriebe.js', 'return Math.min(pf(this.R.beute_max), Math.round(this.tagesumsatz(s) * anteil', 'return Math.min(20 * pf(this.R.beute_max), Math.round(20 * this.tagesumsatz(s) * anteil'],
  ['GL5 Pfand aus dem Nichts', 'src/k3/kleinkram.js', "if (!this.g.buche(L.kasse, 'sp:bar', b, 'pfand', { wie: 'nur_sauber' }))", "if ((this.g.stand('sp:bar').s += b, false))"],
  ['GL1 Telefon zahlt sauber', 'src/k3/telefon.js', "if (this.g.schoepfe('sp:bar', X.lohn_pf, 'w', 'auswaerts')) lohn = X.lohn_pf;", "if (this.g.schoepfe('sp:bar', X.lohn_pf, 's', 'auswaerts')) lohn = X.lohn_pf;"],
  ['GL1 Pfand bringt nichts', 'src/k3/kleinkram.js', 'pfand_pf: 25,', 'pfand_pf: 0,']
];
