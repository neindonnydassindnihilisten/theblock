// THE BLOCK – Drift durch enge Ecken in der Spieldatei (Auftrag 2026-11-18-2128-fahren, Fassung 7, Prüfung E5). Geschrieben vor dem Abstimmen in der Welt.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-ecke-welt.cjs [datei] [--gegenprobe]
// Je Sprungpunkt „Test: Fahren – enge Ecke …“ (90° zwischen Wohnstraßen, Fahrbahn rund 6 m) und je Wagen (Turbo GT, Rostlaube):
//   der Wagen fährt mit 45 km/h auf die Ecke zu; ein Tastatur-Fahrer (nur −1/0/1, Leertaste, W) zieht bei einem Einlenkpunkt t Meter vor der Ausfahrtsspur (längs der Anfahrt gemessen)
//   kurz die Handbremse, lenkt ein, hält den Drift mit Gas und Gegenlenken nach dem Kurswinkel und fährt in der neuen Straße geradeaus.
//   Bestanden, wenn für mindestens einen Einlenkpunkt (2–20 m, in 1-m-Schritten) gilt: Wagenmitte in jedem Bild auf der Fahrbahn (Bodenart 1), kein Stoß,
//   nach 10 s Bildzeit (mit Zeitlupe; rund 4–5 s Anlauf mit 45 km/h, Handbremse bis 15° quer, höchstens 0,8 s) mindestens 10 m in der neuen Straße, höchstens 2,5 m neben ihrer Spur und höchstens 20° neben ihrer Richtung.
//   Berichtet wird, wie viele Einlenkpunkte gehen (je mehr, desto verzeihender) und das Tempo am Ausgang.
// --gegenprobe: Wagen lenkt kaum (4°) und driftet nicht – dann darf es an keiner Ecke gehen – dann darf es höchstens an weniger Punkten gehen; erwartet: an keiner Ecke mit allen Wagen.
const { chromium } = require('playwright');
const GEGEN = process.argv.includes('--gegenprobe'), datei = process.argv.slice(2).find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const fe = []; p.on('pageerror', e => fe.push(e.message));
  await p.goto('file://' + datei); await p.waitForFunction(() => window.__karren && window.__karren.length && window.K3 && window.K3.Fahren, null, { timeout: 180000 });
  const r = await p.evaluate(GEGEN => {
    const FZ = K3.Fahren, K = __karren[0], T = __taste, aus = [];
    if (GEGEN) for (const d of Object.values(FZ.WAGEN)) Object.assign(d, { handbremse_quer: 1, drift_r: 1e6, drift_zug: 0, drift_zurueck: 0, lenk_grad: 4, lenk_schnell: 4, grip_lenk: 0 });   /* seit Fassung 8: ein Wagen, der kaum lenkt und nicht driftet, muss scheitern (mit der engen Grip-Kurve von Fassung 8 kommt man auch ohne Drift durch die Ecken) */
    const orte = D.orte;   /* D: Daten der Spieldatei (globale Konstante des Motors) */
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    // M0 (Bauzettel bauzettel-pruefstand-mh.md Punkt 4, Vorschlag uebergabe-ausbau.md 6.5): zwischen den Versuchen den Wagen über den Knopf „Wagen heil (Probe)“ zurücksetzen,
    // damit die Fahrphysik gemessen wird und nicht der Totalschaden; danach muss der Schaden 0 sein (eigener Punkt). Ohne Schaden-Probe in der Datei: nichts zu tun.
    const HEIL = { n: 0, fehl: 0 }; const heil = () => { const S = window.__schaden && window.__schaden(); if (!S) return; const b = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(x => x.textContent.startsWith('Wagen heil'));
      if (!b) { HEIL.fehl++; return; } b.click(); HEIL.n++; const ak = window.__autoklau && window.__autoklau(), a = __auto(), e = (ak && ak.AK && ak.AK.wagen.find(w => w.k === a)) || a; if (!e || S.SC.zustand_von(e) < 100 || e.kaputt) HEIL.fehl++; };
    const ecken = orte.filter(o => o.n.startsWith('Test: Fahren – enge Ecke'));
    for (const o of ecken) for (const wid of ['sport', 'klammer']) {
      const E = o.ecke, bi = o.auto[2], bo = E.aus[2], dir = Math.sign(wrap(bo - bi)), ziel = [], grund = []; let ok = 0;
      for (let t = 2; t <= 20; t += 1) {
        __wagen(wid); if (__auto()) __einAus(); __sprung(orte.indexOf(o)); __schritt(1 / 60, 1); __stehtAuf(K.x, K.z); __sp.x = K.x + Math.cos(bi) * (K.B / 2 + 1.4); __sp.z = K.z + Math.sin(bi) * (K.B / 2 + 1.4); __einAus();
        if (__auto() !== K) { aus.push([o.n, wid, 'nicht eingestiegen']); break; }
        heil();
        FZ.schalte(K.fz, 2); FZ.setzeTempo(K.fz, Math.sin(bi) * 12.5, -Math.cos(bi) * 12.5); K.lenker.rest = 0;
        const st0 = K.fz.stoesse; let phase = 0, th = 0, aufBahn = true, tz = 0;
        for (let i = 0; i < 600; i++) {   // 10 s Bildzeit: rund 4–5 s Anlauf, Ecke mit Zeitlupe (die Handbremse löst sie seit Auftrag 2026-11-18-2243-fahren aus: 3 s Bildzeit = 1,5 s Spielzeit)
          for (const k in T) T[k] = 0;
          const x = K.fz.x, y = K.fz.y, nb = K.fz.b, vb = Math.atan2(K.fz.vx, -K.fz.vy), beta = wrap(vb - nb);
          const vor = (E.aus[0] - x) * Math.sin(bi) + (E.aus[1] - y) * -Math.cos(bi);   // Meter bis zur Linie der Ausfahrtsspur (Anfang der neuen Straße), längs der Anfahrt
          if (phase === 0) { T.KeyW = Math.hypot(K.fz.vx, K.fz.vy) < 12.5 ? 1 : 0; const bc = Math.atan2(E.ende[0] - o.auto[0], -(E.ende[1] - o.auto[1])), q0 = (x - o.auto[0]) * Math.cos(bc) + (y - o.auto[1]) * Math.sin(bc), e0 = wrap(bc - nb) + Math.atan(-q0 / 4);   // Spur halten bis zum Einlenkpunkt
            if (e0 > .04) T.KeyD = 1; else if (e0 < -.04) T.KeyA = 1; if (vor <= t) phase = 1; }
          if (phase === 1) { T.Space = 1; T.KeyW = 1; T[dir > 0 ? 'KeyD' : 'KeyA'] = 1; th += 1 / 60; if (Math.abs(beta) > 15 / 57.3 || th >= .8) phase = 2; }   // Handbremse, bis der Wagen 15° quer steht (höchstens 0,8 s)
          else if (phase === 2) { T.KeyW = 1; const kurs = wrap(bo - vb) * dir;   // wie weit die Fahrtrichtung noch drehen muss
            if (kurs < 12 / 57.3) phase = 3;
            else if (beta * -dir > 40 / 57.3) T[dir > 0 ? 'KeyA' : 'KeyD'] = 1;   // zu quer: gegenlenken
            else if (wrap(bo - nb) * dir > 0) T[dir > 0 ? 'KeyD' : 'KeyA'] = 1; }  // Nase noch nicht in der neuen Richtung: einlenken
          if (phase === 3) { const v = Math.hypot(K.fz.vx, K.fz.vy); T.KeyW = v < 12.5 ? 1 : 0; const q = (x - E.aus[0]) * Math.cos(bo) + (y - E.aus[1]) * Math.sin(bo) + 1.5, e = wrap(bo - nb) + Math.atan(-q / Math.max(4, v * .5));   // nach dem Drift zur Straßenmitte (1,5 m links der rechten Spur), dann geradeaus
            if (e > .06) T.KeyD = 1; else if (e < -.06) T.KeyA = 1; }
          __schritt(1 / 60, 1);
          const ty = __typ(K.fz.x, K.fz.y); if (ty !== 1 && ty !== 9 && aufBahn) { aufBahn = false; tz = 'Boden ' + ty + ' nach ' + (i / 60).toFixed(2) + ' s (Phase ' + phase + ')'; }
        }
        const x = K.fz.x, y = K.fz.y, l = (x - E.aus[0]) * Math.sin(bo) + (y - E.aus[1]) * -Math.cos(bo), q = (x - E.aus[0]) * Math.cos(bo) + (y - E.aus[1]) * Math.sin(bo);
        const gut = aufBahn && K.fz.stoesse === st0 && l >= 10 && Math.abs(q) <= 2.5 && Math.abs(wrap(bo - K.fz.b)) <= 20 / 57.3;
        if (gut) { ok++; ziel.push(t + ' m (' + (Math.hypot(K.fz.vx, K.fz.vy) * 3.6).toFixed(0) + ' km/h)'); }
        else grund.push(t + ' m: ' + (tz || (K.fz.stoesse !== st0 ? 'Stoß' : 'Ende ' + l.toFixed(0) + ' m in der Straße, ' + q.toFixed(1) + ' m daneben, ' + (wrap(bo - K.fz.b) * 57.3).toFixed(0) + '°')));
      }
      aus.push([o.n, FZ.WAGEN[wid].name, ok, ziel.join(', '), grund]);
    }
    for (const k in T) T[k] = 0; if (__auto()) __einAus();
    return { n: ecken.length, aus, heil: window.__schaden && window.__schaden() ? HEIL : null };
  }, GEGEN);
  console.log('Ecken: ' + r.n); for (const a of r.aus) { console.log('  ' + a[0] + ' · ' + a[1] + ': ' + a[2] + ' von 19 Einlenkpunkten' + (a[3] ? ' – ' + a[3] : '')); if (process.env.GRUND) for (const g of a[4] || []) console.log('      ' + g); }
  console.log('Seitenfehler: ' + (fe.length ? fe.join('; ') : 'keine'));
  if (r.heil) console.log('Wagen heil (Probe): ' + r.heil.n + '-mal zurückgesetzt, danach nicht heil: ' + r.heil.fehl);
  const alle = r.n >= 2 && r.aus.length === r.n * 2 && r.aus.every(a => a[2] >= 1) && !fe.length && !(r.heil && r.heil.fehl), keine = r.aus.every(a => a[2] === 0);
  if (GEGEN) { console.log(keine ? 'GEGENPROBE: schlägt an' : 'GEGENPROBE: schlägt NICHT an'); process.exitCode = keine ? 0 : 1; }
  else { console.log(alle ? 'ECKE WELT: ok' : 'ECKE WELT: FEHLER'); process.exitCode = alle ? 0 : 1; }
  await b.close();
})();
