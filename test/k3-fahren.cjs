// THE BLOCK – Fahrphysik Karte 3 ohne Welt (Auftrag 2026-11-18-1155, Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 3).
// Aufruf: node test/k3-fahren.cjs [--alt]
//   --alt: misst das Modell vor dem Umbau (Nachbildung von fahren(dt) aus tools/welt_motor.html, Stand 18.11. vormittags) – Ausgangswert.
// Prüft: gleich bei jeder Bildrate; 0–50 km/h in 5–7 s; Bremsweg aus 50 km/h 12–16 m; Wendekreis bei 10 km/h 9,5–11 m;
// Handbremse: aus 50 km/h mit voller Lenkung dreht der Wagen in 1,5 s mindestens 60° mehr als ohne Handbremse.
const ALT = process.argv.includes('--alt');
const frei = { frei: () => true, punktFrei: () => true };              // ohne Welt: nirgends eine Wand

// --- Nachbildung des alten Modells (nur Formeln, ohne Stoß) ---
function altNeu(x = 0, y = 0, b = 0) { return { x, y, b, v: 0, lenk: 0 }; }
function altSchritt(k, e, dt) {
  const gas = e.gas, lk = e.lenk, hb = e.hand;
  if (gas > 0) k.v += (k.v < 0 ? 9 : 4.4 * (1 - Math.max(0, k.v) / 31)) * dt; else if (gas < 0) k.v -= (k.v > 0 ? 8.5 : 2.4) * dt;
  k.v -= k.v * (.045 + (hb ? 2.6 : 0)) * dt; if (!gas) k.v -= Math.sign(k.v) * Math.min(Math.abs(k.v), .7 * dt); k.v = Math.max(-6, Math.min(31, k.v));
  const zl = lk * (.6 / (1 + Math.abs(k.v) * .1)); k.lenk += (zl - k.lenk) * Math.min(1, dt * 7);
  const n = Math.max(1, Math.ceil(Math.abs(k.v) * dt / .35));
  for (let i = 0; i < n; i++) { const d = dt / n, nb = k.b + k.v / 2.4 * Math.tan(k.lenk) * d; k.x += Math.sin(nb) * k.v * d; k.y -= Math.cos(nb) * k.v * d; k.b = nb; }
}
// --- gemeinsame Hülle: Bild für Bild fahren, mit der Bildzeit dt ---
let F = null; if (!ALT) F = require('../src/k3/fahren.js');
function auto() { return ALT ? altNeu() : F.neuesAuto(F.KLEINWAGEN, 0, 0, 0); }
function tempo(k) { return ALT ? k.v : F.laengs(k); }
function fahrer(k) { const L = ALT ? null : new F.Lenker(k); let t = 0; return (e, dt) => { if (ALT) altSchritt(k, typeof e === 'function' ? e(t) : e, dt); else L.vorlauf(dt, e, frei); t += dt; }; }   // e: Eingabe oder Funktion der Zeit (neu: Spielzeit des Schritts, alt: Zeit des Bilds)

const f = []; const z = [];
// 1. Bildrate: 20 s, Gas und Lenken nach fester Zeitfolge
function fahrt(dt) { const k = auto(), s = fahrer(k), e = t => ({ gas: t < 12 ? 1 : -1, lenk: Math.sin(t * 0.7), hand: t > 15 && t < 16 }); let t = 0; while (t < 20 - 1e-9) { s(e, dt); t += dt; } return k; }
const L20 = fahrt(1 / 20), L60 = fahrt(1 / 60), L144 = fahrt(1 / 144);
const ab = Math.max(Math.hypot(L20.x - L60.x, L20.y - L60.y), Math.hypot(L144.x - L60.x, L144.y - L60.y));
z.push(`Bildrate: Lage nach 20 s bei 20 / 60 / 144 Bildern je Sekunde bis ${ab.toFixed(2)} m auseinander (Soll ≤ 0,1)`); if (!(ab <= 0.1)) f.push('Bildrate');
// 2. 0–50 km/h
{ const k = auto(), s = fahrer(k); let t = 0; while (tempo(k) < 50 / 3.6 && t < 30) { s({ gas: 1, lenk: 0 }, 1 / 60); t += 1 / 60; }
  z.push(`0–50 km/h in ${t.toFixed(1)} s (Soll 5–7)`); if (!(t >= 5 && t <= 7)) f.push('Beschleunigung'); }
// 3. Bremsweg aus 50 km/h
{ const k = auto(), s = fahrer(k); let t = 0; while (tempo(k) < 50 / 3.6 && t < 30) { s({ gas: 1, lenk: 0 }, 1 / 60); t += 1 / 60; }
  const x0 = k.x, y0 = k.y; let n = 0; while (tempo(k) > 0.05 && n++ < 3000) s({ gas: -1, lenk: 0 }, 1 / 60);
  const d = Math.hypot(k.x - x0, k.y - y0); z.push(`Bremsweg aus ${(tempo(k) * 0 + 50)} km/h: ${d.toFixed(1)} m (Soll 12–16)`); if (!(d >= 12 && d <= 16)) f.push('Bremsweg'); }
// 4. Wendekreis bei 10 km/h, volle Lenkung rechts: Tempo halten, Kreisdurchmesser aus der Bahn
{ const k = auto(), s = fahrer(k); const P = [];
  for (let t = 0; t < 40; t += 1 / 60) { const v = tempo(k); s({ gas: v < 10 / 3.6 ? 1 : (v > 10.5 / 3.6 ? -0.3 : 0), lenk: 1 }, 1 / 60); if (t > 15) P.push([k.x, k.y]); }
  let d = 0; for (let i = 0; i < P.length; i += 7) for (let j = i; j < P.length; j += 7) d = Math.max(d, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]));
  z.push(`Wendekreis bei 10 km/h: ${d.toFixed(1)} m (Soll 9,5–11)`); if (!(d >= 9.5 && d <= 11)) f.push('Wendekreis'); }
// 5. Handbremse: aus 50 km/h 1,5 s volle Lenkung, einmal mit, einmal ohne Handbremse
function dreh(hand) { const k = auto(), s = fahrer(k); let t = 0; while (tempo(k) < 50 / 3.6 && t < 30) { s({ gas: 1, lenk: 0 }, 1 / 60); t += 1 / 60; }
  const b0 = k.b; for (let i = 0; i < 90; i++) s({ gas: 0, lenk: 1, hand }, 1 / 60); return (k.b - b0) * 180 / Math.PI; }
{ const mit = dreh(true), ohne = dreh(false); z.push(`Handbremse: Drehung in 1,5 s mit ${mit.toFixed(0)}°, ohne ${ohne.toFixed(0)}° (Soll: mit ≥ ohne + 60°)`); if (!(mit >= ohne + 60)) f.push('Handbremse'); }

console.log((ALT ? 'Altes Modell (Ausgangswert)\n' : '') + z.join('\n'));
console.log(f.length ? 'FAHREN: ' + f.length + ' Befunde (' + f.join(', ') + ')' : 'FAHREN: ok');
process.exit(f.length ? 1 : 0);
