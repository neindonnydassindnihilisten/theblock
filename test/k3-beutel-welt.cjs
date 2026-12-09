// THE BLOCK – Welttest Beutel und Telefon (Strang M, Paket U3b; Auftrag 2026-12-09-1418-u3b; Bauzettel docs/plan/bauzettel-beutel-mh.md Abschnitt 5).
// Vor dem Einbau geschrieben (Regel 14). Aufruf aus einem Arbeitsordner:  node --max-old-space-size=6000 /home/claude/theblock/test/k3-beutel-welt.cjs <datei> [--gegenprobe=<art>]
//  BU0 lädt ohne Seitenfehler, Hauptmenü → Spiel, Beutel-Schicht da
//  BU1 Tab öffnet den Beutel (vier Reiter, Waffen zuerst); Esc schließt ihn und öffnet NICHT die Pause; Tab öffnet und schließt
//  BU2 Klick auf eine Waffe nimmt sie in die Hand: Soll aus dem Kern (Sw.hand()), Anzeige unten rechts nennt sie; Zeile zeigt Magazin/Vorrat des Kerns
//  BU3 Reiter Währung zeigt das Bargeld des Topfs sp:bar (Soll aus G.stand)
//  BU4 bei offenem Beutel: W bewegt die Figur nicht; ein Klick erreicht keinen später horchenden Hörer (Kampfprobe hört mousedown in der Erfassung)
//  BU5 Telefon: Sprung an die klingelnde Zelle, Meldung des Klingelns, E nimmt ab → Hörer mit Lohn des Kerns; fremdes Ziel bleibt; Ziel a, nach dem Abholen b; Ende mit Meldung, Ziel weg
//  BU6 Umbelegung Beutel Tab → J: J öffnet, Tab nicht; Fußzeile nennt J
//  BU7 Sprungpunkte „Test: Beutel – …“ und „Test: Telefon – …“ in „Neu zum Testen“; der Beutel-Sprung legt die Dinge hinein (Soll aus den Kernen)
// --gegenprobe=<art> öffnet mit ?beutelGegenprobe=<art> (haken: ?menueGegenprobe=beutel – Mausbewegung und Rad gehen an die Kamera); Rückgabewert 0, wenn die erwartete Prüfung rot wird.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { esc: 'BU1', haken: 'BU4', hand: 'BU2', maus: 'BU4', ziel: 'BU5' };
if (!datei) { console.log('Aufruf: node k3-beutel-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['BU0', 'BU1', 'BU2', 'BU3', 'BU4', 'BU5', 'BU6', 'BU7'];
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
  if (!GEGEN) fs.writeFileSync(process.env.BELEG || 'beutel-welt.txt', beleg.join('\n') + '\n');
}

(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage(), seite = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  log('=== Welttest Beutel und Telefon (test/k3-beutel-welt.cjs) · ' + path.basename(datei) + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const url = 'file://' + path.resolve(datei) + '?uhr=11&menue=1' + (GEGEN === 'haken' ? '&menueGegenprobe=beutel' : GEGEN ? '&beutelGegenprobe=' + GEGEN : '');
  const start = async () => {
    await p.goto(url); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 }); await p.waitForTimeout(3000);
    await p.keyboard.press('Enter'); await p.waitForTimeout(800);
    return p.evaluate(() => { const M = window.__menue && window.__menue(); return M ? M.m.zustand : null; });
  };
  await p.goto('file://' + path.resolve(datei) + '?menue=0'); await p.evaluate(() => { localStorage.removeItem('theblock-menue-einst'); });
  const z0 = await start();
  ok('BU0', z0 === 'spiel', 'Hauptmenü → Spiel: ' + z0);
  ok('BU0', !seite.length, 'Seitenfehler: ' + seite.join(' | '));
  const da = await p.evaluate(() => ({ akt: !!(window.__aktionen && window.__aktionen()), anz: !!window.__anzeige, beutel: !!window.__beutel, kern: !!(window.K3 && window.K3.Beutel3) }));
  log('Schichten: ' + J(da));
  ok('BU0', da.akt && da.anz, 'Aktions- oder Anzeigeschicht fehlt');
  ok('BU0', da.beutel && da.kern, 'Beutel-Schicht oder -Kern fehlt');
  const st = () => p.evaluate(() => { const b = document.getElementById('beutel'), M = window.__menue && window.__menue();
    return { sicht: !!(b && b.style.display === 'block'), reiter: b ? b.dataset.reiter : null, n: b ? b.querySelectorAll('[data-reiter]').length : 0, menue: M ? M.m.zustand : null, text: b ? b.innerText : '' }; });
  const mitte = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, oben: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e || e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }; }, sel);

  // ---------- BU1 Tab auf, Esc zu ohne Pause ----------
  await p.keyboard.press('Tab'); await p.waitForTimeout(700); const s1 = await st();
  await p.keyboard.press('Escape'); await p.waitForTimeout(700); const s2 = await st();
  if (s2.menue !== 'spiel') { await p.evaluate(() => { const M = window.__menue(); if (M && M.m.zustand !== 'spiel') M.fuehre(M.m.zurueck()); }); await p.waitForTimeout(500); }
  await p.keyboard.press('Tab'); await p.waitForTimeout(600); const s3 = await st(); await p.keyboard.press('Tab'); await p.waitForTimeout(600); const s4 = await st();
  log('BU1 Tab: ' + J([s1.sicht, s1.reiter, s1.n]) + ' · Esc: offen ' + s2.sicht + ', Menü ' + s2.menue + ' · Tab/Tab: ' + s3.sicht + '/' + s4.sicht);
  ok('BU1', s1.sicht && s1.reiter === 'waffen' && s1.n === 4, 'Tab öffnet nicht mit vier Reitern, Waffen zuerst: ' + J(s1));
  ok('BU1', /Fäuste/.test(s1.text), 'Fäuste fehlen im Reiter Waffen');
  ok('BU1', !s2.sicht && s2.menue === 'spiel', 'Esc: Beutel offen ' + s2.sicht + ', Menü ' + s2.menue + ' (Pause geöffnet?)');
  ok('BU1', s3.sicht && !s4.sicht, 'Tab öffnet/schließt nicht: ' + s3.sicht + '/' + s4.sicht);

  // ---------- BU2 Klick rüstet aus ----------
  await p.evaluate(() => { const T = window.__aktionen().T; T.Sw.gib('pistole', 2); T.K.nimm('messer'); });
  await p.keyboard.press('Tab'); await p.waitForTimeout(700);
  const zp = await p.evaluate(() => { const T = window.__aktionen().T, e = document.querySelector('#beutel .z[data-w="pistole"]'); return { da: !!e, text: e ? e.innerText : '', mun: T.Sw.munition('pistole') }; });
  const mp = await mitte('#beutel .z[data-w="pistole"]');
  if (mp) await p.mouse.click(mp.x, mp.y); await p.waitForTimeout(1500);
  const h2 = await p.evaluate(() => { const T = window.__aktionen().T, w = document.getElementById('azWaffe'), e = document.querySelector('#beutel .z[data-w="pistole"]');
    return { hand: T.Sw.hand(), anz: w && w.style.display !== 'none' ? w.dataset.name : null, markiert: !!(e && e.classList.contains('hand')) }; });
  log('BU2 Zeile ' + J(zp) + ' · Klick ' + J(mp) + ' → ' + J(h2));
  ok('BU2', zp.da && zp.text.includes(zp.mun.mag + ' / ' + zp.mun.vorrat), 'Zeile Pistole ohne Magazin/Vorrat des Kerns: ' + J(zp));
  ok('BU2', mp && mp.oben, 'Zeile nicht oben (verdeckt?)');
  ok('BU2', h2.hand === 'pistole', 'Klick: Hand im Kern ' + h2.hand);
  ok('BU2', h2.anz === 'pistole', 'Anzeige unten rechts: ' + h2.anz);
  ok('BU2', h2.markiert, 'Beutel markiert die Hand nicht');

  // ---------- BU3 Währung ----------
  await p.evaluate(() => window.__aktionen().T.G.schoepfe('sp:bar', 4321, 'w', 'entwickler'));
  const mr = await mitte('#beutel [data-reiter="waehrung"]'); if (mr) await p.mouse.click(mr.x, mr.y); await p.waitForTimeout(900);
  const w3 = await p.evaluate(() => { const q = window.__aktionen().T.G.stand('sp:bar'), dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
    const b = document.getElementById('beutel'); return { reiter: b.dataset.reiter, text: b.innerText, soll: dm(q.s + q.w), schwarz: dm(q.w) }; });
  log('BU3 Währung: Soll ' + w3.soll + ' (schwarz ' + w3.schwarz + ') · Reiter ' + w3.reiter);
  ok('BU3', w3.reiter === 'waehrung' && w3.text.includes(w3.soll) && w3.text.includes(w3.schwarz), 'Währung ≠ Topf ' + w3.soll + ': ' + w3.text.slice(0, 200));

  // ---------- BU4 Tasten und Maus gehören dem Beutel ----------
  await p.evaluate(() => { window.__bu4 = 0; window.__bu4b = 0; for (const t of ['mousedown', 'pointerdown']) addEventListener(t, () => { window.__bu4++; }, true); for (const t of ['mousemove', 'wheel']) addEventListener(t, () => { window.__bu4b++; }, { capture: true, passive: true }); });
  const mw = await mitte('#beutel [data-reiter="waffen"]'); if (mw) await p.mouse.click(mw.x, mw.y); await p.waitForTimeout(500);
  const ma = await mitte('#beutel .z[data-w="faust"]'); if (ma) await p.mouse.click(ma.x, ma.y); await p.waitForTimeout(900);
  const mz = await mitte('#beutel .liste'); if (mz) { await p.mouse.move(mz.x - 30, mz.y); await p.mouse.move(mz.x + 30, mz.y + 5); await p.mouse.wheel(0, 120); } await p.waitForTimeout(400);
  const pos0 = await p.evaluate(() => [window.__sp.x, window.__sp.z]);
  await p.keyboard.down('w'); await p.waitForTimeout(2500); await p.keyboard.up('w'); await p.waitForTimeout(500);
  const pos1 = await p.evaluate(() => [window.__sp.x, window.__sp.z]);
  const b4 = await p.evaluate(() => ({ spaet: window.__bu4, spaetB: window.__bu4b, hand: window.__aktionen().T.Sw.hand() || window.__aktionen().T.K.hand(), offen: window.__beutel.offen() }));
  log('BU4 Figur ' + J(pos0) + ' → ' + J(pos1) + ' · später Hörer mousedown/pointerdown ' + b4.spaet + ' · Hand ' + b4.hand);
  ok('BU4', Math.hypot(pos1[0] - pos0[0], pos1[1] - pos0[1]) < 0.05, 'W bewegt die Figur bei offenem Beutel: ' + J(pos0) + ' → ' + J(pos1));
  ok('BU4', b4.spaet === 0, 'Klick erreicht spät horchende Hörer (' + b4.spaet + '×)');
  ok('BU4', b4.spaetB === 0, 'Mausbewegung/Rad erreichen spät horchende Hörer (Kamera) (' + b4.spaetB + '×)');
  ok('BU4', b4.hand === 'faust' && b4.offen, 'Klick auf Fäuste: Hand ' + b4.hand + ', offen ' + b4.offen);
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);

  // ---------- BU5 Telefon ----------
  const iT = await p.evaluate(() => D.orte.findIndex(o => o.n === 'Test: Telefon – klingelnde Zelle'));
  await p.evaluate(i => window.sprung(i), iT); await p.waitForTimeout(1500);
  const t0 = await p.evaluate(() => { const T = window.__aktionen().T, s = window.__sp, L = T.Tf.klingelnde(); const d = Math.min(...L.map(z => Math.hypot(z.x - s.x, z.y - s.z)));
    return { d, meld: document.getElementById('azMeld').innerText, n: L.length }; });
  // E: steht nur das Abnehmen an, nimmt E direkt ab; sonst öffnet E das Menü L (W-M1-9) – dann den Eintrag wie der Spieler anklicken
  await p.keyboard.press('e'); await p.waitForTimeout(1200);
  const mL = await p.evaluate(() => { const M = document.getElementById('spielMenue'); if (!M || M.style.display !== 'block') return null; const e = [...M.querySelectorAll('.e')].find(x => /Klingelndes Telefon abnehmen/.test(x.innerText));
    if (!e) return { fehlt: M.innerText.slice(0, 200) }; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  if (mL && mL.x) { await p.mouse.click(mL.x, mL.y); await p.waitForTimeout(1200); }
  log('BU5 E → ' + (mL ? 'Menü L ' + J(mL) : 'direkt'));
  const t1 = await p.evaluate(() => { const T = window.__aktionen().T, H = document.getElementById('hoerer'), A = T.Tf.angebot, dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
    const M = document.getElementById('spielMenue'); return { angebot: !!A, soll: A ? dm(A.lohn_pf) : null, sicht: H.style.display === 'block', zustand: H.dataset.zustand, text: H.innerText, menueL: !!(M && M.style.display === 'block') }; });
  if (t1.menueL) await p.keyboard.press('Escape');
  // fremdes Ziel bleibt (W-U3b-7)
  const t2 = await p.evaluate(async () => { const T = window.__aktionen().T, S = window.__spiel(), F = { name: 'fremd', x: 10, y: 10 }; S.zielSetzen(F);
    const r = window.__aktionen().A.tue('auftrag_annehmen', T.Tf.angebot ? T.Tf.angebot.zelle : null); await new Promise(f => setTimeout(f, 1200));
    const bleibt = S.aktuellesZiel() === F; S.zielSetzen(null); await new Promise(f => setTimeout(f, 1200)); const X = T.Tf.auftrag, Z = S.aktuellesZiel();
    // eigenes Ziel während des Auftrags setzen und wieder löschen: das eigene bleibt, danach kommt das Auftrags-Ziel zurück (Befund 8)
    const F2 = { name: 'fremd2', x: 20, y: 20 }; S.zielSetzen(F2); await new Promise(f => setTimeout(f, 1200)); const bleibt2 = S.aktuellesZiel() === F2;
    S.zielSetzen(null); await new Promise(f => setTimeout(f, 1200)); const Z2 = S.aktuellesZiel();
    const H = document.getElementById('hoerer'); return { ok: r.ok, bleibt, bleibt2, zurueck: !!(Z2 && X && Z2.x === X.a.x && Z2.y === X.a.y), x: X && { a: X.a, b: X.b, art: X.art }, ziel: Z && { x: Z.x, y: Z.y }, h: H.dataset.zustand, text: H.innerText }; });
  // abholen (Kurier zu Fuß; Fahrdienst braucht ein Auto – dann gilt nur der Abholpunkt)
  let t3 = null, t4 = null;
  if (t2.x && t2.x.art === 'kurier') {
    t3 = await p.evaluate(async () => { const T = window.__aktionen().T, X = T.Tf.auftrag; window.__sp.x = X.a.x; window.__sp.z = X.a.y; T.W.spieler.x = X.a.x; T.W.spieler.y = X.a.y;
      for (let i = 0; i < 40 && T.Tf.auftrag && T.Tf.auftrag.phase === 'abholen'; i++) await new Promise(f => setTimeout(f, 250)); await new Promise(f => setTimeout(f, 800));
      const Z = window.__spiel().aktuellesZiel(); return { phase: T.Tf.auftrag && T.Tf.auftrag.phase, ziel: Z && { x: Z.x, y: Z.y }, text: document.getElementById('hoerer').innerText }; });
    t4 = await p.evaluate(async () => { const T = window.__aktionen().T, X = T.Tf.auftrag; window.__sp.x = X.b.x; window.__sp.z = X.b.y; T.W.spieler.x = X.b.x; T.W.spieler.y = X.b.y;
      for (let i = 0; i < 40 && T.Tf.auftrag; i++) await new Promise(f => setTimeout(f, 250)); await new Promise(f => setTimeout(f, 800));
      return { laeuft: !!T.Tf.auftrag, zuletzt: T.Tf.zuletzt, ziel: window.__spiel().aktuellesZiel(), meld: document.getElementById('azMeld').innerText, sicht: document.getElementById('hoerer').style.display }; });
  }
  log('BU5 Klingeln ' + J(t0) + ' · Abnehmen ' + J(t1) + ' · Annehmen ' + J(t2) + ' · Abholen ' + J(t3) + ' · Ende ' + J(t4));
  ok('BU5', t0.n > 0 && t0.d < 3 && /klingelt/i.test(t0.meld), 'Sprung/Klingeln: ' + J(t0));
  ok('BU5', t1.angebot && t1.sicht && t1.zustand === 'angebot' && t1.text.includes(t1.soll), 'Hörer nach dem Abnehmen ≠ Angebot des Kerns: ' + J(t1));
  ok('BU5', t2.ok && t2.bleibt && t2.bleibt2, 'fremdes Ziel überschrieben oder Annahme abgelehnt: ' + J(t2));
  ok('BU5', t2.zurueck, 'Auftrags-Ziel kommt nach dem Löschen des eigenen nicht zurück: ' + J(t2));
  ok('BU5', t2.x && t2.ziel && t2.ziel.x === t2.x.a.x && t2.ziel.y === t2.x.a.y && t2.h === 'auftrag', 'Ziel beim Abholen ≠ a: ' + J(t2));
  ok('BU5', t2.x && t2.x.art === 'kurier', 'kein Kurier-Auftrag an dieser Zelle (Abholen nicht geprüft): ' + J(t2.x));
  ok('BU5', t3 && t3.phase === 'bringen' && t3.ziel && t3.ziel.x === t2.x.b.x && t3.ziel.y === t2.x.b.y, 'nach dem Abholen Ziel ≠ b: ' + J(t3));
  ok('BU5', t4 && !t4.laeuft && t4.zuletzt && t4.zuletzt.ok && /erledigt/.test(t4.meld) && !t4.ziel && t4.sicht === 'none', 'Ende: ' + J(t4));

  // ---------- BU6 Umbelegung ----------
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  const z6 = await p.evaluate(() => { const M = window.__menue(); if (!M || M.m.zustand !== 'pause') return 'keine Pause: ' + (M && M.m.zustand); M.fuehre(M.m.waehle('einst')); M.m.reiter = 'tasten'; M.fuehre(M.m.waehle('taste:Tab')); return M.m.zustand; });
  await p.keyboard.press('j'); await p.waitForTimeout(400);
  const e6 = await p.evaluate(() => { const M = window.__menue(); return M ? M.einst().tasten : null; });
  for (let i = 0; i < 4; i++) { const z = await p.evaluate(() => window.__menue().m.zustand); if (z === 'spiel') break; await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  await p.waitForTimeout(600);
  await p.keyboard.press('Tab'); await p.waitForTimeout(800); const tabAuf = (await st()).sicht; if (tabAuf) { await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
  await p.keyboard.press('j'); await p.waitForTimeout(800); const s6 = await st();
  log('BU6 Umbelegung: ' + z6 + ' → ' + J(e6) + ' · Tab öffnet ' + tabAuf + ' · J öffnet ' + s6.sicht);
  ok('BU6', e6 && e6.Tab === 'KeyJ', 'Umbelegung Tab → J nicht gespeichert: ' + J(e6));
  ok('BU6', s6.sicht && !tabAuf, 'J öffnet ' + s6.sicht + ', Tab öffnet ' + tabAuf);
  ok('BU6', /\bJ\b/.test(s6.text.split('\n').pop()), 'Fußzeile nennt nicht J: ' + s6.text.split('\n').pop());
  await p.keyboard.press('j'); await p.waitForTimeout(500);

  // ---------- BU7 Sprungpunkte ----------
  const o7 = await p.evaluate(() => D.orte.filter(o => /^Test: (Beutel|Telefon) – /.test(o.n)).map(o => ({ n: o.n, k: o.k, soll: !!o.soll })));
  const iB = await p.evaluate(() => D.orte.findIndex(o => o.n === 'Test: Beutel – Waffen und Ausrüstung'));
  await p.evaluate(() => { const T = window.__aktionen().T; T.Q.inventar.waffen.length = 0; T.Wf.n.clear && T.Wf.n.clear(); T.I.getragen.length = 0; });
  await p.evaluate(i => window.sprung(i), iB); await p.waitForTimeout(900);
  await p.keyboard.press('j'); await p.waitForTimeout(800);
  const b7 = await p.evaluate(() => { const T = window.__aktionen().T, b = window.__beutel.bild(); return { kern: { pistole: T.Sw.besitzt('pistole'), messer: T.K.besitzt('messer'), flasche: T.Wf.stueck('flasche'), haube: T.I.getragen.some(x => x.d === 'sturmhaube') },
    beutel: b ? b.waffen.map(w => w.w) : null, sicht: document.getElementById('beutel').style.display }; });
  log('BU7 Sprungpunkte ' + J(o7) + ' · nach dem Sprung ' + J(b7));
  ok('BU7', o7.length === 2 && o7.every(o => o.k === 'Neu zum Testen' && o.soll), 'Sprungpunkte: ' + J(o7));
  ok('BU7', b7.kern.pistole && b7.kern.messer && b7.kern.flasche >= 3 && b7.kern.haube, 'Sprung legt nicht alles hinein: ' + J(b7.kern));
  ok('BU7', b7.beutel && ['pistole', 'messer', 'flasche'].every(w => b7.beutel.includes(w)) && b7.sicht === 'block', 'Beutel zeigt es nicht: ' + J(b7));
  await p.screenshot({ path: 'beutel-welt.jpg', quality: 70 });
  ok('BU0', !seite.length, 'Seitenfehler am Ende: ' + seite.join(' | '));
  await br.close();
  ende();
})().catch(e => { log('ABBRUCH: ' + String(e).slice(0, 300)); for (const n of PRUEF) if (!E[n]) ok(n, false, 'Abbruch'); ende(); });
