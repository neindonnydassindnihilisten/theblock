// THE BLOCK – Welttest Stadtplan und Minikarte (Strang M, Paket U3a; Auftrag 2026-12-09-1318-u3a; Bauzettel docs/plan/bauzettel-karte-mh.md Abschnitt 5).
// Vor dem Einbau geschrieben (Regel 14, LM4). Aufruf aus einem Arbeitsordner:  node --max-old-space-size=6000 /home/claude/theblock/test/k3-karte-welt.cjs <datei> [--gegenprobe=<art>]
//  KW0 lädt ohne Seitenfehler, Hauptmenü → Spiel, Spiel-, Aktions- und Kartenschicht da
//  KW1 Stadtplan auf M; freistehende Symbole als Emailleschild gezeichnet: Bildpunkt 9 px rechts/5 px über der Mitte in Schildfarbe (ein alter Kreis mit Radius 9 läge dort nicht);
//      Läden aller Arten (mindestens 15 Arten im Bild, darunter Arten, die die alte Karte nicht kannte)
//  KW2 Zeiger über einem Kiosk: Hinweis nennt Namen und die Handlungen der Aktionsschicht an diesem Laden (Soll aus K3.Aktionen3 in der Seite, nicht aus der Kartenschicht – LM14)
//  KW3 eigene Position blinkt: an der Figur wechseln die Bildpunkte zwischen Figurfarbe und anderem (12 Proben)
//  KW4 Straßennamen in der Grundansicht: Soll aus D.namen (im Bild liegende Straßen), Ist = gezeichnete Namen; an freistehenden Namen dunkle Schrift-Bildpunkte
//  KW5 Rechtsklick setzt Ping: Kern-Ping an der Stelle, Bildpunkte in Ping-Farbe auf Stadtplan und Minikarte (innen bzw. Randpfeil), Ziel unverändert, keine neuen Elemente außerhalb von Karte und Minikarte; nach Ablauf weg
//  KW6 Filter Einkauf aus: keine Kioske mehr gezeichnet; nach Neuladen noch aus
//  KW7 nach Umbelegung (Stadtplan auf J): Kopfzeile und Minikarte nennen J, J öffnet, M nicht
// --gegenprobe=<art> öffnet die Seite mit ?karteGegenprobe=<art>; Rückgabewert 0, wenn die erwartete Prüfung rot wird.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const KURZ = ARGV.includes('--ohne-ablauf');   // Gegenproben: Ablauf des Pings (61 s) überspringen
const ERWARTET = { kreis: 'KW1', erklaerung: 'KW2', blink: 'KW3', strassen: 'KW4', pingwelt: 'KW5', filter: 'KW6', taste: 'KW7' };
if (!datei) { console.log('Aufruf: node k3-karte-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['KW0', 'KW1', 'KW2', 'KW3', 'KW4', 'KW5', 'KW6', 'KW7'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const ERKL_MAX = 6, PING_S = 60;
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync(process.env.BELEG || 'karte-welt.txt', beleg.join('\n') + '\n');
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const nah = (a, b, t = 40) => a && b && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= t;

(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage(), seite = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  log('=== Welttest Karte (test/k3-karte-welt.cjs) · ' + path.basename(datei) + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const url = 'file://' + path.resolve(datei) + '?uhr=11&menue=1' + (GEGEN ? '&karteGegenprobe=' + GEGEN : '');
  const start = async () => {
    await p.goto(url); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 }); await p.waitForTimeout(3000);
    await p.keyboard.press('Enter'); await p.waitForTimeout(800);
    return p.evaluate(() => { const M = window.__menue && window.__menue(); return M ? M.m.zustand : null; });
  };
  await p.goto('file://' + path.resolve(datei) + '?menue=0'); await p.evaluate(() => { localStorage.removeItem('theblock-karte-filter'); localStorage.removeItem('theblock-menue-einst'); });
  const z0 = await start();
  ok('KW0', z0 === 'spiel', 'Hauptmenü → Spiel: ' + z0);
  ok('KW0', !seite.length, 'Seitenfehler: ' + seite.join(' | '));
  const da = await p.evaluate(() => ({ spiel: !!(window.__spiel && window.__spiel()), ui: !!(window.__spielUI && window.__spielUI()), akt: !!(window.__aktionen && window.__aktionen()), karte: typeof window.__karteU3 === 'function' && !!window.__karteU3() }));
  log('Schichten: ' + JSON.stringify(da));
  ok('KW0', da.spiel && da.ui && da.akt, 'Spiel-, UI- oder Aktionsschicht fehlt');
  ok('KW0', da.karte, 'Kartenschicht U3a fehlt (window.__karteU3)');
  const pix = (sel, x, y) => p.evaluate(([sel, x, y]) => { const c = document.querySelector(sel); if (!c) return null; const r = c.getBoundingClientRect(), k = c.width / r.width;
    const d = c.getContext('2d').getImageData(Math.round((x - r.left) * k), Math.round((y - r.top) * k), 1, 1).data; return [d[0], d[1], d[2]]; }, [sel, x, y]);
  const KC = '#spielKarte canvas', MC = '#spielMini canvas';
  // Minikarte in Leinwand-Punkten lesen: ihr Kasten ist per CSS um −1° gedreht, die Bildlage aus getBoundingClientRect wiche am Rand um 2–4 px ab
  const pixC = (sel, x, y) => p.evaluate(([sel, x, y]) => { const c = document.querySelector(sel); if (!c) return null; const d = c.getContext('2d').getImageData(Math.round(x), Math.round(y), 1, 1).data; return [d[0], d[1], d[2]]; }, [sel, x, y]);

  // ---------- KW1 Schilder ----------
  await p.evaluate(() => { const s = window.__aktionen(); s.T.W.spieler.x = 1180; s.T.W.spieler.y = 1700; window.__sp.x = 1180; window.__sp.z = 1700; });   // Altstadt: viele Läden
  await p.waitForTimeout(800);
  await p.keyboard.press('m'); await p.waitForTimeout(1500);
  const offen = await p.evaluate(() => window.__spielUI().karteOffen());
  ok('KW1', offen, 'M öffnet den Stadtplan nicht');
  const sy = await p.evaluate(() => window.__spielUI().symbole());
  const arten = [...new Set(sy.map(s => s.art))];
  log('KW1 Symbole im Bild: ' + sy.length + ', Arten ' + arten.length + ': ' + arten.slice(0, 20).join(','));
  ok('KW1', arten.length >= 15, 'nur ' + arten.length + ' Arten im Bild (alle Läden sollen auf der Karte stehen)');
  ok('KW1', arten.some(a => ['kneipe', 'friseur', 'baeckerei', 'supermarkt', 'post', 'cafe'].includes(a)), 'keine der Arten, die die alte Karte nicht kannte');
  const frei = sy.filter(s => s.bx > 40 && s.by > 140 && s.bx < 1240 && s.by < 680 && sy.every(t => t === s || Math.hypot(t.bx - s.bx, t.by - s.by) > 44));
  let gepr = 0;
  for (const s of frei.slice(0, 6)) {
    const soll = await p.evaluate(s => { const K = window.K3 && window.K3.Karte3; return K ? K.schild({ art: s.art, waffen: false }).farbe : null; }, s);
    const ist = await pix(KC, s.bx + 9, s.by - 5); gepr++;
    ok('KW1', soll && nah(ist, hex(soll), 60), s.art + ' bei ' + s.bx.toFixed(0) + ',' + s.by.toFixed(0) + ': Bildpunkt ' + JSON.stringify(ist) + ' statt Schild ' + soll);
  }
  ok('KW1', gepr >= 3, 'zu wenige freistehende Symbole geprüft (' + gepr + ')');
  // Fassung 2 (zweiter Prüfer, Befund 8): jeder Ort der Spielschicht im Bild ist gezeichnet – Soll aus SP.ORTE, nicht aus der Kartenschicht
  const k1 = await p.evaluate(() => { const U = window.__spielUI(), soll = window.__spiel().ORTE.filter(o => { const q = U.weltZuBild(o.x, o.y); return q[0] >= -20 && q[1] >= -20 && q[0] <= innerWidth + 20 && q[1] <= innerHeight + 20; });
    const ist = U.symbole(), key = o => o.x.toFixed(2) + ',' + o.y.toFixed(2), S = new Set(ist.map(key)); return { soll: soll.length, ist: ist.length, fehlt: soll.filter(o => !S.has(key(o))).slice(0, 5).map(o => o.art + ' ' + o.name) }; });
  log('KW1 Orte im Bild: Soll ' + k1.soll + ', gezeichnet ' + k1.ist);
  ok('KW1', k1.soll > 50 && k1.ist === k1.soll && !k1.fehlt.length, 'nicht jeder Ort gezeichnet: ' + JSON.stringify(k1));
  log('KW1 Schilder: ' + gepr + ' freistehende Symbole an den Bildpunkten geprüft');
  await p.screenshot({ path: 'karte-welt-plan.jpg', quality: 70 });

  // ---------- KW2 Hinweis (Fassung 2, zweiter Prüfer Befunde 5–6): Soll = was die Aktionsschicht anbietet, wenn die Figur am Ort steht (A.ziele); beide Richtungen; Kiosk und Bank ----------
  for (const art of ['kiosk', 'bank']) {
    const ki = frei.find(s => s.art === art) || sy.find(s => s.art === art && s.bx > 20 && s.by > 140 && s.bx < 1260 && s.by < 700);
    if (!ki) { ok('KW2', false, 'kein ' + art + ' im Bild'); continue; }
    await p.mouse.move(ki.bx, ki.by); await p.waitForTimeout(1200);
    const r = await p.evaluate(ki => {
      const S = window.__aktionen(), A = S.A, o = window.__spiel().ORTE.find(q => q.L && Math.abs(q.x - ki.x) < 1e-6 && Math.abs(q.y - ki.y) < 1e-6), soll = [];
      const NICHT = new Set(['ueberall', 'person', 'taxi', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam']), sp = S.T.W.spieler, x0 = sp.x, y0 = sp.y;
      if (o) { sp.x = o.x; sp.y = o.y; for (const x of A.handlungen) if (x.tue && !NICHT.has(x.wo) && A.ziele(x).length && !soll.includes(x.text)) soll.push(x.text); sp.x = x0; sp.y = y0; }
      const H = document.getElementById('spielKarteHinweis') || document.getElementById('spielKarte').children[2];
      return { name: o && o.name, soll, text: H ? H.innerText : '', sichtbar: H ? getComputedStyle(H).display !== 'none' : false };
    }, ki);
    const zeile = (r.text.split('\n').find(z => z.startsWith('Hier: ')) || '').slice(6).replace(/ · … \(\d+ mehr\)$/, ''), ist = zeile ? zeile.split(' · ') : [];
    log('KW2 Hinweis über ' + r.name + ': „' + r.text.replace(/\n/g, ' / ') + '“ · Soll ' + r.soll.length + ': ' + r.soll.join(' · '));
    ok('KW2', r.sichtbar && r.text.includes(r.name), art + ': Hinweis ohne Namen');
    ok('KW2', r.soll.length >= 1, art + ': Aktionsschicht bietet dort nichts an – Prüfung zahnlos');
    const erw = r.soll.slice(0, ERKL_MAX), fehlt = erw.filter(t => !ist.includes(t)), zuviel = ist.filter(t => !r.soll.includes(t));
    ok('KW2', r.soll.length && !fehlt.length && !zuviel.length, art + ': Hinweis fehlt ' + JSON.stringify(fehlt) + ', zu viel ' + JSON.stringify(zuviel));
    ok('KW2', /\bm\b/.test(r.text), art + ': Abstand fehlt');
  }

  // ---------- KW3 Blinken ----------
  const fig = await p.evaluate(() => window.__spielUI().weltZuBild(window.__sp.x, window.__sp.z));
  await p.mouse.move(5, 700);
  const proben = [];
  for (let i = 0; i < 16; i++) { proben.push(await pix(KC, fig[0], fig[1] - 2)); await p.waitForTimeout(170 + 55 * ((i * 7) % 5)); }   /* ungleiche Abstände gegen Gleichlauf mit dem Zeichentakt (Befund 11) */
  const rot = proben.filter(q => nah(q, [192, 57, 43], 50)).length;
  log('KW3 Blinken: ' + rot + ' von 16 Proben in Figurfarbe');
  ok('KW3', rot >= 2 && rot <= 14, 'Figur blinkt nicht (' + rot + ' von 16 in Figurfarbe)');

  // ---------- KW4 Straßennamen ----------
  const k4 = await p.evaluate(() => { const U = window.__spielUI(), soll = [], W = innerWidth, H = innerHeight;
    for (const n of D.namen || []) if (n[4]) { const q = U.weltZuBild(n[1], n[2]); if (q[0] > 60 && q[0] < W - 60 && q[1] > 150 && q[1] < H - 20) soll.push({ t: n[0], bx: q[0], by: q[1] }); }
    const g = window.__karteU3 && window.__karteU3(); const ist = g ? g.gezeichnet().namen.filter(x => x.art === 'strasse').map(x => x.text) : [];
    return { soll, ist }; });
  const fehlt4 = k4.soll.filter(s => !k4.ist.includes(s.t));
  log('KW4 Straßen im Bild: Soll ' + k4.soll.length + ', gezeichnet ' + k4.ist.length + (fehlt4.length ? ', fehlen ' + fehlt4.slice(0, 5).map(s => s.t).join(',') : ''));
  ok('KW4', k4.soll.length >= 3, 'zu wenige Straßen im Bild (' + k4.soll.length + ')');
  ok('KW4', !fehlt4.length, 'nicht gezeichnet: ' + fehlt4.slice(0, 5).map(s => s.t).join(', '));
  let dunkel = 0, gez = 0;
  for (const s of k4.soll.filter(s => sy.every(t => Math.hypot(t.bx - s.bx, t.by - s.by) > 50)).slice(0, 4)) {
    const n = await p.evaluate(([x, y]) => { const c = document.querySelector('#spielKarte canvas'), d = c.getContext('2d').getImageData(Math.round(x) - 20, Math.round(y) - 6, 40, 12).data; let z = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 220) z++; return z; }, [s.bx, s.by]);
    gez++; if (n >= 25) dunkel++;
  }
  ok('KW4', gez >= 2 && dunkel === gez, 'an ' + (gez - dunkel) + ' von ' + gez + ' Straßennamen keine Schrift im Bild');

  // ---------- KW5 Ping ----------
  // „nicht in der Welt“: keine neue Leinwand und kein Element mit Ping/Markierung außerhalb von Stadtplan und Minikarte; der Ping ist nur im Kern und auf diesen zwei Leinwänden (3D-Szene nicht gemessen – Befund 9, im Bauzettel)
  const welt = () => p.evaluate(() => ({ ziel: JSON.stringify(window.__spielUI().ziel()), leinw: document.querySelectorAll('canvas').length, ping: [...document.body.querySelectorAll('*')].filter(e => !e.closest('#spielKarte, #spielMini') && /ping|markier/i.test((e.id || '') + ' ' + (typeof e.className === 'string' ? e.className : ''))).length }));
  const vorher = await welt();
  await p.evaluate(() => { window.__rechtsZahl = 0; addEventListener('mousedown', e => { if (e.button === 2) window.__rechtsZahl++; }, true); });
  const fx = fig[0] + 55, fy = fig[1] + 15;
  await p.mouse.click(fx, fy, { button: 'right' }); await p.waitForTimeout(1200);
  const k5 = await p.evaluate(([fx, fy]) => { const U = window.__spielUI(), w = U.bildZuWelt(fx, fy), g = window.__karteU3 && window.__karteU3();
    return { w, ping: g ? g.ping() : null, farbe: g ? g.farbe() : null, rechts: window.__rechtsZahl }; }, [fx, fy]);
  const nachher = await welt();
  log('KW5 Ping: ' + JSON.stringify(k5));
  ok('KW5', k5.ping && Math.hypot(k5.ping.x - k5.w[0], k5.ping.y - k5.w[1]) < 2, 'Ping nicht an der Stelle des Klicks');
  ok('KW5', nachher.ziel === vorher.ziel, 'Rechtsklick hat das Ziel verändert');
  ok('KW5', nachher.leinw === vorher.leinw && nachher.ping === 0, 'Ping außerhalb von Stadtplan und Minikarte: ' + JSON.stringify([vorher, nachher]));
  ok('KW5', k5.rechts === 0, 'rechte Maustaste erreicht bei offenem Stadtplan andere Schichten (Kampfprobe): ' + k5.rechts);
  const pk = await pix(KC, fx, fy - 2);
  ok('KW5', k5.farbe && nah(pk, hex(k5.farbe), 60), 'Stadtplan: Bildpunkt am Ping ' + JSON.stringify(pk) + ' statt ' + k5.farbe);
  await p.keyboard.press('m'); await p.waitForTimeout(1500);
  const mi = await p.evaluate(() => { const g = window.__karteU3(), q = g.ping(), m = g.K.mini({ x: window.__sp.x, y: window.__sp.z }, window.__kam ? window.__kam.gier : 0, q); return m; });
  const mr = await p.evaluate(() => { const r = document.querySelector('#spielMini canvas').getBoundingClientRect(); return [r.left, r.top, r.width]; });
  const mp = await pixC(MC, 125 + mi.sx, 125 + mi.sy);
  log('KW5 Minikarte: ' + JSON.stringify(mi) + ' Bildpunkt ' + JSON.stringify(mp));
  ok('KW5', k5.farbe && nah(mp, hex(k5.farbe), 60), 'Minikarte: kein Ping an ' + JSON.stringify(mi) + ' (' + JSON.stringify(mp) + ')');
  await p.screenshot({ path: 'karte-welt-mini.jpg', quality: 70 });
  // zweiter Ping weit weg: auf der Minikarte als Pfeil am Rand (Befund 9)
  await p.keyboard.press('m'); await p.waitForTimeout(1200);
  await p.mouse.click(fig[0] - 260, fig[1] + 160, { button: 'right' }); await p.waitForTimeout(800);
  await p.keyboard.press('m'); await p.waitForTimeout(1500);
  const mi2 = await p.evaluate(() => { const g = window.__karteU3(), q = g.ping(); return q ? g.K.mini({ x: window.__sp.x, y: window.__sp.z }, window.__kam ? window.__kam.gier : 0, q) : null; });
  const mp3 = mi2 ? await pixC(MC, 125 + mi2.sx, 125 + mi2.sy) : null;
  log('KW5 Randpfeil: ' + JSON.stringify(mi2) + ' Bildpunkt ' + JSON.stringify(mp3));
  ok('KW5', mi2 && !mi2.innen && nah(mp3, hex(k5.farbe || '#000000'), 60), 'Minikarte: kein Randpfeil für den fernen Ping');
  const mpAlt = await pixC(MC, 125 + mi.sx, 125 + mi.sy);
  ok('KW5', !nah(mpAlt, hex(k5.farbe || '#000000'), 30), 'erster Ping nach dem zweiten noch auf der Minikarte');
  if (!KURZ) {
    await p.waitForTimeout((PING_S + 3) * 1000);
    const weg = await p.evaluate(() => window.__karteU3().ping());
    const mp2 = mi2 ? await pixC(MC, 125 + mi2.sx, 125 + mi2.sy) : null;
    ok('KW5', weg === null && !nah(mp2, hex(k5.farbe || '#000000'), 30), 'nach ' + PING_S + ' s noch da: ' + JSON.stringify(weg) + ' ' + JSON.stringify(mp2));
    log('KW5 nach Ablauf: ' + JSON.stringify(weg) + ' ' + JSON.stringify(mp2));
  }

  // ---------- KW6 Filter ----------
  await p.keyboard.press('m'); await p.waitForTimeout(1200);
  const k6 = await p.evaluate(() => { const b = document.querySelector('#spielKarteFilter [data-gruppe="einkauf"] input'); if (!b) return 'kein Haken für Einkauf';
    b.click(); return 'ok'; });
  await p.waitForTimeout(1200);
  const ki6 = await p.evaluate(() => window.__spielUI().symbole().filter(s => ['kiosk', 'supermarkt', 'klamotten'].includes(s.art)).length);
  ok('KW6', k6 === 'ok' && ki6 === 0, 'Filter Einkauf: ' + k6 + ', noch ' + ki6 + ' Kioske/Supermärkte/Klamotten gezeichnet');
  await p.keyboard.press('m');
  const z6 = await start();
  await p.keyboard.press('m'); await p.waitForTimeout(1500);
  const k6b = await p.evaluate(() => { const b = document.querySelector('#spielKarteFilter [data-gruppe="einkauf"] input'); return { haken: b ? b.checked : null, n: window.__spielUI().symbole().filter(s => s.art === 'kiosk').length }; });
  log('KW6 Filter: ' + k6 + ', danach ' + ki6 + ' Einkauf-Symbole; nach Neuladen (' + z6 + ') ' + JSON.stringify(k6b));
  ok('KW6', k6b.haken === false && k6b.n === 0, 'Filter nach Neuladen vergessen: ' + JSON.stringify(k6b));
  await p.evaluate(() => { const b = document.querySelector('#spielKarteFilter [data-gruppe="einkauf"] input'); if (b && !b.checked) b.click(); });
  await p.keyboard.press('m'); await p.waitForTimeout(800);

  // ---------- KW7 Umbelegung ----------
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  const z7 = await p.evaluate(() => { const M = window.__menue(); if (!M || M.m.zustand !== 'pause') return 'keine Pause: ' + (M && M.m.zustand); M.fuehre(M.m.waehle('einst')); M.m.reiter = 'tasten'; M.fuehre(M.m.waehle('taste:KeyM')); return M.m.zustand; });
  await p.keyboard.press('j'); await p.waitForTimeout(400);
  const e7 = await p.evaluate(() => { const M = window.__menue(); return M ? M.einst().tasten : null; });
  for (let i = 0; i < 4; i++) { const z = await p.evaluate(() => window.__menue().m.zustand); if (z === 'spiel') break; await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  await p.waitForTimeout(800);
  const miniText = await p.evaluate(() => { const g = window.__karteU3 && window.__karteU3(); return g ? g.gezeichnet().mini_text : ''; });
  await p.keyboard.press('m'); await p.waitForTimeout(1000); const mOffen = await p.evaluate(() => window.__spielUI().karteOffen());
  if (mOffen) { await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
  await p.keyboard.press('j'); await p.waitForTimeout(1000);
  const k7 = await p.evaluate(() => ({ offen: window.__spielUI().karteOffen(), kopf: (document.querySelector('#spielKarte .sp-kasten') || {}).innerText || '' }));
  log('KW7 Umbelegung: ' + z7 + ' → ' + JSON.stringify(e7) + ' · Minikarte „' + miniText + '“ · M öffnet ' + mOffen + ' · J öffnet ' + k7.offen + ' · Kopf „' + k7.kopf.slice(0, 80) + '“');
  ok('KW7', e7 && e7.KeyM === 'KeyJ', 'Umbelegung M → J nicht gespeichert');
  ok('KW7', k7.offen && !mOffen, 'J öffnet ' + k7.offen + ', M öffnet ' + mOffen);
  ok('KW7', /\bJ\b/.test(k7.kopf) && !/\bM oder Esc/.test(k7.kopf), 'Kopfzeile nennt nicht J: „' + k7.kopf.slice(0, 120) + '“');
  ok('KW7', /^J\b/.test(miniText), 'Minikarte nennt nicht J: „' + miniText + '“');
  ok('KW0', !seite.length, 'Seitenfehler am Ende: ' + seite.join(' | '));
  await br.close();
  ende();
})().catch(e => { log('ABBRUCH: ' + String(e).slice(0, 300)); for (const n of PRUEF) if (!E[n]) ok(n, false, 'Abbruch'); ende(); });
