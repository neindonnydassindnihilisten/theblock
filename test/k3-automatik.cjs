// THE BLOCK – Rückwärts im Automatik-Modus auf S (Auftrag 2026-11-18-2243-fahren, „rückwärtsfahren (R) im automatikmodus auf die taste S“, Auswahl „Wie GTA“). Geschrieben vor dem Bau.
// Aufruf: node test/k3-automatik.cjs [--datei <fahren.js>]
// A1 Automatik, 30 km/h, S halten: der Wagen bremst bis zum Stand, ohne vorher rückwärts zu rollen; S weiter halten → nach höchstens 0,6 s im Stand Gang R, dann rückwärts; nach 3 s 10–40 km/h rückwärts
// A2 dann W: der Wagen bremst (rückwärts langsamer), steht, schaltet auf Gang 1 und fährt vorwärts – nach höchstens 2 s über 5 km/h vorwärts
// A3 ohne Automatik: S im Stand bewegt nichts (wie bisher), Gang bleibt 1
// A4 Automatik, S im Stand nur kurz (0,15 s) antippen: kein Gang R
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const F = require(arg('--datei') ? require('path').resolve(arg('--datei')) : '../src/k3/fahren.js');
const frei = { frei: () => true, punktFrei: () => true, boden: () => 1 }, H = 1 / 60, f = [], z = [];
const neu = (kmh, auto) => { const k = F.neuesAuto(F.WAGEN.klammer, 0, 0, 0); if (auto) F.automatik(k, true); F.schalte(k, 1); F.setzeTempo(k, 0, -kmh / 3.6); return { k, L: new F.Lenker(k) }; };
const fahre = (A, sek, ein, je) => { for (let t = 0; t < sek - 1e-9; t += H) { A.L.vorlauf(H, ein, frei); if (je) je(A.k, t + H); } };
// A1
const A = neu(30, true); let minU = 99, tStand = null, tR = null;
fahre(A, 6, { brems: 1 }, (k, t) => { const u = F.laengs(k); if (tR === null) minU = Math.min(minU, u); if (tStand === null && Math.abs(u) < .3) tStand = t; if (tR === null && k.gear === 'R') tR = t; });
const rueck = -F.laengs(A.k) * 3.6;
z.push(`A1 S halten aus 30 km/h: steht nach ${tStand === null ? '–' : tStand.toFixed(2) + ' s'}, vorher rückwärts bis ${Math.max(0, -minU * 3.6).toFixed(1)} km/h (Soll 0,0–1), Gang R ${tR === null ? 'nie' : (tR - tStand).toFixed(2) + ' s nach dem Stand'} (Soll ≤ 0,6), danach rückwärts ${rueck.toFixed(0)} km/h (Soll 10–40)`);
if (!(tStand !== null && -minU * 3.6 <= 1 && tR !== null && tR - tStand <= .6 && rueck >= 10 && rueck <= 40)) f.push('A1 rückwärts mit S');
// A2
let tVor = null, schnellerRueck = false, vorher = rueck;
fahre(A, 3, { gas: 1 }, (k, t) => { const u = F.laengs(k); if (u < 0 && -u * 3.6 > vorher + .5) schnellerRueck = true; vorher = Math.max(0, -u * 3.6); if (tVor === null && u * 3.6 > 5 && k.gear !== 'R') tVor = t; });
z.push(`A2 dann W: vorwärts über 5 km/h nach ${tVor === null ? 'nie' : tVor.toFixed(2) + ' s'} (Soll ≤ 2), rückwärts erst schneller geworden: ${schnellerRueck} (Soll false), Gang ${A.k.gear}`);
if (!(tVor !== null && tVor <= 2 && !schnellerRueck)) f.push('A2 W vorwärts');
// A3
{ const B = neu(0, false); fahre(B, 2, { brems: 1 }); const w = Math.hypot(B.k.x, B.k.y); z.push(`A3 ohne Automatik, S im Stand 2 s: ${w.toFixed(3)} m bewegt (Soll 0), Gang ${B.k.gear} (Soll 1)`); if (!(w < .01 && B.k.gear === 1)) f.push('A3 ohne Automatik'); }
// A4
{ const C = neu(0, true); fahre(C, .15, { brems: 1 }); fahre(C, 1, {}); z.push(`A4 Automatik, S kurz antippen im Stand: Gang ${C.k.gear} (Soll nicht R)`); if (C.k.gear === 'R') f.push('A4 Antippen'); }
console.log(z.join('\n')); console.log(f.length ? `AUTOMATIK: ${f.length} nicht bestanden – ${f.join(', ')}` : 'AUTOMATIK: ok'); process.exitCode = f.length ? 1 : 0;
