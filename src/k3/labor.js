// THE BLOCK – Labor in der eigenen Wohnung (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A6b; Bauzettel docs/plan/bauzettel-ware-ab.md, Abschnitt 7).
// Fassung 2 (Lauf 8, 28.11.2026, Auftrag 2026-11-28-2309-ausbau-a) nach dem zweiten Prüfer: ein Labor je eigener Wohnung (statt höchstens eins – „max 1“ der alten Tabelle ist die höchste Schicht),
// 1 Stück je Spielstunde (wie das alte Spiel), Verkauf wird am Verkaufs-Zähler der Wohnung erkannt (auch Verkauf und Rückkauf ohne Schritt), Abstand und Fahndungsgrenze aus den Immobilien (eine Wahrheit).
// Fassung 1 (Lauf 7) geschrieben nach der Prüfung test/k3-labor.cjs (Ausgangswert art/karte3/labor-ausgangswert.txt, F73).
// In einer eigenen Wohnung (Immobilien, A5a) der Schicht arm oder einfach ein Labor einrichten (45 000 DM nach auswärts), eine Sorte; es stellt 1 Stück je Spielstunde her, bis 12 auf Lager;
// abholen legt so viel in die Tasche (Ware, A6a), wie hineinpasst. Verkauf der Wohnung: das Labor ist weg. Festnahme: es bleibt. Gerechnet aus der Spieluhr (Zeitsprünge erlaubt, Lehre LA7).
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Kein Zufall. Geld nur über geld.js. Kein Code aus alt/. Läuft in Node und im Browser.
(function (wurzel) {
  'use strict';
  const REGELN = {
    kosten_pf: 4500000,      // 45 000 DM (daten/preise.json immo.labor.kauf – dort der Preis des Labor-Hauses; hier umgedeutet auf die Einrichtung, A)
    lager_max: 12,           // erfahrung-altes-spiel.json IMMO.labor.cap
    takt_s: 3600,            // 1 Stück je Spielstunde (altes Spiel: „eine Portion pro Spielstunde“)
    schichten: ['arm', 'einfach']   // IMMO.labor.max 1 = höchste Schicht einfach; erfahrungen.md 11 („nur in armen und einfachen Vierteln“) – hier auf die Schicht der Wohnung umgedeutet (A)
  };

  class Labor {
    // o: immobilien (wohnungen, eigen, R.nah_m, R.gesucht_ab, Wohnung.verkauft_n), ware (sorte, einlege), geld, fahndung () → Stufe, gewahrsam () → ja/nein, unterwegs () → ja/nein, regeln (überschreibt REGELN)
    constructor(o) {
      this.im = o.immobilien; this.wa = o.ware; this.g = o.geld; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false);
      this.labore = new Map();   // Wohnung → { wohnung, sorte, lager, seit, verk } – seit: Spielzeit, ab der das nächste Stück läuft; verk: Verkaufs-Zähler der Wohnung beim Einrichten
      this.welt = null; this.zuletzt = null; this.nr = 0;
      this.z = { eingerichtet: 0, kosten_pf: 0, hergestellt: 0, abgeholt: 0, verloren: 0, abgewiesen: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    nah_m() { return this.im.R.nah_m; }
    _nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    _abstand(X) { const p = this.welt && this.welt.spieler; return p ? Math.hypot(X.x - p.x, X.y - p.y) : Infinity; }
    // verkauft (auch verkauft und gleich zurückgekauft): der Verkaufs-Zähler der Wohnung ist ein anderer als beim Einrichten – das Labor ist weg
    _weg(L) { const X = this.im.wohnungen.get(L.wohnung); return !X || !X.eigen || (X.verkauft_n || 0) !== L.verk; }
    _pruefe_besitz() { for (const L of [...this.labore.values()]) if (this._weg(L)) { this.z.verloren++; this.zuletzt = { nr: ++this.nr, verloren: L.wohnung, lager: L.lager, t: this.jetzt() }; this.labore.delete(L.wohnung); } }
    // Herstellen bis jetzt: je volles Takt-Stück eins, bis das Lager voll ist; ein volles Lager wartet (die Uhr steht auf jetzt)
    _stelle_her(L) {
      const t = this.jetzt();
      if (L.lager >= this.R.lager_max) { L.seit = t; return; }
      const k = Math.floor((t - L.seit) / this.R.takt_s); if (k <= 0) return;
      const n = Math.min(k, this.R.lager_max - L.lager); L.lager += n; this.z.hergestellt += n;
      L.seit = L.lager >= this.R.lager_max ? t : L.seit + k * this.R.takt_s;
    }
    _alle() { this._pruefe_besitz(); for (const L of this.labore.values()) this._stelle_her(L); }
    labor(id) { this._alle(); return this.labore.get(id) || null; }
    lager(id) { const L = this.labor(id); return L ? L.lager : 0; }
    // Spielsekunden bis zum nächsten Stück (null: kein Labor oder Lager voll)
    naechstes_s(id) { const L = this.labor(id); if (!L || L.lager >= this.R.lager_max) return null; return L.seit + this.R.takt_s - this.jetzt(); }
    einrichte(id, sorte) {
      const X = this.im.wohnungen.get(id); if (!X) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!X.eigen) return this._nein('nicht_deine');
      if (!this.R.schichten.includes(X.s)) return this._nein('schicht');
      this._pruefe_besitz(); if (this.labore.has(id)) return this._nein('schon_eins');
      if (!this.wa.sorte(sorte)) return this._nein('unbekannt');
      if (this.fahndung() >= this.im.R.gesucht_ab) return this._nein('gesucht');
      if (this._abstand(X) > this.nah_m()) return this._nein('zu_weit');
      if (!this.g.vernichte('sp:bar', this.R.kosten_pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return this._nein('kein_geld');
      this.labore.set(id, { wohnung: id, sorte, lager: 0, seit: this.jetzt(), verk: X.verkauft_n || 0 }); this.z.eingerichtet++; this.z.kosten_pf += this.R.kosten_pf;
      this.zuletzt = { nr: ++this.nr, eingerichtet: id, sorte, t: this.jetzt() };
      return { ok: true, wohnung: id, sorte, pf: this.R.kosten_pf };
    }
    abhole(id) {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      this._pruefe_besitz(); const L = this.labore.get(id); if (!L) return this._nein('kein_labor');
      const X = this.im.wohnungen.get(id); if (this._abstand(X) > this.nah_m()) return this._nein('zu_weit');
      this._stelle_her(L); if (L.lager <= 0) return this._nein('leer');
      // war das Lager voll, hat _stelle_her die Uhr eben auf jetzt gestellt: das nächste Stück kommt eine Spielstunde nach dem Abholen
      const n = this.wa.einlege(L.sorte, L.lager); if (n <= 0) return this._nein('tasche_voll');
      L.lager -= n; this.z.abgeholt += n;
      this.zuletzt = { nr: ++this.nr, abgeholt: n, sorte: L.sorte, rest: L.lager, t: this.jetzt() };
      return { ok: true, n, sorte: L.sorte, rest: L.lager };
    }
    schritt(dt, welt) { this.welt = welt; this._alle(); }
    // Selbstprüfung ohne Aufräumen (sieht ein verkauftes Labor, das noch nicht weggeräumt ist)
    pruefe() { let lager = 0, fremd = 0; for (const L of this.labore.values()) { if (L.lager < 0 || L.lager > this.R.lager_max || !Number.isInteger(L.lager)) lager++; if (this._weg(L)) fremd++; } return { lager, fremd }; }
    zustand() {
      const nr = s => +String(s).replace(/\D/g, '') || 0, z = Object.values(this.z); z.push(this.labore.size);
      for (const L of [...this.labore.values()].sort((a, b) => nr(a.wohnung) - nr(b.wohnung))) z.push(nr(L.wohnung), nr(L.sorte), L.lager, L.seit, L.verk);
      return z;
    }
  }

  const LA = { Labor, REGELN };
  if (typeof module !== 'undefined' && module.exports) module.exports = LA; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Labor3: LA });
})(typeof window !== 'undefined' ? window : globalThis);
