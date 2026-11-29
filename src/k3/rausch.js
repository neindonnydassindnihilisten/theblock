// THE BLOCK – Sucht und Nüchternheit, Teil A10b: Ware nehmen – Rausch, Absturz, Gewöhnung, Nüchternheit (Ausbau-Läufe der Spur A „Geld und Aufstieg“; Bauzettel docs/plan/bauzettel-sucht-ab.md, Abschnitte 7–11).
// Fassung 1 (Lauf 13, 29.11.2026, Auftrag 2026-11-29-0759-ausbau-a), geschrieben nach der Prüfung test/k3-rausch.cjs (F73; Ausgangswert „Kern fehlt“).
// „wenn man lange nicht raucht bzw. die Drogen die man konsumiert nicht nimmt, gibts Probleme. Man kann aber wenn man will komplett sober werden und dann krasse Vorteile davon bekommen“ (Projektinhaber, 12.11.2026, ideen.md).
// Ein Stück aus der Tasche der Ware (ware.js nimm_heraus) gibt einen Rausch, danach einen Absturz – beides eine reine Funktion der Spielzeit seit dem letzten Stück der Sorte (zeitsprungfest, LA7).
// Zahlen aus erfahrung-altes-spiel.json WARE (dort echte Sekunden; hier × 30 Spielsekunden, also im Spiel gleich lang). Sorten, die mindestens so abhängig machen wie Tabak (Nutt u. a. 2007),
// machen nach 3 Spieltagen in 7 abhängig: Verlangen, Entzug, nach 21 Tagen frei. „Ganz nüchtern“ = Nichtraucher (sucht.js) und 21 Tage ohne Ware – nur dann gilt der Vorteil der Puste.
// Die Wirkung sind Zahlen für spätere Kerne (Motor, Kampf, Leben); hier wirkt sie noch nirgends. Kein Geld, kein Zufall, kein Code aus alt/. Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar.
(function (wurzel) {
  'use strict';
  const H = 3600, TAG = 86400, M = 60;
  const REGELN = {
    // je Sorte (Platzhalter [Ware 1]–[Ware 9], Reihenfolge wie ware.js): Dauer des Rauschs und des Absturzes in Spielsekunden, Wirkung (tempo, puste, schlag, schaden_ein: mal; heilung: plus), abhängig
    sorten: {
      w1: { rausch_s: 30 * M, r: { tempo: 1.22, puste: 2.2, schlag: 1.25 }, absturz_s: 20 * M, a: { tempo: 0.85, puste: 0.6, schaden_ein: 1.1 }, abh: true },
      w2: { rausch_s: 45 * M, r: { heilung: 0.35, schaden_ein: 0.88, tempo: 0.92 }, absturz_s: 15 * M, a: { puste: 0.8 }, abh: false },
      w3: { rausch_s: 55 * M, r: { heilung: 0.3, schaden_ein: 0.84, tempo: 0.86 }, absturz_s: 20 * M, a: { puste: 0.75, tempo: 0.9 }, abh: false },
      w4: { rausch_s: 60 * M, r: { puste: 3, tempo: 1.1, schlag: 1.1 }, absturz_s: 30 * M, a: { schaden_ein: 1.15, tempo: 0.9 }, abh: false },
      w5: { rausch_s: 45 * M, r: { tempo: 1.32, puste: 3 }, absturz_s: 25 * M, a: { tempo: 0.75, puste: 0.5 }, abh: false },
      w6: { rausch_s: 75 * M, r: { heilung: 0.15 }, absturz_s: 0, a: null, abh: false },
      w7: { rausch_s: 40 * M, r: { schaden_ein: 0.5, heilung: 0.5, tempo: 0.72 }, absturz_s: 45 * M, a: { schaden_ein: 1.3, tempo: 0.8, puste: 0.6 }, abh: true },
      w8: { rausch_s: 1350, r: { tempo: 1.28, puste: 2 }, absturz_s: 750, a: { tempo: 0.85, puste: 0.6 }, abh: false },
      w9: { rausch_s: 1050, r: { schlag: 2.2, tempo: 1.15, heilung: -0.4 }, absturz_s: 15 * M, a: { tempo: 0.8, schaden_ein: 1.2 }, abh: false }
    },
    gew_tage: 3, gew_fenster: 7,                          // abhängig, wer eine abhängig machende Sorte an 3 verschiedenen Spieltagen innerhalb von 7 nimmt (A)
    verlangen_s: 12 * H, entzug_s: 24 * H, entzug_bis_tage: 7, frei_s: 21 * TAG,   // nach dem letzten Stück: Verlangen, Entzug bis Tag 7, Verlangen, frei nach 21 Tagen (A)
    ruhe_verlangen: 0.9, ruhe_entzug: 0.6,                // wie der Raucher (Verlangen, Entzug 2)
    nuechtern_s: 21 * TAG,                                // ganz nüchtern: 21 Spieltage ohne Ware (und Nichtraucher)
    ereignis_m: 5, ereignis_s: 60
  };
  const FELDER = ['tempo', 'puste', 'schlag', 'schaden_ein', 'heilung'];
  const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // Phase einer Sorte so lange nach dem letzten Stück (null: vorbei oder nie)
  function phase_nach(sorte, s, R = REGELN) {
    const S = hat(R.sorten, sorte) ? R.sorten[sorte] : null; if (!S || s === null || s === undefined || s < 0) return null;
    if (s < S.rausch_s) return 'rausch';
    return s < S.rausch_s + S.absturz_s ? 'absturz' : null;
  }
  // Zustand einer abhängigen Sorte so lange nach dem letzten Stück; 'frei' heißt: nicht mehr abhängig
  function zustand_nach(s, R = REGELN) {
    if (s >= R.frei_s) return 'frei';
    if (s >= R.entzug_bis_tage * TAG) return 'verlangen';
    if (s >= R.entzug_s) return 'entzug';
    return s >= R.verlangen_s ? 'verlangen' : 'ruhig';
  }

  class Rausch {
    // o: ware (ware.js: tasche, nimm_heraus), sucht (optional, sucht.js: lage, wirkung), gewahrsam () → ja/nein, unterwegs () → ja/nein (Fahrgast), auto () → ja/nein (am Steuer), regeln
    constructor(o) {
      if (!o || !o.ware) throw new Error('Rausch braucht ware');
      this.wa = o.ware; this.su = o.sucht || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.auto = o.auto || (() => false);
      this.letzte = {}; this.tage = {}; this.abh = {};
      for (const k of Object.keys(this.R.sorten)) { this.letzte[k] = null; this.tage[k] = []; this.abh[k] = false; }
      this.welt = null;
      this.z = { genommen: 0, abgelehnt: 0, ereignisse: 0, abhaengig: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    // zurückgestellte Uhr: kein Stück in der Zukunft (es ist dann vorbei), keine Tage der Zukunft
    _uhr(t) {
      const d = Math.floor(t / TAG);
      for (const k in this.letzte) {
        const S = this.R.sorten[k];
        if (this.letzte[k] !== null && t < this.letzte[k]) this.letzte[k] = t - S.rausch_s - S.absturz_s;
        if (this.tage[k].length && this.tage[k][this.tage[k].length - 1] > d) this.tage[k] = this.tage[k].filter(x => x <= d);
      }
    }
    seit(sorte) { const t = this.jetzt(); this._uhr(t); return this.letzte[sorte] === null ? null : t - this.letzte[sorte]; }
    abhaengig(sorte) { const s = this.seit(sorte); return !!this.abh[sorte] && s !== null && zustand_nach(s, this.R) !== 'frei'; }
    lage(sorte) {
      if (!hat(this.R.sorten, sorte)) return null;
      const s = this.seit(sorte), ab = this.abhaengig(sorte);
      return { phase: phase_nach(sorte, s, this.R), abhaengig: ab, zustand: ab ? zustand_nach(s, this.R) : 'ruhig', seit_s: s };
    }
    // ganz nüchtern von der Ware: 21 Spieltage ohne ein Stück (wer nie nahm, ist es)
    nuechtern() { const t = this.jetzt(); this._uhr(t); let l = null; for (const k in this.letzte) if (this.letzte[k] !== null && (l === null || this.letzte[k] > l)) l = this.letzte[k]; return l === null || t - l >= this.R.nuechtern_s; }
    wirkung() {
      const w = { tempo: 1, puste: 1, schlag: 1, schaden_ein: 1, heilung: 0, ruhe: 1 };
      for (const k of Object.keys(this.R.sorten)) {
        const L = this.lage(k), S = this.R.sorten[k];
        const e = L.phase === 'rausch' ? S.r : (L.phase === 'absturz' || L.zustand === 'entzug') ? S.a : null;
        if (e) for (const f of FELDER) if (e[f] !== undefined) { if (f === 'heilung') w.heilung += e[f]; else w[f] *= e[f]; }
        if (L.zustand === 'entzug') w.ruhe = Math.min(w.ruhe, this.R.ruhe_entzug);
        else if (L.zustand === 'verlangen') w.ruhe = Math.min(w.ruhe, this.R.ruhe_verlangen);
      }
      // mit der Sucht (A10a): Ruhe die kleinere; Puste mal die des Rauchers – der Vorteil des Nichtrauchers gilt nur ganz nüchtern, sonst 1,0
      if (this.su) {
        const sl = this.su.lage(), sw = this.su.wirkung();
        w.ruhe = Math.min(w.ruhe, sw.ruhe);
        w.puste *= sl.stufe === 'nichtraucher' && !this.nuechtern() ? 1 : sw.puste;
      }
      return w;
    }
    nimm(sorte) {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.auto()) return this._nein('am_steuer');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!hat(this.R.sorten, sorte)) return this._nein('unbekannt');
      if (!this.wa.nimm_heraus(sorte)) return this._nein('keine_ware');
      const t = this.jetzt(); this._uhr(t);
      const S = this.R.sorten[sorte], d = Math.floor(t / TAG);
      // nach 21 Tagen frei: der alte Zustand der Gewöhnung zählt nicht mehr
      if (this.abh[sorte] && this.letzte[sorte] !== null && zustand_nach(t - this.letzte[sorte], this.R) === 'frei') this.abh[sorte] = false;
      this.letzte[sorte] = t; this.z.genommen++;
      if (S.abh) {
        const T = this.tage[sorte].filter(x => d - x < this.R.gew_fenster);
        if (!T.includes(d)) T.push(d);
        this.tage[sorte] = T;
        if (!this.abh[sorte] && T.length >= this.R.gew_tage) { this.abh[sorte] = true; this.z.abhaengig++; }
      }
      const p = this._sp() || { x: 0, y: 0 };
      if (this.welt) { this.z.ereignisse++; this.welt.ereignisse.melde('ware_nehmen', { x: p.x, y: p.y, reichweite: this.R.ereignis_m, dauer: this.R.ereignis_s, von: 'rausch', daten: { sorte } }); }
      return { ok: true, sorte, rest: this.wa.tasche[sorte] };
    }
    // ---------- fester Schritt: nichts zu tun – Rausch, Absturz und Entzug sind reine Funktionen der Zeit ----------
    schritt(dt, welt) { this.welt = welt; this._uhr(welt.uhr.t); }
    pruefe() { let n = 0; for (const k in this.tage) if (this.tage[k].length > this.R.gew_fenster) n++; return { tage: n }; }
    zustand() {
      const z = [...Object.values(this.z)];
      for (const k of Object.keys(this.R.sorten)) z.push(this.letzte[k] === null ? -1 : this.letzte[k], this.abh[k] ? 1 : 0, this.tage[k].length, ...this.tage[k]);
      return z;
    }
  }
  const RA = { Rausch, REGELN, phase_nach, zustand_nach };
  if (typeof module !== 'undefined' && module.exports) module.exports = RA; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Rausch3: RA });
})(typeof window !== 'undefined' ? window : globalThis);
