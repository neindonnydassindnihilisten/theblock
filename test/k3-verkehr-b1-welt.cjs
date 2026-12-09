// THE BLOCK – Ladetest „Befunde Verkehr“ B1 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 1, 27.11.2026, Auftrag 2026-11-27-1655-ausbau-b; Bauzettel docs/plan/bauzettel-verkehr-ab.md).
// Lädt die Datei, prüft, dass der berichtigte Verkehrskern darin steckt und der Sprungpunkt der Spur da ist, springt hin und rechnet über die Spielschleife des Motors (__schritt)
// vier echte Minuten, während sich die Figur einmal je Minute dreht. Gezählt wird mit eigener Sicht (wie k3sicht in Schulter-Sicht) und eigener Lage aus dem Netz der Datei:
// kein Auto der Blase erscheint oder verschwindet mit Nase, Mitte oder Heck im Blick. Gegenprobe: dieselbe Prüfung an der Gamedesign-Probe (alter Kern) muss rot sein.
// Fassung 2 (Lauf 4, 28.11.2026, Auftrag 2026-11-28-1335-ausbau-b): dazu die Sprungpunkte von B1b, B1c, B1d. Der Kern in der Datei muss die Berichtigungen von B1b–B1d tragen
// (Nachlauf der Bögen, konflikt13, parkverbot). An den beiden Bus-Stellen rechnet der Test über __schritt, bis ein Bus der Linie durch den Bogen der Stelle gefahren ist (höchstens
// SOLL.bus_s Sekunden; keiner = „Fall leer“, rot), zählt Zusammenstöße und ob ein Bus als „hängt“ (Regel 18) entfernt wurde. Am Parkverbot: der Platz steht in der Sperre des Kerns,
// und während des Laufs belegt ihn kein geparkter Wagen, während Plätze daneben belegt sind (sonst „Fall leer“).
// Fassung 3 (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b): zweiter B1c-Punkt (Paar 198/193 mit echtem Konflikt), B1d an der Sammelstraße (B416), keine Kern-Marken im Parkverbot.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-verkehr-b1-welt.cjs [datei] [--gegenprobe]   → „B1 WELT: ok“ oder „B1 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const SOLL = { sicht_nah: 60, sicht_fern: 240, kegel: 1.05, laenge: { arm: 4.1, normal: 4.4, gehoben: 4.7, chef: 4.9, arbeiter: 5.2, gross: 7.5, taxi: 4.6, zweirad: 2.1 }, lmax: 7.5,
  punkt: 'Test: Verkehr B – Autos erscheinen ganz außer Sicht (behoben)', gruppe: 'Neu zum Testen', sekunden: 240, erzeugt_min: 20,
  // Fassung 2: Namen der neuen Sprungpunkte (welt3.py, AUSBAU-B), Bogen der Stelle aus dem Text des Punkts, Platz am Knick; Bus alle 2 echten Minuten → höchstens 6 Minuten warten
  b1b: 'Test: Verkehr B – Bus biegt ab, Gegenverkehr wartet aufs Heck (behoben)', b1c: 'Test: Verkehr B – Bus an der Ampel neben dem Nachbarbogen (behoben)',
  b1d: 'Test: Verkehr B – Parkverbot am Knick, Lkw streift nicht (behoben)', platz: 'B416', bus_s: 360, park_s: 60,
  // Fassung 3 (Lauf 5, 28.11.2026, B1e; Befunde 17, 18): zweiter Punkt zu B1c an einem Paar, an dem sich Bus und Rechtsabbieger wirklich berühren (der Kern muss dort einen Konflikt rechnen);
  // B1d jetzt an einer Sammelstraße; im Parkverbot steht auch kein Taxi und kein Lieferwagen (Marken 'taxi', 'taxistand', 'liefer')
  b1c2: 'Test: Verkehr B – Bus und Rechtsabbieger nebeneinander, wer länger wartet, fährt (behoben)', paar: [198, 193], kern_marken: ['taxi', 'taxistand', 'liefer'] };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=8');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const hat = await p.evaluate(() => !!(window.__k3 && window.__k3()));
  if (!hat) f.push('kein Verkehr Karte 3 in der Datei (__k3 fehlt)');
  let r = null;
  if (hat) {
    const kern = await p.evaluate(() => { const { V } = __k3(); return { imBlick: typeof V.imBlick === 'function', teileBei: typeof V.imBlickBei === 'function' && typeof V.imBlickKasten === 'function', lmax: ((window.K3.Verkehr3 || {}).LAENGE || {}).gross }; });
    // Fassung 2: seit B1a Fassung 2 heißen die Fragen imBlickBei/imBlickKasten (Umriss), LMAX fällt weg (Klasse vor der Sichtfrage) – geprüft wird die größte Länge der Tabelle
    if (!kern.imBlick || !kern.teileBei) f.push('alter Verkehrskern in der Datei (imBlick/imBlickBei/imBlickKasten fehlen)');
    if (kern.lmax !== SOLL.lmax) f.push('größte Wagenlänge im Kern ' + kern.lmax + ' statt ' + SOLL.lmax);
    const ort = await p.evaluate(n => { const o = D.orte.find(q => q.n === n); return o ? { x: o.x, z: o.z, blick: o.blick, k: o.k, soll: (o.soll || '').length } : null; }, SOLL.punkt);
    if (!ort) f.push('Sprungpunkt fehlt: ' + SOLL.punkt); else if (!GR.gruppeOk(ort.k) || ort.soll < 100) f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text');
    if (ort) {
      await p.addStyleTag({ content: '#hilfe,#dev{display:none}' });
      r = await p.evaluate(([o, S]) => {
        __sp.x = o.x; __sp.z = o.z; __sp.blick = __kam.gier = o.blick; __steht(null); __sp.y = 0; __kam.modus = 1;
        const { V, B, W, sprung } = __k3(); if (sprung) sprung();
        // AUSBAU-B (Lauf 7): Polizeiwagen (B5) sind Wagen eines Kerns; Länge mit Wagentypen (B2) aus dem Modell (D.k3typ), sonst aus der Tabelle – vorher rot seit B2 (66 Wagen „außerhalb der Tabelle“, auch am Stand fc6f61a)
        const KERN = new Set(['bus', 'tram', 'taxi', 'lieferwagen', 'polizei']), N = V.N, MODELL = new Map(((typeof D !== 'undefined' && D.k3typ && D.k3typ.fahrzeuge) || []).map(x => [x.id, x.laenge_m]));
        const sicht = (q, s) => { const dx = q.x - s.x, dy = q.y - s.y, d = Math.hypot(dx, dy); if (d < S.sicht_nah) return true; if (d > S.sicht_fern) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < S.kegel; };
        const linie = id => { if (id[0] === 'B') return N.boegen[+id.slice(1)].p; const [r, i] = id.slice(1).split('_').map(Number); return N.richtungen[r].spuren.find(s => s.i === i).p; };
        const punkt = (P, d) => { if (d < 0) { const a = P[0], b = P[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: a[0] + (b[0] - a[0]) / l * d, y: a[1] + (b[1] - a[1]) / l * d }; }
          let s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s + l >= d || i === P.length - 1) { const t = l > 1e-9 ? Math.min(1, (d - s) / l) : 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }; } s += l; } return { x: P[0][0], y: P[0][1] }; };
        const blick = a => { const P = linie(a.seg), l = S.laenge[a.klasse] || a.l, n = punkt(P, a.d), h = punkt(P, a.d - l); if (a.quer) { const k = a.quer.t / 1.5; n.x += a.quer.dx * k; n.y += a.quer.dy * k; h.x += a.quer.dx * k; h.y += a.quer.dy * k; }
          return [n, { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2 }, h].some(q => sicht(q, W.spieler)); };
        const z0 = { e: B.z.im_bild_erzeugt, s: V.z.zusammenstoss }, bekannt = new Set(V.autos.map(a => a.nr)), aus = { neu: [], weg: [], erzeugt: 0, entfernt: 0, laenge: 0 };
        const n = S.sekunden * 30, dreh = 2 * Math.PI / (60 * 30);
        for (let k = 0; k < n; k++) {
          __sp.blick += dreh; __kam.gier = __sp.blick;
          const vor = new Map(V.autos.filter(a => !KERN.has(a.typ)).map(a => [a, null]));
          __schritt(1 / 30, 1);
          // „vorher“ mit dem Blick dieser Runde bewerten: der Motor setzt W.spieler am Anfang von __schritt; stehende und ferne Wagen haben sich in der Runde nicht bewegt
          const da = new Set(V.autos);
          for (const a of vor.keys()) if (!da.has(a) && !V.geparkt.has(a.nr) && !a.amRand) { aus.entfernt++; if (blick(a)) aus.weg.push(a.klasse + ' ' + Math.round(Math.hypot(V.lage(a).x - W.spieler.x, V.lage(a).y - W.spieler.y)) + ' m'); }
          for (const a of V.autos) if (!bekannt.has(a.nr)) { bekannt.add(a.nr); if (KERN.has(a.typ)) continue; aus.erzeugt++; if (a.l !== (a.modell && MODELL.has(a.modell) ? MODELL.get(a.modell) : S.laenge[a.klasse])) aus.laenge++;
            if (blick(a)) aus.neu.push(a.klasse + ' ' + Math.round(Math.hypot(V.lage(a).x - W.spieler.x, V.lage(a).y - W.spieler.y)) + ' m'); }
        }
        return Object.assign(aus, { zaehler: B.z.im_bild_erzeugt - z0.e, stoss: V.z.zusammenstoss - z0.s, autos: V.autos.length, runde: W.runde, uhr: W.uhr.text() });
      }, [ort, SOLL]);
      if (r.neu.length) f.push(r.neu.length + ' Wagen im Blick erschienen: ' + r.neu.slice(0, 4).join('; '));
      if (r.weg.length) f.push(r.weg.length + ' Wagen im Blick verschwunden: ' + r.weg.slice(0, 4).join('; '));
      if (r.erzeugt < SOLL.erzeugt_min) f.push('Fall leer: nur ' + r.erzeugt + ' Wagen erzeugt');
      if (r.zaehler) f.push('Zähler der Blase „im Bild erzeugt“ ' + r.zaehler);
      if (r.stoss) f.push(r.stoss + ' Zusammenstöße');
      if (r.laenge) f.push(r.laenge + ' Wagen mit einer Länge außerhalb der Tabelle des Tests');
      await p.screenshot({ path: 'b1_welt.png' });
      // ---------- Fassung 2: B1b–B1d ----------
      const k2 = await p.evaluate(() => { const { V } = __k3(); return { nachlauf: typeof V.heckIm === 'function', k13: typeof V.konflikt13 === 'function', pv: typeof V.parkverbot === 'function', sprung: typeof sprung === 'function' }; });
      if (!k2.nachlauf || !k2.k13 || !k2.pv) f.push('Kern in der Datei ohne B1b–B1d (heckIm/konflikt13/parkverbot fehlen)');
      if (!k2.sprung) f.push('Motor ohne sprung()');
      r.weitere = [];
      for (const [nm, art] of [[SOLL.b1b, 'bus'], [SOLL.b1c, 'bus'], [SOLL.b1c2, 'bus'], [SOLL.b1d, 'park']]) {
        const o2 = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, n, k: D.orte[i].k, soll: D.orte[i].soll || '' }; }, nm);
        if (!o2) { f.push('Sprungpunkt fehlt: ' + nm); continue; }
        if (!GR.gruppeOk(o2.k) || o2.soll.length < 100) { f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + nm); continue; }
        if (!k2.sprung || !k2.k13) continue;
        const bogen = art === 'bus' ? +((/Bogen (\d+)/.exec(o2.soll) || [])[1]) : null;
        if (art === 'bus' && !(bogen >= 0)) { f.push('Text ohne Bogen: ' + nm); continue; }
        const e = await p.evaluate(([o, S, art, bogen]) => {
          sprung(o.i); __kam.modus = 1;
          const { V, W } = __k3(); const z0 = V.z.zusammenstoss, raus = []; let durch = 0, belegtDa = 0, nachbarn = 0, fremd = 0; const gesehen = new Set();
          const ent = V.entferne; V.entferne = function (a, g, si) { if (a.typ === 'bus' && g === 'entfernt_haengt') raus.push(a.nr); return ent.call(this, a, g, si); };
          const n = (art === 'bus' ? S.bus_s : S.park_s) * 30, P = art === 'park' ? V.N.parken.find(q => q.id === S.platz) : null;
          const verbot = art === 'park' && !!P && V.parkverbot().has(S.platz);
          for (let k = 0; k < n; k++) {
            __schritt(1 / 30, 1);
            if (art === 'bus') { for (const a of V.autos) if (a.typ === 'bus' && a.seg === 'B' + bogen && !gesehen.has(a.nr)) { gesehen.add(a.nr); durch++; } if (durch && k % 30 === 0 && raus.length === 0 && [...V.autos].every(a => !(a.typ === 'bus' && gesehen.has(a.nr) && a.seg === 'B' + bogen))) break; }
            else if (k % 30 === 0) { if (V.belegt.get(S.platz) === 'fest') belegtDa++;
              nachbarn = V.N.parken.filter(q => q.richtung === P.richtung && q.id !== S.platz && !V.parkverbot().has(q.id) && V.belegt.get(q.id) === 'fest').length;
              fremd = V.N.parken.filter(q => V.parkverbot().has(q.id) && (V.belegt.get(q.id) === 'fest' || S.kern_marken.includes(V.belegt.get(q.id)))).length; }
          }
          V.entferne = ent;
          const paar = art === 'bus' && o.n === S.b1c2 ? !!V.konflikt13(S.paar[0], 12, S.paar[1], 4.4) : null;
          return { paar, durch, raus: raus.length, stoss: V.z.zusammenstoss - z0, verbot, belegtDa, nachbarn, fremd, uhr: W.uhr.text() };
        }, [o2, SOLL, art, bogen]);
        r.weitere.push(nm.replace(/^Test: Verkehr B – /, '') + ': ' + JSON.stringify(e));
        if (e.stoss) f.push(nm + ': ' + e.stoss + ' Zusammenstöße');
        if (e.paar === false) f.push(nm + ': der Kern rechnet am Paar ' + SOLL.paar.join('/') + ' keinen Konflikt (Stelle passt nicht mehr)');
        if (art === 'bus') { if (!e.durch) f.push('Fall leer: kein Bus durch Bogen ' + bogen + ' in ' + SOLL.bus_s + ' s (' + nm + ')'); if (e.raus) f.push(nm + ': ' + e.raus + ' Busse als „hängt“ entfernt'); }
        else { if (!e.verbot) f.push('Platz ' + SOLL.platz + ' nicht im Parkverbot des Kerns'); if (e.belegtDa) f.push('Platz ' + SOLL.platz + ' trotz Parkverbot belegt'); if (e.fremd) f.push(e.fremd + ' Plätze im Parkverbot belegt');
          if (!e.nachbarn) f.push('Fall leer: kein Platz derselben Straße belegt'); }
        await p.screenshot({ path: 'b1_welt_' + art + (bogen || '') + '.png' });
      }
    }
  }
  await b.close();
  return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3-probe-b.html';
  const { f, r } = await pruefe(datei);
  console.log('Datei: ' + datei.split('/').pop());
  if (r) console.log('Am Sprungpunkt ' + SOLL.sekunden + ' s gerechnet (Runde ' + r.runde + ', Uhr ' + r.uhr + '): ' + r.erzeugt + ' Wagen der Blase erzeugt, ' + r.entfernt + ' entfernt, im Blick erschienen ' + r.neu.length + ', verschwunden ' + r.weg.length + ', Zusammenstöße ' + r.stoss + ', Autos jetzt ' + r.autos);
  if (r && r.weitere) for (const w of r.weitere) console.log('  ' + w);
  if (gegen) { console.log(f.length ? 'Gegenprobe (alter Kern): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (alter Kern): GRÜN – FEHLER, die Prüfung merkt den alten Kern nicht'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B1 WELT: FEHLER ' + JSON.stringify(f) : 'B1 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
