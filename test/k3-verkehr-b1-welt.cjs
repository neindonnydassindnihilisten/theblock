// THE BLOCK – Ladetest „Befunde Verkehr“ B1 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 1, 27.11.2026, Auftrag 2026-11-27-1655-ausbau-b; Bauzettel docs/plan/bauzettel-verkehr-ab.md).
// Lädt die Datei, prüft, dass der berichtigte Verkehrskern darin steckt und der Sprungpunkt der Spur da ist, springt hin und rechnet über die Spielschleife des Motors (__schritt)
// vier echte Minuten, während sich die Figur einmal je Minute dreht. Gezählt wird mit eigener Sicht (wie k3sicht in Schulter-Sicht) und eigener Lage aus dem Netz der Datei:
// kein Auto der Blase erscheint oder verschwindet mit Nase, Mitte oder Heck im Blick. Gegenprobe: dieselbe Prüfung an der Gamedesign-Probe (alter Kern) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-verkehr-b1-welt.cjs [datei] [--gegenprobe]   → „B1 WELT: ok“ oder „B1 WELT: FEHLER …“
const { chromium } = require('playwright');
const SOLL = { sicht_nah: 60, sicht_fern: 240, kegel: 1.05, laenge: { arm: 4.1, normal: 4.4, gehoben: 4.7, chef: 4.9, arbeiter: 5.2, gross: 7.5, taxi: 4.6, zweirad: 2.1 }, lmax: 7.5,
  punkt: 'Test: Verkehr B – Autos erscheinen ganz außer Sicht (behoben)', gruppe: 'Neu zum Testen', sekunden: 240, erzeugt_min: 20 };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=8');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const hat = await p.evaluate(() => !!(window.__k3 && window.__k3()));
  if (!hat) f.push('kein Verkehr Karte 3 in der Datei (__k3 fehlt)');
  let r = null;
  if (hat) {
    const kern = await p.evaluate(() => { const { V } = __k3(); return { imBlick: typeof V.imBlick === 'function', teileBei: typeof V.teileBei === 'function', lmax: (window.K3.Verkehr3 || {}).LMAX }; });
    if (!kern.imBlick || !kern.teileBei) f.push('alter Verkehrskern in der Datei (imBlick/teileBei fehlen)');
    if (kern.lmax !== SOLL.lmax) f.push('größte Wagenlänge im Kern ' + kern.lmax + ' statt ' + SOLL.lmax);
    const ort = await p.evaluate(n => { const o = D.orte.find(q => q.n === n); return o ? { x: o.x, z: o.z, blick: o.blick, k: o.k, soll: (o.soll || '').length } : null; }, SOLL.punkt);
    if (!ort) f.push('Sprungpunkt fehlt: ' + SOLL.punkt); else if (ort.k !== SOLL.gruppe || ort.soll < 100) f.push('Sprungpunkt nicht in „' + SOLL.gruppe + '“ oder ohne Text');
    if (ort) {
      await p.addStyleTag({ content: '#hilfe,#dev{display:none}' });
      r = await p.evaluate(([o, S]) => {
        __sp.x = o.x; __sp.z = o.z; __sp.blick = __kam.gier = o.blick; __steht(null); __sp.y = 0; __kam.modus = 1;
        const { V, B, W, sprung } = __k3(); if (sprung) sprung();
        const KERN = new Set(['bus', 'tram', 'taxi', 'lieferwagen']), N = V.N;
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
          for (const a of V.autos) if (!bekannt.has(a.nr)) { bekannt.add(a.nr); if (KERN.has(a.typ)) continue; aus.erzeugt++; if (a.l !== S.laenge[a.klasse]) aus.laenge++;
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
  if (gegen) { console.log(f.length ? 'Gegenprobe (alter Kern): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (alter Kern): GRÜN – FEHLER, die Prüfung merkt den alten Kern nicht'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B1 WELT: FEHLER ' + JSON.stringify(f) : 'B1 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
