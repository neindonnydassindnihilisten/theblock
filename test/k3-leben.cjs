// THE BLOCK – Prüfung Leben: Leben, Verletzung, Tod, Krankenhaus, Heilen (Ausbau-Lauf C 1, 27.11.2026, Auftrag 2026-11-27-1709-ausbau-c;
// Bauzettel docs/plan/bauzettel-leben-ab.md, Abschnitt 5). Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/leben-ausgangswert.txt).
// Gegenproben sind Mutationen des Kerns (F65) in test/k3-leben-mutationen.cjs; eine Mutation zählt nur, wenn der verfälschte Kern lädt und eine Prüfung rot wird (F68),
// im selben Modus wie der Vergleichslauf (F73). Sollwerte in SOLL (F66): Tabellen, Preise, Zeiten rechnet der Test selbst, nie aus Feldern des Kerns.
// Jeder Fall prüft zuerst, dass er etwas enthält (F69, F80); Vorher-Werte als Zahl kopiert (F69); jede Welt eigene Daten (F71); Grenzen beidseitig, Tag 0 dabei (F67, F70).
// Daten wie die Probe-Spieldatei (F58): leben-daten.json, geld-orte.json; für die Welt mit Polizei das Objekt D der Gamedesign-Probe und derselbe Zusammenbau (gesamt.js baue).
// Aufruf: node test/k3-leben.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), GM = require(path.join(ROOT, 'src/k3/geld.js'));
const A_ = process.argv, MUT = A_.includes('--mutation');
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/leben.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['L1 Schaden und Stufen', 'L2 Sturz', 'L3 Angefahren', 'L4 Verletzt', 'L5 Tod', 'L6 Krankenhaus und Entlassung', 'L7 Behandlung', 'L8 Verband', 'L9 Essen', 'L10 Zustände, Gleichlauf, Langlauf', 'L11 Befunde des zweiten Prüfers'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  leben_max: 100, stufen: 6,
  stufe_bei: [[100, 6], [84, 6], [83, 5], [67, 5], [66, 4], [51, 4], [50, 3], [34, 3], [33, 2], [17, 2], [16, 1], [1, 1]],
  arten: ['sturz', 'auto', 'schlag', 'schuss', 'stich', 'entwickler'],
  sturz: [[4, 0], [10, 20], [20, 50], [40, 95]], sturz_tod_ueber: 40, liegen_ueber_m: 10, liegen_echt: 0.7,
  auto_kmh: [[10, 0], [30, 20], [50, 75], [65, 100]],
  verletzt_bis: 33, tempo_verletzt: 0.75,
  krankenhaus_s: 6 * 3600, laden_m: 8,
  behandlung_pf: 12000, verband_pf: 1200, verband_plus: 25, essen_pf: 500, essen_plus: 10, satt_s: 2 * 3600,
  apotheke_auf: { werktag: [7 * 60, 18 * 60 + 30], samstag: [7 * 60, 14 * 60], sonntag: null }, essen_auf: [10 * 60, 22 * 60],
  spielsek: 30, runden_je_s: 30,
  // Waffenwerte der Vorbilder (re3-studie.md 27/28) nur für die Messgrößen „Treffer bis zum Tod“
  mess: { 'Faust 8': 8, 'Schläger 21': 21, 'Pistole 25': 25 },
  sha1_von: 'f9005ac', unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/polizei.js', 'src/k3/polizei2.js', 'src/k3/npc.js', 'src/k3/npc2.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html']
};
// gerade Linie zwischen den Knicken, auf ganze Punkte gerundet (eigene Rechnung des Tests)
function linie(tab, v) { if (v <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (v <= tab[i][0]) { const [a, b] = [tab[i - 1], tab[i]]; return a[1] + (v - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); } return tab[tab.length - 1][1]; }
const soll_sturz = h => h > SOLL.sturz_tod_ueber ? 100 : Math.round(linie(SOLL.sturz, h));
const soll_auto = kmh => Math.round(linie(SOLL.auto_kmh, kmh));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
// eine Prüfung, die an einem falschen Kern abbricht, ist rot (und die übrigen laufen weiter)
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ').replace(/\s+/g, ' ').slice(0, 220)], 'abgebrochen'); } }
log('=== Prüfung Leben (test/k3-leben.cjs) ===');
let LD0 = null; try { LD0 = lies('art/karte3/leben-daten.json'); } catch (e) { LD0 = null; }
const GO = lies('art/karte3/geld-orte.json'), WT = lies('daten/wirtschaft.json');
let LM; try { LM = require(KERN); if (!LM.Leben) throw new Error('kein Leben im Modul'); if (!LD0) throw new Error('leben-daten.json fehlt'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/leben-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const neueLD = () => JSON.parse(JSON.stringify(LD0));
const KH = LD0.krankenhaus, APO = LD0.apotheken[0], IMB = LD0.essen[0];
const pf = dm => Math.round(dm * 100);

// ---------- kleine Welt: Fundament, Geld, Leben (jede Welt eigene Daten, F71) ----------
function welt(o = {}) {
  const W = new K3.Welt({ saat: o.saat ?? 5, uhr: { start: (o.tag ?? 0) * 86400 + (o.stunde ?? 12) * 3600 + (o.minute ?? 0) * 60 } });
  const T = { W, ev: [], schutz: null, auto: false, pleite: new Set(), inv: { waffen: [], ware: 0 } };
  T.G = new GM.Geld({ orte: JSON.parse(JSON.stringify(GO)) }); W.melde_an('geld', 'folgen', T.G); T.G.verbinde(W);
  T.L = new LM.Leben({ daten: o.daten || neueLD(), geld: o.ohneGeld ? null : T.G, inventar: () => T.inv, geschuetzt: () => T.schutz, im_auto: () => T.auto, offen: id => !T.pleite.has(id), regeln: o.regeln });
  W.melde_an('leben', 'folgen', T.L); T.L.verbinde(W);
  W.spieler = { x: o.x ?? 100, y: o.y ?? 100, blick: 0, tempo: 0 };
  W.ereignisse.hoere(e => T.ev.push({ art: e.art, x: e.x, y: e.y, d: e.daten || {} }));
  return T;
}
const runden = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const uhr = (T, tag, stunde, minute = 0) => { T.W.uhr.t = tag * 86400 + stunde * 3600 + minute * 60; };
const bar = T => { const B = T.G.stand('sp:bar'); return { s: B.s, w: B.w, alle: B.s + B.w }; };
const topf = (T, id) => { const B = T.G.stand(id); return B ? B.s + B.w : 0; };
const gib = (T, dm_, sorte = 's') => T.G.schoepfe('sp:bar', pf(dm_), sorte, 'entwickler');
const leer = T => { const B = bar(T); if (B.alle) T.G.vernichte('sp:bar', B.alle, 'entwickler'); };
const setze = (T, leben) => { const d = T.L.leben - leben; if (d > 0) T.L.schaden(d, 'entwickler'); return T.L.leben === leben; };
const an = (T, o, dx = 0, dy = 0) => { T.W.spieler.x = o.x + dx; T.W.spieler.y = o.y + dy; };
const evs = (T, art) => T.ev.filter(e => e.art === art);
const geldok = T => Object.entries(T.G.pruefe()).filter(([, v]) => v !== 0).map(([k, v]) => k + '=' + v);
const kurz = f => f.slice(0, 5).join(' | ');

// ---------- L1 Schaden und Stufen ----------
versuch(0, () => {
  const f = []; const T = welt({ tag: 0, stunde: 8 });
  if (T.W.uhr.tag !== 0) f.push('Fall nicht am Tag 0');
  if (T.L.leben !== SOLL.leben_max) f.push('Start ' + T.L.leben + ' statt ' + SOLL.leben_max);
  if (T.L.stufe() !== SOLL.stufen) f.push('Stufe am Start ' + T.L.stufe());
  let r = T.L.schaden(8, 'schlag');
  if (!r || !r.ok || r.schaden !== 8 || r.leben !== 92 || r.tot !== false || T.L.leben !== 92) f.push('schaden(8) → ' + JSON.stringify(r) + ', Leben ' + T.L.leben);
  r = T.L.schaden(2.6, 'stich'); if (!r.ok || r.schaden !== 3 || T.L.leben !== 89) f.push('2,6 nicht auf 3 gerundet: ' + JSON.stringify(r));
  r = T.L.schaden(2.4, 'stich'); if (!r.ok || r.schaden !== 2 || T.L.leben !== 87) f.push('2,4 nicht auf 2 gerundet: ' + JSON.stringify(r));
  const v0 = T.L.leben, z0 = T.L.z.schaden;
  for (const [b, art, grund] of [[0.4, 'schlag', 'kein_schaden'], [0, 'schlag', 'betrag'], [-5, 'schlag', 'betrag'], [NaN, 'schlag', 'betrag'], [Infinity, 'schlag', 'betrag'], ['5', 'schlag', 'betrag'], [5, 'gift', 'art'], [5, undefined, 'art']]) {
    const q = T.L.schaden(b, art); if (!q || q.ok !== false || q.grund !== grund) f.push('schaden(' + b + ', ' + art + ') → ' + JSON.stringify(q) + ' statt ' + grund);
  }
  if (T.L.leben !== v0 || T.L.z.schaden !== z0) f.push('abgewiesener Schaden hat gewirkt (Leben ' + T.L.leben + ')');
  for (const art of SOLL.arten) { const T2 = welt(); const q = T2.L.schaden(5, art); if (!q.ok || T2.L.leben !== 95) f.push('Art ' + art + ' nicht angenommen'); }
  runden(T, 2);
  const ev = evs(T, 'spieler_verletzt');
  if (ev.length !== 3) f.push(ev.length + ' Ereignisse spieler_verletzt statt 3');
  else if (ev[0].d.art !== 'schlag' || ev[0].d.schaden !== 8 || ev[0].d.leben !== 92 || ev[0].x !== 100 || ev[0].y !== 100 || ev[1].d.art !== 'stich' || ev[2].d.leben !== 87) f.push('Ereignis falsch: ' + JSON.stringify(ev[0]));
  // Stufen an allen Grenzen
  let n = 0; for (const [l, s] of SOLL.stufe_bei) { const T2 = welt(); if (!setze(T2, l)) { f.push('Leben ' + l + ' nicht gesetzt'); continue; } n++; if (T2.L.stufe() !== s) f.push('Leben ' + l + ' → Stufe ' + T2.L.stufe() + ' statt ' + s); }
  if (n !== SOLL.stufe_bei.length) f.push('Stufen-Fall leer');
  // nie unter 0: mehr Schaden als Leben
  const T3 = welt(); setze(T3, 10); r = T3.L.schaden(500, 'schuss');
  if (!r.ok || r.schaden !== 10 || r.leben !== 0 || r.tot !== true || T3.L.leben !== 0 || T3.L.stufe() !== 0) f.push('Schaden über das Leben hinaus: ' + JSON.stringify(r) + ', Leben ' + T3.L.leben + ', Stufe ' + T3.L.stufe());
  pruef(PRUEF[0], f, 'Schaden genau und gerundet, 8 falsche Aufrufe abgewiesen, ' + SOLL.arten.length + ' Arten, ' + n + ' Stufen-Grenzen, nie unter 0, 3 Ereignisse, Tag 0');
});

// ---------- L2 Sturz ----------
versuch(1, () => {
  const f = []; let n = 0;
  for (const h of [0, 0.6, 3.9, 4, 4.2, 5.5, 7, 9.9, 10, 10.1, 13, 15, 19.9, 20, 26, 30, 36, 39.9, 40, 40.1, 55, 200]) {
    const T = welt(), s = soll_sturz(h), r = T.L.sturz(h); n++;
    if (s === 0) { if (!r || r.ok !== false || r.grund !== 'kein_schaden' || T.L.leben !== 100) f.push(h + ' m: ' + JSON.stringify(r) + ' statt kein Schaden'); }
    else if (!r || !r.ok || r.schaden !== s || T.L.leben !== 100 - s) f.push(h + ' m: Schaden ' + (r && r.schaden) + ' statt ' + s);
    // liegen: ÜBER 10 m genau 0,7 echte Sekunden (nur wer lebt) – bewegung.md 3.4 „über 10 m“; bei genau 10 m nicht (zweiter Prüfer Lauf 2, Befund 4)
    const soll_liegt = h > SOLL.liegen_ueber_m && s < 100, N = Math.round(SOLL.liegen_echt * SOLL.runden_je_s);
    if (soll_liegt) {
      if (T.L.tempo_faktor() !== 0) f.push(h + ' m: liegt nicht');
      runden(T, N - 1); if (T.L.tempo_faktor() !== 0) f.push(h + ' m: steht nach ' + (N - 1) + ' Runden schon');
      runden(T, 2); if (T.L.tempo_faktor() === 0) f.push(h + ' m: liegt nach ' + (N + 1) + ' Runden noch');
    } else if (s < 100 && T.L.tempo_faktor() === 0) f.push(h + ' m: liegt, obwohl nicht über ' + SOLL.liegen_ueber_m + ' m');
    if (s > 0 && s < 100) { runden(T, 2); const e = evs(T, 'spieler_verletzt'); if (e.length !== 1 || e[0].d.art !== 'sturz') f.push(h + ' m: Ereignis fehlt oder Art falsch'); }
  }
  for (const h of [-3, NaN, 'hoch']) { const T = welt(), r = T.L.sturz(h); if (!r || r.ok !== false || T.L.leben !== 100) f.push('sturz(' + h + ') nicht abgewiesen'); }
  // 5 Stürze aus 10 m sind tödlich, 4 nicht
  const T = welt(); let k = 0; while (T.L.leben > 0 && k < 50) { T.L.sturz(10); k++; }
  if (k !== Math.ceil(100 / soll_sturz(10))) f.push('Stürze aus 10 m bis zum Tod: ' + k);
  MESS.push('Stürze aus 10 m bis zum Tod ' + k);
  pruef(PRUEF[1], f, n + ' Fallhöhen (Knicke, dazwischen, knapp daneben, über 40 m tödlich), Liegen über 10 m genau 0,7 s (bei genau 10 m nicht)');
});

// ---------- L3 Angefahren ----------
versuch(2, () => {
  const f = []; let n = 0;
  for (const kmh of [0, 5, 10, 14, 20, 29, 30, 31, 38, 42, 50, 53, 60, 64, 65, 66, 100, 180]) {
    const T = welt(), s = soll_auto(kmh), r = T.L.angefahren(kmh / 3.6); n++;
    if (s === 0) { if (!r || r.ok !== false || T.L.leben !== 100) f.push(kmh + ' km/h: ' + JSON.stringify(r) + ' statt kein Schaden'); }
    else { if (!r || !r.ok || r.schaden !== s || T.L.leben !== 100 - s) f.push(kmh + ' km/h: Schaden ' + (r && r.schaden) + ' statt ' + s);
      if (s < 100) { runden(T, 2); const e = evs(T, 'spieler_verletzt'); if (e.length !== 1 || e[0].d.art !== 'auto') f.push(kmh + ' km/h: Ereignis fehlt oder Art falsch'); } }
  }
  for (const v of [-3, NaN, 'schnell']) { const T = welt(), r = T.L.angefahren(v); if (!r || r.ok !== false || T.L.leben !== 100) f.push('angefahren(' + v + ') nicht abgewiesen'); }
  MESS.push('angefahren mit 50 km/h: ' + soll_auto(50) + ' Punkte, zweimal ist tödlich');
  pruef(PRUEF[2], f, n + ' Tempi in m/s (Knicke 10, 30, 50, 65 km/h, dazwischen, darüber)');
});

// ---------- L4 Verletzt ----------
versuch(3, () => {
  const f = []; let n = 0;
  for (const [l, v] of [[100, 1], [50, 1], [SOLL.verletzt_bis + 1, 1], [SOLL.verletzt_bis, SOLL.tempo_verletzt], [17, SOLL.tempo_verletzt], [16, SOLL.tempo_verletzt], [1, SOLL.tempo_verletzt]]) {
    const T = welt(); if (!setze(T, l)) { f.push('Leben ' + l + ' nicht gesetzt'); continue; } n++;
    if (T.L.tempo_faktor() !== v) f.push('Leben ' + l + ': Tempo ' + T.L.tempo_faktor() + ' statt ' + v);
    if (T.L.verletzt() !== (v !== 1)) f.push('Leben ' + l + ': verletzt() = ' + T.L.verletzt());
  }
  // nach dem Heilen wieder volles Tempo
  const T = welt(); setze(T, 20); gib(T, 500); an(T, KH); const r = T.L.behandeln();
  if (!r || !r.ok || T.L.tempo_faktor() !== 1) f.push('nach der Behandlung Tempo ' + T.L.tempo_faktor() + ' (' + JSON.stringify(r) + ')');
  pruef(PRUEF[3], f, n + ' Lebenswerte: Tempo ' + SOLL.tempo_verletzt + ' bis Leben ' + SOLL.verletzt_bis + ', sonst 1; nach dem Heilen wieder 1');
});

// ---------- Welt mit Polizei: derselbe Zusammenbau wie die Probe (gesamt.js baue), Daten = Objekt D der Gamedesign-Probe (F58) ----------
let GW = null;
function gesamtwelt(o = {}) {
  if (!GW) {
    const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
    const M = { K3, G3: GM, W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
      OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
    const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DSTR = null;
    for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i, j + 1); break; } } }
    if (!DSTR) throw new Error('D nicht gefunden');
    GW = { M, DSTR, GS: lade('gesamt') };
  }
  const D = JSON.parse(GW.DSTR);
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 21, start: (o.tag ?? 0) * 86400 + (o.stunde ?? 9) * 3600, nur: ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false, spieler: { x: o.x ?? 1150, y: o.y ?? 1700, blick: 0, tempo: 0 } });
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push({ art: e.art, x: e.x, y: e.y, d: e.daten || {} }));
  if (!o.ohneLeben) T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, daten: neueLD(), im_auto: () => !!T.auto });
  return T;
}

// ---------- L5 Tod ----------
versuch(4, () => {
  const f = [];
  // (a) kleine Welt: Bargeld sauber und schwarz, Konto, Versteck, Waffen, Ware
  const T = welt({ x: 300, y: 400 });
  gib(T, 300, 'w'); T.G.schoepfe('sp:konto', pf(1000), 's', 'entwickler'); T.G.schoepfe('sp:versteck:V1', pf(200), 'w', 'entwickler');
  T.inv.waffen.push('platzhalter-a', 'platzhalter-b'); T.inv.ware = 3;
  const B0 = bar(T), k0 = topf(T, 'sp:konto'), v0 = topf(T, 'sp:versteck:V1'), vs0 = T.G.bilanz.vs, vw0 = T.G.bilanz.vw, t0 = T.W.uhr.t;
  if (B0.s !== 5000 || B0.w !== 30000 || k0 !== 100000 || v0 !== 20000) f.push('Fall leer: Geld nicht gesetzt ' + JSON.stringify(B0));
  setze(T, 30); const r = T.L.schaden(40, 'schuss');
  if (!r || !r.ok || r.tot !== true || T.L.leben !== 0) f.push('kein Tod: ' + JSON.stringify(r));
  const B1 = bar(T);
  if (B1.alle !== 0) f.push('Bargeld nach dem Tod ' + B1.alle);
  if (topf(T, 'sp:konto') !== k0) f.push('Konto geändert'); if (topf(T, 'sp:versteck:V1') !== v0) f.push('Versteck geändert');
  if (T.G.bilanz.vs - vs0 !== B0.s || T.G.bilanz.vw - vw0 !== B0.w) f.push('Senke: sauber ' + (T.G.bilanz.vs - vs0) + ', schwarz ' + (T.G.bilanz.vw - vw0));
  if (geldok(T).length) f.push('Geld-Prüfung: ' + geldok(T).join(','));
  if (T.inv.waffen.length !== 0 || T.inv.ware !== 0) f.push('Inventar nach dem Tod: ' + T.inv.waffen.length + ' Waffen, ' + T.inv.ware + ' Ware');
  const K = T.L.krankenhaus;
  if (!K) f.push('nicht im Krankenhaus'); else {
    if (K.ort.x !== KH.x || K.ort.y !== KH.y) f.push('Krankenhaus-Ort ' + JSON.stringify(K.ort));
    if (Math.abs(K.seit - t0) > 1e-6 || Math.abs(K.bis - (t0 + SOLL.krankenhaus_s)) > 1e-6) f.push('Zeiten: seit ' + K.seit + ', bis ' + K.bis + ' (Tod ' + t0 + ')');
  }
  if (T.W.spieler.x !== KH.x || T.W.spieler.y !== KH.y) f.push('Spieler steht nicht am Krankenhaus: ' + T.W.spieler.x + ', ' + T.W.spieler.y);
  if (T.L.z.tode !== 1) f.push('Zähler tode ' + T.L.z.tode);
  runden(T, 2);
  const et = evs(T, 'spieler_tot'), eg = evs(T, 'geld_verloren');
  if (et.length !== 1) f.push(et.length + ' Ereignisse spieler_tot'); else { const d = et[0].d;
    if (et[0].x !== 300 || et[0].y !== 400) f.push('Ereignis nicht am Ort des Todes');
    if (d.art !== 'schuss' || !d.verloren || d.verloren.s !== 5000 || d.verloren.w !== 30000 || d.waffen !== 2 || d.ware !== 3) f.push('Daten des Ereignisses: ' + JSON.stringify(d)); }
  if (eg.length !== 1) f.push(eg.length + ' Ereignisse geld_verloren');
  // (b) ohne Bargeld, ohne Geld-Kern: der Ablauf steht trotzdem
  const T2 = welt(); leer(T2); T2.L.schaden(100, 'sturz'); runden(T2, 2);
  if (!T2.L.krankenhaus || evs(T2, 'geld_verloren').length !== 0 || evs(T2, 'spieler_tot').length !== 1) f.push('Tod ohne Bargeld: Krankenhaus ' + !!T2.L.krankenhaus + ', geld_verloren ' + evs(T2, 'geld_verloren').length);
  const T3 = welt({ ohneGeld: true }); const r3 = T3.L.schaden(100, 'auto'); runden(T3, 2);
  if (!r3.tot || !T3.L.krankenhaus || evs(T3, 'spieler_tot').length !== 1 || bar(T3).alle !== 5000) f.push('Tod ohne Geld-Kern: ' + JSON.stringify(r3) + ', Bargeld ' + bar(T3).alle);
  // (c) mit Polizei: Überfall auf einen Laden, der Laden ruft nach 3 Spielminuten an – außer der Täter ist vorher gestorben
  const lauf = (stirbt) => {
    const G = gesamtwelt({ saat: 21 }), L = G.D.k3p2.klamotten[0];
    for (const u of G.P.einheiten) u.zustand = 'streife';
    G.W.spieler.x = L.x + 300; G.W.spieler.y = L.y;
    G.W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 60, von: 'betriebe', daten: { laden: L.id } });
    for (let i = 0; i < 3; i++) G.W.schritt();
    const offen = G.P.laden.length, taten = G.P.taten.size;
    // eine gemeldete Tat: Fahndung läuft schon
    const Tt = G.P.tat({ nr: 'leben-test-1', art: 'raub_passant', x: G.W.spieler.x, y: G.W.spieler.y, daten: {} }); G.P.meldung(Tt, 'zeuge', true, -1);
    // eine alte, noch nicht gemeldete Tat, deren Zeuge gerade zum Telefon unterwegs ist
    const Talt = G.P.tat({ nr: 'leben-test-alt', art: 'raub_passant', x: G.W.spieler.x + 50, y: G.W.spieler.y, daten: {} }); G.P.neuer_melder(777, Talt.key, true, { x: G.W.spieler.x + 200, y: G.W.spieler.y });
    const stufe0 = G.P.fahndung.stufe, enden0 = G.P.z.enden, melder0 = G.P.melder.size, zl0 = G.P.z.laden;
    G.Q.inventar.waffen.push('platzhalter'); G.Q.inventar.ware = 2;
    let r = null; if (stirbt) r = G.L.schaden(100, 'schuss');
    const stufe1 = G.P.fahndung.stufe, melder = G.P.melder.size, laden = G.P.laden.length;
    // die alte Tat wird nach dem Tod doch noch gemeldet (ein später Anruf): sie darf keine Fahndung mehr öffnen
    if (stirbt) G.P.meldung(Talt, 'zeuge', true, 777);
    const stufe2 = G.P.fahndung.stufe;
    let max = 0, fest = 0; G.W.ereignisse.hoere(() => fest++, ['festnahme']);
    for (let i = 0; i < 600; i++) { G.W.schritt(); max = Math.max(max, G.P.fahndung.stufe); }
    return { G, offen, taten, stufe0, stufe1, stufe2, max, fest, r, enden: G.P.z.enden - enden0, melder0, melder, laden, anrufe: G.P.z.laden - zl0 };
  };
  const a = lauf(true), b = lauf(false);
  if (!a.offen || !a.taten || !a.stufe0 || !a.melder0) f.push('Fall leer: Laden-Anruf ' + a.offen + ', Taten ' + a.taten + ', Stufe vor dem Tod ' + a.stufe0 + ', Melder ' + a.melder0);
  if (!b.max || !b.anrufe) f.push('Vergleich leer: ohne Tod Stufe ' + b.max + ', Anrufe von Läden ' + b.anrufe);
  if (a.stufe2 !== 0) f.push('alte Tat nach dem Tod gemeldet: Fahndung Stufe ' + a.stufe2);
  if (a.anrufe !== 0) f.push('Laden ruft nach dem Tod an (' + a.anrufe + ')');
  if (!a.r || !a.r.tot) f.push('mit Polizei: kein Tod');
  if (a.stufe1 !== 0 || a.max !== 0) f.push('Fahndung nach dem Tod: sofort ' + a.stufe1 + ', in 10 Spielminuten bis ' + a.max);
  if (a.enden !== 1) f.push('Fahndung ' + a.enden + '-mal beendet');
  if (a.melder !== 0 || a.laden !== 0) f.push('gleich nach dem Tod noch ' + a.melder + ' Melder, ' + a.laden + ' offene Laden-Anrufe');
  if (a.fest) f.push('Festnahme nach dem Tod');
  if (a.G.Q.inventar.waffen.length !== 0 || a.G.Q.inventar.ware !== 0) f.push('Inventar von Polizei II nach dem Tod: ' + a.G.Q.inventar.waffen.length + ' / ' + a.G.Q.inventar.ware);
  const pz = Object.entries(a.G.W.pruefe()).filter(([k, v]) => v !== 0 && !/^verkehr\.|^blase\./.test(k)); if (pz.length) f.push('Welt-Prüfung nach dem Tod: ' + JSON.stringify(pz));
  if (a.G.W.spieler.x !== KH.x || a.G.W.spieler.y !== KH.y) f.push('mit Polizei: Spieler nicht am Krankenhaus');
  // ohne Fahndung stirbt man, ohne dass eine Fahndung „endet“
  const c = gesamtwelt({ saat: 22 }), e0 = c.P.z.enden; c.L.schaden(100, 'sturz'); for (let i = 0; i < 5; i++) c.W.schritt();
  if (c.P.z.enden !== e0 || c.ev.some(e => e.art === 'fahndung_ende')) f.push('Tod ohne Fahndung meldet ein Ende der Fahndung');
  pruef(PRUEF[4], f, 'Bargeld 50 + 300 DM an die Senke, Konto und Versteck bleiben, 2 Waffen und 3 Ware weg, Krankenhaus ' + KH.x + '/' + KH.y + ', Ereignis; mit Polizei: Stufe ' + a.stufe0 + ' → 0, Laden ruft nicht mehr an (ohne Tod Stufe ' + b.max + ')');
});

// ---------- L6 Krankenhaus und Entlassung ----------
versuch(5, () => {
  const f = [];
  const stirb = (o) => { const T = welt(o); gib(T, 500); T.L.schaden(100, 'schuss'); return T; };
  // (a) drin: kein Schaden, kein Heilen, Tempo 0
  const T = stirb({ tag: 0, stunde: 12 }); const K = T.L.krankenhaus; if (!K) f.push('Fall leer: kein Krankenhaus');
  else {
    for (const [n, q] of [['schaden', T.L.schaden(10, 'schlag')], ['sturz', T.L.sturz(15)], ['angefahren', T.L.angefahren(15)], ['behandeln', T.L.behandeln()], ['verband', T.L.kaufe_verband()], ['essen', T.L.iss()]])
      if (!q || q.ok !== false || q.grund !== 'krankenhaus') f.push(n + ' im Krankenhaus: ' + JSON.stringify(q));
    if (T.L.tempo_faktor() !== 0) f.push('Tempo im Krankenhaus ' + T.L.tempo_faktor());
    if (T.L.leben !== 0 || T.L.z.tode !== 1) f.push('im Krankenhaus Leben ' + T.L.leben + ', Tode ' + T.L.z.tode);
    // (b) echt warten: Entlassung nach 6 Spielstunden, nicht früher
    const N = SOLL.krankenhaus_s;                                   // eine Runde = eine Spielsekunde (30 Runden je echte Sekunde, 30 Spielsekunden je echte Sekunde)
    runden(T, N - 2); if (!T.L.krankenhaus) f.push('entlassen vor Ablauf (nach ' + (N - 2) + ' Runden)');
    runden(T, 4); if (T.L.krankenhaus) f.push('nach ' + (N + 2) + ' Runden noch drin');
    if (T.L.leben !== SOLL.leben_max) f.push('Leben nach der Entlassung ' + T.L.leben);
    if (T.L.z.entlassen !== 1) f.push('Zähler entlassen ' + T.L.z.entlassen);
    if (T.W.spieler.x !== KH.x || T.W.spieler.y !== KH.y) f.push('nach der Entlassung nicht vor dem Krankenhaus');
    runden(T, 2); const e = evs(T, 'spieler_entlassen');
    if (e.length !== 1 || e[0].x !== KH.x || e[0].y !== KH.y) f.push('Ereignis spieler_entlassen: ' + JSON.stringify(e));
    if (T.L.tempo_faktor() !== 1) f.push('Tempo nach der Entlassung ' + T.L.tempo_faktor());
    const q = T.L.schaden(10, 'schlag'); if (!q.ok || T.L.leben !== 90) f.push('nach der Entlassung kein Schaden möglich');
    if (Object.values(T.L.pruefe()).some(v => v !== 0)) f.push('pruefe: ' + JSON.stringify(T.L.pruefe()));
  }
  // (c) Uhr springt knapp davor, genau darauf, weit darüber; über Mitternacht (Tod um 23 Uhr)
  for (const [name, o, dt, soll_drin] of [['2,5 s davor', { tag: 0, stunde: 12 }, -2.5, true], ['Uhr auf die Entlassung', { tag: 0, stunde: 12 }, 0, false], ['einen Tag später', { tag: 0, stunde: 12 }, 86400, false],
    ['über Mitternacht davor', { tag: 3, stunde: 23 }, -2.5, true], ['über Mitternacht darauf', { tag: 3, stunde: 23 }, 0, false]]) {
    const T2 = stirb(o), K2 = T2.L.krankenhaus; if (!K2) { f.push(name + ': Fall leer'); continue; }
    if (o.stunde === 23 && Math.floor(K2.bis / 86400) !== o.tag + 1) f.push(name + ': Entlassung nicht am nächsten Tag');
    T2.W.uhr.t = K2.bis + dt; runden(T2, 1);
    if (!!T2.L.krankenhaus !== soll_drin) f.push(name + ': ' + (T2.L.krankenhaus ? 'noch drin' : 'schon entlassen'));
    if (soll_drin) { runden(T2, 3); if (T2.L.krankenhaus) f.push(name + ': 3 Runden später immer noch drin'); }
    if (!T2.L.krankenhaus && T2.L.leben !== SOLL.leben_max) f.push(name + ': Leben ' + T2.L.leben);
  }
  // (d) zweiter Tod nach der Entlassung: wieder ein voller Ablauf
  const T4 = stirb({}); T4.W.uhr.t = T4.L.krankenhaus.bis; runden(T4, 2); const tt = T4.W.uhr.t; T4.L.schaden(100, 'stich');
  if (!T4.L.krankenhaus || Math.abs(T4.L.krankenhaus.bis - (tt + SOLL.krankenhaus_s)) > 1e-6 || T4.L.z.tode !== 2) f.push('zweiter Tod: ' + JSON.stringify(T4.L.krankenhaus) + ', Tode ' + T4.L.z.tode);
  pruef(PRUEF[5], f, 'im Krankenhaus kein Schaden, kein Heilen, Tempo 0; Entlassung nach ' + SOLL.krankenhaus_s / 3600 + ' Spielstunden (gewartet und mit Uhrsprung, über Mitternacht), Leben 100, Ereignis, zweiter Tod');
});

// ---------- L7 Behandlung ----------
versuch(6, () => {
  const f = [];
  const fall = (o, vor) => { const T = welt(o); leer(T); setze(T, 40); an(T, KH); vor(T); const B = bar(T), vs = T.G.bilanz.vs, vw = T.G.bilanz.vw; const r = T.L.behandeln(); const N = bar(T); return { T, r, ds: B.s - N.s, dw: B.w - N.w, weg_s: T.G.bilanz.vs - vs, weg_w: T.G.bilanz.vw - vw }; };
  const gut = (n, q, ds, dw) => { if (!q.r || !q.r.ok) return f.push(n + ': abgelehnt ' + JSON.stringify(q.r)); if (q.T.L.leben !== SOLL.leben_max) f.push(n + ': Leben ' + q.T.L.leben);
    if (q.ds !== ds || q.dw !== dw) f.push(n + ': bezahlt sauber ' + q.ds + ', schwarz ' + q.dw); if (q.weg_s !== ds || q.weg_w !== dw) f.push(n + ': nicht nach auswärts (' + q.weg_s + ', ' + q.weg_w + ')'); if (geldok(q.T).length) f.push(n + ': Geld ' + geldok(q.T)); };
  const nein = (n, q, grund) => { if (!q.r || q.r.ok !== false || q.r.grund !== grund) f.push(n + ': ' + JSON.stringify(q.r) + ' statt ' + grund); if (q.ds || q.dw) f.push(n + ': trotzdem bezahlt'); if (q.T.L.leben !== 40 && grund !== 'gesund') f.push(n + ': trotzdem geheilt'); };
  gut('genau 120 DM sauber', fall({}, T => gib(T, 120)), SOLL.behandlung_pf, 0);
  gut('schwarz zuerst', fall({}, T => { gib(T, 100, 'w'); gib(T, 50); }), 2000, 10000);
  nein('119,99 DM', fall({}, T => T.G.schoepfe('sp:bar', SOLL.behandlung_pf - 1, 's', 'entwickler')), 'zu_wenig');
  gut('7,9 m', fall({}, T => { gib(T, 500); an(T, KH, SOLL.laden_m - 0.1, 0); }), SOLL.behandlung_pf, 0);
  nein('8,1 m', fall({}, T => { gib(T, 500); an(T, KH, SOLL.laden_m + 0.1, 0); }), 'zu_weit');
  nein('8,1 m schräg', fall({}, T => { gib(T, 500); an(T, KH, 0, -(SOLL.laden_m + 0.1)); }), 'zu_weit');
  gut('Sonntag 3 Uhr', fall({ tag: 6, stunde: 3 }, T => gib(T, 500)), SOLL.behandlung_pf, 0);
  gut('Tag 0, 8 Uhr', fall({ tag: 0, stunde: 8 }, T => gib(T, 500)), SOLL.behandlung_pf, 0);
  nein('im Auto', fall({}, T => { gib(T, 500); T.auto = true; }), 'im_auto');
  { const T = welt(); gib(T, 500); an(T, KH); const B = bar(T).alle, r = T.L.behandeln(); if (!r || r.ok !== false || r.grund !== 'gesund' || bar(T).alle !== B) f.push('gesund: ' + JSON.stringify(r)); }
  { const T = welt({ ohneGeld: true }); setze(T, 40); an(T, KH); const r = T.L.behandeln(); if (!r || r.ok !== false || r.grund !== 'kein_geld' || T.L.leben !== 40) f.push('ohne Geld-Kern: ' + JSON.stringify(r)); }
  { const q = fall({}, T => gib(T, 500)); runden(q.T, 2); const e = evs(q.T, 'spieler_geheilt'); if (e.length !== 1 || e[0].d.wie !== 'krankenhaus' || e[0].d.um !== 60 || e[0].d.kosten !== SOLL.behandlung_pf) f.push('Ereignis spieler_geheilt: ' + JSON.stringify(e)); if (q.T.L.z.behandelt !== 1) f.push('Zähler behandelt'); }
  { const q = fall({}, T => { gib(T, 500); an(T, KH, 50, 0); }); runden(q.T, 2); if (evs(q.T, 'spieler_geheilt').length) f.push('Ereignis trotz Ablehnung'); }
  pruef(PRUEF[6], f, SOLL.behandlung_pf / 100 + ' DM nach auswärts, schwarz zuerst, 8 m beidseitig, 119,99 DM reicht nicht, gesund und im Auto abgewiesen, rund um die Uhr, Ereignis');
});

// ---------- L8 Verband ----------
versuch(7, () => {
  const f = [], A = APO, auf = SOLL.apotheke_auf;
  if (JSON.stringify(A.auf) !== JSON.stringify(auf)) f.push('Öffnungszeiten der Daten ' + JSON.stringify(A.auf) + ' ≠ Soll (Fall prüft sonst nichts)');
  const fall = (o, vor, leben = 40) => { const T = welt(o); leer(T); setze(T, leben); an(T, A); gib(T, 100); if (vor) vor(T); const B = bar(T).alle, k = topf(T, 'kasse:' + A.id); const r = T.L.kaufe_verband(); return { T, r, bez: B - bar(T).alle, kasse: topf(T, 'kasse:' + A.id) - k, leben }; };
  const gut = (n, q, soll_leben) => { if (!q.r || !q.r.ok) return f.push(n + ': abgelehnt ' + JSON.stringify(q.r)); if (q.T.L.leben !== soll_leben) f.push(n + ': Leben ' + q.T.L.leben + ' statt ' + soll_leben);
    if (q.bez !== SOLL.verband_pf || q.kasse !== SOLL.verband_pf) f.push(n + ': bezahlt ' + q.bez + ', Kasse ' + q.kasse); if (geldok(q.T).length) f.push(n + ': Geld ' + geldok(q.T)); };
  const nein = (n, q, grund) => { if (!q.r || q.r.ok !== false || q.r.grund !== grund) f.push(n + ': ' + JSON.stringify(q.r) + ' statt ' + grund); if (q.bez || q.kasse) f.push(n + ': trotzdem bezahlt'); if (q.T.L.leben !== q.leben) f.push(n + ': trotzdem geheilt'); };
  const hm = m => [Math.floor(m / 60), m % 60];
  gut('Mo 12 Uhr', fall({ tag: 0, stunde: 12 }), 40 + SOLL.verband_plus);
  gut('Mo zur Öffnung', fall({ tag: 0, stunde: hm(auf.werktag[0])[0], minute: hm(auf.werktag[0])[1] }), 65);
  nein('Mo 1 Minute vor der Öffnung', fall({ tag: 0, stunde: hm(auf.werktag[0] - 1)[0], minute: hm(auf.werktag[0] - 1)[1] }), 'kein_offener_laden');
  gut('Fr letzte Minute', fall({ tag: 4, stunde: hm(auf.werktag[1] - 1)[0], minute: hm(auf.werktag[1] - 1)[1] }), 65);
  nein('Fr zum Schluss', fall({ tag: 4, stunde: hm(auf.werktag[1])[0], minute: hm(auf.werktag[1])[1] }), 'kein_offener_laden');
  gut('Sa letzte Minute', fall({ tag: 5, stunde: hm(auf.samstag[1] - 1)[0], minute: hm(auf.samstag[1] - 1)[1] }), 65);
  nein('Sa zum Schluss', fall({ tag: 5, stunde: hm(auf.samstag[1])[0], minute: hm(auf.samstag[1])[1] }), 'kein_offener_laden');
  nein('Sa nachmittags (werktags wäre offen)', fall({ tag: 5, stunde: 16 }), 'kein_offener_laden');
  nein('So 12 Uhr', fall({ tag: 6, stunde: 12 }), 'kein_offener_laden');
  gut('zweite Woche Di', fall({ tag: 8, stunde: 9 }), 65);
  nein('zweite Woche Sa nachmittags', fall({ tag: 12, stunde: 16 }), 'kein_offener_laden');
  nein('zweite Woche So', fall({ tag: 13, stunde: 11 }), 'kein_offener_laden');
  gut('7,9 m', fall({}, T => an(T, A, 0, SOLL.laden_m - 0.1)), 65);
  nein('8,1 m', fall({}, T => an(T, A, 0, SOLL.laden_m + 0.1)), 'kein_offener_laden');
  gut('Leben 90 → 100', fall({}, null, 90), 100);
  gut('Leben 75 → 100', fall({}, null, 75), 100);
  gut('Leben 74 → 99', fall({}, null, 74), 99);
  nein('gesund', fall({}, null, 100), 'gesund');
  nein('11,99 DM', fall({}, T => { leer(T); T.G.schoepfe('sp:bar', SOLL.verband_pf - 1, 's', 'entwickler'); }), 'zu_wenig');
  gut('genau 12 DM schwarz', fall({}, T => { leer(T); gib(T, 12, 'w'); }), 65);
  nein('Laden pleite', fall({}, T => T.pleite.add(A.id)), 'kein_offener_laden');
  nein('im Auto', fall({}, T => { T.auto = true; }), 'im_auto');
  { const q = fall({}); runden(q.T, 2); const e = evs(q.T, 'spieler_geheilt'); if (e.length !== 1 || e[0].d.wie !== 'verband' || e[0].d.um !== SOLL.verband_plus || e[0].d.laden !== A.id) f.push('Ereignis: ' + JSON.stringify(e)); if (q.T.L.z.verbaende !== 1) f.push('Zähler verbaende'); }
  // vier Verbände von 1 auf 100, jeder an einer anderen Apotheke der Daten (alle 11 gehen)
  let n = 0; for (const X of LD0.apotheken) { const T = welt({ tag: 1, stunde: 10 }); setze(T, 50); gib(T, 100); an(T, X); const r = T.L.kaufe_verband(); if (r && r.ok && topf(T, 'kasse:' + X.id) === SOLL.verband_pf) n++; else f.push('Apotheke ' + X.id + ': ' + JSON.stringify(r)); }
  if (n < 1 || n !== LD0.apotheken.length) f.push(n + ' von ' + LD0.apotheken.length + ' Apotheken');   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): alle Apotheken der Daten statt fest 11 (Stand vor Spur D)
  pruef(PRUEF[7], f, SOLL.verband_pf / 100 + ' DM in die Kasse, +' + SOLL.verband_plus + ' bis höchstens 100, Öffnungszeiten beidseitig (werktags, samstags, sonntags), 8 m, Pleite, 11,99 DM, ' + n + ' Apotheken');
});

// ---------- L9 Essen ----------
versuch(8, () => {
  const f = [], I = IMB, auf = SOLL.essen_auf;
  if (JSON.stringify(I.auf) !== JSON.stringify({ werktag: auf, samstag: auf, sonntag: auf })) f.push('Öffnungszeiten der Daten ' + JSON.stringify(I.auf) + ' ≠ Soll');
  if (pf(WT.arten.imbiss.waren[0][1]) !== SOLL.essen_pf || LD0.essen.some(e => pf(e.preis) !== SOLL.essen_pf)) f.push('Preis der Mahlzeit in den Daten ≠ ' + SOLL.essen_pf);
  const fall = (o, vor, leben = 40) => { const T = welt(o); leer(T); setze(T, leben); an(T, I); gib(T, 100); if (vor) vor(T); const B = bar(T).alle, k = topf(T, 'kasse:' + I.id); const r = T.L.iss(); return { T, r, bez: B - bar(T).alle, kasse: topf(T, 'kasse:' + I.id) - k, leben }; };
  const gut = (n, q, soll_leben) => { if (!q.r || !q.r.ok) return f.push(n + ': abgelehnt ' + JSON.stringify(q.r)); if (q.T.L.leben !== soll_leben) f.push(n + ': Leben ' + q.T.L.leben + ' statt ' + soll_leben);
    if (q.bez !== SOLL.essen_pf || q.kasse !== SOLL.essen_pf) f.push(n + ': bezahlt ' + q.bez + ', Kasse ' + q.kasse); if (geldok(q.T).length) f.push(n + ': Geld ' + geldok(q.T)); };
  const nein = (n, q, grund) => { if (!q.r || q.r.ok !== false || q.r.grund !== grund) f.push(n + ': ' + JSON.stringify(q.r) + ' statt ' + grund); if (q.bez || q.kasse) f.push(n + ': trotzdem bezahlt'); if (q.T.L.leben !== q.leben) f.push(n + ': trotzdem geheilt'); };
  gut('Mo 12 Uhr', fall({ tag: 0, stunde: 12 }), 40 + SOLL.essen_plus);
  gut('So zur Öffnung', fall({ tag: 6, stunde: auf[0] / 60 }), 50);
  nein('1 Minute vor der Öffnung', fall({ tag: 2, stunde: Math.floor((auf[0] - 1) / 60), minute: (auf[0] - 1) % 60 }), 'kein_offener_laden');
  gut('letzte Minute', fall({ tag: 2, stunde: Math.floor((auf[1] - 1) / 60), minute: (auf[1] - 1) % 60 }), 50);
  nein('zum Schluss', fall({ tag: 2, stunde: auf[1] / 60 }), 'kein_offener_laden');
  gut('7,9 m', fall({}, T => an(T, I, SOLL.laden_m - 0.1, 0)), 50);
  nein('8,1 m', fall({}, T => an(T, I, SOLL.laden_m + 0.1, 0)), 'kein_offener_laden');
  gut('Leben 95 → 100', fall({}, null, 95), 100);
  nein('gesund', fall({}, null, 100), 'gesund');
  nein('4,99 DM', fall({}, T => { leer(T); T.G.schoepfe('sp:bar', SOLL.essen_pf - 1, 's', 'entwickler'); }), 'zu_wenig');
  nein('Laden pleite', fall({}, T => T.pleite.add(I.id)), 'kein_offener_laden');
  nein('im Auto', fall({}, T => { T.auto = true; }), 'im_auto');
  // satt: 2 Spielstunden, beidseitig; ein abgelehntes Essen macht nicht satt
  { const q = fall({ tag: 0, stunde: 11 }); const t0 = q.T.W.uhr.t; if (!q.r || !q.r.ok) f.push('satt: Fall leer');
    let r = q.T.L.iss(); if (!r || r.ok !== false || r.grund !== 'satt') f.push('gleich noch einmal essen: ' + JSON.stringify(r));
    q.T.W.uhr.t = t0 + SOLL.satt_s - 1; r = q.T.L.iss(); if (!r || r.ok !== false || r.grund !== 'satt' || q.T.L.leben !== 50) f.push('1 s vor Ablauf: ' + JSON.stringify(r));
    q.T.W.uhr.t = t0 + SOLL.satt_s; r = q.T.L.iss(); if (!r || !r.ok || q.T.L.leben !== 60) f.push('nach 2 Spielstunden: ' + JSON.stringify(r));
    runden(q.T, 2); const e = evs(q.T, 'spieler_geheilt'); if (e.length !== 2 || e[0].d.wie !== 'essen' || e[0].d.um !== SOLL.essen_plus || e[0].d.laden !== I.id) f.push('Ereignis: ' + JSON.stringify(e)); if (q.T.L.z.mahlzeiten !== 2) f.push('Zähler mahlzeiten'); }
  { const q = fall({}, T => T.pleite.add(I.id)); q.T.pleite.clear(); const r = q.T.L.iss(); if (!r || !r.ok) f.push('abgelehntes Essen hat satt gemacht: ' + JSON.stringify(r)); }
  // satt gilt nur fürs Essen: Verband und Behandlung gehen
  { const T = welt({ tag: 0, stunde: 12 }); setze(T, 20); gib(T, 500); an(T, I); T.L.iss(); an(T, APO); const r = T.L.kaufe_verband(); an(T, KH); const r2 = T.L.behandeln(); if (!r.ok || !r2.ok || T.L.leben !== 100) f.push('satt sperrt Verband oder Behandlung'); }
  let n = 0; for (const X of LD0.essen) { const T = welt({ tag: 1, stunde: 13 }); setze(T, 50); gib(T, 100); an(T, X); const r = T.L.iss(); if (r && r.ok && topf(T, 'kasse:' + X.id) === SOLL.essen_pf) n++; else f.push('Imbiss ' + X.id + ': ' + JSON.stringify(r)); }
  if (n !== LD0.essen.length || n < 20) f.push(n + ' von ' + LD0.essen.length + ' Imbissen');
  pruef(PRUEF[8], f, SOLL.essen_pf / 100 + ' DM in die Kasse, +' + SOLL.essen_plus + ', satt ' + SOLL.satt_s / 3600 + ' Spielstunden beidseitig, täglich 10–22 Uhr beidseitig, 8 m, ' + n + ' Imbisse');
});

// ---------- L10 Zustände, Gleichlauf, Langlauf ----------
versuch(9, () => {
  const f = [];
  // (a) geschützt: in Gewahrsam, drinnen, als Fahrgast – kein Schaden, kein Heilen
  for (const g of ['gewahrsam', 'drin', 'fahrgast']) {
    const T = welt(); setze(T, 40); gib(T, 500); an(T, KH); T.schutz = g;
    for (const [n, q] of [['schaden', T.L.schaden(100, 'schuss')], ['sturz', T.L.sturz(50)], ['angefahren', T.L.angefahren(30)], ['behandeln', T.L.behandeln()], ['verband', (an(T, APO), T.L.kaufe_verband())], ['essen', (an(T, IMB), T.L.iss())]])
      if (!q || q.ok !== false || q.grund !== g) f.push(g + ': ' + n + ' → ' + JSON.stringify(q));
    if (T.L.leben !== 40 || T.L.krankenhaus) f.push(g + ': Leben ' + T.L.leben);
    T.schutz = null; const q = T.L.schaden(5, 'schlag'); if (!q.ok) f.push(g + ': danach kein Schaden möglich');
  }
  // im Auto: Schaden ja, Heilen nein (L7–L9)
  { const T = welt(); T.auto = true; const q = T.L.schaden(30, 'schuss'); if (!q.ok || T.L.leben !== 70) f.push('im Auto kein Schaden'); }
  // (b) die Verknüpfung der Probe liest Gewahrsam, drinnen und Fahrgast von den echten Kernen
  { const G = gesamtwelt({ saat: 23 });
    G.Q.gewahrsam = { seit: 0, stufe: 1, kaution: 1, frei_t: Infinity, ort: { x: 0, y: 0 }, eingezogen: {} }; let q = G.L.schaden(100, 'schuss'); if (q.ok || q.grund !== 'gewahrsam' || G.L.leben !== 100) f.push('Verknüpfung: Schaden in Gewahrsam ' + JSON.stringify(q)); G.Q.gewahrsam = null;
    G.Q.drin = { art: 'unterschlupf', id: 'S1', x: 0, y: 0, verbrannt: false }; q = G.L.schaden(100, 'schuss'); if (q.ok || q.grund !== 'drin' || G.L.leben !== 100) f.push('Verknüpfung: Schaden drinnen ' + JSON.stringify(q)); G.Q.drin = null;
    q = G.L.schaden(10, 'schuss'); if (!q.ok || G.L.leben !== 90) f.push('Verknüpfung: draußen kein Schaden');
    const X = LM.verknuepfe({ W: new K3.Welt({}), G: null, P: null, Q: null, MB: { fahrt: { bus: {} } }, daten: neueLD() }); q = X.schaden(100, 'schuss'); if (q.ok || q.grund !== 'fahrgast') f.push('Verknüpfung: Schaden als Fahrgast im Bus ' + JSON.stringify(q));
    const Y = LM.verknuepfe({ W: new K3.Welt({}), TX: { fahrt: { taxi: {} } }, daten: neueLD() }); q = Y.schaden(100, 'schuss'); if (q.ok || q.grund !== 'fahrgast') f.push('Verknüpfung: Schaden als Fahrgast im Taxi ' + JSON.stringify(q));
    const Z = LM.verknuepfe({ W: new K3.Welt({}), MT: { fahrt: { bus: {} } }, daten: neueLD() }); q = Z.schaden(100, 'schuss'); if (q.ok || q.grund !== 'fahrgast') f.push('Verknüpfung: Schaden als Fahrgast in der Bahn ' + JSON.stringify(q));
    // Pleite kommt von Betriebe (Stand des Ladens), im Auto vom Rückruf der Seite
    { const Be = { S: new Map([[APO.id, { stand: 'leer' }]]) }, W2 = new K3.Welt({ uhr: { start: 12 * 3600 } }), G2 = new GM.Geld({ orte: JSON.parse(JSON.stringify(GO)) }); W2.melde_an('geld', 'folgen', G2); G2.verbinde(W2);
      let auto = false; const V = LM.verknuepfe({ W: W2, G: G2, Be, daten: neueLD(), im_auto: () => auto }); V.schaden(50, 'schlag'); W2.spieler.x = APO.x; W2.spieler.y = APO.y;
      q = V.kaufe_verband(); if (q.ok || q.grund !== 'kein_offener_laden') f.push('Verknüpfung: Verband im Laden mit Stand „leer“ (Pleite, betriebe.js) ' + JSON.stringify(q));
      Be.S.get(APO.id).stand = 'offen'; auto = true; q = V.kaufe_verband(); if (q.ok || q.grund !== 'im_auto') f.push('Verknüpfung: Verband im Auto ' + JSON.stringify(q));
      auto = false; q = V.kaufe_verband(); if (!q.ok || V.leben !== 75) f.push('Verknüpfung: Verband im offenen Laden ' + JSON.stringify(q)); }
    if (G.W.systeme.filter(s => s.name === 'leben').length !== 1 || G.W.systeme.find(s => s.name === 'leben').stufe !== 'folgen') f.push('Verknüpfung: nicht als „leben“ in Stufe folgen angemeldet'); }
  // (c) Gleichlauf: gleiche Folge → gleiche Prüfsumme; ein Punkt Leben mehr → andere Prüfsumme
  const folge = (extra) => { const T = welt({ saat: 9, tag: 0, stunde: 11 }); gib(T, 400); T.L.schaden(30, 'schlag'); runden(T, 50); an(T, IMB); T.L.iss(); runden(T, 50); T.L.sturz(12); runden(T, 40); T.L.schaden(extra ? 2 : 1, 'stich'); an(T, APO); T.L.kaufe_verband(); runden(T, 30);
    const mitte = T.W.pruefsumme(); T.L.schaden(100, 'schuss'); runden(T, 100); return [mitte, T.W.pruefsumme()]; };
  const [m1, s1] = folge(false), [m2, s2] = folge(false), [m3] = folge(true);
  if (s1 !== s2 || m1 !== m2) f.push('Prüfsumme ' + m1 + '/' + s1 + ' ≠ ' + m2 + '/' + s2); if (m1 === m3) f.push('Prüfsumme merkt einen Punkt Leben nicht'); if (m1 === s1) f.push('Prüfsumme merkt den Tod nicht');
  // jeder Teil des Zustands zählt für den Gleichlauf (zustand() des Kerns): Liegen, satt, Zeit im Krankenhaus, Zähler – je zwei Welten, die sich nur darin unterscheiden
  { const zs = T => T.L.zustand().join(',');
    const A = welt(), B = welt(); A.L.sturz(15); B.L.schaden(soll_sturz(15), 'sturz'); if (A.L.leben !== B.L.leben || A.L.tempo_faktor() === B.L.tempo_faktor()) f.push('Zustand Liegen: Fall leer'); if (zs(A) === zs(B)) f.push('Zustand merkt das Liegen nicht');
    const C = welt({ tag: 0, stunde: 11 }), E = welt({ tag: 0, stunde: 11 }); for (const T of [C, E]) { setze(T, 50); gib(T, 50); an(T, IMB); } C.L.iss(); runden(C, 100); runden(E, 100); E.L.iss(); if (C.L.leben !== E.L.leben || C.L.satt_bis === E.L.satt_bis) f.push('Zustand satt: Fall leer'); if (zs(C) === zs(E)) f.push('Zustand merkt die Zeit des Essens nicht');
    const H = welt(), I = welt(); H.L.schaden(100, 'schuss'); runden(H, 100); runden(I, 100); I.L.schaden(100, 'schuss'); if (!H.L.krankenhaus || !I.L.krankenhaus) f.push('Zustand Krankenhaus: Fall leer'); if (zs(H) === zs(I)) f.push('Zustand merkt die Zeit der Entlassung nicht');
    // Zähler der Tode und Entlassungen: zwei Welten, die sich NUR darin unterscheiden (gleiches Leben, gleich viele Treffer) – sonst zeigt schon der Zähler der Treffer den Unterschied (F72, Lauf 2)
    const J = welt(), N = welt(); J.L.schaden(100, 'schuss'); J.W.uhr.t = J.L.krankenhaus ? J.L.krankenhaus.bis : 0; runden(J, 2); J.L.schaden(2, 'schlag'); N.L.schaden(1, 'schlag'); N.L.schaden(1, 'schlag'); runden(N, 2);
    if (J.L.leben !== N.L.leben || J.L.krankenhaus || N.L.krankenhaus || J.L.z.schaden !== N.L.z.schaden || J.L.z.tode !== 1 || J.L.z.entlassen !== 1 || N.L.z.tode !== 0) f.push('Zustand Zähler: Fall leer'); if (zs(J) === zs(N)) f.push('Zustand merkt einen Tod nicht'); }
  // (d) Polizei I und II laufen mit und ohne Leben gleich (Leben würfelt nicht und greift ohne Tod nichts an)
  const pl = (ohne) => { const G = gesamtwelt({ saat: 31, ohneLeben: ohne }); for (const u of G.P.einheiten) u.zustand = 'streife'; const Tt = G.P.tat({ nr: 'gl-1', art: 'raub_passant', x: G.W.spieler.x, y: G.W.spieler.y, daten: {} }); G.P.meldung(Tt, 'zeuge', true, -1);
    if (!ohne) G.L.schaden(20, 'schlag'); const z = []; for (let i = 0; i < 900; i++) { G.W.schritt(); if (i % 30 === 0) z.push(G.P.zustand().join(',') + ';' + G.Q.zustand().join(',')); } return { z: z.join('|'), st: G.P.z.fahndungen }; };
  const pa = pl(false), pb = pl(true); if (!pa.st) f.push('Gleichlauf Polizei: Fall leer (keine Fahndung)'); if (pa.z !== pb.z) f.push('Polizei I/II mit Leben anders als ohne');
  // (e) Langlauf 30 Spieltage: Zufallsfolge aus Schaden, Wegen und Heilen; eigene Buchführung des Tests gegen den Geld-Kern
  const LL = { tage: 30, schritt_s: 600 };
  { const T = welt({ saat: 3, tag: 0, stunde: 8 }), Z = new K3.Zufall(4711); let soll_bar = bar(T).alle, tode = 0, entl = 0, heil = { krankenhaus: 0, verband: 0, essen: 0 }, nein = 0, schaden_im_kh = 0, vmax = 0;
    T.W.ereignisse.hoere(e => { if (e.art === 'spieler_tot') tode++; if (e.art === 'spieler_entlassen') entl++; });
    const orte = [KH, ...LD0.apotheken, ...LD0.essen, { x: 50, y: 50 }, { x: 900, y: 900 }];
    const N = LL.tage * 86400 / LL.schritt_s;
    for (let i = 0; i < N; i++) {
      runden(T, LL.schritt_s);
      const L = T.L, drin = !!L.krankenhaus, vor = L.leben;
      if (Z.zahl() < 0.25) { const b = pf(Z.ganz(150) + 1); if (T.G.schoepfe('sp:bar', b, Z.zahl() < 0.5 ? 's' : 'w', 'entwickler')) soll_bar += b; }
      // Szene so, dass jede Regel wirkt: meist steht der Spieler dort, wo die gewählte Handlung hingehört, sonst irgendwo (dann wird sie abgelehnt)
      const w = Z.zahl(), passend = Z.zahl() < 0.7; let r;
      an(T, passend && w >= 0.42 ? (w < 0.55 ? KH : w < 0.75 ? Z.wahl(LD0.apotheken) : Z.wahl(LD0.essen)) : Z.wahl(orte));
      T.auto = Z.zahl() < 0.05; T.schutz = Z.zahl() < 0.05 ? Z.wahl(['gewahrsam', 'drin', 'fahrgast']) : null;
      if (w < 0.30) { r = L.schaden(Z.ganz(45) + 1, Z.wahl(['schlag', 'schuss', 'stich'])); } else if (w < 0.36) r = L.sturz(Z.zwischen(0, 30)); else if (w < 0.42) r = L.angefahren(Z.zwischen(0, 16));
      else if (w < 0.55) { r = L.behandeln(); if (r.ok) { soll_bar -= SOLL.behandlung_pf; heil.krankenhaus++; } } else if (w < 0.75) { r = L.kaufe_verband(); if (r.ok) { soll_bar -= SOLL.verband_pf; heil.verband++; } }
      else { r = L.iss(); if (r.ok) { soll_bar -= SOLL.essen_pf; heil.essen++; } }
      if (r && !r.ok) nein++;
      if (drin && r && r.ok) schaden_im_kh++;
      if (r && r.tot) soll_bar = 0;
      if (!Number.isInteger(L.leben) || L.leben < 0 || L.leben > SOLL.leben_max) { f.push('Langlauf Runde ' + i + ': Leben ' + L.leben); break; }
      if (!!L.krankenhaus !== (L.leben === 0)) { f.push('Langlauf Runde ' + i + ': Leben ' + L.leben + ', Krankenhaus ' + !!L.krankenhaus); break; }
      if (bar(T).alle !== soll_bar) { f.push('Langlauf Runde ' + i + ': Bargeld ' + bar(T).alle + ' statt ' + soll_bar + ' (vorher Leben ' + vor + ', ' + JSON.stringify(r) + ')'); break; }
      if (i % 50 === 0 && (geldok(T).length || Object.values(L.pruefe()).some(v => v !== 0))) { f.push('Langlauf Runde ' + i + ': ' + geldok(T) + ' ' + JSON.stringify(L.pruefe())); break; }
      vmax = Math.max(vmax, T.W.ereignisse.verworfen);
    }
    runden(T, 2);
    if (T.L.z.tode !== tode || T.L.z.entlassen !== entl) f.push('Langlauf: Zähler ' + T.L.z.tode + '/' + T.L.z.entlassen + ' ≠ Ereignisse ' + tode + '/' + entl);
    if (tode - entl !== (T.L.krankenhaus ? 1 : 0)) f.push('Langlauf: ' + tode + ' Tode, ' + entl + ' Entlassungen, im Krankenhaus ' + !!T.L.krankenhaus);
    if (tode < 5 || heil.krankenhaus < 5 || heil.verband < 5 || heil.essen < 5 || nein < 20) f.push('Langlauf leer: ' + tode + ' Tode, Heilen ' + JSON.stringify(heil) + ', abgelehnt ' + nein);
    if (schaden_im_kh) f.push('Langlauf: ' + schaden_im_kh + ' Handlungen im Krankenhaus angenommen');
    if (vmax) f.push('Langlauf: ' + vmax + ' Ereignisse verworfen');
    if (geldok(T).length) f.push('Langlauf Geld: ' + geldok(T));
    MESS.push('Langlauf ' + LL.tage + ' Spieltage: ' + tode + ' Tode, ' + entl + ' Entlassungen, Behandlungen ' + heil.krankenhaus + ', Verbände ' + heil.verband + ', Mahlzeiten ' + heil.essen + ', abgelehnt ' + nein + ', Geld aus dem Nichts 0'); }
  // (f) Messgrößen für die Feinabstimmung (am Kern gemessen)
  { for (const [n, b] of Object.entries(SOLL.mess)) { const T = welt(); let k = 0; while (T.L.leben > 0 && k < 200) { T.L.schaden(b, 'schlag'); k++; } if (k !== Math.ceil(100 / b)) f.push(n + ': ' + k + ' Treffer bis zum Tod'); MESS.push(n + ': ' + k + ' Treffer bis zum Tod'); }
    const T = welt({ tag: 0, stunde: 12 }); setze(T, 10); gib(T, 500); an(T, APO); let v = 0; while (T.L.leben < 100 && v < 20) { if (!T.L.kaufe_verband().ok) break; v++; }
    const T2 = welt({ tag: 0, stunde: 12 }); setze(T2, 10); gib(T2, 500); an(T2, IMB); let m = 0, tl = 0, k = 0; const t0 = T2.W.uhr.t;
    // der Imbiss schließt um 22 Uhr: nach der letzten Mahlzeit des Tages geht es am nächsten Morgen weiter (in 10-Minuten-Schritten gewartet)
    while (T2.L.leben < 100 && k++ < 2000) { const q = T2.L.iss(); if (q.ok) { m++; tl = T2.W.uhr.t; T2.W.uhr.t += SOLL.satt_s; } else if (q.grund === 'kein_offener_laden') T2.W.uhr.t += 600; else break; }
    if (v !== Math.ceil(90 / SOLL.verband_plus) || m !== Math.ceil(90 / SOLL.essen_plus)) f.push('von 10 auf 100: ' + v + ' Verbände, ' + m + ' Mahlzeiten');
    const wo = (5 * (SOLL.apotheke_auf.werktag[1] - SOLL.apotheke_auf.werktag[0]) + SOLL.apotheke_auf.samstag[1] - SOLL.apotheke_auf.samstag[0]) / (7 * 1440);
    const dmin = Math.round(Math.min(...LD0.apotheken.map(a => Math.hypot(a.x - KH.x, a.y - KH.y))));
    MESS.push('von Leben 10 auf 100: Krankenhaus ' + SOLL.behandlung_pf / 100 + ' DM sofort · ' + v + ' Verbände ' + v * SOLL.verband_pf / 100 + ' DM · ' + m + ' Mahlzeiten ' + m * SOLL.essen_pf / 100 + ' DM in ' + ((tl - t0) / 3600) + ' Spielstunden (Imbiss nachts zu)');
    MESS.push('Apotheken offen ' + Math.round(wo * 100) + ' % der Woche, Imbisse ' + Math.round((SOLL.essen_auf[1] - SOLL.essen_auf[0]) / 1440 * 100) + ' %; nächste Apotheke zum Krankenhaus ' + dmin + ' m'); }
  // (g) unberührt, Daten frisch, Probelauf
  for (const d of SOLL.unberuehrt) { let alt = null; try { alt = cp.execSync('git show ' + SOLL.sha1_von + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch (e) { f.push('Vergleichsstand ' + SOLL.sha1_von + ' fehlt im Klon (F78): ' + d); continue; } if (fs.readFileSync(path.join(ROOT, d), 'utf8') !== alt) f.push(d + ' geändert'); }
  // Paket C4 (29.11.2026): npc.js, polizei.js und npc2.js tragen je einen Block AUSBAU-C (Taten aus dem Kampf) – ohne ihn müssen sie dem Stand oben gleichen
  for (const d of ['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/npc2.js', 'src/k3/polizei2.js']) { const i = f.indexOf(d + ' geändert');   // polizei2.js: Paket C8 (Lauf 6, 29.11.)
  if (i >= 0 && fs.readFileSync(path.join(ROOT, d), 'utf8').replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, '') === cp.execSync('git show ' + SOLL.sha1_von + ':' + d, { cwd: ROOT }).toString()) f.splice(i, 1); }
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  if (!MUT) { const tmp = path.join(os.tmpdir(), 'leben-daten-frisch.json'); cp.execSync('python3 tools/karte3/leben_daten.py ' + tmp, { cwd: ROOT, stdio: 'ignore' }); if (fs.readFileSync(tmp, 'utf8') !== fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8')) f.push('leben-daten.json nicht frisch'); }
  let p = null; if (LM.probelauf) { p = [LM.probelauf(K3, GM, neueLD(), JSON.parse(JSON.stringify(GO))), LM.probelauf(K3, GM, neueLD(), JSON.parse(JSON.stringify(GO)))];
    if (JSON.stringify(p[0]) !== JSON.stringify(p[1])) f.push('Probelauf nicht gleich'); if (p[0].tode !== 1 || p[0].entlassen !== 1 || p[0].geheilt !== 3 || p[0].leben !== SOLL.leben_max || p[0].waffen !== 0 || p[0].bar !== 0 || p[0].x !== KH.x) f.push('Probelauf: ' + JSON.stringify(p[0]));
    if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/leben-probelauf.json'), JSON.stringify(p[0]) + '\n'); } else f.push('kein Probelauf');
  pruef(PRUEF[9], f, 'geschützt in Gewahrsam, drinnen, als Fahrgast (auch über die Verknüpfung der Probe); Prüfsumme ' + s1 + ' zweimal; Polizei I/II mit und ohne Leben gleich; Langlauf ' + LL.tage + ' Spieltage; ' + SOLL.unberuehrt.length + ' Dateien wie ' + SOLL.sha1_von + '; Probelauf ' + (p ? p[0].summe : '–'));
});

// ---------- L11 Befunde des zweiten Prüfers (Lauf 2, 27.11.2026): je grüner Fehlervariante ein Fall ----------
versuch(10, () => {
  const f = []; let n = 0;
  const eig = (o = {}) => { const d = neueLD(); d.krankenhaus.x = 1000; d.krankenhaus.y = 1000; if (o.apotheken) d.apotheken = o.apotheken; if (o.essen) d.essen = o.essen; return d; };
  const AUF = () => JSON.parse(JSON.stringify(APO.auf));
  // (a) Liegen endet mit dem Tod, und ein tödlicher Sturz legt niemanden hin: nach der Entlassung geht die Figur sofort
  for (const [nm, tu] of [['Tod im Liegen', T => { T.L.sturz(12); if (T.L.tempo_faktor() !== 0) f.push('Tod im Liegen: Fall leer (liegt nicht)'); T.L.schaden(100, 'schuss'); }], ['tödlicher Sturz', T => { T.L.sturz(50); }]]) {
    const T = welt(); tu(T); n++; if (!T.L.krankenhaus) { f.push(nm + ': Fall leer (nicht tot)'); continue; }
    T.W.uhr.t = T.L.krankenhaus.bis; runden(T, 2);
    if (T.L.krankenhaus || T.L.tempo_faktor() !== 1) f.push(nm + ': nach der Entlassung Tempo ' + T.L.tempo_faktor());
  }
  // (b) Daten der Ereignisse; Tempo des Spielers beim Tod; im Krankenhaus bleibt der Spieler am Krankenhaus-Punkt; Entlassung dort, mit der Zeit des Todes
  { const T = welt({ stunde: 9 }); an(T, { x: 300, y: 400 }); T.L.sturz(7); runden(T, 2); T.L.angefahren(50 / 3.6); runden(T, 2); n++;
    const v = evs(T, 'spieler_verletzt'); if (v.length !== 2 || v[0].d.hoehe !== 7 || v[1].d.kmh !== 50) f.push('Ereignisdaten Sturz/angefahren: ' + JSON.stringify(v.map(e => e.d)));
    T.W.spieler.tempo = 5; const t1 = T.W.uhr.t, q = T.L.schaden(100, 'schuss'); if (!q.tot || T.W.spieler.tempo !== 0) f.push('Tempo des Spielers gleich nach dem Tod: ' + T.W.spieler.tempo); runden(T, 2);
    const tot = evs(T, 'spieler_tot'); if (tot.length !== 1 || tot[0].d.bis !== t1 + SOLL.krankenhaus_s || tot[0].x !== 300 || tot[0].y !== 400) f.push('Ereignis Tod: ' + JSON.stringify(tot));
    if (evs(T, 'spieler_verletzt').length !== 2) f.push('der tödliche Treffer meldet auch „verletzt“ (' + evs(T, 'spieler_verletzt').length + ')');
    an(T, { x: 500, y: 500 }); T.W.spieler.tempo = 3; runden(T, 1); if (T.W.spieler.x !== KH.x || T.W.spieler.y !== KH.y || T.W.spieler.tempo !== 0) f.push('im Krankenhaus versetzt: Spieler bei ' + T.W.spieler.x + '/' + T.W.spieler.y);
    an(T, { x: 500, y: 500 }); T.W.uhr.t = T.L.krankenhaus ? T.L.krankenhaus.bis : 0; runden(T, 2);
    const en = evs(T, 'spieler_entlassen'); if (en.length !== 1 || en[0].d.seit !== t1 || en[0].x !== KH.x || en[0].y !== KH.y || T.W.spieler.x !== KH.x || T.W.spieler.y !== KH.y) f.push('Entlassung versetzt: ' + JSON.stringify(en) + ' Spieler ' + T.W.spieler.x + '/' + T.W.spieler.y); }
  // (c) genau 8 m zählt noch (Orte auf ganzen Metern, damit die Rechnung genau 8 ergibt)
  { const A = [{ id: 'A1', art: 'apotheke', x: 2000, y: 2000, auf: AUF() }], T = welt({ daten: eig({ apotheken: A }) }); setze(T, 40); gib(T, 500); n++;
    an(T, { x: 1000, y: 1008 }); let r = T.L.behandeln(); if (!r.ok) f.push('Behandlung bei genau 8 m: ' + JSON.stringify(r));
    setze(T, 40); an(T, { x: 2008, y: 2000 }); r = T.L.kaufe_verband(); if (!r.ok) f.push('Verband bei genau 8 m: ' + JSON.stringify(r)); }
  // (d) die Rückgabe nennt, was wirklich dazukam
  { const T = welt({ stunde: 12 }); gib(T, 500); setze(T, 46); an(T, KH); let r = T.L.behandeln(); if (!r.ok || r.um !== 54) f.push('Behandlung von 46: um ' + r.um); n++;
    setze(T, 90); an(T, APO); r = T.L.kaufe_verband(); if (!r.ok || r.um !== 10) f.push('Verband bei 90: um ' + r.um);
    setze(T, 95); an(T, IMB); r = T.L.iss(); if (!r.ok || r.um !== 5) f.push('Essen bei 95: um ' + r.um); }
  // (e) ein abgelehnter Kauf ändert nichts (keine Kasse, nicht satt); Schwarzgeld zahlt Verband und Essen; die Kasse gehört dem Laden
  { const T = welt({ stunde: 12 }); setze(T, 50); leer(T); an(T, APO); n++;
    if (T.G.stand('kasse:' + APO.id) || T.G.stand('kasse:' + IMB.id) || bar(T).alle !== 0) f.push('Kauf ohne Geld: Fall leer (Kasse gibt es schon oder Geld da)');
    let r = T.L.kaufe_verband(); if (r.ok || r.grund !== 'zu_wenig' || T.G.stand('kasse:' + APO.id)) f.push('abgelehnter Verband: ' + JSON.stringify(r) + ', Kasse angelegt ' + !!T.G.stand('kasse:' + APO.id));
    an(T, IMB); r = T.L.iss(); if (r.ok || r.grund !== 'zu_wenig' || T.G.stand('kasse:' + IMB.id) || T.L.satt_bis !== 0) f.push('abgelehntes Essen: ' + JSON.stringify(r) + ', Kasse ' + !!T.G.stand('kasse:' + IMB.id) + ', satt ' + T.L.satt_bis);
    gib(T, 20, 'w'); r = T.L.iss(); if (!r.ok || bar(T).w !== 1500) f.push('Essen mit Schwarzgeld nach der Ablehnung: ' + JSON.stringify(r));
    let k = T.G.stand('kasse:' + IMB.id); if (!k || k.art !== 'kasse' || k.besitzer !== IMB.id || k.w !== SOLL.essen_pf) f.push('Kasse des Imbisses: ' + JSON.stringify(k));
    an(T, APO); r = T.L.kaufe_verband(); if (!r.ok || bar(T).w !== 300) f.push('Verband mit Schwarzgeld: ' + JSON.stringify(r));
    k = T.G.stand('kasse:' + APO.id); if (!k || k.art !== 'kasse' || k.besitzer !== APO.id || k.w !== SOLL.verband_pf) f.push('Kasse der Apotheke: ' + JSON.stringify(k));
    if (geldok(T).length) f.push('Geld: ' + geldok(T)); }
  // (f) Öffnungszeiten auf die Sekunde (nicht auf die Minute gerundet)
  for (const [h, m, s_, auf] of [[6, 59, 30, false], [7, 0, 0, true], [18, 29, 30, true], [18, 30, 0, false]]) {
    const T = welt(); setze(T, 50); gib(T, 50); an(T, APO); T.W.uhr.t = h * 3600 + m * 60 + s_; const r = T.L.kaufe_verband(); n++;
    if (r.ok !== auf) f.push('Apotheke um ' + h + ':' + m + ':' + s_ + ': ' + JSON.stringify(r)); }
  // (g) eine Wahrheit für Öffnungszeiten: die eigene Regel = die der Wirtschaft (alle Läden der Daten, dazu ein Laden über Mitternacht und einer ohne Zeiten), eine Woche in 7-Minuten-Schritten
  { const W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), wo = W3.Wirtschaft.prototype.offen, T = welt(); let ab = 0, auf_n = 0, nacht = 0; n++;
    const zeiten = [...LD0.apotheken, ...LD0.essen].map(l => l.auf).concat([{ werktag: [1200, 1560], samstag: [1200, 1680], sonntag: null }, null]);
    for (const auf of zeiten) for (let t = 0; t < 7 * 86400; t += 420) { T.W.uhr.t = t; const a = T.L.offen(auf), b = wo.call(null, { auf }, Math.floor(t / 86400), Math.floor((t % 86400) / 60)); if (a !== b) ab++; if (a) auf_n++; if (a && auf && auf.werktag && auf.werktag[1] > 1440 && (t % 86400) < 7200) nacht++; }
    if (ab) f.push('Öffnungszeiten: ' + ab + ' Abweichungen von wirtschaft.js'); if (!auf_n || !nacht) f.push('Öffnungszeiten: Fall leer (offen ' + auf_n + ', nach Mitternacht ' + nacht + ')');
    // ohne Zeiten ist ein Laden zu
    const T2 = welt({ daten: eig({ apotheken: [{ id: 'A1', art: 'apotheke', x: 2000, y: 2000, auf: null }] }) }); setze(T2, 50); gib(T2, 50); an(T2, { x: 2000, y: 2000 }); const r = T2.L.kaufe_verband(); if (r.ok || r.grund !== 'kein_offener_laden') f.push('Laden ohne Zeiten verkauft: ' + JSON.stringify(r));
    // ist der Kern der Wirtschaft übergeben, entscheidet er (mit den Zeiten des Ladens, Tag und Minute)
    for (const [antw, tag, soll] of [[false, 0, false], [true, 6, true]]) { let sah = null; const W2 = new K3.Welt({ uhr: { start: tag * 86400 + 12 * 3600 + 30 } }), G2 = new GM.Geld({ orte: JSON.parse(JSON.stringify(GO)) }); W2.melde_an('geld', 'folgen', G2); G2.verbinde(W2);
      const V = LM.verknuepfe({ W: W2, G: G2, Wi: { offen: (L, tg, mi) => { sah = [JSON.stringify(L.auf), tg, mi]; return antw; } }, daten: neueLD() }); V.schaden(50, 'schlag'); G2.schoepfe('sp:bar', 5000, 's', 'entwickler'); W2.spieler.x = APO.x; W2.spieler.y = APO.y;
      const q = V.kaufe_verband(); if (q.ok !== soll || !sah || sah[0] !== JSON.stringify(APO.auf) || sah[1] !== tag || sah[2] !== 720) f.push('Öffnung über die Wirtschaft (Antwort ' + antw + ', Tag ' + tag + '): ' + JSON.stringify(q) + ' gesehen ' + JSON.stringify(sah)); } }
  // (h) zwei Läden in 8 m: der nähere; bei gleichem Abstand die kleinere Kennung – in beiden Reihenfolgen der Liste
  { const L_ = (id, x, y) => ({ id, art: 'apotheke', x, y, auf: AUF() }); n++;
    for (const [nm, liste, soll] of [['näher, hinten in der Liste', [L_('B1', 2000, 2005), L_('B2', 2000, 2003)], 'B2'], ['näher, vorn', [L_('B2', 2000, 2003), L_('B1', 2000, 2005)], 'B2'], ['gleich weit, größere zuerst', [L_('B2', 2003, 2000), L_('B1', 1997, 2000)], 'B1'], ['gleich weit, kleinere zuerst', [L_('B1', 1997, 2000), L_('B2', 2003, 2000)], 'B1']]) {
      const T = welt({ daten: eig({ apotheken: liste }), stunde: 12 }); setze(T, 50); gib(T, 50); an(T, { x: 2000, y: 2000 }); const r = T.L.kaufe_verband(); if (!r.ok || r.laden !== soll) f.push('zwei Läden (' + nm + '): ' + JSON.stringify(r) + ' statt ' + soll); } }
  // (i) Zähler: Treffer und Ablehnungen
  { const A = welt(), B = welt(); A.L.schaden(2, 'schlag'); B.L.schaden(1, 'schlag'); B.L.schaden(1, 'schlag'); n++;
    if (A.L.leben !== B.L.leben) f.push('Zähler Treffer: Fall leer'); if (A.L.z.schaden !== 1 || B.L.z.schaden !== 2) f.push('Zähler Treffer: ' + A.L.z.schaden + ' / ' + B.L.z.schaden); if (A.L.zustand().join() === B.L.zustand().join()) f.push('Zustand merkt die Zahl der Treffer nicht');
    const C = welt(); C.L.schaden(0, 'schlag'); C.L.schaden(5, 'unsinn'); C.L.behandeln(); if (C.L.z.abgewiesen !== 3) f.push('Zähler Ablehnungen: ' + C.L.z.abgewiesen + ' statt 3'); }
  // (j) Verknüpfung: ein Laden, den Betriebe nicht kennt, verkauft; der Stand „leer“ (so heißt die Pleite in betriebe.js) nicht; Regeln des Aufrufers gelten
  { const mk = (Be, regeln) => { const W2 = new K3.Welt({ uhr: { start: 12 * 3600 } }), G2 = new GM.Geld({ orte: JSON.parse(JSON.stringify(GO)) }); W2.melde_an('geld', 'folgen', G2); G2.verbinde(W2); const V = LM.verknuepfe({ W: W2, G: G2, Be, daten: neueLD(), regeln }); V.schaden(50, 'schlag'); G2.schoepfe('sp:bar', 5000, 's', 'entwickler'); W2.spieler.x = APO.x; W2.spieler.y = APO.y; return V; }; n++;
    const BST = require(path.join(ROOT, 'src/k3/betriebe.js')), bq = fs.readFileSync(path.join(ROOT, 'src/k3/betriebe.js'), 'utf8'); if (!/stand: 'offen'|stand = 'offen'|stand === 'offen'/.test(bq) || !/'leer'/.test(bq) || !BST) f.push('betriebe.js kennt die Stände „offen“ und „leer“ nicht mehr (F58)');
    let q = mk({ S: new Map() }).kaufe_verband(); if (!q.ok) f.push('Laden ohne Eintrag bei Betriebe verkauft nicht: ' + JSON.stringify(q));
    q = mk({ S: new Map([[APO.id, { stand: 'leer' }]]) }).kaufe_verband(); if (q.ok || q.grund !== 'kein_offener_laden') f.push('Laden mit Stand „leer“ verkauft: ' + JSON.stringify(q));
    const V = mk(null, { verband_plus: 30 }); q = V.kaufe_verband(); if (!q.ok || V.leben !== 80) f.push('Regeln über die Verknüpfung: Leben ' + V.leben + ' statt 80');
    const T = welt({ regeln: { essen_plus: 12 }, stunde: 12 }); setze(T, 50); gib(T, 50); an(T, IMB); T.L.iss(); if (T.L.leben !== 62) f.push('Regeln des Aufrufers: Leben ' + T.L.leben + ' statt 62'); }
  // (k) satt auf die Sekunde: gegessen um 12:00:30 → satt bis 14:00:30
  { const T = welt({ stunde: 12 }); T.W.uhr.t += 30; const t0 = T.W.uhr.t; setze(T, 50); gib(T, 50); an(T, IMB); const r = T.L.iss(); n++;
    if (!r.ok || r.satt_bis !== t0 + SOLL.satt_s) f.push('satt bis ' + (r && r.satt_bis) + ' statt ' + (t0 + SOLL.satt_s));
    T.W.uhr.t = t0 + SOLL.satt_s - 1; let q = T.L.iss(); if (q.ok || q.grund !== 'satt') f.push('eine Sekunde vor satt-Ende: ' + JSON.stringify(q)); T.W.uhr.t = t0 + SOLL.satt_s; q = T.L.iss(); if (!q.ok) f.push('am satt-Ende: ' + JSON.stringify(q)); }
  // (l) angefahren mit krummem Tempo: erst rechnen, dann runden
  for (const kmh of [40.4, 44.6, 12.3]) { const T = welt(), r = T.L.angefahren(kmh / 3.6), s = soll_auto(kmh); n++; if (!r.ok || r.schaden !== s) f.push('angefahren mit ' + kmh + ' km/h: ' + (r && r.schaden) + ' statt ' + s); }
  // (m) im Liegen kein Heilen (Regel Lauf 2); nach dem Aufstehen wieder
  { const T = welt({ stunde: 12 }); gib(T, 500); setze(T, 60); T.L.sturz(12); n++; if (T.L.tempo_faktor() !== 0) f.push('Heilen im Liegen: Fall leer');
    for (const [nm, o, fn] of [['Behandlung', KH, () => T.L.behandeln()], ['Verband', APO, () => T.L.kaufe_verband()], ['Essen', IMB, () => T.L.iss()]]) { an(T, o); const q = fn(); if (q.ok || q.grund !== 'liegt') f.push(nm + ' im Liegen: ' + JSON.stringify(q)); }
    runden(T, Math.round(SOLL.liegen_echt * SOLL.runden_je_s) + 1); an(T, APO); const q = T.L.kaufe_verband(); if (!q.ok) f.push('Verband nach dem Aufstehen: ' + JSON.stringify(q)); }
  // (n) ohne Krankenhaus in den Daten startet der Kern nicht (statt beim Tod halb zu buchen)
  for (const d of [undefined, { krankenhaus: null, apotheken: [], essen: [] }, { krankenhaus: { x: 'a', y: 3 }, apotheken: [], essen: [] }]) { let wirft = false; n++; try { new LM.Leben({ daten: d }); } catch (e) { wirft = /Krankenhaus/.test(String(e.message)); } if (!wirft) f.push('Kern startet ohne Krankenhaus: ' + JSON.stringify(d)); }
  // (o) Uhr zurückgestellt: die Fristen wandern mit (Krankenhaus 6 Spielstunden, satt 2) – beidseitig
  { const T = welt({ stunde: 20 }); T.L.schaden(100, 'schuss'); runden(T, 2); uhr(T, 0, 8); runden(T, 1); n++;
    const rest = T.L.krankenhaus ? T.L.krankenhaus.bis - T.W.uhr.t : -1; if (rest < SOLL.krankenhaus_s - 120 || rest > SOLL.krankenhaus_s) f.push('Uhr zurück im Krankenhaus: Rest ' + rest + ' s statt rund ' + SOLL.krankenhaus_s);
    T.W.uhr.t += SOLL.krankenhaus_s - 200; runden(T, 1); if (!T.L.krankenhaus) f.push('Uhr zurück: zu früh entlassen'); T.W.uhr.t += 300; runden(T, 1); if (T.L.krankenhaus) f.push('Uhr zurück: nicht entlassen');
    const E = welt({ stunde: 13 }); setze(E, 50); gib(E, 50); an(E, IMB); E.L.iss(); runden(E, 2); uhr(E, 0, 11); runden(E, 1);
    const rs = E.L.satt_bis - E.W.uhr.t; if (rs < SOLL.satt_s - 120 || rs > SOLL.satt_s) f.push('Uhr zurück, satt: Rest ' + rs + ' s statt rund ' + SOLL.satt_s); }
  // (p) Tod OHNE laufende Fahndung, aber mit offener Tat, Zeuge unterwegs und Laden-Anruf: alles zur Ruhe; Polizei II vergisst, wen sie sah
  const lauf = (stirbt, gleiche_runde) => {
    const G = gesamtwelt({ saat: 27 }), L = G.D.k3p2.klamotten[0];
    for (const u of G.P.einheiten) u.zustand = 'streife';
    G.W.spieler.x = L.x + 300; G.W.spieler.y = L.y;
    const ueberfall = () => G.W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 60, von: 'betriebe', daten: { laden: L.id } });
    if (!gleiche_runde) { ueberfall(); for (let i = 0; i < 3; i++) G.W.schritt();
      const Talt = G.P.tat({ nr: 'leben-l11-alt', art: 'raub_passant', x: G.W.spieler.x + 50, y: G.W.spieler.y, daten: {} }); G.P.neuer_melder(778, Talt.key, true, { x: G.W.spieler.x + 200, y: G.W.spieler.y }); }
    G.Q.dran = 2; G.Q.nah.set('S1', 1); G.Q.sah.set('S1', G.W.uhr.t);
    const vor = { stufe: G.P.fahndung.stufe, offen: [...G.P.taten.values()].filter(T => !T.gemeldet).length, melder: G.P.melder.size, laden: G.P.laden.length }, zl0 = G.P.z.laden, f0 = G.P.z.fahndungen;
    if (gleiche_runde) ueberfall();
    if (stirbt) G.L.schaden(100, 'schuss');
    const nach = { offen: [...G.P.taten.values()].filter(T => !T.gemeldet).length, melder: G.P.melder.size, laden: G.P.laden.length, dran: G.Q.dran, nah: G.Q.nah.size, sah: G.Q.sah.size };
    let max = 0, fest = 0, kh_ende = 0; G.W.ereignisse.hoere(() => fest++, ['festnahme']);
    for (let i = 0; i < 600; i++) { G.W.schritt(); max = Math.max(max, G.P.fahndung.stufe); if (stirbt && !G.L.krankenhaus) kh_ende++; }
    return { vor, nach, max, fest, kh_ende, anrufe: G.P.z.laden - zl0, fahndungen: G.P.z.fahndungen - f0 };
  };
  { const a = lauf(true, false), b = lauf(false, false); n++;
    if (a.vor.stufe !== 0 || !a.vor.offen || !a.vor.melder || !a.vor.laden) f.push('Tod ohne Fahndung: Fall leer ' + JSON.stringify(a.vor));
    if (!b.max || !b.anrufe) f.push('Tod ohne Fahndung: Vergleich leer (ohne Tod Stufe ' + b.max + ', Anrufe ' + b.anrufe + ')');
    if (a.nach.offen !== 0) f.push('nach dem Tod noch ' + a.nach.offen + ' ungemeldete Taten'); if (a.nach.melder !== 0) f.push('nach dem Tod noch ' + a.nach.melder + ' Melder'); if (a.nach.laden !== 0) f.push('nach dem Tod noch ' + a.nach.laden + ' Laden-Anrufe offen');
    if (a.nach.dran !== 0 || a.nach.nah !== 0 || a.nach.sah !== 0) f.push('Polizei II weiß nach dem Tod noch: ' + JSON.stringify(a.nach));
    if (a.max !== 0 || a.anrufe !== 0 || a.fest !== 0 || a.fahndungen !== 0) f.push('nach dem Tod ohne Fahndung: Stufe bis ' + a.max + ', Anrufe ' + a.anrufe + ', Festnahmen ' + a.fest + ', Fahndungen ' + a.fahndungen);
    // die Tat kommt in derselben Runde wie der Tod bei der Polizei an (ihr Ereignis wirkt erst in der nächsten Runde): keine Fahndung auf einen, der im Krankenhaus liegt
    const c = lauf(true, true), d = lauf(false, true);
    if (!d.max || !d.anrufe) f.push('Tat in der Runde des Todes: Vergleich leer (ohne Tod Stufe ' + d.max + ', Anrufe ' + d.anrufe + ')');
    if (c.kh_ende) f.push('Tat in der Runde des Todes: Fall leer (schon entlassen)');
    if (c.max !== 0 || c.anrufe !== 0 || c.fest !== 0 || c.fahndungen !== 0) f.push('Tat in der Runde des Todes: Fahndung Stufe bis ' + c.max + ', Anrufe ' + c.anrufe + ', Festnahmen ' + c.fest + ', Fahndungen ' + c.fahndungen); }
  // (q) lehnt geld.js die Buchung ab, obwohl das Geld reicht (Preis 0 in Regeln oder Daten), wird nicht geheilt und nichts verschenkt
  { const T = welt({ regeln: { verband: 0 }, stunde: 12 }); setze(T, 50); gib(T, 50); an(T, APO); const b0 = bar(T).alle; let r = T.L.kaufe_verband(); n++;
    if (r.ok || r.grund !== 'buchung' || T.L.leben !== 50 || bar(T).alle !== b0) f.push('Verband mit Preis 0: ' + JSON.stringify(r) + ', Leben ' + T.L.leben);
    const E = [{ id: 'E1', art: 'imbiss', x: 2000, y: 2000, auf: JSON.parse(JSON.stringify(IMB.auf)), preis: 0 }], T2 = welt({ daten: eig({ essen: E }), stunde: 12 }); setze(T2, 50); gib(T2, 50); an(T2, { x: 2000, y: 2000 });
    r = T2.L.iss(); if (r.ok || r.grund !== 'buchung' || T2.L.leben !== 50 || T2.L.satt_bis !== 0) f.push('Essen mit Preis 0: ' + JSON.stringify(r) + ', Leben ' + T2.L.leben + ', satt ' + T2.L.satt_bis); }
  pruef(PRUEF[10], f, n + ' Fälle: Liegen und Tod, Ereignisdaten, im Krankenhaus festgehalten, genau 8 m, Rückgaben, abgelehnter Kauf ändert nichts, Schwarzgeld, Öffnungszeiten wie wirtschaft.js (auf die Sekunde, über Mitternacht), zwei Läden, Zähler, Verknüpfung (Betriebe, Wirtschaft, Regeln), satt auf die Sekunde, krummes Tempo, im Liegen kein Heilen, kein Start ohne Krankenhaus, Uhr zurück, Tod ohne Fahndung und Tat in der Runde des Todes');
});

log('Gemessen: ' + MESS.join(' · '));
const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && !A_.includes('--kern') && fs.existsSync(path.join(__dirname, 'k3-leben-mutationen.cjs'))) {
  const MU = require('./k3-leben-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'leben-mut-'));
  log('Gegenproben (Mutationen, test/k3-leben-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    // ein Kern, der nicht lädt („Kern fehlt“), ist keine erkannte Mutation (F68)
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/leben-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
