// THE BLOCK – Prüfung „Ein Speicherweg“ (Strang M, Paket Ü1; Auftrag 2026-12-10-0719-ue1; Bauzettel docs/plan/bauzettel-speicherweg-mh.md).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert: art/karte3/ue1/speicherweg-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-speicherweg.cjs   (SPW_GEGEN=<art> verfälscht den Kern nach dem Laden absichtlich – Gegenproben, siehe unten)
// SW1 jeder Kern mit Zustand steht im Spielstand · SW2 Speichern → JSON → frische Welt → Laden gibt denselben Zustand (Leben, satt, Geld, Besitz, Kesselhaus, Growhaus, Bauen, Fortschritt)
// SW3 kaputter Teil: abgelehnt, nichts geändert · SW4 Siegel deckt die neuen Teile · SW5 alter Stand (Fassung 4, ohne Zusatz) lädt, Kerne bleiben frisch · SW6 fehlende() meldet einen nicht angemeldeten Kern
// Das Soll kommt aus den Kernen selbst (zustand_lies der Kerne, Felder von leben.js, G.stand) – nie aus dem Spielstand (LM14).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const PRUEF = ['SW1', 'SW2', 'SW3', 'SW4', 'SW5', 'SW6'];
const GEGEN = process.env.SPW_GEGEN || '';
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 300)); } };
const J = x => JSON.stringify(x);

const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const SP3 = require(path.join(ROOT, 'src/k3/spielstand.js')), ST = require(path.join(ROOT, 'src/k3/statistik.js'));
const LB = require(path.join(ROOT, 'src/k3/leben.js'));

// ---------- Gegenproben: ein absichtlich falscher Kern (nach dem Laden der Module) ----------
if (GEGEN === 'leben_fehlt' && SP3.melde_kerne_an) { const o = SP3.melde_kerne_an; SP3.melde_kerne_an = (Sp, T, x) => { const L = T.L; T.L = null; try { return o(Sp, T, x); } finally { T.L = L; } }; }
if (GEGEN === 'satt' && LB.Leben.prototype.zustand_schreibe) { const o = LB.Leben.prototype.zustand_schreibe; LB.Leben.prototype.zustand_schreibe = function (d) { const s = this.satt_bis, r = o.call(this, d); this.satt_bis = s; return r; }; }
if (GEGEN === 'siegel' && SP3.siegel) { SP3._siegel_ohne_zusatz = true; }
// halb: schreibt die Zusatz-Teile vor der Prüfung (wie ein Kern, der nicht erst alles prüft) – SW3 muss rot werden
if (GEGEN === 'halb' && SP3.Spielstand) { const o = SP3.Spielstand.prototype.lade; SP3.Spielstand.prototype.lade = function (S) { if (S && S.zusatz) for (const [k, t] of this.zusatz) { try { if (S.zusatz[k] !== undefined) t.schreibe(S.zusatz[k]); } catch (e) {} } return o.call(this, S); }; }
if (GEGEN === 'alt' && SP3.Spielstand) { SP3._nur5 = true; }
// waffen: Munition wird beim Laden nicht geschrieben – SW2 muss rot werden
if (GEGEN === 'waffen' && SP3.teil_waffen) { const o = SP3.teil_waffen; SP3.teil_waffen = (Q, Sw, K) => { const t = o(Q, Sw, K), s = t.schreibe; t.schreibe = d => s(Object.assign({}, d, { mun: [] })); return t; }; }

// Welt wie die Seite: gesamt + gesamt_c; der Fortschritt (Statistik) meldet sich wie in menue_schicht.js mit seinem Halter an
function welt() {
  const w = nodeWelt(html, 11 * 3600, 1), T = w.T;
  const halter = { basis: {} };
  if (T.Sp && SP3.teil_statistik) T.Sp.anmelden('statistik', SP3.teil_statistik(ST, T, halter));
  return { T, halter };
}
const KERNE = { leben: 'L', basis: 'Ba', growhaus: 'Gh', bauen: 'Bau' };   // Soll: diese Kerne tragen Zustand (Wunsch-Wortlaut Ü1) und sind in der Node-Welt da
// Zustand eines Kerns, gelesen am Kern selbst (Leben hat erst mit Ü1 ein zustand_lies – das Soll liest die Felder direkt)
const amKern = (T, k) => k === 'leben' ? { leben: T.L.leben, satt_bis: T.L.satt_bis, krankenhaus: T.L.krankenhaus } : T[KERNE[k]].zustand_lies();
const bar = T => { const t = T.G.stand('sp:bar'); return t ? t.s + t.w : null; };

// eine Welt mit Änderungen in jedem Kern
function veraendert() {
  const w = welt(), T = w.T;
  T.L.leben = 57; T.L.satt_bis = T.W.uhr.t + 5000;
  if (T.Ba) { const z = T.Ba.zustand_lies(); z.kleider = z.kleider.concat(['[Platzhalter-Jacke]']); z.einstieg = { aktiv: true, erledigt: ['kesselhaus'] }; T.Ba.zustand_schreibe(z); }
  if (T.Gh) { const z = T.Gh.zustand_lies(); z.wasser = Math.min(3, T.Gh.R.wasser_max); const s = Object.keys(z.samen)[0]; if (s) z.samen[s] = 4; T.Gh.zustand_schreibe(z); }
  if (T.Bau) { const z = T.Bau.zustand_lies(); z.material = 7; T.Bau.zustand_schreibe(z); }
  T.G.schoepfe('sp:bar', 12345, 's', 'entwickler');
  T.AK.z.geklaut = 3; T.Sw.z.schuesse = 11;
  // Waffen und Munition (zweiter Prüfer Ü1, Befund 3): eine Schusswaffe mit Magazin und Vorrat, Besitz in Polizei II
  const wf = Object.keys(T.Sw.R.waffen)[0]; T.Q.inventar.waffen.push(wf); T.Sw.mun.set(wf, { mag: 2, vorrat: 9 }); w.waffe = wf;
  return w;
}

versuch('SW1', () => {
  const { T } = welt();
  for (const k of Object.keys(KERNE)) ok('SW1', !!T[KERNE[k]], 'Kern ' + k + ' fehlt in der Node-Welt');
  const S = T.Sp.lies();
  ok('SW1', S.zusatz && typeof S.zusatz === 'object', 'Spielstand ohne Block zusatz');
  const Z = S.zusatz || {};
  for (const k of Object.keys(KERNE)) ok('SW1', Z[k] !== undefined && Z[k] !== null, 'Kern ' + k + ' steht nicht im Spielstand');
  ok('SW1', Z.statistik !== undefined, 'Fortschritt (Statistik) steht nicht im Spielstand');
  // unabhängig vom Spielstand: jedes Objekt in T und jedes System der Welt mit zustand_lies muss im Stand stehen (gleicher Inhalt)
  const inhalte = Object.values(Z).map(J), fehlt = [];
  const kand = new Map(); for (const [k, v] of Object.entries(T)) { let o; try { o = v; } catch (e) { continue; } if (o && typeof o === 'object' && typeof o.zustand_lies === 'function') kand.set(o, 'T.' + k); }
  for (const e of T.W.systeme) if (e.s && typeof e.s.zustand_lies === 'function' && !kand.has(e.s)) kand.set(e.s, 'W.' + e.name);
  for (const [o, n] of kand) if (!inhalte.includes(J(o.zustand_lies()))) fehlt.push(n);
  ok('SW1', fehlt.length === 0, 'Kerne mit Zustand ohne Eintrag im Spielstand: ' + fehlt.join(', '));
  ok('SW1', typeof T.Sp.fehlende === 'function' && T.Sp.fehlende().length === 0, 'fehlende() meldet: ' + J(T.Sp.fehlende && T.Sp.fehlende()));
  ok('SW1', Z.waffen && Array.isArray(Z.waffen.waffen), 'Waffen und Munition stehen nicht im Spielstand');
  log('SW1 noch ohne Teil (streng, offen): ' + J(T.Sp.fehlende ? T.Sp.fehlende({ streng: true }) : null));
  log('SW1 Kerne mit zustand_lies: ' + [...kand.values()].join(', ') + ' · im Stand: ' + Object.keys(Z).join(', '));
});

let gespeichert = null, vorher = null;
versuch('SW2', () => {
  const { T, halter } = veraendert();
  const r = T.Sp.speichere({ entwickler: true }); ok('SW2', r && r.ok, 'speichere: ' + J(r && r.grund)); if (!r || !r.ok) return;
  gespeichert = JSON.parse(JSON.stringify(r.stand));
  vorher = { t: T.W.uhr.t, bar: bar(T), stat: ST.grundstock(T, halter.basis) };
  for (const k of Object.keys(KERNE)) vorher[k] = J(amKern(T, k));
  const w2 = welt(), T2 = w2.T;
  ok('SW2', J(amKern(T2, 'leben')) !== vorher.leben, 'frische Welt hat schon dasselbe Leben – Prüfung zahnlos');
  const l = T2.Sp.lade(JSON.parse(JSON.stringify(gespeichert))); ok('SW2', l && l.ok, 'lade: ' + J(l && l.grund)); if (!l || !l.ok) return;
  ok('SW2', T2.W.uhr.t === vorher.t, 'Uhr ' + T2.W.uhr.t + ' Soll ' + vorher.t);
  ok('SW2', bar(T2) === vorher.bar, 'Bargeld ' + bar(T2) + ' Soll ' + vorher.bar);
  for (const k of Object.keys(KERNE)) ok('SW2', J(amKern(T2, k)) === vorher[k], k + ' nach Laden ≠ gespeichert: ' + J(amKern(T2, k)).slice(0, 200) + ' Soll ' + vorher[k].slice(0, 200));
  ok('SW2', T2.L.leben === 57, 'Leben ' + T2.L.leben + ' Soll 57');
  { const wf = Object.keys(T2.Sw.R.waffen)[0], M = T2.Sw.mun.get(wf); ok('SW2', T2.Q.inventar.waffen.includes(wf) && M && M.mag === 2 && M.vorrat === 9, 'Waffe/Munition nach Laden: ' + J(T2.Q.inventar.waffen) + ' ' + J(M)); }
  ok('SW2', T2.L.satt_bis === vorher.t - 6 * 3600 + 5000 || T2.L.satt_bis === JSON.parse(vorher.leben).satt_bis, 'satt_bis ' + T2.L.satt_bis);
  const s2 = ST.grundstock(T2, w2.halter.basis);
  ok('SW2', J(s2) === J(vorher.stat), 'Fortschritt nach Laden ≠ gespeichert: ' + J(s2) + ' Soll ' + J(vorher.stat));
  ok('SW2', s2.autos === 3 && s2.schuesse === 11, 'Taten autos/schuesse ' + s2.autos + '/' + s2.schuesse + ' Soll 3/11');
  // ein zweiter Durchgang auf der geladenen Welt (nichts verloren, nichts doppelt)
  const r2 = T2.Sp.speichere({ entwickler: true }); ok('SW2', r2 && r2.ok, 'zweites Speichern: ' + J(r2 && r2.grund));
  if (r2 && r2.ok) { const T3w = welt(), l3 = T3w.T.Sp.lade(JSON.parse(J(r2.stand))); ok('SW2', l3 && l3.ok && T3w.T.L.leben === 57 && J(ST.grundstock(T3w.T, T3w.halter.basis)) === J(ST.grundstock(T2, w2.halter.basis)), 'zweiter Durchgang: ' + J(l3) + ' Leben ' + T3w.T.L.leben); }
  log('SW2 Uhr ' + vorher.t + ', Bargeld ' + vorher.bar + ' Pf, Leben 57, Basis/Growhaus/Bauen/Fortschritt gleich nach Laden');
});

function kaputtProbe(n, aendere, grundSoll) {
  if (!gespeichert || !gespeichert.zusatz) { ok(n, false, 'kein gespeicherter Stand mit zusatz'); return; }
  const S = JSON.parse(J(gespeichert)); aendere(S);
  const w = welt(), T = w.T, v = { bar: bar(T) }; for (const k of Object.keys(KERNE)) v[k] = J(amKern(T, k)); v.t = T.W.uhr.t;
  const r = T.Sp.lade(S);
  ok(n, r && !r.ok && (!grundSoll || String(r.grund).startsWith(grundSoll)), 'kaputter Stand angenommen oder falscher Grund: ' + J(r) + ' Soll ' + grundSoll);
  ok(n, T.W.uhr.t === v.t && bar(T) === v.bar && Object.keys(KERNE).every(k => J(amKern(T, k)) === v[k]), 'nach Ablehnung etwas geändert');
  return r;
}
versuch('SW3', () => {
  // gültiges Siegel neu gerechnet: nur die Prüfung des Teils darf ablehnen
  const neuSiegel = S => { S.siegel = SP3.siegel ? SP3.siegel(S) : S.siegel; };
  const r1 = kaputtProbe('SW3', S => { S.zusatz.basis.kleider = 5; neuSiegel(S); }, 'kaputt:zusatz.basis');
  const r2 = kaputtProbe('SW3', S => { S.zusatz.leben.leben = -4; neuSiegel(S); }, 'kaputt:zusatz.leben');
  const r3 = kaputtProbe('SW3', S => { delete S.zusatz.bauen; neuSiegel(S); }, 'fehlt:zusatz.bauen');
  const r4 = kaputtProbe('SW3', S => { S.zusatz.fremd = {}; neuSiegel(S); }, 'kaputt:zusatz.fremd');
  // letzter Teil kaputt, erste gut: auch dann nichts halb geschrieben
  const r5 = kaputtProbe('SW3', S => { S.zusatz.statistik = 'x'; neuSiegel(S); }, 'kaputt:zusatz.statistik');
  log('SW3 abgelehnt: ' + [r1, r2, r3, r4, r5].map(r => r && r.grund).join(', '));
});
versuch('SW4', () => {
  const r = kaputtProbe('SW4', S => { S.zusatz.leben.leben = 99; }, 'kaputt:siegel');
  log('SW4 von Hand geändertes Leben ohne neues Siegel: ' + J(r && r.grund));
});
versuch('SW5', () => {
  if (!gespeichert) { ok('SW5', false, 'kein Stand'); return; }
  const S = JSON.parse(J(gespeichert)); delete S.zusatz; S.fassung = 4; S.siegel = SP3.siegel ? SP3.siegel(S) : S.siegel;
  const w = welt(), T = w.T, v = {}; for (const k of Object.keys(KERNE)) v[k] = J(amKern(T, k));
  const r = T.Sp.lade(S); ok('SW5', r && r.ok, 'alter Stand (Fassung 4) abgelehnt: ' + J(r));
  if (r && r.ok) { ok('SW5', bar(T) === vorher.bar, 'Bargeld aus altem Stand ' + bar(T)); ok('SW5', Object.keys(KERNE).every(k => J(amKern(T, k)) === v[k]), 'Kerne nicht frisch nach altem Stand'); }
  log('SW5 Fassung 4 ohne zusatz: ' + J(r));
});
versuch('SW6', () => {
  const { T } = welt();
  if (typeof T.Sp.abmelden !== 'function') { ok('SW6', false, 'kein abmelden()'); return; }
  T.Sp.abmelden('growhaus');
  const f = T.Sp.fehlende(); ok('SW6', f.length === 1 && /growhaus|Gh/.test(f[0]), 'fehlende() nach Abmelden des Growhauses: ' + J(f));
  log('SW6 fehlende() nach Abmelden: ' + J(f));
});

let n = 0; const z = [];
for (const p of PRUEF) { const f = E[p] || []; if (!f.length) n++; z.push(p + (f.length ? ' ROT' : ' grün') + (f.length ? ': ' + f.slice(0, 4).join(' | ') : '')); }
const aus = (GEGEN ? 'GEGENPROBE ' + GEGEN + '\n' : '') + z.join('\n') + '\nERGEBNIS: ' + n + ' von ' + PRUEF.length + '\n' + beleg.join('\n') + '\n';
console.log(aus);
if (process.env.SPW_AUS) fs.writeFileSync(process.env.SPW_AUS, aus);
process.exit(n === PRUEF.length ? 0 : 1);
