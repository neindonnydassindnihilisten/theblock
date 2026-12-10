// THE BLOCK – Strang H, HF1 Probe EG-Bausatz in der Welt (Lauf H 27, Auftrag 2026-12-10-0949-hf1-probe, Bauzettel docs/plan/bauzettel-fassade-mh.md Abschnitt „Lauf H 27“).
// Vor dem Bau geschrieben (Prüfung zuerst). Aufruf aus einem Arbeitsordner: node <repo>/test/k3-fassade-probe.cjs <datei> [--gegenprobe aus|glas10|tuerbreit] [--nur-bild] [--name <zusatz>]
//  HP1 je Probeladen (Sprungpunkt „Test: Ladenfront Lxxx“): Haus erzeugt, Teile geladen, jede Achse der Ladenzone hat ein neues Teil, das alte Feld ist ausgeblendet
//  HP2 (HF1 in der Welt) Loch = gezeichnetes Glas ≤ 2 cm: gemessen an dem, was gezeichnet wird – Dreiecke aus den Puffern der Schicht und Alpha der Bilder (Bildpunkte),
//      gegen das Loch des Erzeugers (gen.haus().oeffnungen, Wand aus dem Soll-Vieleck). Innen (2 cm vom Rand) durchsichtig, übriges Feld der Achse (Fuß bis EG-Höhe) deckend. Fassung 2 nach dem zweiten Prüfer (Befunde 17–19).
//  HP3 kein alter Rahmen auf einem Feld der Zone (Rahmenstücke des alten Bildes liegen nicht vor dem Loch ±0,3 m im EG)
//  HP4 Prüfbilder aus der Schulter-Sicht je Probeladen: hfp-<laden><zusatz>.png (Bildrunde vorher/nachher: dieselbe Prüfung mit --nur-bild auf der Hauptfassung)
// Gegenproben am Prüfling (LH50): aus (?hfprobe=0) → HP1 rot; glas10 (?hfmut=glas10, Glasstreifen 10 cm verschoben) → HP2 rot; tuerbreit (?hfmut=tuerbreit) → HP2 rot.
//  HP5 (Lauf H 28, Befund 20) Bild richtig herum (Bild-u wächst mit Bildschirm-x, über VP) und Eckvariante nach Achsrand ≤ 0,3 m vom Wandende (aus dem Soll); Gegenproben spiegel, ecketausch → HP5 rot
//  HP6 (Lauf H 28, Befund 22) Sicht von oben: Felder zurück (aus = 0); zurück in Schulter-Sicht und nach Vergessen/Neu-Erzeugen wieder HP1–HP3/HP5; Bild hfp-<L>-neu.png
const { chromium } = require('playwright'), path = require('path');
const datei = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--') && !/^(aus|glas10|tuerbreit|spiegel|ecketausch)$/.test(a) && process.argv[process.argv.indexOf(a) - 1] !== '--name'));
const gi = process.argv.indexOf('--gegenprobe'), GEGEN = gi > 0 ? process.argv[gi + 1] : null, NUR_BILD = process.argv.includes('--nur-bild');
const ni = process.argv.indexOf('--name'), ZUSATZ = ni > 0 ? process.argv[ni + 1] : '';
const LAEDEN = { L145: 102455, L360: 100924, L149: 100492, L062: 100516, L106: 100708, L031: 100949 };
const ACHSEN = { L145: 3, L360: 1, L149: 3, L062: 4, L106: 2, L031: 4 };   // Befund 18: fest aus dem Planer-Lauf in Node (Lauf H 27), nicht aus der Schicht   // aus dem Planer (Lauf H 27), Haus-Nummern unabhängig von der Schicht
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); return b; }, seite = [];
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const q = GEGEN === 'aus' ? '&hfprobe=0' : GEGEN ? '&hfmut=' + GEGEN : '';
  await p.goto('file://' + datei + '?uhr=11' + q, { timeout: 240000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.evaluate(() => { window.__bild = () => { if (__steht() !== undefined) __steht(bodenY(__sp.x, __sp.z, __steht())); }; });
  const springe = n => p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, n);
  const bild = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  for (const [L, NR] of Object.entries(LAEDEN)) {
    const da = await springe('Test: Ladenfront ' + L);
    if (NUR_BILD && !da) {   // Hauptfassung (vorher): gleicher Standpunkt aus dem Probe-Sprungpunkt geht nicht – Stelle über die Ladentür der Karte
      const ort = await p.evaluate(([L, nr]) => { const l = (D.k3w.laeden || []).find(x => x.id === L), h = D.haus.find(x => x.nr === nr); if (!l || !h) return null; const P = h.p; let bi = 0, bd = 1e9;
        const ab = (A, B, q) => { const dx = B[0] - A[0], dy = B[1] - A[1], t = Math.max(0, Math.min(1, ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(A[0] + dx * t - q[0], A[1] + dy * t - q[1]); };
        for (let i = 0; i < P.length; i++) { const d = ab(P[i], P[(i + 1) % P.length], l.tuer); if (d < bd) { bd = d; bi = i; } }
        const A = P[bi], B = P[(bi + 1) % P.length], Lw = Math.hypot(B[0] - A[0], B[1] - A[1]); let n = [(B[1] - A[1]) / Lw, -(B[0] - A[0]) / Lw]; const cx = P.reduce((s, q) => s + q[0], 0) / P.length, cy = P.reduce((s, q) => s + q[1], 0) / P.length;
        if ((l.tuer[0] - cx) * n[0] + (l.tuer[1] - cy) * n[1] < 0) n = [-n[0], -n[1]]; const x = l.tuer[0] + n[0] * 9, z = l.tuer[1] + n[1] * 9, b = Math.atan2(-n[0], n[1]);
        __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = b; __steht(null); __stehtAuf(x, z); __kam.modus = 1; return [x, z]; }, [L, NR]);
      ok('HP4', !!ort, L + ': Stelle nicht gefunden'); }
    else ok('HP1', da, 'Sprungpunkt fehlt: Test: Ladenfront ' + L);
    if (!da && !NUR_BILD) continue;
    await bild(30);
    if (!NUR_BILD) {
      await p.waitForFunction(nr => { const H = window.__hausInnen && __hausInnen(); return H && H.hfprobe && H.hfprobe.stat().bereit && H.erzeugt(nr); }, NR, { timeout: 120000 }).catch(() => {});
      await bild(5);
      await pruefe(L, NR, '');
    }
    await p.screenshot({ path: 'hfp-' + L + ZUSATZ + '.png' });
  }
  // HP6 (Befund 22, Lauf H 28): Sicht von oben gibt die Felder zurück und zeichnet keine Teile; zurück in Schulter-Sicht und nach Vergessen/Neu-Erzeugen wieder HP1–HP3/HP5
  if (!NUR_BILD) for (const [L, NR] of Object.entries(LAEDEN)) {
    if (!(await springe('Test: Ladenfront ' + L))) continue; await bild(20);
    await p.waitForFunction(nr => { const H = __hausInnen(); return H && H.hfprobe && H.hfprobe.stat().bereit && H.erzeugt(nr); }, NR, { timeout: 120000 }).catch(() => {});
    await p.evaluate(() => { __kam.modus = 0; }); await bild(8);
    const oben = await p.evaluate(nr => { const H = __hausInnen(), h = H.hfprobe.haus(nr); return h ? { aus: h.aus, felder: h.felder, gezeichnet: H.hfprobe.stat().n, modus: __kam.modus } : null; }, NR);
    console.log('HP6 oben', L, JSON.stringify(oben));
    ok('HP6', oben && oben.felder > 0 && oben.aus === 0 && oben.modus === 0, L + ' oben: ' + JSON.stringify(oben));
    await p.evaluate(() => { __kam.modus = 1; }); await bild(8);
    const zur = await p.evaluate(nr => { const h = __hausInnen().hfprobe.haus(nr); return h ? { aus: h.aus, felder: h.felder } : null; }, NR);
    ok('HP6', zur && zur.aus === zur.felder && zur.felder === ACHSEN[L], L + ' zurück in Schulter-Sicht: ' + JSON.stringify(zur));
    await pruefe(L, NR, ' nach Sicht oben');
    // weit weg (> Vergessen-Umkreis), Haus muss vergessen werden; zurück: neu erzeugt, wieder gemessen
    const weg = await p.evaluate(nr => { const H = __hausInnen(), [an, ab] = H.umkreis; __sp.x += ab + 60; __steht(null); __stehtAuf(__sp.x, __sp.z); return [an, ab]; }, NR);
    let vergessen = false; for (let k = 0; k < 40 && !vergessen; k++) { await bild(5); vergessen = await p.evaluate(nr => !__hausInnen().erzeugt(nr), NR); }
    ok('HP6', vergessen, L + ': Haus nach ' + (weg[1] + 60) + ' m nicht vergessen');
    await springe('Test: Ladenfront ' + L); await bild(20);
    await p.waitForFunction(nr => __hausInnen().erzeugt(nr), NR, { timeout: 120000 }).catch(() => {}); await bild(5);
    await pruefe(L, NR, ' neu erzeugt');
    await p.screenshot({ path: 'hfp-' + L + '-neu' + ZUSATZ + '.png' });
  }
  ende();
  async function pruefe(L, NR, TAG) {
      const r = await p.evaluate(async ([L, nr]) => {
        const H = __hausInnen(); if (!H || !H.hfprobe) return { fehler: 'keine Schicht hfprobe' }; const st = H.hfprobe.stat(), hp = H.hfprobe.haus(nr); if (!hp) return { fehler: 'Haus nicht erzeugt', st };
        const zone = H.hfprobe.zonen().find(z => z.laden === L), s = H.soll(nr);
        // Alpha der Bilder (Bildpunkte, wie die Seite sie lädt)
        const AL = {}; for (const B of hp.puffer) if (!AL[B.key]) { const e = window.__hfTeile[B.key]; const im = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = e.url; });
          const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); AL[B.key] = { w: im.width, h: im.height, a: x.getImageData(0, 0, im.width, im.height).data }; }
        const alpha = (k, u, v) => { const A = AL[k], x = Math.max(0, Math.min(A.w - 1, Math.floor(u * A.w))), y = Math.max(0, Math.min(A.h - 1, Math.floor(v * A.h))); return A.a[(y * A.w + x) * 4 + 3] / 255; };
        const fehl = [], H5 = { paare: 0, falsch: [], ecke: [] }; let innen = 0, aussen = 0;
        // Befund 17: Loch aus dem Erzeuger (gen.haus().oeffnungen, über die Achsmitte), Wandrichtung und Normale aus dem Vieleck des Solls – nicht F.o/wand() der Schicht
        const GO = H.gen.haus(nr).oeffnungen, cx = s.p.reduce((a, q) => a + q[0], 0) / s.p.length, cz = s.p.reduce((a, q) => a + q[1], 0) / s.p.length;
        const LO = hp.loecher.map(ls => { const g = GO.find(o => o.ac && ls.ac && Math.hypot(o.ac[0] - ls.ac[0], o.ac[1] - ls.ac[1]) < 0.01); if (!g) return null; const P0 = s.p[g.i], P1 = s.p[(g.i + 1) % s.p.length], Lw = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1, d = [(P1[0] - P0[0]) / Lw, (P1[1] - P0[1]) / Lw];
          let n = [d[1], -d[0]]; if ((g.c[0] - cx) * n[0] + (g.c[1] - cz) * n[1] < 0) n = [-n[0], -n[1]]; return { art: g.art, c: g.c, ac: g.ac, b: g.b, y0: g.y0, y1: g.y1, d, n, P0, P1 }; });
        if (LO.some(x => !x)) fehl.push(['Loch des Erzeugers fehlt']);
        for (const o of LO.filter(Boolean)) { const d = o.d, n = o.n, U = P => (P[0] - o.c[0]) * d[0] + (P[2] - o.c[1]) * d[1];
          const T = []; for (const B of hp.puffer) for (let i = 0; i + 23 < B.v.length; i += 24) { const t = [0, 1, 2].map(k => { const j = i + k * 8; return [U([B.v[j], 0, B.v[j + 2]]), B.v[j + 1], B.v[j + 3], B.v[j + 4], Math.abs((B.v[j] - o.c[0]) * n[0] + (B.v[j + 2] - o.c[1]) * n[1])]; }); if (t.every(q => q[4] < 0.3)) T.push([B.key, t]); }
          const deckt = (u, y) => { let r = null; for (const [k, t] of T) { const [a, b, c] = t, den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-9) continue;
              const l1 = ((b[1] - c[1]) * (u - c[0]) + (c[0] - b[0]) * (y - c[1])) / den, l2 = ((c[1] - a[1]) * (u - c[0]) + (a[0] - c[0]) * (y - c[1])) / den, l3 = 1 - l1 - l2; if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
              const al = alpha(k, l1 * a[2] + l2 * b[2] + l3 * c[2], l1 * a[3] + l2 * b[3] + l3 * c[3]); r = Math.max(r === null ? 0 : r, al); } return r; };   // null = nichts gezeichnet
          // Feld der Achse aus dem Soll (Raster, nicht aus der Schicht): Ring nur innerhalb der eigenen Achse (die Nachbarachse außerhalb der Zone hat das alte Bild)
          let ax = null; for (const W of s.waende) for (const a of W.achsen) if (o.ac && Math.hypot(a.c[0] - o.ac[0], a.c[1] - o.ac[1]) < 0.02) ax = a;
          if (!ax) { fehl.push(['Achse im Soll fehlt', o.art]); continue; } const am = (ax.c[0] - o.c[0]) * d[0] + (ax.c[1] - o.c[1]) * d[1], fa = am - ax.b / 2 + 0.01, fb = am + ax.b / 2 - 0.01;
          // HP5 (Befund 20, Lauf H 28): Bild richtig herum – Bild-u wächst mit Bildschirm-x, gemessen über die Kamera-Matrix VP des Motors (nicht über die Rechnung der Schicht)
          if (typeof VP === 'undefined' || !VP) H5.falsch.push('VP fehlt'); else {
            const ndc = (x, y, z) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return w > 0.01 ? (VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w : null; }, ym = s.z + 1.5;
            const x0 = ndc(o.c[0], ym, o.c[1]), x1 = ndc(o.c[0] + d[0], ym, o.c[1] + d[1]); if (x0 === null || x1 === null) H5.falsch.push('Loch hinter der Kamera ' + o.art); else {
              const sd = Math.sign(x1 - x0);   // +1: Wandrichtung d zeigt auf dem Bildschirm nach rechts
              for (const [k, t] of T) for (const [i1, i2] of [[0, 1], [1, 2], [0, 2]]) { const A1 = t[i1], A2 = t[i2]; if (Math.abs(A1[1] - A2[1]) > 1e-4 || Math.abs(A1[0] - A2[0]) < 1e-3 || Math.abs(A1[2] - A2[2]) < 1e-4) continue;
                H5.paare++; if (Math.sign(A2[2] - A1[2]) !== Math.sign(A2[0] - A1[0]) * sd) H5.falsch.push([k, o.art, +A1[0].toFixed(2), +A2[0].toFixed(2), +A1[2].toFixed(3), +A2[2].toFixed(3)]); }
              // Eckvariante: Achsrand ≤ 0,3 m vom Wandende (Regel des Planers, Befund 10) – aus Soll-Achse und Soll-Vieleck; links/rechts aus Sicht des Bildschirms
              if (o.art !== 'tuer') { const uP0 = (o.P0[0] - o.c[0]) * d[0] + (o.P0[1] - o.c[1]) * d[1], uP1 = (o.P1[0] - o.c[0]) * d[0] + (o.P1[1] - o.c[1]) * d[1];
                const rLo = (am - ax.b / 2) - Math.min(uP0, uP1), rHi = Math.max(uP0, uP1) - (am + ax.b / 2), eLo = rLo <= 0.3, eHi = rHi <= 0.3;
                const sL = sd > 0 ? eLo : eHi, sR = sd > 0 ? eHi : eLo, keys = [...new Set(T.filter(q => q[1].every(v => v[0] >= am - ax.b / 2 - 0.01 && v[0] <= am + ax.b / 2 + 0.01)).map(q => q[0]).filter(q => /^hf_schau_/.test(q)))];   /* nur Teile im Feld dieser Achse */
                for (const key of keys) H5.ecke.push({ key, soll: (sL ? 'el' : '') + (sR ? 'er' : ''), ist: (/_el/.test(key) ? 'el' : '') + (/_er/.test(key) ? 'er' : ''), rl: +(sd > 0 ? rLo : rHi).toFixed(2), rr: +(sd > 0 ? rHi : rLo).toFixed(2) }); } } }
          const hb = o.b / 2, yTop = s.z + s.eg - 0.02, ST = 0.05;
          for (let u = fa; u <= fb + 1e-9; u += ST) for (let y = s.z + 0.03; y <= yTop + 1e-9; y += ST) {
            const inU = Math.abs(u) <= hb - 0.02, inY = y >= o.y0 + 0.02 && y <= o.y1 - 0.02, ausU = Math.abs(u) >= hb + 0.02, ausY = y <= o.y0 - 0.02 || y >= o.y1 + 0.02;
            const nah = !(inU && inY) && !(ausU || ausY); if (nah) continue; if (u < fa || u > fb) continue;   /* Befund 19: ganzes Feld der Achse bis EG-Höhe, nicht nur ein Ring */
            const a = deckt(u, y);
            if (inU && inY) { innen++; if (a !== null && a >= 0.42) fehl.push(['deckt im Loch', o.art, +u.toFixed(2), +(y - s.z).toFixed(2), +a.toFixed(2)]); }
            else { aussen++; if (a === null || a < 0.42) fehl.push([a === null ? 'nichts gezeichnet' : 'durchsichtig neben dem Loch', o.art, +u.toFixed(2), +(y - s.z).toFixed(2)]); } } }
        // HP3: alte Rahmenstücke vor einem Loch der Zone (EG, ±0,3 m)
        const alt = []; const SK = H.fenster.stuecke(nr) || [];
        for (const S2 of SK) { const a = new Float32Array(S2.n * 8); gl.bindBuffer(gl.ARRAY_BUFFER, S2.b); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, a);
          for (let i = 0; i + 23 < a.length; i += 24) { const mx = (a[i] + a[i + 8] + a[i + 16]) / 3, my = (a[i + 1] + a[i + 9] + a[i + 17]) / 3, mz = (a[i + 2] + a[i + 10] + a[i + 18]) / 3;
            for (const o of hp.loecher) { const u = (mx - o.c[0]) * o.d[0] + (mz - o.c[1]) * o.d[1], dn = Math.abs((mx - o.c[0]) * o.n[0] + (mz - o.c[1]) * o.n[1]); if (dn < 0.1 && Math.abs(u) <= o.b / 2 + 0.3 && my < s.z + s.eg) { alt.push([S2.key, +u.toFixed(2), +(my - s.z).toFixed(2)]); break; } } } }
        return { hp5: H5, st, zone, felder: hp.felder, aus: hp.aus, loecher: hp.loecher.length, puffer: hp.puffer.map(B => B.key), innen, aussen, fehl: fehl.slice(0, 12), nFehl: fehl.length, alt: alt.slice(0, 6), nAlt: alt.length };
      }, [L, NR]);
      console.log('HP' + TAG, L, JSON.stringify(Object.assign({}, r, { st: r.st && { bereit: r.st.bereit, geladen: r.st.geladen, zonen: r.st.zonen } })));
      if (r.fehler) { ok('HP1', false, L + TAG + ': ' + r.fehler); return; }
      ok('HP1', r.zone && r.felder === ACHSEN[L] && r.aus === r.felder && r.loecher === ACHSEN[L], L + TAG + ': Felder ' + r.felder + ' aus ' + r.aus + ' Achsen ' + (r.zone && r.zone.achsen));
      ok('HP2', r.nFehl === 0 && r.innen > 0 && r.aussen > 0, L + TAG + ': ' + r.nFehl + ' Punkte falsch ' + JSON.stringify(r.fehl.slice(0, 4)));
      ok('HP3', r.nAlt === 0, L + TAG + ': ' + r.nAlt + ' alte Rahmenstücke ' + JSON.stringify(r.alt.slice(0, 3)));
      ok('HP5', r.hp5 && r.hp5.paare > 0 && r.hp5.falsch.length === 0, L + TAG + ': ' + JSON.stringify(r.hp5 && { paare: r.hp5.paare, falsch: r.hp5.falsch.slice(0, 4) }));
      if (r.hp5 && r.zone && r.zone.teile.some(k => /^hf_schau_/.test(k))) ok('HP5', r.hp5.ecke.length > 0, L + TAG + ': keine Eckvariante geprüft'); if (r.hp5) for (const e of r.hp5.ecke) ok('HP5', e.ist === e.soll, L + TAG + ': Eckvariante ' + e.key + ' soll ' + e.soll + ' (Rand links ' + e.rl + ' m, rechts ' + e.rr + ' m vom Wandende)');
  }
  async function ende() { if (seite.length) ok('HP1', false, 'Seitenfehler ' + seite.join(' | '));
    const R = NUR_BILD ? ['HP4'] : ['HP1', 'HP2', 'HP3', 'HP5', 'HP6']; let rot = 0;
    for (const n of R) { const f = E[n] || []; console.log(n, f.length ? 'ROT ' + f.length + ' ' + f.slice(0, 6).join(' ; ') : 'grün'); if (f.length) rot++; }
    console.log(rot ? 'NICHT GRÜN (' + rot + ')' : 'ALLES GRÜN'); await br.close(); process.exit(rot ? 1 : 0); }
})();
