// THE BLOCK – Welttest Kesselhaus als Basis in der Spieldatei (Strang M, Paket K1b; Auftrag 2026-12-09-1819-k1b; Bauzettel docs/plan/bauzettel-basis-mh.md Abschnitt 9).
// Vor dem Einbau geschrieben (Regel 14; Ausgangswert auf der Hauptfassung vor K1b). Aufruf aus einem Arbeitsordner:
//   node --max-old-space-size=6000 /home/claude/theblock/test/k3-basis-welt.cjs <datei> [--gegenprobe=<art>]
//  KB0 lädt ohne Seitenfehler; Basis-Kern in der Welt der Seite als letztes System (wie gesamt_c.js in Node)
//  KB1 Neues Spiel (Hauptmenü, ?anfang=1): drei Blätter mit dem Text des Kerns (weiter mit Enter, Leertaste, Klick), Welt steht (Runde), L/E erreichen nichts, Esc = Pause und zurück; danach Figur am Bahnhofsvorplatz (Motor), Bargeld 0, Ziel = Kesselhaus-Tür
//  KB2 Figur hinter die Tür → angekommen; Hinweiszeile = Ba.hinweis(); Ziel der Basis weg
//  KB3 Höhe aus dem Motor: Sprung auf die Empore (Bett) h ≈ 9,7, in die Halle h ≈ 3,7; Bett-Handlungen nur oben
//  KB4 Schlafen über die Handlung der Aktionsschicht: Uhr + 8 Spielstunden
//  KB5 Lager: Auswahl „Waffe ins Lager“ = Waffen der Figur (Polizei II), einlagern, Auswahl „aus dem Lager“ = Lager, Ware je Sorte
//  KB6 Schrank: Auswahl = Kleider des Schranks ohne die getragene; Wechsel wirkt in Polizei II
//  KB7 Speichern am Bett → Seite trägt die Basis; Laden (Neuladen) → Lager und Anfang wieder da
//  KB8 Sprungpunkte „Test: Kesselhaus – …“ in „Neu zum Testen“
// Soll aus Kernen und Daten (D.innen, D.orte, Q, Sw, G, Uhr), nie aus der Schicht (LM14). --gegenprobe=<art> öffnet mit ?basisGegenprobe=<art>.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { hoehe: 'KB3', ziel: 'KB1', varianten: 'KB5', seite: 'KB7', blatt: 'KB1' };
if (!datei) { console.log('Aufruf: node k3-basis-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['KB0', 'KB1', 'KB2', 'KB3', 'KB4', 'KB5', 'KB6', 'KB7', 'KB8'];
const SPRUNG = { bett: 'Test: Kesselhaus – Bett (Schlafen, Speichern)', schrank: 'Test: Kesselhaus – Kleiderschrank', lager: 'Test: Kesselhaus – Lager (Waffe und Ware)', neu: 'Test: Kesselhaus – Neues Spiel (Anfang)' };
const HALLE = 'Test: Innen – Kesselhaus Halle unten (Dampfmaschine, Lagerplatz)';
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
  if (!GEGEN) fs.writeFileSync(process.env.BELEG ? path.resolve(process.env.BELEG) : 'basis-welt.txt', beleg.join('\n') + '\n');
}
const warte = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const sha = require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12);
  log('=== Welttest Kesselhaus als Basis (test/k3-basis-welt.cjs) · ' + path.basename(datei) + ' · sha1 ' + sha + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage(); const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  const url = 'file://' + path.resolve(datei) + '?uhr=11&menue=1&anfang=1' + (GEGEN ? '&basisGegenprobe=' + GEGEN : '');
  const bereit = async () => { await page.waitForFunction(() => window.__fertig === true || window.__fehler, null, { timeout: 600000 }); await warte(1500); };
  const ev = (f, a) => page.evaluate(f, a);
  const M = () => ev(() => { const m = window.__menue && window.__menue(); return m ? { zustand: m.m.zustand, pause: !!window.__pause } : null; });
  // Lage aus Kernen und Daten (Soll), nicht aus der Schicht
  const lage = () => ev(() => {
    const a = window.__aktionen && window.__aktionen(), T = a && a.T, sp = window.__sp, D_ = typeof D !== 'undefined' ? D : null;
    const R = D_ && D_.innen && D_.innen.raeume.find(r => r.id === 'kesselhaus'), tu = R && (R.tueren.find(t => t.id === 'tuer_hof') || R.tueren[0]);
    const st = D_ && D_.orte.find(o => /\(Start\)/.test(o.n)), bar = T && T.G ? T.G.stand('sp:bar') : null;
    const SPf = window.__spiel && window.__spiel(), z = SPf && SPf.aktuellesZiel ? SPf.aktuellesZiel() : null;
    const blatt = document.getElementById('basisBlatt'), hw = document.getElementById('basisHinweis');
    return { ba: !!(T && T.Ba), anfang: T && T.Ba ? T.Ba.anfang : undefined, text: T && T.Ba && T.Ba.text ? T.Ba.text() : null, hinweis: T && T.Ba && T.Ba.hinweis ? T.Ba.hinweis() : null,
      sp: sp ? { x: sp.x, z: sp.z } : null, h: T ? T.W.spieler.h : null, uhr: T ? T.W.uhr.t : null, bar: bar ? bar.s + bar.w : null, start: st ? { x: st.x, z: st.z } : null,
      tuer: tu ? { ax: tu.aussen.x, az: tu.aussen.z, ix: tu.innen.x, iz: tu.innen.z } : null, ziel: z ? { x: z.x, y: z.y, name: z.name } : null, pause: !!window.__pause,
      blatt: blatt && getComputedStyle(blatt).display !== 'none' ? blatt.innerText : null, hw: hw && getComputedStyle(hw).display !== 'none' ? hw.innerText : null,
      systeme: T ? T.W.systeme.map(e => e.name) : [] };
  });
  const sprung = n => ev(n => { const i = D.orte.findIndex(o => o.n === n); if (i < 0) return false; window.sprung(i); return true; }, n);
  const angebote = () => ev(() => window.__aktionen().alle().map(x => x.h));
  const tue = (h, arg) => ev(([h, arg]) => { const a = window.__aktionen(), x = a.alle().find(q => q.h === h); return a.tue(h, arg === undefined ? null : { arg }, x ? x.ziel : null); }, [h, arg]);
  const varianten = h => ev(h => (window.__aktionen().varianten(h) || []).map(v => v.arg), h);
  const schritte = async (n = 4) => { const u0 = await ev(() => window.__aktionen().T.W.runde); for (let i = 0; i < 60; i++) { await warte(500); const u = await ev(() => window.__aktionen().T.W.runde); if (u - u0 >= n) return; } };
  try {
    await page.goto('file://' + path.resolve(datei) + '?menue=0'); await ev(() => { localStorage.removeItem('theblock-menue-seiten'); localStorage.removeItem('theblock-menue-einst'); });
    await page.goto(url); await bereit();
    // ---------- KB0 ----------
    const l0 = await lage(); const m0 = await M();
    log('KB0 Basis ' + l0.ba + ' · Systeme (letzte 3) ' + J(l0.systeme.slice(-3)) + ' · Menü ' + J(m0) + ' · Fehler ' + fehler.length);
    ok('KB0', l0.ba, 'kein T.Ba in der Welt der Aktionsschicht'); /* K2b: nach der Basis darf nur das Growhaus kommen (hängt an ihr, Paket K2b) */ ok('KB0', l0.systeme.indexOf('basis') >= 0 && l0.systeme.slice(l0.systeme.indexOf('basis') + 1).every(n => n === 'growhaus'), 'Basis nicht letztes System (außer Growhaus): ' + J(l0.systeme.slice(-3)));
    ok('KB0', m0 && m0.zustand === 'haupt', 'Hauptmenü fehlt: ' + J(m0)); ok('KB0', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
    // ---------- KB1 Neues Spiel ----------
    // die Figur zuerst 60 m vom Startort weg, damit die Versetzung an den Bahnhofsvorplatz gemessen wird (zweiter Prüfer K1b, Befund 9)
    await ev(() => { const s = window.__sp, W = window.__aktionen().T.W; s.x += 60; W.spieler.x = s.x; W.spieler.y = s.z; });
    await page.keyboard.press('Enter'); await warte(900);
    const folge = [], runde = () => ev(() => window.__aktionen().T.W.runde), menueL = () => ev(() => { const e = document.getElementById('spielMenue'); return !!e && getComputedStyle(e).display !== 'none'; });
    // Blatt 1: Tasten L und E (spätere Schichten) erreichen nichts, die Welt steht (Runde fest) – Befunde 2 und 9; weiter mit Enter
    // Blatt 2: Esc öffnet die Pause, Esc schließt sie – die Welt steht weiter (Befund 4); weiter mit Leertaste; Blatt 3: weiter mit Klick (W-K1b-2)
    for (let i = 0; i < 3; i++) {
      const l = await lage(), r0 = await runde(); let extra = {};
      if (i === 0) { await page.keyboard.press('KeyL'); await page.keyboard.press('KeyE'); await warte(1500); extra = { menueL: await menueL(), runde: (await runde()) - r0, anfang: (await lage()).anfang }; }
      if (i === 1) { await page.keyboard.press('Escape'); await warte(700); const mp = await M(); await page.keyboard.press('Escape'); await warte(1200); extra = { pause_menue: mp && mp.zustand, nach: await M(), runde: (await runde()) - r0, anfang: (await lage()).anfang }; }
      folge.push({ anfang: l.anfang, text: l.text, blatt: l.blatt, pause: l.pause, extra });
      if (i === 0) await page.keyboard.press('Enter'); else if (i === 1) await page.keyboard.press('Space'); else await page.mouse.click(640, 450);
      await warte(900);
    }
    ok('KB1', !folge[0].extra.menueL && folge[0].extra.runde === 0 && folge[0].extra.anfang === 'knast', 'unter dem Blatt: Menü L offen oder Welt lief oder Blatt sprang: ' + J(folge[0].extra));
    ok('KB1', folge[1].extra.pause_menue === 'pause' && folge[1].extra.nach && folge[1].extra.nach.zustand === 'spiel' && folge[1].extra.nach.pause && folge[1].extra.runde === 0 && folge[1].extra.anfang === 'anwalt',
      'Esc unter dem Blatt: Pause und zurück, Welt muss stehen: ' + J(folge[1].extra));
    await schritte(3);
    const l1 = await lage();
    log('KB1 Blätter ' + J(folge) + ' · danach ' + J({ anfang: l1.anfang, sp: l1.sp, start: l1.start, bar: l1.bar, ziel: l1.ziel, tuer: l1.tuer, blatt: l1.blatt, pause: l1.pause }));
    ok('KB1', folge.map(f => f.anfang).join() === 'knast,anwalt,schluessel', 'Folge der Blätter: ' + J(folge.map(f => f.anfang)));
    for (const f of folge) { ok('KB1', f.blatt && f.text && f.blatt.includes(f.text), 'Blatt zeigt nicht den Text des Kerns: ' + J(f)); ok('KB1', f.pause, 'Welt läuft unter dem Blatt: ' + f.anfang); }
    ok('KB1', l1.anfang === 'unterwegs' && !l1.blatt && !l1.pause, 'nach drei Blättern nicht unterwegs/frei: ' + J({ a: l1.anfang, b: l1.blatt, p: l1.pause }));
    ok('KB1', l1.sp && l1.start && Math.hypot(l1.sp.x - l1.start.x, l1.sp.z - l1.start.z) <= 3, 'Figur nicht am Bahnhofsvorplatz: ' + J(l1.sp));
    ok('KB1', l1.bar === 0, 'Bargeld nicht 0: ' + l1.bar);
    ok('KB1', l1.ziel && l1.tuer && Math.hypot(l1.ziel.x - l1.tuer.ax, l1.ziel.y - l1.tuer.az) <= 1, 'Ziel nicht die Kesselhaus-Tür: ' + J(l1.ziel));
    // ---------- KB2 Ankunft ----------
    await ev(t => { const s = window.__sp; s.x = t.ix; s.z = t.iz; const W = window.__aktionen().T.W; W.spieler.x = t.ix; W.spieler.y = t.iz; }, l1.tuer);
    await schritte(6);
    const l2 = await lage();
    log('KB2 ' + J({ anfang: l2.anfang, hinweis: l2.hinweis, hw: l2.hw, ziel: l2.ziel }));
    ok('KB2', l2.anfang === 'angekommen', 'nicht angekommen: ' + l2.anfang);
    ok('KB2', l2.hinweis && l2.hinweis.id === 'geld', 'Einstieg nicht beim Schritt „geld“: ' + J(l2.hinweis));
    ok('KB2', l2.hinweis && l2.hw && l2.hw.includes(l2.hinweis.text), 'Hinweiszeile ≠ Ba.hinweis(): ' + J(l2.hw));
    ok('KB2', !(l2.ziel && l1.tuer && Math.hypot(l2.ziel.x - l1.tuer.ax, l2.ziel.y - l1.tuer.az) <= 1), 'Ziel der Tür steht noch: ' + J(l2.ziel));
    // ---------- KB3 Höhe ----------
    const RA = await ev(() => { const R = D.innen.raeume.find(r => r.id === 'kesselhaus'); return R.ebenen; });
    const yE = RA.find(e => e.n === 1).y, yH = RA.find(e => e.n === 0).y;
    const s1 = await sprung(SPRUNG.bett); await schritte(4); const l3o = await lage(); const a3o = await angebote();
    const s2 = await sprung(HALLE); await schritte(4); const l3u = await lage(); const a3u = await angebote();
    // unter dem Bett in der Halle (gleiche x/z, Standhöhe der Halle): das Bett darf nicht angeboten werden – so misst KB3 die Ebene, nicht den Abstand (LM22)
    const bettXZ = await ev(() => { const R = D.innen.raeume.find(r => r.id === 'kesselhaus'), f = R.stellflaechen.find(q => q.id === 'wohnen_bett'); let x = 0, y = 0; for (const q of f.p) { x += q[0]; y += q[1]; } return { x: x / f.p.length, y: y / f.p.length }; });
    await ev(([b, y]) => { const s = window.__sp; s.x = b.x; s.z = b.y; s.y = 0; s.vy = 0; steht = y; const W = window.__aktionen().T.W; W.spieler.x = b.x; W.spieler.y = b.y; }, [bettXZ, yH]);   // eslint-disable-line no-undef
    await schritte(4); const l3b = await lage(); const a3b = await angebote();
    log('KB3 unter dem Bett: h ' + l3b.h + ' · Figur ' + J(l3b.sp) + ' · Angebote ' + J(a3b.filter(h => h.startsWith('kh_'))));
    ok('KB3', typeof l3b.h === 'number' && Math.abs(l3b.h - yH) <= 0.6, 'unter dem Bett nicht auf Hallenhöhe: ' + l3b.h);
    ok('KB3', l3b.sp && Math.hypot(l3b.sp.x - bettXZ.x, l3b.sp.z - bettXZ.y) <= 1.0, 'Figur blieb nicht unter dem Bett: ' + J(l3b.sp));
    ok('KB3', !a3b.includes('kh_schlafen') && !a3b.includes('kh_speichern'), 'Bett von unten (Halle) angeboten: ' + J(a3b.filter(h => h.startsWith('kh_'))));
    log('KB3 Sprung Bett ' + s1 + ' h ' + l3o.h + ' (Empore ' + yE + ') · Angebote ' + J(a3o.filter(h => h.startsWith('kh_'))) + ' · Halle ' + s2 + ' h ' + l3u.h + ' (Halle ' + yH + ') · Angebote ' + J(a3u.filter(h => h.startsWith('kh_'))));
    ok('KB3', s1 && s2, 'Sprungpunkt fehlt: Bett ' + s1 + ', Halle ' + s2);
    ok('KB3', typeof l3o.h === 'number' && Math.abs(l3o.h - yE) <= 0.6, 'Höhe auf der Empore nicht aus dem Motor: ' + l3o.h);
    ok('KB3', typeof l3u.h === 'number' && Math.abs(l3u.h - yH) <= 0.6, 'Höhe in der Halle nicht aus dem Motor: ' + l3u.h);
    ok('KB3', a3o.includes('kh_schlafen') && a3o.includes('kh_speichern'), 'am Bett kein Schlafen/Speichern: ' + J(a3o.filter(h => h.startsWith('kh_'))));
    ok('KB3', !a3u.includes('kh_schlafen'), 'Schlafen in der Halle angeboten');
    // ---------- KB4 Schlafen ----------
    await sprung(SPRUNG.bett); await schritte(3);
    const u0 = (await lage()).uhr; const r4 = await tue('kh_schlafen'); const u1 = (await lage()).uhr;
    log('KB4 ' + J(r4) + ' · Uhr ' + u0 + ' → ' + u1 + ' (Δ ' + (u1 - u0) + ' s)');
    ok('KB4', r4 && r4.ok, 'Schlafen abgelehnt: ' + J(r4)); ok('KB4', u1 - u0 >= 8 * 3600 && u1 - u0 <= 8 * 3600 + 120, 'Uhr nicht + 8 h: ' + (u1 - u0));
    // ---------- KB5 Lager ----------
    await sprung(SPRUNG.lager); await schritte(3);
    const w0 = await ev(() => { const T = window.__aktionen().T; return { waffen: T.Q.inventar.waffen.slice(), tasche: Object.assign({}, T.Wa.tasche), sorten: Object.keys(T.Wa.R.sorten), mun: T.Sw.munition('pistole') }; });
    const v5a = await varianten('kh_waffe_ablegen');
    const r5 = await tue('kh_waffe_ablegen', 'pistole');
    const w1 = await ev(() => { const T = window.__aktionen().T; return { waffen: T.Q.inventar.waffen.slice(), lager: T.Ba.lager() }; });
    const v5h = await varianten('kh_waffe_holen'); const v5w = await varianten('kh_ware_ablegen');
    const s5 = Object.keys(w0.tasche).find(k => w0.tasche[k] > 0);
    log('KB5 Figur ' + J(w0.waffen) + ' · Auswahl ab ' + J(v5a) + ' · ' + J(r5) + ' · danach ' + J(w1) + ' · Auswahl holen ' + J(v5h) + ' · Ware ' + J(v5w).slice(0, 200));
    ok('KB5', w0.waffen.includes('pistole'), 'Sprungpunkt Lager gibt keine Pistole: ' + J(w0.waffen));
    ok('KB5', J([...v5a].sort()) === J([...w0.waffen].sort()), 'Auswahl „Waffe ins Lager“ ≠ Waffen der Figur: ' + J(v5a));
    ok('KB5', r5 && r5.ok && w1.lager.waffen.includes('pistole') && !w1.waffen.includes('pistole'), 'Einlagern wirkt nicht: ' + J(r5));
    ok('KB5', J([...v5h].sort()) === J([...w1.lager.waffen].sort()), 'Auswahl „aus dem Lager“ ≠ Lager: ' + J(v5h));
    ok('KB5', s5 && v5w.some(a => a && a.sorte === s5 && a.n === 1) && v5w.some(a => a && a.sorte === s5 && a.n === w0.tasche[s5]), 'Ware-Auswahl ohne 1/alles für ' + s5 + ': ' + J(v5w).slice(0, 200));
    // Holen nach einigen Schritten: Waffe wieder bei der Figur, Munition wie vor dem Einlagern (zweiter Prüfer K1b, Befunde 1 und 11)
    await schritte(4); const r5h = await tue('kh_waffe_holen', 'pistole'); await schritte(3);
    const w2 = await ev(() => { const T = window.__aktionen().T; return { waffen: T.Q.inventar.waffen.slice(), mun: T.Sw.munition('pistole') }; });
    log('KB5 holen ' + J(r5h) + ' · ' + J(w2) + ' · Munition vorher ' + J(w0.mun));
    ok('KB5', r5h && r5h.ok && w2.waffen.includes('pistole') && J(w2.mun) === J(w0.mun), 'Holen: Waffe oder Munition anders: ' + J(w2) + ' statt ' + J(w0.mun));
    await tue('kh_waffe_ablegen', 'pistole');
    if (s5) { const r5w = await tue('kh_ware_ablegen', { sorte: s5, n: 1 }); const lw = await ev(() => window.__aktionen().T.Ba.lager().ware); ok('KB5', r5w && r5w.ok && lw[s5] === 1, 'Ware einlagern wirkt nicht: ' + J(r5w) + ' ' + J(lw)); }
    // ---------- KB6 Schrank ----------
    await sprung(SPRUNG.schrank); await schritte(3);
    const k0 = await ev(() => { const T = window.__aktionen().T; return { an: T.Q.kleidung, schrank: T.Ba.kleider() }; });
    const v6 = await varianten('kh_anziehen'); const z6 = v6.find(k => k !== k0.an);
    const r6 = z6 ? await tue('kh_anziehen', z6) : null; const k1 = await ev(() => window.__aktionen().T.Q.kleidung);
    log('KB6 ' + J(k0) + ' · Auswahl ' + J(v6) + ' · ' + J(r6) + ' · jetzt ' + k1);
    ok('KB6', k0.schrank.length >= 2, 'Sprungpunkt Schrank: weniger als zwei Kleider: ' + J(k0.schrank));
    ok('KB6', J([...v6].sort()) === J(k0.schrank.filter(k => k !== k0.an).sort()), 'Auswahl ≠ Schrank ohne getragene: ' + J(v6));
    ok('KB6', r6 && r6.ok && k1 === z6, 'Wechsel wirkt nicht in Polizei II: ' + J(r6) + ' ' + k1);
    // ---------- KB7 Speichern und Laden ----------
    await sprung(SPRUNG.bett); await schritte(3);
    const vor = await ev(() => window.__aktionen().T.Ba.zustand_lies());
    const r7 = await tue('kh_speichern');
    const seite = await ev(() => { const m = window.__menue(), b = m.buch(); const s = b.seiten[b.seiten.length - 1]; return s ? { nr: s.nr, ba: (b.staende[s.nr] && b.staende[s.nr].zusatz && b.staende[s.nr].zusatz.basis) || null } : null; });   // MH-M Ü1: der Zustand steht im Spielstand der Seite (Block zusatz), nicht mehr in der Seite
    log('KB7 Speichern ' + J(r7) + ' · Seite ' + J(seite));
    ok('KB7', r7 && r7.ok, 'Speichern am Bett abgelehnt: ' + J(r7));
    ok('KB7', vor.lager.waffen.length > 0 && vor.anfang === 'angekommen', 'Vorbedingung: Lager leer oder Anfang nicht angekommen – KB7 hätte nichts gemessen (Befund 12): ' + J(vor));
    ok('KB7', seite && seite.ba && J(seite.ba) === J(vor), 'Seite trägt die Basis nicht: ' + J(seite && seite.ba));
    if (seite) {
      await ev(nr => { window.__menue().fuehre({ art: 'neu_laden', nr }); }, seite.nr);
      await warte(2000); await bereit(); await schritte(4);
      const nach = await ev(() => { const a = window.__aktionen && window.__aktionen(); return a && a.T.Ba ? a.T.Ba.zustand_lies() : null; });
      log('KB7 nach dem Laden ' + J(nach));
      ok('KB7', nach && J(nach.lager) === J(vor.lager) && nach.anfang === vor.anfang && J(nach.einstieg) === J(vor.einstieg), 'Basis nach dem Laden anders: ' + J(nach) + ' statt ' + J(vor));
    }
    // ---------- KB8 Sprungpunkte ----------
    const orte = await ev(N => N.map(n => { const o = D.orte.find(q => q.n === n); return o ? o.k : null; }), Object.values(SPRUNG));
    log('KB8 ' + J(orte));
    ok('KB8', orte.every(k => k === 'Neu zum Testen'), 'Sprungpunkte nicht in „Neu zum Testen“: ' + J(orte));
    await page.screenshot({ path: 'basis-welt.jpg', type: 'jpeg', quality: 70 }).catch(() => {});
    ok('KB0', !fehler.length, 'Seitenfehler im Lauf: ' + fehler.slice(0, 3).join(' | '));
  } catch (e) { log('ABBRUCH ' + String(e && e.stack || e).slice(0, 600)); }
  await br.close(); ende();
})();
