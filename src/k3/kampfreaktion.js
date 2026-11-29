// THE BLOCK – Reaktionen auf Kampf für Karte 3: Taten aus Nahkampf und Schüssen für Leute, Zeugen und Polizei; die Polizei schießt zurück (Ausbau-Lauf C 4, 29.11.2026;
// Bauzettel docs/plan/bauzettel-kampfreaktion-ab.md). Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach Nahkampf und Schuss, eigener Zufallsstrang 'kampfreaktion'.
// Ein Brückenkern: Er erfindet keine Wahrnehmung, keine Zeugen und keine Fahndung. Er hört die Ereignisse von C2/C3 und meldet daraus Taten, die NPC I (Wahrnehmen, Fliehen,
// Gaffen, Melden, Panik) und Polizei I (Zeugen, Punkte, Stufen) schon kennen – die drei Arten stehen in deren Tabellen (Blöcke AUSBAU-C in npc.js und polizei.js).
// Dazu schießt die Polizei ab Stufe 2 zurück; Schaden nur über leben.js. Abhängigkeiten kommen als Übergabe (F68): Polizei I P, Leben L, Rückruf im_auto().
// Vorbilder: GTA 3 („eine Tat zählt erst, wenn sie gemeldet ist“; Punkte schlagen < schießen; „Stufe 1: Schlagstock und Festnahme, ab Stufe 2 Pistole“ – re3-studie.md 8).
// Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (Bauzettel Abschnitt 4). Kein Code aus alt/.
// Fassung 2 (29.11.2026, zweiter Prüfer, Bauzettel Abschnitt 6): Opfer und Liegende melden nicht; zu Schüssen und Tötungen geht keiner hin (wer sich einmischen will, flieht);
// eine Prügelei oder Schießerei wird alle 20 s neu gemeldet und beim Ortswechsel; die Polizei schießt nur, wenn sie dich gerade erkannt hat, höchstens zwei Einheiten zugleich; Polizeischüsse sind eine Gefahr für die Leute.
(function (wurzel) {
  'use strict';
  const REGELN = {
    salve_pause_s: 10, neu_s: 20, neu_m: 30,
    polizei: { ab_stufe: 2, reich_m: 30, erkannt_s: 60, zugleich: 2, zustaende: ['einsatz', 'sucht', 'steht', 'zugriff'],
      streife: { takt_s: 1.5, p: 0.4, schaden: 15 }, sek: { takt_s: 1, p: 0.5, schaden: 20 } },
    ereignis_m: 150, ereignis_s: 60
  };
  const QUELLEN = ['nahkampf_treffer', 'schuss', 'person_tot'], GEFAHR = ['schuesse', 'toetung'];

  class Kampfreaktion {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.P = o.polizei || null; this.L = o.leben || null; this.N = o.npc || null; this.im_auto = o.im_auto || (() => false);
      this.welt = null; this.echt = 0; this.warte = [];
      this.kv = new Map();             // Opfer → echte Zeit der letzten Meldung „Körperverletzung“
      this.salve = -Infinity;          // echte Zeit des letzten Schusses
      this.salve_m = -Infinity; this.salve_x = 0; this.salve_y = 0;   // letzte Meldung „Schüsse“: Zeit und Ort
      this.gefahr = new Map();         // Nummern der eigenen Taten Schüsse und Tötung → echte Zeit (wer sich dort einmischen will, flieht)
      this.ziel = new Map();           // Einheit → echte Zeit des nächsten Schusses (die Einheit hat den Spieler im Visier)
      this.z = { koerperverletzung: 0, schuesse: 0, toetung: 0, polizei_schuesse: 0, polizei_treffer: 0 };
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.warte.push(e), QUELLEN); }
    tat(art, x, y, daten) { const nr = this.welt.ereignisse.melde(art, { x, y, reichweite: 0, dauer: this.R.ereignis_s, von: 'spieler', daten }); if (nr === null) return false;
      this.z[art]++; if (GEFAHR.includes(art)) this.gefahr.set(nr, this.echt); return true; }
    // ---------- Taten aus den Ereignissen des Kampfs (zusammengefasst) ----------
    verarbeite(e) {
      const d = e.daten || {};
      // Körperverletzung: je Opfer höchstens alle neu_s eine Tat (eine Prügelei wird so neu gemeldet, Nachzügler sehen sie)
      if (e.art === 'nahkampf_treffer') { const last = this.kv.get(d.opfer); if ((last === undefined || this.echt - last >= this.R.neu_s - 1e-9) && this.tat('koerperverletzung', e.x, e.y, { opfer: d.opfer, waffe: d.waffe })) this.kv.set(d.opfer, this.echt); }
      // Schüsse: neu nach einer Pause, während der Schießerei alle neu_s und wenn der Schütze mehr als neu_m vom letzten Ort ist; das Ziel ist kein Zeuge
      else if (e.art === 'schuss') { const neu = this.echt - this.salve >= this.R.salve_pause_s - 1e-9 || this.echt - this.salve_m >= this.R.neu_s - 1e-9 || Math.hypot(e.x - this.salve_x, e.y - this.salve_y) > this.R.neu_m + 1e-9;
        if (neu && this.tat('schuesse', e.x, e.y, { waffe: d.waffe, opfer: d.ziel || undefined })) { this.salve_m = this.echt; this.salve_x = e.x; this.salve_y = e.y; } this.salve = this.echt; }
      else if (e.art === 'person_tot') this.tat('toetung', e.x, e.y, { opfer: d.opfer, waffe: d.waffe });
    }
    // ---------- Polizei schießt zurück ----------
    werte(u) { return u.art === 'sek' ? this.R.polizei.sek : this.R.polizei.streife; }   // Sperren schießen wie Streifen (A)
    // die Polizei kennt dich gerade: eine Einheit hat dich in den letzten erkannt_s Spielsekunden gesehen und erkannt (Polizei I, Sicht und Beschreibung)
    erkannt() { const g = this.P.fahndung.gesehen_t; return Number.isFinite(g) && this.welt.uhr.t - g <= this.R.polizei.erkannt_s + 1e-9; }
    schiesst(u, s) {
      if (!this.R.polizei.zustaende.includes(u.zustand)) return false;
      const q = this.P.lage(u); if (!q) return false;
      return Math.hypot(q.x - s.x, q.y - s.y) <= this.R.polizei.reich_m + 1e-9 && this.P.frei(q.x, q.y, s.x, s.y);
    }
    polizei() {
      const P = this.P, L = this.L, s = this.welt.spieler;
      // nur ab Stufe 2, nicht auf einen gesperrten Spieler (jede Runde, LC3) und nicht ins Auto: dann nimmt keine Einheit ihn ins Visier
      if (!P || !L || P.fahndung.stufe < this.R.polizei.ab_stufe || !this.erkannt() || L.gesperrt() || this.im_auto()) { this.ziel.clear(); return; }
      // höchstens zugleich Einheiten schießen: die nächsten (bei gleichem Abstand bis auf 1 µm die kleinere Kennung)
      const da = new Set(), wer = P.einheiten.filter(u => this.schiesst(u, s)).map(u => { const q = P.lage(u); return [Math.hypot(q.x - s.x, q.y - s.y), u]; })
        .sort((a, b) => (Math.abs(a[0] - b[0]) > 1e-6 ? a[0] - b[0] : 0) || (a[1].id < b[1].id ? -1 : a[1].id > b[1].id ? 1 : 0)).slice(0, this.R.polizei.zugleich).map(x => x[1]);
      for (const u of wer) {
        da.add(u.id);
        const W = this.werte(u);
        if (!this.ziel.has(u.id)) { this.ziel.set(u.id, this.echt + W.takt_s); continue; }   // erst zielen: der erste Schuss nach einem Takt
        if (this.echt < this.ziel.get(u.id) - 1e-9) continue;
        const trifft = this.zufall.zahl() < W.p; this.z.polizei_schuesse++;
        const q = P.lage(u); this.welt.ereignisse.melde('polizei_schuss', { x: q.x, y: q.y, reichweite: this.R.ereignis_m, dauer: this.R.ereignis_s, von: 'polizei', daten: { einheit: u.id, getroffen: trifft } });
        if (trifft) { const r = L.schaden(W.schaden, 'schuss', { von: 'polizei' }); if (r && r.ok) this.z.polizei_treffer++; }
        this.ziel.set(u.id, this.echt + W.takt_s);
        if (L.gesperrt()) { this.ziel.clear(); return; }                 // tot: keine weiteren Schüsse in dieser Runde
      }
      for (const id of [...this.ziel.keys()]) if (!da.has(id)) this.ziel.delete(id);
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      const w = this.warte; this.warte = []; for (const e of w) this.verarbeite(e);
      for (const [o, t] of [...this.kv]) if (this.echt - t >= this.R.neu_s) this.kv.delete(o);
      // zu Schüssen und Tötungen geht keiner hin: wer sich einmischen will (NPC I), flieht stattdessen (re3-studie.md 7.2)
      if (this.N && this.gefahr.size) { const da = new Map(); for (const m of (this.o.fuss ? this.o.fuss.leute : [])) da.set(m.nr, m);
        for (const [nr, r] of [...this.N.r]) if (r.art === 'einmischen' && this.gefahr.has(r.ev)) { const m = da.get(nr); if (m) this.N.starte(m, 'fliehen', r.schwere, [r.x, r.y], r.ev); }
        for (const [nr, t] of [...this.gefahr]) if (this.echt - t > this.R.ereignis_s) this.gefahr.delete(nr); }
      this.polizei();
    }
    pruefe() { return { ziel_ohne_einheit: this.P ? [...this.ziel.keys()].filter(id => !this.P.einheiten.some(u => u.id === id)).length : this.ziel.size }; }
    zustand() {
      const r3 = v => Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1, a = [r3(this.echt), r3(this.salve), r3(this.salve_m), r3(this.salve_x), r3(this.salve_y), this.kv.size, this.ziel.size, this.warte.length, this.gefahr.size], z = this.z;
      for (const [o, t] of this.kv) a.push(o, r3(t));
      for (const [nr, t] of this.gefahr) a.push(nr, r3(t));
      for (const [id, t] of this.ziel) a.push(parseInt(String(id).replace(/\D/g, ''), 10) || 0, r3(t));
      return a.concat([z.koerperverletzung, z.schuesse, z.toetung, z.polizei_schuesse, z.polizei_treffer]);
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58): Polizei I P, Leben L. Meldet den Kern als „kampfreaktion“ in Stufe leute an (nach Nahkampf und Schuss).
  function verknuepfe(q) {
    const R = new Kampfreaktion({ polizei: q.P || null, leben: q.L || null, npc: q.N || null, fuss: q.F || null, im_auto: q.im_auto || (() => false), regeln: q.regeln });
    q.W.melde_an('kampfreaktion', 'leute', R); R.verbinde(q.W);
    // wer am Boden liegt (umgehauen, schwer verletzt, tot – Nahkampf), meldet nichts: NPC I fragt vor dem Melden, ob jemand schweigt (sonst nur NPC II)
    if (q.N && q.K) { const s0 = q.N.o.schweigt; q.N.o.schweigt = m => q.K.liegt(m) || (s0 ? s0(m) : false); }
    return R;
  }

  const KR3 = { Kampfreaktion, REGELN, QUELLEN, verknuepfe };
  if (typeof module !== 'undefined' && module.exports) module.exports = KR3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Kampfreaktion3: KR3 });
})(typeof window !== 'undefined' ? window : globalThis);
