// THE BLOCK – Strang H, H2a: Ladenräume je Ladenart (Lauf H 9, Auftrag 2026-12-09-1149-h2; Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H2,
// Wahlen WH40–WH47). Wird vom Raum-Erzeuger innen_gen.js je Körper aufgerufen, nachdem Räume und Wände stehen; ändert nur die Felder der EG-Räume des Ladens
// (art „laden“, laden, rolle „verkauf“/„lager“) und legt Möbel (Tresen, Regal, Tisch, Platz) und Plätze (Kunde, Verkäufer, Kasse) an. Kein Zufall, keine Uhr.
// Vorbild: architektur.md 4 („Ein Innenraum je Marke oder Ladenart, den sich alle Filialen teilen“, Studie R35) und 5a (Laden mit Hinterzimmer, Kneipe);
// mechaniken-plan.md Strang H, H2 („Verkäufer hinter der Theke, Waren an der Wand“ – Verkäufer und Waren selbst kommen mit H2b).
(function (wurzel) {
  'use strict';
  // Vorlage je Ladenart (WH40); fehlt die Art: theke
  const VORLAGE = {
    theke: ['kiosk', 'spaeti', 'eckladen', 'baeckerei', 'fleischer', 'apotheke', 'drogerie', 'blumen', 'getraenke', 'optiker', 'uhren', 'buchladen', 'mixtape', 'videothek', 'elektro',
      'klamotten', 'schuhe', 'troedel', 'pfandhaus', 'sexshop', 'supermarkt', 'schuhreparatur'],
    gast: ['kneipe', 'hafenkneipe', 'cafe', 'imbiss', 'currywurst'],
    schalter: ['bank', 'post', 'reisebuero', 'wettbuero', 'fahrschule', 'hotel', 'spielhalle'],
    bedienen: ['friseur', 'waschsalon', 'sonnenstudio', 'tattoo'],
    halle: ['werkstatt', 'lager', 'reifen', 'schlosserei', 'spedition', 'bootswerft', 'boxkeller'] };
  const VA = {}; for (const v in VORLAGE) for (const a of VORLAGE[v]) VA[a] = v;
  // Maße (WH41): Tresen 1,0 m hoch, 0,6 m tief; Verkäufergang 0,9 m; Durchgang am Ende 0,9 m; Regal 0,4 m tief, 2,0 m hoch; Kundenzone ab 1,3 m hinter der Tür
  const MASS = { tresH: 1.0, tresT: 0.6, gang: 0.9, durch: 0.9, regalT: 0.4, regalH: 2.0, tuerFrei: 1.3, kunde: 1.0, tisch: 0.8, tischH: 0.75, platz: 0.6, platzH: 0.5,
    lmax: { theke: 3.2, gast: 4.0, schalter: 99, bedienen: 1.6 }, schritt: 0.1, flut: 0.2, r: 0.3, fensterRand: 0.3, halleTeil: 150, halleLaden: 250 };   // fensterRand: Öffnung beginnt bis rund 0,2 m über der gemalten Brüstung (WH63)

  const NB_I = [1, -1, 0, 0], NB_J = [0, 0, 1, -1];   /* Lauf H 13 (Zeit): Nachbarn ohne neue Felder je Punkt, gleiche Reihenfolge */
  function einrichten(E) {
    let hfJetzt = [];   // MH-H HF (Lauf H 25): Punkte hinter den Schaufenstern des Ladens, der gerade eingerichtet wird (nur mit Fassaden-Plan, E.hf)
    const { h, P, O, zellen, F, raeume, jeG, zonen, ownG, art, mut, laeden, moebel } = E, { drin, abst, randAbst, rahmen, flaeche, r3 } = E.geo;
    const RG = raeume.filter(r => r.geschoss === 0), zi = r => +r.id.split('-').pop(), z = h.z;
    const st0 = jeG[0].st.filter(q => !q.gel), sz0 = jeG[0].sz, gel0 = jeG[0].st.filter(q => q.gel);
    const tuerenEG = O.filter(o => (o.art === 'tuer' || o.art === 'durchgang') && Math.abs(o.y0 - z) < 0.3);
    // Ladentüren: jede Tür mit Laden; dazu Läden der Karte, deren Tür auf eine vorhandene Tür fiel (≤ 1,5 m)
    const wunsch = []; for (const o of tuerenEG) if (o.laden) wunsch.push({ id: o.laden, o });
    for (const t of (E.lt || [])) if (t[2] && !wunsch.some(w => w.id === t[2])) { let b = null, bd = 1.5; for (const o of tuerenEG) { if (o.art !== 'tuer') continue; const d = Math.hypot(o.c[0] - t[0], o.c[1] - t[1]); if (d < bd) { bd = d; b = o; } } if (b) wunsch.push({ id: t[2], o: b }); }
    for (const l of h.laeden || []) if (l.tuer && !wunsch.some(w => w.id === l.id)) { let b = null, bd = 1.5; for (const o of tuerenEG) { if (o.art !== 'tuer') continue; const d = Math.hypot(o.c[0] - l.tuer[0], o.c[1] - l.tuer[1]); if (d < bd) { bd = d; b = o; } } if (b) wunsch.push({ id: l.id, o: b }); }
    if (!wunsch.length) return;
    const raumBei = (x, q) => RG.find(r => drin(r.poly, x, q));
    /* Lauf H 13 (Zeit): Räume in Fächern zu 2 m – liefert wie die Suche der Reihe nach den ersten Raum der Liste, der den Punkt enthält (Liste je Fach aufsteigend) */
    const raumFinder = (L) => { const bb = L.map(r => { const a = r.poly.map(q => q[0]), b = r.poly.map(q => q[1]); return [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)]; }), M2 = new Map();
      bb.forEach((b, i) => { for (let fi = Math.floor(b[0] / 2); fi <= Math.floor(b[1] / 2); fi++) for (let fj = Math.floor(b[2] / 2); fj <= Math.floor(b[3] / 2); fj++) { const k = fi * 100003 + fj; if (!M2.has(k)) M2.set(k, []); M2.get(k).push(i); } });
      const finde = (x, q) => { const C = M2.get(Math.floor(x / 2) * 100003 + Math.floor(q / 2)); if (C) for (const i of C) { const b = bb[i]; if (x >= b[0] && x <= b[1] && q >= b[2] && q <= b[3] && drin(L[i].poly, x, q)) return i; } return -1; };
      finde.in = (i, x, q) => { const b = bb[i]; return x >= b[0] && x <= b[1] && q >= b[2] && q <= b[3] && drin(L[i].poly, x, q); }; return finde; };
    // Wandstücke in Fächern (Zeit): Abfragen bis 1 m Abstand sehen alle Stücke der 9 Nachbarfächer
    const FW = 1; /* Lauf H 13 (Zeit): Fächer 1 m – ein Stück näher als 1 m liegt mit einem Punkt in den 9 Nachbarfächern; weiter weg zählt ohnehin 1 */ const fach = (L) => { const M2 = new Map(); for (const w of L) { const i0 = Math.floor(Math.min(w.A[0], w.B[0]) / FW), i1 = Math.floor(Math.max(w.A[0], w.B[0]) / FW), j0 = Math.floor(Math.min(w.A[1], w.B[1]) / FW), j1 = Math.floor(Math.max(w.A[1], w.B[1]) / FW);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * 100003 + j; if (!M2.has(k)) M2.set(k, []); M2.get(k).push(w); } }
      return (x, q) => { const fi = Math.floor(x / FW), fj = Math.floor(q / FW); let m = 1; for (let i = fi - 1; i <= fi + 1; i++) for (let j = fj - 1; j <= fj + 1; j++) { const L2 = M2.get(i * 100003 + j); if (L2) for (const w of L2) m = Math.min(m, abst(x, q, w.A, w.B)); } return m; }; };   /* Lauf H 13 (Zeit): ohne Menge – ein Stück in zwei Fächern ändert das Minimum nicht */
    let wandAbst = fach(st0.concat(sz0)), geschlossen = fach(st0.concat(sz0, gel0)), festAbst = fach(st0.concat(gel0));
    const neuFach = () => { wandAbst = fach(st0.concat(sz0)); geschlossen = fach(st0.concat(sz0, gel0)); festAbst = fach(st0.concat(gel0)); };
    const zoneAbst = (x, q) => { let m = 1e9; for (const Z of zonen) { const d = drin(Z, x, q) ? 0 : randAbst(Z, x, q); m = Math.min(m, Z === E.stiegeZ ? d : d + 1.2); } return m; };   // Treppenhäuser sind ummauert: dort reicht der Wandabstand
    const mitteR = r => r.poly.reduce((a2, q) => [a2[0] + q[0] / r.poly.length, a2[1] + q[1] / r.poly.length], [0, 0]);
    // Stücke einer Raumkante, hinter denen ein anderer Raum der Liste liegt (0,25 m Schritte, 0,15 m daneben)
    const gemeinsam = (A, L) => { const out = []; for (let i = 0; i < A.poly.length; i++) { const a = A.poly[i], b = A.poly[(i + 1) % A.poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) continue;
        const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let nn = [-d[1], d[0]]; { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (drin(A.poly, m[0] + nn[0] * 0.15, m[1] + nn[1] * 0.15)) nn = [d[1], -d[0]]; }
        const n2 = Math.max(1, Math.round(l / 0.25)); let lauf = null;
        for (let k = 0; k <= n2; k++) { const t = k < n2 ? (k + 0.5) / n2 : null, p = t === null ? null : [a[0] + (b[0] - a[0]) * t + nn[0] * 0.15, a[1] + (b[1] - a[1]) * t + nn[1] * 0.15], B = p && wandAbst(p[0] - nn[0] * 0.15, p[1] - nn[1] * 0.15) > 0.12 && L.find(r => r !== A && drin(r.poly, p[0], p[1]));   // nur offene Stücke (keine Wand, kein Sturz schon da)
          if (B && lauf && lauf.B === B) lauf.t1 = (k + 1) / n2; else { if (lauf) out.push(lauf); lauf = B ? { a, b, B, t0: k / n2, t1: (k + 1) / n2 } : null; } } }
      return out; };
    function lagerWand(verkauf, r0, flE, o, hp, lager0, flutPruef) {
      // Weg-Probe nach dem Einziehen (Raster 0,2 m, Figur r 0,3 an festen Teilen): ohne Tür (Sturz sperrt, wandAbst) erreicht hp alle übrigen Räume,
      // mit Tür (festAbst) auch C – sonst die Wand zurücknehmen (101608: Graph verbunden, Weg nicht)
      const probe = (alle, mitTuer, ziele, frueh) => { const xs = [], zs = []; for (const r of alle) for (const q of r.poly) { xs.push(q[0]); zs.push(q[1]); } const gx = Math.min(...xs), gz = Math.min(...zs), S2 = 0.2, nx2 = Math.ceil((Math.max(...xs) - gx) / S2) + 1, nz2 = Math.ceil((Math.max(...zs) - gz) / S2) + 1;
        const RF2 = raumFinder(alle), inR = RF2.in;   /* Lauf H 13 (Zeit): Räume in Fächern */
        const ok = (x, q) => RF2(x, q) >= 0 && randAbst(P, x, q) >= MASS.r && (mitTuer ? festAbst(x, q) >= MASS.r + 0.05 : wandAbst(x, q) > 0.15);
        /* Lauf H 13 (Zeit): frueh – nur „irgendein Ziel erreicht?“ gefragt: Halt beim ersten erreichten Punkt in einem Ziel (erster Raum der Liste); sonst wie vorher bis zum Ende */
        const zielI = frueh ? new Set(ziele.map(r => alle.indexOf(r))) : null, trifft = k => { const ri = RF2(gx + Math.floor(k / nz2) * S2, gz + (k % nz2) * S2); return ri >= 0 && zielI.has(ri) ? alle[ri] : null; };
        const v = new Uint8Array(nx2 * nz2), L = []; let bd = 0.5, b0 = -1; const ih = Math.floor((hp[0] - gx) / S2), jh = Math.floor((hp[1] - gz) / S2); for (let i = Math.max(0, ih - 4); i < Math.min(nx2, ih + 6); i++) for (let j = Math.max(0, jh - 4); j < Math.min(nz2, jh + 6); j++) {   /* Lauf H 13 (Zeit): nur Punkte bis 0,5 m um hp (gleiche Reihenfolge) */ const x = gx + i * S2, q = gz + j * S2, d = Math.hypot(x - hp[0], q - hp[1]); if (d < bd && ok(x, q)) { bd = d; b0 = i * nz2 + j; } }
        if (b0 < 0) return false; v[b0] = 1; L.push(b0); if (frueh) { const t0 = trifft(b0); if (t0) return new Set([t0]); }
        while (L.length) { const k = L.pop(), i = Math.floor(k / nz2), j = k % nz2; for (let nb4 = 0, di = 1, dj = 0; nb4 < 4; nb4++, di = NB_I[nb4], dj = NB_J[nb4]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx2 || b >= nz2) continue; const k2 = a * nz2 + b; if (v[k2]) continue; v[k2] = 2; if (ok(gx + a * S2, gz + b * S2)) { v[k2] = 1; L.push(k2); if (frueh) { const t1 = trifft(k2); if (t1) return new Set([t1]); } } } }
        /* Lauf H 13 (Zeit): einmal über die erreichten Punkte, je Punkt nur die noch nicht gefundenen Ziele (gleiches Ergebnis wie je Ziel über alle Punkte) */
        const zi2 = ziele.map(r => alle.indexOf(r)), gef = new Set(); let offen2 = ziele.length;
        for (let k = 0; k < v.length && offen2; k++) { if (v[k] !== 1) continue; const x = gx + Math.floor(k / nz2) * S2, q = gz + (k % nz2) * S2;
          for (let t = 0; t < ziele.length; t++) { const r = ziele[t]; if (gef.has(r)) continue; if (zi2[t] >= 0 ? inR(zi2[t], x, q) : drin(r.poly, x, q)) { gef.add(r); offen2--; } } }
        return new Set(ziele.filter(r => gef.has(r))); };
      const tz = zonen.concat(E.stiegeZ ? [E.stiegeZ] : []);
      /* Lauf H 14 (WH69): zweiter Durchgang, nur wenn der erste nichts fand – an ein ummauertes Treppenhaus (zonen, nicht die offene Stiege im Laden) darf das Lager
         grenzen (107397: der einzige Raum hinten lag hinter der Wand des Treppenhauses); es darf es nur nicht überdecken */
      const kandF = streng => verkauf.filter(r => r !== r0 && flaeche(r.poly) >= 4 && flaeche(r.poly) <= 0.4 * flE
        && !tz.some(Z => (streng || Z === E.stiegeZ ? Z.some(q => drin(r.poly, q[0], q[1]) || randAbst(r.poly, q[0], q[1]) < 0.5) : Z.some(q => drin(r.poly, q[0], q[1]) && randAbst(r.poly, q[0], q[1]) > 0.05)) || r.poly.some(q => drin(Z, q[0], q[1]) && randAbst(Z, q[0], q[1]) > (streng || Z === E.stiegeZ ? -1 : 0.05)))
        && !O.some(t => (t.art === 'tuer' || t.art === 'durchgang') && Math.abs(t.y0 - z) < 0.3 && randAbst(r.poly, t.c[0], t.c[1]) < 0.6)
        && !hfJetzt.some(q => drin(r.poly, q[0], q[1])))   /* MH-H HF: kein neues Lager hinter einem Schaufenster der Ladenzone */
        .sort((p2, q2) => { const a2 = mitteR(p2), b2 = mitteR(q2); return Math.hypot(b2[0] - o.c[0], b2[1] - o.c[1]) - Math.hypot(a2[0] - o.c[0], a2[1] - o.c[1]); });
      const kand1 = kandF(true);   /* Lauf H 14 (Zeit): der zweite Durchgang wird erst gerechnet, wenn der erste nichts fand */
      if (lager0.length) { const er = probe(verkauf.concat(lager0), true, lager0, true); if (!er || er.size) return null; }   // es gibt schon ein erreichbares Lager (sonst sind die Räume Nebenräume ohne Weg, 107008)
      /* MH-H Lager offen (Lauf H 29, WH114; Frage 10 beantwortet 10.12., 01:4x: „Läden ohne Lager bekommen hinten einen offenen Bereich, keine neuen Wände“ – WH66 gekippt):
         derselbe Kandidat wie vorher (entferntester Raum, Regeln von kandF), aber ohne Wand und Tür: er wird Lager, wenn der Rest ohne ihn verbunden bleibt, er mit dem
         Verkauf auf ≥ 1,0 m offen ist (gemeinsam: Stücke ohne Wand und Sturz) und die Flutung des Ladens ihn erreicht. Die alte Wand nur noch als Gegenprobe 'lagerwand'. */
      if (mut !== 'lagerwand' && mut !== 'lagertuerzu' && mut !== 'ohnelagerflut' && mut !== 'ohnezone2') {   // die alten Gegenproben gehören zur Wand (WH66/WH69/WH71) und laufen mit ihr; offen braucht kein Laden den zweiten Durchgang (ohnezone2 offen: alles grün, Lauf H 29)
        const kAll = kand1.concat(kandF(false).filter(r => !kand1.includes(r)));
        if (mut === 'lagervorn') kAll.reverse();   // Gegenprobe HL18: nächster statt entferntester Raum
        for (const C of kAll) {
          const rest = verkauf.filter(r => r !== C), nb = new Map(rest.map(r => [r, new Set(gemeinsam(r, rest).map(g2 => g2.B))]));
          const seen2 = new Set([r0]), L2 = [r0]; while (L2.length) { const r = L2.pop(); for (const q of nb.get(r) || []) if (!seen2.has(q)) { seen2.add(q); L2.push(q); } }
          if (seen2.size !== rest.length) continue;
          const G2 = gemeinsam(C, verkauf), laenge = g2 => Math.hypot(g2.b[0] - g2.a[0], g2.b[1] - g2.a[1]) * (g2.t1 - g2.t0);
          if (G2.reduce((a2, g2) => a2 + laenge(g2), 0) < 1.0) continue;
          if (flutPruef && !flutPruef(C)) continue;
          // Zugang frei von Möbeln: quer durch die Mitte jedes offenen Stücks ab 0,6 m eine Strecke 1,0 m (wie die Lagertür; 101608: ein Regal an der offenen Kante sperrte Lager und Nachbarraum)
          for (const g2 of G2) { if (laenge(g2) < 0.6) continue; const l = Math.hypot(g2.b[0] - g2.a[0], g2.b[1] - g2.a[1]), tm = (g2.t0 + g2.t1) / 2;
            const mm = [g2.a[0] + (g2.b[0] - g2.a[0]) * tm, g2.a[1] + (g2.b[1] - g2.a[1]) * tm], dd = [(g2.b[0] - g2.a[0]) / l, (g2.b[1] - g2.a[1]) / l];
            lagerWege.push([[mm[0] - dd[1] * 1.0, mm[1] + dd[0] * 1.0], [mm[0] + dd[1] * 1.0, mm[1] - dd[0] * 1.0]]); }
          verkauf.splice(verkauf.indexOf(C), 1); C.lagerOffen = true; return C; }
        return null; }
      const vorT = probe(verkauf, true, verkauf), vorO = probe(verkauf, false, verkauf);   // vor jeder Wand: mit Tür (fest) bzw. ohne (Sturz sperrt)
      let kand2 = null; const kandIt = function* () { yield* kand1; kand2 = mut === 'ohnezone2' ? [] : kandF(false).filter(r => !kand1.includes(r)); yield* kand2; };
      for (const C of kandIt()) {   /* erst alle aus dem ersten Durchgang (wie vorher), dann die neuen */
        // die übrigen Räume bleiben ohne C verbunden (Raumgraph über gemeinsame Kanten)
        const rest = verkauf.filter(r => r !== C), nb = new Map(rest.map(r => [r, new Set(gemeinsam(r, rest).map(g2 => g2.B))]));
        const seen2 = new Set([r0]), L2 = [r0]; while (L2.length) { const r = L2.pop(); for (const q of nb.get(r) || []) if (!seen2.has(q)) { seen2.add(q); L2.push(q); } }
        if (seen2.size !== rest.length) continue;
        const G2 = gemeinsam(C, verkauf); if (!G2.length) continue;
        const at = (g2, t) => [g2.a[0] + (g2.b[0] - g2.a[0]) * t, g2.a[1] + (g2.b[1] - g2.a[1]) * t], laenge = g2 => Math.hypot(g2.b[0] - g2.a[0], g2.b[1] - g2.a[1]) * (g2.t1 - g2.t0);
        // schon eine Tür (Sturz) zu einem Raum des Ladens: nur die offenen Stücke schließen; sonst neue Tür im längsten offenen Stück
        const hatTuer = sz0.some(w => { const m = [(w.A[0] + w.B[0]) / 2, (w.A[1] + w.B[1]) / 2]; return randAbst(C.poly, m[0], m[1]) < 0.05 && verkauf.some(r => r !== C && randAbst(r.poly, m[0], m[1]) < 0.05); });
        const tuerK = hatTuer || mut === 'lagertuerzu' ? null : G2.slice().sort((p2, q2) => laenge(q2) - laenge(p2))[0]; if (tuerK && laenge(tuerK) < 1.6) continue;
        const neu = [], sturz = [], wegeNeu = [];
        for (const g2 of G2) { if (g2 !== tuerK) { neu.push({ A: at(g2, g2.t0), B: at(g2, g2.t1), g: 0, gel: false }); continue; }
          const l = Math.hypot(g2.b[0] - g2.a[0], g2.b[1] - g2.a[1]), tm = (g2.t0 + g2.t1) / 2, dt = 0.5 / l;
          neu.push({ A: at(g2, g2.t0), B: at(g2, tm - dt), g: 0, gel: false }, { A: at(g2, tm + dt), B: at(g2, g2.t1), g: 0, gel: false }); sturz.push({ A: at(g2, tm - dt), B: at(g2, tm + dt), g: 0 });
          const mm = at(g2, tm), dd = [(g2.b[0] - g2.a[0]) / l, (g2.b[1] - g2.a[1]) / l]; wegeNeu.push([[mm[0] - dd[1] * 1.0, mm[1] + dd[0] * 1.0], [mm[0] + dd[1] * 1.0, mm[1] - dd[0] * 1.0]]); }
        for (const w of neu) { w.A = w.A.map(r3); w.B = w.B.map(r3); jeG[0].st.push(w); st0.push(w); E.stuecke.push(w); }
        for (const w of sturz) { w.A = w.A.map(r3); w.B = w.B.map(r3); jeG[0].sz.push(w); E.stuerze.push(w); }
        neuFach();
        const restR = verkauf.filter(r => r !== C), nT = probe(verkauf, true, verkauf), nO = probe(restR, false, restR);
        if (mut === 'lagertuerzu' || vorT && vorO && nT && nO && nT.has(C) && [...vorT].every(r => nT.has(r)) && [...vorO].every(r => r === C || nO.has(r)) && (!flutPruef || flutPruef(C))) { verkauf.splice(verkauf.indexOf(C), 1); C.lagerWand = true; lagerWege.push(...wegeNeu); return C; }
        for (const w of neu) { for (const L of [jeG[0].st, st0, E.stuecke]) L.splice(L.indexOf(w), 1); } for (const w of sturz) { for (const L of [jeG[0].sz, E.stuerze]) { const i = L.indexOf(w); if (i >= 0) L.splice(i, 1); } } neuFach(); }
      return null; }
    // offene Durchgänge zwischen Räumen des EG (Öffnung ohne Sturz): wie Innentüren 0,6 m frei von Möbeln (Lauf H 12; 101608: Tresen vor dem Durchgang)
    const durchG = (E.stuerze || []).filter(w => w.g === 0 && w.voll).map(w => [(w.A[0] + w.B[0]) / 2, (w.A[1] + w.B[1]) / 2]);
    const lagerWege = [];   // je neue Lagertür die Strecke 1,0 m quer durch die Tür (frei von Möbeln, 107076: Tresen 0,65 m neben der Tür)
    const tuerErster = new Map();   // Öffnung → erster Laden an ihr (WH64)
    const fertig = new Map();   // Raum-id des Verkaufsraums → Laden (zweiter Laden im selben Raum)
    for (const W of wunsch) {
      const o = W.o, hp = [o.c[0] + o.n[0] * 0.9, o.c[1] + o.n[1] * 0.9], r0 = raumBei(hp[0], hp[1]);
      const vorlage = mut === 'vorlagegleich' ? 'theke' : (VA[art[W.id]] || 'theke');
      const eintrag = { id: W.id, art: art[W.id] || null, vorlage, tuer: { c: o.c, n: o.n, b: o.b }, verkauf: [], lager: [], kunde: null, verkaeufer: null, kasse: null, innentueren: [] };
      laeden.push(eintrag);
      // Mehrere Läden der Karte an derselben Tür (drei Plattenbauten, Frage 9; Lauf H 12, WH64, entschieden nach Vorschlag): der erste bekommt den Raum,
      // die anderen sind Läden ohne eigenen Raum (Feld ohneRaum = id des ersten) – später Ladenzeile mit eigenen Türen im Raster
      hfJetzt = (E.hf && E.hf[W.id]) || [];   // MH-H HF
      const erster = mut === 'tuerteilen' ? null : tuerErster.get(o); if (erster) { eintrag.ohneRaum = erster.id; eintrag.grund = 'teilt die Tür mit ' + erster.id; continue; } tuerErster.set(o, eintrag);
      const ladenArt = r => r.art === 'laden' || r.art === 'raum' || (r.art === 'treppenhaus' && ownG(zellen[zi(r)], 0) !== 'TH');   // Raum mit der Stiege im Laden (Haus ohne Treppenhaus)
      if (!r0 || !ladenArt(r0)) { eintrag.grund = 'hinter der Tür ' + (r0 ? r0.art : 'kein Raum'); continue; }
      const geteilt = fertig.has(r0.id) ? fertig.get(r0.id) : (r0.laden && fertig.size ? [...fertig.values()].find(e => e.id === r0.laden) || null : null);   // zweiter Laden im selben Raum oder in Räumen eines schon eingerichteten Ladens (Befund 24)   // zweiter Laden im selben Raum: eigener Tresen an der eigenen Tür (WH46)
      // Einheit: EG-Räume desselben Eigentümers (Ladenseite eines Treppenhauses bzw. ganzes EG ohne Treppenhaus)
      const own = ownG(zellen[zi(r0)], 0), einheit = RG.filter(r => ladenArt(r) && ownG(zellen[zi(r)], 0) === own);
      // Verkaufsraum: Räume, die ab der Tür ohne Wand und ohne Tür erreichbar sind (Flutung 0,25 m; Wände und Türstürze sperren)
      const flE = einheit.reduce((a2, r) => a2 + flaeche(r.poly), 0), SV = flE > 400 ? 0.4 : flE > 150 ? 0.3 : 0.25;   // Raster nach Größe (Zeit; Sperre gegen dünne Wände 0,6 × Raster)
      const xs = [], zs = []; for (const r of einheit) for (const q of r.poly) { xs.push(q[0]); zs.push(q[1]); }
      const x0 = Math.min(...xs), z0 = Math.min(...zs), nx = Math.ceil((Math.max(...xs) - x0) / SV) + 1, nz = Math.ceil((Math.max(...zs) - z0) / SV) + 1;
      const bbE = einheit.map(r => { const a = r.poly.map(q => q[0]), b = r.poly.map(q => q[1]); return [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)]; });
      const raumIdx = raumFinder(einheit);   /* Lauf H 13 (Zeit): gleiche Antwort wie die Suche der Reihe nach über bbE */
      const inEinheit = (x, q) => raumIdx(x, q) >= 0;
      const seen = new Uint8Array(nx * nz), Q = []; { let bi = -1, bd = 0.4; const i0 = Math.round((hp[0] - x0) / SV), j0 = Math.round((hp[1] - z0) / SV);
        for (let i = i0 - 2; i <= i0 + 2; i++) for (let j = j0 - 2; j <= j0 + 2; j++) { if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const x = x0 + i * SV, q = z0 + j * SV, d = Math.hypot(x - hp[0], q - hp[1]); if (d < bd && inEinheit(x, q) && wandAbst(x, q) > SV * 0.6) { bd = d; bi = i * nz + j; } }
        if (bi >= 0) { seen[bi] = 1; Q.push(bi); } }
      while (Q.length) { const k = Q.pop(), i = Math.floor(k / nz), j = k % nz;
        for (let nb4 = 0, di = 1, dj = 0; nb4 < 4; nb4++, di = NB_I[nb4], dj = NB_J[nb4]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const k2 = a * nz + b; if (seen[k2]) continue; seen[k2] = 2;
          const x = x0 + a * SV, q = z0 + b * SV; if (!inEinheit(x, q) || wandAbst(x, q) <= SV * 0.6) continue; seen[k2] = 1; Q.push(k2); } }
      const erR = new Set(); for (let k = 0; k < seen.length; k++) if (seen[k] === 1) erR.add(raumIdx(x0 + Math.floor(k / nz) * SV, z0 + (k % nz) * SV)); const erreicht = r => erR.has(einheit.indexOf(r));
      const verkauf = einheit.filter(r => r === r0 || erreicht(r)), lager0 = einheit.filter(r => !verkauf.includes(r));
      // Lauf H 15 (WH72, Frage 11 nach Vorschlag): ein kleiner Laden in einer Halle (Körper art „halle“; Ladenart mit Vorlage außer halle, dazu reifen) bekommt nur
      // den vorderen Teil: der Raum hinter der Tür und offene Nachbarn bis 150 m², dazu ein Lager hinter einer vorhandenen Tür; der Rest bleibt Halle. Zwischen Laden
      // und Halle werden die offenen Stücke zu Wand; hat ein Teil der Halle danach keine eigene Außentür, bekommt er ein Tor (2,0 m) zum Laden.
      if (!geteilt && h.art === 'halle' && mut !== 'ganzehalle' && ((VA[art[W.id]] || 'theke') !== 'halle' || art[W.id] === 'reifen')) {
        const teil = [r0]; let flT = flaeche(r0.poly); for (let i = 0; i < teil.length; i++) for (const g2 of gemeinsam(teil[i], verkauf)) { const B = g2.B; if (teil.includes(B) || flT + flaeche(B.poly) > MASS.halleTeil) continue; teil.push(B); flT += flaeche(B.poly); }
        const tuerZw = (A, B) => sz0.some(w => { const m = [(w.A[0] + w.B[0]) / 2, (w.A[1] + w.B[1]) / 2]; return randAbst(A.poly, m[0], m[1]) < 0.05 && randAbst(B.poly, m[0], m[1]) < 0.05; });
        const aussen = r => tuerenEG.some(t => { const q = [t.c[0] + t.n[0] * 0.5, t.c[1] + t.n[1] * 0.5]; return drin(r.poly, q[0], q[1]); });
        const at = (g2, t) => [r3(g2.a[0] + (g2.b[0] - g2.a[0]) * t), r3(g2.a[1] + (g2.b[1] - g2.a[1]) * t)], lang = g2 => Math.hypot(g2.b[0] - g2.a[0], g2.b[1] - g2.a[1]) * (g2.t1 - g2.t0);
        // Stücke schließen; mit breite > 0 bleibt im längsten (≥ breite + 0,6 m) eine Öffnung mit Sturz; liefert die Mitte der Öffnung oder null
        const zu = (G2, breite) => { const tk = breite ? G2.filter(g2 => lang(g2) >= breite + 0.6).sort((p2, q2) => lang(q2) - lang(p2))[0] : null; let mitte = null;
          if (breite && !tk) return null;   /* zweiter Prüfer Befund 7: kein Stück lang genug für Tür oder Tor – offen lassen statt einsperren */
          for (const g2 of G2) { if (g2 !== tk) { const w = { A: at(g2, g2.t0), B: at(g2, g2.t1), g: 0, gel: false }; jeG[0].st.push(w); st0.push(w); E.stuecke.push(w); continue; }
            const l = Math.hypot(g2.b[0] - g2.a[0], g2.b[1] - g2.a[1]), tm = (g2.t0 + g2.t1) / 2, dt = breite / 2 / l;
            for (const w of [{ A: at(g2, g2.t0), B: at(g2, tm - dt), g: 0, gel: false }, { A: at(g2, tm + dt), B: at(g2, g2.t1), g: 0, gel: false }]) { jeG[0].st.push(w); st0.push(w); E.stuecke.push(w); }
            const sw = { A: at(g2, tm - dt), B: at(g2, tm + dt), g: 0 }; jeG[0].sz.push(sw); E.stuerze.push(sw);
            mitte = at(g2, tm); const dd = [(g2.b[0] - g2.a[0]) / l, (g2.b[1] - g2.a[1]) / l]; lagerWege.push([[mitte[0] - dd[1] * (breite / 2 + 0.5), mitte[1] + dd[0] * (breite / 2 + 0.5)], [mitte[0] + dd[1] * (breite / 2 + 0.5), mitte[1] - dd[0] * (breite / 2 + 0.5)]]); }
          return mitte; };
        // Lager: ein Raum hinter einer vorhandenen Tür des Ladens; sonst der kleinste offene Nachbar ohne Außentür, abgetrennt mit Wand und Tür (1,0 m)
        let lagT = lager0.concat(verkauf).filter(r => !teil.includes(r) && flaeche(r.poly) >= 4 && teil.some(A => tuerZw(A, r)) && flT + flaeche(r.poly) <= MASS.halleLaden).sort((p2, q2) => flaeche(p2.poly) - flaeche(q2.poly))[0];
        if (!lagT && flT + 4 <= MASS.halleLaden) { const offenN = []; for (const A of teil) for (const g2 of gemeinsam(A, verkauf)) if (!teil.includes(g2.B) && !offenN.includes(g2.B) && !aussen(g2.B) && flT + flaeche(g2.B.poly) <= MASS.halleLaden) offenN.push(g2.B);
          lagT = offenN.sort((p2, q2) => flaeche(p2.poly) - flaeche(q2.poly))[0] || null;
          if (lagT) { const G2 = []; for (const A of teil) for (const g2 of gemeinsam(A, [lagT])) G2.push(g2); if (!zu(G2, 1.0)) lagT = null; neuFach(); } }
        const laden = teil.concat(lagT ? [lagT] : []), rest = einheit.filter(r => !laden.includes(r));
        // offene Stücke zwischen Laden und Halle schließen; Teile der Halle (verbunden über offene Stücke oder Türen) ohne eigene Außentür bekommen ein Tor (2,0 m)
        const nb = new Map(rest.map(r => [r, new Set(gemeinsam(r, rest).map(g2 => g2.B).concat(rest.filter(q => q !== r && tuerZw(r, q))))]));
        const offenZu = []; for (const A of laden) for (const g2 of gemeinsam(A, rest)) offenZu.push(g2);
        const gesehen = new Set(), torFuer = new Set(), offenBleibt = new Set();
        for (const r1 of rest) { if (gesehen.has(r1)) continue; const komp = [r1]; gesehen.add(r1); for (let i = 0; i < komp.length; i++) for (const q of nb.get(komp[i])) if (!gesehen.has(q)) { gesehen.add(q); komp.push(q); }
          if (komp.some(aussen) || komp.some(r => laden.some(A => tuerZw(A, r)))) continue;
          const G2 = offenZu.filter(g2 => komp.includes(g2.B)); if (!G2.length) continue; for (const g2 of G2) torFuer.add(g2); const m = zu(G2, 2.0); if (m) (eintrag.tore = eintrag.tore || []).push(m); else for (const g2 of G2) torFuer.delete(g2), offenBleibt.add(g2); }
        if (mut !== 'hallenoffen') zu(offenZu.filter(g2 => !torFuer.has(g2) && !offenBleibt.has(g2)), 0);   /* hallenoffen: Gegenprobe HL16 (Fassung 8) */
        neuFach();
        verkauf.length = 0; verkauf.push(...teil); lager0.length = 0; if (lagT) lager0.push(lagT); eintrag.halle = true;
      }
      // MH-H HF: nur Gegenprobe 'hfumbenannt' (zweiter Prüfer Lauf H 25, Befund 6/8): Raum hinter dem Schaufenster nur in der Liste umbenennen – HF4 muss rot werden
      if (hfJetzt.length && mut === 'hfumbenannt') for (const r of lager0.slice()) if (hfJetzt.some(q => drin(r.poly, q[0], q[1]))) { lager0.splice(lager0.indexOf(r), 1); verkauf.push(r); }
      // Lager (Lauf H 12, WH66; seit Lauf H 29 WH114 offen ohne Wand, Frage 10 beantwortet): hat der Laden ab 40 m² keinen abgetrennten Raum, wird der von der Tür
      // entfernteste Raum (4 m² bis 40 % der Fläche, ohne Treppe, ohne Außentür, ein Ende im Raumgraph) mit einer Wand und einer Tür (1,0 m) abgetrennt
      if (!geteilt && flE >= 40 && mut !== 'keinewand2' && (VA[art[W.id]] || 'theke') !== 'halle' && E.stuecke) {
        /* Lauf H 15 (WH71): dieselbe Weg-Probe wie die Flutung unten (gleiches Raster, gleicher Start, Rand und feste Teile, Möbel anderer Läden) – die Probe der
           Lagerwand allein nahm in 107062 einen 5,6-m²-Raum, den die Flutung nicht erreichte (Raum blieb ohne Laden, HL7) */
        const flutPruef = mut === 'ohnelagerflut' ? null : C => { const gs = flE > 400 ? 0.3 : MASS.flut, fx0 = x0 - 0.5, fz0 = z0 - 0.5, fnx = Math.ceil((Math.max(...xs) + 0.5 - fx0) / gs) + 1, fnz = Math.ceil((Math.max(...zs) + 0.5 - fz0) / gs) + 1;
          const ok = k => { const x = fx0 + ((k / fnz) | 0) * gs, q = fz0 + (k % fnz) * gs; if (!inEinheit(x, q) || randAbst(P, x, q) < MASS.r || festAbst(x, q) < MASS.r + 0.05) return false;
            for (const m of moebel) if (drin(m.poly, x, q) || randAbst(m.poly, x, q) < MASS.r) return false; return true; };
          const sp0 = [o.c[0] + o.n[0] * 0.5, o.c[1] + o.n[1] * 0.5], i0 = Math.round((sp0[0] - fx0) / gs), j0 = Math.round((sp0[1] - fz0) / gs); if (i0 < 0 || j0 < 0 || i0 >= fnx || j0 >= fnz) return false;
          const vis = new Uint8Array(fnx * fnz), k0 = i0 * fnz + j0; if (!ok(k0)) return false; vis[k0] = 1; const L = [k0];
          while (L.length) { const k = L.pop(), i = (k / fnz) | 0, j = k - i * fnz; if (drin(C.poly, fx0 + i * gs, fz0 + j * gs)) return true;
            for (const k2 of [i + 1 < fnx ? k + fnz : -1, i > 0 ? k - fnz : -1, j + 1 < fnz ? k + 1 : -1, j > 0 ? k - 1 : -1]) { if (k2 < 0 || vis[k2]) continue; vis[k2] = 1; if (ok(k2)) L.push(k2); } }
          return false; };
        const C = lagerWand(verkauf, r0, flE, o, hp, lager0, flutPruef); if (C) lager0.push(C); }
      // Grundraster der Flutung (0,2 m über der Einheit; Wände, Geländer, Möbel anderer Läden einmal je Laden gerechnet)
      const gs = flE > 400 ? 0.3 : MASS.flut, fx0 = x0 - 0.5, fz0 = z0 - 0.5, fnx = Math.ceil((Math.max(...xs) + 0.5 - fx0) / gs) + 1, fnz = Math.ceil((Math.max(...zs) + 0.5 - fz0) / gs) + 1;
      const basis = new Uint8Array(fnx * fnz), alleR = verkauf.concat(lager0), raumK = alleR.map(() => []);
      for (let i = 0; i < fnx; i++) for (let j = 0; j < fnz; j++) { const x = fx0 + i * gs, q = fz0 + j * gs; if (!inEinheit(x, q) || randAbst(P, x, q) < MASS.r) continue;
        let f = festAbst(x, q) >= MASS.r + 0.05;
        if (f) for (const m of moebel) if (drin(m.poly, x, q) || randAbst(m.poly, x, q) < MASS.r) { f = false; break; }
        if (!f) continue; basis[i * fnz + j] = 1; const ri = alleR.indexOf(einheit[raumIdx(x, q)]); if (ri >= 0) raumK[ri].push(i * fnz + j); }
      const kIdx = p => { const i = Math.round((p[0] - fx0) / gs), j = Math.round((p[1] - fz0) / gs); return i >= 0 && j >= 0 && i < fnx && j < fnz ? [i, j] : null; };
      /* Lauf H 13 (Zeit): von Möbeln gesperrte Rasterpunkte (gleiche Bedingung wie frei3 vorher) – feld und Liste */
      const sperrFuer = M2 => { const feld = new Uint8Array(fnx * fnz), liste = [];
        for (const m of M2) { const xs2 = m.poly.map(q => q[0]), zs2 = m.poly.map(q => q[1]), b = [Math.min(...xs2) - MASS.r, Math.max(...xs2) + MASS.r, Math.min(...zs2) - MASS.r, Math.max(...zs2) + MASS.r];
          const ia = Math.max(0, Math.floor((b[0] - fx0) / gs) - 1), ib = Math.min(fnx - 1, Math.ceil((b[1] - fx0) / gs) + 1), ja = Math.max(0, Math.floor((b[2] - fz0) / gs) - 1), jb = Math.min(fnz - 1, Math.ceil((b[3] - fz0) / gs) + 1);
          for (let i = ia; i <= ib; i++) for (let j = ja; j <= jb; j++) { const k = i * fnz + j; if (feld[k] || !basis[k]) continue; const x = fx0 + i * gs, q = fz0 + j * gs;
            if (x >= b[0] && x <= b[1] && q >= b[2] && q <= b[3] && (drin(m.poly, x, q) || randAbst(m.poly, x, q) < MASS.r)) { feld[k] = 1; liste.push(k); } } }
        return { feld, liste }; };
      const flut = (M2, halt) => { const vis = new Uint8Array(fnx * fnz);   /* halt(k) (Lauf H 13, Zeit): je neu erreichtem Punkt; true beendet die Flutung (nur flutOk) */
        const MB = M2.map(m => { const xs2 = m.poly.map(q => q[0]), zs2 = m.poly.map(q => q[1]); return { m, b: [Math.min(...xs2) - MASS.r, Math.max(...xs2) + MASS.r, Math.min(...zs2) - MASS.r, Math.max(...zs2) + MASS.r] }; });
        /* Lauf H 13 (Zeit): Möbel einmal je Flutung ins Raster legen (gleiche Bedingung je Punkt wie vorher frei3), statt je Punkt alle Möbel */
        const sperr = new Uint8Array(fnx * fnz);
        for (const { m, b } of MB) { const ia = Math.max(0, Math.floor((b[0] - fx0) / gs) - 1), ib = Math.min(fnx - 1, Math.ceil((b[1] - fx0) / gs) + 1), ja = Math.max(0, Math.floor((b[2] - fz0) / gs) - 1), jb = Math.min(fnz - 1, Math.ceil((b[3] - fz0) / gs) + 1);
          for (let i = ia; i <= ib; i++) for (let j = ja; j <= jb; j++) { const k = i * fnz + j; if (sperr[k] || !basis[k]) continue; const x = fx0 + i * gs, q = fz0 + j * gs;
            if (x >= b[0] && x <= b[1] && q >= b[2] && q <= b[3] && (drin(m.poly, x, q) || randAbst(m.poly, x, q) < MASS.r)) sperr[k] = 1; } }
        const frei3 = k => basis[k] === 1 && !sperr[k];
        /* Lauf H 13 (Zeit): Stapel als Int32Array, Nachbarn über k ± 1 / k ± fnz in derselben Reihenfolge (i+1, i−1, j+1, j−1); erreicht bleibt dieselbe Menge */
        const s0 = kIdx([o.c[0] + o.n[0] * 0.5, o.c[1] + o.n[1] * 0.5]); if (!s0) return vis; const k0 = s0[0] * fnz + s0[1]; if (!frei3(k0)) return vis; vis[k0] = 1; if (halt && halt(k0)) return vis;
        const L = new Int32Array(fnx * fnz); let sp = 0; L[sp++] = k0;
        const nimm = k2 => { if (vis[k2]) return false; vis[k2] = 2; if (basis[k2] === 1 && !sperr[k2]) { vis[k2] = 1; L[sp++] = k2; return !!(halt && halt(k2)); } return false; };
        while (sp) { const k = L[--sp], i = (k / fnz) | 0, j = k - i * fnz;
          if (i + 1 < fnx && nimm(k + fnz)) return vis; if (i > 0 && nimm(k - fnz)) return vis; if (j + 1 < fnz && nimm(k + 1)) return vis; if (j > 0 && nimm(k - 1)) return vis; }
        return vis; };
      // Lager nur, was ab der Ladentür ohne Möbel erreichbar ist; Räume desselben Eigentümers ohne Weg aus dem Laden bleiben Nebenräume ohne Laden (WH43)
      const vis0 = flut([]), erreichbar = r => raumK[alleR.indexOf(r)].some(k => vis0[k] === 1);
      const lager = lager0.filter(erreichbar), neben = lager0.filter(r => !lager.includes(r)).concat(verkauf.filter(r => r !== r0 && !erreichbar(r)));
      for (const r of neben) { const i2 = verkauf.indexOf(r); if (i2 >= 0) verkauf.splice(i2, 1); }   // offen zum Laden, aber für die Figur zu eng: Nebenraum
      if (!geteilt) for (const r of neben) { r.art = 'raum'; }
      // Schmaler Gang hinter der Ladentür (Laden auf beiden Seiten des Treppenhauses; Lauf H 11, WH60): ist der Raum ohne Wand ab der Tür kleiner als 15 m²,
      // aber das Lager größer, wird der Laden umgedreht: Verkauf sind alle erreichbaren Räume außer dem von der Tür entferntesten (≥ 4 m²), der Lager bleibt.
      if (!geteilt && mut !== 'ohnegang') { const flV0 = verkauf.reduce((a2, r) => a2 + flaeche(r.poly), 0), flL = lager.reduce((a2, r) => a2 + flaeche(r.poly), 0);
        if (flV0 < 15 && flL > flV0 && lager.length >= 2) { const mitte = r => r.poly.reduce((a2, q) => [a2[0] + q[0] / r.poly.length, a2[1] + q[1] / r.poly.length], [0, 0]);
          const fern = lager.filter(r => flaeche(r.poly) >= 4).sort((p2, q2) => { const a2 = mitte(p2), b2 = mitte(q2); return Math.hypot(b2[0] - o.c[0], b2[1] - o.c[1]) - Math.hypot(a2[0] - o.c[0], a2[1] - o.c[1]); })[0];
          if (fern) { for (const r of lager.filter(r => r !== fern)) verkauf.push(r); lager.length = 0; lager.push(fern); eintrag.umgedreht = true; } } }
      const pruefR = verkauf.concat(lager).map(r => raumK[alleR.indexOf(r)]);
      if (mut === 'keinlager') { verkauf.push(...lager); lager.length = 0; }
      if (geteilt) { eintrag.geteilt = geteilt.id; for (const r of verkauf.concat(lager)) if (r.laden) r.laeden = (r.laeden || [r.laden]).concat([W.id]); }
      else { for (const r of verkauf) { r.art = 'laden'; r.laden = W.id; r.rolle = 'verkauf'; }
        for (const r of lager) { r.art = 'laden'; r.laden = W.id; r.rolle = 'lager'; } fertig.set(r0.id, eintrag); }
      eintrag.verkauf = verkauf.map(r => r.id); eintrag.lager = lager.map(r => r.id);
      for (const w of sz0) { const m = [(w.A[0] + w.B[0]) / 2, (w.A[1] + w.B[1]) / 2], dx = w.B[0] - w.A[0], dq = w.B[1] - w.A[1], l = Math.hypot(dx, dq) || 1, nn = [-dq / l, dx / l];
        if (inEinheit(m[0] + nn[0] * 0.3, m[1] + nn[1] * 0.3) || inEinheit(m[0] - nn[0] * 0.3, m[1] - nn[1] * 0.3)) eintrag.innentueren.push([r3(m[0]), r3(m[1])]); }
      if (vorlage === 'halle') continue;
      /* Lauf H 13 (Zeit): flutOk hält an, sobald beide Punkte und jeder Raum der Prüfung erreicht sind – dieselbe Antwort wie die volle Flutung (erreicht bleibt erreicht);
         die Zielpunkte je Punkt sind die Rasterpunkte der 3×3-Nachbarschaft bis 0,2 m, wie vorher geprüft */
      const zellRaum = new Map(); pruefR.forEach((K, ki) => { for (const k of K) { if (!zellRaum.has(k)) zellRaum.set(k, []); zellRaum.get(k).push(ki); } });
      const flutOk = (M2, punkte) => {
        if (pruefR.some(K => !K.length)) return false;
        const pz = []; for (const p of punkte) { const c = kIdx(p); if (!c) return false; const Z = new Set(); for (let a = c[0] - 1; a <= c[0] + 1; a++) for (let b = c[1] - 1; b <= c[1] + 1; b++) { if (a < 0 || b < 0 || a >= fnx || b >= fnz) continue; if (Math.hypot(fx0 + a * gs - p[0], fz0 + b * gs - p[1]) <= 0.2 + 1e-9) Z.add(a * fnz + b); } if (!Z.size) return false; pz.push(Z); }
        const pOk = pz.map(() => false), kOk = pruefR.map(() => false); let offen = pz.length + pruefR.length; if (!offen) return true;
        /* Lauf H 13 (Zeit): R = von der Tür ohne diese Möbel erreichbar (vis0), B = von diesen Möbeln gesperrte Punkte in R. Jede Teilfläche von R ohne B grenzt an B
           (R hängt zusammen); liegen alle Nachbarn von B (in R, frei) in einer Teilfläche, ist R ohne B zusammenhängend, und die Antwort steht ohne Flutung der ganzen Halle fest.
           Sonst volle Flutung von der Tür wie vorher – dieselbe Antwort wie vorher. */
        const sp = sperrFuer(M2), s0 = kIdx([o.c[0] + o.n[0] * 0.5, o.c[1] + o.n[1] * 0.5]); if (!s0) return false; const k0 = s0[0] * fnz + s0[1]; if (!(basis[k0] === 1 && !sp.feld[k0])) return false;
        const mark = new Uint8Array(fnx * fnz); let nb = 0; const randZ = k2 => { if (vis0[k2] === 1 && !sp.feld[k2] && !mark[k2]) { mark[k2] = 1; nb++; } };
        for (const k of sp.liste) { if (vis0[k] !== 1) continue; const i = (k / fnz) | 0, j = k - i * fnz; if (i + 1 < fnx) randZ(k + fnz); if (i > 0) randZ(k - fnz); if (j + 1 < fnz) randZ(k + 1); if (j > 0) randZ(k - 1); }
        const frei4 = k2 => vis0[k2] === 1 && !sp.feld[k2];
        const ausR = () => { for (let t = 0; t < pz.length; t++) if (![...pz[t]].some(frei4)) return false; for (const K of pruefR) if (!K.some(frei4)) return false; return true; };   // R ohne B zusammenhängend: erreicht ist genau R ohne B
        const vis = new Uint8Array(fnx * fnz), L = new Int32Array(fnx * fnz);
        const flute = (start, fertig) => { let kopf = 0, ende = 0; vis[start] = 1; L[ende++] = start; if (fertig(start)) return true;
          while (kopf < ende) { const k = L[kopf++], i = (k / fnz) | 0, j = k - i * fnz;
            for (let nb4 = 0; nb4 < 4; nb4++) { let k2; if (nb4 === 0) { if (i + 1 >= fnx) continue; k2 = k + fnz; } else if (nb4 === 1) { if (i <= 0) continue; k2 = k - fnz; } else if (nb4 === 2) { if (j + 1 >= fnz) continue; k2 = k + 1; } else { if (j <= 0) continue; k2 = k - 1; }
              if (vis[k2] || basis[k2] !== 1 || sp.feld[k2]) continue; vis[k2] = 1; L[ende++] = k2; if (fertig(k2)) return true; } }
          return false; };
        if (!nb) return ausR();
        // Breitensuche von einem Nachbarn von B aus (bleibt meist nah an den Möbeln): erreicht sie alle Nachbarn von B, liegen alle in einer Teilfläche
        let erster = -1; for (let k = 0; k < mark.length && erster < 0; k++) if (mark[k]) erster = k; let nbOk = 0;
        if (flute(erster, k2 => { if (mark[k2]) nbOk++; return nbOk === nb; })) return ausR();
        // sonst trennen die Möbel R: volle Flutung von der Tür wie vorher
        vis.fill(0);
        return flute(k0, k2 => { for (let t = 0; t < pz.length; t++) if (!pOk[t] && pz[t].has(k2)) { pOk[t] = true; offen--; } const R2 = zellRaum.get(k2); if (R2) for (const ki of R2) if (!kOk[ki]) { kOk[ki] = true; offen--; } return offen === 0; }); };
      // Weglänge ab der Ladentür (Breitensuche auf demselben Raster wie flut): der Kunde steht näher an der Tür als der Verkäufer (HL12, Lauf H 11, WH59)
      const wegDiff = (M2, kunde, verk) => { const vis = flut(M2), D = new Int32Array(fnx * fnz).fill(-1), s0 = kIdx([o.c[0] + o.n[0] * 0.5, o.c[1] + o.n[1] * 0.5]); if (!s0) return 0;
        const k0 = s0[0] * fnz + s0[1]; if (vis[k0] !== 1) return 0; D[k0] = 0; const L = [k0];
        for (let qi = 0; qi < L.length; qi++) { const k = L[qi], i = Math.floor(k / fnz), j = k % fnz; for (let nb4 = 0, di = 1, dj = 0; nb4 < 4; nb4++, di = NB_I[nb4], dj = NB_J[nb4]) { const a2 = i + di, b2 = j + dj; if (a2 < 0 || b2 < 0 || a2 >= fnx || b2 >= fnz) continue; const k2 = a2 * fnz + b2; if (vis[k2] !== 1 || D[k2] >= 0) continue; D[k2] = D[k] + 1; L.push(k2); } }
        const bei = p => { const c = kIdx(p); if (!c) return Infinity; let m = Infinity; for (let a2 = c[0] - 1; a2 <= c[0] + 1; a2++) for (let b2 = c[1] - 1; b2 <= c[1] + 1; b2++) { if (a2 < 0 || b2 < 0 || a2 >= fnx || b2 >= fnz) continue; const d = D[a2 * fnz + b2]; if (d >= 0) m = Math.min(m, d); } return m; };
        return bei(verk) - bei(kunde); };
      const verkI = new Set(verkauf.map(r => einheit.indexOf(r))), inVerkauf = (x, q) => { const i = raumIdx(x, q); return i >= 0 && verkI.has(i); };   /* Lauf H 13 (Zeit): Menge statt includes; verkauf ändert sich ab hier nicht mehr */
      const moebelBB = moebel.map(m => { const a2 = m.poly.map(q => q[0]), b2 = m.poly.map(q => q[1]); return [Math.min(...a2) - 0.6, Math.max(...a2) + 0.6, Math.min(...b2) - 0.6, Math.max(...b2) + 0.6, m.poly]; });   // Möbel anderer Läden im selben Raum
      // Fenster des EG (Lauf H 12, WH63): kein Möbel, das über die Brüstung reicht, 0,65 m hinter einer Fensteröffnung (sonst sperrt es den Blick hinein, HI2/HL14)
      const fensterEG = O.filter(o => o.art === 'fenster' && o.y0 - z < h.eg - 0.1 && o.y1 > z);
      /* Lauf H 13 (Zeit): Fenster in Fächern zu 2 m (Kasten um das Band; Minimum hängt nicht von der Reihenfolge ab) */
      const fFach = new Map(); for (const w of fensterEG) { const ec = [-1, 1].flatMap(su => [-0.05, 0.65].map(sv => [w.c[0] + w.d[0] * su * (w.b / 2 + 0.05) + w.n[0] * sv, w.c[1] + w.d[1] * su * (w.b / 2 + 0.05) + w.n[1] * sv]));
        const ex = ec.map(q => q[0]), ez = ec.map(q => q[1]); for (let fi = Math.floor((Math.min(...ex) - 0.01) / 2); fi <= Math.floor((Math.max(...ex) + 0.01) / 2); fi++) for (let fj = Math.floor((Math.min(...ez) - 0.01) / 2); fj <= Math.floor((Math.max(...ez) + 0.01) / 2); fj++) { const k = fi * 100003 + fj; if (!fFach.has(k)) fFach.set(k, []); fFach.get(k).push(w); } }
      const fensterUnter = (x, q) => { let m = 99; for (const w of fFach.get(Math.floor(x / 2) * 100003 + Math.floor(q / 2)) || []) { const dx = x - w.c[0], dq = q - w.c[1], ul = dx * w.d[0] + dq * w.d[1], vt2 = dx * w.n[0] + dq * w.n[1];
        if (Math.abs(ul) <= w.b / 2 + 0.05 && vt2 >= -0.05 && vt2 <= 0.65) m = Math.min(m, w.y0 - z); } return m; };
      const tuerWege = tuerenEG.map(t => [[t.c[0] + t.n[0] * 0.1, t.c[1] + t.n[1] * 0.1], [t.c[0] + t.n[0] * MASS.tuerFrei, t.c[1] + t.n[1] * MASS.tuerFrei]]);
      const flV = verkauf.reduce((a2, r) => a2 + flaeche(r.poly), 0), T = MASS.tresT, B = MASS.gang, lmax = MASS.lmax[vorlage], S = flV > 150 ? 0.2 : MASS.schritt;   // große Läden: Raster 0,2 m (Zeit)
      let wahl = null, versuche = 0, ersatz = null, halb = null;
      /* Lauf H 14 (WH68): Schalter breit genug – Länge ≥ 60 % der Breite der Verkaufsräume längs des Tresens durch seine Mitte, in schmalen Räumen ≥ Breite − 1,3 m
         (Vorgabe WH41/LH20 „Schalter über die Breite“; dieselbe Sache, die HL3 misst, hier aus den eigenen Räumen) */
      const schalterVoll = (m) => { const Q = m.poly, s1 = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), s2 = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]), lang = Math.max(s1, s2);
        const ld = s1 >= s2 ? [(Q[1][0] - Q[0][0]) / s1, (Q[1][1] - Q[0][1]) / s1] : [(Q[2][0] - Q[1][0]) / s2, (Q[2][1] - Q[1][1]) / s2], mc = Q.reduce((a2, q) => [a2[0] + q[0] / 4, a2[1] + q[1] / 4], [0, 0]);
        const inV = (x, q) => verkauf.some(r => drin(r.poly, x, q) || randAbst(r.poly, x, q) <= 0.02);
        let a = 0, b = 0; while (a < 30 && inV(mc[0] - ld[0] * (a + 0.1), mc[1] - ld[1] * (a + 0.1))) a += 0.1; while (b < 30 && inV(mc[0] + ld[0] * (b + 0.1), mc[1] + ld[1] * (b + 0.1))) b += 0.1;
        return lang >= Math.min(0.6 * (a + b), a + b - 1.3) - 0.005; };
      // Rahmen: quer zur Tür (u längs der Wand, v ins Haus), sonst längs an einer Seite (u ins Haus, v zur Seite) – WH42
      const rahmenListe = [{ Fd: rahmen(o.c, o.d, o.n), vmin: MASS.tuerFrei + MASS.kunde, quer: true }, { Fd: rahmen(o.c, o.n, o.d), vmin: 1.5 }, { Fd: rahmen(o.c, o.n, [-o.d[0], -o.d[1]]), vmin: 1.5 }];
      /* Lauf H 14 (WH68): Suche je Rahmen als Funktion – RF.flip (nur schalter): Kunde auf der Seite von der Tür weg (v größer), Verkäufergang zur Tür hin;
         ohne flip genau wie vorher */
      const rahmenSuche = (RF) => { const Fd = RF.Fd;
        const VL = []; for (const r of verkauf) for (const q of r.poly) VL.push(Fd.l(q[0], q[1]));
        const iu0 = Math.floor(Math.min(...VL.map(q => q[0])) / S), u1 = Math.max(...VL.map(q => q[0])), v1 = Math.max(...VL.map(q => q[1]));
        if (v1 < RF.vmin + T + B) return;
        const NU = Math.round(u1 / S) - iu0 + 2, NV = Math.round(v1 / S) + 1;
        // ok: Punkt im Verkaufsraum, 5 cm von Rand, 10 cm von Wänden und Geländern, 1,3 m von Treppenlöchern, 0,35 m von jedem Weg hinter einer Außentür, 0,6 m von Innentüren (WH44)
        const ok = new Uint8Array(NU * NV), ok2 = new Uint8Array(NU * NV), fu = new Float32Array(NU * NV).fill(99);   // fu: Unterkante des Fensters, hinter dem der Punkt liegt (WH63)   // ok2: ohne Abstand zu Innentüren (Verkäufergang im schmalen Laden)
        const fo = Fd.o, fdd = Fd.d, fdn = Fd.n;   /* Lauf H 13 (Zeit): Fd.w ohne neues Feld je Punkt (gleiche Rechnung) */
        for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const uu = (iu0 + i) * S, vv = j * S, x = r3(fo[0] + fdd[0] * uu + fdn[0] * vv), q = r3(fo[1] + fdd[1] * uu + fdn[1] * vv);
          if (!inVerkauf(x, q) || randAbst(P, x, q) < 0.05 || geschlossen(x, q) < 0.1 || zoneAbst(x, q) < 1.3) continue; if (mut !== 'fenstervoll') fu[i * NV + j] = fensterUnter(x, q);
          if (tuerWege.some(([A, B2]) => abst(x, q, A, B2) < 0.35)) continue; ok2[i * NV + j] = 1; if (eintrag.innentueren.some(m => (m[0] - x) * (m[0] - x) + (m[1] - q) * (m[1] - q) < 0.36) || durchG.some(m => (m[0] - x) * (m[0] - x) + (m[1] - q) * (m[1] - q) < 0.36) || lagerWege.some(([A, B2]) => abst(x, q, A, B2) < 0.45)) continue; if (moebelBB.some(b => x > b[0] && x < b[1] && q > b[2] && q < b[3] && (drin(b[4], x, q) || randAbst(b[4], x, q) < 0.6))) continue; ok[i * NV + j] = 1; }   /* Lauf H 13 (Zeit): Innentüren als Quadrat statt Math.hypot */
        const okI = (i, j) => i >= 0 && j >= 0 && i < NU && j < NV && ok[i * NV + j] === 1;
        const rechteckOkI = (ia, ib, ja, jb) => { for (let i = ia; i <= ib; i++) for (let j = ja; j <= jb; j++) if (!okI(i, j)) return false; return true; };
        const fuOk = (ia, ib, ja, jb, hh) => { for (let i = Math.max(0, ia); i <= Math.min(NU - 1, ib); i++) for (let j = Math.max(0, ja); j <= Math.min(NV - 1, jb); j++) if (fu[i * NV + j] < hh + MASS.fensterRand) return false; return true; };   // WH63
        const kasten = (ua, ub, va, vb, art2, y1, deckung) => ({ art: art2, poly: [Fd.w(ua, va), Fd.w(ub, va), Fd.w(ub, vb), Fd.w(ua, vb)], y0: r3(z), y1: r3(z + y1), deckung, laden: W.id });
        const nT = Math.round(T / S), nB = Math.round(B / S), nD = Math.round(MASS.durch / S), nR = Math.round(MASS.regalT / S), nMin = Math.round(1.2 / S), nMax = Math.round(lmax / S);
        if (mut === 'tresentuer' && RF.quer) { wahl = { M2: [kasten(-1.0, 1.0, 0.3, 0.3 + T, 'tresen', MASS.tresH, 'halb')], kunde: Fd.w(0, 1.5), verk: Fd.w(0, 0.1), Fd, vt: 0.3, u0: iu0 * S, u1 }; return; }
        // Kandidaten: je Tiefe (von hinten nach vorn) die Läufe in u, in denen Tresen und Verkäufergang ganz frei sind
        const i0 = -iu0, kand = [];   // i0: u = 0 (Achse der Tür im Querrahmen)
        const fB = RF.flip ? nB : 0;   /* Lauf H 14 (WH68): mit flip liegt der Gang vor dem Tresen (Zeilen jt − nB … jt − 1) */
        for (let jt = Math.floor((v1 - T - (RF.flip ? 0 : B) - 0.05) / S); (jt - fB) * S >= RF.vmin - 1e-6; jt -= 1) {
          const runs = []; let a = null;
          for (let i = 0; i <= NU; i++) { let f = i < NU; for (let j = jt - fB; j <= jt + nT + nB - fB && f; j++) if (!okI(i, j) || (j >= jt && j <= jt + nT && fu[i * NV + j] < MASS.tresH + MASS.fensterRand)) f = false; if (f && a === null) a = i; if (!f && a !== null) { runs.push([a, i - 1]); a = null; } }
          for (const [ra, rb] of runs) if (rb - ra >= nMin + nD) kand.push({ jt, ra, rb, nah: (ra <= i0 && rb >= i0) ? 0 : Math.min(Math.abs(ra - i0), Math.abs(rb - i0)) }); }
        // schalter: längster Lauf zuerst; sonst die tiefste Lage, nah an der Türachse, breit
        /* MH-H Lager offen (Lauf H 29, WH115): ein Regal steht nicht näher als 0,9 m (MASS.durch) an der Mitte einer Innentür oder eines offenen Durchgangs – sonst bleibt
           davor ein Streifen von 0,6 m, durch den die Figur nicht kommt (101608: Regal 0,615 m vor zwei Innentüren, Lager und Nebenraum nicht erreicht, HL4) */
        const regalTuerOk = (ia, ib, jt2) => { if (mut === 'regaltuer' || !lager.some(r => r.lagerOffen)) return true;   /* nur Läden mit offenem Lager (107018: sonst neue Lage des Tresens, HL4) */ const va = jt2 * S + T + B, Q = [Fd.w((iu0 + ia) * S, va), Fd.w((iu0 + ib) * S, va), Fd.w((iu0 + ib) * S, va + MASS.regalT), Fd.w((iu0 + ia) * S, va + MASS.regalT)];
          return !eintrag.innentueren.concat(durchG).some(m => drin(Q, m[0], m[1]) || randAbst(Q, m[0], m[1]) < MASS.durch); };
        if (vorlage === 'theke') for (const k of kand) k.regal = rechteckOkI(k.ra, k.rb, k.jt + nT + nB, k.jt + nT + nB + nR) && fuOk(k.ra, k.rb, k.jt + nT + nB, k.jt + nT + nB + nR, MASS.regalH) && regalTuerOk(k.ra, k.rb, k.jt) ? 0 : 1;   // Waren an der Wand: Lage mit Platz für das Regal zuerst (WH42)
        if (vorlage === 'schalter') kand.sort((p, q) => (q.rb - q.ra) - (p.rb - p.ra) || q.jt - p.jt); else kand.sort((p, q) => (p.regal || 0) - (q.regal || 0) || q.jt - p.jt || p.nah - q.nah || (q.rb - q.ra) - (p.rb - p.ra));
        // schmaler Laden (kein Lauf für Tresen + Durchgang): Tresen über die ganze Breite, der Verkäufer kommt durch das Lager (WH47)
        if (!kand.length && (!RF.quer || RF.flip)) return;
        const ohneDurch = !kand.length; if (ohneDurch) for (let jt = Math.floor((v1 - T - B - 0.05) / S); jt * S >= RF.vmin - 1e-6; jt -= 1) {
          let a = null; for (let i = 0; i <= NU; i++) { let f = i < NU; for (let j = jt; j <= jt + nT + nB && f; j++) if (j <= jt + nT ? (!okI(i, j) || fu[i * NV + j] < MASS.tresH + MASS.fensterRand) : !(ok2[i * NV + j] === 1)) f = false; if (f && a === null) a = i; if (!f && a !== null) { if (i - 1 - a >= nMin) kand.push({ jt, ra: a, rb: i - 1 }); a = null; } } }
        for (const { jt, ra, rb } of kand) { if (wahl || versuche >= 40) break; const breit = rb - ra;
          const L = mut === 'tresenzu' || ohneDurch ? breit : Math.min(breit - nD, nMax);
          for (const seite of [1, -1]) { const ia = seite > 0 ? ra : rb - L, ib = ia + L, um = (ia + ib) / 2 * S + iu0 * S, ua = (iu0 + ia) * S, ub = (iu0 + ib) * S, vt = jt * S;
            if (!okI(Math.round(um / S) - iu0, RF.flip ? jt + nT + Math.round(0.6 / S) : jt - Math.round(0.6 / S))) continue;
            const M2 = [kasten(ua, ub, vt, vt + T, 'tresen', MASS.tresH, 'halb')];
            const kunde = RF.flip ? Fd.w(um, vt + T + 0.55) : Fd.w(um, vt - 0.55), verk = RF.flip ? Fd.w(um, vt - B / 2) : Fd.w(um, vt + T + B / 2);
            if (vorlage === 'theke' && rechteckOkI(ra, rb, jt + nT + nB, jt + nT + nB + nR) && fuOk(ra, rb, jt + nT + nB, jt + nT + nB + nR, MASS.regalH) && regalTuerOk(ra, rb, jt)) M2.push(kasten((iu0 + ra) * S, (iu0 + rb) * S, vt + T + B, vt + T + B + MASS.regalT, 'regal', MASS.regalH, 'ganz'));
            // Kunde und Verkäufer stehen frei (r 0,3 + 5 cm von Wänden, Geländern, Türstürzen) und zwischen ihnen liegt nur der Tresen (Lauf H 11, WH61)
            if (mut !== 'tresenzu' && (geschlossen(kunde[0], kunde[1]) < MASS.r + 0.05 || geschlossen(verk[0], verk[1]) < MASS.r + 0.05)) continue;
            if (mut !== 'tresenzu') { let quer2 = false; const dt2 = Math.min(0.1, 0.02 / (Math.hypot(verk[0] - kunde[0], verk[1] - kunde[1]) || 1)); for (let t2 = 0; t2 <= 1.0001; t2 += dt2) { const x = kunde[0] + (verk[0] - kunde[0]) * t2, q = kunde[1] + (verk[1] - kunde[1]) * t2; if (geschlossen(x, q) < 0.05 || zonen.concat(E.stiegeZ ? [E.stiegeZ] : []).some(Z => drin(Z, x, q) || randAbst(Z, x, q) < 0.05)) { quer2 = true; break; } }   /* auch nicht unter einer Treppe durch */ if (quer2) continue; }
            versuche++;
            if (mut !== 'tresenzu' && !flutOk(M2, [kunde, verk])) { if (M2.length > 1) { M2.pop(); versuche++; if (!flutOk(M2, [kunde, verk])) continue; } else continue; }
            if (mut !== 'tresenzu' && !(wegDiff(M2, kunde, verk) > 0)) { if (!ersatz) ersatz = { M2, kunde, verk, vt, Fd, okI, iu0, NU, NV, tu: [ua, ub], u0: iu0 * S, u1, quer: RF.quer, kasten, rechteckOkI, fuOk }; if (versuche >= 24) break; continue; }   // sonst die erste gültige Lage (Ersatz)
            if (mut === 'regalgang') M2.push(kasten(ua, ub, vt + T + 0.3, vt + T + 0.7, 'regal', MASS.regalH, 'ganz'));   /* Gegenprobe: Regal im Gang */
            const w2 = { M2, kunde, verk, vt, Fd, okI, iu0, NU, NV, tu: [ua, ub], u0: iu0 * S, u1, quer: RF.quer, kasten, rechteckOkI, fuOk };
            /* Lauf H 14 (WH68): ein Schalter, der nicht über die Breite reicht, ist nur Rückfall – weitersuchen (Schalter, die gleich passen, finden wie vorher den ersten) */
            if (vorlage === 'schalter' && mut !== 'tresentuer' && mut !== 'ohneflip' && !schalterVoll(M2[0])) { if (!halb) halb = w2; break; }
            wahl = w2; break; } } };
      for (const RF of rahmenListe) { if (wahl) break; rahmenSuche(RF); }
      const halb0 = halb; halb = null;
      // Schalter (Bank, Post …) von der anderen Seite (Lauf H 14, WH68): kommt der Kunde von hinten (Laden mit der Tür in einem Seitengang: 101342, 105998) oder
      // reicht der Schalter nicht über die Breite des Raums an seiner Stelle (≥ 60 %, in schmalen Räumen bis 1,3 m Rest; 104889: der Tresen stand im Flur),
      // wird dieselbe Suche mit vertauschten Seiten versucht; sie gilt nur, wenn sie besser ist (Kunde näher und Schalter breit genug). Sonst bleibt alles wie vorher.
      if (vorlage === 'schalter' && mut !== 'tresenzu' && mut !== 'ohneflip' && !wahl) {   /* nach der ersten Suche ist wahl nur ein voller Schalter */
        const w0 = wahl, e0 = ersatz; wahl = null; ersatz = null; versuche = 0;
        for (const RF of rahmenListe) { if (wahl) break; rahmenSuche(Object.assign({}, RF, { flip: true })); }
        // Reihenfolge: voller Schalter (erst ohne, dann mit Tausch); sonst der erste Rückfall ohne Tausch, dann mit Tausch; sonst der Ersatz ohne Tausch
        if (!wahl) wahl = w0 || halb0 || halb; if (wahl && wahl !== w0 && wahl !== halb0) eintrag.seite = 'getauscht'; ersatz = e0; }
      else if (!wahl && halb0) wahl = halb0;
      if (!wahl && ersatz) { wahl = ersatz; eintrag.ersatz = 'Verkäufer näher an der Tür'; }
      if (!wahl) { eintrag.grund = 'kein Platz für den Tresen'; continue; }
      // Tische (gast) bzw. Bedienplätze (bedienen) in der Kundenzone, je bis 4 bzw. 3, 0,3 m frei rundum, 0,6 m vom Tresen, nicht vor der Tür
      if (wahl.okI && mut !== 'ohnetische' && (vorlage === 'gast' || vorlage === 'bedienen')) { const Fd = wahl.Fd, g = vorlage === 'gast' ? MASS.tisch : MASS.platz, hh = vorlage === 'gast' ? MASS.tischH : MASS.platzH, max = vorlage === 'gast' ? 4 : 3, ng = Math.round(g / S), gesetzt = []; let n = 0, tv = 0;   // höchstens 8 Flutungen für Tische (Zeit)
        const vmin = wahl.quer ? MASS.tuerFrei + 0.3 : 0.9;
        const d1 = Math.round(1.0 / S), d5 = Math.round(0.5 / S), d3 = Math.round(0.3 / S), dA = Math.round((vorlage === 'gast' ? 1.5 : 0.6) / S);   /* Abstände in Metern (Befund 25); Tische 1,5 m auseinander für Stühle (Befund 4) */
        // zweiter Durchgang (Lauf H 11, WH58), nur wenn der erste nichts fand: dichteres Raster, bis 0,9 m vor den Tresen, Türachse 0,9 m frei
        // im zweiten Durchgang auch neben dem Tresen (Tisch ≥ 0,9 m seitlich vom Tresen, nie dahinter): Läden, die längs der Fassade tief sind
        for (const [dj, rand, achse, tmax, seitlich] of [[d1, 1.2, 1.2, 8, false], [d5, 0.9, 0.9, 8, true]]) { if (n) break; tv = 0;
        for (let j = Math.round((seitlich ? 0.6 : vmin) / S); (j + ng) * S <= (seitlich && wahl.NV ? wahl.NV * S : wahl.vt - rand) + 1e-6 && n < max && tv < tmax; j += dj) for (let i = 0; i + ng < wahl.NU && n < max && tv < tmax; i += d5) {
          const u = (wahl.iu0 + i) * S, v = j * S; if (wahl.quer && Math.abs(u + g / 2) < achse) continue;
          if ((j + ng) * S > wahl.vt - rand + 1e-6 && !(wahl.tu && (u + g <= wahl.tu[0] - rand + 1e-6 || u >= wahl.tu[1] + rand - 1e-6))) continue;
          if (wahl.quer && v < MASS.tuerFrei && Math.abs(u + g / 2) < 1.5) continue; if (!wahl.rechteckOkI(i - d3, i + ng + d3, j - d3, j + ng + d3) || !wahl.fuOk(i, i + ng, j, j + ng, hh)) continue; if (gesetzt.some(([pi, pj]) => Math.abs(pi - i) < ng + dA && Math.abs(pj - j) < ng + dA)) continue;
          const k2 = wahl.kasten(u, u + g, v, v + g, vorlage === 'gast' ? 'tisch' : 'platz', hh, 'halb'); tv++;
          if (!flutOk(wahl.M2.concat([k2]), [wahl.kunde, wahl.verk])) continue; wahl.M2.push(k2); gesetzt.push([i, j]); n++; } } }
      const ZT = mut === 'treppennah' ? [E.stiegeZ].concat(zonen).filter(Z => Z && inEinheit(...Z.reduce((a2, q) => [a2[0] + q[0] / Z.length, a2[1] + q[1] / Z.length], [0, 0])))[0] : null;
      if (ZT && wahl.M2.length) { const Z = ZT, zc = Z.reduce((a2, q) => [a2[0] + q[0] / Z.length, a2[1] + q[1] / Z.length], [0, 0]), m0 = wahl.M2[0], mc = m0.poly.reduce((a2, q) => [a2[0] + q[0] / 4, a2[1] + q[1] / 4], [0, 0]);
        m0.poly = m0.poly.map(q => [q[0] + zc[0] - mc[0], q[1] + zc[1] - mc[1]]); }   /* Gegenprobe: Tresen auf die Stiege */
      for (const m of wahl.M2) moebel.push(Object.assign(m, { poly: m.poly.map(q => [r3(q[0]), r3(q[1])]) }));
      eintrag.kunde = (mut === 'platztausch' ? wahl.verk : wahl.kunde).map(r3); eintrag.verkaeufer = (mut === 'platztausch' ? wahl.kunde : wahl.verk).map(r3);   // Gegenproben: ohnetische, regalgang, platztausch, treppennah (Lauf H 11)
      const tr = wahl.M2[0], tm = tr.poly.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]); eintrag.kasse = [r3(tm[0]), r3(z + MASS.tresH), r3(tm[1])];
    }
  }
  const InnenLaden = { einrichten, VORLAGE, MASS };
  if (typeof module !== 'undefined' && module.exports) module.exports = { InnenLaden }; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.InnenLaden = InnenLaden; }
})(typeof window !== 'undefined' ? window : globalThis);
