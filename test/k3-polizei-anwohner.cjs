// THE BLOCK – Prüfung „Anwohner melden Schüsse“ (polizei.js Block MH-H S, Wahlen WH97 Lauf H 21 und WH99 Lauf H 22, 10.12.2026; Bauzettel docs/plan/bauzettel-spielrunde-mh.md).
// Nach dem zweiten Prüfer der Spielrunde (Befunde 1–4) geschrieben, vor der Änderung an WH99 als Ausgangswert gegen den Stand von Lauf 21 gelaufen.
// AW1 belebt: ein ungemeldeter Schuss (keine Zeugen, Reichweite 0) wird von einem Anwohner gemeldet, frühestens nach anwohner_s (1500 Spiel-s), Fahndung > 0, ohne Beschreibung.
// AW2 leer: Schuss, wo im Umkreis 150 m niemand ist → keine Meldung. AW3 schon gemeldet → keine zweite Meldung. AW4 Zeuge eingeschüchtert (NPC II schweigt) → keine Meldung.
// AW5 lautlose Tötung (Art „toetung“ ohne Schuss) → keine Meldung.
// Gegenproben (--gegenproben): Kern-Kopien mit 600 s, ohne Hörweite, ohne „geschwiegen“, mit Tötung → je eine Prüfung rot. Aufruf: node test/k3-polizei-anwohner.cjs [--gegenproben] [--kern <datei>]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')); const { Fuss } = require(path.join(ROOT, 'src/k3/fuss.js')); const { Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const N3 = require(path.join(ROOT, 'src/k3/npc.js'));
const A_ = process.argv, KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/polizei.js'), STILL = A_.includes('--still');
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const ND = lies('art/karte3/npc-daten.json'), PD = lies('art/karte3/polizei-daten.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const TAG = 86400;
// ---------- Gehwegnetz genau wie in der Spieldatei (welt3.py, D['k3f']) ----------
const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}','w'))"`, { cwd: ROOT });
const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8'));
// Spurnetz genau wie in der Spieldatei (welt3.py, D['k3v'].netz: Punkte auf 0,1 m gerundet, Python rundet) – F58
const K3V_DATEI = path.join(os.tmpdir(), 'polizei-k3v.json');
if (!fs.existsSync(K3V_DATEI) || fs.statSync(K3V_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/spurnetz.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_N=json.load(open('art/karte3/spurnetz.json'));_r=lambda P: [[round(x, 1), round(y, 1)] for x, y in P];json.dump(dict(knoten=[dict(id=k['id'], art=k['art'], regel=k['regel']) for k in _N['knoten']],richtungen=[dict({k: v for k, v in r.items() if k not in ('strasse', 'spuren')}, spuren=[dict(i=q['i'], p=_r(q['p']), l=q['l'], d=q['d']) for q in r['spuren']]) for r in _N['richtungen']],boegen=[dict(id=b['id'], knoten=b['knoten'], von=b['von'], nach=b['nach'], art=b['art'], p=_r(b['p']), l=b['l'], tempo=b['tempo'], feinde=b['feinde'], weicht=b['weicht']) for b in _N['boegen']]),open('${K3V_DATEI}','w'))"`, { cwd: ROOT });
const SN = JSON.parse(fs.readFileSync(K3V_DATEI, 'utf8'));
const gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
const PM = require(KERN);
const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
function welt(sp) {
  const W = new K3.Welt({ saat: 3 }); W.uhr.t = TAG + 14 * 3600; W.spieler = { x: sp[0], y: sp[1], blick: 0 };
  const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: 3 }); W.melde_an('fuss', 'leute', F);
  const n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n);   // NPC I hört hier nichts (nicht verbunden): so misst der Test nur den Anwohner, nicht die Zeugen (die hören Schüsse auch bei Reichweite 0)
  const T = { W, F, n, still: new Set() };
  T.p = new PM.Polizei(F, n, { daten: PD, netz: SN, wuerfel: K3.wuerfel, arten: N3.ARTEN, laeden: ND.laeden, schweigt: m => T.still.has(m.nr), merkmale: () => ({ kleidung: 'k0', auto: null }) });
  W.melde_an('polizei', 'leute', T.p); T.p.verbinde(W); W.laufe_echt(2); return T;
}
const AS = 1500, AM = 150;
const nahe = (T, x, y) => T.F.leute.filter(m => { const q = T.F.lage(m); return q && Math.hypot(q.x - x, q.y - y) <= AM; }).length;
const MITTE = (() => { const g = K3FD.punkte; let b = null, bd = 1e9; for (const p of g) { const d = Math.hypot(p[0] - 1150, p[1] - 1150); if (d < bd) { bd = d; b = p; } } return b; })();
function lauf(fall) {
  const T = welt(MITTE); const W = T.W, P = T.p;
  let x = MITTE[0], y = MITTE[1];
  if (fall === 'leer') { x = 15; y = 15; }   // Kartenecke: kein Gehweg, keine Leute im Umkreis
  const leute = nahe(T, x, y), t0 = W.uhr.t;
  const nr = W.ereignisse.melde(fall === 'toetung' ? 'toetung' : 'schuesse', { x, y, reichweite: 0, dauer: 60, von: 'spieler', daten: { waffe: fall === 'toetung' ? 'faust' : 'pistole' } });
  W.laufe_echt(0.2); const Tat = P.taten.get(nr), wartet = (P.anwohner || []).length;
  if (fall === 'gemeldet' && Tat) P.meldung(Tat, 'zeuge', false, 1);
  if (fall === 'still' && Tat) { const m = T.F.leute.find(q => { const l = T.F.lage(q); return l && Math.hypot(l.x - x, l.y - y) <= AM; }); if (m) { P.neuer_melder(m.nr, Tat.key, false, { x, y }); T.still.add(m.nr); } }
  let erste = null, stufe_da = 0; const M0 = P.meldungen.length;
  for (let s = 0; s < 120; s++) { W.laufe_echt(1); const a = P.meldungen.slice(M0).find(q => q.quelle === 'anwohner'); if (a && erste === null) { erste = a.t - t0; stufe_da = P.fahndung.stufe; } }
  return { fall, leute, tat: !!Tat, wartet, tempo: W.uhr.tempo, spiel_s: Math.round(W.uhr.t - t0), anwohner: P.meldungen.slice(M0).filter(q => q.quelle === 'anwohner').length, erste, stufe: stufe_da, beschr: !!P.fahndung.beschreibung, abgebrochen: P.z.abgebrochen || 0 };
}
const erg = [], pr = (n, ok, b) => { erg.push(ok); if (!STILL) console.log((ok ? '  ✔ ' : '  ✗ ') + n + ' – ' + JSON.stringify(b)); };
if (!STILL) console.log('=== Prüfung Anwohner (test/k3-polizei-anwohner.cjs) – Kern ' + path.relative(ROOT, KERN) + ' ===');
const a1 = lauf('belebt'); pr('AW1 belebt: Anwohner meldet nach ≥ ' + AS + ' Spiel-s, ohne Beschreibung', a1.tat && a1.leute > 0 && a1.anwohner === 1 && a1.erste >= AS && a1.stufe > 0 && !a1.beschr, a1);
const a2 = lauf('leer'); pr('AW2 niemand in ' + AM + ' m: keine Meldung', a2.tat && a2.leute === 0 && a2.anwohner === 0, a2);
const a3 = lauf('gemeldet'); pr('AW3 schon gemeldet: keine Anwohner-Meldung', a3.tat && a3.leute > 0 && a3.anwohner === 0, a3);
const a4 = lauf('still'); pr('AW4 Zeuge eingeschüchtert: keine Anwohner-Meldung', a4.tat && a4.leute > 0 && a4.abgebrochen >= 1 && a4.anwohner === 0, a4);
const a5 = lauf('toetung'); pr('AW5 lautlose Tötung: keine Anwohner-Meldung', a5.tat && a5.leute > 0 && a5.anwohner === 0, a5);
const ok = erg.filter(Boolean).length; if (!STILL) console.log('ERGEBNIS: ' + ok + ' von ' + erg.length + (ok === erg.length ? ' – ALLES GRÜN' : ' – ROT'));
if (A_.includes('--gegenproben')) {
  const src = fs.readFileSync(path.join(ROOT, 'src/k3/polizei.js'), 'utf8'), G = [
    ['zeit600', "anwohner_s: 1500", "anwohner_s: 600"],
    ['ohnehoerweite', "this.R.anwohner_arten.includes(e.art) && this.F.leute.some(", "this.R.anwohner_arten.includes(e.art) && (true || this.F.leute.some("],
    ['ohnegeschwiegen', "!T.gemeldet && !T.geschwiegen) {", "!T.gemeldet) {"],
    ['mittoetung', "anwohner_arten: ['schuesse'] }", "anwohner_arten: ['schuesse', 'toetung'] }"]];
  let rot = 0;
  for (const [n, a, b] of G) { if (!src.includes(a)) { console.log('  Gegenprobe ' + n + ': Stelle fehlt'); continue; }
    let neu = src.replace(a, b); if (n === 'ohnehoerweite') neu = neu.replace("<= this.R.anwohner_m; })) {", "<= this.R.anwohner_m; }))) {");
    const f = path.join(os.tmpdir(), 'polizei-gp-' + n + '.js'); fs.writeFileSync(f, neu);
    const r = cp.spawnSync('node', [__filename, '--kern', f, '--still']); const ist = r.status !== 0; if (ist) rot++; console.log('  Gegenprobe ' + n + ': ' + (ist ? 'rot (gut)' : 'GRÜN (schlecht)')); }
  console.log('GEGENPROBEN: ' + rot + ' von ' + G.length + ' rot');
  if (rot !== G.length) process.exitCode = 1;
}
if (ok !== erg.length) process.exitCode = 1;
