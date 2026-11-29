// THE BLOCK – Aufstieg: Ruf als Leiter (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A4; Bauzettel docs/plan/bauzettel-aufstieg-ab.md).
// Fassung 2 (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1440-ausbau-a) nach dem zweiten Prüfer: Überfall am geänderten ueberfall_mm je Laden erkannt (nicht am jüngsten), Schutzgeld vor dem Anmelden
// ist Grundstand, nur eigene Namen sind Dinger und Quellen, zuletzt zeigt die Werte des Kerns. Fassung 1 geschrieben nach der Prüfung test/k3-aufstieg.cjs (F73).
// Eine Zahl Ruf: kleine Dinger bringen Ruf, größere Dinger brauchen Ruf, alles andere kostet nur Geld (Projektinhaber, 27.11.2026). Der Kern liest nur – Zähler und Stände, keine Ereignisse
// (die verwirft der Kanal beim Vorspulen, Grenze 200 je Spielminute; Lehre LA10): Betriebe (Überfälle und Beute, Ort und Zeit des letzten Überfalls je Laden, kassiertes Schutzgeld je Laden)
// und den Beute-Zähler von Leute II (Raub an Passanten). Spätere Pakete geben Ruf über gib() und fragen darf().
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Kein Geld, kein Zufall. Kein Code aus alt/.
// AUSBAU-A Fassung 3 (Paket A12b, Lauf 15, 29.11.2026, Auftrag 2026-11-29-1805-ausbau-a; Bauzettel docs/plan/bauzettel-ueberfall-ab.md) – vom Projektinhaber entschieden, 29.11.: „Festnahme kostet Ruf“,
// „Gleiches bringt weniger, Stufen brauchen Vielfalt“. Zahlen dazu nach Vorschlag (kippbar): Festnahme −25 %, je gleiche Tat in 7 Spieltagen halb so viel (gerundet), Juwelier/Transporter/Bank aus 2/3/4 Arten.
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    ueberfall: 2,            // Ladenüberfall mit Beute (erfahrungen.md 8: „Überfall 2“)
    laden_s: 7 * TAG,        // derselbe Laden bringt höchstens einmal in 7 Spieltagen Ruf (A; wie betriebe.js vorsicht_tage)
    schutz: 2,               // Schutzgeld zum ersten Mal kassiert, einmal je Laden (erfahrungen.md 8: „Block 2“; A: ein Laden unter Schutz)
    raub: 1, raub_tag_max: 3,  // Raub an Passanten mit Beute, höchstens 3 Ruf je Spieltag (A)
    quellen: { taxi_fahrt: 1, kurier: 1, ticken: 1, auftrag: 3 },   // für spätere Pakete (erfahrungen.md 8)
    heist: 10,               // ein geschafftes größeres Ding (erfahrungen.md 8)
    // größere Dinger: ab so viel Ruf, jeweils erst nach dem vorigen (erfahrungen.md 8)
    dinge: { juwelier: { ab: 12, nach: null }, transporter: { ab: 35, nach: 'juwelier' }, bank: { ab: 70, nach: 'transporter' } },
    // AUSBAU-A Anfang (Paket A12b): gleiche Taten bringen weniger – die k-te Tat derselben Art in gleich_s bringt gerundet n × gleich_faktor^k (A); gilt für die Taten mit Gewalt
    // (Überfall, Schutzgeld, Raub, Heist); Ticken, Kurier und Aufträge haben schon ihren Tagesdeckel in den Kernen (A)
    gleich_s: 7 * TAG, gleich_faktor: 0.5, gleich_quellen: ['ueberfall', 'schutzgeld', 'raub', 'heist'],
    // Stufen brauchen Vielfalt: so viele verschiedene Arten müssen Ruf gebracht haben (A)
    vielfalt: { juwelier: 2, transporter: 3, bank: 4 },
    // eine Festnahme kostet diesen Teil des Rufs (abgerundet; A)
    festnahme_anteil: 0.25
    // AUSBAU-A Ende
  };

  class Aufstieg {
    // o: betriebe (optional: gelesen werden z.ueberfaelle, z.beute_pf, S je Laden), npc2 (optional: Leute II, gelesen wird nur z.beute_pf), regeln (überschreibt REGELN)
    constructor(o = {}) {
      this.b = o.betriebe || null; this.n2 = o.npc2 || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.ruf = 0; this.welt = null; this.beute0 = null; this.ue0 = null; this.ub0 = null; this.um = null;
      this.laden = new Map();      // Laden → Spielzeit des letzten Überfalls, der Ruf brachte
      this.schutz = new Set();     // Läden, deren Schutzgeld schon Ruf brachte
      this.raub_tag = -1; this.raub_heute = 0;
      this.geschafft_ = new Map(); // Ding → wie oft geschafft
      this.zuletzt = null; this.nr = 0;
      this.z = { ueberfall: 0, schutz: 0, raub: 0, gib: 0, geschafft: 0, abgelehnt: 0 };
      // AUSBAU-A (A12b): Zeiten der Taten je Art (Fenster gleich_s), Arten mit Ruf, Festnahmen (Zähler von Polizei II über die Übergabe festnahmen; null = beim ersten Schritt Ausgangswert)
      this.gleich = new Map(); this.arten = new Set(); this.festnahmen = o.festnahmen || null; this.fest0 = null; this.zf = { festnahme: 0, ruf_verloren: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _plus(n, quelle, daten) {
      // AUSBAU-A (A12b): gleiche Taten bringen weniger; jede Art, die Ruf bringt, zählt für die Vielfalt
      const t = this.jetzt();
      if (this.R.gleich_quellen.includes(quelle)) { const L = (this.gleich.get(quelle) || []).filter(x => t - x < this.R.gleich_s); n = Math.round(n * Math.pow(this.R.gleich_faktor, L.length)); L.push(t); this.gleich.set(quelle, L); }
      if (n > 0) this.arten.add(quelle);
      this.ruf += n; this.zuletzt = Object.assign({}, daten || {}, { nr: ++this.nr, quelle, n, t, ruf: this.ruf }); return n;
    }
    _hat(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    // Ladenüberfall: die Betriebe zählen Überfälle und Beute; je Schritt endet höchstens ein Überfall (betriebe.lauf). Sein Laden ist der, dessen ueberfall_mm sich seit dem
    // letzten Schritt geändert hat (Stand je Laden, nicht „der jüngste“ – zwei Überfälle können in derselben Spielminute enden)
    _ueberfaelle() {
      const z = this.b.z;
      if (this.ue0 === null) { this.ue0 = z.ueberfaelle; this.ub0 = z.beute_pf; this.um = new Map(); for (const x of this.b.S.values()) this.um.set(x.id, x.ueberfall_mm); return; }
      let neu = null; for (const x of this.b.S.values()) if (this.um.get(x.id) !== x.ueberfall_mm) { this.um.set(x.id, x.ueberfall_mm); if (x.ueberfall_mm >= 0) neu = x; }
      if (z.ueberfaelle === this.ue0) return;
      const db = z.beute_pf - this.ub0; this.ue0 = z.ueberfaelle; this.ub0 = z.beute_pf; if (!(db > 0) || !neu) return;
      const id = neu.id, t = neu.ueberfall_mm * 60, t0 = this.laden.get(id);
      if (t0 !== undefined && t - t0 < this.R.laden_s) return;
      this.laden.set(id, t); this.z.ueberfall++; this._plus(this.R.ueberfall, 'ueberfall', { laden: id });
    }
    // Schutzgeld: zum ersten Mal bei einem Laden kassiert (Betrag über 0) – betriebe.js führt je Laden kassiert_pf (markierte Stelle AUSBAU-A)
    _schutzgeld() {
      // beim ersten Schritt: was vor dem Anmelden kassiert wurde, ist Grundstand (kein Ruf)
      if (!this.schutz_start) { this.schutz_start = true; for (const x of this.b.S.values()) if (x.schutz && x.schutz.kassiert_pf > 0) this.schutz.add(x.id); return; }
      for (const x of this.b.S.values()) if (x.schutz && x.schutz.kassiert_pf > 0 && !this.schutz.has(x.id)) { this.schutz.add(x.id); this.z.schutz++; this._plus(this.R.schutz, 'schutzgeld', { laden: x.id }); }
    }
    // Ruf aus späteren Paketen (Fahrjobs, Ware, Telefon-Aufträge)
    gib(quelle, daten) {
      const n = Object.prototype.hasOwnProperty.call(this.R.quellen, quelle) ? this.R.quellen[quelle] : null;
      if (!n) { this.z.abgelehnt++; return { ok: false, grund: 'unbekannt' }; }
      this.z.gib++; const m = this._plus(n, quelle, daten); return { ok: true, n: m, ruf: this.ruf };
    }
    darf(ding) {
      const D = this._hat(this.R.dinge, ding) ? this.R.dinge[ding] : null; if (!D) return { ok: false, grund: 'unbekannt' };
      if (D.nach && !this.geschafft_.get(D.nach)) return { ok: false, grund: 'vorher', vorher: D.nach };
      if (this.ruf < D.ab) return { ok: false, grund: 'ruf', fehlt: D.ab - this.ruf };
      // AUSBAU-A (A12b): Stufen brauchen Vielfalt
      { const v = this.R.vielfalt && this.R.vielfalt[ding]; if (v && this.arten.size < v) return { ok: false, grund: 'vielfalt', fehlt: v - this.arten.size }; }
      return { ok: true };
    }
    geschafft(ding) {
      const r = this.darf(ding); if (!r.ok) { this.z.abgelehnt++; return r; }
      this.geschafft_.set(ding, (this.geschafft_.get(ding) || 0) + 1); this.z.geschafft++; const m = this._plus(this.R.heist, 'heist', { ding }); return { ok: true, n: m, ruf: this.ruf };
    }
    // das nächste Ding, das noch nicht geschafft ist, und was dafür fehlt (für die Anzeige)
    naechstes() { for (const [ding, D] of Object.entries(this.R.dinge)) if (!this.geschafft_.get(ding)) return Object.assign({ ding, ab: D.ab }, this.darf(ding)); return null; }
    // ---------- fester Schritt: Überfälle und Schutzgeld an den Betrieben, Raub an Passanten am Beute-Zähler von Leute II ----------
    schritt(dt, welt) {
      this.welt = welt; const t = welt.uhr.t, tag = Math.floor(t / TAG);
      if (tag !== this.raub_tag) { this.raub_tag = tag; this.raub_heute = 0; }
      if (this.b) { this._ueberfaelle(); this._schutzgeld(); }
      // AUSBAU-A (A12b): eine Festnahme kostet einen Teil des Rufs (am Zähler, auch nach einem Zeitsprung je Festnahme einmal)
      if (this.festnahmen) { const f = this.festnahmen() || 0; if (this.fest0 === null || f < this.fest0) this.fest0 = f;
        while (this.fest0 < f) { this.fest0++; const v = Math.floor(this.ruf * this.R.festnahme_anteil); this.ruf -= v; this.zf.festnahme++; this.zf.ruf_verloren += v; this.zuletzt = { nr: ++this.nr, quelle: 'festnahme', n: -v, t, ruf: this.ruf }; } }
      if (this.n2) { const b = this.n2.z.beute_pf; if (this.beute0 === null) this.beute0 = b;
        if (b > this.beute0) { this.beute0 = b; if (this.raub_heute < this.R.raub_tag_max) { this.raub_heute++; this.z.raub++; this._plus(this.R.raub, 'raub'); } } }
    }
    pruefe() { return { ruf_negativ: this.ruf < 0 ? 1 : 0, raub_ueber_tag: this.raub_heute > this.R.raub_tag_max ? 1 : 0 }; }
    zustand() {
      const nr = id => +String(id).replace(/\D/g, '') || 0, z = Object.values(this.z);
      z.push(this.schutz_start ? 1 : 0, this.ruf, this.raub_tag, this.raub_heute, this.beute0 === null ? -1 : this.beute0, this.ue0 === null ? -1 : this.ue0, this.ub0 === null ? -1 : this.ub0, this.laden.size, this.schutz.size);
      for (const [id, t] of this.laden) z.push(nr(id), t);
      for (const id of this.schutz) z.push(nr(id));
      for (const [d, n] of this.geschafft_) z.push(d.length, n);
      // AUSBAU-A (A12b): nur wenn es Einträge gibt (alte Prüfsummen bleiben gleich)
      if (this.gleich.size || this.arten.size || this.zf.festnahme) { for (const [q, L] of this.gleich) z.push(q.length, L.length, L.length ? L[L.length - 1] : 0); z.push(this.arten.size, this.fest0 === null ? -1 : this.fest0); }
      return z;
    }
  }

  const AU = { Aufstieg, REGELN };
  if (typeof module !== 'undefined' && module.exports) module.exports = AU; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Aufstieg3: AU });
})(typeof window !== 'undefined' ? window : globalThis);
