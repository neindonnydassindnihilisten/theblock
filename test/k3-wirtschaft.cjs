// THE BLOCK – Prüfung Wirtschaft I (Gamedesign-Lauf 2, 25.11.2026, Auftrag 2026-11-25-1221-gamedesign; Bauzettel docs/plan/bauzettel-wirtschaft-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/wirtschaft-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65): verfälschte
// Kopien von src/k3/wirtschaft.js, auf denen dieser Test rot werden muss. Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json,
// daten/wirtschaft.json) und prüft diese gegen die Quellen des Spiels (bevoelkerung.json, laeden.json) – F58.
// Aufruf: node test/k3-wirtschaft.cjs [--kurz]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const G3 = require(path.join(ROOT, 'src/k3/geld.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = process.argv.includes('--daten') ? JSON.parse(fs.readFileSync(process.argv[process.argv.indexOf('--daten') + 1], 'utf8')) : lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const BEV = lies('art/karte3/bevoelkerung.json'), LAEDEN = lies('art/karte3/stadt-haeuser/laeden.json').laeden;
const A_ = process.argv; const KURZ = A_.includes('--kurz'), MUT = A_.includes('--mutation');
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/wirtschaft.js');
const PRUEF = ['W1 Geldbilanz', 'W2 nichts negativ', 'W3 Lager und Lieferung', 'W4 Preise bei Mangel', 'W5 stabil', 'W6 Benannte kaufen', 'W7 Monatstakt und Tagesrunde', 'W8 Wohlhabende', 'W9 Gleichlauf', 'W10 Daten des Spiels'];
const log = MUT ? () => {} : console.log;
const erg = [], gp = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
function gegen(name, ok, beleg) { gp.push({ name, ok: !!ok }); log((ok ? '  ✔ Gegenprobe ' : '  ✗ Gegenprobe NICHT ERKANNT ') + name + ' – ' + beleg); }
log('=== Prüfung Wirtschaft I (test/k3-wirtschaft.cjs) ===');

// ---------- W10, W8: Daten (brauchen den Kern nicht) ----------
const TAGE = ['werktag', 'samstag', 'sonntag'], TAGTYP = w => w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag';
{
  const f = [];
  const orteL = Object.entries(BEV.orte).filter(([k, o]) => k.startsWith('L:') && !o.leer && o.art !== 'leer');
  if (orteL.length !== WD.laeden.length) f.push('Läden ' + WD.laeden.length + ' ≠ ' + orteL.length);
  for (const l of WD.laeden) {
    const q = LAEDEN.find(x => x.id === l.id), o = BEV.orte['L:' + l.id];
    if (!q || q.leer || q.art !== l.art) f.push(l.id + ': nicht in laeden.json oder andere Art');
    if (!o || JSON.stringify(o.auf) !== JSON.stringify(l.auf) || (o.arbeitsplaetze || 0) !== l.ap) f.push(l.id + ': Öffnungszeiten/Arbeitsplätze ≠ bevoelkerung.json');
    if (!TAB.arten[l.art]) f.push(l.id + ': keine Tabelle für ' + l.art);
  }
  const bw = WD.haeuser.reduce((s, h) => s + h.bw, 0); if (bw !== BEV.bewohner) f.push('Bewohner ' + bw + ' ≠ ' + BEV.bewohner);
  for (const h of WD.haeuser) { const o = BEV.orte['H:' + h.id]; if (!o || o.bewohner !== h.bw) f.push(h.id + ': Bewohner ≠'); }
  const nb = {}; for (const p of BEV.personen) nb[p.wohnung.slice(2)] = (nb[p.wohnung.slice(2)] || 0) + 1;
  for (const h of WD.haeuser) if (h.b !== h.bw - (nb[h.id] || 0)) f.push(h.id + ': Hintergrund ≠ Bewohner − Benannte');
  let plan = 0, daten = 0;
  for (const p of BEV.personen) for (const t of TAGE) plan += p.plan[t].filter(e => ['einkauf', 'kiosk', 'kneipe'].includes(e[2]) && String(e[3]).startsWith('L:')).length;
  for (const b of WD.benannte) for (const t of TAGE) daten += b.besuche[t].length;
  if (plan !== daten || WD.benannte.length !== BEV.personen.length) f.push('Besuche ' + daten + ' ≠ Plan ' + plan);
  for (const k of Object.keys(TAB.ausgaben_kopf)) { const s = Object.values(TAB.arten).reduce((a, v) => a + v.kat.filter(x => x[0] === k).reduce((b, x) => b + x[1], 0), 0); if (Math.abs(s - 1) > 1e-9) f.push('Anteile ' + k + ' = ' + s); }
  for (const [n, a] of Object.entries(TAB.arten)) if (a.waren.length && Math.abs(a.waren.reduce((s, w) => s + w[2], 0) - 1) > 1e-9) f.push('Warenanteile ' + n);
  const P = lies('daten/preise.json').preise; for (const [n, a] of Object.entries(TAB.arten)) for (const w of a.waren) { if (w[0] === 'Schachtel Zigaretten' && w[1] !== P.kippen) f.push('Kippen ≠ preise.json'); if (w[0] === 'Zeitung' && w[1] !== P.zeitung) f.push('Zeitung ≠ preise.json'); }
  pruef('W10 Daten des Spiels', !f.length, WD.laeden.length + ' Läden, ' + WD.haeuser.length + ' Häuser (' + bw + ' Bewohner), ' + daten + ' Besuche = Pläne; Anteile je Kategorie = 1; Preise wie preise.json' + (f.length ? ' · FEHLER ' + f.slice(0, 4).join(' · ') : ''));
  const wh = WD.haeuser.filter(h => h.s === 'wohlhabend'), anteil = wh.reduce((s, h) => s + h.bw, 0) / bw;
  const nurV = wh.every(h => h.v in TAB.wohlhabend_viertel), benOk = WD.benannte.every(b => (WD.haeuser.find(h => h.id === b.haus) || {}).s === b.s || !WD.haeuser.find(h => h.id === b.haus));
  pruef('W8 Wohlhabende', anteil >= .045 && anteil <= .055 && nurV && benOk, (100 * anteil).toFixed(2) + ' % der Bewohner in ' + wh.length + ' ganzen Häusern, nur ' + [...new Set(wh.map(h => h.v))].join(', ') + '; Benannte tragen die Schicht ihres Hauses');
}

let W3;
try { W3 = require(KERN); } catch (e) {
  log('Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')');
  for (const p of PRUEF.slice(0, 7).concat(['W9 Gleichlauf'])) log('  ✗ ' + p + ' – fehlt');
  console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + (erg.length + 8) + ' Prüfungen – Kern fehlt'); process.exit(1);
}

function welt(o = {}) {                                 // eine Runde = eine Spielminute (tempo 1800), Start Montag 0 Uhr
  const W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: 0, tempo: 60 * 30 } });
  const g = new G3.Geld({ orte: GO }); const g0 = g.bilanz.gs + g.bilanz.gw; const w = new W3.Wirtschaft({ daten: WD, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  return { W, g, w, g0 };
}
const summe = g => { let s = 0; for (const t of g.toepfe()) s += t.s + t.w; return s; };
const bilanz = g => { const b = g.bilanz; return b.gs + b.gw - b.vs - b.vw; };

// ---------- Hauptlauf: Tag für Tag messen ----------
const TAGE_N = KURZ || MUT ? 61 : 91;
const { W, g, w, g0 } = welt();
const lief = {}, best = {}, fehl = { w1: [], w2: [], w3: [], w5: [] };
let erstAnteil = null;
W.ereignisse.hoere(e => { const k = e.daten.laden + '|' + e.daten.ware; best[k] = (best[k] || []).concat([W.uhr.t]);
  if (!(e.daten.bestand < e.daten.soll * TAB.melde_anteil) || e.daten.menge !== e.daten.soll - e.daten.bestand) fehl.w3.push(k + ': Bestellung bei Bestand ' + e.daten.bestand + ' von Soll ' + e.daten.soll + ', Menge ' + e.daten.menge); }, ['lieferung_bestellt']);
const vk = []; { const orig = g.vernichte.bind(g); g.vernichte = (von, b, senke, o) => { const r = orig(von, b, senke, o); if (r && von.startsWith('kasse:')) vk.push([von, b]); return r; }; }   // was der Geld-Kern wirklich abbucht (unabhängig von den Ereignissen)
W.ereignisse.hoere(e => { if (Math.floor(W.uhr.t / 86400) % 7 === 6 && Math.floor((W.uhr.t - 60) / 86400) % 7 === 6) fehl.w3.push(e.daten.laden + ': Lieferung am Sonntag');
  if (e.daten.kosten > 0) { const j = vk.findIndex(v => v[0] === 'kasse:' + e.daten.laden && v[1] === e.daten.kosten); if (j < 0) fehl.w3.push(e.daten.laden + ': Lieferung ohne Abbuchung von ' + e.daten.kosten); else vk.splice(j, 1); } }, ['lieferung_da']);
W.ereignisse.hoere(e => { const k = e.daten.laden + '|' + e.daten.ware; (lief[k] = lief[k] || []).push({ t: W.uhr.t, menge: e.daten.menge, kosten: e.daten.kosten }); }, ['lieferung_da']);
const lager0 = new Map(); for (const L of w.laeden.values()) lager0.set(L.id, L.ware.map(x => x.bestand));
const geldMonat = []; const leerTage = new Map(); let leerLang = 0, mitLager = 0;
const t0 = Date.now();
for (let tag = 0; tag < TAGE_N; tag++) {
  W.laufe(86400);
  const sm = summe(g); if (sm !== bilanz(g)) fehl.w1.push('Tag ' + tag + ': Töpfe ' + sm + ' ≠ Bilanz ' + bilanz(g));
  const p = g.pruefe(); if (Object.values(p).some(x => x)) fehl.w1.push('Tag ' + tag + ' Geld.pruefe ' + JSON.stringify(p));
  const pw = w.pruefe(); if (Object.values(pw).some(x => x)) fehl.w1.push('Tag ' + tag + ' Wirtschaft.pruefe ' + JSON.stringify(pw));
  for (const t of g.toepfe()) if (t.s < 0 || t.w < 0) fehl.w2.push(t.id);
  for (const L of w.laeden.values()) {
    for (const x of L.ware) if (x.bestand < 0 || !Number.isInteger(x.bestand)) fehl.w2.push(L.id + ' Lager ' + x.bestand);
    if (!L.ware.length) continue; if (tag === 0) mitLager++;
    const leer = L.ware.some(x => x.bestand === 0); const n = leer ? (leerTage.get(L.id) || 0) + 1 : 0; leerTage.set(L.id, n); if (n === 4) leerLang++;
  }
  if (tag % 30 === 29) geldMonat.push(sm);
}
const ms = Date.now() - t0;
const zuOk = w.z.zufluss_pf === g.bilanz.gs + g.bilanz.gw - g0, abOk = w.z.abfluss_pf === g.bilanz.vs + g.bilanz.vw;
pruef('W1 Geldbilanz', !fehl.w1.length && zuOk && abOk, TAGE_N + ' Spieltage: Summe aller Töpfe = Bilanz jeden Tag; Zufluss ' + (w.z.zufluss_pf / 100).toFixed(0) + ' DM und Abfluss ' + (w.z.abfluss_pf / 100).toFixed(0) + ' DM der Wirtschaft = Bilanz des Geld-Kerns (' + zuOk + '/' + abOk + '); Geld.pruefe und Wirtschaft.pruefe 0' + (fehl.w1.length ? ' · FEHLER ' + fehl.w1.slice(0, 3).join(' · ') : '') + ' (' + ms + ' ms, ' + (ms / TAGE_N).toFixed(0) + ' ms je Spieltag)');
pruef('W2 nichts negativ', !fehl.w2.length, 'kein Topf, kein Lager unter 0, Lager ganzzahlig' + (fehl.w2.length ? ' · FEHLER ' + fehl.w2.slice(0, 3).join(', ') : ''));
// W3: Lager = Anfang + geliefert − verkauft; Kosten = Menge × Einkaufspreis; Lieferung ≤ 2 Spieltage nach Bestellung (Sonntag dazu)
{
  for (const L of w.laeden.values()) L.ware.forEach((x, i) => {
    const k = L.id + '|' + x.n, ge = (lief[k] || []).reduce((s, d) => s + d.menge, 0);
    if (lager0.get(L.id)[i] + ge - x.verkauft !== x.bestand) fehl.w3.push(k + ': ' + lager0.get(L.id)[i] + '+' + ge + '−' + x.verkauft + '≠' + x.bestand);
    for (const d of lief[k] || []) if (d.kosten !== d.menge * x.ek_pf) fehl.w3.push(k + ': Kosten ' + d.kosten + ' ≠ ' + d.menge + '×' + x.ek_pf);
    const b = best[k] || [], l = lief[k] || []; for (let j = 0; j < l.length; j++) { if (b[j] === undefined) fehl.w3.push(k + ': Lieferung ohne Bestellung'); else if (l[j].t - b[j] > 3 * 86400) fehl.w3.push(k + ': Lieferzeit ' + ((l[j].t - b[j]) / 86400).toFixed(1) + ' Tage'); }
  });
  const nl = Object.values(lief).reduce((s, x) => s + x.length, 0);
  pruef('W3 Lager und Lieferung', !fehl.w3.length && nl > 0 && w.z.geliefert === nl, nl + ' Lieferungen; Lager = Anfang + geliefert − verkauft je Laden und Ware; Kosten = Menge × Einkaufspreis und vom Geld-Kern wirklich abgebucht; bestellt nur unter halbem Soll bis Soll; keine Lieferung ohne Bestellung, am Sonntag oder über 3 Tage' + (fehl.w3.length ? ' · FEHLER ' + fehl.w3.slice(0, 3).join(' · ') : ''));
}
// W4: Preis-Faktor am Zustand
{
  const L = [...w.laeden.values()].find(l => l.ware.length && l.ware[0].soll > 10), x = L.ware[0], b0 = x.bestand;
  const f = b => { x.bestand = b; return w.faktor(L, 0); };
  const r = [f(x.soll), f(Math.ceil(x.soll / 2)), f(Math.floor(x.soll / 4)), f(0)]; x.bestand = b0;
  const pr = (x.bestand = 0, w.preis(L, 0)); x.bestand = b0;
  pruef('W4 Preise bei Mangel', r[0] === 1 && r[1] === 1 && Math.abs(r[2] - 1.15) < .01 && Math.abs(r[3] - 1.3) < 1e-9 && pr === Math.round(x.grund_pf * 1.3), L.art + ' ' + L.id + ' „' + x.n + '“: Soll → ' + r[0] + ', halbes Soll → ' + r[1] + ', Viertel → ' + r[2].toFixed(3) + ', leer → ' + r[3] + ' (Preis ' + x.grund_pf / 100 + ' → ' + pr / 100 + ' DM)');
}
// W5: stabil
{
  const k = w.kennzahlen(); let maxAend = 0; for (let i = 1; i < geldMonat.length; i++) maxAend = Math.max(maxAend, Math.abs(geldMonat[i] / geldMonat[i - 1] - 1));
  const okM = geldMonat.length < 2 || maxAend <= .10, okL = leerLang <= Math.ceil(mitLager * .05);
  pruef('W5 stabil', okM && okL && k.umsatz_pf > 0, 'Geldmenge je Monat ' + geldMonat.map(x => (x / 1e8).toFixed(2) + ' Mio.').join(' → ') + ' (größte Änderung ' + (100 * maxAend).toFixed(1) + ' %); Läden über 3 Tage mit leerem Fach: ' + leerLang + ' von ' + mitLager + '; in Not: ' + k.in_not + ' von ' + w.laeden.size);
  if (!MUT) log('  Kennzahlen: ' + JSON.stringify(k));
}
// W6: Besuche aus den Plänen (bevoelkerung.json, nicht wirtschaft.json)
{
  let soll = 0; for (let tag = 0; tag < TAGE_N; tag++) { const t = TAGTYP(tag % 7); for (const p of BEV.personen) soll += p.plan[t].filter(e => ['einkauf', 'kiosk', 'kneipe'].includes(e[2]) && String(e[3]).startsWith('L:')).length; }
  const z = w.z, sum = z.kauf + z.kein_geld + z.zu + z.leer;
  pruef('W6 Benannte kaufen', z.besuche === soll && sum === soll && z.kauf > soll * .5 && z.zu === 0, 'Besuche ' + z.besuche + ' = Plan ' + soll + '; Kauf ' + z.kauf + ', kein Geld ' + z.kein_geld + ', zu ' + z.zu + ', leer ' + z.leer);
}
// W7: Monatstakt und Tagesrunde
{
  const mw = Math.floor((TAGE_N - 1) / 30), f = [];
  for (const h of w.haeuser) { if (h.z.tage !== TAGE_N) f.push(h.id + ' Tage ' + h.z.tage); if (h.z.monate !== mw) f.push(h.id + ' Monate ' + h.z.monate); }
  for (const L of w.laeden.values()) { if (L.z.tage !== TAGE_N) f.push(L.id + ' Tage ' + L.z.tage); if (L.z.monate !== mw) f.push(L.id + ' Monate ' + L.z.monate); }
  for (const b of w.benannte) if (b.z.monate !== mw) f.push(b.id + ' Monate ' + b.z.monate);
  pruef('W7 Monatstakt und Tagesrunde', !f.length, 'jedes Haus und jeder Laden ' + TAGE_N + '× am Tag gerechnet; Lohn, Miete, Einkommen ' + mw + '× (Monatswechsel) je Haus, Laden, Benannten' + (f.length ? ' · FEHLER ' + f.length + ': ' + f.slice(0, 4).join(', ') : ''));
}
// W9: Gleichlauf
{
  const a = W3.probelauf(K3, G3, WD, TAB, GO, 7), b = W3.probelauf(K3, G3, WD, TAB, GO, 7);
  pruef('W9 Gleichlauf', a.summe === b.summe && a.fehler === 0, 'Probelauf (7 Spieltage) Prüfsumme ' + a.summe + ' zweimal gleich');
  if (!MUT) {
    const f = path.join(ROOT, 'art/karte3/wirtschaft-probelauf.json'), txt = JSON.stringify({ tage: a.tage, summe: a.summe }) + '\n';
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== txt) { fs.writeFileSync(f, txt); log('  (art/karte3/wirtschaft-probelauf.json neu geschrieben – Probe-Spieldatei neu bauen)'); }
  }
}

// W11: Monatsrechnung je Art (Erwartung aus den Tabellen, nicht aus dem Kern)
{
  const { g, w } = welt(); const T = TAB, f = [], st = id => { const t = g.stand(id); return t.s + t.w; }, dm = x => Math.round(x * 100);
  const H = w.haeuser.find(h => h.s === 'einfach' && h.b > 4); g.vernichte(H.topf, st(H.topf), 'entwickler'); g.schoepfe('hh:lohn', dm(1e6), 's', 'entwickler'); w.poolAnteil = 0.1;   // Haus leer, damit der Puffer nichts verdeckt
  const h0 = st(H.topf), p0 = st('hh:lohn'); w.haus_monat(H, 1);
  const e = dm(H.b * T.einkommen_kopf.einfach), m = dm(H.b * T.miete_kopf * T.miete_faktor.einfach), aus = Math.round(e * T.auswaerts_anteil.einfach);
  const puffer = Math.round(T.spar_puffer_monate * (dm(H.b * T.ausgaben_faktor.einfach * Object.values(T.ausgaben_kopf).reduce((x, y) => x + y, 0)) + m));
  if (st(H.topf) !== Math.min(h0 + e - m - aus, puffer)) f.push('Haus: ' + st(H.topf) + ' ≠ ' + Math.min(h0 + e - m - aus, puffer) + ' (Puffer ' + puffer + ')'); if (p0 - st('hh:lohn') !== Math.round(e * 0.1)) f.push('Haus: Lohnanteil aus der Stadt ' + (p0 - st('hh:lohn')));
  const H2 = w.haeuser.find(h => h.s === 'wohlhabend' && h.b > 2); g.schoepfe(H2.topf, dm(90000), 's', 'entwickler'); w.haus_monat(H2, 1);
  const p2 = Math.round(T.spar_puffer_monate * (dm(H2.b * T.ausgaben_faktor.wohlhabend * Object.values(T.ausgaben_kopf).reduce((x, y) => x + y, 0)) + dm(H2.b * T.miete_kopf * T.miete_faktor.wohlhabend)));
  if (st(H2.topf) !== p2) f.push('Haus mit viel Geld: ' + st(H2.topf) + ' ≠ Puffer ' + p2);
  const B2 = w.benannte.find(b => !b.arbeit && b.lage === 'ohne'); g.schoepfe(B2.erspart, dm(50000), 's', 'entwickler'); w.benannter_monat(B2, 1);
  if (st(B2.erspart) !== T.erspart_max_monate * dm(T.benannte_einkommen.ohne)) f.push('Erspartes über der Grenze: ' + st(B2.erspart));
  for (const B of [w.benannte.find(b => !b.arbeit && b.lage === 'rente'), w.benannte.find(b => b.arbeit)]) {
    for (const t of [B.bar, B.erspart]) if (st(t)) g.vernichte(t, st(t), 'entwickler'); if (B.arbeit) g.schoepfe(B.bar, dm(1000), 's', 'entwickler');   // klein, damit keine Grenze die Rechnung verdeckt
    const vb = st(B.bar), ve = st(B.erspart); w.benannter_monat(B, 1); const eb = dm(T.benannte_einkommen[B.lage]);
    const netto = (B.arbeit ? 0 : eb) - dm(T.miete_kopf * T.miete_faktor[B.s]) - Math.round(eb * T.auswaerts_anteil[B.s]), bar = vb + netto;
    const sollBar = Math.min(bar, eb), sollEr = Math.min(ve + Math.max(0, bar - eb), T.erspart_max_monate * eb);   // Bargeld bis 1 Monatseinkommen, Erspartes bis zur Grenze
    if (st(B.bar) !== sollBar || st(B.erspart) !== sollEr) f.push('Benannter ' + B.lage + (B.arbeit ? ' (Laden)' : '') + ': Bargeld ' + st(B.bar) + '/' + sollBar + ', Erspartes ' + st(B.erspart) + '/' + sollEr);
    if (st(B.bar) > eb) f.push('Benannter: Bargeld über einem Monatseinkommen nicht gespart');
    if (st(B.erspart) > T.erspart_max_monate * eb) f.push('Benannter: Erspartes über ' + T.erspart_max_monate + ' Monatseinkommen');
  }
  for (const art of ['kiosk', 'supermarkt', 'spedition']) {
    const L = [...w.laeden.values()].find(l => l.art === art); const k = 'kasse:' + L.id; g.schoepfe(k, dm(500000), 's', 'entwickler');
    const k0 = st(k), q0 = st('hh:lohn'), bn = L.benannte.map(b => st(b.bar)); w.laden_monat(L, 1);
    const miete = dm(L.ap <= T.gewerbemiete_grenze[0] ? T.gewerbemiete.klein : L.ap <= T.gewerbemiete_grenze[1] ? T.gewerbemiete.mittel : T.gewerbemiete.gross), fix = L.ap * dm(T.lohnkosten) + miete;
    const um = T.arten[art].gewerbe ? L.ap * dm(T.gewerbe_umsatz_je_platz) : 0, lohnS = (L.ap - L.benannte.length) * dm(T.lohn_netto), lohnB = L.benannte.length * dm(T.lohn_netto);
    const nach = k0 + um - lohnS - lohnB - L.ap * dm(T.lohnkosten - T.lohn_netto) - miete, ent = Math.max(0, Math.round((nach - T.ruecklage_monate * fix) * T.entnahme_anteil));
    if (st(k) !== nach - ent) f.push(art + ': Kasse ' + st(k) + ' ≠ ' + (nach - ent));
    const kette = T.arten[art].kette, poolSoll = lohnS + (kette ? 0 : ent); if (st('hh:lohn') - q0 !== poolSoll) f.push(art + ': an die Bewohner ' + (st('hh:lohn') - q0) + ' ≠ ' + poolSoll + (kette ? ' (Kette: Gewinn nach auswärts)' : ''));
    L.benannte.forEach((b, j) => { if (st(b.bar) - bn[j] !== dm(T.lohn_netto)) f.push(art + ': Lohn Benannter'); });
  }
  pruef('W11 Monatsrechnung je Art', !f.length, 'Haus (einfach), Benannte (Rente; Arbeit im Laden), Kiosk (Einzelladen), Supermarkt (Kette), Spedition (Gewerbe): Einkommen, Miete, Lohn, Abgaben, Entnahme wie in den Tabellen' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}
// W12: Öffnungszeiten (über Mitternacht, Sonntag)
{
  const { w } = welt(); const L = [...w.laeden.values()].find(l => l.art === 'kneipe' && l.auf && l.auf.werktag && l.auf.werktag[1] > 1440), a = L.auf.werktag;
  const S = [...w.laeden.values()].find(l => !l.gewerbe && l.auf && l.auf.werktag && !l.auf.sonntag);
  const soll = [[0, a[0] - 1, false], [0, a[0], true], [1, a[1] - 1440 - 1, true], [1, a[1] - 1440, a[1] - 1440 >= a[0]]];
  const f = soll.filter(([t, m, o]) => w.offen(L, t, m) !== o).map(x => x.join('/'));
  if (w.offen(S, 6, 720) || !w.offen(S, 0, S.auf.werktag[0]) || w.offen(S, 0, S.auf.werktag[1])) f.push('Sonntag/Werktag ' + S.id);
  const B = w.benannte.find(b => b.besuche.werktag.length), K = [...w.laeden.values()].find(l => l.art === 'kiosk'), z0 = { ...w.z }, k0 = w.G.stand('kasse:' + K.id).s;
  w.G.schoepfe(B.bar, 10000, 's', 'entwickler'); w.kaufe(B, K, 6, K.auf.sonntag ? K.auf.sonntag[0] - 1 : 720); w.kaufe(B, K, 0, K.auf.werktag[0] - 1);
  if (w.z.zu !== z0.zu + 2 || w.z.kauf !== z0.kauf || w.G.stand('kasse:' + K.id).s !== k0) f.push('Kauf im geschlossenen Kiosk ' + K.id);
  const x = K.ware[0], b0 = x.bestand, offen = K.auf.werktag[0] + 30;
  x.bestand = 0; w.kaufe(B, K, 0, offen); if (w.z.leer !== z0.leer + 1 || w.G.stand('kasse:' + K.id).s !== k0) f.push('Kauf bei leerem Lager'); x.bestand = b0;
  const bar = w.G.stand(B.bar); w.G.vernichte(B.bar, bar.s + bar.w, 'entwickler'); w.G.schoepfe(B.bar, 1, 's', 'entwickler');
  w.kaufe(B, K, 0, offen); if (w.z.kein_geld !== z0.kein_geld + 1 || x.bestand !== b0 || w.G.stand(B.bar).s !== 1) f.push('Kauf ohne Geld');
  w.G.schoepfe(B.bar, 10000, 's', 'entwickler'); const kk = w.G.stand('kasse:' + K.id).s; w.kaufe(B, K, 0, offen);
  const n = Math.max(1, Math.round(w.G.stand ? (K.A.bon * 100) / w.preis(K, 0) : 0)); if (x.bestand !== b0 - n || w.G.stand('kasse:' + K.id).s - kk !== n * w.preis(K, 0)) f.push('Kauf: ' + (b0 - x.bestand) + ' Stück statt ' + n);
  pruef('W12 Öffnungszeiten und Kauf', !f.length, L.art + ' ' + L.id + ' ' + JSON.stringify(a) + ': vor/ab Öffnung, nach Mitternacht offen bis ' + (a[1] - 1440) + ' min; ' + S.art + ' ' + S.id + ' sonntags zu, ab Schluss zu; Benannter kauft vor Öffnung nichts (zählt „zu“), bei leerem Lager und ohne Geld nichts, sonst Bon ÷ Preis Stück' + (f.length ? ' · FEHLER ' + f.join(', ') : ''));
}
// W13: Wochenausgaben eines Hauses = Köpfe × Faktor × 7/30 × Summe der Ausgaben je Kopf (in der Stadt + auswärts)
{
  const { g, w } = welt(); const f = [], st = id => { const t = g.stand(id); return t.s + t.w; };
  for (const s of ['arm', 'einfach', 'wohlhabend']) {
    const H = w.haeuser.find(h => h.s === s && h.b >= 5); g.schoepfe(H.topf, 5e7, 's', 'entwickler'); const v = st(H.topf);
    for (let t = 7; t < 14; t++) w.haus_tag(H, t);
    const ist = v - st(H.topf), soll = H.b * TAB.ausgaben_faktor[s] * 7 / 30 * Object.values(TAB.ausgaben_kopf).reduce((a, b) => a + b, 0) * 100;
    if (Math.abs(ist - soll) > soll * 0.005 + 100) f.push(s + ' ' + (ist / 100).toFixed(2) + ' ≠ ' + (soll / 100).toFixed(2));
    else log('    ' + s + ' (' + H.b + ' Köpfe): ' + (ist / 100).toFixed(2) + ' DM in der Woche, Soll ' + (soll / 100).toFixed(2));
  }
  pruef('W13 Wochenausgaben je Schicht', !f.length, 'arm, einfach, wohlhabend: Ausgaben einer Woche = Köpfe × Faktor × 7/30 × Ausgaben je Kopf (±0,5 %)' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}

// ---------- Gegenproben: Mutationen des Kerns ----------
if (!MUT) {
  const quelle = fs.readFileSync(KERN, 'utf8'), ord = fs.mkdtempSync(path.join(os.tmpdir(), 'wi-mut-'));
  let n = 0;
  for (const [name, alt, neu] of require(path.join(__dirname, 'k3-wirtschaft-mutationen.cjs'))) {
    const k = quelle.split(alt).length - 1;
    if (k !== 1) { gegen('Mutation „' + name + '“', false, 'Stelle ' + k + '× gefunden statt 1×'); continue; }
    const f = path.join(ord, 'w-' + (n++) + '.js'); fs.writeFileSync(f, quelle.replace(alt, neu));
    const r = cp.spawnSync(process.execPath, [__filename, '--kern', f, '--mutation'], { encoding: 'utf8', timeout: 300000 });
    const rot = (r.stdout || '').trim().split('\n').pop();
    gegen('Mutation „' + name + '“', r.status === 1, r.status === 1 ? rot : 'BLEIBT GRÜN (' + rot + ')');
  }
  // verfälschte Daten: W8/W10 müssen sie sehen
  const DM = [['ein Laden fehlt', d => d.laeden.pop()], ['Bewohner eines Hauses +1', d => { d.haeuser[0].bw++; }], ['ein Besuch fehlt', d => { const b = d.benannte.find(x => x.besuche.werktag.length); b.besuche.werktag.pop(); }],
    ['wohlhabendes Haus in der Platte', d => { d.haeuser.find(h => h.v.startsWith('Platte')).s = 'wohlhabend'; }], ['doppelt so viele Wohlhabende', d => { let n = 0; for (const h of d.haeuser) if (h.s === 'einfach' && h.v === 'Altstadt' && n < 4200) { h.s = 'wohlhabend'; n += h.bw; } }]];
  for (const [name, fn] of DM) {
    const d = JSON.parse(JSON.stringify(WD)); fn(d); const f = path.join(ord, 'daten-' + (n++) + '.json'); fs.writeFileSync(f, JSON.stringify(d));
    const r = cp.spawnSync(process.execPath, [__filename, '--daten', f, '--mutation'], { encoding: 'utf8', timeout: 300000 });
    const rot = (r.stdout || '').trim().split('\n').pop(); gegen('Daten „' + name + '“', r.status === 1, r.status === 1 ? rot : 'BLEIBT GRÜN (' + rot + ')');
  }
  fs.rmSync(ord, { recursive: true, force: true });
}
const okP = erg.filter(e => e.ok).length, okG = gp.filter(e => e.ok).length;
console.log(MUT ? 'rot: ' + erg.filter(e => !e.ok).map(e => e.name).join(', ') : 'ERGEBNIS: ' + okP + ' von ' + erg.length + ' Prüfungen, Gegenproben ' + okG + ' von ' + gp.length);
process.exit(okP === erg.length && okG === gp.length && (MUT || gp.length > 0) ? 0 : 1);
