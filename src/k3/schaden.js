// THE BLOCK – Schaden, Unfälle im Verkehr mit Folgen, Werkstatt für Karte 3 (Spur B, Paket B7; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0533-ausbau-b;
// Bauzettel docs/plan/bauzettel-schaden-ab.md; Prüfung test/k3-schaden.cjs). Läuft ohne Bild in Node und im Browser, Stufe 'folgen', fester Spielschritt, kein Zufall.
// Jeder Wagen hat einen Zustand 100–0 % (am Auto-Objekt: Wagen des Motors, B6-Wagen, Wagen des Verkehrs). Stöße kommen von B4 (verkehrsleute.js: unfall, rempler mit Δv) und von
// Wänden (Motor, über stoss(v)). Den getroffenen Wagen des Verkehrs hält der Kern nach einem Unfall an (Unfallaufnahme, B5b), ein Wrack ist fort, sobald keiner hinsieht.
// Folgen: Anfahren eines Läufers ist eine Tat; wer nach einem Unfall in den ersten Spielminuten wegfährt, begeht Fahrerflucht (Tat am Unfallort). Werkstatt: Reparatur gegen Geld.
// Unverändert: verkehr.js, verkehrsleute.js, polizeiwagen.js, autoklau.js, polizei.js, polizei2.js, npc.js (Arten über eintragen()), fahren.js, Motor.
// Abhängigkeiten als Übergabe (F68): Verkehr V, Polizei I P, Polizeiwagen PW (B5b-Meldungen), Geld G, Werkstätten (polizei2-daten.json), Auto des Spielers (spieler_auto, lage), Sicht.
// Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W46–W50 in docs/plan/wahlen-b.md). Fassung 2 nach dem zweiten Prüfer (art/karte3/ausbau-b/b7-zweiter-pruefer.md). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    k: 0.15, ab_v: 2, unfall_v: 4,               // Schaden in % = k × Δv² (m/s) ab 2 m/s (B4 stoss_v); Unfall ab 4 m/s (B4 rempler_dv) (W46)
    beschaedigt: 60, raucht: 25,                 // Stufen (W46)
    bleib_s: 2100, bleib_max_s: 7200,            // Unfallwagen: mindestens 35 Spielminuten (so lange braucht ein Zeuge zur Zelle, B4), mit offener Meldung (B5b) bis sie erledigt ist, höchstens 120 (W47 Fassung 2)
    masse_kg: 1300,                              // Masse ohne Modell (Pkw); Schaden × 2·m_anderer/(m_eigen + m_anderer) (W46 Fassung 2)
    flucht_m: 40, flucht_s: 300,                 // Fahrerflucht: mehr als 40 m weg in den ersten 5 Spielminuten (W48)
    werkstatt_m: 30, werkstatt_dm: 750, werkstatt_s: 600, steht_v: 1, auf_dm: 10, min_dm: 10   // Werkstatt (W49)
  };
  const ARTEN = {
    unfall_person: { hoeren: 20, sehen: 40, schwere: 2, klasse: 'verbrechen' },   // der Spieler fährt einen Läufer an (fahrlässige Körperverletzung)
    fahrerflucht: { hoeren: 0, sehen: 40, schwere: 1, klasse: 'verbrechen' }      // StGB § 142
  };
  const SCHWERE = { unfall_person: 2, fahrerflucht: 1 };
  function eintragen(tab) { for (const k of Object.keys(ARTEN)) if (!tab[k]) tab[k] = Object.assign({}, ARTEN[k]); return tab; }
  const zustandVon = w => (w && w.zustand !== undefined ? w.zustand : 100);
  // AUSBAU-B Anfang (B8 Tuning, Lauf 9, Auftrag 2026-11-29-0647-ausbau-b): Panzer am Wagen – Schaden × (1 − 0,22 je Stufe), ab Stufe 2 hält er 35 % je weitere Stufe mehr aus, Masse × (1 + 0,12 je Stufe)
  // (altes Spiel, Garage und Tuning: dmg 1 − 0,22·p, hp × (1 + 0,35·(p − 1)), mass × (1 + 0,12·p); W53 Fassung 2). Die Masse wirkt im Stoß zusätzlich über den Faktor 2·m_anderer/(m_eigen + m_anderer) (W46 Fassung 2).
  const PANZER = { schaden: 0.22, haltbar: 0.35, masse: 0.12 };
  const panzerStufe = w => (w && w.tuning && w.tuning.panzer) || 0;
  const panzerSchaden = w => (1 - PANZER.schaden * panzerStufe(w)) / (1 + PANZER.haltbar * Math.max(0, panzerStufe(w) - 1)), panzerMasse = w => 1 + PANZER.masse * panzerStufe(w);
  // AUSBAU-B Ende

  class Schaden {
    constructor(o) {
      if (!o || !o.verkehr) throw new Error('Schaden braucht den Verkehr (o.verkehr)');
      this.o = o; this.V = o.verkehr; this.P = o.polizei || null; this.PW = o.polizeiwagen || null; this.G = o.geld || null; this.WK = o.werkstaetten || [];
      this.R = Object.assign({}, REGELN, o.regeln || {}); this.spieler_auto = o.spieler_auto || (() => null); this.sichtbar = o.sichtbar || (() => false); this.lage = o.lage || (w => w);
      this.besitzer = o.besitzer || (() => null); this.masse = o.masse || (() => null); this.geparkt = new Map(); this.sp_alt = null; this.nfern = 0;
      this.welt = null; this.runde = 0; this.warte = []; this.unfallwagen = new Map(); this.flucht = []; this.rep = null; this.beruehrt = [];
      this.z = { stoesse: 0, waende: 0, unfaelle: 0, unfallwagen: 0, weiter: 0, wracks: 0, abgeschleppt: 0, angefahren: 0, fluchten: 0, reparaturen: 0, abgelehnt: 0 };
      if (this.P) this.P.R = Object.assign({}, this.P.R, { schwere: Object.assign({}, this.P.R.schwere, SCHWERE) });
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => { const d = e.daten || {}; if (d.wer === 'spieler') this.warte.push(e); }, ['unfall', 'rempler', 'angefahren']);
      // nach einer Festnahme gilt die Wartepflicht nicht mehr (Befund 9)
      welt.ereignisse.hoere(() => { this.flucht = []; }, ['festnahme']); }
    m_von(w) { const m = w ? this.masse(w) : null; return (m > 0 ? m : this.R.masse_kg) * panzerMasse(w); }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    melde(art, x, y, reichweite, dauer_s, daten) { return this.welt.ereignisse.melde(art, { x, y, reichweite, dauer: dauer_s * this.welt.uhr.tempo, von: 'schaden', daten }); }
    zustand_von(w) { return zustandVon(w); }
    stufe(w) { const z = zustandVon(w); return z <= 0 ? 'kaputt' : z < this.R.raucht ? 'raucht' : z < this.R.beschaedigt ? 'beschaedigt' : 'heil'; }
    nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    // ---------- Schaden ----------
    treffe(w, v, spieler, gegen) {
      const R = this.R; if (!w || !(v >= R.ab_v)) return 0;
      // der leichtere Wagen nimmt mehr Schaden (Wand: wie ein gleich schwerer Gegner)
      const m = this.m_von(w), mo = gegen === undefined ? m : gegen, f = 2 * mo / (m + mo);
      const vor = zustandVon(w), nach = Math.max(0, vor - R.k * v * v * f * panzerSchaden(w)); w.zustand = nach; if (!this.beruehrt.includes(w)) { this.beruehrt.push(w); if (this.beruehrt.length > 64) this.beruehrt.shift(); }
      if (spieler) {
        const p = this.welt.spieler, id = w.id || null;
        if (vor >= R.beschaedigt && nach < R.beschaedigt) this.melde('auto_beschaedigt', p.x, p.y, 0, 10, { wagen: id, zustand: nach });
        if (vor >= R.raucht && nach < R.raucht) this.melde('auto_raucht', p.x, p.y, 0, 10, { wagen: id, zustand: nach });
        if (nach <= 0 && !w.kaputt) { w.kaputt = true; this.melde('auto_kaputt', p.x, p.y, 0, 10, { wagen: id }); }
      } else if (nach <= 0) w.kaputt = true;
      return vor - nach;
    }
    // Anprall an eine Wand (Motor: Betrag des Tempos)
    stoss(v) { const w = this.spieler_auto(); if (!w || !(v >= this.R.ab_v)) return 0; this.z.waende++; return this.treffe(w, v, true); }
    // Wartepflicht am Unfallort; mehrere Stöße bis 40 m auseinander sind ein Unfallort (Befund 8)
    wartepflicht(x, y, t, ev, a) { const F = this.flucht.find(q => Math.hypot(q.x - x, q.y - y) <= this.R.flucht_m); if (F) { if (a && !F.a) F.a = a; return; } this.flucht.push({ x, y, t, ev, a }); }
    // ---------- Werkstatt ----------
    offen(auf) { if (!auf) return true; const t = this.jetzt(), tag = Math.floor(t / 86400) % 7, min = Math.floor((t % 86400) / 60), z = tag < 5 ? auf.werktag : tag === 5 ? auf.samstag : auf.sonntag; return !!z && min >= z[0] && min < z[1]; }
    repariere() {
      const R = this.R, w = this.spieler_auto(); if (!w) return this.nein('zu_fuss'); if (this.rep) return this.nein('laeuft');
      const q = this.lage(w); if (Math.abs(q.v || 0) >= R.steht_v) return this.nein('faehrt'); const z = zustandVon(w); if (z >= 100) return this.nein('heil');
      let Wk = null, bd = Infinity; for (const k of this.WK) { const d = Math.hypot(k.x - q.x, k.y - q.y); if (d <= R.werkstatt_m && d < bd) { bd = d; Wk = k; } }
      if (!Wk) return this.nein('zu_weit'); if (!this.offen(Wk.auf)) return this.nein('geschlossen'); if (!this.G) return this.nein('kein_geld');
      const dm = Math.max(R.min_dm, Math.round(R.werkstatt_dm * (100 - z) / 100 / R.auf_dm) * R.auf_dm);
      this.G.topf('kasse:' + Wk.id, 'kasse', Wk.id); if (!this.G.bezahle('kasse:' + Wk.id, dm * 100, { grund: 'werkstatt' })) return this.nein('zu_wenig');
      this.rep = { w, Wk, bis: this.jetzt() + R.werkstatt_s, dm }; this.z.reparaturen++;
      return { ok: true, werkstatt: Wk.id, dm, bis: this.rep.bis };
    }
    // ---------- Stufe 'folgen' ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const R = this.R, V = this.V, t = welt.uhr.t, sp = welt.spieler;
      // Sprung (Entwickler, Gewahrsam): die Wartepflicht gilt nicht mehr (Befund 9)
      if (this.sp_alt && Math.hypot(sp.x - this.sp_alt.x, sp.y - this.sp_alt.y) > 30) this.flucht = []; this.sp_alt = { x: sp.x, y: sp.y };
      // Stöße des Spielers (B4)
      const w = this.warte; this.warte = [];
      for (const e of w) {
        const d = e.daten || {}, c = this.spieler_auto();
        if (e.art === 'angefahren') { this.z.angefahren++; const nr = this.melde('unfall_person', e.x, e.y, ARTEN.unfall_person.hoeren, 60, { opfer: d.opfer, v: d.v }); this.wartepflicht(e.x, e.y, t, nr, null); continue; }
        this.z.stoesse++;
        // getroffen: ein Wagen des Zufallsverkehrs, ein stehender Wagen aus B6 (Schaden am Besitzer-Wagen), ein geparkter Wagen; Wagen der Kerne (Bus, Bahn, Taxi, Polizei, Lieferwagen) nehmen keinen Schaden (Befunde 4, 6, 7)
        const a = d.auto !== undefined ? V.autos.find(x => x.nr === d.auto) : null, eig = a ? this.besitzer(a) : null;
        const ziel = eig || (a && !a.typ && !a.einsatz ? a : null), gp = d.geparkt !== undefined ? d.geparkt : null;
        const m_c = this.m_von(c), m_a = a ? this.m_von(eig || a) : this.R.masse_kg;
        if (c) this.treffe(c, d.v, true, m_a);
        if (ziel) this.treffe(ziel, d.v, false, m_c);
        if (gp !== null) { const z0 = this.geparkt.has(gp) ? this.geparkt.get(gp) : 100, o = { zustand: z0 }; this.treffe(o, d.v, false, m_c); this.geparkt.set(gp, o.zustand); if (this.geparkt.size > 500) this.geparkt.delete(this.geparkt.keys().next().value); }
        const unfall = e.art === 'unfall' && d.v >= R.unfall_v;
        if (!unfall) continue; this.z.unfaelle++;
        // Wartepflicht nur bei fremdem Schaden (nicht am eigenen stehengelassenen Wagen)
        if (eig) continue;
        const U = ziel === a && a ? this.unfallwagen.get(a.nr) : null;
        if (a && ziel === a && !U) { this.unfallwagen.set(a.nr, { a, evs: [e.nr], t0: t, wunsch0: a.wunsch, wrack: zustandVon(a) <= 0 }); this.z.unfallwagen++; }
        else if (U) { U.evs.push(e.nr); if (zustandVon(a) <= 0) U.wrack = true; }
        if (ziel || gp !== null) this.wartepflicht(e.x, e.y, t, e.nr, ziel === a && a ? a : null);
      }
      // Unfallwagen: steht (Unfallaufnahme), dann weiter; Wrack fort, sobald keiner hinsieht
      for (const [nr, U] of [...this.unfallwagen]) {
        const a = U.a; if (!V.autos.includes(a)) { this.unfallwagen.delete(nr); continue; }
        if (U.wrack || zustandVon(a) <= 0) { U.wrack = true; a.wunsch = 0; a.steht = 0; a.warten = 0; a.haengt = 0;
          if (!V.imBlick(a, this.sichtbar)) { V.entferne(a, 'abgeschleppt'); this.unfallwagen.delete(nr); this.z.abgeschleppt++; } continue; }
        const alter = t - U.t0, offen = !!(this.PW && this.PW.unfaelle && this.PW.unfaelle.some(j => U.evs.includes(j.ev)));
        if (alter < R.bleib_s || (offen && alter < R.bleib_max_s)) { a.wunsch = 0; a.steht = 0; a.warten = 0; a.haengt = 0; }
        else { a.wunsch = U.wunsch0; this.unfallwagen.delete(nr); this.z.weiter++; }
      }
      // Fahrerflucht: mehr als 40 m vom Unfallort in den ersten 5 Spielminuten
      for (const F of [...this.flucht]) {
        if (t - F.t > R.flucht_s) { this.flucht.splice(this.flucht.indexOf(F), 1); continue; }
        if (Math.hypot(sp.x - F.x, sp.y - F.y) > R.flucht_m) { this.flucht.splice(this.flucht.indexOf(F), 1); this.z.fluchten++; const nr = this.melde('fahrerflucht', F.x, F.y, 0, 60, { unfall: F.ev });
          // der Fahrer des getroffenen Wagens hat das Auto gesehen und ruft an (wie ein Melder aus der Ferne; Befund 15)
          if (F.a && V.autos.includes(F.a)) this.melde('zeuge_will_melden', F.x, F.y, 0, 60, { ereignis: nr, art: 'fahrerflucht', nr: -(2000000 + (++this.nfern)), beschreibung: true }); }
      }
      // Reparatur
      if (this.rep) { const Q = this.rep; if (this.spieler_auto() === Q.w) Q.w.v = 0;
        if (t >= Q.bis) { Q.w.zustand = 100; Q.w.kaputt = false; this.rep = null; this.melde('auto_repariert', Q.Wk.x, Q.Wk.y, 0, 10, { wagen: Q.w.id || null, werkstatt: Q.Wk.id, dm: Q.dm }); } }
    }
    // Gleichlauf: ohne Stoß, Unfall und Reparatur nichts (die Welt mit und ohne Kern ist dann gleich)
    zustand() {
      if (!this.beruehrt.length && !this.unfallwagen.size && !this.flucht.length && !this.rep) return [];
      const z = [this.unfallwagen.size, this.flucht.length, this.rep ? this.rep.bis : -1]; for (const w of this.beruehrt) z.push(zustandVon(w)); return z;
    }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest vergleicht die Prüfsumme): ein Testwagen prallt dreimal an eine Wand, dann eine Minute Welt
  function probelauf(GS, M, D, saat = 11) {
    const T = GS.baue(M, D, { saat, start: 14 * 3600, messen: false, nur: ['verkehr', 'fuss', 'geld', 'npc', 'polizei', 'polizei2', 'polizeiwagen', 'schaden'] }); T.W.schritt();
    const w = { id: 'PL', farbe: 1, x: T.W.spieler.x, y: T.W.spieler.y, a: 0, v: 0, l: 4.4, b: 1.75 }; T.auto = w;
    if (T.SC) { T.SC.stoss(8); T.SC.stoss(12); T.SC.stoss(6); } T.W.laufe_echt(2);
    return { summe: T.W.pruefsumme(), zustand: +zustandVon(w).toFixed(2), stufe: T.SC ? T.SC.stufe(w) : null };
  }

  const SC = { Schaden, REGELN, ARTEN, SCHWERE, eintragen, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = SC; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Schaden3: SC });
})(typeof window !== 'undefined' ? window : globalThis);
