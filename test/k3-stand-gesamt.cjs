// THE BLOCK – Bezugsstand der Kerne nach dem Zusammenführen der Ausbau-Spuren (Auftrag 2026-12-02-1743-aufraeumen, Bauzettel docs/plan/bauzettel-aufraeumen-gesamt.md).
// Die Wächter der Spuren („Kerne unverändert“) vergleichen mit dem Stand ihrer Spur; im Gesamtstand tragen die Kerne die Änderungen der anderen Spuren.
// filtere(f, ROOT): nimmt aus der Fehlerliste f nur Wächter-Einträge („src/k3/….js … geändert / nicht im Stand / mehr geändert / Block AUSBAU“) heraus,
// und nur wenn die Datei byte-gleich mit dem Gesamtstand ist (test/k3-stand-gesamt.json). Jede weitere Änderung bleibt rot.
// node test/k3-stand-gesamt.cjs --schreiben   schreibt den Bezugsstand neu (nur nach einer gewollten Änderung an einem Kern)
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const STAND = 'test/k3-stand-gesamt.json';
const sha = (ROOT, d) => { try { return crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex'); } catch (e) { return null; } };
function filtere(f, ROOT) {
  const S = JSON.parse(fs.readFileSync(path.join(ROOT, STAND), 'utf8')).dateien;
  for (let i = f.length - 1; i >= 0; i--) { const m = typeof f[i] === 'string' && f[i].match(/^(src\/k3\/[\w.-]+\.js)(?::| )(.*)$/);
    if (!m || !/geändert|nicht im Stand|Block AUSBAU/.test(m[2])) continue;
    if (S[m[1]] && S[m[1]] === sha(ROOT, m[1])) f.splice(i, 1); }
  return f;
}
module.exports = { filtere };
if (require.main === module && process.argv.includes('--schreiben')) {
  const ROOT = path.join(__dirname, '..'), d = {};
  for (const n of fs.readdirSync(path.join(ROOT, 'src/k3')).filter(n => n.endsWith('.js')).sort()) d['src/k3/' + n] = sha(ROOT, 'src/k3/' + n);
  const commit = cp.execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim();
  fs.writeFileSync(path.join(ROOT, STAND), JSON.stringify({ hinweis: 'Bezugsstand der Kerne am Gesamtstand (Zusammenführen A–E); neu schreiben nur nach gewollter Änderung an einem Kern', commit, dateien: d }, null, 1) + '\n');
  console.log('Bezugsstand geschrieben: ' + Object.keys(d).length + ' Kerne, Commit ' + commit);
}
