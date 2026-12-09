// THE BLOCK – Licht in der Welt (Auftrag 2026-12-09-1348-licht, Bauzettel docs/plan/bauzettel-licht.md, Okay 09.12., 13:58 „Okay, Schatten als Schraffur“).
// VOR dem Bau geschrieben (Regel 14, F27). Misst Bilder, nicht die Rechnung (F83); Daten der Schicht nur, wo das Bild es nicht zeigen kann (Anteil der Fenster).
// Aufruf aus einem Arbeitsordner: node /home/user/theblock/test/k3-licht-welt.cjs <datei> [--nur=LI1,LI4] [--param=licht=0]
//  LI1 Nacht dunkler: Mittel der unteren Bildhälfte (Schultersicht, Start) um 23 Uhr ≤ 55 % und ≥ 18 % von 12 Uhr
//  LI2 Sonne wandert: Fassade vor dem Start (Schultersicht) um 9 und um 15 Uhr um ≥ 12 % verschieden hell
//  LI3 Schatten wandern: von oben (70 m) um 9 und um 15 Uhr ändern ≥ 4 % der Bildpunkte ihre Helligkeit um ≥ 25 %
//  LI4 Laternen: von oben (ein Bild) ist um 23 Uhr die Bodenscheibe (r 1,5 m) unter einer Laterne ≥ 1,8 × heller als die in der Mitte zur nächsten Laterne; um 12 Uhr ≤ 1,15
//      (Fassung 2, 09.12.: der Ring um die Bildmitte traf die Laterne nicht – die Kamera von oben läuft der Figur voraus; gemessen wird der Ring 1–2,5 m, ohne den Lampenkopf; Schwellen unverändert)
//  LI5 Fenster: Anteil leuchtender Fenster (Schicht) 21 Uhr 30–70 %, 3 Uhr ≤ 15 %, 12 Uhr 0; im Bild um 21 Uhr ≥ 1 % der Fassadenpunkte heller als mit ?fenster=0
//  LI6 Kiosk: um 2 Uhr ist das Schaufenster des Kiosks (Scheibe r 1,5 m um die Tür in 1,3 m Höhe) ≥ 1,3 × heller als mit ?fenster=0; ein gewöhnlicher Laden ist um 2 Uhr laut Schicht zu
//      (Fassung 2, 09.12.: das feste Feld war zur Hälfte Himmel und Hände; Schwelle unverändert)
//  LI7 keine Seitenfehler in allen Läufen
//  LI8 Leistung: 60 s Gehen (≥ 15 m, gemessen) erzeugen 1 … 1 + Weg/15 Schattendurchgänge; Bilder je 60 s mit Licht ≥ 1/1,6 von ?licht=0 (SwiftShader)
// Ausgangswert auf der Hauptfassung ohne Licht: LI1–LI6 rot. Gegenprobe: --param=licht=0 auf der Probe muss LI1–LI6 rot machen.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const datei = process.argv.slice(2).find(a => !a.startsWith('--'));
const NUR = (process.argv.find(a => a.startsWith('--nur=')) || '').slice(6).split(',').filter(Boolean), soll = n => !NUR.length || NUR.includes(n);
const PARAM = (process.argv.find(a => a.startsWith('--param=')) || '').slice(8);
if (!datei) { console.log('Aufruf: node k3-licht-welt.cjs <datei> [--nur=LI1] [--param=licht=0]'); process.exit(2); }
const py = (code, ...a) => execFileSync('python3', ['-c', code, ...a]).toString().trim();
const mittel = (png, box) => +py(`import sys;from PIL import Image,ImageStat
im=Image.open(sys.argv[1]).convert('L').crop(tuple(int(v) for v in sys.argv[2].split(',')));print(ImageStat.Stat(im).mean[0])`, png, box.join(','));
const ring = (png) => +py(`import sys;from PIL import Image
import numpy as np
a=np.asarray(Image.open(sys.argv[1]).convert('L'),dtype=float);h,w=a.shape;y,x=np.mgrid[0:h,0:w];r=np.hypot(x-w/2,y-h/2)
print(a[(r>40)&(r<110)].mean())`, png);
const scheibe = (png, x, y, r, aussen = 1, innen = 0) => +py(`import sys;from PIL import Image
import numpy as np
a=np.asarray(Image.open(sys.argv[1]).convert('L'),dtype=float);h,w=a.shape;X,Y,R=(float(v) for v in sys.argv[2:5]);y,x=np.mgrid[0:h,0:w]
rr=np.hypot(x-X,y-Y);m=(rr<max(R*float(sys.argv[5]),3))&(rr>=R*float(sys.argv[6]));print(a[m].mean() if m.any() else -1)`, png, String(x), String(y), String(r), String(aussen), String(innen));
const geaendert = (a, b, box) => +py(`import sys;from PIL import Image
import numpy as np
bx=tuple(int(v) for v in sys.argv[3].split(','))
A=np.asarray(Image.open(sys.argv[1]).convert('L').crop(bx),dtype=float)+1;B=np.asarray(Image.open(sys.argv[2]).convert('L').crop(bx),dtype=float)+1
print(float((np.abs(A-B)/np.maximum(A,B)>=.25).mean()))`, a, b, box.join(','));
const heller = (a, b, box) => +py(`import sys;from PIL import Image
import numpy as np
bx=tuple(int(v) for v in sys.argv[3].split(','))
A=np.asarray(Image.open(sys.argv[1]).convert('L').crop(bx),dtype=float)+1;B=np.asarray(Image.open(sys.argv[2]).convert('L').crop(bx),dtype=float)+1
print(float((A/B>=1.3).mean()))`, a, b, box.join(','));
const FASSADE = [500, 215, 940, 320], BODEN = [0, 330, 960, 600], UNTEN = [0, 300, 960, 600];
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
  const E = {}, info = [], seite = [];
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  const oeffne = async (uhr, extra = '') => { const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push('uhr ' + uhr + ': ' + String(e).slice(0, 200)));
    const q = ['uhr=' + uhr, PARAM, extra].filter(Boolean).join('&');
    await p.goto('file://' + datei + '?' + q); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 400000 }); await p.waitForTimeout(3000); return p; };
  const schulter = async (p, name) => { await p.keyboard.press('Digit2'); await p.waitForTimeout(2500); await p.evaluate(() => { window.__kam.neig = 0.05; }); await p.waitForTimeout(3500); await p.screenshot({ path: name }); return name; };
  const oben = async (p, name, x, z) => { await p.evaluate(([x, z]) => { if (x != null) { __sp.x = x; __sp.z = z; } __steht && __steht(null); __sicht(0); __kam.hoehe = 70; }, [x, z]); await p.waitForTimeout(5000); await p.screenshot({ path: name }); return name; };
  const schichtFehler = [];
  const L = p => p.evaluate(() => window.__licht ? window.__licht() : null).then(l => { if (l && l.fehler) schichtFehler.push(l.fehler); return l; });

  if (soll('LI1') || soll('LI2')) {
    const b = {};
    for (const u of [12, 23, 9, 15]) { const p = await oeffne(u); b[u] = await schulter(p, 'licht-s' + u + '.png'); await p.close(); }
    const m12 = mittel(b[12], UNTEN), m23 = mittel(b[23], UNTEN), r = m23 / m12;
    ok('LI1', r <= 0.55 && r >= 0.18, 'Nacht/Mittag ' + (100 * r).toFixed(0) + ' % (Soll 18–55 %)'); info.push('LI1 unten 12 Uhr ' + m12.toFixed(1) + ' · 23 Uhr ' + m23.toFixed(1));
    const f9 = mittel(b[9], FASSADE), f15 = mittel(b[15], FASSADE), d = Math.abs(f9 - f15) / Math.max(f9, f15);
    ok('LI2', d >= 0.12, 'Fassade 9/15 Uhr nur ' + (100 * d).toFixed(1) + ' % verschieden (Soll ≥ 12 %)'); info.push('LI2 Fassade 9 Uhr ' + f9.toFixed(1) + ' · 15 Uhr ' + f15.toFixed(1));
  }
  if (soll('LI3')) {
    const p9 = await oeffne(9); const a = await oben(p9, 'licht-o9.png'); await p9.close();
    const p15 = await oeffne(15); const b = await oben(p15, 'licht-o15.png'); await p15.close();
    const g = geaendert(a, b, [0, 0, 960, 600]); ok('LI3', g >= 0.04, 'nur ' + (100 * g).toFixed(1) + ' % der Bildpunkte ändern sich (Soll ≥ 4 %)'); info.push('LI3 geändert ' + (100 * g).toFixed(1) + ' %');
  }
  if (soll('LI4')) {
    for (const u of [23, 12]) {
      const p = await oeffne(u); const l = await L(p);
      if (!l || !l.laternen) { ok('LI4', false, 'keine Laternen (window.__licht fehlt oder 0)'); await p.close(); break; }
      const ln = await p.evaluate(() => window.__licht().laternenNah(8));   // [{x,z,nx,nz}] nächste Laternen mit Nachbarn
      if (!ln || !ln.length) { ok('LI4', false, 'keine Laterne in der Nähe'); await p.close(); break; }
      // Figur 6 m neben der Laterne zur Mitte hin: im selben Bild von oben die Bodenscheibe (r 1,5 m) unter der Laterne und in der Mitte zur nächsten (14 m weiter)
      const q = ln[0], dx = q.nx - q.x, dz = q.nz - q.z, dl = Math.hypot(dx, dz) || 1, mx = (q.x + q.nx) / 2, mz = (q.z + q.nz) / 2;
      const bild = await oben(p, 'licht-l' + u + '.png', q.x + dx / dl * 6, q.z + dz / dl * 6);   /* 6 m, nicht 7: dort liegt der Sprungpunkt „Test: Licht – Laternen“, der die Uhr stellt */
      const pa = await p.evaluate(([x, z]) => window.__licht().bildpunkt(x, z), [q.x, q.z]), pb = await p.evaluate(([x, z]) => window.__licht().bildpunkt(x, z), [mx, mz]);
      if (!pa || !pb) { ok('LI4', false, 'kein Bildpunkt (Sicht von oben?)'); await p.close(); break; }
      const an = scheibe(bild, ...pa, 5 / 3, 2 / 3), ab = scheibe(bild, ...pb, 5 / 3, 2 / 3), r = an / Math.max(ab, 1);
      if (u === 23) ok('LI4', r >= 1.8, '23 Uhr unter der Laterne nur ' + r.toFixed(2) + ' × heller (Soll ≥ 1,8)'); else ok('LI4', r <= 1.15, '12 Uhr ' + r.toFixed(2) + ' × (Soll ≤ 1,15)');
      info.push('LI4 ' + u + ' Uhr Laterne ' + q.x.toFixed(0) + '/' + q.z.toFixed(0) + ': ' + an.toFixed(1) + ' gegen ' + ab.toFixed(1)); await p.close(); }
  }
  if (soll('LI5')) {
    const anteil = {};
    for (const u of [21, 3, 12]) { const p = await oeffne(u); const l = await L(p); anteil[u] = l ? l.fensterAnteil : null;
      if (u === 21) { const a = await schulter(p, 'licht-f21.png'); await p.close(); const p0 = await oeffne(u, 'fenster=0'); const b = await schulter(p0, 'licht-f21-aus.png'); await p0.close();
        const h = heller(a, b, FASSADE); ok('LI5', h >= 0.01, 'im Bild leuchten nur ' + (100 * h).toFixed(2) + ' % der Fassade (Soll ≥ 1 %)'); info.push('LI5 Bild 21 Uhr heller: ' + (100 * h).toFixed(2) + ' %'); }
      else await p.close(); }
    ok('LI5', anteil[21] != null && anteil[21] >= 0.3 && anteil[21] <= 0.7, '21 Uhr Anteil ' + anteil[21]);
    ok('LI5', anteil[3] != null && anteil[3] <= 0.15, '3 Uhr Anteil ' + anteil[3]);
    ok('LI5', anteil[12] === 0, '12 Uhr Anteil ' + anteil[12]); info.push('LI5 Anteil 21/3/12 Uhr: ' + [anteil[21], anteil[3], anteil[12]].join(' / '));
  }
  if (soll('LI6')) {
    const zumKiosk = async p => { await p.evaluate(() => { const S = window.__spiel && window.__spiel(); const o = S && S.ORTE.find(q => /kiosk/i.test(q.art || q.L || '')); if (o && S.hin) S.hin(o); }); };
    const kioskBild = async (extra, name) => { const p = await oeffne(2, extra); const r = await p.evaluate(() => window.__licht ? window.__licht().kioskBlick() : null);
      if (!r) { await p.close(); return null; } await p.waitForTimeout(5000); await p.screenshot({ path: name }); const pt = await p.evaluate(([x, z]) => window.__licht().bildpunkt(x, z, 1.3), [r.x, r.z]); const zu = await p.evaluate(() => window.__licht().ladenZuUm(2)); await p.close(); return { name, zu, pt }; };
    const a = await kioskBild('', 'licht-k2.png'), b = await kioskBild('fenster=0', 'licht-k2-aus.png');
    if (!a || !b) ok('LI6', false, 'kein Kiosk-Blick (window.__licht fehlt)');
    else if (!a.pt) ok('LI6', false, 'Kiosk nicht im Bild'); else { const r = scheibe(a.name, ...a.pt) / Math.max(scheibe(b.name, ...a.pt), 1); ok('LI6', r >= 1.3, 'Kiosk um 2 Uhr nur ' + r.toFixed(2) + ' × heller (Soll ≥ 1,3)'); ok('LI6', a.zu === true, 'gewöhnlicher Laden um 2 Uhr nicht zu'); info.push('LI6 Kiosk ' + r.toFixed(2) + ' ×, Laden zu: ' + a.zu); }
  }
  if (soll('LI8')) {
    const lauf = async (extra) => { const p = await oeffne(12, extra); const x0 = await p.evaluate(() => [__sp.x, __sp.z]); await p.mouse.click(480, 300); const n0 = await p.evaluate(() => { window.__bz = 0; const f = () => { window.__bz++; requestAnimationFrame(f); }; requestAnimationFrame(f); return window.__licht ? window.__licht().schattenDurchgaenge : null; });
      await p.keyboard.press('Digit2'); await p.keyboard.down('KeyW'); await p.waitForTimeout(60000); await p.keyboard.up('KeyW');   /* 60 s wie Bauzettel LI8 */
      const r = await p.evaluate(() => ({ bz: window.__bz, sd: window.__licht ? window.__licht().schattenDurchgaenge : null, x: __sp.x, z: __sp.z })); await p.close(); return { bz: r.bz, sd: r.sd == null ? null : r.sd - n0, weg: Math.hypot(r.x - x0[0], r.z - x0[1]) }; };
    const mit = await lauf(''), ohne = await lauf('licht=0');
    ok('LI8', mit.weg >= 15, 'Figur ging nur ' + mit.weg.toFixed(1) + ' m (Soll ≥ 15 m, sonst misst LI8 nichts)');
    ok('LI8', mit.sd != null && mit.sd >= 1 && mit.sd <= 1 + mit.weg / 15, 'Schattendurchgänge in 60 s: ' + mit.sd + ' bei ' + mit.weg.toFixed(0) + ' m (Soll 1 … 1 + Weg/15)');
    ok('LI8', mit.bz * 1.6 >= ohne.bz, 'Bilder in 60 s mit Licht ' + mit.bz + ', ohne ' + ohne.bz);
    info.push('LI8 Bilder 60 s mit/ohne: ' + mit.bz + '/' + ohne.bz + ', Schattendurchgänge ' + mit.sd + ', Weg ' + mit.weg.toFixed(1) + ' m');
  }
  ok('LI7', !seite.length, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  ok('LI7', !schichtFehler.length, 'Licht-Schicht hat sich abgeschaltet: ' + schichtFehler.slice(0, 2).join(' | '));
  await br.close();
  const alle = ['LI1', 'LI2', 'LI3', 'LI4', 'LI5', 'LI6', 'LI7', 'LI8'].filter(n => soll(n) && E[n]);
  let gruen = 0; for (const n of alle) { const f = E[n]; if (!f.length) gruen++; console.log(n + (f.length ? ' ROT  ' + f.join('; ') : ' grün')); }
  info.forEach(z => console.log('  · ' + z));
  console.log('ERGEBNIS: ' + gruen + ' von ' + alle.length + ' grün' + (PARAM ? ' (Parameter ' + PARAM + ')' : ''));
  process.exit(gruen === alle.length ? 0 : 1);
})();
