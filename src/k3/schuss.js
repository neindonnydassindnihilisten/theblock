// THE BLOCK – Schusswaffen und Waffenhandel für Karte 3 (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1056-ausbau-c; Bauzettel docs/plan/bauzettel-schusswaffen-ab.md).
// Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach dem Nahkampf, eigener Zufallsstrang 'schuss'. Abhängigkeiten kommen als Übergabe (F68).
// Eine Wahrheit: Das Leben der Leute steht im Nahkampf (Treffer nur über K.verletze), das Leben des Spielers in leben.js, der Besitz von Waffen im Inventar von Polizei II
// (Rückruf inventar()); die Munition je Waffe führt dieser Kern und vergisst sie, sobald die Waffe nicht mehr im Inventar ist. Geld nur über geld.js.
// Eine Hand: Hält der Spieler eine Schusswaffe, lehnt der Nahkampf Schläge ab (Rückruf hand_fern); wählt er im Nahkampf, ist die Schusswaffe weg (lege_fern_weg).
// Vorbilder: GTA 3 (Pistole 25, Schrot 100, Scharfschütze 125; Reichweiten 30 / 15 / 75 / 100 m; Pistole 12 Schuss – re3-studie.md 28), San Andreas (Waffe mit Munition gekauft – 36),
// „wer selbst nur Fäuste hat und einer Schusswaffe gegenübersteht, flieht“ (7.2). Altes Spiel nur als Erfahrung (Takt, Waffenliste, „Hehler: Waffen kaufen“). Kein Code aus alt/.
// Preise nach Recherche der Schwarzmarktpreise (Bauzettel, Quellen). Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar.
// Fassung 2 (29.11.2026, zweiter Prüfer, Bauzettel Abschnitt 6): Liegende (umgehauen, schwer verletzt) lassen sich erschießen, Tote nicht; leeres Magazin lädt von selbst nach,
// sobald die Waffe in der Hand ist (auch nach dem Munitionskauf, mit Nachladezeit); eine Hand in beiden Richtungen; Händler nur ohne Wand; Öffnungszeiten aus der Wirtschaft;
// Preise: Pistole 400, Revolver 300, Maschinenpistole 800, Sturmgewehr 1000 DM.
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    // je Waffe: Schaden, Takt (echte s), Reichweite (m), Magazin, Nachladen (echte s), Schuss je Packung, Preis der Waffe und der Packung (DM); Schrot: voller Schaden bis nah_m
    waffen: {
      pistole: { schaden: 25, takt_s: 0.3, reich_m: 30, magazin: 12, nachladen_s: 1.5, packung: 50, preis_dm: 400, packung_dm: 45 },
      revolver: { schaden: 45, takt_s: 0.6, reich_m: 30, magazin: 6, nachladen_s: 2, packung: 50, preis_dm: 300, packung_dm: 30 },
      mp: { schaden: 15, takt_s: 0.1, reich_m: 25, magazin: 30, nachladen_s: 2, packung: 100, preis_dm: 800, packung_dm: 90 },
      flinte: { schaden: 100, takt_s: 0.9, reich_m: 15, magazin: 6, nachladen_s: 3, packung: 25, preis_dm: 600, packung_dm: 35, nah_m: 5 },
      abgesaegt: { schaden: 100, takt_s: 0.6, reich_m: 8, magazin: 2, nachladen_s: 2, packung: 25, preis_dm: 350, packung_dm: 35, nah_m: 3 },
      kalasch: { schaden: 30, takt_s: 0.1, reich_m: 75, magazin: 30, nachladen_s: 2.5, packung: 100, preis_dm: 1000, packung_dm: 65 },
      sniper: { schaden: 125, takt_s: 1.4, reich_m: 100, magazin: 5, nachladen_s: 3, packung: 20, preis_dm: 2500, packung_dm: 50 }
    },
    nahkampf_dm: { baseball: 35, messer: 25, schlagring: 20, machete: 40 },   // daten/preise.json → waffe
    schrot_rest: 0.3, kegel_grad: 10, treffer_fern: 0.5, haendler_m: 3,
    ereignis_m: 150, ereignis_s: 60
  };
  const WAFFEN = Object.keys(REGELN.waffen);

  class Schuss {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.K = o.nahkampf; this.F = o.fuss; this.N = o.npc; if (!this.K || !this.F || !this.N) throw new Error('Schuss braucht den Nahkampf, die Läufer und NPC I');
      this.G = o.geld || null; this.L = o.leben || null; this.inventar = o.inventar || (() => null); this.im_auto = o.im_auto || (() => false);
      this.D = o.daten || { haendler: [] }; this.oeffnung = o.oeffnung || null;
      this.welt = null; this.echt = 0; this.waffe = null; this.frei_ab = 0; this.lade_bis = 0; this.lade_w = null;
      this.mun = new Map();            // Waffe → { mag, vorrat }
      this.z = { schuesse: 0, treffer: 0, fehl: 0, leer: 0, abgewiesen: 0, nachgeladen: 0, gekauft: 0, munition: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    melde(art, ort, daten, reichweite = this.R.ereignis_m) { this.welt.ereignisse.melde(art, { x: ort.x, y: ort.y, reichweite, dauer: this.R.ereignis_s, von: 'spieler', daten }); }
    // ---------- Waffen und Hand ----------
    kennt(w) { return typeof w === 'string' && Object.prototype.hasOwnProperty.call(this.R.waffen, w); }
    besitzt(w) { const I = this.inventar(); return !!I && I.waffen.includes(w); }
    hand() { return this.waffe && this.besitzt(this.waffe) ? this.waffe : null; }
    munition(w) { const M = this.mun.get(w); return M && this.besitzt(w) ? { mag: M.mag, vorrat: M.vorrat } : { mag: 0, vorrat: 0 }; }
    waehle(w) {
      // Schusswaffe: die Nahkampf-Hand wird die Faust (eine Hand); dieselbe Waffe noch einmal gewählt: ein laufendes Nachladen bleibt
      if (this.kennt(w)) { if (!this.besitzt(w)) return this.nein('nicht_im_besitz'); if (this.waffe !== w) this.lade_ab(); if (this.K.hand() !== 'faust') this.K.waehle('faust'); this.waffe = w; return { ok: true, waffe: w }; }
      if (this.K.kennt(w)) { const r = this.K.waehle(w); if (r && r.ok) { this.lade_ab(); this.waffe = null; } return r; }
      return this.nein('unbekannt');
    }
    lade_ab() { this.lade_bis = 0; this.lade_w = null; }
    starte_laden(w) { this.lade_w = w; this.lade_bis = this.echt + this.R.waffen[w].nachladen_s; }
    // eine Packung dazu; nur eine neue Waffe kommt geladen (Kauf, Entwickler) – sonst lädt ein leeres Magazin mit Nachladezeit nach (schritt)
    packung(w) { const W = this.R.waffen[w]; let M = this.mun.get(w); const neu = !M; if (neu) { M = { mag: 0, vorrat: 0 }; this.mun.set(w, M); } M.vorrat += W.packung;
      if (neu) { const n = Math.min(W.magazin, M.vorrat); M.mag = n; M.vorrat -= n; } }
    // Entwickler (Probe, Prüfung): Waffe ins Inventar und n Packungen, ohne Geld
    gib(w, n = 1) {
      if (!this.kennt(w)) return this.nein('unbekannt'); const I = this.inventar(); if (!I) return this.nein('kein_inventar');
      if (!I.waffen.includes(w)) I.waffen.push(w); for (let k = 0; k < n; k++) this.packung(w); return { ok: true, waffe: w };
    }
    // warum der Spieler gerade weder schießen, nachladen noch kaufen kann
    darf() { const g = this.L ? this.L.gesperrt() : null; if (g) return g; if (this.im_auto()) return 'im_auto'; if (this.L && this.L.liegt()) return 'liegt'; return null; }
    // ---------- Nachladen ----------
    lade() {
      const g = this.darf(); if (g) return this.nein(g);
      const w = this.hand(); if (!w) return this.nein('keine_schusswaffe');
      if (this.lade_w === w) return this.nein('laedt');
      const M = this.mun.get(w), W = this.R.waffen[w]; if (!M || M.vorrat <= 0) return this.nein('keine_munition'); if (M.mag >= W.magazin) return this.nein('voll');
      this.starte_laden(w); return { ok: true, bis_s: W.nachladen_s };
    }
    // ---------- Ziel: der nächste Läufer bis zur Reichweite, im Zielkegel, ohne Wand dazwischen, der nicht tot ist (Liegende lassen sich erschießen) ----------
    ziel(w = this.hand()) {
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
    trefferchance(w, d) { const R = this.R.waffen[w].reich_m; return d <= R / 3 + 1e-9 ? 1 : 1 - (1 - this.R.treffer_fern) * (d - R / 3) / (R * 2 / 3); }
    schaden(w, d) { const W = this.R.waffen[w]; if (!W.nah_m || d <= W.nah_m + 1e-9) return W.schaden; return Math.round(W.schaden * (1 - (1 - this.R.schrot_rest) * (d - W.nah_m) / (W.reich_m - W.nah_m))); }
    // ---------- Schuss ----------
    schiesse() {
      const g = this.darf(); if (g) return this.nein(g);
      const w = this.hand(); if (!w) return this.nein('keine_schusswaffe');
      if (this.lade_w === w) return this.nein('laedt');
      if (this.echt < this.frei_ab - 1e-9) return this.nein('takt');
      const M = this.mun.get(w), W = this.R.waffen[w]; if (!M || M.mag <= 0) return this.nein('keine_munition');
      M.mag--; this.frei_ab = this.echt + W.takt_s; this.z.schuesse++;
      if (M.mag === 0 && M.vorrat > 0) this.starte_laden(w);   // leer geschossen: lädt von selbst nach
      const s = this.welt.spieler, Z = this.ziel(w);
      if (!Z) { this.z.leer++; this.melde('schuss', s, { waffe: w, ziel: 0, getroffen: false }); return { ok: true, ziel: null, treffer: false, waffe: w }; }
      const trifft = this.zufall.zahl() < this.trefferchance(w, Z.d);
      this.melde('schuss', s, { waffe: w, ziel: Z.m.nr, getroffen: trifft });
      if (!trifft) { this.z.fehl++; return { ok: true, ziel: Z.m.nr, treffer: false, waffe: w, d: Z.d }; }
      const r = this.K.verletze(Z.m, this.schaden(w, Z.d), { waffe: w, art: 'schuss', d: Z.d }); this.z.treffer++;
      return { ok: true, ziel: Z.m.nr, treffer: true, waffe: w, d: Z.d, schaden: r && r.schaden, leben: r && r.leben, tot: !!(r && r.umgehauen), boerse_pf: r ? r.boerse_pf : 0 };
    }
    // ---------- Händler ----------
    // Öffnungszeiten: dieselbe Regel wie die Wirtschaft (wirtschaft.js offen) – ist ihr Kern übergeben, rechnet er; sonst dieselbe Regel hier
    offen(H) {
      const t = this.welt.uhr.t, tag = Math.floor(t / TAG), mi = Math.floor((t % TAG) / 60);
      if (this.oeffnung) return !!this.oeffnung(H, tag, mi);
      const auf = H.auf; if (!auf) return false;
      const typ = d => { const w = ((d % 7) + 7) % 7; return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; }, a = auf[typ(tag)], v = auf[typ(tag - 1)];
      if (a && mi >= a[0] && mi < a[1]) return true;
      return !!(v && v[1] > 1440 && mi < v[1] - 1440);
    }
    // der nächste Händler bis haendler_m vor der Tür und ohne Wand dazwischen; bei gleichem Abstand die kleinere Kennung
    haendler() { const s = this.welt.spieler; let b = null, bd = Infinity; for (const H of this.D.haendler) { const d = Math.hypot(H.x - s.x, H.y - s.y); if (d <= this.R.haendler_m + 1e-9 && this.N.frei(s.x, s.y, H.x, H.y) && (d < bd - 1e-9 || (Math.abs(d - bd) <= 1e-9 && H.id < b.id))) { bd = d; b = H; } } return b; }
    kasse(pf) { const B = this.G ? this.G.stand('sp:bar') : null; return !!B && B.s + B.w >= pf; }
    zahle(H, pf, grund, was) { if (!this.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return false; this.melde('waffe_gekauft', H, { haendler: H.id, waffe: was, betrag: pf, grund }, 0); return true; }
    kaufe(w) {
      const g = this.darf(); if (g) return this.nein(g);
      const H = this.haendler(); if (!H) return this.nein('kein_haendler'); if (!this.offen(H)) return this.nein('zu');
      const fern = this.kennt(w), nah = !fern && w !== 'faust' && this.K.kennt(w) && Object.prototype.hasOwnProperty.call(this.R.nahkampf_dm, w); if (!fern && !nah) return this.nein('unbekannt');
      const I = this.inventar(); if (!I) return this.nein('kein_inventar'); if (I.waffen.includes(w)) return this.nein('hat_schon');
      const pf = Math.round((fern ? this.R.waffen[w].preis_dm : this.R.nahkampf_dm[w]) * 100); if (!this.kasse(pf)) return this.nein('kein_geld');
      if (!this.zahle(H, pf, 'waffe', w)) return this.nein('buchung');
      I.waffen.push(w); if (fern) this.packung(w); this.z.gekauft++;
      return { ok: true, waffe: w, betrag_pf: pf, haendler: H.id };
    }
    kaufe_munition(w) {
      const g = this.darf(); if (g) return this.nein(g);
      const H = this.haendler(); if (!H) return this.nein('kein_haendler'); if (!this.offen(H)) return this.nein('zu');
      if (!this.kennt(w)) return this.nein('unbekannt'); if (!this.besitzt(w)) return this.nein('nicht_im_besitz');
      const pf = Math.round(this.R.waffen[w].packung_dm * 100); if (!this.kasse(pf)) return this.nein('kein_geld');
      if (!this.zahle(H, pf, 'munition', w)) return this.nein('buchung');
      this.packung(w); this.z.munition++; return { ok: true, waffe: w, betrag_pf: pf, haendler: H.id };
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      // Waffe nicht mehr im Inventar (Festnahme, Tod): Hand leer, ihre Munition weg, Nachladen bricht ab
      for (const w of [...this.mun.keys()]) if (!this.besitzt(w)) this.mun.delete(w);
      if (this.waffe && !this.besitzt(this.waffe)) this.waffe = null;
      if (this.lade_w && (this.lade_w !== this.waffe || !this.mun.has(this.lade_w))) this.lade_ab();
      if (this.lade_w && this.echt >= this.lade_bis - 1e-9) {
        const M = this.mun.get(this.lade_w), W = this.R.waffen[this.lade_w], n = Math.min(W.magazin - M.mag, M.vorrat); M.mag += n; M.vorrat -= n; this.z.nachgeladen++; this.lade_ab();
      }
      // leeres Magazin der Waffe in der Hand und Vorrat da (nach Wechsel oder Munitionskauf): lädt von selbst nach
      const h = this.hand(), Mh = h && this.mun.get(h); if (h && !this.lade_w && Mh && Mh.mag === 0 && Mh.vorrat > 0) this.starte_laden(h);
    }
    // ---------- Auskunft ----------
    pruefe() {
      let ueber = 0, fremd = 0, ganz = 0; for (const [w, M] of this.mun) { if (M.mag > this.R.waffen[w].magazin || M.mag < 0 || M.vorrat < 0) ueber++; if (!Number.isInteger(M.mag) || !Number.isInteger(M.vorrat)) ganz++; if (!this.besitzt(w)) fremd++; }
      return { magazin_ausserhalb: ueber, munition_ohne_waffe: fremd, munition_krumm: ganz, hand_ohne_waffe: this.waffe && !this.besitzt(this.waffe) ? 1 : 0 };
    }
    zustand() {
      const r3 = v => Math.round(v * 1000) / 1000, z = this.z, a = [WAFFEN.indexOf(this.waffe), r3(this.echt), r3(this.frei_ab), r3(this.lade_bis), WAFFEN.indexOf(this.lade_w), this.mun.size];
      for (const [w, M] of this.mun) a.push(WAFFEN.indexOf(w), M.mag, M.vorrat);
      return a.concat([z.schuesse, z.treffer, z.fehl, z.leer, z.nachgeladen, z.gekauft, z.munition]);
    }
  }

  // Verknüpfung mit den übrigen Kernen – dieselbe für die Probe-Spieldatei und die Prüfung (F58): Nahkampf K, Läufer F, NPC I N, Geld G, Leben L, Inventar von Polizei II Q,
  // Wirtschaft Wi (Öffnungszeiten), Händler-Daten. Meldet den Kern als „schuss“ in Stufe leute an (nach dem Nahkampf) und legt die eine Hand im Nahkampf fest.
  function verknuepfe(q) {
    const Q = q.Q || null, Wi = q.Wi || null;
    const S = new Schuss({ nahkampf: q.K, fuss: q.F, npc: q.N, geld: q.G || null, leben: q.L || null, daten: q.daten, regeln: q.regeln,
      inventar: () => (Q ? Q.inventar : null), im_auto: q.im_auto || (() => false), oeffnung: Wi ? (H, tag, mi) => Wi.offen((Wi.laeden && Wi.laeden.get(H.id)) || { auf: H.auf }, tag, mi) : null });
    q.W.melde_an('schuss', 'leute', S); S.verbinde(q.W);
    q.K.hand_fern = () => S.hand(); q.K.lege_fern_weg = () => { S.waffe = null; S.lade_ab(); };
    return S;
  }

  // Probelauf: derselbe kurze Ablauf in Node und im Browser (Gleichlauf) – gestellte Läufer ohne Wegenetz: kaufen, jede Waffe auf einen Läufer, nachladen
  function probelauf(K3, G3, NK3, orte) {
    const W = new K3.Welt({ saat: 17, uhr: { start: 12 * 3600 } }); W.spieler = { x: 0, y: 0, blick: Math.PI / 2, tempo: 0 };
    const G = new G3.Geld({ orte }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    G.topf('hh:probe', 'hh', 'probe'); G.schoepfe('hh:probe', 500000, 's', 'entwickler'); G.schoepfe('sp:bar', 1000000, 's', 'entwickler');
    const leute = []; for (let i = 0; i < 7; i++) leute.push({ nr: i + 1, x: 12 * i, y: 3, v: 1.3, npc: { alter: i % 2 ? 'alt' : 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 } });
    const F = { leute, lage: m => ({ x: m.x, y: m.y, a: 0 }), entferne: m => { const i = leute.indexOf(m); if (i >= 0) leute.splice(i, 1); } };
    const N = { r: new Map(), profil: m => m.npc, frei: () => true, starte: m => { m.flieht = (m.flieht || 0) + 1; } };
    const recs = new Map();
    const N2 = { R: { beute_dm: { einfach: [20, 120] } }, plausch: new Map(), steht: new Map(), lass_halt: () => {}, vorfall: () => {}, viertel_von: () => 0, rec: id => recs.get(id) || null,
      befoerdere: m => { const id = 'N' + m.nr; if (!recs.has(id)) recs.set(id, { id, neu: true, haus: 'probe', schicht: 'einfach', leer_bis: -1 }); return recs.get(id); } };
    const inv = { waffen: [], ware: 0 };
    const K = new NK3.Nahkampf({ fuss: F, npc: N, npc2: N2, geld: G, inventar: () => inv }); W.melde_an('nahkampf', 'leute', K); K.verbinde(W);
    const S = new Schuss({ nahkampf: K, fuss: F, npc: N, geld: G, inventar: () => inv, daten: { haendler: [{ id: 'H1', x: 0, y: 0, auf: { werktag: [0, 1440], samstag: [0, 1440], sonntag: [0, 1440] } }] } });
    W.melde_an('schuss', 'leute', S); S.verbinde(W); K.hand_fern = () => S.hand(); K.lege_fern_weg = () => { S.waffe = null; S.lade_ab(); };
    let gekauft = 0; for (const w of WAFFEN) if (S.kaufe(w).ok) gekauft++;
    for (let i = 0; i < WAFFEN.length; i++) {
      const m = leute[i], w = WAFFEN[i]; S.waehle(w);
      for (let k = 0; k < 12; k++) { W.spieler.x = m.x; W.spieler.y = 0; const r = S.schiesse(); W.laufe_echt(Math.max(REGELN.waffen[w].takt_s, 0.2)); if (r.ok && r.tot) break; if (S.munition(w).mag === 0) W.laufe_echt(REGELN.waffen[w].nachladen_s + 0.1); }
    }
    W.laufe_echt(65);
    const B = G.stand('sp:bar');
    return { summe: W.pruefsumme(), schuesse: S.z.schuesse, treffer: S.z.treffer, tot: K.z.tot, abgeholt: K.z.abgeholt, gekauft, bar: B.s + B.w, boersen: K.z.boersen, leute: leute.length };
  }

  const SK3 = { Schuss, REGELN, WAFFEN, verknuepfe, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = SK3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Schuss3: SK3 });
})(typeof window !== 'undefined' ? window : globalThis);
