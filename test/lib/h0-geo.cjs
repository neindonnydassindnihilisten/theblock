// THE BLOCK – Strang H, H0: kleine Geometrie für Prüfung und Muster (Punkt im Vieleck, Abstand zur Strecke, Schnitt zweier Strecken).
const drin = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j];
  if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const abst = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1e-12; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
const randAbst = (P, x, z) => { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, abst(x, z, P[i], P[(i + 1) % P.length])); return m; };
// Schnitt Strecke p→q mit Strecke a→b: Anteil t auf p→q oder null
const schnitt = (p, q, a, b) => { const rx = q[0] - p[0], rz = q[1] - p[1], sx = b[0] - a[0], sz = b[1] - a[1], d = rx * sz - rz * sx; if (Math.abs(d) < 1e-12) return null;
  const t = ((a[0] - p[0]) * sz - (a[1] - p[1]) * sx) / d, u = ((a[0] - p[0]) * rz - (a[1] - p[1]) * rx) / d; return (t >= 0 && t <= 1 && u >= 0 && u <= 1) ? t : null; };
const flaeche = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
// Wand i: Richtung d (A→B), Normale n ins Haus (über Punkt-im-Vieleck geprüft, nicht über die Drehrichtung allein)
const wand = (P, i, c) => { const A = P[i], B = P[(i + 1) % P.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
  let n = [-d[1], d[0]]; const m = c || [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!drin(P, m[0] + n[0] * 0.2, m[1] + n[1] * 0.2)) n = [d[1], -d[0]]; return { A, B, l, d, n }; };
module.exports = { drin, abst, randAbst, schnitt, flaeche, wand };
