// THE BLOCK – Zeitlupe im Auto (Auftrag 2026-11-18-2243-fahren; Auswahl: halbe Geschwindigkeit, ab 30 km/h, danach 3 s Pause, weich mit Anzeige). Geschrieben vor dem Bau.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-zeitlupe-welt.cjs [datei]
// Z1 Leertaste bei 50 km/h: Spielzeit läuft nach höchstens 0,25 s mit 50 % (± 3 %), gemessen an der Uhr des Wagens (Lenker.t) gegen die echte Bildzeit
// Z2 nach 3 s echter Zeit von selbst aus: nach 3,25 s wieder mindestens 98 % Tempo; weich: Zeitfaktor springt je Bild höchstens um 0,2 (60 Bilder/s)
// Z3 Anzeige „ZEITLUPE“ sichtbar während der Zeitlupe, danach nicht
// Z4 Pause: Leertaste 1 s nach dem Ende löst nicht aus; 3,5 s nach dem Ende wieder
// Z5 unter 30 km/h (20 km/h) löst die Leertaste nicht aus; zu Fuß auch nicht
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const fe = []; p.on('pageerror', e => fe.push(e.message));
  await p.goto('file://' + datei); await p.waitForFunction(() => window.__karren && window.__karren.length && window.K3 && window.K3.Fahren, null, { timeout: 180000 });
  const r = await p.evaluate(() => {
    const FZ = K3.Fahren, K = __karren[0], T = __taste, H = 1 / 60, z = [], f = [];
    const anz = () => { const e = document.getElementById('zeitlupe'); return !!(e && e.style.display !== 'none' && e.textContent.includes('ZEITLUPE')); };
    const iG = D.orte.findIndex(o => o.n === 'Test: Fahren – Gerade');
    const rein = kmh => { if (__auto()) __einAus(); __sprung(iG); __schritt(H, 1); __stehtAuf(K.x, K.z); __sp.x = K.x + Math.cos(K.b) * (K.B / 2 + 1.4); __sp.z = K.z + Math.sin(K.b) * (K.B / 2 + 1.4); __einAus();
      FZ.setzeTempo(K.fz, Math.sin(K.fz.b) * kmh / 3.6, -Math.cos(K.fz.b) * kmh / 3.6); K.lenker.rest = 0; };
    const lauf = (sek, je) => { for (let i = 0; i < Math.round(sek / H); i++) { const t0 = K.lenker.t; __schritt(H, 1); if (je) je((K.lenker.t - t0) / H); } };
    const tippe = () => { T.Space = 1; lauf(H); T.Space = 0; };
    // Z1, Z2, Z3
    rein(50); lauf(.3); tippe(); let f025 = null, sprung = 0, vor = 1, anzAn = false, i = 0, f325 = null; const fs = [];
    lauf(3.4, q => { i++; fs.push(q); const zf = window.__zl ? __zl().f : q; if (i === 15) f025 = zf; if (Math.abs(zf - vor) > sprung) sprung = Math.abs(zf - vor); vor = zf; if (i === 90) anzAn = anz(); if (i === 195) f325 = zf; });   /* Faktor selbst (die Uhr des Wagens läuft in Schritten von 1/120 s und springt je Bild zwischen 0 und 2 Schritten) */
    const mitte = fs.slice(30, 150).reduce((a, x) => a + x, 0) / 120, anzAus = !anz();
    z.push(`Z1 Zeitfaktor nach 0,25 s ${(f025 * 100).toFixed(0)} %, Spielzeit Mitte ${(mitte * 100).toFixed(0)} % (Soll 47–53)`); if (!(f025 <= .53 && mitte >= .47 && mitte <= .53)) f.push('Z1 halbe Geschwindigkeit');
    z.push(`Z2 nach 3,25 s ${(f325 * 100).toFixed(0)} % (Soll ≥ 98), größter Sprung je Bild ${sprung.toFixed(2)} (Soll ≤ 0,2)`); if (!(f325 >= .98 && sprung <= .2)) f.push('Z2 Ende und weich');
    z.push(`Z3 Anzeige während ${anzAn}, danach ${anzAus ? 'aus' : 'noch an'}`); if (!(anzAn && anzAus)) f.push('Z3 Anzeige');
    // Z4 Pause (das Ende war bei rund 3,0 s nach dem Druck; jetzt rund 0,4 s danach)
    FZ.setzeTempo(K.fz, Math.sin(K.fz.b) * 50 / 3.6, -Math.cos(K.fz.b) * 50 / 3.6); lauf(.6); tippe(); let q1 = 1; lauf(.4, q => { q1 = Math.min(q1, q); });
    lauf(2.6); FZ.setzeTempo(K.fz, Math.sin(K.fz.b) * 50 / 3.6, -Math.cos(K.fz.b) * 50 / 3.6); tippe(); let q2 = 1; lauf(.5, q => { q2 = Math.min(q2, q); });
    z.push(`Z4 Druck 1 s nach dem Ende: Spielzeit bis ${(q1 * 100).toFixed(0)} % (Soll 100, Pause); 3,6 s nach dem Ende: bis ${(q2 * 100).toFixed(0)} % (Soll Zeitlupe)`); if (!(q1 > .98 && q2 < .6)) f.push('Z4 Pause');
    lauf(6);
    // Z5
    rein(20); lauf(.3); tippe(); let q3 = 1; lauf(.5, q => { q3 = Math.min(q3, q); });
    if (__auto()) __einAus(); lauf(.2); tippe(); let q4 = 1; const t0 = performance.now(); for (let j = 0; j < 30; j++) { const s0 = window.__zl ? __zl().f : 1; __schritt(H, 1); q4 = Math.min(q4, window.__zl ? __zl().f : 1); }
    z.push(`Z5 Druck bei 20 km/h: Spielzeit bis ${(q3 * 100).toFixed(0)} % (Soll 100); zu Fuß: Faktor bis ${(q4 * 100).toFixed(0)} % (Soll 100)`); if (!(q3 > .98 && q4 > .98)) f.push('Z5 nicht auslösen');
    for (const k in T) T[k] = 0; return { z, f };
  });
  console.log(r.z.join('\n')); console.log('Seitenfehler: ' + (fe.length ? fe.join('; ') : 'keine'));
  const ok = !r.f.length && !fe.length; console.log(ok ? 'ZEITLUPE: ok' : 'ZEITLUPE: ' + r.f.length + ' nicht bestanden – ' + r.f.join(', ')); process.exitCode = ok ? 0 : 1; await b.close();
})();
