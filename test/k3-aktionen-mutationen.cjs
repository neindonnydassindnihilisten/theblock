// THE BLOCK – Gegenproben der Prüfung Aktionsschicht (Strang M, Paket M1a; Bauzettel docs/plan/bauzettel-aktionen-mh.md, Abschnitt 5).
// Je Zeile eine verfälschte Kopie von src/k3/aktionen.js; die Prüfung läuft im Mutationsmodus auf ihr und muss „ROT: …“ melden (die genannten Prüfungen).
// Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (sonst „Stelle fehlt“ = Fehler) und der verfälschte Kern lädt (F68). Vergleichslauf unverfälscht: „ROT:“ leer (F73).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src/k3'), TEST = path.join(__dirname, 'k3-aktionen.cjs');
const G = [
  ['falscher Aufruf (winken ruft anrufen)', "tue: T => T.TX.winken() });", "tue: T => T.TX.anrufen() });", 'A2'],
  ['Radius verdoppelt', "? T[k].R[f] : NaN);", "? 2 * T[k].R[f] : NaN);", 'A4'],
  ['Zeile fehlt (Kleidung kaufen)', "h('kleidung_kaufen',", "if (0) h('kleidung_kaufen',", 'A1'],
  ['Fahrt übersehen', "      if (unterwegs || gew) return [];\n", "      if (gew) return [];\n", 'A2'],
  ['drinnen übersehen', "      if (drin && !x.drin_ok) return [];\n", "", 'A2'],
  ['ok immer wahr', "if ('ok' in r) return { ok: !!r.ok,", "if ('ok' in r) return { ok: true,", 'A2'],
  ['Ereignisname falsch', "ev: ['taxi_kommt'], folge: 'freies Taxi", "ev: ['taxi_kam'], folge: 'freies Taxi", 'A3'],
  ['Buchung eingeschmuggelt', "      const roh = x.tue(T, z, arg);\n", "      const roh = x.tue(T, z, arg); if (T.G) T.G.schoepfe('sp:bar', 1, 's', 'entwickler');\n", 'A6'],
  ['Seitenzugriff', "      const roh = x.tue(T, z, arg);\n", "      const roh = x.tue(T, z, arg); if (typeof document !== 'undefined') document.title = hid;\n", 'A5'],
  ['Person zu weit', "person_extra_m: 0 ", "person_extra_m: 3 ", 'A4'],
  ['Kettenläden angeboten', "return !!(s && s.handel && T.Be.einzel(s.L)); };", "return !!(s && s.handel); };", 'A4'],
  ['Radius halbiert', "? T[k].R[f] : NaN);", "? T[k].R[f] / 2 : NaN);", 'A4'],
  ['Tür weggelassen', "const pkt = (x, y, t) => (t && isFinite(t[0]) ? [[x, y], [t[0], t[1]]] : [[x, y]]);", "const pkt = (x, y, t) => [[x, y]];", 'A4'],
  ['überall braucht einen Ort', "const ORTLOS = new Set(['ueberall', ", "const ORTLOS = new Set([", 'A2'],
  ['Leute: zu_weit gilt als ausgeführt', "const nein = ['zu_weit', 'kein_geld'];", "const nein = ['kein_geld'];", 'A2'],
  ['Telefon-Auftrag an jeder Zelle', "filter: (o, T) => !!(T.Tf && T.Tf.angebot && T.Tf.angebot.zelle === o.id),", "", 'A4'],
  ['Tuner von der Figur gemessen', "{ wo: 'tuner', von: T => T.AH.wo(),", "{ wo: 'tuner',", 'A4'],
  ['Kern: Kleidungsladen halber Radius', "const L = this.naechster(this.D.klamotten, this.R.laden_m);", "const L = this.naechster(this.D.klamotten, this.R.laden_m / 2);", 'A4', 'polizei2.js'],
  // M1b (09.12., Lauf M ab 05:18)
  ['M1b: Ablage ohne Frage an den Kern', "frage: T => { const A = T.I.ablage_hier(); return A ? A.id : null; }, kern: 'inventar.js', aufruf: 'I.lege_ab(ding)'", "kern: 'inventar.js', aufruf: 'I.lege_ab(ding)'", 'A4'],
  ['M1b: Schlagen ruft Schießen', "tue: T => T.K.schlag() });", "tue: T => T.Sw.schiesse() });", 'A2'],
  ['M1b: Verband mit Radius des Waffenhändlers', "wo: 'apotheke', r: R('L', 'laden_m')", "wo: 'apotheke', r: R('Sw', 'haendler_m')", 'A4'],
  ['M1b: Börsen aus dem Zwischenspeicher', "      if (art === 'boerse') return T.K ? T.K.boersen().map(b => ({ id: b.topf, pk: [[b.x, b.y]] })) : [];\n", "", 'A2'],
  ['M1b: Ereignis Schuss falsch', "ev: ['schuss'], folge: 'Schuss", "ev: ['schuss_ab'], folge: 'Schuss", 'A3'],
  ['M1b: Crews als Lücke', "{ typ: 'automatisch', wo: 'person', kern: 'crews.js'", "{ wo: 'person', luecke: 'x', kern: 'crews.js'", 'A1'],
  ['M1b: Kern Verband heilt nicht', "const um = this.heile(this.R.verband_plus, 'verband'", "const um = this.heile(0, 'verband'", 'A2', 'leben.js'],
  ['M1b: Kern Nahkampf meldet keinen Treffer', "this.melde(W.art === 'schuss' ? 'schuss_treffer' : 'nahkampf_treffer', q,", "this.melde(W.art === 'schuss' ? 'schuss_treffer' : 'nahkampf_x', q,", 'A8', 'nahkampf.js'],
  ['M1b: Szenen nicht verknüpft', "    if (M.SZ && T.K) T.Z = ", "    if (0) T.Z = ", 'A8', 'gesamt_c.js'],
  // ersetzt 09.12., 06:4x: „Wurfladen mit Radius des Imbiss“ war gleichwertig (frage begrenzt das Angebot auf den Ort des Kerns, der Radius der Zeile wirkt dann nicht) – LM13
  ['M1b: Wurfladen fragt nur nach Flaschen', "frage: T => new Set(Object.keys(T.Wf.R.waffen).map(", "frage: T => new Set(['flasche'].map(", 'A4'],
  ['M1b: Ausrüstung ohne Frage an den Kern', "frage: T => new Set(Object.keys(T.I.DI)", "frage0: T => new Set(Object.keys(T.I.DI)", 'A4'],
  ['M1b: Wurf ohne Inventar verknüpft', "Q: T.Q, I: T.I || null, Wi: T.Wi, daten: kopie(D.k3wf)", "Q: T.Q, I: null, Wi: T.Wi, daten: kopie(D.k3wf)", 'A8', 'gesamt_c.js'],
  ['M1b: Inventar ohne Schuss verknüpft', "P: T.P || null, S: T.Sw || null, daten: D.k3iv", "P: T.P || null, S: null, daten: D.k3iv", 'A8', 'gesamt_c.js'],
  ['M1b: Kampfreaktion fehlt', "    if (M.KR && T.K) T.KR = ", "    if (0) T.KR = ", 'A8', 'gesamt_c.js'],
  ['Lücke als gebaut ausgegeben', "h(id, g, t, Q_FR, { wo: 'ort', kern: '–', paket: p, luecke: l });", "h(id, g, t, Q_FR, { wo: 'ort', kern: '–', paket: p, luecke: l, aufruf: 'X.y()', folge: '-', tue: () => ({ ok: true }) });", 'A1']
];
const nur = process.env.GEGENPROBEN_NUR ? new RegExp(process.env.GEGENPROBEN_NUR) : null;
const auf = (dir, sub) => { fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(SRC)) if (f.endsWith('.js')) fs.copyFileSync(path.join(SRC, f), path.join(dir, f)); };
function lauf(dir, nurP) { return new Promise(res => { const p = cp.spawn(process.execPath, ['--max-old-space-size=6000', TEST, '--kerne', dir, '--mutation', '--nur', nurP]); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', c => res(o)); }); }
(async () => {
  console.log('=== Gegenproben Aktionsschicht (' + G.length + ') ===');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'akt-mut-')); let fehler = 0;
  // Vergleichslauf: unverfälscht, alle Prüfungen der Gegenproben
  const ref = path.join(tmp, 'ref'); auf(ref); const alle = [...new Set(G.map(g => g[3]))].join(',');
  const r0 = await lauf(ref, alle), z0 = (r0.match(/^ROT: (.*)$/m) || [])[1];
  if (z0 !== '') { console.log('  ✗ Vergleichslauf unverfälscht: ' + (z0 === undefined ? 'kein Ergebnis\n' + r0.slice(-800) : 'ROT: ' + z0)); fehler++; } else console.log('  ✓ Vergleichslauf unverfälscht: ROT leer');
  const liste = G.filter(g => !nur || nur.test(g[0])); let i = 0;
  const einer = async g => {
    const dir = path.join(tmp, 'm' + (i++)); auf(dir); const f = path.join(dir, g[4] || 'aktionen.js'), s = fs.readFileSync(f, 'utf8'), n = s.split(g[1]).length - 1;
    if (n !== 1) { console.log('  ✗ ' + g[0] + ': Stelle ' + n + '× gefunden'); fehler++; return; }
    fs.writeFileSync(f, s.replace(g[1], g[2]));
    const o = await lauf(dir, g[3]), z = (o.match(/^ROT: (.*)$/m) || [])[1];
    if (z === undefined) { console.log('  ✗ ' + g[0] + ': kein Ergebnis (lädt nicht?) ' + o.slice(-300).replace(/\n/g, ' ')); fehler++; }
    else if (!z.includes(g[3])) { console.log('  ✗ ' + g[0] + ': GRÜN geblieben (erwartet rot in ' + g[3] + ')'); fehler++; }
    else console.log('  ✓ ' + g[0] + ': rot (' + z + ')');
  };
  for (let k = 0; k < liste.length; k += 2) await Promise.all(liste.slice(k, k + 2).map(einer));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('GEGENPROBEN: ' + (liste.length + 1 - fehler) + ' von ' + (liste.length + 1) + ' wie erwartet');
  process.exit(fehler ? 1 : 0);
})();
