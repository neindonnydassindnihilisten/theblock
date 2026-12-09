// THE BLOCK – Strang H, H1c: Raum-Erzeuger in der Welt (Auftrag 2026-12-09-0949-h1c, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H1c).
// Nur mit MH_H=1 (Haken „MH-H H1“ in welt3.py); ?hausinnen=0 schaltet ab. Läuft nach dem Motor, der Innenraum- und der Kampfschicht (vor Aktions- und Menüschicht) und benutzt seine Namen
// (D, KG, KZ, KW, KH, gl, P_FARBE, setz, puffer, sp, steht, imAutoFlag) – der Motor selbst bleibt unverändert.
//  - Erzeugt im Umkreis 60 m um die Figur die Hauskörper mit Raster (window.__raster.koerper, dieselben Daten wie soll.json), je Bild höchstens einen (WH16), nächster zuerst;
//    ab 80 m wird der Körper vergessen (Speicher, Puffer) und ist wieder massiv.
//  - Kollision: für erzeugte Körper fragt blockiert() den Erzeuger statt des massiven Körpers: innen frei(), am Rand durch() (Türen und Durchgänge, Fenster zu);
//    im Auto bleibt der Körper massiv. Alle anderen Körper und Schichten wie vorher (der Eintrag des Körpers wird nur für diesen Aufruf ausgeblendet).
//  - Boden: im Umriss eines erzeugten Körpers trägt der Boden des Erzeugers (Geschosse, Treppenläufe, Löcher).
//  - Bild: Innenwände, Böden/Decken, Treppenläufe und Geländer als Grauraum-Kästen (eigener Puffer je Körper). Die Fassade bleibt außen zu (H1b).
// Gegenproben: ?hausinnen=tuerzu (Türen zu), ?hausinnen=bodenweg (Obergeschosse ohne Boden).
(function () {
  'use strict';
  const MODUS = (() => { try { return new URLSearchParams(location.search).get('hausinnen'); } catch (e) { return null; } })();
  if (MODUS === '0' || !window.K3 || !K3.InnenGen) return;
  // __raster.koerper füllt der Motor erst beim Bau der Körper (nach dem Laden der Skripte): Start beim ersten Bild danach oder bei der ersten Frage
  let API = null; const bereit = () => window.__raster && window.__raster.koerper && window.__raster.koerper.length > 0;
  let KAPUTT = null; const versuche = () => { if (API || KAPUTT || !bereit()) return; try { start(); } catch (e) { KAPUTT = String(e); console.error('hausinnen start', e); } };   /* Befund 28: ein Fehler beim Start nur einmal, Spiel läuft weiter */
  const _zeichne0 = zeichne; zeichne = function (dt) { versuche(); return (API && zeichneH ? zeichneH : _zeichne0)(dt); };
  window.__hausInnen = () => { versuche(); return API || (KAPUTT ? { an: false, fehler: KAPUTT } : null); };
  let zeichneH = null;
  function start() {
  const R_AN = 60, R_AB = 80, NEU_ALLE = 15;
  // ---------- Soll wie tools/karte3/h0_soll.cjs (gleiche Felder, gleiche Rundung) ----------
  const r3 = v => Math.round(v * 1000) / 1000, HI = {}; for (const h of D.haus) if (h.nr !== undefined) HI[h.nr] = h;
  const S = { tueren: D.tueren || [], haeuser: [] };
  for (const K of window.__raster.koerper) { const h = HI[K.nr]; if (!h || !h.p) continue;
    S.haeuser.push({ nr: K.nr, haus: K.haus || null, art: K.art, geschosse: K.geschosse, eg: r3(K.eg), og: r3(K.og), z: h.z, u: h.u, hoehe: h.h, p: h.p.map(q => [r3(q[0]), r3(q[1])]),
      tuer: K.tuer || null, laeden: (K.laeden || []).map(l => Object.assign({}, l)),
      waende: K.waende.map(W => ({ i: W.i, laenge: r3(W.laenge), art: W.art, og: W.og, achsen: W.achsen.map(a => ({ c: [r3(a.c[0]), r3(a.c[1])], b: r3(a.b), r: a.r, key: a.key, so: r3(a.so || 0), ge: r3(a.ge || 0), tb: r3(a.tb || 0), st: r3(a.st || 0) })) })) }); }
  const gen = K3.InnenGen.erstelle(S), SI = {}; for (const s of S.haeuser) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of s.p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } s.bb = [a, b, c, d]; SI[s.nr] = s; }
  // ---------- Geometrie ----------
  function imPolyH(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function abstS(x, z, A, B) { const dx = B[0] - A[0], dz = B[1] - A[1], l = dx * dx + dz * dz || 1; let t = ((x - A[0]) * dx + (z - A[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(A[0] + dx * t - x, A[1] + dz * t - z); }
  function randAbst(P, x, z) { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, abstS(x, z, P[i], P[(i + 1) % P.length])); return m; }
  function innenPunkt(P) { const c = P.reduce((s, q) => [s[0] + q[0] / P.length, s[1] + q[1] / P.length], [0, 0]); if (imPolyH(c[0], c[1], P) && randAbst(P, c[0], c[1]) > 0.5) return c;
    let a = 1e9, b = 1e9, cc = -1e9, d = -1e9; for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    let best = null, bm = 0; for (let x = a; x <= cc; x += 0.25) for (let z = b; z <= d; z += 0.25) if (imPolyH(x, z, P)) { const m = randAbst(P, x, z); if (m > bm) { bm = m; best = [x, z]; } } return best; }
  function wand(nr, i) { const s = SI[nr], P = s.p, A = P[i], B = P[(i + 1) % P.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    let n = [d[1], -d[0]]; if (imPolyH(m[0] + n[0] * 0.05, m[1] + n[1] * 0.05, P)) n = [-n[0], -n[1]]; return { d, n }; }
  // ---------- Kollisionseinträge des Motors je Körper (gleiche Referenz p wie D.haus) ----------
  function kgEintrag(s) { const h = HI[s.nr]; if (!h || h.k === 0) return null; const i = Math.floor(s.p[0][0] / KZ), j = Math.floor(s.p[0][1] / KZ);
    for (let jj = Math.max(0, j - 1); jj <= Math.min(KH - 1, j + 1); jj++) for (let ii = Math.max(0, i - 1); ii <= Math.min(KW - 1, i + 1); ii++) for (const e of KG[jj * KW + ii]) if (e.p === h.p) return e; return null; }
  // ---------- Erzeugen und Vergessen ----------
  const AKTIV = new Map(), Z = { n: 0, summe: 0, max: 0, jeBildMax: 0, maxNr: null, mittel: 0, ohneKG: 0 }; let bildNr = 0, liste = [], zuletzt = -999, LP = [1e9, 1e9];
  function erzeuge(nr) { const t0 = performance.now(), g = gen.haus(nr), s = SI[nr], A = { nr, s, g, kg: kgEintrag(s), buf: null }; if (!A.kg) Z.ohneKG++;
    try { baue(A); } catch (e) { A.buf = { n: 0 }; console.error('hausinnen baue', e); } const dt = performance.now() - t0;   /* Zeit mit Bild-Puffer (Befund 24) */
    Z.n++; Z.summe += dt; Z.mittel = +(Z.summe / Z.n).toFixed(2); if (dt > Z.max) { Z.max = +dt.toFixed(1); Z.maxNr = nr; }
    AKTIV.set(nr, A); }
  function vergiss(nr) { const A = AKTIV.get(nr); if (!A) return; if (A.buf) { gl.deleteBuffer(A.buf.b); gl.deleteVertexArray(A.buf.vao); } AKTIV.delete(nr); gen.vergiss(nr); }
  const bbAbst = (s, x, z) => Math.hypot(Math.max(s.bb[0] - x, 0, x - s.bb[2]), Math.max(s.bb[1] - z, 0, z - s.bb[3]));
  function pflege() { bildNr++; const x = sp.x, z = sp.z; let n = 0;
    for (const nr of [...AKTIV.keys()]) if (bbAbst(SI[nr], x, z) > R_AB) vergiss(nr);
    if (bildNr - zuletzt >= NEU_ALLE || Math.hypot(x - LP[0], z - LP[1]) > 15) { zuletzt = bildNr; LP = [x, z];   /* alle 15 Bilder oder nach Sprung/Fahrt über 15 m (nicht jedes Bild: Befund 23) */ liste = S.haeuser.filter(s => !AKTIV.has(s.nr) && bbAbst(s, x, z) <= R_AN).map(s => [randAbst(s.p, x, z), s.nr]).sort((a, b) => a[0] - b[0]).map(q => q[1]); }
    while (liste.length) { const nr = liste.shift(); if (AKTIV.has(nr)) continue; if (bbAbst(SI[nr], x, z) > R_AN) continue; erzeuge(nr); n++; break; }   // je Bild höchstens einer (WH16)
    Z.jeBildMax = Math.max(Z.jeBildMax, n); }
  // ---------- Fragen ----------
  function naheAktive(x, z, r) { const out = []; for (const A of AKTIV.values()) { const b = A.s.bb; if (x < b[0] - r || x > b[2] + r || z < b[1] - r || z > b[3] + r) continue; out.push(A); } return out; }
  // Wer fragt? Der Erzeuger gilt nur für die Figur zu Fuß (Befunde 2–7 des zweiten Prüfers): Schritte der Figur über gang() (Flag FIGUR) und, ohne Höhe, die Kamera
  // im Bild (Flag BILD) bis 4 m um die Figur im Haus der Figur. Alle anderen (Passanten mit Höhe, Autos, Auto herholen, Schichten ohne Höhe) sehen den massiven Körper wie vorher.
  let FIGUR = 0, IMBILD = 0, HER = 0;
  const imHaus = (s, y) => y >= s.z - 0.5 && y <= s.z + s.hoehe - 0.5;        // ein Höhenfenster für Kollision, Boden und Haus der Figur (Befund 12)
  // Haus der Figur: Körper, in dessen Umriss die Figur auf seiner Höhe steht (zu Fuß)
  function hausDerFigur() { if (imAutoFlag() || typeof steht === 'undefined' || steht === undefined) return null;
    for (const A of AKTIV.values()) { const s = A.s; if (imHaus(s, steht) && imPolyH(sp.x, sp.z, s.p)) return A; } return null; }
  // Antwort des Erzeugers für A: true sperrt, false frei, null = der Motor entscheidet (über dem Dach, unter dem Haus: Befund 1)
  function sperrtA(A, x, z, r, y) { const s = A.s, P = s.p, drin = imPolyH(x, z, P), ra = randAbst(P, x, z);
    if (!drin && ra >= r) return false;
    if (y === undefined || !imHaus(s, y)) return null;
    if (drin && ra >= r) return !gen.frei(s.nr, x, z, Math.max(y, s.z), r);
    if (MODUS === 'tuerzu') return true;
    return !gen.durch(s.nr, x, z, Math.max(y, s.z), r); }
  function fuerFigur(x, z, y) { if (HER || imAutoFlag()) return undefined; if (MODUS === 'aussen') return y;    /* Gegenprobe: Erzeuger für alle */
    if (y !== undefined) return FIGUR ? y : undefined;
    const H = IMBILD ? hausDerFigur() : null; return H && Math.hypot(x - sp.x, z - sp.z) <= 4 ? steht : undefined; }
  const _blockiert = blockiert, _bodenY = bodenY, _zeichne = _zeichne0, _gang = gang, _autoHer = autoHer;
  gang = function (x, z, r) { FIGUR++; try { return _gang(x, z, r); } finally { FIGUR--; } };
  autoHer = function () { HER++; try { return _autoHer.apply(this, arguments); } finally { HER--; } };   // Befund 5: Auto nie in ein Haus holen
  blockiert = function (x, z, r, y) { if (!AKTIV.size) return _blockiert(x, z, r, y); const N = naheAktive(x, z, r || 0); if (!N.length) return _blockiert(x, z, r, y);
    const yy = fuerFigur(x, z, y); if (yy === undefined) return _blockiert(x, z, r, y);
    const weg = []; for (const A of N) { const e = sperrtA(A, x, z, r || 0, yy); if (e === true) return true; if (e === false && A.kg) weg.push(A); }
    const alt = []; for (const A of weg) { alt.push([A.kg, A.kg.a]); A.kg.a = 1e12; }      // nur für diesen Aufruf: Körper des Motors ausblenden
    try { return _blockiert(x, z, r, y); } finally { for (const [e, a] of alt) e.a = a; } };
  // Boden: nur mit Bezugshöhe (Schritte, Bild der Figur); ohne Bezug (Autos zeichnen, Auto setzen) das Gelände wie vorher (Befund 7). Körper auf passender Höhe (Befund 13).
  bodenY = function (x, z, ref) { const g = _bodenY(x, z, ref); if (!AKTIV.size || ref === undefined || HER || imAutoFlag()) return g;
    for (const A of naheAktive(x, z, 0)) { const s = A.s; if (!imHaus(s, ref) || !imPolyH(x, z, s.p)) continue;
      let b = gen.boden(s.nr, x, z, Math.max(ref, s.z)); if (MODUS === 'bodenweg' && b !== null && b > s.z + 0.5) b = null; return b === null ? g : b; }
    return g; };
  // ---------- Bild: Grauraum je Körper ----------
  const FARBE = { wand: [.74, .72, .68], boden: [.52, .5, .47], decke: [.8, .79, .76], treppe: [.6, .56, .5], gel: [.35, .33, .31] };
  function baue(A) { const V = [], g = A.g, s = A.s;
    const tri = (a, b, c, f) => { for (const q of [a, b, c]) V.push(q[0], q[1], q[2], 0, -100, f[0], f[1], f[2]); };
    const quad = (a, b, c, d, f) => { tri(a, b, c, f); tri(a, c, d, f); };
    const kasten = (A2, B2, y0, y1, dick, f) => { const dx = B2[0] - A2[0], dz = B2[1] - A2[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * dick / 2, nz = dx / L * dick / 2;
      const p = [[A2[0] + nx, A2[1] + nz], [B2[0] + nx, B2[1] + nz], [B2[0] - nx, B2[1] - nz], [A2[0] - nx, A2[1] - nz]], h = k => [p[k][0], 0, p[k][1]];
      for (let k = 0; k < 4; k++) { const a = p[k], b = p[(k + 1) % 4], m = .82 + .1 * (k % 2); quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], f.map(c => c * m)); }
      quad([p[0][0], y1, p[0][1]], [p[1][0], y1, p[1][1]], [p[2][0], y1, p[2][1]], [p[3][0], y1, p[3][1]], f); void h; };
    for (const w of g.waende) kasten(w.a, w.b, w.y0 + 0.01, w.y1 - 0.01, 0.1, FARBE.wand);
    for (const w of g.gelaender) kasten(w.a, w.b, w.y, w.y + 1.0, 0.05, FARBE.gel);
    for (const r of g.raeume) { if (r.geschoss > 0 && r.art === 'treppenhaus') continue;   // Treppenloch: Podeste und Läufe tragen, die Fläche bleibt offen (Grauraum)
      const y = r.geschoss === 0 ? r.y + 0.01 : r.y, f = r.geschoss === 0 ? FARBE.boden : FARBE.decke, P = r.poly;
      for (let i = 1; i + 1 < P.length; i++) tri([P[0][0], y, P[0][1]], [P[i][0], y, P[i][1]], [P[i + 1][0], y, P[i + 1][1]], f); }
    for (const L of g.laeufe) { const P = L.poly; quad([P[0][0], L.y0, P[0][1]], [P[1][0], L.y0, P[1][1]], [P[2][0], L.y1, P[2][1]], [P[3][0], L.y1, P[3][1]], FARBE.treppe); }
    A.buf = V.length ? puffer(new Float32Array(V)) : { n: 0 }; A.dreiecke = V.length / 24; void s; }
  let BILD = { dreiecke: 0, haeuser: 0 };
  let ORT_KARO = null;
  window.__hiZeichne = function (setz, kr) { let n = 0, hz = 0; const je = {}; if (!AKTIV.size || kam.modus === 0 || kam.modus === 4) { BILD = { dreiecke: 0, haeuser: 0, je }; return 0; }   /* von oben und isometrisch deckt das Dach (Befund 27) */
    setz(P_FARBE); if (kr) kr(P_FARBE); if (!ORT_KARO) ORT_KARO = gl.getUniformLocation(P_FARBE, 'karo'); gl.uniform1f(ORT_KARO, 0);
    for (const A of AKTIV.values()) { if (!A.buf) baue(A); if (!A.buf.n) continue; gl.bindVertexArray(A.buf.vao); gl.drawArrays(gl.TRIANGLES, 0, A.buf.n); n += A.buf.n / 3; je[A.nr] = A.buf.n / 3; hz++; }
    BILD = { dreiecke: n, haeuser: hz, je }; return hz; };
  zeichneH = function (dt) { try { pflege(); } catch (e) { console.error('hausinnen', e); } IMBILD++; try { return _zeichne(dt); } finally { IMBILD--; } };
  // ---------- Kamera im Haus der Figur: die ganze Strecke Kopf–Kamera im Umriss und frei (wie kameraK in innen.js), unter der Decke des Geschosses ----------
  const _kamK = window.__innenKamK, _kamY = window.__innenKamY; let AUGE = null, KAMK = null;
  if (MODUS !== 'kamera') {   /* Gegenprobe ?hausinnen=kamera: Kamera ohne Schicht */
  window.__innenKamK = function (tp, rv, A, k) { k = _kamK ? _kamK(tp, rv, A, k) : k; const H = hausDerFigur(); KAMK = null; if (!H) return k; const s = H.s, y0 = Math.max(steht, s.z);
    const ok = kk => { const n = Math.max(1, Math.ceil(A * kk / .15)); for (let i = 1; i <= n; i++) { const t = kk * i / n, x = tp[0] - rv[0] * A * t, z = tp[2] - rv[2] * A * t; if (!imPolyH(x, z, s.p) || randAbst(s.p, x, z) < 0.25 || !gen.frei(s.nr, x, z, y0, 0.22)) return false; } return true; };
    for (let kk = Math.min(k, 1); kk > 1e-9; kk -= .06) if (ok(kk)) return (KAMK = kk); return (KAMK = 0); };
  window.__innenKamY = function (e, st) { let y = _kamY ? _kamY(e, st) : e[1]; const H = hausDerFigur(); if (H) { const s = H.s; let d = s.z + s.hoehe; for (let g = 1; g < s.geschosse; g++) { const yg = s.z + s.eg + (g - 1) * s.og; if (yg > steht + 2.0) { d = yg; break; } }
      y = Math.min(y, d - 0.35); }   /* Befund 11: Decke = nächste Geschossebene über dem Kopf, nicht die aus der Geschossnummer (Treppenlauf) */ AUGE = [e[0], y, e[2], H ? H.nr : null]; return y; };
  }
  // ---------- Schnittstelle (Prüfung, später H1b/H2/H5) ----------
  function strahl(a, c) { for (const s of S.haeuser) { const b = s.bb; if (Math.max(a[0], c[0]) < b[0] || Math.min(a[0], c[0]) > b[2] || Math.max(a[2], c[2]) < b[1] || Math.min(a[2], c[2]) > b[3]) continue;
      if (AKTIV.has(s.nr)) { if (!gen.strahl(s.nr, a, c)) return false; continue; }
      const n = 20; for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (c[0] - a[0]) * t, z = a[2] + (c[2] - a[2]) * t, y = a[1] + (c[1] - a[1]) * t; if (y >= s.z && y <= s.z + s.hoehe && imPolyH(x, z, s.p)) return false; } }
    return true; }
  API = ({ an: true, modus: MODUS, gen, soll: nr => SI[nr] || null, erzeugt: nr => AKTIV.has(nr), aktiv: () => [...AKTIV.keys()], zeit: Z, wand, innenPunkt,
    drin: (nr, x, z) => !!SI[nr] && imPolyH(x, z, SI[nr].p), randAbst: (nr, x, z) => randAbst(SI[nr].p, x, z), bild: () => BILD, strahl, umkreis: [R_AN, R_AB], kamera: () => ({ auge: AUGE, k: KAMK }), hausDerFigur: () => { const H = hausDerFigur(); return H ? H.nr : null; } });
  }
})();
