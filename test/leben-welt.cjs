// THE BLOCK – Prüfung LW: die Leute in der Spieldatei (Stufe 2, Runde 3; Bauzettel docs/plan/bauzettel-stufe2-leute.md Abschnitt 6).
// Vor dem Bau der Spieldatei geschrieben (Regel „erst messen, dann bauen“); Ausgangswert an der Fundament-Datei vom 12.12., 02:35 (dort rot erwartet).
// Aufruf aus einem Arbeitsordner: node /home/user/theblock/test/leben-welt.cjs [spieldatei] [--json]
// Läuft ohne Grafikkarte (Chromium mit SwiftShader): flüssiges Laufen prüft der Projektinhaber, hier die Logik über Rechenschritte.
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const datei = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || path.join(__dirname, '..', 'dist', 'der-block-leben.html'));
const teile = [];
const pruefe = (name, ok, info = '') => { teile.push([name, !!ok, info]); };
const ev = async (p, fn, arg) => { try { return await p.evaluate(fn, arg); } catch (e) { return { fehler: e.message.split('\n')[0] }; } };

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }), f = [];
  p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?direkt=1&entwickler=1');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); } catch (e) { f.push('lädt nicht in 240 s'); }
  const fe = await ev(p, () => window.__fehler || null); if (fe) f.push('__fehler: ' + (fe.fehler || fe));
  // Hilfen in der Seite: Uhr vorwärts stellen, springen, unabhängige Geometrie (Abstand zum Gehwegnetz, Sichtlinie gegen die Hausumrisse)
  await ev(p, () => {
    const T = window.__T = {};
    T.uhr = (h, werktag) => { const W = window.__welt; let z = Math.floor(W.uhr.t / 86400) * 86400 + h * 3600; if (z <= W.uhr.t) z += 86400; while (werktag && (W.uhr.wochentag0 + Math.floor(z / 86400)) % 7 >= 5) z += 86400; window.__uhr.t = z; };   // werktag: Samstag und Sonntag überspringen
    T.ort = (name) => { const i = D.orte.findIndex(o => o.n === name); if (i < 0) return false; zeichne(0); sprung(i); zeichne(0); return true; };
    T.lauf = (runden, jeBild) => { const W = window.__welt; for (let i = 0; i < runden; i++) { W.schritt(); if (jeBild && (i + 1) % jeBild === 0) zeichne(0); } };
    let gitter = null; const G = D.gehwege;
    T.netzAbstand = (x, z) => { if (!gitter) { gitter = new Map(); for (const e of G.kanten) { const a = G.punkte[e[0]], c = G.punkte[e[1]];
        for (let i = Math.floor(Math.min(a[0], c[0]) / 25); i <= Math.floor(Math.max(a[0], c[0]) / 25); i++) for (let j = Math.floor(Math.min(a[1], c[1]) / 25); j <= Math.floor(Math.max(a[1], c[1]) / 25); j++) { const k = i * 4096 + j; if (!gitter.has(k)) gitter.set(k, []); gitter.get(k).push([a, c]); } } }
      let best = Infinity; const ci = Math.floor(x / 25), cj = Math.floor(z / 25);
      for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const [a, c] of gitter.get(i * 4096 + j) || []) { const dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0, d = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); if (d < best) best = d; }
      return best; };
    const schneidet = (a, c, p1, p2) => { const d = (c[0] - a[0]) * (p2[1] - p1[1]) - (c[1] - a[1]) * (p2[0] - p1[0]); if (Math.abs(d) < 1e-9) return false; const t = ((p1[0] - a[0]) * (p2[1] - p1[1]) - (p1[1] - a[1]) * (p2[0] - p1[0])) / d, u = ((p1[0] - a[0]) * (c[1] - a[1]) - (p1[1] - a[1]) * (c[0] - a[0])) / d; return t > 0.02 && t < 0.98 && u >= 0 && u <= 1; };
    T.verdeckt = (ax, az, bx, bz) => { const a = [ax, az], c = [bx, bz], x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), z0 = Math.min(az, bz), z1 = Math.max(az, bz);   // eine Hauswand (höher als 2 m) kreuzt die Sichtlinie
      for (const h of D.haus) { if (h.k === 0 || h.h < 2) continue; let hx0 = 1e9, hx1 = -1e9, hz0 = 1e9, hz1 = -1e9; for (const q of h.p) { hx0 = Math.min(hx0, q[0]); hx1 = Math.max(hx1, q[0]); hz0 = Math.min(hz0, q[1]); hz1 = Math.max(hz1, q[1]); }
        if (hx1 < x0 || hx0 > x1 || hz1 < z0 || hz0 > z1) continue; for (let i = 0; i < h.p.length; i++) if (schneidet(a, c, h.p[i], h.p[(i + 1) % h.p.length])) return true; } return false; };
    T.imHaus = (x, z) => { for (const h of D.haus) { if (h.k === 0 || h.h < 2) continue; let drin = false; for (let i = 0, j = h.p.length - 1; i < h.p.length; j = i++) { const a = h.p[i], c = h.p[j]; if ((a[1] > z) !== (c[1] > z) && x < (c[0] - a[0]) * (z - a[1]) / (c[1] - a[1]) + a[0]) drin = !drin; } if (drin) return true; } return false; };   // Punkt in einem Hausumriss (unabhängig von der Feldkarte)
    T.wandAbstand = (x, z) => { let best = Infinity; for (const h of D.haus) { for (let i = 0; i < h.p.length; i++) { const a = h.p[i], c = h.p[(i + 1) % h.p.length], dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz; if (Math.abs(a[0] - x) > 80 && Math.abs(c[0] - x) > 80) continue;
        const t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0, d = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); if (d < best) best = d; } } return best; };
  });
  // ---------- LW1: Leute da ----------
  const da = await ev(p, () => { const Lt = window.__leute; if (!Lt) return null; const s = Lt.stand(); return { benannte: s.benannte, summe: s.drin + s.draussen + s.fuss + s.fahrt + s.auswaerts, system: window.__welt.systeme.some(q => q.name === 'leute'), fehler: window.__welt.fehlerZahl, stunde: window.__welt.uhr.stunde }; });
  pruefe('LW1 Leute in der Spieldatei: 3 485 Benannte, jeder an genau einer Stelle, System „leute“ angemeldet', da && da.benannte === 3485 && da.summe === 3485 && da.system && da.fehler === 0 && f.length === 0, JSON.stringify(da) + ' ' + JSON.stringify(f.slice(0, 2)));
  const hat = !!(da && da.benannte);
  const leer = (name) => pruefe(name, false, 'Leute fehlen in dieser Datei');
  if (!hat) { for (const n of ['LW2 Markt um 11 Uhr', 'LW3 auf dem Gehwegnetz', 'LW4 niemand entsteht im Bild', 'LW5 Benannte kommen aus Türen', 'LW6 Entwickler-Hilfen', 'LW7 Sprungpunkte', 'LW8 Speichern und Laden', 'LW9 Zeitsprung', 'LW10 Rechenzeit', 'LW11 gezeichnet', 'LW14 echter Schritt in der Nähe', 'LW15 volles Kontingent am Bahnhof', 'LW12 Kontingent']) leer(n); }
  else {
    // ---------- LW2: Markt um 11 Uhr – Leute da, gezeichnet, in Bewegung ----------
    const markt = await ev(p, () => { const T = window.__T, Lt = window.__leute; __sicht(1); const ok = T.ort('Test: Leute – Markt am Vormittag'); T.lauf(12); zeichne(0);
      const s0 = Lt.stand(), vor = new Map(Lt.L.namenlose().map(n => [n.id, [n.x, n.z]])); T.lauf(360, 60); let bewegt = 0, weg = 0; for (const n of Lt.L.namenlose()) { const v = vor.get(n.id); if (v) { const d = Math.hypot(n.x - v[0], n.z - v[1]); if (d > 3) bewegt++; weg = Math.max(weg, d); } }
      zeichne(0); const s1 = Lt.stand(); return { ok, stunde: window.__welt.uhr.stunde, sofort: s0.namenlose, soll: s0.namenloseSoll, gezeichnet: s1.gezeichnet, namenlose: s1.namenlose, bewegt, weitester: +weg.toFixed(1), draussen: s1.draussen + s1.fuss }; });
    pruefe('LW2 Markt um 11 Uhr: gleich nach dem Sprung Namenlose da, gezeichnet, sie gehen (in 6 s höchstens 8,5 m)', markt && markt.ok && Math.abs(markt.stunde - 11) < 0.3 && markt.sofort >= 20 && markt.gezeichnet >= 20 && markt.bewegt >= 10 && markt.weitester <= 8.5, JSON.stringify(markt));
    // ---------- LW3: jede gezeichnete Figur steht auf dem Gehwegnetz (Gehende) oder an ihrem Platz (Stehende) ----------
    const netz = await ev(p, () => { const T = window.__T, Lt = window.__leute; let n = 0, daneben = 0, max = 0; for (const q of Lt.L.namenlose()) { n++; const d = T.netzAbstand(q.x, q.z); if (d > 0.15) { daneben++; max = Math.max(max, d); } }
      const stich = (q) => { let best = Infinity; for (const k of [q.von, q.ziel]) { if (!(k >= 0) || k >= Lt.L.orte.length) continue; const o = Lt.L.orte[k], a = D.gehwege.punkte[o.k]; for (const s of o.steh) { if (s === o.k) continue; const c = Lt.L.punkt(s), dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((q.x - a[0]) * dx + (q.z - a[1]) * dz) / l2)) : 0; best = Math.min(best, Math.hypot(q.x - a[0] - t * dx, q.z - a[1] - t * dz)); } } return best; };
      let aufStich = 0; for (const q of Lt.L.personen) if (q.modus === 'fuss' && q.weg) { n++; let d = T.netzAbstand(q.x, q.z); if (d > 0.15) { d = stich(q); if (d <= 0.15) aufStich++; } if (d > 0.15) { daneben++; max = Math.max(max, d); } }
      const O_ = Lt.L.orte.filter(o => o.aussen); let stehFalsch = 0, stehN = 0; for (const o of O_) for (const s of o.steh) { if (s === o.k) continue; stehN++; const c = Lt.L.punkt(s), f = __feldtyp(c[0], c[1]); if (f === 1 || f === 4 || __blockiert(c[0], c[1], .2)) stehFalsch++; }
      return { n, daneben, max: +max.toFixed(2), aufStich, stehplaetze: O_.filter(o => o.steh[0] !== o.k).length + ' von ' + O_.length, stehN, stehFalsch }; });
    pruefe('LW3 alle Gehenden auf dem Gehwegnetz oder auf dem geraden Stück zu ihrem Stehplatz (höchstens 15 cm daneben; die Spieldatei rundet das Netz auf 10 cm); kein Stehplatz in einem Haus, auf der Fahrbahn oder im Wasser', netz && netz.n >= 20 && netz.daneben === 0 && netz.stehN >= 300 && netz.stehFalsch === 0, JSON.stringify(netz));
    // ---------- LW4: niemand entsteht im Bild (unabhängig nachgemessen: im Bildkegel, keine Hauswand dazwischen) ----------
    const bild = await ev(p, () => { const T = window.__T, Lt = window.__leute, W = window.__welt; let neu = 0, imBild = 0, sichtbarNeu = 0, sichtbarWeit = 0, erst = 0, erstSichtbar = 0, nichtTuer = 0, nahe = Infinity; const bsp = [], AB = D.belegung.im_bild_ab_m;
      Lt.L.beobachte = (art, n, d) => { if (art !== 'namenlos') return; const e = Math.hypot(n.x - __sp.x, n.z - __sp.z), zuSehen = W.stufen.imBild(n.x, n.z) && (__kam.modus === 0 || !T.verdeckt(eye[0], eye[2], n.x, n.z));
        if (d.erst) { erst++; if (zuSehen) erstSichtbar++; return; } neu++; nahe = Math.min(nahe, e); if (!Lt.L.orte.some(o => Math.abs(D.gehwege.punkte[o.k][0] - n.x) < .01 && Math.abs(D.gehwege.punkte[o.k][1] - n.z) < .01)) nichtTuer++;
        if (W.stufen.imBild(n.x, n.z)) imBild++; if (zuSehen) { if (e < AB) { sichtbarNeu++; if (bsp.length < 3) bsp.push([+n.x.toFixed(1), +n.z.toFixed(1), +e.toFixed(0)]); } else sichtbarWeit++; } };
      __sicht(1); T.lauf(3600, 30); __sicht(2); T.lauf(1800, 30); __sicht(0); T.lauf(1800, 30); __sicht(1);
      // zu Fuß in die Platte, in Schritten von 40 m (kein Schnitt): dort ist noch niemand; die erste Belegung stellt Leute mitten auf ihren Weg – aber keinen, der zu sehen ist (12.12.: ohne diesen Teil blieb die Gegenprobe „ohne Sichtprobe“ grün)
      // Ziel 1 m neben dem Sprungpunkt: genau auf ihm stellt die Licht-Schicht die Uhr (Zeitsprung = Schnitt, dann dürfte die Straße auch im Bild belegt werden)
      const zp = D.orte.find(o => o.n === 'Test: Leute – Feierabend in der Platte'), zo = { x: zp.x + .7, z: zp.z + .7 }, x0 = sp.x, z0 = sp.z, hops = Math.ceil(Math.hypot(zo.x - x0, zo.z - z0) / 15), erstVor = erst, t0 = W.uhr.t; let maxHop = 0, lx = x0, lz = z0; zeichne(0);
      for (let i = 1; i <= hops; i++) { sp.x = x0 + (zo.x - x0) * i / hops; sp.z = z0 + (zo.z - z0) * i / hops; steht = undefined; W.schritt(); const s = [...W.stufen.spielerL.values()][0]; maxHop = Math.max(maxHop, Math.hypot(s.x - lx, s.z - lz)); lx = s.x; lz = s.z; } zeichne(0); T.lauf(260, 20);
      Lt.L.beobachte = null; return { neu, imBild, sichtbarNeu, sichtbarWeit, erst, erstZuFuss: erst - erstVor, erstSichtbar, nichtTuer, nahe: +nahe.toFixed(0), bsp, abstandZumZiel: +Math.hypot(sp.x - zo.x, sp.z - zo.z).toFixed(0), groessterSchritt: +maxHop.toFixed(1), spielminutenUnterwegs: +((W.uhr.t - t0) / 60).toFixed(1) }; });
    pruefe('LW4 in 60 Spielminuten am Markt: jeder Namenlose entsteht an einer Tür, keiner näher als 50 m, sichtbar (im Bild, keine Hauswand dazwischen) erst ab 70 m; mitten auf dem Weg nur unsichtbar (zu Fuß in die Platte)', bild && bild.neu >= 15 && bild.sichtbarNeu === 0 && bild.erstZuFuss >= 10 && bild.erstSichtbar === 0 && bild.nichtTuer === 0 && bild.nahe >= 50 && bild.groessterSchritt < 50 && bild.spielminutenUnterwegs < 10, JSON.stringify(bild));
    // ---------- LW5: Benannte kommen aus Türen (Start am Türpunkt ihres Orts, der an einer Hauswand liegt) ----------
    const tuer = await ev(p, () => { const T = window.__T, Lt = window.__leute, L = Lt.L; let starts = 0, nichtAmOrt = 0, anWand = 0, haus = 0, ankunft = 0; const fern = [];
      L.beobachte = (art, q, d) => { if (art === 'start' && d.modus === 'fuss' && d.von >= 0 && d.von < L.AUS) { starts++; const o = L.orte[d.von]; if (!(o.aussen ? o.steh : [o.k]).some(s => { const k = L.punkt(s); return Math.hypot(q.x - k[0], q.z - k[1]) <= 0.11; })) nichtAmOrt++;
          if (o.art === 'haus') { haus++; const w = T.wandAbstand(q.x, q.z); if (w <= 1.5) anWand++; else if (fern.length < 4) fern.push(o.id + ' ' + w.toFixed(1) + ' m'); } } else if (art === 'ankunft') ankunft++; };
      T.uhr(16.5); T.lauf(120 * 60); L.beobachte = null; return { starts, nichtAmOrt, haus, anWand, ankunft, fern, stunde: +window.__welt.uhr.stunde.toFixed(2) }; });
    pruefe('LW5 Benannte beginnen ihren Weg am Türpunkt ihres Orts (im Freien: an ihrem Stehplatz); bei Häusern liegt er an der Hauswand (mindestens 95 %)', tuer && tuer.starts >= 100 && tuer.nichtAmOrt === 0 && tuer.haus >= 30 && tuer.anWand >= tuer.haus * 0.95 && tuer.ankunft >= 50, JSON.stringify(tuer));
    // ---------- LW6: Entwickler-Hilfen, Gruppe „Leute“ ----------
    const dev = await ev(p, () => { const Lt = window.__leute, g = document.querySelector('#devliste details'), kn = (t) => [...document.querySelectorAll('#devliste button')].find(b2 => b2.dataset.leute && b2.dataset.leute.startsWith(t));
      const r = { gruppe: g && g.querySelector('summary').textContent, offen: g && g.open }; Lt.zeig(); r.zaehler = document.getElementById('leutezaehler').textContent.slice(0, 60);
      const k1 = kn('Person verfolgen: die nächste, die gerade geht'); if (!k1) return { ...r, fehler: 'Knopf fehlt' }; k1.click(); r.wer = document.getElementById('leutewer').textContent.slice(0, 80); r.folgt = Lt.zustand.folgt;
      kn('Tagesplan').click(); r.plan = document.getElementById('leuteplan').innerHTML.split('<br>').length; r.planAnfang = document.getElementById('leuteplan').textContent.slice(0, 40);
      kn('Zu dieser Person springen').click(); const q = Lt.L.personen[r.folgt]; r.abstand = +Math.hypot(q.x - __sp.x, q.z - __sp.z).toFixed(1);
      kn('Mitgehen').click(); window.__T.lauf(900); r.geht = q.modus === 'fuss'; r.abstandNach = +Math.hypot(q.x - __sp.x, q.z - __sp.z).toFixed(1); r.stufe = window.__welt.stufen.ist(q.id) || 'drinnen';
      kn('Ferne Leute').click(); r.fern = Lt.zustand.fernPunkte; kn('Ferne Leute').click(); kn('Verfolgen aus').click(); r.aus = Lt.zustand.folgt === -1 && !Lt.zustand.mit;
      // zu Leuten springen, die im Haus sind (Befund 18 der zweiten Prüfung): der Spieler steht danach vor der Tür, nie im Haus
      const T = window.__T, drin = Lt.L.personen.filter(x => x.ort === x.heim && Lt.L.orte[x.ort].art === 'haus').filter((x, i) => i % 60 === 0).slice(0, 40); r.drin = drin.length; r.imHaus = 0; r.weitVonTuer = 0; r.nichtHin = 0;
      for (const x of drin) { Lt.folge(x.nr); if (!Lt.hin(x.nr)) { r.nichtHin++; continue; } const t = Lt.L.punkt(Lt.L.orte[x.ort].k); if (T.imHaus(__sp.x, __sp.z)) r.imHaus++; if (Math.hypot(__sp.x - t[0], __sp.z - t[1]) > 8) r.weitVonTuer++; } Lt.folge(-1); return r; });
    pruefe('LW6 Entwickler-Hilfen „Leute“: Zähler, Person verfolgen, Tagesplan, hinspringen, mitgehen, ferne Punkte', dev && /^Leute/.test(dev.gruppe || '') && dev.offen && /Benannte 3485/.test(dev.zaehler || '') && /Person \d+/.test(dev.wer || '') && dev.plan >= 2 && /^00:00/.test(dev.planAnfang || '') && dev.abstand <= 5 && (!dev.geht || dev.abstandNach <= 16) && dev.fern === true && dev.aus && dev.drin >= 20 && dev.imHaus === 0 && dev.weitVonTuer === 0 && dev.nichtHin <= 2, JSON.stringify(dev));
    // ---------- LW7: Sprungpunkte „Test: Leute – …“ stellen die Uhr; es sind Leute da (nachts wenige) ----------
    const orte = await ev(p, () => { const T = window.__T, Lt = window.__leute, r = []; __sicht(1); for (const o of D.orte.filter(q => /^Test: Leute – /.test(q.n))) { T.ort(o.n); T.lauf(240, 60); zeichne(0); const s = Lt.stand();
        r.push({ n: o.n.slice(14), uhr: o.lichtUhr, stunde: +window.__welt.uhr.stunde.toFixed(1), gezeichnet: s.gezeichnet, namenlose: s.namenlose, frei: !__blockiert(o.x, o.z, .3), soll: !!o.soll, fehlt: !!o.fehlt }); } return r; });
    const nachts = Array.isArray(orte) ? orte.filter(o => o.uhr >= 1 && o.uhr <= 4) : [], tags = Array.isArray(orte) ? orte.filter(o => !(o.uhr >= 1 && o.uhr <= 4)) : [];
    pruefe('LW7 Sprungpunkte „Test: Leute – …“: mindestens 5, Uhr gestellt, frei begehbar, mit Soll und Fehlt; am Tag Leute im Bild, nachts fast keine', Array.isArray(orte) && orte.length >= 5 && orte.every(o => Math.abs(o.stunde - o.uhr) < 0.3 && o.frei && o.soll && o.fehlt) && tags.every(o => o.gezeichnet >= 8) && nachts.length >= 1 && nachts.every(o => o.gezeichnet <= 12), JSON.stringify(orte));
    // ---------- LW8: Speichern und Laden mit Leuten ----------
    const sl = await ev(p, () => { const T = window.__T, W = window.__welt, Lt = window.__leute; T.ort('Test: Leute – Markt am Vormittag'); T.lauf(600); const text = W.speichere(), n0 = Lt.stand(); T.lauf(360); const s1 = W.pruefsumme(), n1 = Lt.stand();
      T.lauf(900); const l = W.lade(text); const nL = Lt.stand(); T.lauf(360); const s2 = W.pruefsumme();
      const d = JSON.parse(text); delete d.teile.leute; window.__fundament.siegeln(d); const ohne = W.lade(JSON.stringify(d));
      localStorage.clear(); const a = window.__speichern(), c = window.__laden(false);
      return { l, s1, s2, kb: Math.round(text.length / 1024), namenlose: [n0.namenlose, nL.namenlose], fuss: [n0.fuss, nL.fuss], ohne, knopf: [a, c] }; });
    pruefe('LW8 Speichern und Laden: gleiche Leute an gleicher Stelle (Prüfsumme nach 3 Spielminuten gleich); Stand ohne Leute abgelehnt', sl && sl.l && sl.l.ok && sl.s1 === sl.s2 && sl.namenlose[0] === sl.namenlose[1] && sl.fuss[0] === sl.fuss[1] && sl.ohne && sl.ohne.ok === false && /leute/.test(sl.ohne.grund || '') && sl.knopf[0].ok && sl.knopf[1].ok, JSON.stringify(sl));
    // ---------- LW9: Zeitsprung ----------
    const zs = await ev(p, () => { const T = window.__T, W = window.__welt, Lt = window.__leute; const vor = new Set(Lt.L.namenlose().map(n => n.id)); const ok = W.springe(6 * 3600); const s = Lt.stand(); const alt = Lt.L.namenlose().filter(n => vor.has(n.id)).length; T.lauf(12);
      return { ok, summe: s.drin + s.draussen + s.fuss + s.fahrt + s.auswaerts, fuss: s.fuss, alt, danach: Lt.stand().namenlose, fehler: W.fehlerZahl, stunde: +W.uhr.stunde.toFixed(1) }; });
    pruefe('LW9 Zeitsprung 6 Stunden: jeder steht nach Plan (niemand mitten auf dem Weg), die Straße wird neu belegt, kein Fehler', zs && zs.ok && zs.summe === 3485 && zs.fuss === 0 && zs.alt === 0 && zs.fehler === 0, JSON.stringify(zs));
    // ---------- LW10: Rechenzeit einer Runde mit Leuten (Berufsverkehr am Markt) ----------
    const zeit = await ev(p, () => { const T = window.__T, W = window.__welt; T.uhr(6.75); T.ort('Test: Leute – Markt am Vormittag'); T.uhr(6.9); const t = []; for (let i = 0; i < 7200; i++) { const a = performance.now(); W.schritt(); t.push(performance.now() - a); }
      t.sort((x, y) => x - y); return { mittel: +(t.reduce((x, y) => x + y, 0) / t.length).toFixed(3), p99: +t[Math.floor(t.length * .99)].toFixed(2), spitze: +t[t.length - 1].toFixed(1), stunde: +W.uhr.stunde.toFixed(2), stand: window.__leute.stand().stufen }; });
    pruefe('LW10 Rechenzeit je Runde, 7 bis 8 Uhr am Markt: Mittel unter 1 ms, p99 unter 4 ms', zeit && zeit.mittel < 1 && zeit.p99 < 4, JSON.stringify(zeit));
    // ---------- LW11: die Figuren stehen wirklich im Bild (Bild mit und ohne Leute unterscheidet sich) ----------
    const gez = await ev(p, () => { const T = window.__T, W = window.__welt; __sicht(1); T.uhr(11); T.ort('Test: Leute – Markt am Vormittag'); const da_ = () => window.__leute.L.namenlose().filter(q => W.stufen.imBild(q.x, q.z) && Math.hypot(q.x - __sp.x, q.z - __sp.z) < 100 && !T.verdeckt(eye[0], eye[2], q.x, q.z)).length; let k = 0; while (da_() < 3 && k++ < 90) T.lauf(120, 60);
      const cv = document.querySelector('canvas'); zeichne(0); const mit = cv.toDataURL('image/png'), n = da_();
      const z = window.__leuteZeichne; window.__leuteZeichne = null; zeichne(0); const ohne = cv.toDataURL('image/png'); window.__leuteZeichne = z; zeichne(0); const wieder = cv.toDataURL('image/png'); __sicht(1); return { n, runden: k * 120, anders: mit !== ohne, gleich: mit === wieder, laenge: [mit.length, ohne.length] }; });
    pruefe('LW11 Figuren im Bild (mindestens 3 Namenlose sichtbar, näher als 100 m): Bild mit Leuten ist anders als ohne, und zweimal gleich', gez && gez.n >= 3 && gez.anders && gez.gleich, JSON.stringify(gez));
    // ---------- LW14: wer in der Nähe geht, geht im echten Schritt – auch wer vor den Augen des Spielers aus einer Tür tritt (Befund 12.12.: blieb „fern“ und raste) ----------
    const tempo = await ev(p, () => { const T = window.__T, W = window.__welt, L = window.__leute.L; __sicht(1); T.uhr(16.9); T.ort('Test: Leute – Feierabend in der Platte'); let proben = 0, zuSchnell = 0, fernNah = 0, max = 0, neuNah = 0; const vor = new Map(), alt = new Set();
      for (let s = 0; s < 90; s++) { T.lauf(60, 30); const jetzt = new Map(); for (const q of L.personen.filter(x => x.modus === 'fuss').concat(L.namenlose())) { const d = Math.hypot(q.x - __sp.x, q.z - __sp.z); if (d > 110) continue; jetzt.set(q.id, [q.x, q.z]);
          const st = W.stufen.ist(q.id); if (st === 'fern' && vor.has(q.id)) fernNah++; if (!alt.has(q.id) && s > 0) { neuNah++; } alt.add(q.id);   /* wer in genau dieser Runde entstand, ist noch nicht eingestuft */ const v = vor.get(q.id); if (v) { proben++; const m = Math.hypot(q.x - v[0], q.z - v[1]); max = Math.max(max, m); if (m > 1.4 * 1.15 + .2) zuSchnell++; } }
        vor.clear(); for (const [k, v] of jetzt) vor.set(k, v); }
      return { proben, zuSchnell, fernNah, schnellste: +max.toFixed(2), neuInDerNaehe: neuNah, stunde: +W.uhr.stunde.toFixed(2) }; });
    pruefe('LW14 Feierabend in der Platte, 90 Sekunden: im Umkreis von 110 m geht niemand schneller als 1,4 m/s, keiner bleibt in der Stufe „fern“', tempo && tempo.proben >= 300 && tempo.zuSchnell === 0 && tempo.fernNah === 0 && tempo.neuInDerNaehe >= 5, JSON.stringify(tempo));
    // ---------- LW15: volles Kontingent (Befund 1 der zweiten Prüfung): am Bahnhof im Berufsverkehr bleibt mancher nah am Spieler in der Stufe „fern“ – er geht trotzdem in echtem Schritt und wird gezeichnet ----------
    const voll = await ev(p, () => { const T = window.__T, W = window.__welt, Lt = window.__leute, L = Lt.L; __sicht(1); T.uhr(6.9, true); T.ort('Test: Leute – Berufsverkehr am Bahnhof'); let proben = 0, zuSchnell = 0, max = 0, fernNah = 0, fehlt = 0, vollM = 0, maxDa = 0; const vor = new Map();
      for (let s = 0; s < 75; s++) { T.lauf(60, 60); if (W.stufen.n.mittel >= W.stufen.grenzen.kontingentMittel) vollM++; const jetzt = new Map(); let da = 0;
        for (const q of L.personen.filter(x => x.modus === 'fuss' || (x.ort >= 0 && x.ort < L.AUS && L.orte[x.ort].aussen)).concat(L.namenlose())) { const d = Math.hypot(q.x - __sp.x, q.z - __sp.z); if (d > 300) continue; da++; if (W.stufen.ist(q.id) === 'fern') fernNah++; if (q.modus !== 'fuss' && q.weg === undefined) continue; jetzt.set(q.id, [q.x, q.z]);
          const v = vor.get(q.id); if (v) { proben++; const m = Math.hypot(q.x - v[0], q.z - v[1]); max = Math.max(max, m); if (m > 1.4 * 1.15 + .3) zuSchnell++; } }
        if (da > maxDa) maxDa = da; if (Lt.zustand.gezeichnet < da) fehlt += da - Lt.zustand.gezeichnet; vor.clear(); for (const [k, v] of jetzt) vor.set(k, v); }
      return { proben, zuSchnell, schnellste: +max.toFixed(2), fernNah, nichtGezeichnet: fehlt, mittelVollInSekunden: vollM, meisteIn300m: maxDa, stufen: { ...W.stufen.n }, stunde: +W.uhr.stunde.toFixed(2), wochentag: W.uhr.wochentag }; });
    pruefe('LW15 Berufsverkehr am Bahnhof an einem Werktag, 75 Sekunden: auch bei vollem Kontingent geht im Umkreis von 300 m niemand schneller als 1,4 m/s, und jeder dort wird gezeichnet (auch wer „fern“ bleiben muss)', voll && voll.proben >= 1000 && voll.wochentag < 5 && voll.zuSchnell === 0 && voll.nichtGezeichnet === 0 && voll.fernNah > 0, JSON.stringify(voll));
    // ---------- LW12: Kontingent der Stufen ----------
    const kon = await ev(p, () => { const W = window.__welt, s = window.__leute.stand(); return { stufenAlle: { ...W.stufen.n }, grenzen: [W.stufen.grenzen.nahMax ?? null, W.stufen.grenzen.mittelMax ?? null], namenlose: s.namenlose, hoechstens: D.belegung.hoechstens, fehler: W.fehlerZahl }; });
    pruefe('LW12 Kontingent: höchstens 150 nah und 300 mittel, Namenlose höchstens wie in der Tabelle, kein Fehler der Welt', kon && kon.stufenAlle.nah <= 150 && kon.stufenAlle.mittel <= 300 && kon.namenlose <= kon.hoechstens && kon.fehler === 0, JSON.stringify(kon));
  }
  pruefe('LW13 Seite ohne Fehler (Browser)', f.length === 0, JSON.stringify(f.slice(0, 3)));
  await b.close();
  const gruen = teile.filter(t => t[1]).length, ok = gruen === teile.length;
  if (process.argv.includes('--json')) console.log(JSON.stringify({ ok, teile }));
  else { for (const [n, o, i] of teile) console.log(`${o ? 'grün' : 'ROT '} ${n}${i ? '\n      ' + i : ''}`); console.log(`LW ${ok ? 'grün' : 'ROT'}: ${gruen} von ${teile.length} Teilen (${path.basename(datei)})`); }
  process.exit(ok ? 0 : 1);
})();
