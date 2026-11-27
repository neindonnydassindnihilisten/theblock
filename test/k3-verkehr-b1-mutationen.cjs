// THE BLOCK – Gegenproben der Prüfung „Befunde Verkehr“ B1 (Spur B; Fassung 2, Ausbau-Lauf 2, 27.11.2026; F65, F68, F72, F73): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz].
// Stelle und Ersatz sind je ein Text oder zwei gleich lange Listen (mehrere Stellen); jede Stelle muss genau einmal im Kern vorkommen.
// Jede Mutation muss im selben Modus wie der Vergleichslauf mindestens eine Prüfung rot machen, die ohne Mutation grün ist; je Regel und je Zahl der Berichtigung mindestens eine.
// A = B1a (Sicht am ganzen Wagen), B = Fehlervarianten des zweiten Prüfers von B1a (soweit sie auf Fassung 2 passen), C = B1b (Heck auf dem gefahrenen Weg, Nachlauf der Bögen).
'use strict';
const ERZ = 'if (this.V.imBlickBei(q.s.id, pos, LAENGE[kl_], sicht)) continue;', WEG = 'if (this.V.imBlick(a, sicht)) continue;', R18 = '!(this.o.sichtbar && this.imBlick(a, this.o.sichtbar))';
const STEH = '(d > 120 && a.steht > 5 && !amRot)', RASTER = 'const n = Math.max(1, Math.ceil(2 * k.hl / UMRISS_M)), P = [];', LAENGS = 'const t = -k.hl + 2 * k.hl * i / n;';
const PARK = 'if (park && this.V.imBlickKasten(park.x, park.y, park.a, PARK_L, PARK_B, sicht)) continue;';
const G6 = "if (andere.nachlauf) for (const x of andere.nachlauf) if (!x.fort && this.heckIm(x, andere) < sDort + 1.0) { this.grund = 'G6'; return false; }";
const HER1 = 'a.her = [s.id].concat(a.her || []).slice(0, HER_MAX);\n            a.seg = nb.id;', HER2 = 'a.her = [s.id].concat(a.her || []).slice(0, HER_MAX); (s.nachlauf';
const PFLEGE = 'bs.nachlauf = bs.nachlauf.filter(x => !x.fort && this.heckIm(x, bs) < bs.L.l);';
module.exports = [
  // ---------- B1a: Blase und Regel 18 prüfen den ganzen Wagen ----------
  ['A01 Erzeugen fragt nur die Nase (Stand vor B1a)', 'verkehr.js', ERZ, 'if (sicht(p)) continue;'],
  ['A02 Erzeugen: Sicht nur für die halbe Länge', 'verkehr.js', ERZ, 'if (this.V.imBlickBei(q.s.id, pos, LAENGE[kl_] / 2, sicht)) continue;'],
  ['A03 Erzeugen zu streng (Sicht für 30 m Länge)', 'verkehr.js', ERZ, 'if (this.V.imBlickBei(q.s.id, pos, 30, sicht)) continue;'],
  ['A04 Erzeugen ohne Sichtfrage', 'verkehr.js', ERZ, 'if (false) continue;'],
  ['A05 Erzeugen: Sicht für 4,4 m statt für den gewürfelten Wagen', 'verkehr.js', ERZ, 'if (this.V.imBlickBei(q.s.id, pos, 4.4, sicht)) continue;'],
  ['A06 Entfernen (Blase) fragt nur die Nase (Stand vor B1a)', 'verkehr.js', WEG, 'if (sicht(q)) continue;'],
  ['A07 Blase entfernt nie', 'verkehr.js', WEG, 'if (true) continue;'],
  ['A08 Umriss nur aus den vier Ecken (keine Punkte dazwischen)', 'verkehr.js', RASTER, 'const n = 1, P = [];'],
  ['A09 Umriss ohne die hintere Hälfte', 'verkehr.js', LAENGS, 'const t = k.hl * i / n;'],
  ['A10 Umriss ohne die vordere Hälfte', 'verkehr.js', LAENGS, 'const t = -k.hl * i / n;'],
  ['A11 Regel 18 fragt nur die Nase (Stand vor B1a)', 'verkehr.js', R18, '!(this.o.sichtbar && this.o.sichtbar(this.lage(a)))'],
  ['A12 Regel 18 greift nie', 'verkehr.js', 'if (a.warten > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 4500 && !(this.o.sichtbar && this.imBlick'],
  ['A13 Regel 18 schon nach 40 s', 'verkehr.js', 'if (a.warten > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 40 && !(this.o.sichtbar && this.imBlick'],
  ['A14 Regel 18 erst nach 50 s', 'verkehr.js', 'if (a.warten > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 50 && !(this.o.sichtbar && this.imBlick'],
  ['A15 Blase entfernt Stehende schon nach 3 s', 'verkehr.js', STEH, '(d > 120 && a.steht > 3 && !amRot)'],
  ['A16 Blase entfernt Stehende erst nach 8 s', 'verkehr.js', STEH, '(d > 120 && a.steht > 8 && !amRot)'],
  ['A17 Blase entfernt Stehende erst ab 160 m', 'verkehr.js', STEH, '(d > 160 && a.steht > 5 && !amRot)'],
  ['A18 Umriss nur auf der Mittellinie (ohne die Breite)', 'verkehr.js', 'for (const q of [-k.hb, k.hb]) P.push', 'for (const q of [0, 0]) P.push'],
  ['A19 Erzeugen: Heck vor statt hinter der Nase', 'verkehr.js', 'if (d >= l) h = lage(s.L, d - l); else {', 'if (d >= l) h = lage(s.L, d + l); else {'],
  ['A20 Zähler „im Bild erzeugt“ ist tot', 'verkehr.js', 'if (this.V.imBlick(a, sicht)) { this.z.im_bild_erzeugt++; this.V.z.im_bild_erzeugt++; }', 'if (false) { this.z.im_bild_erzeugt++; this.V.z.im_bild_erzeugt++; }'],
  ['A21 Ausparken ohne Sichtfrage am Bordstein', 'verkehr.js', PARK, ''],
  ['A22 der geparkte Wagen verschwindet schon vor der Wegsuche (Stand vor Fassung 2)', 'verkehr.js', ['if (park) this.V.belegt.delete(park.id);', 'if (!this.V.platzFrei(q.s.id, pos, park ? 0 : q.s.v0 * 0.7)) continue;'], ['', 'if (!this.V.platzFrei(q.s.id, pos, park ? 0 : q.s.v0 * 0.7)) continue; if (park) this.V.belegt.delete(park.id);']],
  ['A23 Zähler am Trichter ist tot', 'verkehr.js', 'if (si && this.imBlick(a, si)) this.z.im_bild_entfernt++;', 'if (false) this.z.im_bild_entfernt++;'],
  ['A24 Zähler am Trichter zählt jede Entfernung', 'verkehr.js', "if (grund === 'blase' || grund === 'entfernt_haengt') {", 'if (true) {'],
  ['A25 Umriss in Schritten von 12 m statt 1 m', 'verkehr.js', 'const UMRISS_M = 1.0,', 'const UMRISS_M = 12.0,'],
  ['A26 Ausparken: Kasten am Bordstein nur 1 m lang', 'verkehr.js', PARK, 'if (park && this.V.imBlickKasten(park.x, park.y, park.a, 1, PARK_B, sicht)) continue;'],
  ['A27 Erzeugen: Breite fehlt (Kasten 0 m breit)', 'verkehr.js', 'return this.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), l, this.breite(l));', 'return this.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), l, 0);'],
  // ---------- Fehlervarianten des zweiten Prüfers von B1a ----------
  ['B02 im Blick erst, wenn alle Punkte im Blick sind', 'verkehr.js', 'imBlick(a, sicht) { return this.teile(a).some(p => sicht(p)); }', 'imBlick(a, sicht) { return this.teile(a).every(p => sicht(p)); }'],
  ['B03 Wagen über 8 m nur an der Nase', 'verkehr.js', 'imBlick(a, sicht) { return this.teile(a).some(p => sicht(p)); }', 'imBlick(a, sicht) { if (a.l > 8) return !!sicht(this.lage(a)); return this.teile(a).some(p => sicht(p)); }'],
  ['B04 Wagen unter 7 m nur an der Nase', 'verkehr.js', 'imBlick(a, sicht) { return this.teile(a).some(p => sicht(p)); }', 'imBlick(a, sicht) { if (a.l < 7) return !!sicht(this.lage(a)); return this.teile(a).some(p => sicht(p)); }'],
  ['B08 Ausparken fragt die Sicht nur an der Nase', 'verkehr.js', [ERZ, PARK], ['if (park ? sicht(p) : this.V.imBlickBei(q.s.id, pos, LAENGE[kl_], sicht)) continue;', '']],
  ['B09 Blase entfernt Stehende schon ab 101 m', 'verkehr.js', STEH, '(d > 101 && a.steht > 5 && !amRot)'],
  ['B13 Blase misst den Abstand am Heck statt an der Nase', 'verkehr.js', 'const q = this.V.lage(a), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (this.V.imBlick(a, sicht)) continue;', 'const q = this.V.hinten(a, a.l), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (this.V.imBlick(a, sicht)) continue;'],
  ['B14 fahrende Wagen entfernt die Blase nach der Nase', 'verkehr.js', WEG, 'if (a.v > 0.5 ? sicht(q) : this.V.imBlick(a, sicht)) continue;'],
  ['B15 Regel 18 am ganzen Wagen erst ab 7 m Länge', 'verkehr.js', R18, '!(this.o.sichtbar && (a.l >= 7 ? this.imBlick(a, this.o.sichtbar) : this.o.sichtbar(this.lage(a))))'],
  ['B16 Erzeugen am ganzen Wagen nur über 150 m', 'verkehr.js', ERZ, 'if (Math.hypot(p.x - sp.x, p.y - sp.y) > 150 ? this.V.imBlickBei(q.s.id, pos, LAENGE[kl_], sicht) : sicht(p)) continue;'],
  // ---------- B1b: Heck auf dem gefahrenen Weg, Nachlauf der Bögen ----------
  ['C01 Heck im Bogen wieder gerade nach hinten (Spur davor nicht gemerkt)', 'verkehr.js', HER1, 'a.seg = nb.id;'],
  ['C02 Heck hinter dem Bogen wieder gerade nach hinten (Bogen nicht gemerkt)', 'verkehr.js', HER2, 'a.her = (a.her || []).slice(0, HER_MAX); (s.nachlauf'],
  ['C03 nur eine Linie gemerkt', 'verkehr.js', 'const HER_MAX = 4;', 'const HER_MAX = 1;'],
  ['C04 Freigabe sieht das Heck im Nachlauf nicht (Stand vor B1b)', 'verkehr.js', G6, ''],
  ['C05 Freigabe: Heck sperrt nur bis 3 m vor dem Konfliktpunkt', 'verkehr.js', G6, G6.replace('sDort + 1.0', 'sDort - 3.0')],
  ['C06 Freigabe: wer einmal im Nachlauf war, sperrt für immer', 'verkehr.js', [G6, PFLEGE], [G6.replace('this.heckIm(x, andere) < sDort + 1.0', 'true'), 'bs.nachlauf = bs.nachlauf.filter(x => !x.fort);']],
  ['C07 Hintermann sieht das Heck im Nachlauf nicht (Stand vor B1b)', 'verkehr.js', 'if (hk < 12) { const g = basis + hk;', 'if (false) { const g = basis + hk;'],
  ['C08 Hintermann sieht das Heck erst 5 m tief in der Spur', 'verkehr.js', 'if (hk < 12) { const g = basis + hk;', 'if (hk < -5) { const g = basis + hk;'],
  ['C09 Hintermann: Heck 6 m zu weit vorn gerechnet', 'verkehr.js', 'if (hk < 12) { const g = basis + hk;', 'if (hk < 12) { const g = basis + hk + 6;'],
  ['C10 Heck beim Spurwechsel auch auf der Linie davor versetzt', 'verkehr.js', 'if (a.quer && a.d >= a.l) { const k = a.quer.t / 1.5; h =', 'if (a.quer) { const k = a.quer.t / 1.5; h ='],
  ['C11 Heck beim Spurwechsel gar nicht versetzt', 'verkehr.js', 'if (a.quer && a.d >= a.l) { const k = a.quer.t / 1.5; h =', 'if (false) { const k = a.quer.t / 1.5; h ='],
  ['C12 vor der ältesten Linie nach vorn statt nach hinten', 'verkehr.js', 'const st = lage(s.L, 0); return { x: st.x + Math.cos(st.w) * d, y: st.y + Math.sin(st.w) * d };', 'const st = lage(s.L, 0); return { x: st.x - Math.cos(st.w) * d, y: st.y - Math.sin(st.w) * d };'],
  ['C13 Ort des Hecks ohne die Linien zwischen Bogen und Nase', 'verkehr.js', 'for (let k = 0; k < i; k++) m += this.seg.get(her[k]).L.l; return m;', 'return m;'],
  ['C14 Ort des Hecks ohne die Wagenlänge', 'verkehr.js', 'let m = a.d - a.l + bs.L.l;', 'let m = a.d + bs.L.l;'],
  ['C15 Nachlauf wird nie eingetragen', 'verkehr.js', '(s.nachlauf = s.nachlauf || []).push(a); this.nachlaufSegs.add(s);', ''],
  ['C16 Nachlauf endet schon, wenn das Heck in den Bogen einfährt', 'verkehr.js', PFLEGE, 'bs.nachlauf = bs.nachlauf.filter(x => !x.fort && this.heckIm(x, bs) < 0);'],
  ['C17 entfernte Wagen bleiben im Nachlauf', 'verkehr.js', ['a.fort = true;', G6, PFLEGE], ['', G6, 'bs.nachlauf = bs.nachlauf.filter(x => this.heckIm(x, bs) < bs.L.l);']]
];
