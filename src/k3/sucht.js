// THE BLOCK – Sucht und Nüchternheit, Teil A10a: Rauchen, Verlangen, Entzug, Entwöhnung, Nichtraucher (Ausbau-Läufe der Spur A „Geld und Aufstieg“; Bauzettel docs/plan/bauzettel-sucht-ab.md).
// Fassung 1 (Lauf 12, 29.11.2026, Auftrag 2026-11-29-0602-ausbau-a), geschrieben nach der Prüfung test/k3-sucht.cjs (F73; Ausgangswert „Kern fehlt“).
// „Man ist Raucher, und muss auch Rauchen um entspannt zu bleiben … Man kann aber wenn man will komplett sober werden“ (Projektinhaber, 12.11.2026, ideen.md). Die Lage hängt nur an der
// Spielzeit seit der letzten Kippe (eine reine Funktion – hält über jeden Zeitsprung, LA7). Kippen kauft man in Läden der Wirtschaft (Bargeld in die Kasse, wie jeder Kauf).
// Die Wirkung (Ruhe, Puste) sind Zahlen für spätere Kerne (Motor, Kampf); hier wirkt sie noch nirgends. Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (wahlen-a.md).
// Kein Zufall, kein Code aus alt/. Namen der Stufen sind Platzhalter.
(function (wurzel) {
  'use strict';
  const H = 3600, TAG = 86400;
  const REGELN = {
    schachtel_pf: 500, stueck: 19,     // daten/preise.json kippen 5 DM; 19er-Schachtel der 90er (A)
    arten: ['kiosk', 'spaeti', 'tankstelle', 'supermarkt', 'discounter', 'kaufhalle', 'kneipe', 'hafenkneipe'],   // wer Kippen verkauft (Kneipen: Automat) (A)
    nah_m: 8,                // so nah an Tür oder Mitte (wie A3, A8)
    max: 40,                 // höchstens zwei Schachteln dabei (A)
    start_kippen: 5, start_vor_s: H,   // Spielstart: 5 Kippen, die letzte vor 1 Spielstunde (A)
    kippe_s: 300,            // eine Kippe dauert 5 Spielminuten
    verlangen_s: 2 * H, entzug1_s: 4 * H, entzug2_s: 8 * H,            // als Raucher nach so langer Zeit ohne Kippe (A)
    entwoehnung_s: TAG, ew2_tage: 3, ew1_tage: 10, ewv_tage: 21,      // nach 24 Stunden Entwöhnung: Entzug 2 bis Tag 3, Entzug 1 bis Tag 10, Verlangen bis Tag 21
    nichtraucher_s: 22 * TAG,                                         // danach Nichtraucher (24 Stunden + 21 Tage)
    ruhe: { ruhig: 1, verlangen: 0.9, entzug1: 0.8, entzug2: 0.6 },   // Platzhalter für Motor und Kampf (A)
    puste: { raucher: 0.9, entwoehnung: 0.95, nichtraucher: 1.15 },   // „krasse Vorteile“ der Nüchternheit (A)
    ereignis_m: 5
  };
  // Lage nach so viel Spielzeit seit der letzten Kippe
  function lage_nach(s, R = REGELN) {
    if (s < R.entwoehnung_s) return { stufe: 'raucher', zustand: s >= R.entzug2_s ? 'entzug2' : s >= R.entzug1_s ? 'entzug1' : s >= R.verlangen_s ? 'verlangen' : 'ruhig' };
    if (s >= R.nichtraucher_s) return { stufe: 'nichtraucher', zustand: 'ruhig' };
    const d = (s - R.entwoehnung_s) / TAG;
    return { stufe: 'entwoehnung', zustand: d < R.ew2_tage ? 'entzug2' : d < R.ew1_tage ? 'entzug1' : 'verlangen' };
  }
  const STUFE = { raucher: 1, entwoehnung: 2, nichtraucher: 3 }, ZUSTAND = { ruhig: 0, verlangen: 1, entzug1: 2, entzug2: 3 };

  class Sucht {
    // o: wirtschaft, geld, betriebe (optional: Stand), laeden (art/karte3/wirtschaft.json – Türen), gewahrsam () → ja/nein, unterwegs () → ja/nein (Fahrgast), regeln
    constructor(o) {
      if (!o || !o.geld || !o.wirtschaft) throw new Error('Sucht braucht geld und wirtschaft');
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false);
      this.tuer = new Map(((o.laeden && o.laeden.laeden) || []).map(l => [l.id, l.tuer || null]));
      this.kippen = this.R.start_kippen; this.letzte = null; this.welt = null;
      this.z = { gekauft: 0, kauf_pf: 0, geraucht: 0, ereignisse: 0 };
    }
    verbinde(welt) { this.welt = welt; if (this.letzte === null) this.letzte = welt.uhr.t - this.R.start_vor_s; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    raucht() { return this.letzte !== null && this.jetzt() < this.letzte + this.R.kippe_s; }
    lage() { const s = this.jetzt() - (this.letzte ?? this.jetzt() - this.R.start_vor_s); return Object.assign(lage_nach(s, this.R), { seit_s: s }); }
    wirkung() { const L = this.lage(); return { ruhe: this.R.ruhe[L.zustand], puste: this.R.puste[L.stufe] }; }
    _abstand(L) { const p = this._sp(); if (!p) return Infinity; const t = this.tuer.get(L.id); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), t ? Math.hypot(t[0] - p.x, t[1] - p.y) : Infinity); }
    _zu(L) { const s = this.b && this.b.S.get(L.id); if (s && s.stand !== 'offen') return true; const t = this.jetzt(), tag = Math.floor(t / TAG); return !this.w.offen(L, tag, (t - tag * TAG) / 60); }
    kaufe(id) {
      const L = this.w.laeden.get(id); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!this.R.arten.includes(L.art)) return this._nein('keine_kippen_hier');
      if (this._zu(L)) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      if (this.kippen + this.R.stueck > this.R.max) return this._nein('voll');
      if (!this.g.bezahle(L.kasse, this.R.schachtel_pf, { grund: 'kippen' })) return this._nein('kein_geld');
      this.kippen += this.R.stueck; this.z.gekauft++; this.z.kauf_pf += this.R.schachtel_pf;
      return { ok: true, laden: id, pf: this.R.schachtel_pf, kippen: this.kippen };
    }
    rauche() {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (this.kippen < 1) return this._nein('keine_kippe');
      if (this.raucht()) return this._nein('raucht_schon');
      const vorher = this.lage(); this.kippen--; this.letzte = this.jetzt(); this.z.geraucht++;
      const p = this._sp() || { x: 0, y: 0 };
      if (this.welt) { this.z.ereignisse++; this.welt.ereignisse.melde('rauchen', { x: p.x, y: p.y, reichweite: this.R.ereignis_m, dauer: this.R.kippe_s, von: 'sucht', daten: { vorher: vorher.stufe } }); }
      return { ok: true, vorher: vorher.stufe, kippen: this.kippen };
    }
    // ---------- fester Schritt: nichts zu tun – die Lage ist eine reine Funktion der Zeit ----------
    schritt(dt, welt) { this.welt = welt; if (this.letzte === null) this.letzte = welt.uhr.t - this.R.start_vor_s; }
    pruefe() { return { kippen: this.kippen < 0 || this.kippen > this.R.max || !Number.isInteger(this.kippen) ? 1 : 0 }; }
    zustand() { const L = this.lage(); return [...Object.values(this.z), this.kippen, this.letzte === null ? -1 : this.letzte, STUFE[L.stufe], ZUSTAND[L.zustand]]; }
  }
  const SU = { Sucht, REGELN, lage_nach };
  if (typeof module !== 'undefined' && module.exports) module.exports = SU; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Sucht3: SU });
})(typeof window !== 'undefined' ? window : globalThis);
