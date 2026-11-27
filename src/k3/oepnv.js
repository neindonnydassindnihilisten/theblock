// THE BLOCK – ÖPNV I für Karte 3: Buslinien mit Halten, Fahrplan im festen Takt, fern als Fahrplan, nah als Bus im Verkehr, Fahrschein am Automaten
// (Gamedesign-Lauf 9, 26.11.2026, Auftrag 2026-11-26-0929-gamedesign; Bauzettel docs/plan/bauzettel-oepnv-gd.md). Läuft ohne Bild in Node und im Browser,
// Stufe 'folgen' nach dem Verkehr, eigener Zufallsstrang 'oepnv'. Sitzt auf dem Verkehr (verkehr.js, unverändert) wie der Lieferwagen: der nahe Bus ist ein
// Auto mit Auftrag „nächster Halt“ (parkziel = Schlüssel des Halts); am Halt nimmt der Verkehr ihn heraus, der Kern setzt ihn in derselben Runde wieder
// an dieselbe Stelle und hält ihn dort fest (der Verkehr dahinter wartet). Fern ist er nur seine Lage im Fahrplan plus Verspätung.
// Abhängigkeiten als Übergabe (F68): Verkehr V, Geld G, sichtbar(p), Daten (oepnv-daten.json). Vorbilder: GTA 2 („Den Bus gibt es nur, wenn eine Haltestelle
// im Bild ist“), GTA 3–V (Szenen fahren feste Stücke), Studie R10 (Auftrag je Auto) – verbindungen.md 1; erfahrungen.md 4 („eine echte Linie, die ihre Runde fährt“).
// Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar (Bauzettel Abschnitt 4). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    takt: 3600, halt_s: 8, wende_s: 20, faktor: 0.7, von: 5 * 3600, bis: 23 * 3600, versatz: { L1: 0, L2: 1200, L3: 2400 },
    erz_m: [110, 255], weg_m: 260, ecke_m: 15, halt_frei_m: 15, bus_l: 12, v_start: 0.7, preis_pf: 320, automat_m: 3, takt_runden: 3, plaetze: 8, hierher_s: 60,
    halten_s: 60, luecke_m: 8, muendung_m: 40, rand_m: 1        // Lauf 14: halten_s = halber Takt des Busses (A); luecke_m, muendung_m wie platzFrei in verkehr.js; rand_m A
  };
  const SCHLUESSEL = 'HALT:', MARKE = 'oepnv';
  const V3lage = (o, q) => o.lage_auf(o.V.seg.get(q.seg).L, q.d);                // Lage eines Punkts (Stück, d) in der Welt

  class Oepnv {
    constructor(o) {
      const V3 = o.v3 || (wurzel.K3 && wurzel.K3.Verkehr3) || (typeof require !== 'undefined' ? require('./verkehr.js') : null);
      if (!V3) throw new Error('ÖPNV braucht verkehr.js (o.v3)');
      this.lage_auf = V3.lage; this.V = o.verkehr; this.G = o.geld || null; this.D = o.daten; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.sichtbar = o.sichtbar || (() => false); this.spielsek = o.spielsek ?? 30; this.welt = null; this.runde_nr = 0; this.scheine = 0;
      this.z = { erschienen: 0, am_halt: 0, angekommen: 0, abgefahren: 0, verloren: 0, entfernt: 0, depot: 0, kein_platz: 0, scheine: 0, gehalten: 0, gehalten_s: 0 };
      const V = this.V, R = this.R, HALT = R.halt_s * this.spielsek, WENDE = R.wende_s * this.spielsek;
      this.halte = new Map(); this.linien = []; this.busse = [];
      for (const L of this.D.linien) {
        const m = L.halte.length, e = L.hin - 1, st = [], fahr = [];
        for (let i = 0; i < m; i++) {
          const h = L.halte[i], n = L.halte[(i + 1) % m], S = []; let seg = 'S' + h.r + '_' + h.spur, von = h.d;
          for (const bid of L.wege[i]) { const b = V.N.boegen[bid]; S.push([seg, von, V.seg.get(seg).L.l]); S.push(['B' + bid, 0, V.seg.get('B' + bid).L.l]); seg = 'S' + b.nach[0] + '_' + b.nach[1]; von = 0; }
          S.push([seg, von, Math.min(n.d, V.seg.get(seg).L.l)]);
          for (const q of S) q.push((q[2] - q[1]) / (R.faktor * V.seg.get(q[0]).v0) * this.spielsek);     // Planzeit des Stücks in Spielsekunden
          st.push(S); fahr.push(S.reduce((s, q) => s + q[3], 0));
        }
        // Umlauf auf ein Vielfaches des Takts: der Rest verlängert die Fahrzeiten (Reserve gegen Verspätung), nicht die Wende – die Wende steht in der Spur
        // (zweiter Prüfer 26.11.: mit dem Rest in der Wende standen Busse bis 70 echte Sekunden in der einzigen Spur, der Verkehr dahinter wartete bis 50 s)
        const roh = fahr.reduce((a, b) => a + b, 0) + (m - 2) * HALT + 2 * WENDE, n = Math.ceil(roh / R.takt), U = n * R.takt, dehn = (U - 2 * WENDE - (m - 2) * HALT) / fahr.reduce((a, b) => a + b, 0);
        for (let i = 0; i < m; i++) { fahr[i] *= dehn; for (const q of st[i]) q[3] *= dehn; }
        const an = new Array(m).fill(0), ab = new Array(m).fill(0);
        for (let i = 1; i < m; i++) { an[i] = ab[i - 1] + fahr[i - 1]; ab[i] = an[i] + (i === e ? WENDE : HALT); }
        an[0] = ab[m - 1] + fahr[m - 1];
        const K = { id: L.id, name: L.name, daten: L, halte: L.halte, st, plan: { m, e, n, U, roh, dehn, an, ab, fahr }, versatz: R.versatz[L.id] || 0 };
        this.linien.push(K);
        for (const [i, h] of L.halte.entries()) {
          // auf zweispurigen Straßen ein Bogen aus der rechten Spur als letztes Stück des Wegs: der Verkehr wechselt nur dann vor dem Halt nach rechts
          const rb = V.N.richtungen[h.r].spuren.length > 1 ? V.N.boegen.find(b => b.von[0] === h.r && b.von[1] === h.spur) : null;
          this.halte.set(h.id, Object.assign({ L: K, i, rechts: rb ? rb.id : null }, h));
        }
        for (let k = 0; k < n; k++) this.busse.push({ id: L.id + '#' + (k + 1), linie: L.id, K, k, vsp: 0, modus: 'fern', a: null, halt: null, puffer: null, runde: null });
      }
      if (this.G) this.G.topf('kasse:oepnv', 'kasse', 'oepnv');
      // Parkverbot an den Ecken, um die der Bus abbiegt: der 12-m-Kasten schwenkt im Bogen mit dem Heck zum Bordstein und streift sonst Geparkte
      // (gemessen 26.11.: 6 Streifer in 4 Läufen; Befund Verkehr wie beim Lkw-Lieferwagen). Die Plätze tragen im Verkehr den Wert 'oepnv' (der Motor zeichnet nur 'fest').
      this.gesperrt = new Set(); const jeR = new Map(); for (const p of V.N.parken) (jeR.get(p.richtung) || jeR.set(p.richtung, []).get(p.richtung)).push(p);
      for (const L of this.D.linien) for (const w of L.wege) for (const bid of w) { const b = V.N.boegen[bid]; if (b.art === 'gerade') continue;
        const lv = V.rlen[b.von[0]]; for (const p of jeR.get(b.von[0]) || []) if (p.s >= lv - R.ecke_m) this.gesperrt.add(p.id);
        for (const p of jeR.get(b.nach[0]) || []) if (p.s <= R.ecke_m) this.gesperrt.add(p.id); }
      // und überall, wo der 12-m-Kasten des Busses auf seinem Weg einen Bordsteinplatz schneidet (in Kurven ragt die Sehne über den Rand – gemessen 26.11.:
      // Streifer mit Geparkten auf geraden Stücken in Kurven). Geprüft wie der Verkehr Zusammenstöße zählt: Kasten des Wagens (alle Spuren der Richtung, jeder Meter) gegen Platz 4,3 × 1,75 m.
      if (V.parkGitter) { const geprueft = new Set();
        for (const K of this.linien) for (const S of K.st) for (const q of S) {
          const segs = q[0][0] === 'S' ? V.N.richtungen[+q[0].slice(1).split('_')[0]].spuren.map(sp => 'S' + q[0].slice(1).split('_')[0] + '_' + sp.i) : [q[0]];
          for (const id of segs) { if (geprueft.has(id)) continue; geprueft.add(id); const L = V.seg.get(id).L.l;
            for (let d = 0; d <= L + 0.01; d += 1) { const k = V.kasten({ seg: id, d: Math.min(d, L), l: R.bus_l, quer: null });
              for (const p of V.parkGitter.get(Math.floor(k.x / 12) + ',' + Math.floor(k.y / 12)) || []) if (!this.gesperrt.has(p.id) && V.ueberlappen(k, V.rechteck(p.x, p.y, p.a, 4.3, 1.75))) this.gesperrt.add(p.id); } } } }
      // und an jedem Halt: 15 m vor und hinter dem haltenden Bus (StVO § 12 Abs. 3 Nr. 4: Parkverbot je 15 m vor und hinter Haltestellenschildern; zweiter Prüfer 26.11.)
      for (const h of this.halte.values()) for (const p of jeR.get(h.r) || []) if (p.s >= h.d - R.bus_l - R.halt_frei_m && p.s <= h.d + R.halt_frei_m) this.gesperrt.add(p.id);
    }
    verbinde(welt) {
      this.welt = welt;
      for (const h of this.halte.values()) welt.plaetze.neu({ id: 'HS:' + h.id, art: 'haltestelle', x: h.sx, y: h.sy, plaetze: this.R.plaetze });
      for (const id of this.gesperrt) this.V.belegt.set(id, MARKE);
    }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    im_dienst_t(t) { const s = ((t % 86400) + 86400) % 86400; return s >= this.R.von && s < this.R.bis; }
    im_dienst(linie, t) { return this.im_dienst_t(t) ? this.busse.filter(b => b.linie === linie) : []; }
    // Lage im Fahrplan: τ = Zeit seit Rundenbeginn (mit Verspätung); fährt Abschnitt i oder steht an Halt i
    lage_fern(b, t) {
      if (!this.im_dienst_t(t)) return null;
      const K = b.K, P = K.plan, te = t - b.vsp, tau = (((te - K.versatz - b.k * this.R.takt) % P.U) + P.U) % P.U, runde = te - tau;
      // am Endhalt 1 steht der Bus am Ende seiner Runde: das gehört zum letzten Abschnitt (Lage = Ende seines letzten Stücks)
      const steht = (i) => { const h = K.halte[i], seg = 'S' + h.r + '_' + h.spur, q = this.lage_auf(this.V.seg.get(seg).L, h.d); return { seg, d: h.d, x: q.x, y: q.y, abschnitt: i === 0 ? P.m - 1 : i, steht: true, halt: i, runde, tau }; };
      if (tau >= P.an[0]) return steht(0);
      for (let i = 0; i < P.m; i++) {
        const ende = i + 1 < P.m ? P.an[i + 1] : P.an[0];
        if (i > 0 && tau >= P.an[i] && tau < P.ab[i]) return steht(i);
        if (tau >= P.ab[i] && tau < ende) {
          let rest = tau - P.ab[i];
          for (const q of K.st[i]) { if (rest <= q[3] || q === K.st[i][K.st[i].length - 1]) { const d = q[1] + (q[2] - q[1]) * Math.min(1, q[3] ? rest / q[3] : 0), p = this.lage_auf(this.V.seg.get(q[0]).L, d); return { seg: q[0], d, x: p.x, y: p.y, abschnitt: i, steht: false, halt: null, runde, tau, stueck: q }; } rest -= q[3]; }
        }
      }
      return steht(0);
    }
    // Planzeit (seit Rundenbeginn) einer Lage im Abschnitt i – für die Verspätung, wenn der Wagen den Verkehr verlässt
    planzeit(K, i, seg, d) {
      const S = K.st[i], r = seg[0] === 'S' ? seg.split('_')[0] : null; let t = K.plan.ab[i];
      for (const q of S) { if (q[0] === seg || (r && q[0].split('_')[0] === r)) return t + q[3] * Math.max(0, Math.min(1, (d - q[1]) / Math.max(0.01, q[2] - q[1]))); t += q[3]; }
      // nicht auf dem Plan (der Verkehr hat neu geplant): Planzeit des nächstliegenden Stücks (zweiter Prüfer 18)
      const p = this.lage_auf(this.V.seg.get(seg).L, d); let best = K.plan.ab[i], bd = Infinity; t = K.plan.ab[i];
      for (const q of S) { const m = this.lage_auf(this.V.seg.get(q[0]).L, (q[1] + q[2]) / 2), dd = Math.hypot(m.x - p.x, m.y - p.y); if (dd < bd) { bd = dd; best = t + q[3] / 2; } t += q[3]; }
      return best;
    }
    abfahrten(haltId, t, max = 6) {
      const h = this.halte.get(haltId); if (!h) return []; const K = h.L, P = K.plan, r = [], T = this.R.takt;
      let j = Math.ceil((t - K.versatz - P.ab[h.i]) / T);
      for (let n = 0; r.length < max && n < 400; n++, j++) { const ta = K.versatz + P.ab[h.i] + j * T; if (this.im_dienst_t(ta)) r.push({ linie: K.id, t: ta, halt: haltId, richtung: h.i < P.e ? K.halte[P.e].anker : K.halte[0].anker }); }
      return r;
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.runde_nr++; const V = this.V, t = welt.uhr.t, R = this.R;
      // jede Runde: Ankunft am Halt erkennen (der Verkehr hat den Wagen herausgenommen) und haltende Busse festhalten
      for (const b of this.busse) if (b.modus === 'nah') {
        const a = b.a;
        if (!V.autos.includes(a)) { if (V.geparkt.has(a.nr) && V.belegt.get(a.parkziel_) === 'fest') this.ankunft(b, t); else this.zurueck(b, t, 'verloren'); continue; }
        if (b.halt !== null) { a.v = 0; a.d = b.hold_d; a.steht = 0; a.warten = 0; a.weg = []; a.frei = null; a.parkziel = null; }
        // auch der fahrende (im Stau stehende) Wagen ist vor dem Aufräumen der Blase geschützt (sie liest nur „steht“; Lauf 14: ein Bus im Stau 170 m vor dem Spieler wurde
        // nach 5 s abgeräumt und fuhr danach unsichtbar am Wartenden vorbei) – wie Lieferwagen und Taxi; Festhängen erkennt der Verkehr weiter (warten > 45 s)
        else a.steht = 0;
      }
      if (this.runde_nr % R.takt_runden) return;
      const sp = welt.spieler, dienst = this.im_dienst_t(t);
      for (const b of this.busse) {
        if (!dienst) {                                                      // Betriebsschluss: ein naher Bus fährt noch bis zum nächsten Halt, steht dort und verschwindet erst außer Sicht
          // (im Blick fährt er leer seine Linie weiter bis zum nächsten Halt – nie als Auto ohne Ziel, das in Gassen abbiegt)
          if (b.modus === 'nah') { b.a.dienst = false; if (b.halt !== null && t >= Math.max(b.t_an + this.R.halt_s * this.spielsek, b.ab_plan)) { if (!this.sieht_a(b.a)) { V.entferne(b.a); b.a = null; b.halt = null; b.modus = 'fern'; } else { this.abfahrt(b, t); continue; } } else continue; }
          if (b.modus !== 'aus') { b.modus = 'aus'; b.vsp = 0; b.puffer = null; b.halten = null; this.z.depot++; } continue; }
        if (b.modus === 'aus') b.modus = 'fern';
        if (b.modus === 'nah') {
          b.a.dienst = true;
          const a = b.a, q = V.lage(a), d = Math.hypot(q.x - sp.x, q.y - sp.y);
          if (d > R.weg_m && !this.sieht_a(a)) { V.entferne(a); this.zurueck(b, t, 'entfernt'); continue; }
          if (b.halt !== null && t >= Math.max(b.t_an + R.halt_s * this.spielsek, b.ab_plan)) this.abfahrt(b, t);
          continue;
        }
        // fern: wartet er hinter Autos (unten), bleibt er an der Stelle – die Zeit seit der letzten Prüfung geht vor der Lage in die Verspätung
        if (b.halten) this.halte_zurueck(b, t);
        // Puffer am Endhalt, dann vielleicht in den Verkehr
        const q = this.lage_fern(b, t); if (!q) continue;
        if (q.steht && b.K.halte[q.halt].ende && b.vsp > 0) { const key = q.runde + ':' + q.halt; if (b.puffer !== key) { const P = b.K.plan, i = q.halt; const puffer = (i === 0 ? P.U - P.an[0] : P.ab[i] - P.an[i]) - R.halt_s * this.spielsek, v0 = b.vsp; b.vsp = Math.max(0, b.vsp - puffer); b.puffer = key; b.puffer_d = v0 - b.vsp; } }
        const d = Math.hypot(q.x - sp.x, q.y - sp.y);
        // im Band des Erscheinens und außer Sicht: Platz frei → in den Verkehr; Platz besetzt → hinter den Autos warten (Befund G-3, Lauf 14): fern an dieser Stelle bleiben,
        // die Verspätung wächst um die vergangene Zeit, höchstens R.halten_s echte Sekunden am Stück (verbindungen.md 2.12: nichts hängt für immer). Kommt die Stelle
        // in den Blick, wartet ein schon wartender Wagen weiter (sonst führe er unsichtbar weiter, z. B. an den Halt, an dem der Spieler steht); neu beginnt das Warten nur außer Sicht.
        // Das Warten endet erst, wenn der Wagen aus dem Abstand des Bands ist (nicht schon im Bogen oder im Blick) – höchstens einmal je Annäherung (zweiter Prüfer 2.2);
        // es beginnt nur, wenn der Platz besetzt ist, nicht wenn das Einsetzen aus einem anderen Grund nicht geht (Zielspur im Blick, 2.3)
        const abstand = q.steht ? d <= R.erz_m[1] : d >= R.erz_m[0] && d <= R.erz_m[1], band = abstand && (q.steht || q.seg[0] === 'S');
        if (abstand && this.darf_setzen(b, q)) {
          // Platz und Sicht gelten für die Spur, in die er wirklich kommt (Zielspur beim Spurwechsel, Lauf 17, Prüfung G12/P10: vorher prüfte der Kern hier die eigene Spur –
          // ein Auto hinter dem Heck in der Zielspur ließ ihn fern weiterfahren statt warten, ein Auto in der eigenen Spur ließ ihn warten, obwohl die Zielspur frei war)
          if (band && !this.sieht_q(q)) { const z = this.zielspur(q, q.steht ? null : this.weg_ab(b.K, q.abschnitt, q.stueck)), v = q.steht ? 0 : V.seg.get(z.seg).v0 * R.v_start;
            if (z === q || !this.sieht_q(z)) { if (this.platz(z.seg, z.d, v)) { if (this.setze(b, q, t, q.steht, v) !== false) b.halten = null; } else if (!b.halten) { b.halten = { seit: t, letzte: t }; this.z.gehalten++; } } }
        } else b.halten = null;
      }
    }
    // Ist ein Teil des Wagens im Blick? Nase, Mitte und Heck – nicht nur die Nase (Gesamtprüfung Lauf 13, F75: Busse und Bahnen erschienen mit dem Heck im Blick)
    sieht_q(q) {
      const L = this.V.seg.get(q.seg).L, l = this.R.bus_l, p0 = this.lage_auf(L, 0), p1 = this.lage_auf(L, Math.min(1, L.l)), n = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
      for (const d of [q.d, q.d - l / 2, q.d - l]) { const p = d >= 0 ? this.lage_auf(L, d) : { x: p0.x - (p1.x - p0.x) / n * -d, y: p0.y - (p1.y - p0.y) / n * -d }; if (this.sichtbar(p)) return true; }
      return false;
    }
    sieht_a(a) { const q = this.V.lage(a), k = this.V.koerper(a); return this.sichtbar(q) || this.sichtbar(k) || this.sichtbar({ x: 2 * k.x - q.x, y: 2 * k.y - q.y }); }
    // Punkt d auf der Linie L, vor dem Anfang gerade nach hinten verlängert (Heck eines Wagens, dessen Nase am Anfang des Stücks ist)
    punkt(L, d) { if (d >= 0) return this.lage_auf(L, d); const p0 = this.lage_auf(L, 0), p1 = this.lage_auf(L, Math.min(1, L.l)), n = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1; return { x: p0.x + (p1.x - p0.x) / n * d, y: p0.y + (p1.y - p0.y) / n * d }; }
    // Platz für den ganzen Wagen (Lauf 14): platzFrei des Verkehrs prüft die Nase wie bei einem 4,5-m-Auto – dazu kein Auto derselben Spur bis 8 m hinter dem Heck
    // (plus 2,5 s Aufholen), keins aus den Bögen davor, wenn das Heck nah am Anfang der Spur liegt, und kein Kasten in der Welt, der den Wagen berührt
    // (gemessen 27.11.: eine 18-m-Bahn wurde 12,5 m vor einem stehenden Auto eingesetzt und stand mit dem Heck darin)
    platz(seg, d, v) {
      const V = this.V, R = this.R; if (!V.platzFrei(seg, d, v)) return false;
      const s = V.seg.get(seg), l = R.bus_l;
      for (const x of s.autos) if (x.d < d && x.d > d - l - R.luecke_m - Math.max(0, x.v - v) * 2.5) return false;
      if (d - l < R.muendung_m && (s.rein || []).some(j => V.seg.get('B' + j).autos.length)) return false;
      const f = this.punkt(s.L, d), h = this.punkt(s.L, d - l), k = V.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), l + 2 * R.rand_m, V.breite(l) + 2 * R.rand_m);
      for (const x of V.autos) if (V.ueberlappen(k, V.kasten(x))) return false;
      return true;
    }
    darf_setzen(b, q) { return true; }
    // höchstens R.halten_s echte Sekunden ab dem ersten besetzten Platz; danach fährt er fern weiter (b.halten bleibt, bis er aus dem Band ist – kein neuer Anlauf)
    // Sprung der Uhr (Vorspulen, Sprung): das Warten endet, statt die übersprungene Zeit als Verspätung zu zählen (zweiter Prüfer 2.6)
    halte_zurueck(b, t) {
      if (t - b.halten.letzte > this.spielsek) { b.halten = null; return; }
      const H = b.halten, bis = Math.min(t, H.seit + this.R.halten_s * this.spielsek), dt = Math.max(0, bis - H.letzte); H.letzte = Math.max(H.letzte, bis);
      b.vsp += dt; this.z.gehalten_s += dt;
    }
    weg_ab(K, i, q) {                                                       // restliche Bögen des Abschnitts i ab dem Stück q, dazu der Rechts-Bogen am nächsten Halt
      const S = K.st[i], j = q ? S.indexOf(q) : 0, w = K.daten.wege[i].slice(Math.ceil(j / 2)), n = this.halte.get(K.halte[(i + 1) % K.plan.m].id);
      if (n.rechts !== null) w.push(n.rechts);
      return w;
    }
    ziele(a, K, i) { const n = K.halte[(i + 1) % K.plan.m]; a.ziel = n.r; a.parkziel = SCHLUESSEL + n.id; a.parkziel_ = a.parkziel; a.parks = n.d; a.abschnitt = i; }
    // Lage in der Spur, aus der der erste Bogen von w geht (andere Spur derselben Straße, an der entsprechenden Stelle); q selbst, wenn kein Wechsel nötig ist
    zielspur(q, w) {
      const V = this.V; if (!w || !w.length) return q; const b0 = V.N.boegen[w[0]], s0 = V.seg.get(q.seg);
      if (s0.art !== 'spur' || b0.von[0] !== s0.r || b0.von[1] === s0.i) return q;
      const s1 = V.seg.get('S' + s0.r + '_' + b0.von[1]); return Object.assign({}, q, { seg: s1.id, d: Math.min(s1.L.l - 1, q.d * s1.L.l / s0.L.l) });
    }
    setze(b, q, t, steht, v = 0) {
      const V = this.V, K = b.K, w = steht ? null : this.weg_ab(K, q.abschnitt, q.stueck);
      // fahrend gleich in die Spur, aus der der nächste Bogen geht (sonst muss der Verkehr kurz vor der Kreuzung wechseln und plant notfalls ohne Bus-Regeln neu)
      if (w && w.length) { const z = this.zielspur(q, w); if (z !== q) { q = z; if (!this.platz(q.seg, q.d, v) || this.sieht_q(q)) return false; } }
      const a = V.neu(q.seg, q.d, { v: steht ? 0 : v, klasse: 'gross', laenge: this.R.bus_l, typ: 'bus', wunsch: steht ? 0 : undefined });
      a.bus = b.id; a.linie = K.id; a.dienst = true; a.runde = q.runde; b.wunsch = steht ? 0.85 + 0.25 * this.zufall.zahl() : a.wunsch; b.a = a; b.modus = 'nah'; b.runde = q.runde; this.z.erschienen++;
      if (steht) { a.am_halt_erschienen = true; if (q.halt === 0) { b.runde += K.plan.U; a.runde = b.runde; }   // am Endhalt 1 steht ein Bus nur am Ende seiner Runde: er fährt die nächste
        // angekommen ist er laut Fahrplan (mit Verspätung), nicht jetzt – sonst stünde er bei jedem Einsetzen wieder volle 8 s (zweiter Prüfer 16); am Endhalt mit der Verspätung
        // vor dem Abzug des Puffers (der Puffer verkürzt die Wende, nicht die Ankunft – Gesamtprüfung G12/P2, Lauf 15: ein 40 s verspäteter Bus stand dort 0,4 statt 8 s)
        const vor = b.puffer === q.runde + ':' + q.halt ? b.puffer_d || 0 : 0;
        this.halt_an(b, q.halt, Math.min(t, q.runde + b.vsp + vor + (q.halt === 0 ? K.plan.an[0] : K.plan.an[q.halt])), q.d); this.z.am_halt++; }
      else { a.weg = w; this.ziele(a, K, q.abschnitt); b.halt = null; }
      return true;
    }
    halt_an(b, i, t, d) {
      const K = b.K, a = b.a; b.halt = i; b.hold_d = d; b.t_an = t;
      if (i === 0 && a.abschnitt === K.plan.m - 1) { b.runde += K.plan.U; a.runde = b.runde; }      // Runde zu Ende: am Endhalt 1 beginnt die nächste
      b.ab_plan = b.runde + K.plan.ab[i]; a.ab_plan = b.ab_plan; a.halt = K.halte[i].id;
      if (this.welt && a.dienst !== false) this.welt.ereignisse.melde('bus_haelt', { x: K.halte[i].sx, y: K.halte[i].sy, reichweite: 30, dauer: 30, von: 'oepnv', daten: { bus: b.id, linie: K.id, halt: K.halte[i].id } });
    }
    ankunft(b, t) {
      const V = this.V, a = b.a, K = b.K; V.geparkt.delete(a.nr); V.belegt.delete(a.parkziel_);
      const a2 = V.neu(a.seg, a.d, { v: 0, klasse: 'gross', laenge: this.R.bus_l, typ: 'bus', wunsch: 0 }); a2.nr = a.nr;
      for (const k of ['bus', 'linie', 'dienst', 'runde', 'abschnitt']) a2[k] = a[k];
      b.a = a2; this.z.angekommen++;
      this.halt_an(b, (a.abschnitt + 1) % K.plan.m, t, a.d);
    }
    abfahrt(b, t) {
      const a = b.a, K = b.K, i = b.halt;
      b.vsp = Math.max(0, t - b.ab_plan); a.wunsch = b.wunsch; a.weg = this.weg_ab(K, i, null); this.ziele(a, K, i); b.halt = null; a.halt = null; a.ab_plan = undefined; this.z.abgefahren++;
      if (this.welt) this.welt.ereignisse.melde('bus_faehrt', { x: K.halte[i].sx, y: K.halte[i].sy, reichweite: 30, dauer: 30, von: 'oepnv', daten: { bus: b.id, linie: K.id, halt: K.halte[i].id } });
    }
    zurueck(b, t, grund) {                                                  // der Wagen ist aus dem Verkehr: wieder Fahrplan, mit der Verspätung, die er gerade hat
      const a = b.a, K = b.K;
      // am Halt: fern fährt er ab, wann er auch nah abgefahren wäre (frühestens 8 s nach der Ankunft, nie vor Plan) – die Reststandzeit bleibt (zweiter Prüfer 17)
      if (b.halt !== null) { b.vsp = Math.max(0, b.t_an + this.R.halt_s * this.spielsek - (b.runde + K.plan.ab[b.halt]));
        // am Endhalt ist der Puffer damit schon verrechnet (Wende = Halt ab Ankunft): fern nicht noch einmal abziehen (zweiter Prüfer Lauf 15, b2 – sonst „führe“ er fern vor seiner Ankunft ab)
        if (K.halte[b.halt].ende) { b.puffer = (b.halt === 0 ? b.runde - K.plan.U : b.runde) + ':' + b.halt; b.puffer_d = 0; } }
      else b.vsp = Math.max(0, (t - b.runde) - this.planzeit(K, a.abschnitt, a.seg, a.d));
      if (this.V.belegt.get(a.parkziel_) !== undefined && !this.V.autos.includes(a)) { this.V.belegt.delete(a.parkziel_); this.V.geparkt.delete(a.nr); }
      b.a = null; b.halt = null; b.modus = 'fern'; this.z[grund]++;
    }
    // ---------- Spieler ----------
    halt_bei(x, y, m) { let best = null, bd = Infinity; for (const h of this.halte.values()) { const d = Math.hypot(h.sx - x, h.sy - y); if (d <= m && d < bd) { bd = d; best = h; } } return best; }
    kaufe_schein() {
      const s = this.welt && this.welt.spieler; if (!s || !this.G) return false;
      const h = this.halt_bei(s.x, s.y, this.R.automat_m); if (!h || !h.automat) return false;
      if (!this.G.bezahle('kasse:oepnv', this.R.preis_pf, { grund: 'fahrschein' })) return false;
      this.scheine++; this.z.scheine++; return true;
    }
    // Entwickler (Probe): der Bus, der zuletzt (fern) an diesem Halt war, bekommt so viel Verspätung, dass er in rund 60 echten Sekunden wieder dort ist
    hierher(haltId) {
      const h = this.halte.get(haltId), t = this.jetzt(); if (!h || !this.im_dienst_t(t)) return null; const K = h.L, P = K.plan;
      let best = null, bd = Infinity;
      for (const b of this.busse) { if (b.linie !== K.id || b.modus !== 'fern') continue; const te = t - b.vsp, tau = (((te - K.versatz - b.k * this.R.takt) % P.U) + P.U) % P.U; const seit = ((tau - P.an[h.i]) % P.U + P.U) % P.U; if (seit < bd) { bd = seit; best = b; } }
      if (!best) return null; best.vsp += bd + this.R.hierher_s * this.spielsek; best.halten = null; return best;
    }
    // ---------- Prüfung, Gleichlauf ----------
    pruefe() {
      let rest = 0; const meine = new Set(this.busse.filter(b => b.modus === 'nah' && b.a).map(b => b.a.parkziel_));
      for (const [k, v] of this.V.belegt) if (String(k).startsWith(SCHLUESSEL) && !(meine.has(k) && v !== 'fest')) rest++;
      return { halt_rest: rest };
    }
    zustand() { const r = [this.scheine, this.z.erschienen, this.z.angekommen]; for (const b of this.busse) r.push(b.vsp, b.modus === 'nah' ? 1 : b.modus === 'fern' ? 2 : 3, b.a ? b.a.nr : 0, b.halt ?? -1, b.runde ?? -1, b.t_an ?? -1); return r; }
  }

  // gleicher Ablauf in Node und in der Seite (Ladetest vergleicht die Prüfsumme – F58)
  function probelauf(K3, V3, OM, GM, netz, od, go, beleg, viertel, saat = 7) {
    const W = new K3.Welt({ saat, uhr: { start: 86400 + 14 * 3600 } }), G = new GM.Geld({ orte: go }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    const L = od.linien[0], h = L.halte[2]; W.spieler = { x: h.sx, y: h.sy, blick: Math.atan2(h.y - h.sy, h.x - h.sx) };
    const sicht = p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 60;
    const V = new V3.Verkehr(netz, { sichtbar: sicht, neuesZiel: a => { a.weg = []; a.ziel = null; } }); W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
    const O = new OM.Oepnv({ verkehr: V, geld: G, daten: JSON.parse(JSON.stringify(od)), sichtbar: sicht, v3: V3 }); W.melde_an('oepnv', 'folgen', O); O.verbinde(W);
    O.hierher(h.id); for (let k = 0; k < 30 * 90; k++) W.schritt();
    return { summe: W.pruefsumme(), z: O.z };
  }

  const OE = { Oepnv, REGELN, SCHLUESSEL, MARKE, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = OE; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Oepnv3: OE });
})(typeof window !== 'undefined' ? window : globalThis);
