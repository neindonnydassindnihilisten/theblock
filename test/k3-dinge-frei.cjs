// THE BLOCK – Prüfung H1d „Dinge frei von Türen“ (Lauf H 10, 09.12.2026, Auftrag 2026-12-09-1348-h1d; Bauzettel docs/plan/bauzettel-dinge-frei-mh.md).
// Meldung 09.12., 13:39: Container und Geldautomaten stehen mitten im offenen Eingang. Prüfung ZUERST, vor jeder Änderung an den Daten.
// Läuft auf denselben Daten wie das Spiel (F58): art/karte3/fund-daten.json (D.k3fd: Tonnen, Container, Sperrmüll an der Tonne),
// art/karte3/geld-orte.json (D.k3g: Geldautomaten), Öffnungen und Hauskörper aus art/karte3/h-innen/soll.json (aus der Hauptfassung gezogen, h0_soll.cjs),
// Fahrbahnen aus art/karte3/karte.json (Mittellinie ± w/2; Fassade liegt bei w/2 + sw – an 272 von 300 Türen nachgemessen, Bauzettel Annahme 2).
// Regeln (befund-dinge-tueren.md, Vorschlag 1):
//   D1 kein Ding im Freiraum vor einer Tür (Haustür T, Ladentür L, Hoftür H, Durchfahrt W, Türpunkt jedes Körpers, Ladentür-Punkt der Karte): Türbreite + 0,5 m je Seite, 1,5 m tief
//   D2 kein Ding vor einem Fenster oder Schaufenster bis zum Boden (Brüstung unter 0,3 m): Fensterbreite, 1,0 m tief
//   D3 kein Ding steckt in einem Hauskörper
//   D4 kein Ding auf der Fahrbahn
//   D5 auf dem Gehweg bleiben neben dem Ding mindestens 1,2 m frei (zur Fahrbahn oder zur Fassade)
//   D6 Dinge verschiedener Häuser mehr als 1,5 m auseinander (Griffweite; unten)
// Maße der Dinge wie gezeichnet (ausbau_a_probe.js A8a; Motor kasten(): L entlang (sin r, −cos r), B quer): Tonne 0,35 × 0,35, Container 0,9 × 0,6,
// Sperrmüll 0,35 × 0,35 an `sp` der Tonne (sonst wie bisher 0,9 m in x neben der Tonne), Geldautomat = Platz der Figur 0,5 × 0,5 (der Automat selbst ist unsichtbar, die Handlung steht dort).
// Aufruf: node test/k3-dinge-frei.cjs [--fund <datei>] [--geld <datei>] [--gegenprobe tuer|wand|fahrbahn|gehweg|fenster|nachbar|ohneplatz|vor|fremdladen] [--beispiele n]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const lies = p => JSON.parse(fs.readFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p), 'utf8'));
const FD = lies(arg('--fund', 'art/karte3/fund-daten.json')), GO = lies(arg('--geld', 'art/karte3/geld-orte.json'));
const S = lies('art/karte3/h-innen/soll.json'), K = lies('art/karte3/karte.json');
const GP = arg('--gegenprobe', null), NB = +arg('--beispiele', 5);
const R = { tuer_rand: 0.5, tuer_tief: 1.5, fenster_tief: 1.0, fenster_bis: 0.3, gehweg_frei: 1.2, gehweg_frei_gasse: 1.0, gasse_sw: 2.0, tuer_b: 1.2 };   // WH54: Gehweg unter 2 m (Gasse) → 1,0 m frei   // feste Tabelle der Prüfung (LH6), nicht aus dem Prüfling

// ---------- Geometrie ----------
const rechteck = (x, y, L, B, r) => { const fx = Math.sin(r), fy = -Math.cos(r), rx = Math.cos(r), ry = Math.sin(r), l = L / 2, b = B / 2;
  return [[x - fx * l - rx * b, y - fy * l - ry * b], [x + fx * l - rx * b, y + fy * l - ry * b], [x + fx * l + rx * b, y + fy * l + ry * b], [x - fx * l + rx * b, y - fy * l + ry * b]]; };
const achsen = P => P.map((p, i) => { const q = P[(i + 1) % P.length]; return [-(q[1] - p[1]), q[0] - p[0]]; });
const proj = (P, a) => { let lo = Infinity, hi = -Infinity; for (const p of P) { const v = p[0] * a[0] + p[1] * a[1]; if (v < lo) lo = v; if (v > hi) hi = v; } return [lo, hi]; };
const konvexSchnitt = (A, B, eps = 0.02) => { for (const a of achsen(A).concat(achsen(B))) { const n = Math.hypot(a[0], a[1]) || 1, e = [a[0] / n, a[1] / n], p = proj(A, e), q = proj(B, e); if (p[1] <= q[0] + eps || q[1] <= p[0] + eps) return false; } return true; };
const innen = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const kreuz = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d); return d1 * d2 < 0 && d3 * d4 < 0; };
const schrumpf = (P, e) => { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; return P.map(p => { const dx = p[0] - cx, dy = p[1] - cy, n = Math.hypot(dx, dy) || 1; return [p[0] - dx / n * e, p[1] - dy / n * e]; }); };
const inPolygon = (F, P) => { const G = schrumpf(F, 0.03); if (G.some(p => innen(p, P))) return true; if (P.some(p => innen(p, G))) return true;
  for (let i = 0; i < G.length; i++) for (let j = 0; j < P.length; j++) if (kreuz(G[i], G[(i + 1) % G.length], P[j], P[(j + 1) % P.length])) return true; return false; };
const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const flaeche = P => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
// Raster 10 m für die Suche
const ZELLE = 10, raster = () => new Map(), schl = (i, j) => i * 100003 + j;
const leg = (M, P, w) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let i = Math.floor(x0 / ZELLE); i <= Math.floor(x1 / ZELLE); i++) for (let j = Math.floor(y0 / ZELLE); j <= Math.floor(y1 / ZELLE); j++) { const k = schl(i, j); if (!M.has(k)) M.set(k, []); M.get(k).push(w); } };
const nahe = (M, x, y, r) => { const s = new Set(); for (let i = Math.floor((x - r) / ZELLE); i <= Math.floor((x + r) / ZELLE); i++) for (let j = Math.floor((y - r) / ZELLE); j <= Math.floor((y + r) / ZELLE); j++) for (const w of M.get(schl(i, j)) || []) s.add(w); return [...s]; };

// ---------- Hauskörper und Öffnungen aus dem Soll ----------
const KOERPER = raster(), ZONEN = raster(); let nKoerper = 0, nTuer = 0, nFenster = 0;
const wandVon = (P, i) => { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], s = flaeche(P) > 0 ? 1 : -1; return { a, b, u, n: [u[1] * s, -u[0] * s] }; };
const zone = (c, W, breite, rand, tief, art, wer) => { const l = breite / 2 + rand, P = [[c[0] - W.u[0] * l, c[1] - W.u[1] * l], [c[0] + W.u[0] * l, c[1] + W.u[1] * l], [c[0] + W.u[0] * l + W.n[0] * tief, c[1] + W.u[1] * l + W.n[1] * tief], [c[0] - W.u[0] * l + W.n[0] * tief, c[1] - W.u[1] * l + W.n[1] * tief]];
  const Z = { P, art, wer, c }; leg(ZONEN, P, Z); art === 'tuer' ? nTuer++ : nFenster++; };
const naechsteWand = (P, q) => { let bi = 0, bd = Infinity; for (let i = 0; i < P.length; i++) { const d = dseg(q, P[i], P[(i + 1) % P.length]); if (d < bd) { bd = d; bi = i; } } return [bi, bd]; };
// Körper mit Kollision aus haeuser.json (zweiter Prüfer H1d, Befund 1: soll.json hat nur die Raster-Körper), ohne Obergeschoss-Körper und Stationsdächer
const HK = lies('art/karte3/stadt-haeuser/haeuser.json').koerper;
for (const k of HK) { const P = k.p; if (!P || P.length < 3 || !k.k || k.teil === 'og' || k.teil === 'oberlicht') continue; nKoerper++; leg(KOERPER, P, { P, nr: k.haus + '/' + k.teil, haus: k.haus, laeden: new Set(k.laeden || (k.laden ? [k.laden] : [])) }); }
for (const H of S.haeuser) {
  const P = H.p; if (!P || P.length < 3) continue;
  for (const w of H.waende) { const W = wandVon(P, w.i);
    for (const a of w.achsen) {
      if ('TLHW'.includes(a.r)) zone(a.c, W, a.b, R.tuer_rand, R.tuer_tief, 'tuer', H.nr + ' ' + a.r);
      else if ('FSBE'.includes(a.r) && (a.so || 0) < R.fenster_bis) zone(a.c, W, a.b, 0, R.fenster_tief, 'fenster', H.nr + ' ' + a.r);
    } }
  if (H.tuer) { const [i] = naechsteWand(P, H.tuer); zone(H.tuer, wandVon(P, i), R.tuer_b, R.tuer_rand, R.tuer_tief, 'tuer', H.nr + ' Türpunkt'); }
}
// Ladentür-Punkte der Karte (auch die 27 mit eigenem Türbild ohne Achse L)
for (const t of S.tueren) { const q = [t[0], t[1]]; let best = null; for (const k of nahe(KOERPER, q[0], q[1], 3)) { const [i, d] = naechsteWand(k.P, q); if (!best || d < best[1]) best = [k, d, i]; } if (best && best[1] < 1.0) zone(q, wandVon(best[0].P, best[2]), R.tuer_b, R.tuer_rand, R.tuer_tief, 'tuer', 'Ladentür ' + t[2]); }

// Türpunkte der Körper aus haeuser.json (Gehwegnetz und Daten lesen sie), auch wo das Soll keine Achse hat
for (const k of HK) { if (!k.tuer) continue; const q = k.tuer; let best = null; for (const kk of nahe(KOERPER, q[0], q[1], 3)) { const [i, d] = naechsteWand(kk.P, q); if (!best || d < best[1]) best = [kk, d, i]; } if (best && best[1] < 1.0) zone(q, wandVon(best[0].P, best[2]), R.tuer_b, R.tuer_rand, R.tuer_tief, 'tuer', 'Türpunkt ' + k.haus); }

// ---------- Fahrbahnen ----------
const STR = raster(); let nSeg = 0;
for (const s of K.strassen) { if (s.kl === 'weg' || s.kl === 'fuss') continue; const w = +s.w / 2, sw = +s.sw; for (let i = 0; i + 1 < s.p.length; i++) { const a = s.p[i], b = s.p[i + 1]; nSeg++;
  leg(STR, [[Math.min(a[0], b[0]) - w - sw, Math.min(a[1], b[1]) - w - sw], [Math.max(a[0], b[0]) + w + sw, Math.max(a[1], b[1]) + w + sw]], { a, b, w, sw, n: s.n }); } }

// ---------- Dinge wie im Spiel ----------
const DINGE = [];
for (const t of FD.tonnen) { const hs = new Set(t.haeuser || [t.haus]), tu = t.tuer || [t.x, t.y]; DINGE.push({ id: t.id, art: 'tonne', x: t.x, y: t.y, L: 0.35, B: 0.35, r: t.r || 0, eigen: k => hs.has(k.haus), tuer: tu, vor: t.vor });
  if (t.kein_sp) continue;   // Haus ohne Platz für Sperrmüll (WH55): stellt keinen raus (fund.js sperrmuell)
  const sp = t.sp || [t.x + 0.9, t.y]; DINGE.push({ id: 'S' + t.haus, art: 'sperrmuell', x: sp[0], y: sp[1], L: 0.35, B: 0.35, r: t.sp ? (t.spr != null ? t.spr : t.r || 0) : 0, eigen: k => hs.has(k.haus), tuer: tu, tonne: [t.x, t.y] }); }
for (const c of FD.container) DINGE.push({ id: c.id, art: 'container', x: c.x, y: c.y, L: 0.9, B: 0.6, r: c.r || 0, eigen: k => k.laeden.has(c.laden), tuer: c.tuer || [c.x, c.y], get vor() { return c.vor; } });
for (const a of GO.automaten) DINGE.push({ id: a.id, art: 'automat', x: a.x, y: a.y, L: 0.5, B: 0.5, r: a.r || 0, eigen: k => k.laeden.has(a.laden), tuer: a.tuer, vor: a.vor });
// Gegenproben: ein Ding absichtlich falsch (die Prüfung muss rot werden)
if (GP) { const d = DINGE.find(q => q.art === 'container') || DINGE[0];
  if (GP === 'tuer') { const Z = [...ZONEN.values()][0].find(z => z.art === 'tuer'); d.x = (Z.P[0][0] + Z.P[2][0]) / 2; d.y = (Z.P[0][1] + Z.P[2][1]) / 2; }
  else if (GP === 'fenster') { let Z = null; for (const l of ZONEN.values()) { Z = l.find(z => z.art === 'fenster'); if (Z) break; } d.x = (Z.P[0][0] + Z.P[2][0]) / 2; d.y = (Z.P[0][1] + Z.P[2][1]) / 2; }
  else if (GP === 'wand') { const P = S.haeuser.find(h => h.p && h.p.length >= 4 && Math.abs(flaeche(h.p)) > 200).p; let cx = 0, cy = 0; P.forEach(p => { cx += p[0]; cy += p[1]; }); d.x = cx / P.length; d.y = cy / P.length; }
  else if (GP === 'fahrbahn' || GP === 'gehweg') { const s = K.strassen.find(q => GP === 'fahrbahn' ? q.kl === 'haupt' : q.kl === 'wohn'), a = s.p[0], b = s.p[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = GP === 'fahrbahn' ? 0.5 : +s.w / 2 + +s.sw / 2;   // gehweg: mitten auf einen 2,5-m-Gehweg (je Seite rund 1 m frei)
    d.x = m[0] + n[0] * o; d.y = m[1] + n[1] * o; }
  else if (GP === 'ohneplatz') { (FD.ohne_platz = FD.ohne_platz || []).push(d.id); }   // D0
  else if (GP === 'vor') { const P = S.haeuser.find(h => h.p && h.p.length >= 4 && Math.abs(flaeche(h.p)) > 200).p; let cx = 0, cy = 0; P.forEach(p => { cx += p[0]; cy += p[1]; }); FD.container[0].vor = [cx / P.length, cy / P.length]; }   // D9
  else if (GP === 'fremdladen') { const t = DINGE.find(q => q.art === 'tonne'); const k = HK.find(k => k.k && (k.laeden || []).length && k.haus !== t.id.slice(1) && k.teil === 'vorder'); const P = k.p, a = P[0], b = P[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s_ = flaeche(P) > 0 ? 1 : -1, n = [(b[1] - a[1]) / L * s_, -(b[0] - a[0]) / L * s_];
    t.x = (a[0] + b[0]) / 2 + n[0] * 0.3; t.y = (a[1] + b[1]) / 2 + n[1] * 0.3; console.log('  Tonne', t.id, 'an', k.haus, (k.laeden || []).join(',')); }   // D7
  else if (GP === 'nachbar') { const t = DINGE.find(q => q.art === 'tonne'); d.x = t.x + 1.0; d.y = t.y; }   // D6: Container 1 m neben eine fremde Tonne
  else { console.error('unbekannte Gegenprobe', GP); process.exit(2); }
  console.log('Gegenprobe', GP, ':', d.id, 'nach', d.x.toFixed(2), d.y.toFixed(2)); }

// ---------- Prüfen ----------
const ROT = { D1: [], D2: [], D3: [], D4: [], D5: [] }, je = {};
for (const d of DINGE) {
  const F = rechteck(d.x, d.y, d.L, d.B, d.r); je[d.art] = je[d.art] || { n: 0, D1: 0, D2: 0, D3: 0, D4: 0, D5: 0 }; je[d.art].n++;
  const fehl = (r, was) => { ROT[r].push(d.id + ' (' + d.art + ') ' + was); je[d.art][r]++; };
  const zs = nahe(ZONEN, d.x, d.y, 2); const zt = zs.find(z => z.art === 'tuer' && konvexSchnitt(F, z.P)); if (zt) fehl('D1', 'vor ' + zt.wer);
  const zf = zs.find(z => z.art === 'fenster' && konvexSchnitt(F, z.P)); if (zf) fehl('D2', 'vor ' + zf.wer);
  const k = nahe(KOERPER, d.x, d.y, 2).find(q => inPolygon(F, q.P)); if (k) fehl('D3', 'in Körper ' + k.nr);
  let fb = null, frei = Infinity, aufGehweg = false;
  for (const s of nahe(STR, d.x, d.y, 1)) { const ds = F.map(p => dseg(p, s.a, s.b)), dmin = Math.min(...ds, dseg([d.x, d.y], s.a, s.b)), dmax = Math.max(...ds);
    if (dmin < s.w - 0.01) fb = fb || s.n;
    if (dmin >= s.w - 0.01 && dmin < s.w + s.sw) { aufGehweg = true; frei = Math.min(frei, Math.max(dmin - s.w, s.w + s.sw - dmax) + (s.sw < R.gasse_sw ? R.gehweg_frei - R.gehweg_frei_gasse : 0)); } }
  if (fb) fehl('D4', 'auf der Fahrbahn ' + fb);
  else if (aufGehweg && frei < R.gehweg_frei - 0.01) fehl('D5', 'Gehweg nur ' + frei.toFixed(2) + ' m frei');
}
// D6 (seit dem Lauf der Fundsachen-Prüfung, 09.12.): Dinge verschiedener Häuser stehen Mitte zu Mitte weiter als die Griffweite 1,5 m (fund.js wuehl_m) auseinander –
// sonst greift die Figur das Ding des Nachbarn; Tonne und ihr eigener Sperrmüll dürfen nah beieinander stehen (gleiche Gruppe). Geldautomaten zählen nicht (andere Handlung).
ROT.D6 = []; { const M = raster(), gr = d => d.art === 'tonne' ? 'T' + d.id.slice(1) : d.art === 'sperrmuell' ? 'T' + d.id.slice(1) : d.id;
  const gd = DINGE.filter(d => d.art !== 'automat'); for (const d of gd) leg(M, [[d.x, d.y]], d);
  for (const d of gd) for (const o of nahe(M, d.x, d.y, 1.5)) if (o !== d && gr(o) !== gr(d) && Math.hypot(o.x - d.x, o.y - d.y) <= 1.5 && d.id < o.id) { ROT.D6.push(d.id + ' und ' + o.id + ' ' + Math.hypot(o.x - d.x, o.y - d.y).toFixed(2) + ' m'); je[d.art].D6 = (je[d.art].D6 || 0) + 1; } }
// D0 jedes Ding hat einen Platz (ohne_platz leer); D7 Zugehörigkeit: das Ding steht an einem eigenen Körper (Wand ≤ 0,7 m), sonst nur Tonne/Sperrmüll an einem fremden Haus OHNE Laden, höchstens 45 m von der Tür;
// D8 Sperrmüll an einem eigenen Körper, oder höchstens 5 m von seiner Tonne, oder höchstens 15 m von der Haustür (WH55); D9 der Standpunkt davor (vor) liegt in keinem Körper und nicht auf der Fahrbahn (zweiter Prüfer H1d, Befunde 2, 4, 6–9)
ROT.D0 = [].concat((FD.ohne_platz || []).map(x => x + ' ohne Platz'), (GO.ohne_platz || []).map(x => x + ' ohne Platz'));
ROT.D7 = []; ROT.D8 = []; ROT.D9 = []; const fremdZahl = {};
const wandNah = (d, P) => P.some((p, i) => dseg([d.x, d.y], p, P[(i + 1) % P.length]) <= 0.7);
for (const d of DINGE) {
  const nah = nahe(KOERPER, d.x, d.y, 1).filter(k => wandNah(d, k.P)), mein = nah.some(k => d.eigen(k)), weit = Math.hypot(d.x - d.tuer[0], d.y - d.tuer[1]);
  if (!mein) { const laden = nah.find(k => k.laeden.size); fremdZahl[d.art] = (fremdZahl[d.art] || 0) + 1;
    if (d.art === 'container' || d.art === 'automat') { if (nah.length || weit > 3) ROT.D7.push(d.id + ' nicht am eigenen Laden (' + weit.toFixed(1) + ' m von der Tür)'); }
    else if (laden) ROT.D7.push(d.id + ' an fremdem Laden ' + [...laden.laeden].join(',')); else if (weit > 45) ROT.D7.push(d.id + ' ' + weit.toFixed(1) + ' m von der Tür'); }
  if (d.art === 'sperrmuell' && !mein && Math.hypot(d.x - d.tonne[0], d.y - d.tonne[1]) > 5 && weit > 15) ROT.D8.push(d.id + ' ' + Math.hypot(d.x - d.tonne[0], d.y - d.tonne[1]).toFixed(1) + ' m von der Tonne, ' + weit.toFixed(1) + ' m von der Tür, nicht am eigenen Haus');
  if (d.vor) { const v = d.vor; if (nahe(KOERPER, v[0], v[1], 1).some(k => innen(v, k.P))) ROT.D9.push(d.id + ' vor in einem Körper'); else if (nahe(STR, v[0], v[1], 1).some(s => dseg(v, s.a, s.b) < s.w - 0.01)) ROT.D9.push(d.id + ' vor auf der Fahrbahn'); }
}
const aus = [];
aus.push('Prüfung H1d Dinge frei von Türen – ' + new Date().toISOString() + (GP ? ' – GEGENPROBE ' + GP : ''));
aus.push('Daten: ' + arg('--fund', 'art/karte3/fund-daten.json') + ', ' + arg('--geld', 'art/karte3/geld-orte.json') + '; Soll ' + nKoerper + ' Körper, ' + nTuer + ' Türzonen, ' + nFenster + ' Fensterzonen bis zum Boden; ' + nSeg + ' Fahrbahnstücke');
aus.push('Dinge: ' + Object.entries(je).map(([a, v]) => a + ' ' + v.n).join(', '));
aus.push('an fremdem Haus (ohne Laden): ' + JSON.stringify(fremdZahl));
aus.push('je Art (D1 D2 D3 D4 D5): ' + Object.entries(je).map(([a, v]) => a + ' ' + [v.D1, v.D2, v.D3, v.D4, v.D5].join('/')).join(' · '));
let rot = 0;
for (const r of ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9']) { const n = ROT[r].length; if (n) rot++; aus.push(r + ' ' + (n ? 'ROT ' + n : 'grün') + (n ? ' – z. B. ' + ROT[r].slice(0, NB).join('; ') : '')); }
aus.push(rot ? 'NICHT GRÜN (' + rot + ' von 10 Regeln rot)' : 'ALLES GRÜN');
console.log(aus.join('\n'));
process.exit(rot ? 1 : 0);
