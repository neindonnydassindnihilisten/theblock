// THE BLOCK – Welttest Fortschritt (Statistikseite im Pausenmenü) (Strang M, Paket U3c; Auftrag 2026-12-09-1519-u3c; Bauzettel docs/plan/bauzettel-statistik-mh.md Abschnitt 5).
// Vor dem Einbau geschrieben (Regel 14). Aufruf aus einem Arbeitsordner:  node --max-old-space-size=6000 /home/claude/theblock/test/k3-statistik-welt.cjs <datei> [--gegenprobe=<art>]
//  SW0 lädt ohne Seitenfehler; Hauptmenü → Spiel; Kern K3.Statistik3 und Menü-Schicht da
//  SW1 Esc → Pause zeigt „Fortschritt“ nach „Laden“; Klick öffnet die Seite mit Ruf, Besitz, Sammelsachen, Taten; Welt steht
//  SW2 Werte der Seite = Kerne: Ruf (Au.ruf), Bargeld (Topf sp:bar), Tonträger (Fd.sammlung, von ton_nr), Schüsse nach echtem Schuss (Sw.z), jede Tat-Zeile (Soll aus den Zählern)
//  SW3 Esc auf der Seite → Pause (nicht Spiel); „Zurück“ → Pause; Esc → Spiel
//  SW4 Taten über Speichern und Laden: Wohnung kaufen, speichern (seit Ü1: der Spielstand der Seite trägt den Grundstock im Block zusatz), Seite laden (Neuladen) → Fortschritt zeigt dieselben Taten
//  SW4 auch: Laden aus dem Hauptmenü der frischen Welt (ohne Neuladen) und der Ladeweg an der Seite vorbei (Sp.lade wie Probe A11 „Laden (Seite neu)“) – zweiter Prüfer, Befunde 6 und 10
//  SW6 Rad und Mausbewegung bei offener Seite erreichen keinen später horchenden Hörer (Kamera im Motor) – Befund 12
//  SW5 Sprungpunkt „Test: Fortschritt – Seite im Pausenmenü“ in „Neu zum Testen“
// --gegenprobe=<art> öffnet mit ?menueGegenprobe=<art>: stat_seite (kein Grundstock in der Seite) und stat_laden (Basis nach dem Laden nicht gesetzt) → SW4 rot; rad (Rad/Maus nicht angehalten) → SW6 rot.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { stat_seite: 'SW4', stat_laden: 'SW4', rad: 'SW6' };
if (!datei) { console.log('Aufruf: node k3-statistik-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['SW0', 'SW1', 'SW2', 'SW3', 'SW4', 'SW5', 'SW6'];
const ABSCHNITTE = ['Ruf', 'Besitz', 'Sammelsachen', 'Taten'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const J = x => JSON.stringify(x);
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync(process.env.BELEG ? path.resolve(process.env.BELEG) : 'statistik-welt.txt', beleg.join('\n') + '\n');
}
const warte = ms => new Promise(r => setTimeout(r, ms));
// Soll je Tat-Zeile (Beschriftung → Zähler der Kerne), nicht aus statistik.js (LM14)
const SOLL_TATEN = {
  'Ladenüberfälle': 'T.Be.z.ueberfaelle', 'Raubversuche an Passanten': 'T.N2.z.beraubt', 'Autos geklaut': 'T.AK.z.geklaut', 'Leute niedergestreckt': 'T.K.z.umgehauen + T.K.z.schwer',
  'Leute getötet': 'T.K.z.tot', 'Schüsse': 'T.Sw.z.schuesse', 'Treffer mit Schusswaffen': 'T.Sw.z.treffer', 'Festnahmen': 'T.Q.z.festnahmen', 'Im Krankenhaus aufgewacht': 'T.L.z.tode',
  'Telefon-Aufträge geschafft': 'T.Tf.z.erfolg', 'Kurierrunden geschafft': 'T.Ku.z.fertig', 'Rennen gewonnen': 'T.RN.z.gewonnen', 'Schichten gearbeitet': 'T.Ar.z.schichten',
  'Lieder gespielt': 'T.Kk.z.lieder', 'Ware verkauft (Stück)': 'T.Wa.z.stueck', 'Tonnen durchwühlt': 'T.Fd.z.gewuehlt', 'Ruf durch Festnahmen verloren': 'T.Au.zf.ruf_verloren',
};

(async () => {
  const sha = require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12);
  log('=== Welttest Fortschritt (test/k3-statistik-welt.cjs) · ' + path.basename(datei) + ' · sha1 ' + sha + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage(); const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  const url = 'file://' + path.resolve(datei) + '?uhr=11&menue=1' + (GEGEN ? '&menueGegenprobe=' + GEGEN : '');
  const bereit = async () => { await page.waitForFunction(() => window.__fertig === true || window.__fehler, null, { timeout: 600000 }); await warte(1500); };
  const ev = (f, a) => page.evaluate(f, a);
  const M = () => ev(() => { const m = window.__menue && window.__menue(); return m ? { zustand: m.m.zustand, E: m.m.eintraege().map(e => e.id), pause: !!window.__pause } : null; });
  const klick = async id => { const r = await ev(s => { const e = document.querySelector('[data-menue="' + s + '"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, id);
    if (r) await page.mouse.click(r.x, r.y); await warte(400); return !!r; };   // Klick auf die Mitte (LM21)
  // Zeilen der Seite: Abschnitt → { Beschriftung: Wert }
  const seite = () => ev(() => { const f = document.querySelector('#menueBlatt .fs'); if (!f) return null; const o = {}, H = []; let a = '_';
    for (const e of f.children) { if (e.tagName === 'H3') { a = e.innerText.trim(); H.push(a); o[a] = {}; } else if (e.classList.contains('z')) { o[a] = o[a] || {}; o[a][e.children[0].innerText.trim()] = e.children[1].innerText.trim(); } }
    return { H, o }; });
  const soll = () => ev(S => { const T = window.__aktionen().T, r = {}; for (const [k, f] of Object.entries(S)) r[k] = new Function('T', 'return ' + f)(T);
    const bar = T.G.stand('sp:bar'); return { taten: r, ruf: T.Au.ruf, bar_pf: bar.s + bar.w, ton: T.Fd.sammlung.size, von: T.Fd.R.ton_nr, schuesse: T.Sw.z.schuesse }; }, SOLL_TATEN);
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const oeffneFortschritt = async () => { const m = await M(); if (m.zustand === 'spiel') { await page.keyboard.press('Escape'); await warte(500); } await klick('fortschritt'); await warte(400); };
  try {
    await page.goto('file://' + path.resolve(datei) + '?menue=0'); await ev(() => { localStorage.removeItem('theblock-menue-seiten'); localStorage.removeItem('theblock-menue-einst'); });
    await page.goto(url); await bereit();
    // ---------- SW0 ----------
    const da = await ev(() => ({ kern: !!(window.K3 && window.K3.Statistik3), menue: !!(window.__menue && window.__menue()), akt: !!(window.__aktionen && window.__aktionen()) }));
    await page.keyboard.press('Enter'); await warte(800);
    const m0 = await M();
    log('SW0 ' + J(da) + ' · Zustand ' + (m0 && m0.zustand) + ' · Fehler ' + fehler.length);
    ok('SW0', da.menue && da.akt, 'Menü- oder Aktionsschicht fehlt: ' + J(da)); ok('SW0', da.kern, 'Kern K3.Statistik3 fehlt');
    ok('SW0', m0 && m0.zustand === 'spiel', 'Hauptmenü → Spiel: ' + J(m0)); ok('SW0', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
    // ---------- SW1 Eintrag und Seite ----------
    await page.keyboard.press('Escape'); await warte(600);
    const m1 = await M();
    ok('SW1', m1.zustand === 'pause' && m1.E.indexOf('fortschritt') === m1.E.indexOf('laden') + 1 && m1.E.includes('fortschritt'), 'Pause ohne „Fortschritt“ nach „Laden“: ' + J(m1));
    await klick('fortschritt'); await warte(400);
    const m1b = await M(), s1 = await seite(), r0 = await ev(() => window.__k3().W.runde); await warte(2500); const r1 = await ev(() => window.__k3().W.runde);
    log('SW1 Pause ' + J(m1.E) + ' → ' + m1b.zustand + ' · Abschnitte ' + J(s1 && s1.H) + ' · Runde ' + r0 + '→' + r1);
    ok('SW1', m1b.zustand === 'fortschritt', 'Klick öffnet die Seite nicht: ' + m1b.zustand);
    ok('SW1', s1 && J(s1.H) === J(ABSCHNITTE), 'Abschnitte ≠ ' + J(ABSCHNITTE) + ': ' + J(s1 && s1.H));
    ok('SW1', r0 === r1 && m1b.pause, 'Welt läuft auf der Seite: ' + r0 + '→' + r1);
    await page.screenshot({ path: 'statistik-welt-seite.png' });
    // ---------- SW6 Rad und Maus bei offener Seite ----------
    await ev(() => { window.__swRad = 0; for (const t of ['wheel', 'mousemove']) addEventListener(t, () => window.__swRad++, { capture: true, passive: true }); });
    await page.mouse.move(640, 450); await page.mouse.wheel(0, 300); await page.mouse.move(700, 480); await warte(400);
    const rad = await ev(() => window.__swRad);
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await warte(400);
    await page.mouse.move(600, 400); await page.mouse.wheel(0, 100); await warte(300); const rad2 = await ev(() => window.__swRad);
    log('SW6 Hörer bei offener Seite ' + rad + ', im Spiel ' + rad2);
    ok('SW6', rad === 0, 'Rad/Maus erreichen bei offener Seite späte Hörer: ' + rad); ok('SW6', rad2 > 0, 'im Spiel erreichen Rad/Maus die Hörer nicht (Messung zahnlos): ' + rad2);
    await page.keyboard.press('Escape'); await warte(400); await klick('fortschritt'); await warte(300);
    // ---------- SW2 Werte = Kerne ----------
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await warte(500);
    const sch = await ev(() => { const N = window.__aktionen(), T = N.T; T.Sw.gib('pistole', 2); const a = N.A.tue('waffe_waehlen', null, 'pistole'); const r = T.Sw.schiesse(); T.Fd.sammlung.add(5); T.Fd.sammlung.add(9); T.AK.z.geklaut += 3; T.Au.ruf += 4; return { a: a && a.ok, r: r && (r.ok !== false), z: T.Sw.z.schuesse }; });
    await oeffneFortschritt();
    const s2 = await seite(), o2 = await soll();
    log('SW2 Schuss ' + J(sch) + ' · Soll ' + J({ ruf: o2.ruf, bar: o2.bar_pf, ton: o2.ton, schuesse: o2.schuesse, autos: o2.taten['Autos geklaut'] }));
    log('SW2 Seite ' + J(s2 && s2.o).slice(0, 900));
    ok('SW2', o2.schuesse >= 1, 'kein echter Schuss im Kern (Vorbereitung): ' + J(sch));
    ok('SW2', s2 && s2.o.Ruf && s2.o.Ruf.Ruf === String(o2.ruf), 'Ruf ' + (s2 && s2.o.Ruf && s2.o.Ruf.Ruf) + ' Soll ' + o2.ruf);
    ok('SW2', s2 && s2.o.Besitz && s2.o.Besitz.Bargeld === dm(o2.bar_pf), 'Bargeld ' + (s2 && s2.o.Besitz && s2.o.Besitz.Bargeld) + ' Soll ' + dm(o2.bar_pf));
    ok('SW2', s2 && s2.o.Sammelsachen && s2.o.Sammelsachen['Tonträger'] === o2.ton + ' von ' + o2.von && o2.ton === 2, 'Tonträger ' + (s2 && s2.o.Sammelsachen && s2.o.Sammelsachen['Tonträger']) + ' Soll ' + o2.ton + ' von ' + o2.von);
    for (const [k, v] of Object.entries(o2.taten)) ok('SW2', s2 && s2.o.Taten && s2.o.Taten[k] === String(v), 'Tat „' + k + '“: ' + (s2 && s2.o.Taten && s2.o.Taten[k]) + ' Soll ' + v);
    // ---------- SW3 Esc und Zurück ----------
    await page.keyboard.press('Escape'); await warte(400); const z3a = (await M()).zustand;
    await klick('fortschritt'); await klick('zurueck'); const z3b = (await M()).zustand;
    await page.keyboard.press('Escape'); await warte(400); const z3c = (await M()).zustand;
    log('SW3 Esc → ' + z3a + ' · Zurück → ' + z3b + ' · Esc → ' + z3c);
    ok('SW3', z3a === 'pause', 'Esc auf der Seite → ' + z3a + ' statt Pause'); ok('SW3', z3b === 'pause', 'Zurück → ' + z3b); ok('SW3', z3c === 'spiel', 'Esc in der Pause → ' + z3c);
    // ---------- SW4 über Speichern und Laden ----------
    const kauf = await ev(() => { const A = window.__ausbauA(), im = A.a5.im, g = window.__geld().g; g.schoepfe('sp:konto', 200000000, 's', 'entwickler');
      const o = D.orte.find(q => /^Test: Menü – Speichern/.test(q.n)) || D.orte.find(q => /^Test: A11 – Speichern/.test(q.n)); if (!o) return { ok: false, grund: 'kein Sprungpunkt' };
      let best = null, bd = 1e9; for (const X of im.wohnungen.values()) { const d = Math.hypot(X.x - o.x, X.y - o.z); if (d < bd) { bd = d; best = X; } }
      window.__sp.x = best.x + 1; window.__sp.z = best.y; const W = window.__k3().W; W.spieler.x = best.x + 1; W.spieler.y = best.y;
      const r = im.kaufen(best.id); return { ok: r.ok, grund: r.grund, id: best.id }; });
    ok('SW4', kauf.ok, 'Wohnung kaufen: ' + J(kauf));
    await ev(() => window.__schritt(0.05, 2)); await warte(500);
    await page.keyboard.press('Escape'); await warte(400);
    const vor = await soll(); await klick('speichern'); await warte(900);
    const se = await ev(() => { const b = JSON.parse(localStorage.getItem('theblock-menue-seiten') || 'null'); const s = b && b.seiten[b.seiten.length - 1]; const st = s && b.staende && b.staende[s.nr]; return s ? { nr: s.nr, stat: (st && st.zusatz && st.zusatz.statistik) || null } : null; });   // MH-M Ü1: der Grundstock steht im Spielstand (Block zusatz), nicht mehr in der Seite
    log('SW4 gespeichert ' + J(se).slice(0, 300));
    ok('SW4', se && se.stat && se.stat.schuesse === vor.schuesse && se.stat.autos === vor.taten['Autos geklaut'], 'Seite ohne Grundstock der Taten: ' + J(se).slice(0, 200) + ' Soll Schüsse ' + vor.schuesse + ', Autos ' + vor.taten['Autos geklaut']);
    await page.keyboard.press('Escape'); await warte(300);
    if ((await M()).zustand !== 'pause') { await page.keyboard.press('Escape'); await warte(300); }
    await klick('laden'); await warte(300);
    if (se) { await klick('seite:' + se.nr); await warte(300); }
    await Promise.all([page.waitForEvent('load', { timeout: 600000 }), klick('ja')]).catch(e => ok('SW4', false, 'Neuladen: ' + String(e).slice(0, 100)));
    await bereit();
    await page.waitForFunction(() => window.__menue && window.__menue() && !window.__menue().laedt() && window.__k3().W.runde > 2, null, { timeout: 120000 }).catch(() => ok('SW4', false, 'nach dem Laden nicht im Spiel'));
    const nachZ = await soll();
    await oeffneFortschritt();
    const s4 = await seite();
    const t4 = s4 && s4.o.Taten || {};
    log('SW4 nach dem Laden: Zähler Schüsse ' + nachZ.schuesse + ', Autos ' + nachZ.taten['Autos geklaut'] + ' · Seite Schüsse ' + t4['Schüsse'] + ', Autos ' + t4['Autos geklaut'] + ', Tonträger ' + (s4 && s4.o.Sammelsachen && s4.o.Sammelsachen['Tonträger']));
    ok('SW4', t4['Schüsse'] === String(vor.schuesse), 'Schüsse nach dem Laden ' + t4['Schüsse'] + ' statt ' + vor.schuesse);
    ok('SW4', t4['Autos geklaut'] === String(vor.taten['Autos geklaut']), 'Autos nach dem Laden ' + t4['Autos geklaut'] + ' statt ' + vor.taten['Autos geklaut']);
    ok('SW4', s4 && s4.o.Sammelsachen && s4.o.Sammelsachen['Tonträger'] === vor.ton + ' von ' + vor.von, 'Tonträger nach dem Laden (Spielstand Fund): ' + (s4 && s4.o.Sammelsachen && s4.o.Sammelsachen['Tonträger']));
    await page.screenshot({ path: 'statistik-welt-geladen.png' });
    // SW4b Ladeweg an der Seite vorbei (wie Probe A11: Sp.lade direkt) in der frischen Welt, noch im Hauptmenü
    await page.goto(url); await bereit();
    const b4 = await ev(nr => { const b = JSON.parse(localStorage.getItem('theblock-menue-seiten') || 'null'), S = b && b.staende[nr]; if (!S) return { ok: false, grund: 'kein Stand' };
      const r = window.__ausbauA().a11.sp.lade(S), T = window.__aktionen().T, L = window.K3.Statistik3.lies(T, window.__menue().statBasis());
      return { ok: r.ok, grund: r.grund, schuesse: L.taten.find(x => x.id === 'schuesse').n, autos: L.taten.find(x => x.id === 'autos').n }; }, se ? se.nr : 1);
    log('SW4b Sp.lade an der Seite vorbei: ' + J(b4));
    ok('SW4', b4.ok && b4.schuesse === vor.schuesse && b4.autos === vor.taten['Autos geklaut'], 'Laden an der Seite vorbei: ' + J(b4) + ' Soll Schüsse ' + vor.schuesse + ', Autos ' + vor.taten['Autos geklaut']);
    // SW4c Laden aus dem Hauptmenü der frischen Welt (ohne Neuladen)
    await page.goto(url); await bereit();
    let nav = 0; page.on('framenavigated', () => nav++);
    await klick('laden'); await warte(300); await klick('seite:' + (se ? se.nr : 1)); await warte(1500);
    await page.waitForFunction(() => window.__menue && window.__menue() && !window.__menue().laedt() && window.__menue().m.zustand === 'spiel', null, { timeout: 120000 }).catch(() => ok('SW4', false, 'Laden aus dem Hauptmenü: nicht im Spiel'));
    await oeffneFortschritt(); const s4c = await seite(), t4c = s4c && s4c.o.Taten || {};
    log('SW4c Hauptmenü → Laden ohne Neuladen (Navigationen ' + nav + '): Schüsse ' + t4c['Schüsse'] + ', Autos ' + t4c['Autos geklaut']);
    ok('SW4', nav === 0, 'Laden aus dem Hauptmenü lud die Seite neu (' + nav + ')');
    ok('SW4', t4c['Schüsse'] === String(vor.schuesse) && t4c['Autos geklaut'] === String(vor.taten['Autos geklaut']), 'Laden aus dem Hauptmenü: Schüsse ' + t4c['Schüsse'] + ', Autos ' + t4c['Autos geklaut']);
    // ---------- SW5 Sprungpunkt ----------
    const sp = await ev(() => (D.orte || []).filter(o => o.n === 'Test: Fortschritt – Seite im Pausenmenü').map(o => ({ k: o.k, neu: o.neu })));
    log('SW5 Sprungpunkt ' + J(sp));
    ok('SW5', sp.length === 1 && sp[0].k === 'Neu zum Testen', 'Sprungpunkt fehlt oder nicht in „Neu zum Testen“: ' + J(sp));
    ok('SW0', !fehler.length, 'Seitenfehler im Lauf: ' + fehler.slice(0, 3).join(' | '));
  } catch (e) { log('ABBRUCH: ' + String(e && e.stack || e).slice(0, 400)); }
  await br.close(); ende();
})();
