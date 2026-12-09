// THE BLOCK – P Kampf-Prototyp: Schicht im Spiel (Strang H, Lauf 3, 09.12.2026; Auftrag 2026-12-09-0354-p; Bauzettel docs/plan/bauzettel-kampfprobe-mh.md).
// Nur in der Spielfassung mit MH_H=1 (welt3.py, Block „MH-H P“). ?kampfprobe=0 schaltet alles ab (Vergleich).
// Hängt den Kern K3.Kampfprobe3 an den Motor, ohne welt_motor.html zu ändern: ersetzt nur die globalen Funktionen schritt (Kern mitrechnen), blockiert (Kisten),
// figur (im Gelände zeichnet die Schicht die Spielfigur als Papierpuppe) – außerhalb des Geländes rufen sie unverändert das Original.
// Zeichnet auf einer eigenen Fläche über dem Bild: Figuren als gestellte Papierpuppe in Stop-Motion-Phasen (Bildatlas, 10 Bilder/s), Fadenkreuz, Mündungsfeuer,
// Einschüsse, Aufblitzen; Ton aus Klangerzeugung (WebAudio). Kisten zeichnet der Motor als Kästen (Haken __kpKisten in welt3.py).
// Schaden am Spieler nur über leben.js (__leben().L.schaden), Taten an die Ereignisse der Welt (kampfreaktion.js hört sie). Keine Namen, keine Sprüche.
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search), GEGENPROBE = Q.get('kampfprobe') === 'gegenprobe'; if (Q.get('kampfprobe') === '0' || !window.K3 || !window.K3.Kampfprobe3 || !D.kampfprobe) return;
  const KP = D.kampfprobe, KP3 = window.K3.Kampfprobe3, R_GELAENDE = KP.r || 18, FPS = 10;
  const blockiertAlt = blockiert, figurAlt = figur, schrittAlt = schritt;
  const kisten = KP.kisten;          // [x, z, b, L, B, H]
  const inKiste = (x, z, r, c, hoch) => { const dx = x - c[0], dz = z - c[1], fx = Math.sin(c[2]), fz = -Math.cos(c[2]), l = dx * fx + dz * fz, q = dx * -fz + dz * fx; return Math.abs(l) <= c[3] / 2 + r && Math.abs(q) <= c[4] / 2 + r; };
  const inAuto = (x, z, k) => inKiste(x, z, 0, [k.x, k.z, k.b, k.L, k.B]);
  let aktiv = false, gestartet = false, auto = null;
  // ---------- Welt für den Kern (y = −z) ----------
  const frei = (x, y, r) => { const z = -y; return !blockiert(x, z, r) && !(typeof autoImWeg === 'function' && autoImWeg(x, z, Math.max(r, .31))); };
  function strahl(a, b) {
    const L = Math.hypot(b.x - a.x, b.y - a.y, b.h - a.h); if (L < 1e-6) return Infinity;
    const nahe = karren.filter(k => Math.hypot(k.x - a.x, k.z + a.y) < 40);
    for (let s = 0.1; s <= L; s += 0.1) { const f = s / L, x = a.x + (b.x - a.x) * f, z = -(a.y + (b.y - a.y) * f), h = a.h + (b.h - a.h) * f;
      if (h <= 0.02) return s; if (blockiertAlt(x, z, 0.02)) return s;
      for (const c of kisten) if (h < c[5] && inKiste(x, z, 0, c)) return s;
      for (const k of nahe) if (h < k.H && inAuto(x, z, k)) return s; }
    return Infinity;
  }
  const lebenL = () => { const lb = window.__leben && window.__leben(); return lb && lb.L; };
  const schaden = (b, art, d) => { const L = lebenL(); if (L) L.schaden(b, art, d); };
  const melde = (art, x, y, d) => { const k = window.__k3 && window.__k3(); if (!k || !k.W) return; const w = art === 'schuss' ? 150 : 30;
    k.W.ereignisse.melde(art, { x, y: -y, reichweite: w, dauer: 60, von: 'spieler', daten: d }); };
  const umgebung = kisten.map(c => ({ x: c[0], y: -c[1], art: 'kiste' }));
  const K = new KP3.Kampfprobe({ saat: 1209, ki: true, frei, strahl, schaden, melde, umgebung });
  // ---------- Haken: Kisten zeichnen und blockieren, Spielfigur im Gelände selbst zeichnen, Kern im Spielschritt ----------
  window.__kpKisten = kasten => { if (!aktiv && !gestartet) return; for (const c of kisten) kasten(c[0], bodenY(c[0], c[1]), c[1], c[2], c[3], c[4], c[5], [.58, .47, .34]); };
  blockiert = function (x, z, r, y) { if (gestartet) for (const c of kisten) if (inKiste(x, z, r || 0, c)) return true; return blockiertAlt(x, z, r, y); };
  figur = function (x, z, b) { if (aktiv) return; return figurAlt(x, z, b); };
  function setzeAuto() { if (auto || !KP.auto) return; auto = { x: KP.auto[0], z: KP.auto[1], b: KP.auto[2], v: 0, lenk: 0, L: 4.3, B: 1.7, H: 1.4, f: AFARBE[3], n: 'Auto' }; karren.push(auto); }
  function starte() { gestartet = true; setzeAuto(); K.start({ x: KP.start[0], y: -KP.start[1], blick: KP.start[2] }); einschuesse.length = 0; }
  window.__kampf = () => ({ K, aktiv, gestartet, kisten, auto, mitte: KP.mitte, starte, einschuesse, blitze, wackel, klaenge, kameraStrahl });
  // ---------- Eingaben (nur im Gelände, Fangphase: der Motor bekommt sie dann nicht) ----------
  let linksAb = -1, schwerGetan = false, wackel = 0, wackelAlt = [0, 0], ton = null; const einschuesse = [], blitze = [];
  // im Gelände, nicht im Auto, nicht im Flug, nicht liegend oder gesperrt (leben.js; zweiter Prüfer, Befund 8). Gegenprobe der Prüfung: ?kampfprobe=gegenprobe = überall aktiv
  const imGelaende = () => { const L = lebenL(); if (L && (L.liegt() || L.gesperrt())) return false; return !imAuto && kam.modus !== 3 && (GEGENPROBE || Math.hypot(sp.x - KP.mitte[0], sp.z - KP.mitte[1]) < R_GELAENDE); };
  const richtungWASD = () => { const f = (taste.KeyW ? 1 : 0) - (taste.KeyS ? 1 : 0), r = (taste.KeyD ? 1 : 0) - (taste.KeyA ? 1 : 0); if (!f && !r) return [0, 0];
    const g = kam.gier, fx = Math.sin(g), fz = -Math.cos(g), rx = Math.cos(g), rz = Math.sin(g); return [fx * f + rx * r, -(fz * f + rz * r)]; };
  const EIGEN = ['Space', 'KeyE', 'KeyQ', 'KeyR', 'Digit0'];   // im Gelände gehören diese Tasten der Schicht, auch ihre Wiederholungen (Q/E drehen dort nicht die Kamera; zweiter Prüfer, Befund 4/6)
  addEventListener('keydown', e => {
    if (!aktiv || !EIGEN.includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; tonAn(); let ja = true;
    if (e.code === 'Space') { const d = richtungWASD(); K.ausweichen(d[0], d[1]); }
    else if (e.code === 'KeyE') K.greifen();
    else if (e.code === 'KeyQ') { if (K.sp.deckung) K.deckung(null); else K.deckung(deckungen()); }
    else if (e.code === 'KeyR') K.waffe(K.sp.waffe === 'faust' ? 'pistole' : 'faust');
    else if (e.code === 'Digit0') starte();
    else ja = false;
  }, true);
  addEventListener('mousedown', e => { if (!aktiv) return; tonAn();
    if (e.button === 0) { if (K.sp.waffe === 'pistole') schiessen(); else { linksAb = K.t; schwerGetan = false; } }
    if (e.button === 2) { if (K.sp.waffe === 'pistole') { if (kam.modus !== 0) K.zielen(true); } else K.kontern(); } }, true);   // von oben kein Zielen über die Schulter: Schuss in Blickrichtung der Figur
  addEventListener('mouseup', e => { if (e.button === 0 && linksAb >= 0) { if (aktiv && !schwerGetan) K.leicht(); linksAb = -1; } if (e.button === 2) K.zielen(false); }, true);
  addEventListener('contextmenu', e => { if (aktiv) e.preventDefault(); }, true);
  function deckungen() {       // Deckung: Kisten, Auto (Seite zum Spieler) und Wände (Proben in 8 Richtungen bis 1,2 m)
    const L = [], s = { x: sp.x, z: sp.z };
    for (const c of kisten) { const dx = s.x - c[0], dz = s.z - c[1], d = Math.hypot(dx, dz) || 1, r = Math.max(c[3], c[4]) / 2; L.push({ x: c[0] + dx / d * r, y: -(c[1] + dz / d * r), hoch: c[5] }); }
    for (const k of karren) { if (Math.hypot(k.x - s.x, k.z - s.z) > 4) continue; const dx = s.x - k.x, dz = s.z - k.z, d = Math.hypot(dx, dz) || 1; L.push({ x: k.x + dx / d * k.B / 2, y: -(k.z + dz / d * k.B / 2), hoch: k.H }); }
    for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, fx = Math.sin(w), fz = -Math.cos(w); for (let l = 0.3; l <= 1.2; l += 0.15) if (blockiertAlt(s.x + fx * l, s.z + fz * l, 0.02)) { L.push({ x: s.x + fx * (l - 0.1), y: -(s.z + fz * (l - 0.1)), hoch: 9 }); break; } }
    return L;
  }
  function kameraStrahl() { const cs = Math.cos(kam.neig), r = [Math.sin(kam.gier) * cs, Math.sin(kam.neig), -Math.cos(kam.gier) * cs], g0 = bodenY(sp.x, sp.z);
    const a = { x: eye[0], y: -eye[2], h: eye[1] - g0 }, b = { x: eye[0] + r[0] * 40, y: -(eye[2] + r[2] * 40), h: eye[1] - g0 + r[1] * 40 }, T = Math.min(40, strahl(a, b));
    return { x: a.x + (b.x - a.x) * T / 40, y: a.y + (b.y - a.y) * T / 40, h: a.h + (b.h - a.h) * T / 40 }; }
  function schiessen() {
    const g0 = bodenY(sp.x, sp.z), auge = { x: sp.x + Math.cos(sp.blick) * 0.25, y: -(sp.z + Math.sin(sp.blick) * 0.25), h: K.sp.deckung && !K.sp.zielt ? 0.95 : 1.45 };
    let ziel; if (K.sp.zielt) ziel = kameraStrahl(); else { const b = K.sp.blick; ziel = { x: sp.x + Math.sin(b) * 20, y: -sp.z + Math.cos(b) * 20, h: 1.25 }; }
    K.schiessen(auge, ziel);
  }
  // ---------- Kamera: Schulter beim Zielen, Wackeln ----------
  let kamVorher = null;
  function kamera(dt) {
    if (wackelAlt[0] || wackelAlt[1]) { kam.gier -= wackelAlt[0]; kam.neig -= wackelAlt[1]; wackelAlt = [0, 0]; }
    if (aktiv && K.sp.zielt && kam.modus === 0) K.zielen(false);
    if (aktiv && K.sp.zielt && kam.modus === 2) sp.blick = kam.gier;
    if (aktiv && K.sp.zielt && kam.modus === 1) { if (!kamVorher) kamVorher = [kam.abst, kam.seite, kam.hoch]; kam.abst += (1.25 - kam.abst) * Math.min(1, dt * 14); kam.seite = Math.sign(kamVorher[1] || 1) * 0.62; kam.hoch = 1.62; sp.blick = kam.gier; }
    else if (kamVorher) { [kam.abst, kam.seite, kam.hoch] = kamVorher; kamVorher = null; }
    if (wackel > 0 && aktiv) { const a = wackel * 0.03; wackelAlt = [Math.sin(K.t * 71) * a, Math.cos(K.t * 59) * a * 0.7]; kam.gier += wackelAlt[0]; kam.neig += wackelAlt[1]; wackel = Math.max(0, wackel - dt * 6); }
  }
  // ---------- Spielschritt ----------
  schritt = function (dt) {
    schrittAlt(dt);
    const war = aktiv; aktiv = imGelaende(); if (aktiv && !gestartet) starte();
    if (!aktiv) { if (war) { K.zielen(false); K.deckung(null); } kamera(dt); return; }
    if (linksAb >= 0 && !schwerGetan && K.t - linksAb >= 0.3) { schwerGetan = true; K.schwer(); }
    K.spieler(sp.x, -sp.z, sp.blick);
    K.schritt(dt);
    const z = K.sp.zug; if (z[0] || z[1]) { sp.x += z[0]; sp.z -= z[1]; K.sp.zug = [0, 0]; }
    if (K.sp.akt || K.sp.griff) sp.blick = K.sp.blick;
    for (const f of K.fx) fxAus(f); K.fx.length = 0;
    kamera(dt);
  };
  function fxAus(f) {
    const g0 = bodenY(sp.x, sp.z);
    if (f.art === 'treffer') { wackel = Math.max(wackel, f.halt > 0.07 ? 1.6 : 1); blitze.push({ id: f.id, bis: performance.now() + 90 }); klang(f.mit === 'schuss' ? 'einschlag' : f.zone === 'kopf' ? 'kopf' : 'schlag'); }
    else if (f.art === 'muendung') { blitze.push({ muendung: [f.x, g0 + f.h, -f.y], bis: performance.now() + 60 }); klang('schuss'); wackel = Math.max(wackel, 0.5); }
    else if (f.art === 'einschlag') { einschuesse.push([f.x, bodenY(f.x, -f.y) + f.h, -f.y, Math.random()]); if (einschuesse.length > 40) einschuesse.shift(); klang('wand'); }
    else if (f.art === 'gegnerschuss') { const g = K.gegner.find(q => q.id === f.id); if (g) blitze.push({ muendung: [g.x + Math.sin(g.blick) * 0.5, bodenY(g.x, -g.y) + 1.4, -(g.y + Math.cos(g.blick) * 0.5)], bis: performance.now() + 60 }); klang('schuss', 0.5); }
    else if (f.art === 'block') klang('block'); else if (f.art === 'konter') klang('konter'); else if (f.art === 'luft') klang('luft');
    else if (f.art === 'spieler_getroffen') { wackel = Math.max(wackel, 1.3); klang('schlag'); rot = performance.now() + 140; }
    else if (f.art === 'ausholen') klang('ausholen');
  }
  let rot = 0;
  // ---------- Ton aus Klangerzeugung ----------
  function tonAn() { if (ton) return; try { ton = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ton = null; } }
  let klaenge = 0;
  function klang(art, laut = 1) {
    klaenge++; if (!ton) return; const t = ton.currentTime, o = ton.createGain(); o.connect(ton.destination);
    const rauschen = (dauer, frq, typ, l) => { const n = Math.floor(ton.sampleRate * dauer), b = ton.createBuffer(1, n, ton.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = ton.createBufferSource(); s.buffer = b; const f = ton.createBiquadFilter(); f.type = typ; f.frequency.value = frq; const g = ton.createGain(); g.gain.value = l * laut; s.connect(f); f.connect(g); g.connect(o); s.start(t); };
    const sinus = (f0, f1, dauer, l) => { const s = ton.createOscillator(), g = ton.createGain(); s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + dauer); g.gain.setValueAtTime(l * laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer); s.connect(g); g.connect(o); s.start(t); s.stop(t + dauer); };
    if (art === 'schlag') { rauschen(0.07, 900, 'lowpass', 0.9); sinus(110, 45, 0.12, 0.8); }
    else if (art === 'kopf') { rauschen(0.06, 2500, 'bandpass', 1); sinus(160, 60, 0.1, 0.7); }
    else if (art === 'schuss') { rauschen(0.22, 1400, 'bandpass', 1.4); sinus(90, 35, 0.25, 0.9); }
    else if (art === 'einschlag') { rauschen(0.05, 600, 'lowpass', 0.8); }
    else if (art === 'wand') { rauschen(0.05, 3000, 'highpass', 0.4); }
    else if (art === 'block') { sinus(1800, 900, 0.05, 0.3); rauschen(0.03, 2000, 'bandpass', 0.4); }
    else if (art === 'konter') { sinus(1200, 600, 0.06, 0.4); rauschen(0.08, 900, 'lowpass', 1); }
    else if (art === 'luft') { rauschen(0.1, 500, 'bandpass', 0.15); }
    else if (art === 'ausholen') { sinus(300, 420, 0.08, 0.08); }
  }
  // ---------- Papierpuppe: Posen je Handlung (Seitenansicht, Blick nach rechts; Winkel in Grad gegen die Senkrechte, + = nach vorn) ----------
  // je Phase: [Neigung Rumpf, Kopf, Arm vorn (Schulter, Ellbogen), Arm hinten, Bein vorn (Hüfte, Knie), Bein hinten, Absenken der Hüfte in m, liegt]
  const P = (n, k, a1, a2, b1, b2, tief = 0, liegt = 0) => ({ n, k, a1, a2, b1, b2, tief, liegt });
  const POSEN = {
    steht: [P(4, 0, [40, 115], [25, 125], [12, 6], [-12, 6]), P(5, 2, [42, 112], [27, 122], [12, 7], [-12, 7], 0.01)],
    geht: [P(8, 0, [-20, 30], [25, 40], [25, 10], [-20, 15]), P(8, 0, [0, 30], [0, 30], [5, 25], [-5, 5]), P(8, 0, [25, 40], [-20, 30], [-20, 15], [25, 10]), P(8, 0, [0, 30], [0, 30], [-5, 5], [5, 25])],
    leicht: [P(10, 0, [55, 100], [25, 125], [18, 8], [-15, 6]), P(16, 4, [90, 4], [20, 120], [22, 10], [-20, 4]), P(8, 0, [50, 95], [25, 125], [15, 8], [-14, 6])],
    leicht2: [P(10, 0, [40, 115], [40, 100], [18, 8], [-15, 6]), P(18, 4, [35, 110], [92, 6], [24, 10], [-22, 4]), P(8, 0, [40, 112], [40, 100], [15, 8], [-14, 6])],
    schwer: [P(-14, -6, [30, 120], [-45, 80], [10, 8], [-22, 10], 0.04), P(-18, -8, [25, 120], [-70, 60], [8, 12], [-25, 12], 0.06), P(22, 6, [20, 100], [110, 15], [30, 20], [-30, 0], 0.08), P(18, 4, [15, 90], [80, 40], [26, 16], [-26, 4], 0.05)],
    ausholen: [P(-10, -4, [35, 115], [-50, 85], [10, 8], [-20, 8], 0.03), P(-15, -6, [30, 118], [-75, 70], [8, 10], [-24, 10], 0.05)],
    ausholenBat: [P(-12, -4, [-40, 100], [-60, 90], [10, 8], [-20, 8], 0.03), P(-18, -6, [-80, 80], [-95, 70], [8, 10], [-24, 10], 0.05)],
    schlag: [P(20, 4, [30, 110], [100, 10], [26, 14], [-26, 4], 0.06), P(14, 2, [30, 110], [70, 40], [20, 10], [-20, 6], 0.03)],
    schlagBat: [P(24, 4, [100, 10], [95, 15], [26, 14], [-26, 4], 0.06), P(18, 2, [70, 30], [65, 35], [20, 10], [-20, 6], 0.03)],
    getroffen_koerper: [P(32, 18, [20, 60], [10, 70], [5, 20], [-15, 25], 0.08), P(24, 12, [25, 80], [15, 80], [8, 15], [-12, 18], 0.05)],
    getroffen_kopf: [P(-20, -35, [-30, 40], [-50, 30], [15, 5], [-10, 10], 0.02), P(-14, -25, [-10, 60], [-30, 50], [10, 8], [-12, 8], 0.03), P(-6, -10, [10, 80], [0, 70], [10, 8], [-10, 8], 0.02)],
    benommen: [P(-6, 15, [5, 30], [-5, 30], [8, 5], [-8, 5]), P(6, -12, [-5, 30], [5, 30], [-8, 5], [8, 5])],
    ausweichen: [P(25, 10, [30, 110], [20, 120], [50, 70], [-30, 40], 0.3), P(15, 5, [35, 110], [25, 120], [35, 50], [-25, 30], 0.18)],
    griff: [P(14, 2, [85, 30], [75, 40], [20, 10], [-18, 6], 0.04)],
    gegriffen: [P(40, 25, [10, 40], [-10, 40], [10, 25], [-15, 30], 0.1)],
    knie: [P(8, 2, [80, 35], [70, 45], [95, 110], [-5, 5], 0), P(14, 4, [82, 30], [72, 40], [70, 120], [-8, 5], 0.02)],
    wurf: [P(-10, -4, [70, 30], [60, 40], [10, 8], [-25, 10], 0.05), P(25, 6, [110, 10], [100, 15], [30, 15], [-30, 5], 0.08), P(15, 2, [60, 60], [50, 60], [20, 10], [-20, 6], 0.03)],
    zielen: [P(4, 0, [88, 4], [80, 22], [14, 6], [-14, 6])],
    schuss: [P(-2, -3, [100, 10], [92, 26], [14, 6], [-14, 6]), P(3, 0, [92, 6], [84, 24], [14, 6], [-14, 6])],
    deckung: [P(30, 10, [45, 110], [30, 120], [70, 120], [-10, 110], 0.45)],
    blind: [P(30, 10, [150, 20], [30, 120], [70, 120], [-10, 110], 0.45), P(32, 12, [160, 25], [30, 120], [70, 120], [-10, 110], 0.45)],
    konter: [P(-6, -4, [150, 120], [40, 100], [12, 8], [-16, 6], 0.03), P(20, 4, [100, 10], [30, 110], [26, 12], [-24, 4], 0.06)],
    fehl: [P(-12, -8, [60, 30], [-20, 40], [25, 10], [-10, 20], 0.05)],
    boden: [P(0, 0, [170, 20], [160, 30], [5, 10], [-5, 20], 0, 1)],
    tot: [P(0, 10, [120, 40], [175, 10], [10, 30], [-8, 5], 0, 1)]
  };
  const FARBEN = { spieler: { jacke: '#3f4a4f', hose: '#2b2e33', haut: '#d9b99a', haar: '#3b2c22' }, schlaeger: { jacke: '#6d4a34', hose: '#3a3d44', haut: '#d4ad8c', haar: '#2a2522' },
    blocker: { jacke: '#4d5a3c', hose: '#2f3238', haut: '#c99f80', haar: '#222' }, schuetze: { jacke: '#5b3b3b', hose: '#30343a', haut: '#d8b494', haar: '#4a3a2a' } };
  const ZW = 128, ZH = 200, MPX = 92;   // Atlas-Zelle 128 × 200 Bildpunkte, 92 Bildpunkte je Meter
  const ATLAS = {}, ATLASPLATZ = {};
  function zufallStrich(s) { let x = s; return () => { x = (x * 16807) % 2147483647; return x / 2147483647 - 0.5; }; }
  function zeichnePuppe(c, ox, oy, p, F, seed) {
    const z = zufallStrich(seed), g = (w, l) => [Math.sin(w * Math.PI / 180) * l, Math.cos(w * Math.PI / 180) * l];   // Winkel gegen die Senkrechte nach unten
    if (p.liegt) { c.save(); c.translate(ox, oy - 14); c.rotate(-Math.PI / 2); c.translate(-ox, -oy + 14 + 0); c.translate(0, 70); }
    const hx = ox, hy = oy - (0.95 - p.tief) * MPX, T = 0.52 * MPX, neig = p.n * Math.PI / 180, sx = hx + Math.sin(neig) * T, sy = hy - Math.cos(neig) * T;
    const glied = (x0, y0, w1, w2, l1, l2, farbe, dicke) => { const [a, b] = g(w1, l1), x1 = x0 + a, y1 = y0 + b, [c2, d2] = g(w1 - (w2 || 0) * (farbe === F.hose ? -1 : 1), l2), x2 = x1 + c2, y2 = y1 + d2;
      for (const [w, f] of [[dicke + 3, '#2a2622'], [dicke, farbe]]) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
      c.strokeStyle = 'rgba(30,26,22,.55)'; c.lineWidth = 1; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(x0 + z() * 3, y0 + z() * 3); c.lineTo(x1 + z() * 3, y1 + z() * 3); c.lineTo(x2 + z() * 3, y2 + z() * 3); c.stroke(); }
      return [x2, y2]; };
    // hinteres Bein und Arm zuerst (dunkler), dann Rumpf, dann vorn
    glied(hx, hy, -p.b2[0] + 0, -p.b2[1], 0.47 * MPX, 0.47 * MPX, shade(F.hose, .8), 13);
    glied(sx, sy, -p.a2[0] + 180 + 0 - 180, p.a2[1], 0.3 * MPX, 0.28 * MPX, shade(F.jacke, .8), 10);
    // Rumpf als Viereck mit Schraffur
    c.fillStyle = F.jacke; c.strokeStyle = '#2a2622'; c.lineWidth = 2.5; const bx = Math.cos(neig) * 13, by = Math.sin(neig) * 13;
    c.beginPath(); c.moveTo(hx - bx * .9, hy - by * .9); c.lineTo(sx - bx, sy - by); c.lineTo(sx + bx, sy + by); c.lineTo(hx + bx * .9, hy + by * .9); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(25,22,20,.35)'; c.lineWidth = 1; for (let i = 0; i < 7; i++) { const f = i / 7, x = hx + (sx - hx) * f, y = hy + (sy - hy) * f; c.beginPath(); c.moveTo(x - bx * .8 + z() * 2, y - by * .8 + 4); c.lineTo(x + bx * .8 + z() * 2, y + by * .8 - 4); c.stroke(); }
    glied(hx, hy, -p.b1[0], -p.b1[1], 0.47 * MPX, 0.47 * MPX, F.hose, 13);
    // Kopf
    const kn = (p.n + p.k) * Math.PI / 180, kx = sx + Math.sin(kn) * 17, ky = sy - Math.cos(kn) * 17;
    c.fillStyle = F.haut; c.strokeStyle = '#2a2622'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(kx, ky, 12, 14, kn, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = F.haar; c.beginPath(); c.ellipse(kx - Math.cos(kn) * 2 - Math.sin(kn) * 3, ky - 6 * Math.cos(kn), 12, 8, kn, Math.PI, 2 * Math.PI); c.fill();
    c.fillStyle = '#2a2622'; c.beginPath(); c.arc(kx + Math.cos(kn) * 6 + Math.sin(kn) * 1, ky - 1 + Math.sin(kn) * 6, 1.6, 0, 7); c.fill();
    glied(sx, sy, -p.a1[0] + 180 - 180, p.a1[1], 0.3 * MPX, 0.28 * MPX, F.jacke, 10);
    if (p.liegt) c.restore();
  }
  function shade(h, f) { const n = parseInt(h.slice(1), 16), r = (n >> 16) * f, g = ((n >> 8) & 255) * f, b = (n & 255) * f; return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; }
  function baueAtlas(art) {     // Bildatlas: alle Phasen einer Figur auf einem Blatt (motor-bewertung.md 2c)
    const namen = Object.keys(POSEN), n = namen.reduce((s, k) => s + POSEN[k].length, 0), spalten = 8, cv2 = document.createElement('canvas');
    cv2.width = ZW * spalten; cv2.height = ZH * Math.ceil(n / spalten); const c = cv2.getContext('2d'); let i = 0; const platz = {};
    for (const k of namen) { platz[k] = []; POSEN[k].forEach((p, j) => { const ox = (i % spalten) * ZW + ZW / 2, oy = Math.floor(i / spalten) * ZH + ZH - 8; zeichnePuppe(c, ox, oy, p, FARBEN[art], 7 + i * 13 + j); platz[k].push(i); i++; }); }
    ATLAS[art] = cv2; ATLASPLATZ[art] = { platz, spalten };
  }
  ['spieler', 'schlaeger', 'blocker', 'schuetze'].forEach(baueAtlas);
  window.__kampfAtlas = () => ({ ATLAS, ATLASPLATZ, phasen: Object.fromEntries(Object.entries(POSEN).map(([k, v]) => [k, v.length])) });
  // welche Pose zeigt ein Akteur? Stop-Motion: Phase = Zeit in der Handlung × 10 Bilder/s
  function poseVon(a, spieler) {
    const ph = (name, t) => [name, Math.min(POSEN[name].length - 1, Math.floor(t * FPS))], takt = (t, n) => Math.floor(Math.floor(t * FPS) / n), ruhe = t => [a.geht ? 'geht' : 'steht', a.geht ? Math.floor(a.weg * 2.2) % 4 : takt(t, 3) % 2];   // Gehen nach Weg (Schritte), Ruhe: jedes Bild 3 Takte zu 0,1 s
    if (spieler) { const s = K.sp, ak = s.akt; if (ak) { const n = { leicht: s.kette % 2 ? 'leicht' : 'leicht2', schwer: 'schwer', konter: 'konter', fehl: 'fehl', ausweichen: 'ausweichen', griff: 'griff', knie: 'knie', wurf: 'wurf', schuss: s.deckung && !s.zielt ? 'blind' : 'schuss' }[ak.art]; if (n) return ph(n, ak.t); }
      if (s.griff) return ['griff', 0]; if (s.deckung && !s.zielt) return ['deckung', 0]; if (s.zielt) return ['zielen', 0]; return ruhe(K.t); }
    if (a.lage === 'boden' || a.lage === 'ko') return ['boden', 0]; if (a.lage === 'tot') return ['tot', 0]; if (a.lage === 'gegriffen') return ['gegriffen', 0];
    const ak = a.akt; if (ak) { if (ak.art === 'ausholen') return ph(a.waffe === 'baseball' ? 'ausholenBat' : 'ausholen', ak.t); if (ak.art === 'schlag') return ph(a.waffe === 'baseball' ? 'schlagBat' : 'schlag', ak.t); if (ak.art === 'getroffen') return ph(ak.zone === 'kopf' ? 'getroffen_kopf' : 'getroffen_koerper', ak.t); }
    if (K.t < a.benommen_bis) return ['benommen', takt(K.t, 2) % 2];
    if (a.art === 'schuetze' && a.waffe) return ['zielen', 0];
    return ruhe(K.t + a.x);
  }
  // ---------- Zeichnen (eigene Fläche über dem Bild) ----------
  const LW = document.createElement('canvas'); LW.id = 'kampfLeinwand'; LW.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:5'; document.body.appendChild(LW);
  const C = LW.getContext('2d');
  const ZETTEL = document.createElement('div'); ZETTEL.id = 'kampfZettel'; ZETTEL.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:40;display:none;background:#f4efe2;border:1px solid #333;padding:5px 10px;font:12px Georgia,serif;color:#222;box-shadow:2px 2px 0 rgba(0,0,0,.25);max-width:760px;text-align:center';
  document.body.appendChild(ZETTEL);
  const proj = (x, y, z, W, H) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if (w < 0.2) return null; return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w + 1) / 2 * W, (1 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w) / 2 * H, w]; };
  const letzte = new Map();
  function zeichneAkteur(a, art, spieler, W, H, jetzt) {
    const x = spieler ? sp.x : a.x, z = spieler ? sp.z : -a.y, b = spieler ? sp.blick : a.blick, y0 = spieler ? gy + sp.y : bodenY(x, z);
    const vorher = letzte.get(art + (a.id || '')); const weg = vorher ? Math.hypot(x - vorher[0], z - vorher[1]) : 0; const st = { geht: weg > 0.004, weg: (vorher ? vorher[2] : 0) + weg };
    letzte.set(art + (a.id || ''), [x, z, st.weg]); Object.assign(a, { geht: st.geht, weg: st.weg });
    const fu = proj(x, y0, z, W, H), ko = proj(x, y0 + 1.8, z, W, H); if (!fu || !ko) return;
    if (!spieler) { const lo = strahlSicht([eye[0], eye[1], eye[2]], [x, y0 + 1.5, z]); if (lo) return; }
    const vx = proj(x + Math.sin(b) * 0.6, y0 + 0.9, z - Math.cos(b) * 0.6, W, H), mi = proj(x, y0 + 0.9, z, W, H); if (!vx || !mi) return;
    const hpx = Math.hypot(ko[0] - fu[0], ko[1] - fu[1]), sk = hpx / (1.8 * MPX), dxs = vx[0] - mi[0], quer = Math.max(0.45, Math.min(1, Math.abs(dxs) / Math.max(4, hpx * 0.33)));
    const [name, i] = poseVon(a, spieler), pl = ATLASPLATZ[art], idx = pl.platz[name][Math.max(0, Math.min(i, pl.platz[name].length - 1))], sx = (idx % pl.spalten) * ZW, syy = Math.floor(idx / pl.spalten) * ZH;
    C.save(); C.translate(fu[0], fu[1]); C.scale((dxs < 0 ? -1 : 1) * sk * quer, sk);
    const blitz = blitze.find(q => q.id === a.id && q.bis > jetzt), roh = !spieler && a.akt && a.akt.art === 'ausholen';
    if (roh) { C.shadowColor = 'rgba(205,30,20,.95)'; C.shadowBlur = 16 / Math.max(.3, sk); }
    if (blitz) C.filter = 'brightness(2.4)';
    C.globalAlpha = spieler && K.sp.unverwundbar_bis > K.t ? 0.6 : 1;
    C.drawImage(ATLAS[art], sx, syy, ZW, ZH, -ZW / 2, -ZH + 8, ZW, ZH);
    C.restore();
    if (!spieler && a.lage !== 'tot' && a.lage !== 'ko') { C.fillStyle = 'rgba(30,26,22,.75)'; C.fillRect(ko[0] - 18, ko[1] - 12, 36, 4); C.fillStyle = a.leben > 30 ? '#c8b27a' : '#b0442e'; C.fillRect(ko[0] - 18, ko[1] - 12, 36 * a.leben / 100, 4); }
  }
  function strahlSicht(a, b) { const L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let s = 0.5; s < L - 0.6; s += 0.25) { const f = s / L; if (blockiertAlt(a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f, 0.02) && a[1] + (b[1] - a[1]) * f < 30) return true; } return false; }
  function zeichneAlles() {
    const W = innerWidth, H = innerHeight; if (LW.width !== W || LW.height !== H) { LW.width = W; LW.height = H; } C.clearRect(0, 0, W, H);
    ZETTEL.style.display = aktiv ? 'block' : 'none'; if (!aktiv || !VP) return; const jetzt = performance.now();
    // Einschüsse an Wänden und Dingen: kleine Bleistift-Krater
    for (const e of einschuesse) { const q = proj(e[0], e[1], e[2], W, H); if (!q) continue; const r = Math.max(1.5, 60 / q[2]); C.fillStyle = 'rgba(28,24,20,.85)'; C.beginPath(); C.arc(q[0], q[1], r, 0, 7); C.fill();
      C.strokeStyle = 'rgba(28,24,20,.6)'; C.lineWidth = 1; for (let k = 0; k < 5; k++) { const w = e[3] * 6 + k * 1.3; C.beginPath(); C.moveTo(q[0], q[1]); C.lineTo(q[0] + Math.cos(w) * r * 2.6, q[1] + Math.sin(w) * r * 2.6); C.stroke(); } }
    // Figuren von hinten nach vorn
    const liste = K.gegner.map(g => ({ a: g, art: g.art, d: Math.hypot(g.x - eye[0], -g.y - eye[2]) })); if (kam.modus !== 2) liste.push({ a: { id: 'sp' }, art: 'spieler', spieler: true, d: Math.hypot(sp.x - eye[0], sp.z - eye[2]) });
    liste.sort((u, v) => v.d - u.d); for (const e of liste) zeichneAkteur(e.a, e.art, !!e.spieler, W, H, jetzt);
    // Mündungsfeuer
    for (const f of blitze) { if (!f.muendung || f.bis < jetzt) continue; const q = proj(f.muendung[0], f.muendung[1], f.muendung[2], W, H); if (!q) continue; const r = Math.max(6, 160 / q[2]);
      C.fillStyle = 'rgba(255,236,170,.95)'; C.beginPath(); for (let k = 0; k < 10; k++) { const w = k * Math.PI / 5, rr = k % 2 ? r * .45 : r; C.lineTo(q[0] + Math.cos(w) * rr, q[1] + Math.sin(w) * rr); } C.fill(); }
    for (let i = blitze.length - 1; i >= 0; i--) if (blitze[i].bis < jetzt - 200) blitze.splice(i, 1);
    // Fadenkreuz mit Streuung (Pistole)
    if (K.sp.waffe === 'pistole' && kam.modus !== 0) { const f = H / 2 / Math.tan(1.12 / 2), r = Math.max(5, Math.tan(K.streuung() / 2 * Math.PI / 180) * f * (K.sp.zielt ? 1 : 1)), cx = W / 2, cy = H / 2;
      C.strokeStyle = K.sp.zielt ? 'rgba(30,26,22,.9)' : 'rgba(30,26,22,.45)'; C.lineWidth = 2; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { C.beginPath(); C.moveTo(cx + dx * r, cy + dy * r); C.lineTo(cx + dx * (r + 8), cy + dy * (r + 8)); C.stroke(); }
      C.fillStyle = 'rgba(30,26,22,.9)'; C.fillRect(cx - 1, cy - 1, 2, 2); }
    if (rot > jetzt) { C.fillStyle = 'rgba(150,20,10,' + ((rot - jetzt) / 140 * 0.28).toFixed(3) + ')'; C.fillRect(0, 0, W, H); }
    const L = lebenL(), g = K.gegner.filter(q => q.lage !== 'ko' && q.lage !== 'tot').length;
    const WA = document.getElementById('spielWaffe'); if (WA) WA.innerHTML = '<div class="n">' + (K.sp.waffe === 'pistole' ? 'Pistole' : 'Fäuste') + '</div><div class="m">' + (K.sp.waffe === 'pistole' ? K.sp.mag + ' / 12' : '–') + '</div>';   // Anzeige unten rechts (zweiter Prüfer, Befund 13)
    ZETTEL.innerHTML = '<b>Test: Kampf</b> · Leben ' + (L ? Math.round(L.leben) : '–') + ' · Gegner ' + g + '/3 · ' + (K.sp.waffe === 'pistole' ? 'Pistole ' + K.sp.mag + '/12' + (K.t < K.sp.nachladen_bis ? ' (lädt)' : '') : 'Fäuste · Kette ' + (K.sp.kette || 0)) + (K.sp.deckung ? ' · Deckung' : '') +
      '<br>Maus links Schlag (halten: schwer) bzw. Schuss · rechts Kontern (wenn er rot ausholt) bzw. Zielen · Leertaste Ausweichen · E Greifen (nochmal: Werfen, an Kisten: Umgebung) · Q Deckung · R Waffe · 0 Runde neu';
  }
  (function schleife() { try { zeichneAlles(); } catch (e) { window.__kampfFehler = String(e); } requestAnimationFrame(schleife); })();
  window.__kampfZeichne = zeichneAlles;
})();
