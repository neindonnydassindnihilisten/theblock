// THE BLOCK – Ladetest „Passanten reagieren auf Autos und Unfälle“ B4 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 6, 28.11.2026, Auftrag 2026-11-28-2325-ausbau-b; Bauzettel docs/plan/bauzettel-verkehrsleute-ab.md).
// Lädt die Datei, prüft Kern, System der Welt, Knöpfe und Sprungpunkte; am Markt meldet der Knopf „Zusammenstoß“ einen Unfall – Läufer reagieren (eigene Zählung an NPC I: Reaktionen mit Anzeige),
// und die Kästchen werden gezeichnet; am Sprungpunkt mit Auto steigt die Figur ein (Taste F), fährt über die Spielschleife (__schritt, Taste W) und hupt mit G – das Auto des Spielers ist im Kern
// angekommen (Lage, Tempo), das Hupen wird als Ereignis des Spielers gemeldet. Keine Fehler der Seite. Gegenprobe: die Gamedesign-Probe (ohne B4) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-verkehrsleute-welt.cjs [datei] [--gegenprobe]   → „B4 WELT: ok“ oder „B4 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const SOLL = { auto: 'Test: Verkehr B – Leute reagieren auf dein Auto (Markt)', markt: 'Test: Verkehr B – Unfall am Markt (Knopf)', ampel: 'Test: Verkehr B – Hupen an der Ampel (Bahnhof)', gruppe: 'Neu zum Testen',
  vor_s: 10, nach_s: 3, fahren_s: 4, v_min: 2 };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(() => { const v = window.__verkehrsleute && window.__verkehrsleute(); return { probe: !!v, kern: !!(window.K3 && window.K3.Verkehrsleute3),
    system: !!(v && v.W.systeme.some(e => e.name === 'verkehrsleute' && e.stufe === 'folgen')), knopf: [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].map(x => x.textContent).filter(t => /Zusammenstoß hier|Hupen hier/.test(t)).length }; });
  if (!k.kern) f.push('Kern Verkehr ↔ Leute fehlt'); if (!k.probe) f.push('Probe Leute und Autos fehlt'); if (!k.system) f.push('kein System „verkehrsleute“ in „folgen“'); if (k.knopf !== 2) f.push('Knöpfe fehlen (' + k.knopf + ' von 2)');
  const ort = async n => { const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length, auto: !!D.orte[i].auto }; }, n);
    if (!o) f.push('Sprungpunkt fehlt: ' + n); else if (!GR.gruppeOk(o.k) || o.soll < 100) { f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + n); return null; } return o; };
  const oa = await ort(SOLL.auto), om = await ort(SOLL.markt), ob = await ort(SOLL.ampel);
  if (k.probe && om) {
    const e = await p.evaluate(([o, S]) => { sprung(o.i); __kam.modus = 1; const { L, N } = __verkehrsleute(); for (let s = 0; s < S.vor_s * 30; s++) __schritt(1 / 30, 1);
      const vor = new Set([...N.r].filter(([, r]) => r.vl).map(([nr]) => nr)), z0 = L.z.reaktionen, u0 = L.z.unfall;
      const btn = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(x => /Zusammenstoß hier/.test(x.textContent)); if (btn) btn.click();
      for (let s = 0; s < S.nach_s * 30; s++) __schritt(1 / 30, 1);
      const neu = [...N.r].filter(([nr, r]) => r.vl && !vor.has(nr)).map(([, r]) => r.zeige), je = {}; for (const z of neu) je[z] = (je[z] || 0) + 1;
      return { knopf: !!btn, neu: neu.length, je, z: L.z.reaktionen - z0 }; }, [om, SOLL]);
    await p.waitForTimeout(1500); const gz = await p.evaluate(() => __verkehrsleute().gezeichnet());
    r.push('Markt, Knopf Zusammenstoß: ' + e.neu + ' Läufer reagieren (' + Object.entries(e.je).map(([a, n]) => n + ' ' + a).join(', ') + '), Kästchen gezeichnet ' + gz);
    if (!e.knopf) f.push('Knopf Zusammenstoß fehlt'); else if (!e.neu) f.push('Fall leer: nach dem Zusammenstoß reagierte am Markt keiner'); if (e.neu && !gz) f.push('Kästchen werden nicht gezeichnet');
    await p.screenshot({ path: 'b4_welt_markt.png' }); }
  if (k.probe && oa) {   // Einsteigen: neben die Fahrertür wie test/k3-fahren-welt.cjs
    const e = await p.evaluate(([o, S]) => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); const K = __karren[0]; __sp.x = K.x + Math.cos(K.b) * 2.2; __sp.z = K.z + Math.sin(K.b) * 2.2; if (__auto() !== K) __einAus(); const im = imAutoFlag(); const { L, spielerAuto } = __verkehrsleute();
      const t = window.__taste; t.KeyW = 1; let vmax = 0, lage = null; for (let s = 0; s < S.fahren_s * 30; s++) { __schritt(1 / 30, 1); const c = spielerAuto(); if (c) { vmax = Math.max(vmax, Math.abs(c.v)); lage = c; } } t.KeyW = 0;
      const sp = __k3().W.spieler, h0 = L.z.hupen; return { im, vmax, ab: lage ? Math.hypot(lage.x - sp.x, lage.y - sp.y) : null, h0 }; }, [oa, SOLL]);
    await p.keyboard.press('KeyG'); await p.evaluate(() => { for (let s = 0; s < 3; s++) __schritt(1 / 30, 1); });
    const h = await p.evaluate(() => { const v = __verkehrsleute(); return { z: v.L.z.hupen, letzte: v.letzte.filter(x => x.art === 'hupen' && x.von === 'spieler').length }; });
    r.push('im Auto ' + e.im + ', bis ' + (e.vmax * 3.6).toFixed(0) + ' km/h, Kasten ' + (e.ab === null ? '–' : e.ab.toFixed(1) + ' m') + ' von der Figur; Taste G: ' + (h.z - e.h0) + '× gehupt, als Ereignis des Spielers ' + h.letzte);
    if (!e.im) f.push('Einsteigen am Sprungpunkt mit Auto ging nicht'); else { if (e.vmax < S_v()) f.push('das Auto des Spielers kam im Kern nicht an oder fuhr nicht (' + e.vmax.toFixed(1) + ' m/s)'); if (e.ab === null || e.ab > 3) f.push('Kasten des Spielers nicht an der Figur');
      if (h.z - e.h0 !== 1 || !h.letzte) f.push('Taste G im Auto: kein Hupen des Spielers'); }
    await p.screenshot({ path: 'b4_welt_auto.png' }); }
  function S_v() { return SOLL.v_min; }
  if (ob) r.push('Sprungpunkt Ampel am Bahnhof vorhanden');
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3-probe-b.html';
  const { f, r } = await pruefe(datei); console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B4): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B4): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B4 WELT: FEHLER ' + JSON.stringify(f) : 'B4 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
