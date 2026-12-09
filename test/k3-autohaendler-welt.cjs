// THE BLOCK – Ladetest „Autohändler, Garage, Tuning“ B8 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0647-ausbau-b; Bauzettel docs/plan/bauzettel-autohaendler-ab.md).
// Lädt die Datei, prüft Kern, System, Knöpfe und Sprungpunkte. Am Händler: Geld, „Kaufen: Rostlaube“ → ein Wagen des Motors am Stellplatz; einsteigen, wegfahren, aussteigen, „Holen“ → wieder am Stellplatz.
// Am Tuner: „ersten eigenen Wagen neben mich“, einsteigen, „Tuning: motor“ (380 DM), „Tuning: panzer“, „Schaden −30 %“ → −23,4 % (Panzer, B7). Probelauf Seite = Node. Keine Fehler der Seite.
// Gegenprobe: eine Probe ohne B8 (Gamedesign-Probe) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-autohaendler-welt.cjs [datei] [--gegenprobe]   → „B8 WELT: ok“ oder „B8 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const SOLL = { orte: ['Test: Verkehr B – Autohändler (Kaufen und Holen)', 'Test: Verkehr B – Tuning (Werkstatt)'], gruppe: 'Neu zum Testen',
  knoepfe: ['Kaufen: Rostlaube', 'Holen', 'Tuning: motor', 'Tuning: panzer', 'Probe: +10 000 DM sauber', 'Probe: ersten eigenen Wagen neben mich', 'Zettel Autohändler'],
  preis: 900, motor1: 380, stell_m: 60, panzer1: 0.78, k: 0.15 };
function nodeProbe(datei) {
  const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DS = null;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DS = s.slice(i, j + 1); break; } } }
  const D = JSON.parse(DS), d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = D[x];
  const L = n => require(path.join(ROOT, 'src/k3', n + '.js'));
  const M = { K3: L('fundament'), G3: L('geld'), W3: L('wirtschaft'), LW: L('lieferwagen'), B3: L('betriebe'), V3: L('verkehr'), FU: L('fuss'), L3: L('leute'), N3: L('npc'), M2: L('npc2'), P3: L('polizei'), P2: L('polizei2'),
    OE: L('oepnv'), MF: L('mitfahren'), TX: L('taxi'), SB: L('strassenbahn'), WT: L('wagentypen'), VL: L('verkehrsleute'), PW: L('polizeiwagen'), AK: L('autoklau'), SC: L('schaden'), AH: L('autohaendler') };
  return M.AH.probelauf(L('gesamt'), M, d);
}
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(S => { const v = window.__autohaendler && window.__autohaendler(); const tx = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].map(x => x.textContent);
    return { probe: !!v, kern: !!(window.K3 && window.K3.Autohaendler3), system: !!(v && v.W.systeme.some(e => e.name === 'autohaendler' && e.stufe === 'folgen')), knoepfe: S.knoepfe.filter(n => tx.some(t => t.startsWith(n))).length }; }, SOLL);
  if (!k.kern) f.push('Kern Autohändler fehlt'); if (!k.probe) f.push('Probe Autohändler fehlt'); if (!k.system) f.push('kein System „autohaendler“ in „folgen“');
  if (k.knoepfe !== SOLL.knoepfe.length) f.push('Knöpfe fehlen (' + k.knoepfe + ' von ' + SOLL.knoepfe.length + ')');
  const orte = []; for (const n of SOLL.orte) { const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, n);
    if (!o) f.push('Sprungpunkt fehlt: ' + n); else if (!GR.gruppeOk(o.k) || o.soll < 100) f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + n); else orte.push(o); }
  const klick = n => p.evaluate(n => { const x = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(e => e.textContent.startsWith(n)); if (x) x.click(); return !!x; }, n);
  if (k.probe && orte.length === SOLL.orte.length) {
    // Händler: Geld, kaufen
    await p.evaluate(o => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 15; s++) __schritt(1 / 30, 1); }, orte[0]);
    await klick('Probe: +10 000 DM sauber'); const b0 = await p.evaluate(() => __geld().g.stand('sp:bar').s);
    await klick('Kaufen: Rostlaube');
    const g = await p.evaluate(() => { for (let s = 0; s < 10; s++) __schritt(1 / 30, 1); const v = __autohaendler(), e = v.AH.besitz[0], H = D.k3ah.haendler[0]; if (!e) return { m: v.meldung() };
      const c = e.w.k; return { m: v.meldung(), n: v.AH.besitz.length, c: !!c && karren.includes(c), d: c ? Math.hypot(c.x - H.x, c.z - H.y) : -1, gl: c ? Math.hypot(c.x - e.w.x, c.z - e.w.y) : -1, bar: __geld().g.stand('sp:bar').s }; });
    r.push('Händler: „Kaufen: Rostlaube“ → ' + g.m + '; Wagen des Motors ' + (g.c ? 'da' : 'fehlt') + ', ' + (g.d >= 0 ? g.d.toFixed(1) : '–') + ' m vom Laden, bezahlt ' + (b0 - g.bar) / 100 + ' DM sauber');
    if (g.n !== 1 || !g.c) f.push('Kaufen: kein Wagen (' + g.m + ')'); else { if (g.d > SOLL.stell_m) f.push('Stellplatz ' + g.d.toFixed(1) + ' m vom Händler'); if (g.gl > 0.01) f.push('Wagen des Motors nicht an der Lage des Eintrags'); }
    if (b0 - g.bar !== SOLL.preis * 100) f.push('Kauf kostet ' + (b0 - g.bar) / 100 + ' DM sauber');
    // einsteigen, 3 s Gas, aussteigen, zurück zum Händler, holen
    const h = await p.evaluate(o => { const v = __autohaendler(), e = v.AH.besitz[0]; if (!e) return null; imAuto = e.w.k; if (imAuto.fz) FZ.schalte(imAuto.fz, 1); const ist = v.AH.spieler_auto() === e.w;
      __taste.KeyW = 1; for (let s = 0; s < 90; s++) __schritt(1 / 30, 1); __taste.KeyW = 0; for (let s = 0; s < 60; s++) __schritt(1 / 30, 1);
      // weit weg abstellen (außer Sicht vom Händler: im Blick holt der Händler ihn nicht, Fassung 2)
      { const c = imAuto; c.x += 400; if (c.fz) FZ.setze(c.fz, c.x, c.z, c.b); for (let s = 0; s < 10; s++) __schritt(1 / 30, 1); }
      const x1 = imAuto.x, z1 = imAuto.z; imAuto = null; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1);
      const weg = Math.hypot(e.w.x - x1, e.w.y - z1); sprung(o.i); for (let s = 0; s < 15; s++) __schritt(1 / 30, 1);
      const btn = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(x => x.textContent.startsWith('Holen')); btn.click(); for (let s = 0; s < 10; s++) __schritt(1 / 30, 1);
      const H = D.k3ah.haendler[0], c = e.w.k; return { ist, fuhr: Math.hypot(x1 - c.x, z1 - c.z), weg, m: v.meldung(), d: Math.hypot(c.x - H.x, c.z - H.y) }; }, orte[0]);
    if (!h) f.push('Holen: kein Eintrag'); else { r.push('eingestiegen (Eintrag = Auto des Spielers: ' + h.ist + '), Lage des Eintrags beim Aussteigen ' + h.weg.toFixed(2) + ' m neben dem Wagen; „Holen“: ' + h.m + ', jetzt ' + h.d.toFixed(1) + ' m vom Laden (' + h.fuhr.toFixed(1) + ' m vom Ort, an dem er stand)');
      if (!h.ist) f.push('im eigenen Wagen: spieler_auto ist nicht der Eintrag'); if (h.weg > 0.5) f.push('Eintrag folgt dem Wagen nicht (' + h.weg.toFixed(2) + ' m)'); if (h.d > SOLL.stell_m) f.push('nach dem Holen ' + h.d.toFixed(1) + ' m vom Händler'); if (h.fuhr < 1) f.push('Fall leer: der Wagen ist nicht gefahren'); }
    // Tuner: Wagen neben mich, einsteigen, Motor, Panzer, Schaden −30 %
    await p.evaluate(o => { sprung(o.i); for (let s = 0; s < 15; s++) __schritt(1 / 30, 1); }, orte[1]);
    await klick('Probe: ersten eigenen Wagen neben mich');
    const t = await p.evaluate(() => { const v = __autohaendler(), e = v.AH.besitz[0]; imAuto = e.w.k; for (let s = 0; s < 10; s++) __schritt(1 / 30, 1); const B = __geld().g.stand('sp:bar'), b1 = B.s + B.w;
      const k1 = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')]; k1.find(x => x.textContent === 'Tuning: motor').click(); const m1 = v.meldung(), B2 = Object.assign({}, __geld().g.stand('sp:bar'));
      k1.find(x => x.textContent === 'Tuning: panzer').click(); const m2 = v.meldung(), z0 = __schaden().SC.zustand_von(e.w); k1.find(x => x.textContent.startsWith('Schaden −30 %')).click(); for (let s = 0; s < 3; s++) __schritt(1 / 30, 1);
      return { m1, m2, dm: (b1 - B2.s - B2.w) / 100, motor: e.w.tuning.motor || 0, panzer: e.w.tuning.panzer || 0, z0, z: __schaden().SC.zustand_von(e.w), fw: e.w.fahrwerte }; });
    r.push('Tuner: „Tuning: motor“ → ' + t.m1 + ' (' + t.dm + ' DM), „Tuning: panzer“ → ' + t.m2 + '; „Schaden −30 %“ mit Panzer: ' + t.z0.toFixed(1) + ' → ' + t.z.toFixed(1) + ' %; Fahrwerte ' + JSON.stringify(t.fw));
    if (t.motor !== 1 || t.dm !== SOLL.motor1) f.push('Tuning Motor: Stufe ' + t.motor + ', ' + t.dm + ' DM'); if (t.panzer !== 1) f.push('Tuning Panzer: Stufe ' + t.panzer);
    if (Math.abs(t.z0 - t.z - 30 * SOLL.panzer1) > 0.2) f.push('Schaden mit Panzer ' + (t.z0 - t.z).toFixed(1) + ' % statt ' + (30 * SOLL.panzer1).toFixed(1));
    await p.screenshot({ path: 'b8_welt_tuner.png' });
    const pl = await p.evaluate(() => { const K = window.K3, M = { K3: K, G3: K.Geld3, W3: K.Wirtschaft3, LW: K.Lieferwagen3, B3: K.Betriebe3, V3: K.Verkehr3, FU: { Fuss: K.Fuss }, L3: K.Leute3, N3: K.Npc3, M2: K.Npc23, P3: K.Polizei3, P2: K.Polizei2K3,
      OE: K.Oepnv3, MF: K.Mitfahren3, TX: K.Taxi3, SB: K.Strassenbahn3, WT: { Wagentypen: K.Wagentypen }, VL: K.Verkehrsleute3, PW: K.Polizeiwagen3, AK: K.Autoklau3, SC: K.Schaden3, AH: K.Autohaendler3 }; const d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = JSON.parse(JSON.stringify(D[x]));
      return K.Autohaendler3.probelauf(K.Gesamt3, M, d); });
    const pn = nodeProbe(datei); r.push('Probelauf: Seite ' + pl.summe + ' (' + pl.platz + '), Node ' + pn.summe + ' (' + pn.platz + ')'); if (pl.summe !== pn.summe) f.push('Probelauf: Seite ≠ Node'); if (!pl.ok) f.push('Fall leer: Probelauf ohne Kauf');
  }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
  let erg; try { erg = await pruefe(datei); } catch (e) { erg = { f: ['Abbruch: ' + e.message], r: [] }; } const { f, r } = erg;
  console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B8): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B8): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B8 WELT: FEHLER ' + JSON.stringify(f) : 'B8 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
