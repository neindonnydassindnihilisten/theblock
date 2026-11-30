// THE BLOCK – Gegenproben der Prüfung Mietshaus A5b (F65): echte Fehler im Kern (immobilien.js) und im Haken der Wirtschaft (wirtschaft.js). Jede Zeile: [Name, Datei, Stelle (genau einmal) oder JSON-Liste, Ersatz].
// Paket A5b (Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a; Bauzettel docs/plan/bauzettel-immobilien-ab.md Abschnitt 6).
const K = 'src/k3/immobilien.js', W = 'src/k3/wirtschaft.js';
module.exports = [
  ['M1 Preis 10 Jahresmieten', K, 'haus_jahre: 12', 'haus_jahre: 10'],
  ['M1 Preis ohne Monate', K, 'return m === null ? null : this.R.haus_jahre * 12 * m;', 'return m === null ? null : this.R.haus_jahre * m;'],
  ["M2 Haus als Gesuchter", K, "_kauf(X, P, fach, was) {\n      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');", "_kauf(X, P, fach, was) {"],
  ["M2 Haus ohne Schwarzgeld (A12b)", K, "ausW = this.R.schwarz_kauf ? Math.min(P, B ? B.w : 0) : 0", "ausW = 0"],
  ["M2 Hauspreis verschwindet", K, "if (P - ausW - ausBar > 0 && !this.g.buche('sp:konto', pid, P - ausW - ausBar, 'immobilie', { wie: 'nur_sauber' }))", "if (P - ausW - ausBar > 0 && !this.g.vernichte('sp:konto', P - ausW - ausBar, 'auswaerts', { wie: 'nur_sauber' }))"],
  ['M3 Miete nicht umgeleitet', K, 'this.vermietet.set(X.haus, this.mietfach(id));', ''],
  ['M3 Vermieter gibt immer ein Fach', K, 'vermieter(H) { return this.vermietet.get(H.id) || null; }', "vermieter(H) { return this.vermietet.get(H.id) || 'sp:bar'; }"],
  ['M3 Wirtschaft: Miete doppelt', W, 'if (vm) this._miete_an(H.topf, vm, this.miete_hh(H)); else this._kosten(H.topf, this.miete_hh(H));', 'if (vm) this._miete_an(H.topf, vm, this.miete_hh(H)); this._kosten(H.topf, this.miete_hh(H));'],
  ['M3 Wirtschaft: Haken nicht gefragt', W, '{ const vm = this.vermieter ? this.vermieter(H) : null;', '{ const vm = null;'],
  ['M3 Wirtschaft: Miete aus dem Nichts', W, "if (g > 0 && !this.G.buche(topf, ziel, g, 'miete')) return this._kosten(topf, b);", "if (b > 0 && !this.G.schoepfe(ziel, b, 's', 'auswaerts')) return this._kosten(topf, b);"],
  ['M6 Wirtschaft: volle Miete auch ohne Geld', W, 'const T = this.G.stand(topf), g = Math.min(b, T.s + T.w);', 'const T = this.G.stand(topf), g = b;'],
  ['M6 Wirtschaft: unbezahlt nicht gezählt', W, 'this.z.kosten_unbezahlt_pf += b - g; this.miete_vermieter_pf', 'this.miete_vermieter_pf'],
  ['M4 abholen fremdes Haus', K, "      const X = this._vor(id, true, this.haeuser); if (!X.id) return X;\n      const F = this.g.stand(this.mietfach(id)), b = F ? F.s + F.w : 0;", "      const X = this._vor(id, null, this.haeuser); if (!X.id) return X;\n      const F = this.g.stand(this.mietfach(id)), b = F ? F.s + F.w : 0;"],
  ['M4 abholen wäscht', K, "if (!this.g.buche(this.mietfach(id), 'sp:bar', b, 'miete', { wie: 'schwarz_zuerst' })) return this._nein('leer');", "if (!this.g.buche(this.mietfach(id), 'sp:bar', b, 'miete', { wie: 'schwarz_zuerst' })) return this._nein('leer'); { const B = this.g.stand('sp:bar'); B.s += B.w; B.w = 0; }"],
  // (Lauf 5: „abholen leer ok“ entfernt – ohne Wirkung, geld.js bucht 0 Pf nicht; F72)
  ["M5 Verkauf mit vollem Mietfach", K, "const r = this._verkauf(X, this.mietfach(id), 'haus_verkauft');", "const r = this._verkauf(X, 'sp:nichts', 'haus_verkauft'); this.g.buche(this.mietfach(id), 'sp:bar', 0, 'x');"],
  ["M5 Miete nach dem Verkauf weiter ins Fach", K, "if (r.ok) this.vermietet.delete(X.haus); return r;", "return r;"],
  ["M5 Hausverkauf 100 %", K, "soll = Math.round(X.gezahlt_pf * this.R.verkauf)", "soll = X.gezahlt_pf"],
  ['M1 Häuser ohne Wohnhaus der Wirtschaft', K, 'this.hh = new Map((this.w.haeuser || []).map(H => [H.id, H]));', 'this.hh = new Map();'],
  // ---- Fehlervarianten des zweiten Prüfers (Lauf 5) ----
  ["P K1 Verkauf ohne Nähe, Gewahrsam, Wagen", K, "    verkaufe_haus(id) {\n      const X = this._vor(id, true, this.haeuser); if (!X.id) return X;", "    verkaufe_haus(id) {\n      const X = this.haeuser.get(id); if (!X || !X.eigen) return this._nein(X ? 'nicht_deine' : 'nicht_moeglich');"],
  ["P K2 Hauskauf im Gewahrsam", K, "    kaufe_haus(id) {\n      const X = this._vor(id, false, this.haeuser); if (!X.id) return X;", "    kaufe_haus(id) {\n      const gw0 = this.gewahrsam; this.gewahrsam = () => false; const X = this._vor(id, false, this.haeuser); this.gewahrsam = gw0; if (!X.id) return X;"],
  // Lauf 18: Stellen nach Befund 12 nachgezogen (Verkauf in zwei Buchungen) – dieselben Fehler an der neuen Stelle
  ["P K3 Verkaufserlös aus dem Nichts", K, "if (bs > 0 && !this.g.buche(pid, 'sp:konto', bs, 'immobilie', { wie: 'nur_sauber' })) return", "if (bs > 0 && !this.g.schoepfe('sp:konto', bs, 's', 'start')) return"],
  ["P K4 Verkauf ohne Kürzung", K, "bs = Math.min(soll - soll_w, P2 ? P2.s : 0)", "bs = soll - soll_w"],
  // Prüfer m06 (Haus: soll − bw statt soll − soll_w) gestrichen: seit Fassung 2 gleichwertig – bw < soll_w heißt, der Topf ist leer, dann ist auch bs 0 (wie B12b der Immobilien; gemessen 7 von 7, Lauf 18)
  ["Prüfer m10 pruefe() sieht den Schwarz-Anteil der Häuser nicht", K, "if (X.eigen !== this.vermietet.has(X.haus)) v++; sw(X); }", "if (X.eigen !== this.vermietet.has(X.haus)) v++; }"],
  ["Prüfer m12 Haus: Schwarz-Anteil abgerundet", K, "soll_w = X.gezahlt_pf > 0 ? Math.round(soll * (X.schwarz_pf || 0) / X.gezahlt_pf) : 0", "soll_w = X.gezahlt_pf > 0 ? (fach.startsWith('sp:miete:') ? Math.floor : Math.round)(soll * (X.schwarz_pf || 0) / X.gezahlt_pf) : 0"],
  ["B12 Haus: Schwarz-Anteil nicht gemerkt", K, "X.gezahlt_pf = P; X.schwarz_pf = ausW;", "X.gezahlt_pf = P; X.schwarz_pf = 0;"],
  ["P K5 Hauskauf Konto zuerst", K, "ausBar = Math.min(P - ausW, B ? B.s : 0);", "ausBar = Math.max(0, Math.min(P - ausW, B ? B.s : 0, P - ausW - (K ? K.s : 0)));"],
  ["P K7 Prüfsumme ohne Mietshäuser", K, "      for (const X of this.haeuser.values()) if (X.eigen) { const F = this.g.stand(this.mietfach(X.id)); z.push(1000 + +X.id.replace(/\\D/g, ''), X.gezahlt_pf / 100, F ? F.s / 100 : 0, F ? F.w / 100 : 0, (X.schwarz_pf || 0) / 100); }\n", ""],
  ["P K8 haus_hier sucht Wohnungen", K, "haus_hier() { return this._naechst(this.haeuser); }", "haus_hier() { return this._naechst(this.wohnungen); }"],
  ["P K9 Hauspreis halb aus dem Nichts", K, "if (P - ausW - ausBar > 0 && !this.g.buche('sp:konto', pid, P - ausW - ausBar, 'immobilie', { wie: 'nur_sauber' }))", "if (P - ausW - ausBar > 0 && !(this.g.buche('sp:konto', pid, Math.round((P - ausW - ausBar) / 2), 'immobilie', { wie: 'nur_sauber' }) && this.g.schoepfe(pid, P - ausW - ausBar - Math.round((P - ausW - ausBar) / 2), 's', 'start')))"],
  ["P K10 pruefe blind für Vermietung", K, "if (X.eigen !== this.vermietet.has(X.haus)) v++;", ""],
  ["P K11 Kauf ab Fahndungsstufe 2 erlaubt", K, "if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');\n      // AUSBAU-A (A12b): erst", "if (this.fahndung() === this.R.gesucht_ab) return this._nein('gesucht');\n      // AUSBAU-A (A12b): erst"],
  ["P K12 Verkauf mit Schwarzgeld im Mietfach", K, "const F = this.g.stand(fach); if (F && F.s + F.w > 0) return this._nein('fach_nicht_leer');", "const F = this.g.stand(fach); if (F && F.s > 0) return this._nein('fach_nicht_leer');"],
  ["P W2 beim Vermieter Kosten vor Miete", W, "      { const vm = this.vermieter ? this.vermieter(H) : null; if (vm) this._miete_an(H.topf, vm, this.miete_hh(H)); else this._kosten(H.topf, this.miete_hh(H)); }\n      this._kosten(H.topf, Math.round(e * this.T.auswaerts_anteil[H.s]));", "      { const vm = this.vermieter ? this.vermieter(H) : null; if (vm) { this._kosten(H.topf, Math.round(e * this.T.auswaerts_anteil[H.s])); this._miete_an(H.topf, vm, this.miete_hh(H)); } else { this._kosten(H.topf, this.miete_hh(H)); this._kosten(H.topf, Math.round(e * this.T.auswaerts_anteil[H.s])); } }"],
  ["P W3 Ziel der Miete einmal gemerkt", W, "{ const vm = this.vermieter ? this.vermieter(H) : null;", "{ if (H.vm === undefined) H.vm = this.vermieter ? this.vermieter(H) : null; const vm = H.vm;"],
  ["P W4 Teilmiete nach auswärts statt ins Mietfach", W, "_miete_an(topf, ziel, b) { const T = this.G.stand(topf), g = Math.min(b, T.s + T.w);", "_miete_an(topf, ziel, b) { const T = this.G.stand(topf), g = Math.min(b, T.s + T.w); if (g < b) return this._kosten(topf, b);"],
  ["M7 B Haus ohne Haus der Wirtschaft", K, "if (!(P > 0)) return this._nein('nicht_moeglich');", ""],
];
