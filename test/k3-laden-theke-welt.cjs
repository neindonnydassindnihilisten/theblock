// THE BLOCK – Strang H, H2b2 „richtige Stores“ in der Welt (Lauf H 17, Auftrag 2026-12-09-2349-h2b2, Bauzettel docs/plan/bauzettel-laden-theke-mh.md Abschnitt H2b2).
// Prüfung ZUERST (vor der Schicht tools/karte3/laden_theke_schicht.js). Aufruf aus einem Arbeitsordner: node <repo>/test/k3-laden-theke-welt.cjs <datei> [--gegenprobe <art>]
// Fälle (Werte aus dem Kern und den Daten des Spiels, nie aus der Schicht – LH6): Kiosk L183 (Haus 107250, Waren am Regal, Zigaretten über die Sucht) und Kiosk L175 (107247, Waren an der Wand).
//  LTW1 Sprungpunkt „Test: Laden kaufen“ da; Schicht da; mit W durch die Ladentür hinein → die Schicht hat den Laden betreten (Laden-Id = Fall); die Sucht der Welt fragt
//       die Schicht (Sucht.im_laden(id) wahr für diesen Laden, falsch für einen anderen)
//  LTW2 Bild: am Kundenplatz mit Blick zum Verkäufer unterscheidet sich das Bild mit gezeichneter Schicht vom Bild ohne (mindestens 400 Pixel mit Abstand > 20 im Ausschnitt
//       400 × 300 um die Bildmitte; erste Fassung „Mittelwert > 2“ war ohne Daten gesetzt – Verkäufer und Kärtchen decken rund 1 % des Ausschnitts, LH21); die Schicht meldet genau einen Verkäufer am Verkäuferplatz des Kerns (≤ 0,05 m) und je Haken des Kerns ein Kärtchen an seiner Lage (≤ 0,02 m)
//  LTW3 Zeigen: am Kundenplatz, Blick (Kamera) genau auf Haken i → Zettel sichtbar mit dem Warennamen und dem Preis der Wirtschaft (Pfennig, vor dem Kauf); Blick 30° daneben → kein Zettel
//  LTW4 Kaufen mit E (KeyE an window): je Haken Bargeld genau −Preis, Kasse des Ladens +Preis, Lager −1; Zigaretten: Kippen der Sucht +Stück; die Aktionsschicht führt nichts
//       zusätzlich aus (Bargeld bewegt sich nur um den einen Preis)
//  LTW5 ohne Zettel (Blick zur Tür) nimmt die Schicht E nicht an (kein Kauf durch die Schicht)
//  LTW6 Geschoss: dieselbe Lage (x, z) im ersten Obergeschoss (Fußhöhe = Boden OG aus dem Soll, nach den Bildern nachgesehen) → nicht im Laden (Schicht ohne Laden, Sucht.im_laden falsch)
//  LTW7 Verkäufer blickt zum gezeigten Haken bzw. (nichts gezeigt) zur Figur (±3°) und nach dem Kauf „reicht“
//  LTW8 keine Seitenfehler
// Fassung 2 (Lauf H 17, nach dem zweiten Prüfer, 17 Befunde): LTW1 Sprungpunkt vor der Tür; LTW2 Arm und Rahmen; LTW3 Grundpreis, Lager, Bild-Schlüssel; LTW4 E läuft nicht weiter, die Schicht kauft
//  genau einmal; LTW5 ohne Zettel läuft E weiter; LTW7 Blick zum gezeigten Haken je Haken; LTW8 auch Fehler, die die Schicht selbst fängt; neu LTW9 Laden zu und Sicht von oben.
// Gegenproben (Schalter ?ladentheke=<art> in der Schicht): 0 → LTW1, unsichtbar → LTW2, ohnee → LTW4, ohneboden → LTW6, ohnesucht → LTW1, starr → LTW7
const { chromium } = require('playwright');
const datei = require('path').resolve(process.argv.slice(2).find(a => !a.startsWith('--') && !/^(0|unsichtbar|ohnee|ohneboden|ohnesucht|starr)$/.test(a)));
const gi = process.argv.indexOf('--gegenprobe'), GEGEN = gi > 0 ? process.argv[gi + 1] : null;
const FAELLE = [{ nr: 107250, id: 'L183', sprung: 'Test: Laden kaufen' }, { nr: 107247, id: 'L175' }];
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); return b; }, seite = [];
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&ladentheke=' + GEGEN : ''), { timeout: 300000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 });
  await p.evaluate(() => { window.__bild = () => { if (__steht() !== undefined) __steht(bodenY(__sp.x, __sp.z, __steht())); };
    window.__ltwE = 0; window.addEventListener('keydown', e => { if (e.code === 'KeyE') window.__ltwE++; }, true); });   // zählt E, das nach der Laden-Schicht weiterläuft (Fang-Hörer nach dem der Schicht, vor der Aktionsschicht – die hält E an, wenn sie handelt)
  const eDruck = () => p.evaluate(() => { const v = window.__ltwE; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', code: 'KeyE' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'e', code: 'KeyE' })); return window.__ltwE - v; });
  const springe = n => p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, n);
  const bild = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const LT = () => p.evaluate(() => (typeof window.__ladenTheke === 'function' && window.__ladenTheke()) ? (({ an, laden, zahl }) => ({ an, laden, zahl }))(window.__ladenTheke()) : null);
  for (const F of FAELLE) {
    let sprungLage = null; if (F.sprung) { ok('LTW1', await springe(F.sprung), 'Sprungpunkt fehlt: ' + F.sprung); sprungLage = await p.evaluate(() => [__sp.x, __sp.z, __kam.gier]); }
    // Tür und Plätze aus dem Erzeuger der Häuser-Schicht, Einrichtung aus dem Kern (nicht aus der Laden-Schicht)
    await p.evaluate(nr => { const H = window.__hausInnen && window.__hausInnen(); if (!H || !H.an) return; const s = H.soll(nr), c = s.p.reduce((a, q) => [a[0] + q[0] / s.p.length, a[1] + q[1] / s.p.length], [0, 0]); __sp.x = c[0]; __sp.z = c[1] + 0; }, F.nr);
    await bild(30);
    const T = await p.evaluate(([nr, id]) => { const H = window.__hausInnen && window.__hausInnen(); if (!H || !H.an || !H.erzeugt(nr)) return null; const g = H.gen.haus(nr), L = g.laeden.find(l => l.id === id);
      const wi = __wirtschaft().w, WL = wi.laeden.get(id); if (!L || !WL || !window.K3 || !K3.LadenTheke3) return { L: L || null };
      const Ein = K3.LadenTheke3.einrichten(g, id, { gen: H.gen, waren: WL.ware.map((x, i) => ({ n: x.n, i })) });
      return { L, y: g.raeume.find(r => r.id === L.verkauf[0]).y, haken: Ein ? Ein.haken : [], mitte: Ein && Ein.mitte }; }, [F.nr, F.id]);
    // ein übersprungener Fall zählt in allen Regeln als rot (sonst wären LTW2–LTW7 ohne Prüfung grün)
    const nichtGeprueft = w => { for (const r of ['LTW2', 'LTW3', 'LTW4', 'LTW5', 'LTW6', 'LTW7', 'LTW9']) ok(r, false, F.id + ': nicht geprüft (' + w + ')'); };
    if (!ok('LTW1', T && T.L && T.haken && T.haken.length, F.id + ': Laden oder Einrichtung fehlt ' + JSON.stringify(T && T.L ? { L: !!T.L } : T))) { nichtGeprueft('Einrichtung fehlt'); continue; }
    // LTW1 Sprungpunkt (Befund 12): höchstens 3,5 m vor der Ladentür des Erzeugers, Blick zur Tür (Kosinus ≥ 0,7)
    if (sprungLage) { const d = Math.hypot(sprungLage[0] - T.L.tuer.c[0], sprungLage[1] - T.L.tuer.c[1]), fx = Math.sin(sprungLage[2]), fz = -Math.cos(sprungLage[2]), cs = ((T.L.tuer.c[0] - sprungLage[0]) * fx + (T.L.tuer.c[1] - sprungLage[1]) * fz) / (d || 1);
      console.log('LTW1', F.id, 'Sprungpunkt', d.toFixed(2), 'm vor der Tür, Kosinus', cs.toFixed(2)); ok('LTW1', d <= 3.5 && cs >= 0.7, F.id + ': Sprungpunkt nicht vor der Tür (' + d.toFixed(2) + ' m, ' + cs.toFixed(2) + ')'); }
    // LTW1: hinein mit W von 2,5 m vor der Tür (n zeigt hinein, wie test/k3-laden-welt.cjs)
    const n = T.L.tuer.n, vor = [T.L.tuer.c[0] - n[0] * 2.5, T.L.tuer.c[1] - n[1] * 2.5], b = Math.atan2(n[0], -n[1]);
    await p.evaluate(async ([x, z, b]) => { __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = b; __steht(null); __stehtAuf(x, z); __kam.modus = 1;
      const ev = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, code: 'Key' + k.toUpperCase() })); ev('keydown', 'w');
      for (let i = 0; i < 150; i++) { __schritt(1 / 60, 1); __bild(); __sp.blick = __kam.gier = b; } ev('keyup', 'w'); }, [vor[0], vor[1], b]);
    await bild(3);
    const lt1 = await LT();
    ok('LTW1', lt1 && lt1.an, F.id + ': Schicht fehlt'); ok('LTW1', lt1 && lt1.laden === F.id, F.id + ': nach dem Hineingehen nicht im Laden: ' + JSON.stringify(lt1));
    const su1 = await p.evaluate(id => { const A = window.__ausbauA && window.__ausbauA(), su = A && A.a10 && A.a10.su; if (!su) return null; return { hat: typeof su.im_laden === 'function', ja: !!(su.im_laden && su.im_laden(id)), nein: !!(su.im_laden && su.im_laden('L001')) }; }, F.id);
    ok('LTW1', su1 && su1.hat && su1.ja && !su1.nein, F.id + ': Sucht fragt die Schicht nicht: ' + JSON.stringify(su1));
    console.log('LTW1', F.id, 'Haken', T.haken.length, T.haken.map(h => h.n + '@' + h.wand).join(', '), 'Schicht', JSON.stringify(lt1), 'Sucht', JSON.stringify(su1));
    // an den Kundenplatz
    const stelle = (x, z, y, g) => p.evaluate(([x, z, y, g]) => { __sp.x = x; __sp.z = z; __steht(y); __sp.blick = __kam.gier = g; __kam.neig = 0; __kam.modus = 1; }, [x, z, y, g]);
    const ku = T.L.kunde, ve = T.L.verkaeufer, gZu = (x, z) => Math.atan2(x - ku[0], -(z - ku[1]));   // Vorwärts der Kamera (sin g, −cos g)
    // LTW2: Bild mit und ohne Schicht; Lage von Verkäufer und Kärtchen
    await stelle(ku[0], ku[1], T.y, gZu(ve[0], ve[1])); await bild(4);
    const bildDiff = await (async () => { const sh = async () => await p.screenshot({ clip: { x: 280, y: 150, width: 400, height: 300 } });
      const an = await sh(); const umg = await p.evaluate(() => { const A = window.__ladenTheke && window.__ladenTheke(); if (!A) return false; A.sichtbar(false); return true; }); if (!umg) return null;
      await bild(3); const aus = await sh(); await p.evaluate(() => window.__ladenTheke().sichtbar(true)); await bild(2);
      const fs = require('fs'); fs.writeFileSync('ltw_mit.png', an); fs.writeFileSync('ltw_ohne.png', aus);
      return +require('child_process').execFileSync('python3', ['-c', 'import sys;from PIL import Image,ImageChops,ImageStat;a=Image.open(sys.argv[1]).convert("RGB");b=Image.open(sys.argv[2]).convert("RGB");d=ImageChops.difference(a,b).convert("L");print(sum(1 for v in d.getdata() if v>20))', 'ltw_mit.png', 'ltw_ohne.png'], { encoding: 'utf8' }).trim(); })().catch(e => 'Fehler ' + String(e).slice(0, 120));
    const gez = await p.evaluate(() => { const A = window.__ladenTheke && window.__ladenTheke(); return A ? A.gezeichnet() : null; });
    console.log('LTW2', F.id, 'Pixeldifferenz', typeof bildDiff === 'number' ? bildDiff.toFixed(2) : bildDiff, 'gezeichnet', JSON.stringify(gez));
    ok('LTW2', typeof bildDiff === 'number' && bildDiff >= 400, F.id + ': Bild ohne Unterschied (Pixel mit Abstand > 20: ' + bildDiff + ')');
    ok('LTW2', gez && gez.verkaeufer.length === 1 && Math.hypot(gez.verkaeufer[0].x - ve[0], gez.verkaeufer[0].z - ve[1]) <= 0.05, F.id + ': Verkäufer ' + JSON.stringify(gez && gez.verkaeufer));
    ok('LTW2', gez && gez.karten.length === T.haken.length && T.haken.every(h => gez.karten.some(k => Math.hypot(k.p[0] - h.p[0], k.p[1] - h.p[1], k.p[2] - h.p[2]) <= 0.02)), F.id + ': Kärtchen ' + JSON.stringify(gez && gez.karten));
    // LTW7: Blick des Verkäufers – zeigt die Figur etwas, zum Haken (WH79), sonst zur Figur (Blick zur Tür, nichts gezeigt)
    const wd = a => Math.abs(((a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI), vblick = v => (v && v.verkaeufer[0] ? v.verkaeufer[0] : null);
    { const v0 = vblick(gez), gz = await p.evaluate(() => window.__ladenTheke && window.__ladenTheke() ? window.__ladenTheke().gezeigt : null), hk = T.haken.find(h => h.n === gz);
      void hk;
      await stelle(ku[0], ku[1], T.y, gZu(T.L.tuer.c[0], T.L.tuer.c[1])); await bild(3);
      const v1 = vblick(await p.evaluate(() => window.__ladenTheke && window.__ladenTheke() ? window.__ladenTheke().gezeichnet() : null)), soll = Math.atan2(ku[0] - ve[0], ku[1] - ve[1]);
      console.log('LTW7', F.id, 'zeigt', gz, JSON.stringify(v0), 'Blick zur Tür', JSON.stringify(v1), 'soll', soll.toFixed(3));
      ok('LTW7', v1 && v1.zustand === 'wartet' && wd(v1.blick - soll) <= 3 * Math.PI / 180, F.id + ': Verkäufer blickt nicht zur Figur ' + JSON.stringify(v1) + ' soll ' + soll); }
    // LTW3/LTW4 je Haken
    for (const h of T.haken) {
      const g = gZu(h.p[0], h.p[2]), dist = Math.hypot(h.p[0] - ku[0], h.p[2] - ku[1]);
      await stelle(ku[0], ku[1], T.y, g); await bild(3);
      const vor = await p.evaluate(([id, n]) => { const wi = __wirtschaft().w, L = wi.laeden.get(id), i = L.ware.findIndex(x => x.n === n), G = __geld().g, st = t => { const q = G.stand(t); return q ? q.s + q.w : 0; };
        const A = window.__ausbauA && window.__ausbauA(), su = A && A.a10 && A.a10.su; if (su && n === 'Schachtel Zigaretten') su.kippen = 0;   /* Prüfaufbau: Tasche leer, sonst sagt die Sucht „voll“ */
        const z = document.getElementById('lt-zettel'); return { preis: wi.preis(L, i), bar: st('sp:bar'), kasse: st(L.kasse), lager: L.ware[i].bestand, kippen: su ? su.kippen : null,
          zettel: z && z.style.display !== 'none' ? z.textContent : null, grund: L.ware[i].grund_pf, gekauft: window.__ladenTheke ? window.__ladenTheke().zahl.gekauft : null, gez: window.__ladenTheke ? window.__ladenTheke().gezeichnet() : null }; }, [F.id, h.n]);
      const dm = (vor.preis / 100).toFixed(2).replace('.', ',');
      const gdm = vor.grund == null ? null : (vor.grund / 100).toFixed(2).replace('.', ',');
      ok('LTW3', vor.zettel && vor.zettel.includes(h.n) && vor.zettel.includes(dm) && vor.zettel.includes('Grundpreis 1996: ' + gdm) && /Lager: (da|knapp|leer)/.test(vor.zettel) && vor.zettel.includes('ware:kiosk:'), F.id + ' ' + h.n + ': Zettel ' + JSON.stringify(vor.zettel) + ' (Preis ' + dm + ', Grundpreis ' + gdm + ', Abstand ' + dist.toFixed(1) + ')');
      // LTW2 Hand und Rahmen (Befund 16): beim Zeigen streckt die Figur den Arm, das gezeigte Kärtchen hat den Rahmen
      ok('LTW2', vor.gez && vor.gez.arm && vor.gez.karten.filter(k => k.rahmen).map(k => k.n).join() === h.n, F.id + ' ' + h.n + ': Arm/Rahmen ' + JSON.stringify(vor.gez && { arm: vor.gez.arm, rahmen: vor.gez.karten.filter(k => k.rahmen).map(k => k.n) }));
      // LTW7 (Befund 17): der Verkäufer blickt zum gezeigten Haken
      { const v0 = vor.gez && vor.gez.verkaeufer[0]; ok('LTW7', v0 && v0.zustand === 'zeigt' && wd(v0.blick - Math.atan2(h.p[0] - ve[0], h.p[2] - ve[1])) <= 3 * Math.PI / 180, F.id + ' ' + h.n + ': Verkäufer blickt nicht zum Haken ' + JSON.stringify(v0)); }
      // kaufen mit E – E darf dabei nicht an die Aktionsschicht weiterlaufen (Befunde 14, 15)
      const weiter = await eDruck();
      await bild(2);
      ok('LTW4', weiter === 0, F.id + ' ' + h.n + ': E lief bei offenem Zettel weiter an die Aktionsschicht');
      const nach = await p.evaluate(([id, n]) => { const wi = __wirtschaft().w, L = wi.laeden.get(id), i = L.ware.findIndex(x => x.n === n), G = __geld().g, st = t => { const q = G.stand(t); return q ? q.s + q.w : 0; };
        const A = window.__ausbauA && window.__ausbauA(), su = A && A.a10 && A.a10.su, V = window.__ladenTheke && window.__ladenTheke(); return { bar: st('sp:bar'), kasse: st(L.kasse), lager: L.ware[i].bestand, kippen: su ? su.kippen : null, v: V ? V.gezeichnet().verkaeufer[0] : null, gekauft: V ? V.zahl.gekauft : null }; }, [F.id, h.n]);
      ok('LTW4', nach.gekauft === vor.gekauft + 1, F.id + ' ' + h.n + ': die Schicht hat nicht genau einmal gekauft (' + vor.gekauft + ' → ' + nach.gekauft + ')');
      const sucht = h.n === 'Schachtel Zigaretten';
      console.log('LTW4', F.id, h.n, 'Preis', vor.preis, 'Bar', vor.bar, '→', nach.bar, 'Kasse', vor.kasse, '→', nach.kasse, 'Lager', vor.lager, '→', nach.lager, sucht ? 'Kippen ' + vor.kippen + ' → ' + nach.kippen : '');
      ok('LTW4', vor.bar - nach.bar === vor.preis && nach.kasse - vor.kasse === vor.preis && vor.lager - nach.lager === 1, F.id + ' ' + h.n + ': ' + JSON.stringify({ vor, nach }));
      if (sucht) ok('LTW4', nach.kippen > vor.kippen, F.id + ': Kippen nicht mehr');
      ok('LTW7', nach.v && nach.v.zustand === 'reicht', F.id + ' ' + h.n + ': Verkäufer reicht nicht ' + JSON.stringify(nach.v));
      // LTW3 daneben: 30° neben dem Haken kein Zettel (nur wenn dort kein anderer Haken näher als 12° liegt)
      const g2 = g + 30 * Math.PI / 180, frei = T.haken.every(k => wd(Math.atan2(k.p[0] - ku[0], -(k.p[2] - ku[1])) - g2) > 14 * Math.PI / 180);
      if (frei) { await stelle(ku[0], ku[1], T.y, g2); await bild(3); const z2 = await p.evaluate(() => { const z = document.getElementById('lt-zettel'); return z && z.style.display !== 'none' ? z.textContent : null; });
        ok('LTW3', !z2, F.id + ' ' + h.n + ': 30° daneben Zettel ' + z2); }
    }
    // LTW5: Blick zur Tür, E → kein Kauf durch die Schicht
    { await stelle(ku[0], ku[1], T.y, gZu(T.L.tuer.c[0], T.L.tuer.c[1])); await bild(3);
      const a = await LT(); const weiter = await eDruck(); await bild(2); const c = await LT();
      ok('LTW5', a && c && a.zahl.gekauft === c.zahl.gekauft, F.id + ': Kauf ohne Zettel ' + JSON.stringify([a && a.zahl, c && c.zahl]));
      ok('LTW5', weiter === 1, F.id + ': ohne Zettel hat die Schicht E verschluckt (Befund 14)'); }
    // LTW9 (Befunde 2, 5): Laden zu (Wirtschaft sagt „zu“, im Test gesetzt) und Sicht von oben – kein Zettel, kein Verkäufer bzw. kein Kauf mit E
    { const h = T.haken[0], g = gZu(h.p[0], h.p[2]);
      await p.evaluate(() => { const w = __wirtschaft().w; w.__offen0 = w.offen; w.offen = () => false; }); await stelle(ku[0], ku[1], T.y, g); await bild(3);
      const zu = await p.evaluate(() => { const z = document.getElementById('lt-zettel'), A = window.__ladenTheke && window.__ladenTheke(); return { zettel: z && z.style.display !== 'none', v: A ? A.gezeichnet().verkaeufer.length : null, k: A ? A.zahl.gekauft : null }; });
      const wz = await eDruck(); await bild(2); const k2 = (await LT() || { zahl: {} }).zahl.gekauft;
      await p.evaluate(() => { const w = __wirtschaft().w; w.offen = w.__offen0; delete w.__offen0; });
      console.log('LTW9', F.id, 'zu', JSON.stringify(zu), 'E weiter', wz);
      ok('LTW9', zu.zettel === false && zu.v === 0 && k2 === zu.k && wz === 1, F.id + ': Laden zu ' + JSON.stringify({ zu, k2, wz }));
      await stelle(ku[0], ku[1], T.y, g); await p.evaluate(g => { __kam.modus = 0; __sp.blick = g; }, g); await bild(3);
      const ob = await p.evaluate(() => { const z = document.getElementById('lt-zettel'), A = window.__ladenTheke && window.__ladenTheke(); return { zettel: z && z.style.display !== 'none', k: A ? A.zahl.gekauft : null }; });
      const wo = await eDruck(); await bild(2); const k3 = (await LT() || { zahl: {} }).zahl.gekauft; await p.evaluate(() => { __kam.modus = 1; });
      console.log('LTW9', F.id, 'von oben', JSON.stringify(ob), 'E weiter', wo);
      ok('LTW9', ob.zettel === false && k3 === ob.k && wo === 1, F.id + ': von oben ' + JSON.stringify({ ob, k3, wo })); }
    // LTW6: ein Geschoss höher an derselben Stelle
    { const og = await p.evaluate(nr => { const s = __hausInnen().soll(nr); return s.geschosse > 1 ? s.z + s.eg : null; }, F.nr);
      if (!ok('LTW6', og !== null, F.id + ': Haus ohne Obergeschoss')) continue;
      await p.evaluate(([x, z, y]) => { __sp.x = x; __sp.z = z; __steht(y); }, [ku[0], ku[1], og]); await bild(3);
      const st = await p.evaluate(() => __steht()); ok('LTW6', Math.abs(st - og) <= 0.1, F.id + ': Prüfaufbau – Figur steht nicht im Obergeschoss (' + st + ' statt ' + og + ')');
      const r = await p.evaluate(id => { const A = window.__ladenTheke && window.__ladenTheke(), B = window.__ausbauA && window.__ausbauA(), su = B && B.a10 && B.a10.su; return { laden: A ? A.laden : null, sucht: !!(su && su.im_laden && su.im_laden(id)), steht: __steht() }; }, F.id);
      console.log('LTW6', F.id, JSON.stringify(r));
      ok('LTW6', r.laden !== F.id && !r.sucht, F.id + ': ein Geschoss höher noch im Laden ' + JSON.stringify(r)); }
  }
  ok('LTW8', seite.length === 0, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  { const f = await p.evaluate(() => window.__ladenTheke && window.__ladenTheke() ? window.__ladenTheke().fehler || null : 'keine Schicht'); ok('LTW8', !f, 'Fehler der Schicht: ' + f); }   // Befund 13
  let rot = 0; for (const r of ['LTW1', 'LTW2', 'LTW3', 'LTW4', 'LTW5', 'LTW6', 'LTW7', 'LTW8', 'LTW9']) { const f = E[r] || []; if (f.length) rot++; console.log(r + (f.length ? ' ROT ' + f.length + ': ' + f.slice(0, 4).join(' | ') : ' grün')); }
  console.log(rot ? 'ERGEBNIS ROT (' + rot + ' Regeln)' : 'ALLES GRÜN'); await br.close(); process.exit(rot ? 1 : 0);
})().catch(e => { console.error('ABBRUCH', e); process.exit(2); });
