// THE BLOCK – Polizei I für Karte 3: Zeuge geht melden (Telefonzelle, Wache), Aufhalten und Einschüchtern verhindern die Meldung, Laden meldet, Punkte und Stufen,
// Streifen auf dem Spurnetz, Suche am letzten bekannten Ort, Sicht und Beschreibung (Gamedesign-Lauf 7, 26.11.2026, Auftrag 2026-11-26-0318-gamedesign;
// Bauzettel docs/plan/bauzettel-polizei-gd.md). Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach fuss, npc (und npc2), eigener Zufallsstrang 'polizei'.
// Sitzt auf den Läufern (fuss.js) und NPC I (npc.js), ohne sie zu ändern: hängt sich an der Instanz in weiter() ein (äußerster Haken) und setzt nur das Tempo v.
// Abhängigkeiten kommen als Übergabe (F68): Läufer F, NPC I N (frei() = Wände), Arten, schweigt (NPC II), merkmale (Kleidung, Auto des Spielers), Spurnetz, Orte.
// Grundsatz (Entscheidung 11.11. und 25.11.): Fahndung nur mit Meldung (Zeuge, Laden) oder wenn eine Einheit es sieht; die Polizei kennt den Ort des Spielers nur aus Meldung oder Sicht.
// Vorbilder: GTA 3 (Punkte je Tat, „eine Tat zählt erst, wenn sie gemeldet ist“, Stufen mit festen Obergrenzen, Straßensperren – re3-studie.md 8, R12, R13), npc-system.md 4.
// Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar (Bauzettel Abschnitt 4). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    melden_v: 1.8, anruf_s: 120, kontakt_m: 3, aufgeben_s: 900, laden_s: 180, laden_nah_m: 8, laden_wieder_s: 30,
    schwere: { ueberfall_laden: 3, raub_passant: 2, bedrohung: 1, schutzgeld_gefordert: 1, schutzgeld_abgeholt: 1, bestechung: 1 }, gesehen_mal: 2,
    nicht_taten: ['geld_ueberfall_spieler'],                       // dort ist der Spieler Opfer
    stufen: [1, 6, 12], sichtung_punkte: 1, sichtung_luecke_s: 60,
    einheiten: { 1: { streife: 1, sperre: 0, sek: 0 }, 2: { streife: 3, sperre: 2, sek: 0 }, 3: { streife: 3, sperre: 2, sek: 1 } }, streifen: 4,
    v_streife: 8, v_einsatz_mal: 1.2, v_einsatz_max: 17, ausruecken_s: 60, streife_m: 600,
    sperre_m: [250, 450], sperre_ab_s: 900, sperre_abstand_m: 200, sek_ab_s: 1800,
    suche_m: [40, 1, 400], ende_s: { 1: 1200, 2: 2400, 3: 3600 },
    erkennen_m: 40, nacht: 0.6, nacht_von: 21, nacht_bis: 6, sicht_takt: 15, neu_ziel_m: 30, punkt_m: 5,
    streife_ansprechen_m: 30, ziel_versuche: 8, kein_ziel_s: 30, zuordnen_s: 10, belegen_s: 60
  };
  // AUSBAU-C Anfang (Paket C4, 29.11.2026, Auftrag 2026-11-29-1203-ausbau-c; Bauzettel docs/plan/bauzettel-kampfreaktion-ab.md): Punkte der Taten aus dem Kampf
  Object.assign(REGELN.schwere, { koerperverletzung: 1, schuesse: 2, toetung: 3 });
  // AUSBAU-C Ende
  // AUSBAU-C Anfang (Paket C8, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c; Bauzettel docs/plan/bauzettel-inventar-ab.md): mit Werkzeug oder vermummt gesehen zählt nicht (Ort und Beschreibung nur bei laufender Fahndung; vermummt: Fassung 4, Projektinhaber 29.11., 21:4x)
  Object.assign(REGELN.schwere, { verdaechtig: 0, vermummt: 0 });
  // AUSBAU-C Ende
  // AUSBAU-C Anfang (Paket C10, 30.11.2026, Auftrag 2026-11-30-0637-ausbau-c; Bauzettel docs/plan/bauzettel-ermittlung-ab.md): verdächtiges Verhalten ist nur ein Hinweis (Ermittlung, keine Punkte); aus der Kontrolle entzogen zählt wie eine Tat der Schwere 1
  Object.assign(REGELN.schwere, { verdaechtiges_verhalten: 0, kontrolle_entzogen: 1 });
  // AUSBAU-C Ende
  // MH-H S Anfang (Strang H, Lauf 21, 10.12.2026, Auftrag 2026-12-10-0350-schleife; Bauzettel docs/plan/bauzettel-spielrunde-mh.md, Wahl WH97): Anwohner hören Schüsse und rufen an.
  // Schüsse und Tötungen, die nach anwohner_s noch niemand gemeldet hat, meldet ein Anwohner (Ohrenzeuge: Ort, keine Beschreibung). Gemessen vorher: von 12 Zeugen einer Schießerei
  // meldete oft keiner (die meisten fliehen, der eine Melder kann sterben) – die Fahndung kam in 2 von 3 Läufen nicht. Die Regel „nur mit Zeugen“ (11.11.) bleibt: der Anwohner ist ein Zeuge.
  // Lauf 22 (zweiter Prüfer Spielrunde, Befunde 1–3; Wahl WH99): erst nach der Zeit eines Zeugen (1500 Spiel-s = 50 echte s bei Tempo 30, Zeugen ~45 s), nur wenn bei der Tat
  // Leute in Hörweite waren (anwohner_m, Läufer als Maß für belebte Gegend – leerer Hafen nachts: keiner ruft an), nur Schüsse (eine Tötung durch Schuss ist auch ein Schuss;
  // lautlose Tötung hört keiner), und nicht, wenn ein Zeuge dieser Tat eingeschüchtert oder bestochen wurde (dann hat jemand dafür gesorgt, dass keiner anruft).
  Object.assign(REGELN, { anwohner_s: 1500, anwohner_m: 150, anwohner_arten: ['schuesse'] });
  // MH-H S Ende
  const ZG = 50;
  // ---------- kleiner Haufen für die Wegsuche ----------
  class Haufen {
    constructor() { this.h = []; }
    rein(d, k) { const h = this.h; h.push([d, k]); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
    raus() { const h = this.h, t = h[0], l = h.pop(); if (h.length) { h[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < h.length && h[a][0] < h[m][0]) m = a; if (b < h.length && h[b][0] < h[m][0]) m = b; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return t; }
    get n() { return this.h.length; }
  }

  class Polizei {
    constructor(F, N, o = {}) {
      this.wuerfel = o.wuerfel || (wurzel.K3 && wurzel.K3.wuerfel); if (!this.wuerfel) throw new Error('Polizei braucht wuerfel aus fundament.js (o.wuerfel)');
      if (!o.arten) throw new Error('Polizei braucht die Arten aus npc.js (o.arten)');
      this.F = F; this.N = N; this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {}); this.D = o.daten; this.S = o.netz; this.A = o.arten;
      this.spielsek = o.spielsek ?? 30; this.frei = o.frei || ((ax, ay, bx, by) => N.frei(ax, ay, bx, by));
      this.schweigt = o.schweigt || (() => false); this.merkmale = o.merkmale || (() => ({ kleidung: 'start', auto: null }));
      this.laeden = o.laeden || {};
      this.welt = null; this.runde = 0; this.warte = [];
      this.melder = new Map(); this.meldungen = []; this.taten = new Map(); this.laden = []; this.erledigt = new Map(); this.heute_nicht = new Map(); this.sichtungen = [];
      this.fahndung = { stufe: 0, punkte: 0, ort: null, beschreibung: null, beschreibung_t: -Infinity, letzte: -Infinity, gesehen_t: -Infinity, seit: null, ankunft: null };
      this.einheiten = []; this.nr_einheit = 0;
      this.z = { melder: 0, gemeldet: 0, abgebrochen: 0, aufgegeben: 0, fern: 0, laden: 0, gesehen_tat: 0, sichtungen: 0, fahndungen: 0, enden: 0 };
      // Meldestellen: Telefonzellen (Knoten des Gehwegnetzes) und die Tür der Wache
      this.tel = new Set(this.D.telefone.map(t => t[0])); this.wache = this.D.wachen[0];
      // Abstandsfeld zur nächsten Meldestelle über Gehweg, Ecke, Weg, Übergang; Tür nur die der Wache
      const P = F.P, K = F.K; this.feld = new Float64Array(P.length).fill(Infinity);
      this.erlaubt = i => { const e = K[i]; return e[2] === 'gehweg' || e[2] === 'ecke' || e[2] === 'weg' || e[2] === 'uebergang' || (e[2] === 'tuer' && (e[0] === this.wache.tuer || e[1] === this.wache.tuer)); };
      { const H = new Haufen(); for (const k of [...this.tel, this.wache.tuer]) { this.feld[k] = 0; H.rein(0, k); }
        while (H.n) { const [d, k] = H.raus(); if (d > this.feld[k]) continue; for (const i of F.nb[k]) { if (!this.erlaubt(i)) continue; const e = K[i], q = e[0] === k ? e[1] : e[0], nd = d + e[3]; if (nd < this.feld[q]) { this.feld[q] = nd; H.rein(nd, q); } } } }
      // Spurnetz: Linie je Richtung (spuren[0]), Länge, Tempo, Nachfolger über Bögen; Punkte alle 5 m im Gitter (Ziele, nächster Punkt)
      this.RL = this.S.richtungen.map(r => r.spuren[0].p); this.RLEN = this.S.richtungen.map(r => r.spuren[0].l);
      this.RG = new Map(); for (const b of this.S.boegen) { const l = this.RG.get(b.von[0]) || []; if (!l.includes(b.nach[0])) l.push(b.nach[0]); this.RG.set(b.von[0], l); }
      this.sp = []; this.spg = new Map();
      for (const r of this.S.richtungen) for (let d = 0; d <= this.RLEN[r.id]; d += this.R.punkt_m) { const [x, y] = this.punkt(r.id, d), q = { r: r.id, d, x, y, kl: r.kl }; this.sp.push(q); const k = Math.floor(x / ZG) * 100003 + Math.floor(y / ZG); (this.spg.get(k) || this.spg.set(k, []).get(k)).push(q); }
      // Haken an der Instanz der Läufer: Melder gehen zur Meldestelle (äußerster Haken; Fliehen aus NPC I hat Vorrang)
      const w0 = F.weiter.bind(F); F.weiter = (m, k) => this.weiter(m, k, w0);
    }
    verbinde(welt) {
      this.welt = welt;
      for (const t of this.D.telefone) welt.plaetze.neu({ id: 'T' + t[0], art: 'telefon', x: t[1], y: t[2], plaetze: 1 });
      welt.ereignisse.hoere(e => this.warte.push(e), ['zeuge_will_melden', ...Object.keys(this.A).filter(a => this.A[a].klasse === 'verbrechen')]);
    }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    // ---------- Spurnetz ----------
    punkt(r, d) { const P = this.RL[r]; let rest = Math.max(0, Math.min(d, this.RLEN[r])); for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (rest <= l || i === P.length - 1) { const t = l ? Math.min(1, rest / l) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; } rest -= l; } return P[P.length - 1]; }
    nahe_punkte(x, y, rad) { const r = []; const g0 = Math.floor((x - rad) / ZG), g1 = Math.floor((x + rad) / ZG), h0 = Math.floor((y - rad) / ZG), h1 = Math.floor((y + rad) / ZG);
      for (let gx = g0; gx <= g1; gx++) for (let gy = h0; gy <= h1; gy++) for (const q of this.spg.get(gx * 100003 + gy) || []) if (Math.hypot(q.x - x, q.y - y) <= rad) r.push(q); return r; }
    punkt_bei(x, y) { for (let rad = 25; rad <= 3200; rad *= 2) { const l = this.nahe_punkte(x, y, rad); if (l.length) { let b = l[0], bd = Infinity; for (const q of l) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd || (d === bd && (q.r < b.r || (q.r === b.r && q.d < b.d)))) { bd = d; b = q; } } return b; } } return this.sp[0]; }
    lage(u) { if (u.r === null || u.r === undefined) return null; const [x, y] = this.punkt(u.r, u.d); return { x, y, r: u.r, d: u.d }; }
    v(u, r) { return this.vm(u.modus, r); }
    vm(modus, r) { const t = this.S.richtungen[r].tempo; return modus === 'einsatz' ? Math.min(this.R.v_einsatz_max, this.R.v_einsatz_mal * t) : Math.min(this.R.v_streife, t); }
    // Weg nach Fahrzeit: Länge je befahrener Richtung ÷ Tempo; Bögen ohne Zeit (die Einheit springt über die Kreuzung)
    plane(u, r1, d1, modus) {
      const r0 = u.r, d0 = u.d, vr = r => this.vm(modus, r);
      // u ändert sich nur, wenn ein Weg gefunden ist
      if (r0 === r1 && d1 >= d0) { u.modus = modus; u.weg = []; u.zr = r1; u.zd = d1; return (d1 - d0) / vr(r0); }
      const dist = new Map([[r0, (this.RLEN[r0] - d0) / vr(r0)]]), vor = new Map(), fertig = new Set(), H = new Haufen(); H.rein(dist.get(r0), r0);
      let best = Infinity, bvor = null;
      while (H.n) { const [rd, r] = H.raus(); if (fertig.has(r) || rd > dist.get(r)) continue; if (rd >= best) break; fertig.add(r);
        for (const r2 of this.RG.get(r) || []) { if (r2 === r1 && rd + d1 / vr(r1) < best) { best = rd + d1 / vr(r1); bvor = r; } const nd = rd + this.RLEN[r2] / vr(r2); if (!fertig.has(r2) && nd < (dist.has(r2) ? dist.get(r2) : Infinity)) { dist.set(r2, nd); vor.set(r2, r); H.rein(nd, r2); } } }
      if (bvor === null) return null;
      const w = [r1]; let r = bvor; while (r !== r0) { w.push(r); r = vor.get(r); } w.reverse(); u.modus = modus; u.weg = w; u.zr = r1; u.zd = d1; return best;
    }
    fahre(u, dt) {                                                      // dt echte Sekunden; Restzeit wird über die Richtung hinweg mitgenommen
      let t = dt;
      for (let n = 0; n < 50 && t > 1e-9; n++) {
        const v = this.v(u, u.r);
        if (!u.weg.length && u.r === u.zr) { const rest = u.zd - u.d; if (rest <= v * t) { u.d = u.zd; return true; } u.d += v * t; return false; }
        const rest = this.RLEN[u.r] - u.d; if (rest > v * t) { u.d += v * t; return false; }
        t -= rest / v; const r2 = u.weg.shift(); u.r = r2; u.d = 0; if (r2 === u.zr && !u.weg.length && u.zd <= 0) return true;
      }
      return false;
    }
    stelle(u, r, d, o = {}) { u.r = r; u.d = Math.max(0, Math.min(d, this.RLEN[r])); u.weg = []; u.zr = null; u.zd = null; u.ziel = null; u.zustand = o.halt ? 'halt' : 'streife'; }
    neue_einheit(art) { const u = { id: { streife: 'S', sperre: 'P', sek: 'K' }[art] + (++this.nr_einheit), art, zustand: 'streife', r: null, d: 0, weg: [], zr: null, zd: null, ziel: null, modus: 'streife', ab: 0 }; this.einheiten.push(u); return u; }
    // ---------- Melder (Haken am Knoten) ----------
    weiter(m, k, w0) {
      const M = this.melder.get(m.nr); if (!M || M.zustand !== 'geht' || M.m !== m) return w0(m, k);
      const r = this.N.r && this.N.r.get(m.nr); if (r && r.art !== 'melden') return w0(m, k);          // fliehen, ausweichen, einmischen: NPC I entscheidet
      const F = this.F; if (m.seite_npc !== undefined) { m.seite = m.seite_npc; delete m.seite_npc; }
      if (this.tel.has(k)) { M.zustand = 'an'; M.stelle = k; M.t_an = this.jetzt(); return { e: m.e, vor: !m.vor }; }   // an der Zelle: stehen bleiben
      let best = null, bd = Infinity;
      for (const i of F.nb[k]) { if (!this.erlaubt(i)) continue; const e = F.K[i], q = e[0] === k ? e[1] : e[0], d = e[3] + this.feld[q]; if (d < bd || (d === bd && i < best)) { bd = d; best = i; } }
      if (best === null) return w0(m, k);
      return { e: best, vor: F.K[best][0] === k };
    }
    rest(m) { const e = this.F.K[m.e], z = m.vor ? e[1] : e[0], a = m.vor ? e[0] : e[1]; return Math.min(this.feld[z] + (e[3] - m.s), this.feld[a] + m.s); }
    neuer_melder(nr, key, beschreibung, ev) {
      if (this.erledigt.has(nr + '|' + key) || (this.heute_nicht.get(nr) || -1) > this.jetzt()) return null;
      const alt = this.melder.get(nr); if (alt) { if (!alt.taten.includes(key)) alt.taten.push(key); alt.beschr[key] = alt.beschr[key] || beschreibung; return alt; }
      const m = this.F.leute.find(q => q.nr === nr), t = this.jetzt(), r = this.N.r && this.N.r.get(nr);
      const M = { nr, m: m || null, taten: [key], beschr: { [key]: beschreibung }, zustand: 'geht', t0: t, v0: r ? r.v0 : m ? m.v : 1.3, halt_s: 0, stelle: null, t_an: null, t_ruf: null };
      this.melder.set(nr, M); this.z.melder++;
      if (!m) { const p = this.naechster_knoten(ev.x, ev.y); M.zustand = 'fern'; M.t_ruf = t + this.feld[p] / this.R.melden_v * this.spielsek + this.R.anruf_s; this.z.fern++; return M; }
      // die Richtung, in der die Meldestelle näher ist (ortsgleich umdrehen wie in NPC I)
      const K = this.F.K[m.e], z = m.vor ? K[1] : K[0], a = m.vor ? K[0] : K[1];
      if ((K[2] === 'gehweg' || K[2] === 'weg') && this.feld[a] + m.s < this.feld[z] + (K[3] - m.s)) { m.vor = !m.vor; m.s = Math.max(0, K[3] - m.s); if (m.seite_npc === undefined) m.seite_npc = m.seite; m.seite = -m.seite; }
      return M;
    }
    naechster_knoten(x, y) { let b = 0, bd = Infinity; const P = this.F.P; for (let i = 0; i < P.length; i++) { if (this.feld[i] === Infinity) continue; const d = Math.hypot(P[i][0] - x, P[i][1] - y); if (d < bd) { bd = d; b = i; } } return b; }
    ende_melder(M, wie) {
      if (M.stelle !== null && this.welt) this.welt.plaetze.gib_frei('T' + M.stelle, M.nr);
      if (M.m && this.F.leute.includes(M.m)) M.m.v = M.v0;
      const t = this.jetzt(); for (const k of M.taten) this.erledigt.set(M.nr + '|' + k, t);
      // gibt für heute auf
      if (wie === 'aufgegeben') this.heute_nicht.set(M.nr, (Math.floor(t / 86400) + 1) * 86400);
      if (this.erledigt.size > 2000) for (const [k, v] of this.erledigt) if (v < t - 86400) this.erledigt.delete(k);
      if (this.heute_nicht.size > 500) for (const [k, v] of this.heute_nicht) if (v <= t) this.heute_nicht.delete(k);
      this.melder.delete(M.nr); this.z[wie] = (this.z[wie] || 0) + 1;
    }
    // ---------- Taten, Meldungen, Fahndung ----------
    tatort(e) { const L = e.daten && e.daten.laden && this.laeden[e.daten.laden]; return L ? [L[0], L[1]] : [e.x, e.y]; }
    tat(e) {
      const [x, y] = this.tatort(e), t = this.jetzt(), T = { key: e.nr, art: e.art, x, y, t, schwere: this.R.schwere[e.art] ?? 1, merkmale: Object.assign({}, this.merkmale()), gemeldet: false, opfer: e.daten ? e.daten.opfer : undefined };
      this.taten.set(e.nr, T);
      if (this.taten.size > 400) { for (const [k, v] of this.taten) if (v.t < t - 86400) this.taten.delete(k); }
      // eine Einheit sieht die Tat: sofort gemeldet, doppelt schwer, mit dem Ort des Spielers
      const A = this.A[e.art], sw = A ? A.sehen * (this.nacht() ? this.R.nacht : 1) : 0;
      if (A) for (const u of this.einheiten) { const q = this.lage(u); if (!q || u.zustand === 'aus') continue; if (Math.hypot(q.x - x, q.y - y) <= sw && this.frei(q.x, q.y, x, y)) { this.z.gesehen_tat++; this.meldung(T, 'polizei', true, u.id); break; } }
      if (e.art === 'ueberfall_laden') { this.laden.push({ key: e.nr, due: t + this.R.laden_s, x, y }); }
      if (this.R.anwohner_arten && this.R.anwohner_arten.includes(e.art) && this.F.leute.some(m => { const q = this.F.lage(m); return q && Math.hypot(q.x - x, q.y - y) <= this.R.anwohner_m; })) { (this.anwohner || (this.anwohner = [])).push({ key: e.nr, due: t + this.R.anwohner_s }); }   // MH-H S
      return T;
    }
    nacht() { const s = this.welt.uhr.stunde; return s >= this.R.nacht_von || s < this.R.nacht_bis; }
    meldung(T, quelle, beschreibung, wer) {
      const t = this.jetzt(), Fa = this.fahndung, sp = this.welt.spieler;
      this.meldungen.push({ t, quelle, tat: T.key, art: T.art, nr: quelle === 'zeuge' ? wer : null, einheit: quelle === 'polizei' || quelle === 'streife' ? wer : null, beschreibung: !!beschreibung });
      if (this.meldungen.length > 500) this.meldungen.splice(0, 100);
      this.z.gemeldet++;
      if (!T.gemeldet) { T.gemeldet = true; Fa.punkte += T.schwere * (quelle === 'polizei' ? this.R.gesehen_mal : 1); }
      // schon gezählte Tat nach dem Ende: nur vermerkt, keine neue Fahndung
      if (!Fa.stufe && !this.stufe_von(Fa.punkte)) return;
      const ti = quelle === 'polizei' ? t : T.t, ox = quelle === 'polizei' ? sp.x : T.x, oy = quelle === 'polizei' ? sp.y : T.y;
      let neu = false; if (!Fa.ort || ti >= Fa.ort.t) { neu = !Fa.ort || Math.hypot(Fa.ort.x - ox, Fa.ort.y - oy) > this.R.neu_ziel_m; Fa.ort = { x: ox, y: oy, t: ti }; }
      if (beschreibung) { const mk = quelle === 'polizei' ? Object.assign({}, this.merkmale()) : T.merkmale; if (ti >= Fa.beschreibung_t) { Fa.beschreibung = mk; Fa.beschreibung_t = ti; } }
      if (quelle === 'polizei') Fa.gesehen_t = t;
      Fa.letzte = t; Fa.ankunft = null; if (Fa.seit === null) { Fa.seit = t; this.z.fahndungen++; }
      this.welt.ereignisse.melde('polizei_meldung', { x: T.x, y: T.y, reichweite: 0, dauer: 60, von: 'polizei', daten: { quelle, tat: T.key, art: T.art } });
      this.stufe_neu(neu);
    }
    stufe_von(p) { let s = 0; for (let i = 0; i < this.R.stufen.length; i++) if (p >= this.R.stufen[i]) s = i + 1; return s; }
    stufe_neu(ortNeu) {
      const Fa = this.fahndung, s = this.stufe_von(Fa.punkte);
      if (s > Fa.stufe) { Fa.stufe = s; this.welt.ereignisse.melde('fahndung_stufe', { x: Fa.ort.x, y: Fa.ort.y, reichweite: 0, dauer: 60, von: 'polizei', daten: { stufe: s } }); }
      this.einsatz(ortNeu);
    }
    einsatz(ortNeu) {
      const Fa = this.fahndung, need = this.R.einheiten[Fa.stufe]; if (!need) return; const t = this.jetzt(), zp = this.punkt_bei(Fa.ort.x, Fa.ort.y);
      // laufende Einheiten zum neuen Ort
      if (ortNeu) for (const u of this.einheiten) if ((u.art === 'streife' || u.art === 'sek') && (u.zustand === 'einsatz' || u.zustand === 'sucht' || (u.art === 'sek' && u.zustand === 'steht')) && u.r !== null) { if (u.zustand !== 'einsatz') u.ab = t; if (this.plane(u, zp.r, zp.d, 'einsatz') !== null) u.zustand = 'einsatz'; }
      // Streifen dazu: die mit der kürzesten Fahrzeit
      const dabei = this.einheiten.filter(u => u.art === 'streife' && (u.zustand === 'einsatz' || u.zustand === 'sucht')).length;
      if (dabei < need.streife) {
        const frei = this.einheiten.filter(u => u.art === 'streife' && u.zustand === 'streife' && u.r !== null).map(u => { const c = Object.assign({}, u, { weg: [] }); return [this.plane(c, zp.r, zp.d, 'einsatz'), u]; }).filter(p => p[0] !== null).sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1));
        for (const [, u] of frei.slice(0, need.streife - dabei)) { this.plane(u, zp.r, zp.d, 'einsatz'); u.zustand = 'einsatz'; u.ab = t + this.R.ausruecken_s; }
      }
      // Sperren (Verstärkung von außerhalb) und SEK
      const sperren = this.einheiten.filter(u => u.art === 'sperre').length;
      for (let i = sperren; i < need.sperre; i++) {
        const u = this.neue_einheit('sperre'); u.zustand = 'anfahrt'; u.ab = t + this.R.sperre_ab_s;
        const S0 = this.einheiten.filter(x => x.art === 'sperre' && x !== u && x.platz).map(x => x.platz), R = this.R.sperre_m;
        const im = q => Math.hypot(q.x - Fa.ort.x, q.y - Fa.ort.y) >= R[0], weit = q => S0.every(p => Math.hypot(p.x - q.x, p.y - q.y) >= this.R.sperre_abstand_m), gross = q => q.kl === 'haupt' || q.kl === 'sammel';
        // keine Haupt-/Sammelstraße im Ring: irgendeine Straße im Ring
        const alle = this.nahe_punkte(Fa.ort.x, Fa.ort.y, R[1]).filter(im); let k = alle.filter(q => gross(q) && weit(q)); if (!k.length) k = alle.filter(weit); if (!k.length) k = alle;
        u.platz = k.length ? k[this.zufall.ganz(k.length)] : this.punkt_bei(Fa.ort.x + R[0], Fa.ort.y);
      }
      if (need.sek && !this.einheiten.some(u => u.art === 'sek')) { const u = this.neue_einheit('sek'); u.zustand = 'anfahrt'; u.ab = t + this.R.sek_ab_s; }
    }
    ende() {
      const Fa = this.fahndung; this.welt.ereignisse.melde('fahndung_ende', { x: Fa.ort ? Fa.ort.x : 0, y: Fa.ort ? Fa.ort.y : 0, reichweite: 0, dauer: 60, von: 'polizei', daten: { stufe: Fa.stufe } });
      Object.assign(Fa, { stufe: 0, punkte: 0, ort: null, beschreibung: null, beschreibung_t: -Infinity, letzte: -Infinity, gesehen_t: -Infinity, seit: null, ankunft: null });
      this.einheiten = this.einheiten.filter(u => u.art === 'streife');
      for (const u of this.einheiten) if (u.zustand !== 'halt') { u.zustand = 'streife'; u.weg = []; u.zr = null; u.ziel = null; }
      this.z.enden++;
    }
    // ---------- Sicht: erkennt den Spieler nach der Beschreibung ----------
    sicht() {
      const Fa = this.fahndung, B = Fa.beschreibung; if (!Fa.stufe || !B) return;
      const sp = this.welt.spieler, mk = this.merkmale(), passt = (B.auto && mk.auto && mk.auto === B.auto) || (B.kleidung && B.kleidung === mk.kleidung); if (!passt) return;
      const w = this.R.erkennen_m * (this.nacht() ? this.R.nacht : 1);
      for (const u of this.einheiten) {
        const q = this.lage(u); if (!q || u.zustand === 'anfahrt' || u.zustand === 'aus') continue;
        if (Math.hypot(q.x - sp.x, q.y - sp.y) > w || !this.frei(q.x, q.y, sp.x, sp.y)) continue;
        const t = this.jetzt(); this.z.sichtungen++; this.sichtungen.push({ t, x: sp.x, y: sp.y, einheit: u.id }); if (this.sichtungen.length > 200) this.sichtungen.shift();
        const neu = !Fa.ort || Math.hypot(Fa.ort.x - sp.x, Fa.ort.y - sp.y) > this.R.neu_ziel_m;
        if (t - Fa.gesehen_t >= this.R.sichtung_luecke_s) Fa.punkte += this.R.sichtung_punkte;
        Fa.gesehen_t = t; Fa.ort = { x: sp.x, y: sp.y, t }; Fa.letzte = t; Fa.ankunft = null;
        this.welt.ereignisse.melde('gesichtet', { x: sp.x, y: sp.y, reichweite: 0, dauer: 30, von: 'polizei', daten: { einheit: u.id } });
        this.stufe_neu(neu); return;
      }
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const t = welt.uhr.t, R = this.R, F = this.F, sp = welt.spieler;
      if (!this.einheiten.length) for (let i = 0; i < R.streifen; i++) { const u = this.neue_einheit('streife'), q = this.sp[this.zufall.ganz(this.sp.length)]; this.stelle(u, q.r, q.d); }
      // Ereignisse: erst Taten, dann Meldewünsche (NPC II meldet vor seinem Ereignis)
      const w = this.warte; this.warte = []; w.sort((a, b) => (a.art === 'zeuge_will_melden') - (b.art === 'zeuge_will_melden') || a.nr - b.nr);
      for (const e of w) {
        if (e.art !== 'zeuge_will_melden') { if (!R.nicht_taten.includes(e.art)) this.tat(e); continue; }
        const d = e.daten || {}; let T = d.ereignis !== null && d.ereignis !== undefined ? this.taten.get(d.ereignis) : null;
        if (!T) { for (const x of this.taten.values()) if (x.art === d.art && x.opfer === d.nr && x.t >= t - R.zuordnen_s) T = x; }
        if (R.nicht_taten.includes(d.art) || (T && R.nicht_taten.includes(T.art))) continue;
        if (!T) T = this.tat({ nr: 'n' + e.nr, art: d.art || 'bestechung', x: e.x, y: e.y, daten: { opfer: d.nr } });
        this.neuer_melder(d.nr, T.key, !!d.beschreibung, e);
      }
      // MH-H S: Anwohner melden Schüsse, die bis dahin niemand gemeldet hat (Ohrenzeuge, ohne Beschreibung)
      if (this.anwohner && this.anwohner.length) for (const A of [...this.anwohner]) { if (t < A.due) continue; this.anwohner.splice(this.anwohner.indexOf(A), 1); const T = this.taten.get(A.key); if (T && !T.gemeldet && !T.geschwiegen) { this.z.anwohner = (this.z.anwohner || 0) + 1; this.meldung(T, 'anwohner', false, null); } }
      // Laden meldet vom Ladentelefon
      for (const L of [...this.laden]) { if (t < L.due) continue; if (Math.hypot(sp.x - L.x, sp.y - L.y) <= R.laden_nah_m) { L.due = t + R.laden_wieder_s; continue; } this.laden.splice(this.laden.indexOf(L), 1); const T = this.taten.get(L.key); if (T) { this.z.laden++; this.meldung(T, 'laden', true, null); } }
      // Melder
      const da = new Set(F.leute);
      for (const M of [...this.melder.values()]) {
        // eingeschüchtert oder bestochen (NPC II): bricht ab, auch während des Anrufs und außer Sicht
        if (this.schweigt(M.m || { nr: M.nr })) { for (const k of M.taten) { const T = this.taten.get(k); if (T) T.geschwiegen = true; } /* MH-H S (WH99) */ M.zustand = 'abgebrochen'; this.ende_melder(M, 'abgebrochen'); continue; }
        if (M.m && !da.has(M.m) && (M.zustand === 'geht' || M.zustand === 'an' || M.zustand === 'wartet')) {
          // durch eine Tür (offener Laden mit Telefon oder die Wache): ruft von drinnen an; sonst aus der Blase: Rest als Zahl
          const K = F.K[M.m.e], drin = K[2] === 'tuer' && M.m.s >= K[3] - 1e-6 && F.ziel(M.m) === K[0]; M.zustand = 'fern'; this.z.fern++;
          M.t_ruf = t + (drin ? 0 : this.rest(M.m) / R.melden_v * this.spielsek) + R.anruf_s;
          if (M.stelle !== null) { welt.plaetze.gib_frei('T' + M.stelle, M.nr); M.stelle = null; }
        }
        if (M.zustand === 'fern' || (M.zustand === 'ruft' && !(M.m && da.has(M.m)))) { if (t >= M.t_ruf) this.melde_fertig(M); continue; }
        const m = M.m, q = F.lage(m), rn = this.N.r && this.N.r.get(m.nr);
        // Fliehen (NPC I) hat Vorrang: wer flieht, lässt die Zelle los und geht danach wieder hin
        if (rn && rn.art !== 'melden') { if (M.zustand !== 'geht') { if (M.stelle !== null) welt.plaetze.gib_frei('T' + M.stelle, M.nr); M.stelle = null; M.zustand = 'geht'; } M.halt_s = 0; continue; }
        // eine Streife in der Nähe: er spricht sie an (npc-system.md 3.4 „oder ruft einen Polizisten“)
        const st = this.einheiten.find(u => { const p = this.lage(u); return p && u.zustand !== 'anfahrt' && Math.hypot(p.x - q.x, p.y - q.y) <= R.streife_ansprechen_m && this.frei(p.x, p.y, q.x, q.y); });
        if (st && Math.hypot(q.x - sp.x, q.y - sp.y) > R.kontakt_m) { for (const k of M.taten) { const T = this.taten.get(k); if (T) this.meldung(T, 'streife', M.beschr[k], st.id); } this.ende_melder(M, 'gemeldet_melder'); continue; }
        // aufgehalten: Spieler bis 3 m
        if (Math.hypot(q.x - sp.x, q.y - sp.y) <= R.kontakt_m) {
          M.halt_s += dt * welt.uhr.tempo; m.v = 0; if (M.zustand === 'ruft') M.zustand = 'an';
          if (M.halt_s >= R.aufgeben_s) this.ende_melder(M, 'aufgegeben');
          continue;
        }
        M.halt_s = 0;
        if (M.zustand === 'geht') { m.v = Math.max(M.v0, R.melden_v); continue; }
        m.v = 0;
        if (M.zustand === 'an' || M.zustand === 'wartet') {
          if (welt.plaetze.belege('T' + M.stelle, M.nr, t + R.belegen_s)) { welt.plaetze.angekommen('T' + M.stelle, M.nr); M.zustand = 'ruft'; M.t_ruf = t + R.anruf_s; } else M.zustand = 'wartet';
        } else if (M.zustand === 'ruft' && t >= M.t_ruf) this.melde_fertig(M);
      }
      // Einheiten
      for (const u of this.einheiten) {
        if (u.zustand === 'halt') continue;
        if (u.zustand === 'anfahrt') { if (t >= u.ab) { if (u.art === 'sperre') { if (u.platz) { u.r = u.platz.r; u.d = u.platz.d; } u.zustand = 'steht'; } else { const zp = this.punkt_bei(this.fahndung.ort.x, this.fahndung.ort.y); u.r = zp.r; u.d = zp.d; u.weg = []; u.zr = null; u.zustand = 'steht'; } } continue; }
        if (u.zustand === 'steht' || u.r === null) continue;
        // SEK steht am letzten bekannten Ort bereit (Zugriff), sucht nicht
        if (u.zustand === 'einsatz') { if (t < u.ab) continue; if (this.fahre(u, dt)) { u.zustand = u.art === 'sek' ? 'steht' : 'sucht'; u.zr = null; u.ziel = null; } continue; }
        if (u.zustand === 'sucht') { if (u.zr === null) this.suchziel(u); else if (this.fahre(u, dt)) { u.zr = null; u.ziel = null; } continue; }
        if (u.zustand === 'streife') { if (u.zr === null) { if ((u.warte || 0) > t) continue; const k = this.nahe_punkte(this.lage(u).x, this.lage(u).y, R.streife_m); const q = k[this.zufall.ganz(k.length)]; if (!q || this.plane(u, q.r, q.d, 'streife') === null) { u.warte = t + R.kein_ziel_s; continue; } u.ziel = { x: q.x, y: q.y }; } else if (this.fahre(u, dt)) { u.zr = null; u.ziel = null; } }
      }
      if (this.runde % R.sicht_takt === 0) this.sicht();
      // Ende: so lange ohne Meldung und Sichtung, gezählt ab der letzten Information bzw. der Ankunft der ersten Einheit danach (wer noch anfährt, hat nicht gesucht)
      const Fa = this.fahndung;
      if (Fa.stufe) { if (Fa.ankunft === null && this.einheiten.some(u => u.zustand === 'sucht' || u.zustand === 'steht')) Fa.ankunft = t;
        const bereit = Fa.ankunft !== null || !this.einheiten.some(u => u.zustand === 'einsatz' || u.zustand === 'anfahrt');
        if (bereit && t - Math.max(Fa.letzte, Fa.ankunft ?? -Infinity) > R.ende_s[Fa.stufe]) this.ende(); }
    }
    suchziel(u) {
      const Fa = this.fahndung; if (!Fa.ort) return; const rad = Math.min(this.R.suche_m[2], this.R.suche_m[0] + this.R.suche_m[1] * (this.jetzt() - Fa.letzte) / this.spielsek);
      const k = this.nahe_punkte(Fa.ort.x, Fa.ort.y, rad); if (!k.length) return;
      for (let i = 0; i < this.R.ziel_versuche; i++) { const q = k[this.zufall.ganz(k.length)]; if (this.plane(u, q.r, q.d, 'streife') !== null) { u.ziel = { x: q.x, y: q.y, rad }; return; } }
    }
    melde_fertig(M) { for (const k of M.taten) { const T = this.taten.get(k); if (T) this.meldung(T, 'zeuge', M.beschr[k], M.nr); } this.ende_melder(M, 'gemeldet_melder'); }
    pruefe() { let ohne = 0; for (const u of this.einheiten) if (u.r !== null && (u.r < 0 || u.r >= this.RLEN.length)) ohne++; return { einheit_ohne_spur: ohne }; }
    zustand() { const z = [this.fahndung.stufe, this.fahndung.punkte, this.melder.size, this.meldungen.length]; for (const u of this.einheiten) z.push(u.r === null ? -1 : u.r, u.d); return z; }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit test/k3-polizei.cjs)
  function probelauf(K3, N3, P3, Fuss, Blase, k3f, nd, pd, netz, beleg, viertel, wd, saat = 5) {
    const W = new K3.Welt({ saat }); W.uhr.stelle(10);
    const gegend = (x, y) => Blase.prototype.gegend.call({ viertel }, x, y);
    const L = wd.laeden.filter(l => l.art === 'kiosk' && nd.laeden[l.id] && nd.laeden[l.id][2]).sort((a, b) => a.id < b.id ? -1 : 1)[0], T = nd.laeden[L.id];
    W.spieler = { x: T[0], y: T[1], blick: 0 };
    const V = { phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null };
    const F = new Fuss(k3f, V, { zufall: W.zufall.strang('fuss'), blase: { beleg, gegend }, faktor: 3 }); W.melde_an('fuss', 'leute', F);
    const n = new N3.Npc(F, { daten: nd, beleg, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
    const p = new P3.Polizei(F, n, { daten: pd, netz, wuerfel: K3.wuerfel, arten: N3.ARTEN, laeden: nd.laeden, merkmale: () => ({ kleidung: 'k0', auto: null }) }); W.melde_an('polizei', 'leute', p); p.verbinde(W);
    W.laufe_echt(1);
    W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: L.id } }); W.laufe_echt(5);
    W.spieler = { x: T[0] + 50, y: T[1] + 50, blick: 0 }; W.laufe_echt(60);
    return { summe: W.pruefsumme(), meldungen: p.meldungen.length, stufe: p.fahndung.stufe, melder: p.z.melder };
  }

  const P3 = { Polizei, REGELN, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = P3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Polizei3: P3 });
})(typeof window !== 'undefined' ? window : globalThis);
