// THE BLOCK – Böden, Himmel, Zugänge in der Spielfassung (Auftrag 2026-12-03-2135-boden-zugaenge, Bauzettel docs/plan/bauzettel-boden-zugaenge.md).
// Vor dem Bau geschrieben. Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-zugang-welt.cjs <datei> [--nur=C1,C3] [--gegenprobe]
//  C1 Boden: jede flache Fläche im Bereich der Bilder trägt einen Bild-Code (≥ 100) mit vorhandenem Bild; auf einer Rasenfläche streuen die Bildpunkte von oben (Standardabweichung der Helligkeit > 6)
//  C2 Himmel: in der Schultersicht ist der obere Bildrand nicht die Löschfarbe; Tag und Nacht unterscheiden sich deutlich
//  C3 Marken: jeder Laden mit Tür hat eine Marke ≤ 1,6 m vor der Tür; gezeichnete Marken sind ≤ 60 m entfernt; vor dem Kiosk ist seine Marke zu sehen, 150 m weiter nicht
//  C4 Türbild: zu jeder Ladentür im Bereich der Bilder gibt es ein Türbild (Körper der Art „ladentuer“) ≤ 0,5 m vom Türpunkt; mit Fassaden-Raster (D.rasterKeys) statt dessen eine Ladenachse (Rolle L), in der die Tür liegt
//  C5 Taste O: an 20 Türen öffnet O die Drinnen-Ansicht genau dieses Ladens (Laden, Bild, Einträge wie „Hier: <Laden>“ im Menü L); Esc schließt; 40 m weg öffnet O nichts und meldet „kein Eingang“
// Zeit: auf Bedingungen warten, nicht auf feste Zeiten (F85); wi.hier zieht in eigenem Takt nach.
// --gegenprobe: Datei mit SPIEL_BODEN_GEGENPROBE=flach gebaut (Flächen ohne Bild) – C1 muss rot werden; Rückgabewert 0, wenn C1 rot ist
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
const NUR = (process.argv.find(a => a.startsWith('--nur=')) || '').slice(6).split(',').filter(Boolean), soll = n => !NUR.length || NUR.includes(n);
if (!datei) { console.log('Aufruf: node k3-zugang-welt.cjs <datei> [--nur=C1] [--gegenprobe]'); process.exit(2); }
const streuung = (png, box) => +execFileSync('python3', ['-c', `
import sys;from PIL import Image,ImageStat
im=Image.open(sys.argv[1]).convert('L').crop(tuple(int(v) for v in sys.argv[2].split(',')));print(ImageStat.Stat(im).stddev[0])`, png, box.join(',')]).toString();
const mittel = (png, box) => execFileSync('python3', ['-c', `
import sys;from PIL import Image,ImageStat
im=Image.open(sys.argv[1]).convert('RGB').crop(tuple(int(v) for v in sys.argv[2].split(',')));print(','.join('%.1f'%v for v in ImageStat.Stat(im).mean))`, png, box.join(',')]).toString().trim().split(',').map(Number);
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, info = [], seite = [];
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  const oeffne = async (uhr) => { const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
    await p.goto('file://' + datei + '?uhr=' + uhr); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); await p.waitForTimeout(2500); return p; };
  const p = await oeffne(11);
  const api = await p.evaluate(() => typeof window.__spielZugang === 'function' && !!window.__spielZugang());
  if (!api) { await br.close(); console.log('C0 ROT  keine Zugangs-Schicht (window.__spielZugang fehlt)'); process.exit(GEGEN ? 1 : 1); }

  if (soll('C1')) {
    const r = await p.evaluate(() => { const Z = window.__spielZugang(), bilder = Z.BODEN_BILDER, fehlt = [], flach = [], im = Z.bodenBereich; let mit = 0, rasen = null, best = 0;
      for (const [t, e, T] of D.formen) { let a = 0, mx = 0, mz = 0; for (let k = 0; k < T.length; k += 6) { const aa = Math.abs((T[k + 2] - T[k]) * (T[k + 5] - T[k + 1]) - (T[k + 4] - T[k]) * (T[k + 3] - T[k + 1])) / 2; a += aa; mx += (T[k] + T[k + 2] + T[k + 4]) / 3 * aa; mz += (T[k + 1] + T[k + 3] + T[k + 5]) / 3 * aa; }
        if (!a) continue; mx /= a; mz /= a; if (!im(mx, mz)) continue;
        if (t >= 100) { mit++; if (!bilder[t] || !D.kit[bilder[t]]) fehlt.push(t); if (bilder[t] === 'g_rasen' && a > best) { best = a; rasen = [mx, mz]; } } else flach.push(t); }
      return { mit, fehlt: [...new Set(fehlt)], flach: flach.length, flachCodes: [...new Set(flach)].slice(0, 8), rasen }; });
    ok('C1', r.mit > 0, 'keine Fläche mit Bild-Code im Bereich');
    ok('C1', !r.flach, r.flach + ' Flächen im Bereich ohne Bild (Codes ' + r.flachCodes.join(', ') + ')');
    ok('C1', !r.fehlt.length, 'Bild fehlt für Codes ' + r.fehlt.join(', '));
    if (r.rasen) {
      await p.evaluate(([x, z]) => { __sp.x = x; __sp.z = z; __steht(null); __sicht(0); __kam.hoehe = 25; }, r.rasen); await p.waitForTimeout(3000);
      await p.screenshot({ path: 'zugang-c1.png' }); const s = streuung('zugang-c1.png', [430, 250, 530, 350]);
      ok('C1', s > 6, 'Rasen von oben gleichförmig: Streuung ' + s.toFixed(1) + ' (Soll > 6)'); info.push('C1 Rasen bei ' + r.rasen.map(Math.round) + ': Streuung ' + s.toFixed(1));
    } else ok('C1', false, 'keine Rasenfläche mit Bild im Bereich gefunden');
    info.push('C1 Flächen mit Bild im Bereich: ' + r.mit + ', ohne: ' + r.flach);
  }

  if (soll('C2')) {
    // Schultersicht, Blick 30° nach oben (kam.neig), damit oben Himmel und nicht eine Hauswand im Bild ist
    const oben = async (q) => { await q.evaluate(() => { const S = window.__spiel(); S.hinTest({ name: 'Himmel', x: 1359, y: 324 }); }); await q.keyboard.press('Digit2'); await q.waitForTimeout(1500); await q.evaluate(() => { window.__kam.neig = 0.5; }); await q.waitForTimeout(3000);
      await q.screenshot({ path: 'zugang-c2.png' }); return mittel('zugang-c2.png', [380, 70, 580, 100]); };
    const neig0 = await p.evaluate(() => window.__kam.neig);
    const tag = await oben(p); const pn = await oeffne(23); const nacht = await oben(pn); await pn.close();
    await p.evaluate(n => { window.__kam.neig = n; }, neig0);   // Blick wieder wie vorher (sonst sieht C3 nach oben)
    const loesch = [239, 233, 220], ab = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    ok('C2', ab(tag, loesch) > 20, 'Tag: oberer Rand ist die Löschfarbe (' + tag + ')');
    ok('C2', ab(tag, nacht) > 40, 'Tag und Nacht oben kaum verschieden (' + tag + ' / ' + nacht + ')');
    info.push('C2 Himmel oben Tag ' + tag + ' · Nacht ' + nacht);
  }

  if (soll('C3')) {
    const d = await p.evaluate(() => { const Z = window.__spielZugang(), M = Z.marken(), weit = []; let mit = 0;
      for (const l of D.k3w.laeden) { if (!l.tuer) continue; mit++; const m = M.find(q => q.L === l.id); if (!m || Math.hypot(m.x - l.tuer[0], m.y - l.tuer[1]) > 1.6) weit.push(l.id); }
      return { mit, weit: weit.length, bsp: weit.slice(0, 5) }; });
    ok('C3', !d.weit, d.weit + ' von ' + d.mit + ' Läden mit Tür ohne Marke vor der Tür: ' + d.bsp.join(', '));
    // 6 m vor der Tür auf der Straßenseite, Blick zur Tür
    const hin = await p.evaluate(() => { const S = window.__spiel(), mitTuer = new Set(D.k3w.laeden.filter(l => l.tuer).map(l => l.id));
      const o = S.ORTE.filter(q => q.art === 'kiosk' && mitTuer.has(q.L)).sort((a, b) => a.L < b.L ? -1 : 1)[0], m = window.__spielZugang().marken().find(q => q.L === o.L);   // erster Kiosk mit Tür (fest, nicht vom Ort davor abhängig)
      const x = m.x + (m.x - o.x) * 3, z = m.y + (m.y - o.y) * 3; D.orte.push({ n: 'Test: Marke', x, z, blick: Math.atan2(o.x - x, -(o.y - z)) }); window.__sprung(D.orte.length - 1); D.orte.pop(); return { L: o.L, x: o.x, y: o.y }; });
    await p.keyboard.press('Digit2'); await p.waitForTimeout(3000);
    const s1 = await p.evaluate(L => { const Z = window.__spielZugang(); const v = Z.sichtbar(); return { v: v.length, maxd: Math.max(0, ...v.map(q => q.d)), meins: v.some(q => q.L === L) }; }, hin.L);
    ok('C3', s1.meins, 'vor dem Kiosk ist seine Marke nicht zu sehen'); ok('C3', s1.maxd <= 60, 'Marke weiter als 60 m gezeichnet: ' + s1.maxd.toFixed(0) + ' m');
    await p.evaluate(h => { const S = window.__spiel(); S.hinTest({ name: 'weit', x: h.x + 150, y: h.y }); }, hin); await p.waitForTimeout(2500);
    const s2 = await p.evaluate(L => { const Z = window.__spielZugang(); Z.zeichne(); return Z.sichtbar().some(q => q.L === L); }, hin.L);
    ok('C3', !s2, '150 m weg ist die Marke des Kiosks noch zu sehen');
    info.push('C3 Läden mit Tür: ' + d.mit + ' · vor dem Kiosk sichtbar: ' + s1.v + ' Marken');
  }

  if (soll('C4')) {
    const r = await p.evaluate(() => { const Z = window.__spielZugang(), im = Z.tuerBereich, ia = D.arten.indexOf('ladentuer'), T = D.haus.filter(h => h.a === ia); let n = 0; const fehlt = [];
      const mitte = h => [h.p.reduce((s, q) => s + q[0], 0) / h.p.length, h.p.reduce((s, q) => s + q[1], 0) / h.p.length];
      const M = T.map(mitte);
      const RL = D.rasterKeys && window.__raster ? window.__raster.koerper.flatMap(k => k.waende.flatMap(w => w.achsen.filter(a => a.r === 'L'))) : null;   // mit Fassaden-Raster: Ladentür sitzt in einer Ladenachse (Rolle L) statt in einem Türkörper
      for (const l of D.k3w.laeden) { if (!l.tuer || !im(l.tuer[0], l.tuer[1])) continue; n++;
        const da = (RL && RL.some(a => Math.hypot(a.c[0] - l.tuer[0], a.c[1] - l.tuer[1]) <= a.b / 2 + 0.1)) || M.some(m => Math.hypot(m[0] - l.tuer[0], m[1] - l.tuer[1]) <= 0.5); if (!da) fehlt.push(l.id); }
      return { n, tueren: T.length, fehlt: fehlt.length, bsp: fehlt.slice(0, 5) }; });
    ok('C4', r.n > 0, 'keine Ladentür im Bereich'); ok('C4', !r.fehlt, r.fehlt + ' von ' + r.n + ' Ladentüren ohne Türbild: ' + r.bsp.join(', '));
    info.push('C4 Ladentüren im Bereich: ' + r.n + ', Türbilder: ' + r.tueren);
  }

  if (soll('C5')) {
    const L20 = await p.evaluate(() => { const S = window.__spiel(), M = window.__spielZugang().marken(); return S.ORTE.filter(o => o.L && M.some(m => m.L === o.L) && /kiosk|imbiss|kneipe|apotheke|klamotten|werkstatt|autohaendler|friseur|bank/.test(o.art)).filter((o, i) => i % 7 === 0).slice(0, 20).map(o => ({ L: o.L, n: o.name, art: o.art })); });
    let n = 0;
    for (const o of L20) {
      const m = await p.evaluate(L => { const m = window.__spielZugang().marken().find(q => q.L === L); window.__spiel().hinTest({ name: 'Marke', x: m.x, y: m.y }); window.__schritt(1 / 30, 3); return m; }, o.L);
      await p.waitForFunction(L => { const h = window.__wirtschaft().hier(); return !!(h && h.id === L); }, o.L, { timeout: 15000 }).catch(() => {});
      await p.keyboard.press('KeyO');
      await p.waitForFunction(() => { const M = document.getElementById('spielMenue'); return M && M.classList.contains('drinnen') && M.style.display === 'block'; }, null, { timeout: 8000 }).catch(() => {});
      const r = await p.evaluate(L => { const M = document.getElementById('spielMenue'), Z = window.__spielZugang(); const auf = M.classList.contains('drinnen') && M.style.display === 'block';
        const e = [...M.querySelectorAll('.e')].map(x => x.textContent.replace(/^\d · /, '')); return { auf, laden: M.dataset.laden, bild: M.dataset.bild, e }; }, o.L);
      ok('C5', r.auf, o.n + ': O öffnet keine Drinnen-Ansicht');
      if (r.auf) { n++; ok('C5', r.laden === o.L, o.n + ': Drinnen-Ansicht von ' + r.laden + ' statt ' + o.L);
        const soll = await p.evaluate(art => window.__spielZugang().bildFuer(art), o.art); ok('C5', r.bild === soll, o.n + ': Bild ' + r.bild + ' statt ' + soll);
        await p.keyboard.press('Escape'); await p.waitForTimeout(300);
        const menL = await p.evaluate(n => { const S = window.__spiel(); S.menueAuf(); const M = document.getElementById('spielMenue'); let g = '', out = []; for (const el of M.children) { if (el.classList.contains('gr')) g = el.textContent; if (el.classList.contains('e') && g === 'Hier: ' + n) out.push(el.textContent.replace(/^\d · /, '')); } S.menueZu(); return out; }, o.n);   // Einträge dieses Ladens im Menü L
        ok('C5', JSON.stringify(menL) === JSON.stringify(r.e), o.n + ': Einträge drinnen ' + JSON.stringify(r.e) + ' ≠ Menü L ' + JSON.stringify(menL));
        const zu = await p.evaluate(() => document.getElementById('spielMenue').style.display !== 'block'); ok('C5', zu, o.n + ': Esc schließt nicht'); }
    }
    ok('C5', n >= 15, 'nur ' + n + ' von ' + L20.length + ' Türen geprüft');
    const weg = await p.evaluate(() => { const S = window.__spiel(), P = D.k3f.punkte, M = window.__spielZugang().marken(); const q = P.find(q => M.every(m => Math.hypot(m.x - q[0], m.y - q[1]) > 40)); S.hinTest({ name: 'weg', x: q[0], y: q[1] }); return q; });
    await p.waitForTimeout(1500); await p.keyboard.press('KeyO'); await p.waitForTimeout(800);
    const w = await p.evaluate(() => ({ auf: document.getElementById('spielMenue').style.display === 'block', meld: (() => { const a = document.getElementById('azMeld'); if (window.__anzeige && a) return [...a.querySelectorAll('.sp-kasten')].map(e => e.textContent).join(' · '); const m = document.getElementById('spielMeldung'); return m ? m.textContent : ''; })() }));   /* seit U2: Meldungsreihe der Anzeige */
    ok('C5', !w.auf, '40 m von jeder Tür öffnet O trotzdem etwas'); ok('C5', /kein Eingang/.test(w.meld), 'keine Meldung „kein Eingang“ (' + w.meld + ')');
    info.push('C5 Türen geprüft: ' + n + ' von ' + L20.length);
  }

  ok('Seite', !seite.length, 'Fehler auf der Seite: ' + seite.slice(0, 3).join(' | '));
  for (const z of info) console.log(z);
  let rot = 0; for (const n of ['C1', 'C2', 'C3', 'C4', 'C5', 'Seite']) { if (!E[n]) continue; if (E[n].length) { rot++; console.log(n + ' ROT  ' + E[n].slice(0, 5).join(' | ')); } else console.log(n + ' ok'); }
  await br.close();
  if (GEGEN) { const c1 = E.C1 && E.C1.length; console.log('Gegenprobe (C1 muss rot sein): ' + (c1 ? 'ok, rot' : 'FEHLER, grün')); process.exit(c1 ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})();
