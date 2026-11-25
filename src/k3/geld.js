// THE BLOCK – Geld für Karte 3 (Gamedesign-Lauf 25.11.2026, Auftrag 2026-11-25-1135-gamedesign; Bauzettel docs/plan/bauzettel-geld-gd.md).
// Entscheidungen des Projektinhabers (gamedesign-1125.md, Abschnitt 3 „Geld“): Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke;
// Schwarzgeld und sauberes Geld getrennt, mit Waschen über eigene Betriebe; Konto, Wohnung, Auto vom Händler brauchen sauberes Geld; Tod/Überfall: Bargeld weg,
// Konto und Verstecke bleiben; Anzeige: Betrag blendet kurz ein, wenn er sich ändert, sonst nur im Portemonnaie. Alles Übrige: entschieden nach Vorschlag, kippbar.
// Grundsätze (verbindungen.md 2): eine Wahrheit (jeder Pfennig liegt in genau einem Topf), fester Takt (Monatstakt über die Spieluhr), feste Reihenfolge (Stufe 'folgen').
// Beträge immer in Pfennig als ganze Zahl. Kein Zeichnen hier; die Probe-Spieldatei liest meldungen, stand() und die Orte. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  // Geld entsteht nur hier (Quellen) und vergeht nur hier (Senken). Kein Geld für Töten, Stunts, Drifts, Sprünge, Serien (erfahrungen.md 8, [W]).
  const QUELLEN = ['start', 'entwickler', 'auswaerts'];        // auswaerts: Geld von außerhalb der Stadt (Rente, Amt, Pendlerlohn) – füllt Paket 2
  const SENKEN = ['tod', 'entwickler', 'auswaerts'];          // tod: Bargeld beim Tod verloren; auswaerts: Geld verlässt die Stadt (Großhandel, Steuern) – Paket 2
  const WIE = ['schwarz_zuerst', 'sauber_zuerst', 'nur_sauber', 'nur_schwarz'];
  const REGELN = {                                             // in DM bzw. Stunden; Herkunft je Zahl im Bauzettel, Abschnitt 4
    start: 50,              // daten/preise.json → start
    tag_grenze: 1000,       // Annahme ohne Quelle (Tagesgrenze ec-Karte 1996)
    stueckelung: 10,        // Automat gibt 10-DM-Schritte (Annahme)
    gebuehr_fremd: 4,       // Höchstentgelt 1993: „bis zu 400 DM ein Entgelt von maximal 4 DM“ (Immenga/Körber 1999); dass der Kunde es zahlt: Annahme
    gebuehr_satz: 0.01,     // darüber höchstens 1 % (dieselbe Stelle, im Abruf als „1610“ verstümmelt gelesen – Lesart 1 %: Annahme)
    gebuehr_ab: 400,
    kontofuehrung: 6,       // je Spielmonat, Annahme ohne Quelle
    monat_tage: 30,         // 1 Spielmonat = 30 Spieltage ≈ 24 h echt (gamedesign-1125.md, Nachtrag 11:21)
    ausweis_ab: 20000,      // Geldwäschegesetz seit 29.11.1993: 20 000 Mark (taz 15.11.1994); „oder mehr“, Stückelung zählt zusammen (Wortlaut der Entwürfe, BT-Drs. 12/4795)
    schalter_von: 8.5, schalter_bis: 16, schalter_do_bis: 18,   // Schalterzeiten Mo–Fr, Do länger (Annahme)
    mittag_von: 12.5, mittag_bis: 14,                          // Mittagspause am Schalter (Annahme; zweiter Prüfer 25.11.: „durchgehend eher unwahrscheinlich“)
    nah: 3,                 // so nah muss der Spieler an Automat, Schalter, Versteck stehen (m)
    meldung_s: 3,           // so lange blendet der Betrag ein (echte Sekunden; die Anzeige liest es)
  };
  const pf = dm => Math.round(dm * 100);
  function dm(p) {                                             // 123456 → „1.234,56 DM“ (fest, ohne Locale – gleich in Node und Browser)
    const neg = p < 0, a = Math.abs(p), e = Math.floor(a / 100), c = a % 100;
    return (neg ? '−' : '') + String(e).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + String(c).padStart(2, '0') + ' DM';
  }

  class Geld {
    constructor(o = {}) {
      this.R = Object.assign({}, REGELN, o.regeln || {});
      this.t = new Map(); this.welt = null; this.monat = null; this.rueck = new Map(); this.betriebe = new Set();
      this.bilanz = { gs: 0, gw: 0, vs: 0, vw: 0, gewaschen: 0, verschmutzt: 0 };
      this.z = { abgewiesen: 0, unbekannt: 0, buchungen: 0, kontofuehrung: 0, gewaschen: 0, meldungen: 0 };
      this.ev = { geld_verloren: 0, geld_ueberfall_spieler: 0, geld_einzahlung_ausweis: 0 };    // je Art: so oft gemeldet (Test vergleicht mit den Ereignissen der Welt)
      this.meldungen = []; this._vg = null; this.abgehoben = { tag: -1, pf: 0 }; this.eingezahlt = new Map();   // eingezahlt: Bank → {tag, pf} (Stückelung, GwG)
      const O = o.orte || { automaten: [], verstecke: [] }; this.eigene_bank = O.eigene_bank || 'Schweinspart';
      this.automaten = new Map((O.automaten || []).map(a => [a.id, a])); this.verstecke = new Map((O.verstecke || []).map(v => [v.id, v]));
      this.topf('sp:bar', 'bar', 'spieler'); this.topf('sp:konto', 'konto', 'spieler', { bank: this.eigene_bank });
      for (const v of this.verstecke.values()) this.topf('sp:versteck:' + v.id, 'versteck', 'spieler');
      for (const b of new Set([this.eigene_bank, ...[...this.automaten.values()].map(a => a.bank)])) this.topf('bank:' + b, 'bank', b);
      this.schoepfe('sp:bar', pf(this.R.start), 's', 'start');
      this.meldungen.length = 0; this.z.meldungen = 0;                       // Startgeld blendet nicht ein
    }
    // ---------- Töpfe ----------
    topf(id, art, besitzer, extra = {}) { if (!this.t.has(id)) this.t.set(id, Object.assign({ id, art, besitzer, s: 0, w: 0 }, extra)); return this.t.get(id); }
    stand(id) { return this.t.get(id); }
    toepfe() { return this.t.values(); }
    rueckstand(id) { return this.rueck.get(id) || 0; }
    betrieb_an(id) { this.betriebe.add(id); return this.topf('kasse:' + id, 'kasse', id); }   // Paket 3: eigene Betriebe melden sich an; gewaschen wird nur in ihrer Kasse
    // ---------- Kern: nur diese Stellen ändern Töpfe ----------
    _nein(z = 'abgewiesen') { this.z[z]++; if (z !== 'abgewiesen') this.z.abgewiesen++; return false; }
    _betrag(b) { return Number.isInteger(b) && b > 0; }
    _teile(T, b, wie) {                                                       // [sauber, schwarz] oder null, wenn nicht gedeckt
      if (wie === 'nur_sauber') return T.s >= b ? [b, 0] : null;
      if (wie === 'nur_schwarz') return T.w >= b ? [0, b] : null;
      if (T.s + T.w < b) return null;
      if (wie === 'schwarz_zuerst') { const w = Math.min(T.w, b); return [b - w, w]; }
      const s = Math.min(T.s, b); return [s, b - s];                          // sauber_zuerst
    }
    // Vorgang: eine Handlung = eine Meldung je Topf (Netto); am Ende tilgt jede Gutschrift aufs Konto zuerst den Rückstand (wie eine Bank: Gebühr gegen Gutschrift)
    _vorgang(fn) {
      const eigen = !this._vg; if (eigen) { this._vg = new Map(); this._gut = new Set(); }
      try { return fn(); } finally {
        if (eigen) {
          for (const id of this._gut) this._tilge(this.t.get(id));
          const vg = this._vg; this._vg = null; this._gut = null; for (const [id, d] of vg) if (d) this._melde(id, d);
        }
      }
    }
    _tilge(K) { const r = this.rueckstand(K.id), z = Math.min(r, K.s); if (z > 0) { this._bewege(K, this.topf('bank:' + K.bank, 'bank', K.bank), z, 0); this.rueck.set(K.id, r - z); } }
    _merke(T, d) {
      if (T.art === 'konto' && d > 0 && this._gut) this._gut.add(T.id);
      if (!(T.besitzer === 'spieler' && (T.art === 'bar' || T.art === 'konto'))) return;
      if (!this._vg) { this._melde(T.id, d); return; }
      this._vg.set(T.id, (this._vg.get(T.id) || 0) + d);
    }
    _melde(id, d) {
      const T = this.t.get(id); this.z.meldungen++;
      this.meldungen.push({ nr: this.z.meldungen, t: this.welt ? this.welt.uhr.t : 0, runde: this.welt ? this.welt.runde : 0, topf: id, delta: d, s: T.s, w: T.w });
      if (this.meldungen.length > 200) this.meldungen.shift();
    }
    _bewege(V, N, s, w) { V.s -= s; V.w -= w; N.s += s; N.w += w; this.z.buchungen++; this._merke(V, -(s + w)); this._merke(N, s + w); }
    schoepfe(nach, b, sorte, quelle) {
      if (!QUELLEN.includes(quelle)) return this._nein('unbekannt');
      const N = this.t.get(nach); if (!N || !this._betrag(b) || (sorte !== 's' && sorte !== 'w')) return this._nein();
      if (N.art === 'konto' && sorte === 'w') return this._nein();                       // aufs Konto nie Schwarzgeld
      return this._vorgang(() => { N[sorte] += b; if (sorte === 's') this.bilanz.gs += b; else this.bilanz.gw += b; this._merke(N, b); return true; });
    }
    vernichte(von, b, senke, o = {}) {
      if (!SENKEN.includes(senke)) return this._nein('unbekannt');
      const V = this.t.get(von), wie = o.wie || 'schwarz_zuerst'; if (!V || !this._betrag(b) || !WIE.includes(wie)) return this._nein();
      const teil = this._teile(V, b, wie); if (!teil) return this._nein();
      return this._vorgang(() => { V.s -= teil[0]; V.w -= teil[1]; this.bilanz.vs += teil[0]; this.bilanz.vw += teil[1]; this._merke(V, -b); return true; });
    }
    buche(von, nach, b, grund, o = {}) {
      const V = this.t.get(von), N = this.t.get(nach), wie = o.wie || 'schwarz_zuerst';
      if (!V || !N || V === N || !this._betrag(b) || !WIE.includes(wie)) return this._nein();
      if (N.art === 'konto' && wie === 'nur_schwarz') return this._nein();             // Schwarzgeld aufs Konto: nie
      const art = N.art === 'konto' ? 'nur_sauber' : wie;                                // aufs Konto nur sauberes Geld
      const teil = this._teile(V, b, art); if (!teil) return this._nein();
      return this._vorgang(() => { this._bewege(V, N, teil[0], teil[1]); return true; });
    }
    // Paket 3 (Lauf 4, 25.11.2026): Raub und Erpressung – was der Täter bekommt, ist Schwarzgeld, gleich wie es beim Opfer lag; nie aufs Konto
    buche_schwarz(von, nach, b, grund) {
      const V = this.t.get(von), N = this.t.get(nach);
      if (!V || !N || V === N || !this._betrag(b) || N.art === 'konto') return this._nein();
      const teil = this._teile(V, b, 'schwarz_zuerst'); if (!teil) return this._nein();
      return this._vorgang(() => { V.s -= teil[0]; V.w -= teil[1]; N.w += b; this.bilanz.verschmutzt += teil[0]; this.z.buchungen++; this._merke(V, -b); this._merke(N, b); return true; });
    }
    // einziger Weg von schwarz zu sauber: Schwarzgeld in der Kasse eines eigenen Betriebs wird zu sauberer Einnahme (Paket 3 setzt Grenzen nach Umsatz)
    wasche(betrieb, b) {
      if (!this.betriebe.has(betrieb)) return this._nein();
      const T = this.t.get('kasse:' + betrieb); if (!T || !this._betrag(b)) return this._nein();
      if (T.w < b) return this._nein();                                                // nur gedecktes Schwarzgeld
      T.w -= b; T.s += b; this.bilanz.gewaschen += b; this.z.gewaschen += b; this.z.buchungen++; return true;
    }
    // ---------- Handlungen des Spielers ----------
    _nah(o) { const s = this.welt && this.welt.spieler; return !!s && Math.hypot(s.x - o.x, s.y - o.y) <= this.R.nah; }
    _ev(art, daten) { this.ev[art]++; if (this.welt) { const s = this.welt.spieler; this.welt.ereignisse.melde(art, { x: s.x, y: s.y, reichweite: 0, dauer: 60, von: 'spieler', daten }); } }
    bezahle(nach, b, o = {}) { const wie = o.nurSauber ? 'nur_sauber' : 'schwarz_zuerst'; return this.buche('sp:bar', nach, b, o.grund || 'kauf', { wie }); }
    gebuehr(A, b) { if (A.eigene) return 0; return b <= pf(this.R.gebuehr_ab) ? pf(this.R.gebuehr_fremd) : Math.round(b * this.R.gebuehr_satz); }
    abheben(aid, b) {
      const A = this.automaten.get(aid); if (!A) return { ok: this._nein(), grund: 'unbekannt' };
      if (!this._nah(A)) return { ok: this._nein(), grund: 'zu_weit' };
      if (!this._betrag(b) || b % pf(this.R.stueckelung)) return { ok: this._nein(), grund: 'stueckelung' };
      const tag = this.welt.uhr.tag; if (this.abgehoben.tag !== tag) this.abgehoben = { tag, pf: 0 };
      if (this.abgehoben.pf + b > pf(this.R.tag_grenze)) return { ok: this._nein(), grund: 'tagesgrenze' };
      const geb = this.gebuehr(A, b), K = this.t.get('sp:konto');
      if (K.s < b + geb) return { ok: this._nein(), grund: 'ungedeckt' };
      this._vorgang(() => { this._bewege(K, this.t.get('sp:bar'), b, 0); if (geb) this._bewege(K, this.t.get('bank:' + A.bank), geb, 0); });
      this.abgehoben.pf += b; return { ok: true, gebuehr: geb };
    }
    schalter_offen() {
      const u = this.welt.uhr, h = u.stunde + u.minute / 60;
      if (!u.werktag) return false;
      if (h >= this.R.mittag_von && h < this.R.mittag_bis) return false;
      return h >= this.R.schalter_von && h < (u.wochentag === 3 ? this.R.schalter_do_bis : this.R.schalter_bis);
    }
    einzahlen(aid, b) {
      const A = this.automaten.get(aid); if (!A) return { ok: this._nein(), grund: 'unbekannt' };
      if (!this._nah(A)) return { ok: this._nein(), grund: 'zu_weit' };
      if (!A.schalter) return { ok: this._nein(), grund: 'kein_schalter' };
      if (!this.schalter_offen()) return { ok: this._nein(), grund: 'geschlossen' };
      if (!this._betrag(b)) return { ok: this._nein(), grund: 'betrag' };
      const B = this.t.get('sp:bar'), K = this.t.get('sp:konto'); if (B.s < b) return { ok: this._nein(), grund: 'kein_sauberes' };
      this._vorgang(() => this._bewege(B, K, b, 0));                                   // Rückstand tilgt der Vorgang
      const tag = this.welt.uhr.tag, e = this.eingezahlt.get(A.bank); const vor = e && e.tag === tag ? e.pf : 0; this.eingezahlt.set(A.bank, { tag, pf: vor + b });
      if (vor < pf(this.R.ausweis_ab) && vor + b >= pf(this.R.ausweis_ab)) this._ev('geld_einzahlung_ausweis', { betrag: vor + b, bank: A.bank });   // ab 20 000 DM am Tag (auch gestückelt)
      return { ok: true };
    }
    _versteck(vid) {
      const V = this.verstecke.get(vid); if (!V) return null;
      if (!this._nah(V)) return null;
      return this.t.get('sp:versteck:' + vid);
    }
    ins_versteck(vid, b = null, wie = 'schwarz_zuerst') { const T = this._versteck(vid), B = this.t.get('sp:bar'); if (!T) return this._nein(); if (b === null) b = B.s + B.w; return this.buche('sp:bar', T.id, b, 'versteck', { wie }); }
    aus_versteck(vid, b = null, wie = 'schwarz_zuerst') { const T = this._versteck(vid); if (!T) return this._nein(); if (b === null) b = T.s + T.w; return this.buche(T.id, 'sp:bar', b, 'versteck', { wie }); }
    // Tod: Bargeld weg (Senke „tod“); Überfall: Bargeld an den Räuber (Topf npc:…); Konto und Verstecke bleiben (Entscheidung 25.11.)
    verliere_bar(grund, an = null) {
      const B = this.t.get('sp:bar'), s = B.s, w = B.w;
      if (grund === 'tod') {
        if (!(s + w)) return true;                                                         // nichts verloren: kein Ereignis ohne Ursache
        this._vorgang(() => { B.s = 0; B.w = 0; this.bilanz.vs += s; this.bilanz.vw += w; this._merke(B, -(s + w)); });
        this._ev('geld_verloren', { s, w }); return true;
      }
      if (grund === 'ueberfall') {
        const N = an && this.t.get(an); if (!N) return this._nein();
        if (!(s + w)) return true;
        this._vorgang(() => this._bewege(B, N, s, w));
        this._ev('geld_ueberfall_spieler', { s, w, an }); return true;
      }
      return this._nein();
    }
    // ---------- fester Takt: Monatsabschluss (Kontoführung) ----------
    verbinde(welt) {
      this.welt = welt;
      for (const a of this.automaten.values()) if (!welt.plaetze.p.has(a.id)) welt.plaetze.neu({ id: a.id, art: 'geldautomat', x: a.x, y: a.y, plaetze: 1 });   // R22: Anziehungspunkt mit Schlange
    }
    schritt(dt, welt) {
      this.welt = welt; const m = Math.floor(welt.uhr.tag / this.R.monat_tage);
      if (this.monat === null) { this.monat = m; return; }
      while (this.monat < m) { this.monat++; this.monatsabschluss(); }
    }
    monatsabschluss() {
      for (const K of this.t.values()) {
        if (K.art !== 'konto') continue;
        this.rueck.set(K.id, this.rueckstand(K.id) + pf(this.R.kontofuehrung));          // alter Rückstand zuerst, dann die neue Gebühr
        this._vorgang(() => this._tilge(K));
        this.z.kontofuehrung++;
      }
    }
    // ---------- Prüfung (alle Zähler sollen 0 sein) und Gleichlauf ----------
    pruefe() {
      let S = 0, W = 0, neg = 0, ganz = 0, ks = 0;
      for (const T of this.t.values()) { S += T.s; W += T.w; if (T.s < 0 || T.w < 0) neg++; if (!Number.isInteger(T.s) || !Number.isInteger(T.w)) ganz++; if (T.art === 'konto' && T.w) ks++; }
      const b = this.bilanz;
      return { negativ: neg, nicht_ganzzahl: ganz, konto_schwarz: ks, schwarz_abweichung: W - (b.gw - b.vw - b.gewaschen + b.verschmutzt), sauber_ohne_quelle: S - (b.gs - b.vs + b.gewaschen - b.verschmutzt) };
    }
    zustand() { const r = []; for (const T of this.t.values()) r.push(T.s / 100, T.w / 100); for (const v of this.rueck.values()) r.push(v / 100); r.push(this.z.kontofuehrung, this.monat || 0); return r; }
  }

  // Probelauf: fester Ablauf mit Zufallshandlungen, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit test/k3-geld.cjs)
  function probelauf(K3, orte, saat = 7, handlungen = 3000, monate = 3) {
    const W = new K3.Welt({ saat, uhr: { tempo: 3600 * 30 } }), g = new Geld({ orte }); W.melde_an('geld', 'folgen', g); g.verbinde(W);
    const Z = W.zufall.strang('probelauf'), A = [...g.automaten.values()], V = [...g.verstecke.values()];
    g.topf('npc:probe', 'npc', 'probe'); g.betrieb_an('probe');
    const stunden = monate * 30 * 24, je = handlungen / stunden; let rest = 0, n = 0, fehler = 0;
    for (let h = 0; h < stunden; h++) {
      W.schritt(); rest += je;
      while (rest >= 1) {
        rest -= 1; n++; const a = Z.ganz(8), b = pf(10 * (1 + Z.ganz(50))), o = Z.wahl(A), v = Z.wahl(V);
        if (a === 0) g.schoepfe('sp:bar', b, Z.zahl() < 0.5 ? 's' : 'w', 'entwickler');
        else if (a === 1) { W.spieler = { x: o.x, y: o.y, blick: 0 }; g.abheben(o.id, b); }
        else if (a === 2) { W.spieler = { x: o.x, y: o.y, blick: 0 }; g.einzahlen(o.id, b); }
        else if (a === 3 && v) { W.spieler = { x: v.x, y: v.y, blick: 0 }; g.ins_versteck(v.id, b); }
        else if (a === 4 && v) { W.spieler = { x: v.x, y: v.y, blick: 0 }; g.aus_versteck(v.id, b); }
        else if (a === 5) g.bezahle('kasse:probe', b, { nurSauber: Z.zahl() < 0.5 });
        else if (a === 6 && Z.zahl() < 0.05) g.verliere_bar(Z.zahl() < 0.5 ? 'tod' : 'ueberfall', 'npc:probe');
        else if (a === 7) g.wasche('probe', Math.min(b, g.stand('kasse:probe').w));
        if (Object.values(g.pruefe()).some(x => x !== 0)) fehler++;
      }
    }
    return { summe: W.pruefsumme(), handlungen: n, fehler };
  }

  const G3 = { Geld, QUELLEN, SENKEN, WIE, REGELN, pf, dm, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = G3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Geld3: G3 });
})(typeof window !== 'undefined' ? window : globalThis);
