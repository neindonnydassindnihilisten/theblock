// THE BLOCK – Wächter „Gegenproben finden ihre Stelle“ (Spur B, Lauf 15, 30.11.2026, Auftrag 2026-11-30-0557-ausbau-b; Lehre LB45). Fassung 2 nach dem zweiten Prüfer (b15-zweiter-pruefer.md 6–8).
// Befund Lauf 15: Gegenproben, deren Stelle eine spätere Änderung entfernt oder verdoppelt hat, zählen still nicht („Stelle nicht gefunden“) – C07–C09 und A09/A10 (k3-verkehr-b1,
// seit B1g), M76 (k3-autoklau, seit B9); Q13 (k3-gesamt, seit B8: der Test nimmt dort das erste Vorkommen). Jede Gegenprobe ersetzt Text, der genau einmal im Kern stehen muss.
// Gelesen wird jede Liste test/k3-*-mutationen.cjs im Format [name, datei, von, nach, …]; datei ist ein Name unter dem Kern-Ordner oder „src/k3/<name>“. Gemeldet wird jede Stelle,
// die nicht genau einmal vorkommt, und jede Datei, die es im Kern-Ordner nicht gibt. Listen und Einträge in anderem Format werden je Liste mit Anzahl genannt, nicht geprüft.
// Rot (Rückgabewert 1) machen nur Fehler in den Listen der Spur B (SPUR_B); Fehler anderer Listen stehen als Hinweis da (mit --alle machen auch sie rot).
// Eine Liste, die weder in SPUR_B noch in ANDERE steht, wird genannt (neue Liste – zuordnen).
// Aufruf: node test/k3-gegenproben-stellen.cjs [--kerne <ordner>] [--alle] · Selbsttest: --selbsttest (drei verfälschte Kopien: Stelle verdoppelt, Stelle fehlt, Datei fehlt –
// jede muss genau den verfälschten Eintrag melden).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..'), A_ = process.argv;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const SPUR_B = ['verkehr-b1', 'wagentypen', 'dynamik', 'verkehrsleute', 'polizeiwagen', 'autoklau', 'schaden', 'autohaendler', 'rennen', 'nebenspur', 'gegenrichtung', 'gesamt'];
const ANDERE = ['betriebe', 'lieferwagen', 'mitfahren', 'npc', 'npc2', 'oepnv', 'polizei', 'polizei2', 'strassenbahn', 'taxi', 'wirtschaft'];
const listen = fs.readdirSync(path.join(ROOT, 'test')).filter(f => /^k3-.*-mutationen\.cjs$/.test(f)).map(f => ({ f, k: f.slice(3, -15) }));
function pruefe(dir, nur) {
  const fehler = [], hinweis = [], format = {}, neu = []; let n = 0;
  for (const { f, k } of listen) { if (nur && nur !== k) continue; const B = SPUR_B.includes(k); if (!B && !ANDERE.includes(k)) neu.push(k);
    const M = require(path.join(ROOT, 'test', f)), zu = B || A_.includes('--alle') ? fehler : hinweis;
    if (!Array.isArray(M)) { format[k] = 'kein Array'; continue; }
    for (const m of M) {
      if (!Array.isArray(m) || typeof m[1] !== 'string' || !/\.js$/.test(m[1])) { format[k] = (format[k] || 0) + 1; continue; }
      const datei = m[1].replace(/^src\/k3\//, ''), p = path.join(dir, datei), wer = k + ' ' + String(m[0]).split(' ')[0];
      if (!fs.existsSync(p)) { zu.push(wer + ' (' + m[1] + ': Datei fehlt)'); continue; }
      const s = fs.readFileSync(p, 'utf8'); n++;
      for (const v of [].concat(m[2])) { if (typeof v !== 'string') { zu.push(wer + ' (Stelle ist kein Text)'); continue; } const c = s.split(v).length - 1; if (c !== 1) zu.push(wer + ' (' + datei + ': ' + c + '-mal)'); } } }
  return { fehler, hinweis, format, neu, n };
}
if (A_.includes('--selbsttest')) {
  const M = require(path.join(ROOT, 'test/k3-nebenspur-mutationen.cjs')), m = M[0], name = 'nebenspur ' + m[0].split(' ')[0], von = [].concat(m[2])[0];
  const kopie = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gst-')); for (const x of fs.readdirSync(DIR)) if (x.endsWith('.js')) fs.copyFileSync(path.join(DIR, x), path.join(d, x)); return d; };
  const fall = [['Stelle verdoppelt', d => fs.appendFileSync(path.join(d, m[1]), '\n// ' + von + '\n'), '2-mal'],
    ['Stelle fehlt', d => { const p = path.join(d, m[1]); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split(von).join('/*weg*/')); }, '0-mal'],
    ['Datei fehlt', d => fs.unlinkSync(path.join(d, m[1])), 'Datei fehlt']];
  let ok = true;
  for (const [was, tu, soll] of fall) { const d = kopie(); tu(d); const r = pruefe(d, 'nebenspur'), treffer = r.fehler.filter(x => x.startsWith(name + ' ') && x.includes(soll));
    const gut = treffer.length > 0; ok = ok && gut; console.log('Selbsttest ' + was + ': ' + (gut ? 'rot – richtig (' + treffer[0] + ')' : 'NICHT gemeldet – FEHLER (' + (r.fehler[0] || 'nichts') + ')'));
    fs.rmSync(d, { recursive: true, force: true }); }
  const r0 = pruefe(DIR, 'nebenspur'); console.log('Selbsttest unveränderter Kern (nebenspur): ' + (r0.fehler.length ? 'rot – FEHLER (' + r0.fehler[0] + ')' : 'grün – richtig')); ok = ok && !r0.fehler.length;
  console.log('ERGEBNIS Selbsttest: ' + (ok ? 'bestanden' : 'NICHT bestanden')); process.exit(ok ? 0 : 1);
}
const r = pruefe(DIR);
console.log('=== Gegenproben finden ihre Stelle (test/k3-gegenproben-stellen.cjs, Fassung 2) ===');
console.log('Listen: ' + listen.length + ' (Spur B ' + listen.filter(x => SPUR_B.includes(x.k)).length + '), Einträge geprüft: ' + r.n);
const fm = Object.entries(r.format); if (fm.length) console.log('  nicht prüfbar (anderes Format): ' + fm.map(([k, c]) => k + ' ' + c).join(', '));
if (r.neu.length) console.log('  ! neue Liste, weder Spur B noch zugeordnet: ' + r.neu.join(', ') + ' – in SPUR_B oder ANDERE eintragen');
if (r.hinweis.length) console.log('  Hinweis (Listen anderer Spuren): ' + r.hinweis.join('; '));
if (r.n === 0) { console.log('ERGEBNIS: rot – keine Gegenprobe gelesen (leerer Fall)'); process.exit(1); }
console.log(r.fehler.length ? '  ✗ ' + r.fehler.join('; ') : '  ✔ jede Stelle der Spur B genau einmal');
const rot = r.fehler.length || r.neu.length;
console.log('ERGEBNIS: ' + (rot ? 'rot (' + (r.fehler.length + r.neu.length) + ')' : 'grün'));
process.exit(rot ? 1 : 0);
