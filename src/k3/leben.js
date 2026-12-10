// THE BLOCK – Leben für Karte 3: Leben, Verletzung, Tod, Krankenhaus, Heilen (Ausbau-Lauf C 1, 27.11.2026, Auftrag 2026-11-27-1709-ausbau-c;
// Bauzettel docs/plan/bauzettel-leben-ab.md). Läuft ohne Bild in Node und im Browser, Stufe 'folgen', eigener Zufallsstrang 'leben' (der Kern würfelt nicht).
// Eine Wahrheit: Das Leben des Spielers steht nur hier; Schaden kommt nur über schaden() (Sturz und angefahren rechnen ihren Betrag selbst, Schlag, Schuss und Stich
// bekommen ihn von den Kampf-Kernen). Geld nur über geld.js. Abhängigkeiten kommen als Übergabe (F68): Geld G, Polizei I P, Inventar als Rückruf, Orte (leben-daten.json),
// Rückrufe geschuetzt() (Gewahrsam, drinnen, Fahrgast), im_auto(), offen(id) (Laden nach einer Pleite).
// Vorbilder: GTA 3 (Tod als fester Ablauf: Krankenhaus, Waffen weg – re3-studie.md 8, R37), San Andreas (Essen gibt Leben – re3-studie.md 36), Fallhöhen aus bewegung.md 3.4.
// Entscheidung 25.11.: beim Tod ist das Bargeld weg, Konto und Verstecke bleiben. Alle übrigen Zahlen: entschieden nach Vorschlag, 27.–28.11., kippbar (Bauzettel Abschnitt 4).
// Lauf 2 (27.11.2026, Auftrag 2026-11-27-2107-ausbau-c), Befunde des zweiten Prüfers: Liegen erst ÜBER 10 m (bewegung.md 3.4) und in echter Zeit gezählt (keine eigene Runden-Zahl),
// im Liegen kein Heilen, kein Topf nach abgelehntem Kauf, Öffnungszeiten wie die Wirtschaft (eine Wahrheit, wenn ihr Kern übergeben ist), die Fahndung bleibt aus, solange der Spieler im Krankenhaus liegt,
// der Spieler bleibt dort am Krankenhaus-Punkt, Fristen wandern mit, wenn die Uhr zurückgestellt wird, ohne Krankenhaus in den Daten startet der Kern nicht.
// Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    leben_max: 100, stufen: 6,
    // Sturz: Fallhöhe in m → Schaden, dazwischen gerade Linie; über der letzten Höhe tödlich; über liegen_ueber_m bleibt die Figur liegen_s echte Sekunden liegen (bewegung.md 3.4: „über 10 m“)
    sturz: [[4, 0], [10, 20], [20, 50], [40, 95]], liegen_ueber_m: 10, liegen_s: 0.7,
    // angefahren: Tempo des Autos in km/h → Schaden, dazwischen gerade Linie
    auto: [[10, 0], [30, 20], [50, 75], [65, 100]],
    verletzt_stufe: 2, tempo_verletzt: 0.75,
    krankenhaus_s: 6 * 3600,
    laden_m: 8,
    behandlung: 120,
    verband: 12, verband_plus: 25,
    essen_plus: 10, satt_s: 2 * 3600
  };
  const ARTEN = ['sturz', 'auto', 'schlag', 'schuss', 'stich', 'entwickler'];
  const pf = dm => Math.round(dm * 100);
  const zahl = v => typeof v === 'number' && isFinite(v);
  // gerade Linie zwischen den Knicken einer Tabelle [[x, y], …]; unter dem ersten Knick der erste Wert, über dem letzten der letzte
  function linie(tab, v) {
    if (v <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) if (v <= tab[i][0]) { const a = tab[i - 1], b = tab[i]; return a[1] + (v - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); }
    return tab[tab.length - 1][1];
  }

  class Leben {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {}); this.D = o.daten || {};
      // ohne Krankenhaus kein Tod mit Ende (verbindungen.md 2.12): dann startet der Kern nicht, statt später halb zu buchen
      if (!this.D.krankenhaus || !zahl(this.D.krankenhaus.x) || !zahl(this.D.krankenhaus.y)) throw new Error('Leben: Krankenhaus fehlt in den Daten');
      this.G = o.geld || null; this.P = o.polizei || null;
      this.inventar = o.inventar || (() => null); this.geschuetzt = o.geschuetzt || (() => null); this.im_auto = o.im_auto || (() => false);
      this.oeffnung = o.oeffnung || null; this.nach_tod = o.nach_tod || (() => {});
      this.welt = null; this.runde = 0; this.echt = 0; this.t_alt = null;
      this.leben = this.R.leben_max; this.krankenhaus = null; this.liegt_bis = 0; this.satt_bis = 0;
      this.z = { schaden: 0, abgewiesen: 0, tode: 0, entlassen: 0, behandelt: 0, verbaende: 0, mahlzeiten: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    sp() { return this.welt.spieler; }
    melde(art, daten, x, y) { const s = this.sp(); this.welt.ereignisse.melde(art, { x: x ?? s.x, y: y ?? s.y, reichweite: 0, dauer: 60, von: 'leben', daten }); }
    nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    // ---------- Anzeige und Zustand ----------
    // 6 Stufen (erfahrungen.md 2): Leben × 6 / 100, aufgerundet; 0 = tot
    stufe() { return Math.ceil(this.leben * this.R.stufen / this.R.leben_max); }
    verletzt() { return this.leben > 0 && this.stufe() <= this.R.verletzt_stufe; }
    liegt() { return this.echt < this.liegt_bis - 1e-6; }
    // womit die Probe (später der Motor) das Tempo der Figur malnimmt: 0 im Krankenhaus und im Liegen, 0,75 verletzt, sonst 1
    tempo_faktor() { if (this.krankenhaus || this.liegt()) return 0; return this.verletzt() ? this.R.tempo_verletzt : 1; }
    // warum der Spieler gerade weder Schaden nimmt noch etwas tun kann: im Krankenhaus, sonst der Grund des Rückrufs (gewahrsam, drin, fahrgast)
    gesperrt() { if (this.krankenhaus) return 'krankenhaus'; return this.geschuetzt() || null; }
    // ---------- Schaden ----------
    schaden(betrag, art, daten = null) {
      if (!zahl(betrag) || betrag <= 0) return this.nein('betrag');
      if (!ARTEN.includes(art)) return this.nein('art');
      const g = this.gesperrt(); if (g) return this.nein(g);
      const n = Math.min(Math.round(betrag), this.leben); if (n < 1) return this.nein('kein_schaden');
      this.leben -= n; this.z.schaden++;
      if (this.leben <= 0) { this.tod(art); return { ok: true, schaden: n, leben: 0, tot: true }; }
      this.melde('spieler_verletzt', Object.assign({ art, schaden: n, leben: this.leben }, daten || {}));
      return { ok: true, schaden: n, leben: this.leben, tot: false };
    }
    sturz(hoehe) {
      if (!zahl(hoehe) || hoehe < 0) return this.nein('betrag');
      const T = this.R.sturz, b = hoehe > T[T.length - 1][0] ? this.R.leben_max : linie(T, hoehe);
      if (Math.round(b) < 1) return this.nein('kein_schaden');
      const r = this.schaden(b, 'sturz', { hoehe });
      if (r.ok && !r.tot && hoehe > this.R.liegen_ueber_m) this.liegt_bis = this.echt + this.R.liegen_s;
      return r;
    }
    // tempo: Tempo des Autos in m/s
    angefahren(tempo) {
      if (!zahl(tempo) || tempo < 0) return this.nein('betrag');
      const b = linie(this.R.auto, tempo * 3.6);
      if (Math.round(b) < 1) return this.nein('kein_schaden');
      return this.schaden(b, 'auto', { kmh: Math.round(tempo * 3.6) });
    }
    // ---------- Tod: fester Ablauf (re3-studie.md R37) ----------
    tod(art) {
      const s = this.sp(), t = this.jetzt(), x = s.x, y = s.y;
      // Bargeld weg, Konto und Verstecke bleiben (Entscheidung 25.11.)
      let verloren = { s: 0, w: 0 };
      if (this.G) { const B = this.G.stand('sp:bar'); verloren = { s: B.s, w: B.w }; this.G.verliere_bar('tod'); }
      // Waffen und Ware weg (Platzhalter-Inventar von Polizei II, über den Rückruf)
      const I = this.inventar(), weg = { waffen: I ? I.waffen.length : 0, ware: I ? I.ware : 0 };
      if (I) { I.waffen.length = 0; I.ware = 0; }
      // die Fahndung endet wie bei der Festnahme: alte Taten öffnen sie nicht neu, keine Melder mehr unterwegs, kein Anruf eines Ladens
      this.fahndung_aus();
      // Krankenhaus: der Spieler liegt dort bis zur Entlassung, die Welt weiß ihn vor der Tür
      const K = this.D.krankenhaus;
      this.leben = 0; this.liegt_bis = 0;
      this.krankenhaus = { seit: t, bis: t + this.R.krankenhaus_s, ort: { x: K.x, y: K.y }, art };
      s.x = K.x; s.y = K.y; s.tempo = 0;
      this.z.tode++;
      this.melde('spieler_tot', { art, verloren, waffen: weg.waffen, ware: weg.ware, bis: this.krankenhaus.bis }, x, y);
    }
    // Polizei I zur Ruhe wie bei der Festnahme (polizei2.js festnahme): Taten gelten als gemeldet, Melder enden, kein Laden ruft mehr an, die Fahndung endet;
    // dazu vergisst Polizei II, wen sie gerade sah (Rückruf nach_tod). Läuft beim Tod und in jeder Runde im Krankenhaus – eine Tat, deren Ereignis erst
    // in der Runde nach dem Tod bei der Polizei ankommt, öffnet so keine Fahndung auf einen, der im Krankenhaus liegt (zweiter Prüfer, Befund 8).
    fahndung_aus() {
      const P = this.P;
      if (P) {
        for (const T of P.taten.values()) T.gemeldet = true;
        for (const M of [...P.melder.values()]) P.ende_melder(M, 'nach_tod');
        P.laden.length = 0;
        if (P.fahndung.stufe) P.ende();
      }
      this.nach_tod();
    }
    entlasse() {
      const K = this.krankenhaus; this.krankenhaus = null; this.leben = this.R.leben_max; this.z.entlassen++;
      this.melde('spieler_entlassen', { seit: K.seit }, K.ort.x, K.ort.y);
    }
    // ---------- Heilen (nie von selbst) ----------
    // Öffnungszeiten: dieselbe Regel wie die Wirtschaft (wirtschaft.js offen) – ist ihr Kern übergeben (Rückruf oeffnung), rechnet er; sonst dieselbe Regel hier:
    // ohne Zeiten zu, Fenster des Tages, dazu das Fenster des Vortags über Mitternacht
    offen(auf) {
      const t = this.jetzt(), tag = Math.floor(t / 86400), mi = Math.floor((t % 86400) / 60);
      if (this.oeffnung) return !!this.oeffnung(auf, tag, mi);
      if (!auf) return false;
      const typ = d => { const w = ((d % 7) + 7) % 7; return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; }, a = auf[typ(tag)], v = auf[typ(tag - 1)];
      if (a && mi >= a[0] && mi < a[1]) return true;
      return !!(v && v[1] > 1440 && mi < v[1] - 1440);
    }
    // der nächste offene Laden der Liste bis laden_m vor der Tür (nicht nach einer Pleite); bei gleichem Abstand die kleinere Kennung
    naechster(liste) {
      const s = this.sp(); let b = null, bd = Infinity;
      for (const L of liste || []) {
        const d = Math.hypot(L.x - s.x, L.y - s.y); if (d > this.R.laden_m) continue;
        if (this.o.offen && this.o.offen(L.id) === false) continue;
        if (!this.offen(L.auf)) continue;
        if (d < bd || (d === bd && L.id < b.id)) { bd = d; b = L; }
      }
      return b;
    }
    // zu Fuß, nicht im Krankenhaus, in Gewahrsam, drinnen oder als Fahrgast, nicht im Liegen nach einem Sturz
    darf_handeln() { const g = this.gesperrt(); if (g) return g; if (this.im_auto()) return 'im_auto'; if (this.liegt()) return 'liegt'; return null; }
    heile(um, wie, daten) { const vor = this.leben; this.leben = Math.min(this.R.leben_max, this.leben + um); this.melde('spieler_geheilt', Object.assign({ wie, um: this.leben - vor }, daten)); return this.leben - vor; }
    // reicht das Bargeld (sauber und schwarz zusammen)? Vor jedem Kauf gefragt, damit ein abgelehnter Kauf nichts anlegt (keine Kasse aus dem Nichts)
    reicht(b) { const B = this.G.stand('sp:bar'); return !!B && B.s + B.w >= b; }
    // Krankenhaus: rund um die Uhr, bar, das Geld geht nach auswärts (Träger); danach volles Leben
    behandeln() {
      const g = this.darf_handeln(); if (g) return this.nein(g);
      const K = this.D.krankenhaus, s = this.sp(); if (!K || Math.hypot(K.x - s.x, K.y - s.y) > this.R.laden_m) return this.nein('zu_weit');
      if (this.leben >= this.R.leben_max) return this.nein('gesund');
      if (!this.G) return this.nein('kein_geld');
      const b = pf(this.R.behandlung), B = this.G.stand('sp:bar'); if (B.s + B.w < b) return this.nein('zu_wenig');
      if (!this.G.vernichte('sp:bar', b, 'auswaerts', { wie: 'schwarz_zuerst' })) return this.nein('buchung');
      const um = this.heile(this.R.leben_max, 'krankenhaus', { kosten: b }); this.z.behandelt++;
      return { ok: true, um, kosten: b, leben: this.leben };
    }
    // Apotheke: ein Verband, sofort angelegt
    kaufe_verband() {
      const g = this.darf_handeln(); if (g) return this.nein(g);
      const L = this.naechster(this.D.apotheken); if (!L) return this.nein('kein_offener_laden');
      if (this.leben >= this.R.leben_max) return this.nein('gesund');
      if (!this.G) return this.nein('kein_geld');
      const b = pf(this.R.verband); if (!this.reicht(b)) return this.nein('zu_wenig');
      this.G.topf('kasse:' + L.id, 'kasse', L.id);
      if (!this.G.bezahle('kasse:' + L.id, b, { grund: 'verband' })) return this.nein('buchung');
      const um = this.heile(this.R.verband_plus, 'verband', { laden: L.id, kosten: b }); this.z.verbaende++;
      return { ok: true, um, kosten: b, laden: L.id, leben: this.leben };
    }
    // Imbiss: eine Mahlzeit zum Preis der Wirtschaft; danach satt
    iss() {
      const g = this.darf_handeln(); if (g) return this.nein(g);
      const L = this.naechster(this.D.essen); if (!L) return this.nein('kein_offener_laden');
      if (this.leben >= this.R.leben_max) return this.nein('gesund');
      if (this.jetzt() < this.satt_bis) return this.nein('satt');
      if (!this.G) return this.nein('kein_geld');
      const b = pf(L.preis); if (!this.reicht(b)) return this.nein('zu_wenig');
      this.G.topf('kasse:' + L.id, 'kasse', L.id);
      if (!this.G.bezahle('kasse:' + L.id, b, { grund: 'essen' })) return this.nein('buchung');
      const um = this.heile(this.R.essen_plus, 'essen', { laden: L.id, kosten: b }); this.z.mahlzeiten++;
      this.satt_bis = this.jetzt() + this.R.satt_s;
      return { ok: true, um, kosten: b, laden: L.id, leben: this.leben, satt_bis: this.satt_bis };
    }
    // MH-H H2b3 Anfang (Lauf H 18, Auftrag 2026-12-10-0050-h2b3, Wahlen WH88–WH91): Ware aus dem Laden (laden_theke.js) – bezahlt hat die Wirtschaft (Preis des Zettels, Lager),
    // die Wirkung kommt von hier, mit denselben Regeln wie iss() und kaufe_verband(). Erst fragt der Laden ware_darf (vor dem Bezahlen), dann ware_wirkt.
    ware_darf(art) {   // zweiter Prüfer H2b3 Befund 1: ein Nein zählt wie bei iss()/kaufe_verband() in z.abgewiesen
      const grund = this.ware_darf_frage(art);   // MH-M Ü3: Bedingung als reine Frage (machbar.js, LM51)
      if (grund) this.z.abgewiesen++; return grund;
    }
    // MH-M Ü3 Anfang (Auftrag 2026-12-10-1140-ue3): reine Frage ohne Zähler; Leben und Sattzeit der Ware aus der Tabelle (daten.leben, daten.satt_s; ohne Angabe die Regeln wie bisher)
    ware_darf_frage(art) { const g = this.darf_handeln(); return g || (art !== 'essen' && art !== 'verband' ? 'keine_wirkung' : this.leben >= this.R.leben_max ? 'gesund' : art === 'essen' && this.jetzt() < this.satt_bis ? 'satt' : null); }
    ware_wirkt(art, daten) {
      const tab = !!(daten && daten.tabelle), plus = tab ? daten.leben : null, satt = tab ? daten.satt_s : this.R.satt_s;   // aus der Tabelle auch 0 (Befund 3); ohne Tabelle die Regeln wie bisher
      const d = daten ? Object.fromEntries(Object.entries(daten).filter(([k]) => k === 'laden' || k === 'kosten')) : daten;   // Ereignis wie bisher (laden, kosten)
      if (art === 'essen') { const um = this.heile(plus ?? this.R.essen_plus, 'essen', d); this.z.mahlzeiten++; this.satt_bis = this.jetzt() + satt; return { um, leben: this.leben, satt_bis: this.satt_bis }; }
      if (art === 'verband') { const um = this.heile(plus ?? this.R.verband_plus, 'verband', d); this.z.verbaende++; return { um, leben: this.leben }; }
    // MH-M Ü3 Ende
      return null;
    }
    // MH-H H2b3 Ende
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; this.echt += dt;
      const t = welt.uhr.t, K = this.krankenhaus;
      // Fristen zählen nur vorwärts: wird die Uhr zurückgestellt (Entwickler-Knopf, Test), wandern Krankenhaus und satt mit
      if (this.t_alt !== null && t < this.t_alt) { const d = this.t_alt + dt * (welt.uhr.tempo || 0) - t; if (K) { K.seit -= d; K.bis -= d; } if (this.satt_bis > 0) this.satt_bis -= d; }
      this.t_alt = t;
      if (K) {
        // im Krankenhaus: der Spieler bleibt am Krankenhaus-Punkt (auch die Entlassung findet ihn dort), die Fahndung bleibt aus
        const s = this.sp(); s.x = K.ort.x; s.y = K.ort.y; s.tempo = 0;
        this.fahndung_aus();
        if (t >= K.bis - 1e-6) this.entlasse();
      }
    }
    // ---------- MH-M Ü1: Zustand für den Spielstand (ein Speicherweg; Bauzettel docs/plan/bauzettel-speicherweg-mh.md) ----------
    // Leben, satt bis (Spielzeit), Krankenhaus (Spielzeit); das Liegen nach einem Sturz zählt in echter Zeit und wird nicht gespeichert (W-Ü1-3)
    zustand_lies() { const K = this.krankenhaus; return { leben: this.leben, satt_bis: this.satt_bis, krankenhaus: K ? { seit: K.seit, bis: K.bis, ort: { x: K.ort.x, y: K.ort.y }, art: K.art } : null }; }
    zustand_pruefe(d) {
      if (!d || typeof d !== 'object' || Array.isArray(d) || !Number.isInteger(d.leben) || d.leben < 0 || d.leben > this.R.leben_max || !zahl(d.satt_bis) || d.satt_bis < 0) return false;
      const K = d.krankenhaus; if (K === null) return d.leben > 0;
      return !!K && typeof K === 'object' && zahl(K.seit) && zahl(K.bis) && K.bis >= K.seit && !!K.ort && zahl(K.ort.x) && zahl(K.ort.y) && ARTEN.includes(K.art) && d.leben === 0;
    }
    zustand_schreibe(d) {
      if (!this.zustand_pruefe(d)) return this.nein('kaputt');
      const K = d.krankenhaus; this.leben = d.leben; this.satt_bis = d.satt_bis; this.liegt_bis = 0;
      this.krankenhaus = K ? { seit: K.seit, bis: K.bis, ort: { x: K.ort.x, y: K.ort.y }, art: K.art } : null;
      return { ok: true };
    }
    pruefe() {
      return { leben_ausserhalb: Number.isInteger(this.leben) && this.leben >= 0 && this.leben <= this.R.leben_max ? 0 : 1,
        tot_ohne_krankenhaus: this.leben <= 0 && !this.krankenhaus ? 1 : 0, krankenhaus_mit_leben: this.krankenhaus && this.leben > 0 ? 1 : 0 };
    }
    zustand() { const K = this.krankenhaus; return [this.leben, K ? 1 : 0, K ? K.bis : 0, Math.round(Math.max(0, this.liegt_bis - this.echt) * 1000), this.satt_bis, this.z.schaden, this.z.tode, this.z.entlassen, this.z.behandelt, this.z.verbaende, this.z.mahlzeiten]; }
  }

  // Verknüpfung mit den übrigen Kernen – dieselbe für die Probe-Spieldatei und die Prüfung (F58): Gewahrsam und drinnen von Polizei II,
  // Fahrgast von Mitfahren (Bus), Straßenbahn und Taxi, Pleite von Betriebe, Inventar von Polizei II, Öffnungszeiten von der Wirtschaft (q.Wi). Meldet den Kern als „leben“ in Stufe folgen an.
  function verknuepfe(q) {
    const Q = q.Q || null, Be = q.Be || null, Wi = q.Wi || null;
    const L = new Leben({ daten: q.daten, geld: q.G || null, polizei: q.P || null, regeln: q.regeln,
      inventar: () => (Q ? Q.inventar : null),
      geschuetzt: () => (Q && Q.gewahrsam ? 'gewahrsam' : Q && Q.drin ? 'drin' : (q.MB && q.MB.fahrt) || (q.MT && q.MT.fahrt) || (q.TX && q.TX.fahrt) ? 'fahrgast' : null),
      im_auto: q.im_auto || (() => false),
      oeffnung: Wi ? (auf, tag, mi) => Wi.offen({ auf }, tag, mi) : null,
      nach_tod: () => { if (Q) { Q.dran = 0; Q.nah.clear(); Q.sah.clear(); } },
      offen: id => { const s = Be && Be.S && Be.S.get(id); return !s || s.stand === 'offen'; } });
    q.W.melde_an('leben', 'folgen', L); L.verbinde(q.W);
    return L;
  }

  // Probelauf: derselbe kurze Ablauf in Node und im Browser (Gleichlauf): Schaden, Essen, Verband, Behandlung, Tod, Entlassung
  function probelauf(K3, G3, daten, orte) {
    const W = new K3.Welt({ saat: 11, uhr: { start: 12 * 3600 } });
    const G = new G3.Geld({ orte }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    const inv = { waffen: ['platzhalter'], ware: 1 };
    const L = new Leben({ daten, geld: G, inventar: () => inv }); W.melde_an('leben', 'folgen', L); L.verbinde(W);
    let geheilt = 0, tode = 0, entlassen = 0;
    W.ereignisse.hoere(e => { if (e.art === 'spieler_geheilt') geheilt++; else if (e.art === 'spieler_tot') tode++; else if (e.art === 'spieler_entlassen') entlassen++; });
    const an = o => { W.spieler.x = o.x; W.spieler.y = o.y; };
    G.schoepfe('sp:bar', 40000, 's', 'entwickler');
    L.schaden(30, 'schlag'); W.laufe_echt(1); L.sturz(12); W.laufe_echt(2);
    an(daten.essen[0]); L.iss(); W.laufe_echt(1);
    an(daten.apotheken[0]); L.kaufe_verband(); W.laufe_echt(1);
    an(daten.krankenhaus); L.behandeln(); W.laufe_echt(1);
    an({ x: 500, y: 500 }); L.angefahren(10); W.laufe_echt(1); L.schaden(100, 'schuss'); W.laufe_echt(1);
    const bis = L.krankenhaus ? L.krankenhaus.bis : 0;
    W.uhr.t = Math.max(W.uhr.t, bis); W.laufe_echt(1);
    const B = G.stand('sp:bar');
    return { summe: W.pruefsumme(), leben: L.leben, tode, entlassen, geheilt, bar: B.s + B.w, waffen: inv.waffen.length, x: W.spieler.x, y: W.spieler.y };
  }

  const L3 = { Leben, REGELN, ARTEN, verknuepfe, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = L3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Leben3: L3 });
})(typeof window !== 'undefined' ? window : globalThis);
