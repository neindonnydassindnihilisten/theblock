// THE BLOCK – Immobilien (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A5; Bauzettel docs/plan/bauzettel-immobilien-ab.md).
// Fassung 1 (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a), Teil A5a: Wohnung kaufen (nur sauberes Geld, Bargeld zuerst, dann Konto, an den Topf der Bewohner), Unterschlupf für
// Polizei II (Haken unterschlupfe()), Fach für Geld in der Wohnung, verkaufen (60 %, aufs Konto). Geschrieben nach der Prüfung test/k3-immobilien.cjs (Ausgangswert art/karte3/immobilien-ausgangswert.txt, F73).
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Alles Sichtbare ist Platzhalter. Kein Code aus alt/. Geld nur über geld.js, kein Zufall.
(function (wurzel) {
  'use strict';
  const pf = dm => Math.round(dm * 100);
  const REGELN = {
    nah_m: 5,                // an der Haustür (wie polizei2.js unterschlupf_m)
    verkauf: 0.60,           // Wiederverkauf (erfahrungen.md 11)
    gesucht_ab: 1            // ab dieser Fahndungsstufe kein Kauf (A, wie Arbeit)
  };

  class Immobilien {
    // o: wirtschaft (Topf der Bewohner), geld, daten (art/karte3/immobilien-daten.json), fahndung () → Stufe, gewahrsam () → ja/nein, unterwegs () → ja/nein,
    //    drin () → Kennung des Unterschlupfs, in dem der Spieler gerade ist (Polizei II), sonst null; regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.drin = o.drin || (() => null);
      this.wohnungen = new Map(((o.daten && o.daten.wohnungen) || []).map(x => [x.id, { id: x.id, haus: x.haus, viertel: x.viertel, s: x.s, x: x.x, y: x.y, preis_pf: pf(x.preis_dm), eigen: false, gezahlt_pf: 0 }]));
      this.welt = null; this.zuletzt = null; this.nr = 0;
      this.z = { gekauft: 0, verkauft: 0, kauf_pf: 0, verkauf_pf: 0, gekuerzt_pf: 0, abgewiesen: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    _nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    _hat(id) { return this.wohnungen.has(id); }
    _abstand(X) { const p = this.welt && this.welt.spieler; return p ? Math.hypot(X.x - p.x, X.y - p.y) : Infinity; }
    // gemeinsame Bedingungen jeder Handlung an einer Wohnung
    _vor(id, eigen) {
      if (!this._hat(id)) return this._nein('nicht_moeglich');
      const X = this.wohnungen.get(id);
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (eigen === true && !X.eigen) return this._nein('nicht_deine');
      if (eigen === false && X.eigen) return this._nein('gehoert_dir');
      if (this._abstand(X) > this.R.nah_m) return this._nein('zu_weit');
      return X;
    }
    preis(id) { const X = this.wohnungen.get(id); return X ? X.preis_pf : null; }
    eigen(id) { const X = this.wohnungen.get(id); return !!(X && X.eigen); }
    fach(id) { return 'sp:wohnung:' + id; }
    // die nächste Wohnung bis nah_m (für die Anzeige)
    hier() { let b = null, bd = Infinity; for (const X of this.wohnungen.values()) { const d = this._abstand(X); if (d <= this.R.nah_m && d < bd) { bd = d; b = X; } } return b; }
    // ---------- kaufen und verkaufen ----------
    kaufen(id) {
      const X = this._vor(id, false); if (!X.id) return X;
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      const B = this.g.stand('sp:bar'), K = this.g.stand('sp:konto'), P = X.preis_pf, ausBar = Math.min(P, B ? B.s : 0);
      if (ausBar + (K ? K.s : 0) < P) return this._nein('kein_sauberes');
      const pid = this.w.pool.id;
      if (ausBar > 0 && !this.g.buche('sp:bar', pid, ausBar, 'immobilie', { wie: 'nur_sauber' })) return this._nein('kein_sauberes');
      if (P - ausBar > 0 && !this.g.buche('sp:konto', pid, P - ausBar, 'immobilie', { wie: 'nur_sauber' })) { this.g.buche(pid, 'sp:bar', ausBar, 'immobilie', { wie: 'nur_sauber' }); return this._nein('kein_sauberes'); }
      X.eigen = true; X.gezahlt_pf = P; this.g.topf(this.fach(id), 'versteck', 'spieler'); this.z.gekauft++; this.z.kauf_pf += P;
      this.zuletzt = { nr: ++this.nr, was: 'gekauft', id, pf: P };
      return { ok: true, id, preis_pf: P, aus_bar_pf: ausBar };
    }
    verkaufen(id) {
      const X = this._vor(id, true); if (!X.id) return X;
      if (this.drin() === id) return this._nein('drinnen');
      const F = this.g.stand(this.fach(id)); if (F && F.s + F.w > 0) return this._nein('fach_nicht_leer');
      const pid = this.w.pool.id, soll = Math.round(X.gezahlt_pf * this.R.verkauf), P = this.g.stand(pid), b = Math.min(soll, P ? P.s : 0);
      if (b > 0 && !this.g.buche(pid, 'sp:konto', b, 'immobilie', { wie: 'nur_sauber' })) return this._nein('kein_geld');
      X.eigen = false; X.gezahlt_pf = 0; this.z.verkauft++; this.z.verkauf_pf += b; this.z.gekuerzt_pf += soll - b;
      this.zuletzt = { nr: ++this.nr, was: 'verkauft', id, pf: b };
      return { ok: true, id, erloes_pf: b, gekuerzt_pf: soll - b };
    }
    // ---------- Fach in der Wohnung (wie ein Versteck: sauber und schwarz bleiben, wie sie sind) ----------
    einlegen(id, b, wie = 'schwarz_zuerst') {
      const X = this._vor(id, true); if (!X.id) return X;
      const B = this.g.stand('sp:bar'); if (!(b > 0) || !B || B.s + B.w < b) return this._nein('zu_wenig');
      if (!this.g.buche('sp:bar', this.fach(id), b, 'versteck', { wie })) return this._nein('zu_wenig');
      return { ok: true, id, pf: b };
    }
    herausnehmen(id, b, wie = 'schwarz_zuerst') {
      const X = this._vor(id, true); if (!X.id) return X;
      const F = this.g.stand(this.fach(id)); if (!(b > 0) || !F || F.s + F.w < b) return this._nein('zu_wenig');
      if (!this.g.buche(this.fach(id), 'sp:bar', b, 'versteck', { wie })) return this._nein('zu_wenig');
      return { ok: true, id, pf: b };
    }
    // ---------- für Polizei II: die eigenen Wohnungen als Unterschlüpfe ----------
    unterschlupfe() { const r = []; for (const X of this.wohnungen.values()) if (X.eigen) r.push({ id: X.id, name: '[Wohnung ' + X.id + ']', haus: X.haus, x: X.x, y: X.y }); return r; }
    schritt(dt, welt) { this.welt = welt; }
    pruefe() { let f = 0; for (const X of this.wohnungen.values()) if (X.eigen !== (X.gezahlt_pf > 0)) f++; return { besitz_ohne_preis: f }; }
    zustand() {
      const z = Object.values(this.z);
      for (const X of this.wohnungen.values()) if (X.eigen) { const F = this.g.stand(this.fach(X.id)); z.push(+X.id.replace(/\D/g, ''), X.gezahlt_pf / 100, F ? F.s / 100 : 0, F ? F.w / 100 : 0); }
      return z;
    }
  }

  const IM = { Immobilien, REGELN };
  if (typeof module !== 'undefined' && module.exports) module.exports = IM; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Immobilien3: IM });
})(typeof window !== 'undefined' ? window : globalThis);
