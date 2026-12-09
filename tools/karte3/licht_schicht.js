// THE BLOCK – Licht-Schicht (Auftrag 2026-12-09-1348-licht, Bauzettel docs/plan/bauzettel-licht.md, Okay 09.12., 13:58 „Okay, Schatten als Schraffur“).
// Zeichnet mit dem Kern K3.Licht3: Uniforms für alle Shader (Sonne, Himmel- und Bodenlicht, Fenster), Schattenkarte von der Sonne, Lichtkarte der Laternen,
// Läden und Scheinwerfer, Laternen als Körper, Morgenstimmung am Himmel. Eingebaut von welt3.py (Abschnitt MH-L, Schalter LICHT=1); der Motor bleibt unverändert,
// die Einsätze dort rufen nur window.__lichtVor, __lichtU, __lichtKey, __lichtFlach, __lichtZeichne.
// ?licht=0 aus (wie vor dem Paket) · ?licht=1 ohne Schatten (falls es am Mac ruckelt) · ?licht=2 alles (Grundstellung) · ?fenster=0 Fenster und Läden ohne Leuchten (Prüfung)
(function () {
  'use strict';
  const LK = window.K3 && K3.Licht3; if (!LK || !window.__lichtAn) return;
  const Q = new URLSearchParams(location.search), STUFE = +(Q.get('licht') || 2), FENSTER = Q.get('fenster') !== '0';
  const SM_N = 2048, SM_HALB = 110, SM_WEG = 15, LM_N = 512, LM_HALB = 200;
  const W = () => { const k = window.__k3 && window.__k3(); return k && k.W; };
  const stunde = () => { const w = W(); return w && w.uhr ? LK.stunde(w.uhr.t / 3600) : 12; };
  const zaehl = { schattenDurchgaenge: 0, lichtkarten: 0, laternen: 0, fehler: null };
  let S = null;   // Zustand nach dem ersten Bild: Programme, Karten, Laternen

  // ---------- kleine Mathematik (Spaltenmatrizen wie der Motor) ----------
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
  function sonnenMatrix(C, d) {   // Blick von der Sonne auf den Punkt C (orthogonal, SM_HALB Halbbreite)
    const f = [-d[0], -d[1], -d[2]], up = Math.abs(f[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0];
    let r = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]]; const rl = Math.hypot(...r); r = r.map(v => v / rl);
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    // auf Bildpunkte der Karte einrasten, damit die Schattenkanten beim Gehen nicht flimmern
    const tx = SM_HALB * 2 / SM_N, cr = Math.round((C[0] * r[0] + C[1] * r[1] + C[2] * r[2]) / tx) * tx, cu = Math.round((C[0] * u[0] + C[1] * u[1] + C[2] * u[2]) / tx) * tx, cf = C[0] * f[0] + C[1] * f[1] + C[2] * f[2];
    const V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -cr, -cu, cf, 1]);
    const n = -400, fa = 400, P = new Float32Array([1 / SM_HALB, 0, 0, 0, 0, 1 / SM_HALB, 0, 0, 0, 0, -2 / (fa - n), 0, 0, 0, -(fa + n) / (fa - n), 1]);
    return mul(P, V);
  }

  // ---------- Aufbau beim ersten Bild (Geometrie des Motors steht erst nach dem Laden) ----------
  function bauen() {
    const vs = `#version 300 es
in vec3 p;uniform mat4 M;void main(){gl_Position=M*vec4(p,1.);}`;
    const P_TIEFE = prog(vs, `#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(1.);}`);
    // Lichtkarte: weiche Kegel als Vierecke, additiv; c = Farbe × Stärke, uv = Lage im Kegel (-1..1)
    const P_LK = prog(`#version 300 es
in vec3 p;in vec2 uv;in vec3 c;uniform vec4 B;out vec2 q;out vec3 f;void main(){q=uv;f=c;gl_Position=vec4((p.xz-B.xy)/B.z*2.-1.,0.,1.);}`, `#version 300 es
precision highp float;in vec2 q;in vec3 f;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float a=pow(1.-r,1.6);o=vec4(f*a,1.);}`);
    // Schattenkarte
    const sm = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, sm);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM_N, SM_N);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const smF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, smF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    // Lichtkarte
    const lm = gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, lm);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, LM_N, LM_N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const lmF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, lmF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, lm, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
    // Laternen aus dem Gehwegnetz (Fahrbahn = Bodenart 1 oder 20, dieselbe Regel wie der Shader)
    const fb = (x, z) => { const t = typ(x, z); return t === 1 || t === 20; };
    const LAT = D.k3f ? LK.laternen(D.k3f, fb) : []; zaehl.laternen = LAT.length;
    const LG = new Map(); for (const q of LAT) { const k = Math.floor(q.x / 64) + ',' + Math.floor(q.z / 64); if (!LG.has(k)) LG.set(k, []); LG.get(k).push(q); }
    // Läden mit Licht vor der Tür
    const LAEDEN = ((D.k3w && D.k3w.laeden) || []).map(l => { const t = l.tuer || [l.x, l.y]; return { x: t[0], z: t[1], art: l.art, id: l.id }; });
    // Körper der Laternen: Mast 0,14 m, 6,2 m hoch, Ausleger 1,6 m zur Fahrbahn, Leuchte (eigener Puffer, damit sie nachts selbst leuchtet)
    const mast = [], kopf = [], box = (A, x, y0, z, bx, bz, y1, f) => { const e = [[x - bx, z - bz], [x + bx, z - bz], [x + bx, z + bz], [x - bx, z + bz]];
      for (let i = 0; i < 4; i++) { const a = e[i], b = e[(i + 1) % 4]; for (const v of [[a, y0], [b, y0], [b, y1], [a, y0], [b, y1], [a, y1]]) A.push(v[0][0], v[1], v[0][1], 0, -100, f[0], f[1], f[2]); }
      for (const v of [[0, y1], [1, y1], [2, y1], [0, y1], [2, y1], [3, y1], [0, y0], [2, y0], [1, y0], [0, y0], [3, y0], [2, y0]]) A.push(e[v[0]][0], v[1], e[v[0]][1], 0, -100, f[0], f[1], f[2]); };
    for (const q of LAT) { const y = bodenY(q.x, q.z), g = [.33, .34, .33];
      box(mast, q.x, y, q.z, .07, .07, y + 6.2, g);
      const ax = q.x + q.rx * .8, az = q.z + q.rz * .8; box(mast, ax, y + 6.05, az, Math.abs(q.rx) * .8 + .04, Math.abs(q.rz) * .8 + .04, y + 6.15, g);
      box(kopf, q.x + q.rx * 1.55, y + 5.85, q.z + q.rz * 1.55, .26, .26, y + 6.05, [1, 1, 1]);
      q.lx = q.x + q.rx * 1.55; q.lz = q.z + q.rz * 1.55; q.y = y; }
    const P_ = a => a.length ? puffer(new Float32Array(a)) : null;
    S = { P_TIEFE, P_LK, sm, smF, lm, lmF, LAT, LG, LAEDEN, mastB: P_(mast), kopfB: P_(kopf), lkB: puffer(new Float32Array(8 * 6), true), letzt: null, lmLetzt: null, LVP: new Float32Array(16), lmB: [0, 0, 1, 0], bild: 0, uni: new Map(), f: null, h: 12 };
    gl.bindVertexArray(null);
  }

  // ---------- Schattenkarte: nur nach 15 m Weg oder merklicher Sonnendrehung neu ----------
  function schatten(C, son) {
    const L = S.letzt, d = son.dir;
    if (L && Math.hypot(C[0] - L.C[0], C[2] - L.C[2]) < SM_WEG && Math.abs(d[0] - L.d[0]) + Math.abs(d[1] - L.d[1]) + Math.abs(d[2] - L.d[2]) < 0.008) return;
    S.LVP = sonnenMatrix(C, d); S.letzt = { C: C.slice(), d: d.slice() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.smF); gl.viewport(0, 0, SM_N, SM_N); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3);
    gl.useProgram(S.P_TIEFE); gl.uniformMatrix4fv(gl.getUniformLocation(S.P_TIEFE, 'M'), false, S.LVP);
    const zeichne = b => { if (b && b.vao && b.n) { gl.bindVertexArray(b.vao); gl.drawArrays(gl.TRIANGLES, 0, b.n); } };
    zeichne(koerper); for (const k in kitG) if (k[0] !== 'b') zeichne(kitG[k]); zeichne(platteB); for (const k in laedenG) zeichne(laedenG[k]); zeichne(S.mastB);
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    zaehl.schattenDurchgaenge++;
  }

  // ---------- Lichtkarte: Laternen, Läden, Scheinwerfer (nachts jedes zweite Bild) ----------
  function lichtkarte(C, f, h) {
    S.bild++; if (S.lmLetzt && f.laternen > 0 && S.bild % 2) return;
    const tx = LM_HALB * 2 / LM_N, cx = Math.round(C[0] / tx) * tx, cz = Math.round(C[2] / tx) * tx; C = [cx, C[1], cz];   /* auf Texel eingerastet: Flecken wackeln nicht */
    const B = [C[0] - LM_HALB, C[2] - LM_HALB, LM_HALB * 2, bodenY(C[0], C[2])]; S.lmB = B; S.lmLetzt = true;
    const V = [], kegel = (x, z, r, c, dx, dz, lang, breit) => {   // runder Fleck (dx=0) oder Kegel in Fahrtrichtung
      if (dx == null) { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) V.push(x + u * r, 0, z + v * r, u, v, c[0], c[1], c[2]); return; }
      const rx = -dz, rz = dx; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) V.push(x + dx * lang * (v + 1) / 2 + rx * breit * u, 0, z + dz * lang * (v + 1) / 2 + rz * breit * u, u * Math.max(.35, (v + 1) / 2), (v + 1) / 2 * .95, c[0], c[1], c[2]); };   /* am Wagen hell, nach vorn auslaufend */
    const nat = [1, .66, .3].map(v => v * .95 * f.laternen);   // Natriumdampf, warm-gelb
    const i0 = Math.floor((C[0] - LM_HALB) / 64), i1 = Math.floor((C[0] + LM_HALB) / 64), j0 = Math.floor((C[2] - LM_HALB) / 64), j1 = Math.floor((C[2] + LM_HALB) / 64);
    if (f.laternen > 0) for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const q of S.LG.get(i + ',' + j) || []) kegel(q.lx, q.lz, 11, nat, null);
    if (FENSTER && f.laternen > 0) for (const l of S.LAEDEN) { if (Math.abs(l.x - C[0]) > LM_HALB || Math.abs(l.z - C[2]) > LM_HALB) continue;
      const rund = LK.ladenOffen(l.art, 3); if (!LK.ladenOffen(l.art, h) && !(h >= 16 && h < 22)) continue;   // Schaufenster bis 22 Uhr hell, Kiosk & Co. die ganze Nacht
      kegel(l.x, l.z, rund ? 6.5 : 4.5, [1, .8, .52].map(v => v * (rund ? .9 : .55) * f.laternen), null); }
    const K3 = window.__k3 && window.__k3(), V3 = K3 && K3.V;
    if (V3 && f.laternen > 0) for (const c of V3.autos || []) { const q = V3.koerper(c); if (Math.abs(q.x - C[0]) > LM_HALB - 20 || Math.abs(q.y - C[2]) > LM_HALB - 20) continue;
      const b = q.a + Math.PI / 2, fx = Math.sin(b), fz = -Math.cos(b), L2 = (c.l || 4.2) / 2;
      kegel(q.x + fx * L2, q.y + fz * L2, 0, [1, .93, .78].map(v => v * .8 * f.laternen), fx, fz, 17, 3.6);
      kegel(q.x - fx * L2, q.y - fz * L2, 1.4, [.9, .1, .06].map(v => v * .5 * f.laternen), null); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.lmF); gl.viewport(0, 0, LM_N, LM_N); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    if (V.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(S.P_LK); gl.uniform4f(gl.getUniformLocation(S.P_LK, 'B'), B[0], B[1], B[2], 0);
      gl.bindVertexArray(S.lkB.vao); gl.bindBuffer(gl.ARRAY_BUFFER, S.lkB.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, V.length / 8); gl.disable(gl.BLEND); }
    gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); zaehl.lichtkarten++;
  }

  // ---------- Sprungpunkte „Test: Licht …“ stellen die Uhr (Feld lichtUhr; vorwärts, wie „1 Spieltag vorspulen“ im Entwickler-Menü) ----------
  let SPL = null;
  function lichtSprung() { const p = window.__sp; if (!p) return; const sprang = SPL && Math.hypot(p.x - SPL[0], p.z - SPL[1]) > .5; SPL = [p.x, p.z]; if (!sprang || typeof D === 'undefined' || !D.orte) return;
    const o = D.orte.find(q => q.lichtUhr != null && Math.abs(q.x - p.x) < .01 && Math.abs(q.z - p.z) < .01), w = W(); if (!o || !w || !w.uhr) return;
    let z = Math.floor(w.uhr.t / 86400) * 86400 + o.lichtUhr * 3600; if (z < w.uhr.t) z += 86400; w.uhr.t = z; }
  // ---------- Haken: vor jedem Bild ----------
  window.__lichtVor = (gl_, eye, ziel, w, h) => {
    try {
      if (!S) { if (typeof koerper === 'undefined' || !koerper) return; bauen(); }
      lichtSprung();
      const hh = stunde(), son = LK.sonne(hh), f = LK.farben(hh); S.h = hh; S.f = f; S.son = son;
      const C = [ziel[0], bodenY(ziel[0], ziel[2]), ziel[2]];
      if (STUFE >= 2 && son.tag && son.dir[1] > 0.04) schatten(C, son);
      if (f.laternen > 0 || S.lmLetzt) { lichtkarte(C, f, hh); if (!(f.laternen > 0)) S.lmLetzt = false; }
      gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, S.sm); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, S.lm); gl.activeTexture(gl.TEXTURE0);
      gl.viewport(0, 0, w, h); S.eye = eye; S.ziel = ziel; S.wh = [w, h, window.__kam ? window.__kam.modus : -1]; S.bildNr = (S.bildNr || 0) + 1;
    } catch (e) { zaehl.fehler = String(e); console.error('licht', e); window.__lichtVor = null; }
  };
  // ---------- Haken: Uniforms je Programm (aus setz des Motors) ----------
  const ORT = ['lAn', 'lEmit', 'lFlach', 'lSDir', 'lSCol', 'lHim', 'lBod', 'lEye', 'lLat', 'lFen', 'lNacht', 'lSMan', 'lLVP', 'lLMb', 'lGlasAn', 'lSchr', 'lTag'];
  window.__lichtU = p => {
    if (!S || !S.f) return; let u = S.uni.get(p); if (!u) { u = {}; for (const n of ORT) u[n] = gl.getUniformLocation(p, n); S.uni.set(p, u); }
    if (!u.lAn) return; const f = S.f, d = S.son.dir, tag = S.son.tag ? Math.min(1, S.son.dir[1] * 4) : 0;
    gl.uniform1f(u.lAn, 1); gl.uniform1f(u.lEmit, 0); gl.uniform1f(u.lFlach, 0);
    gl.uniform3fv(u.lSDir, d); gl.uniform3fv(u.lSCol, S.son.tag ? f.sonne : [.05, .06, .09]); gl.uniform3fv(u.lHim, f.himmel); gl.uniform3fv(u.lBod, f.boden); gl.uniform3fv(u.lEye, S.eye);
    gl.uniform1f(u.lLat, f.laternen); gl.uniform1f(u.lFen, FENSTER ? LK.fensterAnteil(S.h) : 0); gl.uniform1f(u.lNacht, 1 - tag);
    gl.uniform1f(u.lSMan, STUFE >= 2 && S.letzt && S.son.tag ? 1 : 0); gl.uniformMatrix4fv(u.lLVP, false, S.LVP); gl.uniform4fv(u.lLMb, S.lmB);
    gl.uniform1f(u.lGlasAn, 0); gl.uniform1f(u.lSchr, 1); gl.uniform1f(u.lTag, tag);
  };
  // Fassadenbild: welche Art Glas (1 Wohnung → Anteil, 2 Schaufenster → bis 22 Uhr, 3 Kiosk/Tür → ganze Nacht)
  const glasArt = k => /^ri_kiosk/.test(k) ? 3 : /^l_schau|^l_tuer/.test(k) ? 2 : /og\d|^g_eg_f|^ri_tuer|^f2_|^f_(kern|mitte|einfach|halle|altbau|platte)$/.test(k) ? 1 : 0;
  window.__lichtKey = (p, key) => { if (!S || !S.f) return; const u = S.uni.get(p); if (!u || !u.lGlasAn) return; const a = glasArt(key), h = S.h;
    gl.uniform1f(u.lGlasAn, !FENSTER ? 0 : a === 1 ? LK.fensterAnteil(h) : a === 2 ? (h >= 16 && h < 22 ? 1 : (h >= 6 && h < 8 ? 1 : 0)) : a === 3 ? 1 : 0); };
  window.__lichtFlach = (p, an) => { const u = S && S.uni.get(p); if (u && u.lFlach) gl.uniform1f(u.lFlach, an); };
  // ---------- Haken: Laternen zeichnen (vor den Wagen) ----------
  window.__lichtZeichne = (setz, kr) => {
    if (!S || !S.mastB) return 0; setz(P_FARBE); kr && kr(P_FARBE); gl.bindVertexArray(S.mastB.vao); gl.drawArrays(gl.TRIANGLES, 0, S.mastB.n);
    const u = S.uni.get(P_FARBE), an = S.f.laternen; if (u && u.lEmit && an > 0.3) gl.uniform1f(u.lEmit, 1);
    gl.bindVertexArray(S.kopfB.vao); if (an > 0.3) { gl.vertexAttrib3f(2, 1, .86, .55); gl.disableVertexAttribArray(2); } gl.drawArrays(gl.TRIANGLES, 0, S.kopfB.n); gl.enableVertexAttribArray(2);
    if (u && u.lEmit) gl.uniform1f(u.lEmit, 0); gl.bindVertexArray(null); return 2; };
  // ---------- Morgenstimmung am Himmel: kühl-grau über dem Bild des Abends (5–8 Uhr) ----------
  const himmelAlt = window.__himmel; let P_MORGEN = null, mVao = null;
  if (himmelAlt) window.__himmel = (gl_, eye, ziel, w, h, fov, modus) => { himmelAlt(gl_, eye, ziel, w, h, fov, modus);
    const hh = stunde(), m = hh >= 4.5 && hh < 8.5 ? Math.min(1, (hh - 4.5) / 1.2, (8.5 - hh) / 1.3) : 0; if (m <= 0 || !window.__himmel) return;
    try { if (!P_MORGEN) { P_MORGEN = prog(`#version 300 es
in vec3 p;out float y;void main(){y=p.y;gl_Position=vec4(p.xy,0.,1.);}`, `#version 300 es
precision highp float;in float y;uniform float m;out vec4 o;void main(){o=vec4(vec3(.66,.68,.71)*(1.-.12*y),m*(.55+.2*y));}`); mVao = puffer(new Float32Array([-1, -1, 0, 0, 0, 0, 0, 0, 3, -1, 0, 0, 0, 0, 0, 0, -1, 3, 0, 0, 0, 0, 0, 0])); }
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P_MORGEN); gl.uniform1f(gl.getUniformLocation(P_MORGEN, 'm'), m);
      gl.bindVertexArray(mVao.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
      if (window.__nebelF) window.__nebelF = window.__nebelF.map((v, i) => v * (1 - m * .5) + [.66, .68, .71][i] * m * .5);
    } catch (e) { zaehl.fehler = String(e); } };
  // ---------- Prüf- und Entwickler-Schnittstelle (test/k3-licht-welt.cjs) ----------
  window.__licht = () => ({
    stufe: STUFE, stunde: S ? S.h : stunde(), laternen: zaehl.laternen, schattenDurchgaenge: zaehl.schattenDurchgaenge, lichtkarten: zaehl.lichtkarten, fehler: zaehl.fehler,
    fensterAnteil: FENSTER ? LK.fensterAnteil(stunde()) : 0,
    laternenNah: (n) => { if (!S) return []; const p = window.__sp; const L = S.LAT.slice().sort((a, b) => Math.hypot(a.lx - p.x, a.lz - p.z) - Math.hypot(b.lx - p.x, b.lz - p.z)).slice(0, n || 8);
      return L.map(q => { const nb = S.LAT.filter(o => o !== q && Math.hypot(o.lx - q.lx, o.lz - q.lz) > 18 && Math.hypot(o.lx - q.lx, o.lz - q.lz) < 40).sort((a, b) => Math.hypot(a.lx - q.lx, a.lz - q.lz) - Math.hypot(b.lx - q.lx, b.lz - q.lz))[0] || { lx: q.lx + 28, lz: q.lz };
        return { x: q.lx, z: q.lz, nx: nb.lx, nz: nb.lz }; }); },
    // Bildpunkt (CSS) eines Weltpunkts (y über dem Boden) im letzten Bild: [x, y, Bildpunkte je 1,5 m]; Bildwinkel je Sicht wie im Motor (oben ,9 · Schulter 1,12 · Brust 1,25)
    bildpunkt: (x, z, y) => { if (!S || !S.eye || !S.wh || !S.ziel) return null; const m = S.wh[2], fov = m === 0 ? .9 : m === 1 ? 1.12 : m === 2 ? 1.25 : null; if (fov == null) return null;
      const e = S.eye, Z = S.ziel, nrm = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); }, kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const f = nrm([Z[0] - e[0], Z[1] - e[1], Z[2] - e[2]]), r = nrm(kr(f, m === 0 ? [0, 0, -1] : [0, 1, 0])), o = kr(r, f), d = [x - e[0], bodenY(x, z) + (y || 0) - e[1], z - e[2]], t = pk(d, f); if (t <= .1) return null;
      const s = (S.wh[1] / 2) / Math.tan(fov / 2), c = innerWidth / S.wh[0];
      return [(S.wh[0] / 2 + pk(d, r) / t * s) * c, (S.wh[1] / 2 - pk(d, o) / t * s) * c, 1.5 / t * s * c]; },
    ladenZuUm: (h) => { const l = S && S.LAEDEN.find(q => !LK.ladenOffen(q.art, 3)); return l ? !LK.ladenOffen(l.art, h) : null; },
    kioskBlick: () => { const p = window.__sp, k = S && S.LAEDEN.filter(q => /kiosk/i.test(q.art)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (!k) return null;
      // 7 m vor der Tür auf dem Gehweg stehen und zur Tür schauen
      let best = null, bt = 9; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = k.x + Math.cos(a) * 7, z = k.z + Math.sin(a) * 7, t = typ(x, z), g = t === 2 || t === 21 ? 0 : t === 1 || t === 20 ? 1 : 2; if (g < bt) { bt = g; best = [x, z]; } }
      p.x = best[0]; p.z = best[1]; window.__steht && __steht(null); window.__sicht && __sicht(2); const g = Math.atan2(k.x - p.x, -(k.z - p.z)), k3 = window.__kam; if (k3) { k3.neig = 0.12; k3.gier = g; } p.blick = g; return { x: k.x, z: k.z }; },
  });
})();
