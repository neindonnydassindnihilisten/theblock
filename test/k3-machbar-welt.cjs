// THE BLOCK – Welttest „nur Machbares im Aktionsmenü“ (Strang M, Paket M1b; Auftrag 2026-12-10-0319-m1b; Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 10). Vor dem Einbau geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-machbar-welt.cjs <datei> [--gegenprobe]
//  MW0 Lage: Seite lädt, Aktionsschicht und machbar.js in der Seite, Sprungpunkte da
//  MW1 angeboten ⇒ geht: an drei Stellen (Kiosk „nur Machbares“, Geldautomat, Straße „Fahren – Gerade“; der Geldautomat-Sprungpunkt liegt außerhalb der Reichweite des Automaten – Geld misst die Node-Prüfung) wird nacheinander jedes Angebot der Schicht (alle(), daraus Menü L
//      und Hinweis [E]) mit seiner ersten Auswahl ausgeführt, nach jeder Handlung neu gefragt – jede Antwort des Kerns ok oder ein Ausgang (Taxi kommt nicht, Person lehnt ab …)
//  MW2 weggelassen ⇒ geht nicht: an denselben Stellen findet die Schicht Handlungen am Ort, die sie NICHT zeigt (es gibt sie – LM22), und der Kern lehnt sie ab
//  MW3 Menü L: die Einträge (window.__aktionenEintraege) gehören nur zu angebotenen Handlungen; machbar.js ohne Abbruch (K3.Machbar3.fehler leer)
// --gegenprobe: dieselbe Datei mit ?aktionenGegenprobe=machbar (Filter aus, Stand vor M1b) – MW1 muss rot sein (Rückgabewert 0, wenn rot)
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
if (!datei) { console.log('Aufruf: node k3-machbar-welt.cjs <datei> [--gegenprobe]'); process.exit(2); }
const AUSGANG = ['kein_taxi', 'lehnt_ab', 'schon_gefragt', 'kein_kunde', 'takt', 'veraergert'];
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = { MW0: [], MW1: [], MW2: [], MW3: [] }, info = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&aktionenGegenprobe=machbar' : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  const da = await p.evaluate(() => ({ akt: typeof window.__aktionen === 'function' && !!window.__aktionen(), mb: !!(window.K3 && window.K3.Machbar3), wn: !!(window.__aktionen && window.__aktionen() && window.__aktionen().A.warum_nicht) }));
  info.push('MW0 ' + JSON.stringify(da));
  ok('MW0', da.akt && da.mb && da.wn, 'Aktionsschicht oder machbar.js fehlt: ' + JSON.stringify(da));
  const STELLEN = ['Test: Aktion – nur Machbares', 'Test: Aktion – Geldautomat', 'Test: Fahren – Gerade'];
  for (const st of STELLEN) {
    if (!da.akt) break;
    const sp = await p.evaluate(n => { const i = D.orte.findIndex(o => o.n === n); if (i < 0) return false; window.__sprung(i); return true; }, st);
    ok('MW0', sp, 'Sprungpunkt fehlt: ' + st); if (!sp) continue;
    await p.waitForTimeout(1500); await p.evaluate(() => window.__schritt && window.__schritt(1 / 30, 3));
    // MW2 zuerst (ohne etwas zu ändern): Handlungen am Ort, die die Schicht nicht zeigt, und ihre Antwort beim Kern
    const w2 = await p.evaluate(() => { const S = window.__aktionen(), A = S.A, an = new Set(S.alle().map(q => q.h)), weg = [];
      for (const x of A.handlungen) { if (!x.tue || an.has(x.id) || x.paket === 'K1' || x.paket === 'K2' || x.paket === 'K3') continue; const Z = A.ziele(x); if (Z.length) weg.push({ h: x.id, ziel: x.wo === 'person' ? null : Z[0].id, grund: A.warum_nicht(x.id, Z[0].id) }); }
      return { an: [...an], weg }; });
    info.push(st + ': angeboten ' + w2.an.join(',') + ' · weggelassen ' + w2.weg.map(q => q.h + '(' + q.grund + ')').join(','));
    if (!GEGEN) ok('MW2', w2.weg.length > 0, st + ': nichts weggelassen – an dieser Stelle misst MW2 nichts');
    for (const q of w2.weg) {   // alle (zweiter Prüfer M1b, Befund 7), nicht nur die ersten
      const e = await p.evaluate(q => { const S = window.__aktionen(), x = S.A.je.get(q.h), V = S.varianten(q.h); return S.tue(q.h, V && V.length ? V[0] : null, q.ziel); }, q);
      ok('MW2', !e.ok, st + ' ' + q.h + ': weggelassen (' + q.grund + '), aber der Kern führt aus');
    }
    // MW3: Menü-Einträge nur zu angebotenen Handlungen
    const w3 = await p.evaluate(() => { const S = window.__aktionen(), an = S.alle().map(q => q.text), E_ = (window.__aktionenEintraege && window.__aktionenEintraege()) || [];
      return { n: E_.length, fremd: E_.filter(e => !an.some(t => e.t === t || e.t.startsWith(t + ' – '))).map(e => e.t).slice(0, 5) }; });
    ok('MW3', w3.fremd.length === 0, st + ': Menü-Einträge ohne Angebot: ' + w3.fremd.join(' | '));
    info.push(st + ': Menü L ' + w3.n + ' Einträge');
    // MW1: jedes Angebot nacheinander ausführen (erste Auswahl; Betragszeile mit ihrem Startwert), danach neu fragen
    const getan = new Set(), je = [];
    for (let k = 0; k < 10; k++) {
      const r = await p.evaluate(getan => { const S = window.__aktionen(), q = S.alle().find(q => !getan.includes(q.h)); if (!q) return null;
        const V = S.varianten(q.h); let v = V && V.length ? V[0] : null; if (v && v.betrag) { const g = v.betrag.grenzen(); v = { t: 'Betrag', arg: g.start }; }
        const e = S.tue(q.h, v, q.wo === 'person' ? null : q.ziel); return { h: q.h, v: v ? v.t : null, ok: e.ok, grund: e.grund || null }; }, [...getan]);
      if (!r) break; getan.add(r.h); je.push(r.h + (r.v ? '[' + r.v + ']' : '') + '=' + (r.ok ? 'ok' : r.grund));
      ok('MW1', r.ok || AUSGANG.includes(r.grund), st + ' ' + r.h + (r.v ? ' [' + r.v + ']' : '') + ': angeboten, Kern sagt „' + r.grund + '“');
      await p.evaluate(() => window.__schritt && window.__schritt(1 / 30, 2));
    }
    info.push(st + ': ausgeführt ' + je.join(', '));
    if (!GEGEN) ok('MW1', je.length > 0, st + ': kein Angebot – an dieser Stelle misst MW1 nichts');
  }
  const fe = await p.evaluate(() => (window.K3 && window.K3.Machbar3 ? window.K3.Machbar3.fehler.slice() : ['machbar fehlt']));
  ok('MW3', fe.length === 0, 'machbar.js brach ab: ' + fe.slice(0, 3).join(' | '));
  const sha = require('crypto').createHash('sha1').update(require('fs').readFileSync(datei)).digest('hex').slice(0, 12);
  console.log('Datei ' + datei + ' sha1 ' + sha + (GEGEN ? ' · Gegenprobe ?aktionenGegenprobe=machbar' : ''));
  for (const z of info) console.log(z);
  let rot = 0; for (const n of Object.keys(E)) { if (E[n].length) { rot++; console.log(n + ' ROT  ' + E[n].slice(0, 6).join(' | ')); } else console.log(n + ' ok'); }
  if (seite.length) { rot++; console.log('Seite ROT  ' + seite.slice(0, 3).join(' | ')); } else console.log('Seite ok');
  console.log(rot ? 'ROT: ' + rot : 'ALLES GRÜN');
  await br.close();
  if (GEGEN) { const r1 = E.MW1.length > 0; console.log('Gegenprobe (MW1 muss rot sein): ' + (r1 ? 'ok, rot' : 'FEHLER, grün')); process.exit(r1 ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})();
