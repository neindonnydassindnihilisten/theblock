// THE BLOCK – Prüfung HF1/HF2a/HF3 des Fassadensystems, EG Typ A (Bauzettel bauzettel-fassade-mh.md; Lauf H 24, 10.12.2026). Geschrieben VOR dem Planer.
// Prüft den künftigen Planer src/k3/fassade_plan.js (FassadePlan.plane(soll, tabelle, ladenArt) → { fronten, haustueren }) gegen Quellen, die NICHT aus dem Planer kommen (LH44):
//   Tabelle daten/haustypen.json, Teile-Maße art/spiel/fassade/teile.json (gemessen an den gezeichneten Teilen, gibt es noch nicht), Durchgänge des Erzeugers src/k3/innen_gen.js,
//   Achsen und Läden aus art/karte3/h-innen/soll.json und art/karte3/wirtschaft.json.
// Form eines Teils: { achse: <Index in W.achsen>, art: 'schau'|'tuer'|'haustuer', key, loch: { u0, u1, y0, y1 } } – u in m längs der Wand ab Wandpunkt P[W.i], y in m über dem Fuß des Hauses (h.z).
// Front: { laden, haus, wand (W.i), achsen: [Indizes], band: { u0, u1 } | null, teile: [...] }; haustueren: [{ haus, wand, teil }].
//  HF1a Loch = gezeichnetes Glasfeld (Teile-Maße, Teil auf die Achse gezogen, Ränder fest – 9 Felder) – je Kante ≤ 2 cm
//  HF1b Loch = Durchgang: jede Tür (Laden, Haus) hat im Erzeuger eine Öffnung art 'tuer' an derselben Stelle (Mitte ±2 cm, Breite ±2 cm, Oberkante ±2 cm)
//  HF1c Loch = Tabelle: Schaufenster Sockel..Kämpfer, Glasbreite = Achse − Pfeiler − 2·Rahmen; Ladentür 1,0 × 2,2; Haustür 1,3 × 2,3 (EG 3,6: Regel der Tabelle) – ±2 cm
//  HF1q Grenzen aus den Quellen, fest im Test (QG, nicht aus der Tabelle): Sockel, Glas, Ladentür, Schild, Pfeiler, ganzer Pfeiler am Wandende; Haustür ohne Vorbild = rot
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
// Grenzen aus den Quellen (art/vorbilder/fassade-1210/QUELLEN.md), hier fest abgeschrieben – NICHT aus der Tabelle (zweiter Prüfer, Befund 14): HF1q
const QG = { sockel: [0.5, 9], glas_b: [1.6, 3.4], glas_h: [2.6, 3.6], tuer_b: [0.8, 1.3], tuer_h: [2.1, 2.9], schild_h: [0.45, 0.6], pfeiler: [0.49, 0.7], markise_frei: 2.5 };

// Wandgeometrie: Richtung aus dem Polygon, u einer Achse längs der Wand
function wand(h, W) { const P = h.p, a = P[W.i], b = P[(W.i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { a, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L }; }
const uVon = (w, c) => (c[0] - w.a[0]) * w.d[0] + (c[1] - w.a[1]) * w.d[1];
const kante = (w, a) => { const u = uVon(w, a.c); return [u - a.b / 2, u + a.b / 2]; };
function hoehen(h) { const k = String(Math.abs(h.eg - 3.6) < 0.05 ? 3.6 : 4.2), x = A.eg.hoehen[k]; return k === '4.2' && Math.abs(h.eg - 4.2) > 0.05 ? null : x; }

// Soll der Läden: Typ A, Ladentür-Achse L dem Laden zugeordnet (nächste Ladentür wie innen_gen)
function sollLaeden() { const out = [];   // Fassung 2 (nach dem zweiten Prüfer, Befund 16): Zuordnung über die Ladentüren der Karte (soll.tueren), nicht über die Formel des Planers
  for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r !== 'L') return; const ids = new Set((h.laeden || []).map(l => l.id)); let bl = null, bd = 1e9;
    const quelle = S.tueren.filter(t => ids.has(t[2])).concat((h.laeden || []).filter(l => l.tuer && !S.tueren.some(t => t[2] === l.id)).map(l => [l.tuer[0], l.tuer[1], l.id]));   // L103 fehlt in soll.tueren → Tür des Hauses
    for (const t of quelle) { const dd = Math.hypot(t[0] - a.c[0], t[1] - a.c[1]); if (dd < bd) { bd = dd; bl = t[2]; } }
    out.push({ h, W, i, laden: bd <= a.b / 2 + 0.6 ? bl : null }); });
  return out; }
function erzeuger(mitPlan, mut) { try { const m = require(path.join(ROOT, arg('--erzeuger', 'src/k3/innen_gen.js'))); const S2 = mitPlan ? Object.assign({}, S, { fassadeTab: TAB, ladenArt: ART }) : S; return (m.InnenGen || m).erstelle(S2, mut || ''); } catch (e) { console.log('Erzeuger: ' + e.message); return null; } }   // Lauf H 25: mitPlan = wie im Spiel mit MH_HF=1 (S.fassadeTab); --ohne-plan: Erzeuger wie ohne Schalter (Ausgangswert HF1b/HF4)
function teileMasse() { const p = path.resolve(ROOT, arg('--teile', 'art/spiel/fassade/teile.json')); /* Lauf H 26: --teile <datei> für Gegenproben des Bausatzes */ return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; }

// Glasfeld des Bildes in m (9 Felder: Ränder fest in m, Mitte gezogen): teile[key] = { glas_m: { links, rechts, unten, oben } } – links/rechts Abstand vom Teilrand, unten/oben über Fuß
//   Türen: glas_m = { breite, unten, oben } – Teil fester Breite, mittig an der Stelle t.mitte, die der Planer für Bild und Loch gemeinsam setzt
function bildGlas(T, key, a0, a1, t0) { const t = T && T[key]; if (!t || !t.glas_m) return null; const g = t.glas_m;
  if (g.breite != null) { if (t0.mitte == null) return null; const v = t.mitte_versatz_m || 0; return { u0: t0.mitte + v - g.breite / 2, u1: t0.mitte + v + g.breite / 2, y0: g.unten, y1: g.oben }; }   /* Lauf H 26: gemessener Versatz der Öffnung gegen die Bildmitte zählt mit */
  return { u0: a0 + g.links, u1: a1 - g.rechts, y0: g.unten, y1: g.oben }; }

function pruefe(plan, T, Gen, opt) {
  const E = { HF1a: [], HF1b: [], HF1c: [], HF1q: [], HF2a: [], HF3: [] }, add = (r, t) => E[r].push(t), soll = sollLaeden(), unter = [];
  const fronten = (plan && plan.fronten) || [], byLaden = {}; for (const f of fronten) (byLaden[f.laden] = byLaden[f.laden] || []).push(f);
  const belegt = {};   // haus|wand|achse → laden
  for (const s of soll) { const id = s.laden || ('?' + s.h.nr + '/' + s.i), F = (byLaden[s.laden] || []).find(f => f.haus === s.h.nr && f.wand === s.W.i);
    if (!F) { for (const r of ['HF1a', 'HF1b', 'HF1c', 'HF2a', 'HF3']) add(r, id + ' (' + s.h.nr + ') keine Front – nicht geprüft'); continue; }
    const h = s.h, W = s.W, w = wand(h, W), ax = [...F.achsen].sort((x, y) => x - y), H = hoehen(h);
    // HF3
    if (!ax.includes(s.i)) add('HF3', id + ' eigene Ladentür nicht in der Zone');
    for (let k = 1; k < ax.length; k++) if (ax[k] !== ax[k - 1] + 1) add('HF3', id + ' Zone nicht zusammenhängend ' + ax.join(','));
    for (const i of ax) { const a = W.achsen[i]; if (!a) { add('HF3', id + ' Achse ' + i + ' fehlt'); continue; }
      if (!(a.r === 'F' || a.r === 'S' || (a.r === 'L' && i === s.i))) add('HF3', id + ' Zone über ' + a.r + ' (Achse ' + i + ')');   // Fassung 2: nur F, S und die eigene L (Befund 20)
      const k = h.nr + '|' + W.i + '|' + i; if (belegt[k] && belegt[k] !== id) add('HF3', id + ' überlappt ' + belegt[k]); belegt[k] = id; }
    const ber = A.ladenzone.achsen_je_art[ART[s.laden]] || A.ladenzone.achsen_je_art.standard, n = ax.length;
    if (n < ber[0]) unter.push(id + ' ' + ART[s.laden] + ' ' + n + '/' + ber[0]);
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
  // jede Front des Plans muss genau einem Soll-Laden auf seiner Wand entsprechen (Befund 17); Achsen je Laden über alle Fronten
  const sollK = new Set(soll.map(x => x.laden + '|' + x.h.nr + '|' + x.W.i)), gesehen = new Set();
  for (const f of fronten) { const k = f.laden + '|' + f.haus + '|' + f.wand; if (!sollK.has(k)) add('HF3', 'Front ' + k + ' ohne Laden im Soll'); else if (gesehen.has(k)) add('HF3', 'Front ' + k + ' doppelt'); gesehen.add(k);
    for (const t of f.teile || []) if (!f.achsen.includes(t.achse)) add('HF3', 'Front ' + k + ' Teil außerhalb der Zone (Achse ' + t.achse + ')'); }
  const jeLaden = {}; for (const f of fronten) jeLaden[f.laden] = (jeLaden[f.laden] || 0) + f.achsen.length;
  for (const [id, n] of Object.entries(jeLaden)) { const b = A.ladenzone.achsen_je_art[ART[id]] || A.ladenzone.achsen_je_art.standard; if (n > b[1]) add('HF3', id + ' zusammen ' + n + ' Achsen > ' + b[1]); }
  for (const ht of (plan && plan.haustueren) || []) { const h = HA.find(x => x.nr === ht.haus), W = h && h.waende.find(x => x.i === ht.wand); if (!W) continue; const w = wand(h, W), a = W.achsen[ht.teil.achse];
    const [a0, a1] = kante(w, a); pruefeTeil(ht.teil, 'Haus ' + h.nr + ' T' + ht.teil.achse, h, W, w, a0, a1, hoehen(h), T, Gen, add); }
  // jede T-Achse in Typ A braucht eine Haustür im Plan (sonst nicht geprüft)
  const ht = new Set(((plan && plan.haustueren) || []).map(x => x.haus + '|' + x.wand + '|' + x.teil.achse));
  let tFehlt = 0; for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r === 'T' && !ht.has(h.nr + '|' + W.i + '|' + i)) tFehlt++; });
  if (tFehlt) for (const r of ['HF1a', 'HF1b', 'HF1c']) add(r, tFehlt + ' Haustür-Achsen ohne Haustür im Plan – nicht geprüft');
  // HF1q Tabellenwerte ohne Teil-Bezug gegen die Quellen
  for (const [k, H] of Object.entries(A.eg.hoehen)) { if (!/^\d/.test(k)) continue; const sh = H.schild_oben - H.schild_unten;
    if (sh < QG.schild_h[0] - TOL || sh > QG.schild_h[1] + TOL) add('HF1q', 'EG ' + k + ' Schild ' + sh.toFixed(2) + ' m außerhalb ' + QG.schild_h); }
  if (A.eg.pfeiler.breite < QG.pfeiler[0] || A.eg.pfeiler.breite > QG.pfeiler[1]) add('HF1q', 'Pfeiler ' + A.eg.pfeiler.breite + ' außerhalb ' + QG.pfeiler);
  if (((plan && plan.haustueren) || []).length) add('HF1q', 'Haustür ' + A.eg.haustuer.breite + ' × ' + A.eg.haustuer.hoehe + ' m: kein Vorbild in QUELLEN.md (Frage an den Projektinhaber)');
  return { E, n_laeden: soll.length, unter };
}

function pruefeTeil(t, id, h, W, w, a0, a1, H, T, Gen, add) {
  const L = t.loch; if (!L) { add('HF1a', id + ' ' + t.art + ' ohne Loch'); return; }
  // HF1a gegen das Bild
  const g = t.bild_heute || bildGlas(T, t.key, a0, a1, t);
  if (!g) add('HF1a', id + ' ' + t.art + ' Teil ' + t.key + ' ohne gemessenes Glasfeld');
  else { const d = Math.max(Math.abs(g.u0 - L.u0), Math.abs(g.u1 - L.u1), Math.abs(g.y0 - L.y0), Math.abs(g.y1 - L.y1)); if (d > TOL) add('HF1a', id + ' ' + t.art + ' Loch ' + f2(L) + ' Bild ' + f2(g) + ' (' + d.toFixed(2) + ' m)'); }
  // HF1c gegen die Tabelle
  if (!H) add('HF1c', id + ' EG ' + h.eg + ' m nicht in der Tabelle');
  else { const E = A.eg, ende = (a0 <= 0.3 ? 1 : 0) + (w.L - a1 <= 0.3 ? 1 : 0), soll = t.art === 'schau' ? { b: (a1 - a0) - E.pfeiler.breite * (1 + ende / 2) - 2 * E.rahmen.breite, y0: H.sockel, y1: H.kaempfer_unten }
      : t.art === 'tuer' ? { b: E.ladentuer.breite, y0: 0, y1: E.ladentuer.hoehe } : { b: E.haustuer.breite, y0: 0, y1: E.haustuer.hoehe };
    const b = L.u1 - L.u0; if (Math.abs(b - soll.b) > TOL || Math.abs(L.y0 - soll.y0) > TOL || Math.abs(L.y1 - soll.y1) > TOL) add('HF1c', id + ' ' + t.art + ' ' + b.toFixed(2) + ' × ' + L.y0.toFixed(2) + '–' + L.y1.toFixed(2) + ' statt ' + soll.b.toFixed(2) + ' × ' + soll.y0.toFixed(2) + '–' + soll.y1.toFixed(2));
    if (L.u0 < a0 - TOL || L.u1 > a1 + TOL) add('HF1c', id + ' ' + t.art + ' Loch ragt aus der Achse'); }
  // HF1q gegen die Grenzen der Quellen (nicht die Tabelle)
  { const b = L.u1 - L.u0, hh = L.y1 - L.y0, rein = (v, g) => v >= g[0] - TOL && v <= g[1] + TOL;
    if (t.art === 'schau' && !(L.y0 >= QG.sockel[0] - TOL && rein(b, QG.glas_b) && rein(hh, QG.glas_h))) add('HF1q', id + ' Schaufenster ' + b.toFixed(2) + ' × ' + hh.toFixed(2) + ', Sockel ' + L.y0.toFixed(2) + ' außerhalb der Quellen (EG ' + h.eg + ')');
    if (t.art === 'tuer' && !(rein(b, QG.tuer_b) && rein(hh, QG.tuer_h))) add('HF1q', id + ' Ladentür ' + b.toFixed(2) + ' × ' + hh.toFixed(2) + ' außerhalb der Quellen');
    const ra = A.eg.rahmen.breite; if (t.art === 'schau' && (L.u0 < QG.pfeiler[0] + ra - TOL || L.u1 > w.L - QG.pfeiler[0] - ra + TOL)) add('HF1q', id + ' Schaufenster ohne ganzen Pfeiler am Wandende (u ' + L.u0.toFixed(2) + '–' + L.u1.toFixed(2) + ' von ' + w.L.toFixed(2) + ')'); }
  // HF1b Fenster = Öffnung des Erzeugers (Befund 19)
  if (t.art === 'schau' && Gen) { const Hk = Gen.haus(h.nr), um = (L.u0 + L.u1) / 2, O = (Hk && Hk.oeffnungen || []).filter(o => o.art === 'fenster' && o.i === W.i && o.y0 - h.z < h.eg);
    const o = O.map(o => ({ o, u: uVon(w, o.c) })).sort((x, y) => Math.abs(x.u - um) - Math.abs(y.u - um))[0];
    if (!o || Math.abs(o.u - um) > 0.6) add('HF1b', id + ' Schaufenster ohne Öffnung im Erzeuger');
    else if (Math.abs(o.u - um) > TOL || Math.abs(o.o.b - (L.u1 - L.u0)) > TOL || Math.abs(o.o.y0 - h.z - L.y0) > TOL || Math.abs(o.o.y1 - h.z - L.y1) > TOL) add('HF1b', id + ' Schaufenster Öffnung ' + o.o.b.toFixed(2) + ' × ' + (o.o.y0 - h.z).toFixed(2) + '–' + (o.o.y1 - h.z).toFixed(2) + ' statt ' + (L.u1 - L.u0).toFixed(2) + ' × ' + L.y0.toFixed(2) + '–' + L.y1.toFixed(2)); }
  // HF1b Tür = Durchgang des Erzeugers
  if (t.art === 'tuer' || t.art === 'haustuer') { if (!Gen) { add('HF1b', id + ' Erzeuger fehlt'); return; }
    const Hk = Gen.haus(h.nr), O = (Hk && Hk.oeffnungen || []).filter(o => o.art === 'tuer' && o.i === W.i), um = (L.u0 + L.u1) / 2;
    const o = O.map(o => ({ o, u: uVon(w, o.c) })).sort((x, y) => Math.abs(x.u - um) - Math.abs(y.u - um))[0];
    if (!o || Math.abs(o.u - um) > 0.6) add('HF1b', id + ' ' + t.art + ' kein Durchgang an der Tür');
    else { const dy1 = Math.abs((o.o.y1 - h.z) - L.y1); if (Math.abs(o.u - um) > TOL || Math.abs(o.o.b - (L.u1 - L.u0)) > TOL || dy1 > TOL) add('HF1b', id + ' ' + t.art + ' Durchgang Mitte ' + (o.u - um).toFixed(2) + ', Breite ' + o.o.b.toFixed(2) + ' statt ' + (L.u1 - L.u0).toFixed(2) + ', Oberkante ' + (o.o.y1 - h.z).toFixed(2) + ' statt ' + L.y1.toFixed(2)); } }
}
// HF4 (Lauf H 25, vor dem Einbau geschrieben): Innen passt zu außen – hinter jeder Achse der Ladenzone liegt im EG ein Verkaufsraum DIESES Ladens (Erzeuger: laeden[].verkauf).
//   Messpunkt je Achse: Achsmitte 0,5 m ins Haus (Normale über Punkt-im-Vieleck, test/lib/h0-geo.cjs – nicht aus dem Erzeuger), dazu ±0,3·Achsbreite längs der Wand.
//   Läden, denen der Erzeuger mit Absicht keinen Raum gibt (WH64 Tür geteilt: ohneRaum), stehen als Befund daneben, nicht als grün (LH40) – sie zählen in HF4o.
const GEO = require('./lib/h0-geo.cjs');
function pruefeHF4(plan, Gen, mut) { const rot = [], ohne = []; if (!Gen) return { rot: ['Erzeuger fehlt'], ohne };
  for (const f of (plan && plan.fronten) || []) { const h = HA.find(x => x.nr === f.haus), W = h && h.waende.find(x => x.i === f.wand); if (!W) { rot.push(f.laden + ' Wand fehlt'); continue; }
    const Hk = Gen.haus(h.nr), e = Hk && (Hk.laeden || []).find(l => l.id === f.laden);
    if (!e) { rot.push(f.laden + ' (' + h.nr + ') kein Laden im Erzeuger'); continue; }
    if (e.ohneRaum) { ohne.push(f.laden + ' (' + h.nr + ') teilt die Tür mit ' + e.ohneRaum); continue; }
    let vk = new Set(e.verkauf || []); if (mut === 'nurerster') vk = new Set((e.verkauf || []).slice(0, 1));
    const R = (Hk.raeume || []).filter(r => r.geschoss === 0 && vk.has(r.id));
    if (!R.length) { rot.push(f.laden + ' (' + h.nr + ') ohne Verkaufsraum' + (e.grund ? ' (' + e.grund + ')' : '')); continue; }
    // Fassung 3 (Lauf H 25, nach dem zweiten Prüfer, Befunde 6–8): (a) Raum dahinter steht in verkauf (Liste des Erzeugers) UND (b) Weg-Flutung ab 0,5 m hinter der
    //   eigenen Ladentür über frei() (Wände, Möbel; Raster 0,25 m, Figur 0,25 m) erreicht den Punkt, ohne näher als 0,55 m an eine Innentür der Einheit zu kommen
    //   (Verkauf = ohne Innentür erreichbar; ein nur umbenanntes Lager hinter Wand und Tür bleibt rot). Messpunkte NICHT die des Erzeugers: je Öffnung u0+0,25 / Mitte / u1−0,25, 0,8 m tief.
    //   Rest-Abhängigkeit: frei() und innentueren kommen aus dem Prüfling (Geometrie, nicht Etikett) – offen.
    const w0 = wand(h, W), tO = (Hk.oeffnungen || []).filter(o => o.art === 'tuer' && o.i === W.i && Math.abs(o.y0 - h.z) < 0.3), ti = (f.teile || []).find(x => x.art === 'tuer');
    const tum = ti ? (ti.loch.u0 + ti.loch.u1) / 2 : null, tur = tO.map(o => ({ o, u: uVon(w0, o.c) })).sort((x, y) => Math.abs(x.u - tum) - Math.abs(y.u - tum))[0];
    const IT = (e.innentueren || []), GS = 0.25, xs = h.p.map(q => q[0]), zs = h.p.map(q => q[1]), X0 = Math.min(...xs), Z0 = Math.min(...zs), NX = Math.ceil((Math.max(...xs) - X0) / GS) + 1, NZ = Math.ceil((Math.max(...zs) - Z0) / GS) + 1;
    const ok = (x, z) => Gen.frei(h.nr, x, z, h.z, 0.25) && !IT.some(m => Math.hypot(m[0] - x, m[1] - z) < 0.55), vis = new Uint8Array(NX * NZ);
    if (tur) { const g = GEO.wand(h.p, W.i, tur.o.c), sp = [tur.o.c[0] + g.n[0] * 0.5, tur.o.c[1] + g.n[1] * 0.5]; let best = -1, bd = 0.6;
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = X0 + i * GS, z = Z0 + j * GS, d = Math.hypot(x - sp[0], z - sp[1]); if (d < bd && ok(x, z)) { bd = d; best = i * NZ + j; } }
      if (best >= 0) { const L = [best]; vis[best] = 1; while (L.length) { const k = L.pop(), i = (k / NZ) | 0, j = k % NZ;
        for (const [a2, b2] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (a2 < 0 || b2 < 0 || a2 >= NX || b2 >= NZ) continue; const k2 = a2 * NZ + b2; if (vis[k2]) continue; vis[k2] = 2; if (ok(X0 + a2 * GS, Z0 + b2 * GS)) { vis[k2] = 1; L.push(k2); } } } } }
    const erreicht = q => { const i = Math.round((q[0] - X0) / GS), j = Math.round((q[1] - Z0) / GS); for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const a2 = i + di, b2 = j + dj; if (a2 >= 0 && b2 >= 0 && a2 < NX && b2 < NZ && vis[a2 * NZ + b2] === 1 && Math.hypot(X0 + a2 * GS - q[0], Z0 + b2 * GS - q[1]) < 0.4) return true; } return false; };
    if (!tur) rot.push(f.laden + ' (' + h.nr + ') keine Ladentür im Erzeuger – Weg nicht geprüft');
    for (const j of f.achsen) { const a = W.achsen[j], tl = (f.teile || []).filter(x => x.achse === j && x.art === 'schau'), t = 0.8 * (mut === 'aussen' ? -1 : 1), fehlt = [];
      if (!(f.teile || []).some(x => x.achse === j)) { rot.push(f.laden + ' (' + h.nr + ') Achse ' + j + ' ohne Teil'); continue; }
      for (const tt of tl) { const L = tt.loch, g = GEO.wand(h.p, W.i, a.c);
        for (const u of [L.u0 + 0.25, (L.u0 + L.u1) / 2, L.u1 - 0.25]) { const q = [w0.a[0] + w0.d[0] * u + g.n[0] * t, w0.a[1] + w0.d[1] * u + g.n[1] * t];
          if (!R.some(r => GEO.drin(r.poly, q[0], q[1]))) fehlt.push('kein Verkauf@' + u.toFixed(2)); else if (tur && !erreicht(q)) fehlt.push('nicht ohne Innentür erreichbar@' + u.toFixed(2)); } }
      if (fehlt.length) rot.push(f.laden + ' (' + h.nr + ') Achse ' + j + ' (' + a.r + ') ' + fehlt.join('/')); } }
  return { rot, ohne }; }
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
  const max = +arg('--max', 4); for (const [k, v] of Object.entries(r.E)) for (const t of v.slice(0, max)) console.log('  ' + k + ' ' + t);
  if (r.unter) console.log('  Befund (kein Fehler, Tabelle „so breit wie da ist“): ' + r.unter.length + ' Läden unter dem Mindestmaß ihrer Art' + (r.unter.length ? ': ' + r.unter.slice(0, max).join(' | ') : '')); return Object.values(r.E).every(v => !v.length); }

const Gen = erzeuger(!process.argv.includes('--ohne-plan') && !process.argv.includes('--heute')); if (!Gen) console.log('ERZEUGER FEHLT (src/k3/innen_gen.js) – HF1b rot');
if (process.argv.includes('--heute')) { const ok = bericht('AUSGANGSWERT heute', pruefe(heute(Gen), null, Gen)); process.exit(ok ? 0 : 1); }
if (process.argv.includes('--muster') || process.argv.includes('--gegenprobe')) {
  const M = require('./lib/hf-muster.cjs'), T = M.teile(TAB), lauf = m => { const P = M.plane(S, TAB, ART, m), Tm = m === 'bildversatz' ? JSON.parse(JSON.stringify(T)) : T;
    if (m === 'bildversatz') for (const k in Tm) if (Tm[k].glas_m.links != null) { Tm[k].glas_m.links += 0.1; Tm[k].glas_m.rechts -= 0.1; }
    return pruefe(P, Tm, P.gen); };
  const r0 = lauf(''); bericht('Muster ohne Mutation (Prüfmittel, Muster-Erzeuger)', r0); const ok0 = Object.entries(r0.E).every(([k, v]) => k === 'HF1q' ? v.length === 1 : !v.length);   // HF1q: nur die Haustür-Frage
  if (!process.argv.includes('--gegenprobe')) process.exit(ok0 ? 0 : 1);
  let rot = 0; const MUT = M.MUT; for (const [m, regel] of Object.entries(MUT)) { const r = lauf(m); const s = r.E[regel].length > 0; if (s) rot++;
    console.log('Gegenprobe ' + m + ' → ' + regel + ' ' + (s ? 'rot (' + r.E[regel].length + ')' : 'GRÜN – Prüfung sieht es nicht')); }
  console.log('Gegenproben: ' + rot + ' von ' + Object.keys(MUT).length + ' rot'); process.exit(ok0 && rot === Object.keys(MUT).length ? 0 : 1); }
let K = null; try { const m = require(path.join(ROOT, 'src/k3/fassade_plan.js')); K = m.FassadePlan || m; } catch (e) { console.log('PLANER FEHLT (src/k3/fassade_plan.js)'); }
if (process.argv.includes('--gegenprobe-planer')) {   // Mutationen am Ergebnis des echten Planers (HF1c, HF2a, HF3 müssen dort grün sein und je Mutation rot werden)
  const MUTP = { bandimfeld: 'HF2a', ueberhaustuer: 'HF3', zuschmal: 'HF3', achse: 'HF1c', extra: 'HF3', dup: 'HF3', tabelle: 'HF1q', schild: 'HF1q' }, r0 = pruefe(K.plane(S, TAB, ART), null, Gen);
  const kon = !r0.E.HF1c.length && !r0.E.HF2a.length && !r0.E.HF3.length; console.log('Planer ohne Mutation: HF1c/HF2a/HF3 ' + (kon ? 'grün' : 'NICHT grün')); let rot = 0;
  const EG0 = A.eg; for (const [m, regel] of Object.entries(MUTP)) { A.eg = EG0; const TB = JSON.parse(JSON.stringify(TAB)), H42 = TB.typen.A.eg.hoehen['4.2'];
    if (m === 'tabelle') { H42.sockel = 0; H42.kaempfer_unten = 4.0; TB.typen.A.eg.ladentuer.hoehe = 2.5; }
    if (m === 'schild') H42.schild_oben = H42.schild_unten + 0.9;
    const P = K.plane(S, TB, ART); A.eg = TB.typen.A.eg;   // Prüfung liest die mutierte Tabelle mit (HF1c gleich, HF1q nicht)
    if (m === 'extra') P.fronten.push(Object.assign({}, P.fronten[0], { laden: 'XX' }));
    if (m === 'dup') P.fronten.push(JSON.parse(JSON.stringify(P.fronten[0])));
    for (const f of P.fronten) { const h = HA.find(x => x.nr === f.haus), W = h.waende.find(x => x.i === f.wand), ti = f.teile.find(t => t.art === 'tuer');
      if (m === 'bandimfeld' && ti) { const w = wand(h, W), [a0, a1] = kante(w, W.achsen[ti.achse]); f.band = { u0: a0, u1: a1 }; }
      if (m === 'ueberhaustuer') { const j = W.achsen.findIndex(a => a.r === 'T'); if (j >= 0 && !f.achsen.includes(j)) { f.achsen.push(j); } }
      if (m === 'zuschmal' && ti) { f.achsen = [ti.achse]; f.teile = [ti]; }
      if (m === 'achse') for (const t of f.teile) if (t.art === 'schau') { t.loch.y0 = W.achsen[t.achse].so; } }
    const r = pruefe(P, null, Gen), sl = r.E[regel].length > r0.E[regel].length; A.eg = EG0; if (sl) rot++; if (process.env.HF_ZEIG === m) console.log(r.E[regel].slice(0, 4).join('\n')); console.log('Gegenprobe Planer ' + m + ' → ' + regel + ' ' + (sl ? 'rot (' + r.E[regel].length + ')' : 'GRÜN – Prüfung sieht es nicht')); }
  console.log('Gegenproben Planer: ' + rot + ' von ' + Object.keys(MUTP).length + ' rot'); process.exit(kon && rot === Object.keys(MUTP).length ? 0 : 1); }
const T = teileMasse(); if (!T) console.log('TEILE-MASSE FEHLEN (art/spiel/fassade/teile.json – erst nach den gezeichneten Teilen) – HF1a rot');
const PL = K ? K.plane(S, TAB, ART) : null;
if (process.argv.includes('--gegenprobe-hf4')) {   // HF4 muss rot werden: Messpunkt draußen, nur der erste Verkaufsraum zählt, Erzeuger ohne Plan
  const g0 = pruefeHF4(PL, Gen, ''), MUT4 = { aussen: () => pruefeHF4(PL, Gen, 'aussen'), nurerster: () => pruefeHF4(PL, Gen, 'nurerster'), hfumbenannt: () => pruefeHF4(PL, erzeuger(true, 'hfumbenannt'), '') }; let rot = 0;   // hfumbenannt: Lager hinter dem Schaufenster nur umbenannt (Prüfling)
  console.log('HF4 ohne Mutation: ' + (g0.rot.length ? g0.rot.length + ' rot' : 'grün'));
  for (const [m, f] of Object.entries(MUT4)) { const r = f(), sl = r.rot.some(x => !g0.rot.includes(x));   /* Fassung 3: neue rote Stelle, nicht nur mehr (ein umbenanntes Lager wechselt die Art des Befunds) */ if (sl) rot++; console.log('Gegenprobe HF4 ' + m + ' ' + (sl ? 'rot (' + r.rot.length + ')' : 'GRÜN – Prüfung sieht es nicht')); }
  const rz = pruefe(PL, null, erzeuger(true, 'tuerzu')).E.HF1b.length, tz = rz > 0; if (tz) rot++; console.log('Gegenprobe HF1b tuerzu (Erzeuger mit Plan, Tür 0,5 m) ' + (tz ? 'rot (' + rz + ')' : 'GRÜN – Prüfung sieht es nicht'));   // zweiter Prüfer Befund 2
  console.log('Gegenproben: ' + rot + ' von ' + (Object.keys(MUT4).length + 1) + ' rot (HF4 ohne Mutation ' + g0.rot.length + ' rot – Bezug ist der heutige Stand)'); process.exit(rot === Object.keys(MUT4).length + 1 ? 0 : 1); }
const R0 = pruefe(PL, T, Gen), H4 = pruefeHF4(PL, Gen, ''); R0.E.HF4 = H4.rot;
const ok = bericht('Planer' + (process.argv.includes('--ohne-plan') ? ' (Erzeuger ohne Plan)' : ' (Erzeuger mit Plan, wie MH_HF=1)'), R0);
console.log('  Befund HF4o (kein Fehler, Erzeuger gibt mit Absicht keinen Raum, WH64): ' + H4.ohne.length + (H4.ohne.length ? ': ' + H4.ohne.slice(0, +arg('--max', 4)).join(' | ') : ''));
console.log(ok ? 'ALLES GRÜN' : 'NICHT GRÜN'); process.exit(ok ? 0 : 1);
