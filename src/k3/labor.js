// THE BLOCK – Labor in der eigenen Wohnung (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A6b; Bauzettel docs/plan/bauzettel-ware-ab.md, Abschnitt 7).
// Fassung 1 (Lauf 7, 28.11.2026, Auftrag 2026-11-28-1910-ausbau-a), geschrieben nach der Prüfung test/k3-labor.cjs (Ausgangswert art/karte3/labor-ausgangswert.txt, F73).
// In einer eigenen Wohnung (Immobilien, A5a) der Schicht arm oder einfach ein Labor einrichten (45 000 DM nach auswärts), eine Sorte; es stellt 1 Stück je 2 Spielstunden her, bis 12 auf Lager;
// abholen legt so viel in die Tasche (Ware, A6a), wie hineinpasst. Verkauf der Wohnung: das Labor ist weg. Festnahme: es bleibt. Gerechnet aus der Spieluhr (Zeitsprünge erlaubt, Lehre LA7).
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Kein Zufall. Geld nur über geld.js. Kein Code aus alt/. Läuft in Node und im Browser.
(function (wurzel) {
  'use strict';
  const REGELN = {
    kosten_pf: 4500000,      // 45 000 DM (daten/preise.json immo.labor.kauf)
    lager_max: 12,           // erfahrung-altes-spiel.json IMMO.labor.cap
    max: 1,                  // höchstens ein Labor (IMMO.labor.max)
    takt_s: 7200,            // 1 Stück je 2 Spielstunden (A)
    nah_m: 5,                // an der Haustür (wie immobilien.js nah_m)
    schichten: ['arm', 'einfach'],   // nur in armen und einfachen Vierteln (erfahrungen.md 11)
    gesucht_ab: 1            // ab dieser Fahndungsstufe kein Einrichten (A, wie der Kauf einer Wohnung)
  };

  class Labor {
    // o: immobilien (wohnungen, eigen), ware (sorte, einlege), geld, fahndung () → Stufe, gewahrsam () → ja/nein, unterwegs () → ja/nein, regeln (überschreibt REGELN)
    constructor(o) {
      this.im = o.immobilien; this.wa = o.ware; this.g = o.geld; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false);
      this.labor = null;   // { wohnung, sorte, lager, seit } – seit: Spielzeit, ab der das nächste Stück läuft
      this.welt = null; this.zuletzt = null; this.nr = 0;
      this.z = { eingerichtet: 0, kosten_pf: 0, hergestellt: 0, abgeholt: 0, verloren: 0, abgewiesen: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    _abstand(X) { const p = this.welt && this.welt.spieler; return p ? Math.hypot(X.x - p.x, X.y - p.y) : Infinity; }
    // ist die Wohnung des Labors nicht mehr eigen (verkauft), ist das Labor weg
    _pruefe_besitz() { const L = this.labor; if (L && !this.im.eigen(L.wohnung)) { this.z.verloren++; this.zuletzt = { nr: ++this.nr, verloren: L.wohnung, lager: L.lager, t: this.jetzt() }; this.labor = null; } }
    // Herstellen bis jetzt: je volles Takt-Stück eins, bis das Lager voll ist; ein volles Lager wartet (die Uhr steht auf jetzt)
    _stelle_her() {
      const L = this.labor; if (!L) return; const t = this.jetzt();
      if (L.lager >= this.R.lager_max) { L.seit = t; return; }
      const k = Math.floor((t - L.seit) / this.R.takt_s); if (k <= 0) return;
      const n = Math.min(k, this.R.lager_max - L.lager); L.lager += n; this.z.hergestellt += n;
      L.seit = L.lager >= this.R.lager_max ? t : L.seit + k * this.R.takt_s;
    }
    lager() { this._pruefe_besitz(); this._stelle_her(); return this.labor ? this.labor.lager : 0; }
    // Spielsekunden bis zum nächsten Stück (null: kein Labor oder Lager voll)
    naechstes_s() { this.lager(); const L = this.labor; if (!L || L.lager >= this.R.lager_max) return null; return L.seit + this.R.takt_s - this.jetzt(); }
    einrichte(id, sorte) {
      const X = this.im.wohnungen.get(id); if (!X) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!X.eigen) return this._nein('nicht_deine');
      if (!this.R.schichten.includes(X.s)) return this._nein('schicht');
      this._pruefe_besitz(); if (this.labor) return this._nein('schon_eins');
      if (!this.wa.sorte(sorte)) return this._nein('unbekannt');
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      if (this._abstand(X) > this.R.nah_m) return this._nein('zu_weit');
      if (!this.g.vernichte('sp:bar', this.R.kosten_pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return this._nein('kein_geld');
      this.labor = { wohnung: id, sorte, lager: 0, seit: this.jetzt() }; this.z.eingerichtet++; this.z.kosten_pf += this.R.kosten_pf;
      this.zuletzt = { nr: ++this.nr, eingerichtet: id, sorte, t: this.jetzt() };
      return { ok: true, wohnung: id, sorte, pf: this.R.kosten_pf };
    }
    abhole(id) {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      this._pruefe_besitz(); const L = this.labor; if (!L || L.wohnung !== id) return this._nein('kein_labor');
      const X = this.im.wohnungen.get(id); if (this._abstand(X) > this.R.nah_m) return this._nein('zu_weit');
      this._stelle_her(); if (L.lager <= 0) return this._nein('leer');
      // war das Lager voll, hat _stelle_her die Uhr eben auf jetzt gestellt: das nächste Stück kommt 2 Spielstunden nach dem Abholen
      const n = this.wa.einlege(L.sorte, L.lager); if (n <= 0) return this._nein('tasche_voll');
      L.lager -= n; this.z.abgeholt += n;
      this.zuletzt = { nr: ++this.nr, abgeholt: n, sorte: L.sorte, rest: L.lager, t: this.jetzt() };
      return { ok: true, n, sorte: L.sorte, rest: L.lager };
    }
    schritt(dt, welt) { this.welt = welt; this._pruefe_besitz(); this._stelle_her(); }
    pruefe() { const L = this.labor; return { lager: L && (L.lager < 0 || L.lager > this.R.lager_max || !Number.isInteger(L.lager)) ? 1 : 0, fremd: L && !this.im.eigen(L.wohnung) ? 1 : 0 }; }
    zustand() { const L = this.labor, nr = s => +String(s).replace(/\D/g, '') || 0; const z = Object.values(this.z); z.push(L ? 1 : 0, L ? nr(L.wohnung) : -1, L ? nr(L.sorte) : -1, L ? L.lager : -1, L ? L.seit : -1); return z; }
  }

  const LA = { Labor, REGELN };
  if (typeof module !== 'undefined' && module.exports) module.exports = LA; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Labor3: LA });
})(typeof window !== 'undefined' ? window : globalThis);
