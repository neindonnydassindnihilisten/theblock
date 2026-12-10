// THE BLOCK – Welttest der Spielrunde (Strang H, Lauf 21, 10.12.2026; Auftrag 2026-12-10-0350-schleife; Bauzettel docs/plan/bauzettel-spielrunde-mh.md; strang-lauf.md 10c).
// Vor dem Bau geschrieben (Ausgangswert gegen die Hauptfassung ohne Schicht: SR3/SR3b rot – Kampf gegen echte Leute ging nur über Knöpfe im Menü).
// Spielt die Schleife einmal mit echten Maus-Eingaben auf der Bildfläche durch:
//   SR1 Sprungpunkt „Test: Spielrunde …“ in „Neu zum Testen“; SR2 Waffe in die Hand (Entwickler-Knopf „Pistole in die Hand“);
//   SR3 Maus links mit Pistole trifft einen Läufer vor dir (Kern schuss.js zählt den Schuss, der Läufer verliert Leben);
//   SR3b Maus links ohne Schusswaffe = Faustschlag (Kern nahkampf.js trifft); SR3c Taste R lädt nach; SR3d (Lauf 22) erster Klick in der Schulter-Sicht fängt nur die Maus; SR9 (Lauf 22) bei offenem Menü L kein Schuss/Nachladen, kein Weiterfeuern nach verschlucktem Loslassen;
//   SR4 Leute reagieren (NPC I: Reaktionen > 0, davon Fliehen > 0); SR5 Fahndung > 0 (über Zeugen und Meldung, keine Abkürzung);
//   SR6 Polizei kommt: eine Einheit in höchstens 60 m; SR7 Polizei handelt: Zugriff (Polizei II) oder schießt (Kampfreaktion);
//   SR8 Abschütteln: weit weg und außer Sicht → Fahndung 0. Dauer je Glied in echten Sekunden (Spielzeit / Tempo der Uhr).
//   SR3e (Lauf 23, Befund 12): in der Schulter-Sicht zählt die Kamera (Fadenkreuz), nicht der Körper – Körper quer, Kamera auf den Läufer → Treffer; Körper zum Läufer, Kamera weg (Läufer hinter dem Fadenkreuz) → kein Treffer;
//   SR9b (Lauf 23, Befund 13 Rest): Beutel (Taste Tab), Stadtplan, Drinnen, im Auto, Flug-Kamera – je Fall Zustand an (gemessen), Maus links und R: kein Schuss, kein Nachladen; danach schießt Maus links wieder.
// Gegenprobe: --gegenprobe ohneschicht (Seite mit ?kampfwelt=0) → SR3 rot; --gegenprobe mausfrei (?kampfwelt=gegenprobe, Klick schießt ohne gefangene Maus) → SR3d rot;
//   --gegenprobe blickfigur (Kopie der Datei, Schicht nimmt den Körper statt der Kamera) → SR3e rot; --gegenprobe offenfrei (Kopie, Sperren der Menüs aus, frei() ohne Auto/Flug) → SR9b rot.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-spielrunde-welt.cjs <datei> [--gegenprobe ohneschicht]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), datei = args.find(a => a.endsWith('.html')), gi = args.indexOf('--gegenprobe'), GP = gi >= 0 ? args[gi + 1] : null;
const SOLL = { fahndung_s: 120, polizei_s: 240, polizei_m: 60, handelt_s: 240, ab_s: 300 };   // Grenzen in echten Sekunden (Bauzettel Abschnitt 4)
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [], O = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 640 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  // Lauf 23: Gegenproben blickfigur/offenfrei verändern eine Kopie der Datei (genau eine Stelle, sonst Abbruch)
  let lade = datei; const MUT = { blickfigur: [['w.spieler.blick = (kam.modus === 0 ? sp.blick : kam.gier) - Math.PI / 2', 'w.spieler.blick = sp.blick - Math.PI / 2']],
    offenfrei: [['const frei = () => { if (imWagen() || kam.modus === 3 || offen()) return false;', 'const frei = () => { if (false) return false;']] };
  if (MUT[GP]) { let t = fs.readFileSync(datei, 'utf8'); for (const [a, n] of MUT[GP]) { if (t.split(a).length !== 2) { console.log('GEGENPROBE: Stelle nicht genau einmal gefunden: ' + a); process.exit(2); } t = t.replace(a, n); }
    lade = path.join(require('os').tmpdir(), 'sr-gp-' + GP + '.html'); fs.writeFileSync(lade, t); }
  await p.goto('file://' + lade + (GP === 'ohneschicht' ? '?kampfwelt=0' : GP === 'mausfrei' ? '?kampfwelt=gegenprobe' : ''));
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 200000 }) } catch (e) { f.push('lädt nicht in 200 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB', GP ? '· Gegenprobe ' + GP : '');
  const klick = async (knopf = 'left') => { const r = await p.evaluate(() => { const c = document.querySelector('canvas'); const q = c.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
    await p.mouse.move(r[0], r[1]); await p.mouse.down({ button: knopf }); await p.evaluate(() => __schritt(1 / 30, 2)); await p.mouse.up({ button: knopf }); };
  if (!f.length) {
    // SR1 Sprungpunkt
    const sp = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Spielrunde')));
    console.log('SR1 Sprungpunkte:', JSON.stringify(sp)); if (sp.length !== 1 || sp[0][2] !== 'Neu zum Testen') f.push('SR1 Sprungpunkt „Test: Spielrunde …“: ' + sp.length);
    const start = sp.length ? sp[0][0] : await p.evaluate(() => D.orte.findIndex(o => o.n.startsWith('Test: Gesamt – Markt')));
    await p.evaluate(i => { __sprung(i); __schritt(1 / 30, 30); }, start); await p.waitForTimeout(300);
    // SR2 Waffe in die Hand über den Entwickler-Knopf
    O.sr2 = await p.evaluate(() => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster button')].find(x => x.textContent.startsWith('Entwickler: Pistole in die Hand')); if (!k) return 'Knopf fehlt'; k.click(); return window.__schuss().S.hand(); });
    console.log('SR2 Hand:', O.sr2); if (O.sr2 !== 'pistole') f.push('SR2 Pistole nicht in der Hand: ' + O.sr2);
    // SR3d (Lauf 22): Schulter-Sicht wie im Spiel; der erste Klick fängt nur die Maus (kein Schuss), erst mit gefangener Maus schießt Maus links
    O.sr3d = await p.evaluate(() => { sicht(1); __schritt(1 / 30, 1); return { modus: kam.modus, z0: window.__schuss().S.z.schuesse }; });
    await klick();   // fängt die Maus
    Object.assign(O.sr3d, await p.evaluate(z0 => ({ schuesse: window.__schuss().S.z.schuesse - z0, gefangen: document.pointerLockElement === cv, fangen: window.__kampfWelt ? window.__kampfWelt().z.fangen : null }), O.sr3d.z0));
    console.log('SR3d erster Klick in der Schulter-Sicht:', JSON.stringify(O.sr3d));
    if (O.sr3d.modus !== 1 || O.sr3d.schuesse !== 0 || O.sr3d.fangen !== 1 || !O.sr3d.gefangen) f.push('SR3d erster Klick fängt nicht nur die Maus: ' + JSON.stringify(O.sr3d));
    // SR3 Schuss mit der Maus auf einen Läufer 8 m vor der Figur (Blick und Kamera zeigen auf ihn)
    await p.evaluate(() => { const sc = window.__schuss(); window.__sr = { sc, m: sc.ziel_hin(8), z0: sc.S.z.schuesse, N: window.__npc().n, P: window.__polizei().P, W: sc.W };
      window.__sr.n0 = Object.assign({}, window.__sr.N.z, { je: Object.assign({}, window.__sr.N.z.je) }); window.__sr.l0 = window.__sr.m ? sc.K.stand(window.__sr.m) : null; window.__sr.l0 = window.__sr.l0 ? window.__sr.l0.leben : 100; __schritt(1 / 30, 1); });
    await klick();
    O.sr3 = await p.evaluate(() => { const X = window.__sr, St = X.m ? X.sc.K.stand(X.m) : null; return { ziel: !!X.m, schuesse: X.sc.S.z.schuesse - X.z0, leben: St ? St.leben : null, l0: X.l0 }; });
    console.log('SR3 Maus links (Pistole):', JSON.stringify(O.sr3)); if (!O.sr3.ziel) f.push('SR3 kein Läufer vor der Figur');
    else if (O.sr3.schuesse !== 1 || !(O.sr3.leben < O.sr3.l0)) f.push('SR3 Maus links schießt nicht auf den Läufer: ' + JSON.stringify(O.sr3));
    // weitere Schüsse im Takt (Maus gehalten): Schießerei
    for (let k = 0; k < 4; k++) { await p.evaluate(() => __schritt(1 / 30, 12)); await klick(); }
    // SR3e (Lauf 23, zweiter Prüfer Befund 12): Kamera und Körper zeigen in verschiedene Richtungen
    const sr3e = async (fall) => { await p.evaluate(() => __schritt(1 / 30, 15));
      const v = await p.evaluate(fall => { const sc = window.__schuss(), m = sc.ziel_hin(8); if (!m) return { fehlt: 'kein Läufer' }; const g = kam.gier;
        if (fall === 'quer') { sp.blick = g + Math.PI / 2; } else { sp.blick = g; kam.gier = g + Math.PI; }   // quer: Körper 90° weg, Kamera auf dem Läufer; hinten: Körper auf dem Läufer, Kamera 180° weg
        __schritt(1 / 30, 1); window.__sr.e = { sc, m, z0: sc.S.z.schuesse, l0: sc.K.stand(m) ? sc.K.stand(m).leben : 100 };
        return { gier: +kam.gier.toFixed(2), koerper: +sp.blick.toFixed(2), modus: kam.modus, gefangen: document.pointerLockElement === cv }; }, fall);
      if (v.fehlt) return v; await klick();
      return Object.assign(v, await p.evaluate(() => { const X = window.__sr.e, St = X.sc.K.stand(X.m); return { schuesse: X.sc.S.z.schuesse - X.z0, l0: X.l0, leben: St ? St.leben : 100, hand: X.sc.S.hand() }; })); };   // ohne Stand = nie getroffen = volles Leben (wie l0)
    O.sr3e = { quer: await sr3e('quer'), hinten: await sr3e('hinten') };
    console.log('SR3e Kamera ≠ Körper:', JSON.stringify(O.sr3e));
    { const a = O.sr3e.quer, h = O.sr3e.hinten;
      if (a.fehlt || a.modus !== 1 || a.schuesse !== 1 || !(a.leben < a.l0)) f.push('SR3e Körper quer, Fadenkreuz auf dem Läufer – kein Treffer: ' + JSON.stringify(a));
      if (h.fehlt || h.modus !== 1 || h.schuesse !== 1 || h.leben !== h.l0) f.push('SR3e Läufer hinter dem Fadenkreuz getroffen (oder kein Schuss): ' + JSON.stringify(h)); }
    await p.evaluate(() => { kam.gier = sp.blick; __schritt(1 / 30, 15); });
    // SR3c Nachladen mit R
    O.sr3c = await p.evaluate(() => { const S = window.__schuss().S, w = S.hand(), M = S.munition(w); return { mag: M.mag }; });
    await p.keyboard.down('KeyR'); await p.evaluate(() => __schritt(1 / 30, 2)); await p.keyboard.up('KeyR');
    O.sr3c.laedt = await p.evaluate(() => window.__schuss().S.lade_w || null); await p.evaluate(() => __schritt(1 / 30, 60));
    O.sr3c.mag2 = await p.evaluate(() => { const S = window.__schuss().S; return S.munition(S.hand()).mag; }); O.sr3c.hand = await p.evaluate(() => window.__schuss().S.hand());
    console.log('SR3c Taste R:', JSON.stringify(O.sr3c)); if (!(O.sr3c.laedt || O.sr3c.mag2 > O.sr3c.mag)) f.push('SR3c R lädt nicht nach: ' + JSON.stringify(O.sr3c));
    // SR9 (Lauf 22, zweiter Prüfer Befunde 6/7/13): bei offenem Menü L kein Schuss und kein Nachladen; Maus gedrückt, Menü auf, loslassen, Menü zu → kein Weiterfeuern
    O.sr9 = await p.evaluate(() => { const M = document.getElementById('spielMenue'); if (!M) return { fehlt: 'Menü L' }; window.__sr.m9 = M; M.style.display = 'block';
      const kw = window.__kampfWelt ? window.__kampfWelt() : { z: { nachladen: 0 } }; return { s0: window.__schuss().S.z.schuesse, n0: kw.z.nachladen }; });
    if (!O.sr9.fehlt) {
      await klick(); await p.keyboard.down('KeyR'); await p.evaluate(() => __schritt(1 / 30, 2)); await p.keyboard.up('KeyR');
      Object.assign(O.sr9, await p.evaluate(o => ({ menue_schuesse: window.__schuss().S.z.schuesse - o.s0, menue_nachladen: window.__kampfWelt ? window.__kampfWelt().z.nachladen - o.n0 : 0 }), O.sr9));
      await p.evaluate(() => { window.__sr.m9.style.display = 'none'; __schritt(1 / 30, 40); });   // Takt und Nachladen abwarten
      const r = await p.evaluate(() => { const c = document.querySelector('canvas').getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2, window.__schuss().S.z.schuesse]; });
      await p.mouse.move(r[0], r[1]); await p.mouse.down();
      await p.evaluate(() => { window.__sr.m9.style.display = 'block'; }); await p.mouse.up(); await p.evaluate(() => { window.__sr.m9.style.display = 'none'; });
      O.sr9.s_vor = await p.evaluate(() => window.__schuss().S.z.schuesse); await p.evaluate(() => __schritt(1 / 30, 90));
      Object.assign(O.sr9, await p.evaluate(v => ({ gedrueckt_schuesse: v[0] - v[1], danach_schuesse: window.__schuss().S.z.schuesse - v[0], gehalten: window.__kampfWelt ? window.__kampfWelt().gehalten() : false }), [O.sr9.s_vor, r[2]]));
    }
    console.log('SR9 Sperrfälle:', JSON.stringify(O.sr9));
    if (O.sr9.fehlt || O.sr9.menue_schuesse !== 0 || O.sr9.menue_nachladen !== 0 || O.sr9.danach_schuesse !== 0 || O.sr9.gehalten) f.push('SR9 Kampf trotz offenem Menü oder Weiterfeuern: ' + JSON.stringify(O.sr9));
    // SR9b (Lauf 23, zweiter Prüfer Befund 13 Rest): Beutel, Stadtplan, Drinnen, Auto, Flug einzeln – Zustand an (gemessen), Maus links und R tun nichts
    const taste = async c => { await p.keyboard.down(c); await p.evaluate(() => __schritt(1 / 30, 2)); await p.keyboard.up(c); };
    const FAELLE = {
      beutel: { auf: async () => { await taste('Tab'); }, an: () => !!(window.__beutel && window.__beutel.offen()), zu: () => { window.__beutel && window.__beutel.zu(); } },
      stadtplan: { auf: async () => { await p.evaluate(() => window.__spielUI().karteAuf()); }, an: () => !!window.__spielUI().karteOffen(), zu: () => { window.__spielUI().karteZu(); } },
      drinnen: { auf: async () => { await p.evaluate(() => document.body.classList.add('sp-drinnen')); }, an: () => document.body.classList.contains('sp-drinnen'), zu: () => { document.body.classList.remove('sp-drinnen'); } },
      auto: { auf: async () => { await p.evaluate(() => { window.__sr.vor = { x: sp.x, z: sp.z }; autoHer(); __schritt(1 / 30, 2); if (!imAuto) { taste.KeyF = true; __schritt(1 / 30, 2); taste.KeyF = false; __schritt(1 / 30, 2); } }); },
        an: () => !!imAuto, zu: () => { if (imAuto) { imAuto.v = 0; taste.KeyF = true; __schritt(1 / 30, 2); taste.KeyF = false; } __schritt(1 / 30, 2); } },
      flug: { auf: async () => { await p.evaluate(() => sicht(3)); }, an: () => kam.modus === 3, zu: () => { sicht(1); } } };
    O.sr9b = { hand0: await p.evaluate(() => window.__schuss().S.hand()) };
    for (const [n, F] of Object.entries(FAELLE)) {
      await p.evaluate(() => { const S = window.__schuss().S, M = S.munition(S.hand()); if (M && M.mag > 1) M.mag--; __schritt(1 / 30, 15); });   // Magazin nicht voll, damit R etwas tun könnte
      await F.auf(); const an = await p.evaluate('(' + F.an.toString() + ')()');
      const v = await p.evaluate(() => { const kw = window.__kampfWelt ? window.__kampfWelt() : null; return { s0: window.__schuss().S.z.schuesse, n0: kw ? kw.z.nachladen : 0, l0: window.__schuss().S.lade_w || null }; });
      await klick(); await taste('KeyR');
      // dazu ein Klick genau auf die Bildfläche (ein echter Klick trifft bei offenem Beutel/Stadtplan dessen Fläche, nicht die Bildfläche – so prüft der Fall die Sperre der Schicht selbst)
      await p.evaluate(() => { __schritt(1 / 30, 15); for (const t of ['mousedown', 'mouseup']) cv.dispatchEvent(new MouseEvent(t, { button: 0, bubbles: true })); __schritt(1 / 30, 2); });
      const r = await p.evaluate(v => { const kw = window.__kampfWelt ? window.__kampfWelt() : null; return { schuesse: window.__schuss().S.z.schuesse - v.s0, nachladen: (kw ? kw.z.nachladen : 0) - v.n0 }; }, v);
      await p.evaluate('(' + F.zu.toString() + ')()'); const aus = await p.evaluate('!(' + F.an.toString() + ')()');
      O.sr9b[n] = Object.assign({ an, aus, hand: await p.evaluate(() => window.__schuss().S.hand()) }, r);
      await p.evaluate(() => { const S = window.__schuss().S; if (!S.hand()) S.waehle('pistole'); });   // ein Klick auf eine Zeile des Beutels rüstet aus (gewollt) – Pistole zurück in die Hand
    }
    // danach: Schulter-Sicht, Maus fangen, Maus links schießt wieder (die Sperren bleiben nicht hängen)
    await p.evaluate(() => { sicht(1); __schritt(1 / 30, 15); }); const s9 = await p.evaluate(() => window.__schuss().S.z.schuesse);
    if (!(await p.evaluate(() => document.pointerLockElement === cv))) await klick(); await p.evaluate(() => __schritt(1 / 30, 15)); await klick();
    O.sr9b.danach = await p.evaluate(s9 => window.__schuss().S.z.schuesse - s9, s9);
    O.sr9b.lage = await p.evaluate(() => { const kw = window.__kampfWelt && window.__kampfWelt(), S = window.__schuss().S; return { frei: kw ? kw.frei() : null, letzte: kw ? kw.letzte() : null, fangen: kw ? kw.z.fangen : null, gefangen: document.pointerLockElement === cv, modus: kam.modus, auto: !!imAuto, hand: S.hand(), lade: S.lade_w || null, darf: S.darf() }; });
    console.log('SR9b Sperrfälle einzeln:', JSON.stringify(O.sr9b));
    for (const n of Object.keys(FAELLE)) { const x = O.sr9b[n]; if (!x.an) f.push('SR9b ' + n + ': Zustand nicht an (nicht geprüft)'); else if (x.schuesse !== 0 || x.nachladen !== 0) f.push('SR9b ' + n + ': Kampf trotz Sperre ' + JSON.stringify(x)); if (!x.aus) f.push('SR9b ' + n + ': Zustand bleibt an'); }
    if (O.sr9b.danach !== 1) f.push('SR9b danach schießt Maus links nicht mehr: ' + O.sr9b.danach);
    if (process.env.SR_BIS === '9b') { console.log('SR_BIS=9b: Ende nach SR9b (nur Fehlersuche, kein Abnahmelauf)'); await b.close(); console.log(f.length ? 'FEHLER ' + JSON.stringify(f) : 'bis SR9b grün'); process.exit(f.length ? 1 : 0); }
    // SR4–SR7: Welt laufen lassen, Zeit messen (echte Sekunden = Spielsekunden / Tempo der Uhr).
    // Ablauf wie ein Spieler: Pistole wieder in die Hand, Welt in Schritten zu 1 echten Sekunde laufen lassen; ist eine Streife bei laufender Fahndung
    // bis 40 m heran, schießt die Figur mit der Maus noch einmal (vor den Augen der Polizei) – „kämpfen“ (10c)
    await p.evaluate(() => { const X = window.__sr, W = X.W, kr = window.__kampfreaktion(), Q = window.__polizei2() && window.__polizei2().Q; X.sc.S.waehle('pistole');
      X.L = { T: W.uhr.tempo || 30, t0: W.uhr.t, R: {}, mind: Infinity, z0: { zugriffe: Q ? Q.z.zugriffe : 0, ps: kr.R.z.polizei_schuesse }, nach: 0 }; });
    for (let sek = 0; sek < SOLL.handelt_s; sek++) {
      const st = await p.evaluate(S => { const X = window.__sr, W = X.W, P = X.P, s = W.spieler, L = X.L, R = L.R, kr = window.__kampfreaktion(), Q = window.__polizei2() && window.__polizei2().Q;
        __schritt(1 / 30, 30); const echt = (W.uhr.t - L.t0) / L.T; let nah = Infinity;
        if (!R.fahndung && P.fahndung.stufe > 0) { R.fahndung = Math.round(echt); R.quellen = [...new Set(P.meldungen.map(q => q.quelle))].join(','); }
        for (const u of P.einheiten) { const q = P.lage(u); if (!q || !['einsatz', 'sucht', 'steht', 'zugriff'].includes(u.zustand)) continue;   /* Lauf 22, Befund 14: nur Einheiten im Einsatz, keine zufällig vorbeifahrende Streife */ const d = Math.hypot(q.x - s.x, q.y - s.y); L.mind = Math.min(L.mind, d); if (P.fahndung.stufe > 0) nah = Math.min(nah, d); if (!R.polizei && d <= S.polizei_m && P.fahndung.stufe > 0) R.polizei = Math.round(echt); }
        if (!R.handelt && ((Q && Q.z.zugriffe > L.z0.zugriffe) || kr.R.z.polizei_schuesse > L.z0.ps)) R.handelt = Math.round(echt);
        return { nah, handelt: !!R.handelt, ende: !P.fahndung.stufe && !!R.fahndung }; }, SOLL);
      if (st.handelt) break;
      if (st.nah <= 40 && sek % 3 === 0) { await klick(); await p.evaluate(() => { window.__sr.L.nach++; }); }
    }
    const lauf = await p.evaluate(() => { const X = window.__sr, P = X.P, N = X.N, L = X.L, R = L.R, kr = window.__kampfreaktion(), Q = window.__polizei2() && window.__polizei2().Q;
      R.leben = (() => { const lb = window.__leben && window.__leben(); return lb && lb.L ? [Math.round(lb.L.leben), !!lb.L.krankenhaus] : null; })(); R.echt = Math.round((X.W.uhr.t - L.t0) / L.T); R.pause = typeof window.__pause === 'function' ? !!window.__pause() : null; R.anw = JSON.stringify(P.anwohner || null); R.taten = [...P.taten.values()].map(t => t.art + (t.gemeldet ? '+' : '-')).join(','); R.stufe = P.fahndung.stufe; R.punkte = P.fahndung.punkte; R.mind = Math.round(L.mind); R.nachgelegt = L.nach; R.reaktionen = N.z.reaktionen - X.n0.reaktionen; R.fliehen = (N.z.je.fliehen || 0) - (X.n0.je.fliehen || 0);
      R.pz = Object.assign({}, P.z); R.melden = N.z.melden - (X.n0.melden || 0); R.zeugen = N.z.zeugen - (X.n0.zeugen || 0);
      R.zugriffe = Q ? Q.z.zugriffe - L.z0.zugriffe : null; R.polizei_schuesse = kr.R.z.polizei_schuesse - L.z0.ps; R.tempo = L.T; return R; });
    console.log('SR4–SR7 Lauf:', JSON.stringify(lauf));
    if (!(lauf.reaktionen > 0 && lauf.fliehen > 0)) f.push('SR4 Leute reagieren nicht: ' + JSON.stringify([lauf.reaktionen, lauf.fliehen]));
    if (!lauf.fahndung || lauf.fahndung > SOLL.fahndung_s) f.push('SR5 Fahndung nicht in ' + SOLL.fahndung_s + ' s: ' + lauf.fahndung);
    else if (!lauf.quellen || lauf.quellen.split(',').some(q => !['zeuge', 'anwohner', 'polizei', 'streife'].includes(q))) f.push('SR5 Fahndung ohne Zeuge/Anwohner/Polizei als Quelle: ' + lauf.quellen);   // Lauf 22, Befund 11
    if (!lauf.polizei || lauf.polizei > SOLL.polizei_s) f.push('SR6 Polizei nicht in ' + SOLL.polizei_m + ' m binnen ' + SOLL.polizei_s + ' s (nächste ' + lauf.mind + ' m)');
    if (!lauf.handelt) f.push('SR7 Polizei handelt nicht (Zugriff oder Schuss) binnen ' + SOLL.handelt_s + ' s');
    // SR8 Abschütteln: Figur 500 m weg, auf einen Gehweg ohne Polizei in Sicht, warten
    const ab = await p.evaluate(S => { const X = window.__sr, W = X.W, P = X.P, T = W.uhr.tempo || 30, sp = window.__sp, s0 = { x: sp.x, z: sp.z }; const F = window.__schuss().F;
      let g = null; for (const q of F.gehwege) { const d = Math.hypot(q.x - s0.x, q.y - s0.z); if (d > 500 && d < 700 && P.einheiten.every(u => { const l = P.lage(u); return !l || Math.hypot(l.x - q.x, l.y - q.y) > 200; })) { g = q; break; } }
      if (!g) return { fehlt: 'kein Ort' }; sp.x = g.x; sp.z = g.y; W.spieler.x = g.x; W.spieler.y = g.y; const t0 = W.uhr.t, st0 = P.fahndung.stufe;
      for (let i = 0; i < S.ab_s * 30 && P.fahndung.stufe > 0; i++) __schritt(1 / 30, 1); return { stufe0: st0, stufe: P.fahndung.stufe, echt_s: Math.round((W.uhr.t - t0) / T) }; }, SOLL);
    console.log('SR8 Abschütteln:', JSON.stringify(ab)); if (ab.fehlt || !(ab.stufe0 > 0) || ab.stufe !== 0) f.push('SR8 nicht abgeschüttelt: ' + JSON.stringify(ab));
    // SR3b Faust (zuletzt – der Geschlagene wehrt sich und kann die Figur umhauen, das beendet die Fahndung): Waffe weg, an einen Läufer herantreten, Maus links
    O.sr3b = await p.evaluate(() => { const nk = window.__nahkampf(), sc = window.__schuss(); sc.S.waffe = null; sc.S.lade_ab && sc.S.lade_ab(); if (nk.K.waehle) nk.K.waehle('faust');
      const m = nk.stelle_hin(); window.__sr.nk = { m, t0: nk.K.z.treffer || 0, ok: m ? nk.tritt_an(m) : false }; __schritt(1 / 30, 1); return { m: !!m, ok: window.__sr.nk.ok, hand: nk.K.hand() }; });
    await klick();
    Object.assign(O.sr3b, await p.evaluate(() => { const nk = window.__nahkampf(); return { treffer: (nk.K.z.treffer || 0) - window.__sr.nk.t0 }; }));
    console.log('SR3b Maus links (Faust):', JSON.stringify(O.sr3b)); if (!(O.sr3b.treffer >= 1)) f.push('SR3b Maus links schlägt nicht: ' + JSON.stringify(O.sr3b));
  }
  console.log(f.length ? 'SPIELRUNDE-WELT: FEHLER ' + JSON.stringify(f) : 'SPIELRUNDE-WELT: ALLES GRÜN');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
