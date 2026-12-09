// THE BLOCK – Welttest Hauptmenü und Pause in der Spieldatei (Strang M, Paket U1; Auftrag 2026-12-09-0818-u1; Bauzettel docs/plan/bauzettel-menue-mh.md Abschnitt 4).
// Vor der Schicht geschrieben (Regel 14). Aufruf aus einem Arbeitsordner:
//   node --max-old-space-size=6000 /home/claude/theblock/test/k3-menue-welt.cjs <datei> [--gegenprobe=<art>]
//  MW0 lädt ohne Seitenfehler, Schicht window.__menue da
//  MW1 Start im Hauptmenü: sichtbar (Fläche im Fenster), Einträge Neues Spiel … Beenden; Welt angehalten (Runde und Uhr über 3 s gleich)
//  MW2 Neues Spiel (Enter auf dem ersten Eintrag): Menü weg, Uhr läuft
//  MW3 Esc: Pause sichtbar, Uhr und Figur stehen trotz gedrücktem W; Esc: weiter, Uhr läuft; Tasten danach gelöst
//  MW4 Tasten: bei offener Pause öffnen L und M nichts, E dreht nichts; Esc bei offenem Menü L schließt nur Menü L (keine Pause)
//  MW5 Speichern: in der Pause grau mit Grund ohne Wohnung; mit eigener Wohnung (über die Kerne gekauft) über den Eintrag gespeichert ⇒ Seite im Seitenbuch (Speicher des Browsers),
//      abgerissene Seite sichtbar; weitere Speicherungen (auch über Sp.speichere der Probe) ⇒ Reste am Rand; Laden einer Seite aus laufender Welt ⇒ Neuladen, Stand geladen (Wohnung, Uhr, Ort)
//  MW6 Einstellungen wirken und bleiben: Auflösung 50 % ⇒ Puffer halb so breit (auch nach dem Neuladen); Lautstärke am Regler; W→I umbelegt ⇒ I bewegt die Figur, W nicht; Startsicht Brust nach dem Laden
// --gegenprobe=<art> öffnet mit ?menueGegenprobe=<art>; Rückgabewert 0, wenn die erwartete Prüfung rot wird (start→MW1, pause→MW3, tasten→MW4, seite→MW5, aufl→MW6)
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { start: 'MW1', pause: 'MW3', tasten: 'MW4', seite: 'MW5', aufl: 'MW6' };
if (!datei) { console.log('Aufruf: node k3-menue-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['MW0', 'MW1', 'MW2', 'MW3', 'MW4', 'MW5', 'MW6'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const SOLL_HAUPT = ['neu', 'weiter', 'laden', 'einst', 'beenden'];
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync('menue-welt.txt', beleg.join('\n') + '\n');
}
const warte = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const sha = require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12);
  log('Datei: ' + path.resolve(datei) + ' · sha1 ' + sha);
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage(); const fehler = [];
  page.on('pageerror', e => fehler.push(e.message)); page.on('console', m => { if (m.type() === 'error') fehler.push('console: ' + m.text()); });
  const url = 'file://' + path.resolve(datei) + '?menue=1' + (GEGEN ? '&menueGegenprobe=' + GEGEN : '');
  const bereit = async () => { await page.waitForFunction(() => window.__fertig === true, null, { timeout: 600000 }); await warte(1500); };
  const ev = (f, a) => page.evaluate(f, a);
  const lage = () => ev(() => { const k = window.__k3 && window.__k3(); return { t: k ? k.W.uhr.t : null, runde: k ? k.W.runde : null, x: window.__sp.x, z: window.__sp.z, gier: window.__kam.gier }; });
  const sichtbar = sel => ev(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { an: c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0, w: r.width, h: r.height }; }, sel);
  const M = () => ev(() => { const m = window.__menue && window.__menue(); return m ? { zustand: m.m.zustand, E: m.m.eintraege().map(e => ({ id: e.id, an: e.an, grund: e.grund })) } : null; });
  const klick = async id => { await page.click('[data-menue="' + id + '"]', { timeout: 10000 }); await warte(300); };
  const bisUhrLaeuft = async (t0, ms = 60000) => { const a = Date.now(); while (Date.now() - a < ms) { const l = await lage(); if (l.t > t0) return l; await warte(500); } return null; };
  try {
    await page.goto(url); await bereit();
    // ---------- MW0 ----------
    const hat = await ev(() => typeof window.__menue === 'function' && !!window.__menue() && !!(window.K3 && window.K3.Menue3));
    ok('MW0', hat, 'Schicht window.__menue fehlt'); ok('MW0', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
    log('MW0 geladen; Fehler: ' + fehler.length);
    if (!hat) throw new Error('ohne Schicht');
    // ---------- MW1 Start im Hauptmenü ----------
    const m1 = await M(), s1 = await sichtbar('#menueBlatt'), l1 = await lage(); await warte(3000); const l1b = await lage();
    ok('MW1', m1 && m1.zustand === 'haupt', 'Zustand ' + (m1 && m1.zustand));
    ok('MW1', m1 && JSON.stringify(m1.E.map(e => e.id)) === JSON.stringify(SOLL_HAUPT), 'Einträge ' + (m1 && m1.E.map(e => e.id)));
    ok('MW1', s1 && s1.an && s1.w * s1.h > 0.15 * 1280 * 720, 'Hauptmenü nicht sichtbar oder zu klein: ' + JSON.stringify(s1));
    ok('MW1', l1.runde === 0 && l1b.runde === 0 && l1.t === l1b.t, 'Welt läuft im Hauptmenü: ' + JSON.stringify([l1, l1b]));
    for (const id of SOLL_HAUPT) { const s = await sichtbar('[data-menue="' + id + '"]'); ok('MW1', s && s.an, 'Eintrag ' + id + ' nicht sichtbar'); }
    await page.screenshot({ path: 'menue-haupt.png' });
    log('MW1 Hauptmenü ' + JSON.stringify(s1) + ' · Runde ' + l1.runde + '→' + l1b.runde + ' · Uhr ' + l1.t + '→' + l1b.t);
    // ---------- MW2 Neues Spiel ----------
    await page.keyboard.press('Enter'); await warte(500);
    const m2 = await M(), s2 = await sichtbar('#menueBlatt'), l2 = await bisUhrLaeuft(l1b.t);
    ok('MW2', m2.zustand === 'spiel', 'Zustand nach Enter ' + m2.zustand); ok('MW2', !(s2 && s2.an), 'Menü nach Neues Spiel noch sichtbar');
    ok('MW2', !!l2, 'Uhr läuft nach Neues Spiel nicht');
    log('MW2 Neues Spiel: Zustand ' + m2.zustand + ', Uhr ' + l1b.t + '→' + (l2 && l2.t));
    // ---------- MW3 Pause ----------
    await page.keyboard.press('Escape'); await warte(500);
    const m3 = await M(), s3 = await sichtbar('#menueBlatt'), l3 = await lage();
    ok('MW3', m3.zustand === 'pause' && s3 && s3.an, 'Pause nicht offen: ' + m3.zustand + ' ' + JSON.stringify(s3));
    await page.keyboard.down('KeyW'); await warte(3000); await page.keyboard.up('KeyW'); const l3b = await lage();
    ok('MW3', l3.t === l3b.t && l3.runde === l3b.runde, 'Uhr/Runde laufen in der Pause: ' + JSON.stringify([l3.t, l3b.t, l3.runde, l3b.runde]));
    ok('MW3', Math.hypot(l3.x - l3b.x, l3.z - l3b.z) < 0.01, 'Figur bewegt sich in der Pause: ' + Math.hypot(l3.x - l3b.x, l3.z - l3b.z).toFixed(3));
    await page.screenshot({ path: 'menue-pause.png' });
    await page.keyboard.down('KeyW'); await page.keyboard.press('Escape'); await warte(300);
    const tg = await ev(() => Object.entries(window.__taste).filter(([k, v]) => v).map(([k]) => k));
    ok('MW3', !tg.length, 'Tasten nach Weiter nicht gelöst: ' + tg); await page.keyboard.up('KeyW');
    const m3c = await M(), l3c = await bisUhrLaeuft(l3b.t);
    ok('MW3', m3c.zustand === 'spiel' && !!l3c, 'nach Esc nicht weiter: ' + m3c.zustand + ' Uhr ' + (l3c && l3c.t));
    log('MW3 Pause: Uhr ' + l3.t + '→' + l3b.t + ', Figur ' + Math.hypot(l3.x - l3b.x, l3.z - l3b.z).toFixed(3) + ' m; weiter Uhr ' + (l3c && l3c.t));
    // ---------- MW4 Tasten ----------
    await page.keyboard.press('Escape'); await warte(300);
    const g0 = (await lage()).gier;
    for (const k of ['KeyL', 'KeyM']) { await page.keyboard.press(k); await warte(300); }
    await page.keyboard.down('KeyE'); await ev(() => window.__schritt(0.05, 10)); await page.keyboard.up('KeyE');
    const sL = await sichtbar('#spielMenue'), sK = await sichtbar('#spielKarte'), m4 = await M(), g1 = (await lage()).gier;
    ok('MW4', !(sL && sL.an), 'L öffnet Menü L unter der Pause'); ok('MW4', !(sK && sK.an), 'M öffnet die Karte unter der Pause');
    ok('MW4', Math.abs(g1 - g0) < 1e-6, 'E dreht die Kamera unter der Pause: ' + (g1 - g0));
    ok('MW4', m4.zustand === 'pause', 'Pause durch L/M/E verlassen: ' + m4.zustand);
    await page.keyboard.press('Escape'); await warte(300);
    await page.keyboard.press('KeyL'); await warte(500); const sL2 = await sichtbar('#spielMenue');
    await page.keyboard.press('Escape'); await warte(500); const sL3 = await sichtbar('#spielMenue'), m4b = await M();
    ok('MW4', sL2 && sL2.an, 'Menü L öffnet im Spiel nicht'); ok('MW4', !(sL3 && sL3.an) && m4b.zustand === 'spiel', 'Esc bei Menü L: Menü L ' + (sL3 && sL3.an) + ', Zustand ' + m4b.zustand);
    log('MW4 Tasten: Menü L unter Pause ' + !!(sL && sL.an) + ', Karte ' + !!(sK && sK.an) + ', Drehung ' + (g1 - g0) + '; Esc bei Menü L → ' + m4b.zustand);
    // ---------- MW6a Einstellungen (vor dem Neuladen, damit MW6 auch „bleibt“ prüft) ----------
    await page.keyboard.press('KeyX'); await warte(300);           // Ton entsteht erst nach einem Tastendruck im Spiel (Regel der Browser, cockpit.js)
    await page.keyboard.press('Escape'); await warte(300);
    await klick('einst'); await klick('reiter:grafik'); await klick('aufl:0.5'); await warte(800);
    const pw = await ev(() => { const c = document.querySelector('canvas'); return { w: c.width, soll: Math.floor(innerWidth * Math.min(devicePixelRatio, 2) * 0.5) }; });
    ok('MW6', Math.abs(pw.w - pw.soll) <= 1, 'Puffer ' + pw.w + ' statt ' + pw.soll);
    await klick('reiter:ton'); await klick('ton:-');
    const ton = await ev(() => (window.__menue().ton() || []).map(g => g.gain.value));
    ok('MW6', ton.length > 0 && ton.every(v => Math.abs(v - 0.7) < 1e-3), 'Regler ' + JSON.stringify(ton) + ' statt 0,7');
    await klick('reiter:sicht'); await klick('sicht:2');
    await klick('reiter:tasten'); await klick('taste:KeyW'); await page.keyboard.press('KeyI'); await warte(300);
    const bel = await ev(() => JSON.stringify(window.__menue().einst().tasten));
    ok('MW6', bel === '{"KeyW":"KeyI"}', 'Belegung ' + bel);
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await warte(300);
    const m6 = await M(); ok('MW6', m6.zustand === 'spiel', 'Esc aus Einstellungen/Pause nicht ins Spiel: ' + m6.zustand);
    const p0 = await lage(); await page.keyboard.down('KeyI'); await ev(() => window.__schritt(0.05, 20)); await page.keyboard.up('KeyI'); const p1 = await lage();
    await page.keyboard.down('KeyW'); await ev(() => window.__schritt(0.05, 20)); await page.keyboard.up('KeyW'); const p2 = await lage();
    const dI = Math.hypot(p1.x - p0.x, p1.z - p0.z), dW = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    ok('MW6', dI > 0.3, 'I bewegt die Figur nicht: ' + dI.toFixed(2)); ok('MW6', dW < 0.05, 'W bewegt die Figur trotz Umbelegung: ' + dW.toFixed(2));
    log('MW6a Puffer ' + pw.w + '/' + pw.soll + ', Regler ' + JSON.stringify(ton) + ', Belegung ' + bel + ', I ' + dI.toFixed(2) + ' m, W ' + dW.toFixed(2) + ' m');
    // ---------- MW5 Speichern ----------
    await page.keyboard.press('Escape'); await warte(300);
    const m5 = await M(), sp5 = m5.E.find(e => e.id === 'speichern');
    ok('MW5', sp5 && sp5.an === false && sp5.grund === 'keine_wohnung', 'Speichern ohne Wohnung: ' + JSON.stringify(sp5));
    const gs = await sichtbar('[data-menue="speichern"] .grund'); ok('MW5', gs && gs.an, 'Grund am grauen Eintrag nicht sichtbar');
    await page.keyboard.press('Escape'); await warte(300);
    // Wohnung über die Kerne kaufen (wie Probe A5: Entwickler-Geld aufs Konto), Figur vor die Haustür
    const kauf = await ev(() => { const A = window.__ausbauA(), im = A.a5.im, g = window.__geld().g; g.schoepfe('sp:konto', 200000000, 's', 'entwickler');
      const o = D.orte.find(q => /^Test: Menü – Speichern/.test(q.n)) || D.orte.find(q => /^Test: A11 – Speichern/.test(q.n)); if (!o) return { ok: false, grund: 'kein Sprungpunkt' };
      let best = null, bd = 1e9; for (const X of im.wohnungen.values()) { const d = Math.hypot(X.x - o.x, X.y - o.z); if (d < bd) { bd = d; best = X; } }
      window.__sp.x = best.x + 1; window.__sp.z = best.y; const W = window.__k3().W; W.spieler.x = best.x + 1; W.spieler.y = best.y;
      const r = im.kaufen(best.id); return { ok: r.ok, grund: r.grund, id: best.id }; });
    ok('MW5', kauf.ok, 'Wohnung kaufen: ' + JSON.stringify(kauf));
    await ev(() => window.__schritt(0.05, 2)); await warte(500);
    await page.keyboard.press('Escape'); await warte(400);
    const m5b = await M(); ok('MW5', (m5b.E.find(e => e.id === 'speichern') || {}).an === true, 'Speichern an der eigenen Wohnung grau: ' + JSON.stringify(m5b.E.find(e => e.id === 'speichern')));
    const t5 = (await lage()).t; await klick('speichern'); await warte(800);
    const b1 = await ev(() => { const t = localStorage.getItem('theblock-menue-seiten'); const b = t ? JSON.parse(t) : null; return b ? { n: b.seiten.length, voll: Object.keys(b.staende).map(Number), t: b.seiten.length ? b.seiten[b.seiten.length - 1].t : null } : null; });
    ok('MW5', b1 && b1.n === 1 && b1.voll.includes(1), 'Seitenbuch nach dem Speichern: ' + JSON.stringify(b1));
    ok('MW5', b1 && b1.t >= t5 + 6 * 3600 && b1.t <= t5 + 6 * 3600 + 60, 'Seite trägt nicht die Zeit + 6 Spielstunden: ' + JSON.stringify([t5, b1 && b1.t]));
    const sS = await sichtbar('#menueSeite'), m5c = await M(); ok('MW5', m5c.zustand === 'seite' && sS && sS.an, 'abgerissene Seite nicht sichtbar: ' + m5c.zustand + ' ' + JSON.stringify(sS));
    // zwei weitere Speicherungen über den Kern der Probe (Hülle um Sp.speichere) ⇒ 3 Seiten, 2 Reste am Rand
    await ev(() => { const sp = window.__ausbauA().a11.sp; sp.speichere({ entwickler: true }); sp.speichere({ entwickler: true }); });
    await page.keyboard.press('Escape'); await warte(300); await klick('speichern'); await warte(800);
    const reste = await ev(() => document.querySelectorAll('#menueSeite .rest').length), b3 = await ev(() => JSON.parse(localStorage.getItem('theblock-menue-seiten')).seiten.length);
    ok('MW5', b3 === 4, 'Seiten ' + b3 + ' statt 4'); ok('MW5', reste === 3, 'Reste am Rand ' + reste + ' statt 3');
    await page.screenshot({ path: 'menue-seite.png' });
    // Laden der Seite 1 aus laufender Welt ⇒ Neuladen
    await page.keyboard.press('Escape'); await warte(300); await klick('laden'); await warte(300);
    const stand1 = await ev(() => { const b = JSON.parse(localStorage.getItem('theblock-menue-seiten')); return { t: b.staende[1].t, ort: b.staende[1].ort }; });
    await Promise.all([page.waitForEvent('load', { timeout: 600000 }), klick('seite:1')]);
    await bereit();
    const nach = await ev(k => { const A = window.__ausbauA(), im = A.a5.im, X = im.wohnungen.get(k), W = window.__k3().W; const m = window.__menue();
      return { eigen: !!(X && X.eigen), t: W.uhr.t, x: window.__sp.x, z: window.__sp.z, zustand: m && m.m.zustand, hash: location.hash, modus: window.__kam.modus, cw: document.querySelector('canvas').width, soll: Math.floor(innerWidth * Math.min(devicePixelRatio, 2) * 0.5) }; }, kauf.id);
    ok('MW5', nach.eigen, 'Wohnung nach dem Laden nicht eigen');
    ok('MW5', nach.t >= stand1.t && nach.t < stand1.t + 3600, 'Uhr nach dem Laden ' + nach.t + ' statt ~' + stand1.t);
    ok('MW5', Math.hypot(nach.x - stand1.ort.x, nach.z - stand1.ort.y) < 3, 'Figur nicht am Ort des Stands: ' + JSON.stringify([nach.x, nach.z, stand1.ort]));
    ok('MW5', nach.zustand === 'spiel' && nach.hash === '', 'nach dem Laden nicht im Spiel oder Hash bleibt: ' + nach.zustand + ' ' + nach.hash);
    ok('MW6', nach.modus === 2, 'Startsicht nach dem Laden ' + nach.modus + ' statt 2 (Brust)');
    ok('MW6', Math.abs(nach.cw - nach.soll) <= 1, 'Auflösung nach dem Neuladen nicht geblieben: ' + nach.cw + '/' + nach.soll);
    log('MW5 Speichern: Seiten ' + b3 + ', Reste ' + reste + '; geladen Seite 1: Wohnung ' + nach.eigen + ', Uhr ' + nach.t + ' (Stand ' + stand1.t + '), Sicht ' + nach.modus);
    ok('MW0', !fehler.length, 'Seitenfehler im Lauf: ' + fehler.slice(0, 3).join(' | '));
  } catch (e) { log('ABBRUCH: ' + e.message.slice(0, 300)); for (const n of PRUEF) if (!E[n]) ok(n, false, 'nicht erreicht (' + e.message.slice(0, 80) + ')'); }
  await br.close(); ende();
})();
