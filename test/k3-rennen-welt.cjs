// THE BLOCK – Ladetest „Straßenrennen bei Nacht“ B9 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0754-ausbau-b; Bauzettel docs/plan/bauzettel-rennen-ab.md).
// Lädt die Datei, prüft Kern, System, Knöpfe und Sprungpunkt. Am Treffpunkt: einsteigen, „Uhr auf 23 Uhr“, Geld, „Rennen starten“ → Countdown, Gegner fahren; der Wagen des Motors fährt die Strecke ab
// (gesetzt, 40 m/s) → gewonnen, +1 000 DM. Probelauf Seite = Node. Keine Fehler der Seite. Gegenprobe: eine Probe ohne B9 (Gamedesign-Probe) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-rennen-welt.cjs [datei] [--gegenprobe]   → „B9 WELT: ok“ oder „B9 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const SOLL = { ort: 'Test: Verkehr B – Straßenrennen (Treffpunkt, nachts)', gruppe: 'Neu zum Testen', knoepfe: ['Rennen starten', 'Rennen aufgeben', 'Probe: Uhr auf 23 Uhr', 'Probe: +1 000 DM schwarz', 'Zettel Rennen'], gewinn: 1000, einsatz: 500 };
function nodeProbe(datei) {
  const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DS = null;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DS = s.slice(i, j + 1); break; } } }
  const D = JSON.parse(DS), d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = D[x];
  const L = n => require(path.join(ROOT, 'src/k3', n + '.js'));
  const M = { K3: L('fundament'), G3: L('geld'), W3: L('wirtschaft'), LW: L('lieferwagen'), B3: L('betriebe'), V3: L('verkehr'), FU: L('fuss'), L3: L('leute'), N3: L('npc'), M2: L('npc2'), P3: L('polizei'), P2: L('polizei2'),
    OE: L('oepnv'), MF: L('mitfahren'), TX: L('taxi'), SB: L('strassenbahn'), WT: L('wagentypen'), VL: L('verkehrsleute'), PW: L('polizeiwagen'), AK: L('autoklau'), SC: L('schaden'), AH: L('autohaendler'), RN: L('rennen') };
  return M.RN.probelauf(L('gesamt'), M, d);
}
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(S => { const v = window.__rennen && window.__rennen(); const tx = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].map(x => x.textContent);
    return { probe: !!v, kern: !!(window.K3 && window.K3.Rennen3), system: !!(v && v.W.systeme.some(e => e.name === 'rennen' && e.stufe === 'folgen')), knoepfe: S.knoepfe.filter(n => tx.some(t => t.startsWith(n))).length }; }, SOLL);
  if (!k.kern) f.push('Kern Rennen fehlt'); if (!k.probe) f.push('Probe Rennen fehlt'); if (!k.system) f.push('kein System „rennen“ in „folgen“');
  if (k.knoepfe !== SOLL.knoepfe.length) f.push('Knöpfe fehlen (' + k.knoepfe + ' von ' + SOLL.knoepfe.length + ')');
  const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, SOLL.ort);
  if (!o) f.push('Sprungpunkt fehlt: ' + SOLL.ort); else if (!GR.gruppeOk(o.k) || o.soll < 100) f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text');
  const klick = n => p.evaluate(n => { const x = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(e => e.textContent.startsWith(n)); if (x) x.click(); return !!x; }, n);
  if (k.probe && o) {
    await p.evaluate(o => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 15; s++) __schritt(1 / 30, 1); imAuto = karren[0]; if (imAuto.fz) FZ.schalte(imAuto.fz, 1); for (let s = 0; s < 5; s++) __schritt(1 / 30, 1); }, o);
    await klick('Probe: Uhr auf 23 Uhr'); await klick('Probe: +1 000 DM schwarz');
    const b0 = await p.evaluate(() => { for (let s = 0; s < 20; s++) __schritt(1 / 30, 1); const B = __geld().g.stand('sp:bar'); return B.s + B.w; });
    await klick('Rennen starten');
    const st = await p.evaluate(() => { const v = __rennen(), RN = v.RN; const ph = RN.phase; const B = __geld().g.stand('sp:bar'); for (let s = 0; s < 100; s++) __schritt(1 / 30, 1); const ph2 = RN.phase;
      for (let s = 0; s < 150; s++) __schritt(1 / 30, 1); return { m: v.meldung(), ph, ph2, bar: B.s + B.w, gs: RN.gegner.map(g => g.s.toFixed(1)), n: RN.kurs ? RN.kurs.tore.length : 0, L: RN.kurs ? RN.kurs.laenge : 0, sz: RN.szene.size, fans: RN.fans.length }; });
    r.push('„Rennen starten“: ' + st.m + ' · Phase ' + st.ph + ' → ' + st.ph2 + ' · nach 8 s Gegner bei ' + st.gs.join(' / ') + ' m · ' + st.n + ' Tore, ' + st.fans + ' Fans · Einsatz ' + (b0 - st.bar) / 100 + ' DM');
    if (st.ph !== 'count' || st.ph2 !== 'fahrt') f.push('Phasen ' + st.ph + ' → ' + st.ph2); if (!st.gs.length || st.gs.some(x => +x <= 0)) f.push('Gegner fahren nicht'); if (b0 - st.bar !== SOLL.einsatz * 100) f.push('Einsatz ' + (b0 - st.bar) / 100 + ' DM');
    // der Wagen des Motors fährt die Strecke ab (gesetzt), 40 m/s
    const e = await p.evaluate(() => { const v = __rennen(), RN = v.RN, K = RN.kurs, c = imAuto; let s = 0; const B0 = __geld().g.stand('sp:bar'), b0 = B0.s + B0.w;
      for (let i = 0; i < 30 * 120 && RN.phase; i++) { s += 40 / 30; const q = RN.bei(K.weg, s), q2 = RN.bei(K.weg, s + 1); c.x = q.x; c.z = q.y; c.b = Math.atan2(q2.y - q.y, q2.x - q.x) + Math.PI / 2; c.v = 0; if (c.fz) { FZ.setze(c.fz, c.x, c.z, c.b); c.fz.vx = 0; c.fz.vy = 0; } c.zustand = 100; c.kaputt = false; __schritt(1 / 30, 1); }
      const B = __geld().g.stand('sp:bar'); return { E: RN.ergebnis, m: v.meldung(), dm: (B.s + B.w - b0) / 100, gesperrt: V3gesperrt() };
      function V3gesperrt() { return v.V.gesperrt ? v.V.gesperrt.size : 0; } });
    r.push('abgefahren: ' + e.m + ' · ' + JSON.stringify(e.E) + ' · Bargeld +' + e.dm + ' DM · Sperre danach ' + e.gesperrt);
    if (!e.E || !e.E.gewonnen || e.E.grund !== 'ziel') f.push('nicht gewonnen: ' + JSON.stringify(e.E)); if (e.dm !== SOLL.gewinn) f.push('Gewinn ' + e.dm + ' DM'); if (e.gesperrt) f.push('Sperre bleibt');
    await p.screenshot({ path: 'b9_welt_rennen.png' });
    const pl = await p.evaluate(() => { const K = window.K3, M = { K3: K, G3: K.Geld3, W3: K.Wirtschaft3, LW: K.Lieferwagen3, B3: K.Betriebe3, V3: K.Verkehr3, FU: { Fuss: K.Fuss }, L3: K.Leute3, N3: K.Npc3, M2: K.Npc23, P3: K.Polizei3, P2: K.Polizei2K3,
      OE: K.Oepnv3, MF: K.Mitfahren3, TX: K.Taxi3, SB: K.Strassenbahn3, WT: { Wagentypen: K.Wagentypen }, VL: K.Verkehrsleute3, PW: K.Polizeiwagen3, AK: K.Autoklau3, SC: K.Schaden3, AH: K.Autohaendler3, RN: K.Rennen3 }; const d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = JSON.parse(JSON.stringify(D[x]));
      return K.Rennen3.probelauf(K.Gesamt3, M, d); });
    const pn = nodeProbe(datei); r.push('Probelauf: Seite ' + pl.summe + ' (' + pl.laenge + ' m, Gegner ' + pl.gegner + '), Node ' + pn.summe + ' (' + pn.laenge + ' m, Gegner ' + pn.gegner + ')'); if (pl.summe !== pn.summe) f.push('Probelauf: Seite ≠ Node'); if (!pl.ok) f.push('Fall leer: Probelauf ohne Rennen');
  }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
  let erg; try { erg = await pruefe(datei); } catch (e) { erg = { f: ['Abbruch: ' + e.message], r: [] }; } const { f, r } = erg;
  console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B9): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B9): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B9 WELT: FEHLER ' + JSON.stringify(f) : 'B9 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
