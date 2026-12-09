// THE BLOCK – Ladetest „Verkehrsdynamik“ B3 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-dynamik-ab.md).
// Lädt die Datei, prüft Probe-Knöpfe und Sprungpunkte, springt an den Bus-Halt und lässt dort über die Spielschleife des Motors (__schritt) Autos eine Panne haben, bis eines vorbeigefahren ist
// (Zähler des Kerns V.z.vorbei, dazu eigene Sicht: ein Wagen derselben Spur ist am Stehenden vorbei); dann am Ampel-Übergang ein Einsatzwagen, bis Wagen vor ihm rechts ran fahren. Keine Zusammenstöße,
// keine Fehler der Seite. Gegenprobe: die Gamedesign-Probe (ohne B3) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-dynamik-welt.cjs [datei] [--gegenprobe]   → „B3 WELT: ok“ oder „B3 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const SOLL = { halt: 'Test: Verkehr B – Autos fahren am haltenden Bus vorbei', stau: 'Test: Verkehr B – Stau an der Ampel löst sich, Einsatzwagen', gruppe: 'Neu zum Testen',
  versuche: 8, panne_s: 40, einsatz_s: 45, quer_min: 2.0, v_max: 20 / 3.6 + 0.3 };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(() => ({ probe: !!(window.__dynamik && window.__dynamik()), kern: !!(window.__k3 && __k3().V && typeof __k3().V.vorbeiSchritt === 'function') }));
  if (!k.probe) f.push('Probe Verkehrsdynamik (Knöpfe) fehlt'); if (!k.kern) f.push('der Verkehr des Motors hat kein Vorbeifahren (Kern B3 fehlt)');
  const ort = async n => { const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, n);
    if (!o) f.push('Sprungpunkt fehlt: ' + n); else if (!GR.gruppeOk(o.k) || o.soll < 100) { f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + n); return null; } return o; };
  const oh = await ort(SOLL.halt), os_ = await ort(SOLL.stau);
  if (k.probe && k.kern && oh) {
    // Fassung 2 (Befund 20 des zweiten Prüfers B3): die Panne steht auf der Spur des Halts (aus dem Text des Sprungpunkts), wer vorbeifährt, liegt dabei mindestens 2 m seitlich und fährt höchstens 20 km/h;
    // nebenbei gezählt: Vorbeifahrten an einem Bus
    const e = await p.evaluate(([o, S]) => { sprung(o.i); __kam.modus = 1; const { V } = __k3(), Y = __dynamik(), z0 = V.z.zusammenstoss, g0 = V.z.streift_geparkt || 0, a0 = V.z.auffahren, v0 = V.z.vorbei || 0;
      const hid = (/Halt (\S+) der/.exec(D.orte[o.i].soll) || [])[1], h = D.k3oe.linien.flatMap(l => l.halte).find(q => q.id === hid); if (!h) return { fehlt: 'Halt im Text nicht gefunden' };
      const sid = 'S' + h.r + '_' + (h.spur || 0), sg = V.seg.get(sid); let eigen = 0, pannen = 0, quer = Infinity, vmax = 0, bus = 0; const busse = new Set(), benutzt = new Set();   // jede Panne an einem anderen Wagen (vorher wurde derselbe immer wieder angehalten, ein Bus dahinter fährt nie vorbei)
      const seiten = a => { const k = V.kasten(a), L = sg.L.l, q = V.lage(Object.assign({}, a, { platz: null, links: 0, vorbei: null, quer: null })); return Math.hypot(k.x - q.x + (a.l / 2) * k.ax[0], k.y - q.y + (a.l / 2) * k.ax[1]); };
      for (let s = 0; s < 20 * 30; s++) __schritt(1 / 30, 1);
      for (let n = 0; n < S.versuche * 3 && !eigen; n++) {
        const x = sg.autos.filter(a => !a.typ && !benutzt.has(a.nr) && a.d > 30 && a.d < sg.L.l - 40).sort((p_, q_) => q_.d - p_.d)[0];
        if (!x) { for (let s = 0; s < 5 * 30; s++) { __schritt(1 / 30, 1); for (const a of V.autos) if (a.vorbei && a.vorbei.x && a.vorbei.x.typ === 'bus') busse.add(a.nr); } continue; }
        Y.panne(x); benutzt.add(x.nr); pannen++; const hinter = new Set(sg.autos.filter(a => a.d < x.d).map(a => a.nr));
        for (let s = 0; s < S.panne_s * 30 && !eigen; s++) { __schritt(1 / 30, 1); for (const a of V.autos) if (a.vorbei && a.vorbei.x && a.vorbei.x.typ === 'bus') busse.add(a.nr); if (s % 3) continue;
          for (const a of sg.autos) { if (a !== x && a.d < x.d - x.l && !a.vorbei) hinter.add(a.nr); if (!hinter.has(a.nr) || a === x) continue; if (a.d > x.d - x.l && a.d - a.l < x.d) { quer = Math.min(quer, seiten(a)); vmax = Math.max(vmax, a.v); } if (a.d - a.l > x.d + 0.5) eigen++; } } }
      Y.R.panne = null; return { pannen, vorbei: (V.z.vorbei || 0) - v0, eigen, quer, vmax, bus: busse.size, stoss: V.z.zusammenstoss - z0, streif: (V.z.streift_geparkt || 0) - g0, auf: V.z.auffahren - a0, sid }; }, [oh, SOLL]);
    if (e.fehlt) f.push('Bus-Halt: ' + e.fehlt); else {
      r.push('Bus-Halt (' + e.sid + '): ' + e.pannen + ' Pannen, vorbeigefahren (Kern) ' + e.vorbei + ', eigene Sicht ' + e.eigen + ', neben der Panne seitlich mindestens ' + (e.quer === Infinity ? '–' : e.quer.toFixed(2)) + ' m, höchstens ' + (e.vmax * 3.6).toFixed(0) + ' km/h; an einem Bus vorbei ' + e.bus + '; Zusammenstöße ' + e.stoss + ', gestreift ' + e.streif + ', Auffahren ' + e.auf);
      if (!e.pannen) f.push('Fall leer: kein Auto auf der Spur des Halts für eine Panne'); else if (!e.eigen) f.push('an der Panne auf der Spur des Halts fuhr in ' + e.pannen + ' Versuchen keiner vorbei');
      if (e.eigen && e.quer < SOLL.quer_min) f.push('Bus-Halt: neben der Panne nur ' + e.quer.toFixed(2) + ' m seitlich'); if (e.vmax > SOLL.v_max) f.push('Bus-Halt: neben der Panne ' + (e.vmax * 3.6).toFixed(0) + ' km/h');
      if (e.stoss || e.streif || e.auf) f.push('Bus-Halt: Zusammenstöße ' + e.stoss + ', gestreift ' + e.streif + ', Auffahren ' + e.auf); }
    await p.screenshot({ path: 'b3_welt_halt.png' }); }
  if (k.probe && k.kern && os_) {
    // Fassung 2 (Befund 21): dazu eigene Rechnung des Vorrangs (keine neue Freigabe auf einem feindlichen Bogen, solange der Einsatzwagen bis 50 m vor seiner Linie ist), Pulk an der Ampel gezählt,
    // gestreifte Geparkte und Auffahren
    const e = await p.evaluate(([o, S]) => { sprung(o.i); __kam.modus = 1; const { V } = __k3(), Y = __dynamik(), z0 = V.z.zusammenstoss, g0 = V.z.streift_geparkt || 0, a0 = V.z.auffahren; let platz = 0, einsaetze = 0, vorrang = 0, pulk = 0;
      const fr = new Map(), feind = (b, j) => (V.N.boegen[b].feinde || []).some(q => q[0] === j), dbg = []; const m0 = V.o.melde;
      V.o.melde = (art, a, f_) => { if (art === 'auffahren' && dbg.length < 8) { const w_ = V.autos.find(y => y.nr === f_.wer); dbg.push(a.nr + ' ' + a.seg + '@' + a.d.toFixed(1) + ' v' + a.v.toFixed(1) + ' gap ' + f_.gap.toFixed(2) + ' vor ' + (w_ ? w_.nr + ' ' + w_.seg + '@' + w_.d.toFixed(1) + ' v' + w_.v.toFixed(1) + (w_.einsatz ? ' E' : '') + (w_.platz ? ' P' : '') + (w_ === Y.R.panne ? ' PANNE' : '') : f_.wer) + (a.einsatz ? ' a=E' : '') + (a.platz ? ' a=P' : '')); } if (m0) return m0(art, a, f_); };
      const schritt = x => { __schritt(1 / 30, 1);
        for (const q of V.autos) { const vor = fr.get(q.nr) ?? null; if (q.frei !== null && vor === null) {
            if (x && V.autos.includes(x) && q !== x) { const sx = V.seg.get(x.seg); if (sx.art === 'spur' && x.weg.length && sx.L.l - x.d < 50 && feind(x.weg[0], q.frei)) vorrang++; }
            const vm = V.autos.find(y => y !== q && y.v > 2 && y.her && ((y.her[0] === q.seg && y.seg === 'B' + q.frei) || (y.her[0] === 'B' + q.frei && y.d < 10))); if (vm) pulk++; }
          fr.set(q.nr, q.frei); } };
      for (let s = 0; s < 20 * 30; s++) schritt(null);
      for (let n = 0; n < S.versuche && !platz; n++) { const x = Y.einsatz(); if (!x) { for (let s = 0; s < 5 * 30; s++) schritt(null); continue; } einsaetze++;
        for (let s = 0; s < S.einsatz_s * 30 && !platz; s++) { schritt(x); platz = Math.max(platz, V.autos.filter(a => a.platz && a.platz.wegen === x).length); } x.einsatz = false; }
      for (let s = 0; s < 60 * 30; s++) schritt(null);
      V.o.melde = m0; return { dbg, einsaetze, platz, vorrang, pulk, stoss: V.z.zusammenstoss - z0, streif: (V.z.streift_geparkt || 0) - g0, auf: V.z.auffahren - a0, rot: V.z.einsatz_rot || 0 }; }, [os_, SOLL]);
    r.push('Ampel: ' + e.einsaetze + ' Einsatzwagen, rechts ran ' + e.platz + ' Wagen, Einsatz bei Rot ' + e.rot + ', neue Freigaben gegen ihn ' + e.vorrang + ', Folger im Pulk ' + e.pulk + '; Zusammenstöße ' + e.stoss + ', gestreift ' + e.streif + ', Auffahren ' + e.auf);
    if (!e.einsaetze) f.push('Fall leer: kein Auto hinter dir für den Einsatzwagen'); else if (!e.platz) f.push('vor dem Einsatzwagen fuhr in ' + e.einsaetze + ' Versuchen keiner rechts ran');
    if (e.vorrang) f.push('Ampel: ' + e.vorrang + ' neue Freigaben auf feindlichen Bögen, während der Einsatzwagen kam'); if (!e.pulk) f.push('Fall leer: an der Ampel nie ein Folger im Pulk');
    if (e.stoss || e.streif || e.auf) f.push('Ampel: Zusammenstöße ' + e.stoss + ', gestreift ' + e.streif + ', Auffahren ' + e.auf);
    if (e.auf) r.push('  Auffahren: ' + e.dbg.join(' · '));
    await p.screenshot({ path: 'b3_welt_ampel.png' }); }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3-probe-b.html';
  const { f, r } = await pruefe(datei); console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B3): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B3): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B3 WELT: FEHLER ' + JSON.stringify(f) : 'B3 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
