// THE BLOCK – Fahren Karte 3, Fassung 6 (Auftrag 2026-11-18-2018; Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 13). Fassung 5: Auftrag 2026-11-18-1544, Abschnitte 10 und 11.
// Fassung 6 (Wünsche 20:18: Drift nur über die Handbremse, halten können, Gegenlenk-Hilfe mittel, Dreher ohne Gegenlenken bleibt, Lenkung nach der PDF 35° → 12°):
// Gegenlenken immer bis zum vollen Einschlag, Gegenlenk-Hilfe (Vorderräder richten sich ein Stück zur Fahrtrichtung aus), Heck rutscht gutmütig (Reifenkurve hinten flacher),
// Gierdämpfung erst über rund 45° Driftwinkel; Fahrwerte für alle 17 Wagen des alten Spiels (Grundgerüst, eigene Wahl). Vorbild: PDF des Projektinhabers „Stadtverkehr – Fahrphysik“ Abschnitte 1, 3.4, 4, 5.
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
  // Grundgerüst (Fassung 6, Wunsch 20:18 „Gleich Grundgerüst für alle“): Grundwerte, je Wagen nur die Abweichungen. Namen und Rangfolge der Spitze aus dem alten Spiel
  // (daten/erfahrung-altes-spiel.json → tabellen.CARS), Zahlen eigene Wahl in echten Einheiten, kippbar. Gefahren wird im Spiel bisher nur die Rostlaube.
  // lenk_grad: Einschlag bis 30 km/h, lenk_schnell: bei 150 km/h (PDF 35° → 12°); gegenhilfe: Anteil des Driftwinkels, um den sich die Vorderräder von selbst ausrichten (Lenkung los oder gegen; „mittel“ = 0,15 zusammen mit gegen_halt und vollem Gegenlenken);
  // gier: Gierdämpfung (1/s) über 45° Driftwinkel; form_*: Formfaktor der Reifenkurve (kleiner = fällt nach der Spitze weniger ab; form_drift hinten nur im Drift-Zustand und mit Handbremse); zug: Faktor auf den Anzug je Gang;
  // drift_gas: Seitenhalt, den Vollgas einem schon rutschenden Heck nimmt (Drift halten); drift_gier: Dämpfung der Drehung im Drift (1/s);
  // gegen_halt: Anteil von drift_gas, den volles Gegenlenken zurücknimmt; drift_verlust: zusätzliche Verzögerung im Drift (m/s² bei 45°);
  // Fassung 7: lenk_rate Lenkgeschwindigkeit (1/s); quer Faktor auf die Seitenhaftung beider Achsen; drift_quer dazu hinten im Drift; nase Zug der Fahrtrichtung zur Nase im Drift (rad/s bei 45 km/h, wächst mit dem Tempo bis nase_max-fach); drift_erhalt Anteil der bremsenden Reifenkraft, der im Drift wegfällt; gegen_gier Dämpfung der Drehung beim Gegenlenken im Drift (1/s);
  // drift_lenk: wie schnell die Drehrate im Drift dem Ziel aus der Taste folgt (1/s); drift_r_min: Kreis bei eingelenkt (m); drift_zurueck: Anteil der Drehrate beim Gegenlenken; grip_lenk: Zug der Drehrate zur geometrischen Drehrate außerhalb des Drifts (1/s, Fassung 8).
  // asr: Anteil der Haftung hinten, den der Antrieb außerhalb des Drifts höchstens nutzt (Antriebsschlupfregelung, Fassung 6b).
  const GRUND = { masse: 1200, laenge: 4.4, breite: 1.75, radstand: 2.6, last_vorn: .55, schwerpunkt: .55, spitze_kmh: 150, bremse: 8.6, lenk_grad: 35, lenk_schnell: 27,
    haftung: 1.0, haftung_hinten: 1.1, handbremse_laengs: .75, handbremse_quer: 0, antrieb: 'hinten', luft: .3, rollen: .015, steif_vorn: 9, steif_hinten: 14,
    hoehe: 1.44, lenk_rate: 25, quer: 1.3, drift_quer: .7, nase: .9, drift_erhalt: .8, gegen_gier: 0, drift_lenk: 0, drift_r_min: 6.5, drift_zurueck: 1, grip_lenk: 0, grip_g: 2, form_vorn: 1.6, form_hinten: 1.6, form_drift: 1.2, gegenhilfe: .45, gier: 3, zug: 1, drift_gas: 1, drift_gier: 1.5, gegen_halt: .3, drift_verlust: 0, asr: .85 };   /* Drift-Werte aus Suchläufen gegen test/k3-drift.cjs und test/k3-fahren.cjs (Fassung 6: 18.11., 20:45–21:15; Fassung 7: 21:40–22:20) */
  const W = (name, o) => Object.assign({ name }, GRUND, o);
  const WAGEN = {
    klammer: W('Rostlaube', { masse: 850, laenge: 3.6, breite: 1.5, radstand: 2.4, last_vorn: .56, spitze_kmh: 120 }),
    kritz: W('Kiste', { masse: 1150, laenge: 4.3, breite: 1.7, radstand: 2.55, last_vorn: .6, spitze_kmh: 152, antrieb: 'vorn', zug: 1.2 }),
    limo: W('Dicker Schlitten', { hoehe: 1.45, masse: 1750, laenge: 5.3, breite: 1.85, radstand: 3.1, spitze_kmh: 172, bremse: 8.1, zug: 1.2, steif_hinten: 13 }),
    sport: W('Turbo GT', { hoehe: 1.25, quer: 1.7, nase: 1.25, nase_max: 1.1, drift_quer: .45, drift_gier: .75,   /* Fassung 7: abgestimmt gegen test/k3-drift.cjs --wagen sport (Auftrag 2026-11-18-2128-fahren) */
     
      masse: 1250, laenge: 4.4, breite: 1.8, radstand: 2.5, last_vorn: .5, schwerpunkt: .48, spitze_kmh: 230, bremse: 9.5, zug: 1.8, haftung: 1.1, haftung_hinten: 1.2 }),
    van: W('Boombox Van', { hoehe: 2.0, masse: 1900, laenge: 4.9, breite: 1.9, radstand: 2.9, schwerpunkt: .75, spitze_kmh: 130, bremse: 7.2, zug: 1.05, haftung: .95, haftung_hinten: 1.05 }),
    taxi: W('Nachttaxi', { masse: 1350, laenge: 4.6, breite: 1.75, radstand: 2.8, spitze_kmh: 170, zug: 1.4 }),
    bus: W('Linie 9', { hoehe: 3.0, masse: 10500, laenge: 11.5, breite: 2.5, radstand: 6, last_vorn: .45, schwerpunkt: 1.1, spitze_kmh: 100, bremse: 6.2, lenk_grad: 30, lenk_schnell: 10, zug: .6, haftung: .9, haftung_hinten: 1.0 }),
    truck: W('Betonlaster', { hoehe: 3.2, masse: 12000, laenge: 9, breite: 2.5, radstand: 4.8, last_vorn: .45, schwerpunkt: 1.3, spitze_kmh: 95, bremse: 5.8, lenk_grad: 30, lenk_schnell: 10, zug: .6, haftung: .9, haftung_hinten: 1.0 }),
    moped: W('Mofa', { hoehe: 1.3, masse: 210,   /* mit Fahrer */ laenge: 1.8, breite: .7, radstand: 1.25, last_vorn: .45, schwerpunkt: .7, spitze_kmh: 155, bremse: 9, zug: 1.8, gegenhilfe: .6 }),   /* zweirädrig – eigenes Modell fehlt noch, fährt vorerst wie ein Wagen; Masse mit Fahrer */
    eis: W('Eiswagen', { hoehe: 2.4, masse: 1700, laenge: 5, breite: 2, radstand: 3, schwerpunkt: .8, spitze_kmh: 120, bremse: 7.2, zug: .95, haftung: .95, haftung_hinten: 1.05 }),
    sani: W('Krankenwagen', { hoehe: 2.3, masse: 2100, laenge: 5.4, breite: 2, radstand: 3.3, schwerpunkt: .8, spitze_kmh: 168, bremse: 8.1, zug: 1.4, haftung: .95, haftung_hinten: 1.05 }),
    cop: W('Streifenwagen', { masse: 1400, laenge: 4.6, breite: 1.75, radstand: 2.7, spitze_kmh: 150, bremse: 9.5, zug: 1.2, haftung: 1.05, haftung_hinten: 1.15 }),
    panzer: W('Räumpanzer', { hoehe: 2.4, masse: 20000, laenge: 6.5, breite: 3, radstand: 4, last_vorn: .5, schwerpunkt: 1.2, spitze_kmh: 70, bremse: 7.6, lenk_grad: 30, lenk_schnell: 14, zug: .6, haftung: 1.3, haftung_hinten: 1.4 }),
    kuli: W('Kings Coupé', { masse: 1300, laenge: 4.7, breite: 1.8, radstand: 2.7, spitze_kmh: 195, bremse: 9, zug: 1.8, haftung: 1.05, haftung_hinten: 1.12 }),
    filz: W('Yard Pickup', { hoehe: 1.8, masse: 1600, laenge: 5, breite: 1.9, radstand: 3, schwerpunkt: .7, spitze_kmh: 165, bremse: 8.1, zug: 1.4, haftung: .95, haftung_hinten: 1.0 }),
    leucht: W('Bomber Buggy', { masse: 900, laenge: 4, breite: 1.8, radstand: 2.5, last_vorn: .45, spitze_kmh: 205, zug: 1.8, haftung: 1.0, haftung_hinten: 1.05 }),
    crew: W('Crew-Schlitten', { masse: 1450, laenge: 4.9, breite: 1.85, radstand: 2.85, spitze_kmh: 200, bremse: 9.5, zug: 1.8, haftung: 1.05, haftung_hinten: 1.12 }),
  };
  const GAENGE = { 1: 1, 2: 1, 3: 1, 4: 1, R: 1 };
  function vtop(d) { return d.spitze_kmh / 3.6; }
  function gangSpitze(d, g) { return vtop(d) * (GANG_ANTEIL[g] || 1); }

  function neuesAuto(d, x, y, b, L, B) {
    const k = { d, L: L || d.laenge, B: B || d.breite, x, y, b, vx: 0, vy: 0, r: 0, stoss: 0, stoesse: 0, auto: false,
      steer: 0, gear: 1, gas: 0, brk: 0, hb: false, drift: false, nick: 0, nickV: 0, roll: 0, rollV: 0, ax: 0, ay: 0,
      c: { d: { top: vtop(d) / KACHEL, mass: d.masse / 1000 }, gear: 1, thr: 0, steer: 0, slip: 0, z: 0, x: 0, y: 0, a: 0, vx: 0, vy: 0, av: 0, pitch: 0, roll: 0, rutscht: false, rutschte: false, hb: false, gangAnteil: GANG_ANTEIL[1] } };
    aussen(k); return k;
  }
  // k.c: Sicht für Ego, Armaturen, Ton und Spuren (Kacheln wie im alten Spiel)
  function aussen(k) { const c = k.c; c.x = k.x / KACHEL; c.y = k.y / KACHEL; c.a = k.b - Math.PI / 2; c.vx = k.vx / KACHEL; c.vy = k.vy / KACHEL; c.av = k.r;
    c.gear = k.gear; c.thr = k.gear === 'R' ? -k.gas : k.gas; c.steer = k.steer; c.slip = abs(seit(k)) / KACHEL; c.pitch = k.nick; c.roll = k.roll; c.hb = k.hb; c.gangAnteil = GANG_ANTEIL[k.gear]; c.auto = k.auto; }
  function setze(k, x, y, b) { Object.assign(k, { x, y, b, vx: 0, vy: 0, r: 0, steer: 0, drift: false, nick: 0, nickV: 0, roll: 0, rollV: 0, ax: 0, ay: 0 }); aussen(k); }
  function setzeTempo(k, vx, vy) { k.vx = vx; k.vy = vy; aussen(k); }
  function laengs(k) { return k.vx * sin(k.b) - k.vy * cos(k.b); }
  function seit(k) { return k.vx * cos(k.b) + k.vy * sin(k.b); }
  function schalte(k, g) { if (GAENGE[g]) { k.gear = g; aussen(k); } }
  function automatik(k, an) { if (an !== undefined) k.auto = !!an; aussen(k); return k.auto; }

  // Reifen: Seitenkraft aus dem Schräglaufwinkel, gesättigt bei Haftung × Last (vereinfachte Formel nach Pacejka, Spitze bei rund 9°)
  // Fassung 6: Formfaktor je Achse (PDF 3.4, C): hinten 1,3 – die Kurve steigt flacher und fällt nach der Spitze nur auf rund 0,89 (Fassung 5: 1,6 → 0,65 bei 80°), damit das Heck im Drift steuerbar bleibt
  const reifen = (alpha, grenze, steif, form = 1.6) => -grenze * sin(form * atan(steif * alpha));
  // Einschlag der Vorderräder (rad): einlenken nach der PDF – lenk_grad bis 30 km/h, linear auf lenk_schnell bei 150 km/h; gegenlenken (Lenkung zur Seite, in die der Wagen rutscht)
  // im Drift bis zum vollen Einschlag; dazu die Gegenlenk-Hilfe: Vorderräder richten sich um gegenhilfe × (Driftwinkel − 2°) zur Fahrtrichtung aus (erst ab 3–7 m/s; Lenkung los oder gegen)
  function einschlag(k, d, u) {
    const voll = d.lenk_grad * Math.PI / 180, kmh = abs(u) * 3.6, grenze = lerp(d.lenk_grad, d.lenk_schnell || d.lenk_grad, clamp((kmh - 30) / 120, 0, 1)) * Math.PI / 180;
    const w = seit(k), bt = atan2(w, max(abs(u), .5)), sp = hypot(u, w), gegen = k.steer * bt > 0;
    const lim = gegen ? lerp(grenze, voll, clamp((abs(bt) - .05) / .17, 0, 1)) : grenze;
    const hilfe = k.hb || k.steer * bt < -.001 ? 0 : (d.gegenhilfe || 0) * sign(bt) * max(0, abs(bt) - .035) * clamp((sp - 3) / 4, 0, 1);   /* nicht bei Handbremse und nicht beim Einlenken in die Kurve: wer nicht gegenlenkt, dreht sich (Wunsch 6) */
    return clamp(k.steer * lim + hilfe, -voll, voll);
  }

  function teilSchritt(k, e, h, welt) {
    const d = k.d, vor = { x: k.x, y: k.y, b: k.b, vx: k.vx, vy: k.vy, r: k.r };
    if (e.gang !== undefined) schalte(k, e.gang);
    k.gas = e.gas || 0; k.brk = e.brems || 0; k.hb = !!e.hand;
    k.steer += ((e.lenk || 0) - k.steer) * min(1, h * (k.d.lenk_rate || 10));   /* Fassung 7: Lenkgeschwindigkeit je Wagen (Wunsch 21:20 „zu schwerfällig“) */
    const surf = welt.boden ? welt.boden(k.x, k.y) : 1;
    const m = d.masse, L = d.radstand, a = L * (1 - d.last_vorn), bb = L * d.last_vorn, I = m * (k.L * k.L + k.B * k.B) / 12 * (d.traegheit || 1.2);
    const fx = sin(k.b), fy = -cos(k.b), qx = cos(k.b), qy = sin(k.b);
    let u = k.vx * fx + k.vy * fy, w = k.vx * qx + k.vy * qy;
    const sp = hypot(u, w);
    // Fassung 6 – Drift-Zustand: beginnt nur mit der Handbremse (Wunsch 1: „Nur Handbremse“) ab 10° Driftwinkel und 15 km/h; endet unter 5° oder unter 10 km/h.
    // Nur im Drift-Zustand halten Gas (drift_gas) und Dämpfung (drift_gier) den Drift – aus dem normalen Fahren heraus bricht das Heck mit Gas nicht aus.
    { const bt = abs(atan2(w, max(abs(u), .5))); if (k.hb && bt > .175 && sp > 4.2) k.drift = true; else if (bt < .087 || sp < 2.8) k.drift = false; }
    // Automatik: hoch bei 92 % der Gangspitze, runter unter 50 % der Spitze des Gangs darunter (R bleibt von Hand)
    if (k.auto && k.gear !== 'R') { const g = +k.gear;
      if (g < 4 && u > gangSpitze(d, g) * .92 && k.gas > 0) k.gear = g + 1; else if (g > 1 && u < gangSpitze(d, g - 1) * .5) k.gear = g - 1; }
    // Last je Achse mit Gewichtsverlagerung (über die Federung geglättet)
    const mu = d.haftung * surf, muR = mu * (d.haftung_hinten || 1);
    const fzF = max(.15 * m * G, m * G * d.last_vorn - m * k.ax * d.schwerpunkt / L), fzR = max(.15 * m * G, m * G * (1 - d.last_vorn) + m * k.ax * d.schwerpunkt / L);
    // Lenkeinschlag: einschlag() oben (Fassung 6)
    const delta = einschlag(k, d, u);
    // Antrieb: Gang zieht bis 70 % seiner Spitze voll, dann weniger bis 0 an der Spitze
    const gs = gangSpitze(d, k.gear), rueck = k.gear === 'R';
    let antrieb = 0;
    if (k.gas > 0) { const v = rueck ? -u : u; const auslauf = clamp((gs - v) / (.3 * gs), 0, 1); antrieb = (rueck ? -1 : 1) * k.gas * GANG_ZUG[k.gear] * (d.zug || 1) * m * (v < 0 ? 1 : auslauf); }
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
    { const wv = w + a * k.r, vn = -u * sin(delta) + wv * cos(delta), vl = u * cos(delta) + wv * sin(delta), alpha = atan2(vn, max(abs(vl), 1.5)), fyw = reifen(alpha, mu * fzF * (d.quer || 1), d.steif_vorn, d.form_vorn);
      Fx += bF * cos(delta) - fyw * sin(delta); Fy += bF * sin(delta) + fyw * cos(delta); Mz += a * (bF * sin(delta) + fyw * cos(delta));
      if (abs(alpha) > .25 && sp > 4) rutscht = true; }
    // hinten: gesperrt (Handbremse) – Gleitreibung gegen die Bewegung des Radaufstands; sonst Antrieb und Seitenkraft im Reibkreis
    { const vrx = u, vry = w - bb * k.r, vr = hypot(vrx, vry);
      /* Handbremse: bremst hinten mit 60 % der Haftung und lässt 60 % Seitenhaftung (ganz gesperrt drehte sich der Wagen aus 50 km/h über 180°, Bauzettel Abschnitt 11) */
      if (k.hb && vr > .3) { const grenze = muR * fzR, zx = -sgn * grenze * d.handbremse_laengs, alpha = atan2(w - bb * k.r, ue), fyw = reifen(alpha, grenze * d.handbremse_quer * (d.quer || 1), d.steif_hinten, d.form_drift || d.form_hinten);
        Fx += zx; Fy += fyw; Mz += -bb * fyw; if (abs(u) > 3) rutscht = true; }
      else { const grenze = muR * fzR, roh = d.antrieb === 'hinten' ? antrieb : 0;
        /* Fassung 6b – sanfte Antriebsschlupfregelung (PDF 4: „sanftes ESP“): außerhalb des Drifts höchstens asr × Haftung als Zug, damit starke Wagen nicht ohne Handbremse ausbrechen (Wunsch 20:18 „Nur Handbremse“) */
        const zug = (k.drift ? roh : clamp(roh, -(d.asr || 1) * grenze, (d.asr || 1) * grenze)) + bR, zx = clamp(zug, -grenze, grenze);
        const alpha = atan2(w - bb * k.r, ue);
        /* Fassung 6 – Drift halten: rutscht das Heck schon (Schräglauf hinten über 6°, ab 15° voll) und liegt Gas an, nimmt das Gas dem Heck bis drift_gas Seitenhalt.
           Aus dem Haften heraus wirkt das nicht (Schräglauf klein) – ausbrechen nur mit der Handbremse (Wunsch 1); Gas weg → das Heck greift wieder (Abfangen). Gegenlenken gibt dem Heck einen Teil (gegen_halt) zurück: voll gegenlenken nimmt Winkel heraus. */
        const gegen = clamp(k.steer * sign(w), 0, 1), halt = !k.drift ? 1 : 1 - (d.drift_gas || 0) * k.gas * (1 - (d.gegen_halt || 0) * gegen) * clamp((abs(alpha) - .1) / .16, 0, 1) * clamp((sp - 5) / 3, 0, 1);
        const rest = sqrt(max(0, grenze * grenze - zx * zx)) * halt * (d.quer || 1) * (k.drift ? d.drift_quer || 1 : 1), fyw = reifen(alpha, max(rest, .05 * grenze), d.steif_hinten, k.drift ? d.form_drift || d.form_hinten : d.form_hinten);
        Fx += zx; Fy += fyw; Mz += -bb * fyw; if (abs(alpha) > .2 && sp > 4) rutscht = true; if (abs(zug) > grenze * 1.02 && k.gas > .9 && abs(u) < 6) rutscht = true; } }
    if (d.antrieb !== 'hinten') Fx += clamp(antrieb, -mu * fzF, mu * fzF);
    Fx += motor;
    // Fassung 6 – Tempoverlust im Drift (Wunsch 3 „etwas“): im Drift-Zustand bremst der Wagen zusätzlich mit drift_verlust m/s² bei 45° Driftwinkel (mit dem Winkel wachsend)
    if (k.drift && sp > 1) { const bt = abs(atan2(w, max(abs(u), .5))), ab = (d.drift_verlust || 0) * m * min(1.4, sin(bt) / .707) / sp; Fx -= ab * u; Fy -= ab * w; }
    // Fassung 7 – Tempo im Drift „kaum“ (Wunsch 21:25): im Drift-Zustand fällt der Anteil drift_erhalt der Reifenkraft weg, die gegen die Fahrtrichtung bremst (nicht beim Bremsen mit S)
    if (k.drift && d.drift_erhalt && !k.brk && sp > 1) { const ex = u / sp, ey = w / sp, fl = Fx * ex + Fy * ey; if (fl < 0) { Fx -= d.drift_erhalt * fl * ex; Fy -= d.drift_erhalt * fl * ey; } }
    // Luft und Rollen gegen die Fahrt
    if (sp > .01) { const wid = (d.luft * sp * sp + d.rollen * m * G * min(1, sp)) / sp; Fx -= wid * u; Fy -= wid * w; }
    // Schritt (Welt), dann Drehung
    // Gierdämpfung (PDF 5, Stabilitäts-Assistent) erst über 45° Driftwinkel, voll ab 70°: fängt den Dreher nicht ab, macht ihn aber langsamer und lässt den Drift darunter frei
    // Fassung 6 – Drehung im Drift dämpfen (PDF 1: „Trägheitsmoment um die Hochachse dämpfen“): ab 8° Driftwinkel, voll ab 25°, damit Gegenlenken rechtzeitig wirkt (vorher bis 120°/s)
    { const bt = abs(atan2(w, max(abs(u), .5))), an = clamp((bt - .785) / .436, 0, 1), dr = clamp((bt - .14) / .3, 0, 1);
      const gg = k.drift && k.steer * k.r < 0 ? (d.gegen_gier || 0) * min(1, abs(k.steer)) : 0;   /* Fassung 7: Gegenlenken (Lenkung gegen die Drehung) bremst die Drehung im Drift – so fängt man den Wagen nach der Ecke */
      if (!k.hb) Mz -= I * ((d.gier || 0) * an + (k.drift ? d.drift_gier || 0 : 0) * dr + gg) * k.r;
      // Fassung 7 – Drift-Lenkung (Arcade-Anteil, Wunsch 21:22 „es darf unrealistischer sein, aber muss gut zu kontrollieren sein“): im Drift-Zustand folgt die Drehrate mit drift_lenk (1/s)
      // einem Ziel aus der Taste: einlenken → Kreis drift_r_min, los → keine Drehung (der Wagen fährt in Richtung der Nase weiter), gegenlenken → Nase dreht mit drift_zurueck zurück
      // Fassung 8 – direkteres Eindrehen außerhalb des Drifts (Wunsch 22:10 „lenkung … arcadiger“): die Drehrate zieht mit grip_lenk (1/s) zur Drehrate, die der Einschlag geometrisch vorgibt
      if (!k.drift && !k.hb && d.grip_lenk && sp > 3) { const gr = (d.grip_g || 2) * G / sp, rk = clamp(u * Math.tan(delta) / L, -gr, gr); Mz += I * d.grip_lenk * (rk - k.r); }   /* höchstens grip_g × g quer */
      if (k.drift && !k.hb && d.drift_lenk && sp > 2) { const dreh = -sign(atan2(w, max(abs(u), .5))) || sign(k.r), ein = k.steer * dreh;
        const ziel = dreh * sp / (d.drift_r_min || 6.5) * clamp(ein, -(d.drift_zurueck || 1), 1);   /* dreht nur, solange gelenkt wird: los → hört auf zu drehen, gegen → Nase dreht zurück zur Fahrtrichtung */
        Mz += I * d.drift_lenk * (ziel - k.r); } }
    k.vx += (Fx * fx + Fy * qx) / m * h; k.vy += (Fx * fy + Fy * qy) / m * h; k.r += Mz / I * h;
    // Fassung 7 – Arcade-Anteil im Drift (Wunsch 21:22 „beides etwas“): die Fahrtrichtung zieht mit nase rad/s zur Wagennase, ohne Tempo zu verlieren – so wird der Kreis eng
    if (k.drift && d.nase && !k.hb) { const v = hypot(k.vx, k.vy); if (v > 1) { const th = atan2(k.vx, -k.vy); let df = k.b - th; df = atan2(sin(df), cos(df)); const nt = th + sign(df) * min(abs(df), d.nase * clamp(v / 12.5, .6, d.nase_max || 2) * h); k.vx = v * sin(nt); k.vy = -v * cos(nt); } }   /* wächst mit dem Tempo (45 km/h = 1), damit der Kreis bei 75 km/h nicht zu groß wird; nicht bei gezogener Handbremse (Einleiten) */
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
  const api = { KACHEL, SCHRITT, WAGEN, GRUND, GAENGE, GANG_ANTEIL, einschlag, neuesAuto, setze, setzeTempo, laengs, seit, schalte, automatik, gangSpitze, teilSchritt, Lenker };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Fahren: api });
})(typeof window !== 'undefined' ? window : globalThis);
