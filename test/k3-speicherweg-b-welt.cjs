// THE BLOCK – Welttest „Ein Speicherweg, Teil b: eigene Autos und Inventar“ (Strang M, Paket Ü1b; Auftrag 2026-12-10-0818-ue1b; Bauzettel docs/plan/bauzettel-speicherweg-mh.md Abschnitt Ü1b).
// Aufruf aus einem Arbeitsordner:  node --max-old-space-size=6000 /home/claude/theblock/test/k3-speicherweg-b-welt.cjs <datei> [--gegenprobe=<art>]
//  WB0 lädt ohne Seitenfehler; Spielstand der Seite hat autos und inventar angemeldet
//  WB1 ein eigener Wagen (gekauft am Händler, getunt, angeschlagen), ein Wrack, Getragenes und eine Ablage; Speichern: der Stand trägt autos und inventar
//  WB2 Seite laden (Neuladen über das Menü): eigene Wagen gleich (Lage, Zustand, Tuning, Wrack), der heile Wagen hat einen Wagen des Motors an seiner Stelle (einsteigbar), Inventar gleich
// --gegenprobe=seite öffnet mit ?ue1bGegenprobe=seite (Autos und Inventar nicht angemeldet) → WB0 und WB2 rot.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
if (!datei) { console.log('Aufruf: node k3-speicherweg-b-welt.cjs <datei> [--gegenprobe=seite]'); process.exit(2); }
const PRUEF = ['WB0', 'WB1', 'WB2'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const J = x => JSON.stringify(x);
const warte = ms => new Promise(r => setTimeout(r, ms));
const SOLL = ['autos', 'inventar'];
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E.WB2 && !E.WB2.length); log('GEGENPROBE ' + GEGEN + ': WB2 ' + (rot ? 'rot – wie erwartet' : 'grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (process.env.BELEG) fs.writeFileSync(path.resolve(process.env.BELEG), beleg.join('\n') + '\n');
}
(async () => {
  const sha = require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12);
  log('=== Welttest Speicherweg b (test/k3-speicherweg-b-welt.cjs) · ' + path.basename(datei) + ' · sha1 ' + sha + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await br.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  const url = 'file://' + path.resolve(datei) + '?uhr=11&menue=1' + (GEGEN === 'seite' ? '&ue1bGegenprobe=seite' : '');
  const bereit = async () => { await page.waitForFunction(() => window.__fertig === true || window.__fehler, null, { timeout: 600000 }); await warte(1500); };
  const ev = (f, a) => page.evaluate(f, a);
  const klick = async id => { const r = await ev(s => { const e = document.querySelector('[data-menue="' + s + '"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, id);
    if (r) await page.mouse.click(r.x, r.y); await warte(400); return !!r; };
  // Zustand, gelesen an den Kernen der Seite (nicht am Spielstand)
  const kerne = () => ev(() => { const ah = window.__autohaendler(), AH = ah.AH, AK = ah.AK, I = window.__inventar().I;
    const r3 = v => Math.round(v * 1000) / 1000;
    const autos = AH.besitz.map(e => { const w = e.w, q = w.k ? AH.lage(w) : w;   /* lageM der Probe liest ohne Wagen des Motors c.z (gibt es am Eintrag nicht): dann die Lage am Eintrag */ return { id: e.id, modell: e.modell, kaputt: !!e.kaputt, x: r3(q.x), y: r3(q.y), zustand: w.zustand ?? 100, tuning: w.tuning, in_ak: AK.wagen.includes(w),
      motor: e.kaputt ? null : !!(w.k && typeof karren !== 'undefined' && karren.includes(w.k)) }; });   /* ein Wrack steht in der Garage: Wagen des Motors erst beim Holen */
    return { n: AH.n, autos: JSON.stringify(autos), anz: autos.length, motor: autos.filter(a => a.motor === true).length, heil: autos.filter(a => !a.kaputt).length,
      inv: JSON.stringify({ g: I.getragen, t: I.tasche, a: I.auf, l: [...I.lagerung.entries()].filter(([, L]) => L.length).sort() }) }; });
  try {
    await page.goto('file://' + path.resolve(datei) + '?menue=0'); await ev(() => { localStorage.removeItem('theblock-menue-seiten'); localStorage.removeItem('theblock-menue-einst'); });
    await page.goto(url); await bereit();
    // ---------- WB0 ----------
    const a = await ev(() => { const Sp = window.__ausbauA().a11.sp; return { an: Sp.angemeldet ? Sp.angemeldet() : null, ah: !!window.__autohaendler(), iv: !!window.__inventar() }; });
    log('WB0 angemeldet ' + J(a.an) + ', Autohändler ' + a.ah + ', Inventar ' + a.iv + ', Seitenfehler ' + fehler.length);
    ok('WB0', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
    ok('WB0', a.ah && a.iv, 'Autohändler oder Inventar fehlt in der Seite');
    ok('WB0', Array.isArray(a.an) && SOLL.every(k => a.an.includes(k)), 'nicht angemeldet: ' + J(SOLL.filter(k => !(a.an || []).includes(k))));
    // ---------- WB1 ----------
    await klick('neu'); await warte(600);
    const r1 = await ev(() => {
      const ah = window.__autohaendler(), AH = ah.AH, AK = ah.AK, I = window.__inventar().I, g = window.__geld().g;
      g.schoepfe('sp:bar', 10000000, 's', 'entwickler');
      // Kauf am Händler: der Spieler steht nicht dort – nur die Suche nach dem nächsten Händler wird für diesen Aufruf auf den ersten gesetzt (Kauf, Stellplatz, Wagen des Motors wie im Spiel)
      const n0 = AH.naechster; AH.naechster = (L, m) => L === AH.haendler ? AH.haendler[0] : n0.call(AH, L, m);
      let k1, k2; try { k1 = AH.kaufe(AH.angebot[1].modell); k2 = AH.kaufe(AH.angebot[0].modell); } finally { AH.naechster = n0; }
      if (!k1.ok || !k2.ok) return { ok: false, grund: 'kauf ' + JSON.stringify([k1.grund, k2.grund]) };
      k1.w.tuning = { motor: 2, nitro: 1 }; k1.w.fahrwerte = AH.fahrwerte(k1.w.tuning); k1.w.zustand = 40;
      const e2 = AH.eintrag(k2.w.besitz); k2.w.zustand = 0; AK.nimm(k2.w); e2.kaputt = true; k2.w.kaputt = true;
      I.getragen.push({ d: 'sturmhaube' }, { d: 'brecheisen' }); I.tasche = true; I.auf = true;
      const U = I.Q.D.unterschlupfe[0]; I.lager_von(U.id).push({ d: 'seil' });
      return { ok: true };
    });
    ok('WB1', r1.ok, 'Aufbau: ' + J(r1));
    await warte(1500);
    const r2 = await ev(() => { const r = window.__ausbauA().a11.sp.speichere({ entwickler: true }); return { ok: r.ok, grund: r.grund }; });
    ok('WB1', r2.ok, 'speichere: ' + J(r2));
    const vor = await kerne();
    const se = await ev(() => { const b = JSON.parse(localStorage.getItem('theblock-menue-seiten') || 'null'); const s = b && b.seiten[b.seiten.length - 1]; const st = s && b.staende[s.nr];
      return s ? { nr: s.nr, zusatz: st && st.zusatz ? Object.keys(st.zusatz) : null, autos: st && st.zusatz && st.zusatz.autos ? st.zusatz.autos.besitz.length : null } : null; });
    log('WB1 Seite ' + J(se) + ' · vorher ' + J({ n: vor.n, anz: vor.anz, heil: vor.heil, motor: vor.motor }) + ' ' + vor.autos.slice(0, 300) + ' · Inventar ' + vor.inv);
    ok('WB1', vor.anz === 2 && vor.heil === 1 && vor.motor === 1, 'Ausgangslage falsch (zahnlos): ' + vor.autos.slice(0, 300));
    ok('WB1', se && Array.isArray(se.zusatz) && SOLL.every(k => se.zusatz.includes(k)), 'Stand ohne autos/inventar: ' + J(se));
    // ---------- WB2: Seite laden mit Neuladen ----------
    for (let i = 0; i < 4 && (await ev(() => window.__menue().m.zustand)) !== 'pause'; i++) { await page.keyboard.press('Escape'); await warte(400); }
    await klick('laden'); await warte(300);
    if (se) { await klick('seite:' + se.nr); await warte(300); }
    await Promise.all([page.waitForEvent('load', { timeout: 600000 }), klick('ja')]).catch(e => ok('WB2', false, 'Neuladen: ' + String(e).slice(0, 100)));
    await bereit();
    await page.waitForFunction(() => window.__menue && window.__menue() && !window.__menue().laedt() && window.__k3().W.runde > 2, null, { timeout: 120000 }).catch(() => ok('WB2', false, 'nach dem Laden nicht im Spiel'));
    await warte(1500);
    const nach = await kerne();
    log('WB2 nachher ' + J({ n: nach.n, anz: nach.anz, heil: nach.heil, motor: nach.motor }) + ' ' + nach.autos.slice(0, 300) + ' · Inventar ' + nach.inv);
    ok('WB2', nach.autos === vor.autos, 'eigene Wagen nach Laden ≠ vorher: ' + nach.autos.slice(0, 300) + ' Soll ' + vor.autos.slice(0, 300));
    ok('WB2', nach.n === vor.n, 'Kennungs-Zählung ' + nach.n + ' Soll ' + vor.n);
    ok('WB2', nach.inv === vor.inv, 'Inventar ' + nach.inv + ' Soll ' + vor.inv);
    // nach dem Laden noch einmal lesen: der Stand muss wieder ladbar sein (Befund im Lauf: ein Wrack ohne Wagen des Motors gab y = null)
    const wieder = await ev(() => { const Sp = window.__ausbauA().a11.sp, Z = Sp.lies().zusatz; return { a: !!Z.autos && Sp.zusatz.get('autos').pruefe(Z.autos), i: !!Z.inventar && Sp.zusatz.get('inventar').pruefe(Z.inventar), z: JSON.stringify(Z.autos || null).slice(0, 300) }; });
    log('WB2 nach dem Laden wieder gelesen: ' + J(wieder));
    ok('WB2', wieder.a && wieder.i, 'nach dem Laden gelesener Stand wäre nicht ladbar: ' + J(wieder));
    ok('WB2', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
  } catch (e) { ok('WB2', false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 300)); }
  await br.close(); ende();
})();
