// THE BLOCK – Gegenproben zur Prüfung der Vorlagen (Spur E, Nachtarbeit N1; Auftrag 2026-11-30-0126-ausbau-e-nacht). AUSBAU-E.
// Jede Gegenprobe verdirbt die erzeugten Daten (oder den Kern) an genau einer Stelle; die genannte Prüfung muss rot werden. Jede Gegenprobe muss die Daten wirklich ändern (F72)
// und läuft im selben Modus wie der Vergleichslauf (F73: gleiche Prüfdatei, nur --daten/--kern anders). Aufruf: node test/k3-innen-vorlagen-mutationen.cjs
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), PRUEF = path.join(__dirname, 'k3-innen-vorlagen.cjs');
const ORIG = fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-vorl-'));
const raum = (D, v) => D.raeume.find(r => r.vorlage_id === v) || (D.proben || []).find(r => r.vorlage_id === v);
const verschiebe = (p, dx, dz) => p.forEach(q => { q[0] += dx; q[1] += dz; });
const mitte = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
function rahmenUV(r, x, z) { const o = r.rahmen; const dx = x - o.O[0], dz = z - o.O[1]; return [dx * o.u[0] + dz * o.u[1], dx * o.v[0] + dz * o.v[1]]; }
const FAELLE = [
  ['V0', 'Laden: ein Körper 0,1 m höher', D => { raum(D, 'laden-hinterzimmer').koerper[0].y1 += 0.1; }],
  ['V0', 'Laden: unerlaubtes neues Feld', D => { raum(D, 'laden-hinterzimmer').xyz = 1; }],
  ['V1', 'Altbauwohnung ohne Versteck', D => { const r = raum(D, 'altbauwohnung'); r.stellflaechen = r.stellflaechen.filter(s => s.zweck !== 'versteck'); }],
  ['V1', 'Plattenwohnung: Bett-Stellfläche 20 m daneben', D => { verschiebe(raum(D, 'plattenwohnung').stellflaechen.find(s => s.zweck === 'bett').p, 20, 0); }],
  ['V1', 'Altbauwohnung: Decke 0,5 m höher als Geschoss − Decke', D => { raum(D, 'altbauwohnung').dach += 0.5; }],
  ['V1', 'Laube größer als 24 m² mit Freisitz (Umriss und Wände 1,1-fach)', D => { const r = raum(D, 'laube'); const [cx, cz] = mitte(r.umriss), sk = q => [cx + (q[0] - cx) * 1.1, cz + (q[1] - cz) * 1.1]; r.umriss = r.umriss.map(sk); r.koerper.filter(k => k.art === 'wand').forEach(k => { k.p = k.p.map(sk); }); }],
  ['V1', 'Altbauwohnung: freie Stellfläche liegt im Sofa', D => { const r = raum(D, 'altbauwohnung'), so = r.koerper.find(k => k.name === '[Sofa]'); r.stellflaechen.find(s => s.zweck === 'frei').p = JSON.parse(JSON.stringify(so.p)); }],
  ['V1', 'Keller auf Etage 0 statt −1', D => { raum(D, 'keller').etage = 0; }],
  ['V2', 'Plattenwohnung: Boden nur halb', D => { const b = raum(D, 'plattenwohnung').boeden[0]; b.p[2] = [(b.p[1][0] + b.p[2][0]) / 2, (b.p[1][1] + b.p[2][1]) / 2]; b.p[3] = [(b.p[0][0] + b.p[3][0]) / 2, (b.p[0][1] + b.p[3][1]) / 2]; }],
  ['V3', 'Altbauwohnung: Wohnungstür zugemauert', D => { const r = raum(D, 'altbauwohnung'), o = r.oeffnungen.find(o => o.name === '[Wohnungstür]'); const n = [o.b[1] - o.a[1], o.a[0] - o.b[0]], l = Math.hypot(...n); const e = [n[0] / l * .06, n[1] / l * .06];
    r.koerper.push({ p: [[o.a[0] + e[0], o.a[1] + e[1]], [o.b[0] + e[0], o.b[1] + e[1]], [o.b[0] - e[0], o.b[1] - e[1]], [o.a[0] - e[0], o.a[1] - e[1]]], y0: r.y0, y1: r.dach, art: 'wand', name: '[Wand]' }); }],
  ['V3', 'Garage: rechte Außenwand fehlt', D => { const r = raum(D, 'garage-werkstatt'), B = r.masse.breite; r.koerper = r.koerper.filter(k => !(k.art === 'wand' && rahmenUV(r, ...mitte(k.p))[0] > B - 0.01)); }],
  ['V3', 'Keller: Sturz über der Kellertür fehlt (Kamera ginge hinaus)', D => { const r = raum(D, 'keller'), t = r.oeffnungen.find(o => o.art === 'tuer'); r.koerper = r.koerper.filter(k => !(k.art === 'wand' && Math.abs(k.y0 - t.y1) < 1e-6)); }],
  ['V4', 'Keller: Platz vor der Tür 1 m verschoben', D => { const t = raum(D, 'keller').tueren[0]; t.aussen.x += 1; }],
  ['V5', 'Kern: Kamera darf an die Wand (kamera_wand 0,05)', null, k => k.replace('kamera_wand: 0.5,', 'kamera_wand: 0.05,')],
  ['V6', 'Altbauwohnung: Fensterblick 1 m neben der Fassade', D => { raum(D, 'altbauwohnung').fensterblick[0].x += 1; }],
  ['V6', 'Altbauwohnung: Straßenfenster als „Haus“', D => { raum(D, 'altbauwohnung').fensterblick[0].ziel = 'haus'; }],
  ['V6', 'Plattenwohnung: Augenhöhe 1 m zu hoch', D => { raum(D, 'plattenwohnung').fensterblick[0].y += 1; }],
  ['V6', 'Keller: Richtung des Fensterblicks umgedreht', D => { const b = raum(D, 'keller').fensterblick[0]; b.n = [-b.n[0], -b.n[1]]; }],
  ['V6', 'Plattenwohnung ohne Fenster zur Straße', D => { const r = raum(D, 'plattenwohnung'); const keep = r.fensterblick.map((b, i) => b.ziel !== 'strasse'); r.blinde_fenster = r.blinde_fenster.filter((b, i) => keep[i]); r.fensterblick = r.fensterblick.filter((b, i) => keep[i]); }],
  ['V6', 'Altbauwohnung: Hof-Fenster 1 m vor einer Wand', D => { const b = raum(D, 'altbauwohnung').fensterblick.find(b => b.ziel === 'haus'); b.abstand = 1.0; b.zx = b.x + b.n[0] * .95; b.zz = b.z + b.n[1] * .95; }],
  ['V6', 'Garage: Fensterblick fehlt', D => { raum(D, 'garage-werkstatt').fensterblick = []; }],
  ['V7', 'Plattenwohnung: Growhaus vor das Wohnzimmerfenster', D => { const r = raum(D, 'plattenwohnung'), f0 = r.blinde_fenster[0], s = r.stellflaechen.find(s => s.zweck === 'growhaus'); const [fx, fz] = mitte(f0.p), v = r.rahmen.v;
    const c = [fx + v[0] * 1.2, fz + v[1] * 1.2], [sx, sz] = mitte(s.p); verschiebe(s.p, c[0] - sx, c[1] - sz); }],
  ['V7', 'Keller: Labor in den Kellergang', D => { const r = raum(D, 'keller'), s = r.stellflaechen.find(s => s.zweck === 'labor'), [sx, sz] = mitte(s.p), t = r.tueren[0]; const c = [t.innen.x - t.n[0] * 2, t.innen.z - t.n[1] * 2];
    s.p = [[c[0] - .3, c[1] - .3], [c[0] + .3, c[1] - .3], [c[0] + .3, c[1] + .3], [c[0] - .3, c[1] + .3]]; }],
  // nach dem zweiten Prüfer N1 (Befunde 1, 3, 14, 15): Brandwand, 3D-Sicht, Trennwand, Höhen, Größen, Boden vor der Tür, gegenüber
  ['V6', 'Altbauwohnung: Hoffenster auf die Brandwand zum Nachbarn gesetzt', D => { const r = raum(D, 'altbauwohnung'), H = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/stadt-haeuser/haeuser.json'), 'utf8')).koerper;
    const k = H.find(h => h.haus === r.haus && h.tuer), P = k.p; let best = null;
    for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], l = Math.hypot(c[0] - a[0], c[1] - a[1]); let n = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l];
      const inn = (x, z, Q) => { let w = false; for (let u = 0, v = Q.length - 1; u < Q.length; v = u++) { const A = Q[u], B = Q[v]; if ((A[1] > z) !== (B[1] > z) && x < (B[0] - A[0]) * (z - A[1]) / (B[1] - A[1]) + A[0]) w = !w; } return w; };
      if (inn(m[0] + n[0] * .05, m[1] + n[1] * .05, P)) n = [-n[0], -n[1]];
      if (H.some(h => h !== k && h.unten <= 10 && h.oben >= 10 && inn(m[0] + n[0] * .05, m[1] + n[1] * .05, h.p))) best = [m, n]; }
    const b = r.fensterblick[3]; b.x = best[0][0]; b.z = best[0][1]; b.n = best[1]; }],
  ['V6', 'Plattenwohnung: falsches Haus gegenüber', D => { raum(D, 'plattenwohnung').fensterblick[0].gegenueber.haus = 'X1'; }],
  ['V6', 'Altbauwohnung: Hoffenster sieht ein anderes Haus', D => { raum(D, 'altbauwohnung').fensterblick.find(b => b.ziel === 'haus').haus = 'X2'; }],
  ['V7', 'Laube: Growhaus direkt hinter der offenen Geräteraumtür (in Linie mit der Eingangstür)', D => { const r = raum(D, 'laube'), s = r.stellflaechen.find(s => s.zweck === 'growhaus'), o = r.oeffnungen.find(o => o.art === 'tuer_innen'), v = r.rahmen.v;
    const c = [(o.a[0] + o.b[0]) / 2 + v[0] * 0.8, (o.a[1] + o.b[1]) / 2 + v[1] * 0.8]; s.p = [[c[0] - .55, c[1] - .6], [c[0] + .55, c[1] - .6], [c[0] + .55, c[1] + .6], [c[0] - .55, c[1] + .6]]; }],
  ['V3', 'Altbauwohnung: Trennwand Wohnzimmer/Schlafzimmer fehlt', D => { const r = raum(D, 'altbauwohnung'), B = 6.5; r.koerper = r.koerper.filter(k => !(k.art === 'wand' && Math.abs(rahmenUV(r, ...mitte(k.p))[0] - B) < 0.07 && rahmenUV(r, ...mitte(k.p))[1] < 5.4)); }],
  ['V1', 'Keller: Decke auf 1,9 m', D => { const r = raum(D, 'keller'); r.dach = r.y0 + 1.9; r.decke.y0 = r.dach; r.decke.y1 = r.dach + .1; }],
  ['V1', 'Altbauwohnung: Fenster über die Decke', D => { const r = raum(D, 'altbauwohnung'); r.blinde_fenster[0].y1 = r.dach + .5; }],
  ['V1', 'Garage: Stellplatz für das Auto 1 × 1 m', D => { const s = raum(D, 'garage-werkstatt').stellflaechen.find(s => s.zweck === 'auto'), [cx, cz] = mitte(s.p); s.p = [[cx - .5, cz - .5], [cx + .5, cz - .5], [cx + .5, cz + .5], [cx - .5, cz + .5]]; }],
  ['V1', 'Plattenwohnung: Bett 0,3 × 0,3 m', D => { const s = raum(D, 'plattenwohnung').stellflaechen.find(s => s.zweck === 'bett'), [cx, cz] = mitte(s.p); s.p = [[cx - .15, cz - .15], [cx + .15, cz - .15], [cx + .15, cz + .15], [cx - .15, cz + .15]]; }],
  ['V1', 'Keller: Boden vor der Tür 0,9 m daneben', D => { raum(D, 'keller').tueren[0].aussen.y += 0.9; }],
  ['V1', 'Keller: Raum 0,5 m tiefer als 400 m über der Tür', D => { const r = raum(D, 'keller'); r.y0 -= 0.5; }],
  ['V8', 'Altbauwohnung doppelt (gleicher Ort, andere Id)', D => { const r = JSON.parse(JSON.stringify(raum(D, 'altbauwohnung'))); r.id += '-b'; r.haus += '-b'; r.tueren[0].x += 3; D.raeume.push(r); }],
  ['V8', 'zwei Räume im selben Haus', D => { const r = raum(D, 'keller'); r.haus = raum(D, 'altbauwohnung').haus; }],
];
const aus = []; let ok = 0;
const lauf = (daten, kern) => { const a = [PRUEF, '--still', '--daten', daten].concat(kern ? ['--kern', kern] : []); try { return execFileSync('node', a, { encoding: 'utf8' }); } catch (e) { return String(e.stdout || ''); } };
const basis = lauf(path.join(ROOT, 'art/karte3/innen/innen-daten.json'));
if (!/ERGEBNIS: 9 von 9/.test(basis)) { console.log('Vergleichslauf nicht grün:\n' + basis); process.exit(1); }
FAELLE.forEach(([soll, name, fd, fk], i) => {
  const D = JSON.parse(ORIG); let dat = path.join(ROOT, 'art/karte3/innen/innen-daten.json'), kern = null;
  if (fd) { fd(D); const s = JSON.stringify(D); if (s === JSON.stringify(JSON.parse(ORIG))) { aus.push('KAPUTT  ' + soll + ' ' + name + ': ändert nichts'); return; } dat = path.join(TMP, 'm' + i + '.json'); fs.writeFileSync(dat, s); }
  if (fk) { const k = fk(KERN); if (k === KERN) { aus.push('KAPUTT  ' + soll + ' ' + name + ': Kern unverändert'); return; } kern = path.join(TMP, 'k' + i + '.js'); fs.writeFileSync(kern, k); }
  const o = lauf(dat, kern), rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7));
  if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name + (rot.length > 1 ? ' (auch ' + rot.filter(r => r !== soll).join(', ') + ')' : '')); }
  else aus.push('GRÜN!   ' + soll + ' ' + name + ' – Prüfung merkt es nicht' + (rot.length ? ' (rot nur ' + rot.join(', ') + ')' : ''));
});
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot';
console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/vorlagen-gegenproben.txt'), '# Gegenproben test/k3-innen-vorlagen.cjs (node test/k3-innen-vorlagen-mutationen.cjs)\n' + txt + '\n');
process.exit(ok === FAELLE.length ? 0 : 1);
