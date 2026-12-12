// THE BLOCK – Prüfung des Rechenkerns „Leute“ (Stufe 2, Bauzettel docs/plan/bauzettel-stufe2-leute.md Abschnitt 6, LE1–LE16 und LE16b).
// Vor dem Bau geschrieben (Regel „erst messen, dann bauen“). Läuft ohne Bild in Node: node test/leben.cjs [--json] [--nur LE5,LE6]
// Gegenproben: LEBEN_KERN=<datei> prüft eine absichtlich falsche Fassung (test/leben-gegenproben.cjs).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const KERN = process.env.LEBEN_KERN || path.join(ROOT, 'tools/leben/leben.js');
const BEV = process.env.LEBEN_BEV || path.join(ROOT, 'art/karte3/leben/bevoelkerung.json');
const NUR = process.argv.includes('--nur') ? process.argv[process.argv.indexOf('--nur') + 1].split(',') : null;
const ergebnis = []; const will = (nr) => !NUR || NUR.includes(nr);
function pruefe(nr, text, fn) { if (!will(nr)) return; let ok = false, info = ''; try { const r = fn(); ok = !!r.ok; info = r.info || ''; } catch (e) { info = 'Fehler: ' + (e && e.stack || e); } ergebnis.push({ nr, ok, text, info }); }
let F = null, Leben = null, B = null, G = null, T = null, BEL = null, RE = null;
try { F = require(path.join(ROOT, 'tools/fundament/fundament.js')); Leben = require(KERN); B = JSON.parse(fs.readFileSync(BEV)); G = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/gehwege.json'))); T = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/tagesablauf.json'))); BEL = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/belegung.json'))); } catch (e) { Leben = null; var ladeFehler = e.message; }
try { RE = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/reaktionen.json'))); } catch (e) { RE = null; }   // Runde 4: Tabelle der Reaktionen
const RJM = F ? 60 * F.SCHRITTE_JE_SEK / F.TEMPO : 120;                              // Runden je Spielminute
function welt(o = {}) { const W = F.neueWelt({ stunde: o.stunde ?? 0, saat: o.saat }); const L = Leben.neu(W, { bev: B, netz: G, plan: T, belegung: BEL, reaktionen: RE }); return { W, L }; }
function lauf(W, minuten, jeMinute) { const n = Math.round(minuten * RJM); for (let i = 0; i < n; i++) { W.schritt(); if (jeMinute && (i + 1) % RJM === 0) jeMinute(); } }
// unabhängige Geometrie: Abstand eines Punkts zum Gehwegnetz
let gitter = null;
function netzAbstand(x, z) {
  if (!gitter) { gitter = new Map(); for (const e of G.kanten) { const a = G.punkte[e[0]], b = G.punkte[e[1]]; const x0 = Math.floor(Math.min(a[0], b[0]) / 25), x1 = Math.floor(Math.max(a[0], b[0]) / 25), z0 = Math.floor(Math.min(a[1], b[1]) / 25), z1 = Math.floor(Math.max(a[1], b[1]) / 25);
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i * 4096 + j; if (!gitter.has(k)) gitter.set(k, []); gitter.get(k).push([a, b]); } } }
  let best = Infinity; const ci = Math.floor(x / 25), cj = Math.floor(z / 25);
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const [a, b] of gitter.get(i * 4096 + j) || []) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0, d = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); if (d < best) best = d; }
  return best;
}
if (!Leben) { for (const nr of ['LE1', 'LE2', 'LE3', 'LE4', 'LE5', 'LE6', 'LE7', 'LE8', 'LE9', 'LE10', 'LE11', 'LE12', 'LE13', 'LE14', 'LE15', 'LE16', 'LE16b']) pruefe(nr, '', () => ({ ok: false, info: 'Kern oder Daten fehlen (' + ladeFehler + ')' })); }
else {
  // ---------- LE1: Tagesplan fest und lückenlos ----------
  pruefe('LE1', 'Tagesplan: gleiche Person, gleicher Tag, gleicher Plan; lückenlos von 0 bis 24 Uhr', () => {
    const a = welt(), b = welt({ saat: 7 }); let ungleich = 0, luecke = 0, ohneOrt = 0, n = 0;
    for (let i = 0; i < a.L.personen.length; i += 3) for (const tag of [0, 5, 6, 9]) { n++; const p = a.L.planVon(a.L.personen[i], tag), q = b.L.planVon(b.L.personen[i], tag);
      if (JSON.stringify(p) !== JSON.stringify(q)) ungleich++;
      if (!p.length || p[0].a !== 0 || p[p.length - 1].b !== 1440 || p.some((x, k) => k && x.a !== p[k - 1].b) || p.some(x => !(x.b > x.a))) luecke++;
      if (p.some(x => !(Number.isInteger(x.ort) && x.ort >= 0 && x.ort < a.L.orte.length + 1) || typeof x.was !== 'string')) ohneOrt++; }
    // Befunde der zweiten Prüfung (12.12.): der Plan hängt nicht davon ab, über welches Tor jemand gerade geht; wer Korb spielt, verliert seinen Dienst nicht
    let torAbh = 0, torN = 0, ohneDienst = 0, korbN = 0; const bhf = a.L.ortNr('O:bahnhof');
    for (const p of a.L.personen) { if (p.tor >= 0 && p.tor !== bhf) { torN++; const v = JSON.stringify(a.L.planVon(p, 1)), t0 = p.tor; p.tor = bhf; if (JSON.stringify(a.L.planVon(p, 1)) !== v) torAbh++; p.tor = t0; }
      if (p.d.korb && p.d.d && p.ref.ar >= 0) { korbN++; if (!a.L.planVon(p, 1).some(x => x.was === 'dienst' || x.was === 'auswaerts')) ohneDienst++; } }
    return { ok: !ungleich && !luecke && !ohneOrt && n > 1000 && torN > 0 && !torAbh && korbN > 0 && !ohneDienst, info: n + ' Pläne: ' + ungleich + ' ungleich, ' + luecke + ' mit Lücke, ' + ohneOrt + ' ohne Ort; Plan hängt am Tor bei ' + torAbh + ' von ' + torN + '; Korb und Arbeit: ' + ohneDienst + ' von ' + korbN + ' ohne Dienst am Dienstag' };
  });
  // ---------- Lauf A: drei Spieltage ohne Spieler (alles fern) ----------
  const letztePos = new Map(), ankunftJe = new Map(); let spruenge = 0;
  function stichAbstand(L, p) { let best = Infinity; for (const k of [p.von, p.ziel]) { if (!(k >= 0) || k >= L.orte.length) continue; const o = L.orte[k], a = G.punkte[o.k]; for (const s of o.steh) { if (s === o.k) continue; const c = L.punkt(s), dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / l2)) : 0; best = Math.min(best, Math.hypot(p.x - a[0] - t * dx, p.z - a[1] - t * dz)); } } return best; }
  let A = null, wege = [], stand6 = null, text12 = null, text7 = null, summen = {}, verloren = 0, daneben = 0, maxDaneben = 0, ueber = 0, proben = 0, gehProben = 0, zuhause3 = null, offen = new Map(), haengt = 0, laengste = 0;
  if (will('LE2') || will('LE3') || will('LE4') || will('LE5') || will('LE6') || will('LE8') || will('LE9') || will('LE10')) {
    A = welt(); const { W, L } = A; let minute = 0;
    L.beobachte = (art, p, d) => { if (art === 'start') offen.set(p.id, { t: W.uhr.t, modus: d.modus, von: d.von, ziel: d.ziel }); else if (art === 'weg') { const o = offen.get(p.id); if (o) { o.laenge = d.laenge; o.tw = W.uhr.t; } }
      else if (art === 'ankunft') { const o = offen.get(p.id); if (o) { o.ende = W.uhr.t; wege.push(o); offen.delete(p.id); if (o.modus === 'fuss' && d.ort < L.orte.length && L.orte[d.ort].aussen && W.uhr.tag === 1) { const k = d.ort + ':' + Math.floor(W.uhr.stunde / 2); ankunftJe.set(k, (ankunftJe.get(k) || 0) + 1); } } } };
    const tage = NUR && !NUR.some(n => ['LE2', 'LE3', 'LE8', 'LE9', 'LE10'].includes(n)) ? 0.75 : 3;   // einzelne Teile (Gegenproben): ein Dreivierteltag reicht für LE4, LE5 und LE6 (bis Minute 1 020)
    lauf(W, tage * 1440, () => { minute++;
      if (minute === 360) stand6 = L.personen.map(p => L.lage(p));
      if (minute === 720) text12 = W.speichere();
      if (minute === 425) text7 = W.speichere();
      if (minute > 720 && minute <= 1020) summen[minute] = W.pruefsumme();
      if (minute === 1440 + 180) zuhause3 = L.personen.filter(p => p.ort === p.heim).length / L.personen.length;
      if (minute % 10 === 0) { const bel = new Map();
        for (const p of L.personen) { proben++; const drin = p.ort >= 0, fuss = p.modus === 'fuss', fahrt = p.modus === 'fahrt';
          if ((drin ? 1 : 0) + (fuss ? 1 : 0) + (fahrt ? 1 : 0) !== 1 || !Number.isFinite(p.x) || !Number.isFinite(p.z)) verloren++;
          if (drin) bel.set(p.ort, (bel.get(p.ort) || 0) + 1);
          if (fuss && p.weg) { gehProben++; let d = netzAbstand(p.x, p.z); if (d > 0.05) d = Math.min(d, stichAbstand(L, p)); if (d > 0.05) { daneben++; if (d > maxDaneben) maxDaneben = d; } }
          const v = letztePos.get(p.id); if (v && v[2] === minute - 10 && (v[3] !== 'fahrt' && !fahrt) && Math.hypot(p.x - v[0], p.z - v[1]) > 0.01 && !fuss && v[3] !== 'fuss' && v[4] === p.ort) spruenge++;   /* steht am selben Ort, aber woanders */ letztePos.set(p.id, [p.x, p.z, minute, p.modus, p.ort]); }
        for (const [k, n] of bel) { const o = L.orte[k]; if (o && o.gast && n - (L.personal(k) || 0) > o.pl) ueber++; }
        for (const o of offen.values()) { const dauer = (W.uhr.t - o.t) / 60; if (dauer > laengste) laengste = dauer; if (dauer > 90) haengt++; } }
    });
  }
  pruefe('LE2', 'Drei Spieltage: jede Person ist jede Probe an genau einem Ort, auf einem Weg oder in einer Fahrt', () => ({ ok: proben > 1e6 && verloren === 0 && A.W.fehlerZahl === 0, info: proben + ' Proben, ' + verloren + ' verloren, Fehler der Welt ' + A.W.fehlerZahl + (A.W.fehlerListe[0] ? ' (' + A.W.fehlerListe[0] + ')' : '') }));
  pruefe('LE3', 'Jeder Schritt einer gehenden Figur liegt auf dem Gehwegnetz oder auf dem geraden Stück zum eigenen Stehplatz (Platz, Haltestelle, Telefonzelle); wer im Freien ankommt, steht dort, wo sein Weg endete (kein Sprung)', () => {
    // eigener Lauf mit Spieler am Markt (nah: jede Runde): Ankunft im Freien ohne Sprung, Losgehen ohne Sprung
    const [wo, wieviele] = [...ankunftJe].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0] || ['0:4', 0], [ortNr, zwei] = wo.split(':').map(Number);          // der Ort im Freien mit den meisten Ankünften am Dienstag, und wann
    const { W, L } = welt({ stunde: 24 + zwei * 2 - 0.5 }); const m = L.orte[ortNr]; W.stufen.spieler(m.x, m.y); let an = 0, sprungAn = 0, los = 0, sprungLos = 0, maxS = 0; const vor = new Map();
    L.beobachte = (art, p, d) => { const v = vor.get(p.id); if (art === 'ankunft' && d.ort < L.orte.length && L.orte[d.ort].aussen && v) { an++; const s = Math.hypot(p.x - v[0], p.z - v[1]); if (s > 0.2) sprungAn++; maxS = Math.max(maxS, s); }
      if (art === 'start' && d.modus === 'fuss' && d.von >= 0 && d.von < L.orte.length && L.orte[d.von].aussen && v) { los++; const s = Math.hypot(p.x - v[0], p.z - v[1]); if (s > 0.2) sprungLos++; maxS = Math.max(maxS, s); } };
    for (let i = 0; i < 120 * 180; i++) { for (const p of L.personen) if (p.modus === 'fuss' || (p.ort >= 0 && p.ort < L.orte.length && L.orte[p.ort].aussen)) { if (W.stufen.ist(p.id) === 'nah') vor.set(p.id, [p.x, p.z]); else vor.delete(p.id); } else vor.delete(p.id); W.schritt(); }
    const steh = L.orte.filter(o => o.aussen && o.steh[0] !== o.k).length, aussen = L.orte.filter(o => o.aussen).length;
    return { ok: gehProben > 2000 && daneben === 0 && an >= 10 && los >= 10 && sprungAn === 0 && sprungLos === 0 && steh > aussen * 0.8, info: gehProben + ' Proben beim Gehen, ' + daneben + ' daneben (größter Abstand ' + maxDaneben.toFixed(2) + ' m); nah am Spieler: ' + an + ' Ankünfte im Freien, ' + sprungAn + ' mit Sprung, ' + los + '-mal losgegangen, ' + sprungLos + ' mit Sprung (größter ' + maxS.toFixed(2) + ' m; geprüft an ' + m.id + ' ab ' + (zwei * 2 - 0.5) + ' Uhr, dort ' + wieviele + ' Ankünfte in zwei Stunden); Orte im Freien mit Stehplätzen ' + steh + ' von ' + aussen }; });
  pruefe('LE4', 'Stufen: fern in Spielzeit (Weglänge durch 1,4 m/s, ± 2 Spielminuten), nah und mittel in echtem Schritt (1,4 m/s); gleicher Weg', () => {
    const fuss = wege.filter(w => w.modus === 'fuss' && w.laenge > 0); let falsch = 0, maxAb = 0;
    for (const w of fuss) { const soll = w.laenge / T.gehen_m_je_s, ist = w.ende - w.tw, ab = Math.abs(ist - soll) / 60; if (ab > maxAb) maxAb = ab; if (ab > 2) falsch++; }
    // mit Spieler am Markt: nahe Figuren gehen in echtem Schritt
    const { W, L } = welt({ stunde: 7 }); const m = L.orte.find(o => o.id === 'O:platz:markt'); W.stufen.spieler(m.x, m.y); let zuSchnell = 0, nahProben = 0, maxV = 0, nahMittel = 0; const vor = new Map();
    lauf(W, 90, () => { for (const p of L.personen) { if (p.modus !== 'fuss') { vor.delete(p.id); continue; } const st = W.stufen.ist(p.id), v = vor.get(p.id);
      if (st !== 'fern') nahMittel++;
      if (v && v.st !== 'fern' && st !== 'fern') { nahProben++; const g = Math.hypot(p.x - v.x, p.z - v.z) / 2; if (g > maxV) maxV = g; if (g > T.gehen_m_je_s * 1.05 + 0.05) zuSchnell++; }
      vor.set(p.id, { x: p.x, z: p.z, st }); } });
    // volles Kontingent (Bahnhofsvorplatz im Berufsverkehr): wer näher als 400 m am Spieler geht, geht in echtem Schritt und ohne Rucke – auch wenn er auf Stufe „fern“ bleiben muss (Befund 1 der zweiten Prüfung)
    const V_ = welt({ stunde: 6.75 }), vp = V_.L.orte.find(o => o.id === 'O:platz:vorplatz'); V_.W.stufen.spieler(vp.x, vp.y); let fernNah = 0, ruck = 0, maxRuck = 0, vollNah = 0, vollMittel = 0; const letzt = new Map(), gr = V_.W.stufen.grenzen;
    for (let i = 0; i < 75 * RJM; i++) { V_.W.schritt(); if (V_.W.stufen.zahl('nah') >= gr.kontingentNah) vollNah++; if (V_.W.stufen.zahl('mittel') >= gr.kontingentMittel) vollMittel++;
      for (const p of V_.L.personen) { if (p.modus !== 'fuss' || !p.weg) { letzt.delete(p.nr); continue; } const d = Math.hypot(p.x - vp.x, p.z - vp.y); if (d > 400) { letzt.delete(p.nr); continue; }
        const v = letzt.get(p.nr); if (v && v[2] === p.von && v[3] === p.ziel) { const s = Math.hypot(p.x - v[0], p.z - v[1]); if (V_.W.stufen.ist(p.id) === 'fern') fernNah++; if (s > 0.35) { ruck++; if (s > maxRuck) maxRuck = s; } } letzt.set(p.nr, [p.x, p.z, p.von, p.ziel]); } }
    // gleicher Weg: gleiche Strecke in beiden Welten
    const p0 = L.personen[10], w1 = L.wegZwischen(p0.heim, L.ortNr(p0.d.ek)), w2 = A.L.wegZwischen(p0.heim, A.L.ortNr(p0.d.ek));
    return { ok: fuss.length > 4000 && falsch === 0 && nahProben > 200 && zuSchnell === 0 && JSON.stringify(w1) === JSON.stringify(w2) && w1.length > 1 && fernNah > 100 && ruck === 0,
      info: fuss.length + ' Fußwege fern, ' + falsch + ' über 2 Spielminuten daneben (größte Abweichung ' + maxAb.toFixed(1) + ' min); nah/mittel ' + nahProben + ' Proben, ' + zuSchnell + ' zu schnell (schnellste ' + maxV.toFixed(2) + ' m/s); Vorplatz 6:45–8:00 mit vollem Kontingent (nah voll in ' + vollNah + ', mittel voll in ' + vollMittel + ' Runden): ' + fernNah + ' Proben „fern“ näher als 400 m, ' + ruck + ' Rucke über 0,35 m je Runde (zwei Takte der Mittelstufe; größter ' + maxRuck.toFixed(1) + ' m)' };
  });
  pruefe('LE5', 'Zeitsprung: nach 6 Stunden Sprung steht jeder in derselben Planstelle wie nach 6 Stunden Laufen', () => {
    const { W, L } = welt(); const ok0 = W.springe(6 * 3600); let ab = 0, unterwegs = 0, n = 0; const bsp = [];
    L.personen.forEach((p, i) => { const s = stand6[i], j = L.lage(p); n++;
      if (j.block !== s.block) { ab++; if (bsp.length < 3) bsp.push(p.id + ' Planstelle ' + j.block + '/' + s.block); return; }
      if (s.unterwegs) { unterwegs++; if (j.ort !== s.ziel && j.ort !== s.von) { ab++; if (bsp.length < 3) bsp.push(p.id + ' Sprung an ' + j.ort + ', Lauf unterwegs ' + s.von + '→' + s.ziel); } return; }
      if (j.ort !== s.ort && !s.ersatz) { ab++; if (bsp.length < 3) bsp.push(p.id + ' Sprung ' + j.ort + ', Lauf ' + s.ort); } });
    return { ok: ok0 && ab === 0 && n === L.personen.length && W.uhr.t === 6 * 3600, info: n + ' Personen, ' + ab + ' Abweichungen (' + unterwegs + ' im Lauf gerade unterwegs)' + (bsp.length ? ': ' + bsp.join(' · ') : '') };
  });
  pruefe('LE6', 'Speichern um 12 Uhr, in neuer Welt laden, weiterlaufen: gleiche Prüfsumme wie ohne Speichern (jede Spielminute, 300 Minuten lang); veränderte Stände werden abgelehnt oder geheilt', () => {
    const { W, L } = welt(); const r = W.lade(text12); if (!r.ok) return { ok: false, info: 'Laden abgelehnt: ' + r.grund };
    const ist = {}; let m = 720; lauf(W, 300, () => { m++; ist[m] = W.pruefsumme(); });                                   // jede Minute vergleichen: der Plan heilt Abweichungen später von selbst (Befund 4: Unterschied erst 234 Minuten nach dem Laden)
    const ungleich = Object.keys(ist).filter(z => ist[z] !== summen[z]); const kaputt = welt().W.lade(text12.replace('"leute":', '"leute_":'));
    // veränderte Stände (Befund 3): jede dieser Fälschungen muss abgelehnt werden; die letzten zwei kann nur der Lauf heilen (Uhr und Weckerstand passen nicht)
    const N = L.orte.length, D0 = JSON.parse(text7).teile.leute, durch = [], heil = []; const idx = (fn) => D0.p.findIndex(fn);
    const iFuss = idx(a => a.length === 19 && a[7] === 1 && a[17]), iFahrt = idx(a => a.length === 19 && a[7] === 2), iKurz = idx(a => a.length === 7 && a[0] >= 0 && a[0] < N), iOhneErsatz = idx(a => a[3] === -1 && a[4] === -1);
    const versuch = (name, fn, heilen) => { const d = JSON.parse(text7);   /* Stand von 7:05 Uhr: da gehen und fahren viele */ let da = true; try { da = fn(d.teile.leute) !== false; } catch (e) { da = false; } if (!da) { durch.push(name + ' (kein Beispiel im Stand)'); return; } F.siegeln(d);
      const w = welt(); let r, wurf = 0; try { r = w.W.lade(JSON.stringify(d)); } catch (e) { r = { ok: true }; wurf++; }
      if (!heilen) { if (r.ok) durch.push(name + (wurf ? ' (Laden wirft)' : '')); return; }
      for (let i = 0; i < 90 * RJM; i++) { try { w.W.schritt(); } catch (e) { wurf++; } } const jetzt = Math.floor(w.W.uhr.t / 60), liegen = w.L.personen.filter(p => p.w < jetzt).length, starr = w.L.personen.filter(p => p.w > jetzt + 3000).length; if (wurf || liegen || starr) heil.push(name + ': ' + wurf + ' Würfe, ' + liegen + ' ohne Wecker, ' + starr + ' erstarrt (Wecker über zwei Tage voraus)'); };
    versuch('unverändert neu gesiegelt', () => {}, true);
    versuch('zu Fuß ohne Herkunft', d => { if (iFuss < 0) return false; d.p[iFuss][8] = -1; });
    versuch('zu Fuß nach auswärts', d => { if (iFuss < 0) return false; d.p[iFuss][9] = N; });
    versuch('zu Fuß, Weg endet woanders', d => { if (iFuss < 0) return false; const a = d.p[iFuss]; a[17] = [a[17][0]]; a[18] = 0; if (L.orte[a[9]].steh.includes(a[17][0]) || L.orte[a[9]].k === a[17][0]) return false; });
    versuch('zu Fuß, aber nicht bei den Gehern', d => { if (iFuss < 0) return false; d.geher = d.geher.filter(n => n !== iFuss); });
    versuch('zu Fuß ohne Weg und nicht in der Schlange', d => { if (iFuss < 0) return false; d.p[iFuss][17] = null; d.schlange = d.schlange.filter(n => n !== iFuss); });
    versuch('Fahrt ohne Ziel', d => { if (iFahrt < 0) return false; d.p[iFahrt][9] = -1; });
    versuch('steht am Ort, aber bei den Gehern', d => { if (iKurz < 0) return false; d.geher.push(iKurz); });
    versuch('Wecker fehlt', d => { d.p[5][2] = -1; });
    versuch('Wecker in der Vergangenheit', d => { d.p[5][2] = d.letzte - 5; });
    versuch('Ersatzblock ohne Ersatzort', d => { if (iOhneErsatz < 0) return false; d.p[iOhneErsatz][4] = 1; });
    versuch('Mindestaufenthalt ist keine Zahl', d => { d.p[5][6] = 'x'; });
    versuch('fremdes Tor', d => { d.p[5][5] = (d.p[5][5] + 7) % N; });
    versuch('an keinem Ort', d => { if (iKurz < 0) return false; d.p[iKurz][0] = -1; });
    versuch('Wecker 5 000 Minuten voraus', d => { d.letzte += 5000; for (const a of d.p) a[2] += 5000; }, true);
    versuch('Wecker 5 000 Minuten zurück', d => { if (d.letzte < 5000) { d.letzte = 0; for (const a of d.p) a[2] = 1; } else { d.letzte -= 5000; for (const a of d.p) a[2] -= 5000; } }, true);
    return { ok: !ungleich.length && Object.keys(summen).length === 300 && !kaputt.ok && !durch.length && !heil.length, info: 'Prüfsummen jede Minute, 300 Minuten nach dem Laden: ' + (ungleich.length ? 'ungleich ab ' + (ungleich[0] - 720) + ' min (' + ungleich.length + ' Minuten)' : 'alle gleich (' + ist[1020] + ')') + ', Stand ' + Math.round(text12.length / 1024) + ' KB; Stand ohne Teil „leute“ ' + (kaputt.ok ? 'angenommen' : 'abgelehnt') + '; 13 veränderte Stände: ' + (durch.length ? 'angenommen: ' + durch.join(', ') : 'alle abgelehnt') + '; 3 Stände zum Heilen: ' + (heil.length ? heil.join(' · ') : 'laufen ohne Wurf weiter, jeder hat einen Wecker') };
  });
  pruefe('LE7', 'Rechenzeit je Runde mit allen Benannten, Spieler am Markt, 6:30 bis 8:30 Uhr: p99 unter 4 ms', () => {
    const { W, L } = welt({ stunde: 6.5 }); const m = L.orte.find(o => o.id === 'O:platz:markt'); W.stufen.spieler(m.x, m.y); const ms = [];
    lauf(W, 5); for (let i = 0; i < 120 * RJM; i++) { const t = process.hrtime.bigint(); W.schritt(); ms.push(Number(process.hrtime.bigint() - t) / 1e6); }
    ms.sort((a, b) => a - b); const p99 = ms[Math.floor(ms.length * 0.99)], max = ms[ms.length - 1], mittel = ms.reduce((a, b) => a + b, 0) / ms.length;
    return { ok: p99 < 4, info: 'Mittel ' + mittel.toFixed(3) + ' ms, p99 ' + p99.toFixed(2) + ' ms, Spitze ' + max.toFixed(1) + ' ms; Wegsuchen ' + L.messung.wegsuchen + ', im Mittel ' + (L.messung.wegMs / Math.max(1, L.messung.wegsuchen)).toFixed(2) + ' ms' };
  });
  pruefe('LE8', 'Plätze: kein Gastort über seiner Platzzahl', () => ({ ok: proben > 1e6 && ueber === 0, info: ueber + ' Proben über der Platzzahl' }));
  pruefe('LE9', 'Tagesgang der Wege am Werktag: am meisten 7–8 und 16–18 Uhr, am wenigsten 2–5 Uhr; um 3 Uhr mindestens 90 % zu Hause', () => {
    const h = new Array(24).fill(0); for (const w of wege) { const tag = Math.floor(w.t / 86400); if (tag === 1) h[Math.floor((w.t - tag * 86400) / 3600)]++; }
    const sum = h.reduce((a, b) => a + b, 0), rang = h.map((n, i) => [n, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]), top3 = rang.slice(0, 3), nacht = Math.max(h[2], h[3], h[4]);
    const ok = top3.includes(7) && (top3.includes(16) || top3.includes(17)) && nacht < 0.25 * sum / 24 && zuhause3 >= 0.9 && sum > 6000;
    return { ok, info: sum + ' Wege am Dienstag (' + (sum / A.L.personen.length).toFixed(1) + ' je Person); je Stunde ' + h.join(' ') + '; um 3 Uhr zu Hause ' + (100 * zuhause3).toFixed(1) + ' %' };
  });
  pruefe('LE10', 'Nichts hängt ewig: kein Weg länger als 90 Spielminuten; wer nah am Spieler geht, kehrt nicht mitten auf dem Weg um und bleibt nach der Ankunft eine Mindestzeit; ein Fehler bei einer Person hält die anderen nicht auf', () => {
    // mit Spieler am Bahnhofsvorplatz, 6:30 bis 9:30 Uhr (Befund 8): „nah“ heißt hier näher als 300 m
    const { W, L } = welt({ stunde: 6.5 }), m = L.orte.find(o => o.id === 'O:platz:vorplatz'), N = L.orte.length; W.stufen.spieler(m.x, m.y); let umNah = 0, umFern = 0, zuKurz = 0, anNah = 0, kurzBsp = ''; const an = new Map(), nahe = (x, z) => Math.hypot(x - m.x, z - m.y) < 300;
    L.beobachte = (art, p, d) => { if (art === 'weg' && d.umgelenkt) { if (nahe(p.x, p.z)) umNah++; else umFern++; }
      else if (art === 'ankunft') { if (d.ort < N && nahe(L.orte[d.ort].x, L.orte[d.ort].y)) { anNah++; an.set(p.id, W.uhr.t); } else an.delete(p.id); }
      else if (art === 'start') { const t0 = an.get(p.id); an.delete(p.id); if (t0 !== undefined && !L.lage(p).ersatz && W.uhr.t - t0 < (T.mindest_aufenthalt_min || 15) * 60 - 1) { zuKurz++; if (!kurzBsp) kurzBsp = p.id + ' nach ' + ((W.uhr.t - t0) / 60).toFixed(1) + ' min'; } } };
    lauf(W, 180);
    // ein Fehler bei einer Person (Befund 10): die anderen werden weiter geweckt, die Welt meldet den Fehler, nichts wirft nach außen
    const C = welt({ stunde: 6.5 }); lauf(C.W, 10); const defekt = new Set(C.L.personen.filter((p, i) => i % 150 === 7)); for (const p of defekt) { p.ref = null; p.tag = null; } let wurf = 0; for (let i = 0; i < 180 * RJM; i++) { try { C.W.schritt(); } catch (e) { wurf++; } }
    const jetzt = Math.floor(C.W.uhr.t / 60), liegen = C.L.personen.filter(p => !defekt.has(p) && p.w < jetzt).length;
    return { ok: wege.length > 10000 && haengt === 0 && wege.every(w => (w.ende - w.t) / 60 <= 90) && umNah === 0 && anNah >= 50 && zuKurz === 0 && wurf === 0 && liegen === 0 && C.W.fehlerZahl > 0,
      info: wege.length + ' Wege, längster ' + Math.max(laengste, ...wege.slice(0, 50000).map(w => (w.ende - w.t) / 60)).toFixed(0) + ' Spielminuten, ' + haengt + ' Proben über 90; am Vorplatz 6:30–9:30: ' + umNah + ' kehren nah am Spieler um (weit weg ' + umFern + '), ' + anNah + ' Ankünfte in der Nähe, ' + zuKurz + ' gehen vor der Mindestzeit wieder' + (kurzBsp ? ' (' + kurzBsp + ')' : '') + '; ' + defekt.size + ' Personen mit Fehler: ' + wurf + ' Würfe nach außen, ' + liegen + ' andere ohne Wecker, gemeldete Fehler ' + C.W.fehlerZahl };
  });
  // ---------- LE11: Namenlose um den Spieler ----------
  pruefe('LE11', 'Namenlose um den Spieler: Summe je Haus bleibt erhalten; sie entstehen an Türen ab 50 m, im Bild erst ab 70 m; nach einem Schnitt (Sprung) ist die Straße sofort belegt, auch im Bild (ab 12 m); kommt der Spieler in Schritten an, entsteht mitten auf dem Weg niemand im Bild; gehen auf dem Netz; mittags viele, nachts wenige, ohne Spieler keine; Speichern hält sie', () => {
    const { W, L } = welt({ stunde: 11 }); const m = L.orte.find(o => o.id === 'O:platz:markt'), soll = B.orte.map(o => o.n || 0); W.stufen.spieler(m.x, m.y);
    // „im Bild“ für die Prüfung: ein Kegel von 100 Grad nach Osten, 500 m weit, vom Spieler aus
    let sx = m.x, sy = m.y; const imKegel = (x, z) => { const dx = x - sx, dz = z - sy, d = Math.hypot(dx, dz); return d < 500 && d > 0.5 && dx / d > Math.cos(50 * Math.PI / 180); }; W.stufen.setzeImBild(imKegel);
    let falsch = 0, daneben = 0, nah = Infinity, nahErst = Infinity, max = 0, proben = 0, zuViele = 0, entstanden = 0, imBildNeu = 0, imBildFort = 0, nichtTuer = 0, sofort = -1, imBildWeit = 0, schnittImBild = 0, erstOhneSchnitt = 0, erstOhneSchnittImBild = 0, schnitt = true;
    L.beobachte = (art, n, d) => { if (art === 'namenlos') { entstanden++; const e = Math.hypot(n.x - sx, n.z - sy), bild = imKegel(n.x, n.z);
        if (d.erst) { if (e < nahErst) nahErst = e; if (schnitt) { if (bild) schnittImBild++; } else { erstOhneSchnitt++; if (bild) erstOhneSchnittImBild++; } }
        else { if (e < nah) nah = e; if (bild) { if (e < BEL.im_bild_ab_m) imBildNeu++; else imBildWeit++; } if (!L.orte.some(o => Math.abs(o.x - n.x) < 60 && Math.abs(o.y - n.z) < 60 && G.punkte[o.k][0] === n.x && G.punkte[o.k][1] === n.z)) nichtTuer++; } }
      else if (art === 'namenlos_weg' && (d.grund === 'fern' || d.grund === 'weit') && imKegel(n.x, n.z) && Math.hypot(n.x - sx, n.z - sy) < 300) imBildFort++; };
    let steht = 0, bewegt = 0; const vorher = new Map();
    const pruef = () => { const je = new Int32Array(soll.length); for (const n of L.namenlose()) { je[n.heim]++; proben++; if (netzAbstand(n.x, n.z) > 0.05) daneben++; const v = vorher.get(n.nr); if (v) { if (Math.hypot(n.x - v[0], n.z - v[1]) < 1) steht++; else bewegt++; } vorher.set(n.nr, [n.x, n.z]); }
      for (let k = 0; k < soll.length; k++) if (L.namenloseIm(k) + je[k] !== soll[k] || L.namenloseIm(k) < 0) falsch++;
      const n = L.namenlose().length; if (n > max) max = n; if (n > BEL.hoechstens) zuViele++; };
    for (let i = 0; i < 12; i++) W.schritt(); sofort = L.namenlose().length; schnitt = false;             // Spielbeginn am Markt (Schnitt): binnen 0,2 Sekunden belegt, auch im Bild
    lauf(W, 60, pruef); const mittags = L.namenlose().length;
    const text = W.speichere(), s1 = (lauf(W, 3, pruef), W.pruefsumme()); const zwei = welt({ stunde: 11 }); zwei.W.stufen.spieler(m.x, m.y); zwei.W.stufen.setzeImBild(imKegel); const r = zwei.W.lade(text); lauf(zwei.W, 3); const s2 = zwei.W.pruefsumme();
    schnitt = true; sx = 100; sy = 100; W.stufen.spieler(100, 100); lauf(W, 8, pruef); const fort = L.namenlose().length; schnitt = false;   // Sprung weit weg (Hafen West): am Markt bleibt keiner
    // zurück zum Markt in Schritten von 40 m je Runde (kein Schnitt): unterwegs und bei der Ankunft entsteht mitten auf dem Weg niemand im Bild
    { const dx = m.x - 100, dz = m.y - 100, n = Math.ceil(Math.hypot(dx, dz) / 40); for (let i = 1; i <= n; i++) { sx = 100 + dx * i / n; sy = 100 + dz * i / n; W.stufen.spieler(sx, sy); W.schritt(); } for (let i = 0; i < 130; i++) W.schritt(); }   /* ohne Schnitt wird zur nächsten Spielminute belegt (gut zwei Sekunden) */
    const zuFuss = L.namenlose().length; pruef();
    // wieder weg in Schritten von 40 m (kein Schnitt): nach gut zwei Sekunden ist niemand zurückgeblieben, der weit weg und nicht im Bild ist; weiter als 520 m bleibt keiner
    { const dx = 100 - m.x, dz = 100 - m.y, n = Math.ceil(Math.hypot(dx, dz) / 40); for (let i = 1; i <= n; i++) { sx = m.x + dx * i / n; sy = m.y + dz * i / n; W.stufen.spieler(sx, sy); W.schritt(); } for (let i = 0; i < 130; i++) W.schritt(); }
    const zurueck = L.namenlose().filter(n => { const d = Math.hypot(n.x - sx, n.z - sy); return d > 520 || (d > BEL.weg_ab_m + 20 && !imKegel(n.x, n.z)); }).length;
    // Wochentag und Uhrzeit (Befunde 2 und 6): Dienstag, Samstag und Sonntag um 7 Uhr nach der Tabelle des Tages; halb sieben liegt zwischen sechs und sieben
    const tb = BEL.je_1000, w7 = welt({ stunde: 24 + 7 }), ort7 = L.orte.filter(o => o.art === 'haus').filter((o, i) => i % 40 === 0).map(o => [o, w7.L.namenloseSoll(o.x, o.y)]).find(([, s]) => s >= 30 && s <= 90) || [m, 0], q = ort7[0];
    const sollBei = (std) => welt({ stunde: std }).L.namenloseSoll(q.x, q.y), di7 = ort7[1], di6 = sollBei(24 + 6), di630 = sollBei(24 + 6.5), sa7 = sollBei(5 * 24 + 7), so7 = sollBei(6 * 24 + 7);
    const tagOk = di7 >= 30 && Math.abs(sa7 - di7 * tb.samstag[7] / tb.werktag[7]) <= 1.5 && Math.abs(so7 - di7 * tb.sonntag[7] / tb.werktag[7]) <= 1.5 && sa7 !== di7, stundeOk = Math.abs(di630 - (di6 + di7) / 2) <= 1.5 && di630 > di6 && di630 < di7;
    // alles im Bild (Sicht von oben), kein Schnitt (Befund 9): es entstehen trotzdem Leute – an Türen, im Bild erst ab 70 m; und mit zwei Spielern hält jede Tür Abstand zu beiden (Befund 17)
    const O_ = welt({ stunde: 11 }); let oNeu = 0, oNahTuer = 0, oErst = 0, osx = 100, osy = 100, zuNah2 = 0; const zw = [m.x + 60, m.y]; O_.W.stufen.setzeImBild(() => true); O_.W.stufen.spieler(100, 100); for (let i = 0; i < 20; i++) O_.W.schritt();
    { const dx = m.x - 100, dz = m.y - 100, n = Math.ceil(Math.hypot(dx, dz) / 40); for (let i = 1; i <= n; i++) { osx = 100 + dx * i / n; osy = 100 + dz * i / n; O_.W.stufen.spieler(osx, osy); O_.W.schritt(); } }
    const oVor = O_.L.namenlose().filter(n => Math.hypot(n.x - osx, n.z - osy) < 200).length, sucheVor = O_.L.messung.wegsuchen;
    O_.L.beobachte = (art, n, d) => { if (art !== 'namenlos') return; if (d.erst) oErst++; else { oNeu++; if (Math.hypot(n.x - osx, n.z - osy) < BEL.im_bild_ab_m) oNahTuer++; if (O_.W.stufen.spielerL.has('s2') && (Math.hypot(n.x - zw[0], n.z - zw[1]) < BEL.abstand_min_m || Math.hypot(n.x - osx, n.z - osy) < BEL.abstand_min_m)) zuNah2++; } };
    lauf(O_.W, 15); const oDa = O_.L.namenlose().length, oSuchen = O_.L.messung.wegsuchen - sucheVor, oNeu1 = oNeu, oNahTuer1 = oNahTuer; O_.W.stufen.setzeImBild(() => false); O_.W.stufen.spieler(zw[0], zw[1], 's2'); lauf(O_.W, 60);
    const nacht = welt({ stunde: 2.5 }); nacht.W.stufen.spieler(m.x, m.y); lauf(nacht.W, 60); const nachts = nacht.L.namenlose().length;
    const ohne = welt({ stunde: 11 }); lauf(ohne.W, 30); const leer = ohne.L.namenlose().length;
    return { ok: falsch === 0 && daneben === 0 && mittags >= 25 && sofort >= mittags * 0.6 && schnittImBild >= 5 && nah >= BEL.abstand_min_m && nahErst >= 12 && imBildNeu === 0 && erstOhneSchnitt >= 10 && erstOhneSchnittImBild === 0 && imBildFort === 0 && nichtTuer === 0 && entstanden > mittags * 1.5 && zuViele === 0 && nachts < mittags * 0.3 && leer === 0 && fort <= mittags * 0.25 && r.ok && s1 === s2 && proben > 500 && zurueck === 0 && bewegt > 500 && steht <= bewegt * 0.02 && tagOk && stundeOk && oVor < 8 && oNeu1 >= 30 && oNahTuer1 === 0 && oErst === 0 && oSuchen < 1500 && oNeu > oNeu1 + 20 && zuNah2 === 0,
      info: 'mittags ' + mittags + ' (höchstens ' + max + '; gleich nach dem Schnitt ' + sofort + ', davon im Bild ' + schnittImBild + '), nachts ' + nachts + ', ohne Spieler ' + leer + ', nach dem Wegspringen ' + fort + ', in Schritten zurück ' + zuFuss + ' (erste Belegung ohne Schnitt ' + erstOhneSchnitt + ', davon im Bild ' + erstOhneSchnittImBild + '); ' + falsch + ' Häuser mit falscher Summe, ' + daneben + ' neben dem Netz, ' + entstanden + ' entstanden, an Türen im Bild zu nah ' + imBildNeu + ' (im Bild ab 70 m: ' + imBildWeit + '), nicht an einer Tür ' + nichtTuer + ', nächste Tür ' + nah.toFixed(0) + ' m (erste Belegung ' + nahErst.toFixed(0) + ' m), im Bild verschwunden ' + imBildFort + '; Speichern ' + (r.ok ? s1 + ' / ' + s2 : 'abgelehnt: ' + r.grund) + '; nach dem Weggehen in Schritten zurückgeblieben ' + zurueck + '; von Minute zu Minute bewegt ' + bewegt + ', stehen geblieben ' + steht + '; Soll um 7 Uhr (' + q.id + ') Dienstag ' + di7 + ', Samstag ' + sa7 + ', Sonntag ' + so7 + ', Dienstag 6 Uhr ' + di6 + ', 6:30 Uhr ' + di630 + '; alles im Bild, zu Fuß angekommen: vorher ' + oVor + ', nach 15 Minuten ' + oDa + ' (' + oNeu1 + ' aus Türen, ' + oNahTuer1 + ' davon näher als 70 m, ' + oErst + ' mitten auf dem Weg, ' + oSuchen + ' Wegsuchen); mit zweitem Spieler ' + (oNeu - oNeu1) + ' weitere, ' + zuNah2 + ' näher als 50 m an ihm' };
  });
  // ====================== Runde 4: Zeugen, Chronik, Gerüchte (LE12–LE16; vor dem Bau geschrieben, 12.12.) ======================
  // Gebiete im Test: Raster von 150 m. Sichtsperre im Test: eine Wand von West nach Ost, 6 m südlich der Tat (der Kern kennt keine Häuser; im Spiel gibt der Motor die Sicht).
  const GEB = (x, z) => 'R' + Math.floor(x / 150) + '_' + Math.floor(z / 150);
  const draussen = (L, p) => p.modus === 'fuss' || (p.ort >= 0 && p.ort < L.AUS && L.orte[p.ort].aussen);
  function szene(o = {}) {
    const A = welt({ stunde: o.stunde ?? 11, saat: o.saat }), m = B.orte.find(q => q.id === (o.ort || 'O:platz:markt')); A.m = m; A.W.setzeGebiet(GEB);
    if (o.wand) { const zw = m.y + 6, x0 = m.x - 300, x1 = m.x + 300; A.zw = zw;
      A.W.setzeSicht((ax, az, bx, bz) => { const o1 = (bx - ax) * (zw - az) - (bz - az) * (x0 - ax), o2 = (bx - ax) * (zw - az) - (bz - az) * (x1 - ax); return !(o1 * o2 < 0 && (az - zw) * (bz - zw) < 0); }); }
    A.W.stufen.spieler(m.x, m.y); lauf(A.W, o.vorlauf ?? 30); return A; }
  const figuren = (W, L) => { const v = new Map(); for (const p of L.personen) if (draussen(L, p)) v.set(p.id, { x: p.x, z: p.z, st: W.stufen.ist(p.id), n: false, heim: p.heim, von: p.von, ziel: p.dann === L.AUS ? L.AUS : p.ziel, fuss: p.modus === 'fuss', ort: p.ort, weg: p.weg ? p.weg.slice() : null, wi: p.wi });
    for (const n of L.namenlose()) v.set(n.id, { x: n.x, z: n.z, st: W.stufen.ist(n.id), n: true, heim: n.heim, von: n.von, ziel: n.ziel, fuss: true, ort: -1, weg: n.weg.slice(), wi: n.wi }); return v; };
  function tat(A, o) { const { W, L } = A, vor = figuren(W, L), nr = W.ereignisse.melde(o.art || 'test', { x: o.x, z: o.z, tat: true, staerke: o.staerke ?? 1, sicht: o.sicht ?? 30, hoer: o.hoer ?? 50, dauer: 600, opfer: o.opfer }); W.schritt();
    return { nr, vor, e: W.ereignisse.aktiv.find(x => x.nr === nr), runde: W.runde }; }
  function leereStelle(A, r) { const { W, L } = A, f = [...figuren(W, L).values()], s = [...W.stufen.spielerL.values()][0]; for (const q of B.orte) { if (Math.hypot(q.x - s.x, q.y - s.z) < 900) continue; if (f.every(a => Math.hypot(a.x - q.x, a.z - q.y) > r)) return q; } return null; }
  const ferneFigur = (A) => A.L.personen.find(p => draussen(A.L, p) && A.W.stufen.ist(p.id) === 'fern' && Math.hypot(p.x - A.m.x, p.z - A.m.y) > 700);
  const gleich = (a, b) => JSON.stringify(a.slice().sort()) === JSON.stringify(b.slice().sort());
  const ohneRE = () => ({ ok: false, info: 'daten/reaktionen.json fehlt' });
  function annaeherung(L, x, z, knoten, ex, ez, weit) { const d0 = Math.hypot(x - ex, z - ez); let m = d0, rest = weit, ax = x, az = z; for (const k of knoten) { const b = L.punkt(k), l = Math.hypot(b[0] - ax, b[1] - az), n = Math.max(1, Math.ceil(Math.min(l, rest) / 0.5));
    for (let i = 1; i <= n; i++) { const s = Math.min(l, rest) * i / n, qx = ax + (b[0] - ax) * (l ? s / l : 0), qz = az + (b[1] - az) * (l ? s / l : 0), d = Math.hypot(qx - ex, qz - ez); if (d < m) m = d; } rest -= l; if (rest <= 0) break; ax = b[0]; az = b[1]; } return d0 - m; }   // eigene Rechnung in Schritten von 0,5 m

  // ---------- LE12: Zeugen ----------
  pruefe('LE12', 'Zeugen: gesehen nur mit freier Sicht, gehört nur in Hörweite; wer im Haus ist, ist nie Zeuge; nur Zeugen reagieren; weit weg vom Spieler zählt jeder nur als Zahl', () => {
    if (!RE) return ohneRE();
    const A = szene({ wand: true }), { W, L } = A, m = A.m, gem = []; L.beobachte = (art, p, d) => { if (art === 'zeuge') gem.push({ id: p.id, tat: d.tat, gesehen: d.gesehen, reaktion: d.reaktion }); };
    const SICHT = 100, HOER = 150, drin = L.personen.filter(p => p.ort >= 0 && p.ort < L.AUS && !L.orte[p.ort].aussen && Math.hypot(L.orte[p.ort].x - m.x, L.orte[p.ort].y - m.y) < SICHT).map(p => p.id);
    const T1 = tat(A, { x: m.x, z: m.y, staerke: 4, sicht: SICHT, hoer: HOER }), sollG = [], sollH = []; let sollFern = 0, verdeckt = 0; if (!T1.e) return { ok: false, info: 'die Tat ist nicht verteilt worden' };
    for (const [id, f] of T1.vor) { const d = Math.hypot(f.x - m.x, f.z - m.y); if (!f.st) continue; if (f.st === 'fern') { if (d <= HOER) sollFern++; continue; }
      let frei = true; if ((m.y - A.zw) * (f.z - A.zw) < 0) { const xs = m.x + (f.x - m.x) * (A.zw - m.y) / (f.z - m.y); if (xs > m.x - 300 && xs < m.x + 300) frei = false; }   // eigene Rechnung: Schnittpunkt mit der Wand
      if (d <= SICHT && frei) sollG.push(id); else if (d <= HOER) { sollH.push(id); if (d <= SICHT) verdeckt++; } }
    const istG = T1.e.zeugen.filter(z => z.gesehen).map(z => z.id), istH = T1.e.zeugen.filter(z => !z.gesehen).map(z => z.id);
    const g1 = gem.filter(g => g.tat === T1.nr), gemOk = gleich(g1.filter(g => g.gesehen).map(g => g.id), sollG) && gleich(g1.filter(g => !g.gesehen).map(g => g.id), sollH);
    const zeugen = new Set(sollG.concat(sollH)), drinZeuge = drin.filter(id => zeugen.has(id) || g1.some(g => g.id === id)).length, fremd = L.personen.filter(p => p.reak && !zeugen.has(p.id)).length, reagiert = L.personen.filter(p => p.reak).length;
    // zweite Tat an derselben Stelle, zehn Runden später: wer schon reagiert, behält seine Reaktion und würfelt nicht noch einmal
    const schon = new Map(L.personen.filter(p => p.reak).map(p => [p.id, p.reak.art + '|' + p.reak.tat + '|' + p.reak.bis])); for (let i = 0; i < 10; i++) W.schritt(); const Tb = tat(A, { x: m.x, z: m.y, staerke: 4, sicht: SICHT, hoer: HOER }), gb = gem.filter(g => g.tat === Tb.nr);
    const doppelt = gb.filter(g => schon.has(g.id) && g.reaktion !== null).length + L.personen.filter(p => schon.has(p.id) && p.reak && schon.get(p.id) !== p.reak.art + '|' + p.reak.tat + '|' + p.reak.bis).length, nochmal = gb.filter(g => schon.has(g.id)).length, neuGew = gb.filter(g => !schon.has(g.id) && g.reaktion !== null).length;
    const fernP = ferneFigur(A); let fernOk = false, fernInfo = 'keine ferne Figur gefunden';
    if (fernP) { const vorher = gem.length, T2 = tat(A, { x: fernP.x + 1, z: fernP.z, staerke: 4, sicht: 40, hoer: 80 }); fernOk = !!T2.e && T2.e.zeugen.length === 0 && T2.e.zeugenFern >= 1 && gem.length === vorher && !fernP.reak; fernInfo = 'weit weg: ' + (T2.e ? T2.e.zeugen.length + ' einzeln, ' + T2.e.zeugenFern + ' als Zahl' : 'kein Ereignis') + ', ' + (gem.length - vorher) + ' Reaktionen'; }
    return { ok: gleich(istG, sollG) && gleich(istH, sollH) && T1.e.zeugenFern === sollFern && gemOk && sollG.length >= 5 && sollH.length >= 5 && verdeckt >= 2 && drin.length > 0 && drinZeuge === 0 && fremd === 0 && reagiert > 0 && nochmal >= 5 && doppelt === 0 && neuGew >= 3 && fernOk && W.fehlerZahl === 0,
      info: 'gesehen ' + istG.length + ' (Soll ' + sollG.length + '), gehört ' + istH.length + ' (Soll ' + sollH.length + ', davon ' + verdeckt + ' in Sichtweite hinter der Wand), fern ' + T1.e.zeugenFern + ' (Soll ' + sollFern + '); gemeldete Zeugen ' + g1.length + (gemOk ? ' gleich' : ' UNGLEICH') + '; im Haus in Sichtweite ' + drin.length + ', davon Zeuge ' + drinZeuge + '; reagiert ' + reagiert + ', davon kein Zeuge ' + fremd + '; zweite Tat: ' + nochmal + ' reagierten schon, davon neu gewürfelt ' + doppelt + ', die übrigen ' + neuGew + ' würfeln neu; ' + fernInfo + '; Fehler der Welt ' + W.fehlerZahl + (W.fehlerListe[0] ? ' (' + W.fehlerListe[0] + ')' : '') };
  });

  // ---------- LE13: Chronik ----------
  pruefe('LE13', 'Chronik: Tat mit Zeugen steht einzeln darin, alle Zeugen sind Benannte; Tat ohne Zeugen steht nicht darin; nach einer Spielwoche nur noch als Zahl je Gebiet', () => {
    if (!RE) return ohneRE();
    const A = szene({ wand: true }), { W, L } = A, m = A.m, g0 = GEB(m.x, m.y);
    const T1 = tat(A, { x: m.x, z: m.y, staerke: 2, sicht: 60, hoer: 110 }); if (!T1.e) return { ok: false, info: 'die Tat ist nicht verteilt worden' };
    const k1 = W.chronik.taten.find(k => k.nr === T1.nr), ids = new Set(L.personen.map(p => p.id)), zG = T1.e.zeugen.filter(z => z.gesehen).map(z => z.id), zH = T1.e.zeugen.filter(z => !z.gesehen).map(z => z.id);
    const eintragOk = !!k1 && k1.gebiet === g0 && k1.staerke === 2 && k1.t === T1.e.t && JSON.stringify(k1.gesehen) === JSON.stringify(zG) && JSON.stringify(k1.gehoert) === JSON.stringify(zH);
    const alle = k1 ? k1.gesehen.concat(k1.gehoert) : [], unbekannt = alle.filter(id => !ids.has(id)).length, warNamenlos = alle.filter(id => T1.vor.get(id) && T1.vor.get(id).n).length, nochNamenlos = L.namenlose().filter(n => alle.includes(n.id)).length;
    const leer = leereStelle(A, 250); let ohneOk = false; if (leer) { const T2 = tat(A, { x: leer.x, z: leer.y, staerke: 2, sicht: 60, hoer: 110 }); ohneOk = !!T2.e && T2.e.zeugen.length === 0 && T2.e.zeugenFern === 0 && !W.chronik.taten.some(k => k.nr === T2.nr); }
    const fernP = ferneFigur(A); let fernOk = false, g3 = null; if (fernP) { g3 = GEB(fernP.x + 1, fernP.z); const T3 = tat(A, { x: fernP.x + 1, z: fernP.z, staerke: 3, sicht: 40, hoer: 80 }), k3 = W.chronik.taten.find(k => k.nr === T3.nr); fernOk = !!k3 && k3.fern >= 1 && k3.gesehen.length === 0 && k3.gehoert.length === 0; }
    W.springe(7 * 86400 - 1800 - (W.uhr.t - T1.e.t)); lauf(W, 2); const nochDa = W.chronik.taten.some(k => k.nr === T1.nr), zahlVor = W.chronik.gebiete[g0] || 0;
    W.springe(3600); lauf(W, 2); const gefaltet = !W.chronik.taten.some(k => k.nr === T1.nr), zahl = W.chronik.gebiete[g0] || 0, zahl3 = g3 ? (W.chronik.gebiete[g3] || 0) : 0;
    return { ok: eintragOk && alle.length >= 8 && unbekannt === 0 && warNamenlos >= 3 && nochNamenlos === 0 && ohneOk && fernOk && nochDa && zahlVor === 0 && gefaltet && zahl === 2 && (g3 === g0 || zahl3 === 3) && W.fehlerZahl === 0,
      info: 'Eintrag ' + (eintragOk ? 'stimmt' : 'FALSCH') + ' (' + (k1 ? k1.gesehen.length + ' gesehen, ' + k1.gehoert.length + ' gehört' : 'fehlt') + '); Zeugen ohne Person ' + unbekannt + ', vorher namenlos ' + warNamenlos + ', davon noch namenlos ' + nochNamenlos + '; ohne Zeugen ' + (ohneOk ? 'kein Eintrag' : 'FALSCH') + '; nur ferne Zeugen ' + (fernOk ? 'als Zahl im Eintrag' : 'FALSCH') +
        '; nach 7 Tagen weniger 30 Minuten ' + (nochDa ? 'einzeln' : 'FEHLT') + ' (Zahl ' + zahlVor + '), eine Stunde später ' + (gefaltet ? 'gefaltet' : 'NOCH EINZELN') + ', Zahl im Gebiet ' + zahl + ' (Soll 2); Fehler der Welt ' + W.fehlerZahl + (W.fehlerListe[0] ? ' (' + W.fehlerListe[0] + ')' : '') };
  });

  // ---------- LE14: Gerüchte ----------
  // Eigene Buchführung: jede Tat mit Zeugen ist ein Beitrag im Gebiet der Tat; jede Ankunft eines Zeugen an einem Ort (die nächsten „orte“, höchstens „bis_std“ lang) ein Beitrag dort.
  function buchhaltung(A) { const { W, L } = A, RG = RE.geruecht, WOCHE = RG.woche_std * 3600, H = { buch: [], rest: new Map(), ank: [], falschOrt: 0, tragen: 0 };
    L.beobachte = (art, p, d) => { if (art === 'ankunft' && d.ort !== L.AUS) { H.ank.push([p.id, d.ort, W.uhr.t]); if (p.ort !== d.ort) H.falschOrt++; } };
    const trag = (id, ort, t) => { const l = H.rest.get(id); if (!l) return; const g = GEB(L.orte[ort].x, L.orte[ort].y); for (const c of l) if (c.n > 0 && t <= c.bis) { c.n--; H.buch.push([g, c.w, t]); H.tragen++; } };
    H.verarbeite = () => { for (const a of H.ank) trag(a[0], a[1], a[2]); H.ank.length = 0; };
    H.eintrag = (Tt, st) => { H.verarbeite(); if (!Tt.e.zeugen.length && !Tt.e.zeugenFern) return; H.buch.push([GEB(Tt.e.x, Tt.e.z), st * RG.je_staerke, Tt.e.t]); for (const z of Tt.e.zeugen) { if (!H.rest.has(z.id)) H.rest.set(z.id, []); H.rest.get(z.id).push({ w: st * RG.je_zeuge, n: RG.orte, bis: Tt.e.t + RG.bis_std * 3600 }); } };
    H.vergleich = () => { H.verarbeite(); const ist = L.geruechte(), soll = {}, gew = {}, t = W.uhr.t; for (const [g, w, t0] of H.buch) { const f = Math.max(0, Math.min(1, 1 - (t - t0) / WOCHE)); if (f > 0) { soll[g] = (soll[g] || 0) + w * f; gew[g] = (gew[g] || 0) + w; } }
      let ab = 0, erste = ''; for (const g of new Set(Object.keys(ist).concat(Object.keys(soll)))) { const a = ist[g] || 0, b = soll[g] || 0; if (Math.abs(a - b) > (gew[g] || 0) / RG.woche_std + 1e-6 || Math.abs(L.geruecht(g) - a) > 1e-9) { ab++; if (!erste) erste = g + ': ist ' + a.toFixed(3) + ', Soll ' + b.toFixed(3); } } return { ab, erste, gebiete: Object.keys(ist).length, sollGebiete: Object.keys(soll).length }; };
    H.sprung = (sek) => { H.verarbeite(); const von = W.uhr.t; W.springe(sek); const pm = new Map(L.personen.map(p => [p.id, p])); for (const [id, l] of H.rest) { const p = pm.get(id); if (!(p && p.ort >= 0 && p.ort < L.AUS)) continue; const g = GEB(L.orte[p.ort].x, L.orte[p.ort].y);
      for (const c of l) if (c.n > 0 && von <= c.bis) { c.n--; H.buch.push([g, c.w, Math.min(c.bis, W.uhr.t)]); H.tragen++; } } };   // Zeitsprung: der Ort danach zählt als eine Ankunft – auch wenn die Frist im Sprung abläuft (Nachtrag 11); gebucht zur Zeit des Ablaufs
    return H; }
  pruefe('LE14', 'Gerücht: steigt im Gebiet der Tat und dort, wo Zeugen danach ankommen, sonst nirgends; ohne Zeugen gar nicht; sinkt gleichmäßig, nach einer Spielwoche 0', () => {
    if (!RE) return ohneRE();
    const RG = RE.geruecht, A = szene({}), { W, L } = A, m = A.m, H = buchhaltung(A), g0 = GEB(m.x, m.y);
    const T1 = tat(A, { x: m.x, z: m.y, staerke: 2, sicht: 60, hoer: 110 }); if (!T1.e) return { ok: false, info: 'die Tat ist nicht verteilt worden' }; H.eintrag(T1, 2); const v0 = H.vergleich(), sofort = L.geruecht(g0);
    const leer = leereStelle(A, 250); let ohneOk = false; if (leer) { const T2 = tat(A, { x: leer.x, z: leer.y, staerke: 4, sicht: 60, hoer: 110 }); H.eintrag(T2, 4); ohneOk = T2.e.zeugen.length === 0 && T2.e.zeugenFern === 0 && H.vergleich().ab === 0 && L.geruecht(GEB(leer.x, leer.y)) === 0; }
    lauf(W, 360); const v2 = H.vergleich(), tragen2 = H.tragen;
    H.sprung(T1.e.t + 3.5 * 86400 - W.uhr.t); const v3 = H.vergleich(), halb = L.geruecht(g0);
    H.sprung(4 * 86400); lauf(W, 2); const v4 = H.vergleich(); H.sprung(RG.bis_std * 3600 + 7200); lauf(W, 2); const ende = Object.keys(L.geruechte()).length, endeG0 = L.geruecht(g0);   // was im Sprung weitergetragen wurde, zählt ab dem Ablauf der Frist eine Woche lang
    // zweite Welt: Zeitsprung gleich nach der Tat
    const Bz = szene({}), Hb = buchhaltung(Bz), Tb = tat(Bz, { x: m.x, z: m.y, staerke: 2, sicht: 60, hoer: 110 }); Hb.eintrag(Tb, 2); Hb.sprung(2 * 3600); const vb = Hb.vergleich(), tragenB = Hb.tragen;
    return { ok: Math.abs(sofort - 2 * RG.je_staerke) < 0.02 && v0.ab === 0 && v0.gebiete === 1 && ohneOk && v2.ab === 0 && tragen2 >= 5 && v2.gebiete >= 2 && v3.ab === 0 && halb > 0 && v4.ab === 0 && ende === 0 && endeG0 === 0 && vb.ab === 0 && tragenB >= 5 && H.falschOrt === 0 && W.fehlerZahl === 0 && Bz.W.fehlerZahl === 0,
      info: 'gleich nach der Tat ' + sofort.toFixed(2) + ' im Gebiet der Tat (Soll ' + 2 * RG.je_staerke + '), ' + v0.gebiete + ' Gebiet; ohne Zeugen ' + (ohneOk ? 'nichts' : 'FALSCH') + '; nach 6 Stunden ' + v2.gebiete + ' Gebiete (Soll ' + v2.sollGebiete + '), ' + tragen2 + '-mal weitergetragen, ' + v2.ab + ' Abweichungen' + (v2.erste ? ' (' + v2.erste + ')' : '') +
        '; nach 3,5 Tagen ' + halb.toFixed(2) + ', ' + v3.ab + ' Abweichungen' + (v3.erste ? ' (' + v3.erste + ')' : '') + '; nach 7,5 Tagen ' + v4.gebiete + ' Gebiete und ' + v4.ab + ' Abweichungen, nach 8,6 Tagen ' + ende + ' Gebiete; Zeitsprung gleich nach der Tat: ' + tragenB + '-mal getragen, ' + vb.ab + ' Abweichungen' + (vb.erste ? ' (' + vb.erste + ')' : '') + '; Ankunft am falschen Ort ' + H.falschOrt + '; Fehler der Welt ' + (W.fehlerZahl + Bz.W.fehlerZahl) + (W.fehlerListe[0] ? ' (' + W.fehlerListe[0] + ')' : '') };
  });

  // ---------- LE15: Reaktionen ----------
  pruefe('LE15', 'Reaktion je Temperament nach Tabelle; weitergehen, gaffen, fliehen und melden gehen tun, was sie sollen; alle bleiben auf dem Gehwegnetz', () => {
    if (!RE) return ohneRE();
    // Teil 1, Anteile: je Stelle eine Tat, abwechselnd klein und hart; gezählt je Temperament, Stärke und gesehen/gehört
    const A = welt({ stunde: 10 }), zaehl = {}, stellen = []; A.W.setzeGebiet(GEB); let stark = 'klein';
    for (const q of B.orte.filter(q => q.art === 'haus' && q.b > 0).sort((a, b) => b.b - a.b || (a.id < b.id ? -1 : 1))) { if (stellen.every(o => Math.hypot(o.x - q.x, o.y - q.y) > 350)) stellen.push(q); if (stellen.length === 24) break; }
    A.L.beobachte = (art, p, d) => { if (art !== 'zeuge' || !d.reaktion) return; const k = (d.gesehen ? 'gesehen' : 'gehoert') + '|' + p.d.t + '|' + stark, z = (zaehl[k] = zaehl[k] || { n: 0, weiter: 0, gaffen: 0, melden: 0, fliehen: 0 }); z.n++; z[d.reaktion]++; };
    for (let durchgang = 0; durchgang < 4; durchgang++) stellen.forEach((q, i) => { const [x, z] = G.punkte[q.k], hart = (i + durchgang) % 2 === 1; A.W.stufen.spieler(x, z); lauf(A.W, 5); stark = hart ? 'hart' : 'klein'; tat(A, { x, z, staerke: hart ? 4 : 1, sicht: 130, hoer: 190 }); });
    let ab = 0, duenn = 0, nullBruch = 0, kleinste = Infinity, groesste = 0, erste = '';
    for (const art of ['gesehen', 'gehoert']) for (const t of B.regeln.temperamente) for (const st of ['klein', 'hart']) { const z = zaehl[art + '|' + t + '|' + st], tab = RE.reaktion[art][t][st]; if (!z || z.n < 40) { duenn++; continue; } kleinste = Math.min(kleinste, z.n);
      for (const r of ['weiter', 'gaffen', 'melden', 'fliehen']) { const d = Math.abs(z[r] / z.n - tab[r]); if (d > groesste) groesste = d; if (d > 0.05 + 3 * Math.sqrt(tab[r] * (1 - tab[r]) / z.n)) { ab++; if (!erste) erste = art + ', ' + t + ', ' + st + ', ' + r + ': ' + (z[r] / z.n).toFixed(2) + ' statt ' + tab[r]; } if (tab[r] === 0 && z[r] > 0) nullBruch++; } }
    // Teil 2, Verhalten: eine harte Tat am Markt, einmal um 11:30 Uhr (fast alle gehen) und einmal um 17:30 Uhr (viele stehen auf dem Platz); jeder Zeuge wird 600 echte Sekunden verfolgt
    const V = T.gehen_m_je_s, RUNDEN = 36000, minR = RE.gaffen_min[0] * RJM, maxR = RE.gaffen_min[1] * RJM, BLICK = 60;
    const meldeOrte = B.orte.map((q, k) => [q, k]).filter(([q]) => q.art === 'telefonzelle' || q.id === 'O:wache'), naechste = (x, z) => { let b = -1, e = Infinity; for (const [q, k] of meldeOrte) { const d = Math.hypot(q.x - x, q.y - z); if (d < e) { e = d; b = k; } } return b; };
    function verhalten(stunde) {
      const S = szene({ stunde }), W = S.W, L = S.L, m = S.m, wer = new Map(), Z = { n: {}, falsch: {}, fehler: 0, daneben: 0, gehProben: 0, erste: '' }, merk = (art, w, was) => { Z.falsch[art] = (Z.falsch[art] || 0) + 1; if (!Z.erste) Z.erste = stunde + ' Uhr, ' + art + ' ' + w.p.id + ': ' + was; };
      L.beobachte = (art, p, d) => { const w = wer.get(p && p.id);
        if (art === 'zeuge') wer.set(p.id, { p, reaktion: d.reaktion, gesehen: d.gesehen, vmax: 0, stand: -1, naeher: 0, weiter10: null });
        else if (!w) return; else if (art === 'gemeldet') w.gemeldet = { ort: d.ort, runde: W.runde, da: p.ort === d.ort };
        else if (art === 'ankunft') { if (!w.ank) w.ank = { ort: d.ort, runde: W.runde }; }
        else if (art === 'start') { if (!w.start) w.start = { runde: W.runde, ziel: d.ziel }; if (w.ank && !w.ank.start && W.runde > w.ank.runde) w.ank.start = W.runde; if (w.gemeldet && !w.gemeldet.start) w.gemeldet.start = W.runde; } };
      const Tt = tat(S, { x: m.x, z: m.y, staerke: 4, sicht: 60, hoer: 110 }), r0 = W.runde; if (!Tt.e) { Z.fehler++; return Z; }
      for (const [id, w] of wer) { const f = Tt.vor.get(id); w.f = f; w.d0 = Math.hypot(f.x - m.x, f.z - m.y); w.lx = w.p.x; w.lz = w.p.z; w.lfuss = w.p.modus === 'fuss'; w.zielGleich = w.p.modus === 'fuss' && (w.p.dann === L.AUS ? L.AUS : w.p.ziel) === f.ziel; w.reakArt = w.p.reak ? w.p.reak.art : null; w.reakRunden = w.p.reak ? (w.p.reak.bis - Tt.e.t) / 60 * RJM : 0; w.tun = w.p.tun;
        w.gedreht = f.fuss && w.p.modus === 'fuss' && f.ziel !== f.von && w.p.ziel === f.von && w.p.dann !== L.AUS; }
      for (let r = 1; r <= RUNDEN; r++) { W.schritt();
        for (const w of wer.values()) { const p = w.p;
          if (w.stand < 0 && Math.hypot(p.x - w.f.x, p.z - w.f.z) > 0.25) w.stand = r;                                 // erste Bewegung weg von der Stelle der Tatzeit (die Tatrunde selbst darf einen Schritt haben)
          if (r <= 1170 && p.modus === 'fuss') { const d = Math.hypot(p.x - m.x, p.z - m.y); if (w.d0 - d > w.naeher) w.naeher = w.d0 - d; if (r === 600) w.weiter10 = d - w.d0; }   /* 1 170 Runden: so lange braucht der Laufschritt für 60 m */
          if (r % 60 === 0) { const fuss = p.modus === 'fuss' && Math.hypot(p.x - m.x, p.z - m.y) < 430;               // Tempo nur in der Nähe des Spielers messen; weiter weg reist jeder in Spielzeit
            if (fuss && w.lfuss) { const v = Math.hypot(p.x - w.lx, p.z - w.lz); if (v > w.vmax) w.vmax = v; if (p.reak && p.reak.art === 'fliehen' && v > (w.vflieh || 0)) w.vflieh = v; }
            if (fuss && p.weg) { Z.gehProben++; let d = netzAbstand(p.x, p.z); if (d > 0.05) d = Math.min(d, stichAbstand(L, p), stichAbstand(L, { x: p.x, z: p.z, von: w.f.ziel, ziel: w.f.ort })); if (d > 0.05) Z.daneben++; }
            w.lx = p.x; w.lz = p.z; w.lfuss = fuss; } } }
      for (const w of wer.values()) { const a = w.reaktion, f = w.f, k = a + (f.fuss ? ' im Gehen' : ' im Stehen'); if (!a) continue; Z.n[k] = (Z.n[k] || 0) + 1;
        if (a === 'weiter') { if (f.fuss && !w.zielGleich) merk(a, w, 'anderes Ziel'); if (w.reakArt) merk(a, w, 'reagiert doch'); if (w.vmax > V * 1.12) merk(a, w, 'zu schnell'); }
        else if (a === 'gaffen') { if (w.reakArt !== 'gaffen') merk(a, w, 'keine Reaktion gemerkt'); if (f.fuss && !(w.stand >= minR - 6 && w.stand <= maxR + 130)) merk(a, w, 'steht ' + w.stand + ' Runden statt ' + minR + ' bis ' + maxR); else if (f.fuss && Math.abs(w.stand - w.reakRunden) > 130) merk(a, w, 'steht ' + w.stand + ' Runden, seine Gaffzeit sind ' + Math.round(w.reakRunden));   /* jeder bis zum Ende seiner eigenen Gaffzeit – nicht bis zur vollen Stunde, wenn alles Abgelaufene wegfällt */ if (!f.fuss && w.start && w.start.runde - r0 < minR - 6) merk(a, w, 'geht nach ' + (w.start.runde - r0) + ' Runden los'); }
        else if (a === 'fliehen') { if (w.vmax > V * RE.fliehen_tempo * 1.12) merk(a, w, 'zu schnell'); if (w.weiter10 !== null && !((w.vflieh || 0) > V * 1.5)) merk(a, w, 'läuft nicht'); if (w.tun !== 'flieht') merk(a, w, 'Tätigkeit ' + w.tun);
          if (!f.fuss) { Z.stehFlieht = (Z.stehFlieht || 0) + 1; const p = w.p, wx = f.x - m.x, wz = f.z - m.y, wl = Math.hypot(wx, wz) || 1, weg = (k) => { const o = L.orte[k]; return ((o.x - f.x) * wx + (o.y - f.z) * wz) / ((Math.hypot(o.x - f.x, o.y - f.z) || 1) * wl); };   // eigene Rechnung: wie sehr führt die Luftlinie zum Ort von der Tat weg (1 = genau weg, -1 = genau hin)
            const kand = [p.heim, p.ref.ek, p.ref.ki, p.ref.kn, p.ref.ar].filter(k => k >= 0 && k < L.AUS && !L.orte[k].aussen && k !== f.ort), beste = Math.max(...kand.map(weg)), soll = weg(p.heim) > 0.3 ? [p.heim] : kand.filter(k => weg(k) >= beste - 1e-9);
            if (!w.start || w.start.runde - r0 > 1) merk(a, w, 'läuft nicht gleich los'); else { if (!soll.includes(w.start.ziel)) merk(a, w, 'läuft zum falschen Ort (' + w.start.ziel + ' statt ' + soll.join('/') + ')'); if (weg(w.start.ziel) > 0) Z.stehWeg = (Z.stehWeg || 0) + 1; if (w.start.ziel !== p.heim) Z.stehAnders = (Z.stehAnders || 0) + 1; } if (w.ank && w.start && w.ank.ort !== w.start.ziel) merk(a, w, 'kommt woanders an'); }
          else if (f.weg && f.weg.length > 1) { const i = Math.min(f.wi, f.weg.length - 2), vor = annaeherung(L, f.x, f.z, f.weg.slice(i + 1), m.x, m.y, BLICK), zur = annaeherung(L, f.x, f.z, f.weg.slice(0, i + 1).reverse(), m.x, m.y, BLICK), knapp = Math.abs(vor - 1) < 0.5 || (vor > 1 && Math.abs(zur - vor) < 0.5);
            Z.flWeg = (Z.flWeg || 0) + 1; if (w.gedreht) Z.gedreht = (Z.gedreht || 0) + 1; if (knapp) Z.knapp = (Z.knapp || 0) + 1; if (Math.min(vor, zur) > 3) Z.beide = (Z.beide || 0) + 1;
            if (!knapp && w.gedreht !== (vor > 1 && zur < vor)) merk(a, w, 'falsch entschieden (weiter ' + vor.toFixed(1) + ' m, zurück ' + zur.toFixed(1) + ' m auf die Tat zu, ' + (w.gedreht ? 'umgedreht' : 'nicht umgedreht') + ')');   // von den zwei Wegen der, der in den nächsten 60 m weniger auf die Tat zuführt
            if (w.naeher > Math.min(vor, zur) + 3) merk(a, w, 'kommt der Tat ' + w.naeher.toFixed(1) + ' m näher'); if (w.weiter10 !== null) (Z.gewinn = Z.gewinn || []).push(w.weiter10); }
          if (w.ank) { Z.flAn = (Z.flAn || 0) + 1; if (w.ank.ort < L.AUS && !L.orte[w.ank.ort].gast && w.ank.start && w.ank.start - w.ank.runde < RE.fliehen_bleib_min * RJM - 6) merk(a, w, 'bleibt nur ' + (w.ank.start - w.ank.runde) + ' Runden am Ziel'); } }
        else if (a === 'melden') { if (w.tun !== 'meldet' && !w.gemeldet) merk(a, w, 'Tätigkeit ' + w.tun); if (!w.gemeldet) merk(a, w, 'kommt nicht an'); else { if (!w.gemeldet.da || w.gemeldet.ort !== naechste(f.x, f.z)) merk(a, w, 'falscher Ort'); if (w.gemeldet.start && w.gemeldet.start - w.gemeldet.runde < RE.melden_min * RJM - 6) merk(a, w, 'bleibt zu kurz'); if (f.ort !== w.gemeldet.ort) { Z.meldZeit = (Z.meldZeit || 0) + 1; if (!w.gemeldet.start || w.gemeldet.start - w.gemeldet.runde > (RE.melden_min + 2) * RJM) merk(a, w, 'bleibt ' + (w.gemeldet.start ? w.gemeldet.start - w.gemeldet.runde : 'über ' + (r0 + RUNDEN - w.gemeldet.runde)) + ' Runden am Meldeort statt ' + RE.melden_min * RJM); } } if (w.vmax > V * 1.12) merk(a, w, 'zu schnell'); }
        if (w.p.reak && w.p.reak.art !== 'gaffen' && w.p.modus !== 'fuss') merk(a, w, 'Reaktion hängt'); }   // wer nicht mehr geht, reagiert auch nicht mehr
      Z.fehler = W.fehlerZahl; Z.fehlerText = W.fehlerListe[0] || ''; return Z; }
    const V1 = verhalten(11), V2 = verhalten(17), N = (k) => (V1.n[k] || 0) + (V2.n[k] || 0), FA = (k) => (V1.falsch[k] || 0) + (V2.falsch[k] || 0), S_ = (k) => (V1[k] || 0) + (V2[k] || 0), gewinn = (V1.gewinn || []).concat(V2.gewinn || []).sort((a, b) => a - b), mitte = gewinn.length ? gewinn[gewinn.length >> 1] : 0;
    const genug = ['weiter', 'gaffen', 'fliehen', 'melden'].every(a => N(a + ' im Gehen') >= 5 && N(a + ' im Stehen') >= 1), falsch = FA('weiter') + FA('gaffen') + FA('fliehen') + FA('melden');
    return { ok: duenn === 0 && ab === 0 && nullBruch === 0 && genug && falsch === 0 && S_('gedreht') >= 1 && gewinn.length >= 3 && mitte >= 12 && S_('flAn') >= 3 && S_('meldZeit') >= 5 && S_('daneben') === 0 && S_('gehProben') > 500 && V1.fehler + V2.fehler + A.W.fehlerZahl === 0,
      info: 'Anteile: ' + Object.values(zaehl).reduce((s, z) => s + z.n, 0) + ' Reaktionen in 16 Feldern (kleinstes ' + kleinste + '), ' + duenn + ' Felder zu dünn, ' + ab + ' Abweichungen' + (erste ? ' (' + erste + ')' : '') + ', größte ' + groesste.toFixed(2) + ', trotz Anteil 0 gewählt ' + nullBruch +
        '; Verhalten (im Gehen/im Stehen): weiter ' + N('weiter im Gehen') + '/' + N('weiter im Stehen') + ' (falsch ' + FA('weiter') + '), gaffen ' + N('gaffen im Gehen') + '/' + N('gaffen im Stehen') + ' (falsch ' + FA('gaffen') + '), fliehen ' + N('fliehen im Gehen') + '/' + N('fliehen im Stehen') + ' (falsch ' + FA('fliehen') + '; umgedreht ' + S_('gedreht') + ' von ' + S_('flWeg') + ', knapp ' + S_('knapp') + ', beide Wege führen zur Tat ' + S_('beide') + ', nach 10 s in der Mitte ' + mitte.toFixed(0) + ' m weiter weg, angekommen ' + S_('flAn') + '; aus dem Stand: ' + S_('stehWeg') + ' von ' + S_('stehFlieht') + ' laufen von der Tat weg, ' + S_('stehAnders') + ' nicht nach Hause), melden ' + N('melden im Gehen') + '/' + N('melden im Stehen') + ' (falsch ' + FA('melden') + '; Dauer gemessen bei ' + S_('meldZeit') + ')' +
        (V1.erste || V2.erste ? '; erster Befund: ' + (V1.erste || V2.erste) : '') + '; neben dem Netz ' + S_('daneben') + ' von ' + S_('gehProben') + '; Fehler der Welt ' + (V1.fehler + V2.fehler + A.W.fehlerZahl) + (V1.fehlerText || V2.fehlerText ? ' (' + (V1.fehlerText || V2.fehlerText) + ')' : '') };
  });

  // ---------- LE16: Namenlose werden benannt ----------
  pruefe('LE16', 'Namenloser Zeuge oder Opfer wird benannt: gleiche Kennung, gleiches Haus, Schicht, Tagesplan; Summe je Haus bleibt; geht seinen Weg zu Ende; gleicher Startwert, gleiche Leute; Speichern und Laden', () => {
    if (!RE) return ohneRE();
    const baue = () => { const A = szene({}), { W, L } = A, m = A.m; A.basis = L.personen.length; A.gem = new Map(); A.ank = new Map(); L.beobachte = (art, p, d) => { if (art === 'zeuge') A.gem.set(p.id, d.reaktion); else if (art === 'ankunft' && !A.ank.has(p.id)) A.ank.set(p.id, d.ort); };
      A.summeFalsch = () => { const je = new Map(); for (const p of L.personen) je.set(p.heim, (je.get(p.heim) || 0) + 1); for (const n of L.namenlose()) je.set(n.heim, (je.get(n.heim) || 0) + 1); let f = 0; B.orte.forEach((q, k) => { if (q.art === 'haus' && (je.get(k) || 0) + L.namenloseIm(k) !== (q.b || 0)) f++; }); return f; };
      A.f0 = A.summeFalsch(); const op = L.namenlose().filter(n => { const d = Math.hypot(n.x - m.x, n.z - m.y); return d > 115 && d < 185 && W.stufen.ist(n.id) && W.stufen.ist(n.id) !== 'fern'; }).sort((a, b) => a.nr - b.nr)[0]; A.opfer = op ? op.id : null;
      const t0 = performance.now(); A.T1 = tat(A, { x: m.x, z: m.y, staerke: 4, sicht: 60, hoer: 110, opfer: A.opfer || undefined }); A.tatMs = performance.now() - t0; return A; };
    const A = baue(), { W, L } = A, T1 = A.T1, basis = A.basis; if (!T1.e) return { ok: false, info: 'die Tat ist nicht verteilt worden' };
    const neu = L.personen.slice(basis), sollIds = T1.e.zeugen.filter(z => T1.vor.get(z.id) && T1.vor.get(z.id).n).map(z => z.id).concat(A.opfer ? [A.opfer] : []), idsOk = gleich(neu.map(p => p.id), sollIds);
    const schichtHaus = new Map(); for (const d of B.personen) if (!schichtHaus.has(d.h)) schichtHaus.set(d.h, d.s);
    const LAGEN = ['arbeit', 'rente', 'schule', 'ohne', 'zuhause'], artVon = (k) => k >= 0 && k < L.AUS ? L.orte[k].art : null; let falsch = 0, erste = '', arbeit = 0;
    const merk = (p, was) => { falsch++; if (!erste) erste = p.id + ': ' + was; };
    for (const p of neu) { const f = T1.vor.get(p.id), d = p.d, haus = B.orte[p.heim];
      if (!f || !f.n) { merk(p, 'war kein Namenloser'); continue; }
      if (p.heim !== f.heim || d.h !== haus.id) merk(p, 'anderes Haus');
      if (d.s !== (schichtHaus.get(haus.id) || B.gebiete[haus.v].schicht)) merk(p, 'Schicht ' + d.s);
      if (!(Number.isInteger(d.a) && d.a >= 14 && d.a <= 85) || !B.regeln.temperamente.includes(d.t) || !LAGEN.includes(d.l) || (d.a < 18 && d.l !== 'schule') || (d.a >= 65 && d.l !== 'rente')) merk(p, 'Alter, Lage oder Temperament');
      if (d.l === 'arbeit') { arbeit++; if (p.ref.ar !== L.AUS || !L.planVon(p, 1).some(x => x.was === 'auswaerts')) merk(p, 'Arbeit nicht auswärts'); }
      if (!['supermarkt', 'discounter', 'kaufhalle', 'eckladen'].includes(artVon(p.ref.ek)) || !['kiosk', 'imbiss', 'currywurst', 'spaeti'].includes(artVon(p.ref.ki)) || !['gruen', 'platz'].includes(artVon(p.ref.gr))) merk(p, 'Einkauf, Kiosk oder Grün');
      const pl = L.planVon(p, 1); if (!pl.length || pl[0].a !== 0 || pl[pl.length - 1].b !== 1440 || pl.some((x, k) => k && x.a !== pl[k - 1].b)) merk(p, 'Tagesplan mit Lücke');
      if (Math.hypot(p.x - f.x, p.z - f.z) > 0.3) merk(p, 'Sprung beim Benennen');
      if (!W.stufen.ist(p.id)) merk(p, 'keine Figur mehr');
      if (L.namenlose().some(n => n.id === p.id)) merk(p, 'noch bei den Namenlosen'); }
    const f1 = A.summeFalsch(), opferOk = !!A.opfer && neu.some(p => p.id === A.opfer) && !T1.e.zeugen.some(z => z.id === A.opfer);
    // Speichern fünf Spielminuten nach der Tat (Reaktionen laufen, Gerüchte sind unterwegs); zweite Welt lädt und läuft gleich weiter
    lauf(W, 5); const text = W.speichere(), Z = welt({ stunde: 11 }); Z.W.setzeGebiet(GEB); const r = Z.W.lade(text); let ungleich = 0, zLaenge = Z.L.personen.length;
    if (r.ok) { if (Z.W.pruefsumme() !== W.pruefsumme()) ungleich++; for (let i = 0; i < 60; i++) { lauf(W, 1); lauf(Z.W, 1); if (Z.W.pruefsumme() !== W.pruefsumme()) ungleich++; } } else lauf(W, 60);
    // veränderte Stände
    const durch = [], versuch = (name, fn) => { const d = JSON.parse(text); let da = true; try { da = fn(d.teile.leute) !== false; } catch (e) { da = false; } if (!da) { durch.push(name + ' (kein Beispiel)'); return; } F.siegeln(d); const X = welt({ stunde: 11 }); let rr = { ok: false }; try { rr = X.W.lade(JSON.stringify(d)); } catch (e) { durch.push(name + ' (Laden wirft)'); return; } if (rr.ok) durch.push(name); };
    const hausOhne = B.orte.findIndex(q => q.art === 'haus' && !(q.n > 0));
    versuch('benannt aus einem Haus ohne Namenlose', d => { if (!d.zb || !d.zb.length) return false; d.zb[0][1] = hausOhne; });
    versuch('eine Person fehlt', d => { d.p.pop(); });
    versuch('benannt doppelt', d => { if (!d.zb || d.zb.length < 2) return false; d.zb[1][0] = d.zb[0][0]; });
    versuch('unbekannte Reaktion', d => { if (!d.rk || !d.rk.length) return false; d.rk[0][1] = 'tanzen'; });
    versuch('Reaktion für eine Person, die es nicht gibt', d => { if (!d.rk || !d.rk.length) return false; d.rk[0][0] = d.p.length + 5; });
    versuch('Gerücht mit Minus', d => { if (!d.ger || !d.ger.length) return false; d.ger[0][1][0][1] = -3; });
    versuch('alte Fassung', d => { d.fassung = 2; });
    const heilOk = (() => { const d = JSON.parse(text); F.siegeln(d); const X = welt({ stunde: 11 }); return X.W.lade(JSON.stringify(d)).ok; })();
    // weiter: wer weitergeht, kommt an seinem alten Ziel an; nach 4 Spielstunden steht jeder Benannte an genau einer Stelle
    lauf(W, 180); const weiter = neu.filter(p => A.gem.get(p.id) === 'weiter'), amZiel = weiter.filter(p => A.ank.get(p.id) === T1.vor.get(p.id).ziel).length, f2 = A.summeFalsch();
    const verloren = L.personen.filter(p => ((p.ort >= 0 ? 1 : 0) + (p.modus === 'fuss' ? 1 : 0) + (p.modus === 'fahrt' ? 1 : 0)) !== 1 || !Number.isFinite(p.x) || !Number.isFinite(p.z)).length;
    // gleicher Startwert, gleiche Schritte: dieselben Leute
    const A2 = baue(), neu2 = A2.L.personen.slice(A2.basis), gleichLeute = JSON.stringify(neu.map(p => p.d)) === JSON.stringify(neu2.map(p => p.d));
    return { ok: A.f0 === 0 && idsOk && neu.length >= 5 && falsch === 0 && f1 === 0 && f2 === 0 && opferOk && r.ok && ungleich === 0 && zLaenge === basis + neu.length && durch.length === 0 && heilOk && weiter.length >= 3 && amZiel === weiter.length && verloren === 0 && gleichLeute && arbeit >= 1 && Math.min(A.tatMs, A2.tatMs) < 12 && W.fehlerZahl === 0,
      info: neu.length + ' benannt (Soll ' + sollIds.length + (idsOk ? '' : ', UNGLEICH') + '), davon ' + arbeit + ' mit Arbeit; ' + falsch + ' falsch' + (erste ? ' (' + erste + ')' : '') + '; Häuser mit falscher Summe vorher ' + A.f0 + ', nach der Tat ' + f1 + ', nach 4 Stunden ' + f2 + '; Opfer ' + (opferOk ? 'benannt' : 'FALSCH') + '; Laden ' + (r.ok ? 'gut, ' + ungleich + ' ungleiche Prüfsummen in 60 Minuten' : 'abgelehnt: ' + r.grund) + ', Benannte nach dem Laden ' + zLaenge +
        '; veränderte Stände angenommen: ' + (durch.length ? durch.join(', ') : 'keiner von 7') + '; weitergehen: ' + amZiel + ' von ' + weiter.length + ' am alten Ziel; verloren ' + verloren + '; zweite Welt ' + (gleichLeute ? 'gleiche Leute' : 'ANDERE LEUTE') + '; Rechenzeit der Runde mit der Tat ' + Math.min(A.tatMs, A2.tatMs).toFixed(1) + ' ms (' + neu.length + ' benannt; kleinerer von zwei Läufen, Grenze 12 ms)' + '; Fehler der Welt ' + W.fehlerZahl + (W.fehlerListe[0] ? ' (' + W.fehlerListe[0] + ')' : '') };
  });
  // ---------- LE16b: Nachträge nach der zweiten Prüfung (Bauzettel Runde 4, Nachträge 10 bis 16; vor der Änderung geschrieben, 12.12.) ----------
  pruefe('LE16b', 'Nachträge: Dichte bleibt nach dem Benennen; Gerücht bei zwei Taten, nach langem Zeitsprung und weit weg; Speichern vor der Tat; eigene Stände laden immer; veränderte Stände abgelehnt; Reaktionen enden pünktlich; weit weg in Spielzeit', () => {
    if (!RE) return ohneRE();
    const teile = {}, info = [], setz = (name, ok, text) => { teile[name] = !!ok; info.push(name + ': ' + (ok ? '' : 'FALSCH – ') + text); }, RG = RE.geruecht, mk = B.orte.find(q => q.id === 'O:platz:markt');
    const summe = (L) => Object.values(L.geruechte()).reduce((a, b) => a + b, 0), leuteTeil = (W) => JSON.parse(W.speichere()).teile.leute;
    // (a) Dichte: früher Namenlose zu Fuß zählen bei der Dichte mit (Nachtrag 10); dazu: die Benannten sind verschiedene Leute (Befund 13)
    { const A = szene({ stunde: 11 }), { W, L } = A, m = A.m, basis = L.personen.length, R2 = (BEL.abstand_max_m + 60) ** 2; let ueber = 0, neuNL = 0, maxSumme = 0, maxSoll = 0;
      const zaehl = () => { let n = 0, ex = 0; for (const q of L.namenlose()) if ((q.x - m.x) ** 2 + (q.z - m.y) ** 2 <= R2) n++; for (let i = basis; i < L.personen.length; i++) { const p = L.personen[i]; if (p.modus === 'fuss' && (p.x - m.x) ** 2 + (p.z - m.y) ** 2 <= R2) ex++; } return n + ex; };
      tat(A, { x: m.x, z: m.y, staerke: 4, sicht: 130, hoer: 190 }); const neu = L.personen.slice(basis), benannt = neu.length;
      L.beobachte = (art, p, d) => { if (art !== 'namenlos' || d.erst) return; neuNL++; if (zaehl() > L.namenloseSoll(m.x, m.y)) ueber++; };
      lauf(W, 30, () => { maxSumme = Math.max(maxSumme, zaehl()); maxSoll = Math.max(maxSoll, L.namenloseSoll(m.x, m.y)); });
      setz('Dichte', benannt >= 20 && ueber === 0 && W.fehlerZahl === 0, benannt + ' benannt; in 30 Spielminuten ' + neuNL + ' neue Namenlose, davon ' + ueber + ' über dem Soll (Namenlose und früher Namenlose zu Fuß im Umkreis zusammen höchstens ' + maxSumme + ', Soll bis ' + maxSoll + ')');
      const alter = new Set(neu.map(p => p.d.a)).size, arbeit = neu.filter(p => p.d.l === 'arbeit').length / Math.max(1, benannt), fahr = neu.filter(p => p.d.auto || p.d.rad).length, kn = neu.filter(p => p.d.kn !== undefined).length, wesen = new Set(neu.map(p => p.d.t)).size;
      setz('Leute', alter >= 6 && arbeit > 0.15 && arbeit < 0.85 && fahr >= 1 && kn >= 1 && wesen >= 3, alter + ' verschiedene Alter, ' + Math.round(arbeit * 100) + ' % mit Arbeit, ' + fahr + ' mit Auto oder Rad, ' + kn + ' mit Stammkneipe, ' + wesen + ' Temperamente'); }
    // (b) Gerücht: zwei Taten kurz nacheinander werden beide getragen; Zeitsprung über die Frist; nach einer Woche ist der Stand leer; nur ferne Zeugen heben das Gerücht im Gebiet
    { const A = szene({}), { W, L } = A, m = A.m, H = buchhaltung(A), o = { x: m.x, z: m.y, sicht: 60, hoer: 110 };
      const T1 = tat(A, { ...o, staerke: 2 }); H.eintrag(T1, 2); for (let i = 0; i < 10; i++) W.schritt(); const T2 = tat(A, { ...o, staerke: 4 }); H.eintrag(T2, 4); const beide = T2.e.zeugen.filter(z => T1.e.zeugen.some(y => y.id === z.id)).length;
      lauf(W, 120); const v1 = H.vergleich(), tr1 = H.tragen;
      setz('zwei Taten', beide >= 5 && tr1 >= 10 && v1.ab === 0, beide + ' Zeugen beider Taten, ' + tr1 + '-mal getragen in 2 Stunden, ' + v1.ab + ' Abweichungen' + (v1.erste ? ' (' + v1.erste + ')' : ''));
      const fp = ferneFigur(A); let fernOk = false, fernText = 'keine ferne Figur'; if (fp) { const gF = GEB(fp.x + 1, fp.z), vor = L.geruecht(gF), T3 = tat(A, { x: fp.x + 1, z: fp.z, staerke: 3, sicht: 40, hoer: 80 }), mehr = L.geruecht(gF) - vor; fernOk = !!T3.e && T3.e.zeugen.length === 0 && T3.e.zeugenFern >= 1 && Math.abs(mehr - 3 * RG.je_staerke) < 0.05; fernText = (T3.e ? T3.e.zeugenFern : '?') + ' Zeugen nur als Zahl, Gerücht im Gebiet + ' + mehr.toFixed(2) + ' (Soll ' + 3 * RG.je_staerke + ')'; }
      setz('weit weg', fernOk, fernText);
      const Bz = szene({}), Hb = buchhaltung(Bz), Tb = tat(Bz, { ...o, staerke: 2 }); Hb.eintrag(Tb, 2); const s0 = summe(Bz.L); Hb.sprung((RG.bis_std + 2) * 3600); const vb = Hb.vergleich(), trB = Hb.tragen, s1 = summe(Bz.L);
      setz('langer Zeitsprung', trB >= 5 && vb.ab === 0 && s1 > s0 + 1, 'Sprung über ' + (RG.bis_std + 2) + ' Stunden gleich nach der Tat: ' + trB + '-mal getragen, Summe ' + s0.toFixed(1) + ' → ' + s1.toFixed(1) + ', ' + vb.ab + ' Abweichungen' + (vb.erste ? ' (' + vb.erste + ')' : ''));
      Hb.sprung(7 * 86400); lauf(Bz.W, 61); const vc = Hb.vergleich(), rest = leuteTeil(Bz.W), offen = rest.zg.length;
      setz('nach einer Woche', vc.ab === 0 && rest.ger.length === 0 && offen === 0 && summe(Bz.L) === 0, 'im Stand ' + rest.ger.length + ' Stunden mit Gerücht, ' + offen + ' Leute mit offenem Gerücht, Summe ' + summe(Bz.L).toFixed(2)); }
    // (c) Speichern vor der Tat, laden, dieselbe Tat: gleiche Welt (Nachtrag 12)
    { let ungleich = 0, szenen = 0, erste = '', kb = 0; for (const stunde of [17, 8, 11]) { const A = szene({ stunde }), text = A.W.speichere(), Z = welt({ stunde }); Z.W.setzeGebiet(GEB); const r = Z.W.lade(text); kb = Math.max(kb, Math.round(text.length / 1024)); if (!r.ok) { ungleich += 100; erste = erste || stunde + ' Uhr: Laden abgelehnt'; continue; } szenen++;
        const o = { x: A.m.x, z: A.m.y, staerke: 4, sicht: 60, hoer: 110 }; tat(A, o); tat(Z, o); let hier = A.W.pruefsumme() !== Z.W.pruefsumme() ? 1 : 0; for (let i = 0; i < 20; i++) { lauf(A.W, 1); lauf(Z.W, 1); if (A.W.pruefsumme() !== Z.W.pruefsumme()) hier++; } if (hier && !erste) erste = stunde + ' Uhr: ' + hier + ' ungleiche Prüfsummen'; ungleich += hier; }
      setz('Speichern vor der Tat', szenen === 3 && ungleich === 0, szenen + ' Szenen, ' + ungleich + ' ungleiche Prüfsummen in je 20 Minuten' + (erste ? ' (' + erste + ')' : '') + ', Stand bis ' + kb + ' KB'); }
    // (d) eigene Stände laden immer (Nachtrag 13)
    { const schlecht = [], probe = (name, re, fn) => { const neuW = () => { const W = F.neueWelt({ stunde: 11 }), L = Leben.neu(W, { bev: B, netz: G, plan: T, belegung: BEL, reaktionen: re }); W.setzeGebiet(GEB); return { W, L, m: mk }; }, A = neuW(); A.W.stufen.spieler(mk.x, mk.y); lauf(A.W, 30);
        let gut = true; try { gut = fn(A) !== false; } catch (e) { gut = false; } lauf(A.W, 3); const r = neuW().W.lade(A.W.speichere()); if (!r.ok || !gut || A.W.fehlerZahl) schlecht.push(name + (r.ok ? (gut ? ' (Fehler der Welt)' : ' (falsch gerechnet)') : ' (' + r.grund + ')')); };
      const o = { x: mk.x, z: mk.y, sicht: 60, hoer: 110 };
      probe('Tat mit Stärke 0', RE, A => { const T0 = tat(A, { ...o, staerke: 0 }); return T0.e.zeugen.length >= 5; });
      probe('Tabelle je_zeuge 0', { ...RE, geruecht: { ...RG, je_zeuge: 0 } }, A => { tat(A, { ...o, staerke: 2 }); });
      probe('Tabelle orte 0', { ...RE, geruecht: { ...RG, orte: 0 } }, A => { tat(A, { ...o, staerke: 2 }); const s0 = summe(A.L); lauf(A.W, 60); return Math.abs(summe(A.L) - s0) < 0.05; });
      probe('Taten mit eigener Zeit', RE, A => { const t = A.W.uhr.t, h = Math.floor(t / 3600); for (let i = -3; i <= 12; i++) { A.W.ereignisse.melde('test', { ...o, tat: true, staerke: 1, dauer: 20 * 86400, t: t - i * 20 * 3600 }); A.W.schritt(); }   /* lange Dauer: sonst verteilt das Fundament eine Tat aus der Vergangenheit gar nicht */ return leuteTeil(A.W).ger.every(a => a[0] >= 0 && a[0] <= h + 1 && a[0] >= h - RG.woche_std - 1); });
      setz('eigene Stände', schlecht.length === 0, schlecht.length ? 'nicht in Ordnung: ' + schlecht.join(', ') : '4 Fälle laden'); }
    // (e) veränderte Stände werden abgelehnt (Befund 7); (f) Reaktionen enden pünktlich (Nachtrag 14), nie über der Höchstdauer, ein Zeitsprung beendet sie
    { const A = szene({ stunde: 17 }), { W, L } = A, m = A.m, T1 = tat(A, { x: m.x, z: m.y, staerke: 4, sicht: 100, hoer: 150 }), MAX = (RE.reaktion_max_std || 6) * 3600;
      const stehGaffer = L.personen.filter(p => p.reak && p.reak.art === 'gaffen' && p.modus !== 'fuss').length, zuLang = L.personen.filter(p => p.reak && !(p.reak.bis - T1.e.t <= MAX + 1)).length;
      lauf(W, 5); const text = W.speichere(), jetzt = W.uhr.t, durch = [], haus = B.orte.findIndex(q => q.art === 'haus');
      const versuch = (name, fn) => { const d = JSON.parse(text); let da = true; try { da = fn(d.teile.leute) !== false; } catch (e) { da = false; } if (!da) { durch.push(name + ' (kein Beispiel)'); return; } F.siegeln(d); const X = welt({ stunde: 17 }); let rr = { ok: false }; try { rr = X.W.lade(JSON.stringify(d)); } catch (e) { durch.push(name + ' (Laden wirft)'); return; } if (rr.ok) durch.push(name); };
      const rkM = (d) => d.rk.find(a => a[1] === 'melden'), lang = (d) => d.p.find(a => a.length > 7 && a[7] === 1 && Array.isArray(a[17]));
      versuch('Reaktion ohne Ende', d => { if (!d.rk.length) return false; d.rk[0][2] = 1e300; });
      { const d = JSON.parse(text), nr = d.teile.leute.rk[0][0]; d.teile.leute.rk[0][2] = jetzt + 3 * 86400; F.siegeln(d); const X = welt({ stunde: 17 }), rr = X.W.lade(JSON.stringify(d)), rk = rr.ok ? X.L.personen[nr].reak : null; if (!rr.ok || !rk || rk.bis > jetzt + MAX + 60) durch.push('Reaktion endet in drei Tagen (nicht auf die Höchstdauer gekürzt)'); }
      versuch('melden an einem Haus', d => { const a = rkM(d); if (!a) return false; a[4] = haus; });
      versuch('melden ohne Ort', d => { const a = rkM(d); if (!a) return false; a[4] = -1; });
      versuch('Gewicht eines Gerüchts riesig', d => { if (!d.zg.length) return false; d.zg[0][1][0][0] = 1e300; });
      versuch('offenes Gerücht ohne Frist', d => { if (!d.zg.length) return false; d.zg[0][1][0][2] = 1e300; });
      versuch('offene Gerüchte kein Feld', d => { if (!d.zg.length) return false; d.zg[0][1] = 'x'; });
      versuch('Gerücht in der Zukunft', d => { if (!d.ger.length) return false; d.ger[0][0] = 1e9; });
      versuch('Gerücht riesig', d => { if (!d.ger.length) return false; d.ger[0][1][0][1] = 1e300; });
      versuch('Wegstelle hinter dem Weg', d => { const a = lang(d); if (!a || a.length < 19) return false; a[18] = a[17].length + 3; });
      setz('veränderte Stände', durch.length === 0, durch.length ? 'angenommen: ' + durch.join(', ') : '9 abgelehnt, eine zu lange Reaktion gekürzt');
      let haengt = 0, spaet = 0; lauf(W, 40, () => { for (const p of L.personen) if (p.reak) { const ueber = W.uhr.t - p.reak.bis; if (ueber >= 90) haengt++; if (ueber > spaet) spaet = ueber; } });
      setz('Reaktionen enden', stehGaffer >= 3 && haengt === 0 && zuLang === 0, stehGaffer + ' gaffen im Stehen; Reaktionen über dem Ende: ' + haengt + ' (größte Überzeit ' + Math.round(Math.max(0, spaet)) + ' Spielsekunden); über der Höchstdauer ' + zuLang);
      const Bz = szene({ stunde: 17 }); tat(Bz, { x: m.x, z: m.y, staerke: 4, sicht: 100, hoer: 150 }); const vorher = Bz.L.personen.filter(p => p.reak).length; Bz.W.springe(600); const danach = Bz.L.personen.filter(p => p.reak).length;
      setz('Zeitsprung beendet Reaktionen', vorher >= 10 && danach === 0 && leuteTeil(Bz.W).rk.length === 0, vorher + ' Reaktionen vor dem Sprung, ' + danach + ' danach'); }
    // (g) weit weg vom Spieler wird in Spielzeit gereist, auch wenn eine Tat die Umgebung gehoben hat (Nachtrag 16)
    { const A = szene({}), { W, L } = A, m = A.m, fern = L.personen.filter(p => p.modus === 'fuss' && W.stufen.ist(p.id) === 'fern' && Math.hypot(p.x - m.x, p.z - m.y) > 700);
      let best = null, bn = -1; for (const p of fern) { const n = fern.filter(q => Math.hypot(q.x - p.x, q.z - p.z) < 80).length; if (n > bn) { bn = n; best = p; } }
      if (!best) setz('weit weg in Spielzeit', false, 'keine ferne Figur'); else { const o = { x: best.x + 1, z: best.z, staerke: 4, sicht: 60, hoer: 120 }, Ta = tat(A, o); for (let i = 0; i < 6; i++) W.schritt(); const Tb = tat(A, o), pm = new Map(L.personen.map(p => [p.id, p]));
        const geh = Tb.e.zeugen.map(z => pm.get(z.id)).filter(p => p && p.modus === 'fuss' && p.weg && !(p.reak && p.reak.art === 'gaffen')).map(p => ({ p, x: p.x, z: p.z, ziel: p.ziel, reak: p.reak ? p.reak.art : '' })); for (let i = 0; i < 24; i++) W.schritt();                       // 24 Runden = 12 Spielsekunden: in Spielzeit rund 17 m, im echten Schritt 0,6 m
        const mess = geh.filter(g => g.p.modus === 'fuss' && g.p.ziel === g.ziel).map(g => Math.hypot(g.p.x - g.x, g.p.z - g.z)), an = geh.length - mess.length, langsam = mess.filter(d => d < 5).length, V = T.gehen_m_je_s;
        setz('weit weg in Spielzeit', Ta.e.zeugen.length === 0 && Tb.e.zeugen.length >= 1 && mess.length >= 1 && langsam === 0, 'erste Tat ' + Ta.e.zeugen.length + ' einzeln und ' + Ta.e.zeugenFern + ' als Zahl, zweite Tat ' + Tb.e.zeugen.length + ' einzeln; ' + geh.length + ' gehen, nach 12 Spielsekunden ' + an + ' angekommen oder umgekehrt, ' + mess.length + ' unterwegs (kürzeste Strecke ' + (mess.length ? Math.min(...mess).toFixed(1) : '–') + ' m; Spielzeit wäre bis ' + Math.round(V * 12) + ' m Weg, echter Schritt ' + (V * 12 / F.TEMPO).toFixed(1) + ' m), langsamer als 5 m: ' + langsam); } }
    const rot = Object.keys(teile).filter(k => !teile[k]);
    return { ok: rot.length === 0, info: (rot.length ? 'ROT: ' + rot.join(', ') + ' · ' : '') + info.join('; ') };
  });
}
const gut = ergebnis.filter(e => e.ok).length;
if (process.argv.includes('--json')) console.log(JSON.stringify(ergebnis));
else { for (const e of ergebnis) console.log((e.ok ? 'grün ' : 'ROT  ') + e.nr + ' ' + e.text + (e.info ? ' – ' + e.info : '')); console.log('Leute-Kern: ' + gut + ' von ' + ergebnis.length + ' grün'); }
process.exit(gut === ergebnis.length ? 0 : 1);
