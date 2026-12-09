// THE BLOCK – Sucht und Nüchternheit, Teil A10a: Rauchen, Verlangen, Entzug, Entwöhnung, Nichtraucher (Ausbau-Läufe der Spur A „Geld und Aufstieg“; Bauzettel docs/plan/bauzettel-sucht-ab.md).
// Fassung 2 (Lauf 12, nach dem zweiten Prüfer: 17 Befunde, 8 von 18 Varianten grün): Kauf über die Wirtschaft (Ware „Schachtel Zigaretten“ mit Lager und Mangelpreis, nur wer sie führt),
// nur zu Fuß und draußen, nicht im eigenen Laden; Tage der Entwöhnung ab der letzten Kippe (Nichtraucher ab 21 Tagen); ein Nichtraucher wird erst mit der 3. Kippe in 7 Tagen wieder Raucher;
// zurückgestellte Uhr: die letzte Kippe liegt nie in der Zukunft.
// Fassung 1 (Lauf 12, 29.11.2026, Auftrag 2026-11-29-0602-ausbau-a), geschrieben nach der Prüfung test/k3-sucht.cjs (F73; Ausgangswert „Kern fehlt“).
// „Man ist Raucher, und muss auch Rauchen um entspannt zu bleiben … Man kann aber wenn man will komplett sober werden“ (Projektinhaber, 12.11.2026, ideen.md). Die Lage hängt nur an der
// Spielzeit seit der letzten Kippe, die zählt (eine reine Funktion – hält über jeden Zeitsprung, LA7). Kippen kauft man über die Wirtschaft (wirtschaft.js spieler_kauft).
// Die Wirkung (Ruhe, Puste) sind Zahlen für spätere Kerne (Motor, Kampf); hier wirkt sie noch nirgends. Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (wahlen-a.md).
// Kein Zufall, kein Code aus alt/. Namen der Stufen sind Platzhalter.
(function (wurzel) {
  'use strict';
  const H = 3600, TAG = 86400;
  const REGELN = {
    ware: 'Schachtel Zigaretten', stueck: 19,   // die Ware der Wirtschaft (daten/wirtschaft.json: Kiosk, Späti, Tankstelle; 5 DM wie preise.json); 19er-Schachtel der 90er (A)
    nah_m: 8,                // so nah an Tür oder Mitte (wie A3, A8)
    max: 40,                 // höchstens zwei Schachteln dabei (A)
    start_kippen: 5, start_vor_s: H,   // Spielstart: 5 Kippen, die letzte vor 1 Spielstunde (A)
    kippe_s: 300,            // eine Kippe dauert 5 Spielminuten
    verlangen_s: 2 * H, entzug1_s: 4 * H, entzug2_s: 8 * H,            // als Raucher nach so langer Zeit ohne Kippe (A)
    entwoehnung_s: TAG, ew2_tage: 3, ew1_tage: 10,                    // ab 24 Stunden Entwöhnung; Tage ab der letzten Kippe: Entzug 2 bis 3 Tage, Entzug 1 bis 10 Tage, dann Verlangen
    nichtraucher_s: 21 * TAG,                                         // Nichtraucher ab 21 Tagen ohne Kippe (Beschwerden 2–4 Wochen)
    rueckfall_n: 3, rueckfall_s: 7 * TAG,                             // ein Nichtraucher wird erst mit der 3. Kippe in 7 Tagen wieder Raucher (A)
    ruhe: { ruhig: 1, verlangen: 0.9, entzug1: 0.8, entzug2: 0.6 },   // Platzhalter für Motor und Kampf (A)
    puste: { raucher: 0.9, entwoehnung: 0.95, nichtraucher: 1.15 },   // „krasse Vorteile“ der Nüchternheit (A)
    ereignis_m: 5
  };
  // Lage nach so viel Spielzeit seit der letzten Kippe
  function lage_nach(s, R = REGELN) {
    if (s < R.entwoehnung_s) return { stufe: 'raucher', zustand: s >= R.entzug2_s ? 'entzug2' : s >= R.entzug1_s ? 'entzug1' : s >= R.verlangen_s ? 'verlangen' : 'ruhig' };
    if (s >= R.nichtraucher_s) return { stufe: 'nichtraucher', zustand: 'ruhig' };
    const d = s / TAG;
    return { stufe: 'entwoehnung', zustand: d < R.ew2_tage ? 'entzug2' : d < R.ew1_tage ? 'entzug1' : 'verlangen' };
  }
  const STUFE = { raucher: 1, entwoehnung: 2, nichtraucher: 3 }, ZUSTAND = { ruhig: 0, verlangen: 1, entzug1: 2, entzug2: 3 };

  class Sucht {
    // o: wirtschaft, geld, betriebe (optional: Stand), laeden (art/karte3/wirtschaft.json – Türen), gewahrsam () → ja/nein, unterwegs () → ja/nein (Fahrgast), regeln
    constructor(o) {
      if (!o || !o.geld || !o.wirtschaft) throw new Error('Sucht braucht geld und wirtschaft');
      this.auto = o.auto || (() => false); this.drin = o.drin || (() => false);
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false);
      this.tuer = new Map(((o.laeden && o.laeden.laeden) || []).map(l => [l.id, l.tuer || null]));
      this.im_laden = o.im_laden || null;   // MH-H H2b (Lauf H 16, WH81): wer im Verkaufsraum des Ladens steht (laden_theke.js), ist nah genug – auch hinter 8 m im großen Laden
      this.kippen = this.R.start_kippen; this.letzte = null; this.zaehlt = null; this.gelegen = []; this.welt = null;
      this.z = { gekauft: 0, kauf_pf: 0, geraucht: 0, ereignisse: 0 };
    }
    _start(t) { if (this.letzte === null) { this.letzte = t - this.R.start_vor_s; this.zaehlt = this.letzte; } }
    // zurückgestellte Uhr: die letzte Kippe liegt nie in der Zukunft (sie ist dann aus)
    _uhr(t) { if (this.letzte !== null && t < this.letzte) { this.letzte = t - this.R.kippe_s; this.zaehlt = Math.min(this.zaehlt, this.letzte); this.gelegen = this.gelegen.filter(x => x <= t); } }
    verbinde(welt) { this.welt = welt; this._start(welt.uhr.t); }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    raucht() { const t = this.jetzt(); this._uhr(t); return this.letzte !== null && t >= this.letzte && t < this.letzte + this.R.kippe_s; }
    lage() { const t = this.jetzt(); this._uhr(t); const s = Math.max(0, t - (this.zaehlt ?? t - this.R.start_vor_s)); return Object.assign(lage_nach(s, this.R), { seit_s: s }); }
    wirkung() { const L = this.lage(); return { ruhe: this.R.ruhe[L.zustand], puste: this.R.puste[L.stufe] }; }
    _abstand(L) { if (this.im_laden && this.im_laden(L.id)) return 0; /* MH-H H2b */ const p = this._sp(); if (!p) return Infinity; const t = this.tuer.get(L.id); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), t ? Math.hypot(t[0] - p.x, t[1] - p.y) : Infinity); }
    _zu(L) { const s = this.b && this.b.S.get(L.id); if (s && s.stand !== 'offen') return true; const t = this.jetzt(), tag = Math.floor(t / TAG); return !this.w.offen(L, tag, (t - tag * TAG) / 60); }
    kaufe(id) {
      const L = this.w.laeden.get(id); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (this.auto()) return this._nein('im_auto');
      if (this.drin()) return this._nein('drinnen');
      if (!L.ware || !L.ware.some(x => x.n === this.R.ware)) return this._nein('keine_kippen_hier');
      if (this.b && this.b.S.get(id) && this.b.S.get(id).eigen) return this._nein('eigener_laden');
      if (this._zu(L)) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      if (this.kippen + this.R.stueck > this.R.max) return this._nein('voll');
      const r = this.w.spieler_kauft(L, this.R.ware); if (!r || !r.ok) return this._nein(r && r.grund === 'leer' ? 'leer' : 'kein_geld');
      this.kippen += this.R.stueck; this.z.gekauft++; this.z.kauf_pf += r.pf;
      return { ok: true, laden: id, pf: r.pf, kippen: this.kippen };
    }
    rauche() {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (this.kippen < 1) return this._nein('keine_kippe');
      if (this.raucht()) return this._nein('raucht_schon');
      const vorher = this.lage(), t = this.jetzt(); this.kippen--; this.letzte = t; this.z.geraucht++;
      // ein Nichtraucher bleibt es bei gelegentlichen Kippen; erst die 3. in 7 Tagen macht ihn wieder zum Raucher; sonst zählt jede Kippe
      if (vorher.stufe === 'nichtraucher') { this.gelegen = this.gelegen.filter(x => t - x < this.R.rueckfall_s); this.gelegen.push(t); if (this.gelegen.length >= this.R.rueckfall_n) { this.zaehlt = t; this.gelegen = []; } }
      else { this.zaehlt = t; this.gelegen = []; }
      const p = this._sp() || { x: 0, y: 0 };
      if (this.welt) { this.z.ereignisse++; this.welt.ereignisse.melde('rauchen', { x: p.x, y: p.y, reichweite: this.R.ereignis_m, dauer: this.R.kippe_s, von: 'sucht', daten: { vorher: vorher.stufe } }); }
      return { ok: true, vorher: vorher.stufe, kippen: this.kippen };
    }
    // ---------- fester Schritt: nichts zu tun – die Lage ist eine reine Funktion der Zeit ----------
    schritt(dt, welt) { this.welt = welt; this._start(welt.uhr.t); this._uhr(welt.uhr.t); }
    pruefe() { return { kippen: this.kippen < 0 || this.kippen > this.R.max || !Number.isInteger(this.kippen) ? 1 : 0 }; }
    zustand() { const L = this.lage(); return [...Object.values(this.z), this.kippen, this.letzte === null ? -1 : this.letzte, this.zaehlt === null ? -1 : this.zaehlt, this.gelegen.length, ...this.gelegen, STUFE[L.stufe], ZUSTAND[L.zustand]]; }
  }
  const SU = { Sucht, REGELN, lage_nach };
  if (typeof module !== 'undefined' && module.exports) module.exports = SU; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Sucht3: SU });
})(typeof window !== 'undefined' ? window : globalThis);
