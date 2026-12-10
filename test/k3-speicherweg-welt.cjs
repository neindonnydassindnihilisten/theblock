// THE BLOCK – Welttest „Ein Speicherweg“ (Strang M, Paket Ü1; Auftrag 2026-12-10-0719-ue1; Bauzettel docs/plan/bauzettel-speicherweg-mh.md).
// Aufruf aus einem Arbeitsordner:  node --max-old-space-size=6000 /home/claude/theblock/test/k3-speicherweg-welt.cjs <datei> [--gegenprobe=<art>]
//  WW0 lädt ohne Seitenfehler; Spielstand der Seite (Probe A11) hat Leben, Basis, Growhaus, Bauen, Fortschritt angemeldet; fehlende() leer
//  WW1 Speichern über die Seite: der Stand trägt zusatz mit allen fünf; die Seite selbst trägt keine Teilzustände (ba, gh, bau, stat)
//  WW2 Seite laden (Neuladen über das Menü): Leben, satt, Kesselhaus, Growhaus, Bauen, Bargeld wie gespeichert
// --gegenprobe=seite öffnet mit ?basisGegenprobe=seite (Basis nicht angemeldet) → WW0 und WW2 rot.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
if (!datei) { console.log('Aufruf: node k3-speicherweg-welt.cjs <datei> [--gegenprobe=seite]'); process.exit(2); }
const PRUEF = ['WW0', 'WW1', 'WW2'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const J = x => JSON.stringify(x);
const warte = ms => new Promise(r => setTimeout(r, ms));
const SOLL = ['leben', 'basis', 'growhaus', 'bauen', 'statistik'];
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E.WW2 && !E.WW2.length); log('GEGENPROBE ' + GEGEN + ': WW2 ' + (rot ? 'rot – wie erwartet' : 'grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (process.env.BELEG) fs.writeFileSync(path.resolve(process.env.BELEG), beleg.join('\n') + '\n');
}
(async () => {
  const sha = require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12);
  log('=== Welttest Speicherweg (test/k3-speicherweg-welt.cjs) · ' + path.basename(datei) + ' · sha1 ' + sha + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await br.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  const url = 'file://' + path.resolve(datei) + '?uhr=11&menue=1' + (GEGEN === 'seite' ? '&basisGegenprobe=seite' : '');
  const bereit = async () => { await page.waitForFunction(() => window.__fertig === true || window.__fehler, null, { timeout: 600000 }); await warte(1500); };
  const ev = (f, a) => page.evaluate(f, a);
  const klick = async id => { const r = await ev(s => { const e = document.querySelector('[data-menue="' + s + '"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, id);
    if (r) await page.mouse.click(r.x, r.y); await warte(400); return !!r; };
  // Zustand, gelesen an den Kernen der Seite (nicht am Spielstand)
  const kerne = () => ev(() => { const L = window.__leben().L, Ba = window.__basis(), Gh = window.__growhaus(), Bk = window.__bau(), g = window.__geld().g.stand('sp:bar');
    return { leben: L.leben, satt_bis: L.satt_bis, ba: JSON.stringify(Ba.zustand_lies()), gh: JSON.stringify(Gh.zustand_lies()), bau: JSON.stringify(Bk.zustand_lies()), bar: g.s + g.w }; });
  try {
    await page.goto('file://' + path.resolve(datei) + '?menue=0'); await ev(() => { localStorage.removeItem('theblock-menue-seiten'); localStorage.removeItem('theblock-menue-einst'); });
    await page.goto(url); await bereit();
    // ---------- WW0 ----------
    const a = await ev(() => { const Sp = window.__ausbauA().a11.sp; return { an: Sp.angemeldet ? Sp.angemeldet() : null, fehlt: Sp.fehlende ? Sp.fehlende() : null, menue: !!(window.__menue && window.__menue()) }; });
    log('WW0 angemeldet ' + J(a.an) + ', fehlende ' + J(a.fehlt) + ', Seitenfehler ' + fehler.length);
    ok('WW0', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
    ok('WW0', Array.isArray(a.an) && SOLL.every(k => a.an.includes(k)), 'nicht angemeldet: ' + J(SOLL.filter(k => !(a.an || []).includes(k))));
    ok('WW0', Array.isArray(a.fehlt) && a.fehlt.length === 0, 'fehlende(): ' + J(a.fehlt));
    // ---------- WW1 ----------
    // ins Spiel (Hauptmenü → Neues Spiel; ohne ?anfang=1 kein Ladeblatt), dann direkt über den Spielstand der Seite speichern (Hülle der Menü-Schicht legt die Seite an)
    await klick('neu'); await warte(600);
    log('WW1 Menü nach „Neues Spiel“: ' + await ev(() => window.__menue().m.zustand));
    const r1 = await ev(() => {
      const L = window.__leben().L, Ba = window.__basis(), Gh = window.__growhaus(), Bk = window.__bau(), W = window.__k3().W;
      L.leben = 57; L.satt_bis = W.uhr.t + 5000;
      const zb = Ba.zustand_lies(); zb.kleider = zb.kleider.concat(['[Platzhalter-Jacke]']); zb.einstieg = { aktiv: true, erledigt: ['kesselhaus'] }; const b1 = Ba.zustand_schreibe(zb);
      const zg = Gh.zustand_lies(); zg.wasser = Math.min(3, Gh.R.wasser_max); const g1 = Gh.zustand_schreibe(zg);
      const zk = Bk.zustand_lies(); zk.material = 7; const k1 = Bk.zustand_schreibe(zk);
      window.__geld().g.schoepfe('sp:bar', 12345, 's', 'entwickler');
      const r = window.__ausbauA().a11.sp.speichere({ entwickler: true });
      return { b1, g1, k1, ok: r.ok, grund: r.grund };
    });
    ok('WW1', r1.ok, 'speichere: ' + J(r1));
    const vor = await kerne();
    const se = await ev(() => { const b = JSON.parse(localStorage.getItem('theblock-menue-seiten') || 'null'); const s = b && b.seiten[b.seiten.length - 1]; const st = s && b.staende[s.nr];
      return s ? { nr: s.nr, schluessel: Object.keys(s), zusatz: st && st.zusatz ? Object.keys(st.zusatz) : null, fassung: st && st.fassung } : null; });
    log('WW1 Seite ' + J(se) + ' · Kerne vorher ' + J({ leben: vor.leben, satt_bis: vor.satt_bis, bar: vor.bar }));
    ok('WW1', se && se.fassung === 5 && Array.isArray(se.zusatz) && SOLL.every(k => se.zusatz.includes(k)), 'Stand ohne alle Teile im zusatz: ' + J(se));
    ok('WW1', se && !['ba', 'gh', 'bau', 'stat'].some(k => se.schluessel.includes(k)), 'Seite trägt noch Teilzustände: ' + J(se && se.schluessel));
    // ---------- WW2: Seite laden mit Neuladen ----------
    for (let i = 0; i < 4 && (await ev(() => window.__menue().m.zustand)) !== 'pause'; i++) { await page.keyboard.press('Escape'); await warte(400); }
    log('WW2 Menü vor dem Laden: ' + await ev(() => window.__menue().m.zustand));
    await klick('laden'); await warte(300);
    if (se) { await klick('seite:' + se.nr); await warte(300); }
    await Promise.all([page.waitForEvent('load', { timeout: 600000 }), klick('ja')]).catch(e => ok('WW2', false, 'Neuladen: ' + String(e).slice(0, 100)));
    await bereit();
    await page.waitForFunction(() => window.__menue && window.__menue() && !window.__menue().laedt() && window.__k3().W.runde > 2, null, { timeout: 120000 }).catch(() => ok('WW2', false, 'nach dem Laden nicht im Spiel'));
    const nach = await kerne();
    log('WW2 Kerne nachher ' + J({ leben: nach.leben, satt_bis: nach.satt_bis, bar: nach.bar }));
    ok('WW2', nach.leben === 57, 'Leben ' + nach.leben + ' Soll 57');
    ok('WW2', nach.satt_bis === vor.satt_bis, 'satt_bis ' + nach.satt_bis + ' Soll ' + vor.satt_bis);
    ok('WW2', nach.bar === vor.bar, 'Bargeld ' + nach.bar + ' Soll ' + vor.bar);
    ok('WW2', nach.ba === vor.ba, 'Kesselhaus ' + nach.ba.slice(0, 160) + ' Soll ' + vor.ba.slice(0, 160));
    ok('WW2', nach.gh === vor.gh, 'Growhaus ungleich');
    ok('WW2', nach.bau === vor.bau, 'Bauen ungleich');
    ok('WW2', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
  } catch (e) { ok('WW2', false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 300)); }
  await br.close(); ende();
})();
