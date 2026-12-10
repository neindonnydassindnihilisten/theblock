// THE BLOCK – Strang H, Lauf H 20 (Auftrag 2026-12-10-0248-hfenster, Frage 8: „Fensterlöcher genau auf das gemalte Fenster, Tabelle je Bild“; Befund Ladenfront).
// Vor dem Einbau geschrieben (Prüfung zuerst). Aufruf aus einem Arbeitsordner: node <repo>/test/k3-fensterbild-welt.cjs <datei> [--gegenprobe achse]
// Gemessen wird, was gezeichnet ist: vor dem Besuch werden die Fassadenpuffer (kitG) kopiert; nach dem Besuch sind die ausgeschnittenen Felder 48 Nullen. Für jedes solche Feld
// werden die Rahmenstücke der Schicht (roh aus dem Bildpuffer, gleicher Schlüssel, in der Ebene und im Viereck des Feldes) in Bildkoordinaten (u/6, v/6) gelegt; was im Feld
// nicht bedeckt ist, ist das Loch. Soll: art/karte3/h-innen/fensterbild.json (gemessen am Bild, unabhängig von der Schicht).
//  HF8a jedes ausgeschnittene Feld eines Bildes aus der Tabelle: Loch = gemaltes Rechteck, jede Kante auf 0,015 (Bildbruchteil) genau
//  HF8b Prüfstelle Pfandhaus L145 (Körper 102455): Schaufensterfeld l_schau2 erzeugt und ausgeschnitten, Markise (0,25–0,40 von oben) ganz gezeichnet, Loch nur unter der Markise
//  HF8d kein Loch bekommt eine Innenwand des Erzeugers davor, die nicht schon vor seiner eigenen Öffnung (Achse) stand (Wandende in der Wandebene, quer zur Wand, im Bereich des Lochs,
//       im selben Geschoss; Mengenvergleich wie LH29 – Wände vor der Öffnung des Erzeugers sind ein Befund des Erzeugers (HI2) und werden nur gezählt)
//  HF8c genug gemessen: ≥ 10 erzeugte Häuser, ≥ 150 Felder mit Tabelle, ≥ 4 verschiedene Bildfamilien (g, e/k/p/ri, l_schau, l_tuer)
// Gegenproben: achse (?hausfenster=achse, Loch wie vorher aus der Achse) → HF8a und HF8b rot; ohneklemme (?hausfenster=ohneklemme, WH96 aus) → HF8d rot.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const datei = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')));
const gi = process.argv.indexOf('--gegenprobe'), GEGEN = gi > 0 ? process.argv[gi + 1] : null;
const TAB = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'art/karte3/h-innen/fensterbild.json'), 'utf8')).bild;
const START = 'Bahnhofsvorplatz (Start)', NR = 102455, TUER = [402.9, 1571.5], GENAU = 0.015;
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); return b; }, seite = [];
  const p = await br.newPage({ viewport: { width: 640, height: 400 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&hausfenster=' + GEGEN : ''), { timeout: 240000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  const springe = n => p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, n);
  const bild = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const da = await p.evaluate(() => typeof window.__hausInnen === 'function' && !!__hausInnen() && !!__hausInnen().fenster);
  if (!da) { ok('HF8a', false, 'Schicht oder Fenster fehlt'); return ende(); }
  await springe(START); await bild(30);
  const keys = Object.keys(TAB);
  const vor = await p.evaluate(([keys, nr]) => { window.__f8 = {}; for (const k of keys.concat(['rp_fenster', 'rp_tuer', 'rp_og', 'rp_haus', 'rp_schau', 'rp_laden'])) { const B = kitG[k]; if (!B) continue; const f = new Float32Array(B.n * 8); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, f); __f8[k] = f; }
    return { erzeugt: __hausInnen().erzeugt(nr), keys: Object.keys(__f8).length }; }, [keys, NR]);
  ok('HF8b', !vor.erzeugt, 'Prüfstelle schon vor dem Besuch erzeugt');
  // zur Prüfstelle: 6 m vor die Ladentür von L145, Blick auf die Wand
  await p.evaluate(([nr, t]) => { const H = __hausInnen(), s = H.soll(nr); let bi = 0, bd = 1e9; for (let i = 0; i < s.p.length; i++) { const d = H.randAbst(nr, t[0], t[1]); void d; }
    const P = s.p; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], dx = B[0] - A[0], dz = B[1] - A[1], l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((t[0] - A[0]) * dx + (t[1] - A[1]) * dz) / l)), d = Math.hypot(A[0] + dx * u - t[0], A[1] + dz * u - t[1]); if (d < bd) { bd = d; bi = i; } }
    const w = H.wand(nr, bi), x = t[0] + w.n[0] * 6, z = t[1] + w.n[1] * 6; __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = Math.atan2(-w.n[0], w.n[1]); __steht(null); __stehtAuf(x, z); }, [NR, TUER]);
  await bild(120);
  const R = await p.evaluate(([nr, TAB]) => { const H = __hausInnen(), Fn = H.fenster, out = { haeuser: 0, felder: [], ohneTab: 0, ohneStuecke: 0, l145: null };
    const lese = (b, n) => { const f = new Float32Array(n * 8); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, f); return f; };
    const jetzt = {}; for (const k in __f8) { const B = kitG[k]; jetzt[k] = lese(B.b, B.n); }
    // Rahmenstücke aller erzeugten Häuser je Schlüssel (Dreiecke mit Lage und uv)
    const ST = {}; for (const n of H.aktiv()) { const L = Fn.stuecke(n); if (!L) continue; out.haeuser++; for (const q of L) { const f = lese(q.b, q.n); (ST[q.key] || (ST[q.key] = [])).push({ nr: n, f }); } }
    for (const k in __f8) { const a = __f8[k], b = jetzt[k];
      for (let i = 0; i + 48 <= a.length; i += 48) { let z0 = true, z1 = true; for (let j = 0; j < 48; j++) { if (a[i + j] !== 0) z0 = false; if (b[i + j] !== 0) z1 = false; } if (z0 || !z1) continue;
        // Feld: Ecken 0 (unten links), 1 (unten rechts), 5 (oben links) – Lage und uv
        const E0 = [a[i], a[i + 1], a[i + 2]], E1 = [a[i + 8], a[i + 9], a[i + 10]], E5 = [a[i + 40], a[i + 41], a[i + 42]], U = [a[i + 3], a[i + 11]], V = [a[i + 4], a[i + 44]];
        const dx = E1[0] - E0[0], dz = E1[2] - E0[2], L = Math.hypot(dx, dz) || 1, Hh = (E5[1] - E0[1]) || 1, nx = -dz / L, nz = dx / L;
        const tris = []; let nrF = null;
        for (const S of ST[k] || []) { const f = S.f; for (let t = 0; t + 24 <= f.length; t += 24) { let drin = true; const uv = [];
            for (let e = 0; e < 3; e++) { const o = t + e * 8, px = f[o] - E0[0], py = f[o + 1] - E0[1], pz = f[o + 2] - E0[2], s = (px * dx + pz * dz) / (L * L), tt = py / Hh, d = Math.abs(px * nx + pz * nz);
              if (d > 0.02 || s < -1e-3 || s > 1 + 1e-3 || tt < -1e-3 || tt > 1 + 1e-3) { drin = false; break; } uv.push([f[o + 3] / 6, f[o + 4] / 6]); }
            if (drin) { tris.push(uv); nrF = S.nr; } } }
        if (!tris.length) { out.ohneStuecke++; continue; }
        // Raster 200 × 200 über das Feld in Bildkoordinaten: nicht bedeckt = Loch
        const u0 = Math.min(U[0], U[1]) / 6, u1 = Math.max(U[0], U[1]) / 6, v0 = Math.min(V[0], V[1]) / 6, v1 = Math.max(V[0], V[1]) / 6, N = 200;
        const inTri = (x, y, T) => { const [A, B, C] = T, d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(d) < 1e-12) return false; const l1 = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / d, l2 = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / d; return l1 >= -1e-6 && l2 >= -1e-6 && 1 - l1 - l2 >= -1e-6; };
        let hx0 = 1e9, hx1 = -1e9, hy0 = 1e9, hy1 = -1e9, frei = 0, markiseFrei = 0;
        for (let a1 = 0; a1 < N; a1++) for (let b1 = 0; b1 < N; b1++) { const x = u0 + (u1 - u0) * (a1 + 0.5) / N, y = v0 + (v1 - v0) * (b1 + 0.5) / N; if (tris.some(T => inTri(x, y, T))) continue;
          frei++; hx0 = Math.min(hx0, x); hx1 = Math.max(hx1, x); hy0 = Math.min(hy0, y); hy1 = Math.max(hy1, y); if (y > 0.25 && y < 0.40) markiseFrei++; }
        const hz = (u1 - u0) / N / 2, vz = (v1 - v0) / N / 2;   // halbe Rasterweite: Kante liegt zwischen Mittelpunkten
        const loch = frei ? [hx0 - hz, hx1 + hz, hy0 - vz, hy1 + vz].map(q => Math.round(q * 1000) / 1000) : null;
        // HF8d: Innenwand des Erzeugers vor dem Loch – Wandstück im selben Geschoss, das die Außenwand im Bereich des Lochs (±0,05 m) berührt (bis 0,15 m Abstand zur Wandebene)
        let wandVor = 0, wandAlt = 0; const wx = []; if (frei) { const g = H.gen.haus(nrF), sx = x => (x * 6 - U[0]) / (U[1] - U[0]), ty = y => (y * 6 - V[0]) / (V[1] - V[0]);
          const vor = (sa, sb, ya, yb) => { const out = new Set(); for (const W of (g && g.waende) || []) { if (W.y1 <= ya + 0.05 || W.y0 >= yb - 0.05) continue;
              const ox = W.a[0] - W.b[0], oz = W.a[1] - W.b[1], ol = Math.hypot(ox, oz) || 1; if (Math.abs((ox * dx + oz * dz) / (ol * L)) >= 0.5) continue;
              for (const q of [W.a, W.b]) { const px = q[0] - E0[0], pz = q[1] - E0[2], ss = (px * dx + pz * dz) / (L * L), dd = Math.abs(px * nx + pz * nz); if (dd <= 0.15 && ss * L > sa * L + 0.05 && ss * L < sb * L - 0.05) out.add(W.a.join() + '|' + W.b.join()); } } return out; };
          const neuV = vor(Math.min(sx(hx0), sx(hx1)), Math.max(sx(hx0), sx(hx1)), E0[1] + Hh * Math.min(ty(hy0), ty(hy1)), E0[1] + Hh * Math.max(ty(hy0), ty(hy1)));
          // Öffnung des Erzeugers in diesem Feld (Mitte im Viereck, Wandebene ±5 cm): mit ihr der Vergleich „vorher“
          const og = ((g && g.oeffnungen) || []).find(o => { const px = o.c[0] - E0[0], pz = o.c[1] - E0[2], ss = (px * dx + pz * dz) / (L * L), ym = (o.y0 + o.y1) / 2; return ss > 0 && ss < 1 && Math.abs(px * nx + pz * nz) <= 0.05 && ym > E0[1] && ym < E0[1] + Hh; });
          const altV = og ? vor(((og.c[0] - E0[0]) * dx + (og.c[1] - E0[2]) * dz) / (L * L) - og.b / 2 / L, ((og.c[0] - E0[0]) * dx + (og.c[1] - E0[2]) * dz) / (L * L) + og.b / 2 / L, og.y0, og.y1) : new Set();
          wandAlt = altV.size; for (const w of neuV) if (!altV.has(w)) wandVor++;
          // Wandenden in der Wandebene (alle Geschosshöhen des Lochs) als Bild-x – für die Ausnahme in HF8a (Loch endet vor einer Innenwand, WH96)
          const ya = E0[1] + Hh * Math.min(ty(hy0), ty(hy1)), yb = E0[1] + Hh * Math.max(ty(hy0), ty(hy1));
          for (const W of (g && g.waende) || []) { if (W.y1 <= ya + 0.05 || W.y0 >= yb - 0.05) continue; for (const q of [W.a, W.b]) { const px = q[0] - E0[0], pz = q[1] - E0[2], ss = (px * dx + pz * dz) / (L * L); if (Math.abs(px * nx + pz * nz) <= 0.15 && ss > 0 && ss < 1) wx.push(+((U[0] + ss * (U[1] - U[0])) / 6).toFixed(4)); } } }
        const F = { key: k, v: i / 8, nr: nrF, wandVor, wandAlt, wx, L, feld: [u0, u1, v0, v1].map(q => Math.round(q * 1000) / 1000), loch, markiseFrei, flip: U[0] > U[1] };
        if (!TAB[k]) out.ohneTab++;
        out.felder.push(F); if (nrF === nr && k === 'l_schau2') out.l145 = F; } }
    out.erzeugt = H.erzeugt(nr); return out; }, [NR, TAB]);
  const mitTab = R.felder.filter(F => TAB[F.key]), fam = new Set(mitTab.map(F => F.key.startsWith('l_schau') ? 'S' : F.key.startsWith('l_tuer') ? 'L' : F.key.startsWith('g_') ? 'g' : 'og'));
  const ab = mitTab.map(F => { const T = TAB[F.key], c = [Math.max(T[0], F.feld[0]), Math.min(T[1], F.feld[1]), Math.max(T[2], F.feld[2]), Math.min(T[3], F.feld[3])]; return { F, c, d: F.loch ? Math.max(...F.loch.map((q, j) => Math.abs(q - c[j]))) : 9 }; });
  // WH96: ein Loch darf an einer Seite vor einer Innenwand enden (6 cm davor, Wandende im gemalten Bereich); oben und unten und die andere Seite bleiben genau, kleiner, nie größer
  const geklemmt = ab.filter(q => { if (q.d <= GENAU || !q.F.loch) return false; const T = TAB[q.F.key], l = q.F.loch, c = q.c, sx = 0.06 / q.F.L * (q.F.feld[1] - q.F.feld[0]);
    if (Math.abs(l[2] - c[2]) > GENAU || Math.abs(l[3] - c[3]) > GENAU) return false; const li = Math.abs(l[0] - c[0]) > GENAU, re = Math.abs(l[1] - c[1]) > GENAU; void T;
    const wand = x => q.F.wx.some(w => Math.abs(w - x) <= sx + GENAU); return (!li || (l[0] > c[0] && wand(l[0] - sx))) && (!re || (l[1] < c[1] && wand(l[1] + sx))); });
  const schlecht = ab.filter(q => q.d > GENAU && !geklemmt.includes(q));
  console.log('HF8a vor einer Innenwand geklemmt (WH96)', geklemmt.length, JSON.stringify(geklemmt.slice(0, 6).map(q => [q.F.nr, q.F.key, q.F.loch, q.c])));
  console.log('Gemessen', JSON.stringify({ haeuser: R.haeuser, felder: R.felder.length, mitTabelle: mitTab.length, ohneTabelle: R.ohneTab, ohneStuecke: R.ohneStuecke, familien: [...fam], groessteAbweichung: Math.max(0, ...ab.map(q => q.d)).toFixed(3) }));
  const jeKey = {}; for (const q of ab) { const j = jeKey[q.F.key] || (jeKey[q.F.key] = { n: 0, max: 0 }); j.n++; j.max = Math.max(j.max, q.d); }
  console.log('je Bild', Object.entries(jeKey).map(([k, j]) => k + ' ' + j.n + '×' + ' max ' + j.max.toFixed(3)).join(' | '));
  ok('HF8a', mitTab.length > 0 && !schlecht.length, schlecht.length + ' von ' + mitTab.length + ' Feldern neben dem gemalten Fenster, z. B. ' + JSON.stringify(schlecht.slice(0, 3).map(q => ({ key: q.F.key, nr: q.F.nr, loch: q.F.loch, soll: TAB[q.F.key], d: +q.d.toFixed(3) }))));
  ok('HF8a', R.ohneStuecke === 0, 'ausgeschnittene Felder ohne Rahmen: ' + R.ohneStuecke);
  const wv = R.felder.filter(F => F.wandVor > 0); console.log('HF8d Innenwand vor dem Loch (neu gegenüber der Öffnung des Erzeugers)', wv.length, 'schon vor der Öffnung des Erzeugers', R.felder.filter(F => F.wandAlt > 0).length, JSON.stringify(wv.slice(0, 5).map(F => [F.nr, F.key, F.loch])));
  ok('HF8d', wv.length === 0, wv.length + ' Löcher mit einer Innenwand des Erzeugers davor, die vor seiner eigenen Öffnung nicht stand, z. B. ' + JSON.stringify(wv.slice(0, 3).map(F => [F.nr, F.key, F.loch])));
  console.log('L145', JSON.stringify(R.l145));
  ok('HF8b', R.erzeugt && !!R.l145, 'Schaufensterfeld l_schau2 von 102455 nicht ausgeschnitten gefunden');
  ok('HF8b', R.l145 && R.l145.markiseFrei === 0 && R.l145.loch && R.l145.loch[2] >= 0.40 - GENAU, 'Markise nicht ganz gezeichnet: ' + JSON.stringify(R.l145));
  ok('HF8c', R.haeuser >= 10 && mitTab.length >= 150 && fam.size >= 4, 'zu wenig gemessen: ' + JSON.stringify({ haeuser: R.haeuser, mitTab: mitTab.length, fam: [...fam] }));
  ende();
  async function ende() {
    ok('HF8c', !seite.length, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
    try { await p.screenshot({ path: 'hf8-l145.png' }); } catch (e) { /* Bild nur zur Ansicht */ }
    await br.close();
    let rot = 0; for (const n of ['HF8a', 'HF8b', 'HF8c', 'HF8d']) { if (!E[n]) { console.log(n, '– (nicht erreicht)'); rot++; continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ').slice(0, 600)); } else console.log(n, 'ok'); }
    console.log('Datei', path.basename(datei), 'sha1', require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12));
    if (GEGEN) { const soll = GEGEN === 'ohneklemme' ? ['HF8d'] : ['HF8a', 'HF8b'], an = soll.every(n => E[n] && E[n].length); console.log('GEGENPROBE ' + GEGEN + ': ' + soll.join(' und ') + ' ' + (an ? 'schlägt an' : 'SCHLÄGT NICHT AN')); process.exit(an ? 0 : 1); }
    console.log(rot ? 'ROT (' + rot + ')' : 'ALLES GRÜN'); process.exit(rot ? 1 : 0);
  }
})().catch(e => { console.error('FEHLER', e); process.exit(2); });
