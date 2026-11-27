// THE BLOCK – Messung „Pleiten über 12 Spielmonate“ (AUSBAU-A, Paket A1; Ausbau-Lauf 1 der Spur A, 27.11.2026, Auftrag 2026-11-27-1644-ausbau-a;
// Bauzettel docs/plan/bauzettel-offene-punkte-ab.md). Vor der Änderung an betriebe.js geschrieben (Regel 14): misst denselben Langlauf wie
// art/karte3/monate12-messung.txt (Gamedesign-Lauf 14) – Geld, Wirtschaft, Betriebe fern, mit und ohne aktiven Spieler – für eine gegebene Zahl Not-Tage.
// Die Zahl der Not-Tage setzt die Messung selbst an der Instanz (Be.R.not_tage), unabhängig vom Wert im Kern (F66): so misst derselbe Lauf den Ausgangswert (14) und den neuen Wert (30).
// Aufruf: node test/k3-pleiten-messung.cjs [--not 14,30] [--monate 12] [--aus datei]
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv;
const arg = (n, d) => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : d);
const NOT = String(arg('--not', '14,30')).split(',').map(Number), MONATE = Number(arg('--monate', 12)), AUS = arg('--aus', null);
const lade = n => require(path.join(DIR, n + '.js'));
const M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
  P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
const GS = lade('gesamt');
// Daten: das Objekt D der Probe-Spieldatei (F58), je Welt eine eigene Kopie (F71)
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const summeGeld = G => { let s = 0; for (const T of G.toepfe()) s += T.s + T.w; return s; };
const bilanz = G => { const b = G.bilanz; return b.gs + b.gw - b.vs - b.vw; };
const negativ = G => G.toepfe().filter(T => T.s < 0 || T.w < 0).map(T => T.id);

function fern(notTage, mitSpieler) {
  const T = GS.baue(M, JSON.parse(DSTR), { saat: 7, start: 0, tempo: 1800, nur: ['geld', 'wirtschaft', 'betriebe'], messen: false }), W = T.W, G = T.G, Be = T.Be;
  Be.R.not_tage = notTage;
  const ev = []; W.ereignisse.hoere(e => ev.push({ art: e.art, t: W.uhr.t, laden: e.daten && e.daten.laden }), ['laden_pleite', 'laden_neu']);
  const einzel = [...Be.S.values()].filter(s => s.handel && s.tuer && Be.einzel(s.L)).sort((a, b) => (a.id < b.id ? -1 : 1));
  const kioske = einzel.filter(s => s.L.art === 'kiosk').slice(0, 6), schutz = einzel.filter(s => s.L.art !== 'kiosk').slice(0, 4);
  const geh = s => { W.spieler.x = s.tuer[0]; W.spieler.y = s.tuer[1]; };
  const monat = []; let eigen = null, ue = 0, fehl = 0, notMax = 0;
  for (let tag = 0; tag < MONATE * 30; tag++) {
    W.laufe(Math.max(0, tag * 86400 + 10 * 3600 - W.uhr.t));
    if (mitSpieler) {
      const k = kioske[tag % kioske.length]; geh(k); const r = Be.ueberfall(k.id);
      if (r.ok) { W.uhr.tempo = 30; W.laufe_echt(8); W.uhr.tempo = 1800; ue++; }
      if (tag % 7 === 0) for (const s of schutz) { geh(s); if (!s.schutz) Be.schutzgeld_fordern(s.id); else Be.schutzgeld_abholen(s.id); }
      if (tag === 1) { const s = einzel.find(x => x.L.art === 'kneipe' && Be.kaufbar(x.id)); if (s) { G.schoepfe('sp:bar', Be.preis(s.id) + 100000, 's', 'entwickler'); geh(s); const r2 = Be.kaufen(s.id); if (r2.ok) eigen = s; } }
      if (eigen && tag > 1) { geh(eigen); const sw = G.stand('sp:bar').w; if (sw >= 100000) Be.einlegen(eigen.id, 100000); if (tag % 7 === 0) Be.abholen(eigen.id); }
    }
    let inNot = 0; for (const s of Be.S.values()) if (s.stand === 'offen' && s.not_tage > 0) inNot++; notMax = Math.max(notMax, inNot);
    if ((tag + 1) % 30 === 0) {
      const von = (tag - 29) * 86400, bis = (tag + 1) * 86400, im = a => ev.filter(e => e.art === a && e.t >= von && e.t < bis).length;
      let leer = 0; for (const s of Be.S.values()) if (s.handel && s.stand === 'leer') leer++;
      monat.push({ geld: summeGeld(G), pleiten: im('laden_pleite'), neu: im('laden_neu'), leer });
    }
    if (summeGeld(G) !== bilanz(G) || negativ(G).length) fehl++;
  }
  const handel = [...Be.S.values()].filter(s => s.handel).length, je = new Map();
  for (const e of ev) if (e.art === 'laden_pleite') je.set(e.laden, (je.get(e.laden) || 0) + 1);
  const opfer = kioske.concat(schutz).map(s => s.id);
  return { monat, handel, ue, fehl, eigen: eigen && eigen.id, pleiten: [...je.values()].reduce((a, b) => a + b, 0), laeden_mit_pleite: je.size, mehrfach: [...je.values()].filter(n => n > 1).length,
    opfer_pleiten: opfer.filter(id => je.has(id)).length, eigen_pleite: !!(eigen && je.has(eigen.id)), not_max: notMax, pleite_laeden: [...je.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)),
    arten: (() => { const alle = new Map(), pl = new Map(); for (const s of Be.S.values()) if (s.handel) { alle.set(s.L.art, (alle.get(s.L.art) || 0) + 1); if (je.has(s.id)) pl.set(s.L.art, (pl.get(s.L.art) || 0) + 1); }
      return [...pl.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([art, k]) => art + ' ' + k + '/' + alle.get(art)); })() };
}

const zeilen = ['=== Messung Pleiten über ' + MONATE + ' Spielmonate (test/k3-pleiten-messung.cjs), Geld, Wirtschaft, Betriebe fern, saat 7 ==='];
for (const n of NOT) {
  const t0 = Date.now(), mit = fern(n, true), ohne = fern(n, false), s = ((Date.now() - t0) / 1000).toFixed(0);
  zeilen.push('', 'Not-Tage bis zur Pleite: ' + n + '   (' + s + ' s)');
  for (const [name, F] of [['mit Spieler ', mit], ['ohne Spieler', ohne]]) {
    if (!F.monat.length || F.handel < 1) { zeilen.push(name + ': FALL LEER'); continue; }
    zeilen.push(name + ': Pleiten je Monat ' + F.monat.map(m => m.pleiten).join(' ') + ' · Neueröffnungen ' + F.monat.map(m => m.neu).join(' ') + ' · leer am Monatsende ' + F.monat.map(m => m.leer).join(' '));
    zeilen.push(name + ': ' + F.pleiten + ' Pleiten auf ' + F.handel + ' Läden in ' + MONATE + ' Monaten = ' + (100 * F.pleiten / F.handel).toFixed(1) + ' %; Läden mit Pleite ' + F.laeden_mit_pleite + ', davon mehrfach ' + F.mehrfach +
      '; höchstens ' + F.not_max + ' Läden zugleich in Not; Geldmenge ' + (F.monat[0].geld / 1e8).toFixed(1) + ' → ' + (F.monat[F.monat.length - 1].geld / 1e8).toFixed(1) + ' Mio. DM; Geldfehler ' + F.fehl +
      (name.startsWith('mit') ? '; Überfälle ' + F.ue + ', Opfer-Läden pleite ' + F.opfer_pleiten + ' von 10, eigener Betrieb ' + F.eigen + (F.eigen_pleite ? ' pleite' : ' nicht pleite') : ''));
    zeilen.push(name + ': Läden mit Pleite (Laden × Zahl): ' + F.pleite_laeden.map(([id, k]) => id + '×' + k).join(' '));
    zeilen.push(name + ': nach Art (Läden mit Pleite / Läden der Art): ' + F.arten.join(', '));
  }
}
console.log(zeilen.join('\n'));
if (AUS) fs.writeFileSync(path.join(ROOT, AUS), zeilen.join('\n') + '\n');
