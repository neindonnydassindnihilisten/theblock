// THE BLOCK – Wirtschaft I für Karte 3 (Gamedesign-Lauf 2, 25.11.2026, Auftrag 2026-11-25-1221-gamedesign; Bauzettel docs/plan/bauzettel-wirtschaft-gd.md).
// Entscheidungen des Projektinhabers (gamedesign-1125.md, Abschnitt 3 „Wirtschaft“ und Nachtrag 11:21): Waren mit Lager, Läden mit Lager und Kasse, Lieferungen,
// Preise steigen bei Mangel, Grundwert echte Preise 1996; Benannte wirtschaften (Lohn, Miete, Einkäufe füllen die Kassen); übrige Bewohner als Zahlen je Haus;
// ~5 % Wohlhabende; echter Monatstakt. Alles Übrige: entschieden nach Vorschlag, kippbar (Tabellen in daten/wirtschaft.json).
// Jeder Pfennig liegt in einem Geld-Topf (src/k3/geld.js) und bewegt sich nur über buche / schoepfe('start'|'auswaerts') / vernichte('auswaerts').
// Ferne Stufe („ausgewählt, nicht ausgeführt“, verbindungen.md 1): jedes Haus und jeder Laden wird einmal je Spieltag in seiner Spielminute gerechnet,
// Monatsdinge beim ersten Tag eines neuen Monats. Kein Zufall nötig. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const pf = dm => Math.round(dm * 100);
  const TAGTYP = w => (w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag');
  const TAG = 1440;

  class Wirtschaft {
    constructor(o) {
      const D = o.daten, T = o.tabellen, G = o.geld; this.T = T; this.G = G; this.welt = null;
      this.z = { besuche: 0, kauf: 0, kein_geld: 0, zu: 0, leer: 0, bestellt: 0, geliefert: 0, zufluss_pf: 0, abfluss_pf: 0, verpasst_pf: 0, ueber_kapazitaet_pf: 0, lohn_unbezahlt_pf: 0, kosten_unbezahlt_pf: 0 };
      this.markt = G.topf('markt', 'markt', 'stadt');                // Kaufkraft unterwegs: von den Häusern bezahlt, noch nicht beim Laden abgerechnet
      this.pool = G.topf('hh:lohn', 'hh', 'stadt');                  // Löhne und Entnahmen an Bewohner, die keine Benannten sind
      this.minute = null; this.monat = 0; this.poolAnteil = 0; this.lieferungen = [];
      // ---------- Läden ----------
      this.laeden = new Map(); const LA = D.laeden;
      LA.forEach((l, i) => {
        const A = T.arten[l.art], k = G.topf('kasse:' + l.id, 'kasse', l.id);
        const ap = l.ap || 0, g = T.gewerbemiete_grenze, miete = pf(ap <= g[0] ? T.gewerbemiete.klein : ap <= g[1] ? T.gewerbemiete.mittel : T.gewerbemiete.gross);
        const L = { id: l.id, i, art: l.art, A, gruppe: A.gruppe || l.art, x: l.x, y: l.y, ap, auf: l.auf, kette: !!A.kette, gewerbe: !!A.gewerbe, dienst: !A.gewerbe && !A.waren.length, name: l.name,
          kasse: k.id, nachfrage: 0, miete_pf: miete, benannte: [], tag: -1, mon: 0, offen_tage: 0,
          ware: A.waren.map(w => ({ n: w[0], grund_pf: pf(w[1]), ek_pf: Math.round(pf(w[1]) * A.ek), anteil: w[2], bestand: 0, soll: 0, absatz: 0, verkauft: 0, bestellt: 0, heute: 0 })),
          z: { tage: 0, monate: 0, umsatz_pf: 0, verpasst_pf: 0, not: 0 } };
        for (const t of ['werktag', 'werktag', 'werktag', 'werktag', 'werktag', 'samstag', 'sonntag']) if (l.auf && l.auf[t]) L.offen_tage++;
        L.fix_pf = ap * pf(T.lohnkosten) + miete;
        // Kapazität: höchstens so viel Umsatz je Öffnungstag, wie die Plätze schaffen (Rest kauft man woanders)
        L.kap_tag_pf = A.kat.length && L.offen_tage ? Math.round(Math.max(1, ap) * pf(T.kapazitaet_je_platz[A.kat[0][0]]) / 30 * 7 / L.offen_tage) : 0;
        this.laeden.set(l.id, L);
      });
      // ---------- Benannte ----------
      this.benannte = D.benannte.map((b, i) => ({ id: b.id, i, haus: b.haus, lage: b.lage, s: b.s, arbeit: b.arbeit && this.laeden.get(b.arbeit) || null,
        bar: G.topf('p:' + b.id, 'p', b.id).id, erspart: G.topf('pe:' + b.id, 'pe', b.id).id, besuche: b.besuche, mon: 0, z: { monate: 0 } }));
      for (const b of this.benannte) if (b.arbeit) b.arbeit.benannte.push(b);
      // Bank-Töpfe aus Paket 1: Gebühren gehen an den Laden, an dem der erste Automat der Bank steht (geld-orte.json → laden)
      this.bankLaden = new Map(); if (G.automaten) for (const a of G.automaten.values()) if (!this.bankLaden.has(a.bank) && this.laeden.has(a.laden)) this.bankLaden.set(a.bank, a.laden);
      this.besuche = { werktag: new Map(), samstag: new Map(), sonntag: new Map() };   // Minute → [[Benannter, Laden, Tätigkeit]]
      for (const b of this.benannte) for (const t in b.besuche) for (const [m, lid, was] of b.besuche[t]) { const L = this.laeden.get(lid); if (!L) continue; const q = this.besuche[t]; (q.get(m) || q.set(m, []).get(m)).push([b, L, was]); }
      // ---------- Häuser: Ziele der Kaufkraft (nächste Läden je Art, Gewicht 1/Entfernung; zu weit → auswärts) ----------
      const jeGr = new Map(); for (const L of this.laeden.values()) if (!L.gewerbe) (jeGr.get(L.gruppe) || jeGr.set(L.gruppe, []).get(L.gruppe)).push(L);
      const gruppen = new Map(); for (const [art, A] of Object.entries(T.arten)) if (!A.gewerbe && A.kat.length && !gruppen.has(A.gruppe || art)) gruppen.set(A.gruppe || art, A);
      this.haeuser = D.haeuser.map((h, i) => {
        const H = { id: h.id, i, x: h.x, y: h.y, v: h.v, s: h.s, b: h.b, topf: G.topf('hh:' + h.id, 'hh', h.id).id, ziele: [], abfluss_dm: 0, tag: -1, mon: 0, z: { tage: 0, monate: 0 } };
        for (const [k, dm] of Object.entries(T.ausgaben_kopf)) H.abfluss_dm += dm * T.abfluss[k];
        for (const [gr, A] of gruppen) {
          let dm = 0; for (const [k, a] of A.kat) dm += T.ausgaben_kopf[k] * (1 - T.abfluss[k]) * a;
          const nah = (jeGr.get(gr) || []).map(L => [Math.hypot(L.x - h.x, L.y - h.y), L]).filter(e => e[0] <= T.reichweite_m).sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1)).slice(0, T.laeden_je_art);
          if (!nah.length) { H.abfluss_dm += dm; continue; }
          const gw = nah.map(e => 1 / Math.max(30, e[0])), s = gw.reduce((a, b) => a + b, 0);
          nah.forEach((e, j) => H.ziele.push([e[1], dm * gw[j] / s]));
        }
        return H;
      });
      // ---------- Spielminute je Haus, Laden, Benanntem (reihum über den Tag verteilt) ----------
      this.slot = Array.from({ length: TAG }, () => ({ h: [], l: [], b: [] }));
      this.haeuser.forEach((H, i) => this.slot[Math.floor(i * TAG / this.haeuser.length)].h.push(H));
      [...this.laeden.values()].forEach((L, i) => this.slot[Math.floor(i * TAG / this.laeden.size)].l.push(L));
      this.benannte.forEach((B, i) => this.slot[Math.floor(i * TAG / this.benannte.length)].b.push(B));
      // ---------- Anfang: erster Monat verfügbar, Rücklage in der Kasse, Lager voll (Soll aus der erwarteten Nachfrage) ----------
      for (const H of this.haeuser) this._zu(H.topf, this.puffer_hh(H), 'start');   // Anfang: ein Monat Ausgaben und Miete als Puffer
      for (const B of this.benannte) { const e = pf(T.benannte_einkommen[B.lage] || 0), r = e - this.miete_b(B) - this.kosten_b(B, e); if (r > 0) this._zu(B.bar, r, 'start'); }
      const erw = new Map(); for (const H of this.haeuser) for (const [L, dm] of H.ziele) erw.set(L, (erw.get(L) || 0) + dm * H.b * T.ausgaben_faktor[H.s] / 30);
      for (const L of this.laeden.values()) {
        this._zu(L.kasse, T.ruecklage_monate * L.fix_pf, 'start');
        const d = erw.get(L) || 0;
        for (const x of L.ware) { x.absatz = d * x.anteil / (x.grund_pf / 100); x.soll = Math.ceil(T.lager_tage * x.absatz); x.bestand = x.soll; }
      }
      this.einkommen_summe = this.haeuser.reduce((s, H) => s + this.einkommen_hh(H), 0);
      // Anfang: im Topf der Bewohner liegt schon, was die Läden in einem Monat an Löhnen und Entnahmen in die Stadt zahlen (sonst springt die Geldmenge im zweiten Monat)
      let lohn = 0; for (const L of this.laeden.values()) {
        lohn += Math.max(0, L.ap - L.benannte.length) * pf(T.lohn_netto);
        if (!L.kette && !L.gewerbe) { let roh = 0; const d = erw.get(L) || 0; if (L.dienst) roh = pf(d * 30) * (1 - L.A.ek); else for (const x of L.ware) roh += pf(d * x.anteil * 30) * (1 - L.A.ek); lohn += Math.max(0, Math.round((roh - L.fix_pf) * T.entnahme_anteil)); }
      }
      this._zu(this.pool.id, lohn, 'start');
    }
    // ---------- Hilfen ----------
    einkommen_hh(H) { return pf(H.b * this.T.einkommen_kopf[H.s]); }
    miete_hh(H) { return pf(H.b * this.T.miete_kopf * this.T.miete_faktor[H.s]); }
    miete_b(B) { return this.T.benannte_mit_miete.includes(B.lage) ? pf(this.T.miete_kopf * this.T.miete_faktor[B.s]) : 0; }   // Schüler und „zu Hause“: Miete zahlt der Haushalt
    kosten_b(B, e) { return this.T.benannte_mit_miete.includes(B.lage) ? Math.round(e * this.T.auswaerts_anteil[B.s]) : 0; }
    _zu(topf, b, quelle) { if (b > 0 && this.G.schoepfe(topf, b, 's', quelle)) { this.z.zufluss_pf += b; return b; } return 0; }
    _ab(topf, b) { const T = this.G.stand(topf); b = Math.min(b, T.s + T.w); if (b > 0 && this.G.vernichte(topf, b, 'auswaerts')) { this.z.abfluss_pf += b; return b; } return 0; }
    _kosten(topf, b) { const g = this._ab(topf, b); this.z.kosten_unbezahlt_pf += b - g; return g; }   // Miete und feste Kosten; was fehlt, wird gezählt
    // AUSBAU-A (Paket A5b): Miete an den Spieler als Vermieter – so viel der Haushalt hat, was fehlt, zählt wie bei _kosten als unbezahlt
    _miete_an(topf, ziel, b) { const T = this.G.stand(topf), g = Math.min(b, T.s + T.w); if (g > 0 && !this.G.buche(topf, ziel, g, 'miete')) return this._kosten(topf, b); this.z.kosten_unbezahlt_pf += b - g; this.miete_vermieter_pf = (this.miete_vermieter_pf || 0) + g; return g; }
    _bu(von, nach, b) { const V = this.G.stand(von); b = Math.min(b, V.s + V.w); if (b > 0 && this.G.buche(von, nach, b, 'wirtschaft')) return b; return 0; }
    faktor(L, i) {                                                    // Preis steigt unter halbem Soll linear bis +30 % bei leerem Lager (Entscheidung 25.11.: „Preise steigen bei Mangel“)
      const x = L.ware[i], m = this.T.melde_anteil; if (!x.soll) return 1;
      const q = x.bestand / x.soll; if (q >= m) return 1;
      return 1 + this.T.mangel_max * (m - q) / m;
    }
    preis(L, i) { return Math.round(L.ware[i].grund_pf * this.faktor(L, i)); }
    offen(L, tag, mi) {
      if (!L.auf) return false;
      const a = L.auf[TAGTYP(((tag % 7) + 7) % 7)], v = L.auf[TAGTYP((((tag - 1) % 7) + 7) % 7)];
      if (a && mi >= a[0] && mi < a[1]) return true;
      return !!(v && v[1] > TAG && mi < v[1] - TAG);                  // über Mitternacht offen (Kneipe, Club) vom Vortag
    }
    // ---------- fester Schritt ----------
    verbinde(welt) { this.welt = welt; }
    // MH-M Ü2b: Sprung als allererster Schritt – die Minute beginnt bei „von“, nicht erst bei „bis“ (sonst fiele die ganze Zeit des Sprungs aus)
    springe(von, bis, welt) { if (this.minute === null) this.minute = Math.floor(von / 60) - 1; }
    schritt(dt, welt) {
      this.welt = welt; const jetzt = Math.floor(welt.uhr.t / 60);
      if (this.minute === null) this.minute = jetzt - 1;
      // auch nach einem Zeitsprung (Vorspulen) wird jede Minute nachgerechnet: kein Haus, Laden oder Monat fällt aus
      // MH-M Ü2: Meldungen tragen die Zeit ihrer Minute (Ereignisse.melde, e.t) – nach einem Sprung keine Flut in einer Minute
      while (this.minute < jetzt) { this.mm_t = (this.minute + 1) * 60; this.minute_rechnen(++this.minute); }
      this.mm_t = undefined;
    }
    minute_rechnen(mm) {
      const tag = Math.floor(mm / TAG), mi = mm - tag * TAG, mon = Math.floor(tag / this.T.monat_tage);
      if (mon > this.monat) { this.monat = mon; const P = this.G.stand(this.pool.id); this.poolAnteil = this.einkommen_summe ? Math.min(1, (P.s + P.w) / this.einkommen_summe) : 0; }   // Löhne der Läden aus dem Vormonat gehen an die Bewohner
      while (this.lieferungen.length && this.lieferungen[0].mm <= mm) this.liefern(this.lieferungen.shift());
      const S = this.slot[mi];
      for (const L of S.l) { if (L.mon < mon) this.laden_monat(L, mon); if (L.tag < tag) this.laden_tag(L, tag); }
      for (const H of S.h) { if (H.mon < mon) this.haus_monat(H, mon); if (H.tag < tag) this.haus_tag(H, tag); }
      for (const B of S.b) if (B.mon < mon) this.benannter_monat(B, mon);
      const bes = this.besuche[TAGTYP(tag % 7)].get(mi); if (bes) for (const [B, L, was] of bes) this.kaufe(B, L, tag, mi);
    }
    // ---------- Haus (Hintergrund): Monat und Tag ----------
    haus_monat(H, mon) {
      H.mon = mon; H.z.monate++;
      const e = this.einkommen_hh(H), lokal = this._bu(this.pool.id, H.topf, Math.round(e * this.poolAnteil));
      this._zu(H.topf, e - lokal, 'auswaerts');
      // AUSBAU-A (Paket A5b, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a): gehört das Haus dem Spieler (Haken vermieter, immobilien.js), geht die Miete in sein Mietfach statt nach auswärts – dieselbe Zahlung, anderes Ziel
      { const vm = this.vermieter ? this.vermieter(H) : null; if (vm) this._miete_an(H.topf, vm, this.miete_hh(H)); else this._kosten(H.topf, this.miete_hh(H)); }
      this._kosten(H.topf, Math.round(e * this.T.auswaerts_anteil[H.s]));
      const K = this.G.stand(H.topf), puffer = this.puffer_hh(H); if (K.s + K.w > puffer) this._ab(H.topf, K.s + K.w - puffer);   // Erspartes über dem Puffer: Sparbuch, Versicherung (auswärts)
    }
    puffer_hh(H) { const T = this.T; let a = 0; for (const v of Object.values(T.ausgaben_kopf)) a += v; return Math.round(T.spar_puffer_monate * (pf(H.b * T.ausgaben_faktor[H.s] * a) + this.miete_hh(H))); }
    haus_tag(H, tag) {
      H.tag = tag; H.z.tage++;
      const T = this.T, f = H.b * T.ausgaben_faktor[H.s] / 30, w = ((tag % 7) + 7) % 7, tt = TAGTYP(w);
      const teile = []; let summe = 0;
      for (const [L, dm] of H.ziele) { if (!L.auf || !L.auf[tt]) continue; const b = Math.round(pf(dm * f) * 7 / L.offen_tage); if (b > 0) { teile.push([L, b]); summe += b; } }
      const ab = pf(H.abfluss_dm * f), K = this.G.stand(H.topf), da = K.s + K.w;
      const q = summe + ab > da ? da / (summe + ab) : 1;               // reicht das Geld nicht, kauft das Haus anteilig weniger
      let bez = 0; for (const t of teile) { t[1] = Math.floor(t[1] * q); bez += t[1]; }
      if (bez > 0 && this._bu(H.topf, this.markt.id, bez) === bez) for (const [L, b] of teile) L.nachfrage += b;
      this._ab(H.topf, Math.floor(ab * q));
    }
    // ---------- Laden: Tag (Abrechnung der Nachfrage, Lager, Bestellung) und Monat (Lohn, Miete, Entnahme) ----------
    laden_tag(L, tag) {
      L.tag = tag; L.z.tage++;
      if (L.gewerbe) return;
      // zu an diesem Tag: die Nachfrage wartet bis zum nächsten Öffnungstag (kein Verkauf bei geschlossenem Laden)
      if (!L.auf || !L.auf[TAGTYP(((tag % 7) + 7) % 7)]) return;
      let D = L.nachfrage; L.nachfrage = 0; let ein = 0, mangel = 0;
      // Kapazität der Plätze: was darüber liegt, kauft man woanders
      if (L.kap_tag_pf && D > L.kap_tag_pf) { const u = D - L.kap_tag_pf; D = L.kap_tag_pf; this._ab(this.markt.id, u); this.z.ueber_kapazitaet_pf += u; L.z.verpasst_pf += u; }
      if (L.dienst) ein = D;
      else L.ware.forEach((x, i) => {
        const dm = Math.floor(D * x.anteil), p = this.preis(L, i), will = Math.floor(dm / p), st = Math.min(x.bestand, will);
        x.bestand -= st; x.verkauft += st; ein += st * p; mangel += (will - st) * p;
        L.nachfrage += dm - will * p;
        x.absatz = x.absatz * (1 - 1 / this.T.lager_tage) + (dm / x.grund_pf + x.heute) / this.T.lager_tage;
        x.heute = 0;
        x.soll = Math.ceil(this.T.lager_tage * x.absatz);
      });
      if (!L.dienst) L.nachfrage += D - L.ware.reduce((s, x) => s + Math.floor(D * x.anteil), 0);
      if (ein > 0) this._bu(this.markt.id, L.kasse, ein);
      if (L.dienst && ein > 0) this._ab(L.kasse, Math.round(ein * L.A.ek));
      L.z.umsatz_pf += ein;
      // was der Laden nicht auf Lager hat, kauft man woanders
      if (mangel > 0) { this._ab(this.markt.id, mangel); L.z.verpasst_pf += mangel; this.z.verpasst_pf += mangel; }
      L.ware.forEach((x, i) => {
        if (x.bestellt || x.bestand >= x.soll * this.T.melde_anteil || x.soll <= 0) return;
        const menge = x.soll - x.bestand; let lt = tag + 1; if (lt % 7 === 6) lt++;                  // sonntags keine Lieferung
        const mm = lt * TAG + this.T.lieferung_von + (L.i * 37 + i * 11) % (this.T.lieferung_bis - this.T.lieferung_von);
        x.bestellt = menge; this.z.bestellt++;
        const e = { mm, L, i, menge }; let j = this.lieferungen.length; while (j > 0 && this.lieferungen[j - 1].mm > mm) j--; this.lieferungen.splice(j, 0, e);
        this.welt && this.welt.ereignisse.melde('lieferung_bestellt', { t: this.mm_t, x: L.x, y: L.y, reichweite: 0, dauer: 60, von: L.id, daten: { laden: L.id, ware: x.n, menge, bestand: x.bestand, soll: x.soll } });
      });
    }
    liefern(e) {                                                       // bezahlt bei Lieferung; reicht die Kasse nicht, kommt nur, was bezahlt ist
      const L = e.L, x = L.ware[e.i], K = this.G.stand(L.kasse);
      let menge = Math.min(e.menge, Math.floor((K.s + K.w) / x.ek_pf)); const kosten = menge * x.ek_pf;
      if (kosten > 0 && this._ab(L.kasse, kosten) !== kosten) menge = 0;
      x.bestand += menge; x.bestellt = 0; this.z.geliefert++;
      this.welt && this.welt.ereignisse.melde('lieferung_da', { t: this.mm_t, x: L.x, y: L.y, reichweite: 0, dauer: 60, von: L.id, daten: { laden: L.id, ware: x.n, menge, kosten: menge * x.ek_pf } });
    }
    laden_monat(L, mon) {
      L.mon = mon; L.z.monate++; const T = this.T;
      if (L.gewerbe) this._zu(L.kasse, L.ap * pf(T.gewerbe_umsatz_je_platz), 'auswaerts');
      for (const [bank, lid] of this.bankLaden) if (lid === L.id) { const B = this.G.stand('bank:' + bank); if (B) this._bu(B.id, L.kasse, B.s + B.w); }
      const K = this.G.stand(L.kasse); if (K.s + K.w < L.fix_pf) { L.z.not++; }
      for (const B of L.benannte) { const b = this._bu(L.kasse, B.bar, pf(T.lohn_netto)); this.z.lohn_unbezahlt_pf += pf(T.lohn_netto) - b; this.benannte_kosten(B, pf(T.lohn_netto)); }
      const andere = Math.max(0, L.ap - L.benannte.length), soll = andere * pf(T.lohn_netto), b2 = this._bu(L.kasse, this.pool.id, soll); this.z.lohn_unbezahlt_pf += soll - b2;
      this._ab(L.kasse, L.ap * pf(T.lohnkosten - T.lohn_netto));     // Abgaben
      this._ab(L.kasse, L.miete_pf);
      const K2 = this.G.stand(L.kasse), ueber = K2.s + K2.w - T.ruecklage_monate * L.fix_pf;
      if (ueber > 0) { const e = Math.round(ueber * T.entnahme_anteil); if (L.kette) this._ab(L.kasse, e); else this._bu(L.kasse, this.pool.id, e); }   // Kette: Gewinn geht nach auswärts
    }
    // ---------- Benannte: Monat und Kauf bei einem Besuch ----------
    benannter_monat(B, mon) {
      B.mon = mon; B.z.monate++; const e = pf(this.T.benannte_einkommen[B.lage] || 0);
      // wer im Laden der Karte arbeitet, bekommt Lohn und zahlt seine Kosten, wenn der Laden abrechnet (erst Einnahme, dann Ausgabe)
      if (B.arbeit) return;
      this._zu(B.bar, e, 'auswaerts');
      this.benannte_kosten(B, e);
    }
    benannte_kosten(B, e) {
      const T = this.T;
      this._kosten(B.bar, this.miete_b(B));
      this._kosten(B.bar, this.kosten_b(B, e));
      const K = this.G.stand(B.bar), ueber = K.s + K.w - e; if (ueber > 0) this._bu(B.bar, B.erspart, ueber);
      const S = this.G.stand(B.erspart), zuviel = S.s + S.w - T.erspart_max_monate * e; if (zuviel > 0) this._ab(B.erspart, zuviel);   // darüber: Sparbuch, Versicherung (auswärts)
    }
    kaufe(B, L, tag, mi) {
      this.z.besuche++;
      if (!this.offen(L, tag, mi)) { this.z.zu++; return; }
      const K = this.G.stand(B.bar), da = K.s + K.w, bon = pf(L.A.bon || 0);
      if (L.dienst || L.gewerbe) {
        if (da < bon) { this.z.kein_geld++; return; }
        this._bu(B.bar, L.kasse, bon); this._ab(L.kasse, Math.round(bon * L.A.ek)); L.z.umsatz_pf += bon; this.z.kauf++; return;
      }
      const x = L.ware[0], p = this.preis(L, 0);
      if (x.bestand <= 0) { this.z.leer++; return; }
      const n = Math.min(Math.max(1, Math.round(bon / p)), x.bestand, Math.floor(da / p));
      if (n <= 0) { this.z.kein_geld++; return; }
      this._bu(B.bar, L.kasse, n * p); x.bestand -= n; x.verkauft += n; x.heute += n; L.z.umsatz_pf += n * p; this.z.kauf++;
    }
    // AUSBAU-A Anfang (Paket A10a, 29.11.2026, Auftrag 2026-11-29-0602-ausbau-a): der Spieler kauft ein Stück einer Ware wie ein Bewohner – Preis nach Lager (Mangel), Lager weniger, Umsatz;
    // Bargeld des Spielers (Schwarzgeld zuerst) in die Kasse. Offen und Nähe prüft der Kern, der kauft.
    spieler_kauft(L, name) {
      const i = L.ware.findIndex(x => x.n === name); if (i < 0) return { ok: false, grund: 'keine_ware' };
      const x = L.ware[i]; if (x.bestand <= 0) return { ok: false, grund: 'leer' };
      const p = this.preis(L, i); if (!this.G.bezahle(L.kasse, p, { grund: name })) return { ok: false, grund: 'kein_geld' };
      x.bestand -= 1; x.verkauft += 1; x.heute += 1; L.z.umsatz_pf += p; return { ok: true, pf: p };
    }
    // AUSBAU-A Ende
    // ---------- Prüfung, Kennzahlen, Gleichlauf ----------
    pruefe() {
      let nf = 0, neg = 0; for (const L of this.laeden.values()) { nf += L.nachfrage; for (const x of L.ware) if (x.bestand < 0) neg++; }
      const M = this.G.stand(this.markt.id);
      return { markt_abweichung: M.s + M.w - nf, lager_negativ: neg };
    }
    kennzahlen() {
      const je = {}; let umsatz = 0, not = 0, leer = 0;
      for (const L of this.laeden.values()) {
        umsatz += L.z.umsatz_pf; const K = this.G.stand(L.kasse); if (K.s + K.w < L.fix_pf) not++;
        if (L.ware.some(x => x.bestand === 0)) leer++;
        const j = je[L.art] || (je[L.art] = { n: 0, umsatz: 0 }); j.n++; j.umsatz += L.z.umsatz_pf;
      }
      const tage = Math.max(1, ...[...this.laeden.values()].map(L => L.z.tage));
      const art = {}; for (const [k, v] of Object.entries(je)) art[k] = Math.round(v.umsatz / 100 / v.n / tage * 30);      // DM je Laden und Monat
      let ohne = 0; for (const H of this.haeuser) { const K = this.G.stand(H.topf); if (K.s + K.w === 0) ohne++; }
      const P = this.G.stand(this.pool.id);
      return { umsatz_pf: umsatz, in_not: not, laeden_mit_leerem_fach: leer, haeuser_ohne_geld: ohne, pool_dm: Math.round((P.s + P.w) / 100), verpasst_dm: Math.round(this.z.verpasst_pf / 100),
               zufluss_dm: Math.round(this.z.zufluss_pf / 100), abfluss_dm: Math.round(this.z.abfluss_pf / 100), lohn_unbezahlt_dm: Math.round(this.z.lohn_unbezahlt_pf / 100), kosten_unbezahlt_dm: Math.round(this.z.kosten_unbezahlt_pf / 100), ueber_kapazitaet_dm: Math.round(this.z.ueber_kapazitaet_pf / 100), umsatz_je_laden_monat: art };
    }
    zustand() { const r = [this.z.kauf, this.z.kein_geld, this.z.leer, this.z.geliefert, this.minute || 0]; for (const L of this.laeden.values()) { r.push(L.nachfrage / 100); for (const x of L.ware) r.push(x.bestand); } return r; }
  }

  // Probelauf: 7 Spieltage, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit test/k3-wirtschaft.cjs)
  function probelauf(K3, G3, daten, tabellen, geldOrte, saat = 7, tage = 7) {
    const W = new K3.Welt({ saat, uhr: { start: 0, tempo: 60 * 30 } }), g = new G3.Geld({ orte: geldOrte }), w = new Wirtschaft({ daten, tabellen, geld: g });
    W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
    let fehler = 0; for (let t = 0; t < tage; t++) { W.laufe(86400); if (Object.values(g.pruefe()).some(x => x) || Object.values(w.pruefe()).some(x => x)) fehler++; }
    return { summe: W.pruefsumme(), tage, fehler };
  }

  const W3 = { Wirtschaft, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = W3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Wirtschaft3: W3 });
})(typeof window !== 'undefined' ? window : globalThis);
