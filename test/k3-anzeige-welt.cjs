// THE BLOCK – Welttest Anzeige (HUD) und Meldungen (Strang M, Paket U2; Auftrag 2026-12-09-1119-u2; Bauzettel docs/plan/bauzettel-anzeige-mh.md Abschnitt 5).
// Vor dem Einbau geschrieben (Regel 14, LM4). Aufruf aus einem Arbeitsordner:  node --max-old-space-size=6000 /home/claude/theblock/test/k3-anzeige-welt.cjs <datei> [--gegenprobe=<art>]
//  AW0 lädt ohne Seitenfehler, Hauptmenü → Spiel (Pause-Schicht an, LM22), Spielschicht und Anzeige da; KEINE Daueranzeige: kein sichtbarer fester Kasten mit DM-Betrag oder Uhrzeit (alle Elemente der Seite gezählt)
//  AW1 Kauf am Kiosk (Aktionsschicht, Handlung kippen_kaufen) ⇒ Geld-Kasten sichtbar, Stand = Topf sp:bar, Änderung = Differenz des Topfs (vom Test gemessen)
//  AW2 Geld-Kasten nach 2 s noch da, nach 5,5 s ohne Änderung weg
//  AW3 Taste I gehalten ⇒ Portemonnaie = Topf (Betrag, schwarz); losgelassen nach > 2,5 s ⇒ weg; getippt ⇒ da, nach 3,5 s weg
//  AW4 Taste X getippt ⇒ Uhr = W.uhr (HH:MM, ±1 Spielminute); vorher und nach 3,5 s unsichtbar
//  AW5 Fahndung über den Polizei-Kern (Stufe 2) ⇒ Lampen = Stufe, Meldung „Fahndung“; Ende ⇒ weg; Schaden über den Leben-Kern ⇒ Leben = Kernwert
//  AW6 die Meldung der Handlung aus AW1 (Text des Kerns) steht in der Meldungsreihe; die alte Meldung der Spielschicht ist unsichtbar
//  AW7 nach Umbelegung im Pausenmenü (Uhr auf J, Taste J gedrückt wie der Spieler) nennt die Hilfe J, J zeigt die Uhr, Z nicht mehr
// Fassung 2 (zweiter Prüfer U2): Uhr auf Z (X ist der Schnelllauf im Motor); AW0 auch: Leiste und Handy der Spielschicht leer; AW2 misst die Zeit bis zum Ausblenden;
//  AW3 auch: I halten, Esc, in der Pause loslassen, weiter – das Portemonnaie bleibt nicht stehen
// --gegenprobe=<art> öffnet die Seite mit ?anzeigeGegenprobe=<art>; Rückgabewert 0, wenn die erwartete Prüfung rot wird.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { dauer: 'AW0', geld: 'AW1', taste: 'AW3', meldung: 'AW6' };
if (!datei) { console.log('Aufruf: node k3-anzeige-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['AW0', 'AW1', 'AW2', 'AW3', 'AW4', 'AW5', 'AW6', 'AW7'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
const hhmm = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync('anzeige-welt.txt', beleg.join('\n') + '\n');
}

(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  log('=== Welttest Anzeige (test/k3-anzeige-welt.cjs) · ' + path.basename(datei) + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  await p.goto('file://' + path.resolve(datei) + '?uhr=11&menue=1' + (GEGEN ? '&anzeigeGegenprobe=' + GEGEN : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 });
  await p.waitForTimeout(3000);
  const hm = await p.evaluate(() => { const M = window.__menue && window.__menue(); return M ? M.m.zustand : null; });
  await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  const hm2 = await p.evaluate(() => { const M = window.__menue && window.__menue(); return M ? M.m.zustand : null; });
  log('Hauptmenü: ' + hm + ' → ' + hm2);
  ok('AW0', hm === 'haupt' && hm2 === 'spiel', 'Hauptmenü/Pause-Schicht nicht an (' + hm + ' → ' + hm2 + ') – AW7 könnte nicht umbelegen');
  ok('AW0', !seite.length, 'Seitenfehler: ' + seite.join(' | '));
  const da = await p.evaluate(() => ({ spiel: typeof window.__spiel === 'function' && !!window.__spiel(), anz: !!window.__anzeige, akt: typeof window.__aktionen === 'function' && !!window.__aktionen() }));
  log('Schichten: ' + JSON.stringify(da));
  ok('AW0', da.spiel && da.akt, 'Spiel- oder Aktionsschicht fehlt');
  ok('AW0', da.anz, 'Anzeige-Schicht fehlt (window.__anzeige)');
  // Sichtbar = im Layout und nicht verdeckt durch display/visibility (getComputedStyle über alle Ahnen via offsetParent bzw. position:fixed)
  const sichtbar = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0; }, sel);
  const daueranzeige = () => p.evaluate(() => { const treffer = [];
    for (const e of document.body.querySelectorAll('*')) { if (e.children.length > 3) continue; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || !r.height || s.display === 'none' || s.visibility === 'hidden') continue;
      const t = (e.innerText || '').trim(); if (/(DM\s?\d|\d[\d.,]*\s?DM)/.test(t) || /\b\d{1,2}:\d\d\b/.test(t)) treffer.push((e.id || e.className || e.tagName) + ': ' + t.slice(0, 40)); }
    return treffer.slice(0, 8); });
  await p.waitForTimeout(2000);
  const d0 = await daueranzeige(); log('Daueranzeige (Geld/Uhr) nach dem Start: ' + JSON.stringify(d0));
  ok('AW0', d0.length === 0, 'sichtbarer Betrag oder Uhrzeit ohne Anlass: ' + d0.join(' | '));
  const leer0 = await p.evaluate(() => ['spielLeiste', 'spielHandy'].map(id => { const e = document.getElementById(id); return e ? e.textContent.trim() : ''; }));
  ok('AW0', leer0.every(t => !/DM|\d:\d/.test(t)), 'Leiste/Handy der Spielschicht tragen noch Betrag oder Uhrzeit (versteckt): ' + JSON.stringify(leer0));
  if (!da.anz || !da.akt) { await br.close(); for (const n of PRUEF.slice(1)) ok(n, false, 'Schicht fehlt'); return ende(); }

  const topf = () => p.evaluate(() => { const q = window.__geld().g.stand('sp:bar'); return { s: q.s, w: q.w, pf: q.s + q.w }; });   // Wertkopie (F81)
  const ds = sel => p.evaluate(sel => { const e = document.querySelector(sel); return e ? Object.assign({ text: e.innerText }, e.dataset) : null; }, sel);
  // ---------- AW1 Kauf am Kiosk ----------
  const sp = await p.evaluate(() => D.orte.findIndex(o => o.n === 'Test: Aktion – Kiosk'));
  if (sp >= 0) await p.evaluate(i => window.__sprung(i), sp); await p.waitForTimeout(2500);
  // Geld für den Kauf (Entwickler-Quelle des Geld-Kerns), dann warten, bis die Einblendung dafür vorbei ist
  await p.evaluate(() => window.__geld().g.schoepfe('sp:bar', 5000, 's', 'entwickler')); await p.waitForTimeout(6000);
  const g0 = await topf();
  // Meldungen mitschreiben, sobald sie in der Reihe erscheinen (ohne Grafikkarte dauert jede Abfrage Sekunden – eine 3-s-Meldung kann vor dem Lesen schon weg sein; F85)
  await p.evaluate(() => { window.__azMitschrift = []; const M = document.getElementById('azMeld'); if (M) new MutationObserver(() => { for (const e of M.querySelectorAll('.sp-kasten')) if (!window.__azMitschrift.includes(e.textContent)) window.__azMitschrift.push(e.textContent); }).observe(M, { childList: true, subtree: true, characterData: true }); });
  const r1 = await p.evaluate(() => { const A = window.__aktionen(); const q = A.alle().find(x => x.h === 'kippen_kaufen'); if (!q) return { ok: false, grund: 'kein Angebot kippen_kaufen hier' }; const e = A.tue('kippen_kaufen', null, q.ziel); return { ok: e.ok, grund: e.grund || null, text: A.A.je.get('kippen_kaufen').text }; });
  const t1k = await p.evaluate(() => performance.now()); const g1 = await topf(); await p.waitForTimeout(600);
  const k1 = await ds('#azGeld'), vis1 = await sichtbar('#azGeld');
  log('AW1 Kauf: ' + JSON.stringify(r1) + ' · Topf ' + g0.pf + ' → ' + g1.pf + ' · Kasten ' + JSON.stringify(k1) + ' sichtbar ' + vis1);
  ok('AW1', r1.ok && g1.pf !== g0.pf, 'Kauf ohne Buchung (' + JSON.stringify(r1) + ') – nichts zu messen');
  ok('AW1', vis1 && k1 && +k1.pf === g1.pf && +k1.diff === g1.pf - g0.pf, 'Geld-Kasten ≠ Topf: ' + JSON.stringify(k1) + ' Soll ' + g1.pf + ' / ' + (g1.pf - g0.pf));
  ok('AW1', k1 && k1.text.includes(dm(Math.abs(g1.pf - g0.pf))), 'Änderung nicht als Betrag zu lesen: ' + (k1 && k1.text));
  // ---------- AW6 Meldung der Handlung ----------
  const m6 = await p.evaluate(() => ({ reihe: window.__azMitschrift || [], alt: (() => { const e = document.getElementById('spielMeldung'); return e ? getComputedStyle(e).display : 'fehlt'; })() }));
  log('AW6 Meldungen: ' + JSON.stringify(m6));
  ok('AW6', r1.text && m6.reihe.some(t => t.includes(r1.text)), 'Meldung der Handlung „' + r1.text + '“ nicht in der Reihe');
  ok('AW6', m6.alt === 'none' || m6.alt === 'fehlt', 'alte Meldung der Spielschicht sichtbar (' + m6.alt + ')');
  // ---------- AW2 Ablauf: Zeit vom Kauf bis zum Ausblenden (Soll 4 s; Takt der Schicht 250 ms, ohne Grafikkarte langsamer – Spanne 3,5 bis 8 s) ----------
  const dt2 = await p.evaluate(t0 => new Promise(r => { const s = performance.now(); (function f() { const e = document.getElementById('azGeld'); if (!e || e.style.display === 'none') return r((performance.now() - t0) / 1000); if (performance.now() - s > 15000) return r(-1); setTimeout(f, 100); })(); }), t1k);
  log('AW2 Geld-Kasten ausgeblendet nach ' + dt2.toFixed(1) + ' s');
  ok('AW2', dt2 >= 3.5 && dt2 <= 8, 'Ausblenden nach ' + dt2.toFixed(1) + ' s (Soll 4 s, Spanne 3,5–8)');
  // ---------- AW3 Portemonnaie ----------
  await p.evaluate(() => window.__geld().g.schoepfe('sp:bar', 777, 'w', 'entwickler')); await p.waitForTimeout(5500);
  const g3 = await topf();
  ok('AW3', !(await sichtbar('#azBoerse')), 'Portemonnaie ohne Taste sichtbar');
  await p.keyboard.down('i'); await p.waitForTimeout(3500);
  const b3 = await ds('#azBoerse'), v3 = await sichtbar('#azBoerse');
  await p.keyboard.up('i'); await p.waitForTimeout(700); const v3b = await sichtbar('#azBoerse');
  await p.keyboard.press('i'); await p.waitForTimeout(500); const v3c = await sichtbar('#azBoerse'); await p.waitForTimeout(3300); const v3d = await sichtbar('#azBoerse');
  log('AW3 Portemonnaie: ' + JSON.stringify(b3) + ' sichtbar ' + v3 + ' · losgelassen ' + v3b + ' · getippt ' + v3c + ' → ' + v3d + ' · Topf ' + JSON.stringify(g3));
  ok('AW3', v3 && b3 && +b3.pf === g3.pf && +b3.w === g3.w, 'Portemonnaie ≠ Topf: ' + JSON.stringify(b3) + ' Soll ' + JSON.stringify(g3));
  ok('AW3', b3 && b3.text.includes(dm(g3.pf)), 'Betrag nicht zu lesen: ' + (b3 && b3.text));
  ok('AW3', v3b === false, 'nach dem Loslassen noch sichtbar');
  ok('AW3', v3c === true && v3d === false, 'getippt: ' + v3c + ' → ' + v3d + ' (Soll da, dann weg)');
  // halten, Pause, in der Pause loslassen, weiter (zweiter Prüfer U2, Befund 2)
  await p.keyboard.down('i'); await p.waitForTimeout(600); await p.keyboard.press('Escape'); await p.waitForTimeout(600); await p.keyboard.up('i'); await p.waitForTimeout(400);
  const pz3 = await p.evaluate(() => window.__menue().m.zustand); await p.keyboard.press('Escape'); await p.waitForTimeout(3500);
  const v3e = await sichtbar('#azBoerse'), z3 = await p.evaluate(() => window.__menue().m.zustand);
  log('AW3 Halten über die Pause: ' + pz3 + ' → ' + z3 + ' · Portemonnaie danach ' + v3e);
  ok('AW3', pz3 === 'pause' && z3 === 'spiel' && v3e === false, 'Portemonnaie bleibt nach Loslassen in der Pause stehen (' + pz3 + ' → ' + z3 + ', ' + v3e + ')');
  // ---------- AW4 Uhr ----------
  ok('AW4', !(await sichtbar('#azUhr')), 'Uhr ohne Taste sichtbar');
  await p.keyboard.press('z');
  const v4 = await p.waitForFunction(() => { const e = document.getElementById('azUhr'); return e && e.style.display === 'block'; }, null, { timeout: 2400, polling: 100 }).then(() => true, () => false);   /* innerhalb der 2,5 s des Tippens (F85) */
  const u4 = await ds('#azUhr'), w4 = await p.evaluate(() => window.__k3().W.uhr.t);
  await p.waitForTimeout(3300); const v4b = await sichtbar('#azUhr');
  log('AW4 Uhr: ' + JSON.stringify(u4) + ' · Welt ' + hhmm(w4) + ' · sichtbar ' + v4 + ' → ' + v4b);
  ok('AW4', v4 && u4 && (u4.zeit === hhmm(w4) || u4.zeit === hhmm(w4 - 60)), 'Uhr ≠ Welt: ' + (u4 && u4.zeit) + ' / ' + hhmm(w4));
  ok('AW4', v4b === false, 'nach 3,8 s noch sichtbar');
  // ---------- AW5 Fahndung und Leben ----------
  // Fahndung über den Weg des Kerns (Meldung einer Tat mit Schwere der Stufe 2), nicht durch Setzen des Felds; dann warten, bis die Anzeige im eigenen Takt nachzieht (F85, höchstens 8 s)
  const f5 = await p.evaluate(() => { const P = window.__polizei().P, s = window.__k3().W.spieler; P.meldung({ key: 'test-u2', art: 'test', schwere: P.R.stufen[1], t: P.jetzt(), x: s.x, y: s.y, merkmale: {} }, 'zeuge', false, null); return P.fahndung.stufe; });
  const warte = async (f, arg) => { try { await p.waitForFunction(f, arg, { timeout: 8000, polling: 200 }); return true; } catch (e) { return false; } };
  const w5 = await warte(() => { const e = document.getElementById('azFahndung'); return e && e.style.display === 'block'; });
  log('AW5 Stufe des Kerns nach der Meldung: ' + f5 + ' · Anzeige nachgezogen: ' + w5);
  const a5 = await p.evaluate(() => { const e = document.getElementById('azFahndung'); return e ? { stufe: e.dataset.stufe, an: e.querySelectorAll('.blau.an').length, kern: window.__polizei().P.fahndung.stufe, meld: [...document.querySelectorAll('#azMeld .sp-kasten')].map(x => x.innerText) } : null; });
  const v5 = await sichtbar('#azFahndung');
  log('AW5 Fahndung: ' + JSON.stringify(a5) + ' sichtbar ' + v5);
  ok('AW5', v5 && a5 && +a5.stufe === a5.kern && a5.an === a5.kern && a5.kern >= 1, 'Lampen ≠ Stufe des Kerns: ' + JSON.stringify(a5));
  ok('AW5', a5 && a5.meld.some(t => /Fahndung/.test(t)), 'keine Meldung zur Fahndung');
  await p.evaluate(() => { const P = window.__polizei().P; if (P.fahndung.stufe) P.ende(); }); await warte(() => { const e = document.getElementById('azFahndung'); return e && e.style.display === 'none'; }); await p.waitForTimeout(300);
  const v5b = await sichtbar('#azFahndung'); ok('AW5', v5b === false, 'nach dem Ende sichtbar');
  const l5 = await p.evaluate(() => { const L = window.__leben().L; const r = L.schaden(20, 'schlag'); return { r, leben: L.leben }; }); await warte(() => { const e = document.getElementById('azLeben'); return e && e.style.display === 'block'; });
  const e5 = await ds('#azLeben'), v5c = await sichtbar('#azLeben');
  log('AW5 Leben: ' + JSON.stringify(l5) + ' · Kasten ' + JSON.stringify(e5) + ' sichtbar ' + v5c);
  ok('AW5', l5.r && l5.r.ok && v5c && e5 && +e5.wert === l5.leben, 'Leben ≠ Kern: ' + JSON.stringify(e5) + ' / ' + JSON.stringify(l5));
  // ---------- AW7 Umbelegung ----------
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  const z7 = await p.evaluate(() => { const M = window.__menue(); if (!M || M.m.zustand !== 'pause') return 'keine Pause: ' + (M && M.m.zustand); M.fuehre(M.m.waehle('einst')); M.m.reiter = 'tasten'; M.fuehre(M.m.waehle('taste:KeyZ')); return M.m.zustand; });
  await p.keyboard.press('j'); await p.waitForTimeout(400);
  const e7 = await p.evaluate(() => { const M = window.__menue(); return M ? { zustand: M.m.zustand, tasten: M.einst().tasten } : null; });
  for (let i = 0; i < 4; i++) { const z = await p.evaluate(() => window.__menue().m.zustand); if (z === 'spiel') break; await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  await p.waitForTimeout(600);
  const h7 = await p.evaluate(() => ({ hilfe: (document.getElementById('azHilfe') || {}).innerText || '', zustand: window.__menue().m.zustand }));
  await p.keyboard.press('z'); await p.waitForTimeout(1500); const vx = await sichtbar('#azUhr'); await p.waitForTimeout(2500);
  await p.keyboard.press('j'); const vj = await p.waitForFunction(() => { const e = document.getElementById('azUhr'); return e && e.style.display === 'block'; }, null, { timeout: 2400, polling: 100 }).then(() => true, () => false);
  log('AW7 Umbelegung: ' + z7 + ' → ' + JSON.stringify(e7) + ' · ' + JSON.stringify(h7) + ' · Z zeigt Uhr ' + vx + ' · J zeigt Uhr ' + vj);
  ok('AW7', e7 && e7.tasten && e7.tasten.KeyZ === 'KeyJ', 'Umbelegung Z → J nicht gespeichert: ' + JSON.stringify(e7));
  ok('AW7', h7.zustand === 'spiel' && /\bJ\b Uhr/.test(h7.hilfe), 'Hilfe nennt nicht J für die Uhr: „' + h7.hilfe + '“');
  ok('AW7', vj === true && vx === false, 'J zeigt Uhr ' + vj + ', Z zeigt Uhr ' + vx + ' (Soll J ja, Z nein)');
  // Bild zum Ansehen (Uhr und Portemonnaie zugleich)
  await p.keyboard.down('j'); await p.keyboard.down('i'); await p.waitForTimeout(700); await p.screenshot({ path: 'anzeige-welt.jpg', quality: 70 }); await p.keyboard.up('j'); await p.keyboard.up('i');
  ok('AW0', !seite.length, 'Seitenfehler im Lauf: ' + seite.join(' | '));
  await br.close(); ende();
})().catch(e => { log('ABBRUCH: ' + String(e.stack || e).slice(0, 400)); ende(); });
