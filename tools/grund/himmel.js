// THE BLOCK – Himmel der Grundfassung (Auftrag 2026-12-10-1357-systeme-raus): Rundbild tag/abend/nacht, je Uhrzeit überblendet, dazu die Nebelfarbe.
// Herausgelöst aus tools/karte3/spiel_zugang.js (Auftrag 2026-12-03-2135-boden-zugaenge); Uhr aus window.__uhr (Motor), Bilder D.himmel, Randfarben D.himmelRand.
(function () {
  if (typeof D === 'undefined' || !D.himmel) return;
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
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); H.fertig++; }; im.src = D.himmel[k]; }
  }
  function gewichte() {   // Tag 7–18, Abend 18–20 und 5–7, Nacht ab 21:30 bis 4 (Übergänge weich)
    const h = window.__uhr ? (window.__uhr.t / 3600) % 24 : 12, k = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    let tag = 0, abend = 0, nacht = 0;
    if (h >= 7 && h < 18) tag = 1; else if (h >= 18 && h < 20) { abend = k(18, 19, h); tag = 1 - abend; } else if (h >= 20 && h < 21.5) { nacht = k(20, 21.5, h); abend = 1 - nacht; }
    else if (h >= 21.5 || h < 4) nacht = 1; else if (h >= 4 && h < 5.5) { abend = k(4, 5.5, h); nacht = 1 - abend; } else { tag = k(5.5, 7, h); abend = 1 - tag; }
    return [tag, abend, nacht]; }
  window.__himmel = (gl, eye, ziel, w, h, fov, modus) => {
    try { if (!H) himmelBauen(gl); if (H.fertig < 3) return;
      const g = gewichte(), RR = D.himmelRand; window.__nebelF = [0, 1, 2].map(i => RR.tag[i] * g[0] + RR.abend[i] * g[1] + RR.nacht[i] * g[2]);
      const f = [ziel[0] - eye[0], ziel[1] - eye[1], ziel[2] - eye[2]], fl = Math.hypot(...f); f[0] /= fl; f[1] /= fl; f[2] /= fl;
      let r = [-f[2], 0, f[0]]; const rl = Math.hypot(...r) || 1; r = r.map(v => v / rl); const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.useProgram(H.pr);
      [['T0', 'tag'], ['T1', 'abend'], ['T2', 'nacht']].forEach(([n, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, H.tx[k]); gl.uniform1i(gl.getUniformLocation(H.pr, n), i); });
      gl.uniform3fv(gl.getUniformLocation(H.pr, 'f'), f); gl.uniform3fv(gl.getUniformLocation(H.pr, 'r'), r); gl.uniform3fv(gl.getUniformLocation(H.pr, 'u'), u); gl.uniform3fv(gl.getUniformLocation(H.pr, 'gw'), g);
      gl.uniform1f(gl.getUniformLocation(H.pr, 'th'), Math.tan(fov / 2)); gl.uniform1f(gl.getUniformLocation(H.pr, 'asp'), w / h);
      gl.bindVertexArray(H.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
    } catch (e) { window.__himmelFehler = String(e); window.__himmel = null; } };

})();
