// VORLÄUFIG – ruht (Projektinhaber 29.11.2026, 16:3x: Heists erst nach Banken, Karte, Innenräumen und Ausrüstung); nicht in der Probe, Gegenproben nicht gelaufen (bauzettel-heist-juwelier-ab.md, Abschnitt 7).
// THE BLOCK – Heist I: Juwelier für Karte 3 (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1600-ausbau-c; Bauzettel docs/plan/bauzettel-heist-juwelier-ab.md, Paket C7a).
// Nach erfahrungen.md 12: „Werkzeug holen, 4 Vitrinen einschlagen, bevor die Bullen kommen, Schmuck zum Hehler“; danach ist der Ort eine Weile „zu heiß“. Maßstab des Projektinhabers:
// „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-c.md).
// Ein kleiner Kern ohne Zufall: Er erfindet keine Polizei und keine Zeugen – der Alarm ist die Tat ueberfall_laden, die NPC I, NPC II und Polizei I schon kennen.
// Abhängigkeiten nur als Übergabe (F68): Nahkampf (Waffe in der Hand), Leben (gesperrt), Geld (schoepfe), NPC I (frei: keine Wand), Wirtschaft (Öffnungszeiten), im_auto().
// Der Kassenüberfall der Betriebe (betriebe.js) bleibt daneben unberührt. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    tuer_m: 3,                 // so nah vor der Tür (wie die Händler unter der Hand, C3)
    abbruch_m: 15,             // weiter weg: der Heist ist abgebrochen, der Schmuck bleibt (A)
    werkzeug: ['baseball', 'machete'],   // „Werkzeug holen“: eine Schlagwaffe aus dem Nahkampf in der Hand (Wahl der Waffen A)
    vitrinen: 4,               // erfahrungen.md 12
    vitrine_s: 2,              // echte Sekunden Einschlagen je Vitrine (A)
    vitrine_dm: 2500,          // Wert des Schmucks je Vitrine (A, Platzhalter)
    hehler_anteil: 0.4,        // der Hehler zahlt 40 % des Werts, bar und schwarz (A)
    heiss_tage: 3,             // danach lässt sich der Juwelier so lange nicht noch einmal ausrauben (A)
    alarm: [40, 600],          // Reichweite (m) und Dauer (Spielsekunden) der Tat – wie der Kassenüberfall der Betriebe
    verkauf: [0, 60]
  };
  const TAG = 86400, pf = dm => Math.round(dm * 100);
  const VERLUST = ['spieler_tot', 'festnahme'];     // Leben und Polizei II: der Schmuck ist weg

  class Heist {
    constructor(o = {}) {
      this.R = Object.assign({}, REGELN, o.regeln || {});
      this.K = o.nahkampf || null; this.L = o.leben || null; this.G = o.geld || null; this.N = o.npc || null; this.Wi = o.wirtschaft || null;
      this.im_auto = o.im_auto || (() => false);
      const D = o.daten || {}; this.J = D.juwelier || null; this.He = D.hehler || null;
      this.welt = null; this.echt = 0; this.warte = [];
      this.lauf = null;            // { vitrinen (eingeschlagen), fort (echte Sekunden an der laufenden Vitrine), schlaegt }
      this.schmuck_pf = 0;         // Schmuck, den der Spieler bei sich trägt (Wert in Pfennig, kein Geld)
      this.heiss_bis = -Infinity;  // Spielzeit, bis zu der der Juwelier zu heiß ist
      this.z = { heists: 0, vitrinen: 0, fertig: 0, abgebrochen: 0, verkauft: 0, verkauf_pf: 0, verloren: 0 };
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.warte.push(e), VERLUST); }
    nein(grund) { return { ok: false, grund }; }
    melde(art, O, rw, daten) { return this.welt.ereignisse.melde(art, { x: O.x, y: O.y, reichweite: rw[0], dauer: rw[1], von: 'heist', daten }); }
    // warum der Spieler gerade nichts tun kann: gesperrt laut Leben (Krankenhaus, Gewahrsam, drinnen, Fahrgast), im Auto
    darf() { const g = this.L ? this.L.gesperrt() : 'kein_leben'; if (g) return g; if (this.im_auto()) return 'im_auto'; return null; }
    werkzeug() { return !!this.K && this.R.werkzeug.includes(this.K.hand()); }
    abstand(O) { const s = this.welt.spieler; return Math.hypot(O.x - s.x, O.y - s.y); }
    nah(O) { const s = this.welt.spieler; return !!O && this.abstand(O) <= this.R.tuer_m + 1e-9 && (!this.N || this.N.frei(s.x, s.y, O.x, O.y)); }
    // Öffnungszeiten: dieselbe Regel wie die Wirtschaft (wirtschaft.js offen) – ist ihr Kern übergeben, rechnet er; sonst dieselbe Regel hier
    offen(O) {
      const t = this.welt.uhr.t, tag = Math.floor(t / TAG), mi = Math.floor((t % TAG) / 60);
      if (this.Wi) return !!this.Wi.offen((this.Wi.laeden && this.Wi.laeden.get(O.id)) || { auf: O.auf }, tag, mi);
      const auf = O.auf; if (!auf) return false;
      const typ = d => { const w = ((d % 7) + 7) % 7; return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; }, a = auf[typ(tag)], v = auf[typ(tag - 1)];
      if (a && mi >= a[0] && mi < a[1]) return true;
      return !!(v && v[1] > 1440 && mi < v[1] - 1440);
    }
    // ---------- Heist ----------
    beginne() {
      if (!this.welt || !this.J) return this.nein('kein_juwelier');
      const g = this.darf(); if (g) return this.nein(g);
      if (this.lauf) return this.nein('laeuft');
      if (!this.nah(this.J)) return this.nein('zu_weit');
      if (!this.offen(this.J)) return this.nein('zu');
      if (this.welt.uhr.t < this.heiss_bis - 1e-9) return this.nein('zu_heiss');
      if (!this.werkzeug()) return this.nein('kein_werkzeug');
      this.lauf = { vitrinen: 0, fort: 0, schlaegt: false }; this.heiss_bis = this.welt.uhr.t + this.R.heiss_tage * TAG; this.z.heists++;
      this.melde('ueberfall_laden', this.J, this.R.alarm, { laden: this.J.id, heist: true });     // Alarm: Zeugen, Fahndung, Streife zum Laden
      return { ok: true };
    }
    // eine Vitrine einschlagen: dauert vitrine_s echte Sekunden; dabei nah, mit Werkzeug, nicht gesperrt, nicht im Auto
    kann_schlagen() { const g = this.darf(); if (g) return g; if (!this.nah(this.J)) return 'zu_weit'; if (!this.werkzeug()) return 'kein_werkzeug'; return null; }
    schlage() {
      const U = this.lauf; if (!U) return this.nein('kein_heist');
      if (U.vitrinen >= this.R.vitrinen) return this.nein('leer');
      const g = this.kann_schlagen(); if (g) return this.nein(g);
      if (!U.schlaegt) { U.schlaegt = true; U.fort = 0; }
      return { ok: true, vitrine: U.vitrinen + 1 };
    }
    // ---------- Hehler ----------
    verkaufe() {
      if (!this.welt || !this.He) return this.nein('kein_hehler');
      const g = this.darf(); if (g) return this.nein(g);
      if (!this.nah(this.He)) return this.nein('kein_hehler');
      if (!this.offen(this.He)) return this.nein('zu');
      if (!(this.schmuck_pf > 0)) return this.nein('kein_schmuck');
      const wert = this.schmuck_pf, b = Math.round(wert * this.R.hehler_anteil);
      if (!this.G || !this.G.schoepfe('sp:bar', b, 'w', 'auswaerts')) return this.nein('buchung');     // Geld von außerhalb der Stadt, schwarz
      this.schmuck_pf = 0; this.z.verkauft++; this.z.verkauf_pf += b;
      this.melde('schmuck_verkauft', this.He, this.R.verkauf, { hehler: this.He.id, wert, betrag: b });
      return { ok: true, betrag_pf: b, wert_pf: wert };
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      const w = this.warte; this.warte = [];
      for (const e of w) if (VERLUST.includes(e.art)) { if (this.schmuck_pf > 0) this.z.verloren++; this.schmuck_pf = 0; if (this.lauf) { this.lauf = null; this.z.abgebrochen++; } }
      const U = this.lauf; if (!U) return;
      if (this.abstand(this.J) > this.R.abbruch_m + 1e-9) { this.lauf = null; this.z.abgebrochen++; return; }
      if (!U.schlaegt) return;
      if (this.kann_schlagen()) { U.schlaegt = false; U.fort = 0; return; }       // weggegangen, Waffe weg, ins Auto: die Vitrine ist nicht fertig
      U.fort += dt; if (U.fort < this.R.vitrine_s - 1e-9) return;
      U.schlaegt = false; U.fort = 0; U.vitrinen++; this.schmuck_pf += pf(this.R.vitrine_dm); this.z.vitrinen++;
      if (U.vitrinen >= this.R.vitrinen) { this.lauf = null; this.z.fertig++; }
    }
    pruefe() {
      const v = pf(this.R.vitrine_dm), U = this.lauf;
      return { schmuck_negativ: this.schmuck_pf < 0 ? 1 : 0, schmuck_krumm: this.schmuck_pf % v ? 1 : 0, vitrinen_aus_bereich: U && !(U.vitrinen >= 0 && U.vitrinen < this.R.vitrinen) ? 1 : 0 };
    }
    zustand() {
      const r3 = x => Number.isFinite(x) ? Math.round(x * 1000) / 1000 : -1, U = this.lauf;
      const a = [r3(this.echt), this.schmuck_pf, r3(this.heiss_bis), this.warte.length, U ? 1 : 0, U ? U.vitrinen : -1, U ? r3(U.fort) : -1, U && U.schlaegt ? 1 : 0];
      for (const k of Object.keys(this.z)) a.push(this.z[k]);
      return a;
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58). Meldet den Kern als „heist“ in Stufe leute an (nach Nahkampf, Schuss, Kampfreaktion, Crews und Szenen).
  function verknuepfe(q) {
    const H = new Heist({ nahkampf: q.K || null, leben: q.L || null, geld: q.G || null, npc: q.N || null, wirtschaft: q.Wi || null, daten: q.daten, im_auto: q.im_auto || (() => false), regeln: q.regeln });
    q.W.melde_an('heist', 'leute', H); H.verbinde(q.W);
    return H;
  }

  const HE3 = { Heist, REGELN, verknuepfe };
  if (typeof module !== 'undefined' && module.exports) module.exports = HE3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Heist3: HE3 });
})(typeof window !== 'undefined' ? window : globalThis);
