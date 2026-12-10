// THE BLOCK – Prüfung „nur Machbares im Aktionsmenü“ (Strang M, Paket M1b; Auftrag 2026-12-10-0319-m1b; Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 10).
// Wunsch 10.12., 01:52: „Es sollten nur die Dinge angezeigt werden die möglich bzw. machbar sind“.
// Gemessen wird gegen den ECHTEN Kern, nicht gegen machbar.js: an festen Lagen (Ort × Ausstattung) wird jede Handlung, die die Schicht am Ort findet (ziele), in einer
// frischen Welt derselben Lage wirklich ausgeführt (je Auswahl, bis eine geht). Soll:
//   MB1 angeboten ⇒ der Kern nimmt an (ok) – sonst steht etwas Unmögliches im Menü (der Wunsch)
//   MB2 nicht angeboten ⇒ der Kern lehnt jede Auswahl ab – sonst versteckt das Menü etwas, das geht
//   MB3 leere Straße: höchstens so viele Angebote, wie der Kern dort annimmt (Zahl je Lage im Beleg)
//   MB4 Lage nachgebaut: zwei frische Welten derselben Lage zeigen dieselben Ziele (sonst misst MB1/MB2 an einer anderen Lage)
//   MB5 jede Lage-Art kommt vor: Laden, Person, Automat, Wohnung, leere Straße, Händler; arm und ausgestattet (LM22: „X fehlt“ nur, wenn X dort vorkommen kann)
// Ausgänge, die erst beim Ausführen entstehen (Zufall, Gegenüber), zählen nicht als „unmöglich“: AUSGANG unten (Liste im Beleg).
// Aufruf: node --max-old-space-size=6000 test/k3-machbar.cjs [--ausgangswert] [--gegenprobe <name>] [--nur <Lage,…>]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..'), A_ = process.argv;
const AUS = A_.includes('--ausgangswert'), GEGEN = A_.includes('--gegenprobe') ? A_[A_.indexOf('--gegenprobe') + 1] : '';
const NUR = A_.includes('--nur') ? new Set(A_[A_.indexOf('--nur') + 1].split(',')) : null;
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const KERNE = { K3: 'fundament', G3: 'geld', W3: 'wirtschaft', LW: 'lieferwagen', B3: 'betriebe', V3: 'verkehr', FU: 'fuss', L3: 'leute', N3: 'npc', M2: 'npc2', P3: 'polizei', P2: 'polizei2', OE: 'oepnv', MF: 'mitfahren', TX: 'taxi', SB: 'strassenbahn',
  AR: 'arbeit', KK: 'kleinkram', AU: 'aufstieg', IM: 'immobilien', WA: 'ware', LA: 'labor', FD: 'fund', FM: 'flohmarkt', TF: 'telefon', SU: 'sucht', RA: 'rausch', SP: 'spielstand', KU: 'kurier', VL: 'verkehrsleute', PW: 'polizeiwagen', AK: 'autoklau', SC: 'schaden', AH: 'autohaendler', RN: 'rennen', WT: 'wagentypen',
  LB: 'leben', NK: 'nahkampf', SK: 'schuss', KR: 'kampfreaktion', CR: 'crews', SZ: 'szenen', IV: 'inventar', WF: 'wurf', ER: 'ermittlung' };
const M = {}; for (const [k, n] of Object.entries(KERNE)) M[k] = lade(n);
const GS = lade('gesamt'), GC = lade('gesamt_c'), AK3 = lade('aktionen'), MB = lade('machbar');
const AUSGANG = new Set(['kein_taxi', 'lehnt_ab', 'schon_gefragt', 'kein_kunde', 'takt', 'veraergert']);   // Ausgang beim Ausführen (Zufall, Gegenüber, Takt der Schläge), keine Bedingung

// ---------- Gegenproben: machbar.js absichtlich falsch (zur Laufzeit am Modul, nicht an der Datei) ----------
const GP = {
  musik: () => { MB.M.musik_spielen = () => null; },                       // ohne Gitarre angeboten
  kuendigen: () => { MB.M.kuendigen = () => null; },                       // ohne Stelle angeboten
  bus: () => { const f = MB.M.bus_einsteigen; MB.M.bus_einsteigen = () => null; MB.M.tram_einsteigen = () => null; },   // ohne Bus am Halt
  geld: () => { for (const h of ['betrieb_kaufen', 'wohnung_kaufen', 'gitarre_kaufen', 'waffe_kaufen']) MB.M[h] = () => null; },   // Geld nicht geprüft
  streng: () => { MB.M.stelle_annehmen = () => 'x'; MB.M.ueberfall = () => 'x'; },   // zu streng: versteckt, was geht
  waffe: () => { MB.M.schiessen = () => null; MB.M.nachladen = () => null; },   // ohne Schusswaffe
  aus: () => { for (const k of Object.keys(MB.M)) MB.M[k] = () => null; },   // ganz aus (= Stand vor M1b)
};
if (GEGEN && !GP[GEGEN]) { console.log('unbekannte Gegenprobe ' + GEGEN); process.exit(2); }
if (GEGEN) GP[GEGEN]();
if (AUS) GP.aus();

// ---------- Daten: D der Hauptfassung ----------
const HAUPT = path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html');
const DSTR = (() => {
  const st = fs.statSync(HAUPT), C = path.join(os.tmpdir(), 'aktionen-d-' + st.size + '-' + Math.floor(st.mtimeMs) + '.json');
  if (fs.existsSync(C)) return fs.readFileSync(C, 'utf8');
  const s = fs.readFileSync(HAUPT, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { const r = s.slice(i, j + 1); fs.writeFileSync(C, r); return r; } } }
  throw new Error('D nicht gefunden');
})();
function welt(start) {
  const D = JSON.parse(DSTR), T = GS.baue(M, D, { saat: 3, start: start ?? 14 * 3600, messen: false }); GC.haenge_an(M, D, T);
  return { T, D, A: new AK3.Aktionen({ T, daten: D }), W: T.W };
}
const setz = (w, p) => { w.W.spieler.x = p[0]; w.W.spieler.y = p[1]; };
const pf = dm => Math.round(dm * 100);

// ---------- Ausstattung ----------
const AUSST = {
  arm: w => {},
  voll: w => { const T = w.T; T.G.schoepfe('sp:bar', pf(6000), 's', 'entwickler'); T.G.schoepfe('sp:bar', pf(800), 'w', 'entwickler'); T.G.schoepfe('sp:konto', pf(5000), 's', 'entwickler');
    T.Kk.gitarre = true; T.Kk.beutel = 6; T.Su.kippen = 4; const s0 = Object.keys(T.Wa.R.sorten)[0]; T.Wa.einlege(s0, 3);
    const sw = Object.keys(T.Sw.R.waffen)[0]; T.Sw.gib(sw, 1); T.Sw.waehle(sw); T.L.leben = Math.round(T.L.R.leben_max / 2); },
};
// ---------- Orte (aus den Daten; das erste passende, fest) ----------
const erstes = (w, art, f) => { const L = w.A.orte(art).filter(o => !f || f(o, w)); return L.length ? L[0].pk[L[0].pk.length - 1] : null; };
const offenerLaden = (o, w) => { const s = w.T.Be.S.get(o.id); return !!(s && s.handel && w.T.Be.einzel(s.L) && s.stand === 'offen'); };
const ORT = {
  strasse: w => [w.W.spieler.x, w.W.spieler.y],
  laden: w => erstes(w, 'laden', offenerLaden),
  kiosk: w => erstes(w, 'laden', (o, w) => o.laden === 'kiosk' && offenerLaden(o, w)),
  troedel: w => erstes(w, 'laden', o => o.laden === w.T.Fd.R.troedel_art),
  automat: w => erstes(w, 'automat'),
  schalter: w => erstes(w, 'automat', o => o.daten && o.daten.schalter),
  wohnung: w => erstes(w, 'wohnung'),
  mietshaus: w => erstes(w, 'mietshaus'),
  versteck: w => erstes(w, 'versteck'),
  hehler: w => erstes(w, 'hehler'),
  telefon: w => erstes(w, 'telefon'),
  halt: w => erstes(w, 'halt_bus'),
  waffen: w => erstes(w, 'waffenhaendler'),
  imbiss: w => erstes(w, 'imbiss'),
  apotheke: w => erstes(w, 'apotheke'),
  klamotten: w => erstes(w, 'klamotten'),
  person: w => { const h = erstes(w, 'halt_bus'); setz(w, h); w.W.laufe_echt(8); const F = w.T.F; for (const m of F.leute) { const q = w.T.N2.lage0(m); if (q && isFinite(q.x)) return [q.x + 1, q.y]; } return null; },
};
// Lagen: Ort × Ausstattung (dazu nachts am Laden)
const LAGEN = [];
for (const o of Object.keys(ORT)) for (const a of Object.keys(AUSST)) LAGEN.push({ n: o + '/' + a, ort: o, aus: a });
LAGEN.push({ n: 'laden/voll/nachts', ort: 'laden', aus: 'voll', start: 3 * 3600 });
// zweiter Prüfer M1b, Befund 6c: Zustände, die vorher keine Lage erreichte – eigener Betrieb, Laden nicht offen geführt, eigene Wohnung, im Unterschlupf (Ablage leer/voll), Gewahrsam, Straße nachts
const ZUSATZ = {
  eigen: w => { const o = w.A.orte('laden').find(o => offenerLaden(o, w)); const r = w.T.Be.kaufen(o.id); if (!r.ok) throw new Error('Betrieb kaufen: ' + r.grund); },   // vorher setz an den Laden (Kauf braucht die Nähe)
  leer: w => { const o = w.A.orte('laden').find(o => offenerLaden(o, w)); w.T.Be.S.get(o.id).stand = 'leer'; },
  wohnung: w => { const o = w.A.orte('wohnung')[0]; const r = w.T.Im.kaufen(o.id); if (!r.ok) throw new Error('Wohnung kaufen: ' + r.grund); },
  drin: w => { const r = w.T.Q.rein(); if (!r.ok) throw new Error('rein ' + r.grund); },
  drin_voll: w => { const r = w.T.Q.rein(); if (!r.ok) throw new Error('rein ' + r.grund); const A = w.T.I.ablage_hier(); const L = w.T.I.lager_von(A.id); const d0 = Object.keys(w.T.I.DI).find(d => !w.T.I.DI[d].gross && w.T.I.DI[d].kaufbar !== false); while (L.length < w.T.I.R.ablage_max) L.push({ d: d0 }); },
  gewahrsam: w => { w.T.Q.gewahrsam = { seit: w.W.uhr.t, stufe: 1, kaution: 50000, frei_t: w.W.uhr.t + 86400, ort: { x: w.W.spieler.x, y: w.W.spieler.y }, eingezogen: {} }; },
};
for (const a of ['arm', 'voll']) { LAGEN.push({ n: 'laden/' + a + '/eigen', ort: 'laden', aus: a, zus: 'eigen' }); LAGEN.push({ n: 'wohnung/' + a + '/eigen', ort: 'wohnung', aus: a, zus: 'wohnung' });
  LAGEN.push({ n: 'versteck/' + a + '/drin', ort: 'unterschlupf', aus: a, zus: 'drin' }); LAGEN.push({ n: 'strasse/' + a + '/gewahrsam', ort: 'strasse', aus: a, zus: 'gewahrsam' }); }
LAGEN.push({ n: 'laden/voll/leer', ort: 'laden', aus: 'voll', zus: 'leer' }, { n: 'versteck/voll/drin_voll', ort: 'unterschlupf', aus: 'voll', zus: 'drin_voll' }, { n: 'strasse/voll/nachts', ort: 'strasse', aus: 'voll', start: 2 * 3600 });
ORT.unterschlupf = w => { const u = w.T.Q.unterschlupfe()[0]; return u ? [u.x, u.y] : null; };
const lage = L => { const w = welt(L.start); const p = ORT[L.ort](w); if (!p) return null; AUSST[L.aus](w); setz(w, p); if (L.zus) { if (L.zus === 'eigen' || L.zus === 'wohnung') w.T.G.schoepfe('sp:konto', pf(5000000), 's', 'entwickler'); ZUSATZ[L.zus](w); if (L.aus === 'voll') w.T.I.getragen.push({ d: Object.keys(w.T.I.DI).find(d => !w.T.I.DI[d].gross && w.T.I.DI[d].kaufbar !== false) }); } return w; };

// ---------- Auswahl je Handlung (aus den Kernen, nicht aus machbar.js) ----------
const sorten = w => Object.keys(w.T.Wa.R.sorten);
const VARS = {
  // Auswahlen wie das Menü (aktionen_schicht.js VAR/BETRAG; zweiter Prüfer M1b, Befund 6d): Beträge der Betragszeile ab ihrem kleinsten Schritt (10 DM bzw. Stückelung), Waschen 1 000 DM, Hehler 10 Stück
  abheben: w => [w.T.G.R.stueckelung * 100], einzahlen: w => [1000],
  ins_versteck: w => [1000], aus_versteck: w => [1000], fach_einlegen: w => [1000], fach_heraus: w => [1000], waschen: w => [100000],
  bestechen: w => [20, 50, 100], hehler_kaufen: w => sorten(w).map(s => ({ sorte: s, n: 10 })),
  ablegen: w => [...w.T.I.getragen.map(x => x.d), ...(w.T.I.tasche ? ['tasche'] : [])], holen: w => { const A = w.T.I.ablage_hier(); return A ? w.T.I.lager(A.id).map(x => x.d) : []; }, ticken: w => sorten(w), labor_einrichten: w => sorten(w), ware_nehmen: w => sorten(w),
  floh_stand_auf: w => [0.5], auto_kaufen: w => w.T.AH.angebot.map(a => a.modell), auto_holen: w => w.T.AH.besitz.map(e => e.id), tunen: w => ['motor', 'bremsen', 'reifen', 'panzer', 'nitro'],
  // die Waffe, die man schon hält, zu wählen ändert nichts – keine Auswahl (Hand aus den Kernen: Wurf, Schuss, Nahkampf)
  waffe_waehlen: w => { const h = w.T.Wf.hand() || w.T.Sw.hand() || w.T.K.hand() || 'faust'; return ['faust', ...Object.keys(w.T.K.R.waffen), ...Object.keys(w.T.Sw.R.waffen), ...Object.keys(w.T.Wf.R.waffen)].filter((x, i, L) => L.indexOf(x) === i && x !== h); },
  waffe_kaufen: w => Object.keys(w.T.Sw.R.waffen), munition_kaufen: w => Object.keys(w.T.Sw.R.waffen), wurf_kaufen: w => Object.keys(w.T.Wf.R.waffen),
  ausruestung: w => Object.keys(w.T.I.DI), taxi_ziel: w => w.T.TX.ziele().map(z => z.id), bus_vorspulen: w => (w.T.MB.fahrt ? w.T.MB.ziele() : []), tram_vorspulen: w => (w.T.MT.fahrt ? w.T.MT.ziele() : []),
};
const AUSWAHL_BEI = { floh_kaufen: 1, floh_feilschen: 1 };   // Auswahl aus dem Zustand des Orts (keine Lage dieser Prüfung erreicht sie: Flohmarkt, Ablage)
const zielArg = (x, z) => (x.wo === 'person' ? z.nr : z);
function versuch(L, x, zid, arg) {   // in einer frischen Welt derselben Lage: Kern ausführen
  const w = lage(L); let z = zid;
  if (x.wo === 'person') { const Z = w.A.ziele(x); z = Z.length ? Z[0].id.nr : null; }
  try { const roh = x.tue(w.T, x.wo === 'person' ? w.T.F.leute.find(m => m.nr === z) : z, arg), e = AK3.form(roh);
    // Abholen mit 0 DM: der Kern sagt ok, es passiert nichts – zählt als „nichts zu holen“ (Wahl W-M1b-2; zweiter Prüfer M1b, Befund 5)
    if (e.ok && roh && roh.betrag === 0 && (x.id === 'schutzgeld_abholen' || x.id === 'einnahmen_abholen')) return { ok: false, grund: 'leer_0' }; return e; } catch (e) { return { ok: false, grund: 'fehler: ' + e.message }; }
}

// ---------- Lauf ----------
const erg = { MB1: [], MB2: [], MB3: [], MB4: [], MB5: [] }, beleg = [];
let n1 = 0, n2 = 0, nAus = 0;
const t0 = Date.now();
for (const L of LAGEN) {
  if (NUR && !NUR.has(L.n) && !NUR.has(L.ort)) continue;
  const w = lage(L); if (!w) { erg.MB5.push(L.n + ': Lage nicht herstellbar'); continue; }
  const angeboten = [], nicht = [], z1 = [];
  for (const x of w.A.handlungen) { if (!x.tue || x.paket === 'K1' || x.paket === 'K2' || x.paket === 'K3') continue;   // K1–K3 brauchen die Basis-Welt (eigene Prüfungen); hier die Gesamtwelt
    const Z = w.A.ziele(x); if (!Z.length) continue; const zid = x.wo === 'person' ? Z[0].id : Z[0].id; z1.push(x.id + '@' + (x.wo === 'person' ? Z[0].id.nr : Z[0].id));
    const V = VARS[x.id] ? VARS[x.id](w) : [undefined];
    const geht = V.filter(a => !w.A.warum_nicht(x.id, x.wo === 'person' ? Z[0].id : Z[0].id, a));
    (geht.length ? angeboten : nicht).push({ x, zid: x.wo === 'person' ? null : zid, V, geht, grund: geht.length ? null : w.A.warum_nicht(x.id, Z[0].id, V[0]) }); }
  // MB4: dieselbe Lage noch einmal – dieselben Ziele
  { const w2 = lage(L), z2 = []; for (const x of w2.A.handlungen) { if (!x.tue || x.paket === 'K1' || x.paket === 'K2' || x.paket === 'K3') continue; const Z = w2.A.ziele(x); if (Z.length) z2.push(x.id + '@' + (x.wo === 'person' ? Z[0].id.nr : Z[0].id)); }
    if (z1.join() !== z2.join()) erg.MB4.push(L.n + ': Ziele weichen ab'); }
  const zeile = [L.n + ': angeboten ' + angeboten.length + ', weggelassen ' + nicht.length];
  // MB1: angeboten ⇒ Kern nimmt an (eine angebotene Auswahl genügt)
  let annimmt = 0;
  for (const a of angeboten) { n1++; let e = null; for (const v of a.geht) { e = versuch(L, a.x, a.zid, v); if (e.ok) break; }
    if (e.ok) { annimmt++; zeile.push('  + ' + a.x.id + ' ok'); continue; }
    if (AUSGANG.has(e.grund)) { nAus++; annimmt++; zeile.push('  + ' + a.x.id + ' Ausgang ' + e.grund); continue; }
    erg.MB1.push(L.n + ' ' + a.x.id + ': angeboten, Kern sagt „' + e.grund + '“'); zeile.push('  ✗ ' + a.x.id + ' angeboten, Kern: ' + e.grund); }
  // MB2: weggelassen ⇒ Kern lehnt jede Auswahl ab
  for (const a of nicht) { n2++; if (AUSWAHL_BEI[a.x.id]) { zeile.push('  - ' + a.x.id + ' (' + a.grund + ', Auswahl aus dem Ort)'); continue; }
    let geht = null; for (const v of a.V) { const e = versuch(L, a.x, a.zid, v); if (e.ok) { geht = v; break; } }
    if (!a.V.length) { zeile.push('  - ' + a.x.id + ' (' + a.grund + ', keine Auswahl da – nichts, was der Kern annehmen könnte)'); continue; }
    if (geht !== null) { erg.MB2.push(L.n + ' ' + a.x.id + ': weggelassen (' + a.grund + '), Kern führt aus' + (geht !== undefined ? ' mit ' + JSON.stringify(geht) : '')); zeile.push('  ✗ ' + a.x.id + ' weggelassen (' + a.grund + '), Kern führt aus'); }
    else zeile.push('  - ' + a.x.id + ' (' + a.grund + ')'); }
  if (L.ort === 'strasse' && angeboten.length > annimmt) erg.MB3.push(L.n + ': ' + angeboten.length + ' Angebote, der Kern nimmt ' + annimmt + ' an');
  beleg.push(zeile.join('\n'));
  if (!AUS && !GEGEN) console.log(zeile[0] + '  (' + Math.round((Date.now() - t0) / 1000) + ' s)');
}
// MB5: jede Lage-Art kam vor, und es gab Weggelassenes und Angebotenes
{ const arten = new Set(beleg.map(b => b.split('/')[0])); for (const o of ['strasse', 'laden', 'person', 'automat', 'wohnung', 'waffen']) if (!NUR && !arten.has(o)) erg.MB5.push(o + ' fehlt'); if (n1 === 0 || n2 === 0) erg.MB5.push('nichts gemessen (angeboten ' + n1 + ', weggelassen ' + n2 + ')');
  if (MB.fehler && MB.fehler.length) erg.MB5.push('machbar.js brach ab: ' + [...new Set(MB.fehler)].slice(0, 5).join('; ')); }

const NAMEN = { MB1: 'MB1 angeboten ⇒ Kern nimmt an', MB2: 'MB2 weggelassen ⇒ Kern lehnt ab', MB3: 'MB3 leere Straße nur Machbares', MB4: 'MB4 Lage nachgebaut', MB5: 'MB5 Lagen vollständig' };
const out = ['=== Prüfung nur Machbares (test/k3-machbar.cjs) ' + new Date().toISOString() + (AUS ? ' – AUSGANGSWERT (machbar aus)' : '') + (GEGEN ? ' – GEGENPROBE ' + GEGEN : ''),
  'Daten: ' + path.relative(ROOT, HAUPT) + ' · Lagen ' + LAGEN.length + ' · angeboten gemessen ' + n1 + ' · weggelassen gemessen ' + n2 + ' · davon Ausgang ' + nAus + ' · Ausgänge: ' + [...AUSGANG].join(', ')];
let gruen = 0;
for (const k of Object.keys(NAMEN)) { const ok = !erg[k].length; if (ok) gruen++; out.push((ok ? '  ✓ ' : '  ✗ ') + NAMEN[k] + (ok ? '' : ' – ' + erg[k].length + ': ' + erg[k].slice(0, 12).join(' | '))); }
out.push('ERGEBNIS: ' + gruen + ' von 5 Prüfungen grün' + (gruen === 5 ? ' – ALLES GRÜN' : ''));
const text = out.join('\n') + '\n\n--- je Lage ---\n' + beleg.join('\n') + '\n';
console.log(out.join('\n')); if (NUR && !AUS && !GEGEN) console.log(beleg.join('\n'));
const dir = path.join(ROOT, 'art/karte3/m1b'); fs.mkdirSync(dir, { recursive: true });
if (!NUR || AUS || GEGEN) fs.writeFileSync(path.join(dir, AUS ? 'machbar-ausgangswert.txt' : GEGEN ? 'machbar-gegenprobe-' + GEGEN + '.txt' : 'machbar-lauf.txt'), (NUR ? 'Lagen: nur ' + [...NUR].join(',') + '\n' : '') + text);
process.exit(gruen === 5 ? 0 : 1);
