// THE BLOCK – Laden-Kern „richtige Stores“ (Strang H, Paket H2b1; Auftrag 2026-12-09-2250-h2b; Bauzettel docs/plan/bauzettel-laden-theke-mh.md).
// Geschrieben nach der Prüfung test/k3-laden-theke.cjs (Ausgangswert „Kern fehlt“, art/karte3/h-innen/ht-vorher-lauf16.txt).
// Entscheidung 09.12., 00:42: „richtige Stores wie früher (Verkäufer hinter der Theke, Waren an der Wand, mit der Hand zeigen, Zettel mit Bild, Werten, Kaufen)“.
// Liest den Laden aus dem Raum-Erzeuger (innen_gen.js: laeden[], moebel, frei, strahl) und die Waren aus der Wirtschaft. Bucht nie selbst: gekauft wird über den
// Kern, dem die Ware gehört (Zigaretten: sucht.js kaufe; sonst wirtschaft.js spieler_kauft – beide zahlen über geld.js). Kein Zufall, keine Rechneruhr, keine Seite;
// Zustand als JSON (mehrspieler.md Regel 1). Läuft in Node und im Browser. Zahlen: Wahlen WH74–WH80, entschieden nach Vorschlag, 09.–11.12., kippbar. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const R = {
    abstand_m: 0.5,          // WH75: Haken längs der Wand
    hoehe_m: 1.6, hoehe2_m: 1.2,   // WH75: erste und zweite Reihe über dem Boden
    vor_wand_m: 0.05,        // WH75: Haken vor der Wand
    wand_max_m: 3.0,         // WH74: so weit hinter dem Verkäufer wird die Wand gesucht
    quer_max_m: 2.5,         // WH75: so weit seitlich der Linie Kunde–Verkäufer (halbe Breite eines kleinen Ladens, Vorschlag)
    raum_tol_m: 0.05,        // WH82: „im Verkaufsraum“ = im Umriss oder bis 5 cm am Rand (Rundung des Erzeugers), Geschoss ±1 m
    geschoss_m: 1.0,
    auge_m: 1.6,             // WH76: Augenhöhe der Figur
    zeig_grad: 12, zeig_m: 8, // WH76
    reicht_s: 1.0,           // WH79
    nicht_an_der_wand: [],   // WH80 bis H2b3: Kleidungsstück hing nicht an der Wand; seit H2b3 (WH92) hält polizei2.js die Ware
    // H2b3 (WH88–WH90): Waren, deren Wirkung ein anderer Kern hält; alle übrigen sind „bezahlt und verbraucht“ (WH93). Zigaretten: sucht.js (H2b1).
    wirkung: Object.assign({ 'Arznei': 'verband', 'Kleidungsstück': 'kleidung' },
      Object.fromEntries(['Döner oder Mahlzeit', 'Currywurst', 'Pommes', 'Mittagessen', 'Bockwurst', 'Brötchen', 'Stück Kuchen'].map(n => [n, 'essen'])))
  };
  const ZETTEL = { essen: 'satt', verband: 'heilt', kleidung: 'kleidung' };
  // MH-M Ü3 (Auftrag 2026-12-10-1140-ue3): Wirkung aus der Tabelle (daten/wirtschaft.json „wirkung“) und der eine Kauf aus waren.js; R.wirkung gilt nur, wenn die Tabelle fehlt
  const waren3 = () => (wurzel.K3 && wurzel.K3.Waren3) || (typeof require === 'function' ? (() => { try { return require('./waren.js'); } catch (e) { return require(require('path').join(__dirname, '..', '..', 'src/k3/waren.js')); } })() : null);
  const TAG_S = 86400;
  const r3 = v => Math.round(v * 1000) / 1000;
  const winkel = (dx, dy) => Math.atan2(dx, dy);
  const wdiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
  const drin = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const sAbst = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1e-12, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
  const rand = (P, x, z) => { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, sAbst(x, z, P[i], P[(i + 1) % P.length])); return m; };
  const imRaum = (polys, x, z, tol) => polys.some(P => drin(P, x, z) || rand(P, x, z) < tol);

  // ---------- Einrichtung eines Ladens: Linie Kunde→Verkäufer, Warenwand, Haken ----------
  // H = gen.haus(nr), id = Laden, o.waren = [{ n, i }] (Waren der Wirtschaft in ihrer Reihenfolge), o.gen = Erzeuger (frei, strahl)
  function einrichten(H, id, o) {
    const gen = o.gen, mut = o.mut || '', E = H && H.laeden && H.laeden.find(l => l.id === id);
    if (!E || !E.kunde || !E.verkaeufer || !E.verkauf || !E.verkauf.length || E.vorlage === 'halle') return null;
    const raeume = E.verkauf.map(rid => H.raeume.find(r => r.id === rid)).filter(Boolean); if (!raeume.length) return null;
    const polys = raeume.map(r => r.poly), y0 = raeume[0].y, nr = H.nr;
    const tres = H.moebel.find(m => m.art === 'tresen' && m.laden === id), regal = H.moebel.find(m => m.art === 'regal' && m.laden === id);
    const ku = E.kunde, ve = E.verkaeufer, d0 = [ve[0] - ku[0], ve[1] - ku[1]], dl = Math.hypot(d0[0], d0[1]) || 1, dir = [d0[0] / dl, d0[1] / dl], quer = [-dir[1], dir[0]];
    const tm = tres ? tres.poly.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]) : [(ku[0] + ve[0]) / 2, (ku[1] + ve[1]) / 2];
    const waren = (o.waren || []).filter(w => !R.nicht_an_der_wand.includes(w.n));
    const sieht = p => gen.strahl(nr, [ku[0], y0 + R.auge_m, ku[1]], p) && gen.strahl(nr, [ve[0], y0 + R.auge_m, ve[1]], p);
    // Wand hinter dem Verkäufer an der Querlage q: erster nicht freier Punkt auf dem Weg vom Verkäufer weg vom Kunden (WH74; Regal zählt, es sperrt frei())
    // Fassung 2 (zweiter Prüfer, Befund 6): die Wand wird in Hakenhöhe gesucht (Strahl), nicht am Boden – ein Tisch oder Tresen ist keine Wand
    const wandBei = (q, hy) => { const sx = ve[0] + quer[0] * q, sz = ve[1] + quer[1] * q; if (!gen.frei(nr, sx, sz, y0, 0.02)) return null; const a = [sx, hy, sz];
      for (let d = 0.02; d <= R.wand_max_m + 1e-9; d += 0.02) { const x = sx + dir[0] * d, z = sz + dir[1] * d; if (!gen.strahl(nr, a, [x, hy, z])) {
        const v = mut === 'ohnewand' ? 0.3 : R.vor_wand_m, hx = sx + dir[0] * (d - v), hz = sz + dir[1] * (d - v);
        const art = regal && (drin(regal.poly, x, z) || rand(regal.poly, x, z) < 0.05) ? 'regal' : 'wand'; return { x: hx, z: hz, art }; } }
      return null; };
    // Abstand 0,35 m und vom Kundenplatz aus ≥ 6° Richtungsunterschied (sonst verdeckt ein Haken den anderen beim Zeigen; Zeigen kennt nur die Richtung)
    const ri = p => winkel(p[0] - ku[0], p[2] - ku[1]);
    const haken = [], frei_ = p => haken.every(h => Math.hypot(h.p[0] - p[0], h.p[1] - p[1], h.p[2] - p[2]) >= 0.35 && wdiff(ri(h.p), ri(p)) >= 6 * Math.PI / 180);
    // zuerst die Lagen mittig um die Linie Kunde–Verkäufer (n Waren: (j − (n−1)/2) · 0,5 m), dann nach außen bis quer_max_m (Befund 11)
    const kand = [], n0 = waren.length; for (let j = 0; j < n0; j++) kand.push((j - (n0 - 1) / 2) * R.abstand_m);
    for (let j = 0; j * R.abstand_m <= R.quer_max_m + 1e-9; j++) for (const s of j ? [1, -1] : [1]) { const q = s * j * R.abstand_m + (n0 % 2 ? 0 : R.abstand_m / 2) * (j ? s : 1); if (Math.abs(q) <= R.quer_max_m + 1e-9 && !kand.some(v => Math.abs(v - q) < 1e-6)) kand.push(q); }
    let k = 0;
    for (const hoehe of [R.hoehe_m, R.hoehe2_m]) for (const q of kand) {
      if (k >= waren.length) break;
      const W = wandBei(q, y0 + hoehe); if (!W) continue;
      let p = [r3(W.x), r3(y0 + hoehe), r3(W.z)];
      if (mut === 'hakenvorn') p = [r3(ku[0] + quer[0] * q), r3(y0 + hoehe), r3(ku[1] + quer[1] * q)];
      if (!imRaum(polys, p[0], p[2], 0.05) || !frei_(p) || !sieht(p)) continue;
      haken.push({ i: waren[k].i, n: waren[k].n, p, wand: W.art }); k++;
    }
    // Rest als Auslage auf dem Tresen (WH74), längs der Tresenmitte
    if (k < waren.length && tres) {
      const tl = []; for (let j = 0; j <= 8; j++) for (const s of j ? [1, -1] : [1]) tl.push(s * j * 0.4);
      for (const q of tl) { if (k >= waren.length) break; const x = tm[0] + quer[0] * q + dir[0] * 0.15, z = tm[1] + quer[1] * q + dir[1] * 0.15;   /* Verkäuferhälfte des Tresens */ if (!drin(tres.poly, x, z)) continue;
        const p = [r3(x), r3(tres.y1 + 0.05), r3(z)]; if (!frei_(p) || !gen.strahl(nr, [ku[0], y0 + R.auge_m, ku[1]], p)) continue;
        haken.push({ i: waren[k].i, n: waren[k].n, p, wand: 'tresen' }); k++; }
    }
    return { id, nr, art: E.art, vorlage: E.vorlage, y: y0, kunde: ku.slice(), verkaeufer: ve.slice(), dir: [r3(dir[0]), r3(dir[1])], mitte: [r3(tm[0]), r3(tm[1])], verkauf: E.verkauf.slice(), haken };
  }

  // ---------- Der Ablauf im Laden: betreten, zeigen, Zettel, kaufen, Verkäufer ----------
  class Theke {
    constructor(o = {}) {
      this.b = o.betriebe || null;   // eigene oder geschlossene Betriebe (betriebe.js S: eigen, stand) wie sucht.js (Befund 10)
      this.le = o.leben || null; this.q2 = o.polizei2 || null;   // H2b3: Besitzer der Wirkung (fehlt einer, ist seine Ware nur bezahlt)
      this.gen = o.gen; this.w = o.wirtschaft; this.g = o.geld; this.su = o.sucht || null; this.welt = o.welt || null; this.mut = o.mut || ''; this.R = R;
      this.cache = new Map(); this.z = { nr: null, id: null, gezeigt: null, reicht_s: 0 }; this.zahl = { gezeigt: 0, gekauft: 0, nein: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    _jetzt() { return this.welt && this.welt.uhr ? this.welt.uhr.t : 0; }
    _L() { return this.z.id && this.w ? this.w.laeden.get(this.z.id) : null; }
    _offen(L) { const S = this.b && this.b.S && this.b.S.get(L.id); if (S && S.stand !== 'offen') return false; const t = this._jetzt(), tag = Math.floor(t / TAG_S); return !!this.w.offen(L, tag, (t - tag * TAG_S) / 60); }
    _eigen(L) { const S = this.b && this.b.S && this.b.S.get(L.id); return !!(S && S.eigen); }
    // Figur im Verkaufsraum: Draufsicht im Umriss (±raum_tol_m) und auf dem Geschoss des Ladens, wenn die Welt eine Bodenhöhe kennt (spieler.boden; WH82, Befunde 1, 2)
    _drin(E, s) { if (!s || !imRaum(E._polys, s.x, s.y, R.raum_tol_m)) return false; return !(Number.isFinite(s.boden) && Math.abs(s.boden - E.y) > R.geschoss_m); }
    _nein(grund) { this.zahl.nein++; return { ok: false, grund }; }
    einrichtung() {
      if (!this.z.id) return null; const key = this.z.nr + '/' + this.z.id; if (this.cache.has(key)) return this.cache.get(key);
      const L = this._L(), H = this.gen.haus(this.z.nr), E = L && H ? einrichten(H, this.z.id, { gen: this.gen, waren: L.ware.map((x, i) => ({ n: x.n, i })), mut: this.mut }) : null;
      if (E) E._polys = H.raeume.filter(r => E.verkauf.includes(r.id)).map(r => r.poly);
      this.cache.set(key, E); return E;
    }
    betrete(nr, id) { this.z = { nr, id, gezeigt: null, reicht_s: 0 }; const E = this.einrichtung(); if (!E || !E.haken.length) { this.z = { nr: null, id: null, gezeigt: null, reicht_s: 0 }; return this._nein('kein_store'); } return { ok: true, haken: E.haken.length }; }
    verlasse() { this.z = { nr: null, id: null, gezeigt: null, reicht_s: 0 }; }
    // steht die Figur im Verkaufsraum auf der Seite des Kunden?
    _kundenseite(E, s) { if (!this._drin(E, s)) return false; return (s.x - E.mitte[0]) * E.dir[0] + (s.y - E.mitte[1]) * E.dir[1] < 0; }
    // steht die Figur im Verkaufsraum dieses Ladens? (für Kerne, die sonst die Nähe zur Tür messen: sucht.js im_laden, WH81)
    im_laden(id) { const E = this.einrichtung(), s = this._sp(); if (this.mut === 'imladenimmer') return !!E; return !!(E && s && E.id === id && this._drin(E, s)); }
    zeige() {
      const E = this.einrichtung(), s = this._sp(); if (!E || !s) return this._nein('kein_store');
      if (!this._kundenseite(E, s)) return this._nein('nicht_kundenseite');
      const grenze = (this.mut === 'zeigweit' ? 40 : R.zeig_grad) * Math.PI / 180; let best = null, bw = Infinity;
      for (const h of E.haken) { const d = Math.hypot(h.p[0] - s.x, h.p[2] - s.y); if (d > R.zeig_m) continue; const a = wdiff(winkel(h.p[0] - s.x, h.p[2] - s.y), s.blick); if (a > grenze || a >= bw) continue;
        if (!this.gen.strahl(E.nr, [s.x, E.y + R.auge_m, s.y], h.p)) continue; best = h; bw = a; }
      if (!best) { this.z.gezeigt = null; return this._nein('nichts'); }
      this.z.gezeigt = best.n; this.zahl.gezeigt++; return { ok: true, ware: { n: best.n, i: best.i } };
    }
    zeige_weg() { this.z.gezeigt = null; }
    _haken() { const E = this.einrichtung(); return E && this.z.gezeigt ? E.haken.find(h => h.n === this.z.gezeigt) || null : null; }
    _besitzer(n) { return this.su && this.su.R && n === this.su.R.ware && this.mut !== 'ohnesucht' ? 'sucht' : 'wirtschaft'; }
    // H2b3: welche Wirkung hält welcher Kern? { art, kern } oder null (bezahlt und verbraucht); nur, wenn der Kern übergeben ist
    _wirkung(n) {
      const tab = this.w && this.w.T && this.w.T.wirkung ? waren3().wirkung(this.w.T, n) : undefined;   // MH-M Ü3
      let art = tab !== undefined ? (tab ? tab.art : null) : (R.wirkung[n] || null); if (this.mut === 'verbandessen' && art === 'verband') art = 'essen'; if (this.mut === 'allesessen' && !art && n !== (this.su && this.su.R && this.su.R.ware)) art = 'essen';
      if (this.mut === 'wirkungohnekern' && art) return { art, kern: art === 'kleidung' ? (this.q2 || { ware_darf: () => null, ware_wirkt: () => null }) : (this.le || { ware_darf: () => null, ware_wirkt: () => null }) };
      if (art === 'essen' || art === 'verband') return this.le && this.le.ware_darf ? { art, kern: this.le } : null;
      if (art === 'kleidung') return this.q2 && this.q2.ware_darf ? { art, kern: this.q2 } : null;
      return null;
    }
    zettel() {
      const h = this._haken(), L = this._L(); if (!h || !L) return null; const i = L.ware.findIndex(x => x.n === h.n); if (i < 0) return null; const x = L.ware[i];
      const f = this.w.faktor ? this.w.faktor(L, i) : 1;
      return { ware: { n: h.n, i }, bild: 'ware:' + L.art + ':' + i, text: h.n,
        werte: { preis_pf: this.w.preis(L, i), grund_pf: x.grund_pf, lager: x.bestand <= 0 ? 'leer' : f > 1 ? 'knapp' : 'da', besitzer: this._besitzer(h.n), wirkung: this._besitzer(h.n) === 'sucht' ? 'kippen' : (this._wirkung(h.n) ? ZETTEL[this._wirkung(h.n).art] : null) } };   // wirkung null: bezahlt und verbraucht (WH93)
    }
    kaufe() {
      const E = this.einrichtung(), s = this._sp(), L = this._L(), h = this._haken(); if (!E || !L) return this._nein('kein_store');
      if (!h) return this._nein('nichts_gezeigt');
      if (!s || !this._kundenseite(E, s)) return this._nein('nicht_kundenseite');
      if (this.mut !== 'kaufzu' && !this._offen(L)) return this._nein('zu');
      if (this._eigen(L)) return this._nein('eigener_laden');
      // MH-M Ü3: Waren der Wirtschaft gehen über den einen Kauf (waren.js) – derselbe wie im Aktionsmenü; Zigaretten weiter über sucht.js
      if (this._besitzer(h.n) !== 'sucht' && this.w && this.w.T && this.w.T.wirkung) {
        const q = waren3().kaufe({ wirtschaft: this.w, leben: this.le, polizei2: this.q2 }, L, h.n, this.mut);
        if (!q.ok) return this._nein(q.grund); if (q.fehler) this.zahl.fehler = (this.zahl.fehler || 0) + 1;
        this.zahl.gekauft++; this.z.reicht_s = R.reicht_s; return { ok: true, pf: q.pf, ware: h.n, besitzer: 'wirtschaft', wirkung: q.wirkung, wirkt: q.wirkt };
      }
      const einmal = () => this._besitzer(h.n) === 'sucht' ? this.su.kaufe(L.id) : this.w.spieler_kauft(L, h.n);
      // H2b3 (WH91): erst fragt der Kern der Wirkung, ob die Ware wirken darf (satt, gesund, im Auto, Gewahrsam …), dann zahlt die Wirtschaft, dann wirkt die Ware – bei Nein bewegt sich nichts
      const Wk = this._besitzer(h.n) === 'sucht' ? null : this._wirkung(h.n);
      const darf = () => { const d = Wk.art === 'kleidung' ? Wk.kern.ware_darf() : Wk.kern.ware_darf(Wk.art); return this.mut === 'ohnesperre' && /im_auto|krankenhaus/.test(d || '') ? null : d; };
      if (Wk && this.mut !== 'vorbezahlt') { const d = darf(); if (d) return this._nein(d); }
      const r = einmal(); if (this.mut === 'kaufdoppelt' && r && r.ok) einmal();
      if (!r || !r.ok) return this._nein((r && r.grund) || 'nein');
      if (Wk && this.mut === 'vorbezahlt') { const d = darf(); if (d) return this._nein(d); }
      let wirkt = null;
      const dat = this.mut === 'ohnedaten' ? {} : { laden: L.id, kosten: r.pf };
      // Befund 10: ware_wirkt bucht nichts und ruft nur heile/melde – wirft es trotzdem, bleibt der Kauf gebucht und der Fehler steht in der Rückgabe (die Schicht meldet ihn)
      if (Wk && this.mut !== 'wirkungweg' && !(this.mut === 'kleidungweg' && Wk.art === 'kleidung')) { try { wirkt = Wk.art === 'kleidung' ? Wk.kern.ware_wirkt(dat) : Wk.kern.ware_wirkt(Wk.art, dat); } catch (e) { this.zahl.fehler = (this.zahl.fehler || 0) + 1; wirkt = { fehler: String(e).slice(0, 120) }; } }
      this.zahl.gekauft++; this.z.reicht_s = R.reicht_s; return { ok: true, pf: r.pf, ware: h.n, besitzer: this._besitzer(h.n), wirkung: Wk ? Wk.art : null, wirkt };
    }
    verkaeufer() {
      const E = this.einrichtung(), L = this._L(); if (!E || !L || !this._offen(L)) return { da: false };
      const s = this._sp(), h = this._haken(), x = E.verkaeufer[0], y = E.verkaeufer[1];
      const zu = s && this._drin(E, s) ? s : { x: E.kunde[0], y: E.kunde[1] };   // ist die Figur nicht im Laden, blickt er zum Kundenplatz (Befund 11)
      let blick = this.mut === 'verkaeuferstarr' ? 0 : h ? winkel(h.p[0] - x, h.p[2] - y) : winkel(zu.x - x, zu.y - y);
      return { da: true, x, y, boden: E.y, blick, zustand: this.z.reicht_s > 0 ? 'reicht' : h ? 'zeigt' : 'wartet' };
    }
    schritt(dt) { if (this.z.reicht_s > 0) this.z.reicht_s = Math.max(0, this.z.reicht_s - dt); }
    zustand() { return Object.assign({}, this.z); }
    setze_zustand(j) { const z = j || {}; this.z = { nr: z.nr ?? null, id: z.id ?? null, gezeigt: z.gezeigt ?? null, reicht_s: +z.reicht_s || 0 }; }
  }

  const LadenTheke3 = { R, einrichten, Theke };
  if (typeof module !== 'undefined' && module.exports) module.exports = LadenTheke3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.LadenTheke3 = LadenTheke3; }
})(typeof window !== 'undefined' ? window : globalThis);
