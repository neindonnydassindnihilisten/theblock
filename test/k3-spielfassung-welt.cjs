// THE BLOCK – Spielfassung: Spiel-Schicht über den Kernen (Auftrag 2026-12-03-1353-spielfassung, Bauzettel docs/plan/bauzettel-spielfassung.md).
// Vor dem Bau geschrieben (Regel 14). Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-spielfassung-welt.cjs <datei> [--gegenprobe]
//  SF1 lädt ohne Seitenfehler; Leiste sichtbar; Entwickler-Fenster und H-Menü versteckt; U zeigt beides, U versteckt es wieder
//  SF2 Start: 50 DM Bargeld, die Leiste zeigt den Betrag
//  SF3 jede Aktion der Tabelle findet ihren Knopf (keine tote Zuordnung)
//  SF4 jede Ortsart der Runde und der Suche hat mindestens einen Ort
//  SF5 Aktionen wirken (Zustand des Kerns vorher/nachher): Kurier annehmen, Verband kaufen, Fahrschein kaufen, Waffe kaufen, Reparieren, Überfall
//  SF6 Menü: L öffnet; solange offen, bewegt W die Figur nicht und 1 wechselt die Sicht nicht; Esc schließt
//  SF8 (nachgetragen 03.12. nach der ersten Bildrunde, vor der Änderung geschrieben): keine zwei sichtbaren Kästen überlappen sich (Leiste, Ziel, Menü, Meldung und die
//      sichtbaren Motor-Zettel) – bei 1280×720 mit laufender Runde, offener Meldung und offenem Menü
//  SF7 geführte Runde: startet über das Menü, Ziel mit Entfernung; jeder der 5 Schritte geht weiter, wenn seine Bedingung im Kern erfüllt ist
//      (die Bedingungen werden hier über die Zähler der Kerne gesetzt – die echten Aktionen prüft SF5)
// --gegenprobe: Seite mit ?spielGegenprobe=aktion (die Schicht drückt keinen Knopf) – SF5 muss rot werden; Rückgabewert 0, wenn SF5 rot ist
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
if (!datei) { console.log('Aufruf: node k3-spielfassung-welt.cjs <datei> [--gegenprobe]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = {};
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&spielGegenprobe=aktion' : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  const sichtbar = id => p.evaluate(id => { const el = document.getElementById(id); if (!el) return false; for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; } const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; }, id);
  // SF1
  ok('SF1', await p.evaluate(() => typeof window.__spiel === 'function' && !!window.__spiel()), 'window.__spiel fehlt');
  // seit U2 (MH_M): die Leiste ist durch die Anzeige ersetzt (keine Daueranzeige, Entscheidungen 25.11. und 09.12.) – dann muss die Anzeige da sein
  const az = await p.evaluate(() => !!window.__anzeige);
  if (az) ok('SF1', await sichtbar('azHilfe') && !(await sichtbar('spielLeiste')), 'Anzeige (U2) da, aber Hilfe nicht sichtbar oder Leiste noch sichtbar'); else ok('SF1', await sichtbar('spielLeiste'), 'Leiste #spielLeiste nicht sichtbar');
  ok('SF1', !(await sichtbar('uiFenster')), 'Entwickler-Fenster beim Start sichtbar');
  ok('SF1', !(await sichtbar('dev')), 'H-Menü beim Start sichtbar');
  await p.keyboard.press('KeyU'); await p.waitForTimeout(600);
  ok('SF1', await sichtbar('uiFenster') && await sichtbar('dev'), 'U zeigt Fenster und H-Menü nicht');
  await p.keyboard.press('KeyU'); await p.waitForTimeout(600);
  ok('SF1', !(await sichtbar('uiFenster')), 'zweites U versteckt das Fenster nicht');
  if (!(await p.evaluate(() => typeof window.__spiel === 'function' && !!window.__spiel()))) { await br.close(); for (const n of ['SF1']) console.log(n, 'ROT  ' + E[n].join(' · ')); console.log('Abbruch: keine Spiel-Schicht in der Datei'); process.exit(GEGEN ? 1 : 1); }
  // SF2
  const s2 = await p.evaluate(() => { const T = window.__geld().g.stand('sp:bar'); return { bar: T.s + T.w, text: document.getElementById('spielLeiste').innerText }; });
  ok('SF2', s2.bar === 5000, 'Bargeld beim Start ' + s2.bar + ' Pf statt 5000');
  if (az) { await p.keyboard.press('KeyI'); await p.waitForTimeout(600); const b2 = await p.evaluate(() => (document.getElementById('azBoerse') || {}).innerText || ''); ok('SF2', /50,00 DM/.test(b2), 'Portemonnaie (Taste I, U2) zeigt 50,00 DM nicht: ' + b2.slice(0, 80)); }
  else ok('SF2', /DM\s*50(?![\d.])/.test(s2.text), 'Leiste zeigt DM 50 nicht: ' + s2.text.slice(0, 80));   // Schreibweise seit der Spiel-UI (Auftrag 2026-12-03-1618-spiel-ui) wie im Entwurf: „DM 50“
  // SF3, SF4
  const s3 = await p.evaluate(() => { const S = window.__spiel(); return { fehlt: S.pruefeTabelle(), arten: S.arten() }; });
  ok('SF3', s3.fehlt.length === 0, 'ohne Knopf: ' + s3.fehlt.join(' | '));
  for (const a of ['kiosk', 'werkstatt', 'autohaendler', 'waffen', 'krankenhaus', 'apotheke', 'telefon', 'haltestelle', 'innen', 'laden']) ok('SF4', (s3.arten[a] || 0) > 0, 'keine Orte der Art ' + a);
  // SF5 – je Fall: an den nächsten Ort der Art, Menü, Eintrag, Zustand vorher/nachher
  const hin = (art, auto) => p.evaluate(([art, auto]) => { const S = window.__spiel(), o = S.naechster(art, { offen: true, automat: art === 'haltestelle', eindeutig: true }); if (!o) return null; S.hinTest(o, auto); return { n: o.name, x: o.x, y: o.y, L: o.L }; }, [art, !!auto]);
  const tue = (t) => p.evaluate(t => window.__spiel().tueTest(t), t);
  const bar = () => p.evaluate(() => { const T = window.__geld().g.stand('sp:bar'); return T.s + T.w; });
  const fall = async (name, art, eintrag, vorher, pruef, auto, vorbereiten) => {
    const o = await hin(art, auto); if (!o) { ok('SF5', false, name + ': kein Ort ' + art); return; }
    await p.waitForTimeout(1500);
    if (o.L) await p.waitForFunction(L => { const w = window.__wirtschaft && window.__wirtschaft(), h = w && w.hier && w.hier(); return !!(h && h.id === L); }, o.L, { timeout: 15000 }).catch(() => {});   // F85: wi.hier zieht in eigenem Takt nach
    if (vorbereiten) { await p.evaluate(vorbereiten); await p.waitForTimeout(300); } const v = await p.evaluate(vorher);
    const r = await tue(eintrag); await p.waitForTimeout(800);
    const n = await p.evaluate(vorher); const b = pruef(v, n);
    ok('SF5', b, name + ' bei ' + o.n + ': ' + JSON.stringify(r).slice(0, 160) + ' vorher ' + JSON.stringify(v).slice(0, 80) + ' nachher ' + JSON.stringify(n).slice(0, 80));
    await p.evaluate(() => window.__spiel().menueZu());
  };
  await p.evaluate(() => window.__geld().g.schoepfe('sp:bar', 300000, 's', 'entwickler'));   // Test: Geld für Käufe
  await fall('Kurier annehmen', 'kiosk', 'Kurier-Runde annehmen', () => !!window.__ausbauA().a7a.ku.runde, (v, n) => !v && n);
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent === 'Kurier-Runde aufgeben'); if (b) b.click(); });
  await fall('Verband kaufen', 'apotheke', 'Verband kaufen', () => { const T = window.__geld().g.stand('sp:bar'); return T.s + T.w; }, (v, n) => v - n === 1200, false,
    () => { const b = [...document.querySelectorAll('button')].find(x => x.textContent === 'Schlag mit der Faust (8)'); if (b) b.click(); });   // Test: verletzt, sonst gibt es keinen Verband
  await fall('Fahrschein kaufen', 'haltestelle', 'Fahrschein kaufen', () => { const T = window.__geld().g.stand('sp:bar'); return T.s + T.w; }, (v, n) => v - n === 320);
  await fall('Waffe kaufen', 'waffen', 'Kaufen:', () => { const T = window.__geld().g.stand('sp:bar'); return T.s + T.w; }, (v, n) => n < v);
  await fall('Überfall', 'laden', 'Überfall', () => !!window.__betriebe().b.lauf, (v, n) => !v && n);
  await p.waitForTimeout(500);
  await fall('Reparieren', 'werkstatt', 'Reparieren', () => window.__schaden().SC.z.reparaturen, (v, n) => n === v + 1, true,
    () => { const b = [...document.querySelectorAll('button')].find(x => x.textContent === 'Schaden −30 % (Probe)'); if (b) b.click(); });   // Test: Wagen beschädigen, sonst gibt es nichts zu reparieren
  // SF6 – Menü und Tasten
  await p.evaluate(() => { const S = window.__spiel(); S.menueZu(); if (window.__auto && window.__auto()) window.__einAus(); });
  await p.waitForTimeout(800);
  await p.keyboard.press('KeyL'); await p.waitForTimeout(300);
  ok('SF6', await sichtbar('spielMenue'), 'L öffnet das Menü nicht');
  const m0 = await p.evaluate(() => ({ x: window.__sp.x, z: window.__sp.z, modus: window.__kam.modus }));
  await p.keyboard.down('KeyW'); await p.waitForTimeout(1500); await p.keyboard.up('KeyW');
  await p.keyboard.press('Digit1'); await p.waitForTimeout(300);
  const m1 = await p.evaluate(() => ({ x: window.__sp.x, z: window.__sp.z, modus: window.__kam.modus }));
  ok('SF6', Math.hypot(m1.x - m0.x, m1.z - m0.z) < 0.05, 'W bewegt die Figur bei offenem Menü (' + Math.hypot(m1.x - m0.x, m1.z - m0.z).toFixed(2) + ' m)');
  ok('SF6', m1.modus === m0.modus, 'Taste 1 wechselt die Sicht bei offenem Menü');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok('SF6', !(await sichtbar('spielMenue')), 'Esc schließt das Menü nicht');
  // SF8 – Überlappung
  await p.evaluate(() => { const S = window.__spiel(); S.runde(true); S.menueAuf(); });
  await p.waitForTimeout(600);
  const s8 = await p.evaluate(() => { const sicht = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; } const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; };
    const K = ['spielLeiste', 'spielZiel', 'spielMenue', 'spielMeldung', 'spielHandy', 'spielMini', 'spielWaffe', 'radio', 'kopf', 'ort', 'sicht', 'mess', 'hilfe', 'zeitlupe', 'soll', 'dev', 'azGeld', 'azRechts', 'azWaffe', 'azMeld', 'azUhr', 'azBoerse', 'azHilfe', 'aktHinweis'].map(id => document.getElementById(id)).filter(el => el && sicht(el)).map(el => ({ n: el.id, b: el.getBoundingClientRect() }));
    const u = []; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i].b, c = K[j].b, w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 2 && h > 2) u.push(K[i].n + ' × ' + K[j].n); }
    window.__spiel().menueZu(); window.__spiel().runde(false); return { u, n: K.map(k => k.n) }; });
  ok('SF8', s8.u.length === 0, 'überlappt: ' + s8.u.join(', ') + ' (sichtbar: ' + s8.n.join(', ') + ')');
  // SF7 – geführte Runde
  const r7 = await p.evaluate(async () => {
    const S = window.__spiel(), z = [], warte = ms => new Promise(r => setTimeout(r, ms));
    S.runde(true); await warte(700); const st = () => ({ i: S.rundeStand().i, text: document.getElementById('spielZiel').innerText });
    z.push(st());
    const A = window.__ausbauA().a7a.ku, AK = window.__autoklau().AK, SC = window.__schaden().SC, B = window.__betriebe().b, P = window.__polizei().P, IN = window.__innen;
    A.z.fertig++; await warte(900); z.push(st());
    AK.z.geklaut++; await warte(900); z.push(st());
    SC.z.reparaturen++; await warte(900); z.push(st());
    B.z.ueberfaelle++; const fk = [...document.querySelectorAll('button')].find(x => x.textContent === 'Fahndung hier (Platzhalter: Raub gemeldet)'); if (fk) fk.click();   // echte Fahndung über den Kern (Knopf der Probe Polizei II)
    await warte(900); z.push(st()); const stufe = P.fahndung.stufe;
    P.ende(); await warte(900); z.push(st());
    const alt = IN.spielerDrinnen; IN.spielerDrinnen = () => true; await warte(900); z.push(st()); IN.spielerDrinnen = alt;
    return { z, fertig: S.rundeStand().fertig, stufe };
  });
  const I = r7.z.map(x => x.i);
  ok('SF7', I[0] === 0 && /\d+\s*m/.test(r7.z[0].text), 'Runde startet nicht bei Schritt 1 mit Entfernung: ' + JSON.stringify(r7.z[0]).slice(0, 120));
  ok('SF7', JSON.stringify(I) === JSON.stringify([0, 1, 2, 3, 3, 4, 5]), 'Schritte ' + JSON.stringify(I) + ' statt [0,1,2,3,3,4,5]');
  ok('SF7', r7.fertig === true, 'Runde nach 5 Schritten nicht fertig');
  ok('SF7', r7.stufe > 0, 'Fahndung im Test nicht entstanden (Stufe ' + r7.stufe + ')');
  ok('SF0', seite.length === 0, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  await br.close();
  const namen = ['SF0', 'SF1', 'SF2', 'SF3', 'SF4', 'SF5', 'SF6', 'SF7', 'SF8'];
  for (const n of namen) console.log(n, (E[n] || []).length ? 'ROT  ' + E[n].join(' · ') : 'ok');
  if (GEGEN) { const rot = (E.SF5 || []).length > 0; console.log('Gegenprobe (SF5 muss rot sein):', rot ? 'ok, rot' : 'FEHLER: SF5 grün trotz Gegenprobe'); process.exit(rot ? 0 : 1); }
  process.exit(namen.some(n => (E[n] || []).length) ? 1 : 0);
})();
