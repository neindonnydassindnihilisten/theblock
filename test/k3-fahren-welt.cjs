// THE BLOCK – Fahren in der Spieldatei Karte 3 (Auftrag 2026-11-18-1155, Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 3).
// Aus einem Arbeitsordner aufrufen: node /home/claude/theblock/test/k3-fahren-welt.cjs [datei]
// Prüft mit gang() und den Häusern der Spieldatei (ohne Verkehr):
//  1 Startwagen und jeder Sprungpunkt „Test: Fahren“: Wagen steht frei, du stehst begehbar
//  2 Kein Durchfahren: 300 zufällige Spurstellen, je 4 s Vollgas mit wechselndem Lenken – die Wagenmitte ist nie in Haus oder Wasser
//  3 Stoß frontal aus 50 km/h: höchstens 40 % Tempo danach (das alte Spiel prallt mit 0,35 zurück), kein Eindringen; schräg (20° zur Wand): mindestens 50 % Tempo, dreht von der Wand weg
//  4 Fahrt ohne Hänger: Autopilot auf sechs Wegen des Spurnetzes zu je rund 1 km, nie länger als 2 s stehen, obwohl Gas
const { chromium } = require('playwright');
const GEGEN = process.argv.includes('--gegenprobe'), datei = process.argv.slice(2).find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3.html';
// --gegenprobe: Datei mit ?gegenprobe=fahren (Wagen ohne Wände) – dann müssen „Durchfahren“ und „Stoß“ anschlagen
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 800, height: 500 } }); const fehler = [];
  p.on('pageerror', e => fehler.push(String(e)));
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&gegenprobe=fahren' : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 });
  const r = await p.evaluate(() => {
    const f = [], z = [], K = __karren[0], N = D.k3v.netz, T = __taste;
    if (!K || !K.fz) return { f: ['kein Wagen mit neuer Fahrphysik in der Datei'], z };
    const ohneVerkehr = () => { const { V } = __k3(); for (const a of [...V.autos]) V.entferne(a); };
    const los = () => { for (const k in T) T[k] = 0; };
    const einsteigen = () => { __sp.x = K.x + Math.cos(K.b) * 2.2; __sp.z = K.z + Math.sin(K.b) * 2.2; if (__auto() !== K) __einAus(); if (__auto() === K) heil(); return __auto() === K; };
    const tempo = () => Math.hypot(K.fz.vx, K.fz.vy);
    // M0 (Bauzettel bauzettel-pruefstand-mh.md Punkt 4, Vorschlag uebergabe-ausbau.md 6.5): zwischen den Versuchen den Wagen über den Knopf „Wagen heil (Probe)“ zurücksetzen,
    // damit die Fahrphysik gemessen wird und nicht der Totalschaden; danach muss der Schaden 0 sein (eigener Punkt). Ohne Schaden-Probe in der Datei: nichts zu tun.
    const HEIL = { n: 0, fehl: 0 }; const heil = () => { const S = window.__schaden && window.__schaden(); if (!S) return; const b = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(x => x.textContent.startsWith('Wagen heil'));
      if (!b) { HEIL.fehl++; return; } b.click(); HEIL.n++; const ak = window.__autoklau && window.__autoklau(), a = __auto(), e = (ak && ak.AK && ak.AK.wagen.find(w => w.k === a)) || a; if (!e || S.SC.zustand_von(e) < 100 || e.kaputt) HEIL.fehl++; };
    // 1 Startwagen und Sprungpunkte
    if (!__autoFrei(K, K.x, K.z, K.b)) f.push('Startwagen steht nicht frei bei ' + K.x.toFixed(0) + ',' + K.z.toFixed(0));
    const orte = D.orte.map((o, i) => [o, i]).filter(([o]) => o.n.startsWith('Test: Fahren'));
    if (orte.length < 4) f.push('nur ' + orte.length + ' Sprungpunkte „Test: Fahren“');
    for (const [o, i] of orte) { __sprung(i); __stehtAuf(K.x, K.z); if (!__autoFrei(K, K.x, K.z, K.b)) f.push(o.n + ': Wagen steht nicht frei'); if (!__gangP(__sp.x, __sp.z, .38)) f.push(o.n + ': du stehst nicht begehbar'); }
    z.push('Sprungpunkte Fahren: ' + orte.map(([o]) => o.n.replace('Test: Fahren – ', '')).join(', '));
    // 0 Knopf „Auto hierher und einsteigen“ im Entwickler-Menü (Auftrag 2026-11-18-1353): an jedem Sprungpunkt „Test: …“ klicken – du sitzt im Wagen, der Wagen steht frei
    { let n = 0, ok = 0; const nicht = [];
      D.orte.forEach((o, i) => { if (!o.n.startsWith('Test:')) return; n++; __sprung(i); const knopf = document.getElementById('autoher'); if (!knopf) return; knopf.click();
        if (__auto() === K && __autoFrei(K, K.x, K.z, K.b) && Math.hypot(K.x - o.x, K.z - o.z) < 150) ok++; else nicht.push(o.n); if (__auto()) __einAus(); });
      z.push(`Knopf „Auto hierher“: an ${ok} von ${n} Sprungpunkten im Wagen${nicht.length ? ' – nicht bei: ' + nicht.slice(0, 6).join(', ') : ''}`);
      if (!document.getElementById('autoher')) f.push('Knopf „Auto hierher“ fehlt'); else if (ok < n * 0.95) f.push('Knopf „Auto hierher“ nur ' + ok + '/' + n); }
    // Spurstellen
    const stellen = []; let saat = 7; const zuf = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
    for (const ri of N.richtungen) for (const q of ri.spuren) for (let i = 0; i + 1 < q.p.length; i++) stellen.push([q.p[i], q.p[i + 1]]);
    // 2 Kein Durchfahren
    let drin = 0, drinOrt = null, probiert = 0;
    for (let n = 0; n < 300; n++) {
      const [a, b] = stellen[Math.floor(zuf() * stellen.length)], t = zuf(), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, bb = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
      __stehtAuf(x, y); if (!__autoFrei(K, x, y, bb)) continue; probiert++; __autoSetzen(K, x, y, bb); if (!einsteigen()) continue; __schalte(3); los(); T.KeyW = 1;
      for (let s = 0; s < 120; s++) { T.KeyD = Math.floor(s / 30) % 3 === 1 ? 1 : 0; T.KeyA = Math.floor(s / 30) % 3 === 2 ? 1 : 0; T.Space = s % 50 > 44 ? 1 : 0; ohneVerkehr(); __schritt(1 / 30, 1);
        if (!__gangP(K.fz.x, K.fz.y, 0.05)) { drin++; drinOrt = drinOrt || [Math.round(K.fz.x), Math.round(K.fz.y)]; break; } }
      los(); __schritt(1 / 30, 1);
    }
    z.push(`Kein Durchfahren: ${probiert} Starts zu 4 s, Wagenmitte in Haus oder Wasser: ${drin}${drinOrt ? ' (zuerst bei ' + drinOrt + ')' : ''}`); if (drin) f.push('Durchfahren ' + drin);
    // 3 Stoß: Wand quer zur Spur suchen (Strahl nach rechts, 6–30 m), dann frontal und schräg anfahren
    // gerade Wand über die ganze Strecke des schrägen Anfahrens (rechts entlang, bis 23 m), sonst endet der Versuch in einer Ecke
    const wand = []; for (let n = 0; n < 4000 && wand.length < 8; n++) {
      const [a, b] = stellen[Math.floor(zuf() * stellen.length)], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, bb = Math.atan2(b[0] - a[0], -(b[1] - a[1])) + Math.PI / 2;
      __stehtAuf(x, y); const fx = Math.sin(bb), fy = -Math.cos(bb); let d = 0; for (; d < 30; d += 0.25) if (!__gangP(x + fx * d, y + fy * d, 0.05)) break;
      if (d < 12 || d >= 30) continue; let gerade = true; for (const q of [-3, 3, 7, 11, 15, 19, 23]) { const qx = x + Math.cos(bb) * q, qy = y + Math.sin(bb) * q; let e = 0; for (; e < 34; e += 0.25) if (!__gangP(qx + fx * e, qy + fy * e, 0.05)) break; if (Math.abs(e - d) > 0.6) gerade = false; }
      if (gerade) wand.push({ x, y, b: bb, d });
    }
    // Anfahren mit 50 km/h im 3. Gang (Tempo in m/s über K3.Fahren.setzeTempo, seit Fassung 5)
    let frontalSchlecht = 0, schraegSchlecht = 0, frontalN = 0, schraegN = 0; const werte = [];
    for (const w of wand) for (const winkel of [0, 70]) {
      const b = w.b + winkel * Math.PI / 180, bx = w.x + Math.sin(w.b) * (w.d - 4.5), by = w.y - Math.cos(w.b) * (w.d - 4.5);   // Wagenmitte 4,5 m vor der Wand
      __stehtAuf(bx, by); if (!__autoFrei(K, bx, by, b)) continue; __autoSetzen(K, bx, by, b); if (!einsteigen()) continue; los(); T.KeyW = 1;
      __schalte(3); K3.Fahren.setzeTempo(K.fz, Math.sin(b) * 13.9, -Math.cos(b) * 13.9); const n0 = K.fz.stoesse; let nach = null, dreh = null, drinnen = false;
      // gemessen: Tempo direkt vor dem ersten Stoß gegen Tempo danach; Drehung 0,5 s nach dem Stoß (Anteil der Fahrtrichtung in die Wand)
      let vVor = tempo(), vStoss = null, sStoss = -1;
      for (let s = 0; s < 90; s++) { const v0 = tempo(); ohneVerkehr(); __schritt(1 / 30, 1); if (!__gangP(K.fz.x, K.fz.y, 0.05)) drinnen = true;
        if (K.fz.stoesse > n0 && nach === null) { nach = tempo(); vStoss = v0; sStoss = s; T.KeyW = 0; }
        if (s === sStoss + 15) { const fx = Math.sin(K.fz.b), fy = -Math.cos(K.fz.b); dreh = fx * Math.sin(w.b) + fy * -Math.cos(w.b); } }
      if (nach === null || dreh === null) continue;
      const vorher = Math.cos(winkel * Math.PI / 180), anteil = nach / vStoss;
      if (winkel === 0) { frontalN++; if (anteil > 0.4 || drinnen) frontalSchlecht++; werte.push('frontal ' + (anteil * 100).toFixed(0) + '%'); }
      else { schraegN++; if (anteil < 0.5 || drinnen || !(dreh < vorher)) schraegSchlecht++; werte.push('schräg ' + (anteil * 100).toFixed(0) + '%, in die Wand ' + vorher.toFixed(2) + '→' + dreh.toFixed(2) + ' nach 0,5 s'); }
      los(); __schritt(1 / 30, 1);
    }
    z.push(`Stoß: ${wand.length} Wände, frontal ${frontalN} (schlecht ${frontalSchlecht}), schräg ${schraegN} (schlecht ${schraegSchlecht}) – ${werte.join('; ')}`);
    if (frontalN < 3 || schraegN < 3) f.push('zu wenige Stoß-Versuche'); if (frontalSchlecht || schraegSchlecht) f.push('Stoß: frontal ' + frontalSchlecht + ', schräg ' + schraegSchlecht);
    // 4 Fahrt ohne Hänger: Wege aus Spur → Bogen → Spur …, Autopilot fährt auf den Punkt 7 m voraus
    const rechts = ri => ri.spuren.reduce((a, q) => q.d > a.d ? q : a), RI = new Map(N.richtungen.map(ri => [ri.id, ri]));
    let haenger = 0, meter = 0, stossN = 0; const haengerOrt = [];
    for (let w = 0; w < 6; w++) {
      let ri = N.richtungen[Math.floor(zuf() * N.richtungen.length)], weg = [], q = rechts(ri);
      for (let k = 0; k < 40 && weg.length < 1200; k++) { weg.push(...q.p); const bo = N.boegen.filter(b => b.von[0] === ri.id && b.von[1] === q.i); if (!bo.length) break; const bg = bo[Math.floor(zuf() * bo.length)]; weg.push(...bg.p); ri = RI.get(bg.nach[0]); q = ri.spuren.find(x => x.i === bg.nach[1]) || rechts(ri); }
      const P = []; for (const pt of weg) if (!P.length || Math.hypot(pt[0] - P[P.length - 1][0], pt[1] - P[P.length - 1][1]) > 0.5) P.push(pt);
      if (P.length < 10) continue; const b0 = Math.atan2(P[1][0] - P[0][0], -(P[1][1] - P[0][1]));
      __stehtAuf(P[0][0], P[0][1]); if (!__autoFrei(K, P[0][0], P[0][1], b0)) continue; __autoSetzen(K, P[0][0], P[0][1], b0); if (!einsteigen()) continue; __schalte(2); los();
      let i = 0, still = 0; const n0 = K.fz.stoesse;
      for (let s = 0; s < 30 * 240 && i < P.length - 3; s++) {
        while (i < P.length - 1 && Math.hypot(P[i][0] - K.fz.x, P[i][1] - K.fz.y) < 7) i++;
        const zx = P[i][0] - K.fz.x, zy = P[i][1] - K.fz.y, soll = Math.atan2(zx, -zy); let dw = soll - K.fz.b; dw = Math.atan2(Math.sin(dw), Math.cos(dw));
        const v = tempo(), vz = Math.abs(dw) > 0.5 ? 4 : Math.abs(dw) > 0.2 ? 7 : 11;
        los(); T.KeyD = dw > 0.03 ? 1 : 0; T.KeyA = dw < -0.03 ? 1 : 0; if (v < vz) T.KeyW = 1; else if (v > vz + 2) T.KeyS = 1;
        const vorX = K.fz.x, vorY = K.fz.y; ohneVerkehr(); __schritt(1 / 30, 1); meter += Math.hypot(K.fz.x - vorX, K.fz.y - vorY);
        if (T.KeyW && v < 0.5) still += 1 / 30; else still = 0; if (still > 2) { haenger++; const S_ = window.__schaden && window.__schaden(); haengerOrt.push([Math.round(K.fz.x), Math.round(K.fz.y)].concat(S_ ? [S_.SC.stufe(__auto() || K)] : [])); break; }   // M0: Zustand des Wagens beim Hänger (nur Angabe)
      }
      stossN += K.fz.stoesse - n0; los(); __schritt(1 / 30, 1);
    }
    z.push(`Fahrt ohne Hänger: ${(meter / 1000).toFixed(1)} km gefahren, Hänger ${haenger}${haengerOrt.length ? ' bei ' + JSON.stringify(haengerOrt) : ''}, Stöße unterwegs ${stossN}`);
    if (meter < 2000) f.push('Fahrt zu kurz (' + meter.toFixed(0) + ' m)'); if (haenger) f.push('Hänger ' + haenger);
    if (window.__schaden && window.__schaden()) { z.push(`Wagen heil (Probe): ${HEIL.n}-mal zurückgesetzt, danach nicht heil: ${HEIL.fehl}`); if (HEIL.fehl) f.push('Wagen heil: ' + HEIL.fehl + '-mal nicht heil'); }
    if (__auto()) __einAus(); return { f, z };
  });
  if (fehler.length) r.f.push('Fehler in der Seite: ' + fehler.slice(0, 3).join(' | '));
  if (GEGEN) { console.log(r.z.join('\n')); const ok = r.f.some(x => x.startsWith('Durchfahren')) && r.f.some(x => x.startsWith('Stoß') || x.startsWith('zu wenige Stoß')); console.log(ok ? 'GEGENPROBE: schlägt an' : 'GEGENPROBE: schlägt NICHT an'); await br.close(); process.exit(ok ? 0 : 1); }
  console.log(r.z.join('\n')); console.log(r.f.length ? 'FAHREN WELT: ' + r.f.length + ' Befunde\n' + r.f.join('\n') : 'FAHREN WELT: ok');
  await br.close(); process.exit(r.f.length ? 1 : 0);
})();
