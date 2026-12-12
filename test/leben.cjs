// THE BLOCK – Prüfung des Rechenkerns „Leute“ (Stufe 2, Bauzettel docs/plan/bauzettel-stufe2-leute.md Abschnitt 6, LE1–LE10).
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
let F = null, Leben = null, B = null, G = null, T = null, BEL = null;
try { F = require(path.join(ROOT, 'tools/fundament/fundament.js')); Leben = require(KERN); B = JSON.parse(fs.readFileSync(BEV)); G = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/gehwege.json'))); T = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/tagesablauf.json'))); BEL = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/belegung.json'))); } catch (e) { Leben = null; var ladeFehler = e.message; }
const RJM = F ? 60 * F.SCHRITTE_JE_SEK / F.TEMPO : 120;                              // Runden je Spielminute
function welt(o = {}) { const W = F.neueWelt({ stunde: o.stunde ?? 0, saat: o.saat }); const L = Leben.neu(W, { bev: B, netz: G, plan: T, belegung: BEL }); return { W, L }; }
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
if (!Leben) { for (const nr of ['LE1', 'LE2', 'LE3', 'LE4', 'LE5', 'LE6', 'LE7', 'LE8', 'LE9', 'LE10', 'LE11']) pruefe(nr, '', () => ({ ok: false, info: 'Kern oder Daten fehlen (' + ladeFehler + ')' })); }
else {
  // ---------- LE1: Tagesplan fest und lückenlos ----------
  pruefe('LE1', 'Tagesplan: gleiche Person, gleicher Tag, gleicher Plan; lückenlos von 0 bis 24 Uhr', () => {
    const a = welt(), b = welt({ saat: 7 }); let ungleich = 0, luecke = 0, ohneOrt = 0, n = 0;
    for (let i = 0; i < a.L.personen.length; i += 3) for (const tag of [0, 5, 6, 9]) { n++; const p = a.L.planVon(a.L.personen[i], tag), q = b.L.planVon(b.L.personen[i], tag);
      if (JSON.stringify(p) !== JSON.stringify(q)) ungleich++;
      if (!p.length || p[0].a !== 0 || p[p.length - 1].b !== 1440 || p.some((x, k) => k && x.a !== p[k - 1].b) || p.some(x => !(x.b > x.a))) luecke++;
      if (p.some(x => !(Number.isInteger(x.ort) && x.ort >= 0 && x.ort < a.L.orte.length + 1) || typeof x.was !== 'string')) ohneOrt++; }
    return { ok: !ungleich && !luecke && !ohneOrt && n > 1000, info: n + ' Pläne: ' + ungleich + ' ungleich, ' + luecke + ' mit Lücke, ' + ohneOrt + ' ohne Ort' };
  });
  // ---------- Lauf A: drei Spieltage ohne Spieler (alles fern) ----------
  const letztePos = new Map(), ankunftJe = new Map(); let spruenge = 0;
  function stichAbstand(L, p) { let best = Infinity; for (const k of [p.von, p.ziel]) { if (!(k >= 0) || k >= L.orte.length) continue; const o = L.orte[k], a = G.punkte[o.k]; for (const s of o.steh) { if (s === o.k) continue; const c = L.punkt(s), dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / l2)) : 0; best = Math.min(best, Math.hypot(p.x - a[0] - t * dx, p.z - a[1] - t * dz)); } } return best; }
  let A = null, wege = [], stand6 = null, text12 = null, summen = {}, verloren = 0, daneben = 0, maxDaneben = 0, ueber = 0, proben = 0, gehProben = 0, zuhause3 = null, offen = new Map(), haengt = 0, laengste = 0;
  if (will('LE2') || will('LE3') || will('LE4') || will('LE5') || will('LE6') || will('LE8') || will('LE9') || will('LE10')) {
    A = welt(); const { W, L } = A; let minute = 0;
    L.beobachte = (art, p, d) => { if (art === 'start') offen.set(p.id, { t: W.uhr.t, modus: d.modus, von: d.von, ziel: d.ziel }); else if (art === 'weg') { const o = offen.get(p.id); if (o) { o.laenge = d.laenge; o.tw = W.uhr.t; } }
      else if (art === 'ankunft') { const o = offen.get(p.id); if (o) { o.ende = W.uhr.t; wege.push(o); offen.delete(p.id); if (o.modus === 'fuss' && d.ort < L.orte.length && L.orte[d.ort].aussen && W.uhr.tag === 1) { const k = d.ort + ':' + Math.floor(W.uhr.stunde / 2); ankunftJe.set(k, (ankunftJe.get(k) || 0) + 1); } } } };
    const tage = NUR && !NUR.some(n => ['LE2', 'LE3', 'LE8', 'LE9', 'LE10'].includes(n)) ? 0.6 : 3;
    lauf(W, tage * 1440, () => { minute++;
      if (minute === 360) stand6 = L.personen.map(p => L.lage(p));
      if (minute === 720) text12 = W.speichere();
      if ([721, 723, 730, 840].includes(minute)) summen[minute] = W.pruefsumme();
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
    // gleicher Weg: gleiche Strecke in beiden Welten
    const p0 = L.personen[10], w1 = L.wegZwischen(p0.heim, L.ortNr(p0.d.ek)), w2 = A.L.wegZwischen(p0.heim, A.L.ortNr(p0.d.ek));
    return { ok: fuss.length > 5000 && falsch === 0 && nahProben > 200 && zuSchnell === 0 && JSON.stringify(w1) === JSON.stringify(w2) && w1.length > 1,
      info: fuss.length + ' Fußwege fern, ' + falsch + ' über 2 Spielminuten daneben (größte Abweichung ' + maxAb.toFixed(1) + ' min); nah/mittel ' + nahProben + ' Proben, ' + zuSchnell + ' zu schnell (schnellste ' + maxV.toFixed(2) + ' m/s)' };
  });
  pruefe('LE5', 'Zeitsprung: nach 6 Stunden Sprung steht jeder in derselben Planstelle wie nach 6 Stunden Laufen', () => {
    const { W, L } = welt(); const ok0 = W.springe(6 * 3600); let ab = 0, unterwegs = 0, n = 0; const bsp = [];
    L.personen.forEach((p, i) => { const s = stand6[i], j = L.lage(p); n++;
      if (j.block !== s.block) { ab++; if (bsp.length < 3) bsp.push(p.id + ' Planstelle ' + j.block + '/' + s.block); return; }
      if (s.unterwegs) { unterwegs++; if (j.ort !== s.ziel && j.ort !== s.von) { ab++; if (bsp.length < 3) bsp.push(p.id + ' Sprung an ' + j.ort + ', Lauf unterwegs ' + s.von + '→' + s.ziel); } return; }
      if (j.ort !== s.ort && !s.ersatz) { ab++; if (bsp.length < 3) bsp.push(p.id + ' Sprung ' + j.ort + ', Lauf ' + s.ort); } });
    return { ok: ok0 && ab === 0 && n === L.personen.length && W.uhr.t === 6 * 3600, info: n + ' Personen, ' + ab + ' Abweichungen (' + unterwegs + ' im Lauf gerade unterwegs)' + (bsp.length ? ': ' + bsp.join(' · ') : '') };
  });
  pruefe('LE6', 'Speichern um 12 Uhr, in neuer Welt laden, weiterlaufen: gleiche Prüfsumme wie ohne Speichern (nach 1, 3, 10 und 120 Spielminuten)', () => {
    const { W, L } = welt(); const r = W.lade(text12); if (!r.ok) return { ok: false, info: 'Laden abgelehnt: ' + r.grund };
    const ist = {}; let m = 720; for (const z of [721, 723, 730, 840]) { lauf(W, z - m); m = z; ist[z] = W.pruefsumme(); }      // auch kurz nach dem Laden vergleichen: der Plan heilt Abweichungen später von selbst
    const ungleich = Object.keys(ist).filter(z => ist[z] !== summen[z]); const kaputt = welt().W.lade(text12.replace('"leute":', '"leute_":'));
    return { ok: !ungleich.length && Object.keys(summen).length === 4 && !kaputt.ok, info: 'Prüfsummen 1, 3, 10 und 120 Spielminuten nach dem Laden: ' + (ungleich.length ? 'ungleich nach ' + ungleich.map(z => z - 720).join(', ') + ' min' : 'alle gleich (' + ist[840] + ')') + ', Stand ' + Math.round(text12.length / 1024) + ' KB; veränderter Stand ' + (kaputt.ok ? 'angenommen' : 'abgelehnt') };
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
  pruefe('LE10', 'Nichts hängt ewig: kein Weg länger als 90 Spielminuten', () => ({ ok: wege.length > 10000 && haengt === 0 && wege.every(w => (w.ende - w.t) / 60 <= 90), info: wege.length + ' Wege, längster ' + Math.max(laengste, ...wege.slice(0, 50000).map(w => (w.ende - w.t) / 60)).toFixed(0) + ' Spielminuten, ' + haengt + ' Proben über 90' }));
  // ---------- LE11: Namenlose um den Spieler ----------
  pruefe('LE11', 'Namenlose um den Spieler: Summe je Haus bleibt erhalten; sie entstehen an Türen ab 50 m, im Bild erst ab 70 m; nach einem Schnitt (Sprung) ist die Straße sofort belegt, auch im Bild (ab 12 m); kommt der Spieler in Schritten an, entsteht mitten auf dem Weg niemand im Bild; gehen auf dem Netz; mittags viele, nachts wenige, ohne Spieler keine; Speichern hält sie', () => {
    const { W, L } = welt({ stunde: 11 }); const m = L.orte.find(o => o.id === 'O:platz:markt'), soll = B.orte.map(o => o.n || 0); W.stufen.spieler(m.x, m.y);
    // „im Bild“ für die Prüfung: ein Kegel von 100 Grad nach Osten, 500 m weit, vom Spieler aus
    let sx = m.x, sy = m.y; const imKegel = (x, z) => { const dx = x - sx, dz = z - sy, d = Math.hypot(dx, dz); return d < 500 && d > 0.5 && dx / d > Math.cos(50 * Math.PI / 180); }; W.stufen.setzeImBild(imKegel);
    let falsch = 0, daneben = 0, nah = Infinity, nahErst = Infinity, max = 0, proben = 0, zuViele = 0, entstanden = 0, imBildNeu = 0, imBildFort = 0, nichtTuer = 0, sofort = -1, imBildWeit = 0, schnittImBild = 0, erstOhneSchnitt = 0, erstOhneSchnittImBild = 0, schnitt = true;
    L.beobachte = (art, n, d) => { if (art === 'namenlos') { entstanden++; const e = Math.hypot(n.x - sx, n.z - sy), bild = imKegel(n.x, n.z);
        if (d.erst) { if (e < nahErst) nahErst = e; if (schnitt) { if (bild) schnittImBild++; } else { erstOhneSchnitt++; if (bild) erstOhneSchnittImBild++; } }
        else { if (e < nah) nah = e; if (bild) { if (e < BEL.im_bild_ab_m) imBildNeu++; else imBildWeit++; } if (!L.orte.some(o => Math.abs(o.x - n.x) < 60 && Math.abs(o.y - n.z) < 60 && G.punkte[o.k][0] === n.x && G.punkte[o.k][1] === n.z)) nichtTuer++; } }
      else if (art === 'namenlos_weg' && d.grund === 'fern' && imKegel(n.x, n.z) && Math.hypot(n.x - sx, n.z - sy) < 300) imBildFort++; };
    const pruef = () => { const je = new Int32Array(soll.length); for (const n of L.namenlose()) { je[n.heim]++; proben++; if (netzAbstand(n.x, n.z) > 0.05) daneben++; }
      for (let k = 0; k < soll.length; k++) if (L.namenloseIm(k) + je[k] !== soll[k] || L.namenloseIm(k) < 0) falsch++;
      const n = L.namenlose().length; if (n > max) max = n; if (n > BEL.hoechstens) zuViele++; };
    for (let i = 0; i < 12; i++) W.schritt(); sofort = L.namenlose().length; schnitt = false;             // Spielbeginn am Markt (Schnitt): binnen 0,2 Sekunden belegt, auch im Bild
    lauf(W, 60, pruef); const mittags = L.namenlose().length;
    const text = W.speichere(), s1 = (lauf(W, 3), W.pruefsumme()); const zwei = welt({ stunde: 11 }); zwei.W.stufen.spieler(m.x, m.y); zwei.W.stufen.setzeImBild(imKegel); const r = zwei.W.lade(text); lauf(zwei.W, 3); const s2 = zwei.W.pruefsumme();
    schnitt = true; sx = 100; sy = 100; W.stufen.spieler(100, 100); lauf(W, 8, pruef); const fort = L.namenlose().length; schnitt = false;   // Sprung weit weg (Hafen West): am Markt bleibt keiner
    // zurück zum Markt in Schritten von 40 m je Runde (kein Schnitt): unterwegs und bei der Ankunft entsteht mitten auf dem Weg niemand im Bild
    { const dx = m.x - 100, dz = m.y - 100, n = Math.ceil(Math.hypot(dx, dz) / 40); for (let i = 1; i <= n; i++) { sx = 100 + dx * i / n; sy = 100 + dz * i / n; W.stufen.spieler(sx, sy); W.schritt(); } for (let i = 0; i < 12; i++) W.schritt(); }
    const zuFuss = L.namenlose().length; pruef();
    const nacht = welt({ stunde: 2.5 }); nacht.W.stufen.spieler(m.x, m.y); lauf(nacht.W, 60); const nachts = nacht.L.namenlose().length;
    const ohne = welt({ stunde: 11 }); lauf(ohne.W, 30); const leer = ohne.L.namenlose().length;
    return { ok: falsch === 0 && daneben === 0 && mittags >= 25 && sofort >= mittags * 0.6 && schnittImBild >= 5 && nah >= BEL.abstand_min_m && nahErst >= 12 && imBildNeu === 0 && erstOhneSchnitt >= 10 && erstOhneSchnittImBild === 0 && imBildFort === 0 && nichtTuer === 0 && entstanden > mittags * 1.5 && zuViele === 0 && nachts < mittags * 0.3 && leer === 0 && fort <= mittags * 0.25 && r.ok && s1 === s2 && proben > 500,
      info: 'mittags ' + mittags + ' (höchstens ' + max + '; gleich nach dem Schnitt ' + sofort + ', davon im Bild ' + schnittImBild + '), nachts ' + nachts + ', ohne Spieler ' + leer + ', nach dem Wegspringen ' + fort + ', in Schritten zurück ' + zuFuss + ' (erste Belegung ohne Schnitt ' + erstOhneSchnitt + ', davon im Bild ' + erstOhneSchnittImBild + '); ' + falsch + ' Häuser mit falscher Summe, ' + daneben + ' neben dem Netz, ' + entstanden + ' entstanden, an Türen im Bild zu nah ' + imBildNeu + ' (im Bild ab 70 m: ' + imBildWeit + '), nicht an einer Tür ' + nichtTuer + ', nächste Tür ' + nah.toFixed(0) + ' m (erste Belegung ' + nahErst.toFixed(0) + ' m), im Bild verschwunden ' + imBildFort + '; Speichern ' + (r.ok ? s1 + ' / ' + s2 : 'abgelehnt: ' + r.grund) };
  });
}
const gut = ergebnis.filter(e => e.ok).length;
if (process.argv.includes('--json')) console.log(JSON.stringify(ergebnis));
else { for (const e of ergebnis) console.log((e.ok ? 'grün ' : 'ROT  ') + e.nr + ' ' + e.text + (e.info ? ' – ' + e.info : '')); console.log('Leute-Kern: ' + gut + ' von ' + ergebnis.length + ' grün'); }
process.exit(gut === ergebnis.length ? 0 : 1);
