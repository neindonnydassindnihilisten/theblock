// THE BLOCK – Prüfung der Grundriss-Vorlagen mit Schnitt (Spur E, Nachtarbeit N1; Auftrag 2026-11-30-0126-ausbau-e-nacht; Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 8). AUSBAU-E.
// Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/innen/innen-daten.json, F58) und rechnet Haus, Fassade, Gehweg selbst aus den Stadtdaten nach (F66).
// Vor dem Baukasten geschrieben (F27). Aufruf: node test/k3-innen-vorlagen.cjs [--daten <pfad>] [--kern <pfad>] [--still]   (Gegenproben: test/k3-innen-vorlagen-mutationen.cjs)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const arg = process.argv.slice(2), still = arg.includes('--still');
const opt = n => arg.includes(n) ? path.resolve(arg[arg.indexOf(n) + 1]) : null;
const KERN = opt('--kern') || path.join(ROOT, 'src/k3/innen.js');
const DATEI = opt('--daten') || path.join(ROOT, 'art/karte3/innen/innen-daten.json');
const lies = p => JSON.parse(fs.readFileSync(p, 'utf8'));
// ---------- Sollwerte (eigene Tabelle, F66; Quellen im Bauzettel Abschnitt 8) ----------
const SOLL = { r_figur: 0.38, wand_plus: 0.2, stufe_hoch: 0.6, absturz: 1.5, raster_boden: 0.25, raster_weg: 0.1, schritt_m: 0.05, dt: 1 / 30, wiederholungen: 10, tuer_aussen_m: 1.6,
  fassade_m: 0.05, fenster_fassade_m: 0.3, fenster_frei_m: 2.0, augen_ueber_boden: 1.5, augen_keller: 0.3, gehweg_m: 1.0, blick_weit_m: 80, abstand_tueren: 2 * 1.3, kamera_wand: 0.45, laube_max_m2: 24,
  min_raumhoehe: 2.2, min_tuerhoehe: 2.05, haus_boden_m: 0.1,   // Figur 2,0 m (Motor); Boden vor der Tür = Unterkante des Hauses in haeuser.json (±0,1 m)
  schichten_labor: ['arm', 'einfach'],    // erfahrungen.md 11: Labor nur in armen und einfachen Vierteln (Schicht aus art/karte3/lage.json)
  neue_schluessel_laden: ['fensterblick', 'etage', 'geschoss', 'haus_unten', 'zweck', 'ueberstand'] };   // V0: nur diese Felder dürfen am Laden neu sein
// Mindestmaße der Stellflächen (kurze, lange Seite in m; eigene Wahl nach üblichen Möbelmaßen: Bett 0,9 × 1,9, Auto 2,2 × 4,6 usw.)
const MINDEST = { bett: [0.8, 1.9], auto: [2.2, 4.6], labor: [1.2, 1.6], growhaus: [1.0, 1.2], schrank: [0.5, 1.0], sitzen: [0.4, 1.2], tisch: [0.5, 0.5], werkbank: [0.6, 1.5], tresor: [0.5, 0.5], lager: [0.4, 0.6] };
// Je Vorlage: Pflicht-Zwecke – aus der Quelle (q: immobilien.md 1 und 4–6, architektur.md 5a: Unterschlupf = speichern/Bett und Kleiderschrank, Laden = Tresen und Hinterzimmer, Keller = Labor,
// Growhaus in Laube und Plattenwohnung, Halle = Lager) und eigene Wahl (w: was ein Raum dieser Art braucht, kippbar) –, Decke (Decke + Fußboden in m), erlaubter Überstand über den Hausgrundriss, ob sie auf ein Haus der Karte gesetzt sein muss,
// ob mindestens ein Fenster auf die Straße zeigen muss, Etage (für den Fensterblick), Zwecke, die von der Straße nicht einsehbar sein dürfen.
const VORLAGEN = {
  'laden-hinterzimmer': { datei: 'laden-hinterzimmer.json', zwecke: ['kasse', 'tresor', 'stiller_alarm', 'kunde', 'personal', 'auslage', 'lager'], q: ['kasse', 'tresor', 'stiller_alarm', 'kunde'], decke: null, ueberstand: 0.5, ort: true, strasse: false, etage: 0, verborgen: [] },
  'altbauwohnung': { datei: 'altbauwohnung.json', zwecke: ['bett', 'schrank', 'sitzen', 'tisch', 'kueche', 'bad', 'versteck', 'frei'], q: ['bett', 'schrank', 'versteck'], decke: 0.3, ueberstand: 0.5, ort: true, strasse: true, etage: 1, verborgen: ['versteck'] },
  'plattenwohnung': { datei: 'plattenwohnung.json', zwecke: ['bett', 'schrank', 'sitzen', 'tisch', 'kueche', 'bad', 'growhaus', 'frei'], q: ['bett', 'schrank', 'growhaus'], decke: 0.2, ueberstand: 0.5, ort: true, strasse: true, etage: 1, verborgen: ['growhaus'] },
  'garage-werkstatt': { datei: 'garage-werkstatt.json', zwecke: ['auto', 'werkbank', 'werkzeug', 'lager'], q: ['lager'], decke: 0.3, ueberstand: 0.5, ort: true, strasse: false, etage: 0, verborgen: [] },
  'keller': { datei: 'keller.json', zwecke: ['labor', 'lager'], q: ['labor'], decke: null, ueberstand: 0.5, ort: true, strasse: true, etage: -1, verborgen: ['labor'] },
  'laube': { datei: 'laube.json', zwecke: ['growhaus', 'sitzen', 'tisch', 'lager'], q: ['growhaus'], decke: null, ueberstand: null, ort: false, strasse: false, etage: 0, verborgen: ['growhaus'] } };
const PRUEF = ['V0 Laden aus dem Baukasten unverändert (Lauf 1)', 'V1 Daten: Vorlagen, Häuser, Zwecke, Stellflächen, Raumhöhe, Überstand', 'V2 Boden: jeder Punkt trägt',
  'V3 Wände und Wege: alles Nötige erreichbar, nichts außerhalb', 'V4 Hin und zurück mit Schnitt (je 10×)', 'V5 Kamera bleibt im Raum', 'V6 Fensterblick auf die echte Fassade und Straße',
  'V7 Labor, Growhaus, Versteck von der Straße nicht einsehbar', 'V8 Räume und Türen getrennt'];
const ERG = [];
function pruef(name, ok, info) { ERG.push({ name, ok }); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + name + (info && info.length ? '\n       ' + info.slice(0, 14).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + name); }
function ende() { const n = ERG.filter(e => e.ok).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); }
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ') ' + String(e && e.stack).split('\n').slice(1, 3).join(' ')); process.exit(1); });

// ---------- Hilfen (eigene Geometrie, nicht aus dem Kern) ----------
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
function randAbst(x, z, P) { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, segAbst(x, z, P[i], P[(i + 1) % P.length])); return m; }
function polyAbst(x, z, P) { return imPoly(x, z, P) ? 0 : randAbst(x, z, P); }
const mitte = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
const kr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
function kreuzt(A, B, C, D) { return kr(A, B, C) * kr(A, B, D) < 0 && kr(C, D, A) * kr(C, D, B) < 0; }
function schnittT(A, B, C, D) { const r = [B[0] - A[0], B[1] - A[1]], s = [D[0] - C[0], D[1] - C[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-12) return null;
  const t = ((C[0] - A[0]) * s[1] - (C[1] - A[1]) * s[0]) / den, u = ((C[0] - A[0]) * r[1] - (C[1] - A[1]) * r[0]) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null; }
function linieDurchPoly(A, B, P) { if (imPoly(A[0], A[1], P) || imPoly(B[0], B[1], P)) return true; for (let i = 0; i < P.length; i++) if (kreuzt(A, B, P[i], P[(i + 1) % P.length])) return true; return false; }
const flaeche = P => Math.abs(P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0)) / 2;

// ---------- Daten ----------
let DATEN, IN;
try { DATEN = lies(DATEI); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Daten fehlen: ' + DATEI])); ende(); }
try { IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Kern lädt nicht: ' + String(e.message).split('\n')[0]])); ende(); }
const HAEUSER = lies(path.join(ROOT, 'art/karte3/stadt-haeuser/haeuser.json')).koerper, GW = lies(path.join(ROOT, 'art/karte3/gehwege.json'));
const LAGE = lies(path.join(ROOT, 'art/karte3/lage.json')).viertel;
const GEHWEG = GW.kanten.filter(k => ['gehweg', 'ecke', 'uebergang'].includes(k[2])).map(k => [GW.punkte[k[0]], GW.punkte[k[1]]]);
const R = DATEN.raeume, SR = R.filter(r => r.art === 'schnitt'), PROBEN = DATEN.proben || [];
const vorlageVon = r => r.vorlage_id || r.id;
const ALLE = SR.concat(PROBEN);               // Proben: Vorlagen ohne Ort (Laube) in einem neutralen Rahmen
function welt(raeume) { return IN.erstelle({ raeume: JSON.parse(JSON.stringify(raeume)) }); }
function hausKoerper(r) { return HAEUSER.find(k => k.haus === r.haus && k.tuer && Math.hypot(k.tuer[0] - r.tueren[0].x, k.tuer[1] - r.tueren[0].z) < 0.05) || null; }

// ================= V0 Laden unverändert =================
{
  const f = []; let alt = null; try { alt = lies(path.join(ROOT, 'art/karte3/innen/laden-lauf1.json')); } catch (e) { f.push('Stand von Lauf 1 fehlt'); }
  const neu = R.find(r => alt && r.id === alt.id);
  if (alt && !neu) f.push('Laden ' + alt.id + ' fehlt');
  if (alt && neu) {
    for (const k of Object.keys(alt)) if (JSON.stringify(alt[k]) !== JSON.stringify(neu[k])) f.push('Feld ' + k + ' anders');
    for (const k of Object.keys(neu)) if (!(k in alt) && !SOLL.neue_schluessel_laden.includes(k)) f.push('Feld ' + k + ' neu und nicht erlaubt');
    if (R.indexOf(neu) !== 1) f.push('Laden steht nicht mehr an Stelle 1 der Räume (test/k3-innen.cjs liest ihn dort)');
  }
  pruef(PRUEF[0], !f.length, f.length ? f : ['alle ' + Object.keys(alt).length + ' Felder gleich, neu nur ' + Object.keys(neu).filter(k => !(k in alt)).join(', ')]);
}

// ================= V1 Daten =================
{
  const f = [], info = [];
  for (const [id, S] of Object.entries(VORLAGEN)) {
    let V = null; try { V = lies(path.join(ROOT, 'daten/innen', S.datei)); } catch (e) { f.push('Vorlage ' + S.datei + ' fehlt'); continue; }
    if (V.id !== id || V.art !== 'schnitt' || V.vorlage !== true) f.push(S.datei + ': id/art/vorlage falsch');
    if (!/^\[.*\]$/.test(V.name || '')) f.push(S.datei + ': Name ist kein Platzhalter in eckigen Klammern');
    const raeume = ALLE.filter(r => vorlageVon(r) === id);
    if (!raeume.length) { f.push(id + ': kein Raum in den Daten'); continue; }
    if (S.ort && !raeume.some(r => !r.probe)) f.push(id + ': auf kein Haus der Karte gesetzt');
    for (const r of raeume) {
      const zw = new Set(r.stellflaechen.map(s => s.zweck)); for (const z of S.zwecke) if (!zw.has(z)) f.push(r.id + ': Stellfläche ' + z + ' fehlt');
      const moebel = r.koerper.filter(k => k.art === 'moebel');
      for (const k of r.koerper) for (const p of k.p) if (polyAbst(p[0], p[1], r.umriss) > Math.SQRT2 * 0.2 + 0.01) { f.push(r.id + ': Körper ' + (k.name || k.art) + ' außerhalb'); break; }
      for (const s of r.stellflaechen) {
        const [cx, cz] = mitte(s.p); if (!s.p.every(q => imPoly(q[0], q[1], r.umriss) || randAbst(q[0], q[1], r.umriss) < 1e-3)) f.push(r.id + ': Stellfläche ' + s.id + ' ragt aus dem Raum');
        const tr = s.auf || s.in || s.unter;
        if (tr) { const m = moebel.find(m => m.name === tr && imPoly(cx, cz, m.p)); if (!m) f.push(r.id + ': ' + s.id + ' nicht an ' + tr); else if (s.auf && Math.abs(s.y - m.y1) > .01) f.push(r.id + ': ' + s.id + ' nicht oben auf ' + tr); else if (!s.auf && !(s.y > m.y0 && s.y < m.y1)) f.push(r.id + ': ' + s.id + ' nicht in der Höhe von ' + tr); }
        else { if (Math.abs(s.y - r.y0) > .01) f.push(r.id + ': ' + s.id + ' nicht auf dem Boden');
          for (const m of moebel) if (m.name !== s.name && (s.p.some(q => imPoly(q[0], q[1], m.p) && randAbst(q[0], q[1], m.p) > 1e-3) || m.p.some(q => imPoly(q[0], q[1], s.p) && randAbst(q[0], q[1], s.p) > 1e-3) || imPoly(cx, cz, m.p))) f.push(r.id + ': ' + s.id + ' liegt in ' + m.name);
          for (const k of r.koerper) if (k.art === 'wand' && (imPoly(cx, cz, k.p))) f.push(r.id + ': ' + s.id + ' in einer Wand'); }
        if (s.zone && !(r.zonen || []).some(z => z.id === s.zone && imPoly(cx, cz, z.p))) f.push(r.id + ': ' + s.id + ' nicht in Zone ' + s.zone);
      }
      for (const m of moebel) if (!/^\[.*\]$/.test(m.name || '')) f.push(r.id + ': Möbel ohne Platzhalter-Namen');
      // Höhen: Raum, Türen (Sturz darüber), Fenster unter der Decke; Mindestmaße der Stellflächen
      if (r.dach - r.y0 < SOLL.min_raumhoehe) f.push(r.id + ': Raum nur ' + (r.dach - r.y0).toFixed(2) + ' m hoch');
      for (const o of r.oeffnungen.filter(o => o.art === 'tuer' || o.art === 'tuer_innen')) { if (o.y1 - o.y0 < SOLL.min_tuerhoehe) f.push(r.id + ': ' + o.name + ' nur ' + (o.y1 - o.y0).toFixed(2) + ' m hoch'); if (o.y1 > r.dach - .05) f.push(r.id + ': ' + o.name + ' ohne Sturz bis zur Decke'); }
      for (const fe of r.blinde_fenster || []) if (fe.y1 > r.dach - .05 || fe.y0 < r.y0) f.push(r.id + ': ' + fe.name + ' nicht zwischen Boden und Decke');
      for (const s of r.stellflaechen) { const m = MINDEST[s.zweck]; if (!m) continue; const a = Math.hypot(s.p[1][0] - s.p[0][0], s.p[1][1] - s.p[0][1]), c = Math.hypot(s.p[2][0] - s.p[1][0], s.p[2][1] - s.p[1][1]);
        if (Math.min(a, c) < m[0] - 1e-6 || Math.max(a, c) < m[1] - 1e-6) f.push(r.id + ': Stellfläche ' + s.id + ' ' + Math.min(a, c).toFixed(2) + ' × ' + Math.max(a, c).toFixed(2) + ' m kleiner als ' + m.join(' × ')); }
      if (r.probe) { if (id === 'laube') { const wp = r.koerper.filter(k => k.art === 'wand').flatMap(k => k.p), au = [Math.min(...wp.map(q => q[0])), Math.min(...wp.map(q => q[1])), Math.max(...wp.map(q => q[0])), Math.max(...wp.map(q => q[1]))];
          // Außenmaß über die Wände (neutraler Rahmen: achsparallel) + Freisitz aus der Vorlage
          const fl = (au[2] - au[0]) * (au[3] - au[1]) + (V.masse.freisitz || 0); if (fl > SOLL.laube_max_m2 + 1e-6) f.push('Laube ' + fl.toFixed(1) + ' m² mit Freisitz > ' + SOLL.laube_max_m2 + ' m² (BKleingG § 3)'); info.push('Laube (nur Vorlage, keine Laube in den Stadtdaten): ' + fl.toFixed(1) + ' m² außen mit Freisitz'); } continue; }
      // auf einem echten Haus: Tür, Gehwegkante, Geschoss, Höhe, Überstand
      const k = hausKoerper(r); if (!k) { f.push(r.id + ': Haus ' + r.haus + ' mit dieser Tür nicht in haeuser.json'); continue; }
      const gi = GW.tueren[r.haus]; if (gi === undefined || !GW.kanten.some(e => e[2] === 'tuer' && e.slice(0, 2).includes(gi))) f.push(r.id + ': Tür ohne Kante zum Gehweg');
      const gh = (k.oben - k.unten) / Math.max(1, k.stock);
      if (S.etage >= k.stock) f.push(r.id + ': Etage ' + S.etage + ' gibt es im Haus nicht (' + k.stock + ' Geschosse)');
      if (V.hoehe === 'geschoss') { const soll = gh - S.decke, ist = r.dach - r.y0; if (Math.abs(ist - soll) > .02) f.push(r.id + ': Raumhöhe ' + ist.toFixed(2) + ' statt ' + soll.toFixed(2) + ' (Geschoss ' + gh.toFixed(2) + ')'); }
      if ((r.etage === undefined ? 0 : r.etage) !== S.etage) f.push(r.id + ': Etage ' + r.etage + ' statt ' + S.etage);
      let ue = 0; for (let i = 0; i < r.umriss.length; i++) { const p0 = r.umriss[i], p1 = r.umriss[(i + 1) % r.umriss.length]; for (let t = 0; t <= 40; t++) { const x = p0[0] + (p1[0] - p0[0]) * t / 40, z = p0[1] + (p1[1] - p0[1]) * t / 40; if (!imPoly(x, z, k.p)) ue = Math.max(ue, randAbst(x, z, k.p)); } }
      if (S.ueberstand !== null && ue > S.ueberstand) f.push(r.id + ': ragt ' + ue.toFixed(2) + ' m über den Grundriss von ' + r.haus);
      if (Math.abs(r.tueren[0].aussen.y - k.unten) > SOLL.haus_boden_m) f.push(r.id + ': Boden vor der Tür ' + r.tueren[0].aussen.y + ' passt nicht zum Haus (unten ' + k.unten + ')');
      if (Math.abs(r.y0 - (r.tueren[0].aussen.y + 400)) > .006) f.push(r.id + ': Raum nicht 400 m über der Tür');
      if (r.stellflaechen.some(s => s.zweck === 'labor')) { const vi = LAGE.find(v => v.n === k.viertel); if (!vi || !SOLL.schichten_labor.includes(vi.schicht)) f.push(r.id + ': Labor im Viertel ' + k.viertel + ' (Schicht ' + (vi && vi.schicht) + ')'); }
      info.push(r.id + ' (' + k.art + ', ' + k.viertel + '): ' + r.stellflaechen.length + ' Stellflächen, Höhe ' + (r.dach - r.y0).toFixed(2) + ' m, Überstand ' + ue.toFixed(2) + ' m');
    }
  }
  pruef(PRUEF[1], !f.length, f.length ? f : info);
}

// ================= V2 Boden =================
{
  const f = []; let n = 0;
  for (const r of ALLE) { const W = welt([r]); const b = r.boeden[0], xs = r.umriss.map(p => p[0]), zs = r.umriss.map(p => p[1]);     // Raster über dem Umriss des Raums (nicht über dem Boden selbst)
    for (let x = Math.min(...xs) + .01; x < Math.max(...xs); x += SOLL.raster_boden) for (let z = Math.min(...zs) + .01; z < Math.max(...zs); z += SOLL.raster_boden) {
      if (!imPoly(x, z, r.umriss)) continue; for (const dy of [0, .2, -.2]) { n++; const y = W.boden(x, z, r.y0 + dy); if (y === null || Math.abs(y - r.y0) > 1e-6) { f.push(r.id + ' (' + x.toFixed(2) + ' | ' + z.toFixed(2) + '): ' + y); break; } } }
    if (r.boeden.length !== 1 || r.treppen.length) f.push(r.id + ': mehr als ein Boden oder Treppe (Vorlagen mit Schnitt haben eine Ebene)'); }
  pruef(PRUEF[2], !f.length && n > 1000, f.length ? f : [n + ' Bodenproben in ' + ALLE.length + ' Räumen, alle tragen']);
}

// ================= V3 Wände und Wege =================
// Raster 0,1 m: frei, wo die Figur (Radius 0,38) steht; Flutfüllung von der Eingangsstelle. Erreichbar sein muss jede Zone und jede Stellfläche auf dem Boden
// (Zugang: ein freier Punkt höchstens 0,7 m vom Rand der Fläche, Möbel-Stellflächen von ihrem Möbel aus); kein erreichbarer Punkt außerhalb des Umrisses.
function flut(W, r) {
  const xs = r.umriss.map(p => p[0]), zs = r.umriss.map(p => p[1]), x0 = Math.min(...xs) - 1, z0 = Math.min(...zs) - 1, h = SOLL.raster_weg;
  const nx = Math.ceil((Math.max(...xs) + 1 - x0) / h), nz = Math.ceil((Math.max(...zs) + 1 - z0) / h), frei = new Uint8Array(nx * nz), da = new Uint8Array(nx * nz);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * h, z = z0 + j * h; frei[i * nz + j] = !W.blockiert(x, z, SOLL.r_figur, r.y0) && W.boden(x, z, r.y0) !== null ? 1 : 0; }
  const t = r.tueren[0], si = Math.round((t.innen.x - x0) / h), sj = Math.round((t.innen.z - z0) / h), st = [[si, sj]];
  if (!frei[si * nz + sj]) return { fehler: 'Platz hinter der Eingangstür gesperrt' };
  da[si * nz + sj] = 1;
  // Zone je Rasterpunkt; ein Schritt zwischen zwei Zonen verschiedenen Namens muss durch eine Tür gehen (zweiter Prüfer N1, Befund 14: Trennwände)
  const Z = r.zonen || [], zone = (x, z) => { for (let k = 0; k < Z.length; k++) if (imPoly(x, z, Z[k].p)) return k; return -1; }, zc = new Int16Array(nx * nz).fill(-2);
  const tueren = r.oeffnungen.filter(o => o.art === 'tuer' || o.art === 'tuer_innen'), wechsel = [];
  while (st.length) { const [i, j] = st.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const q = a * nz + b; if (!frei[q]) continue;
      const p0 = i * nz + j; if (zc[p0] === -2) zc[p0] = zone(x0 + i * h, z0 + j * h); if (zc[q] === -2) zc[q] = zone(x0 + a * h, z0 + b * h);
      if (zc[p0] >= 0 && zc[q] >= 0 && zc[p0] !== zc[q] && Z[zc[p0]].name !== Z[zc[q]].name) { const mx = x0 + (i + a) / 2 * h, mz = z0 + (j + b) / 2 * h; if (!tueren.some(o => segAbst(mx, mz, o.a, o.b) < .7)) wechsel.push(Z[zc[p0]].id + '→' + Z[zc[q]].id + ' bei (' + mx.toFixed(2) + ' | ' + mz.toFixed(2) + ')'); }
      if (!da[q]) { da[q] = 1; st.push([a, b]); } } }
  const pkt = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (da[i * nz + j]) pkt.push([x0 + i * h, z0 + j * h]);
  return { pkt, wechsel };
}
{
  const f = [], info = [];
  for (const r of ALLE) { const W = welt([r]), fl = flut(W, r); if (fl.fehler) { f.push(r.id + ': ' + fl.fehler); continue; }
    const P = fl.pkt; for (const p of P) if (!imPoly(p[0], p[1], r.umriss)) { f.push(r.id + ': erreichbar außerhalb des Umrisses (' + p[0].toFixed(2) + ' | ' + p[1].toFixed(2) + ')'); break; }
    for (const z of r.zonen || []) if (!P.some(p => imPoly(p[0], p[1], z.p))) f.push(r.id + ': Zone ' + z.id + ' nicht erreichbar');
    if (fl.wechsel.length) f.push(r.id + ': ' + fl.wechsel.length + ' Übergänge zwischen Zonen ohne Tür, z. B. ' + fl.wechsel[0]);
    const moebel = r.koerper.filter(k => k.art === 'moebel');
    for (const s of r.stellflaechen) { const ziel = (s.auf || s.in || s.unter) ? (moebel.find(m => m.name === (s.auf || s.in || s.unter) && imPoly(...mitte(s.p), m.p)) || s).p : s.p;
      if (!P.some(p => polyAbst(p[0], p[1], ziel) <= 0.7)) f.push(r.id + ': Stellfläche ' + s.id + ' nicht erreichbar'); }
    // Wände: rund um den Umriss (alle 0,25 m, 0,1 m außen) steht eine Wand in voller Raumhöhe, außer in der Eingangstür (bis zu ihrer Höhe)
    const waende = r.koerper.filter(k => k.art === 'wand'), tuer = r.oeffnungen.find(o => o.art === 'tuer');
    for (let i = 0; i < r.umriss.length; i++) { const p0 = r.umriss[i], p1 = r.umriss[(i + 1) % r.umriss.length], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / L, uz = (p1[1] - p0[1]) / L;
      let nx = uz, nz = -ux; const [mx, mz] = mitte(r.umriss); if ((p0[0] - mx) * nx + (p0[1] - mz) * nz < 0) { nx = -nx; nz = -nz; }
      for (let t = .125; t < L; t += .25) { const x = p0[0] + ux * t + nx * .1, z = p0[1] + uz * t + nz * .1;
        for (const yy of [.1, 1.0, 2.0, r.dach - r.y0 - .05]) { const y = r.y0 + yy; if (waende.some(w => y >= w.y0 && y <= w.y1 && imPoly(x, z, w.p))) continue;
          if (tuer && yy < tuer.y1 - r.y0 && segAbst(x, z, tuer.a, tuer.b) < .15) continue;
          f.push(r.id + ': keine Wand bei (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ') in ' + yy.toFixed(2) + ' m'); t = L; break; } } }
    info.push(r.id + ': ' + P.length + ' erreichbare Rasterpunkte, ' + (r.zonen || []).length + ' Zonen');
  }
  pruef(PRUEF[3], !f.length, f.length ? f : info);
}

// ================= V4 Hin und zurück =================
function gang(W, r) {        // wie test/k3-innen.cjs laufHin: von 3 m vor der Tür hinein, zum Eingang innen und hinaus
  const t = r.tueren[0], out = { setze: [] }, g = { x: t.x + t.n[0] * 3, z: t.z + t.n[1] * 3, y: t.aussen.y };
  const geh = (nx, nz) => { if (W.blockiert(nx, nz, SOLL.r_figur, g.y)) return false; const b = W.boden(nx, nz, g.y), y = b === null ? t.aussen.y : b; if (!(y >= g.y - SOLL.absturz && y <= g.y + SOLL.stufe_hoch)) return false; g.x = nx; g.z = nz; g.y = y; return true; };
  const zug = (tx, tz, sek) => { for (let i = 0; i < sek / SOLL.dt; i++) { const a = W.schritt(SOLL.dt, { x: g.x, z: g.z, y: g.y, blick: 0, auto: false });
    if (a && a.setze) { g.x = a.setze.x; g.z = a.setze.z; g.y = a.setze.y; out.setze.push(Object.assign({}, a.setze)); }
    const zs = W.zustand(); if (zs.halte) { g.x = zs.halte.x; g.z = zs.halte.z; } else { const dx = tx - g.x, dz = tz - g.z, l = Math.hypot(dx, dz); if (l > .05) geh(g.x + dx / l * 2.3 * SOLL.dt, g.z + dz / l * 2.3 * SOLL.dt); } } };
  zug(t.x - t.n[0], t.z - t.n[1], 3); out.drin = W.zustand(); zug(t.innen_tuer.x + t.n[0], t.innen_tuer.z + t.n[1], 3.5); out.draussen = W.zustand(); return out;
}
{
  const f = [];
  for (const r of SR) { const t = r.tueren[0];
    if (Math.abs(Math.atan2(Math.sin(t.innen.blick - Math.atan2(-t.n[0], t.n[1])), Math.cos(t.innen.blick - Math.atan2(-t.n[0], t.n[1])))) > .01) f.push(r.id + ': Blick hinter der Tür nicht in den Raum');
    const W = welt(R); let erst = null;
    for (let i = 0; i < SOLL.wiederholungen; i++) { const o = gang(W, r);
      if (!o.drin.drinnen || o.drin.raum !== r.id) { f.push(r.id + ': Durchgang ' + (i + 1) + ' nicht drinnen (' + o.drin.raum + ')'); break; }
      if (o.draussen.drinnen) { f.push(r.id + ': Durchgang ' + (i + 1) + ' nicht wieder draußen'); break; }
      if (o.setze.length !== 2) { f.push(r.id + ': ' + o.setze.length + ' Mal gesetzt'); break; }
      const [a, b] = o.setze; if (Math.hypot(a.x - t.innen.x, a.z - t.innen.z) > .01) f.push(r.id + ': drinnen nicht hinter der Tür');
      if (Math.hypot(b.x - (t.x + t.n[0] * SOLL.tuer_aussen_m), b.z - (t.z + t.n[1] * SOLL.tuer_aussen_m)) > .02) f.push(r.id + ': draußen nicht ' + SOLL.tuer_aussen_m + ' m vor der richtigen Tür');
      if (Math.sin(b.blick) * t.n[0] - Math.cos(b.blick) * t.n[1] < .99) f.push(r.id + ': Blick draußen nicht nach draußen');
      if (W.blockiert(b.x, b.z, SOLL.r_figur, b.y)) f.push(r.id + ': Platz vor der Tür gesperrt');
      const sig = JSON.stringify(o.setze); if (erst === null) erst = sig; else if (sig !== erst) { f.push(r.id + ': Durchgang ' + (i + 1) + ' anders'); break; }
      for (let k = 0; k < 60; k++) W.schritt(SOLL.dt, { x: b.x + t.n[0] * 2, z: b.z + t.n[1] * 2, y: b.y, blick: 0, auto: false }); }
  }
  pruef(PRUEF[3 + 1], !f.length && SR.length >= 5, f.length ? f : [SR.length + ' Räume mit Schnitt je ' + SOLL.wiederholungen + '× hinein und hinaus, immer gleich']);
}

// ================= V5 Kamera =================
{
  const f = []; let n = 0;
  for (const r of ALLE) { const W = welt([r]), fl = flut(W, r); if (fl.fehler) continue; const P = fl.pkt.filter((p, i) => i % Math.max(1, Math.floor(fl.pkt.length / 40)) === 0);
    for (const [x, z] of P) { if (Math.hypot(x - r.tueren[0].innen_tuer.x, z - r.tueren[0].innen_tuer.z) < 1.0) continue;   // dort beginnt der Schnitt hinaus (V4)
      W.abbrechen(); W.schritt(SOLL.dt, { x, z, y: r.y0, blick: 0, auto: false }); if (!W.zustand().drinnen) { f.push(r.id + ': (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ') nicht drinnen'); continue; }
      for (let gi = 0; gi < 8; gi++) { const g = gi * Math.PI / 4 + .1, rv = [Math.sin(g), Math.sin(-.08), -Math.cos(g)], tp = [x, r.y0 + 1.6, z]; n++;
        let k = 1; for (; k > .12; k -= .06) if (!W.blockiert(tp[0] - rv[0] * 2.4 * k, tp[2] - rv[2] * 2.4 * k, .22)) break; k = W.kameraK(tp, rv, 2.4, k);
        const ex = tp[0] - rv[0] * 2.4 * k, ez = tp[2] - rv[2] * 2.4 * k;
        if (!imPoly(ex, ez, r.umriss)) { f.push(r.id + ': Kamera außerhalb bei (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ') Gier ' + g.toFixed(2)); continue; }
        for (const w of r.koerper) if (w.art === 'wand' && k > 0 && polyAbst(ex, ez, w.p) < SOLL.kamera_wand) { f.push(r.id + ': Kamera ' + polyAbst(ex, ez, w.p).toFixed(2) + ' m an einer Wand bei (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ')'); break; } } } }
  pruef(PRUEF[5], !f.length && n > 1000, f.length ? f : [n + ' Kamerastellungen der Schultersicht, alle im Raum und ≥ ' + SOLL.kamera_wand + ' m von Wänden']);
}

// ================= V6 Fensterblick =================
// Eigener Strahl aus den Stadtdaten (F66): erster Gehweg (Straße) oder erstes Haus in Augenhöhe; ein Fenster, dessen Punkt 5 cm vor der Fassade schon in einem anderen Haus liegt, sitzt auf einer Brandwand.
function strahl(k, A, n, y) {
  const E = [A[0] + n[0] * SOLL.blick_weit_m, A[1] + n[1] * SOLL.blick_weit_m]; let g = null, hs = [];
  for (const [p, q] of GEHWEG) { const t = schnittT(A, E, p, q); if (t !== null && (g === null || t < g)) g = t; }
  for (const h of HAEUSER) { if (h === k || !(h.unten <= y && h.oben >= y) || h.p.length < 3) continue; let m = null; for (let i = 0; i < h.p.length; i++) { const t = schnittT(A, E, h.p[i], h.p[(i + 1) % h.p.length]); if (t !== null && (m === null || t < m)) m = t; } if (m !== null) hs.push([m, h]); }
  hs.sort((a, b) => a[0] - b[0]); const L = SOLL.blick_weit_m, P = t => [A[0] + (E[0] - A[0]) * t, A[1] + (E[1] - A[1]) * t];
  if (hs.length && (g === null || hs[0][0] < g)) return { ziel: 'haus', d: hs[0][0] * L, p: P(hs[0][0]), haus: hs[0][1].haus };
  if (g !== null) return { ziel: 'strasse', d: g * L, p: P(g), gegen: hs.length ? { haus: hs[0][1].haus, d: hs[0][0] * L } : null };
  return { ziel: 'frei', d: L, p: E };
}
{
  const f = [], info = [];
  for (const r of SR) { const S = VORLAGEN[vorlageVon(r)]; if (!S) continue; const k = hausKoerper(r); if (!k) continue; const FB = r.fensterblick || [];
    if (FB.length !== (r.blinde_fenster || []).length) f.push(r.id + ': ' + FB.length + ' Fensterblicke für ' + (r.blinde_fenster || []).length + ' Fenster');
    const gh = (k.oben - k.unten) / Math.max(1, k.stock), soll_y = S.etage < 0 ? k.unten + SOLL.augen_keller : k.unten + S.etage * gh + SOLL.augen_ueber_boden; let strasse = 0;
    FB.forEach((b, i) => { const nm = r.id + ' Fenster ' + i;
      if (randAbst(b.x, b.z, k.p) > SOLL.fassade_m) f.push(nm + ': nicht auf der Fassade (' + randAbst(b.x, b.z, k.p).toFixed(2) + ' m)');
      if (imPoly(b.x + b.n[0] * .5, b.z + b.n[1] * .5, k.p) || !imPoly(b.x - b.n[0] * .5, b.z - b.n[1] * .5, k.p)) f.push(nm + ': Richtung zeigt nicht nach außen');
      if (Math.abs(b.y - soll_y) > .02) f.push(nm + ': Augenhöhe ' + b.y + ' statt ' + soll_y.toFixed(2));
      const fe = (r.blinde_fenster || [])[i]; if (fe) { const [fx, fz] = mitte(fe.p); if (Math.hypot(fx - b.x, fz - b.z) > SOLL.fenster_fassade_m) f.push(nm + ': Fassadenpunkt ' + Math.hypot(fx - b.x, fz - b.z).toFixed(2) + ' m neben dem Fenster im Raum'); }
      const A = [b.x + b.n[0] * .05, b.z + b.n[1] * .05];
      const brand = HAEUSER.find(h => h !== k && h.unten <= b.y && h.oben >= b.y && h.p.length > 2 && imPoly(A[0], A[1], h.p));
      if (brand) { f.push(nm + ': Fenster auf einer Brandwand (dahinter ' + brand.haus + ')'); return; }
      const e = strahl(k, A, b.n, b.y);
      if (b.ziel !== e.ziel) f.push(nm + ': Ziel ' + b.ziel + ', nachgerechnet ' + e.ziel + (e.haus ? ' (' + e.haus + ')' : ''));
      else { if (Math.abs(b.abstand - (e.d + .05)) > .1 || Math.hypot(b.zx - e.p[0], b.zz - e.p[1]) > .1) f.push(nm + ': Ziel bei ' + b.abstand + ' m, nachgerechnet ' + (e.d + .05).toFixed(2) + ' m');
        if (e.ziel === 'haus' && b.haus !== e.haus) f.push(nm + ': Haus ' + b.haus + ' statt ' + e.haus);
        if (e.ziel === 'strasse') { strasse++; const g = b.gegenueber || null;
          if (!e.gegen !== !g) f.push(nm + ': gegenüber ' + JSON.stringify(g) + ', nachgerechnet ' + JSON.stringify(e.gegen));
          else if (g && (g.haus !== e.gegen.haus || Math.abs(g.abstand - (e.gegen.d + .05)) > .1)) f.push(nm + ': gegenüber ' + g.haus + ' in ' + g.abstand + ' m, nachgerechnet ' + e.gegen.haus + ' in ' + (e.gegen.d + .05).toFixed(2)); } }
      if (b.ziel === 'haus' && b.abstand < SOLL.fenster_frei_m) f.push(nm + ': Fenster vor einer Wand (' + b.abstand + ' m bis ' + b.ziel + ')');
      info.push(nm + ': ' + b.ziel + ' in ' + (b.abstand || 0).toFixed(1) + ' m' + (b.gegenueber ? ', gegenüber ' + b.gegenueber.haus + ' in ' + b.gegenueber.abstand.toFixed(1) + ' m' : '') + ', Auge ' + b.y.toFixed(1) + ' m');
    });
    if (S.strasse && !strasse) f.push(r.id + ': kein Fenster zeigt auf die Straße');
  }
  pruef(PRUEF[6], !f.length && info.length >= 6, f.length ? f : info.slice(0, 14));
}

// ================= V7 Nicht einsehbar =================
// In 3D (zweiter Prüfer N1, Befund 3): Sichtlinien von den Ecken und der Mitte jedes Fensters (unten, Mitte, oben) und von der offenen Eingangstür (Augen in 1,0 und 1,7 m)
// zu Ecken und Mitte jeder verborgenen Stellfläche in 0,1 und 1,0 m Höhe; gesperrt nur, wo die Linie eine Wand in der Höhe trifft, in der sie die Wand durchquert.
function wandTrifft(A, B, w) {     // A, B = [x, y, z]
  const ts = [0, 1]; for (let i = 0; i < w.p.length; i++) { const t = schnittT([A[0], A[2]], [B[0], B[2]], w.p[i], w.p[(i + 1) % w.p.length]); if (t !== null) ts.push(t); }
  ts.sort((a, b) => a - b);
  for (let i = 0; i + 1 < ts.length; i++) { const t = (ts[i] + ts[i + 1]) / 2, x = A[0] + (B[0] - A[0]) * t, z = A[2] + (B[2] - A[2]) * t, y = A[1] + (B[1] - A[1]) * t; if (imPoly(x, z, w.p) && y >= w.y0 && y <= w.y1) return true; }
  return false;
}
{
  const f = []; let n = 0;
  for (const r of ALLE) { const S = VORLAGEN[vorlageVon(r)]; if (!S) continue; const waende = r.koerper.filter(k => k.art === 'wand');
    const quellen = [];
    for (const fe of r.blinde_fenster || []) { const a = fe.p[0], b = fe.p[1]; for (const t of [0.02, .5, .98]) for (const y of [fe.y0 + .05, (fe.y0 + fe.y1) / 2, fe.y1 - .05]) quellen.push({ art: 'Fenster ' + fe.name, p: [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t] }); }
    const td = r.oeffnungen.find(o => o.art === 'tuer'); for (const t of [0.05, .5, .95]) for (const y of [1.0, 1.7]) quellen.push({ art: 'Eingangstür', p: [td.a[0] + (td.b[0] - td.a[0]) * t, r.y0 + y, td.a[1] + (td.b[1] - td.a[1]) * t] });
    for (const s of r.stellflaechen.filter(s => S.verborgen.includes(s.zweck))) { const [cx, cz] = mitte(s.p), ziele = s.p.map(q => [q[0] + (cx - q[0]) * .02, q[1] + (cz - q[1]) * .02]).concat([[cx, cz]]);
      let sichtbar = null;
      for (const q of quellen) { const host = waende.filter(w => polyAbst(q.p[0], q.p[2], w.p) < .25);
        for (const z of ziele) for (const dy of [.1, 1.0]) { n++; const B = [z[0], s.y + dy, z[1]]; if (!waende.some(w => !host.includes(w) && wandTrifft(q.p, B, w))) sichtbar = q.art; } }
      if (sichtbar) f.push(r.id + ': ' + s.id + ' (' + s.zweck + ') sichtbar von ' + sichtbar); }
    for (const z of S.verborgen) if (!r.stellflaechen.some(s => s.zweck === z)) f.push(r.id + ': keine Stellfläche ' + z); }
  pruef(PRUEF[7], !f.length && n > 200, f.length ? f : [n + ' Sichtlinien (3D) von Fenstern und Eingangstür zu verborgenen Stellflächen, alle durch eine Wand']);
}

// ================= V8 Getrennt =================
{
  const f = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (Math.abs(a.y0 - b.y0) > 6) continue;
    if (a.umriss.some(p => imPoly(p[0], p[1], b.umriss)) || b.umriss.some(p => imPoly(p[0], p[1], a.umriss)) || a.umriss.some((p, k) => b.umriss.some((q, m) => kreuzt(p, a.umriss[(k + 1) % a.umriss.length], q, b.umriss[(m + 1) % b.umriss.length])))) f.push(a.id + ' und ' + b.id + ' überdecken sich'); }
  const T = []; for (const r of R) for (const t of r.tueren) T.push({ r, t });
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (Math.hypot(a.t.x - b.t.x, a.t.z - b.t.z) < SOLL.abstand_tueren) f.push('Türen von ' + a.r.id + ' und ' + b.r.id + ' zu nah'); }
  const hs = SR.map(r => r.haus); if (new Set(hs).size !== hs.length) f.push('ein Haus hat zwei Räume mit Schnitt');
  const ids = R.map(r => r.id); if (new Set(ids).size !== ids.length) f.push('Raum-Id doppelt');
  pruef(PRUEF[8], !f.length, f.length ? f : [R.length + ' Räume ohne Überdeckung, ' + T.length + ' Türen mindestens ' + SOLL.abstand_tueren + ' m auseinander, je Haus höchstens ein Raum mit Schnitt']);
}
ende();
