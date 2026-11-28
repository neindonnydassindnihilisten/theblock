// THE BLOCK – Verkehr ↔ Leute für Karte 3: Passanten reagieren auf Autos und Unfälle (Spur B, Paket B4; Ausbau-Lauf B 6, 28.11.2026, Auftrag 2026-11-28-2325-ausbau-b;
// Bauzettel docs/plan/bauzettel-verkehrsleute-ab.md; Prüfung test/k3-verkehrsleute.cjs). Läuft ohne Bild in Node und im Browser, Stufe 'folgen' (nach Verkehr und Leuten),
// fester Spielschritt, eigener Zufallsstrang 'verkehrsleute'. Kein Code aus alt/.
// Zwei Teile: (1) Erkennen – liest den Verkehr (verkehr.js), die Läufer (fuss.js) und das Auto des Spielers (Übergabe spieler_auto) und meldet Ereignisse an die Welt:
//     hupen, sirene, raser, beinahe, unfall, angefahren (dazu unfall_meldung, wenn jemand die Polizei ruft). Ändert am Verkehr und an den Läufern nichts.
// (2) Reagieren – Läufer, die ein solches Ereignis sehen oder hören (wie NPC I: Blickfeld, Wand, Nacht), reagieren je nach Profil (Angst, Jähzorn, Gesetzestreue, Alter):
//     schimpfen, schauen, gaffen, fliehen, helfen, Polizei rufen; das Opfer liegt (Platzhalter). Über die Schnittstelle von NPC I an der Instanz (profil, frei, nacht, r, starte),
//     npc.js bleibt unverändert (Wahl W28) – so wie NPC II und Polizei I.
// Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W29–W31 in docs/plan/wahlen-b.md).
(function (wurzel) {
  'use strict';
  // Ereignisse: Hörweite und Sichtweite (m), Schwere (Rang wie NPC I: eine laufende Reaktion gleicher oder höherer Schwere geht vor)
  const ARTEN = {
    hupen: { hoeren: 40, sehen: 30, schwere: 1 }, sirene: { hoeren: 150, sehen: 60, schwere: 1 }, raser: { hoeren: 20, sehen: 30, schwere: 1 },
    beinahe: { hoeren: 25, sehen: 30, schwere: 2 }, unfall: { hoeren: 60, sehen: 50, schwere: 2 }, angefahren: { hoeren: 25, sehen: 40, schwere: 3 }
  };
  const REGELN = {
    // Hupen der Wagen: steht (unter steht_v) vor einem Läufer auf der Fahrbahn (bis hup_fuss_m) seit hup_fuss_s, vor dem Spieler (bis hup_spieler_m) seit hup_spieler_s, oder ungeduldig
    // (warten über geduld_s des Fahrstils, B3c) hinter einem stehenden Vordermann ohne Rot an der Linie; je Wagen höchstens alle hup_wieder_s
    hup_fuss_s: 6, hup_fuss_m: 8, hup_spieler_s: 4, hup_spieler_m: 12, hup_wieder_s: 10, steht_v: 0.5,
    // Hupen des Spielers: höchstens alle hup_spieler_wieder_s; Ziel der nächste Läufer bis hup_ziel_m vor dem Wagen (± hup_kegel_grad)
    hup_spieler_wieder_s: 1, hup_kegel_grad: 30, hup_ziel_m: 15,
    sirene_s: 4,
    raser_v: 15, raser_quer_m: 8, raser_umkreis_m: 10, raser_wieder_s: 2,
    beinahe_v: 5, beinahe_m: 1.0, beinahe_wieder_s: 5, beinahe_nach_treffer_s: 2, beinahe_auto_m: 0.6, beinahe_auto_dv: 4, bremse_a: 6, bremse_m: 10,
    stoss_v: 2, stoss_wieder_s: 10, treffer_r: 0.3, treffer_wieder_s: 10, sprung_m: 3, nah_m: 16,
    park_l: 4.3, park_b: 1.75,                                  // geparkter Wagen am Bordstein (wie verkehr.js: zaehleStoesse)
    dauer: { schimpfen: [3, 6], schauen: [2, 4], gaffen: [15, 40], fliehen_fahrbahn: [3, 3], fliehen: [8, 15], helfen: [40, 40], melden: [60, 60], liegt: [20, 20] },
    ereignis_dauer_s: 30
  };
  // Reaktion → Art in NPC I (Bewegung und Blick hängen dort an der Art) und Anzeige
  const NPC_ART = { schimpfen: 'schauen', schauen: 'schauen', gaffen: 'gaffen', fliehen: 'fliehen', fliehen_fahrbahn: 'fliehen', helfen: 'einmischen', melden: 'melden', liegt: 'gaffen' };
  const ZEIGE = { schimpfen: 'schimpft', schauen: 'schaut', gaffen: 'gafft', fliehen: 'flieht', fliehen_fahrbahn: 'flieht', helfen: 'hilft', melden: 'ruft Polizei', liegt: 'liegt' };
  // Gewichte (Wahl W30) – rolle: 'ziel' (dem es gilt), 'sah', 'hoerte'; fahrbahn: der Läufer quert gerade die Fahrbahn
  function gewichte(art, rolle, p, fahrbahn) {
    const alt = p.alter === 'alt', g = {};
    if (rolle === 'ziel') {
      g.schimpfen = p.jaehzorn * (alt ? 0.5 : 1); g.schauen = 30;
      if (art === 'hupen') { g.fliehen_fahrbahn = fahrbahn ? 40 : 0; g.ignorieren = 10; } else { g.fliehen = p.angst * 0.4; g.ignorieren = 5; }
      return g;
    }
    const unf = art === 'unfall' || art === 'angefahren';
    if (rolle === 'hoerte') {
      if (unf) { g.schauen = 40; g.gaffen = (100 - p.angst) * 0.3; g.ignorieren = 30; }
      else { const s = { hupen: 15, sirene: 40, raser: 20, beinahe: 30 }[art]; g.schauen = s; g.ignorieren = 100 - s; }
      return g;
    }
    if (unf) {
      g.gaffen = (100 - p.angst) * 0.6; g.helfen = alt ? 0 : (p.gesetz * 0.3 + (100 - p.angst) * 0.3) * (art === 'angefahren' ? 1 : 0.5);
      g.melden = p.gesetz * (art === 'angefahren' ? 0.5 : 0.3); g.fliehen = p.angst * 0.15; g.schauen = 20; g.ignorieren = 5; return g;
    }
    if (art === 'hupen') { g.schauen = 25; g.ignorieren = 75; }
    else if (art === 'sirene') { g.schauen = 60; g.ignorieren = 40; }
    else if (art === 'raser') { g.schauen = 40; g.schimpfen = p.jaehzorn * 0.3; g.ignorieren = 40; }
    else { g.schauen = 40; g.gaffen = (100 - p.angst) * 0.2; g.schimpfen = p.jaehzorn * 0.2; g.ignorieren = 20; }
    return g;
  }
  // ---------- Geometrie: Kasten (Mitte, Richtung, Länge, Breite) ----------
  function kasten(x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w); return { x, y, ax: [c, s], ay: [-s, c], hl: L / 2, hb: B / 2 }; }
  function ecken(k) { const r = []; for (const [i, j] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) r.push([k.x + k.ax[0] * k.hl * i + k.ay[0] * k.hb * j, k.y + k.ax[1] * k.hl * i + k.ay[1] * k.hb * j]); return r; }
  function punktAbstand(k, px, py) {                                     // Abstand eines Punkts zum Kasten (0 innen)
    const dx = px - k.x, dy = py - k.y, u = Math.abs(dx * k.ax[0] + dy * k.ax[1]) - k.hl, v = Math.abs(dx * k.ay[0] + dy * k.ay[1]) - k.hb;
    return Math.hypot(Math.max(0, u), Math.max(0, v));
  }
  function ueberlappen(p, q) {
    for (const ax of [p.ax, p.ay, q.ax, q.ay]) {
      const d = Math.abs((q.x - p.x) * ax[0] + (q.y - p.y) * ax[1]);
      const rp = p.hl * Math.abs(p.ax[0] * ax[0] + p.ax[1] * ax[1]) + p.hb * Math.abs(p.ay[0] * ax[0] + p.ay[1] * ax[1]);
      const rq = q.hl * Math.abs(q.ax[0] * ax[0] + q.ax[1] * ax[1]) + q.hb * Math.abs(q.ay[0] * ax[0] + q.ay[1] * ax[1]);
      if (d > rp + rq) return false;
    }
    return true;
  }
  function kastenAbstand(p, q) { if (ueberlappen(p, q)) return 0; let m = Infinity; for (const e of ecken(p)) m = Math.min(m, punktAbstand(q, e[0], e[1])); for (const e of ecken(q)) m = Math.min(m, punktAbstand(p, e[0], e[1])); return m; }

  class Verkehrsleute {
    // o: verkehr (Verkehr), fuss (Läufer), npc (NPC I, ohne: nur Erkennen), stil (V3.STIL: geduld_s je Fahrstil), spieler_auto () → {x, y, a, v, l, b} | null,
    //    ist_melder (nr) → bool (Polizei I: Melder unterwegs), stumm (true: nichts melden – Gleichlauf-Prüfung)
    constructor(o = {}) {
      this.o = o; this.V = o.verkehr; this.F = o.fuss; this.N = o.npc || null; this.R = REGELN; this.STIL = o.stil || {};
      this.welt = null; this.runde = 0; this.warte = []; this.danach = new Map();
      this.lst = new Map(); this.pst = new Map(); this.gst = new Map(); this.ast = new Map(); this.par = new Map();
      this.c_alt = null; this.t_raser = -1e9; this.t_hupe = -1e9; this.stoss_letzt = null;
      this.z = { geprueft: 0, hupen: 0, sirene: 0, raser: 0, beinahe: 0, unfall: 0, angefahren: 0, unfall_meldung: 0, reaktionen: 0, je: {} };
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.warte.push(e), Object.keys(ARTEN)); }
    r_(s) { return Math.round(s * 30); }                                   // Sekunden → Runden (alle Zeiten des Kerns in ganzen Runden)
    melde(art, x, y, von, daten) {
      this.z[art] = (this.z[art] || 0) + 1; if (this.o.stumm || !this.welt) return null;
      const A = ARTEN[art], tempo = this.welt.uhr.tempo || 30;
      return this.welt.ereignisse.melde(art, { x, y, reichweite: A ? A.hoeren : 0, dauer: this.R.ereignis_dauer_s * tempo, von, daten });
    }
    // ---------- der Spieler hupt (Probe: Taste G im Auto) ----------
    hupe() {
      const c = this.o.spieler_auto && this.o.spieler_auto(); if (!c || !this.F) return false;
      if (this.runde - this.t_hupe < this.r_(this.R.hup_spieler_wieder_s)) return false; this.t_hupe = this.runde;
      const fx = Math.cos(c.a), fy = Math.sin(c.a); let best = null, bd = Infinity;
      for (const m of this.F.leute) { const q = this.F.lage(m), dx = q.x - c.x, dy = q.y - c.y, d = Math.hypot(dx, dy); if (d > this.R.hup_ziel_m || d < 1e-6) continue;
        const w = Math.acos(Math.max(-1, Math.min(1, (dx * fx + dy * fy) / d))) * 180 / Math.PI; if (w > this.R.hup_kegel_grad) continue; if (d < bd) { bd = d; best = m; } }
      this.melde('hupen', c.x, c.y, 'spieler', { wer: 'spieler', auto: 'spieler', ziel: best ? best.nr : null, grund: 'spieler_hupt' });
      return true;
    }
    // ---------- Erkennen: Auto des Spielers ----------
    spieler() {
      const R = this.R, V = this.V, F = this.F, r = this.runde, c = this.o.spieler_auto && this.o.spieler_auto();
      if (!c) { this.c_alt = null; return; }
      const sprung = !!this.c_alt && Math.hypot(c.x - this.c_alt.x, c.y - this.c_alt.y) > R.sprung_m; this.c_alt = { x: c.x, y: c.y };
      const v = Math.abs(c.v || 0), K = kasten(c.x, c.y, c.a, c.l || 4.3, c.b || 1.75), fx = Math.cos(c.a), fy = Math.sin(c.a);
      // Läufer: angefahren (Kontakt beginnt, nicht im Sprung), beinahe (nah vorbei ohne Kontakt, gemeldet beim Verlassen der Nähe), Raser
      let raser = false;
      if (F) for (const m of F.leute) {
        const q = F.lage(m); if (Math.abs(q.x - c.x) > R.nah_m || Math.abs(q.y - c.y) > R.nah_m) { const s = this.lst.get(m.nr); if (s) { s.drin = false; s.kand = false; } continue; }
        const s = this.lst.get(m.nr) || this.lst.set(m.nr, { drin: false, kand: false, t_drin: -1e9, t_bein: -1e9, t_treff: -1e9 }).get(m.nr);
        const d = punktAbstand(K, q.x, q.y), drin = d <= R.treffer_r, nah = d <= R.beinahe_m;
        if (drin && !s.drin && !sprung && v >= R.stoss_v && r - s.t_treff >= this.r_(R.treffer_wieder_s)) { s.t_treff = r; this.melde('angefahren', q.x, q.y, 'spieler', { wer: 'spieler', opfer: m.nr, v: +v.toFixed(1) }); }
        if (drin || sprung) { s.kand = false; if (drin) s.t_drin = r; }
        else if (nah && v >= R.beinahe_v) s.kand = true;
        if (!nah && s.kand) { s.kand = false; if (r - s.t_drin > this.r_(R.beinahe_nach_treffer_s) && r - s.t_bein >= this.r_(R.beinahe_wieder_s)) { s.t_bein = r; this.melde('beinahe', c.x, c.y, 'spieler', { wer: 'spieler', ziel: m.nr, v: +v.toFixed(1) }); } }
        s.drin = drin;
        if (v >= R.raser_v) { const dx = q.x - c.x, dy = q.y - c.y; if (Math.hypot(dx, dy) <= R.raser_umkreis_m && Math.abs(dx * fy - dy * fx) <= R.raser_quer_m) raser = true; }
      }
      if (raser && !sprung && r - this.t_raser >= this.r_(R.raser_wieder_s)) { this.t_raser = r; this.melde('raser', c.x, c.y, 'spieler', { wer: 'spieler', v: +v.toFixed(1) }); }
      // Wagen des Verkehrs: Zusammenstoß (Kontakt beginnt) und knapp vorbei
      if (V) for (const a of V.autos) {
        const qa = V.koerper(a); if (Math.abs(qa.x - c.x) > R.nah_m || Math.abs(qa.y - c.y) > R.nah_m) { const s = this.pst.get(a.nr); if (s) { s.drin = false; s.kand = false; } continue; }
        const s = this.pst.get(a.nr) || this.pst.set(a.nr, { drin: false, kand: false, t_unf: -1e9, t_drin: -1e9 }).get(a.nr);
        const kb = V.kasten(a), drin = ueberlappen(K, kb), gap = drin ? 0 : kastenAbstand(K, kb);
        const dvx = (c.v || 0) * fx - a.v * Math.cos(qa.a), dvy = (c.v || 0) * fy - a.v * Math.sin(qa.a), dv = Math.hypot(dvx, dvy);
        if (drin && !s.drin && !sprung && dv >= R.stoss_v && r - s.t_unf >= this.r_(R.stoss_wieder_s)) { s.t_unf = r; this.melde('unfall', (c.x + qa.x) / 2, (c.y + qa.y) / 2, 'spieler', { wer: 'spieler', auto: a.nr, v: +dv.toFixed(1) }); }
        if (drin || sprung) { s.kand = false; if (drin) s.t_drin = r; }
        else if (gap <= R.beinahe_auto_m && dv >= R.beinahe_auto_dv) s.kand = true;
        if (gap > R.beinahe_auto_m && s.kand) { s.kand = false; if (r - s.t_drin > this.r_(R.beinahe_nach_treffer_s)) {
          this.melde('beinahe', c.x, c.y, 'spieler', { wer: 'spieler', auto: a.nr, v: +dv.toFixed(1) });
          const st = this.astand(a); if (r - st.t_hup >= this.r_(R.hup_wieder_s)) { st.t_hup = r; this.melde('hupen', qa.x, qa.y, 'verkehr', { wer: 'verkehr', auto: a.nr, ziel: 'spieler', grund: 'beinahe' }); } } }
        s.drin = drin;
      }
      // geparkte Wagen am Bordstein (Belegung 'fest', stehendes Taxi 'taxi')
      if (V && V.parkGitter) for (const p of V.parkGitter.get(Math.floor(c.x / 12) + ',' + Math.floor(c.y / 12)) || []) {
        const b = V.belegt.get(p.id), s = this.gst.get(p.id) || this.gst.set(p.id, { drin: false, t_unf: -1e9 }).get(p.id);
        const drin = (b === 'fest' || b === 'taxi') && ueberlappen(K, kasten(p.x, p.y, p.a, R.park_l, R.park_b));
        if (drin && !s.drin && !sprung && v >= R.stoss_v && r - s.t_unf >= this.r_(R.stoss_wieder_s)) { s.t_unf = r; this.melde('unfall', p.x, p.y, 'spieler', { wer: 'spieler', geparkt: p.id, v: +v.toFixed(1) }); }
        s.drin = drin;
      }
    }
    astand(a) { return this.ast.get(a.nr) || this.ast.set(a.nr, { steh: 0, t_hup: -1e9, t_sir: -1e9, t_bre: -1e9, v0: a.v, tz: null }).get(a.nr); }
    // ---------- Erkennen: Wagen des Verkehrs (Hupen, Sirene, starkes Bremsen vor einem Läufer) ----------
    verkehr() {
      const R = this.R, V = this.V, r = this.runde; if (!V) return;
      const fh = V.fussHindernisse || [], sh = V.hindernisse || [];
      for (const a of V.autos) {
        const st = this.astand(a), q = () => V.koerper(a);
        st.steh = a.v < R.steht_v ? st.steh + 1 : 0;
        if (a.einsatz && r - st.t_sir >= this.r_(R.sirene_s)) { st.t_sir = r; const k = q(); this.melde('sirene', k.x, k.y, 'verkehr', { wer: 'verkehr', auto: a.nr }); }
        // starkes Bremsen mit einem Läufer auf der Fahrbahn vor sich (Verkehr rechnet jede 3. Runde: Tempo-Änderung je Rechenschritt)
        if (st.tz !== V.zeit) { const dtv = st.tz === null ? 0 : V.zeit - st.tz;
          if (dtv > 0 && (st.v0 - a.v) / dtv > R.bremse_a && fh.length && r - st.t_bre >= this.r_(R.beinahe_wieder_s)) { const h = this.naechster(a, fh, R.bremse_m);
            if (h) { st.t_bre = r; const k = q(); this.melde('beinahe', k.x, k.y, 'verkehr', { wer: 'verkehr', auto: a.nr, ziel: h.fuss }); } }
          st.v0 = a.v; st.tz = V.zeit; }
        if (!st.steh || r - st.t_hup < this.r_(R.hup_wieder_s)) continue;
        let ziel, grund = null;
        if (fh.length && st.steh >= this.r_(R.hup_fuss_s)) { const h = this.naechster(a, fh, R.hup_fuss_m); if (h) { ziel = h.fuss; grund = 'laeufer'; } }
        if (!grund && sh.length && st.steh >= this.r_(R.hup_spieler_s) && V.hindernis(a, sh, R.hup_spieler_m) < R.hup_spieler_m) { ziel = 'spieler'; grund = 'spieler'; }
        if (!grund) { const g = (this.STIL[a.fahrstil] || this.STIL.normal || { geduld_s: 25 }).geduld_s;
          if (a.warten > g) { const seg = V.seg.get(a.seg); if (seg && seg.art === 'spur' && !V.amRot(seg)) { const i = seg.autos.indexOf(a), vor = i > 0 ? seg.autos[i - 1] : null; if (vor && vor.v < R.steht_v) { ziel = null; grund = 'ungeduld'; } } } }
        if (!grund) continue;
        st.t_hup = r; const k = q(); this.melde('hupen', k.x, k.y, 'verkehr', { wer: 'verkehr', auto: a.nr, ziel, grund });
      }
      // Zusammenstöße im Verkehr selbst (soll nie sein): neue Einträge der Liste des Verkehrs, je Paar höchstens alle stoss_wieder_s
      const L = V.stoesse || []; let neu = []; for (let i = L.length - 1; i >= 0 && L[i] !== this.stoss_letzt; i--) neu.push(L[i]); if (L.length) this.stoss_letzt = L[L.length - 1];
      for (const s of neu.reverse()) { if (s.wie !== 'welt') continue; const key = Math.min(s.a[0], s.b[0]) + ',' + Math.max(s.a[0], s.b[0]), t0 = this.par.get(key) ?? -1e9; if (r - t0 < this.r_(R.stoss_wieder_s)) continue;
        this.par.set(key, r); const A = V.autos.find(x => x.nr === s.a[0]), B = V.autos.find(x => x.nr === s.b[0]); if (!A || !B) continue; const ka = V.koerper(A), kb = V.koerper(B);
        this.melde('unfall', (ka.x + kb.x) / 2, (ka.y + kb.y) / 2, 'verkehr', { wer: 'verkehr', autos: [A.nr, B.nr] }); }
    }
    naechster(a, liste, weit) { let best = null, bd = weit; for (const h of liste) { const d = this.V.hindernis(a, [h], weit); if (d < bd) { bd = d; best = h; } } return best; }
    // ---------- Reagieren ----------
    wahr(q, ox, oy, A, stunde) {
      const N = this.N, NR = N.R, d = Math.hypot(ox - q.x, oy - q.y), sw = A.sehen * (N.nacht(stunde) ? NR.nacht_faktor : 1);
      if (d > Math.max(sw, A.hoeren)) return { sah: false, hoerte: false, d };
      let w = Math.atan2(oy - q.y, ox - q.x) - q.a; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 180 / Math.PI; const f = N.frei(q.x, q.y, ox, oy);
      return { sah: d <= sw && (d <= NR.rundum_m || w <= NR.blickfeld_grad) && f, hoerte: d <= A.hoeren * (f ? 1 : NR.wand_hoeren), d };
    }
    starte(m, wahl, schwere, ort, ev) {
      const D = this.R.dauer[wahl], dauer = D[0] === D[1] ? D[0] : this.zufall.zwischen(D[0], D[1]);
      this.N.starte(m, NPC_ART[wahl], schwere, ort, ev, dauer); const r = this.N.r.get(m.nr); if (r) { r.zeige = ZEIGE[wahl]; r.vl = true; }
      this.z.reaktionen++; this.z.je[wahl] = (this.z.je[wahl] || 0) + 1;
    }
    waehle(art, rolle, m) { const g = gewichte(art, rolle, this.N.profil(m), this.fahrbahn(m)), paare = Object.entries(g).filter(e => e[1] > 0); return paare.length ? this.zufall.gewichtet(paare) : 'ignorieren'; }
    fahrbahn(m) { const K = this.F.K && this.F.K[m.e]; return !!(K && K[2] === 'uebergang' && m.quert); }
    reagiere(e) {
      const A = ARTEN[e.art], d = e.daten || {}, ort = [e.x, e.y], N = this.N, F = this.F, stunde = this.welt.uhr.stunde, unf = e.art === 'unfall' || e.art === 'angefahren';
      let gemeldet = false;
      for (const m of F.leute) {
        if (d.opfer === m.nr) { this.starte(m, 'liegt', A.schwere, ort, e.nr); continue; }
        if (this.o.ist_melder && this.o.ist_melder(m.nr)) continue;
        const cur = N.r.get(m.nr);
        if (cur && cur.schwere >= A.schwere) { if (e.art === 'beinahe' && d.ziel === m.nr && cur.art === 'ausweichen') this.danach.set(m.nr, { art: e.art, ort, ev: e.nr }); continue; }
        const w = this.wahr(F.lage(m), ort[0], ort[1], A, stunde); if (!w.sah && !w.hoerte) continue;
        const rolle = d.ziel === m.nr ? 'ziel' : w.sah ? 'sah' : 'hoerte', wahl = this.waehle(e.art, rolle, m); if (wahl === 'ignorieren') continue;
        this.starte(m, wahl, A.schwere, ort, e.nr);
        if (wahl === 'melden' && unf && !gemeldet) { gemeldet = true; this.z.unfall_meldung++; if (!this.o.stumm) this.welt.ereignisse.melde('unfall_meldung', { x: e.x, y: e.y, reichweite: 0, dauer: 60 * (this.welt.uhr.tempo || 30), von: 'verkehrsleute', daten: { ereignis: e.nr, art: e.art, nr: m.nr } }); }
      }
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; this.z.geprueft++;
      this.spieler(); this.verkehr();
      if (this.N && this.F) {
        const w = this.warte; this.warte = []; for (const e of w) this.reagiere(e);
        // wer ausgewichen ist und dabei beinahe angefahren wurde, reagiert danach (Schimpfen nach dem Ausweichen)
        if (this.danach.size) { const da = new Map(this.F.leute.map(m => [m.nr, m]));
          for (const [nr, x] of [...this.danach]) { const m = da.get(nr); if (!m) { this.danach.delete(nr); continue; } const cur = this.N.r.get(nr); if (cur && cur.art === 'ausweichen') continue;
            this.danach.delete(nr); if (cur && cur.schwere >= ARTEN[x.art].schwere) continue; const wahl = this.waehle(x.art, 'ziel', m); if (wahl !== 'ignorieren') this.starte(m, wahl, ARTEN[x.art].schwere, x.ort, x.ev); } }
      } else this.warte = [];
      // Zustände für Läufer und Wagen, die es nicht mehr gibt, aufräumen
      if (this.runde % 300 === 0) {
        if (this.F) { const da = new Set(this.F.leute.map(m => m.nr)); for (const k of [...this.lst.keys()]) if (!da.has(k)) this.lst.delete(k); }
        if (this.V) { const da = new Set(this.V.autos.map(a => a.nr)); for (const k of [...this.ast.keys()]) if (!da.has(k)) this.ast.delete(k); for (const k of [...this.pst.keys()]) if (!da.has(k)) this.pst.delete(k); }
      }
    }
    pruefe() { let ohne = 0; if (this.F && this.danach.size) { const da = new Set(this.F.leute.map(m => m.nr)); for (const k of this.danach.keys()) if (!da.has(k)) ohne++; } return { danach_ohne_laeufer: ohne }; }
    zustand() { const z = this.z; return [z.hupen, z.sirene, z.raser, z.beinahe, z.unfall, z.angefahren, z.unfall_meldung, z.reaktionen, this.danach.size]; }
  }

  const VL = { Verkehrsleute, ARTEN, REGELN, gewichte, kasten, punktAbstand, kastenAbstand };
  if (typeof module !== 'undefined' && module.exports) module.exports = VL;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Verkehrsleute3: VL });
})(typeof window !== 'undefined' ? window : globalThis);
