// THE BLOCK – Straßenrennen bei Nacht für Karte 3 (Spur B, Paket B9; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0754-ausbau-b;
// Bauzettel docs/plan/bauzettel-rennen-ab.md; Prüfung test/k3-rennen.cjs). Läuft ohne Bild in Node und im Browser, Stufe 'folgen', fester Spielschritt, eigener Zufallsstrang 'rennen'.
// Drei Treffpunkte an Hauptstraßen (Daten D.k3rn), nur nachts. Im Wagen am Treffpunkt: Einsatz an die Szene, Strecke jedes Mal neu entlang des Spurnetzes (Runde, sonst Sprint),
// Tore alle 54 m, drei Gegner auf der Strecke (mit Kurventempo aus dem Radius), Platz wie im alten Spiel, Sieg zahlt den doppelten Einsatz (Schwarzgeld).
// Während des Rennens setzt die Blase keine neuen Wagen auf die Strecke (V.gesperrt, verkehr.js markiert); ungesehene Wagen des Zufallsverkehrs nimmt der Kern beim Start herunter.
// Fans und Absperrautos sind Lagen für die Probe (Platzhalter), das Tuningtreffen sperrt freie Bordsteinplätze am Treffpunkt. Das Rennen ist keine Tat (1996 Ordnungswidrigkeit, § 29 StVO).
// Abhängigkeiten als Übergabe (F68): Verkehr V, Geld G, Polizei I P (Fahndung), Daten D.k3rn, Bordsteinplätze, Auto des Spielers (spieler_auto, lage, an_start), Sicht, frei().
// Unverändert außer der markierten Stelle in verkehr.js: alle Kerne, fahren.js, Motor. Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (W55–W58 in docs/plan/wahlen-b.md). Kein Code aus dem alten Spiel.
(function (wurzel) {
  'use strict';
  const REGELN = {
    nacht_von: 21, nacht_bis: 6,                 // wie Polizei I (W55)
    start_m: 15, steht_v: 1, count_s: 3,         // Start im Wagen, stehend, bis 15 m vom Treffpunkt; Countdown (W56)
    einsatz: 500, gewinn_mal: 2,                 // preise.json rennen; Sieg = doppelter Einsatz. Die Gegner kommen von außerhalb (Geld-Quelle/Senke 'auswaerts'): ihre Einsätze kommen mit, der Rest der Kasse geht mit ihnen (W56)
    min_m: 600, max_m: 1620, runde_m: 40, versuche: 26, grade: 0.62, zurueck: 0.8, grade_w: 0.35,   // Strecke (altes Spiel: 170/540 Felder, 62 %, ¾ zurück mit 80 %, 26 Versuche) (W57)
    tor_m: 54, tor_r: 12, verfahren_m: 270, schritt_m: 5,   // Tore alle 18 Felder, bis 12 m; verfahren ab 90 Feldern; Wegpunkte alle 5 m (W57)
    spitze: 30, kraft: [0.9, 0.955, 1.01], anfahren: 3.5, bremsen: 7, quer: 7, fenster_m: 20, start_ab: 2.4, start_je: 1.6,   // Gegner (W58)
    fan_m: 21, fan_seite: 7, absperr: 0.5,       // Fans und Absperrautos (altes Spiel: Hälfte) (W58)
    szene_m: 40, szene_max: 6, szene_nah: 150, szene_weg: 170, takt: 15,   // Tuningtreffen (W58)
    sp_runden: 30
  };
  const breite = l => (l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75);
  const zustandVon = w => (w && w.zustand !== undefined ? w.zustand : 100);
  const winkel = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const MARKE = 'rennen';

  class Rennen {
    constructor(o) {
      if (!o || !o.verkehr || !o.daten) throw new Error('Rennen braucht den Verkehr (o.verkehr) und die Daten (o.daten = D.k3rn)');
      this.o = o; this.V = o.verkehr; this.G = o.geld || null; this.P = o.polizei || null; this.D = o.daten; this.R = Object.assign({}, REGELN, o.regeln || {});
      if (this.D.einsatz) this.R.einsatz = this.D.einsatz;
      this.treffs = this.D.treffs || []; this.parken = o.parken || []; this.spieler_auto = o.spieler_auto || (() => null); this.lage = o.lage || (w => w);
      this.an_start = o.an_start || ((w, x, y, a) => { w.x = x; w.y = y; w.a = a; w.v = 0; }); this.sichtbar = o.sichtbar || (() => false); this.frei = o.frei || (() => null);
      this.lage_auf = (o.v3 && o.v3.lage) || (wurzel.K3 && wurzel.K3.Verkehr3 && wurzel.K3.Verkehr3.lage) || (typeof require !== 'undefined' ? require('./verkehr.js').lage : null);
      this.welt = null; this.Z = null; this.runde = 0;
      this.phase = null; this.kurs = null; this.gegner = []; this.fans = []; this.idx = 0; this.t = 0; this.cd = 0; this.platz = 1; this.ergebnis = null; this.treff = null;
      this.szene = new Map();
      this.z = { starts: 0, gewonnen: 0, verloren: 0, abgelehnt: 0, fort: 0 };
    }
    verbinde(welt) { this.welt = welt; this.Z = welt.zufall.strang('rennen'); }
    melde(art, daten) { const s = this.welt.spieler; return this.welt.ereignisse.melde(art, { x: s.x, y: s.y, reichweite: 0, dauer: 10 * this.welt.uhr.tempo, von: 'rennen', daten }); }
    nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    aktiv() { const s = this.welt.uhr.stunde; return s >= this.R.nacht_von || s < this.R.nacht_bis; }
    wo() { const c = this.spieler_auto(); if (c) { const q = this.lage(c); return { x: q.x, y: q.y, v: q.v || 0 }; } const s = this.welt.spieler; return { x: s.x, y: s.y, v: 0 }; }
    sicht_p() { const sp = this.welt.spieler; return p => this.sichtbar(p, sp); }

    // ---------- Start ----------
    starte() {
      const R = this.R; if (this.phase) return this.nein('laeuft');
      if (!this.aktiv()) return this.nein('tag');
      const w = this.spieler_auto(); if (!w) return this.nein('zu_fuss');
      const fr = this.frei(); if (fr) return this.nein(fr);
      const q = this.wo(); if (Math.abs(q.v) >= R.steht_v) return this.nein('faehrt');
      let Tf = null, bd = Infinity; for (const t of this.treffs) { const d = Math.hypot(t.x - q.x, t.y - q.y); if (d <= R.start_m && d < bd) { bd = d; Tf = t; } }
      if (!Tf) return this.nein('zu_weit');
      if (this.P && this.P.fahndung && this.P.fahndung.stufe > 0) return this.nein('fahndung');
      if (zustandVon(w) <= 0 || w.kaputt) return this.nein('kaputt');
      if (!this.G) return this.nein('kein_geld');
      const B = this.G.stand('sp:bar'); if (!B || B.s + B.w < R.einsatz * 100) return this.nein('zu_wenig');
      const K = this.bauen(Tf); if (!K) return this.nein('keine_strecke');
      this.G.topf('npc:rennszene', 'npc', 'rennszene (Platzhalter)');
      if (!this.G.bezahle('npc:rennszene', R.einsatz * 100, { grund: 'rennen' })) return this.nein('zu_wenig');
      this.G.schoepfe('npc:rennszene', R.einsatz * 100 * R.kraft.length, 'w', 'auswaerts');
      this.kurs = K; this.treff = Tf; this.phase = 'count'; this.cd = R.count_s; this.t = 0; this.idx = 0; this.platz = 1; this.ergebnis = null; this.z.starts++;
      this.szene_ab();
      this.gegner = R.kraft.map((k, i) => ({ id: 'G' + (i + 1), modell: (this.D.gegner || [])[i] || null, s: -(R.start_ab + R.start_je * i), v: 0, vmax: R.spitze * k, ziel_t: null, prof: null }));
      for (const g of this.gegner) g.prof = this.profil(g.vmax);
      this.fans = this.fans_legen(K);
      // Verkehr: Strecke sperren, ungesehene Wagen des Zufallsverkehrs herunter
      const V = this.V, auf = new Set(K.segs), sicht = this.sicht_p();
      V.gesperrt = new Set(K.segs.map(id => V.seg.get(id)).filter(s => s.art === 'spur').map(s => s.r));
      for (const a of [...V.autos]) if (!a.typ && !a.einsatz && auf.has(a.seg) && !V.imBlick(a, sicht)) { V.entferne(a, 'rennen', sicht); this.z.fort++; }
      const s0 = K.weg[0], s1 = K.weg[1]; this.an_start(w, s0.x, s0.y, Math.atan2(s1.y - s0.y, s1.x - s0.x));
      this.melde('rennen_start', { treff: Tf.id, laenge: Math.round(K.laenge), runde: K.runde });
      return { ok: true, kurs: K };
    }

    // ---------- Strecke ----------
    bauen(Tf) {
      const R = this.R, V = this.V, sid = 'S' + Tf.r + '_' + Tf.i, s0 = V.seg.get(sid); if (!s0) return null;
      const st = this.lage_auf(s0.L, Tf.d); let beste = null;
      for (let v = 0; v < R.versuche; v++) {
        const segs = [sid], P = [[st.x, st.y]]; let L = 0, seg = s0, zu = false;
        const dazu = (pts, ab) => { for (const p of pts) { const l = P[P.length - 1]; const d = Math.hypot(p[0] - l[0], p[1] - l[1]); if (d < 1e-6) continue; P.push([p[0], p[1]]); L += d;
          if (ab && L >= R.min_m && Math.hypot(p[0] - st.x, p[1] - st.y) <= R.runde_m) return true; } return false; };
        // erste Spur ab dem Treffpunkt
        { const Lp = s0.L.p, S = s0.L.s; const rest = []; for (let k = 0; k < Lp.length; k++) if (S[k] > Tf.d) rest.push(Lp[k]); dazu(rest, false); }
        for (let n = 0; n < 400 && !zu && L <= R.max_m; n++) {
          if (seg.art !== 'spur' || !seg.raus.length) break;
          let opts = seg.raus.map(b => V.seg.get('B' + b)).filter(b => b && V.seg.get(b.nach));
          const ohneGasse = opts.filter(b => { const r = V.N.richtungen[V.seg.get(b.nach).r]; return r && r.kl !== 'gasse'; }); if (ohneGasse.length) opts = ohneGasse;
          if (!opts.length) break;
          const Lp = seg.L.p, a0 = Math.atan2(Lp[Lp.length - 1][1] - Lp[Lp.length - 2][1], Lp[Lp.length - 1][0] - Lp[Lp.length - 2][0]);
          let b;
          if (L > R.min_m * 0.75) { const e = x => { const q = V.seg.get(x.nach).L.p; const p = q[q.length - 1]; return Math.hypot(p[0] - st.x, p[1] - st.y); };
            const so = opts.slice().sort((x, y) => e(x) - e(y) || (x.id < y.id ? -1 : 1)); b = so[this.Z.zahl() < R.zurueck ? 0 : Math.min(1, so.length - 1)]; }
          else { const dir = x => { const q = V.seg.get(x.nach).L.p; return Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]); }; const gr = opts.filter(x => winkel(dir(x), a0) < R.grade_w);
            b = gr.length && this.Z.zahl() < R.grade ? gr[this.Z.ganz(gr.length)] : opts[this.Z.ganz(opts.length)]; }
          segs.push(b.id); if (dazu(b.L.p, true)) { zu = true; break; }
          const nx = V.seg.get(b.nach); segs.push(nx.id); if (dazu(nx.L.p, true)) { zu = true; break; }
          seg = nx;
        }
        if (zu && L >= R.min_m && L <= R.max_m) return this.fertig(P, segs, true);
        if (L >= R.min_m && (!beste || L > beste.L)) beste = { P, segs, L };
      }
      // keine Runde: Sprint auf dem längsten Versuch, höchstens max_m
      if (!beste) return null;
      const P = [beste.P[0]]; let L = 0; for (let k = 1; k < beste.P.length; k++) { const d = Math.hypot(beste.P[k][0] - P[P.length - 1][0], beste.P[k][1] - P[P.length - 1][1]); if (L + d > R.max_m) break; P.push(beste.P[k]); L += d; }
      return this.fertig(P, beste.segs, false);
    }
    fertig(P, segs, runde) {
      const R = this.R, W = []; let s = 0, rest = 0; W.push({ x: P[0][0], y: P[0][1], s: 0 });
      for (let k = 1; k < P.length; k++) { const ax = P[k - 1][0], ay = P[k - 1][1], dx = P[k][0] - ax, dy = P[k][1] - ay, d = Math.hypot(dx, dy); let u = R.schritt_m - rest;
        while (u <= d + 1e-9) { s += R.schritt_m; W.push({ x: ax + dx * u / d, y: ay + dy * u / d, s }); u += R.schritt_m; } rest = d - (u - R.schritt_m); }
      const E = P[P.length - 1], L = s + rest; if (rest > 1e-6) W.push({ x: E[0], y: E[1], s: L });
      const tore = []; for (let t = R.tor_m; t < L - 20; t += R.tor_m) { const q = this.bei(W, t); tore.push({ x: q.x, y: q.y, s: t }); } tore.push({ x: E[0], y: E[1], s: L });
      return { weg: W, segs, laenge: L, runde, tore, start: { x: W[0].x, y: W[0].y } };
    }
    bei(W, s) { if (s <= 0) return W[0]; let lo = 0, hi = W.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (W[m].s < s) lo = m; else hi = m; }
      const a = W[lo], b = W[hi], u = (s - a.s) / ((b.s - a.s) || 1); return { x: a.x + (b.x - a.x) * Math.max(0, Math.min(1, u)), y: a.y + (b.y - a.y) * Math.max(0, Math.min(1, u)) }; }
    // Kurvenradius an Wegpunkt i: Richtungsänderung über ±fenster/2 (verkehr.md Regel 4)
    radius(W, i) { const h = Math.round(this.R.fenster_m / 2 / this.R.schritt_m), a = W[Math.max(0, i - h)], b = W[i], c = W[Math.min(W.length - 1, i + h)];
      const d = winkel(Math.atan2(c.y - b.y, c.x - b.x), Math.atan2(b.y - a.y, b.x - a.x)), L = Math.hypot(b.x - a.x, b.y - a.y) + Math.hypot(c.x - b.x, c.y - b.y); return d < 1e-6 ? Infinity : L / d; }
    // Tempo-Profil: Kurventempo √(quer · r), Spitze, rechtzeitig gebremst
    profil(vmax) { const R = this.R, W = this.kurs.weg, p = W.map((_, i) => Math.min(vmax, Math.sqrt(R.quer * this.radius(W, i))));
      for (let i = p.length - 2; i >= 0; i--) { const ds = W[i + 1].s - W[i].s; p[i] = Math.min(p[i], Math.sqrt(p[i + 1] * p[i + 1] + 2 * R.bremsen * ds)); } return p; }
    fans_legen(K) { const R = this.R, F = []; for (let s = R.fan_m; s < K.laenge; s += R.fan_m) { const a = this.bei(K.weg, s - 1), b = this.bei(K.weg, s + 1), q = this.bei(K.weg, s), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d;
      for (const sg of [-1, 1]) { const x = q.x + nx * sg * R.fan_seite, y = q.y + ny * sg * R.fan_seite, ab = this.Z.zahl() < R.absperr;
        // wer an einer engen Ecke auf einem anderen Stück der Strecke stünde, bleibt weg
        if (K.weg.some(p => Math.hypot(p.x - x, p.y - y) < R.fan_seite - 1)) continue; F.push({ x, y, absperr: ab }); } } return F; }

    // ---------- Ende ----------
    ende(gewonnen, grund) {
      if (!this.phase) return; const R = this.R; let dm = 0;
      if (gewonnen && this.G) { dm = R.einsatz * R.gewinn_mal; if (!this.G.buche_schwarz('npc:rennszene', 'sp:bar', dm * 100, 'rennen')) dm = 0; }
      // der Rest der Kasse geht mit den Gegnern aus der Stadt
      if (this.G) { const K = this.G.stand('npc:rennszene'); if (K && K.s + K.w > 0) this.G.vernichte('npc:rennszene', K.s + K.w, 'auswaerts'); }
      this.ergebnis = { gewonnen: !!gewonnen, platz: this.platz, grund, t: this.t, dm };
      if (gewonnen) this.z.gewonnen++; else this.z.verloren++;
      this.phase = null; this.gegner = []; this.fans = []; if (this.V.gesperrt) this.V.gesperrt = new Set();
      this.melde('rennen_ende', { gewonnen: !!gewonnen, platz: this.platz, grund, dm });
    }

    // ---------- Tuningtreffen: nachts ohne Rennen, wenn der Spieler nah ist ----------
    szene_ab(id) { for (const [k, L] of [...this.szene]) { if (id !== undefined && k !== id) continue; for (const p of L) if (this.V.belegt.get(p) === MARKE) this.V.belegt.delete(p); this.szene.delete(k); } }
    szene_auf(Tf) {
      const R = this.R, V = this.V, K = this.parken.filter(p => Math.abs(p.x - Tf.x) <= R.szene_m && Math.abs(p.y - Tf.y) <= R.szene_m && Math.hypot(p.x - Tf.x, p.y - Tf.y) <= R.szene_m && !V.belegt.has(p.id) && !(V.belegt.verbot && V.belegt.verbot(p.id)))
        .sort((a, b) => Math.hypot(a.x - Tf.x, a.y - Tf.y) - Math.hypot(b.x - Tf.x, b.y - Tf.y) || (a.id < b.id ? -1 : 1)).slice(0, R.szene_max);
      for (const p of K) V.belegt.set(p.id, MARKE); this.szene.set(Tf.id, K.map(p => p.id));
    }

    // ---------- Stufe 'folgen' ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const R = this.R;
      if (!this.phase) {
        if (this.runde % R.takt === 0) { const sp = welt.spieler, n = this.aktiv();
          for (const Tf of this.treffs) { const d = Math.hypot(sp.x - Tf.x, sp.y - Tf.y), da = this.szene.has(Tf.id);
            if (n && d < R.szene_nah && !da) this.szene_auf(Tf); else if (da && (!n || d > R.szene_weg)) this.szene_ab(Tf.id); } }
        return;
      }
      const w = this.spieler_auto();
      if (!w) return this.ende(false, 'ausgestiegen');
      if (zustandVon(w) <= 0 || w.kaputt) return this.ende(false, 'kaputt');
      if (this.phase === 'count') { this.cd -= dt; if (this.cd <= 1e-9) this.phase = 'fahrt'; return; }
      this.t += dt; const K = this.kurs, q = this.wo();
      // Tore des Spielers der Reihe nach
      const z = K.tore[this.idx]; if (z && Math.hypot(q.x - z.x, q.y - z.y) <= R.tor_r) { this.idx++; if (this.idx >= K.tore.length) { this.platzRechnen(q); this.platz = 1 + this.gegner.filter(g => g.ziel_t !== null).length; return this.ende(this.platz === 1, 'ziel'); } }
      // Gegner
      for (const g of this.gegner) {
        if (g.ziel_t !== null) continue;
        // erlaubt: das Profil hier und die Bremskurve zum nächsten Wegpunkt (gleichmäßig mit höchstens R.bremsen verzögert)
        const i0 = Math.max(0, Math.min(K.weg.length - 1, Math.floor(g.s / R.schritt_m))), i1 = Math.min(K.weg.length - 1, i0 + 1), erl = Math.min(g.prof[i0], Math.sqrt(g.prof[i1] * g.prof[i1] + 2 * R.bremsen * Math.max(0, K.weg[i1].s - g.s)));
        g.v = Math.min(g.v + R.anfahren * dt, erl); g.s += g.v * dt;
        if (g.s >= K.laenge) { g.s = K.laenge; g.v = 0; g.ziel_t = this.t; }
      }
      this.platzRechnen(q);
      const z2 = K.tore[this.idx]; if (z2 && Math.hypot(q.x - z2.x, q.y - z2.y) > R.verfahren_m) return this.ende(false, 'verfahren');
    }
    // Platz wie im alten Spiel: mehr Tore vorn, bei Gleichstand näher am nächsten Tor
    platzRechnen(q) { const K = this.kurs, z = K.tore[this.idx], mein = this.idx - (z ? Math.hypot(q.x - z.x, q.y - z.y) / 400 : 0); let vorn = 1;
      for (const g of this.gegner) { let n = 0; while (n < K.tore.length && K.tore[n].s <= g.s) n++; const zt = K.tore[n], p = this.bei(K.weg, g.s); const sein = n - (zt ? Math.hypot(p.x - zt.x, p.y - zt.y) / 400 : 0); if (sein > mein) vorn++; }
      this.platz = vorn; }
    lage_gegner(g) { const K = this.kurs, a = this.bei(K.weg, Math.max(0, g.s)), b = this.bei(K.weg, Math.max(0, g.s) + 1); return { x: a.x, y: a.y, a: Math.atan2(b.y - a.y, b.x - a.x) }; }
    // Gleichlauf: ohne Rennen und Treffen nichts
    zustand() {
      if (!this.phase && !this.szene.size) return [];
      const z = [this.phase === 'count' ? 1 : this.phase === 'fahrt' ? 2 : 0, this.idx, Math.round(this.t * 30), this.szene.size];
      for (const g of this.gegner) z.push(g.s, g.v); for (const [, L] of this.szene) z.push(L.length); return z;
    }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser: nachts 23 Uhr im Wagen am ersten Treffpunkt, Geld, Start, 10 s
  function probelauf(GS, M, D, saat = 9) {
    const Tf = D.k3rn.treffs[0];
    const T = GS.baue(M, D, { saat, start: 23 * 3600, messen: false, nur: ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'autoklau', 'schaden', 'rennen'], spieler: { x: Tf.x, y: Tf.y, blick: 0, tempo: 0 } });
    T.W.schritt(); T.auto = { id: 'P1', farbe: 1, x: Tf.x, y: Tf.y, a: 0, v: 0, l: 4.3, b: 1.75 }; if (T.G) T.G.schoepfe('sp:bar', 100000, 'w', 'entwickler');
    const r = T.RN ? T.RN.starte() : null; T.W.laufe_echt(10);
    return { summe: T.W.pruefsumme(), ok: !!(r && r.ok), laenge: r && r.ok ? Math.round(r.kurs.laenge) : 0, gegner: T.RN ? T.RN.gegner.map(g => g.s.toFixed(1)).join('/') : '' };
  }

  const RN = { Rennen, REGELN, MARKE, probelauf, breite };
  if (typeof module !== 'undefined' && module.exports) module.exports = RN; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Rennen3: RN });
})(typeof window !== 'undefined' ? window : globalThis);
