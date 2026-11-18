// THE BLOCK – Fahrphysik Karte 3 ohne Welt (Fassung 3: Physik des alten Spiels; Auftrag 2026-11-18-1404, Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 8).
// Aufruf: node test/k3-fahren.cjs [--gegenprobe]
// Vergleich ist die echte Formel aus alt/src/40-world.js (stepCar, CARS, GEARS – aus der Datei gelesen und mit Platzhaltern ausgeführt, ohne Welt);
// die Eingabe wie in alt/src/60-game.js (Lenkung weich mit dt·12, im R-Gang Gas rückwärts). 1 Kachel = 2,5 m.
// Prüft: (1) gleich bei jeder Bildrate; (2) Treue: Bahn auf Karte 3 höchstens 5 cm neben der alten Formel; (3) Spitze je Gang 42/70/100 %, S bremst nur, R fährt rückwärts;
// (4) Handbremse erzeugt Querschlupf über 2 m/s. --gegenprobe: Haftung um 10 % verstellt – dann muss die Treue verletzt sein.
const fs = require('fs'), path = require('path');
const GEGEN = process.argv.includes('--gegenprobe');
const F = require('../src/k3/fahren.js'), M = F.KACHEL;

// --- die alte Formel, gelesen aus alt/src/40-world.js ---
function alteFormel() {
  const src = fs.readFileSync(path.join(__dirname, '../alt/src/40-world.js'), 'utf8'), L = src.split('\n');
  const kopf = L.slice(L.findIndex(z => z.startsWith('const CARS={')), L.findIndex(z => z.startsWith('const GEARS=')) + 1).join('\n');
  const i = src.indexOf('function stepCar(c,dt){'), j = src.indexOf('\nfunction ', i + 10), step = src.slice(i, j);
  const { cos, sin, hypot, abs, exp, min, max, sqrt, atan2 } = Math; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const GANGS = [0, 1, 2, 3].map(() => ({ color: '#000', dark: '#000' })), PREIS = { schrott: {} };
  const Game = { car: null, seat: 'drive', t: 0, onLand() {}, onJump() {}, slowmo() {} }, World = { L: { w: 1e9, h: 1e9 }, chunks: { mark() {} } }, Fx = {}, Snd = { play() {} }, T = { WATER: -99, RAMPN: -50, RAMPW: -49 };
  const tileAt = () => 0, surfaceAt = () => 1, isOnScreen = () => false, collideTiles = () => {}, carStatus = () => {}, sinkCar = () => {}, damageCar = () => {}, angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), DIRS = [], rnd = () => 0, random = () => 1;
  return eval(kopf.replace(/^const /gm, 'var ') + '\n' + step + '\n;({ CARS, GEARS, stepCar, Game })');
}
const A = alteFormel();

// Eingabefolge (Spielzeit t): Gänge hoch, Lenken, Handbremse, Bremsen, Runterschalten (Motorbremse), R-Gang
const folge = t => {
  const gang = t < 3 ? 1 : t < 6 ? 2 : t < 12 ? 3 : t < 15 ? 1 : 'R';
  return { gang, gas: (t < 11 || (t > 12.5 && t < 14) || t > 15.5) ? 1 : 0, brems: t >= 11 && t < 12 ? 1 : 0, lenk: t > 7 ? Math.sin(t * 0.9) : 0, hand: t > 9 && t < 9.7 };
};
// alte Formel mit derselben Eingabe, Schritt 1/120 s; Lage alle 1/30 s
function alteFahrt(dauer) {
  const c = { d: A.CARS.klammer, x: 1000, y: 1000, a: -Math.PI / 2, vx: 0, vy: 0, av: 0, z: 0, gear: 1, thr: 0, brk: 0, steer: 0, hb: false, driver: 1 }; A.Game.car = c;
  const bahn = [], h = 1 / 120;
  for (let n = 0; n < Math.round(dauer * 120); n++) { const e = folge(Math.floor(n / 4) / 30); c.gear = e.gang; c.thr = c.gear === 'R' ? -e.gas : e.gas; c.brk = e.brems; c.steer += (e.lenk - c.steer) * Math.min(1, h * 12); c.hb = e.hand;
    A.stepCar(c, h); if (n % 4 === 3) bahn.push([c.x * M, c.y * M]); }
  return bahn;
}
const frei = { frei: () => true, punktFrei: () => true };
function fahrt(dauer, bild, werte) { const k = F.neuesAuto(werte || F.WAGEN.klammer, 1000 * M, 1000 * M, 0), L = new F.Lenker(k); let t = 0; while (t < dauer - 1e-9) { L.vorlauf(bild, folge, frei); t += bild; } return k; }
const f = [], z = [];
// (2) Treue: Schritt für Schritt (1/30 s) vergleichen
{ const alt = alteFahrt(20), werte = GEGEN ? Object.assign({}, F.WAGEN.klammer, { grip: F.WAGEN.klammer.grip * 1.1 }) : F.WAGEN.klammer;
  const k = F.neuesAuto(werte, 1000 * M, 1000 * M, 0), L = new F.Lenker(k); let ab = 0;
  for (let i = 0; i < alt.length; i++) { L.vorlauf(1 / 30, folge, frei); ab = Math.max(ab, Math.hypot(k.x - alt[i][0], k.y - alt[i][1])); }
  z.push(`Treue zur alten Formel über 20 s (Gänge, Lenken, Handbremse, Bremse, Runterschalten, R): höchstens ${ab.toFixed(3)} m auseinander (Soll ≤ 0,05)`);
  if (!(ab <= 0.05)) f.push('Treue'); }
if (GEGEN) { const ok = f.includes('Treue'); console.log(z.join('\n')); console.log(ok ? 'GEGENPROBE: schlägt an' : 'GEGENPROBE: schlägt NICHT an'); process.exit(ok ? 0 : 1); }
// (1) Bildrate
{ const a = fahrt(20, 1 / 20), b = fahrt(20, 1 / 60), c = fahrt(20, 1 / 144);
  const ab = Math.max(Math.hypot(a.x - b.x, a.y - b.y), Math.hypot(c.x - b.x, c.y - b.y));
  z.push(`Bildrate: Lage nach 20 s bei 20 / 60 / 144 Bildern je Sekunde bis ${ab.toFixed(3)} m auseinander (Soll ≤ 0,1)`); if (!(ab <= 0.1)) f.push('Bildrate'); }
// (3) Gänge: Spitze je Gang, S bremst nur, R rückwärts
{ const W = F.WAGEN.klammer, spitze = W.top * M; const v = [], va = [];
  for (const g of [1, 2, 3]) { const k = F.neuesAuto(W, 0, 0, 0), L = new F.Lenker(k); for (let i = 0; i < 30 * 25; i++) L.vorlauf(1 / 30, { gang: g, gas: 1 }, frei); v.push(F.laengs(k));
    const c = { d: A.CARS.klammer, x: 1000, y: 1000, a: 0, vx: 0, vy: 0, av: 0, z: 0, gear: g, thr: 1, brk: 0, steer: 0, hb: false, driver: 1 }; A.Game.car = c; for (let n = 0; n < 120 * 25; n++) A.stepCar(c, 1 / 120); va.push(Math.hypot(c.vx, c.vy) * M); }
  // Soll: wie die alte Formel (± 1 %); dort bremst der Luftwiderstand vor der Spitze, darum nicht ganz 42/70/100 %
  z.push(`Spitze je Gang: ${v.map((x, i) => (i + 1) + ': ' + Math.round(x * 3.6) + ' km/h (' + Math.round(x / spitze * 100) + ' %; alte Formel ' + Math.round(va[i] * 3.6) + ')').join(', ')}`);
  if (v.some((x, i) => Math.abs(x - va[i]) > va[i] * .01)) f.push('Gänge');
  const k = F.neuesAuto(W, 0, 0, 0), L = new F.Lenker(k); for (let i = 0; i < 90; i++) L.vorlauf(1 / 30, { gang: 1, brems: 1 }, frei);
  const sNur = F.laengs(k); for (let i = 0; i < 90; i++) L.vorlauf(1 / 30, { gang: 'R', gas: 1 }, frei); const r = F.laengs(k);
  z.push(`S im Stand: ${sNur.toFixed(2)} m/s (Soll 0), R-Gang mit Gas: ${r.toFixed(1)} m/s (Soll < −1)`); if (Math.abs(sNur) > 0.01 || !(r < -1)) f.push('Bremse/Rückwärts'); }
// (4) Handbremse: Querschlupf
{ const k = F.neuesAuto(F.WAGEN.klammer, 0, 0, 0), L = new F.Lenker(k); for (let i = 0; i < 30 * 8; i++) L.vorlauf(1 / 30, { gang: 3, gas: 1 }, frei);
  const v0 = F.laengs(k); let schlupf = 0; for (let i = 0; i < 30; i++) { L.vorlauf(1 / 30, { gang: 3, gas: 0, lenk: 1, hand: true }, frei); schlupf = Math.max(schlupf, Math.abs(F.seit(k))); }
  z.push(`Handbremse aus ${Math.round(v0 * 3.6)} km/h: Querschlupf bis ${schlupf.toFixed(1)} m/s (Soll > 2)`); if (!(schlupf > 2)) f.push('Handbremse'); }
// zur Auskunft: Werte der Rostlaube in Metern
{ const W = F.WAGEN.klammer; const k = F.neuesAuto(W, 0, 0, 0), L = new F.Lenker(k); let t = 0, g = 1;
  while (F.laengs(k) < 50 / 3.6 && t < 20) { g = F.laengs(k) > W.top * M * .4 ? (F.laengs(k) > W.top * M * .68 ? 3 : 2) : 1; L.vorlauf(1 / 30, { gang: g, gas: 1 }, frei); t += 1 / 30; }
  const x0 = k.x, y0 = k.y; let n = 0; while (F.laengs(k) > 0.05 && n++ < 900) L.vorlauf(1 / 30, { gang: g, brems: 1 }, frei);
  z.push(`Auskunft Rostlaube: 0–50 km/h in ${t.toFixed(1)} s (mit Hochschalten), Bremsweg aus 50 km/h ${Math.hypot(k.x - x0, k.y - y0).toFixed(1)} m`); }
console.log(z.join('\n')); console.log(f.length ? 'FAHREN: ' + f.length + ' Befunde (' + f.join(', ') + ')' : 'FAHREN: ok');
process.exit(f.length ? 1 : 0);
