// THE BLOCK – alles ums Fahren in der Spieldatei Karte 3 (Auftrag 2026-11-18-1432, Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 9).
// Aus einem Arbeitsordner aufrufen: node /home/claude/theblock/test/k3-cockpit-welt.cjs [datei]
// Prüft in der Spieldatei (ohne Verkehr, Logik über Rechenschritte; flüssiges Laufen prüft der Projektinhaber):
//  1 Ego im Auto: Armaturenbrett gezeichnet (unteres Drittel des Ego-Bilds zu mindestens 30 % gedeckt), Auge links vom Wagen (Fahrersitz), eigener Wagen unsichtbar
//  2 Lenkrad dreht mit (Ego und rechter Rand), Umschauen mit der Maus kehrt nach 2,5 s zurück
//  3 Armaturen am rechten Rand: sichtbar von oben und hinter der Figur, nicht in Ego; Antippen von R, 4 und 1 schaltet (Kulisse mit vier Gängen)
//  4 Kamera von oben: steigt beim schnellen Fahren (Zoom unter 0,8) und schaut voraus (GTA 3)
//  4b Automatik mit Taste T schaltet selbst hoch; Kamera hinter dem Auto hängt an der Schnur (Abstand Wagendiagonale + 2 m) und folgt der Fahrtrichtung
//  5 Reifenspuren bei Handbremse, Fahrtwind-Striche bei Vollgas, Karosserie nickt beim Bremsen
//  6 Ton: angelegt nach dem ersten Tastendruck, Motor höher bei Tempo, Radio mit Sendername, B wechselt den Sender
//  7 Aufprall frontal aus 50 km/h: Kamera rüttelt
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3.html';
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await br.newPage({ viewport: { width: 1000, height: 600 } }); const fehler = [];
  p.on('pageerror', e => fehler.push(String(e)));
  await p.goto('file://' + datei + '?uhr=11');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 });
  await p.keyboard.press('KeyX');   // erster Tastendruck: Ton darf anlaufen (X ist frei)
  await p.waitForTimeout(1500);      // Bilder laden
  const r = await p.evaluate(async () => {
    const f = [], z = [], T = __taste, K = __karren[0];
    if (!window.__ck || !__ck().an) return { f: ['Fahr-Ausstattung (src/k3/cockpit.js) fehlt in der Datei'], z };
    const ohneVerkehr = () => { const { V } = __k3(); for (const a of [...V.autos]) V.entferne(a); };
    const los = () => { for (const k in T) T[k] = 0; };
    const lauf = (n, mitBild) => { for (let i = 0; i < n; i++) { ohneVerkehr(); __schritt(1 / 30, 1); if (mitBild) __bild(1 / 30); } };
    if (window.__wagen) __wagen('klammer');   /* Werte dieses Tests (Tempo, Kamera-Abstand 5,5–6,3 m) gelten für die Rostlaube; seit Auftrag 2026-11-18-2050 startet das Spiel mit dem Turbo GT – andere Wagen prüft test/k3-wagenwahl.cjs */
    const iG = D.orte.findIndex(o => o.n === 'Test: Fahren – Gerade');
    const hin = () => { los(); __sprung(iG); lauf(1, false); __stehtAuf(K.x, K.z);   /* ein Spielschritt nach dem Sprung: das Aussteigen wird bemerkt (Tür, Radio aus), wie im Spiel */
      __sp.x = K.x + Math.cos(K.b) * 2.2; __sp.z = K.z + Math.sin(K.b) * 2.2; if (__auto() !== K) __einAus(); return __auto() === K; };
    if (iG < 0) return { f: ['Sprungpunkt „Test: Fahren – Gerade“ fehlt'], z };
    // 1 Ego im Auto
    if (!hin()) f.push('Einsteigen am Sprungpunkt Gerade geht nicht');
    __sicht(2); lauf(3, true); let c = __ck();
    { const e = document.getElementById('ego'), g = e.getContext('2d'), w = e.width, h = e.height, d = g.getImageData(0, Math.floor(h * 2 / 3), w, Math.floor(h / 3)).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++;
      const anteil = n / (d.length / 4), rx = Math.cos(K.b), rz = Math.sin(K.b), seit = (c.eye[0] - K.x) * rx + (c.eye[2] - K.z) * rz;
      z.push(`Ego im Auto: Bilder ${c.innen && c.lenkrad ? 'geladen' : 'FEHLEN'}, ${c.cockpit} Bilder gezeichnet, unteres Drittel zu ${(anteil * 100).toFixed(0)} % gedeckt (Soll ≥ 30), Auge ${seit.toFixed(2)} m quer zur Wagenmitte (Soll links, −0,30), ${(c.eye[1] - c.boden).toFixed(2)} m über dem Boden (Soll 0,8–1,0)`);
      if (!(c.innen && c.lenkrad) || !(anteil >= .3)) f.push('Ego: Armaturenbrett nicht gezeichnet'); if (!(seit < -.2 && seit > -.4) || !(c.eye[1] - c.boden > .8 && c.eye[1] - c.boden < 1)) f.push('Ego: Auge nicht am Fahrersitz'); }
    // 2 Lenkrad und Umschauen
    T.KeyW = 1; T.KeyD = 1; lauf(20, true); c = __ck();
    z.push(`Lenken nach rechts: Lenkrad im Ego-Bild ${c.wa.toFixed(2)} rad (Soll > 0,3)`); if (!(c.wa > .3)) f.push('Ego: Lenkrad dreht nicht mit');
    los(); lauf(30, true);
    const cv = document.getElementById('c'); cv.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); dispatchEvent(new MouseEvent('mousemove', { movementX: 200, movementY: 0 })); dispatchEvent(new MouseEvent('mouseup'));
    lauf(1, true); const l1 = __ck().look, g1 = __ck().gier - K.b; lauf(150, false); const l2 = __ck().look;
    z.push(`Umschauen: Maus 200 Punkte → Blick ${l1.toFixed(2)} rad neben der Fahrtrichtung (Kamera ${g1.toFixed(2)}), nach 5 s ${l2.toFixed(3)} (Soll < 0,05)`);
    if (!(l1 > .5 && Math.abs(g1 - l1) < .02 && Math.abs(l2) < .05)) f.push('Ego: Umschauen');
    // 3 Armaturen am Rand
    const sichtbar = m => { __sicht(m); __bild(1 / 30); return __ck().arm; }; const vis = [0, 1, 2].map(sichtbar);
    __sicht(1); __bild(1 / 30); __armKlick(192, 418); lauf(20, true); const gR = __ck().gang, kR = __ck().knopf; __armKlick(130, 418); lauf(20, true); const g4 = __ck().gang; __armKlick(68, 280); lauf(20, true); const g1b = __ck().gang;
    T.KeyD = 1; lauf(15, true); const armWa = __ck().armWa; los();
    z.push(`Armaturen am Rand: sichtbar oben ${vis[0]}, hinter der Figur ${vis[1]}, Ego ${vis[2]}; Antippen R → Gang ${gR} (Knüppel bei ${kR.map(Math.round)}), Antippen 4 → Gang ${g4}, Antippen 1 → Gang ${g1b}; Lenkrad dort ${armWa.toFixed(2)} rad`);
    if (!vis[0] || !vis[1] || vis[2]) f.push('Armaturen: Sichtbarkeit'); if (gR !== 'R' || g4 !== 4 || g1b !== 1 || Math.hypot(kR[0] - 192, kR[1] - 418) > 2) f.push('Armaturen: Antippen'); if (!(armWa > .5)) f.push('Armaturen: Lenkrad');
    // 4 Kamera von oben, 5 Fahrtwind, Spuren, Nicken
    hin(); __sicht(0); __schalte(1); T.KeyW = 1; let zmin = 1, voraus = 0, strichMax = 0;
    for (let i = 0; i < 300; i++) { const t = i / 30; if (t > 2.5) __schalte(2); if (t > 4.5) __schalte(3); if (t > 7) __schalte(4); lauf(1, false); __bild(1 / 30); c = __ck(); zmin = Math.min(zmin, c.zf); strichMax = Math.max(strichMax, c.striche);
      if (c.cam) voraus = Math.max(voraus, (c.cam.x - K.x) * Math.sin(K.b) + (c.cam.z - K.z) * -Math.cos(K.b)); }
    const kmh = Math.hypot(K.fz.vx, K.fz.vy) * 3.6;
    z.push(`Kamera von oben bei ${kmh.toFixed(0)} km/h: Zoom bis ${zmin.toFixed(2)} (Höhe × ${(1 / zmin).toFixed(2)}; Soll < 0,8), schaut bis ${voraus.toFixed(1)} m voraus; Fahrtwind-Striche bis ${strichMax} gleichzeitig`);
    if (!(zmin < .8) || !(voraus > 2)) f.push('Kamera oben'); if (!(strichMax > 0)) f.push('Fahrtwind-Striche');
    T.KeyW = 0; T.KeyS = 1; let pmin = 0; for (let i = 0; i < 20; i++) { lauf(1, false); pmin = Math.min(pmin, __ck().pitch); } T.KeyS = 0;
    z.push(`Bremsen: Karosserie nickt bis ${pmin.toFixed(2)} (Soll < −0,2)`); if (!(pmin < -.2)) f.push('Nicken');
    hin(); __schalte(2); T.KeyW = 1; lauf(60, false); const s0 = __ck().spuren; T.Space = 1; T.KeyA = 1; let rmax = 0; for (let i = 0; i < 30; i++) { lauf(1, false); rmax = Math.max(rmax, Math.abs(__ck().roll)); } los(); lauf(10, false); const s1 = __ck().spuren;
    z.push(`Handbremse in der Kurve: ${s1 - s0} Spurstücke dazu (Soll > 10), Karosserie rollt bis ${rmax.toFixed(2)} (Soll > 0,2)`); if (!(s1 - s0 > 10)) f.push('Reifenspuren'); if (!(rmax > .2)) f.push('Rollen');
    // 4b Automatik (Taste T) und Kamera hinter dem Auto an der Schnur (GTA 3)
    hin(); __sicht(1); __schalte(1); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })); const autoAn = __ck().auto; T.KeyW = 1; let gmax = 1; for (let i = 0; i < 240; i++) { lauf(1, true); gmax = Math.max(gmax, +__ck().gang || 0); }
    T.KeyD = 1; lauf(45, true); T.KeyD = 0; lauf(30, true); c = __ck(); const vr = Math.atan2(K.fz.vx, -K.fz.vy); let dw = c.gier - vr; dw = Math.atan2(Math.sin(dw), Math.cos(dw));
    const ab = Math.hypot(c.schnur.x - K.x, c.schnur.z - K.z); los(); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })); const autoAus = !__ck().auto;
    z.push(`Automatik: Taste T ${autoAn ? 'an' : 'NICHT an'}, schaltet in 8 s bis Gang ${gmax}, wieder aus ${autoAus}; Kamera hinter dem Auto ${ab.toFixed(2)} m an der Schnur (Soll Diagonale + 2 m = ${c.abst.toFixed(2)}), ${(Math.abs(dw) * 57.3).toFixed(0)}° neben der Fahrtrichtung nach der Kurve (Soll < 12)`);
    if (!autoAn || gmax < 3 || !autoAus) f.push('Automatik'); if (Math.abs(ab - c.abst) > .05 || !(c.abst > 5.5 && c.abst < 6.3) || !(Math.abs(dw) < 12 / 57.3)) f.push('Kamera an der Schnur');
    // 6 Ton
    hin(); lauf(5, false); let t = __ck().ton; const radio = __ck().radio, st0 = t.station, f0 = t.motor && t.motor.f; T.KeyW = 1; lauf(60, false); t = __ck().ton; const f1 = t.motor && t.motor.f; los();
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB' })); const st1 = __ck().ton.station; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyG' }));
    z.push(`Ton: angelegt ${t.ctx}, Sender beim Einsteigen ${st0} („${radio}“), B → ${st1}; Motor ${f0 && f0.toFixed(0)} Hz im Stand → ${f1 && f1.toFixed(0)} Hz nach 2 s Gas`);
    if (!t.ctx) f.push('Ton nicht angelegt'); if (!(st0 >= 0 && radio.includes('♪'))) f.push('Radio beim Einsteigen'); if (st1 !== (st0 + 1 > 3 ? -1 : st0 + 1)) f.push('Radio: B'); if (!(f1 > f0 + 10)) f.push('Motorton');
    // 7 Aufprall (Wand wie in test/k3-fahren-welt.cjs: quer zur Spur, gerade)
    { const N = D.k3v.netz, stellen = []; let saat = 7; const zuf = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
      for (const ri of N.richtungen) for (const q of ri.spuren) for (let i = 0; i + 1 < q.p.length; i++) stellen.push([q.p[i], q.p[i + 1]]);
      let wmax = 0, versuche = 0;
      for (let n = 0; n < 4000 && versuche < 3; n++) {
        const [a, b] = stellen[Math.floor(zuf() * stellen.length)], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, bb = Math.atan2(b[0] - a[0], -(b[1] - a[1])) + Math.PI / 2;
        __stehtAuf(x, y); const fx = Math.sin(bb), fy = -Math.cos(bb); let d = 0; for (; d < 30; d += .25) if (!__gangP(x + fx * d, y + fy * d, .05)) break; if (d < 12 || d >= 30) continue;
        const bx = x + fx * (d - 4.5), by = y + fy * (d - 4.5); __stehtAuf(bx, by); if (!__autoFrei(K, bx, by, bb)) continue; __autoSetzen(K, bx, by, bb); __sp.x = K.x + Math.cos(K.b) * 2.2; __sp.z = K.z + Math.sin(K.b) * 2.2; if (__auto() !== K) __einAus(); if (__auto() !== K) continue;
        versuche++; __sicht(0); los(); T.KeyW = 1; __schalte(3); K3.Fahren.setzeTempo(K.fz, fx * 13.9, fy * 13.9);
        for (let s = 0; s < 40; s++) { lauf(1, false); wmax = Math.max(wmax, __ck().wackel); } los(); }
      z.push(`Aufprall frontal aus 50 km/h (${versuche} Wände): Kamera rüttelt bis ${wmax.toFixed(2)} (Soll > 0,1)`); if (!(wmax > .1)) f.push('Rütteln beim Aufprall'); }
    if (__auto()) { los(); lauf(30, false); __einAus(); }
    return { f, z };
  });
  if (fehler.length) r.f.push('Fehler in der Seite: ' + fehler.slice(0, 3).join(' | '));
  console.log(r.z.join('\n')); console.log(r.f.length ? 'COCKPIT WELT: ' + r.f.length + ' Befunde\n' + r.f.join('\n') : 'COCKPIT WELT: ok');
  await br.close(); process.exit(r.f.length ? 1 : 0);
})();
