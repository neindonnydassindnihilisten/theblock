// THE BLOCK – Taxi für Karte 3 (ÖPNV II, Teil 9b): winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle, echt mitfahren mit Vorspulen, Preis nach Tarif
// (Gamedesign-Lauf 11, 26.11.2026, Auftrag 2026-11-26-1523-gamedesign; Bauzettel docs/plan/bauzettel-taxi-gd.md). Läuft ohne Bild in Node und im Browser,
// Stufe 'folgen' nach dem Verkehr, eigener Zufallsstrang 'taxi'. Sitzt auf dem Verkehr (verkehr.js, unverändert) wie Lieferwagen und Bus: ein Taxi ist ein Auto
// der Klasse 'taxi' mit Auftrag „halte an diesem Bordsteinplatz“ (parkziel = Platz). Am Platz nimmt der Verkehr es heraus; der Kern markiert den Platz 'taxi'
// (der Motor zeichnet nur 'fest', die Blase parkt nur 'fest' aus) und lässt es beim Losfahren an derselben Stelle wieder in den Verkehr.
// Abhängigkeiten als Übergabe (F68): Verkehr V, Geld G, v3 (verkehr.js), sichtbar(p), Telefonzellen, Stände, Viertel, fahndung(), im_auto(), im_bus(), sprung().
// Vorbilder: erfahrungen.md 4 (Taxi des alten Spiels: winken, Ziel-Liste, kürzester Weg, Vorspulen, Anteil zahlen, „Ab 2 Sternen hält keiner“; Lehren: genug freie
// Taxis, nach Fahrstrecke wählen), verbindungen.md 1 (GTA 2: „Taxis tragen sich in eine Liste ein, der Kunde holt sich das nächste“), re3-studie.md R10 (Auftrag je Auto).
// Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar (Bauzettel Abschnitt 4). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    p_frei: 0.6, winken_m: 120, weg_max_m: 400, rand_m: 40, ende_m: 10, ein_m: 5, anruf_m: 3, erz_m: [110, 230], nah_m: 250, anfahrt_max_m: 450, anruf_s: 60,
    warte_s: 60, warte_ziel_s: 20, nachruecken_s: 300, grund_pf: 300, km_pf: 193, nacht_km_pf: 210, nacht: [22 * 3600, 6 * 3600], runden_pf: 10, faktor: 0.7,
    fahndung_max: 1, langsam: 1, raus_m: 2, stand_n: 2, takt: 15, ziel_max_m: 300, puffer_m: 8, brems: 2.5
  };
  const MARKE = 'taxi', STAND = 'taxistand';

  class Taxi {
    constructor(o) {
      const V3 = o.v3 || (wurzel.K3 && wurzel.K3.Verkehr3) || (typeof require !== 'undefined' ? require('./verkehr.js') : null);
      if (!V3) throw new Error('Taxi braucht verkehr.js (o.v3)');
      this.lage_auf = V3.lage; this.V = o.verkehr; this.G = o.geld || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.sichtbar = o.sichtbar || (() => false); this.spielsek = o.spielsek ?? 30; this.telefone = o.telefone || []; this.fahndung = o.fahndung || (() => 0);
      this.im_auto = o.im_auto || (() => false); this.im_bus = o.im_bus || (() => false); this.sprung = o.sprung || (() => { for (const a of [...this.V.autos]) this.V.entferne(a); });
      this.welt = null; this.runde = 0; this.nr = 0; this.offen_pf = 0; this.frei_nr = new Map(); this.taxis = []; this.fahrt = null; this.ruf = null; this.staende = [];
      this.z = { gewunken: 0, angerufen: 0, gekommen: 0, fahrten: 0, vorgespult: 0, verloren: 0, bezahlt: 0, offen: 0, nachgerueckt: 0, abgefahren: 0, abgeraeumt: 0, kein_taxi: 0 };
      const V = this.V;
      this.jeR = new Map(); this.spuren = [];
      for (const s of V.seg.values()) if (s.art === 'spur') { (this.jeR.get(s.r) || this.jeR.set(s.r, []).get(s.r)).push(s); if (s.L.l > 40 && !V.N.richtungen[s.r].kreisel) { const m = this.lage_auf(s.L, s.L.l / 2); this.spuren.push({ s, x: m.x, y: m.y }); } }
      this.kurz = r => Math.min(...(this.jeR.get(r) || []).map(s => s.L.l));
      // Bordsteinplätze, an denen ein Taxi halten darf: nicht in den ersten und letzten 10 m einer Straße (Kreuzung)
      // AUSBAU-B Anfang (Spur B, B1e, Auftrag 2026-11-28-1619-ausbau-b): und nicht im Parkverbot des Verkehrs (dort überstreicht der Kasten eines Lkw den Platz; verkehr.js parkverbot();
      // vorher standen Taxis auch dort – 30 dieser Plätze lagen in der Liste, Befund 8 des zweiten Prüfers B1b–B1d)
      const verbot = V.parkverbot ? V.parkverbot() : new Set();
      this.plaetze = V.N.parken.filter(p => p.s >= this.R.ende_m && p.s <= this.kurz(p.richtung) - this.R.ende_m && !verbot.has(p.id));
      // AUSBAU-B Ende
      this.pid = new Map(V.N.parken.map(p => [p.id, p]));
      // Ziele: je Viertel der Platz nächst der Mitte (im Viertel, sonst nächster), dazu die Stände
      this.zielliste = [];
      for (const [i, v] of (o.viertel || []).entries()) {
        let cx = 0, cy = 0; for (const q of v.p) { cx += q[0]; cy += q[1]; } cx /= v.p.length; cy /= v.p.length;
        const innen = this.plaetze.filter(p => Taxi.innen(v.p, p.x, p.y)), L = (innen.length ? innen : this.plaetze).slice().sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy) || (a.id < b.id ? -1 : 1));
        this.zielliste.push({ id: 'V' + i, name: v.n, x: cx, y: cy, kand: L.slice(0, 40).map(p => p.id) });
      }
      this.stand_daten = o.staende || [];
      // je Richtung die Spur am Bordstein (rechts in Fahrtrichtung: größter Abstand zur Seite (−sin, cos) der ersten Spur)
      this.rechts = new Map();
      for (const r of V.N.richtungen) { const L0 = V.seg.get('S' + r.id + '_' + r.spuren[0].i).L, q0 = this.lage_auf(L0, Math.min(5, L0.l / 2)); let best = r.spuren[0].i, bw = -Infinity;
        for (const sp of r.spuren) { const L = V.seg.get('S' + r.id + '_' + sp.i).L, q = this.lage_auf(L, Math.min(5, L.l / 2)), w = (q.x - q0.x) * -Math.sin(q0.w) + (q.y - q0.y) * Math.cos(q0.w); if (w > bw) { bw = w; best = sp.i; } }
        this.rechts.set(r.id, best); }
    }
    static innen(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
    // Stände an den Halten „Bahnhof“ und „Markt“ der Buslinien (gleich in Test und Probe – F58)
    static staende_aus(od) {
      const r = [];
      for (const [id, anker, name] of [['T1', 'Bahnhof', 'Taxistand Bahnhof'], ['T2', 'Markt', 'Taxistand Markt']]) {
        for (const L of od.linien) { const h = L.halte.find(q => q.anker === anker); if (h) { r.push({ id, name, x: h.sx, y: h.sy }); break; } }
      }
      return r;
    }
    verbinde(welt) {
      this.welt = welt; const V = this.V;
      if (this.G) this.G.topf('kasse:taxi', 'kasse', 'taxi');
      // je Stand zwei benachbarte Plätze derselben Straße nächst dem Halt, nicht im Halteverbot des Busses ('oepnv') und nicht belegt von einer Szene
      for (const S of this.stand_daten) {
        const L = this.plaetze.filter(p => { const b = V.belegt.get(p.id); return b === undefined || b === 'fest'; }).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y) || (a.id < b.id ? -1 : 1));
        let wahl = null;
        for (const p of L.slice(0, 30)) { const q = L.find(x => x !== p && x.richtung === p.richtung && Math.abs(x.s - p.s) <= 7); if (q) { wahl = [p, q]; break; } }
        if (!wahl) continue;
        const st = { id: S.id, name: S.name, x: S.x, y: S.y, plaetze: wahl.map(p => p.id), leer_seit: new Map() };
        this.staende.push(st); this.zielliste.push({ id: S.id, name: S.name, x: S.x, y: S.y, kand: wahl.map(p => p.id).concat(L.slice(0, 20).map(p => p.id)) });
        for (const id of st.plaetze) this.stelle(id, 'stand', st.id);
      }
    }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    melde(art, daten) { if (this.welt) this.welt.ereignisse.melde(art, { x: daten.x ?? this.welt.spieler.x, y: daten.y ?? this.welt.spieler.y, reichweite: 30, dauer: 10, von: 'taxi', daten }); }
    gesperrt() { return this.fahndung() > this.R.fahndung_max; }
    frei(a) { return a && a.klasse === 'taxi' && this.frei_nr.get(a.nr) === true; }
    stelle(platzId, quelle, stand) {                                        // ein Taxi steht am Platz (nicht im Verkehr)
      this.V.belegt.set(platzId, MARKE);
      const t = { id: 'T' + (++this.nr), a: null, platz: platzId, zustand: 'steht', quelle, stand: stand || null, bis: quelle === 'stand' ? Infinity : this.jetzt() + this.R.warte_s * this.spielsek, gefahren: 0 };
      this.taxis.push(t); return t;
    }
    // ---------- Wege ----------
    richtung_von(a) { const s = this.V.seg.get(a.seg); return s.art === 'spur' ? s.r : s.b.nach[0]; }
    haltBei(p, l) { return Math.min(p.s + l / 2, this.kurz(p.richtung) - 1); }
    // Weg (Bögen) für ein fahrendes Auto zum Platz p; null = keiner. Beachtet die Freigabe (der erste Bogen bleibt) und die Lage hinter dem Platz
    weg_fuer(a, p) {
      const V = this.V, s = V.seg.get(a.seg), parks = this.haltBei(p, a.l);
      if (s.art === 'spur' && a.frei !== null) { const r = V.weg(V.N.boegen[a.frei].nach[0], p.richtung); return r ? [a.frei].concat(r) : null; }
      const r = this.richtung_von(a);
      const puffer = Math.max(this.R.puffer_m, a.v * a.v / (2 * this.R.brems) + 5);       // ruhig bremsen bis zum Platz (zweiter Prüfer: 8 m bei 50 km/h war eine Vollbremsung)
      if (r === p.richtung && (s.art === 'bogen' || a.d < parks - puffer)) return [];
      if (r === p.richtung) { for (const bid of s.raus) { const w = V.weg(V.N.boegen[bid].nach[0], p.richtung); if (w) return [bid].concat(w); } return null; }
      return V.weg(r, p.richtung);
    }
    weg_laenge(segId, d, weg, p, l) {                                       // Meter vom Ort (segId, d) über die Bögen bis zum Halt am Platz p
      const V = this.V; let seg = V.seg.get(segId), m = 0, pos = d;
      if (seg.art === 'bogen') { m += seg.L.l - pos; seg = V.seg.get(seg.nach); pos = 0; }
      for (const bid of weg) { m += seg.L.l - pos; const b = V.N.boegen[bid]; m += V.seg.get('B' + bid).L.l; seg = V.seg.get('S' + b.nach[0] + '_' + b.nach[1]); pos = 0; }
      return m + Math.max(0, this.haltBei(p, l) - pos);
    }
    weg_zeit(segId, d, weg, p, l) {                                         // Spielsekunden wie der Fahrplan des Busses: Länge ÷ (0,7 × Straßentempo)
      const V = this.V, f = this.R.faktor; let seg = V.seg.get(segId), t = 0, pos = d;
      if (seg.art === 'bogen') { t += (seg.L.l - pos) / (f * seg.v0); seg = V.seg.get(seg.nach); pos = 0; }
      for (const bid of weg) { t += (seg.L.l - pos) / (f * seg.v0); const b = V.N.boegen[bid], bs = V.seg.get('B' + bid); t += bs.L.l / (f * bs.v0); seg = V.seg.get('S' + b.nach[0] + '_' + b.nach[1]); pos = 0; }
      return (t + Math.max(0, this.haltBei(p, l) - pos) / (f * seg.v0)) * this.spielsek;
    }
    platz_bei(x, y) {                                                       // freier Bordsteinplatz bis 40 m, nächster zuerst
      const L = []; for (const p of this.plaetze) { const d = Math.hypot(p.x - x, p.y - y); if (d <= this.R.rand_m && !this.V.belegt.has(p.id)) L.push([d, p]); }
      return L.sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1)).map(q => q[1]);
    }
    beauftrage(a, p, weg) {                                                 // das Auto fährt den Weg und hält am Platz p
      const V = this.V;
      if (a.parkziel && V.belegt.get(a.parkziel) === a.nr) V.belegt.delete(a.parkziel);
      a.weg = weg; a.ziel = p.richtung; a.parkziel = p.id; a.parks = this.haltBei(p, a.l); V.belegt.set(p.id, a.nr); this.frei_nr.set(a.nr, false);
    }
    // ---------- Spieler: winken, anrufen, einsteigen ----------
    sperre() {
      if (!this.welt) return 'keine_welt'; if (this.fahrt) return 'schon_drin'; if (this.im_auto()) return 'im_auto'; if (this.im_bus()) return 'im_bus';
      if (this.gesperrt()) return 'fahndung'; return null;
    }
    winken() {
      const g = this.sperre(); if (g) return { ok: false, grund: g };
      if (this.ruf || this.taxis.some(t => t.quelle !== 'stand' && t.kunde && t.zustand !== 'weg')) return { ok: false, grund: 'schon_gerufen' };
      const s = this.welt.spieler, V = this.V, P = this.platz_bei(s.x, s.y); if (!P.length) return { ok: false, grund: 'kein_platz' };
      let best = null;
      for (const a of V.autos) {
        if (!this.frei(a)) continue; const q = V.lage(a); if (Math.hypot(q.x - s.x, q.y - s.y) > this.R.winken_m || !this.sichtbar(q)) continue;
        // je Taxi der nächste freie Platz beim Spieler, den es erreicht; unter den Taxis das mit dem kürzesten Fahrweg (erfahrungen.md 4: nach Fahrstrecke, nicht Luftlinie)
        for (const p of P.slice(0, 4)) { const w = this.weg_fuer(a, p); if (!w) continue; const m = this.weg_laenge(a.seg, a.d, w, p, a.l); if (m > this.R.weg_max_m) continue; if (!best || m < best.m) best = { a, p, w, m }; break; }
      }
      if (!best) { this.z.kein_taxi++; return { ok: false, grund: 'kein_taxi' }; }
      this.beauftrage(best.a, best.p, best.w);
      const t = { id: 'T' + (++this.nr), a: best.a, platz: best.p.id, zustand: 'kommt', quelle: 'gewunken', kunde: true, bis: null, gefahren: 0 };
      this.taxis.push(t); this.z.gewunken++; this.melde('taxi_kommt', { taxi: t.id, wie: 'gewunken', platz: best.p.id, m: Math.round(best.m) });
      return { ok: true, taxi: t.id, nr: best.a.nr, platz: best.p.id, m: best.m };
    }
    anrufen() {
      const g = this.sperre(); if (g) return { ok: false, grund: g };
      const s = this.welt.spieler; let z = null, zd = Infinity;
      for (const t of this.telefone) { const d = Math.hypot(t[1] - s.x, t[2] - s.y); if (d <= this.R.anruf_m && d < zd) { zd = d; z = t; } }
      if (!z) return { ok: false, grund: 'keine_zelle' };
      if (!this.platz_bei(z[1], z[2]).length) return { ok: false, grund: 'kein_platz' };
      if (this.ruf || this.taxis.some(t => t.quelle !== 'stand' && t.kunde && t.zustand !== 'weg')) return { ok: false, grund: 'schon_gerufen' };
      this.ruf = { zelle: z[0], x: z[1], y: z[2], bis: this.jetzt() + this.R.anruf_s * this.spielsek }; this.z.angerufen++;
      this.anfahrt();
      return { ok: true, zelle: z[0] };
    }
    anfahrt() {                                                             // die Zentrale schickt ein Taxi: kürzester Weg aus bis zu 60 Proben, ganz in der Nähe des Spielers
      const V = this.V, R = this.R, sp = this.welt.spieler, P = this.platz_bei(this.ruf.x, this.ruf.y)[0]; if (!P) return false;
      let best = null;
      for (let k = 0; k < 60; k++) {
        const q = this.spuren[this.zufall.ganz(this.spuren.length)], d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d < R.erz_m[0] || d > R.erz_m[1] || q.s.r === P.richtung) continue;
        const pos = this.zufall.zwischen(4, q.s.L.l - 30), p = this.lage_auf(q.s.L, pos), dp = Math.hypot(p.x - sp.x, p.y - sp.y);
        if (this.sichtbar(p) || dp < R.erz_m[0] || dp > R.erz_m[1]) continue;
        const w = V.weg(q.s.r, P.richtung); if (!w) continue;
        let nah = true; for (const bid of w) { const r = V.N.boegen[bid].nach[0]; for (const s of this.jeR.get(r) || []) { const e = s.L.p[s.L.p.length - 1], b = s.L.p[0]; if (Math.hypot(b[0] - sp.x, b[1] - sp.y) > R.nah_m || (r !== P.richtung && Math.hypot(e[0] - sp.x, e[1] - sp.y) > R.nah_m)) nah = false; } if (!nah) break; }
        if (!nah) continue;
        const m = this.weg_laenge(q.s.id, pos, w, P, 4.6); if (m > R.anfahrt_max_m || (best && m >= best.m)) continue;
        if (!V.platzFrei(q.s.id, pos, q.s.v0 * 0.7)) continue;
        best = { q, pos, w, m, p };
      }
      if (!best) return false;
      const a = V.neu(best.q.s.id, best.pos, { v: best.q.s.v0 * 0.7, klasse: 'taxi', typ: 'taxi' });
      this.beauftrage(a, P, best.w);
      const t = { id: 'T' + (++this.nr), a, platz: P.id, zustand: 'kommt', quelle: 'anruf', kunde: true, bis: null, gefahren: 0, erschien: { x: this.lage_auf(best.q.s.L, best.pos).x, y: this.lage_auf(best.q.s.L, best.pos).y } };
      this.taxis.push(t); this.ruf = null; this.melde('taxi_kommt', { taxi: t.id, wie: 'anruf', platz: P.id, m: Math.round(best.m) });
      return true;
    }
    taxi_bei(x, y, m) { let best = null, bd = Infinity; for (const t of this.taxis) if (t.zustand === 'steht') { const p = this.pid.get(t.platz), d = Math.hypot(p.x - x, p.y - y); if (d <= m && d < bd) { bd = d; best = t; } } return best; }
    einsteigen() {
      const g = this.sperre(); if (g) return { ok: false, grund: g };
      const s = this.welt.spieler, t = this.taxi_bei(s.x, s.y, this.R.ein_m); if (!t) return { ok: false, grund: 'kein_taxi' };
      t.zustand = 'besetzt'; t.kunde = false; this.fahrt = { taxi: t, zustand: 'steht', ziel: null, zielplatz: null, m: 0, nacht: false, t0: this.jetzt() };
      const p = this.pid.get(t.platz); s.x = p.x; s.y = p.y; s.blick = p.a;
      this.melde('taxi_einsteigen', { taxi: t.id, platz: t.platz });
      return { ok: true, taxi: t.id };
    }
    ziele() { return this.zielliste.map(z => ({ id: z.id, name: z.name })); }
    nacht_t(t) { const s = ((t % 86400) + 86400) % 86400; return s >= this.R.nacht[0] || s < this.R.nacht[1]; }
    // Taxameter: Grundpreis, dann je volle Teilstrecke (Weg, der 10 Pf kostet) ein Schritt – abgerundet (zweiter Prüfer: ein Zähler springt erst nach der vollen Teilstrecke)
    preis(m, nacht) { const R = this.R, km = nacht ? R.nacht_km_pf : R.km_pf; return R.grund_pf + Math.floor(km * m / 1000 / R.runden_pf + 1e-9) * R.runden_pf; }
    spurAm(p) { let best = null, bd = Infinity; for (const s of this.jeR.get(p.richtung) || []) { const q = this.lage_auf(s.L, p.s), dd = Math.hypot(q.x - p.x, q.y - p.y); if (dd < bd) { bd = dd; best = s; } } return best; }
    // Taxi am Platz in den Verkehr setzen (an derselben Stelle der nächsten Spur); null, wenn kein Platz dazu
    los(t) {
      const V = this.V, p = this.pid.get(t.platz), s = this.spurAm(p), pos = Math.min(this.haltBei(p, 4.6), s.L.l - 0.5);
      if (!V.platzFrei(s.id, pos, 0)) return null;
      if (V.belegt.get(t.platz) === MARKE) { if (t.stand) V.belegt.set(t.platz, STAND); else V.belegt.delete(t.platz); }       // Taxistand bleibt für andere gesperrt (StVO Zeichen 229)
      const a = V.neu(s.id, pos, { v: 0, klasse: 'taxi', typ: 'taxi' }); this.frei_nr.set(a.nr, false); t.a = a;
      if (t.stand) { const st = this.staende.find(x => x.id === t.stand); if (st) st.leer_seit.set(t.platz, this.jetzt()); t.stand = null; }
      return a;
    }
    fahre(zielId) {
      const f = this.fahrt; if (!f) return { ok: false, grund: 'keine_fahrt' }; if (f.zustand !== 'steht') return { ok: false, grund: 'faehrt_schon' };
      const Z = this.zielliste.find(z => z.id === zielId); if (!Z) return { ok: false, grund: 'ziel' };
      const t = f.taxi, V = this.V, von = this.pid.get(t.platz);
      const zp = Z.kand.map(id => this.pid.get(id)).find(p => p.id !== t.platz && !V.belegt.has(p.id) && Math.hypot(p.x - von.x, p.y - von.y) > this.R.rand_m);
      if (!zp) return { ok: false, grund: 'ziel_voll' };
      if (this.G && this.bar() < this.R.grund_pf) return { ok: false, grund: 'kein_geld' };     // ohne den Grundpreis in der Tasche fährt keiner los (zweiter Prüfer: sonst Fahren ohne Geld ohne Ende)
      const sp0 = this.spurAm(von), w = this.weg_fuer({ seg: sp0.id, d: Math.min(this.haltBei(von, 4.6), sp0.L.l - 0.5), frei: null, l: 4.6, v: 0 }, zp); if (!w) return { ok: false, grund: 'kein_weg' };
      const a = this.los(t); if (!a) return { ok: false, grund: 'kein_platz_zum_losfahren' };
      this.beauftrage(a, zp, w);
      t.zustand = 'faehrt'; t.platz = zp.id; f.zustand = 'faehrt'; f.ziel = Z.id; f.zielplatz = zp.id; f.m = 0; f.nacht = this.nacht_t(this.jetzt()); f.letzt = V.koerper(a); f.t0 = this.jetzt();
      this.z.fahrten++; this.melde('taxi_fahrt_beginn', { taxi: t.id, ziel: Z.id, platz: zp.id, nacht: f.nacht });
      this.setze_spieler(a); return { ok: true, ziel: Z.id, platz: zp.id };
    }
    bar() { const B = this.G.stand('sp:bar'); return B ? B.s + B.w : 0; }
    setze_spieler(a) { const q = this.V.koerper(a), s = this.welt.spieler; s.x = q.x; s.y = q.y; s.blick = q.a; }
    raus_am(p) {                                                            // auf der Gehwegseite des Platzes (weg von der Spur)
      const s = this.spurAm(p), q = this.lage_auf(s.L, Math.min(p.s, s.L.l)), dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1, sp = this.welt.spieler;
      sp.x = p.x + dx / d * this.R.raus_m; sp.y = p.y + dy / d * this.R.raus_m; sp.blick = Math.atan2(-dy, -dx);
    }
    zahle(f, grund) {
      const pf = f.zustand === 'faehrt' || grund === 'vorgespult' || grund === 'ziel' || grund === 'unterwegs' || grund === 'verloren' ? this.preis(f.m, f.nacht) : 0;
      let ok = true;
      if (pf > 0) { if (this.G && this.G.bezahle('kasse:taxi', pf, { grund: 'taxi' })) this.z.bezahlt++; else { ok = false; this.offen_pf += pf; this.z.offen++; this.melde('fahrpreis_offen', { taxi: f.taxi.id, pf }); } }
      this.fahrt = null; this.melde('taxi_fahrt_ende', { taxi: f.taxi.id, grund, pf, m: Math.round(f.m), bezahlt: ok });
      return { pf, bezahlt: ok };
    }
    aussteigen() {
      const f = this.fahrt; if (!f) return { ok: false, grund: 'keine_fahrt' }; const t = f.taxi;
      if (f.zustand === 'steht') { this.raus_am(this.pid.get(t.platz)); t.zustand = 'steht'; t.bis = this.jetzt() + this.R.warte_ziel_s * this.spielsek; const r = this.zahle(f, 'vor_abfahrt'); return Object.assign({ ok: true }, r); }
      const a = t.a; if (!a || a.v >= this.R.langsam) return { ok: false, grund: 'faehrt' };
      const sg = this.V.seg.get(a.seg); if (sg.art !== 'spur' || this.rechts.get(sg.r) !== sg.i) return { ok: false, grund: 'nicht_am_rand' };   // nur aus der Spur am Bordstein (sonst stünde man auf der Nachbarspur)
      // unterwegs: neben dem Wagen raus (rechts), Taxi fährt frei weiter
      const q = this.V.koerper(a), sp = this.welt.spieler; sp.x = q.x - Math.sin(q.a) * this.R.raus_m * 1.2; sp.y = q.y + Math.cos(q.a) * this.R.raus_m * 1.2;
      this.gib_auto_frei(t);
      return Object.assign({ ok: true }, this.zahle(f, 'unterwegs'));
    }
    gib_auto_frei(t) { const a = t.a, V = this.V; if (a) { if (a.parkziel && V.belegt.get(a.parkziel) === a.nr) V.belegt.delete(a.parkziel); a.parkziel = null; a.ziel = null; a.weg = a.frei !== null ? [a.frei] : []; this.frei_nr.set(a.nr, true); } t.a = null; t.zustand = 'weg'; }
    vorspulen() {
      const f = this.fahrt; if (!f || f.zustand !== 'faehrt') return { ok: false, grund: 'keine_fahrt' };
      if (this.fahndung() > 0) return { ok: false, grund: 'fahndung' };
      const t = f.taxi, a = t.a, V = this.V, p = this.pid.get(f.zielplatz); if (!a || !V.autos.includes(a)) return { ok: false, grund: 'verloren' };
      const m = this.weg_laenge(a.seg, a.d, a.weg, p, a.l), dt = this.weg_zeit(a.seg, a.d, a.weg, p, a.l);
      f.m += m; V.entferne(a); this.sprung();
      let r = null; const W = this.welt, dann = () => {
        V.belegt.set(p.id, MARKE); t.a = null; t.zustand = 'steht'; t.quelle = 'ziel'; t.bis = this.jetzt() + this.R.warte_ziel_s * this.spielsek;
        this.raus_am(p); this.z.vorgespult++; r = this.zahle(f, 'vorgespult');
      };
      // MH-M Ü2b: über die Zeitsprung-Regel – Ankunft und Bezahlen bei Uhr = Ziel, vor dem Schritt der Systeme
      if (typeof W.springe === 'function') W.springe(Math.round(dt), dann, { schritt: false }); else { W.uhr.t += Math.round(dt); dann(); }
      return Object.assign({ ok: true, t: this.jetzt(), dt: Math.round(dt), m }, r);
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.runde++; const V = this.V, R = this.R, t = welt.uhr.t, sp = welt.spieler;
      // jede Runde: fahrende Taxis – Ankunft erkennen, bevor die Blase den Platz als 'fest' ausparkt; Zähler; Spieler auf das Taxi
      for (const x of this.taxis) {
        if (x.zustand !== 'kommt' && x.zustand !== 'faehrt') continue;
        const a = x.a;
        if (!V.autos.includes(a)) { this.ankunft(x, t); continue; }
        a.steht = 0;
        if (this.fahrt && this.fahrt.taxi === x) { const q = V.koerper(a), f = this.fahrt; f.m += Math.hypot(q.x - f.letzt.x, q.y - f.letzt.y); f.letzt = q; this.setze_spieler(a); }
      }
      if (this.fahrt && this.fahrt.zustand === 'steht') { const p = this.pid.get(this.fahrt.taxi.platz); sp.x = p.x; sp.y = p.y; }
      if (this.runde % R.takt) return;
      // frei oder besetzt: einmal je Taxi im Verkehr (eigener Zufallsstrang, feste Reihenfolge)
      for (const a of V.autos) if (a.klasse === 'taxi' && !this.frei_nr.has(a.nr)) this.frei_nr.set(a.nr, this.zufall.zahl() < R.p_frei);
      if (this.frei_nr.size > 600) { const da = new Set(V.autos.map(a => a.nr)); for (const k of [...this.frei_nr.keys()]) if (!da.has(k)) this.frei_nr.delete(k); }
      if (this.ruf && (this.fahrt || this.gesperrt())) { this.ruf = null; this.melde('taxi_kein', { wie: 'abgebrochen' }); }
      if (this.ruf) { if (t > this.ruf.bis) { this.ruf = null; this.z.kein_taxi++; this.melde('taxi_kein', { wie: 'anruf' }); } else this.anfahrt(); }
      for (const x of this.taxis) {
        if (x.zustand !== 'steht' || x.quelle === 'stand' || t < x.bis) continue;
        const p = this.pid.get(x.platz);
        if (!this.sichtbar(p)) { if (V.belegt.get(x.platz) === MARKE) V.belegt.delete(x.platz); x.zustand = 'weg'; this.z.abgeraeumt++; }
        else { const a = this.los(x); if (a) { a.weg = []; a.ziel = null; this.frei_nr.set(a.nr, true); x.a = null; x.zustand = 'weg'; this.z.abgefahren++; } }
      }
      // Stände: leerer Platz bekommt nach 5 Spielminuten ein neues Taxi, nur ungesehen
      for (const st of this.staende) for (const id of st.plaetze) {
        if (this.taxis.some(x => x.zustand === 'steht' && x.platz === id)) continue;
        const seit = st.leer_seit.get(id); if (seit === undefined) { st.leer_seit.set(id, t); continue; }
        const b = V.belegt.get(id), p = this.pid.get(id);
        if (t - seit >= R.nachruecken_s && (b === undefined || b === 'fest' || b === STAND) && !this.sichtbar(p)) { this.stelle(id, 'stand', st.id); st.leer_seit.delete(id); this.z.nachgerueckt++; }
      }
      if (this.taxis.length > 80) this.taxis = this.taxis.filter(x => x.zustand !== 'weg');
    }
    ankunft(x, t) {
      const V = this.V, a = x.a;
      if (V.geparkt.has(a.nr) && V.belegt.get(x.platz) === 'fest') {
        V.geparkt.delete(a.nr); V.belegt.set(x.platz, MARKE); x.a = null;
        if (this.fahrt && this.fahrt.taxi === x) {
          const f = this.fahrt; x.zustand = 'steht'; x.quelle = 'ziel'; x.bis = t + this.R.warte_ziel_s * this.spielsek; this.raus_am(this.pid.get(x.platz)); this.zahle(f, 'ziel');
        } else { x.zustand = 'steht'; x.bis = t + this.R.warte_s * this.spielsek; this.z.gekommen++; this.melde('taxi_haelt', { taxi: x.id, platz: x.platz }); }
      } else {                                                              // vom Verkehr entfernt (hing, Blase): weg
        if (V.belegt.get(x.platz) === a.nr) V.belegt.delete(x.platz); V.geparkt.delete(a.nr);
        this.z.verloren++; x.a = null; x.zustand = 'weg';
        if (this.fahrt && this.fahrt.taxi === x) { const q = this.fahrt.letzt, sp = this.welt.spieler; if (q) { sp.x = q.x - Math.sin(q.a) * this.R.raus_m * 1.2; sp.y = q.y + Math.cos(q.a) * this.R.raus_m * 1.2; } this.zahle(this.fahrt, 'verloren'); }
      }
    }
    // ---------- zum Zeichnen, Prüfung, Gleichlauf ----------
    stehende() { return this.taxis.filter(x => x.zustand === 'steht' || (x.zustand === 'besetzt')).map(x => { const p = this.pid.get(x.platz); return { x: p.x, y: p.y, a: p.a, id: x.id, quelle: x.quelle }; }); }
    pruefe() {
      let ist = 0; for (const v of this.V.belegt.values()) if (v === MARKE) ist++;
      const soll = this.taxis.filter(x => x.zustand === 'steht' || x.zustand === 'besetzt').length;
      return { marke_falsch: Math.abs(ist - soll), fahrt_ohne_taxi: this.fahrt && this.fahrt.zustand === 'faehrt' && !(this.fahrt.taxi.a && this.V.autos.includes(this.fahrt.taxi.a)) ? 1 : 0 };
    }
    zustand() { const f = this.fahrt; const r = [this.nr, this.offen_pf, this.z.fahrten, this.z.gekommen, f ? 1 : 0, f ? f.m : 0]; for (const x of this.taxis) r.push(x.a ? x.a.nr : 0, x.zustand === 'steht' ? 1 : x.zustand === 'faehrt' ? 2 : 3); return r; }
  }

  // gleicher Ablauf in Node und in der Seite (Ladetest vergleicht die Prüfsumme – F58): am Stand Bahnhof einsteigen, zum Viertel 0 fahren, nach 20 s vorspulen
  function probelauf(K3, V3, TM, GM, netz, od, go, tel, viertel, saat = 7) {
    const W = new K3.Welt({ saat, uhr: { start: 86400 + 14 * 3600 } }), G = new GM.Geld({ orte: go }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    const S = TM.Taxi.staende_aus(od)[0]; W.spieler = { x: S.x, y: S.y, blick: 0 };
    const sicht = p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 60;
    const V = new V3.Verkehr(netz, { sichtbar: sicht, neuesZiel: a => { a.weg = []; a.ziel = null; } }); W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
    const T = new TM.Taxi({ verkehr: V, geld: G, v3: V3, sichtbar: sicht, telefone: tel, staende: TM.Taxi.staende_aus(od), viertel }); W.melde_an('taxi', 'folgen', T); T.verbinde(W);
    G.schoepfe('sp:bar', 10000, 's', 'entwickler');
    const st = T.stehende()[0]; W.spieler.x = st.x; W.spieler.y = st.y;
    const ein = T.einsteigen(), los = T.fahre('V0');
    for (let k = 0; k < 30 * 20; k++) W.schritt();
    const vor = T.vorspulen(); for (let k = 0; k < 30 * 5; k++) W.schritt();
    return { summe: W.pruefsumme(), ein: ein.ok, los: los.ok, vor: vor.ok, pf: vor.pf, z: T.z };
  }

  const TX = { Taxi, REGELN, MARKE, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = TX; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Taxi3: TX });
})(typeof window !== 'undefined' ? window : globalThis);
