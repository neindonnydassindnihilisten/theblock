// THE BLOCK – Bilder aus „Generierte Visuals“ in der Spielfassung (Auftrag 2026-12-03-2003-bilder-einbauen, Bauzettel docs/plan/bauzettel-bilder-einbauen.md).
// Vor dem Bau geschrieben. Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-bilder-welt.cjs <datei> [--nur=B1,B2] [--gegenprobe]
//  B1 Fassaden: jedes Haus mit eigener Fassade (h.fz) hat ein vorhandenes Bild (D.kit), das zur Bauart passt (Liste FASSADEN je Bauart);
//     je Bauart mit mindestens 10 Häusern mindestens 2 verschiedene Fassaden; höchstens 35 % der Häuser tragen dieselbe Fassade wie ihr nächstes Nachbarhaus (bis 30 m);
//     Dachbilder (h.dk) sind vorhanden. Verteilung je Gebiet wird ausgegeben.
//  B2 Fachwerk: alle Körper mit fachwerk (h.hfw) tragen eine Fachwerk-Fassade, kein Körper ohne fachwerk trägt eine
//  B3 alle eingebetteten Bilder laden (D.kit und D.spielBild: naturalWidth > 0)
//  B4 Menü L: am Kiosk steht das Ladenbild der Ladenart von wi.hier; beim Autohändler trägt jeder Kauf-Eintrag das Bild seines Modells
//  (Zeit: feste Rechenschritte __schritt statt Warten, F21; die Hände werden vor jedem Ablesen einmal neu gezeichnet – dieselbe Funktion wie im Takt)
//  B5 Hände: in der Ich-Sicht sichtbar, in der Sicht von oben nicht; Bild passt zur Waffe in der Hand (Faust, nach Wechsel Baseball), im Auto keine Hand (F2, 10.12.: das Cockpit zeichnet Lenkrad und Hände)
// --gegenprobe: Datei, die mit SPIEL_BILDER_GEGENPROBE=fachwerk gebaut ist (Fachwerk-Regel aus) – B2 muss rot werden; Rückgabewert 0, wenn B2 rot ist
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
const NUR = (process.argv.find(a => a.startsWith('--nur=')) || '').slice(6).split(',').filter(Boolean);
const soll = n => !NUR.length || NUR.includes(n);
if (!datei) { console.log('Aufruf: node k3-bilder-welt.cjs <datei> [--nur=B1,B2] [--gegenprobe]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = {}, info = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  const api = await p.evaluate(() => typeof window.__spielBilder === 'function' && !!window.__spielBilder());
  if (!api) { await br.close(); console.log('B0 ROT  keine Bilder-Schicht (window.__spielBilder fehlt)'); process.exit(GEGEN ? 1 : 1); }

  if (soll('B1') || soll('B2')) {
    const r = await p.evaluate(() => {
      const B = window.__spielBilder(), FA = B.FASSADEN, out = { falsch: [], fehlt: [], dach: [], fw: [], fwFremd: [], jeArt: {}, jeGebiet: {}, gleich: 0, paare: 0, mit: 0 };
      const H = D.haus.filter(h => h.fz != null), mitte = h => { let x = 0, z = 0; for (const q of h.p) { x += q[0]; z += q[1]; } return [x / h.p.length, z / h.p.length]; };
      const zelle = new Map(), Z = 30, key = (x, z) => Math.floor(x / Z) + ',' + Math.floor(z / Z);
      for (const h of H) { const m = mitte(h); h.__m = m; const k = key(m[0], m[1]); if (!zelle.has(k)) zelle.set(k, []); zelle.get(k).push(h); }
      for (const h of H) {
        out.mit++; const f = D.fasH[h.fz], art = D.arten[h.a], k = f && f[0];
        if (!f || !D.kit[k]) out.fehlt.push(art + ' ' + h.hid + ': ' + k);
        else if (!(FA[art] || []).includes(k)) out.falsch.push(art + ' ' + h.hid + ': ' + k);
        if (h.dk && !D.kit[h.dk]) out.dach.push(h.hid + ': ' + h.dk);
        const fw = /^f2_fachwerk/.test(k || ''); if (h.hfw && !fw) out.fw.push(h.hid + ': ' + k); if (!h.hfw && fw) out.fwFremd.push(h.hid);
        (out.jeArt[art] = out.jeArt[art] || {})[k] = (out.jeArt[art][k] || 0) + 1;
        const g = D.viertelN[h.hv] || '?'; (out.jeGebiet[g] = out.jeGebiet[g] || {})[k] = (out.jeGebiet[g][k] || 0) + 1;
        // nächstes Nachbarhaus (andere Haus-Kennung) bis 30 m
        const [x, z] = h.__m; let best = null, bd = 30;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of zelle.get((Math.floor(x / Z) + i) + ',' + (Math.floor(z / Z) + j)) || []) {
          if (o.hid === h.hid) continue; const d = Math.hypot(o.__m[0] - x, o.__m[1] - z); if (d < bd) { bd = d; best = o; } }
        if (best) { out.paare++; if (D.fasH[best.fz][0] === k) out.gleich++; }
      }
      return out; });
    if (soll('B1')) {
      ok('B1', r.mit > 0, 'kein Haus mit eigener Fassade');
      ok('B1', !r.fehlt.length, r.fehlt.length + ' Häuser ohne vorhandenes Bild: ' + r.fehlt.slice(0, 4).join(' · '));
      ok('B1', !r.falsch.length, r.falsch.length + ' Häuser mit Fassade fremder Bauart: ' + r.falsch.slice(0, 4).join(' · '));
      ok('B1', !r.dach.length, r.dach.length + ' Dachbilder fehlen: ' + r.dach.slice(0, 4).join(' · '));
      for (const [art, v] of Object.entries(r.jeArt)) { const n = Object.values(v).reduce((a, b) => a + b, 0); if (n >= 10) ok('B1', Object.keys(v).length >= 2, art + ': nur eine Fassade für ' + n + ' Häuser'); }
      const anteil = r.paare ? r.gleich / r.paare : 0; ok('B1', anteil <= 0.35, 'Nachbarn mit gleicher Fassade: ' + Math.round(anteil * 100) + ' % (Soll ≤ 35 %)');
      info.push('B1 Häuser mit eigener Fassade: ' + r.mit + ' · Nachbarn gleich: ' + r.gleich + ' von ' + r.paare + ' (' + Math.round(100 * r.gleich / Math.max(1, r.paare)) + ' %)');
      for (const [g, v] of Object.entries(r.jeGebiet)) info.push('  ' + g + ': ' + Object.entries(v).sort((a, b) => b[1] - a[1]).map(([k, n]) => k.replace(/^f2_/, '') + ' ' + n).join(', '));
    }
    if (soll('B2')) {
      ok('B2', !r.fw.length, r.fw.length + ' Fachwerk-Körper ohne Fachwerk-Fassade: ' + r.fw.slice(0, 4).join(' · '));
      ok('B2', !r.fwFremd.length, r.fwFremd.length + ' Körper ohne fachwerk mit Fachwerk-Fassade: ' + r.fwFremd.slice(0, 4).join(' · '));
      info.push('B2 Fachwerk-Körper in der Datei: ' + r.fw.length + ' falsch, ' + r.fwFremd.length + ' fremd');
    }
  }

  if (soll('B3')) {
    const r = await p.evaluate(async () => {
      const alle = Object.entries(Object.assign({}, D.kit || {}, D.spielBild || {})), schlecht = [];
      await Promise.all(alle.map(([k, v]) => new Promise(ok => { const i = new Image(); i.onload = () => { if (!(i.naturalWidth > 0)) schlecht.push(k); ok(); }; i.onerror = () => { schlecht.push(k); ok(); }; i.src = v; })));
      return { n: alle.length, schlecht, bilder: Object.keys(D.spielBild || {}).length }; });
    ok('B3', r.bilder > 0, 'keine Spielbilder (D.spielBild leer)');
    ok('B3', !r.schlecht.length, r.schlecht.length + ' Bilder laden nicht: ' + r.schlecht.slice(0, 6).join(', '));
    info.push('B3 Bilder geladen: ' + (r.n - r.schlecht.length) + ' von ' + r.n);
  }

  if (soll('B4')) {
    // hin wie SF5 (k3-spielfassung-welt.cjs): nächster offener, eindeutiger Ort der Art, Figur davor (hinTest setzt Motor und Kerne)
    const hin = art => p.evaluate(art => { const S = window.__spiel(), o = S.naechster(art, { offen: true, eindeutig: true }); if (!o) return null; S.hinTest(o); window.__schritt(1 / 30, 5); return { n: o.name, L: o.L }; }, art);
    for (const was of ['kiosk', 'autohaendler']) {
      const hz = await hin(was), n = hz && hz.n; ok('B4', !!n, 'kein offener Ort der Art ' + was); if (!n) continue;
      // wi.hier zieht in seinem eigenen Takt nach (gemessen: 0,5–1,5 s nach dem Hinstellen) – warten, bis es genau diesen Laden nennt (höchstens 15 s)
      await p.waitForFunction(L => { const w = window.__wirtschaft && window.__wirtschaft(), h = w && w.hier && w.hier(); return !!(h && (!L || h.id === L)); }, hz.L, { timeout: 15000 }).catch(() => {});
      const r = await p.evaluate(() => { const S = window.__spiel(), B = window.__spielBilder(); S.menueAuf(); const M = document.getElementById('spielMenue');
        const H = window.__wirtschaft && window.__wirtschaft() && window.__wirtschaft().hier ? window.__wirtschaft().hier() : null;
        const kopf = M.querySelector('img.sp-ladenbild'), eint = [...M.querySelectorAll('.e')].map(e => ({ t: e.textContent, b: (e.querySelector('img') || {}).dataset ? e.querySelector('img').dataset.bild : null }));
        const res = { art: H ? H.art : null, kopf: kopf ? kopf.dataset.bild : null, soll: H ? B.ladenBild(H.art) : null, eint,
          modelle: ((D.k3ah && D.k3ah.angebot) || []).map(a => ({ name: a.name, modell: a.modell, bild: B.autoBild(a.modell) })) };
        S.menueZu(); return res; });
      if (was === 'kiosk') { ok('B4', !!r.soll, 'Kiosk: kein Ladenbild für Art ' + r.art); ok('B4', r.kopf && r.kopf === r.soll, 'Kiosk: Ladenbild ' + r.kopf + ' statt ' + r.soll + ' (Art ' + r.art + ')'); info.push('B4 Kiosk: Art ' + r.art + ', Bild ' + r.kopf); }
      else { ok('B4', !!r.kopf, 'Autohändler: kein Ladenbild im Menü');
        let n = 0; for (const m of r.modelle) { const e = r.eint.find(x => x.t.includes('Kaufen: ' + m.name)); if (!e) continue; n++; ok('B4', !!m.bild && e.b === m.bild, 'Autohändler: „' + m.name + '“ zeigt ' + e.b + ' statt ' + m.bild); }
        ok('B4', n >= 3, 'Autohändler: nur ' + n + ' Kauf-Einträge mit Modell gefunden'); info.push('B4 Autohändler: ' + n + ' Kauf-Einträge geprüft'); }
    }
  }

  if (soll('B5')) {
    const zustand = async () => { await p.evaluate(() => { window.__schritt(1 / 30, 2); window.__spielBilder().hand(); });
      await p.waitForFunction(() => { const i = document.querySelector('#spielHand img'); return !i || !i.getAttribute('src') || i.complete; }, null, { timeout: 10000 }).catch(() => {});   // neues Bild erst nach dem Laden messen
      return p.evaluate(() => { const e = document.getElementById('spielHand'), i = e && e.querySelector('img'); const s = e ? getComputedStyle(e) : null;
      return { da: !!(e && s.display !== 'none' && s.visibility !== 'hidden' && e.getBoundingClientRect().height > 50), bild: i ? i.dataset.bild : null }; }); };
    await p.evaluate(() => { window.__sprung(1); });
    await p.waitForTimeout(800);
    await p.evaluate(() => window.__sicht(2)); await p.waitForTimeout(800);
    let z = await zustand(); ok('B5', z.da, 'Ich-Sicht: keine Hände zu sehen'); ok('B5', z.bild === 'hand_faust', 'Ich-Sicht ohne Waffe: ' + z.bild + ' statt hand_faust');
    const nw = await p.evaluate(() => { const N = window.__nahkampf(), a = N.K.nimm('baseball'), b = N.K.waehle('baseball'); return JSON.stringify({ nimm: a, waehle: b }); }); await p.waitForTimeout(800);
    const hz = await p.evaluate(() => JSON.stringify({ nah: window.__nahkampf().K.hand(), schuss: window.__schuss() ? window.__schuss().S.hand() : null, inv: window.__nahkampf().K.inventar ? window.__nahkampf().K.inventar().waffen : null }));
    z = await zustand(); ok('B5', z.bild === 'hand_baseball', 'Ich-Sicht mit Baseballschläger: ' + z.bild + ' statt hand_baseball (' + nw + ' → ' + hz + ')');
    await p.evaluate(() => window.__sicht(0)); await p.waitForTimeout(800);
    z = await zustand(); ok('B5', !z.da, 'Sicht von oben: Hände sichtbar');
    const imAuto = await p.evaluate(() => { window.__sicht(2); return !!(window.__autoHer && window.__autoHer()); }); await p.waitForTimeout(1200);
    ok('B5', imAuto, 'Auto hierher hat nicht geklappt');
    const lage = await p.evaluate(() => ({ sicht: window.__kam && window.__kam.modus, auto: !!(window.__auto && window.__auto()), ego: (() => { const e = document.getElementById('ego'); return !!e && getComputedStyle(e).display !== 'none'; })(), schicht: typeof window.__spielBilder().handBild === 'function' && window.__spielBilder().handBild() === null }));
    ok('B5', lage.sicht === 2 && lage.auto && lage.ego && lage.schicht, 'im Auto: Lage nicht wie verlangt (Sicht 2, im Auto, Cockpit sichtbar, Hand-Schicht sagt „keine Hand“): ' + JSON.stringify(lage));   /* zweiter Prüfer F2, Befund 3 */
    z = await zustand(); if (imAuto) ok('B5', !z.da, 'im Auto, Ich-Sicht: Hand ' + z.bild + ' sichtbar – das Cockpit hat eigene Hände (F2, Auftrag 2026-12-10-0218-f2; vorher Soll hand_lenkrad = zweites Lenkrad)');
    info.push('B5 zuletzt: ' + JSON.stringify(z));
  }

  ok('Seite', !seite.length, 'Fehler auf der Seite: ' + seite.slice(0, 3).join(' | '));
  for (const z of info) console.log(z);
  let rot = 0; for (const n of ['B1', 'B2', 'B3', 'B4', 'B5', 'Seite']) { if (!E[n]) continue; if (E[n].length) { rot++; console.log(n + ' ROT  ' + E[n].slice(0, 5).join(' | ')); } else console.log(n + ' ok'); }
  await br.close();
  if (GEGEN) { const b2 = E.B2 && E.B2.length; console.log('Gegenprobe (B2 muss rot sein): ' + (b2 ? 'ok, rot' : 'FEHLER, grün')); process.exit(b2 ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})();
