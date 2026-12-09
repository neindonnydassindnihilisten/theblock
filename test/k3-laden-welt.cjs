// THE BLOCK – Strang H, H2a Ladenräume in der Welt (Lauf H 9, Auftrag 2026-12-09-1149-h2, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H2).
// Aufruf aus einem Arbeitsordner: node <repo>/test/k3-laden-welt.cjs <datei> [--gegenprobe ohnemoebel|ladentuer|ohne]
//  HLW1 Sprungpunkte „Test: Laden begehbar“ und „Test: Kneipe innen“ da; nach dem Sprung ist der Ladenkörper erzeugt, sein Laden hat Tresen (und beim Fleischer ein Regal)
//  HLW2 hinein: von 2,5 m vor der Ladentür mit W geradeaus (Motor) – die Figur steht im Verkaufsraum auf dem EG-Boden (±5 cm)
//  HLW3 Tresen fest (Motor __gangP): Mitte des Tresens gesperrt, Kunden- und Verkäuferplatz frei; Flutung über __gangP (0,25 m) ab der Tür erreicht den
//       Verkäuferplatz (um den Tresen herum); mit W vom Kundenplatz zum Verkäufer: die Figur bleibt vor dem Tresen
//  HLW4 Bild: der Laden zeichnet Möbel (Dreiecke = 10 je Möbel mit 4 Ecken); die Ladentür ist im Fassadenbild ausgeschnitten (fenster.haus().ladentueren ≥ 1)
//  HLW5 keine Seitenfehler
//  Fassung 2 (Lauf H 15, 09.12.2026, 21:3x, vor dem Lauf auf der Probe; WH70, WH72): zwei neue Fälle „Test: Kneipe in der Halle“ (103168, L008) und
//  „Test: Laden ohne Durchgang“ (102292, L409; Fassung 3: 100938, L111 – 102292 bleibt nach Befund 1 ein Ausnahmefall)
//  HLW6 im Spiel: Halle – Laden und Lager zusammen ≤ 250 m², daneben Räume der Halle ohne Laden; vom Kundenplatz 5 s mit W in die Tiefe der Halle (Tür-Normale):
//       die Figur bleibt im Laden (neue Wand hält); ohne Durchgang – keine Öffnung „durchgang“ des Körpers mündet 0,4 m dahinter in einen Ladenraum
// Gegenprobe ganzehalle (?hausinnen=… gibt es nicht für den Erzeuger – stattdessen die alte Probe ohne WH70/WH72 als Datei) → HLW6 rot
// Gegenproben: ohnemoebel (?hausinnen=ohnemoebel) → HLW4 rot; ladentuer (?ladentuer=0) → HLW4 rot; ohne (?hausinnen=0) → HLW1 rot
const { chromium } = require('playwright');
const datei = require('path').resolve(process.argv.slice(2).find(a => !a.startsWith('--')));
const gi = process.argv.indexOf('--gegenprobe'), GEGEN = gi > 0 ? process.argv[gi + 1] : null;
const FAELLE = [{ punkt: 'Test: Laden begehbar', nr: 107237, id: 'L207', regal: true }, { punkt: 'Test: Kneipe innen', nr: 106965, id: 'L169', tisch: true },
  { punkt: 'Test: Kneipe in der Halle', nr: 103168, id: 'L008', tisch: true, hw6: 'halle' }, { punkt: 'Test: Laden ohne Durchgang', nr: 100938, id: 'L111', hw6: 'zugang' }];
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); return b; }, seite = [];
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const q = GEGEN === 'hallenoffen' ? '&hausinnen=hallenoffen' : GEGEN === 'ohne' ? '&hausinnen=0' : GEGEN === 'ohnemoebel' ? '&hausinnen=ohnemoebel' : GEGEN === 'ladentuer' ? '&ladentuer=0' : '';
  await p.goto('file://' + datei + '?uhr=11' + q, { timeout: 240000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.evaluate(() => { window.__bild = () => { if (__steht() !== undefined) __steht(bodenY(__sp.x, __sp.z, __steht())); }; });
  const springe = n => p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, n);
  const bild = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  for (const F of FAELLE) {
    const da = await springe(F.punkt); ok('HLW1', da, 'Sprungpunkt fehlt: ' + F.punkt);
    const schicht = await p.evaluate(() => typeof window.__hausInnen === 'function' && !!window.__hausInnen() && window.__hausInnen().an); ok('HLW1', schicht, 'Schicht fehlt');
    if (!da || !schicht) continue;
    await bild(40);
    const T = await p.evaluate(([nr, id]) => { const H = __hausInnen(), h = H.soll(nr), g = H.erzeugt(nr) ? H.gen.haus(nr) : null; const L = g ? g.laeden.find(l => l.id === id) : null;
      return { h, L, moebel: g ? g.moebel.filter(m => m.laden === id || (m.auch || []).includes(id)) : [], raeume: g ? g.raeume.filter(r => r.geschoss === 0) : [], sp: [__sp.x, __sp.z], blick: __sp.blick }; }, [F.nr, F.id]);
    ok('HLW1', T.h && T.L, F.id + ': Laden nicht erzeugt'); if (!T.h || !T.L) continue;
    const TR = T.moebel.find(m => m.art === 'tresen'); ok('HLW1', !!TR, F.id + ': kein Tresen');
    if (F.regal) ok('HLW1', T.moebel.some(m => m.art === 'regal'), F.id + ': kein Regal'); if (F.tisch) ok('HLW1', T.moebel.some(m => m.art === 'tisch'), F.id + ': keine Tische');
    console.log('HLW1', F.id, T.L.vorlage, T.moebel.map(m => m.art).join(','), 'Sprung', T.sp.map(v => v.toFixed(1)).join(','));
    // HLW2: hinein mit W
    const n = T.L.tuer.n, vor = [T.L.tuer.c[0] - n[0] * 2.5, T.L.tuer.c[1] - n[1] * 2.5], b = Math.atan2(n[0], -n[1]);   // Vorwärts = (sin b, -cos b) = n
    const hin = await p.evaluate(async ([x, z, b, nr]) => { __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = b; __steht(null); __stehtAuf(x, z); __kam.modus = 1;
      const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w');
      for (let i = 0; i < 150; i++) { __schritt(1 / 60, 1); __bild(); __sp.blick = b; } ev('keyup', 'w');
      return { x: __sp.x, z: __sp.z, st: __steht(), drin: __hausInnen().drin(nr, __sp.x, __sp.z) }; }, [vor[0], vor[1], b, F.nr]);
    const raum = T.raeume.find(r => { let c = false; const P = r.poly; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const A = P[i], B = P[j]; if ((A[1] > hin.z) !== (B[1] > hin.z) && hin.x < (B[0] - A[0]) * (hin.z - A[1]) / (B[1] - A[1]) + A[0]) c = !c; } return c; });
    console.log('HLW2', F.id, JSON.stringify(hin), raum ? raum.art + '/' + raum.rolle : 'kein Raum');
    ok('HLW2', hin.drin && Math.abs(hin.st - T.h.z) <= 0.05 && raum && raum.rolle === 'verkauf', F.id + ': nicht im Verkaufsraum ' + JSON.stringify(hin));
    // HLW3: Tresen fest, Plätze frei, Weg hinter die Theke
    if (TR) { const r3 = await p.evaluate(([nr, tr, L, y]) => { __steht(y); const m = tr.poly.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]);
        const res = { mitte: __gangP(m[0], m[1], .3), kunde: __gangP(L.kunde[0], L.kunde[1], .3), verk: __gangP(L.verkaeufer[0], L.verkaeufer[1], .3) };
        const H = __hausInnen(), h = H.soll(nr), xs = h.p.map(q => q[0]), zs = h.p.map(q => q[1]), g = .25, key = (i, j) => i + ',' + j, vis = new Set(), st = [L.tuer.c[0] + L.tuer.n[0] * 0.5, L.tuer.c[1] + L.tuer.n[1] * 0.5], Q = [[Math.round(st[0] / g), Math.round(st[1] / g)]];
        vis.add(key(...Q[0])); let erreicht = false;
        while (Q.length && !erreicht) { const [i, j] = Q.pop(); if (Math.hypot(i * g - L.verkaeufer[0], j * g - L.verkaeufer[1]) <= 0.3) erreicht = true;
          for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (vis.has(key(a, b))) continue; vis.add(key(a, b)); const x = a * g, z = b * g;
            if (x < Math.min(...xs) || x > Math.max(...xs) || z < Math.min(...zs) || z > Math.max(...zs) || !H.drin(nr, x, z)) continue; __steht(y); if (__gangP(x, z, .3)) Q.push([a, b]); } }
        res.weg = erreicht; return res; }, [F.nr, TR, T.L, T.h.z]);
      console.log('HLW3', F.id, JSON.stringify(r3));
      ok('HLW3', r3.mitte === false && r3.kunde && r3.verk && r3.weg, F.id + ': ' + JSON.stringify(r3));
      const w = await p.evaluate(([L, y]) => { __sp.x = L.kunde[0]; __sp.z = L.kunde[1]; __steht(y); const b = Math.atan2(L.verkaeufer[0] - L.kunde[0], -(L.verkaeufer[1] - L.kunde[1])); __sp.blick = __kam.gier = b;
        const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w'); for (let i = 0; i < 120; i++) { __schritt(1 / 60, 1); __bild(); __sp.blick = b; } ev('keyup', 'w');
        const d0 = Math.hypot(L.verkaeufer[0] - L.kunde[0], L.verkaeufer[1] - L.kunde[1]), d = Math.hypot(__sp.x - L.kunde[0], __sp.z - L.kunde[1]); return { d0, d }; }, [T.L, T.h.z]);
      console.log('HLW3 W gegen den Tresen', F.id, JSON.stringify(w)); ok('HLW3', w.d < w.d0 / 2, F.id + ': durch den Tresen gelaufen ' + JSON.stringify(w)); }
    // HLW4: Bild
    await bild(5);
    const b4 = await p.evaluate(nr => { const H = __hausInnen(); return { moebel: H.moebel(nr), fenster: H.fenster ? H.fenster.haus(nr) : null }; }, F.nr);
    console.log('HLW4', F.id, JSON.stringify(b4));
    ok('HLW4', b4.moebel === T.moebel.length * 10 || b4.moebel >= T.moebel.length * 10, F.id + ': Möbel im Bild ' + b4.moebel + ' Dreiecke, erwartet ≥ ' + T.moebel.length * 10);
    ok('HLW4', b4.fenster && b4.fenster.ladentueren >= 1, F.id + ': Ladentür im Bild nicht offen');
    // HLW6 (Fassung 2)
    if (F.hw6) { const r6 = await p.evaluate(([nr, id, art, y]) => { const H = __hausInnen(), g = H.gen.haus(nr), h = H.soll(nr), RG = g.raeume.filter(r => r.geschoss === 0);
        const drin = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const A = P[i], B = P[j]; if ((A[1] > z) !== (B[1] > z) && x < (B[0] - A[0]) * (z - A[1]) / (B[1] - A[1]) + A[0]) c = !c; } return c; };
        const fl = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s / 2); };
        const L = g.laeden.find(l => l.id === id), lr = RG.filter(r => r.laden === id), res = { laden: Math.round(lr.reduce((s, r) => s + fl(r.poly), 0)), rest: RG.filter(r => r.art !== 'laden').length };
        // Fassung 3 (zweiter Prüfer Befund 6): Start 1,0 m hinter der Ladentür, Richtung auf die Mitte des nächsten Raums der Halle (nicht die Tür-Normale – dort sperrte schon der Tresen)
        if (art === 'halle') { const rest = RG.filter(r => r.art !== 'laden'), mi = r => r.poly.reduce((s, q) => [s[0] + q[0] / r.poly.length, s[1] + q[1] / r.poly.length], [0, 0]);
          const st = [L.tuer.c[0] + L.tuer.n[0] * 1.0, L.tuer.c[1] + L.tuer.n[1] * 1.0], ziel = rest.map(mi).sort((a, b) => Math.hypot(a[0] - st[0], a[1] - st[1]) - Math.hypot(b[0] - st[0], b[1] - st[1]))[0] || [st[0] + L.tuer.n[0], st[1] + L.tuer.n[1]];
          __sp.x = st[0]; __sp.z = st[1]; __steht(y); const b = Math.atan2(ziel[0] - st[0], -(ziel[1] - st[1])); __sp.blick = __kam.gier = b; res.ziel = ziel;
          const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w'); for (let i = 0; i < 300; i++) { __schritt(1 / 60, 1); __sp.blick = b; } ev('keyup', 'w'); __bild();
          res.ende = [__sp.x, __sp.z]; res.weg = Math.hypot(__sp.x - L.kunde[0], __sp.z - L.kunde[1]); res.imLaden = lr.some(r => drin(r.poly, __sp.x, __sp.z)); }
        else { res.durch = 0; for (const o of g.oeffnungen) { if (o.art !== 'durchgang' || Math.abs(o.y0 - h.z) > 0.3) continue; for (const sg of [1, -1]) { const P = h.p; let bi = 0, bm = 1e9;
          for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], dx = B[0] - A[0], dz = B[1] - A[1], t = Math.max(0, Math.min(1, ((o.c[0] - A[0]) * dx + (o.c[1] - A[1]) * dz) / (dx * dx + dz * dz))), e = Math.hypot(A[0] + dx * t - o.c[0], A[1] + dz * t - o.c[1]); if (e < bm) { bm = e; bi = i; } }
          const A = P[bi], B = P[(bi + 1) % P.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), q = [o.c[0] - (B[1] - A[1]) / l * 0.4 * sg, o.c[1] + (B[0] - A[0]) / l * 0.4 * sg];
          if (drin(P, q[0], q[1]) && lr.some(r => drin(r.poly, q[0], q[1]))) res.durch++; } } }
        return res; }, [F.nr, F.id, F.hw6, T.h.z]);
      console.log('HLW6', F.id, JSON.stringify(r6));
      if (F.hw6 === 'halle') ok('HLW6', r6.laden <= 250 && r6.rest > 0 && r6.imLaden && r6.weg > 0.5, F.id + ': ' + JSON.stringify(r6));
      else ok('HLW6', r6.durch === 0, F.id + ': Durchgang in den Laden ' + JSON.stringify(r6)); }
  }
  ende();
  async function ende() {
    ok('HLW5', !seite.length, 'Seitenfehler: ' + seite.join(' | '));
    let alle = true; for (const k of ['HLW1', 'HLW2', 'HLW3', 'HLW4', 'HLW5', 'HLW6']) { const L = E[k] || []; if (L.length) alle = false; console.log(k + (L.length ? ' ROT ' + L.join(' | ') : ' grün')); }
    if (GEGEN) { const soll = { ohnemoebel: 'HLW4', ladentuer: 'HLW4', ohne: 'HLW1', hallenoffen: 'HLW6' }[GEGEN]; console.log('GEGENPROBE ' + GEGEN + ': ' + soll + ((E[soll] || []).length ? ' schlägt an' : ' BLEIBT GRÜN')); }
    console.log(alle ? 'ALLES GRÜN' : 'NICHT GRÜN'); await br.close(); process.exit(alle ? 0 : 1);
  }
})().catch(e => { console.error('FEHLER', e); process.exit(2); });
