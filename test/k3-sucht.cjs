// THE BLOCK – Prüfung Sucht und Nüchternheit, Teil A10a: Rauchen, Verlangen, Entzug, Entwöhnung, Nichtraucher (Ausbau-Lauf 12 der Spur A, 29.11.2026; Bauzettel docs/plan/bauzettel-sucht-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/sucht-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-sucht-mutationen.cjs.
// Sollwerte in der Tabelle SOLL dieses Tests (F66). Läuft auf denselben Daten wie die Probe-Spieldatei (wirtschaft.json, daten/wirtschaft.json, geld-orte.json – F58). Stürzt unter keinem verfälschten Kern ab (LA8).
// Schnittstelle (K3.Sucht3): new Sucht({ wirtschaft, geld, betriebe, laeden, gewahrsam(), unterwegs(), regeln }): kippen, letzte (Spielzeit der letzten Kippe), raucht() → ja/nein, kaufe(laden), rauche(),
//   lage() → { stufe: raucher|entwoehnung|nichtraucher, zustand: ruhig|verlangen|entzug1|entzug2, seit_s }, wirkung() → { ruhe, puste }, z, schritt, zustand, pruefe; Modul: lage_nach(seit_s, R).
//   Gegenproben an wirtschaft.js (spieler_kauft) laufen mit --wirtschaft <datei> (Fassung 2).
//   Gründe: gewahrsam, unterwegs, keine_kippe, raucht_schon, nicht_moeglich, keine_kippen_hier, zu, zu_weit, voll, kein_geld.
// Aufruf: node test/k3-sucht.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(process.argv.includes('--wirtschaft') ? process.argv[process.argv.indexOf('--wirtschaft') + 1] : path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/sucht.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['S1 Geld stimmt', 'S2 Läden', 'S3 Rauchen', 'S4 Stufen nach Zeit', 'S5 Rückfall und Zeitsprung', 'S6 Wirkung', 'S7 Ereignisse und Gleichlauf'];
const H = 3600, TAG = 86400;
// Fassung 2: Kauf über die Wirtschaft (Ware „Schachtel Zigaretten“ – wer sie laut daten/wirtschaft.json führt; Preis nach Lager), Tage ab der letzten Kippe, Nichtraucher ab 21 Tagen, Rückfall erst mit der 3. Kippe in 7 Tagen
const SOLL = { ware: 'Schachtel Zigaretten', grund_pf: 500, stueck: 19, max: 40, start_kippen: 5, start_vor_s: H, kippe_s: 300, nah_m: 8,
  arten: Object.keys(TAB.arten || {}).filter(a => (TAB.arten[a].waren || []).some(w => w[0] === 'Schachtel Zigaretten')).sort(),
  verlangen_s: 2 * H, entzug1_s: 4 * H, entzug2_s: 8 * H, entwoehnung_s: TAG, ew2_tage: 3, ew1_tage: 10, nichtraucher_s: 21 * TAG, rueckfall_n: 3, rueckfall_s: 7 * TAG,
  ruhe: { ruhig: 1, verlangen: 0.9, entzug1: 0.8, entzug2: 0.6 }, puste: { raucher: 0.9, entwoehnung: 0.95, nichtraucher: 1.15 }, ereignis_m: 5 };
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Sucht und Nüchternheit A10a (test/k3-sucht.cjs) ===');
let SU; try { SU = require(KERN); if (!SU.Sucht || !SU.lage_nach) throw new Error('keine Sucht im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/sucht-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Soll-Stufe aus der Tabelle (unabhängig vom Kern) ----------
function lageSoll(s) {
  if (s < SOLL.entwoehnung_s) return { stufe: 'raucher', zustand: s >= SOLL.entzug2_s ? 'entzug2' : s >= SOLL.entzug1_s ? 'entzug1' : s >= SOLL.verlangen_s ? 'verlangen' : 'ruhig' };
  if (s >= SOLL.nichtraucher_s) return { stufe: 'nichtraucher', zustand: 'ruhig' };
  const d = s / TAG; return { stufe: 'entwoehnung', zustand: d < SOLL.ew2_tage ? 'entzug2' : d < SOLL.ew1_tage ? 'entzug1' : 'verlangen' };
}
const kopie = o => JSON.parse(JSON.stringify(o));
const mitTuer = l => l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1;
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: 1, uhr: { start: o.start ?? 10 * H, tempo: o.tempo ?? 30 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { gewahrsam: false, unterwegs: false, auto: false, drin: false }; let k = null;
  if (o.mitKern !== false) { k = new SU.Sucht({ wirtschaft: w, geld: g, betriebe: b, laeden: wd, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, auto: () => zs.auto, drin: () => zs.drin, regeln: o.regeln }); W.melde_an('sucht', 'folgen', k); k.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 }; const ev = []; W.ereignisse.hoere(e => ev.push(e));
  return { W, g, w, b, k, zs, ev, wd };
}
const ok = r => !!(r && r.ok);
const erwarte = (f, name, r, soll) => { if (soll === true ? !ok(r) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
const bar = g => g.stand('sp:bar').s + g.stand('sp:bar').w;
const an = (T, x, y) => { T.W.spieler = { x, y, blick: 0 }; };
const tuer = (T, L, d = 0) => { const t = L.tuer || [L.x, L.y], dx = t[0] - L.x, dy = t[1] - L.y, n = Math.hypot(dx, dy) || 1; an(T, t[0] + dx / n * d, t[1] + dy / n * d); };
const wahl = f => WD.laeden.filter(f).sort((a, b) => a.id < b.id ? -1 : 1);
// ein offener Laden der Art jetzt (Tag 0, 10 Uhr: Kioske offen)
const offenJetzt = (T, art) => wahl(l => l.art === art && mitTuer(l)).find(l => { const L = T.w.laeden.get(l.id), t = T.W.uhr.t, d = Math.floor(t / TAG); return T.w.offen(L, d, (t - d * TAG) / 60); });
const LG = T => (T.k ? T.k.lage() : {});
// Lager der Zigaretten im Laden (Wirtschaft I): für einen Kauf mindestens n Stück (Einrichten des Falls, kein Sollwert)
const zig = (T, L) => { const X = T.w.laeden.get(L.id); return X.ware.find(x => x.n === SOLL.ware); };
const lager = (T, L, n = 20) => { const x = zig(T, L); if (x.bestand < n) { x.bestand = n; if (x.soll < n) x.soll = n; } return x; };
const preisJetzt = (T, L) => { const X = T.w.laeden.get(L.id); return T.w.preis(X, X.ware.findIndex(x => x.n === SOLL.ware)); };
const step = (T, n = 1) => { for (let i = 0; i < n; i++) T.W.schritt(); };

// ---------- S4 Stufen nach Zeit: jede Grenze eine Spielsekunde davor und genau darauf (reine Funktion und Welt) ----------
{
  const f = []; const G = [0, SOLL.verlangen_s, SOLL.entzug1_s, SOLL.entzug2_s, SOLL.entwoehnung_s, SOLL.ew2_tage * TAG, SOLL.ew1_tage * TAG, SOLL.nichtraucher_s, 40 * TAG];
  for (const g of G) for (const s of [g - 1, g, g + 1]) { if (s < 0) continue; const a = SU.lage_nach(s), b = lageSoll(s); if (!a || a.stufe !== b.stufe || a.zustand !== b.zustand) f.push('lage_nach(' + s + '): ' + JSON.stringify(a) + ' statt ' + JSON.stringify(b)); }
  // in der Welt: nach dem Start (vor 1 Stunde geraucht) die Grenzen über die Zeit
  { const T = welt(); step(T); const s0 = LG(T).seit_s; if (!(Math.abs(s0 - SOLL.start_vor_s - T.W.uhr.tempo * K3.SCHRITT) < 1e-6)) f.push('Start: seit ' + s0 + ' statt ' + SOLL.start_vor_s);
    for (const g of [SOLL.verlangen_s, SOLL.entzug1_s, SOLL.entzug2_s, SOLL.entwoehnung_s, SOLL.ew2_tage * TAG, SOLL.nichtraucher_s]) { T.W.uhr.t = T.k.letzte + g - 1; let L = LG(T), S = lageSoll(g - 1); if (L.zustand !== S.zustand || L.stufe !== S.stufe) f.push('Welt ' + (g - 1) + ' s: ' + JSON.stringify(L));
      T.W.uhr.t = T.k.letzte + g; L = LG(T); S = lageSoll(g); if (L.zustand !== S.zustand || L.stufe !== S.stufe) f.push('Welt ' + g + ' s: ' + JSON.stringify(L)); } }
  // ohne Welt: Lage wie zum Start (vor 1 Stunde geraucht), kein Absturz; im Gewahrsam läuft der Entzug weiter
  { const g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: kopie(WD), tabellen: TAB, geld: g }), k = new SU.Sucht({ wirtschaft: w, geld: g }); const L = k.lage(); if (L.stufe !== 'raucher' || L.zustand !== 'ruhig' || L.seit_s !== SOLL.start_vor_s) f.push('ohne Welt: ' + JSON.stringify(L)); }
  { const T = welt(); step(T); T.zs.gewahrsam = true; T.W.laufe(9 * H); if (LG(T).zustand !== 'entzug2') f.push('Gewahrsam 9 h: ' + JSON.stringify(LG(T))); }
  // zurückgestellte Uhr (Knopf „Uhr auf 15:00“ der Probe): keine Kippe in der Zukunft, ruhig, rauchen geht
  { const T = welt({ start: 20 * H }); step(T); T.k.rauche(); T.W.uhr.t -= 5 * H; step(T); const L = LG(T); if (!(L.seit_s >= 0) || T.k.raucht() || L.zustand !== 'ruhig') f.push('Uhr zurück: ' + JSON.stringify(L) + ' raucht ' + T.k.raucht()); erwarte(f, 'rauchen nach Uhr zurück', T.k.rauche(), true); }
  { const T = welt({ start: 20 * H }); step(T); T.k.rauche(); const t0 = T.k.letzte; T.W.uhr.t -= 5 * H; step(T); T.W.uhr.t = t0 + 100; if (T.k.raucht()) f.push('Uhr zurück und wieder vor: die alte Kippe brennt wieder'); if (LG(T).seit_s < 5 * H) f.push('Uhr zurück und wieder vor: seit ' + LG(T).seit_s); }
  pruef('S4 Stufen nach Zeit', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Grenzen 2 h, 4 h, 8 h, 24 h, 3, 10, 21 Tage nach der letzten Kippe: davor, darauf, danach; Start vor 1 Stunde geraucht');
}

// ---------- S2 Läden (Fassung 2: über die Wirtschaft – Preis nach Lager, Lager weniger, Umsatz) ----------
{
  const f = []; const beleg = [];
  if (SOLL.arten.join(',') !== 'kiosk,spaeti,tankstelle') f.push('Arten mit Zigaretten in den Daten: ' + SOLL.arten.join(','));
  for (const art of SOLL.arten) { const T = welt({ start: 2 * TAG + 12 * H }); step(T); const L = offenJetzt(T, art) || wahl(l => l.art === art).find(l => T.w.offen(T.w.laeden.get(l.id), 2, 12 * 60));
    if (!L) { f.push('Fall leer: kein offener Laden ' + art); continue; } T.k.kippen = 0; tuer(T, L); const x = lager(T, L), n0 = x.bestand, v0 = x.verkauft, X = T.w.laeden.get(L.id), u0 = X.z.umsatz_pf, p = preisJetzt(T, L), K0 = T.g.stand(X.kasse), k0 = K0.s + K0.w, b0 = bar(T.g), r = T.k.kaufe(L.id), K1 = T.g.stand(X.kasse);
    erwarte(f, 'Kauf ' + art, r, true); if (ok(r) && (T.k.kippen !== SOLL.stueck || b0 - bar(T.g) !== p || K1.s + K1.w - k0 !== p || x.bestand !== n0 - 1 || x.verkauft !== v0 + 1 || X.z.umsatz_pf - u0 !== p || r.pf !== p)) f.push(art + ': ' + T.k.kippen + ' Kippen, −' + (b0 - bar(T.g)) + ' (Preis ' + p + '), Lager ' + n0 + '→' + x.bestand + ', Umsatz +' + (X.z.umsatz_pf - u0)); }
  beleg.push(SOLL.arten.join(', ') + ' verkaufen (Ware der Wirtschaft)');
  { const T = welt({ start: 2 * TAG + 12 * H }); step(T); for (const art of ['friseur', 'supermarkt', 'kneipe']) { const F = wahl(l => l.art === art && mitTuer(l))[0]; if (!F) continue; tuer(T, F); erwarte(f, art, T.k.kaufe(F.id), 'keine_kippen_hier'); } erwarte(f, 'unbekannter Laden', T.k.kaufe('X0'), 'nicht_moeglich'); }
  // Mangelpreis und leeres Lager
  { const T = welt(); step(T); const K = offenJetzt(T, 'kiosk'); tuer(T, K); const x = lager(T, K); x.soll = 40; x.bestand = 1; const p = preisJetzt(T, K); if (!(p > SOLL.grund_pf)) f.push('Fall: kein Mangelpreis (' + p + ')'); T.k.kippen = 0; const b0 = bar(T.g), z0 = T.k.z.kauf_pf, r = T.k.kaufe(K.id); if (!ok(r) || b0 - bar(T.g) !== p || T.k.z.kauf_pf - z0 !== p) f.push('Mangelpreis: −' + (b0 - bar(T.g)) + ', gezählt +' + (T.k.z.kauf_pf - z0) + ' statt ' + p);
    T.k.kippen = 0; const k0 = T.k.kippen; erwarte(f, 'leeres Lager', T.k.kaufe(K.id), 'leer'); if (T.k.kippen !== k0) f.push('leeres Lager gibt Kippen'); }
  // Grenze 8,0 / 8,1 m an der Tür (weiter von der Mitte weg), an der Mitte schräg (Luftlinie)
  { const T = welt(); step(T); const K = offenJetzt(T, 'kiosk'); if (!K) f.push('Fall leer: Kiosk offen'); else { lager(T, K, 60); T.k.kippen = 0; tuer(T, K, SOLL.nah_m + 0.1); if (Math.hypot(K.x - T.W.spieler.x, K.y - T.W.spieler.y) <= SOLL.nah_m) f.push('Fall: Mitte zu nah');
      erwarte(f, '8,1 m vor der Tür', T.k.kaufe(K.id), 'zu_weit'); tuer(T, K, SOLL.nah_m - 1e-9); erwarte(f, 'knapp 8,0 m vor der Tür', T.k.kaufe(K.id), true);
      T.k.kippen = 0; const t = K.tuer, dx = t[0] - K.x, dy = t[1] - K.y, n = Math.hypot(dx, dy); an(T, K.x - dx / n * (SOLL.nah_m - 1e-9), K.y - dy / n * (SOLL.nah_m - 1e-9)); erwarte(f, 'knapp 8,0 m hinter der Mitte', T.k.kaufe(K.id), true);
      // schräg zur Mitte: 7,9 m Luftlinie unter 45° vom Weg zur Tür weg (Achsabstände je 5,6 m) – ja; 8,1 m – nein
      const ux = -dx / n, uy = -dy / n, wx = (ux - uy) / Math.SQRT2, wy = (uy + ux) / Math.SQRT2;
      for (const [d, soll] of [[7.9, true], [8.1, 'zu_weit']]) { T.k.kippen = 0; an(T, K.x + wx * d, K.y + wy * d); if (Math.hypot(t[0] - T.W.spieler.x, t[1] - T.W.spieler.y) <= SOLL.nah_m) { f.push('Fall: Tür zu nah (schräg)'); continue; } erwarte(f, 'schräg ' + d + ' m von der Mitte', T.k.kaufe(K.id), soll); }
      // voll: 22 + 19 = 41 > 40 nein, 21 + 19 = 40 ja
      tuer(T, K); T.k.kippen = SOLL.max - SOLL.stueck + 1; erwarte(f, 'voll (41)', T.k.kaufe(K.id), 'voll'); T.k.kippen = SOLL.max - SOLL.stueck; erwarte(f, 'genau 40', T.k.kaufe(K.id), true); if (T.k.kippen !== SOLL.max) f.push('40 erwartet: ' + T.k.kippen);
      // kein Geld: keine Kippen; Schwarzgeld zuerst
      T.k.kippen = 0; const p = preisJetzt(T, K), B = T.g.stand('sp:bar'); T.g.vernichte('sp:bar', B.s + B.w, 'entwickler', { wie: 'sauber_zuerst' }); T.g.schoepfe('sp:bar', p - 1, 's', 'entwickler'); erwarte(f, 'ein Pfennig zu wenig', T.k.kaufe(K.id), 'kein_geld'); if (T.k.kippen !== 0) f.push('ohne Geld ' + T.k.kippen + ' Kippen');
      T.g.schoepfe('sp:bar', 300, 'w', 'entwickler'); const s0 = T.g.stand('sp:bar').s, r = T.k.kaufe(K.id), B1 = T.g.stand('sp:bar'); if (!ok(r) || B1.w !== 0 || s0 - B1.s !== p - 300) f.push('Schwarzgeld zuerst: schwarz ' + B1.w + ', sauber −' + (s0 - B1.s)); } }
  // geschlossen: Kiosk nachts um 3 (nach offen()), Pleite
  { const T = welt({ start: 3 * H }); step(T); const K = wahl(l => l.art === 'kiosk' && mitTuer(l)).find(l => !T.w.offen(T.w.laeden.get(l.id), 0, 3 * 60)); if (!K) f.push('Fall leer: Kiosk zu um 3'); else { lager(T, K); T.k.kippen = 0; tuer(T, K); erwarte(f, 'geschlossen', T.k.kaufe(K.id), 'zu'); } }
  { const T = welt(); step(T); const K = wahl(l => l.art === 'kiosk' && mitTuer(l)).find(l => { const r = T.b.pleite_erzwingen(l.id); return r && r.ok; }); if (!K) f.push('Fall leer: Pleite'); else { T.k.kippen = 0; tuer(T, K); erwarte(f, 'nach der Pleite', T.k.kaufe(K.id), 'zu'); } }
  // nur zu Fuß und draußen; nicht im eigenen Laden
  { const T = welt(); step(T); const K = offenJetzt(T, 'kiosk'); lager(T, K); tuer(T, K); T.k.kippen = 0;
    for (const [k, g] of [['gewahrsam', 'gewahrsam'], ['unterwegs', 'unterwegs'], ['auto', 'im_auto'], ['drin', 'drinnen']]) { T.zs[k] = true; erwarte(f, 'Kauf ' + k, T.k.kaufe(K.id), g); T.zs[k] = false; }
    const E = wahl(l => l.art === 'kiosk' && mitTuer(l)).find(l => T.b.kaufbar(l.id) && T.b.kaufbar(l.id).ok !== false && T.g.schoepfe('sp:konto', 50000000, 's', 'entwickler') && T.g.schoepfe('sp:bar', 50000000, 's', 'entwickler') && (T.b.kaufen(l.id) || {}).ok);
    if (!E) f.push('Fall leer: eigener Kiosk'); else { const XE = T.w.laeden.get(E.id), offen = T.w.offen(XE, Math.floor(T.W.uhr.t / TAG), (T.W.uhr.t % TAG) / 60); lager(T, E); tuer(T, E); const r = T.k.kaufe(E.id); if (offen) erwarte(f, 'im eigenen Laden', r, 'eigener_laden'); else if (r.ok) f.push('eigener Laden zu, aber verkauft'); } }
  pruef('S2 Läden', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + beleg.join(', ') + '; Mangelpreis, leeres Lager; andere Arten nicht; 8,0 m an Tür und Mitte (auch schräg); 40 höchstens; Schwarzgeld zuerst; zu, Pleite, Gewahrsam, Fahrgast, Auto, drinnen, eigener Laden');
}

// ---------- S3 Rauchen ----------
{
  const f = [];
  { const T = welt(); step(T); T.k.kippen = 0; erwarte(f, 'ohne Kippe', T.k.rauche(), 'keine_kippe'); }
  { const T = welt(); step(T); const n0 = T.k.kippen; if (n0 !== SOLL.start_kippen) f.push('Start: ' + n0 + ' Kippen'); const r = T.k.rauche(); erwarte(f, 'rauchen', r, true); const t0 = T.W.uhr.t;
    if (T.k.kippen !== n0 - 1 || T.k.letzte !== t0 || !T.k.raucht()) f.push('nach dem Anzünden: ' + T.k.kippen + ' Kippen, letzte ' + T.k.letzte + ' statt ' + t0);
    erwarte(f, 'zweite Kippe während der ersten', T.k.rauche(), 'raucht_schon');
    while (T.W.uhr.t + 2 * T.W.uhr.tempo * K3.SCHRITT <= t0 + SOLL.kippe_s) step(T); step(T); if (T.W.uhr.t < t0 + SOLL.kippe_s && !T.k.raucht()) f.push('Kippe vor 5 Spielminuten aus (' + (T.W.uhr.t - t0) + ' s)');   // die Kippe brennt von t0 bis vor t0 + 300 s
    step(T); if (T.k.raucht()) f.push('Kippe nach 5 Spielminuten noch an (' + (T.W.uhr.t - t0) + ' s)'); erwarte(f, 'danach die nächste', T.k.rauche(), true); }
  { const T = welt(); step(T); T.k.rauche(); const t0 = T.W.uhr.t; T.W.uhr.t = t0 + SOLL.kippe_s - 0.1; if (!T.k.raucht()) f.push('299,9 s: aus'); T.W.uhr.t = t0 + SOLL.kippe_s; if (T.k.raucht()) f.push('genau 300 s: noch an'); }
  { const T = welt(); step(T); T.zs.gewahrsam = true; erwarte(f, 'im Gewahrsam', T.k.rauche(), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'als Fahrgast', T.k.rauche(), 'unterwegs'); T.zs.unterwegs = false; T.zs.drin = true; T.zs.auto = true; erwarte(f, 'drinnen und im eigenen Auto', T.k.rauche(), true); T.zs.drin = false; T.zs.auto = false; }
  // die Kippe zählt ab dem Anzünden: Lage danach ruhig, auch mitten im Entzug
  { const T = welt(); step(T); T.W.uhr.t += 9 * H; if (LG(T).zustand !== 'entzug2') f.push('Fall: nach 10 h nicht Entzug 2'); T.k.rauche(); if (LG(T).zustand !== 'ruhig' || LG(T).stufe !== 'raucher') f.push('nach der Kippe: ' + JSON.stringify(LG(T))); }
  pruef('S3 Rauchen', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Start 5 Kippen; eine Kippe 5 Spielminuten; nicht zwei zugleich; Gewahrsam und Fahrgast gesperrt; danach ruhig');
}

// ---------- S5 Rückfall und Zeitsprung (Fassung 2: ein Nichtraucher wird erst mit der 3. Kippe in 7 Tagen wieder Raucher) ----------
{
  const f = [];
  const a = welt(), b = welt(); step(a); step(b); a.W.uhr.t += 30 * TAG; b.W.laufe(30 * TAG); const La = LG(a), Lb = LG(b);
  if (La.stufe !== 'nichtraucher' || Lb.stufe !== 'nichtraucher' || La.seit_s !== Lb.seit_s) f.push('30 Tage: ' + JSON.stringify([La, Lb]));
  // eine, zwei Kippen: Nichtraucher bleibt; die dritte in 7 Tagen: Raucher, ruhig, nach 8 h Entzug 2
  a.k.rauche(); if (LG(a).stufe !== 'nichtraucher') f.push('1. Kippe als Nichtraucher: ' + JSON.stringify(LG(a)));
  a.W.uhr.t += 3 * TAG; a.k.rauche(); if (LG(a).stufe !== 'nichtraucher') f.push('2. Kippe: ' + JSON.stringify(LG(a)));
  a.W.uhr.t += 4 * TAG - 1; a.k.rauche(); if (LG(a).stufe !== 'raucher' || LG(a).zustand !== 'ruhig') f.push('3. Kippe knapp in 7 Tagen: ' + JSON.stringify(LG(a)));
  a.W.uhr.t += SOLL.entzug2_s; if (LG(a).zustand !== 'entzug2') f.push('danach Entzug: ' + JSON.stringify(LG(a)));
  // drei Kippen über genau 7 Tage verteilt: bleibt Nichtraucher
  { const T = welt(); step(T); T.W.uhr.t += 30 * TAG; T.k.rauche(); T.W.uhr.t += 4 * TAG; T.k.rauche(); T.W.uhr.t += 3 * TAG; T.k.rauche(); if (LG(T).stufe !== 'nichtraucher') f.push('3 Kippen in genau 7 Tagen: ' + JSON.stringify(LG(T))); }
  // Rückfall mitten in der Entwöhnung (Tag 5): wieder Raucher, ruhig
  { const T = welt(); step(T); T.W.uhr.t = T.k.letzte + 5 * TAG; if (LG(T).stufe !== 'entwoehnung') f.push('Fall: Entwöhnung'); T.k.rauche(); if (LG(T).stufe !== 'raucher' || LG(T).zustand !== 'ruhig') f.push('Rückfall Tag 5: ' + JSON.stringify(LG(T))); }
  pruef('S5 Rückfall und Zeitsprung', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + '30 Tage über die Uhr und über Schritte gleich (Nichtraucher); 1., 2. Kippe bleibt Nichtraucher, 3. in 7 Tagen → Raucher; in der Entwöhnung jede Kippe → Raucher');
}

// ---------- S6 Wirkung ----------
{
  const f = [];
  for (const s of [0, SOLL.verlangen_s, SOLL.entzug1_s, SOLL.entzug2_s, SOLL.entwoehnung_s, 4 * TAG, 15 * TAG, SOLL.nichtraucher_s]) {
    const T = welt(); step(T); T.W.uhr.t = T.k.letzte + s; const L = lageSoll(s), w = T.k.wirkung();
    if (!w || w.ruhe !== SOLL.ruhe[L.zustand] || w.puste !== SOLL.puste[L.stufe]) f.push(s + ' s: ' + JSON.stringify(w) + ' statt Ruhe ' + SOLL.ruhe[L.zustand] + ', Puste ' + SOLL.puste[L.stufe]); }
  pruef('S6 Wirkung', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'Ruhe 1 / 0,9 / 0,8 / 0,6, Puste Raucher 0,9, Entwöhnung 0,95, Nichtraucher 1,15');
}

// ---------- S7 Ereignisse und Gleichlauf ----------
{
  const f = [];
  { const T = welt(); step(T); an(T, 123.5, 456.5); T.k.rauche(); step(T, 2); T.k.rauche(); T.k.kippen = 0; T.k.rauche(); T.zs.gewahrsam = true; T.k.kippen = 3; T.k.rauche(); step(T, 2); const E = T.ev.filter(e => e.art === 'rauchen');
    if (E.length === 1 && (E[0].x !== 123.5 || E[0].y !== 456.5)) f.push('Ereignis nicht am Spieler: ' + E[0].x + ',' + E[0].y);
    if (E.length !== 1 || E[0].reichweite !== SOLL.ereignis_m || E[0].dauer !== SOLL.kippe_s || E[0].von !== 'sucht') f.push('Ereignisse: ' + JSON.stringify(E.map(e => [e.reichweite, e.dauer, e.von]))); }
  { const lauf = () => { const T = welt(); step(T); T.k.rauche(); step(T, 30); return T; }, a = lauf(), b = lauf(); const s0 = a.W.pruefsumme(); if (s0 !== b.W.pruefsumme()) f.push('gleiche Welten, andere Prüfsumme');
    a.k.kippen++; if (a.W.pruefsumme() === s0) f.push('Prüfsumme sieht die Kippen nicht'); a.k.kippen--; a.k.letzte += 7; if (a.W.pruefsumme() === s0) f.push('Prüfsumme sieht die letzte Kippe nicht'); a.k.letzte -= 7; a.k.zaehlt += 7; if (a.W.pruefsumme() === s0) f.push('Prüfsumme sieht die zählende Kippe nicht'); a.k.zaehlt -= 7; if (!Array.isArray(a.k.gelegen)) f.push('keine Liste gelegentlicher Kippen'); else { a.k.gelegen.push(1); if (a.W.pruefsumme() === s0) f.push('Prüfsumme sieht gelegentliche Kippen nicht'); a.k.gelegen.pop(); }
    if (a.k.z.kauf_pf !== 0) f.push('kauf_pf ohne Kauf');
    const p = a.k.pruefe(); if (!p || Object.values(p).some(v => v !== 0)) f.push('pruefe() ' + JSON.stringify(p)); a.k.kippen = SOLL.max + 1; const q = a.k.pruefe(); if (!q || !Object.values(q).some(v => v !== 0)) f.push('pruefe() sieht 41 Kippen nicht'); }
  pruef('S7 Ereignisse und Gleichlauf', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + 'je Kippe ein Ereignis rauchen (5 m, 300 s); Prüfsumme gleich und sieht Kippen und letzte Kippe; Selbstprüfung');
}

// ---------- S1 Geld stimmt (zwei Welten, 8 Spieltage, je Tag eine Schachtel) und Langlauf ----------
let langlauf = '';
{
  const f = [], TAGE = 8;
  const lauf = mit => { const T = welt({ start: 0, tempo: 1800, mitKern: mit }), tage = []; let kassen = new Set(), n = 0, minus = 0;
    for (let d = 0; d < TAGE; d++) { T.W.laufe(d * TAG + 11 * H - T.W.uhr.t);
      if (mit) { const K = offenJetzt(T, 'kiosk'); if (K && zig(T, K).bestand > 0) { T.k.kippen = 0; tuer(T, K); const b0 = bar(T.g), L = T.w.laeden.get(K.id), k0 = T.g.stand(L.kasse), p = preisJetzt(T, K); const kv = k0.s + k0.w, r = T.k.kaufe(K.id);
        if (ok(r)) { n++; kassen.add(L.kasse); const k1 = T.g.stand(L.kasse); minus += b0 - bar(T.g); if (b0 - bar(T.g) !== p || k1.s + k1.w - kv !== p || r.pf !== p) f.push('Tag ' + d + ': Bargeld −' + (b0 - bar(T.g)) + ', Kasse +' + (k1.s + k1.w - kv)); } } }
      T.W.laufe((d + 1) * TAG - T.W.uhr.t); const p = T.g.pruefe(); if (Object.values(p).some(v => v)) f.push('geld.pruefe() Tag ' + d);
      const m = new Map(); for (const [id, t] of T.g.t) m.set(id, t.s + t.w); tage.push(m); }
    return { T, tage, kassen, n, minus }; };
  const o = lauf(false), m = lauf(true); let abw = 0, e1 = '';
  // die Wirtschaft verkauft danach anders (Lager, Umsatz) – nur die Kassen der Kioske dürfen abweichen; der Topf der Bewohner und der Markt nicht
  // markt: Kaufkraft, die ein Bewohner am leeren Lager nicht los wurde, geht nach auswärts (wirtschaft.js „verpasst“) – Folge des Kaufs aus demselben Lager (eine Wahrheit)
  for (let d = 0; d < TAGE; d++) for (const [id, v] of o.tage[d]) { if (id === 'sp:bar' || m.kassen.has(id) || id === 'markt') continue; const v2 = m.tage[d].get(id); if (v2 !== v) { abw++; if (!e1) e1 = 'Tag ' + d + ' ' + id; } }
  if (m.n < TAGE - 2) f.push('Fall leer: ' + m.n + ' Käufe'); if (abw) f.push(abw + ' Topf-Stände anders (' + e1 + ')');
  // Langlauf: 30 Spieltage Raucher (rauchen bei Verlangen, kaufen wenn leer) gegen Aufhören ab Tag 2 (echte Zeit, Tempo 30 – nur die Sucht mit Geld und Wirtschaft)
  { const R = welt({ start: 0 }), A = welt({ start: 0 }); let kauf = 0, leer = 0; R.g.schoepfe('sp:bar', 200000, 's', 'entwickler');
    const tag = T => Math.floor(T.W.uhr.t / TAG); let nr = -1;
    while (R.W.uhr.t < 30 * TAG) { R.W.laufe(1800); const L = LG(R); if (L.zustand !== 'ruhig' && !R.k.raucht()) { if (!R.k.kippen) { for (const art of SOLL.arten) { let K = null; for (const l of wahl(q => q.art === art && mitTuer(q))) { const X = R.w.laeden.get(l.id), t = R.W.uhr.t, d = Math.floor(t / TAG); if (R.w.offen(X, d, (t - d * TAG) / 60) && zig(R, l).bestand > 0) { K = l; break; } } if (K) { tuer(R, K); if (ok(R.k.kaufe(K.id))) { kauf++; break; } } } if (!R.k.kippen) leer++; an(R, 0, 0); } R.k.rauche(); } }
    while (A.W.uhr.t < 30 * TAG) { A.W.laufe(1800); if (tag(A) < 2) { const L = LG(A); if (L.zustand !== 'ruhig' && !A.k.raucht() && A.k.kippen) A.k.rauche(); } if (nr < 0 && LG(A).stufe === 'nichtraucher') nr = tag(A); }
    const je = R.k.z.geraucht / 30;
    if (!(je > 9 && je <= 12)) f.push('Langlauf: ' + je.toFixed(1) + ' Kippen je Tag (höchstens 12 je 24 Stunden)'); if (LG(R).stufe !== 'raucher') f.push('Langlauf: Raucher wurde ' + LG(R).stufe); const nr_soll = Math.floor((A.k.letzte + SOLL.nichtraucher_s) / TAG); if (nr !== nr_soll) f.push('Aufhören: Nichtraucher an Tag ' + nr + ' statt ' + nr_soll + ' (letzte Kippe + 21 Tage)');
    langlauf = 'Langlauf 30 Spieltage (2 000 DM Startgeld, Kauf an der nächsten offenen Stelle mit Lager): Raucher ' + je.toFixed(1) + ' Kippen je Tag, ' + kauf + ' Schachteln (' + (R.k.z.kauf_pf / 100 / 30).toFixed(2) + ' DM je Spieltag), ' + leer + '-mal keine Kippe zu bekommen; wer ab Tag 2 nicht mehr raucht, ist an Tag ' + nr + ' Nichtraucher'; }
  pruef('S1 Geld stimmt', !f.length, (f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') + ' · ' : '') + TAGE + ' Tage mit und ohne Kauf: jeder der ' + o.tage[0].size + ' Töpfe außer Bargeld, Kassen der Kioske und Markt (verpasste Kaufkraft) gleich; je Kauf der Preis der Wirtschaft vom Bargeld in die Kasse; ' + langlauf);
}

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-sucht-mutationen.cjs'))) {
  const MU = require('./k3-sucht-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sucht-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-sucht-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('wirtschaft.js') ? '--wirtschaft' : '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/sucht-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
