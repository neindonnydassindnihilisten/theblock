// THE BLOCK – Prüfung Lieferwagen (Gamedesign-Lauf 3, 25.11.2026, Auftrag 2026-11-25-1521-gamedesign; Bauzettel docs/plan/bauzettel-lieferwagen-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/lieferwagen-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65):
// test/k3-lieferwagen-mutationen.cjs, je Zeile eine verfälschte Kopie von src/k3/lieferwagen.js, auf der dieser Test rot werden muss.
// Läuft auf denselben Daten wie die Probe-Spieldatei (F58): art/karte3/spurnetz.json, wirtschaft.json, geld-orte.json, daten/wirtschaft.json, daten/belegung-sa.json, art/karte3/lage.json.
// Alles, was geprüft wird, misst der Test selbst an Verkehr und Welt (Sicht, Rechtecke, Belegung), nicht an Zählern des Kerns (F56).
// Aufruf: node test/k3-lieferwagen.cjs [--kurz]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = '/home/claude/theblock';
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const G3 = require(path.join(ROOT, 'src/k3/geld.js'));
const W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js'));
const { Verkehr, Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const N = lies('art/karte3/spurnetz.json'), WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const A_ = process.argv, KURZ = A_.includes('--kurz'), MUT = A_.includes('--mutation');
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/lieferwagen.js');
const PRUEF = ['L1 jede nahe Lieferung bekommt einen Wagen oder einen Grund', 'L2 Wagen zur Lieferzeit da', 'L3 nichts hängt', 'L4 nie im Bild erscheinen', 'L5 parkt vor dem Laden',
  'L6 fern keine Szene', 'L7 fährt wieder weg', 'L8 Wirtschaft unberührt', 'L9 Gleichlauf', 'L10 kein Zusammenstoß'];
const log = MUT ? () => {} : console.log;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Lieferwagen (test/k3-lieferwagen.cjs) ===');
if (!fs.existsSync(KERN)) {
  for (const p of PRUEF) pruef(p, false, 'Kern fehlt (' + path.relative(ROOT, KERN) + ')');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'); process.exit(1);
}
globalThis.K3 = Object.assign(globalThis.K3 || {}, { Verkehr3: require(path.join(ROOT, 'src/k3/verkehr.js')) });   // Kern-Kopien der Gegenproben liegen nicht neben verkehr.js
const LW = require(KERN);

// Sicht des Tests (wie k3sicht im Motor, Kamera hinter der Figur): alles bis 60 m, nach vorn ±60° bis 240 m
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
const NAH = 200, PARK_MAX = 60, VOR = 30, STEH = 15, SPAET = 20;
const LKW = new Set(['kaufhalle', 'supermarkt', 'discounter', 'getraenke', 'getraenkemarkt', 'baumarkt']);
const PL = new Map(N.parken.map(p => [p.id, p]));
const MASS = { lkw: [7.5, 2.4, 2.9], transporter: [5.2, 1.85, 1.95] };                         // Bauzettel Abschnitt 4 (eigene Tabelle des Tests, nicht aus dem Kern – F56)
const tuer = L => { const l = WD.laeden.find(x => x.id === L.id); return l.tuer || [l.x, l.y]; };
const hashZ = arr => { let h = 0x811C9DC5; for (const v of arr) { h = Math.imul(h ^ (Math.round(v * 1000) | 0), 0x01000193) >>> 0; } return h; };

// ---------- eine Szene: eigene Welt, Wirtschaft im Schnelllauf bis 30 min vor der Lieferung, dann Verkehr, Blase, Lieferwagen ----------
function welt(saat, mitWagen) {
  const W = new K3.Welt({ saat, uhr: { start: 0, tempo: 1800 } }), g = new G3.Geld({ orte: GO }), w = new W3.Wirtschaft({ daten: WD, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  return { W, g, w, mitWagen };
}
function starte(S, ziel) {                                    // ziel: Lieferung (Laden, mm) – vorspulen bis 30 min vorher, dann Verkehr an
  const { W, w } = S; const bis = (ziel.mm - 30) * 60;
  while (W.uhr.t < bis - 1800) W.laufe(1800);
  W.uhr.tempo = 30; while (W.uhr.t < bis) W.schritt();
  const t = tuer(ziel.L); W.spieler.x = t[0] + 3; W.spieler.y = t[1] + 3; W.spieler.blick = 0;
  const V = new Verkehr(N, { sichtbar: p => sicht(p, W.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar: sicht });
  W.melde_an('blase', 'stadt', B); W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
  for (const p of N.parken) if (K3.wuerfel(p.id, W.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');      // wie der Motor: rund die Hälfte belegt
  S.V = V; S.B = B;
  if (S.mitWagen) { S.lw = new LW.Lieferwagen({ wirtschaft: w, verkehr: V, daten: WD, sichtbar: p => sicht(p, W.spieler) }); W.melde_an('lieferwagen', 'folgen', S.lw); }
}
// Ziele: Lieferungen am dritten Spieltag (bestellt am zweiten), Läden verschieden, Lkw- und Transporter-Läden gemischt
function ziele(n) {                                            // Lieferungen des 5. und 6. Spieltags (vorher wird kaum bestellt: Lager sind am Anfang voll)
  const S = welt(1, false), gesehen = new Set(), lkw = [], tr = [], tage = [];
  for (const tag of [4, 5]) { while (S.W.uhr.t < tag * 86400 - 3600) S.W.laufe(1800); tage.push(tag);
    for (const e of S.w.lieferungen) { if (Math.floor(e.mm / 1440) !== tag || gesehen.has(e.L.id)) continue; gesehen.add(e.L.id); (LKW.has(e.L.art) ? lkw : tr).push({ L: e.L, mm: e.mm }); } }
  const tag = tage.join('+');
  // dazu je Lkw-Laden der Karte eine Lieferung am 6. Spieltag um 7 Uhr (von Hand eingesetzt wie der Entwickler-Knopf): in den echten Bestellungen sind Lkw-Läden selten
  const extra = WD.laeden.filter(l => LKW.has(l.art)).map(l => ({ L: S.w.laeden.get(l.id), mm: 5 * 1440 + 7 * 60, setze: true }));
  const wahl = (l, k) => { const r = []; for (let i = 0; i < k && l.length; i++) r.push(l[Math.floor(i * l.length / k)]); return r; };
  return { extra, liste: wahl(lkw, Math.min(lkw.length, Math.ceil(n / 3))).concat(wahl(tr, n - Math.min(lkw.length, Math.ceil(n / 3)))), lkw: lkw.length, tr: tr.length, tag };
}

const Z = ziele(KURZ ? 6 : 10);                   // Mutationen laufen auf allen 10 Szenen (in 6 Szenen fehlt der Lkw-Laden mit Platz an der Kreuzung)
log('Ziele: ' + Z.liste.length + (KURZ ? '' : ' + ' + Z.extra.length + ' Lkw-Läden') + ' Szenen an den Spieltagen ' + Z.tag + ' (Läden mit Lieferung: Lkw ' + Z.lkw + ', Transporter ' + Z.tr + ')');
const M = { szenen: 0, nahe: 0, ohne_eintrag: [], kein_platz: 0, kein_start: 0, wagen: 0, fahrend: 0, puenktlich: 0, spaet: [], haengt: [], im_bild: [], park_fern: [], lkw_falsch: [], fern: [], weg_falsch: [], weg_ohne_auto: [], belegung_falsch: 0, belegung_rest: 0,
  ueberlappt: 0, stoss_fahrend: 0, kern: {}, fahrzeit: [], lkw_wagen: 0, im_blick: 0, mitgenommen: 0, verschwunden: [], erz_fern: [], mass_falsch: [], aufgeben_haelt: [], zu_lange: [], mit_ziel: 0, spaet_szenen: [], abfahrten_alle: 0, weg_spaet: [], steh_min: [], abfahrt: 0, abgeraeumt_im_bild: 0, direkt: 0 };

function szene(ziel, saat, mitWagen = true, beob = true, spaet = false) {
  const S = welt(saat, mitWagen); if (ziel.setze) { const L = S.w.laeden.get(ziel.L.id); S.w.lieferungen.push({ mm: ziel.mm, L, i: 0, menge: 1 }); S.w.lieferungen.sort((a, b) => a.mm - b.mm); ziel = { L, mm: ziel.mm }; }
  starte(S, ziel); const { W, V, w } = S, lw = S.lw;
  const tag = Math.floor(ziel.mm / 1440);
  const t0 = W.uhr.t, ende0 = (ziel.mm + STEH + 40) * 60;
  const bekannt = new Map(), alt = new Map(), nahe = new Map();
  let r = 0;
  const vor = () => {                                           // Lieferungen nahe dem Spieler, die in den Lauf fallen (Laden und Tag)
    for (const e of w.lieferungen) { const t = tuer(e.L); if (Math.hypot(t[0] - W.spieler.x, t[1] - W.spieler.y) > NAH) continue;
      if (e.mm - VOR < t0 / 60 + 1 || e.mm - VOR > W.uhr.t / 60) continue; nahe.set(e.L.id + '@' + e.mm, e.mm); } };   // nur, wenn das Fenster offen ist und der Spieler dann nah ist
  const tz = tuer(ziel.L); let gezogen = false;
  if (spaet) { W.spieler.x = tz[0] + 700; W.spieler.y = tz[1]; }              // Spieler kommt erst beim Entladen: bis 3 min nach der Lieferzeit weit weg
  vor();
  const minute = () => W.uhr.t / 60;
  let ende = ende0;
  while (W.uhr.t < ende && W.uhr.t < t0 + 4 * 3600) {
    W.schritt(); r++;
    if (r % 1800 === 0 && !spaet) W.spieler.blick += Math.PI / 2;        // Spieler schaut sich um (einmal je Minute echt)
    if (spaet && !gezogen && minute() >= ziel.mm + 3) { console.log('SPRUNG', ziel.L.id, ziel.mm, minute().toFixed(1), 'von', Math.round(W.spieler.x), Math.round(W.spieler.y), 'stehend', lw.wagen.filter(g=>g.zustand==='steht').map(g=>{const t=tuer(w.laeden.get(g.laden));return g.laden+' '+Math.round(Math.hypot(t[0]-W.spieler.x,t[1]-W.spieler.y))+'m'}).join(', ')); W.spieler.x = tz[0] + 150; W.spieler.y = tz[1]; W.spieler.blick = 0; gezogen = true; }   // 150 m neben dem Laden, Blick vom Laden weg
    if (!lw || !beob) continue;
    if (r % 30 === 0) vor();
    // neue Wagen: wo erschienen, wie weit der Laden, sichtbar?
    for (const g of lw.wagen) if (!bekannt.has(g)) {
      bekannt.set(g, { z: g.zustand, t: minute() }); M.wagen++;
      const L = w.laeden.get(g.laden), t = tuer(L), dL = Math.hypot(t[0] - W.spieler.x, t[1] - W.spieler.y);
      if (dL > NAH) M.fern.push(g.laden + ' ' + Math.round(dL) + ' m');
      let p; if (g.zustand === 'faehrt') { const a = V.autos.find(a => a.nr === g.nr); p = a ? V.lage(a) : null; M.fahrend++;
        if (p) { const dp = Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y); if (dp < 109.5 || dp > 230.5) M.erz_fern.push(g.laden + ' ' + Math.round(dp) + ' m'); } } else { p = lw.mitte(g); M.direkt++; }
      const mass = MASS[LKW.has(L.art) ? 'lkw' : 'transporter']; if (g.laenge !== mass[0] || g.breite !== mass[1] || g.hoehe !== mass[2]) M.mass_falsch.push(g.laden + ': ' + [g.laenge, g.breite, g.hoehe].join(' × '));
      if (!p) M.haengt.push(g.laden + ': erschienen ohne Auto');
      else if (sicht(p, W.spieler)) { M.im_bild.push(g.laden + ' ' + g.zustand + ' ' + Math.round(Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y)) + ' m'); const b0 = W.spieler.blick; W.spieler.blick -= (r % 1800 === 0 && !spaet) ? Math.PI / 2 : 0; console.log('DIAG L4', g.laden, 'r', r, 'r%1800', r % 1800, 'sichtbar mit Blick vor der Drehung', sicht(p, W.spieler), 'szene', ziel.L.id); W.spieler.blick = b0; }
      // Plätze vor dem Laden; Lkw auf zwei benachbarten Plätzen derselben Richtung
      for (const id of g.plaetze) { const q = PL.get(id); if (!q || Math.hypot(q.x - t[0], q.y - t[1]) > PARK_MAX + 0.01) M.park_fern.push(g.laden + ' ' + id); }
      const sollN = LKW.has(L.art) ? 2 : 1; if (sollN === 2) M.lkw_wagen++; if (g.plaetze.length !== sollN) M.lkw_falsch.push(g.laden + ': ' + g.plaetze.length + ' Plätze statt ' + sollN);
      else if (sollN === 2) { const [a, b] = g.plaetze.map(id => PL.get(id)); if (a.richtung !== b.richtung || Math.abs(a.s - b.s) > 6.5) M.lkw_falsch.push(g.laden + ': Plätze nicht benachbart'); }
      ende = Math.max(ende, (g.mm + STEH + 40) * 60);
    }
    // Zustandswechsel
    for (const [g, b] of bekannt) if (b.z !== g.zustand) {
      const war = b.z; b.z = g.zustand;
      if (war === 'faehrt' && g.zustand === 'fertig') { const a = V.autos.find(a => a.nr === g.nr);
        if (!a) { if (b.letzt ? Math.hypot(b.letzt.x - W.spieler.x, b.letzt.y - W.spieler.y) <= 260 : true) M.verschwunden.push(g.laden + ' (' + g.grund + ')'); }   // selbst gemessen: kein Auto mehr mit der Nummer, obwohl in der Nähe (weiter weg räumt die Blase ab)
        else { let halt = a.parkziel ? 1 : 0; for (const v of V.belegt.values()) if (v === a.nr) halt++; if (halt) M.aufgeben_haelt.push(g.laden); } }   // aufgegeben: hält keinen Platz mehr
      if (war === 'faehrt' && g.zustand === 'steht') { b.an = minute(); M.fahrzeit.push(b.an - b.t); if (b.an <= g.mm + SPAET + 0.01) M.puenktlich++; else M.spaet.push(g.laden + ' ' + Math.round(b.an - g.mm) + ' min'); b.steht = minute(); }
      if (war !== 'steht' && g.zustand === 'steht' && b.steht === undefined) b.steht = minute();
      if (war === 'steht') {
        const soll = Math.max(g.mm, b.an ?? g.mm) + STEH; M.steh_min.push(Math.round(minute() - b.steht));
        const neben = minute() - soll; M.abfahrten_alle++;
        if (neben < -1.01 || (neben > 10 + 1.01 && g.grund !== 'abgeraeumt')) { const mm_ = lw.mitte(g); M.weg_falsch.push(g.laden + ': ' + neben.toFixed(1) + ' min neben der Zeit, grund ' + g.grund + ', mm ' + g.mm + ', an ' + g.an + ', bis ' + g.bis + ', minute ' + minute().toFixed(1) + ', b.an ' + b.an + ', b.steht ' + b.steht + ', abst ' + Math.round(Math.hypot(mm_.x - W.spieler.x, mm_.y - W.spieler.y)) + ', SZENE ' + ziel.L.id + '@' + ziel.mm + ' spaet ' + spaet + ' gezogen ' + gezogen + ' spieler ' + Math.round(W.spieler.x) + ',' + Math.round(W.spieler.y) + ' wagen ' + Math.round(mm_.x) + ',' + Math.round(mm_.y)); }
        else if (neben > 1.01) M.weg_spaet.push(g.laden + ' ' + neben.toFixed(1) + ' min');
        if (g.grund === 'abgefahren') { M.abfahrt++; const a = V.autos.find(a => a.nr === g.nr); if (!a) M.weg_ohne_auto.push(g.laden); else if (a.weg.length) M.mit_ziel++; }
        if (g.grund === 'abgeraeumt' && sicht(lw.mitte(g), W.spieler)) M.abgeraeumt_im_bild++;
      }
    }
    // Belegung: Plätze der Wagen sind belegt, „liefer“ nur bei ihnen; keiner fährt nach der Grenze zum Aufgeben noch
    if (r % 15 === 0) {
      for (const g of lw.wagen) if (g.zustand === 'faehrt' && minute() > g.mm + SPAET + 0.6 && !M.zu_lange.includes(g.laden)) M.zu_lange.push(g.laden);
      for (const [g, b] of bekannt) if (g.zustand === 'faehrt') { const a = V.autos.find(a => a.nr === g.nr); if (a) b.letzt = V.lage(a); }
      let soll = 0; for (const g of lw.wagen) { if (g.zustand === 'steht') { soll += g.plaetze.length; for (const id of g.plaetze) if (V.belegt.get(id) !== 'liefer') M.belegung_falsch++; } else if (g.zustand === 'faehrt') { soll += g.plaetze.length - 1; for (const id of g.plaetze) if (!V.belegt.has(id) || V.belegt.get(id) === 'fest') M.belegung_falsch++; } }
      let ist = 0; for (const v of V.belegt.values()) if (v === 'liefer') ist++;
      if (ist !== soll) M.belegung_falsch++;
    }
    // L10: fahrende Autos gegen stehende Wagen (Rechtecke in der Welt)
    if (r % 3 === 0) for (const g of lw.wagen) if (g.zustand === 'steht') {
      const m = lw.mitte(g), ms = MASS[g.plaetze.length === 2 ? 'lkw' : 'transporter'], R = V.rechteck(m.x, m.y, m.a, ms[0], ms[1]);
      for (const a of V.autos) { const q = V.koerper(a); if (Math.abs(q.x - m.x) > 12 || Math.abs(q.y - m.y) > 12) continue; if (V.ueberlappen(R, V.rechteck(q.x, q.y, q.a, a.l, a.l > 6 ? 2.4 : a.l < 2.5 ? 0.8 : 1.75))) { M.ueberlappt++; break; } }
    }
  }
  if (lw && beob) {
    M.szenen++;
    if (spaet) { const e = lw.grund(ziel.L.id + '@' + ziel.mm); M.spaet_szenen.push(ziel.L.id + ': ' + e); }
    for (const [k, mm] of nahe) { if ((mm + STEH + 1) * 60 > W.uhr.t) continue; M.nahe++; const e = lw.grund(k); if (!e) M.ohne_eintrag.push(k); else if (e === 'kein_platz') M.kein_platz++; else if (e === 'kein_start') { M.kein_start++; const LL_ = w.laeden.get(k.split('@')[0]); const t_ = tuer(LL_); console.log('DIAG kein_start', k, LL_.art, 'szene', ziel.L.id, 'spieler', Math.round(W.spieler.x), Math.round(W.spieler.y), 'tuer', Math.round(t_[0]), Math.round(t_[1]), 'abst', Math.round(Math.hypot(t_[0]-W.spieler.x, t_[1]-W.spieler.y))); } else if (e === 'im_blick') M.im_blick++; else if (e === 'mitgenommen') M.mitgenommen++; else if (e !== 'wagen') M.ohne_eintrag.push(k + ' (' + e + ')'); }
    // was längst fertig sein müsste (Lieferzeit + Verspätung + Entladen + 10 min Warten aufs Ausparken), hängt
    let aktiv = 0; for (const g of lw.wagen) { if (g.zustand === 'steht') aktiv += g.plaetze.length; else if (g.zustand === 'faehrt') aktiv += g.plaetze.length - 1;
      if (g.zustand !== 'fertig' && (g.mm + SPAET + STEH + 10 + 1) * 60 < W.uhr.t) M.haengt.push(g.laden + ' ' + g.zustand + ' am Ende'); }
    let lief = 0; for (const v of V.belegt.values()) if (v === 'liefer') lief++; M.belegung_rest += Math.abs(lief - aktiv);
    const nrs = new Set(lw.wagen.map(g => g.nr));
    for (const s of V.stoesse || []) if (nrs.has(s.a[0]) || nrs.has(s.b[0])) { M.stoss_fahrend++; if (process.env.DIAG) { const g = lw.wagen.find(g => g.nr === s.a[0] || g.nr === s.b[0]); console.log('DIAG stoss', JSON.stringify(s), g.laden, g.laenge, g.grund, g.ende, g.bis); } }
    for (const [k, v] of Object.entries(lw.z)) M.kern[k] = (M.kern[k] || 0) + v;
    S.n_wagen = lw.wagen.length;
  }
  return S;
}

const t0 = Date.now();
const mitW = Z.liste.map((z, i) => szene(z, 11 + i).n_wagen > 0 ? z : null).filter(Boolean);
if (!KURZ) Z.extra.forEach((z, i) => szene(z, 61 + i));
Z.liste.filter(z => !LKW.has(z.L.art)).slice(0, 3).forEach((z, i) => szene(z, 81 + i, true, true, true));   // Spieler kommt erst beim Entladen
log('Kern zählt (nur zur Auskunft): ' + JSON.stringify(M.kern));
{ const f = M.fahrzeit.slice().sort((a, b) => a - b), q = x => f.length ? f[Math.min(f.length - 1, Math.floor(x * f.length))].toFixed(1) : '–'; log('Fahrzeit vom Erscheinen bis zum Parken (Spielminuten): Median ' + q(0.5) + ', 90 % ' + q(0.9) + ', größte ' + q(0.999) + ' (n = ' + f.length + ')'); }
// L8: Wirtschaft mit und ohne Wagen gleich (zwei Szenen)
const wz = S => hashZ(S.w.zustand().concat(Object.values(S.g.pruefe()), [S.g.stand(S.w.markt.id).s, S.g.stand(S.w.pool.id).s]));
const l8 = mitW.slice(0, 2).map((z, i) => { const a = szene(z, 31 + i, true, false), b = szene(z, 31 + i, false, false); return [wz(a), wz(b), a.lw ? a.lw.wagen.length : 0]; });
// L9: gleiche Saat zweimal
const g1 = szene(mitW[0] || Z.liste[0], 41, true, false), g2 = szene(mitW[0] || Z.liste[0], 41, true, false);
const dauer = ((Date.now() - t0) / 1000).toFixed(0);

const zeig = l => l.length ? l.slice(0, 4).join('; ') + (l.length > 4 ? ' …' : '') : '–';
log('Szenen ' + M.szenen + ', nahe Lieferungen ' + M.nahe + ', Wagen ' + M.wagen + ' (fahrend ' + M.fahrend + ', schon stehend ' + M.direkt + '), kein Platz ' + M.kein_platz + ', kein Start ' + M.kein_start + ', Abfahrten ' + M.abfahrt + ', Dauer ' + dauer + ' s');
pruef(PRUEF[0], M.nahe > 0 && M.wagen > 0 && !M.ohne_eintrag.length && M.kein_start === 0 && M.spaet_szenen.some(x => x.endsWith(': wagen')) && M.spaet_szenen.every(x => /: (wagen|kein_platz)$/.test(x)), 'nahe ' + M.nahe + ', ohne Eintrag ' + M.ohne_eintrag.length + ' (' + zeig(M.ohne_eintrag) + '), kein Start ' + M.kein_start + ', kein Platz ' + M.kein_platz + ', mitgenommen ' + M.mitgenommen + ', Platz im Blick ' + M.im_blick + '; Spieler kommt beim Entladen: ' + zeig(M.spaet_szenen) + ' (mindestens ein Wagen steht schon da)');
pruef(PRUEF[1], M.fahrend > 0 && M.puenktlich >= 0.9 * M.fahrend && !M.verschwunden.length && !M.zu_lange.length, 'pünktlich ' + M.puenktlich + ' von ' + M.fahrend + ' fahrenden (mindestens 90 %); unterwegs verschwunden ' + M.verschwunden.length + ' (' + zeig(M.verschwunden) + '); nach der Grenze noch unterwegs ' + M.zu_lange.length + ' (' + zeig(M.zu_lange) + '); spät angekommen: ' + zeig(M.spaet));
pruef(PRUEF[2], !M.haengt.length && !M.belegung_falsch && !M.belegung_rest && !M.aufgeben_haelt.length, 'hängt ' + M.haengt.length + ' (' + zeig(M.haengt) + '), Belegung falsch ' + M.belegung_falsch + ', „liefer“ am Ende übrig ' + M.belegung_rest + ', aufgegeben und hält noch einen Platz ' + M.aufgeben_haelt.length);
pruef(PRUEF[3], !M.im_bild.length && !M.abgeraeumt_im_bild && !M.erz_fern.length, 'im Bild erschienen ' + M.im_bild.length + ' (' + zeig(M.im_bild) + '), im Bild abgeräumt ' + M.abgeraeumt_im_bild + ', erschienen außerhalb 110–230 m ' + M.erz_fern.length + ' (' + zeig(M.erz_fern) + ')');
pruef(PRUEF[4], !M.park_fern.length && !M.lkw_falsch.length && !M.mass_falsch.length && M.lkw_wagen > 0, 'Lkw-Wagen ' + M.lkw_wagen + ' (mindestens einer), Maße falsch ' + M.mass_falsch.length + ' (' + zeig(M.mass_falsch) + '), Platz über ' + PARK_MAX + ' m: ' + M.park_fern.length + ' (' + zeig(M.park_fern) + '), Lkw/Transporter falsch ' + M.lkw_falsch.length + ' (' + zeig(M.lkw_falsch) + ')');
pruef(PRUEF[5], !M.fern.length, 'Wagen für ferne Läden ' + M.fern.length + ' (' + zeig(M.fern) + ')');
pruef(PRUEF[6], M.abfahrt > 0 && M.mit_ziel >= 0.9 * M.abfahrt && !M.weg_falsch.length && !M.weg_ohne_auto.length && M.weg_spaet.length <= 0.2 * M.abfahrten_alle, 'Abfahrten ' + M.abfahrt + ' (mit Ziel ' + M.mit_ziel + ', mindestens 90 %) von ' + M.abfahrten_alle + ' Ende des Entladens, außerhalb [bis − 1, bis + 11] min: ' + M.weg_falsch.length + ' (' + zeig(M.weg_falsch) + '), auf eine Lücke gewartet (> 1 min, höchstens 20 %): ' + M.weg_spaet.length + ' (' + zeig(M.weg_spaet) + '), ohne Auto danach ' + M.weg_ohne_auto.length + '; Standzeiten (min) ' + zeig(M.steh_min.map(String)));
pruef(PRUEF[7], l8.every(x => x[0] === x[1]) && l8.some(x => x[2] > 0), l8.map(x => x[0] + (x[0] === x[1] ? ' = ' : ' ≠ ') + x[1] + ' (Wagen ' + x[2] + ')').join(', '));
pruef(PRUEF[8], g1.W.pruefsumme() === g2.W.pruefsumme() && g1.lw.wagen.length > 0, g1.W.pruefsumme() + (g1.W.pruefsumme() === g2.W.pruefsumme() ? ' = ' : ' ≠ ') + g2.W.pruefsumme() + ' (Wagen ' + g1.lw.wagen.length + ')');
pruef(PRUEF[9], !M.ueberlappt && !M.stoss_fahrend, 'Überlappung mit stehendem Wagen ' + M.ueberlappt + ' Runden, Zusammenstöße mit fahrendem Wagen ' + M.stoss_fahrend);

// ---------- Gegenproben: Mutationen des Kerns (F65) ----------
const gp = [];
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-lieferwagen-mutationen.cjs'))) {
  const MU = require('./k3-lieferwagen-mutationen.cjs'), src = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lw-mut-'));
  const laeufe = MU.map(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) return { name, fehler: 'Stelle ' + n + '× im Kern' };
    const f = path.join(tmp, 'm' + i + '.js'); fs.writeFileSync(f, src.replace(alt, () => neu)); return { name, f };
  });
  const warte = laeufe.filter(l => l.f), eins = l => new Promise(res => { const c = cp.spawn(process.execPath, [__filename, '--kern', l.f, '--mutation']); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => { l.out = o.trim(); l.code = code; res(); }); });
  const arbeiter = async () => { while (warte.length) await eins(warte.shift()); };   // höchstens 2 gleichzeitig (zweiter Prüfer: 14 auf einmal brachen ab)
  Promise.all([arbeiter(), arbeiter()]).then(() => {
    log('Gegenproben (Mutationen des Kerns, test/k3-lieferwagen-mutationen.cjs):');
    for (const l of laeufe) { const ok = !l.fehler && l.code !== 0 && /rot: \S/.test(l.out); gp.push(ok); log((ok ? '  ✔ Gegenprobe ' : '  ✗ Gegenprobe NICHT ERKANNT ') + l.name + ' – ' + (l.fehler || l.out.split('\n').pop())); }
    schluss();
  });
} else schluss();
function schluss() {
  const okP = erg.filter(e => e.ok).length, okG = gp.filter(Boolean).length;
  if (MUT) { console.log('rot: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(', ')); process.exit(okP === erg.length ? 0 : 1); }
  console.log('ERGEBNIS: ' + okP + ' von ' + erg.length + ' Prüfungen, Gegenproben ' + okG + ' von ' + gp.length + ' (Datei ' + path.relative(ROOT, KERN) + ')');
  process.exit(okP === erg.length && okG === gp.length && (gp.length > 0 || A_.includes('--ohne-gegenproben')) ? 0 : 1);   // ohne Gegenproben nur auf ausdrücklichen Wunsch (Schnellprüfung; Gegenproben: art/karte3/lieferwagen-test.txt)
}
