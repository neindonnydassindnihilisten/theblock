// THE BLOCK – Gegenproben der Prüfung des Bau-Kerns (Strang M, Paket K3a; Bauzettel docs/plan/bauzettel-bauen-mh.md Abschnitt 4).
// Je Zeile eine verfälschte Kopie von src/k3/bauen.js („kern“) oder src/k3/aktionen.js („akt“); test/k3-bauen.cjs läuft auf ihr (ganz, wie der Vergleichslauf – F73)
// und muss die genannte Prüfung rot melden. Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (F68). Vergleichslauf unverfälscht: keine Prüfung rot (LM25).
// Aufruf: node test/k3-bauen-mutationen.cjs  (rund 15 Minuten; Beleg art/karte3/bauen-gegenproben.txt)
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), TEST = path.join(__dirname, 'k3-bauen.cjs');
const DATEI = { kern: path.join(ROOT, 'src/k3/bauen.js'), akt: path.join(ROOT, 'src/k3/aktionen.js') }, ENV = { kern: 'BU_KERN', akt: 'BU_AKT' };
const G = [
  ['belegte Plätze aus den Daten vergessen', "this.S[b.id] = { bauteil: b.belegt ? b.belegt.bauteil : null, stufe: b.belegt ? b.belegt.stufe : 0, baustelle: null };", "this.S[b.id] = { bauteil: null, stufe: 0, baustelle: null };", 'BU1', 'kern'],
  ['Garage braucht 30 Einheiten', "{ n: '[Garage]', mat: 40, h: 30 }", "{ n: '[Garage]', mat: 30, h: 30 }", 'BU5', 'kern'],   // BU1 zeigt im Katalog nur die nächste Stufe (Stufe 1) – die Garage misst BU5
  ['Lieferung ohne Aufpreis', 'const pf = n * this.R.mat_pf + this.R.liefer_pf;', 'const pf = n * this.R.mat_pf;', 'BU2', 'kern'],
  ['Lieferung sofort', 'const t = this.jetzt() + this.R.liefer_s;', 'const t = this.jetzt();', 'BU2', 'kern'],
  ['Bestellen bei geschlossenem Laden', "if (gl) return this.nein(gl); if (!this._offen(this.laeden.get(id))) return this.nein('zu');\n      if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge');\n      if (this.material", "if (gl) return this.nein(gl);\n      if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge');\n      if (this.material", 'BU2', 'kern'],
  ['Hof ohne Grenze', "      if (this.material + this._unterwegs() + n > this.R.hof_max) return this.nein('hof_voll');\n", '', 'BU2', 'kern'],
  ['Geld verschwindet statt Kasse', 'return G.bezahle(nach, pf, { grund }); }', "return G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' }); }", 'BU2', 'kern'],
  ['Lieferung kommt bei Sprung immer wieder', ' this.lieferungen = this.lieferungen.filter(l => l.t > t);', '', 'BU2', 'kern'],
  ['Abholen ohne Transporter', " if (!this._transporter()) return this.nein('kein_transporter');", '', 'BU3', 'kern'],
  ['Kompaktwagen ist Transporter', "'bulli_alt', 'kipper'],", "'bulli_alt', 'kipper', 'kompakt'],", 'BU3', 'kern'],
  ['Ladung ohne Grenze', " if (da + n > this.R.ladung_max) return this.nein('zu_viel');", '', 'BU3', 'kern'],
  ['Abladen überall', "      if (!this.auf_grund(this._auto_lage())) return this.nein('nicht_auf_dem_grundstueck');\n", '', 'BU3', 'kern'],
  ['Abladen aus jedem Wagen', "if (!T.auto || !this.ladung || this.ladung.auto !== T.auto.id) return this.nein('keine_ladung');", "if (!T.auto || !this.ladung) return this.nein('keine_ladung');", 'BU3', 'kern'],
  ['Klauen bei offenem Laden', "      if (this._offen(this.laeden.get(id))) return this.nein('offen');\n", '', 'BU4', 'kern'],
  ['Klauen ohne Ereignis', " this._melde('verdaechtiges_verhalten', s.x, s.y, { art: 'bau_klau', laden: id });", '', 'BU4', 'kern'],
  ['Klauen ohne Sperre', " if (zahl(this.klau_bis[id]) && this.klau_bis[id] > t) return this.nein('gesperrt');", '', 'BU4', 'kern'],
  ['Geklautes bleibt getragen', 'if (this.traegt > 0 && !this.T.auto && this.auf_grund()) {', 'if (false) {', 'BU4', 'kern'],
  ['Material wird nicht verbraucht', 'this.material -= X.mat; S.baustelle =', 'S.baustelle =', 'BU5', 'kern'],
  ['Arbeit 3 Stunden', 'arbeit_s: 2 * H,', 'arbeit_s: 3 * H,', 'BU5', 'kern'],
  ['Sportecke nur eine Stufe', ", { n: '[Korb und Hantelbank]', mat: 6, h: 3 }]", ']', 'BU5', 'kern'],
  ['Rohbau erst ab der Hälfte', "return a < 1 / 3 ? 'baugrube' : 'rohbau';", "return a < 1 / 2 ? 'baugrube' : 'rohbau';", 'BU6', 'kern'],
  ['Amt schreibt immer', 'if (w < this.R.amt_p) {', 'if (true) {', 'BU7', 'kern'],
  ['Amt würfelt frei', "const w = this.wuerfel(this.W().saat, 'bau-amt', id, B.stufe, this.nr);", 'const w = Math.random();', 'BU7', 'kern'],
  ['Besuch nach 24 h', 'besuch_s: 48 * H,', 'besuch_s: 24 * H,', 'BU7', 'kern'],
  ['nie Strafe, immer Abriss', 'if (Am && this._bar() >= this.R.strafe_pf && this._zahle(', 'if (false && this._zahle(', 'BU7', 'kern'],
  ['Abriss reißt nichts ab', 'if (S.bauteil === A.bauteil && S.stufe >= A.stufe) {', 'if (false) {', 'BU7', 'kern'],
  ['Ereignisse nach dem Gedränge verloren', '      this._raus();\n    }', '    }', 'BU7', 'kern'],
  ['Schmieren wirkt nicht beim Besuch', "if (this._geschmiert(t)) { A.erledigt = 'abgewendet';", "if (false) { A.erledigt = 'abgewendet';", 'BU8', 'kern'],
  ['Schmieren hält Briefe nicht auf', '      if (this._geschmiert(t)) return;\n', '', 'BU8', 'kern'],
  ['Schmieren 10 Tage', 'schmier_s: 30 * TAG,', 'schmier_s: 10 * TAG,', 'BU8', 'kern'],
  ['Schmieren bei geschlossenem Amt', "const gl = this._laden(id, this.R.amt_arten); if (gl) return this.nein(gl); if (!this._offen(this.laeden.get(id))) return this.nein('zu');", "const gl = this._laden(id, this.R.amt_arten); if (gl) return this.nein(gl);", 'BU8', 'kern'],
  ['Schmiergeld verschwindet', "if (!G.buche('sp:bar', 'person:amt', this.R.schmier_pf, 'schmieren', { wie: 'schwarz_zuerst' }))", "if (!G.vernichte('sp:bar', this.R.schmier_pf, 'auswaerts', { wie: 'schwarz_zuerst' }))", 'BU8', 'kern'],
  ['Carport nicht versteckt', 'if (s >= 2) N.versteckt++;', 'if (s >= 3) N.versteckt++;', 'BU9', 'kern'],
  ['Lager 100 statt 150', 'const LAGER = [0, 50, 150, 300];', 'const LAGER = [0, 50, 100, 300];', 'BU9', 'kern'],
  ['Zustand ungeprüft', "      if (!gut) return this.nein('kaputt');", "      if (!obj(d)) return this.nein('kaputt');", 'BU10', 'kern'],
  ['Zustand ohne Lieferungen', 'lieferungen: this.lieferungen.map(l => ({ t: l.t, n: l.n })),', 'lieferungen: [],', 'BU10', 'kern'],
  ['Zustand ohne Schmieren', 'this.schmier_bis = d.schmier_bis;', 'this.schmier_bis = null;', 'BU10', 'kern'],
  ['Bauen im Auto', " if (T.auto) return 'im_auto';", '', 'BU11', 'kern'],
  ['fremdes Bauteil auf belegtem Platz', "      if (S.bauteil && S.bauteil !== teil) return this.nein('belegt');\n", '', 'BU11', 'kern'],
  ['Crew baut schon', 'crew: false ', 'crew: true ', 'BU11', 'kern'],
  ['Abriss bis zur Stufe des Briefs', 'S.stufe -= 1; if (S.stufe === 0) S.bauteil = null;', 'S.stufe = A.stufe - 1; if (S.stufe === 0) S.bauteil = null;', 'BU7', 'kern'],
  ['Material der Baustelle beim Abriss weg', 'this.material = Math.min(this.R.hof_max, this.material + m); S.baustelle = null;', 'S.baustelle = null;', 'BU7', 'kern'],
  ['Klauen bei vollem Hof', "      if (this.material + this._unterwegs() + this.R.klau_n > this.R.hof_max) return this.nein('hof_voll');", '', 'BU4', 'kern'],
  ['Geklautes im Auto abgelegt', 'if (this.traegt > 0 && !this.T.auto && this.auf_grund()) {', 'if (this.traegt > 0 && this.auf_grund()) {', 'BU4', 'kern'],
  ['Ladung im anderen Wagen sperrt', '{ this.z.verloren += this.ladung.n; this.ladung = null; }', "return this.nein('ladung_anderswo');", 'BU3', 'kern'],
  ['Klauen auch am offenen Laden angeboten', "if (was === 'klauen' && frei && !this.traegt) for (const L of laeden(this.R.baumarkt_arten)) if (!this._offen(L)) out.add(L.id);", "if (was === 'klauen' && frei && !this.traegt) for (const L of laeden(this.R.baumarkt_arten)) out.add(L.id);", 'BU2', 'kern'],
  ['Arbeiten ohne Baustelle angeboten', "if (was === 'arbeiten') return S.baustelle ? id : null;", "if (was === 'arbeiten') return id;", 'BU1', 'kern'],   // BU6 misst das Angebot mit Baustelle, BU1 ohne
  ['Anfangen mit Baustelle angeboten', "if (was === 'anfangen') return !S.baustelle && this.katalog(id).length ? id : null;", "if (was === 'anfangen') return id;", 'BU6', 'kern'],
  ['Schmieren ohne Ende', 'return this.schmier_bis !== null && this.schmier_bis >= t; }', 'return this.schmier_bis !== null; }', 'BU8', 'kern'],
  ['Zustand: Amt-Nummern doppelt', " if (new Set(nrn).size !== nrn.length || nrn.some(n => n < 1 || n > d.amt_nr)) return false;", '', 'BU10', 'kern'],
  ['Zustand: Hof über die Grenze', "        if (d.material + d.lieferungen.reduce((a, l) => a + l.n, 0) > this.R.hof_max) return false;", '', 'BU10', 'kern'],
  ['Handlung Arbeiten ruft den Katalog', 'tue: (T, z) => T.Bau.arbeite(z) }));', 'tue: (T, z) => ({ ok: true, k: T.Bau.katalog(z) }) }));', 'BU5', 'akt'],
  ['Handlung Abholen ohne Menge', 'tue: (T, z, a) => T.Bau.hole_ab(z, a) }));', 'tue: (T, z, a) => T.Bau.hole_ab(z, 1) }));', 'BU3', 'akt'],
];
const orig = {}; for (const k in DATEI) orig[k] = fs.readFileSync(DATEI[k], 'utf8');
const lauf = env => { const r = cp.spawnSync('node', ['--max-old-space-size=6000', TEST], { env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: 600000, cwd: '/tmp' });
  const out = r.stdout || ''; const rot = [...out.matchAll(/^(BU\d+): ROT/gm)].map(m => m[1]); const fertig = /ERGEBNIS:/.test(out); return { rot: fertig ? rot : null, out: out + (r.stderr || '') }; };
const z = []; let gut = 0;
const v = lauf({}); z.push('Vergleichslauf unverfälscht: ROT: ' + (v.rot ? v.rot.join(' ') || '(leer)' : 'kein Ergebnis'));
const vgl = v.rot && v.rot.length === 0; if (!vgl) z.push(v.out.slice(-1500));
const MUT_NUR = process.env.MUT_NUR ? process.env.MUT_NUR.split('|') : null;   // nur die genannten Gegenproben (Nachlauf)
G.forEach(([n, a, b, soll, art], i) => {
  if (MUT_NUR && !MUT_NUR.includes(n)) return;
  const k = orig[art].split(a).length - 1;
  if (k !== 1) { z.push('✗ ' + n + ': Stelle ' + k + '× statt 1×'); return; }
  const f = path.join(path.dirname(DATEI[art]), '.mut-bau-' + art + '-' + i + '.js'); fs.writeFileSync(f, orig[art].replace(a, b));
  let r; try { r = lauf({ [ENV[art]]: f }); } finally { fs.unlinkSync(f); }
  const treff = r.rot && r.rot.includes(soll);
  if (treff) gut++;
  z.push((treff ? '✓ ' : '✗ ') + n + ': ' + soll + (treff ? ' rot' : ' NICHT rot') + ' (ROT: ' + (r.rot ? r.rot.join(' ') || '–' : 'kein Ergebnis') + ')');
  console.log(z[z.length - 1]);
});
z.push('GEGENPROBEN: ' + gut + ' von ' + (MUT_NUR ? MUT_NUR.length : G.length) + ' wie erwartet' + (vgl ? '' : ' · Vergleichslauf NICHT leer'));
console.log(z.join('\n')); fs.writeFileSync(path.join(ROOT, MUT_NUR ? 'art/karte3/bauen-gegenproben-nachlauf.txt' : 'art/karte3/bauen-gegenproben.txt'), z.join('\n') + '\n');
process.exitCode = gut === (MUT_NUR ? MUT_NUR.length : G.length) && vgl ? 0 : 1;
