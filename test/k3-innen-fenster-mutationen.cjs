// THE BLOCK – Gegenproben zu test/k3-innen-fenster.cjs (Spur E, Lauf 3, N7). AUSBAU-E. Jede ändert die erzeugten Daten an genau einer Stelle (muss etwas ändern, F72); die genannte Prüfung muss rot werden.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), QUELLE = fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-fenster-'));
const raum = (D, id) => D.raeume.find(r => r.id.startsWith(id)), fb = (D, id, i) => raum(D, id).fensterblick[i];
const FAELLE = [
  ['F1', 'Kneipe ohne Fensterblick', D => { raum(D, 'kneipe').fensterblick = []; }],
  ['F1', 'ein Fenster doppelt, eines fehlt', D => { const r = raum(D, 'lagerhalle'); r.fensterblick[1] = JSON.parse(JSON.stringify(r.fensterblick[0])); }],
  ['F2', 'Punkt 0,5 m längs der Fassade verschoben', D => { const q = fb(D, 'kneipe', 0); q.x += q.n[1] * .5; q.z -= q.n[0] * .5; }],
  ['F2', 'Richtung nach innen', D => { const q = fb(D, 'lagerhalle', 2); q.n = [-q.n[0], -q.n[1]]; }],
  ['F3', 'Auge 1 m zu hoch (Kesselhaus)', D => { fb(D, 'kesselhaus', 0).y += 1; }],
  ['F3', 'Auge am Boden (Fensterband der Halle)', D => { const r = raum(D, 'lagerhalle'); r.fensterblick[1].y = r.y0 + 1.5; }],
  ['F4', 'Straße als frei', D => { const q = fb(D, 'kneipe', 1); q.ziel = 'frei'; delete q.gegenueber; }],
  ['F4', 'Straße 2 m weiter', D => { fb(D, 'lagerhalle', 0).abstand += 2; }],
  ['F4', 'gegenüber falsches Haus', D => { fb(D, 'kneipe', 0).gegenueber.haus = 'G1'; }],
  ['F5', 'Lauf 3: Podest vor dem Fenster übersehen', D => { fb(D, 'kesselhaus', 0).verdeckt = { anteil: 0, haus: null, rolle: null, abstand: null }; }],
  ['F5', 'Lauf 3: Kneipe halb verdeckt', D => { Object.assign(fb(D, 'kneipe', 0).verdeckt, { anteil: .5, haus: 'G1', rolle: 'kern', abstand: 1 }); }],
  ['F4', 'Kesselhaus sieht eine Straße', D => { Object.assign(fb(D, 'kesselhaus', 1), { ziel: 'strasse', abstand: 5 }); }],
];
let ok = 0; const aus = [];
FAELLE.forEach(([soll, name, f], i) => { const D = JSON.parse(QUELLE); f(D); const t = JSON.stringify(D); if (t === JSON.stringify(JSON.parse(QUELLE))) { aus.push('KAPUTT  ' + name + ': ändert nichts'); return; }
  const d = path.join(TMP, 'd' + i + '.json'); fs.writeFileSync(d, t); let o = ''; try { o = execFileSync('node', [path.join(__dirname, 'k3-innen-fenster.cjs'), '--still', '--daten', d], { encoding: 'utf8' }); } catch (e) { o = String(e.stdout || ''); }
  const rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7)); if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name + (rot.length > 1 ? ' (auch ' + rot.filter(r => r !== soll).join(', ') + ')' : '')); } else aus.push('GRÜN!   ' + soll + ' ' + name + ' (rot: ' + rot.join(', ') + ')'); });
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot'; console.log(txt);
fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/fenster-gegenproben.txt'), '# Gegenproben test/k3-innen-fenster.cjs\n' + txt + '\n'); process.exit(ok === FAELLE.length ? 0 : 1);
