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
const K3 = lade('fundament'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss');
const log = MUT ? () => {} : console.log;
const PRUEF = ['I1 Plätze, Gewicht, Tempo', 'I2 Kaufen', 'I3 Ablegen und holen', 'I4 Festnahme und Tod', 'I5 Verdächtig', 'I6 Gleichlauf, Zustand, Langlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  dinge: { brecheisen: { dm: 28, kg: 1.8, gross: true }, bolzenschneider: { dm: 65, kg: 2.5, gross: true }, bohrmaschine: { dm: 129, kg: 2.2, gross: true },
    sturmhaube: { dm: 12, kg: 0.1, gross: false }, handschuhe: { dm: 8, kg: 0.2, gross: false }, seil: { dm: 19, kg: 1.5, gross: true }, tasche: { dm: 35, kg: 0.8, gross: false } },
  plaetze: 4, plaetze_tasche: 8, max_kg: 30, tempo_ab_kg: 10, tempo_max: 0.6,
  waffen_kg: { pistole: 1.0, revolver: 1.2, mp: 3.0, flinte: 3.5, abgesaegt: 2.5, kalasch: 4.3, sniper: 6.0, baseball: 1.0, messer: 0.2, schlagring: 0.2, machete: 0.8 },
  laden_m: 3, ablage_m: 3, ablage_max: 40, hehler: 0.6, verdacht_s: 60, haende: 2, ware_kg: 0.5, beute_gross_pf: 500000, beute_klein_kg: 2,   // Fassung 4: Grenze für die ganze getragene Beute; ein Stück über 2 kg braucht immer die Tasche
  spezial: ['tresorbohrer', 'sprengmittel'],   // Fassung 3: nur Platzhalter, nicht kaufbar (Spezialhändler über Kontakte – ruht mit den Heists)
  spezial_dinge: { tresorbohrer: { kg: 35, gross: true }, sprengmittel: { kg: 1, gross: false } },   // Fassung 4 (zweiter Prüfer F3, Befund 4): Tresorbohrer über 30 kg – nicht zu tragen (Transportauto)
  art: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' }, polizei_schwere: { verdaechtig: 0, vermummt: 0 }, gesehen_mal: 2,
  sortiment: { baumarkt: ['brecheisen', 'bolzenschneider', 'bohrmaschine', 'sturmhaube', 'handschuhe', 'seil', 'tasche'], elektro: ['bohrmaschine'],
    pfandhaus: ['brecheisen', 'bolzenschneider', 'bohrmaschine', 'sturmhaube', 'tasche', 'handschuhe'], hafenkneipe: ['sturmhaube', 'handschuhe'] },
  unter_der_hand: ['pfandhaus', 'hafenkneipe'], baumarkt: 'L001', hehler_id: 'L145', waffen_id: 'L007', elektro_id: 'L081',
  meile: { x: 500, y: 1615 }, runden_je_s: 30, tag: 86400, alt: '5c7009a', alt_je: { 'src/k3/szenen.js': '791edda',   // Lauf 10: szenen.js Fassung 6 (nach dem zweiten Prüfer; vorher 32e3ade, Fassung 5)
    'src/k3/crews.js': '273af8b' },   // Lauf 7: szenen.js Fassung 3 (Ort 100 m); Lauf 8: szenen.js Fassung 4, crews.js Fassung 3 – gegen diesen Stand gleich
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/npc2.js', 'src/k3/leben.js', 'src/k3/nahkampf.js',
    'src/k3/schuss.js', 'src/k3/kampfreaktion.js', 'src/k3/crews.js', 'src/k3/szenen.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js',
    'tools/welt_motor.html', 'dist/der-block-karte3.html'],
  markiert: ['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/polizei2.js']   // nur der Block „AUSBAU-C Anfang (Paket C8“ … „AUSBAU-C Ende“ darf neu sein
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD), pf = dm => Math.round(dm * 100);
const ID0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/inventar-daten.json'), 'utf8'));
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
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
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L, Q: T.Q, im_auto: () => !!T.auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto: () => !!T.auto });
  if (!o.ohneI) T.I = (o.IM || IM).verknuepfe({ W: T.W, G: T.G, Wi: o.ohneWi ? null : T.Wi, N: T.N, Q: T.Q, L: T.L, P: T.P, S: T.S, daten: o.daten || JSON.parse(JSON.stringify(ID0)), im_auto: () => !!T.auto, wohnungen: o.wohnungen, regeln: o.regeln });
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
// Fassung 3: Beute zählt erst ab 5 000 DM und braucht dann eine Tasche – die Fälle mit „Beute als Last“ packen große Beute in eine Tasche (Tasche zählt beim Gewicht mit)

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
  // Fassung 3 (Projektinhaber 29.11., „Erst ab großer Beute“): kleine Beute (unter 5 000 DM) ohne Platz und Gewicht; ab genau 5 000 DM nur mit Tasche, dann ein Platz und ihr Gewicht
  (() => { const T = welt(); schritte(T, 1); const I = T.I, G = SOLL.beute_gross_pf;
    const r1 = I.packe_beute('klein', 1.5, G - 1); if (!r1.ok || I.belegt() !== 0 || kg(T) !== 0 || I.tempo_faktor() !== 1) f.push('kleine Beute: ' + JSON.stringify(r1) + ', Plätze ' + I.belegt() + ', ' + kg(T) + ' kg');
    const z0 = zust(T), r2 = I.packe_beute('gross', 12, G); if (r2.ok || r2.grund !== 'braucht_tasche') f.push('große Beute ohne Tasche: ' + JSON.stringify(r2)); if (zust(T) !== z0) f.push('braucht_tasche ändert den Zustand');
    // Fassung 4: die Grenze gilt für alles Getragene – mit der großen zählt auch die kleine (Platz und Gewicht)
    I.tasche = true; const r3 = I.packe_beute('gross', 12, G); if (!r3.ok || I.belegt() !== 2 || Math.abs(kg(T) - 12 - 1.5 - SOLL.dinge.tasche.kg) > 1e-9) f.push('große Beute mit Tasche: ' + JSON.stringify(r3) + ', Plätze ' + I.belegt() + ', ' + kg(T) + ' kg');
    if (!(I.tempo_faktor() < 1)) f.push('große Beute macht nicht langsamer'); MESS.push('Beute 12 kg ab 5 000 DM: Tempo ' + I.tempo_faktor().toFixed(3)); })();
  // Fassung 4 (zweiter Prüfer über Fassung 3, Befund 1): viele kleine Stücke zusammen ab 5 000 DM brauchen die Tasche – genau an der Grenze der Summe, 1 Pf darunter nicht
  for (const [w1, w2, gross] of [[250000, 249999, false], [250000, 250000, true], [499999, 1, true], [1, 1, false]]) (() => { const T = welt(); schritte(T, 1); const I = T.I;
    I.packe_beute('a', 1, w1); const z0 = zust(T), r = I.packe_beute('b', 1, w2);
    if (gross) { if (r.ok || r.grund !== 'braucht_tasche') f.push('Summe ' + (w1 + w2) + ' Pf ohne Tasche: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('Summe: braucht_tasche ändert den Zustand');
      I.tasche = true; const r2 = I.packe_beute('b', 1, w2); if (!r2.ok || I.belegt() !== 2 || Math.abs(kg(T) - 2 - SOLL.dinge.tasche.kg) > 1e-9) f.push('Summe ' + (w1 + w2) + ' Pf mit Tasche: ' + JSON.stringify(r2) + ', Plätze ' + I.belegt() + ', ' + kg(T) + ' kg'); }
    else if (!r.ok || I.belegt() !== 0 || kg(T) !== 0) f.push('Summe ' + (w1 + w2) + ' Pf: ' + JSON.stringify(r) + ', Plätze ' + I.belegt() + ', ' + kg(T) + ' kg'); })();
  (() => { const T = welt(); schritte(T, 1); const I = T.I; let n = 0; for (let k = 0; k < 20; k++) if (I.packe_beute('ring', 0.1, 499999).ok) n++; if (n !== 1) f.push('20 Stücke zu 4 999,99 DM ohne Tasche: ' + n + ' eingepackt'); })();
  // Fassung 4 (Befund 2): ein Stück über 2 kg ist nie „kleine Beute“ – braucht die Tasche, zählt Platz und Gewicht; genau 2 kg nicht; zu schwer bleibt zu schwer
  for (const [k_, gross] of [[SOLL.beute_klein_kg, false], [SOLL.beute_klein_kg + 0.1, true], [500, true]]) (() => { const T = welt(); schritte(T, 1); const I = T.I, z0 = zust(T), r = I.packe_beute('schwer', k_, 100);
    if (!gross) { if (!r.ok || I.belegt() !== 0 || kg(T) !== 0) f.push('Beute ' + k_ + ' kg: ' + JSON.stringify(r) + ', ' + kg(T) + ' kg'); return; }
    if (r.ok || r.grund !== 'braucht_tasche') f.push('Beute ' + k_ + ' kg ohne Tasche: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('schwere Beute ändert den Zustand');
    I.tasche = true; const z1 = zust(T), r2 = I.packe_beute('schwer', k_, 100);
    if (k_ > SOLL.max_kg) { if (r2.ok || r2.grund !== 'zu_schwer' || zust(T) !== z1) f.push('Beute ' + k_ + ' kg mit Tasche: ' + JSON.stringify(r2)); }
    else if (!r2.ok || I.belegt() !== 1 || Math.abs(kg(T) - k_ - SOLL.dinge.tasche.kg) > 1e-9) f.push('Beute ' + k_ + ' kg mit Tasche: ' + JSON.stringify(r2) + ', ' + kg(T) + ' kg'); })();
  // Gewicht genau an der Grenze; Beute ein Platz je Stück; Tempo 1 bis 10 kg, 0,8 bei 20 kg, 0,6 bei 30 kg (gerade Linie), darüber nicht mehr
  (() => { const T = welt(); schritte(T, 1); const I = T.I;
    for (const [b, soll] of [[0, 1], [10, 1], [10.1, 1 - 0.4 * 0.1 / 20], [15, 0.9], [20, 0.8], [29.9, 1 - 0.4 * 19.9 / 20], [30, SOLL.tempo_max]]) { I.einziehen(); if (b > 0) { I.tasche = true; const r = I.packe_beute('platzhalter', b - SOLL.dinge.tasche.kg, SOLL.beute_gross_pf); if (!r.ok) { f.push('Beute ' + b + ' kg: ' + JSON.stringify(r)); continue; } }
      if (Math.abs(kg(T) - b) > 1e-9) f.push('Gewicht ' + kg(T) + ' statt ' + b); if (Math.abs(I.tempo_faktor() - soll) > 1e-9) f.push('Tempo bei ' + b + ' kg: ' + I.tempo_faktor() + ' statt ' + soll); }
    const z0 = zust(T), r = I.packe_beute('platzhalter', 0.1, SOLL.beute_gross_pf); if (r.ok || r.grund !== 'zu_schwer') f.push('über 30 kg: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('zu schwer ändert den Zustand');
    I.einziehen(); I.tasche = true; for (let k = 0; k < SOLL.plaetze_tasche; k++) I.packe_beute('platzhalter', 1, SOLL.beute_gross_pf); if (I.belegt() !== SOLL.plaetze_tasche) f.push('Beute: ' + I.belegt() + ' Plätze für 8 große Stücke');
    const r5 = I.packe_beute('platzhalter', 1, SOLL.beute_gross_pf); if (r5.ok || r5.grund !== 'kein_platz') f.push('9. große Beute: ' + JSON.stringify(r5)); })();
  // Waffen aus Polizei II zählen beim Gewicht, nicht bei den Plätzen; mit Waffen über 30 kg nichts mehr dazu, Tempo bleibt bei 0,6
  (() => { const T = welt(); schritte(T, 1); const I = T.I; let s = 0;
    for (const [w, k] of Object.entries(SOLL.waffen_kg)) { T.Q.inventar.waffen.push(w); s += k; if (Math.abs(kg(T) - s) > 1e-9) f.push(w + ': Gewicht ' + kg(T) + ' statt ' + s); }
    if (I.belegt() !== 0) f.push('Waffen belegen ' + I.belegt() + ' Plätze'); if (Math.abs(I.tempo_faktor() - (1 - 0.4 * (s - 10) / 20)) > 1e-9) f.push('Tempo mit ' + s + ' kg Waffen: ' + I.tempo_faktor());
    T.Q.inventar.waffen.push('kalasch', 'sniper'); if (I.tempo_faktor() !== SOLL.tempo_max) f.push('über 30 kg: Tempo ' + I.tempo_faktor()); I.tasche = true; const r = I.packe_beute('platzhalter', 0.1, SOLL.beute_gross_pf); if (r.ok || r.grund !== 'zu_schwer') f.push('mit 33,8 kg Waffen noch Beute');
    MESS.push('alle elf Waffen: ' + s.toFixed(1) + ' kg'); })();
  // Gewicht je Ding genau (mit Tasche, Hände frei): jeder Kauf erhöht das Gewicht um das Soll des Dings
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); const I = T.I; I.kaufe('tasche'); for (const d of Object.keys(SOLL.dinge)) { if (d === 'tasche') continue; const k0 = kg(T), r = I.kaufe(d);
      if (!r.ok) { f.push('Gewicht ' + d + ': ' + JSON.stringify(r)); continue; } if (Math.abs(kg(T) - k0 - SOLL.dinge[d].kg) > 1e-9) f.push(d + ' wiegt ' + (kg(T) - k0).toFixed(3) + ' statt ' + SOLL.dinge[d].kg); } })();
  // Fassung 2: ohne Tasche höchstens zwei große Dinge (zwei Hände), mit Tasche mehr; Ware aus Polizei II wiegt 0,5 kg je Einheit
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); const I = T.I; for (const d of ['brecheisen', 'seil']) if (!I.kaufe(d).ok) f.push('Hände: ' + d);
    const z0 = zust(T), r = I.kaufe('bolzenschneider'); if (r.ok || r.grund !== 'haende_voll') f.push('drittes großes Ding ohne Tasche: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('haende_voll ändert den Zustand');
    if (!I.kaufe('handschuhe').ok) f.push('kleines Ding neben zwei großen abgelehnt'); I.kaufe('tasche'); const r2 = I.kaufe('bolzenschneider'); if (!r2.ok) f.push('drittes großes Ding mit Tasche: ' + JSON.stringify(r2));
    const k0 = kg(T); T.Q.inventar.ware = 3; if (Math.abs(kg(T) - k0 - 3 * SOLL.ware_kg) > 1e-9) f.push('Ware: ' + (kg(T) - k0) + ' kg für 3 Einheiten'); })();
  pruef(PRUEF[0], f, 'zwei große Dinge ohne Tasche (drittes: Hände voll, ohne Änderung), mit Tasche mehr; Ware 0,5 kg je Einheit; 4 Plätze, mit Tasche 8 (Tasche ohne Platz, nur eine), der 5. und 9. abgelehnt ohne Änderung; 30,0 kg ja, 30,1 nein; Tempo 1 bei 10 kg, 0,8 bei 20, 0,6 bei 30; Waffen nur beim Gewicht; Beute ein Platz je Stück');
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
  nein('zu schwer', T => { T.I.tasche = true; T.I.packe_beute('platzhalter', SOLL.max_kg - SOLL.dinge.brecheisen.kg - SOLL.dinge.tasche.kg + 0.1, SOLL.beute_gross_pf); return false; }, 'zu_schwer');
  // genau: 3,0 m, genau zur Öffnung, eine Minute vor Schluss, genau das Geld, genau 30 kg
  for (const [name, an] of [['3,0 m', T => !vor(T, B, SOLL.laden_m)], ['genau zur Öffnung', T => { zeit(T, tag_mit(T, 'werktag'), B.auf.werktag[0]); return false; }],
    ['eine Minute vor Schluss', T => { zeit(T, tag_mit(T, 'werktag'), B.auf.werktag[1] - 1, 59); return false; }], ['Samstag', T => { zeit(T, tag_mit(T, 'samstag'), B.auf.samstag[0] + 30); return false; }],
    ['genau das Geld', T => { setze_bar(T, pf(SOLL.dinge.brecheisen.dm)); return false; }], ['genau 30 kg', T => { T.I.tasche = true; T.I.packe_beute('platzhalter', SOLL.max_kg - SOLL.dinge.brecheisen.kg - SOLL.dinge.tasche.kg, SOLL.beute_gross_pf); return false; }]]) (() => {
    const T = welt(); geld(T, 1000); offen(T, B); vor(T, B); schritte(T, 1); if (an(T)) { f.push(name + ': Fall leer'); return; } const r = T.I.kaufe('brecheisen'); if (!r.ok) f.push(name + ': ' + JSON.stringify(r)); })();
  nein('liegt', T => { T.L.liegt = () => true; return false; }, 'liegt');
  // zwei Läden in Reichweite (Daten mit einem zweiten Laden „L000“ am selben Punkt bzw. 1 m näher): bei gleichem Abstand die kleinere Kennung, sonst der nächste
  for (const [name, dx, soll] of [['gleich weit', 0, 'L000'], ['L000 1 m weiter', 1, SOLL.baumarkt], ['L000 näher', -1, 'L000']]) (() => {
    const D = JSON.parse(JSON.stringify(ID0)), b = D.laeden.find(l => l.id === SOLL.baumarkt), c = Object.assign({}, b, { id: 'L000', x: b.x + (dx > 0 ? dx : 0), y: b.y }); D.laeden.push(c);
    const T = welt({ daten: D }); geld(T, 500); offen(T, B); sp(T).x = b.x + (dx < 0 ? 2 : 0); sp(T).y = b.y; if (dx < 0) { c.x = b.x + 1; T.I.D = D; } schritte(T, 1);
    const r = T.I.kaufe('seil'); if (!r.ok || r.laden !== soll) f.push('zwei Läden, ' + name + ': ' + JSON.stringify(r) + ' statt ' + soll); })();
  // Öffnungszeit ohne Wirtschaft (Regel aus den Daten) gleich wie mit: Waffenhändler in der Kneipe über Mitternacht (bis 1 Uhr), 0:59 offen, 1:00 zu
  for (const ohneWi of [false, true]) (() => { const H = laden(SOLL.waffen_id), T = welt({ ohneWi }); geld(T, 500); vor(T, H); schritte(T, 1); const d = tag_mit(T, 'werktag'), a = H.auf.werktag;
    if (!(a[1] > 1440)) { f.push('Kneipe: Fall leer (schließt vor Mitternacht)'); return; } zeit(T, d + 1, a[1] - 1440 - 1, 59); const r1 = T.I.kaufe('handschuhe'); zeit(T, d + 1, a[1] - 1440); const r2 = T.I.kaufe('handschuhe');
    if (!r1.ok || r2.ok || r2.grund !== 'zu') f.push('Kneipe über Mitternacht' + (ohneWi ? ' ohne Wirtschaft' : '') + ': ' + JSON.stringify([r1, r2])); })();
  // ohne Wirtschaft: Regel aus den Daten auch am Schluss genau (zu um a1); mit Wirtschaft zählt deren Laden (ohne Öffnungszeiten dort: zu)
  (() => { const T = welt({ ohneWi: true }); geld(T, 500); vor(T, B); schritte(T, 1); const d = tag_mit(T, 'werktag'); zeit(T, d, B.auf.werktag[1]); const r = T.I.kaufe('seil'); zeit(T, d, B.auf.werktag[1] - 1, 59); const r2 = T.I.kaufe('seil');
    if (r.ok || r.grund !== 'zu' || !r2.ok) f.push('ohne Wirtschaft am Schluss: ' + JSON.stringify([r, r2])); })();
  (() => { const T = welt(); geld(T, 500); offen(T, B); vor(T, B); schritte(T, 1); const WL = T.Wi.laeden && T.Wi.laeden.get(B.id); if (!WL) { f.push('Wirtschaft: Fall leer (Laden fehlt)'); return; } const auf = WL.auf; WL.auf = null;
    const r = T.I.kaufe('seil'); WL.auf = auf; if (r.ok || r.grund !== 'zu') f.push('Wirtschaft ohne Öffnungszeiten, Kauf trotzdem: ' + JSON.stringify(r)); })();
  nein('Tasche zu schwer', T => { T.Q.inventar.ware = 58; T.Q.inventar.waffen.push('messer', 'schlagring'); return false; }, 'zu_schwer', 'tasche');   // 29,0 + 0,4 kg, Tasche 0,8 → 30,2
  // Schwarzgeld zuerst (unter der Hand und im Laden)
  for (const id of [SOLL.waffen_id, SOLL.baumarkt]) (() => { const L = laden(id), T = welt(); setze_bar(T, 0); T.G.schoepfe('sp:bar', 5000, 's', 'entwickler'); T.G.schoepfe('sp:bar', 5000, 'w', 'auswaerts'); offen(T, L); vor(T, L); schritte(T, 1);
    const w0 = T.G.stand('sp:bar').w, s0 = T.G.stand('sp:bar').s, r = T.I.kaufe('sturmhaube'); if (!r.ok) { f.push(id + ' schwarz zuerst: Fall leer ' + JSON.stringify(r)); return; }
    if (w0 - T.G.stand('sp:bar').w !== r.betrag_pf || T.G.stand('sp:bar').s !== s0) f.push(id + ': nicht zuerst schwarz bezahlt'); })();
  // Schusswaffen nur bis 30 kg (Mantel um Schuss.kaufe): 29,5 kg + Pistole 1,0 nein (ohne Änderung), 29,0 kg + Pistole ja
  for (const [b, soll] of [[29.5, false], [29.0, true]]) (() => { const H = laden(SOLL.waffen_id), T = welt(); geld(T, 2000); offen(T, H); vor(T, H); schritte(T, 1); T.Q.inventar.ware = Math.round(b / SOLL.ware_kg);
    const z0 = zust(T), r = T.S.kaufe('pistole'); if (!!r.ok !== soll) f.push('Pistole bei ' + b + ' kg: ' + JSON.stringify(r)); if (!soll && (r.grund !== 'zu_schwer' || zust(T) !== z0 || T.Q.inventar.waffen.length)) f.push('Pistole zu schwer: ' + JSON.stringify(r) + ' / Zustand');
    if (soll && Math.abs(kg(T) - (b + SOLL.waffen_kg.pistole)) > 1e-9) f.push('nach der Pistole ' + kg(T) + ' kg'); })();
  // Fassung 3: Tresorbohrer und Sprengmittel gibt es (Platzhalter), aber in keinem Laden der Daten und nie zu kaufen
  for (const d of SOLL.spezial) (() => { const T = welt(); geld(T, 5000); offen(T, B); vor(T, B); schritte(T, 1); if (!IM.DINGE[d] || IM.DINGE[d].kaufbar !== false || !/Spezialhändler/.test(IM.DINGE[d].bezug || '')) f.push(d + ': kein Platzhalter mit Bezug Spezialhändler');
    else if (IM.DINGE[d].kg !== SOLL.spezial_dinge[d].kg || IM.DINGE[d].gross !== SOLL.spezial_dinge[d].gross) f.push(d + ': ' + IM.DINGE[d].kg + ' kg, groß ' + IM.DINGE[d].gross);
    if (ID0.laeden.some(l => l.sortiment.includes(d))) f.push(d + ' im Sortiment eines Ladens'); const z0 = zust(T), r = T.I.kaufe(d); if (r.ok || r.grund !== 'nicht_kaufbar') f.push(d + ' kaufen: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push(d + ': Zustand geändert'); })();
  pruef(PRUEF[1], f, 'Tresorbohrer und Sprengmittel nicht kaufbar; ' + n + ' Käufe in ' + ID0.laeden.length + ' Läden (Sortiment, Preis, Kasse oder auswärts, Hehler 60 %, Ereignis, Geld stimmt); abgelehnt ohne Änderung: 3,1 m, Wand (auch nur in eine Richtung), falscher Laden, unbekannt, vor der Öffnung, zum Schluss, Sonntag, Auto, gesperrt, 1 Pf zu wenig, zu schwer; genau 3,0 m, Öffnung, Schluss − 1 min, Samstag, Geld, 30 kg');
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
    for (let k = T.I.belegt(); k < SOLL.plaetze; k++) T.I.getragen.push({ d: 'handschuhe' }); const z3 = zust(T), r6 = T.I.hole('sturmhaube'); if (r6.ok || r6.grund !== 'kein_platz') f.push('holen ohne Platz: ' + JSON.stringify(r6)); if (zust(T) !== z3) f.push('kein_platz ändert den Zustand');
    T.I.lege_ab('brecheisen'); T.I.einziehen(); T.I.tasche = true; T.I.packe_beute('platzhalter', SOLL.max_kg - SOLL.dinge.brecheisen.kg - SOLL.dinge.tasche.kg + 0.1, SOLL.beute_gross_pf); const z4 = zust(T), r7 = T.I.hole('brecheisen'); if (r7.ok || r7.grund !== 'zu_schwer') f.push('holen zu schwer: ' + JSON.stringify(r7)); if (zust(T) !== z4) f.push('zu_schwer ändert den Zustand');
    T.auto = { id: 'x' }; T.I.einziehen(); const r8 = T.I.hole('brecheisen'); if (r8.ok || r8.grund !== 'im_auto') f.push('holen im Auto: ' + JSON.stringify(r8)); T.auto = null;
    T.L.gesperrt = () => 'gewahrsam'; const r9 = T.I.hole('brecheisen'); if (r9.ok || r9.grund !== 'gewahrsam') f.push('holen gesperrt: ' + JSON.stringify(r9)); })();
  // Wohnung über den Haken (Spur A); ohne Haken keine Wohnung; Tasche ablegen nur, wenn das Übrige ohne sie Platz hat
  (() => { const W1 = { id: 'W-test', x: 0, y: 0 }; const T = welt({ wohnungen: () => [W1] }); if (!mit(T, ['seil', 'tasche'])) { f.push('Wohnung: Fall leer'); return; } const q = sp(T); W1.x = q.x + 1; W1.y = q.y;
    if (!T.I.ablagen().some(a => a.id === W1.id)) f.push('Wohnung fehlt in den Ablagen'); const r = T.I.lege_ab('seil'); if (!r.ok || r.ablage !== W1.id) f.push('Wohnung: ' + JSON.stringify(r));
    for (let k = 0; k < SOLL.plaetze + 1; k++) T.I.packe_beute('platzhalter', 1, SOLL.beute_gross_pf); const z0 = zust(T), rt = T.I.lege_ab('tasche'); if (rt.ok || rt.grund !== 'kein_platz') f.push('Tasche mit 5 Stück abgelegt: ' + JSON.stringify(rt)); if (zust(T) !== z0) f.push('Tasche: Zustand geändert');
    for (let k = 0; k < SOLL.plaetze + 1; k++) T.I.lege_ab('beute'); const rt2 = T.I.lege_ab('tasche'); if (!rt2.ok || T.I.tasche || T.I.plaetze() !== SOLL.plaetze) f.push('Tasche mit 4 Stück: ' + JSON.stringify(rt2)); })();
  (() => { const T = welt(); geld(T, 100); schritte(T, 1); const q = sp(T); const z0 = zust(T), r = T.I.lege_ab('beute'); if (r.ok) f.push('ohne Haken und fern vom Unterschlupf abgelegt');
    if (T.I.ablagen().length !== T.Q.D.unterschlupfe.length) f.push('ohne Haken ' + T.I.ablagen().length + ' Ablagen'); void q; void z0; })();
  // höchstens 40 Stück je Ablage
  (() => { const T = welt(); schritte(T, 1); const S = T.Q.D.unterschlupfe[1]; vor(T, S); let ok = 0; for (let k = 0; k < SOLL.ablage_max; k++) { T.I.packe_beute('platzhalter', 0.5, 1); if (T.I.lege_ab('beute').ok) ok++; }
    if (ok !== SOLL.ablage_max) f.push('nur ' + ok + ' abgelegt'); T.I.packe_beute('platzhalter', 0.5, 1); const z0 = zust(T), r = T.I.lege_ab('beute'); if (r.ok || r.grund !== 'voll') f.push('41.: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('voll ändert den Zustand'); })();
  // Fassung 2: abgelehnte Tasche an einer frischen Ablage legt nichts an; drinnen im Unterschlupf ablegen und holen; Beute-Stück wählbar; Kopie des Lagers; zweite Tasche holen; Tasche zu schwer; Hände voll
  (() => { const W1 = { id: 'W-frisch', x: 0, y: 0 }; const T = welt({ wohnungen: () => [W1] }); if (!mit(T, ['tasche'])) { f.push('frische Ablage: Fall leer'); return; } const q = sp(T); W1.x = q.x + 1; W1.y = q.y;
    for (let k = 0; k < SOLL.plaetze + 1; k++) T.I.packe_beute('platzhalter', 1, SOLL.beute_gross_pf); const z0 = zust(T), r = T.I.lege_ab('tasche'); if (r.ok || r.grund !== 'kein_platz') f.push('frische Ablage: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('abgelehnte Tasche legt eine Ablage an'); })();
  (() => { const T = welt(); if (!mit(T, ['seil'])) { f.push('drinnen: Fall leer'); return; } const S = T.Q.D.unterschlupfe[0]; vor(T, S); const rr = T.Q.rein(); if (!rr || !rr.ok || !T.Q.drin) { f.push('drinnen: rein ' + JSON.stringify(rr)); return; }
    if (T.L.gesperrt() !== 'drin') f.push('drinnen: Leben sperrt nicht (' + T.L.gesperrt() + ')'); const r = T.I.lege_ab('seil'); if (!r.ok || r.ablage !== S.id) f.push('drinnen ablegen: ' + JSON.stringify(r)); const r2 = T.I.hole('seil'); if (!r2.ok) f.push('drinnen holen: ' + JSON.stringify(r2));
    const r3 = T.I.kaufe('seil'); if (r3.ok || r3.grund !== 'drin') f.push('drinnen kaufen: ' + JSON.stringify(r3)); })();
  // drinnen gilt der Unterschlupf, in dem man ist – auch wenn eine Wohnung näher am Spieler liegt
  (() => { const W1 = { id: 'W-nah', x: 0, y: 0 }; const T = welt({ wohnungen: () => [W1] }); if (!mit(T, ['seil'])) { f.push('drinnen nah: Fall leer'); return; } const S = T.Q.D.unterschlupfe[0]; vor(T, S); const rr = T.Q.rein(); if (!rr || !rr.ok) { f.push('drinnen nah: rein ' + JSON.stringify(rr)); return; }
    const s0 = sp(T); if (!vor(T, S, 1)) { f.push('drinnen nah: kein Platz'); return; } W1.x = s0.x; W1.y = s0.y; const r = T.I.lege_ab('seil'); if (!r.ok || r.ablage !== S.id) f.push('drinnen mit näherer Wohnung: ' + JSON.stringify(r)); })();
  (() => { const T = welt(); schritte(T, 1); const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.packe_beute('a', 1, 100); T.I.packe_beute('b', 2, 200); const r = T.I.lege_ab('beute', 1);
    const L = T.I.lager(S.id); if (!r.ok || L.length !== 1 || L[0].wert_pf !== 200 || T.I.getragen[0].wert_pf !== 100) f.push('zweites Beute-Stück: ' + JSON.stringify([r, L, T.I.getragen]));
    const r0 = T.I.lege_ab('beute', 1); if (r0.ok || r0.grund !== 'hat_nicht') f.push('Beute-Stück 2 von 1: ' + JSON.stringify(r0));
    L.push({ d: 'seil' }); if (T.I.lager(S.id).length !== 1) f.push('lager() gibt keine Kopie'); T.I.packe_beute('c', 2, 300); T.I.lege_ab('beute', 1); const r2 = T.I.hole('beute', 1); if (!r2.ok || T.I.getragen.find(x => x.wert_pf === 300) === undefined) f.push('Beute-Stück 2 holen: ' + JSON.stringify(T.I.getragen)); })();
  (() => { const T = welt(); if (!mit(T, ['tasche'])) { f.push('Tasche holen: Fall leer'); return; } const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.lege_ab('tasche'); vor(T, B); T.I.kaufe('tasche'); vor(T, S);
    const z0 = zust(T), r = T.I.hole('tasche'); if (r.ok || r.grund !== 'hat_schon') f.push('zweite Tasche geholt: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('hat_schon ändert den Zustand');
    T.I.einziehen(); T.Q.inventar.ware = 58; T.Q.inventar.waffen.push('messer', 'schlagring'); const z1 = zust(T), r2 = T.I.hole('tasche'); if (r2.ok || r2.grund !== 'zu_schwer') f.push('Tasche zu schwer geholt: ' + JSON.stringify(r2)); if (zust(T) !== z1) f.push('Tasche zu schwer ändert den Zustand'); })();
  (() => { const T = welt(); if (!mit(T, ['tasche', 'brecheisen', 'seil', 'bolzenschneider'])) { f.push('Hände: Fall leer'); return; } const S = T.Q.D.unterschlupfe[0]; vor(T, S);
    const z0 = zust(T), r = T.I.lege_ab('tasche'); if (r.ok || r.grund !== 'kein_platz') f.push('Tasche weg mit drei großen: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('Tasche weg ändert den Zustand');
    T.I.lege_ab('bolzenschneider'); T.I.lege_ab('tasche'); const z1 = zust(T), r2 = T.I.hole('bolzenschneider'); if (r2.ok || r2.grund !== 'haende_voll') f.push('drittes großes geholt ohne Tasche: ' + JSON.stringify(r2)); if (zust(T) !== z1) f.push('haende_voll beim Holen ändert den Zustand'); })();
  (() => { const T = welt(); schritte(T, 1); for (const [name, an, gr] of [['Gewahrsam', T => { T.L.gesperrt = () => 'gewahrsam'; }, 'gewahrsam'], ['Auto', T => { T.auto = { id: 'x' }; }, 'im_auto'], ['liegt', T => { T.L.liegt = () => true; }, 'liegt']]) {
      const g0 = T.L.gesperrt, l0 = T.L.liegt; an(T); const z0 = zust(T), r = T.I.packe_beute('platzhalter', 1, 1); if (r.ok || r.grund !== gr) f.push('Beute ' + name + ': ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('Beute ' + name + ' ändert den Zustand'); T.L.gesperrt = g0; T.L.liegt = l0; T.auto = null; }
    for (const [kg_, w] of [[0, 1], [-1, 1], [1, -1], [1, 0.5]]) { const r = T.I.packe_beute('platzhalter', kg_, w); if (r.ok || r.grund !== 'betrag') f.push('Beute ' + kg_ + ' kg, ' + w + ' Pf: ' + JSON.stringify(r)); } })();
  // Fassung 3: große Beute holen nur mit Tasche; Tasche nicht ablegen, solange große Beute getragen wird; kleine Beute holen ohne Platz
  (() => { const T = welt(); schritte(T, 1); const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.tasche = true; T.I.packe_beute('gross', 5, SOLL.beute_gross_pf);
    const z0 = zust(T), r = T.I.lege_ab('tasche'); if (r.ok || r.grund !== 'braucht_tasche') f.push('Tasche weg mit großer Beute: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('braucht_tasche (Tasche) ändert den Zustand');
    T.I.lege_ab('beute'); T.I.lege_ab('tasche'); const z1 = zust(T), r2 = T.I.hole('beute'); if (r2.ok || r2.grund !== 'braucht_tasche') f.push('große Beute ohne Tasche geholt: ' + JSON.stringify(r2)); if (zust(T) !== z1) f.push('braucht_tasche (holen) ändert den Zustand');
    for (let k = 0; k < SOLL.plaetze; k++) T.I.getragen.push({ d: 'handschuhe' }); T.I.packe_beute('klein', 2, 100); T.I.lege_ab('beute', 0); const r3 = T.I.hole('beute', 1); if (!r3.ok) f.push('kleine Beute ohne Platz nicht geholt: ' + JSON.stringify(r3)); })();
  // Fassung 4 (zweiter Prüfer über Fassung 3, Befund 12): Tasche ablegen, wenn die große Beute nicht das erste Stück ist; mit nur kleiner Beute geht es; große Beute holen an der Platz- und Gewichtsgrenze; kleines Stück holen, das die Summe über die Grenze bringt
  (() => { const T = welt(); schritte(T, 1); const S = T.Q.D.unterschlupfe[0]; vor(T, S); const I = T.I; I.tasche = true; I.packe_beute('klein', 1, 100); I.packe_beute('gross', 1, SOLL.beute_gross_pf);
    const z0 = zust(T), r = I.lege_ab('tasche'); if (r.ok || r.grund !== 'braucht_tasche') f.push('Tasche weg, große Beute an zweiter Stelle: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('Tasche weg (zweite Stelle) ändert den Zustand');
    { I.getragen.unshift({ d: 'handschuhe' }); const z5 = zust(T), r7 = I.lege_ab('tasche'); if (r7.ok || r7.grund !== 'braucht_tasche') f.push('Tasche weg, Werkzeug vorn, große Beute dahinter: ' + JSON.stringify(r7)); if (zust(T) !== z5) f.push('Tasche weg (Werkzeug vorn) ändert den Zustand'); I.getragen.shift(); }
    I.lege_ab('beute', 1); const r2 = I.lege_ab('tasche'); if (!r2.ok || I.tasche) f.push('Tasche weg mit nur kleiner Beute: ' + JSON.stringify(r2));
    // das kleine Stück (1 DM) bringt die Summe mit dem abgelegten großen nicht – aber holen wir das große ohne Tasche: abgelehnt; holen wir es mit voller Tasche: kein Platz
    const z1 = zust(T), r3 = I.hole('beute', 0); if (r3.ok || r3.grund !== 'braucht_tasche') f.push('große Beute ohne Tasche geholt: ' + JSON.stringify(r3)); if (zust(T) !== z1) f.push('holen braucht_tasche ändert den Zustand');
    I.hole('tasche'); for (let k = 0; k < SOLL.plaetze_tasche - 1; k++) I.getragen.push({ d: 'handschuhe' }); const z2 = zust(T), r4 = I.hole('beute', 0); if (r4.ok || r4.grund !== 'kein_platz') f.push('große Beute in volle Tasche: ' + JSON.stringify(r4) + ' (belegt ' + I.belegt() + ')'); if (zust(T) !== z2) f.push('kein_platz (holen) ändert den Zustand');
    I.getragen = I.getragen.filter(x => x.d !== 'handschuhe'); T.Q.inventar.ware = Math.round((SOLL.max_kg - SOLL.dinge.tasche.kg - 1 - 0.5) / SOLL.ware_kg); const z3 = zust(T), r5 = I.hole('beute', 0); if (r5.ok || r5.grund !== 'zu_schwer') f.push('große Beute über 30 kg geholt: ' + JSON.stringify(r5) + ' (' + kg(T) + ' kg)'); if (zust(T) !== z3) f.push('zu_schwer (holen) ändert den Zustand');
    T.Q.inventar.ware = 0; const n0 = I.lager(S.id).length, r6 = I.hole('beute', 0); if (!r6.ok || I.belegt() !== 2) f.push('große Beute mit Tasche geholt: ' + JSON.stringify(r6) + ', Plätze ' + I.belegt());
    if (I.lager(S.id).length !== n0 - 1 || I.lager(S.id).some(x => x.d === 'beute')) f.push('geholte Beute liegt noch in der Ablage: ' + JSON.stringify(I.lager(S.id))); })();
  (() => { const T = welt(); schritte(T, 1); const S = T.Q.D.unterschlupfe[0]; vor(T, S); const I = T.I; I.packe_beute('a', 1, 300000); I.lege_ab('beute'); I.packe_beute('b', 1, 300000);
    const z0 = zust(T), r = I.hole('beute'); if (r.ok || r.grund !== 'braucht_tasche') f.push('kleines Stück, Summe über der Grenze, ohne Tasche geholt: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('Summe beim Holen ändert den Zustand'); })();
  // Ablage: Wand (auch nur in eine Richtung) und Sperren auch beim Ablegen (Auto, Gewahrsam)
  (() => { const T = welt(); if (!mit(T, ['seil'])) { f.push('Ablage Wand: Fall leer'); return; } const S = T.Q.D.unterschlupfe[0]; if (!vor(T, S, 2)) { f.push('Ablage Wand: kein Platz'); return; } const fr = T.N.frei.bind(T.N);
    for (const [name, zu] of [['Wand', () => false], ['Wand nur von der Ablage', (a, b) => !(Math.abs(a - S.x) < 1e-9 && Math.abs(b - S.y) < 1e-9)], ['Wand nur vom Spieler', (a, b) => Math.abs(a - S.x) < 1e-9 && Math.abs(b - S.y) < 1e-9]]) {
      T.N.frei = (a, b, c, d) => zu(a, b) && fr(a, b, c, d); const z0 = zust(T), r = T.I.lege_ab('seil'); T.N.frei = fr; if (r.ok || r.grund !== 'keine_ablage') f.push('Ablage ' + name + ': ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('Ablage ' + name + ' ändert den Zustand'); }
    for (const [name, an, aus, gr] of [['Auto', T => { T.auto = { id: 'x' }; }, T => { T.auto = null; }, 'im_auto'], ['Gewahrsam', T => { T.L.gesperrt = () => 'gewahrsam'; }, T => { delete T.L.gesperrt; }, 'gewahrsam']]) {
      an(T); const z0 = zust(T), r = T.I.lege_ab('seil'); aus(T); if (r.ok || r.grund !== gr) f.push('ablegen ' + name + ': ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('ablegen ' + name + ' ändert den Zustand'); } })();
  pruef(PRUEF[2], f, 'Ablage durch die Wand und gesperrt abgelehnt; große Beute braucht die Tasche (holen, Tasche ablegen), kleine nicht; frische Ablage bleibt bei Ablehnung leer; drinnen im Unterschlupf ablegen und holen (kaufen nicht); Beute-Stück wählbar; lager() ist eine Kopie; zweite Tasche und zu schwere Tasche nicht geholt; Hände voll beim Ablegen und Holen; Beute gesperrt, im Auto, im Liegen und mit falschem Betrag abgelehnt; Unterschlüpfe von Polizei II als Ablagen, 3,0 m ja, 3,1 m nein; Sturmhaube abgelegt ist ab; nicht getragen, nicht da, ohne Platz, zu schwer, im Auto, gesperrt abgelehnt ohne Änderung; Wohnung über den Haken, ohne Haken keine; Tasche nur, wenn das Übrige passt; 40 Stück, das 41. nicht');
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
    if (JSON.stringify(T.I.lager(S.id).map(x => x.d)) !== '["seil"]') f.push('Abgelegtes eingezogen: ' + JSON.stringify(T.I.lager(S.id))); void S0;
    if (T.I.z.eingezogen !== 1 || T.I.z.abgelegt !== 1 || T.I.z.gekauft !== 4 || T.I.z.kauf_pf !== pf(35 + 28 + 12 + 19)) f.push('Zähler: ' + JSON.stringify(T.I.z)); })();
  (() => { const T = welt(); schritte(T, 1); T.Q.festnahme(); if (T.I.z.eingezogen !== 0) f.push('Festnahme ohne Getragenes zählt eingezogen ' + T.I.z.eingezogen); })();
  // Fassung 4 (zweiter Prüfer über Fassung 3, Befund 12): nur kleine Beute – wird eingezogen und beim Tod verloren, und beides zählt
  (() => { const T = welt(); schritte(T, 1); T.I.packe_beute('klein', 1, 100); T.Q.festnahme(); const ez = T.Q.gewahrsam && T.Q.gewahrsam.eingezogen.ausruestung;
    if (!ez || ez.getragen.length !== 1 || T.I.getragen.length || T.I.z.eingezogen !== 1) f.push('Festnahme mit nur kleiner Beute: ' + JSON.stringify(ez) + ', eingezogen ' + T.I.z.eingezogen); })();
  (() => { const T = welt(); schritte(T, 1); T.I.packe_beute('klein', 1, 100); const r = T.L.schaden(500, 'schuss'); if (!r || !r.tot) { f.push('Tod kleine Beute: Fall leer'); return; } schritte(T, 2);
    if (T.I.getragen.length || T.I.z.verloren !== 1) f.push('Tod mit nur kleiner Beute: ' + JSON.stringify(T.I.getragen) + ', verloren ' + T.I.z.verloren); })();
  // ohne Inventar ist die Festnahme wie vorher: dieselben Felder in eingezogen
  (() => { const T = welt({ ohneI: true }); schritte(T, 1); T.Q.inventar.waffen.push('pistole'); T.Q.festnahme(); const ez = T.Q.gewahrsam && T.Q.gewahrsam.eingezogen; if (!ez) { f.push('ohne Inventar: Fall leer'); return; }
    if (JSON.stringify(Object.keys(ez).sort()) !== JSON.stringify(['liste', 'uniform', 'waffen', 'ware'])) f.push('ohne Inventar: eingezogen ' + JSON.stringify(Object.keys(ez))); })();
  // Tod über Leben: Getragenes weg (eine Runde später), Abgelegtes bleibt
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of ['brecheisen', 'sturmhaube', 'tasche']) T.I.kaufe(d); T.I.setze_auf(); const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.lege_ab('brecheisen');
    const S2 = T.Q.D.unterschlupfe[1]; T.I.packe_beute('platzhalter', 1, 1); vor(T, S2); T.I.lege_ab('beute'); vor(T, S);
    const r = T.L.schaden(500, 'schuss'); if (!r || !r.tot) { f.push('Tod: Fall leer ' + JSON.stringify(r)); return; } schritte(T, 2); if (T.I.lager(S2.id).length !== 1) f.push('Tod leert die zweite Ablage');
    if (T.I.getragen.length || T.I.tasche || T.I.auf) f.push('nach dem Tod noch getragen: ' + JSON.stringify(T.I.getragen) + ' Tasche ' + T.I.tasche); if (T.I.lager(S.id).length !== 1) f.push('nach dem Tod Ablage ' + JSON.stringify(T.I.lager(S.id)));
    if (T.I.z.verloren !== 1) f.push('Zähler verloren ' + T.I.z.verloren); })();
  (() => { const T = welt(); geld(T, 100); offen(T, B); vor(T, B); schritte(T, 1); T.I.kaufe('tasche'); const r = T.L.schaden(500, 'schuss'); if (!r || !r.tot) { f.push('Tod nur Tasche: Fall leer'); return; } schritte(T, 2);
    if (T.I.tasche || T.I.z.verloren !== 1) f.push('Tod mit nur der Tasche: Tasche ' + T.I.tasche + ', verloren ' + T.I.z.verloren); })();
  pruef(PRUEF[3], f, 'Zähler eingezogen (nur mit Getragenem), abgelegt, gekauft, Betrag; Tod nimmt auch die Tasche allein, lässt beide Ablagen; Festnahme über Polizei II: alles Getragene (mit Tasche und Beute) in eingezogen.ausruestung und im Ereignis, danach leer, Waffen wie vorher, Abgelegtes bleibt; ohne Inventar dieselben Felder wie vorher; Tod: Getragenes weg, Abgelegtes bleibt');
})(); });

// ---------- I5 Verdächtig ----------
// Kleidung des Spielers ohne Inventar (Polizei I, gesamt.js) – die Sturmhaube darf sie nicht ersetzen (Fassung 4)
let KL0 = null; try { const T0 = welt({ ohneI: true }); KL0 = T0.P.merkmale().kleidung; } catch (e) { KL0 = null; }
versuch(4, () => { (() => {
  const f = [], B = laden(SOLL.baumarkt);
  (() => { const T = welt(); const AR = lade('npc').ARTEN, A = AR.verdaechtig; if (JSON.stringify(AR.vermummt) !== JSON.stringify(SOLL.art)) f.push('Art vermummt in NPC I: ' + JSON.stringify(AR.vermummt));
    const PS = lade('polizei').REGELN.schwere; for (const [k, v] of Object.entries(SOLL.polizei_schwere)) if (PS[k] !== v) f.push('Polizei I Schwere ' + k + ': ' + PS[k]); if (!A || A.hoeren !== SOLL.art.hoeren || A.sehen !== SOLL.art.sehen || A.schwere !== SOLL.art.schwere || A.klasse !== SOLL.art.klasse) f.push('Art verdaechtig in NPC I: ' + JSON.stringify(A)); void T; })();
  const mit = (T, dinge) => { geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of dinge) if (!T.I.kaufe(d).ok) return false; schritte(T, 1); return true; };
  // Sturmhaube auf: sofort ein Ereignis am Spieler, dann genau alle 30 s; ab: keines mehr
  (() => { const T = welt(); if (!mit(T, ['sturmhaube'])) { f.push('Sturmhaube: Fall leer'); return; } const z0 = zust(T), r0 = (() => { const I2 = T.I; return I2.setze_ab(); })(); if (r0.ok) f.push('ab, obwohl nicht auf'); if (zust(T) !== z0) f.push('setze_ab ohne auf ändert den Zustand');
    const e0 = T.ev.length; schritte(T, 3); if (evs(T, 'verdaechtig', e0).length) f.push('Sturmhaube in der Tasche: verdächtig');
    const e1 = T.ev.length, r = T.I.setze_auf(); if (!r.ok || !T.I.auf) { f.push('aufsetzen: ' + JSON.stringify(r)); return; } schritte(T, 2); let E = evs(T, 'vermummt', e1);
    const s = sp(T); if (E.length !== 1 || E[0].von !== 'spieler' || E[0].reichweite !== 0 || Math.abs(E[0].x - s.x) > 1e-9 || Math.abs(E[0].y - s.y) > 1e-9 || !(E[0].daten.was || []).includes('sturmhaube')) f.push('erstes Ereignis: ' + JSON.stringify(E.map(e => [e.von, e.reichweite, e.daten])));
    schritte(T, rd(SOLL.verdacht_s) - 3); if (evs(T, 'vermummt', e1).length !== 1) f.push('vor 60 s schon ' + evs(T, 'vermummt', e1).length); schritte(T, 3); if (evs(T, 'vermummt', e1).length !== 2) f.push('nach 60 s ' + evs(T, 'vermummt', e1).length + ' Ereignisse'); if (evs(T, 'verdaechtig', e1).length) f.push('Sturmhaube als verdaechtig statt vermummt');
    // Fassung 4 (Projektinhaber 29.11., 21:5x: „Sturmhaube hilft teilweise“ – nach dem Abnehmen über Statur und Kleidung erkennbar): die Kleidung bleibt in der Beschreibung, dazu vermummt
    const m1 = T.P.merkmale(); if (m1.kleidung !== KL0 || m1.vermummt !== true) f.push('Beschreibung mit Sturmhaube: ' + JSON.stringify(m1) + ' statt Kleidung ' + KL0 + ' und vermummt');
    const r2 = T.I.setze_ab(); if (!r2.ok || T.I.auf) f.push('absetzen: ' + JSON.stringify(r2)); { const m2 = T.P.merkmale(); if (m2.vermummt || m2.kleidung !== KL0) f.push('nach dem Absetzen: ' + JSON.stringify(m2)); } const e2 = T.ev.length; schritte(T, rd(SOLL.verdacht_s * 2)); if (evs(T, 'vermummt', e2).length) f.push('nach dem Absetzen verdächtig');
    // wieder auf: sofort (die Zeit fängt neu an)
    const e3 = T.ev.length; T.I.setze_auf(); schritte(T, 2); if (evs(T, 'vermummt', e3).length !== 1) f.push('wieder auf: ' + evs(T, 'vermummt', e3).length);
    const z3 = zust(T), r3 = T.I.setze_auf(); if (r3.ok || r3.grund !== 'hat_schon') f.push('doppelt aufsetzen: ' + JSON.stringify(r3)); if (zust(T) !== z3) f.push('doppelt aufsetzen ändert den Zustand');
    T.auto = { id: 'x' }; const r4 = T.I.setze_ab(); if (!r4.ok) f.push('absetzen im Auto: ' + JSON.stringify(r4)); T.auto = null;
    T.L.gesperrt = () => 'drin'; const z5 = zust(T), r5 = T.I.setze_auf(); if (r5.ok || r5.grund !== 'drin') f.push('aufsetzen drinnen: ' + JSON.stringify(r5)); if (zust(T) !== z5) f.push('aufsetzen drinnen ändert den Zustand');
    if (T.I.z.verdaechtig !== 3) f.push('Zähler verdächtig ' + T.I.z.verdaechtig + ' statt 3 (auf, nach 60 s, wieder auf)'); })();
  (() => { const T = welt(); schritte(T, 1); const z0 = zust(T), r = T.I.setze_auf(); if (r.ok || r.grund !== 'keine_sturmhaube') f.push('aufsetzen ohne Sturmhaube: ' + JSON.stringify(r)); if (zust(T) !== z0) f.push('keine_sturmhaube ändert den Zustand'); })();
  // großes Werkzeug ohne Tasche ja (jedes), mit Tasche nein; kleine Dinge nein
  for (const d of Object.keys(SOLL.dinge)) (() => { if (d === 'tasche') return; const T = welt(); if (!mit(T, [d])) { f.push(d + ': Fall leer'); return; } const e0 = T.ev.length; schritte(T, 3); const n = evs(T, 'verdaechtig', e0).length;
    if (SOLL.dinge[d].gross ? n !== 1 : n !== 0) f.push(d + ' ohne Tasche: ' + n + ' Ereignisse'); if (n && !evs(T, 'verdaechtig', e0)[0].daten.was.includes(d)) f.push(d + ': nicht in was');
    if (!T.I.kaufe('tasche').ok) { f.push(d + ': Tasche nicht gekauft'); return; } schritte(T, 1); const e1 = T.ev.length; schritte(T, rd(SOLL.verdacht_s) + 3); if (evs(T, 'verdaechtig', e1).length) f.push(d + ' mit Tasche verdächtig'); })();
  (() => { const T = welt(); schritte(T, 1); T.I.packe_beute('platzhalter', 2, 1000); const e0 = T.ev.length; schritte(T, 3); if (evs(T, 'verdaechtig', e0).length || evs(T, 'vermummt', e0).length || T.I.sichtbar().length) f.push('Beute ist sichtbar'); })();
  // nicht im Auto, nicht gesperrt (drinnen, Gewahrsam) – und sofort, sobald das vorbei ist
  for (const [name, an, aus] of [['im Auto', T => { T.auto = { id: 'x' }; }, T => { T.auto = null; }], ['gesperrt', T => { T.L.gesperrt = () => 'drinnen'; }, T => { T.L.gesperrt = () => null; }]]) (() => {
    const T = welt(); if (!mit(T, ['sturmhaube'])) { f.push(name + ': Fall leer'); return; } T.I.setze_auf(); an(T); const e0 = T.ev.length; schritte(T, rd(SOLL.verdacht_s) + 3); if (evs(T, 'vermummt', e0).length) f.push(name + ': verdächtig');
    aus(T); const e1 = T.ev.length; schritte(T, 2); if (evs(T, 'vermummt', e1).length !== 1) f.push(name + ' vorbei: ' + evs(T, 'vermummt', e1).length + ' Ereignisse'); })();
  // ein Läufer in 15 m mit Sicht sieht es; Polizei I hat danach die Tat
  (() => { const T = welt({ leute: 1.5, dichte: 1 }); schritte(T, rd(3)); if (!mit(T, ['sturmhaube'])) { f.push('Zeugen: Fall leer'); return; } const s = sp(T); s.x = SOLL.meile.x; s.y = SOLL.meile.y; schritte(T, 1); let m = null;
    // ein Läufer auf einem geraden Gehwegstück nahe der Meile, der Spieler 8 m weiter auf demselben Stück (freie Sicht geprüft)
    for (const q of T.F.gehwege.filter(q => q.l >= 12 && (!T.F.K[q.i] || T.F.K[q.i][2] === 'gehweg')).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)).slice(0, 40)) {
      const h = T.F.neu(q.i, 10, true), ph = T.F.lage(h); T.F.entferne(h, 'test'); const c = T.F.neu(q.i, 2, true), pc = T.F.lage(c);
      if (Math.hypot(ph.x - pc.x, ph.y - pc.y) > 6 && T.N.frei(pc.x, pc.y, ph.x, ph.y) && T.N.frei(ph.x, ph.y, pc.x, pc.y)) { m = c; m.v = 0; s.x = ph.x; s.y = ph.y; break; } T.F.entferne(c, 'test'); }
    if (!m) { f.push('Zeugen: kein Läufer'); return; } m.npc = Object.assign({}, m.npc || {}, { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 10, jaehzorn: 50, gesetz: 100 }); m.v = 0;
    const t0 = T.P.taten.size; T.I.setze_auf(); schritte(T, rd(2)); const taten = [...T.P.taten.values()].filter(x => x.art === 'vermummt');
    if (!taten.length || T.P.taten.size === t0) f.push('Polizei I ohne Tat vermummt'); if (taten.length && (taten[0].merkmale.vermummt !== true || taten[0].merkmale.kleidung !== KL0)) f.push('Tat ohne Beschreibung vermummt mit Kleidung: ' + JSON.stringify(taten[0].merkmale)); if (!T.N.r.has(m.nr) && !T.N.zeugen.some(z => z.nr === m.nr)) f.push('Läufer in Sicht reagiert nicht');
    MESS.push('Sturmhaube vor einem Läufer: Reaktion ' + ((T.N.r.get(m.nr) || {}).art || '–') + ', Taten ' + taten.length); })();
  // Streife bis 20 m mit Sicht: mit Sturmhaube Fahndung (Schwere 1, gesehen doppelt), mit Brecheisen allein keine (Schwere 0)
  for (const [name, dinge, auf, punkte] of [['Sturmhaube', ['sturmhaube'], true, SOLL.polizei_schwere.vermummt * SOLL.gesehen_mal], ['Brecheisen', ['brecheisen'], false, 0]]) (() => {
    const T = welt(); if (!mit(T, dinge)) { f.push('Streife ' + name + ': Fall leer'); return; } const s = sp(T), u = T.P.einheiten[0], z = T.P.punkt_bei(SOLL.meile.x, SOLL.meile.y); T.P.stelle(u, z.r, z.d, { halt: true }); schritte(T, 1);
    const q = T.P.lage(u); let ok = false; for (let k = 0; k < 64 && !ok; k++) { const w = k * Math.PI / 32, x = q.x + 8 * Math.cos(w), y = q.y + 8 * Math.sin(w); if (T.N.frei(x, y, q.x, q.y) && T.N.frei(q.x, q.y, x, y)) { s.x = x; s.y = y; ok = true; } }
    if (!ok) { f.push('Streife ' + name + ': kein Platz mit Sicht'); return; } for (const v of T.P.einheiten) if (v !== u) { const z2 = T.P.punkt_bei(s.x + 1500, s.y - 1200); T.P.stelle(v, z2.r, z2.d); }
    const p0 = T.P.fahndung.punkte; if (auf) T.I.setze_auf(); schritte(T, 3); const dp = T.P.fahndung.punkte - p0;
    if (dp !== punkte) f.push('Streife sieht ' + name + ': ' + dp + ' Punkte statt ' + punkte); if (!punkte && T.P.fahndung.stufe) f.push('Brecheisen bringt Fahndung'); MESS.push('Streife 8 m, ' + name + ': ' + dp + ' Punkte, Stufe ' + T.P.fahndung.stufe); })();
  // Fassung 3: Schnittstelle beschreibung() für die Zeugen von Spur A (vermummt, Handschuhe, Tasche, Sichtbares)
  (() => { const T = welt(); geld(T, 500); offen(T, B); vor(T, B); schritte(T, 1); const b0 = JSON.stringify(T.I.beschreibung()); if (b0 !== JSON.stringify({ vermummt: false, handschuhe: false, tasche: false, sichtbar: [], im_auto: false })) f.push('Beschreibung leer: ' + b0);
    for (const d of ['sturmhaube', 'handschuhe', 'brecheisen']) T.I.kaufe(d); T.I.setze_auf(); const b1 = T.I.beschreibung(); if (!b1.vermummt || !b1.handschuhe || b1.tasche || JSON.stringify(b1.sichtbar) !== JSON.stringify(['sturmhaube', 'brecheisen'])) f.push('Beschreibung: ' + JSON.stringify(b1));
    T.I.kaufe('tasche'); const b2 = T.I.beschreibung(); if (!b2.tasche || JSON.stringify(b2.sichtbar) !== JSON.stringify(['sturmhaube'])) f.push('Beschreibung mit Tasche: ' + JSON.stringify(b2));
    // Fassung 4 (zweiter Prüfer über Fassung 3, Befunde 6 und 12): im Auto sieht man weder Werkzeug noch Tasche, wohl aber die Maske; Sturmhaube dabei, nicht auf: nicht vermummt; Handschuhe ohne Maske
    T.auto = { id: 'x' }; const b3 = T.I.beschreibung(); if (!b3.vermummt || b3.tasche || b3.sichtbar.length || b3.im_auto !== true) f.push('Beschreibung im Auto: ' + JSON.stringify(b3)); T.auto = null;
    T.I.setze_ab(); const b4 = T.I.beschreibung(); if (b4.vermummt || !b4.handschuhe || b4.im_auto !== false) f.push('Beschreibung ohne Maske, mit Handschuhen: ' + JSON.stringify(b4)); })();
  // Fassung 4: Werkzeug allein macht die Beschreibung bei Polizei I nicht „vermummt“
  (() => { const T = welt(); if (!mit(T, ['brecheisen'])) { f.push('Werkzeug Beschreibung: Fall leer'); return; } const m = T.P.merkmale(); if (m.vermummt || m.kleidung !== KL0) f.push('Beschreibung mit Brecheisen: ' + JSON.stringify(m)); })();
  pruef(PRUEF[4], f, 'Beschreibung für Spur A; Arten verdaechtig und vermummt in NPC I (sehen 20, hören 0, Schwere 1, verbrechen), Polizei I Schwere 0 und 0 (Fassung 4); Sturmhaube: vermummt, Beschreibung mit der eigenen Kleidung und vermummt, ab ohne; im Auto ohne Werkzeug und Tasche; Werkzeug allein nicht vermummt; Beute nie sichtbar; doppelt auf, drinnen auf abgelehnt, ab im Auto geht; Streife sieht Sturmhaube: 0 Punkte (Fassung 4), Brecheisen: 0; Sturmhaube auf: sofort, dann alle 60 s, ab: keines, wieder auf: sofort; großes Werkzeug ohne Tasche ja, mit Tasche nein, Kleines nie; nicht im Auto, nicht gesperrt; Läufer reagiert, Polizei I hat die Tat');
})(); });

// ---------- I6 Gleichlauf, Zustand, Langlauf ----------
versuch(5, () => { (() => {
  const f = [], B = laden(SOLL.baumarkt);
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5 }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneI: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'inventar' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Inventar (ohne Sichtbares) anders'); }
    if (n < 8) f.push('Fall leer: ' + n + ' Systeme'); })();
  (() => { const lauf = () => { const T = welt({ leute: 1, dichte: 0.5 }); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of ['brecheisen', 'sturmhaube', 'tasche']) T.I.kaufe(d); T.I.setze_auf(); schritte(T, rd(40)); return T.W.pruefsumme() + ':' + JSON.stringify(T.I.zustand()); };
    const a = lauf(), b = lauf(); if (a !== b) f.push('Prüfsumme zweimal verschieden'); })();
  (() => { const T = welt(); geld(T, 2000); offen(T, B); vor(T, B); schritte(T, 1); for (const d of ['brecheisen', 'sturmhaube']) T.I.kaufe(d); T.I.tasche = true; T.I.packe_beute('platzhalter', 2, SOLL.beute_gross_pf); const S = T.Q.D.unterschlupfe[0]; vor(T, S); T.I.packe_beute('platzhalter', 1, 1); T.I.lege_ab('beute', 1); T.I.setze_auf(); schritte(T, 3);
    const I = T.I, z0 = JSON.stringify(I.zustand()); let n = 0;
    for (const [name, an] of [['echte Zeit', () => { I.echt += 1; return () => I.echt -= 1; }], ['Ding', () => { const v = I.getragen[0].d; I.getragen[0].d = 'seil'; return () => I.getragen[0].d = v; }], ['Anzahl', () => { I.getragen.push({ d: 'seil' }); return () => I.getragen.pop(); }],
      ['Beute-Gewicht', () => { const b = I.getragen.find(x => x.d === 'beute'); b.kg += 1; return () => b.kg -= 1; }], ['Beute-Wert', () => { const b = I.getragen.find(x => x.d === 'beute'); b.wert_pf += 1; return () => b.wert_pf -= 1; }],
      ['Tasche', () => { I.tasche = !I.tasche; return () => I.tasche = !I.tasche; }], ['auf', () => { I.auf = !I.auf; return () => I.auf = !I.auf; }], ['nächster Verdacht', () => { I.verdacht_bis += 1; return () => I.verdacht_bis -= 1; }],
      ['Lager', () => { I.lager_von(S.id).push({ d: 'seil' }); return () => I.lager_von(S.id).pop(); }], ['Lager-Ding', () => { const x = I.lager_von(S.id)[0], v = x.kg; x.kg = v + 1; return () => { x.kg = v; }; }], ['Wartende', () => { I.warte.push({ art: 'x' }); return () => I.warte.pop(); }], ['Zähler', () => { I.z.gekauft++; return () => I.z.gekauft--; }]]) {
      const zur = an(); n++; if (JSON.stringify(I.zustand()) === z0) f.push('Zustand ohne ' + name); zur(); }
    if (JSON.stringify(I.zustand()) !== z0) f.push('Zustand nach dem Zurücksetzen anders');
    for (const [name, an] of [['zu viele Stück', () => { const a = I.getragen.slice(); for (let k = 0; k < 9; k++) I.getragen.push({ d: 'handschuhe' }); return () => { I.getragen = a; }; }], ['zu schwer', () => { const b = I.getragen.find(x => x.d === 'beute'); b.kg += 40; return () => b.kg -= 40; }],
      ['auf ohne Sturmhaube', () => { const a = I.getragen.slice(); I.getragen = I.getragen.filter(x => x.d !== 'sturmhaube'); I.auf = true; return () => { I.getragen = a; }; }], ['unbekanntes Ding', () => { I.getragen.push({ d: 'flex' }); return () => I.getragen.pop(); }], ['Ablage zu voll', () => { const L = I.lager_von(S.id), a = L.length; for (let k = 0; k < 41; k++) L.push({ d: 'seil' }); return () => { L.length = a; }; }],
      // Lauf 7 (grüne Gegenprobe „Selbstprüfung: große Beute ohne Tasche“): nur dieser Teil wirkt – ein großes Beutestück, sonst nichts, keine Tasche, nicht auf (LC2)
      ['große Beute ohne Tasche', () => { const a = I.getragen, t = I.tasche, u = I.auf; I.getragen = [{ d: 'beute', art: 'platzhalter', kg: 1, wert_pf: SOLL.beute_gross_pf }]; I.tasche = false; I.auf = false; return () => { I.getragen = a; I.tasche = t; I.auf = u; }; }],
      // Fassung 4: Summe der kleinen Stücke ab der Grenze, und ein Stück über 2 kg – beides ohne Tasche kaputt
      ['Beute-Summe ohne Tasche', () => { const a = I.getragen, t = I.tasche, u = I.auf; I.getragen = [{ d: 'beute', art: 'a', kg: 1, wert_pf: SOLL.beute_gross_pf / 2 }, { d: 'beute', art: 'b', kg: 1, wert_pf: SOLL.beute_gross_pf / 2 }]; I.tasche = false; I.auf = false; return () => { I.getragen = a; I.tasche = t; I.auf = u; }; }],
      ['schwere Beute ohne Tasche', () => { const a = I.getragen, t = I.tasche, u = I.auf; I.getragen = [{ d: 'beute', art: 'a', kg: SOLL.beute_klein_kg + 0.1, wert_pf: 100 }]; I.tasche = false; I.auf = false; return () => { I.getragen = a; I.tasche = t; I.auf = u; }; }]]) {
      const zur = an(); const p = I.pruefe(); if (!Object.values(p).some(v => v)) f.push('Selbstprüfung sieht ' + name + ' nicht'); zur(); }
    if (Object.values(I.pruefe()).some(v => v)) f.push('Selbstprüfung ohne Fehler meldet ' + JSON.stringify(I.pruefe())); })();
  // Langlauf: 6 echte Minuten an der Meile mit Leuten, Sturmhaube auf und Brecheisen ohne Tasche; Selbstprüfungen aller Kerne; Zahl der Ereignisse
  (() => { const T = welt({ saat: 9, leute: 2, dichte: 1, stunde: 12 }); geld(T, 2000); const tag = offen(T, B); vor(T, B); schritte(T, 1); T.I.kaufe('brecheisen'); T.I.kaufe('sturmhaube'); T.I.setze_auf(); const s = sp(T); s.x = SOLL.meile.x; s.y = SOLL.meile.y; void tag;
    const e0 = T.ev.length, p0 = T.P.fahndung.punkte; let fehler = 0; for (let k = 0; k < 360; k++) { schritte(T, RD); if (k % 20 === 0) for (const [n_, v] of [...Object.entries(T.I.pruefe()), ...Object.entries(T.N.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 6) f.push('Sekunde ' + k + ': ' + n_ + ' = ' + v); } }
    const n = evs(T, 'vermummt', e0).length, soll = 360 / SOLL.verdacht_s + 1; if (Math.abs(n - soll) > 1) f.push('Langlauf: ' + n + ' Ereignisse statt ' + soll); if (fehler) f.push(fehler + ' Fehler der Selbstprüfungen');
    MESS.push('Langlauf 6 echte Minuten an der Meile mit Sturmhaube und Brecheisen: ' + n + ' Ereignisse verdächtig, ' + [...T.P.taten.values()].filter(x => x.art === 'vermummt' && x.gemeldet).length + ' gemeldet, Fahndungspunkte ' + p0 + ' → ' + T.P.fahndung.punkte + ', Stufe ' + T.P.fahndung.stufe); })();
  (() => { let n = 0; for (const d of SOLL.unberuehrt) { n++; let alt = null; try { alt = cp.execSync('git show ' + ((SOLL.alt_je || {})[d] || SOLL.alt) + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } if (!fs.readFileSync(path.join(ROOT, d)).equals(alt)) f.push(d + ': geändert'); }
    // Lauf 10: dazu die Blöcke des Pakets C10 (Ermittlung) in npc.js und polizei.js – außerhalb der Blöcke C8 und C10 gleich
    const ohne = s => { let a = s.indexOf('AUSBAU-C Anfang (Paket C8'); if (a < 0) a = s.indexOf('AUSBAU-C Anfang (Paket C10'); if (a < 0) return s; const z0 = s.lastIndexOf('\n', a) + 1, e = s.indexOf('AUSBAU-C Ende', a); if (e < 0) return s; const z1 = s.indexOf('\n', e) + 1; return ohne(s.slice(0, z0) + s.slice(z1)); };
    for (const d of SOLL.markiert) { n++; let alt = null; try { alt = cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }).toString(); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } const neu = fs.readFileSync(path.join(ROOT, d), 'utf8');
      if (ohne(neu) !== alt) f.push(d + ': außerhalb des Blocks AUSBAU-C (Paket C8) geändert'); if (neu === alt) f.push(d + ': Block AUSBAU-C (Paket C8) fehlt'); }
    MESS.push(n + ' Dateien geprüft (' + SOLL.markiert.length + ' nur im Block C8 geändert)'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(PRUEF[5], f, 'alle Systeme mit Inventar (ohne Sichtbares) gleich wie ohne; Prüfsumme zweimal gleich; jedes Feld im Zustand; Selbstprüfung sieht sechs kaputte Stände; Langlauf 6 echte Minuten; Kerne unverändert, npc.js und polizei2.js nur im Block C8');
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
