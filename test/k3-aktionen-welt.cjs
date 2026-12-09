// THE BLOCK – Welttest der Aktionsschicht in der Spieldatei (Strang M, Paket M1c; Auftrag 2026-12-09-0718-m1c; Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 9).
// Vor dem Einbau geschrieben (Regel 14). Aufruf aus einem Arbeitsordner:
//   node --max-old-space-size=6000 /home/claude/theblock/test/k3-aktionen-welt.cjs <datei> [--gegenprobe=<art>] [--ohne-node]
//  AW0 lädt ohne Seitenfehler, Schicht window.__aktionen da
//  AW1 T vollständig: jeder Kurzname, den eine gebaute Handlung braucht (aus HANDLUNGEN des Kerns), steht in T; T benutzt die Objekte der Probe-Dateien (keine zweite Welt)
//  AW2 Gleichlauf: an jedem Sprungpunkt „Test: Aktion – …“ steht die Figur dort (W.spieler, < 0,5 m), die Handlung des Sprungpunkts wird angeboten, und die Ort-Angebote
//      der Seite sind dieselben wie in Node (gesamt.js + gesamt_c.js + aktionen.js auf D derselben Datei, gleiche Uhr, gleiche Stelle)
//  AW3 Hinweis „[E] …“ zeigt das oberste Angebot (Ort, Person, Lage) der Schicht; an einer Stelle ohne solches Angebot kein Hinweis
//  AW4 E führt das oberste Angebot aus (Zähler der Schicht +1, letzte Handlung = oberste), die Kamera dreht dabei nicht; ohne Angebot dreht E die Kamera wie bisher
//  AW5 Menü L: Einträge der Schicht (Gruppen „Aktion …“), keine Knopf-Einträge der alten Tabelle; ein Klick auf einen Eintrag führt die Handlung über die Schicht aus
//  AW6 im Kampfgelände der Kampfprobe gehört E dem Kampf (Schicht zählt nicht)
//  AW7 Varianten: jede gebaute Handlung mit Argument hat Varianten; an den Sprungpunkten versteht der Kern die erste Variante (Einzahlen, Waffe kaufen: ok)
// --gegenprobe=<art> öffnet die Seite mit ?aktionenGegenprobe=<art>; Rückgabewert 0, wenn die erwartete Prüfung rot wird (hinweis→AW3, e→AW4, menue→AW5, teil→AW1, ort→AW2, kampf→AW6, variante→AW7)
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const OHNE_NODE = ARGV.includes('--ohne-node');
const ERWARTET = { hinweis: 'AW3', e: 'AW4', menue: 'AW5', teil: 'AW1', ort: 'AW2', kampf: 'AW6', variante: 'AW7' };
if (!datei) { console.log('Aufruf: node k3-aktionen-welt.cjs <datei> [--gegenprobe=<art>] [--ohne-node]'); process.exit(2); }
const PRUEF = ['AW0', 'AW1', 'AW2', 'AW3', 'AW4', 'AW5', 'AW6', 'AW7'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };

function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync('aktionen-welt.txt', beleg.join('\n') + '\n');
}

// ---------- Node-Welt derselben Datei (für AW2) ----------
function nodeWelt(html, uhr, saat) {
  const DIR = path.join(ROOT, 'src/k3'), lade = n => require(path.join(DIR, n + '.js'));
  const KERNE = { K3: 'fundament', G3: 'geld', W3: 'wirtschaft', LW: 'lieferwagen', B3: 'betriebe', V3: 'verkehr', FU: 'fuss', L3: 'leute', N3: 'npc', M2: 'npc2', P3: 'polizei', P2: 'polizei2', OE: 'oepnv', MF: 'mitfahren', TX: 'taxi', SB: 'strassenbahn',
    AR: 'arbeit', KK: 'kleinkram', AU: 'aufstieg', IM: 'immobilien', WA: 'ware', LA: 'labor', FD: 'fund', FM: 'flohmarkt', TF: 'telefon', SU: 'sucht', RA: 'rausch', SP: 'spielstand', KU: 'kurier', VL: 'verkehrsleute', PW: 'polizeiwagen', AK: 'autoklau', SC: 'schaden', AH: 'autohaendler', RN: 'rennen',
    LB: 'leben', NK: 'nahkampf', SK: 'schuss', KR: 'kampfreaktion', CR: 'crews', SZ: 'szenen', IV: 'inventar', WF: 'wurf', ER: 'ermittlung' };
  const M = {}; for (const [k, n] of Object.entries(KERNE)) M[k] = lade(n);
  const GS = lade('gesamt'), GC = lade('gesamt_c'), AK3 = lade('aktionen');
  const i = html.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, Dtxt = null;
  for (let j = i; j < html.length; j++) { const c = html[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { Dtxt = html.slice(i, j + 1); break; } } }
  const D = JSON.parse(Dtxt), T = GS.baue(M, D, { saat, start: uhr, messen: false });
  GC.haenge_an(M, D, T);
  return { T, D, A: new AK3.Aktionen({ T, daten: D }) };
}
// Angebote, die nur von festen Orten abhängen (Bewegliches – Personen, Börsen, Fundstellen, Stände, Unterschlupfe, Taxi in Sicht – unterscheidet sich zwischen zwei Welten)
const BEWEGLICH = new Set(['person', 'boerse', 'fund', 'stand', 'flohplatz', 'unterschlupf', 'taxi', 'ueberall', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam']);
const ortAngebote = A => { const r = []; for (const x of A.handlungen) { if (!x.tue || BEWEGLICH.has(x.wo)) continue; const Z = A.ziele(x); if (Z.length) r.push(x.id + '@' + Z[0].id); } return r.sort(); };

(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  log('=== Welttest Aktionsschicht (test/k3-aktionen-welt.cjs) · ' + path.basename(datei) + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  await p.goto('file://' + path.resolve(datei) + '?uhr=11' + (GEGEN ? '&aktionenGegenprobe=' + GEGEN : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 });
  await p.waitForTimeout(3000);
  // AW0
  const da = await p.evaluate(() => typeof window.__aktionen === 'function' && !!window.__aktionen());
  ok('AW0', !seite.length, 'Seitenfehler: ' + seite.join(' | '));
  ok('AW0', da, 'window.__aktionen fehlt (Schicht nicht eingebaut)');
  if (!da) { await br.close(); for (const n of PRUEF.slice(1)) ok(n, false, 'Schicht fehlt'); return ende(); }
  // AW1
  const t1 = await p.evaluate(() => { const S = window.__aktionen(), T = S.T, kurz = x => (x.aufruf ? x.aufruf.split('.')[0] : '');
    const noetig = [...new Set(S.A.handlungen.filter(x => x.tue).map(kurz))].sort(), fehlt = noetig.filter(k => !T[k]);
    const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
    const gleich = { G: T.G === teil('geld').g, Wi: T.Wi === teil('wirtschaft').w, Q: T.Q === teil('polizei2').Q, Sw: !T.Sw || T.Sw === teil('schuss').S, Ar: T.Ar === teil('ausbauA').a2.ar, L: T.L === teil('leben').L };
    return { noetig, fehlt, gleich, sp: T.W === window.__k3().W }; });
  log('AW1 nötig ' + t1.noetig.length + ' Teile: ' + t1.noetig.join(' ') + ' · fehlt: ' + (t1.fehlt.join(' ') || '–') + ' · gleiche Objekte: ' + JSON.stringify(t1.gleich));
  ok('AW1', t1.fehlt.length === 0, 'fehlt in T: ' + t1.fehlt.join(' '));
  ok('AW1', Object.values(t1.gleich).every(Boolean) && t1.sp, 'T benutzt nicht die Objekte der Seite: ' + JSON.stringify(t1.gleich));
  // Sprungpunkte
  const SP = await p.evaluate(() => D.orte.map((o, i) => ({ i, n: o.n, x: o.x, z: o.z, h: o.handlung || null })).filter(o => o.n.startsWith('Test: Aktion – ')));
  log('Sprungpunkte „Test: Aktion – …“: ' + SP.length + ' (' + SP.map(o => o.n.slice(15) + ' → ' + o.h).join(', ') + ')');
  ok('AW2', SP.length >= 6, 'nur ' + SP.length + ' Sprungpunkte „Test: Aktion – …“ (Soll ≥ 6)');
  await p.keyboard.press('Digit2'); await p.waitForTimeout(800);   // Sicht hinter der Figur (dort dreht E die Kamera)
  await p.evaluate(() => window.__geld().g.schoepfe('sp:bar', 300000, 's', 'entwickler'));   // Test: Geld für Käufe
  const hin = async i => { await p.evaluate(i => window.__sprung(i), i); await p.waitForTimeout(2500); };
  const lage = () => p.evaluate(() => { const S = window.__aktionen(), W = S.T.W, top = S.oberstes(), el = document.getElementById('aktHinweis');
    const sichtbar = !!el && getComputedStyle(el).display !== 'none' && el.textContent.trim() !== '';
    return { sp: { x: W.spieler.x, y: W.spieler.y }, fig: { x: __sp.x, z: __sp.z }, uhr: W.uhr.t, saat: W.saat, top: top ? { h: top.h, text: top.text } : null, hinweis: sichtbar ? el.textContent.trim() : '',
      orte: S.ortAngebote(), alle: S.A.angebote().map(a => a.h), z: S.A.z.ok + S.A.z.nein }; });
  const html = OHNE_NODE ? null : fs.readFileSync(datei, 'utf8');
  let NW = null;
  for (const o of SP) {
    await hin(o.i); const L = await lage();
    const d = Math.hypot(L.sp.x - L.fig.x, L.sp.y - L.fig.z), d0 = Math.hypot(L.fig.x - o.x, L.fig.z - o.z);
    log('  ' + o.n + ': Figur ' + L.fig.x.toFixed(1) + '/' + L.fig.z.toFixed(1) + ' (Sprungpunkt ' + d0.toFixed(2) + ' m, W.spieler ' + d.toFixed(2) + ' m) · oberstes ' + (L.top ? L.top.h : '–') + ' · Hinweis „' + L.hinweis + '“ · Ort-Angebote ' + L.orte.length);
    ok('AW2', d < 0.5, o.n + ': W.spieler ' + d.toFixed(2) + ' m neben der Figur');
    ok('AW2', !o.h || L.orte.some(q => q.startsWith(o.h + '@')) || L.alle.includes(o.h), o.n + ': Handlung ' + o.h + ' nicht angeboten (' + L.orte.join(' ') + ')');
    ok('AW3', !!L.top && L.hinweis === '[E] ' + L.top.text, o.n + ': Hinweis „' + L.hinweis + '“ statt „[E] ' + (L.top && L.top.text) + '“');
    if (!OHNE_NODE) {
      try {
        if (!NW) NW = nodeWelt(html, L.uhr, L.saat);
        NW.T.W.uhr.t = L.uhr; NW.T.W.spieler.x = L.sp.x; NW.T.W.spieler.y = L.sp.y; NW.A.neu_orte();
        const n = ortAngebote(NW.A), nur_s = L.orte.filter(q => !n.includes(q)), nur_n = n.filter(q => !L.orte.includes(q));
        log('    Node: ' + n.length + ' Ort-Angebote' + (nur_s.length || nur_n.length ? ' · nur Seite: ' + nur_s.join(' ') + ' · nur Node: ' + nur_n.join(' ') : ' – gleich'));
        ok('AW2', !nur_s.length && !nur_n.length, o.n + ': Seite ≠ Node (nur Seite ' + nur_s.join(' ') + '; nur Node ' + nur_n.join(' ') + ')');
      } catch (e) { ok('AW2', false, 'Node-Welt: ' + e.message); }
    }
  }
  // AW3/AW4 ohne Angebot: eine Stelle suchen, an der kein Ort-, Personen- oder Lage-Angebot steht (Sprungpunkte der Datei der Reihe nach)
  const leer = await p.evaluate(async () => { for (let i = 0; i < D.orte.length; i++) { const o = D.orte[i]; if (/Kampf/.test(o.n)) continue; window.__sprung(i); await new Promise(r => setTimeout(r, 400));
    if (!window.__aktionen().oberstes()) return { i, n: o.n }; } return null; });
  if (!leer) { ok('AW3', false, 'keine Stelle ohne Angebot gefunden'); ok('AW4', false, 'keine Stelle ohne Angebot gefunden'); }
  else {
    await hin(leer.i); const L = await lage();
    log('  ohne Angebot: ' + leer.n + ' · oberstes ' + (L.top ? L.top.h : '–') + ' · Hinweis „' + L.hinweis + '“');
    ok('AW3', !L.top && L.hinweis === '', 'ohne Angebot: Hinweis „' + L.hinweis + '“');
    const g0 = await p.evaluate(() => kam.gier); await p.keyboard.down('KeyE'); await p.waitForTimeout(900); await p.keyboard.up('KeyE'); await p.waitForTimeout(300);
    const g1 = await p.evaluate(() => kam.gier), z1 = (await lage()).z;
    log('  ohne Angebot E: Kamera ' + g0.toFixed(3) + ' → ' + g1.toFixed(3) + ' · Zähler ' + L.z + ' → ' + z1);
    ok('AW4', Math.abs(g1 - g0) > 0.01, 'ohne Angebot dreht E die Kamera nicht (abgefangen)');
    ok('AW4', z1 === L.z, 'ohne Angebot hat E etwas ausgeführt');
  }
  // AW4 mit Angebot: am Sprungpunkt mit einer Handlung ohne Argument
  const ohneArg = await p.evaluate(SP => { const S = window.__aktionen(); return SP.find(o => o.h && !S.varianten(o.h)) || null; }, SP);
  if (!ohneArg) ok('AW4', false, 'kein Sprungpunkt mit Handlung ohne Argument');
  else {
    await hin(ohneArg.i); const L = await lage();
    const g0 = await p.evaluate(() => kam.gier); await p.keyboard.down('KeyE'); await p.waitForTimeout(900); await p.keyboard.up('KeyE'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const S = window.__aktionen(); return { gier: kam.gier, z: S.A.z.ok + S.A.z.nein, letzte: S.letzte(), meld: (document.getElementById('spielMeldung') || {}).textContent || '' }; });
    log('  E bei ' + ohneArg.n + ': oberstes ' + (L.top && L.top.h) + ' · Zähler ' + L.z + ' → ' + r.z + ' · letzte ' + JSON.stringify(r.letzte) + ' · Kamera ' + g0.toFixed(3) + ' → ' + r.gier.toFixed(3) + ' · Meldung „' + r.meld + '“');
    ok('AW4', r.z === L.z + 1, 'E: Zähler ' + L.z + ' → ' + r.z + ' (Soll +1)');
    ok('AW4', !!(r.letzte && L.top && r.letzte.h === L.top.h), 'E führte ' + JSON.stringify(r.letzte) + ' aus statt ' + (L.top && L.top.h));
    ok('AW4', Math.abs(r.gier - g0) < 1e-6, 'E dreht mit Angebot die Kamera (' + g0 + ' → ' + r.gier + ')');
    ok('AW4', r.meld.length > 0, 'keine Meldung nach E');
  }
  // AW5 Menü L
  if (ohneArg) {
    await hin(ohneArg.i); const L = await lage();
    await p.keyboard.press('KeyL'); await p.waitForTimeout(800);
    const m = await p.evaluate(() => { const M = document.getElementById('spielMenue'); if (!M || M.style.display === 'none') return null;
      return { gr: [...M.querySelectorAll('.gr')].map(e => e.textContent), e: [...M.querySelectorAll('.e')].map(e => ({ i: +e.dataset.i, t: e.textContent })) }; });
    if (!m) ok('AW5', false, 'Menü L öffnet nicht');
    else {
      const fremd = m.gr.filter(g => !/^Aktion/.test(g) && g !== 'Spiel' && g !== 'Ziel setzen (nächster Ort)');
      log('  Menü L: Gruppen ' + m.gr.join(' | ') + ' · ' + m.e.length + ' Einträge');
      ok('AW5', !fremd.length, 'Gruppen außerhalb der Schicht: ' + fremd.join(' | '));
      const texte = await p.evaluate(() => window.__aktionen().A.angebote().map(a => a.text));
      const fehlt = texte.filter(t => !m.e.some(e => e.t.includes(t)));
      ok('AW5', !fehlt.length, 'Angebote fehlen im Menü: ' + fehlt.join(' | '));
      const ziel = await p.evaluate(h => { const S = window.__aktionen(), M = document.getElementById('spielMenue'), t = S.A.je.get(h).text; const e = [...M.querySelectorAll('.e')].find(q => q.textContent.includes(t)); return e ? +e.dataset.i : -1; }, L.top && L.top.h);
      if (ziel < 0) ok('AW5', false, 'oberstes Angebot nicht im Menü');
      else {
        await p.evaluate(i => document.querySelector('#spielMenue .e[data-i="' + i + '"]').click(), ziel); await p.waitForTimeout(500);
        const r = await p.evaluate(() => { const S = window.__aktionen(); return { z: S.A.z.ok + S.A.z.nein, letzte: S.letzte(), zu: document.getElementById('spielMenue').style.display === 'none' }; });
        log('  Menü-Klick: Zähler ' + L.z + ' → ' + r.z + ' · letzte ' + JSON.stringify(r.letzte));
        ok('AW5', r.z === L.z + 1 && r.letzte && r.letzte.h === L.top.h, 'Klick führte nicht über die Schicht aus: ' + JSON.stringify(r));
      }
      await p.evaluate(() => { const S = window.__spiel(); if (S) S.menueZu(); });
    }
  } else ok('AW5', false, 'kein Sprungpunkt für das Menü');
  // AW6 Kampfgelände
  const kampf = await p.evaluate(() => D.orte.findIndex(o => o.n === 'Test: Kampf'));
  if (kampf < 0) { ok('AW6', true, ''); log('  AW6: kein Kampfgelände in der Datei (MH_H aus) – entfällt'); }
  else {
    await hin(kampf); await p.waitForTimeout(1500);
    const z0 = (await lage()).z, k0 = await p.evaluate(() => (window.__kampf ? window.__kampf().aktiv : null));
    await p.keyboard.press('KeyE'); await p.waitForTimeout(800);
    const z1 = (await lage()).z;
    log('  Kampfgelände: Kampf aktiv ' + k0 + ' · Zähler ' + z0 + ' → ' + z1);
    ok('AW6', k0 === true, 'Kampfgelände nicht aktiv am Sprungpunkt');
    ok('AW6', z1 === z0, 'E im Kampfgelände von der Schicht ausgeführt');
  }
  // AW7 Varianten
  const v = await p.evaluate(() => { const S = window.__aktionen(), r = { ohne: [], je: {} };
    for (const x of S.A.handlungen) { if (!x.tue) continue; const s = x.tue.toString(), m = s.match(/^\(?([^)=]*)\)?\s*=>/), ps = m ? m[1].split(',').map(t => t.trim()) : [];
      if (ps.length < 3 || !s.slice(m[0].length).includes(ps[2])) continue; const V = S.varianten(x.id); r.je[x.id] = V ? V.length : 0; if (!V) r.ohne.push(x.id); }
    return r; });
  log('AW7 Varianten je Handlung mit Argument: ' + Object.entries(v.je).map(([k, n]) => k + ' ' + n).join(', '));
  ok('AW7', !v.ohne.length, 'ohne Varianten: ' + v.ohne.join(' '));
  for (const [h, pruef] of [['einzahlen', r => r.ok], ['waffe_kaufen', r => r.ok]]) {
    const o = SP.find(q => q.h === h); if (!o) { ok('AW7', false, 'kein Sprungpunkt für ' + h); continue; }
    await hin(o.i);
    const r = await p.evaluate(h => { const S = window.__aktionen(), V = S.varianten(h) || []; if (!V.length) return { ok: false, grund: 'keine Variante' }; try { const e = S.tue(h, V[0]); return { ok: e.ok, grund: e.grund, t: V[0].t }; } catch (e) { return { ok: false, grund: 'Absturz ' + e.message }; } }, h);
    log('  Variante ' + h + ' (' + r.t + '): ' + JSON.stringify(r));
    ok('AW7', pruef(r), h + ' mit erster Variante: ' + JSON.stringify(r));
  }
  ok('AW0', !seite.length, 'Seitenfehler im Lauf: ' + seite.join(' | '));
  try { await p.screenshot({ path: 'aktionen-welt' + (GEGEN ? '-' + GEGEN : '') + '.jpg', quality: 70 }); } catch (e) {}
  await br.close(); ende();
})().catch(e => { console.log('ABBRUCH ' + e.stack); for (const n of PRUEF) if (!E[n]) ok(n, false, 'Abbruch'); ende(); });
