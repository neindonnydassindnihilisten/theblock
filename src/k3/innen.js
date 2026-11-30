// THE BLOCK – Innenräume (Spur E, AUSBAU-E; Auftrag 2026-11-29-2319-ausbau-e; Bauzettel docs/plan/bauzettel-innen-ab.md).
// Kern ohne Bild: Lage (drinnen/draußen, welcher Raum, Ebene), Boden je Ebene, Kollision innen, Türen (nahtlos und mit Schnitt), Schnitthöhe für die Sicht,
// Schnittstelle für Spielstand, Polizei/Leute und Überfall. Läuft in Node und im Browser (wie fundament.js). Liest nur seine Daten (art/karte3/innen/innen-daten.json);
// den Motor ändert er nie selbst – er gibt Handlungen zurück ({setze}), der Motor führt sie aus. Studie R35: Türen als Daten mit Ziel und Blick, Räume als eigene Welten.
(function (wurzel) {
  'use strict';
  // Regeln (Zahlen aus dem Bauzettel; eigene Wahl, kippbar, wahlen-e.md)
  const REGELN = {
    wand_plus: 0.2,         // an Wänden, Treppenwangen und hohen Körpern hält die Figur 0,2 m mehr Abstand als ihr Radius (Nahebene der Brustsicht reicht bis 0,54 m, W7)
    kamera_wand: 0.5,       // Kamera drinnen: mindestens so weit von jeder Wand (Nahebene der Schultersicht reicht 0,45 m)
    kamera_decke: 0.35,     // Kamera drinnen: so weit unter der Decke (Empore, Traufe, Decke des Raums)
    tuer_radius: 0.9,       // Schnitt: so nah an der Tür beginnt die Blende
    tuer_scharf: 1.3,       // Schnitt: nach einem Durchgang erst wieder scharf, wenn man so weit weg war
    blende_ab: 0.3, blende_auf: 0.3,   // Sekunden (Bauzettel: „kurzes Abblenden an der Tür“)
    boden_greift: 1.5,      // ein Boden trägt, wenn die Figur höchstens so tief darunter steht (wie die Brückenplatte im Motor)
    ebene_ueber: 0.5,       // Ebene: höchste, deren Boden höchstens so weit über den Füßen liegt
    raum_unter: 1.0, raum_ueber: 0.5,  // Höhenband eines Raums: vom Boden minus 1 m bis zum Dach plus 0,5 m
    schnitt_ueber: 2.6,     // von oben und isometrisch: drinnen alles über Spielerhöhe + 2,6 m weg (Kopf + Luft)
    sichten_mit_schnitt: [0, 4],      // 0 = von oben, 4 = isometrisch (1 Schulter, 2 Brust, 3 Flug ohne Schnitt)
    // AUSBAU-E Nachtarbeit N4a (Frage 4 aus Lauf 1, Vorschlag a, Wahl W34, kippbar): Kamera an der Wand hebt sich und schaut von oben auf die Figur
    nah_ab: 0.9,            // rückt die Schulterkamera waagrecht näher als das an den Kopf, hebt sie sich
    nah_zurueck: 1.2,       // so weit geht sie höchstens hinter den Kopf zurück (wo frei ist)
    nah_hoch: 1.3,          // so weit über den Kopf (unter der Decke begrenzt)
    nah_luft: 0.5,          // mindestens so weit über dem Kopf, sonst wird nicht gehoben (Keller 2,3 m)
    nah_ziel: 0.4           // steht sie fast senkrecht über dem Kopf, schaut sie so weit vor die Figur
  };

  function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function abst2(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); const ex = a[0] + t * dx - x, ez = a[1] + t * dz - z; return ex * ex + ez * ez; }
  function nahe(x, z, k, r) { if (x < k.a - r || x > k.c + r || z < k.b - r || z > k.d + r) return false; if (imPoly(x, z, k.p)) return true; for (let n = 0; n < k.p.length; n++) if (abst2(x, z, k.p[n], k.p[(n + 1) % k.p.length]) < r * r) return true; return false; }
  function kasten(o) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of o.p || o.umriss) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } o.a = a; o.b = b; o.c = c; o.d = d; return o; }
  function schneidet(ax, az, bx, bz, P) {    // Strecke a–b berührt das Vieleck P (Ende drin oder Kante gekreuzt)
    if (imPoly(ax, az, P) || imPoly(bx, bz, P)) return true;
    const kr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), A = [ax, az], B = [bx, bz];
    for (let i = 0; i < P.length; i++) { const C = P[i], D = P[(i + 1) % P.length]; if (kr(A, B, C) * kr(A, B, D) < 0 && kr(C, D, A) * kr(C, D, B) < 0) return true; }
    return false;
  }

  class Innen {
    constructor(daten, opt) {
      this.REGELN = Object.assign({}, REGELN, (opt && opt.regeln) || {});
      // hart: Wände und alles ab 1,6 m Höhe (auch jede Treppenwange: Stufe + 1 m ≥ 1,6 m) – Abstand wie an Wänden, sperrt die Kamera
      this.raeume = daten.raeume.map(r => {
        kasten(r); r.k = r.koerper.map(k => kasten(Object.assign({}, k))); r.w = r.k.filter(k => k.art === 'wand'); r.k.forEach(k => { k.hart = k.art === 'wand' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6); }); r.kw = r.k.filter(k => k.hart);
        r.oben = r.dach; r.boeden.forEach(kasten); r.treppen.forEach(kasten); return r; });
      this.tueren = [];
      for (const r of this.raeume) for (const t of r.tueren) if (t.art === 'schnitt') this.tueren.push({ t, r });
      this.scharf = {}; for (const d of this.tueren) this.scharf[d.t.id + '@' + d.r.id] = true;
      this.zust = { raum: null, ebene: 0 }; this.blende = null; this.abo = []; this.post = []; this.zaehler = { betreten: 0, verlassen: 0, schnitte: 0, runden: 0 }; this.letzt = null;
    }
    // ---------- Lage ----------
    raumAn(x, z, y) {
      const R = this.REGELN;
      for (const r of this.raeume) { if (x < r.a || x > r.c || z < r.b || z > r.d) continue; if (y !== undefined && (y < r.y0 - R.raum_unter || y > r.oben + R.raum_ueber)) continue; if (imPoly(x, z, r.umriss)) return r; }
      return null;
    }
    raumNach(id) { return this.raeume.find(r => r.id === id) || null; }
    ebeneIn(r, y) { let e = 0; for (const q of r.ebenen) if (q.y <= y + this.REGELN.ebene_ueber) e = Math.max(e, q.n); return e; }
    // ---------- Boden: wie die Brückenplatte im Motor – wer unten steht, bleibt unten ----------
    boden(x, z, ref) {
      const G = this.REGELN.boden_greift;
      for (const r of this.raeume) {
        if (x < r.a || x > r.c || z < r.b || z > r.d || !imPoly(x, z, r.umriss)) continue;
        if (ref === undefined) { if (r.art === 'nahtlos') return r.y0; continue; }        // ohne Bezug (Autos, Flug): nur der Boden unten eines nahtlosen Raums
        let best = null;
        for (const b of r.boeden) if (ref >= b.y - G && (best === null || b.y > best) && x >= b.a && x <= b.c && z >= b.b && z <= b.d && imPoly(x, z, b.p)) best = b.y;
        for (const t of r.treppen) { if (x < t.a || x > t.c || z < t.b || z > t.d || !imPoly(x, z, t.p)) continue;
          const s = Math.max(0, Math.min(t.l, (x - t.a_[0]) * t.d_[0] + (z - t.a_[1]) * t.d_[1])), y = t.y0 + (t.y1 - t.y0) * s / t.l;
          if (ref >= y - G && (best === null || y > best)) best = y; }
        if (best !== null) return best;
      }
      return null;
    }
    // Decke über (x, z) oberhalb von y: Unterseite der Empore, Traufe der Hülle, Decke des Raums (für die Kamera)
    decke(x, z, y) {
      const r = this.raumAn(x, z, y); if (!r) return null; let d = null; const nimm = v => { if (v > y && (d === null || v < d)) d = v; };
      for (const b of r.boeden) if (b.ebene > 0 && imPoly(x, z, b.p)) nimm(b.y - (r.empore_dicke || 0));
      if (r.decke) nimm(r.decke.y0);
      if (r.huelle) for (const h of r.huelle) if (imPoly(x, z, h.p)) nimm(h.oben);
      return d;
    }
    // ---------- Kollision: Körper mit Höhe wie im Motor (sperrt, wenn er über die Füße reicht und nicht über dem Kopf endet) ----------
    blockiert(x, z, r, y) {
      const R = this.REGELN;
      if (y === undefined) {                       // Kamera (der Motor fragt ohne Höhe)
        const a = this.zust.raum ? this.raumNach(this.zust.raum) : null;
        if (a) {   // aus dem Raum kommt die Kamera nur durch Öffnungen – deren Stürze und Brüstungen sperren im Höhenband (Gegenprobe zeigte: eine Umriss-Regel wirkt nie)
          const rr = Math.max(r, R.kamera_wand), py = this.letzt ? this.letzt.y : a.y0;   // drinnen: Wände, Wangen, hohe Körper – nur die auf Höhe der Kamera (Füße + 0,3 bis + 3,95 m – das Auge ist nie tiefer als Boden + 0,35; höchstes Auge 3,74 m + Nahebene 0,19 m)
          for (const k of a.kw) { if (k.y0 > py + 3.95 || k.y1 < py + .3) continue; if (nahe(x, z, k, rr)) return true; } return false; }
        return this.huelle(x, z, r);
      }
      for (const q of this.raeume) {
        if (x < q.a - r - 1 || x > q.c + r + 1 || z < q.b - r - 1 || z > q.d + r + 1) continue;
        for (const k of q.k) { if (k.y1 < y + .35 || k.y0 > y + 2) continue; if (nahe(x, z, k, k.hart ? r + R.wand_plus : r)) return true; }
      }
      return false;
    }
    // draußen ohne Höhe (Kamera, Passanten): der nahtlose Raum sperrt wie vorher die massive Hülle
    huelle(x, z, r) { for (const q of this.raeume) { if (q.art !== 'nahtlos' || x < q.a - r || x > q.c + r || z < q.b - r || z > q.d + r) continue; if (imPoly(x, z, q.umriss)) return true; for (const k of q.w) if (nahe(x, z, k, r)) return true; } return false; }
    // Kamera der Schultersicht: liegt der letzte Versuch noch an der Wand, an den Kopf (k = 0); Höhe unter der Decke
    kameraK(tp, rv, A, k) {
      if (!this.zust.raum) return k;
      // drinnen: die ganze Strecke vom Kopf zur Kamera muss frei sein (sonst springt sie durch eine dünne Wand in den Nachbarraum), nicht nur ihr Ende
      const frei = kk => { const n = Math.max(1, Math.ceil(A * kk / .15)); for (let i = 1; i <= n; i++) { const t = kk * i / n, x = tp[0] - rv[0] * A * t, z = tp[2] - rv[2] * A * t; if (this.blockiert(x, z, 0.22)) return false; } return true; };
      for (let kk = Math.min(k, 1); kk > 1e-9; kk -= .06) if (frei(kk)) return kk;
      return 0;
    }
    kameraY(eye, steht) {           // unter der niedrigsten Decke im Umkreis der Nahebene (0,5 m), damit sie nicht in eine Platte ragt
      if (!this.zust.raum) return eye[1]; let y = eye[1];
      for (let i = -1; i < 8; i++) { const x = eye[0] + (i < 0 ? 0 : Math.cos(i * Math.PI / 4) * .5), z = eye[2] + (i < 0 ? 0 : Math.sin(i * Math.PI / 4) * .5), d = this.decke(x, z, Math.min(steht + 0.5, eye[1] - 0.4)); if (d !== null) y = Math.min(y, d - this.REGELN.kamera_decke); }   // auch eine Platte neben der Treppe, in die das Auge ragen würde
      return y;
    }
    // Kamera an der Wand (N4a): eye und kopf als [x, y, z], r = Blickrichtung der Schulterkamera; drinnen und zu nah → { eye, ziel }, sonst null (Kamera wie vorher)
    kameraNah(eye, kopf, r) {
      if (!this.zust.raum) return null; const R = this.REGELN;
      if (Math.hypot(eye[0] - kopf[0], eye[2] - kopf[2]) >= R.nah_ab) return null;
      const ll = Math.hypot(r[0], r[2]) || 1, bx = -r[0] / ll, bz = -r[2] / ll; let t = 0;
      for (let s = .05; s <= R.nah_zurueck + 1e-9; s += .05) { if (this.blockiert(kopf[0] + bx * s, kopf[2] + bz * s, 0.22)) break; t = s; }
      const x = kopf[0] + bx * t, z = kopf[2] + bz * t, fuss = this.letzt ? this.letzt.y : kopf[1] - 1.6;
      // Höhe: bis nah_hoch über den Kopf, unter der Decke; über einer Türöffnung (Sturz) so tief, bis kein harter Körper in kamera_wand ringsum ist – sonst bleibt alles wie vorher
      const a = this.raumNach(this.zust.raum), frei = yy => !a.kw.some(k => k.y0 <= yy + .2 && k.y1 >= yy - .2 && nahe(x, z, k, R.kamera_wand - .04));
      let y = this.kameraY([x, kopf[1] + R.nah_hoch, z], fuss); while (y > kopf[1] + R.nah_luft && !frei(y)) y -= .05;
      if (y < kopf[1] + R.nah_luft || !frei(y)) return null;          // zu niedrig (Keller): Kamera bleibt wie vorher
      // Ziel: die Mitte der Figur (1,3 m über dem Fuß); steht die Kamera fast senkrecht darüber, ein Stück davor (sonst kippt die Blickrichtung)
      const vor = t < .15 ? R.nah_ziel : 0;
      return { eye: [x, y, z], ziel: [kopf[0] - bx * vor, fuss + 1.3, kopf[2] - bz * vor] };
    }
    schnittHoehe(sicht, steht) { return this.zust.raum && this.REGELN.sichten_mit_schnitt.includes(sicht) ? steht + this.REGELN.schnitt_ueber : Infinity; }
    dachAus(sicht) { return !!this.zust.raum && this.REGELN.sichten_mit_schnitt.includes(sicht); }
    // ---------- Schritt: Lage, Ereignisse, Türen mit Schnitt ----------
    schritt(dt, s) {
      const R = this.REGELN; this.zaehler.runden++;
      for (const e of this.post) for (const f of this.abo) f(e);                    // Ereignisse wirken in der nächsten Runde (verbindungen.md)
      this.post = [];
      let aktion = null;
      if (this.blende && s.auto) this.abbrechen();                                     // eingestiegen während der Blende: kein Schnitt
      if (this.blende) {
        const b = this.blende; b.t += dt;
        if (!b.gesetzt && b.t >= R.blende_ab - 1e-9) { b.gesetzt = true; aktion = { setze: Object.assign({}, b.ziel) }; s = Object.assign({}, s, b.ziel); this.zaehler.schnitte++; }
        if (b.t >= R.blende_ab + R.blende_auf - 1e-9) this.blende = null;
      }
      const r = this.raumAn(s.x, s.z, s.y), id = r ? r.id : null;
      if (id !== this.zust.raum) {
        if (this.zust.raum) { this.post.push({ art: 'verlassen', raum: this.zust.raum }); this.zaehler.verlassen++; }
        if (id) { this.post.push({ art: 'betreten', raum: id }); this.zaehler.betreten++; }
        this.zust.raum = id;
      }
      this.zust.ebene = r ? this.ebeneIn(r, s.y) : 0;
      this.letzt = { x: s.x, z: s.z, y: s.y, blick: s.blick };
      for (const d of this.tueren) {                                                  // wieder scharf, wenn weit genug weg von beiden Seiten
        const key = d.t.id + '@' + d.r.id; if (this.scharf[key]) continue;
        const au = Math.hypot(s.x - d.t.x, s.z - d.t.z), it = Math.hypot(s.x - d.t.innen_tuer.x, s.z - d.t.innen_tuer.z);
        if ((id === d.r.id ? it : au) > R.tuer_scharf) this.scharf[key] = true;
      }
      if (!this.blende && !aktion && !s.auto) for (const d of this.tueren) {
        const key = d.t.id + '@' + d.r.id; if (!this.scharf[key]) continue; const t = d.t;
        if (id !== d.r.id && Math.abs(s.y - t.aussen.y) < 3 && Math.hypot(s.x - t.x, s.z - t.z) < R.tuer_radius) { this.start(d, 'innen', s); break; }
        if (id === d.r.id && Math.hypot(s.x - t.innen_tuer.x, s.z - t.innen_tuer.z) < R.tuer_radius) { this.start(d, 'aussen', s); break; }
      }
      return aktion;
    }
    start(d, wohin, s) { const z = d.t[wohin]; this.blende = { tuer: d.t.id, raum: d.r.id, wohin, t: 0, gesetzt: false, start: { x: s.x, z: s.z }, ziel: { x: z.x, z: z.z, y: z.y, blick: z.blick } }; this.scharf[d.t.id + '@' + d.r.id] = false; }
    abbrechen() { this.blende = null; }                                             // Sprung, Laden eines Stands, Einsteigen: laufende Blende verwerfen (Tür bleibt bis zum Weggehen unscharf)
    zustand() {
      const r = this.zust.raum ? this.raumNach(this.zust.raum) : null, b = this.blende, R = this.REGELN;
      const wert = !b ? 0 : b.t < R.blende_ab ? b.t / R.blende_ab : Math.max(0, 1 - (b.t - R.blende_ab) / R.blende_auf);
      return { drinnen: !!r, raum: r ? r.id : null, name: r ? r.name : null, art: r ? r.art : null, ebene: this.zust.ebene, blende: wert, halte: b ? (b.gesetzt ? { x: b.ziel.x, z: b.ziel.z } : b.start) : null };
    }
    // ---------- Schnittstelle (Spielstand A11a, Polizei/Leute, Überfall A12b) ----------
    spielerDrinnen() { return !!this.zust.raum; }
    raum() { return this.zust.raum; }
    abonniere(fn) { this.abo.push(fn); return () => { this.abo = this.abo.filter(f => f !== fn); }; }
    stellflaechen(raum, zweck) { const r = this.raumNach(raum); if (!r) return []; return r.stellflaechen.filter(s => !zweck || s.zweck === zweck).map(s => JSON.parse(JSON.stringify(s))); }
    speichern() { const l = this.letzt; return this.zust.raum && l ? { v: 1, raum: this.zust.raum, x: l.x, z: l.z, y: l.y, blick: l.blick } : { v: 1, raum: null }; }
    laden(st) {
      if (!st || !st.raum) return null; const r = this.raumNach(st.raum); if (!r) return null;
      const ok = typeof st.x === 'number' && imPoly(st.x, st.z, r.umriss) && this.boden(st.x, st.z, st.y) !== null && Math.abs(this.boden(st.x, st.z, st.y) - st.y) < .05 && !this.blockiert(st.x, st.z, .38, st.y);
      if (ok) return { x: st.x, z: st.z, y: st.y, blick: st.blick || 0 };
      const a = r.tueren[0].aussen; return { x: a.x, z: a.z, y: a.y, blick: a.blick };   // kaputter Stand: vor die Tür
    }
    sichtFrei(ax, az, bx, bz, y) {
      for (const r of this.raeume) {
        if (r.art === 'schnitt') { const ia = imPoly(ax, az, r.umriss) && Math.abs(y - r.y0) < 5, ib = imPoly(bx, bz, r.umriss) && Math.abs(y - r.y0) < 5; if (ia !== ib) return false; }
        for (const k of r.w) if (y >= k.y0 && y <= k.y1 && schneidet(ax, az, bx, bz, k.p)) return false;
      }
      return true;
    }
    pruefsumme() { return JSON.stringify([this.zust, this.zaehler, this.blende ? [this.blende.tuer, this.blende.wohin, +this.blende.t.toFixed(6)] : 0]); }
  }
  // Treppe: Fuß a, Richtung d (Daten heißen a und d; a/b/c/d der Kästen sind belegt, darum hier umbenannt)
  function erstelle(daten, opt) {
    const d = JSON.parse(JSON.stringify(daten));
    for (const r of d.raeume) for (const t of r.treppen) { t.a_ = t.a; t.d_ = t.d; delete t.a; delete t.d; }
    return new Innen(d, opt);
  }
  const Innen_ = { REGELN, erstelle, Innen, imPoly };
  if (typeof module !== 'undefined' && module.exports) module.exports = Innen_; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Innen: Innen_ });
})(typeof window !== 'undefined' ? window : globalThis);
