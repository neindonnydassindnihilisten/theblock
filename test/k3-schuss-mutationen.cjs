// THE BLOCK – Gegenproben der Prüfung Schusswaffen (F65): echte Fehler in den Kernen Schuss und Nahkampf (Schnittstelle für C3). Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz].
// test/k3-schuss.cjs baut je Zeile eine verfälschte Kopie und lässt sich darauf laufen; jede muss mindestens eine Prüfung rot machen (der Kern muss dabei laden, F68).
// Jede Zahl aus REGELN hat Zeilen nach beiden Seiten (F70, F71). Als gleichwertig nicht aufgenommen: am Ende begründet (F72a).
const K = 'src/k3/schuss.js', NK = 'src/k3/nahkampf.js';
const Z = {
  pistole: "pistole: { schaden: 25, takt_s: 0.3, reich_m: 30, magazin: 12, nachladen_s: 1.5, packung: 50, preis_dm: 400, packung_dm: 45 }",
  revolver: "revolver: { schaden: 45, takt_s: 0.6, reich_m: 30, magazin: 6, nachladen_s: 2, packung: 50, preis_dm: 300, packung_dm: 30 }",
  mp: "mp: { schaden: 15, takt_s: 0.1, reich_m: 25, magazin: 30, nachladen_s: 2, packung: 100, preis_dm: 800, packung_dm: 90 }",
  flinte: "flinte: { schaden: 100, takt_s: 0.9, reich_m: 15, magazin: 6, nachladen_s: 3, packung: 25, preis_dm: 600, packung_dm: 35, nah_m: 5 }",
  abgesaegt: "abgesaegt: { schaden: 100, takt_s: 0.6, reich_m: 8, magazin: 2, nachladen_s: 2, packung: 25, preis_dm: 350, packung_dm: 35, nah_m: 3 }",
  kalasch: "kalasch: { schaden: 30, takt_s: 0.1, reich_m: 75, magazin: 30, nachladen_s: 2.5, packung: 100, preis_dm: 1000, packung_dm: 65 }",
  sniper: "sniper: { schaden: 125, takt_s: 1.4, reich_m: 100, magazin: 5, nachladen_s: 3, packung: 20, preis_dm: 2500, packung_dm: 50 }"
};
const zeile = (name, w, von, nach) => [name, K, Z[w], Z[w].replace(von, nach)];
const je = [];
// ---- Waffentabelle: jede Zahl nach beiden Seiten (Schaden über der Grenze 100 nur nach unten) ----
const mehr = (x, d) => String(Math.round((x + d) * 100) / 100);
for (const w of Object.keys(Z)) {
  const m = Z[w].match(/schaden: ([\d.]+), takt_s: ([\d.]+), reich_m: ([\d.]+), magazin: (\d+), nachladen_s: ([\d.]+), packung: (\d+), preis_dm: (\d+), packung_dm: (\d+)(?:, nah_m: (\d+))?/);
  const [_, sch, ta, re, ma, la, pa, pr, pd, nah] = m.map(v => v === undefined ? undefined : +v);
  if (sch < 100) je.push(zeile('S5 ' + w + ' Schaden +1', w, 'schaden: ' + sch, 'schaden: ' + (sch + 1)));
  je.push(zeile('S5 ' + w + ' Schaden −1', w, 'schaden: ' + sch, 'schaden: ' + (sch - (sch > 100 ? 26 : 1))));
  je.push(zeile('S3 ' + w + ' Takt länger', w, 'takt_s: ' + ta, 'takt_s: ' + mehr(ta, 0.1)), zeile('S3 ' + w + ' Takt kürzer', w, 'takt_s: ' + ta, 'takt_s: ' + mehr(ta, -0.05)));
  je.push(zeile('S4 ' + w + ' reicht weiter', w, 'reich_m: ' + re, 'reich_m: ' + (re + 1)), zeile('S4 ' + w + ' reicht kürzer', w, 'reich_m: ' + re, 'reich_m: ' + (re - 1)));
  je.push(zeile('S2 ' + w + ' Magazin +1', w, 'magazin: ' + ma, 'magazin: ' + (ma + 1)), zeile('S2 ' + w + ' Magazin −1', w, 'magazin: ' + ma, 'magazin: ' + (ma - 1)));
  je.push(zeile('S2 ' + w + ' Nachladen länger', w, 'nachladen_s: ' + la, 'nachladen_s: ' + mehr(la, 0.5)), zeile('S2 ' + w + ' Nachladen kürzer', w, 'nachladen_s: ' + la, 'nachladen_s: ' + mehr(la, -0.5)));
  je.push(zeile('S2 ' + w + ' Packung +1', w, 'packung: ' + pa, 'packung: ' + (pa + 1)), zeile('S2 ' + w + ' Packung −1', w, 'packung: ' + pa, 'packung: ' + (pa - 1)));
  je.push(zeile('S8 ' + w + ' teurer', w, 'preis_dm: ' + pr, 'preis_dm: ' + (pr + 1)), zeile('S8 ' + w + ' billiger', w, 'preis_dm: ' + pr, 'preis_dm: ' + (pr - 1)));
  je.push(zeile('S8 ' + w + ' Packung teurer', w, 'packung_dm: ' + pd, 'packung_dm: ' + (pd + 1)), zeile('S8 ' + w + ' Packung billiger', w, 'packung_dm: ' + pd, 'packung_dm: ' + (pd - 1)));
  if (nah) je.push(zeile('S5 ' + w + ' voller Schaden weiter', w, 'nah_m: ' + nah, 'nah_m: ' + (nah + 1)), zeile('S5 ' + w + ' voller Schaden kürzer', w, 'nah_m: ' + nah, 'nah_m: ' + (nah - 1)));
}
module.exports = je.concat([
  // ---- übrige Zahlen aus REGELN ----
  ['S8 Baseballschläger 36 DM', K, 'baseball: 35,', 'baseball: 36,'], ['S8 Messer 24 DM', K, 'messer: 25,', 'messer: 24,'], ['S8 Schlagring 21 DM', K, 'schlagring: 20,', 'schlagring: 21,'], ['S8 Machete 39 DM', K, 'machete: 40 }', 'machete: 39 }'],
  ['S5 Schrot-Rest 0,4', K, 'schrot_rest: 0.3,', 'schrot_rest: 0.4,'], ['S5 Schrot-Rest 0,2', K, 'schrot_rest: 0.3,', 'schrot_rest: 0.2,'],
  ['S4 Kegel 11°', K, 'kegel_grad: 10,', 'kegel_grad: 11,'], ['S4 Kegel 9°', K, 'kegel_grad: 10,', 'kegel_grad: 9,'],
  ['S5 Treffer an der Reichweite 0,6', K, 'treffer_fern: 0.5,', 'treffer_fern: 0.6,'], ['S5 Treffer an der Reichweite 0,4', K, 'treffer_fern: 0.5,', 'treffer_fern: 0.4,'],
  ['S8 Händler 3,5 m', K, 'haendler_m: 3,', 'haendler_m: 3.5,'], ['S8 Händler 2,5 m', K, 'haendler_m: 3,', 'haendler_m: 2.5,'],
  ['S7 Schuss 100 m weit', K, 'ereignis_m: 150,', 'ereignis_m: 100,'], ['S7 Schuss 30 s', K, 'ereignis_s: 60', 'ereignis_s: 30'],
  // ---- S1 Waffen, Hand, Besitz ----
  ['S1 besitzt jede Waffe', K, 'besitzt(w) { const I = this.inventar(); return !!I && I.waffen.includes(w); }', 'besitzt(w) { return true; }'],
  ['S1 Hand ohne Blick ins Inventar', K, 'hand() { return this.waffe && this.besitzt(this.waffe) ? this.waffe : null; }', 'hand() { return this.waffe; }'],
  ['S1 Munition ohne Blick ins Inventar', K, 'return M && this.besitzt(w) ? { mag: M.mag, vorrat: M.vorrat }', 'return M ? { mag: M.mag, vorrat: M.vorrat }'],
  ['S1 wählt ohne Besitz', K, "if (!this.besitzt(w)) return this.nein('nicht_im_besitz'); if (this.waffe !== w)", 'if (this.waffe !== w)'],
  
  ['S1 Munition bleibt nach Festnahme', K, 'for (const w of [...this.mun.keys()]) if (!this.besitzt(w)) this.mun.delete(w);', ''],
  ['S1 Wahl bleibt nach Festnahme', K, 'if (this.waffe && !this.besitzt(this.waffe)) this.waffe = null;', ''],
  ['S1 gib ohne Inventar', K, "const I = this.inventar(); if (!I) return this.nein('kein_inventar');\n      if (!I.waffen.includes(w))", "const I = this.inventar() || { waffen: [] };\n      if (!I.waffen.includes(w))"],
  ['S1 gib legt die Waffe doppelt ins Inventar', K, 'if (!I.waffen.includes(w)) I.waffen.push(w);', 'I.waffen.push(w);'],
  ['S1 Nahkampf: Wahl legt die Schusswaffe nicht weg', NK, 'this.waffe = w; this.lege_fern_weg(); return { ok: true, waffe: w };', 'this.waffe = w; return { ok: true, waffe: w };'],
  ['S1 Verknüpfung ohne eine Hand', K, 'q.K.hand_fern = () => S.hand(); q.K.lege_fern_weg', 'q.K.lege_fern_weg'],
  // ---- S2 Munition und Nachladen ----
  ["S2 Packung ohne Laden", K, "if (neu) { const n = Math.min(W.magazin, M.vorrat); M.mag = n; M.vorrat -= n; } }", "}"],
  ['S2 Laden füllt nur halb', K, 'const n = Math.min(W.magazin, M.vorrat); M.mag = n; M.vorrat -= n; }', 'const n = Math.min(Math.floor(W.magazin / 2), M.vorrat); M.mag = n; M.vorrat -= n; }'],
  ['S2 Schuss kostet nichts', K, 'M.mag--; this.frei_ab', 'this.frei_ab'],
  ["S2 leer geschossen lädt nicht nach", K, "if (M.mag === 0 && M.vorrat > 0) this.starte_laden(w);   // leer geschossen", "if (false) this.starte_laden(w);   // leer geschossen"],
  ['S2 Nachladen sofort', K, 'if (this.lade_w && this.echt >= this.lade_bis - 1e-9) {', 'if (this.lade_w) {'],
  ['S2 Nachladen holt alles aus dem Vorrat', K, 'n = Math.min(W.magazin - M.mag, M.vorrat); M.mag += n; M.vorrat -= n;', 'n = M.vorrat; M.mag += n; M.vorrat -= n;'],
  ['S2 Nachladen ohne Abzug vom Vorrat', K, 'M.mag += n; M.vorrat -= n; this.z.nachgeladen++;', 'M.mag += n; this.z.nachgeladen++;'],
  ['S2 Schuss beim Nachladen', K, "if (this.lade_w === w) return this.nein('laedt');\n      if (this.echt < this.frei_ab", 'if (this.echt < this.frei_ab'],
  ['S2 voll nachladen erlaubt', K, "if (M.mag >= W.magazin) return this.nein('voll');", ''],
  ['S2 ohne Vorrat nachladen', K, "if (!M || M.vorrat <= 0) return this.nein('keine_munition'); if (M.mag", "if (!M) return this.nein('keine_munition'); if (M.mag"],
  ['S2 Wechsel bricht Nachladen nicht ab', K, 'if (this.lade_w && (this.lade_w !== this.waffe || !this.mun.has(this.lade_w))) this.lade_ab();', ''],
  ['S2 ohne Munition geschossen', K, "if (!M || M.mag <= 0) return this.nein('keine_munition');", "if (!M) return this.nein('keine_munition');"],
  // ---- S3 Takt ----
  ['S3 kein Takt', K, "if (this.echt < this.frei_ab - 1e-9) return this.nein('takt');", ''],
  ['S3 Takt eine Runde zu lang', K, 'this.frei_ab = this.echt + W.takt_s;', 'this.frei_ab = this.echt + W.takt_s + 1 / 30;'],
  // ---- S4 Ziel und Sperren ----
  ["S4 Liegende sind Ziele", K, "const S = this.K.stand(m); if (S && S.lage === 'tot') continue;", "const S = this.K.stand(m); if (S && S.lage !== 'steht' && S.lage !== 'boden') continue;"],
  ["S4 Umgestoßene sind keine Ziele", K, "const S = this.K.stand(m); if (S && S.lage === 'tot') continue;", "const S = this.K.stand(m); if (S && S.lage !== 'steht') continue;"],
  ['S4 der Fernste', K, 'if (d > reich + 1e-9 || d >= bd) continue;', 'if (d > reich + 1e-9 || d <= -bd) continue;'],
  ['S4 ohne Kegel', K, 'if (Math.abs(a) > gr + 1e-9) continue; }\n        if (!this.N.frei(s.x, s.y, q.x, q.y)) continue;\n        bd = d; b = { m, d, q };', '}\n        if (!this.N.frei(s.x, s.y, q.x, q.y)) continue;\n        bd = d; b = { m, d, q };'],
  ['S4 durch die Wand', K, 'if (!this.N.frei(s.x, s.y, q.x, q.y)) continue;\n        bd = d; b = { m, d, q };', 'bd = d; b = { m, d, q };'],
  ['S4 Schuss aus dem Auto', K, "darf() { const g = this.L ? this.L.gesperrt() : null; if (g) return g; if (this.im_auto()) return 'im_auto';", 'darf() { const g = this.L ? this.L.gesperrt() : null; if (g) return g;'],
  ['S4 Schuss trotz Sperre', K, "darf() { const g = this.L ? this.L.gesperrt() : null; if (g) return g;", 'darf() { const g = null; if (g) return g;'],
  ['S4 Schuss im Liegen', K, "if (this.L && this.L.liegt()) return 'liegt'; return null; }", 'return null; }'],
  ['S4 Kauf trotz Sperre', K, "kaufe(w) {\n      const g = this.darf(); if (g) return this.nein(g);", 'kaufe(w) {'],
  ['S4 Nachladen trotz Sperre', K, "lade() {\n      const g = this.darf(); if (g) return this.nein(g);", 'lade() {'],
  // ---- S5 Treffer und Schaden ----
  ['S5 immer getroffen', K, 'const trifft = this.zufall.zahl() < this.trefferchance(w, Z.d);', 'const trifft = true;'],
  ['S5 Treffer nah nicht sicher', K, 'return d <= R / 3 + 1e-9 ? 1 :', 'return d <= R / 3 + 1e-9 ? 0.9 :'],
  ['S5 Treffer fällt ab der Hälfte', K, 'return d <= R / 3 + 1e-9 ? 1 : 1 - (1 - this.R.treffer_fern) * (d - R / 3) / (R * 2 / 3);', 'return d <= R / 2 + 1e-9 ? 1 : 1 - (1 - this.R.treffer_fern) * (d - R / 2) / (R / 2);'],
  ['S5 Schrot ohne Abfall', K, "if (!W.nah_m || d <= W.nah_m + 1e-9) return W.schaden;", 'return W.schaden;'],
  ['S5 Schrot fällt auf null', K, 'Math.round(W.schaden * (1 - (1 - this.R.schrot_rest)', 'Math.round(W.schaden * (1 - (1)'],
  ['S5 Schrot abgerundet', K, 'return Math.round(W.schaden * (1 - (1 - this.R.schrot_rest) * (d - W.nah_m) / (W.reich_m - W.nah_m))); }', 'return Math.floor(W.schaden * (1 - (1 - this.R.schrot_rest) * (d - W.nah_m) / (W.reich_m - W.nah_m))); }'],
  ['S5 Treffer ohne Schaden', K, "const r = this.K.verletze(Z.m, this.schaden(w, Z.d), { waffe: w, art: 'schuss', d: Z.d }); this.z.treffer++;", 'const r = null; this.z.treffer++;'],
  ['S5 Treffer als Schlag', K, "{ waffe: w, art: 'schuss', d: Z.d }", "{ waffe: w, art: 'schlag', d: Z.d }"],
  ['S5 Nahkampf: angeschossen wehrt sich', NK, "S.haltung = W.art !== 'schuss' && p.alter", 'S.haltung = p.alter'],
  ['S5 Nahkampf: Gegner flieht nicht vor dem Schuss', NK, "(this.fahrbahn(m) || W.art === 'schuss')", '(this.fahrbahn(m))'],
  ['S5 Nahkampf: Grund der Beförderung', NK, "const grund = W.art === 'schuss' ? 'angeschossen' : 'geschlagen';", "const grund = 'geschlagen';"],
  // ---- S6 Tot ----
  ['S6 Nahkampf: Schuss haut nur um', NK, "if (W.art === 'schuss') { S.lage = 'tot'; S.bis = this.echt + this.R.abholen_s; this.z.tot++; }\n      else if", 'if'],
  ['S6 Nahkampf: Tote stehen auf', NK, "if (W.art === 'schuss') { S.lage = 'tot'; S.bis = this.echt + this.R.abholen_s; this.z.tot++; }", "if (W.art === 'schuss') { S.lage = 'umgehauen'; S.bis = this.echt + this.R.ko_s; this.z.tot++; }"],
  ['S6 Nahkampf: Tote werden nicht abgeholt', NK, "if ((S.lage === 'schwer' || S.lage === 'tot') && this.echt >= S.bis - 1e-9) {", "if (S.lage === 'schwer' && this.echt >= S.bis - 1e-9) {"],
  ['S6 Nahkampf: Tote nur 3 Tage weg', NK, "this.versorgt.set(S.id, S.lage === 'tot' ? Infinity : ", 'this.versorgt.set(S.id, '],
  ['S6 Nahkampf: kein Ereignis person_tot', NK, "if (S.lage === 'tot') this.melde('person_tot', q, { opfer: m.nr, waffe: w });\n      else ", ''],
  ["S6 Nahkampf: Tote werden getroffen", NK, "if (S && S.lage === 'tot') return this.nein('liegt');\n", ""],
  ['S6 Nahkampf: Tote sind Ziele im Nahkampf', NK, "S.lage === 'schwer' || S.lage === 'tot')) continue;", "S.lage === 'schwer')) continue;"],
  ['S6 Geld für den Toten', K, "tot: !!(r && r.umgehauen), boerse_pf: r ? r.boerse_pf : 0 };", "tot: !!(r && r.umgehauen), boerse_pf: r ? r.boerse_pf : 0, _: this.G && this.G.schoepfe('sp:bar', 100, 's', 'entwickler') };"],
  // ---- S7 Ereignisse ----
  ['S7 kein Ereignis Schuss', K, "this.melde('schuss', s, { waffe: w, ziel: Z.m.nr, getroffen: trifft });", ''],
  ['S7 Schuss ins Leere still', K, "this.z.leer++; this.melde('schuss', s, { waffe: w, ziel: 0, getroffen: false });", 'this.z.leer++;'],
  ['S7 Schuss am Ort des Ziels', K, "this.melde('schuss', s, { waffe: w, ziel: Z.m.nr, getroffen: trifft });", "this.melde('schuss', Z.q, { waffe: w, ziel: Z.m.nr, getroffen: trifft });"],
  ['S7 Schuss meldet immer getroffen', K, '{ waffe: w, ziel: Z.m.nr, getroffen: trifft }', '{ waffe: w, ziel: Z.m.nr, getroffen: true }'],
  ['S7 Schuss ohne Auslöser', K, "dauer: this.R.ereignis_s, von: 'spieler', daten }", "dauer: this.R.ereignis_s, von: 'test', daten }"],
  ['S7 Kauf weit gemeldet', K, "this.melde('waffe_gekauft', H, { haendler: H.id, waffe: was, betrag: pf, grund }, 0);", "this.melde('waffe_gekauft', H, { haendler: H.id, waffe: was, betrag: pf, grund });"],
  ['S7 Kauf ohne Betrag', K, '{ haendler: H.id, waffe: was, betrag: pf, grund }', '{ haendler: H.id, waffe: was, betrag: 0, grund }'],
  ['S7 Nahkampf: Schuss als Nahkampf-Treffer', NK, "this.melde(W.art === 'schuss' ? 'schuss_treffer' : 'nahkampf_treffer', q,", "this.melde('nahkampf_treffer', q,"],
  // ---- S8 Händler ----
  ["S8 Händler überall", K, "if (d <= this.R.haendler_m + 1e-9 && this.N.frei(s.x, s.y, H.x, H.y) && (d < bd", "if ((d < bd"],
  ['S8 immer offen', K, "if (!H) return this.nein('kein_haendler'); if (!this.offen(H)) return this.nein('zu');\n      const fern", "if (!H) return this.nein('kein_haendler');\n      const fern"],
  ['S8 Munition immer offen', K, "if (!H) return this.nein('kein_haendler'); if (!this.offen(H)) return this.nein('zu');\n      if (!this.kennt(w))", "if (!H) return this.nein('kein_haendler');\n      if (!this.kennt(w))"],
  ['S8 ohne Fenster des Vortags', K, 'return !!(v && v[1] > 1440 && mi < v[1] - 1440);\n    }\n    // der nächste Händler', 'return false;\n    }\n    // der nächste Händler'],
  ['S8 Öffnung bis einschließlich', K, 'if (a && mi >= a[0] && mi < a[1]) return true;\n      return !!(v && v[1] > 1440 && mi < v[1] - 1440);\n    }\n    // der nächste', 'if (a && mi >= a[0] && mi <= a[1]) return true;\n      return !!(v && v[1] > 1440 && mi < v[1] - 1440);\n    }\n    // der nächste'],
  ["S8 Wirtschaft nicht gefragt", K, "if (this.oeffnung) return !!this.oeffnung(H, tag, mi);", ""],
  ['S8 Samstag wie Werktag', K, "return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; }, a = auf[typ(tag)]", "return w < 6 ? 'werktag' : 'sonntag'; }, a = auf[typ(tag)]"],
  ['S8 Kauf ohne Geld', K, "if (!this.kasse(pf)) return this.nein('kein_geld');\n      if (!this.zahle(H, pf, 'waffe', w))", "if (!this.zahle(H, pf, 'waffe', w))"],
  ['S8 Kasse ohne Schwarzgeld', K, "return !!B && B.s + B.w >= pf; }", 'return !!B && B.s >= pf; }'],
  ['S8 sauber zuerst', K, "{ wie: 'schwarz_zuerst' })) return false;", "{ wie: 'sauber_zuerst' })) return false;"],
  ['S8 Kauf ohne Bezahlen', K, "if (!this.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return false;", ''],
  ['S8 zweimal gekauft', K, "if (I.waffen.includes(w)) return this.nein('hat_schon');", ''],
  ['S8 Waffe ohne Packung', K, 'I.waffen.push(w); if (fern) this.packung(w);', 'I.waffen.push(w);'],
  ['S8 Munition ohne Waffe', K, "if (!this.besitzt(w)) return this.nein('nicht_im_besitz');\n      const pf", '      const pf'],
  ['S8 Munition kostet die Waffe', K, 'const pf = Math.round(this.R.waffen[w].packung_dm * 100);', 'const pf = Math.round(this.R.waffen[w].preis_dm * 100);'],
  ['S8 Faust zu kaufen', K, "nah = !fern && w !== 'faust' && this.K.kennt(w) && Object.prototype.hasOwnProperty.call(this.R.nahkampf_dm, w);", "nah = !fern && this.K.kennt(w);"],
  ['S8 kein Händler bei gleichem Abstand', K, "(d < bd - 1e-9 || (Math.abs(d - bd) <= 1e-9 && H.id < b.id))", '(d < bd - 1e-9)'],
  // ---- S9 Nahkampf und eine Hand ----
  ['S9 Nahkampf: Schlag mit Schusswaffe', NK, "if (this.hand_fern()) return this.nein('schusswaffe');\n", ''],
  ['S9 Nahkampf: Aufheben mit Schusswaffe gesperrt', NK, "darf() { const g = this.L ? this.L.gesperrt() : null; if (g) return g;", "darf() { const g = this.L ? this.L.gesperrt() : null; if (g) return g; if (this.hand_fern()) return 'schusswaffe';"],
  ['S9 Nahkampf: verletze ohne Prüfung des Opfers', NK, "if (!m || !this.F.leute.includes(m)) return this.nein('kein_opfer');", "if (!m) return this.nein('kein_opfer');"],
  ['S9 Nahkampf: verletze ohne Prüfung des Betrags', NK, "if (!(Number.isInteger(n) && n > 0)) return this.nein('betrag');", ''],
  ['S9 Kern würfelt jede Runde', K, 'this.welt = welt; this.echt += dt;', 'this.welt = welt; this.echt += dt; this.zufall.zahl(); if (this.N.zufall) this.N.zufall.zahl();'],
  // ---- S11 Befunde des zweiten Prüfers (Lauf 4) ----
  ['S11 Liegende sind keine Ziele', K, "const S = this.K.stand(m); if (S && S.lage === 'tot') continue;", "const S = this.K.stand(m); if (S && (S.lage === 'tot' || S.lage === 'umgehauen' || S.lage === 'schwer')) continue;"],
  ['S11 Nahkampf: Liegende nicht erschießbar', NK, "if (S && S.lage !== 'steht' && S.lage !== 'boden' && art !== 'schuss') return this.nein('liegt');", "if (S && S.lage !== 'steht' && S.lage !== 'boden') return this.nein('liegt');"],
  ['S11 Nahkampf: Liegender stirbt nicht', NK, "if (S && (S.lage === 'umgehauen' || S.lage === 'schwer')) { const q = this.F.lage(m);", "if (false) { const q = this.F.lage(m);"],
  ['S11 Nahkampf: zweite Börse beim Erschießen', NK, "{ schaden: n, art, stoss: false }, this.welt.uhr.t, true);", "{ schaden: n, art, stoss: false }, this.welt.uhr.t, false);"],
  ['S11 Nahkampf: Liegender erschossen ohne Treffer-Ereignis', NK, "this.melde('schuss_treffer', q, { opfer: m.nr, waffe: w, schaden: 0, leben: 0 });\n", ''],
  ['S11 Nahkampf: Toter erzählt es', NK, "!(W.art === 'schuss' && S.leben <= 0));", 'true);'],
  ['S11 Nahkampf: Angeschossener erzählt nichts', NK, "!(W.art === 'schuss' && S.leben <= 0));", "W.art !== 'schuss');"],
  ['S11 Nahkampf: Schaden nicht gedeckelt', NK, 'const n = Math.min(W.schaden, S.leben); S.leben -= n;', 'const n = W.schaden; S.leben = Math.max(0, S.leben - n);'],
  ['S11 Nahkampf: Tod meldet auch umgehauen', NK, "if (S.lage === 'tot') this.melde('person_tot', q, { opfer: m.nr, waffe: w });\n      else this.melde('nahkampf_umgehauen',", "if (S.lage === 'tot') this.melde('person_tot', q, { opfer: m.nr, waffe: w });\n      this.melde('nahkampf_umgehauen',"],
  ['S11 Nahkampf: Toter aus der Blase nicht versorgt', NK, "if (!m) { if (S.boerse) this.zurueck(S.boerse); if (S.lage === 'schwer' || S.lage === 'tot') this.versorge(S);", "if (!m) { if (S.boerse) this.zurueck(S.boerse); if (S.lage === 'schwer') this.versorge(S);"],
  ['S11 Nahkampf: abgelehnte Wahl legt die Schusswaffe weg', NK, "if (!this.besitzt(w)) return this.nein('nicht_im_besitz');\n      this.waffe = w;", "if (!this.besitzt(w)) { this.lege_fern_weg(); return this.nein('nicht_im_besitz'); }\n      this.waffe = w;"],
  ['S11 abgelehnte Nahkampf-Wahl legt die Schusswaffe weg', K, 'const r = this.K.waehle(w); if (r && r.ok) { this.lade_ab(); this.waffe = null; } return r;', 'const r = this.K.waehle(w); this.lade_ab(); this.waffe = null; return r;'],
  ['S11 Schusswaffe lässt die Nahkampfwaffe in der Hand', K, "if (this.K.hand() !== 'faust') this.K.waehle('faust'); this.waffe = w;", 'this.waffe = w;'],
  ['S11 Wählen bricht das Nachladen immer ab', K, "if (this.waffe !== w) this.lade_ab(); if (this.K.hand()", "this.lade_ab(); if (this.K.hand()"],
  ['S11 Wechsel setzt den Takt zurück', K, "this.K.waehle('faust'); this.waffe = w; return { ok: true, waffe: w }; }", "this.K.waehle('faust'); this.waffe = w; this.frei_ab = 0; return { ok: true, waffe: w }; }"],
  ['S11 Kauf nimmt in die Hand', K, 'I.waffen.push(w); if (fern) this.packung(w);', 'I.waffen.push(w); if (fern) { this.packung(w); this.waffe = w; }'],
  ['S11 kein Nachladen nach Wechsel', K, 'if (h && !this.lade_w && Mh && Mh.mag === 0 && Mh.vorrat > 0) this.starte_laden(h);', ''],
  ['S11 Packung lädt sofort', K, 'if (neu) { const n = Math.min(W.magazin, M.vorrat);', 'if (M.mag === 0) { const n = Math.min(W.magazin, M.vorrat);'],
  ['S11 lade() beim Nachladen', K, "if (this.lade_w === w) return this.nein('laedt');\n      const M = this.mun.get(w), W = this.R.waffen[w]; if (!M || M.vorrat <= 0)", "const M = this.mun.get(w), W = this.R.waffen[w]; if (!M || M.vorrat <= 0)"],
  ['S11 leer ohne Vorrat lädt', K, 'if (M.mag === 0 && M.vorrat > 0) this.starte_laden(w);   // leer geschossen', 'if (M.mag === 0) this.starte_laden(w);   // leer geschossen'],
  ['S11 voll schon bei einem fehlenden Schuss', K, "if (M.mag >= W.magazin) return this.nein('voll');", "if (M.mag >= W.magazin - 1) return this.nein('voll');"],
  ['S11 Händler durch die Wand', K, ' && this.N.frei(s.x, s.y, H.x, H.y) && (d < bd', ' && (d < bd'],
  ['S11 Nahkampfwaffe doppelt', K, "if (I.waffen.includes(w)) return this.nein('hat_schon');", "if (fern && I.waffen.includes(w)) return this.nein('hat_schon');"],
  ['S11 hat_schon erst nach dem Bezahlen', K, "if (I.waffen.includes(w)) return this.nein('hat_schon');\n      const pf = Math.round((fern ? this.R.waffen[w].preis_dm : this.R.nahkampf_dm[w]) * 100); if (!this.kasse(pf)) return this.nein('kein_geld');\n      if (!this.zahle(H, pf, 'waffe', w)) return this.nein('buchung');", "const pf = Math.round((fern ? this.R.waffen[w].preis_dm : this.R.nahkampf_dm[w]) * 100); if (!this.kasse(pf)) return this.nein('kein_geld');\n      if (!this.zahle(H, pf, 'waffe', w)) return this.nein('buchung');\n      if (I.waffen.includes(w)) return this.nein('hat_schon');"],
  ['S11 Munition: Besitz erst nach dem Bezahlen', K, "if (!this.kennt(w)) return this.nein('unbekannt'); if (!this.besitzt(w)) return this.nein('nicht_im_besitz');\n      const pf = Math.round(this.R.waffen[w].packung_dm * 100); if (!this.kasse(pf)) return this.nein('kein_geld');\n      if (!this.zahle(H, pf, 'munition', w)) return this.nein('buchung');", "if (!this.kennt(w)) return this.nein('unbekannt');\n      const pf = Math.round(this.R.waffen[w].packung_dm * 100); if (!this.kasse(pf)) return this.nein('kein_geld');\n      if (!this.zahle(H, pf, 'munition', w)) return this.nein('buchung'); if (!this.besitzt(w)) return this.nein('nicht_im_besitz');"],
  ['S11 Munitionskauf ohne Sperren', K, "kaufe_munition(w) {\n      const g = this.darf(); if (g) return this.nein(g);", 'kaufe_munition(w) {'],
  ['S11 Munitionskauf ohne Abstand', K, "kaufe_munition(w) {\n      const g = this.darf(); if (g) return this.nein(g);\n      const H = this.haendler();", "kaufe_munition(w) {\n      const g = this.darf(); if (g) return this.nein(g);\n      const H = this.haendler() || this.D.haendler[0];"],
  ['S11 Munitionskauf ohne Ereignis', K, "if (!this.zahle(H, pf, 'munition', w)) return this.nein('buchung');", "if (!this.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' })) return this.nein('buchung');"],
  ['S11 Fenster vom Folgetag', K, "a = auf[typ(tag)], v = auf[typ(tag - 1)];", "a = auf[typ(tag)], v = auf[typ(tag + 1)];"],
  ['S11 Trefferabfall verfälscht', K, '(d - R / 3) / (R * 2 / 3); }', '(d - R / 3) / (R * 2 / 3 + 1); }'],
  ['S11 Kegel erst ab 1,5 m', K, 'if (d > 1e-6) { let a = Math.atan2(dy, dx) - s.blick;', 'if (d > 1.5) { let a = Math.atan2(dy, dx) - s.blick;'],
  ['S11 Fehlschuss als ins Leere gezählt', K, 'if (!trifft) { this.z.fehl++;', 'if (!trifft) { this.z.leer++;'],
  ['S11 Selbstprüfung ohne Munition ohne Waffe', K, 'munition_ohne_waffe: fremd,', 'munition_ohne_waffe: 0,'],
  ['S11 Zustand ohne Fehlschüsse', K, 'z.schuesse, z.treffer, z.fehl, z.leer,', 'z.schuesse, z.treffer, z.leer,'],
  ['S11 Rückgabe tot falsch', K, 'tot: !!(r && r.umgehauen),', 'tot: !!(r && r.schwer),'],
  // ---- S10 Zustände ----
  ['S10 Zustand ohne Waffe', K, 'a = [WAFFEN.indexOf(this.waffe), ', 'a = [0, '], ['S10 Zustand ohne echte Zeit', K, 'r3(this.echt), r3(this.frei_ab)', 'r3(this.frei_ab)'], ['S10 Zustand ohne Takt', K, 'r3(this.frei_ab), r3(this.lade_bis)', 'r3(this.lade_bis)'],
  ['S10 Zustand ohne Nachladen', K, 'r3(this.lade_bis), WAFFEN', 'WAFFEN'], ['S10 Zustand ohne nachgeladene Waffe', K, 'WAFFEN.indexOf(this.lade_w), this.mun.size', 'this.mun.size'],
  ['S10 Zustand ohne Munition', K, 'for (const [w, M] of this.mun) a.push(WAFFEN.indexOf(w), M.mag, M.vorrat);', ''], ['S10 Zustand ohne Vorrat', K, 'a.push(WAFFEN.indexOf(w), M.mag, M.vorrat);', 'a.push(WAFFEN.indexOf(w), M.mag);'],
  ['S10 Selbstprüfung blind', K, "return { magazin_ausserhalb: ueber, munition_ohne_waffe: fremd, munition_krumm: ganz, hand_ohne_waffe: this.waffe && !this.besitzt(this.waffe) ? 1 : 0 };", 'return { magazin_ausserhalb: 0 };']
]);
// Gleichwertig, deshalb keine Zeile (F72a):
//  – Ziel ohne `d > 1e-6` vor dem Winkel: ein Läufer genau am Ort des Spielers kommt in keinem Fall vor (Läufer stehen auf dem Gehweg, der Spieler davor).
//  – Kasse ohne `!!B &&`: `sp:bar` gibt es in jeder Welt.
//  – Aus der Liste des zweiten Prüfers (Lauf 4): falsche Senke `entwickler` statt `auswaerts` (v8) – `geld.js` führt nur eine Summe aller Senken, nicht messbar (wie C1, Befund 15).
//  (Die frühere Zeile „lade_ab() beim Wählen derselben Waffe ist gleichwertig“ war falsch – zweiter Prüfer Befund 13; jetzt Gegenprobe „S11 Wählen bricht das Nachladen immer ab“.)
//  – „S1 Nahkampf-Wahl lässt die Schusswaffe in der Hand“ (Lauf 4, aus den Gegenproben genommen): K.waehle ruft über die Verknüpfung lege_fern_weg auf, das die Schusswaffe aus der Hand nimmt und das Nachladen abbricht – dieselbe Wirkung; gleichwertig.
