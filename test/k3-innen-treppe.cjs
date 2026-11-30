// THE BLOCK – Prüfung N6a „Außentreppe: Tür vom Podest auf 6 m in den Wohnbereich“ (Spur E, Lauf 4, 30.11.2026; Auftrag 2026-11-30-0955-ausbau-e-n6;
// Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 17). AUSBAU-E. Vor dem Bau geschrieben (Ausgangswert rot: art/karte3/innen/treppe-ausgangswert.txt).
// Das Podest wird hier selbst aus art/karte3/stadt-haeuser/haeuser.json gelesen (Sonderbau Kesselhaus, Rolle „treppe“, schwebend, das auf Emporenhöhe) – nicht aus den Innendaten.
// Aufruf: node test/k3-innen-treppe.cjs [--kern <pfad>] [--daten <pfad>] [--still]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), still = arg.includes('--still');
const KERN = arg.includes('--kern') ? path.resolve(arg[arg.indexOf('--kern') + 1]) : path.join(ROOT, 'src/k3/innen.js');
const DPFAD = arg.includes('--daten') ? path.resolve(arg[arg.indexOf('--daten') + 1]) : path.join(ROOT, 'art/karte3/innen/innen-daten.json');
const DATEN = JSON.parse(fs.readFileSync(DPFAD, 'utf8'));
const HAEUSER = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/stadt-haeuser/haeuser.json'), 'utf8'));
// Sollwerte (eigene Tabelle, F66)
const SOLL = { tuer_breite: 1.3, tuer_hoehe: 2.1, tuer_y: .03, fenster_abstand: .2, figur: .38, schritt: .01, stufe: .1, zufall: 400, richtungen: 24, weg_max: 6,
  podest_hoehe: .15, gelaender: 1.0, empore_band: .2, rand: .05, sprung_name: 'Test: Innen – Kesselhaus Außentreppe' };
const PRUEF = ['T1 Tür in der Fensterwand des Flügels auf Emporenhöhe zum Podest (Breite ≥ 1,3 m, Höhe ≥ 2,1 m, kein Fenster in der Öffnung)',
  'T2 Podest auf 6 m trägt überall (eigene Lage aus haeuser.json), zählt nicht als drinnen; vom Boden darunter aus trägt es nicht',
  'T3 Durchgang: vom Wohnbereich durch die Tür aufs Podest und zurück in 1-cm-Schritten ohne Sperre, ohne Fall; drinnen/draußen und Ereignisse stimmen',
  'T4 Vom Podest fällt keiner: von 21 Punkten des Podests in je 24 Richtungen bis zur Sperre trägt der Boden auf Podesthöhe (Geländer an den freien Kanten)',
  'T5 Zweiter Eingang als Daten: Tür „nahtlos“ mit Punkt draußen auf dem Podest und drinnen auf der Empore',
  'T6 Sprungpunkt „Test: Innen – Kesselhaus Außentreppe …“ auf dem Podest mit Höhe',
  'T7 Unter dem Podest bleibt alles wie vorher: am Boden sperrt der Kern dort nichts zusätzlich'];
const ERG = []; const pruef = (n, ok, info) => { ERG.push(ok); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + n + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + n); };
const ende = () => { const n = ERG.filter(Boolean).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); };
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ')'); for (let i = ERG.length; i < PRUEF.length; i++) console.log('ROT  ' + PRUEF[i]); console.log('ERGEBNIS: ' + ERG.filter(Boolean).length + ' von ' + PRUEF.length + ' Prüfungen grün'); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
const randAbst = (x, z, P) => Math.min(...P.map((p, i) => segAbst(x, z, p, P[(i + 1) % P.length])));
let IN; try { IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Kern lädt nicht'])); ende(); }
const W = IN.erstelle(JSON.parse(JSON.stringify(DATEN)));
const R = DATEN.raeume.find(r => r.id === 'kesselhaus');
const yE = R.ebenen.find(e => e.n === 1).y;
// Podest selbst gelesen: schwebende Platte der Außentreppe, deren Oberkante der Empore am nächsten liegt
const PO = HAEUSER.koerper.filter(k => k.sonder === 'Kesselhaus' && k.rolle === 'treppe' && k.schwebend && Math.abs(k.oben - k.unten - SOLL.podest_hoehe) < .01).sort((a, b) => Math.abs(a.oben - yE) - Math.abs(b.oben - yE))[0];
const STUETZEN = HAEUSER.koerper.filter(k => k.sonder === 'Kesselhaus' && k.rolle === 'treppe' && !k.schwebend);
const py = PO.oben, PP = PO.p, pm = PP.reduce((s, p) => [s[0] + p[0] / PP.length, s[1] + p[1] / PP.length], [0, 0]);
const yGrund = Math.min(...STUETZEN.map(k => k.unten));
// T1
const T = R.oeffnungen.filter(o => /^tuer/.test(o.art) && Math.abs(o.y0 - yE) < .5);
{ const info = [`Podest ${py} (Empore ${yE}), Türen auf Emporenhöhe: ${T.length}`]; let ok = T.length === 1;
  if (ok) { const t = T[0], m = [(t.a[0] + t.b[0]) / 2, (t.a[1] + t.b[1]) / 2], br = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]), out = [m[0] + t.n[0] * .3, m[1] + t.n[1] * .3];
    info.push(`Tür ${t.id}: Breite ${br.toFixed(2)}, Höhe ${(t.y1 - t.y0).toFixed(2)}, Unterkante ${t.y0} – Empore ${yE}; 0,3 m davor ${imPoly(out[0], out[1], PP) ? 'auf' : 'nicht auf'} dem Podest`);
    ok = br >= SOLL.tuer_breite - 1e-6 && t.y1 - t.y0 >= SOLL.tuer_hoehe && Math.abs(t.y0 - yE) <= SOLL.tuer_y && imPoly(out[0], out[1], PP) && randAbst(m[0], m[1], PP) < SOLL.rand;
    // zweiter Prüfer N6a, Befund 1: die Tür führt in den Wohnbereich – 0,6 m hinter der Wand liegt die ganze Türbreite über dem Boden „[Wohnbereich]“
    const WB = R.boeden.find(b => b.name === '[Wohnbereich]'); let wb = 0; for (let k = 0; k <= 20; k++) { const x = t.a[0] + (t.b[0] - t.a[0]) * k / 20 - t.n[0] * (.6 + t.dicke), z = t.a[1] + (t.b[1] - t.a[1]) * k / 20 - t.n[1] * (.6 + t.dicke); if (WB && imPoly(x, z, WB.p)) wb++; }
    info.push(`hinter der Tür über dem Wohnbereich: ${wb} von 21 Punkten`); ok = ok && wb === 21;
    // Projektion auf die Wand: kein Fenster näher als 0,2 m und keine Überschneidung in der Höhe
    const u = [(t.b[0] - t.a[0]) / br, (t.b[1] - t.a[1]) / br], pr = p => (p[0] - t.a[0]) * u[0] + (p[1] - t.a[1]) * u[1];
    for (const f of R.oeffnungen.filter(o => o.art === 'fenster')) {
      const fa = Math.min(pr(f.a), pr(f.b)), fb = Math.max(pr(f.a), pr(f.b)), quer = Math.abs((f.a[0] - t.a[0]) * u[1] - (f.a[1] - t.a[1]) * u[0]);
      if (quer < .1 && fb > -SOLL.fenster_abstand && fa < br + SOLL.fenster_abstand && f.y0 < t.y1 && f.y1 > t.y0) { ok = false; info.push(`Fenster ${f.id} in oder zu nah an der Tür (${fa.toFixed(2)}–${fb.toFixed(2)} gegen 0–${br.toFixed(2)})`); } } }
  pruef(PRUEF[0], ok, info); }
// T2
{ const info = []; let n = 0, f = 0, drin = 0, unten = 0, seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const xs = PP.map(p => p[0]), zs = PP.map(p => p[1]);
  for (let k = 0; k < SOLL.zufall * 10 && n < SOLL.zufall; k++) { const x = Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + rnd() * (Math.max(...zs) - Math.min(...zs)); if (!imPoly(x, z, PP)) continue; n++;
    // an der Naht zur Schwelle (bis 1 cm, W38) trägt die höhere Schwelle – das ist die Regel der Nähte, kein Fehler
    const SW = R.boeden.find(b => b.name === '[Schwelle]'), anSW = SW && (imPoly(x, z, SW.p) || randAbst(x, z, SW.p) <= .0105);
    const g = W.boden(x, z, py); if (g === null || (Math.abs(g - py) > .01 && !(anSW && Math.abs(g - SW.y) < 1e-6))) { if (f++ < 5) info.push(`(${x.toFixed(2)} | ${z.toFixed(2)}): Boden ${g === null ? 'keiner' : g.toFixed(3)} statt ${py}`); }
    if (W.raumAn(x, z, py)) { if (drin++ < 3) info.push(`(${x.toFixed(2)} | ${z.toFixed(2)}): gilt als drinnen`); }
    const gu = W.boden(x, z, yGrund); if (gu !== null && gu > yGrund + 1) { if (unten++ < 3) info.push(`(${x.toFixed(2)} | ${z.toFixed(2)}): vom Boden ${yGrund} aus trägt ${gu}`); }
    // zweiter Prüfer N6a, Befund 4: von oben (oberes Podest 3 m darüber, und höher) trägt es auch nicht – sonst fiele, wer dort steht, aufs 6-m-Podest
    for (const dy of [3, 10]) { const go = W.boden(x, z, py + dy); if (go !== null && go < py + dy - 1.5) { if (unten++ < 3) info.push(`(${x.toFixed(2)} | ${z.toFixed(2)}): von ${(py + dy).toFixed(2)} aus trägt ${go}`); } } }
  info.unshift(`${n} Punkte auf dem Podest: ${f} ohne Boden auf ${py}, ${drin} drinnen, ${unten} tragen vom Boden aus`);
  pruef(PRUEF[1], n >= SOLL.zufall && !f && !drin && !unten, info); }
// T3 Gänger: Kollision und Boden des Kerns wie der Motor (Figur 0,38 m), Stufe höchstens 0,1 m
function gehe(a, b, y0, info) { let y = y0; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / SOLL.schritt);
  for (let k = 1; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n;
    if (W.blockiert(x, z, SOLL.figur, y)) { info.push(`gesperrt bei (${x.toFixed(2)} | ${z.toFixed(2)}, ${y.toFixed(2)})`); return null; }
    const g = W.boden(x, z, y); if (g === null || Math.abs(g - y) > SOLL.stufe) { info.push(`Boden bei (${x.toFixed(2)} | ${z.toFixed(2)}): ${g === null ? 'keiner' : g.toFixed(2)} statt ${y.toFixed(2)}`); return null; } y = g;
    W.schritt(1 / 30, { x, z, y, blick: 0, auto: false }); }
  return y; }
const TD = T[0];
{ const info = []; let ok = !!TD;
  if (ok) { const m = [(TD.a[0] + TD.b[0]) / 2, (TD.a[1] + TD.b[1]) / 2], n = TD.n, drinnen = [m[0] - n[0] * 1.5, m[1] - n[1] * 1.5], podest = [m[0] + n[0] * 1.25, m[1] + n[1] * 1.25];
    const ev = []; W.abonniere(e => ev.push(e.art + ':' + e.raum));
    W.schritt(0, { x: drinnen[0], z: drinnen[1], y: yE, blick: 0, auto: false }); W.schritt(0, { x: drinnen[0], z: drinnen[1], y: yE, blick: 0, auto: false });
    const z0 = W.zustand(); ev.length = 0; info.push(`Start drinnen: ${z0.raum} Ebene ${z0.ebene}`); ok = z0.raum === 'kesselhaus' && z0.ebene === 1 && W.boden(drinnen[0], drinnen[1], yE) !== null && Math.abs(W.boden(drinnen[0], drinnen[1], yE) - yE) < .01;
    // zweiter Prüfer N6a, Befund 6d: auch 5 cm links und rechts der Mitte durch (frei ist die Tür quer nur ±0,06 m: 1,3 − 2 × 0,58)
    const u = [(TD.b[0] - TD.a[0]) / Math.hypot(TD.b[0] - TD.a[0], TD.b[1] - TD.a[1]), (TD.b[1] - TD.a[1]) / Math.hypot(TD.b[0] - TD.a[0], TD.b[1] - TD.a[1])];
    for (const q of [-.05, .05]) { const W2 = IN.erstelle(JSON.parse(JSON.stringify(DATEN))), merk = W; const a_ = [drinnen[0] + u[0] * q, drinnen[1] + u[1] * q], b_ = [podest[0] + u[0] * q, podest[1] + u[1] * q];
      let y = yE; const L = Math.hypot(b_[0] - a_[0], b_[1] - a_[1]), nn = Math.ceil(L / SOLL.schritt);
      for (let k = 1; k <= nn && y !== null; k++) { const x = a_[0] + (b_[0] - a_[0]) * k / nn, z = a_[1] + (b_[1] - a_[1]) * k / nn; const g = W2.boden(x, z, y); if (W2.blockiert(x, z, SOLL.figur, y) || g === null || Math.abs(g - y) > SOLL.stufe) { info.push(`Versatz ${q} m: gesperrt oder Fall bei (${x.toFixed(2)} | ${z.toFixed(2)})`); y = null; ok = false; } else y = g; } }
    const y1 = ok ? gehe(drinnen, podest, yE, info) : null; W.schritt(1 / 30, { x: podest[0], z: podest[1], y: y1 || 0, blick: 0, auto: false });
    const z1 = W.zustand(); info.push(`auf dem Podest: ${z1.drinnen ? 'drinnen' : 'draußen'}, Höhe ${y1}`); ok = ok && y1 !== null && Math.abs(y1 - py) < .01 && !z1.drinnen;
    const y2 = ok ? gehe(podest, drinnen, y1, info) : null; W.schritt(1 / 30, { x: drinnen[0], z: drinnen[1], y: y2 || 0, blick: 0, auto: false });
    const z2 = W.zustand(); info.push(`zurück: ${z2.raum} Ebene ${z2.ebene}, Ereignisse ${ev.join(' ')}`); ok = ok && y2 !== null && Math.abs(y2 - yE) < .01 && z2.raum === 'kesselhaus' && z2.ebene === 1 && ev.join(' ') === 'verlassen:kesselhaus betreten:kesselhaus'; }
  pruef(PRUEF[2], ok, info); }
// T4
{ const info = []; let fall = 0, n = 0;
  // Lauf 4 (Gegenprobe „Kollision nur im Kasten des Umrisses“ blieb mit einem Startpunkt grün): Startpunkte über das ganze Podest (3 × 7), je 24 Richtungen
  const starts = []; for (let a = 1; a <= 7; a++) for (let b = 1; b <= 3; b++) { const u = a / 8, v = b / 4; starts.push([PP[0][0] + (PP[1][0] - PP[0][0]) * v + (PP[3][0] - PP[0][0]) * u, PP[0][1] + (PP[1][1] - PP[0][1]) * v + (PP[3][1] - PP[0][1]) * u]); }
  let st0 = 0; for (const S of starts) { if (W.blockiert(S[0], S[1], SOLL.figur, py)) continue; st0++;
  for (let i = 0; i < SOLL.richtungen; i++) { const w = 2 * Math.PI * i / SOLL.richtungen, d = [Math.cos(w), Math.sin(w)]; let y = py, x = S[0], z = S[1];
    for (let s = SOLL.schritt; s <= SOLL.weg_max; s += SOLL.schritt) { const nx = S[0] + d[0] * s, nz = S[1] + d[1] * s; if (W.blockiert(nx, nz, SOLL.figur, y)) break;
      const g = W.boden(nx, nz, y); if (g === null || g < y - SOLL.stufe) { fall++; info.push(`Richtung ${i * 360 / SOLL.richtungen}°: Fall bei (${nx.toFixed(2)} | ${nz.toFixed(2)}) auf ${g === null ? 'den Boden der Welt' : g.toFixed(2)}`); break; }
      y = g; x = nx; z = nz; if (s + SOLL.schritt > SOLL.weg_max) info.push(`Richtung ${i * 360 / SOLL.richtungen}°: nach ${SOLL.weg_max} m nicht gesperrt (${y.toFixed(2)})`); }
    n++; } }
  info.unshift(`${st0} Startpunkte frei, ${n} Strahlen, ${fall} Fälle`);
  // zweiter Prüfer N6a, Befund 6a: Geländer 1 m hoch (W50), auf dem Podest stehend, an jeder freien Kante
  const GL = R.koerper.filter(k => k.aussen && k.art === 'gelaender'); let gh = GL.length >= 3;
  for (const k of GL) if (Math.abs(k.y0 - py) > .01 || Math.abs(k.y1 - py - SOLL.gelaender) > .02) { gh = false; info.push(`Geländer ${k.y0}–${k.y1} statt ${py}–${(py + SOLL.gelaender).toFixed(2)}`); }
  info.push(`${GL.length} Geländerstücke, Höhe ${gh ? 'richtig' : 'falsch'}`);
  pruef(PRUEF[3], st0 >= 15 && n === st0 * SOLL.richtungen && !fall && gh, info); }
// T5
{ const info = []; const t = R.tueren.find(q => TD && q.id === TD.id); let ok = !!t && t.art === 'nahtlos';
  if (ok) { const ga = W.boden(t.aussen.x, t.aussen.z, py), gi = W.boden(t.innen.x, t.innen.z, yE);
    info.push(`aussen (${t.aussen.x} | ${t.aussen.z}, ${t.aussen.y}) Boden ${ga}; innen (${t.innen.x} | ${t.innen.z}, ${t.innen.y}) Boden ${gi}`);
    ok = imPoly(t.aussen.x, t.aussen.z, PP) && ga !== null && Math.abs(ga - py) < .01 && Math.abs(t.aussen.y - py) < .01 && !W.blockiert(t.aussen.x, t.aussen.z, SOLL.figur, py)
      && gi !== null && Math.abs(gi - yE) < .01 && Math.abs(t.innen.y - yE) < .01 && !!W.raumAn(t.innen.x, t.innen.z, yE) && !W.blockiert(t.innen.x, t.innen.z, SOLL.figur, yE);
    // zweiter Prüfer N6a, Befund 6b: Blick draußen von der Tür weg, drinnen in den Raum (Motor: Richtung (sin b, −cos b)); innen im Wohnbereich (Befund 1)
    const dir = b => [Math.sin(b), -Math.cos(b)], da = dir(t.aussen.blick), di = dir(t.innen.blick), WB = R.boeden.find(b => b.name === '[Wohnbereich]');
    info.push(`Blick draußen · n = ${(da[0] * t.n[0] + da[1] * t.n[1]).toFixed(2)}, drinnen · n = ${(di[0] * t.n[0] + di[1] * t.n[1]).toFixed(2)}`);
    ok = ok && da[0] * t.n[0] + da[1] * t.n[1] > .9 && di[0] * t.n[0] + di[1] * t.n[1] < -.9 && !!WB && imPoly(t.innen.x, t.innen.z, WB.p); }
  else info.push('keine nahtlose Tür mit der Id der Öffnung');
  pruef(PRUEF[4], ok, info); }
// T6
{ const o = DATEN.orte.filter(q => q.n.startsWith(SOLL.sprung_name)); const info = [`${o.length} Sprungpunkte`]; let ok = o.length >= 1;
  for (const q of o) { const auf = imPoly(q.x, q.z, PP); info.push(`${q.n}: (${q.x} | ${q.z}) ${auf ? 'auf' : 'nicht auf'} dem Podest, Höhe ${q.ebene_y}`); const d = [Math.sin(q.blick), -Math.cos(q.blick)], zt = TD ? d[0] * -TD.n[0] + d[1] * -TD.n[1] : 0; info.push(`Blick zur Tür ${zt.toFixed(2)}`);
    ok = ok && auf && Math.abs(q.ebene_y - py) < .01 && !W.blockiert(q.x, q.z, SOLL.figur, py) && zt > .9; }
  pruef(PRUEF[5], ok, info); }
// T7
{ const info = []; let n = 0, s = 0;
  // Lauf 4 (Gegenprobe „Geländer bis zum Boden“ blieb grün): Raster bis 2 cm an den Rand des Podests
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 10; j++) { const a = .01 + .98 * i / 20, b = .01 + .98 * j / 10, x = PP[0][0] + (PP[1][0] - PP[0][0]) * b + (PP[3][0] - PP[0][0]) * a, z = PP[0][1] + (PP[1][1] - PP[0][1]) * b + (PP[3][1] - PP[0][1]) * a;
    if (STUETZEN.some(k => randAbst(x, z, k.p) < SOLL.figur + .3 || imPoly(x, z, k.p)) || randAbst(x, z, R.umriss) < SOLL.figur + .3) continue; n++; if (W.blockiert(x, z, SOLL.figur, yGrund)) { if (s++ < 4) info.push(`(${x.toFixed(2)} | ${z.toFixed(2)}) am Boden gesperrt`); } }
  info.unshift(`${n} Punkte unter dem Podest, ${s} gesperrt`); pruef(PRUEF[6], n >= 100 && !s, info); }
ende();
