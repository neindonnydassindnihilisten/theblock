// THE BLOCK – Ladetest der Probe Gesamtwelt / Messwerte in der Spieldatei (Paket 10a; Gamedesign-Lauf 13, 26.11.2026, Auftrag 2026-11-26-2121-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern in der Seite = src/k3/gesamt.js (Text); Messen hängt an allen Kernen der Seite; Probelauf der Seite = Node auf den Daten der Seite;
// Sprungpunkte „Test: Gesamt – …“ in „Neu zum Testen“; Markt: Messwerte über die Spielschleife (__schritt), Zettel sichtbar, nichts verworfen;
// Bus mit Fahndung: in der Seite keine Festnahme, solange der Bus fährt (Befund F76, Verknüpfung in polizei2_probe.js). Gegenprobe: Hauptspieldatei „Gesamt fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-gesamt-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/gesamt.js'), 'utf8');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=14');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!fs.readFileSync(datei, 'utf8').includes(KERN)) f.push('Kern in der Seite ≠ src/k3/gesamt.js');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__gesamt && window.__gesamt())))) f.push('Gesamt fehlt in der Seite (window.__gesamt)');
    else {
      const teile = await p.evaluate(() => { const T = window.__gesamt().T; return ['W', 'V', 'B', 'F', 'G', 'Wi', 'Be', 'Lw', 'N', 'N2', 'P', 'Q', 'O', 'MB', 'TX', 'S', 'MT'].filter(k => !T[k]); });
      if (teile.length) f.push('Messen ohne Teile: ' + teile.join(', '));
      const letzt = await p.evaluate(() => { const s = window.__gesamt().W.systeme; return s[s.length - 1].name; }); if (letzt !== 'messen') f.push('Messen nicht zuletzt (' + letzt + ')');
      // Probelauf: Seite = Node auf den Daten der Seite
      // Daten der Seite: das Objekt D aus der Datei selbst (dieselben Bytes, die die Seite lädt), nur die Schlüssel k3… wie im Probelauf der Seite
      const DS = (() => { const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
        for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } return '{}'; })();
      const D0 = JSON.parse(DS), D3 = {}; for (const x of Object.keys(D0)) if (x.startsWith('k3')) D3[x] = D0[x];
      const l = n => require(path.join(ROOT, 'src/k3', n + '.js'));
      const M = { K3: l('fundament'), G3: l('geld'), W3: l('wirtschaft'), LW: l('lieferwagen'), B3: l('betriebe'), V3: l('verkehr'), FU: l('fuss'), L3: l('leute'), N3: l('npc'), M2: l('npc2'), P3: l('polizei'), P2: l('polizei2'), OE: l('oepnv'), MF: l('mitfahren'), TX: l('taxi'), SB: l('strassenbahn') };
      const pr = await p.evaluate(() => window.__gesamt().probe()), pn = l('gesamt').probelauf(M, D3);
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node (Daten der Seite):', JSON.stringify(pn));
      if (pr.summe !== pn.summe || pr.runden !== pn.runden || pr.ereignisse !== pn.ereignisse) f.push('Probelauf Seite ≠ Node');
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Gesamt')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 5 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Gesamt – …“ fehlen');
      const knopf = (txt) => p.evaluate((txt) => { const e = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(txt)); if (!e) return 'Knopf fehlt: ' + txt; e.click(); return 'ok'; }, txt);
      for (const [i, name] of t) {
        await p.evaluate((i) => { __sprung(i); __k3().W.uhr.stelle(14, 0); __schritt(0.05, 6); }, i);
        if (/Markt \(alles/.test(name)) {
          const r0 = await p.evaluate(() => window.__gesamt().mess.bericht().runden);
          if (!(await p.evaluate(() => window.__gesamt().an()))) { const k = await knopf('Messwerte zeigen'); if (k !== 'ok') f.push(k); }
          await p.evaluate(() => { for (let k = 0; k < 30 * 60; k++) __schritt(1 / 30, 1); window.__gesamt().zeichne(); });
          const r = await p.evaluate(() => { const b = window.__gesamt().mess.bericht(), z = document.getElementById('gszettel'); return { runden: b.runden, verworfen: b.ereignisse.verworfen, ev: Object.values(b.ereignisse.je_art).reduce((s, v) => s + v, 0), ms: b.ms.summe, warten: b.warten, geld: b.geld && b.geld.summe, zettel: z && z.style.display !== 'none' && /Messwerte/.test(z.innerHTML) }; });
          console.log(name + ':', JSON.stringify(r)); await p.waitForTimeout(600); await p.screenshot({ path: 'gesamt_messwerte.png' });
          if (r.runden - r0 < 30 * 58) f.push(name + ': Messen zählte nur ' + (r.runden - r0) + ' Runden'); if (r.verworfen) f.push(name + ': ' + r.verworfen + ' Ereignisse verworfen'); if (!r.zettel) f.push(name + ': Zettel nicht sichtbar'); if (!(r.ms > 0)) f.push(name + ': keine Rechenzeit'); if (!(r.geld > 0)) f.push(name + ': kein Geld gemessen');
        } else if (/Bus mit Fahndung/.test(name)) {
          const r = await p.evaluate(() => { const G = window.__gesamt(), T = G.T, W = T.W, s = W.spieler, h = T.O.halt_bei(s.x, s.y, 12); if (!h) return { fehler: 'kein Halt' };
            T.O.hierher(h.id); let bus = null; for (let k = 0; k < 30 * 200 && !bus; k++) { __schritt(1 / 30, 1); bus = T.V.autos.find(a => a.typ === 'bus' && Math.abs(a.v) < 0.3 && Math.hypot(T.V.koerper(a).x - h.x, T.V.koerper(a).y - h.y) < 9); }
            if (!bus) return { fehler: 'kein Bus kam' };
            __sp.x = h.sx; __sp.z = h.sy; __schritt(1 / 30, 2); const e = T.MB.einsteigen('schein'); if (!e.ok) return { fehler: 'einsteigen: ' + e.grund };
            const Tt = T.P.tat({ nr: 'ladetest', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1);
            let fahrend = 0, neben = 0, fest = 0; const z0 = T.Q.z.festnahmen;
            for (let k = 0; k < 30 * 150; k++) { const f_ = T.MB.fahrt; if (!f_) break; const a = f_.bus.a; __schritt(1 / 30, 1);
              if (T.Q.z.festnahmen > z0) { fest = 1; if (a && Math.abs(a.v) >= 1) fahrend++; break; }
              if (a && Math.abs(a.v) >= 1) { const u = T.P.einheiten.find(x => x.art === 'streife'), q = T.P.nahe_punkte(W.spieler.x, W.spieler.y, 8).sort((p1, p2) => Math.hypot(p1.x - W.spieler.x, p1.y - W.spieler.y) - Math.hypot(p2.x - W.spieler.x, p2.y - W.spieler.y))[0]; if (u && q) { T.P.stelle(u, q.r, q.d, { halt: true }); neben++; } } }
            return { stufe: T.P.fahndung.stufe, neben, fest, fahrend }; });
          console.log(name + ':', JSON.stringify(r));
          if (r.fehler) f.push(name + ': ' + r.fehler); else { if (r.fahrend) f.push(name + ': Festnahme im fahrenden Bus'); if (r.neben < 90) f.push(name + ': Fall leer (Streife nur ' + r.neben + ' Runden neben dem fahrenden Bus)'); }
        } else if (/Endhalt Linie 1/.test(name)) {
          // Lauf 15: Endhalt der Linie 1 mit Wende (Puffer); „Nächster Bus hierher“ muss dort einen Bus liefern
          const r = await p.evaluate(() => { const T = window.__gesamt().T, s = T.W.spieler, h = T.O.halt_bei(s.x, s.y, 12); const b = h && T.O.hierher(h.id); return { halt: h && h.id, ende: !!(h && h.ende), linie: h && h.L.id, bus: b && b.id }; });
          console.log(name + ':', JSON.stringify(r)); if (!r.ende || r.linie !== 'L1' || r.halt === 'L1-H01') f.push(name + ': nicht am Endhalt (Wende) der Linie 1'); if (!r.bus) f.push(name + ': „hierher“ liefert keinen Bus');
        } else if (/wechselt beim Einsetzen die Spur/.test(name)) {
          // Lauf 17: neben einem Stück der Linie 1, dessen nächster Bogen aus der anderen Spur geht (Lücke 3.9); der Kern hat die Hilfe zielspur
          const r = await p.evaluate(() => { const T = window.__gesamt().T, O = T.O, V = T.V, s = T.W.spieler; let best = null;
            for (const Lk of O.linien) for (let i = 0; i < Lk.st.length; i++) for (const q of Lk.st[i]) { if (q[0][0] !== 'S') continue; const w = O.weg_ab(Lk, i, q), z = w.length ? O.zielspur({ seg: q[0], d: (q[1] + q[2]) / 2 }, w) : null; if (!z || z.seg === q[0]) continue;
              const m = O.lage_auf(V.seg.get(q[0]).L, (q[1] + q[2]) / 2), d = Math.hypot(m.x - s.x, m.y - s.y); if (!best || d < best.d) best = { d, seg: q[0], ziel: z.seg }; }
            return { hilfe: typeof O.zielspur === 'function', naechstes: best }; });
          console.log(name + ':', JSON.stringify(r)); if (!r.hilfe) f.push(name + ': Kern ohne zielspur (alte Spieldatei)'); if (!r.naechstes || r.naechstes.d > 15) f.push(name + ': kein Stück mit Spurwechsel bis 15 m');
        } else {
          const r = await p.evaluate(() => { const T = window.__gesamt().T, s = T.W.spieler, h = T.S.halt_bei(s.x, s.y, 12); return { halt: h && h.id }; }); console.log(name + ':', JSON.stringify(r)); if (r.halt !== 'T1-H01') f.push(name + ': nicht am Halt T1-H01');
        }
      }
    }
  }
  // Gegenprobe: in der Hauptspieldatei fehlt die Gesamtwelt
  if (!process.argv[2]) { const h = path.join(ROOT, 'dist/der-block-karte3.html'); if (fs.existsSync(h) && fs.readFileSync(h, 'utf8').includes('Gesamt3')) f.push('Hauptspieldatei enthält die Gesamtwelt'); else console.log('Gegenprobe: Hauptspieldatei ohne Gesamtwelt (Gesamt fehlt) – richtig'); }
  await b.close();
  console.log(f.length ? 'GESAMT-WELT: FEHLER\n  ' + f.join('\n  ') : 'GESAMT-WELT: ok'); process.exit(f.length ? 1 : 0);
})();
