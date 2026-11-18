// THE BLOCK – Fahren Karte 3 (Auftrag 2026-11-18-1155, Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 6).
// Ein Wagen mit Vorder- und Hinterachse im festen Spielschritt (1/30 s, je 4 Teilschritte). Vorbild GTA 3 (re3-studie.md Abschnitte 6 und 28):
// Haftung je Achse, Handbremse nimmt hinten Haftung, Untersteuern bei zu viel Lenkung im Tempo. Kein Schaden.
// Koordinaten wie im Motor: x nach rechts, y = Welt-z nach unten; Richtung b: vorwärts (sin b, −cos b), rechts (cos b, sin b); b wächst = Drehung nach rechts.
// Die Welt kommt von außen: welt.frei(x, y, b) – steht der ganze Wagen so frei?; welt.punktFrei(x, y) – ist ein Punkt frei? (für die Wand-Richtung beim Stoß)
(function (wurzel) {
  'use strict';
  const KLEINWAGEN = { name: 'Kleinwagen', L: 3.6, B: 1.5, H: 1.44, radstand: 2.4, beschl: 3.3, spitze: 41, rueck: 2.4, rueckSpitze: 6, bremse: 7.0,
    roll: 0.045, rollFest: 0.7, hand: 3.5, lenkMax: 0.52, haftV: 8, haftH: 9 };   // eigene Wahl, Kleinwagen 1996 ohne Quelle (Bauzettel Abschnitt 6)
  const SCHRITT = 1 / 30, TEILE = 4;

  function neuesAuto(w, x, y, b) { return { werte: w, L: w.L, B: w.B, H: w.H, x, y, b, vx: 0, vy: 0, w: 0, lenk: 0, stoss: 0, stoesse: 0 }; }
  const vor = b => [Math.sin(b), -Math.cos(b)], quer = b => [Math.cos(b), Math.sin(b)];
  function laengs(k) { const f = vor(k.b); return k.vx * f[0] + k.vy * f[1]; }
  function seit(k) { const r = quer(k.b); return k.vx * r[0] + k.vy * r[1]; }
  const kreuz = (a, b) => a[0] * b[1] - a[1] * b[0];

  // Wand-Richtung an einem Berührpunkt: Summe der freien Richtungen ringsum (gerade Wand → senkrecht von ihr weg)
  function wandRichtung(welt, cx, cy, ersatz) {
    let nx = 0, ny = 0;
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, px = cx + Math.cos(a) * 0.7, py = cy + Math.sin(a) * 0.7; if (welt.punktFrei(px, py)) { nx += Math.cos(a); ny += Math.sin(a); } }
    const l = Math.hypot(nx, ny); return l > 0.5 ? [nx / l, ny / l] : ersatz;
  }
  // Punkte am Rand des Wagens (Ecken, Mitten der Seiten) – der erste belegte ist die Stoßstelle
  function randPunkte(k, x, y, b) { const f = vor(b), r = quer(b), P = [];
    for (const l of [-0.48, 0, 0.48]) for (const q of [-0.45, 0, 0.45]) if (l || q) P.push([x + f[0] * k.L * l + r[0] * k.B * q, y + f[1] * k.L * l + r[1] * k.B * q]); return P; }

  function teilSchritt(k, e, h, welt) {
    const W = k.werte, f = vor(k.b), r = quer(k.b); let vl = k.vx * f[0] + k.vy * f[1], vq = k.vx * r[0] + k.vy * r[1];
    const gas = Math.max(-1, Math.min(1, e.gas || 0)), hand = !!e.hand;
    // längs: Gas, Bremse, rückwärts, Rollen, Handbremse
    if (gas > 0) { if (vl < -0.3) vl = Math.min(0, vl + W.bremse * gas * h); else vl += W.beschl * gas * (1 - Math.max(0, vl) / W.spitze) * h; }
    else if (gas < 0) { if (vl > 0.3) vl = Math.max(0, vl + W.bremse * gas * h); else vl = Math.max(-W.rueckSpitze, vl + W.rueck * gas * h); }
    vl -= vl * W.roll * h; if (!gas) vl -= Math.sign(vl) * Math.min(Math.abs(vl), W.rollFest * h);
    if (hand) vl -= Math.sign(vl) * Math.min(Math.abs(vl), W.hand * h);
    vl = Math.max(-W.rueckSpitze, Math.min(W.spitze, vl));
    // Lenkung: Einschlag nimmt mit dem Tempo ab; Soll-Drehung, begrenzt durch die Haftung vorn (Untersteuern)
    const ziel = Math.max(-1, Math.min(1, e.lenk || 0)) * W.lenkMax / (1 + Math.abs(vl) * 0.06);
    k.lenk += (ziel - k.lenk) * Math.min(1, h * 7);
    let wSoll = vl / W.radstand * Math.tan(k.lenk);
    if (Math.abs(vl) > 0.5) { const wm = W.haftV / Math.abs(vl); wSoll = Math.max(-wm, Math.min(wm, wSoll)); }
    // Handbremse: hinten ohne Haftung dreht der Wagen mit dem ganzen Schwung ein (nicht nur dem Anteil nach vorn, der beim Eindrehen schwindet) – das Heck kommt
    // Drehsinn beim Ziehen festhalten: dreht der Wagen über 90°, kippt das Vorzeichen von vl, die Drehung soll aber weiterlaufen
    if (hand) { if (k.hr === undefined) k.hr = Math.sign(vl) || 1; wSoll = k.hr * Math.hypot(k.vx, k.vy) / W.radstand * Math.tan(k.lenk) * 1.7; } else k.hr = undefined;
    k.w += (wSoll - k.w) * Math.min(1, h * (hand ? 5 : 10));
    // quer: die Querreibung zieht die Geschwindigkeit in Fahrtrichtung (mit Handbremse nur ein Viertel)
    const haft = hand ? W.haftH * 0.25 : W.haftH; vq -= Math.sign(vq) * Math.min(Math.abs(vq), haft * h);
    k.vx = f[0] * vl + r[0] * vq; k.vy = f[1] * vl + r[1] * vq;
    // Drehen (nur wenn die neue Lage frei ist)
    const nb = k.b + k.w * h; if (welt.frei(k.x, k.y, nb)) k.b = nb; else k.w *= -0.3;
    // Bewegen; bei Berührung Stoß an der Wand-Richtung
    const nx = k.x + k.vx * h, ny = k.y + k.vy * h;
    if (welt.frei(nx, ny, k.b)) { k.x = nx; k.y = ny; return; }
    const P = randPunkte(k, nx, ny, k.b).filter(p => !welt.punktFrei(p[0], p[1]));
    const c = P.length ? [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length] : [nx, ny];
    const v0 = Math.hypot(k.vx, k.vy) || 1, n = wandRichtung(welt, c[0], c[1], [-k.vx / v0, -k.vy / v0]);
    const vn = k.vx * n[0] + k.vy * n[1];
    if (vn < 0) {
      const tx = k.vx - vn * n[0], ty = k.vy - vn * n[1];                 // längs der Wand bleiben 85 %, in die Wand prallen 20 % zurück
      const dvx = (tx * 0.85 - 0.2 * vn * n[0]) - k.vx, dvy = (ty * 0.85 - 0.2 * vn * n[1]) - k.vy;
      k.vx += dvx; k.vy += dvy; k.stoss = -vn; k.stoesse++;
      const I = (k.L * k.L + k.B * k.B) / 12; k.w += kreuz([c[0] - k.x, c[1] - k.y], [dvx, dvy]) / I * 0.5;   // Drehung nach der Stoßstelle
      // streifen (Winkel zur Wand unter 40°): der Wagen schwenkt zur Wand parallel ein, in Richtung des Schwungs längs der Wand
      const vt = Math.hypot(tx, ty), fv = vor(k.b), ein_ = -(fv[0] * n[0] + fv[1] * n[1]);
      if (vt > 1 && ein_ > 0 && ein_ < 0.64) { let d = Math.atan2(tx, -ty) - k.b; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < Math.PI / 2) k.w += d * 4; }
    }
    const mx = k.x + k.vx * h, my = k.y + k.vy * h; if (welt.frei(mx, my, k.b)) { k.x = mx; k.y = my; }
  }

  // Lenker: fester Schritt mit Rest; ein = Eingabe {gas, lenk, hand} oder Funktion der Spielzeit (für Tests)
  class Lenker {
    constructor(k) { this.k = k; this.rest = 0; this.t = 0; this.vorher = { x: k.x, y: k.y, b: k.b }; }
    vorlauf(dt, ein, welt) {
      this.rest += Math.min(dt, 0.25); let n = 0;
      while (this.rest >= SCHRITT - 1e-9) {
        const e = typeof ein === 'function' ? ein(this.t) : ein; this.vorher = { x: this.k.x, y: this.k.y, b: this.k.b };
        for (let i = 0; i < TEILE; i++) teilSchritt(this.k, e, SCHRITT / TEILE, welt);
        this.rest -= SCHRITT; this.t += SCHRITT; if (++n >= 8) { this.rest = 0; break; }
      }
      return this.rest / SCHRITT;
    }
    // Lage zum Zeichnen, zwischen den letzten zwei Schritten gemischt
    lage() { const a = this.rest / SCHRITT, v = this.vorher, k = this.k; let db = k.b - v.b; db = Math.atan2(Math.sin(db), Math.cos(db));
      return { x: v.x + (k.x - v.x) * a, y: v.y + (k.y - v.y) * a, b: v.b + db * a }; }
  }
  const api = { KLEINWAGEN, SCHRITT, neuesAuto, laengs, seit, teilSchritt, Lenker };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Fahren: api });
})(typeof window !== 'undefined' ? window : globalThis);
