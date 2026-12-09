// THE BLOCK – Welttest Betragsmenü (Strang M, Paket U1b; Auftrag 2026-12-09-1019-u1b; Bauzettel docs/plan/bauzettel-betrag-mh.md).
// Vor dem Einbau geschrieben (Regel 14, LM4). Wunsch des Projektinhabers 09.12., 09:41: „simples Menü zum anpassen wäre gut“ (Beträge am Geldautomaten, sinngemäß Einzahlen, Fach, Versteck).
// Aufruf aus einem Arbeitsordner:  node --max-old-space-size=6000 /home/claude/theblock/test/k3-betrag-welt.cjs <datei> [--gegenprobe=<art>]
//  BW0 lädt ohne Seitenfehler; Aktionsschicht da; Sprungpunkt „Test: Aktion – Betrag am Geldautomaten“ vorhanden
//  BW1 Menü L am Geldautomaten (eigene Bank mit Schalter): je Geld-Handlung genau EIN Eintrag „<Text des Kerns> – Betrag wählen …“, keine festen Beträge mehr
//  BW2 Ablauf wie der Spieler: L, Eintrag wählen, Enter → Betragszeile mit Start 100 DM; W, W, D, S → 210 DM (Anzeige und Wert); Enter → Bargeld +210 DM, Konto −210 DM (eigene Bank, Gebühr aus dem Kern)
//  BW3 Grenzen: A×5, S → kleinster Betrag = Stückelung des Kerns (geld.js R.stueckelung); Q → höchstens = Tagesgrenze − heute abgehoben (aus R und Kern-Stand, vom Test gerechnet); D, W → bleibt
//  BW4 Esc in der Betragszeile → zurück zur Liste (Menü offen, keine Buchung, keine Pause); zweites Esc schließt das Menü (keine Pause)
//  BW5 Einzahlen: Start = sauberes Bargeld; S → −10 DM; Enter → Konto + genau der Betrag. Danach abheben bis zur Tagesgrenze (Q), dann noch einmal: der Kern lehnt ab, Meldung nennt [tagesgrenze], keine Buchung
//  BW6 alle sechs Geld-Handlungen (abheben, einzahlen, ins_versteck, aus_versteck, fach_einlegen, fach_heraus): wo angeboten genau eine Variante mit Betrag (Grenzen schlüssig);
//      am Versteck: ins Versteck über die Betragszeile (A → −100 DM) bucht genau den gezeigten Betrag. Nicht angebotene Fälle werden sichtbar gezählt (LM8)
//  BW7 Maus: Klick auf den Eintrag öffnet die Betragszeile, Klick „+100 DM“ erhöht, Klick „Ausführen“ bucht; mousedown im Menü erreicht keinen Horcher am Fenster (Kampfprobe, LM17)
//  BW8 fremder Automat, Konto knapp (14,00 DM): höchstens 10 DM (4 DM Gebühr, aus geld.js R gerechnet), Gebühr sichtbar, Enter → Bargeld +10, Konto −14; Konto 13,00: „nichts möglich“, Q bleibt, Enter → Kern lehnt ab [ungedeckt]
// Fassung 2 (nach dem zweiten Prüfer, 09.12.): Seite mit ?menue=1 (Hauptmenü und Pause an, Start mit Enter) – BW4 misst die Pause wirklich; Schwarzgeld beim Einzahlen; aus dem Versteck; Pfeile, Rücktaste; L führt nicht aus.
// --gegenprobe=<art> öffnet die Seite mit ?betragGegenprobe=<art>; Rückgabewert 0, wenn die erwartete Prüfung rot wird.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { fest: 'BW1', start: 'BW2', schritt: 'BW2', buchung: 'BW2', grenze: 'BW3', esc: 'BW4', grund: 'BW5', sauber: 'BW5', versteck: 'BW6', aus: 'BW6', maus: 'BW7', mausfang: 'BW7', gebuehr: 'BW8' };
if (!datei) { console.log('Aufruf: node k3-betrag-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['BW0', 'BW1', 'BW2', 'BW3', 'BW4', 'BW5', 'BW6', 'BW7', 'BW8'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync('betrag-welt.txt', beleg.join('\n') + '\n');
}
const GELD_H = ['abheben', 'einzahlen', 'ins_versteck', 'aus_versteck', 'fach_einlegen', 'fach_heraus'];

(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  log('=== Welttest Betragsmenü (test/k3-betrag-welt.cjs) · ' + path.basename(datei) + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  await p.goto('file://' + path.resolve(datei) + '?uhr=11&menue=1' + (GEGEN ? '&betragGegenprobe=' + GEGEN : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 });
  await p.waitForTimeout(3000);
  // Hauptmenü (U1): Enter = Neues Spiel; danach muss die Pause-Schicht an sein, sonst misst BW4 nichts (zweiter Prüfer, Befund 7)
  const hm = await p.evaluate(() => { const M = window.__menue && window.__menue(); return M ? M.m.zustand : null; });
  await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  const hm2 = await p.evaluate(() => { const M = window.__menue && window.__menue(); return M ? M.m.zustand : null; });
  log('Hauptmenü: ' + hm + ' → ' + hm2);
  ok('BW0', hm === 'haupt' && hm2 === 'spiel', 'Hauptmenü/Pause-Schicht nicht an (' + hm + ' → ' + hm2 + ') – BW4 könnte die Pause nicht messen');
  // ---------- BW0 ----------
  const da = await p.evaluate(() => typeof window.__aktionen === 'function' && !!window.__aktionen() && typeof window.__geld === 'function');
  ok('BW0', !seite.length, 'Seitenfehler: ' + seite.join(' | '));
  ok('BW0', da, 'Aktionsschicht oder Geld fehlt');
  if (!da) { await br.close(); for (const n of PRUEF.slice(1)) ok(n, false, 'Schicht fehlt'); return ende(); }
  const sp = await p.evaluate(() => D.orte.findIndex(o => o.n === 'Test: Aktion – Betrag am Geldautomaten'));
  ok('BW0', sp >= 0, 'Sprungpunkt „Test: Aktion – Betrag am Geldautomaten“ fehlt');

  // Ort: eigene Bank mit Schalter, dem Start am nächsten (aus den Daten des Kerns, nicht aus der Schicht); Sprung über einen eigenen Ort am Ende von D.orte
  const ort = await p.evaluate(() => { const G = window.__geld().g, s = D.orte[0];
    const A = [...G.automaten.values()].filter(a => a.eigene && a.schalter).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.z) - Math.hypot(b.x - s.x, b.y - s.z))[0];
    const V = [...G.verstecke.values()][0] || null; return { A: A && { id: A.id, x: A.x, y: A.y }, V: V && { id: V.id, x: V.x, y: V.y } }; });
  log('Geldautomat: ' + JSON.stringify(ort.A) + ' · Versteck: ' + JSON.stringify(ort.V));
  const hinXY = async (x, y) => { await p.evaluate(([x, y]) => { D.orte.push({ n: '__betrag_test', x, z: y, blick: 0 }); window.__sprung(D.orte.length - 1); D.orte.pop(); }, [x, y]); await p.waitForTimeout(2500); };
  const stand = () => p.evaluate(() => { const G = window.__geld().g, b = G.stand('sp:bar'), k = G.stand('sp:konto'); return { bs: b.s, bw: b.w, ks: k.s, ab: G.abgehoben.tag === G.welt.uhr.tag ? G.abgehoben.pf : 0 }; });   // Wertkopie (F81)
  const menue = () => p.evaluate(() => { const M = document.getElementById('spielMenue'), B = M && M.querySelector('.betrag');
    return { offen: !!(M && M.style.display === 'block'), eintraege: M ? [...M.querySelectorAll('.e')].map(e => e.textContent) : [], betrag: B ? { pf: +B.dataset.pf, text: B.textContent } : null,
      an: M && M.querySelector('.e.an') ? +M.querySelector('.e.an').dataset.i : -1, pause: !!window.__pause, meld: (() => { const a = document.getElementById('azMeld'); if (window.__anzeige && a) return [...a.querySelectorAll('.sp-kasten')].map(e => e.textContent).join(' · '); const m = document.getElementById('spielMeldung'); return m ? m.textContent : ''; })() }; });   /* seit U2: Meldungsreihe der Anzeige */
  const taste = async (k, n = 1) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await p.waitForTimeout(120); } };
  const kText = h => p.evaluate(h => window.__aktionen().A.je.get(h).text, h);   // Soll-Text aus dem Kern (LM14)
  // Eintrag im offenen Menü L ansteuern (W/S wie der Spieler) und mit Enter wählen
  const waehle = async (h) => { const t = await kText(h); let m = await menue(); const i = m.eintraege.findIndex(x => x.replace(/^\d · /, '').startsWith(t + ' – '));
    if (i < 0) return false; for (let n = 0; n < 80 && (await menue()).an !== i; n++) await taste('s'); if ((await menue()).an !== i) return false; await taste('Enter'); return true; };
  // Maus wie der Spieler: Mitte des Elements anklicken (locator.click wartet bei rund 2 Bildern je Sekunde ohne Grafikkarte auf „stabil“ und läuft ab – 09.12., gemessen)
  const mausKlick = async loc => { await loc.evaluate(e => e.scrollIntoView({ block: 'nearest' })); const b = await loc.boundingBox(); if (!b) throw new Error('nicht sichtbar'); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(200); };
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const R = await p.evaluate(() => { const r = window.__geld().g.R; return { st: r.stueckelung * 100, grenze: r.tag_grenze * 100 }; });

  if (!ort.A) { for (const n of PRUEF.slice(1)) ok(n, false, 'keine eigene Bank mit Schalter'); await br.close(); return ende(); }
  await hinXY(ort.A.x, ort.A.y);
  await p.evaluate(() => { const G = window.__geld().g; G.schoepfe('sp:konto', 3000000, 's', 'entwickler'); G.schoepfe('sp:bar', 50000, 's', 'entwickler'); });

  // ---------- BW1 ----------
  await taste('l'); let m = await menue();
  ok('BW1', m.offen, 'Menü L öffnet nicht');
  for (const h of ['abheben', 'einzahlen']) { const t = await kText(h), L = m.eintraege.map(x => x.replace(/^\d · /, '')).filter(x => x.startsWith(t + ' – '));
    log('BW1 ' + h + ': ' + JSON.stringify(L));
    ok('BW1', L.length === 1 && /Betrag wählen/.test(L[0]), h + ': erwartet genau einen Eintrag „Betrag wählen“, gefunden ' + JSON.stringify(L)); }
  ok('BW1', !m.eintraege.some(x => /Geld abheben – \d/.test(x)), 'feste Beträge noch im Menü');

  // ---------- BW2 ----------
  let s0 = await stand();
  const gew = await waehle('abheben'); m = await menue();
  ok('BW2', gew && m.betrag, 'Betragszeile öffnet nicht (gewählt ' + gew + ')');
  if (m.betrag) {
    ok('BW2', m.betrag.pf === 10000 && m.betrag.text.includes('100,00 DM'), 'Start nicht 100 DM: ' + JSON.stringify(m.betrag));
    await taste('w'); await taste('ArrowUp'); await taste('ArrowRight'); await taste('s'); await taste('d'); await taste('ArrowLeft'); m = await menue();
    log('BW2 nach W, ↑, →, S, D, ←: ' + JSON.stringify(m.betrag));
    ok('BW2', m.betrag && m.betrag.pf === 21000 && m.betrag.text.includes('210,00 DM'), 'nach W, ↑, →, S, D, ← nicht 210 DM: ' + JSON.stringify(m.betrag));
    await taste('l'); m = await menue(); const sL = await stand();
    ok('BW2', m.betrag && sL.bs === s0.bs && sL.ks === s0.ks, 'L führt in der Betragszeile aus (nur Enter soll ausführen; Befund 5)');
    await taste('Enter'); await p.waitForTimeout(300); const s1 = await stand(); m = await menue();
    log('BW2 Buchung: Bargeld ' + (s1.bs + s1.bw - s0.bs - s0.bw) + ' Pf, Konto ' + (s1.ks - s0.ks) + ' Pf, Meldung „' + m.meld + '“');
    ok('BW2', s1.bs + s1.bw - s0.bs - s0.bw === 21000 && s0.ks - s1.ks === 21000, 'Buchung nicht 210 DM: bar ' + (s1.bs + s1.bw - s0.bs - s0.bw) + ', Konto ' + (s1.ks - s0.ks));
    ok('BW2', !m.offen, 'Menü nach dem Ausführen noch offen');
  }

  // ---------- BW3, BW4 ----------
  await taste('l'); s0 = await stand();
  if (await waehle('abheben')) {
    await taste('a', 5); await taste('s'); m = await menue();
    ok('BW3', m.betrag && m.betrag.pf === R.st, 'kleinster Betrag nicht ' + R.st + ' Pf: ' + JSON.stringify(m.betrag));
    await taste('q'); m = await menue(); const soll = Math.floor(Math.min(R.grenze - s0.ab, s0.ks) / R.st) * R.st;
    log('BW3 Q: ' + JSON.stringify(m.betrag) + ', Soll ' + soll + ' (Grenze ' + R.grenze + ' − heute ' + s0.ab + ')');
    ok('BW3', m.betrag && m.betrag.pf === soll, 'höchstens nicht ' + soll + ': ' + JSON.stringify(m.betrag));
    await taste('d'); await taste('w'); m = await menue();
    ok('BW3', m.betrag && m.betrag.pf === soll, 'über höchstens hinaus: ' + JSON.stringify(m.betrag));
    await taste('Backspace'); m = await menue(); let s1 = await stand();
    ok('BW4', m.offen && !m.betrag && m.eintraege.length > 0, 'Rücktaste führt nicht zur Liste zurück: ' + JSON.stringify({ offen: m.offen, betrag: m.betrag, n: m.eintraege.length }));
    ok('BW4', !m.pause, 'Esc in der Betragszeile hält das Spiel an');
    ok('BW4', s1.bs === s0.bs && s1.bw === s0.bw && s1.ks === s0.ks, 'Esc hat gebucht');
    // noch einmal hinein, dann Esc: zurück zur Liste, keine Pause
    if (await waehle('abheben')) { await taste('Escape'); m = await menue(); ok('BW4', m.offen && !m.betrag && !m.pause, 'Esc in der Betragszeile: ' + JSON.stringify({ offen: m.offen, betrag: !!m.betrag, pause: m.pause })); }
    else ok('BW4', false, 'zweites Mal nicht wählbar');
    await taste('Escape'); m = await menue();
    ok('BW4', !m.offen && !m.pause, 'Esc in der Liste: Menü ' + (m.offen ? 'offen' : 'zu') + ', Pause ' + m.pause);
  } else { ok('BW3', false, 'Eintrag nicht wählbar'); ok('BW4', false, 'Eintrag nicht wählbar'); }

  // ---------- BW7 Maus ----------
  s0 = await stand(); await p.evaluate(() => { window.__mdFremd = 0; addEventListener('mousedown', () => { window.__mdFremd++; }, true); }); await taste('l');
  { const t = await kText('abheben'); const loc = p.locator('#spielMenue .e', { hasText: t + ' – ' }).first();
    let klick = false, fehler = ''; try { await mausKlick(loc); klick = true; } catch (e) { fehler = String(e.message).split('\n').slice(0, 6).join(' / '); }
    log('BW7 Klick auf den Eintrag: ' + (klick ? 'ok' : 'nicht möglich – ' + fehler.slice(0, 500)));
    m = await menue(); ok('BW7', klick && m.betrag, 'Klick öffnet keine Betragszeile');
    const md = await p.evaluate(() => window.__mdFremd); log('BW7 mousedown bei einem Horcher am Fenster angekommen: ' + md);
    ok('BW7', klick && md === 0, 'mousedown im Menü erreicht Horcher am Fenster (' + md + ')');
    if (m.betrag) { const v0 = m.betrag.pf; try { await mausKlick(p.locator('#spielMenue [data-b="+gross"]')); } catch (e) {}
      m = await menue(); ok('BW7', m.betrag && m.betrag.pf === v0 + 10000, 'Klick „+100 DM“: ' + v0 + ' → ' + (m.betrag && m.betrag.pf));
      const v1 = m.betrag ? m.betrag.pf : 0; try { await mausKlick(p.locator('#spielMenue [data-b="ok"]')); } catch (e) {}
      await p.waitForTimeout(300); const s1 = await stand();
      log('BW7 Klick: ' + v0 + ' → ' + v1 + ', gebucht ' + (s1.bs + s1.bw - s0.bs - s0.bw));
      ok('BW7', s1.bs + s1.bw - s0.bs - s0.bw === v1 && v1 > 0, 'Klick „Ausführen“ bucht nicht ' + v1 + ' (gebucht ' + (s1.bs + s1.bw - s0.bs - s0.bw) + ')'); }
    m = await menue(); if (m.offen) await taste('Escape'); }

  // ---------- BW5 ----------
  await p.evaluate(() => window.__geld().g.schoepfe('sp:bar', 30000, 'w', 'entwickler'));   // Schwarzgeld dabei: der Schalter nimmt nur sauberes (Befund 9)
  s0 = await stand(); await taste('l');
  if (await waehle('einzahlen')) { m = await menue();
    ok('BW5', m.betrag && m.betrag.pf === s0.bs, 'Einzahlen startet nicht mit dem sauberen Bargeld ' + s0.bs + ': ' + JSON.stringify(m.betrag));
    await taste('s'); m = await menue(); const v = m.betrag ? m.betrag.pf : -1; await taste('Enter'); await p.waitForTimeout(300); const s1 = await stand();
    log('BW5 Einzahlen ' + v + ' (bar sauber ' + s0.bs + ', schwarz ' + s0.bw + '): Konto ' + (s1.ks - s0.ks) + ', bar sauber ' + (s1.bs - s0.bs));
    ok('BW5', v === s0.bs - 1000 && s1.ks - s0.ks === v && s0.bs - s1.bs === v, 'Einzahlen bucht nicht den gezeigten Betrag ' + v);
  } else ok('BW5', false, 'Einzahlen nicht wählbar');
  for (let r = 0; r < 2; r++) { s0 = await stand(); await taste('l');
    if (!(await waehle('abheben'))) { ok('BW5', false, 'Abheben nicht wählbar (' + r + ')'); break; }
    if (r === 0) await taste('q'); m = await menue(); const v = m.betrag ? m.betrag.pf : -1;
    await taste('Enter'); await p.waitForTimeout(300); const s1 = await stand(); m = await menue();
    log('BW5 abheben ' + (r ? 'nach der Tagesgrenze' : 'bis zur Tagesgrenze') + ' (' + v + '): bar ' + (s1.bs + s1.bw - s0.bs - s0.bw) + ', Meldung „' + m.meld + '“');
    if (r === 0) ok('BW5', s1.bs + s1.bw - s0.bs - s0.bw === v && s0.ab + v === R.grenze, 'bis zur Grenze nicht gebucht: ' + v);
    else { ok('BW5', s1.bs === s0.bs && s1.bw === s0.bw && s1.ks === s0.ks, 'nach der Grenze gebucht');
      ok('BW5', m.meld.includes('[tagesgrenze]'), 'Meldung nennt den Grund des Kerns nicht: „' + m.meld + '“'); }
    m = await menue(); if (m.offen) await taste('Escape'); }

  // ---------- BW6 ----------
  const pruefe6 = async wo => p.evaluate(GH => { const S = window.__aktionen(), r = { je: {}, ueber: [] };
    for (const h of GH) { const x = S.A.je.get(h); if (!x || !S.A.ziele(x).length) { r.ueber.push(h); continue; }
      const V = S.varianten(h) || [], b = V[0] && V[0].betrag, g = b && b.grenzen ? b.grenzen() : null;
      r.je[h] = { n: V.length, b: !!b, g }; }
    return r; }, GELD_H);
  const fall6 = (wo, r) => { log('BW6 ' + wo + ': ' + JSON.stringify(r.je) + ' · nicht angeboten (übersprungen): ' + (r.ueber.join(' ') || '–'));
    for (const [h, q] of Object.entries(r.je)) ok('BW6', q.n === 1 && q.b && q.g && q.g.schritt > 0 && q.g.min <= q.g.start && q.g.start <= Math.max(q.g.min, q.g.max), wo + ' ' + h + ': ' + JSON.stringify(q)); };
  const r6a = await pruefe6('Automat'); fall6('Automat', r6a);
  ok('BW6', 'abheben' in r6a.je && 'einzahlen' in r6a.je, 'am Automaten nicht beide Geld-Handlungen geprüft');
  if (ort.V) { await hinXY(ort.V.x, ort.V.y); const r6v = await pruefe6('Versteck'); fall6('Versteck', r6v);
    ok('BW6', 'ins_versteck' in r6v.je && 'aus_versteck' in r6v.je, 'am Versteck ins/aus nicht geprüft: ' + JSON.stringify(r6v.ueber));
    s0 = await stand(); const v0 = await p.evaluate(() => { const G = window.__geld().g, V = [...G.verstecke.values()][0], T = G.stand('sp:versteck:' + V.id); return T.s + T.w; });
    await taste('l');
    if (await waehle('ins_versteck')) { m = await menue(); const st = m.betrag ? m.betrag.pf : -1; await taste('a'); m = await menue(); const v = m.betrag ? m.betrag.pf : -1;
      await taste('Enter'); await p.waitForTimeout(300); const s1 = await stand();
      const v1 = await p.evaluate(() => { const G = window.__geld().g, V = [...G.verstecke.values()][0], T = G.stand('sp:versteck:' + V.id); return T.s + T.w; });
      log('BW6 ins Versteck: Start ' + st + ' (Bargeld ' + (s0.bs + s0.bw) + '), A → ' + v + ', Versteck +' + (v1 - v0) + ', Bargeld ' + (s1.bs + s1.bw - s0.bs - s0.bw));
      ok('BW6', st === s0.bs + s0.bw && v === st - 10000 && v1 - v0 === v && s0.bs + s0.bw - s1.bs - s1.bw === v, 'ins Versteck bucht nicht den gezeigten Betrag (Start ' + st + ', gezeigt ' + v + ', gebucht ' + (v1 - v0) + ')');
    } else ok('BW6', false, 'ins Versteck nicht wählbar');
    m = await menue(); if (m.offen) await taste('Escape');
    // aus dem Versteck: Start = Inhalt (vom Kern-Topf gelesen), S → −10 DM, Enter → Bargeld + genau das (Befund 10)
    { const v0 = await p.evaluate(() => { const G = window.__geld().g, V = [...G.verstecke.values()][0], T = G.stand('sp:versteck:' + V.id); return T.s + T.w; }); s0 = await stand(); await taste('l');
      if (await waehle('aus_versteck')) { m = await menue(); const st = m.betrag ? m.betrag.pf : -1; await taste('s'); m = await menue(); const v = m.betrag ? m.betrag.pf : -1;
        await taste('Enter'); await p.waitForTimeout(300); const s1 = await stand();
        const v1 = await p.evaluate(() => { const G = window.__geld().g, V = [...G.verstecke.values()][0], T = G.stand('sp:versteck:' + V.id); return T.s + T.w; });
        log('BW6 aus dem Versteck: Inhalt ' + v0 + ', Start ' + st + ', S → ' + v + ', Versteck ' + (v1 - v0) + ', Bargeld +' + (s1.bs + s1.bw - s0.bs - s0.bw));
        ok('BW6', v0 > 0 && st === v0 && v === v0 - 1000 && v0 - v1 === v && s1.bs + s1.bw - s0.bs - s0.bw === v, 'aus dem Versteck bucht nicht den gezeigten Betrag (Inhalt ' + v0 + ', Start ' + st + ', gezeigt ' + v + ')');
      } else ok('BW6', false, 'aus dem Versteck nicht wählbar');
      m = await menue(); if (m.offen) await taste('Escape'); }
  } else log('BW6 Versteck: keins in den Daten (übersprungen)');
  // Fach: billigste Wohnung über den Kern kaufen (Vorbereitung, nicht geprüft), dann einlegen und herausnehmen über die Betragszeile
  const W5 = await p.evaluate(() => { const Im = window.__aktionen().T.Im; if (!Im) return null; const X = [...Im.wohnungen.values()].sort((a, b) => a.preis_pf - b.preis_pf)[0]; return X ? { id: X.id, x: X.x, y: X.y, pf: X.preis_pf } : null; });
  if (!W5) ok('BW6', false, 'keine Wohnung im Kern');
  else { await hinXY(W5.x + 2, W5.y);
    const kauf = await p.evaluate(pf => { const T = window.__aktionen().T; T.G.schoepfe('sp:konto', pf + 100000, 's', 'entwickler'); const r = T.Im.kaufen(T.Im.hier().id); T.G.schoepfe('sp:bar', 50000, 's', 'entwickler'); return r;   /* Bargeld nach dem Kauf: der Kauf nimmt Bargeld zuerst */ }, W5.pf);
    log('BW6 Wohnung ' + W5.id + ' gekauft: ' + JSON.stringify(kauf && { ok: kauf.ok, grund: kauf.grund }));
    const r6f = await pruefe6('Wohnung'); fall6('Wohnung', r6f);
    ok('BW6', 'fach_einlegen' in r6f.je && 'fach_heraus' in r6f.je, 'an der Wohnung Fach nicht geprüft: ' + JSON.stringify(r6f.ueber));
    const fachS = () => p.evaluate(() => { const T = window.__aktionen().T, F = T.G.stand(T.Im.fach(T.Im.hier().id)); return F ? F.s + F.w : 0; });
    for (const [h, taste1, sollStart, d] of [['fach_einlegen', 'd', () => 10000, 10000], ['fach_heraus', 's', f => f, -1000]]) {
      const f0 = await fachS(); s0 = await stand(); await taste('l');
      if (!(await waehle(h))) { ok('BW6', false, h + ' nicht wählbar'); continue; }
      m = await menue(); const st = m.betrag ? m.betrag.pf : -1; await taste(taste1); m = await menue(); const v = m.betrag ? m.betrag.pf : -1;
      await taste('Enter'); await p.waitForTimeout(300); const f1 = await fachS(), s1 = await stand(), db = s1.bs + s1.bw - s0.bs - s0.bw;
      log('BW6 ' + h + ': Start ' + st + ', nach ' + taste1.toUpperCase() + ' ' + v + ', Fach ' + (f1 - f0) + ', Bargeld ' + db);
      const ein = h === 'fach_einlegen';
      ok('BW6', st === sollStart(f0) && v === st + d && (f1 - f0) === (ein ? v : -v) && db === (ein ? -v : v), h + ' bucht nicht den gezeigten Betrag (Start ' + st + ', gezeigt ' + v + ', Fach ' + (f1 - f0) + ', bar ' + db + ')');
      m = await menue(); if (m.offen) await taste('Escape'); }
  }

  // ---------- BW8 fremder Automat, Konto knapp ----------
  const fr = await p.evaluate(() => { const G = window.__geld().g, s = D.orte[0]; const A = [...G.automaten.values()].filter(a => !a.eigene).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.z) - Math.hypot(b.x - s.x, b.y - s.z))[0];
    return A ? { id: A.id, x: A.x, y: A.y, geb: G.R.gebuehr_fremd * 100 } : null; });
  if (!fr) ok('BW8', false, 'kein fremder Automat');
  else { await hinXY(fr.x, fr.y);
    // Vorbereitung: Tagesgrenze ist aus BW5 erreicht → Zähler des Tages zurück (wie ein neuer Spieltag), Konto auf 14,00 DM
    await p.evaluate(() => { const G = window.__geld().g; G.abgehoben = { tag: -1, pf: 0 }; G.stand('sp:konto').s = 1400; });
    s0 = await stand(); await taste('l');
    if (await waehle('abheben')) { await taste('q'); m = await menue(); const geb = await p.evaluate(() => { const b = document.querySelector('#spielMenue .betrag'); return b ? +b.dataset.gebuehr : -1; });
      const soll = 1000; log('BW8 fremder Automat ' + fr.id + ', Konto 14,00: Q → ' + JSON.stringify(m.betrag) + ', Gebühr gezeigt ' + geb + ' (Soll ' + soll + ' + ' + fr.geb + ')');
      ok('BW8', m.betrag && m.betrag.pf === soll && geb === fr.geb && m.eintraege.length >= 0, 'höchstens/Gebühr am fremden Automaten: ' + JSON.stringify(m.betrag) + ', Gebühr ' + geb);
      const sichtbar = await p.evaluate(() => { const g = document.querySelector('#spielMenue .geb'); return g ? g.textContent : ''; }); ok('BW8', /Gebühr 4,00 DM/.test(sichtbar), 'Gebühr nicht sichtbar: „' + sichtbar + '“');
      await taste('Enter'); await p.waitForTimeout(300); const s1 = await stand();
      log('BW8 gebucht: Bargeld +' + (s1.bs + s1.bw - s0.bs - s0.bw) + ', Konto ' + (s1.ks - s0.ks));
      ok('BW8', s1.bs + s1.bw - s0.bs - s0.bw === soll && s0.ks - s1.ks === soll + fr.geb, 'Buchung am fremden Automaten: bar ' + (s1.bs + s1.bw - s0.bs - s0.bw) + ', Konto ' + (s1.ks - s0.ks));
    } else ok('BW8', false, 'Abheben am fremden Automaten nicht wählbar');
    m = await menue(); if (m.offen) await taste('Escape');
    // Konto 13,00 DM: nichts möglich – Q bleibt beim kleinsten Schritt, Text sagt es, Enter → Kern lehnt ab
    await p.evaluate(() => { window.__geld().g.stand('sp:konto').s = 1300; }); s0 = await stand(); await taste('l');
    if (await waehle('abheben')) { await taste('q'); m = await menue(); const txt = await p.evaluate(() => document.getElementById('spielMenue').textContent);
      log('BW8 Konto 13,00: Q → ' + JSON.stringify(m.betrag) + ' · „nichts möglich“ ' + /nichts möglich/.test(txt));
      ok('BW8', m.betrag && m.betrag.pf === R.st && /nichts möglich/.test(txt) && !/höchstens 0,00/.test(txt), 'Höchstwert 0 widersprüchlich gezeigt (Befund 1): ' + JSON.stringify(m.betrag));
      await taste('Enter'); await p.waitForTimeout(300); const s1 = await stand(); m = await menue();
      ok('BW8', s1.ks === s0.ks && s1.bs === s0.bs && m.meld.includes('[ungedeckt]'), 'Konto 13,00: gebucht oder Grund fehlt: „' + m.meld + '“');
    } else ok('BW8', false, 'Abheben (13,00) nicht wählbar');
    m = await menue(); if (m.offen) await taste('Escape'); }

  ok('BW0', !seite.length, 'Seitenfehler im Lauf: ' + seite.join(' | '));
  try { await p.screenshot({ path: 'betrag-welt' + (GEGEN ? '-' + GEGEN : '') + '.jpg', quality: 70 }); } catch (e) {}
  await br.close(); ende();
})().catch(e => { console.log('ABBRUCH ' + e.stack); for (const n of PRUEF) if (!E[n]) ok(n, false, 'Abbruch'); ende(); });
