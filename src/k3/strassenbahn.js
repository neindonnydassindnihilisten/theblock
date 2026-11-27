// THE BLOCK – Straßenbahn für Karte 3 (ÖPNV II, Teil 9c): Linie T1 auf dem Gleis der Karte (Bahnhofstraße und Magistrale, Feld `tram`), fester Takt,
// fern als Fahrplan, nah als 18-m-Wagen im Verkehr auf der inneren Spur, Endstellen ohne Schleife mit Gleiswechsel (Zweirichtungswagen), Fahrscheine gemeinsam
// mit dem Bus (Gamedesign-Lauf 12, 26.11.2026, Auftrag 2026-11-26-1826-gamedesign; Bauzettel docs/plan/bauzettel-strassenbahn-gd.md).
// Erbt den Kern ÖPNV I (oepnv.js, unverändert; Übergabe o.oepnv_kern – F68): fern/nah, Halten, Verspätung, Betrieb nach der Uhr, Fahrschein und „hierher“
// sind dieselben wie beim Bus. Neu sind nur der Fahrplan mit Gleiswechsel, der Wagen (Typ 'tram'), eigene Schlüssel der Halte und der geteilte Schein-Zähler.
// Läuft ohne Bild in Node und im Browser, Stufe 'folgen' nach dem Verkehr, eigener Zufallsstrang 'strassenbahn'. Mitfahren über eine zweite Instanz von
// mitfahren.js (unverändert) auf diesem Kern. Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar (Bauzettel Abschnitt 4). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  // halten_s: höchstens ein halber Takt hinter Autos warten (Lauf 14, zweiter Prüfer 2.5: mit einem ganzen Takt läge die Bahn danach genau auf der nächsten) – A
  const REGELN = { takt: 1800, wagen_l: 18.1, wechsel_s: 4, versatz: { T1: 0 }, halten_s: 30 };
  const SCHLUESSEL = 'TRAM:';

  function baue(OE) {
    class Strassenbahn extends OE.Oepnv {
      constructor(o) {
        // der Bus-Kern baut mit leerer Linienliste nichts (kein Parkverbot nötig: auf dem Gleis gibt es keine Bordsteinplätze); den Fahrplan baut die Bahn selbst
        super(Object.assign({}, o, { daten: { linien: [] }, regeln: Object.assign({ takt: REGELN.takt, bus_l: REGELN.wagen_l, versatz: REGELN.versatz, halten_s: REGELN.halten_s }, o.regeln || {}) }));
        this.D = o.daten; this.T = Object.assign({}, REGELN, o.regeln_tram || {}); this._quelle = o.scheine_von || null;
        this.z.wechsel = 0; this.z.wechsel_wartet = 0;
        const V = this.V, R = this.R, HALT = R.halt_s * this.spielsek, WENDE = R.wende_s * this.spielsek, WECHSEL = this.T.wechsel_s * this.spielsek;
        for (const L of this.D.linien) {
          const m = L.halte.length, e = L.hin - 1, st = [], fahr = [], wx = [];
          for (let i = 0; i < m; i++) {
            const h = L.halte[i], n = L.halte[(i + 1) % m];
            if (h.ankunft) { st.push([['S' + h.r + '_' + h.spur, h.d, h.d, WECHSEL]]); fahr.push(WECHSEL); wx.push(true); continue; }   // Gleiswechsel: steht an der Ankunft
            const S = []; let seg = 'S' + h.r + '_' + h.spur, von = h.d;
            for (const bid of L.wege[i]) { const b = V.N.boegen[bid]; S.push([seg, von, V.seg.get(seg).L.l]); S.push(['B' + bid, 0, V.seg.get('B' + bid).L.l]); seg = 'S' + b.nach[0] + '_' + b.nach[1]; von = 0; }
            S.push([seg, von, Math.min(n.d, V.seg.get(seg).L.l)]);
            for (const q of S) q.push((q[2] - q[1]) / (R.faktor * V.seg.get(q[0]).v0) * this.spielsek);
            st.push(S); fahr.push(S.reduce((s, q) => s + q[3], 0)); wx.push(false);
          }
          // Umlauf auf ein Vielfaches des Takts; der Rest dehnt die Fahrzeiten (wie ÖPNV I), nicht den Gleiswechsel
          const norm = fahr.reduce((s, f, i) => s + (wx[i] ? 0 : f), 0), fest = fahr.reduce((s, f, i) => s + (wx[i] ? f : 0), 0);
          const roh = norm + fest + (m - 2) * HALT + 2 * WENDE, n = Math.ceil(roh / R.takt), U = n * R.takt, dehn = (U - 2 * WENDE - (m - 2) * HALT - fest) / norm;
          for (let i = 0; i < m; i++) if (!wx[i]) { fahr[i] *= dehn; for (const q of st[i]) q[3] *= dehn; }
          const an = new Array(m).fill(0), ab = new Array(m).fill(0);
          // Wende an den beiden Abfahrten der Endstellen (Halt 0 am Ende der Runde, Halt e+1); an der Ankunft nur der Halt zum Aussteigen
          for (let i = 1; i < m; i++) { an[i] = ab[i - 1] + fahr[i - 1]; ab[i] = an[i] + (i === e + 1 ? WENDE : HALT); }
          an[0] = ab[m - 1] + fahr[m - 1];
          const K = { id: L.id, name: L.name, daten: L, halte: L.halte, st, plan: { m, e, n, U, roh, dehn, an, ab, fahr }, versatz: R.versatz[L.id] || 0, tram: true };
          this.linien.push(K);
          for (const [i, h] of L.halte.entries()) this.halte.set(h.id, Object.assign({ L: K, i, rechts: null }, h));
          for (let k = 0; k < n; k++) this.busse.push({ id: L.id + '#' + (k + 1), linie: L.id, K, k, vsp: 0, modus: 'fern', a: null, halt: null, puffer: null, runde: null });
        }
      }
      // ein Zähler für Bus und Bahn (ein Verkehrsbetrieb): der Bus-Kern hält ihn, die Bahn liest und schreibt dort
      get scheine() { return this._quelle ? this._quelle.scheine : (this._eigene || 0); }
      set scheine(v) { if (this._quelle) this._quelle.scheine = v; else this._eigene = v; }
      verbinde(welt) { super.verbinde(welt); }
      // Einsteigen und Automat nur an Abfahrts-Halten (die Ankunft der Endstelle teilt das Schild mit der Abfahrt)
      halt_bei(x, y, m) { let best = null, bd = Infinity; for (const h of this.halte.values()) { if (h.ankunft) continue; const d = Math.hypot(h.sx - x, h.sy - y); if (d <= m && d < bd) { bd = d; best = h; } } return best; }
      ziele(a, K, i) { super.ziele(a, K, i); a.parkziel = SCHLUESSEL + K.halte[(i + 1) % K.plan.m].id; a.parkziel_ = a.parkziel; }
      // im Gleiswechsel fährt kein Wagen: erscheinen nur stehend (an der Ankunft oder schon an der Abfahrt)
      setze(b, q, t, steht, v = 0) {
        if (!steht && b.K.halte[q.abschnitt].ankunft) return false;
        const r = super.setze(b, q, t, steht, v); if (r !== false && b.a) b.a.typ = 'tram'; return r;
      }
      // im Gleiswechsel (fahrend fern an der Ankunft) erscheint kein Wagen – dort wird auch nicht hinter Autos gewartet (Lauf 14, Befund G-3)
      darf_setzen(b, q) { return q.steht || !b.K.halte[q.abschnitt].ankunft; }
      ankunft(b, t) { super.ankunft(b, t); b.a.typ = 'tram'; }
      abfahrt(b, t) {
        const h = b.K.halte[b.halt];
        if (h.ankunft) return this.wechsel(b, t);
        // nach Betriebsschluss bleibt eine Bahn an der Abfahrt der Endstelle stehen (der Bus-Kern nimmt sie heraus, sobald sie außer Sicht ist) – sie fährt nicht leer zurück (zweiter Prüfer 1.9)
        if (h.ende && !this.im_dienst_t(t)) return;
        return super.abfahrt(b, t);
      }
      // an der Ankunft gibt es keine Abfahrt (nur aussteigen)
      abfahrten(haltId, t, max = 6) { const h = this.halte.get(haltId); return h && h.ankunft ? [] : super.abfahrten(haltId, t, max); }
      // aus dem Verkehr, während sie an der Ankunft auf den Gleiswechsel wartet: fern fährt sie ab, wann der Wechsel frühestens ginge – jetzt (zweiter Prüfer 2.4)
      zurueck(b, t, grund) {
        const i = b.halt, runde = b.runde, warten = i !== null && b.K.halte[i].ankunft;
        super.zurueck(b, t, grund);
        if (warten) b.vsp = Math.max(b.vsp, t - (runde + b.K.plan.ab[i]));
      }
      // Platz auf dem Gegengleis: kein Wagen derselben Spur, der sich mit dem Wagen (± 3 m) überschneidet, und kein Wagenkasten in der Welt, der den neuen
      // Kasten berührt (wie der Verkehr Zusammenstöße zählt). Nicht platzFrei: dessen 9-m-Feld in der Welt sperrte auch Autos, die auf dem Ankunftsgleis
      // hinter der Bahn warten – sie kämen nie los (gemessen 26.11.: Gleiswechsel 858-mal gesperrt, zwei Bahnen dahinter nach 45 s herausgenommen)
      frei_gleis(a, seg, d) {
        const V = this.V, s = V.seg.get(seg), l = this.R.bus_l;
        for (const x of s.autos) if (x !== a && x.d > d - l - 3 && x.d - x.l < d + 3) return false;
        if (d - l < 5 && (s.rein || []).some(j => V.seg.get('B' + j).autos.length)) return false;
        const f = this.lage_auf(s.L, d), h = this.lage_auf(s.L, Math.max(0, d - l)), k = V.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), l + 2, V.breite(l) + 0.6);
        for (const x of V.autos) if (x !== a && V.ueberlappen(k, V.kasten(x))) return false;
        return true;
      }
      // Gleiswechsel an der Endstelle: Wagen von der Ankunft auf das Gegengleis an den Abfahrts-Halt (gleiche Nummer); ist dort kein Platz, wartet er
      wechsel(b, t) {
        const V = this.V, K = b.K, i = b.halt, j = (i + 1) % K.plan.m, h = K.halte[j], seg = 'S' + h.r + '_' + h.spur, a = b.a;
        if (!this.frei_gleis(a, seg, h.d)) { this.z.wechsel_wartet++; return; }
        V.entferne(a);
        const a2 = V.neu(seg, h.d, { v: 0, klasse: 'gross', laenge: this.R.bus_l, typ: 'tram', wunsch: 0 }); a2.nr = a.nr;
        for (const k of ['bus', 'linie', 'dienst', 'runde']) a2[k] = a[k];
        a2.abschnitt = i; a2.wunsch = b.wunsch;
        b.vsp = Math.max(0, t - b.ab_plan); b.a = a2; b.halt = null; this.z.wechsel++;
        if (this.welt) this.welt.ereignisse.melde('bus_faehrt', { x: K.halte[i].sx, y: K.halte[i].sy, reichweite: 30, dauer: 30, von: 'strassenbahn', daten: { bus: b.id, linie: K.id, halt: K.halte[i].id } });
        // angekommen an der Abfahrt nach der Zeit des Gleiswechsels (wie im Plan; sonst holte nah eine Bahn 4 s mehr auf als fern – zweiter Prüfer 2.3)
        this.halt_an(b, j, t + this.T.wechsel_s * this.spielsek, h.d);
      }
      pruefe() {
        let rest = 0; const meine = new Set(this.busse.filter(b => b.modus === 'nah' && b.a).map(b => b.a.parkziel_));
        for (const [k, v] of this.V.belegt) if (String(k).startsWith(SCHLUESSEL) && !(meine.has(k) && v !== 'fest')) rest++;
        return { halt_rest: rest };
      }
    }
    return Strassenbahn;
  }
  const OE0 = (wurzel.K3 && wurzel.K3.Oepnv3) || null;
  let Klasse = null;
  // Klasse wird beim ersten Bau gebildet: der Kern ÖPNV I kommt als Übergabe (o.oepnv_kern) oder aus window.K3 (Probe-Spieldatei)
  function Strassenbahn(o) { const OE = o.oepnv_kern || OE0 || (wurzel.K3 && wurzel.K3.Oepnv3); if (!OE) throw new Error('Straßenbahn braucht oepnv.js (o.oepnv_kern)'); if (!Klasse || Klasse.__oe !== OE) { Klasse = baue(OE); Klasse.__oe = OE; } return new Klasse(o); }

  // gleicher Ablauf in Node und in der Seite (Ladetest vergleicht die Prüfsumme – F58): Bahn an Nordtor holen, einsteigen, vorspulen bis zur Endstelle
  function probelauf(K3, V3, OE, GM, MM, netz, td, od, go, saat = 7) {
    const W = new K3.Welt({ saat, uhr: { start: 86400 + 14 * 3600 } }), G = new GM.Geld({ orte: go }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    const L = td.linien[0], h = L.halte[0]; W.spieler = { x: h.sx, y: h.sy, blick: Math.atan2(h.y - h.sy, h.x - h.sx) };
    const sicht = p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 60;
    const V = new V3.Verkehr(netz, { sichtbar: sicht, neuesZiel: a => { a.weg = []; a.ziel = null; } }); W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
    const O = new OE.Oepnv({ verkehr: V, geld: G, daten: JSON.parse(JSON.stringify(od)), sichtbar: sicht, v3: V3 }); W.melde_an('oepnv', 'folgen', O); O.verbinde(W);
    const S = Strassenbahn({ oepnv_kern: OE, verkehr: V, geld: G, daten: JSON.parse(JSON.stringify(td)), sichtbar: sicht, v3: V3, scheine_von: O }); W.melde_an('strassenbahn', 'folgen', S); S.verbinde(W);
    const M = new MM.Mitfahren({ oepnv: S, verkehr: V, geld: G }); W.melde_an('mitfahren_tram', 'folgen', M); M.verbinde(W);
    S.hierher(h.id); let ein = false, vor = null;
    for (let k = 0; k < 30 * 150; k++) { W.schritt(); if (!ein && M.einsteigen('schein').ok) ein = true; if (ein && !vor && M.fahrt && M.fahrt.halt === null) vor = M.vorspulen(M.ziele().slice(-1)[0]); if (vor) break; }
    for (let k = 0; k < 30 * 10; k++) W.schritt();
    return { summe: W.pruefsumme(), ein, vor, z: S.z };
  }

  const SB = { Strassenbahn, REGELN, SCHLUESSEL, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = SB; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Strassenbahn3: SB });
})(typeof window !== 'undefined' ? window : globalThis);
