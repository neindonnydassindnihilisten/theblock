// THE BLOCK – Beutel-Kern: Inventar in vier Reitern und Hörer der Telefonzelle (Strang M, Paket U3b; Auftrag 2026-12-09-1418-u3b; Bauzettel docs/plan/bauzettel-beutel-mh.md).
// Geschrieben nach der Prüfung test/k3-beutel.cjs (Ausgangswert „Kern fehlt“, art/karte3/beutel-ausgangswert.txt).
// Quellen: erfahrungen.md 15 „Beutel in Reitern (Waffen, Währung, Sammlung, Stand), Klick rüstet aus“; mechaniken-plan.md Paket U „Telefon/Telefonzelle, Inventar“;
// Entscheidung 09.12., 00:35 Armbanduhr statt Handy (darum Telefon = Telefonzelle); telefon.js Fassung 3 (Kontrolle am Ziel erst ab dem Abholen sichtbar).
// Der Kern liest nur (keine Buchung, kein Aufruf mit Wirkung): was ein Klick tut, ist eine Handlung der Aktionsschicht (src/k3/aktionen.js), die die Schicht ausführt.
// Simulation und Darstellung getrennt (mehrspieler.md Regel 1): ohne Seite, ohne Rechneruhr, ohne Zufall; Bedienung als Automat mit Zustand als JSON.
// Zahlen und Regeln: entschieden nach Vorschlag, 09.–11.12., kippbar (W-U3b-…).
(function (wurzel) {
  'use strict';
  const R = { hoer_m: 25 };                                     // W-U3b-5: Hörweite eines klingelnden Telefons
  const REITER = ['waffen', 'waehrung', 'sammlung', 'stand'];   // erfahrungen.md 15
  const keys = o => (o ? Object.keys(o) : []);
  const zahl = v => (typeof v === 'number' && isFinite(v) ? v : 0);

  // ---------- Waffen (W-U3b-3: Faust, Nahkampf, Schuss, Wurf, je in der Reihenfolge der Kerne) ----------
  function hand(T) { const sw = T.Sw && T.Sw.hand ? T.Sw.hand() : null; if (sw) return sw; const wf = T.Wf && T.Wf.hand ? T.Wf.hand() : null; if (wf) return wf; return T.K && T.K.hand ? T.K.hand() : 'faust'; }
  function waffen(T) {
    const h = hand(T), L = [], dazu = (w, art, mehr) => L.push(Object.assign({ w, art, hand: w === h, klick: w === h ? null : { h: 'waffe_waehlen', arg: w } }, mehr || {}));
    dazu('faust', 'nah');
    if (T.K && T.K.R) for (const w of keys(T.K.R.waffen)) if (w !== 'faust' && T.K.besitzt(w)) dazu(w, 'nah');
    if (T.Sw && T.Sw.R) for (const w of keys(T.Sw.R.waffen)) if (T.Sw.besitzt(w)) { const m = T.Sw.munition(w) || {}; dazu(w, 'schuss', { mag: zahl(m.mag), vorrat: zahl(m.vorrat) }); }
    if (T.Wf && T.Wf.R) for (const w of keys(T.Wf.R.waffen)) if (T.Wf.besitzt(w)) dazu(w, 'wurf', { stueck: T.Wf.stueck(w) });
    return L;
  }
  // ---------- Währung = Portemonnaie (Bargeld; das Konto gehört nicht hinein, W-U3b-4) ----------
  function waehrung(T) { const q = T.G && T.G.stand ? T.G.stand('sp:bar') : null; return q ? { bar_pf: zahl(q.s) + zahl(q.w), s: zahl(q.s), w: zahl(q.w) } : null; }
  // ---------- Sammlung (W-U3b-4): was man trägt und nicht Waffe oder Geld ist, dazu gesammelte Tonträger ----------
  function sammlung(T) {
    const L = [], I = T.I;
    if (I) {
      for (const x of I.getragen || []) {
        if (x.d === 'beute') { L.push({ art: 'beute', d: 'beute', kg: x.kg, wert_pf: x.wert_pf }); continue; }
        const e = { art: 'ausruestung', d: x.d, kg: I.DI && I.DI[x.d] ? I.DI[x.d].kg : null };
        if (x.d === 'sturmhaube') { e.auf = !!I.auf; e.klick = { h: I.auf ? 'sturmhaube_ab' : 'sturmhaube_auf', arg: undefined }; }
        L.push(e);
      }
      if (I.tasche) L.push({ art: 'tasche', d: 'tasche', kg: I.DI && I.DI.tasche ? I.DI.tasche.kg : null });
    }
    if (T.Wa && T.Wa.tasche) for (const s of keys(T.Wa.tasche)) if (T.Wa.tasche[s] > 0) L.push({ art: 'ware', sorte: s, n: T.Wa.tasche[s] });
    if (T.Fd && T.Fd.tasche) for (const s of T.Fd.tasche) L.push({ art: 'fund', fund: s.art, wert_pf: s.wert_pf, nr: s.nr || null });
    if (T.Kk && T.Kk.beutel > 0) L.push({ art: 'pfand', n: T.Kk.beutel });
    if (T.Fd && T.Fd.sammlung) L.push({ art: 'tontraeger_sammlung', n: T.Fd.sammlung.size, von: T.Fd.R ? T.Fd.R.ton_nr : null });
    return L;
  }
  // ---------- Stand ----------
  function stand(T) {
    const I = T.I, L = T.L;
    return { plaetze: I ? I.plaetze() : 0, belegt: I ? I.belegt() : 0, kg: I ? I.gewicht() : 0, max_kg: I ? I.R.max_kg : 0, tempo_proz: I ? Math.round(I.tempo_faktor() * 100) : 100,
      tasche: I ? !!I.tasche : false, vermummt: I ? !!I.vermummt() : false, sichtbar: I ? I.sichtbar() : [],
      leben: L ? zahl(L.leben) : 100, leben_max: L && L.R ? zahl(L.R.leben_max) || 100 : 100 };
  }
  function lies(T) { return { waffen: waffen(T), waehrung: waehrung(T), sammlung: sammlung(T), stand: stand(T) }; }
  // Einträge eines Reiters, die man wählen kann (Waffen, Sammlung); Währung und Stand sind nur zum Lesen
  const eintraege = (bild, reiter) => (reiter === 'waffen' ? bild.waffen : reiter === 'sammlung' ? bild.sammlung : []);

  // ---------- Hörer der Telefonzelle ----------
  function hoerer(T) {
    const Tf = T.Tf; if (!Tf) return null;
    const zl = Tf.zuletzt ? { nr: Tf.zuletzt.nr, art: Tf.zuletzt.art, ok: !!Tf.zuletzt.ok, grund: Tf.zuletzt.grund || null, lohn_pf: zahl(Tf.zuletzt.lohn_pf) } : null;
    const X = Tf.auftrag, t = T.W && T.W.uhr ? T.W.uhr.t : 0;
    if (X) {
      const b = X.phase !== 'abholen', P = b ? X.b : X.a;
      return { zustand: 'auftrag', nr: X.nr, art: X.art, stufe: X.stufe, phase: X.phase, lohn_pf: X.lohn_pf,
        rest_s: Math.max(0, (X.bis_t - t) / (X.tempo || 1)),            // W-U3b-6: echte Sekunden (der Kern setzt die Frist × Tempo beim Annehmen)
        ziel: { x: P.x, y: P.y, wo: b ? 'b' : 'a' }, kontrolle: b && !!X.kontrolle && sieht(T, X.b, Tf.R.kontrolle_m), zuletzt: zl };
      // Kontrolle wie im Kern: ab dem Abholen, und nur, wer sie sehen kann – das Ereignis auftrag_kontrolle reicht kontrolle_m (30 m) um das Ziel (telefon.js Fassung 3; zweiter Prüfer U3b, Befund 1)
    }
    const A = Tf.angebot;
    if (A) return { zustand: 'angebot', zelle: A.zelle, art: A.art, stufe: A.stufe, lohn_pf: A.lohn_pf, frist_s: A.frist_s, a: { x: A.a.x, y: A.a.y }, b: { x: A.b.x, y: A.b.y }, zuletzt: zl };   // ohne kontrolle
    const s = T.W && T.W.spieler; let best = null;
    if (s) for (const z of klingeln_jetzt(Tf, t)) { const d = Math.hypot(z.x - s.x, z.y - s.y); if (d <= R.hoer_m + 1e-9 && (!best || d < best.d || (d === best.d && z.id < best.zelle))) best = { zelle: z.id, d, x: z.x, y: z.y }; }
    return best ? Object.assign({ zustand: 'klingelt', fenster: Tf.f, zuletzt: zl }, best) : { zustand: 'still', zuletzt: zl };
  }
  const sieht = (T, P, r) => { const s = T.W && T.W.spieler; return !!s && Math.hypot(P.x - s.x, P.y - s.y) <= r + 1e-9; };
  // klingelnde Zellen ohne Nebenwirkung (zweiter Prüfer U3b, Befund 2): Tf.klingelnde() führt das Zeitfenster nach (_fenster); hier nur lesen –
  // ist das Fenster des Kerns nicht das der Uhr, hat der Kern noch nicht nachgeführt, und es klingelt bis zu seinem nächsten Schritt nichts
  function klingeln_jetzt(Tf, t) {
    if (Tf.auftrag || Tf.f === null || Math.floor(t / Tf.R.fenster_s) !== Tf.f || Tf.pause_f === Tf.f) return [];
    const L = []; for (const id of Tf.kl.values()) { const z = Tf.zid.get(id); if (z) L.push({ id, x: z.x, y: z.y }); }
    return L.sort((a, b) => a.id - b.id);
  }
  // Ziel des laufenden Auftrags für Stadtplan und Minikarte (Namen Platzhalter)
  function ziel(T) {
    const X = T.Tf && T.Tf.auftrag; if (!X) return null;
    const b = X.phase !== 'abholen', P = b ? X.b : X.a;
    return { x: P.x, y: P.y, wo: b ? 'b' : 'a', nr: X.nr, name: b ? '[Auftrag: abgeben]' : '[Auftrag: abholen]' };
  }

  // ---------- Bedienung (W-U3b-2) ----------
  const LINKS = new Set(['ArrowLeft', 'KeyA']), RECHTS = new Set(['ArrowRight', 'KeyD']), HOCH = new Set(['ArrowUp', 'KeyW']), RUNTER = new Set(['ArrowDown', 'KeyS']), LOS = new Set(['Enter', 'KeyE', 'Space']);
  class Beutel {
    constructor() { this.z = Beutel.leer(); }
    static leer() { return { offen: false, reiter: 'waffen', wahl: 0 }; }
    zustand() { return Object.assign({}, this.z); }
    setze_zustand(j) { const z = Object.assign(Beutel.leer(), j || {}); if (!REITER.includes(z.reiter)) z.reiter = 'waffen'; z.offen = !!z.offen; z.wahl = Math.max(0, Math.floor(zahl(z.wahl))); this.z = z; }
    _begrenze(bild) { const n = eintraege(bild, this.z.reiter).length; this.z.wahl = n ? Math.max(0, Math.min(n - 1, this.z.wahl)) : 0; }
    _los(bild) { const E = eintraege(bild, this.z.reiter)[this.z.wahl]; return E && E.klick ? { aktion: 'klick', klick: E.klick } : { aktion: 'nichts' }; }
    // Taste (Code der Grundbelegung); Rückgabe null = nicht verbraucht (geht an das Spiel), sonst { aktion }
    taste(code, bild) {
      const z = this.z;
      if (!z.offen) { if (code === 'Tab') { z.offen = true; this._begrenze(bild); return { aktion: 'auf' }; } return null; }
      if (code === 'Tab' || code === 'Escape') { z.offen = false; return { aktion: 'zu' }; }
      const i = REITER.indexOf(z.reiter);
      if (LINKS.has(code) || RECHTS.has(code)) { z.reiter = REITER[(i + (RECHTS.has(code) ? 1 : REITER.length - 1)) % REITER.length]; z.wahl = 0; return { aktion: 'reiter' }; }
      if (HOCH.has(code) || RUNTER.has(code)) { z.wahl += RUNTER.has(code) ? 1 : -1; this._begrenze(bild); return { aktion: 'wahl' }; }
      if (LOS.has(code)) { this._begrenze(bild); return this._los(bild); }
      return { aktion: 'nichts' };   // offen: jede Taste gehört dem Beutel
    }
    // Maus: Reiter wählen (i = null) oder Eintrag i des Reiters anklicken
    klick(reiter, i, bild) {
      if (!this.z.offen || !REITER.includes(reiter)) return null;
      if (reiter !== this.z.reiter) { this.z.reiter = reiter; this.z.wahl = 0; }
      if (i == null) return { aktion: 'reiter' };
      const n = eintraege(bild, reiter).length; if (!(i >= 0 && i < n)) return { aktion: 'nichts' };
      this.z.wahl = i; return this._los(bild);
    }
  }

  const Beutel3 = { R, REITER, lies, hand, eintraege, hoerer, ziel, Beutel };
  if (typeof module !== 'undefined' && module.exports) module.exports = Beutel3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Beutel3 = Beutel3; }
})(typeof window !== 'undefined' ? window : globalThis);
