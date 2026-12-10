// THE BLOCK – Prüfung HF1/HF2a/HF3 des Fassadensystems, EG Typ A (Bauzettel bauzettel-fassade-mh.md; Lauf H 24, 10.12.2026). Geschrieben VOR dem Planer.
// Prüft den künftigen Planer src/k3/fassade_plan.js (FassadePlan.plane(soll, tabelle, ladenArt) → { fronten, haustueren }) gegen Quellen, die NICHT aus dem Planer kommen (LH44):
//   Tabelle daten/haustypen.json, Teile-Maße art/spiel/fassade/teile.json (gemessen an den gezeichneten Teilen, gibt es noch nicht), Durchgänge des Erzeugers src/k3/innen_gen.js,
//   Achsen und Läden aus art/karte3/h-innen/soll.json und art/karte3/wirtschaft.json.
// Form eines Teils: { achse: <Index in W.achsen>, art: 'schau'|'tuer'|'haustuer', key, loch: { u0, u1, y0, y1 } } – u in m längs der Wand ab Wandpunkt P[W.i], y in m über dem Fuß des Hauses (h.z).
// Front: { laden, haus, wand (W.i), achsen: [Indizes], band: { u0, u1 } | null, teile: [...] }; haustueren: [{ haus, wand, teil }].
//  HF1a Loch = gezeichnetes Glasfeld (Teile-Maße, Teil auf die Achse gezogen, Ränder fest – 9 Felder) – je Kante ≤ 2 cm
//  HF1b Loch = Durchgang: jede Tür (Laden, Haus) hat im Erzeuger eine Öffnung art 'tuer' an derselben Stelle (Mitte ±2 cm, Breite ±2 cm, Oberkante ±2 cm)
//  HF1c Loch = Tabelle: Schaufenster Sockel..Kämpfer, Glasbreite = Achse − Pfeiler − 2·Rahmen; Ladentür 1,0 × 2,2; Haustür 1,3 × 2,3 (EG 3,6: Regel der Tabelle) – ±2 cm
//  HF2a Band (Markise/Schild) je Front genau über der ganzen Ladenzone (äußere Achsränder ±2 cm)
//  HF3  Ladenzone: zusammenhängend auf einer Wand, enthält die eigene Ladentür (L), nie T/H/fremdes L, keine Überlappung mit anderen Läden, Achsenzahl im Bereich der Ladenart;
//       weniger als das Höchstmaß nur, wenn keine freie F/S-Achse mehr anschließt (sonst „zu schmal“)
//  Jeder Laden in Typ A mit Ladentür-Achse muss eine Front haben, jede T-Achse eine Haustür; fehlt sie, rot in allen Regeln, die sie hätten prüfen sollen (LH40: nicht geprüft = rot).
//  Nicht geprüft (offen): Mindestmaß der Ladenart (Tabelle: „so breit wie da ist“), Seitenfelder neben der Ladentür, Rollgitter, Bild in der Welt (HF2 Pixel, HF5 Bildrunde), Innen hinter der Front (HF4).
// Aufruf: node test/k3-fassade.cjs [--heute] [--muster [mut]] [--gegenprobe] [--max N]
//   --heute: Ausgangswert – heutiger Stand (S+L aus dem Raster, Löcher des Erzeugers, gemaltes Fenster aus fensterbild.json, Bild = Achse × EG-Höhe; Annahme an L145 geprüft ±6 cm)
//   --muster: Prüfmittel test/lib/hf-muster.cjs (nur, damit die Gegenproben einen grünen Bezug haben); --gegenprobe: Mutationen des Musters, je Regel rot
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), J = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const S = J('art/karte3/h-innen/soll.json'), TAB = J('daten/haustypen.json'), WI = J('art/karte3/wirtschaft.json');
const ART = {}; for (const l of WI.laeden) ART[l.id] = l.art;
const A = TAB.typen.A, TYPA = new Set(A.bauarten), TOL = 0.02;
const HA = S.haeuser.filter(h => TYPA.has(h.art));

// Wandgeometrie: Richtung aus dem Polygon, u einer Achse längs der Wand
function wand(h, W) { const P = h.p, a = P[W.i], b = P[(W.i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { a, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L }; }
const uVon = (w, c) => (c[0] - w.a[0]) * w.d[0] + (c[1] - w.a[1]) * w.d[1];
const kante = (w, a) => { const u = uVon(w, a.c); return [u - a.b / 2, u + a.b / 2]; };
function hoehen(h) { const k = String(Math.abs(h.eg - 3.6) < 0.05 ? 3.6 : 4.2), x = A.eg.hoehen[k]; return k === '4.2' && Math.abs(h.eg - 4.2) > 0.05 ? null : x; }

// Soll der Läden: Typ A, Ladentür-Achse L dem Laden zugeordnet (nächste Ladentür wie innen_gen)
function sollLaeden() { const out = [];
  for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r !== 'L') return; let bl = null, bd = a.b / 2 + 0.6;
    for (const l of h.laeden || []) { if (!l.tuer) continue; const dd = Math.hypot(l.tuer[0] - a.c[0], l.tuer[1] - a.c[1]); if (dd < bd) { bd = dd; bl = l.id; } }
    out.push({ h, W, i, laden: bl }); });
  return out; }

function erzeuger() { try { const m = require(path.join(ROOT, 'src/k3/innen_gen.js')); return (m.InnenGen || m).erstelle(S, ''); } catch (e) { return null; } }
function teileMasse() { const p = path.join(ROOT, 'art/spiel/fassade/teile.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; }

// Glasfeld des Bildes in m (9 Felder: Ränder fest in m, Mitte gezogen): teile[key] = { glas_m: { links, rechts, unten, oben } } – links/rechts Abstand vom Teilrand, unten/oben über Fuß
//   Türen: glas_m = { breite, unten, oben } – Teil fester Breite, mittig an der Stelle t.mitte, die der Planer für Bild und Loch gemeinsam setzt
function bildGlas(T, key, a0, a1, t0) { const t = T && T[key]; if (!t || !t.glas_m) return null; const g = t.glas_m;
  if (g.breite != null) { if (t0.mitte == null) return null; return { u0: t0.mitte - g.breite / 2, u1: t0.mitte + g.breite / 2, y0: g.unten, y1: g.oben }; }
  return { u0: a0 + g.links, u1: a1 - g.rechts, y0: g.unten, y1: g.oben }; }

function pruefe(plan, T, Gen, opt) {
  const E = { HF1a: [], HF1b: [], HF1c: [], HF2a: [], HF3: [] }, add = (r, t) => E[r].push(t), soll = sollLaeden();
  const fronten = (plan && plan.fronten) || [], byLaden = {}; for (const f of fronten) (byLaden[f.laden] = byLaden[f.laden] || []).push(f);
  const belegt = {};   // haus|wand|achse → laden
  for (const s of soll) { const id = s.laden || ('?' + s.h.nr + '/' + s.i), F = (byLaden[s.laden] || []).find(f => f.haus === s.h.nr && f.wand === s.W.i);
    if (!F) { for (const r of ['HF1a', 'HF1b', 'HF1c', 'HF2a', 'HF3']) add(r, id + ' (' + s.h.nr + ') keine Front – nicht geprüft'); continue; }
    const h = s.h, W = s.W, w = wand(h, W), ax = [...F.achsen].sort((x, y) => x - y), H = hoehen(h);
    // HF3
    if (!ax.includes(s.i)) add('HF3', id + ' eigene Ladentür nicht in der Zone');
    for (let k = 1; k < ax.length; k++) if (ax[k] !== ax[k - 1] + 1) add('HF3', id + ' Zone nicht zusammenhängend ' + ax.join(','));
    for (const i of ax) { const a = W.achsen[i]; if (!a) { add('HF3', id + ' Achse ' + i + ' fehlt'); continue; }
      if (a.r === 'T' || a.r === 'H' || a.r === 'E' || a.r === 'W' || a.r === 'B' || (a.r === 'L' && i !== s.i)) add('HF3', id + ' Zone über ' + a.r + ' (Achse ' + i + ')');
      const k = h.nr + '|' + W.i + '|' + i; if (belegt[k] && belegt[k] !== id) add('HF3', id + ' überlappt ' + belegt[k]); belegt[k] = id; }
    const ber = A.ladenzone.achsen_je_art[ART[s.laden]] || A.ladenzone.achsen_je_art.standard, n = ax.length;
    if (n > ber[1]) add('HF3', id + ' ' + ART[s.laden] + ' ' + n + ' Achsen > ' + ber[1]);
    if (n < ber[1]) { const frei = j => { const a = W.achsen[j]; return a && (a.r === 'F' || a.r === 'S') && !fronten.some(f => f !== F && f.haus === h.nr && f.wand === W.i && f.achsen.includes(j)); };
      if (frei(ax[0] - 1) || frei(ax[n - 1] + 1)) add('HF3', id + ' ' + ART[s.laden] + ' ' + n + ' Achsen, zu schmal (frei daneben, Höchstmaß ' + ber[1] + ')'); }
    // HF2a
    const u0 = kante(w, W.achsen[ax[0]] || W.achsen[s.i])[0], u1 = kante(w, W.achsen[ax[n - 1]] || W.achsen[s.i])[1];
    if (!F.band) add('HF2a', id + ' kein durchgehendes Band');
    else if (Math.abs(F.band.u0 - u0) > TOL || Math.abs(F.band.u1 - u1) > TOL) add('HF2a', id + ' Band ' + F.band.u0.toFixed(2) + '–' + F.band.u1.toFixed(2) + ' statt ' + u0.toFixed(2) + '–' + u1.toFixed(2));
    // HF1 je Teil
    for (const i of ax) { const tl = (F.teile || []).filter(t => t.achse === i), a = W.achsen[i]; if (!a) continue; const [a0, a1] = kante(w, a);
      if (!tl.length) { for (const r of ['HF1a', 'HF1c']) add(r, id + ' Achse ' + i + ' ohne Teil'); continue; }
      if (W.achsen[i].r === 'L' && !tl.some(t => t.art === 'tuer')) add('HF1b', id + ' Ladentür-Achse ohne Tür-Teil');
      for (const t of tl) pruefeTeil(t, id + ' A' + i, h, W, w, a0, a1, H, T, Gen, add); } }
  for (const ht of (plan && plan.haustueren) || []) { const h = HA.find(x => x.nr === ht.haus), W = h && h.waende.find(x => x.i === ht.wand); if (!W) continue; const w = wand(h, W), a = W.achsen[ht.teil.achse];
    const [a0, a1] = kante(w, a); pruefeTeil(ht.teil, 'Haus ' + h.nr + ' T' + ht.teil.achse, h, W, w, a0, a1, hoehen(h), T, Gen, add); }
  // jede T-Achse in Typ A braucht eine Haustür im Plan (sonst nicht geprüft)
  const ht = new Set(((plan && plan.haustueren) || []).map(x => x.haus + '|' + x.wand + '|' + x.teil.achse));
  let tFehlt = 0; for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r === 'T' && !ht.has(h.nr + '|' + W.i + '|' + i)) tFehlt++; });
  if (tFehlt) for (const r of ['HF1a', 'HF1b', 'HF1c']) add(r, tFehlt + ' Haustür-Achsen ohne Haustür im Plan – nicht geprüft');
  return { E, n_laeden: soll.length };
}

function pruefeTeil(t, id, h, W, w, a0, a1, H, T, Gen, add) {
  const L = t.loch; if (!L) { add('HF1a', id + ' ' + t.art + ' ohne Loch'); return; }
  // HF1a gegen das Bild
  const g = t.bild_heute || bildGlas(T, t.key, a0, a1, t);
  if (!g) add('HF1a', id + ' ' + t.art + ' Teil ' + t.key + ' ohne gemessenes Glasfeld');
  else { const d = Math.max(Math.abs(g.u0 - L.u0), Math.abs(g.u1 - L.u1), Math.abs(g.y0 - L.y0), Math.abs(g.y1 - L.y1)); if (d > TOL) add('HF1a', id + ' ' + t.art + ' Loch ' + f2(L) + ' Bild ' + f2(g) + ' (' + d.toFixed(2) + ' m)'); }
  // HF1c gegen die Tabelle
  if (!H) add('HF1c', id + ' EG ' + h.eg + ' m nicht in der Tabelle');
  else { const E = A.eg, soll = t.art === 'schau' ? { b: (a1 - a0) - E.pfeiler.breite - 2 * E.rahmen.breite, y0: H.sockel, y1: H.kaempfer_unten }
      : t.art === 'tuer' ? { b: E.ladentuer.breite, y0: 0, y1: E.ladentuer.hoehe } : { b: E.haustuer.breite, y0: 0, y1: E.haustuer.hoehe };
    const b = L.u1 - L.u0; if (Math.abs(b - soll.b) > TOL || Math.abs(L.y0 - soll.y0) > TOL || Math.abs(L.y1 - soll.y1) > TOL) add('HF1c', id + ' ' + t.art + ' ' + b.toFixed(2) + ' × ' + L.y0.toFixed(2) + '–' + L.y1.toFixed(2) + ' statt ' + soll.b.toFixed(2) + ' × ' + soll.y0.toFixed(2) + '–' + soll.y1.toFixed(2));
    if (L.u0 < a0 - TOL || L.u1 > a1 + TOL) add('HF1c', id + ' ' + t.art + ' Loch ragt aus der Achse'); }
  // HF1b Tür = Durchgang des Erzeugers
  if (t.art === 'tuer' || t.art === 'haustuer') { if (!Gen) { add('HF1b', id + ' Erzeuger fehlt'); return; }
    const Hk = Gen.haus(h.nr), O = (Hk && Hk.oeffnungen || []).filter(o => o.art === 'tuer' && o.i === W.i), um = (L.u0 + L.u1) / 2;
    const o = O.map(o => ({ o, u: uVon(w, o.c) })).sort((x, y) => Math.abs(x.u - um) - Math.abs(y.u - um))[0];
    if (!o || Math.abs(o.u - um) > 0.6) add('HF1b', id + ' ' + t.art + ' kein Durchgang an der Tür');
    else { const dy1 = Math.abs((o.o.y1 - h.z) - L.y1); if (Math.abs(o.u - um) > TOL || Math.abs(o.o.b - (L.u1 - L.u0)) > TOL || dy1 > TOL) add('HF1b', id + ' ' + t.art + ' Durchgang Mitte ' + (o.u - um).toFixed(2) + ', Breite ' + o.o.b.toFixed(2) + ' statt ' + (L.u1 - L.u0).toFixed(2) + ', Oberkante ' + (o.o.y1 - h.z).toFixed(2) + ' statt ' + L.y1.toFixed(2)); } }
}
const f2 = g => g.u0.toFixed(2) + '–' + g.u1.toFixed(2) + '/' + g.y0.toFixed(2) + '–' + g.y1.toFixed(2);

// Ausgangswert: heutiger Stand als Plan
function heute(Gen) { const FB = J('art/karte3/h-innen/fensterbild.json').bild, fronten = [], haustueren = [];
  const loch = (h, W, w, a, art) => { const Hk = Gen && Gen.haus(h.nr); const o = Hk && (Hk.oeffnungen || []).filter(o => o.i === W.i && Math.hypot(o.c[0] - a.c[0], o.c[1] - a.c[1]) < 0.05 && (o.art === (art === 'schau' ? 'fenster' : 'tuer')) && Math.abs(o.y0 - h.z) < (art === 'schau' ? 9 : 0.3))[0];
    if (!o) return null; const u = uVon(w, o.c); return { u0: u - o.b / 2, u1: u + o.b / 2, y0: o.y0 - h.z, y1: o.y1 - h.z }; };
  const bild = (h, a, a0, a1) => { const T = FB[a.key]; if (!T) return null; return { u0: a0 + T[0] * (a1 - a0), u1: a0 + T[1] * (a1 - a0), y0: h.eg * (1 - T[3]), y1: h.eg * (1 - T[2]) }; };   // Annahme: Bild = Achse × EG (L145 ±6 cm)
  for (const s of sollLaeden()) { const { h, W, i } = s, w = wand(h, W), ax = [i]; if (W.achsen[i - 1] && W.achsen[i - 1].r === 'S') ax.unshift(i - 1); if (W.achsen[i + 1] && W.achsen[i + 1].r === 'S') ax.push(i + 1);
    const teile = ax.map(j => { const a = W.achsen[j], [a0, a1] = kante(w, a), art = a.r === 'S' ? 'schau' : 'tuer'; return { achse: j, art, key: a.key, loch: loch(h, W, w, a, art), bild_heute: bild(h, a, a0, a1) }; });
    fronten.push({ laden: s.laden, haus: h.nr, wand: W.i, achsen: ax, band: null, teile }); }
  for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r !== 'T') return; const w = wand(h, W), [a0, a1] = kante(w, a);
    haustueren.push({ haus: h.nr, wand: W.i, teil: { achse: i, art: 'haustuer', key: a.key, loch: loch(h, W, w, a, 'haustuer'), bild_heute: bild(h, a, a0, a1) } }); });
  return { fronten, haustueren }; }

function bericht(titel, r) { const z = Object.entries(r.E).map(([k, v]) => k + ' ' + (v.length ? v.length + ' rot' : 'grün')); console.log(titel + ' (' + r.n_laeden + ' Ladentüren in Typ A): ' + z.join(' · '));
  const max = +arg('--max', 4); for (const [k, v] of Object.entries(r.E)) for (const t of v.slice(0, max)) console.log('  ' + k + ' ' + t); return Object.values(r.E).every(v => !v.length); }

const Gen = erzeuger(); if (!Gen) console.log('ERZEUGER FEHLT (src/k3/innen_gen.js) – HF1b rot');
if (process.argv.includes('--heute')) { const ok = bericht('AUSGANGSWERT heute', pruefe(heute(Gen), null, Gen)); process.exit(ok ? 0 : 1); }
if (process.argv.includes('--muster') || process.argv.includes('--gegenprobe')) {
  const M = require('./lib/hf-muster.cjs'), T = M.teile(TAB), lauf = m => { const P = M.plane(S, TAB, ART, m), Tm = m === 'bildversatz' ? JSON.parse(JSON.stringify(T)) : T;
    if (m === 'bildversatz') for (const k in Tm) if (Tm[k].glas_m.links != null) { Tm[k].glas_m.links += 0.1; Tm[k].glas_m.rechts -= 0.1; }
    return pruefe(P, Tm, P.gen); };
  const r0 = lauf(''); const ok0 = bericht('Muster ohne Mutation (Prüfmittel, Muster-Erzeuger)', r0);
  if (!process.argv.includes('--gegenprobe')) process.exit(ok0 ? 0 : 1);
  let rot = 0; const MUT = M.MUT; for (const [m, regel] of Object.entries(MUT)) { const r = lauf(m); const s = r.E[regel].length > 0; if (s) rot++;
    console.log('Gegenprobe ' + m + ' → ' + regel + ' ' + (s ? 'rot (' + r.E[regel].length + ')' : 'GRÜN – Prüfung sieht es nicht')); }
  console.log('Gegenproben: ' + rot + ' von ' + Object.keys(MUT).length + ' rot'); process.exit(ok0 && rot === Object.keys(MUT).length ? 0 : 1); }
let K = null; try { const m = require(path.join(ROOT, 'src/k3/fassade_plan.js')); K = m.FassadePlan || m; } catch (e) { console.log('PLANER FEHLT (src/k3/fassade_plan.js)'); }
if (process.argv.includes('--gegenprobe-planer')) {   // Mutationen am Ergebnis des echten Planers (HF1c, HF2a, HF3 müssen dort grün sein und je Mutation rot werden)
  const MUTP = { bandimfeld: 'HF2a', ueberhaustuer: 'HF3', zuschmal: 'HF3', achse: 'HF1c' }, r0 = pruefe(K.plane(S, TAB, ART), null, Gen);
  const kon = !r0.E.HF1c.length && !r0.E.HF2a.length && !r0.E.HF3.length; console.log('Planer ohne Mutation: HF1c/HF2a/HF3 ' + (kon ? 'grün' : 'NICHT grün')); let rot = 0;
  for (const [m, regel] of Object.entries(MUTP)) { const P = K.plane(S, TAB, ART);
    for (const f of P.fronten) { const h = HA.find(x => x.nr === f.haus), W = h.waende.find(x => x.i === f.wand), ti = f.teile.find(t => t.art === 'tuer');
      if (m === 'bandimfeld' && ti) { const w = wand(h, W), [a0, a1] = kante(w, W.achsen[ti.achse]); f.band = { u0: a0, u1: a1 }; }
      if (m === 'ueberhaustuer') { const j = W.achsen.findIndex(a => a.r === 'T'); if (j >= 0 && !f.achsen.includes(j)) { f.achsen.push(j); } }
      if (m === 'zuschmal' && ti) { f.achsen = [ti.achse]; f.teile = [ti]; }
      if (m === 'achse') for (const t of f.teile) if (t.art === 'schau') { t.loch.y0 = W.achsen[t.achse].so; } }
    const r = pruefe(P, null, Gen), sl = r.E[regel].length > 0; if (sl) rot++; console.log('Gegenprobe Planer ' + m + ' → ' + regel + ' ' + (sl ? 'rot (' + r.E[regel].length + ')' : 'GRÜN – Prüfung sieht es nicht')); }
  console.log('Gegenproben Planer: ' + rot + ' von ' + Object.keys(MUTP).length + ' rot'); process.exit(kon && rot === Object.keys(MUTP).length ? 0 : 1); }
const T = teileMasse(); if (!T) console.log('TEILE-MASSE FEHLEN (art/spiel/fassade/teile.json – erst nach den gezeichneten Teilen) – HF1a rot');
const ok = bericht('Planer', pruefe(K ? K.plane(S, TAB, ART, '', Gen) : null, T, Gen)); console.log(ok ? 'ALLES GRÜN' : 'NICHT GRÜN'); process.exit(ok ? 0 : 1);
