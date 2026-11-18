// THE BLOCK – Fahrphysik Karte 3 ohne Welt, Fassung 5 (Auftrag 2026-11-18-1544, Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitte 10 und 11).
// Aufruf: node test/k3-fahren.cjs [--gegenprobe]
// Ziel seit 15:37: „bisschen realistisch und spaß machen wie in gta“ – Zielwerte angelehnt (Abschnitt 10), nicht mehr die Formel des alten Spiels.
// Prüft:
//  1 gleich bei jeder Bildrate (20 / 60 / 144 Bilder/s, Lage nach 20 s höchstens 0,1 m auseinander)
//  2 Gänge 1–4 von Hand: Spitze je Gang steigt, Spitze im 4. Gang 110–130 km/h; R fährt rückwärts (höchstens 40 km/h); S im Stand bewegt nichts
//  3 0–50 km/h mit Hochschalten in 3,5–4,5 s; mit Automatik in 3,5–5 s, Automatik schaltet hoch bis Gang 4
//  4 Bremsweg aus 50 km/h 10–13 m
//  5 Kurve: Vollausschlag bei 60 km/h – Querbeschleunigung 0,7–2,5 g (bis Fassung 6: 1,1 g; seit Fassung 7/8 gewollt enger: Wünsche 21:20 und 22:10, Auftrag 2026-11-18-2210-fahren), Schwimmwinkel unter 30° (kein Dreher ohne Handbremse)
//  6 Drift: aus 50 km/h Handbremse und Lenken 0,6 s → Drehung über 60° in 1,5 s; dann Gegenlenken mit Gas → nach höchstens 4 s wieder geradeaus (Schwimmwinkel < 10°), insgesamt unter 180°
//  7 Handbremse aus 70 km/h: Querschlupf über 2 m/s
//  8 Verzögerung: Lenken wirkt im nächsten Bild auf die gezeichnete Lage (60 Bilder/s, höchstens 1 Bild)
//  9 Werte in echten Einheiten: Masse in kg, Lenkeinschlag 30–35° (re3-studie.md Abschnitt 28)
// 10 Federung: Nicken beim Bremsen, Überschwingen danach, Rollen in der Kurve
// 11 Spuren: Rutschen beim Drift, nicht beim ruhigen Fahren
// --gegenprobe: Bremse halbiert, Haftung hinten verdreifacht und (seit Fassung 7) die Drift-Mittel aus – dann müssen Bremsweg und Drift anschlagen.
const GEGEN = process.argv.includes('--gegenprobe');
const F = require('../src/k3/fahren.js');
const W0 = F.WAGEN.klammer, W = GEGEN ? Object.assign({}, W0, { bremse: (W0.bremse || 0) * .5, haftung_hinten: (W0.haftung_hinten || 1) * 3, handbremse_quer: 1, drift_gas: 0, nase: 0 }) : W0;   /* seit Fassung 7 (Auftrag 2026-11-18-2128-fahren) entsteht der Drift über den Drift-Zustand: die Gegenprobe schaltet dessen Mittel ab (Handbremse lässt Seitenhalt, Gas hält das Heck nicht), sonst schlägt die Drift-Probe nicht an */
const frei = { frei: () => true, punktFrei: () => true };
const kmh = v => v * 3.6, f = [], z = [];
const neu = (b = 0) => { const k = F.neuesAuto(W, 0, 0, b); return { k, L: new F.Lenker(k) }; };
const tempo = k => Math.hypot(k.vx, k.vy), schwimm = k => Math.atan2(F.seit(k), Math.max(.5, Math.abs(F.laengs(k))));
const fahre = (A, sek, ein, bild = 1 / 60, je) => { for (let t = 0; t < sek - 1e-9; t += bild) { A.L.vorlauf(bild, ein, frei); if (je && je(t + bild) === false) break; } };
const auto = (k, an) => typeof F.automatik === 'function' && F.automatik(k, an);
// Anfahren mit Hochschalten bei 92 % der Gangspitze (aus Prüfung 2), bis Tempo v; gibt die Zeit zurück
function anfahren(A, v, spitzen) { let g = 1, t = 0; const zeit = 30;
  while (t < zeit && tempo(A.k) < v) { if (spitzen[g] && g < 4 && tempo(A.k) > spitzen[g] * .92) g++; fahre(A, 1 / 60, { gas: 1, gang: g }); t += 1 / 60; }
  return { t, g }; }

// 1 Bildrate
{ const folge = t => ({ gang: t < 3 ? 1 : t < 6 ? 2 : t < 10 ? 3 : t < 13 ? 4 : t < 16 ? 2 : 'R', gas: (t < 11 || t > 12.5) ? 1 : 0, brems: t >= 11 && t < 12 ? 1 : 0, lenk: t > 7 ? Math.sin(t * .9) : 0, hand: t > 9 && t < 9.7 });
  const lage = bild => { const A = neu(); for (let t = 0; t < 20 - 1e-9; t += bild) A.L.vorlauf(bild, folge, frei); return A.k; };
  const a = lage(1 / 20), b = lage(1 / 60), c = lage(1 / 144), ab = Math.max(Math.hypot(a.x - b.x, a.y - b.y), Math.hypot(c.x - b.x, c.y - b.y));
  z.push(`1 Bildrate: Lage nach 20 s bei 20 / 60 / 144 Bildern/s bis ${ab.toFixed(3)} m auseinander (Soll ≤ 0,1)`); if (!(ab <= .1)) f.push('Bildrate'); }
// 2 Gänge
const spitzen = {};
{ for (const g of [1, 2, 3, 4]) { const A = neu(); fahre(A, 40, { gas: 1, gang: g }); spitzen[g] = tempo(A.k); }
  const A = neu(); let g = 1; for (let t = 0; t < 45; t += 1 / 60) { if (g < 4 && tempo(A.k) > spitzen[g] * .92) g++; fahre(A, 1 / 60, { gas: 1, gang: g }); } const spitze = tempo(A.k);
  const steigt = spitzen[1] < spitzen[2] && spitzen[2] < spitzen[3] && spitzen[3] < spitzen[4];
  z.push(`2 Gänge von Hand: Spitze je Gang ${[1, 2, 3, 4].map(g => g + ': ' + kmh(spitzen[g]).toFixed(0)).join(', ')} km/h (Soll steigend), mit Hochschalten ${kmh(spitze).toFixed(0)} km/h (Soll 110–130)`);
  if (!steigt) f.push('Gänge steigen nicht'); if (!(kmh(spitze) >= 110 && kmh(spitze) <= 130)) f.push('Spitze');
  const B = neu(); fahre(B, 3, { gang: 1, brems: 1 }); const sNur = F.laengs(B.k); fahre(B, 20, { gang: 'R', gas: 1 }); const r = F.laengs(B.k);
  z.push(`  S im Stand ${sNur.toFixed(3)} m/s (Soll 0), R-Gang mit Gas ${kmh(r).toFixed(0)} km/h (Soll rückwärts, höchstens 40)`); if (Math.abs(sNur) > .01 || !(r < -1) || kmh(-r) > 40) f.push('Stand/Rückwärts'); }
// 3 Anfahren
{ const A = neu(), r = anfahren(A, 50 / 3.6, spitzen);
  const B = neu(); let t = 0, gmax = 1, ok = auto(B.k, true) !== false && typeof F.automatik === 'function';
  if (ok) { while (t < 20 && tempo(B.k) < 50 / 3.6) { fahre(B, 1 / 60, { gas: 1 }); t += 1 / 60; } fahre(B, 25, { gas: 1 }, 1 / 60, () => { gmax = Math.max(gmax, +B.k.c.gear || 0); }); }
  z.push(`3 0–50 km/h von Hand ${r.t.toFixed(1)} s (Soll 3,5–4,5), mit Automatik ${ok ? t.toFixed(1) + ' s, schaltet bis Gang ' + gmax : 'FEHLT'} (Soll 3,5–5, bis 4)`);
  if (!(r.t >= 3.5 && r.t <= 4.5)) f.push('0–50 von Hand'); if (!ok || !(t >= 3.5 && t <= 5) || gmax !== 4) f.push('Automatik'); }
// 4 Bremsweg
{ const A = neu(); anfahren(A, 50 / 3.6, spitzen); const x0 = A.k.x, y0 = A.k.y; let g = A.k.c && A.k.c.gear || 3;
  fahre(A, 8, { brems: 1, gang: g }, 1 / 60, () => tempo(A.k) > .05); const s = Math.hypot(A.k.x - x0, A.k.y - y0);
  z.push(`4 Bremsweg aus 50 km/h: ${s.toFixed(1)} m (Soll 10–13)`); if (!(s >= 10 && s <= 13)) f.push('Bremsweg'); }
// 5 Kurve
// Querbeschleunigung aus der Drehung der Bewegungsrichtung (nicht der Wagennase – beim Rutschen dreht die Nase schneller als die Bahn)
{ const A = neu(); anfahren(A, 60 / 3.6, spitzen); let qmax = 0, smax = 0, vor = Math.atan2(A.k.vy, A.k.vx); const g = A.k.c && A.k.c.gear || 3;
  fahre(A, 3, { lenk: 1, gas: .5, gang: g }, 1 / 60, () => { const th = Math.atan2(A.k.vy, A.k.vx); let db = th - vor; db = Math.atan2(Math.sin(db), Math.cos(db)); vor = th; qmax = Math.max(qmax, Math.abs(db * 60) * tempo(A.k) / 9.81); smax = Math.max(smax, Math.abs(schwimm(A.k))); });
  z.push(`5 Kurve bei 60 km/h, Vollausschlag: bis ${qmax.toFixed(2)} g quer (Soll 0,7–2,5), Schwimmwinkel bis ${(smax * 57.3).toFixed(0)}° (Soll < 30)`);
  if (!(qmax >= .7 && qmax <= 2.5)) f.push('Kurve'); if (!(smax < 30 / 57.3)) f.push('Kurve dreht sich'); }
// 6 Drift
{ const A = neu(); anfahren(A, 50 / 3.6, spitzen); const g = A.k.c && A.k.c.gear || 3, b0 = A.k.b; let dreh = 0, vor = b0, t = 0, d15 = 0, zurueck = null;
  fahre(A, 6, () => (t < .6 ? { lenk: 1, hand: 1, gang: g } : { lenk: Math.max(-1, Math.min(1, 2.5 * schwimm(A.k))), gas: .6, gang: g }), 1 / 60, () => {
    t += 1 / 60; let db = A.k.b - vor; db = Math.atan2(Math.sin(db), Math.cos(db)); vor = A.k.b; dreh += db; if (t <= 1.5) d15 = Math.max(d15, Math.abs(dreh));
    if (t > 1 && zurueck === null && Math.abs(schwimm(A.k)) < 10 / 57.3 && Math.abs(db * 60) < .3) zurueck = t; });
  z.push(`6 Drift aus 50 km/h: Drehung in 1,5 s ${(d15 * 57.3).toFixed(0)}° (Soll > 60), wieder geradeaus nach ${zurueck === null ? 'NIE' : zurueck.toFixed(1) + ' s'} (Soll ≤ 4,6), insgesamt ${(Math.abs(dreh) * 57.3).toFixed(0)}° (Soll < 180)`);
  if (!(d15 > 60 / 57.3) || zurueck === null || zurueck > 4.6 || !(Math.abs(dreh) < Math.PI)) f.push('Drift'); }
// 7 Handbremse
{ const A = neu(); anfahren(A, 70 / 3.6, spitzen); const g = A.k.c && A.k.c.gear || 3; let q = 0;
  fahre(A, 1.5, { hand: 1, lenk: .6, gang: g }, 1 / 60, () => { q = Math.max(q, Math.abs(F.seit(A.k))); });
  z.push(`7 Handbremse aus 70 km/h: Querschlupf bis ${q.toFixed(1)} m/s (Soll > 2)`); if (!(q > 2)) f.push('Handbremse'); }
// 8 Verzögerung: zwei gleiche Fahrten, in einer wird bei Bild 120 gelenkt; ab welchem Bild unterscheidet sich die gezeichnete Lage?
{ let maxB = 0; const auskunft = [];
  for (const versatz of [0, 1, 2, 3, 4, 5]) {
    const A = neu(), B = neu(); let erst = null;
    for (let n = 0; n < 240; n++) { const ein = { gas: 1, gang: 2 }; A.L.vorlauf(1 / 60, ein, frei); B.L.vorlauf(1 / 60, n >= 120 + versatz / 6 ? Object.assign({ lenk: 1 }, ein) : ein, frei);
      if (n >= 120 && erst === null && Math.abs(A.L.lage().b - B.L.lage().b) > 1e-9) erst = n - 120; }
    maxB = Math.max(maxB, erst === null ? 99 : erst); auskunft.push(erst); }
  const A = neu(); fahre(A, 2, { gas: 1, gang: 2 }); const b0 = A.L.lage().b; let ms = null; for (let n = 1; n < 60 && ms === null; n++) { A.L.vorlauf(1 / 60, { gas: 1, gang: 2, lenk: 1 }, frei); if (Math.abs(A.L.lage().b - b0) > .05) ms = n * 1000 / 60; }
  z.push(`8 Verzögerung: Lenken sichtbar nach ${maxB} Bild(ern) (Soll ≤ 1); Auskunft: 0,05 rad Drehung nach ${ms === null ? '–' : ms.toFixed(0)} ms (altes Spiel 100 ms)`); if (!(maxB <= 1)) f.push('Verzögerung'); }
// 10 Federung: Bremsen nickt nach vorn, Kurve rollt, nach dem Loslassen schwingt der Aufbau einmal über (Federbeine, re3-studie.md Abschnitt 6)
{ const A = neu(); anfahren(A, 50 / 3.6, spitzen); const g = A.k.c && A.k.c.gear || 3; let pmin = 0, pnach = 0, rmax = 0;
  fahre(A, 1, { brems: 1, gang: g }, 1 / 60, () => { pmin = Math.min(pmin, A.k.c.pitch || 0); });
  fahre(A, 1, { gang: g }, 1 / 60, () => { pnach = Math.max(pnach, A.k.c.pitch || 0); });
  const B = neu(); anfahren(B, 50 / 3.6, spitzen); fahre(B, 2, { lenk: .5, gas: .4, gang: g }, 1 / 60, () => { rmax = Math.max(rmax, Math.abs(B.k.c.roll || 0)); });
  z.push(`10 Federung: Bremsen nickt bis ${pmin.toFixed(2)} (Soll < −0,5), danach schwingt es über bis ${pnach.toFixed(2)} (Soll > 0,02), Kurve rollt bis ${rmax.toFixed(2)} (Soll > 0,3)`);
  if (!(pmin < -.5) || !(pnach > .02) || !(rmax > .3)) f.push('Federung'); }
// 11 Spuren: beim Drift meldet der Wagen Rutschen (für Reifenspuren und Quietschen), beim ruhigen Fahren nicht
{ const A = neu(); anfahren(A, 50 / 3.6, spitzen); const g = A.k.c.gear; A.k.c.rutschte = false; fahre(A, 3, { gas: .3, gang: g }); const ruhig = !!A.k.c.rutschte;
  fahre(A, .6, { lenk: 1, hand: 1, gang: g }); const drift = !!A.k.c.rutschte;
  z.push(`11 Spuren: ruhig geradeaus ${ruhig ? 'rutscht (FALSCH)' : 'kein Rutschen'}, Handbremse in der Kurve ${drift ? 'rutscht' : 'KEIN Rutschen'}`); if (ruhig || !drift) f.push('Spuren'); }
// 9 Einheiten
{ const ok = W0.masse > 300 && W0.masse < 3000 && W0.lenk_grad >= 30 && W0.lenk_grad <= 35;
  z.push(`9 Werte: Masse ${W0.masse ?? '–'} kg, Lenkeinschlag ${W0.lenk_grad ?? '–'}° (Soll 30–35), Spitze ${W0.spitze_kmh ?? '–'} km/h`); if (!ok) f.push('Werte in echten Einheiten'); }

if (GEGEN) { const ok = f.includes('Bremsweg') && f.includes('Drift'); console.log(z.join('\n')); console.log(ok ? 'GEGENPROBE: schlägt an' : 'GEGENPROBE: schlägt NICHT an (' + f.join(', ') + ')'); process.exit(ok ? 0 : 1); }
console.log(z.join('\n'));
console.log(f.length ? 'FAHREN: FEHLER ' + f.join(', ') : 'FAHREN: ok');
process.exit(f.length ? 1 : 0);
