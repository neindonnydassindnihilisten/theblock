// THE BLOCK – Drift-Prüfung Karte 3, Fassung 6 (Auftrag 2026-11-18-2018; Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 13).
// Geschrieben vor dem Bau. Aufruf: node test/k3-drift.cjs [--datei <fahren.js>] [--wagen <name>]
//   --wagen (Auftrag 2026-11-18-2050, „turbo gt als referenz“): andere Wagen aus WAGEN; Tempo der Proben nach Wagen (Tabelle ZIEL), für andere als die Rostlaube dazu D9 Grundwerte.
//   --datei: andere Fassung prüfen (Ausgangswert: Fassung 5 aus git, `git show 34e7f27:src/k3/fahren.js > /tmp/f5.js`)
//   --gegenprobe: Gegenlenk-Hilfe aus, Lenkeinschlag wie Fassung 5 erzwingen geht nicht von außen – darum prüft die Gegenprobe Fassung 5 (muss D1, D2, D7 verfehlen).
// Wünsche 20:18: Drift nur über die Handbremse, Einleiten mittel, Tempo im Drift „etwas“, Winkel bis etwa 45°, Gegenlenk-Hilfe mittel, Dreher ohne Gegenlenken bleibt,
// Lenkeinschlag nach der PDF 35° → 12° bei 150 km/h (Gegenlenken immer voll), Grundgerüst für alle 17 Wagen.
// Prüft (freie Fläche, 60 Bilder/s, Tastatur nur −1 / 0 / 1 wie im Spiel):
//  D1 Drift halten mit der Tastatur: Handbremse bei 50 km/h, dann ein einfacher Fahrer (Gas voll, Lenkung −1/0/1 nach dem Driftwinkel) hält 25–50° über 3 s, Schwankung ≤ 20°
//  D1b Bereich: von 70 festen Einstellungen (Gang 2/3, Gas 0,3–1, Lenkung −1 bis 1; bis Fassung 6: 60 mit Lenkung 0–1) halten mindestens 6 einen Winkel 15–55° über 3 s (Fassung 5: 0)
//  D2 Abfangen: aus dem gehaltenen Drift Gas weg, Lenkung gerade → nach höchstens 1,5 s Driftwinkel unter 5°, ohne Dreher (Drehung insgesamt < 120°)
//  D3 Dreher bleibt: Handbremse und voll eingelenkt halten (kein Gegenlenken) aus 50 km/h → Drehung über 90°
//  D4 Nur Handbremse: Vollgas und voll eingelenkt in Gang 1 und 2 bei 30 und 50 km/h → Schwimmwinkel unter 15°
//  D5 (bis Fassung 6) Tempo im Drift „etwas“ – ersetzt durch E2
//  D6 Einleiten „mittel“: Handbremse 0,5 s mit voll eingelenkt bei 20 km/h → unter 25° (kein Drift im Schritttempo); bei 50 km/h → über 25°
//  D7 Lenkeinschlag nach der PDF: einlenken bei 30 km/h 33–35°, bei 80 km/h 22–28°, bei 150 km/h 11–14°; Gegenlenken im Drift bei 80 km/h über 30°
//  D8 Alle 17 Wagen des alten Spiels in der Tabelle, Werte in echten Einheiten, Spitze in der Rangfolge des alten Spiels, jeder fährt 15 s ohne NaN, Bremsweg aus 50 km/h 8–22 m
// Fassung 7 (Auftrag 2026-11-18-2128-fahren, Wünsche 21:20–21:28: Drift sehr eng, kaum Tempoverlust, Grip-Kurven enger, Lenkung schneller und mehr bei Tempo, Tastatur):
//  E1 Enger Drift: Handbremse bei 45 km/h, Tastatur-Fahrer hält den Winkel – Radius der Bahn 6–8 m; bei 75 km/h höchstens 15 m
//  E2 Tempo im Drift „kaum“ (ersetzt D5 „etwas“): 2 s nach dem Einleiten aus 45 km/h noch mindestens 85 % des Tempos
//  E3 Grip-Kurve: 50 km/h, voll eingelenkt, Gas 0,6, ohne Handbremse – Radius höchstens 15 m, Schwimmwinkel unter 15°
//  E4 Lenkung: 90 % Einschlag nach höchstens 0,1 s
//  E6 (nachgetragen nach dem ersten Welttest, strenger als vorher): 90°-Drift-Ecke wie in test/k3-ecke-welt.cjs auf freier Fläche (45 km/h, Handbremse bis 15° quer, Kurs halten, danach
//     geradeaus mit Gas bis 45 km/h) – die Nase überschießt die neue Richtung höchstens um 25°, nach 3 s geradeaus (unter 10° neben der Richtung), Platz voraus höchstens 12 m
// Fassung 8 (Auftrag 2026-11-18-2210-fahren, „lenkung … arcadiger … drift … enger … fängt den wagen nicht so gut ab“; Auswahl: direkter eindrehen, 4–5 m, Gegenlenken fängt schnell):
//  E1 jetzt 4–5 m bei 45 km/h, höchstens 12 m bei 75 km/h; E3 jetzt 8–10,5 m; D7 jetzt 30–34° bei 80 km/h, 24–29° bei 150 km/h
//  E7 Ansprechen: voll einlenken bei 50 km/h aus der Geraden – Drehrate erreicht 63 % ihres Werts nach 1 s in höchstens 0,25 s
//  R1 Abfangen aus fast quer: Drift mit gehaltener Handbremse auf mindestens 65° treiben, dann Tastatur-Gegenlenken (mit und ohne Gas) – Driftwinkel unter 10° nach höchstens 1 s, kein Pendeln über 15° zur anderen Seite
//  D7 (Fassung 7) nach Antwort 4: Einschlag 33–35° bei 30 km/h, 28–32° bei 80 km/h, 20–26° bei 150 km/h; gegenlenken im Drift bei 80 km/h über 30°
// Die Grip-Werte (Kurve, Bremsweg, Anzug, Bildrate) prüft weiter test/k3-fahren.cjs.
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const pfad = arg('--datei') ? require('path').resolve(arg('--datei')) : '../src/k3/fahren.js';
const F = require(pfad);
const WN = arg('--wagen') || 'klammer';
// Tempo der Proben je Wagen: v Drift, v5 Start für D5 und D1b, t5 Tempo nach 3 s (Anteil „etwas“ wie die Rostlaube 26–40 von 45 = 0,58–0,89), d4 Tempo für D4
const ZIEL = { klammer: { v: 50, v5: 45, t5: [26, 40], d4: [30, 50] }, sport: { v: 75, v5: 70, t5: [41, 62], d4: [40, 80], spitze: [200, 240], t100: [4, 5.5] } }[WN] || { v: 50, v5: 45, t5: [26, 40], d4: [30, 50] };
const W = F.WAGEN[WN], H = 1 / 60, frei = { frei: () => true, punktFrei: () => true, boden: () => 1 };
const f = [], z = [], grad = r => r * 180 / Math.PI;
const tempo = k => Math.hypot(k.vx, k.vy), beta = k => grad(Math.atan2(F.seit(k), Math.max(.5, Math.abs(F.laengs(k)))));
function start(kmh, gang, d = W) { const k = F.neuesAuto(d, 0, 0, 0); F.schalte(k, gang); F.setzeTempo(k, 0, -kmh / 3.6); return { k, L: new F.Lenker(k) }; }
function fahre(A, sek, ein, je) { const t0 = A.L.t; for (let t = 0; t < sek - 1e-9; t += H) { A.L.vorlauf(H, typeof ein === 'function' ? ein(A.L.t - t0, A.k) : ein, frei); if (je) je(A.k, A.L.t - t0); } }
// Einleiten nach links: lenk −1, Handbremse 0,5 s, Gas halb (Drift nach links ergibt einen positiven Driftwinkel: Bewegung rechts von der Wagennase)
const einleiten = (A, g) => fahre(A, .7, t => ({ gas: .5, lenk: -1, hand: t > .15 && t < .65, gang: g }));
// Tastatur-Fahrer: Gas voll; Driftwinkel über Ziel → gegenlenken (+1), deutlich darunter → einlenken (−1), sonst geradeaus
const fahrer = (ziel, g) => (t, k) => { const b = beta(k); return { gas: 1, gang: g, lenk: b > ziel + 4 ? 1 : b < ziel - 10 ? -1 : 0 }; };

// D1, D5, D2
let haelt = null;
{ let best = null;
  for (const [g, kmh] of [[2, ZIEL.v], [2, ZIEL.v5], [3, ZIEL.v]]) {
    const A = start(kmh, g); einleiten(A, g); const w = [];
    fahre(A, 3, fahrer(35, g), k => w.push(beta(k)));
    const mn = Math.min(...w), mx = Math.max(...w), ok = mn >= 25 && mx <= 50 && mx - mn <= 20;
    const r = { g, kmh, mn, mx, v: tempo(A.k) * 3.6, ok, A };
    if (!best || (ok && !best.ok)) best = r; if (ok && kmh === ZIEL.v5 && !haelt) haelt = r;
  }
  z.push(`D1 Drift halten (Tastatur): ${best.ok ? 'hält' : 'hält nicht'} – ${best.mn.toFixed(0)}–${best.mx.toFixed(0)}° über 3 s (Gang ${best.g}, ${best.kmh} km/h; Soll 25–50°, Schwankung ≤ 20°)`);
  if (!best.ok) f.push('D1 Drift halten');
  const h = haelt || best;   /* D5 „Tempo etwas“ ersetzt durch E2 (Antwort 21:25 „Kaum“) */
  // D2 Abfangen
  { const A = h.A, b0 = A.k.b; let t5 = null; fahre(A, 2.5, { gas: 0, lenk: 0, gang: h.g }, (k, t) => { if (t5 === null && Math.abs(beta(k)) < 5) t5 = t; });
    const dreh = Math.abs(grad(A.k.b - b0));
    z.push(`D2 Abfangen (Gas weg, Lenkung gerade): Driftwinkel unter 5° nach ${t5 === null ? '–' : t5.toFixed(2) + ' s'}, Drehung danach ${dreh.toFixed(0)}° (Soll ≤ 1,5 s, < 120°)`);
    if (!(t5 !== null && t5 <= 1.5 && dreh < 120)) f.push('D2 Abfangen'); } }
// D1b Bereich fester Einstellungen
{ let n = 0;
  /* seit Fassung 7 (Drift-Lenkung: der Wagen dreht, solange eingelenkt wird) auch feste Einlenk-Werte (negativ = in die Kurve); vorher nur 0 bis 1 (los bis gegen) */
  for (const g of [2, 3]) for (const gas of [.3, .5, .7, .85, 1]) for (const gegen of [-1, -.6, -.3, 0, .3, .6, 1]) {
    const A = start(ZIEL.v5, g); einleiten(A, g); const w = []; fahre(A, 1, { gas, lenk: gegen, gang: g }); fahre(A, 3, { gas, lenk: gegen, gang: g }, k => w.push(Math.abs(beta(k))));
    const mn = Math.min(...w), mx = Math.max(...w); if (mn >= 15 && mx <= 55 && mx - mn <= 20) n++; }
  z.push(`D1b feste Einstellungen, die 15–55° über 3 s halten: ${n} von 70 (Soll ≥ 6)`); if (n < 6) f.push('D1b Bereich'); }
// D3 Dreher bleibt
{ const A = start(ZIEL.v, 2), b0 = A.k.b; fahre(A, 3, t => ({ gas: .5, lenk: -1, hand: t > .15 && t < 1.2, gang: 2 })); const dreh = Math.abs(grad(A.k.b - b0));
  z.push(`D3 ohne Gegenlenken: Drehung ${dreh.toFixed(0)}° (Soll > 90°)`); if (!(dreh > 90)) f.push('D3 Dreher'); }
// D4 nur Handbremse
{ let mx = 0; for (const g of [1, 2]) for (const kmh of ZIEL.d4) { const A = start(kmh, g); fahre(A, 3, { gas: 1, lenk: -1, gang: g }, k => { mx = Math.max(mx, Math.abs(beta(k))); }); }
  z.push(`D4 Vollgas und voll eingelenkt ohne Handbremse (Gang 1/2, ${ZIEL.d4.join('/')} km/h): Schwimmwinkel bis ${mx.toFixed(1)}° (Soll < 15°)`); if (!(mx < 15)) f.push('D4 nur Handbremse'); }
// D6 Einleiten mittel
{ const w = kmh => { const A = start(kmh, 2); let mx = 0; fahre(A, 1.2, t => ({ gas: .3, lenk: -1, hand: t < .5, gang: 2 }), k => { mx = Math.max(mx, Math.abs(beta(k))); }); return mx; };
  const a = w(20), b = w(ZIEL.v); z.push(`D6 Handbremse 0,5 s: bei 20 km/h ${a.toFixed(0)}° (Soll < 25), bei ${ZIEL.v} km/h ${b.toFixed(0)}° (Soll > 25)`); if (!(a < 25 && b > 25)) f.push('D6 Einleiten'); }
// D7 Lenkeinschlag – gemessen als Kurvenradius bei kleinem Tempo ist zu ungenau; das Modul gibt den Einschlag aus (F.einschlag), sonst Formel von Fassung 5
{ const ein = F.einschlag || ((k, d, u) => k.steer * d.lenk_grad / (1 + (Math.abs(u) / (d.lenk_tempo || 14)) ** 2) * Math.PI / 180);
  const e = (kmh, steer, drift) => { const k = F.neuesAuto(W, 0, 0, 0); k.steer = steer; const u = kmh / 3.6; F.setzeTempo(k, drift ? u * Math.sin(drift) : 0, -u * Math.cos(drift || 0)); return Math.abs(grad(ein(k, W, F.laengs(k)))); };
  const a = e(30, -1), b = e(80, -1), c = e(150, -1), d = e(80, 1, 30 * Math.PI / 180);   /* Grenzen seit Fassung 7: 35° / rund 30° / 20–26° */
  z.push(`D7 Einschlag einlenken 30/80/150 km/h: ${a.toFixed(1)}° / ${b.toFixed(1)}° / ${c.toFixed(1)}° (Soll 33–35 / 30–34 / 24–29); gegenlenken im Drift 30° bei 80 km/h: ${d.toFixed(1)}° (Soll > 30)`);
  if (!(a >= 33 && a <= 35 && b >= 30 && b <= 34 && c >= 24 && c <= 29 && d > 30)) f.push('D7 Lenkeinschlag'); }   /* Fassung 7: 28–32 / 20–26 */
// E1, E2 enger Drift und Tempo
const bahn = (A, sek, ein) => { let s = 0, dth = 0, vor = null, px = A.k.x, py = A.k.y; fahre(A, sek, ein, k => { const th = Math.atan2(k.vx, -k.vy); if (vor !== null) { let d = th - vor; d = Math.atan2(Math.sin(d), Math.cos(d)); dth += d; } vor = th; s += Math.hypot(k.x - px, k.y - py); px = k.x; py = k.y; }); return Math.abs(dth) > .05 ? s / Math.abs(dth) : Infinity; };
{ const r = {};
  for (const [kmh, g] of [[45, 2], [75, WN === 'klammer' ? 3 : 2]]) { const A = start(kmh, g); einleiten(A, g); fahre(A, .5, fahrer(35, g)); r[kmh] = { R: bahn(A, 1.5, fahrer(35, g)), v: tempo(A.k) * 3.6 }; }
  z.push(`E1 enger Drift: Radius bei 45 km/h ${r[45].R.toFixed(1)} m (Soll 4–5), bei 75 km/h ${r[75].R.toFixed(1)} m (Soll ≤ 12)`); if (!(r[45].R >= 4 && r[45].R <= 5 && r[75].R <= 12)) f.push('E1 enger Drift');   /* Fassung 7: 6–8 und ≤ 15 */
  z.push(`E2 Tempo 2 s nach dem Einleiten aus 45 km/h: ${r[45].v.toFixed(0)} km/h = ${(r[45].v / 45 * 100).toFixed(0)} % (Soll ≥ 85 %)`); if (!(r[45].v / 45 >= .85)) f.push('E2 Tempo im Drift'); }
// E3 Grip-Kurve
{ const A = start(50, 2); let bm = 0; fahre(A, 1, { gas: .6, lenk: -1, gang: 2 }, k => { bm = Math.max(bm, Math.abs(beta(k))); }); let bm2 = 0; const R = bahn(A, 2, { gas: .6, lenk: -1, gang: 2 }); bm = Math.max(bm, Math.abs(beta(A.k)));
  z.push(`E3 Grip-Kurve 50 km/h voll eingelenkt: Radius ${R.toFixed(1)} m (Soll 8–10,5), Schwimmwinkel bis ${bm.toFixed(0)}° (Soll < 15), Tempo ${(tempo(A.k) * 3.6).toFixed(0)} km/h`); if (!(R >= 8 && R <= 10.5 && bm < 15)) f.push('E3 Grip-Kurve'); }   /* Fassung 7: ≤ 15 */
// E4 Lenkreaktion
{ const k = F.neuesAuto(W, 0, 0, 0); F.setzeTempo(k, 0, -50 / 3.6); let t90 = null; for (let i = 0; i < 120; i++) { F.teilSchritt(k, { lenk: 1, gang: 2 }, F.SCHRITT, frei); if (t90 === null && k.steer > .9) t90 = (i + 1) * F.SCHRITT; }
  z.push(`E4 Lenkung: 90 % Einschlag nach ${(t90 * 1000).toFixed(0)} ms (Soll ≤ 100)`); if (!(t90 <= .1 + 1e-9)) f.push('E4 Lenkung'); }
// E7 Ansprechen der Lenkung
{ const A = start(50, 2), w = []; fahre(A, 1, { gas: .4, lenk: 1, gang: 2 }, k => w.push(Math.abs(k.r))); const ziel = w[w.length - 1] * .63, i = w.findIndex(x => x >= ziel);
  z.push(`E7 Ansprechen: 63 % der Drehrate nach ${((i + 1) * H).toFixed(2)} s (Soll ≤ 0,25)`); if (!((i + 1) * H <= .25)) f.push('E7 Ansprechen'); }
// R1 Abfangen aus fast quer (65–80°): Drift einleiten, eingelenkt lassen bis mindestens 65°, dann Tastatur-Gegenlenken nach dem Driftwinkel
for (const gas of [1, 0]) { const A = start(45, 2); einleiten(A, 2); let t = 0; while (Math.abs(beta(A.k)) < 65 && t < 2) { fahre(A, H, { gas: 1, lenk: -1, hand: true, gang: 2 }); t += H; }   /* zu lange Handbremse: so steht man fast quer */
  const b0 = Math.abs(beta(A.k)); let t10 = null, gegen = 0, tt = 0;
  fahre(A, 2, (t, k) => { const b = beta(k); return { gas, gang: 2, lenk: b > 8 ? 1 : b < -8 ? -1 : 0 }; }, (k, t) => { const b = beta(k); if (t10 === null && Math.abs(b) < 10) t10 = t; if (b < 0) gegen = Math.max(gegen, -b); });
  z.push(`R1 Abfangen aus ${b0.toFixed(0)}° (Gas ${gas ? 'voll' : 'weg'}): unter 10° nach ${t10 === null ? '–' : t10.toFixed(2) + ' s'} (Soll ≤ 1), Pendeln zur anderen Seite bis ${gegen.toFixed(0)}° (Soll ≤ 15)`);
  if (!(b0 >= 60 && t10 !== null && t10 <= 1 && gegen <= 15)) f.push('R1 Abfangen (Gas ' + (gas ? 'voll' : 'weg') + ')'); }
// E6 90°-Ecke frei: wie der Fahrer im Welttest (Tastatur), Ziel: Fahrtrichtung 90° nach rechts
{ const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), A = start(45, 2), k = A.k; let ph = 1, th = 0, ueber = 0, voraus = 0, zeit = 0, y3 = null;
  for (let i = 0; i < 300; i++) { const vb = Math.atan2(k.vx, -k.vy), bt = wrap(vb - k.b), v = tempo(k), bo = Math.PI / 2; let e;
    if (ph === 1) { e = { gas: 1, lenk: 1, hand: 1, gang: 2 }; th += H; if (Math.abs(bt) > 15 / 57.3 || th >= .8) ph = 2; }
    else if (ph === 2) { e = { gas: 1, gang: 2, lenk: -bt > 40 / 57.3 ? -1 : wrap(bo - k.b) > 0 ? 1 : 0 }; if (wrap(bo - vb) < 12 / 57.3) ph = 3; }
    else { if (y3 === null) y3 = k.y; const q = k.y - y3, eh = wrap(bo - k.b) + Math.atan(-q / Math.max(4, v * .5));   /* Linie, auf der der Wagen die Ecke verlässt (freie Fläche, keine Straße); rechts davon positiv – bis 22:50 falsch herum (q = −y), der Fahrer lenkte von der Linie weg */ e = { gas: v < 12.5 ? 1 : 0, gang: 2, lenk: eh > .06 ? 1 : eh < -.06 ? -1 : 0 }; ueber = Math.max(ueber, -wrap(bo - k.b)); zeit += H; if (zeit > 3) break; }
    fahre(A, H, e); voraus = Math.max(voraus, -k.y); }
  const rest = Math.abs(wrap(Math.PI / 2 - k.b)) * 57.3;
  z.push(`E6 90°-Ecke: Nase überschießt bis ${(ueber * 57.3).toFixed(0)}° (Soll ≤ 25), danach ${rest.toFixed(0)}° neben der Richtung (Soll < 10), Platz voraus ${voraus.toFixed(1)} m (Soll ≤ 12)`);
  if (!(ueber <= 25 / 57.3 && rest < 10 && voraus <= 12)) f.push('E6 Ecke'); }
// D8 alle Wagen
{ const alt = ['klammer', 'kritz', 'limo', 'sport', 'van', 'taxi', 'bus', 'truck', 'moped', 'eis', 'sani', 'cop', 'panzer', 'kuli', 'filz', 'leucht', 'crew'];
  const topAlt = { klammer: 7, kritz: 9.4, limo: 11.4, sport: 16.5, van: 8, taxi: 11.2, bus: 6.2, truck: 6, moped: 9.6, eis: 7, sani: 11, cop: 9.2, panzer: 5, kuli: 13.6, filz: 10.8, leucht: 14.2, crew: 14 };
  const fehlt = alt.filter(n => !F.WAGEN[n]); let schlecht = [], wege = [];
  for (const n of alt.filter(n => F.WAGEN[n])) { const d = F.WAGEN[n];
    if (!(d.masse > 200 && d.masse < 40000 && d.laenge > 1.5 && d.laenge < 14 && d.spitze_kmh > 20 && d.lenk_grad >= 20 && d.lenk_grad <= 45)) schlecht.push(n + ' Werte');
    const A = start(0, 1, d); let nan = false; fahre(A, 15, t => ({ gas: 1, gang: t < 4 ? 1 : t < 8 ? 2 : 3, lenk: Math.sin(t) * .5 }), k => { if (!isFinite(k.x + k.vx + k.r)) nan = true; }); if (nan) schlecht.push(n + ' NaN');
    const B = start(50, 3, d), x0 = B.k.y; fahre(B, 6, { brems: 1, gang: 3 }); const weg = Math.abs(B.k.y - x0); wege.push(n + ' ' + weg.toFixed(1)); if (!(weg >= 8 && weg <= 22)) schlecht.push(n + ' Bremsweg ' + weg.toFixed(1)); }
  const da = alt.filter(n => F.WAGEN[n]); let rang = 0;
  for (const a of da) for (const b of da) if (topAlt[a] < topAlt[b] && !(F.WAGEN[a].spitze_kmh <= F.WAGEN[b].spitze_kmh)) rang++;
  z.push(`D8 Wagen: ${da.length} von 17 in der Tabelle${fehlt.length ? ' (fehlt: ' + fehlt.join(', ') + ')' : ''}; Rangfolge der Spitze verletzt: ${rang}; Befunde: ${schlecht.length ? schlecht.join('; ') : 'keine'}`);
  if (fehlt.length || rang || schlecht.length) f.push('D8 Wagen'); }

// D9 Grundwerte für andere Wagen (die Rostlaube prüft test/k3-fahren.cjs): Spitze mit Hochschalten, 0–100 mit Automatik, Bremsweg aus 50 km/h
if (ZIEL.spitze) { const k = F.neuesAuto(W, 0, 0, 0); F.automatik(k, true); const A = { k, L: new F.Lenker(k) }; let t100 = null;
  fahre(A, 60, { gas: 1 }, (k, t) => { if (t100 === null && tempo(k) * 3.6 >= 100) t100 = t; }); const sp = tempo(k) * 3.6;
  const B = start(50, 3), y0 = B.k.y; fahre(B, 6, { brems: 1, gang: 3 }); const weg = Math.abs(B.k.y - y0);
  z.push(`D9 ${W.name}: Spitze ${sp.toFixed(0)} km/h (Soll ${ZIEL.spitze.join('–')}), 0–100 ${t100 === null ? 'nie' : t100.toFixed(1) + ' s'} (Soll ${ZIEL.t100.join('–')}), Bremsweg aus 50 km/h ${weg.toFixed(1)} m (Soll 8–14)`);
  if (!(sp >= ZIEL.spitze[0] && sp <= ZIEL.spitze[1] && t100 !== null && t100 >= ZIEL.t100[0] && t100 <= ZIEL.t100[1] && weg >= 8 && weg <= 14)) f.push('D9 Grundwerte'); }
console.log(`Wagen: ${W.name} (${WN})`);
console.log(z.join('\n'));
console.log(f.length ? `DRIFT: ${f.length} nicht bestanden – ${f.join(', ')}` : 'DRIFT: ok');
process.exitCode = f.length ? 1 : 0;
