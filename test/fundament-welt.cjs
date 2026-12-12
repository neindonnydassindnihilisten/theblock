// THE BLOCK – Prüfung FU10: das Fundament in der Spieldatei (Auftrag 2026-12-10-1832-fundament, Bauzettel docs/plan/bauzettel-fundament.md Abschnitt 5).
// Vor dem Einbau geschrieben (Regel „erst messen, dann bauen“); Ausgangswert an der Grundfassung vom 10.12., 14:40 (dort rot erwartet).
// Aufruf aus einem Arbeitsordner: node /home/user/theblock/test/fundament-welt.cjs [spieldatei] [--json]
// Läuft ohne Grafikkarte (Chromium mit SwiftShader): flüssiges Laufen prüft der Projektinhaber, hier nur die Logik über Rechenschritte.
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const datei = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || path.join(__dirname, '..', 'dist', 'der-block-fundament.html'));
const teile = [];                                   // [name, ok, info]
const pruefe = (name, ok, info = '') => { teile.push([name, !!ok, info]); };
const taste = (code, art = 'keydown') => `window.dispatchEvent(new KeyboardEvent('${art}',{code:'${code}',bubbles:true}))`;

async function oeffne(b, frage) {
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }), f = [];
  p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + frage);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); } catch (e) { f.push('lädt nicht in 240 s'); }
  const fe = await p.evaluate(() => window.__fehler || null); if (fe) f.push('__fehler: ' + fe);
  return { p, f };
}
const ev = async (p, fn, arg) => { try { return await p.evaluate(fn, arg); } catch (e) { return { fehler: e.message.split('\n')[0] }; } };

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // ---------- Seite 1: ?direkt=1 (ohne Starttafel), ohne Entwickler-Modus ----------
  const { p, f } = await oeffne(b, '?direkt=1');
  const hat = await ev(p, () => !!(window.__welt && window.__welt.uhr && typeof window.__welt.schritt === 'function'));
  pruefe('Fundament in der Spieldatei (window.__welt)', hat === true);
  // Schritt: 60 Runden je Spielsekunde; die Uhr läuft nur im Schritt
  const r = await ev(p, () => { const W = window.__welt, r0 = W.runde, t0 = W.uhr.t; __schritt(1 / 60, 60); return [W.runde - r0, W.uhr.t - t0]; });
  pruefe('fester Schritt: 1 s = 60 Runden, Uhr +30 s', Array.isArray(r) && r[0] === 60 && Math.abs(r[1] - 30) < 1e-6, JSON.stringify(r));
  // echte Bilder treiben die Welt (Runden steigen ohne Prüf-Haken)
  const rb = await ev(p, async () => { const r0 = window.__welt.runde; await new Promise(ok => setTimeout(ok, 2500)); return window.__welt.runde - r0; });
  pruefe('Bilder treiben den Schritt (Runden steigen in 2,5 s)', typeof rb === 'number' && rb > 0, String(rb));
  // Laufen mit der Taste der Tabelle (vor = KeyW)
  const lauf = await ev(p, (T) => { __sicht(1); const x = __sp.x, z = __sp.z; eval(T[0]); __schritt(1 / 60, 180); eval(T[1]); return Math.hypot(__sp.x - x, __sp.z - z); }, [taste('KeyW'), taste('KeyW', 'keyup')]);
  pruefe('Laufen mit W (3 s, mehr als 4 m)', typeof lauf === 'number' && lauf > 4, typeof lauf === 'number' ? lauf.toFixed(1) + ' m' : JSON.stringify(lauf));
  // Q und E drehen die Kamera nicht mehr (F4)
  for (const c of ['KeyQ', 'KeyE']) {
    const d = await ev(p, (T) => { __sicht(1); const g = __kam.gier; eval(T[0]); __schritt(1 / 60, 60); eval(T[1]); return __kam.gier - g; }, [taste(c), taste(c, 'keyup')]);
    pruefe(c.slice(3) + ' dreht nicht', d === 0, JSON.stringify(d));
  }
  // V reihum über drei Sichten (oben, Schulter, Ego), nie Flug; 1 bis 4 schalten keine Sicht (F5)
  const v = await ev(p, (T) => { __sicht(1); const m = [__kam.modus]; for (let i = 0; i < 4; i++) { eval(T[0]); eval(T[1]); m.push(__kam.modus); } return m; }, [taste('KeyV'), taste('KeyV', 'keyup')]);
  pruefe('V wechselt reihum 1 → 2 → 0 → 1 → 2', JSON.stringify(v) === '[1,2,0,1,2]', JSON.stringify(v));
  const ziff = await ev(p, (T) => { __sicht(1); const m = []; for (const c of T) { window.dispatchEvent(new KeyboardEvent('keydown', { code: c })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c })); m.push(__kam.modus); } return m; }, ['Digit1', 'Digit2', 'Digit3', 'Digit4']);
  pruefe('1 bis 4 schalten keine Sicht', JSON.stringify(ziff) === '[1,1,1,1]', JSON.stringify(ziff));
  // Entwickler-Tasten ohne Entwickler-Modus: wirkungslos (U, K, H, N, X)
  const ohne = await ev(p, (T) => {
    const W = window.__welt, t0 = W.uhr.t; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyU' }));
    const u = W.uhr.t - t0; __sicht(1); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyK' })); const k = __kam.modus;
    const devZu = document.getElementById('dev').classList.contains('zu'), devSicht = getComputedStyle(document.getElementById('dev')).display;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyH' }));
    const h = getComputedStyle(document.getElementById('dev')).display !== 'none' && !document.getElementById('dev').classList.contains('zu');
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyN' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyN' })); const n = document.getElementById('namen').style.display === 'block';
    // X halten: Schnelllauf; ohne Entwickler-Modus gleich weit wie ohne X
    const weg = (mitX) => { __sprung(0); const x = __sp.x, z = __sp.z; if (mitX) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyX' })); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); __schritt(1 / 60, 60);
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyX' })); return Math.hypot(__sp.x - x, __sp.z - z); };
    const a = weg(false), x = weg(true);
    return { u, k, h, n, a: +a.toFixed(2), x: +x.toFixed(2), devSicht, devZu };
  });
  pruefe('ohne Entwickler-Modus: U, K, H, N, X wirkungslos', ohne && ohne.u === 0 && ohne.k === 1 && !ohne.h && !ohne.n && Math.abs(ohne.a - ohne.x) < 0.01, JSON.stringify(ohne));
  // Esc: Pause hält Uhr und Schritt an (echte Taste über Playwright), Esc noch einmal: weiter
  let pz = null;
  try {
    await p.keyboard.press('Escape');
    const a = await ev(p, async () => { const W = window.__welt, t0 = W.uhr.t, r0 = W.runde; await new Promise(ok => setTimeout(ok, 2000)); return { an: W.pausiert, dt: W.uhr.t - t0, dr: W.runde - r0, tafel: window.__tafel && window.__tafel() }; });
    await p.keyboard.press('Escape');
    const c = await ev(p, async () => { const W = window.__welt, t0 = W.uhr.t; await new Promise(ok => setTimeout(ok, 2000)); return { an: W.pausiert, dt: W.uhr.t - t0, tafel: window.__tafel && window.__tafel() }; });
    pz = { a, c };
  } catch (e) { pz = { fehler: e.message.split('\n')[0] }; }
  pruefe('Esc: Pause hält die Uhr an, Esc noch einmal läuft weiter', pz && pz.a && pz.a.an === true && pz.a.dt === 0 && pz.a.dr === 0 && pz.a.tafel === 'pause' && pz.c && pz.c.an === false && pz.c.dt > 0 && !pz.c.tafel, JSON.stringify(pz));
  // Entwickler-Modus (Schalter wie im Pausenmenü): U = +1 h über den Zeitsprung, K = Flug an und aus, H = Hilfen, Sprungpunkt geht
  const mit = await ev(p, () => {
    const W = window.__welt; window.__entwickler(true); let gerufen = 0; const s = W.springe.bind(W); W.springe = (...a) => { gerufen++; return s(...a); };
    const t0 = W.uhr.t; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyU' })); const u = W.uhr.t - t0; W.springe = s;
    __sicht(1); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyK' })); const k1 = __kam.modus;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyK' })); const k2 = __kam.modus;
    const d = document.getElementById('dev'); const zu0 = d.classList.contains('zu'); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyH' }));
    const h = getComputedStyle(d).display !== 'none' && d.classList.contains('zu') !== zu0;
    const i = D.orte.findIndex((o, j) => j > 0 && o.k === 'Stadt ansehen'); const knopf = [...document.querySelectorAll('#devliste button')].find(b => b.title === D.orte[i].n); if (knopf) knopf.click();
    const sprung = knopf ? Math.hypot(__sp.x - D.orte[i].x, __sp.z - D.orte[i].z) : -1;
    return { u, gerufen, k1, k2, h, sprung: +sprung.toFixed(2) };
  });
  pruefe('Entwickler-Modus: U +1 h über springe, K Flug an/aus, H Hilfen, Sprungpunkt', mit && mit.u === 3600 && mit.gerufen === 1 && mit.k1 === 3 && mit.k2 === 1 && mit.h && mit.sprung >= 0 && mit.sprung < 0.5, JSON.stringify(mit));
  // Flug: Leertaste hoch, Strg links runter (nur Entwickler-Modus)
  const fl = await ev(p, () => { __sicht(1); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyK' }));
    const y0 = __flug.y; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); __schritt(1 / 60, 60); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })); const y1 = __flug.y;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ControlLeft' })); __schritt(1 / 60, 30); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ControlLeft' })); const y2 = __flug.y;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyK' })); return { hoch: +(y1 - y0).toFixed(1), runter: +(y2 - y1).toFixed(1), m: __kam.modus }; });
  pruefe('Flug: Leertaste hoch, Strg links runter', fl && fl.hoch > 5 && fl.runter < -2 && fl.m === 1, JSON.stringify(fl));
  // Speichern und Laden: Stand im Browser, Sicherung des vorigen, Prüfsumme gleich, veränderter Stand wird abgelehnt
  const sp = await ev(p, () => {
    const W = window.__welt; window.__entwickler(false); localStorage.clear();
    const s1 = window.__speichern(); const s2 = window.__speichern(); const keys = Object.keys(localStorage).sort();
    const x = __sp.x, z = __sp.z, summe = W.pruefsumme(), t = W.uhr.t;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); __schritt(1 / 60, 120); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
    const weg = Math.hypot(__sp.x - x, __sp.z - z); const l = window.__laden(); const zurueck = Math.hypot(__sp.x - x, __sp.z - z), gleich = W.pruefsumme() === summe && W.uhr.t === t;
    // verändern: Spielerstelle im gespeicherten Text verschieben, Siegel bleibt alt → abgelehnt, nichts geändert
    const k = keys.find(q => !/vorher|sicherung/i.test(q)); const txt = localStorage.getItem(k), d = JSON.parse(txt); const sys = d.teile.spieler; if (sys) sys.x += 50; localStorage.setItem(k, JSON.stringify(d));
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); __schritt(1 / 60, 30); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
    const vor = [__sp.x, __sp.z], l2 = window.__laden(), danach = [__sp.x, __sp.z]; localStorage.setItem(k, txt);
    return { s1: s1 && s1.ok, s2: s2 && s2.ok, keys, weg: +weg.toFixed(1), l: l && l.ok, zurueck: +zurueck.toFixed(3), gleich, verfaelscht: l2, unveraendert: vor[0] === danach[0] && vor[1] === danach[1] };
  });
  pruefe('Speichern/Laden: Stand und Sicherung, gleiche Prüfsumme, veränderter Stand abgelehnt', sp && sp.s1 && sp.s2 && sp.keys && sp.keys.length === 2 && sp.weg > 2 && sp.l && sp.zurueck < 1e-6 && sp.gleich && sp.verfaelscht && sp.verfaelscht.ok === false && sp.unveraendert, JSON.stringify(sp));
  // Befunde des zweiten Prüfers: Bodenhöhe „steht“ reist im Spielstand mit (Brückenplatte, Befund 1); Prüf-Haken __taste da (Befund 2)
  const st1 = await ev(p, () => { __steht(-1.5); const s = window.__speichern(); __steht(7); const l = window.__laden(); return { s: s.ok, l: l.ok, steht: __steht(), taste: typeof window.__taste }; });
  pruefe('Laden stellt die Bodenhöhe wieder her (unter der Brücke bleibt unten); __taste da', st1 && st1.s && st1.l && st1.steht === -1.5 && st1.taste === 'object', JSON.stringify(st1));
  // Schutzfrage beim Schließen
  const schutz = await ev(p, () => window.__schutz === true);
  pruefe('Schutzfrage „Seite verlassen?“ gesetzt', schutz === true, String(schutz));
  // Uhr der Licht-Schicht geht nur vorwärts über den Zeitsprung
  const lu = await ev(p, () => { const W = window.__welt, t0 = W.uhr.t; window.__uhr.t = t0 + 7200; const a = W.uhr.t - t0; window.__uhr.t = t0; const b2 = W.uhr.t - t0; return { vor: a, zurueck: b2 }; });
  pruefe('Uhr-Haken des Lichts: vorwärts als Zeitsprung, rückwärts abgelehnt', lu && lu.vor === 7200 && lu.zurueck === 7200, JSON.stringify(lu));
  // ---------- Reste aus Bauzettel 5c „Offen gelassen“ (Auftrag 2026-12-12-0123-fundament-rest; vor dem Bau geschrieben, Ausgangswert an der Fassung vom 10.12. rot) ----------
  // Zweimal Esc kurz hintereinander: Pause an und gleich wieder aus (beide zählen). Nur wenn der Browser selbst die Maus freigegeben hat, zählt dieselbe Taste 0,35 s lang nicht.
  const esc2 = await ev(p, async () => {
    const W = window.__welt, esc = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }));
    window.__pause(false); esc(); const a = W.pausiert; esc(); const b2 = W.pausiert;                      // von der Taste: beide zählen
    document.dispatchEvent(new Event('pointerlockchange')); const c = W.pausiert; esc(); const d = W.pausiert;   // vom Browser: dieselbe Taste zählt nicht
    await new Promise(ok => setTimeout(ok, 450)); esc(); const e2 = W.pausiert;
    return { a, b: b2, c, d, e: e2 };
  });
  pruefe('zweimal Esc schnell: beide zählen; nach Freigabe der Maus durch den Browser zählt Esc 0,35 s nicht', esc2 && esc2.a === true && esc2.b === false && esc2.c === true && esc2.d === true && esc2.e === false, JSON.stringify(esc2));
  // Scheitert das Laden, bleiben die Probe-Punkte an; gelingt es, sind sie aus (sie stehen nicht im Spielstand)
  const pl = await ev(p, () => {
    const W = window.__welt; window.__entwickler(true); localStorage.clear(); const s = window.__speichern();
    const knopf = [...document.querySelectorAll('#devliste button')].find(b2 => /Probe-Punkte/.test(b2.textContent)); if (!knopf) return { fehler: 'kein Knopf Probe-Punkte' };
    const proben = () => [...W.stufen.f.keys()].filter(k => k.startsWith('probe')).length;   /* nur die Probe-Punkte zählen: mit Stufe 2 stehen auch Leute in den Stufen */
    knopf.click(); const an0 = proben();
    const txt = localStorage.getItem('theblock.spielstand'), d = JSON.parse(txt); d.teile.spieler.x += 50; localStorage.setItem('theblock.spielstand', JSON.stringify(d));
    const l1 = window.__laden(), nachFehl = proben(), sys1 = W.systeme.some(q => q.name === 'probe');
    localStorage.setItem('theblock.spielstand', txt); const l2 = window.__laden(), nachGut = proben(), sys2 = W.systeme.some(q => q.name === 'probe');
    window.__entwickler(false);
    return { s: s.ok, an0, l1: l1.ok, nachFehl, sys1, l2: l2.ok, nachGut, sys2 };
  });
  pruefe('Laden gescheitert: Probe-Punkte bleiben an; Laden gelungen: aus', pl && pl.s && pl.an0 === 3500 && pl.l1 === false && pl.nachFehl === 3500 && pl.sys1 === true && pl.l2 === true && pl.nachGut === 0 && pl.sys2 === false, JSON.stringify(pl));
  // Anzeige „Fundament: … Schritte, … ms“ im Entwickler-Modus misst wirklich (stand bis 12.12. hinter einem Zeilenkommentar und zeigte immer 0; gefunden von tools/pruef_kommentar.py)
  const mess = await ev(p, async () => { window.__entwickler(true); window.__pause(false); let n = 0, txt = '';
    for (let i = 0; i < 40 && n === 0; i++) { await new Promise(ok => setTimeout(ok, 250)); txt = document.getElementById('mess').textContent; const m = /(\d+) Schritte/.exec(txt); if (m) n = Math.max(n, +m[1]); }
    window.__entwickler(false); return { n, txt: txt.slice(-90) }; });
  pruefe('Entwickler-Anzeige zählt die Schritte je Bild (nicht immer 0)', mess && mess.n > 0, JSON.stringify(mess));
  const fehler1 = await ev(p, () => window.__welt ? window.__welt.fehlerZahl : -1);
  pruefe('Seite 1 ohne Fehler (Browser und Fundament)', f.length === 0 && fehler1 === 0, JSON.stringify(f.slice(0, 3)) + ' Fundament-Fehler ' + fehler1);
  await p.close();
  // ---------- Seite 2: ohne direkt, mit ?entwickler=1: Starttafel, Welt steht, „Im Fenster spielen“ startet ----------
  const s2 = await oeffne(b, '?entwickler=1');
  const st = await ev(s2.p, async () => { const W = window.__welt; const t0 = W && W.uhr.t; await new Promise(ok => setTimeout(ok, 1500)); return { tafel: window.__tafel && window.__tafel(), steht: W && W.uhr.t === t0, entw: window.__entwickler && window.__entwickler() }; });
  let los = null;
  try { await s2.p.click('#tafel [data-los="fenster"]', { timeout: 60000 }) /* ohne Grafikkarte dauert ein Klick hier rund 6 s */; los = await ev(s2.p, async () => { const t0 = window.__welt.uhr.t; await new Promise(ok => setTimeout(ok, 2000)); return { tafel: window.__tafel(), laeuft: window.__welt.uhr.t > t0 }; }); }
  catch (e) { los = { fehler: e.message.split('\n')[0] }; }
  pruefe('Starttafel: Welt steht bis zum Knopf, dann läuft sie; ?entwickler=1 schaltet den Modus', st && st.tafel === 'start' && st.steht && st.entw === true && los && !los.tafel && los.laeuft, JSON.stringify({ st, los }));
  pruefe('Seite 2 ohne Fehler', s2.f.length === 0, JSON.stringify(s2.f.slice(0, 3)));
  await s2.p.close();
  // ---------- Seiten 3 und 4: Prüfadressen (?ort, ?x, ?z, ?uhr, ?gier, ?neig) wirken nur mit ?entwickler=1 (Bauzettel 5c, erster offener Punkt) ----------
  const adr = async (frage) => { const s = await oeffne(b, frage); const r = await ev(s.p, () => ({ x: __sp.x, z: __sp.z, start: [D.start[0], D.start[1]], ort: [D.orte[5].x, D.orte[5].z], stunde: window.__welt.uhr.stunde, gier: __kam.gier, start2: D.start[2] })); await s.p.close(); return { r, f: s.f }; };
  const a3 = await adr('?direkt=1&ort=5&uhr=11&gier=2.5'), a4 = await adr('?direkt=1&entwickler=1&ort=5&uhr=11');
  const nah = (r, q) => !!r && Array.isArray(q) && Math.hypot(r.x - q[0], r.z - q[1]) < 0.5;
  pruefe('Prüfadressen ohne Entwickler-Modus wirkungslos (Start, 8 Uhr)', a3.r && nah(a3.r, a3.r.start) && !nah(a3.r, a3.r.ort) && a3.r.stunde === 8 && a3.r.gier === a3.r.start2 && a3.f.length === 0, JSON.stringify(a3));
  pruefe('Prüfadressen mit ?entwickler=1 wirken (Sprungpunkt 5, 11 Uhr)', a4.r && nah(a4.r, a4.r.ort) && a4.r.stunde === 11 && a4.f.length === 0, JSON.stringify(a4));
  await b.close();
  const gruen = teile.filter(t => t[1]).length, ok = gruen === teile.length;
  if (process.argv.includes('--json')) console.log(JSON.stringify({ ok, teile }));
  else { for (const [n, o, i] of teile) console.log(`${o ? 'grün' : 'ROT '} ${n}${i ? '\n      ' + i : ''}`); console.log(`FU10 ${ok ? 'grün' : 'ROT'}: ${gruen} von ${teile.length} Teilen (${path.basename(datei)})`); }
  process.exit(ok ? 0 : 1);
})();
