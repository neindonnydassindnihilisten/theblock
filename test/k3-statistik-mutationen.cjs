// THE BLOCK – Gegenproben der Prüfung des Statistik-Kerns (Strang M, Paket U3c; Bauzettel docs/plan/bauzettel-statistik-mh.md Abschnitt 5).
// Je Zeile eine verfälschte Kopie von src/k3/statistik.js (bzw. src/k3/menue.js, Art „menue“); test/k3-statistik.cjs läuft auf ihr und muss die genannte Prüfung rot melden.
// Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (F68). Vergleichslauf unverfälscht: „ROT:“ leer (F73, LM25).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), TEST = path.join(__dirname, 'k3-statistik.cjs');
const DATEI = { kern: path.join(ROOT, 'src/k3/statistik.js'), menue: path.join(ROOT, 'src/k3/menue.js') }, ENV = { kern: 'STAT_KERN', menue: 'STAT_MENUE' };
const G = [
  ['Ruf um eins daneben', "return { ruf: zahl(Au.ruf), naechstes", "return { ruf: zahl(Au.ruf) + 1, naechstes", 'ST1', 'kern'],
  ['nächstes Ding fest', "naechstes: Au.naechstes ? Au.naechstes() : null,", "naechstes: null,", 'ST1', 'kern'],
  ['Arten aus geschafft', "arten: Au.arten ? Au.arten.size : 0 };", "arten: Au.geschafft_ ? Au.geschafft_.size : 0 };", 'ST1', 'kern'],
  ['fremde Töpfe im Besitz', "if (t.besitzer !== 'spieler') continue;", "if (t.besitzer !== 'spieler' && t.art !== 'bank') continue;", 'ST2', 'kern'],
  ['schwarz nicht gezählt', "B.schwarz_pf += zahl(t.w);", "B.schwarz_pf += 0;", 'ST2', 'kern'],
  ['Mietshäuser als Wohnungen', "for (const h of T.Im.haeuser.values()) if (h.eigen) B.haeuser++;", "for (const h of T.Im.haeuser.values()) if (h.eigen) B.wohnungen++;", 'ST2', 'kern'],
  ['Autos fehlen', "if (T.AH && T.AH.besitz) B.autos = T.AH.besitz.length;", "", 'ST2', 'kern'],
  ['Tonträger aus der Tasche', "tontraeger: Fd && Fd.sammlung ? Fd.sammlung.size : 0", "tontraeger: Fd && Fd.tasche ? Fd.tasche.length : 0", 'ST3', 'kern'],
  ['von fest 40', "von: Fd && Fd.R ? zahl(Fd.R.ton_nr) : 0", "von: 40 + 1", 'ST3', 'kern'],
  ['Schüsse aus Treffern', "{ id: 'schuesse', t: 'Schüsse', n: T => z(T, 'Sw', 'schuesse') }", "{ id: 'schuesse', t: 'Schüsse', n: T => z(T, 'Sw', 'treffer') }", 'ST4', 'kern'],
  ['niedergestreckt ohne Stich', "n: T => z(T, 'K', 'umgehauen') + z(T, 'K', 'schwer') }", "n: T => z(T, 'K', 'umgehauen') + z(T, 'K', 'tot') }", 'ST4', 'kern'],
  ['Basis nicht addiert', "n: Math.max(0, basis_von(basis, x.id) + gut(x.n(T))) }", "n: gut(x.n(T)) }", 'ST4', 'kern'],
  ['Tage ab 0', "Math.floor(zahl(T.W.uhr.t) / 86400) + 1 : 1", "Math.floor(zahl(T.W.uhr.t) / 86400) : 1", 'ST4', 'kern'],
  ['Grundstock ohne Basis', "g[x.id] = Math.max(0, basis_von(basis, x.id) + gut(x.n(T)));", "g[x.id] = gut(x.n(T));", 'ST5', 'kern'],
  ['Basis nach Laden ohne Abzug', "b[x.id] = gespeichert_von(gespeichert, x.id) - gut(x.n(T));", "b[x.id] = gespeichert_von(gespeichert, x.id);", 'ST5', 'kern'],
  ['gespeicherte Werte ungeprüft', "const gespeichert_von = (g, id) => (hat(g, id) ? gut(g[id]) : 0);", "const gespeichert_von = (g, id) => g[id] || 0;", 'ST5', 'kern'],
  ['lies verbraucht Zähler', "function lies(T, basis) {\n    return {", "function lies(T, basis) {\n    if (T.Au) T.Au.ruf += 0.5;\n    return {", 'ST6', 'kern'],
  ['Kern liest Rechneruhr', "  const IDS = new Set(", "  const _x = Date.now();\n  const IDS = new Set(", 'ST6', 'kern'],
  ['Fortschritt fehlt in der Pause', "          E('fortschritt', 'Fortschritt') /* MH-M U3c */, E('einst'", "          E('einst'", 'ST7', 'menue'],
  ['Esc auf der Seite ins Spiel', "if (z === 'einst' || z === 'laden' || z === 'fortschritt') { this._ab(); return null; }", "if (z === 'fortschritt') { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'weiter' }; } if (z === 'einst' || z === 'laden') { this._ab(); return null; }", 'ST7', 'menue'],
  ['Seite ohne Grundstock', "if (meta.stat && typeof meta.stat === 'object') b.seiten", "if (false) b.seiten", 'ST7', 'menue'],
];
const orig = {}; for (const k in DATEI) orig[k] = fs.readFileSync(DATEI[k], 'utf8');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stat-mut-'));
const lauf = env => { const r = cp.spawnSync('node', ['--max-old-space-size=6000', TEST], { env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: 600000 });
  const m = /ROT: ([^\n]*)/.exec(r.stdout || ''); return { rot: m ? m[1].trim().split(/\s+/).filter(Boolean) : null, out: (r.stdout || '') + (r.stderr || '') }; };
const z = []; let gut = 0;
const v = lauf({}); z.push('Vergleichslauf unverfälscht: ROT: ' + (v.rot ? v.rot.join(' ') || '(leer)' : 'kein Ergebnis'));
const vgl = v.rot && v.rot.length === 0; if (!vgl) z.push(v.out.slice(-1500));
G.forEach(([n, a, b, soll, art], i) => {
  const k = orig[art].split(a).length - 1;
  if (k !== 1) { z.push('✗ ' + n + ': Stelle ' + k + '× statt 1×'); return; }
  const f = path.join(tmp, art + '-' + i + '.js'); fs.writeFileSync(f, orig[art].replace(a, b));
  const r = lauf({ [ENV[art]]: f }), treff = r.rot && r.rot.includes(soll);
  if (treff) gut++;
  z.push((treff ? '✓ ' : '✗ ') + n + ': ' + soll + (treff ? ' rot' : ' NICHT rot') + ' (ROT: ' + (r.rot ? r.rot.join(' ') : 'kein Ergebnis') + ')');
});
z.push('GEGENPROBEN: ' + gut + ' von ' + G.length + ' wie erwartet' + (vgl ? '' : ' · Vergleichslauf NICHT leer'));
console.log(z.join('\n')); fs.writeFileSync(path.join(ROOT, 'art/karte3/statistik-gegenproben.txt'), z.join('\n') + '\n');
process.exitCode = gut === G.length && vgl ? 0 : 1;
