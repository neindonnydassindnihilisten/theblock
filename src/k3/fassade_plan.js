// THE BLOCK – Strang H, HF1: Fassaden-Planer, Erdgeschoss Typ A (Gründerzeit-Altbau) (Auftrag 2026-12-10-0649-hf1a; Bauzettel docs/plan/bauzettel-fassade-mh.md).
// Eine Quelle für Bild, Loch und Durchgang (LH44): aus Raster (Achsen je Wand), Ladenarten und der Maßtabelle daten/haustypen.json entsteht je Laden die Ladenzone
// (1–4 zusammenhängende Achsen um die Ladentür), je Achse ein Teil (Schaufenster, Ladentür, Haustür) mit Loch in m und dem Schlüssel des gezeichneten Teils, dazu das
// durchgehende Band (Markise, Schild, Rollgitterkasten) über der ganzen Zone. Kein Zufall, keine Uhr: gleiche Daten, gleicher Plan.
// Läuft in Node und im Browser. In der Spieldatei nur mit Schalter MH_HF=1 (seit Lauf H 25, Probe; Hauptfassung ohne – 10d(4): erst Probe an 4–6 Häusern, dann Okay des Projektinhabers). Wahlen WH101–WH105 (wahlen-h.md).
// Koordinaten: u in m längs der Wand ab Polygonpunkt P[W.i] (Richtung P[W.i] → P[W.i+1]), y in m über dem Fuß des Hauses (h.z).
(function (wurzel) {
  'use strict';
  const wandAchse = (h, W) => { const P = h.p, a = P[W.i], b = P[(W.i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { a, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L }; };
  const uVon = (w, c) => (c[0] - w.a[0]) * w.d[0] + (c[1] - w.a[1]) * w.d[1];
  const r3 = v => Math.round(v * 1000) / 1000;

  // EG-Höhe → Zeile der Tabelle (4,2 oder 3,6); andere Höhen: kein Plan (Sonderfall, z. B. 11,4 m)
  const egZeile = (E, eg) => Math.abs(eg - 4.2) < 0.05 ? ['42', E.hoehen['4.2']] : Math.abs(eg - 3.6) < 0.05 ? ['36', E.hoehen['3.6']] : null;

  // Ladentür-Achsen → Laden (nächste Ladentür des Hauses, wie innen_gen.js)
  function ladenAn(h, a) { let bl = null, bd = a.b / 2 + 0.6;
    for (const l of h.laeden || []) { if (!l.tuer) continue; const dd = Math.hypot(l.tuer[0] - a.c[0], l.tuer[1] - a.c[1]); if (dd < bd) { bd = dd; bl = l.id; } } return bl; }

  function plane(S, TAB, ART) {
    const A = TAB.typen.A, E = A.eg, ZJA = A.ladenzone.achsen_je_art, TYPA = new Set(A.bauarten), fronten = [], haustueren = [], ohne = [];
    const rand = E.pfeiler.breite / 2 + E.rahmen.breite;
    // Befund 10 (zweiter Prüfer): an Hausecke bzw. Wandende (Achsrand ≤ 0,3 m vom Ende) ein ganzer Pfeiler statt eines halben
    const ENDE = 0.3, ganz = E.pfeiler.breite + E.rahmen.breite;
    const loch = (u, b, art, H, eL, eR) => art === 'schau' ? { u0: r3(u - b / 2 + (eL ? ganz : rand)), u1: r3(u + b / 2 - (eR ? ganz : rand)), y0: H.sockel, y1: H.kaempfer_unten }
      : art === 'tuer' ? { u0: r3(u - E.ladentuer.breite / 2), u1: r3(u + E.ladentuer.breite / 2), y0: 0, y1: E.ladentuer.hoehe }
      : { u0: r3(u - E.haustuer.breite / 2), u1: r3(u + E.haustuer.breite / 2), y0: 0, y1: E.haustuer.hoehe };
    const teil = (W, w, i, art, k, H) => { const a = W.achsen[i], u = uVon(w, a.c), eL = u - a.b / 2 <= ENDE, eR = w.L - (u + a.b / 2) <= ENDE, L = loch(u, a.b, art, H, eL, eR);
      return { achse: i, art, key: 'hf_' + art + '_' + k + (art === 'schau' ? (eL ? '_el' : '') + (eR ? '_er' : '') : ''), loch: L, mitte: r3((L.u0 + L.u1) / 2) }; };   // Eckteil mit ganzem Pfeiler: eigener Schlüssel
    for (const h of S.haeuser) { if (!TYPA.has(h.art)) continue; const z = egZeile(E, h.eg);
      for (const W of h.waende) { const w = wandAchse(h, W), N = W.achsen.length;
        if (!z) { W.achsen.forEach((a, i) => { if (a.r === 'L' || a.r === 'T') ohne.push({ haus: h.nr, wand: W.i, achse: i, grund: 'EG ' + h.eg + ' m nicht in der Tabelle' }); }); continue; }
        const [k, H] = z;
        // WH105: erst jeder Laden der Wand bis zu seinem Mindestmaß, dann reihum bis zum Höchstmaß; vorhandenes Schaufenster (S) zuerst, sonst die Seite mit mehr freiem Platz
        const belegt = new Array(N).fill(null), Z = [];
        W.achsen.forEach((a, i) => { if (a.r === 'L') { const id = ladenAn(h, a); belegt[i] = id || ('?' + i); Z.push({ id, i, lo: i, hi: i, ber: ZJA[ART[id]] || ZJA.standard }); } });
        const frei = j => j >= 0 && j < N && belegt[j] === null && (W.achsen[j].r === 'F' || W.achsen[j].r === 'S');
        const platz = (j, s) => { let n = 0; while (frei(j)) { n++; j += s; } return n; };
        for (const ziel of [0, 1]) { let weiter = true;
          while (weiter) { weiter = false;
            for (const z0 of Z) { if (z0.hi - z0.lo + 1 >= z0.ber[ziel]) continue;
              const r = frei(z0.hi + 1), l = frei(z0.lo - 1); if (!r && !l) continue;
              const nimmR = r && (!l || (W.achsen[z0.hi + 1].r === 'S') > (W.achsen[z0.lo - 1].r === 'S') || ((W.achsen[z0.hi + 1].r === 'S') === (W.achsen[z0.lo - 1].r === 'S') && platz(z0.hi + 1, 1) >= platz(z0.lo - 1, -1)));
              if (nimmR) belegt[++z0.hi] = z0.id; else belegt[--z0.lo] = z0.id; weiter = true; } } }
        for (const z0 of Z) { const ax = []; for (let j = z0.lo; j <= z0.hi; j++) ax.push(j);
          const ka = j => { const a = W.achsen[j], u = uVon(w, a.c); return [u - a.b / 2, u + a.b / 2]; };
          fronten.push({ laden: z0.id, haus: h.nr, wand: W.i, achsen: ax, band: { u0: r3(ka(z0.lo)[0]), u1: r3(ka(z0.hi)[1]) },
            teile: ax.map(j => teil(W, w, j, j === z0.i ? 'tuer' : 'schau', k, H)) }); }
        W.achsen.forEach((a, i) => { if (a.r === 'T') haustueren.push({ haus: h.nr, wand: W.i, teil: teil(W, w, i, 'haustuer', k, H) }); }); } }
    return { fronten, haustueren, ohne };
  }
  const FassadePlan = { plane };
  if (typeof module !== 'undefined' && module.exports) module.exports = { FassadePlan }; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.FassadePlan = FassadePlan; }
})(typeof window !== 'undefined' ? window : globalThis);
