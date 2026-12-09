// THE BLOCK – Gegenproben der Prüfung des Basis-Kerns (Strang M, Paket K1a; Bauzettel docs/plan/bauzettel-basis-mh.md Abschnitt 4).
// Je Zeile eine verfälschte Kopie von src/k3/basis.js (Art „kern“), src/k3/aktionen.js („akt“) oder src/k3/spielstand.js („sp“); test/k3-basis.cjs läuft auf ihr und muss die genannte Prüfung rot melden.
// Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (F68). Vergleichslauf unverfälscht: „ROT:“ leer (F73, LM25).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), TEST = path.join(__dirname, 'k3-basis.cjs');
const DATEI = { kern: path.join(ROOT, 'src/k3/basis.js'), akt: path.join(ROOT, 'src/k3/aktionen.js'), sp: path.join(ROOT, 'src/k3/spielstand.js') }, ENV = { kern: 'BASIS_KERN', akt: 'BASIS_AKT', sp: 'BASIS_SP' };
const G = [
  ['drinnen = um die Tür herum', "drin(p) { const s = p || this.sp(); return !!s && im_vieleck(this.umriss, s.x, s.y); }", "drin(p) { const s = p || this.sp(); return !!s && (im_vieleck(this.umriss, s.x, s.y) || Math.hypot(s.x - this.tuer.x, s.y - this.tuer.y) < 2); }", 'BA1', 'kern'],
  ['Ebene nicht geprüft', "if (zahl(s.h) && Math.abs(s.h - q.h) > this.R.ebene_m) continue;", "", 'BA1', 'kern'],
  ['Nahradius 2 m', "nah_m: 1.5,", "nah_m: 2.0,", 'BA1', 'kern'],
  ['K1b: Munition nicht ins Lager', "      if (T.Sw && T.Sw.mun && T.Sw.mun.has(w)) {", "      if (0) {", 'BA6', 'kern'],
  ['K1b: zweite gleiche Waffe ins Lager', " if (this.lag.waffen.includes(w)) return this.nein('schon_im_lager');", "", 'BA6', 'kern'],
  ['K1b: Speichern überall im Kesselhaus', "!(T.Ba && T.Ba.stelle('bett'))", "!(T.Ba && T.Ba.drin())", 'BA3', 'sp'],
  ['Startgeld bleibt', "if (B && B.s + B.w > 0) G.vernichte(", "if (false) G.vernichte(", 'BA2', 'kern'],
  ['Geld verschwindet ohne Senke', "G.vernichte('sp:bar', B.s + B.w, 'auswaerts', { wie: 'schwarz_zuerst' });", "{ B.s = 0; B.w = 0; }", 'BA2', 'kern'],
  ['weiter() beendet den Weg', "if (i < 0 || i >= 3) return this.nein('kein_schritt');", "if (i < 0 || i >= 4) return this.nein('kein_schritt');", 'BA2', 'kern'],
  ['Ankunft schon vor der Tür', "if (this.anfang === 'unterwegs' && this.drin())", "if (this.anfang === 'unterwegs' && Math.hypot(this.sp().x - this.tuer.x, this.sp().y - this.tuer.y) < 3)", 'BA2', 'kern'],
  ['Speichern ohne Bett', "if (!this.stelle('bett')) return this.nein('kein_bett'); const T = this.T; if (!T.Sp)", "const T = this.T; if (!T.Sp)", 'BA3', 'kern'],
  ['Spielstand: Kesselhaus nicht erlaubt', "if (!o.entwickler && !this._wohnung() && !(T.Ba && T.Ba.stelle('bett')))", "if (!o.entwickler && !this._wohnung())", 'BA3', 'sp'],
  ['Schlafen 6 Stunden', "schlaf_s: 8 * H,", "schlaf_s: 6 * H,", 'BA4', 'kern'],
  ['Schlafen bei Fahndung', "if ((T.P && T.P.fahndung && T.P.fahndung.stufe) > 0) return 'gesucht';", "", 'BA4', 'kern'],
  ['Schlafen ohne Nachrechnen', "W.uhr.t = t0 + this.R.schlaf_s; W.schritt();", "W.uhr.t = t0 + this.R.schlaf_s; if (T.Wi) T.Wi.minute = Math.floor(t0 / 60);", 'BA4', 'kern'],
  ['fremde Kleidung erlaubt', "if (!this.kleider_.includes(k)) return this.nein('nicht_im_schrank');", "", 'BA5', 'kern'],
  ['Schrank merkt nichts', "!this.kleider_.includes(Q.kleidung)) this.kleider_.push(Q.kleidung); }", "false) this.kleider_.push(Q.kleidung); }", 'BA5', 'kern'],
  ['Waffe bleibt bei der Figur', "I.splice(i, 1); this.lag.waffen.push(w);", "this.lag.waffen.push(w);", 'BA6', 'kern'],
  // „Hand bleibt“ (T.Sw.waffe nicht leeren) entfällt seit K1b: zwischen Ein- und Auslagern läuft ein Schritt, und schuss.js leert die Hand einer nicht besessenen Waffe selbst – gleichwertig (LM13, LM37)
  ['Taschengrenze nicht geprüft', "if (Wa.in_tasche() + n > Wa.R.tasche_max) return this.nein('tasche_voll');", "", 'BA6', 'kern'],
  ['Lagergrenze nicht geprüft', "if (this._ware_im_lager() + n > this.R.ware_max) return this.nein('lager_voll');", "", 'BA6', 'kern'],
  ['Einstieg Geld schon vor der Ankunft', "if (h.id === 'kesselhaus' && this.anfang === 'angekommen') this._erledige('kesselhaus');", "if (h.id === 'kesselhaus' && (this.anfang === 'angekommen' || plus)) this._erledige('kesselhaus');", 'BA7', 'kern'],
  ['Einkauf überall', "else if (h.id === 'einkauf' && minus && this._nah_laden())", "else if (h.id === 'einkauf' && minus)", 'BA7', 'kern'],
  ['Einstieg ohne neues Spiel', "this.einstieg = { aktiv: false, erledigt: [] };", "this.einstieg = { aktiv: true, erledigt: [] };", 'BA7', 'kern'],
  ['Schlafen am Lager angeboten', "h('kh_schlafen', 'Basis', 'Schlafen (8 Stunden)', Q_KH, Object.assign(KH('bett')", "h('kh_schlafen', 'Basis', 'Schlafen (8 Stunden)', Q_KH, Object.assign(KH('lager')", 'BA8', 'akt'],
  ['Kesselhaus-Orte fehlen', "if (art.startsWith('kh_')) return T.Ba ? T.Ba.orte(art) : [];", "if (art.startsWith('kh_')) return [];", 'BA8', 'akt'],
  ['Zustand ohne Lager', "lager: this.lager(), kleider: this.kleider_.slice() }; }", "lager: { waffen: [], ware: {} }, kleider: this.kleider_.slice() }; }", 'BA9', 'kern'],
  ['Zustand ungeprüft', "      if (!gut) return this.nein('kaputt');", "      if (!d || typeof d !== 'object') return this.nein('kaputt');", 'BA9', 'kern'],
];
const orig = {}; for (const k in DATEI) orig[k] = fs.readFileSync(DATEI[k], 'utf8');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'basis-mut-'));
const lauf = env => { const r = cp.spawnSync('node', ['--max-old-space-size=6000', TEST], { env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: 600000 });
  const m = /ROT: ([^\n]*)/.exec(r.stdout || ''); return { rot: m ? m[1].trim().split(/\s+/).filter(Boolean) : null, out: (r.stdout || '') + (r.stderr || '') }; };
const z = []; let gut = 0;
const v = lauf({}); z.push('Vergleichslauf unverfälscht: ROT: ' + (v.rot ? v.rot.join(' ') || '(leer)' : 'kein Ergebnis'));
const vgl = v.rot && v.rot.length === 0; if (!vgl) z.push(v.out.slice(-1500));
G.forEach(([n, a, b, soll, art], i) => {
  const k = orig[art].split(a).length - 1;
  if (k !== 1) { z.push('✗ ' + n + ': Stelle ' + k + '× statt 1×'); return; }
  // die verfälschte Kopie liegt neben dem Original (gleiche relative Pfade für require)
  const f = path.join(path.dirname(DATEI[art]), '.mut-' + art + '-' + i + '.js'); fs.writeFileSync(f, orig[art].replace(a, b));
  let r; try { r = lauf({ [ENV[art]]: f }); } finally { fs.unlinkSync(f); }
  const treff = r.rot && r.rot.includes(soll);
  if (treff) gut++;
  z.push((treff ? '✓ ' : '✗ ') + n + ': ' + soll + (treff ? ' rot' : ' NICHT rot') + ' (ROT: ' + (r.rot ? r.rot.join(' ') : 'kein Ergebnis') + ')');
});
z.push('GEGENPROBEN: ' + gut + ' von ' + G.length + ' wie erwartet' + (vgl ? '' : ' · Vergleichslauf NICHT leer'));
console.log(z.join('\n')); fs.writeFileSync(path.join(ROOT, 'art/karte3/basis-gegenproben.txt'), z.join('\n') + '\n');
process.exitCode = gut === G.length && vgl ? 0 : 1;
