// THE BLOCK – Mitfahren für Karte 3 (ÖPNV II, Teil 9a): Einsteigen am Halt, echt mitfahren, aussteigen, Vorspulen bis zu einem Halt, Fahrschein entwerten oder
// beim Fahrer kaufen, Kontrolleure, Schwarzfahren 60 DM (Gamedesign-Lauf 10, 26.11.2026, Auftrag 2026-11-26-1223-gamedesign; Bauzettel docs/plan/bauzettel-mitfahren-gd.md).
// Läuft ohne Bild in Node und im Browser, Stufe 'folgen' nach ÖPNV I, eigener Zufallsstrang 'mitfahren'. Sitzt auf ÖPNV I (oepnv.js, unverändert): der Bus bleibt
// dessen Auto im Verkehr; der Kern liest ihn nur und setzt den Spieler (Ort) jede Runde auf die Körpermitte des Busses. Beim Vorspulen nimmt er den Bus aus dem
// Verkehr (wie ÖPNV I, wenn ein Bus fern wird), stellt die Uhr auf die Ankunft am Ziel und lässt ÖPNV I ihn dort stehend wieder einsetzen.
// Abhängigkeiten als Übergabe (F68): ÖPNV I O, Verkehr V, Geld G, fahndung() (Stufe), im_auto(), sprung() (Verkehr räumen wie der Motor bei einem Sprung).
// Vorbilder: erfahrungen.md 4 („Schnellreise … mit Fahndung keine Fahrt“; „steigt ein und wieder aus“), Entscheidung 25.11. („echt mitfahren, mit Vorspulen“;
// „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM Strafe“). Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = { ein_m: 4, raus_m: 1.5, p_kontrolle: 0.04, ebe_pf: 6000, vor_schluss_s: 10 };

  class Mitfahren {
    constructor(o) {
      this.O = o.oepnv; this.V = o.verkehr; this.G = o.geld || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.fahndung = o.fahndung || (() => 0); this.im_auto = o.im_auto || (() => false); this.sprung = o.sprung || (() => { for (const a of [...this.V.autos]) this.V.entferne(a); });
      this.welt = null; this.fahrt = null; this.nr = 0; this.offen_pf = 0;
      this.z = { fahrten: 0, kontrollen: 0, abschnitte: 0, strafen: 0, personalien: 0, vorgespult: 0, verloren: 0 };
      if (this.O.z.vorgespult === undefined) this.O.z.vorgespult = 0;           // Zähler in ÖPNV I für „aus dem Verkehr genommen wegen Vorspulen“
    }
    verbinde(welt) { this.welt = welt; }
    melde(art, daten) { const s = this.welt.spieler; this.welt.ereignisse.melde(art, { x: s.x, y: s.y, reichweite: 5, dauer: 5, von: 'mitfahren', daten: Object.assign({ fahrt: this.nr }, daten) }); }
    // der Bus, der an Halt h im Dienst steht (nah, im Verkehr)
    bus_am(h) { return this.O.busse.find(b => b.linie === h.L.id && b.modus === 'nah' && b.a && b.halt === h.i && this.V.autos.includes(b.a)) || null; }
    setze_spieler(b) { const q = this.V.koerper(b.a), s = this.welt.spieler; s.x = q.x; s.y = q.y; s.blick = q.a; }
    // ---------- Einsteigen ----------
    einsteigen(art = 'schein') {
      if (!this.welt) return { ok: false, grund: 'keine_welt' };
      if (this.fahrt) return { ok: false, grund: 'schon_drin' };
      if (this.im_auto()) return { ok: false, grund: 'im_auto' };
      const s = this.welt.spieler, h = this.O.halt_bei(s.x, s.y, this.R.ein_m); if (!h) return { ok: false, grund: 'kein_halt' };
      const b = this.bus_am(h); if (!b) return { ok: false, grund: 'kein_bus' };
      // nur im Dienst und wenn der Bus noch im Dienst abfährt (spätestens 10 Spielsekunden vor 23 Uhr – ÖPNV I prüft die Abfahrt nur jede 3. Runde);
      // sonst stiege man ein, zahlte und müsste am selben Halt wieder raus (zweiter Prüfer 2.2, 5.2, 5.3)
      const t = this.welt.uhr.t, ab = Math.max(b.t_an + this.O.R.halt_s * this.O.spielsek, b.ab_plan), bis = Math.floor(t / 86400) * 86400 + this.O.R.bis;
      if (!this.O.im_dienst_t(t) || ab >= bis - this.R.vor_schluss_s) return { ok: false, grund: 'betriebsschluss' };
      let wie = 'keiner';
      if (art !== 'schwarz') {
        if (this.O.scheine > 0) { this.O.scheine--; wie = 'entwertet'; }
        else if (this.G && this.G.bezahle('kasse:oepnv', this.O.R.preis_pf, { grund: 'fahrschein_fahrer' })) wie = 'gekauft';
        else return { ok: false, grund: 'kein_geld' };
      }
      this.nr++; this.z.fahrten++;
      this.fahrt = { bus: b, linie: b.linie, ein: h.id, ein_i: h.i, halt: b.halt, abschnitt: null, wie, bezahlt: wie !== 'keiner', raus: false, t0: this.welt.uhr.t };
      this.setze_spieler(b); this.melde('fahrt_beginn', { bus: b.id, halt: h.id, schein: wie });
      return { ok: true, bus: b.id, schein: wie };
    }
    // ---------- Aussteigen: nur am Halt; 1,5 m neben dem Schild, vom Bus weg ----------
    aussteigen(grund = 'selbst') {
      const f = this.fahrt; if (!f) return { ok: false, grund: 'keine_fahrt' };
      const b = f.bus; if (grund === 'selbst' && (b.halt === null || !b.a)) return { ok: false, grund: 'faehrt' };
      const i = b.halt !== null ? b.halt : f.halt, h = b.K.halte[i]; this.raus_an(h);
      this.fahrt = null; this.melde('fahrt_ende', { grund, halt: h.id, bus: b.id });
      return { ok: true, halt: h.id };
    }
    raus_an(h) { const dx = h.sx - h.x, dy = h.sy - h.y, d = Math.hypot(dx, dy) || 1, s = this.welt.spieler; s.x = h.sx + dx / d * this.R.raus_m; s.y = h.sy + dy / d * this.R.raus_m; s.blick = Math.atan2(-dy, -dx); }
    // ---------- Kontrolle beim Abfahren von einem Halt (Abschnitt i = von Halt i zum nächsten) ----------
    kontrolle(i) {
      const f = this.fahrt; this.z.abschnitte++;
      if (this.zufall.zahl() >= this.R.p_kontrolle) return null;
      this.z.kontrollen++; let ergebnis;
      if (f.bezahlt) ergebnis = f.wie === 'entwertet' || f.wie === 'gekauft' ? 'schein' : 'schon_bezahlt';
      else if (this.G && this.G.bezahle('kasse:oepnv', this.R.ebe_pf, { grund: 'schwarzfahren' })) { f.bezahlt = true; f.wie = 'strafe'; ergebnis = 'strafe'; this.z.strafen++; }
      else { this.offen_pf += this.R.ebe_pf; f.raus = true; f.bezahlt = true; f.wie = 'personalien'; ergebnis = 'personalien'; this.z.personalien++; }
      this.melde('kontrolle', { ergebnis, abschnitt: i, halt: f.bus.K.halte[i].id });
      return ergebnis;
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      const f = this.fahrt; if (!f) return;
      const b = f.bus;
      if (b.modus !== 'nah' || !b.a || !this.V.autos.includes(b.a)) { this.z.verloren++; this.fahrt = null; this.melde('fahrt_ende', { grund: 'verloren', halt: null, bus: b.id }); return; }
      this.setze_spieler(b);
      if (b.halt === null && f.halt !== null) {
        // fährt der Bus schon außer Dienst ab (Abfahrt in derselben Runde wie 23 Uhr), steigt man am Halt aus, den er gerade verlässt
        if (b.a.dienst === false) { const h = b.K.halte[f.halt]; this.raus_an(h); this.fahrt = null; this.melde('fahrt_ende', { grund: 'feierabend', halt: h.id, bus: b.id }); return; }
        f.abschnitt = f.halt; f.halt = null; this.kontrolle(f.abschnitt); }
      else if (b.halt !== null && f.halt === null) {
        f.halt = b.halt; const h = b.K.halte[b.halt];
        if (f.raus) return void this.aussteigen('personalien');
        if (h.ende) return void this.aussteigen('endhalt');
      }
      if (b.halt !== null && b.a.dienst === false) this.aussteigen('feierabend');
    }
    // ---------- Vorspulen ----------
    ziele() {
      const f = this.fahrt; if (!f) return [];
      const K = f.bus.K, m = K.plan.m, i = f.bus.halt !== null ? f.bus.halt : f.abschnitt, r = [];
      // nach „Personalien“ nur noch bis zum nächsten Halt (dort muss man raus – zweiter Prüfer 2.1)
      for (let j = (i + 1) % m; ; j = (j + 1) % m) { r.push(K.halte[j].id); if (K.halte[j].ende || f.raus) break; }
      return r;
    }
    vorspulen(zielId) {
      const f = this.fahrt; if (!f) return { ok: false, grund: 'keine_fahrt' };
      if (this.fahndung() > 0) return { ok: false, grund: 'fahndung' };
      const zl = this.ziele(); if (!zl.includes(zielId)) return { ok: false, grund: 'ziel' };
      const b = f.bus, K = b.K, P = K.plan, m = P.m, O = this.O, V = this.V, t = this.welt.uhr.t, a = b.a, steht = b.halt !== null;
      // Verspätung jetzt – wie ÖPNV I sie rechnet, wenn ein Bus den Verkehr verlässt (stehend: Reststandzeit; fahrend: Lage gegen den Plan)
      const vsp = steht ? Math.max(0, b.t_an + O.R.halt_s * O.spielsek - (b.runde + P.ab[b.halt])) : Math.max(0, (t - b.runde) - O.planzeit(K, a.abschnitt, a.seg, a.d));
      const start = steht ? b.halt : (f.abschnitt + 1) % m;                  // erster Abschnitt, für den noch gewürfelt wird
      let j = K.halte.findIndex(h => h.id === zielId);
      const an = jj => b.runde + P.an[jj] + vsp, bis = Math.floor(t / 86400) * 86400 + O.R.bis;
      // die Uhr springt auf an(j) + 1 (Rundung, siehe unten): auch das muss vor 23 Uhr liegen (zweiter Prüfer 2.3)
      if (an(j) + 1 >= bis) return { ok: false, grund: 'betriebsschluss' };
      // Kontrolle je übersprungenem Abschnitt; Personalien → die Fahrt endet am nächsten Halt
      let n = 0;
      for (let k = start; k !== j; k = (k + 1) % m) { n++; this.kontrolle(k); if (f.raus) { j = (k + 1) % m; break; } }
      // 1 Spielsekunde nach der Ankunft laut Plan: so liegt die Lage sicher „am Halt“ (Rundung der Fahrplanzeiten)
      const tz = an(j) + 1;
      V.entferne(a); O.zurueck(b, t, 'vorgespult');
      this.sprung();
      let erg = null; const W = this.welt, dann = () => {
        const q = O.lage_fern(b, tz);
        if (!q || !q.steht || q.halt !== j || !O.setze(b, q, tz, true)) { this.z.verloren++; this.raus_an(K.halte[j]); this.fahrt = null; this.melde('fahrt_ende', { grund: 'verloren', halt: K.halte[j].id, bus: b.id }); erg = { ok: false, grund: 'verloren' }; return; }
        this.z.vorgespult++; f.halt = j;
        const r = this.aussteigen(f.raus ? 'personalien' : 'vorgespult');
        erg = { ok: true, halt: r.halt, t: tz, abschnitte: n };
      };
      // MH-M Ü2b: über die Zeitsprung-Regel – Bus an den Halt setzen und aussteigen bei Uhr = Ankunft, vor dem Schritt der Systeme
      if (typeof W.springe === 'function') W.springe(tz - W.uhr.t, dann, { schritt: false }); else { W.uhr.t = tz; dann(); }
      return erg;
    }
    pruefe() { const f = this.fahrt; return { fahrt_ohne_bus: f && (f.bus.modus !== 'nah' || !f.bus.a) ? 1 : 0 }; }
    zustand() { const f = this.fahrt; return [this.nr, this.offen_pf / 100, this.z.kontrollen, this.z.abschnitte, f ? 1 : 0, f ? f.ein_i : -1, f && f.halt !== null ? f.halt : -1, f && f.abschnitt !== null ? f.abschnitt : -1, f && f.bezahlt ? 1 : 0, f && f.raus ? 1 : 0]; }
  }

  // gleicher Ablauf in Node und in der Seite (Ladetest vergleicht die Prüfsumme – F58): Bus an einen Halt holen, einsteigen, mitfahren, vorspulen
  function probelauf(K3, V3, OM, GM, MM, netz, od, go, saat = 7) {
    const W = new K3.Welt({ saat, uhr: { start: 86400 + 14 * 3600 } }), G = new GM.Geld({ orte: go }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    const L = od.linien[0], h = L.halte[2]; W.spieler = { x: h.sx, y: h.sy, blick: Math.atan2(h.y - h.sy, h.x - h.sx) };
    const sicht = p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 60;
    const V = new V3.Verkehr(netz, { sichtbar: sicht, neuesZiel: a => { a.weg = []; a.ziel = null; } }); W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
    const O = new OM.Oepnv({ verkehr: V, geld: G, daten: JSON.parse(JSON.stringify(od)), sichtbar: sicht, v3: V3 }); W.melde_an('oepnv', 'folgen', O); O.verbinde(W);
    const M = new MM.Mitfahren({ oepnv: O, verkehr: V, geld: G }); W.melde_an('mitfahren', 'folgen', M); M.verbinde(W);
    O.hierher(h.id); let ein = false, vor = null;
    for (let k = 0; k < 30 * 150; k++) { W.schritt(); if (!ein && M.einsteigen('schein').ok) ein = true; if (ein && !vor && M.fahrt && M.fahrt.halt === null) vor = M.vorspulen(M.ziele().slice(-1)[0]); if (vor) break; }
    for (let k = 0; k < 30 * 10; k++) W.schritt();
    return { summe: W.pruefsumme(), ein, vor, z: M.z };
  }

  const MF = { Mitfahren, REGELN, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = MF; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Mitfahren3: MF });
})(typeof window !== 'undefined' ? window : globalThis);
