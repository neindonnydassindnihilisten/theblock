// THE BLOCK – Ladetest der Probe-Spieldatei der Spur A „Geld und Aufstieg“ (Ausbau-Läufe 27.–28.11.2026; F20, F58, F64, F67, F80).
// Paket A1 (Auftrag 2026-11-27-1644-ausbau-a, Bauzettel docs/plan/bauzettel-offene-punkte-ab.md): lädt ohne Fehler; die Daten D sind bis auf die Sprungpunkte dieselben wie in der
// Probe-Spieldatei Gamedesign (auf der die Node-Prüfungen rechnen); Sprungpunkte „Test: A1 – …“ in „Neu zum Testen“; am Markt nimmt bei vollen Benannten ein Läufer Bestechungsgeld und
// schweigt dann ohne Akte (Zettel, Auskunft an NPC I und an die Polizei – mit dem Läufer und nur mit der Nummer), ein anderer nicht; ein Laden in Not schließt in der Seite ab Spieltag 0
// erst an der 30. Not-Prüfung (29: noch offen, Zettel „Pleite nach 30“); der Text des Sprungpunkts „Wache“ nennt, was der Kern tut.
// Gegenprobe: gegen die Probe-Spieldatei Gamedesign meldet er „Ausbau A fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-ausbau-a-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), crypto = require('crypto');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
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
    // AUSBAU-A Lauf 5: Daten, die nur die Spur hat, gegen ihre Datei (k3im = Paket A5)
    const NUR_A = { k3im: 'art/karte3/immobilien-daten.json', k3fd: 'art/karte3/fund-daten.json', k3fm: 'art/karte3/flohmarkt-daten.json', k3tf: 'art/karte3/telefon-daten.json' };   // Lauf 9: k3fd = Paket A8a; Lauf 10: k3fm = Paket A8b; Lauf 11: k3tf = Paket A9
    // Lauf 19: k3ku (Haustüren des Kuriers, Paket A7a) rechnet welt3.py in Python – gegen kurier.js tueren_aus auf den Daten der Seite, ± 1 cm Rundung (wie k3-kurier-gesamt GK1)
    if (datei.endsWith('probe-a.html')) { const KU = require(path.join(ROOT, 'src/k3/kurier.js')), b = KU.tueren_aus(a.k3w.haeuser, JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/gehwege.json'), 'utf8'))), m = new Map(((a.k3ku || {}).tueren || []).map(t => [t[0], t]));
      if (m.size !== b.length || b.some(t => { const u = m.get(t[0]); return !u || Math.abs(u[1] - t[1]) > 0.011 || Math.abs(u[2] - t[2]) > 0.011; })) ungleich.push('k3ku (≠ kurier.js tueren_aus)'); }
    for (const k of new Set(Object.keys(a).concat(Object.keys(g)))) if (k !== 'orte' && k !== 'k3ku' && !NUR_A[k] && h(a[k] === undefined ? null : a[k]) !== h(g[k] === undefined ? null : g[k])) ungleich.push(k);
    for (const [k, d] of Object.entries(NUR_A)) if (datei.endsWith('probe-a.html') && h(a[k] === undefined ? null : a[k]) !== h(JSON.parse(fs.readFileSync(path.join(ROOT, d), 'utf8')))) ungleich.push(k + ' (≠ ' + d + ')');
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
      for (const n of SOLL.punkte) if (!t.some(x => x[1] === n && GR.gruppeOk(x[2]))) f.push('Sprungpunkt fehlt: ' + n);
      // Text „Wache“ nach dem Kern (F80): nennt, dass eine Fahndung nach dem Anziehen in Uniform beschreibt; behauptet nicht mehr das Gegenteil
      const w = t.find(x => x[1] === SOLL.wache);
      if (!w) f.push('Sprungpunkt fehlt: ' + SOLL.wache); else { if (/in Uniform erkennt dich die Streife nicht, bis sie 20 s bei dir ist/.test(w[3])) f.push('Wache: alter, falscher Text'); if (!/NACH dem Anziehen beschreibt dich in Uniform/.test(w[3]) || !/20 echte Sekunden/.test(w[3])) f.push('Wache: Text nennt den Kern nicht'); }
      const knopf = tx => `[...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === ${JSON.stringify(tx)}).click()`;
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
    const knopf = tx => `[...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === ${JSON.stringify(tx)}).click()`;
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
      for (const n of SOLL_A2.punkte) if (!t.some(x => x[1] === n && GR.gruppeOk(x[2]))) f.push('Sprungpunkt fehlt: ' + n);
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
    // ================= Lauf 5 (28.11.2026, Auftrag 2026-11-28-1335-ausbau-a): Paket A3 Kleinkram – jeder Sprungpunkt über die Knöpfe, die sein Text nennt (F80) =================
    await neuLaden();
    const da3 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da3 || !da3.includes('A3')) f.push('Ausbau A3 fehlt in der Seite (window.__ausbauA, Paket A3)');
    else {
      const P3 = ['Test: A3 – Pfand: Flaschen aufheben und am Kiosk abgeben', 'Test: A3 – Gitarre beim Trödel kaufen', 'Test: A3 – Straßenmusik am Markt', 'Test: A3 – Tagelohn am Betrieb (morgens)'];
      for (const n of P3) if (!t.some(x => x[1] === n && GR.gruppeOk(x[2]))) f.push('Sprungpunkt fehlt: ' + n);
      const [pp, pg, pm, ptl] = P3.map(n => t.find(x => x[1] === n));
      // werktags 12 Uhr (Tag der Seite oder der nächste Werktag): die Läden sind offen
      const mittag = `(() => { const W = window.__ausbauA().a3.W; let d = Math.floor(W.uhr.t / 86400) + 1; while (((d % 7) + 7) % 7 > 4) d++; return d; })()`;
      if (pp && pg && pm && ptl) {
        const r = await p.evaluate(([ip, ig, im, it, kAb, kGi, kSp, kAuf, kTl, kVor, MT]) => {
          const A = window.__ausbauA().a3, kk = A.kk, W = A.W, g = window.__geld().g, aus = {}, st = id => { const T = g.stand(id); return T ? T.s + T.w : 0; };
          const zt = () => { window.__ausbauA3Zeichne(); const z = document.getElementById('kzettel'); return z && z.style.display !== 'none' ? z.textContent : null; };
          const tag = eval(MT), hin = (i, std) => { __sprung(i); W.uhr.t = tag * 86400 + std * 3600; __schritt(0.05, 4); window.__wirtschaftZeichne(); return window.__wirtschaft().hier(); };
          aus.stellen = kk.stellen.length; const N = window.__npc && window.__npc(), z0 = N ? N.n.zeugen.length : 0;
          // Pfand: am Kiosk des Textes; Flaschen in der Nähe (grüne Kästchen), zur nächsten Stelle mit Flaschen gehen, zurück, abgeben
          { const L = hin(ip, 12); aus.p = { hier: L && L.id, art: L && L.art, text: !!L && D.orte[ip].soll.includes('(' + L.id + ', ') };
            if (L) {
              let q = null, qd = Infinity; for (const s of kk.stellen) { const d = Math.hypot(s.x - W.spieler.x, s.y - W.spieler.y); if (s.n > 0 && d < qd) { qd = d; q = s; } }
              const z1 = zt(); aus.p.weg = z1 && /nächste Flaschen: \d+ m/.test(z1); aus.p.q = q && [q.id, q.n, Math.round(qd)];
              // die Figur des Motors hinstellen (W.spieler schreibt die Bildschleife aus __sp nach, Regel 10); Kästchen dort zählen, solange die Flaschen noch liegen
              if (q) { window.__k3zeichne && window.__k3zeichne(() => {}, () => 0, [q.x, 0, q.y], []); aus.p.kaestchen = A.gezeichnet(); const n0 = q.n, b0 = kk.beutel; __sp.x = q.x + 1; __sp.z = q.y; __schritt(0.05, 3); aus.p.genommen = kk.beutel - b0; aus.p.liegen = q.n; aus.p.soll = n0; }
              __sprung(ip); __schritt(0.05, 2); window.__wirtschaftZeichne(); const n = kk.beutel, b0 = g.stand('sp:bar').s, k0 = st(L.kasse); eval(kAb); aus.p.abgabe = { n, bar: g.stand('sp:bar').s - b0, kasse: st(L.kasse) - k0, rest: kk.beutel, m: A.meldung() }; } }
          // Gitarre beim Trödler des Textes
          { const L = hin(ig, 12); aus.g = { hier: L && L.id, art: L && L.art, text: !!L && D.orte[ig].soll.includes('(' + L.id + ', ') };
            if (L) { g.schoepfe('sp:bar', 20000, 's', 'entwickler'); const b0 = st('sp:bar'), k0 = st(L.kasse); eval(kGi); aus.g.hat = kk.gitarre; aus.g.bar = b0 - st('sp:bar'); aus.g.kasse = st(L.kasse) - k0; eval(kGi); aus.g.zweite = A.meldung(); } }
          // Musik am Markt um 11 Uhr: drei Lieder (Zeitsprung je Lied, der Kern zahlt je Schritt höchstens eines), dann 6 m weggehen – die Musik endet
          { hin(im, 11); const zae = a => W.ereignisse.zaehler[a] || 0, e0 = zae('job_musik'), l0 = kk.z.lieder; eval(kSp); aus.m = { laeuft: !!kk.musik, m: A.meldung() };
            for (let k = 0; k < 3; k++) { W.uhr.t += 180; __schritt(0.05, 3); }
            aus.m.lieder = kk.z.lieder - l0; aus.m.anfaenge = zae('job_musik') - e0; aus.m.zettel = zt(); aus.m.leute = A.leute(W.spieler.x, W.spieler.y, 12);
            __sp.x += 6; __schritt(0.05, 3); aus.m.danach = !!kk.musik; eval(kAuf); aus.m.auf = A.meldung(); }
          // Tagelohn am Betrieb des Textes: 7:05 Uhr anheuern, bis zum Ende vorspulen – 32 DM schwarz
          { const L = hin(it, 7 + 5 / 60); aus.t = { hier: L && L.id, art: L && L.art, text: !!L && D.orte[it].soll.includes('(' + L.id + ', ') };
            if (L) { const b0 = g.stand('sp:bar'), s0 = b0.s, w0 = b0.w; eval(kTl); aus.t.laeuft = !!kk.tagelohn; aus.t.m = A.meldung(); eval(kVor); __schritt(0.05, 3);
              const b1 = g.stand('sp:bar'); aus.t.schwarz = b1.w - w0; aus.t.sauber = b1.s - s0; aus.t.zettel = zt(); eval(kTl); aus.t.zweiter = A.meldung(); } }
          aus.zeugen = N ? N.n.zeugen.length - z0 : null; aus.geld = g.pruefe(); aus.pruefe = kk.pruefe(); return aus; },
          [pp[0], pg[0], pm[0], ptl[0], knopf('Flaschen abgeben (Laden hier)'), knopf('Gitarre kaufen (Trödel hier)'), knopf('Musik spielen'), knopf('Musik aufhören'), knopf('Als Tagelöhner anheuern (Betrieb hier)'), knopf('Bis Tagelohn-Ende vorspulen'), mittag]);
        console.log('A3:', JSON.stringify(r));
        if (r.stellen !== 154) f.push('A3: ' + r.stellen + ' Stellen statt 154');
        if (!r.p.hier || r.p.art !== 'kiosk' || !r.p.text) f.push('A3 Pfand: Sprungpunkt steht nicht vor dem genannten Kiosk ' + JSON.stringify(r.p));
        else { if (!(r.p.kaestchen > 0)) f.push('A3 Pfand: keine Flaschen-Kästchen in der Nähe'); if (!r.p.weg) f.push('A3 Pfand: Zettel zeigt den Weg zur nächsten Stelle nicht');
          if (!r.p.q || r.p.genommen !== Math.min(r.p.soll, 20) || r.p.liegen !== r.p.soll - r.p.genommen) f.push('A3 Pfand: aufheben ' + JSON.stringify(r.p));
          if (!(r.p.abgabe.n > 0) || r.p.abgabe.bar !== 25 * r.p.abgabe.n || r.p.abgabe.kasse !== 0 || r.p.abgabe.rest !== 0 || !/Flaschen abgeben .*: ok/.test(r.p.abgabe.m)) f.push('A3 Pfand: abgeben ' + JSON.stringify(r.p.abgabe)); }
        if (!r.g.hier || r.g.art !== 'troedel' || !r.g.text) f.push('A3 Gitarre: Sprungpunkt steht nicht vor dem genannten Trödler ' + JSON.stringify(r.g));
        else if (!r.g.hat || r.g.bar !== 8000 || r.g.kasse !== 8000 || !/schon eine Gitarre/.test(r.g.zweite)) f.push('A3 Gitarre: ' + JSON.stringify(r.g));
        if (!r.m.laeuft || r.m.lieder !== 3 || r.m.anfaenge !== 4 || !/letztes Lied: \d+ Zuhörer/.test(r.m.zettel || '') || r.m.danach || !/du spielst gerade nicht/.test(r.m.auf)) f.push('A3 Musik: ' + JSON.stringify(r.m));
        if (!r.t.hier || !r.t.text) f.push('A3 Tagelohn: Sprungpunkt steht nicht vor dem genannten Betrieb ' + JSON.stringify(r.t));
        else if (!r.t.laeuft || r.t.schwarz !== 3200 || r.t.sauber !== 0 || !/Tagelohn zu Ende \(4 Stunden voll\)/.test(r.t.zettel || '') || !/heute schon/.test(r.t.zweiter)) f.push('A3 Tagelohn: ' + JSON.stringify(r.t));
        if (r.zeugen) f.push('A3: ' + r.zeugen + ' Zeugen'); if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A3: Geld-Prüfung ' + JSON.stringify([r.geld, r.pruefe]));
        await p.screenshot({ path: 'ausbau_a3.png' });
      }
    }
    // ================= Lauf 5: Paket A4 Ruf – Überfall über den Knopf der Betriebe-Probe, den der Text nennt; „Was darf ich?“ =================
    await neuLaden();
    const da4 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da4 || !da4.includes('A4')) f.push('Ausbau A4 fehlt in der Seite (window.__ausbauA, Paket A4)');
    else { const t4 = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).filter(o => o[1].startsWith('Test: A4'))), pa = t4.find(x => x[1] === 'Test: A4 – Ruf durch einen Ladenüberfall');
      if (!pa || !GR.gruppeOk(pa[2])) f.push('Sprungpunkt fehlt: Test: A4 – Ruf durch einen Ladenüberfall');
      else { const r = await p.evaluate(([i, kU, kD]) => { const A = window.__ausbauA().a4, au = A.au, W = A.W; let d = Math.floor(W.uhr.t / 86400) + 1; while (((d % 7) + 7) % 7 > 4) d++;
          __sprung(i); W.uhr.t = d * 86400 + 12 * 3600; __schritt(0.05, 6); window.__wirtschaftZeichne(); window.__betriebeZeichne(); const L = window.__wirtschaft().hier(), B = window.__betriebe(), b0 = B.b.z.beute_pf, r0 = au.ruf;
          eval(kU); for (let k = 0; k < 170; k++) __schritt(0.05, 1); __schritt(0.05, 3); window.__ausbauA4Zeichne(); const z1 = document.getElementById('rzettel').textContent;
          eval(kD); window.__ausbauA4Zeichne(); const z2 = document.getElementById('rzettel').textContent;
          return { hier: L && L.id, art: L && L.art, text: !!L && D.orte[i].soll.includes('(' + L.id + ', '), beute: B.b.z.beute_pf - b0, ruf: au.ruf - r0, z1, z2 }; }, [pa[0], knopf('Überfall (7 s hierbleiben)'), knopf('Was darf ich? (größere Dinger)')]);
        console.log('A4:', JSON.stringify(r));
        if (!r.hier || r.art !== 'kiosk' || !r.text) f.push('A4: Sprungpunkt steht nicht vor dem genannten Kiosk ' + JSON.stringify(r));
        else if (!(r.beute > 0) || r.ruf !== 2 || !/Ruf: 2/.test(r.z1) || !/Ladenüberfall/.test(r.z1) || !/Juwelier: nein, es fehlen 10 Ruf/.test(r.z2)) f.push('A4: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a4.png' }); } }
    // ================= Lauf 5: Paket A5a Wohnung – über die Knöpfe des Textes: Geld aufs Konto, kaufen, Unterschlupf rein (Polizei II), Fach, raus, verkaufen =================
    await neuLaden();
    const da5 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da5 || !da5.includes('A5')) f.push('Ausbau A5 fehlt in der Seite (window.__ausbauA, Paket A5)');
    else { const t5 = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).filter(o => o[1].startsWith('Test: A5'))), pw = t5.find(x => x[1] === 'Test: A5 – Wohnung kaufen (Unterschlupf und Fach)');
      if (!pw || !GR.gruppeOk(pw[2])) f.push('Sprungpunkt fehlt: Test: A5 – Wohnung kaufen (Unterschlupf und Fach)');
      else { const r = await p.evaluate(([i, kGeld, kKauf, kRein, kFach, kLeer, kRaus, kVerk]) => { const A = window.__ausbauA().a5, im = A.im, g = window.__geld().g, Q = window.__polizei2().Q;
          __sprung(i); __schritt(0.05, 6); const X = im.hier(), aus = { hier: X && X.id, text: !!X && D.orte[i].soll.includes('Wohnung ' + X.id + ' ') };
          if (!X) return aus; window.__k3zeichne && window.__k3zeichne(() => {}, () => 0, [X.x, 0, X.y], []); aus.schild = A.gezeichnet();
          const k0 = g.stand('sp:konto').s; eval(kGeld); eval(kKauf); aus.kauf = A.meldung(); aus.eigen = im.eigen(X.id); aus.konto = g.stand('sp:konto').s - k0;
          eval(kRein); __schritt(0.05, 3); aus.drin = Q.drin && Q.drin.id; g.schoepfe('sp:bar', 10000, 'w', 'entwickler'); eval(kFach); const F = g.stand(im.fach(X.id)); aus.fach = [F.s, F.w];
          eval(kVerk); aus.verk_drin = A.meldung(); eval(kRaus); __schritt(0.05, 3); aus.raus = !Q.drin; eval(kLeer); eval(kVerk); aus.verk = A.meldung(); aus.eigen2 = im.eigen(X.id); window.__ausbauA5Zeichne(); aus.zettel = document.getElementById('izettel').textContent;
          eval(kRein); aus.rein2 = !!Q.drin; aus.geld = g.pruefe(); return aus; },
          [pw[0], knopf('200 000 DM sauber aufs Konto (Entwickler)'), knopf('Wohnung kaufen'), knopf('Unterschlupf: rein'), knopf('100 DM ins Fach'), knopf('Fach leeren'), knopf('Unterschlupf: raus'), knopf('Wohnung verkaufen (60 %)')]);
        console.log('A5:', JSON.stringify(r));
        if (!r.hier || !r.text) f.push('A5: Sprungpunkt steht nicht an der genannten Wohnung ' + JSON.stringify(r));
        else if (!(r.schild > 0) || !r.eigen || !/Kaufen .*: ok/.test(r.kauf) || r.drin !== r.hier || r.fach[1] !== 10000 || !/erst rausgehen/.test(r.verk_drin) || !r.raus || !/Verkaufen .*: ok/.test(r.verk) || r.eigen2 || r.rein2 || Object.values(r.geld).some(v => v)) f.push('A5: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a5.png' }); }
      // A5b Mietshaus: kaufen, bis zum nächsten Spielmonat vorspulen (2. Tag, 0 Uhr), Miete abholen – über die Knöpfe des Textes
      const pm = t5.find(x => x[1] === 'Test: A5 – Mietshaus kaufen, Miete abholen');
      if (!pm || !GR.gruppeOk(pm[2])) f.push('Sprungpunkt fehlt: Test: A5 – Mietshaus kaufen, Miete abholen');
      else { await neuLaden(); const r = await p.evaluate(([i, kGeld, kKauf, kVor, kAb]) => { const A = window.__ausbauA().a5, im = A.im, g = window.__geld().g, W = A.W; __sprung(i); __schritt(0.05, 6); const X = im.haus_hier(); if (!X) return { hier: null };
          const aus = { hier: X.id, text: D.orte[i].soll.includes('Mietshaus ' + X.id + ' '), miete: im.miete(X.id), text_miete: D.orte[i].soll.includes('(' + Math.round(im.miete(X.id) / 100) + ' DM)') };
          eval(kGeld); eval(kKauf); aus.kauf = A.meldung(); aus.eigen = im.haus_eigen(X.id); eval(kVor); __schritt(0.05, 8); const F = g.stand(im.mietfach(X.id)); aus.fach = F ? F.s + F.w : 0;
          const b0 = g.stand('sp:bar').s + g.stand('sp:bar').w; eval(kAb); aus.ab = A.meldung(); aus.bar = g.stand('sp:bar').s + g.stand('sp:bar').w - b0; aus.geld = g.pruefe(); return aus; },
          [pm[0], knopf('2 Mio. DM sauber aufs Konto (Entwickler)'), knopf('Mietshaus kaufen'), knopf('Bis zum nächsten Spielmonat vorspulen'), knopf('Miete abholen')]);
        console.log('A5b:', JSON.stringify(r));
        if (!r.hier || !r.text || !r.text_miete) f.push('A5b: Sprungpunkt steht nicht am genannten Mietshaus oder nennt eine andere Miete ' + JSON.stringify(r));
        else if (!r.eigen || !/Haus kaufen .*: ok/.test(r.kauf) || r.fach !== r.miete || r.bar !== r.miete || !/Miete abholen .*: ok/.test(r.ab) || Object.values(r.geld).some(v => v)) f.push('A5b: ' + JSON.stringify(r)); } }
    // ================= Lauf 18: A12c Befund 12 – Wohnung mit Schwarzgeld kaufen und verkaufen: der Schwarz-Anteil kommt schwarz zurück; zum Vergleich sauber gekauft aufs Konto (Knöpfe des Textes) =================
    // dazu (F64): die Sprungpunkte A5c und A12b stehen in „Neu zum Testen“ (bis Lauf 17 nur im Bau nachgesehen)
    await neuLaden();
    { const tt = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || ''])), such = n => tt.find(x => x[1] === n);
      for (const n of ['Test: A5c – Wohnung in wohlhabendem Haus (Verteilung nach Bewohnern)', 'Test: A12b – Überfall: Tresor, Viertel vorsichtig, stiller Alarm']) { const q = such(n); if (!q || !GR.gruppeOk(q[2])) f.push('Sprungpunkt fehlt: ' + n); }
      const pc = such('Test: A12c – Wohnung mit Schwarzgeld kaufen und verkaufen (Schwarz-Anteil zurück)');
      if (!pc || !GR.gruppeOk(pc[2])) f.push('Sprungpunkt fehlt: Test: A12c – Wohnung mit Schwarzgeld kaufen und verkaufen (Schwarz-Anteil zurück)');
      else { const r = await p.evaluate(([i, kSchwarz, kKauf, kVerk, kWeg, kKonto]) => { const A = window.__ausbauA().a5, im = A.im, g = window.__geld().g; __sprung(i); __schritt(0.05, 6); const X = im.hier(); if (!X) return { hier: null };
          const aus = { hier: X.id, s: X.s, text: D.orte[i].soll.includes('Wohnung ' + X.id + ' '), preis: X.preis_pf, text_vk: D.orte[i].soll.includes(Math.round(X.preis_pf * im.R.verkauf / 100) + ' DM') };
          eval(kSchwarz); const b0 = { s: g.stand('sp:bar').s, w: g.stand('sp:bar').w }, k0 = g.stand('sp:konto').s; eval(kKauf); aus.kauf = A.meldung(); aus.schwarz_bezahlt = b0.w - g.stand('sp:bar').w;
          const b1 = g.stand('sp:bar').w, k1 = g.stand('sp:konto').s; eval(kVerk); aus.verk = A.meldung(); aus.zurueck_w = g.stand('sp:bar').w - b1; aus.zurueck_konto = g.stand('sp:konto').s - k1;
          eval(kWeg); eval(kKonto); const bs = g.stand('sp:bar').s; if (bs) g.vernichte('sp:bar', bs, 'entwickler', { wie: 'nur_sauber' }); eval(kKauf); aus.kauf2 = A.meldung(); const k2 = g.stand('sp:konto').s, b2 = g.stand('sp:bar').w; eval(kVerk); aus.verk2 = A.meldung();
          aus.sauber_konto = g.stand('sp:konto').s - k2; aus.sauber_bar_w = g.stand('sp:bar').w - b2; aus.geld = g.pruefe(); aus.k0 = k0; return aus; },
          [pc[0], knopf('200 000 DM schwarz ins Bargeld (Entwickler)'), knopf('Wohnung kaufen'), knopf('Wohnung verkaufen (60 %)'), knopf('Schwarzgeld aus dem Bargeld nehmen (Entwickler)'), knopf('2 Mio. DM sauber aufs Konto (Entwickler)')]);
        console.log('A12c:', JSON.stringify(r));
        const vk = r.preis ? Math.round(r.preis * 0.6) : -1;
        if (!r.hier || !r.text || !r.text_vk || r.s !== 'arm') f.push('A12c: Sprungpunkt steht nicht an der genannten armen Wohnung oder nennt einen anderen Erlös ' + JSON.stringify(r));
        else if (!/Kaufen .*: ok/.test(r.kauf) || r.schwarz_bezahlt !== r.preis || !/Verkaufen .*: ok/.test(r.verk) || r.zurueck_w !== vk || r.zurueck_konto !== 0 || !/Kaufen .*: ok/.test(r.kauf2) || r.sauber_konto !== vk || r.sauber_bar_w !== 0 || Object.values(r.geld).some(v => v)) f.push('A12c: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a12c.png' }); } }
    // ================= Lauf 18–19: A7a Kurier vom Kiosk – Runde am Kiosk des Sprungpunkts annehmen, sechsmal zum Ziel springen, Lohn sauber, je Päckchen 1,4–1,5 × Grundlohn (gleich nach dem Sprung: schnell bis +50 %; Fassung 3) =================
    await neuLaden();
    { const tt = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || ''])), pk = tt.find(x => x[1] === 'Test: A7a – Kurier vom Kiosk: 6 Päckchen an Haustüren');
      const da7 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
      if (!da7 || !da7.includes('A7a')) f.push('Ausbau A7a fehlt in der Seite (window.__ausbauA, Paket A7a)');
      else if (!pk || !GR.gruppeOk(pk[2])) f.push('Sprungpunkt fehlt: Test: A7a – Kurier vom Kiosk: 6 Päckchen an Haustüren');
      else { const r = await p.evaluate(([i, kAn, kSpr]) => { const A = window.__ausbauA().a7a, ku = A.ku, g = window.__geld().g; __sprung(i); __schritt(0.05, 6);
          const aus = { text: false, lohn: [] }; eval(kAn); aus.an = A.meldung(); const X = ku.runde; if (!X) return aus; aus.kiosk = X.kiosk; aus.text = D.orte[i].soll.includes('(' + X.kiosk + ', Kiosk)');
          for (let n = 0; n < 6; n++) { const b0 = g.stand('sp:bar').s; eval(kSpr); __schritt(0.05, 4); aus.lohn.push(g.stand('sp:bar').s - b0); }
          window.__ausbauA7aZeichne(); aus.zettel = document.getElementById('kurierzettel').textContent; aus.ende = ku.zuletzt && ku.zuletzt.ende; aus.runde = !!ku.runde; aus.geld = g.pruefe(); return aus; },
          [pk[0], knopf('Kurier-Runde annehmen (Kiosk hier)'), knopf('Zum nächsten Kurier-Ziel springen (Entwickler)')]);
        console.log('A7a:', JSON.stringify(r));
        if (!r.text) f.push('A7a: Sprungpunkt nennt nicht den Kiosk der Runde ' + JSON.stringify(r));
        else if (!/läuft/.test(r.an) || r.lohn.length !== 6 || r.lohn.some((v, i) => v < (1200 + 200 * i) * 1.4 || v > (1200 + 200 * i) * 1.5) || r.ende !== 'fertig' || r.runde || !/alle 6 Päckchen/.test(r.zettel) || Object.values(r.geld).some(v => v)) f.push('A7a: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a7a.png' }); } }
    // ================= Lauf 6: Paket A6a Ware – Hehler (Kauf über den Knopf), Ticken am Markt an echten Läufern, Festnahme leert die Tasche =================
    await neuLaden();
    const da6 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da6 || !da6.includes('A6')) f.push('Ausbau A6 fehlt in der Seite (window.__ausbauA, Paket A6)');
    else { const t6 = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).filter(o => o[1].startsWith('Test: A6'))), ph = t6.find(x => x[1] === 'Test: A6 – Beim Hehler kaufen'), pm = t6.find(x => x[1] === 'Test: A6 – Ticken am Markt');
      if (!ph || !GR.gruppeOk(ph[2])) f.push('Sprungpunkt fehlt: Test: A6 – Beim Hehler kaufen'); if (!pm || !GR.gruppeOk(pm[2])) f.push('Sprungpunkt fehlt: Test: A6 – Ticken am Markt');
      if (ph && pm) { const r = await p.evaluate(([ih, im_, kGeld, kKauf, kTick]) => { const A = window.__ausbauA().a6, wa = A.wa, g = window.__geld().g, W = A.W, aus = {};
          // Spieltag 0 beginnt vor 10 Uhr: erst bis 12 Uhr vorspulen (die Hafenkneipe öffnet um 10)
          if (W.uhr.t % 86400 < 12 * 3600) W.uhr.t = Math.floor(W.uhr.t / 86400) * 86400 + 12 * 3600;
          __sprung(ih); __schritt(0.05, 6); const h = wa.hehler_hier(); aus.hehler = h && h.id; aus.text = !!h && D.orte[ih].soll.includes('(' + h.id + ', ');
          A.sorte('w2'); eval(kGeld); const b0 = g.stand('sp:bar'), v0 = b0.s + b0.w; eval(kKauf); aus.kauf = A.meldung(); const b1 = g.stand('sp:bar'); aus.kauf_pf = v0 - b1.s - b1.w; aus.tasche = wa.in_tasche();
          // am Markt: zum nächsten Läufer gehen (Figur des Motors bewegen, nicht W.spieler – LA11), einen Schritt, dann der Knopf
          __sprung(im_); __schritt(0.05, 20); const k = window.__k3 && window.__k3(), F = k && k.F, gefragt = new Set(); let verk = 0, versuche = 0, schwarz = 0; aus.meldungen = [];
          const w0 = g.stand('sp:bar').w;
          for (let i = 0; i < 25 && verk < 2 && F; i++) { const sp = W.spieler; let best = null, bd = Infinity; for (const m of F.leute) { if (gefragt.has(m.nr)) continue; const q = F.lage(m), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d < bd) { bd = d; best = { m, q }; } }
            if (!best) break; gefragt.add(best.m.nr); window.__sp.x = best.q.x + 0.4; window.__sp.z = best.q.y; __schritt(0.05, 1); const n = A.naechster(); if (!n) { aus.meldungen.push('kein Läufer nach dem Schritt'); continue; }
            versuche++; eval(kTick); const m = A.meldung(); aus.meldungen.push(m); if (/kauft/.test(m)) verk++; }
          aus.verk = verk; aus.versuche = versuche; aus.stueck = wa.z.stueck; aus.schwarz = g.stand('sp:bar').w - w0; aus.verkauf_pf = wa.z.verkauf_pf; window.__ausbauA6Zeichne(); aus.zettel = document.getElementById('warezettel').textContent; aus.ids = document.querySelectorAll('#warezettel').length;
          // Festnahme durch Polizei II: die Tasche ist danach leer
          const P = window.__polizei().P, Q = window.__polizei2().Q, s = W.spieler, T = P.tat({ nr: 'lt6', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); P.meldung(T, 'zeuge', true, -1); __schritt(0.05, 2); Q.festnahme(); __schritt(0.05, 4);
          aus.gewahrsam = !!Q.gewahrsam; aus.tasche_nach = wa.in_tasche(); aus.beschl = wa.z.beschlagnahmt; aus.geld = g.pruefe(); aus.ware = wa.pruefe(); return aus; },
          [ph[0], pm[0], knopf('1 000 DM bar (Entwickler)'), knopf('Beim Hehler hier kaufen (10 Stück)'), knopf('Nächsten Läufer ansprechen (ticken)')]);
        console.log('A6:', JSON.stringify(r));
        if (!r.hehler || !r.text) f.push('A6: Sprungpunkt steht nicht am genannten Hehler ' + JSON.stringify(r));
        else if (!/ok, 10 × für 60,00 DM/.test(r.kauf) || r.kauf_pf !== 6000 || r.tasche !== 10) f.push('A6 Kauf: ' + JSON.stringify(r));
        if (!(r.verk >= 1)) f.push('A6: am Markt kein Verkauf in ' + r.versuche + ' Versuchen ' + JSON.stringify(r.meldungen));
        else if (r.schwarz !== r.verkauf_pf || r.ids !== 1 || !/\[Ware 2\]/.test(r.zettel)) f.push('A6 Ticken: ' + JSON.stringify(r));
        if (!r.gewahrsam || r.tasche_nach !== 0 || r.beschl !== r.tasche - r.stueck || !(r.beschl > 0)) f.push('A6 Festnahme: ' + JSON.stringify(r));
        if (Object.values(r.geld).some(v => v) || Object.values(r.ware).some(v => v)) f.push('A6 Prüfungen: ' + JSON.stringify([r.geld, r.ware]));
        await p.screenshot({ path: 'ausbau_a6.png' }); } }
    // ================= Lauf 8: Paket A6b Labor – über die Knöpfe des Textes: Konto, Wohnung kaufen, Bargeld, einrichten, 2 × 1 Spielstunde vorspulen, abholen, verkaufen =================
    await neuLaden();
    const da6b = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da6b || !da6b.includes('A6b')) f.push('Ausbau A6b fehlt in der Seite (window.__ausbauA, Paket A6b)');
    else { const pl = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === 'Test: A6b – Labor in der eigenen Wohnung'));
      if (!pl || !GR.gruppeOk(pl[2])) f.push('Sprungpunkt fehlt: Test: A6b – Labor in der eigenen Wohnung');
      else { const r = await p.evaluate(([i, kKonto, kKauf, kBar, kEin, kVor, kAb, kVerk]) => { const A = window.__ausbauA(), la = A.a6b.la, im = A.a5.im, wa = A.a6.wa, g = window.__geld().g, aus = {};
          __sprung(i); __schritt(0.05, 6); const X = im.hier(); aus.hier = X && X.id; aus.schicht = X && X.s; aus.text = !!X && D.orte[i].soll.includes('Wohnung ' + X.id + ' ');
          if (!X) return aus;
          eval(kKonto); eval(kKauf); aus.eigen = im.eigen(X.id); eval(kBar); const b0 = g.stand('sp:bar'), v0 = b0.s + b0.w; eval(kEin); aus.ein = A.a6b.meldung(); const b1 = g.stand('sp:bar'); aus.kosten = v0 - b1.s - b1.w;
          aus.labor = la.labor(X.id) && la.labor(X.id).wohnung; eval(kVor); __schritt(0.05, 2); eval(kVor); __schritt(0.05, 2); aus.lager = la.lager(X.id); const t0 = wa.in_tasche(); eval(kAb); aus.ab = A.a6b.meldung(); aus.tasche = wa.in_tasche() - t0;
          window.__ausbauA6bZeichne(); const z = document.getElementById('laborzettel'); aus.zettel = z && z.style.display === 'block' ? z.textContent : null; aus.ids = document.querySelectorAll('#laborzettel').length;
          eval(kVerk); __schritt(0.05, 2); aus.verk = A.a5.meldung(); aus.nach = la.labor(X.id); aus.geld = g.pruefe(); aus.pruefe = la.pruefe(); return aus; },
          [pl[0], knopf('200 000 DM sauber aufs Konto (Entwickler)'), knopf('Wohnung kaufen'), knopf('50 000 DM bar (Entwickler)'), knopf('Labor einrichten (Wohnung hier)'), knopf('1 Spielstunde vorspulen'), knopf('Labor abholen'), knopf('Wohnung verkaufen (60 %)')]);
        console.log('A6b:', JSON.stringify(r));
        if (!r.hier || !r.text || !['arm', 'einfach'].includes(r.schicht)) f.push('A6b: Sprungpunkt steht nicht an der genannten Wohnung (arm oder einfach) ' + JSON.stringify(r));
        else if (!r.eigen || !/Einrichten .*: ok \(45\.000,00 DM/.test(r.ein) || r.kosten !== 4500000 || r.labor !== r.hier) f.push('A6b Einrichten: ' + JSON.stringify(r));
        else if (r.lager !== 2 || !/2 Stück in die Tasche, 0 bleiben/.test(r.ab) || r.tasche !== 2 || r.ids !== 1 || !/Lager 0 von 12/.test(r.zettel || '')) f.push('A6b Herstellen und Abholen: ' + JSON.stringify(r));
        else if (!/Verkaufen .*: ok/.test(r.verk) || r.nach !== null || Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A6b Verkauf: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a6b.png' }); } }
    // ================= Lauf 9: Paket A8a Fundsachen – über die Knöpfe: Trödler offen (sonst vorspulen), zum nächsten vollen Ding und durchwühlen, bis ein Stück in der Tasche ist, zurück, alles verkaufen; Container am Lager =================
    const da8 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da8 || !da8.includes('A8a')) f.push('Ausbau A8a fehlt in der Seite (window.__ausbauA, Paket A8a)');
    else { const P8 = ['Test: A8 – Tonnen durchwühlen und beim Trödler verkaufen', 'Test: A8 – Container am Lager'], pl = await p.evaluate(P => P.map(n => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === n) || null), P8);
      for (let k = 0; k < 2; k++) if (!pl[k] || !GR.gruppeOk(pl[k][2])) f.push('Sprungpunkt fehlt: ' + P8[k]);
      if (pl[0] && pl[1]) { const r = await p.evaluate(([i, j, kVoll, kW, kVerk, kVor]) => { const A = window.__ausbauA(), fd = A.a8.fd, wi = window.__wirtschaft(), g = window.__geld().g, aus = { meld: [] };
          __sprung(i); __schritt(0.05, 6); window.__wirtschaftZeichne(); let L = wi.hier(); aus.laden = L && L.id; aus.art = L && L.art; aus.text = !!L && D.orte[i].soll.includes('(' + L.id + ', Trödel');
          if (!L || L.art !== 'troedel') return aus;
          // der Trödler muss offen sein: sonst auf den nächsten Tag 10 Uhr stellen (höchstens 3-mal, Sonntag); dazu einmal der Knopf „24 Spielstunden vorspulen“ (Meldung)
          eval(kVor); __schritt(0.05, 2); aus.knopf24 = A.a8.meldung();
          aus.vorgespult = 0; while (fd._zu(wi.w.laeden.get(L.id)) && aus.vorgespult < 3) { const W8 = A.a8.W; W8.uhr.t = (Math.floor(W8.uhr.t / 86400) + 1) * 86400 + 10 * 3600; __schritt(0.05, 2); aus.vorgespult++; }
          aus.offen = !fd._zu(wi.w.laeden.get(L.id)); const g0 = fd.z.gewuehlt;
          for (let n = 0; n < 60 && !fd.tasche.length; n++) { eval(kVoll); __schritt(0.05, 2); eval(kW); aus.meld.push(A.a8.meldung()); }
          aus.gewuehlt = fd.z.gewuehlt - g0; aus.tasche = fd.tasche.length; aus.wert = fd.tasche.reduce((a, s) => a + window.K3.Fund3.ankauf_pf(s.wert_pf), 0); aus.leer_danach = !!fd.zuletzt && fd._leer(fd.dinge().find(d => d.id === fd.zuletzt.ding));
          window.__k3zeichne && window.__k3zeichne(() => {}, () => 0, [A.a8.W.spieler.x, 0, A.a8.W.spieler.y], []); aus.kaestchen = A.a8.gezeichnet();
          __sprung(i); __schritt(0.05, 6); window.__wirtschaftZeichne(); L = wi.hier(); const K = wi.w.laeden.get(L.id), k0 = g.stand(K.kasse).s + g.stand(K.kasse).w, b0 = g.stand('sp:bar').s;
          eval(kVerk); aus.verk = A.a8.meldung(); aus.plus = g.stand('sp:bar').s - b0; aus.kasse = g.stand(K.kasse).s + g.stand(K.kasse).w - k0; aus.tasche_nach = fd.tasche.length;
          window.__ausbauA8Zeichne(); const z = document.getElementById('fundzettel'); aus.zettel = z && z.style.display === 'block' ? z.textContent : null; aus.ids = document.querySelectorAll('#fundzettel').length;
          // Container am Lager: 1 m davor, durchwühlen
          __sprung(j); __schritt(0.05, 6); eval(kW); aus.cmeld = A.a8.meldung(); aus.cding = fd.zuletzt && fd.zuletzt.ding; aus.ctext = !!aus.cding && D.orte[j].soll.includes('Lager ' + aus.cding.slice(1) + ' ');
          aus.geld = g.pruefe(); aus.pruefe = fd.pruefe(); return aus; },
          [pl[0][0], pl[1][0], knopf('Zum nächsten vollen Ding'), knopf('Durchwühlen (Ding hier)'), knopf('Alles verkaufen (Trödel hier)'), knopf('24 Spielstunden vorspulen')]);
        console.log('A8a:', JSON.stringify(Object.assign({}, r, { meld: (r.meld || []).slice(-3), n_meld: (r.meld || []).length })));
        if (!r.laden || r.art !== 'troedel' || !r.text) f.push('A8a: Sprungpunkt steht nicht am genannten Trödler ' + JSON.stringify(r));
        else if (!r.offen) f.push('A8a: Trödler nach 3-mal Vorspulen noch zu ' + JSON.stringify(r));
        else if (!/24 Spielstunden vorgespult/.test(r.knopf24 || '')) f.push('A8a Knopf 24 Spielstunden: ' + r.knopf24);
        else if (!(r.tasche >= 1) || r.gewuehlt !== r.meld.length || !r.leer_danach || !(r.kaestchen > 0) || r.meld.some(m => /hier ist nichts|schon durchwühlt|erst aussteigen/.test(m))) f.push('A8a Durchwühlen: ' + JSON.stringify(r));
        else if (!/Verkaufen .*: \d+ Stück für/.test(r.verk) || r.plus !== r.wert || r.kasse !== 0 || r.tasche_nach !== 0 || r.ids !== 1 || !/Tasche: 0 von 8/.test(r.zettel || '')) f.push('A8a Verkaufen: ' + JSON.stringify(r));
        else if (!/^Durchwühlen: /.test(r.cmeld || '') || /hier ist nichts/.test(r.cmeld) || !r.cding || r.cding[0] !== 'C' || !r.ctext) f.push('A8a Container: ' + JSON.stringify(r));
        else if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A8a Prüfung Geld/Fund: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a8.png' }); } }
    // ================= Lauf 10: Paket A8b Flohmarkt – über die Knöpfe: zum Samstag vorspulen, am Stand ein Drittel bieten (kein Entgegenkommen), drei Viertel (neuer Preis oder gekauft), billigstes kaufen; eigener Stand mit 8 Stück, 1 Spielstunde =================
    const da8b = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da8b || !da8b.includes('A8b')) f.push('Ausbau A8b fehlt in der Seite (window.__ausbauA, Paket A8b)');
    else { const P8b = ['Test: A8b – Flohmarkt: am Stand feilschen', 'Test: A8b – Flohmarkt: eigener Stand'], pl = await p.evaluate(P => P.map(n => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === n) || null), P8b);
      for (let k = 0; k < 2; k++) if (!pl[k] || !GR.gruppeOk(pl[k][2])) f.push('Sprungpunkt fehlt: ' + P8b[k]);
      if (pl[0] && pl[1]) { const r = await p.evaluate(([i, j, kSa, kDrittel, kHalb, kKauf, kFuell, kAuf, kStd, kZu]) => { const A = window.__ausbauA(), fm = A.a8b.fm, fd = A.a8.fd, g = window.__geld().g, aus = {};
          const bar = () => g.stand('sp:bar').s + g.stand('sp:bar').w; g.schoepfe('sp:bar', 20000, 's', 'entwickler'); fd.tasche.length = 0;
          __sprung(i); __schritt(0.05, 6); eval(kSa); __schritt(0.05, 4); aus.sa = A.a8b.meldung(); __sprung(i); __schritt(0.05, 6);
          const s = A.a8b.hier(); aus.stand = s && s.id; aus.text = !!s && D.orte[i].soll.includes('Stand ' + s.id + ' ');
          if (!s) { aus.zettel = A.a8b.zettel(); return aus; }
          const L0 = fm.angebot(s.id); let k = 0; L0.forEach((x, q) => { if (x.preis_pf < L0[k].preis_pf) k = q; }); aus.p0 = L0[k].preis_pf;
          eval(kDrittel); aus.drittel = A.a8b.meldung(); aus.neu1 = fm.angebot(s.id)[k].preis_pf; eval(kHalb); aus.halb = A.a8b.meldung(); aus.neu = fm.angebot(s.id)[k].preis_pf; aus.weg = fm.angebot(s.id)[k].weg;
          const L1 = fm.angebot(s.id); aus.erwart = Math.min(...L1.filter(x => !x.weg).map(x => x.preis_pf)); const b0 = bar(), t0 = fd.tasche.length; eval(kKauf); aus.kauf = A.a8b.meldung(); aus.minus = b0 - bar(); aus.tasche = fd.tasche.length - t0;
          window.__k3zeichne && window.__k3zeichne(() => {}, () => 0, [A.a8b.W.spieler.x, 0, A.a8b.W.spieler.y], []); aus.kaestchen = A.a8b.gezeichnet();
          // eigener Stand: 8 Stück, Faktor 0,3, eine Spielstunde
          __sprung(j); __schritt(0.05, 6); aus.eigen_ab = Math.round(Math.hypot(A.a8b.W.spieler.x - D.k3fm.eigen.x, A.a8b.W.spieler.y - D.k3fm.eigen.y) * 10) / 10;
          eval(kFuell); const b1 = bar(); eval(kAuf); aus.auf = A.a8b.meldung(); aus.gebuehr = b1 - bar(); const v0 = fm.z.verkauft, pf0 = fm.z.verkauf_pf, b2 = bar();
          eval(kStd); __schritt(0.05, 4); aus.verkauft = fm.z.verkauft - v0; aus.plus = bar() - b2; aus.pf = fm.z.verkauf_pf - pf0; aus.offen = !!fm.eigen;
          window.__ausbauA8bZeichne(); const z = document.getElementById('flohzettel'); aus.zettel = z && z.style.display === 'block' ? z.textContent : null; aus.ids = document.querySelectorAll('#flohzettel').length;
          eval(kZu); aus.zu = A.a8b.meldung(); aus.geld = g.pruefe(); aus.pruefe = fm.pruefe(); return aus; },
          [pl[0][0], pl[1][0], knopf('Zum nächsten Samstag, 9 Uhr, vorspulen'), knopf('Bieten: ein Drittel des Preises (billigstes Stück hier)'), knopf('Bieten: drei Viertel des Preises (billigstes Stück hier)'), knopf('Billigstes Stück hier kaufen'), knopf('Tasche mit 8 Stück [Kram] füllen (Entwickler, je 10 DM Wert)'),
            knopf('Eigenen Stand aufmachen (Faktor 0,3)'), knopf('1 Spielstunde vorspulen (Flohmarkt)'), knopf('Eigenen Stand zumachen')]);
        console.log('A8b:', JSON.stringify(Object.assign({}, r, { zettel: (r.zettel || '').slice(0, 300) })));
        if (!/vorgespult auf Spieltag \d+ \(Samstag\), 9 Uhr/.test(r.sa || '') || !r.stand || !r.text) f.push('A8b: Sprungpunkt steht nicht am genannten Stand oder kein Markt ' + JSON.stringify(r));
        else if (!/abgelehnt – kein Entgegenkommen/.test(r.drittel || '') || r.neu1 !== r.p0 || !(/abgelehnt – neuer Preis/.test(r.halb || '') && r.neu < r.p0 || /gekauft für/.test(r.halb || '') && r.weg)) f.push('A8b Bieten: ' + JSON.stringify(r));
        else if (!/gekauft für/.test(r.kauf || '') || r.minus !== r.erwart || r.tasche !== 1 || !(r.kaestchen > 0)) f.push('A8b Kaufen: ' + JSON.stringify(r));
        else if (!(r.eigen_ab <= 2.5) || !/offen, Gebühr 20,00 DM/.test(r.auf || '') || r.gebuehr !== 2000) f.push('A8b eigener Stand: ' + JSON.stringify(r));
        else if (!(r.verkauft > 0) || r.plus !== r.pf || !r.offen || r.ids !== 1 || !/Eigener Stand: offen, Faktor 0,3, verkauft \d+/.test(r.zettel || '') || !/^Eigener Stand: zu – \d+ verkauft/.test(r.zu || '')) f.push('A8b Verkauf am eigenen Stand: ' + JSON.stringify(r));
        else if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A8b Prüfung Geld/Flohmarkt: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a8b.png' }); } }
    // ================= Lauf 11: Paket A9 Telefon-Aufträge – über die Knöpfe: Kurier ganz (zur klingelnden Zelle, abnehmen, annehmen, im Auto keine Abholung, zu Fuß abholen, Ziel, Lohn und Ruf);
    // Fahrdienst bis zum Absetzen mit dem eigenen Auto des Motors (Auto hierher und einsteigen); Zettel genau einmal =================
    const da9 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da9 || !da9.includes('A9')) f.push('Ausbau A9 fehlt in der Seite (window.__ausbauA, Paket A9)');
    else { const P9 = ['Test: A9 – Telefon-Auftrag: Kurier', 'Test: A9 – Telefon-Auftrag: Fahrdienst'], pl = await p.evaluate(P => P.map(n => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === n) || null), P9);
      for (let k = 0; k < 2; k++) if (!pl[k] || !GR.gruppeOk(pl[k][2])) f.push('Sprungpunkt fehlt: ' + P9[k]);
      if (pl[0] && pl[1]) { const r = await p.evaluate(([i, j, kK, kF, kAb, kAn, kZiel, kVor]) => { const A = window.__ausbauA(), tf = A.a9.tf, g = window.__geld().g, au = A.a4 ? A.a4.au : null, aus = {};
          const w = () => g.stand('sp:bar').w;
          __sprung(i); __schritt(0.05, 6); aus.fenster0 = tf.klingelnde().length; eval(kK); __schritt(0.05, 4); aus.zelle = A.a9.meldung();
          if (!/zur Zelle \d+ gesprungen/.test(aus.zelle)) { eval(kVor); __schritt(0.05, 4); eval(kK); __schritt(0.05, 4); aus.zelle = A.a9.meldung(); }
          eval(kAb); aus.ab = A.a9.meldung(); eval(kAn); aus.an = A.a9.meldung(); aus.phase0 = tf.auftrag && tf.auftrag.phase; aus.klingelt = tf.klingelnde().length;
          // im Auto an der Abholung: nichts; zu Fuß: Paket
          const X = tf.auftrag; if (!X) { aus.zettel = A.a9.zettel(); return aus; }
          const ok = typeof autoHer === 'function' && autoHer(); aus.auto = !!ok; eval(kZiel); __schritt(0.05, 6); aus.im_auto = tf.auftrag && tf.auftrag.phase;
          if (typeof imAuto !== 'undefined') imAuto = null; __schritt(0.05, 4); aus.zufuss = tf.auftrag && tf.auftrag.phase;   // ausgestiegen an der Abholung: jetzt zu Fuß dort
          window.__k3zeichne && window.__k3zeichne(() => {}, () => 0, [A.a9.W.spieler.x, 0, A.a9.W.spieler.y], []); aus.kaestchen = A.a9.gezeichnet();
          const w0 = w(), r0 = au ? au.ruf : 0; eval(kZiel); __schritt(0.05, 6); aus.ende = tf.zuletzt; aus.lohn = w() - w0; aus.ruf = (au ? au.ruf : 0) - r0;
          // Fahrdienst: nächstes Zeitfenster, Zelle mit Fahrdienst, Auto her, zum Fahrgast, zum Ziel
          __sprung(j); __schritt(0.05, 6); eval(kVor); __schritt(0.05, 4); eval(kF); __schritt(0.05, 4); aus.fzelle = A.a9.meldung();
          for (let n = 0; n < 6 && !/zur Zelle \d+ gesprungen/.test(aus.fzelle); n++) { eval(kVor); __schritt(0.05, 4); eval(kF); __schritt(0.05, 4); aus.fzelle = A.a9.meldung(); }
          eval(kAb); eval(kAn); aus.fan = A.a9.meldung(); const Y = tf.auftrag; if (!Y) { aus.zettel = A.a9.zettel(); return aus; }
          eval(kZiel); __schritt(0.05, 4); aus.f_zufuss = tf.auftrag && tf.auftrag.phase; aus.fauto = typeof autoHer === 'function' && autoHer(); __schritt(0.05, 2);
          const ka = typeof imAuto !== 'undefined' && imAuto; aus.f_ab = ka ? Math.round(Math.hypot(ka.x - Y.a.x, ka.z - Y.a.y) * 10) / 10 : null; __schritt(0.05, 6); aus.f_drin = tf.auftrag && tf.auftrag.phase;
          if (aus.f_drin !== 'fahren') { eval(kZiel); __schritt(0.05, 6); aus.f_drin2 = tf.auftrag && tf.auftrag.phase; }
          const w1 = w(); eval(kZiel); __schritt(0.05, 8); aus.f_ende = tf.zuletzt; aus.f_lohn = w() - w1; if (typeof imAuto !== 'undefined') imAuto = null;
          window.__ausbauA9Zeichne(); const z = document.getElementById('telzettel'); aus.zettel = z && z.style.display === 'block' ? z.textContent : null; aus.ids = document.querySelectorAll('#telzettel').length;
          aus.geld = g.pruefe(); aus.pruefe = tf.pruefe(); return aus; },
          [pl[0][0], pl[1][0], knopf('Zur nächsten klingelnden Zelle (Kurier)'), knopf('Zur nächsten klingelnden Zelle (Fahrdienst)'), knopf('Abnehmen (Zelle hier)'), knopf('Annehmen'), knopf('Zum Ziel des Auftrags springen (Entwickler)'), knopf('Zum nächsten Zeitfenster vorspulen')]);
        console.log('A9:', JSON.stringify(Object.assign({}, r, { zettel: (r.zettel || '').slice(0, 300) })));
        if (r.fenster0 !== 7 || !/zur Zelle \d+ gesprungen/.test(r.zelle || '') || !/Abnehmen: Kurier/.test(r.ab || '') || !/Annehmen: läuft/.test(r.an || '') || r.phase0 !== 'abholen' || r.klingelt !== 0) f.push('A9 Kurier annehmen: ' + JSON.stringify(r));
        else if (!r.auto || r.im_auto !== 'abholen' || r.zufuss !== 'bringen') f.push('A9 Kurier abholen (im Auto nicht, zu Fuß ja): ' + JSON.stringify(r));
        else if (!r.ende || !r.ende.ok || r.lohn !== 50000 || r.ruf !== 3 || !(r.kaestchen > 0)) f.push('A9 Kurier abgeben: ' + JSON.stringify(r));
        else if (!/zur Zelle \d+ gesprungen/.test(r.fzelle || '') || !/Annehmen: läuft/.test(r.fan || '') || r.f_zufuss !== 'abholen' || !r.fauto || (r.f_drin !== 'fahren' && r.f_drin2 !== 'fahren')) f.push('A9 Fahrdienst einsteigen: ' + JSON.stringify(r));
        else if (!r.f_ende || !r.f_ende.ok || r.f_ende.art !== 'fahrdienst' || r.f_lohn !== 30000 || r.ids !== 1 || !/zuletzt: fahrdienst – geschafft/.test(r.zettel || '')) f.push('A9 Fahrdienst absetzen: ' + JSON.stringify(r));
        else if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A9 Prüfung Geld/Telefon: ' + JSON.stringify(r));
        await p.screenshot({ path: 'ausbau_a9.png' }); } }
    // ================= Lauf 12: Paket A10a Rauchen – über die Knöpfe: am Kiosk des Sprungpunkts eine Schachtel (Werktag 11 Uhr), rauchen, 4 Stunden (Entzug 1), 22 Spieltage (Nichtraucher), Rückfall =================
    const da10 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da10 || !da10.includes('A10a')) f.push('Ausbau A10a fehlt in der Seite (window.__ausbauA, Paket A10a)');
    else { const n10 = 'Test: A10 – Rauchen: Kippen am Kiosk, Entzug, Nüchternheit', pl = await p.evaluate(n => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === n) || null, n10);
      if (!pl || !GR.gruppeOk(pl[2])) f.push('Sprungpunkt fehlt: ' + n10);
      else { const r = await p.evaluate(([i, kKauf, kRauch, k4, k22]) => { const A = window.__ausbauA(), su = A.a10.su, W = A.a10.W, g = window.__geld().g, aus = {};
          __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const L = window.__wirtschaft().hier(); aus.hier = L && L.id; aus.text = !!L && D.orte[i].soll.includes('(' + L.id + ', Kiosk');
          if (!L) return aus; const d0 = Math.floor(W.uhr.t / 86400) + 1; let d = d0; while (d % 7 >= 5) d++; W.uhr.t = d * 86400 + 11 * 3600; __schritt(0.05, 4); window.__wirtschaftZeichne();
          g.schoepfe('sp:bar', 1000, 's', 'entwickler'); su.kippen = 0; su.letzte = su.zaehlt = W.uhr.t - 3600; su.gelegen = [];
          // Einrichten oben: wie zum Spielstart (die Abschnitte davor haben die Uhr um Tage vorgestellt)
          const bar = () => g.stand('sp:bar').s + g.stand('sp:bar').w, X = window.__wirtschaft().w.laeden.get(L.id), kas = () => { const K = g.stand(X.kasse); return K.s + K.w; };
          { const x = X.ware.find(q => q.n === 'Schachtel Zigaretten'); if (x && x.bestand < 1) { x.bestand = 5; } } const b0 = bar(), k0 = kas(); eval(kKauf); aus.kauf = A.a10.meldung(); aus.minus = b0 - bar(); aus.kasse = kas() - k0; aus.kippen = su.kippen;
          eval(kRauch); aus.rauch = A.a10.meldung(); aus.l0 = su.lage().zustand; eval(k4); __schritt(0.05, 2); aus.l4 = su.lage().zustand;
          eval(k22); __schritt(0.05, 2); aus.l22 = su.lage().stufe; window.__ausbauA10Zeichne(); const z = document.getElementById('rauchzettel'); aus.zettel = z && z.style.display === 'block' ? z.textContent : null; aus.ids = document.querySelectorAll('#rauchzettel').length;
          eval(kRauch); aus.rueck = A.a10.meldung(); aus.rueck_stufe = su.lage().stufe; aus.geld = g.pruefe(); aus.pruefe = su.pruefe(); return aus; },
          [pl[0], knopf('Kippen kaufen (Laden hier)'), knopf('Eine rauchen'), knopf('4 Spielstunden vorspulen'), knopf('21 Spieltage vorspulen (Entwickler)')]);
        console.log('A10a:', JSON.stringify(Object.assign({}, r, { zettel: (r.zettel || '').slice(0, 300) })));
        if (!r.hier || !r.text) f.push('A10a: Sprungpunkt steht nicht am genannten Kiosk ' + JSON.stringify(r));
        else if (!/eine Schachtel \(19\) für \d+,\d\d DM \(Preis des Ladens, bei Mangel mehr\), jetzt 19/.test(r.kauf || '') || !(r.minus >= 500 && r.minus <= 650) || r.kasse !== r.minus || r.kippen !== 19) f.push('A10a Kauf: ' + JSON.stringify(r));
        else if (!/angezündet \(noch 18 Kippen\)/.test(r.rauch || '') || r.l0 !== 'ruhig' || r.l4 !== 'entzug1' || r.l22 !== 'nichtraucher') f.push('A10a Rauchen und Stufen: ' + JSON.stringify(r));
        else if (r.ids !== 1 || !/\[Nichtraucher\]/.test(r.zettel || '') || !/Puste 1,15/.test(r.zettel || '') || !/noch \[Nichtraucher\]/.test(r.rueck || '') || r.rueck_stufe !== 'nichtraucher') f.push('A10a Zettel und Rückfall: ' + JSON.stringify(r));
        else if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A10a Prüfung Geld/Sucht: ' + JSON.stringify(r)); } }
    // ================= Lauf 13: Paket A10b Ware nehmen – über die Knöpfe: am Hehler des Sprungpunkts je Sorte ein Stück, [Ware 7] an 3 Spieltagen (abhängig), Entzug, 21 Tage (frei, ganz nüchtern) =================
    const da10b = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da10b || !da10b.includes('A10b')) f.push('Ausbau A10b fehlt in der Seite (window.__ausbauA, Paket A10b)');
    else { const n10b = 'Test: A10b – Ware nehmen: Rausch, Absturz, Gewöhnung', pl = await p.evaluate(n => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === n) || null, n10b);
      if (!pl || !GR.gruppeOk(pl[2])) f.push('Sprungpunkt fehlt: ' + n10b);
      else { const r = await p.evaluate(([i, kFuell, kNimm, kTag, k21]) => { const A = window.__ausbauA(), ra = A.a10b.ra, wa = A.a6.wa, W = A.a10b.W, g = window.__geld().g, aus = {};
          __sprung(i); __schritt(0.05, 30); const h = wa.hehler_hier(); aus.hier = h && h.id; aus.text = !!h && D.orte[i].soll.includes('(' + h.id + ', ');
          // Einrichten: Tasche leer (die Abschnitte davor haben gekauft), dann über den Knopf je Sorte ein Stück
          for (const k in wa.tasche) wa.tasche[k] = 0; eval(kFuell); aus.fuell = A.a10b.meldung(); aus.tasche = wa.in_tasche();
          A.a6.sorte('w7'); eval(kNimm); aus.nimm = A.a10b.meldung(); __schritt(0.05, 2); aus.phase = ra.lage('w7').phase; window.__ausbauA10bZeichne(); const z0 = document.getElementById('rauschzettel'); aus.zettel0 = z0 && z0.style.display === 'block' ? z0.textContent : null; aus.ids = document.querySelectorAll('#rauschzettel').length;
          for (let n = 0; n < 2; n++) { eval(kTag); __schritt(0.05, 2); wa.einlege('w7', 1); eval(kNimm); } aus.nimm3 = A.a10b.meldung(); aus.abh = ra.lage('w7').abhaengig;
          eval(kTag); __schritt(0.05, 2); aus.entzug = ra.lage('w7').zustand; aus.ruhe = ra.wirkung().ruhe;
          eval(k21); __schritt(0.05, 2); aus.frei = ra.lage('w7').abhaengig; window.__ausbauA10bZeichne(); aus.zettel = document.getElementById('rauschzettel').textContent; aus.stufe = A.a10 ? A.a10.su.lage().stufe : null;
          aus.geld = g.pruefe(); aus.pruefe = ra.pruefe(); return aus; },
          [pl[0], knopf('Je Sorte 1 Stück in die Tasche (Entwickler)'), knopf('Ein Stück nehmen (Sorte wie bei A6)'), knopf('1 Spieltag vorspulen (Ware nehmen)'), knopf('21 Spieltage vorspulen (Ware nehmen, Entwickler)')]);
        console.log('A10b:', JSON.stringify(Object.assign({}, r, { zettel0: (r.zettel0 || '').slice(0, 300), zettel: (r.zettel || '').slice(0, 300) })));
        if (!r.hier || !r.text) f.push('A10b: Sprungpunkt steht nicht am genannten Hehler ' + JSON.stringify(r));
        else if (r.tasche !== 9 || !/9 Stück in die Tasche/.test(r.fuell || '') || !/genommen \(noch 0 in der Tasche\)/.test(r.nimm || '') || r.phase !== 'rausch' || r.ids !== 1 || !/\[Ware 7\]: Rausch noch/.test(r.zettel0 || '')) f.push('A10b Nehmen: ' + JSON.stringify(r));
        else if (!r.abh || !/\[abhängig\]/.test(r.nimm3 || '') || r.entzug !== 'entzug' || !(r.ruhe <= 0.6)) f.push('A10b Gewöhnung und Entzug: ' + JSON.stringify(r));
        else if (r.frei || r.stufe !== 'nichtraucher' || !/\[ganz nüchtern\]/.test(r.zettel || '') || !/Puste 1,15/.test(r.zettel || '')) f.push('A10b frei und ganz nüchtern: ' + JSON.stringify(r));
        else if (Object.values(r.geld).some(v => v) || Object.values(r.pruefe).some(v => v)) f.push('A10b Prüfung Geld/Rausch: ' + JSON.stringify(r)); } }
    // ================= Lauf 14: Paket A11a Speichern und Laden – über die Knöpfe: an der Wohnung des Sprungpunkts kaufen, speichern (6 Spielstunden später), Seite neu laden, Besitz und Geld wieder da =================
    const da11 = await p.evaluate(() => { const A = window.__ausbauA && window.__ausbauA(); return A ? A.pakete : null; });
    if (!da11 || !da11.includes('A11a')) f.push('Ausbau A11a fehlt in der Seite (window.__ausbauA, Paket A11a)');
    else { const n11 = 'Test: A11 – Speichern in der eigenen Wohnung, Laden', pl = await p.evaluate(n => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === n) || null, n11);
      // Lauf 15, Paket A11b: am Kiosk des Sprungpunkts „Pleite erzwingen“ (Knopf der Betriebe, Laden vor dir); er muss nach dem Laden weiter leer sein
      const n11b = 'Test: A11b – Stadt speichern: Pleite bleibt nach dem Laden', pb = await p.evaluate(n => D.orte.map((o, i) => [i, o.n, o.k, o.soll || '']).find(o => o[1] === n) || null, n11b);
      let r11b = null; if (!da11.includes('A11b') || !pb || !GR.gruppeOk(pb[2])) f.push('Sprungpunkt fehlt: ' + n11b);
      else { r11b = await p.evaluate(([i, kPleite]) => { const b = window.__betriebe().b, aus = {}; __sprung(i); __schritt(0.05, 30); window.__wirtschaftZeichne(); const m = /\((L\d+), Kiosk\)/.exec(D.orte[i].soll); aus.id = m ? m[1] : null; const H_ = window.__wirtschaft().hier(); aus.hier = H_ && H_.id;
          const s = aus.id && b.S.get(aus.id); aus.vor = s ? s.stand : null; if (!s) return aus; eval(kPleite); __schritt(0.05, 5); aus.nach = s.stand; aus.ben = s.L.benannte.length; aus.orig = s.orig ? s.orig.benannte.length : -1; return aus; }, [pb[0], knopf('Pleite erzwingen')]);
        console.log('A11b vor dem Speichern:', JSON.stringify(r11b));
        if (!r11b.id || r11b.hier !== r11b.id || r11b.vor !== 'offen' || r11b.nach !== 'leer' || r11b.ben !== 0) { f.push('A11b Pleite am Kiosk des Sprungpunkts: ' + JSON.stringify(r11b)); r11b = null; } }
      if (!pl || !GR.gruppeOk(pl[2])) f.push('Sprungpunkt fehlt: ' + n11);
      else { const r = await p.evaluate(([i, kKonto, kKauf, kSpeichern]) => { const A = window.__ausbauA(), sp = A.a11.sp, im = A.a5.im, wa = A.a6.wa, W = A.a11.W, g = window.__geld().g, aus = {};
          __sprung(i); __schritt(0.05, 30); const X = im.hier(); aus.hier = X && X.id; aus.text = !!X && D.orte[i].soll.includes('Wohnung ' + X.id + ' (');
          // Lauf 16 (A12b): eine Fahndung aus den Abschnitten davor (Kontrolle am Ziel der Telefon-Aufträge, stiller Alarm) beenden – sonst sperrt sie Kauf und Speichern; gemeldet in fahndung_vorher
          { const P = window.__polizei().P; aus.fahndung_vorher = P.fahndung.stufe; if (P.fahndung.stufe > 0) { P.ende(); __schritt(0.05, 3); } }
          if (!X) return aus; eval(kKonto); eval(kKauf); aus.eigen = im.eigen(X.id); wa.einlege('w3', 2); aus.w3 = wa.tasche.w3;
          // was noch läuft, hält das Speichern auf (Abschnitte davor): nur ansehen und melden, nicht verstellen
          aus.kann = sp.kann(); const t0 = W.uhr.t; eval(kSpeichern); aus.meldung = A.a11.meldung(); aus.dt = W.uhr.t - t0;
          let S = null; try { S = JSON.parse(localStorage.getItem('theblock-probe-a-spielstand')); } catch (e) {} aus.S = S ? { t: S.t, ort: S.ort, n: S.teile.immobilien.wohnungen.length } : null;
          // Teil b: Stadt im Stand (Läden leer), Größe des Stands, Zettel
          aus.leer = S && S.stadt && S.stadt.betriebe ? S.stadt.betriebe.S.filter(x => x.stand === 'leer').map(x => x.id).sort() : null; aus.kb = S ? Math.round(JSON.stringify(S).length / 1024) : 0; aus.zettel = A.a11.zettel();
          const st = id => { const q = g.stand(id); return q ? [q.s, q.w] : null; }; aus.bar = st('sp:bar'); aus.konto = st('sp:konto'); aus.fach = st(im.fach(X.id)); aus.wohnung = X.id; return aus; },
          [pl[0], knopf('2 Mio. DM sauber aufs Konto (Entwickler)'), knopf('Wohnung kaufen'), knopf('Speichern (eigene Wohnung)')]);
        console.log('A11a vor dem Laden:', JSON.stringify(r));
        if (!r.hier || !r.text) f.push('A11a: Sprungpunkt steht nicht an der genannten Wohnung ' + JSON.stringify(r));
        else if (!r.eigen || !r.kann || !r.kann.ok || !/^Gespeichert/.test(r.meldung || '') || !(r.dt > 6 * 3600 && r.dt < 6 * 3600 + 60) || !r.S || r.S.n < 1) f.push('A11a Speichern: ' + JSON.stringify(r));
        else {
          // „Laden (Seite neu)“: die Seite lädt neu (#laden), danach steht der Spielstand in der frischen Stadt
          await Promise.all([p.waitForEvent('load', { timeout: 150000 }).catch(() => null), p.evaluate(k => { setTimeout(() => eval(k), 50); }, knopf('Laden (Seite neu)'))]);
          try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }); } catch (e) { f.push('A11a: lädt nach dem Neuladen nicht in 150 s'); }
          const q = await p.evaluate(([id, kid]) => { const A = window.__ausbauA && window.__ausbauA(); if (!A || !A.a11) return null; const im = A.a5.im, wa = A.a6.wa, W = A.a11.W, g = window.__geld().g, aus = {};
            __schritt(0.05, 10); const st = k => { const x = g.stand(k); return x ? [x.s, x.w] : null; };
            aus.meldung = A.a11.meldung(); aus.eigen = im.eigen(id); aus.w3 = wa.tasche.w3; aus.t = W.uhr.t; aus.bar = st('sp:bar'); aus.konto = st('sp:konto'); aus.fach = st(im.fach(id));
            aus.sp = window.__sp ? [window.__sp.x, window.__sp.z] : null; aus.hash = location.hash; aus.geld = g.pruefe();
            // Teil b: leere Läden wie gespeichert, der Kiosk ohne Öffnungszeiten und Angestellte
            const b = window.__betriebe().b; aus.leer = [...b.S.values()].filter(x => x.stand === 'leer').map(x => x.id).sort(); const k = kid && b.S.get(kid); aus.kiosk = k ? [k.stand, k.L.auf === null, k.L.benannte.length, k.pleiten] : null; return aus; }, [r.wohnung, r11b ? r11b.id : null]);
          console.log('A11a nach dem Laden:', JSON.stringify(q));
          if (!q) f.push('A11a: nach dem Neuladen keine Seite');
          else if (!/^Laden: geladen/.test(q.meldung || '') || !q.eigen || q.w3 !== r.w3 || JSON.stringify(q.konto) !== JSON.stringify(r.konto) || JSON.stringify(q.bar) !== JSON.stringify(r.bar) || JSON.stringify(q.fach) !== JSON.stringify(r.fach)) f.push('A11a Laden: ' + JSON.stringify(q));
          else if (!(q.t >= r.S.t && q.t < r.S.t + 600) || !q.sp || Math.hypot(q.sp[0] - r.S.ort.x, q.sp[1] - r.S.ort.y) > 3 || q.hash === '#laden') f.push('A11a Uhr und Ort: ' + JSON.stringify(q));
          else if (Object.values(q.geld).some(v => v)) f.push('A11a Prüfung Geld: ' + JSON.stringify(q));
          else if (r11b && (!r.leer || !r.leer.includes(r11b.id) || JSON.stringify(q.leer) !== JSON.stringify(r.leer) || !q.kiosk || q.kiosk[0] !== 'leer' || !q.kiosk[1] || q.kiosk[2] !== 0 || q.kiosk[3] < 1 || !/Stadt im Stand: \d+ Läden leer/.test(r.zettel || ''))) f.push('A11b nach dem Laden: ' + JSON.stringify({ vor: r.leer, nach: q.leer, kiosk: q.kiosk, zettel: r.zettel }));
          else if (r.kb > 4000) f.push('A11b: Spielstand ' + r.kb + ' KB (Speicher des Browsers meist 5 MB)'); } } }
  }
  console.log(f.length ? 'AUSBAU-A-WELT: FEHLER ' + JSON.stringify(f) : 'AUSBAU-A-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
