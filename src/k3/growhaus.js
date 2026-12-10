// THE BLOCK – Growhaus-Kern: anpflanzen im Kesselhaus nach Weed Firm (Strang M, Paket K2a; Auftrag 2026-12-09-2018-k2; Bauzettel docs/plan/bauzettel-growhaus-mh.md).
// Geschrieben nach der Prüfung test/k3-growhaus.cjs (Ausgangswert „Kern fehlt“, art/karte3/growhaus-ausgangswert.txt).
// Quellen: entscheidungen.md „Immobilien und Geld“ (Growhaus zuerst, Vorbild Weed Firm: anpflanzen, mit gekauftem Wasser gießen, warten, ernten, verkaufen, selbst rauchen, Kunden;
// Sorten; Plattenspieler lässt schneller wachsen; Schoki selbst herstellen), immobilien.md 1 („Die Anfänge stehen schon im Kesselhaus; was fehlt, kommt aus dem Baumarkt“),
// geplant-nicht-im-plan.md 9 (09.12., 00:44: Musik läuft im Kesselhaus, Plattenspieler im Growhaus), mechaniken-plan.md K2.
// Ohne Seite, fester Spielschritt (Stufe 'folgen'), ohne Zufall, Geld nur über geld.js. Eine Wahrheit: Ort und Ebene der Lagerplätze aus basis.js (Ba.stelle), Läden und Öffnung
// aus wirtschaft.js, Hehler-Arten und Tasche aus ware.js, Tonträger aus fund.js; Verkauf (ware.js ticke) und Rauchen (rausch.js nimm) laufen über die vorhandenen Kerne.
// Wachstum aus der Spieluhr (zeitsprungfest: Schlafen 8 h = 8 h Schritte). Zahlen: entschieden nach Vorschlag, 09.–11.12., kippbar (W-K2-1…10, wahlen-m.md).
// Namen nur als [Platzhalter] (namen-stellen.json). mehrspieler.md: Zustand als JSON (zustand_lies/zustand_schreibe), feste Kennungen topf_<platz>_<n>.
(function (wurzel) {
  'use strict';
  const H = 3600;
  const REGELN = {
    topf_pf: 1500, presse_pf: 4500, wasser_pf: 100, samen_pf: 500, platte_pf: 12000,   // W-K2-2 (A)
    wasser_max: 12,             // Flaschen dabei
    je_platz: 4, start_toepfe: 2,   // W-K2-1
    feucht_s: 12 * H, welk_s: 24 * H,   // W-K2-4
    musik: 1.25,                // W-K2-5
    ware: 'w2', schoki: 'w3', schoki_aus: 2, schoki_ein: 3,   // W-K2-3, W-K2-7 (preise.json ware.mj, ware.schoki)
    laden_m: 8,                 // wie ware.js nah_m (Tür oder Mitte)
    baumarkt_arten: ['baumarkt'], elektro_arten: ['elektro'],
    wasser_arten: ['getraenkemarkt', 'getraenke', 'supermarkt', 'kaufhalle', 'discounter', 'spaeti'],
    ernte_s: 60                 // Dauer des Ereignisses growhaus_ernte (Spielsekunden)
  };
  // W-K2-3: Platzhalter-Sorten – feuchte Spielstunden bis reif, Ertrag in Stück [Ware 2]
  const SORTEN = { s1: { name: '[Sorte 1]', h: 48, n: 4 }, s2: { name: '[Sorte 2]', h: 72, n: 6 }, s3: { name: '[Sorte 3]', h: 96, n: 9 } };
  const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const zahl = v => typeof v === 'number' && isFinite(v);
  const ganz0 = v => Number.isInteger(v) && v >= 0;
  const J = x => JSON.stringify(x);

  class Growhaus {
    constructor(o) {
      this.T = o.T; const D = o.daten || {}; this.R = Object.assign({}, REGELN, o.regeln || {}); this.S = SORTEN;
      const raum = ((D.innen && D.innen.raeume) || []).find(r => r.id === 'kesselhaus');
      if (!raum) throw new Error('Growhaus: kein Raum kesselhaus in D.innen');
      this.plaetze = raum.stellflaechen.filter(s => s.zweck === 'lager').map(s => s.id);
      this.laeden = new Map(((D.k3w && D.k3w.laeden) || []).map(l => [l.id, l]));
      this.toepfe_ = [];
      for (let k = 1; k <= this.R.start_toepfe; k++) this.toepfe_.push(this._neu(this.plaetze[0], k));
      this.samen = {}; for (const s of Object.keys(SORTEN)) this.samen[s] = 0;
      this.wasser = 0; this.presse = false; this.platte = false; this.an = false;
      this.welt = null; this.nr = 0; this.zuletzt = null;
      this.z = { gekauft_pf: 0, gesaet: 0, gegossen: 0, geerntet: 0, verwelkt: 0, gepresst: 0 };
    }
    _neu(platz, k) { return { id: 'topf_' + platz + '_' + k, platz, sorte: null, wachs: 0, feucht_bis: 0, t: 0, rest: null }; }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : (this.T.W ? this.T.W.uhr.t : 0); }
    nein(grund) { return { ok: false, grund }; }
    sp() { return this.T.W.spieler; }
    // ---------- Ort (basis.js) ----------
    _platz() { const B = this.T.Ba; if (!B) return null; const s = B.stelle('lager'); return s ? s.id : null; }
    _frei() { const T = this.T; if (T.Q && T.Q.gewahrsam) return 'gewahrsam'; if (T.auto) return 'im_auto'; if (T.Wa && T.Wa.unterwegs && T.Wa.unterwegs()) return 'unterwegs'; return null; }   // zweiter Prüfer K2a, Befund 2: unterwegs wie ware.js
    _musik() { const Fd = this.T.Fd; return this.platte && this.an && !!(Fd && Fd.sammlung && Fd.sammlung.size > 0); }
    // ---------- Wachsen (aus der Spieluhr) ----------
    _reif(P) { return !!P.sorte && P.wachs >= SORTEN[P.sorte].h * H; }
    _nach(t) {
      const f = this._musik() ? this.R.musik : 1;
      for (const P of this.toepfe_) {
        if (!P.sorte) continue;
        if (t <= P.t) { P.feucht_bis = Math.min(P.feucht_bis, t + this.R.feucht_s); continue; }   // Uhr rückwärts (Spielstand ohne Growhaus): steht, bis die Uhr wieder da ist – nichts gewinnen; feucht höchstens 12 h ab jetzt (Befund 6; Spielstand mit Growhaus in K2b)
        if (this._reif(P)) { P.t = t; continue; }
        const soll = SORTEN[P.sorte].h * H, feucht = Math.max(0, Math.min(t, P.feucht_bis) - P.t);
        P.wachs = Math.min(soll, P.wachs + feucht * f);
        if (!this._reif(P) && t - P.feucht_bis > this.R.welk_s) {
          this.z.verwelkt++; this.zuletzt = { nr: ++this.nr, verwelkt: P.id, t };
          Object.assign(P, { sorte: null, wachs: 0, feucht_bis: 0, t: 0, rest: null }); continue;
        }
        P.t = t;
      }
    }
    toepfe() { return this.toepfe_.map(P => ({ id: P.id, platz: P.platz, sorte: P.sorte, reif: this._reif(P), anteil: P.sorte ? P.wachs / (SORTEN[P.sorte].h * H) : 0, feucht: !!P.sorte && P.feucht_bis > this.jetzt() })); }
    auffaellig() { return { pflanzen: this.toepfe_.filter(P => P.sorte && !this._reif(P)).length, geerntet: this.z.geerntet }; }
    // ---------- Einkauf ----------
    _offen(L) {
      const T = this.T, Be = T.Be, s = Be && Be.S && Be.S.get(L.id); if (s && s.stand !== 'offen') return false;
      const W = T.Wi, Lw = W && W.laeden.get(L.id); if (!Lw) return false;
      const t = this.jetzt(), tag = Math.floor(t / 86400); return W.offen(Lw, tag, (t - tag * 86400) / 60);
    }
    _abstand(L) { const p = this.sp(); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), L.tuer ? Math.hypot(L.tuer[0] - p.x, L.tuer[1] - p.y) : Infinity); }
    _laden(id, arten) {
      const L = this.laeden.get(id); if (!L) return 'nicht_moeglich';
      const g = this._frei(); if (g) return g;
      if (!arten.includes(L.art)) return 'falscher_laden';
      if (this._abstand(L) > this.R.laden_m + 1e-9) return 'zu_weit';
      if (!this._offen(L)) return 'zu';
      return null;
    }
    _bar() { const B = this.T.G && this.T.G.stand('sp:bar'); return B ? B.s + B.w : 0; }
    _zahle(id, pf, grund) {
      const G = this.T.G; if (!G || this._bar() < pf) return false;
      G.topf('kasse:' + id, 'kasse', id); if (!G.bezahle('kasse:' + id, pf, { grund })) return false;
      this.z.gekauft_pf += pf; return true;
    }
    _frei_topf() {
      for (const p of this.plaetze) { const da = this.toepfe_.filter(P => P.platz === p); if (da.length >= this.R.je_platz) continue;
        for (let k = 1; k <= this.R.je_platz; k++) if (!da.some(P => P.id === 'topf_' + p + '_' + k)) return this._neu(p, k); }
      return null;
    }
    kaufe_topf(id) {
      const g = this._laden(id, this.R.baumarkt_arten); if (g) return this.nein(g);
      const P = this._frei_topf(); if (!P) return this.nein('voll');
      if (!this._zahle(id, this.R.topf_pf, 'growhaus_topf')) return this.nein('kein_geld');
      this.toepfe_.push(P); this.toepfe_.sort((a, b) => this.plaetze.indexOf(a.platz) - this.plaetze.indexOf(b.platz) || (a.id < b.id ? -1 : 1));
      return { ok: true, topf: P.id, pf: this.R.topf_pf };
    }
    kaufe_presse(id) {
      const g = this._laden(id, this.R.baumarkt_arten); if (g) return this.nein(g); if (this.presse) return this.nein('hat_schon');
      if (!this._zahle(id, this.R.presse_pf, 'growhaus_presse')) return this.nein('kein_geld'); this.presse = true; return { ok: true, pf: this.R.presse_pf };
    }
    kaufe_plattenspieler(id) {
      const g = this._laden(id, this.R.elektro_arten); if (g) return this.nein(g); if (this.platte) return this.nein('hat_schon');
      if (!this._zahle(id, this.R.platte_pf, 'growhaus_plattenspieler')) return this.nein('kein_geld'); this.platte = true; return { ok: true, pf: this.R.platte_pf };
    }
    kaufe_wasser(id, n) {
      const g = this._laden(id, this.R.wasser_arten); if (g) return this.nein(g);
      if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge'); if (this.wasser + n > this.R.wasser_max) return this.nein('zu_viel');
      if (!this._zahle(id, n * this.R.wasser_pf, 'growhaus_wasser')) return this.nein('kein_geld'); this.wasser += n; return { ok: true, n, pf: n * this.R.wasser_pf };
    }
    // beim Hehler (Arten aus ware.js): das Geld verlässt die Stadt wie beim Wareneinkauf
    kaufe_samen(id, sorte, n) {
      const Wa = this.T.Wa; const g = this._laden(id, Wa ? Wa.R.hehler_arten : []); if (g) return this.nein(g);
      if (!hat(SORTEN, sorte)) return this.nein('unbekannt'); if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge');
      const pf = n * this.R.samen_pf; if (this._bar() < pf || !this.T.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return this.nein('kein_geld');
      this.samen[sorte] += n; this.z.gekauft_pf += pf; return { ok: true, sorte, n, pf };
    }
    // ---------- am Lagerplatz ----------
    _hier() { const g = this._frei(); if (g) return { g }; const p = this._platz(); if (!p) return { g: 'kein_platz' }; this._nach(this.jetzt()); return { p }; }
    saee(sorte) {
      const h = this._hier(); if (h.g) return this.nein(h.g);
      if (!hat(SORTEN, sorte)) return this.nein('unbekannt'); if (!(this.samen[sorte] >= 1)) return this.nein('keine_samen');
      const P = this.toepfe_.find(q => q.platz === h.p && !q.sorte); if (!P) return this.nein('kein_topf');
      const t = this.jetzt(); this.samen[sorte]--; Object.assign(P, { sorte, wachs: 0, feucht_bis: t, t, rest: null }); this.z.gesaet++;
      return { ok: true, topf: P.id, sorte };
    }
    giesse() {
      const h = this._hier(); if (h.g) return this.nein(h.g);
      const L = this.toepfe_.filter(P => P.platz === h.p && P.sorte && !this._reif(P)); if (!L.length) return this.nein('nichts_gesaet');
      if (this.wasser < L.length) return this.nein('kein_wasser');
      const t = this.jetzt(); this.wasser -= L.length; for (const P of L) P.feucht_bis = t + this.R.feucht_s; this.z.gegossen += L.length;
      return { ok: true, n: L.length, bis: t + this.R.feucht_s };
    }
    ernte() {
      const h = this._hier(); if (h.g) return this.nein(h.g);
      const L = this.toepfe_.filter(P => P.platz === h.p && this._reif(P)); if (!L.length) return this.nein(this.toepfe_.some(P => P.platz === h.p && P.sorte) ? 'nicht_reif' : 'nichts_gesaet');
      const Wa = this.T.Wa; if (!Wa) return this.nein('kern_fehlt');
      let n = 0, rest = 0;
      for (const P of L) {
        const soll = P.rest === null ? SORTEN[P.sorte].n : P.rest, k = Wa.einlege(this.R.ware, soll); n += k;
        if (k >= soll) Object.assign(P, { sorte: null, wachs: 0, feucht_bis: 0, t: 0, rest: null }); else { if (k > 0) P.rest = soll - k; rest += soll - k; }   // Befund 7: nur bei Entnahme schreiben
      }
      if (n <= 0) return this.nein('tasche_voll');
      this.z.geerntet += n; const s = this.sp();
      if (this.welt && this.welt.ereignisse) this.welt.ereignisse.melde('growhaus_ernte', { x: s.x, y: s.y, reichweite: 0, dauer: this.R.ernte_s, von: 'spieler', daten: { n, sorte: this.R.ware } });
      this.zuletzt = { nr: ++this.nr, geerntet: n, rest, t: this.jetzt() };
      return { ok: true, n, rest, sorte: this.R.ware };
    }
    musik() {
      const h = this._hier(); if (h.g) return this.nein(h.g); if (!this.platte) return this.nein('kein_plattenspieler');
      this.an = !this.an; return { ok: true, an: this.an, wirkt: this._musik() };
    }
    presse_schoki() {
      const h = this._hier(); if (h.g) return this.nein(h.g); if (!this.presse) return this.nein('keine_presse');
      const Wa = this.T.Wa; if (!Wa) return this.nein('kern_fehlt'); const a = this.R.schoki_aus, e = this.R.schoki_ein;
      if (!((Wa.tasche[this.R.ware] || 0) >= a)) return this.nein('zu_wenig');
      if (Wa.in_tasche() - a + e > Wa.R.tasche_max) return this.nein('tasche_voll');
      for (let i = 0; i < a; i++) Wa.nimm_heraus(this.R.ware);
      Wa.einlege(this.R.schoki, e); this.z.gepresst++; return { ok: true, aus: a, ein: e, sorte: this.R.schoki };
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) { this.welt = welt; this._nach(welt.uhr.t); }
    // ---------- Zustand (Seite des Menüs, Übertragung) ----------
    zustand_lies() {
      return { toepfe: this.toepfe_.map(P => Object.assign({}, P)), samen: Object.assign({}, this.samen), wasser: this.wasser, presse: this.presse, platte: this.platte, an: this.an, z: Object.assign({}, this.z) };   // Befund 5: Zähler gehören zum Zustand
    }
    // MH-M Ü1: Prüfen ohne Schreiben (spielstand.js prüft jeden Teil, bevor es schreibt)
    zustand_pruefe(d) {
      return (() => {
        if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.toepfe)) return false;
        const ids = new Set(), je = {};
        for (const P of d.toepfe) {
          if (!P || typeof P !== 'object' || typeof P.id !== 'string' || ids.has(P.id)) return false; ids.add(P.id);
          if (!this.plaetze.includes(P.platz)) return false; je[P.platz] = (je[P.platz] || 0) + 1; if (je[P.platz] > this.R.je_platz) return false;
          // Befund 4: feste Kennung topf_<platz>_<1…je_platz>; leer = alles null; rest nur bei reifer Pflanze, 1…Ertrag; feucht höchstens feucht_s über t
          const k = P.id.slice(5 + P.platz.length + 1); if (P.id !== 'topf_' + P.platz + '_' + k || !/^[1-9][0-9]*$/.test(k) || +k > this.R.je_platz) return false;
          if (!(P.sorte === null || hat(SORTEN, P.sorte))) return false;
          if (!zahl(P.wachs) || P.wachs < 0 || !zahl(P.feucht_bis) || !zahl(P.t)) return false;
          if (P.sorte === null) { if (P.wachs !== 0 || P.rest !== null) return false; continue; }
          if (P.wachs > SORTEN[P.sorte].h * H || P.feucht_bis > P.t + this.R.feucht_s) return false;
          if (!(P.rest === null || (Number.isInteger(P.rest) && P.rest >= 1 && P.rest <= SORTEN[P.sorte].n && P.wachs === SORTEN[P.sorte].h * H))) return false;
        }
        if (!d.samen || typeof d.samen !== 'object' || Array.isArray(d.samen)) return false;
        for (const [k, v] of Object.entries(d.samen)) if (!hat(SORTEN, k) || !ganz0(v)) return false;
        if (!ganz0(d.wasser) || d.wasser > this.R.wasser_max) return false;
        if (!d.z || typeof d.z !== 'object' || Array.isArray(d.z) || !Object.keys(this.z).every(k => ganz0(d.z[k]))) return false;
        if (typeof d.presse !== 'boolean' || typeof d.platte !== 'boolean' || typeof d.an !== 'boolean' || (d.an && !d.platte)) return false;
        return true;
      })();
    }
    zustand_schreibe(d) {
      const gut = this.zustand_pruefe(d);
      if (!gut) return this.nein('kaputt');
      this.toepfe_ = d.toepfe.map(P => ({ id: P.id, platz: P.platz, sorte: P.sorte, wachs: P.wachs, feucht_bis: P.feucht_bis, t: P.t, rest: P.rest }));
      this.samen = {}; for (const s of Object.keys(SORTEN)) this.samen[s] = d.samen[s] || 0;
      this.wasser = d.wasser; this.presse = d.presse; this.platte = d.platte; this.an = d.an;
      for (const k of Object.keys(this.z)) this.z[k] = d.z[k];
      return { ok: true };
    }
    zustand() {
      const z = Object.values(this.z); z.push(this.toepfe_.length, this.wasser, this.presse ? 1 : 0, this.platte ? 1 : 0, this.an ? 1 : 0);
      for (const s of Object.keys(SORTEN)) z.push(this.samen[s]);
      for (const P of this.toepfe_) z.push(P.sorte ? +P.sorte.slice(1) : 0, P.wachs, P.feucht_bis, P.rest === null ? -1 : P.rest);
      return z;
    }
    pruefe() {
      const je = {}; let falsch = 0;
      for (const P of this.toepfe_) { je[P.platz] = (je[P.platz] || 0) + 1; if (P.sorte && (P.wachs < 0 || P.wachs > SORTEN[P.sorte].h * H)) falsch++; }
      return { platz_ueber: Object.values(je).filter(n => n > this.R.je_platz).length, wachs: falsch, wasser: this.wasser < 0 || this.wasser > this.R.wasser_max ? 1 : 0 };
    }
  }

  const Growhaus3 = { Growhaus, REGELN, SORTEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = Growhaus3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Growhaus3 = Growhaus3; }
})(typeof window !== 'undefined' ? window : globalThis);
