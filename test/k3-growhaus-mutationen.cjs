// THE BLOCK – Gegenproben der Prüfung des Growhaus-Kerns (Strang M, Paket K2a; Bauzettel docs/plan/bauzettel-growhaus-mh.md Abschnitt 4).
// Je Zeile eine verfälschte Kopie von src/k3/growhaus.js („kern“) oder src/k3/aktionen.js („akt“); test/k3-growhaus.cjs läuft auf ihr (ganz, wie der Vergleichslauf – F73)
// und muss die genannte Prüfung rot melden. Eine Gegenprobe zählt nur, wenn ihre Stelle genau einmal vorkommt (F68). Vergleichslauf unverfälscht: keine Prüfung rot (LM25).
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), TEST = path.join(__dirname, 'k3-growhaus.cjs');
const DATEI = { kern: path.join(ROOT, 'src/k3/growhaus.js'), akt: path.join(ROOT, 'src/k3/aktionen.js') }, ENV = { kern: 'GH_KERN', akt: 'GH_AKT' };
const G = [
  ['Anfangstöpfe fehlen', 'je_platz: 4, start_toepfe: 2,', 'je_platz: 4, start_toepfe: 0,', 'GH1', 'kern'],
  ['Ort ohne Basis (überall)', "const s = B.stelle('lager'); return s ? s.id : null; }", "const s = B.stelle('lager'); return s ? s.id : this.plaetze[0]; }", 'GH1', 'kern'],
  ['Topf ins Nichts bezahlt (Geld verschwindet)', "G.topf('kasse:' + id, 'kasse', id); if (!G.bezahle('kasse:' + id, pf, { grund })) return false;", "if (!G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return false;", 'GH2', 'kern'],
  ['Samen in die Kasse statt auswärts', "if (this._bar() < pf || !this.T.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return this.nein('kein_geld');", "if (!this._zahle(id, pf, 'samen')) return this.nein('kein_geld');", 'GH2', 'kern'],
  ['geschlossene Läden verkaufen', "      if (!this._offen(L)) return 'zu';", "", 'GH2', 'kern'],
  ['Abstand 10 m', 'laden_m: 8,', 'laden_m: 10,', 'GH2', 'kern'],
  ['falscher Laden verkauft', "      if (!arten.includes(L.art)) return 'falscher_laden';", "", 'GH2', 'kern'],
  ['Wassergrenze fehlt', " if (this.wasser + n > this.R.wasser_max) return this.nein('zu_viel');", "", 'GH2', 'kern'],
  // „Töpfe ohne Platzgrenze“ über da.length war gleichwertig (die Kennungen 1–4 begrenzen selbst) – jetzt die Zahl je Platz
  ['5 Töpfe je Platz', 'je_platz: 4, start_toepfe: 2,', 'je_platz: 5, start_toepfe: 2,', 'GH2', 'kern'],
  ['Samen werden nicht verbraucht', 'this.samen[sorte]--; Object.assign(P,', 'Object.assign(P,', 'GH3', 'kern'],
  ['Gießen braucht nur eine Flasche', "if (this.wasser < L.length) return this.nein('kein_wasser');", "if (this.wasser < 1) return this.nein('kein_wasser');", 'GH3', 'kern'],
  ['wächst auch trocken', 'feucht = Math.max(0, Math.min(t, P.feucht_bis) - P.t);', 'feucht = Math.max(0, t - P.t);', 'GH4', 'kern'],
  ['Musik ohne Tonträger', "return this.platte && this.an && !!(Fd && Fd.sammlung && Fd.sammlung.size > 0); }", "return this.platte && this.an; }", 'GH4', 'kern'],
  ['Musik 1,5', 'musik: 1.25,', 'musik: 1.5,', 'GH4', 'kern'],
  ['Ertrag Sorte 1 ist 5', "s1: { name: '[Sorte 1]', h: 48, n: 4 }", "s1: { name: '[Sorte 1]', h: 48, n: 5 }", 'GH4', 'kern'],
  ['Gießen hält 14 h', 'feucht_s: 12 * H, welk_s: 24 * H,', 'feucht_s: 14 * H, welk_s: 24 * H,', 'GH4', 'kern'],
  ['welkt nie', 'if (!this._reif(P) && t - P.feucht_bis > this.R.welk_s) {', 'if (false) {', 'GH5', 'kern'],
  ['auch reife Pflanzen welken', 'if (!this._reif(P) && t - P.feucht_bis > this.R.welk_s) {', 'if (t - P.feucht_bis > this.R.welk_s) {', 'GH5', 'kern'],
  ['Ernte nicht in die Tasche', 'k = Wa.einlege(this.R.ware, soll); n += k;', 'k = soll; n += k;', 'GH6', 'kern'],
  ['Ernten vor der Reife', "const L = this.toepfe_.filter(P => P.platz === h.p && this._reif(P));", "const L = this.toepfe_.filter(P => P.platz === h.p && P.sorte);", 'GH6', 'kern'],
  ['Handlung Säen fehlt am Lager', "h('gh_saeen', 'Basis', 'Samen in einen Topf säen', Q_GH, Object.assign({}, GHP,", "h('gh_saeen', 'Basis', 'Samen in einen Topf säen', Q_GH, Object.assign({}, GHP, { wo: 'kh_bett' },", 'GH6', 'akt'],
  ['Samen-Handlung ruft falsche Menge', "tue: (T, z, a) => T.Gh.kaufe_samen(z, a && a.sorte, a && a.n) });", "tue: (T, z, a) => T.Gh.kaufe_samen(z, a && a.sorte, 0) });", 'GH6', 'akt'],
  ['Wachsen hängt an der Zahl der Schritte', 'P.wachs = Math.min(soll, P.wachs + feucht * f);', 'P.wachs = Math.min(soll, P.wachs + Math.min(feucht, H) * f);', 'GH7', 'kern'],
  ['Schoki ohne Presse', "if (!this.presse) return this.nein('keine_presse');\n      const Wa", "\n      const Wa", 'GH8', 'kern'],
  ['Schoki zieht nichts ab', 'for (let i = 0; i < a; i++) Wa.nimm_heraus(this.R.ware);', '', 'GH8', 'kern'],
  ['Zustand ungeprüft', "      if (!gut) return this.nein('kaputt');", "      if (!d || !Array.isArray(d.toepfe)) return this.nein('kaputt');", 'GH9', 'kern'],
  ['Aufmerksamkeit zählt reife Pflanzen', 'pflanzen: this.toepfe_.filter(P => P.sorte && !this._reif(P)).length,', 'pflanzen: this.toepfe_.filter(P => P.sorte).length,', 'GH10', 'kern'],
  ['unterwegs Samen kaufen', " if (T.Wa && T.Wa.unterwegs && T.Wa.unterwegs()) return 'unterwegs';", "", 'GH10', 'kern'],
  ['im Auto gärtnern', " if (T.auto) return 'im_auto';", "", 'GH10', 'kern'],
  ['Gießen addiert auf', 'for (const P of L) P.feucht_bis = t + this.R.feucht_s;', 'for (const P of L) P.feucht_bis = Math.max(t, P.feucht_bis) + this.R.feucht_s;', 'GH10', 'kern'],
  ['Rest geht verloren', "if (k >= soll) Object.assign(P,", "if (k >= 1) Object.assign(P,", 'GH10', 'kern'],
  ['kein Ereignis bei der Ernte', "this.welt.ereignisse.melde('growhaus_ernte',", "(() => 0)('growhaus_ernte',", 'GH10', 'kern'],
  ['Musik ohne Plattenspieler', " if (!this.platte) return this.nein('kein_plattenspieler');", "", 'GH10', 'kern'],
  ['Zustand: feucht beliebig weit', " || P.feucht_bis > P.t + this.R.feucht_s) return false;", ") return false;", 'GH9', 'kern'],
  ['Zustand: Kennung frei', "if (P.id !== 'topf_' + P.platz + '_' + k || !/^[1-9][0-9]*$/.test(k) || +k > this.R.je_platz) return false;", "if (!P.id.startsWith('topf_' + P.platz)) return false;", 'GH9', 'kern'],
  ['Zustand ohne Zähler', "      for (const k of Object.keys(this.z)) this.z[k] = d.z[k];", "", 'GH9', 'kern'],
  ['Zustand ohne Wasser', 'samen: Object.assign({}, this.samen), wasser: this.wasser,', 'samen: Object.assign({}, this.samen), wasser: 0,', 'GH9', 'kern'],
];
const orig = {}; for (const k in DATEI) orig[k] = fs.readFileSync(DATEI[k], 'utf8');
const lauf = env => { const r = cp.spawnSync('node', ['--max-old-space-size=6000', TEST], { env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: 600000 });
  const out = r.stdout || ''; const rot = [...out.matchAll(/^(GH\d+) ROT:/gm)].map(m => m[1]); const fertig = /ERGEBNIS:/.test(out); return { rot: fertig ? rot : null, out: out + (r.stderr || '') }; };
const z = []; let gut = 0;
const v = lauf({}); z.push('Vergleichslauf unverfälscht: ROT: ' + (v.rot ? v.rot.join(' ') || '(leer)' : 'kein Ergebnis'));
const vgl = v.rot && v.rot.length === 0; if (!vgl) z.push(v.out.slice(-1500));
G.forEach(([n, a, b, soll, art], i) => {
  const k = orig[art].split(a).length - 1;
  if (k !== 1) { z.push('✗ ' + n + ': Stelle ' + k + '× statt 1×'); return; }
  const f = path.join(path.dirname(DATEI[art]), '.mut-gh-' + art + '-' + i + '.js'); fs.writeFileSync(f, orig[art].replace(a, b));
  let r; try { r = lauf({ [ENV[art]]: f }); } finally { fs.unlinkSync(f); }
  const treff = r.rot && r.rot.includes(soll);
  if (treff) gut++;
  z.push((treff ? '✓ ' : '✗ ') + n + ': ' + soll + (treff ? ' rot' : ' NICHT rot') + ' (ROT: ' + (r.rot ? r.rot.join(' ') || '–' : 'kein Ergebnis') + ')');
});
z.push('GEGENPROBEN: ' + gut + ' von ' + G.length + ' wie erwartet' + (vgl ? '' : ' · Vergleichslauf NICHT leer'));
console.log(z.join('\n')); fs.writeFileSync(path.join(ROOT, 'art/karte3/growhaus-gegenproben.txt'), z.join('\n') + '\n');
process.exitCode = gut === G.length && vgl ? 0 : 1;
