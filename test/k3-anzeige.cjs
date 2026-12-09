// THE BLOCK – Prüfung des Anzeige-Kerns src/k3/anzeige.js (Strang M, Paket U2; Auftrag 2026-12-09-1119-u2; Bauzettel docs/plan/bauzettel-anzeige-mh.md Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/anzeige-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-anzeige.cjs [--ohne-welt]   (ANZEIGE_KERN=<datei> prüft eine verfälschte Fassung, test/k3-anzeige-mutationen.cjs)
// AZ1 Geld bei Änderung · AZ2 Portemonnaie · AZ3 Uhr · AZ4 Fahndung · AZ5 Leben · AZ6 Waffe · AZ7 Meldungen · AZ8 rein · AZ9 echte Welt (D der Hauptfassung)
// Das Soll steht hier im Test (Bauzettel Abschnitt 4), nicht aus dem Kern abgeschrieben (LM10).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.ANZEIGE_KERN || path.join(ROOT, 'src/k3/anzeige.js');
const OHNE_WELT = process.argv.includes('--ohne-welt');
const PRUEF = ['AZ1', 'AZ2', 'AZ3', 'AZ4', 'AZ5', 'AZ6', 'AZ7', 'AZ8', 'AZ9'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + e.message.slice(0, 200)); } };

// ---------- Soll (Bauzettel Abschnitt 4) ----------
const GELD_S = 4, BLICK_S = 2.5, LEBEN_S = 4, WAFFE_S = 4, MELD_MAX = 3, MELD_S = 4, MELD_MAX_S = 12;
const zust = (o = {}) => Object.assign({ bar: { s: 10000, w: 0 }, fahndung: 0, leben: 100, leben_max: 100, waffe: { art: 'faust', name: 'faust', mag: null, vorrat: null }, uhr_t: 8 * 3600, wochentag: 0, auto: null, lage: [] }, o);
const hhmm = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');

let Z = null;
try { Z = require(KERN); if (!Z || !Z.Anzeige || !Z.lies) throw new Error('keine Anzeige im Modul'); } catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + e.message.slice(0, 120)); }

if (Z) {
  const neu = () => new Z.Anzeige({});
  // ---------- AZ1 Geld nur bei Änderung ----------
  versuch('AZ1', () => {
    const a = neu(); let b = a.schritt(0, zust());
    ok('AZ1', b.geld === null, 'Geld beim Start sichtbar (Daueranzeige): ' + JSON.stringify(b.geld));
    b = a.schritt(10, zust()); ok('AZ1', b.geld === null, 'Geld ohne Änderung sichtbar');
    b = a.schritt(11, zust({ bar: { s: 10000, w: 2550 } }));
    ok('AZ1', b.geld && b.geld.stand_pf === 12550 && b.geld.diff_pf === 2550, 'Einblendung nach +25,50 DM: ' + JSON.stringify(b.geld));
    b = a.schritt(12, zust({ bar: { s: 9000, w: 2550 } }));
    ok('AZ1', b.geld && b.geld.stand_pf === 11550 && b.geld.diff_pf === 1550, 'Summe zweier Änderungen (+25,50 −10,00): ' + JSON.stringify(b.geld));
    b = a.schritt(12 + GELD_S - 0.1, zust({ bar: { s: 9000, w: 2550 } })); ok('AZ1', !!b.geld, 'vor Ablauf (' + GELD_S + ' s nach der letzten Änderung) schon aus');
    b = a.schritt(12 + GELD_S + 0.1, zust({ bar: { s: 9000, w: 2550 } })); ok('AZ1', b.geld === null, 'nach ' + GELD_S + ' s noch sichtbar');
    b = a.schritt(30, zust({ bar: { s: 8000, w: 2550 } })); ok('AZ1', b.geld && b.geld.diff_pf === -1000, 'neue Einblendung zählt neu: ' + JSON.stringify(b.geld));
    // nur Umbuchung sauber↔schwarz bei gleicher Summe: Bargeld gleich ⇒ keine Einblendung (es wird der Betrag gezeigt)
    const c = neu(); c.schritt(0, zust({ bar: { s: 100, w: 0 } })); b = c.schritt(1, zust({ bar: { s: 0, w: 100 } })); ok('AZ1', b.geld === null, 'Einblendung ohne Änderung des Betrags');
    // kein Bargeld-Topf ⇒ nichts, kein Absturz
    const d = neu(); b = d.schritt(0, zust({ bar: null })); ok('AZ1', b.geld === null, 'ohne Topf sichtbar');
    log('AZ1 Geld: aus beim Start, +25,50 → Einblendung, Summe −10,00, aus nach ' + GELD_S + ' s');
  });
  // ---------- AZ2 Portemonnaie ----------
  versuch('AZ2', () => {
    const a = neu(), s = zust({ bar: { s: 4000, w: 1234 } }); a.schritt(0, s);
    let b = a.schritt(1, s); ok('AZ2', b.portemonnaie === null, 'Portemonnaie ohne Blick sichtbar');
    a.blick('geld', 2, true); b = a.schritt(2, s);
    ok('AZ2', b.portemonnaie && b.portemonnaie.bar_pf === 5234 && b.portemonnaie.s === 4000 && b.portemonnaie.w === 1234, 'Portemonnaie ≠ Topf: ' + JSON.stringify(b.portemonnaie));
    b = a.schritt(10, s); ok('AZ2', !!b.portemonnaie, 'gehalten (8 s) nicht mehr sichtbar');
    a.blick('geld', 10, false); b = a.schritt(10.1, s); ok('AZ2', b.portemonnaie === null, 'nach dem Loslassen (länger als ' + BLICK_S + ' s gehalten) noch sichtbar');
    a.blick('geld', 20, true); a.blick('geld', 20.1, false);
    b = a.schritt(20 + BLICK_S - 0.1, s); ok('AZ2', !!b.portemonnaie, 'getippt: vor ' + BLICK_S + ' s schon aus');
    b = a.schritt(20 + BLICK_S + 0.1, s); ok('AZ2', b.portemonnaie === null, 'getippt: nach ' + BLICK_S + ' s noch sichtbar');
    ok('AZ2', b.geld === null && b.uhr === null, 'Blick ins Portemonnaie zeigt Geld-Einblendung oder Uhr');
    log('AZ2 Portemonnaie: Blick zeigt 52,34 DM (40,00 sauber, 12,34 schwarz), gehalten und getippt');
  });
  // ---------- AZ3 Uhr ----------
  versuch('AZ3', () => {
    const a = neu(); const t = 2 * 86400 + 23 * 3600 + 7 * 60 + 30, s = zust({ uhr_t: t, wochentag: 2 }); a.schritt(0, s);
    let b = a.schritt(1, s); ok('AZ3', b.uhr === null, 'Uhr ohne Blick sichtbar (Daueranzeige)');
    a.blick('uhr', 2, true); b = a.schritt(2, s);
    ok('AZ3', b.uhr && b.uhr.text === hhmm(t) && b.uhr.tag === 2, 'Uhr ≠ Welt: ' + JSON.stringify(b.uhr) + ' Soll ' + hhmm(t));
    ok('AZ3', b.portemonnaie === null, 'Blick auf die Uhr zeigt das Portemonnaie');
    a.blick('uhr', 2.2, false); b = a.schritt(2 + BLICK_S - 0.1, zust({ uhr_t: t + 60, wochentag: 2 }));
    ok('AZ3', b.uhr && b.uhr.text === hhmm(t + 60), 'Uhr läuft im Blick nicht mit: ' + JSON.stringify(b.uhr));
    b = a.schritt(2 + BLICK_S + 0.1, s); ok('AZ3', b.uhr === null, 'getippt: nach ' + BLICK_S + ' s noch sichtbar');
    const m = neu(); m.schritt(0, zust({ uhr_t: 86400 * 9 + 5 * 60, wochentag: 2 })); m.blick('uhr', 0, true); b = m.schritt(0, zust({ uhr_t: 86400 * 9 + 5 * 60, wochentag: 2 }));
    ok('AZ3', b.uhr && b.uhr.text === '00:05', 'Mitternacht/Tag 9: ' + JSON.stringify(b.uhr));
    log('AZ3 Uhr: nur beim Blick, ' + hhmm(t) + ' Mi');
  });
  // ---------- AZ4 Fahndung ----------
  versuch('AZ4', () => {
    const a = neu(); let b = a.schritt(0, zust()); ok('AZ4', b.fahndung === null, 'Fahndung ohne Fahndung sichtbar');
    const m0 = b.meldungen.length;
    b = a.schritt(1, zust({ fahndung: 1 })); ok('AZ4', b.fahndung && b.fahndung.stufe === 1 && b.fahndung.max === 3, 'Stufe 1: ' + JSON.stringify(b.fahndung));
    ok('AZ4', b.meldungen.length === m0 + 1, 'keine Meldung bei Stufe 1');
    b = a.schritt(2, zust({ fahndung: 3 })); ok('AZ4', b.fahndung && b.fahndung.stufe === 3, 'Stufe 3: ' + JSON.stringify(b.fahndung));
    ok('AZ4', b.meldungen.length === m0 + 2, 'keine Meldung bei Erhöhung auf 3');
    b = a.schritt(3, zust({ fahndung: 2 })); ok('AZ4', b.fahndung && b.fahndung.stufe === 2 && b.meldungen.length === m0 + 2, 'Senkung falsch oder mit Meldung');
    b = a.schritt(4, zust({ fahndung: 0 })); ok('AZ4', b.fahndung === null, 'nach dem Ende sichtbar');
    ok('AZ4', b.meldungen.length === m0 + 3, 'keine Meldung beim Ende');
    const c = neu(); b = c.schritt(0, zust({ fahndung: 2 })); ok('AZ4', b.fahndung && b.fahndung.stufe === 2, 'Fahndung beim ersten Schritt nicht sichtbar'); ok('AZ4', b.meldungen.length === 0, 'Meldung beim ersten Schritt (Ausgangsstand, z. B. nach dem Laden)');
    log('AZ4 Fahndung: 0 → 1 → 3 → 2 → 0, Meldungen bei Erhöhung und Ende');
  });
  // ---------- AZ5 Leben ----------
  versuch('AZ5', () => {
    const a = neu(); let b = a.schritt(0, zust()); ok('AZ5', b.leben === null, 'Leben bei vollem Leben sichtbar');
    b = a.schritt(1, zust({ leben: 63 })); ok('AZ5', b.leben && b.leben.wert === 63 && b.leben.max === 100, 'Leben 63: ' + JSON.stringify(b.leben));
    b = a.schritt(100, zust({ leben: 63 })); ok('AZ5', !!b.leben, 'verletzt, aber nach 99 s aus');
    b = a.schritt(101, zust({ leben: 100 })); ok('AZ5', b.leben && b.leben.wert === 100, 'Heilung auf voll nicht eingeblendet');
    b = a.schritt(101 + LEBEN_S + 0.1, zust({ leben: 100 })); ok('AZ5', b.leben === null, 'voll, nach ' + LEBEN_S + ' s noch sichtbar');
    const c = neu(); c.schritt(0, zust({ leben: 150, leben_max: 150 })); b = c.schritt(1, zust({ leben: 149, leben_max: 150 })); ok('AZ5', b.leben && b.leben.max === 150 && b.leben.wert === 149, 'Höchstwert aus dem Kern nicht genommen');
    log('AZ5 Leben: aus bei 100, 63 sichtbar, Heilung 4 s');
  });
  // ---------- AZ6 Waffe ----------
  versuch('AZ6', () => {
    const a = neu(); let b = a.schritt(0, zust()); ok('AZ6', b.waffe === null, 'Fäuste ohne Wechsel sichtbar');
    const pist = { art: 'schuss', name: 'pistole', mag: 7, vorrat: 21 };
    b = a.schritt(1, zust({ waffe: pist })); ok('AZ6', b.waffe && b.waffe.name === 'pistole' && b.waffe.mag === 7 && b.waffe.vorrat === 21, 'Waffe: ' + JSON.stringify(b.waffe));
    b = a.schritt(60, zust({ waffe: Object.assign({}, pist, { mag: 6 }) })); ok('AZ6', b.waffe && b.waffe.mag === 6, 'Waffe in der Hand nach 59 s aus oder alte Munition');
    b = a.schritt(61, zust()); ok('AZ6', b.waffe && b.waffe.name === 'faust', 'Wechsel auf Faust nicht eingeblendet');
    b = a.schritt(61 + WAFFE_S + 0.1, zust()); ok('AZ6', b.waffe === null, 'Faust nach ' + WAFFE_S + ' s noch sichtbar');
    b = a.schritt(70, zust({ waffe: { art: 'nah', name: 'schlagstock', mag: null, vorrat: null } })); ok('AZ6', b.waffe && b.waffe.name === 'schlagstock', 'Nahkampfwaffe nicht sichtbar');
    log('AZ6 Waffe: Faust aus, Pistole 7/21, Wechsel 4 s');
  });
  // ---------- AZ7 Meldungen ----------
  versuch('AZ7', () => {
    const a = neu(), s = zust(); a.schritt(0, s);
    a.melde(1, 'eins'); a.melde(1.1, 'zwei'); a.melde(1.2, 'drei');
    let b = a.schritt(1.3, s); ok('AZ7', b.meldungen.map(m => m.text).join(',') === 'eins,zwei,drei', 'Reihe: ' + JSON.stringify(b.meldungen));
    a.melde(1.4, 'vier'); b = a.schritt(1.5, s); ok('AZ7', b.meldungen.length === MELD_MAX && b.meldungen.map(m => m.text).join(',') === 'zwei,drei,vier', 'vierte verdrängt nicht die älteste: ' + JSON.stringify(b.meldungen));
    a.melde(3, 'drei'); b = a.schritt(3, s); const d = b.meldungen.find(m => m.text === 'drei');
    ok('AZ7', b.meldungen.length === 3 && d && d.n === 2, 'gleicher Text nicht zusammengefasst (×2): ' + JSON.stringify(b.meldungen));
    b = a.schritt(1.1 + MELD_S + 0.1, s); ok('AZ7', !b.meldungen.some(m => m.text === 'zwei'), '„zwei“ nach ' + MELD_S + ' s noch da');
    ok('AZ7', b.meldungen.some(m => m.text === 'drei'), 'zusammengefasste Meldung nicht verlängert');
    a.melde(10, 'lang', 60); b = a.schritt(10 + MELD_MAX_S - 0.1, s); ok('AZ7', b.meldungen.some(m => m.text === 'lang'), 'Dauer des Rufers nicht genommen');
    b = a.schritt(10 + MELD_MAX_S + 0.1, s); ok('AZ7', !b.meldungen.some(m => m.text === 'lang'), 'länger als ' + MELD_MAX_S + ' s');
    a.melde(30, ''); a.melde(30, null); b = a.schritt(30, s); ok('AZ7', !b.meldungen.some(m => !m.text), 'leere Meldung angenommen');
    log('AZ7 Meldungen: 3 zugleich, älteste fällt, ×2, Verfall ' + MELD_S + ' s, höchstens ' + MELD_MAX_S + ' s');
  });
  // ---------- AZ8 rein: gleiche Eingabe ⇒ gleiches Bild; Zustand als JSON ----------
  versuch('AZ8', () => {
    const lauf = (mit) => { const a = neu(); const out = []; for (let i = 0; i < 40; i++) { const t = i * 0.5; if (i === 5) a.melde(t, 'x'); if (i === 7) a.blick('uhr', t, true); if (i === 9) a.blick('uhr', t, false);
      if (mit && i === 20) { const j = JSON.stringify(a.lies_zustand()); const b2 = neu(); b2.setze_zustand(JSON.parse(j)); out.push(JSON.stringify(b2.schritt(t, zust({ bar: { s: 10000 + (i % 7) * 100, w: 0 }, fahndung: i > 25 ? 1 : 0, uhr_t: 30000 + i * 60 })))); continue; }
      out.push(JSON.stringify(a.schritt(t, zust({ bar: { s: 10000 + (i % 7) * 100, w: 0 }, fahndung: i > 25 ? 1 : 0, uhr_t: 30000 + i * 60 })))); } return out; };
    const x = lauf(false), y = lauf(false); ok('AZ8', JSON.stringify(x) === JSON.stringify(y), 'zwei Kerne, gleiche Eingabe, anderes Bild');
    const z = lauf(true); ok('AZ8', z[20] === x[20], 'Zustand über JSON gibt anderes Bild: ' + z[20].slice(0, 120) + ' / ' + x[20].slice(0, 120));
    const s = fs.readFileSync(KERN, 'utf8').replace(/\/\/[^\n]*/g, '');
    for (const [re, w] of [[/document\./, 'document'], [/window\.(?!K3)/, 'window'], [/localStorage/, 'localStorage'], [/Math\.random/, 'Math.random'], [/schoepfe|vernichte|buche\(/, 'Buchung'], [/Date\.now|new Date|performance\./, 'Uhr des Rechners']])
      ok('AZ8', !re.test(s), 'Kern benutzt ' + w);
    log('AZ8 rein: 40 Schritte zweimal gleich, Zustand über JSON gleich');
  });
  // ---------- AZ9 echte Welt (lies(T) aus den Kernen der Hauptfassung) ----------
  if (!OHNE_WELT) versuch('AZ9', () => {
    const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
    const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
    const nw = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
    const N = nw(html, 11 * 3600, 1), T = N.T, AK = N.A;   // 11 Uhr: Kioske offen
    const topf = () => { const q = T.G.stand('sp:bar'); return q.s + q.w; };
    // Schwarzgeld im Bargeld und ein anderer Höchstwert des Lebens, damit „nur sauber gelesen“ und „Höchstwert fest 100“ auffallen (Gegenproben U2)
    T.G.schoepfe('sp:bar', 777, 'w', 'entwickler'); T.L.R = Object.assign({}, T.L.R, { leben_max: 130 });
    const a = neu(); let s = Z.lies(T); a.schritt(0, s);
    const q0 = T.G.stand('sp:bar'); ok('AZ9', s.bar && s.bar.s === q0.s && s.bar.w === q0.w && q0.w > 0, 'lies: Bargeld ≠ Topf (sauber/schwarz): ' + JSON.stringify(s.bar) + ' / ' + JSON.stringify(q0));
    ok('AZ9', s.uhr_t === T.W.uhr.t && s.wochentag === T.W.uhr.wochentag, 'lies: Uhr ≠ Welt');
    ok('AZ9', s.leben === T.L.leben && s.leben_max === T.L.R.leben_max, 'lies: Leben ≠ Kern');
    ok('AZ9', s.fahndung === T.P.fahndung.stufe, 'lies: Fahndung ≠ Kern');
    // echter Kauf über die Aktionsschicht (Bauzettel Abschnitt 5; zweiter Prüfer U2, Befund 9): Zigaretten am ersten Kiosk, an dessen Tür der Kern ihn anbietet
    const x = AK.je.get('kippen_kaufen'); let kauf = null;
    for (const l of N.D.k3w.laeden) { if (l.art !== 'kiosk' || !l.tuer) continue; T.W.spieler.x = l.tuer[0]; T.W.spieler.y = l.tuer[1]; const Zi = AK.ziele(x); if (Zi.length) { kauf = Zi[0].id; break; } }
    const g0 = topf(), e1 = kauf ? AK.tue('kippen_kaufen', kauf) : { ok: false, grund: 'kein Kiosk' };
    const diff = topf() - g0;
    ok('AZ9', e1.ok && diff < 0, 'Kauf am Kiosk ' + kauf + ': ' + JSON.stringify(e1).slice(0, 120));
    let b = a.schritt(1, Z.lies(T));
    ok('AZ9', diff !== 0 && b.geld && b.geld.diff_pf === diff && b.geld.stand_pf === topf(), 'echte Änderung ' + diff + ' Pf: ' + JSON.stringify(b.geld));
    // echter Schaden über den Leben-Kern
    const l0 = T.L.leben; const sr = T.L.schaden ? T.L.schaden(17, 'schlag') : null; b = a.schritt(2, Z.lies(T));
    ok('AZ9', T.L.leben < l0 && b.leben && b.leben.wert === T.L.leben, 'Schaden: Kern ' + T.L.leben + ' Anzeige ' + JSON.stringify(b.leben) + ' ' + JSON.stringify(sr));
    // Fahndung über den Polizei-Kern
    // Fahndung über den Weg des Kerns: Meldung einer Tat mit der Schwere für Stufe 2
    T.P.meldung({ key: 'az9', art: 'test', schwere: T.P.R.stufen[1], t: T.P.jetzt(), x: T.W.spieler.x, y: T.W.spieler.y, merkmale: {} }, 'zeuge', false, null);
    b = a.schritt(3, Z.lies(T)); ok('AZ9', T.P.fahndung.stufe === 2 && b.fahndung && b.fahndung.stufe === 2, 'Fahndung: Kern ' + T.P.fahndung.stufe + ' Anzeige ' + JSON.stringify(b.fahndung));
    T.P.ende(); b = a.schritt(3.5, Z.lies(T)); ok('AZ9', b.fahndung === null, 'nach P.ende() sichtbar');
    a.blick('uhr', 4, true); b = a.schritt(4, Z.lies(T)); ok('AZ9', b.uhr && b.uhr.text === hhmm(T.W.uhr.t), 'Uhr ≠ Welt');
    log('AZ9 echte Welt: Kauf am Kiosk ' + kauf + ', Bargeld ' + diff + ' Pf, Leben ' + T.L.leben + ', Fahndung 2, Uhr ' + hhmm(T.W.uhr.t));
  });
}

const z = [];
for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 700) : '')); }
const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün');
for (const l of z) log(l);
const rot = PRUEF.filter(n => !(E[n] && !E[n].length));
log('ROT: ' + rot.join(' '));
process.exitCode = gruen === PRUEF.length ? 0 : 1;
log('EXIT ' + process.exitCode + ' · Kern ' + path.relative(ROOT, KERN));
if (!process.env.ANZEIGE_KERN) fs.writeFileSync(path.join(ROOT, process.env.ANZEIGE_BELEG || 'art/karte3/anzeige-lauf.txt'), beleg.join('\n') + '\n');
