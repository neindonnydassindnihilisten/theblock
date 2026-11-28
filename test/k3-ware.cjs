// THE BLOCK – Prüfung Ware und Ticken (Paket A6a, Ausbau-Lauf 6 der Spur A, 28.11.2026, Auftrag 2026-11-28-1753-ausbau-a; Bauzettel docs/plan/bauzettel-ware-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F73; Ausgangswert art/karte3/ware-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-ware-mutationen.cjs.
// Sollwerte stehen in der Tabelle SOLL dieses Tests (F66); die Spannen der Sorten liest der Test selbst aus daten/preise.json (eine Wahrheit). Daten wie die Probe-Spieldatei
// (art/karte3/wirtschaft.json, daten/wirtschaft.json, geld-orte – F58); Kunden sind Läufer der Prüfung, ihr Haushalt ein echtes Haus der Wirtschaft nach Schicht; jede Welt eine eigene Kopie (F71).
// Aufruf: node test/k3-ware.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js')), AU = require(path.join(ROOT, 'src/k3/aufstieg.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), PREISE = lies('daten/preise.json').preise;
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/ware.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['W1 Grundlagen', 'W2 Hehler', 'W3 Ticken', 'W4 Schichten', 'W5 Kunde ohne Geld', 'W6 Ruf', 'W7 Ereignis', 'W8 Festnahme, Gewahrsam, unterwegs', 'W9 Unberührt', 'W10 Langlauf', 'W11 Befunde des zweiten Prüfers'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SORTEN = Object.entries(PREISE.ware).map(([alt, sp], i) => ({ id: 'w' + (i + 1), name: '[Ware ' + (i + 1) + ']', lo: sp[0], hi: sp[1] }));
const SOLL = { sorten: 9, hehler_arten: ['pfandhaus', 'spielhalle', 'wettbuero', 'hafenkneipe'], hehler_n: 5, einkauf: 0.5, nah_hehler: 8, nah_kunde: 3, tasche: 30,
  nein: { arm: 0.15, einfach: 0.22, wohlhabend: 0.35 }, faktor: { arm: 0.7, einfach: 0.95, wohlhabend: 1.475 }, ereignis_s: 60, gefragt_max: 5000, menge: [1, 3], ruf_tag: 3, ereignis_m: 10, stufe: 50 };
const r50 = pf => Math.max(50, Math.round(pf / 50) * 50);
const EINKAUF = s => r50(SOLL.einkauf * (s.lo + s.hi) / 2 * 100);
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Ware und Ticken (test/k3-ware.cjs) ===');
let WA; try { WA = require(KERN); if (!WA.Ware) throw new Error('keine Ware im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/ware-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const kopie = o => JSON.parse(JSON.stringify(o));
const nach = (a, b) => (a.id < b.id ? -1 : 1);
const HEHLER = WD.laeden.filter(l => SOLL.hehler_arten.includes(l.art)).sort(nach);
// ein Hehler mit Tür, der jeden Tag von spätestens 10 Uhr bis mindestens 22 Uhr offen hat (für die Fälle mittags)
const H1 = HEHLER.find(l => l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1 && ['werktag', 'samstag', 'sonntag'].every(k => l.auf[k] && l.auf[k][0] <= 600 && l.auf[k][1] >= 1320));
// Häuser je Schicht (Kunden wohnen dort)
const HAUS = { arm: [], einfach: [], wohlhabend: [] }; for (const h of WD.haeuser) if (HAUS[h.s]) HAUS[h.s].push(h.id);
const SCH = new Map(WD.haeuser.map(h => [h.id, h.s]));
// eine Welt: Geld, Wirtschaft I, Betriebe, (Aufstieg), Ware; Läufer der Prüfung in T.L; Festnahmen, Gewahrsam, unterwegs als Schalter der Prüfung (Übergaben)
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? (TAG + 12 * 3600), tempo: 30 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  let au = null; if (o.aufstieg) { au = new AU.Aufstieg({ betriebe: b }); W.melde_an('aufstieg', 'folgen', au); au.verbinde(W); }
  const T = { W, g, w, b, au, L: [], fest: { n: o.fest ?? 0 }, gew: false, unt: false, drin: false, weit: false, ev: [] };
  if (o.mitKern !== false) {
    T.k = new WA.Ware({ wirtschaft: w, geld: g, betriebe: b, aufstieg: au, daten: wd, saat: o.saat ?? 1,
      laeufer: (x, y, r) => (T.weit ? T.L.slice() : T.L.filter(q => Math.hypot(q.x - x, q.y - y) <= r)), kunde: q => (q.ohne ? null : { topf: 'hh:' + q.haus, schicht: q.sch !== undefined ? q.sch : SCH.get(q.haus), id: q.id, leer: q.leer }),
      festnahmen: () => T.fest.n, gewahrsam: () => T.gew, unterwegs: () => T.unt, drin: () => T.drin });
    W.melde_an('ware', 'folgen', T.k); T.k.verbinde(W);
  }
  W.ereignisse.hoere(e => T.ev.push({ art: e.art, x: e.x, y: e.y, r: e.reichweite, dauer: e.dauer, von: e.von, d: e.daten || {}, t: W.uhr.t }), ['ticken']);
  W.spieler = { x: 0, y: 0, blick: 0 };
  return T;
}
const sek = (W, n) => W.laufe(n);
const bis = (W, tag, std = 0, min = 0, s = 0) => { const z = tag * TAG + std * 3600 + min * 60 + s; if (z > W.uhr.t) { W.uhr.t = z - 1; W.laufe(1); } };
const vor = (W, l, d = 1) => { const t = l.tuer, dx = t[0] - l.x, dy = t[1] - l.y, n = Math.hypot(dx, dy) || 1; W.spieler = { x: t[0] + dx / n * d, y: t[1] + dy / n * d, blick: 0 }; };
const weg = W => { W.spieler = { x: 0, y: 0, blick: 0 }; };
const bar = T => { const B = T.g.stand('sp:bar'); return { s: B.s, w: B.w }; };
const topf = (T, id) => { const x = T.g.stand(id); return x ? x.s + x.w : 0; };
const menge = T => { let s = 0; for (const t of T.g.toepfe()) s += t.s + t.w; return s; };
const nul = o => Object.values(o).every(v => v === 0);
const fehlerAus = f => (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : '');
const geld = (T, dm) => T.g.schoepfe('sp:bar', dm * 100, 's', 'entwickler');
const tasche = T => Object.values(T.k.tasche).reduce((a, b) => a + b, 0);
// ein Läufer neben dem Spieler (Abstand d m), wohnt in einem Haus der Schicht s (das i-te Haus dieser Schicht)
let NR = 1000;
const laeufer = (T, s, d = 1, i = 0) => { const p = T.W.spieler, q = { nr: ++NR, x: p.x + d, y: p.y, haus: HAUS[s][i % HAUS[s].length] }; T.L.push(q); return q; };
// Hehler-Einkauf am Hehler H1 (der Spieler wird an die Tür gestellt und wieder zurück)
// eine Prüfung darf unter keinem verfälschten Kern abstürzen (LA8 a): ein Absturz wird ein Ergebnis „absturz“
const einkauf = (T, sorte, n) => { const p = Object.assign({}, T.W.spieler); vor(T.W, H1); let r; try { r = T.k.kaufe(H1.id, sorte, n); } catch (e) { r = { ok: false, grund: 'absturz: ' + e.message }; } T.W.spieler = p; return r; };
// so lange neue Läufer fragen, bis einer kauft (bzw. ablehnt): höchstens 200
const bis_kauf = (T, s, sorte = 'w1', ja = true) => { for (let i = 0; i < 200; i++) { const q = laeufer(T, s, 1, i); const r = T.k.ticke(q.nr, sorte); if (ja ? r.ok : r.grund === 'lehnt_ab') return { q, r }; } return { q: null, r: null }; };

// ---------- W1 Grundlagen ----------
{
  const f = [], T = welt(); sek(T.W, 3);
  const S = WA.REGELN.sorten || {}, ids = Object.keys(S);
  if (ids.length !== SOLL.sorten) f.push(ids.length + ' Sorten statt ' + SOLL.sorten);
  for (const s of SORTEN) { const x = S[s.id]; if (!x || x.name !== s.name || !x.dm || x.dm[0] !== s.lo || x.dm[1] !== s.hi) f.push(s.id + ': ' + JSON.stringify(x) + ' statt ' + s.name + ' ' + s.lo + '–' + s.hi + ' (preise.json)'); }
  if (tasche(T) !== 0) f.push('Tasche am Start ' + tasche(T)); if (!nul(T.k.pruefe())) f.push('pruefe ' + JSON.stringify(T.k.pruefe()));
  // die Prüfsumme sieht Tasche, gefragte Läufer, Ruf des Tages; sie ist fest
  geld(T, 1000); const q0 = T.W.pruefsumme(); einkauf(T, 'w2', 10); const q1 = T.W.pruefsumme(); const { q } = bis_kauf(T, 'einfach', 'w2', false); const q2 = T.W.pruefsumme();
  if (!q) f.push('Fall leer: niemand lehnt ab');
  T.k.tasche.w2++; const q3 = T.W.pruefsumme(); T.k.tasche.w2--; T.k.ruf_heute++; const q4 = T.W.pruefsumme(); T.k.ruf_heute--;
  if (new Set([q0, q1, q2, q3, q4]).size !== 5) f.push('Prüfsumme unterscheidet nicht: ' + JSON.stringify([q0, q1, q2, q3, q4]));
  // gleich viele Gefragte, aber ein anderer Läufer: andere Prüfsumme
  { const [k, v] = [...T.k.gefragt][0] || []; if (k === undefined) f.push('Fall leer: niemand gefragt'); else { const a = T.W.pruefsumme(); T.k.gefragt.delete(k); T.k.gefragt.set(k + 99991, v); const b = T.W.pruefsumme(); T.k.gefragt.delete(k + 99991); T.k.gefragt.set(k, v); if (a === b) f.push('Prüfsumme sieht nicht, wer gefragt wurde'); } }
  // die Selbstprüfung sieht eine überfüllte Tasche und negative Ware
  { const t = T.k.tasche.w3; T.k.tasche.w3 = SOLL.tasche + 1; const a = T.k.pruefe(); T.k.tasche.w3 = -1; const b = T.k.pruefe(); T.k.tasche.w3 = t; if (nul(a) || nul(b)) f.push('pruefe sieht volle / negative Tasche nicht: ' + JSON.stringify([a, b])); }
  const A = welt(), B = welt(); for (const X of [A, B]) { sek(X.W, 3); geld(X, 1000); einkauf(X, 'w2', 2); X.L.push({ nr: 7, x: X.W.spieler.x + 1, y: X.W.spieler.y, haus: HAUS.einfach[0] }); X.k.ticke(7, 'w2'); sek(X.W, 2); }
  if (A.W.pruefsumme() !== B.W.pruefsumme()) f.push('Prüfsumme nicht fest');
  pruef(PRUEF[0], !f.length, SOLL.sorten + ' Sorten wie preise.json als Platzhalter, Tasche leer, Prüfsumme sieht Tasche, Gefragte, Ruf des Tages' + fehlerAus(f));
}

// ---------- W2 Hehler ----------
{
  const f = [], beleg = [];
  const hh = (WA.Ware.prototype.hehler ? welt().k.hehler() : []).map(x => x.id).sort();
  if (JSON.stringify(hh) !== JSON.stringify(HEHLER.map(l => l.id))) f.push('Hehler ' + JSON.stringify(hh) + ' statt ' + JSON.stringify(HEHLER.map(l => l.id)));
  if (HEHLER.length !== SOLL.hehler_n) f.push('Fall leer: ' + HEHLER.length + ' Hehler in den Daten statt ' + SOLL.hehler_n);
  if (!H1) f.push('Fall leer: kein Hehler mit Tür, der täglich 10–22 Uhr offen hat');
  else {
    // Kauf: Bargeld −Preis, Schwarzgeld zuerst; die Geldmenge sinkt um genau den Preis (das Geld verlässt die Stadt, keine Kasse bekommt etwas)
    { const T = welt(); sek(T.W, 2); geld(T, 500); T.g.schoepfe('sp:bar', 10000, 'w', 'entwickler'); const kasse = topf(T, T.w.laeden.get(H1.id).kasse);
      for (const s of SORTEN) if (T.k.einkaufspreis(s.id) !== EINKAUF(s)) f.push('Einkaufspreis ' + s.id + ' ' + T.k.einkaufspreis(s.id) + ' statt ' + EINKAUF(s));
      const b0 = bar(T), m0 = menge(T), r = einkauf(T, 'w1', 2), b1 = bar(T), m1 = menge(T), soll = 2 * EINKAUF(SORTEN[0]);
      if (!r.ok) f.push('Kauf am offenen Hehler: ' + JSON.stringify(r));
      else { if (r.pf !== soll || b0.s + b0.w - b1.s - b1.w !== soll) f.push('Kauf 2 × w1: ' + (b0.s + b0.w - b1.s - b1.w) + ' Pf statt ' + soll);
        if (b0.w - b1.w !== Math.min(soll, 10000) || b0.s - b1.s !== soll - Math.min(soll, 10000)) f.push('nicht Schwarzgeld zuerst: sauber −' + (b0.s - b1.s) + ', schwarz −' + (b0.w - b1.w));
        if (m0 - m1 !== soll) f.push('Geldmenge sinkt um ' + (m0 - m1) + ' statt ' + soll);
        if (topf(T, T.w.laeden.get(H1.id).kasse) !== kasse) f.push('Kasse des Ladens geändert');
        if (T.k.tasche.w1 !== 2) f.push('Tasche w1 ' + T.k.tasche.w1 + ' statt 2'); }
      beleg.push('2 × [Ware 1] für ' + soll / 100 + ' DM, Schwarzgeld zuerst, Geldmenge −' + soll / 100 + ' DM, Kasse gleich'); }
    // Abstand 7,9 / 8,1 m an der Tür
    { const T = welt(); sek(T.W, 2); geld(T, 2000); vor(T.W, H1, 7.9); const a = T.k.kaufe(H1.id, 'w2', 1); vor(T.W, H1, 8.1); const b = T.k.kaufe(H1.id, 'w2', 1);
      if (!a.ok || b.ok || b.grund !== 'zu_weit') f.push('7,9 / 8,1 m: ' + JSON.stringify([a, b])); }
    // zu (vor dem Öffnen), pleite, kein Hehler, unbekannte Sorte, 0 und 1,5 Stück, kein Geld, Tasche voll, Gewahrsam, unterwegs – und dabei ändert sich nichts
    { const T = welt({ start: TAG + 5 * 3600 }); sek(T.W, 2); geld(T, 2000); const a = einkauf(T, 'w2', 1); if (a.ok || a.grund !== 'zu') f.push('5 Uhr: ' + JSON.stringify(a)); }
    { const T = welt(); sek(T.W, 2); geld(T, 2000); const p = T.b.pleite_erzwingen(H1.id); sek(T.W, 2); const a = einkauf(T, 'w2', 1); if (!p.ok) f.push('Fall leer: Pleite ' + JSON.stringify(p)); else if (a.ok || a.grund !== 'zu') f.push('pleite: ' + JSON.stringify(a)); }
    { const T = welt(); sek(T.W, 2); geld(T, 2000); const K = WD.laeden.find(l => l.art === 'kiosk' && l.tuer); vor(T.W, K); const a = T.k.kaufe(K.id, 'w2', 1); if (a.ok || a.grund !== 'kein_hehler') f.push('Kiosk: ' + JSON.stringify(a));
      const b = T.k.kaufe('L999X', 'w2', 1); if (b.ok) f.push('unbekannter Laden: ' + JSON.stringify(b)); }
    { const T = welt(); sek(T.W, 2); geld(T, 2000); const b0 = bar(T), r = [einkauf(T, 'w10', 1), einkauf(T, 'toString', 1), einkauf(T, 'w2', 0), einkauf(T, 'w2', 1.5), einkauf(T, 'w2', -1)];
      if (JSON.stringify(r.map(x => x.ok ? 'ok' : x.grund)) !== JSON.stringify(['unbekannt', 'unbekannt', 'nicht_moeglich', 'nicht_moeglich', 'nicht_moeglich'])) f.push('unbekannte Sorte / falsche Menge: ' + JSON.stringify(r)); if (JSON.stringify(bar(T)) !== JSON.stringify(b0) || tasche(T) !== 0) f.push('abgewiesene Käufe ändern etwas'); }
    { const T = welt(); sek(T.W, 2); const B = T.g.stand('sp:bar'); T.g.vernichte('sp:bar', B.s + B.w, 'entwickler'); T.g.schoepfe('sp:bar', EINKAUF(SORTEN[0]) * 3 - 50, 's', 'entwickler'); const b0 = bar(T);
      const a = einkauf(T, 'w1', 3), b1 = bar(T), b = einkauf(T, 'w1', 2); if (a.ok || a.grund !== 'kein_geld' || JSON.stringify(b1) !== JSON.stringify(b0) || tasche(T) !== (b.ok ? 2 : 0)) f.push('50 Pf zu wenig für 3: ' + JSON.stringify(a));
      if (!b.ok || T.k.tasche.w1 !== 2) f.push('Kauf von 2 danach: ' + JSON.stringify(b)); }
    { const T = welt(); sek(T.W, 2); geld(T, 5000); const a = einkauf(T, 'w3', SOLL.tasche - 1), b = einkauf(T, 'w3', 2), c = einkauf(T, 'w2', 1), d = einkauf(T, 'w2', 1);
      if (!a.ok || b.ok || b.grund !== 'tasche_voll' || !c.ok || d.ok || tasche(T) !== SOLL.tasche) f.push('Tasche 29 + 2 / + 1 / + 1: ' + JSON.stringify([a.ok, b, c.ok, d]) + ', Tasche ' + tasche(T)); }
    { const T = welt(); sek(T.W, 2); geld(T, 2000); T.gew = true; const a = einkauf(T, 'w2', 1); T.gew = false; T.unt = true; const b = einkauf(T, 'w2', 1);
      if (a.ok || a.grund !== 'gewahrsam' || b.ok || b.grund !== 'unterwegs' || tasche(T) !== 0) f.push('Gewahrsam / unterwegs: ' + JSON.stringify([a, b])); }
    // Hehler über Mitternacht offen (Hafenkneipe bis 1 Uhr): 0:30 ja, 1:30 nein
    { const K = HEHLER.find(l => l.tuer && l.auf.werktag && l.auf.werktag[1] > 1440); if (!K) f.push('Fall leer: kein Hehler über Mitternacht');
      else { const T = welt({ start: 2 * TAG + 30 * 60 }); sek(T.W, 2); geld(T, 2000); vor(T.W, K); const a = T.k.kaufe(K.id, 'w2', 1); bis(T.W, 2, 1, 30); vor(T.W, K); const b = T.k.kaufe(K.id, 'w2', 1);
        if (!a.ok || b.ok || b.grund !== 'zu') f.push(K.id + ' 0:30 / 1:30: ' + JSON.stringify([a, b])); else beleg.push(K.id + ' 0:30 ja, 1:30 zu'); } }
    beleg.push('7,9 m ja / 8,1 m nein; zu, pleite, Kiosk, falsche Sorte und Menge, kein Geld, Tasche voll, Gewahrsam, unterwegs: abgewiesen, nichts geändert');
  }
  pruef(PRUEF[1], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- W3 Ticken ----------
{
  const f = [], beleg = [];
  { const T = welt(); sek(T.W, 2); geld(T, 2000); const q = laeufer(T, 'einfach'); const a = T.k.ticke(q.nr, 'w1'); if (a.ok || a.grund !== 'keine_ware') f.push('ohne Ware: ' + JSON.stringify(a)); }
  // Abstand 2,9 / 3,1 m: wer 3,1 m weg steht, wird nicht gefragt (zählt nicht als gefragt)
  { const T = welt(); sek(T.W, 2); geld(T, 2000); einkauf(T, 'w4', 10);
    let ja = 0, ok = 0; for (let i = 0; i < 40 && !ok; i++) { const q = laeufer(T, 'arm', 3.1, i), a = T.k.ticke(q.nr, 'w4'); if (a.ok || a.grund !== 'zu_weit') { f.push('3,1 m: ' + JSON.stringify(a)); break; } q.x -= 0.2; const b = T.k.ticke(q.nr, 'w4'); if (b.grund === 'zu_weit' || b.grund === 'schon_gefragt') f.push('2,9 m: ' + JSON.stringify(b)); ja++; if (b.ok) ok++; }
    if (!ok) f.push('Fall leer: bei 2,9 m kein Verkauf'); }
  // Verkauf: Kunde −b, Spieler Schwarzgeld +b (sauber gleich), 1–3 Stück, Preis in der Spanne × Faktor auf 50 Pf
  for (const s of ['arm', 'einfach', 'wohlhabend']) {
    const T = welt(); sek(T.W, 2); geld(T, 10000); einkauf(T, 'w1', 20); let n = 0, fehl = 0;
    for (let i = 0; i < 30; i++) { const q = laeufer(T, s, 1, i), k0 = topf(T, 'hh:' + q.haus), b0 = bar(T), t0 = tasche(T), r = T.k.ticke(q.nr, 'w1');
      if (!r.ok) { if (r.grund !== 'lehnt_ab' && r.grund !== 'kein_geld') f.push(s + ': unerwartet ' + JSON.stringify(r)); if (JSON.stringify(bar(T)) !== JSON.stringify(b0) || tasche(T) !== t0 || topf(T, 'hh:' + q.haus) !== k0) f.push(s + ': Ablehnung ändert etwas'); continue; }
      n++; const b1 = bar(T), F = SOLL.faktor[s], S0 = SORTEN[0];
      if (!(r.n >= SOLL.menge[0] && r.n <= Math.min(SOLL.menge[1], t0))) f.push(s + ': ' + r.n + ' Stück');
      if (r.je_pf % 50 || r.je_pf < r50(S0.lo * F * 100) || r.je_pf > r50(S0.hi * F * 100)) { fehl++; if (fehl < 3) f.push(s + ': Preis je Stück ' + r.je_pf + ' außerhalb ' + r50(S0.lo * F * 100) + '–' + r50(S0.hi * F * 100)); }
      if (r.pf !== r.n * r.je_pf || b1.w - b0.w !== r.pf || b1.s !== b0.s || k0 - topf(T, 'hh:' + q.haus) !== r.pf || t0 - tasche(T) !== r.n) f.push(s + ': Buchung ' + JSON.stringify({ r, schwarz: b1.w - b0.w, sauber: b1.s - b0.s, kunde: k0 - topf(T, 'hh:' + q.haus), tasche: t0 - tasche(T) }));
      if (tasche(T) < 4) einkauf(T, 'w1', 10);
    }
    if (n < 5) f.push('Fall leer: ' + s + ' nur ' + n + ' Verkäufe'); else beleg.push(s + ' ' + n + ' Verkäufe');
  }
  // derselbe Läufer am selben Tag nein, über Mitternacht und nach einem Sprung ja
  { const T = welt(); sek(T.W, 2); geld(T, 2000); einkauf(T, 'w2', 10); bis(T.W, 1, 23, 58);
    const q = laeufer(T, 'einfach'), a = T.k.ticke(q.nr, 'w2'), b = T.k.ticke(q.nr, 'w2'); bis(T.W, 2, 0, 0, 30); const c = T.k.ticke(q.nr, 'w2'), d = T.k.ticke(q.nr, 'w2');
    T.W.uhr.t += 2 * TAG; const e = T.k.ticke(q.nr, 'w2');
    if (tasche(T) + (a.n || 0) + (c.n || 0) + (e.n || 0) !== 10) f.push('Fall leer: Tasche ' + tasche(T));
    if (b.ok || b.grund !== 'schon_gefragt' || c.grund === 'schon_gefragt' || d.ok || d.grund !== 'schon_gefragt' || e.grund === 'schon_gefragt') f.push('23:58 / gleich / 0:00:30 / gleich / +2 Tage ohne Schritt: ' + JSON.stringify([a, b, c, d, e].map(x => x.ok ? 'ok' : x.grund)));
    beleg.push('derselbe Läufer: am Tag einmal, über Mitternacht und nach einem Sprung wieder'); }
  pruef(PRUEF[2], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- W4 Schichten: je 3 000 Läufer (Fassung 2: Bänder ±0,02 und ±2 % nach dem zweiten Prüfer, Befund 7) ----------
let statistik = '';
{
  const f = [], st = {};
  for (const s of ['arm', 'einfach', 'wohlhabend']) {
    const T = welt(); sek(T.W, 2); geld(T, 400000); vor(T.W, H1); T.k.kaufe(H1.id, 'w2', SOLL.tasche);
    // jeder Haushalt bekommt genug Geld (die Ablehnung wird gemessen, nicht das Geld)
    for (const h of HAUS[s]) T.g.schoepfe('hh:' + h, 100000, 's', 'entwickler');
    let nein = 0, ja = 0, stueck = 0, summe = 0; const mg = [0, 0, 0, 0], preise = new Set();
    for (let i = 0; i < 3000; i++) { if (tasche(T) < 3) T.k.kaufe(H1.id, 'w2', SOLL.tasche - tasche(T)); const q = laeufer(T, s, 1, i), r = T.k.ticke(q.nr, 'w2');
      if (r.ok) { ja++; stueck += r.n; summe += r.pf; mg[r.n]++; preise.add(r.je_pf); } else if (r.grund === 'lehnt_ab') nein++; else f.push(s + ': ' + JSON.stringify(r)); }
    const q = nein / (nein + ja), mitte = (SORTEN[1].lo + SORTEN[1].hi) / 2 * 100 * SOLL.faktor[s], je = summe / stueck;
    st[s] = { q, je };
    if (Math.abs(q - SOLL.nein[s]) > 0.02) f.push(s + ': Ablehnung ' + q.toFixed(3) + ' statt ' + SOLL.nein[s] + ' ± 0,02');
    if (Math.abs(je / mitte - 1) > 0.02) f.push(s + ': Preis je Stück ' + (je / 100).toFixed(2) + ' DM statt ' + (mitte / 100).toFixed(2) + ' ± 2 %');
    for (let n = 1; n <= 3; n++) if (Math.abs(mg[n] / ja - 1 / 3) > 0.04) f.push(s + ': ' + n + ' Stück ' + mg[n] + ' von ' + ja + ' (soll 1/3 ± 0,04)');
    if (T.k.z.abgelehnt !== nein) f.push(s + ': Zähler abgelehnt ' + T.k.z.abgelehnt + ' statt ' + nein);
    // der Preis schwankt (gleich verteilt in der Spanne): mindestens 6 verschiedene Preise je Stück
    if (preise.size < 6) f.push(s + ': nur ' + preise.size + ' verschiedene Preise');
  }
  if (st.wohlhabend && !(st.wohlhabend.je > st.einfach.je && st.einfach.je > st.arm.je && st.wohlhabend.q > st.arm.q)) f.push('Reihenfolge der Schichten falsch');
  statistik = ['arm', 'einfach', 'wohlhabend'].map(s => s + ': Nein ' + (st[s] ? (100 * st[s].q).toFixed(1) : '–') + ' %, ' + (st[s] ? (st[s].je / 100).toFixed(2) : '–') + ' DM je Stück [Ware 2]').join('; ');
  pruef(PRUEF[3], !f.length, statistik + fehlerAus(f));
}

// ---------- W5 Kunde ohne Geld ----------
{
  const f = [], T = welt(); sek(T.W, 2); geld(T, 6000); einkauf(T, 'w9', 10);
  // ein Haus ohne Geld; 20 Häuser mit Geld für genau ein Stück zum höchsten Preis, je Läufer ein eigenes (er wollte 1–3 Stück)
  const leer = HAUS.einfach[5], leere = h => { const x = T.g.stand('hh:' + h); if (x.s + x.w > 0) T.g.vernichte('hh:' + h, x.s + x.w, 'entwickler'); };
  leere(leer); let a = null, na = 0; const b = [];
  for (let i = 0; i < 60; i++) { const q = { nr: ++NR, x: 1, y: 0, haus: leer }; T.L.push(q); const r = T.k.ticke(q.nr, 'w9'); if (r.grund !== 'lehnt_ab') { a = a || r; na++; } }
  for (let i = 0; i < 40 && b.length < 20; i++) { const h = HAUS.einfach[10 + i]; leere(h); T.g.schoepfe('hh:' + h, r50(SORTEN[8].hi * 100), 's', 'entwickler'); const q = { nr: ++NR, x: 1, y: 0, haus: h }; T.L.push(q);
    if (tasche(T) < 3) einkauf(T, 'w9', 10); const r = T.k.ticke(q.nr, 'w9'); if (r.grund !== 'lehnt_ab') b.push(r); }
  const eins = HAUS.einfach[10];
  if (!a || a.ok || a.grund !== 'kein_geld') f.push('leerer Haushalt: ' + JSON.stringify(a));
  if (b.length < 20 || b.some(r => !r.ok || r.n !== 1)) f.push('Geld für genau ein Stück (' + b.length + ' Läufer): ' + JSON.stringify(b.filter(r => !r.ok || r.n !== 1).slice(0, 3)));
  if (topf(T, 'hh:' + eins) < 0 || !nul(T.g.pruefe())) f.push('Geld falsch');
  if (T.k.z.kein_geld !== na) f.push('Zähler kein_geld ' + T.k.z.kein_geld + ' statt ' + na);
  pruef(PRUEF[4], !f.length, 'leerer Haushalt „kein_geld“, Geld für ein Stück: 1 Stück' + fehlerAus(f));
}

// ---------- W6 Ruf ----------
{
  const f = [], T = welt({ aufstieg: true }); sek(T.W, 2); geld(T, 5000); einkauf(T, 'w2', 25);
  const v = []; for (let k = 0; k < 4; k++) { bis_kauf(T, 'einfach', 'w2'); v.push(T.au.ruf); }
  const { r: nein } = bis_kauf(T, 'einfach', 'w2', false); const v2 = T.au.ruf;
  bis(T.W, 2, 12); bis_kauf(T, 'einfach', 'w2'); const v3 = T.au.ruf;
  if (JSON.stringify(v) !== JSON.stringify([1, 2, 3, 3]) || !nein || v2 !== 3 || v3 !== 4) f.push('Ruf nach 4 Verkäufen ' + JSON.stringify(v) + ', nach Ablehnung ' + v2 + ', am nächsten Tag ' + v3 + ' (soll [1,2,3,3], 3, 4)');
  if (T.au.zuletzt && T.au.zuletzt.quelle !== 'ticken') f.push('Quelle ' + JSON.stringify(T.au.zuletzt));
  // ohne Aufstieg läuft es (kein Abbruch)
  { const T2 = welt(); sek(T2.W, 2); geld(T2, 2000); einkauf(T2, 'w2', 5); const { r } = bis_kauf(T2, 'einfach', 'w2'); if (!r || !r.ok) f.push('ohne Aufstieg: ' + JSON.stringify(r)); }
  pruef(PRUEF[5], !f.length, 'je Verkauf +1, höchstens 3 am Tag, Ablehnung 0, nächster Tag wieder' + fehlerAus(f));
}

// ---------- W7 Ereignis ----------
{
  const f = [], T = welt(); sek(T.W, 2); geld(T, 2000); const n0 = T.ev.length; einkauf(T, 'w2', 10); sek(T.W, 2); if (T.ev.length !== n0) f.push('Hehler meldet ' + (T.ev.length - n0));
  // so lange fragen, bis einer ablehnt: es gibt genau so viele Ereignisse wie Verkäufe (die Ablehnung meldet nichts)
  let verk = 0, abl = 0; for (let i = 0; i < 200 && !abl; i++) { const q = laeufer(T, 'einfach', 1, i), r = T.k.ticke(q.nr, 'w2'); if (r.ok) verk++; else if (r.grund === 'lehnt_ab') abl++; }
  sek(T.W, 2); if (!abl) f.push('Fall leer: keine Ablehnung'); if (T.ev.length - n0 !== verk) f.push('Ablehnung meldet: ' + (T.ev.length - n0) + ' Ereignisse bei ' + verk + ' Verkäufen');
  const n1 = T.ev.length; T.W.spieler = { x: 100, y: 200, blick: 0 }; const { q, r } = bis_kauf(T, 'einfach', 'w2'); sek(T.W, 2);
  const e = T.ev.filter(x => x.d.opfer === (q && q.nr));
  if (!r || !r.ok) f.push('Fall leer: kein Verkauf');
  else if (T.ev.length - n1 !== 1 || e.length !== 1 || e[0].x !== q.x || e[0].y !== q.y || e[0].r !== SOLL.ereignis_m || e[0].dauer !== SOLL.ereignis_s || e[0].von !== 'spieler' || e[0].d.n !== r.n || e[0].d.sorte !== 'w2') f.push('Ereignis ticken: ' + JSON.stringify(T.ev.slice(n1)));
  pruef(PRUEF[6], !f.length, 'ein Verkauf meldet „ticken“ am Kunden (opfer = Kunde, 10 m), Ablehnung und Hehler nichts' + fehlerAus(f));
}

// ---------- W8 Festnahme, Gewahrsam, unterwegs ----------
{
  const f = [];
  { const T = welt({ fest: 3 }); geld(T, 2000); einkauf(T, 'w2', 6); sek(T.W, 3); if (tasche(T) !== 6) f.push('Grundstand der Festnahmen nimmt die Ware: ' + tasche(T));
    T.fest.n++; sek(T.W, 2); if (tasche(T) !== 0 || T.k.z.beschlagnahmt !== 6) f.push('nach Festnahme: Tasche ' + tasche(T) + ', beschlagnahmt ' + T.k.z.beschlagnahmt);
    einkauf(T, 'w2', 4); sek(T.W, 5); if (tasche(T) !== 4) f.push('nach der Festnahme gekauft, nichts weiter: ' + tasche(T));
    T.W.uhr.t += 3 * TAG; T.fest.n += 2; sek(T.W, 2); if (tasche(T) !== 0) f.push('Festnahme in einem Zeitsprung: Tasche ' + tasche(T)); }
  { const T = welt(); sek(T.W, 2); geld(T, 2000); einkauf(T, 'w2', 6); const q = laeufer(T, 'einfach'); T.gew = true; const a = T.k.ticke(q.nr, 'w2'); T.gew = false; T.unt = true; const b = T.k.ticke(q.nr, 'w2'); T.unt = false; const c = T.k.ticke(q.nr, 'w2');
    if (a.ok || a.grund !== 'gewahrsam' || b.ok || b.grund !== 'unterwegs' || c.grund === 'schon_gefragt') f.push('Gewahrsam / unterwegs / danach: ' + JSON.stringify([a, b, c])); }
  pruef(PRUEF[7], !f.length, 'Festnahme: Tasche leer (auch im Zeitsprung), Grundstand bleibt; Gewahrsam und unterwegs: kein Ticken, zählt nicht als gefragt' + fehlerAus(f));
}

// ---------- W9 Unberührt: mit Kern ohne Handlung = ohne Kern ----------
{
  const f = [];
  const lauf = mit => { const T = welt({ mitKern: mit }); bis(T.W, 35, 0); const r = {}; for (const [id, t] of T.g.t) r[id] = [t.s, t.w]; return { geld: JSON.stringify(r), w: JSON.stringify(T.w.zustand()), b: JSON.stringify(T.b.zustand()), n: T.g.t.size }; };
  const a = lauf(false), b = lauf(true); if (a.geld !== b.geld || a.w !== b.w || a.b !== b.b) f.push('Welt mit Kern ohne Handlung ≠ ohne Kern'); if (a.n < 1000) f.push('Fall leer: ' + a.n + ' Töpfe');
  pruef(PRUEF[8], !f.length, '34 Spieltage (über einen Monatswechsel): ' + a.n + ' Töpfe, Wirtschaft und Betriebe gleich' + fehlerAus(f));
}

// ---------- W11 Befunde des zweiten Prüfers (Lauf 6): B-Fälle am Kern Fassung 1 einzeln rot (F79, art/karte3/ware-ausgangswert-lauf6.txt); L-Fälle schließen Lücken (Varianten v01–v29, g1–g3) ----------
const W11 = {};
{
  const f = [], fall = (n, fn) => { const g0 = f.length; try { fn(); } catch (e) { f.push(n + ': Abbruch ' + e.message); } W11[n] = f.length === g0; };
  const L = (T, s, o = {}) => { const p = T.W.spieler, q = Object.assign({ nr: ++NR, x: p.x + 1, y: p.y, haus: HAUS[s][o.i || 0] }, o); delete q.i; T.L.push(q); return q; };
  const neu = (o) => { const T = welt(o); sek(T.W, 2); geld(T, 20000); einkauf(T, 'w2', 20); return T; };
  fall('B1 einfach: Ablehnung 0,22 und Faktor 0,95 aus KLASSE', () => { const R = WA.REGELN; if (R.nein.einfach !== 0.22 || R.faktor.einfach !== 0.95 || R.nein.wohlhabend !== 0.35 || R.faktor.wohlhabend !== 1.475) f.push('B1 Schichten ' + JSON.stringify([R.nein, R.faktor])); });
  fall('B2 Kunde ohne Haushalt: kein_kunde, nicht gefragt', () => { const T = neu(), q = L(T, 'einfach', { ohne: true }), a = T.k.ticke(q.nr, 'w2'); q.ohne = false; const b = T.k.ticke(q.nr, 'w2');
    const q2 = L(T, 'einfach', { haus: 'G-gibt-es-nicht' }), c = T.k.ticke(q2.nr, 'w2');
    if (a.ok || a.grund !== 'kein_kunde' || b.grund === 'schon_gefragt' || c.ok || c.grund !== 'kein_kunde') f.push('B2 ' + JSON.stringify([a, b, c])); });
  fall('L unbekannte Schicht wie einfach (Regel schicht_sonst)', () => { const A = neu(), B = neu(); let ja = 0;
    for (let i = 0; i < 60; i++) { const qa = L(A, 'einfach', { i, sch: 'unbekannt' }), qb = L(B, 'einfach', { i, sch: 'einfach' }); qb.nr = qa.nr; const ra = A.k.ticke(qa.nr, 'w2'), rb = B.k.ticke(qb.nr, 'w2'); if (JSON.stringify(ra) !== JSON.stringify(rb)) { f.push('B3 ' + JSON.stringify([ra, rb])); break; } if (ra.ok) ja++; if (tasche(A) < 4) { einkauf(A, 'w2', 10); einkauf(B, 'w2', 10); } }
    if (!ja) f.push('B3 Fall leer'); });
  fall('B4 Festnahmen-Zähler sinkt (anderer Spielstand): keine Festnahme', () => { const T = welt({ fest: 5 }); sek(T.W, 2); geld(T, 2000); einkauf(T, 'w2', 6); T.fest.n = 2; sek(T.W, 2); const a = tasche(T); T.fest.n = 3; sek(T.W, 2);
    if (a !== 6 || tasche(T) !== 0) f.push('B4 Zähler 5 → 2: Tasche ' + a + ' (6), dann 2 → 3: ' + tasche(T) + ' (0)'); });
  fall('B5 Sperre je Person: ein Benannter mit neuer Läufernummer', () => { const T = neu(), q = L(T, 'einfach', { id: 'P0042' }); const a = T.k.ticke(q.nr, 'w2'); const q2 = L(T, 'einfach', { id: 'P0042' }), b = T.k.ticke(q2.nr, 'w2');
    if (b.ok || b.grund !== 'schon_gefragt') f.push('B5 ' + JSON.stringify([a, b])); });
  fall('B6 nach einem Raub leer bis morgen', () => { const T = neu(); const R = []; for (let i = 0; i < 20; i++) { const q = L(T, 'einfach', { i, leer: true }); R.push(T.k.ticke(q.nr, 'w2')); }
    if (R.some(r => r.ok) || !R.some(r => r.grund === 'kein_geld')) f.push('B6 ' + JSON.stringify(R.map(r => r.ok ? 'ok' : r.grund))); });
  fall('B7 nicht im Unterschlupf', () => { const T = neu(), q = L(T, 'einfach'); T.drin = true; const a = T.k.ticke(q.nr, 'w2'); T.drin = false; const b = T.k.ticke(q.nr, 'w2');
    if (a.ok || a.grund !== 'drinnen' || b.grund === 'schon_gefragt') f.push('B7 ' + JSON.stringify([a, b])); });
  fall('B8 Kunde aus Leute II wie beim Raub (kunde_aus_npc2)', () => { const K = WA.kunde_aus_npc2; if (!K) { f.push('B8 kunde_aus_npc2 fehlt'); return; }
    const N2 = { ben: new Map([['P1', { id: 'P1', neu: false, haus: 'G1', schicht: 'wohlhabend', leer_bis: -1 }], ['N0001', { id: 'N0001', neu: true, haus: 'G7', schicht: 'arm', leer_bis: 500 }]]),
      lage0: m => ({ x: 10, y: 20 }), wohnung_fuer: (x, y, nr) => (x === 10 && y === 20 ? ['G9', 0, 0, 'V', 'einfach'] : ['FALSCH', 0, 0, 'V', 'arm']) }, k = K(N2, () => 100);
    const a = k({ nr: 1, x: 99, y: 99, m: { nr: 1, benannt: 'P1' } }), b = k({ nr: 2, x: 99, y: 99, m: { nr: 2, benannt: 'N0001' } }), c = k({ nr: 3, x: 99, y: 99, m: { nr: 3 } });
    if (JSON.stringify(a) !== JSON.stringify({ topf: 'p:P1', schicht: 'wohlhabend', id: 'P1', leer: false }) || JSON.stringify(b) !== JSON.stringify({ topf: 'hh:G7', schicht: 'arm', id: 'N0001', leer: true }) || JSON.stringify(c) !== JSON.stringify({ topf: 'hh:G9', schicht: 'einfach' }))
      f.push('B8 ' + JSON.stringify([a, b, c])); if (K(null)({ nr: 1, x: 0, y: 0 }) !== null) f.push('B8 ohne Leute II'); });
  fall('L Ruf-Deckel über Mitternacht und nach einem Zeitsprung', () => { const T = welt({ aufstieg: true }); sek(T.W, 2); geld(T, 5000); einkauf(T, 'w2', 25); bis(T.W, 1, 23, 50);
    for (let k = 0; k < 3; k++) bis_kauf(T, 'einfach', 'w2'); const a = T.au.ruf; bis(T.W, 2, 0, 0, 30); bis_kauf(T, 'einfach', 'w2'); const b = T.au.ruf; T.W.uhr.t += 2 * TAG; bis_kauf(T, 'einfach', 'w2'); const c = T.au.ruf;
    if (a !== 3 || b !== 4 || c !== 5) f.push('Ruf 23:50 ×3 / 0:00:30 / +2 Tage: ' + [a, b, c].join(' / ') + ' statt 3 / 4 / 5'); });
  fall('L Ruf nur für Verkäufe (kein Geld, Ablehnung)', () => { const T = welt({ aufstieg: true }); sek(T.W, 2); geld(T, 2000); einkauf(T, 'w2', 10); for (let i = 0; i < 20; i++) { const q = L(T, 'einfach', { i, leer: true }); T.k.ticke(q.nr, 'w2'); }
    if (T.au.ruf !== 0 || T.k.z.kein_geld < 5) f.push('kein Geld: Ruf ' + T.au.ruf + ', kein_geld ' + T.k.z.kein_geld); });
  fall('L kein Geld zählt als gefragt', () => { const T = neu(); let q = null, r = null; for (let i = 0; i < 20 && !(r && r.grund === 'kein_geld'); i++) { q = L(T, 'einfach', { i, leer: true }); r = T.k.ticke(q.nr, 'w2'); }
    const b = T.k.ticke(q.nr, 'w2'); if (!r || r.grund !== 'kein_geld' || b.grund !== 'schon_gefragt') f.push('kein Geld, dann noch einmal: ' + JSON.stringify([r, b])); });
  fall('L Hehler über die Mitte (Tür weit weg)', () => { const T = neu(), t = H1.tuer, dx = H1.x - t[0], dy = H1.y - t[1], n = Math.hypot(dx, dy) || 1; T.W.spieler = { x: H1.x + dx / n * 7.9, y: H1.y + dy / n * 7.9, blick: 0 };
    const dt = Math.hypot(T.W.spieler.x - t[0], T.W.spieler.y - t[1]), a = T.k.kaufe(H1.id, 'w3', 1); T.W.spieler = { x: H1.x + dx / n * 8.1, y: H1.y + dy / n * 8.1, blick: 0 }; const b = T.k.kaufe(H1.id, 'w3', 1);
    if (!(dt > 8)) f.push('Fall leer: Tür nur ' + dt.toFixed(1) + ' m weg'); else if (!a.ok || b.ok || b.grund !== 'zu_weit') f.push('Mitte 7,9 / 8,1 m: ' + JSON.stringify([a, b])); });
  fall('L Öffnungszeit des Hehlers auf beiden Grenzen', () => { const a = H1.auf.werktag, R = [];
    for (const [tag, mi, soll] of [[2, a[0] - 1, false], [2, a[0] + 0.5, true], [2, (a[1] % 1440) - 1 + (a[1] > 1440 ? 1440 : 0), true], [2, a[1] + 0.5, false]]) { const T = welt({ start: 2 * TAG + 3 * 3600 }); sek(T.W, 2); geld(T, 500);
      const z = tag * TAG + Math.round(mi * 60); T.W.uhr.t = z - 1; T.W.laufe(1); const r = einkauf(T, 'w3', 1); R.push([mi, r.ok ? 'ok' : r.grund]); if (r.ok !== soll) f.push('Hehler ' + H1.id + ' Minute ' + mi + ': ' + JSON.stringify(r)); }
    const T = welt({ start: TAG + 5 * 3600 }); sek(T.W, 2); vor(T.W, H1); const h1 = T.k.hehler_hier(); bis(T.W, 1, 12); vor(T.W, H1); const h2 = T.k.hehler_hier();
    if (!h1 || h1.offen || !h2 || !h2.offen || h2.id !== H1.id) f.push('hehler_hier 5 / 12 Uhr: ' + JSON.stringify([h1, h2])); });
  fall('L der Kern misst den Abstand selbst', () => { const T = neu(); T.weit = true; const q = L(T, 'einfach'); q.x = T.W.spieler.x + 5; const a = T.k.ticke(q.nr, 'w2'); if (a.ok || a.grund !== 'zu_weit') f.push('Läufer in 5 m aus einer weiten Übergabe: ' + JSON.stringify(a)); });
  fall('L einmal am Tag über alle Sorten', () => { const T = neu(); einkauf(T, 'w4', 5); const { q } = bis_kauf(T, 'einfach', 'w2'); const b = T.k.ticke(q.nr, 'w4'); if (b.ok || b.grund !== 'schon_gefragt') f.push('andere Sorte: ' + JSON.stringify(b));
    const c = T.k.ticke(q.nr, 'w99'); if (c.ok || c.grund !== 'unbekannt') f.push('ticke unbekannte Sorte: ' + JSON.stringify(c)); });
  fall('L Zufall hängt an Saat und Tag', () => { const v = (saat, tag) => { const T = welt({ saat, start: tag * TAG + 12 * 3600 }); sek(T.W, 2); geld(T, 20000); einkauf(T, 'w2', 30); const o = [];
      for (let i = 0; i < 40; i++) { if (tasche(T) < 4) einkauf(T, 'w2', 20); const q = { nr: 50000 + i, x: T.W.spieler.x + 1, y: T.W.spieler.y, haus: HAUS.einfach[i] }; T.L.push(q); const r = T.k.ticke(q.nr, 'w2'); o.push(r.ok ? r.n + ':' + r.je_pf : r.grund); } return o.join(','); };
    const a = v(1, 1), b = v(2, 1), c = v(1, 2), d = v(1, 1); if (a === b || a === c || a !== d) f.push('Saat 1/2, Tag 1/2, wiederholt: ' + [a === b, a === c, a === d].join(' / ') + ' (soll false / false / true)'); });
  fall('L Prüfsumme sieht Ruf-Tag, Grundstand, Zähler', () => { const T = neu(); const q0 = T.W.pruefsumme(); T.k.ruf_tag += 3; const q1 = T.W.pruefsumme(); T.k.ruf_tag -= 3; T.k.fest0 += 1; const q2 = T.W.pruefsumme(); T.k.fest0 -= 1; T.k.z.abgelehnt++; const q3 = T.W.pruefsumme(); T.k.z.abgelehnt--;
    if (q1 === q0 || q2 === q0 || q3 === q0) f.push('Prüfsumme ' + JSON.stringify([q0, q1, q2, q3])); });
  fall('L Selbstprüfung: Ruf über dem Deckel, halbe Stück', () => { const T = neu(); T.k.ruf_heute = SOLL.ruf_tag + 1; const a = T.k.pruefe(); T.k.ruf_heute = 0; T.k.tasche.w5 = 1.5; const b = T.k.pruefe(); T.k.tasche.w5 = 0; if (nul(a) || nul(b)) f.push('pruefe ' + JSON.stringify([a, b])); });
  fall('L Aufräumen der Gefragten (größter Fall) behält heute', () => { const T = neu(), tag = Math.floor(T.W.uhr.t / TAG); const A = L(T, 'einfach', { i: 1 }), a = T.k.ticke(A.nr, 'w2');
    for (let i = 0; i < SOLL.gefragt_max; i++) T.k.gefragt.set('alt' + i, tag - 1);
    const B = L(T, 'einfach', { i: 2 }); T.k.ticke(B.nr, 'w2'); const n = T.k.gefragt.size, b = T.k.ticke(A.nr, 'w2');
    if (a.grund === 'keine_ware' || n !== 2 || b.grund !== 'schon_gefragt') f.push('heute gefragt, ' + SOLL.gefragt_max + ' von gestern, Aufräumen: ' + n + ' Einträge (2), der erste noch einmal: ' + JSON.stringify(b)); });
  fall('L Ruf-Deckel am Abend (18–24 Uhr ein Tag)', () => { const T = welt({ aufstieg: true }); sek(T.W, 2); geld(T, 5000); einkauf(T, 'w2', 25); bis(T.W, 1, 17, 55);
    for (let k = 0; k < 2; k++) bis_kauf(T, 'einfach', 'w2'); bis(T.W, 1, 20); for (let k = 0; k < 3; k++) bis_kauf(T, 'einfach', 'w2');
    if (T.au.ruf !== 3) f.push('2 Verkäufe um 17:55, 3 um 20 Uhr: Ruf ' + T.au.ruf + ' statt 3'); });
  fall('L Ablehnung hängt an der Saat', () => { const nein = saat => { const T = welt({ saat }); sek(T.W, 2); geld(T, 20000); einkauf(T, 'w2', 30); const o = [];
      for (let i = 0; i < 60; i++) { if (tasche(T) < 4) einkauf(T, 'w2', 20); const q = { nr: 70000 + i, x: T.W.spieler.x + 1, y: T.W.spieler.y, haus: HAUS.einfach[i] }; T.L.push(q); o.push(T.k.ticke(q.nr, 'w2').grund === 'lehnt_ab' ? 1 : 0); } return o.join(''); };
    const a = nein(1), b = nein(2); if (a === b || !/1/.test(a)) f.push('Ablehnungen Saat 1 / 2: ' + a + ' / ' + b); });
  pruef(PRUEF[10], !f.length, Object.entries(W11).map(([n, ok]) => (ok ? '✔ ' : '✗ ') + n).join(' · ') + fehlerAus(f));
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/ware-ausgangswert-lauf6.txt'), 'Ausgangswert W11 am Kern Fassung 1 (Lauf 6, ' + path.relative(ROOT, KERN) + '):\n' + Object.entries(W11).map(([n, ok]) => (ok ? '  grün ' : '  ROT  ') + n).join('\n') + '\n' + f.join('\n') + '\n');
}

// ---------- W10 Langlauf: 30 Spieltage, je Tag einkaufen und an 20 Läufer ticken ----------
let langlauf = '';
{
  const f = [], T = welt(); sek(T.W, 2); geld(T, 30000); const b0 = bar(T); let tage = 0; const je = {};
  const reihe = ['w1', 'w2', 'w4', 'w5', 'w9'];
  for (let d = 1; d <= 30; d++) {
    bis(T.W, d, 12); const sorte = reihe[d % reihe.length]; vor(T.W, H1); const r = T.k.kaufe(H1.id, sorte, 12); if (!r.ok) f.push('Tag ' + d + ' Einkauf ' + JSON.stringify(r));
    weg(T.W); const v0 = T.k.z.verkauf_pf; for (let i = 0; i < 20; i++) { const q = laeufer(T, ['arm', 'einfach', 'wohlhabend'][i % 3], 1, d * 7 + i); T.k.ticke(q.nr, sorte); }
    je[sorte] = (je[sorte] || 0) + T.k.z.verkauf_pf - v0 - (r.pf || 0);
    sek(T.W, 60); if (!nul(T.k.pruefe())) f.push('Tag ' + d + ': pruefe ' + JSON.stringify(T.k.pruefe())); if (!nul(T.g.pruefe())) f.push('Tag ' + d + ': Geld ' + JSON.stringify(T.g.pruefe())); tage++;
  }
  const b1 = bar(T), delta = b1.s + b1.w - b0.s - b0.w, soll = T.k.z.verkauf_pf - T.k.z.einkauf_pf;
  if (delta !== soll) f.push('Bargeld ' + delta + ' statt Verkauf − Einkauf ' + soll);
  if (T.k.z.verkauft < 100) f.push('Fall leer: nur ' + T.k.z.verkauft + ' Verkäufe');
  langlauf = tage + ' Spieltage: ' + T.k.z.verkauft + ' Verkäufe, ' + (T.k.z.verkauf_pf / 100).toFixed(2) + ' DM eingenommen, ' + (T.k.z.einkauf_pf / 100).toFixed(2) + ' DM beim Hehler; Gewinn je Tag ' + (soll / 100 / tage).toFixed(2) + ' DM; je Sorte ' + Object.entries(je).map(([s, v]) => s + ' ' + (v / 100).toFixed(0)).join(', ') + ' DM';
  pruef(PRUEF[9], !f.length, langlauf + fehlerAus(f));
}

const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-ware-mutationen.cjs'))) {
  const MU = require('./k3-ware-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ware-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-ware-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/ware-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + statistik + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
