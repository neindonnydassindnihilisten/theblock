// THE BLOCK – Gegenproben der Prüfung Autoklau (B6): je Zeile eine verfälschte Stelle im Kern; [Name, Datei, von, nach, Prüfungen, die rot werden müssen].
// Eine Regel oder Zahl je Zeile (Anhang E, Regel 1); „von“ muss genau einmal in der Datei stehen. Der Vergleichslauf mit dem unveränderten Kern läuft im selben Modus (F73).
module.exports = [
  // Reichweite, Dauer, Abbruch
  ['M01 Reichweite 2,5 statt 1,5 m', 'autoklau.js', 'griff_m: 1.5,', 'griff_m: 2.5,', 'K5'],
  ['M02 Abbruch erst ab 4 statt 2,5 m', 'autoklau.js', 'bleib_m: 2.5,', 'bleib_m: 4,', 'K2'],
  ['M03 Aufbrechen 2 statt 3 s', 'autoklau.js', 'aufbruch_s: 3,', 'aufbruch_s: 2,', 'K1'],
  ['M04 Herausziehen 1 statt 1,5 s', 'autoklau.js', 'raus_s: 1.5,', 'raus_s: 1,', 'K3'],
  ['M05 kein Abbruch beim Weggehen', 'autoklau.js', 'if (d > R.bleib_m || drin ||', 'if (drin ||', 'K2'],
  ['M06 Umriss des geparkten Autos 2,5 statt 1,7 m breit', 'autoklau.js', 'park_L: 4.3, park_B: 1.7,', 'park_L: 4.3, park_B: 2.5,', 'K5'],
  // was klaubar ist
  ['M07 bis 2 statt 1 m/s', 'autoklau.js', 'v_max: 1.0,', 'v_max: 2.0,', 'K4'],
  ['M08 bis 7 statt 6 m', 'autoklau.js', 'laenge_max: 6.0,', 'laenge_max: 7.0,', 'K4'],
  ['M09 Zweirad und Lkw klaubar', 'autoklau.js', "klassen: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter']", "klassen: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter', 'zweirad', 'gross']", 'K4'],
  ['M10 Wagen der Kerne (typ) klaubar', 'autoklau.js', 'klaubar(a) { return !a.typ && !a.einsatz &&', 'klaubar(a) { return !a.einsatz &&', 'K4'],
  ['M11 Einsatzwagen klaubar', 'autoklau.js', 'klaubar(a) { return !a.typ && !a.einsatz &&', 'klaubar(a) { return !a.typ &&', 'K4'],
  // Platz
  ['M12 Platz nach dem Aufbrechen nicht gesperrt', 'autoklau.js', 'V.belegt.set(p.id, MARKE);', '', 'K1'],
  ['M13 Platz nach dem Wegfahren nie frei', 'autoklau.js', '{ if (V.belegt.get(w.platz) === MARKE) V.belegt.delete(w.platz); w.platz = null; }', '{ w.platz = null; }', 'K1'],
  ['M14 Platz erst 10 statt 3 m weg frei', 'autoklau.js', 'frei_m: 3,', 'frei_m: 10,', 'K1'],
  // Taten und Zeugen
  ['M15 Aufbruch ohne Ereignis', 'autoklau.js', "taten = [this.melde('auto_aufbruch', p.x, p.y, ARTEN.auto_aufbruch.hoeren, 10, { platz: p.id })];", 'taten = [];', 'K1,K6'],
  ['M16 Aufbruch sichtbar bis 50 statt 25 m', 'autoklau.js', 'auto_aufbruch: { hoeren: 8, sehen: 25,', 'auto_aufbruch: { hoeren: 8, sehen: 50,', 'K6'],
  ['M17 Raub sichtbar bis 50 statt 30 m', 'autoklau.js', 'auto_raub: { hoeren: 15, sehen: 30,', 'auto_raub: { hoeren: 15, sehen: 50,', 'K6'],
  ['M18 Raub zählt 1 statt 2 Punkte', 'autoklau.js', 'auto_raub: 2, auto_gesucht: 1', 'auto_raub: 1, auto_gesucht: 1', 'K6'],
  ['M19 Punkte der Polizei nicht an der Instanz', 'autoklau.js', 'if (this.P) this.P.R = Object.assign({}, this.P.R, { schwere: Object.assign({}, this.P.R.schwere, SCHWERE) });', '', 'K6'],
  ['M20 Arten nicht eingetragen (gesamt.js)', 'gesamt.js', "if (M.AK && M.N3 && hat('autoklau')) M.AK.eintragen(M.N3.ARTEN);", '', 'K6'],
  // Fahrer
  ['M21 Wagen beim Herausziehen nicht gehalten', 'autoklau.js', "if (G && G.art === 'verkehr' && V.autos.includes(G.a))", 'if (false)', 'K3'],
  ['M22 Halt 6 statt 0,6 m vor der Nase', 'autoklau.js', 'halt_vor_m: 0.6,', 'halt_vor_m: 6,', 'K3'],
  ['M23 Fahrer ist nicht das Opfer', 'autoklau.js', '{ opfer: fahrer.nr, wagen: a.nr }', '{ wagen: a.nr }', 'K3,K15'],
  ['M24 Fahrer meldet nicht', 'autoklau.js', "this.melde('zeuge_will_melden', fahrer.x, fahrer.y, 0, 60, { ereignis: nr, art: 'auto_raub', nr: fahrer.nr, beschreibung: true });", '', 'K3'],
  ['M25 Fahrer nur bis 2 m (sonst fern)', 'autoklau.js', 'fahrer_m: 8,', 'fahrer_m: 2,', 'K3'],
  // M26 gestrichen (Fassung 1, LB14): ohne N.starte(… 'melden') geht der Fahrer trotzdem mit 1,8 m/s – Polizei I führt jeden Melder zur Zelle; die Zeile bleibt, damit NPC I ihn nicht anders reagieren lässt
  // eigener Wagen
  ['M27 Länge 4,0 statt der des Wagens', 'autoklau.js', 'l: a.l, b: breite(a.l), farbe: a.nr % this.farben', 'l: 4.0, b: breite(a.l), farbe: a.nr % this.farben', 'K3'],
  ['M28 Farbe nicht nach Nummer', 'autoklau.js', 'farbe: a.nr % this.farben, herkunft', 'farbe: (a.nr + 1) % this.farben, herkunft', 'K3'],
  ['M29 eigener Wagen an der Nase statt an der Mitte', 'autoklau.js', 'const a = G.a, k = V.koerper(a);', 'const a = G.a, k0 = V.koerper(a), k = Object.assign({}, k0, { x: k0.x + Math.cos(k0.a) * a.l / 2, y: k0.y + Math.sin(k0.a) * a.l / 2 });', 'K3'],
  // Alarm
  ['M30 Alarm 50 statt 15 %', 'autoklau.js', 'alarm: 0.15,', 'alarm: 0.5,', 'K9'],
  ['M31 Alarm nicht je Tag', 'autoklau.js', "return this.wuerfel('alarm', p.id, tag) < this.R.alarm;", "return this.wuerfel('alarm', p.id) < this.R.alarm;", 'K9'],
  ['M32 kein Alarm-Ereignis', 'autoklau.js', 'if (this.alarm(p, this.welt.uhr.tag)) {', 'if (false) {', 'K9'],
  ['M33 Alarm 60 statt 30 s', 'autoklau.js', 'alarm_s: 30,', 'alarm_s: 60,', 'K9'],
  // Besitzer, Sachfahndung
  ['M34 Anzeige immer nach 30 Spielminuten', 'autoklau.js', '60 * (R.anzeige_min[0] + this.zufall.zahl() * (R.anzeige_min[1] - R.anzeige_min[0]))', '60 * R.anzeige_min[0]', 'K8'],
  ['M35 Anzeige ab 10 statt 30 Spielminuten', 'autoklau.js', 'anzeige_min: [30, 240],', 'anzeige_min: [10, 240],', 'K8'],
  ['M36 keine Anzeige', 'autoklau.js', 'if (w.anzeige_t !== null && t >= w.anzeige_t)', 'if (false)', 'K8'],
  ['M37 gesucht auch ohne Anzeige', 'autoklau.js', 'if (!w || !this.wagen.includes(w) || !w.gesucht ||', 'if (!w || !this.wagen.includes(w) ||', 'K8'],
  ['M38 erkennt bis 50 statt 40 m', 'autoklau.js', 'erkennen_m: 40,', 'erkennen_m: 50,', 'K8'],
  ['M39 nachts nicht kürzer', 'autoklau.js', 'weite = R.erkennen_m * ((s >= P.R.nacht_von || s < P.R.nacht_bis) ? R.nacht : 1)', 'weite = R.erkennen_m', 'K8'],
  ['M40 sieht durch Wände', 'autoklau.js', '|| !P.frei(q.x, q.y, sp.x, sp.y)) continue;', ') continue;', 'K8'],
  ['M41 Lücke 10 statt 60 s', 'autoklau.js', 'luecke_s: 60,', 'luecke_s: 10,', 'K8'],
  ['M42 lackiert weiter gesucht', 'autoklau.js', 'const mk = P.merkmale(); if (mk.auto !== w.merkmal) return;', 'const mk = P.merkmale();', 'K8'],
  ['M43 erkannt, aber nicht gemeldet', 'autoklau.js', "if (!T.gemeldet) P.meldung(T, 'polizei', true, u.id);", '', 'K8'],
  ['M44 in Gewahrsam erkannt', 'autoklau.js', 'w.merkmal === null || this.frei()) return;', 'w.merkmal === null) return;', 'K8'],
  ['M45 Meldung eines Zeugen macht den Wagen nicht gesucht', 'autoklau.js', 'for (const w of this.wagen) if (w.taten.includes(d.tat)) w.gesucht = true;', '', 'K7'],
  ['M46 Tat kennt das Auto nicht', 'autoklau.js', 'if (T && !T.gemeldet) T.merkmale = Object.assign({}, T.merkmale, { auto: w.merkmal });', '', 'K7'],
  ['M47 Nummer/Farbe nie gemerkt', 'autoklau.js', 'if (w.merkmal === null) { w.merkmal = this.P ? this.P.merkmale().auto : w.id;', 'if (false) { w.merkmal = this.P ? this.P.merkmale().auto : w.id;', 'K7,K8'],
  // Hindernisse
  ['M48 stehengelassene Wagen kein Hindernis', 'autoklau.js', 'for (const w of this.wagen) { if (w === drin) continue; const c = Math.cos(w.a)', 'for (const w of []) { if (w === drin) continue; const c = Math.cos(w.a)', 'K10,K14'],
  ['M49 auch der gefahrene Wagen ist ein Hindernis', 'autoklau.js', 'for (const w of this.wagen) { if (w === drin) continue; const c = Math.cos(w.a)', 'for (const w of this.wagen) { const c = Math.cos(w.a)', 'K10'],
  ['M50 Kreise r 2,5 statt 0,7 m', 'autoklau.js', 'hind_r: 0.7,', 'hind_r: 2.5,', 'K10'],
  ['M51 Kreise r 0,3 statt 0,7 m', 'autoklau.js', 'hind_r: 0.7,', 'hind_r: 0.3,', 'K10'],
  ['M52 Verkehr: Hindernisse nirgends geprüft (verkehr.js)', 'verkehr.js', 'const H = this.hindernisse; if (!H || !H.length) return false;', 'return false;', 'K10,K14'],
  ['M53 Verkehr: Spurwechsel neben ein Hindernis (verkehr.js)', 'verkehr.js', '!this.hindernisAuf(t, dm - a.l - 2, dm + 4 + a.v) && ', '', 'K14'],
  ['M54 Verkehr: Entstehen auf einem Hindernis (verkehr.js)', 'verkehr.js', '      if (this.hindernisAuf(s, d - l - 2, d + 8)) return false;\n', '', 'K10'],
  // Aufräumen
  ['M55 fort auch im Blick', 'autoklau.js', 'if (w !== drin && Math.hypot(w.x - sp.x, w.y - sp.y) > R.weg_m && !this.imBlick(w)) this.nimm(w);', 'if (w !== drin && Math.hypot(w.x - sp.x, w.y - sp.y) > R.weg_m) this.nimm(w);', 'K11'],
  ['M56 fort ab 150 statt 250 m', 'autoklau.js', 'weg_m: 250,', 'weg_m: 150,', 'K11'],
  ['M57 höchstens 8 statt 4', 'autoklau.js', 'max_wagen: 4,', 'max_wagen: 8,', 'K11'],
  ['M58 der jüngste statt des ältesten geht', 'autoklau.js', 'const w = this.wagen.find(x => x !== drin && !this.imBlick(x));', 'const w = [...this.wagen].reverse().find(x => x !== drin && !this.imBlick(x));', 'K11'],
  ['M59 Platz beim Fortnehmen nicht frei', 'autoklau.js', 'if (w.platz && this.V.belegt.get(w.platz) === MARKE) this.V.belegt.delete(w.platz); this.z.fortgenommen++;', 'this.z.fortgenommen++;', 'K11'],
  // gesperrt
  ['M60 aus dem Auto heraus', 'autoklau.js', "if (this.spieler_auto()) return this.nein('im_auto');", '', 'K13'],
  ['M61 gesperrt (Gewahrsam, drinnen) ignoriert', 'autoklau.js', 'const g = this.frei(); if (g) return this.nein(g);', '', 'K13'],
  ['M62 zwei Vorgänge zugleich', 'autoklau.js', "if (this.vorgang) return this.nein('laeuft');", '', 'K13'],
  ['M63 Gesamtwelt ohne Autoklau', 'gesamt.js', "if (V && F && hat('autoklau') && M.AK) {", 'if (false) {', 'K1,K3']
];
