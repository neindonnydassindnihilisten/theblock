// THE BLOCK – Lieferwagen für Karte 3 (Gamedesign-Lauf 3, 25.11.2026, Auftrag 2026-11-25-1521-gamedesign; Bauzettel docs/plan/bauzettel-lieferwagen-gd.md).
// Schlank nach der Richtung des Projektinhabers (25.11., 13:46, „nicht so deep … GTA ähnlich“): nur in der Nähe des Spielers wird aus einer Lieferung
// des Kerns Wirtschaft (src/k3/wirtschaft.js, unverändert) eine Szene wie in GTA V – Wagen kommt außer Sicht in den Verkehr, parkt am Bordstein vor dem Laden,
// steht beim Entladen, parkt aus und wird normaler Verkehr. Fern bleibt die Lieferung eine Zahl. Der Wagen liest die Wirtschaft nur, er schreibt nichts hinein.
// Bordstein-Plätze des Wagens tragen im Verkehr den Wert 'liefer' (der Motor zeichnet nur 'fest', die Blase parkt nur 'fest' aus). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const V3 = (wurzel.K3 && wurzel.K3.Verkehr3) || (typeof require !== 'undefined' ? require('./verkehr.js') : null);
  const WERTE = {
    nah_m: 200, vor_min: 30, steh_min: 15, spaet_min: 20, park_max_m: 60, nachbar_m: 6.5, ecke_m: 10, lkw_ende_m: 12,
    erz_m: [110, 230], weg_m: 260, weg_max_m: 300, ziel_m: [450, 2000], abfahrt_warten_min: 10, takt: 15,
    lkw_arten: ['kaufhalle', 'supermarkt', 'discounter', 'getraenke', 'getraenkemarkt', 'baumarkt'],
    lkw: { laenge: 7.5, breite: 2.4, hoehe: 2.9, klasse: 'gross' }, transporter: { laenge: 5.2, breite: 1.85, hoehe: 1.95, klasse: 'arbeiter' }, gleiten_runden: 45
  };
  const MARKE = 'liefer';

  class Lieferwagen {
    constructor(o) {
      this.w = o.wirtschaft; this.V = o.verkehr; this.T = Object.assign({}, WERTE, o.werte || {}); this.sichtbar = o.sichtbar || (() => false);
      this.wagen = []; this.szenen = new Map(); this.offen = new Map(); this.nahSeit = new Map(); this.tagWagen = new Map(); this.runde = 0;
      this.z = { erschienen: 0, direkt: 0, angekommen: 0, zu_spaet: 0, kein_platz: 0, kein_start: 0, im_blick: 0, mitgenommen: 0, verloren: 0, abgefahren: 0, abgeraeumt: 0 };
      const V = this.V, T = this.T;
      // Tür je Laden (Daten der Wirtschaft, sonst Mitte) und freie Kandidaten-Plätze bis park_max_m, nach Entfernung
      const tuer = new Map(); for (const l of (o.daten && o.daten.laeden) || []) if (l.tuer) tuer.set(l.id, l.tuer);
      this.tuer = L => tuer.get(L.id) || [L.x, L.y];
      this.kand = new Map();
      // Spuren für die Anfahrt (wie die Blase: länger als 40 m, nicht im Kreisel) und je Richtung die Spuren
      this.spuren = []; this.jeR = new Map();
      for (const s of V.seg.values()) if (s.art === 'spur') {
        (this.jeR.get(s.r) || this.jeR.set(s.r, []).get(s.r)).push(s);
        if (s.L.l > 40 && !V.N.richtungen[s.r].kreisel) { const m = V3.lage(s.L, s.L.l / 2); this.spuren.push({ s, x: m.x, y: m.y }); }
      }
    }
    art(L) { return this.T.lkw_arten.includes(L.art) ? this.T.lkw : this.T.transporter; }
    kandidaten(L) {                                                  // je Laden einmal: Plätze bis park_max_m von der Tür, Lkw als Paare benachbarter Plätze
      if (this.kand.has(L.id)) return this.kand.get(L.id);
      const t = this.tuer(L), T = this.T, d = p => Math.hypot(p.x - t[0], p.y - t[1]);
      const kurz = p => Math.min(...(this.jeR.get(p.richtung) || []).map(s => s.L.l));      // nicht an der Kreuzung: Abbiegen beim Ausparken streift sonst Geparkte (Messung 25.11.)
      // AUSBAU-B Anfang (Spur B, B1e, Auftrag 2026-11-28-1619-ausbau-b): nicht im Parkverbot des Verkehrs (verkehr.js parkverbot(); vorher 19 dieser Plätze in den Listen – Befund 8)
      const verbot = this.V.parkverbot ? this.V.parkverbot() : new Set();
      const nah = this.V.N.parken.filter(p => d(p) <= T.park_max_m && p.s >= T.ecke_m && p.s <= kurz(p) - T.ecke_m && !verbot.has(p.id)).sort((a, b) => d(a) - d(b) || (a.id < b.id ? -1 : 1));
      // AUSBAU-B Ende
      let k;
      if (this.art(L) === T.lkw) {
        // Lkw nur auf Straßen ohne Bordsteinplatz in den letzten 12 m vor der Kreuzung: beim Abbiegen schwenkt das Heck des 7,5-m-Kastens zum Bordstein
        // und streift dort Geparkte (Messung 25.11.: 7 von 7 Streifern in den Szenen kamen so; Befund Verkehr, siehe Bauzettel)
        const ende = r => { if (!this._ende) { this._ende = new Map(); for (const p of this.V.N.parken) this._ende.set(p.richtung, Math.max(this._ende.get(p.richtung) || 0, p.s)); } return this._ende.get(r) || 0; };
        k = []; for (const p of nah) for (const q of nah) if (p.richtung === q.richtung && q.s > p.s && q.s - p.s <= T.nachbar_m && ende(p.richtung) <= kurz(p) - T.lkw_ende_m) k.push([q, p]);   // vorn (größeres s), hinten
        k.sort((a, b) => Math.max(d(a[0]), d(a[1])) - Math.max(d(b[0]), d(b[1])));
      } else k = nah.map(p => [p]);
      this.kand.set(L.id, k); return k;
    }
    mitte(g) {                                                       // Lage des stehenden Wagens: Mitte seiner Plätze, Richtung des Bordsteins
      const P = g.plaetze.map(id => this.V.N.parken[this.pid(id)]); let x = 0, y = 0; for (const p of P) { x += p.x; y += p.y; }
      return { x: x / P.length, y: y / P.length, a: P[0].a };
    }
    pid(id) { if (!this._pid) { this._pid = new Map(); this.V.N.parken.forEach((p, i) => this._pid.set(p.id, i)); } return this._pid.get(id); }
    // zum Zeichnen: stehende Wagen (nach der Ankunft 1,5 s von der Spur an den Bordstein gleitend) und fahrende in voller Höhe (der Motor zeichnet Autos unter 6 m nur 1,45 m hoch)
    stehende() {
      const r = [];
      for (const g of this.wagen) {
        if (g.zustand === 'steht') { const m = this.mitte(g); let k = g.von ? Math.min(1, (this.runde - g.anRunde) / this.T.gleiten_runden) : 1;
          if (k < 1) { const da = Math.atan2(Math.sin(m.a - g.von.a), Math.cos(m.a - g.von.a)); m.x = g.von.x + (m.x - g.von.x) * k; m.y = g.von.y + (m.y - g.von.y) * k; m.a = g.von.a + da * k; }
          r.push(Object.assign(m, { laenge: g.laenge, breite: g.breite, hoehe: g.hoehe, nr: g.nr, laden: g.laden, zustand: 'steht' })); }
        else if (g.zustand === 'faehrt' && g.a) { const q = this.V.koerper(g.a); r.push({ x: q.x, y: q.y, a: q.a, laenge: g.laenge, breite: g.breite, hoehe: g.hoehe, nr: g.nr, laden: g.laden, zustand: 'faehrt' }); }
      }
      return r;
    }
    spurAm(p) {                                                      // Spur der Richtung, die dem Platz am nächsten liegt (zum Ausparken)
      let best = null, bd = Infinity; for (const s of this.jeR.get(p.richtung) || []) { const q = V3.lage(s.L, p.s), dd = Math.hypot(q.x - p.x, q.y - p.y); if (dd < bd) { bd = dd; best = s; } }
      return best;
    }
    haltBei(vorn, laenge) {                                          // Front des Wagens so, dass seine Mitte über den Plätzen liegt; nie hinter dem Spurende (sonst kommt er nie an)
      const kurz = Math.min(...(this.jeR.get(vorn.richtung) || []).map(s => s.L.l));
      return Math.min(vorn.s + laenge / 2 - (laenge > 6 ? 2.75 : 0), kurz - 1);
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.runde++; const V = this.V, T = this.T, jetzt = welt.uhr.t / 60, sp = welt.spieler;
      // jede Runde: Ankunft erkennen, bevor die Blase den Platz als 'fest' ausparken kann
      for (const g of this.wagen) if (g.zustand === 'faehrt') {
        if (!V.autos.includes(g.a)) this.ankunft(g, jetzt);
        else g.a.steht = 0;                                          // Szenen-Wagen: die Blase räumt Stehende ab 120 m ab (nur sie liest „steht“); festhängen zählt weiter über „warten“ (45 s, Verkehr)
      }
      if (this.runde % T.takt) return;
      // neue Lieferungen merken (die Wirtschaft nimmt sie zur Lieferzeit aus der Liste); jede Lieferung (Laden und Zeit) bekommt einen Vermerk; ein Wagen je Laden und Tag,
      // weitere Lieferungen desselben Tags gelten als „mitgenommen“ (zweiter Prüfer: getrennte Wagen je Ware verdoppelten die Wagen und ihre Konflikte)
      for (const e of this.w.lieferungen) {
        if (e.mm - T.vor_min > jetzt) break;
        const k = e.L.id + '@' + e.mm; if (!this.offen.has(k) && !this.szenen.has(k)) this.offen.set(k, { L: e.L, mm: e.mm, k });
      }
      for (const o of [...this.offen.values()]) {
        if (jetzt > o.mm + T.steh_min) { if (!this.szenen.has(o.k) && this.nahSeit.has(o.k)) this.vermerke(o, o.imBlick ? 'im_blick' : 'kein_start'); this.offen.delete(o.k); this.nahSeit.delete(o.k); continue; }
        if (this.szenen.has(o.k)) { this.offen.delete(o.k); this.nahSeit.delete(o.k); continue; }
        const t = this.tuer(o.L); if (Math.hypot(t[0] - sp.x, t[1] - sp.y) > T.nah_m) continue;   // fern: nur Zahl
        if (!this.nahSeit.has(o.k)) this.nahSeit.set(o.k, jetzt);
        const tag = o.L.id + '@' + Math.floor(o.mm / 1440); if (this.tagWagen.has(tag)) { this.vermerke(o, 'mitgenommen'); continue; }
        const frei = this.kandidaten(o.L).find(k => k.every(p => !V.belegt.has(p.id)));
        if (!frei) { this.vermerke(o, 'kein_platz'); continue; }
        if (jetzt < o.mm) { if (this.anfahrt(o, frei, sp, jetzt)) this.vermerke(o, 'wagen'); }
        else if (this.nahSeit.get(o.k) >= o.mm) { if (!frei.some(p => this.sichtbar(p))) { this.stelle_hin(o, frei, jetzt); this.vermerke(o, 'wagen'); } else o.imBlick = true; }   // nur wer erst beim Entladen kommt; Platz im Blick → kein Wagen
      }
      if (this.runde % (T.takt * 240) === 0) { for (const [k, v] of this.szenen) if (v.mm < jetzt - 1440) this.szenen.delete(k); for (const [k, mm] of this.tagWagen) if (mm < jetzt - 1440) this.tagWagen.delete(k); }   // nach einem Spieltag vergessen
      for (const g of this.wagen) {
        if (g.zustand === 'faehrt' && jetzt > g.mm + T.spaet_min) this.aufgeben(g, jetzt);
        else if (g.zustand === 'steht') {
          const m = this.mitte(g), seh = this.sichtbar(m);
          if (!seh && Math.hypot(m.x - sp.x, m.y - sp.y) > T.weg_m) this.raeume(g, jetzt);
          else if (jetzt >= g.bis) { if (!this.abfahrt(g, jetzt) && jetzt >= g.bis + T.abfahrt_warten_min && !seh) this.raeume(g, jetzt); }
        }
      }
      if (this.wagen.length > 64) this.wagen = this.wagen.filter(g => g.zustand !== 'fertig' || g.ende > jetzt - 60);
    }
    vermerke(o, grund) { this.szenen.set(o.k, { grund, mm: o.mm }); if (grund === 'wagen') this.tagWagen.set(o.L.id + '@' + Math.floor(o.mm / 1440), o.mm); else this.z[grund]++; }
    grund(k) { const v = this.szenen.get(k); return v ? v.grund : undefined; }
    neuerWagen(o, plaetze, zustand, jetzt) {
      const A = this.art(o.L), g = { nr: 0, laden: o.L.id, mm: o.mm, key: o.k, plaetze: plaetze.map(p => p.id), zustand, laenge: A.laenge, breite: A.breite, hoehe: A.hoehe, klasse: A.klasse,
        erschienen: jetzt, an: null, bis: null, ende: null, grund: null, a: null, seg: null, parks: this.haltBei(plaetze[0], A.laenge) };
      this.wagen.push(g); this.z.erschienen++; return g;
    }
    anfahrt(o, plaetze, sp, jetzt) {                                  // kürzester Weg aus bis zu 60 Proben; der ganze Weg bleibt in der Nähe (sonst räumt die Blase ab)
      const V = this.V, T = this.T, A = this.art(o.L), vorn = plaetze[0], gross = A === T.lkw, R = V.N.richtungen;
      let best = null;
      for (let k = 0; k < 60; k++) {
        const q = this.spuren[this.zufall.ganz(this.spuren.length)], d = Math.hypot(q.x - sp.x, q.y - sp.y);
        if (d < T.erz_m[0] || d > T.erz_m[1]) continue;
        const kl = R[q.s.r].kl; if (gross && (kl === 'wohn' || kl === 'gasse')) continue;
        const pos = this.zufall.zwischen(4, q.s.L.l - 30), p = V3.lage(q.s.L, pos);
        const dp = Math.hypot(p.x - sp.x, p.y - sp.y);
        if (q.s.r === vorn.richtung || this.sichtbar(p) || dp < T.erz_m[0] || dp > T.erz_m[1]) continue;
        const weg = V.weg(q.s.r, vorn.richtung, gross); if (!weg) continue;
        let laenge = q.s.L.l - pos, nah = true;
        for (const bid of weg) { const r = V.N.boegen[bid].nach[0]; laenge += r === vorn.richtung ? vorn.s : V.rlen[r]; if (this.endenR(r).slice(0, r === vorn.richtung ? 1 : 2).some(m => Math.hypot(m[0] - sp.x, m[1] - sp.y) > T.weg_m - 10)) { nah = false; break; } }   // Zielstraße nur bis zum Platz
        if (!nah || laenge > T.weg_max_m || (best && laenge >= best.laenge)) continue;
        if (!V.platzFrei(q.s.id, pos, q.s.v0 * 0.7)) continue;
        best = { q, pos, weg, laenge };
      }
      if (!best) return false;
      const g = this.neuerWagen(o, plaetze, 'faehrt', jetzt), q = best.q;
      const a = V.neu(q.s.id, best.pos, { v: q.s.v0 * 0.7, klasse: A.klasse, laenge: A.laenge, typ: 'lieferwagen' });
      a.weg = best.weg; a.ziel = vorn.richtung; a.parkziel = vorn.id; a.parks = g.parks; V.belegt.set(vorn.id, a.nr);
      for (const p of plaetze.slice(1)) V.belegt.set(p.id, MARKE);
      g.nr = a.nr; g.a = a; g.weg_m = Math.round(best.laenge); return true;
    }
    endenR(r) { const P = this.jeR.get(r)[0].L.p; return [P[0], P[P.length - 1]]; }   // Anfang und Ende der Richtung
    stelle_hin(o, plaetze, jetzt) {                                   // Spieler kommt während des Entladens: Wagen steht schon da (nur außer Sicht)
      const g = this.neuerWagen(o, plaetze, 'steht', jetzt); g.nr = ++this.V.nr; g.an = jetzt; g.bis = o.mm + this.T.steh_min; g.seg = this.spurAm(plaetze[0]).id;
      for (const p of plaetze) this.V.belegt.set(p.id, MARKE); this.z.direkt++;
    }
    ankunft(g, jetzt) {
      const V = this.V;
      if (V.geparkt.has(g.nr)) {
        V.geparkt.delete(g.nr); for (const id of g.plaetze) V.belegt.set(id, MARKE);
        g.von = V.koerper(g.a); g.anRunde = this.runde;
        g.zustand = 'steht'; g.an = jetzt; g.bis = Math.max(g.mm, jetzt) + this.T.steh_min; g.seg = g.a.seg; g.a = null; this.z.angekommen++;
      } else { this.gib_frei(g); g.zustand = 'fertig'; g.grund = 'verloren'; g.ende = jetzt; g.a = null; this.z.verloren++; }   // vom Verkehr entfernt (hing oder weit weg)
    }
    aufgeben(g, jetzt) {                                              // zu spät: Platz frei, der Wagen fährt als normales Auto weiter
      const V = this.V, a = g.a; if (V.belegt.get(a.parkziel) === a.nr) V.belegt.delete(a.parkziel); a.parkziel = null;
      this.gib_frei(g); g.zustand = 'fertig'; g.grund = 'zu_spaet'; g.ende = jetzt; g.a = null; this.z.zu_spaet++;
    }
    abfahrt(g, jetzt) {
      const V = this.V, T = this.T, seg = V.seg.get(g.seg), pos = Math.min(g.parks, seg.L.l - 0.5);
      if (!V.platzFrei(g.seg, pos, 0)) return false;
      this.gib_frei(g);
      const a = V.neu(g.seg, pos, { v: 0, klasse: g.klasse, laenge: g.laenge, typ: 'lieferwagen' }); a.nr = g.nr;
      const p = V3.lage(seg.L, pos); let ok = false;   // kein Gleiten vom Bordstein (Versuch 25.11.: das gleitende Rechteck streifte 6-mal Geparkte) – der Wagen springt wie jedes ausparkende Auto auf die Spur
      for (let t = 0; t < 8 && !ok; t++) { const z = this.spuren[this.zufall.ganz(this.spuren.length)], dz = Math.hypot(z.x - p.x, z.y - p.y), kl = V.N.richtungen[z.s.r].kl;
        if (g.laenge > 6 && (kl === 'wohn' || kl === 'gasse')) continue; if (dz > T.ziel_m[0] && dz < T.ziel_m[1]) ok = V.fahrt(a, z.s.r); }
      if (!ok) { a.weg = []; a.ziel = null; }
      g.zustand = 'fertig'; g.grund = 'abgefahren'; g.ende = jetzt; this.z.abgefahren++; return true;
    }
    raeume(g, jetzt) { this.gib_frei(g); g.zustand = 'fertig'; g.grund = 'abgeraeumt'; g.ende = jetzt; this.z.abgeraeumt++; }
    gib_frei(g) { for (const id of g.plaetze) if (this.V.belegt.get(id) === MARKE) this.V.belegt.delete(id); }
    // ---------- Prüfung, Gleichlauf ----------
    pruefe() {
      let soll = 0, ist = 0; for (const g of this.wagen) soll += g.zustand === 'steht' ? g.plaetze.length : g.zustand === 'faehrt' ? g.plaetze.length - 1 : 0;
      for (const v of this.V.belegt.values()) if (v === MARKE) ist++;
      return { liefer_belegung: ist - soll };
    }
    zustand() { const r = [this.wagen.length, this.z.erschienen, this.z.angekommen, this.z.abgefahren]; for (const g of this.wagen) r.push(g.nr, g.zustand === 'faehrt' ? 1 : g.zustand === 'steht' ? 2 : 3); return r; }
  }

  const L3 = { Lieferwagen, WERTE, MARKE };
  if (typeof module !== 'undefined' && module.exports) module.exports = L3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Lieferwagen3: L3 });
})(typeof window !== 'undefined' ? window : globalThis);
