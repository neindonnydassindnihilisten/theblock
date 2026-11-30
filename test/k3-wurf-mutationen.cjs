// THE BLOCK – Gegenproben der Prüfung Wurfwaffen (F65): echte Fehler im Kern Wurf. Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz].
// test/k3-wurf.cjs baut je Zeile eine verfälschte Kopie und lässt sich darauf laufen; jede muss mindestens eine Prüfung rot machen (der Kern muss dabei laden, F68).
// Jede Zahl aus REGELN hat eine Zeile (F70, F71); dazu jede Regel des Bauzettels als Verhaltensfehler. Als gleichwertig nicht aufgenommen: am Ende begründet (F72a).
const K = 'src/k3/wurf.js';
const Z = {
  flasche: "flasche: { reich_m: 15, takt_s: 0.8, kg: 0.9, preis_dm: 1.5, max: 6, art: 'schlag', treffer: 15 }",
  molli: "molli: { reich_m: 20, takt_s: 1.0, kg: 0.9, preis_dm: 5, max: 8, art: 'schuss', treffer: 25, feuer_m: 2.5, feuer_s: 8, brand: 10, brand_s: 1 }",
  granate: "granate: { reich_m: 25, takt_s: 1.0, kg: 0.6, preis_dm: 150, max: 8, art: 'schuss', zuender_s: 3, voll_m: 3, aus_m: 8, schaden: 100 }",
  allg: "treffer_m: 1, flug_v: 15, streu: 0.05, ohne_ziel_m: 10, wand_schritt_m: 0.5, kegel_grad: 10, laden_m: 3,",
  ereig: "ereignis_m: 150, wurf_m: 30, ereignis_s: 60"
};
const zahl = (name, zeile, alt, neu) => ['W1 ' + name, K, Z[zeile], Z[zeile].replace(alt, neu)];
module.exports = [
  // ---------- Zahlen aus REGELN (je eine Seite; W1 vergleicht alle mit der eigenen Tabelle, die Verhaltensfälle danach) ----------
  zahl('Flasche Reichweite 16', 'flasche', 'reich_m: 15', 'reich_m: 16'), zahl('Flasche Takt 0,7', 'flasche', 'takt_s: 0.8', 'takt_s: 0.7'), zahl('Flasche 1,0 kg', 'flasche', 'kg: 0.9', 'kg: 1.0'),
  zahl('Flasche 1,60 DM', 'flasche', 'preis_dm: 1.5', 'preis_dm: 1.6'), zahl('Flasche max 7', 'flasche', 'max: 6', 'max: 7'), zahl('Flasche als Schuss', 'flasche', "art: 'schlag'", "art: 'schuss'"), zahl('Flasche 14 Punkte', 'flasche', 'treffer: 15', 'treffer: 14'),
  zahl('Molli Reichweite 19', 'molli', 'reich_m: 20', 'reich_m: 19'), zahl('Molli Takt 1,1', 'molli', 'takt_s: 1.0', 'takt_s: 1.1'), zahl('Molli 0,8 kg', 'molli', 'kg: 0.9', 'kg: 0.8'), zahl('Molli 6 DM', 'molli', 'preis_dm: 5', 'preis_dm: 6'),
  zahl('Molli max 9', 'molli', 'max: 8', 'max: 9'), zahl('Molli direkt 24', 'molli', 'treffer: 25', 'treffer: 24'), zahl('Feuer 2,4 m', 'molli', 'feuer_m: 2.5', 'feuer_m: 2.4'), zahl('Feuer 9 s', 'molli', 'feuer_s: 8', 'feuer_s: 9'),
  zahl('Brand 11', 'molli', 'brand: 10', 'brand: 11'), zahl('Brand-Takt 0,9', 'molli', 'brand_s: 1', 'brand_s: 0.9'),
  zahl('Granate Reichweite 26', 'granate', 'reich_m: 25', 'reich_m: 26'), zahl('Granate Takt 0,9', 'granate', 'takt_s: 1.0', 'takt_s: 0.9'), zahl('Granate 0,5 kg', 'granate', 'kg: 0.6', 'kg: 0.5'), zahl('Granate 140 DM', 'granate', 'preis_dm: 150', 'preis_dm: 140'),
  zahl('Granate max 7', 'granate', 'max: 8', 'max: 7'), zahl('Zünder 2,9 s', 'granate', 'zuender_s: 3', 'zuender_s: 2.9'), zahl('voll bis 3,5 m', 'granate', 'voll_m: 3', 'voll_m: 3.5'), zahl('aus bei 9 m', 'granate', 'aus_m: 8', 'aus_m: 9'), zahl('Granate 90 Punkte', 'granate', 'schaden: 100', 'schaden: 90'),
  zahl('Trefferradius 1,1', 'allg', 'treffer_m: 1,', 'treffer_m: 1.1,'), zahl('Flug 16 m/s', 'allg', 'flug_v: 15', 'flug_v: 16'), zahl('Streuung 0,06', 'allg', 'streu: 0.05', 'streu: 0.06'), zahl('ohne Ziel 9 m', 'allg', 'ohne_ziel_m: 10', 'ohne_ziel_m: 9'),
  zahl('Kegel 11°', 'allg', 'kegel_grad: 10', 'kegel_grad: 11'), zahl('Laden 3,1 m', 'allg', 'laden_m: 3,', 'laden_m: 3.1,'),
  zahl('Ereignis 140 m', 'ereig', 'ereignis_m: 150', 'ereignis_m: 140'), zahl('Wurf-Ereignis 20 m', 'ereig', 'wurf_m: 30', 'wurf_m: 20'), zahl('Ereignis 30 s', 'ereig', 'ereignis_s: 60', 'ereignis_s: 30'),
  ['W3 Wandschritt 0,8 m', K, 'wand_schritt_m: 0.5,', 'wand_schritt_m: 0.8,'],
  // ---------- Besitz und Hand ----------
  ['W1 Stück ohne Inventar', K, "this.kennt(w) && this.im_inventar(w) ? (this.n.get(w) || 0) : 0", "this.kennt(w) ? (this.n.get(w) || 0) : 0"],
  ['W1 gib ohne Höchstwert', K, "Math.min(this.R.waffen[w].max, (this.n.get(w) || 0) + n)", "(this.n.get(w) || 0) + n"],
  ['W1 gib ohne Betragsprüfung', K, "if (!(Number.isInteger(n) && n > 0)) return this.nein('betrag');", ""],
  ['W1 gib ohne Inventar', K, "const I = this.inventar(); if (!I) return this.nein('kein_inventar');\n      if (!I.waffen.includes(w)) { I.waffen.push(w); this.n.delete(w); }\n      this.n.set(w, Math.min", "const I = this.inventar() || { waffen: [] };\n      if (!I.waffen.includes(w)) { I.waffen.push(w); this.n.delete(w); }\n      this.n.set(w, Math.min"],
  ['W1 letztes Stück bleibt im Inventar', K, "if (I) { const i = I.waffen.indexOf(w); if (i >= 0) I.waffen.splice(i, 1); }", ""],
  ['W1 Stück vergisst nichts', K, "for (const w of [...this.n.keys()]) if (!this.im_inventar(w)) this.n.delete(w);", ""],
  ['W3 Wurf kostet kein Stück', K, "this.weg(w); this.frei_ab", "this.frei_ab"],
  ['W2 ohne Faust beim Wählen', K, "this.S.waehle('faust'); this.w = w;", "this.w = w;"],
  ['W2 Schlag mit Wurfwaffe', K, "K.hand_fern = () => hf() || X.hand();", "K.hand_fern = () => hf();"],
  ['W2 Nahkampf-Wahl lässt Wurfwaffe', K, "lw(); X.w = null;", "lw();"],
  ['W2 Schuss-Wahl lässt Wurfwaffe', K, "const r = sw(w); if (r && r.ok) X.w = null; return r;", "const r = sw(w); return r;"],
  ['W2 Wählen ohne Besitz', K, "if (!this.besitzt(w)) return this.nein('nicht_im_besitz'); this.S.waehle", "this.S.waehle"],
  ['W2 andere Waffe unbekannt', K, "if (w === 'faust' || this.S.kennt(w) || this.K.kennt(w))", "if (false)"],
  // ---------- Werfen, Ziel, Sperren ----------
  ['W3 Tote als Ziel', K, "const S = this.K.stand(m); if (S && S.lage === 'tot') continue;\n        const q = this.F.lage(m), dx", "const q = this.F.lage(m), dx"],
  ['W3 Reichweite plus 0,1', K, "if (d > reich + 1e-9 || d >= bd) continue;", "if (d > reich + 0.1 || d >= bd) continue;"],
  ['W3 Ziel der Fernere', K, "if (d > reich + 1e-9 || d >= bd) continue;", "if (d > reich + 1e-9) continue;"],
  ['W3 Kegel 10 % weiter', K, "if (Math.abs(a) > gr + 1e-9) continue;", "if (Math.abs(a) > gr * 1.1 + 1e-9) continue;"],
  ['W3 Ziel durch die Wand', K, "if (!this.N.frei(s.x, s.y, q.x, q.y)) continue;\n        bd = d;", "bd = d;"],
  ['W3 Wurf durch die Wand', K, "if (this.N.frei(s.x, s.y, P.x, P.y)) return P;", "return P;"],
  ['W3 vor der Wand zu weit', K, "if (!this.N.frei(s.x, s.y, Q.x, Q.y)) break; last = Q;", "last = Q;"],
  ['W3 ohne Ziel seitlich', K, "s.x + this.R.ohne_ziel_m * Math.cos(s.blick), y: s.y + this.R.ohne_ziel_m * Math.sin(s.blick)", "s.x + this.R.ohne_ziel_m * Math.sin(s.blick), y: s.y + this.R.ohne_ziel_m * Math.cos(s.blick)"],
  ['W3 Takt 0,05 s früher', K, "if (this.echt < this.frei_ab - 1e-9) return this.nein('takt');", "if (this.echt < this.frei_ab - 0.05) return this.nein('takt');"],
  ['W3 Takt halb', K, "this.frei_ab = this.echt + W.takt_s;", "this.frei_ab = this.echt + W.takt_s / 2;"],
  ['W3 im Liegen werfen', K, "if (this.L && this.L.liegt()) return 'liegt';", ""],
  ['W3 im Auto werfen', K, "if (this.im_auto()) return 'im_auto'; if (this.L && this.L.liegt())", "if (this.L && this.L.liegt())"],
  ['W3 gesperrt werfen', K, "const gr = this.L ? this.L.gesperrt() : null; if (gr) return gr;", ""],
  ['W3 Kauf ohne Sperren', K, "const gr = this.darf(); if (gr) return this.nein(gr);\n      const H = this.laden(w);", "const H = this.laden(w);"],
  // ---------- Flug und Flasche ----------
  ['W4 ohne Streuung', K, "r = this.zufall.zahl() * this.R.streu * d0", "r = 0 * d0"],
  ['W4 Streuung doppelt', K, "r = this.zufall.zahl() * this.R.streu * d0", "r = this.zufall.zahl() * this.R.streu * 2 * d0"],
  ['W10 Zufall der Welt', K, "r = this.zufall.zahl() * this.R.streu * d0", "r = Math.random() * this.R.streu * d0"],
  ['W4 Flug doppelt so schnell', K, "bis: this.echt + d / this.R.flug_v,", "bis: this.echt + d / this.R.flug_v / 2,"],
  ['W4 Flug eine Runde später', K, "if (!f.gelandet && this.echt >= f.bis - 1e-9)", "if (!f.gelandet && this.echt >= f.bis + 0.02)"],
  ['W4 Flasche weiter Radius', K, "this.um(f.x, f.y, this.R.treffer_m, ['steht', 'boden'])", "this.um(f.x, f.y, this.R.treffer_m + 0.1, ['steht', 'boden'])"],
  ['W4 Flasche auch Liegende', K, "this.um(f.x, f.y, this.R.treffer_m, ['steht', 'boden'])", "this.um(f.x, f.y, this.R.treffer_m, null)"],
  ['W4 Flasche der Erste statt der Nächste', K, "['steht', 'boden'])) if (!b || x.d < b.d - 1e-9) b = x;", "['steht', 'boden'])) if (!b) b = x;"],
  ['W4 Flasche Gegenschlag aus der Ferne', K, "const r = this.K.verletze(b.m, W.treffer, { art: W.art, waffe: f.w, d: 0 }); if (r && r.ok) this.z.treffer++; }\n        return;", "const r = this.K.verletze(b.m, W.treffer, { art: W.art, waffe: f.w, d: 15 }); if (r && r.ok) this.z.treffer++; }\n        return;"],
  ['W4 Flasche trifft nie', K, "if (b) { const r = this.K.verletze(b.m, W.treffer, { art: W.art, waffe: f.w, d: 0 }); if (r && r.ok) this.z.treffer++; }\n        return;", "return;"],
  ['W4 Flasche durch die Wand', K, "if (d > R + 1e-9 || !this.N.frei(x, y, q.x, q.y)) continue; L.push", "if (d > R + 1e-9) continue; L.push"],
  // ---------- Molli ----------
  ['W5 Molli direkt weiter', K, "for (const x of this.um(f.x, f.y, this.R.treffer_m)) if", "for (const x of this.um(f.x, f.y, this.R.treffer_m + 0.6)) if"],
  ['W5 Molli ohne direkten Treffer', K, "let k = 0; if (b) { const r = this.K.verletze(b.m, W.treffer,", "let k = 0; if (false) { const r = this.K.verletze(b.m, W.treffer,"],
  ['W5 Feuer eine Sekunde länger', K, "bis: this.echt + W.feuer_s, naechster", "bis: this.echt + W.feuer_s + 1, naechster"],
  ['W5 erster Brand sofort', K, "naechster: this.echt + W.brand_s });", "naechster: this.echt });"],
  ['W5 Brand weiter', K, "for (const x of this.um(F.x, F.y, W.feuer_m))", "for (const x of this.um(F.x, F.y, W.feuer_m + 0.1))"],
  ['W5 Brand ohne Leute', K, "{ const r = this.K.verletze(x.m, W.brand, { art: W.art, waffe: 'molli', d: 0 }); if (r && r.ok) this.z.brand_treffer++; }", "{ }"],
  ['W5 Brand ohne Spieler', K, "if (this.spieler_in(F.x, F.y, W.feuer_m) !== null) this.spieler_schaden(W.brand, 'molli');", ""],
  ['W5 Feuer bleibt in der Liste', K, "if (F.naechster <= F.bis + 1e-9) F2.push(F); }", "F2.push(F); }"],
  ['W5 Spieler weiter', K, "return d <= R + 1e-9 && !this.im_auto()", "return d <= R + 0.1 && !this.im_auto()"],
  ['W4 Flug bleibt in der Liste', K, "if (f.gelandet && f.zuendet === null) continue;", ""],
  // ---------- Granate ----------
  ['W6 Zünder ab dem Aufschlag', K, "zuendet: W.zuender_s ? this.echt + W.zuender_s : null", "zuendet: W.zuender_s ? this.echt + W.zuender_s + d / this.R.flug_v : null"],
  ['W6 voll nur unter 3 m', K, "d <= W.voll_m + 1e-9 ? W.schaden", "d < W.voll_m - 1e-9 ? W.schaden"],
  ['W6 Abfall falsch', K, "(W.aus_m - d) / (W.aus_m - W.voll_m)", "(W.aus_m - d) / W.aus_m"],
  ['W6 Abfall abgeschnitten', K, "Math.round(W.schaden * (W.aus_m - d) / (W.aus_m - W.voll_m))", "Math.floor(W.schaden * (W.aus_m - d) / (W.aus_m - W.voll_m))"],
  ['W6 explodiert jede Runde', K, "this.explodiere(f); continue; }", "this.explodiere(f); }"],
  ['W6 Granate ohne Spieler', K, "const ds = this.spieler_in(f.x, f.y, W.aus_m); if (ds !== null) this.spieler_schaden(n_(ds), 'granate');", ""],
  ['W6 Spieler im Auto getroffen', K, "d <= R + 1e-9 && !this.im_auto() && this.N.frei(x, y, s.x, s.y)", "d <= R + 1e-9 && this.N.frei(x, y, s.x, s.y)"],
  ['W6 Spieler durch die Wand', K, "d <= R + 1e-9 && !this.im_auto() && this.N.frei(x, y, s.x, s.y)", "d <= R + 1e-9 && !this.im_auto()"],
  ['W6 Granate nur Stehende', K, "for (const x of this.um(f.x, f.y, W.aus_m)) {", "for (const x of this.um(f.x, f.y, W.aus_m, ['steht', 'boden'])) {"],
  ['W6 Granate trifft als Schlag', K, "{ art: W.art, waffe: 'granate', d: 0 }", "{ art: 'schlag', waffe: 'granate', d: 0 }"],
  // ---------- Ereignisse ----------
  ['W7 Wurf-Ereignis am Aufschlag', K, "this.melde('wurf', s.x, s.y,", "this.melde('wurf', P.x, P.y,"],
  ['W7 Wurf-Ereignis Ziel 1', K, "{ waffe: w, x: P.x, y: P.y, ziel: Z ? Z.m.nr : 0 }", "{ waffe: w, x: P.x, y: P.y, ziel: Z ? Z.m.nr : 1 }"],
  ['W7 Explosion getroffen immer', K, "this.melde('schuss', f.x, f.y, { waffe: 'granate', ziel: 0, getroffen: k > 0 });", "this.melde('schuss', f.x, f.y, { waffe: 'granate', ziel: 0, getroffen: true });"],
  ['W7 Explosion ohne Schuss-Ereignis', K, "this.melde('schuss', f.x, f.y, { waffe: 'granate', ziel: 0, getroffen: k > 0 });", ""],
  ['W7 Explosion zählt falsch', K, "{ waffe: 'granate', getroffen: k });", "{ waffe: 'granate', getroffen: k + 1 });"],
  ['W7 Molli ohne Schuss-Ereignis', K, "this.melde('schuss', f.x, f.y, { waffe: f.w, ziel: 0, getroffen: k > 0 }); this.melde('feuer'", "this.melde('feuer'"],
  ['W7 Molli ohne Feuer-Ereignis', K, "this.melde('feuer', f.x, f.y, { waffe: f.w, getroffen: k });", ""],
  ['W8 Kauf-Ereignis 30 m', K, "{ laden: H.id, waffe: w, betrag: pf, grund: 'wurf' }, 0);", "{ laden: H.id, waffe: w, betrag: pf, grund: 'wurf' }, 30);"],
  ['W8 Kauf ohne Ereignis', K, "this.melde('waffe_gekauft', H.x, H.y, { laden: H.id, waffe: w, betrag: pf, grund: 'wurf' }, 0);", ""],
  // ---------- Kauf ----------
  ['W8 Laden durch die Wand', K, "if (d > this.R.laden_m + 1e-9 || !this.sicht(H.x, H.y)) continue;", "if (d > this.R.laden_m + 1e-9) continue;"],
  ['W8 Laden 3,1 m', K, "if (d > this.R.laden_m + 1e-9 || !this.sicht(H.x, H.y)) continue;", "if (d > this.R.laden_m + 0.1 || !this.sicht(H.x, H.y)) continue;"],
  ['W8 Laden ohne Sortiment', K, "if (!H.sortiment.includes(w)) continue; const d = Math.hypot(H.x - s.x", "const d = Math.hypot(H.x - s.x"],
  ['W8 immer offen', K, "if (this.oeffnung) return !!this.oeffnung(H, tag, mi);", "return true;"],
  ['W8 ohne Wirtschaft: Vortag vergessen', K, "return !!(v && v[1] > 1440 && mi < v[1] - 1440);", "return false;"],
  ['W8 ohne Wirtschaft: Ende eingeschlossen', K, "if (a && mi >= a[0] && mi < a[1]) return true;", "if (a && mi >= a[0] && mi <= a[1]) return true;"],
  ['W8 ohne Wirtschaft: Beginn verschoben', K, "if (a && mi >= a[0] && mi < a[1]) return true;", "if (a && mi > a[0] && mi < a[1]) return true;"],
  ['W8 Höchstwert eins mehr', K, "if (this.stueck(w) >= W.max) return this.nein('voll');", "if (this.stueck(w) > W.max) return this.nein('voll');"],
  ['W8 ein Pfennig fehlt erlaubt', K, "if (!B || B.s + B.w < pf) return this.nein('kein_geld');", "if (!B || B.s + B.w < pf - 1) return this.nein('kein_geld');"],
  ['W9 Grenze genau abgelehnt', K, "if (this.I && this.I.gramm() + g(W.kg) > g(this.I.R.max_kg)) return this.nein('zu_schwer');", "if (this.I && this.I.gramm() + g(W.kg) >= g(this.I.R.max_kg)) return this.nein('zu_schwer');"],
  ['W9 Kauf ohne Gewicht', K, "if (this.I && this.I.gramm() + g(W.kg) > g(this.I.R.max_kg)) return this.nein('zu_schwer');", ""],
  ['W8 alles in die Kasse', K, "if (H.unter_der_hand) ok = this.G.vernichte", "if (false) ok = this.G.vernichte"],
  ['W8 sauber zuerst', K, "ok = this.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'schwarz_zuerst' });", "ok = this.G.vernichte('sp:bar', pf, 'auswaerts', { wie: 'sauber_zuerst' });"],
  ['W8 Preis plus 1 Pfennig', K, "const pf = Math.round(W.preis_dm * 100), B", "const pf = Math.round(W.preis_dm * 100) + 1, B"],
  // ---------- Gewicht ----------
  ['W9 Gewicht nicht im Inventar', K, "q.I.gramm = () => g0() + X.gramm();", "q.I.gramm = () => g0();"],
  ['W9 Gewicht je Art statt je Stück', K, "s += k * g(this.R.waffen[w].kg);", "s += g(this.R.waffen[w].kg);"],
  ['W9 Gewicht nach Festnahme', K, "for (const [w, k] of this.n) if (this.im_inventar(w)) s += k", "for (const [w, k] of this.n) s += k"],
  // ---------- Zustand ----------
  ['W10 Zustand ohne Zünder', K, "r3(f.bis), f.zuendet === null ? -1 : r3(f.zuendet),", "r3(f.bis),"],
  ['W10 Zustand ohne Feuer-Takt', K, "a.push(r3(F.x), r3(F.y), r3(F.bis), r3(F.naechster));", "a.push(r3(F.x), r3(F.y), r3(F.bis));"],
  ['W10 Zustand ohne Hand', K, "const r3 = v => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1), z = this.z, a = [WAFFEN.indexOf(this.w), r3(this.echt)", "const r3 = v => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1), z = this.z, a = [r3(this.echt)"],
  ['W10 Zustand ohne Stückzahl', K, "for (const [w, k] of this.n) a.push(WAFFEN.indexOf(w), k);", ""],
  ['W10 Zustand ohne Würfe', K, "return a.concat([z.wuerfe, z.treffer,", "return a.concat([z.treffer,"]
];
// Gleichwertig, ohne Zeile (F72a): (1) weg() lässt this.w stehen – hand() fragt besitzt() und gibt dann null, schritt() räumt auf; kein Ablauf sieht den Unterschied.
// (2) schritt() ohne „|| this.S.hand()“ – die Hülle um S.waehle räumt die Hand schon beim Wählen; ein anderer Weg, eine Schusswaffe in die Hand zu nehmen, gibt es nicht.
// (3) Granate „0 bei aus_m“ mit „>“ statt „>=“ – an der Grenze ergibt die Formel ohnehin 0 Punkte, und unter 1 Punkt trifft nichts.
// (4) um() ohne den Ausschluss der Toten – verletze() lehnt Tote ab (Grund „liegt“), es zählt kein Treffer.
// (5) Selbstprüfung pruefe() – meldet nur Zustände, die der Kern selbst nicht erzeugt; eine Lücke dort bliebe nur bei einem zweiten Fehler sichtbar (Langlauf liest sie).
