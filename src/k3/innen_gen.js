// THE BLOCK – Strang H, H1: Raum-Erzeuger nahtlos (Auftrag 2026-12-09-0548-h1; Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md, Abschnitt H1).
// Aus den Hausdaten des Spiels (Körper mit Fassaden-Raster, wie window.__raster.koerper bzw. art/karte3/h-innen/soll.json) entsteht je Körper fest aus
// seiner Nummer: Öffnungen an den Achsen des Rasters (Türen, Fenster), Treppenhaus hinter der Haustür (zweiläufig mit Zwischenpodest), Geschosse aus der
// Hausform, Wohnungen je Geschoss links und rechts vom Treppenhaus, Zimmer mit Innenwänden an den Pfeilern der Fassade, Türen dazwischen.
// Abfragen wie innen.js: boden(nr, x, z, y), frei(nr, x, z, y, r), strahl(nr, a, b) (Glas zählt als offen). Kein Zufall, keine Uhr: gleiche Daten, gleiches Haus.
// Der Erzeuger ändert den Motor nie; der Motor fragt (Einbau im Umkreis: H1c). Läuft in Node und im Browser.
(function (wurzel) {
  'use strict';
  // Maße (Herkunft in docs/plan/wahlen-h.md WH11–WH16): Stufe 0,18 m, Auftritt 0,26 m, Lauf 1,25 m, Auge 0,2 m, Vorplatz 1,6 m, Zwischenpodest 1,3 m
  const M = { steig: 0.18, auftritt: 0.26, lauf: 1.25, laufSchmal: 1.05, auge: 0.2, vor: 1.6, podest: 1.3, wand: 0.1, tuerI: 1.2, tuerIH: 2.1, stufe: 0.45,
    zimmer: { altbau: 4.6, kern: 4.2, platte: 3.6, mitte: 4.2, einfach: 4.0, hinterhaus: 4.0, halle: 9, schuppen: 9 }, zimmerMin: 2.4, tiefeTeilen: 7.5, randOeff: 1.0, wohnMin: 26, seiteMax: 150, wohnMax: 140, restMin: 30,
    wohnZiel: { altbau: 95, kern: 80, mitte: 80, platte: 62, einfach: 70, hinterhaus: 75 } };

  // ---------- kleine Geometrie ----------
  const drin = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const abst = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1e-12; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
    const ex = x - a[0] - t * dx, ez = z - a[1] - t * dz; return Math.sqrt(ex * ex + ez * ez); };   // Lauf H 13 (Zeit): sqrt statt Math.hypot (Math.hypot ist in V8 langsam; gleicher Wert bis auf die letzte Stelle)
  const randAbst = (P, x, z) => { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, abst(x, z, P[i], P[(i + 1) % P.length])); return m; };
  const schnitt = (p, q, a, b) => { const rx = q[0] - p[0], rz = q[1] - p[1], sx = b[0] - a[0], sz = b[1] - a[1], d = rx * sz - rz * sx; if (Math.abs(d) < 1e-12) return null;
    const t = ((a[0] - p[0]) * sz - (a[1] - p[1]) * sx) / d, u = ((a[0] - p[0]) * rz - (a[1] - p[1]) * rx) / d; return (t >= 0 && t <= 1 && u >= 0 && u <= 1) ? t : null; };
  const flaeche = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s / 2); };
  const wandRicht = (P, i, c) => { const A = P[i], B = P[(i + 1) % P.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
    let n = [-d[1], d[0]]; const m = c || [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!drin(P, m[0] + n[0] * 0.2, m[1] + n[1] * 0.2)) n = [d[1], -d[0]]; return { A, B, l, d, n }; };
  const r3 = v => Math.round(v * 1000) / 1000;
  // Rahmen: u längs der Wand (d), v ins Haus (n), Ursprung o
  const rahmen = (o, d, n) => ({ o, d, n, w: (u, v) => [r3(o[0] + d[0] * u + n[0] * v), r3(o[1] + d[1] * u + n[1] * v)],
    l: (x, z) => [(x - o[0]) * d[0] + (z - o[1]) * d[1], (x - o[0]) * n[0] + (z - o[1]) * n[1]] });
  // Vieleck (lokal) an einem achsparallelen Rechteck schneiden (Sutherland–Hodgman)
  function kappe(L, u0, u1, v0, v1) {
    let out = L; const kanten = [[p => p[0] >= u0, (a, b) => (u0 - a[0]) / (b[0] - a[0])], [p => p[0] <= u1, (a, b) => (u1 - a[0]) / (b[0] - a[0])],
      [p => p[1] >= v0, (a, b) => (v0 - a[1]) / (b[1] - a[1])], [p => p[1] <= v1, (a, b) => (v1 - a[1]) / (b[1] - a[1])]];
    for (const [innen, t] of kanten) { const inp = out; out = []; if (!inp.length) break;
      for (let i = 0; i < inp.length; i++) { const a = inp[i], b = inp[(i + 1) % inp.length], ia = innen(a), ib = innen(b);
        if (ia) out.push(a); if (ia !== ib) { const s = t(a, b); out.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]); } } }
    return out; }
  // Strecke A→B auf das Innere von P beschränken: Liste [t0, t1]
  function innenTeile(P, A, B) { const ts = [0, 1]; for (let i = 0; i < P.length; i++) { const t = schnitt(A, B, P[i], P[(i + 1) % P.length]); if (t !== null) ts.push(t); }
    ts.sort((a, b) => a - b); const out = [];
    for (let i = 0; i + 1 < ts.length; i++) { const a = ts[i], b = ts[i + 1]; if (b - a < 1e-6) continue; const m = (a + b) / 2;
      if (drin(P, A[0] + (B[0] - A[0]) * m, A[1] + (B[1] - A[1]) * m)) { if (out.length && Math.abs(out[out.length - 1][1] - a) < 1e-6) out[out.length - 1][1] = b; else out.push([a, b]); } }
    return out; }

  function erstelle(S, mut) {
    mut = mut || '';
    const idx = {}, gesch = {}; for (const h of S.haeuser) { idx[h.nr] = h; (gesch[h.haus] = gesch[h.haus] || []).push(h); }
    const cache = {}, zugCache = {}, vorbau = {};   // vorbau (Lauf H 15, Zeit): Probebau der Prüfung WH70, gilt nur mit dem endgültigen Zugang des Hauses
    // H2a: Ladenmodul (Node: Datei daneben; Browser: nur wenn eingebettet, Schalter MH_H2). Ohne Modul baut der Erzeuger wie vor H2a (Läden in Zimmern, Treppenhaus auch hinter Ladentüren).
    const LA = (typeof module !== 'undefined' && module.exports) ? (() => { try { return require('./innen_laden.js').InnenLaden; } catch (e) { return null; } })() : (wurzel.K3 && wurzel.K3.InnenLaden);
    const LADEN = !!LA && mut !== 'ohneladen';
    // MH-H HF Anfang (Lauf H 25, Auftrag 2026-12-10-0749-hf1b, Bauzettel bauzettel-fassade-mh.md Was 4): Schaufenster, Ladentür und Haustür aus dem Fassaden-Planer
    // (eine Quelle für Bild, Loch und Durchgang, LH44). Nur wenn S.fassadeTab da ist (Spiel: Schalter MH_HF=1, Node: Prüfung k3-fassade.cjs) – sonst jedes Haus wie vorher.
    const FPM = !S.fassadeTab || mut === 'ohnehf' ? null : (typeof module !== 'undefined' && module.exports) ? (() => { try { return require('./fassade_plan.js').FassadePlan; } catch (e) { return null; } })() : (wurzel.K3 && wurzel.K3.FassadePlan);
    const HFT = {}; if (FPM) { const pl = FPM.plane(S, S.fassadeTab, S.ladenArt || {});
      for (const f of pl.fronten) for (const t of f.teile) HFT[f.haus + '|' + f.wand + '|' + t.achse] = Object.assign({ laden: f.laden }, t);
      for (const x of pl.haustueren) HFT[x.haus + '|' + x.wand + '|' + x.teil.achse] = x.teil; }
    const HF = !!FPM;
    // MH-H HF Ende
    // Ladentüren aus der Karte (D.tueren) je Körper: der Körper, an dessen Rand der Punkt am nächsten liegt (höchstens 0,6 m)
    const LT = {}; for (const t of S.tueren || []) { let b = null, m = 0.6; for (const h of S.haeuser) { if (Math.abs(h.p[0][0] - t[0]) > 120 || Math.abs(h.p[0][1] - t[1]) > 120) continue;
      const e = randAbst(h.p, t[0], t[1]); if (e < m) { m = e; b = h; } } if (b) (LT[b.nr] = LT[b.nr] || []).push(t); }
    const ebenen = h => { const L = []; for (let g = 0; g < h.geschosse; g++) L.push(g === 0 ? h.z : h.z + h.eg + (g - 1) * h.og); return L; };
    const hatTuer = h => h.waende.some(W => W.achsen.some(a => a.r === 'T' || a.r === 'H' || a.r === 'L')) || (LT[h.nr] || []).length > 0;
    // Durchgänge zwischen Körpern eines Hauses (WH7): je Körper ohne eigene Tür einer zu einem Nachbarkörper auf passender Höhe; beide Seiten melden ihn
    // H2a Rest Teil 5 (Lauf H 15, WH70, Frage 12 nach Vorschlag): ein Durchgang, der beim Nachbarn in einen Ladenraum mündet, wird verboten; der Körper nimmt
    // dann einen anderen Nachbarn oder eine Hoftür (bau, „!tueren.length“). Nur wenn er keine Wand für eine Hoftür hat, bleibt der Weg durch den Laden.
    // Geprüft wird mit einem Probebau des Nachbarn (bau direkt, nicht über den Zwischenspeicher) – das Ergebnis hängt nur vom Haus ab, nicht von der Reihenfolge.
    const hofMoeglich = (h, haus) => { const rk = new Set(h.waende.map(W => W.i)); for (let i = 0; i < h.p.length; i++) { if (rk.has(i)) continue; const A = h.p[i], B = h.p[(i + 1) % h.p.length];
      if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 2.5) continue; const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!(gesch[haus] || []).some(k => k.nr !== h.nr && randAbst(k.p, m[0], m[1]) <= 0.1)) return true; } return false; };
    function zugaengeRoh(haus, verboten) {
      const L = (gesch[haus] || []).slice().sort((a, b) => a.nr - b.nr), out = [], ersatz = {};
      for (const h of L) { if (hatTuer(h)) continue; const rk = new Set(h.waende.map(W => W.i)); let best = null, bestV = null;
        for (let i = 0; i < h.p.length; i++) { if (rk.has(i)) continue; const A = h.p[i], B = h.p[(i + 1) % h.p.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 2.0) continue;
          const m = [r3((A[0] + B[0]) / 2), r3((A[1] + B[1]) / 2)];
          for (const k of L) { if (k.nr === h.nr || randAbst(k.p, m[0], m[1]) > 0.1) continue; const Yk = ebenen(k); if (!Yk.some(y => Math.abs(y - h.z) <= 0.3)) continue;
            const wert = (hatTuer(k) ? 2 : 1) * 100 + l, z = { wert, c: m, a: h.nr, b: k.nr, i };
            if (verboten.has(h.nr + '>' + k.nr)) { if (!bestV || wert > bestV.wert) bestV = z; continue; }
            if (!best || wert > best.wert) best = z; } }
        if (bestV && (!best || best.wert < 200) && hofMoeglich(h, haus)) best = null;   // statt Laden: Hoftür vor einem Nachbarn ohne eigene Tür (Frage 12: „sondern eine Hoftür“)
        else if (!best && bestV) best = bestV;   // keine Hoftür möglich: lieber durch den Laden als gar kein Zugang
        if (bestV) ersatz[h.nr] = bestV;
        if (best) out.push(best); }
      // Lauf H 15 (zweiter Prüfer, Befund 1): ein Körper, der so keinen Weg nach draußen hat (Kette von Körpern ohne Tür), nimmt doch den Weg durch den Laden
      // – lieber durch den Laden als eingesperrt (HZ1); Körper mit Tür oder Hoftür sind draußen
      if (mut !== 'ohneausweg') for (let runde = 0; runde < L.length; runde++) { const draussen = new Set(L.filter(h => hatTuer(h) || (!out.some(z => z.a === h.nr) && hofMoeglich(h, haus))).map(h => h.nr));
        let neu = true; while (neu) { neu = false; for (const z of out) { if (draussen.has(z.a) !== draussen.has(z.b)) { draussen.add(z.a); draussen.add(z.b); neu = true; } } }
        const hof = L.find(h => !draussen.has(h.nr) && !hatTuer(h) && hofMoeglich(h, haus));   // zuerst: ein eingesperrter Körper, der eine Hoftür haben kann, nimmt sie (WH73)
        if (hof) { const i = out.findIndex(z => z.a === hof.nr); if (i >= 0) { out.splice(i, 1); continue; } }
        const h2 = L.find(h => !draussen.has(h.nr) && ersatz[h.nr] && !out.includes(ersatz[h.nr])); if (!h2) break;
        const i = out.findIndex(z => z.a === h2.nr); if (i >= 0) out.splice(i, 1, ersatz[h2.nr]); else out.push(ersatz[h2.nr]); }
      return out; }
    function zugaenge(haus) {
      if (zugCache[haus]) return zugCache[haus];
      const verboten = new Set(); let out = zugaengeRoh(haus, verboten);
      // Lauf H 15 (Zeit): der Nachbar wird zuerst ohne die Durchgänge zu ihm gebaut; mündet jeder davon in einen Ladenraum, ist dieser Bau schon der endgültige
      // (bau hängt nur von den Zugängen ab, die den Körper berühren). Bleibt einer, wird mit ihm nachgebaut und dort noch einmal geprüft (beides muss frei sein).
      const sig = (L, nr) => JSON.stringify(L.filter(z => z.a === nr || z.b === nr)), probe = {};
      const imLaden = (b, z) => { let bi = 0, bm = 1e9; for (let i = 0; i < b.P.length; i++) { const e = abst(z.c[0], z.c[1], b.P[i], b.P[(i + 1) % b.P.length]); if (e < bm) { bm = e; bi = i; } }
        const n = wandRicht(b.P, bi, z.c).n, q = [z.c[0] + n[0] * 0.4, z.c[1] + n[1] * 0.4]; return b.aus.raeume.some(r => r.geschoss === 0 && r.art === 'laden' && drin(r.poly, q[0], q[1])); };
      if (LADEN && mut !== 'zugladen') for (let runde = 0; runde < 4; runde++) { let neu = 0;
        const ziele = [...new Set(out.map(z => z.b))].filter(nr => (LT[nr] || []).length || idx[nr].waende.some(W => W.achsen.some(a => a.r === 'L')));
        for (const nr of ziele) { const zu = out.filter(z => z.b === nr && !verboten.has(z.a + '>' + z.b) && Math.abs(ebenen(idx[nr]).reduce((b2, y) => Math.abs(y - idx[z.a].z) < Math.abs(b2 - idx[z.a].z) ? y : b2, 99999) - idx[nr].z) <= 0.3); if (!zu.length) continue;
          const ohne = out.filter(z => z.b !== nr); zugCache[haus] = ohne; const b0 = bau(idx[nr]); delete zugCache[haus]; if (!b0) continue; probe[nr] = { s: sig(ohne, nr), b: b0 };
          const bleibt = []; for (const z of zu) { if (verboten.has(z.a + '>' + z.b)) continue; if (imLaden(b0, z)) { verboten.add(z.a + '>' + z.b); neu++; } else bleibt.push(z); }   /* schon verboten: Ersatz gegen Einsperren (Befund 1) */
          if (bleibt.length && bleibt.length === zu.length) { zugCache[haus] = out; const b1 = bau(idx[nr]); delete zugCache[haus]; if (b1) { probe[nr] = { s: sig(out, nr), b: b1 }; for (const z of bleibt) if (imLaden(b1, z)) { verboten.add(z.a + '>' + z.b); neu++; } } } }
        if (!neu) break; out = zugaengeRoh(haus, verboten); }
      for (const nr in probe) if (probe[nr].s === sig(out, +nr)) vorbau[nr] = probe[nr].b;   // nur, was mit dem endgültigen Zugang gebaut ist
      return (zugCache[haus] = out); }

    function bau(h) {
      const P = h.p, Y = ebenen(h), s = h.geschosse, O = [], rk = new Set(h.waende.map(W => W.i)), STEIG = mut === 'steil' ? 0.4 : M.steig;   // steil: Gegenprobe HI8
      const hoeheG = g => g === 0 ? h.eg : h.og, ebeneVon = y => { let g = 0; for (let i = 0; i < s; i++) if (Y[i] - 0.5 <= y) g = i; return g; };
      const innenKante = i => { const A = P[i], B = P[(i + 1) % P.length], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; return (gesch[h.haus] || []).some(k => k.nr !== h.nr && randAbst(k.p, m[0], m[1]) <= 0.1); };
      const kanteBei = c => { let bi = 0, bm = 1e9; for (let i = 0; i < P.length; i++) { const e = abst(c[0], c[1], P[i], P[(i + 1) % P.length]); if (e < bm) { bm = e; bi = i; } } return bi; };
      // 1. Öffnungen an den Achsen des Rasters (WH6: Lage = Achsmitte)
      const tueren = [], hfPunkte = {};   // MH-H HF: Punkte 0,5 m hinter den Schaufenstern je Laden (innen_laden.js: kein Lager dort)
      for (const W of h.waende) { if (W.i >= P.length) continue; const wa = wandRicht(P, W.i, W.achsen[0] && W.achsen[0].c), m = W.achsen.filter(a => a.r !== 'W').length, je = m ? W.og.length / m : 0; let k = 0;
        const PA = P[W.i], PB = P[(W.i + 1) % P.length], PL = Math.hypot(PB[0] - PA[0], PB[1] - PA[1]) || 1, pd = [(PB[0] - PA[0]) / PL, (PB[1] - PA[1]) / PL];   // MH-H HF: u längs der Wand wie fassade_plan.js
        for (const a of W.achsen) {
          const ht = HF ? HFT[h.nr + '|' + W.i + '|' + W.achsen.indexOf(a)] : null;   // MH-H HF: Teil des Planers auf dieser Achse
          if (ht) { const L0 = ht.loch, um = (L0.u0 + L0.u1) / 2, c = [r3(PA[0] + pd[0] * um), r3(PA[1] + pd[1] * um)];
            if (ht.art === 'schau') { O.push({ art: 'fenster', c, b: r3(L0.u1 - L0.u0), y0: r3(h.z + L0.y0), y1: r3(h.z + L0.y1), d: wa.d, n: wa.n, i: W.i, r: 'S', ac: a.c, hf: a.r });
              if (ht.laden) { const nI = wandRicht(P, W.i, c).n; (hfPunkte[ht.laden] = hfPunkte[ht.laden] || []).push(...[L0.u0 + 0.1, um, L0.u1 - 0.1].map(u => [PA[0] + pd[0] * u + nI[0] * 0.5, PA[1] + pd[1] * u + nI[1] * 0.5])); } }   // MH-H HF: hinter dem Schaufenster muss Verkauf sein (HF4)
            else { const o = { art: 'tuer', c, b: mut === 'tuerzu' ? 0.5 : r3(L0.u1 - L0.u0), y0: h.z, y1: r3(h.z + L0.y1), d: wa.d, n: wa.n, i: W.i, r: a.r, ac: a.c, hf: a.r, bAlt: a.r === 'L' ? Math.max(0.9, Math.min(a.b - 0.4, 2.0)) : Math.max(0.9, Math.min(a.tb > 0 ? a.tb : 1.2, a.b - 0.3)) };
              if (a.r === 'L') { let bl = null, bd = a.b / 2 + 0.6; for (const l of h.laeden || []) { if (!l.tuer) continue; const dd = Math.hypot(l.tuer[0] - a.c[0], l.tuer[1] - a.c[1]); if (dd < bd) { bd = dd; bl = l.id; } } if (bl) o.laden = bl; }
              O.push(o); tueren.push(o); }
            if (a.r !== 'W') { if (je && Number.isInteger(je)) for (let j = 1; j <= je; j++) { const key = W.og[k * je + j - 1]; if (key && !/_wand$/.test(key) && mut !== 'fensterzu') { const y0 = Y[j];
              O.push({ art: 'fenster', c: a.c, b: r3(Math.max(0.6, Math.min(1.2, a.b - 0.4))), y0: r3(y0 + 0.9), y1: r3(y0 + h.og - 0.3), d: wa.d, n: wa.n, i: W.i, r: 'OG' }); } } k++; }
            continue; }
          if (a.r === 'T' || a.r === 'H' || a.r === 'L') {
            const b = mut === 'tuerzu' ? 0.5 : a.r === 'L' ? Math.max(0.9, Math.min(a.b - 0.4, 2.0)) : Math.max(0.9, Math.min(a.tb > 0 ? a.tb : 1.2, a.b - 0.3));
            const y1 = h.z + Math.max(2.1, Math.min(2.7, h.eg - (a.ge || 0) - 0.3));
            const o = { art: 'tuer', c: a.c, b: r3(b), y0: h.z, y1: r3(y1), d: wa.d, n: wa.n, i: W.i, r: a.r };
            if (a.r === 'L') { let bl = null, bd = a.b / 2 + 0.6; for (const l of h.laeden || []) { if (!l.tuer) continue; const dd = Math.hypot(l.tuer[0] - a.c[0], l.tuer[1] - a.c[1]); if (dd < bd) { bd = dd; bl = l.id; } } if (bl) o.laden = bl; }   /* H2a: welcher Laden */
            O.push(o); tueren.push(o); }
          if (a.r === 'F' || a.r === 'S') { const y0 = h.z + a.so, y1 = h.z + h.eg - a.ge, rand = Math.max(0, Math.min(0.2, (y1 - y0 - 0.6) / 2));
            const b = a.r === 'S' ? Math.max(0.6, a.b - 0.4) : Math.max(0.6, Math.min(1.2, a.b - 0.4));
            O.push({ art: 'fenster', c: a.c, b: r3(b), y0: r3(a.r === 'F' ? Math.max(y0 + rand, h.z + 0.9) : y0 + rand), y1: r3(y1 - rand), d: wa.d, n: wa.n, i: W.i, r: a.r }); }
          if (a.r === 'W') continue;
          if (je && Number.isInteger(je)) for (let j = 1; j <= je; j++) { const key = W.og[k * je + j - 1]; if (key && !/_wand$/.test(key) && mut !== 'fensterzu') { const y0 = Y[j];
            O.push({ art: 'fenster', c: a.c, b: r3(Math.max(0.6, Math.min(1.2, a.b - 0.4))), y0: r3(y0 + 0.9), y1: r3(y0 + h.og - 0.3), d: wa.d, n: wa.n, i: W.i, r: 'OG' }); } }
          k++; } }
      // Ladentüren aus der Karte ohne Tür-Achse in der Nähe: Tür am Punkt (nur wenn keine Tür bis 0,5 m neben ihr liegt)
      for (const t of LT[h.nr] || []) { const i = kanteBei(t), wa = wandRicht(P, i, t), A = P[i], dx = wa.B[0] - A[0], dz = wa.B[1] - A[1], tt = Math.max(0, Math.min(1, ((t[0] - A[0]) * dx + (t[1] - A[1]) * dz) / (dx * dx + dz * dz || 1)));
        const lk = Math.hypot(dx, dz) || 1, tk = Math.max(0.7 / lk, Math.min(1 - 0.7 / lk, tt)), c = [r3(A[0] + dx * tk), r3(A[1] + dz * tk)];   // ganz auf der Wand, nicht über der Ecke (Befund 4)
        // WH18 (H1a Rest, entschieden nach Vorschlag): liegt der Punkt am Pfeiler, rückt die Tür in die nächste Achse, die das Raster als Öffnung im EG kennt
        // (T, H, L, S, D), höchstens so weit, dass sie den Punkt noch überdeckt (Tür ±b/2 + 0,45 m, Prüfung ±b/2 + 0,5 m); Breite dann 0,9–1,2 m, ganz in der Achse
        let cc = c, bb = 1.2; { const Wr = h.waende.find(W => W.i === i), uP = (t[0] - A[0]) * wa.d[0] + (t[1] - A[1]) * wa.d[1];   /* Punkt der Karte, nicht der an die Wand gerückte */
          const inAchse = Wr && Wr.achsen.some(a => /^[THLSD]$/.test(a.r) && Math.abs((a.c[0] - A[0]) * wa.d[0] + (a.c[1] - A[1]) * wa.d[1] - uP) <= a.b / 2 - 0.6);
          if (Wr && !inAchse) { let best = null;
            for (const a of Wr.achsen) { if (!/^[THLSD]$/.test(a.r)) continue; const ua = (a.c[0] - A[0]) * wa.d[0] + (a.c[1] - A[1]) * wa.d[1];
              for (const b of [1.2, 1.1, 1.0, 0.9]) { const lo = ua - a.b / 2 + b / 2 + 0.02, hi = ua + a.b / 2 - b / 2 - 0.02; if (lo > hi) continue; const u = Math.max(lo, Math.min(hi, uP));
                if (Math.abs(u - uP) <= b / 2 + 0.45 && (!best || Math.abs(u - uP) < best.d)) { best = { d: Math.abs(u - uP), u, b }; break; } } }
            if (best) { cc = [r3(A[0] + wa.d[0] * best.u), r3(A[1] + wa.d[1] * best.u)]; bb = best.b; } } }
        if (lk >= 1.4 && !O.some(o => o.art === 'tuer' && o.i === i && Math.abs((cc[0] - (o.ac || o.c)[0]) * wa.d[0] + (cc[1] - (o.ac || o.c)[1]) * wa.d[1]) <= (o.bAlt || o.b) / 2 + 0.5)   /* MH-H HF: Lage und Breite wie ohne Plan */) {   // mit der gerückten Lage (Befund 4)
          const o = { art: 'tuer', c: cc, b: bb, y0: h.z, y1: r3(h.z + 2.4), d: wa.d, n: wa.n, i, r: 'K', laden: t[2] || null }; O.push(o); tueren.push(o); } }
      // Zugang ohne eigene Tür: Durchgang zum Nachbarkörper (beide Seiten), sonst Hoftür auf einer Wand ohne Raster (WH7)
      for (const z of zugaenge(h.haus)) if (z.a === h.nr || z.b === h.nr) { const i = kanteBei(z.c), wa = wandRicht(P, i, z.c);
        const o = { art: 'durchgang', c: z.c, b: 1.2, y0: z.a === h.nr ? h.z : r3(Y.reduce((b, y) => Math.abs(y - idx[z.a].z) < Math.abs(b - idx[z.a].z) ? y : b, Y[0])), d: wa.d, n: wa.n, i, r: 'Z' };
        o.y1 = r3(o.y0 + 2.2); O.push(o); if (z.a === h.nr) tueren.push(o); }
      if (!tueren.length) { let best = -1, bl = 2.5; for (let i = 0; i < P.length; i++) { if (rk.has(i) || innenKante(i)) continue; const l = Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]); if (l >= bl) { bl = l; best = i; } }
        if (best >= 0) { const A = P[best], B = P[(best + 1) % P.length], wa = wandRicht(P, best), c = [r3((A[0] + B[0]) / 2), r3((A[1] + B[1]) / 2)];
          const o = { art: 'tuer', c, b: 1.2, y0: h.z, y1: r3(h.z + 2.4), d: wa.d, n: wa.n, i: best, r: 'Hof', hof: true }; O.push(o); tueren.push(o); } }

      // 2. Treppenhaus hinter der Haustür (T/H, sonst erste Tür bzw. Zugang): zweiläufig, Lauf 1 links hinein, Podest hinten, Lauf 2 rechts heraus
      const passt = (F, u0, u1, v0, v1) => { for (let u = u0; u <= u1 + 1e-9; u += Math.min(0.25, (u1 - u0) / 2)) for (let v = v0; v <= v1 + 1e-9; v += 0.25) { const q = F.w(u, Math.max(v, 0.06)); if (!drin(P, q[0], q[1])) return false; } return true; };
      const treppenhaeuser = [];
      // H2a Rest (Lauf H 11, WH56): Ladentüren (L, K) führen in den Laden, nie ins Treppenhaus. Hat das Haus Geschosse, aber nur Ladentüren, bekommt das
      // Treppenhaus eine Hoftür auf einer Wand ohne Raster (wie oben für Häuser ohne Tür); die Ladentüren kommen nur dran, wenn es keine andere Tür gibt.
      const istLT = t => t.r === 'L' || t.r === 'K';
      if (LADEN && s >= 2 && mut !== 'keinegeschosse' && tueren.length && tueren.every(istLT)) { let best = -1, bl = 2.5; for (let i = 0; i < P.length; i++) { if (rk.has(i) || innenKante(i)) continue; const l = Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]); if (l >= bl) { bl = l; best = i; } }
        if (best >= 0) { const A = P[best], B = P[(best + 1) % P.length], wa = wandRicht(P, best), c = [r3((A[0] + B[0]) / 2), r3((A[1] + B[1]) / 2)];
          const o = { art: 'tuer', c, b: 1.2, y0: h.z, y1: r3(h.z + 2.4), d: wa.d, n: wa.n, i: best, r: 'Hof', hof: true }; O.push(o); tueren.push(o); } }
      const haupt0 = tueren.filter(t => t.r === 'T' || t.r === 'H').concat(tueren.filter(t => !(t.r === 'T' || t.r === 'H') && !(LADEN && istLT(t))));
      const haupt = haupt0.length ? haupt0 : tueren.slice();
      // Ladentüren auf derselben Wand: das Treppenhaus (mit Wänden) darf ihre Breite nicht überdecken (WH56)
      const ltWand = t => LADEN ? tueren.filter(o => istLT(o) && o !== t && o.i === t.i).map(o => { const u = (o.c[0] - t.c[0]) * t.d[0] + (o.c[1] - t.c[1]) * t.d[1]; return [u - o.b / 2 - 0.05, u + o.b / 2 + 0.05]; }) : [];
      if (s >= 2 && mut !== 'keinegeschosse') {
        let dyMax = 0; for (let g = 0; g + 1 < s; g++) dyMax = Math.max(dyMax, Y[g + 1] - Y[g]);
        const kMax = Math.ceil(dyMax / 2 / STEIG), L = r3(kMax * M.auftritt);
        for (const t of haupt) {
          if (treppenhaeuser.length && !(t.r === 'T' || t.r === 'H')) break;   // weitere Treppenhäuser nur hinter weiteren Haustüren
          let fund = null;
          for (const meide of [true, false]) { if (fund) break; for (const lauf of [M.lauf, M.laufSchmal]) { const Wi = 2 * lauf + M.auge, D = M.vor + L + M.podest;   // erst ohne Ladentür im Treppenhaus, sonst wie vorher (WH56 Fassung 2)
            // Lage längs der Wand: die Haustür bleibt im Vorplatz; bevorzugt so, dass neben dem Treppenhaus links und rechts Platz für eine Wohnungstür ist
            // (Seite „gut“: Punkt 0,6 m hinter der Seitenwand am Vorplatz liegt 0,45 m im Haus) – sonst der kleinste Versatz
            const dmax = Wi / 2 - (t.bAlt || t.b) / 2 - 0.05; let bestW = -1;   /* MH-H HF (Lauf H 25): Lage des Treppenhauses wie ohne Plan (Haustür 1,3 statt ≤ 1,2 verschob 27 Treppenhäuser, HI7) */
            for (let j = 0; j <= 2 * Math.floor(dmax / 0.1); j++) { const du = (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 0.1; if (Math.abs(du) > dmax + 1e-9) continue;
              const F = rahmen([t.c[0] + t.d[0] * du, t.c[1] + t.d[1] * du], t.d, t.n);
              if (!passt(F, -Wi / 2 - M.wand, Wi / 2 + M.wand, 0, D + M.wand)) continue;
              if (meide && ltWand(t).some(([u0, u1]) => du + Wi / 2 + M.wand > u0 && du - Wi / 2 - M.wand < u1)) continue;
              if (treppenhaeuser.some(q => Math.hypot(q.F.o[0] - F.o[0], q.F.o[1] - F.o[1]) < Wi + 4)) continue;
              const gut = sd => { for (const v of [1.3, D * 0.6]) { const q = F.w(sd * (Wi / 2 + M.wand + 1.2), v); if (!drin(P, q[0], q[1]) || randAbst(P, q[0], q[1]) < 1.0) return false; } return true; };   // daneben ein Streifen von mindestens rund 2,4 m (Befund 2)
              const wert = (gut(-1) ? 1 : 0) + (gut(1) ? 1 : 0);
              if (wert > bestW) { bestW = wert; fund = { F, Wi, lauf, D, L, tuer: t, gutL: gut(-1), gutR: gut(1) }; if (wert === 2) break; } }
            if (fund) break; } }
          if (fund && !fund.gutL && !fund.gutR) fund = null;   // keine Seite breit genug für eine Wohnung: Stiege (Befund 2)
          if (fund && !treppenhaeuser.length && flaeche(P) - (fund.Wi + 2 * M.wand) * (fund.D + M.wand) < M.restMin) fund = null;   // zu wenig Wohnfläche neben dem Treppenhaus: lieber Stiege (Befund 2)
          if (fund) treppenhaeuser.push(fund); else if (!treppenhaeuser.length) continue;
        } }
      // Läufe als Flächen: je Geschosswechsel zwei Läufe und ein Podest (lokal im Rahmen des Treppenhauses)
      const laeufe = [];
      for (const T of treppenhaeuser) { const a = T.Wi / 2, e = M.auge / 2;
        T.zone = [T.F.w(-a, M.vor), T.F.w(a, M.vor), T.F.w(a, T.D), T.F.w(-a, T.D)];
        for (let g = 0; g + 1 < s; g++) { const dh = (Y[g + 1] - Y[g]) / 2, k = Math.ceil(dh / STEIG), at = T.L / k;
          if (mut !== 'treppeloch') {
            laeufe.push({ T, art: 'lauf', u0: -a, u1: -e, v0: M.vor, v1: M.vor + T.L, y: v => Y[g] + dh * Math.min(k, Math.floor((v - M.vor) / at) + 1) / k, g });
            laeufe.push({ T, art: 'podest', u0: -a, u1: a, v0: M.vor + T.L, v1: T.D, y: () => Y[g] + dh, g });
            laeufe.push({ T, art: 'lauf', u0: e, u1: a, v0: M.vor, v1: M.vor + T.L, y: v => Y[g] + dh + dh * Math.min(k, Math.floor((M.vor + T.L - v) / at) + 1) / k, g }); } } }

      // Gerade Stiege, wenn kein Treppenhaus passt (schmale oder schräge Körper, WH15): ein Lauf je Geschoss, alle übereinander, steiler (0,20 / 0,22 m),
      // 1,2 m breit mit Geländer an beiden Seiten; vorn 1 m und hinten 1 m frei im Haus; die Lage, deren Antritt der ersten Tür am nächsten ist.
      let stiege = null;
      if (s >= 2 && !treppenhaeuser.length && mut !== 'keinegeschosse') {
        let k0 = 0; for (let g = 0; g + 1 < s; g++) k0 = Math.max(k0, Math.ceil((Y[g + 1] - Y[g]) / 0.2)); const Lg = r3(k0 * 0.22), hb = 0.6;
        const ziel = haupt[0] ? [haupt[0].c[0] + haupt[0].n[0] * 0.9, haupt[0].c[1] + haupt[0].n[1] * 0.9] : P[0];
        const richt = []; for (let i = 0; i < P.length; i++) { const wa = wandRicht(P, i); if (wa.l >= 1) richt.push(wa.d, [-wa.d[0], -wa.d[1]]); }
        const xsB = P.map(q => q[0]), zsB = P.map(q => q[1]); let best = null;
        const passtS = (F) => { for (let v = -1.0; v <= Lg + 1.0 + 1e-9; v += 0.25) for (const u of [-hb, 0, hb]) { const q = F.w(u, v); if (!drin(P, q[0], q[1]) || randAbst(P, q[0], q[1]) < (v < 0 || v > Lg ? 0.3 : 0.05)) return false; }
          for (const t of tueren) for (const tt of [0.35, 0.9, 1.3]) { const l = F.l(t.c[0] + t.n[0] * tt, t.c[1] + t.n[1] * tt); if (Math.abs(l[0]) <= hb + 0.5 && l[1] >= -0.4 && l[1] <= Lg + 0.4) return false; } return true; };
        for (const d of richt) { const n = [-d[1], d[0]];
          for (let x = Math.min(...xsB); x <= Math.max(...xsB); x += 0.5) for (let z = Math.min(...zsB); z <= Math.max(...zsB); z += 0.5) {
            const dd = Math.hypot(x - ziel[0], z - ziel[1]); if (best && dd >= best.dd) continue; const F = rahmen([x, z], n, d); if (!passtS(F)) continue; best = { dd, F }; } }
        if (best) { const F = best.F; stiege = { F, Lg, hb, zone: [F.w(-hb, 0), F.w(hb, 0), F.w(hb, Lg), F.w(-hb, Lg)] };
          for (let g = 0; g + 1 < s; g++) { const dy = Y[g + 1] - Y[g], k = Math.ceil(dy / 0.2), at = Lg / k;
            if (mut !== 'treppeloch') laeufe.push({ T: stiege, art: 'stiege', u0: -hb, u1: hb, v0: 0, v1: Lg, y: v => Y[g] + dy * Math.min(k, Math.floor(v / at) + 1) / k, g }); } } }
      const loecherZ = treppenhaeuser.map(t => t.zone).concat(stiege ? [stiege.zone] : []);
      // 3. Grundriss: Streifen quer zur Hauptwand (Schnitte an den Pfeilern der Fassade), Bänder längs (Straßen- und Hofseite)
      const T0 = treppenhaeuser[0];
      let F; if (T0) F = T0.F; else { const t = haupt[0]; if (t) F = rahmen(t.c, t.d, t.n); else { let bi = 0, bl = 0; for (let i = 0; i < P.length; i++) { const l = Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]); if (l > bl) { bl = l; bi = i; } } const wa = wandRicht(P, bi); F = rahmen(P[bi], wa.d, wa.n); } }
      const PL = P.map(q => F.l(q[0], q[1])), umin = Math.min(...PL.map(q => q[0])), umax = Math.max(...PL.map(q => q[0])), vmin = Math.min(...PL.map(q => q[1])), vmax = Math.max(...PL.map(q => q[1]));
      const TH = treppenhaeuser.filter(T => Math.abs(T.F.d[0] * F.d[0] + T.F.d[1] * F.d[1]) > 0.999 && Math.abs(F.l(T.F.o[0], T.F.o[1])[1]) < 0.3)
        .map(T => { const u = F.l(T.F.o[0], T.F.o[1])[0], gl = T.F.d[0] * F.d[0] + T.F.d[1] * F.d[1] > 0 ? 1 : -1; return { T, u, uL: u - T.Wi / 2 - M.wand / 2, uR: u + T.Wi / 2 + M.wand / 2, tief: T.D + M.wand / 2, gl }; })
        .sort((a, b) => a.u - b.u);
      const zielB = M.zimmer[h.art] || 4.2;
      // Pfeiler: Mitten zwischen benachbarten Achsen der Hauptwand
      const pfeiler = [], oeffU = []; { const ach = []; for (const W of h.waende) for (const a of W.achsen) { const q = F.l(a.c[0], a.c[1]); if (Math.abs(q[1]) < 0.2) { ach.push(q[0]); if (a.r !== 'W') oeffU.push([q[0], Math.min(1.2, a.b - 0.4) / 2 + 0.1]); } }
        ach.sort((a, b) => a - b); for (let i = 0; i + 1 < ach.length; i++) pfeiler.push((ach[i] + ach[i + 1]) / 2); }
      const teile = (a, b) => { const out = []; let x = a;
        while (b - x > zielB + M.zimmerMin * 0.5) { let best = null; const kand = pfeiler.length ? pfeiler : []; for (const p of kand) if (p - x >= M.zimmerMin && b - p >= M.zimmerMin && (best === null || Math.abs(p - x - zielB) < Math.abs(best - x - zielB))) best = p;
          if (best === null) { best = x + zielB; if (b - best < M.zimmerMin) { if (!pfeiler.length) break; best = (x + b) / 2; } const o = oeffU.find(([u, r]) => Math.abs(best - u) < r); if (o) { const k = [o[0] - o[1], o[0] + o[1]].filter(v => v - x >= M.zimmerMin && b - v >= M.zimmerMin).sort((p, q) => Math.abs(p - best) - Math.abs(q - best))[0]; if (k !== undefined) best = k; } }   /* ohne passenden Pfeiler: Schnitt nach Zielbreite statt eines breiten Saals, neben die Öffnung der Hauptwand gerückt, wenn es geht – sonst spart die Plausibilität unten die Wand vor der Öffnung aus (WH22, Befund 3 des zweiten Prüfers) */ if (best <= x + 1e-6) break; out.push(best); x = best; }
        return out; };
      // Schnitte: {u, art: 'th' (Treppenhausseite), 'trenn' (zwischen Wohnungen), 'zimmer'}
      const schn = []; const bereiche = []; let links = umin;
      TH.forEach((t, ti) => { bereiche.push({ a: links, b: t.uL, li: ti - 1, re: ti }); schn.push({ u: t.uL, art: 'th', t, seite: -1 }, { u: t.uR, art: 'th', t, seite: 1 }); links = t.uR; });
      bereiche.push({ a: links, b: umax, li: TH.length - 1, re: TH.length });
      // Zuordnung der Streifen zu Wohnungen: links eines Treppenhauses = Wohnung „L“, rechts = „R“; zwischen zwei Treppenhäusern Trennwand am Pfeiler nahe der Mitte
      const streifen = [];
      for (const B of bereiche) { if (B.b - B.a < 0.5) continue; const cuts = teile(B.a, B.b);
        let trenn = null; if (B.li >= 0 && B.re < TH.length) { const mid = (B.a + B.b) / 2; if (cuts.length) { trenn = cuts.reduce((x, c) => Math.abs(c - mid) < Math.abs(x - mid) ? c : x, cuts[0]); } else if (B.b - B.a >= 2 * M.zimmerMin) { trenn = mid; cuts.push(mid); } }
        const grenzen = [B.a].concat(cuts.sort((a, b) => a - b), [B.b]);
        for (const c of cuts) schn.push({ u: c, art: c === trenn ? 'trenn' : 'zimmer' });
        for (let i = 0; i + 1 < grenzen.length; i++) { const m = (grenzen[i] + grenzen[i + 1]) / 2; let eig;
          if (B.li < 0 && B.re >= TH.length) eig = 'W0'; else if (B.li < 0) eig = 'T' + B.re + 'L'; else if (B.re >= TH.length) eig = 'T' + B.li + 'R';
          else eig = trenn !== null && m > trenn ? 'T' + B.re + 'L' : 'T' + B.li + 'R';
          streifen.push({ a: grenzen[i], b: grenzen[i + 1], eig }); } }
      // Seite ohne Platz für eine Wohnungstür am Vorplatz (schmaler Streifen): gehört zur Wohnung der anderen Seite, Zugang über den Hinterraum
      TH.forEach((t, ti) => { const gutL = t.gl > 0 ? t.T.gutL : t.T.gutR, gutR = t.gl > 0 ? t.T.gutR : t.T.gutL;
        if (!gutL && gutR) for (const q of streifen) if (q.eig === 'T' + ti + 'L') q.eig = 'T' + ti + 'R';
        if (!gutR && gutL) for (const q of streifen) if (q.eig === 'T' + ti + 'R') q.eig = 'T' + ti + 'L'; });
      // Wohnung unter 26 m² (schmale Seite, wenig Tiefe): gehört zur Wohnung der anderen Seite desselben Treppenhauses (WH13)
      { const fl = {}; for (const q of streifen) { const pl = kappe(PL, q.a === umin ? umin - 1 : q.a, q.b === umax ? umax + 1 : q.b, vmin - 1, vmax + 1); fl[q.eig] = (fl[q.eig] || 0) + (pl.length >= 3 ? flaeche(pl) : 0); }
        TH.forEach((t, ti) => { const l = 'T' + ti + 'L', r = 'T' + ti + 'R';
          if (fl[l] !== undefined && fl[r] !== undefined && Math.min(fl[l], fl[r]) < M.wohnMin) { const von = fl[l] < fl[r] ? l : r, zu = von === l ? r : l; for (const q of streifen) if (q.eig === von) q.eig = zu; } }); }
      const tiefe = vmax - Math.max(0, vmin), vm = tiefe >= M.tiefeTeilen ? Math.max(0, vmin) + tiefe * 0.55 : null;
      // Läden im EG: Seite eines Treppenhauses mit Ladentür (L, K) ist im EG Laden; ohne Treppenhaus ist das ganze EG ein Raum je Zelle mit Türen
      const ladenSeite = new Set(); for (const t of tueren) if (t.r === 'L' || t.r === 'K') { const u = F.l(t.c[0], t.c[1])[0], q = streifen.find(q => u >= q.a - 0.01 && u <= q.b + 0.01); if (q) ladenSeite.add(q.eig);
        else if (LADEN) { const ti = TH.findIndex(t => u >= t.uL - 0.01 && u <= t.uR + 0.01); if (ti >= 0) ladenSeite.add(streifen.some(q2 => q2.eig === 'T' + ti + 'L') ? 'T' + ti + 'L' : 'T' + ti + 'R'); } }   // Ladentür gegenüber dem Treppenhaus (Hoftür, WH56): Laden ist die Seite, der der Hinterraum gehört (Lauf H 12, WH65)
      // Streifen des Treppenhauses selbst (vorn Treppenhaus, hinten Hinterraum der linken, sonst rechten Wohnung)
      TH.forEach((t, ti) => { const L = streifen.some(q => q.eig === 'T' + ti + 'L') ? 'T' + ti + 'L' : 'T' + ti + 'R'; streifen.push({ a: t.uL, b: t.uR, eig: L, th: t, ti }); });
      streifen.sort((a, b) => a.a - b.a);
      // Wohnungen nach Grundfläche (WH19): eine Seite bis 150 m² ist eine Wohnung; größere Seiten bekommen einen Hausflur (1,4 m) längs der Mittelwand,
      // der am Vorplatz beginnt; Straßen- und Hofzellen werden zu Wohnungen um die Zielgröße der Bauart zusammengefasst, jede mit Tür zum Flur.
      const fl = {}; const flStreifen = q => { const pl = kappe(PL, q.a === umin ? umin - 1 : q.a, q.b === umax ? umax + 1 : q.b, vmin - 1, vmax + 1); return pl.length >= 3 ? flaeche(pl) : 0; };
      for (const q of streifen) if (!q.th) fl[q.eig] = (fl[q.eig] || 0) + flStreifen(q);
        else { const pl = kappe(PL, q.a, q.b, q.th.tief, vmax + 1); fl[q.eig] = (fl[q.eig] || 0) + (pl.length >= 3 ? flaeche(pl) : 0); }   // Hinterraum hinter dem Treppenhaus zählt mit (H1a Rest: Seiten 145 m² + Hinterraum wurden 160–175 m²)
      const flurSeite = new Set(); if (vm !== null) for (const e in fl) if (/^T\d+[LR]$/.test(e) && fl[e] > M.seiteMax && mut !== 'eineWohnung') flurSeite.add(e);
      // senkrechter Flur: der Streifen am Treppenhaus wird geteilt (1,4 m am Treppenhaus), wenn er breiter als 3,8 m ist
      for (const e of flurSeite) { const ti = +e.slice(1, -1), t = TH[ti], rechts = e.endsWith('R'), q = streifen.find(q => !q.th && q.eig === e && (rechts ? Math.abs(q.a - t.uR) < 1e-6 : Math.abs(q.b - t.uL) < 1e-6));
        if (!q) { flurSeite.delete(e); continue; }
        if (q.b - q.a > 3.8) { const c = rechts ? q.a + 1.4 : q.b - 1.4, neu = Object.assign({}, q); if (rechts) { neu.a = c; q.b = c; } else { neu.b = c; q.a = c; } q.flurV = true; streifen.push(neu); streifen.sort((a, b) => a.a - b.a); }
        else q.flurV = true; }
      const zielW = M.wohnZiel[h.art] || 80;
      // Zellen je Streifen: v-Bereiche (lokal), Eigentümer
      // tiefe Bänder (über 8,5 m) werden noch einmal geteilt: keine Schläuche (Befund 3)
      const tief2 = L => L.flatMap(c => { const r0 = Math.max(c.v0, vmin), r1 = Math.min(c.v1, vmax); if (c.own === 'TH' || c.own === 'FLUR' || r1 - r0 <= 8.5) return [c]; const m = (r0 + r1) / 2; return [Object.assign({}, c, { v1: m }), Object.assign({}, c, { v0: m })]; });
      const cellsOf = q => tief2(cellsOf0(q));
      const cellsOf0 = q => { const v0 = vmin - 1, v1 = vmax + 1;
        if (q.th) return [{ v0, v1: q.th.tief, own: 'TH' }, { v0: q.th.tief, v1, own: q.eig }];
        if (flurSeite.has(q.eig)) { if (q.flurV) return [{ v0, v1: vm + 0.7, own: 'FLUR' }, { v0: vm + 0.7, v1, own: q.eig, band: 'h' }];
          return [{ v0, v1: vm - 0.7, own: q.eig, band: 'v' }, { v0: vm - 0.7, v1: vm + 0.7, own: 'FLUR' }, { v0: vm + 0.7, v1, own: q.eig, band: 'h' }]; }
        return vm === null ? [{ v0, v1, own: q.eig }] : [{ v0, v1: vm, own: q.eig }, { v0: vm, v1, own: q.eig }]; };
      const zellen = [];
      for (const q of streifen) { const ua = q.a <= umin + 1e-6 ? umin - 1 : q.a, ub = q.b >= umax - 1e-6 ? umax + 1 : q.b;
        for (const c of cellsOf(q)) { const pl = kappe(PL, ua, ub, c.v0, c.v1); if (pl.length < 3 || flaeche(pl) < 0.3) continue; zellen.push(Object.assign({ q, pl, th: c.own === 'TH' ? q.th : null }, c)); } }
      // große Zellen (ab 45 m², mindestens 4,8 m tief) werden quer geteilt: keine Ein-Raum-Wohnung, kein Saal (H1a Rest, HI7 „in einem Raum“)
      if (h.art !== 'halle' && h.art !== 'schuppen' && s >= 2) for (let i = zellen.length - 1; i >= 0; i--) { const z = zellen[i]; if (z.th || z.own === 'FLUR' || flaeche(z.pl) < 45) continue;   /* nur Häuser mit Wohnungen; im EG eines Ladens oder Hauses ohne Treppenhaus bleibt die Teilung ohne Wand (Befund 1); Hälften werden wieder geprüft (Befund 2) */ const vs = z.pl.map(p => p[1]), r0 = Math.max(z.v0, Math.min(...vs)), r1 = Math.min(z.v1, Math.max(...vs));
        if (r1 - r0 < 2 * M.zimmerMin) continue; const m = r3((r0 + r1) / 2), a = kappe(z.pl, -1e9, 1e9, -1e9, m), b = kappe(z.pl, -1e9, 1e9, m, 1e9); if (a.length < 3 || b.length < 3 || flaeche(a) < 12 || flaeche(b) < 12) continue;   /* keine Splitter (HI4) */
        zellen.splice(i, 1, Object.assign({}, z, { pl: a, v1: m, halb: z.halb || i + 1 }), Object.assign({}, z, { pl: b, v0: m, halb: z.halb || i + 1 })); i += 2; }
      // Wohnungen auf Flurseiten: Zellen je Band vom Treppenhaus nach außen sammeln, bis die Zielgröße erreicht ist (Rest unter der halben Zielgröße zur letzten)
      // H2a (WH43): Laden ohne Teilung in der Tiefe: Zellen des Ladens ab 6 m Tiefe bekommen hinten 3 m Lager (nur im EG eine Wand; darüber ohne Wand)
      const ladenZ = z => !z.th && (TH.length ? ladenSeite.has(z.q.eig) : tueren.some(t => t.r === 'L' || t.r === 'K'));
      if (LADEN && vm === null && mut !== 'ladenzimmer') for (let i = zellen.length - 1; i >= 0; i--) { const z = zellen[i]; if (!ladenZ(z) || z.halb) continue; const vs = z.pl.map(p => p[1]), r0 = Math.max(z.v0, Math.min(...vs)), r1 = Math.min(z.v1, Math.max(...vs));
        if (r1 - r0 < 6) continue; const m = r3(r1 - 3), a = kappe(z.pl, -1e9, 1e9, -1e9, m), b = kappe(z.pl, -1e9, 1e9, m, 1e9); if (a.length < 3 || b.length < 3 || flaeche(a) < 6 || flaeche(b) < 6) continue;
        zellen.splice(i, 1, Object.assign({}, z, { pl: a, v1: m, lagerVon: i + 1 }), Object.assign({}, z, { pl: b, v0: m, lagerVon: i + 1, hinten: true })); }
      for (const e of flurSeite) { const rechts = e.endsWith('R');
        for (const z of zellen) if (z.q.th && !z.th && z.own === e) z.band = 'h';   // Hinterraum zählt zur Hofseite, als erster (am Treppenhaus)
        for (const band of ['v', 'h']) { const L = zellen.filter(z => z.own === e && z.band === band).sort((a, b) => (b.q.th ? 1 : 0) - (a.q.th ? 1 : 0) || (rechts ? a.q.a - b.q.a : b.q.a - a.q.a)); let k = 0, sum = 0; const grp = [], anz = [];
          for (const z of L) { const a = flaeche(z.pl); if (sum >= zielW || (sum > 0 && sum + a > M.wohnMax)) { k++; sum = 0; } z.own = e + band + k; sum += a; grp[k] = (grp[k] || 0) + a; anz[k] = (anz[k] || 0) + 1; }   // nie über wohnMax (H1a Rest)
          if (k > 0 && ((grp[k] < zielW / 2 && grp[k] + grp[k - 1] <= M.wohnMax) || (anz[k] === 1 && grp[k] >= 45 && grp[k] + grp[k - 1] <= 155))) for (const z of L) if (z.own === e + band + k) z.own = e + band + (k - 1); }
           }
      // Zellen ohne Stehfläche (kein Punkt 0,35 m vom Rand) sind Wandreste, keine Räume
      const stehen = (pl, r) => { const us = pl.map(q => q[0]), vs = pl.map(q => q[1]); for (let u = Math.min(...us); u <= Math.max(...us); u += 0.2) for (let v = Math.min(...vs); v <= Math.max(...vs); v += 0.2) if (drin(pl, u, v) && randAbst(pl, u, v) >= r) return true; return false; };
      const hinterTuer = tueren.map(t => F.l(t.c[0] + t.n[0] * 0.9, t.c[1] + t.n[1] * 0.9));
      for (const z of zellen) z.tuerHinter = hinterTuer.some(p => drin(z.pl, p[0], p[1]));
      for (let i = zellen.length - 1; i >= 0; i--) if (!zellen[i].th && !zellen[i].tuerHinter && !stehen(zellen[i].pl, 0.35)) zellen.splice(i, 1);
      // schmale Wohnzellen (keine Stelle 0,8 m vom Rand): kein eigener Raum, sondern offen zum Nachbarraum derselben Wohnung (Nische, WH20)
            for (const z of zellen) { const eng = !z.th && z.own !== 'FLUR' && !stehen(z.pl, 0.9); z.eingang = eng && z.tuerHinter; z.schmal = eng && !z.eingang; }   // hinter einer Außentür immer ein Raum (schmal: Eingangsflur)
      // Wohnungen unter wohnMin nach wirklicher Fläche (ohne Nischen und Wandreste; z. B. der Hinterraum allein im Hofband, schmale Seite neben dem Treppenhaus)
      // gehen an die kleinste andere Wohnung am selben Treppenhaus, die danach höchstens wohnMax hat (WH13, H1a Rest)
      if (mut !== 'eineWohnung') for (let runde = 0; runde < 4; runde++) { const gs = {}, ga = {}; for (const z of zellen) if (!z.th && /^T\d+[LR]/.test(z.own)) { ga[z.own] = (ga[z.own] || 0) + flaeche(z.pl); if (!z.schmal) gs[z.own] = (gs[z.own] || 0) + flaeche(z.pl); }   // gs: Räume, ga: mit Nischen (Grenze 140, Befund 6)
        let neu = false;
        for (const w of Object.keys(gs).sort((x, y) => gs[x] - gs[y])) { if (gs[w] >= M.wohnMin || gs[w] <= 0) continue; const ti = w.match(/^T\d+/)[0];
          const ziel = Object.keys(gs).filter(x => x !== w && gs[x] > 0 && x.match(/^T\d+/)[0] === ti).sort((x, y) => gs[x] - gs[y]);
          const zu = ziel.find(x => (ga[x] || 0) + (ga[w] || 0) <= M.wohnMax); if (!zu) continue;
          for (const z of zellen) if (z.own === w) z.own = zu; gs[zu] += gs[w]; gs[w] = 0; ga[zu] = (ga[zu] || 0) + (ga[w] || 0); ga[w] = 0; neu = true; }
        if (!neu) break; }
      // Eigentümer je Geschoss: im EG Ladenseite und Haus ohne Treppenhaus ohne Wohnung
      const ownG = (z, g) => { if (z.own === 'TH') return 'TH'; const e = z.q.eig; if (g === 0 && !TH.length) return 'R0'; if (g === 0 && ladenSeite.has(e)) return 'L:' + e; return z.own; };
      const wohnungVon = (own, g) => { if (mut === 'jederaum' || own === 'TH' || own === 'FLUR' || own === 'R0' || own.indexOf('L:') === 0) return null; return h.nr + '-G' + g + '-' + (mut === 'eineWohnung' ? 'A' : own); };
      const istWohnung = own => !(own === 'TH' || own === 'FLUR' || own === 'R0' || own.indexOf('L:') === 0);

      // 4. Innenwände je Geschoss (Strecken mit Türen), Geländer und Auge
      const wl = []; // {A, B, g, tueren:[[t0,t1]] (Anteile), gel (nur frei), trenn}
      const wand = (ua, va, ub, vb, g, tuerV, gel, trenn) => { const A = F.w(ua, va), B = F.w(ub, vb), len = Math.hypot(B[0] - A[0], B[1] - A[1]);
        for (const [t0, t1] of innenTeile(P, A, B)) { const a = [A[0] + (B[0] - A[0]) * t0, A[1] + (B[1] - A[1]) * t0], b = [A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1];
          const ll = len * (t1 - t0); if (ll < 0.05) continue; const tu = [];
          for (const tv of tuerV || []) { const s0 = (tv - M.tuerI / 2) / len - t0, s1 = (tv + M.tuerI / 2) / len - t0; if (s1 * len / ll > 0 && s0 * len / ll < 1 && s0 * len >= -0.01 && (t1 - t0) * len - s1 * len >= -0.01) tu.push([Math.max(0, s0 * len / ll), Math.min(1, s1 * len / ll)]); }
          wl.push({ A: a, B: b, g, tueren: tu, gel: !!gel, trenn: !!trenn }); } };
      // Entscheidung je Grenze zweier Zellen: keine Wand, Wand mit Tür, Wand ohne Tür (trenn: zwischen zwei Wohnungen)
      // H2a (WH43): Laden-EG ist ein Verkaufsraum ohne Zimmerwände; Lager = hinteres Band (bei Teilung in der Tiefe), sonst der Streifen am weitesten von der Ladentür
      const ladenOwn = new Set(LADEN ? [...ladenSeite].map(e => 'L:' + e) : []); if (LADEN && !TH.length && tueren.some(t => t.r === 'L' || t.r === 'K')) ladenOwn.add('R0');
      const lagerQ = new Map();
      // Lauf H 11 (WH62): auch bei Teilung in der Tiefe, wenn der Laden kein Stück im hinteren Band hat (das gehört dann der Hinterwohnung) – sonst bliebe er ohne Lager
      const ohneHinten = lo => vm !== null && !zellen.some(z => ownG(z, 0) === lo && z.v0 >= vm - 1e-6);
      for (const lo of ladenOwn) { if (vm !== null && !ohneHinten(lo)) continue; const qs = streifen.filter(q => !q.th && (lo === 'R0' || 'L:' + q.eig === lo)); if (qs.length < 2) continue;
        const lt = tueren.find(t => (t.r === 'L' || t.r === 'K') && (lo === 'R0' || qs.some(q => { const u = F.l(t.c[0], t.c[1])[0]; return u >= q.a - 0.01 && u <= q.b + 0.01; }))); if (!lt) continue;
        const ut = F.l(lt.c[0], lt.c[1])[0], breit = Math.max(...qs.map(q => q.b)) - Math.min(...qs.map(q => q.a)); if (breit < 7) continue;
        const fern = qs.slice().sort((x, y) => Math.abs((y.a + y.b) / 2 - ut) - Math.abs((x.a + x.b) / 2 - ut))[0];
        if (fern.b - fern.a >= 2.0 && !tueren.some(t => { const u = F.l(t.c[0], t.c[1])[0]; return u >= fern.a - 0.6 && u <= fern.b + 0.6; })) lagerQ.set(lo, fern); }
      const grenze = (A, B, g, flurTuer) => { const a = ownG(A, g), b = ownG(B, g);
        if (A.lagerVon && A.lagerVon === B.lagerVon && g > 0) return { keine: true };   // Lagerteilung nur im EG
        if (g > 0 && (A.hinten || B.hinten)) { const e0 = grenze0(A, B, g, flurTuer); return e0.tuer && !e0.th ? { tuer: false, trenn: e0.trenn, zuWieVorher: true } : e0; }   /* darüber wie vorher: die Tür liegt im vorderen Stück (Befund 7) */
        return grenze0(A, B, g, flurTuer); };
      const grenze0 = (A, B, g, flurTuer) => { const a = ownG(A, g), b = ownG(B, g);
        if (g === 0 && a === b && ladenOwn.has(a) && mut !== 'ladenzimmer') { const lq = lagerQ.get(a), hi = Z => vm !== null ? (lq ? Z.q === lq : Z.v0 >= vm - 1e-6) : (zellen.some(z2 => z2.hinten && ladenOwn.has(ownG(z2, 0))) ? !!Z.hinten : Z.q === lq);
          if (hi(A) === hi(B)) return { keine: true }; return { tuer: true }; }   /* Tür ins Lager je Wandstück (eine Tür je Laden ließ Lagerteile hinter dem Treppenhaus ohne Weg, HI5) */
        if (A.halb && A.halb === B.halb && a === b && !istWohnung(a)) return { keine: true };   // geteilte Wohnzelle im Laden-EG: ein Raum (WH23)
        if (a === b && (a === 'FLUR' || A.schmal || B.schmal)) return { keine: true };
        if (a === b) return { tuer: true };
        if (a === 'TH' || b === 'TH') return { tuer: false, th: true, w: a === 'TH' ? b : a };
        if (a === 'FLUR' || b === 'FLUR') { const w = a === 'FLUR' ? b : a; if (!flurTuer.has(w) || !istWohnung(w)) { flurTuer.add(w); return { tuer: true }; } return { tuer: false }; }
        if (a === 'TH' || b === 'TH') return { tuer: false, th: true, w: a === 'TH' ? b : a };
        if (mut === 'wohnungoffen') return { tuer: true };
        return { tuer: false, trenn: istWohnung(a) && istWohnung(b) }; };
      const S2 = streifen.slice();
      for (let g = 0; g < s; g++) {
        if (mut === 'keinewand') break;
        const flurTuer = new Set(); const zs = q => zellen.filter(z => z.q === q).sort((x, y) => x.v0 - y.v0);
        // Querwände (u-Schnitte) zwischen benachbarten Streifen, vom Treppenhaus nach außen sortiert, damit die Flurtür nahe am Treppenhaus liegt
        const paare = []; for (let i = 0; i + 1 < S2.length; i++) paare.push([S2[i], S2[i + 1]]);
        paare.sort((x, y) => Math.min(...TH.map(t => Math.abs(x[0].b - t.u)), 1e9) - Math.min(...TH.map(t => Math.abs(y[0].b - t.u)), 1e9));
        for (const [L, R] of paare) { const u = L.b, ZL = zs(L), ZR = zs(R), br = [...new Set(ZL.concat(ZR).flatMap(z => [z.v0, z.v1]))].sort((a, b) => a - b);
          for (let i = 0; i + 1 < br.length; i++) { const v0 = br[i], v1 = br[i + 1]; if (v1 - v0 < 0.05) continue; const m = (v0 + v1) / 2, A = ZL.find(z => z.v0 <= m && z.v1 >= m), B = ZR.find(z => z.v0 <= m && z.v1 >= m);
            if (!A || !B) { if (A || B) wand(u, v0, u, v1, g, []); continue; }
            const e = grenze(A, B, g, flurTuer); if (e.keine) continue;
            let tv = [];
            if (e.th) { const t = A.th || B.th, ti = TH.indexOf(t), w = e.w, vt = M.vor / 2 + 0.15; if (vt >= v0 + 0.6 && vt <= v1 - 0.6 && (w === 'FLUR' || (istWohnung(w) && w.indexOf('T' + ti) === 0))) tv = [vt]; }
            else if (e.tuer) { const lo = Math.max(v0, vmin), hi = Math.min(v1, vmax); if (hi - lo >= 1.3) tv = [vm !== null && hi <= vm + 0.8 ? Math.max(lo + 0.65, hi - 1.0) : vm !== null && lo >= vm - 0.8 ? Math.min(hi - 0.65, lo + 1.0) : lo + (hi - lo) * 0.66]; }
            wand(u, v0, u, v1, g, tv.map(v => v - v0), false, !!e.trenn); } }
        // Längswände innerhalb eines Streifens zwischen übereinanderliegenden Zellen
        for (const q of S2) { const Z = zs(q), ua = q.a <= umin + 1e-6 ? umin - 1 : q.a, ub = q.b >= umax - 1e-6 ? umax + 1 : q.b;
          for (let i = 0; i + 1 < Z.length; i++) { const A = Z[i], B = Z[i + 1]; if (Math.abs(A.v1 - B.v0) > 1e-6) continue; const e = grenze(A, B, g, flurTuer); if (e.keine) continue;
            const tv = e.tuer && !e.th ? [Math.min(q.a + 0.95, (q.a + q.b) / 2) - ua] : []; wand(ua, A.v1, ub, A.v1, g, tv, false, !!e.trenn); } }
        // Treppenhaus: Auge (nur frei), Geländer
        for (const t of TH) { const a = t.T.Wi / 2;
          if (g + 1 < s || g > 0) wand(t.u, M.vor, t.u, M.vor + t.T.L, g, [], true);
          if (g === 0 && s > 1) wand(t.u + M.auge / 2 * t.gl, M.vor, t.u + a * t.gl, M.vor, g, [], true);         // EG: Kante zum hohen Ende von Lauf 2
          if (g === s - 1 && s > 1) wand(t.u - a * t.gl, M.vor, t.u - M.auge / 2 * t.gl, M.vor, g, [], true); } }   // oben: Kante zum Treppenloch über Lauf 1
      if (stiege) { const F2 = stiege.F, hb = stiege.hb, Lg = stiege.Lg;
        // Innenwände, die die Stiege oder ihren An- und Austritt schneiden, bekommen dort eine Lücke
        for (const w of wl) { const a = F2.l(w.A[0], w.A[1]), b = F2.l(w.B[0], w.B[1]), ts = [];
          for (let t = 0; t <= 1 + 1e-9; t += 0.02) { const u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; if (Math.abs(u) <= hb + 0.45 && v >= -1.2 && v <= Lg + 1.2) ts.push(t); }
          if (ts.length) { w.tueren.push([Math.max(0, ts[0] - 0.02), Math.min(1, ts[ts.length - 1] + 0.02)]); w.oeff = true; } }
        for (let g = 0; g < s; g++) {
          for (const sd of [-1, 1]) { const A = F2.w(sd * (hb + 0.05), 0), B = F2.w(sd * (hb + 0.05), Lg); wl.push({ A, B, g, tueren: [], gel: true }); }
          if (g === s - 1) wl.push({ A: F2.w(-hb - 0.05, 0), B: F2.w(hb + 0.05, 0), g, tueren: [], gel: true });
          if (g === 0) wl.push({ A: F2.w(-hb - 0.05, Lg), B: F2.w(hb + 0.05, Lg), g, tueren: [], gel: true }); } }
      // Rahmen mit gespiegelter Richtung (Treppenhaus an einer Wand in Gegenrichtung): Lauf-Seiten folgen dem eigenen Rahmen T.F, Geländer oben nach gl gesetzt
      // Plausibilität: Innenwand vor einer Außenöffnung (bis 1 m hinter der Wandlinie, Mitte und Seiten) wird dort ausgespart
      const sperrt = [];
      for (const o of O) { const g = ebeneVon(o.y0 + 0.05), off = [0, -Math.min(0.4, o.b / 2 - 0.05), Math.min(0.4, o.b / 2 - 0.05)];
        for (const sw of off) { const p = [o.c[0] + o.d[0] * sw - o.n[0] * 0.5, o.c[1] + o.d[1] * sw - o.n[1] * 0.5], q = [o.c[0] + o.d[0] * sw + o.n[0] * M.randOeff, o.c[1] + o.d[1] * sw + o.n[1] * M.randOeff];
          for (const w of wl) { if (w.g !== g || w.gel || (w.trenn && o.art === 'fenster')) continue; const t = schnitt(w.A, w.B, p, q); if (t !== null) sperrt.push([w, t]); } } }   // Wohnungstrennwände bleiben zu (WH14)
      // Wände längs neben einer Tür (bis 0,45 m neben dem Weg 0,2–1,3 m hinter der Tür) bekommen dort eine Lücke
      for (const o of O) { if (o.art === 'fenster') continue; const g = ebeneVon(o.y0 + 0.05);
        for (const w of wl) { if (w.g !== g || w.gel) continue; const dx = w.B[0] - w.A[0], dz = w.B[1] - w.A[1], l2 = dx * dx + dz * dz || 1; let t0 = null, t1 = null;
          for (let tt = 0.1; tt <= 1.31; tt += 0.05) { const x = o.c[0] + o.n[0] * tt, z = o.c[1] + o.n[1] * tt, t = Math.max(0, Math.min(1, ((x - w.A[0]) * dx + (z - w.A[1]) * dz) / l2)), d = Math.hypot(x - w.A[0] - t * dx, z - w.A[1] - t * dz);
            if (d < 0.45) { t0 = t0 === null ? t : Math.min(t0, t); t1 = t1 === null ? t : Math.max(t1, t); } }
          if (t0 !== null) { sperrt.push([w, t0]); if (t1 > t0) sperrt.push([w, t1], [w, (t0 + t1) / 2]); } } }   // ganze Strecke 0,1–1,3 m hinter der Tür frei (H1a Rest: Reststücke quer zur Tür)
      for (const [w, t] of sperrt) { const len = Math.hypot(w.B[0] - w.A[0], w.B[1] - w.A[1]) || 1, h0 = 0.75 / len; w.tueren.push([Math.max(0, t - h0), Math.min(1, t + h0)]); w.oeff = true; }
      // Erreichbarkeit (eigene Probe des Erzeugers): Flutung im Raster 0,25 m je Geschoss ab Vorplatz bzw. Außentüren; ist eine Zelle nicht erreicht,
      // bekommt die Wand zu einer erreichten Zelle derselben Wohnung (sonst einer beliebigen) eine Tür; bleibt sie unerreichbar, ist sie kein Raum (Abseite).
      const zw = zellen.map(z => z.pl.map(q => F.w(q[0], q[1])));
      const bbx = zw.map(pl => [Math.min(...pl.map(q => q[0])), Math.max(...pl.map(q => q[0])), Math.min(...pl.map(q => q[1])), Math.max(...pl.map(q => q[1]))]);
      const eigG = ownG;
      const zFach = new Map(); bbx.forEach((b, c) => { for (let i = Math.floor(b[0] / 2); i <= Math.floor(b[1] / 2); i++) for (let j = Math.floor(b[2] / 2); j <= Math.floor(b[3] / 2); j++) { const k = i * 100003 + j; if (!zFach.has(k)) zFach.set(k, []); zFach.get(k).push(c); } });   // Zellen in Fächern zu 2 m (Zeit, H1a Rest)
      const festG = g => { const L = []; for (const w of wl) { if (w.g !== g) continue; const T = w.tueren.slice().sort((a, b) => a[0] - b[0]); let x = 0; const at = t => [w.A[0] + (w.B[0] - w.A[0]) * t, w.A[1] + (w.B[1] - w.A[1]) * t];
        for (const [a, b] of T) { if (a > x + 1e-6) L.push([at(x), at(a)]); x = Math.max(x, b); } if (x < 1 - 1e-6) L.push([at(x), at(1)]); }
        const Lb = L.map(([a, b]) => [a, b, Math.min(a[0], b[0]) - 0.45, Math.max(a[0], b[0]) + 0.45, Math.min(a[1], b[1]) - 0.45, Math.max(a[1], b[1]) + 0.45]);
        const fach = new Map(); for (const w of Lb) for (let i = Math.floor(w[2] / 2); i <= Math.floor(w[3] / 2); i++) for (let j = Math.floor(w[4] / 2); j <= Math.floor(w[5] / 2); j++) { const k = i * 100003 + j; if (!fach.has(k)) fach.set(k, []); fach.get(k).push(w); }
        return { bei: (x, z) => fach.get(Math.floor(x / 2) * 100003 + Math.floor(z / 2)) || [] }; };   // Wände in Fächern zu 2 m
      const xs0 = Math.min(...P.map(q => q[0])), zs0 = Math.min(...P.map(q => q[1])), nxF = Math.ceil((Math.max(...P.map(q => q[0])) - xs0) / 0.25) + 1, nzF = Math.ceil((Math.max(...P.map(q => q[1])) - zs0) / 0.25) + 1;
      const baseC = new Uint8Array(nxF * nzF);   // Haus ohne Innenwände: im Grundriss, 0,3 m vom Rand, nicht im Treppenloch (einmal je Haus)
      const flut = g => { const st = festG(g), okC = new Uint8Array(nxF * nzF), seen = new Uint8Array(nxF * nzF);   // okC: 0 ungeprüft, 1 frei, 2 gesperrt (erst bei Bedarf gerechnet)
        const frei2 = k => { if (okC[k]) return okC[k] === 1; const x = xs0 + Math.floor(k / nzF) * 0.25, z = zs0 + (k % nzF) * 0.25; if (!baseC[k]) baseC[k] = drin(P, x, z) && randAbst(P, x, z) >= 0.3 && !loecherZ.some(Z => drin(Z, x, z)) ? 1 : 2; let f = baseC[k] === 1;
          if (f) for (const [a, b, x0, x1, z0, z1] of st.bei(x, z)) if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && abst(x, z, a, b) < 0.3 + M.wand / 2) { f = false; break; } okC[k] = f ? 1 : 2; return f; };
        const Q = [], start = (x, z) => { let bi = -1, bd = 0.2; for (let i = Math.max(0, Math.floor((x - xs0) / 0.25) - 3); i <= Math.min(nxF - 1, Math.ceil((x - xs0) / 0.25) + 3); i++) for (let j = Math.max(0, Math.floor((z - zs0) / 0.25) - 3); j <= Math.min(nzF - 1, Math.ceil((z - zs0) / 0.25) + 3); j++) { const d = Math.hypot(xs0 + i * 0.25 - x, zs0 + j * 0.25 - z); if (d < bd && frei2(i * nzF + j)) { bd = d; bi = i * nzF + j; } } if (bi >= 0 && !seen[bi]) { seen[bi] = 1; Q.push(bi); } };
        for (const t of TH) { const q = t.T.F.w(0, M.vor / 2 + 0.15); start(q[0], q[1]); }
        if (stiege && g > 0) for (const v of [-0.6, stiege.Lg + 0.6]) { const q = stiege.F.w(0, v); start(q[0], q[1]); }
        if (g === 0) for (const t of tueren) start(t.c[0] + t.n[0] * 0.9, t.c[1] + t.n[1] * 0.9);
        while (Q.length) { const k = Q.pop(), i = Math.floor(k / nzF), j = k % nzF; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nxF || b >= nzF) continue; const kk = a * nzF + b; if (!seen[kk] && frei2(kk)) { seen[kk] = 1; Q.push(kk); } } }
        const erreicht = zw.map(() => false);   // je erreichter Rasterpunkt die Zelle suchen (Rahmen zuerst)
        for (let k = 0; k < seen.length; k++) { if (!seen[k]) continue; const x = xs0 + Math.floor(k / nzF) * 0.25, z = zs0 + (k % nzF) * 0.25;
          for (const c of zFach.get(Math.floor(x / 2) * 100003 + Math.floor(z / 2)) || []) { if (erreicht[c]) continue; const b = bbx[c]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue; if (drin(zw[c], x, z)) { erreicht[c] = true; break; } } }
        return erreicht; };
      const abseite = {};   // g-Gruppe (0 oder 1 = alle Obergeschosse) → Set der Zellen ohne Weg
      if (mut !== 'keinewand') for (const gg of s > 1 ? [0, 1] : [0]) {
        for (let runde = 0; runde < 8; runde++) { const er = flut(gg), fehlt = zw.map((_, i) => i).filter(i => !er[i]); if (!fehlt.length) { abseite[gg] = new Set(); break; }
          let neu = false;
          for (const i of fehlt) { const own = eigG(zellen[i], gg); let best = null;
            const bi = bbx[i]; for (const w of wl) { if (w.g !== gg || w.gel) continue; if (Math.max(w.A[0], w.B[0]) < bi[0] - 0.6 || Math.min(w.A[0], w.B[0]) > bi[1] + 0.6 || Math.max(w.A[1], w.B[1]) < bi[2] - 0.6 || Math.min(w.A[1], w.B[1]) > bi[3] + 0.6) continue; const len = Math.hypot(w.B[0] - w.A[0], w.B[1] - w.A[1]); if (len < 1.3) continue; const nx = -(w.B[1] - w.A[1]) / len, nz = (w.B[0] - w.A[0]) / len;
              for (let t = 0.65 / len; t <= 1 - 0.65 / len; t += 0.4 / len) { const m = [w.A[0] + (w.B[0] - w.A[0]) * t, w.A[1] + (w.B[1] - w.A[1]) * t];
                for (const sg of [1, -1]) { const a = [m[0] + nx * 0.5 * sg, m[1] + nz * 0.5 * sg], b = [m[0] - nx * 0.5 * sg, m[1] - nz * 0.5 * sg];
                  if (!drin(zw[i], a[0], a[1]) || randAbst(P, a[0], a[1]) < 0.45) continue; const j = zw.findIndex((pl, jj) => jj !== i && er[jj] && b[0] >= bbx[jj][0] && b[0] <= bbx[jj][1] && b[1] >= bbx[jj][2] && b[1] <= bbx[jj][3] && drin(pl, b[0], b[1])); if (j < 0 || randAbst(P, b[0], b[1]) < 0.45) continue;
                  const oj = eigG(zellen[j], gg), wert = (oj === own ? 10 : (oj === 'TH' || oj === 'FLUR' ? 5 : 0)) - Math.abs(t - 0.5); if (!best || wert > best.wert) best = { wert, w, t, len }; } } }
            if (best && (best.wert >= 4 || mut === 'wohnungoffen' || !TH.length || !istWohnung(own))) { for (const w of wl) if (w.g === gg || (gg === 1 && w.g > 1)) if (Math.hypot(w.A[0] - best.w.A[0], w.A[1] - best.w.A[1]) < 1e-6 && Math.hypot(w.B[0] - best.w.B[0], w.B[1] - best.w.B[1]) < 1e-6) w.tueren.push([best.t - 0.6 / best.len, best.t + 0.6 / best.len]); neu = true; } }
          if (!neu || runde === 7) { abseite[gg] = new Set(fehlt); break; } } }
      // feste Teile (für frei und strahl): Wandstücke zwischen den Türen; über Türen Sturz (nur strahl)
      const stuecke = [], stuerze = [];
      for (const w of wl) { const T = w.tueren.slice().sort((a, b) => a[0] - b[0]); let x = 0; const at = t => [w.A[0] + (w.B[0] - w.A[0]) * t, w.A[1] + (w.B[1] - w.A[1]) * t];
        for (const [a, b] of T) { if (a > x + 1e-6) stuecke.push({ A: at(x), B: at(a), g: w.g, gel: w.gel }); if (!w.gel) stuerze.push({ A: at(Math.max(a, x)), B: at(b), g: w.g, voll: !!w.oeff }); x = Math.max(x, b); }
        if (x < 1 - 1e-6) stuecke.push({ A: at(x), B: at(1), g: w.g, gel: w.gel }); }
      const jeG = []; for (let g = 0; g < s; g++) jeG.push({ st: stuecke.filter(q => q.g === g), sz: stuerze.filter(q => q.g === g && !q.voll) });

      // 5. Räume je Geschoss
      const raeume = [], treppenPoly = loecherZ.slice();
      const flurZ = stiege ? zellen.findIndex(z => { const q = stiege.F.w(0, -0.5); return drin(z.pl.map(p => F.w(p[0], p[1])), q[0], q[1]); }) : -1;
      for (let g = 0; g < s; g++) { if (mut === 'keinegeschosse' && g > 0) break;
        zellen.forEach((z, zi) => { if ((abseite[Math.min(g, 1)] || new Set()).has(zi) && !(g === 0 && z.tuerHinter)) return; const poly = z.pl.map(q => F.w(q[0], q[1])); const r = { id: h.nr + '-G' + g + '-' + zi, geschoss: g, y: r3(Y[g]), poly };
          if (z.th) { r.art = mut === 'ohnetreppenhaus' ? 'flur' : 'treppenhaus'; if (s > 1) r.loecher = [z.th.T.zone]; }
          else if (zi === flurZ && g === 0) r.art = mut === 'ohnetreppenhaus' ? 'flur' : 'treppenhaus';
          else if (stiege && g > 0 && (stiege.zone.some(p => drin(poly, p[0], p[1])) || poly.some(p => drin(stiege.zone, p[0], p[1])))) r.art = 'flur';   // Raum mit der Stiege: Flur, kein Wohnraum
          else { const o = ownG(z, g), w = wohnungVon(o, g); if (z.schmal && istWohnung(o)) return;   // Nische: Boden ja, eigener Raum nein (WH20)
            if (z.eingang && istWohnung(o)) { r.art = 'flur'; raeume.push(r); return; }
            if (w) { r.art = 'wohnen'; r.wohnung = w; } else if (mut === 'jederaum' && istWohnung(o)) { r.art = 'wohnen'; r.wohnung = r.id; } else r.art = o === 'FLUR' ? 'flur' : o.indexOf('L:') === 0 ? 'laden' : 'raum'; }
          if (stiege && s > 1) r.loecher = (r.loecher || []).concat([stiege.zone]);
          raeume.push(r); }); }
      // letzte Stufe: Wohnung unter wohnMin nach den Räumen (nach Abseiten und Nischen) wird Kammer der kleinsten Wohnung am selben Treppenhaus, die danach höchstens wohnMax hat
      if (mut !== 'eineWohnung' && mut !== 'jederaum') for (let g = 0; g < s; g++) { const W = {}; for (const r of raeume) if (r.geschoss === g && r.wohnung) W[r.wohnung] = (W[r.wohnung] || 0) + flaeche(r.poly);
        for (const w of Object.keys(W).sort((x, y) => W[x] - W[y])) { if (W[w] >= M.wohnMin || !W[w]) continue; const ti = (w.split('-').pop().match(/^T\d+/) || [''])[0]; if (!ti) continue;
          const zu = Object.keys(W).filter(x => x !== w && W[x] > 0 && (x.split('-').pop().match(/^T\d+/) || [''])[0] === ti).sort((x, y) => W[x] - W[y]).find(x => W[x] + W[w] <= M.wohnMax); if (!zu) continue;
          for (const r of raeume) if (r.geschoss === g && r.wohnung === w) r.wohnung = zu; W[zu] += W[w]; W[w] = 0; } }
      const bodenLoch = mut === 'bodenloch' && zellen.length ? (() => { const z = zellen.find(q => !q.th) || zellen[0], c = z.pl.reduce((s, q) => [s[0] + q[0] / z.pl.length, s[1] + q[1] / z.pl.length], [0, 0]), m = F.w(c[0], c[1]); return [[m[0] - 0.4, m[1] - 0.4], [m[0] + 0.4, m[1] - 0.4], [m[0] + 0.4, m[1] + 0.4], [m[0] - 0.4, m[1] + 0.4]]; })() : null;

      // 6. H2a Ladenräume je Ladenart (Lauf H 9, Bauzettel Abschnitt H2): Verkaufsraum, Tresen, Lager – eigenes Modul innen_laden.js
      const laeden = [], moebel = [];
      if (LADEN) LA.einrichten({ h, P, Y, O, zellen, F, raeume, jeG, zonen: loecherZ, stiegeZ: stiege ? stiege.zone : null, ownG, art: S.ladenArt || {}, lt: LT[h.nr] || [], mut, hf: HF ? hfPunkte : null, laeden, moebel, stuecke, stuerze, geo: { drin, abst, randAbst, schnitt, flaeche, rahmen, r3 } });
      const aus = { nr: h.nr, raeume, laeden, moebel, oeffnungen: O.map(o => o.ac ? { art: o.art, c: o.c, b: o.b, y0: o.y0, y1: o.y1, i: o.i, r: o.r, ac: o.ac, hf: o.hf } : { art: o.art, c: o.c, b: o.b, y0: o.y0, y1: o.y1, i: o.i, r: o.r })   /* MH-H HF: ac = Achsmitte (Feld der Schicht H1b), hf = Rolle im Raster */   /* i, r: Wand und Rolle für H1b (Fenster als Öffnungen) */, treppen: treppenPoly.map(poly => ({ poly })),
        waende: stuecke.filter(q => !q.gel).map(q => ({ a: q.A.map(r3), b: q.B.map(r3), y0: r3(Y[q.g]), y1: r3(Y[q.g] + hoeheG(q.g)) })),
        gelaender: stuecke.filter(q => q.gel).map(q => ({ a: q.A.map(r3), b: q.B.map(r3), y: r3(Y[q.g]) })),
        laeufe: laeufe.map(q => ({ art: q.art, poly: [q.T.F.w(q.u0, q.v0), q.T.F.w(q.u1, q.v0), q.T.F.w(q.u1, q.v1), q.T.F.w(q.u0, q.v1)], y0: r3(q.y(q.v0 + 1e-6)), y1: r3(q.y(q.v1 - 1e-6)) })) };
      const oJe = {}; for (const o of O) (oJe[o.i] = oJe[o.i] || []).push(o);
      return { h, P, Y, s, O, oJe, laeufe, TH, jeG, ebeneVon, hoeheG, bodenLoch, aus, zonen: loecherZ, moebel };
    }
    const hol = nr => { if (cache[nr] !== undefined) return cache[nr]; if (!idx[nr]) return (cache[nr] = null); zugaenge(idx[nr].haus); const v = vorbau[nr]; delete vorbau[nr]; return (cache[nr] = v || bau(idx[nr])); };

    function boden(nr, x, z, y) { const b = hol(nr); if (!b || !drin(b.P, x, z)) return null; let best = null; const nimm = v => { if (v <= y + M.stufe + 1e-9 && (best === null || v > best)) best = v; };
      const imLoch = b.zonen.some(Z => drin(Z, x, z));
      if (!imLoch && !(b.bodenLoch && drin(b.bodenLoch, x, z))) for (const yy of b.Y) nimm(yy);
      else if (b.bodenLoch && !imLoch) for (let g = 1; g < b.s; g++) nimm(b.Y[g]);
      if (imLoch) for (const q of b.laeufe) { const l = q.T.F.l(x, z); if (l[0] >= q.u0 - 0.005 && l[0] <= q.u1 + 0.005 && l[1] >= q.v0 - 0.005 && l[1] <= q.v1 + 0.005) nimm(q.y(Math.min(Math.max(l[1], q.v0 + 1e-6), q.v1 - 1e-6))); }
      return best === null ? null : r3(best); }
    function frei(nr, x, z, y, r) { const b = hol(nr); if (!b || !drin(b.P, x, z) || randAbst(b.P, x, z) < r) return false;
      const g = b.ebeneVon(y); for (const q of b.jeG[g].st) if (abst(x, z, q.A, q.B) < r + M.wand / 2) return false;
      if (mut !== 'moebelweg') for (const m of b.moebel) if (m.y1 > y + 0.05 && m.y0 < y + 1.8 && (drin(m.poly, x, z) || randAbst(m.poly, x, z) < r)) return false;   /* H2a: Möbel sperren */
      return true; }
    function strahl(nr, a, c) { const b = hol(nr); if (!b) return true; const P = b.P, p = [a[0], a[2]], q = [c[0], c[2]], h = b.h;
      for (let i = 0; i < P.length; i++) { if (mut === 'wandloch' && i === 0) continue; const A = P[i], B = P[(i + 1) % P.length], t = schnitt(p, q, A, B); if (t === null) continue;
        const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, yy = a[1] + (c[1] - a[1]) * t; if (yy < h.z - 0.01 || yy > h.z + h.hoehe) continue;
        const lw = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, dw = [(B[0] - A[0]) / lw, (B[1] - A[1]) / lw];   // Lage längs der Wand in Richtung dieser Wand (Befund 17: Öffnung einer Nachbarwand zählt nicht)
        const durch = (b.oJe[i] || []).some(o => Math.abs((x - o.c[0]) * dw[0] + (z - o.c[1]) * dw[1]) <= o.b / 2 && yy >= o.y0 && yy <= o.y1);
        if (!durch) return false; }
      // Innenwände: Stücke über die ganze Geschosshöhe, Stürze über den Türen
      for (let g = 0; g < b.s; g++) { const y0 = b.Y[g], y1 = y0 + b.hoeheG(g);
        for (const w of b.jeG[g].st) { if (w.gel) continue; const t = schnitt(p, q, w.A, w.B); if (t === null) continue; const yy = a[1] + (c[1] - a[1]) * t; if (yy >= y0 && yy < y1) return false; }
        for (const w of b.jeG[g].sz) { const t = schnitt(p, q, w.A, w.B); if (t === null) continue; const yy = a[1] + (c[1] - a[1]) * t; if (yy >= y0 + M.tuerIH && yy < y1) return false; } }
      // H2a: Möbel halten den Strahl zwischen y0 und y1 (Tresen: halbe Deckung)
      for (const m of b.moebel) { const Q = m.poly; for (let i = 0; i < Q.length; i++) { const t = schnitt(p, q, Q[i], Q[(i + 1) % Q.length]); if (t === null) continue; const yy = a[1] + (c[1] - a[1]) * t; if (yy >= m.y0 && yy <= m.y1) return false; } }
      // Decken und Dach (Treppenloch offen)
      const ys = b.Y.slice(1).concat([h.z + h.hoehe]);
      for (const yd of ys) { if ((a[1] - yd) * (c[1] - yd) >= 0) continue; const t = (yd - a[1]) / (c[1] - a[1]), x = a[0] + (c[0] - a[0]) * t, z = a[2] + (c[2] - a[2]) * t;
        if (drin(P, x, z) && !(yd < h.z + h.hoehe - 1e-6 && b.zonen.some(Z => drin(Z, x, z)))) return false; }
      return true; }
    // H1c (Lauf H 7): Figur mit Radius r am Rand des Körpers – frei nur, wo jedes Stück der Außenwand bis r neben ihr in einer Tür oder einem Durchgang liegt,
    // die vom Boden (±0,1 m) bis mindestens 1,8 m darüber offen ist (Fenster zählen nicht); Innenwände des Geschosses wie frei(). Innen wie außen gültig.
    function durch(nr, x, z, y, r) { const b = hol(nr); if (!b) return false; const P = b.P;
      for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
        const t = (x - A[0]) * ux + (z - A[1]) * uz, q = -(x - A[0]) * uz + (z - A[1]) * ux, tc = Math.max(0, Math.min(L, t));
        if (Math.hypot(A[0] + ux * tc - x, A[1] + uz * tc - z) >= r) continue;
        const hb = Math.sqrt(Math.max(0, r * r - q * q)), u0 = Math.max(0, t - hb), u1 = Math.min(L, t + hb);
        const offen = (b.oJe[i] || []).some(o => (o.art === 'tuer' || o.art === 'durchgang') && o.y0 <= y + 0.1 && o.y1 >= y + 1.8 && (() => { const ou = (o.c[0] - A[0]) * ux + (o.c[1] - A[1]) * uz; return u0 >= ou - o.b / 2 - 1e-6 && u1 <= ou + o.b / 2 + 1e-6; })());
        if (!offen) return false; }
      const g = b.ebeneVon(y); for (const q of b.jeG[g].st) if (abst(x, z, q.A, q.B) < r + M.wand / 2) return false; return true; }
    return {
      haus(nr) { const b = hol(nr); return b ? JSON.parse(JSON.stringify(b.aus)) : null; },
      boden, frei, strahl, durch,
      vergiss(nr) { delete cache[nr]; },   // Abbau außerhalb des Umkreises (H1c)
      M
    };
  }

  const InnenGen = { erstelle, M };
  if (typeof module !== 'undefined' && module.exports) module.exports = { InnenGen }; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.InnenGen = InnenGen; }
})(typeof window !== 'undefined' ? window : globalThis);
