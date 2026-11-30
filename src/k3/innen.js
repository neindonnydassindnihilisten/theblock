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
    nah_luft: 0.7,          // Lauf 3 (Befund 1): mindestens so weit über dem Auge (Scheitel 0,4 m darüber + 0,3 m), sonst wird nicht gehoben (Keller 2,3 m, Platte 2,6 m)
    nah_hyst: 0.2,          // Lauf 3 (Befund 2): ist sie gehoben, senkt sie sich erst ab nah_ab + nah_hyst wieder
    nah_zeit: 0.6,          // Lauf 3 (Befund 2): Übergang gehoben/ungehoben in so vielen Sekunden (kameraFolge), statt Sprung (bis 2 m Weg: höchstens 0,17 m je Bild bei 30 Bildern)
    kamera_nah: 0.34,       // Lauf 3: so weit bleibt jede Kamera drinnen (auch im Übergang) von harten Körpern und Emporen (Nahebene 0,3 m + Rand)
    nah_sprung: 1.0,        // Lauf 3 (Befund 1): springt der Kopf zwischen zwei Bildern weiter als das, beginnt die Folge neu
    nah_tempo: 4.0,         // Lauf 3 (Befund 2): so schnell (m/s) gleitet die gehobene Stellung, wenn sich Zurück oder Höhe ändern
    nah_ziel: 0.4,          // steht sie fast senkrecht über dem Kopf, schaut sie so weit vor die Figur
    naht_toleranz: 0.01,    // Lauf 3: eine Bodenplatte trägt bis 1 cm über ihren Rand (Nähte zwischen Platten, Befund 14)
    weg_rand: 0.005         // Lauf 3 (zweiter Prüfer, Befunde 2–4): Wege halten 5 mm mehr Abstand als der Motor; zwischen 1-cm-Schritten bleibt so der volle Abstand
  };

  function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function abst2(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); const ex = a[0] + t * dx - x, ez = a[1] + t * dz - z; return ex * ex + ez * ez; }
  function nahe(x, z, k, r) { if (x < k.a - r || x > k.c + r || z < k.b - r || z > k.d + r) return false; if (imPoly(x, z, k.p)) return true; for (let n = 0; n < k.p.length; n++) if (abst2(x, z, k.p[n], k.p[(n + 1) % k.p.length]) < r * r) return true; return false; }
  // AUSBAU-E Lauf 3 (Befund 14 des zweiten Prüfers N4a/N5): Bodenplatten stoßen auf Millimeter gerundet aneinander – zwischen zwei Platten blieb ein Keil unter 1 mm,
  // in dem boden() die Platte nicht fand (Fall von der Empore). Darum trägt eine Platte bis naht_toleranz über ihren Rand hinaus (Prüfung test/k3-innen-naehte.cjs).
  function imPolyT(x, z, P, e) { if (imPoly(x, z, P)) return true; for (let n = 0; n < P.length; n++) if (abst2(x, z, P[n], P[(n + 1) % P.length]) < e * e) return true; return false; }
  function kasten(o) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of o.p || o.umriss) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } o.a = a; o.b = b; o.c = c; o.d = d; return o; }
  function schneidet(ax, az, bx, bz, P) {    // Strecke a–b berührt das Vieleck P (Ende drin oder Kante gekreuzt)
    if (imPoly(ax, az, P) || imPoly(bx, bz, P)) return true;
    const kr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), A = [ax, az], B = [bx, bz];
    for (let i = 0; i < P.length; i++) { const C = P[i], D = P[(i + 1) % P.length]; if (kr(A, B, C) * kr(A, B, D) < 0 && kr(C, D, A) * kr(C, D, B) < 0) return true; }
    return false;
  }

  class Innen {
    constructor(daten, opt) {
      // AUSBAU-E Lauf 4: Körper der Kollision mit fester Form (gleiche Felder, gleiche Reihenfolge) – die Daten tragen je nach Art andere Felder (name, ebene, innen, aussen);
      // mit einer Form mehr wurde die Schleife in sperrt() mehrförmig und die Wege doppelt so langsam (gemessen: Kesselhaus → Sofa 205 → 380 ms)
      this.REGELN = Object.assign({}, REGELN, (opt && opt.regeln) || {});
      // hart: Wände und alles ab 1,6 m Höhe (auch jede Treppenwange: Stufe + 1 m ≥ 1,6 m) – Abstand wie an Wänden, sperrt die Kamera
      this.raeume = daten.raeume.map(r => {
        kasten(r); r.k = r.koerper.map(k => kasten({ p: k.p, y0: k.y0, y1: k.y1, art: k.art, aussen: !!k.aussen, hart: false })); r.w = r.k.filter(k => k.art === 'wand'); r.k.forEach(k => { k.hart = k.art === 'wand' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6); }); r.kw = r.k.filter(k => k.hart);
        r.oben = r.dach; r.boeden.forEach(kasten); r.treppen.forEach(kasten);
        // AUSBAU-E Lauf 4 (N6a): Böden „aussen“ (Podest der Außentreppe) tragen auch außerhalb des Umrisses, ohne dass man drinnen ist; Kasten der Kollision über alle Körper
        r.aussen = r.boeden.filter(b => b.aussen); r.ka = Math.min(r.a, ...r.k.map(k => k.a)); r.kb = Math.min(r.b, ...r.k.map(k => k.b)); r.kc = Math.max(r.c, ...r.k.map(k => k.c)); r.kd = Math.max(r.d, ...r.k.map(k => k.d));
        return r; });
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
      const G = this.REGELN.boden_greift, E = this.REGELN.naht_toleranz;
      for (const r of this.raeume) {
        if (x < r.a || x > r.c || z < r.b || z > r.d || !imPoly(x, z, r.umriss)) {
          // AUSBAU-E Lauf 4 (N6a): draußen tragen nur die Böden „aussen“ (Podest), und nur, wer schon oben ist (wie die Platten drinnen)
          // und nur bis 1,5 m darüber (zweiter Prüfer N6a, Befund 4: sonst fiele, wer auf dem oberen Podest stünde, auf dieses – der Boden der Welt kennt die Podeste nicht)
          if (ref === undefined || !r.aussen.length) continue; let ba = null;
          for (const b of r.aussen) if (ref >= b.y - G && ref <= b.y + G && (ba === null || b.y > ba) && x >= b.a - E && x <= b.c + E && z >= b.b - E && z <= b.d + E && imPolyT(x, z, b.p, E)) ba = b.y;
          if (ba !== null) return ba; continue; }      // Umriss ohne Toleranz (sonst trüge die Türöffnung 1 cm ins Leere, V3)
        if (ref === undefined) { if (r.art === 'nahtlos') return r.y0; continue; }        // ohne Bezug (Autos, Flug): nur der Boden unten eines nahtlosen Raums
        let best = null;
        for (const b of r.boeden) if (ref >= b.y - G && (best === null || b.y > best) && x >= b.a - E && x <= b.c + E && z >= b.b - E && z <= b.d + E && imPolyT(x, z, b.p, E)) best = b.y;
        for (const t of r.treppen) { if (x < t.a - E || x > t.c + E || z < t.b - E || z > t.d + E || !imPolyT(x, z, t.p, E)) continue;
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
        if (x < q.ka - r - 1 || x > q.kc + r + 1 || z < q.kb - r - 1 || z > q.kd + r + 1) continue;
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
    // Kamera an der Wand (N4a, neu gefasst in Lauf 3 nach den Befunden 1, 3, 6 des zweiten Prüfers): eye und kopf als [x, y, z] (wie im Motor; weg() nimmt [x, z, y]),
    // r = Blickrichtung der Schulterkamera; drinnen und zu nah → { eye, ziel } (Ziel der gehobenen Kamera, ohne Übergang), sonst null (Kamera wie vorher)
    kameraNah(eye, kopf, r, ab) {
      if (!this.zust.raum) return null; const R = this.REGELN;
      if (Math.hypot(eye[0] - kopf[0], eye[2] - kopf[2]) >= (ab || R.nah_ab)) return null;
      const ll = Math.hypot(r[0], r[2]) || 1, bx = -r[0] / ll, bz = -r[2] / ll; let t = 0;
      for (let s = .05; s <= R.nah_zurueck + 1e-9; s += .05) { if (this.blockiert(kopf[0] + bx * s, kopf[2] + bz * s, 0.22)) break; t = s; }
      const x = kopf[0] + bx * t, z = kopf[2] + bz * t, fuss = this.letzt ? this.letzt.y : kopf[1] - 1.6, a = this.raumNach(this.zust.raum);
      // Decke: Decke des Raums und Dach der Hülle über (x, z); Emporen zählen nicht als Decke, sondern als Körper mit Abstand im Raum (Befund 3: oben an der Treppe
      // galt die Empore daneben als Decke, die Kamera blieb am Kopf)
      let oben = kopf[1] + R.nah_hoch; if (a.decke) oben = Math.min(oben, a.decke.y0 - R.kamera_decke); if (a.huelle) for (const h of a.huelle) if (imPoly(x, z, h.p) && h.oben > kopf[1]) oben = Math.min(oben, h.oben - R.kamera_decke);
      const kw = R.kamera_wand - .04, platten = a.boeden.filter(b => b.ebene > 0), dk = a.empore_dicke || 0;
      const inPlatte = (px, pz, py) => platten.some(b => py >= b.y - dk - .02 && py <= b.y + .02 && px >= b.a && px <= b.c && pz >= b.b && pz <= b.d && imPoly(px, pz, b.p));
      const plattenFern = (px, pz, py) => platten.every(b => { const dy = py > b.y ? py - b.y : py < b.y - dk ? b.y - dk - py : 0; if (dy >= kw) return true; return !nahe(px, pz, b, Math.sqrt(kw * kw - dy * dy)); });
      // Sicht: Schritt höchstens 6 cm (die Empore ist 0,2 m dick; K5 fand, dass 10 Schritte sie überspringen)
      const sicht = (yy, ty) => { const n = Math.max(10, Math.ceil(Math.hypot(kopf[0] - x, ty - yy, kopf[2] - z) / .06)); for (let i = 1; i < n; i++) { const q = i / n, px = x + (kopf[0] - x) * q, pz = z + (kopf[2] - z) * q, py = yy + (ty - yy) * q; if (inPlatte(px, pz, py) || a.kw.some(k => py >= k.y0 && py <= k.y1 && px >= k.a && px <= k.c && pz >= k.b && pz <= k.d && imPoly(px, pz, k.p))) return false; } return true; };
      // Abstand zu harten Körpern im Raum (Lauf 3: auch über einer Wand, die unter der Kamera endet – die Nahebene reicht nach unten)
      const koerperFern = (px, pz, py) => a.kw.every(k => { const dy = py > k.y1 ? py - k.y1 : py < k.y0 ? k.y0 - py : 0; if (dy >= kw) return true; return !nahe(px, pz, k, Math.sqrt(kw * kw - dy * dy)); });
      const frei = yy => koerperFern(x, z, yy) && plattenFern(x, z, yy) && sicht(yy, kopf[1]) && sicht(yy, fuss + 1.3);
      let y = oben, ok = false; for (; y >= kopf[1] + R.nah_luft - 1e-9; y -= .05) if (frei(y)) { ok = true; break; }
      if (!ok) return null;          // zu niedrig (Keller, Platte) oder unter einem Türsturz: Kamera bleibt wie vorher
      // Ziel: die Mitte der Figur (1,3 m über dem Fuß); steht die Kamera fast senkrecht darüber, ein Stück davor (sonst kippt die Blickrichtung)
      const vor = t < .15 ? R.nah_ziel : 0;
      return { eye: [x, y, z], ziel: [kopf[0] - bx * vor, fuss + 1.3, kopf[2] - bz * vor] };
    }
    // Lauf 3 (Befund 2): Übergang in der Zeit – der Motor ruft das jedes Bild; eye/ziel = Kamera des Motors, dt in Sekunden. Rückgabe { eye, ziel } oder null (unverändert).
    kameraFolge(eye, ziel, kopf, r, dt) {
      const R = this.REGELN, F = this.folge || (this.folge = { w: 0, off: null, raum: null, kopf: null });
      // Lauf 3 (zweiter Prüfer, Befund 1): neu anfangen draußen, in einem anderen Raum und nach einem Sprung des Kopfes (Sprungpunkt, Spielstand, Blende) – sonst hängt die alte Stellung
      const sprung = !F.kopf || Math.hypot(kopf[0] - F.kopf[0], kopf[1] - F.kopf[1], kopf[2] - F.kopf[2]) > R.nah_sprung;
      if (!this.zust.raum || F.raum !== this.zust.raum || sprung) { F.w = 0; F.off = null; } F.raum = this.zust.raum; F.kopf = kopf.slice();
      if (!this.zust.raum) return null;
      const n = this.kameraNah(eye, kopf, r, F.w > 0 ? R.nah_ab + R.nah_hyst : R.nah_ab);
      const st = Math.max(0, Math.min(.25, dt || 0));
      if (n) { const soll = { eye: n.eye.map((v, i) => v - kopf[i]), ziel: n.ziel.map((v, i) => v - kopf[i]) };
        // die gehobene Stellung selbst gleitet (höchstens nah_tempo m/s), statt mit jedem Schritt von Zurück und Höhe zu springen; liegt der Zwischenstand an einer Wand: gleich ans Ziel
        if (!F.off) F.off = soll; else for (const q of ['eye', 'ziel']) { const d = soll[q].map((v, i) => v - F.off[q][i]), l = Math.hypot(...d), m = R.nah_tempo * st; F.off[q] = l <= m ? soll[q] : F.off[q].map((v, i) => v + d[i] * m / l); }
        if (this.blockiert(F.off.eye[0] + kopf[0], F.off.eye[2] + kopf[2], 0.22)) F.off = soll; }
      F.w = Math.max(0, Math.min(1, F.w + (n ? 1 : -1) * st / R.nah_zeit));
      if (F.w <= 0 || !F.off) { F.w = 0; return null; }
      const L = { eye: F.off.eye.map((v, i) => v + kopf[i]), ziel: F.off.ziel.map((v, i) => v + kopf[i]) };
      // beim Senken mitgeführt: liegt die alte Stellung jetzt an einer Wand oder Empore, sofort zurück (lieber ein Sprung als eine Kamera in der Wand)
      if (!n && this.blockiert(L.eye[0], L.eye[2], 0.22)) { F.w = 0; return null; }
      const s = F.w * F.w * (3 - 2 * F.w), mix = (A, B) => A.map((v, i) => v + (B[i] - v) * s), out = { eye: mix(eye, L.eye), ziel: mix(ziel, L.ziel) };
      // der Zwischenweg darf nicht an einer Stütze, Wand oder Empore vorbei schrammen und nicht aus dem Raum oder hinter eine Wand geraten: dann gleich ganz gehoben (wenn frei) oder unverändert
      if (!this.kameraFern(out.eye) || !this.kameraSieht(out.eye, kopf)) { if (n && this.kameraFern(L.eye) && this.kameraSieht(L.eye, kopf)) { F.w = 1; return L; } F.w = 0; return null; }
      return out;
    }
    // Kamera im Umriss des Raums und keine Wand, kein harter Körper und keine Empore zwischen ihr und dem Kopf (Lauf 3, Befund 1)
    kameraSieht(e, kopf) {
      const a = this.zust.raum ? this.raumNach(this.zust.raum) : null; if (!a) return true; if (!imPoly(e[0], e[2], a.umriss)) return false; const dk = a.empore_dicke || 0;
      const n = Math.max(10, Math.ceil(Math.hypot(kopf[0] - e[0], kopf[1] - e[1], kopf[2] - e[2]) / .06));
      for (let i = 1; i < n; i++) { const q = i / n, px = e[0] + (kopf[0] - e[0]) * q, pz = e[2] + (kopf[2] - e[2]) * q, py = e[1] + (kopf[1] - e[1]) * q;
        if (a.kw.some(k => py >= k.y0 && py <= k.y1 && px >= k.a && px <= k.c && pz >= k.b && pz <= k.d && imPoly(px, pz, k.p))) return false;
        if (a.boeden.some(b => b.ebene > 0 && py >= b.y - dk - .02 && py <= b.y + .02 && imPoly(px, pz, b.p))) return false; }
      return true;
    }
    // Abstand eines Kamerapunkts [x, y, z] im Raum zu harten Körpern und Emporen (3D) mindestens kamera_nah (Nahebene des Motors 0,3 m)
    kameraFern(e) {
      const a = this.zust.raum ? this.raumNach(this.zust.raum) : null; if (!a) return true; const d = this.REGELN.kamera_nah, dk = a.empore_dicke || 0;
      const fern = (k, y0, y1) => { const dy = e[1] > y1 ? e[1] - y1 : e[1] < y0 ? y0 - e[1] : 0; return dy >= d || !nahe(e[0], e[2], k, Math.sqrt(d * d - dy * dy)); };
      return a.kw.every(k => fern(k, k.y0, k.y1)) && a.boeden.every(b => !(b.ebene > 0) || fern(b, b.y - dk, b.y));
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
    abbrechen() { this.blende = null; this.folge = null; }                                             // Sprung, Laden eines Stands, Einsteigen: laufende Blende verwerfen (Tür bleibt bis zum Weggehen unscharf)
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
    // ---------- AUSBAU-E Nachtarbeit N5: Wege drinnen (für Leute, Personal, Kunden, Wachen, Polizei – Spur A/C); in Lauf 3 neu gebaut (Befunde 4, 12–15 des zweiten Prüfers) ----------
    // Netz je Raum, beim ersten Weg einmal gebaut: Raster 0,1 m; je Zelle die Böden (Platten und Treppe wie boden(), höchstens 3 übereinander) und je Boden der Spielraum zur
    // Kollision (Abstand zum nächsten Körper auf dieser Höhe minus Radius 0,38 bzw. 0,58 an harten Körpern, plus weg_rand; < 0 = gesperrt). Dazu (Lauf 3, zweiter Prüfer)
    // stark zusammenhängende Teile und wer wen erreicht – ein unerreichbares Ziel gibt sofort null, auch hinter einem Absatz, den man nur hinunter kann.
    // Gegangen wird nach den Regeln des Motors (Stufe hinauf 0,6, hinunter 1,5); A* mit acht Nachbarn, danach geglättet.
    _netz(r) {
      this._netze = this._netze || {}; if (this._netze[r.id]) return this._netze[r.id];
      const R = this.REGELN, h = .1, RF = .38 + R.weg_rand, G = R.boden_greift, E = R.naht_toleranz, SPM = .25;
      const x0 = r.a - .3, z0 = r.b - .3, nx = Math.ceil((r.c - r.a + .6) / h) + 1, nz = Math.ceil((r.d - r.b + .6) / h) + 1, N = nx * nz;
      const umr = new Int8Array(N), X = i => x0 + i * h, Z = j => z0 + j * h, imR = c => { if (!umr[c]) umr[c] = imPoly(X(Math.floor(c / nz)), Z(c % nz), r.umriss) ? 1 : 2; return umr[c] === 1; };
      const traeger = [...r.boeden.map(b => ({ k: b, y: () => b.y })), ...r.treppen.map(t => ({ k: t, y: (x, z) => { const s = Math.max(0, Math.min(t.l, (x - t.a_[0]) * t.d_[0] + (z - t.a_[1]) * t.d_[1])); return t.y0 + (t.y1 - t.y0) * s / t.l; } }))];
      // Böden je Zelle: erst alle sammeln, dann so viele Plätze je Zelle, wie die Zelle mit den meisten braucht (Lauf 3, Befund 8: vorher höchstens 3, der vierte fiel stumm weg)
      const liste = new Map();
      for (const T of traeger) { const k = T.k;
        for (let i = Math.max(0, Math.floor((k.a - E - x0) / h)); i <= Math.min(nx - 1, Math.ceil((k.c + E - x0) / h)); i++) for (let j = Math.max(0, Math.floor((k.b - E - z0) / h)); j <= Math.min(nz - 1, Math.ceil((k.d + E - z0) / h)); j++) {
          const c = i * nz + j, x = X(i), z = Z(j); if (!imR(c) || !imPolyT(x, z, k.p, E)) continue; const y = T.y(x, z), L = liste.get(c) || [];
          if (!L.some(v => Math.abs(v - y) < .005)) L.push(y); liste.set(c, L); } }
      let KM = 1; for (const L of liste.values()) KM = Math.max(KM, L.length);
      const anz = new Uint8Array(N), hy = new Float32Array(N * KM), sp = new Float32Array(N * KM).fill(SPM);
      for (const [c, L] of liste) { L.sort((a, b) => a - b); anz[c] = L.length; L.forEach((y, q) => { hy[c * KM + q] = y; }); }      // aufsteigend
      for (const k of r.k) { const rr = k.hart ? RF + R.wand_plus : RF, w = rr + SPM;
        for (let i = Math.max(0, Math.floor((k.a - w - x0) / h)); i <= Math.min(nx - 1, Math.ceil((k.c + w - x0) / h)); i++) for (let j = Math.max(0, Math.floor((k.b - w - z0) / h)); j <= Math.min(nz - 1, Math.ceil((k.d + w - z0) / h)); j++) {
          const c = i * nz + j; let d = null;
          for (let q = 0; q < anz[c]; q++) { const y = hy[c * KM + q]; if (k.y1 < y + .35 || k.y0 > y + 2) continue;
            if (d === null) { const x = X(i), z = Z(j); if (imPoly(x, z, k.p)) d = -rr; else { let m = 1e9; for (let n = 0; n < k.p.length; n++) m = Math.min(m, abst2(x, z, k.p[n], k.p[(n + 1) % k.p.length])); d = Math.sqrt(m) - rr; } }
            if (d < sp[c * KM + q]) sp[c * KM + q] = d; } } }
      const sperrt = (x, z, y) => { for (const k of r.k) { if (k.y1 < y + .35 || k.y0 > y + 2) continue; if (nahe(x, z, k, k.hart ? RF + R.wand_plus : RF)) return true; } return false; };
      const idx = (c, ref) => { let k = -1; for (let q = 0; q < anz[c]; q++) if (hy[c * KM + q] <= ref + G) k = q; return k; };
      // Schritt von Knoten u (Zelle c, Boden q) zur Nachbarzelle c2: Boden wie boden() von der Höhe aus, Stufe, Spielraum; Mitte der Kante nur prüfen, wenn der Spielraum knapp ist
      const schritt = (c, q, c2, L) => { const y = hy[c * KM + q], q2 = idx(c2, y); if (q2 < 0) return -1; const y2 = hy[c2 * KM + q2]; if (y2 > y + .6 || y2 < y - 1.5 || sp[c2 * KM + q2] < 0) return -1;
        // zwischen den Enden: der Abstand ändert sich höchstens so schnell wie der Weg – reicht der Spielraum beider Enden zusammen nicht für die Kante, wird sie in 1-cm-Schritten
        // abgetastet (Lauf 3, Befund 2: vorher nur die Mitte und nur, wenn beide Enden knapp waren – die Ecke einer Trennwand lag dazwischen)
        if (sp[c * KM + q] + sp[c2 * KM + q2] < L + 1e-6) { const i = Math.floor(c / nz), j = c % nz, i2 = Math.floor(c2 / nz), j2 = c2 % nz, n = Math.ceil(L / .01);
          for (let k = 1; k < n; k++) if (sperrt(X(i) + (X(i2) - X(i)) * k / n, Z(j) + (Z(j2) - Z(j)) * k / n, y)) return -1; }
        return q2; };
      // Stark zusammenhängende Teile (Tarjan, ohne Rekursion) und wer wen erreicht (Lauf 3, Befund 5: vorher genügte eine Richtung – ein Absatz, den man nur hinunter kann,
      // verband zwei Teile, und ein Ziel oben wurde ganz durchsucht). Tarjan gibt die Teile so aus, dass jeder nach allen kommt, die er erreicht.
      const D8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]], NN = N * KM;
      // Nachbar in Richtung d (0..7) oder -1; der Stapel trägt nur Knoten und Richtung (Lauf 3, Nachprüfer: vorher je Rahmen ein Feld der Nachbarn – bis 134 MB in der Lagerhalle)
      const nb = (u, d) => { const c = Math.floor(u / KM), q = u % KM, a = Math.floor(c / nz) + D8[d][0], b = c % nz + D8[d][1]; if (a < 0 || b < 0 || a >= nx || b >= nz) return -1;
        const c2 = a * nz + b, q2 = schritt(c, q, c2, D8[d][0] && D8[d][1] ? h * Math.SQRT2 : h); return q2 >= 0 ? c2 * KM + q2 : -1; };
      const ix = new Int32Array(NN).fill(-1), lo = new Int32Array(NN), auf = new Uint8Array(NN), teil = new Int32Array(NN).fill(-1), FU = new Int32Array(NN), FD = new Uint8Array(NN), S = new Int32Array(NN), erreicht = [];
      let zaehl = 0, nt = 0, ns = 0;
      for (let u0 = 0; u0 < NN; u0++) { if (ix[u0] >= 0 || (u0 % KM) >= anz[Math.floor(u0 / KM)] || sp[u0] < 0) continue;
        let nf = 0; FU[nf] = u0; FD[nf++] = 0; ix[u0] = lo[u0] = zaehl++; S[ns++] = u0; auf[u0] = 1;
        while (nf) { const u = FU[nf - 1];
          if (FD[nf - 1] < 8) { const v = nb(u, FD[nf - 1]++); if (v < 0) continue; if (ix[v] < 0) { ix[v] = lo[v] = zaehl++; S[ns++] = v; auf[v] = 1; FU[nf] = v; FD[nf++] = 0; } else if (auf[v] && ix[v] < lo[u]) lo[u] = ix[v]; continue; }
          nf--; if (nf) { const p = FU[nf - 1]; if (lo[u] < lo[p]) lo[p] = lo[u]; }
          if (lo[u] === ix[u]) { let w; do { w = S[--ns]; auf[w] = 0; teil[w] = nt; } while (w !== u); erreicht.push(new Set([nt])); nt++; } } }
      for (let u = 0; u < NN; u++) { if (teil[u] < 0) continue; for (let d = 0; d < 8; d++) { const v = nb(u, d); if (v >= 0 && teil[v] !== teil[u]) erreicht[teil[u]].add(teil[v]); } }
      for (let t = 0; t < nt; t++) for (const v of [...erreicht[t]]) if (v !== t) for (const w of erreicht[v]) erreicht[t].add(w);     // in Ausgabe-Reihenfolge: v < t ist fertig
      return (this._netze[r.id] = { h, KM, x0, z0, nx, nz, N, anz, hy, sp, teil, erreicht, X, Z, idx, schritt, sperrt, D8 });
    }
    // weg(raum, von [x, z, y], nach [x, z, y?], opt) → Punkte [x, z, y] oder null. opt.flaeche = Vieleck: Ziel ist ein Punkt darin (geht keiner, höchstens 0,7 m davor);
    // opt.zugang = true: Ziel ist der Platz an diesem Vieleck (Möbel), höchstens 0,7 m daneben. Ohne Fläche: der Punkt selbst, sonst der nächste freie höchstens 1,5 m daneben.
    // Ohne Höhe am Ziel: der Boden dort, von der Höhe des Starts aus. Start in einem Körper: der nächste freie Punkt höchstens 0,6 m daneben.
    weg(raumId, von, nach, opt) {
      const r = this.raumNach(raumId); if (!r || !von || !nach || ![von[0], von[1], nach[0], nach[1]].every(Number.isFinite)) return null;
      const N = this._netz(r), { h, KM, x0, z0, nx, nz, anz, hy, sp, teil, erreicht, X, Z, idx, schritt, sperrt, D8 } = N, R = this.REGELN;
      const fl = opt && opt.flaeche, zug = !!(opt && opt.zugang);
      const y0 = this.boden(von[0], von[1], Number.isFinite(von[2]) ? von[2] : r.y0); if (y0 === null) return null;
      const ny = Number.isFinite(nach[2]) ? nach[2] : (this.boden(nach[0], nach[1], y0) ?? y0);
      const knoten = (x, z, y, rad) => { let best = -1, bd = 1e9; const i0 = Math.round((x - x0) / h), j0 = Math.round((z - z0) / h), n = Math.ceil(rad / h);
        for (let i = Math.max(0, i0 - n); i <= Math.min(nx - 1, i0 + n); i++) for (let j = Math.max(0, j0 - n); j <= Math.min(nz - 1, j0 + n); j++) { const c = i * nz + j, d = Math.hypot(X(i) - x, Z(j) - z); if (d > rad + 1e-9 || d >= bd) continue;
          const q = idx(c, y); if (q < 0 || sp[c * KM + q] < 0 || Math.abs(hy[c * KM + q] - y) > .3) continue; best = c * KM + q; bd = d; } return best; };
      // Start
      // gerade Stücke wie der Motor (Kollision auf der aktuellen Höhe, Boden wie boden()), in 1-cm-Schritten mit weg_rand Zugabe – dazwischen bleibt der volle Abstand (Lauf 3, Befund 4)
      const strecke = (A, B) => { let y = A[2]; const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.ceil(L / .01));
        for (let k = 1; k <= n; k++) { const x = A[0] + (B[0] - A[0]) * k / n, z = A[1] + (B[1] - A[1]) * k / n; if (sperrt(x, z, y)) return null; const b = this.boden(x, z, y); if (b === null || b > y + .6 || b < y - 1.5) return null; y = b; } return y; };
      let s0 = -1, vonDabei = false;
      if (!sperrt(von[0], von[1], y0)) { s0 = knoten(von[0], von[1], y0, .15); if (s0 >= 0) { const c = Math.floor(s0 / KM), yy = strecke([von[0], von[1], y0], [X(Math.floor(c / nz)), Z(c % nz)]); vonDabei = yy !== null && Math.abs(yy - hy[s0]) < .02; } }
      if (!vonDabei) s0 = knoten(von[0], von[1], y0, .6); if (s0 < 0) return null;
      // Ziele (vorab: Zellen, die als Ziel gelten; keine → null)
      const ziel = new Set(), I = erreicht[teil[s0]], dist = (x, z) => fl ? (imPoly(x, z, fl) ? 0 : Math.sqrt(Math.min(...fl.map((p, i) => abst2(x, z, p, fl[(i + 1) % fl.length]))))) : Math.hypot(x - nach[0], z - nach[1]);
      { let xa = nach[0], xb = nach[0], za = nach[1], zb = nach[1]; if (fl) for (const p of fl) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); za = Math.min(za, p[1]); zb = Math.max(zb, p[1]); }
        const rand = fl ? .7 : 1.5, kand = [];
        for (let i = Math.max(0, Math.floor((xa - rand - x0) / h)); i <= Math.min(nx - 1, Math.ceil((xb + rand - x0) / h)); i++) for (let j = Math.max(0, Math.floor((za - rand - z0) / h)); j <= Math.min(nz - 1, Math.ceil((zb + rand - z0) / h)); j++) {
          const c = i * nz + j; for (let q = 0; q < anz[c]; q++) { const u = c * KM + q; if (sp[u] < 0 || teil[u] < 0 || !I.has(teil[u]) || Math.abs(hy[u] - ny) >= .6) continue; const d = dist(X(i), Z(j)); if (d <= rand) kand.push([d, u]); } }
        if (!kand.length) return null;
        if (fl && !zug) { const drin = kand.filter(k => k[0] === 0); (drin.length ? drin : kand).forEach(k => ziel.add(k[1])); }      // Fläche: hinein, wenn es geht (Befund 4)
        else if (fl) kand.forEach(k => ziel.add(k[1]));
        else { const m = Math.min(...kand.map(k => k[0])), g = Math.max(m, h * .75); kand.filter(k => k[0] <= g + 1e-9).forEach(k => ziel.add(k[1])); } }   // Punkt: er selbst oder die nächsten freien
      // A* (Kosten: Länge in 3D; Schätzung: gerader Abstand zum Rechteck um alle Zielpunkte – nie zu groß, also kürzester Weg auf dem Raster)
      let ga = 1e9, gb = -1e9, gc = 1e9, gd = -1e9; for (const u of ziel) { const c = Math.floor(u / KM), x = X(Math.floor(c / nz)), z = Z(c % nz); ga = Math.min(ga, x); gb = Math.max(gb, x); gc = Math.min(gc, z); gd = Math.max(gd, z); }
      const hz = u => { const c = Math.floor(u / KM), x = X(Math.floor(c / nz)), z = Z(c % nz); return Math.hypot(Math.max(0, ga - x, x - gb), Math.max(0, gc - z, z - gd)); };
      const g = new Map(), vor = new Map(), zu = new Set(), H = [];
      const push = (f, u) => { H.push([f, u]); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
      const pop = () => { const top = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return top; };
      g.set(s0, 0); push(hz(s0), s0); let end = -1;
      while (H.length) { const [, u] = pop(); if (zu.has(u)) continue; zu.add(u); if (ziel.has(u)) { end = u; break; }
        const c = Math.floor(u / KM), q = u % KM, i = Math.floor(c / nz), j = c % nz, gu = g.get(u), y = hy[u];
        for (const [di, dj] of D8) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const c2 = a * nz + b, L = di && dj ? h * Math.SQRT2 : h, q2 = schritt(c, q, c2, L); if (q2 < 0) continue;
          const v = c2 * KM + q2; if (zu.has(v)) continue; const gv = gu + Math.hypot(L, hy[v] - y); if (g.has(v) && g.get(v) <= gv) continue; g.set(v, gv); vor.set(v, u); push(gv + hz(v), v); } }
      if (end < 0) return null;
      const roh = []; for (let u = end; u !== undefined; u = vor.get(u)) { const c = Math.floor(u / KM); roh.push([X(Math.floor(c / nz)), Z(c % nz), hy[u]]); } roh.reverse();
      if (vonDabei) roh.unshift([von[0], von[1], y0]);
      // genau ans Ziel, wenn erreichbar (Punkt; bei einer Fläche ihre Mitte, wenn sie darin liegt)
      const last = roh[roh.length - 1], zp = fl ? (zug ? null : nach) : nach;
      if (zp && (!fl || imPoly(zp[0], zp[1], fl)) && Math.hypot(last[0] - zp[0], last[1] - zp[1]) > 1e-6) { const yz = strecke(last, [zp[0], zp[1]]); if (yz !== null && Math.abs(yz - ny) < .6 && !sperrt(zp[0], zp[1], yz)) roh.push([zp[0], zp[1], yz]); }
      const out = [roh[0]]; let i = 0;
      while (i < roh.length - 1) { let j = Math.min(roh.length - 1, i + 60); for (; j > i + 1; j--) { const yy = strecke(roh[i], roh[j]); if (yy !== null && Math.abs(yy - roh[j][2]) < .02) break; } out.push(roh[j]); i = j; }
      return out;          // ungerundet (Lauf 3, Befund 3: Runden auf mm machte geprüfte Stücke ungültig)
    }
    // wegZu(raum, zweck, von, opt) → { id, weg } zur nächsten Stellfläche dieses Zwecks (kürzester Weg); opt.belegt = Ids, die übersprungen werden (Befund 13)
    wegZu(raumId, zweck, von, opt) {
      const r = this.raumNach(raumId); if (!r) return null; let best = null; const belegt = new Set((opt && opt.belegt) || []);
      for (const s of r.stellflaechen) { if (s.zweck !== zweck || belegt.has(s.id)) continue; const m = s.p.reduce((q, p) => [q[0] + p[0] / s.p.length, q[1] + p[1] / s.p.length], [0, 0]), e = r.ebenen.find(q => q.n === s.ebene) || r.ebenen[0];
        const mb = (s.auf || s.in || s.unter) ? r.koerper.find(k => k.art === 'moebel' && k.name === (s.auf || s.in || s.unter) && imPoly(m[0], m[1], k.p)) : null;     // Zugang: an das Möbel heran
        const w = this.weg(raumId, von, [m[0], m[1], e.y], mb ? { flaeche: mb.p, zugang: true } : { flaeche: s.p }); if (!w) continue;
        const L = w.reduce((a, p, i) => i ? a + Math.hypot(p[0] - w[i - 1][0], p[1] - w[i - 1][1], p[2] - w[i - 1][2]) : 0, 0); if (!best || L < best.L - 1e-9) best = { id: s.id, weg: w, L }; }
      return best ? { id: best.id, weg: best.weg } : null;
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
