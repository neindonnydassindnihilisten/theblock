// THE BLOCK – einzelne Gegenproben (Lauf 16 der Spur A, 29.11.2026): node test/k3-einzel-gegenprobe.cjs <test> <mutationen> <name-teil>… (verfälschter Kern neben dem echten als .einzel_<name>.js, danach gelöscht)
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const [test, mutf, ...teile] = process.argv.slice(2), ROOT = '/home/claude/theblock';
const MU = require(path.join(ROOT, mutf)); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'einzel-'));
for (const [name, datei, alt, neu] of MU.filter(m => teile.some(t => m[0].includes(t)))) {
  const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), paare = alt.startsWith('[[') && neu === '' ? JSON.parse(alt) : [[alt, neu]];
  let neuSrc = src, schlecht = null; for (const [a, b] of paare) { const n = neuSrc.split(a).length - 1; if (n !== 1) { schlecht = n; break; } neuSrc = neuSrc.replace(a, b); }
  if (schlecht !== null) { console.log('STELLE ' + schlecht + ' ' + name); continue; }
  const fd = path.join(path.dirname(path.join(ROOT, datei)), '.einzel_' + path.basename(datei)); fs.writeFileSync(fd, neuSrc);
  let out = ''; try { out = cp.execFileSync(process.execPath, [path.join(ROOT, test), '--kern', fd, '--mutation', '--ohne-gegenproben'], { encoding: 'utf8', cwd: tmp }); } catch (e) { out = (e.stdout || '') + (e.stderr || ''); }
  fs.unlinkSync(fd); const z = (out.match(/ERGEBNIS: .*/) || ['ABBRUCH'])[0]; const rot = !/ERGEBNIS: (\d+) von \1\b/.test(z) && z !== 'ABBRUCH';
  console.log((rot ? 'rot ' : 'GRÜN ') + name + ' – ' + z);
}
