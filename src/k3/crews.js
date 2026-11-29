// THE BLOCK – Crews und Reviere für Karte 3: zwei Crews, Mitglieder unter den Läufern, Respekt je Crew, Angriffe, Vergeltung, Bullen (Ausbau-Lauf C 4, 29.11.2026;
// Bauzettel docs/plan/bauzettel-crews-ab.md). Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach der Kampfreaktion, eigener Zufallsstrang 'crews'.
// Ohne Sprühen, ohne Revierkämpfe, ohne Bosse; Namen Platzhalter. Abhängigkeiten kommen als Übergabe (F68): Fußgänger F, NPC I N, Nahkampf K, Leben L, Polizei I P, Daten D.
// Vorbilder: San Andreas (Bandenmitglied ruft die Gruppe, Provokation klingt ab – re3-studie.md 12, 13, 15), GTA 3 (Bandenmitglied Angst 20 / Jähzorn 65 / Gesetz 10 – re3-studie.md 26),
// erfahrungen.md 5 [W] („höchstens 4 greifen gleichzeitig an“, „Gangmitglieder hauen ab, wenn Bullen kommen“). Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar. Kein Code aus alt/.
// Fassung 2 (29.11.2026, zweiter Prüfer, Bauzettel Abschnitt 6): Angreifer kommen bis an den Spieler heran; das Opfer rächt sich nicht selbst (es wehrt sich im Nahkampf);
// Mitglieder fliehen nicht vor den Schüssen ihrer eigenen Crew; Benannte (Leute II) sind keine Mitglieder; der Respekt kehrt in ganzen Punkten zur 0 zurück; nach einem Wechsel Faust/Pistole erst wieder ausholen bzw. zielen.
// Fassung 3 (Lauf 8, 29.11.2026; Projektinhaber 29.11., 21:3x: „Etwas schwächer“ – feindlich eher 45–60 echte s bis tot, Krieg rund 30 s): Faustschaden 3 statt 8
// (Suchlauf und Messung im Bauzettel Abschnitt 7).
(function (wurzel) {
  'use strict';
  const REGELN = {
    anteil: 0.1, bewaffnet: 0.5, profil: { angst: 20, jaehzorn: 65, gesetz: 10 },
    respekt: { min: -100, max: 100, schlag: -5, schuss: -10, tot: -15, feind: { schlag: 1, schuss: 2, tot: 3 }, schuesse_revier: -2, schlag_pause_s: 20, zurueck_je_h: 2 },
    haltung: { feindlich: -20, krieg: -50, mag: 20 },
    sicht_m: 25, vergeltung_m: 20, vergeltung_s: 60,
    angriff: { zugleich: 4, neu_s: 2, hinter_m: 4, faust: { reich_m: 1.5, takt_s: 1.2, schaden: 3 }, pistole: { reich_m: 30, takt_s: 1.5, p: 0.3, schaden: 15 } },
    bullen_m: 40, bullen_stufe: 1, flucht_s: 60, flucht_schwere: 2,
    ereignis: { respekt: [0, 60], angriff: [25, 60], schuss: [150, 60] }
  };
  const QUELLEN = ['nahkampf_treffer', 'schuss_treffer', 'person_tot', 'schuesse'];
  const ART = { nahkampf_treffer: 'schlag', schuss_treffer: 'schuss', person_tot: 'tot' };
  function innen(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  const tief = (a, b) => { const o = Object.assign({}, a); for (const k in b || {}) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' ? tief(a[k], b[k]) : b[k]; return o; };

  class Crews {
    constructor(o = {}) {
      this.o = o; this.R = tief(REGELN, o.regeln || {});
      this.F = o.fuss; this.N = o.npc; this.K = o.nahkampf || null; this.L = o.leben || null; this.P = o.polizei || null; this.im_auto = o.im_auto || (() => false);
      this.wuerfel = o.wuerfel; this.D = o.daten;
      this.crews = {}; for (const c of this.D.crews) this.crews[c.id] = { id: c.id, name: c.name, reviere: c.reviere.slice() };
      this.ids = Object.keys(this.crews);
      this.welt = null; this.echt = 0; this.t_uhr = null; this.warte = [];
      this.r = {}; this.rest = {}; for (const c of this.ids) { this.r[c] = 0; this.rest[c] = 0; }   // Respekt je Crew; Rest bis zum nächsten ganzen Punkt zurück zur 0
      this.mit = new Map();          // Läufer-Nummer → { crew, waffe }
      this.gesehen = new Set();      // Läufer schon eingeteilt (Mitglied oder nicht)
      this.angreifer = new Map();    // Nummer → { crew, grund, naechster (Faust), schuss (Pistole), neu (wieder auf den Spieler) } – echte Zeit
      this.vergeltung = new Map();   // Nummer → echte Zeit, bis zu der das Mitglied den Spieler angreift
      this.schlag = new Map();       // Opfer → echte Zeit des letzten gezählten Schlags
      this.flucht = new Map();       // Nummer → echte Zeit, bis zu der das Mitglied vor der Polizei flieht
      this.eigen = new Map();        // Nummer eines eigenen Schusses (Ereignis gefahr) → Crew; deren Mitglieder fliehen nicht davor
      this.z = { mitglieder: 0, respekt: 0, angriffe: 0, schlaege: 0, schuesse: 0, schuss_treffer: 0, geflohen: 0, vergeltungen: 0 };
    }
    verbinde(welt) { this.welt = welt; this.t_uhr = welt.uhr.t; welt.ereignisse.hoere(e => this.warte.push(e), QUELLEN); }
    melde(art, x, y, rw, von, daten) { this.welt.ereignisse.melde(art, { x, y, reichweite: rw[0], dauer: rw[1], von, daten }); }
    // ---------- Reviere und Mitglieder ----------
    revier(x, y) { for (const v of this.D.viertel) if (v.crew && innen(v.p, x, y)) return v.crew; return null; }
    mitglied(m) { return (m && this.mit.get(m.nr)) || null; }
    // Mitglied werden: Bandenprofil (GTA 3), die übrigen Werte des Läufers (Frau, Alter) bleiben
    aufnehmen(m, crew, waffe) { this.mit.set(m.nr, { crew, waffe }); this.z.mitglieder++; const p = this.N.profil(m); m.npc = Object.assign({}, p, this.R.profil); }
    teile_ein(m) {
      this.gesehen.add(m.nr);
      if (m.benannt) return;                                            // Benannte (Leute II) haben Wohnung, Arbeit, Tagesplan: keine Mitglieder
      const q = this.F.lage(m), c = this.revier(q.x, q.y); if (!c) return;
      // erst würfeln, dann das Profil fragen: wer kein Mitglied wird, bekommt sein Profil von NPC I wie ohne Crews
      const s = this.welt.saat; if (!(this.wuerfel(s, 'crew-mitglied', m.nr) < this.R.anteil)) return;
      if (this.N.profil(m).alter === 'alt') return;
      this.aufnehmen(m, c, this.wuerfel(s, 'crew-waffe', m.nr) < this.R.bewaffnet);
    }
    // Entwickler und Prüfung: einen Läufer fest einteilen (crew null: kein Mitglied)
    nimm_auf(m, crew, waffe = false) { this.gesehen.add(m.nr); this.mit.delete(m.nr); if (crew) this.aufnehmen(m, crew, !!waffe); }
    // ---------- Respekt ----------
    respekt(c) { return this.r[c]; }
    haltung(c) { const v = this.r[c], H = this.R.haltung; return v <= H.krieg ? 'krieg' : v <= H.feindlich ? 'feindlich' : v >= H.mag ? 'mag' : 'laesst'; }
    aendere(c, n, grund) {
      const R = this.R.respekt, alt = this.r[c], neu = Math.max(R.min, Math.min(R.max, alt + n)); if (neu === alt) return;
      this.r[c] = neu; this.z.respekt++; const s = this.welt.spieler; this.melde('crew_respekt', s.x, s.y, this.R.ereignis.respekt, 'spieler', { crew: c, alt, neu, grund });
    }
    setze(c, wert) { this.r[c] = Math.max(this.R.respekt.min, Math.min(this.R.respekt.max, wert)); this.rest[c] = 0; }
    verarbeite(e, da) {
      const d = e.daten || {}, R = this.R.respekt;
      if (e.von !== 'spieler') return;
      if (e.art === 'schuesse') { const c = this.revier(e.x, e.y); if (c) this.aendere(c, R.schuesse_revier, 'schuesse_revier'); return; }
      const M = this.mit.get(d.opfer); if (!M) return;
      const art = ART[e.art];
      if (art === 'schlag') { const t = this.schlag.get(d.opfer); if (t !== undefined && this.echt - t < R.schlag_pause_s - 1e-9) { this.vergelte(M.crew, e.x, e.y, d.opfer, da); return; } this.schlag.set(d.opfer, this.echt); }
      this.aendere(M.crew, R[art], art);
      for (const c of this.ids) if (c !== M.crew) this.aendere(c, R.feind[art], 'feind_' + art);
      this.vergelte(M.crew, e.x, e.y, d.opfer, da);
    }
    // Vergeltung: Mitglieder derselben Crew um das Opfer greifen an (San Andreas: die Bande ruft ihre Leute); das Opfer selbst wehrt sich im Nahkampf oder flieht
    vergelte(c, x, y, opfer, da) {
      for (const [nr, M] of this.mit) { if (M.crew !== c || nr === opfer) continue; const m = da.get(nr); if (!m) continue; const q = this.F.lage(m);
        if (Math.hypot(q.x - x, q.y - y) <= this.R.vergeltung_m + 1e-9) { if (!(this.vergeltung.get(nr) > this.echt)) this.z.vergeltungen++; this.vergeltung.set(nr, this.echt + this.R.vergeltung_s); } }
    }
    // ---------- Angriff ----------
    lass(m) { const r = this.N.r.get(m.nr); if (r && r.crew) this.N.ende(m, r); }
    beende(nr, da) { const m = da.get(nr); if (m) this.lass(m); this.angreifer.delete(nr); }
    bullen(q) {
      const P = this.P; if (!P || !(P.fahndung.stufe >= this.R.bullen_stufe)) return false;
      for (const u of P.einheiten) { const l = P.lage(u); if (l && Math.hypot(l.x - q.x, l.y - q.y) <= this.R.bullen_m + 1e-9) return true; }
      return false;
    }
    grund(m, M, q, s) {
      if (this.vergeltung.get(m.nr) > this.echt) return 'vergeltung';
      const h = this.haltung(M.crew); if (h !== 'feindlich' && h !== 'krieg') return null;
      if (this.revier(q.x, q.y) !== M.crew) return null;
      return Math.hypot(q.x - s.x, q.y - s.y) <= this.R.sicht_m + 1e-9 && this.N.frei(q.x, q.y, s.x, s.y) ? 'revier' : null;
    }
    angriff(da) {
      const L = this.L, s = this.welt.spieler, A = this.R.angriff;
      // nicht auf einen gesperrten Spieler (jede Runde, LC3) und nicht ins Auto: alle lassen ab
      if (!L || L.gesperrt() || this.im_auto()) { for (const nr of [...this.angreifer.keys()]) this.beende(nr, da); return; }
      const wer = [];
      for (const [nr, M] of this.mit) {
        const m = da.get(nr); if (!m) continue;
        if (this.K && (this.K.liegt(m) || ((this.K.stand(m) || {}).haltung === 'flieht'))) continue;
        if (this.flucht.get(nr) > this.echt) continue;
        const q = this.F.lage(m), g = this.grund(m, M, q, s); if (!g) continue;
        // Bullen in der Nähe: er haut ab
        if (this.bullen(q)) { if (this.angreifer.has(nr)) this.beende(nr, da); this.vergeltung.delete(nr); this.flucht.set(nr, this.echt + this.R.flucht_s); this.N.starte(m, 'fliehen', this.R.flucht_schwere, [s.x, s.y], -1); this.z.geflohen++; continue; }
        wer.push([Math.hypot(q.x - s.x, q.y - s.y), nr, m, M, q, g]);
      }
      wer.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const neu = new Set(wer.slice(0, A.zugleich).map(x => x[1]));
      for (const nr of [...this.angreifer.keys()]) if (!neu.has(nr)) this.beende(nr, da);
      for (const [d, nr, m, M, q, g] of wer.slice(0, A.zugleich)) {
        let X = this.angreifer.get(nr);
        if (!X) { X = { crew: M.crew, grund: g, naechster: this.echt + A.faust.takt_s, schuss: this.echt + A.pistole.takt_s, neu: this.echt, modus: null }; this.angreifer.set(nr, X); this.z.angriffe++;
          this.melde('crew_angriff', q.x, q.y, this.R.ereignis.angriff, 'crew', { crew: M.crew, nr, grund: g }); }
        X.grund = g;
        // auf den Spieler zu (NPC I „einmischen“), alle neu_s neu; Zielpunkt hinter dem Spieler (NPC I hält 5 m vor dem Ziel an – so kommt er bis an den Spieler heran)
        const r0 = this.N.r.get(nr);
        if (this.echt >= X.neu - 1e-9 || !r0 || !r0.crew || (r0.da && d > A.faust.reich_m + 1e-9)) {
          const k = d > 0.01 ? A.hinter_m / d : 0; this.N.starte(m, 'einmischen', 2, [s.x + (s.x - q.x) * k, s.y + (s.y - q.y) * k], -1, this.R.vergeltung_s); const r = this.N.r.get(nr); if (r) r.crew = true; X.neu = this.echt + A.neu_s; }
        const frei = this.N.frei(q.x, q.y, s.x, s.y);
        // Wechsel zwischen Faust und Pistole: erst wieder ausholen bzw. zielen
        const modus = d <= A.faust.reich_m + 1e-9 ? 'faust' : 'pistole';
        if (modus !== X.modus) { if (X.modus) { if (modus === 'faust') X.naechster = Math.max(X.naechster, this.echt + A.faust.takt_s); else X.schuss = Math.max(X.schuss, this.echt + A.pistole.takt_s); } X.modus = modus; }
        if (modus === 'faust' && frei) {
          if (this.echt >= X.naechster - 1e-9) { const r = L.schaden(A.faust.schaden, 'schlag', { von: 'crew', crew: M.crew, nr }); if (r && r.ok) this.z.schlaege++; X.naechster = this.echt + A.faust.takt_s; }
        } else if (M.waffe && (g === 'vergeltung' || this.haltung(M.crew) === 'krieg') && d <= A.pistole.reich_m + 1e-9 && frei) {
          if (this.echt >= X.schuss - 1e-9) {
            const trifft = this.zufall.zahl() < A.pistole.p; this.z.schuesse++;
            const ev = this.welt.ereignisse.melde('gefahr', { x: q.x, y: q.y, reichweite: this.R.ereignis.schuss[0], dauer: this.R.ereignis.schuss[1], von: 'crew', daten: { crew: M.crew, nr, getroffen: trifft } }); if (ev !== null) this.eigen.set(ev, [M.crew, this.echt]);
            if (trifft) { const r = L.schaden(A.pistole.schaden, 'schuss', { von: 'crew', crew: M.crew, nr }); if (r && r.ok) this.z.schuss_treffer++; }
            X.schuss = this.echt + A.pistole.takt_s;
          }
        }
        if (L.gesperrt()) { for (const n of [...this.angreifer.keys()]) this.beende(n, da); return; }   // tot: keiner schlägt weiter
      }
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      // zurück zur 0: zurueck_je_h je Spielstunde (auch über Sprünge der Uhr)
      const du = Math.max(0, welt.uhr.t - (this.t_uhr ?? welt.uhr.t)); this.t_uhr = welt.uhr.t;
      if (du > 0) { const k = this.R.respekt.zurueck_je_h * du / 3600; for (const c of this.ids) { const v = this.r[c]; if (v === 0) { this.rest[c] = 0; continue; }
        this.rest[c] += k; const n = Math.floor(this.rest[c] + 1e-9); if (n < 1) continue; this.rest[c] -= n; this.r[c] = v > 0 ? Math.max(0, v - n) : Math.min(0, v + n); } }
      const da = new Map(); for (const m of this.F.leute) { da.set(m.nr, m); if (!this.gesehen.has(m.nr)) this.teile_ein(m); }
      for (const nr of [...this.gesehen]) if (!da.has(nr)) { this.gesehen.delete(nr); this.mit.delete(nr); this.angreifer.delete(nr); this.vergeltung.delete(nr); this.schlag.delete(nr); this.flucht.delete(nr); }
      const w = this.warte; this.warte = []; for (const e of w) this.verarbeite(e, da);
      for (const [nr, t] of [...this.vergeltung]) if (this.echt >= t - 1e-9) this.vergeltung.delete(nr);
      for (const [nr, t] of [...this.flucht]) if (this.echt >= t - 1e-9) this.flucht.delete(nr);
      for (const [nr, t] of [...this.schlag]) if (this.echt - t >= this.R.respekt.schlag_pause_s) this.schlag.delete(nr);
      // vor den Schüssen der eigenen Crew flieht kein Mitglied (NPC I hat in dieser Runde schon reagiert: die Flucht endet gleich wieder)
      if (this.eigen.size) { for (const [nr, M] of this.mit) { const r = this.N.r.get(nr), E = r && this.eigen.get(r.ev); if (E && E[0] === M.crew) { const m = da.get(nr); if (m) this.N.ende(m, r); } }
        for (const [ev, E] of [...this.eigen]) if (this.echt - E[1] > this.R.ereignis.schuss[1]) this.eigen.delete(ev); }
      this.angriff(da);
    }
    pruefe() {
      const da = new Set(this.F.leute.map(m => m.nr)); let ohne = 0, alt = 0, aus = 0;
      for (const nr of this.angreifer.keys()) if (!this.mit.has(nr) || !da.has(nr)) ohne++;
      for (const m of this.F.leute) if (this.mit.has(m.nr) && this.N.profil(m).alter === 'alt') alt++;
      for (const c of this.ids) if (!(this.r[c] >= this.R.respekt.min && this.r[c] <= this.R.respekt.max)) aus++;
      let mol = 0; for (const nr of this.mit.keys()) if (!da.has(nr)) mol++;
      return { mitglied_ohne_laeufer: mol, angreifer_ohne_mitglied: ohne, zu_viele_angreifer: this.angreifer.size > this.R.angriff.zugleich ? 1 : 0, mitglied_alt: alt, respekt_aus_bereich: aus };
    }
    zustand() {
      const r3 = v => Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1, z = this.z;
      const a = [r3(this.echt), r3(this.t_uhr), ...this.ids.map(c => r3(this.r[c])), ...this.ids.map(c => r3(this.rest[c])), this.eigen.size, this.mit.size, this.gesehen.size, this.angreifer.size, this.vergeltung.size, this.schlag.size, this.flucht.size, this.warte.length];
      for (const [nr, M] of this.mit) a.push(nr, this.ids.indexOf(M.crew), M.waffe ? 1 : 0);
      for (const [nr, X] of this.angreifer) a.push(nr, r3(X.naechster), r3(X.schuss), r3(X.neu), X.modus === 'faust' ? 1 : X.modus === 'pistole' ? 2 : 0);
      for (const [nr, t] of this.vergeltung) a.push(nr, r3(t));
      for (const [nr, t] of this.schlag) a.push(nr, r3(t));
      for (const [nr, t] of this.flucht) a.push(nr, r3(t));
      for (const [ev, E] of this.eigen) a.push(ev, this.ids.indexOf(E[0]), r3(E[1]));
      for (const k of Object.keys(z)) a.push(z[k]);
      return a;
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58). Meldet den Kern als „crews“ in Stufe leute an (nach Nahkampf, Schuss und Kampfreaktion).
  function verknuepfe(q) {
    const w = q.wuerfel || (wurzel.K3 && wurzel.K3.wuerfel);
    const C = new Crews({ fuss: q.F, npc: q.N, nahkampf: q.K || null, leben: q.L || null, polizei: q.P || null, daten: q.daten, wuerfel: w, im_auto: q.im_auto || (() => false), regeln: q.regeln });
    q.W.melde_an('crews', 'leute', C); C.verbinde(q.W);
    return C;
  }

  const CR3 = { Crews, REGELN, QUELLEN, verknuepfe };
  if (typeof module !== 'undefined' && module.exports) module.exports = CR3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Crews3: CR3 });
})(typeof window !== 'undefined' ? window : globalThis);
