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
const SOLL = { rand_aussen: .015, tasche: 25, r_figur: .38, hart_plus: .2, schritt: .02, quer: [-.005, -.002, -.001, 0, .001, .002, .005], fall: .05, aussen: .01, zufall: 4000, rand: .008, min_naehte: 10 };
const PRUEF = ['B1 an jeder Naht zweier Bodenplatten (und Treppe–Platte) trägt der Boden', 'B2 jeder Punkt jeder Platte trägt (Zufall, auch dicht am Rand innen)', 'B3 außen an Empore und Treppe trägt nichts mehr als 1 cm (1,5 cm daneben kein Boden)',
  'B4 die Empore ist ganz begehbar: jeder freie Punkt oben ist von der Treppe aus zu erreichen (eigene Kollision; Lauf 3, selbst gefunden)'];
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
let nb3 = 0, naehte = 0; const f1 = [], f2 = [], f3 = [], info = [];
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
  // B3: freie Ränder der Empore (zur Halle) und der Treppe (Seiten): 1,5 cm außerhalb trägt nichts mehr auf dieser Höhe (Toleranz 1 cm, W38, darf nicht weiter wachsen;
  // Lauf 3, zweiter Prüfer Befund 7: vorher 3 cm und nur an der Empore – 2,5 cm blieben grün). Übersprungen nur, wo dort eine andere Fläche auf gleicher Höhe (±0,6 m) liegt.
  for (const A of T.filter(Q => Q.name !== 'Platte 0 ' + r.y0)) { const P = A.p, sgn = Math.sign(flaeche(P)) || 1;
    for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < .1) continue; const ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, nx = uz * sgn, nz = -ux * sgn;
      for (let s = .05; s < L - .05; s += .1) { const x0 = a[0] + ux * s, z0 = a[1] + uz * s, y = A.y(x0, z0), x = x0 + nx * SOLL.rand_aussen, z = z0 + nz * SOLL.rand_aussen;
        if (y < r.y0 + .7 || T.some(Q => Q !== A && imPoly(x, z, Q.p) && Math.abs(Q.y(x, z) - y) < .6) || !imPoly(x, z, r.umriss)) continue; nb3++;
        const g = W.boden(x, z, y); if (g !== null && g > y - SOLL.fall) { if (f3.length < 30) f3.push(r.id + ': ' + SOLL.rand_aussen * 100 + ' cm neben ' + A.name + ' (' + x.toFixed(3) + ' | ' + z.toFixed(3) + ') trägt noch ' + g.toFixed(2)); else f3.length++; } } } }
  info.push(r.id + ': ' + nr + ' Nähte');
}
pruef(PRUEF[0], !f1.length && naehte >= SOLL.min_naehte, f1.length ? [f1.length + ' Stellen ohne Boden'].concat(f1) : [naehte + ' Nähte abgetastet (alle ' + SOLL.schritt * 100 + ' cm, quer ±5 mm), überall Boden'].concat(info.filter(s => !s.endsWith(': 0 Nähte'))));
pruef(PRUEF[1], !f2.length, f2.length ? [f2.length + ' Punkte ohne Boden'].concat(f2) : ['je Platte ' + SOLL.zufall + ' Zufallspunkte, ein Viertel davon höchstens ' + SOLL.rand * 1000 + ' mm vom Rand: überall Boden']);
pruef(PRUEF[2], !f3.length && nb3 > 200, f3.length ? f3 : [nb3 + ' Stellen ' + SOLL.rand_aussen * 100 + ' cm neben freien Rändern von Empore und Treppe: kein Boden auf ihrer Höhe']);
// B4 (Lauf 3): beim Bau der Wege fiel auf, dass der rechte Umlauf der Empore eine eigene Insel war – das Geländer lief über die Nähte der Platten (die Vereinigung der Platten hatte
// dieselben Keile wie in B1). Eigene Flutung auf 0,1 m an Emporenhöhe von der Treppe aus; was frei ist und nicht erreicht wird, ist ein Fehler (Taschen unter 0,25 m² in Ecken erlaubt).
{ const f = []; let n = 0, erreicht = 0;
  const hart = k => k.art === 'wand' || k.art === 'treppe' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6);
  for (const r of DATEN.raeume.filter(q => q.treppen.length && q.boeden.some(b => b.ebene > 0))) {
    const t = r.treppen[0], yE = t.y1, E = r.boeden.filter(b => b.ebene > 0 && Math.abs(b.y - yE) < .05), K = r.koerper.filter(k => !(k.y1 < yE + .35 || k.y0 > yE + 2)).map(k => ({ p: k.p, rr: SOLL.r_figur + (hart(k) ? SOLL.hart_plus : 0) }));
    const auf = (x, z) => E.some(b => imPoly(x, z, b.p) || randAbst(x, z, b.p) <= .01), frei = (x, z) => auf(x, z) && !K.some(k => imPoly(x, z, k.p) || randAbst(x, z, k.p) < k.rr);
    const xs = E.flatMap(b => b.p.map(p => p[0])), zs = E.flatMap(b => b.p.map(p => p[1])), h = .1, xa = Math.min(...xs) - .2, za = Math.min(...zs) - .2, nx = Math.ceil((Math.max(...xs) - xa) / h) + 3, nz = Math.ceil((Math.max(...zs) - za) / h) + 3;
    const F = new Uint8Array(nx * nz); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (frei(xa + i * h, za + j * h)) { F[i * nz + j] = 1; n++; }
    // Start: am Kopf der Treppe 0,7 m auf die Empore
    const sx = t.a[0] + t.d[0] * (t.l + .7), sz = t.a[1] + t.d[1] * (t.l + .7); let s0 = -1, bd = 9; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (F[i * nz + j]) { const d = Math.hypot(xa + i * h - sx, za + j * h - sz); if (d < bd) { bd = d; s0 = i * nz + j; } }
    if (s0 < 0 || bd > .5) { f.push(r.id + ': kein freier Punkt am Kopf der Treppe'); continue; }
    const seen = new Uint8Array(nx * nz), st = [s0]; seen[s0] = 1;
    while (st.length) { const u = st.pop(), i = Math.floor(u / nz), j = u % nz; erreicht++;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const a = i + di, b = j + dj; if ((!di && !dj) || a < 0 || b < 0 || a >= nx || b >= nz) continue; const v = a * nz + b; if (!F[v] || seen[v]) continue;
        if (!frei(xa + (i + a) * h / 2, za + (j + b) * h / 2)) continue; seen[v] = 1; st.push(v); } }
    // nicht erreichte freie Zellen in Gruppen
    const g = new Uint8Array(nx * nz); for (let u = 0; u < nx * nz; u++) { if (!F[u] || seen[u] || g[u]) continue; let m = 0, cx = 0, cz = 0; const q = [u]; g[u] = 1;
      while (q.length) { const w = q.pop(), i = Math.floor(w / nz), j = w % nz; m++; cx += xa + i * h; cz += za + j * h; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const v = a * nz + b; if (F[v] && !seen[v] && !g[v]) { g[v] = 1; q.push(v); } } }
      if (m > SOLL.tasche) f.push(r.id + ': ' + (m * h * h).toFixed(1) + ' m² Empore frei, aber von der Treppe nicht zu erreichen (Mitte ' + (cx / m).toFixed(1) + ' | ' + (cz / m).toFixed(1) + ')'); } }
  pruef(PRUEF[3], !f.length && n > 1000, f.length ? f : [n + ' freie Punkte auf der Empore, ' + erreicht + ' von der Treppe aus erreicht, keine größere Insel']); }
ende();
