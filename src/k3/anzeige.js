// THE BLOCK – Anzeige-Kern (HUD und Meldungen; Strang M, Paket U2; Auftrag 2026-12-09-1119-u2; Bauzettel docs/plan/bauzettel-anzeige-mh.md).
// Geschrieben nach der Prüfung test/k3-anzeige.cjs (Ausgangswert „Kern fehlt“, art/karte3/anzeige-ausgangswert.txt).
// Entscheidungen: Geld „blendet kurz ein, wenn sich etwas ändert; den Stand sieht man sonst nur beim Nachsehen im Portemonnaie“ (25.11.);
// Uhr als Armbanduhr der Figur, „Blick aufs Handgelenk, keine Daueranzeige“ (09.12., 00:35); HUD Fahndung, Leben, Waffe; Meldungen (Plan U).
// Simulation und Darstellung getrennt (mehrspieler.md Regel 1): der Kern kennt keine Seite und keine Uhr des Rechners; die Schicht
// (tools/karte3/anzeige_schicht.js) gibt die Anzeigezeit t in Sekunden und zeichnet das Bild, das schritt() liefert. Zahlen: entschieden nach Vorschlag, kippbar (W-U2-…).
(function (wurzel) {
  'use strict';
  const R = {
    geld_s: 4,          // Geld-Einblendung bis 4 s nach der letzten Änderung des Bargelds
    blick_s: 2.5,       // Blick (Uhr, Portemonnaie): solange gehalten, mindestens 2,5 s
    leben_s: 4,         // Leben: unter dem Höchstwert immer, sonst 4 s nach einer Änderung
    waffe_s: 4,         // Waffe: in der Hand immer, Faust 4 s nach einem Wechsel
    meld_max: 3, meld_s: 4, meld_max_s: 12,
    fahndung_max: 3
  };
  const T_FAHNDUNG = s => '[Fahndung: Stufe ' + s + ']', T_FAHNDUNG_ENDE = '[Fahndung vorbei]';   // Platzhalter (namen-stellen.json)
  const zahl = v => (typeof v === 'number' && isFinite(v) ? v : 0);

  // Zustand aus den Kernen (dieselben Namen wie aktionen_schicht.js / gesamt.js): G Geld, L Leben, P Polizei, Sw Schuss, Wf Wurf, K Nahkampf, W Welt
  function lies(T) {
    const q = T.G && T.G.stand ? T.G.stand('sp:bar') : null;
    let waffe = { art: 'faust', name: 'faust', mag: null, vorrat: null };
    const sw = T.Sw && T.Sw.hand ? T.Sw.hand() : null, wf = !sw && T.Wf && T.Wf.hand ? T.Wf.hand() : null, nk = !sw && !wf && T.K && T.K.hand ? T.K.hand() : 'faust';
    if (sw) { const m = T.Sw.munition(sw) || {}; waffe = { art: 'schuss', name: sw, mag: zahl(m.mag), vorrat: zahl(m.vorrat) }; }
    else if (wf) { const n = T.Wf.stueck ? T.Wf.stueck(wf) : null; waffe = { art: 'wurf', name: wf, mag: n == null ? null : zahl(n), vorrat: null }; }
    else if (nk && nk !== 'faust') waffe = { art: 'nah', name: nk, mag: null, vorrat: null };
    const W = T.W || {};
    return { bar: q ? { s: zahl(q.s), w: zahl(q.w) } : null, fahndung: T.P && T.P.fahndung ? zahl(T.P.fahndung.stufe) : 0,
      leben: T.L ? zahl(T.L.leben) : 100, leben_max: T.L && T.L.R ? zahl(T.L.R.leben_max) || 100 : 100, waffe,
      uhr_t: W.uhr ? zahl(W.uhr.t) : 0, wochentag: W.uhr ? zahl(W.uhr.wochentag) : 0, auto: null, lage: [] };
  }

  const hhmm = t => { const s = ((Math.floor(t) % 86400) + 86400) % 86400; return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0'); };

  class Anzeige {
    constructor(o = {}) { this.R = Object.assign({}, R, o.R || {}); this.z = Anzeige.leer(); }
    static leer() { return { erst: true, bar: null, geld_bis: -1, geld_diff: 0, fahndung: 0, leben: null, leben_bis: -1, waffe: null, waffe_bis: -1,
      blick: { uhr: { an: false, bis: -1 }, geld: { an: false, bis: -1 } }, meld: [], nr: 0 }; }
    blick(art, t, an) { const b = this.z.blick[art]; if (!b) return; if (an && !b.an) b.bis = t + this.R.blick_s; b.an = !!an; }
    melde(t, text, dauer) {
      if (text == null || text === '') return; text = String(text);
      const d = Math.min(this.R.meld_max_s, dauer > 0 ? dauer : this.R.meld_s), M = this.z.meld, alt = M.find(m => m.text === text);
      if (alt) { alt.n++; alt.bis = Math.max(alt.bis, t + d); return; }
      M.push({ nr: ++this.z.nr, text, n: 1, bis: t + d });
      while (M.length > this.R.meld_max) M.shift();
    }
    schritt(t, s) {
      const z = this.z, R = this.R, bar = s.bar ? s.bar.s + s.bar.w : null, w = s.waffe || { name: 'faust' }, wk = w.name;
      // Änderungen erkennen (der erste Schritt setzt nur den Ausgangsstand)
      if (!z.erst) {
        if (bar !== null && z.bar !== null && bar !== z.bar) { if (t > z.geld_bis) z.geld_diff = 0; z.geld_diff += bar - z.bar; z.geld_bis = t + R.geld_s; }
        if (s.fahndung > z.fahndung) this.melde(t, T_FAHNDUNG(s.fahndung)); else if (s.fahndung === 0 && z.fahndung > 0) this.melde(t, T_FAHNDUNG_ENDE);
        if (z.leben !== null && s.leben !== z.leben) z.leben_bis = t + R.leben_s;
        if (z.waffe !== null && wk !== z.waffe) z.waffe_bis = t + R.waffe_s;
      }
      z.erst = false; z.bar = bar; z.fahndung = s.fahndung; z.leben = s.leben; z.waffe = wk;
      z.meld = z.meld.filter(m => m.bis >= t);
      const sicht = b => b.an || t <= b.bis;
      return {
        geld: bar !== null && t <= z.geld_bis ? { stand_pf: bar, diff_pf: z.geld_diff } : null,
        portemonnaie: s.bar && sicht(z.blick.geld) ? { bar_pf: bar, s: s.bar.s, w: s.bar.w } : null,
        uhr: sicht(z.blick.uhr) ? { text: hhmm(s.uhr_t), tag: s.wochentag } : null,
        fahndung: s.fahndung > 0 ? { stufe: s.fahndung, max: R.fahndung_max } : null,
        leben: s.leben < s.leben_max || t <= z.leben_bis ? { wert: s.leben, max: s.leben_max, proz: Math.max(0, Math.min(100, Math.round(100 * s.leben / (s.leben_max || 100)))) } : null,
        waffe: wk !== 'faust' || t <= z.waffe_bis ? { art: w.art || 'faust', name: wk, mag: w.mag == null ? null : w.mag, vorrat: w.vorrat == null ? null : w.vorrat } : null,
        auto: s.auto || null, lage: s.lage || [],
        meldungen: z.meld.map(m => ({ nr: m.nr, text: m.text, n: m.n }))
      };
    }
    lies_zustand() { return JSON.parse(JSON.stringify(this.z)); }
    setze_zustand(j) { this.z = Object.assign(Anzeige.leer(), JSON.parse(JSON.stringify(j))); }
  }

  const Anzeige3 = { R, Anzeige, lies, hhmm };
  if (typeof module !== 'undefined' && module.exports) module.exports = Anzeige3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Anzeige3 = Anzeige3; }
})(typeof window !== 'undefined' ? window : globalThis);
