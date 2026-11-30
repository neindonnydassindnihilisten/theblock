// THE BLOCK – Immobilien (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A5; Bauzettel docs/plan/bauzettel-immobilien-ab.md).
// Fassung 3 (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a): Kaufen, Verkaufen, nächstes Objekt einmal für Wohnung und Mietshaus. Teil A5a: Wohnung kaufen (nur sauberes Geld, Bargeld zuerst, dann Konto, an den Topf der Bewohner), Unterschlupf für
// Polizei II (Haken unterschlupfe()), Fach für Geld in der Wohnung, verkaufen (60 %, aufs Konto). Geschrieben nach der Prüfung test/k3-immobilien.cjs (Ausgangswert art/karte3/immobilien-ausgangswert.txt, F73).
// Teil A5b (Lauf 5, 28.11.2026): Mietshaus kaufen (Preis 12 Jahresmieten aus der Wirtschaft), die Miete der Haushalte geht über den Haken vermieter(H) in wirtschaft.js ins Mietfach, abholen, verkaufen.
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Alles Sichtbare ist Platzhalter. Kein Code aus alt/. Geld nur über geld.js, kein Zufall.
(function (wurzel) {
  'use strict';
  const pf = dm => Math.round(dm * 100);
  const REGELN = {
    nah_m: 5,                // an der Haustür (wie polizei2.js unterschlupf_m)
    verkauf: 0.60,           // Wiederverkauf (erfahrungen.md 11)
    gesucht_ab: 1,           // ab dieser Fahndungsstufe kein Kauf (A, wie Arbeit)
    haus_jahre: 12,          // Preis eines Mietshauses: so viele Jahresmieten der Bewohner (A)
    // AUSBAU-A (Paket A12b, Lauf 15): Kauf auch mit Schwarzgeld – vom Projektinhaber entschieden, 29.11. („Kauf auch mit Schwarzgeld“); Reihenfolge nach Vorschlag (kippbar)
    schwarz_kauf: true
  };

  class Immobilien {
    // o: wirtschaft (Topf der Bewohner), geld, daten (art/karte3/immobilien-daten.json), fahndung () → Stufe, gewahrsam () → ja/nein, unterwegs () → ja/nein,
    //    drin () → Kennung des Unterschlupfs, in dem der Spieler gerade ist (Polizei II), sonst null; regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.drin = o.drin || (() => null);
      this.wohnungen = new Map(((o.daten && o.daten.wohnungen) || []).map(x => [x.id, { id: x.id, haus: x.haus, viertel: x.viertel, s: x.s, x: x.x, y: x.y, preis_pf: pf(x.preis_dm), eigen: false, gezahlt_pf: 0 }]));
      // A5b: Mietshäuser – je Haus die Kennung des Hauses in der Wirtschaft; Preis aus der Miete der Wirtschaft (eine Wahrheit)
      this.hh = new Map((this.w.haeuser || []).map(H => [H.id, H]));
      this.haeuser = new Map(((o.daten && o.daten.haeuser) || []).map(x => [x.id, { id: x.id, haus: x.haus, viertel: x.viertel, s: x.s, x: x.x, y: x.y, eigen: false, gezahlt_pf: 0 }]));
      this.vermietet = new Map();   // Kennung des Hauses in der Wirtschaft → Mietfach
      this.welt = null; this.zuletzt = null; this.nr = 0;
      this.z = { gekauft: 0, verkauft: 0, kauf_pf: 0, verkauf_pf: 0, gekuerzt_pf: 0, abgewiesen: 0, abgeholt_pf: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    _nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    _hat(id) { return this.wohnungen.has(id); }
    _abstand(X) { const p = this.welt && this.welt.spieler; return p ? Math.hypot(X.x - p.x, X.y - p.y) : Infinity; }
    // gemeinsame Bedingungen jeder Handlung an einer Wohnung
    _vor(id, eigen, liste = this.wohnungen) {
      if (!liste.has(id)) return this._nein('nicht_moeglich');
      const X = liste.get(id);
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
    _naechst(liste) { let b = null, bd = Infinity; for (const X of liste.values()) { const d = this._abstand(X); if (d <= this.R.nah_m && d < bd) { bd = d; b = X; } } return b; }
    hier() { return this._naechst(this.wohnungen); }
    // ---------- kaufen und verkaufen (gemeinsam für Wohnung und Mietshaus; Fassung 3: ein Weg statt zwei gleicher) ----------
    // bezahlt P nur mit sauberem Geld, erst Bargeld, dann Konto, an den Topf der Bewohner; legt das Fach an; gibt das Ergebnis oder eine Ablehnung (dann ist nichts gebucht)
    _kauf(X, P, fach, was) {
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      // AUSBAU-A (A12b): erst Schwarzgeld aus dem Bargeld (wenn erlaubt), dann sauberes Bargeld, dann das Konto; alles oder nichts
      const B = this.g.stand('sp:bar'), K = this.g.stand('sp:konto'), ausW = this.R.schwarz_kauf ? Math.min(P, B ? B.w : 0) : 0, ausBar = Math.min(P - ausW, B ? B.s : 0);
      if (ausW + ausBar + (K ? K.s : 0) < P) return this._nein(this.R.schwarz_kauf ? 'kein_geld' : 'kein_sauberes');
      const pid = this.w.pool.id;
      if (ausW > 0 && !this.g.buche('sp:bar', pid, ausW, 'immobilie', { wie: 'nur_schwarz' })) return this._nein('kein_geld');
      if (ausBar > 0 && !this.g.buche('sp:bar', pid, ausBar, 'immobilie', { wie: 'nur_sauber' })) { if (ausW) this.g.buche(pid, 'sp:bar', ausW, 'immobilie', { wie: 'nur_schwarz' }); return this._nein(this.R.schwarz_kauf ? 'kein_geld' : 'kein_sauberes'); }
      if (P - ausW - ausBar > 0 && !this.g.buche('sp:konto', pid, P - ausW - ausBar, 'immobilie', { wie: 'nur_sauber' })) { this.g.buche(pid, 'sp:bar', ausBar, 'immobilie', { wie: 'nur_sauber' }); if (ausW) this.g.buche(pid, 'sp:bar', ausW, 'immobilie', { wie: 'nur_schwarz' }); return this._nein(this.R.schwarz_kauf ? 'kein_geld' : 'kein_sauberes'); }
      // AUSBAU-A (Lauf 18, Befund 12 A12b, nach Vorschlag 30.11., kippbar): der Schwarz-Anteil des Kaufs bleibt am Besitz – der Verkauf zahlt ihn schwarz zurück
      X.eigen = true; X.gezahlt_pf = P; X.schwarz_pf = ausW; this.g.topf(fach, 'versteck', 'spieler'); this.z.gekauft++; this.z.kauf_pf += P;
      this.zuletzt = { nr: ++this.nr, was, id: X.id, pf: P };
      return { ok: true, id: X.id, preis_pf: P, aus_bar_pf: ausBar, aus_schwarz_pf: ausW };
    }
    // 60 % des bezahlten Preises zurück, aus dem Topf der Bewohner; nur mit leerem Fach
    // AUSBAU-A (Lauf 18, Befund 12 A12b, nach Vorschlag 30.11., kippbar; Fassung 2 nach dem zweiten Prüfer): der Anteil, der beim Kauf schwarz bezahlt wurde, kommt schwarz ins Bargeld –
    // aus jedem Geld des Topfs (buche_schwarz: Schwarzgeld zuerst, sonst sauberes, das schwarz ankommt; der Topf zahlt sein Schwarzgeld jeden Monat an die Haushalte aus, Befund 1),
    // der Rest sauber aufs Konto (nur sauberes Geld des Topfs). Was fehlt, wird gekürzt; der saubere Teil wird nie mit Schwarzgeld aufgefüllt (sonst wüsche Kaufen und Verkaufen ohne Grenze)
    _verkauf(X, fach, was) {
      const F = this.g.stand(fach); if (F && F.s + F.w > 0) return this._nein('fach_nicht_leer');
      const pid = this.w.pool.id, soll = Math.round(X.gezahlt_pf * this.R.verkauf), soll_w = X.gezahlt_pf > 0 ? Math.round(soll * (X.schwarz_pf || 0) / X.gezahlt_pf) : 0, P = this.g.stand(pid);
      const bw = Math.min(soll_w, P ? P.s + P.w : 0);
      if (bw > 0 && !this.g.buche_schwarz(pid, 'sp:bar', bw, 'immobilie')) return this._nein('kein_geld');
      const P2 = this.g.stand(pid), bs = Math.min(soll - soll_w, P2 ? P2.s : 0), b = bw + bs;
      if (bs > 0 && !this.g.buche(pid, 'sp:konto', bs, 'immobilie', { wie: 'nur_sauber' })) return this._nein('kein_geld');
      X.eigen = false; X.gezahlt_pf = 0; X.schwarz_pf = 0; this.z.verkauft++; this.z.verkauf_pf += b; this.z.gekuerzt_pf += soll - b;
      // AUSBAU-A (Paket A6b, Lauf 8): Verkaufs-Zähler je Wohnung – das Labor (labor.js) erkennt daran auch Verkauf und Rückkauf ohne Schritt dazwischen
      X.verkauft_n = (X.verkauft_n || 0) + 1;
      this.zuletzt = { nr: ++this.nr, was, id: X.id, pf: b };
      return { ok: true, id: X.id, erloes_pf: b, gekuerzt_pf: soll - b, schwarz_pf: bw };
    }
    kaufen(id) { const X = this._vor(id, false); if (!X.id) return X; return this._kauf(X, X.preis_pf, this.fach(id), 'gekauft'); }
    verkaufen(id) {
      const X = this._vor(id, true); if (!X.id) return X;
      if (this.drin() === id) return this._nein('drinnen');
      return this._verkauf(X, this.fach(id), 'verkauft');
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
    // ---------- A5b: Mietshaus ----------
    miete(id) { const X = this.haeuser.get(id), H = X && this.hh.get(X.haus); return H ? this.w.miete_hh(H) : null; }
    preis_haus(id) { const m = this.miete(id); return m === null ? null : this.R.haus_jahre * 12 * m; }
    haus_eigen(id) { const X = this.haeuser.get(id); return !!(X && X.eigen); }
    mietfach(id) { return 'sp:miete:' + id; }
    haus_hier() { return this._naechst(this.haeuser); }
    kaufe_haus(id) {
      const X = this._vor(id, false, this.haeuser); if (!X.id) return X;
      const P = this.preis_haus(id); if (!(P > 0)) return this._nein('nicht_moeglich');   // ein Haus, das die Wirtschaft nicht kennt (zweiter Prüfer A5b)
      const r = this._kauf(X, P, this.mietfach(id), 'haus_gekauft'); if (r.ok) this.vermietet.set(X.haus, this.mietfach(id)); return r;
    }
    verkaufe_haus(id) {
      const X = this._vor(id, true, this.haeuser); if (!X.id) return X;
      const r = this._verkauf(X, this.mietfach(id), 'haus_verkauft'); if (r.ok) this.vermietet.delete(X.haus); return r;
    }
    // das ganze Mietfach in die Tasche, wie es liegt (Geld ist ein Gang)
    miete_abholen(id) {
      const X = this._vor(id, true, this.haeuser); if (!X.id) return X;
      const F = this.g.stand(this.mietfach(id)), b = F ? F.s + F.w : 0; if (!(b > 0)) return this._nein('leer');
      if (!this.g.buche(this.mietfach(id), 'sp:bar', b, 'miete', { wie: 'schwarz_zuerst' })) return this._nein('leer');
      this.z.abgeholt_pf += b; this.zuletzt = { nr: ++this.nr, was: 'miete', id, pf: b };
      return { ok: true, id, pf: b };
    }
    // für die Wirtschaft (Haken vermieter): wohin die Miete eines Hauses geht – das Mietfach, wenn es dem Spieler gehört, sonst null (nach auswärts)
    vermieter(H) { return this.vermietet.get(H.id) || null; }
    // ---------- für Polizei II: die eigenen Wohnungen als Unterschlüpfe ----------
    unterschlupfe() { const r = []; for (const X of this.wohnungen.values()) if (X.eigen) r.push({ id: X.id, name: '[Wohnung ' + X.id + ']', haus: X.haus, x: X.x, y: X.y }); return r; }
    schritt(dt, welt) { this.welt = welt; }
    // AUSBAU-A (Lauf 18, Befund 12): Schwarz-Anteil nie über dem Preis und nur am Besitz
    pruefe() { let f = 0, v = 0, w = 0; const sw = X => { const q = X.schwarz_pf || 0; if (q < 0 || q > (X.gezahlt_pf || 0) || (!X.eigen && q)) w++; };
      for (const X of this.wohnungen.values()) { if (X.eigen !== (X.gezahlt_pf > 0)) f++; sw(X); } for (const X of this.haeuser.values()) { if (X.eigen !== (X.gezahlt_pf > 0)) f++; if (X.eigen !== this.vermietet.has(X.haus)) v++; sw(X); }
      return { besitz_ohne_preis: f, vermietet_ohne_besitz: v, schwarz_anteil_falsch: w }; }
    zustand() {
      const z = Object.values(this.z);
      for (const X of this.wohnungen.values()) if (X.eigen) { const F = this.g.stand(this.fach(X.id)); z.push(+X.id.replace(/\D/g, ''), X.gezahlt_pf / 100, F ? F.s / 100 : 0, F ? F.w / 100 : 0, (X.schwarz_pf || 0) / 100); }
      for (const X of this.haeuser.values()) if (X.eigen) { const F = this.g.stand(this.mietfach(X.id)); z.push(1000 + +X.id.replace(/\D/g, ''), X.gezahlt_pf / 100, F ? F.s / 100 : 0, F ? F.w / 100 : 0, (X.schwarz_pf || 0) / 100); }
      return z;
    }
  }

  const IM = { Immobilien, REGELN };
  if (typeof module !== 'undefined' && module.exports) module.exports = IM; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Immobilien3: IM });
})(typeof window !== 'undefined' ? window : globalThis);
