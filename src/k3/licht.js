// THE BLOCK – Licht-Kern (Auftrag 2026-12-09-1348-licht, Bauzettel docs/plan/bauzettel-licht.md, Okay 09.12., 13:58 „Okay, Schatten als Schraffur“).
// Ohne Seite und ohne Bild: Sonnenstand und Farben je Uhrzeit, Anteil leuchtender Fenster, offene Läden, Laternen aus dem Gehwegnetz.
// Die Schicht tools/karte3/licht_schicht.js zeichnet damit (Shader, Schattenkarte, Lichtkarte). Prüfung: test/k3-licht.cjs (Node), test/k3-licht-welt.cjs (Welt).
// Stimmung nach stil.md (gedeckt, Papierlicht) und Bible Abschnitt 19 (Morgen grau, Abend Laternen und Kioske, Nacht dunkle Höfe).
(function (wurzel) {
  'use strict';
  const R = {
    auf: 6.0, unter: 19.2,         // Sonnenauf- und -untergang (Stunde); passend zu den Himmelszeiten in spiel_zugang.js (Tag 7–18, Abend 18–20 und 5–7)
    hoeheMax: 0.62,                // höchster Sonnenstand als y-Anteil der Richtung (rund 38°, Frühjahr/Herbst an der Ostsee)
    laterneAbstand: 28,            // m entlang des Gehwegs
    laterneRand: 0.5,              // m vor der Bordsteinkante
    laterneMin: 13,                // m Mindestabstand zweier Laternen
    rundUm: ['kiosk', 'tankstelle', 'spielhalle'],   // Läden, die nachts offen und hell sind (Referenz 4; Bauzettel Stufe 3, Befund 34 des zweiten Prüfers)
    offen: [8, 20],                // gewöhnliche Läden
  };
  // Stützstellen je Stunde: Sonne (Farbe × Stärke), Himmelslicht oben, Bodenlicht unten, Laternen an (0–1)
  const K = [
    [0.0, [0, 0, 0], [.20, .22, .30], [.07, .07, .08], 1],
    [4.5, [0, 0, 0], [.21, .23, .31], [.07, .07, .08], 1],
    [5.8, [.10, .09, .09], [.36, .38, .44], [.15, .15, .16], 1],          // Morgen: graues Licht (Bible 19)
    [6.8, [.42, .38, .34], [.50, .51, .55], [.26, .25, .24], .4],
    [8.0, [.90, .84, .73], [.46, .47, .50], [.27, .25, .23], 0],
    [12.0, [1.0, .94, .83], [.48, .48, .49], [.29, .27, .24], 0],
    [16.5, [.98, .86, .70], [.47, .46, .47], [.28, .26, .23], 0],
    [18.3, [.66, .44, .28], [.50, .44, .44], [.30, .25, .22], .2],          // Abend: warm, gedämpft
    [19.3, [.22, .14, .10], [.34, .31, .37], [.16, .14, .14], .9],
    [20.6, [0, 0, 0], [.21, .23, .31], [.08, .08, .09], 1],
    [24.0, [0, 0, 0], [.20, .22, .30], [.07, .07, .08], 1],
  ];
  // Anteil leuchtender Fenster je Stunde (abends viele, ab Mitternacht wenige, morgens ab 5 wieder einige; tagsüber keine)
  const F = [[0, .22], [1, .14], [3, .07], [4.8, .08], [6, .26], [7.3, .12], [8.2, 0], [16.2, 0], [17.5, .3], [19, .5], [21, .55], [22.5, .42], [24, .22]];
  const lerp = (a, b, t) => a + (b - a) * t;
  const stunde = h => ((h % 24) + 24) % 24;
  function abschnitt(T, h) { h = stunde(h); for (let i = 0; i < T.length - 1; i++) if (h >= T[i][0] && h <= T[i + 1][0]) return [T[i], T[i + 1], (h - T[i][0]) / ((T[i + 1][0] - T[i][0]) || 1)]; return [T[0], T[0], 0]; }
  function sonne(h) {   // Richtung zur Sonne (x Osten, z Süden, y oben); nachts der Mond (schwach, steht hoch im Süden)
    h = stunde(h); const tag = h > R.auf && h < R.unter;
    if (!tag) { const d = [-0.25, 0.85, 0.45], l = Math.hypot(...d); return { dir: d.map(v => v / l), tag: false, hoehe: 0 }; }
    const a = Math.PI * (h - R.auf) / (R.unter - R.auf), y = Math.sin(a) * R.hoeheMax + 0.06, x = Math.cos(a), z = Math.sin(a) * 0.62 + 0.12, l = Math.hypot(x, y, z);
    return { dir: [x / l, y / l, z / l], tag: true, hoehe: y / l };
  }
  function farben(h) {
    const [a, b, t] = abschnitt(K, h), m = (i) => a[i].map((v, j) => lerp(v, b[i][j], t));
    return { sonne: m(1), himmel: m(2), boden: m(3), laternen: lerp(a[4], b[4], t) };
  }
  function fensterAnteil(h) { const [a, b, t] = abschnitt(F, h); return Math.round(lerp(a[1], b[1], t) * 1000) / 1000; }
  // Ein Fenster leuchtet, wenn seine feste Zufallszahl unter dem Anteil liegt: dieselben Fenster bleiben an, während der Anteil sinkt
  function hash(x, y, z) { let n = Math.imul(Math.floor(x * 2) | 0, 73856093) ^ Math.imul(Math.floor(y * 2) | 0, 19349663) ^ Math.imul(Math.floor(z * 2) | 0, 83492791); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function fensterAn(x, y, z, h) { return hash(x, y, z) < fensterAnteil(h); }
  function ladenOffen(art, h) { h = stunde(h); const a = String(art || '').toLowerCase(); if (R.rundUm.some(k => a.includes(k))) return true; return h >= R.offen[0] && h < R.offen[1]; }
  // Laternen: entlang der Kanten „gehweg“ alle laterneAbstand m, zur Fahrbahn hin versetzt; istFahrbahn(x,z) entscheidet die Seite (ohne Fahrbahn daneben keine Laterne)
  function laternen(G, istFahrbahn) {
    const P = G.punkte, out = [], gitter = new Map(), Z = R.laterneMin, schl = (x, z) => Math.floor(x / Z) + ',' + Math.floor(z / Z);
    const frei = (x, z) => { const i = Math.floor(x / Z), j = Math.floor(z / Z); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of gitter.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(q.x - x, q.z - z) < Z) return false; return true; };
    for (const k of G.kanten) {
      if (k[2] !== 'gehweg') continue; const A = P[k[0]], B = P[k[1]], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 6) continue;
      const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, n = Math.max(1, Math.floor(L / R.laterneAbstand));
      for (let i = 0; i < n; i++) {
        const s = (i + 0.5) * L / n, x = A[0] + dx * s, z = A[1] + dz * s; let seite = 0;
        for (const sg of [1, -1]) { const nx = -dz * sg, nz = dx * sg; if (istFahrbahn(x + nx * 3.2, z + nz * 3.2) && !istFahrbahn(x - nx * 1.0, z - nz * 1.0)) { seite = sg; break; } }
        if (!seite) continue; const nx = -dz * seite, nz = dx * seite; let r = 0; while (r < 6 && !istFahrbahn(x + nx * (r + 0.25), z + nz * (r + 0.25))) r += 0.25;
        r = Math.max(0, Math.min(r - R.laterneRand, r)); const lx = x + nx * r, lz = z + nz * r;   // Mast 0,5 m vor der Bordsteinkante (laterneRand)
        if (istFahrbahn(lx, lz) || !frei(lx, lz)) continue;
        const q = { x: Math.round(lx * 10) / 10, z: Math.round(lz * 10) / 10, rx: Math.round(nx * 100) / 100, rz: Math.round(nz * 100) / 100 };
        out.push(q); const s2 = schl(q.x, q.z); if (!gitter.has(s2)) gitter.set(s2, []); gitter.get(s2).push(q);
      }
    }
    return out;
  }
  const Licht3 = { R, K, F, sonne, farben, fensterAnteil, fensterAn, hash, ladenOffen, laternen, stunde };
  if (typeof module !== 'undefined' && module.exports) module.exports = Licht3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Licht3 = Licht3; }
})(typeof window !== 'undefined' ? window : globalThis);
