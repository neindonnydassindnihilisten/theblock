// THE BLOCK – Polizeiwagen für Karte 3: Polizei als Autos im Verkehr statt Marken (Spur B, Paket B5; Ausbau-Lauf B 7, 29.11.2026, Auftrag 2026-11-29-0112-ausbau-b;
// Bauzettel docs/plan/bauzettel-polizeiwagen-ab.md; Prüfung test/k3-polizeiwagen.cjs). Läuft ohne Bild in Node und im Browser, Stufe 'folgen' (nach Leuten und Verkehr),
// fester Spielschritt, kein Zufall (alle Wahlen fest). Kein Code aus alt/.
// Grundsatz: die Einheit von Polizei I (polizei.js) bleibt die eine Wahrheit (Zustand, Ziel, Fahndung; Polizei II: Zugriff, Festnahme). Nah am Spieler bekommt sie einen Wagen
// im Verkehr (verkehr.js) – wie ÖPNV I dem Bus: fern Lage auf dem Spurnetz, nah ein Auto. Solange es den Wagen gibt, fährt der Verkehr ihn (Ampeln, Vordermänner, Vorrang im
// Einsatz) und die Einheit liest ihre Lage von ihm. polizei.js, polizei2.js und verkehr.js bleiben unverändert: der Kern umhüllt an der Instanz von Polizei I `fahre(u, dt)` und
// `lage(u)` (so wie Polizei I `weiter` an den Läufern und Polizei II `sicht`/`einsatz` an Polizei I).
// B5b: auf `unfall_meldung` (B4, verkehrsleute.js) fährt die nach Fahrzeit nächste freie Streife mit Blaulicht zum Unfall, steht dort und fährt danach wieder Streife.
// Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W34–W38 in docs/plan/wahlen-b.md). Fassung 2 nach dem zweiten Prüfer B5 (art/karte3/ausbau-b/b5-zweiter-pruefer.md).
(function (wurzel) {
  'use strict';
  const REGELN = {
    erz_m: 245, weg_m: 255,            // nah: Wagen bis 245 m, fort außer Sicht ab 255 m und nur auf einer Spur (nicht mitten im Knoten: fern springt die Einheit über Knoten) – vor der
                                       // Blase (260 m, R_WEG), die jeden Wagen nimmt; 10 m Abstand, damit ein Wagen an der Grenze nicht jede Runde kommt und geht – Wahl W34
    halten_s: 60,                      // kein Platz für den Wagen: die Einheit wartet fern an der Stelle, höchstens so lange (echte s; ÖPNV halten_s)
    laenge: { streife: 4.8, sperre: 4.8, sek: 5.5 },   // daten/fahrzeuge.json: streife 4,8 m, wanne (Mannschaftswagen) 5,5 m – Wahl W35
    luecke_m: 8, muendung_m: 40, rand_m: 1, v_start: 0.7,   // Platz für den ganzen Wagen wie ÖPNV platz()
    brems: 2.5, brems_max: 6, steht_v: 0.05, ohne_ziel_s: 0.5,   // Stehen (Wahl W36): weich mit 2,5 m/s², nie mehr als 6 m/s²; ohne Ziel steht der Wagen nach 0,5 s
    zu_fuss_m: 30,                     // Polizei II setzt zurück (kurz): bis so weit zurück hält der Wagen und die Beamten laufen (Polizei II zu_fuss_max 30 m), weiter fährt er um den Block
    versetzt_m: 1.0,                   // ändert ein anderer Kern r/d der Einheit um mehr als das, ist sie versetzt worden (Probe, Polizei I: Sperre, SEK)
    unfall_bleib_s: 1200, unfall_warte_s: 1800, unfall_orte: 200   // B5b (Wahl W37): 20 Spielminuten am Unfall; Meldung wartet bis 30 Spielminuten auf eine freie Streife
  };
  const MARKE = 'polizei';

  class Polizeiwagen {
    constructor(o) {
      const V3 = o.v3 || (wurzel.K3 && wurzel.K3.Verkehr3) || (typeof require !== 'undefined' ? require('./verkehr.js') : null);
      if (!V3) throw new Error('Polizeiwagen braucht verkehr.js (o.v3)');
      if (!o.polizei || !o.verkehr) throw new Error('Polizeiwagen braucht Polizei I (o.polizei) und den Verkehr (o.verkehr)');
      this.P = o.polizei; this.V = o.verkehr; this.lage_auf = V3.lage; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.sichtbar = o.sichtbar || (() => false); this.spielsek = o.spielsek ?? 30;
      // Längen aus dem Katalog der Wagentypen (D.k3typ), sonst aus der Tabelle
      const kat = o.typen && o.typen.fahrzeuge ? new Map(o.typen.fahrzeuge.map(f => [f.id, f])) : new Map();
      this.L = { streife: (kat.get('streife') || {}).laenge_m || this.R.laenge.streife, sperre: (kat.get('streife') || {}).laenge_m || this.R.laenge.sperre, sek: (kat.get('wanne') || {}).laenge_m || this.R.laenge.sek };
      this.modell = { streife: 'streife', sperre: 'streife', sek: 'wanne' };
      this.welt = null; this.runde = 0; this.enden = this.P.z.enden;
      this.wagen = new Map();            // Einheit (id) → { u, a, wegRef, zr, zd, plan, cur, da, stop, ohne, sync, odo, k }
      this.waisen = [];                  // Wagen, deren Einheit fort ist: { a, v0, t0 } – bremsen weich, stehen ohne Blaulicht, fort, sobald sie außer Sicht sind (Befund 2.1, 2.2)
      this.warten = new Map();           // Einheit (id) → Runde, seit der sie fern auf einen Platz wartet; 'vorbei' = Wartezeit dieser Annäherung verbraucht
      this.unfaelle = []; this.orte = new Map();
      this.z = { erschienen: 0, entfernt: 0, uebergeben: 0, versetzt: 0, waisen: 0, umgeplant: 0, gewendet: 0, ausgestiegen: 0, gewartet: 0, ohne_plan: 0, unfall_meldungen: 0, unfall_fahrten: 0, unfall_weiter: 0, unfall_fertig: 0, unfall_abgebrochen: 0, unfall_verfallen: 0 };
      // Bögen je Paar von Richtungen (für den Weg der Einheit als Bögen des Verkehrs)
      this.paar = new Map(); for (const b of this.V.N.boegen) { const k = b.von[0] + '>' + b.nach[0]; (this.paar.get(k) || this.paar.set(k, []).get(k)).push(b); }
      for (const l of this.paar.values()) l.sort((x, y) => x.von[1] - y.von[1] || x.nach[1] - y.nach[1] || x.id - y.id);
      // Haken an der Instanz von Polizei I
      const P = this.P; this.fahre0 = P.fahre.bind(P); this.lage0 = P.lage.bind(P);
      P.fahre = (u, dt) => this.fahre(u, dt); P.lage = u => this.lage(u);
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.ereignis(e), ['unfall', 'angefahren', 'unfall_meldung']); }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    hat(u) { const W = this.wagen.get(u.id); return W && W.u === u && !W.a.fort ? W : null; }
    wartet(u) { const w = this.warten.get(u.id); return typeof w === 'number' && this.runde - w <= this.R.halten_s * 30; }

    // ---------- Haken: Lage und Fahren der Einheit ----------
    lage(u) { const W = this.hat(u); if (!W) return this.lage0(u); const k = this.V.koerper(W.a); return { x: k.x, y: k.y, r: u.r, d: u.d }; }
    fahre(u, dt) {
      const W = this.wagen.get(u.id);
      if (W && W.u === u && W.a.fort) this.fern(W);
      const W2 = this.hat(u);
      if (!W2) { if (this.wartet(u)) return false; return this.fahre0(u, dt); }
      this.lenke(u, W2);
      if (W2.da) { W2.da = false; return true; }
      return false;
    }
    // neues Ziel der Einheit (Polizei I/II haben geplant) → Weg des Wagens
    lenke(u, W) { if (u.weg !== W.wegRef || u.zr !== W.zr || u.zd !== W.zd) this.plane_wagen(u, W, null); }

    // ---------- Weg: Richtungen der Einheit → Bögen des Verkehrs ----------
    // fest: ein Bogen, auf den der Wagen schon festgelegt ist (er fährt darauf, hat die Freigabe dafür, oder der Verkehr hat ihn umgeplant)
    plane_wagen(u, W, fest) {
      const V = this.V, a = W.a, sg = V.seg.get(a.seg), N = V.N;
      W.da = false;
      if (u.zr === null || u.zr === undefined) { W.wegRef = u.weg; W.zr = null; W.zd = null; W.plan = []; return; }
      const fb = fest ?? (sg.art === 'bogen' ? sg.b.id : (a.frei !== null && a.frei !== undefined ? a.frei : null));
      if (fb !== null) {
        const n0 = N.boegen[fb].nach[0];
        if (u.weg[0] !== n0) {                               // die Einheit wollte anders: ab dem Ende dieses Bogens neu planen
          const c = { r: n0, d: 0, weg: [], zr: null, zd: null, modus: u.modus }, z = this.P.plane(c, u.zr, u.zd, u.modus);
          if (z !== null) { u.weg = [n0].concat(c.weg); this.z.umgeplant++; } else this.z.ohne_plan++;
        }
      }
      let rc, ln, rest, liste = [];
      if (fb !== null) { const b = N.boegen[fb]; rc = b.nach[0]; ln = b.nach[1]; rest = u.weg.slice(1); if (sg.art === 'spur') liste.push(fb); }
      else { rc = sg.r; ln = sg.i; rest = u.weg.slice(); }
      for (const r2 of rest) { const k = this.paar.get(rc + '>' + r2); if (!k) { this.z.ohne_plan++; break; } const b = k.find(x => x.von[1] === ln) || k[0]; liste.push(b.id); rc = r2; ln = b.nach[1]; }
      a.weg = liste; a.ziel = u.zr; a.parkziel = null;
      W.wegRef = u.weg; W.zr = u.zr; W.zd = u.zd; W.plan = rest.slice(); W.erst = liste.length ? liste[0] : null;
    }

    // ---------- fern: der Wagen ist fort ----------
    fern(W) {
      const u = W.u; this.wagen.delete(u.id); this.z.uebergeben++;
      if (W.sync) { u.r = W.sync.r; u.d = W.sync.d; }
      if (u.zr !== null && u.zr !== undefined) { if (this.P.plane(u, u.zr, u.zd, u.modus) === null) { this.z.ohne_plan++; u.zr = u.r; u.zd = u.d; u.weg = []; } }
      else u.weg = [];
    }
    zuWaise(W) { this.wagen.delete(W.u.id); W.a.einsatz = false; W.a.blaulicht = false; this.waisen.push({ a: W.a, v0: W.a.v, t0: this.runde, hold: null }); this.z.waisen++; }
    // gleichmäßig mit brems bremsen ab v0 (Runde t0): Rest, den das Grenztempo dieses Tempos hat
    restZeit(v0, t0) { const vz = Math.max(0, v0 - this.R.brems * (this.runde - t0) / 30); return vz > 0 ? vz * vz / (2 * this.R.brems) : 0; }
    halte(a, h) { if (a.v === 0) { if (!h.hold || h.hold.seg !== a.seg) h.hold = { seg: a.seg, d: a.d }; else a.d = h.hold.d; } else h.hold = null; }
    imBlick(a) { return this.V.imBlick(a, this.sichtbar); }

    // Lage des Wagens auf Spur 0 seiner Richtung: Mitte des Wagens; im Bogen das Ende der Richtung, aus der er kommt
    auf0(a) { const s = this.V.seg.get(a.seg); if (s.art === 'spur') return { r: s.r, d: Math.max(0, a.d - a.l / 2) * this.P.RLEN[s.r] / s.L.l }; const b = this.V.N.boegen[s.b.id]; return { r: b.von[0], d: this.P.RLEN[b.von[0]] }; }
    einsatzFahrt(u, t) { return u.modus === 'einsatz' && u.zr !== null && u.zr !== undefined && (u.zustand === 'zugriff' || ((u.zustand === 'unfall' || u.zustand === 'einsatz') && t >= u.ab)); }
    // ein Ziel, an dem die Einheit stehen bleibt (nicht durchfährt): Zugriff, SEK und Sperre, Unfall
    haltZiel(u) { return u.zustand === 'zugriff' || u.art !== 'streife' || u.zustand === 'unfall'; }
    sollStehen(u, W) { return u.zustand === 'halt' || u.zustand === 'steht' || ((u.zr === null || u.zr === undefined) && (this.haltZiel(u) || W.ohne > this.R.ohne_ziel_s * 30)); }

    // ---------- Stehen: weich bremsen auf einem Weg, dann fest ----------
    bremse(a, rest, dt) {
      // Grenztempo √(2 · brems · Rest): der Kern führt das Tempo selbst (höchstens brems_max), das IDM des Verkehrs bekommt etwas Luft darüber, damit es nicht selbst hart bremst
      // die letzten Zentimeter mit 0,3 m/s (sonst fällt das Tempo am Ende in einem Schritt des Verkehrs von 0,5 auf 0)
      const vt = Math.sqrt(2 * this.R.brems * Math.max(0, rest));
      if (a.v > vt) a.v = Math.max(vt, a.v - this.R.brems_max * dt);
      if (vt < this.R.steht_v && a.v < 0.2) a.v = 0;
      a.vmax = a.v === 0 ? 0.001 : Math.max(vt + 0.5, a.v - this.R.brems_max * 0.1);
      if (a.v === 0) { a.warten = 0; a.haengt = 0; }
    }

    // ---------- Platz für den ganzen Wagen (wie ÖPNV platz) ----------
    platz(segId, d, v, l) {
      const V = this.V, R = this.R; if (!V.platzFrei(segId, d, v, l)) return false;
      const s = V.seg.get(segId);
      for (const x of s.autos) if (x.d < d && x.d > d - l - R.luecke_m - Math.max(0, x.v - v) * 2.5) return false;
      if (d - l < R.muendung_m && (s.rein || []).some(j => V.seg.get('B' + j).autos.length)) return false;
      const k = V.kastenBei(segId, d, l), k2 = V.rechteck(k.x, k.y, Math.atan2(k.ax[1], k.ax[0]), l + 2 * R.rand_m, V.breite(l) + 2 * R.rand_m);
      for (const x of V.autos) if (V.ueberlappen(k2, V.kasten(x))) return false;
      return true;
    }
    // Wagen für die Einheit in den Verkehr setzen (nur außer Sicht, mit Platz); false: kein Platz (dann wartet die Einheit), null: nicht jetzt
    setze(u) {
      const V = this.V, P = this.P, N = V.N, l = this.L[u.art] || this.R.laenge.streife;
      let ln = 0; if (u.weg && u.weg.length) { const k = this.paar.get(u.r + '>' + u.weg[0]); if (k) ln = k[0].von[1]; }
      if (!N.richtungen[u.r].spuren.some(s => s.i === ln)) ln = N.richtungen[u.r].spuren[0].i;
      const segId = 'S' + u.r + '_' + ln, s = V.seg.get(segId); if (!s) return null;
      const d = Math.max(0.05, Math.min(s.L.l - 0.05, u.d * s.L.l / P.RLEN[u.r] + l / 2));
      if (V.imBlickBei(segId, d, l, this.sichtbar)) return null;
      const t = this.jetzt(), steht = u.zustand === 'halt' || u.zustand === 'steht' || u.zr === null || u.zr === undefined || (u.zustand === 'einsatz' && t < u.ab);
      const v = steht ? 0 : Math.min(s.v0, P.vm(u.modus, u.r)) * this.R.v_start;
      if (!this.platz(segId, d, v, l)) return false;
      const ein = this.einsatzFahrt(u, t);
      const a = V.neu(segId, d, { v, klasse: MARKE, typ: MARKE, laenge: l, wunsch: ein ? P.R.v_einsatz_mal : 1, vmax: ein ? P.R.v_einsatz_max : P.R.v_streife, einsatz: ein, fahrstil: 'normal', modell: this.modell[u.art] });
      if (!a) return null;
      a.einheit = u.id; a.blaulicht = ein;
      const W = { u, a, wegRef: null, zr: undefined, zd: undefined, plan: [], cur: s.r, da: false, stop: null, ohne: 0, sync: null, odo: 0, k: V.koerper(a) };
      this.wagen.set(u.id, W); this.warten.delete(u.id); this.z.erschienen++;
      this.plane_wagen(u, W, null); this.sync(W);
      return true;
    }
    sync(W) { const q = this.auf0(W.a); W.u.r = q.r; W.u.d = q.d; W.sync = { r: q.r, d: q.d }; }

    // ---------- B5b: Unfall-Meldung ----------
    ereignis(e) {
      const d = e.daten || {};
      if (e.art === 'unfall' || e.art === 'angefahren') { this.orte.set(e.nr, { x: e.x, y: e.y }); if (this.orte.size > this.R.unfall_orte) this.orte.delete(this.orte.keys().next().value); return; }
      if (e.art !== 'unfall_meldung') return;
      const ev = d.ereignis ?? e.nr; if (this.unfaelle.some(j => j.ev === ev)) return;
      const o = this.orte.get(ev) || { x: e.x, y: e.y }; this.unfaelle.push({ ev, x: o.x, y: o.y, t: this.jetzt(), zustand: 'offen', u: null, an: null }); this.z.unfall_meldungen++;
    }
    unfall_schritt(dt, t) {
      const P = this.P;
      for (const j of [...this.unfaelle]) {
        if (j.zustand === 'offen') {
          if (t - j.t > this.R.unfall_warte_s) { this.unfaelle.splice(this.unfaelle.indexOf(j), 1); this.z.unfall_verfallen++; continue; }
          const zp = P.punkt_bei(j.x, j.y);
          const frei = P.einheiten.filter(u => u.art === 'streife' && u.zustand === 'streife' && u.r !== null).map(u => [P.plane(Object.assign({}, u, { weg: [] }), zp.r, zp.d, 'einsatz'), u]).filter(x => x[0] !== null).sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1));
          if (!frei.length) continue;
          const u = frei[0][1]; P.plane(u, zp.r, zp.d, 'einsatz'); u.zustand = 'unfall'; u.ab = t + P.R.ausruecken_s; j.u = u; j.zp = zp; j.zustand = 'fahrt'; this.z.unfall_fahrten++;   // Ausrücken wie Polizei I (Befund 2.6)
        }
        if (j.zustand === 'fahrt' || j.zustand === 'steht') {
          const u = j.u;
          // endet eine Fahndung, setzt Polizei I alle Streifen auf „streife“ – der Unfall-Einsatz geht weiter (Befund 1.3); anderes (Zugriff, Probe-Halt) beendet ihn
          if (u.zustand === 'streife' && P.z.enden !== this.enden && P.einheiten.includes(u)) { u.zustand = 'unfall'; if (j.zustand === 'fahrt') P.plane(u, j.zp.r, j.zp.d, 'einsatz'); else { u.zr = null; u.weg = []; } this.z.unfall_weiter++; }
          if (u.zustand !== 'unfall' || !P.einheiten.includes(u)) { this.unfaelle.splice(this.unfaelle.indexOf(j), 1); this.z.unfall_abgebrochen++; continue; }
          if (j.zustand === 'fahrt') { if (t < u.ab) continue; if (this.fahre(u, dt)) { j.zustand = 'steht'; j.an = t; u.zr = null; u.zd = null; u.weg = []; u.modus = 'streife'; } }
          else if (t - j.an >= this.R.unfall_bleib_s) { u.zustand = 'streife'; u.zr = null; u.weg = []; this.unfaelle.splice(this.unfaelle.indexOf(j), 1); this.z.unfall_fertig++; }
        }
      }
    }

    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const V = this.V, P = this.P, R = this.R, t = welt.uhr.t, sp = welt.spieler;
      const ab = (a) => { const k = V.koerper(a); return Math.hypot(k.x - sp.x, k.y - sp.y); };
      // Waisen: stehen bleiben, außer Sicht fort
      for (const w of [...this.waisen]) { const a = w.a; if (a.fort || !V.autos.includes(a)) { this.waisen.splice(this.waisen.indexOf(w), 1); continue; }
        if (!this.imBlick(a)) { V.entferne(a, 'polizeiwagen'); this.waisen.splice(this.waisen.indexOf(w), 1); this.z.entfernt++; continue; }
        a.einsatz = false; a.blaulicht = false; a.steht = 0; this.bremse(a, this.restZeit(w.v0, w.t0), dt); this.halte(a, w); }
      const da = new Set(P.einheiten);
      for (const W of [...this.wagen.values()]) {
        const u = W.u, a = W.a;
        if (a.fort || !V.autos.includes(a)) { this.fern(W); continue; }
        // Einheit fort (Ende der Fahndung: Sperren und SEK), unterwegs zu ihrem Platz, ohne Lage
        if (!da.has(u) || u.zustand === 'anfahrt' || u.zustand === 'aus' || u.r === null || u.r === undefined) { if (!this.imBlick(a)) { V.entferne(a, 'polizeiwagen'); this.wagen.delete(u.id); this.z.entfernt++; } else this.zuWaise(W); continue; }
        // Polizei II setzt zurück (kurz), der Verkehr fährt nicht rückwärts: liegt das Ziel höchstens zu_fuss_m zurück, hält der Wagen und die Beamten laufen (Polizei II: aussteigen, bis 30 m); weiter zurück fährt er um den Block
        if (u.zustand === 'zugriff' && u.kurz !== null && u.kurz !== undefined) { const z = u.kurz; u.kurz = null; u.r = W.sync.r; u.d = W.sync.d;
          if (W.sync.d - z <= R.zu_fuss_m) { u.zr = null; u.zd = null; u.weg = []; this.z.ausgestiegen++; } else if (P.plane(u, u.r, z, 'einsatz') !== null) this.z.gewendet++; this.plane_wagen(u, W, null); }
        // versetzt (ein anderer Kern hat r/d gesetzt): der Wagen bleibt nicht zurück
        if (W.sync && (u.r !== W.sync.r || Math.abs(u.d - W.sync.d) > R.versetzt_m)) { this.z.versetzt++; if (!this.imBlick(a)) { V.entferne(a, 'polizeiwagen'); this.wagen.delete(u.id); this.z.entfernt++; } else this.zuWaise(W); continue; }
        // Weg verfolgen: neue Richtung des Wagens
        const sg = V.seg.get(a.seg);
        if (sg.art === 'spur' && sg.r !== W.cur) {
          W.cur = sg.r;
          if (u.weg.length && u.weg[0] === sg.r) u.weg.shift();          // die Einheit ist in der nächsten Richtung ihres Wegs (an Ort und Stelle, die Liste bleibt dieselbe)
          // (jede neue Richtung erreicht der Wagen über einen Bogen, den die Einheit schon übernommen hat – siehe unten „fest“; Fassung 2: die Nachplanung hier war gleichwertig, LB14)
          if (W.zr !== null && W.zr !== undefined && !W.da && W.plan.length && W.plan[0] === sg.r) W.plan.shift();
        }
        // im Bogen, der nicht in die nächste Richtung der Einheit führt (der Verkehr hat mit der Freigabe umgeplant): die Einheit plant ab seinem Ende (Fassung 2, Prüfung P5 Szene)
        // (der Bogen, auf dem der Wagen ist oder für den er die Freigabe hat)
        { const fest = sg.art === 'bogen' ? sg.b.id : (a.frei !== null && a.frei !== undefined ? a.frei : null);
          if (fest !== null && fest !== W.curB && W.zr !== null && W.zr !== undefined && !W.da && V.N.boegen[fest].nach[0] !== (u.weg.length ? u.weg[0] : W.zr)) { this.z.umgeplant++; this.plane_wagen(u, W, fest); }
          W.curB = fest; }
        // der Verkehr hat den nächsten Bogen geändert (keine passende Spur mehr erreichbar): die Einheit folgt ihm
        if (sg.art === 'bogen' && W.erst === sg.b.id) W.erst = a.weg.length ? a.weg[0] : null;
        else if (sg.art === 'spur' && W.zr !== null && W.zr !== undefined && !W.da && (a.frei === null || a.frei === undefined) && a.weg.length && W.erst !== null && a.weg[0] !== W.erst && W.plan.length && V.N.boegen[a.weg[0]].von[0] === sg.r) { this.sync(W); this.z.umgeplant++; this.plane_wagen(u, W, a.weg[0]); }
        this.sync(W);
        // angekommen: auf der Zielrichtung am Ziel, oder schon darüber hinaus
        if (W.zr !== null && W.zr !== undefined && !W.da && W.plan.length === 0) { if (sg.art === 'spur' && sg.r === W.zr) { if (u.d >= W.zd - 0.5) W.da = true; } else if (W.warAuf) W.da = true; }
        W.warAuf = W.zr !== null && W.zr !== undefined && W.plan.length === 0 && sg.art === 'spur' && sg.r === W.zr;
        // fort, wenn weit weg und außer Sicht
        // nie wartend an Rot (re3-studie.md 5.2; Befund 2.7)
        if (sg.art === 'spur' && ab(a) > R.weg_m && !this.imBlick(a) && !(V.amRot(sg) && a.v < 0.3)) { V.entferne(a, 'polizeiwagen'); this.z.entfernt++; this.fern(W); continue; }
        // Tempo, Blaulicht, Stehen; vor dem Aufräumen der Blase geschützt (wie Bus, Taxi, Lieferwagen)
        W.ohne = u.zr === null || u.zr === undefined ? W.ohne + 1 : 0;
        const ein = this.einsatzFahrt(u, t); a.einsatz = ein; a.blaulicht = ein || u.zustand === 'unfall' || u.zustand === 'zugriff' || (u.art !== 'streife' && u.zustand === 'steht');
        a.wunsch = ein ? P.R.v_einsatz_mal : 1; a.vmax = ein ? P.R.v_einsatz_max : P.R.v_streife; a.steht = 0;
        const k = V.koerper(a); W.odo += Math.hypot(k.x - W.k.x, k.y - W.k.y); W.k = k;
        let rest = null;
        // jetzt stehen: Tempo fällt gleichmäßig mit brems (Bremsweg v² / (2 · brems)); als Rest ausgedrückt, den das Grenztempo dieses Tempos hat
        if (this.sollStehen(u, W)) { if (!W.stop) W.stop = { v0: a.v, t0: this.runde }; rest = this.restZeit(W.stop.v0, W.stop.t0); }
        else { W.stop = null; if (this.haltZiel(u) && W.zr !== null && W.zr !== undefined && W.plan.length === 0 && sg.art === 'spur' && sg.r === W.zr) rest = Math.max(0, (W.zd - u.d) * sg.L.l / P.RLEN[sg.r]); }
        if (rest !== null) this.bremse(a, rest, dt);
        // steht er, bleibt er an der Stelle (das Anfahren des IDM aus dem Stand wird jede Runde zurückgenommen, wie beim Bus am Halt)
        if (rest !== null) this.halte(a, W); else W.hold = null;
      }
      // Zugriff (Polizei II) zählt als Ankunft bei der Fahndung (Polizei I zählt das Ende ab der Ankunft der ersten Einheit; wer unterwegs erkennt und zugreift, kommt nie
      // „suchend“ an – mit der langsameren Anfahrt im Verkehr endete die Fahndung in der Runde nach dem Zugriff; Wahl W36)
      // nur für Einheiten mit Wagen (Befund 2.4: fern bleibt Polizei I, wie sie ist)
      if (P.fahndung.stufe && P.fahndung.ankunft === null && P.einheiten.some(u => u.zustand === 'zugriff' && this.hat(u))) { P.fahndung.ankunft = t; this.z.zugriff_ankunft = (this.z.zugriff_ankunft || 0) + 1; }
      // B5b
      this.unfall_schritt(dt, t); this.enden = P.z.enden;
      // nah: Wagen setzen (außer Sicht, mit Platz); ohne Platz wartet die Einheit fern höchstens halten_s
      for (const u of P.einheiten) {
        if (this.hat(u) || u.r === null || u.r === undefined || u.zustand === 'anfahrt' || u.zustand === 'aus') continue;
        const q = this.lage0(u); if (!q || Math.hypot(q.x - sp.x, q.y - sp.y) > R.erz_m) { this.warten.delete(u.id); continue; }
        const r = this.setze(u);
        if (r === false) { if (!this.warten.has(u.id)) { this.warten.set(u.id, this.runde); this.z.gewartet++; } else if (typeof this.warten.get(u.id) === 'number' && !this.wartet(u)) this.warten.set(u.id, 'vorbei'); }
      }
    }
    pruefe() { let waise = 0; for (const a of this.waisen) if (!this.imBlick(a)) waise++; let zwei = 0; const s = new Set(); for (const a of this.V.autos) if (a.typ === MARKE) { if (s.has(a.einheit)) zwei++; s.add(a.einheit); } return { waise_ausser_sicht: waise, zwei_wagen: zwei }; }
    zustand() { const z = [this.z.erschienen, this.z.uebergeben, this.z.unfall_fahrten, this.wagen.size, this.waisen.length, this.unfaelle.length]; for (const W of this.wagen.values()) z.push(W.a.nr, W.a.d); return z; }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit Node auf denselben Daten)
  // ort: { x, y, blick } (die Probe nimmt den Sprungpunkt „Test: Verkehr B – Festnahme mit Streifenwagen“)
  function probelauf(GS, M, D, ort, saat = 5) {
    const T = GS.baue(M, D, { saat, start: 14 * 3600, nur: ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'verkehrsleute', 'polizeiwagen'], messen: false, spieler: { x: ort.x, y: ort.y, blick: ort.blick || 0 } });
    T.W.laufe_echt(2); const s = T.W.spieler, q = T.P.punkt_bei(s.x + 150, s.y); T.P.stelle(T.P.einheiten[0], q.r, q.d); const tat = T.P.tat({ nr: 'probe', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(tat, 'polizei', true, null); T.W.laufe_echt(30);
    return { summe: T.W.pruefsumme(), wagen: T.PW ? T.PW.z.erschienen : -1, stufe: T.P.fahndung.stufe };
  }

  const PW = { Polizeiwagen, REGELN, MARKE, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = PW; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Polizeiwagen3: PW });
})(typeof window !== 'undefined' ? window : globalThis);
