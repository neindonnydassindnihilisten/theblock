// THE BLOCK – Ermittlung für Karte 3: die Stufe vor Fahndung Stufe 1 (Ausbau-Lauf C 10, 30.11.2026, Auftrag 2026-11-30-0637-ausbau-c; Bauzettel docs/plan/bauzettel-ermittlung-ab.md).
// Projektinhaber 29.11.2026, 21:3x–21:5x: „Wir brauchen ein Leben vor Fahndung Stufe 1, sowas wie „Ermittlung“. Wer sturmhabe aufzieht, sich aber nicht verdächtig verhält sollte
// kein Problem bekommen, weißt?“ – verdächtiges Verhalten (vermummt vor oder in einem offenen Laden, Waffe in der Hand) wird von Zeugen oder einer Streife gemeldet wie jede Tat; die
// Meldung ist ein Hinweis (Polizei I: 0 Punkte). Eine Streife fährt zum Ort und schaut sich um; erkennt sie den Spieler nach der Beschreibung, kontrolliert sie ihn (Taschen):
// Schusswaffe, Ware, große Beute → Festnahme; Werkzeug, Sturmhaube → Hinweis in der Akte; sonst nichts. Wer aus der Kontrolle wegläuft oder wegfährt, bekommt Stufe 1. Die Akte verfällt
// 3 Spielstunden nach dem letzten Hinweis. Was der Projektinhaber offen ließ (Zahlen ohne Wortlaut), ist nach Vorschlag, 30.11., kippbar (Bauzettel Abschnitt 4, A).
// Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach Polizei II und Inventar; würfelt nicht. Abhängigkeiten als Übergabe (F68): Polizei I und II, Inventar, Nahkampf, Schuss,
// Leben, Wirtschaft, im_auto. Ändert keinen fremden Kern: setzt nur den Zustand „ermittelt“ an einer Streife von Polizei I (den fasst Polizei I nicht an) und fährt sie mit plane/fahre.
// Fassung 2 (Lauf 10, nach dem zweiten Prüfer, Bauzettel Abschnitt 6; nach Vorschlag, 30.11., kippbar): „davor warten“ heißt stehen (bis 0,5 m/s) 3 s bis 8 m vor einem
// offenen Laden mit Kundschaft (ohne Lager, Spedition, Bootswerft); „hineingehen“ ist eine Schnittstelle (die Läden haben noch keine Innenräume); verdächtiges Verhalten in der
// Kontrolle → Stufe 1; Fund „Schusswaffe“ nur Schusswaffen (Messer, Schläger: Hinweis); drinnen, als Fahrgast oder gesperrt keine Kontrolle (hineingehen oder wegfahren aus
// der Kontrolle = entzogen); höchstens 60 s im Anfahren, dann schaut sie und gibt auf; Erkennen über Kleidung oder vermummt (verdächtiges Verhalten gibt es nur zu Fuß).
// Fassung 3 (Lauf 10, nach dem zweiten Prüfer über Fassung 2, Bauzettel Abschnitt 6a): Verdacht in der Kontrolle nur, wenn die Streife ihn sieht, und vor dem Laden erst nach
// 3 s neuem Stehen in der Kontrolle (Zeit zum Absetzen der Sturmhaube; eine Waffe in der Hand sofort); höchstens 180 s im Hinfahren; Zustand mit den Szenen; Wurfwaffen (C9):
// Molli und Granate in der Hand sind eine sichtbare Waffe, in der Tasche ein Fund wie eine Schusswaffe; die Pfandflasche (eine Bierflasche) nicht.
// Nachlauf Fassung 3 (Gegenproben „Pfandflasche …“ blieben grün): die Pfandflasche heißt im Kern Wurf „flasche“ – mit „pfandflasche“ war sie in der Hand verdächtig und in der Tasche eine Festnahme.
// Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    laden_m: 8, laden_s: 3, steht_fuss_v: 0.5, melde_s: 60, akte_s: 3 * 3600, neu_m: 30, suche_s: 5, schauen_s: 60, zu_s: 60, hin_s: 180,
    kontrolle_m: 8, kontrolle_s: 10, weg_m: 15, steht_v: 1, fuss_v: 3, fuss_max: 30, verlieren_s: 10, gleich_s: 60, gleich_m: 8, ereignis: [0, 60]
  };
  const ART = 'verdaechtiges_verhalten', ENTZOGEN = 'kontrolle_entzogen', TAG = 86400;
  const WERKZEUG = ['brecheisen', 'bolzenschneider', 'bohrmaschine', 'sturmhaube'];   // „Werkzeug (Brecheisen, Bolzenschneider, Bohrer)“ und die Sturmhaube: nur Hinweis
  const PHASEN = ['hin', 'schaut', 'zu', 'kontrolle'];
  const OHNE_KUNDSCHAFT = ['lager', 'spedition', 'bootswerft'];   // Betriebe ohne Laufkundschaft: davor stehen ist nicht verdächtig (A)
  const HARMLOS = ['flasche'];                                     // Wurfwaffe, die nicht auffällt: die Pfandflasche (Kennung „flasche“ im Kern Wurf), eine volle Bierflasche (A)
  const VERDACHT = 'kontrolle_verdacht';                          // verdächtiges Verhalten vor den Augen der kontrollierenden Streife (Polizei I: Schwere 1 wie jede Tat ohne eigenen Eintrag)

  class Ermittlung {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {}); this.P = o.polizei; this.Q = o.polizei2;
      if (!this.P || !this.Q) throw new Error('Ermittlung braucht Polizei I (polizei) und Polizei II (polizei2)');
      this.I = o.inventar || null; this.K = o.nahkampf || null; this.S = o.schuss || null; this.L = o.leben || null; this.Wi = o.wirtschaft || null; this.Wf = o.wurf || null; this.im_auto = o.im_auto || (() => false);
      // Läden mit Punkt vor der Tür (npc-daten.json, Feld 3) und Öffnungszeiten der Wirtschaft; feste Reihenfolge nach Kennung
      this.laeden = []; const LP = this.P.laeden || {};
      if (this.Wi && this.Wi.laeden) for (const L of this.Wi.laeden.values()) { const p = LP[L.id]; if (p && p[2] && !OHNE_KUNDSCHAFT.includes(L.art)) this.laeden.push({ id: L.id, x: p[0], y: p[1], L }); }
      this.laeden.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
      this.welt = null; this.echt = 0; this.warte = []; this.gemeldet = null; this.spur = []; this.nr = 0;   // spur: eigene Meldungen (Spielzeit, Ort, Merkmale) – auch für Zeugen, die dabei nur „vermummt“ melden
      this.vor_seit = null; this.vor_laden = null; this.takt_bis = -Infinity; this.suche_bis = -Infinity;
      this.akte = null;      // { seit, letzte, ende (Spielzeit), ort {x, y, t}, beschreibung {kleidung, auto, vermummt}, hinweise [{t, art, x, y, was}], kontrolliert }
      this.streife = null;   // { id, phase (hin, schaut, zu, kontrolle), bis (echt), fuss (m, Beamte vom Wagen), sah (echt), ziel {r, d} }
      this.kontrolle = null; // { seit, bis } (echt)
      this.z = { verhalten: 0, hinweise: 0, ermittlungen: 0, streifen: 0, erkannt: 0, kontrollen: 0, festnahmen: 0, funde: 0, entzogen: 0, verdacht: 0, enden: 0 };
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.warte.push(e), ['spieler_tot', 'festnahme']); }
    melde(art, daten, von = 'polizei', x = null, y = null) { const s = this.welt.spieler; return this.welt.ereignisse.melde(art, { x: x ?? s.x, y: y ?? s.y, reichweite: this.R.ereignis[0], dauer: this.R.ereignis[1], von, daten }); }
    nein(grund) { return { ok: false, grund }; }
    // ---------- Verhalten am Spieler ----------
    darf() { if (this.L && this.L.gesperrt()) return 'gesperrt'; if (this.im_auto()) return 'im_auto'; if (this.Q.gewahrsam) return 'gewahrsam'; if (this.Q.drin) return 'drin'; return null; }
    offen(L) { if (!this.Wi || !this.Wi.offen) return false; const t = this.welt.uhr.t; return !!this.Wi.offen(L, Math.floor(t / TAG), Math.floor((t % TAG) / 60)); }
    // der nächste offene Laden bis laden_m vor der Tür, ohne Wand (Gleichstand: kleinere Kennung)
    laden_nah() { const s = this.welt.spieler; let b = null, bd = Infinity;
      for (const H of this.laeden) { const d = Math.hypot(H.x - s.x, H.y - s.y); if (d > this.R.laden_m + 1e-9 || d >= bd - 1e-9) continue; if (!this.offen(H.L) || !this.P.frei(s.x, s.y, H.x, H.y) || !this.P.frei(H.x, H.y, s.x, s.y)) continue; b = H; bd = d; }
      return b ? { id: b.id, d: bd } : null; }
    jetzt_verhalten() {
      if (this.darf()) { this.vor_seit = null; return null; }
      const sh = this.S && this.S.hand(); if (sh) return { was: 'waffe', waffe: sh };
      const kh = this.K && this.K.hand(); if (kh && kh !== 'faust') return { was: 'waffe', waffe: kh };
      const wh = this.Wf && this.Wf.hand(); if (wh && !HARMLOS.includes(wh)) return { was: 'waffe', waffe: wh };
      // vermummt vor einem offenen Laden stehen (davor warten): bis steht_fuss_v, laden_s lang, immer derselbe Laden; vorbeigehen ist nicht verdächtig
      if (this.I && this.I.vermummt() && (this.welt.spieler.tempo || 0) <= this.R.steht_fuss_v + 1e-9) { const H = this.laden_nah(); if (H) {
        if (this.vor_seit === null || this.vor_laden !== H.id) { this.vor_seit = this.echt; this.vor_laden = H.id; } if (this.echt - this.vor_seit >= this.R.laden_s - 1e-9) return { was: 'laden', laden: H.id }; return null; } }
      this.vor_seit = null; return null;
    }
    // meldet das Verhalten am Spieler (Art aus NPC I: Zeugen sehen es bis 20 m, eine Streife sieht es wie jede Tat); die Merkmale beim Verhalten gehören zur Meldung
    zeige(d) { const ev = this.melde(ART, d, 'spieler'); this.z.verhalten++; this.takt_bis = this.echt + this.R.melde_s;
      const s = this.welt.spieler, mk = Object.assign({}, this.P.merkmale()); this.spur.push({ ev, t: this.welt.uhr.t, x: s.x, y: s.y, mk, was: d.was, von: new Set() }); if (this.spur.length > 50) this.spur.shift(); return ev; }
    // Schnittstelle für später (vermummt in einen Laden gehen – kommt mit den Innenräumen; Werkzeug an einer fremden Tür, einem Schloss, einem Auto – mit Innenräumen und Autos klauen): sofort gemeldet
    verhalten(was) { const g = this.darf(); if (g) return this.nein(g); this.zeige({ was }); return { ok: true }; }
    // ---------- Hinweise und Akte ----------
    neue_meldungen() { const g = this.P.z.gemeldet; if (this.gemeldet === null) { this.gemeldet = g; return []; } const n = g - this.gemeldet; this.gemeldet = g; if (n <= 0) return []; const M = this.P.meldungen; return M.slice(Math.max(0, M.length - n)); }
    hinweis(H) {
      if (this.P.fahndung.stufe) return null;                                                     // Fahndung läuft: Polizei I hat es
      const t = this.welt.uhr.t, fund = H.art === 'fund'; let A = this.akte;
      if (!A) { if (fund) return null; A = this.akte = { seit: t, letzte: t, ende: t + this.R.akte_s, ort: { x: H.x, y: H.y, t }, beschreibung: null, hinweise: [], kontrolliert: false, besucht: false }; this.z.ermittlungen++; this.melde('ermittlung_start', {}, 'polizei', H.x, H.y); H.erst = true; }
      A.hinweise.push({ t, art: fund ? 'fund' : 'verhalten', x: H.x, y: H.y, was: H.was || null }); if (A.hinweise.length > 50) A.hinweise.shift();
      if (fund) { this.z.funde++; return A; }
      this.z.hinweise++; A.letzte = t; A.ende = t + this.R.akte_s; A.kontrolliert = false;
      if (H.beschreibung) A.beschreibung = Object.assign({ kleidung: null, auto: null, vermummt: false }, H.beschreibung);
      const neu = !!H.erst || Math.hypot(H.x - A.ort.x, H.y - A.ort.y) > this.R.neu_m + 1e-9; if (neu) { A.ort = { x: H.x, y: H.y, t }; A.besucht = false; }
      if (neu || !this.streife) this.schicke();
      return A;
    }
    einheit() { const S = this.streife; return S ? this.P.einheiten.find(u => u.id === S.id && u.zustand === 'ermittelt') || null : null; }
    // die nächste freie Streife zum Ort der Akte (Luftlinie, Gleichstand: kleinere Kennung); eine schon fahrende oder schauende fährt zum neuen Ort
    schicke() {
      const A = this.akte; if (!A) return; const zp = this.P.punkt_bei(A.ort.x, A.ort.y);
      if (this.streife) { const u = this.einheit(), S = this.streife; if (!u) { this.streife = null; this.kontrolle = null; } else { if ((S.phase === 'hin' || S.phase === 'schaut') && this.P.plane(u, zp.r, zp.d, 'streife') !== null) { S.phase = 'hin'; S.bis = null; S.hin_bis = this.echt + this.R.hin_s; } return; } }
      let b = null, bd = Infinity;
      for (const u of this.P.einheiten) { if (u.art !== 'streife' || u.zustand !== 'streife' || u.r === null) continue; const q = this.P.lage(u), d = Math.hypot(q.x - A.ort.x, q.y - A.ort.y); if (d < bd - 1e-9 || (Math.abs(d - bd) <= 1e-9 && u.id < b.id)) { bd = d; b = u; } }
      if (!b || this.P.plane(b, zp.r, zp.d, 'streife') === null) { this.suche_bis = this.echt + this.R.suche_s; return; }
      b.zustand = 'ermittelt'; this.streife = { id: b.id, phase: 'hin', bis: null, fuss: 0, sah: this.echt, ziel: null, zu_bis: null, hin_bis: this.echt + this.R.hin_s }; this.z.streifen++;
    }
    frei_geben(u) { if (u && u.zustand === 'ermittelt') { u.zustand = 'streife'; u.weg = []; u.zr = null; u.zd = null; u.ziel = null; } this.streife = null; this.kontrolle = null; }
    ende_akte(grund) {
      if (!this.akte) return; const u = this.einheit(); if (this.kontrolle) this.melde('kontrolle_ende', { ergebnis: 'abgebrochen', grund });
      this.frei_geben(u); this.akte = null; this.vor_seit = null; this.z.enden++; this.melde('ermittlung_ende', { grund });
    }
    // ---------- Streife: hinfahren, umschauen, erkennen, kontrollieren ----------
    // Abstand der Beamten zu (x, y): sie steigen aus und laufen (fuss_v, bis fuss_max vom Wagen) – wie der Zugriff in Polizei II
    abstand(u, x, y) { const q = this.P.lage(u); if (!q) return Infinity; return Math.max(0, Math.hypot(q.x - x, q.y - y) - ((this.streife && this.streife.fuss) || 0)); }
    erkennt(u) {
      const A = this.akte, B = A && A.beschreibung; if (!B || A.kontrolliert || this.Q.drin || this.Q.gewahrsam) return false; const s = this.welt.spieler; if (this.Q.sieht(u, s.x, s.y) === null) return false;
      const mk = this.P.merkmale(); return !!((B.kleidung && mk.kleidung && B.kleidung === mk.kleidung) || (B.vermummt && mk.vermummt));   // Auto: verdächtiges Verhalten gibt es nur zu Fuß
    }
    bewege(dt) {
      const S = this.streife; if (!S) return; const u = this.einheit(); if (!u) { this.streife = null; this.kontrolle = null; return; }
      const s = this.welt.spieler, R = this.R;
      // hinfahren höchstens hin_s (kein Weg, Stau): dann schaut sie sich dort um, wo sie ist, und gibt auf (nichts hängt für immer)
      if (S.phase === 'hin') { if (this.P.fahre(u, dt) || this.echt >= S.hin_bis - 1e-9) { S.phase = 'schaut'; S.bis = this.echt + R.schauen_s; u.zr = null; u.weg = []; } }
      else if (S.phase === 'schaut' && this.echt >= S.bis - 1e-9) { if (this.akte) this.akte.besucht = true; this.frei_geben(u); return; }   // der Ort ist abgesucht: keine zweite Streife dorthin, bis ein neuer Ort kommt
      if ((S.phase === 'hin' || S.phase === 'schaut') && this.erkennt(u)) { S.phase = 'zu'; S.sah = this.echt; S.zu_bis = this.echt + R.zu_s; S.fuss = 0; S.ziel = null; u.zr = null; u.weg = []; this.z.erkannt++; }
      // drinnen, als Fahrgast, gesperrt (Leben): außer Reichweite der Beamten – vor der Kontrolle verloren, in der Kontrolle entzogen
      const weg = !!(this.Q.drin || (this.L && this.L.gesperrt()) || (this.Q.fahrgast && this.Q.fahrgast() > 0));
      if (S.phase === 'zu') {
        if (!weg && this.Q.sieht(u, s.x, s.y) !== null) S.sah = this.echt;
        // verloren (verlieren_s ohne Sicht, drinnen, Fahrgast) oder nach zu_s nicht heran: sie schaut sich noch um und gibt dann auf (Akte bleibt)
        if (weg || this.echt - S.sah > R.verlieren_s + 1e-9 || this.echt >= S.zu_bis - 1e-9) { S.phase = 'schaut'; S.bis = this.echt + R.schauen_s; S.fuss = 0; u.zr = null; u.weg = []; return; }
        const q = this.P.lage(u), dw = Math.hypot(q.x - s.x, q.y - s.y);
        if (dw > R.fuss_max + R.kontrolle_m + 1e-9) {   // zu weit zum Laufen: zum Punkt der Fahrbahn bei ihm fahren (neu, wenn er sich bewegt hat)
          S.fuss = 0; const zp = this.P.punkt_bei(s.x, s.y);
          if (!S.ziel || S.ziel.r !== zp.r || Math.abs(S.ziel.d - zp.d) > 1) { if (this.P.plane(u, zp.r, zp.d, 'streife') !== null) S.ziel = { r: zp.r, d: zp.d }; }
          if (u.zr !== null && u.zr !== undefined && this.P.fahre(u, dt)) { u.zr = null; u.weg = []; }
        } else { u.zr = null; u.weg = []; S.ziel = null; S.fuss = Math.min(R.fuss_max, S.fuss + R.fuss_v * dt); }
        if (this.abstand(u, s.x, s.y) <= R.kontrolle_m + 1e-9 && (!this.im_auto() || this.Q.tempo() < R.steht_v)) {
          S.phase = 'kontrolle'; this.kontrolle = { seit: this.echt, bis: this.echt + R.kontrolle_s }; this.z.kontrollen++; if (this.vor_seit !== null) this.vor_seit = this.echt;   // vor dem Laden zählt erst neues Stehen (Zeit, die Sturmhaube abzusetzen)
          this.melde('kontrolle_start', { einheit: u.id }); }
        return;
      }
      if (S.phase === 'kontrolle') {
        // weglaufen (Beamte bleiben stehen), wegfahren, hineingehen, einsteigen: entzogen; verdächtiges Verhalten vor ihren Augen: Stufe 1
        if (weg || this.abstand(u, s.x, s.y) > R.weg_m + 1e-9 || (this.im_auto() && this.Q.tempo() >= R.steht_v - 1e-9)) { this.entzogen(u); return; }
        const V = this.jetzt_verhalten(); if (V && this.Q.sieht(u, s.x, s.y) !== null) { this.stufe1(u, VERDACHT, 'verdacht', V.was); return; }   // „vor den Augen der Streife“
        if (this.echt >= this.kontrolle.bis - 1e-9) this.fund(u);
      }
    }
    entzogen(u) { this.z.entzogen++; this.stufe1(u, ENTZOGEN, 'entzogen'); }
    // eine Tat vor den Augen der Streife (doppelt: Stufe 1); die Streife wird vorher frei, damit Polizei I sie für die Fahndung nehmen kann
    stufe1(u, art, ergebnis, was = null) {
      const s = this.welt.spieler; this.melde('kontrolle_ende', { ergebnis, was }); if (ergebnis === 'verdacht') this.z.verdacht++; this.frei_geben(u);
      const T = this.P.tat({ nr: 'erm' + (++this.nr), art, x: s.x, y: s.y, daten: {} }); this.P.meldung(T, 'polizei', true, u.id);
      this.ende_akte('fahndung');
    }
    fund(u) {
      const Iq = this.Q.inventar || { waffen: [], ware: 0 }, I = this.I, s = this.welt.spieler;
      // Schusswaffe (die kennt der Kern Schuss), Molli, Granate, Ware, große Beute (C8): Festnahme; Messer, Schläger, Werkzeug, Sturmhaube: Hinweis; Pfandflasche: nichts
      const wurf = w => !!(this.Wf && this.Wf.kennt(w)), schuss = (Iq.waffen || []).filter(w => (this.S ? this.S.kennt(w) : !wurf(w)) || (wurf(w) && !HARMLOS.includes(w))), nah = (Iq.waffen || []).filter(w => !schuss.includes(w) && !wurf(w));
      const schwer = schuss.length > 0 || Iq.ware > 0 || (I && I.getragen.some(x => I.gross_beute(x)));
      if (schwer) { this.melde('kontrolle_ende', { ergebnis: 'festnahme' }); this.z.festnahmen++; this.frei_geben(u); this.Q.festnahme(); this.ende_akte('festnahme'); return; }
      const was = (I ? WERKZEUG.filter(d => I.hat(d)) : []).concat(nah);
      if (was.length) this.hinweis({ art: 'fund', x: s.x, y: s.y, was });
      if (this.akte) this.akte.kontrolliert = true;
      this.melde('kontrolle_ende', { ergebnis: was.length ? 'hinweis' : 'nichts' }); this.frei_geben(u);
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      const w = this.warte; this.warte = [];
      for (const e of w) this.ende_akte(e.art === 'festnahme' ? 'festnahme' : 'tod');
      // jede Runde (LC3): im Krankenhaus oder in Gewahrsam keine Akte; läuft eine Fahndung, hat Polizei I es
      if (this.akte && ((this.L && this.L.gesperrt() === 'krankenhaus') || this.Q.gewahrsam)) this.ende_akte(this.Q.gewahrsam ? 'festnahme' : 'tod');
      if (this.akte && this.P.fahndung.stufe) this.ende_akte('fahndung');
      const V = this.jetzt_verhalten();
      if (!V) this.takt_bis = -Infinity;
      else if (this.echt >= this.takt_bis - 1e-9) this.zeige(V);
      for (const m of this.neue_meldungen()) {
        const T = this.P.taten.get(m.tat), s = welt.spieler; let Sz = null;
        if (m.art === ART) Sz = this.spur.find(v => v.ev === m.tat) || null;
        // ein Zeuge, der dabei nur die Sturmhaube oder das Werkzeug meldet (Inventar, dieselbe Szene vor dem Laden): zählt, wenn das Verhalten bis gleich_s (echte s, ein Meldetakt) und gleich_m (vor demselben Laden) davon gemeldet wurde
        else if ((m.art === 'vermummt' || m.art === 'verdaechtig') && T) Sz = this.spur.find(v => Math.abs(v.t - T.t) <= this.R.gleich_s * welt.uhr.tempo + 1e-9 && Math.hypot(v.x - T.x, v.y - T.y) <= this.R.gleich_m + 1e-9) || null;
        if (!Sz && m.art !== ART) continue;
        // eine Szene ist für jeden Melder ein Hinweis (die Streife sieht Sturmhaube und Verhalten zugleich: ein Hinweis)
        const wer = m.quelle + ':' + (m.nr ?? m.einheit ?? ''); if (Sz) { if (Sz.von.has(wer)) continue; Sz.von.add(wer); }
        const mk = (Sz && Sz.mk) || (T && T.merkmale) || null;
        this.hinweis({ art: 'verhalten', x: T ? T.x : s.x, y: T ? T.y : s.y, beschreibung: m.beschreibung ? mk : null, quelle: m.quelle });
      }
      if (!this.akte) return;
      if (welt.uhr.t >= this.akte.ende - 1e-9) { this.ende_akte('verfall'); return; }
      if (!this.streife && this.echt >= this.suche_bis - 1e-9 && !this.akte.kontrolliert && !this.akte.besucht) this.schicke();
      this.bewege(dt);
    }
    pruefe() {
      const t = this.welt ? this.welt.uhr.t : 0; let fremd = 0; for (const u of this.P.einheiten) if (u.zustand === 'ermittelt' && (!this.streife || this.streife.id !== u.id)) fremd++;
      const S = this.streife; return { streife_ohne_ermittlung: fremd, kontrolle_ohne_streife: this.kontrolle && !this.streife ? 1 : 0, zu_zu_lang: S && S.phase === 'zu' && this.echt > S.zu_bis + 1 ? 1 : 0, akte_abgelaufen: this.akte && t > this.akte.ende + 60 ? 1 : 0, kontrolle_zu_lang: this.kontrolle && this.echt > this.kontrolle.bis + 1 ? 1 : 0 };
    }
    zustand() {
      const r3 = v => Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1, a = [r3(this.echt), r3(this.takt_bis), r3(this.vor_seit), this.vor_laden || '', r3(this.suche_bis), this.nr, this.warte.length, this.gemeldet ?? -1, this.spur.length];
      const A = this.akte; if (A) { a.push(1, r3(A.seit), r3(A.letzte), r3(A.ende), r3(A.ort.x), r3(A.ort.y), r3(A.ort.t), A.hinweise.length, A.kontrolliert ? 1 : 0, A.besucht ? 1 : 0, A.beschreibung ? [A.beschreibung.kleidung, A.beschreibung.auto, A.beschreibung.vermummt ? 1 : 0].join('|') : ''); } else a.push(0);
      const S = this.streife; if (S) a.push(S.id, PHASEN.indexOf(S.phase), r3(S.bis), r3(S.fuss), r3(S.sah), r3(S.zu_bis), r3(S.hin_bis), S.ziel ? S.ziel.r : -1, S.ziel ? r3(S.ziel.d) : -1); else a.push(0);
      for (const v of this.spur) a.push(r3(v.t), r3(v.x), r3(v.y), v.von.size);
      if (this.kontrolle) a.push(r3(this.kontrolle.seit), r3(this.kontrolle.bis)); else a.push(0);
      for (const k of Object.keys(this.z)) a.push(this.z[k]);
      return a;
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58). Meldet den Kern als „ermittlung“ in Stufe leute an (nach Polizei II und Inventar).
  function verknuepfe(q) {
    const E = new Ermittlung({ polizei: q.P, polizei2: q.Q, inventar: q.I || null, nahkampf: q.K || null, schuss: q.S || null, wurf: q.Wf || null, leben: q.L || null, wirtschaft: q.Wi || null, im_auto: q.im_auto, regeln: q.regeln });
    q.W.melde_an('ermittlung', 'leute', E); E.verbinde(q.W);
    return E;
  }

  const ER3 = { Ermittlung, REGELN, ART, ENTZOGEN, VERDACHT, WERKZEUG, OHNE_KUNDSCHAFT, HARMLOS, verknuepfe };
  if (typeof module !== 'undefined' && module.exports) module.exports = ER3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Ermittlung3: ER3 });
})(typeof window !== 'undefined' ? window : globalThis);
