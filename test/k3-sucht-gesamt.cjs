// THE BLOCK – Prüfung Sucht A10a in der Gesamtwelt (Paket A10a, Ausbau-Lauf 12 der Spur A, 29.11.2026, Auftrag 2026-11-29-0602-ausbau-a; Bauzettel docs/plan/bauzettel-sucht-ab.md).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „raucht“ und „kauft Kippen“ mit dem echten Geld, der echten Wirtschaft und den Betrieben,
// Polizei II (Gewahrsam), dem eigenen Auto und den Fahrgast-Kernen in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Vor der Verknüpfung geschrieben; Ausgangswert am Zusammenbau ohne Sucht: art/karte3/sucht-gesamt-ausgangswert.txt. Daten: D der Probe-Spieldatei Gamedesign (F58) plus
// keine eigenen Daten, je Welt eine eigene Kopie (F71). Sollwerte in SOLL (F66). Aufruf: node test/k3-sucht-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GS1 Sucht in der Gesamtwelt', 'GS2 Gewahrsam der Polizei II', 'GS3 im eigenen Auto und als Fahrgast', 'GS4 Gleichlauf und unberührt'];
const SOLL = { spielsek: 30, schachtel_pf: 500, stueck: 19 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund'), FM: lade('flohmarkt'), TF: lade('telefon') };
  if (fs.existsSync(path.join(DIR, 'sucht.js'))) M.SU = lade('sucht');
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const lies = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMD = lies('art/karte3/immobilien-daten.json'), FDS = lies('art/karte3/fund-daten.json'), FMS = lies('art/karte3/flohmarkt-daten.json');
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS) }), D0 = neueD(), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Sucht A10a in der Gesamtwelt (test/k3-sucht-gesamt.cjs) ===');
const saat = 7, START = TAG + 11 * 3600;
function welt(o = {}) { const T = GS.baue(o.ohne ? Object.assign({}, M, { SU: undefined }) : M, neueD(), { saat, start: START }); T.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 }; return T; }
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const bar = T => T.G.stand('sp:bar').s + T.G.stand('sp:bar').w;
const ok = r => !!(r && r.ok);
const KI = D0.k3w.laeden.filter(l => l.art === 'kiosk' && l.tuer).sort((a, b) => (a.id < b.id ? -1 : 1));
const offenerKiosk = T => KI.find(l => { const L = T.Wi.laeden.get(l.id), t = T.W.uhr.t, d = Math.floor(t / TAG); return T.Wi.offen(L, d, (t - d * TAG) / 60) && (!T.Be || T.Be.S.get(l.id).stand === 'offen'); });
const vor = (T, l) => { T.W.spieler.x = l.tuer[0]; T.W.spieler.y = l.tuer[1]; const X = T.Wi && T.Wi.laeden.get(l.id), x = X && X.ware && X.ware.find(q => q.n === 'Schachtel Zigaretten'); if (x && x.bestand < 3) x.bestand = 3; };   // Einrichten: etwas Lager (kein Sollwert)
// ---------- GS1 angemeldet, Kauf am Kiosk der echten Wirtschaft (Kasse), Rauchen, Pleite der echten Betriebe ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Su) f.push('Sucht ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.SU)');
  else {
    if (!T.W.systeme.some(e => e.name === 'sucht' && e.s === T.Su)) f.push('nicht in der Welt angemeldet');
    spielmin(T, 1); const K = offenerKiosk(T); if (!K) f.push('Fall leer: kein offener Kiosk'); else {
      const L = T.Wi.laeden.get(K.id), k0 = T.G.stand(L.kasse), kv = k0.s + k0.w, b0 = bar(T); vor(T, K); const n0 = T.Su.kippen, r = T.Su.kaufe(K.id), k1 = T.G.stand(L.kasse);
      if (!ok(r) || b0 - bar(T) !== r.pf || k1.s + k1.w - kv !== r.pf || !(r.pf >= SOLL.schachtel_pf) || T.Su.kippen !== n0 + SOLL.stueck) f.push('Kauf: ' + JSON.stringify(r) + ' Bargeld −' + (b0 - bar(T)) + ' Kasse +' + (k1.s + k1.w - kv));
      const R = T.Su.rauche(); spielmin(T, 1); if (!ok(R) || T.Su.lage().zustand !== 'ruhig') f.push('Rauchen: ' + JSON.stringify(R));
      const K2 = KI.find(l => l.id !== K.id && T.Be.pleite_erzwingen(l.id).ok); if (!K2) f.push('Fall leer: Pleite'); else { vor(T, K2); const q = T.Su.kaufe(K2.id); if (q.ok || q.grund !== 'zu') f.push('nach der Pleite: ' + JSON.stringify(q)); }
      // ein Laden der Verkaufs-Arten, dessen Tür über 8,2 m von der Mitte liegt: an der Tür kaufen geht (Türen aus D.k3w)
      const ARTEN = Object.keys(D0.k3wt.arten).filter(a => (D0.k3wt.arten[a].waren || []).some(w => w[0] === M.SU.REGELN.ware)), TW = D0.k3w.laeden.filter(l => ARTEN.includes(l.art) && l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 8.2).sort((a, b) => (a.id < b.id ? -1 : 1))
        .find(l => { const X = T.Wi.laeden.get(l.id), t = T.W.uhr.t, d = Math.floor(t / TAG); return T.Wi.offen(X, d, (t - d * TAG) / 60) && T.Be.S.get(l.id).stand === 'offen'; });
      if (!TW) f.push('Fall leer: kein offener Laden mit Tür über 8,2 m'); else { T.Su.kippen = 0; vor(T, TW); const q = T.Su.kaufe(TW.id); if (!ok(q)) f.push('an der Tür von ' + TW.id + ' (' + TW.art + '): ' + JSON.stringify(q)); }
      beleg = 'Schachtel am Kiosk ' + K.id + ': Preis der Wirtschaft vom Bargeld in dessen Kasse, ' + T.Su.kippen + ' Kippen; nach der Pleite eines Kiosks dort zu';
    }
    spielmin(T, 1); if (Object.values(T.G.pruefe()).some(v => v) || Object.values(T.Su.pruefe()).some(v => v)) f.push('Prüfung Geld/Sucht');
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}
// ---------- GS2 Gewahrsam der echten Polizei II: weder Kaufen noch Rauchen ----------
{
  const f = [];
  const T = welt(); if (!T.Su || !T.Q || !T.P) f.push('Fall leer'); else {
    spielmin(T, 1); const s = T.W.spieler, Tt = T.P.tat({ nr: 'gs', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); spielmin(T, 1); T.Q.festnahme(); spielmin(T, 1);
    if (!T.Q.gewahrsam) f.push('Fall leer: keine Festnahme'); else { const a = T.Su.rauche(); if (a.ok || a.grund !== 'gewahrsam') f.push('Rauchen im Gewahrsam: ' + JSON.stringify(a)); const K = offenerKiosk(T); if (K) { vor(T, K); const b = T.Su.kaufe(K.id); if (b.ok || b.grund !== 'gewahrsam') f.push('Kauf im Gewahrsam: ' + JSON.stringify(b)); } }
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im Gewahrsam der Polizei II weder Rauchen noch Kaufen');
}
// ---------- GS3 im eigenen Auto erlaubt, als Fahrgast (Bus, Bahn, Taxi) nicht ----------
{
  const f = [];
  const T = welt(); if (!T.Su) f.push('Fall leer'); else {
    spielmin(T, 1); for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Su.rauche(); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast: ' + JSON.stringify(r)); }
    T.auto = { id: 'A1', farbe: 0, v: 5 }; const r = T.Su.rauche(); const K = offenerKiosk(T); let q = null; if (K) { vor(T, K); T.Su.kippen = 0; q = T.Su.kaufe(K.id); } T.auto = null; if (!ok(r)) f.push('im eigenen Auto rauchen: ' + JSON.stringify(r)); if (!q || q.ok || q.grund !== 'im_auto') f.push('im eigenen Auto kaufen: ' + JSON.stringify(q));
    { const K2 = offenerKiosk(T); if (K2) { vor(T, K2); T.Su.kippen = 0; const ag = T.Q.drin; T.Q.drin = { art: 'unterschlupf', id: 'gs' }; const d = T.Su.kaufe(K2.id); T.Q.drin = ag; if (d.ok || d.grund !== 'drinnen') f.push('drinnen kaufen: ' + JSON.stringify(d)); } }
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im eigenen Auto rauchen, aber nicht kaufen; drinnen nicht kaufen; als Fahrgast in Bus, Bahn, Taxi nicht rauchen');
}
// ---------- GS4 Gleichlauf und unberührt ----------
{
  const f = []; let s1 = null;
  const lauf = o => { const T = welt(o); spielmin(T, 10); if (T.Su && o.rauche) T.Su.rauche(); spielmin(T, 5); return T; };
  const A = lauf({ rauche: true }), B = lauf({ rauche: true }); if (!A.Su) f.push('Fall leer'); else { s1 = A.W.pruefsumme(); if (s1 !== B.W.pruefsumme()) f.push('zwei gleiche Welten: andere Prüfsumme'); }
  const C = lauf({}), O = lauf({ ohne: true }); let ab = 0; for (const t of O.G.toepfe()) { const u = C.G.stand(t.id); if (!u || u.s !== t.s || u.w !== t.w) ab++; } if (ab) f.push(ab + ' Töpfe anders mit Sucht ohne Handlung');
  if (O.Su) f.push('Welt ohne Kern hat eine Sucht');
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + s1 + '; ohne Handlung alle Töpfe wie ohne Kern');
}
const gruen = erg.filter(e => e.ok).length;
const MU = [
  ['GS1 Sucht meldet sich nicht an', "W.melde_an('sucht', 'folgen', T.Su); T.Su.verbinde(W);", 'T.Su.verbinde(W);'],
  ['GS1 eigene Wirtschaft statt der Welt', 'T.Su = new M.SU.Sucht({ wirtschaft: T.Wi, geld: G,', 'T.Su = new M.SU.Sucht({ wirtschaft: new M.W3.Wirtschaft({ daten: JSON.parse(JSON.stringify(D.k3w)), tabellen: D.k3wt, geld: G }), geld: G,'],
  ['GS1 Türen der Läden fehlen', 'betriebe: T.Be || null, laeden: D.k3w,', 'betriebe: T.Be || null, laeden: null,'],
  ['GS2 Gewahrsam nicht verbunden', 'gewahrsam: () => Boolean(T.Q && T.Q.gewahrsam),', 'gewahrsam: () => false,'],
  ['GS3 Fahrgast zählt nicht', 'unterwegs: () => Boolean((T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt)) });', 'unterwegs: () => false });'],
  ['GS3 eigenes Auto nicht verbunden', 'auto: () => Boolean(T.auto), drin:', 'auto: () => false, drin:'],
  ['GS3 drinnen nicht verbunden', 'drin: () => Boolean(T.Q && T.Q.drin),\n', 'drin: () => false,\n'],
  ['GS3 eigenes Auto zählt als Fahrgast', 'unterwegs: () => Boolean((T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt)) });', 'unterwegs: () => Boolean(T.auto || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt)) });']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sucht-gesamt-mut-' + process.pid + '-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/sucht-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/sucht-gesamt-ausgangswert.txt'), 'Ausgangswert am Zusammenbau gesamt.js ohne Sucht (vor Paket A10a):\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
