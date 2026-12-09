// THE BLOCK – Strang H, H1b Fenster als Öffnungen (Auftrag 2026-12-09-1048-h1b, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H1b).
// Vor dem Bau geschrieben (Prüfung zuerst). Aufruf aus einem Arbeitsordner: node <repo>/test/k3-haus-fenster-welt.cjs <datei> [--gegenprobe ohne|ohnerahmen|nichtzurueck|wand]
// Unabhängig vom Prüfling: die Fassadenfelder werden im Bildpuffer des Motors (kitG[key].b) selbst gesucht – das Feld, dessen Viereck die Mitte der Öffnung des
// Erzeugers enthält (Wandebene ±5 cm); Schlüssel aus dem Soll (Achse key bzw. W.og), nicht aus der Schicht.
//  HF1 jede Fensteröffnung (und Haustür) des Testhauses hat im Puffer kein ganzes Fassadenfeld mehr über ihrer Mitte (ausgeschnitten); vorher (weit weg) hatte jede genau eins
//  HF2 Rahmen: an der Ecke des Fensterfelds (2 % vom Rand, außerhalb der Öffnung) sieht das Bild mit Schnitt aus wie ohne (Farbabstand klein) – das Feld ist um die Öffnung herum noch da
//  HF3 Blick hinein und hinaus: in der Mitte einer EG-Öffnung (von außen) und einer OG-Öffnung (von innen) ändert der Schnitt das Bild deutlich; an einem Mauerstück (B) nicht
//  HF4 Glas: jede Fensteröffnung hat Glas (Zustand ganz); zerbrechen setzt genau eines auf kaputt; Strahl durch das Fenster frei, die Figur kommt nicht hindurch (Kollision bleibt)
//  HF5 Laibung und Brüstung: je Öffnung eine Laibung (4 Seiten) und innen eine Wandfläche; Brüstung der OG-Fenster 0,85–1,0 m über dem Geschossboden (Soll: Geschosshöhen aus dem Raster)
//  HF6 Abbau: nach dem Sprung weg sind die Felder des Testhauses Byte für Byte wie vor dem ersten Besuch
//  HF7 nur erzeugte Häuser: jedes ausgeblendete Feld im Puffer liegt in einem erzeugten Haus und ist eine Öffnung; ohne Schicht (Start, vor dem Laden) kein ausgeblendetes Feld
// Gegenproben: ohne (?hausfenster=0) HF1 rot; ohnerahmen (Rahmen nicht gezeichnet) HF2 rot; nichtzurueck (Puffer beim Vergessen nicht zurück) HF6 rot; wand (auch Mauerstücke aus) HF7 rot
const { chromium } = require('playwright');
const datei = require('path').resolve(process.argv.slice(2).find(a => !a.startsWith('--')));
const gi = process.argv.indexOf('--gegenprobe'), GEGEN = gi > 0 ? process.argv[gi + 1] : null;
const PUNKT = 'Test: Haus begehbar', START = 'Bahnhofsvorplatz (Start)', NR = 103220;
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); return b; }, seite = [];
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const q = GEGEN === 'ohne' ? '&hausfenster=0' : GEGEN ? '&hausfenster=' + GEGEN : '';
  await p.goto('file://' + datei + '?uhr=11' + q, { timeout: 240000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  // Werkzeuge in der Seite: Felder im Puffer suchen (unabhängig von der Schicht), Bildpunkt eines Weltpunkts lesen
  await p.evaluate(() => {
    window.__bild = () => { if (__steht() !== undefined) __steht(bodenY(__sp.x, __sp.z, __steht())); };
    const CACHE = {};
    window.__hfPuffer = key => { const B = kitG[key]; if (!B) return null; const f = new Float32Array(B.n * 8); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, f); return f; };
    window.__hfLeer = () => { for (const k in CACHE) delete CACHE[k]; };
    // Felder (6 Ecken) des Schlüssels, deren Viereck den Punkt (x, y, z) enthält; ausgeblendet = alle 48 Zahlen 0
    window.__hfFelder = (key, x, y, z) => { const f = CACHE[key] || (CACHE[key] = __hfPuffer(key)); if (!f) return { ganz: [], fehlt: true };
      const ganz = []; for (let i = 0; i + 48 <= f.length; i += 48) { const ax = f[i], ay = f[i + 1], az = f[i + 2], bx = f[i + 8], bz = f[i + 10], cy = f[i + 17];
        const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 1e-6) continue; if (Math.abs(f[i + 40] - ax) > 1e-3 || Math.abs(f[i + 42] - az) > 1e-3) continue;   /* senkrechtes Viereck: Ecke 5 über Ecke 0 */
        const t = ((x - ax) * dx + (z - az) * dz) / (L * L), d = Math.abs((x - ax) * dz - (z - az) * dx) / L, y0 = Math.min(ay, cy), y1 = Math.max(ay, cy);
        if (t > 0 && t < 1 && d <= 0.05 && y > y0 && y < y1) ganz.push(i / 8); } return { ganz }; };
    window.__hfNullen = keys => { let n = 0; const wo = []; for (const key of keys) { const f = __hfPuffer(key); if (!f) continue; for (let i = 0; i + 48 <= f.length; i += 48) { let z = true; for (let k = 0; k < 48; k++) if (f[i + k] !== 0) { z = false; break; } if (z) { n++; wo.push([key, i / 8]); } } } return { n, wo }; };
    // Befund 10: alle Raster-Bilder (D.rasterKeys) räumlich eingeteilt – ein Punkt fragt jedes Feld aller Bilder, unabhängig vom Schlüssel, den die Schicht wählt
    window.__hfIndex = () => { const G = new Map(), Z = 4; for (const key of [...new Set(D.rasterKeys)]) { const f = __hfPuffer(key); if (!f) continue;
        for (let i = 0; i + 48 <= f.length; i += 48) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9, nul = true; for (const k of [0, 1, 2, 5]) { const x = f[i + k * 8], z = f[i + k * 8 + 2]; if (x || z) nul = false; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, z); d = Math.max(d, z); } if (nul) continue;
          for (let gx = Math.floor(a / Z); gx <= Math.floor(c / Z); gx++) for (let gz = Math.floor(b / Z); gz <= Math.floor(d / Z); gz++) { const k2 = gx + ',' + gz; (G.get(k2) || G.set(k2, []).get(k2)).push([f, i]); } } }
      return (x, y, z) => { const L = G.get(Math.floor(x / Z) + ',' + Math.floor(z / Z)) || []; let n = 0; for (const [f, i] of L) { const ax = f[i], ay = f[i + 1], az = f[i + 2], bx = f[i + 8], bz = f[i + 10], cy = f[i + 17], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 1e-6) continue;
          const t = ((x - ax) * dx + (z - az) * dz) / (l * l), dd = Math.abs((x - ax) * dz - (z - az) * dx) / l; if (t > 0 && t < 1 && dd <= 0.05 && y > Math.min(ay, cy) && y < Math.max(ay, cy)) n++; } return n; }; };
    window.__hfBytes = (key, v) => { const B = kitG[key], f = new Float32Array(48); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.getBufferSubData(gl.ARRAY_BUFFER, v * 32, f); return Array.from(f); };
    // ein Bild zeichnen und sofort den Bildpunkt lesen (gleiche Aufgabe, Puffer noch gültig)
    window.__hfPixel = (pts) => { zeichne(0); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, out = [];
      for (const P of pts) { const m = VP, x = P[0], y = P[1], z = P[2], cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
        if (cw <= 0.01) { out.push(null); continue; } const sx = Math.round((cx / cw * 0.5 + 0.5) * W), sy = Math.round((cy / cw * 0.5 + 0.5) * H); if (sx < 2 || sy < 2 || sx > W - 3 || sy > H - 3) { out.push(null); continue; }
        const px = new Uint8Array(4); gl.readPixels(sx, sy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.push([px[0], px[1], px[2], sx, sy]); } return out; };
  });
  const springe = n => p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, n);
  const bild = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const schicht = await p.evaluate(() => typeof window.__hausInnen === 'function' && !!__hausInnen());
  if (!schicht) { ok('HF1', false, 'Schicht __hausInnen fehlt'); return ende(); }
  // Öffnungen des Testhauses mit Feldschlüssel aus dem Soll (__raster.m: Achse key für EG, W.og[k*je+j-1] für OG)
  const O = await p.evaluate(nr => { const H = __hausInnen(), h = H.soll(nr), g = H.gen.haus(nr), K = window.__raster.m[nr], out = [];
    const Y = j => j === 0 ? h.z : h.z + h.eg + (j - 1) * h.og;
    for (const o of g.oeffnungen) { if (o.art !== 'fenster' && !(o.art === 'tuer' && (o.r === 'T' || o.r === 'H'))) continue;
      let hit = null; for (const W of K.waende) { const ach = W.achsen.filter(a => a.r !== 'W'), m = ach.length, je = m ? W.og.length / m : 0;
        ach.forEach((a, k) => { if (hit || Math.hypot(a.c[0] - o.c[0], a.c[1] - o.c[1]) > 0.01) return; const ym = (o.y0 + o.y1) / 2;
          let j = 0; for (let jj = 1; jj < h.geschosse; jj++) if (ym >= Y(jj)) j = jj; hit = { i: W.i, k, j, key: j === 0 ? a.key : W.og[k * je + j - 1], r: a.r, b: a.b }; }); if (hit) break; }
      out.push(Object.assign({ art: o.art, c: o.c, b: o.b, y0: o.y0, y1: o.y1, ym: (o.y0 + o.y1) / 2 }, hit || { key: null })); }
    return { O: out, Y: Array.from({ length: h.geschosse }, (_, j) => Y(j)), z: h.z }; }, NR).catch(() => null);
  // Ausgangslage weit weg (Start): das Testhaus ist nicht erzeugt – Felder suchen und Bytes merken; kein Feld ausgeblendet
  await springe(START); await bild(30);
  const nichtDa = await p.evaluate(nr => !__hausInnen().erzeugt(nr), NR);
  if (!O || !O.O.length) { ok('HF1', false, 'Testhaus ohne Öffnungen in den Daten'); return ende(); }
  const keys = [...new Set(O.O.map(o => o.key).filter(Boolean))];
  const vor = await p.evaluate(([O, nr]) => { __hfLeer(); return O.map(o => { const w = __hausInnen().wand(nr, o.i), r = o.key ? __hfFelder(o.key, o.c[0], o.ym, o.c[1]) : { ganz: [] }; return { n: r.ganz.length, v: r.ganz[0], bytes: r.ganz.length ? __hfBytes(o.key, r.ganz[0]) : null }; }); }, [O.O, NR]);
  const nullVor = await p.evaluate(keys => __hfNullen(keys).n, keys);
  console.log('Ausgang', JSON.stringify({ oeffnungen: O.O.length, ohneSchluessel: O.O.filter(o => !o.key).length, felder: vor.map(v => v.n).reduce((a, b) => a + b, 0), nichtDa, nullVor, keys: keys.length }));
  ok('HF1', nichtDa && O.O.every(o => o.key) && vor.every(v => v.n === 1), 'Ausgangslage: ' + JSON.stringify(vor.map((v, i) => [O.O[i].art, O.O[i].key, v.n]).filter(q => q[2] !== 1).slice(0, 5)));
  // HF1 Schnitt beim Testhaus
  const da = await springe(PUNKT); ok('HF1', da, 'Sprungpunkt fehlt'); await bild(40);
  const nach = await p.evaluate(([O]) => { __hfLeer(); return O.map(o => __hfFelder(o.key, o.c[0], o.ym, o.c[1]).ganz.length); }, [O.O]);
  const F = await p.evaluate(() => { const H = __hausInnen(); return H.fenster ? H.fenster.stat() : null; });
  console.log('HF1', JSON.stringify({ nochGanz: nach.filter(n => n).length, von: nach.length, stat: F }));
  ok('HF1', nach.every(n => n === 0), 'Öffnungen mit ganzem Feld: ' + nach.filter(n => n).length + ' von ' + nach.length);
  // HF1 über alle erzeugten Häuser (Befund 10): über der Mitte jeder Fenster- und Haustür-Öffnung (Erzeuger = Soll H0) liegt in keinem Raster-Bild mehr ein ganzes Feld
  const alle = await p.evaluate(() => { const H = __hausInnen(), q = __hfIndex(); let n = 0, ganz = 0, hs = 0; const bsp = [];
    for (const nr of H.aktiv()) { const g = H.gen.haus(nr); if (!g) continue; hs++; for (const o of g.oeffnungen) { if (o.art !== 'fenster' && !(o.art === 'tuer' && (o.r === 'T' || o.r === 'H'))) continue; n++;
        const ym = o.art === 'tuer' ? o.y0 + 1.0 : (o.y0 + o.y1) / 2; if (q(o.c[0], ym, o.c[1])) { ganz++; if (bsp.length < 4) bsp.push([nr, o.art, o.r, +ym.toFixed(2)]); } } }
    return { haeuser: hs, oeffnungen: n, ganz, bsp }; });
  console.log('HF1 alle', JSON.stringify(alle)); ok('HF1', alle.haeuser >= 10 && alle.oeffnungen > 200 && alle.ganz === 0, 'Öffnungen anderer Häuser mit ganzem Feld: ' + JSON.stringify(alle));
  // HF7: ausgeblendete Felder nur in erzeugten Häusern, nur an Öffnungen
  const h7 = await p.evaluate(keys => { const H = __hausInnen(), A = H.aktiv(), N = __hfNullen(Object.keys(kitG).filter(k => /^(ri|rp|g|k|p|e|a|b|c|d|f|h|l|m|n|o|q|s|t|u|v|w|x|y|z)/.test(k))), F = H.fenster ? H.fenster.stat() : null; return { nullen: N.n, schicht: F && F.geschnitten, aktiv: A.length }; }, keys);
  console.log('HF7', JSON.stringify(h7)); ok('HF7', nullVor === 0, 'vor dem Besuch schon ausgeblendete Felder: ' + nullVor);
  ok('HF7', h7.schicht !== null && h7.schicht !== undefined && h7.nullen === h7.schicht, 'ausgeblendet im Puffer ' + h7.nullen + ', laut Schicht ' + h7.schicht);
  // Mauerstücke (B, E) aller erzeugten Häuser: ihr Feld ist ganz (das Testhaus hat keine – Soll: nur Fenster und Tür auf Wand 4)
  const wandAus = await p.evaluate(() => { const H = __hausInnen(); let n = 0, von = 0; __hfLeer();
    for (const nr of H.aktiv()) { const K = window.__raster.m[nr], h = H.soll(nr); if (!K || !h) continue; for (const W of K.waende) for (const a of W.achsen) if (a.r === 'B' || a.r === 'E') { von++; const y = h.z + Math.min(h.eg, 2.5) / 2; if (!__hfFelder(a.key, a.c[0], y, a.c[1]).ganz.length) n++; } } return { n, von }; });
  ok('HF7', wandAus.von > 0 && wandAus.n === 0, 'Mauerstücke ausgeblendet: ' + JSON.stringify(wandAus));
  // HF4 Glas, Strahl, Kollision; HF5 Laibung, Brüstung
  const h45 = await p.evaluate(([nr, O]) => { const H = __hausInnen(), Fn = H.fenster; if (!Fn) return null; const st = Fn.haus(nr); if (!st) return { fehlt: true };
    const fen = O.filter(o => o.art === 'fenster'), glas0 = st.glas.filter(g => g === 1).length, o = fen.find(q => q.j === 1) || fen[0], w = H.wand(nr, o.i);
    const r = Fn.zerbrich(nr, [o.c[0] + w.n[0] * 0.02, o.ym, o.c[1] + w.n[1] * 0.02]), st2 = Fn.haus(nr), glas1 = st2.glas.filter(g => g === 1).length;
    const strahl = H.strahl([o.c[0] + w.n[0] * 2, o.ym, o.c[1] + w.n[1] * 2], [o.c[0] - w.n[0] * 2, o.ym, o.c[1] - w.n[1] * 2]);
    const bru = fen.filter(q => q.j > 0).map(q => +(q.y0 - (window.__raster.m[nr] ? 0 : 0) - (H.soll(nr).z + H.soll(nr).eg + (q.j - 1) * H.soll(nr).og)).toFixed(3));
    return { oeff: st.oeffnungen, glasFenster: fen.length, glas0, glas1, r, strahl, laibung: st.laibung, innen: st.innenflaechen, bru: [Math.min(...bru), Math.max(...bru)], nbru: bru.length }; }, [NR, O.O]);
  console.log('HF4/5', JSON.stringify(h45));
  ok('HF4', h45 && !h45.fehlt && h45.glas0 === h45.glasFenster && h45.glas1 === h45.glas0 - 1 && h45.strahl === true, 'Glas/Strahl: ' + JSON.stringify(h45));
  ok('HF5', h45 && !h45.fehlt && h45.laibung === h45.oeff * 4 && h45.innen > 0 && h45.nbru > 0 && h45.bru[0] >= 0.85 && h45.bru[1] <= 1.0, 'Laibung/Brüstung: ' + JSON.stringify(h45));
  const tr = O.O.find(o => o.art === 'fenster' && o.j === 0 && o.r === 'F');
  const geh = await p.evaluate(async ([nr, o]) => { const H = __hausInnen(), w = H.wand(nr, o.i), x = o.c[0] + w.n[0] * 2, z = o.c[1] + w.n[1] * 2, b = Math.atan2(w.n[0], -w.n[1]) + Math.PI;
    __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = Math.atan2(-w.n[0], w.n[1]); __steht(null); __stehtAuf(x, z); const bb = __sp.blick; void b;
    const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w'); for (let i = 0; i < 180; i++) { __schritt(1 / 60, 1); __bild(); __sp.blick = bb; } ev('keyup', 'w');
    return { drin: H.drin(nr, __sp.x, __sp.z) }; }, [NR, tr]);
  ok('HF4', tr && !geh.drin, 'durch das offene Fenster ins Haus gelaufen');
  // HF2 und HF3: Bildpunkte mit und ohne Schnitt im selben Bild (Ego-Sicht, dt 0)
  const pix = await p.evaluate(async ([nr, O, FB]) => { const H = __hausInnen(), Fn = H.fenster, h = H.soll(nr); if (!Fn) return null;
    const auf = (x, z, y, blick, neig) => { __sp.x = x; __sp.z = z; __steht(y); __sp.blick = __kam.gier = blick; __kam.modus = 2; if (neig !== undefined) __kam.neig = neig; };
    const fA = O.find(o => o.art === 'fenster' && o.j === 0), fO = O.find(o => o.art === 'fenster' && o.j === 1), K = window.__raster.m[nr];
    let B = null; for (const nn of H.aktiv()) { const KK = window.__raster.m[nn]; if (!KK || B) continue; for (const W of KK.waende) for (const a of W.achsen) if (!B && a.r === 'B') B = Object.assign({ wi: W.i, nr: nn }, a); }   /* Testhaus ohne Mauerstück: nächstes erzeugtes Haus mit einem */
    const mess = (pts) => { const an = __hfPixel(pts); Fn.aus(); const aus = __hfPixel(pts); Fn.an(); return pts.map((_, i) => an[i] && aus[i] ? Math.abs(an[i][0] - aus[i][0]) + Math.abs(an[i][1] - aus[i][1]) + Math.abs(an[i][2] - aus[i][2]) : null); };
    // von außen auf das EG-Fenster (6 m davor)
    const w = H.wand(nr, fA.i), feld = __hfFelder(fA.key, fA.c[0], fA.ym, fA.c[1]);
    auf(fA.c[0] + w.n[0] * 6, fA.c[1] + w.n[1] * 6, h.z, Math.atan2(-w.n[0], w.n[1]), 0);
    // Punkt am Seitenrand des Feldes (3 % vom Rand, halbe Höhe): aus den vier Ecken des Feldes, wie es vor dem ersten Besuch im Puffer stand (Fassung 1 nahm die Breite der Öffnung
    // statt des Feldes und lag 0,3 m unter dem Feld im Sockel – Gegenprobe ohnerahmen blieb grün)
    const fb = FB[O.indexOf(fA)], E0 = [fb[0], fb[1], fb[2]], E1 = [fb[8], fb[9], fb[10]], E5 = [fb[40], fb[41], fb[42]], at = (s, t) => [0, 1, 2].map(k => E0[k] + (E1[k] - E0[k]) * s + (E5[k] - E0[k]) * t);
    const rp = at(0.03, 0.5);
    const a1 = mess([[fA.c[0] + w.n[0] * 0.01, fA.ym, fA.c[1] + w.n[1] * 0.01], [rp[0] + w.n[0] * 0.01, rp[1], rp[2] + w.n[1] * 0.01]]);
    let bm = null; if (B) { const wb = H.wand(B.nr, B.wi), hb = H.soll(B.nr); auf(B.c[0] + wb.n[0] * 6, B.c[1] + wb.n[1] * 6, hb.z, Math.atan2(-wb.n[0], wb.n[1]), 0); bm = mess([[B.c[0] + wb.n[0] * 0.01, hb.z + Math.min(hb.eg, 2.5) / 2, B.c[1] + wb.n[1] * 0.01]])[0]; }
    // von innen auf ein OG-Fenster (1,5 m innen)
    let b1 = null; if (fO) { const wo = H.wand(nr, fO.i); auf(fO.c[0] - wo.n[0] * 1.5, fO.c[1] - wo.n[1] * 1.5, h.z + h.eg, Math.atan2(wo.n[0], -wo.n[1]), 0); b1 = mess([[fO.c[0], fO.ym, fO.c[1]]])[0]; }
    void feld; return { hinein: a1[0], rahmen: a1[1], mauer: bm, hinaus: b1 }; }, [NR, O.O, vor.map(v => v.bytes)]);
  console.log('HF2/3', JSON.stringify(pix)); await p.screenshot({ path: 'hf3-fenster.png' });
  ok('HF3', pix && pix.hinein !== null && pix.hinein > 40, 'Blick hinein ändert sich nicht: ' + JSON.stringify(pix));
  ok('HF3', pix && pix.hinaus !== null && pix.hinaus > 40, 'Blick hinaus ändert sich nicht: ' + JSON.stringify(pix));
  ok('HF3', pix && pix.mauer !== null && pix.mauer <= 15, 'Mauerstück ändert sich: ' + JSON.stringify(pix));
  ok('HF2', pix && pix.rahmen !== null && pix.rahmen <= 15,   /* Rahmen = gleiche Bildkoordinaten, gemessen 0; ohne Rahmen 49 (Gegenprobe) – Grenze 60 war zu weit */ 'Rahmen fehlt (Feldrand anders): ' + JSON.stringify(pix));
  // HF6 Abbau
  await springe(START); await bild(30);
  const h6 = await p.evaluate(([O, vor, nr]) => { const H = __hausInnen(); let diff = 0, n = 0; for (let i = 0; i < O.length; i++) { const v = vor[i]; if (!v.bytes) continue; n++; const b = __hfBytes(O[i].key, v.v); if (b.some((q, k) => q !== v.bytes[k])) diff++; } return { erzeugt: H.erzeugt(nr), n, diff }; }, [O.O, vor, NR]);
  console.log('HF6', JSON.stringify(h6));
  await springe(PUNKT); await bild(40);
  const kaputt = await p.evaluate(nr => { const Fn = __hausInnen().fenster, st = Fn && Fn.haus(nr); return st ? st.glas.filter(g => g === 0).length : null; }, NR);
  console.log('HF4 nach Rückkehr kaputt', kaputt); ok('HF4', kaputt === 1, 'zerbrochenes Glas nach Vergessen und Erzeugen: ' + kaputt); ok('HF6', !h6.erzeugt && h6.n === O.O.length && h6.diff === 0, 'Abbau: ' + JSON.stringify(h6));
  ende();
  async function ende() {
    ok('HF7', !seite.length, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
    await br.close();
    const L = ['HF1', 'HF2', 'HF3', 'HF4', 'HF5', 'HF6', 'HF7']; let rot = 0;
    for (const n of L) { if (!E[n]) { console.log(n, '– (nicht erreicht)'); rot++; continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ').slice(0, 400)); } else console.log(n, 'ok'); }
    if (GEGEN) { const soll = { ohne: 'HF1', ohnerahmen: 'HF2', nichtzurueck: 'HF6', wand: 'HF7' }[GEGEN], an = E[soll] && E[soll].length; console.log('GEGENPROBE ' + GEGEN + ': ' + soll + ' ' + (an ? 'schlägt an' : 'SCHLÄGT NICHT AN')); process.exit(an ? 0 : 1); }
    console.log(rot ? 'ROT (' + rot + ')' : 'ALLES GRÜN'); process.exit(rot ? 1 : 0);
  }
})().catch(e => { console.error('FEHLER', e); process.exit(2); });
