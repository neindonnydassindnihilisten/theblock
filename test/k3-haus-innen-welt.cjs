// THE BLOCK – Strang H, H1c Einbau des Raum-Erzeugers in die Welt (Auftrag 2026-12-09-0949-h1c, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H1c).
// Vor der Schicht geschrieben (Prüfung zuerst). Aufruf aus einem Arbeitsordner: node <repo>/test/k3-haus-innen-welt.cjs <datei> [--gegenprobe tuerzu|bodenweg|ohne]
//  HW1 Sprungpunkt „Test: Haus begehbar“ da; nach dem Sprung ist das Testhaus erzeugt; im Umkreis 60 m mindestens 10 Körper erzeugt, je Bild höchstens einer (Verteilung, WH16)
//  HW2 hinein: von 2,5 m vor der Haustür mit W geradeaus (Motor: gang/blockiert/bodenY, keine Abkürzung) – die Figur steht danach im Haus auf dem Boden des EG (±5 cm)
//  HW3 Wände halten: an jeder Fensterachse des EG und an zwei Wandstücken der Fassade ist 0,1 m vor der Wand gesperrt (von außen und von innen);
//      jede Innenwand des EG sperrt in ihrer Mitte; 3 s mit W gegen eine Fensterachse: die Figur bleibt draußen
//  HW4 kein Sturz: in jedem Raum jedes Geschosses trägt der Boden am Raumpunkt auf seiner Höhe (bodenY ±2 cm); 2 s Stehen im obersten Geschoss: Höhe bleibt;
//      entlang jedes Treppenlaufs (0,1 m) steigt der Boden je Schritt höchstens 0,21 m, oben wird das nächste Geschoss erreicht; mit W den ersten Lauf hinauf (Motor)
//  HW5 Strahl: Schnittstelle der Schicht – durch die Mitte einer Fensterachse (EG) von außen nach innen frei, durch ein Wandstück daneben gesperrt
//  HW6 Abbau: Sprung zum Start (weit weg) – das Testhaus ist nicht mehr erzeugt, ein Punkt in seinem Inneren ist wieder gesperrt (Körper der Welt)
//  HW7 außen unverändert: 300 Punkte im Umkreis, mindestens 1 m neben jedem erzeugten Haus – blockiert gleich dem Original des Motors (__blockiert);
//      im Auto keine Durchfahrt durch eine Haustür; keine Seitenfehler
//  HW8 Bild: drinnen werden Innenwände, Decken und Treppen gezeichnet (Dreiecke > 0); die Schulterkamera bleibt im Haus der Figur (nicht draußen vor der Tür); Prüfbild hw8-innen.png
// --gegenprobe tuerzu: Seite mit ?hausinnen=tuerzu (Türen der Fassade bleiben zu) – HW2 muss rot werden; bodenweg: ?hausinnen=bodenweg (Obergeschosse ohne Boden) – HW4 rot;
// ohne: ?hausinnen=0 (Schicht aus) – HW1 rot
const { chromium } = require('playwright'), fs = require('fs');
// Ohne Bilder läuft nur der Spielschritt: die Fußhöhe (steht) setzt der Motor aber im Bild (zeichne: gy = bodenY(sp, steht); steht = gy). __bild() tut genau das nach jedem Schritt.
const datei = require('path').resolve(process.argv.slice(2).find(a => !a.startsWith('--')));
const gi = process.argv.indexOf('--gegenprobe'), GEGEN = gi > 0 ? process.argv[gi + 1] : null;
const PUNKT = 'Test: Haus begehbar', START = 'Bahnhofsvorplatz (Start)', NR = 103220;
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); return b; }, seite = [];
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const q = GEGEN === 'ohne' ? '&hausinnen=0' : GEGEN ? '&hausinnen=' + GEGEN : '';
  await p.goto('file://' + datei + '?uhr=11' + q, { timeout: 240000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.evaluate(() => { window.__bild = () => { if (__steht() !== undefined) __steht(bodenY(__sp.x, __sp.z, __steht())); }; });
  const springe = n => p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, n);
  const schr = n => p.evaluate(n => { for (let i = 0; i < n; i++) __schritt(1 / 60, 1); __bild(); }, n);
  const bild = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const da = await springe(PUNKT); ok('HW1', da, 'Sprungpunkt fehlt: ' + PUNKT);
  const schicht = await p.evaluate(() => typeof window.__hausInnen === 'function'); ok('HW1', schicht, 'Schicht __hausInnen fehlt');
  if (!da || !schicht) return ende();
  await bild(3); await schr(2);
  // Daten des Testhauses aus der Schicht (Soll aus __raster, Erzeuger-Ausgabe)
  const T = await p.evaluate(nr => { const H = __hausInnen(), h = H.soll(nr), g = H.erzeugt(nr) ? H.gen.haus(nr) : null; return { h, g, st: __steht(), sp: [__sp.x, __sp.z] }; }, NR);
  ok('HW1', T.h && T.g, 'Testhaus ' + NR + ' nicht erzeugt'); if (!T.h || !T.g) return ende();
  await bild(40);
  const u = await p.evaluate(() => { const H = __hausInnen(); return { n: H.aktiv().length, jeBild: H.zeit.jeBildMax, mittel: H.zeit.mittel, max: H.zeit.max }; });
  console.log('HW1', JSON.stringify(u)); ok('HW1', u.n >= 10 && u.jeBild <= 1, 'Umkreis: ' + JSON.stringify(u));
  const h = T.h, W = h.waende.find(w => w.achsen.some(a => a.r === 'T')), tA = W.achsen.find(a => a.r === 'T');
  const wa = await p.evaluate(([nr, i]) => __hausInnen().wand(nr, i), [NR, W.i]);   // { d, n } n nach außen
  // HW2: hinein mit W
  const vor = [tA.c[0] + wa.n[0] * 2.5, tA.c[1] + wa.n[1] * 2.5], blick = Math.atan2(-wa.n[0], wa.n[1]);   // Vorwärts = (sin b, -cos b) = -n
  const hinein = await p.evaluate(async ([x, z, b, h]) => { __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = b; __steht(null); __stehtAuf(x, z); __kam.modus = 1;
    const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w');
    for (let i = 0; i < 300; i++) { __schritt(1 / 60, 1); __bild(); __sp.blick = b; } ev('keyup', 'w');
    return { x: __sp.x, z: __sp.z, st: __steht(), drin: __hausInnen().drin(h.nr, __sp.x, __sp.z) }; }, [vor[0], vor[1], blick, h]);
  console.log('HW2', JSON.stringify(hinein), 'EG', h.z);
  ok('HW2', hinein.drin && Math.abs(hinein.st - h.z) <= 0.05, 'nicht hineingekommen: ' + JSON.stringify(hinein));
  // HW3: Wände
  const w3 = await p.evaluate(([nr]) => { const H = __hausInnen(), h = H.soll(nr), g = H.gen.haus(nr), out = []; const y = h.z;
    for (const W of h.waende) { const w = H.wand(nr, W.i); for (const a of W.achsen) if (a.r === 'F' || a.r === 'B') for (const s of [1, -1]) { const x = a.c[0] + w.n[0] * 0.1 * s, z = a.c[1] + w.n[1] * 0.1 * s;   /* 0,1 m vor der Wandlinie (Kopf HW3; Fassung 1 nahm 0,4 m > r – Testfehler) */ if (!blockiert(x, z, .3, y)) out.push(['außenwand', W.i, a.r, s, +x.toFixed(2), +z.toFixed(2)]); } }
    let iw = 0; for (const w of g.waende) { if (w.y0 > y + 0.1) continue; const x = (w.a[0] + w.b[0]) / 2, z = (w.a[1] + w.b[1]) / 2; iw++; if (!blockiert(x, z, .3, y)) out.push(['innenwand', w.a, w.b]); }
    return { out, iw }; }, [NR]);
  console.log('HW3', 'Innenwände EG', w3.iw, 'offen', w3.out.length, JSON.stringify(w3.out.slice(0, 4)));
  ok('HW3', w3.iw > 0 && !w3.out.length, 'Wand offen: ' + JSON.stringify(w3.out.slice(0, 4)));
  const fA = W.achsen.find(a => a.r === 'F');
  const gegen = await p.evaluate(async ([x, z, b, nr]) => { __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = b; __steht(null); __stehtAuf(x, z);
    const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w'); for (let i = 0; i < 180; i++) { __schritt(1 / 60, 1); __bild(); __sp.blick = b; } ev('keyup', 'w');
    return { drin: __hausInnen().drin(nr, __sp.x, __sp.z), x: __sp.x, z: __sp.z }; }, [fA.c[0] + wa.n[0] * 2, fA.c[1] + wa.n[1] * 2, blick, NR]);
  ok('HW3', !gegen.drin, 'durch die Fensterachse ins Haus gelaufen: ' + JSON.stringify(gegen));
  // HW4: Böden und Treppen
  const w4 = await p.evaluate(([nr]) => { const H = __hausInnen(), g = H.gen.haus(nr), out = [], tr = [];
    const imP = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const loch = (x, z) => g.treppen.some(t => imP(x, z, t.poly)) || g.laeufe.some(t => imP(x, z, t.poly));   /* Raumpunkt nicht im Treppenloch und nicht auf einem Lauf (Fassung 1 traf Läufe – Testfehler) */
    const punkt = P => { const xs = P.map(q => q[0]), zs = P.map(q => q[1]); let best = null, bm = 0.35; for (let x = Math.min(...xs); x <= Math.max(...xs); x += 0.2) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 0.2) if (imP(x, z, P) && !loch(x, z)) { const m = H.randAbst(nr, x, z); let rm = 1e9; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], dx = B[0] - A[0], dz = B[1] - A[1], l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / l)); rm = Math.min(rm, Math.hypot(A[0] + dx * t - x, A[1] + dz * t - z)); } if (rm > bm) { bm = rm; best = [x, z]; } void m; } return best; };
    let ohne = 0; for (const r of g.raeume) { const pt = punkt(r.poly); if (!pt) { ohne++; continue; } const b = bodenY(pt[0], pt[1], r.y + 0.05); if (b === null || Math.abs(b - r.y) > 0.02) out.push([r.id, r.geschoss, r.y, b]); }
    for (const L of g.laeufe) { const P = L.poly, m0 = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], m1 = [(P[2][0] + P[3][0]) / 2, (P[2][1] + P[3][1]) / 2], auf = L.y1 >= L.y0, a = auf ? m0 : m1, c = auf ? m1 : m0, l = Math.hypot(c[0] - a[0], c[1] - a[1]);   /* immer von unten nach oben (Fassung 1 lief abwärts – Testfehler) */
      let y = Math.min(L.y0, L.y1), maxS = 0, n = Math.ceil(l / 0.1); for (let i = 1; i <= n; i++) { const t = i / n, yy = bodenY(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, y); maxS = Math.max(maxS, yy - y); y = yy; }
      tr.push({ y0: L.y0, y1: L.y1, oben: +y.toFixed(3), maxS: +maxS.toFixed(3) }); }
    return { out, tr, n: g.raeume.length, ohne }; }, [NR]);
  console.log('HW4 Räume', w4.n, 'ohne Prüfpunkt', w4.ohne, 'ohne Boden', w4.out.length, JSON.stringify(w4.out.slice(0, 3)), 'Läufe', JSON.stringify(w4.tr.slice(0, 3)));
  ok('HW4', !w4.out.length && w4.ohne <= w4.n / 10, 'Räume ohne Boden (ohne Prüfpunkt ' + w4.ohne + '): ' + JSON.stringify(w4.out.slice(0, 4)));
  ok('HW4', w4.tr.length > 0 && w4.tr.every(t => t.maxS <= 0.21 + 1e-6 && Math.abs(t.oben - Math.max(t.y0, t.y1)) <= 0.05), 'Treppe: ' + JSON.stringify(w4.tr.filter(t => !(t.maxS <= 0.211 && Math.abs(t.oben - Math.max(t.y0, t.y1)) <= 0.05)).slice(0, 3)));
  const oben = await p.evaluate(([nr]) => { const H = __hausInnen(), g = H.gen.haus(nr), gm = Math.max(...g.raeume.map(r => r.geschoss)), r = g.raeume.find(r => r.geschoss === gm && r.art === 'wohnen') || g.raeume.find(r => r.geschoss === gm), pt = H.innenPunkt(r.poly);
    __sp.x = pt[0]; __sp.z = pt[1]; __steht(r.y); for (let i = 0; i < 120; i++) __schritt(1 / 60, 1); __bild(); return { soll: r.y, ist: __steht(), drin: H.drin(nr, __sp.x, __sp.z) }; }, [NR]);
  // Treppe hinauf gehen (Motor: gang/blockiert/bodenY): vom Fuß des ersten steigenden Laufs 4 s mit W in Laufrichtung – oben am Ende des Laufs (±5 cm)
  const hoch = await p.evaluate(([nr]) => { const H = __hausInnen(), g = H.gen.haus(nr), L = g.laeufe.filter(q => q.y1 > q.y0 + 0.5).sort((a, b) => a.y0 - b.y0)[0]; if (!L) return null; const P = L.poly;
    const a = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], c = [(P[2][0] + P[3][0]) / 2, (P[2][1] + P[3][1]) / 2], l = Math.hypot(c[0] - a[0], c[1] - a[1]), d = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], b = Math.atan2(d[0], -d[1]);
    __sp.x = a[0] - d[0] * 0.4; __sp.z = a[1] - d[1] * 0.4; __sp.blick = __kam.gier = b; __steht(null); __steht(bodenY(__sp.x, __sp.z, L.y0 - 0.2));
    const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w'); let m = 0;
    for (let i = 0; i < 240; i++) { __schritt(1 / 60, 1); __bild(); __sp.blick = b; m = Math.max(m, __steht()); } ev('keyup', 'w'); return { start: L.y0, ziel: L.y1, hoechst: +m.toFixed(3), ist: +__steht().toFixed(3) }; }, [NR]);
  console.log('HW4 Treppe gehen', JSON.stringify(hoch)); ok('HW4', hoch && hoch.hoechst >= hoch.ziel - 0.05, 'Treppe nicht hinaufgekommen: ' + JSON.stringify(hoch));
  console.log('HW4 oben', JSON.stringify(oben)); ok('HW4', oben.drin && Math.abs(oben.ist - oben.soll) <= 0.05, 'oben nicht gehalten: ' + JSON.stringify(oben));
  // HW8 Bild drinnen (im EG am Treppenhaus)
  await p.evaluate(([x, z, b]) => { __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = b; __steht(null); __stehtAuf(x, z); __kam.modus = 1; }, [hinein.x, hinein.z, blick]);
  await bild(4); const w8 = await p.evaluate(() => __hausInnen().bild()); console.log('HW8', JSON.stringify(w8));
  ok('HW8', w8 && w8.dreiecke > 0, 'nichts gezeichnet: ' + JSON.stringify(w8));
  const km = await p.evaluate(nr => { const K = __hausInnen().kamera(); return { K, drin: !!K.auge && __hausInnen().drin(nr, K.auge[0], K.auge[2]), haus: __hausInnen().hausDerFigur() }; }, NR);
  console.log('HW8 Kamera', JSON.stringify(km)); ok('HW8', km.haus === NR && km.drin, 'Schulterkamera nicht im Haus der Figur: ' + JSON.stringify(km)); await p.screenshot({ path: 'hw8-innen.png' });
  // HW5 Strahl
  const w5 = await p.evaluate(([nr, wi, fc, b]) => { const H = __hausInnen(), h = H.soll(nr), w = H.wand(nr, wi), fo = H.gen.haus(nr).oeffnungen.filter(o => o.art === 'fenster' && Math.hypot(o.c[0] - fc[0], o.c[1] - fc[1]) < 0.05).sort((p, q) => p.y0 - q.y0)[0], y = fo ? (fo.y0 + fo.y1) / 2 : h.z + 1.4,   /* Mitte des EG-Fensters (Fassung 1: feste 1,4 m lag unter der Brüstung 1,58 m – Testfehler) */ aus = [fc[0] + w.n[0] * 2, y, fc[1] + w.n[1] * 2], rein = [fc[0] - w.n[0] * 0.6, y, fc[1] - w.n[1] * 0.6];
    const s = b / 2 + 0.35, aus2 = [aus[0] + w.d[0] * s, y, aus[2] + w.d[1] * s], rein2 = [rein[0] + w.d[0] * s, y, rein[2] + w.d[1] * s];
    return { fenster: H.strahl(aus, rein), wand: H.strahl(aus2, rein2) }; }, [NR, W.i, fA.c, fA.b]);
  console.log('HW5', JSON.stringify(w5)); ok('HW5', w5.fenster === true && w5.wand === false, 'Strahl: ' + JSON.stringify(w5));
  // HW7 außen unverändert, Auto
  const w7 = await p.evaluate(() => { const H = __hausInnen(), A = H.aktiv(); let n = 0, diff = [], s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const c = [__sp.x, __sp.z]; for (let i = 0; i < 4000 && n < 300; i++) { const x = c[0] + (rnd() - .5) * 120, z = c[1] + (rnd() - .5) * 120; if (A.some(nr => H.randAbst(nr, x, z) < 1 || H.drin(nr, x, z))) continue; n++;
      for (const y of [undefined, __steht()]) if (blockiert(x, z, .3, y) !== window.__blockiert(x, z, .3, y)) diff.push([+x.toFixed(1), +z.toFixed(1), y]); }
    return { n, diff: diff.slice(0, 5), nd: diff.length }; });
  console.log('HW7', JSON.stringify(w7)); ok('HW7', w7.n >= 300 && !w7.nd, 'außen anders: ' + JSON.stringify(w7));
  const auto = await p.evaluate(([x, z, b, nr]) => { if (!window.__karren || !__karren[0]) return null; const k = __karren[0]; __autoSetzen(k, x, z, b); window.__einAus && __einAus();
    const ev = (t, kk) => window.dispatchEvent(new KeyboardEvent(t, { key: kk, code: 'Key' + kk.toUpperCase() })); ev('keydown', 'w'); for (let i = 0; i < 240; i++) __schritt(1 / 60, 1); __bild(); ev('keyup', 'w');
    const r = { drin: __hausInnen().drin(nr, k.x, k.z), x: k.x, z: k.z }; window.__einAus && __einAus(); return r; }, [tA.c[0] + wa.n[0] * 4, tA.c[1] + wa.n[1] * 4, blick, NR]);
  console.log('HW7 Auto', JSON.stringify(auto)); ok('HW7', auto && !auto.drin, 'Auto in der Haustür: ' + JSON.stringify(auto));
  // HW6 Abbau
  await springe(START); await bild(30);
  const w6 = await p.evaluate(([nr]) => { const H = __hausInnen(), h = H.soll(nr), pt = H.innenPunkt(h.p); return { erzeugt: H.erzeugt(nr), gesperrt: blockiert(pt[0], pt[1], .3, h.z), d: Math.hypot(__sp.x - pt[0], __sp.z - pt[1]) }; }, [NR]);
  console.log('HW6', JSON.stringify(w6)); ok('HW6', !w6.erzeugt && w6.gesperrt && w6.d > 80, 'Abbau: ' + JSON.stringify(w6));
  ende();
  async function ende() {
    ok('HW7', !seite.length, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
    await br.close();
    const L = ['HW1', 'HW2', 'HW3', 'HW4', 'HW5', 'HW6', 'HW7', 'HW8']; let rot = 0;
    for (const n of L) { if (!E[n]) { console.log(n, '– (nicht erreicht)'); rot++; continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ').slice(0, 400)); } else console.log(n, 'ok'); }
    if (GEGEN) { const soll = { tuerzu: 'HW2', bodenweg: 'HW4', ohne: 'HW1' }[GEGEN], an = E[soll] && E[soll].length; console.log('GEGENPROBE ' + GEGEN + ': ' + soll + ' ' + (an ? 'schlägt an' : 'SCHLÄGT NICHT AN')); process.exit(an ? 0 : 1); }
    console.log(rot ? 'ROT (' + rot + ')' : 'ALLES GRÜN'); process.exit(rot ? 1 : 0);
  }
})().catch(e => { console.error('FEHLER', e); process.exit(2); });
