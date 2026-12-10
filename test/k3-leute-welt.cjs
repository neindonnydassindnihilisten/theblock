// THE BLOCK – Welttest „verschiedene Leute und Polizei, kein Spiegeln“ (Strang M, Pakete N1 und N2; Auftrag 2026-12-10-0618-n1; Bauzettel docs/plan/bauzettel-leute-mh.md). Vor dem Einbau geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-leute-welt.cjs <datei> [--gegenprobe=spiegel|gleich]
// Gemessen wird am Zeichnen selbst: figur(), zustand(), puppeS/puppeV/lieger der Seite werden umhüllt; eine Figur ist „fremd“, wenn figur() nicht an der Stelle der Spielfigur gerufen wird.
//  SP0 Lage: Seite lädt, Zeichen-Funktionen erreichbar, am Markt ≥ 10 fremde Figuren im Bild
//  SP1 Spiegel (N2): Spielfigur springt und rennt (sp.luft, sp.vy, sp.rennt gesetzt), ein Bild – keine fremde Figur wird „luft“ gezeichnet,
//      und die Zustände der fremden Figuren sind dieselben wie im Bild davor mit stehender Spielfigur
//  SP2 Ich-Sicht (N2): in der Ich-Sicht werden fremde Figuren gezeichnet (Puppe), nur die eigene nicht
//  SP3 Verschieden (N1): unter den ≥ 10 nächsten fremden Figuren im Bild ≥ 5 Erscheinungen, die sich paarweise in Oberteil oder Hose um mehr als 0,3 (größter Farbkanal) oder in der Größe um mehr als 6 % unterscheiden
//  SP4 Polizei (N1): Fahndung und Zugriff gesetzt → Beamte zu Fuß als fremde Figuren im Bild, Erscheinung anders als jede zivile (Oberteil > 0,2); Streifenwagen in Polizeifarbe (≠ jede Farbe der übrigen Wagen)
// Gegenproben: --gegenprobe=spiegel (?spiegel=1, Kopplung wieder an) → SP1 rot; --gegenprobe=gleich (?leutebunt=0) → SP3 rot. Rückgabewert 0 nur, wenn alles grün (bzw. bei Gegenprobe: wenn das Ziel rot ist).
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GP = (process.argv.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
if (!datei) { console.log('Aufruf: node k3-leute-welt.cjs <datei> [--gegenprobe=spiegel|gleich]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = { SP0: [], SP1: [], SP2: [], SP3: [], SP4: [] }, info = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { if (!b) E[n].push(t); };
  const q = '?uhr=11' + (GP === 'spiegel' ? '&spiegel=1' : GP === 'gleich' ? '&leutebunt=0' : '');
  await p.goto('file://' + datei + q);
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  // Hüllen um die Zeichen-Funktionen (dieselben in alter und neuer Fassung)
  const da = await p.evaluate(() => {
    const need = ['figur', 'zustand', 'puppeS', 'puppeV', 'lieger'], fehlt = need.filter(n => typeof window[n] !== 'function');
    if (fehlt.length) return { fehlt };
    const M = window.__n1mess = { fremd: false, bilder: [], puppen: 0, eigenPuppen: 0 };
    const of = window.figur, oz = window.zustand;
    // gezeichnete Farbe je Teil (Haken __n1dq im lagen-Einsatz; in der alten Fassung gibt es ihn nicht – dann zählt die Farbe aus window.__leute)
    window.__n1dq = (t, n) => { if (M.fremd && M.cur && t.teil) M.cur.teile[n] = t.teil.slice(); };
    window.figur = function (x, z, b) { const sp = window.__sp; M.fremd = !(x === sp.x && z === sp.z); M.cur = null; if (M.fremd) { M.cur = { x, z, st: oz(), teile: {} }; M.bilder.push(M.cur); } try { return of.apply(this, arguments); } finally { M.fremd = false; } };
    for (const n of ['puppeS', 'puppeV', 'lieger']) { const o = window[n]; window[n] = function () { if (M.fremd) M.puppen++; else M.eigenPuppen++; return o.apply(this, arguments); }; }
    return { fehlt: [] };
  });
  ok('SP0', !da.fehlt.length, 'Zeichen-Funktionen nicht erreichbar: ' + da.fehlt.join(','));
  const bild = () => p.evaluate(() => { const M = window.__n1mess; M.bilder = []; M.puppen = 0; M.eigenPuppen = 0; window.__bild(1 / 30); return { bilder: M.bilder, puppen: M.puppen, eigen: M.eigenPuppen }; });
  const ST = 'Test: Spielrunde – Waffe, Leute, Polizei';
  const sp = await p.evaluate(n => { let i = D.orte.findIndex(o => o.n === n); if (i < 0) i = D.orte.findIndex(o => o.n === 'Test: Leute – Markt (Streit, Gefahr)'); if (i < 0) return null; window.__sprung(i); return D.orte[i].n; }, ST);
  ok('SP0', !!sp, 'Sprungpunkt am Markt fehlt'); info.push('Stelle: ' + sp);
  // Leute sammeln: Uhr läuft, Figur steht; bis ≥ 10 fremde Figuren im Bild (höchstens 12 Runden)
  let b0 = null;
  for (let r = 0; r < 12 && !da.fehlt.length; r++) {
    await p.evaluate(() => { window.__kam.modus = 1; window.__schritt(1 / 30, 45); });
    b0 = await bild(); if (b0.bilder.length >= 10) break;
  }
  const n0 = b0 ? b0.bilder.length : 0; info.push('fremde Figuren im Bild (Schulter): ' + n0);
  ok('SP0', n0 >= 10, 'weniger als 10 fremde Figuren im Bild: ' + n0);
  if (n0) {
    // SP1: dasselbe Bild mit springender, rennender Spielfigur
    const b1 = await p.evaluate(() => { const s = window.__sp, alt = { luft: s.luft, vy: s.vy, rennt: s.rennt, geht: s.geht, y: s.y };
      const M = window.__n1mess, z = st => { M.bilder = []; window.__bild(1 / 30); return M.bilder.map(q => q.st); };
      s.luft = false; s.vy = 0; s.rennt = false; s.geht = 0; s.y = 0; const steht = z();
      s.luft = true; s.vy = 3; s.rennt = true; s.geht = 1; s.y = 0.6; const springt = z();
      Object.assign(s, alt); return { steht, springt }; });
    const luft = b1.springt.filter(s => s === 'luft').length, anders = b1.springt.filter((s, i) => s !== b1.steht[i]).length;
    info.push('SP1 Zustände fremd, Spieler steht: ' + JSON.stringify(zaehle(b1.steht)) + ' · Spieler springt/rennt: ' + JSON.stringify(zaehle(b1.springt)));
    ok('SP1', luft === 0, luft + ' von ' + b1.springt.length + ' fremden Figuren werden springend gezeichnet, wenn die Spielfigur springt');
    ok('SP1', anders === 0, anders + ' fremde Figuren ändern ihren Zustand mit dem der Spielfigur');
    // SP2: Ich-Sicht
    const b2 = await p.evaluate(() => { const k = window.__kam, m = k.modus; k.modus = 2; const M = window.__n1mess; M.bilder = []; M.puppen = 0; M.eigenPuppen = 0; window.__bild(1 / 30); const r = { fremd: M.bilder.length, puppen: M.puppen, eigen: M.eigenPuppen }; k.modus = m; return r; });
    info.push('SP2 Ich-Sicht: ' + JSON.stringify(b2));
    ok('SP2', b2.fremd > 0 && b2.puppen >= Math.min(5, b2.fremd), 'Ich-Sicht: ' + b2.fremd + ' fremde Figuren gerufen, aber nur ' + b2.puppen + ' gezeichnet');
    ok('SP2', b2.eigen === 0, 'Ich-Sicht: eigene Figur gezeichnet (' + b2.eigen + ')');
    // SP3: Erscheinungen der 10+ nächsten
    const er = await p.evaluate(() => { const s = window.__sp, L = window.__leute || [], M = window.__n1mess; M.bilder = []; window.__bild(1 / 30);
      const nah = M.bilder.map(q => ({ q, d: Math.hypot(q.x - s.x, q.z - s.z) })).sort((a, b) => a.d - b.d).slice(0, 16);
      return nah.map(({ q }) => { const e = L.find(l => Math.abs(l.x - q.x) < 1e-6 && Math.abs(l.z - q.z) < 1e-6); const t = e && e.ton; if (!t) return null;
        const T = q.teile, gez = T.rumpf && (T.schenkel || T.bein_l);
        if (gez) return { ob: T.rumpf, un: T.schenkel || T.bein_l, ko: T.kopf || T.rumpf, s: t && t.s || 1, pol: !!e.pol, gez: 1 };
        return Array.isArray(t) ? { ob: t, un: t, ko: t, s: 1, pol: !!e.pol } : { ob: t.ob, un: t.un, ko: t.ko, s: t.s || 1, pol: !!e.pol }; }); });
    const zivil = er.filter(e => e && !e.pol), gruppen = [];
    for (const e of zivil) { if (!gruppen.some(g => !verschieden(g, e))) gruppen.push(e); }
    info.push('SP3 nächste ' + zivil.length + ' zivile Figuren: ' + gruppen.length + ' verschiedene Erscheinungen (' + zivil.filter(e => e.gez).length + ' Farben am Zeichnen gemessen)');
    ok('SP3', zivil.length >= 10, 'nur ' + zivil.length + ' zivile Figuren mit Erscheinung gefunden');
    ok('SP3', gruppen.length >= 5, 'nur ' + gruppen.length + ' verschiedene Erscheinungen unter ' + zivil.length + ' Leuten');
    // SP4: Polizei
    const po = await p.evaluate(async () => {
      const P = window.__polizei && window.__polizei() && window.__polizei().P, s = window.__sp; if (!P) return { kein: 'polizei' };
      const pw = window.__polizeiwagen && window.__polizeiwagen(); const u = P.einheiten.find(u => u.art === 'streife' && P.lage(u)); if (!u) return { kein: 'einheit' };
      // Figur 15 m neben die Streife stellen (dort entsteht ihr Wagen im Verkehr), dann Zugriff wie polizei2.js: Einheit im Zustand zugriff, Beamte 8 m zu Fuß vom Wagen
      // Streifenwagen: Figur 150 m neben eine Streife (Wagen entstehen nur außer Sicht im Verkehr um die Figur), bis einer da ist
      const pwW = () => pw && pw.PW ? [...pw.PW.wagen.values()].map(x => x.a).filter(a => !a.fort) : [];
      for (const v of P.einheiten.filter(v => v.art === 'streife' && P.lage(v)).slice(0, 4)) { if (pwW().length) break; const qv = P.lage(v);
        for (const [ox, oz] of [[150, 0], [0, 150], [-150, 0], [0, -150]]) { if (pwW().length) break; s.x = qv.x + ox; s.z = qv.y + oz; s.y = 0; window.__stehtAuf && window.__stehtAuf(s.x, s.z);
          for (let i = 0; i < 8 && !pwW().length; i++) { window.__schritt(1 / 30, 30); await new Promise(r => setTimeout(r, 30)); } } }
      const wagen0 = pwW(), wf0 = window.__k3autoFarbe && wagen0.length ? window.__k3autoFarbe(wagen0[0]) : null;
      window.__bild(1 / 30); const dach = window.__n1 ? window.__n1.wagen : 0;
      const q0 = P.lage(u); s.x = q0.x + 15; s.z = q0.y; s.y = 0; window.__stehtAuf && window.__stehtAuf(s.x, s.z);
      for (let i = 0; i < 6; i++) { window.__schritt(1 / 30, 30); await new Promise(r => setTimeout(r, 50)); }
      u.zustand = 'zugriff'; u.fuss = 8; u.zsah = 1e9; u.weg = []; u.zr = null; u.kurz = null;
      const ql = P.lage(u), d = Math.hypot(ql.x - s.x, ql.y - s.z);
      window.__schritt(1 / 30, 1); u.fuss = 8; window.__schritt(1 / 30, 1); const M = window.__n1mess; M.bilder = []; window.__bild(1 / 30);
      const L = window.__leute || [], pol = L.filter(l => l.pol), farbe = window.__k3autoFarbe ? (c => window.__k3autoFarbe(c)) : null;
      const wagen = pw && pw.PW ? [...pw.PW.wagen.values()].map(x => x.a) : [];
      return { d: Math.round(d), pol: pol.map(l => ({ ob: l.ton.ob, un: l.ton.un, gez: M.bilder.some(q => Math.abs(q.x - l.x) < 1e-6 && Math.abs(q.z - l.z) < 1e-6) })),
        wagen: wagen0.length, wf: wf0, dach, af: wagen0.length ? (window.__k3 && window.__k3().V ? 'nr ' + wagen0[0].nr : '') : '' };
    });
    info.push('SP4 ' + JSON.stringify(po).slice(0, 400));
    if (po.kein) ok('SP4', false, 'keine Polizei: ' + po.kein);
    else {
      ok('SP4', po.pol.length >= 1, 'beim Zugriff keine Beamten zu Fuß unter den Figuren (Abstand Wagen–Figur ' + po.d + ' m)');
      ok('SP4', po.pol.some(x => x.gez), 'Beamte zu Fuß nicht gezeichnet');
      ok('SP4', po.dach > 0, 'weißes Dach der Streifenwagen nicht gezeichnet');
      for (const x of po.pol) for (const e of zivil) if (dmax(x.ob, e.ob) <= 0.2 && dmax(x.un, e.un) <= 0.2) { ok('SP4', false, 'Beamter sieht aus wie ein Ziviler: ' + JSON.stringify(x.ob)); break; }
      ok('SP4', !!po.wf && ![[.56,.6,.63],[.8,.76,.64],[.42,.5,.45],[.68,.36,.3],[.3,.37,.5],[.84,.82,.78],[.5,.42,.35],[.37,.39,.41],[.72,.66,.4],[.5,.56,.36]].some(f => dmax(f, po.wf) < 0.08), 'Streifenwagen ohne eigene Farbe (kein __k3autoFarbe oder kein Wagen da: ' + po.wagen + ')');
    }
  }
  ok('SP0', seite.length === 0, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  const sha = require('crypto').createHash('sha1').update(require('fs').readFileSync(datei)).digest('hex').slice(0, 12);
  console.log('Datei ' + datei + ' (sha1 ' + sha + ')' + (GP ? ' – GEGENPROBE ' + GP : ''));
  for (const l of info) console.log('  ' + l);
  let gruen = 0; const alle = Object.keys(E);
  for (const k of alle) { if (!E[k].length) { gruen++; console.log(k + ' grün'); } else console.log(k + ' ROT: ' + E[k].slice(0, 4).join(' · ')); }
  console.log('ERGEBNIS: ' + gruen + ' von ' + alle.length + (gruen === alle.length ? ' – ALLES GRÜN' : ''));
  await br.close();
  const ziel = GP === 'spiegel' ? 'SP1' : GP === 'gleich' ? 'SP3' : null;
  process.exit(ziel ? (E[ziel].length ? 0 : 1) : (gruen === alle.length ? 0 : 1));
})().catch(e => { console.log('ABBRUCH ' + e); process.exit(3); });
function dmax(a, b) { return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }
function verschieden(a, b) { return dmax(a.ob, b.ob) > 0.3 || dmax(a.un, b.un) > 0.3 || Math.abs(a.s - b.s) / Math.max(a.s, b.s) > 0.06; }
function zaehle(a) { const o = {}; for (const x of a) o[x] = (o[x] || 0) + 1; return o; }
