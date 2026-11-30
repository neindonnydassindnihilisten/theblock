// THE BLOCK – Prüfung „kein Riss zwischen Bodenplatten“ (Spur E, Lauf 3, Behebung des zweiten Prüfers N4a/N5, Befund 14; Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 14). AUSBAU-E.
// Befund: an der Naht zweier Emporenplatten im Kesselhaus (653,90 | 1257,02) lieferte boden() den Hallenboden 6 m tiefer – die Figur fiele von der Empore.
// Die Rasterprüfungen (V2 0,25 m, I-Raster) trafen die Naht nie. Hier wird jede Naht selbst abgetastet. Vor der Behebung geschrieben (Ausgangswert rot).
// Aufruf: node test/k3-innen-naehte.cjs [--kern <pfad>] [--still]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), still = arg.includes('--still');
const KERN = arg.includes('--kern') ? path.resolve(arg[arg.indexOf('--kern') + 1]) : path.join(ROOT, 'src/k3/innen.js');
const DATEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'));
// Sollwerte (eigene Tabelle, F66): Abtastung längs jeder Naht alle 2 cm, quer dazu ±5 mm; Fall = Boden mehr als 5 cm unter der Platte; Zufallspunkte je Platte
const SOLL = { schritt: .02, quer: [-.005, -.002, -.001, 0, .001, .002, .005], fall: .05, aussen: .01, zufall: 4000, rand: .008, min_naehte: 10 };
const PRUEF = ['B1 an jeder Naht zweier Bodenplatten (und Treppe–Platte) trägt der Boden', 'B2 jeder Punkt jeder Platte trägt (Zufall, auch dicht am Rand innen)', 'B3 außen an der Empore (zur Halle hin) trägt nichts mehr als 1 cm'];
const ERG = []; const pruef = (n, ok, info) => { ERG.push(ok); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + n + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + n); };
const ende = () => { const n = ERG.filter(Boolean).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); };
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ')'); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
const randAbst = (x, z, P) => Math.min(...P.map((p, i) => segAbst(x, z, p, P[(i + 1) % P.length])));
const flaeche = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
let IN; try { IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Kern lädt nicht'])); ende(); }
const W = IN.erstelle(JSON.parse(JSON.stringify(DATEN)));
// Höhe einer Treppe an (x, z) – eigene Rechnung aus den Daten (Fuß a, Richtung d, Länge l)
const treppeY = (t, x, z) => { const s = Math.max(0, Math.min(t.l, (x - t.a[0]) * t.d[0] + (z - t.a[1]) * t.d[1])); return t.y0 + (t.y1 - t.y0) * s / t.l; };
// Tragende Flächen eines Raums: Platten (Höhe fest) und Treppen (Höhe nach Lage)
const traeger = r => [...r.boeden.map(b => ({ p: b.p, y: () => b.y, name: 'Platte ' + (b.ebene || 0) + ' ' + b.y })), ...r.treppen.map(t => ({ p: t.p, y: (x, z) => treppeY(t, x, z), name: t.id }))];
let naehte = 0; const f1 = [], f2 = [], f3 = [], info = [];
for (const r of DATEN.raeume) {
  const T = traeger(r); let nr = 0;
  for (const A of T) { const P = A.p, sgn = Math.sign(flaeche(P)) || 1;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
      const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz * sgn, nz = -ux * sgn;       // Normale nach außen (bei Umlauf gegen den Uhrzeiger: rechts der Kante)
      let naht = false;
      for (let s = SOLL.schritt / 2; s < L; s += SOLL.schritt) { const x = a[0] + ux * s, z = a[1] + uz * s, y = A.y(x, z);
        // Naht: knapp außerhalb von A liegt eine andere tragende Fläche auf gleicher Höhe (±2 cm)
        const ox = x + nx * SOLL.aussen, oz = z + nz * SOLL.aussen, ix = x - nx * SOLL.aussen, iz = z - nz * SOLL.aussen;
        const B = T.find(Q => Q !== A && (imPoly(ox, oz, Q.p) || imPoly(ix, iz, Q.p) && !imPoly(ix, iz, A.p)) && Math.abs(Q.y(ox, oz) - y) < .02);
        if (!B) continue; naht = true;
        for (const q of SOLL.quer) { const px = x + nx * q, pz = z + nz * q, g = W.boden(px, pz, y);
          if (g === null || g < y - SOLL.fall) { if (f1.length < 40) f1.push(r.id + ': Naht ' + A.name + ' / ' + B.name + ' bei (' + px.toFixed(3) + ' | ' + pz.toFixed(3) + '): Boden ' + (g === null ? 'keiner' : (g - y).toFixed(2) + ' m')); else f1.length++; } } }
      if (naht) { nr++; naehte++; } } }
  // B2: Zufallspunkte in jeder Platte (fester Zufall), auch 1–8 mm vom Rand innen
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const b of r.boeden) { const xs = b.p.map(p => p[0]), zs = b.p.map(p => p[1]), xa = Math.min(...xs), xb = Math.max(...xs), za = Math.min(...zs), zb = Math.max(...zs);
    let n = 0; for (let k = 0; k < SOLL.zufall * 20 && n < SOLL.zufall; k++) { const x = xa + rnd() * (xb - xa), z = za + rnd() * (zb - za); if (!imPoly(x, z, b.p)) continue; if (n % 4 === 0 && randAbst(x, z, b.p) > SOLL.rand) continue; n++;
      const g = W.boden(x, z, b.y); if (g === null || g < b.y - SOLL.fall) { if (f2.length < 40) f2.push(r.id + ': Platte ' + b.y + ' bei (' + x.toFixed(3) + ' | ' + z.toFixed(3) + '): Boden ' + (g === null ? 'keiner' : (g - b.y).toFixed(2) + ' m')); else f2.length++; } } }
  // B3: Rand der Empore zur Halle (Kante ohne Nachbarplatte, Ebene > 0): 3 cm außerhalb trägt die Empore nicht mehr (Toleranz darf nicht in den Luftraum wachsen)
  for (const b of r.boeden.filter(q => q.ebene > 0)) { const P = b.p, sgn = Math.sign(flaeche(P)) || 1;
    for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < .5) continue; const ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, nx = uz * sgn, nz = -ux * sgn;
      for (let s = .25; s < L - .25; s += .5) { const x = a[0] + ux * s + nx * .03, z = a[1] + uz * s + nz * .03;
        if (T.some(Q => imPoly(x, z, Q.p) && Math.abs(Q.y(x, z) - b.y) < .6) || !imPoly(x, z, r.umriss)) continue;
        const g = W.boden(x, z, b.y); if (g !== null && g > b.y - SOLL.fall) f3.push(r.id + ': 3 cm neben der Empore (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ') trägt noch ' + g.toFixed(2)); } } }
  info.push(r.id + ': ' + nr + ' Nähte');
}
pruef(PRUEF[0], !f1.length && naehte >= SOLL.min_naehte, f1.length ? [f1.length + ' Stellen ohne Boden'].concat(f1) : [naehte + ' Nähte abgetastet (alle ' + SOLL.schritt * 100 + ' cm, quer ±5 mm), überall Boden'].concat(info.filter(s => !s.endsWith(': 0 Nähte'))));
pruef(PRUEF[1], !f2.length, f2.length ? [f2.length + ' Punkte ohne Boden'].concat(f2) : ['je Platte ' + SOLL.zufall + ' Zufallspunkte, ein Viertel davon höchstens ' + SOLL.rand * 1000 + ' mm vom Rand: überall Boden']);
pruef(PRUEF[2], !f3.length, f3.length ? f3 : ['außen an jeder Emporenkante 3 cm daneben: kein Boden auf Emporenhöhe']);
ende();
