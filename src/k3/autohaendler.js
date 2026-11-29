// THE BLOCK – Autohändler, Garage, Tuning für Karte 3 (Spur B, Paket B8; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0647-ausbau-b;
// Bauzettel docs/plan/bauzettel-autohaendler-ab.md; Prüfung test/k3-autohaendler.cjs). Läuft ohne Bild in Node und im Browser, Stufe 'folgen', fester Spielschritt, kein Zufall.
// Kaufen am Händler (nur sauberes Geld, gamedesign-1125.md), bis 12 eigene Wagen (erfahrungen.md 3); der Wagen steht auf dem nächsten freien Bordsteinplatz beim Händler.
// Eigene Wagen stehen wie stehengelassene Wagen aus B6 (autoklau.js aufnehmen(): F steigt ein, auf der Spur ein stehender Wagen im Verkehr), sind aber nie gesucht und nie fort.
// Garage = die Liste der eigenen Wagen: „Holen“ stellt einen Wagen an den Händler (wo er stand, ist er fort); ein Wrack wird außer Sicht abgeschleppt und gegen 15 % des Preises repariert.
// Tuning am Tuner: Stufen der Reihe nach, Preise aus preise.json, Werte am Wagen (fahrwerte: liest fahren.js nicht – gesperrt), Panzer wirkt in schaden.js.
// Abhängigkeiten als Übergabe (F68): Geld G, Autoklau AK (B6), Verkehr V (Belegung der Bordsteinplätze), Daten D.k3ah, Bordsteinplätze, Auto des Spielers, Lage, Sicht, gestellt(w) (Probe: Wagen des Motors).
// Unverändert: verkehr.js, geld.js, polizei*.js, npc.js, fahren.js, Motor. Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (W51–W54 in docs/plan/wahlen-b.md). Kein Code aus alt/ (Logik der Garage des alten Spiels gelesen).
(function (wurzel) {
  'use strict';
  const REGELN = {
    max: 12,                                     // eigene Wagen (erfahrungen.md 3: „bis 12 Stück“)
    kauf_m: 40,                                  // Kaufen und Holen bis so weit vom Händler (Annahme A1: Platz hinter dem Gehweg, 31–34 m bis zur Straße) (W51)
    stell_m: 60,                                 // Stellplatz: nächster freier Bordsteinplatz bis so weit vom Händler (W51)
    reparatur: 0.15, auf_dm: 10,                 // kaputt holen: Anteil des Kaufpreises (preise.json reparatur; die Daten D.k3ah.reparatur gehen vor), auf 10 DM, Bargeld schwarz zuerst wie B7 (W52 Fassung 2)
    tuner_m: 30, steht_v: 1,                     // Tuning: in jedem Wagen (wie im alten Spiel: die Teile bleiben an diesem Wagen), stehend, bis 30 m vom Tuner (wie die Werkstatt in B7) (W53 Fassung 2)
    stufen: { motor: 3, bremsen: 2, reifen: 2, panzer: 2, nitro: 1 },   // erfahrungen.md 3: „Motor in 3 Stufen, Bremsen, Reifen, Panzerung in je 2, Nitro“
    faktor: { spitze: 0.07, zug: 0.14, bremse: 0.18, haftung: 0.12, lenkung: 0.07 },   // je Stufe (Tuning-Tabelle des alten Spiels) – Werte am Wagen für eine spätere Fahrphysik
    sp_runden: 30
  };
  const ARTEN_TUNING = ['motor', 'bremsen', 'reifen', 'panzer', 'nitro'];
  const breite = l => (l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75);   // wie der Motor und verkehr.js breite()
  const zustandVon = w => (w && w.zustand !== undefined ? w.zustand : 100);

  class Autohaendler {
    constructor(o) {
      if (!o || !o.autoklau || !o.verkehr || !o.daten) throw new Error('Autohaendler braucht Autoklau (o.autoklau), Verkehr (o.verkehr) und Daten (o.daten = D.k3ah)');
      this.o = o; this.AK = o.autoklau; this.V = o.verkehr; this.G = o.geld || null; this.D = o.daten; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.parken = o.parken || []; this.spieler_auto = o.spieler_auto || (() => null); this.lage = o.lage || (w => w); this.gestellt = o.gestellt || (() => {});
      // Fassung 2 (Befunde 7, 10): frei() wie B6 (Gewahrsam, Fahrgast …) und offen(id) der Betriebe (pleite = zu) wie Polizei II
      this.frei = o.frei || (() => null); this.offen_id = o.offen || (() => true);
      this.R.reparatur = this.D.reparatur ?? this.R.reparatur; this.nitro_ab_werk = new Set(this.D.nitro_ab_werk || []);
      this.farben = o.farben ?? 10;
      this.angebot = (this.D.angebot || []).map(a => Object.assign({}, a));
      this.haendler = this.D.haendler || []; this.tuner = this.D.tuner || []; this.preise_tuning = this.D.tuning || {};
      this.besitz = []; this.n = 0; this.welt = null; this.runde = 0;
      this.z = { gekauft: 0, geholt: 0, repariert: 0, abgeschleppt: 0, getunt: 0, abgelehnt: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    melde(art, daten) { const s = this.welt.spieler; return this.welt.ereignisse.melde(art, { x: s.x, y: s.y, reichweite: 0, dauer: 10 * this.welt.uhr.tempo, von: 'autohaendler', daten }); }
    nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    offen_laden(L) { if (this.offen_id(L.id) === false) return false; return this.offen(L.auf); }
    offen(auf) { if (!auf) return true; const t = this.jetzt(), tag = Math.floor(t / 86400) % 7, min = Math.floor((t % 86400) / 60), z = tag < 5 ? auf.werktag : tag === 5 ? auf.samstag : auf.sonntag; return !!z && min >= z[0] && min < z[1]; }
    // der Ort, an dem der Spieler ist (im Auto: die Lage des Autos)
    wo() { const c = this.spieler_auto(); if (c) { const q = this.lage(c); return { x: q.x, y: q.y }; } const s = this.welt.spieler; return { x: s.x, y: s.y }; }
    naechster(liste, m) { const p = this.wo(); let b = null, bd = Infinity; for (const L of liste) { const d = Math.hypot(L.x - p.x, L.y - p.y); if (d <= m && d < bd) { bd = d; b = L; } } return b; }
    eintrag(id) { return this.besitz.find(e => e.id === id) || null; }

    // ---------- Stellplatz: nächster freier Bordsteinplatz bis stell_m vom Händler ----------
    stellplatz(H) {
      const V = this.V; let b = null, bd = Infinity;
      for (const p of this.parken) {
        const d = Math.hypot(p.x - H.x, p.y - H.y); if (d > this.R.stell_m || V.belegt.has(p.id) || (V.belegt.verbot && V.belegt.verbot(p.id))) continue;
        // kein anderer Wagen (eigene, stehengelassene aus B6) auf dem Platz
        if (this.AK.wagen.some(w => !w.geist && Math.hypot(w.x - p.x, w.y - p.y) < 3)) continue;
        if (d < bd || (d === bd && p.id < b.id)) { bd = d; b = p; }
      }
      return b;
    }
    stelle(e, H) {
      const p = this.stellplatz(H); if (!p) return null; const w = e.w;
      if (this.AK.wagen.includes(w)) this.AK.nimm(w);
      Object.assign(w, { x: p.x, y: p.y, a: p.a, v: 0 });
      this.AK.aufnehmen(w); this.AK.sperre_platz(p.id, w); this.gestellt(w); return p;
    }

    // ---------- Kaufen ----------
    kaufe(modell) {
      const R = this.R, fr = this.frei(); if (fr) return this.nein(fr); if (this.spieler_auto()) return this.nein('im_auto');
      const A = this.angebot.find(a => a.modell === modell); if (!A) return this.nein('unbekannt');
      const H = this.naechster(this.haendler, R.kauf_m); if (!H) return this.nein('zu_weit');
      if (!this.offen_laden(H)) return this.nein('geschlossen');
      if (this.besitz.length >= R.max) return this.nein('voll');
      if (!this.G) return this.nein('kein_geld');
      if (!this.stellplatz(H)) return this.nein('kein_platz');
      this.G.topf('kasse:' + H.id, 'kasse', H.id);
      if (!this.G.bezahle('kasse:' + H.id, Math.round(A.preis_dm * 100), { nurSauber: true, grund: 'autokauf' })) return this.nein('zu_wenig');
      const id = 'E' + (++this.n), l = A.laenge_m;
      // Breite aus dem Katalog (Befund 13); Nitro ab Werk (erfahrungen.md 3: „Nitro nur in manchen Autos“, Befund 3)
      const w = { id, x: H.x, y: H.y, a: 0, v: 0, l, b: A.breite_m || breite(l), farbe: (this.n * 3) % this.farben, modell: A.modell, besitz: id, tuning: this.nitro_ab_werk.has(A.modell) ? { nitro: 1 } : {}, fahrwerte: null };
      const e = { id, modell: A.modell, name: A.name, preis_dm: A.preis_dm, w, kaputt: false };
      w.fahrwerte = this.fahrwerte(w.tuning); this.besitz.push(e);
      this.stelle(e, H); this.z.gekauft++;
      this.melde('auto_gekauft', { besitz: id, modell: A.modell, dm: A.preis_dm, haendler: H.id });
      return { ok: true, e, w, dm: A.preis_dm };
    }

    // ---------- Garage: Holen (kaputt: reparieren und holen) ----------
    hole(id) {
      const R = this.R, e = this.eintrag(id); if (!e) return this.nein('unbekannt');
      const fr = this.frei(); if (fr) return this.nein(fr);
      if (this.spieler_auto() === e.w) return this.nein('drin');
      const H = this.naechster(this.haendler, R.kauf_m); if (!H) return this.nein('zu_weit');
      if (!this.offen_laden(H)) return this.nein('geschlossen');
      const w = e.w, da = !e.kaputt && this.AK.wagen.includes(w);
      // steht er schon beim Händler (nicht auf der Spur), bleibt er stehen; anderswo im Blick springt er nicht (wie B6, Befund 9)
      const hier = da && !w.geist && Math.hypot(w.x - H.x, w.y - H.y) <= R.stell_m;
      if (da && !hier && this.AK.imBlick(w)) return this.nein('im_blick');
      if (!hier && !this.stellplatz(H)) return this.nein('kein_platz');
      // ein Wrack – abgeschleppt oder noch irgendwo stehend – wird repariert und geholt (Befund 8)
      let dm = 0; const wrack = e.kaputt || zustandVon(w) <= 0;
      if (wrack) {
        dm = Math.round(e.preis_dm * R.reparatur / R.auf_dm) * R.auf_dm; if (!this.G) return this.nein('kein_geld');
        this.G.topf('kasse:' + H.id, 'kasse', H.id);
        if (!this.G.bezahle('kasse:' + H.id, dm * 100, { grund: 'reparatur' })) return this.nein('zu_wenig');
        w.zustand = 100; w.kaputt = false; e.kaputt = false; this.z.repariert++;
      }
      if (!hier) this.stelle(e, H); else this.gestellt(w);
      this.z.geholt++;
      this.melde('auto_geholt', { besitz: id, dm, haendler: H.id });
      return { ok: true, dm, w };
    }

    // ---------- Tuning ----------
    fahrwerte(t) { const F = this.R.faktor, n = k => t[k] || 0;
      return { spitze: 1 + F.spitze * n('motor'), zug: 1 + F.zug * n('motor'), bremse: 1 + F.bremse * n('bremsen'), haftung: 1 + F.haftung * n('reifen'), lenkung: 1 + F.lenkung * n('reifen'), nitro: n('nitro') > 0 }; }
    tune(art) {
      const R = this.R, fr = this.frei(); if (fr) return this.nein(fr); const w = this.spieler_auto(); if (!w) return this.nein('zu_fuss');
      if (!ARTEN_TUNING.includes(art)) return this.nein('unbekannt');
      if (!w.tuning) w.tuning = {};
      if (art === 'nitro' && this.nitro_ab_werk.has(w.modell)) w.tuning.nitro = Math.max(1, w.tuning.nitro || 0);
      const q = this.lage(w); if (Math.abs(q.v || 0) >= R.steht_v) return this.nein('faehrt');
      const T = this.naechster(this.tuner, R.tuner_m); if (!T) return this.nein('zu_weit');
      if (!this.offen_laden(T)) return this.nein('geschlossen');
      const st = w.tuning[art] || 0, P = this.preise_tuning[art] || []; if (st >= R.stufen[art] || st >= P.length) return this.nein('voll');
      if (!this.G) return this.nein('kein_geld');
      const dm = P[st]; this.G.topf('kasse:' + T.id, 'kasse', T.id);
      if (!this.G.bezahle('kasse:' + T.id, dm * 100, { grund: 'tuning' })) return this.nein('zu_wenig');
      w.tuning[art] = st + 1; w.fahrwerte = this.fahrwerte(w.tuning); this.z.getunt++;
      this.melde('auto_getunt', { besitz: w.besitz || null, art, stufe: st + 1, dm, tuner: T.id });
      return { ok: true, art, stufe: st + 1, dm };
    }

    // ---------- Stufe 'folgen': ein Wrack außer Sicht ist fort (abgeschleppt) und in der Garage kaputt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const drin = this.spieler_auto();
      for (const e of this.besitz) {
        const w = e.w; if (e.kaputt || w === drin) continue;
        if (zustandVon(w) <= 0 && !this.AK.imBlick(w)) {
          if (this.AK.wagen.includes(w)) this.AK.nimm(w);
          e.kaputt = true; w.kaputt = true; this.z.abgeschleppt++; this.melde('auto_abgeschleppt', { besitz: e.id });
        }
      }
    }
    // Gleichlauf (fundament.js pruefsumme): ohne eigene Wagen nichts, sonst Lage, Zustand, Tuning
    zustand() {
      if (!this.besitz.length) return [];
      const z = [this.besitz.length];
      for (const e of this.besitz) { const w = e.w, t = w.tuning; z.push(e.kaputt ? 1 : 0, w.x, w.y, zustandVon(w), (t.motor || 0) + 3 * (t.bremsen || 0) + 9 * (t.reifen || 0) + 27 * (t.panzer || 0) + 81 * (t.nitro || 0)); }
      return z;
    }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest vergleicht die Prüfsumme): der Spieler steht am Händler, bekommt sauberes Geld und kauft das billigste Angebot
  function probelauf(GS, M, D, saat = 9) {
    const H = D.k3ah.haendler[0];
    const T = GS.baue(M, D, { saat, start: 14 * 3600, messen: false, nur: ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'autoklau', 'schaden', 'autohaendler'], spieler: { x: H.x + 10, y: H.y, blick: Math.PI, tempo: 0 } });
    T.W.schritt(); if (T.G) T.G.schoepfe('sp:bar', 100000, 's', 'entwickler');
    const r = T.AH ? T.AH.kaufe(T.AH.angebot[0].modell) : null; T.W.laufe_echt(5);
    return { summe: T.W.pruefsumme(), ok: !!(r && r.ok), gekauft: T.AH ? T.AH.z.gekauft : 0, platz: r && r.ok ? r.w.x.toFixed(2) + ',' + r.w.y.toFixed(2) : null };
  }

  const AH = { Autohaendler, REGELN, ARTEN_TUNING, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = AH; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Autohaendler3: AH });
})(typeof window !== 'undefined' ? window : globalThis);
