// THE BLOCK – Basis-Kern: das Kesselhaus als Anfang und Unterschlupf (Strang M, Paket K1a; Auftrag 2026-12-09-1619-k1; Bauzettel docs/plan/bauzettel-basis-mh.md).
// Geschrieben nach der Prüfung test/k3-basis.cjs (Ausgangswert „Kern fehlt“, art/karte3/basis-ausgangswert.txt).
// Quellen: Entsch. 11.11., 22:02 (Anfang: Knast → Anwalt → Kesselhaus vom „anonymen Wohltäter“ → kein Geld), geschichte.md „Geklärt 13.11., 0:03“ (Ankunft am Bahnhof,
// selbst zum Kesselhaus), 11.11., 22:23/22:53 (Halle, Lagerplatz, Wohnung auf der Empore), geplant-nicht-im-plan.md 1 („Unterschlupf wie San Andreas: speichern, Garage,
// Kleiderschrank“), 09.12., 00:39 (Kleidung als Daten statt Charaktereditor), Abschnitt 10 (geführter Einstieg: Kesselhaus, erstes Geld, erster Einkauf, erstes Auto).
// Ohne Seite, fester Spielschritt (Stufe 'folgen'), ohne Zufall, Geld nur über geld.js. Eine Wahrheit: Waffen in Polizei II (inventar.waffen), Munition in schuss.js,
// Ware in der Tasche von ware.js, Kleidung in Polizei II – die Basis verschiebt nur. Texte nur als [Platzhalter] (namen-stellen.json). Zahlen: entschieden nach Vorschlag,
// 09.–11.12., kippbar (W-K1-1…7, wahlen-m.md). mehrspieler.md: Zustand als JSON (zustand_lies/zustand_schreibe), feste Kennungen (Stellflächen aus den Daten).
(function (wurzel) {
  'use strict';
  const H = 3600;
  const REGELN = {
    nah_m: 1.5,            // W-K1-7: Abstand zur Mitte einer Stellfläche
    ebene_m: 1.5,          // Höhe der Figur gegen die Ebene der Stellfläche (nur, wenn die Figur eine Höhe hat)
    schlaf_s: 8 * H,       // W-K1-2
    ware_max: 200,         // W-K1-5: Stück im Lager, alle Sorten
    einkauf_m: 8,          // W-K1-6: Bargeld sinkt in 8 m um eine Ladentür = Einkauf
    takt: 30,              // Runden zwischen zwei Blicken des Einstiegs (1 echte Sekunde)
  };
  const ANFANG = ['knast', 'anwalt', 'schluessel', 'unterwegs', 'angekommen'];
  const EINSTIEG = ['kesselhaus', 'geld', 'einkauf', 'auto'];
  // Platzhalter (Design: Projektinhaber) – Ladebilder des Anfangs und Hinweise des Einstiegs
  const TEXT = {
    knast: '[Ladebild Knast]', anwalt: '[Anwalt: holt dich heraus]', schluessel: '[Schlüssel zum Kesselhaus vom anonymen Wohltäter]', unterwegs: '[Hinweis: zum Kesselhaus]',
    kesselhaus: '[Hinweis: geh zum Kesselhaus]', geld: '[Hinweis: verdien das erste Geld]', einkauf: '[Hinweis: kauf etwas ein]', auto: '[Hinweis: besorg dir ein Auto]',
  };
  const ZWECK = { bett: s => s.id === 'wohnen_bett', schrank: s => s.id === 'wohnen_frei', lager: s => s.zweck === 'lager' };   // W-K1-4: Schrank auf der freien Stellfläche
  const zahl = v => typeof v === 'number' && isFinite(v);
  const ganz0 = v => Number.isInteger(v) && v >= 0;
  const J = x => JSON.stringify(x);
  function im_vieleck(P, x, y) { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
  const mitte = p => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };

  class Basis {
    constructor(o) {
      this.T = o.T; const D = o.daten || {}; this.R = Object.assign({}, REGELN, o.regeln || {});
      const raum = ((D.innen && D.innen.raeume) || []).find(r => r.id === 'kesselhaus');
      if (!raum) throw new Error('Basis: kein Raum kesselhaus in D.innen');
      this.umriss = raum.umriss; this.ebenen = new Map(raum.ebenen.map(e => [e.n, e.y]));
      this.flaechen = raum.stellflaechen.map(s => { const m = mitte(s.p); return { id: s.id, zweck: s.zweck, ebene: s.ebene, x: m[0], y: m[1], h: this.ebenen.get(s.ebene) }; });
      const tu = raum.tueren.find(t => t.id === 'tuer_hof') || raum.tueren[0]; this.tuer = { x: tu.aussen.x, y: tu.aussen.z };
      const st = (D.orte || []).find(q => /\(Start\)/.test(q.n)); this.start = st ? { x: st.x, y: st.z, blick: st.blick || 0 } : null;
      this.tueren_laeden = ((D.k3w && D.k3w.laeden) || []).map(l => l.tuer || [l.x, l.y]);
      this.anfang = null;                                     // null = kein neues Spiel (Sprungpunkt, Probe)
      this.einstieg = { aktiv: false, erledigt: [] };
      this.lag = { waffen: [], ware: {}, mun: {} };   // K1b: Munition der eingelagerten Waffe reist mit ins Lager (schuss.js löscht sonst die Munition nicht besessener Waffen)
      this.kleider_ = [];
      this.welt = null; this.runde = 0; this.g_nr = 0;
      this.z = { geschlafen: 0, gespeichert: 0, umgezogen: 0, eingelagert: 0, geholt: 0 };
    }
    verbinde(welt) { this.welt = welt; this._merke_kleidung(); }
    nein(grund) { return { ok: false, grund }; }
    sp() { return this.T.W.spieler; }
    // ---------- Ort ----------
    drin(p) { const s = p || this.sp(); return !!s && im_vieleck(this.umriss, s.x, s.y); }
    orte(art) { const f = ZWECK[art.replace(/^kh_/, '')]; return f ? this.flaechen.filter(f).map(s => ({ id: s.id, pk: [[s.x, s.y]] })) : []; }
    stelle(zweck) {
      const f = ZWECK[zweck], s = this.sp(); if (!f || !this.drin()) return null; let b = null, bd = Infinity;
      for (const q of this.flaechen) {
        if (!f(q)) continue; if (zahl(s.h) && Math.abs(s.h - q.h) > this.R.ebene_m) continue;
        const d = Math.hypot(q.x - s.x, q.y - s.y); if (d <= this.R.nah_m + 1e-9 && (d < bd - 1e-9 || (Math.abs(d - bd) <= 1e-9 && q.id < b.id))) { bd = d; b = q; }
      }
      return b ? { id: b.id, x: b.x, y: b.y, d: bd } : null;
    }
    // ---------- Anfang ----------
    neues_spiel() {
      this.anfang = 'knast'; this.einstieg = { aktiv: true, erledigt: [] };
      return { ok: true, text: TEXT.knast };
    }
    weiter() {
      const i = ANFANG.indexOf(this.anfang); if (i < 0 || i >= 3) return this.nein('kein_schritt');   // aus „unterwegs“ nur durch Betreten
      this.anfang = ANFANG[i + 1];
      if (this.anfang === 'unterwegs') {
        // W-K1-1: das Startgeld geht als Honorar an den Anwalt (verlässt die Stadt) – „hat kein Geld“
        const G = this.T.G, B = G && G.stand('sp:bar'); if (B && B.s + B.w > 0) G.vernichte('sp:bar', B.s + B.w, 'auswaerts', { wie: 'schwarz_zuerst' });
        if (this.start) { const s = this.sp(); s.x = this.start.x; s.y = this.start.y; s.blick = this.start.blick; }
      }
      return { ok: true, anfang: this.anfang, text: TEXT[this.anfang] };
    }
    text() { return this.anfang && TEXT[this.anfang] ? TEXT[this.anfang] : null; }
    ziel() { return this.anfang === 'unterwegs' ? { x: this.tuer.x, y: this.tuer.y, text: '[Kesselhaus]' } : null; }
    // ---------- Unterschlupf ----------
    _frei() { const T = this.T; if (T.Q && T.Q.gewahrsam) return 'gewahrsam'; if ((T.P && T.P.fahndung && T.P.fahndung.stufe) > 0) return 'gesucht'; if (T.auto) return 'im_auto'; return null; }
    speichern() {
      if (!this.stelle('bett')) return this.nein('kein_bett'); const T = this.T; if (!T.Sp) return this.nein('kern_fehlt');
      const r = T.Sp.speichere(); if (r && r.ok) this.z.gespeichert++; return r;
    }
    schlafen() {
      const g = this._frei(); if (g) return this.nein(g); if (!this.stelle('bett')) return this.nein('kein_bett');
      const T = this.T, W = T.W, t0 = W.uhr.t;
      if (T.sprung) T.sprung();                              // wie Taxi und Mitfahren: Verkehr und Läufer aus der Blase, sie entstehen neu
      // MH-M Ü2: über die Zeitsprung-Regel des Fundaments (ein Schritt darin: die Kerne rechnen die Zeit nach, Wirtschaft Minute für Minute)
      if (typeof W.springe === 'function') W.springe(this.R.schlaf_s); else { W.uhr.t = t0 + this.R.schlaf_s; W.schritt(); }
      this.z.geschlafen++; if (W.ereignisse) W.ereignisse.melde('basis_geschlafen', { x: this.sp().x, y: this.sp().y, reichweite: 0, dauer: 60, von: 'spieler', daten: { von: t0, bis: W.uhr.t } });
      return { ok: true, von: t0, bis: W.uhr.t };
    }
    // ---------- Kleiderschrank (Kleidung als Daten) ----------
    _merke_kleidung() { const Q = this.T.Q; if (Q && typeof Q.kleidung === 'string' && Q.kleidung !== 'uniform' && !this.kleider_.includes(Q.kleidung)) this.kleider_.push(Q.kleidung); }
    kleider() { this._merke_kleidung(); return this.kleider_.slice(); }
    anziehen(k) {
      const g = this._frei(); if (g) return this.nein(g); if (!this.stelle('schrank')) return this.nein('kein_schrank');
      const Q = this.T.Q; if (!Q) return this.nein('kern_fehlt'); this._merke_kleidung();
      if (!this.kleider_.includes(k)) return this.nein('nicht_im_schrank'); if (Q.kleidung === k) return this.nein('schon_an');
      // wie Polizei II umziehen() im Unterschlupf: andere Kleidung, eigene Kleidung (Zeugen beschreiben die alte)
      Q.kleidung = k; Q.eigene = k; if (Q.z) Q.z.umgezogen = (Q.z.umgezogen || 0) + 1; this.z.umgezogen++;
      return { ok: true, kleidung: k };
    }
    // ---------- Lager ----------
    lager() { return JSON.parse(J(this.lag)); }
    _lager_ok() { const g = this._frei(); if (g) return g; return this.stelle('lager') ? null : 'kein_lager'; }
    _waffen() { const Q = this.T.Q; return Q && Q.inventar && Array.isArray(Q.inventar.waffen) ? Q.inventar.waffen : null; }
    lege_waffe(w) {
      const g = this._lager_ok(); if (g) return this.nein(g); const I = this._waffen(); if (!I) return this.nein('kern_fehlt');
      const i = I.indexOf(w); if (i < 0) return this.nein('hat_nicht'); if (this.lag.waffen.includes(w)) return this.nein('schon_im_lager');   // K1b (zweiter Prüfer, Befund 7): je Waffe ein Platz
      I.splice(i, 1); this.lag.waffen.push(w); this.z.eingelagert++;
      const T = this.T; if (T.Sw && T.Sw.waffe === w) { T.Sw.waffe = null; if (T.Sw.lade_ab) T.Sw.lade_ab(); } if (T.K && T.K.waffe === w) T.K.waffe = 'faust';
      if (T.Sw && T.Sw.mun && T.Sw.mun.has(w)) { const M = T.Sw.mun.get(w); this.lag.mun[w] = { mag: M.mag, vorrat: M.vorrat }; T.Sw.mun.delete(w); }   // K1b (Befund 1)
      return { ok: true, waffe: w };
    }
    hole_waffe(w) {
      const g = this._lager_ok(); if (g) return this.nein(g); const I = this._waffen(); if (!I) return this.nein('kern_fehlt');
      const i = this.lag.waffen.indexOf(w); if (i < 0) return this.nein('nicht_da'); if (I.includes(w)) return this.nein('hat_schon');
      this.lag.waffen.splice(i, 1); I.push(w); this.z.geholt++;
      const M = this.lag.mun[w]; delete this.lag.mun[w]; const Sw = this.T.Sw; if (M && Sw && Sw.mun) { const A = Sw.mun.get(w); if (A) { A.mag += M.mag; A.vorrat += M.vorrat; } else Sw.mun.set(w, { mag: M.mag, vorrat: M.vorrat }); }
      return { ok: true, waffe: w };
    }
    _ware_im_lager() { let n = 0; for (const k in this.lag.ware) n += this.lag.ware[k]; return n; }
    lege_ware(sorte, n) {
      const g = this._lager_ok(); if (g) return this.nein(g); const Wa = this.T.Wa; if (!Wa) return this.nein('kern_fehlt');
      if (!Wa.sorte(sorte)) return this.nein('unbekannt'); if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge');
      if (!(Wa.tasche[sorte] >= n)) return this.nein('hat_nicht'); if (this._ware_im_lager() + n > this.R.ware_max) return this.nein('lager_voll');
      Wa.tasche[sorte] -= n; this.lag.ware[sorte] = (this.lag.ware[sorte] || 0) + n; this.z.eingelagert++; return { ok: true, sorte, n };
    }
    hole_ware(sorte, n) {
      const g = this._lager_ok(); if (g) return this.nein(g); const Wa = this.T.Wa; if (!Wa) return this.nein('kern_fehlt');
      if (!Wa.sorte(sorte)) return this.nein('unbekannt'); if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge');
      if (!((this.lag.ware[sorte] || 0) >= n)) return this.nein('nicht_da'); if (Wa.in_tasche() + n > Wa.R.tasche_max) return this.nein('tasche_voll');
      this.lag.ware[sorte] -= n; if (!this.lag.ware[sorte]) delete this.lag.ware[sorte]; Wa.tasche[sorte] += n; this.z.geholt++; return { ok: true, sorte, n };
    }
    // ---------- Einstieg ----------
    hinweis() {
      const E = this.einstieg; if (!E.aktiv) return null; const id = EINSTIEG.find(x => !E.erledigt.includes(x)); return id ? { id, text: TEXT[id] } : null;
    }
    einstieg_erledigt() { return this.einstieg.erledigt.slice(); }
    _erledige(id) { this.einstieg.erledigt.push(id); if (this.welt && this.welt.ereignisse) this.welt.ereignisse.melde('basis_einstieg', { x: this.sp().x, y: this.sp().y, reichweite: 0, dauer: 60, von: 'spieler', daten: { schritt: id } }); }
    _nah_laden() { const s = this.sp(), r = this.R.einkauf_m; for (const t of this.tueren_laeden) if (Math.hypot(t[0] - s.x, t[1] - s.y) <= r) return true; return false; }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++;
      if (this.anfang === 'unterwegs' && this.drin()) { this.anfang = 'angekommen'; welt.ereignisse.melde('basis_angekommen', { x: this.sp().x, y: this.sp().y, reichweite: 0, dauer: 60, von: 'spieler', daten: {} }); }
      // Geld-Meldungen seit dem letzten Blick (Bargeld des Spielers): je Runde lesen, damit der Ort des Kaufs stimmt
      const G = this.T.G; let plus = false, minus = false;
      if (G && G.meldungen) { for (const m of G.meldungen) if (m.nr > this.g_nr) { this.g_nr = m.nr; if (m.topf === 'sp:bar') { if (m.delta > 0) plus = true; else if (m.delta < 0) minus = true; } } }
      const E = this.einstieg; if (!E.aktiv) return;
      const h = this.hinweis(); if (!h) { E.aktiv = false; return; }
      if (h.id === 'kesselhaus' && this.anfang === 'angekommen') this._erledige('kesselhaus');
      else if (h.id === 'geld' && plus) this._erledige('geld');
      else if (h.id === 'einkauf' && minus && this._nah_laden()) this._erledige('einkauf');
      else if (h.id === 'auto' && this.T.auto) this._erledige('auto');
      if (this.runde % this.R.takt === 0) this._merke_kleidung();
    }
    // ---------- Zustand (Seite des Menüs, Übertragung) ----------
    zustand_lies() { return { anfang: this.anfang, einstieg: { aktiv: this.einstieg.aktiv, erledigt: this.einstieg.erledigt.slice() }, lager: this.lager(), kleider: this.kleider_.slice() }; }
    // MH-M Ü1: Prüfen ohne Schreiben (spielstand.js prüft jeden Teil, bevor es schreibt)
    zustand_pruefe(d) {
      return (() => {
        if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
        if (!(d.anfang === null || ANFANG.includes(d.anfang))) return false;
        const E = d.einstieg; if (!E || typeof E.aktiv !== 'boolean' || !Array.isArray(E.erledigt) || !E.erledigt.every((x, i) => x === EINSTIEG[i])) return false;
        const L = d.lager; if (!L || !Array.isArray(L.waffen) || !L.ware || typeof L.ware !== 'object' || Array.isArray(L.ware)) return false;
        if (new Set(L.waffen).size !== L.waffen.length) return false;
        if (L.mun !== undefined && (!L.mun || typeof L.mun !== 'object' || Array.isArray(L.mun) || !Object.entries(L.mun).every(([w, m]) => L.waffen.includes(w) && m && ganz0(m.mag) && ganz0(m.vorrat)))) return false;   // K1b: Munition nur zu Waffen im Lager
        const Sw = this.T.Sw, K = this.T.K; if (!L.waffen.every(w => typeof w === 'string' && ((Sw && Sw.kennt(w)) || (K && K.kennt && K.kennt(w))))) return false;
        let n = 0; for (const [k, v] of Object.entries(L.ware)) { if (!(this.T.Wa && this.T.Wa.sorte(k)) || !ganz0(v)) return false; n += v; } if (n > this.R.ware_max) return false;
        if (!Array.isArray(d.kleider) || !d.kleider.every(k => typeof k === 'string')) return false;
        return true;
      })();
    }
    zustand_schreibe(d) {
      const gut = this.zustand_pruefe(d);
      if (!gut) return this.nein('kaputt');
      this.anfang = d.anfang; this.einstieg = { aktiv: d.einstieg.aktiv, erledigt: d.einstieg.erledigt.slice() };
      this.lag = { waffen: d.lager.waffen.slice(), ware: Object.assign({}, d.lager.ware), mun: JSON.parse(J(d.lager.mun || {})) }; for (const k of Object.keys(this.lag.ware)) if (!this.lag.ware[k]) delete this.lag.ware[k];
      this.kleider_ = d.kleider.slice(); return { ok: true };
    }
    zustand() { return [ANFANG.indexOf(this.anfang), this.einstieg.erledigt.length, this.einstieg.aktiv ? 1 : 0, this.lag.waffen.length, this._ware_im_lager(), this.kleider_.length, this.z.geschlafen, this.z.eingelagert, this.z.geholt]; }
    pruefe() {
      const I = this._waffen() || [];
      return { waffe_doppelt: this.lag.waffen.filter(w => I.includes(w)).length + (this.lag.waffen.length - new Set(this.lag.waffen).size), lager_ueber: this._ware_im_lager() > this.R.ware_max ? 1 : 0 };
    }
  }

  const Basis3 = { Basis, REGELN, ANFANG, EINSTIEG, TEXT };
  if (typeof module !== 'undefined' && module.exports) module.exports = Basis3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Basis3 = Basis3; }
})(typeof window !== 'undefined' ? window : globalThis);
