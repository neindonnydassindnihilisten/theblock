// THE BLOCK – Sucht und Nüchternheit, Teil A10b: Ware nehmen – Rausch, Absturz, Gewöhnung, Nüchternheit (Ausbau-Läufe der Spur A „Geld und Aufstieg“; Bauzettel docs/plan/bauzettel-sucht-ab.md, Abschnitte 7–11).
// Fassung 2 (Lauf 13, nach dem zweiten Prüfer: 16 Befunde, 14 von 21 Varianten grün): Fahrgast erlaubt (altes Spiel: nur der Fahrersitz gesperrt); Gewöhnung je Sorte ([Ware 7] mit Entzug,
// [Ware 1] nur Verlangen); gezählt werden Stücke mit mindestens 20 Spielstunden Abstand in 7 × 24 Stunden (statt Kalendertagen); ohne_ware() und ganz_nuechtern() statt nuechtern();
// Uhr zurück auch vor nimm und in zustand/pruefe; nach dem Freiwerden wird die Abhängigkeit gelöscht; pruefe() misst Zukunft, falsche Abhängigkeit, Abstände; Ereignis nur mit Spieler.
// Fassung 1 (Lauf 13, 29.11.2026, Auftrag 2026-11-29-0759-ausbau-a), geschrieben nach der Prüfung test/k3-rausch.cjs (F73; Ausgangswert „Kern fehlt“).
// „wenn man lange nicht raucht bzw. die Drogen die man konsumiert nicht nimmt, gibts Probleme. Man kann aber wenn man will komplett sober werden und dann krasse Vorteile davon bekommen“ (Projektinhaber, 12.11.2026, ideen.md).
// Ein Stück aus der Tasche der Ware (ware.js nimm_heraus) gibt einen Rausch, danach einen Absturz – beides eine reine Funktion der Spielzeit seit dem letzten Stück der Sorte (zeitsprungfest, LA7).
// Zahlen aus erfahrung-altes-spiel.json WARE (dort echte Sekunden; hier × 30 Spielsekunden, also im Spiel gleich lang). Sorten, die mindestens so abhängig machen wie Tabak (Nutt u. a. 2007),
// machen nach 3 Stücken mit je 20 Spielstunden Abstand in 7 × 24 Stunden abhängig: Verlangen, bei [Ware 7] Entzug, nach 21 Tagen frei. „Ganz nüchtern“ = Nichtraucher (sucht.js) und 21 Tage
// ohne Ware – nur dann gilt der Vorteil der Puste.
// Die Wirkung sind Zahlen für spätere Kerne (Motor, Kampf, Leben); hier wirkt sie noch nirgends. Kein Geld, kein Zufall, kein Code aus alt/. Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar.
(function (wurzel) {
  'use strict';
  const H = 3600, TAG = 86400, M = 60;
  const REGELN = {
    // je Sorte (Platzhalter [Ware 1]–[Ware 9], Reihenfolge wie ware.js): Dauer des Rauschs und des Absturzes in Spielsekunden, Wirkung (tempo, puste, schlag, schaden_ein: mal; heilung: plus,
    // in Lebenspunkten je ECHTE Sekunde wie im alten Spiel – je Spielsekunde wäre es 30-mal so stark), gew: Gewöhnung (null: macht nicht abhängig)
    sorten: {
      w1: { rausch_s: 30 * M, r: { tempo: 1.22, puste: 2.2, schlag: 1.25 }, absturz_s: 20 * M, a: { tempo: 0.85, puste: 0.6, schaden_ein: 1.1 }, gew: { verlangen_s: 12 * H, entzug_s: null } },
      w2: { rausch_s: 45 * M, r: { heilung: 0.35, schaden_ein: 0.88, tempo: 0.92 }, absturz_s: 15 * M, a: { puste: 0.8 }, gew: null },
      w3: { rausch_s: 55 * M, r: { heilung: 0.3, schaden_ein: 0.84, tempo: 0.86 }, absturz_s: 20 * M, a: { puste: 0.75, tempo: 0.9 }, gew: null },
      w4: { rausch_s: 60 * M, r: { puste: 3, tempo: 1.1, schlag: 1.1 }, absturz_s: 30 * M, a: { schaden_ein: 1.15, tempo: 0.9 }, gew: null },
      w5: { rausch_s: 45 * M, r: { tempo: 1.32, puste: 3 }, absturz_s: 25 * M, a: { tempo: 0.75, puste: 0.5 }, gew: null },
      w6: { rausch_s: 75 * M, r: { heilung: 0.15 }, absturz_s: 0, a: null, gew: null },
      w7: { rausch_s: 40 * M, r: { schaden_ein: 0.5, heilung: 0.5, tempo: 0.72 }, absturz_s: 45 * M, a: { schaden_ein: 1.3, tempo: 0.8, puste: 0.6 }, gew: { verlangen_s: 6 * H, entzug_s: 12 * H } },
      w8: { rausch_s: 1350, r: { tempo: 1.28, puste: 2 }, absturz_s: 750, a: { tempo: 0.85, puste: 0.6 }, gew: null },
      w9: { rausch_s: 1050, r: { schlag: 2.2, tempo: 1.15, heilung: -0.4 }, absturz_s: 15 * M, a: { tempo: 0.8, schaden_ein: 1.2 }, gew: null }
    },
    // abhängig, wer eine abhängig machende Sorte 3-mal mit je mindestens 20 Spielstunden Abstand innerhalb von 7 × 24 Stunden nimmt (A; „an mehreren Tagen“, ohne Kalendergrenze)
    gew_n: 3, gew_abstand_s: 20 * H, gew_fenster_s: 7 * TAG,
    // nach dem letzten Stück: Verlangen ab gew.verlangen_s, Entzug ab gew.entzug_s (nur [Ware 7]) bis Tag 7, dann Verlangen; frei nach 21 Tagen (A, Spielregel wie der Nichtraucher)
    entzug_bis_s: 7 * TAG, frei_s: 21 * TAG,
    ruhe_verlangen: 0.9, ruhe_entzug: 0.6,                // wie der Raucher (Verlangen, Entzug 2)
    nuechtern_s: 21 * TAG,                                // ganz nüchtern: 21 Spieltage ohne Ware (und Nichtraucher)
    ereignis_m: 5, ereignis_s: 60   // 5 m wie das Rauchen; 60 Spielsekunden ≈ das Nehmen im alten Spiel (1,8–2,6 echte Sekunden, × 30)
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
  function zustand_nach(sorte, s, R = REGELN) {
    const S = hat(R.sorten, sorte) ? R.sorten[sorte] : null, G = S && S.gew;
    if (!G || s === null || s === undefined) return 'ruhig';
    if (s >= R.frei_s) return 'frei';
    if (G.entzug_s !== null && s >= G.entzug_s && s < R.entzug_bis_s) return 'entzug';
    return s >= G.verlangen_s ? 'verlangen' : 'ruhig';
  }

  class Rausch {
    // o: ware (ware.js: tasche, nimm_heraus), sucht (optional, sucht.js: lage, wirkung), gewahrsam () → ja/nein, auto () → ja/nein (am Steuer), regeln; als Fahrgast erlaubt (Fassung 2)
    constructor(o) {
      if (!o || !o.ware) throw new Error('Rausch braucht ware');
      this.wa = o.ware; this.su = o.sucht || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.gewahrsam = o.gewahrsam || (() => false); this.auto = o.auto || (() => false);
      this.letzte = {}; this.zeiten = {}; this.abh = {};
      for (const k of Object.keys(this.R.sorten)) { this.letzte[k] = null; this.zeiten[k] = []; this.abh[k] = false; }
      this.welt = null;
      this.z = { genommen: 0, abgelehnt: 0, ereignisse: 0, abhaengig: 0, frei: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    // zurückgestellte Uhr: kein Stück in der Zukunft (es ist dann vorbei), keine gezählten Stücke der Zukunft; nach 21 Tagen frei: die Abhängigkeit wird gelöscht
    _uhr(t) {
      for (const k in this.letzte) {
        const S = this.R.sorten[k];
        if (this.letzte[k] !== null && t < this.letzte[k]) this.letzte[k] = t - S.rausch_s - S.absturz_s;
        if (this.zeiten[k].length && this.zeiten[k][this.zeiten[k].length - 1] > t) this.zeiten[k] = this.zeiten[k].filter(x => x <= t);
        if (this.abh[k] && zustand_nach(k, t - this.letzte[k], this.R) === 'frei') { this.abh[k] = false; this.zeiten[k] = []; this.z.frei++; }
      }
    }
    seit(sorte) { const t = this.jetzt(); this._uhr(t); return this.letzte[sorte] === null ? null : t - this.letzte[sorte]; }
    abhaengig(sorte) { const s = this.seit(sorte); return !!this.abh[sorte] && s !== null && zustand_nach(sorte, s, this.R) !== 'frei'; }
    lage(sorte) {
      if (!hat(this.R.sorten, sorte)) return null;
      const s = this.seit(sorte), ab = this.abhaengig(sorte);
      return { phase: phase_nach(sorte, s, this.R), abhaengig: ab, zustand: ab ? zustand_nach(sorte, s, this.R) : 'ruhig', seit_s: s };
    }
    // 21 Spieltage ohne ein Stück (wer nie nahm, ist es)
    ohne_ware() { const t = this.jetzt(); this._uhr(t); let l = null; for (const k in this.letzte) if (this.letzte[k] !== null && (l === null || this.letzte[k] > l)) l = this.letzte[k]; return l === null || t - l >= this.R.nuechtern_s; }
    // ganz nüchtern: Nichtraucher (sucht.js) und 21 Tage ohne Ware; ohne Sucht nur die Ware
    ganz_nuechtern() { return this.ohne_ware() && (!this.su || this.su.lage().stufe === 'nichtraucher'); }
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
        w.puste *= sl.stufe === 'nichtraucher' && !this.ohne_ware() ? 1 : sw.puste;
      }
      return w;
    }
    nimm(sorte) {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.auto()) return this._nein('am_steuer');
      if (!hat(this.R.sorten, sorte)) return this._nein('unbekannt');
      if (!this.wa.nimm_heraus(sorte)) return this._nein('keine_ware');
      const t = this.jetzt(); this._uhr(t);
      const S = this.R.sorten[sorte];
      this.letzte[sorte] = t; this.z.genommen++;
      if (S.gew) {
        // gezählt wird ein Stück erst 20 Spielstunden nach dem zuletzt gezählten; nur die der letzten 7 × 24 Stunden
        const Z = this.zeiten[sorte].filter(x => t - x < this.R.gew_fenster_s);
        if (!Z.length || t - Z[Z.length - 1] >= this.R.gew_abstand_s) Z.push(t);
        this.zeiten[sorte] = Z;
        if (!this.abh[sorte] && Z.length >= this.R.gew_n) { this.abh[sorte] = true; this.z.abhaengig++; }
      }
      const p = this._sp();
      if (this.welt && p) { this.z.ereignisse++; this.welt.ereignisse.melde('ware_nehmen', { x: p.x, y: p.y, reichweite: this.R.ereignis_m, dauer: this.R.ereignis_s, von: 'rausch', daten: { sorte } }); }
      return { ok: true, sorte, rest: this.wa.tasche[sorte] };
    }
    // ---------- fester Schritt: nichts zu tun – Rausch, Absturz und Entzug sind reine Funktionen der Zeit ----------
    schritt(dt, welt) { this.welt = welt; this._uhr(welt.uhr.t); }
    // misst: Abhängigkeit oder gezählte Stücke einer nicht abhängig machenden Sorte, zu enge oder ungeordnete Abstände, zu viele gezählte Stücke (Zeiten der Zukunft räumt _uhr vorher ab)
    pruefe() {
      const t = this.jetzt(); this._uhr(t); const n = { abh_falsch: 0, abstand: 0, zu_viele: 0 };
      for (const k of Object.keys(this.R.sorten)) {
        const Z = this.zeiten[k];
        if ((this.abh[k] || Z.length) && !this.R.sorten[k].gew) n.abh_falsch++;
        for (let i = 1; i < Z.length; i++) if (Z[i] - Z[i - 1] < this.R.gew_abstand_s) { n.abstand++; break; }
        if (Z.length > Math.floor(this.R.gew_fenster_s / this.R.gew_abstand_s) + 1) n.zu_viele++;
      }
      return n;
    }
    zustand() {
      this._uhr(this.jetzt()); const z = [...Object.values(this.z)];
      for (const k of Object.keys(this.R.sorten)) z.push(this.letzte[k] === null ? -1 : this.letzte[k], this.abh[k] ? 1 : 0, this.zeiten[k].length, ...this.zeiten[k]);
      return z;
    }
  }
  const RA = { Rausch, REGELN, phase_nach, zustand_nach };
  if (typeof module !== 'undefined' && module.exports) module.exports = RA; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Rausch3: RA });
})(typeof window !== 'undefined' ? window : globalThis);
