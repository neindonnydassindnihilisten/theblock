// THE BLOCK – Ladetest der Vorführung in der Probe-Spieldatei (27.11.2026, Auftrag 2026-11-27-1113-vorfuehrung; Bauzettel docs/plan/bauzettel-vorfuehrung-gd.md).
// Vor der Vorführung geschrieben (Regel 14, F27): ohne Vorführung meldet der Test „Vorführung fehlt“ (Ausgangswert).
// Prüft: lädt ohne Fehler; Gruppe „Vorführung“ ganz oben im Entwickler-Menü; jede Station nennt Titel und Texte; jeder Sprungpunkt und jeder Knopf, den eine Station benutzt,
// ist in der Seite; dann wird jede Station über die Spielschleife (__schritt) durchgespielt und an den Zählern der Kerne gemessen, ob das Gezeigte wirklich geschah
// (eigene Tabelle SOLL unten, F66 – nicht die Ansage der Vorführung). Eine Station ohne Wirkung ist rot, „Fall leer“ wird so genannt (F69).
// Gegenprobe (in derselben Seite): eine Station mit falschem Knopf und eine mit falschem Sprungpunkt müssen rot werden; gegen die Hauptspieldatei: „Vorführung fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-vorfuehrung-welt.cjs [datei] [--nur <id,id>]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv.slice(2), NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, datei = A_.find(a => a.endsWith('.html')) || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
// Sollwirkung je Station: [Zähler, mindestens] – Zähler als Pfad im Messobjekt (siehe mess() in der Seite); Pfennig für Geld
const SOLL = {
  geld_anzeige: [['bar_w', 50000], ['bar_s', 50000], ['konto', 30000]],
  geld_fremd: [['konto', 39600, 'genau'], ['bar_s', 10000]],          // +500 DM aufs Konto, 100 DM abheben an der fremden Bank: Konto −104 DM (4 DM Gebühr)
  geld_versteck: [['versteck', 50000], ['bar_nach', 0, 'genau']],
  wirtschaft: [['Wi.bestellt', 1], ['laden_beliefert', 1]],          // dieser Laden: Lieferung offen oder alle Waren wieder da (zweiter Prüfer 3.2)
  lieferung: [['Lw.erschienen', 1]],
  ueberfall: [['Be.ueberfaelle', 1], ['bar_w', 1]],
  schutzgeld: [['Be.schutz_pf', 25000]],
  betrieb: [['Be.gekauft', 1], ['Be.gewaschen_pf', 1]],
  pleite: [['Be.pleiten', 1]],
  streit: [['N.reaktionen', 3], ['N.je_arten', 2]],          // mindestens zwei verschiedene Reaktionen (nicht nur schauen)
  gefahr: [['N.panik', 1]],
  ausweichen: null,          // nicht gemessen: du fährst selbst
  leute2: [['N2.angesprochen', 1], ['N2.bedroht', 1], ['N2.bestochen+abgelehnt', 1]],
  benannte: [['N2.erschienen', 1]],
  melden: [['P.melder', 1]],
  aufhalten: [['P.aufgegeben', 1]],          // aufgegeben durch Aufhalten, nicht durch das Bedrohen danach
  streife: [['P.fahndungen', 1], ['einsatz', 1]],
  kleidung: [['Q.kleidung', 1], ['passt_nach', 0, 'genau']],
  unterschlupf: [['Q.rein', 1], ['stufe_nach', 0, 'genau'], ['Q.festnahmen', 0, 'genau'], ['Q.verbrannt', 0, 'genau']],
  lackierer: [['Q.lackiert', 1], ['passt_nach', 0, 'genau']],
  uniform: [['Q.uniform', 1], ['Q.enttarnt', 1], ['P.fahndungen', 1], ['Q.festnahmen', 0, 'genau']],
  festnahme: [['Q.festnahmen', 1], ['Q.kautionen', 1], ['waffen', 0, 'genau']],
  bus: [['MB.fahrten', 1], ['MB.abschnitte', 1], ['im_bus', 0, 'genau']],          // mitgefahren (mindestens ein Abschnitt) und ausgestiegen          // angekommen: im Verkehr an einen Halt gefahren (am_halt zählt nur stehend Eingesetzte)
  vorspulen: [['MB.vorgespult', 1], ['MB.strafen', 1]],
  taxi_stand: [['TX.fahrten', 1], ['TX.vorgespult', 1]],
  taxi_ruf: [['TX.gekommen', 1]],
  taxi_wink: [['TX.gewunken', 1]],
  bahn: [['MT.vorgespult', 1]],
  gleiswechsel: [['S.wechsel', 1]],
  messwerte: [['messen_an', 1]],
  spurwechsel: null          // nicht gemessen: Verhalten außer Sicht, geprüft in k3-gesamt G12/P10
};
// eigene Messung in der Seite (nicht die Ansage der Vorführung): Zähler z aller Kerne, Geld-Töpfe des Spielers, Fahndung, Einheiten, Messen
const MESS = () => { const T = window.__gesamt().T, G = T.G, z = {};
  for (const [k, o] of Object.entries({ Be: T.Be, N: T.N, N2: T.N2, P: T.P, Q: T.Q, O: T.O, MB: T.MB, TX: T.TX, MT: T.MT, S: T.S, Wi: T.Wi, Lw: T.Lw, G: T.G })) if (o && o.z) for (const [a, v] of Object.entries(o.z)) if (typeof v === 'number') z[k + '.' + a] = v;
  const bar = G.stand('sp:bar'), ko = G.stand('sp:konto'); z.bar_w = bar.w; z.bar_s = bar.s; z.bar_nach = bar.s + bar.w; z.konto = ko.s; let vs = 0; for (const t of G.toepfe()) if (t.id.startsWith('sp:versteck')) vs += t.s + t.w; z.versteck = vs;
  z.stufe_nach = (T.P.fahndung && T.P.fahndung.stufe) || 0; z.einsatz = T.P.einheiten.filter(u => u.zustand === 'anfahrt' || u.zustand === 'einsatz').length; z.messen_an = window.__gesamt().an() ? 1 : 0;
  for (const [a, v] of Object.entries((T.N && T.N.z.je) || {})) z['N.je.' + a] = v;
  const Q = T.Q; z.passt_nach = Q && Q.P.fahndung.stufe && Q.passt(Q.merkmale()) ? 1 : 0; z.waffen = Q ? Q.inventar.waffen.length : 0; z.im_bus = T.MB && T.MB.fahrt ? 1 : 0;
  const wi = window.__wirtschaft && window.__wirtschaft(), L = wi && wi.hier(); z.laden_beliefert = L ? ((T.Wi.lieferungen || []).some(e => e.L === L) || L.ware.every(x => x.bestand > 0) ? 1 : 0) : 0; return z; };
const ABSOLUT = new Set(['bar_nach', 'stufe_nach', 'einsatz', 'messen_an', 'passt_nach', 'waffen', 'im_bus', 'laden_beliefert']);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [], fehlerSeite = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => fehlerSeite.push(e.message)); p.on('console', m => { if (m.type() === 'error') fehlerSeite.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=14');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fe = await p.evaluate(() => window.__fehler || null); if (fe) f.push('__fehler: ' + fe);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  const da = !f.length && await p.evaluate(() => !!(window.__vorf && window.__vorf()));
  if (!da) { f.push('Vorführung fehlt in der Seite (window.__vorf)'); console.log('VORFUEHRUNG: ' + f.join(' | ')); await b.close(); process.exit(1); }
  // Aufbau: Gruppe ganz oben, Stationen mit Texten, Verweise vorhanden
  const auf = await p.evaluate(() => { const V = window.__vorf(), dk = document.getElementById('devknoepfe'), erste = dk && dk.firstElementChild;
    return { oben: !!(erste && /Vorführung/.test(erste.textContent) && [...erste.querySelectorAll('button')].some(x => x.textContent === 'Vorführung starten')),
      n: V.stationen.length, ids: V.stationen.map(s => s.id), ohne: V.stationen.filter(s => !s.titel || !s.sieht || !s.achten || !s.sys).map(s => s.id), fehlt: V.verweise() }; });
  console.log('Stationen:', auf.n, auf.ids.join(' '));
  if (!auf.oben) f.push('Gruppe „Vorführung“ mit Knopf „Vorführung starten“ nicht ganz oben im Entwickler-Menü');
  if (auf.n < 28) f.push('nur ' + auf.n + ' Stationen (Bauzettel: rund 30)');
  if (auf.ohne.length) f.push('Stationen ohne Titel/Texte: ' + auf.ohne.join(','));
  if (auf.fehlt.length) f.push('fehlende Verweise: ' + auf.fehlt.join('; '));
  // SOLL null = bewusst nicht gemessen (wird als ○ gezeigt)
  const ohneSoll = auf.ids.filter(id => !(id in SOLL)); if (ohneSoll.length) f.push('Stationen ohne Sollwirkung im Test: ' + ohneSoll.join(','));
  for (const id of Object.keys(SOLL)) if (!auf.ids.includes(id)) f.push('Station ' + id + ' fehlt');
  // eine Station durchspielen: starten, Spielschleife laufen lassen (je Aufruf 1 echte Sekunde Welt + ein Bild-Schritt), bis die Vorführung „fertig“ meldet
  async function spiele(i, max_s) {
    await p.evaluate(i => window.__vorf().starte(i), i);
    let z = null, s = 0;
    for (; s < max_s; s++) { z = await p.evaluate(() => { const k = window.__k3(); k.W.laufe_echt(0.8); window.__schritt(0.2, 1); const V = window.__vorf(); V.tick(); return V.zustand(); }); if (z.fertig) break; }
    return { z, s };
  }
  const erg = [], nichtGemessen = [];
  for (const [i, id] of auf.ids.entries()) {
    if (NUR && !NUR.includes(id)) continue;
    const m0 = await p.evaluate(MESS), t0 = Date.now(), r = await spiele(i, 400), m1 = await p.evaluate(MESS), m = {};
    for (const k of Object.keys(m1)) m[k] = ABSOLUT.has(k) ? m1[k] : m1[k] - (m0[k] || 0);
    m['N.je_arten'] = Object.keys(m).filter(k => k.startsWith('N.je.') && m[k] > 0).length;
    for (const k of Object.keys(SOLL[id] || {})) { const n = SOLL[id][k][0]; if (n.includes('+')) m[n] = n.split('+').reduce((a, x) => a + (m[x.includes('.') ? x : n.split('.')[0] + '.' + x] || 0), 0); }
    const fx = [];
    if (!r.z.fertig) fx.push('nicht fertig nach ' + r.s + ' echten s (Schritt ' + r.z.schritt + ' von ' + r.z.schritte + ')');
    if (r.z.fehler && r.z.fehler.length) fx.push('Fehler: ' + r.z.fehler.join('; '));
    if (!r.z.am_ort) fx.push('nicht am Ort der Station');
    if (r.z.leer && r.z.leer.length) fx.push('Fall leer: ' + r.z.leer.join('; '));
    for (const [k, soll, art] of SOLL[id] || []) { const ist = m[k]; if (ist === undefined) { fx.push(k + ' nicht messbar'); continue; }
      if (art === 'genau' ? ist !== soll : art === 'hoechstens' ? ist > soll : ist < soll) fx.push(k + ' = ' + ist + ' statt ' + (art === 'genau' ? '' : art === 'hoechstens' ? '≤ ' : '≥ ') + soll); }
    const ungemessen = SOLL[id] === null;
    const zeile = (fx.length ? '  ✗ ' : ungemessen ? '  ○ ' : '  ✔ ') + id + ' (' + r.s + ' s Welt, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s) – ' + (fx.length ? fx.join(', ') : ungemessen ? 'nicht gemessen (selbst ansehen)' : JSON.stringify(Object.fromEntries((SOLL[id] || []).map(([k]) => [k, m[k]])))) + (r.z.log && r.z.log.length ? ' · ' + r.z.log.slice(-3).join(' / ') : '');
    console.log(zeile); if (!ungemessen) erg.push(!fx.length); else nichtGemessen.push(id); if (fx.length) f.push(id + ': ' + fx.join(', '));
  }
  // Gegenprobe in derselben Seite: falscher Knopf, falscher Sprungpunkt → Verweise fehlen und die Station meldet einen Fehler
  if (!NUR) {
    const g = await p.evaluate(() => { const V = window.__vorf(), s0 = V.stationen[0], alt = JSON.stringify([s0.ort, s0.schritte.length]);
      s0.schritte.unshift(['knopf', 'Gibt es nicht (Gegenprobe)']); const v1 = V.verweise().length; s0.schritte.shift();
      const o = s0.ort; s0.ort = 'Test: Gibt es nicht (Gegenprobe)'; const v2 = V.verweise().length; s0.ort = o; return { v1, v2, wieder: V.verweise().length, alt }; });
    const r = await (async () => { await p.evaluate(() => window.__vorf().stationen[0].schritte.unshift(['knopf', 'Gibt es nicht (Gegenprobe)'])); const x = await spiele(0, 60); await p.evaluate(() => window.__vorf().stationen[0].schritte.shift()); return x; })();
    const rot = g.v1 > 0 && g.v2 > 0 && g.wieder === 0 && r.z.fehler && r.z.fehler.length > 0;
    console.log('Gegenprobe (falscher Knopf, falscher Sprungpunkt): ' + (rot ? 'rot – richtig' : 'GRÜN – Prüfung zu schwach') + ' ' + JSON.stringify({ v1: g.v1, v2: g.v2, fehler: r.z.fehler }));
    if (!rot) f.push('Gegenprobe blieb grün');
    // Gegenprobe der Wirkung: die Station „ueberfall“ ohne den Überfall-Knopf – die Sollwirkung muss fehlen
    const iu = auf.ids.indexOf('ueberfall');
    const alt = await p.evaluate(i => { const S = window.__vorf().stationen[i], a = S.schritte; S._alt = a; S.schritte = a.filter(x => !(x[0] === 'knopf' && /^Überfall/.test(x[1]))); return a.length - S.schritte.length; }, iu);
    const w0 = await p.evaluate(MESS); await spiele(iu, 120); const w1 = await p.evaluate(MESS);
    await p.evaluate(i => { const S = window.__vorf().stationen[i]; S.schritte = S._alt; delete S._alt; }, iu);
    const rotW = alt === 1 && (w1['Be.ueberfaelle'] - w0['Be.ueberfaelle']) < 1;
    console.log('Gegenprobe (Station ohne ihre Handlung): ' + (rotW ? 'rot – richtig' : 'GRÜN – Prüfung zu schwach') + ' (Überfälle +' + (w1['Be.ueberfaelle'] - w0['Be.ueberfaelle']) + ')'); if (!rotW) f.push('Gegenprobe der Wirkung blieb grün');
    // gegen die Hauptspieldatei: dort gibt es keine Vorführung
    const p2 = await b.newPage(); await p2.goto('file://' + path.join(ROOT, 'dist/der-block-karte3.html')); try { await p2.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { }
    const hat = await p2.evaluate(() => !!(window.__vorf && window.__vorf())); console.log('Gegenprobe Hauptspieldatei: ' + (hat ? 'Vorführung vorhanden – FALSCH' : 'Vorführung fehlt – richtig')); if (hat) f.push('Hauptspieldatei enthält die Vorführung');
  }
  if (fehlerSeite.length) f.push('Fehler in der Seite: ' + fehlerSeite.slice(0, 5).join(' | '));
  console.log('ERGEBNIS: ' + erg.filter(x => x).length + ' von ' + erg.length + ' gemessenen Stationen' + (nichtGemessen.length ? ' (dazu nicht gemessen: ' + nichtGemessen.join(', ') + ')' : '') + (f.length ? '\nVORFUEHRUNG: ' + f.join(' | ') : '\nVORFUEHRUNG: ok'));
  await b.close(); process.exit(f.length ? 1 : 0);
})();
