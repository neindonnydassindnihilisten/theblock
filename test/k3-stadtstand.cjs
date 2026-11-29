// THE BLOCK – Prüfung Speichern und Laden, Teil A11b: Stadt-Zahlen (Ausbau-Lauf 15 der Spur A, 29.11.2026, Auftrag 2026-11-29-1248-ausbau-a; Bauzettel docs/plan/bauzettel-stadtstand-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/stadtstand-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-stadtstand-mutationen.cjs.
// Sollwerte und Feldlisten in der Tabelle SOLL (F66) – erhoben aus den Konstruktoren und Schreibstellen der Kerne (LA24 b), nicht aus spielstand.js. Verglichen wird direkt an den Kernen (LA24 a).
// Läuft auf der Gesamtwelt (src/k3/gesamt.js baue) mit den Daten der Probe-Spieldatei (F58), je Welt eine eigene Kopie (F71). Stürzt unter keinem verfälschten Kern ab (LA8).
// Schnittstelle (K3.Spielstand3, Fassung 3): lies() → Spielstand mit Block stand.stadt = { geld, wirtschaft, betriebe, leute, fund, kleinkram, ware, flohmarkt } (je null, wenn der Kern fehlt);
//   lade(stand): ohne stand.stadt wie A11a (Stadt frisch); mit stadt: erst Spieler und Stadt prüfen, dann schreiben. Gründe: kaputt:stadt (Kopf), fehlt:stadt.<teil>, kaputt:stadt.<teil>, kaputt:siegel. Modul: STADT.
// Aufruf: node test/k3-stadtstand.cjs [--ohne-gegenproben]      intern: --kern <datei>, --gesamt <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['ST1 Hin und zurück (Gesamtwelt)', 'ST2 Gleichlauf (Welt ohne Zufall)', 'ST3 Laden prüft die Stadt', 'ST4 Alte Stände und Siegel', 'ST5 Geld'];
const H = 3600, TAG = 86400;
// Feldlisten aus den Kernen (gelesen 29.11.2026, 12:50–12:58): wirtschaft.js Konstruktor und Schreibstellen (L.… =, x.… =, L.z.…), betriebe.js (s.… =), npc2.js neu_rec/vorfall/stumm/binde,
// fund.js offen, kleinkram.js stellen, ware.js gefragt, flohmarkt.js H; Werte, die nur der Konstruktor setzt (kap_tag_pf, offen_tage, ek_pf …), stehen nicht in den Listen
const SOLL = {
  stadt: ['geld', 'wirtschaft', 'betriebe', 'leute', 'fund', 'kleinkram', 'ware', 'flohmarkt'],
  laden: ['ap', 'miete_pf', 'fix_pf', 'nachfrage', 'tag', 'mon'], laden_z: ['tage', 'monate', 'umsatz_pf', 'verpasst_pf', 'not'],
  ware: ['bestand', 'soll', 'absatz', 'verkauft', 'bestellt', 'heute'], haus: ['tag', 'mon'], haus_z: ['tage', 'monate'], benannter: ['mon'], benannter_z: ['monate'],
  betrieb: ['stand', 'not_tage', 'leer_seit', 'pleiten', 'vorsichtig_bis', 'ueberfall_mm', 'u_vor', 'u_basis', 't_basis'], orig: ['ap', 'miete_pf', 'fix_pf'],
  person: ['mag', 't_mag', 'letzter', 'kennt', 'hoerensagen', 'schweigt_bis', 'gruss_tag', 'bezeugt', 'leer_bis', 'profil'],
  gleichlauf_tage: 40,   // zwei Monatswechsel (Monat = 30 Spieltage) und die Neueröffnung nach der Pleite (Leerstand 14 Tage, betriebe.js leer_dauer)
  gleichlauf_nur: ['geld', 'wirtschaft', 'betriebe', 'fund', 'flohmarkt', 'kleinkram', 'immobilien', 'spielstand']
};
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS, SPK;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund'), FM: lade('flohmarkt'), TF: lade('telefon'), SU: lade('sucht'), RA: lade('rausch') };
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const KERN = arg('--kern') || path.join(DIR, 'spielstand.js');
try { SPK = require(KERN); if (!SPK.Spielstand || !SPK.STADT) throw new Error('kein Stadt-Teil im Modul (STADT fehlt)'); M.SP = SPK; } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' ohne Stadt-Zahlen (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern') && !arg('--gesamt')) fs.writeFileSync(path.join(ROOT, 'art/karte3/stadtstand-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const liesf = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMD = liesf('art/karte3/immobilien-daten.json'), FDS = liesf('art/karte3/fund-daten.json'), FMS = liesf('art/karte3/flohmarkt-daten.json'), TFS = liesf('art/karte3/telefon-daten.json');
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS), k3tf: JSON.parse(TFS) }), D0 = neueD();
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg);
  // Gegenprobe: die erste rote Prüfung genügt (spart Zeit; die übrigen hängen meist an ST1)
  if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); } }
log('=== Prüfung Speichern: Stadt-Zahlen A11b (test/k3-stadtstand.cjs) ===');
const SAAT = 7, START = TAG + 11 * H;
// Verkehr und Läufer gedünnt (dichte, leute 0,3): die Stadt-Zahlen hängen nicht an der Zahl der Autos und Läufer, die Prüfung wird schneller (Gegenproben)
function welt(o = {}) { const T = GS.baue(M, neueD(), { saat: o.saat ?? SAAT, start: o.start ?? START, nur: o.nur, dichte: 0.3, leute: 0.3 }); T.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 }; return T; }
const ok = r => !!(r && r.ok);
const kopie = o => JSON.parse(JSON.stringify(o));
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const an = (T, x, y) => { T.W.spieler.x = x; T.W.spieler.y = y; };
const schritt = (T, n = 1) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const ladeSicher = (B, S) => { try { return B.Sp.lade(S); } catch (e) { return { ok: false, grund: 'ABSTURZ ' + e.message.split('\n')[0] }; } };
// alle Kerne, deren Stand gespeichert wird (zweiter Prüfer, Befund 14)
const pruefe0 = (T, f, wo) => { for (const [n, K] of [['geld', T.G], ['wirtschaft', T.Wi], ['betriebe', T.Be], ['immobilien', T.Im], ['ware', T.Wa], ['fund', T.Fd], ['flohmarkt', T.Fm], ['kleinkram', T.Kk], ['npc2', T.N2], ['arbeit', T.Ar]]) { if (!K || !K.pruefe) continue; const p = K.pruefe(); if (Object.values(p).some(v => v)) f.push(wo + ': ' + n + '.pruefe ' + JSON.stringify(p)); } };
const nimm = (o, k) => { const r = {}; for (const x of k) r[x] = o[x]; return r; };
// ---------- die Stadt, wie die Prüfung sie liest (eigene Lese-Funktion, direkt an den Kernen) ----------
function stadtZahlen(T) {
  const r = {};
  if (T.G) { r.toepfe = []; for (const t of T.G.toepfe()) if (t.besitzer !== 'spieler') r.toepfe.push([t.id, t.besitzer, t.art, t.s, t.w]); r.toepfe.sort((a, b) => (a[0] < b[0] ? -1 : 1)); r.geld_monat = T.G.monat; }
  if (T.Wi) { const W = T.Wi; r.wi = { minute: W.minute, monat: W.monat, poolAnteil: W.poolAnteil, lieferungen: W.lieferungen.map(e => [e.mm, e.L.id, e.i, e.menge]) };
    r.laeden = [...W.laeden.values()].map(L => [L.id, L.auf ? 1 : 0, nimm(L, SOLL.laden), nimm(L.z, SOLL.laden_z), L.ware.map(x => nimm(x, SOLL.ware)), L.benannte.map(B => B.id)]);
    r.haeuser = W.haeuser.map(Hh => [Hh.id, nimm(Hh, SOLL.haus), nimm(Hh.z, SOLL.haus_z)]);
    r.benannte = W.benannte.map(B => [B.id, B.arbeit ? B.arbeit.id : null, nimm(B, SOLL.benannter), nimm(B.z, SOLL.benannter_z)]); }
  if (T.Be) { r.be_tag = T.Be.tag; r.betriebe = [...T.Be.S.values()].map(s => [s.id, nimm(s, SOLL.betrieb), s.orig ? [nimm(s.orig, SOLL.orig), s.orig.auf ? 1 : 0, s.orig.benannte.map(B => B.id)] : null]); }
  if (T.N2) { const N = T.N2; r.geruecht = N.geruecht.slice(); r.n2_tag = N.tag; r.weitersagen = N.weitersagen.map(x => x.slice());
    r.personen = [...N.ben.values()].filter(p => !p.neu && N.pers.has(p.id)).map(p => [p.id, nimm(p, SOLL.person)]).sort((a, b) => (a[0] < b[0] ? -1 : 1)); }
  if (T.Fd) r.fund = [...T.Fd.offen.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (T.Kk) { r.kk_tag = T.Kk.tag; r.lied_nr = T.Kk.lied_nr; r.flaschen = T.Kk.stellen.map(q => [q.id, q.n]); }
  const heute = Math.floor(T.W.uhr.t / TAG);
  // gefragt zählt nur heute, Händler gelten nur an ihrem Tag (ware.js, flohmarkt.js: am nächsten Tag neu)
  if (T.Wa) r.gefragt = [...T.Wa.gefragt.entries()].filter(([k, t]) => T.N2 && T.N2.pers.has(k) && t === heute).sort();
  if (T.Fm) { const da = T.Fm.H_tag === heute; r.fm_tag = da ? T.Fm.H_tag : null; r.haendler = [...(da ? T.Fm.H : new Map()).entries()].map(([id, h]) => [id, h.abgelehnt, h.waren.map(s => [s.preis_pf, s.weg])]).sort((a, b) => (a[0] < b[0] ? -1 : 1)); }
  return r;
}
// Unterschiede zweier Lesungen, Teil für Teil (zeigt den ersten anderen Eintrag)
function vergleiche(a, b, wo, f) {
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k]; if (gleich(x, y)) continue;
    if (Array.isArray(x) && Array.isArray(y) && x.length === y.length) { const i = x.findIndex((v, j) => !gleich(v, y[j])); f.push(wo + ' ' + k + '[' + i + ']: ' + JSON.stringify(y[i]).slice(0, 200) + ' statt ' + JSON.stringify(x[i]).slice(0, 200)); }
    else f.push(wo + ' ' + k + ': ' + JSON.stringify(y).slice(0, 160) + ' statt ' + JSON.stringify(x).slice(0, 160));
  }
}
const summe = T => { let s = 0; for (const t of T.G.toepfe()) s += t.s + t.w; return s; };
// Läden aus den Daten (LA9 c): handelnd, mit Benannten als Angestellten, Tür; ein zweiter für den Überfall
const LAEDEN = D0.k3w.laeden.filter(l => l.tuer && l.auf).sort((a, b) => (a.id < b.id ? -1 : 1));
const MARKT = (() => { const o = D0.orte.find(o => o.n === 'Test: Leute – Markt (Streit, Gefahr)'); return o ? [o.x, o.z] : [0, 0]; })();
// eine Stadt in Bewegung: Pleite eines Ladens mit Angestellten, Überfall, Erinnerung, Gerücht, Tonne, Flaschen, gefragter Benannter, Flohmarkt
function inBewegung(T, f, o = {}) {
  schritt(T, 2); T.G.schoepfe('sp:bar', 50000000, 's', 'entwickler');
  T.W.laufe(o.vor ?? 3 * TAG);
  const PL = LAEDEN.find(l => { const L = T.Wi.laeden.get(l.id), s = T.Be.S.get(l.id); return L && s && s.handel && s.stand === 'offen' && L.benannte.length >= 1; });
  if (!PL || !ok(T.Be.pleite_erzwingen(PL.id))) f.push('Fall leer: Pleite');
  // Überfall: echt, wenn ein Laden offen ist (Spieler an der Tür, Lauf bis zum Ende) – in Welten mit Polizei danach die Fahndung beendet (Speichern nur ohne Fahndung, A11a)
  let UE = null; for (const l of LAEDEN) { if (PL && l.id === PL.id) continue; an(T, l.tuer[0], l.tuer[1]); if (ok(T.Be.ueberfall(l.id))) { UE = l.id; break; } }
  if (!UE) f.push('Fall leer: Überfall'); else { for (let i = 0; i < 400 && T.Be.lauf; i++) schritt(T); if (T.Be.lauf) f.push('Überfall endet nicht'); if (!(T.Be.S.get(UE).vorsichtig_bis >= 0)) f.push('Fall leer: Überfall ohne Vorsicht'); }
  // Fund: eine Tonne durchwühlen (Spieler an der Tonne)
  if (T.Fd) { const d = T.Fd.tonnen.slice().sort((a, b) => (a.id < b.id ? -1 : 1)).find(x => { an(T, x.x, x.y); return ok(T.Fd.wuehle(x.id)); }); if (!d || !T.Fd.offen.size) f.push('Fall leer: Tonne'); }
  // Kleinkram: an einer Stelle mit Flaschen stehen, bis sie aufgehoben sind
  if (T.Kk) { const q = T.Kk.stellen.find(x => x.n > 0); if (!q) f.push('Fall leer: Flaschen'); else { an(T, q.x, q.y); schritt(T, 3); if (q.n !== 0) f.push('Fall leer: Flaschen nicht aufgehoben (' + q.n + ')'); } }
  // Flohmarkt: an einem offenen Stand ein zu kleines Gebot (abgelehnt) und ein Kauf
  if (T.Fm) { const st = T.Fm.staende().find(s => s.auf); if (!st) f.push('Fall leer: Flohmarkt zu'); else { an(T, st.x, st.y); const A = T.Fm.angebot(st.id); if (!A || !A.length) f.push('Fall leer: Stand leer');
    else { T.Fm.biete(st.id, 0, Math.max(50, Math.round(A[0].preis_pf * 0.6 / 50) * 50)); if (A.length > 1) T.Fm.kaufe(st.id, A.length - 1); if (!T.Fm.H.size) f.push('Fall leer: kein Händler'); } } }
  // Leute II: Erinnerung einer festen Person, Gerücht in zwei Vierteln, ein Vorfall mit Weitersagen, Schweigen in der Akte, Gruß, bezeugt, leer, Profil (gültige Werte über die Kerne)
  // Leute II: zwei feste Personen mit Vorfällen der Arten des Kerns (npc2.js: beraubt, bedroht, Ereignis-Arten), Schweigen, Gruß, bezeugt, leer, Profil eines echten Läufers (NPC I);
  // das Gerücht zweier Viertel direkt gesetzt (gültige Werte 0–100) – zweiter Prüfer, Befund 17
  if (T.N2) { const N = T.N2, ids = [...N.pers.keys()].sort(); const r1 = N.rec(ids[3]), r2 = N.rec(ids[40]);
    N.vorfall(r1, 'beraubt', -30, 2, true); N.vorfall(r2, 'ueberfall_laden', -4, 5, false); r2.kennt = true; r2.gruss_tag = T.W.uhr.tag; N.stumm(-1, r1, 3); r1.bezeugt.push({ art: 'bedrohung', t: T.W.uhr.t, opfer: true }); r1.leer_bis = (T.W.uhr.tag + 1) * TAG;
    const m = T.F && T.F.leute[0]; if (!m) f.push('Fall leer: kein Läufer für ein Profil'); else r2.profil = JSON.parse(JSON.stringify(N.N.profil(m)));
    r2.hoerensagen = true; N.geruecht[1] = 37.5; N.geruecht[4] = 12; if (!N.weitersagen.length) f.push('Fall leer: kein Weitersagen (Freunde)');
    if (T.Wa) { T.Wa.gefragt.set(ids[3], T.W.uhr.tag); T.Wa.gefragt.set('n77', T.W.uhr.tag); } }
  // Schutzgeld an einem Einzel-Laden (Teil des Spielers, Betriebe) und – nur mit Arbeit – eine Stelle an einem Laden, der schon einmal pleite war (zweiter Prüfer, Befunde 1 und 15)
  let SG = null; if (o.mehr) { for (const l of LAEDEN) { if ([PL && PL.id, UE].includes(l.id)) continue; an(T, l.tuer[0], l.tuer[1]); if (ok(T.Be.schutzgeld_fordern(l.id))) { SG = l.id; break; } } if (!SG) f.push('Fall leer: Schutzgeld'); }
  let AR = null; if (o.mehr && T.Ar) { for (const l of LAEDEN.filter(l => l.art === 'kiosk')) { const s = T.Be.S.get(l.id); if ([PL && PL.id, UE, SG].includes(l.id) || !s || s.stand !== 'offen') continue; const p0 = s.pleiten; s.pleiten = 1; an(T, l.tuer[0], l.tuer[1]); if (ok(T.Ar.annehmen(l.id))) { AR = l.id; break; } s.pleiten = p0; } if (!AR) f.push('Fall leer: Stelle'); }
  // Nachlauf der Gegenproben: Schwarzgeld in einer Kasse der Stadt (der Spieler bezahlt einen Einkauf mit Schwarzgeld, wie geld.js bezahle) und ein paar Lieder (Lied-Nummer)
  { const l = LAEDEN.find(l => l.id !== (PL && PL.id) && l.id !== UE); T.G.schoepfe('sp:bar', 50000, 'w', 'entwickler'); if (!T.G.buche('sp:bar', 'kasse:' + l.id, 40000, 'kauf', { wie: 'nur_schwarz' })) f.push('Fall leer: Schwarzgeld in der Kasse'); }
  if (T.Kk) { T.Kk.gitarre = true; an(T, MARKT[0], MARKT[1]); T.Kk.spiele(); T.W.laufe_echt(40); T.Kk.hoere_auf(); if (!(T.Kk.lied_nr > 0)) f.push('Fall leer: keine Lieder'); }
  schritt(T, 30);
  if (!T.Wi.lieferungen.length) f.push('Fall leer: keine offene Lieferung');
  an(T, 0, 0); if (T.Q) T.Q.drin = null;
  // in Welten mit Polizei: die Fahndung nach dem Überfall ist beendet (Speichern nur ohne Fahndung, A11a) – erst hier, nachdem alle Meldungen angekommen sind
  if (T.P) { T.P.fahndung.stufe = 0; T.P.fahndung.punkte = 0; }
  return { PL: PL && PL.id, UE, SG, AR };
}
let S0 = null, A0 = null, A0DATEI = null;   // Spielstand mit Stadt aus ST1 (für ST3–ST5)
// ---------- ST1 Hin und zurück (Gesamtwelt) ----------
{
  const f = []; let beleg = '';
  try {
    // Gegenproben (--a0): die Stadt in Bewegung kommt aus dem Stand, den der Vergleichslauf mit dem unveränderten Kern geschrieben hat – geladen mit dem unveränderten Kern;
    // gespeichert und geladen wird danach mit dem verfälschten (spart je Gegenprobe die 3 Spieltage; der Vergleichslauf prüft im selben Modus, F73)
    let T, x; const A0F = arg('--a0');
    if (A0F) { const q = JSON.parse(fs.readFileSync(A0F, 'utf8')); T = welt({ start: q.S.t }); const OR = require(path.join(DIR, 'spielstand.js')), r0 = new OR.Spielstand({ T, saat: SAAT }).lade(q.S); if (!ok(r0)) f.push('Fall leer: A0 ' + JSON.stringify(r0)); an(T, q.S.ort.x, q.S.ort.y); T.W.schritt(); x = q.x;
      // was der Stand nicht trägt, aber die Welt des Vergleichslaufs hatte: ein Namenloser beim Ticken gefragt (sonst sähe die Gegenprobe „auch Namenlose“ nichts)
      if (T.Wa) T.Wa.gefragt.set('n77', T.W.uhr.tag); }
    else { T = welt(); x = inBewegung(T, f, { mehr: true }); }
    const r = T.Sp.speichere({ entwickler: true }); if (!ok(r)) f.push('Speichern: ' + JSON.stringify(r));
    else { const S = r.stand; S0 = S; A0 = { T, z: stadtZahlen(T), summe: summe(T), x };
      if (!MUT && !A0F) { A0DATEI = path.join(os.tmpdir(), 'stadtstand-a0-' + process.pid + '.json'); fs.writeFileSync(A0DATEI, JSON.stringify({ S, x })); }
      if (!S.stadt || typeof S.stadt !== 'object') f.push('kein Block stadt im Spielstand'); else for (const k of SOLL.stadt) if (!(k in S.stadt) || S.stadt[k] === null) f.push('Stadt-Teil fehlt: ' + k);
      const B = welt({ start: S.t }), L = ladeSicher(B, kopie(S)); if (!ok(L)) f.push('Laden: ' + JSON.stringify(L));
      else { const zb = stadtZahlen(B); vergleiche(A0.z, zb, 'B', f);
        if (summe(B) !== A0.summe) f.push('Geld der Welt ' + summe(B) + ' statt ' + A0.summe);
        // die Fälle trugen etwas (F80): Pleite, Überfall, Erinnerung, Tonne, Flaschen, Händler, gefragt
        const sP = B.Be.S.get(x.PL), sU = B.Be.S.get(x.UE), LP = B.Wi.laeden.get(x.PL);
        if (!sP || sP.stand !== 'leer' || LP.auf !== null || LP.benannte.length || !sP.orig || !sP.orig.benannte.length) f.push('Pleite in B nicht da: ' + JSON.stringify(sP && nimm(sP, ['stand', 'pleiten'])));
        if (!sU || !(sU.vorsichtig_bis >= 0)) f.push('Überfall in B nicht da');
        if (!(A0.z.personen && A0.z.personen.length >= 2) || !(A0.z.geruecht[1] > 0)) f.push('Fall: Erinnerung leer');
        if (!(A0.z.fund.length && A0.z.flaschen.some(q => q[1] === 0) && A0.z.haendler.length && A0.z.gefragt.length === 1)) f.push('Fall: Fund/Flaschen/Händler/gefragt leer');
        if (!gleich(B.Be.S.get(x.SG).schutz, T.Be.S.get(x.SG).schutz) || !B.Be.S.get(x.SG).schutz) f.push('Schutzgeld in B anders');
        if (!B.Ar.stelle || B.Ar.stelle.id !== x.AR || B.Be.S.get(x.AR).pleiten !== 1) f.push('Stelle in B vor dem Lauf: ' + JSON.stringify(B.Ar.stelle));
        // B läuft weiter: eine Spielstunde ohne Absturz, Prüfungen 0
        B.W.laufe(H); pruefe0(B, f, 'B'); pruefe0(T, f, 'A');
        // die Stelle läuft nach dem Laden weiter (eine gespeicherte Pleite des Ladens ist keine neue – zweiter Prüfer, Befund 1)
        if (!B.Ar.stelle || B.Ar.stelle.id !== x.AR) f.push('Stelle der Arbeit nach dem Laden weg (' + x.AR + ', zuletzt ' + JSON.stringify(B.Ar.zuletzt) + ')');
        beleg = 'Stadt gleich: ' + A0.z.toepfe.length + ' Töpfe, ' + A0.z.laeden.length + ' Läden (Pleite ' + x.PL + ', Überfall ' + x.UE + '), ' + A0.z.haeuser.length + ' Häuser, ' + A0.z.benannte.length + ' Benannte, ' +
          A0.z.wi.lieferungen.length + ' Lieferungen, ' + A0.z.personen.length + ' Personen, Gerücht, ' + A0.z.fund.length + ' Tonnen, Flaschen, ' + A0.z.haendler.length + ' Händler; Geld der Welt gleich (' + (A0.summe / 100).toFixed(2) + ' DM)'; } }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg);
}
// ---------- ST2 Gleichlauf (Welt ohne Zufall) – in den Gegenproben als letzte (die teuerste) ----------
function st2() {
  const f = []; let beleg = '';
  try {
    const nur = SOLL.gleichlauf_nur, A = welt({ nur }); const x = inBewegung(A, f);
    // bis Tag 33, 19:30 warten: ein Monatswechsel vor dem Speichern (Monats-Stände, Lohnanteil, Not, Neueröffnung nach der Pleite – Nachlauf der Gegenproben) und die 6 Stunden gehen über Mitternacht (zweiter Prüfer, Befund 16)
    // ein Laden in Not: am Tag 29 bis auf 10 DM abgeschöpft (Entwickler-Abfluss) – an den Tagen danach zählt er Not-Tage, beim Monatswechsel (Tag 30) einen Not-Monat (wirtschaft.js laden_monat)
    { const t = A.W.uhr.t; A.W.laufe(Math.max(0, 29 * TAG - t)); const l = LAEDEN.find(l => { const s_ = A.Be.S.get(l.id); return s_ && s_.handel && s_.stand === 'offen' && l.id !== x.PL && l.id !== x.UE; }), K = A.G.stand('kasse:' + l.id); if (K.s + K.w > 1000) A.G.vernichte(K.id, K.s + K.w - 1000, 'entwickler', { wie: 'sauber_zuerst' }); }
    { const t = A.W.uhr.t, z = 33 * TAG + 19.5 * H; A.W.laufe(Math.max(0, z - t)); const fl = { monat: A.Wi.monat >= 1, neu: [...A.Be.S.values()].some(s => s.u_basis > 0), not: [...A.Be.S.values()].some(s => s.not_tage > 0), not_monat: [...A.Wi.laeden.values()].some(L => L.z.not > 0) }; if (Object.values(fl).some(v => !v)) f.push('Fall leer vor dem Speichern: ' + JSON.stringify(fl)); }
    const tag0 = Math.floor(A.W.uhr.t / TAG), r = A.Sp.speichere({ entwickler: true }); if (ok(r) && Math.floor(r.stand.t / TAG) !== tag0 + 1) f.push('Fall: Speichern ging nicht über Mitternacht'); if (!ok(r)) f.push('Speichern: ' + JSON.stringify(r));
    else { const S = r.stand, B = welt({ nur, start: S.t }), L = ladeSicher(B, kopie(S)); if (!ok(L)) f.push('Laden: ' + JSON.stringify(L));
      else { an(B, A.W.spieler.x, A.W.spieler.y); vergleiche(stadtZahlen(A), stadtZahlen(B), 'gleich nach dem Laden', f);
        // beide Welten laufen dieselbe Zeit in Abschnitten; nach jedem Abschnitt wird verglichen (der erste Unterschied zeigt das vergessene Feld)
        const ms = Date.now(); let tage = 0, erste = null;
        for (const d of [1, 4, 10, 25, SOLL.gleichlauf_tage]) { A.W.laufe((d - tage) * TAG); B.W.laufe((d - tage) * TAG); tage = d; const g = []; vergleiche(stadtZahlen(A), stadtZahlen(B), 'nach ' + d + ' Tagen', g); if (g.length && !erste) erste = g; if (g.length) break; }
        if (erste) f.push(...erste.slice(0, 4));
        const sP = B.Be.S.get(x.PL); if (!sP || sP.stand !== 'offen' || sP.pleiten < 1) f.push('Fall: der Laden nach der Pleite ist nicht wieder offen (' + JSON.stringify(sP && nimm(sP, ['stand', 'pleiten', 'leer_seit'])) + ')');
        if (Math.floor(B.W.uhr.t / (30 * TAG)) - Math.floor(S.t / (30 * TAG)) < 1) f.push('Fall: kein Monatswechsel');
        pruefe0(B, f, 'B');
        beleg = 'A und B ' + SOLL.gleichlauf_tage + ' Spieltage gleich (' + stadtZahlen(B).toepfe.length + ' Töpfe, Pleite ' + x.PL + ' wieder offen, Überfall ' + x.UE + '; ' + ((Date.now() - ms) / 1000).toFixed(0) + ' s)'; } }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg);
}
if (!MUT) st2();
// ---------- ST3 Laden prüft die Stadt ----------
{
  const f = []; let n = 0;
  try {
    if (!S0 || !S0.stadt) f.push('Fall leer (ST1)'); else {
      const Z = S0.stadt, sp = S0.teile;
      // jeder Fall: Kopie verfälschen, Siegel neu (sonst lehnt schon das Siegel ab), in eine frische Welt laden → abgelehnt mit Grund „…stadt…“, Welt unverändert
      const B3 = welt({ start: S0.t }), B3p = B3.W.pruefsumme(), B3z = stadtZahlen(B3);
      const nein = (name, aendere, grund) => { if (MUT && f.length) return;
        const J = kopie(S0); let gemacht; try { gemacht = aendere(J.stadt, J); } catch (e) { f.push('Fall ' + name + ' wirft: ' + e.message); return; } if (gemacht === false) { f.push('Fall leer: ' + name); return; }
        // eine frische Welt für alle Fälle: ein abgelehnter Stand ändert nichts (genau das wird je Fall geprüft); lädt einer doch, sind alle späteren Fälle ohnehin rot
        J.siegel = SPK.siegel(J); const B = B3, p0 = B3p, z0 = B3z, r = ladeSicher(B, J); n++;
        if (ok(r) || !String(r.grund).startsWith(grund || 'kaputt:stadt')) f.push(name + ': ' + JSON.stringify(r));
        if (B.W.pruefsumme() !== p0 || !gleich(stadtZahlen(B), z0)) f.push(name + ': Welt verändert');
        // der Spieler-Teil darf auch nicht geschrieben sein (Bargeld des Stands ist viel größer als das Startgeld der frischen Welt)
        const bar = B.G.stand('sp:bar'), sb = sp.geld.toepfe.find(t => t.id === 'sp:bar'); if (gleich([bar.s, bar.w], [sb.s, sb.w])) f.push(name + ': Spieler-Teil trotzdem geschrieben');
      };
      const topf = (Zs, pre) => Zs.geld.toepfe.find(t => t[0].startsWith(pre));
      nein('Kopf: stadt ist eine Zahl', (z, J) => { J.stadt = 5; }, 'kaputt:stadt');
      for (const k of SOLL.stadt) nein('Teil fehlt: ' + k, z => { delete z[k]; }, 'fehlt:stadt.' + k);
      for (const k of SOLL.stadt) nein('Teil null bei vorhandenem Kern: ' + k, z => { z[k] = null; }, 'kaputt:stadt.' + k);
      // Geld
      nein('Geld: unbekannter Topf', z => { z.geld.toepfe.push(['kasse:XYZ', 0, 0]); }, 'kaputt:stadt.geld');
      nein('Geld: Topf des Spielers im Stadt-Teil', z => { z.geld.toepfe.push(['sp:bar', 100, 0]); }, 'kaputt:stadt.geld');
      nein('Geld: Topf fehlt', z => { z.geld.toepfe.splice(z.geld.toepfe.findIndex(t => t[0].startsWith('kasse:')), 1); }, 'kaputt:stadt.geld');
      nein('Geld: Topf doppelt', z => { z.geld.toepfe.push(topf(z, 'kasse:').slice()); }, 'kaputt:stadt.geld');
      nein('Geld: negativ', z => { topf(z, 'hh:')[1] = -5; }, 'kaputt:stadt.geld');
      nein('Geld: Bruch-Pfennig', z => { topf(z, 'kasse:')[1] += 0.5; }, 'kaputt:stadt.geld');
      nein('Geld: Monat kein Ganzes', z => { z.geld.monat = 'x'; }, 'kaputt:stadt.geld');
      // Wirtschaft
      const lad = (z, id) => z.wirtschaft.laeden.find(l => l.id === (id || A0.x.UE));
      nein('Wirtschaft: Laden fehlt', z => { z.wirtschaft.laeden.pop(); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Laden doppelt', z => { z.wirtschaft.laeden.push(kopie(z.wirtschaft.laeden[0])); z.wirtschaft.laeden.splice(1, 1); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Laden unbekannt', z => { z.wirtschaft.laeden[0].id = 'L999X'; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Ware-Liste kürzer', z => { const l = z.wirtschaft.laeden.find(l => l.ware.length >= 1); l.ware.pop(); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Bestand negativ', z => { const l = z.wirtschaft.laeden.find(l => l.ware.length >= 1); l.ware[0].bestand = -1; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Plätze negativ', z => { lad(z).ap = -1; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Nachfrage Bruch', z => { lad(z).nachfrage = 0.5; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: leerer Laden offen', z => { lad(z, A0.x.PL).auf = 1; }, 'kaputt:stadt');
      nein('Wirtschaft: offener Laden zu', z => { lad(z).auf = 0; }, 'kaputt:stadt');
      nein('Wirtschaft: Angestellter doppelt', z => { const a = z.wirtschaft.laeden.find(l => l.benannte.length); const b = z.wirtschaft.laeden.find(l => l !== a && l.auf); b.benannte.push(a.benannte[0]); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Angestellter unbekannt', z => { z.wirtschaft.laeden.find(l => l.auf).benannte.push('P_X'); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Arbeitsplatz ohne Eintrag im Laden', z => { const b = z.wirtschaft.benannte.find(b => !b.arbeit); b.arbeit = A0.x.UE; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Lieferung an unbekannten Laden', z => { z.wirtschaft.lieferungen[0][1] = 'L999X'; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Lieferung unbekannte Ware', z => { z.wirtschaft.lieferungen[0][2] = 99; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Lieferungen nicht nach Zeit', z => { const L = z.wirtschaft.lieferungen; if (L.length < 2 || L[0][0] === L[L.length - 1][0]) return false; L.reverse(); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Minute nach dem Spielstand', z => { z.wirtschaft.minute = Math.floor(S0.t / 60) + 5; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Haus fehlt', z => { z.wirtschaft.haeuser.pop(); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Benannter fehlt', z => { z.wirtschaft.benannte.pop(); }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Lohnanteil über 1', z => { z.wirtschaft.poolAnteil = 1.5; }, 'kaputt:stadt.wirtschaft');
      // Betriebe
      const bet = (z, id) => z.betriebe.S.find(s => s.id === id);
      nein('Betriebe: Stand unbekannt', z => { bet(z, A0.x.UE).stand = 'zu'; }, 'kaputt:stadt.betriebe');
      nein('Betriebe: leer ohne Zustand vor der Pleite', z => { bet(z, A0.x.PL).orig = null; }, 'kaputt:stadt.betriebe');
      nein('Betriebe: Pleiten negativ', z => { bet(z, A0.x.UE).pleiten = -1; }, 'kaputt:stadt.betriebe');
      nein('Betriebe: Betrieb fehlt', z => { z.betriebe.S.pop(); }, 'kaputt:stadt.betriebe');
      nein('Betriebe: Zustand vor der Pleite mit unbekanntem Angestellten', z => { bet(z, A0.x.PL).orig.benannte.push('P_X'); }, 'kaputt:stadt.betriebe');
      nein('Betriebe: eigener Betrieb leer', (z, J) => { const id = A0.x.PL; J.teile.betriebe.eigen.push(id); }, 'kaputt:');
      // Leute
      nein('Leute: Gerücht falsche Länge', z => { z.leute.geruecht.pop(); }, 'kaputt:stadt.leute');
      nein('Leute: Gerücht über der Grenze', z => { z.leute.geruecht[1] = 101; }, 'kaputt:stadt.leute');
      nein('Leute: Gerücht negativ', z => { z.leute.geruecht[1] = -1; }, 'kaputt:stadt.leute');
      nein('Leute: unbekannte Person', z => { z.leute.personen[0].id = 'N0001'; }, 'kaputt:stadt.leute');
      nein('Leute: Person doppelt', z => { z.leute.personen.push(kopie(z.leute.personen[0])); }, 'kaputt:stadt.leute');
      nein('Leute: Erinnerung keine Zahl', z => { z.leute.personen[0].mag = 'viel'; }, 'kaputt:stadt.leute');
      nein('Leute: Weitersagen an Unbekannte', z => { z.leute.weitersagen.push(['P_X', 1, 'gruss']); }, 'kaputt:stadt.leute');
      // Fund, Kleinkram, Ware, Flohmarkt
      nein('Fund: unbekannte Tonne', z => { z.fund.offen.push(['T_XYZ', z.fund.offen[0][1]]); }, 'kaputt:stadt.fund');
      nein('Fund: Rest kein Stück', z => { z.fund.offen[0][1].rest = [5]; }, 'kaputt:stadt.fund');
      nein('Fund: Zeit nach dem Spielstand', z => { z.fund.offen[0][1].seit = S0.t + 10; }, 'kaputt:stadt.fund');
      nein('Kleinkram: unbekannte Stelle', z => { z.kleinkram.stellen[0][0] = 'Q_X'; }, 'kaputt:stadt.kleinkram');
      nein('Kleinkram: Flaschen über der Grenze', z => { z.kleinkram.stellen[0][1] = 99; }, 'kaputt:stadt.kleinkram');
      nein('Kleinkram: Stelle fehlt', z => { z.kleinkram.stellen.pop(); }, 'kaputt:stadt.kleinkram');
      nein('Ware: gefragt unbekannte Person', z => { z.ware.gefragt.push(['P_X', 1]); }, 'kaputt:stadt.ware');
      nein('Ware: gefragt Namenloser', z => { z.ware.gefragt.push(['n77', 1]); }, 'kaputt:stadt.ware');
      nein('Flohmarkt: Angebot falscher Länge', z => { z.flohmarkt.H[0][2].pop(); }, 'kaputt:stadt.flohmarkt');
      nein('Flohmarkt: Preis unter der Grenze', z => { z.flohmarkt.H[0][2][0][0] = 0; }, 'kaputt:stadt.flohmarkt');
      nein('Flohmarkt: unbekannter Stand', z => { z.flohmarkt.H[0][0] = 'X99'; }, 'kaputt:stadt.flohmarkt');
      nein('Flohmarkt: Tag des Händlers anders als der Spieltag', z => { z.flohmarkt.tag = Math.floor(S0.t / TAG) - 1; }, 'kaputt:stadt.flohmarkt');
      // Fassung 4: Fälle nach dem zweiten Prüfer (Befunde 2–8, Varianten V1–V17)
      const heute = Math.floor(S0.t / TAG), mm = Math.floor(S0.t / 60), mon = Math.floor(heute / 30), mitW = z => z.wirtschaft.laeden.find(l => l.ware.some(x => x.bestellt > 0));
      nein('Geld: Kasse eines Ladens, den es nicht gibt', z => { z.geld.toepfe.push(['kasse:L999X', 100, 0]); }, 'kaputt:stadt.geld');
      nein('Geld: Monat leer', z => { z.geld.monat = null; }, 'kaputt:stadt.geld');
      nein('Wirtschaft: Tag des Ladens nach dem Spielstand', z => { lad(z).tag = heute + 1; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Monat des Ladens nach dem Spielstand', z => { lad(z).mon = mon + 1; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Kennung eines Hauses', z => { z.wirtschaft.haeuser[3][0] = 'G_X'; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Kennung eines Benannten', z => { const b = z.wirtschaft.benannte.find(b => !b.arbeit); b.id = 'P_X'; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Liefermenge 0', z => { const e = z.wirtschaft.lieferungen[0]; e[3] = 0; z.wirtschaft.laeden.find(l => l.id === e[1]).ware[e[2]].bestellt = 0; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Monat nach dem Spielstand', z => { z.wirtschaft.monat = mon + 1; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Minute leer', z => { z.wirtschaft.minute = null; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Lieferung ohne Bestellung', z => { const e = z.wirtschaft.lieferungen[0]; z.wirtschaft.laeden.find(l => l.id === e[1]).ware[e[2]].bestellt = 0; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Bestellung ohne Lieferung', z => { const e = z.wirtschaft.lieferungen.shift(); if (!e) return false; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Lieferung mit anderer Menge', z => { z.wirtschaft.lieferungen[0][3] += 1; }, 'kaputt:stadt.wirtschaft');
      nein('Wirtschaft: Lieferung doppelt', z => { z.wirtschaft.lieferungen.push(z.wirtschaft.lieferungen[z.wirtschaft.lieferungen.length - 1].slice()); }, 'kaputt:stadt.wirtschaft');
      nein('Quer: Markt-Topf ungleich Nachfrage', z => { lad(z).nachfrage += 100; }, 'kaputt:stadt');
      nein('Quer: leerer Laden mit Plätzen', z => { lad(z, A0.x.PL).ap = 2; }, 'kaputt:stadt');
      nein('Quer: leerer Laden mit Kosten', z => { lad(z, A0.x.PL).fix_pf = 100; }, 'kaputt:stadt');
      nein('Quer: leerer Laden mit Schutzgeld', (z, J) => { J.teile.betriebe.schutz.push([A0.x.PL, { woche_pf: 25000, offen_pf: 0, seit: heute }]); J.teile.betriebe.schutz.sort((a, b) => (a[0] < b[0] ? -1 : 1)); }, 'kaputt:');
      nein('Betriebe: Überfall nach dem Spielstand', z => { bet(z, A0.x.UE).ueberfall_mm = mm + 10; }, 'kaputt:stadt.betriebe');
      nein('Betriebe: offen mit Zustand vor der Pleite', z => { bet(z, A0.x.UE).orig = kopie(bet(z, A0.x.PL).orig); }, 'kaputt:stadt.betriebe');
      nein('Betriebe: Tag nach dem Spielstand', z => { z.betriebe.tag = heute + 1; }, 'kaputt:stadt.betriebe');
      nein('Betriebe: Tag leer', z => { z.betriebe.tag = null; }, 'kaputt:stadt.betriebe');
      nein('Betriebe: Plätze vor der Pleite negativ', z => { bet(z, A0.x.PL).orig.ap = -1; }, 'kaputt:stadt.betriebe');
      nein('Leute: Tag nach dem Spielstand', z => { z.leute.tag = heute + 1; }, 'kaputt:stadt.leute');
      nein('Leute: Tag leer', z => { z.leute.tag = null; }, 'kaputt:stadt.leute');
      nein('Leute: kennt keine Wahrheit', z => { z.leute.personen[0].kennt = 'ja'; }, 'kaputt:stadt.leute');
      nein('Leute: Hörensagen keine Wahrheit', z => { z.leute.personen[0].hoerensagen = 1; }, 'kaputt:stadt.leute');
      nein('Leute: letzter Vorfall nach dem Spielstand', z => { const p = z.leute.personen.find(p => p.letzter); p.letzter.t = S0.t + 100; }, 'kaputt:stadt.leute');
      nein('Leute: Profil ohne Angst', z => { const p = z.leute.personen.find(p => p.profil); delete p.profil.angst; }, 'kaputt:stadt.leute');
      nein('Leute: Profil Angst über 100', z => { const p = z.leute.personen.find(p => p.profil); p.profil.angst = 140; }, 'kaputt:stadt.leute');
      nein('Fund: Sperrmüll an einem Haus, das es nicht gibt', z => { z.fund.offen.push(['SX_X_' + heute, kopie(z.fund.offen[0][1])]); }, 'kaputt:stadt.fund');
      nein('Fund: Tonne doppelt', z => { z.fund.offen.push(kopie(z.fund.offen[0])); }, 'kaputt:stadt.fund');
      nein('Fund: Tonträger ohne Nummer', z => { z.fund.offen[0][1].rest.push({ art: 'tontraeger', wert_pf: 200 }); }, 'kaputt:stadt.fund');
      nein('Kleinkram: Tag nach dem Spielstand', z => { z.kleinkram.tag = heute + 1; }, 'kaputt:stadt.kleinkram');
      nein('Kleinkram: Tag leer', z => { z.kleinkram.tag = null; }, 'kaputt:stadt.kleinkram');
      nein('Kleinkram: Lied-Nummer negativ', z => { z.kleinkram.lied_nr = -1; }, 'kaputt:stadt.kleinkram');
      nein('Ware: gefragt nach dem Spielstand', z => { z.ware.gefragt[0][1] = heute + 1; }, 'kaputt:stadt.ware');
      nein('Flohmarkt: Preis über dem Anfangspreis', z => { z.flohmarkt.H[0][2][0][0] = 99999900; }, 'kaputt:stadt.flohmarkt');
      nein('Flohmarkt: verkauft keine Wahrheit', z => { z.flohmarkt.H[0][2][0][1] = 1; }, 'kaputt:stadt.flohmarkt');
      nein('Flohmarkt: Ablehnungen über der Geduld', z => { z.flohmarkt.H[0][1] = 4; }, 'kaputt:stadt.flohmarkt');
    }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[2], !f.length && n >= 100, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : n + ' verfälschte Stände abgelehnt, Welt jedes Mal unverändert (Spieler-Teil nicht geschrieben)');
}
// ---------- ST4 Alte Stände und Siegel ----------
{
  const f = [];
  try {
    if (!S0 || !S0.stadt) f.push('Fall leer (ST1)'); else {
      // ohne stadt (Stand aus A11a): lädt, Spieler wie gespeichert, Stadt wie in einer frischen Welt
      const J = kopie(S0); delete J.stadt; J.siegel = SPK.siegel(J); const B = welt({ start: S0.t }), C = welt({ start: S0.t }), r = ladeSicher(B, J);
      if (!ok(r)) f.push('alter Stand ohne Stadt: ' + JSON.stringify(r)); else { const zb = stadtZahlen(B), zc = stadtZahlen(C); const sp = new Set(S0.teile.geld.toepfe.map(t => t.id));
        // Töpfe der Stadt wie frisch; Kassen eigener Betriebe gehören der Stadt, der Spieler-Teil ändert sie nicht
        vergleiche(zc, zb, 'alter Stand', f); const bar = B.G.stand('sp:bar'), sb = S0.teile.geld.toepfe.find(t => t.id === 'sp:bar'); if (bar.s !== sb.s || bar.w !== sb.w) f.push('alter Stand: Bargeld ' + JSON.stringify([bar.s, bar.w])); if (!sp.size) f.push('Fall leer'); }
      // von Hand geänderte Stadt ohne neues Siegel → abgelehnt
      { const J2 = kopie(S0), k = J2.stadt.geld.toepfe.find(t => t[0].startsWith('kasse:')); k[1] += 100; const B2 = welt({ start: S0.t }), p0 = B2.W.pruefsumme(), r2 = ladeSicher(B2, J2); if (ok(r2) || r2.grund !== 'kaputt:siegel') f.push('Stadt von Hand geändert: ' + JSON.stringify(r2)); if (B2.W.pruefsumme() !== p0) f.push('Siegel: Welt verändert'); }
      // Spieler-Teil kaputt → nichts geschrieben, auch die Stadt nicht
      { const J3 = kopie(S0); J3.teile.kleinkram.beutel = 9999; J3.siegel = SPK.siegel(J3); const B3 = welt({ start: S0.t }), z0 = stadtZahlen(B3), r3 = ladeSicher(B3, J3); if (ok(r3) || r3.grund !== 'kaputt:kleinkram') f.push('Spieler-Teil kaputt: ' + JSON.stringify(r3)); if (!gleich(stadtZahlen(B3), z0)) f.push('Spieler-Teil kaputt: Stadt trotzdem geschrieben'); }
      // das Siegel deckt die Stadt: Siegel des Stands ohne Stadt ≠ Siegel mit Stadt
      { const J4 = kopie(S0); delete J4.stadt; if (SPK.siegel(J4) === SPK.siegel(S0)) f.push('Siegel deckt die Stadt nicht'); }
    }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'Stand ohne Stadt lädt (Stadt frisch, Spieler wie gespeichert); geänderte Stadt → Siegel; kaputter Spieler-Teil → Stadt nicht geschrieben; Siegel deckt die Stadt');
}
// ---------- ST5 Geld ----------
{
  const f = [];
  try {
    if (!S0 || !A0) f.push('Fall leer (ST1)'); else {
      const B1 = welt({ start: S0.t }), B2 = welt({ start: S0.t }), g0 = kopie(B1.G.bilanz);
      const r1 = ladeSicher(B1, kopie(S0)), r2 = ladeSicher(B2, kopie(S0)); if (!ok(r1) || !ok(r2)) f.push('Laden: ' + JSON.stringify([r1, r2]));
      else {
        // jedes Pfennig da, wo es in A war: je Topf (Stadt und Spieler) sauber und schwarz
        const ta = new Map([...A0.T.G.toepfe()].map(t => [t.id, [t.s, t.w]])); let n = 0;
        for (const t of B1.G.toepfe()) { const a = ta.get(t.id); if (!a) { if (t.s + t.w) f.push('Topf nur in B mit Geld: ' + t.id); continue; } if (a[0] !== t.s || a[1] !== t.w) { if (n++ < 3) f.push('Topf ' + t.id + ' ' + JSON.stringify([t.s, t.w]) + ' statt ' + JSON.stringify(a)); } }
        for (const [id, a] of ta) if ((a[0] + a[1]) && !B1.G.stand(id)) f.push('Topf fehlt in B: ' + id);
        if (summe(B1) !== A0.summe) f.push('Summe ' + summe(B1) + ' statt ' + A0.summe);
        const p = B1.G.pruefe(); if (Object.values(p).some(v => v)) f.push('geld.pruefe ' + JSON.stringify(p));
        // Geld entsteht beim Laden nur als Startgeld und geht nur an den Entwickler-Abfluss (Quellen/Senken der Bilanz: nur sauber/schwarz der Buchungen, keine Wäsche)
        if (B1.G.bilanz.gewaschen !== g0.gewaschen || B1.G.bilanz.verschmutzt !== g0.verschmutzt) f.push('Laden wusch oder verschmutzte Geld: ' + JSON.stringify(B1.G.bilanz));
        schritt(B1, 30); schritt(B2, 30); if (B1.W.pruefsumme() !== B2.W.pruefsumme()) f.push('zwei Ladungen, verschiedene Prüfsummen');
        // der Stand bleibt nach dem Laden unberührt: die Welt hält keine Verweise auf ihn (zweiter Prüfer, Befund 18)
        { const J = kopie(S0), vor = JSON.stringify(J), B3 = welt({ start: S0.t }); if (!ok(ladeSicher(B3, J))) f.push('Laden J'); else {
          for (const o of B3.Fd.offen.values()) o.rest.push({ art: 'kram', wert_pf: 1 }); for (const r of B3.N2.ben.values()) { r.bezeugt.push({ art: 'x', t: 0 }); if (r.letzter) r.letzter.t = 0; if (r.profil) r.profil.angst = 1; }
          for (const L of B3.Wi.laeden.values()) L.ware.forEach(x => { x.bestand += 1; }); B3.N2.weitersagen.forEach(x => { x[1] = 0; }); B3.Wi.lieferungen.forEach(e => { e.menge = 1; }); for (const s of B3.Be.S.values()) if (s.orig) s.orig.ap = 99;
          if (JSON.stringify(J) !== vor) f.push('der geladene Stand ändert sich mit der Welt (Verweis)'); } }
      }
    }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'jeder Topf der Welt (Stadt und Spieler) sauber und schwarz wie in A; Summe gleich; geld.pruefe 0; nichts gewaschen; zwei Ladungen gleiche Prüfsumme');
}

if (MUT) st2();
erg.sort((a, b) => PRUEF.indexOf(a.name) - PRUEF.indexOf(b.name));
const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-stadtstand-mutationen.cjs'))) {
  const NL = process.env.NACHLAUF ? fs.readFileSync(process.env.NACHLAUF, 'utf8').split('\n').filter(Boolean) : null;
  const MU = require('./k3-stadtstand-mutationen.cjs').filter(x => !NL || NL.includes(x[0])), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stadtstand-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-stadtstand-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('gesamt.js') ? '--gesamt' : '--kern', fdat, '--mutation', '--a0', A0DATEI]); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt|LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    // zwei Kinder zugleich: die Gesamtwelt braucht je rund 1,5 GB (LA9 d; vorher free -m)
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, NL ? 'art/karte3/stadtstand-gegenproben-nachlauf.txt' : 'art/karte3/stadtstand-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
