// THE BLOCK – Ladetest der Probe-Spieldatei der Spur A „Geld und Aufstieg“ (Ausbau-Läufe 27.–28.11.2026; F20, F58, F64, F67, F80).
// Paket A1 (Auftrag 2026-11-27-1644-ausbau-a, Bauzettel docs/plan/bauzettel-offene-punkte-ab.md): lädt ohne Fehler; die Daten D sind bis auf die Sprungpunkte dieselben wie in der
// Probe-Spieldatei Gamedesign (auf der die Node-Prüfungen rechnen); Sprungpunkte „Test: A1 – …“ in „Neu zum Testen“; am Markt nimmt bei vollen Benannten ein Läufer Bestechungsgeld und
// schweigt dann ohne Akte (Zettel, Auskunft an NPC I und an die Polizei – mit dem Läufer und nur mit der Nummer), ein anderer nicht; ein Laden in Not schließt in der Seite ab Spieltag 0
// erst an der 30. Not-Prüfung (29: noch offen, Zettel „Pleite nach 30“); der Text des Sprungpunkts „Wache“ nennt, was der Kern tut.
// Gegenprobe: gegen die Probe-Spieldatei Gamedesign meldet er „Ausbau A fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-ausbau-a-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const SOLL = { not_tage: 30, schweigt_tage: 14, punkte: ['Test: A1 – Bestechen, wenn die Benannten voll sind (er schweigt)', 'Test: A1 – Laden in Not (Pleite erst nach 30 Tagen)'], wache: 'Test: Polizei II – Wache (Uniform, Gewahrsam)' };
const dAus = datei => { const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return JSON.parse(s.slice(i, j + 1)); } } throw new Error('D nicht gefunden'); };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-a.html'), f = [];
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  // dieselben Daten wie die Node-Prüfungen (F58): D ohne die Sprungpunkte gleich der Probe-Spieldatei Gamedesign
  { const a = dAus(datei), g = dAus(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html')), h = o => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12), ungleich = [];
    for (const k of new Set(Object.keys(a).concat(Object.keys(g)))) if (k !== 'orte' && h(a[k] === undefined ? null : a[k]) !== h(g[k] === undefined ? null : g[k])) ungleich.push(k);
    console.log('Daten D gegen die Probe Gamedesign:', Object.keys(a).length, 'Schlüssel, ungleich (ohne orte):', ungleich.join(', ') || 'keiner'); if (ungleich.length && datei.endsWith('probe-a.html')) f.push('Daten D weichen ab: ' + ungleich.join(', ')); }
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }); } catch (e) { f.push('lädt nicht in 150 s'); }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  if (!f.length) {
    const da = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da || !da.includes('A1')) f.push('Ausbau A fehlt in der Seite (window.__ausbauA, Paket A1)');
    else {
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).filter(o => o[1].startsWith('Test: A1') || o[1].startsWith('Test: Polizei II – Wache')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · '));
      for (const n of SOLL.punkte) if (!t.some(x => x[1] === n && x[2] === 'Neu zum Testen')) f.push('Sprungpunkt fehlt: ' + n);
      // Text „Wache“ nach dem Kern (F80): nennt, dass eine Fahndung nach dem Anziehen in Uniform beschreibt; behauptet nicht mehr das Gegenteil
      const w = t.find(x => x[1] === SOLL.wache);
      if (!w) f.push('Sprungpunkt fehlt: ' + SOLL.wache); else { if (/in Uniform erkennt dich die Streife nicht, bis sie 20 s bei dir ist/.test(w[3])) f.push('Wache: alter, falscher Text'); if (!/NACH dem Anziehen beschreibt dich in Uniform/.test(w[3]) || !/20 echte Sekunden/.test(w[3])) f.push('Wache: Text nennt den Kern nicht'); }
      const knopf = tx => `[...document.querySelectorAll('#devknoepfe button')].find(b => b.textContent === ${JSON.stringify(tx)}).click()`;
      // ---------- Bestechen bei vollen Benannten ----------
      const pb = t.find(x => x[1] === SOLL.punkte[0]);
      if (pb) {
        const r = await p.evaluate(([i, kVoll, kBest, tage]) => { __sprung(i); const X = window.__npc2(), n2 = X.n2, P = window.__polizei().P, g = window.__geld().g; __schritt(0.05, 60);
          eval(kVoll); g.schoepfe('sp:bar', 500000, 'w', 'entwickler'); const bef0 = n2.befoerderte.length, aus = []; let nimmt = null, zettel = null;
          const frei = () => X.F.leute.filter(m => X.F.K[m.e][2] === 'gehweg' && !m.benannt && !n2.still_nr.has(m.nr)).sort((a, b2) => a.nr - b2.nr);
          const versucht = new Set();
          for (let k = 0; k < 25 && !nimmt; k++) { const m = frei().find(q => !versucht.has(q.nr)); if (!m) { __schritt(0.05, 40); continue; } versucht.add(m.nr);
            const q = X.F.lage(m); X.W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; eval(kBest); aus.push(X.meldung());
            if (/nimmt das Geld/.test(X.meldung())) { nimmt = m; window.__npc2Zeichne(); const z = document.getElementById('n2zettel'); zettel = z && z.style.display === 'block' ? z.textContent : null; } }
          if (!nimmt) return { aus, bef0 };
          const anderer = frei()[0], t0 = X.W.uhr.t, fr = m => ({ npc1: !!X.N.o.schweigt(m), polizei: !!P.schweigt(m), nummer: !!P.schweigt({ nr: m.nr }) });
          const jetzt = fr(nimmt), fremd = anderer ? fr(anderer) : null; X.W.uhr.t = t0 + (tage - 0.1) * 86400; const vor = fr(nimmt); X.W.uhr.t = t0 + (tage + 0.1) * 86400; const nach = fr(nimmt); X.W.uhr.t = t0;
          return { aus: aus.slice(-2), versuche: aus.length, bef0, bef1: n2.befoerderte.length, voll: n2.z.voll, zahl: n2.still_nr.size, jetzt, fremd, vor, nach, zettel: zettel && zettel.slice(0, 400) }; },
          [pb[0], knopf('Benannte voll setzen (Obergrenze = jetzige Zahl)'), knopf('Bestechen 100 DM'), SOLL.schweigt_tage]);
        console.log('Benannte voll:', JSON.stringify(r));
        const alle = o => o && o.npc1 && o.polizei && o.nummer, keiner = o => o && !o.npc1 && !o.polizei && !o.nummer;
        if (!r.jetzt) f.push('Fall leer: kein Läufer nahm 100 DM (' + JSON.stringify(r.aus) + ')');
        else { if (r.bef1 !== r.bef0) f.push('trotz voller Benannter befördert (' + r.bef0 + ' → ' + r.bef1 + ')'); if (!(r.zahl >= 1)) f.push('kein Schweigen als Zahl');
          if (!alle(r.jetzt)) f.push('Bestochener ohne Akte schweigt nicht ' + JSON.stringify(r.jetzt)); if (!r.fremd) f.push('Fall leer: kein zweiter Läufer'); else if (!keiner(r.fremd)) f.push('ein Unbeteiligter schweigt ' + JSON.stringify(r.fremd));
          if (!alle(r.vor)) f.push('schweigt nach 13,9 Spieltagen nicht mehr'); if (!keiner(r.nach)) f.push('schweigt nach 14,1 Spieltagen noch');
          if (!r.zettel || !/schweigt \(ohne Akte/.test(r.zettel)) f.push('Zettel zeigt das Schweigen nicht: ' + r.zettel); }
        await p.screenshot({ path: 'ausbau_a1_voll.png' });
      }
      // ---------- Laden in Not: Pleite erst an der 30. Not-Prüfung (ab Spieltag 0 der Seite) ----------
      const pl = t.find(x => x[1] === SOLL.punkte[1]);
      if (pl) {
        const r = await p.evaluate(([i, N]) => { __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const B = window.__betriebe(), b = B.b, g = B.g, W = B.W, L = window.__wirtschaft().hier(); if (!L) return { hier: null };
          const s = b.S.get(L.id), st = id => { const T = g.stand(id); return T ? T.s + T.w : 0; }, zt = () => { window.__wirtschaftZeichne(); window.__betriebeZeichne(); const z = document.getElementById('bzettel'); return z && z.style.display !== 'none' ? z.textContent.slice(0, 160) : null; };
          const druecke = () => { const k = st(L.kasse), fx = L.fix_pf; if (k > fx / 2) g.vernichte(L.kasse, k - Math.floor(fx / 2), 'entwickler'); };
          const lauf = []; let zettel29 = null, stand29 = null;
          for (let d = 1; d <= N; d++) { for (let h = 0; h < 4; h++) { druecke(); W.uhr.t += 21600; __schritt(0.05, 3); } lauf.push(s.stand === 'offen' ? s.not_tage : -1); if (d === N - 1) { zettel29 = zt(); stand29 = s.stand; } }
          return { hier: L.id, art: L.art, text: D.orte[i].soll.includes('(' + L.id + ', '), tag0: Math.floor((W.uhr.t - N * 86400) / 86400), regel: b.R.not_tage, not29: lauf[N - 2], stand29, zettel29, standN: s.stand, zettelN: zt(), pleiten: b.z.pleiten }; }, [pl[0], SOLL.not_tage]);
        console.log('Laden in Not:', JSON.stringify(r));
        if (!r.hier) f.push('Fall leer: am Sprungpunkt „Laden in Not“ steht man vor keinem Laden');
        else { if (!r.text) f.push('der Sprungpunkt-Text nennt einen anderen Laden als den, vor dem man steht (' + r.hier + ')'); if (r.regel !== SOLL.not_tage) f.push('Kern in der Seite: Pleite nach ' + r.regel + ' Tagen'); if (r.stand29 !== 'offen' || r.not29 !== SOLL.not_tage - 1) f.push('nach 29 Not-Prüfungen: Stand ' + r.stand29 + ', Not-Tage ' + r.not29);
          if (!r.zettel29 || !new RegExp('in Not seit ' + (SOLL.not_tage - 1) + ' Tagen \\(Pleite nach ' + SOLL.not_tage + '\\)').test(r.zettel29)) f.push('Zettel nach 29 Tagen: ' + r.zettel29);
          if (r.standN !== 'leer' || !r.zettelN || !/ZU VERMIETEN/.test(r.zettelN)) f.push('nach 30 Not-Prüfungen nicht geschlossen: ' + r.standN + ' / ' + r.zettelN); }
        await p.screenshot({ path: 'ausbau_a1_not.png' });
      }
      // zuletzt (ändert Kleidung und Fahndung):
      // der Kern in der Seite tut, was der Text sagt: Uniform, dann Fahndung gemeldet → Beschreibung „uniform“, passt
      if (w) { const u = await p.evaluate(([i]) => { __sprung(i); __schritt(0.05, 20); const Q = window.__polizei2 && window.__polizei2(); if (!Q) return null; const P2 = Q.P2 || Q.Q || Q.p2, P = window.__polizei().P; if (!P2) return { fehlt: Object.keys(Q) };
          const r = P2.uniform(), s = Q.W.spieler, T = P.tat({ nr: 'a1test', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); P.meldung(T, 'zeuge', true, -1);
          return { uniform: r.ok || r.grund, kleidung: P2.kleidung, beschreibung: P.fahndung.beschreibung, passt: P2.passt(P2.merkmale()), stufe: P.fahndung.stufe }; }, [w[0]]);
        console.log('Wache:', JSON.stringify(u));
        if (!u || u.fehlt) f.push('Wache: Polizei II nicht erreichbar ' + JSON.stringify(u)); else if (u.uniform !== true || u.kleidung !== 'uniform' || !u.beschreibung || u.beschreibung.kleidung !== 'uniform' || !u.passt || !(u.stufe > 0)) f.push('Wache: Kern tut nicht, was der Text sagt ' + JSON.stringify(u));
      }
    }
  }
  console.log(f.length ? 'AUSBAU-A-WELT: FEHLER ' + JSON.stringify(f) : 'AUSBAU-A-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
