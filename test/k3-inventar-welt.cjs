// THE BLOCK – Ladetest der Probe Inventar und Ausrüstung in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 6, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c; F20, F58, F64, F67, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C8: „INVENTAR fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; zwei Sprungpunkte „Test: Inventar – …“ in „Neu zum Testen“; am Baumarkt: kaufen (Brecheisen sichtbar, mit Tasche nicht), Beute macht langsamer;
// am Versteck: ablegen und holen, Sturmhaube auf → verdächtig, Festnahme zieht ein; Figur zu Fuß gebremst; jeder Knopf mit Wirkung (F80); Selbstprüfungen. Runden in einem Aufruf (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-inventar-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__inventar && window.__inventar())))) f.push('INVENTAR fehlt in der Seite (window.__inventar)');
    else {
      const tag0 = await p.evaluate(() => Math.floor(window.__inventar().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k])), rc = t.filter(o => o[1].startsWith('Test: Inventar – '));
      console.log('Sprungpunkte:', rc.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (rc.length !== 2 || rc.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Inventar – …“: ' + rc.length + ' statt 2 in „Neu zum Testen“');
      if (rc.length === 2) {
        await p.evaluate(i => __sprung(i), rc[0][0]); await p.waitForTimeout(800);
        const a = await p.evaluate(() => { const X = window.__inventar(), I = X.I, W = X.W, O = {};
          const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); return X.meldung(); };
          X.Q.gewahrsam = null; X.Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null;
          const tag = Math.floor(W.uhr.t / 86400); W.uhr.t = tag * 86400 + 10 * 3600;   // Tag 0 ist ein Werktag: 10 Uhr, der Baumarkt hat offen
          knopf('zum Baumarkt-Eingang'); __schritt(1 / 30, 2);
          O.geld = knopf('Entwickler: 500 DM bar dazu'); O.k1 = knopf('Brecheisen kaufen'); O.sicht1 = I.sichtbar().slice(); O.k2 = knopf('Sturmhaube kaufen'); O.k3 = knopf('Tasche kaufen'); O.sicht2 = I.sichtbar().slice(); O.plaetze = I.plaetze();
          O.t0 = I.tempo_faktor(); O.b1 = knopf('Platzhalter-Beute 10 kg'); O.b2 = knopf('Platzhalter-Beute 10 kg'); O.t1 = I.tempo_faktor(); O.kg = I.gewicht();
          // Figur zu Fuß gebremst: der Mantel der Probe um window.schritt nimmt tempo_faktor() des Kerns (der Motor selbst bleibt unverändert)
          O.mantel = false; for (let fn = window.schritt, n = 0; typeof fn === 'function' && n < 10; fn = fn.innen, n++) if (String(fn).includes('tempo_faktor')) O.mantel = true;   // Lauf 10: die Probe Ermittlung legt einen Mantel darüber (.innen)
          knopf('zum Versteck'); __schritt(1 / 30, 2); O.ab = knopf('alles hier ablegen'); const A = I.ablage_hier(); O.lager = A ? I.lager(A.id).length : -1; O.belegt0 = I.belegt();
          O.hol = knopf('alles hier holen'); O.belegt1 = I.belegt();
          O.auf = knopf('Sturmhaube auf'); __schritt(1 / 30, 3); O.verd = X.meldung();
          O.abs = knopf('Sturmhaube ab');
          X.Q.festnahme(); __schritt(1 / 30, 3); O.fest = X.meldung(); O.nach = I.getragen.length + (I.tasche ? 1 : 0);
          window.__inventarZeichne(); const zl = document.getElementById('ivzettel'); O.zettel = zl && zl.style.display === 'block' ? zl.textContent : null;
          knopf('Zettel Inventar an/aus'); O.aus = zl.style.display; knopf('Zettel Inventar an/aus'); window.__inventarZeichne(); O.an = zl.style.display;
          X.Q.gewahrsam = null; O.pr = I.pruefe(); return O; });
        console.log('Ablauf:', JSON.stringify(a));
        if (!/500 DM/.test(a.geld)) f.push('Geld-Knopf: ' + a.geld);
        if (!/Brecheisen gekauft/.test(a.k1) || !a.sicht1.includes('brecheisen')) f.push('Brecheisen: ' + a.k1 + ' sichtbar ' + a.sicht1);
        if (!/Sturmhaube gekauft/.test(a.k2) || !/Tasche gekauft/.test(a.k3) || a.sicht2.length || a.plaetze !== 8) f.push('Tasche: ' + a.k3 + ', sichtbar ' + a.sicht2 + ', Plätze ' + a.plaetze);
        if (a.t0 !== 1 || !(a.t1 < 1) || !/langsamer/.test(a.b2)) f.push('Beute: Tempo ' + a.t0 + ' → ' + a.t1 + ' (' + a.kg + ' kg)');
        if (!a.mantel) f.push('kein Mantel um window.schritt mit tempo_faktor');
        if (!/abgelegt/.test(a.ab) || !(a.lager >= 4) || a.belegt0 !== 0) f.push('ablegen: ' + a.ab + ', Lager ' + a.lager + ', getragen ' + a.belegt0);
        if (!/geholt/.test(a.hol) || a.belegt1 !== 4) f.push('holen: ' + a.hol + ', getragen ' + a.belegt1);
        if (!/Sturmhaube auf/.test(a.auf) || !/vermummt gesehen/.test(a.verd)) f.push('verdächtig: ' + a.auf + ' / ' + a.verd);
        if (!/Sturmhaube ab/.test(a.abs)) f.push('absetzen: ' + a.abs);
        if (!/Festnahme: eingezogen/.test(a.fest) || a.nach !== 0) f.push('Festnahme: ' + a.fest + ', danach ' + a.nach);
        if (!a.zettel || !a.zettel.includes('Plätze')) f.push('Zettel: ' + a.zettel); if (a.aus !== 'none' || a.an !== 'block') f.push('Zettel an/aus');
        const schlecht = Object.entries(a.pr).filter(e => e[1]); if (schlecht.length) f.push('Selbstprüfung: ' + JSON.stringify(schlecht));
      }
    }
  }
  console.log(f.length ? 'INVENTAR-WELT: FEHLER ' + JSON.stringify(f) : 'INVENTAR-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
