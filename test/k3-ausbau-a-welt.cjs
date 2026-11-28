// THE BLOCK – Ladetest der Probe-Spieldatei der Spur A „Geld und Aufstieg“ (Ausbau-Läufe 27.–28.11.2026; F20, F58, F64, F67, F80).
// Paket A1 (Auftrag 2026-11-27-1644-ausbau-a, Bauzettel docs/plan/bauzettel-offene-punkte-ab.md): lädt ohne Fehler; die Daten D sind bis auf die Sprungpunkte dieselben wie in der
// Probe-Spieldatei Gamedesign (auf der die Node-Prüfungen rechnen); Sprungpunkte „Test: A1 – …“ in „Neu zum Testen“; am Markt nimmt bei vollen Benannten ein Läufer Bestechungsgeld und
// schweigt dann ohne Akte (Zettel, Auskunft an NPC I und an die Polizei – mit dem Läufer und nur mit der Nummer), ein anderer nicht; ein Laden in Not schließt in der Seite ab Spieltag 0
// erst an der 30. Not-Prüfung (29: noch offen, Zettel „Pleite nach 30“); der Text des Sprungpunkts „Wache“ nennt, was der Kern tut.
// Gegenprobe: gegen die Probe-Spieldatei Gamedesign meldet er „Ausbau A fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-ausbau-a-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const SOLL_A2 = { stunde_pf: 960, punkte: ['Test: A2 – Kiosk: Stelle annehmen, Schicht arbeiten, Lohn', 'Test: A2 – Kneipe: Schicht bis nach Mitternacht', 'Test: A2 – Bank: keine Stelle ohne Ausbildung', 'Test: A2 – Hotel: rund um die Uhr (Schicht über Mitternacht)', 'Test: A2 – Laden mit Tür in der Hauswand (Passanten sehen die Kundschaft)'] };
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
  // ================= Lauf 2 (27.11.2026): frische Seite – A1 „Laden in Not“ nur über den Knopf, den der Sprungpunkt-Text nennt (zweiter Prüfer), und Paket A2 Arbeit =================
  if (!f.length && datei.endsWith('probe-a.html')) {
    const neuLaden = async () => { await p.reload(); try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }); } catch (e) { f.push('lädt nach dem Neuladen nicht in 150 s'); } };
    const knopf = tx => `[...document.querySelectorAll('#devknoepfe button')].find(b => b.textContent === ${JSON.stringify(tx)}).click()`;
    await neuLaden();
    const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).filter(o => o[1].startsWith('Test: A')));
    // ---------- A1: der Weg des Textes – „1 Spielwoche vorspulen“, bis „in Not“ und „ZU VERMIETEN“ erscheinen; die Zahlen im Text sind die gemessenen ----------
    const pl = t.find(x => x[1] === SOLL.punkte[1]);
    if (pl) {
      const r = await p.evaluate(([i, kn]) => { __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const L = window.__wirtschaft().hier(); if (!L) return { hier: null };
        const zt = () => { window.__wirtschaftZeichne(); window.__betriebeZeichne(); const z = document.getElementById('bzettel'); return z && z.style.display !== 'none' ? z.textContent : ''; };
        let not = null, zu = null; const lauf = [];
        for (let k = 1; k <= 24 && zu === null; k++) { eval(kn); __schritt(0.05, 4); const z = zt(); const m = z.match(/in Not seit (\d+) Tagen/); lauf.push(/ZU VERMIETEN/.test(z) ? 'zu' : m ? +m[1] : 0); if (not === null && m) not = k; if (/ZU VERMIETEN/.test(z)) zu = k; }
        return { hier: L.id, not, zu, lauf, text: D.orte[i].soll }; }, [pl[0], knopf('1 Spielwoche vorspulen')]);
      console.log('Laden in Not (nur Vorspulen):', JSON.stringify({ hier: r.hier, not: r.not, zu: r.zu, lauf: r.lauf }));
      const m = r.text && r.text.match(/„in Not“ steht nach dem (\d+)\. Mal, „ZU VERMIETEN“ nach dem (\d+)\. Mal/);
      if (!r.hier) f.push('Fall leer: „Laden in Not“ ohne Laden'); else if (r.not === null || r.zu === null || !(r.zu > r.not)) f.push('nur mit dem Knopf „1 Spielwoche vorspulen“ kam der Laden nicht in Not und zu: ' + JSON.stringify(r.lauf));
      else if (!m) f.push('Sprungpunkt-Text „Laden in Not“ nennt die gemessenen Zahlen nicht'); else if (+m[1] !== r.not || +m[2] !== r.zu) f.push('Sprungpunkt-Text „Laden in Not“ nennt ' + m[1] + '/' + m[2] + ', gemessen ' + r.not + '/' + r.zu);
      // zwischen dem ersten „in Not“ und „ZU VERMIETEN“ liegen mindestens 30 Spieltage: bei 7 Tagen je Knopf mindestens 4 Mal
      if (r.not !== null && r.zu !== null && (r.zu - r.not) * 7 + 7 < SOLL.not_tage) f.push('zu nach ' + (r.zu - r.not) + ' Wochen in Not (Regel ' + SOLL.not_tage + ' Tage)');
    }
    // ---------- A2 Arbeit ----------
    await neuLaden();
    const da = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da || !da.includes('A2')) f.push('Ausbau A2 fehlt in der Seite (window.__ausbauA, Paket A2)');
    else {
      for (const n of SOLL_A2.punkte) if (!t.some(x => x[1] === n && x[2] === 'Neu zum Testen')) f.push('Sprungpunkt fehlt: ' + n);
      const pk = t.find(x => x[1] === SOLL_A2.punkte[0]), pb = t.find(x => x[1] === SOLL_A2.punkte[2]), pn = t.find(x => x[1] === SOLL_A2.punkte[1]);
      if (pk) {
        const r = await p.evaluate(([i, kAn, kBeg, kEnd, kVor, kKue]) => { __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const A = window.__ausbauA().a2, ar = A.ar, W = A.W, g = window.__geld().g, L = window.__wirtschaft().hier(); if (!L) return { hier: null };
          const bar = () => g.stand('sp:bar').s, schw = () => g.stand('sp:bar').w, kasse = () => { const T = g.stand(L.kasse); return T.s + T.w; }, zt = () => { window.__ausbauAZeichne(); const z = document.getElementById('azettel'); return z && z.style.display !== 'none' ? z.textContent : null; };
          const zae = a => W.ereignisse.zaehler[a] || 0, N = window.__npc && window.__npc(), zeugen0 = N ? N.n.zeugen.length : 0, aus = { hier: L.id, art: L.art, text: D.orte[i].soll.includes('(' + L.id + ', '), tag: Math.floor(W.uhr.t / 86400), uhr: W.uhr.text() };
          eval(kAn); aus.stelle = ar.stelle && ar.stelle.id; aus.z1 = zt();
          const b0 = bar(), w0 = schw(), e0 = [zae('job_schicht'), zae('job_kundschaft'), zae('job_unbesetzt')]; eval(kBeg); aus.laeuft = !!ar.schicht; aus.z2 = zt();
          // 2 Spielstunden in Schritten von 20 Spielminuten (der Spieler bleibt an der Tür)
          for (let k = 0; k < 6; k++) { W.uhr.t += 1200; __schritt(0.05, 3); } aus.noch = !!ar.schicht; const k0 = kasse(); eval(kEnd); __schritt(0.05, 3);
          aus.lohn = bar() - b0; aus.schwarz = schw() - w0; aus.kasse = k0 - kasse(); aus.z3 = zt(); aus.ort = ar._ort(L); aus.sicht = D.k3n.laeden[L.id]; aus.ev = [zae('job_schicht') - e0[0], zae('job_kundschaft') - e0[1], zae('job_unbesetzt') - e0[2]];
          // zweite Schicht: bis zum Ende vorspulen (Ladenschluss oder 8 Stunden) – danach heute keine mehr, wenn 8 Stunden voll sind
          const b1 = bar(), m0 = ar.z.minuten; eval(kBeg); const bis = ar.schicht ? ar.schicht.ende : null, t1 = W.uhr.t; eval(kVor); __schritt(0.05, 4); aus.vor = { lief: bis !== null, zu_ende: !ar.schicht, min: ar.z.minuten - m0, soll_min: bis !== null ? Math.floor((bis - t1) / 60) : null, lohn: bar() - b1 };
          // Polizei der Seite: Fahndung → keine neue Schicht; Festnahme beendet eine laufende Schicht (Regel 11: neuer Zustand mit den Kernen, die ihn lesen)
          const P = window.__polizei().P, Q = window.__polizei2().Q; W.uhr.t = (Math.floor(W.uhr.t / 86400) + 1) * 86400 + 10 * 3600; __schritt(0.05, 4);
          const wt = ((Math.floor(W.uhr.t / 86400) % 7) + 7) % 7; aus.pol = { wochentag: wt, beg: ar.beginnen() };
          if (aus.pol.beg.ok) { W.uhr.t += 3600; __schritt(0.05, 3); const s = W.spieler, T = P.tat({ nr: 'a2test', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); P.meldung(T, 'zeuge', true, -1); __schritt(0.05, 3);
            aus.pol.stufe = P.fahndung.stufe; aus.pol.laeuft_gesucht = !!ar.schicht; const b2 = bar(); Q.festnahme(); __schritt(0.05, 3); aus.pol.gewahrsam = !!Q.gewahrsam; aus.pol.laeuft_gewahrsam = !!ar.schicht; aus.pol.lohn = bar() - b2; aus.pol.beg2 = ar.beginnen(); aus.pol.z = zt(); }
          aus.zeugen = N ? N.n.zeugen.length - zeugen0 : null; aus.geld = g.pruefe(); aus.pruefe = ar.pruefe(); return aus; },
          [pk[0], knopf('Stelle hier annehmen'), knopf('Schicht beginnen'), knopf('Schicht beenden'), knopf('Bis Schichtende vorspulen'), knopf('Kündigen')]);
        console.log('A2 Kiosk:', JSON.stringify(r));
        if (!r.hier) f.push('Fall leer: am Sprungpunkt A2 Kiosk steht man vor keinem Laden');
        else { if (!r.text || r.art !== 'kiosk') f.push('A2: der Sprungpunkt-Text nennt einen anderen Laden als den, vor dem man steht (' + r.hier + ', ' + r.art + ')');
          if (r.stelle !== r.hier) f.push('A2: Stelle nicht angenommen (' + r.z1 + ')'); if (!r.z1 || !/Stelle: /.test(r.z1) || !/9,60/.test(r.z1)) f.push('A2: Zettel zeigt die Stelle nicht: ' + r.z1);
          if (!r.laeuft || !r.noch || !/Schicht läuft seit/.test(r.z2 || '')) f.push('A2: Schicht läuft nicht (' + r.z2 + ')');
          if (r.lohn !== 8 * SOLL_A2.stunde_pf / 4 || r.schwarz !== 0 || r.kasse !== 0) f.push('A2: 2 Stunden → Lohn ' + r.lohn + ' Pf sauber, ' + r.schwarz + ' schwarz, Kasse des Ladens um ' + r.kasse + ' Pf anders (Soll ' + 2 * SOLL_A2.stunde_pf + ' und 0 – Fassung 2: der Lohn läuft nur durch die Kasse)');
          if (!r.ort || !r.sicht || Math.hypot(r.ort[0] - r.sicht[0], r.ort[1] - r.sicht[1]) > 0.01) f.push('A2: Job-Ereignisse liegen bei ' + JSON.stringify(r.ort) + ' statt am Sichtpunkt des Ladens ' + JSON.stringify(r.sicht));
          if (!/Schicht zu Ende \(beendet\): 120 Minuten/.test(r.z3 || '')) f.push('A2: Zettel nach dem Ende: ' + r.z3);
          if (r.ev[0] !== 2 || !(r.ev[1] >= 3 && r.ev[1] <= 4) || r.ev[2] !== 0) f.push('A2: Ereignisse Schicht/Kundschaft/unbesetzt ' + JSON.stringify(r.ev) + ' statt 2 / 3–4 / 0');
          if (!r.vor.lief || !r.vor.zu_ende || r.vor.min !== r.vor.soll_min || r.vor.lohn !== Math.floor(r.vor.min / 15) * SOLL_A2.stunde_pf / 4) f.push('A2: Vorspulen bis Schichtende ' + JSON.stringify(r.vor));
          if (r.pol.wochentag < 5 && !r.pol.beg.ok) f.push('A2: Schicht am nächsten Tag begann nicht ' + JSON.stringify(r.pol.beg));
          if (r.pol.beg.ok) { if (!(r.pol.stufe >= 1) || !r.pol.laeuft_gesucht) f.push('A2/Polizei: Fahndung Stufe ' + r.pol.stufe + ', laufende Schicht ' + r.pol.laeuft_gesucht + ' (soll weiterlaufen)');
            if (!r.pol.gewahrsam || r.pol.laeuft_gewahrsam || r.pol.lohn !== 4 * SOLL_A2.stunde_pf / 4) f.push('A2/Polizei: Festnahme – Gewahrsam ' + r.pol.gewahrsam + ', Schicht läuft ' + r.pol.laeuft_gewahrsam + ', Lohn ' + r.pol.lohn);
            if (r.pol.beg2.ok || r.pol.beg2.grund !== 'gewahrsam') f.push('A2/Polizei: im Gewahrsam beginnen ' + JSON.stringify(r.pol.beg2)); if (!/festgenommen/.test(r.pol.z || '')) f.push('A2/Polizei: Zettel ' + r.pol.z); }
          if (r.zeugen) f.push('A2: ' + r.zeugen + ' Zeugen durch Job-Ereignisse'); if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A2: Geld-Prüfung ' + JSON.stringify([r.geld, r.pruefe])); }
        await p.screenshot({ path: 'ausbau_a2_kiosk.png' });
      }
      if (pb) { await neuLaden(); const r = await p.evaluate(([i, kAn]) => { __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const A = window.__ausbauA().a2, L = window.__wirtschaft().hier(); if (!L) return { hier: null }; eval(kAn); return { hier: L.id, art: L.art, text: D.orte[i].soll.includes('(' + L.id + ', '), stelle: !!A.ar.stelle, meldung: A.meldung() }; }, [pb[0], knopf('Stelle hier annehmen')]);
        console.log('A2 Bank:', JSON.stringify(r)); if (!r.hier || r.art !== 'bank' || !r.text) f.push('A2 Bank: Sprungpunkt steht nicht vor der genannten Bank ' + JSON.stringify(r)); else if (r.stelle || !/Ausbildung/.test(r.meldung)) f.push('A2 Bank: ' + JSON.stringify(r)); }
      if (pn) { const r = await p.evaluate(([i, kAn, kBeg]) => { __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const A = window.__ausbauA().a2, ar = A.ar, W = A.W, L = window.__wirtschaft().hier(); if (!L) return { hier: null };
          const tag = Math.floor(W.uhr.t / 86400), auf = L.auf.werktag; W.uhr.t = tag * 86400 + (auf[0] - 30) * 60; __schritt(0.05, 3); eval(kAn); const vorher = { stelle: !!ar.stelle, m: A.meldung() };
          W.uhr.t = tag * 86400 + 22 * 3600; __schritt(0.05, 3); window.__wirtschaftZeichne(); eval(kAn); eval(kBeg); const bis = ar.schicht ? ar.schicht.ende : null;
          return { hier: L.id, art: L.art, text: D.orte[i].soll.includes('(' + L.id + ', '), auf, vorher, stelle: ar.stelle && ar.stelle.id, bis_min: bis === null ? null : (bis - tag * 86400) / 60 }; }, [pn[0], knopf('Stelle hier annehmen'), knopf('Schicht beginnen')]);
        console.log('A2 Kneipe:', JSON.stringify(r)); if (!r.hier || r.art !== 'kneipe' || !r.text) f.push('A2 Kneipe: Sprungpunkt steht nicht vor der genannten Kneipe ' + JSON.stringify(r));
        else { if (r.vorher.stelle || !/gerade zu/.test(r.vorher.m)) f.push('A2 Kneipe: vor der Öffnung ' + JSON.stringify(r.vorher)); if (r.stelle !== r.hier || r.bis_min !== r.auf[1] || !(r.auf[1] > 1440)) f.push('A2 Kneipe: Schicht ab 22 Uhr endet bei Minute ' + r.bis_min + ' statt ' + r.auf[1]); } }
      // Fassung 2 (Lauf 3, 28.11.2026): Hotel rund um die Uhr – Schicht ab 20 Uhr endet nach 8 Stunden um 4 Uhr, nicht um Mitternacht; weggehen und vorspulen zahlt nur bis zuletzt am Laden
      const ph = t.find(x => x[1] === SOLL_A2.punkte[3]), pv = t.find(x => x[1] === SOLL_A2.punkte[4]);
      if (ph) { await neuLaden(); const r = await p.evaluate(([i, kAn, kBeg, kVor, j]) => { __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const A = window.__ausbauA().a2, ar = A.ar, W = A.W, g = window.__geld().g, L = window.__wirtschaft().hier(); if (!L) return { hier: null };
          const tag = Math.floor(W.uhr.t / 86400); W.uhr.t = tag * 86400 + 20 * 3600; __schritt(0.05, 3); window.__wirtschaftZeichne(); eval(kAn); eval(kBeg); const t0 = W.uhr.t, bis = ar.schicht ? ar.schicht.ende : null, b0 = g.stand('sp:bar').s;
          // eine Spielstunde am Laden, dann weg (Sprung zur Bank) und bis zum Schichtende vorspulen: bezahlt wird die eine Stunde
          W.uhr.t += 3600; __schritt(0.05, 3); __sprung(j); eval(kVor); __schritt(0.05, 4); const lohn = g.stand('sp:bar').s - b0, z = A.zettel();
          return { hier: L.id, art: L.art, text: D.orte[i].soll.includes('(' + L.id + ', '), stelle: ar.stelle && ar.stelle.id, dauer_min: bis === null ? null : Math.round((bis - t0) / 60), lohn, laeuft: !!ar.schicht, z, pruefe: ar.pruefe(), geld: g.pruefe() }; },
          [ph[0], knopf('Stelle hier annehmen'), knopf('Schicht beginnen'), knopf('Bis Schichtende vorspulen'), pb ? pb[0] : 0]);
        console.log('A2 Hotel:', JSON.stringify(r)); if (!r.hier || r.art !== 'hotel' || !r.text) f.push('A2 Hotel: Sprungpunkt steht nicht vor dem genannten Hotel ' + JSON.stringify(r));
        else { if (r.stelle !== r.hier || r.dauer_min !== 480) f.push('A2 Hotel: Schicht ab 20 Uhr dauert ' + r.dauer_min + ' statt 480 Minuten (Mitternacht ist kein Ladenschluss)');
          if (r.laeuft || !(r.lohn >= 4 * SOLL_A2.stunde_pf / 4 && r.lohn <= 4 * SOLL_A2.stunde_pf / 4 + SOLL_A2.stunde_pf / 4) || !/Arbeitsplatz verlassen/.test(r.z || '')) f.push('A2 Hotel: weggehen und vorspulen → Lohn ' + r.lohn + ' Pf statt rund ' + SOLL_A2.stunde_pf + ', Schicht läuft ' + r.laeuft + ', Zettel ' + r.z);
          if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A2 Hotel: Prüfung ' + JSON.stringify([r.geld, r.pruefe])); } }
      // Laden mit Tür in der Hauswand: der Sprungpunkt steht vor dem genannten Laden; die Job-Ereignisse liegen am Sichtpunkt (wer sie wahrnimmt, wird nur gezählt – in der Seite ohne Grafikkarte stehen selten Läufer da)
      if (pv) { const r = await p.evaluate(([i, kAn, kBeg]) => { __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const A = window.__ausbauA().a2, ar = A.ar, W = A.W, L = window.__wirtschaft().hier(); if (!L) return { hier: null };
          const tag = Math.floor(W.uhr.t / 86400); W.uhr.t = tag * 86400 + 10 * 3600; __schritt(0.05, 3); window.__wirtschaftZeichne(); if (ar.stelle) ar.kuendigen(); eval(kAn); const N = window.__npc && window.__npc(), w0 = N ? N.n.z.wahrgenommen : 0; eval(kBeg); __schritt(0.05, 60);
          return { hier: L.id, art: L.art, text: D.orte[i].soll.includes('(' + L.id + ', '), wochentag: ((tag % 7) + 7) % 7, stelle: ar.stelle && ar.stelle.id, laeuft: !!ar.schicht, ort: ar._ort(L), sicht: D.k3n.laeden[L.id], tuer: L.tuer || null, wahr: N ? N.n.z.wahrgenommen - w0 : null }; }, [pv[0], knopf('Stelle hier annehmen'), knopf('Schicht beginnen')]);
        console.log('A2 Tür in der Hauswand:', JSON.stringify(r)); if (!r.hier || !r.text) f.push('A2 Tür in der Hauswand: Sprungpunkt steht nicht vor dem genannten Laden ' + JSON.stringify(r));
        else if (!r.ort || Math.hypot(r.ort[0] - r.sicht[0], r.ort[1] - r.sicht[1]) > 0.01) f.push('A2 Tür in der Hauswand: Ereignisse bei ' + JSON.stringify(r.ort) + ' statt am Sichtpunkt ' + JSON.stringify(r.sicht)); else if (r.wochentag < 6 && (!r.stelle || !r.laeuft)) f.push('A2 Tür in der Hauswand: Schicht begann nicht ' + JSON.stringify(r)); }
    }
  }
  console.log(f.length ? 'AUSBAU-A-WELT: FEHLER ' + JSON.stringify(f) : 'AUSBAU-A-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
