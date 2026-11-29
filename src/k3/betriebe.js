// THE BLOCK – Betriebe / Wirtschaft II für Karte 3 (Gamedesign-Lauf 4, 25.11.2026, Auftrag 2026-11-25-1821-gamedesign; Bauzettel docs/plan/bauzettel-betriebe-gd.md).
// Entscheidungen des Projektinhabers (gamedesign-1125.md, Abschnitt 3 „Wirtschaft“ und Nachtrag 13:46): Pleite = Laden schließt nach längerer Not, Schild „zu vermieten“,
// später neuer Laden; Überfall leert die Kasse, Laden danach eine Weile vorsichtig; Schutzgeld als fester Betrag je Woche zum Abholen; eigener Betrieb kaufen,
// Einnahmen abholen, Waschen mit Obergrenze. Alles Übrige: entschieden nach Vorschlag, kippbar (Zahlen und Herkunft: Bauzettel Abschnitt 4).
// Sitzt auf dem Kern Wirtschaft I und ändert dessen Datei nicht („So lassen“, 25.11., 13:48): eine Hülle um minute_rechnen sieht jede Spielminute der Wirtschaft
// (auch beim Vorspulen); geschlossen wird über die Felder des Ladens (auf, ap, miete_pf, fix_pf, benannte), die Wirtschaft I liest. Geld nur über den Geld-Kern.
// Kein Zufall nötig: alles folgt aus Uhr und Handlungen. Kein Code aus alt/ (nur die Zahl „7 s“ des alten Überfalls).
// AUSBAU-A (A12b, Lauf 15, 29.11.2026, Entscheidungen des Projektinhabers 29.11.; Bauzettel docs/plan/bauzettel-ueberfall-ab.md): Kauf auch mit Schwarzgeld; Tresor (nicht in Kiosk, Imbiss,
// Currywurst, Späti – dort liegt alles am Tresen, sonst 30 %); Viertel wird vorsichtig (jeder überfallene Laden mit seinem letzten Überfall, Halbwert 7 Tage, Tresen ÷ (1 + Vorsicht));
// ein überfallener Laden ist 30 Tage aufgerüstet, ein Überfall dort löst den stillen Alarm aus (Ereignis stiller_alarm, Haken alarm). Kein neuer Zustand: alles folgt aus ueberfall_mm
// (Spielstand und Prüfsumme tragen es schon). Geschrieben nach B11 in test/k3-betriebe.cjs (Ausgangswert art/karte3/betriebe-a12b-ausgangswert.txt). Zahlen A, kippbar.
(function (wurzel) {
  'use strict';
  const REGELN = {
    // Pleite nach so vielen Spieltagen in Folge in Not (Kasse < 1 Monat Fixkosten, geprüft 0 Uhr)
    // AUSBAU-A Anfang (Paket A1, 27.11.2026): 30 statt 14 Spieltage – Vorschlag 5.1 (a) des Schlussberichts, angenommen in der Fragerunde vom 27.11.; kippbar.
    // Gemessen über 12 Spielmonate (test/k3-pleiten-messung.cjs): 47 statt 57 Pleiten auf 305 Läden mit Spieler (art/karte3/pleiten-messung-a.txt)
    not_tage: 30,
    // AUSBAU-A Ende
    leer_tage: 14,           // Leerstand bis zur Neueröffnung (A) …
    ap_min: 1,
    leer_mal_max: 8,         // … verdoppelt sich bei jeder weiteren Pleite desselben Ladens bis 8 × (14, 28, 56, 112 Tage; A – zweiter Prüfer 25.11.: ein Laden, der sich nie trägt, ging sonst alle 2 Monate pleite)
    nah_m: 8,                // so nah an Tür oder Mitte des Ladens (A; Tür bis Mitte im Median 4,4 m)
    ueberfall_echt_s: 7,     // so lange in der Nähe bleiben, in echten Sekunden, auch beim Vorspulen (Zahl des alten Spiels, erfahrungen.md 10)
    beute_max: 5000,         // DM: mehr liegt nicht am Tresen, der Rest ist im Tresor (A; Ladetest 25.11.: Supermarkt mittags sonst 56 000 DM; Tankstelle 1995 im Schnitt rund 2 300 DM)
    vorsicht_tage: 7, vorsicht_anteil: 0.25,                 // nach einem Überfall liegt 7 Tage nur ein Viertel am Tresen (A; Berliner Zeitung 7.4.1995: Bargeld gering halten)
    schutz_woche: { klein: 250, mittel: 500, gross: 1000 },  // DM je Woche (taz 2.10.1999: 1 000 Mark im Monat für einen Imbisswagen → klein; mittel, groß A)
    schutz_max_wochen: 4,    // sammelt sich bis zu dieser Grenze (immobilien.md 1; Zahl A)
    preis_jahre: 2, preis_min_monate: 3,                     // Kaufpreis = 2 Jahresgewinne, mindestens 3 Monate Fixkosten (A)
    wasch_anteil: 0.5,       // je Tag höchstens die Hälfte des Vortagsumsatzes wird sauber (A)
    ueberfall_reichweite: 40, ereignis_dauer: 600,          // Reichweite (m) und Dauer (Spielsekunden) der Ereignisse für NPC und Polizei später (A)
    steuer_anteil: 0.15,     // beim Waschen geht die Umsatzsteuer 1996 (15 %) an das Finanzamt (nach auswärts) – zweiter Prüfer 25.11.
    filiale_ab: 3,           // gleicher Name bei so vielen Läden = Filialen einer Kette (Bäckerei-Kette, immobilien.md 1; Daten führen sie als Einzelläden)
    schnitt_ab_tage: 7, dienst_anteil: 0.8,                  // vorher Schätzung statt Schnitt (gemessen, siehe tagesumsatz)
    // AUSBAU-A Anfang (A12b): Tresor, Viertel, aufgerüstet (A, kippbar)
    tresorlos: ['kiosk', 'imbiss', 'currywurst', 'spaeti'], tresor_anteil: 0.3,   // kleine Läden haben keinen Tresor (Entscheidung 29.11.); sonst 30 % am Tresen, der Rest hinten
    viertel_halbwert_tage: 7,                 // Vorsicht des Viertels halbiert sich alle 7 Spieltage
    aufgeruestet_tage: 30,                    // so lange ist ein überfallener Laden aufgerüstet (stiller Alarm)
    alarm_warte_s: 600,                       // so lange versucht der stille Alarm, die Polizei zu erreichen (Spielsekunden)
    // AUSBAU-A Ende
  };
  const pf = dm => Math.round(dm * 100), TAG = 1440;
  const TAGTYP = w => (w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag');

  class Betriebe {
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.T = o.tabellen; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.welt = null; this.tag = null; this.lauf = null; this.eigene = [];
      this.alarm = o.alarm || null; this.alarme = [];   // AUSBAU-A (A12b): stiller Alarm – Haken alarm({laden, nr, x, y}) → true, wenn die Polizei ihn hat; bis dahin je Schritt wieder
      this.z = { pleiten: 0, neu: 0, ueberfaelle: 0, abgebrochen: 0, beute_pf: 0, schutz_pf: 0, gekauft: 0, gewaschen_pf: 0, abgewiesen: 0, abgeschoepft_pf: 0 };
      const tuer = new Map(((o.daten && o.daten.laeden) || []).map(l => [l.id, l.tuer])), namen = new Map();
      const vier = new Map(((o.daten && o.daten.laeden) || []).map(l => [l.id, l.v]));   // AUSBAU-A (A12b): Viertel je Laden
      for (const L of this.w.laeden.values()) if (L.name) namen.set(L.name, (namen.get(L.name) || 0) + 1);
      this.filiale = new Set([...this.w.laeden.values()].filter(L => L.name && namen.get(L.name) >= this.R.filiale_ab).map(L => L.id));
      this.S = new Map();
      for (const L of this.w.laeden.values()) this.S.set(L.id, { id: L.id, L, tuer: tuer.get(L.id) || null, ap0: L.ap, handel: !L.gewerbe && !!L.auf, stand: 'offen', not_tage: 0, leer_seit: -1, pleiten: 0,
        schutz: null, eigen: false, vorsichtig_bis: -1, ueberfall_mm: -1, u_vor: 0, u_basis: 0, t_basis: 0, orig: null,
        v: vier.get(L.id) == null ? null : vier.get(L.id), tresor: !this.R.tresorlos.includes(L.art) });   // AUSBAU-A (A12b)
      this.je_v = new Map(); for (const s of this.S.values()) if (s.v !== null) { if (!this.je_v.has(s.v)) this.je_v.set(s.v, []); this.je_v.get(s.v).push(s); }   // AUSBAU-A (A12b)
    }
    // ---------- Daten ----------
    einzel(L) { return !L.kette && !L.gewerbe && !this.filiale.has(L.id); }
    groesse(ap) { const g = this.T.gewerbemiete_grenze; return ap <= g[0] ? 'klein' : ap <= g[1] ? 'mittel' : 'gross'; }
    woche_pf(id) { const s = this.S.get(id); return s && this.einzel(s.L) ? pf(this.R.schutz_woche[this.groesse(s.ap0)]) : 0; }
    kaufbar(id) { const s = this.S.get(id); return !!s && this.einzel(s.L); }
    // AUSBAU-A Anfang (A12b): Schnittstellen – Tresor, Vorsicht des Viertels (für Polizei: mehr Streifen, Zusammenführen), aufgerüstet
    tresor(id) { const s = this.S.get(id); return !!s && s.tresor; }
    vorsicht_viertel(v, mm = null) {
      const L = this.je_v.get(v); if (!L || !this.welt) return 0; const jetzt = mm === null ? this.welt.uhr.t / 60 : mm, hw = this.R.viertel_halbwert_tage * TAG; let x = 0;
      for (const s of L) if (s.ueberfall_mm >= 0 && s.ueberfall_mm <= jetzt) x += 0.5 ** ((jetzt - s.ueberfall_mm) / hw);
      return x;
    }
    aufgeruestet(id) { const s = this.S.get(id); if (!s || s.ueberfall_mm < 0 || !this.welt) return false; return this._jetzt().tag <= Math.floor(s.ueberfall_mm / TAG) + this.R.aufgeruestet_tage; }
    // AUSBAU-A Ende
    fach_pf(id) { const T = this.g.stand('fach:' + id); return T ? T.s + T.w : 0; }
    wfach_pf(id) { const T = this.g.stand('wfach:' + id); return T ? T.s + T.w : 0; }
    _st(id) { const T = this.g.stand(id); return T ? T.s + T.w : 0; }
    _nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    _nah(s) {
      const p = this.welt && this.welt.spieler; if (!p) return false; const L = s.L;
      const d = Math.min(Math.hypot(L.x - p.x, L.y - p.y), s.tuer ? Math.hypot(s.tuer[0] - p.x, s.tuer[1] - p.y) : Infinity);
      return d <= this.R.nah_m;
    }
    _jetzt() { const mm = Math.floor(this.welt.uhr.t / 60), tag = Math.floor(mm / TAG); return { mm, tag, mi: mm - tag * TAG }; }
    _ev(art, s, daten, reichweite = 0) { if (this.welt) this.welt.ereignisse.melde(art, { x: s.L.x, y: s.L.y, reichweite, dauer: this.R.ereignis_dauer, von: 'betriebe', daten: Object.assign({ laden: s.id }, daten) }); }
    // ---------- Verbindung: Hülle um jede Spielminute der Wirtschaft ----------
    verbinde(welt) {
      this.welt = welt; const w = this.w;
      if (!w.__betriebe) { const orig = w.minute_rechnen.bind(w); w.minute_rechnen = mm => { this.vor_minute(mm); orig(mm); }; w.__betriebe = this; }
    }
    vor_minute(mm) {
      const tag = Math.floor(mm / TAG);
      for (const s of this.eigene) this.abschoepfen(s);
      if (this.tag === null) { this.tag = tag; for (const s of this.S.values()) s.u_vor = s.L.z.umsatz_pf; return; }
      while (this.tag < tag) this.tagesrunde(++this.tag);
    }
    tagesrunde(tag) {
      const wt = ((tag % 7) + 7) % 7;
      for (const s of this.S.values()) {
        if (!s.handel) continue; const L = s.L;
        if (s.stand === 'leer') { if (tag - s.leer_seit >= this.leer_dauer(s)) this.neu(s, tag); continue; }
        if (this._st(L.kasse) < L.fix_pf) { if (++s.not_tage >= this.R.not_tage) { this.pleite(s, tag, 'not'); continue; } } else s.not_tage = 0;
        if (s.schutz && wt === 0) s.schutz.offen_pf = Math.min(this.R.schutz_max_wochen * s.schutz.woche_pf, s.schutz.offen_pf + s.schutz.woche_pf);
        if (s.eigen) {
          const grenze = Math.floor(this.R.wasch_anteil * (L.z.umsatz_pf - s.u_vor)), F = this.g.stand('wfach:' + s.id), b = Math.min(F.w, grenze);
          if (b > 0 && this.g.buche(F.id, L.kasse, b, 'waschen', { wie: 'nur_schwarz' })) { this.g.wasche(s.id, b); this.z.gewaschen_pf += b; const st = Math.round(b * this.R.steuer_anteil); if (st > 0) this.g.vernichte(L.kasse, st, 'auswaerts', { wie: 'sauber_zuerst' }); }
        }
        s.u_vor = L.z.umsatz_pf;
      }
    }
    // ---------- Pleite und Neueröffnung ----------
    pleite(s, tag, grund) {
      const L = s.L, w = this.w; s.orig = { auf: L.auf, ap: L.ap, miete_pf: L.miete_pf, fix_pf: L.fix_pf, benannte: L.benannte.slice() };
      if (L.nachfrage > 0) w._ab(w.markt.id, L.nachfrage); L.nachfrage = 0;          // wer hier kaufen wollte, kauft woanders (auswärts)
      const K = this._st(L.kasse); if (K > 0) w._ab(L.kasse, K);                      // Restkasse an die Gläubiger
      for (const B of L.benannte) B.arbeit = null; L.benannte = [];                    // Angestellte verlieren die Stelle (Einkommen dann von auswärts)
      L.auf = null; L.ap = 0; L.miete_pf = 0; L.fix_pf = 0;
      for (const x of L.ware) x.bestand = 0;                                           // Räumung
      if (s.eigen) { s.eigen = false; this.eigene = this.eigene.filter(e => e !== s); this.g.betriebe.delete(s.id); }   // Fächer bleiben abholbar
      s.stand = 'leer'; s.leer_seit = tag; s.not_tage = 0; s.schutz = null; s.vorsichtig_bis = -1; s.pleiten++; this.z.pleiten++;
      this._ev('laden_pleite', s, { grund, leer_tage: this.leer_dauer(s) }, 0);
    }
    neu(s, tag) {
      // der Nachmieter fängt kleiner an: je Pleite dieses Ladens ein Arbeitsplatz weniger, mindestens einer (A; gemessen: sonst ging ein Laden, der sich nie trägt, alle 2 Monate wieder pleite)
      const L = s.L, o = s.orig; L.auf = o.auf; L.ap = Math.max(this.R.ap_min, s.ap0 - s.pleiten); L.miete_pf = o.miete_pf; L.fix_pf = L.ap * pf(this.T.lohnkosten) + L.miete_pf; L.nachfrage = 0;
      L.benannte = o.benannte.filter(B => !B.arbeit).slice(0, L.ap); for (const B of L.benannte) B.arbeit = L;   // und stellt die alten Angestellten wieder ein (so viele Plätze es gibt)   // der Nachmieter stellt die alten Angestellten wieder ein (Tagesplan führt sie weiter dorthin)
      this.w._zu(L.kasse, this.T.ruecklage_monate * L.fix_pf, 'auswaerts');           // der neue Pächter bringt die Rücklage mit
      for (const x of L.ware) { x.bestand = x.soll; x.bestellt = 0; }
      s.stand = 'offen'; s.not_tage = 0; s.orig = null; s.u_vor = L.z.umsatz_pf; s.u_basis = L.z.umsatz_pf; s.t_basis = L.z.tage; this.z.neu++;
      this._ev('laden_neu', s, { kasse: this._st(L.kasse) }, 0);
    }
    leer_dauer(s) { return this.R.leer_tage * Math.min(this.R.leer_mal_max, 2 ** Math.max(0, s.pleiten - 1)); }
    pleite_erzwingen(id) { const s = this.S.get(id); if (!s || !s.handel || s.stand !== 'offen' || !this.welt) return this._nein('nicht_moeglich'); this.pleite(s, this._jetzt().tag, 'entwickler'); return { ok: true }; }
    // ---------- Überfall ----------
    tagesumsatz(s) {                                                                    // Schnitt je Öffnungstag
      const L = s.L, tage = L.z.tage - s.t_basis;
      // in der ersten Woche (Spielstart, neuer Pächter) fehlt der Schnitt: Schätzung aus dem erwarteten Absatz der Wirtschaft, bei Dienstleistung 0,8 × Kapazität
      // (Ladetest 25.11.: am Spielstart war die Beute 0 DM; gemessen nach 30 Tagen: Umsatz / Schätzung im Median 0,82 bzw. 0,78)
      if (tage < this.R.schnitt_ab_tage) return L.dienst ? L.kap_tag_pf * this.R.dienst_anteil : L.ware.reduce((a, x) => a + x.absatz * x.grund_pf, 0) * 7 / Math.max(1, L.offen_tage);
      return (L.z.umsatz_pf - s.u_basis) / tage * 7 / Math.max(1, L.offen_tage);
    }
    fenster(L, tag, mi) {
      if (!L.auf) return null; const a = L.auf[TAGTYP(((tag % 7) + 7) % 7)], v = L.auf[TAGTYP((((tag - 1) % 7) + 7) % 7)];
      if (a && mi >= a[0] && mi < a[1]) return [a[0], a[1], mi];
      if (v && v[1] > TAG && mi < v[1] - TAG) return [v[0], v[1], mi + TAG];          // über Mitternacht offen: Fenster des Vortags
      return null;
    }
    tresen(id) {
      const s = this.S.get(id); if (!s || !this.welt || s.stand !== 'offen') return 0; const { mm, tag, mi } = this._jetzt(), f = this.fenster(s.L, tag, mi); if (!f) return 0;
      const start = mm - (f[2] - f[0]), von = Math.max(start, s.ueberfall_mm), anteil = Math.max(0, Math.min(1, (mm - von) / (f[1] - f[0])));
      // AUSBAU-A (A12b): × Anteil am Tresen (Tresor) × 1 / (1 + Vorsicht des Viertels)
      const tr = s.tresor ? this.R.tresor_anteil : 1, vv = s.v === null ? 0 : this.vorsicht_viertel(s.v, this.welt.uhr.t / 60);
      return Math.min(pf(this.R.beute_max), Math.round(this.tagesumsatz(s) * anteil * (tag <= s.vorsichtig_bis ? this.R.vorsicht_anteil : 1) * tr / (1 + vv)));
    }
    ueberfall(id) {
      const s = this.S.get(id); if (!s || !this.welt) return this._nein('unbekannt');
      if (!s.handel || s.stand !== 'offen' || s.eigen) return this._nein('nicht_moeglich');
      if (!this._nah(s)) return this._nein('zu_weit');
      const { tag, mi } = this._jetzt(); if (!this.w.offen(s.L, tag, mi)) return this._nein('zu');
      if (this.lauf) return this._nein('laeuft');
      this.lauf = { s, echt: 0 }; return { ok: true };
    }
    schritt(dt, welt) {
      this.welt = welt;
      // AUSBAU-A (A12b): stiller Alarm, bis der Haken greift (höchstens alarm_warte_s)
      if (this.alarme.length) this.alarme = this.alarme.filter(a => !(this.alarm && this.alarm({ laden: a.laden, nr: a.nr, x: a.x, y: a.y })) && welt.uhr.t - a.t < this.R.alarm_warte_s);
      const U = this.lauf; if (!U) return;
      const { tag, mi, mm } = this._jetzt();
      if (!this._nah(U.s) || !this.w.offen(U.s.L, tag, mi)) { this.lauf = null; this.z.abgebrochen++; return; }
      U.echt += dt; if (U.echt < this.R.ueberfall_echt_s - 1e-9) return;
      const s = U.s, L = s.L, beute = Math.min(this._st(L.kasse), this.tresen(s.id)); this.lauf = null;
      const auf = this.aufgeruestet(s.id);   // AUSBAU-A (A12b): vor diesem Überfall aufgerüstet?
      if (beute > 0) this.g.buche_schwarz(L.kasse, 'sp:bar', beute, 'ueberfall');
      s.ueberfall_mm = mm; s.vorsichtig_bis = tag + this.R.vorsicht_tage; this.z.ueberfaelle++; this.z.beute_pf += beute;
      const nr = this.welt.ereignisse.melde('ueberfall_laden', { x: s.L.x, y: s.L.y, reichweite: this.R.ueberfall_reichweite, dauer: this.R.ereignis_dauer, von: 'betriebe', daten: { laden: s.id, beute } });
      // AUSBAU-A (A12b): stiller Alarm ohne Zeugen (Reichweite 0 – niemand hört ihn); die Polizei bekommt ihn über den Haken
      if (auf) { this.z.alarme = (this.z.alarme || 0) + 1; this._ev('stiller_alarm', s, { ereignis: nr }, 0); if (nr !== null) this.alarme.push({ laden: s.id, nr, x: s.L.x, y: s.L.y, t: this.welt.uhr.t }); }
    }
    // ---------- Schutzgeld ----------
    schutzgeld_fordern(id) {
      const s = this.S.get(id); if (!s || !this.welt) return this._nein('unbekannt');
      if (!s.handel || s.stand !== 'offen' || s.eigen || !this.einzel(s.L) || s.schutz) return this._nein('nicht_moeglich');
      if (!this._nah(s)) return this._nein('zu_weit');
      const { tag, mi } = this._jetzt(); if (!this.w.offen(s.L, tag, mi)) return this._nein('zu');
      s.schutz = { woche_pf: this.woche_pf(id), offen_pf: 0, seit: tag }; this._ev('schutzgeld_gefordert', s, { woche: s.schutz.woche_pf }, this.R.ueberfall_reichweite);
      return { ok: true, woche: s.schutz.woche_pf };
    }
    schutzgeld_abholen(id) {
      const s = this.S.get(id); if (!s || !s.schutz) return this._nein('nicht_moeglich');
      if (!this._nah(s)) return this._nein('zu_weit');
      { const { tag, mi } = this._jetzt(); if (!this.w.offen(s.L, tag, mi)) return this._nein('zu'); }   // die Kasse ist nur zu Öffnungszeiten besetzt (A)
      const b = Math.min(s.schutz.offen_pf, this._st(s.L.kasse));
      // AUSBAU-A (Paket A4, 28.11.2026, Auftrag 2026-11-28-1440-ausbau-a): kassiert_pf – was bei diesem Laden je kassiert wurde, nur nach gelungener Buchung (für den Ruf: aufstieg.js liest den Stand statt eines Ereignisses, das beim Vorspulen verworfen werden kann)
      if (b > 0 && this.g.buche_schwarz(s.L.kasse, 'sp:bar', b, 'schutzgeld')) { s.schutz.offen_pf -= b; this.z.schutz_pf += b; s.schutz.kassiert_pf = (s.schutz.kassiert_pf || 0) + b; }
      this._ev('schutzgeld_abgeholt', s, { betrag: b, offen: s.schutz.offen_pf }, this.R.ueberfall_reichweite);
      return { ok: true, betrag: b };
    }
    // ---------- Eigener Betrieb ----------
    preis(id) {
      const s = this.S.get(id), L = s.L, fix = L.fix_pf, gewinn = this.tagesumsatz(s) * L.offen_tage / 7 * 365 * (1 - L.A.ek) - 12 * fix;
      return Math.round(Math.max(this.R.preis_min_monate * fix, this.R.preis_jahre * gewinn) / 10000) * 10000;
    }
    kaufen(id) {
      const s = this.S.get(id); if (!s || !this.welt) return this._nein('unbekannt');
      if (!s.handel || s.stand !== 'offen' || s.eigen || !this.einzel(s.L)) return this._nein('nicht_moeglich');
      if (!this._nah(s)) return this._nein('zu_weit');
      // AUSBAU-A (A12b, Entscheidung des Projektinhabers 29.11.: „Laden auch mit Schwarzgeld“; vorher nur sauber, Entscheidung 25.11.): erst Schwarzgeld bar, dann sauberes bar, dann Konto
      const p = this.preis(id), B = this.g.stand('sp:bar'), K = this.g.stand('sp:konto'); if (B.w + B.s + K.s < p) return this._nein('kein_geld');
      const ausW = Math.min(B.w, p), ausBar = Math.min(B.s, p - ausW), ausK = p - ausW - ausBar;
      if (ausW > 0 && !this.g.buche('sp:bar', this.w.pool.id, ausW, 'betrieb', { wie: 'nur_schwarz' })) return this._nein('kein_geld');
      if (ausBar > 0 && !this.g.buche('sp:bar', this.w.pool.id, ausBar, 'betrieb', { wie: 'nur_sauber' })) { if (ausW > 0) this.g.buche(this.w.pool.id, 'sp:bar', ausW, 'betrieb', { wie: 'nur_schwarz' }); return this._nein('kein_geld'); }
      if (ausK > 0) this.g.buche('sp:konto', this.w.pool.id, ausK, 'betrieb', { wie: 'nur_sauber' });   // Ablöse an den Vorbesitzer (wohnt in der Stadt)
      { const L = s.L, ueber = this._st(L.kasse) - this.T.ruecklage_monate * L.fix_pf; if (ueber > 0) this.g.buche(L.kasse, this.w.pool.id, ueber, 'betrieb', { wie: 'sauber_zuerst' }); }   // was über der Rücklage liegt, nimmt der Vorbesitzer mit
      this.g.betrieb_an(id); this.g.topf('fach:' + id, 'fach', 'spieler'); this.g.topf('wfach:' + id, 'waschfach', 'spieler');
      s.eigen = true; s.schutz = null; this.eigene.push(s); this.z.gekauft++;
      this._ev('betrieb_gekauft', s, { preis: p }, 0); return { ok: true, preis: p };
    }
    abschoepfen(s) {                                                                    // alles über der Rücklage ins Einnahmen-Fach (sonst ginge es als Entnahme an die Bewohner)
      const L = s.L, K = this.g.stand(L.kasse), ueber = K.s + K.w - this.T.ruecklage_monate * L.fix_pf;
      if (ueber > 0 && this.g.buche(L.kasse, 'fach:' + s.id, ueber, 'einnahmen', { wie: 'sauber_zuerst' })) this.z.abgeschoepft_pf += ueber;
    }
    abholen(id) {
      const s = this.S.get(id); if (!s || !this.g.stand('fach:' + id)) return this._nein('nicht_moeglich');
      if (!this._nah(s)) return this._nein('zu_weit');
      const b = this.fach_pf(id); if (b > 0) this.g.buche('fach:' + id, 'sp:bar', b, 'einnahmen', { wie: 'sauber_zuerst' });
      const r = s.eigen ? 0 : this.wfach_pf(id); if (r > 0) this.g.buche('wfach:' + id, 'sp:bar', r, 'waschen', { wie: 'nur_schwarz' });   // Betrieb verloren: Ungewaschenes kommt schwarz zurück
      return { ok: true, betrag: b + r };
    }
    einlegen(id, b) {
      const s = this.S.get(id); if (!s || !s.eigen) return this._nein('nicht_moeglich');
      if (!this._nah(s)) return this._nein('zu_weit');
      if (!(this.g.stand('sp:bar').w >= b) || !this.g.buche('sp:bar', 'wfach:' + id, b, 'waschen', { wie: 'nur_schwarz' })) return this._nein('kein_schwarz');
      return { ok: true };
    }
    // ---------- Prüfung, Gleichlauf ----------
    pruefe() {
      let leer_offen = 0, eigen_leer = 0; for (const s of this.S.values()) { if (s.stand === 'leer' && s.L.auf) leer_offen++; if (s.eigen && s.stand !== 'offen') eigen_leer++; }
      return { leer_offen, eigen_leer };
    }
    zustand() {
      const r = [this.z.pleiten, this.z.neu, this.z.ueberfaelle, this.z.beute_pf / 100, this.z.schutz_pf / 100, this.z.gewaschen_pf / 100, this.tag || 0];
      for (const s of this.S.values()) if (s.not_tage || s.stand !== 'offen' || s.schutz || s.eigen || s.ueberfall_mm >= 0) r.push(s.not_tage, s.stand === 'leer' ? s.leer_seit : -1, s.schutz ? s.schutz.offen_pf / 100 : -1, s.eigen ? 1 : 0, s.vorsichtig_bis, s.ueberfall_mm);
      // AUSBAU-A (Paket A4): kassiertes Schutzgeld je Laden in der Prüfsumme – nur wenn es welches gibt, sonst bleibt die Prüfsumme wie vorher
      for (const s of this.S.values()) if (s.schutz && s.schutz.kassiert_pf) r.push(+s.id.replace(/\D/g, '') || 0, s.schutz.kassiert_pf / 100);
      return r;
    }
  }

  // Probelauf: fester Ablauf mit Handlungen, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit test/k3-betriebe.cjs)
  function probelauf(K3, G3, W3, daten, tabellen, geldOrte, saat = 7, tage = 40) {
    const W = new K3.Welt({ saat, uhr: { start: 0, tempo: 1800 } }), g = new G3.Geld({ orte: geldOrte }), w = new W3.Wirtschaft({ daten, tabellen, geld: g });
    const b = new Betriebe({ wirtschaft: w, geld: g, tabellen, daten });
    W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); W.melde_an('betriebe', 'folgen', b); g.verbinde(W); w.verbinde(W); b.verbinde(W);
    const art = a => daten.laeden.filter(l => l.art === a && l.auf).map(l => l.id).sort(), ki = art('kiosk'), kn = art('kneipe');
    const hin = id => { const l = daten.laeden.find(x => x.id === id), t = l.tuer || [l.x, l.y]; W.spieler = { x: t[0], y: t[1], blick: 0 }; };
    W.spieler = { x: 0, y: 0, blick: 0 }; let n = 0, fehler = 0;
    const tu = (fn) => { if (fn().ok) n++; };
    for (let t = 0; t < tage; t++) {
      W.laufe(12 * 3600);
      if (t === 7) { g.schoepfe('sp:bar', pf(1e6), 'w', 'entwickler'); g.schoepfe('sp:bar', pf(1e6), 's', 'entwickler'); hin(ki[0]); tu(() => b.ueberfall(ki[0])); W.laufe(300); hin(ki[1]); tu(() => b.schutzgeld_fordern(ki[1])); hin(kn[0]); tu(() => b.kaufen(kn[0])); tu(() => b.einlegen(kn[0], pf(5000))); }
      if (t === 10) tu(() => b.pleite_erzwingen(ki[2]));
      if (t === 30) { hin(ki[1]); tu(() => b.schutzgeld_abholen(ki[1])); hin(kn[0]); tu(() => b.abholen(kn[0])); }
      W.laufe(12 * 3600);
      if (Object.values(g.pruefe()).some(x => x) || Object.values(w.pruefe()).some(x => x) || Object.values(b.pruefe()).some(x => x)) fehler++;
    }
    return { summe: W.pruefsumme(), tage, handlungen: n, fehler };
  }

  const B3 = { Betriebe, REGELN, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = B3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Betriebe3: B3 });
})(typeof window !== 'undefined' ? window : globalThis);
