// THE BLOCK – Inventar und Ausrüstung für Karte 3 (Ausbau-Lauf C 6, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c; Bauzettel docs/plan/bauzettel-inventar-ab.md, Paket C8).
// Wunsch des Projektinhabers (29.11., 16:3x): „Inventar mit Plätzen und Gewicht (große Beute macht langsamer), Werkzeug … mit Preisen in D-Mark, kaufen nur in passenden Läden zu deren
// Öffnungszeiten …, ablegen im Versteck oder in der eigenen Wohnung …, bei Festnahme über das Inventar von Polizei II eingezogen …, verdächtig, wenn man mit Werkzeug oder Sturmhaube
// gesehen wird.“ Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-c.md).
// Läuft ohne Bild in Node und im Browser, Stufe 'leute', ohne Zufall. Abhängigkeiten nur als Übergabe (F68): Geld G, Wirtschaft Wi (Öffnungszeiten), NPC I N (frei() = Wand),
// Polizei II Q (Waffen im Inventar – dort bleibt die eine Wahrheit –, Unterschlüpfe als Ablagen, Haken taschen beim Einziehen), Leben L (gesperrt), im_auto(), wohnungen() (Spur A).
// Bezeichnungen der Dinge sind Gattungen (Platzhalter), keine Namen oder Marken. Kein Code aus alt/.
// Fassung 2 (29.11.2026, zweiter Prüfer, Bauzettel Abschnitt 6): Sturmhaube = Art „vermummt“ (Polizei I: Schwere 1, und die Beschreibung lautet „vermummt“),
// großes Werkzeug ohne Tasche = Art „verdaechtig“ (Polizei I: Schwere 0 – Ort und Beschreibung nur bei laufender Fahndung); höchstens zwei große Dinge ohne Tasche;
// Ware zählt beim Gewicht, Schusswaffen kauft man nur bis 30 kg (Mantel um Schuss.kaufe); im Liegen nichts; im Unterschlupf drinnen ablegen und holen;
// Beute-Stück wählbar; ein abgelehnter Aufruf legt nichts an.
// Fassung 3 (Projektinhaber 29.11., 17:1x–17:5x): kleine Beute (unter 5 000 DM) zählt nicht, große braucht eine Tasche; Tresorbohrer und Sprengmittel als Platzhalter
// (nicht kaufbar); beschreibung() für die Zeugen-Beschreibung von Spur A (Sturmhaube, Handschuhe, Tasche, Sichtbares).
// Fassung 4 (Lauf 8, 29.11.2026, nach dem zweiten Prüfer über Fassung 3 und den Antworten des Projektinhabers 21:3x–21:5x): die 5 000-DM-Grenze gilt für die ganze getragene
// Beute; ein Stück über 2 kg ist nie kleine Beute; Tresorbohrer über 30 kg (nicht zu tragen – Transportauto); die Beschreibung behält mit Sturmhaube die Kleidung
// („Sturmhaube hilft teilweise“) und sagt vermummt dazu; Polizei I: vermummt Schwere 0 („wer Sturmhaube aufzieht, sich aber nicht verdächtig verhält, sollte kein Problem
// bekommen“; die Stufe „Ermittlung“ kommt mit eigenem Bauzettel); beschreibung() im Auto ohne Werkzeug und Tasche.
(function (wurzel) {
  'use strict';
  // Dinge: Preis (DM, daten/preise.json → baumarkt, sonst A), Gewicht (kg, A), groß (sichtbar ohne Tasche)
  const DINGE = {
    brecheisen: { dm: 28, kg: 1.8, gross: true },
    bolzenschneider: { dm: 65, kg: 2.5, gross: true },
    bohrmaschine: { dm: 129, kg: 2.2, gross: true },
    sturmhaube: { dm: 12, kg: 0.1, gross: false },
    handschuhe: { dm: 8, kg: 0.2, gross: false },
    seil: { dm: 19, kg: 1.5, gross: true },
    tasche: { dm: 35, kg: 0.8, gross: false },
    // Fassung 3 (Projektinhaber 29.11., Fragerunde zu Überfällen): nur Platzhalter, nicht kaufbar – Bezug über einen Spezialhändler und Kontakte, ruht mit den Heists (Gewicht A)
    // Fassung 4: der Tresorbohrer wiegt mehr, als man trägt (über max_kg) – „den bohrer abholen und Transportauto für die Werkzeuge organisieren“ (Projektinhaber 29.11.)
    tresorbohrer: { dm: null, kg: 35, gross: true, kaufbar: false, bezug: 'Spezialhändler über Kontakte, abholen mit dem Transportauto – ruht mit den Heists' },
    sprengmittel: { dm: null, kg: 1, gross: false, kaufbar: false, bezug: 'Spezialhändler über Kontakte – ruht mit den Heists' }
  };
  const REGELN = {
    plaetze: 4, plaetze_tasche: 8, max_kg: 30, haende: 2,   // ohne Tasche höchstens zwei große Dinge (zwei Hände; Fassung 2)
    // Fassung 3, Projektinhaber 29.11.: „Erst ab großer Beute“ – darunter kein Platz, kein Gewicht; ab 5 000 DM nur mit Tasche. Fassung 4: die Grenze gilt für die Summe
    // aller getragenen Beute; ein Stück über beute_klein_kg passt in keine Jackentasche und zählt immer (A)
    beute_gross_pf: 500000, beute_klein_kg: 2,
    tempo: { ab_kg: 10, bei_max: 0.6 },
    waffen_kg: { pistole: 1.0, revolver: 1.2, mp: 3.0, flinte: 3.5, abgesaegt: 2.5, kalasch: 4.3, sniper: 6.0, baseball: 1.0, messer: 0.2, schlagring: 0.2, machete: 0.8 },
    ware_kg: 0.5,              // je Einheit Ware im Platzhalter-Inventar von Polizei II (Fassung 2; Munition gleichwertig leicht, nicht gezählt)
    laden_m: 3, ablage_m: 3, ablage_max: 40,   // der Hehler (60 %) steht in den Daten: Feld anteil je Laden
    verdacht_s: 60, verdacht: [0, 60],      // beim Sichtbarwerden, dann alle 60 echte s (Fassung 2); Reichweite 0 (NPC I nimmt Sicht 20 m aus seiner Art), Dauer 60 Spielsekunden
    kauf: [0, 60]
  };
  const TAG = 86400, g = kg => Math.round(kg * 1000);   // Gewicht in Gramm rechnen (keine krummen Summen)
  const VERLUST = ['spieler_tot'];
  const ARTEN_C8 = ['verdaechtig', 'vermummt'];   // in NPC I (Block AUSBAU-C) und Polizei I (Schwere 0 und 1)

  class Inventar {
    constructor(o = {}) {
      this.R = Object.assign({}, REGELN, o.regeln || {}); this.DI = DINGE;
      this.G = o.geld || null; this.Wi = o.wirtschaft || null; this.N = o.npc || null; this.Q = o.polizei2 || null; this.L = o.leben || null;
      this.im_auto = o.im_auto || (() => false); this.wohnungen = o.wohnungen || (() => []);
      this.D = o.daten || { laeden: [] };
      this.welt = null; this.echt = 0; this.warte = [];
      this.getragen = [];          // [{ d }] und Beute { d: 'beute', art, kg, wert_pf }
      this.tasche = false; this.auf = false;
      this.lagerung = new Map();   // Ablage-Kennung → [{ d, … }]
      this.verdacht_bis = -Infinity;   // echte Zeit des nächsten Ereignisses „verdächtig“; -Infinity = nicht sichtbar gewesen
      this.z = { gekauft: 0, kauf_pf: 0, abgelegt: 0, geholt: 0, eingezogen: 0, verloren: 0, verdaechtig: 0 };
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.warte.push(e), VERLUST); }
    nein(grund) { return { ok: false, grund }; }   // ein abgelehnter Aufruf ändert nichts, auch keinen Zähler (LC2 d)
    melde(art, x, y, rw, daten) { return this.welt.ereignisse.melde(art, { x, y, reichweite: rw[0], dauer: rw[1], von: 'spieler', daten }); }
    // warum der Spieler gerade nichts tun kann: gesperrt laut Leben (Krankenhaus, Gewahrsam, drinnen, Fahrgast), im Auto
    darf() { const s = this.L ? this.L.gesperrt() : null; if (s) return s; if (this.im_auto()) return 'im_auto'; if (this.L && this.L.liegt && this.L.liegt()) return 'liegt'; return null; }
    // im eigenen Unterschlupf drinnen (Polizei II: drin.art „unterschlupf“) darf man ablegen und holen; sonst wie darf()
    drinnen() { const D_ = this.Q && this.Q.drin; return D_ && D_.art === 'unterschlupf' && !(this.Q.gewahrsam) ? D_ : null; }
    darf_ablage() { const g_ = this.darf(); return g_ === 'drin' && this.drinnen() ? null : g_; }
    // ---------- Plätze und Gewicht ----------
    plaetze() { return this.tasche ? this.R.plaetze_tasche : this.R.plaetze; }
    // Beute zählt (Platz, Gewicht, nur mit Tasche), wenn alle getragene Beute zusammen die Grenze erreicht oder das Stück über beute_klein_kg wiegt (Fassung 4)
    beute_pf() { let s = 0; for (const x of this.getragen) if (x.d === 'beute') s += x.wert_pf; return s; }
    gross_beute(x) { return x.d === 'beute' && (this.beute_pf() >= this.R.beute_gross_pf || x.kg > this.R.beute_klein_kg + 1e-9); }
    zaehlt(x) { return x.d !== 'beute' || this.gross_beute(x); }
    belegt() { let n = 0; for (const x of this.getragen) if (this.zaehlt(x)) n++; return n; }
    gramm_von(x) { return x.d === 'beute' ? (this.gross_beute(x) ? g(x.kg) : 0) : g(this.DI[x.d] ? this.DI[x.d].kg : 0); }
    // Beute dazunehmen (einpacken oder holen): probeweise anhängen, prüfen, sonst zurück – die Summe kann auch schon Getragenes zu großer Beute machen
    beute_dazu(x) {
      this.getragen.push(x); let v = null;
      if (!this.tasche && this.getragen.some(y => this.gross_beute(y))) v = 'braucht_tasche';
      else if (this.belegt() > this.plaetze()) v = 'kein_platz';
      else if (this.gramm() > g(this.R.max_kg)) v = 'zu_schwer';
      if (v) this.getragen.pop(); return v;
    }
    waffen() { const I = this.Q && this.Q.inventar; return I && I.waffen ? I.waffen : []; }
    ware() { const I = this.Q && this.Q.inventar; return I && Number.isFinite(I.ware) ? I.ware : 0; }
    gramm() { let s = this.tasche ? g(this.DI.tasche.kg) : 0; for (const x of this.getragen) s += this.gramm_von(x); for (const w of this.waffen()) s += g(this.R.waffen_kg[w] || 0); s += this.ware() * g(this.R.ware_kg); return s; }
    gross() { let n = 0; for (const x of this.getragen) if (this.DI[x.d] && this.DI[x.d].gross) n++; return n; }
    gewicht() { return this.gramm() / 1000; }
    // Tempo zu Fuß: bis ab_kg voll, dann gerade Linie bis bei_max bei max_kg, darüber nicht langsamer
    tempo_faktor() { const k = this.gewicht(), T = this.R.tempo; if (k <= T.ab_kg) return 1; if (k >= this.R.max_kg) return T.bei_max; return 1 - (1 - T.bei_max) * (k - T.ab_kg) / (this.R.max_kg - T.ab_kg); }
    passt(gramm, platz = 1, gross = 0) { if (this.belegt() + platz > this.plaetze()) return 'kein_platz'; if (!this.tasche && gross && this.gross() + gross > this.R.haende) return 'haende_voll'; if (this.gramm() + gramm > g(this.R.max_kg)) return 'zu_schwer'; return null; }
    // ---------- Läden ----------
    offen(H) {
      const t = this.welt.uhr.t, tag = Math.floor(t / TAG), mi = Math.floor((t % TAG) / 60);
      if (this.Wi && this.Wi.offen) return !!this.Wi.offen((this.Wi.laeden && this.Wi.laeden.get(H.id)) || { auf: H.auf }, tag, mi);
      const auf = H.auf; if (!auf) return false;
      const typ = d => { const w = ((d % 7) + 7) % 7; return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; }, a = auf[typ(tag)], v = auf[typ(tag - 1)];
      if (a && mi >= a[0] && mi < a[1]) return true;
      return !!(v && v[1] > 1440 && mi < v[1] - 1440);
    }
    sicht(x, y) { const s = this.welt.spieler; return !this.N || (this.N.frei(s.x, s.y, x, y) && this.N.frei(x, y, s.x, s.y)); }
    // der nächste Laden bis laden_m vor der Tür, ohne Wand, der das Ding führt; bei gleichem Abstand die kleinere Kennung
    laden(ding) { const s = this.welt.spieler; let b = null, bd = Infinity;
      for (const H of this.D.laeden) { if (!H.sortiment.includes(ding)) continue; const d = Math.hypot(H.x - s.x, H.y - s.y); if (d > this.R.laden_m + 1e-9 || !this.sicht(H.x, H.y)) continue; if (d < bd - 1e-9 || (Math.abs(d - bd) <= 1e-9 && H.id < b.id)) { bd = d; b = H; } }
      return b; }
    preis(H, ding) { return Math.round(this.DI[ding].dm * 100 * (H.anteil ?? 1)); }
    kaufe(ding) {
      if (!Object.prototype.hasOwnProperty.call(this.DI, ding)) return this.nein('unbekannt');
      if (this.DI[ding].kaufbar === false) return this.nein('nicht_kaufbar');
      const d = this.darf(); if (d) return this.nein(d);
      const H = this.laden(ding); if (!H) return this.nein('kein_laden'); if (!this.offen(H)) return this.nein('zu');
      if (ding === 'tasche' && this.tasche) return this.nein('hat_schon');
      const p = this.preis(H, ding); if (!this.G) return this.nein('kein_geld'); const B = this.G.stand('sp:bar'); if (!B || B.s + B.w < p) return this.nein('kein_geld');
      const v = this.passt(g(this.DI[ding].kg), ding === 'tasche' ? 0 : 1, this.DI[ding].gross ? 1 : 0); if (v) return this.nein(v);
      // normale Läden: in die Kasse des Ladens (wie Verband und Essen, C1); unter der Hand: nach auswärts (wie Waffen, C3)
      let ok; if (H.unter_der_hand) ok = this.G.vernichte('sp:bar', p, 'auswaerts', { wie: 'schwarz_zuerst' });
      else { this.G.topf('kasse:' + H.id, 'kasse', H.id); ok = this.G.bezahle('kasse:' + H.id, p, { grund: 'ausruestung' }); }
      if (!ok) return this.nein('buchung');
      if (ding === 'tasche') this.tasche = true; else this.getragen.push({ d: ding });
      this.z.gekauft++; this.z.kauf_pf += p;
      const s = this.welt.spieler; this.melde('ausruestung_gekauft', s.x, s.y, this.R.kauf, { laden: H.id, ding, betrag_pf: p });
      return { ok: true, ding, betrag_pf: p, laden: H.id };
    }
    // ---------- Sturmhaube ----------
    hat(ding) { return ding === 'tasche' ? this.tasche : this.getragen.some(x => x.d === ding); }
    setze_auf() { const d = this.darf(); if (d) return this.nein(d); if (!this.hat('sturmhaube')) return this.nein('keine_sturmhaube'); if (this.auf) return this.nein('hat_schon'); this.auf = true; return { ok: true }; }
    setze_ab() { if (!this.auf) return this.nein('nicht_auf'); this.auf = false; return { ok: true }; }
    // ---------- Beute (Schnittstelle für spätere Heists) ----------
    packe_beute(art, kg, wert_pf) {
      const d = this.darf(); if (d) return this.nein(d);
      if (!(kg > 0) || !(Number.isInteger(wert_pf) && wert_pf >= 0)) return this.nein('betrag');
      const v = this.beute_dazu({ d: 'beute', art: String(art), kg, wert_pf }); if (v) return this.nein(v);
      return { ok: true };
    }
    // ---------- Ablagen: Unterschlüpfe von Polizei II und eigene Wohnungen (Haken von Spur A) ----------
    ablagen() {
      const A = [], U = (this.Q && this.Q.D && this.Q.D.unterschlupfe) || [];
      for (const u of U) A.push({ id: u.id, x: u.x, y: u.y, art: 'versteck' });
      for (const w of (this.wohnungen() || [])) A.push({ id: w.id, x: w.x, y: w.y, art: 'wohnung' });
      return A;
    }
    ablage_hier() { const s = this.welt.spieler, Dr = this.drinnen(); let b = null, bd = Infinity;
      if (Dr) { const A = this.ablagen().find(a => a.id === Dr.id); if (A) return A; }
      for (const A of this.ablagen()) { const d = Math.hypot(A.x - s.x, A.y - s.y); if (d > this.R.ablage_m + 1e-9 || !this.sicht(A.x, A.y)) continue; if (d < bd - 1e-9 || (Math.abs(d - bd) <= 1e-9 && A.id < b.id)) { bd = d; b = A; } }
      return b; }
    lager_von(id) { if (!this.lagerung.has(id)) this.lagerung.set(id, []); return this.lagerung.get(id); }
    lager(id) { return JSON.parse(JSON.stringify(this.lagerung.get(id) || [])); }
    // das nr-te getragene Stück dieser Art (Beute-Stücke einzeln; Standard das erste)
    stueck(liste, ding, nr = 0) { let k = 0; for (let i = 0; i < liste.length; i++) if (liste[i].d === ding) { if (k === nr) return i; k++; } return -1; }
    lege_ab(ding, nr = 0) {
      const d = this.darf_ablage(); if (d) return this.nein(d);
      const A = this.ablage_hier(); if (!A) return this.nein('keine_ablage');
      const i = ding === 'tasche' ? (this.tasche && nr === 0 ? -2 : -1) : this.stueck(this.getragen, ding, nr); if (i === -1) return this.nein('hat_nicht');
      const L0 = this.lagerung.get(A.id) || []; if (L0.length >= this.R.ablage_max) return this.nein('voll');
      // die Tasche ablegen geht nur, wenn das Übrige ohne sie passt (Plätze und zwei Hände)
      if (i === -2 && (this.belegt() > this.R.plaetze || this.gross() > this.R.haende)) return this.nein('kein_platz');
      if (i === -2 && this.getragen.some(x => this.gross_beute(x))) return this.nein('braucht_tasche');
      const L = this.lager_von(A.id);
      if (i === -2) { this.tasche = false; L.push({ d: 'tasche' }); }
      else { L.push(this.getragen.splice(i, 1)[0]); if (ding === 'sturmhaube' && !this.hat('sturmhaube')) this.auf = false; }
      this.z.abgelegt++; return { ok: true, ablage: A.id };
    }
    hole(ding, nr = 0) {
      const d = this.darf_ablage(); if (d) return this.nein(d);
      const A = this.ablage_hier(); if (!A) return this.nein('keine_ablage');
      const L = this.lagerung.get(A.id) || [], i = this.stueck(L, ding, nr); if (i < 0) return this.nein('nicht_da');
      if (ding === 'tasche' && this.tasche) return this.nein('hat_schon');
      if (ding === 'beute') { const v = this.beute_dazu(L[i]); if (v) return this.nein(v); L.splice(i, 1); }
      else { const v = this.passt(ding === 'tasche' ? g(this.DI.tasche.kg) : g(this.DI[ding] ? this.DI[ding].kg : 0), ding === 'tasche' ? 0 : 1, this.DI[ding] && this.DI[ding].gross ? 1 : 0); if (v) return this.nein(v);
        const x = L.splice(i, 1)[0]; if (ding === 'tasche') this.tasche = true; else this.getragen.push(x); }
      this.z.geholt++; return { ok: true, ablage: A.id };
    }
    // ---------- Festnahme (Haken taschen in Polizei II) und Tod ----------
    einziehen() { const r = { getragen: this.getragen, tasche: this.tasche }; this.getragen = []; this.tasche = false; this.auf = false; return r; }
    // ---------- verdächtig ----------
    vermummt() { return this.auf && this.hat('sturmhaube'); }
    // Schnittstelle für die Beschreibung durch Zeugen (Spur A, Überfälle): was man an dir sieht – Maske hilft nur teilweise (die Zeugen beschreiben trotzdem Statur, Kleidung, Fahrzeug).
    // Handschuhe gelten als angezogen, solange man sie trägt (Platzhalter ohne An- und Ausziehen, A). Im Auto (Fassung 4): Maske zu sehen, Werkzeug und Tasche nicht.
    beschreibung() { const a = !!this.im_auto(); return { vermummt: this.vermummt(), handschuhe: this.hat('handschuhe'), tasche: this.tasche && !a, sichtbar: a ? [] : this.sichtbar(), im_auto: a }; }
    sichtbar() { const S = []; if (this.vermummt()) S.push('sturmhaube'); if (!this.tasche) for (const x of this.getragen) if (this.DI[x.d] && this.DI[x.d].gross && !S.includes(x.d)) S.push(x.d); return S; }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      const w = this.warte; this.warte = [];
      for (const e of w) if (e.art === 'spieler_tot' && (this.getragen.length || this.tasche)) { this.einziehen(); this.z.verloren++; }
      const S = this.sichtbar();
      if (!S.length || this.darf()) { this.verdacht_bis = -Infinity; return; }
      if (this.echt >= this.verdacht_bis - 1e-9) {
        const s = welt.spieler; this.melde(this.vermummt() ? 'vermummt' : 'verdaechtig', s.x, s.y, this.R.verdacht, { was: S }); this.z.verdaechtig++;
        this.verdacht_bis = (this.verdacht_bis === -Infinity ? this.echt : this.verdacht_bis) + this.R.verdacht_s;
      }
    }
    pruefe() {
      let fremd = 0, schwer = 0, viel = 0; for (const x of this.getragen) if (x.d !== 'beute' && (!this.DI[x.d] || x.d === 'tasche')) fremd++;
      if (this.belegt() > this.plaetze()) viel++; for (const x of this.getragen) if (this.gross_beute(x) && !this.tasche) viel++;
      // Gewicht ohne die Waffen (die kauft der Spieler bei Schuss, ohne Grenze hier)
      let gr = this.tasche ? g(this.DI.tasche.kg) : 0; for (const x of this.getragen) gr += this.gramm_von(x); if (gr > g(this.R.max_kg)) schwer++;
      let lager = 0; for (const L of this.lagerung.values()) if (L.length > this.R.ablage_max) lager++;
      return { zu_viele_stueck: viel, zu_schwer: schwer, fremdes_ding: fremd, auf_ohne_sturmhaube: this.auf && !this.hat('sturmhaube') ? 1 : 0, ablage_zu_voll: lager };
    }
    zustand() {
      const r3 = v => Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1, a = [r3(this.echt), r3(this.verdacht_bis), this.warte.length, this.tasche ? 1 : 0, this.auf ? 1 : 0, this.getragen.length];
      const ding = x => { a.push(Object.keys(this.DI).indexOf(x.d)); if (x.d === 'beute') a.push(r3(x.kg), x.wert_pf, x.art.length); };
      for (const x of this.getragen) ding(x);
      for (const id of [...this.lagerung.keys()].sort()) { const L = this.lagerung.get(id); a.push(id.length, L.length); for (const x of L) ding(x); }
      for (const k of Object.keys(this.z)) a.push(this.z[k]);
      return a;
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58). Meldet den Kern als „inventar“ in Stufe leute an; hängt den Haken taschen an Polizei II.
  function verknuepfe(q) {
    const I = new Inventar({ geld: q.G, wirtschaft: q.Wi || null, npc: q.N || null, polizei2: q.Q || null, leben: q.L || null, im_auto: q.im_auto, wohnungen: q.wohnungen, daten: q.daten, regeln: q.regeln });
    q.W.melde_an('inventar', 'leute', I); I.verbinde(q.W);
    if (q.Q) q.Q.taschen = () => { if (I.getragen.length || I.tasche) I.z.eingezogen++; return I.einziehen(); };
    // vermummt: Polizei I bekommt zur Kleidung „vermummt“ dazu – die Kleidung bleibt erkennbar (Fassung 4, Projektinhaber 29.11., 21:5x: „Sturmhaube hilft teilweise“)
    if (q.P && typeof q.P.merkmale === 'function') { const m0 = q.P.merkmale; q.P.merkmale = () => { const m = m0(); return I.vermummt() ? Object.assign({}, m, { vermummt: true }) : m; }; }
    // Schusswaffen kauft man nur, solange sie ins Gewicht passen (der Kauf selbst bleibt in schuss.js)
    if (q.S && typeof q.S.kaufe === 'function') { const k0 = q.S.kaufe.bind(q.S); q.S.kaufe = w => { const I_ = q.Q && q.Q.inventar; if (I_ && !I_.waffen.includes(w) && I.R.waffen_kg[w] !== undefined && I.gramm() + g(I.R.waffen_kg[w]) > g(I.R.max_kg)) return { ok: false, grund: 'zu_schwer' }; return k0(w); }; }
    return I;
  }

  const IN3 = { Inventar, DINGE, REGELN, ARTEN_C8, verknuepfe };
  if (typeof module !== 'undefined' && module.exports) module.exports = IN3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Inventar3: IN3 });
})(typeof window !== 'undefined' ? window : globalThis);
