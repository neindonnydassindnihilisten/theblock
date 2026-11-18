// THE BLOCK – Fahren Karte 3, Fassung 4 (Neigen und Rutschen dazu, Auftrag 2026-11-18-1432); Fassung 3: Fahrphysik des alten Spiels (Auftrag 2026-11-18-1404, „machen wir c)“ / „nitro muss aber nicht sein erstmal“;
// Ausnahme von der Regel 13.11. nur für das Fahren – Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 8).
// Übertragen aus alt/src/40-world.js (CARS mit Zuschlägen, GEARS, stepCar ohne Turbo/Luft/Rampen; Neigen und Rutschen seit Fassung 4, collideTiles ohne Schaden)
// und alt/src/60-game.js (Eingabe: Gas, Bremse, Gänge 1/2/3/R, Lenkung weich mit dt·12, Handbremse). Nitro weggelassen (Wunsch 14:04).
// Gerechnet wird intern in Kacheln mit den alten Zahlen, nach außen in Metern: 1 Kachel = 2,5 m (Rostlaube 1,408 Kacheln ↔ Kleinwagen 3,6 m).
// Lage außen wie im Motor: x nach rechts, y = Welt-z nach unten; Richtung b mit vorwärts (sin b, −cos b). Intern wie im alten Spiel: Winkel a = b − π/2, vorwärts (cos a, sin a).
// Welt von außen (in Metern): welt.frei(x, y, b) – steht der Wagen so frei?; welt.punktFrei(x, y) – Punkt frei?; welt.boden(x, y) – Haftung des Untergrunds (1 Straße, 0,8 Gras).
(function (wurzel) {
  'use strict';
  const KACHEL = 2.5, SCHRITT = 1 / 30, TEILE = 4;
  const { cos, sin, hypot, abs, exp, min, max, sqrt, atan2 } = Math;
  const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  // Wagen des alten Spiels (alt/src/40-world.js CARS; Namen vom Projektinhaber), in Kacheln; Zuschläge wie dort: Länge, Breite × 1,6; Spitze × 1,18; Anzug × 1,14; Bremse × 1,15; Rutschgrenze nach Masse
  const ROH = {
    klammer: ['Rostlaube', .88, .46, .7, 5.4, 7, 3.5, 8, 16], kritz: ['Kiste', 1.06, .52, 1, 7.2, 9.4, 3.2, 7.5, 16], limo: ['Dicker Schlitten', 1.46, .56, 1.5, 7, 11.4, 2.6, 7, 15],
    sport: ['Turbo GT', 1.08, .54, .95, 15, 16.5, 3.4, 7.6, 19], van: ['Boombox Van', 1.26, .6, 1.6, 5.6, 8, 2.6, 6.8, 13], taxi: ['Nachttaxi', 1.08, .53, 1.1, 8.6, 11.2, 3.1, 7.5, 16],
    bus: ['Linie 9', 2.2, .7, 3, 3.4, 6.2, 1.9, 6.5, 11], truck: ['Betonlaster', 2, .7, 3.4, 3.2, 6, 1.9, 6.4, 10], moped: ['Mofa', .74, .28, .35, 10, 9.6, 4.2, 9, 18],
    eis: ['Eiswagen', 1.24, .6, 1.4, 5, 7, 2.7, 7, 13], sani: ['Krankenwagen', 1.3, .6, 1.5, 8.4, 11, 2.8, 7.2, 15], cop: ['Streifenwagen', 1.12, .54, 1.25, 6.6, 9.2, 3.2, 8, 18],
    panzer: ['Räumpanzer', 1.55, .86, 7, 3.4, 5, 1.8, 11, 14], kuli: ['Kings Coupé', 1.14, .54, 1.1, 11, 13.6, 3.2, 7.8, 17], filz: ['Yard Pickup', 1.22, .58, 1.4, 8.4, 10.8, 2.9, 7.2, 15],
    leucht: ['Bomber Buggy', .98, .56, .9, 12.5, 14.2, 3.5, 7.2, 16], crew: ['Crew-Schlitten', 1.2, .56, 1.2, 12, 14, 3.2, 8, 18] };
  const WAGEN = {};
  for (const k in ROH) { const [name, len, wid, mass, acc, top, turn, grip, brake] = ROH[k];
    WAGEN[k] = { name, len: +(len * 1.6).toFixed(3), wid: +(wid * 1.6).toFixed(3), mass, acc: acc * 1.14, top: top * 1.18, turn, grip, brake: brake * 1.15,
      slide: k === 'panzer' ? 9 : mass > 2.5 ? 3 : mass > 1.45 ? 3.6 : k === 'moped' ? 3.2 : k === 'sport' ? 4.6 : 4.2 }; }
  // Gänge (alt GEARS): Anteil der Spitze, Anzug, Anzug aus dem Stand
  const GAENGE = { R: { top: 1, acc: 1 }, 1: { top: .42, acc: 1.2 }, 2: { top: .7, acc: 1, lug: .75 }, 3: { top: 1, acc: .95, lug: .5 } };

  // Auto: c = Zustand in Kacheln (wie im alten Spiel), außen x, y, b, vx, vy in Metern; L, B: Kasten in Metern (Karte 3)
  function neuesAuto(d, x, y, b, L, B) {
    const c = { d, x: x / KACHEL, y: y / KACHEL, a: b - Math.PI / 2, vx: 0, vy: 0, av: 0, gear: 1, thr: 0, brk: 0, steer: 0, hb: false, hb0: false, slip: 0 };
    return { d, c, L: L || d.len * KACHEL, B: B || d.wid * KACHEL, x, y, b, vx: 0, vy: 0, stoss: 0, stoesse: 0 };
  }
  function aussen(k) { const c = k.c; k.x = c.x * KACHEL; k.y = c.y * KACHEL; k.b = c.a + Math.PI / 2; k.vx = c.vx * KACHEL; k.vy = c.vy * KACHEL; }
  function setze(k, x, y, b) { Object.assign(k.c, { x: x / KACHEL, y: y / KACHEL, a: b - Math.PI / 2, vx: 0, vy: 0, av: 0, steer: 0, slip: 0 }); aussen(k); }
  function laengs(k) { const c = k.c; return (c.vx * cos(c.a) + c.vy * sin(c.a)) * KACHEL; }
  function seit(k) { const c = k.c; return (-c.vx * sin(c.a) + c.vy * cos(c.a)) * KACHEL; }
  function schalte(k, g) { if (GAENGE[g]) k.c.gear = g; }

  // stepCar des alten Spiels, Boden-Teil, für das eigene Auto (isP), ohne Turbo
  function bodenSchritt(c, dt, surf) {
    const d = c.d, ca = cos(c.a), sa = sin(c.a);
    let vf = c.vx * ca + c.vy * sa, vr = -c.vx * sa + c.vy * ca;
    const vf0 = vf;
    const gr = GAENGE[c.gear] || null, top = d.top * surf * (gr ? gr.top : 1);
    if (c.brk) { const b = d.brake * c.brk * dt; vf = vf > 0 ? max(0, vf - b) : min(0, vf + b); }
    else if (c.thr > 0) { if (vf < -.4) vf += d.brake * c.thr * dt; else { const k = clamp(vf / top, 0, 1.3), ga = gr ? gr.acc * (gr.lug ? lerp(gr.lug, 1, clamp(vf / (d.top * .42), 0, 1)) : 1) : 1; vf += d.acc * ga * c.thr * (1 - k * k) * dt * (c.hb ? .4 : 1); } }
    else if (c.thr < 0) { if (vf > .4) vf += d.brake * c.thr * dt; else vf += d.acc * .7 * c.thr * (1 - clamp(-vf / (top * .42), 0, 1)) * dt; }
    vf *= exp(-(c.thr === 0 ? .34 : .06) * dt);
    if (gr && gr.top < 1 && vf > top) vf -= (vf - top) * 1.6 * dt;
    const sp = hypot(vf, vr);
    let grip = d.grip * (surf < 1 ? .58 : 1);
    { const s = abs(vr) / d.slide; grip /= 1 + s * s * 1.1; if (c.thr > 0 && sp > 8) grip *= 1 - .14 * abs(c.steer); }
    if (c.hb) grip = min(grip, d.grip * .13);
    const vr1 = vr * exp(-grip * dt);
    if (vf > 2 && vf < d.top * 1.05) vf += abs(vr - vr1) * .2;
    vr = vr1;
    if (c.hb) vf *= exp(-.42 * dt);
    const dir = vf < -.2 ? -1 : 1, auth = clamp(sp / 2.4, 0, 1) / (1 + sp * .03);
    let want = c.steer * d.turn * auth * dir * (c.hb ? 1.6 : 1);
    if (sp > 3 && vf > 0) want += atan2(vr, vf) * (c.hb ? .5 : 1.7);
    if (c.hb && !c.hb0 && sp > 4) c.av += c.steer * 1.7;
    c.hb0 = c.hb;
    c.av += (want - c.av) * min(1, dt * (c.hb ? 6 : 10) / sqrt(d.mass));
    c.vx = vf * ca - vr * sa; c.vy = vf * sa + vr * ca; c.slip = abs(vr);
    c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.av * dt;
    // Fassung 4 (Auftrag 2026-11-18-1432): Karosserie neigt sich (Nicken aus der Längsbeschleunigung, Rollen aus Drehung mal Tempo)
    const ax = clamp((vf - vf0) / dt / 22, -1, 1), ay = clamp(c.av * abs(vf) / 26, -1, 1), kk = min(1, dt * 9);
    c.pitch = (c.pitch || 0) + (ax - (c.pitch || 0)) * kk; c.roll = (c.roll || 0) + (ay - (c.roll || 0)) * kk;
    // Fassung 4: Rutschen für Reifenspuren (Querschlupf, Handbremse, durchdrehende Räder) – rutschte bleibt stehen, bis der Motor es abholt
    c.rutscht = c.slip > 2.1 || (c.hb && abs(vf) > 3) || (abs(c.thr) > .9 && abs(vf) < 1.6 && abs(vf) > .1); if (c.rutscht) c.rutschte = true;
  }
  // Ecken des Kastens (Karte 3) in Kacheln
  function ecken(k) { const c = k.c, ca = cos(c.a), sa = sin(c.a), l = k.L / 2 / KACHEL, w = k.B / 2 / KACHEL;
    return [[l, w], [l, -w], [-l, w], [-l, -w]].map(([u, v]) => [c.x + ca * u - sa * v, c.y + sa * u + ca * v]); }
  // Wand an einer Ecke (in Metern gemessen): Richtung aus freien Proben ringsum, Tiefe bis zum ersten freien Punkt – zurück in Kacheln
  function wand(welt, px, py) {
    const X = px * KACHEL, Y = py * KACHEL; let nx = 0, ny = 0;
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; if (welt.punktFrei(X + cos(a) * .7, Y + sin(a) * .7)) { nx += cos(a); ny += sin(a); } }
    const l = hypot(nx, ny); if (l < .5) return null; nx /= l; ny /= l;
    let d = .05; while (d < 1.5 && !welt.punktFrei(X + nx * d, Y + ny * d)) d += .05;
    return { d: d / KACHEL, nx, ny };
  }
  // collideTiles des alten Spiels ohne Zäune und Schaden: je Ecke herausschieben, Stoß mit Rückprall 0,35 über Masse und Drehträgheit
  function stoss(k, welt) {
    const c = k.c, d = c.d, I = d.mass * (d.len * d.len + d.wid * d.wid) / 12; let hits = 0;
    for (const [px, py] of ecken(k)) {
      if (welt.punktFrei(px * KACHEL, py * KACHEL)) continue;
      const b = wand(welt, px, py); if (!b) continue;
      c.x += b.nx * (b.d + .004); c.y += b.ny * (b.d + .004);
      const rx = px - c.x, ry = py - c.y, vx = c.vx - c.av * ry, vy = c.vy + c.av * rx, vn = vx * b.nx + vy * b.ny;
      if (vn < 0) {
        const rn = rx * b.ny - ry * b.nx, j = -(1.35) * vn / (1 / d.mass + rn * rn / I);
        c.vx += j * b.nx / d.mass; c.vy += j * b.ny / d.mass; c.av += clamp(rn * j / I, -9, 9) * .45;
        c.vx *= .985; c.vy *= .985; k.stoss = max(k.stoss, -vn * KACHEL); k.stoesse++;
      }
      if (++hits > 4) break;
    }
  }
  function teilSchritt(k, e, h, welt) {
    const c = k.c, vor = { x: c.x, y: c.y, a: c.a };
    if (e.gang !== undefined) schalte(k, e.gang);
    const gas = e.gas || 0; c.thr = c.gear === 'R' ? -gas : gas; c.brk = e.brems || 0;
    c.steer += ((e.lenk || 0) - c.steer) * min(1, h * 12); c.hb = !!e.hand;
    const surf = welt.boden ? welt.boden(c.x * KACHEL, c.y * KACHEL) : 1;
    bodenSchritt(c, h, surf);
    stoss(k, welt);
    // Sicherung (Karte 3): steht der Wagen danach nicht frei (Ecke zwischen zwei Wänden), zurück auf die letzte freie Lage
    if (!welt.frei(c.x * KACHEL, c.y * KACHEL, c.a + Math.PI / 2)) { c.x = vor.x; c.y = vor.y; c.a = vor.a; c.vx *= -.3; c.vy *= -.3; c.av = 0; k.stoesse++; }
    aussen(k);
  }
  // Lenker: fester Schritt mit Rest; ein = { gas, brems, lenk, hand, gang } oder Funktion der Spielzeit (für Tests)
  class Lenker {
    constructor(k) { this.k = k; this.rest = 0; this.t = 0; this.n = 0; this.vorher = { x: k.x, y: k.y, b: k.b }; }
    vorlauf(dt, ein, welt) {
      this.rest += min(dt, .25); let n = 0;
      while (this.rest >= SCHRITT - 1e-9) {
        const e = typeof ein === 'function' ? ein(this.t) : ein; this.vorher = { x: this.k.x, y: this.k.y, b: this.k.b };
        for (let i = 0; i < TEILE; i++) teilSchritt(this.k, e, SCHRITT / TEILE, welt);
        this.rest -= SCHRITT; this.t = ++this.n * SCHRITT; if (++n >= 8) { this.rest = 0; break; }   // Spielzeit aus dem Zähler, nicht aufaddiert (sonst 2,99999… statt 3)
      }
      return this.rest / SCHRITT;
    }
    lage() { const a = this.rest / SCHRITT, v = this.vorher, k = this.k; let db = k.b - v.b; db = atan2(sin(db), cos(db));
      return { x: v.x + (k.x - v.x) * a, y: v.y + (k.y - v.y) * a, b: v.b + db * a }; }
  }
  const api = { KACHEL, SCHRITT, WAGEN, GAENGE, neuesAuto, setze, laengs, seit, schalte, teilSchritt, Lenker };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Fahren: api });
})(typeof window !== 'undefined' ? window : globalThis);
