// THE BLOCK – Gegenproben der Prüfung des Beutel-Kerns (Strang M, Paket U3b; Bauzettel docs/plan/bauzettel-beutel-mh.md Abschnitt 5).
// Je Zeile eine verfälschte Kopie von src/k3/beutel.js; test/k3-beutel.cjs läuft auf ihr (BEUTEL_KERN) und muss die genannte Prüfung rot melden.
// Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (F68). Vergleichslauf unverfälscht: „ROT:“ leer (F73, LM25).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = path.join(ROOT, 'src/k3/beutel.js'), TEST = path.join(__dirname, 'k3-beutel.cjs');
const G = [
  ['Hand immer Faust', "const h = hand(T), L = []", "const h = 'faust', L = []", 'BT1'],
  ['Hand: Wurf vor Schuss', "const sw = T.Sw && T.Sw.hand ? T.Sw.hand() : null; if (sw) return sw;", "const sw = null;", 'BT1'],
  ['Magazin und Vorrat vertauscht', "dazu(w, 'schuss', { mag: zahl(m.mag), vorrat: zahl(m.vorrat) })", "dazu(w, 'schuss', { mag: zahl(m.vorrat), vorrat: zahl(m.mag) })", 'BT1'],
  ['Wurf ohne Stück im Beutel', "for (const w of keys(T.Wf.R.waffen)) if (T.Wf.besitzt(w))", "for (const w of keys(T.Wf.R.waffen)) if (T.Wf.im_inventar(w))", 'BT1'],
  ['Hand hat einen Klick', "klick: w === h ? null : { h: 'waffe_waehlen', arg: w }", "klick: { h: 'waffe_waehlen', arg: w }", 'BT1'],
  ['Schusswaffen fehlen', "if (T.Sw && T.Sw.R) for", "if (false) for", 'BT8'],
  ['Währung nur sauber', "{ bar_pf: zahl(q.s) + zahl(q.w), s: zahl(q.s), w: zahl(q.w) }", "{ bar_pf: zahl(q.s), s: zahl(q.s), w: 0 }", 'BT2'],
  ['Konto im Portemonnaie', "const q = T.G && T.G.stand ? T.G.stand('sp:bar') : null;", "const q = T.G && T.G.stand ? (k => ({ s: T.G.stand('sp:bar').s + k.s, w: T.G.stand('sp:bar').w + k.w }))(T.G.stand('sp:konto')) : null;", 'BT2'],
  ['Ware fehlt', "if (T.Wa && T.Wa.tasche) for", "if (false) for", 'BT3'],
  ['Sturmhaube immer aufsetzen', "e.klick = { h: I.auf ? 'sturmhaube_ab' : 'sturmhaube_auf', arg: undefined };", "e.klick = { h: 'sturmhaube_auf', arg: undefined };", 'BT3'],
  ['Pfand fehlt', "if (T.Kk && T.Kk.beutel > 0) L.push", "if (false) L.push", 'BT3'],
  ['Gewicht als Zahl der Dinge', "kg: I ? I.gewicht() : 0,", "kg: I ? I.getragen.length : 0,", 'BT4'],
  ['Tempo fest 100', "tempo_proz: I ? Math.round(I.tempo_faktor() * 100) : 100,", "tempo_proz: 100,", 'BT4'],
  ['Reiter nicht rund', "z.reiter = REITER[(i + (RECHTS.has(code) ? 1 : REITER.length - 1)) % REITER.length];", "z.reiter = REITER[Math.max(0, Math.min(REITER.length - 1, i + (RECHTS.has(code) ? 1 : -1)))];", 'BT5'],
  ['Esc schließt nicht', "if (code === 'Tab' || code === 'Escape') { z.offen = false;", "if (code === 'Tab') { z.offen = false;", 'BT5'],
  ['Esc auch bei geschlossenem Beutel verbraucht', "if (!z.offen) { if (code === 'Tab')", "if (!z.offen) { if (code === 'Escape') return { aktion: 'zu' }; if (code === 'Tab')", 'BT5'],
  ['Auswahl ohne Grenze', "this.z.wahl = n ? Math.max(0, Math.min(n - 1, this.z.wahl)) : 0;", "this.z.wahl = Math.max(0, this.z.wahl);", 'BT5'],
  ['Hörer verrät die Kontrolle', "a: { x: A.a.x, y: A.a.y }, b: { x: A.b.x, y: A.b.y }, zuletzt: zl };", "a: { x: A.a.x, y: A.a.y }, b: { x: A.b.x, y: A.b.y }, kontrolle: !!A.kontrolle, zuletzt: zl };", 'BT6'],
  ['Kontrolle schon beim Abholen', "kontrolle: b && !!X.kontrolle && sieht(", "kontrolle: !!X.kontrolle && sieht(", 'BT6'],
  ['Restzeit in Spielzeit', "rest_s: Math.max(0, (X.bis_t - t) / (X.tempo || 1)),", "rest_s: Math.max(0, X.bis_t - t),", 'BT6'],
  ['Ziel immer Abholort', "const b = X.phase !== 'abholen', P = b ? X.b : X.a;\n    return { x: P.x", "const b = X.phase !== 'abholen', P = X.a;\n    return { x: P.x", 'BT6'],
  ['Hörweite ohne Grenze', "if (d <= R.hoer_m + 1e-9 && (", "if ((", 'BT6'],
  ['Kontrolle stadtweit', "kontrolle: b && !!X.kontrolle && sieht(T, X.b, Tf.R.kontrolle_m), zuletzt: zl };", "kontrolle: b && !!X.kontrolle, zuletzt: zl };", 'BT6'],
  ['Hörer führt das Fenster nach', "if (s) for (const z of klingeln_jetzt(Tf, t)) {", "if (s) for (const z of Tf.klingelnde()) {", 'BT7'],
  ['Leertaste nicht wie Klick', "LOS = new Set(['Enter', 'KeyE', 'Space'])", "LOS = new Set(['Enter', 'KeyE'])", 'BT5'],
  ['lies nimmt ab', "function lies(T) { return {", "function lies(T) { if (T.Tf && T.W && T.W.spieler) T.Tf.abnehmen(); return {", 'BT7'],
  ['Kern liest Rechneruhr', "  class Beutel {", "  const _x = Date.now();\n  class Beutel {", 'BT7']
];
const orig = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beutel-mut-'));
const lauf = datei => { const r = cp.spawnSync('node', ['--max-old-space-size=6000', TEST], { env: Object.assign({}, process.env, { BEUTEL_KERN: datei }), encoding: 'utf8', timeout: 600000 });
  const m = /ROT: ([^\n]*)/.exec(r.stdout || ''); return { rot: m ? m[1].trim().split(/\s+/).filter(Boolean) : null, out: (r.stdout || '') + (r.stderr || '') }; };
const z = []; let gut = 0;
const v = lauf(KERN); z.push('Vergleichslauf unverfälscht: ROT: ' + (v.rot ? v.rot.join(' ') || '(leer)' : 'kein Ergebnis'));
const vgl = v.rot && v.rot.length === 0; if (!vgl) z.push(v.out.slice(-1500));
G.forEach(([n, a, b, soll], i) => {
  const k = orig.split(a).length - 1;
  if (k !== 1) { z.push('✗ ' + n + ': Stelle ' + k + '× statt 1×'); return; }
  const f = path.join(tmp, 'beutel-' + i + '.js'); fs.writeFileSync(f, orig.replace(a, b));
  const r = lauf(f), treff = r.rot && r.rot.includes(soll);
  if (treff) gut++;
  z.push((treff ? '✓ ' : '✗ ') + n + ': ' + soll + (treff ? ' rot' : ' NICHT rot') + ' (ROT: ' + (r.rot ? r.rot.join(' ') : 'kein Ergebnis') + ')');
});
z.push('GEGENPROBEN: ' + gut + ' von ' + G.length + ' wie erwartet' + (vgl ? '' : ' · Vergleichslauf NICHT leer'));
console.log(z.join('\n')); fs.writeFileSync(path.join(ROOT, 'art/karte3/beutel-gegenproben.txt'), z.join('\n') + '\n');
process.exitCode = gut === G.length && vgl ? 0 : 1;
