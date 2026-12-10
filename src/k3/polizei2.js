// THE BLOCK – Polizei II für Karte 3: Loswerden (Kleidung, Auto, Lackierer, Untertauchen, Uniform), Zugriff, Festnahme, Gewahrsam an der Wache, Kaution oder bis morgen sitzen
// (Gamedesign-Lauf 8, 26.11.2026, Auftrag 2026-11-26-0618-gamedesign; Bauzettel docs/plan/bauzettel-polizei2-gd.md). Läuft ohne Bild in Node und im Browser,
// Stufe 'leute' nach polizei, eigener Zufallsstrang 'polizei2'. Sitzt auf Polizei I (polizei.js), ohne die Datei zu ändern: ersetzt an der Instanz merkmale() und umhüllt sicht().
// Abhängigkeiten kommen als Übergabe (F68): Polizei I P, Geld G, Orte (polizei2-daten.json), Auto des Spielers als Rückruf (auto() → {id, farbe} oder null, lackiere(farbe)), Tempo.
// Grundsatz: Die Polizei kennt dich nur aus Meldung und Sicht (Polizei I); wer sich umzieht, das Auto wechselt oder lackiert, ohne dass eine Einheit zusieht, passt nicht mehr
// zur Beschreibung. Drinnen (Unterschlupf, Lackierer) schützt nur, wenn dich keiner hineingehen sah. Festnahme wie GTA 3 (Wache, Waffen weg, Kosten nach Stufe – re3-studie.md 8).
// Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar (Bauzettel Abschnitt 4). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    laden_m: 8, jacke: 139, lack: 1800, lack_s: 1800, werkstatt_m: 15, steht_v: 1, unterschlupf_m: 5,
    enttarnen_m: 10, enttarnen_s: 20, zugriff_neu_m: 8, zugriff_takt_s: 1, verlieren_s: 10, sah_s: 0.5, wenden_m: 40, rueck_v: 4,
    festnahme_m: 8, sek_m: 15, festnahme_s: 3, zu_fuss_v: 3, zu_fuss_max: 30,
    kaution: { 1: 500, 2: 2000, 3: 5000 }, frei_stunde: 8, frei_min_s: 2 * 3600, farben: 8
  };
  const RUNDEN_JE_S = 30;
  const pf = dm => Math.round(dm * 100);

  class Polizei2 {
    constructor(P, o = {}) {
      this.wuerfel = o.wuerfel || (wurzel.K3 && wurzel.K3.wuerfel); if (!this.wuerfel) throw new Error('Polizei2 braucht wuerfel aus fundament.js (o.wuerfel)');
      if (!P || !P.fahndung) throw new Error('Polizei2 braucht Polizei I (P)');
      this.P = P; this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {}); this.D = o.daten; this.G = o.geld || null;
      this.auto = o.auto || (() => null); this.lackiere = o.lackiere || (() => {}); this.tempo = o.tempo || (() => (this.welt && this.welt.spieler.tempo) || 0);
      // Tempo des Wagens, in dem der Spieler als Fahrgast sitzt (Bus, Bahn, Taxi), sonst 0 – Gesamtprüfung Lauf 13 (F76): ohne das nahm die Streife im fahrenden Bus fest
      this.fahrgast = o.fahrgast || (() => 0);
      this.welt = null; this.runde = 0; this.nr = 0;
      this.kleidung = 'k0'; this.eigene = 'k0'; this.n_kl = 0;
      this.drin = null; this.gewahrsam = null; this.inventar = { waffen: [], ware: 0 }; this.dran = 0; this.nah = new Map(); this.sah = new Map();
      this.z = { kleidung: 0, umgezogen: 0, lackiert: 0, rein: 0, verbrannt: 0, uniform: 0, enttarnt: 0, zugriffe: 0, verloren: 0, festnahmen: 0, kautionen: 0, gesessen: 0, abgelehnt: 0 };
      // Polizei I liest die Merkmale des Spielers von hier; im Unterschlupf und in Gewahrsam sieht sie ihn nicht
      P.merkmale = () => this.merkmale();
      const s0 = P.sicht.bind(P); P.sicht = () => { if (!this.drin && !this.gewahrsam) s0(); };
      // Polizei I zählt beim Nachschicken nur Streifen im Einsatz oder auf der Suche: eine Streife im Zugriff gilt dabei als „sucht“ und behält danach Zustand und Weg (sonst schickt jede Sichtung eine weitere los)
      const e0 = P.einsatz.bind(P); P.einsatz = (neu) => { const z = P.einheiten.filter(u => u.zustand === 'zugriff').map(u => [u, { zustand: u.zustand, weg: u.weg.slice(), zr: u.zr, zd: u.zd, modus: u.modus, ab: u.ab, ziel: u.ziel }]);
        for (const [u] of z) u.zustand = 'sucht'; e0(neu); for (const [u, v] of z) Object.assign(u, v); };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    sp() { return this.welt.spieler; }
    // ---------- Merkmale und Sicht ----------
    // im Auto sieht man das Auto, nicht die Kleidung; zu Fuß die Kleidung
    merkmale() { const a = this.auto(); return { kleidung: a ? null : this.kleidung, auto: a ? a.id + '/' + a.farbe : null }; }
    // offen: Laden nicht pleite (Rückruf o.offen aus Betriebe, wenn vorhanden) und in seiner Öffnungszeit
    offen_laden(L) { if (this.o.offen && this.o.offen(L.id) === false) return false; return this.offen(L.auf); }
    offen(auf) { if (!auf) return true; const t = this.jetzt(), tag = Math.floor(t / 86400) % 7, min = Math.floor((t % 86400) / 60), z = tag < 5 ? auf.werktag : tag === 5 ? auf.samstag : auf.sonntag; return !!z && min >= z[0] && min < z[1]; }
    weite() { return this.P.R.erkennen_m * (this.P.nacht() ? this.P.R.nacht : 1); }
    // Abstand einer Einheit zu (x, y), wenn sie dorthin sieht (Erkennweite, keine Wand), sonst null
    sieht(u, x, y) { const q = this.P.lage(u); if (!q || u.zustand === 'anfahrt' || u.zustand === 'aus') return null; const d = Math.hypot(q.x - x, q.y - y); if (d > this.weite() || !this.P.frei(q.x, q.y, x, y)) return null; return d; }
    passt(mk) { const B = this.P.fahndung.beschreibung; if (!B) return false; return !!((B.auto && mk.auto && mk.auto === B.auto) || (B.kleidung && mk.kleidung && B.kleidung === mk.kleidung)); }
    // sieht dich eine Einheit (gleich ob sie dich erkennt) – für eine Tat vor ihren Augen
    beobachtet() { if (this.drin || this.gewahrsam) return null; const s = this.sp(); for (const u of this.P.einheiten) if (this.sieht(u, s.x, s.y) !== null) return u; return null; }
    // erkennt dich eine Einheit gerade (Beschreibung oder Blickkontakt) – nur dann weiß sie, dass der, der sich umzieht oder hineingeht, der Gesuchte ist
    erkannt() { const mk = this.merkmale(); for (const u of this.P.einheiten) if (this.erkennt(u, mk)) return u; return null; }
    // erkennt: sieht ihn und die Beschreibung passt – oder hatte ihn eben noch im Blick (Blickkontakt hält, auch beim Aussteigen)
    erkennt(u, mk) { if (!this.P.fahndung.stufe || this.drin || this.gewahrsam) return false; const s = this.sp(); if (this.sieht(u, s.x, s.y) === null) return false;
      if (this.passt(mk)) return true; const z = this.sah.get(u.id); return z !== undefined && this.runde - z <= this.R.sah_s * RUNDEN_JE_S; }
    // was eine Einheit gerade sieht, kommt zur Beschreibung (Kleidung zu Fuß, Auto im Auto)
    ergaenze(mk) { const Fa = this.P.fahndung, B = Fa.beschreibung || {}; const neu = {}; if (mk.kleidung && mk.kleidung !== B.kleidung) neu.kleidung = mk.kleidung; if (mk.auto && mk.auto !== B.auto) neu.auto = mk.auto;
      if (Object.keys(neu).length) { Fa.beschreibung = Object.assign({ kleidung: null, auto: null }, B, neu); Fa.beschreibung_t = this.jetzt(); this.melde('beschreibung_neu', neu); } }
    melde(art, daten = {}) { const s = this.sp(); this.welt.ereignisse.melde(art, { x: s.x, y: s.y, reichweite: 0, dauer: 60, von: 'polizei', daten }); }
    naechster(liste, m, mitZeit = true) { const s = this.sp(); let b = null, bd = Infinity; for (const L of liste || []) { const d = Math.hypot(L.x - s.x, L.y - s.y); if (d <= m && (!mitZeit || this.offen_laden(L)) && (d < bd || (d === bd && L.id < b.id))) { bd = d; b = L; } } return b; }
    nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    frei_fuer_handlung() { if (this.gewahrsam) return 'gewahrsam'; if (this.drin) return 'drin'; return null; }
    // ---------- Loswerden ----------
    // MH-H H2b3 Anfang (Lauf H 18, Auftrag 2026-12-10-0050-h2b3, Wahl WH90): Kleidungsstück aus dem Laden (laden_theke.js) – bezahlt hat die Wirtschaft (Preis des Zettels),
    // die neue Kleidung kommt von hier wie bei kaufe_kleidung(): erst ware_darf (vor dem Bezahlen), dann ware_wirkt.
    ware_darf() { const grund = this.ware_darf_frage(); if (grund) this.z.abgelehnt++; return grund; }   // Befund 1: Nein zählt wie bei kaufe_kleidung()
    ware_darf_frage() { return this.frei_fuer_handlung() || (this.auto() ? 'im_auto' : null); }   // MH-M Ü3: reine Frage ohne Zähler (machbar.js, LM51)
    ware_wirkt(daten = {}) {
      const beob = this.erkannt(); this.kleidung = 'k' + (++this.n_kl); this.eigene = this.kleidung; this.z.kleidung++;
      if (beob && this.P.fahndung.stufe) this.ergaenze(this.merkmale());
      this.melde('kleidung_neu', { laden: daten.laden, gesehen: !!beob }); return { kleidung: this.kleidung };
    }
    // MH-H H2b3 Ende
    kaufe_kleidung() {
      const g = this.frei_fuer_handlung(); if (g) return this.nein(g); if (this.auto()) return this.nein('im_auto');
      const L = this.naechster(this.D.klamotten, this.R.laden_m); if (!L) return this.nein('kein_offener_laden');
      if (!this.G) return this.nein('kein_geld'); this.G.topf('kasse:' + L.id, 'kasse', L.id);
      if (!this.G.bezahle('kasse:' + L.id, pf(this.R.jacke), { grund: 'kleidung' })) return this.nein('zu_wenig');
      const beob = this.erkannt(); this.kleidung = 'k' + (++this.n_kl); this.eigene = this.kleidung; this.z.kleidung++;
      if (beob && this.P.fahndung.stufe) this.ergaenze(this.merkmale());
      this.melde('kleidung_neu', { laden: L.id, gesehen: !!beob }); return { ok: true, laden: L.id, kleidung: this.kleidung };
    }
    umziehen() {
      if (this.gewahrsam) return this.nein('gewahrsam'); if (!this.drin || this.drin.art !== 'unterschlupf') return this.nein('nicht_im_unterschlupf');
      this.kleidung = 'k' + (++this.n_kl); this.eigene = this.kleidung; this.z.umgezogen++; return { ok: true, kleidung: this.kleidung };
    }
    // AUSBAU-A (Paket A5, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a): die eigenen Unterschlüpfe aus den Daten, ergänzt um die eigenen Wohnungen (o.unterschlupfe, immobilien.js)
    unterschlupfe() { const e = this.o.unterschlupfe ? this.o.unterschlupfe() : []; return e.length ? (this.D.unterschlupfe || []).concat(e) : this.D.unterschlupfe; }
    rein() {
      const g = this.frei_fuer_handlung(); if (g) return this.nein(g); if (this.auto()) return this.nein('im_auto');
      const S = this.naechster(this.unterschlupfe(), this.R.unterschlupf_m, false); if (!S) return this.nein('keine_tuer');
      const beob = this.erkannt(); this.drin = { art: 'unterschlupf', id: S.id, x: S.x, y: S.y, verbrannt: false }; this.z.rein++;
      if (beob && this.P.fahndung.stufe) this.verbrenne();
      return { ok: true, id: S.id, verbrannt: this.drin.verbrannt };
    }
    raus() {
      if (!this.drin || this.drin.art !== 'unterschlupf') return this.nein('nicht_im_unterschlupf'); const S = this.drin; this.drin = null;
      // verbrannt: wer die Tür im Blick hat, weiß, dass der Herauskommende der Gesuchte ist (gleich in welcher Kleidung)
      if (S.verbrannt && this.P.fahndung.stufe) for (const u of this.P.einheiten) if (this.sieht(u, S.x, S.y) !== null) { this.sah.set(u.id, this.runde); this.ergaenze(this.merkmale()); }
      return { ok: true, x: S.x, y: S.y };
    }
    lackieren() {
      const g = this.frei_fuer_handlung(); if (g) return this.nein(g); const a = this.auto(); if (!a) return this.nein('zu_fuss'); if (this.tempo() >= this.R.steht_v) return this.nein('faehrt');
      const Wk = this.naechster(this.D.werkstaetten, this.R.werkstatt_m); if (!Wk) return this.nein('keine_offene_werkstatt');
      if (!this.G) return this.nein('kein_geld'); this.G.topf('kasse:' + Wk.id, 'kasse', Wk.id);
      if (!this.G.bezahle('kasse:' + Wk.id, pf(this.R.lack), { grund: 'lackierer' })) return this.nein('zu_wenig');
      const n = this.R.farben, z = this.zufall || this.welt.zufall, neu = (a.farbe + 1 + z.ganz(n - 1)) % n;
      const beob = this.erkannt(); this.drin = { art: 'lackierer', id: Wk.id, x: Wk.x, y: Wk.y, bis: this.jetzt() + this.R.lack_s, farbe: neu, wagen: a.id, verbrannt: false };
      if (beob && this.P.fahndung.stufe) this.verbrenne();
      return { ok: true, werkstatt: Wk.id, bis: this.drin.bis, verbrannt: this.drin.verbrannt };
    }
    uniform() {
      const g = this.frei_fuer_handlung(); if (g) return this.nein(g); if (this.auto()) return this.nein('im_auto'); if (this.kleidung === 'uniform') return this.nein('schon');
      const U = this.naechster(this.D.uniform, this.R.laden_m); if (!U) return this.nein('kein_ort');
      if (U.art === 'wache' && this.P.fahndung.stufe) return this.nein('fahndung');
      const beob = this.beobachtet(); this.kleidung = 'uniform'; this.z.uniform++;
      // vor den Augen der Polizei genommen: eine Tat, die sie selbst sieht (Diebstahl, Schwere 1, × 2)
      if (beob) { const s = this.sp(), T = this.P.tat({ nr: 'p2u' + (++this.nr), art: 'uniform_diebstahl', x: s.x, y: s.y, daten: {} }); this.P.meldung(T, 'polizei', true, beob.id); }
      return { ok: true, ort: U.id, gesehen: !!beob };
    }
    // § 132a Abs. 1 Nr. 4 StGB: unbefugtes Tragen einer inländischen Uniform – fällt einer Einheit auf, die 20 echte Sekunden am Stück bis 10 m bei dir ist (nur zu Fuß)
    enttarne(u) { const s = this.sp(), T = this.P.tat({ nr: 'p2e' + (++this.nr), art: 'uniform_missbrauch', x: s.x, y: s.y, daten: {} }); this.P.meldung(T, 'polizei', true, u.id); this.z.enttarnt++; this.nah.clear(); this.melde('enttarnt', { einheit: u.id }); }
    verbrenne() { const Fa = this.P.fahndung, t = this.jetzt(); this.drin.verbrannt = true; Fa.ort = { x: this.drin.x, y: this.drin.y, t }; Fa.letzte = t; this.z.verbrannt++; this.melde('verbrannt', { ort: this.drin.id }); }
    // ---------- Zugriff: eine Streife, die dich erkennt, fährt zu dir ----------
    fahre_zu(u, x, y) {
      if (u.zz && Math.hypot(u.zz.x - x, u.zz.y - y) <= this.R.zugriff_neu_m) return;
      if (this.runde - (u.zt ?? -Infinity) < this.R.zugriff_takt_s * RUNDEN_JE_S) return;
      u.zt = this.runde;
      // Ziel: der Punkt auf dem Spurnetz bis festnahme_m − 1 neben ihm, den die Streife am schnellsten erreicht (je Richtung der nächste; nicht einfach der nächste – der liegt oft auf der Gegenfahrbahn)
      const je = new Map(); for (const q of this.P.nahe_punkte(x, y, this.R.festnahme_m - 1)) { const d = Math.hypot(q.x - x, q.y - y), b = je.get(q.r); if (!b || d < b[0]) je.set(q.r, [d, q]); }
      const kand = je.size ? [...je.values()].map(v => v[1]) : [this.P.punkt_bei(x, y)];
      // auf der eigenen Spur: vorwärts hin, oder bis wenden_m zurück (wenden bzw. rückwärts, statt um den Block zu fahren)
      const eigen = kand.find(q => q.r === u.r);
      if (eigen && (eigen.d >= u.d || u.d - eigen.d <= this.R.wenden_m)) { u.weg = []; u.modus = 'einsatz'; u.fuss = 0; if (eigen.d >= u.d) { u.zr = u.r; u.zd = eigen.d; u.kurz = null; } else { u.zr = null; u.kurz = eigen.d; } u.zz = { x, y }; return; }
      u.kurz = null;
      let best = null, bz = Infinity; for (const q of kand) { const c = Object.assign({}, u, { weg: [] }), z = this.P.plane(c, q.r, q.d, 'einsatz'); if (z !== null && (z < bz || (z === bz && (q.r < best.r || (q.r === best.r && q.d < best.d))))) { bz = z; best = q; } }
      if (best && this.P.plane(u, best.r, best.d, 'einsatz') !== null) { u.zz = { x, y }; u.fuss = 0; }
    }
    zugriff(u, ziel_x, ziel_y) { if (u.zustand !== 'zugriff') { u.zustand = 'zugriff'; u.zz = null; u.zt = -Infinity; u.weg = []; u.zr = null; u.kurz = null; u.fuss = 0; this.z.zugriffe++; } u.zsah = this.runde; this.fahre_zu(u, ziel_x, ziel_y); }
    verliere(u) { u.zustand = 'sucht'; u.zr = null; u.weg = []; u.ziel = null; u.zz = null; u.kurz = null; u.fuss = 0; this.z.verloren++; }
    // Abstand der Beamten einer Einheit zu (x, y): steht eine Streife im Zugriff, steigen sie aus und laufen (3 m/s, bis 30 m vom Wagen) – sonst der Wagen selbst
    abstand(u, x, y) { const q = this.P.lage(u), d = Math.hypot(q.x - x, q.y - y); return u.zustand === 'zugriff' ? Math.max(0, d - (u.fuss || 0)) : d; }
    bewege(u, dt) {
      if (u.zustand !== 'zugriff') return;
      if ((u.zr === null || u.zr === undefined) && (u.kurz === null || u.kurz === undefined)) { u.fuss = Math.min(this.R.zu_fuss_max, (u.fuss || 0) + this.R.zu_fuss_v * dt); return; }
      if (u.kurz !== null && u.kurz !== undefined) { const st = this.R.rueck_v * dt; if (u.d - u.kurz <= st) { u.d = u.kurz; u.kurz = null; } else u.d -= st; return; }
      if (u.zr !== null && u.zr !== undefined && this.P.fahre(u, dt)) u.zr = null;
    }
    // ---------- Festnahme, Gewahrsam, Kaution ----------
    frei_um(t) { let c = Math.floor(t / 86400) * 86400 + this.R.frei_stunde * 3600; while (c < t + this.R.frei_min_s) c += 86400; return c; }
    festnahme() {
      const P = this.P, Fa = P.fahndung, t = this.jetzt(), stufe = Fa.stufe, s = this.sp();
      // AUSBAU-A Anfang (Paket A6a, 28.11.2026, Auftrag 2026-11-28-1753-ausbau-a): die Ware liegt im Kern Ware (Tasche); gibt es ihn, zählt sie dort (eine Wahrheit, Haken o.ware_in_tasche)
      const ez = { waffen: this.inventar.waffen.length, liste: this.inventar.waffen.slice(), ware: this.o.ware_in_tasche ? this.o.ware_in_tasche() : this.inventar.ware, uniform: this.kleidung === 'uniform' };
      // AUSBAU-A Ende
      this.inventar = { waffen: [], ware: 0 }; if (ez.uniform) this.kleidung = this.eigene;
      // im Lackierer festgenommen: der bezahlte Auftrag wird fertig (der Wagen steht in der Werkstatt)
      if (this.drin && this.drin.art === 'lackierer') { this.lackiere(this.drin.farbe, this.drin.wagen); this.z.lackiert++; }
      // alles bis hierher ist erledigt: keine Fahndung aus einer alten Tat, keine Melder mehr unterwegs, kein Anruf eines Ladens
      for (const T of P.taten.values()) T.gemeldet = true;
      for (const M of [...P.melder.values()]) P.ende_melder(M, 'nach_festnahme');
      P.laden.length = 0;
      P.ende();
      this.drin = null; this.dran = 0; this.nah.clear(); this.sah.clear();
      // AUSBAU-C Anfang (Paket C8, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c; Bauzettel docs/plan/bauzettel-inventar-ab.md): Ausrüstung und Beute aus dem Inventar (src/k3/inventar.js) mit einziehen – Haken taschen, sonst wie vorher
      if (this.taschen) ez.ausruestung = this.taschen();
      // AUSBAU-C Ende
      const W_ = this.D.wache; this.gewahrsam = { seit: t, stufe, kaution: pf(this.R.kaution[stufe] || this.R.kaution[1]), frei_t: this.frei_um(t), ort: { x: W_.x, y: W_.y }, eingezogen: ez };
      this.z.festnahmen++;
      this.welt.ereignisse.melde('festnahme', { x: s.x, y: s.y, reichweite: 0, dauer: 60, von: 'polizei', daten: { stufe, kaution: this.gewahrsam.kaution, eingezogen: ez } });
    }
    kaution() {
      const Gw = this.gewahrsam; if (!Gw) return this.nein('kein_gewahrsam'); if (!this.G) return this.nein('kein_geld');
      // nur Bargeld (1996 bucht aus der Zelle niemand vom Konto ab); Schwarzgeld zuerst wie jedes Bezahlen (Geld, Lauf 1)
      const b = Gw.kaution, B = this.G.stand('sp:bar'); if (B.s + B.w < b) return this.nein('zu_wenig');
      if (!this.G.vernichte('sp:bar', b, 'auswaerts', { wie: 'schwarz_zuerst' })) return this.nein('buchung');
      this.z.kautionen++; this.frei('kaution'); return { ok: true, betrag: b };
    }
    frei(wie) { const Gw = this.gewahrsam; this.gewahrsam = null; if (wie === 'gesessen') this.z.gesessen++; this.welt.ereignisse.melde('freigelassen', { x: Gw.ort.x, y: Gw.ort.y, reichweite: 0, dauer: 60, von: 'polizei', daten: { wie } }); }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const t = welt.uhr.t, P = this.P, Fa = P.fahndung, R = this.R, s = welt.spieler;
      if (this.gewahrsam) { if (t >= this.gewahrsam.frei_t) this.frei('gesessen'); return; }
      if (this.drin && this.drin.art === 'lackierer' && t >= this.drin.bis) { this.lackiere(this.drin.farbe, this.drin.wagen); this.z.lackiert++; this.drin = null; this.melde('lackiert', {}); }
      // in Uniform: ein falscher Kollege fällt auf (nur solange die Polizei dich nicht schon in Uniform sucht)
      if (this.kleidung === 'uniform' && !this.auto() && !this.drin && !(Fa.stufe && Fa.beschreibung && Fa.beschreibung.kleidung === 'uniform')) {
        for (const u of P.einheiten) { const d = this.sieht(u, s.x, s.y); if (d !== null && d <= R.enttarnen_m) { const n = (this.nah.get(u.id) || 0) + dt; this.nah.set(u.id, n); if (n >= R.enttarnen_s - 1e-9) { this.enttarne(u); break; } } else this.nah.delete(u.id); }
      } else this.nah.clear();
      if (!Fa.stufe) { this.dran = 0; return; }
      // drinnen: verbrannt → die nächste Streife fährt zur Tür, Festnahme dort; sonst sieht ihn niemand
      if (this.drin) {
        // unverbrannt: niemand sieht ihn; Streifen im Zugriff verlieren ihn nach verlieren_s
        if (!this.drin.verbrannt) { this.dran = 0; for (const u of P.einheiten) if (u.zustand === 'zugriff') { if (this.runde - u.zsah > R.verlieren_s * RUNDEN_JE_S) this.verliere(u); else this.bewege(u, dt); } return; }
        Fa.letzte = t; const D_ = this.drin;
        if (!P.einheiten.some(u => u.zustand === 'zugriff')) { let b = null, bd = Infinity; for (const u of P.einheiten) { if (u.art !== 'streife' || u.r === null || u.zustand === 'anfahrt' || u.zustand === 'aus') continue; const q = P.lage(u), d = Math.hypot(q.x - D_.x, q.y - D_.y); if (d < bd) { bd = d; b = u; } } if (b) this.zugriff(b, D_.x, D_.y); }
        let nahe = false;
        for (const u of P.einheiten) { if (u.zustand === 'zugriff') { u.zsah = this.runde; this.fahre_zu(u, D_.x, D_.y); this.bewege(u, dt); }
          const q = P.lage(u); if (!q || u.zustand === 'anfahrt' || u.zustand === 'aus') continue; const d = this.abstand(u, D_.x, D_.y); if (d <= (u.art === 'sek' ? R.sek_m : R.festnahme_m) && P.frei(q.x, q.y, D_.x, D_.y)) nahe = true; }
        if (nahe) { this.dran += dt; if (this.dran >= R.festnahme_s - 1e-9) this.festnahme(); } else this.dran = 0;
        return;
      }
      // draußen: wer dich erkennt, behält dich im Blick (Beschreibung ergänzt), Streifen fahren heran, nah genug und lange genug → Festnahme
      const mk = this.merkmale(); let nahe = false;
      for (const u of P.einheiten) {
        const e = this.erkennt(u, mk);
        if (e) { this.sah.set(u.id, this.runde); this.ergaenze(mk); }
        if (u.art === 'streife' && u.r !== null && u.zustand !== 'anfahrt' && u.zustand !== 'aus') {
          if (e) this.zugriff(u, s.x, s.y);
          else if (u.zustand === 'zugriff' && this.runde - u.zsah > R.verlieren_s * RUNDEN_JE_S) this.verliere(u);
          this.bewege(u, dt);
        }
        if (e) { const d = this.abstand(u, s.x, s.y); if (d <= (u.art === 'sek' ? R.sek_m : R.festnahme_m) && (!this.auto() || this.tempo() < R.steht_v) && this.fahrgast() < R.steht_v) nahe = true; }
      }
      if (nahe) { this.dran += dt; if (this.dran >= R.festnahme_s - 1e-9) this.festnahme(); } else this.dran = 0;
    }
    pruefe() { let z = 0; if (!this.P.fahndung.stufe) for (const u of this.P.einheiten) if (u.zustand === 'zugriff') z++; return { zugriff_ohne_fahndung: z, gewahrsam_mit_fahndung: this.gewahrsam && this.P.fahndung.stufe ? 1 : 0 }; }
    zustand() { return [this.n_kl, this.kleidung === 'uniform' ? 1 : 0, this.drin ? 1 : 0, this.gewahrsam ? 1 : 0, this.dran, this.z.festnahmen, this.z.zugriffe, this.inventar.waffen.length, this.inventar.ware]; }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit test/k3-polizei2.cjs):
  // Überfall am ersten Kiosk mit Tür, Spieler geht 40 m weg auf die Fahrbahn, eine Streife hält 20 m dahinter; der Laden meldet, die Streife erkennt ihn, fährt heran, nimmt ihn fest.
  function probelauf(K3, N3, PM, P2M, GM, Fuss, Blase, k3f, nd, pd, pd2, go, netz, beleg, viertel, saat = 5) {
    const W = new K3.Welt({ saat }); W.uhr.stelle(10);
    const gegend = (x, y) => Blase.prototype.gegend.call({ viertel }, x, y);
    const ids = Object.keys(nd.laeden).filter(id => nd.laeden[id][2]).sort(), Lid = ids.find(id => pd2.klamotten.every(k => k.id !== id)) || ids[0], T = nd.laeden[Lid];
    W.spieler = { x: T[0], y: T[1], blick: 0 };
    const V = { phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null };
    const F = new Fuss(k3f, V, { zufall: W.zufall.strang('fuss'), blase: { beleg, gegend }, faktor: 0 }); W.melde_an('fuss', 'leute', F);
    const n = new N3.Npc(F, { daten: nd, beleg, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
    const G = new GM.Geld({ orte: go }); W.melde_an('geld', 'stadt', G); G.verbinde(W);
    const p = new PM.Polizei(F, n, { daten: pd, netz, wuerfel: K3.wuerfel, arten: N3.ARTEN, laeden: nd.laeden }); W.melde_an('polizei', 'leute', p); p.verbinde(W);
    const q = new P2M.Polizei2(p, { daten: pd2, geld: G, wuerfel: K3.wuerfel }); W.melde_an('polizei2', 'leute', q); q.verbinde(W);
    W.laufe_echt(0.5); for (const u of p.einheiten) p.stelle(u, p.einheiten.indexOf(u), 1, { halt: true });
    q.inventar.waffen.push('platzhalter'); q.inventar.ware = 2;
    W.ereignisse.melde('ueberfall_laden', { x: T[0], y: T[1], reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: Lid } }); W.laufe_echt(1);
    const z = p.punkt_bei(T[0] + 40, T[1] + 40), [zx, zy] = p.punkt(z.r, z.d); W.spieler = { x: zx, y: zy, blick: 0 };
    const u = p.einheiten[0]; p.stelle(u, z.r, z.d >= 20 ? z.d - 20 : Math.min(p.RLEN[z.r], z.d + 20), { halt: true });
    let fest = 0; W.ereignisse.hoere(() => fest++, ['festnahme']); W.laufe_echt(30);
    return { summe: W.pruefsumme(), festnahme: fest, kaution: q.gewahrsam ? q.gewahrsam.kaution : null, stufe_danach: p.fahndung.stufe, eingezogen: q.gewahrsam ? q.gewahrsam.eingezogen.waffen + q.gewahrsam.eingezogen.ware : null };
  }

  const P2 = { Polizei2, REGELN, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = P2;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Polizei2K3: P2 });
})(typeof window !== 'undefined' ? window : globalThis);
