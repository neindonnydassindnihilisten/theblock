// THE BLOCK – Prüfung Inventar und Ausrüstung (Ausbau-Lauf C 6, 29.11.2026; Bauzettel docs/plan/bauzettel-inventar-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben und gemessen (Ausgangswert art/karte3/inventar-ausgangswert.txt, „Kern fehlt“). Gegenproben sind Mutationen des Kerns (test/k3-inventar-mutationen.cjs);
// im Prüfmodus genügt die erste rote Prüfung (LC7). Sollwerte in SOLL (F66); jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später lesen (LC6);
// Grenzen genau und beidseitig (F70, LC2); nach jedem abgelehnten Aufruf der ganze Zustand gleich (LC2 d); „Fall leer“ ist rot (F69, F80).
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu Leben und Inventar über ihre verknuepfe().
// Aufruf: node test/k3-inventar.cjs [--ohne-gegenproben]      intern: --mutation --kern <datei>
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/inventar.js');
const K3 = lade('fundament'), LM = lade('leben');
const log = MUT ? () => {} : console.log;
const PRUEF = ['I1 Plätze, Gewicht, Tempo', 'I2 Kaufen', 'I3 Ablegen und holen', 'I4 Festnahme und Tod', 'I5 Verdächtig', 'I6 Gleichlauf, Zustand, Langlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  dinge: { brecheisen: { dm: 28, kg: 1.8, gross: true }, bolzenschneider: { dm: 65, kg: 2.5, gross: true }, bohrmaschine: { dm: 129, kg: 2.2, gross: true },
    sturmhaube: { dm: 12, kg: 0.1, gross: false }, handschuhe: { dm: 8, kg: 0.2, gross: false }, seil: { dm: 19, kg: 1.5, gross: true }, tasche: { dm: 35, kg: 0.8, gross: false } },
  plaetze: 4, plaetze_tasche: 8, max_kg: 30, tempo_ab_kg: 10, tempo_max: 0.6,
  waffen_kg: { pistole: 1.0, revolver: 1.2, mp: 3.0, flinte: 3.5, abgesaegt: 2.5, kalasch: 4.3, sniper: 6.0, baseball: 1.0, messer: 0.2, schlagring: 0.2, machete: 0.8 },
  laden_m: 3, ablage_m: 3, ablage_max: 40, hehler: 0.6, verdacht_s: 30,
  art: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' },
  sortiment: { baumarkt: ['brecheisen', 'bolzenschneider', 'bohrmaschine', 'sturmhaube', 'handschuhe', 'seil', 'tasche'], elektro: ['bohrmaschine'],
    pfandhaus: ['brecheisen', 'bolzenschneider', 'bohrmaschine', 'sturmhaube', 'tasche', 'handschuhe'], hafenkneipe: ['sturmhaube', 'handschuhe'] },
  unter_der_hand: ['pfandhaus', 'hafenkneipe'], baumarkt: 'L001', hehler_id: 'L145', waffen_id: 'L007', elektro_id: 'L081',
  meile: { x: 500, y: 1615 }, runden_je_s: 30, tag: 86400, alt: '5c7009a',
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/npc2.js', 'src/k3/polizei.js', 'src/k3/leben.js', 'src/k3/nahkampf.js',
    'src/k3/schuss.js', 'src/k3/kampfreaktion.js', 'src/k3/crews.js', 'src/k3/szenen.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js',
    'tools/welt_motor.html', 'dist/der-block-karte3.html'],
  markiert: ['src/k3/npc.js', 'src/k3/polizei2.js']   // nur der Block „AUSBAU-C Anfang (Paket C8“ … „AUSBAU-C Ende“ darf neu sein
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD), pf = dm => Math.round(dm * 100);
const ID0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/inventar-daten.json'), 'utf8'));
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Inventar und Ausrüstung (test/k3-inventar.cjs) ===');
let IM; try { IM = require(KERN); if (!IM.Inventar || !IM.verknuepfe) throw new Error('kein Inventar im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/inventar-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}

// ---------- Welt ----------
let GW = null;
function welt(o = {}) {
  if (!GW) {
    const M = { K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
      OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
    const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DSTR = null;
    for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i, j + 1); break; } } }
    if (!DSTR) throw new Error('D nicht gefunden');
    GW = { M, DSTR, GS: lade('gesamt') };
  }
  const D = JSON.parse(GW.DSTR), ort = o.ort || SOLL.meile;
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 31, start: (o.stunde ?? 12) * 3600, nur: ['verkehr', 'fuss', 'geld', 'wirtschaft', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false,
    spieler: { x: ort.x, y: ort.y, blick: 0, tempo: 0 }, leute: o.leute ?? 0, dichte: o.dichte ?? 0 });
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.auto = null;
  if (!o.leute) T.N2.mit_benannten = false;
  T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  if (!o.ohneI) T.I = (o.IM || IM).verknuepfe({ W: T.W, G: T.G, Wi: T.Wi, N: T.N, Q: T.Q, L: T.L, daten: JSON.parse(JSON.stringify(ID0)), im_auto: () => !!T.auto, wohnungen: o.wohnungen, regeln: o.regeln });
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const laden = id => ID0.laeden.find(l => l.id === id);
const bar = T => { const B = T.G.stand('sp:bar'); return B.s + B.w; };
const kasse = (T, id) => { const B = T.G.stand('kasse:' + id); return B ? B.s + B.w : 0; };
const geld = (T, dm) => T.G.schoepfe('sp:bar', pf(dm), 's', 'entwickler');
const setze_bar = (T, p) => { const b = bar(T); if (b > 0) T.G.vernichte('sp:bar', b, 'auswaerts', { wie: 'schwarz_zuerst' }); if (p > 0) T.G.schoepfe('sp:bar', p, 's', 'entwickler'); };
// Wochentag nach der Regel der Wirtschaft (Tag 0 = Werktag): 0–4 werktag, 5 samstag, 6 sonntag
const typ = d => { const w = ((d % 7) + 7) % 7; return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; };
const tag_mit = (T, art) => { let d = Math.floor(T.W.uhr.t / SOLL.tag) + 1; while (typ(d) !== art) d++; return d; };
const zeit = (T, tag, minute, sek = 0) => { T.W.uhr.t = tag * SOLL.tag + minute * 60 + sek; };
// offen: mitten in der Öffnungszeit des nächsten Werktags
const offen = (T, L) => { const d = tag_mit(T, 'werktag'), a = L.auf.werktag; zeit(T, d, Math.floor((a[0] + a[1]) / 2)); return d; };
// Spieler d Meter vor dem Punkt P, mit freier Sicht in beide Richtungen
function vor(T, P, d = 0) { const s = sp(T); if (d === 0) { s.x = P.x; s.y = P.y; return true; }
  for (let k = 0; k < 64; k++) { const w = k * Math.PI / 32, x = P.x + d * Math.cos(w), y = P.y + d * Math.sin(w); if (T.N.frei(x, y, P.x, P.y) && T.N.frei(P.x, P.y, x, y)) { s.x = x; s.y = y; return true; } } return false; }
const zust = T => JSON.stringify([T.I.zustand(), bar(T), [...T.G.t.values()].map(x => [x.id, x.s, x.w])]);
const kg = T => T.I.gewicht();

// ---------- I1 Plätze, Gewicht, Tempo ----------
versuch(0, () => { (() => {
  const f = [], B = laden(SOLL.baumarkt);
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); const I = T.I;
    if (I.plaetze() !== SOLL.plaetze) f.push('ohne Tasche ' + I.plaetze() + ' Plätze');
    for (let k = 0; k < SOLL.plaetze; k++) { const r = I.kaufe('handschuhe'); if (!r.ok) f.push('Handschuhe ' + (k + 1) + ': ' + JSON.stringify(r)); }
    if (I.belegt() !== SOLL.plaetze) f.push('belegt ' + I.belegt());
    const z0 = zust(T), r5 = I.kaufe('handschuhe'); if (r5.ok || r5.grund !== 'kein_platz') f.push('5. ohne Tasche: ' + JSON.stringify(r5)); if (zust(T) !== z0) f.push('abgelehnter Kauf (kein Platz) ändert den Zustand');
    const rt = I.kaufe('tasche'); if (!rt.ok) { f.push('Tasche: ' + JSON.stringify(rt)); return; } if (I.plaetze() !== SOLL.plaetze_tasche || I.belegt() !== SOLL.plaetze) f.push('mit Tasche ' + I.plaetze() + ' Plätze, belegt ' + I.belegt());
    const z1 = zust(T), r2 = I.kaufe('tasche'); if (r2.ok || r2.grund !== 'hat_schon') f.push('zweite Tasche: ' + JSON.stringify(r2)); if (zust(T) !== z1) f.push('zweite Tasche ändert den Zustand');
    for (let k = SOLL.plaetze; k < SOLL.plaetze_tasche; k++) { const r = I.kaufe('sturmhaube'); if (!r.ok) f.push('Platz ' + (k + 1) + ' mit Tasche: ' + JSON.stringify(r)); }
    const z2 = zust(T), r9 = I.kaufe('sturmhaube'); if (r9.ok || r9.grund !== 'kein_platz') f.push('9. mit Tasche: ' + JSON.stringify(r9)); if (zust(T) !== z2) f.push('9. ändert den Zustand');
    const soll = 4 * SOLL.dinge.handschuhe.kg + 4 * SOLL.dinge.sturmhaube.kg + SOLL.dinge.tasche.kg; if (Math.abs(kg(T) - soll) > 1e-9) f.push('Gewicht ' + kg(T) + ' statt ' + soll); })();
  // Gewicht genau an der Grenze; Beute ein Platz je Stück; Tempo 1 bis 10 kg, 0,8 bei 20 kg, 0,6 bei 30 kg (gerade Linie), darüber nicht mehr
  (() => { const T = welt(); schritte(T, 1); const I = T.I;
    for (const [b, soll] of [[0, 1], [10, 1], [10.1, 1 - 0.4 * 0.1 / 20], [15, 0.9], [20, 0.8], [29.9, 1 - 0.4 * 19.9 / 20], [30, SOLL.tempo_max]]) { I.einziehen(); if (b > 0) { const r = I.packe_beute('platzhalter', b, 100); if (!r.ok) { f.push('Beute ' + b + ' kg: ' + JSON.stringify(r)); continue; } }
      if (Math.abs(kg(T) - b) > 1e-9) f.push('Gewicht ' + kg(T) + ' statt ' + b); if (Math.abs(I.tempo_faktor() - soll) > 1e-9) f.push('Tempo bei ' + b + ' kg: ' + I.tempo_faktor() + ' statt ' + soll); }
    const z0 = zust(T), r = I.packe_beute('platzhalter', 0.1, 1); if (r.ok || r.grund !== 'zu_schwer') f.push('über 30 kg: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('zu schwer ändert den Zustand');
    I.einziehen(); for (let k = 0; k < SOLL.plaetze; k++) I.packe_beute('platzhalter', 1, 1); if (I.belegt() !== SOLL.plaetze) f.push('Beute: ' + I.belegt() + ' Plätze für 4 Stück');
    const r5 = I.packe_beute('platzhalter', 1, 1); if (r5.ok || r5.grund !== 'kein_platz') f.push('5. Beute: ' + JSON.stringify(r5)); })();
  // Waffen aus Polizei II zählen beim Gewicht, nicht bei den Plätzen; mit Waffen über 30 kg nichts mehr dazu, Tempo bleibt bei 0,6
  (() => { const T = welt(); schritte(T, 1); const I = T.I; let s = 0;
    for (const [w, k] of Object.entries(SOLL.waffen_kg)) { T.Q.inventar.waffen.push(w); s += k; if (Math.abs(kg(T) - s) > 1e-9) f.push(w + ': Gewicht ' + kg(T) + ' statt ' + s); }
    if (I.belegt() !== 0) f.push('Waffen belegen ' + I.belegt() + ' Plätze'); if (Math.abs(I.tempo_faktor() - (1 - 0.4 * (s - 10) / 20)) > 1e-9) f.push('Tempo mit ' + s + ' kg Waffen: ' + I.tempo_faktor());
    T.Q.inventar.waffen.push('kalasch', 'sniper'); if (I.tempo_faktor() !== SOLL.tempo_max) f.push('über 30 kg: Tempo ' + I.tempo_faktor()); const r = I.packe_beute('platzhalter', 0.1, 1); if (r.ok) f.push('mit 33,8 kg Waffen noch Beute');
    MESS.push('alle elf Waffen: ' + s.toFixed(1) + ' kg'); })();
  pruef(PRUEF[0], f, '4 Plätze, mit Tasche 8 (Tasche ohne Platz, nur eine), der 5. und 9. abgelehnt ohne Änderung; 30,0 kg ja, 30,1 nein; Tempo 1 bei 10 kg, 0,8 bei 20, 0,6 bei 30; Waffen nur beim Gewicht; Beute ein Platz je Stück');
})(); });

// ---------- I2 Kaufen ----------
versuch(1, () => { (() => {
  const f = [];
  // je Laden der Daten jedes Ding seines Sortiments: Sortiment wie die Tabelle; Preis; Geld in die Kasse (normale Läden) oder nach auswärts (unter der Hand), Hehler 60 %
  let n = 0;
  for (const L of ID0.laeden) (() => { const soll = SOLL.sortiment[L.art]; if (!soll) { f.push(L.id + ': Art ' + L.art + ' nicht in der Tabelle'); return; }
    if (JSON.stringify([...L.sortiment].sort()) !== JSON.stringify([...soll].sort())) f.push(L.id + ': Sortiment ' + L.sortiment);
    const T = welt(); geld(T, 1000); offen(T, L); vor(T, L); schritte(T, 1); const I = T.I, udh = SOLL.unter_der_hand.includes(L.art), ant = L.id === SOLL.hehler_id ? SOLL.hehler : 1;
    for (const d of Object.keys(SOLL.dinge)) { if (d === 'tasche' && I.tasche) continue; const b0 = bar(T), k0 = kasse(T, L.id), e0 = T.ev.length, r = I.kaufe(d); schritte(T, 1);
      if (!soll.includes(d)) { if (r.ok) f.push(L.id + ' verkauft ' + d); continue; }
      const p = Math.round(pf(SOLL.dinge[d].dm) * ant); n++;
      if (!r.ok) { f.push(L.id + ' ' + d + ': ' + JSON.stringify(r)); continue; } if (r.betrag_pf !== p || r.laden !== L.id) f.push(L.id + ' ' + d + ': ' + JSON.stringify(r) + ' statt ' + p);
      if (b0 - bar(T) !== p) f.push(L.id + ' ' + d + ': Bargeld −' + (b0 - bar(T)) + ' statt ' + p); if (kasse(T, L.id) - k0 !== (udh ? 0 : p)) f.push(L.id + ' ' + d + ': Kasse +' + (kasse(T, L.id) - k0));
      const E = evs(T, 'ausruestung_gekauft', e0); if (E.length !== 1 || E[0].daten.laden !== L.id || E[0].daten.ding !== d || E[0].daten.betrag_pf !== p) f.push(L.id + ' ' + d + ': Ereignis ' + JSON.stringify(E.map(e => e.daten)));
      I.einziehen(); }
    const Pr = T.G.pruefe(); for (const [k, v] of Object.entries(Pr)) if (v) f.push(L.id + ': Geld ' + k + ' = ' + v); })();
  if (n < 20) f.push('Fall leer: ' + n + ' Käufe');
  // Ablehnungen am Baumarkt: jedes Mal der ganze Zustand gleich
  const B = laden(SOLL.baumarkt);
  const nein = (name, an, grund, ding = 'brecheisen') => (() => { const T = welt(); geld(T, 1000); offen(T, B); vor(T, B); schritte(T, 1); const leer = an(T); if (leer) { f.push(name + ': Fall leer'); return; }
    const z0 = zust(T), r = T.I.kaufe(ding); if (r.ok || r.grund !== grund) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + grund); if (zust(T) !== z0) f.push(name + ': Zustand geändert'); })();
  nein('3,1 m vor der Tür', T => !vor(T, B, SOLL.laden_m + 0.1), 'kein_laden');
  nein('Wand', T => { const fr = T.N.frei.bind(T.N); vor(T, B, 2); T.N.frei = (a, b, c, d) => false && fr(a, b, c, d); return false; }, 'kein_laden');
  nein('Wand nur vom Laden aus', T => { const fr = T.N.frei.bind(T.N); vor(T, B, 2); T.N.frei = (a, b, c, d) => (Math.abs(a - B.x) < 1e-9 && Math.abs(b - B.y) < 1e-9 ? false : fr(a, b, c, d)); return false; }, 'kein_laden');
  nein('Wand nur vom Spieler aus', T => { const fr = T.N.frei.bind(T.N); vor(T, B, 2); T.N.frei = (a, b, c, d) => (Math.abs(a - B.x) < 1e-9 && Math.abs(b - B.y) < 1e-9 ? fr(a, b, c, d) : false); return false; }, 'kein_laden');
  nein('falscher Laden (Elektro)', T => { const E = laden(SOLL.elektro_id); offen(T, E); vor(T, E); return false; }, 'kein_laden');
  nein('unbekannt', T => false, 'unbekannt', 'flex');
  nein('eine Minute vor der Öffnung', T => { const d = tag_mit(T, 'werktag'); zeit(T, d, B.auf.werktag[0] - 1, 59); return false; }, 'zu');
  nein('genau zum Schluss', T => { const d = tag_mit(T, 'werktag'); zeit(T, d, B.auf.werktag[1]); return false; }, 'zu');
  nein('Sonntag', T => { const d = tag_mit(T, 'sonntag'); zeit(T, d, 720); return false; }, 'zu');
  nein('im Auto', T => { T.auto = { id: 'test' }; return false; }, 'im_auto');
  nein('gesperrt (Krankenhaus)', T => { T.L.gesperrt = () => 'krankenhaus'; return false; }, 'krankenhaus');
  nein('ein Pfennig zu wenig', T => { setze_bar(T, pf(SOLL.dinge.brecheisen.dm) - 1); return false; }, 'kein_geld');
  nein('zu schwer', T => { T.I.packe_beute('platzhalter', SOLL.max_kg - SOLL.dinge.brecheisen.kg + 0.1, 1); return false; }, 'zu_schwer');
  // genau: 3,0 m, genau zur Öffnung, eine Minute vor Schluss, genau das Geld, genau 30 kg
  for (const [name, an] of [['3,0 m', T => !vor(T, B, SOLL.laden_m)], ['genau zur Öffnung', T => { zeit(T, tag_mit(T, 'werktag'), B.auf.werktag[0]); return false; }],
    ['eine Minute vor Schluss', T => { zeit(T, tag_mit(T, 'werktag'), B.auf.werktag[1] - 1, 59); return false; }], ['Samstag', T => { zeit(T, tag_mit(T, 'samstag'), B.auf.samstag[0] + 30); return false; }],
    ['genau das Geld', T => { setze_bar(T, pf(SOLL.dinge.brecheisen.dm)); return false; }], ['genau 30 kg', T => { T.I.packe_beute('platzhalter', SOLL.max_kg - SOLL.dinge.brecheisen.kg, 1); return false; }]]) (() => {
    const T = welt(); geld(T, 1000); offen(T, B); vor(T, B); schritte(T, 1); if (an(T)) { f.push(name + ': Fall leer'); return; } const r = T.I.kaufe('brecheisen'); if (!r.ok) f.push(name + ': ' + JSON.stringify(r)); })();
  // zwei Läden in Reichweite: der nächste mit dem Ding (Hehler 60 % gegen Waffenhändler voll – beide unter der Hand; hier der Baumarkt allein)
  pruef(PRUEF[1], f, n + ' Käufe in ' + ID0.laeden.length + ' Läden (Sortiment, Preis, Kasse oder auswärts, Hehler 60 %, Ereignis, Geld stimmt); abgelehnt ohne Änderung: 3,1 m, Wand (auch nur in eine Richtung), falscher Laden, unbekannt, vor der Öffnung, zum Schluss, Sonntag, Auto, gesperrt, 1 Pf zu wenig, zu schwer; genau 3,0 m, Öffnung, Schluss − 1 min, Samstag, Geld, 30 kg');
})(); });

// ---------- I3 Ablegen und holen ----------
versuch(2, () => { (() => {
  const f = [], B = laden(SOLL.baumarkt);
  const mit = (T, dinge) => { geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of dinge) { const r = T.I.kaufe(d); if (!r.ok) return false; } return true; };
  (() => { const T = welt(); if (!mit(T, ['brecheisen', 'seil', 'sturmhaube'])) { f.push('Unterschlupf: Fall leer'); return; } const S = T.Q.D.unterschlupfe[0];
    const al = T.I.ablagen(); if (!al.some(a => a.id === S.id) || al.length !== T.Q.D.unterschlupfe.length) f.push('Ablagen: ' + JSON.stringify(al.map(a => a.id)));
    if (!vor(T, S, SOLL.ablage_m + 0.1)) { f.push('3,1 m: Fall leer'); return; } const z0 = zust(T), r0 = T.I.lege_ab('brecheisen'); if (r0.ok || r0.grund !== 'keine_ablage') f.push('3,1 m: ' + JSON.stringify(r0)); if (zust(T) !== z0) f.push('3,1 m ändert den Zustand');
    vor(T, S, SOLL.ablage_m); const r = T.I.lege_ab('brecheisen'); if (!r.ok || r.ablage !== S.id) f.push('3,0 m: ' + JSON.stringify(r)); if (T.I.belegt() !== 2 || JSON.stringify(T.I.lager(S.id).map(x => x.d)) !== '["brecheisen"]') f.push('nach dem Ablegen: ' + T.I.belegt() + ' / ' + JSON.stringify(T.I.lager(S.id)));
    T.I.setze_auf(); const r2 = T.I.lege_ab('sturmhaube'); if (!r2.ok || T.I.auf) f.push('Sturmhaube abgelegt, aber noch auf: ' + JSON.stringify(r2));
    const z1 = zust(T), r3 = T.I.lege_ab('bolzenschneider'); if (r3.ok || r3.grund !== 'hat_nicht') f.push('nicht getragen: ' + JSON.stringify(r3)); if (zust(T) !== z1) f.push('hat_nicht ändert den Zustand');
    const z2 = zust(T), r4 = T.I.hole('bohrmaschine'); if (r4.ok || r4.grund !== 'nicht_da') f.push('holen, was nicht da ist: ' + JSON.stringify(r4)); if (zust(T) !== z2) f.push('nicht_da ändert den Zustand');
    const r5 = T.I.hole('brecheisen'); if (!r5.ok || T.I.lager(S.id).length !== 1 || !T.I.getragen.some(x => x.d === 'brecheisen')) f.push('holen: ' + JSON.stringify(r5));
    // holen ohne Platz und zu schwer
    for (let k = T.I.belegt(); k < SOLL.plaetze; k++) T.I.packe_beute('platzhalter', 1, 1); const z3 = zust(T), r6 = T.I.hole('sturmhaube'); if (r6.ok || r6.grund !== 'kein_platz') f.push('holen ohne Platz: ' + JSON.stringify(r6)); if (zust(T) !== z3) f.push('kein_platz ändert den Zustand');
    T.I.lege_ab('brecheisen'); T.I.einziehen(); T.I.packe_beute('platzhalter', SOLL.max_kg - SOLL.dinge.brecheisen.kg + 0.1, 1); const z4 = zust(T), r7 = T.I.hole('brecheisen'); if (r7.ok || r7.grund !== 'zu_schwer') f.push('holen zu schwer: ' + JSON.stringify(r7)); if (zust(T) !== z4) f.push('zu_schwer ändert den Zustand');
    T.auto = { id: 'x' }; T.I.einziehen(); const r8 = T.I.hole('brecheisen'); if (r8.ok || r8.grund !== 'im_auto') f.push('holen im Auto: ' + JSON.stringify(r8)); T.auto = null;
    T.L.gesperrt = () => 'gewahrsam'; const r9 = T.I.hole('brecheisen'); if (r9.ok || r9.grund !== 'gewahrsam') f.push('holen gesperrt: ' + JSON.stringify(r9)); })();
  // Wohnung über den Haken (Spur A); ohne Haken keine Wohnung; Tasche ablegen nur, wenn das Übrige ohne sie Platz hat
  (() => { const W1 = { id: 'W-test', x: 0, y: 0 }; const T = welt({ wohnungen: () => [W1] }); if (!mit(T, ['seil', 'tasche'])) { f.push('Wohnung: Fall leer'); return; } const q = sp(T); W1.x = q.x + 1; W1.y = q.y;
    if (!T.I.ablagen().some(a => a.id === W1.id)) f.push('Wohnung fehlt in den Ablagen'); const r = T.I.lege_ab('seil'); if (!r.ok || r.ablage !== W1.id) f.push('Wohnung: ' + JSON.stringify(r));
    for (let k = 0; k < SOLL.plaetze + 1; k++) T.I.packe_beute('platzhalter', 1, 1); const z0 = zust(T), rt = T.I.lege_ab('tasche'); if (rt.ok || rt.grund !== 'kein_platz') f.push('Tasche mit 5 Stück abgelegt: ' + JSON.stringify(rt)); if (zust(T) !== z0) f.push('Tasche: Zustand geändert');
    T.I.lege_ab('beute'); const rt2 = T.I.lege_ab('tasche'); if (!rt2.ok || T.I.tasche || T.I.plaetze() !== SOLL.plaetze) f.push('Tasche mit 4 Stück: ' + JSON.stringify(rt2)); })();
  (() => { const T = welt(); geld(T, 100); schritte(T, 1); const q = sp(T); const z0 = zust(T), r = T.I.lege_ab('beute'); if (r.ok) f.push('ohne Haken und fern vom Unterschlupf abgelegt');
    if (T.I.ablagen().length !== T.Q.D.unterschlupfe.length) f.push('ohne Haken ' + T.I.ablagen().length + ' Ablagen'); void q; void z0; })();
  // höchstens 40 Stück je Ablage
  (() => { const T = welt(); schritte(T, 1); const S = T.Q.D.unterschlupfe[1]; vor(T, S); let ok = 0; for (let k = 0; k < SOLL.ablage_max; k++) { T.I.packe_beute('platzhalter', 0.5, 1); if (T.I.lege_ab('beute').ok) ok++; }
    if (ok !== SOLL.ablage_max) f.push('nur ' + ok + ' abgelegt'); T.I.packe_beute('platzhalter', 0.5, 1); const z0 = zust(T), r = T.I.lege_ab('beute'); if (r.ok || r.grund !== 'voll') f.push('41.: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('voll ändert den Zustand'); })();
  pruef(PRUEF[2], f, 'Unterschlüpfe von Polizei II als Ablagen, 3,0 m ja, 3,1 m nein; Sturmhaube abgelegt ist ab; nicht getragen, nicht da, ohne Platz, zu schwer, im Auto, gesperrt abgelehnt ohne Änderung; Wohnung über den Haken, ohne Haken keine; Tasche nur, wenn das Übrige passt; 40 Stück, das 41. nicht');
})(); });

// ---------- I4 Festnahme und Tod ----------
versuch(3, () => { (() => {
  const f = [], B = laden(SOLL.baumarkt), S0 = () => null;
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of ['tasche', 'brecheisen', 'sturmhaube', 'seil']) T.I.kaufe(d); T.I.packe_beute('platzhalter', 3, 50000); T.I.setze_auf();
    const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.lege_ab('seil'); const vorher = JSON.parse(JSON.stringify(T.I.getragen)), e0 = T.ev.length; T.Q.inventar.waffen.push('pistole');
    T.Q.festnahme(); schritte(T, 2); const Gw = T.Q.gewahrsam; if (!Gw) { f.push('Festnahme: Fall leer'); return; }
    const ez = Gw.eingezogen.ausruestung; if (!ez || JSON.stringify(ez.getragen) !== JSON.stringify(vorher) || ez.tasche !== true) f.push('eingezogen: ' + JSON.stringify(ez) + ' statt ' + JSON.stringify(vorher));
    if (T.I.getragen.length || T.I.tasche || T.I.auf || T.I.belegt()) f.push('nach der Festnahme noch getragen: ' + JSON.stringify(T.I.getragen));
    if (Gw.eingezogen.waffen !== 1) f.push('Waffen nicht wie vorher eingezogen: ' + Gw.eingezogen.waffen);
    const E = evs(T, 'festnahme', e0); if (E.length !== 1 || !E[0].daten.eingezogen.ausruestung) f.push('Ereignis festnahme ohne Ausrüstung');
    if (JSON.stringify(T.I.lager(S.id).map(x => x.d)) !== '["seil"]') f.push('Abgelegtes eingezogen: ' + JSON.stringify(T.I.lager(S.id))); void S0; })();
  // ohne Inventar ist die Festnahme wie vorher: dieselben Felder in eingezogen
  (() => { const T = welt({ ohneI: true }); schritte(T, 1); T.Q.inventar.waffen.push('pistole'); T.Q.festnahme(); const ez = T.Q.gewahrsam && T.Q.gewahrsam.eingezogen; if (!ez) { f.push('ohne Inventar: Fall leer'); return; }
    if (JSON.stringify(Object.keys(ez).sort()) !== JSON.stringify(['liste', 'uniform', 'waffen', 'ware'])) f.push('ohne Inventar: eingezogen ' + JSON.stringify(Object.keys(ez))); })();
  // Tod über Leben: Getragenes weg (eine Runde später), Abgelegtes bleibt
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of ['brecheisen', 'sturmhaube', 'tasche']) T.I.kaufe(d); T.I.setze_auf(); const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.lege_ab('brecheisen');
    const r = T.L.schaden(500, 'schuss'); if (!r || !r.tot) { f.push('Tod: Fall leer ' + JSON.stringify(r)); return; } schritte(T, 2);
    if (T.I.getragen.length || T.I.tasche || T.I.auf) f.push('nach dem Tod noch getragen: ' + JSON.stringify(T.I.getragen) + ' Tasche ' + T.I.tasche); if (T.I.lager(S.id).length !== 1) f.push('nach dem Tod Ablage ' + JSON.stringify(T.I.lager(S.id)));
    if (T.I.z.verloren !== 1) f.push('Zähler verloren ' + T.I.z.verloren); })();
  pruef(PRUEF[3], f, 'Festnahme über Polizei II: alles Getragene (mit Tasche und Beute) in eingezogen.ausruestung und im Ereignis, danach leer, Waffen wie vorher, Abgelegtes bleibt; ohne Inventar dieselben Felder wie vorher; Tod: Getragenes weg, Abgelegtes bleibt');
})(); });

// ---------- I5 Verdächtig ----------
versuch(4, () => { (() => {
  const f = [], B = laden(SOLL.baumarkt);
  (() => { const T = welt(); const A = lade('npc').ARTEN.verdaechtig; if (!A || A.hoeren !== SOLL.art.hoeren || A.sehen !== SOLL.art.sehen || A.schwere !== SOLL.art.schwere || A.klasse !== SOLL.art.klasse) f.push('Art verdaechtig in NPC I: ' + JSON.stringify(A)); void T; })();
  const mit = (T, dinge) => { geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of dinge) if (!T.I.kaufe(d).ok) return false; schritte(T, 1); return true; };
  // Sturmhaube auf: sofort ein Ereignis am Spieler, dann genau alle 30 s; ab: keines mehr
  (() => { const T = welt(); if (!mit(T, ['sturmhaube'])) { f.push('Sturmhaube: Fall leer'); return; } const z0 = zust(T), r0 = (() => { const I2 = T.I; return I2.setze_ab(); })(); if (r0.ok) f.push('ab, obwohl nicht auf'); if (zust(T) !== z0) f.push('setze_ab ohne auf ändert den Zustand');
    const e0 = T.ev.length; schritte(T, 3); if (evs(T, 'verdaechtig', e0).length) f.push('Sturmhaube in der Tasche: verdächtig');
    const e1 = T.ev.length, r = T.I.setze_auf(); if (!r.ok || !T.I.auf) { f.push('aufsetzen: ' + JSON.stringify(r)); return; } schritte(T, 2); let E = evs(T, 'verdaechtig', e1);
    const s = sp(T); if (E.length !== 1 || E[0].von !== 'spieler' || E[0].reichweite !== 0 || Math.abs(E[0].x - s.x) > 1e-9 || Math.abs(E[0].y - s.y) > 1e-9 || !(E[0].daten.was || []).includes('sturmhaube')) f.push('erstes Ereignis: ' + JSON.stringify(E.map(e => [e.von, e.reichweite, e.daten])));
    schritte(T, rd(SOLL.verdacht_s) - 3); if (evs(T, 'verdaechtig', e1).length !== 1) f.push('vor 30 s schon ' + evs(T, 'verdaechtig', e1).length); schritte(T, 3); if (evs(T, 'verdaechtig', e1).length !== 2) f.push('nach 30 s ' + evs(T, 'verdaechtig', e1).length + ' Ereignisse');
    const r2 = T.I.setze_ab(); if (!r2.ok || T.I.auf) f.push('absetzen: ' + JSON.stringify(r2)); const e2 = T.ev.length; schritte(T, rd(SOLL.verdacht_s * 2)); if (evs(T, 'verdaechtig', e2).length) f.push('nach dem Absetzen verdächtig');
    // wieder auf: sofort (die Zeit fängt neu an)
    const e3 = T.ev.length; T.I.setze_auf(); schritte(T, 2); if (evs(T, 'verdaechtig', e3).length !== 1) f.push('wieder auf: ' + evs(T, 'verdaechtig', e3).length); })();
  (() => { const T = welt(); schritte(T, 1); const z0 = zust(T), r = T.I.setze_auf(); if (r.ok || r.grund !== 'keine_sturmhaube') f.push('aufsetzen ohne Sturmhaube: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('keine_sturmhaube ändert den Zustand'); })();
  // großes Werkzeug ohne Tasche ja (jedes), mit Tasche nein; kleine Dinge nein
  for (const d of Object.keys(SOLL.dinge)) (() => { if (d === 'tasche') return; const T = welt(); if (!mit(T, [d])) { f.push(d + ': Fall leer'); return; } const e0 = T.ev.length; schritte(T, 3); const n = evs(T, 'verdaechtig', e0).length;
    if (SOLL.dinge[d].gross ? n !== 1 : n !== 0) f.push(d + ' ohne Tasche: ' + n + ' Ereignisse'); if (n && !evs(T, 'verdaechtig', e0)[0].daten.was.includes(d)) f.push(d + ': nicht in was');
    if (!T.I.kaufe('tasche').ok) { f.push(d + ': Tasche nicht gekauft'); return; } schritte(T, 1); const e1 = T.ev.length; schritte(T, rd(SOLL.verdacht_s) + 3); if (evs(T, 'verdaechtig', e1).length) f.push(d + ' mit Tasche verdächtig'); })();
  // nicht im Auto, nicht gesperrt (drinnen, Gewahrsam) – und sofort, sobald das vorbei ist
  for (const [name, an, aus] of [['im Auto', T => { T.auto = { id: 'x' }; }, T => { T.auto = null; }], ['gesperrt', T => { T.L.gesperrt = () => 'drinnen'; }, T => { T.L.gesperrt = () => null; }]]) (() => {
    const T = welt(); if (!mit(T, ['sturmhaube'])) { f.push(name + ': Fall leer'); return; } T.I.setze_auf(); an(T); const e0 = T.ev.length; schritte(T, rd(SOLL.verdacht_s) + 3); if (evs(T, 'verdaechtig', e0).length) f.push(name + ': verdächtig');
    aus(T); const e1 = T.ev.length; schritte(T, 2); if (evs(T, 'verdaechtig', e1).length !== 1) f.push(name + ' vorbei: ' + evs(T, 'verdaechtig', e1).length + ' Ereignisse'); })();
  // ein Läufer in 15 m mit Sicht sieht es; Polizei I hat danach die Tat
  (() => { const T = welt({ leute: 1.5, dichte: 1 }); schritte(T, rd(3)); if (!mit(T, ['sturmhaube'])) { f.push('Zeugen: Fall leer'); return; } const s = sp(T); s.x = SOLL.meile.x; s.y = SOLL.meile.y; schritte(T, 1); let m = null;
    // ein Läufer auf einem geraden Gehwegstück nahe der Meile, der Spieler 8 m weiter auf demselben Stück (freie Sicht geprüft)
    for (const q of T.F.gehwege.filter(q => q.l >= 12 && (!T.F.K[q.i] || T.F.K[q.i][2] === 'gehweg')).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)).slice(0, 40)) {
      const h = T.F.neu(q.i, 10, true), ph = T.F.lage(h); T.F.entferne(h, 'test'); const c = T.F.neu(q.i, 2, true), pc = T.F.lage(c);
      if (Math.hypot(ph.x - pc.x, ph.y - pc.y) > 6 && T.N.frei(pc.x, pc.y, ph.x, ph.y) && T.N.frei(ph.x, ph.y, pc.x, pc.y)) { m = c; m.v = 0; s.x = ph.x; s.y = ph.y; break; } T.F.entferne(c, 'test'); }
    if (!m) { f.push('Zeugen: kein Läufer'); return; } m.npc = Object.assign({}, m.npc || {}, { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 10, jaehzorn: 50, gesetz: 100 }); m.v = 0;
    const t0 = T.P.taten.size; T.I.setze_auf(); schritte(T, rd(2)); const taten = [...T.P.taten.values()].filter(x => x.art === 'verdaechtig');
    if (!taten.length || T.P.taten.size === t0) f.push('Polizei I ohne Tat verdaechtig'); if (!T.N.r.has(m.nr) && !T.N.zeugen.some(z => z.nr === m.nr)) f.push('Läufer in Sicht reagiert nicht');
    MESS.push('Sturmhaube vor einem Läufer: Reaktion ' + ((T.N.r.get(m.nr) || {}).art || '–') + ', Taten ' + taten.length); })();
  pruef(PRUEF[4], f, 'Art verdaechtig in NPC I (sehen 20, hören 0, Schwere 1, verbrechen); Sturmhaube auf: sofort, dann alle 30 s, ab: keines, wieder auf: sofort; großes Werkzeug ohne Tasche ja, mit Tasche nein, Kleines nie; nicht im Auto, nicht gesperrt; Läufer reagiert, Polizei I hat die Tat');
})(); });

// ---------- I6 Gleichlauf, Zustand, Langlauf ----------
versuch(5, () => { (() => {
  const f = [], B = laden(SOLL.baumarkt);
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5 }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneI: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'inventar' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Inventar (ohne Sichtbares) anders'); }
    if (n < 8) f.push('Fall leer: ' + n + ' Systeme'); })();
  (() => { const lauf = () => { const T = welt({ leute: 1, dichte: 0.5 }); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of ['brecheisen', 'sturmhaube', 'tasche']) T.I.kaufe(d); T.I.setze_auf(); schritte(T, rd(40)); return T.W.pruefsumme() + ':' + JSON.stringify(T.I.zustand()); };
    const a = lauf(), b = lauf(); if (a !== b) f.push('Prüfsumme zweimal verschieden'); })();
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of ['brecheisen', 'sturmhaube']) T.I.kaufe(d); T.I.packe_beute('platzhalter', 2, 700); const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.packe_beute('platzhalter', 1, 1); T.I.lege_ab('beute'); T.I.setze_auf(); schritte(T, 3);
    const I = T.I, z0 = JSON.stringify(I.zustand()); let n = 0;
    for (const [name, an] of [['echte Zeit', () => { I.echt += 1; return () => I.echt -= 1; }], ['Ding', () => { const v = I.getragen[0].d; I.getragen[0].d = 'seil'; return () => I.getragen[0].d = v; }], ['Anzahl', () => { I.getragen.push({ d: 'seil' }); return () => I.getragen.pop(); }],
      ['Beute-Gewicht', () => { const b = I.getragen.find(x => x.d === 'beute'); b.kg += 1; return () => b.kg -= 1; }], ['Beute-Wert', () => { const b = I.getragen.find(x => x.d === 'beute'); b.wert_pf += 1; return () => b.wert_pf -= 1; }],
      ['Tasche', () => { I.tasche = !I.tasche; return () => I.tasche = !I.tasche; }], ['auf', () => { I.auf = !I.auf; return () => I.auf = !I.auf; }], ['nächster Verdacht', () => { I.verdacht_bis += 1; return () => I.verdacht_bis -= 1; }],
      ['Lager', () => { I.lager_von(S.id).push({ d: 'seil' }); return () => I.lager_von(S.id).pop(); }], ['Wartende', () => { I.warte.push({ art: 'x' }); return () => I.warte.pop(); }], ['Zähler', () => { I.z.gekauft++; return () => I.z.gekauft--; }]]) {
      const zur = an(); n++; if (JSON.stringify(I.zustand()) === z0) f.push('Zustand ohne ' + name); zur(); }
    if (JSON.stringify(I.zustand()) !== z0) f.push('Zustand nach dem Zurücksetzen anders');
    for (const [name, an] of [['zu viele Stück', () => { const a = I.getragen.slice(); for (let k = 0; k < 9; k++) I.getragen.push({ d: 'handschuhe' }); return () => { I.getragen = a; }; }], ['zu schwer', () => { const b = I.getragen.find(x => x.d === 'beute'); b.kg += 40; return () => b.kg -= 40; }],
      ['auf ohne Sturmhaube', () => { const a = I.getragen.slice(); I.getragen = I.getragen.filter(x => x.d !== 'sturmhaube'); I.auf = true; return () => { I.getragen = a; }; }], ['unbekanntes Ding', () => { I.getragen.push({ d: 'flex' }); return () => I.getragen.pop(); }], ['Ablage zu voll', () => { const L = I.lager_von(S.id), a = L.length; for (let k = 0; k < 41; k++) L.push({ d: 'seil' }); return () => { L.length = a; }; }]]) {
      const zur = an(); const p = I.pruefe(); if (!Object.values(p).some(v => v)) f.push('Selbstprüfung sieht ' + name + ' nicht'); zur(); }
    if (Object.values(I.pruefe()).some(v => v)) f.push('Selbstprüfung ohne Fehler meldet ' + JSON.stringify(I.pruefe())); })();
  // Langlauf: 6 echte Minuten an der Meile mit Leuten, Sturmhaube auf und Brecheisen ohne Tasche; Selbstprüfungen aller Kerne; Zahl der Ereignisse
  (() => { const T = welt({ saat: 9, leute: 2, dichte: 1, stunde: 12 }); geld(T, 2000); const tag = offen(T, B); vor(T, B); schritte(T, 1); T.I.kaufe('brecheisen'); T.I.kaufe('sturmhaube'); T.I.setze_auf(); const s = sp(T); s.x = SOLL.meile.x; s.y = SOLL.meile.y; void tag;
    const e0 = T.ev.length, p0 = T.P.fahndung.punkte; let fehler = 0; for (let k = 0; k < 360; k++) { schritte(T, RD); if (k % 20 === 0) for (const [n_, v] of [...Object.entries(T.I.pruefe()), ...Object.entries(T.N.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 6) f.push('Sekunde ' + k + ': ' + n_ + ' = ' + v); } }
    const n = evs(T, 'verdaechtig', e0).length, soll = 360 / SOLL.verdacht_s + 1; if (Math.abs(n - soll) > 1) f.push('Langlauf: ' + n + ' Ereignisse statt ' + soll); if (fehler) f.push(fehler + ' Fehler der Selbstprüfungen');
    MESS.push('Langlauf 6 echte Minuten an der Meile mit Sturmhaube und Brecheisen: ' + n + ' Ereignisse verdächtig, ' + [...T.P.taten.values()].filter(x => x.art === 'verdaechtig' && x.gemeldet).length + ' gemeldet, Fahndungspunkte ' + p0 + ' → ' + T.P.fahndung.punkte + ', Stufe ' + T.P.fahndung.stufe); })();
  (() => { let n = 0; for (const d of SOLL.unberuehrt) { n++; let alt = null; try { alt = cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } if (!fs.readFileSync(path.join(ROOT, d)).equals(alt)) f.push(d + ': geändert'); }
    const ohne = s => { const a = s.indexOf('AUSBAU-C Anfang (Paket C8'); if (a < 0) return s; const z0 = s.lastIndexOf('\n', a) + 1, e = s.indexOf('AUSBAU-C Ende', a); if (e < 0) return s; const z1 = s.indexOf('\n', e) + 1; return ohne(s.slice(0, z0) + s.slice(z1)); };
    for (const d of SOLL.markiert) { n++; let alt = null; try { alt = cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }).toString(); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } const neu = fs.readFileSync(path.join(ROOT, d), 'utf8');
      if (ohne(neu) !== alt) f.push(d + ': außerhalb des Blocks AUSBAU-C (Paket C8) geändert'); if (neu === alt) f.push(d + ': Block AUSBAU-C (Paket C8) fehlt'); }
    MESS.push(n + ' Dateien geprüft (' + SOLL.markiert.length + ' nur im Block C8 geändert)'); })();
  pruef(PRUEF[5], f, 'alle Systeme mit Inventar (ohne Sichtbares) gleich wie ohne; Prüfsumme zweimal gleich; jedes Feld im Zustand; Selbstprüfung sieht fünf kaputte Stände; Langlauf 6 echte Minuten; Kerne unverändert, npc.js und polizei2.js nur im Block C8');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--kern') && fs.existsSync(path.join(__dirname, 'k3-inventar-mutationen.cjs'))) {
  const MU = require('./k3-inventar-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'inventar-mut-'));
  log('Gegenproben (Mutationen, test/k3-inventar-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    const p = cp.spawn(process.execPath, [__filename, '--mutation', '--kern', fdat]); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/inventar-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
