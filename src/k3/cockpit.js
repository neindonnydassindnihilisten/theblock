// THE BLOCK – Fahren Karte 3, Fassung 4: alles ums Fahren aus dem alten Spiel (Auftrag 2026-11-18-1432,
// „Kannst du das gesamte Fahrverhalten, mit Egoperspektive, schalt und lenkrad ui und armaturenbrett und allem was dazugehört porten?“;
// Ausnahme von der Regel 13.11. für das Fahren – Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 9).
// Übertragen (alt/ nur gelesen):
//   Bilder     – alt/src/72-fp.js FPH (Bild je Teil, Haut und Ärmel über Masken eingefärbt, Ärmel bis an den Bildrand), ohne Verwahrlosung (_eklig)
//   cockpit    – alt/src/72-fp.js cockpit(): Innenraum, Tacho, Drehzahl, Ganganzeige, Radio, Lenkrad, Schalthand, Finger am Radio
//   Armaturen  – alt/src/80-ui.js Dash: Lenkrad und H-Kulisse am rechten Rand, Antippen schaltet
//   Ton        – alt/src/30-audio.js Snd (Motor, Quietschen, Schalten, Knall, Tür, Hupe, vier Sender) und Game.audio aus alt/src/60-game.js
// Der Zustand des Wagens kommt in Kacheln wie im alten Spiel (k.c aus src/k3/fahren.js: vx, vy, gear, thr, steer, slip, d.top).
(function (wurzel) {
  'use strict';
  const { cos, sin, hypot, abs, exp, min, max, sqrt, atan2, round, floor, ceil, random, PI } = Math, TAU = PI * 2;
  const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const GEARS = { R: { top: 1, acc: 1 }, 1: { top: .42, acc: 1.2 }, 2: { top: .7, acc: 1, lug: .75 }, 3: { top: 1, acc: .95, lug: .5 } };   // alt GEARS (wie src/k3/fahren.js)
  const INK = '#22222a', FPH_HAND = [195, 171, 156];
  // Haut und Ärmel: Standard des alten Spiels (die Figur von Karte 3 ruht; Abweichung im Bauzettel)
  const HAUT = '#b89279', AERMEL = '#8a8f98', CREW = '#8f2ee8';
  function RNG(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hex3(h) { if (!h || h[0] !== '#') return [.5, .5, .5]; if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1, 7), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function hatch(g, x, y, w, h, col, r, { gap = 7, ang = -.8, alpha = .5, lw = 1.6, jit = 2 } = {}) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = col; g.lineWidth = lw; g.globalAlpha = alpha; g.lineCap = 'round';
    const cx = x + w / 2, cy = y + h / 2, L = hypot(w, h), c = cos(ang), s = sin(ang); g.beginPath();
    for (let o = -L / 2; o < L / 2; o += gap * (.7 + r() * .6)) {
      const ax = cx - s * o - c * L / 2 + (r() - .5) * jit * 3, ay = cy + c * o - s * L / 2 + (r() - .5) * jit * 3, bx = cx - s * o + c * L / 2 + (r() - .5) * jit * 3, by = cy + c * o + s * L / 2 + (r() - .5) * jit * 3;
      g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 + (r() - .5) * jit * 2, (ay + by) / 2 + (r() - .5) * jit * 2, bx, by);
    }
    g.stroke(); g.restore();
  }
  const mkStd = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w) || 1); c.height = max(1, ceil(h) || 1); return c; };

  // ---------- Bilder (FPH) ----------
  class Bilder {
    constructor(src, meta, mk) { this.img = {}; this.meta = meta || {}; this.cache = new Map(); this.mk = mk || mkStd; for (const k in (src || {})) { const i = new Image(); i.src = src[k]; this.img[k] = i; } }
    has(k) { const i = this.img[k]; return !!(i && i.complete && i.width && this.meta[k]); }
    get(k, skin, sl) {
      const key = k + '|' + skin + '|' + sl; let c = this.cache.get(key); if (c) return c; if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value);
      const mk = this.mk, b = this.img[k], w = b.width, h = b.height; c = mk(w, h); const g = c.getContext('2d'); g.drawImage(b, 0, 0);
      const tint = (mask, col) => { const m = this.img[mask]; if (!m || !m.width) return; const t = mk(w, h), q = t.getContext('2d'); q.drawImage(b, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0); g.drawImage(t, 0, 0); };
      const s = hex3(skin), f = s.map((v, i) => clamp(v * 255 / FPH_HAND[i], 0, 1)), fc = 'rgb(' + f.map(v => round(v * 255)).join(',') + ')';
      if (f.some(v => v < .97)) tint(k + '_skin', fc); tint(k + '_sleeve', sl);
      { const m = this.img[k + '_sleeve']; if (m && m.width) { const e = mk(w, 1), q = e.getContext('2d'); q.drawImage(c, 0, h - 2, w, 1, 0, 0, w, 1); q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, h - 2, w, 1, 0, 0, w, 1);
        const sm = mk(max(1, w >> 4), 1), z = sm.getContext('2d'); z.imageSmoothingEnabled = true; z.drawImage(e, 0, 0, sm.width, 1); q.globalCompositeOperation = 'copy'; q.imageSmoothingEnabled = true; q.drawImage(sm, 0, 0, w, 1);
        const id = q.getImageData(0, 0, w, 1), dd = id.data; for (let i = 0; i < w; i++) { const a = dd[i * 4 + 3]; if (a > 70) { const f2 = 255 / a; dd[i * 4] = min(255, dd[i * 4] * f2); dd[i * 4 + 1] = min(255, dd[i * 4 + 1] * f2); dd[i * 4 + 2] = min(255, dd[i * 4 + 2] * f2); dd[i * 4 + 3] = 255; } else dd[i * 4 + 3] = 0; }
        q.putImageData(id, 0, 0); c.sleeveEdge = e; } }
      this.cache.set(key, c); return c;
    }
  }

  // ---------- Ego am Steuer (FP.cockpit) ----------
  // F: Zustand der Ego-Sicht { B: Bilder, sender: Index oder −1, SENDER: Namen, nacht: 0–1, look, halfX } – Zeiger, Lenkrad und Hände merken sich ihren Stand darin
  const Ego = {
    lit(F, g, W, H, fn) { const n = F.nacht || 0; if (n < .05 || W < 1 || H < 1) { fn(g); return; } if (!F.lc || F.lc.width !== W || F.lc.height !== H) F.lc = (F.B.mk)(W, H); const l = F.lc.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, W, H); fn(l);
      l.globalCompositeOperation = 'source-atop'; l.fillStyle = `rgba(14,18,40,${(n * .55).toFixed(3)})`; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'source-over'; g.drawImage(F.lc, 0, 0); },
    drawExt(g, img, x, y, w, h, W, H) { g.drawImage(img, 0, 0, img.width, img.height, x, y, w, h); const e = img.sleeveEdge; if (!e) return; const iw = e.width, f = w / iw; g.drawImage(e, 0, 0, iw, 1, x, y + h - f, w, max(W, H)); },
    cockpit(F, g, W, H, t, dt, c) {
      const B = F.B, M_ = B.meta; if (!B.has('dash') || !B.has('lenkrad')) return; const S = min(W, H), skin = F.haut || HAUT, sl = F.aermel || AERMEL;
      if (c.gear !== F.cGear) { if (F.cGear !== undefined) F.shT = .7; F.cGear = c.gear; } F.shT = max(0, (F.shT || 0) - dt);
      if (F.sender !== F.cSt) { if (F.cSt !== undefined) F.tipT = .8; F.cSt = F.sender; } F.tipT = max(0, (F.tipT || 0) - dt);
      const sp = hypot(c.vx || 0, c.vy || 0), gt = c.gangAnteil !== undefined ? c.gangAnteil : (GEARS[c.gear] || GEARS[1]).top, top = c.d.top || 9;   /* gangAnteil: Fahren Fassung 5 (Gänge 1–4) */
      F.speedN = lerp(F.speedN || 0, clamp(sp / (top * 1.15), 0, 1), min(1, dt * 6));
      F.rpmN = lerp(F.rpmN || 0, clamp(.12 + sp / (top * gt) * .78 + (c.thr > 0 ? .08 : 0) + sin(t * 31) * .006, 0, 1), min(1, dt * 5));
      const bump = sin(t * 13) * S * .002 * min(1, sp / 3);
      // Umschauen im Auto: der Innenraum gehört zum Auto, nicht zum Blick – er wandert mit dem Winkel aus dem Bild
      const pan = -(W / 2) * Math.tan(clamp(F.look || 0, -1.25, 1.25)) / Math.tan(F.halfX || .7); F.cPan = pan;
      const inn = B.has('innen'), night = F.nacht || 0; let K;
      if (inn) { const M = M_.innen, ar = M.h / M.w, ih = max(W * 1.362 * ar, H * 1.38), iw = ih / ar, x0 = W / 2 - .392 * iw + pan, y0 = H * .6 - .455 * ih + bump;
        K = { P: (fx, fy) => [x0 + fx * iw, y0 + fy * ih], w: iw, gauges: [[.3564, .570], [.4271, .570]], gr: .0273, radio: [.5286, .530, .6146, .548], gear: [.392, .612], tip: [.57, .539], shift: [.62, .80], wheelY: .97, wheelS: .95,
          bg: g => { // neben dem gezeichneten Innenraum: Türverkleidung, Säule und Dachkante, damit beim Blick zur Seite kein Loch entsteht
            const L = x0 + iw * .05, R = x0 + iw * .95, seite = (xa, xb, sx) => { if (xb <= xa) return; g.save(); g.beginPath(); g.rect(xa, 0, xb - xa, H); g.clip();
              g.fillStyle = '#3b3833'; g.fillRect(xa, H * .57 + bump, xb - xa, H); hatch(g, xa, H * .57, xb - xa, H * .43, '#24211e', RNG(11), { gap: S * .014, ang: -.6, alpha: .4, lw: S * .002 });
              g.fillStyle = '#2b2926'; g.fillRect(xa, 0, xb - xa, H * .075); g.fillRect(sx - W * .035, 0, W * .07, H);
              g.strokeStyle = INK; g.lineWidth = S * .004; g.beginPath(); g.moveTo(xa, H * .57 + bump); g.lineTo(xb, H * .57 + bump); g.moveTo(xa, H * .075); g.lineTo(xb, H * .075); g.stroke(); g.restore(); };
            if (L > 0) seite(0, min(W, L), L - W * .75); if (R < W) seite(max(0, R), W, R + W * .75);
            g.drawImage(B.get('innen', skin, sl), x0, y0, iw, ih); } }; }
      else { const dw = min(W * 1.0, H * 1.05), dh = dw * M_.dash.h / M_.dash.w, dy = H * .6 - .4 * dh + bump, dx = W / 2 - .30 * dw + pan;
        K = { P: (fx, fy) => [dx + fx * dw, dy + fy * dh], w: dw, gauges: [[.241, .644], [.368, .644]], gr: .049, radio: [.547, .571, .697, .603], gear: [.304, .75], tip: [.62, .59], shift: [.66, .95], wheelY: .93, wheelS: .92,
          bg: g => { g.save(); g.fillStyle = '#4b4945'; g.beginPath(); g.moveTo(0, dy + dh * .5); g.quadraticCurveTo(W / 2, dy + dh * .43, W, dy + dh * .5); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
            g.clip(); hatch(g, 0, dy, W, H - dy, '#2e2c2a', RNG(7), { gap: S * .012, ang: -.7, alpha: .35, lw: S * .002 }); g.restore();
            g.strokeStyle = INK; g.lineWidth = S * .004; g.beginPath(); g.moveTo(0, dy + dh * .5); g.quadraticCurveTo(W / 2, dy + dh * .43, W, dy + dh * .5); g.stroke(); g.drawImage(B.get('dash', skin, sl), dx, dy, dw, dh); } }; }
      this.lit(F, g, W, H, K.bg);
      // Zeiger: alte gemalte Zeiger abdecken, neue drüber
      const gauge = (f, v) => { const [x, y] = K.P(f[0], f[1]), r = K.w * K.gr; g.fillStyle = 'rgba(222,220,212,.9)'; g.beginPath(); g.arc(x, y, r * .7, 0, TAU); g.fill();
        const a = PI * .75 + v * PI * 1.5; g.lineCap = 'round'; if (night > .3) { g.shadowColor = '#ff7a1a'; g.shadowBlur = r * .4; } g.strokeStyle = '#d12f2b'; g.lineWidth = r * .09; g.beginPath(); g.moveTo(x - cos(a) * r * .15, y - sin(a) * r * .15); g.lineTo(x + cos(a) * r * .82, y + sin(a) * r * .82); g.stroke(); g.shadowBlur = 0;
        g.fillStyle = INK; g.beginPath(); g.arc(x, y, r * .12, 0, TAU); g.fill(); };
      gauge(K.gauges[0], F.speedN); gauge(K.gauges[1], F.rpmN);
      // Ganganzeige und Radio
      g.textAlign = 'center'; g.textBaseline = 'middle';
      { const [x, y] = K.P(K.gear[0], K.gear[1]), fs = K.w * .016; g.font = `${fs}px "Permanent Marker", sans-serif`; g.fillStyle = night > .3 ? '#ffb43a' : '#2a2a2a'; g.fillText(c.gear === 'R' ? 'R' : String(c.gear || 1), x, y); }
      { const [x0, y0] = K.P(K.radio[0], K.radio[1]), [x1, y1] = K.P(K.radio[2], K.radio[3]), st = F.SENDER[F.sender], txt = st ? st.toUpperCase() : 'AUS', fs = (y1 - y0) * .72;
        g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = '#14110c'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.font = `${fs}px "Patrick Hand", monospace`; g.fillStyle = st ? '#ffb43a' : '#6a5a40';
        if (st) { g.shadowColor = '#ff8a1a'; g.shadowBlur = fs * .6; } const tw = g.measureText(txt).width; let tx = (x0 + x1) / 2; if (tw > x1 - x0 - fs * .4) { const L = tw + fs * 2; tx = x1 + tw / 2 - ((t * fs * 2.2) % L); } g.fillText(txt, tx, (y0 + y1) / 2 + fs * .05); g.restore(); }
      this.lit(F, g, W, H, g => {
        // Finger drückt aufs Radio
        if (F.tipT > 0 && B.has('tippen')) { const M = M_.tippen, ih = H * .55, iw = ih * M.w / M.h, u = F.tipT / .8, ins = u > .75 ? (1 - u) / .25 : u < .25 ? u / .25 : 1, press = u < .6 && u > .4 ? S * .01 : 0;
          const [tx, ty] = K.P(K.tip[0], K.tip[1]), x0 = tx - M.mx * iw, y0 = ty - M.my * ih + press + (1 - ins) * H * .5; this.drawExt(g, B.get('tippen', skin, sl), x0, y0, iw, ih, W, H); }
        // Lenkrad dreht mit der Lenkung
        F.wa = lerp(F.wa || 0, clamp((c.steer || 0) * .55, -.6, .6), min(1, dt * 10));
        { const s = min(H * K.wheelS, W * .8), cx = W / 2 + pan, cy = H * K.wheelY + bump * 1.5; g.save(); g.translate(cx, cy); g.rotate(F.wa); g.translate(-s * .5, -s * .48); const wk = F.shT > 0 && B.has('lenkrad1') ? 'lenkrad1' : 'lenkrad'; this.drawExt(g, B.get(wk, skin, sl), 0, 0, s, s, W * 2, H * 2); g.restore(); }
        // Schalthand beim Gangwechsel
        if (F.shT > 0 && B.has('schalt')) { const M = M_.schalt, s = H * .6, u = F.shT / .7, ins = u > .8 ? (1 - u) / .2 : u < .3 ? u / .3 : 1, jig = u < .8 && u > .3 ? sin(u * 40) * S * .006 : 0;
          const [kx, ky] = K.P(K.shift[0], K.shift[1]), x0 = kx - M.mx * s + jig, y0 = min(ky, H * .76) - M.my * s + (1 - ins) * s * .8; this.drawExt(g, B.get('schalt', skin, sl), x0, y0, s, s, W, H); } });
    },
  };

  // Kulissen: alt (1 oben links, 2 unten links, 3 oben rechts, R unten rechts) und vier Gänge (1/2 links, 3/4 Mitte, R rechts unten; eigene Wahl 18.11.)
  const SCHALTUNG3 = { pos: { 1: [70, 268], 2: [70, 428], 3: [190, 268], R: [190, 428] }, gassen: (P, m) => [[P[1], P[2]], [P[3], P.R], [[70, m], [190, m]]], schrift: (k, x) => (x < 130 ? -34 : 34) };
  const SCHALTUNG4 = { pos: { 1: [68, 280], 2: [68, 418], 3: [130, 280], 4: [130, 418], R: [192, 418] }, gassen: (P, m) => [[P[1], P[2]], [P[3], P[4]], [[192, m], P.R], [[68, m], [192, m]]], schrift: (k, x) => (x < 100 ? -32 : 30) };
  // ---------- Armaturen am rechten Rand (Dash): Lenkrad dreht mit, Schaltknüppel fährt durch die H-Kulisse ----------
  class Armaturen {
    // Kulisse: 1 oben links, 2 unten links, 3 oben rechts, R unten rechts; Leerlaufgasse in der Mitte
    // schaltung: Lage der Gänge, Gassen und Beschriftung; ohne Angabe die Kulisse des alten Spiels (1 2 3 R), mit SCHALTUNG4 vier Gänge und R (Fahren Fassung 5)
    constructor(zufall, schaltung) { const S = schaltung || SCHALTUNG3; this.wa = 0; this.pos = Object.assign({}, S.pos); this.mid = 348; this.S = S; [this.kx, this.ky] = this.pos[1]; this.rnd = zufall || ((a, b) => a + random() * (b - a)); }
    // Antippen: Lage im Bild (0–260 × 0–470) → Gang oder null (oben ist das Lenkrad)
    klick(x, y) { if (y < 200) return null; let best = null, bd = 1e9; for (const k in this.pos) { const [px, py] = this.pos[k], d = hypot(px - x, py - y); if (d < bd) { bd = d; best = k; } } return best ? (best === 'R' ? 'R' : +best) : null; }
    wob(g, f, n = 2) { for (let i = 0; i < n; i++) { g.save(); g.translate(this.rnd(-.8, .8), this.rnd(-.8, .8)); f(i); g.restore(); } }
    schritt(dt, c) { this.wa += ((c.steer || 0) * 1.9 - this.wa) * min(1, dt * 10);
      const tgt = this.pos[c.gear || 1], sp = dt * 1100;
      if (abs(this.kx - tgt[0]) > 1 && abs(this.ky - this.mid) > 1) this.ky += clamp(this.mid - this.ky, -sp, sp);
      else if (abs(this.kx - tgt[0]) > 1) this.kx += clamp(tgt[0] - this.kx, -sp, sp);
      else { this.kx = tgt[0]; this.ky += clamp(tgt[1] - this.ky, -sp, sp); } }
    frame(g, dt, c, col) {
      const W = 260, ink = '#26262a', paper = 'rgba(251,251,246,.9)'; col = col || CREW;
      this.schritt(dt, c);
      g.clearRect(0, 0, W, 470); g.lineCap = 'round'; g.lineJoin = 'round';
      // Lenkrad
      g.save(); g.translate(130, 100); g.fillStyle = paper; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.fill(); g.rotate(this.wa);
      this.wob(g, i => { g.strokeStyle = ink; g.lineWidth = i ? 3 : 13; g.globalAlpha = i ? .6 : 1; g.beginPath(); g.arc(0, 0, 76, 0, TAU); g.stroke(); });
      g.strokeStyle = col; g.lineWidth = 5; g.globalAlpha = .75; g.beginPath(); g.arc(0, 0, 76, -.25, .25); g.stroke(); g.globalAlpha = 1;
      g.strokeStyle = '#d12f2b'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 76, -PI / 2 - .13, -PI / 2 + .13); g.stroke();
      g.strokeStyle = ink; g.lineWidth = 9; for (const a of [PI * .5, PI * 1.12, -PI * .12]) { g.beginPath(); g.moveTo(cos(a) * 20, sin(a) * 20); g.lineTo(cos(a) * 72, sin(a) * 72); g.stroke(); }
      g.fillStyle = col; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill(); this.wob(g, () => { g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke(); });
      g.restore();
      // Schaltkulisse
      g.save(); g.fillStyle = paper; g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(18, 222, 224, 236, 22) : g.rect(18, 222, 224, 236); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(42,120,214,.18)'; g.lineWidth = 1.5; for (let x = 30; x < 240; x += 18) { g.beginPath(); g.moveTo(x, 226); g.lineTo(x, 454); g.stroke(); } for (let y = 234; y < 456; y += 18) { g.beginPath(); g.moveTo(22, y); g.lineTo(238, y); g.stroke(); }
      const P = this.pos, slot = (a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      this.wob(g, i => { g.strokeStyle = ink; g.lineWidth = i ? 2 : 15; g.globalAlpha = i ? .5 : .85; for (const [a, b] of this.S.gassen(P, this.mid)) slot(a, b); });
      g.fillStyle = ink; g.font = 'bold 34px "Permanent Marker","Caveat",cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const k in P) { const [x, y] = P[k], on = String(c.gear || 1) === k; g.fillStyle = on ? (k === 'R' ? '#d12f2b' : col) : 'rgba(38,38,42,.55)'; g.fillText(k, x + this.S.schrift(k, x), y); }
      if (c.auto) { g.save(); g.font = 'bold 22px "Permanent Marker","Caveat",cursive'; g.fillStyle = col; g.fillText('AUTOMATIK', 130, 240); g.restore(); }
      // Knüppel: Stange von der Mitte, Kugel mit Gang
      const bx = 130, by = this.mid; g.strokeStyle = '#555'; g.lineWidth = 10; g.beginPath(); g.moveTo(bx + (this.kx - bx) * .35, by + (this.ky - by) * .35); g.lineTo(this.kx, this.ky); g.stroke();
      g.fillStyle = 'rgba(30,32,40,.25)'; g.beginPath(); g.ellipse(this.kx + 4, this.ky + 6, 26, 22, 0, 0, TAU); g.fill();
      g.fillStyle = c.gear === 'R' ? '#d12f2b' : '#26262a'; g.beginPath(); g.arc(this.kx, this.ky, 25, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.beginPath(); g.arc(this.kx - 6, this.ky - 7, 12, 3.4, 4.6); g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 24px "Permanent Marker","Caveat",cursive'; g.fillText(String(c.gear || 1), this.kx, this.ky + 1);
      g.restore();
    }
  }

  // ---------- Ton (Snd): alles synthetisch ----------
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  const kick = (S, t, v = .9) => S.tone('sine', 130, 42, .17, v, S.radio, t);
  const snare = (S, t, v = .5) => { S.hiss(.13, v, 2200, .7, 'bandpass', S.radio, t); S.tone('triangle', 230, 160, .08, v * .5, S.radio, t); };
  const hat = (S, t, v = .13) => S.hiss(.035, v, 7500, .7, 'highpass', S.radio, t);
  // die vier freien Sender des alten Spiels (Namen und Unterzeilen von dort; die Bonus-Sender der Tauschbörse fehlen)
  const STATIONS = [
    { name: 'Boom Bap FM', sub: 'Kopfnicker aus dem Keller', bpm: 86, loop: 4, step(S, s, b, t, d) {
      const sw = s % 2 ? d * .18 : 0; t += sw;
      if ([0, 7, 10].includes(s) || (b === 3 && s === 14)) kick(S, t); if (s === 4 || s === 12) snare(S, t); if (s % 2 === 0) hat(S, t, s % 4 ? .08 : .13);
      const roots = [45, 45, 41, 43]; const r = roots[b];
      if ([0, 3, 6, 10, 11].includes(s)) S.tone('sawtooth', midi(r - 12), midi(r - 12), d * 2, .26, S.radio, t);
      if (s === 0 || s === 8) { for (const n of [0, 3, 7, 10]) S.tone('triangle', midi(r + 12 + n), midi(r + 12 + n), d * 3.5, .09, S.radio, t); }
      if (b % 2 && s === 14) S.tone('triangle', midi(r + 24), midi(r + 22), d * 2, .07, S.radio, t);
      if (b === 3 && s >= 12 && s % 2 === 0) { S.hiss(.09, .2, s % 4 ? 2600 : 1500, 5, 'bandpass', S.radio, t); } } },
    { name: 'Rave 94', sub: 'Bässe bis die Boxen brechen', bpm: 132, loop: 4, step(S, s, b, t, d) {
      if (s % 4 === 0) kick(S, t, 1); if (s % 4 === 2) hat(S, t, .2); if (s === 4 || s === 12) S.hiss(.1, .22, 3000, .8, 'bandpass', S.radio, t);
      const seq = [33, 33, 45, 33, 36, 33, 43, 33, 33, 45, 33, 48, 36, 33, 40, 43], o = [0, 0, 3, -2][b], n = seq[s] + o;
      S.tone('sawtooth', midi(n + 12), midi(n + 12), d * .9, .14, S.radio, t);
      if (b === 3 && s >= 8) S.tone('square', midi(69 + s % 4 * 5), midi(69 + s % 4 * 5), d * .7, .05, S.radio, t); } },
    { name: 'Yard Riddim', sub: 'Reggae aus dem Stadtpark', bpm: 76, loop: 2, step(S, s, b, t, d) {
      if (s === 8) kick(S, t); if (s === 8) snare(S, t, .3); if (s % 2 === 0) hat(S, t, .06);
      const roots = b ? [48, 48, 43, 43] : [45, 45, 41, 41], r = roots[s / 4 | 0];
      if (s === 2 || s === 6 || s === 10 || s === 14) for (const n of [0, 4, 7]) S.tone('square', midi(r + 12 + n), midi(r + 12 + n), d * .9, .05, S.radio, t);
      if ([0, 3, 4, 8, 11, 12].includes(s)) S.tone('sine', midi(r - 12 + [0, 0, 7, 0, 5, 7][[0, 3, 4, 8, 11, 12].indexOf(s)]), midi(r - 12), d * 1.8, .36, S.radio, t); } },
    { name: 'Electro 83', sub: 'Breakbeats für die Pappe', bpm: 118, loop: 4, step(S, s, b, t, d) {
      if ([0, 6, 10].includes(s) || (b % 2 && s === 14)) kick(S, t, 1); if (s === 4 || s === 12) S.hiss(.09, .42, 2600, .8, 'bandpass', S.radio, t); if (s % 2 === 0) hat(S, t, .1); if (s === 7 || s === 15) S.tone('square', 560, 540, .05, .1, S.radio, t);
      const r = [40, 40, 43, 38][b]; if ([0, 3, 6, 8, 11, 14].includes(s)) S.tone('square', midi(r - 5 + (s % 8 === 6 ? 12 : 0)), midi(r - 5), d * 1.7, .15, S.radio, t);
      if (s === 0 || s === 8) for (const n of [12, 15, 19]) S.tone('sawtooth', midi(r + 12 + n), midi(r + 12 + n), d * 2.2, .035, S.radio, t);
      if (b === 3 && s >= 12) S.tone('sawtooth', midi(r + 24 + (s - 12) * 3), midi(r + 24 + (s - 12) * 3), d, .05, S.radio, t); } },
  ];
  const Ton = {
    ctx: null, on: true, station: -1, nextT: 0, step: 0, STATIONS,
    init() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      try { const AC = wurzel.AudioContext || wurzel.webkitAudioContext; if (!AC) return; const c = this.ctx = new AC();
        this.master = c.createGain(); this.master.gain.value = .8;
        const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; this.master.connect(comp); comp.connect(c.destination);
        this.sfx = c.createGain(); this.sfx.gain.value = .75; this.sfx.connect(this.master);
        this.radio = c.createGain(); this.radio.gain.value = 0;
        const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 120; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4800;
        this.radio.connect(hp); hp.connect(lp); lp.connect(this.master);
        const n = c.sampleRate * 1.2 | 0, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = random() * 2 - 1;
        // Motor
        const eg = this.engG = c.createGain(); eg.gain.value = 0; const f = this.engF = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
        const o1 = this.eng1 = c.createOscillator(), o2 = this.eng2 = c.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; o1.connect(f); o2.connect(f); f.connect(eg); eg.connect(this.sfx); o1.start(); o2.start();
        // Reifen
        const sn = c.createBufferSource(); sn.buffer = b; sn.loop = true; const sb = c.createBiquadFilter(); sb.type = 'bandpass'; sb.frequency.value = 1500; sb.Q.value = 7; const sg = this.scrG = c.createGain(); sg.gain.value = 0; sn.connect(sb); sb.connect(sg); sg.connect(this.sfx); sn.start();
        this.uhr = setInterval(() => this.tick(), 60); } catch (e) { this.ctx = null; } },
    tone(type, f0, f1, t, vol, dest, start) { const c = this.ctx; if (!c || !this.on) return; const o = c.createOscillator(), g = c.createGain(), T0 = start || c.currentTime; o.type = type; o.frequency.setValueAtTime(f0, T0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(max(20, f1), T0 + t);
      g.gain.setValueAtTime(vol, T0); g.gain.exponentialRampToValueAtTime(.0008, T0 + t); o.connect(g); g.connect(dest || this.sfx); o.start(T0); o.stop(T0 + t + .02); },
    hiss(t, vol, freq, q = 1, type = 'lowpass', dest, start) { const c = this.ctx; if (!c || !this.on) return; const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; const T0 = start || c.currentTime; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain();
      g.gain.setValueAtTime(vol, T0); g.gain.exponentialRampToValueAtTime(.0008, T0 + t); s.connect(f); f.connect(g); g.connect(dest || this.sfx); s.start(T0, random()); s.stop(T0 + t + .02); },
    play(n, v = 1) { if (!this.ctx || !this.on) return; v = clamp(v, 0, 1.2);
      switch (n) {
        case 'crash': this.hiss(.16, .55 * v, 1200, .8); this.tone('square', 170, 60, .1, .2 * v); break;
        case 'door': this.hiss(.05, .2 * v, 900); this.tone('square', 110, 70, .05, .16 * v); break;
        case 'horn': this.tone('square', 392, 392, .3, .14 * v); this.tone('square', 311, 311, .3, .14 * v); break;
        case 'shift': this.tone('sawtooth', 170, 90, .09, .12 * v); this.hiss(.06, .1 * v, 1600); break;
      } },
    // Motorwerte wie Snd.setEngine: Frequenz, Filter, Lautstärke (auch ohne Ton abrufbar, für Tests)
    motorWerte(on, rpm, thr, pitch = 1) { return { f: (44 + rpm * 74 + thr * 8) * pitch, filter: 280 + rpm * 900 + thr * 420, laut: on && this.on ? .075 + .06 * thr : 0 }; },
    setEngine(on, rpm, thr, pitch = 1) { this.motor = this.motorWerte(on, rpm, thr, pitch); if (!this.ctx) return; const c = this.ctx.currentTime, m = this.motor; this.eng1.frequency.setTargetAtTime(m.f, c, .035); this.eng2.frequency.setTargetAtTime(m.f * .5, c, .035); this.engF.frequency.setTargetAtTime(m.filter, c, .05); this.engG.gain.setTargetAtTime(m.laut, c, .06); },
    setScreech(v) { this.quietsch = this.on ? clamp(v, 0, .16) : 0; if (this.ctx) this.scrG.gain.setTargetAtTime(this.quietsch, this.ctx.currentTime, .05); },
    setStation(i) { this.station = i; if (!this.ctx) return; this.radio.gain.setTargetAtTime(i >= 0 && this.on ? .42 : 0, this.ctx.currentTime, .05); if (i >= 0) { this.nextT = this.ctx.currentTime + .05; this.step = 0; } },
    tick() { const c = this.ctx; if (!c || this.station < 0 || !this.on) return; const st = STATIONS[this.station]; const d = 60 / st.bpm / 4;
      if (this.nextT < c.currentTime) this.nextT = c.currentTime + .02;
      while (this.nextT < c.currentTime + .18) { st.step(this, this.step % 16, (this.step / 16 | 0) % st.loop, this.nextT, d); this.nextT += d; this.step++; } },
    // Game.audio am Steuer: Drehzahl aus Tempo und Gang, Tonhöhe je Wagen und Gang, Quietschen ab 2,4 Kacheln/s Querschlupf
    fahrt(c) { const sp = hypot(c.vx, c.vy), gr = c.gear ? (c.gangAnteil !== undefined ? { top: c.gangAnteil } : GEARS[c.gear]) : null; let gear, rpm;   /* gangAnteil: Fahren Fassung 5 (Gänge 1–4) */
      if (gr) { gear = c.gear === 'R' ? 0 : c.gear; rpm = clamp(sp / (c.d.top * (c.gear === 'R' && c.gangAnteil === undefined ? .42 : gr.top)), 0, 1.05); } else { gear = 0; rpm = 0; }
      const pitch = (c.d.mass > 2 ? .6 : c.d.sport ? 1.3 : 1) * (1 + gear * .09);
      this.setEngine(true, rpm, abs(c.thr), pitch); this.setScreech(c.slip > 2.4 && !(c.z > .05) ? (c.slip - 2.4) * .035 : 0); return { gear, rpm }; },
    still() { this.setEngine(false, 0, 0); this.setScreech(0); },
  };

  const api = { Bilder, Ego, Armaturen, Ton, STATIONS, GEARS, SCHALTUNG3, SCHALTUNG4, HAUT, AERMEL, CREW, RNG, hatch };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Cockpit: api });
})(typeof window !== 'undefined' ? window : globalThis);
