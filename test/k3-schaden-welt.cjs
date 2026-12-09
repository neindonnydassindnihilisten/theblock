// THE BLOCK – Ladetest „Schaden, Unfälle, Werkstatt“ B7 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0533-ausbau-b; Bauzettel docs/plan/bauzettel-schaden-ab.md).
// Lädt die Datei, prüft Kern, System, Arten in NPC I, Knöpfe und Sprungpunkte. An der Werkstatt: einsteigen, „Schaden −30 %“, „Reparieren“ → 230 DM vom Bargeld, nach 10 Spielminuten 100 %.
// Wand: der Motor setzt `stoss` am Wagen → die Probe gibt es dem Kern (Zustand sinkt) und setzt es zurück. Kaputt: der Wagen steht trotz Gas. Probelauf Seite = Node. Keine Fehler der Seite.
// Gegenprobe: eine Probe ohne B7 (Gamedesign-Probe) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-schaden-welt.cjs [datei] [--gegenprobe]   → „B7 WELT: ok“ oder „B7 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const SOLL = { orte: ['Test: Verkehr B – Unfall und Schaden (Bahnhof)', 'Test: Verkehr B – Werkstatt (Reparatur)'], gruppe: 'Neu zum Testen', knoepfe: ['Reparieren', 'Schaden −30 %', 'Zettel Schaden'],
  arten: { unfall_person: 'verbrechen', fahrerflucht: 'verbrechen' }, k: 0.15, rep_dm: 230, rep_s: 20 };
function nodeProbe(datei) {
  const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DS = null;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DS = s.slice(i, j + 1); break; } } }
  const D = JSON.parse(DS), d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = D[x];
  const L = n => require(path.join(ROOT, 'src/k3', n + '.js'));
  const M = { K3: L('fundament'), G3: L('geld'), W3: L('wirtschaft'), LW: L('lieferwagen'), B3: L('betriebe'), V3: L('verkehr'), FU: L('fuss'), L3: L('leute'), N3: L('npc'), M2: L('npc2'), P3: L('polizei'), P2: L('polizei2'),
    OE: L('oepnv'), MF: L('mitfahren'), TX: L('taxi'), SB: L('strassenbahn'), WT: L('wagentypen'), VL: L('verkehrsleute'), PW: L('polizeiwagen'), AK: L('autoklau'), SC: L('schaden') };
  return M.SC.probelauf(L('gesamt'), M, d);
}
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(S => { const v = window.__schaden && window.__schaden(); const tx = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].map(x => x.textContent), A = window.K3 && window.K3.Npc3 && window.K3.Npc3.ARTEN;
    return { probe: !!v, kern: !!(window.K3 && window.K3.Schaden3), system: !!(v && v.W.systeme.some(e => e.name === 'schaden' && e.stufe === 'folgen')),
      arten: A ? Object.keys(S.arten).filter(a => A[a] && A[a].klasse === S.arten[a]).length : 0, knoepfe: S.knoepfe.filter(n => tx.some(t => t.startsWith(n))).length }; }, SOLL);
  if (!k.kern) f.push('Kern Schaden fehlt'); if (!k.probe) f.push('Probe Schaden fehlt'); if (!k.system) f.push('kein System „schaden“ in „folgen“');
  if (k.arten !== Object.keys(SOLL.arten).length) f.push('Arten in NPC I fehlen (' + k.arten + ')'); if (k.knoepfe !== SOLL.knoepfe.length) f.push('Knöpfe fehlen (' + k.knoepfe + ' von ' + SOLL.knoepfe.length + ')');
  const orte = []; for (const n of SOLL.orte) { const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, n);
    if (!o) f.push('Sprungpunkt fehlt: ' + n); else if (!GR.gruppeOk(o.k) || o.soll < 100) f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + n); else orte.push(o); }
  const klick = n => p.evaluate(n => { const x = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(e => e.textContent.startsWith(n)); if (x) x.click(); return !!x; }, n);
  if (k.probe && orte.length === SOLL.orte.length) {
    // Werkstatt: der Wagen steht vor dir; einsteigen, Schaden, Reparieren
    await p.evaluate(o => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 15; s++) __schritt(1 / 30, 1); imAuto = karren[0]; for (let s = 0; s < 5; s++) __schritt(1 / 30, 1); const g = __geld().g; g.schoepfe('sp:bar', 100000, 'w', 'entwickler'); }, orte[1]);
    await klick('Schaden −30 %'); const z1 = await p.evaluate(() => __schaden().SC.zustand_von(imAuto));
    const b0 = await p.evaluate(() => { const S = __geld().g.stand('sp:bar'); return S.s + S.w; }); await klick('Reparieren');
    const e = await p.evaluate(S => { const v = __schaden(), m = v.meldung(), r = !!v.SC.rep; for (let s = 0; s < (S.rep_s + 1) * 30; s++) __schritt(1 / 30, 1); const B = __geld().g.stand('sp:bar'); return { m, r, z: v.SC.zustand_von(imAuto), bar: B.s + B.w }; }, SOLL);
    r.push('Werkstatt: nach „Schaden −30 %“ ' + z1.toFixed(0) + ' %, „Reparieren“: ' + e.m + ', danach ' + e.z.toFixed(0) + ' %, bezahlt ' + (b0 - e.bar) / 100 + ' DM');
    if (Math.abs(z1 - 70) > 0.5) f.push('„Schaden −30 %“ gibt ' + z1.toFixed(1) + ' %'); if (!e.r) f.push('Reparieren geht nicht: ' + e.m); if (e.z !== 100) f.push('nach der Reparatur ' + e.z + ' %'); if (b0 - e.bar !== SOLL.rep_dm * 100) f.push('Reparatur kostet ' + (b0 - e.bar) / 100 + ' DM statt ' + SOLL.rep_dm);
    // Wand: stoss am Wagen des Motors → Kern; danach zurückgesetzt
    const w = await p.evaluate(() => { imAuto.stoss = 14; __schritt(1 / 30, 1); __schritt(1 / 30, 1); return { z: __schaden().SC.zustand_von(imAuto), st: imAuto.stoss }; });
    r.push('Wand 14 m/s: ' + w.z.toFixed(1) + ' %, stoss danach ' + w.st); if (Math.abs(100 - w.z - SOLL.k * 196) > 0.6) f.push('Wand: ' + w.z.toFixed(1) + ' %'); if (w.st) f.push('stoss nicht zurückgesetzt');
    // kaputt: der Wagen steht trotz Gas
    const kp = await p.evaluate(() => { const v = __schaden(); v.SC.treffe(imAuto, 40, true); const x0 = imAuto.x, z0 = imAuto.z; __taste.KeyW = 1; for (let s = 0; s < 60; s++) __schritt(1 / 30, 1); __taste.KeyW = 0; return { k: !!imAuto.kaputt, d: Math.hypot(imAuto.x - x0, imAuto.z - z0) }; });
    r.push('kaputt: ' + kp.k + ', fährt mit Gas ' + kp.d.toFixed(2) + ' m'); if (!kp.k) f.push('nicht kaputt'); if (kp.d > 0.05) f.push('kaputter Wagen fährt (' + kp.d.toFixed(2) + ' m)');
    await p.screenshot({ path: 'b7_welt_werkstatt.png' });
    const pl = await p.evaluate(() => { const K = window.K3, M = { K3: K, G3: K.Geld3, W3: K.Wirtschaft3, LW: K.Lieferwagen3, B3: K.Betriebe3, V3: K.Verkehr3, FU: { Fuss: K.Fuss }, L3: K.Leute3, N3: K.Npc3, M2: K.Npc23, P3: K.Polizei3, P2: K.Polizei2K3,
      OE: K.Oepnv3, MF: K.Mitfahren3, TX: K.Taxi3, SB: K.Strassenbahn3, WT: { Wagentypen: K.Wagentypen }, VL: K.Verkehrsleute3, PW: K.Polizeiwagen3, AK: K.Autoklau3, SC: K.Schaden3 }; const d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = JSON.parse(JSON.stringify(D[x]));
      return K.Schaden3.probelauf(K.Gesamt3, M, d); });
    const pn = nodeProbe(datei); r.push('Probelauf: Seite ' + pl.summe + ' (' + pl.zustand + ' %), Node ' + pn.summe + ' (' + pn.zustand + ' %)'); if (pl.summe !== pn.summe) f.push('Probelauf: Seite ≠ Node'); if (pl.zustand >= 100) f.push('Fall leer: Probelauf ohne Schaden');
  }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
  let erg; try { erg = await pruefe(datei); } catch (e) { erg = { f: ['Abbruch: ' + e.message], r: [] }; } const { f, r } = erg;
  console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B7): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B7): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B7 WELT: FEHLER ' + JSON.stringify(f) : 'B7 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
