// THE BLOCK – Gesamtwelt: alle Kerne zusammen in einer Welt, und Messen (Paket 10a; Gamedesign-Lauf 13, 26.11.2026, Auftrag 2026-11-26-2121-gamedesign; Bauzettel docs/plan/bauzettel-gesamt-gd.md).
// baue(M, D, o): dieselben Kerne, dieselbe Reihenfolge und dieselben Verknüpfungen wie die Probe-Spieldatei (welt3.py → *_probe.js), Kerne als Übergabe M (F68), Daten = Objekt D der Seite (F58).
// Messen: liest nur (kein zustand(), ändert nichts) und sammelt die Messgrößen der Feinabstimmung (gamedesign-1125.md Abschnitt 1). Läuft in Node und im Browser.
// Keine neue Spielregel; alle übrigen Kerne bleiben unverändert. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    farben: 10,              // Zahl der Autofarben des Motors (AFARBE in tools/welt_motor.html) – Polizei II lackiert in diesem Bereich
    halt_m: 4,               // Messen: Warten beginnt bis 4 m am Schild (wie Einsteigen, Mitfahren R.ein_m)
    halt_weg_m: 6,           // … und endet ohne Wert, wenn der Spieler weiter weggeht
    steht_m: 3.5,            // ein Wagen „steht am Halt“, wenn er bis 3,5 m am Haltepunkt der Spur steht (|v| < 0,3 m/s)
    geist_runden: 3,         // ein Wagen, den ein Kern führt, darf höchstens 3 Runden nicht im Verkehr sein (der Kern merkt es in seiner nächsten Runde)
    monat_s: 30 * 86400,     // Spielmonat = 30 Spieltage (wie Geld und Wirtschaft I)
    geld_stunden: 48,        // Messen behält die Geldmenge der letzten 48 Spielstunden (je Stunde ein Wert), dazu je Spielmonat einen
    taten_max: 20000,        // A (Lauf 15): Messen merkt sich die Zeit der letzten 20 000 Ereignisse, um Meldungen ihrer Tat zuzuordnen – bei höchstens 200 Ereignissen je Spielminute
                             // (Grenze des Fundaments) mindestens 100 Spielminuten zurück; Meldungen kamen in den Messungen höchstens 27,4 Spielminuten nach der Tat
    ueberfaelle_max: 50      // A (Lauf 15): Liste der letzten Ladenüberfälle (nur zum Nachsehen), begrenzt, damit sie in Langläufen nicht wächst
  };
  // Reihenfolge, in der sich die Systeme in der Probe-Spieldatei anmelden (Motor, dann die Probe-Dateien in der Reihenfolge von welt3.py)
  const REIHE = [['blase', 'stadt'], ['verkehr', 'verkehr'], ['fuss', 'leute'], ['geld', 'folgen'], ['wirtschaft', 'stadt'], ['lieferwagen', 'folgen'], ['betriebe', 'folgen'], ['npc', 'leute'], ['npc2', 'leute'],
    ['polizei', 'leute'], ['polizei2', 'leute'], ['oepnv', 'folgen'], ['mitfahren', 'folgen'], ['taxi', 'folgen'], ['strassenbahn', 'folgen'], ['mitfahren_tram', 'folgen']];
  // Sicht wie k3sicht/k3kegel des Motors in der Schulter-Sicht (rundum bis 60 m, Kegel ±60° bis 240 m)
  function sicht0(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
  function kegel0(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }

  // ---------- Zusammenbau ----------
  // M: { K3, G3, W3, LW, B3, V3, FU, L3, N3, M2, P3, P2, OE, MF, TX, SB } (die Module); D: Daten wie in der Seite (k3v, k3f, k3g, k3w, k3wt, k3n, k3n2, k3p, k3p2, k3oe, k3sb)
  // o: saat, start (Spielsekunde), tempo, spieler, nur (Liste der Systeme, z. B. ['geld','wirtschaft','betriebe'] für Langläufe fern), messen (false = ohne Messen), sichtbar, kegel, dichte, leute
  function baue(M, D, o = {}) {
    const K3 = M.K3, nur = o.nur ? new Set(o.nur) : null, hat = n => !nur || nur.has(n);
    const W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 14 * 3600, tempo: o.tempo } });
    W.spieler = Object.assign({ x: 0, y: 0, blick: 0, tempo: 0 }, o.spieler || {});
    const sichtbar = o.sichtbar || sicht0, kegel = o.kegel || kegel0, sicht = p => sichtbar(p, W.spieler);
    const T = { W, R: REGELN, spruenge: 0, auto: null, kleidung: 0, V: null, B: null, F: null };
    T.sprung = () => { const V = T.V; if (V) for (const a of [...V.autos]) V.entferne(a); if (T.B) T.B.z.n = 0; if (T.F) { T.F.leute.length = 0; T.F.z.n = 0; } T.spruenge++; };   // wie k3sprung im Motor
    const stufe = () => (T.P && T.P.fahndung ? T.P.fahndung.stufe || 0 : 0);
    // Motor: Blase, Verkehr, Läufer (welt_motor.html)
    if (hat('verkehr') && D.k3v) {
      const { Verkehr, Blase } = M.V3;
      T.V = new Verkehr(D.k3v.netz, { sichtbar: sicht, neuesZiel: a => { a.weg = []; a.ziel = null; } });
      // AUSBAU-B Anfang (Spur B, B2 Wagentypen, Auftrag 2026-11-28-1619-ausbau-b): wie die Probe der Spur B – mit Katalog (D.k3typ) und Kern (M.WT) bekommt die Blase die Wagentypen
      const typen = M.WT && D.k3typ ? new M.WT.Wagentypen(D.k3typ, { viertel: D.k3v.viertel }) : null;
      T.B = new Blase(T.V, { beleg: D.k3v.beleg, viertel: D.k3v.viertel, sichtbar, faktor: o.dichte ?? 1, typen });
      // AUSBAU-B Ende
      W.melde_an('blase', 'stadt', T.B); W.melde_an('verkehr', 'verkehr', T.V); T.V.zufall = W.zufall.strang('wunsch');
      for (const p of D.k3v.netz.parken) if (K3.wuerfel(p.id, W.uhr.tag) < 0.5) T.V.belegt.set(p.id, 'fest');
      if (D.k3f && hat('fuss')) { T.F = new M.FU.Fuss(D.k3f, T.V, { zufall: W.zufall.strang('fuss'), sichtbar, kegel, blase: T.B, faktor: o.leute ?? 1 }); W.melde_an('fuss', 'leute', T.F); }
    }
    const V = T.V, F = T.F;
    // geld_probe.js
    if (hat('geld') && D.k3g) { T.G = new M.G3.Geld({ orte: D.k3g }); W.melde_an('geld', 'folgen', T.G); T.G.verbinde(W); T.G.topf('npc:raeuber', 'npc', 'raeuber (Platzhalter)'); }
    const G = T.G || null;
    // wirtschaft_probe.js, lieferwagen_probe.js, betriebe_probe.js
    if (G && hat('wirtschaft') && D.k3w) { T.Wi = new M.W3.Wirtschaft({ daten: D.k3w, tabellen: D.k3wt, geld: G }); W.melde_an('wirtschaft', 'stadt', T.Wi); T.Wi.verbinde(W); }
    if (T.Wi && V && hat('lieferwagen')) { T.Lw = new M.LW.Lieferwagen({ wirtschaft: T.Wi, verkehr: V, daten: D.k3w, sichtbar: sicht }); W.melde_an('lieferwagen', 'folgen', T.Lw); }
    if (T.Wi && hat('betriebe')) { T.Be = new M.B3.Betriebe({ wirtschaft: T.Wi, geld: G, tabellen: D.k3wt, daten: D.k3w }); W.melde_an('betriebe', 'folgen', T.Be); T.Be.verbinde(W); }
    // npc_probe.js, npc2_probe.js
    // AUSBAU-B Anfang (Spur B, B6 Autos klauen, Auftrag 2026-11-29-0349-ausbau-b): die Ereignisarten des Kerns in die Tabelle von NPC I, bevor NPC I und Polizei I sich anmelden (npc.js bleibt unverändert)
    if (M.AK && M.N3 && hat('autoklau')) M.AK.eintragen(M.N3.ARTEN);
    // B7 (Auftrag 2026-11-29-0533-ausbau-b): ebenso die Taten des Kerns Schaden (unfall_person, fahrerflucht)
    if (M.SC && M.N3 && hat('schaden')) M.SC.eintragen(M.N3.ARTEN);
    // AUSBAU-B Ende
    if (F && hat('npc') && D.k3n) { T.N = new M.N3.Npc(F, { daten: D.k3n, beleg: D.k3v.beleg, gegend: (x, y) => T.B.gegend(x, y), wuerfel: K3.wuerfel, im_auto: () => !!T.auto }); W.melde_an('npc', 'leute', T.N); T.N.verbinde(W); }
    if (T.N && hat('npc2') && D.k3n2) { T.N2 = new M.M2.Npc2(F, T.N, { daten: D.k3n2, geld: G, wuerfel: K3.wuerfel, Leute: M.L3.Leute }); W.melde_an('npc2', 'leute', T.N2); T.N2.verbinde(W); }
    // polizei_probe.js, polizei2_probe.js
    if (T.N && hat('polizei') && D.k3p) {
      T.P = new M.P3.Polizei(F, T.N, { daten: D.k3p, netz: D.k3v.netz, wuerfel: K3.wuerfel, arten: M.N3.ARTEN, laeden: D.k3n.laeden,
        schweigt: m => !!(T.N2 && T.N2.schweigt(m.benannt || T.N2.id_von(m.nr))), merkmale: () => ({ kleidung: 'k' + T.kleidung, auto: T.auto ? 'A1' : null }) });
      W.melde_an('polizei', 'leute', T.P); T.P.verbinde(W);
    }
    if (T.P && hat('polizei2') && D.k3p2) {
      const farben = o.farben ?? REGELN.farben;
      T.Q = new M.P2.Polizei2(T.P, { daten: D.k3p2, geld: G, wuerfel: K3.wuerfel, auto: () => (T.auto ? { id: T.auto.id, farbe: T.auto.farbe } : null),
        lackiere: (f, id) => { if (T.auto && T.auto.id === id) T.auto.farbe = f % farben; }, tempo: () => (T.auto ? Math.abs(T.auto.v || 0) : 0),
        fahrgast: () => { const f = (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt), x = T.TX && T.TX.fahrt, w = f ? f.bus.a : x ? x.taxi.a : null; return w ? Math.abs(w.v || 0) : 0; },
        offen: id => { const s = T.Be && T.Be.S && T.Be.S.get(id); return !s || s.stand === 'offen'; }, regeln: { farben } });
      W.melde_an('polizei2', 'leute', T.Q); T.Q.verbinde(W);
    }
    // oepnv_probe.js, mitfahren_probe.js, taxi_probe.js, strassenbahn_probe.js (mit den gegenseitigen Sperren: nicht zwei Fahrten zugleich)
    if (V && hat('oepnv') && D.k3oe) { T.O = new M.OE.Oepnv({ verkehr: V, geld: G, daten: D.k3oe, sichtbar: sicht, v3: M.V3 }); W.melde_an('oepnv', 'folgen', T.O); T.O.verbinde(W); }
    if (T.O && hat('mitfahren')) { T.MB = new M.MF.Mitfahren({ oepnv: T.O, verkehr: V, geld: G, fahndung: stufe, im_auto: () => !!T.auto, sprung: () => T.sprung() }); W.melde_an('mitfahren', 'folgen', T.MB); T.MB.verbinde(W); }
    if (V && hat('taxi') && D.k3oe) {
      T.TX = new M.TX.Taxi({ verkehr: V, geld: G, v3: M.V3, sichtbar: sicht, telefone: (D.k3p && D.k3p.telefone) || [], staende: M.TX.Taxi.staende_aus(D.k3oe), viertel: D.k3v.viertel,
        fahndung: stufe, im_auto: () => !!T.auto, im_bus: () => !!(T.MB && T.MB.fahrt), sprung: () => T.sprung() });
      W.melde_an('taxi', 'folgen', T.TX); T.TX.verbinde(W);
      if (T.MB) { const alt = T.MB.im_auto; T.MB.im_auto = () => alt() || !!T.TX.fahrt; }
    }
    if (V && T.O && hat('strassenbahn') && D.k3sb) {
      T.S = M.SB.Strassenbahn({ oepnv_kern: M.OE, verkehr: V, geld: G, daten: D.k3sb, sichtbar: sicht, scheine_von: T.O, v3: M.V3 }); W.melde_an('strassenbahn', 'folgen', T.S); T.S.verbinde(W);
      T.MT = new M.MF.Mitfahren({ oepnv: T.S, verkehr: V, geld: G, fahndung: stufe, im_auto: () => !!T.auto || !!(T.MB && T.MB.fahrt) || !!(T.TX && T.TX.fahrt), sprung: () => T.sprung() });
      W.melde_an('mitfahren_tram', 'folgen', T.MT); T.MT.verbinde(W);
      if (T.MB) { const alt = T.MB.im_auto; T.MB.im_auto = () => alt() || !!T.MT.fahrt; }
      if (T.TX) { const alt = T.TX.im_bus; T.TX.im_bus = () => alt() || !!T.MT.fahrt; }
    }
    // AUSBAU-B Anfang (Spur B, B4 Passanten reagieren auf Autos und Unfälle, Auftrag 2026-11-28-2325-ausbau-b): wie verkehrsleute_probe.js – nur mit dem Kern (M.VL); Spieler-Auto = T.auto mit Lage
    if (V && F && T.N && hat('verkehrsleute') && M.VL) { T.VL = new M.VL.Verkehrsleute({ verkehr: V, fuss: F, npc: T.N, stil: M.V3.STIL, spieler_auto: () => (T.auto && T.auto.x !== undefined ? T.auto : null),
      ist_melder: nr => !!(T.P && T.P.melder.has(nr)), stumm: !!o.vl_stumm, telefon: T.P ? { feld: T.P.feld, ziele: new Set([...T.P.tel, T.P.wache.tuer]), erlaubt: i => T.P.erlaubt(i) } : null }); W.melde_an('verkehrsleute', 'folgen', T.VL); T.VL.verbinde(W); }
    // AUSBAU-B Ende
    // AUSBAU-B Anfang (Spur B, B5 Polizei als Autos im Verkehr, Auftrag 2026-11-29-0112-ausbau-b): wie polizeiwagen_probe.js – nur mit dem Kern (M.PW); nach Polizei II und Verkehr ↔ Leute
    if (V && T.P && hat('polizeiwagen') && M.PW) { T.PW = new M.PW.Polizeiwagen({ polizei: T.P, verkehr: V, v3: M.V3, sichtbar: sicht, typen: D.k3typ }); W.melde_an('polizeiwagen', 'folgen', T.PW); T.PW.verbinde(W); }
    // AUSBAU-B Ende
    // AUSBAU-B Anfang (Spur B, B6 Autos klauen, Auftrag 2026-11-29-0349-ausbau-b): wie autoklau_probe.js – nur mit dem Kern (M.AK); das geklaute Auto wird T.auto (wie das Probe-Auto)
    if (V && F && hat('autoklau') && M.AK) {
      T.AK = new M.AK.Autoklau({ verkehr: V, fuss: F, npc: T.N || null, polizei: T.P || null, v3: M.V3, sichtbar: sicht, wuerfel: K3.wuerfel, farben: o.farben ?? REGELN.farben,
        spieler_auto: () => T.auto, einsteigen: w => { T.auto = w; },
        frei: () => (T.Q && T.Q.gewahrsam ? 'gewahrsam' : T.Q && T.Q.drin ? 'drin' : (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt) ? 'fahrgast' : null) });
      W.melde_an('autoklau', 'folgen', T.AK); W.melde_an('autoklau_vor', 'stadt', T.AK.vor_system()); T.AK.verbinde(W);
    }
    // AUSBAU-B Ende
    // AUSBAU-B Anfang (Spur B, B7 Schaden, Unfälle, Werkstatt, Auftrag 2026-11-29-0533-ausbau-b): wie schaden_probe.js – nur mit dem Kern (M.SC); Zustand am Auto des Spielers (T.auto)
    if (V && hat('schaden') && M.SC) {
      const kat = new Map(((D.k3typ && D.k3typ.fahrzeuge) || []).map(f => [f.id, f.masse_kg]));
      T.SC = new M.SC.Schaden({ verkehr: V, polizei: T.P || null, polizeiwagen: T.PW || null, geld: G, werkstaetten: (D.k3p2 && D.k3p2.werkstaetten) || [], spieler_auto: () => T.auto, sichtbar: sicht,
        besitzer: a => (T.AK ? T.AK.wagen.find(w => w.geist === a) || null : null), masse: w => (w && w.modell ? kat.get(w.modell) : null) || null });
      W.melde_an('schaden', 'folgen', T.SC); T.SC.verbinde(W);
    }
    // AUSBAU-B Ende
    // AUSBAU-B Anfang (Spur B, B8 Autohändler, Garage, Tuning, Auftrag 2026-11-29-0647-ausbau-b): wie autohaendler_probe.js – nur mit dem Kern (M.AH), Autoklau (T.AK) und den Daten D.k3ah
    // ohne Daten (D.k3ah fehlt, z. B. Gamedesign-Probe) ein Händler ohne Angebot – die Reihe der Systeme bleibt wie in der Probe (k3-gesamt G1)
    if (V && T.AK && hat('autohaendler') && M.AH) {
      T.AH = new M.AH.Autohaendler({ autoklau: T.AK, verkehr: V, geld: G, daten: D.k3ah || {}, parken: (D.k3v && D.k3v.netz && D.k3v.netz.parken) || [], spieler_auto: () => T.auto, farben: o.farben ?? REGELN.farben,
        frei: () => T.AK.frei(), offen: id => { const s = T.Be && T.Be.S && T.Be.S.get(id); return !s || s.stand === 'offen'; } });
      W.melde_an('autohaendler', 'folgen', T.AH); T.AH.verbinde(W);
    }
    // AUSBAU-B Ende
    // AUSBAU-B Anfang (Spur B, B9 Straßenrennen bei Nacht, Auftrag 2026-11-29-0754-ausbau-b): wie rennen_probe.js – nur mit dem Kern (M.RN) und den Daten D.k3rn
    if (V && hat('rennen') && M.RN) {
      T.RN = new M.RN.Rennen({ verkehr: V, geld: G, polizei: T.P || null, daten: D.k3rn || { treffs: [] }, parken: (D.k3v && D.k3v.netz && D.k3v.netz.parken) || [], v3: M.V3, sichtbar: sicht,
        spieler_auto: () => T.auto, an_start: (w, x, y, a) => { w.x = x; w.y = y; w.a = a; w.v = 0; W.spieler.x = x; W.spieler.y = y; },
        frei: () => (T.Q && T.Q.gewahrsam ? 'gewahrsam' : T.Q && T.Q.drin ? 'drin' : (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt) ? 'fahrgast' : null) });
      W.melde_an('rennen', 'folgen', T.RN); T.RN.verbinde(W);
    }
    // AUSBAU-B Ende
    if (o.messen !== false) { T.mess = new Messen(T); W.melde_an('messen', 'folgen', T.mess); }
    return T;
  }

  // ---------- Messen: liest nur ----------
  class Messen {
    constructor(T, o = {}) {
      this.T = T; this.R = Object.assign({}, REGELN, o.regeln || {}); this.runde = 0;
      this.je_art = {}; this.je_min = new Map(); this.max_min = 0; this.taten = []; this.zeit_nr = new Map(); this.meldungen = []; this.fahndungen = []; this.offen = null; this.warten = []; this.w = null;
      this.taxi = []; this.ruf = null; this.pleiten = []; this.neu = []; this.stoss = 0; this.stoss_art = {}; this.stoss0 = T.V ? T.V.z.zusammenstoss : 0; this.geister = 0; this.stale = new Map();
      this.geld_h = []; this.geld_m = []; this.stunde = -1; this.monat = -1;
      this.halte = [];
      for (const [K, art] of [[T.O, 'bus'], [T.S, 'bahn']]) if (K) for (const L of K.linien) for (const h of L.halte) if (!h.ankunft) this.halte.push({ art, id: h.id, linie: L.id, sx: h.sx, sy: h.sy, x: h.x, y: h.y });
      T.W.ereignisse.hoere(e => this.hoere(e));
    }
    hoere(e) {
      const t = this.T.W.uhr.t, d = e.daten || {}; this.je_art[e.art] = (this.je_art[e.art] || 0) + 1;
      const m = Math.floor(t / 60), n = (this.je_min.get(m) || 0) + 1; this.je_min.set(m, n); if (n > this.max_min) this.max_min = n; if (this.je_min.size > 4) this.je_min.delete(this.je_min.keys().next().value);
      // jede Tat ist ein Ereignis; Polizei I meldet mit daten.tat = Nummer dieses Ereignisses (bei Bestechung 'n' + Nummer) – Messen rechnet ab dieser Tat,
      // nicht ab dem letzten Ladenüberfall (zweiter Prüfer Lauf 13; Gesamtprüfung G12/P1, Lauf 15: zwei Überfälle nacheinander, Meldung zur ersten 4,5 statt 8,5 Spielminuten)
      if (e.art !== 'polizei_meldung') { this.zeit_nr.set(e.nr, t); if (this.zeit_nr.size > this.R.taten_max) this.zeit_nr.delete(this.zeit_nr.keys().next().value); }
      if (e.art === 'ueberfall_laden') { this.taten.push({ t, laden: d.laden, nr: e.nr }); if (this.taten.length > this.R.ueberfaelle_max) this.taten.shift(); }
      else if (e.art === 'polizei_meldung') { const k = typeof d.tat === 'string' && d.tat[0] === 'n' ? +d.tat.slice(1) : d.tat, t0 = this.zeit_nr.get(k); this.meldungen.push({ quelle: d.quelle, art: d.art, tat: d.tat, t, min: t0 !== undefined ? Math.round((t - t0) / 6) / 10 : null }); }
      else if (e.art === 'fahndung_stufe') { if (!this.offen) { this.offen = { beginn: t, ende: null, dauer_min: null, stufe: d.stufe }; this.fahndungen.push(this.offen); } else this.offen.stufe = Math.max(this.offen.stufe, d.stufe); }
      else if (e.art === 'fahndung_ende') { if (this.offen) { this.offen.ende = t; this.offen.dauer_min = Math.round((t - this.offen.beginn) / 6) / 10; this.offen = null; } }
      else if (e.art === 'laden_pleite') { const i = Math.floor(t / this.R.monat_s); while (this.pleiten.length <= i) this.pleiten.push(0); this.pleiten[i]++; }
      else if (e.art === 'laden_neu') { const i = Math.floor(t / this.R.monat_s); while (this.neu.length <= i) this.neu.push(0); this.neu[i]++; }
      else if (e.art === 'taxi_kommt' && d.wie !== 'gewunken') { if (this.ruf && this.ruf.taxi === null) this.ruf.taxi = d.taxi; else this.ruf = { r0: this.runde, taxi: d.taxi }; }
      else if (e.art === 'taxi_haelt' && this.ruf && d.taxi === this.ruf.taxi) { this.taxi.push({ echt_s: Math.round((this.runde - this.ruf.r0) * 10 / 30) / 10 }); this.ruf = null; }
    }
    schritt(dt, W) {
      const T = this.T, V = T.V; this.runde++;
      // gerufenes Taxi: die Zeit läuft ab dem Anruf (Taxi.ruf), auch wenn die Zentrale erst später einen Wagen findet
      if (T.TX && T.TX.ruf && !this.ruf) this.ruf = { r0: this.runde - 1, taxi: null };
      // Warten am Halt: zu Fuß bis 4 m am Schild → bis ein Wagen der Art am Haltepunkt steht
      if (V && this.halte.length) {
        const s = W.spieler, faehrt = (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt);
        if (this.w) { const h = this.w.h; if (faehrt || Math.hypot(s.x - h.sx, s.y - h.sy) > this.R.halt_weg_m) this.w = null;
          else { const typ = h.art === 'bus' ? 'bus' : 'tram'; for (const a of V.autos) if (a.typ === typ && Math.abs(a.v) < 0.3) { const q = V.koerper(a); if (Math.hypot(q.x - h.x, q.y - h.y) <= this.R.steht_m) { this.warten.push({ art: h.art, halt: h.id, echt_s: Math.round((this.runde - this.w.r0) * 10 / 30) / 10 }); this.w = null; this.w_fertig = h.id; break; } } } }
        else if (!faehrt) { let h0 = null; for (const h of this.halte) if (Math.hypot(s.x - h.sx, s.y - h.sy) <= this.R.halt_m) { h0 = h; break; }
          if (h0 && this.w_fertig !== h0.id) this.w = { h: h0, r0: this.runde - 1 }; else if (!h0) this.w_fertig = null; }
      }
      // Zusammenstöße je Wagenart
      if (V) { const ds = V.z.zusammenstoss - this.stoss0; if (ds > 0) { this.stoss += ds; const typ = new Map(V.autos.map(a => [a.nr, a.typ || a.klasse || 'auto']));
        for (const x of (V.stoesse || []).slice(-ds)) { const k = [typ.get(x.a[0]) || '?', typ.get(x.b[0]) || '?'].sort().join('+'); this.stoss_art[k] = (this.stoss_art[k] || 0) + 1; } this.stoss0 = V.z.zusammenstoss; }
        // Geister: Wagen, die ein Kern führt, die nicht mehr im Verkehr sind
        const da = new Set(V.autos), st = new Map(), ref = (k, a) => { if (a && !da.has(a)) { const n = (this.stale.get(k) || 0) + 1; st.set(k, n); if (n === this.R.geist_runden + 1) this.geister++; } };
        if (T.O) for (const b of T.O.busse) ref('b' + b.id, b.a); if (T.S) for (const b of T.S.busse) ref('s' + b.id, b.a);
        if (T.TX) for (const x of T.TX.taxis) if (x.zustand !== 'weg') ref('t' + x.id, x.a); if (T.Lw) for (const g of T.Lw.wagen) ref('l' + g.nr, g.a);
        // AUSBAU-B (B5): auch die Wagen der Polizeiwagen
        if (T.PW) for (const x of T.PW.wagen.values()) ref('p' + x.u.id, x.a);
        this.stale = st; }
      // Geldmenge je Spielstunde und je Spielmonat
      const t = W.uhr.t, h = Math.floor(t / 3600), mo = Math.floor(t / this.R.monat_s);
      if (T.G && h !== this.stunde) { this.stunde = h; const g = this.geld(); this.geld_h.push({ h, summe: g.summe }); if (this.geld_h.length > this.R.geld_stunden) this.geld_h.shift();
        if (mo !== this.monat) { this.monat = mo; this.geld_m.push({ monat: mo, summe: g.summe }); } }
    }
    geld() { const je = {}; let s = 0; for (const x of this.T.G.toepfe()) { const v = x.s + x.w; s += v; je[x.art] = (je[x.art] || 0) + v; } return { summe: s, je_art: je }; }
    bericht() {
      const T = this.T, W = T.W, ms = {}; let summe = 0; for (const [k, v] of Object.entries(W.zeit_ms || {})) { ms[k] = Math.round(v * 1000) / 1000; summe += v; }
      return { runden: this.runde, uhr: W.uhr.t, ereignisse: { je_art: Object.assign({}, this.je_art), verworfen: W.ereignisse.verworfen, max_je_min: this.max_min },
        meldungen: this.meldungen.map(x => Object.assign({}, x)), fahndungen: this.fahndungen.map(x => Object.assign({}, x)), warten: this.warten.slice(), taxi: this.taxi.slice(),
        stoesse: { n: this.stoss, je_art: Object.assign({}, this.stoss_art) }, geister: this.geister, pleiten_monat: this.pleiten.slice(), neu_monat: this.neu.slice(),
        geld: T.G ? Object.assign(this.geld(), { stunden: this.geld_h.slice(), monate: this.geld_m.slice() }) : null, ms: { summe: Math.round(summe * 1000) / 1000, je_system: ms } };
    }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (Ladetest vergleicht die Prüfsumme mit Node auf denselben Daten)
  function probelauf(M, D, saat = 7) {
    const T = baue(M, D, { saat, start: 14 * 3600 }), L = D.k3oe.linien[0], h = L.halte.find(q => q.anker === 'Markt') || L.halte[1];
    T.W.spieler = { x: h.sx, y: h.sy, blick: 0, tempo: 0 }; T.W.laufe_echt(20); T.O.hierher(h.id); T.W.laufe_echt(40);
    const b = T.mess.bericht(); return { summe: T.W.pruefsumme(), runden: b.runden, ereignisse: Object.values(b.ereignisse.je_art).reduce((s, v) => s + v, 0), warten: b.warten.length, geld: b.geld.summe };
  }

  const GS = { REGELN, REIHE, baue, Messen, probelauf, sicht0, kegel0 };
  if (typeof module !== 'undefined' && module.exports) module.exports = GS; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Gesamt3: GS });
})(typeof window !== 'undefined' ? window : globalThis);
