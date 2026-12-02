// THE BLOCK – Wurfwaffen für Karte 3: Pfandflasche, Molli, Granate (Ausbau-Lauf C 9, 30.11.2026, Auftrag 2026-11-30-0124-ausbau-c; Bauzettel docs/plan/bauzettel-wurfwaffen-ab.md).
// Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach dem Schuss, eigener Zufallsstrang 'wurf'. Abhängigkeiten kommen als Übergabe (F68).
// Eine Wahrheit: Das Leben der Leute steht im Nahkampf (Treffer nur über K.verletze), das Leben des Spielers in leben.js, der Besitz im Inventar von Polizei II (Rückruf inventar());
// die Stückzahl je Wurfwaffe führt dieser Kern und vergisst sie, sobald die Art nicht mehr im Inventar ist. Geld nur über geld.js. Gewicht über eine Hülle um Inventar C8 gramm().
// Eine Hand mit Nahkampf und Schuss: Hülle um K.hand_fern / K.lege_fern_weg und um S.waehle (in verknuepfe) – kein bestehender Kern wird geändert.
// Vorbilder: GTA 3 bis V (Molotow, Granate; Explosion und Feuer als Ereignisse, verbindungen.md 1), Wunsch „Pfandflasche wird geworfen“ (erfahrungen.md 6), Ziel und Händler wie
// schuss.js (C3). Altes Spiel nur als Erfahrung (Waffenliste, Stück je Packung). Kein Code aus alt/. Alle Zahlen: entschieden nach Vorschlag, 30.11., kippbar (Bauzettel Abschnitt 4).
// Fassung 2 (30.11.2026, zweiter Prüfer, Bauzettel Abschnitt 6): Flasche 20 Punkte und nur an Stehenden; Molli bis 15 m wie die Flasche; wer Feuer fängt (direkt oder im Feuer),
// brennt 3 s weiter – Läufer und Spieler, nicht doppelt mit dem Feuer am Boden (GTA 3 bis V: Getroffene brennen).
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    // je Wurfwaffe: Reichweite (m), Takt (echte s), Gewicht (kg), Preis (DM je Stück), höchstens Stück, Art des Treffers, Treffer am Aufschlag (Punkte bis treffer_m);
    // Molli: Feuer (Umkreis, Dauer, Punkte je Takt, Takt), wer Feuer fängt, brennt koerper_s weiter; Granate: Zünder ab dem Wurf, voller Schaden bis voll_m, linear auf 0 bei aus_m
    waffen: {
      flasche: { reich_m: 15, takt_s: 0.8, kg: 0.9, preis_dm: 1.5, max: 6, art: 'schlag', treffer: 20 },
      molli: { reich_m: 15, takt_s: 1.0, kg: 0.9, preis_dm: 5, max: 8, art: 'schuss', treffer: 25, feuer_m: 2.5, feuer_s: 8, brand: 10, brand_s: 1, koerper_s: 3 },
      granate: { reich_m: 25, takt_s: 1.0, kg: 0.6, preis_dm: 150, max: 8, art: 'schuss', zuender_s: 3, voll_m: 3, aus_m: 8, schaden: 100 }
    },
    treffer_m: 1, flug_v: 15, streu: 0.05, ohne_ziel_m: 10, wand_schritt_m: 0.5, kegel_grad: 10, laden_m: 3,
    ereignis_m: 150, wurf_m: 30, ereignis_s: 60
  };
  const WAFFEN = Object.keys(REGELN.waffen);
  const g = kg => Math.round(kg * 1000);

  class Wurf {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.K = o.nahkampf; this.S = o.schuss; this.F = o.fuss; this.N = o.npc; if (!this.K || !this.S || !this.F || !this.N) throw new Error('Wurf braucht den Nahkampf, den Schuss, die Läufer und NPC I');
      this.G = o.geld || null; this.L = o.leben || null; this.I = o.inventar_c8 || null; this.inventar = o.inventar || (() => null); this.im_auto = o.im_auto || (() => false);
      this.D = o.daten || { laeden: [] }; this.oeffnung = o.oeffnung || null;
      this.welt = null; this.echt = 0; this.w = null; this.frei_ab = 0;
      this.n = new Map();              // Wurfwaffe → Stück
      this.flug = [];                  // { w, x, y, bis, zuendet, ziel, gelandet }
      this.feuer = [];                 // { x, y, bis, naechster }
      this.brennt = new Map();         // Läufer-Nummer → { bis, naechster } (brennt am Körper)
      this.sp_brennt = null;           // der Spieler brennt: { bis, naechster }
      this.z = { wuerfe: 0, treffer: 0, explosionen: 0, feuer: 0, brand_treffer: 0, spieler_treffer: 0, gekauft: 0, abgewiesen: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    melde(art, x, y, daten, reichweite = this.R.ereignis_m) { this.welt.ereignisse.melde(art, { x, y, reichweite, dauer: this.R.ereignis_s, von: 'spieler', daten }); }
    // ---------- Besitz und Hand ----------
    kennt(w) { return typeof w === 'string' && Object.prototype.hasOwnProperty.call(this.R.waffen, w); }
    im_inventar(w) { const I = this.inventar(); return !!I && I.waffen.includes(w); }
    stueck(w) { return this.kennt(w) && this.im_inventar(w) ? (this.n.get(w) || 0) : 0; }
    besitzt(w) { return this.stueck(w) > 0; }
    hand() { return this.w && this.besitzt(this.w) ? this.w : null; }
    waehle(w) {
      if (this.kennt(w)) { if (!this.besitzt(w)) return this.nein('nicht_im_besitz'); this.S.waehle('faust'); this.w = w; return { ok: true, waffe: w }; }
      if (w === 'faust' || this.S.kennt(w) || this.K.kennt(w)) { const r = this.S.waehle(w); if (r && r.ok) this.w = null; return r; }
      return this.nein('unbekannt');
    }
    // Entwickler (Probe, Prüfung): n Stück ins Inventar, ohne Geld, höchstens max
    gib(w, n = 1) {
      if (!this.kennt(w)) return this.nein('unbekannt'); if (!(Number.isInteger(n) && n > 0)) return this.nein('betrag');
      const I = this.inventar(); if (!I) return this.nein('kein_inventar');
      if (!I.waffen.includes(w)) { I.waffen.push(w); this.n.delete(w); }
      this.n.set(w, Math.min(this.R.waffen[w].max, (this.n.get(w) || 0) + n)); return { ok: true, waffe: w, stueck: this.n.get(w) };
    }
    // ein Stück weniger; das letzte: die Art ist aus dem Inventar und aus der Hand
    weg(w) { const k = (this.n.get(w) || 0) - 1; if (k > 0) { this.n.set(w, k); return; } this.n.delete(w); const I = this.inventar(); if (I) { const i = I.waffen.indexOf(w); if (i >= 0) I.waffen.splice(i, 1); } if (this.w === w) this.w = null; }
    gramm() { let s = 0; for (const [w, k] of this.n) if (this.im_inventar(w)) s += k * g(this.R.waffen[w].kg); return s; }
    darf() { const gr = this.L ? this.L.gesperrt() : null; if (gr) return gr; if (this.im_auto()) return 'im_auto'; if (this.L && this.L.liegt()) return 'liegt'; return null; }
    // ---------- Ziel und Aufschlag ----------
    // Ziel wie beim Schuss: der nächste Läufer bis zur Reichweite, im Kegel, ohne Wand, nicht tot
    ziel(w) {
      const s = this.welt.spieler, reich = this.R.waffen[w].reich_m, gr = this.R.kegel_grad * Math.PI / 180; let b = null, bd = Infinity;
      for (const m of this.F.leute) {
        const S = this.K.stand(m); if (S && S.lage === 'tot') continue;
        const q = this.F.lage(m), dx = q.x - s.x, dy = q.y - s.y, d = Math.hypot(dx, dy); if (d > reich + 1e-9 || d >= bd) continue;
        if (d > 1e-6) { let a = Math.atan2(dy, dx) - s.blick; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > gr + 1e-9) continue; }
        if (!this.N.frei(s.x, s.y, q.x, q.y)) continue;
        bd = d; b = { m, d, q };
      }
      return b;
    }
    // bis vor eine Wand: der letzte freie Punkt auf der Linie in Schritten von wand_schritt_m
    bis_wand(s, P) {
      if (this.N.frei(s.x, s.y, P.x, P.y)) return P;
      const d = Math.hypot(P.x - s.x, P.y - s.y), ux = (P.x - s.x) / d, uy = (P.y - s.y) / d; let last = { x: s.x, y: s.y };
      for (let k = 1; k * this.R.wand_schritt_m < d; k++) { const Q = { x: s.x + ux * k * this.R.wand_schritt_m, y: s.y + uy * k * this.R.wand_schritt_m }; if (!this.N.frei(s.x, s.y, Q.x, Q.y)) break; last = Q; }
      return last;
    }
    // ---------- Werfen ----------
    werfe() {
      const gr = this.darf(); if (gr) return this.nein(gr);
      const w = this.hand(); if (!w) return this.nein('keine_wurfwaffe');
      if (this.echt < this.frei_ab - 1e-9) return this.nein('takt');
      const W = this.R.waffen[w], s = this.welt.spieler, Z = this.ziel(w);
      let P = Z ? { x: Z.q.x, y: Z.q.y } : { x: s.x + this.R.ohne_ziel_m * Math.cos(s.blick), y: s.y + this.R.ohne_ziel_m * Math.sin(s.blick) };
      // Streuung: bis streu × Weite neben dem Zielpunkt (eigener Zufallsstrang)
      const d0 = Math.hypot(P.x - s.x, P.y - s.y), r = this.zufall.zahl() * this.R.streu * d0, a = this.zufall.zahl() * 2 * Math.PI;
      if (r > 0) P = { x: P.x + r * Math.cos(a), y: P.y + r * Math.sin(a) };
      P = this.bis_wand(s, P);
      const d = Math.hypot(P.x - s.x, P.y - s.y);
      this.weg(w); this.frei_ab = this.echt + W.takt_s; this.z.wuerfe++;
      this.flug.push({ w, x: P.x, y: P.y, bis: this.echt + d / this.R.flug_v, zuendet: W.zuender_s ? this.echt + W.zuender_s : null, ziel: Z ? Z.m.nr : 0, gelandet: false });
      this.melde('wurf', s.x, s.y, { waffe: w, x: P.x, y: P.y, ziel: Z ? Z.m.nr : 0 }, this.R.wurf_m);
      return { ok: true, waffe: w, ziel: Z ? Z.m.nr : null, x: P.x, y: P.y, d, auf_s: d / this.R.flug_v };
    }
    // Läufer um einen Punkt (ohne Wand zur Mitte), nach Nummer geordnet; nur: welche Lagen zählen
    um(x, y, R, nur) {
      const L = [];
      for (const m of this.F.leute) { const S = this.K.stand(m), lage = S ? S.lage : 'steht'; if (lage === 'tot' || (nur && !nur.includes(lage))) continue;
        const q = this.F.lage(m), d = Math.hypot(q.x - x, q.y - y); if (d > R + 1e-9 || !this.N.frei(x, y, q.x, q.y)) continue; L.push({ m, d }); }
      return L.sort((a, b) => a.m.nr - b.m.nr);
    }
    spieler_in(x, y, R) { const s = this.welt.spieler, d = Math.hypot(s.x - x, s.y - y); return d <= R + 1e-9 && !this.im_auto() && this.N.frei(x, y, s.x, s.y) ? d : null; }
    spieler_schaden(n, w) { if (!this.L || n < 1) return; const r = this.L.schaden(n, 'schuss', { von: w }); if (r && r.ok) this.z.spieler_treffer++; }
    landet(f) {
      const W = this.R.waffen[f.w];
      if (f.w === 'flasche') {
        // der nächste stehende Läufer bis treffer_m (bei gleichem Abstand die kleinere Nummer)
        let b = null; for (const x of this.um(f.x, f.y, this.R.treffer_m, ['steht'])) if (!b || x.d < b.d - 1e-9) b = x;
        if (b) { const r = this.K.verletze(b.m, W.treffer, { art: W.art, waffe: f.w, d: 0 }); if (r && r.ok) this.z.treffer++; }
        return;
      }
      if (f.w === 'molli') {
        let b = null; for (const x of this.um(f.x, f.y, this.R.treffer_m)) if (!b || x.d < b.d - 1e-9) b = x;
        let k = 0; if (b) { const r = this.K.verletze(b.m, W.treffer, { art: W.art, waffe: f.w, d: 0 }); if (r && r.ok) { this.z.treffer++; k++; this.entzuende(b.m); } }
        this.feuer.push({ x: f.x, y: f.y, bis: this.echt + W.feuer_s, naechster: this.echt + W.brand_s }); this.z.feuer++;
        this.melde('schuss', f.x, f.y, { waffe: f.w, ziel: 0, getroffen: k > 0 }); this.melde('feuer', f.x, f.y, { waffe: f.w, getroffen: k });
      }
    }
    explodiere(f) {
      const W = this.R.waffen.granate, n_ = d => (d <= W.voll_m + 1e-9 ? W.schaden : d >= W.aus_m - 1e-9 ? 0 : Math.round(W.schaden * (W.aus_m - d) / (W.aus_m - W.voll_m)));
      let k = 0; for (const x of this.um(f.x, f.y, W.aus_m)) { const n = n_(x.d); if (n < 1) continue; const r = this.K.verletze(x.m, n, { art: W.art, waffe: 'granate', d: 0 }); if (r && r.ok) { this.z.treffer++; k++; } }
      const ds = this.spieler_in(f.x, f.y, W.aus_m); if (ds !== null) this.spieler_schaden(n_(ds), 'granate');
      this.z.explosionen++;
      this.melde('schuss', f.x, f.y, { waffe: 'granate', ziel: 0, getroffen: k > 0 }); this.melde('explosion', f.x, f.y, { waffe: 'granate', getroffen: k });
    }
    // Feuer fangen: wer noch nicht brennt, nimmt jetzt einen Brand-Takt und brennt koerper_s weiter; wer schon brennt, brennt länger (kein zweiter Schaden in dieser Sekunde)
    entzuende(m) { const W = this.R.waffen.molli, S = this.K.stand(m); if (S && S.lage === 'tot') return false; const B = this.brennt.get(m.nr);
      if (B) { B.bis = Math.max(B.bis, this.echt + W.koerper_s); return false; } this.brennt.set(m.nr, { bis: this.echt + W.koerper_s, naechster: this.echt + W.brand_s }); return true; }
    brenne(F) {
      const W = this.R.waffen.molli;
      for (const x of this.um(F.x, F.y, W.feuer_m)) { const neu = !this.brennt.has(x.m.nr); this.entzuende(x.m); if (!neu) continue;
        const r = this.K.verletze(x.m, W.brand, { art: W.art, waffe: 'molli', d: 0 }); if (r && r.ok) this.z.brand_treffer++; }
      if (this.spieler_in(F.x, F.y, W.feuer_m) !== null) { if (this.sp_brennt) this.sp_brennt.bis = Math.max(this.sp_brennt.bis, this.echt + W.koerper_s);
        else { this.sp_brennt = { bis: this.echt + W.koerper_s, naechster: this.echt + W.brand_s }; this.spieler_schaden(W.brand, 'molli'); } }
    }
    // am Körper brennen: je Takt Brand-Schaden bis zum Ende; Tote und Verschwundene brennen nicht weiter; der Spieler nicht, solange Leben ihn sperrt oder er im Auto sitzt (LC3)
    koerper() {
      const W = this.R.waffen.molli, da = new Map(); for (const m of this.F.leute) da.set(m.nr, m);
      for (const [nr, B] of [...this.brennt]) { const m = da.get(nr), S = m && this.K.stand(m); if (!m || (S && S.lage === 'tot')) { this.brennt.delete(nr); continue; }
        while (B.naechster <= B.bis + 1e-9 && this.echt >= B.naechster - 1e-9) { const r = this.K.verletze(m, W.brand, { art: W.art, waffe: 'molli', d: 0 }); if (r && r.ok) this.z.brand_treffer++; B.naechster += W.brand_s; if (this.K.stand(m) && this.K.stand(m).lage === 'tot') break; }
        if (B.naechster > B.bis + 1e-9 || (this.K.stand(m) && this.K.stand(m).lage === 'tot')) this.brennt.delete(nr); }
      const P = this.sp_brennt; if (!P) return;
      if ((this.L && this.L.gesperrt()) || this.im_auto()) { this.sp_brennt = null; return; }
      while (P.naechster <= P.bis + 1e-9 && this.echt >= P.naechster - 1e-9) { this.spieler_schaden(W.brand, 'molli'); P.naechster += W.brand_s; if (this.L && this.L.gesperrt()) break; }
      if (P.naechster > P.bis + 1e-9 || (this.L && this.L.gesperrt())) this.sp_brennt = null;
    }
    // ---------- Kauf ----------
    offen(H) {
      const t = this.welt.uhr.t, tag = Math.floor(t / TAG), mi = Math.floor((t % TAG) / 60);
      if (this.oeffnung) return !!this.oeffnung(H, tag, mi);
      const auf = H.auf; if (!auf) return false;
      const typ = d => { const w = ((d % 7) + 7) % 7; return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; }, a = auf[typ(tag)], v = auf[typ(tag - 1)];
      if (a && mi >= a[0] && mi < a[1]) return true;
      return !!(v && v[1] > 1440 && mi < v[1] - 1440);
    }
    sicht(x, y) { const s = this.welt.spieler; return this.N.frei(s.x, s.y, x, y) && this.N.frei(x, y, s.x, s.y); }
    laden(w) { const s = this.welt.spieler; let b = null, bd = Infinity;
      for (const H of this.D.laeden) { if (!H.sortiment.includes(w)) continue; const d = Math.hypot(H.x - s.x, H.y - s.y); if (d > this.R.laden_m + 1e-9 || !this.sicht(H.x, H.y)) continue; if (d < bd - 1e-9 || (Math.abs(d - bd) <= 1e-9 && H.id < b.id)) { bd = d; b = H; } }
      return b; }
    kaufe(w) {
      if (!this.kennt(w)) return this.nein('unbekannt');
      const gr = this.darf(); if (gr) return this.nein(gr);
      const H = this.laden(w); if (!H) return this.nein('kein_laden'); if (!this.offen(H)) return this.nein('zu');
      const I = this.inventar(); if (!I) return this.nein('kein_inventar');
      const W = this.R.waffen[w]; if (this.stueck(w) >= W.max) return this.nein('voll');
      const pf = Math.round(W.preis_dm * 100), B = this.G ? this.G.stand('sp:bar') : null; if (!B || B.s + B.w < pf) return this.nein('kein_geld');
      if (this.I && this.I.gramm() + g(W.kg) > g(this.I.R.max_kg)) return this.nein('zu_schwer');
      let ok; if (H.unter_der_hand) ok = this.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' });
      else { this.G.topf('kasse:' + H.id, 'kasse', H.id); ok = this.G.bezahle('kasse:' + H.id, pf, { grund: 'wurf' }); }
      if (!ok) return this.nein('buchung');
      if (!I.waffen.includes(w)) { I.waffen.push(w); this.n.delete(w); }
      this.n.set(w, (this.n.get(w) || 0) + 1); this.z.gekauft++;
      this.melde('waffe_gekauft', H.x, H.y, { laden: H.id, waffe: w, betrag: pf, grund: 'wurf' }, 0);
      return { ok: true, waffe: w, betrag_pf: pf, laden: H.id, stueck: this.n.get(w) };
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      // Art nicht mehr im Inventar (Festnahme, Tod): Stück weg, Hand leer; eine Schusswaffe in der Hand: die Wurfwaffe ist weg
      for (const w of [...this.n.keys()]) if (!this.im_inventar(w)) this.n.delete(w);
      if (this.w && (!this.besitzt(this.w) || this.S.hand())) this.w = null;
      // Flug: Aufschlag; Granate: Zünder (am Aufschlag, oder wo sie liegt)
      const rest = [];
      for (const f of this.flug) {
        if (!f.gelandet && this.echt >= f.bis - 1e-9) { f.gelandet = true; this.landet(f); }
        if (f.zuendet !== null && this.echt >= f.zuendet - 1e-9) { if (!f.gelandet) { f.gelandet = true; } this.explodiere(f); continue; }
        if (f.gelandet && f.zuendet === null) continue;
        rest.push(f);
      }
      this.flug = rest;
      // Feuer: je Takt Brand, bis zum Ende
      const F2 = [];
      for (const F of this.feuer) { while (F.naechster <= F.bis + 1e-9 && this.echt >= F.naechster - 1e-9) { this.brenne(F); F.naechster += this.R.waffen.molli.brand_s; } if (F.naechster <= F.bis + 1e-9) F2.push(F); }
      this.feuer = F2;
      this.koerper();
    }
    // ---------- Auskunft ----------
    pruefe() {
      let aus = 0, ohne = 0, krumm = 0, alt = 0; const I = this.inventar();
      for (const [w, k] of this.n) { if (k < 1 || k > this.R.waffen[w].max) aus++; if (!Number.isInteger(k)) krumm++; if (!this.im_inventar(w)) ohne++; }
      let leer = 0; if (I) for (const w of I.waffen) if (this.kennt(w) && !(this.n.get(w) > 0)) leer++;
      for (const f of this.flug) if ((f.zuendet !== null && this.echt > f.zuendet + 1) || (f.zuendet === null && this.echt > f.bis + 1)) alt++;
      for (const F of this.feuer) if (this.echt > F.bis + 1) alt++;
      for (const B of this.brennt.values()) if (this.echt > B.bis + 1) alt++; if (this.sp_brennt && this.echt > this.sp_brennt.bis + 1) alt++;
      return { stueck_ausserhalb: aus, stueck_krumm: krumm, stueck_ohne_besitz: ohne, besitz_ohne_stueck: leer, hand_ohne_besitz: this.w && !this.besitzt(this.w) ? 1 : 0, wurf_ueberfaellig: alt };
    }
    zustand() {
      const r3 = v => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1), z = this.z, a = [WAFFEN.indexOf(this.w), r3(this.echt), r3(this.frei_ab), this.n.size, this.flug.length, this.feuer.length];
      for (const [w, k] of this.n) a.push(WAFFEN.indexOf(w), k);
      for (const f of this.flug) a.push(WAFFEN.indexOf(f.w), r3(f.x), r3(f.y), r3(f.bis), f.zuendet === null ? -1 : r3(f.zuendet), f.ziel, f.gelandet ? 1 : 0);
      for (const F of this.feuer) a.push(r3(F.x), r3(F.y), r3(F.bis), r3(F.naechster));
      a.push(this.brennt.size); for (const [nr, B] of this.brennt) a.push(nr, r3(B.bis), r3(B.naechster)); a.push(this.sp_brennt ? r3(this.sp_brennt.bis) : -1, this.sp_brennt ? r3(this.sp_brennt.naechster) : -1);
      return a.concat([z.wuerfe, z.treffer, z.explosionen, z.feuer, z.brand_treffer, z.spieler_treffer, z.gekauft]);
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58): Nahkampf K, Schuss S, Läufer F, NPC I N, Geld G, Leben L, Inventar von Polizei II Q, Inventar C8 I,
  // Wirtschaft Wi (Öffnungszeiten), Läden-Daten. Meldet den Kern als „wurf“ in Stufe leute an (nach dem Schuss) und legt die eine Hand mit Nahkampf und Schuss fest.
  function verknuepfe(q) {
    const Q = q.Q || null, Wi = q.Wi || null, K = q.K, S = q.S;
    const X = new Wurf({ nahkampf: K, schuss: S, fuss: q.F, npc: q.N, geld: q.G || null, leben: q.L || null, inventar_c8: q.I || null, daten: q.daten, regeln: q.regeln,
      inventar: () => (Q ? Q.inventar : null), im_auto: q.im_auto || (() => false), oeffnung: Wi ? (H, tag, mi) => Wi.offen((Wi.laeden && Wi.laeden.get(H.id)) || { auf: H.auf }, tag, mi) : null });
    q.W.melde_an('wurf', 'leute', X); X.verbinde(q.W);
    // eine Hand: mit der Wurfwaffe schlägt man nicht; wählt der Nahkampf oder der Schuss, ist die Wurfwaffe weg
    const hf = K.hand_fern, lw = K.lege_fern_weg; K.hand_fern = () => hf() || X.hand(); K.lege_fern_weg = () => { lw(); X.w = null; };
    const sw = S.waehle.bind(S); S.waehle = w => { const r = sw(w); if (r && r.ok) X.w = null; return r; };
    // Gewicht: das Inventar C8 zählt die Wurfwaffen je Stück mit (dort stehen sie nicht in waffen_kg)
    if (q.I && typeof q.I.gramm === 'function') { const g0 = q.I.gramm.bind(q.I); q.I.gramm = () => g0() + X.gramm(); }
    return X;
  }

  // Probelauf: derselbe kurze Ablauf in Node und im Browser (Gleichlauf) – gestellte Läufer ohne Wegenetz: Flasche, Molli, Granate auf Läufer
  function probelauf(K3, G3, NK3, SK3, orte) {
    const W = new K3.Welt({ saat: 19, uhr: { start: 12 * 3600 } }); W.spieler = { x: 0, y: 0, blick: Math.PI / 2, tempo: 0 };
    const G = new G3.Geld({ orte }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    G.topf('hh:probe', 'hh', 'probe'); G.schoepfe('hh:probe', 500000, 's', 'entwickler'); G.schoepfe('sp:bar', 100000, 's', 'entwickler');
    const leute = []; for (let i = 0; i < 6; i++) leute.push({ nr: i + 1, x: 4 * i - 10, y: 12, v: 0, npc: { alter: 'mittel', angst: 80, jaehzorn: 20, gesetz: 50 } });
    const F = { leute, lage: m => ({ x: m.x, y: m.y, a: 0 }), entferne: m => { const i = leute.indexOf(m); if (i >= 0) leute.splice(i, 1); } };
    const N = { r: new Map(), profil: m => m.npc, frei: () => true, starte: m => { m.flieht = (m.flieht || 0) + 1; } };
    const recs = new Map();
    const N2 = { R: { beute_dm: { einfach: [20, 120] } }, plausch: new Map(), steht: new Map(), lass_halt: () => {}, vorfall: () => {}, viertel_von: () => 0, rec: id => recs.get(id) || null,
      befoerdere: m => { const id = 'N' + m.nr; if (!recs.has(id)) recs.set(id, { id, neu: true, haus: 'probe', schicht: 'einfach', leer_bis: -1 }); return recs.get(id); } };
    const inv = { waffen: [], ware: 0 };
    const K = new NK3.Nahkampf({ fuss: F, npc: N, npc2: N2, geld: G, inventar: () => inv }); W.melde_an('nahkampf', 'leute', K); K.verbinde(W);
    const S = new SK3.Schuss({ nahkampf: K, fuss: F, npc: N, geld: G, inventar: () => inv, daten: { haendler: [] } }); W.melde_an('schuss', 'leute', S); S.verbinde(W);
    K.hand_fern = () => S.hand(); K.lege_fern_weg = () => { S.waffe = null; S.lade_ab(); };
    const X = new Wurf({ nahkampf: K, schuss: S, fuss: F, npc: N, geld: G, inventar: () => inv, daten: { laeden: [{ id: 'H1', x: 0, y: 0, sortiment: ['flasche', 'molli', 'granate'], unter_der_hand: true, auf: { werktag: [0, 1440], samstag: [0, 1440], sonntag: [0, 1440] } }] } });
    W.melde_an('wurf', 'leute', X); X.verbinde(W);
    let gekauft = 0; for (const w of WAFFEN) for (let k = 0; k < 2; k++) if (X.kaufe(w).ok) gekauft++;
    for (const w of ['flasche', 'flasche', 'molli', 'granate']) { X.waehle(w); W.spieler.blick = Math.atan2(12, leute[2].x); X.werfe(); W.laufe_echt(1.2); }
    W.laufe_echt(12);
    const B = G.stand('sp:bar');
    return { summe: W.pruefsumme(), wuerfe: X.z.wuerfe, treffer: X.z.treffer + X.z.brand_treffer, explosionen: X.z.explosionen, feuer: X.z.feuer, tot: K.z.tot, gekauft, bar: B.s + B.w, flug: X.flug.length };
  }

  const WF3 = { Wurf, REGELN, WAFFEN, verknuepfe, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = WF3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Wurf3: WF3 });
})(typeof window !== 'undefined' ? window : globalThis);
