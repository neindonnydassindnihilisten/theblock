// THE BLOCK – Gegenproben der Prüfung des Anzeige-Kerns (Strang M, Paket U2; Bauzettel docs/plan/bauzettel-anzeige-mh.md Abschnitt 5).
// Je Zeile eine verfälschte Kopie von src/k3/anzeige.js; test/k3-anzeige.cjs läuft auf ihr (ANZEIGE_KERN, mit echter Welt) und muss die genannte Prüfung rot melden.
// Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (F68). Vergleichslauf unverfälscht: „ROT:“ leer (F73).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = path.join(ROOT, 'src/k3/anzeige.js'), TEST = path.join(__dirname, 'k3-anzeige.cjs');
const G = [
  ['Geld als Daueranzeige', "geld: bar !== null && t <= z.geld_bis ?", "geld: bar !== null ?", 'AZ1'],
  ['Geld-Differenz nicht summiert', "z.geld_diff += bar - z.bar;", "z.geld_diff = bar - z.bar;", 'AZ1'],
  ['Geld 10 s statt 4 s', "geld_s: 4,", "geld_s: 10,", 'AZ1'],
  // „Einblendung schon beim ersten Schritt“ (erst → immer) ist gleichwertig: ohne Ausgangsstand (z.bar null) gibt es keine Differenz (LM13) – ersetzt:
  ['Fahndung-Meldung schon beim ersten Schritt', "if (!z.erst) {", "if (true) {", 'AZ4'],
  ['Portemonnaie zeigt nur sauberes Geld', "portemonnaie: s.bar && sicht(z.blick.geld) ? { bar_pf: bar,", "portemonnaie: s.bar && sicht(z.blick.geld) ? { bar_pf: s.bar.s,", 'AZ2'],
  ['Blick ohne Mindestzeit', "if (an && !b.an) b.bis = t + this.R.blick_s;", "if (an && !b.an) b.bis = t;", 'AZ2'],
  ['Uhr als Daueranzeige', "uhr: sicht(z.blick.uhr) ?", "uhr: true ?", 'AZ3'],
  ['Uhr ohne Tageswechsel', "const s = ((Math.floor(t) % 86400) + 86400) % 86400;", "const s = Math.floor(t);", 'AZ3'],
  ['Fahndung immer sichtbar', "fahndung: s.fahndung > 0 ?", "fahndung: s.fahndung >= 0 ?", 'AZ4'],
  ['keine Meldung beim Ende', "else if (s.fahndung === 0 && z.fahndung > 0) this.melde(t, T_FAHNDUNG_ENDE);", "", 'AZ4'],
  ['Leben immer sichtbar', "leben: s.leben < s.leben_max || t <= z.leben_bis ?", "leben: true ?", 'AZ5'],
  ['Leben-Höchstwert fest 100', "leben_max: T.L && T.L.R ? zahl(T.L.R.leben_max) || 100 : 100,", "leben_max: 100,", 'AZ9'],
  ['Faust immer sichtbar', "waffe: wk !== 'faust' || t <= z.waffe_bis ?", "waffe: true ?", 'AZ6'],
  ['Meldungen unbegrenzt', "while (M.length > this.R.meld_max) M.shift();", "", 'AZ7'],
  ['gleiche Meldung doppelt', "if (alt) { alt.n++; alt.bis = Math.max(alt.bis, t + d); return; }", "", 'AZ7'],
  ['Dauer ohne Obergrenze', "const d = Math.min(this.R.meld_max_s, dauer > 0 ? dauer : this.R.meld_s)", "const d = (dauer > 0 ? dauer : this.R.meld_s)", 'AZ7'],
  ['Zustand nicht kopiert', "lies_zustand() { return JSON.parse(JSON.stringify(this.z)); }", "lies_zustand() { return { erst: true }; }", 'AZ8'],
  ['Kern liest Rechneruhr', "  class Anzeige {", "  const _x = Date.now();\n  class Anzeige {", 'AZ8'],
  ['Bargeld nur sauber gelesen', "bar: q ? { s: zahl(q.s), w: zahl(q.w) } : null,", "bar: q ? { s: zahl(q.s), w: 0 } : null,", 'AZ9'],
  ['Fahndung nicht gelesen', "fahndung: T.P && T.P.fahndung ? zahl(T.P.fahndung.stufe) : 0,", "fahndung: 0,", 'AZ9']
];
const orig = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anzeige-mut-'));
const lauf = datei => { const r = cp.spawnSync('node', ['--max-old-space-size=6000', TEST], { env: Object.assign({}, process.env, { ANZEIGE_KERN: datei }), encoding: 'utf8', timeout: 600000 });
  const m = /ROT: ([^\n]*)/.exec(r.stdout || ''); return { rot: m ? m[1].trim().split(/\s+/).filter(Boolean) : null, out: (r.stdout || '') + (r.stderr || '') }; };
const z = []; let gut = 0;
const v = lauf(KERN); z.push('Vergleichslauf unverfälscht: ROT: ' + (v.rot ? v.rot.join(' ') || '(leer)' : 'kein Ergebnis'));
const vgl = v.rot && v.rot.length === 0; if (!vgl) z.push(v.out.slice(-1500));
G.forEach(([n, a, b, soll], i) => {
  const k = orig.split(a).length - 1;
  if (k !== 1) { z.push('✗ ' + n + ': Stelle ' + k + '× statt 1×'); return; }
  const f = path.join(tmp, 'anzeige-' + i + '.js'); fs.writeFileSync(f, orig.replace(a, b));
  const r = lauf(f), treff = r.rot && r.rot.includes(soll);
  if (treff) gut++;
  z.push((treff ? '✓ ' : '✗ ') + n + ': ' + soll + (treff ? ' rot' : ' NICHT rot') + ' (ROT: ' + (r.rot ? r.rot.join(' ') : 'kein Ergebnis') + ')');
});
z.push('GEGENPROBEN: ' + gut + ' von ' + G.length + ' wie erwartet' + (vgl ? '' : ' · Vergleichslauf NICHT leer'));
console.log(z.join('\n')); fs.writeFileSync(path.join(ROOT, 'art/karte3/anzeige-gegenproben.txt'), z.join('\n') + '\n');
process.exitCode = gut === G.length && vgl ? 0 : 1;
