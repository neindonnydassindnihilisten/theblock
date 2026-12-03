// THE BLOCK – Himmel, Marken an Ladentüren, Taste O (reingehen) in der Spielfassung
// (Auftrag 2026-12-03-2135-boden-zugaenge, Bauzettel docs/plan/bauzettel-boden-zugaenge.md). Nur mit SPIEL=1, SPIEL_BILDER und SPIEL_BODEN gebaut.
// Böden und Türbilder zeichnet der Motor (Einsätze in welt3.py); hier: Himmel als erstes Bild im Durchgang (window.__himmel), Marken als Zeichnung über dem Bild,
// Hinweis „O – reingehen“, Taste O öffnet die Drinnen-Ansicht über spiel.js (S.drinnenAuf). Türpunkte: D.k3w.laeden (dieselben wie wi.hier, eine Wahrheit).
(function () {
  const DD = typeof D !== 'undefined' ? D : null, R = DD && DD.spielZugangRegeln, B = (DD && DD.spielBild) || {};
  if (!R) { window.__spielZugang = () => null; return; }
  const W = () => { const k = window.__k3 && window.__k3(); return k && k.W; };
  const spieler = () => { const w = W(); return w ? w.spieler : { x: window.__sp.x, y: window.__sp.z }; };
  const BEREICH = R.bereich, imBereich = (x, y) => !BEREICH || BEREICH.orte.some(([a, b]) => Math.hypot(x - a, y - b) <= BEREICH.r);
  const BODEN_BILDER = {}; for (const [c, v] of Object.entries(R.BODEN)) BODEN_BILDER[c] = v[0];

  // ---------- Himmel (Rundbild, je Uhrzeit überblendet) ----------
  let H = null;
  function himmelBauen(gl) {
    const vs = `#version 300 es
in vec2 p;out vec2 s;void main(){s=p;gl_Position=vec4(p,1.,1.);}`;
    const fs = `#version 300 es
precision highp float;in vec2 s;uniform sampler2D T0,T1,T2;uniform vec3 f,r,u,gw;uniform float th,asp;out vec4 o;
void main(){vec3 d=normalize(f+s.x*th*asp*r+s.y*th*u);float az=atan(d.x,-d.z)/6.2831853+.5,el=asin(clamp(d.y,-1.,1.));
 float v=clamp(1.-el/1.0,0.,1.);vec2 q=vec2(az,v);vec3 c=texture(T0,q).rgb*gw.x+texture(T1,q).rgb*gw.y+texture(T2,q).rgb*gw.z;o=vec4(c,1.);}`;
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    const tx = {}; H = { pr, vao, tx, fertig: 0 };
    for (const k of ['tag', 'abend', 'nacht']) { const t = gl.createTexture(); tx[k] = t; const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); H.fertig++; }; im.src = B['himmel_' + k]; }
  }
  function gewichte() {   // Tag 7–18, Abend 18–20 und 5–7, Nacht ab 21:30 bis 4 (Übergänge weich)
    const w = W(), h = w && w.uhr ? (w.uhr.t / 3600) % 24 : 12, k = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    let tag = 0, abend = 0, nacht = 0;
    if (h >= 7 && h < 18) tag = 1; else if (h >= 18 && h < 20) { abend = k(18, 19, h); tag = 1 - abend; } else if (h >= 20 && h < 21.5) { nacht = k(20, 21.5, h); abend = 1 - nacht; }
    else if (h >= 21.5 || h < 4) nacht = 1; else if (h >= 4 && h < 5.5) { abend = k(4, 5.5, h); nacht = 1 - abend; } else { tag = k(5.5, 7, h); abend = 1 - tag; }
    return [tag, abend, nacht]; }
  window.__himmel = (gl, eye, ziel, w, h, fov, modus) => {
    try { if (!H) himmelBauen(gl); if (H.fertig < 3) return;
      const g = gewichte(), RR = R.HIMMEL_RAND; window.__nebelF = [0, 1, 2].map(i => RR.tag[i] * g[0] + RR.abend[i] * g[1] + RR.nacht[i] * g[2]);
      const f = [ziel[0] - eye[0], ziel[1] - eye[1], ziel[2] - eye[2]], fl = Math.hypot(...f); f[0] /= fl; f[1] /= fl; f[2] /= fl;
      let r = [-f[2], 0, f[0]]; const rl = Math.hypot(...r) || 1; r = r.map(v => v / rl); const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.useProgram(H.pr);
      [['T0', 'tag'], ['T1', 'abend'], ['T2', 'nacht']].forEach(([n, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, H.tx[k]); gl.uniform1i(gl.getUniformLocation(H.pr, n), i); });
      gl.uniform3fv(gl.getUniformLocation(H.pr, 'f'), f); gl.uniform3fv(gl.getUniformLocation(H.pr, 'r'), r); gl.uniform3fv(gl.getUniformLocation(H.pr, 'u'), u); gl.uniform3fv(gl.getUniformLocation(H.pr, 'gw'), g);
      gl.uniform1f(gl.getUniformLocation(H.pr, 'th'), Math.tan(fov / 2)); gl.uniform1f(gl.getUniformLocation(H.pr, 'asp'), w / h);
      gl.bindVertexArray(H.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
    } catch (e) { window.__himmelFehler = String(e); window.__himmel = null; } };

  // ---------- Marken vor den Ladentüren ----------
  // Symbol und Farbe wie auf der Karte (spiel_ui.js SYM); Läden ohne eigenes Kartensymbol: Punkt auf Papierfarbe
  const symFuer = m => { const U = window.__spielUI && window.__spielUI(), SY = (U && U.SYM) || {}, S = window.__spiel && window.__spiel(); const o = S && S.ORTE.find(q => q.L === m.L);
    let a = o && o.waffen ? 'waffen' : m.art; if (a === 'currywurst') a = 'imbiss'; return SY[a] || ['•', '#e8dcc2']; };
  const MARKEN = [];
  for (const l of (DD.k3w && DD.k3w.laeden) || []) {
    let x, y, nx = 0, ny = 0;
    if (l.tuer) { const N = DD.tuerNormal && DD.tuerNormal[l.id]; if (N) { nx = N[0]; ny = N[1]; } else { const dx = l.tuer[0] - l.x, dy = l.tuer[1] - l.y, d = Math.hypot(dx, dy); if (d > .3) { nx = dx / d; ny = dy / d; } }   // senkrecht vor der Wand (Prüfer 24)
      x = l.tuer[0] + nx * 1.5; y = l.tuer[1] + ny * 1.5; }
    else { let b = null, bd = Infinity; for (const q of DD.k3f.punkte) { const d = Math.hypot(q[0] - l.x, q[1] - l.y); if (d < bd) { bd = d; b = q; } } if (!b) continue;   // ohne Tür: Richtung nächster Gehweg, höchstens 9 m von der Mitte (wi.hier misst bis 12 m)
      x = null; for (let dd = Math.min(bd, 11); dd >= 0; dd -= .5) { const f = dd / Math.max(bd, 1e-6), qx = l.x + (b[0] - l.x) * f, qy = l.y + (b[1] - l.y) * f; if (!window.__blockiert || !window.__blockiert(qx, qy, .3)) { x = qx; y = qy; break; } }   // erste freie Stelle vom Gehweg her, höchstens 11 m von der Mitte (wi.hier misst bis 12 m), nicht im Haus (Prüfer 19)
      if (x === null) continue; }
    MARKEN.push({ L: l.id, art: l.art, name: l.name || l.art, x, y, tuer: !!l.tuer });
  }
  const C = document.createElement('canvas'); C.id = 'spielMarken'; C.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:4'; document.body.appendChild(C);
  const HIN = document.createElement('div'); HIN.id = 'spielEingang'; HIN.className = 'sp-kasten';
  HIN.style.cssText = 'left:50%;bottom:96px;transform:translateX(-50%) rotate(-.4deg);display:none;font:18px "Bradley Hand","Segoe Print","Comic Sans MS",cursive;padding:6px 14px';
  document.body.appendChild(HIN);
  // Verdeckung in 3D (Prüfer 10): Gitter der Körper (D.haus) mit Grundriss-Box und Oberkante; ein Punkt der Sichtlinie verdeckt, wenn er in einem Körper unter dessen Oberkante liegt
  const GZ = 8, GRID = new Map();
  for (const h of DD.haus) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of h.p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    for (let i = Math.floor(x0 / GZ); i <= Math.floor(x1 / GZ); i++) for (let j = Math.floor(z0 / GZ); j <= Math.floor(z1 / GZ); j++) { const k = i + ',' + j; if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push(h); } }
  const innen = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const oben = (x, z) => { let t = -1e9; for (const h of GRID.get(Math.floor(x / GZ) + ',' + Math.floor(z / GZ)) || []) if (h.z + h.h > t && innen(h.p, x, z)) t = h.z + h.h; return t; };
  const verdeckt3 = (E, ax, ay, ah) => { const L = Math.hypot(ax - E[0], ay - E[2]), n = Math.max(2, Math.ceil(L / 1)); for (let i = 1; i < n; i++) { const t = i / n, x = E[0] + (ax - E[0]) * t, z = E[2] + (ay - E[2]) * t, y = E[1] + (ah - E[1]) * t;
      if (Math.hypot(x - ax, z - ay) < 1.3) continue; if (y < oben(x, z)) return true; } return false; };
  const verdeckt = (ex, ez, ax, ay) => { if (!window.__blockiert) return false; const L = Math.hypot(ax - ex, ay - ez), n = Math.max(2, Math.ceil(L / 1.2));
    for (let i = 1; i < n; i++) { const t = i / n, x = ex + (ax - ex) * t, z = ez + (ay - ez) * t; if (Math.hypot(x - ex, z - ez) < 1 || Math.hypot(x - ax, z - ay) < 2.2) continue; if (window.__blockiert(x, z, 0.05)) return true; } return false; };
  let sicht = [], VPz = null, EYEz = null;
  function zeichne(VP, eye) {
    VP = VP || VPz; eye = eye || EYEz; if (!VP) return; VPz = VP; EYEz = eye;
    const dpr = 1, w = innerWidth, h = innerHeight; if (C.width !== w || C.height !== h) { C.width = w; C.height = h; }
    const g = C.getContext('2d'); g.clearRect(0, 0, w, h); sicht = [];
    const s = spieler(), modus = window.__kam ? window.__kam.modus : 1, karte = document.getElementById('spielKarte');
    if (karte && karte.style.display === 'block') return;
    const proj = (x, y, z) => { const ww = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if (ww < .2) return null; return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / ww + 1) / 2 * w, (1 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / ww) / 2 * h]; };
    const liste = MARKEN.map(m => [Math.hypot(m.x - s.x, m.y - s.y), m]).filter(q => q[0] <= 60).sort((a, b) => a[0] - b[0]).slice(0, 24);
    for (const [d, m] of liste) {
      const y0 = (window.__boden ? window.__boden(m.x, m.y) : 0) + .06, pts = [];
      if (verdeckt3(eye, m.x, m.y, y0 + .3)) continue;
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, q = proj(m.x + Math.cos(a) * 1.1, y0, m.y + Math.sin(a) * 1.1); if (!q) { pts.length = 0; break; } pts.push(q); }
      if (pts.length < 28) continue;
      const mx = pts.reduce((a, q) => a + q[0], 0) / 28, my = pts.reduce((a, q) => a + q[1], 0) / 28;
      if (mx < -40 || mx > w + 40 || my < -40 || my > h + 40) continue;
      const nah = d <= 3; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath();
      const sy = m.sym || (m.sym = symFuer(m)); g.globalAlpha = nah ? .6 : .38; g.fillStyle = sy[1]; g.fill(); g.globalAlpha = 1; g.lineWidth = nah ? 3 : 2; g.strokeStyle = '#3a332b'; g.stroke();
      const rad = Math.max(8, Math.min(22, Math.hypot(pts[0][0] - mx, pts[0][1] - my) * .7));
      g.fillStyle = sy[1]; g.beginPath(); g.arc(mx, my - rad * 1.6, rad, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = sy[1] === '#e8dcc2' ? '#2b2620' : '#f4efe3'; g.font = 'bold ' + Math.round(rad * (sy[0].length > 1 ? .9 : 1.2)) + 'px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sy[0], mx, my - rad * 1.6 + 1);
      sicht.push({ L: m.L, d, sx: mx, sy: my });
    }
    const z = zugang(); if (z) { HIN.innerHTML = '<b>O</b> – reingehen: ' + esc(z.name); HIN.style.display = 'block'; } else HIN.style.display = 'none';
  }
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  // Zugang: im Kreis (1,1 m) plus Rand (Prüfer 19)
  function zugang() { const s = spieler(); let b = null, bd = 1.6; for (const m of MARKEN) { const d = Math.hypot(m.x - s.x, m.y - s.y); if (d <= bd) { bd = d; b = m; } } return b; }
  if (typeof namenZeigen === 'function') { const alt = namenZeigen; namenZeigen = function (VP, eye) { alt(VP, eye); try { zeichne(VP, eye); } catch (e) {} }; }   // eslint-disable-line no-global-assign

  // ---------- Taste O: reingehen ----------
  const bildFuer = art => { const B2 = window.__spielBilder && window.__spielBilder(); const k = B2 ? B2.ladenBild(art) : null; return k || 'blatt'; };
  addEventListener('keydown', e => {
    if (e.code !== 'KeyO' || e.repeat || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
    const M = document.getElementById('spielMenue'); if (M && M.style.display === 'block') return;       // offenes Menü: spiel.js schließt die Drinnen-Ansicht selbst
    e.stopImmediatePropagation(); e.preventDefault();
    const S = window.__spiel && window.__spiel(); if (!S) return;
    if (window.__auto && window.__auto()) { S.melde('Erst aussteigen (F)'); return; }
    const z = zugang(); if (!z) { S.melde('Hier ist kein Eingang – geh zu einem Kreis vor einer Tür'); return; }
    let n = 0; const versuch = () => { const w = window.__wirtschaft && window.__wirtschaft(), h = w && w.hier ? w.hier() : null;
      if (h && h.id === z.L) { S.drinnenAuf(z.L, z.art, z.name, bildFuer(z.art)); return; }
      if (++n > 20) { S.melde(z.name + ': gerade nicht zu erreichen'); return; } if (n === 1) S.melde('… ' + z.name); setTimeout(versuch, 150); };
    versuch();
  }, true);

  window.__spielZugang = () => ({ BODEN_BILDER, bodenBereich: imBereich, tuerBereich: imBereich, marken: () => MARKEN, sichtbar: () => sicht, zeichne: () => zeichne(), zugang, bildFuer, gewichte });
})();
