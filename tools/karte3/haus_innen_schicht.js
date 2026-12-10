// THE BLOCK – Strang H, H1c: Raum-Erzeuger in der Welt (Auftrag 2026-12-09-0949-h1c, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H1c).
// Nur mit MH_H=1 (Haken „MH-H H1“ in welt3.py); ?hausinnen=0 schaltet ab. Läuft nach dem Motor, der Innenraum- und der Kampfschicht (vor Aktions- und Menüschicht) und benutzt seine Namen
// (D, KG, KZ, KW, KH, gl, P_FARBE, setz, puffer, sp, steht, imAutoFlag) – der Motor selbst bleibt unverändert.
//  - Erzeugt im Umkreis 60 m um die Figur die Hauskörper mit Raster (window.__raster.koerper, dieselben Daten wie soll.json), je Bild höchstens einen (WH16), nächster zuerst;
//    ab 80 m wird der Körper vergessen (Speicher, Puffer) und ist wieder massiv.
//  - Kollision: für erzeugte Körper fragt blockiert() den Erzeuger statt des massiven Körpers: innen frei(), am Rand durch() (Türen und Durchgänge, Fenster zu);
//    im Auto bleibt der Körper massiv. Alle anderen Körper und Schichten wie vorher (der Eintrag des Körpers wird nur für diesen Aufruf ausgeblendet).
//  - Boden: im Umriss eines erzeugten Körpers trägt der Boden des Erzeugers (Geschosse, Treppenläufe, Löcher).
//  - Bild: Innenwände, Böden/Decken, Treppenläufe und Geländer als Grauraum-Kästen (eigener Puffer je Körper).
//  - H1b (Auftrag 2026-12-09-1048-h1b): Fenster und Haustüren als echte Öffnungen. Beim Bau der Fassade merkt der Raster-Code (Haken MH-H H1b in welt3.py) je Feld die Lage im
//    Bildpuffer des Motors (Achse v, Obergeschosse W.ogv). Für erzeugte Körper wird das Feld über jeder Öffnung des Erzeugers im Puffer ausgeblendet (48 Zahlen 0) und als Rahmen
//    um die Öffnung neu gezeichnet (gleiches Bild, gleiche Bildkoordinaten, acht Stücke), dazu Glas (durchsichtig, Zustand ganz/kaputt), Laibung (4 Seiten, 0,2 m tief) mit
//    Fensterbrett und eine innere Wandfläche mit denselben Löchern. Beim Vergessen kommt das Feld Byte für Byte zurück. Kollision bleibt: Fenster zu.
//    ?hausfenster=0 aus; Gegenproben ohnerahmen, nichtzurueck, wand.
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
  const S = { tueren: D.tueren || [], haeuser: [], ladenArt: {} };
  for (const l of ((D.k3w && D.k3w.laeden) || [])) S.ladenArt[l.id] = l.art;   // H2a: Ladenart aus derselben Datei wie im Node-Test (art/karte3/wirtschaft.json, F58)
  for (const K of window.__raster.koerper) { const h = HI[K.nr]; if (!h || !h.p) continue;
    S.haeuser.push({ nr: K.nr, haus: K.haus || null, art: K.art, geschosse: K.geschosse, eg: r3(K.eg), og: r3(K.og), z: h.z, u: h.u, hoehe: h.h, p: h.p.map(q => [r3(q[0]), r3(q[1])]),
      tuer: K.tuer || null, laeden: (K.laeden || []).map(l => Object.assign({}, l)),
      waende: K.waende.map(W => ({ i: W.i, laenge: r3(W.laenge), art: W.art, og: W.og, achsen: W.achsen.map(a => ({ c: [r3(a.c[0]), r3(a.c[1])], b: r3(a.b), r: a.r, key: a.key, so: r3(a.so || 0), ge: r3(a.ge || 0), tb: r3(a.tb || 0), st: r3(a.st || 0) })) })) }); }
  if (window.__fassadeTab && K3.FassadePlan) S.fassadeTab = window.__fassadeTab;   // MH-H HF (Lauf H 25): Fassaden-Plan nur mit MH_HF=1 – Schaufenster, Ladentür, Haustür aus dem Planer
  const gen = K3.InnenGen.erstelle(S, MODUS === 'hallenoffen' ? 'hallenoffen' : ''), SI = {};   /* MH-H H2a Lauf H 15: Gegenprobe HLW6 (?hausinnen=hallenoffen) */ for (const s of S.haeuser) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of s.p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } s.bb = [a, b, c, d]; SI[s.nr] = s; }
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
  // ---------- H1b: Fenster als Öffnungen (Felder des Fassadenpuffers) ----------
  const FM = (() => { try { return new URLSearchParams(location.search).get('hausfenster'); } catch (e) { return null; } })();
  const FEN = FM !== '0' && typeof kitG !== 'undefined' && typeof tex !== 'undefined';
  const LADEN_AUF = (() => { try { return new URLSearchParams(location.search).get('ladentuer') !== '0' && !!(window.K3 && K3.InnenLaden); } catch (e) { return false; } })();   /* nur mit Ladenmodul (MH_H2), sonst bleibt L zu wie WH36 (Befund 15) */   // H2a: ?ladentuer=0 lässt Ladentüren zu (Gegenprobe)
  const TIEFE = 0.2, Fz = { geschnitten: 0, ohneFeld: 0, fehler: 0, doppelt: 0 }, KAPUTT_GLAS = new Set(); let FEN_AUS = false;   /* Befund 1: Bruch bleibt über Vergessen und Erzeugen */
  const P_GLAS = FEN ? prog(VS, `#version 300 es
precision highp float;in vec2 vuv;in vec3 vc;in float vd;${NEBEL}out vec4 o;void main(){o=vec4(dunst(vc,vd),.3);}`) : null;
  // Öffnungen des Erzeugers mit ihrem Feld: Achse über die Mitte c, Geschoss über die Höhe, Schlüssel und Lage im Puffer aus dem Raster-Code
  function fensterListe(A) { if (!FEN) return []; const s = A.s, K = window.__raster.m[s.nr], out = []; if (!K) return out;
    const Y = j => j === 0 ? s.z : s.z + s.eg + (j - 1) * s.og;
    for (const o of A.g.oeffnungen) { if (o.art !== 'fenster' && !(o.art === 'tuer' && (o.r === 'T' || o.r === 'H' || (o.r === 'L' && LADEN_AUF)))) continue;   /* H2a: Ladentüren L offen (WH36 → H2) */ let f = null;
      for (const W of K.waende) { if (f) break; const ach = W.achsen.filter(a => a.r !== 'W'), m = ach.length, je = m ? W.og.length / m : 0;
        for (let k = 0; k < m && !f; k++) { const a = ach[k]; const oc = o.ac || o.c; if (Math.hypot(a.c[0] - oc[0], a.c[1] - oc[1]) > 0.01) continue;   /* MH-H HF: Feld über die Achsmitte (ac), das Loch kann im Plan neben ihr liegen */ const ym = (o.y0 + o.y1) / 2; let j = 0; for (let jj = 1; jj < s.geschosse; jj++) if (ym >= Y(jj)) j = jj;
          const key = j === 0 ? a.key : W.og[k * je + j - 1], v = j === 0 ? a.v : (W.ogv || [])[k * je + j - 1]; f = { key, v, j, wi: W.i }; } }
      if (!f || !(f.v >= 0) || !kitG[f.key]) { Fz.ohneFeld++; continue; }
      if (out.some(F => F.key === f.key && F.v === f.v)) { Fz.doppelt++; continue; }   /* Befund 2: zwei Öffnungen auf einem Feld – die zweite gar nicht (kein Loch ohne Rahmenschnitt) */
      const orig = new Float32Array(48); gl.bindBuffer(gl.ARRAY_BUFFER, kitG[f.key].b); gl.getBufferSubData(gl.ARRAY_BUFFER, f.v * 32, orig);
      if (orig.every(q => q === 0)) { Fz.fehler++; continue; }
      const yu = Math.min(orig[1], orig[41]), yo = Math.max(orig[1], orig[41]), y0 = Math.max(o.y0, yu), y1 = Math.min(o.y1, yo); if (y1 - y0 < 0.3) { Fz.ohneFeld++; continue; }   /* Befund 7: Loch nie höher als das Feld */
      const id = s.nr + ':' + out.length, w = wand(s.nr, o.i !== undefined ? o.i : f.wi);
      const om = gemalt(f.key, orig, o, y0, y1, A.g);   /* Lauf H 20 (Frage 8): Loch auf das gemalte Fenster bzw. die gemalte Tür des Bildes (Tabelle), sonst wie vorher aus der Achse */
      out.push(Object.assign({ o: om, w, id, orig, glas: o.art === 'fenster' ? (KAPUTT_GLAS.has(id) ? 0 : 1) : 0 }, f)); }
    if (FM === 'wand') for (const W of K.waende) for (const a of W.achsen) if ((a.r === 'B' || a.r === 'E') && a.v >= 0 && kitG[a.key]) { const orig = new Float32Array(48); gl.bindBuffer(gl.ARRAY_BUFFER, kitG[a.key].b); gl.getBufferSubData(gl.ARRAY_BUFFER, a.v * 32, orig); out.push({ o: null, key: a.key, v: a.v, j: 0, wi: W.i, nurWand: true, orig }); }   /* Gegenprobe: auch Mauerstücke aus */
    return out; }
  // Lauf H 20 (Frage 8, WH95): Rechteck des gemalten Fensters aus window.__fensterBild ([x0, x1, y0, y1] im Bild, von links und von oben) über die uv der Feldecken in die Welt.
  // Fenster: alle vier Kanten aus dem Bild; Türen: Breite und Oberkante aus dem Bild, unten bleibt der Boden der Öffnung (gemalte Stufe wird mit ausgeschnitten). Ohne Eintrag (Platzhalter rp_*) wie vorher.
  const FB = FM === 'achse' ? null : (window.__fensterBild || null), FBz = { gemalt: 0, achse: 0, geklemmt: 0 };
  function gemalt(key, f, o, y0, y1, g) { const T = FB && FB[key]; if (!T) { FBz.achse++; return Object.assign({}, o, { y0, y1 }); }
    const a = ecke(f, 0), b = ecke(f, 1), d = ecke(f, 5), du = b[3] - a[3], dv = d[4] - a[4]; if (Math.abs(du) < 1e-6 || Math.abs(dv) < 1e-6) { FBz.achse++; return Object.assign({}, o, { y0, y1 }); }
    const cl = v => Math.max(0, Math.min(1, v)), sA = cl((T[0] * 6 - a[3]) / du), sB = cl((T[1] * 6 - a[3]) / du), tA = cl((T[2] * 6 - a[4]) / dv), tB = cl((T[3] * 6 - a[4]) / dv);
    const s0 = Math.min(sA, sB), s1 = Math.max(sA, sB), sm = (s0 + s1) / 2, L = Math.hypot(b[0] - a[0], b[2] - a[2]), H = d[1] - a[1];
    const c = [a[0] + (b[0] - a[0]) * sm, a[2] + (b[2] - a[2]) * sm], yo = a[1] + H * Math.max(tA, tB), yu = o.art === 'tuer' ? y0 : a[1] + H * Math.min(tA, tB);
    // WH96: steht eine Innenwand des Erzeugers vor dem gemalten Fenster, aber nicht vor seiner eigenen Öffnung (Achse), endet das Loch 6 cm vor der Wand (Fenster versetzt gegenüber der Achse;
    // der Erzeuger kennt das gemalte Fenster nicht – Vorschlag für später: Erzeuger mit der Tabelle). Gemessen 6 von 783 Feldern in der Probe (HF8d).
    const nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L, ya = Math.min(yu, yo), yb = Math.max(yu, yo), oa = ((o.c[0] - a[0]) * (b[0] - a[0]) + (o.c[1] - a[2]) * (b[2] - a[2])) / (L * L) - o.b / 2 / L, ob = oa + o.b / L;
    let k0 = s0, k1 = s1, clip = 0;
    for (const W of (FM === 'ohneklemme' ? [] : (g && g.waende) || [])) { if (W.y1 <= ya + 0.05 || W.y0 >= yb - 0.05) continue; const ox = W.a[0] - W.b[0], oz = W.a[1] - W.b[1], ol = Math.hypot(ox, oz) || 1; if (Math.abs((ox * (b[0] - a[0]) + oz * (b[2] - a[2])) / (ol * L)) >= 0.5) continue;
      const vorAlt = (W.y1 > o.y0 + 0.05 && W.y0 < o.y1 - 0.05);
      for (const q of [W.a, W.b]) { const px = q[0] - a[0], pz = q[1] - a[2], ss = (px * (b[0] - a[0]) + pz * (b[2] - a[2])) / (L * L), dd = Math.abs(px * nx + pz * nz); if (dd > 0.15) continue;
        if (!(ss * L > s0 * L + 0.05 && ss * L < s1 * L - 0.05)) continue; if (vorAlt && ss * L > oa * L + 0.05 && ss * L < ob * L - 0.05) continue;
        if (ss < sm) k0 = Math.max(k0, ss + 0.06 / L); else k1 = Math.min(k1, ss - 0.06 / L); clip++; } }
    if (clip && k1 - k0 > 0.3 / L) { const km = (k0 + k1) / 2; FBz.geklemmt++; return Object.assign({}, o, { c: [a[0] + (b[0] - a[0]) * km, a[2] + (b[2] - a[2]) * km], b: (k1 - k0) * L, y0: yu, y1: yo, gemalt: key, geklemmt: clip }); }
    FBz.gemalt++; return Object.assign({}, o, { c, b: (s1 - s0) * L, y0: yu, y1: yo, gemalt: key }); }
  const NULL48 = new Float32Array(48);
  function fensterAn(A) { if (!FEN || !A.fo || !A.fo.length) return; const st = {};
    for (const F of A.fo) if (!F.nurWand) (st[F.key] || (st[F.key] = [])).push(F);
    if (!A.stuecke) { try { baueRahmen(A, st); } catch (e) { A.stuecke = null; throw e; } }   /* Befund 3: erst der Rahmen, dann ausblenden – wirft der Rahmen, bleibt die Fassade ganz */
    for (const F of A.fo) { if (F.aus) continue; gl.bindBuffer(gl.ARRAY_BUFFER, kitG[F.key].b); gl.bufferSubData(gl.ARRAY_BUFFER, F.v * 32, NULL48); F.aus = true; Fz.geschnitten++; } }
  function fensterZurueck(A) { if (!A.fo) return; for (const F of A.fo) { if (!F.aus) continue; if (FM === 'nichtzurueck') continue;   /* Befund 4: Zähler nur, wenn wirklich zurück */
      try { gl.bindBuffer(gl.ARRAY_BUFFER, kitG[F.key].b); gl.bufferSubData(gl.ARRAY_BUFFER, F.v * 32, F.orig); F.aus = false; Fz.geschnitten--; } catch (e) { Fz.fehler++; console.error('hausfenster zurück', e); } } }
  // Feld als Viereck: Ecken 0 (unten links), 1 (unten rechts), 2 (oben rechts), 5 (oben links); Punkt (s, t) bilinear, Lage und Bildkoordinaten
  const ecke = (f, k) => [f[k * 8], f[k * 8 + 1], f[k * 8 + 2], f[k * 8 + 3], f[k * 8 + 4]];
  function bil(F, s, t) { const f = F.orig, a = ecke(f, 0), b = ecke(f, 1), c = ecke(f, 2), d = ecke(f, 5), o = []; for (let i = 0; i < 5; i++) o.push((1 - s) * (1 - t) * a[i] + s * (1 - t) * b[i] + s * t * c[i] + (1 - s) * t * d[i]); return o; }
  function lochST(F) { const f = F.orig, a = ecke(f, 0), b = ecke(f, 1), d = ecke(f, 5), dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, o = F.o;
    const sc = ((o.c[0] - a[0]) * dx + (o.c[1] - a[2]) * dz) / (L * L), hb = o.b / 2 / L, H = (d[1] - a[1]) || 1, cl = v => Math.max(0, Math.min(1, v));
    return [cl(sc - hb), cl(sc + hb), cl((o.y0 - a[1]) / H), cl((o.y1 - a[1]) / H)]; }
  function baueRahmen(A, st) { A.stuecke = []; const G = [];
    for (const key in st) { const V = [];
      for (const F of st[key]) { if (F.o.art === 'fenster' && F.hfp) G.push(F); if (F.hfp) continue;   /* MH-H HFP: Probe-Feld bekommt das neue Teil statt des alten Rahmens */ const [s0, s1, t0, t1] = lochST(F), S = [0, s0, s1, 1], T = [0, t0, t1, 1], c = [F.orig[5], F.orig[6], F.orig[7]];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (i === 1 && j === 1) continue; if (S[i + 1] - S[i] < 1e-4 || T[j + 1] - T[j] < 1e-4) continue;
          const p = [bil(F, S[i], T[j]), bil(F, S[i + 1], T[j]), bil(F, S[i + 1], T[j + 1]), bil(F, S[i], T[j + 1])];
          for (const k of [0, 1, 2, 0, 2, 3]) V.push(p[k][0], p[k][1], p[k][2], p[k][3], p[k][4], c[0], c[1], c[2]); }
        if (F.o.art === 'fenster') G.push(F); }
      if (V.length) A.stuecke.push({ key, buf: puffer(new Float32Array(V)) }); }
    A.glasF = G; baueGlas(A); if (HFP) HFP.baue(A); }
  // ---------- MH-H HFP Anfang (Strang H, Lauf H 27, Auftrag 2026-12-10-0949-hf1-probe, Bauzettel bauzettel-fassade-mh.md Abschnitt „Lauf H 27“): Probe EG-Bausatz ----------
  // Nur mit MH_HF=1 und MH_HFP=1 (window.__hfTeile). An den Ladenzonen der Probeläden (?hfprobe=alle: jede Zone, ?hfprobe=0: keine – Gegenprobe) zeichnet die Schicht die
  // geschnittenen Teile (art/spiel/fassade/hf_*.webp, teile.json) statt des alten Rahmens: Schaufenster in drei Streifen (Ränder fest, Glas gezogen – wie der Schnitt), Ladentür
  // mittig auf ihrem Loch, daneben und darüber Pfeiler und Band aus dem Schaufensterbild. Bildlinks = links aus Sicht der Straße (Ecke: Variante nach der Seite des ganzen Pfeilers).
  // Material (WH111, kippbar): Haus-Nummer gerade Putz, ungerade Klinker. Stil nicht abgenommen (Frage 24).
  const HFP = (() => { const T = window.__hfTeile; if (!T || !S.fassadeTab || !window.K3 || !K3.FassadePlan || !FEN) return null;
    const q = (() => { try { return new URLSearchParams(location.search).get('hfprobe'); } catch (e) { return null; } })(); if (q === '0') return null;
    const MUT = (() => { try { return new URLSearchParams(location.search).get('hfmut'); } catch (e) { return null; } })();   /* Gegenproben am Prüfling (LH50): glas10 = Glasstreifen 10 cm verschoben, tuerbreit = Tür 15 % breiter; Lauf H 28: spiegel, ecketausch */
    const PROBE = q === 'alle' ? null : new Set(window.__hfProbe || []), PL = K3.FassadePlan.plane(S, S.fassadeTab, S.ladenArt || {}), M = {}, ST = { zonen: 0, felder: 0, teile: 0, ohneFeld: 0, ohneBild: 0, geladen: 0, n: 0 };
    for (const f of PL.fronten) { if (PROBE && !PROBE.has(f.laden)) continue; const h = SI[f.haus]; if (!h) continue; const W = h.waende.find(w => w.i === f.wand); if (!W) continue; ST.zonen++;
      for (const t of f.teile) { const a = W.achsen[t.achse]; M[f.haus + '|' + a.c[0].toFixed(2) + '|' + a.c[1].toFixed(2)] = { t, f, a, kl: hausNr(h) % 2 === 1 }; } }
    function hausNr(h) { const k = String(h.haus || h.nr); let z = 0; for (const ch of k) z = (z * 31 + ch.charCodeAt(0)) >>> 0; return z; }   /* Befund 12: Material je Haus (alle Körper eines Hauses gleich), nicht je Körper */
    const TX = {}; let bereit = false;
    Promise.all(Object.entries(T).map(([k, e]) => new Promise(ok => { const im = new Image(); im.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      TX[k] = t; ST.geladen++; ok(); }; im.onerror = () => ok(); im.src = e.url; }))).then(() => { bereit = true; for (const A of AKTIV.values()) neu(A); });
    function neu(A) { try { fensterZurueck(A); for (const S2 of A.stuecke || []) { gl.deleteBuffer(S2.buf.b); gl.deleteVertexArray(S2.buf.vao); } A.stuecke = null; markiere(A); if (!FEN_AUS) fensterAn(A); } catch (e) { console.error('hfprobe neu', e); } }
    function markiere(A) { if (!bereit) return; for (const F of A.fo || []) { if (!F.o || F.j !== 0 || !F.o.ac) continue; const m = M[A.nr + '|' + F.o.ac[0].toFixed(2) + '|' + F.o.ac[1].toFixed(2)]; if (m) F.hfp = m; } }
    // Wand in u (wie fassade_plan.js: ab P[W.i] Richtung P[W.i+1]); u → Feld-Parameter s über die Feldecken
    function baue(A) { if (A.hfB) for (const B of A.hfB) { gl.deleteBuffer(B.buf.b); gl.deleteVertexArray(B.buf.vao); } A.hfB = []; A.hfMess = []; const V = {};
      for (const F of A.fo || []) { if (!F.hfp) continue; const { t, a, kl } = F.hfp, s = A.s, P = s.p, i = F.hfp.f.wand, P0 = P[i], P1 = P[(i + 1) % P.length], L = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1, d = [(P1[0] - P0[0]) / L, (P1[1] - P0[1]) / L];
        const w = wand(s.nr, i), rechts = [w.n[1], -w.n[0]], flip = (d[0] * rechts[0] + d[1] * rechts[1] < 0) !== (MUT === 'spiegel');   /* Blick von der Straße auf die Wand: -n; rechts = (n_z, -n_x). Gegenprobe Lauf H 28: spiegel = Bild spiegelverkehrt */
        const ea = ecke(F.orig, 0), eb = ecke(F.orig, 1), ed = ecke(F.orig, 5), uV = p => (p[0] - P0[0]) * d[0] + (p[2] - P0[1]) * d[1], ua = uV(ea), ub = uV(eb), ulo = Math.min(ua, ub), uhi = Math.max(ua, ub), ya = ea[1], yd = ed[1];
        if (uhi - ulo < 0.5 || yd - ya < 0.5) { ST.ohneFeld++; continue; } ST.felder++;
        const xV = u => flip ? uhi - u : u - ulo, uX = x => flip ? uhi - x : ulo + x, Wf = uhi - ulo, eg = s.eg, c = [F.orig[5], F.orig[6], F.orig[7]];
        const sv = u => (u - ua) / (ub - ua), tv = y => (y - ya) / (yd - ya), punkt = (u, y) => bil(F, sv(u), tv(y));
        // Rechteck in Sicht-x [x0,x1] und Weltmaß y [y0,y1] über dem Fuß, Bildausschnitt [b0,b1] in m vom linken Bildrand, v aus y über die Bildhöhe H
        const rechteck = (key, x0, x1, y0, y1, b0, b1, BW, BH, v0y) => { y0 = Math.max(y0, ya - s.z); y1 = Math.min(y1, yd - s.z); if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3) return; const arr = V[key] || (V[key] = []);
          const ec = [[x0, y0, b0], [x1, y0, b1], [x1, y1, b1], [x0, y1, b0]].map(([x, y, b]) => { const p = punkt(uX(x), s.z + y); return [p[0], p[1], p[2], b / BW, 1 - (y - v0y) / BH]; });
          for (const k of [0, 1, 2, 0, 2, 3]) arr.push(ec[k][0], ec[k][1], ec[k][2], ec[k][3], ec[k][4], c[0], c[1], c[2]); };
        const k = t.key.split('_')[2], uLo = Math.min(t.loch.u0, t.loch.u1), uHi = Math.max(t.loch.u0, t.loch.u1), lx0 = Math.min(xV(uLo), xV(uHi)), lx1 = Math.max(xV(uLo), xV(uHi));
        const eL = /_el/.test(t.key), eR = /_er/.test(t.key), sL0 = flip ? eR : eL, sR0 = flip ? eL : eR, sL = MUT === 'ecketausch' ? sR0 : sL0, sR = MUT === 'ecketausch' ? sL0 : sR0,   /* Gegenprobe Lauf H 28: ecketausch = Eckvariante vertauscht */ mat = kl ? '_klinker' : '';
        const sk = 'hf_schau_' + k + (sL ? '_el' : '') + (sR ? '_er' : '') + mat, SB = T[sk]; if (!SB) { ST.ohneBild++; continue; }
        const BW = SB.groesse_m[0], BH = SB.groesse_m[1], gl0 = SB.glas_m.links, gr0 = SB.glas_m.rechts;
        if (t.art === 'schau') { rechteck(sk, 0, lx0, 0, eg, 0, gl0, BW, BH, 0); rechteck(sk, lx0 + (MUT === 'glas10' ? 0.1 : 0), lx1 + (MUT === 'glas10' ? 0.1 : 0), 0, eg, gl0, BW - gr0, BW, BH, 0); rechteck(sk, lx1 + (MUT === 'glas10' ? 0.1 : 0), Wf, 0, eg, BW - gr0, BW, BW, BH, 0);
          A.hfMess.push({ art: 'schau', key: sk, feld: [ulo, uhi], wf: Wf, flip }); ST.teile++; }
        else if (t.art === 'tuer') { const tk = 'hf_tuer_' + k, TB = T[tk]; if (!TB) { ST.ohneBild++; continue; } const TW = TB.groesse_m[0] * (MUT === 'tuerbreit' ? 1.15 : 1), TH = TB.groesse_m[1], vs = TB.mitte_versatz_m || 0 /* Befund 11: x ist schon Straßensicht, das Bild wird nie gespiegelt */, xc = (lx0 + lx1) / 2 - vs, t0 = xc - TW / 2, t1 = xc + TW / 2;
          rechteck(tk, t0, t1, 0, TH, 0, TW, TW, TH, 0);   // Tür mit Oberlicht, Bild bis TH
          rechteck(sk, 0, t0, 0, TH, 0, gl0, BW, BH, 0); rechteck(sk, t1, Wf, 0, TH, BW - gr0, BW, BW, BH, 0); rechteck(sk, 0, Wf, TH, eg, 0, BW, BW, BH, 0);   // Pfeiler links/rechts, Band darüber
          A.hfMess.push({ art: 'tuer', key: tk, feld: [ulo, uhi], wf: Wf, flip }); ST.teile++; } }
      for (const key in V) A.hfB.push({ key, buf: puffer(new Float32Array(V[key])) }); }
    function zeichne(setz) { if (FEN_AUS || !bereit) return 0; let n = 0; setz(P_TEX); gl.uniform1i(gl.getUniformLocation(P_TEX, 'T'), 0); gl.activeTexture(gl.TEXTURE0);
      for (const A of AKTIV.values()) for (const B of A.hfB || []) { if (!TX[B.key]) continue; gl.bindTexture(gl.TEXTURE_2D, TX[B.key]); gl.bindVertexArray(B.buf.vao); gl.drawArrays(gl.TRIANGLES, 0, B.buf.n); n++; }
      ST.n = n; return n; }
    function weg(A) { for (const B of A.hfB || []) { gl.deleteBuffer(B.buf.b); gl.deleteVertexArray(B.buf.vao); } A.hfB = null; }
    return { markiere, baue, zeichne, weg, stat: () => Object.assign({ bereit, probe: PROBE ? [...PROBE] : 'alle' }, ST),
      haus: nr => { const A = AKTIV.get(nr); return A ? { felder: (A.fo || []).filter(F => F.hfp).length, aus: (A.fo || []).filter(F => F.hfp && F.aus).length, alteRahmen: (A.stuecke || []).length, mess: A.hfMess || [], puffer: (A.hfB || []).map(B => { const a = new Float32Array(B.buf.n * 8); gl.bindBuffer(gl.ARRAY_BUFFER, B.buf.b); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, a); return { key: B.key, v: Array.from(a) }; }),
        loecher: (A.fo || []).filter(F => F.hfp).map(F => ({ art: F.o.art, c: F.o.c, ac: F.o.ac, b: F.o.b, y0: F.o.y0, y1: F.o.y1, n: F.w.n, d: F.w.d, aus: !!F.aus })) } : null; },
      zonen: () => PL.fronten.filter(f => !PROBE || PROBE.has(f.laden)).map(f => ({ laden: f.laden, haus: f.haus, wand: f.wand, achsen: f.achsen.length, teile: f.teile.map(t => t.key) })) }; })();
  // ---------- MH-H HFP Ende ----------
  function baueGlas(A) { if (A.glasB) { gl.deleteBuffer(A.glasB.b); gl.deleteVertexArray(A.glasB.vao); A.glasB = null; } const V = [], c = [.5, .58, .62];
    for (const F of A.glasF || []) { if (!F.glas) continue; const o = F.o, w = F.w, e = 0.06, bx = o.c[0] - w.n[0] * e, bz = o.c[1] - w.n[1] * e, h = o.b / 2;
      const p = [[bx - w.d[0] * h, o.y0, bz - w.d[1] * h], [bx + w.d[0] * h, o.y0, bz + w.d[1] * h], [bx + w.d[0] * h, o.y1, bz + w.d[1] * h], [bx - w.d[0] * h, o.y1, bz - w.d[1] * h]];
      for (const k of [0, 1, 2, 0, 2, 3]) V.push(p[k][0], p[k][1], p[k][2], 0, -100, c[0], c[1], c[2]); }
    if (V.length) A.glasB = puffer(new Float32Array(V)); }
  // Laibung (4 Seiten, Tiefe 0,2 m, unten das Fensterbrett 0,06 m weiter) und innere Wandfläche je Wand und Geschoss mit denselben Löchern – in den Grauraum-Puffer
  function innenFassade(A, quad, f) { const s = A.s, P = s.p, fo = (A.fo || []).filter(F => F.o); let nl = 0, ni = 0;
    for (const F of fo) { const o = F.o, w = F.w, h = o.b / 2, q = (u, y, t) => [o.c[0] + w.d[0] * u - w.n[0] * t, y, o.c[1] + w.d[1] * u - w.n[1] * t], fl = f.map(c => c * .9);
      quad(q(-h, o.y0, 0), q(-h, o.y1, 0), q(-h, o.y1, TIEFE), q(-h, o.y0, TIEFE), fl); quad(q(h, o.y0, 0), q(h, o.y1, 0), q(h, o.y1, TIEFE), q(h, o.y0, TIEFE), fl);
      quad(q(-h, o.y1, 0), q(h, o.y1, 0), q(h, o.y1, TIEFE), q(-h, o.y1, TIEFE), fl); quad(q(-h - .03, o.y0, -.03), q(h + .03, o.y0, -.03), q(h + .03, o.y0, TIEFE + .06), q(-h - .03, o.y0, TIEFE + .06), f.map(c => c * .8)); nl += 4; }
    const ebenen = []; for (let j = 0; j < s.geschosse; j++) ebenen.push(j === 0 ? s.z : s.z + s.eg + (j - 1) * s.og); ebenen.push(s.z + s.hoehe);
    for (let i = 0; i < P.length; i++) { const w = wand(s.nr, i), Aa = P[i], Bb = P[(i + 1) % P.length], L = Math.hypot(Bb[0] - Aa[0], Bb[1] - Aa[1]); if (L < 0.05) continue;   /* Befund 5: ganze Länge (an Außenecken liegt der Überstand hinter der Nachbarfläche) */
      const pt = (u, y) => [Aa[0] + w.d[0] * u - w.n[0] * TIEFE, y, Aa[1] + w.d[1] * u - w.n[1] * TIEFE];
      for (let j = 0; j + 1 < ebenen.length; j++) { const ya = ebenen[j], yb = ebenen[j + 1];
        const L2 = fo.filter(F => F.o.y0 < yb - 0.01 && F.o.y1 > ya + 0.01).map(F => { const u = (F.o.c[0] - Aa[0]) * w.d[0] + (F.o.c[1] - Aa[1]) * w.d[1], dd = Math.abs((F.o.c[0] - Aa[0]) * w.n[0] + (F.o.c[1] - Aa[1]) * w.n[1]); return dd < 0.1 ? [u - F.o.b / 2, u + F.o.b / 2, F.o.y0, F.o.y1] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]);
        let u = 0; const flaeche = (u0, u1, y0, y1) => { if (u1 - u0 < 1e-3 || y1 - y0 < 1e-3) return; quad(pt(u0, y0), pt(u1, y0), pt(u1, y1), pt(u0, y1), f); ni++; };
        for (const [a, b, y0, y1] of L2) { flaeche(u, Math.min(a, L), ya, yb); flaeche(Math.max(a, 0), Math.min(b, L), ya, Math.max(ya, y0)); flaeche(Math.max(a, 0), Math.min(b, L), Math.min(yb, y1), yb); u = Math.max(u, b); }
        flaeche(u, L, ya, yb); } }
    A.laibung = nl; A.innenflaechen = ni; }
  const AKTIV = new Map(), Z = { n: 0, summe: 0, max: 0, jeBildMax: 0, maxNr: null, mittel: 0, ohneKG: 0 }; let bildNr = 0, liste = [], zuletzt = -999, LP = [1e9, 1e9];
  function erzeuge(nr) { const t0 = performance.now(), g = gen.haus(nr), s = SI[nr], A = { nr, s, g, kg: kgEintrag(s), buf: null }; if (!A.kg) Z.ohneKG++;
    try { A.fo = fensterListe(A); } catch (e) { A.fo = []; console.error('hausfenster liste', e); }
    if (HFP) try { HFP.markiere(A); } catch (e) { console.error('hfprobe markiere', e); }   // MH-H HFP
    try { baue(A); } catch (e) { A.buf = { n: 0 }; console.error('hausinnen baue', e); }
    try { if (!FEN_AUS) fensterAn(A); } catch (e) { console.error('hausfenster an', e); } const dt = performance.now() - t0;   /* Zeit mit Bild-Puffer (Befund 24) */
    Z.n++; Z.summe += dt; Z.mittel = +(Z.summe / Z.n).toFixed(2); if (dt > Z.max) { Z.max = +dt.toFixed(1); Z.maxNr = nr; }
    AKTIV.set(nr, A); }
  function vergiss(nr) { const A = AKTIV.get(nr); if (!A) return; if (A.buf) { gl.deleteBuffer(A.buf.b); gl.deleteVertexArray(A.buf.vao); }
    try { fensterZurueck(A); } catch (e) { console.error('hausfenster zurück', e); } for (const S2 of A.stuecke || []) { gl.deleteBuffer(S2.buf.b); gl.deleteVertexArray(S2.buf.vao); } if (A.glasB) { gl.deleteBuffer(A.glasB.b); gl.deleteVertexArray(A.glasB.vao); } if (HFP) HFP.weg(A); /* MH-H HFP */ AKTIV.delete(nr); gen.vergiss(nr); }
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
  const FARBE = { wand: [.74, .72, .68], boden: [.52, .5, .47], decke: [.8, .79, .76], treppe: [.6, .56, .5], gel: [.35, .33, .31], tresen: [.55, .42, .3], regal: [.45, .4, .34], tisch: [.6, .5, .38], platz: [.5, .48, .45] };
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
    // H2a: Möbel des Ladens als Grauraum-Kästen (gleiche Umrisse wie Kollision und Strahl)
    const vM = V.length;
    if (MODUS !== 'ohnemoebel') for (const m of g.moebel || []) { const P = m.poly, f = FARBE[m.art] || FARBE.wand;
      for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], sh = .82 + .1 * (k % 2); quad([a[0], m.y0, a[1]], [b[0], m.y0, b[1]], [b[0], m.y1, b[1]], [a[0], m.y1, a[1]], f.map(c => c * sh)); }
      for (let i = 1; i + 1 < P.length; i++) tri([P[0][0], m.y1, P[0][1]], [P[i][0], m.y1, P[i][1]], [P[i + 1][0], m.y1, P[i + 1][1]], f); }
    A.moebelDreiecke = (V.length - vM) / 24;
    for (const L of g.laeufe) { const P = L.poly; quad([P[0][0], L.y0, P[0][1]], [P[1][0], L.y0, P[1][1]], [P[2][0], L.y1, P[2][1]], [P[3][0], L.y1, P[3][1]], FARBE.treppe); }
    if (FEN) innenFassade(A, quad, FARBE.wand);
    A.buf = V.length ? puffer(new Float32Array(V)) : { n: 0 }; A.dreiecke = V.length / 24; void s; }
  let BILD = { dreiecke: 0, haeuser: 0 };
  let ORT_KARO = null;
  let ORT_KM = null, ORT_KS = null, ORT_KT = null;
  function zeichneRahmen(setz) { if (!FEN || FEN_AUS || FM === 'ohnerahmen') return 0; let n = 0; setz(P_KIT); if (!ORT_KM) { ORT_KM = gl.getUniformLocation(P_KIT, 'modus'); ORT_KS = gl.getUniformLocation(P_KIT, 'skala'); ORT_KT = gl.getUniformLocation(P_KIT, 'T'); }
    gl.uniform1i(ORT_KT, 0); gl.activeTexture(gl.TEXTURE0);
    for (const A of AKTIV.values()) for (const S2 of A.stuecke || []) { gl.uniform1f(ORT_KM, S2.key[0] === 'f' ? 1 : 0); gl.uniform1f(ORT_KS, KSKALA[S2.key] || 6); gl.bindTexture(gl.TEXTURE_2D, tex['k_' + S2.key]); gl.bindVertexArray(S2.buf.vao); gl.drawArrays(gl.TRIANGLES, 0, S2.buf.n); n++; }
    return n; }
  function zeichneGlas(setz) { if (!FEN || FEN_AUS) return 0; let n = 0; setz(P_GLAS); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    try { for (const A of AKTIV.values()) if (A.glasB) { gl.bindVertexArray(A.glasB.vao); gl.drawArrays(gl.TRIANGLES, 0, A.glasB.n); n++; } } finally { gl.depthMask(true); gl.disable(gl.BLEND); } return n; }
  let OBEN_ZU = false;
  window.__hiZeichne = function (setz, kr) { let n = 0, hz = 0; const je = {}; if (!AKTIV.size) { BILD = { dreiecke: 0, haeuser: 0, je }; return 0; }
    /* Befund 6 H1b: von oben (Sicht 1) bleiben die Fassaden zu wie vor H1b (Felder zurück, nichts innen gezeichnet – Befund 27 H1c); beim Verlassen der Sicht wieder offen */
    if (FEN && kam.modus === 0 && !FEN_AUS) { for (const A of AKTIV.values()) fensterZurueck(A); FEN_AUS = OBEN_ZU = true; }
    else if (FEN && kam.modus !== 0 && OBEN_ZU) { OBEN_ZU = false; FEN_AUS = false; for (const A of AKTIV.values()) fensterAn(A); }
    if (kam.modus === 0) { BILD = { dreiecke: 0, haeuser: 0, je }; return 0; }
    const rr = zeichneRahmen(setz) + (HFP ? HFP.zeichne(setz) : 0);   /* MH-H HFP: neue Teile an den Probeläden */   /* H1b: der Rahmen um jede Öffnung muss gezeichnet werden, sobald das Feld ausgeblendet ist */
    setz(P_FARBE); if (kr) kr(P_FARBE); if (!ORT_KARO) ORT_KARO = gl.getUniformLocation(P_FARBE, 'karo'); gl.uniform1f(ORT_KARO, 0);
    for (const A of AKTIV.values()) { if (!A.buf) baue(A); if (!A.buf.n) continue; gl.bindVertexArray(A.buf.vao); gl.drawArrays(gl.TRIANGLES, 0, A.buf.n); n += A.buf.n / 3; je[A.nr] = A.buf.n / 3; hz++; }
    const gg = zeichneGlas(setz); BILD = { dreiecke: n, haeuser: hz, je }; return hz + rr + gg; };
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
  function fensterAPI() { return {
    stuecke: nr => { const A = AKTIV.get(nr); return A && A.stuecke ? A.stuecke.map(q => ({ key: q.key, b: q.buf.b, n: q.buf.n })) : null; },   /* Lauf H 20: Rahmenstücke roh für die Prüfung HF8 (Loch in Bildkoordinaten) */
    stat: () => ({ gemalt: FBz.gemalt, achse: FBz.achse, geklemmt: FBz.geklemmt, geschnitten: Fz.geschnitten, ohneFeld: Fz.ohneFeld, fehler: Fz.fehler, aus: FEN_AUS, modus: FM }),
    haus: nr => { const A = AKTIV.get(nr); if (!A) return null; void 0; const fo = (A.fo || []).filter(F => F.o); return { oeffnungen: fo.filter(F => F.aus).length, ladentueren: fo.filter(F => F.aus && F.o.art === 'tuer' && F.o.r === 'L').length, glas: fo.filter(F => F.o.art === 'fenster').map(F => F.glas), laibung: A.laibung || 0, innenflaechen: A.innenflaechen || 0 }; },
    zerbrich: (nr, pt) => { const A = AKTIV.get(nr); if (!A) return false; let best = null, bd = 1.0; for (const F of A.glasF || []) { if (!F.glas) continue; const o = F.o, y = Math.max(o.y0, Math.min(o.y1, pt[1])), d = Math.hypot(o.c[0] - pt[0], o.c[1] - pt[2], y - pt[1]) - o.b / 2; if (d < bd) { bd = d; best = F; } }
      if (!best) return false; best.glas = 0; KAPUTT_GLAS.add(best.id); baueGlas(A); return true; },
    aus: () => { if (FEN_AUS) return; for (const A of AKTIV.values()) fensterZurueck(A); FEN_AUS = true; },
    an: () => { if (!FEN_AUS) return; FEN_AUS = false; for (const A of AKTIV.values()) fensterAn(A); } }; }
  API = ({ an: true, modus: MODUS, gen, soll: nr => SI[nr] || null, erzeugt: nr => AKTIV.has(nr), aktiv: () => [...AKTIV.keys()], zeit: Z, wand, innenPunkt,
    drin: (nr, x, z) => !!SI[nr] && imPolyH(x, z, SI[nr].p), fenster: FEN ? fensterAPI() : null, randAbst: (nr, x, z) => randAbst(SI[nr].p, x, z), bild: () => BILD, strahl, umkreis: [R_AN, R_AB], kamera: () => ({ auge: AUGE, k: KAMK }), hausDerFigur: () => { const H = hausDerFigur(); return H ? H.nr : null; }, hfprobe: HFP ? { stat: HFP.stat, haus: HFP.haus, zonen: HFP.zonen } : null, moebel: nr => { const A = AKTIV.get(nr); return A ? A.moebelDreiecke || 0 : null; } });
  }
})();
