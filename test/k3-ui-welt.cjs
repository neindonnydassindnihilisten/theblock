// THE BLOCK – UI-System: Entwickler-Fenster mit Reitern (Auftrag 2026-12-02-1746-ui, Bauzettel docs/plan/bauzettel-ui-system.md Abschnitt 3).
// Vor dem Bau geschrieben. Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-ui-welt.cjs <datei> [--messen]
//  U1 keine zwei sichtbaren Zettel (Motor-Zettel und Fenster) überlappen sich – bei 1280×720 und 1920×1080
//  U2 jeder Probe-Zettel (Klasse zettel, ohne Motor-Kennung) steckt als Reiter im Fenster; Reiter = Zettel
//  U3 genau ein Zettel im Fenster sichtbar; ein Reiterwechsel zeigt einen anderen
//  U4 Knöpfe im Fenster wirken: „Schaden −30 % (Probe)“ im Wagen meldet den neuen Zustand
//  U5 das Fenster liegt nicht in den Zonen oben rechts und unten links und verdeckt keinen Motor-Zettel
//  U6 Taste U klappt das Fenster zu und wieder auf
//  U7 (Nachtrag beim Bau, vor dem Umbau geschrieben): das H-Menü passt auf den Bildschirm; jeder Knopf-Block der Proben (Überschrift „… (Probe)“ in #devknoepfe) steckt im Fenster,
//     außer der Vorführung; im H-Menü bleiben Wagenwahl, „Auto hierher“ und die Sprungpunkte
// --messen: nur zählen (Ausgangswert), Rückgabewert 0
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), MESSEN = process.argv.includes('--messen');
const MOTOR = ['radio', 'kopf', 'ort', 'sicht', 'mess', 'hilfe', 'zeitlupe', 'soll', 'dev'];   // Nachtrag beim Bau: auch das H-Menü (dev) gehört zum Motor
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const fehler = [], zeilen = [];
  for (const [bw, bh] of [[1280, 720], [1920, 1080]]) {
    const p = await br.newPage({ viewport: { width: bw, height: bh } }); const seite = [];
    p.on('pageerror', e => seite.push(String(e).slice(0, 160)));
    await p.goto('file://' + datei + '?uhr=11'); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 });
    await p.waitForTimeout(2500);   // Proben bauen ihre Zettel teils nach dem Laden
    const r = await p.evaluate((MOTOR) => {
      const sicht = el => { if (!el || !el.isConnected) return false; for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; }
        const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2 && b.right > 0 && b.bottom > 0 && b.left < innerWidth && b.top < innerHeight; };
      const F = document.getElementById('uiFenster');
      const alle = [...document.querySelectorAll('.zettel')];
      const motor = alle.filter(z => MOTOR.includes(z.id));
      const probe = alle.filter(z => !MOTOR.includes(z.id) && !z.closest('#karte'));
      // sichtbare Kästen außerhalb des Fensters, dazu das Fenster selbst
      const kaesten = [...motor, ...probe.filter(z => !F || !F.contains(z))].filter(sicht).map(z => ({ n: z.id || (z.innerText || '').trim().split('\n')[0].slice(0, 30), b: z.getBoundingClientRect() }));
      if (F && sicht(F)) kaesten.push({ n: 'Fenster', b: F.getBoundingClientRect() });
      const ueber = []; for (let i = 0; i < kaesten.length; i++) for (let j = i + 1; j < kaesten.length; j++) { const a = kaesten[i].b, c = kaesten[j].b;
        const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 2 && h > 2) ueber.push(kaesten[i].n + ' × ' + kaesten[j].n); }
      const o = { sichtbar: kaesten.length, ueber, probe: probe.length, motor: motor.length };
      const dev = document.getElementById('dev'), db = dev.getBoundingClientRect(); o.devPasst = db.top >= 0 && db.bottom <= innerHeight + 1;
      const bloecke = [...document.querySelectorAll('div')].filter(d => { const b = d.querySelector(':scope > b'); return b && /\(Probe\)/.test(b.textContent) && d.querySelector('button') && !/Vorführung/.test(b.textContent) && !d.classList.contains('zettel'); });
      o.bloecke = bloecke.length; o.bloeckeDrin = F ? bloecke.filter(d => F.contains(d)).length : 0; o.imDev = ['wagenwahl', 'autoher', 'devliste'].filter(id => dev.contains(document.getElementById(id))).length;
      if (!F) return o;
      const reiter = [...F.querySelectorAll('[data-ui-reiter]')], drin = probe.filter(z => F.contains(z));
      o.reiter = reiter.length; o.drin = drin.length; o.sichtDrin = [...F.querySelectorAll('.ui-seite.ui-an')].filter(sicht).length;
      const fb = F.getBoundingClientRect(), Z = window.__ui && window.__ui.zonen ? window.__ui.zonen() : null; o.zonen = !!Z;
      const schneidet = (a, z) => Math.min(a.right, z.x + z.w) - Math.max(a.left, z.x) > 2 && Math.min(a.bottom, z.y + z.h) - Math.max(a.top, z.y) > 2;
      if (Z) { o.inZone = ['oben_rechts', 'unten_links'].filter(k => Z[k] && schneidet(fb, Z[k]));
        o.zoneLage = Z.oben_rechts && Z.unten_links && Math.abs(Z.oben_rechts.x + Z.oben_rechts.w - innerWidth) < 1 && Z.oben_rechts.y === 0 && Z.oben_rechts.w >= 300 && Z.oben_rechts.h >= 100
          && Z.unten_links.x === 0 && Math.abs(Z.unten_links.y + Z.unten_links.h - innerHeight) < 1 && Z.unten_links.w >= 240 && Z.unten_links.h >= 240; }
      o.motorVerdeckt = motor.filter(sicht).filter(z => { const b = z.getBoundingClientRect(); return Math.min(b.right, fb.right) - Math.max(b.left, fb.left) > 2 && Math.min(b.bottom, fb.bottom) - Math.max(b.top, fb.top) > 2; }).map(z => z.id);
      // U3: Reiterwechsel
      const sichtbarer = () => [...F.querySelectorAll('.ui-seite.ui-an')];   // Nachtrag beim Bau: eine Reiter-Seite (Zettel und/oder Knöpfe) statt nur Zettel
      const vor = sichtbarer()[0] || null; const anderer = reiter.find(b => !b.classList.contains('ui-aktiv'));
      if (anderer) { anderer.click(); const nach = sichtbarer(); o.wechsel = nach.length === 1 && nach[0] !== vor; } else o.wechsel = false;
      // U6: Taste U
      const druecke = () => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU', key: 'u', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyU', key: 'u', bubbles: true })); };
      const breit0 = F.getBoundingClientRect().width; druecke(); const breit1 = F.getBoundingClientRect().width, inhaltZu = [...F.querySelectorAll('.ui-seite')].filter(sicht).length; druecke(); const breit2 = F.getBoundingClientRect().width;
      o.taste = { breit0, breit1, breit2, inhaltZu };
      return o;
    }, MOTOR);
    // U4: Knopf im Fenster wirkt (nur in Proben mit Schaden)
    const u4 = await p.evaluate(() => {
      if (!window.__schaden || !window.__schaden() || typeof __karren === 'undefined') return { da: false };
      const K = __karren[0]; __sp.x = K.x + Math.cos(K.b) * 2.2; __sp.z = K.z + Math.sin(K.b) * 2.2; if (__auto() !== K) __einAus();
      const F = document.getElementById('uiFenster'); const b = [...document.querySelectorAll('button')].find(x => x.textContent.startsWith('Schaden −30'));
      if (!b) return { da: true, knopf: false };
      const r = F ? [...F.querySelectorAll('[data-ui-reiter]')].find(x => /Schaden/.test(x.textContent)) : null; if (r) r.click();
      b.click(); return { da: true, knopf: true, imFenster: !!(F && F.contains(b)), meldung: window.__schaden().meldung() };
    });
    const t = `${bw}×${bh}`;
    zeilen.push(`${t}: H-Menü passt ${r.devPasst}, Knopf-Blöcke ${r.bloeckeDrin}/${r.bloecke} im Fenster, im H-Menü geblieben ${r.imDev}/3`);
    zeilen.push(`${t}: Zettel sichtbar ${r.sichtbar} (Motor ${r.motor}, Probe ${r.probe}), Überlappungen ${r.ueber.length}${r.ueber.length ? ' – ' + r.ueber.slice(0, 4).join('; ') : ''}`);
    if (!MESSEN) {
      if (r.ueber.length) fehler.push(`U1 ${t}: ${r.ueber.length} Überlappungen`);
      if (!r.devPasst || r.bloecke < 1 || r.bloeckeDrin !== r.bloecke || r.imDev !== 3) fehler.push(`U7 ${t}: H-Menü passt ${r.devPasst}, Blöcke ${r.bloeckeDrin}/${r.bloecke}, im H-Menü ${r.imDev}/3`);
      if (r.reiter === undefined) fehler.push(`U2 ${t}: kein Fenster #uiFenster`);
      else { zeilen.push(`${t}: Reiter ${r.reiter}, Probe-Zettel im Fenster ${r.drin} von ${r.probe}, sichtbar im Fenster ${r.sichtDrin}, Reiterwechsel ${r.wechsel}, Taste U ${JSON.stringify(r.taste)}, Zonen ${r.zonen} (Lage ${r.zoneLage}), im Fenster liegende Zonen ${JSON.stringify(r.inZone)}, Motor verdeckt ${JSON.stringify(r.motorVerdeckt)}`);
        if (r.drin !== r.probe || r.reiter < r.drin || r.probe === 0) fehler.push(`U2 ${t}: ${r.drin}/${r.probe} im Fenster, ${r.reiter} Reiter`);
        if (r.sichtDrin !== 1 || !r.wechsel) fehler.push(`U3 ${t}: sichtbar ${r.sichtDrin}, Wechsel ${r.wechsel}`);
        if (!r.zonen || !r.zoneLage || r.inZone.length || r.motorVerdeckt.length) fehler.push(`U5 ${t}: Zonen ${r.zonen}/${r.zoneLage}, ${JSON.stringify(r.inZone)}, verdeckt ${JSON.stringify(r.motorVerdeckt)}`);
        if (!(r.taste.breit1 < 60 && r.taste.inhaltZu === 0 && Math.abs(r.taste.breit2 - r.taste.breit0) < 1)) fehler.push(`U6 ${t}: ${JSON.stringify(r.taste)}`); }
      zeilen.push(`${t}: Knopf ${JSON.stringify(u4)}`);
      if (u4.da && !(u4.knopf && u4.imFenster && /Schaden: jetzt/.test(u4.meldung || ''))) fehler.push(`U4 ${t}: ${JSON.stringify(u4)}`);
    }
    if (seite.length) fehler.push(`${t}: Seitenfehler ${seite.slice(0, 2).join(' | ')}`);
    await p.close();
  }
  await br.close();
  console.log(zeilen.join('\n'));
  if (MESSEN) { console.log('UI MESSEN: fertig'); process.exit(0); }
  console.log(fehler.length ? 'UI-WELT: FEHLER ' + JSON.stringify(fehler) : 'UI-WELT: ok'); process.exit(fehler.length ? 1 : 0);
})();
