// THE BLOCK – Fahren Karte 3, Fassung 5 (Auftrag 2026-11-18-1544; Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitte 10 und 11).
// Ziel (Projektinhaber 15:37): „bisschen realistisch sein und spaß machen wie in gta“ – Werte angelehnt, nicht genau echt.
// Vorbild GTA 3 (re3-studie.md Abschnitte 6 und 28): Wagen mit zwei Achsen und Reifen, Gewicht wandert beim Bremsen nach vorn und beim Gasgeben
// nach hinten, Handbremse lässt das Heck kommen, Federung für Nicken und Rollen, Fahrwerte als Tabelle in echten Einheiten.
// Gänge 1–4 von Hand und R (Wunsch 15:44), Automatik als Wahl. Eingabe wirkt in jedem Teilschritt (1/120 s) – keine Verzögerung durch den Spielschritt.
// Handbremse: bremst hinten stark und nimmt Seitenhaftung (nicht ganz gesperrt). Fassung 3/4 (Physik des alten Spiels) steht in git vor diesem Auftrag.
// Lage außen wie im Motor: x nach rechts, y = Welt-z nach unten; Richtung b mit vorwärts (sin b, −cos b), rechts (cos b, sin b); Drehrate r = db/dt (positiv = nach rechts).
// Welt von außen (in Metern): welt.frei(x, y, b) – steht der Wagen so frei?; welt.punktFrei(x, y) – Punkt frei?; welt.boden(x, y) – Haftung des Untergrunds (1 Straße, 0,8 Gras).
// Für Ego am Steuer, Armaturen, Ton und Spuren (src/k3/cockpit.js, Motor) gibt es k.c in den Einheiten des alten Spiels (1 Kachel = 2,5 m).
(function (wurzel) {
  'use strict';
  const KACHEL = 2.5, SCHRITT = 1 / 120, G = 9.81;
  const { cos, sin, hypot, abs, min, max, sqrt, atan, atan2, tanh, sign } = Math;
  const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  // Fahrwerte in echten Einheiten (angelehnt; eigene Wahl im Bauzettel Abschnitt 11). gaenge: Anteil der Spitze, bei dem der Gang ausgeht; zug: Anzug im Gang (m/s²)
  const GANG_ANTEIL = { 1: .36, 2: .6, 3: .84, 4: 1.06, R: .32 }, GANG_ZUG = { 1: 4.4, 2: 3.1, 3: 2.3, 4: 1.85, R: 2.6 };
  const WAGEN = {
    klammer: { name: 'Rostlaube', masse: 850, laenge: 3.6, breite: 1.5, radstand: 2.4, last_vorn: .56, schwerpunkt: .55, spitze_kmh: 120, bremse: 8.6,
      lenk_grad: 33, haftung: 1.0, haftung_hinten: 1.1, handbremse_laengs: .6, handbremse_quer: .6, antrieb: 'hinten', luft: .3, rollen: .015, steif_vorn: 9, steif_hinten: 14 },
  };
  const GAENGE = { 1: 1, 2: 1, 3: 1, 4: 1, R: 1 };
  function vtop(d) { return d.spitze_kmh / 3.6; }
  function gangSpitze(d, g) { return vtop(d) * (GANG_ANTEIL[g] || 1); }

  function neuesAuto(d, x, y, b, L, B) {
    const k = { d, L: L || d.laenge, B: B || d.breite, x, y, b, vx: 0, vy: 0, r: 0, stoss: 0, stoesse: 0, auto: false,
      steer: 0, gear: 1, gas: 0, brk: 0, hb: false, nick: 0, nickV: 0, roll: 0, rollV: 0, ax: 0, ay: 0,
      c: { d: { top: vtop(d) / KACHEL, mass: d.masse / 1000 }, gear: 1, thr: 0, steer: 0, slip: 0, z: 0, x: 0, y: 0, a: 0, vx: 0, vy: 0, av: 0, pitch: 0, roll: 0, rutscht: false, rutschte: false, hb: false, gangAnteil: GANG_ANTEIL[1] } };
    aussen(k); return k;
  }
  // k.c: Sicht für Ego, Armaturen, Ton und Spuren (Kacheln wie im alten Spiel)
  function aussen(k) { const c = k.c; c.x = k.x / KACHEL; c.y = k.y / KACHEL; c.a = k.b - Math.PI / 2; c.vx = k.vx / KACHEL; c.vy = k.vy / KACHEL; c.av = k.r;
    c.gear = k.gear; c.thr = k.gear === 'R' ? -k.gas : k.gas; c.steer = k.steer; c.slip = abs(seit(k)) / KACHEL; c.pitch = k.nick; c.roll = k.roll; c.hb = k.hb; c.gangAnteil = GANG_ANTEIL[k.gear]; c.auto = k.auto; }
  function setze(k, x, y, b) { Object.assign(k, { x, y, b, vx: 0, vy: 0, r: 0, steer: 0, nick: 0, nickV: 0, roll: 0, rollV: 0, ax: 0, ay: 0 }); aussen(k); }
  function setzeTempo(k, vx, vy) { k.vx = vx; k.vy = vy; aussen(k); }
  function laengs(k) { return k.vx * sin(k.b) - k.vy * cos(k.b); }
  function seit(k) { return k.vx * cos(k.b) + k.vy * sin(k.b); }
  function schalte(k, g) { if (GAENGE[g]) { k.gear = g; aussen(k); } }
  function automatik(k, an) { if (an !== undefined) k.auto = !!an; aussen(k); return k.auto; }

  // Reifen: Seitenkraft aus dem Schräglaufwinkel, gesättigt bei Haftung × Last (vereinfachte Formel nach Pacejka, Spitze bei rund 9°)
  const reifen = (alpha, grenze, steif) => -grenze * sin(1.6 * atan(steif * alpha));

  function teilSchritt(k, e, h, welt) {
    const d = k.d, vor = { x: k.x, y: k.y, b: k.b, vx: k.vx, vy: k.vy, r: k.r };
    if (e.gang !== undefined) schalte(k, e.gang);
    k.gas = e.gas || 0; k.brk = e.brems || 0; k.hb = !!e.hand;
    k.steer += ((e.lenk || 0) - k.steer) * min(1, h * 10);
    const surf = welt.boden ? welt.boden(k.x, k.y) : 1;
    const m = d.masse, L = d.radstand, a = L * (1 - d.last_vorn), bb = L * d.last_vorn, I = m * (k.L * k.L + k.B * k.B) / 12 * (d.traegheit || 1.2);
    const fx = sin(k.b), fy = -cos(k.b), qx = cos(k.b), qy = sin(k.b);
    let u = k.vx * fx + k.vy * fy, w = k.vx * qx + k.vy * qy;
    const sp = hypot(u, w);
    // Automatik: hoch bei 92 % der Gangspitze, runter unter 50 % der Spitze des Gangs darunter (R bleibt von Hand)
    if (k.auto && k.gear !== 'R') { const g = +k.gear;
      if (g < 4 && u > gangSpitze(d, g) * .92 && k.gas > 0) k.gear = g + 1; else if (g > 1 && u < gangSpitze(d, g - 1) * .5) k.gear = g - 1; }
    // Last je Achse mit Gewichtsverlagerung (über die Federung geglättet)
    const mu = d.haftung * surf, muR = mu * (d.haftung_hinten || 1);
    const fzF = max(.15 * m * G, m * G * d.last_vorn - m * k.ax * d.schwerpunkt / L), fzR = max(.15 * m * G, m * G * (1 - d.last_vorn) + m * k.ax * d.schwerpunkt / L);
    // Lenkeinschlag nimmt mit dem Tempo ab (wie in GTA leichter zu fahren als echt)
    const delta = k.steer * d.lenk_grad * Math.PI / 180 / (1 + (abs(u) / (d.lenk_tempo || 14)) ** 2);
    // Antrieb: Gang zieht bis 70 % seiner Spitze voll, dann weniger bis 0 an der Spitze
    const gs = gangSpitze(d, k.gear), rueck = k.gear === 'R';
    let antrieb = 0;
    if (k.gas > 0) { const v = rueck ? -u : u; const auslauf = clamp((gs - v) / (.3 * gs), 0, 1); antrieb = (rueck ? -1 : 1) * k.gas * GANG_ZUG[k.gear] * m * (v < 0 ? 1 : auslauf); }
    // Bremse 65 % vorn, 35 % hinten, je Achse höchstens Haftung × Last
    const bremsF = k.brk * d.bremse * m, sgn = u >= 0 ? 1 : -1;
    let bF = -sgn * min(bremsF * .65, mu * fzF), bR = -sgn * min(bremsF * .35, muR * fzR);
    if (abs(u) < .3) { bF *= abs(u) / .3; bR *= abs(u) / .3; }
    // Motorbremse ohne Gas und über der Gangspitze (nach dem Runterschalten)
    let motor = 0; if (!k.gas && !k.brk) motor = -sgn * min(abs(u) / h * .5, .6 * m);
    if (!rueck && u > gs) motor -= (u - gs) * 1.6 * m; if (rueck && -u > gs) motor += (-u - gs) * 1.6 * m;
    // Kräfte am Wagen (längs Fx, quer Fy, Drehmoment Mz)
    let Fx = 0, Fy = 0, Mz = 0, rutscht = false;
    const ue = max(abs(u), 1.5);   /* Schräglauf erst ab 1,5 m/s voll gerechnet, darunter fährt der Wagen wie auf Schienen (unten) */
    // vorn: Seitenkraft gegen den Schräglauf, Bremskraft entlang des Rads
    { const wv = w + a * k.r, vn = -u * sin(delta) + wv * cos(delta), vl = u * cos(delta) + wv * sin(delta), alpha = atan2(vn, max(abs(vl), 1.5)), fyw = reifen(alpha, mu * fzF, d.steif_vorn);
      Fx += bF * cos(delta) - fyw * sin(delta); Fy += bF * sin(delta) + fyw * cos(delta); Mz += a * (bF * sin(delta) + fyw * cos(delta));
      if (abs(alpha) > .25 && sp > 4) rutscht = true; }
    // hinten: gesperrt (Handbremse) – Gleitreibung gegen die Bewegung des Radaufstands; sonst Antrieb und Seitenkraft im Reibkreis
    { const vrx = u, vry = w - bb * k.r, vr = hypot(vrx, vry);
      /* Handbremse: bremst hinten mit 60 % der Haftung und lässt 60 % Seitenhaftung (ganz gesperrt drehte sich der Wagen aus 50 km/h über 180°, Bauzettel Abschnitt 11) */
      if (k.hb && vr > .3) { const grenze = muR * fzR, zx = -sgn * grenze * d.handbremse_laengs, alpha = atan2(w - bb * k.r, ue), fyw = reifen(alpha, grenze * d.handbremse_quer, d.steif_hinten);
        Fx += zx; Fy += fyw; Mz += -bb * fyw; if (abs(u) > 3) rutscht = true; }
      else { const zug = (d.antrieb === 'hinten' ? antrieb : 0) + bR, grenze = muR * fzR, zx = clamp(zug, -grenze, grenze);
        const rest = sqrt(max(0, grenze * grenze - zx * zx)), alpha = atan2(w - bb * k.r, ue), fyw = reifen(alpha, max(rest, .05 * grenze), d.steif_hinten);
        Fx += zx; Fy += fyw; Mz += -bb * fyw; if (abs(alpha) > .2 && sp > 4) rutscht = true; if (abs(zug) > grenze * 1.02 && k.gas > .9 && abs(u) < 6) rutscht = true; } }
    if (d.antrieb !== 'hinten') Fx += clamp(antrieb, -mu * fzF, mu * fzF);
    Fx += motor;
    // Luft und Rollen gegen die Fahrt
    if (sp > .01) { const wid = (d.luft * sp * sp + d.rollen * m * G * min(1, sp)) / sp; Fx -= wid * u; Fy -= wid * w; }
    // Schritt (Welt), dann Drehung
    k.vx += (Fx * fx + Fy * qx) / m * h; k.vy += (Fx * fy + Fy * qy) / m * h; k.r += Mz / I * h;
    // langsam: wie auf Schienen (Hinterachse rutscht nicht), damit Anfahren, Rangieren und Stehen ruhig bleiben
    { let u2 = k.vx * fx + k.vy * fy, w2 = k.vx * qx + k.vy * qy; const kb = clamp((hypot(u2, w2) - 1.5) / 2.5, 0, 1);
      if (kb < 1 && !(k.hb && abs(u2) > .3)) { const rk = u2 * Math.tan(delta) / L; k.r = lerp(rk, k.r, kb); w2 = lerp(rk * bb, w2, kb); }
      if (k.brk && !k.gas && abs(u2) < .05) { u2 = 0; w2 *= .5; }
      k.vx = u2 * fx + w2 * qx; k.vy = u2 * fy + w2 * qy; }
    k.x += k.vx * h; k.y += k.vy * h; k.b += k.r * h;
    // Federung: Nicken und Rollen folgen Längs- und Querbeschleunigung über eine Feder mit Dämpfung (schwingt einmal nach)
    { const dvx = (k.vx - vor.vx) / h, dvy = (k.vy - vor.vy) / h, ax = dvx * fx + dvy * fy, ay = dvx * qx + dvy * qy;   /* Beschleunigung in der Welt, längs und quer zum Wagen (nicht die Änderung von u: die enthält die Drehung) */
      k.ax = lerp(k.ax, clamp(ax, -12, 12), min(1, h * 12));
      const om = 9, ze = .3, zn = clamp(k.ax / G, -1.2, 1.2), zr = clamp(ay / G, -1.4, 1.4);
      k.nickV += (om * om * (zn - k.nick) - 2 * ze * om * k.nickV) * h; k.nick += k.nickV * h;
      k.rollV += (om * om * (zr - k.roll) - 2 * ze * om * k.rollV) * h; k.roll += k.rollV * h; }
    stoss(k, welt);
    // Sicherung: steht der Wagen danach nicht frei (Ecke zwischen zwei Wänden), zurück auf die letzte freie Lage
    if (!welt.frei(k.x, k.y, k.b)) { k.x = vor.x; k.y = vor.y; k.b = vor.b; k.vx = -vor.vx * .3; k.vy = -vor.vy * .3; k.r = 0; k.stoesse++; }
    k.c.rutscht = rutscht; if (rutscht) k.c.rutschte = true;
    aussen(k);
  }
  // Ecken des Kastens in Metern
  // dazu die Prüfpunkte der Welt (welt.proben, längs/quer in Metern): sonst kann welt.frei einen Punkt sperren, den der Stoß nicht sieht – der Wagen bliebe dann mit Gas stehen
  function ecken(k, welt) { const fx = sin(k.b), fy = -cos(k.b), qx = cos(k.b), qy = sin(k.b), l = k.L / 2, w = k.B / 2;
    return [[l, w], [l, -w], [-l, w], [-l, -w], ...((welt && welt.proben) || [])].map(([p, q]) => [k.x + fx * p + qx * q, k.y + fy * p + qy * q]); }
  // Wand an einer Ecke: Richtung aus freien Proben ringsum, Tiefe bis zum ersten freien Punkt
  function wand(welt, X, Y) {
    let nx = 0, ny = 0;
    for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8; if (welt.punktFrei(X + cos(t) * .7, Y + sin(t) * .7)) { nx += cos(t); ny += sin(t); } }
    const l = hypot(nx, ny); if (l < .5) return null; nx /= l; ny /= l;
    let dd = .05; while (dd < 1.5 && !welt.punktFrei(X + nx * dd, Y + ny * dd)) dd += .05;
    return { d: dd, nx, ny };
  }
  // Stoß an Wänden (wie Fassung 3: je Ecke herausschieben, Rückprall 0,35 über Masse und Drehträgheit), jetzt in Metern und Kilogramm
  function stoss(k, welt) {
    const m = k.d.masse, I = m * (k.L * k.L + k.B * k.B) / 12 * (k.d.traegheit || 1.2); let hits = 0;
    for (const [px, py] of ecken(k, welt)) {
      if (welt.punktFrei(px, py)) continue;
      const bw = wand(welt, px, py); if (!bw) continue;
      k.x += bw.nx * (bw.d + .01); k.y += bw.ny * (bw.d + .01);
      const rx = px - k.x, ry = py - k.y, vx = k.vx - k.r * ry, vy = k.vy + k.r * rx, vn = vx * bw.nx + vy * bw.ny;
      if (vn < 0) {
        const rn = rx * bw.ny - ry * bw.nx, j = -(1.35) * vn / (1 / m + rn * rn / I);
        k.vx += j * bw.nx / m; k.vy += j * bw.ny / m; k.r += clamp(rn * j / I, -9, 9) * .45;
        k.vx *= .985; k.vy *= .985; k.stoss = max(k.stoss, -vn); k.stoesse++;
      }
      if (++hits > 8) break;
    }
  }
  // Lenker: fester Teilschritt 1/120 s mit Rest, Eingabe wirkt im selben Bild; ein = { gas, brems, lenk, hand, gang } oder Funktion der Spielzeit (für Tests)
  class Lenker {
    constructor(k) { this.k = k; this.rest = 0; this.t = 0; this.n = 0; this.vorher = { x: k.x, y: k.y, b: k.b }; }
    vorlauf(dt, ein, welt) {
      this.rest += min(dt, .25); let n = 0;
      while (this.rest >= SCHRITT - 1e-9) {
        const e = typeof ein === 'function' ? ein(this.t) : ein; this.vorher = { x: this.k.x, y: this.k.y, b: this.k.b };
        teilSchritt(this.k, e, SCHRITT, welt);
        this.rest -= SCHRITT; this.t = ++this.n * SCHRITT; if (++n >= 60) { this.rest = 0; break; }   // Spielzeit aus dem Zähler, nicht aufaddiert
      }
      return this.rest / SCHRITT;
    }
    lage() { const a = this.rest / SCHRITT, v = this.vorher, k = this.k; let db = k.b - v.b; db = atan2(sin(db), cos(db));
      return { x: v.x + (k.x - v.x) * a, y: v.y + (k.y - v.y) * a, b: v.b + db * a }; }
  }
  const api = { KACHEL, SCHRITT, WAGEN, GAENGE, GANG_ANTEIL, neuesAuto, setze, setzeTempo, laengs, seit, schalte, automatik, gangSpitze, teilSchritt, Lenker };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Fahren: api });
})(typeof window !== 'undefined' ? window : globalThis);
