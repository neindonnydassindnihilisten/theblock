// THE BLOCK – Gegenproben der Prüfung des Menü-Kerns (Strang M, Paket U1; Bauzettel docs/plan/bauzettel-menue-mh.md Abschnitt 4).
// Je Zeile eine verfälschte Kopie von src/k3/menue.js; test/k3-menue.cjs läuft auf ihr (MENUE_KERN) und muss die genannte Prüfung rot melden.
// Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (F68). Vergleichslauf unverfälscht: „ROT:“ leer (F73).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = path.join(ROOT, 'src/k3/menue.js'), TEST = path.join(__dirname, 'k3-menue.cjs');
const G = [
  ['Hauptmenü ohne Laden', "E('laden', 'Laden', hatSeite, hatSeite ? null : 'kein_spielstand'),\n          E('einst', 'Einstellungen'), E('beenden', 'Beenden')];", "\n          E('einst', 'Einstellungen'), E('beenden', 'Beenden')];", 'MN1'],
  ['Weiterspielen immer an', "E('weiter', 'Weiterspielen', hatVoll,", "E('weiter', 'Weiterspielen', true,", 'MN1'],
  ['Speichern ohne Frage an den Kern', "E('speichern', 'Speichern', !!k.ok,", "E('speichern', 'Speichern', true,", 'MN2'],
  ['Hauptmenü ohne Rückfrage', "if (id === 'haupt' || id === 'beenden') { this.frage_ziel = id; this._auf('frage'); return null; }", "if (id === 'haupt') { this.zustand = 'haupt'; return { art: 'hauptmenue' }; } if (id === 'beenden') { this.frage_ziel = id; this._auf('frage'); return null; }", 'MN2'],
  ['Esc in der Pause tut nichts', "if (z === 'pause') { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'weiter' }; }", "if (z === 'pause') return null;", 'MN2'],
  ['Laden in laufende Welt direkt', "      if (this._frisch()) { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'laden', nr }; }\n", "      { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'laden', nr }; }\n", 'MN3'],
  ['grauer Eintrag gibt Befehl', "if (!x || !x.an) return null;", "if (!x) return null;", 'MN3'],
  ['Auflösung 30 % erlaubt', "aufl: [1, 0.75, 0.5],", "aufl: [1, 0.75, 0.5, 0.3],", 'MN4'],
  ['kaputte Einstellung übernommen', "return gueltig(e) ? e : vorgabe();", "return e || vorgabe();", 'MN4'],
  ['setze ändert das Original', "const n = kopie(e), [a, b] = pfad.split('.'); n[a][b] = wert;", "const n = e, [a, b] = pfad.split('.'); n[a][b] = wert;", 'MN4'],
  ['alle Seiten voll', "while (volle.length > Math.max(0, voll_max))", "while (false)", 'MN5'],
  ['Reste werden gelöscht', "const a = volle.shift(); delete b.staende[a]; abgefallen.push(a);", "const a = volle.shift(); delete b.staende[a]; abgefallen.push(a); b.seiten = b.seiten.filter(s => s.nr !== a);", 'MN5'],
  ['Stand nicht kopiert', "b.staende[nr] = kopie(stand);", "b.staende[nr] = stand;", 'MN5'],
  ['kein Tausch', "if (anderer && anderer !== orig && GRUND_SET.has(anderer))", "if (false)", 'MN6'],
  ['Esc nicht gesperrt', "gesperrt: ['Escape', 'Digit1',", "gesperrt: ['Digit1',", 'MN6'],
  ['alte Taste bleibt belegt', "    if (Object.prototype.hasOwnProperty.call(T, code)) return null;\n", "", 'MN6'],
  ['belegte Tasten wählbar', "    if (REGELN.belegt.includes(neu)) return { ok: false, grund: 'belegt' };\n", "", 'MN6'],
  ['Seite aus dem Spiel endet in der Pause', "if (this.zustand === 'spiel') { this.aus_spiel = true;", "if (this.zustand === 'spiel') { this.aus_spiel = false;", 'MN3'],
  ['Laden aus der Pause ohne Rückfrage', "if (!this._frisch() && this.zurueck_zu.includes('pause'))", "if (false)", 'MN3'],
  ['Kern greift auf die Seite zu', "  class Menue {", "  if (typeof document !== 'undefined') document.title = 'x';\n  class Menue {", 'MN7'],
  ['Kern würfelt', "const rund = x => Math.round(x * 10) / 10;", "const rund = x => Math.round(x * 10 + Math.random() * 0) / 10;", 'MN7']
];
const orig = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'menue-mut-'));
const lauf = datei => { const r = cp.spawnSync('node', ['--max-old-space-size=6000', TEST, '--ohne-welt'], { env: Object.assign({}, process.env, { MENUE_KERN: datei }), encoding: 'utf8', timeout: 600000 });
  const m = /ROT: ([^\n]*)/.exec(r.stdout || ''); return { rot: m ? m[1].trim().split(/\s+/).filter(Boolean) : null, out: (r.stdout || '') + (r.stderr || '') }; };
const z = []; let gut = 0;
const v = lauf(KERN); z.push('Vergleichslauf unverfälscht: ROT: ' + (v.rot ? v.rot.join(' ') || '(leer)' : 'kein Ergebnis'));
const vgl = v.rot && v.rot.length === 0;
G.forEach(([n, a, b, soll], i) => {
  const k = orig.split(a).length - 1;
  if (k !== 1) { z.push('✗ ' + n + ': Stelle ' + k + '× statt 1×'); return; }
  const f = path.join(tmp, 'menue-' + i + '.js'); fs.writeFileSync(f, orig.replace(a, b));
  const r = lauf(f), treff = r.rot && r.rot.includes(soll);
  if (treff) gut++;
  z.push((treff ? '✓ ' : '✗ ') + n + ': ' + soll + (treff ? ' rot' : ' NICHT rot') + ' (ROT: ' + (r.rot ? r.rot.join(' ') : 'kein Ergebnis') + ')');
});
z.push('GEGENPROBEN: ' + gut + ' von ' + G.length + ' wie erwartet' + (vgl ? '' : ' · Vergleichslauf NICHT leer'));
console.log(z.join('\n')); fs.writeFileSync(path.join(ROOT, 'art/karte3/menue-gegenproben.txt'), z.join('\n') + '\n');
process.exitCode = gut === G.length && vgl ? 0 : 1;
