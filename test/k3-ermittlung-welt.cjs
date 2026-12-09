// THE BLOCK – Ladetest der Probe Ermittlung in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 10, 30.11.2026, Auftrag 2026-11-30-0637-ausbau-c; F20, F58, F64, F67, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C10: „ERMITTLUNG fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; zwei Sprungpunkte „Test: Ermittlung – …“ in „Neu zum Testen“; am Kiosk: Sturmhaube auf, Streife hierher, 3 s stehen → gemeldet, Akte, Zeichen [E] im Zettel;
// Sturmhaube ab → Kontrolle → nach 10 s Ergebnis „hinweis“ (Sturmhaube in der Tasche); Tempo der Figur zu Fuß kommt im Kern an (gehen ist nicht warten); jeder Knopf mit Wirkung (F80);
// Selbstprüfungen. Runden genau in einem Aufruf (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-ermittlung-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
const SOLL = { laden_s: 3, kontrolle_s: 10 };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__ermittlung && window.__ermittlung())))) f.push('ERMITTLUNG fehlt in der Seite (window.__ermittlung)');
    else {
      const tag0 = await p.evaluate(() => Math.floor(window.__ermittlung().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k])), rc = t.filter(o => o[1].startsWith('Test: Ermittlung – '));
      console.log('Sprungpunkte:', rc.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (rc.length !== 2 || rc.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Ermittlung – …“: ' + rc.length + ' statt 2 in „Neu zum Testen“');
      if (rc.length === 2) {
        await p.evaluate(i => __sprung(i), rc[0][0]); await p.waitForTimeout(800);
        const a = await p.evaluate(SOLL => { const X = window.__ermittlung(), E = X.E, W = X.W, O = {};
          const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); return X.meldung(); };
          X.Q.gewahrsam = null; X.Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null; __schritt(1 / 30, 2);
          O.zum = knopf('Entwickler: zum Kiosk'); __schritt(1 / 30, 2); O.s0 = [W.spieler.x, W.spieler.y];
          O.auf = knopf('Entwickler: Sturmhaube geben und aufsetzen'); O.vermummt = X.I.vermummt();
          // gehen ist nicht warten: die Figur 0,8 m/s bewegen (über den Motor), 4 s lang – keine Meldung
          const n0 = E.z.verhalten, s = window.__sp; for (let k = 0; k < 120; k++) { s.x += (k % 60 < 30 ? 0.8 : -0.8) / 30; __schritt(1 / 30, 1); } O.gehen = E.z.verhalten - n0; O.tempo = W.spieler.tempo;
          O.streife = knopf('Entwickler: Streife hierher'); const u = X.P.einheiten.find(x => x.id === X.hier());
          for (let k = 0; k < SOLL.laden_s * 30 + 6; k++) { X.halte(); __schritt(1 / 30, 1); } O.gemeldet = E.z.verhalten - n0; __schritt(1 / 30, 3); O.akte = !!E.akte;
          window.__ermittlungZeichne(); const zl = document.getElementById('erzettel'); O.zettel = zl && zl.style.display === 'block' ? zl.textContent : null;
          O.ab = knopf('Entwickler: Sturmhaube ab'); let k = 0; while (!E.kontrolle && k < 30 * 30) { __schritt(1 / 30, 1); k++; } O.kontrolle = !!E.kontrolle; O.kontrolle_s = k / 30;
          __schritt(1 / 30, SOLL.kontrolle_s * 30 + 4); O.nach = X.meldung(); O.kontrolliert = !!(E.akte && E.akte.kontrolliert); O.u = u ? u.zustand : null;
          O.pistole = knopf('Entwickler: Pistole in die Hand'); O.hand = X.S.hand(); __schritt(1 / 30, 3); O.pistole_meldung = E.z.verhalten;
          O.weg = knopf('Entwickler: Akte schließen'); O.akte_weg = !E.akte;
          knopf('Zettel Ermittlung an/aus'); O.aus = zl.style.display; knopf('Zettel Ermittlung an/aus'); window.__ermittlungZeichne(); O.an = zl.style.display;
          O.wurf = !!E.Wf;   // Verknüpfung wie die Prüfung (F58, LC18): auch die Wurfwaffen
          O.pr = Object.assign({}, E.pruefe(), X.Q.pruefe()); return O; }, SOLL);
        console.log('Kiosk:', JSON.stringify(a));
        if (!/Kiosk/.test(a.zum)) f.push('zum Kiosk: ' + a.zum); if (!a.vermummt) f.push('Sturmhaube: ' + a.auf);
        if (a.gehen !== 0 || !(a.tempo > 0.5)) f.push('gehen: ' + a.gehen + ' Meldungen, Tempo im Kern ' + a.tempo);
        if (!a.gemeldet || !a.akte) f.push('stehen 3 s mit Streife: gemeldet ' + a.gemeldet + ', Akte ' + a.akte + ' (' + a.streife + ')');
        if (!a.zettel || !a.zettel.includes('[E]')) f.push('Zettel ohne [E]: ' + a.zettel); if (a.zettel && !/vermummt/.test(a.zettel)) f.push('Beschreibung ohne vermummt (Inventar ohne Polizei I verknüpft?): ' + a.zettel);
        if (!a.kontrolle) f.push('keine Kontrolle nach Sturmhaube ab'); else if (!/Hinweis/.test(a.nach) || !a.kontrolliert) f.push('nach der Kontrolle: ' + a.nach + ', kontrolliert ' + a.kontrolliert);
        if (a.hand !== 'pistole' || !(a.pistole_meldung > a.gemeldet)) f.push('Pistole in der Hand: ' + a.pistole + ' / ' + a.hand + ' / ' + a.pistole_meldung);
        if (!a.wurf) f.push('Ermittlung ohne Wurfwaffen verknüpft (anders als die Prüfung, F58)');
        if (!a.akte_weg) f.push('Akte schließen: ' + a.weg); if (a.aus !== 'none' || a.an !== 'block') f.push('Zettel an/aus');
        const schlecht = Object.entries(a.pr).filter(e => e[1]); if (schlecht.length) f.push('Zähler: ' + JSON.stringify(schlecht));
      }
    }
  }
  console.log(f.length ? 'ERMITTLUNG-WELT: FEHLER ' + JSON.stringify(f) : 'ERMITTLUNG-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
