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
const ERWARTET = { hinweis: 'AW3', e: 'AW4', menue: 'AW5', teil: 'AW1', ort: 'AW2', kampf: 'AW6', variante: 'AW7', feilschen: 'AW7', direkt: 'AW4' };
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
    LB: 'leben', NK: 'nahkampf', SK: 'schuss', KR: 'kampfreaktion', CR: 'crews', SZ: 'szenen', IV: 'inventar', WF: 'wurf', ER: 'ermittlung',
    /* MH-M M1b-10: Kerne der Pakete K1–K3 (gesamt_c.js hängt sie an, wenn sie da sind) – ohne sie bot die Seite Growhaus-Handlungen an, Node nicht (Basislauf auf F2) */ BA: 'basis', GH: 'growhaus', BAU: 'bauen' };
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
// MH-M M1b-10: nur machbare – erstes Ziel, an dem warum_nicht() keinen Grund nennt (wie die Schicht); dieselbe Rechnung läuft auf der Seite (__awOrte), verglichen wird Kern mit Kern
const ortAngebote = A => { const r = []; for (const x of A.handlungen) { if (!x.tue || BEWEGLICH.has(x.wo)) continue; const z = A.ziele(x).find(q => !A.warum_nicht(x.id, q.id)); if (z) r.push(x.id + '@' + z.id); } return r.sort(); };

(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  log('=== Welttest Aktionsschicht (test/k3-aktionen-welt.cjs) · ' + path.basename(datei) + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  await p.goto('file://' + path.resolve(datei) + '?uhr=11' + (GEGEN ? '&aktionenGegenprobe=' + GEGEN : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 });
  await p.waitForTimeout(3000);
  // MH-M M1b-10 (Auftrag 2026-12-10-0319-m1b): Soll aus dem Kern – A.ziele + A.warum_nicht (machbar.js), Auswahl-Handlungen nur mit mindestens einer machbaren Auswahl
  await p.evaluate(() => { window.__awSoll = () => { const S = window.__aktionen(); if (!S) return []; const A = S.A, LG = { fahrt_taxi: 1, fahrt_bus: 1, fahrt_tram: 1, drin: 1, gewahrsam: 1, taxi: 1 }, r = [];
      for (const x of A.handlungen) { if (!x.tue) continue; const z = A.ziele(x).find(q => !A.warum_nicht(x.id, q.id)); if (!z) continue;
        const V = S.varianten(x.id, x.wo === 'person' ? undefined : z.id); if (V && !V.length) continue;
        r.push({ h: x.id, text: x.text, d: z.d, rang: x.wo in LG ? 0 : x.wo === 'ueberall' ? 2 : 1 }); }
      return r.sort((a, b) => a.rang - b.rang || a.d - b.d || (a.h < b.h ? -1 : 1)); };
    const BEW = new Set(['person', 'boerse', 'fund', 'stand', 'flohplatz', 'unterschlupf', 'taxi', 'ueberall', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam']);
    window.__awOrte = () => { const A = window.__aktionen().A, r = []; for (const x of A.handlungen) { if (!x.tue || BEW.has(x.wo)) continue; const z = A.ziele(x).find(q => !A.warum_nicht(x.id, q.id)); if (z) r.push(x.id + '@' + z.id); } return r.sort(); }; });
  // AW0
  const da = await p.evaluate(() => typeof window.__aktionen === 'function' && !!window.__aktionen());
  ok('AW0', !seite.length, 'Seitenfehler: ' + seite.join(' | '));
  ok('AW0', da, 'window.__aktionen fehlt (Schicht nicht eingebaut)');
  if (!da) { await br.close(); for (const n of PRUEF.slice(1)) ok(n, false, 'Schicht fehlt'); return ende(); }
  // AW1
  const t1 = await p.evaluate(() => { const S = window.__aktionen(), T = S.T, kurz = x => (x.aufruf ? x.aufruf.split('.')[0] : '');
    const noetig = [...new Set(S.A.handlungen.filter(x => x.tue).map(kurz))].sort(), fehlt = noetig.filter(k => !T[k]);
    const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
    // eigene Tabelle: Kurzname → Objekt der Probe-Datei (nicht aus der Schicht abgeschrieben; Namen wie gesamt.js/gesamt_c.js)
    const AA = teil('ausbauA') || {}, a = (n, f) => (AA[n] ? AA[n][f] : undefined), q = (n, f) => { const t = teil(n); return t ? t[f] : undefined; };
    const SOLL = { G: q('geld', 'g'), Wi: q('wirtschaft', 'w'), Be: q('betriebe', 'b'), N2: q('npc2', 'n2'), Q: q('polizei2', 'Q'), O: q('oepnv', 'O'), MB: q('mitfahren', 'M'), TX: q('taxi', 'T'), S: q('strassenbahn', 'S'), MT: q('strassenbahn', 'M'),
      Ar: a('a2', 'ar'), Kk: a('a3', 'kk'), Im: a('a5', 'im'), Wa: a('a6', 'wa'), La: a('a6b', 'la'), Fd: a('a8', 'fd'), Fm: a('a8b', 'fm'), Tf: a('a9', 'tf'), Su: a('a10', 'su'), Ra: a('a10b', 'ra'), Ku: a('a7a', 'ku'), Sp: a('a11', 'sp'),
      AK: q('autoklau', 'AK'), SC: q('schaden', 'SC'), AH: q('autohaendler', 'AH'), RN: q('rennen', 'RN'), L: q('leben', 'L'), K: q('nahkampf', 'K'), Sw: q('schuss', 'S'), I: q('inventar', 'I'), Wf: q('wurf', 'X'),
      /* MH-M M1b-10: Pakete nach M1c – die Schichten geben ihr Objekt selbst zurück (basis_schicht.js, bau_schicht.js, growhaus_schicht.js) */ Ba: teil('basis'), Bau: teil('bau'), Gh: teil('growhaus') };
    const gleich = {}; for (const k of noetig) gleich[k] = k in SOLL ? (SOLL[k] !== undefined && T[k] === SOLL[k]) : 'ohne Soll';
    return { noetig, fehlt, gleich, sp: T.W === window.__k3().W }; });
  log('AW1 nötig ' + t1.noetig.length + ' Teile: ' + t1.noetig.join(' ') + ' · fehlt: ' + (t1.fehlt.join(' ') || '–') + ' · gleiche Objekte: ' + JSON.stringify(t1.gleich));
  ok('AW1', t1.fehlt.length === 0, 'fehlt in T: ' + t1.fehlt.join(' '));
  ok('AW1', Object.values(t1.gleich).every(v => v === true) && t1.sp, 'T benutzt nicht die Objekte der Seite: ' + JSON.stringify(t1.gleich));
  // Sprungpunkte
  const SP = await p.evaluate(() => D.orte.map((o, i) => ({ i, n: o.n, x: o.x, z: o.z, h: o.handlung || null })).filter(o => o.n.startsWith('Test: Aktion – ')));
  log('Sprungpunkte „Test: Aktion – …“: ' + SP.length + ' (' + SP.map(o => o.n.slice(15) + ' → ' + o.h).join(', ') + ')');
  ok('AW2', SP.length >= 6, 'nur ' + SP.length + ' Sprungpunkte „Test: Aktion – …“ (Soll ≥ 6)');
  await p.keyboard.press('Digit2'); await p.waitForTimeout(800);   // Sicht hinter der Figur (dort dreht E die Kamera)
  await p.evaluate(() => window.__geld().g.schoepfe('sp:bar', 300000, 's', 'entwickler'));   // Test: Geld für Käufe
  const hin = async i => { await p.evaluate(i => window.__sprung(i), i); await p.waitForTimeout(2500); };
  const lage = () => p.evaluate(() => { const S = window.__aktionen(), W = S.T.W, el = document.getElementById('aktHinweis');
    // Soll aus dem Kern: erstes machbares Angebot mit Rang < 2 (__awSoll, MH-M M1b-10); Zahl aller machbaren Angebote mit Rang < 2 (Lage 0, Ort/Person 1, überall 2)
    const SL = window.__awSoll(), K = SL.find(q => q.rang < 2), n = SL.filter(q => q.rang < 2).length, top = K ? { h: K.h, text: K.text } : null;
    const soll = top ? '[E] ' + top.text + (n > 1 ? ' (+' + (n - 1) + ', Auswahl)' : '') : '';
    const sichtbar = !!el && getComputedStyle(el).display !== 'none' && el.textContent.trim() !== '';
    return { sp: { x: W.spieler.x, y: W.spieler.y }, fig: { x: __sp.x, z: __sp.z }, uhr: W.uhr.t, saat: W.saat, top, n, soll, hinweis: sichtbar ? el.textContent.trim() : '',
      orte: S.ortAngebote(), kern: window.__awOrte(), bar: (() => { const t = S.T.G.stand('sp:bar'); return { s: t.s, w: t.w }; })(), alle: S.alle().map(a => a.h), z: S.A.z.ok + S.A.z.nein,
      grund: (() => { const h = (D.orte.find(o => Math.hypot(o.x - __sp.x, o.z - __sp.z) < 1 && o.n.startsWith('Test: Aktion – ')) || {}).handlung, x = h && S.A.je.get(h); if (!x) return null; const Z = S.A.ziele(x);
        return Z.length ? S.A.warum_nicht(h, Z[0].id) : 'kein Ziel in Reichweite'; })() }; });
  const html = OHNE_NODE ? null : fs.readFileSync(datei, 'utf8');
  let NW = null;
  for (const o of SP) {
    await hin(o.i); let L = await lage();
    // der Hinweis zeichnet alle 250 ms; ohne Grafikkarte und unter Last kann ein Zeichnen ausfallen – bis 10 s warten, dann gilt der Stand (Wartezeit steht im Beleg)
    const t0 = Date.now(); while (L.hinweis !== L.soll && Date.now() - t0 < 10000) { await p.waitForTimeout(500); L = await lage(); } if (Date.now() - t0 > 500) log('    (Hinweis nach ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
    const d = Math.hypot(L.sp.x - L.fig.x, L.sp.y - L.fig.z), d0 = Math.hypot(L.fig.x - o.x, L.fig.z - o.z);
    log('  ' + o.n + ': Figur ' + L.fig.x.toFixed(1) + '/' + L.fig.z.toFixed(1) + ' (Sprungpunkt ' + d0.toFixed(2) + ' m, W.spieler ' + d.toFixed(2) + ' m) · oberstes ' + (L.top ? L.top.h : '–') + ' · Hinweis „' + L.hinweis + '“ · Ort-Angebote ' + L.orte.length);
    ok('AW2', d < 0.5, o.n + ': W.spieler ' + d.toFixed(2) + ' m neben der Figur');
    // MH-M M1b-10: die Handlung des Sprungpunkts ist angeboten – oder der Kern nennt den Grund, warum sie jetzt nicht geht (dann steht sie zu Recht nicht da)
    const da2 = !o.h || L.orte.some(q => q.startsWith(o.h + '@')) || L.alle.includes(o.h);
    if (!da2) log('    ' + o.h + ' nicht angeboten – Grund des Kerns: ' + L.grund);
    ok('AW2', da2 || (!!L.grund && L.grund !== 'kein Ziel in Reichweite'), o.n + ': Handlung ' + o.h + ' nicht angeboten und ohne Grund (' + L.orte.join(' ') + ')');
    // die Schicht nimmt aus der Kern-Liste nur Handlungen ohne machbare Auswahl heraus
    const zuviel = L.orte.filter(q => !L.kern.includes(q));
    ok('AW2', !zuviel.length, o.n + ': Schicht bietet an, was der Kern nicht machbar nennt: ' + zuviel.join(' '));
    // MH-M M1b-10: geht am Sprungpunkt gerade nichts (z. B. Stelle annehmen ohne Ausbildung), ist „kein Hinweis“ das Soll – soll ist dann ''
    ok('AW3', L.hinweis === L.soll && (!!L.top || L.hinweis === ''), o.n + ': Hinweis „' + L.hinweis + '“ statt „' + L.soll + '“');
    if (!OHNE_NODE) {
      try {
        if (!NW) NW = nodeWelt(html, L.uhr, L.saat);
        NW.T.W.uhr.t = L.uhr; NW.T.W.spieler.x = L.sp.x; NW.T.W.spieler.y = L.sp.y; NW.A.neu_orte();
        // MH-M M1b-10: machbar hängt am Bargeld – die Seite bekam zu Beginn Testgeld; Node bekommt dasselbe nach (nur auffüllen, nie abziehen)
        const nb = NW.T.G.stand('sp:bar'); for (const k of ['s', 'w']) if (L.bar[k] > nb[k]) NW.T.G.schoepfe('sp:bar', L.bar[k] - nb[k], k, 'entwickler');
        const n = ortAngebote(NW.A), nur_s = L.kern.filter(q => !n.includes(q)), nur_n = n.filter(q => !L.kern.includes(q));
        log('    Node: ' + n.length + ' Ort-Angebote' + (nur_s.length || nur_n.length ? ' · nur Seite: ' + nur_s.join(' ') + ' · nur Node: ' + nur_n.join(' ') : ' – gleich'));
        ok('AW2', !nur_s.length && !nur_n.length, o.n + ': Seite ≠ Node (nur Seite ' + nur_s.join(' ') + '; nur Node ' + nur_n.join(' ') + ')');
      } catch (e) { ok('AW2', false, 'Node-Welt: ' + e.message); }
    }
  }
  // AW3/AW4 ohne Angebot: eine Stelle suchen, an der kein Ort-, Personen- oder Lage-Angebot steht (Sprungpunkte der Datei der Reihe nach)
  const leer = await p.evaluate(async () => { for (let i = 0; i < D.orte.length; i++) { const o = D.orte[i]; if (/Kampf/.test(o.n)) continue; window.__sprung(i); await new Promise(r => setTimeout(r, 400));
    if (!window.__awSoll().some(q => q.rang < 2)) return { i, n: o.n }; } return null; });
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
  const bar = () => p.evaluate(() => { const T = window.__geld().g.stand('sp:bar'); return T.s + T.w; });
  const meld = () => p.evaluate(() => { const a = document.getElementById('azMeld'); if (window.__anzeige && a) return [...a.querySelectorAll('.sp-kasten')].map(e => e.textContent).join(' · ');   /* seit U2: Meldungsreihe der Anzeige */ const m = document.getElementById('spielMeldung'); return m && m.style.display === 'block' ? m.textContent : ''; });
  const zaehler = () => p.evaluate(() => { const S = window.__aktionen(); return S.A.z.ok + S.A.z.nein; });
  const menueAuf = () => p.evaluate(() => { const M = document.getElementById('spielMenue'); return !!M && M.style.display === 'block'; });
  // AW4a: genau ein Angebot ohne Auswahl → E führt es aus (Sprungpunkt, an dem der Kern genau eins anbietet)
  let eins = null;
  for (const o of SP) { await hin(o.i); const L = await lage(); if (L.n === 1 && L.top && !(await p.evaluate(h => !!window.__aktionen().varianten(h), L.top.h))) { eins = { o, L }; break; } }
  if (!eins) ok('AW4', false, 'kein Sprungpunkt mit genau einem Angebot ohne Auswahl');
  else {
    const { o, L } = eins, b0 = await bar(), g0 = await p.evaluate(() => kam.gier);
    await p.keyboard.down('KeyE'); await p.waitForTimeout(900); await p.keyboard.up('KeyE'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const S = window.__aktionen(); return { gier: kam.gier, z: S.A.z.ok + S.A.z.nein, letzte: S.letzte() }; }), b1 = await bar(), m = await meld();
    log('  E bei ' + o.n + ' (ein Angebot ' + L.top.h + '): Zähler ' + L.z + ' → ' + r.z + ' · letzte ' + JSON.stringify(r.letzte) + ' · Kamera ' + g0.toFixed(3) + ' → ' + r.gier.toFixed(3) + ' · Bargeld ' + b0 + ' → ' + b1 + ' · Meldung „' + m + '“');
    ok('AW4', r.z === L.z + 1, 'E: Zähler ' + L.z + ' → ' + r.z + ' (Soll +1)');
    ok('AW4', !!(r.letzte && r.letzte.h === L.top.h), 'E führte ' + JSON.stringify(r.letzte) + ' aus statt ' + L.top.h);
    ok('AW4', Math.abs(r.gier - g0) < 1e-6, 'E dreht mit Angebot die Kamera (' + g0 + ' → ' + r.gier + ')');
    ok('AW4', m.length > 0 && (b1 === b0 ? !/Bargeld/.test(m) : /Bargeld/.test(m)), 'Meldung passt nicht zum Bargeld (' + b0 + ' → ' + b1 + '): „' + m + '“');
  }
  // AW4b: mehrere Angebote (Kiosk) → E öffnet das Menü und führt nichts aus (kein Kauf auf einen Tastendruck, Wahl W-M1-9)
  const kiosk = SP.find(o => o.h === 'kippen_kaufen');
  if (!kiosk) ok('AW4', false, 'kein Sprungpunkt Kiosk');
  else {
    await hin(kiosk.i); const L = await lage(); const b0 = await bar();
    await p.keyboard.press('KeyE'); await p.waitForTimeout(700);
    const auf = await menueAuf(), z1 = await zaehler(), b1 = await bar();
    log('  E am Kiosk (' + L.n + ' Angebote): Menü offen ' + auf + ' · Zähler ' + L.z + ' → ' + z1 + ' · Bargeld ' + b0 + ' → ' + b1);
    ok('AW4', L.n > 1 && auf && z1 === L.z && b1 === b0, 'E bei ' + L.n + ' Angeboten: Menü ' + auf + ', Zähler ' + L.z + ' → ' + z1 + ', Bargeld ' + b0 + ' → ' + b1);
    await p.evaluate(() => { const S = window.__spiel(); if (S) S.menueZu(); });
  }
  // AW5 Menü L: Gruppen der Schicht, alle Angebote des Kerns, Auswahl mit S und Enter (zweiter Prüfer, Befund 16), Folge am Bargeld
  if (kiosk) {
    await hin(kiosk.i); const z0 = await zaehler(), b0 = await bar();
    await p.keyboard.press('KeyL'); await p.waitForTimeout(800);
    const eintr = () => p.evaluate(() => { const M = document.getElementById('spielMenue'); if (!M || M.style.display === 'none') return null;
      return { gr: [...M.querySelectorAll('.gr')].map(e => e.textContent), e: [...M.querySelectorAll('.e')].map(e => ({ i: +e.dataset.i, t: e.textContent.replace(/^\d · /, ''), an: e.classList.contains('an') })) }; });
    const m = await eintr();
    if (!m) ok('AW5', false, 'Menü L öffnet nicht');
    else {
      const fremd = m.gr.filter(g => !/^Aktion/.test(g) && g !== 'Spiel' && g !== 'Ziel setzen (nächster Ort)');
      log('  Menü L: Gruppen ' + m.gr.join(' | ') + ' · ' + m.e.length + ' Einträge');
      ok('AW5', !fremd.length, 'Gruppen außerhalb der Schicht: ' + fremd.join(' | '));
      const texte = await p.evaluate(() => window.__awSoll().map(a => a.text));   // MH-M M1b-10: alle machbaren Angebote des Kerns
      const fehlt = texte.filter(t => !m.e.some(e => e.t === t || e.t.startsWith(t + ' – ')));
      ok('AW5', !fehlt.length, 'Angebote fehlen im Menü: ' + fehlt.join(' | '));
      const zi = m.e.findIndex(e => e.t === 'Zigaretten kaufen');
      if (zi < 0) ok('AW5', false, 'Eintrag „Zigaretten kaufen“ fehlt im Menü am Kiosk');
      else {
        for (let k = 0; k < m.e.length + 2; k++) { const x = await eintr(); if (!x || x.e[zi].an) break; await p.keyboard.press('KeyS'); await p.waitForTimeout(120); }
        await p.keyboard.press('Enter'); await p.waitForTimeout(600);
        const r = await p.evaluate(() => { const S = window.__aktionen(); return { z: S.A.z.ok + S.A.z.nein, letzte: S.letzte() }; }), b1 = await bar(), zu = !(await menueAuf());
        log('  Menü: S bis „Zigaretten kaufen“, Enter: Zähler ' + z0 + ' → ' + r.z + ' · letzte ' + JSON.stringify(r.letzte) + ' · Bargeld ' + b0 + ' → ' + b1 + ' · Menü zu ' + zu);
        ok('AW5', r.z === z0 + 1 && r.letzte && r.letzte.h === 'kippen_kaufen' && r.letzte.ok && b1 < b0, 'Enter auf „Zigaretten kaufen“: ' + JSON.stringify(r) + ', Bargeld ' + b0 + ' → ' + b1);
      }
      await p.evaluate(() => { const S = window.__spiel(); if (S) S.menueZu(); });
    }
  }
  // AW6 Kampfgelände
  const kampf = await p.evaluate(() => D.orte.findIndex(o => o.n === 'Test: Kampf'));
  if (kampf < 0) ok('AW6', false, 'kein Sprungpunkt „Test: Kampf“ (Datei ohne MH_H gebaut?)');
  else {
    await hin(kampf); await p.waitForTimeout(1500);
    // Testvorbereitung: eine Telefonzelle an die Stelle der Figur in die Ortsliste der Schicht legen – sonst gibt es im Gelände kein Angebot, und die Prüfung könnte
    // nicht unterscheiden, ob die Schicht schweigt, weil sie das Gelände achtet oder weil nichts da ist (Gegenprobe „kampf“ blieb so grün, LM14)
    await p.evaluate(() => { const S = window.__aktionen(), O = S.A.orte(), W = S.T.W; (O.telefon = O.telefon || []).push({ art: 'telefon', id: 'TEST-KAMPF', pk: [[W.spieler.x, W.spieler.y]] }); });
    await p.waitForTimeout(800);
    const z0 = (await lage()).z, k0 = await p.evaluate(() => (window.__kampf ? window.__kampf().aktiv : null));
    await p.keyboard.press('KeyE'); await p.waitForTimeout(800);
    const L6 = await lage(), z1 = L6.z;
    log('  Kampfgelände: Kampf aktiv ' + k0 + ' · Zähler ' + z0 + ' → ' + z1 + ' · Hinweis „' + L6.hinweis + '“ (Angebote der Schicht hier: ' + L6.n + ')');
    ok('AW6', L6.n > 0, 'im Gelände kein Angebot – Prüfung ohne Wirkung');
    ok('AW6', L6.hinweis === '', 'im Kampfgelände zeigt die Schicht „' + L6.hinweis + '“ (E gehört dort dem Kampf)');
    ok('AW6', k0 === true, 'Kampfgelände nicht aktiv am Sprungpunkt');
    ok('AW6', z1 === z0, 'E im Kampfgelände von der Schicht ausgeführt');
    await p.evaluate(() => window.__aktionen().A.neu_orte());
  }
  // AW7 Varianten
  const v = await p.evaluate(() => { const S = window.__aktionen(), r = { ohne: [], je: {} };
    for (const x of S.A.handlungen) { if (!x.tue) continue; const s = x.tue.toString(), m = s.match(/^\(?([^)=]*)\)?\s*=>/), ps = m ? m[1].split(',').map(t => t.trim()) : [];
      if (ps.length < 3 || !s.slice(m[0].length).includes(ps[2])) continue;
      // MH-M M1b-10: Testvorbereitung – hier geht es um die Auswahl-Listen selbst, nicht um „jetzt machbar“ (das prüft test/k3-machbar.cjs): warum_nicht kurz aus, danach zurück
      S.A.warum_nicht = () => null; let V; try { V = S.varianten(x.id); } finally { delete S.A.warum_nicht; }
      r.je[x.id] = V ? V.length : 0; if (!V) r.ohne.push(x.id); }
    return r; });
  log('AW7 Varianten je Handlung mit Argument: ' + Object.entries(v.je).map(([k, n]) => k + ' ' + n).join(', '));
  ok('AW7', !v.ohne.length, 'ohne Varianten: ' + v.ohne.join(' '));
  // leer sein dürfen nur Listen, die von der Lage abhängen (eigene Liste mit Grund; alle anderen kommen aus festen Daten der Kerne)
  const LEER_OK = { bus_vorspulen: 'nur im Bus', tram_vorspulen: 'nur in der Bahn', floh_kaufen: 'nur am Stand', floh_feilschen: 'nur am Stand', auto_holen: 'nur mit eigenem Wagen', ablegen: 'nur mit Sachen dabei', holen: 'nur an einer Ablage mit Sachen', fach_heraus: 'nur an eigener Wohnung',
    /* U1b (09.12.): Betragsvariante nur mit Ziel am Ort – geprüft am Ort in test/k3-betrag-welt.cjs BW6 (alle sechs, mit Buchung) */ abheben: 'nur am Automaten', einzahlen: 'nur am Schalter', ins_versteck: 'nur am Versteck', aus_versteck: 'nur am Versteck', fach_einlegen: 'nur an eigener Wohnung',
    /* MH-M M1b-10: Listen der Pakete Basis, Growhaus, Bauen (nach M1c dazugekommen) hängen am Besitz – leer, solange nichts da ist; ihre eigenen Gegenproben „varianten“ prüfen sie am Ort */
    kh_anziehen: 'nur mit Kleidung in der Basis', kh_waffe_ablegen: 'nur mit Waffe dabei', kh_waffe_holen: 'nur mit Waffe im Lager', kh_ware_ablegen: 'nur mit Ware dabei', kh_ware_holen: 'nur mit Ware im Lager',
    gh_saeen: 'nur mit Samen', bau_anfangen: 'nur an eigener Baustelle mit Baustoff' };
  const leerV = Object.entries(v.je).filter(([h, n]) => !n && !(h in LEER_OK)).map(([h]) => h);
  ok('AW7', !leerV.length, 'leere Varianten ohne Grund: ' + leerV.join(' '));
  // Feilschen: jedes Gebot in Schritten des Kerns (flohmarkt.js prüft b % schritt_pf) – über alle Waren aller Stände
  const fl = await p.evaluate(() => { const S = window.__aktionen(), Fm = S.T.Fm; if (!Fm) return { n: 0, falsch: ['kein Flohmarkt'] }; const q = Fm.R.schritt_pf, falsch = []; let n = 0;
    for (const st of Fm.staende()) for (const w of Fm.angebot(st.id)) { n++; const g = S.gebot(w.preis_pf * 0.75); if (g % q || g <= 0) falsch.push(st.id + ':' + w.preis_pf + '→' + g); }
    return { n, falsch }; });
  log('AW7 Feilschen: ' + fl.n + ' Waren an offenen Ständen geprüft, Gebote außerhalb der Schritte: ' + (fl.falsch.slice(0, 5).join(' ') || '–'));
  ok('AW7', !fl.falsch.length, 'Gebote nicht in Schritten des Kerns: ' + fl.falsch.slice(0, 5).join(' '));
  for (const [h, pruef, ort] of [['einzahlen', r => r.ok, 'einzahlen'], ['abheben', r => r.ok, 'einzahlen'], ['waffe_kaufen', r => r.ok, 'waffe_kaufen']]) {
    const o = SP.find(q => q.h === ort); if (!o) { ok('AW7', false, 'kein Sprungpunkt für ' + h); continue; }
    await hin(o.i); await p.evaluate(() => window.__geld().g.schoepfe('sp:bar', 100000, 's', 'entwickler'));   // Test: Bargeld vor jedem Fall (Einzahlen „alles“ leert die Tasche)
    const r = await p.evaluate(h => { const S = window.__aktionen(), V = S.varianten(h) || []; if (!V.length) return { ok: false, grund: 'keine Variante' }; try { const e = S.tue(h, V[0]); return { ok: e.ok, grund: e.grund, t: V[0].t }; } catch (e) { return { ok: false, grund: 'Absturz ' + e.message }; } }, h);
    log('  Variante ' + h + ' (' + r.t + '): ' + JSON.stringify(r));
    ok('AW7', pruef(r), h + ' mit erster Variante: ' + JSON.stringify(r));
  }
  ok('AW0', !seite.length, 'Seitenfehler im Lauf: ' + seite.join(' | '));
  try { await p.screenshot({ path: 'aktionen-welt' + (GEGEN ? '-' + GEGEN : '') + '.jpg', quality: 70 }); } catch (e) {}
  await br.close(); ende();
})().catch(e => { console.log('ABBRUCH ' + e.stack); for (const n of PRUEF) if (!E[n]) ok(n, false, 'Abbruch'); ende(); });
