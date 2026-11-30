// THE BLOCK – Gegenproben der Prüfung „Befunde Verkehr“ B1 (Spur B; Fassung 2, Ausbau-Lauf 2, 27.11.2026; F65, F68, F72, F73): je Zeile [Name, Datei in src/k3 (Kopie), Stelle, Ersatz].
// Stelle und Ersatz sind je ein Text oder zwei gleich lange Listen (mehrere Stellen); jede Stelle muss genau einmal im Kern vorkommen.
// Jede Mutation muss im selben Modus wie der Vergleichslauf mindestens eine Prüfung rot machen, die ohne Mutation grün ist; je Regel und je Zahl der Berichtigung mindestens eine.
// A = B1a (Sicht am ganzen Wagen), B = Fehlervarianten des zweiten Prüfers von B1a (soweit sie auf Fassung 2 passen), C = B1b (Heck auf dem gefahrenen Weg, Nachlauf der Bögen).
// Fassung 4 (Lauf 5, 28.11.2026, B1e): E = Behebung der Befunde des zweiten Prüfers B1b–B1d, P = seine Fehlervarianten, die grün blieben (jetzt mit V14, V15 und V13 Fassung 4).
// Fassung 3 (Lauf 3, 28.11.2026): D = B1c (Freigabe G13 genau, Vortritt, G12 auf dem Weg) und B1d (Parkverbot). Fünftes Feld: die Prüfungen, die die Mutation fangen sollen (nur sie laufen).
'use strict';
const ERZ = 'if (this.V.imBlickBei(q.s.id, pos, L_, sicht)) continue;', WEG = 'if (this.V.imBlick(a, sicht)) continue;', R18 = '!(this.o.sichtbar && this.imBlick(a, this.o.sichtbar))';
const STEH = '(d > 120 && a.steht > 5 && !amRot)', RASTER = 'const n = Math.max(1, Math.ceil(2 * k.hl / UMRISS_M)), P = [];', LAENGS = 'const t = -k.hl + 2 * k.hl * i / n; for (const q of [-k.hb, k.hb]) P.push(';   // Lauf 15: mit dem Rest der Zeile – seit B1g (Lauf 11) steht der erste Teil auch in ggZone, A09/A10 fanden ihre Stelle nicht mehr
const PARK = 'if (park && this.V.imBlickKasten(park.x, park.y, park.a, PARK_L, PARK_B, sicht)) continue;';
const G6 = "if (andere.nachlauf) for (const x of andere.nachlauf) if (!x.fort && this.heckIm(x, andere) < sDort + 1.0) { this.grund = 'G6'; return false; }";
const HER1 = 'merke(this, a, s.id);\n            a.seg = nb.id;', HER2 = 'merke(this, a, s.id); (s.nachlauf';
const PFLEGE = 'bs.nachlauf = bs.nachlauf.filter(x => !x.fort && this.heckIm(x, bs) < bs.L.l);';
const S13 = 'const K = this.konflikt13(bid, a.l, j, x.l); return !!K && nase <= K[1];', VOR = 'if (vor13.some(([bj, x]) => (a.l > 6 || x.l > 6) && this.konflikt13(bid, a.l, bj, x.l))) continue;';
const G12N = 'const f = bahn12(sb), h = bahn12(sb - a.l);', G12A = 'const f = sb <= bs.L.l ? lage(bs.L, sb) : (() => { const ns = this.seg.get(bs.nach); return lage(ns.L, sb - bs.L.l); })(); const hd = sb - a.l, h = hd >= 0 ? lage(bs.L, hd) : { x: st.x - Math.cos(st.w) * -hd, y: st.y - Math.sin(st.w) * -hd };';
const PSET = "set(k, v) { if (v === 'fest' && this.verbot(k)) return this; return super.set(k, v); }", PSPUR = "if (s.art === 'spur') { for (let d = l; d <= s.L.l; d += PARK_SCHRITT) sieh(lage(s.L, d), lage(s.L, d - l)); }";
const C_ = 'V8,V10,V12,V14', D_ = 'V13';
module.exports = [
  // ---------- B1a: Blase und Regel 18 prüfen den ganzen Wagen ----------
  ['A01 Erzeugen fragt nur die Nase (Stand vor B1a)', 'verkehr.js', ERZ, 'if (sicht(p)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A02 Erzeugen: Sicht nur für die halbe Länge', 'verkehr.js', ERZ, 'if (this.V.imBlickBei(q.s.id, pos, L_ / 2, sicht)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A03 Erzeugen zu streng (Sicht für 30 m Länge)', 'verkehr.js', ERZ, 'if (this.V.imBlickBei(q.s.id, pos, 30, sicht)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A04 Erzeugen ohne Sichtfrage', 'verkehr.js', ERZ, 'if (false) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A05 Erzeugen: Sicht für 4,4 m statt für den gewürfelten Wagen', 'verkehr.js', ERZ, 'if (this.V.imBlickBei(q.s.id, pos, 4.4, sicht)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A06 Entfernen (Blase) fragt nur die Nase (Stand vor B1a)', 'verkehr.js', WEG, 'if (sicht(q)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A07 Blase entfernt nie', 'verkehr.js', WEG, 'if (true) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A08 Umriss nur aus den vier Ecken (keine Punkte dazwischen)', 'verkehr.js', RASTER, 'const n = 1, P = [];', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A09 Umriss ohne die hintere Hälfte', 'verkehr.js', LAENGS, 'const t = k.hl * i / n; for (const q of [-k.hb, k.hb]) P.push(', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A10 Umriss ohne die vordere Hälfte', 'verkehr.js', LAENGS, 'const t = -k.hl * i / n; for (const q of [-k.hb, k.hb]) P.push(', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A11 Regel 18 fragt nur die Nase (Stand vor B1a)', 'verkehr.js', R18, '!(this.o.sichtbar && this.o.sichtbar(this.lage(a)))', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A12 Regel 18 greift nie', 'verkehr.js', 'if (a.warten > 45 && a.haengt > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 4500 && a.haengt > 4500 && !(this.o.sichtbar && this.imBlick', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A13 Regel 18 schon nach 40 s', 'verkehr.js', 'if (a.warten > 45 && a.haengt > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 40 && a.haengt > 40 && !(this.o.sichtbar && this.imBlick', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A14 Regel 18 erst nach 50 s', 'verkehr.js', 'if (a.warten > 45 && a.haengt > 45 && !(this.o.sichtbar && this.imBlick', 'if (a.warten > 50 && a.haengt > 50 && !(this.o.sichtbar && this.imBlick', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A15 Blase entfernt Stehende schon nach 3 s', 'verkehr.js', STEH, '(d > 120 && a.steht > 3 && !amRot)', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A16 Blase entfernt Stehende erst nach 8 s', 'verkehr.js', STEH, '(d > 120 && a.steht > 8 && !amRot)', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A17 Blase entfernt Stehende erst ab 160 m', 'verkehr.js', STEH, '(d > 160 && a.steht > 5 && !amRot)', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A18 Umriss nur auf der Mittellinie (ohne die Breite)', 'verkehr.js', 'for (const q of [-k.hb, k.hb]) P.push', 'for (const q of [0, 0]) P.push', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A19 Erzeugen: Heck vor statt hinter der Nase', 'verkehr.js', 'if (d >= l) h = lage(s.L, d - l); else {', 'if (d >= l) h = lage(s.L, d + l); else {', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A20 Zähler „im Bild erzeugt“ ist tot', 'verkehr.js', 'if (this.V.imBlick(a, sicht)) { this.z.im_bild_erzeugt++; this.V.z.im_bild_erzeugt++; }', 'if (false) { this.z.im_bild_erzeugt++; this.V.z.im_bild_erzeugt++; }', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A21 Ausparken ohne Sichtfrage am Bordstein', 'verkehr.js', PARK, '', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A22 der geparkte Wagen verschwindet schon vor der Wegsuche (Stand vor Fassung 2)', 'verkehr.js', ['if (park) this.V.belegt.delete(park.id);', 'if (!this.V.platzFrei(q.s.id, pos, park ? 0 : q.s.v0 * 0.7, L_)) continue;'], ['', 'if (!this.V.platzFrei(q.s.id, pos, park ? 0 : q.s.v0 * 0.7, L_)) continue; if (park) this.V.belegt.delete(park.id);'], 'V1,V2,V3,V4,V6,V7,V11'],
  ['A23 Zähler am Trichter ist tot', 'verkehr.js', 'if (si && this.imBlick(a, si)) this.z.im_bild_entfernt++;', 'if (false) this.z.im_bild_entfernt++;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A24 Zähler am Trichter zählt jede Entfernung', 'verkehr.js', "if (grund === 'blase' || grund === 'entfernt_haengt') {", 'if (true) {', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A25 Umriss in Schritten von 12 m statt 1 m', 'verkehr.js', 'const UMRISS_M = 1.0,', 'const UMRISS_M = 12.0,', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A26 Ausparken: Kasten am Bordstein nur 1 m lang', 'verkehr.js', PARK, 'if (park && this.V.imBlickKasten(park.x, park.y, park.a, 1, PARK_B, sicht)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['A27 Erzeugen: Breite fehlt (Kasten 0 m breit)', 'verkehr.js', 'return this.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), l, this.breite(l));', 'return this.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), l, 0);', 'V1,V2,V3,V4,V6,V7,V11'],
  // ---------- Fehlervarianten des zweiten Prüfers von B1a ----------
  ['B02 im Blick erst, wenn alle Punkte im Blick sind', 'verkehr.js', 'imBlick(a, sicht) { return this.teile(a).some(p => sicht(p)); }', 'imBlick(a, sicht) { return this.teile(a).every(p => sicht(p)); }', 'V1,V2,V3,V4,V6,V7,V11'],
  ['B03 Wagen über 8 m nur an der Nase', 'verkehr.js', 'imBlick(a, sicht) { return this.teile(a).some(p => sicht(p)); }', 'imBlick(a, sicht) { if (a.l > 8) return !!sicht(this.lage(a)); return this.teile(a).some(p => sicht(p)); }', 'V1,V2,V3,V4,V6,V7,V11'],
  ['B04 Wagen unter 7 m nur an der Nase', 'verkehr.js', 'imBlick(a, sicht) { return this.teile(a).some(p => sicht(p)); }', 'imBlick(a, sicht) { if (a.l < 7) return !!sicht(this.lage(a)); return this.teile(a).some(p => sicht(p)); }', 'V1,V2,V3,V4,V6,V7,V11'],
  ['B08 Ausparken fragt die Sicht nur an der Nase', 'verkehr.js', [ERZ, PARK], ['if (park ? sicht(p) : this.V.imBlickBei(q.s.id, pos, L_, sicht)) continue;', ''], 'V1,V2,V3,V4,V6,V7,V11'],
  ['B09 Blase entfernt Stehende schon ab 101 m', 'verkehr.js', STEH, '(d > 101 && a.steht > 5 && !amRot)', 'V1,V2,V3,V4,V6,V7,V11'],
  ['B13 Blase misst den Abstand am Heck statt an der Nase', 'verkehr.js', 'const q = this.V.lage(a), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (this.V.imBlick(a, sicht)) continue;', 'const q = this.V.hinten(a, a.l), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (this.V.imBlick(a, sicht)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['B14 fahrende Wagen entfernt die Blase nach der Nase', 'verkehr.js', WEG, 'if (a.v > 0.5 ? sicht(q) : this.V.imBlick(a, sicht)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  ['B15 Regel 18 am ganzen Wagen erst ab 7 m Länge', 'verkehr.js', R18, '!(this.o.sichtbar && (a.l >= 7 ? this.imBlick(a, this.o.sichtbar) : this.o.sichtbar(this.lage(a))))', 'V1,V2,V3,V4,V6,V7,V11'],
  ['B16 Erzeugen am ganzen Wagen nur über 150 m', 'verkehr.js', ERZ, 'if (Math.hypot(p.x - sp.x, p.y - sp.y) > 150 ? this.V.imBlickBei(q.s.id, pos, L_, sicht) : sicht(p)) continue;', 'V1,V2,V3,V4,V6,V7,V11'],
  // ---------- B1b: Heck auf dem gefahrenen Weg, Nachlauf der Bögen ----------
  ['C01 Heck im Bogen wieder gerade nach hinten (Spur davor nicht gemerkt)', 'verkehr.js', HER1, 'a.seg = nb.id;', 'V8,V9,V10,V14'],
  ['C02 Heck hinter dem Bogen wieder gerade nach hinten (Bogen nicht gemerkt)', 'verkehr.js', HER2, '(s.nachlauf', 'V8,V9,V10,V14'],
  ['C03 nur eine Linie gemerkt', 'verkehr.js', 'a.her = h.slice(0, Math.max(1, k));', 'a.her = h.slice(0, 1);', 'V8,V9,V10,V14'],
  ['C04 Freigabe sieht das Heck im Nachlauf nicht (Stand vor B1b)', 'verkehr.js', G6, '', 'V8,V9,V10,V14'],
  ['C05 Freigabe: Heck sperrt nur bis 3 m vor dem Konfliktpunkt', 'verkehr.js', G6, G6.replace('sDort + 1.0', 'sDort - 3.0'), 'V8,V9,V10,V14'],
  ['C06 Freigabe: wer einmal im Nachlauf war, sperrt für immer', 'verkehr.js', [G6, PFLEGE], [G6.replace('this.heckIm(x, andere) < sDort + 1.0', 'true'), 'bs.nachlauf = bs.nachlauf.filter(x => !x.fort);'], 'V8,V9,V10,V14'],
  // Lauf 15 (30.11.): C07–C09 auf die Stelle seit B1g (Lauf 11, d0048fb: „&& basis + hk + x.l > 0.5“) nachgeführt – sie fanden ihre Stelle nicht mehr und zählten nicht; Bedeutung unverändert
  ['C07 Hintermann sieht das Heck im Nachlauf nicht (Stand vor B1b)', 'verkehr.js', 'if (hk < 12 && basis + hk + x.l > 0.5) { const g = basis + hk;', 'if (false) { const g = basis + hk;', 'V8,V9,V10,V14'],
  ['C08 Hintermann sieht das Heck erst 5 m tief in der Spur', 'verkehr.js', 'if (hk < 12 && basis + hk + x.l > 0.5) { const g = basis + hk;', 'if (hk < -5 && basis + hk + x.l > 0.5) { const g = basis + hk;', 'V8,V9,V10,V14'],
  ['C09 Hintermann: Heck 6 m zu weit vorn gerechnet', 'verkehr.js', 'if (hk < 12 && basis + hk + x.l > 0.5) { const g = basis + hk;', 'if (hk < 12 && basis + hk + x.l > 0.5) { const g = basis + hk + 6;', 'V8,V9,V10,V14'],
  ['C10 Heck beim Spurwechsel auch auf der Linie davor versetzt', 'verkehr.js', 'if (a.quer && a.d >= a.l) { const k = a.quer.t / 1.5; h =', 'if (a.quer) { const k = a.quer.t / 1.5; h =', 'V7,V8,V9,V10,V14'],   // Lauf 15: V7 dazu (V7 Fassung 8 baut die Lage; vorher fing keine Prüfung der Liste sie)
  ['C11 Heck beim Spurwechsel gar nicht versetzt', 'verkehr.js', 'if (a.quer && a.d >= a.l) { const k = a.quer.t / 1.5; h =', 'if (false) { const k = a.quer.t / 1.5; h =', 'V7,V8,V9,V10,V14'],   // Lauf 15: V7 dazu (V7 Fassung 8 baut die Lage; vorher fing keine Prüfung der Liste sie)
  ['C12 vor der ältesten Linie nach vorn statt nach hinten', 'verkehr.js', 'const st = lage(s.L, 0); return { x: st.x + Math.cos(st.w) * d, y: st.y + Math.sin(st.w) * d };', 'const st = lage(s.L, 0); return { x: st.x - Math.cos(st.w) * d, y: st.y - Math.sin(st.w) * d };', 'V7,V8,V9,V10,V14'],   // Lauf 15: V7 dazu (V7 Fassung 8 baut die Lage; vorher fing keine Prüfung der Liste sie)
  // Lauf 15 (30.11.): Fehlervarianten des zweiten Prüfers (b15-zweiter-pruefer.md, e1/e2/e3/e7) als Gegenproben – fangen soll sie V7 Fassung 8b
  ['C18 Heck beim Spurwechsel schon 2 m vor der Wagenlänge versetzt (e1)', 'verkehr.js', 'if (a.quer && a.d >= a.l) { const k = a.quer.t / 1.5; h =', 'if (a.quer && a.d >= a.l - 2) { const k = a.quer.t / 1.5; h =', 'V7,V8,V9,V10,V14'],
  ['C19 Heck bis 1 m vor dem Spuranfang an den Anfang geklemmt (e2)', 'verkehr.js', '      if (d >= 0) return lage(s.L, d);', '      if (d >= -1) return lage(s.L, Math.max(0, d));', 'V7,V8,V9,V10,V14'],
  ['C20 vor der ältesten Linie nur 0,9 der Strecke nach hinten (e3)', 'verkehr.js', 'const st = lage(s.L, 0); return { x: st.x + Math.cos(st.w) * d, y: st.y + Math.sin(st.w) * d };', 'const st = lage(s.L, 0); return { x: st.x + Math.cos(st.w) * d * 0.9, y: st.y + Math.sin(st.w) * d * 0.9 };', 'V7,V8,V9,V10,V14'],
  ['C21 Heck beim Spurwechsel auch im Bogen davor versetzt, wenn Linien gemerkt sind (e7)', 'verkehr.js', 'if (a.quer && a.d >= a.l) { const k = a.quer.t / 1.5; h =', 'if (a.quer && (a.d >= a.l || (a.her && a.her.length))) { const k = a.quer.t / 1.5; h =', 'V7,V8,V9,V10,V14'],
  ['C13 Ort des Hecks ohne die Linien zwischen Bogen und Nase', 'verkehr.js', 'for (let k = 0; k < i; k++) m += this.seg.get(her[k]).L.l; return m;', 'return m;', 'V8,V9,V10,V14'],
  ['C14 Ort des Hecks ohne die Wagenlänge', 'verkehr.js', 'let m = a.d - a.l + bs.L.l;', 'let m = a.d + bs.L.l;', 'V8,V9,V10,V14'],
  ['C15 Nachlauf wird nie eingetragen', 'verkehr.js', '(s.nachlauf = s.nachlauf || []).push(a); this.nachlaufSegs.add(s);', '', 'V8,V9,V10,V14'],
  ['C16 Nachlauf endet schon, wenn das Heck in den Bogen einfährt', 'verkehr.js', PFLEGE, 'bs.nachlauf = bs.nachlauf.filter(x => !x.fort && this.heckIm(x, bs) < 0);', 'V8,V9,V10,V14'],
  ['C17 entfernte Wagen bleiben im Nachlauf', 'verkehr.js', ['a.fort = true;', G6, PFLEGE], ['', G6, 'bs.nachlauf = bs.nachlauf.filter(x => this.heckIm(x, bs) < bs.L.l);'], 'V8,V9,V10,V14'],
  // ---------- B1c: Freigabe G13 genau, Vortritt, G12 auf dem Weg des Wagens ----------
  ['D01 G13 wieder pauschal: jeder Wagen im Nachbarbogen sperrt (Stand vor B1c)', 'verkehr.js', S13, 'return true;', C_],
  ['D02 G13 sperrt nie', 'verkehr.js', S13, 'return false;', C_],
  ['D03 G13 gibt 6 m zu früh frei', 'verkehr.js', S13, S13.replace('nase <= K[1]', 'nase <= K[1] - 6'), C_],
  ['D04 Vortritt fehlt (Stand vor B1c)', 'verkehr.js', VOR, '', C_],
  ['D05 Vortritt bei jedem G12 (Stand vor B1e, Befund 11)', 'verkehr.js', "(this.grund === 'G12' && this.imNachbarbogen(bid, this.wer))", "this.grund === 'G12'", C_],
  ['E10 Vortritt nie bei G12', 'verkehr.js', "(this.grund === 'G12' && this.imNachbarbogen(bid, this.wer))", 'false', C_],
  ['E11 Nachbarbogen: nur die Nase zählt (Nachlauf, Freigabe nicht)', 'verkehr.js', "x.seg === 'B' + j || x.frei === j || (this.seg.get('B' + j).nachlauf || []).includes(x)", "x.seg === 'B' + j", C_],
  ['D06 G12: Heck wieder gerade nach hinten (Stand vor B1c)', 'verkehr.js', G12N, G12A, C_],
  ['D07 G13: Zugabe 0,6 m statt 0,12 m (sperrt, wo nichts sich berührt)', 'verkehr.js', 'const G13_SCHRITT = 0.5, G13_RAND = 0.12;', 'const G13_SCHRITT = 0.5, G13_RAND = 0.6;', C_],
  ['D08 G13: Kästen nur 0,5 m breit', 'verkehr.js', 'l + 2 * G13_RAND, this.breite(l) + 2 * G13_RAND));', 'l + 2 * G13_RAND, 0.5));', C_],
  ['D09 G13: Wagen mit Freigabe in den Nachbarbogen sperrt nicht', 'verkehr.js', "if (fs.autos.some(x => x.frei === j && this.sperrt13(a, bid, x, j, -1))) { this.grund = 'G13'; return false; } }", '}', C_],
  ['D10 G13: Wagen im Nachbarbogen sperrt nicht (nur Freigabe und Nachlauf)', 'verkehr.js', "if (sj.autos.some(x => this.sperrt13(a, bid, x, j, x.d))) { this.grund = 'G13'; return false; }", '', C_],
  ['D11 Lage der Wagen für die Freigabe wird nie erneuert', 'verkehr.js', ['this.koerperJetzt = new Map();', 'this.koerperJetzt = null;\n'], ['this.koerperJetzt = this.koerperJetzt || new Map();', '\n'], C_],
  ['D12 G13 nur für Wagen über 13 m', 'verkehr.js', 'if (x === a || !(a.l > 6 || x.l > 6)) return false;', 'if (x === a || !(a.l > 13 || x.l > 13)) return false;', C_],
  ['D13 G13: Berührung nur bis zur halben Strecke gesucht', 'verkehr.js', 'for (let i = 0; i < A.length; i++) for (let j = B.length - 1; j >= 0; j--) if (this.ueberlappen(A[i], B[j]))', 'for (let i = 0; i < A.length / 2; i++) for (let j = (B.length >> 1) - 1; j >= 0; j--) if (this.ueberlappen(A[i], B[j]))', C_],
  // ---------- B1d: Parkverbot, wo der Kasten eines Lkw einen geparkten Wagen berührt ----------
  ['D20 kein Parkverbot (Stand vor B1d)', 'verkehr.js', PSET, 'set(k, v) { return super.set(k, v); }', D_],
  ['D21 Parkverbot in Schritten von 2,5 m und ohne Zugabe', 'verkehr.js', 'const PARK_SCHRITT = 0.25, PARK_RAND = 0.04;', 'const PARK_SCHRITT = 2.5, PARK_RAND = 0;', D_],
  ['D22 Parkverbot mit 0,2 m Zugabe (zu streng)', 'verkehr.js', 'const PARK_SCHRITT = 0.25, PARK_RAND = 0.04;', 'const PARK_SCHRITT = 0.25, PARK_RAND = 0.2;', D_],
  ['D23 Parkverbot nur aus den Bögen, nicht aus den Spuren', 'verkehr.js', PSPUR, "if (s.art === 'spur') { }", D_],
  ['D24 Einparken beachtet das Verbot nicht', 'verkehr.js', 'filter(p => !this.belegt.has(p.id) && !verbot.has(p.id));', 'filter(p => !this.belegt.has(p.id));', D_],
  ['D25 Parkverbot für einen Pkw (4,4 m) statt für den Lkw', 'verkehr.js', 'R = new Set(); const l = LAENGE.gross, B = this.breite(l) + 2 * PARK_RAND;', 'R = new Set(); const l = LAENGE.normal, B = this.breite(l) + 2 * PARK_RAND;', D_],
  ['D26 Parkverbot einmal gerechnet gilt für jedes Netz', 'verkehr.js', "const key = N.parken.length + '|' + this.seg.size + '|' + h1 + '|' + h2;", "const key = 'immer';", D_],
  ['D27 Parkverbot nur für Wohnstraßen', 'verkehr.js', PSPUR, "if (s.art === 'spur') { if (N.richtungen[s.r].kl === 'wohn') for (let d = l; d <= s.L.l; d += PARK_SCHRITT) sieh(lage(s.L, d), lage(s.L, d - l)); }", D_],
  ['D28 Parkverbot: geparkter Wagen nur 2 m lang gerechnet', 'verkehr.js', '            if (this.ueberlappen(k, this.rechteck(p.x, p.y, p.a, PARK_L, PARK_B))) R.add(p.id); } };\n        for', '            if (this.ueberlappen(k, this.rechteck(p.x, p.y, p.a, 2, PARK_B))) R.add(p.id); } };\n        for', D_],
  // ---------- B1e: Behebung der Befunde des zweiten Prüfers B1b–B1d (Lauf 5) ----------
  ['E01 fest vier Linien gemerkt (Stand vor B1e, HER_MAX)', 'verkehr.js', 'while (k < h.length && m < a.l + HER_RAND)', 'while (k < h.length && k < 4)', 'V9,V14'],
  ['E02 Linien nur bis 6 m vor der Wagenlänge gemerkt', 'verkehr.js', 'const HER_RAND = 1.0;', 'const HER_RAND = -6;', 'V9,V14'],
  ['E03 Regel 18 zählt das Warten an Rot (Stand vor B1e)', 'verkehr.js', 'if (!this.amRot(seg)) a.haengt = (a.haengt || 0) + dt;', 'a.haengt = (a.haengt || 0) + dt;', 'V3,V15'],
  ['E04 Regel 18 zählt nie', 'verkehr.js', 'if (!this.amRot(seg)) a.haengt = (a.haengt || 0) + dt;', '', 'V3,V15'],
  ['E05 an Rot nur, wer 0,2 m vor der Linie steht', 'verkehr.js', "seg.L.l - h.d < 40 && this.licht(bid) !== 'gruen'", "seg.L.l - h.d < 0.2 && this.licht(bid) !== 'gruen'", 'V15'],
  ['E06 an Rot: Licht des Bogens nicht gefragt', 'verkehr.js', "seg.L.l - h.d < 40 && this.licht(bid) !== 'gruen'", 'seg.L.l - h.d < 40', 'V15'],
  ['E07 Taxi wählt auch Plätze im Parkverbot (Stand vor B1e)', 'taxi.js', 'this.kurz(p.richtung) - this.R.ende_m && !verbot.has(p.id));', 'this.kurz(p.richtung) - this.R.ende_m);', 'V13'],
  ['E08 Lieferwagen wählt auch Plätze im Parkverbot (Stand vor B1e)', 'lieferwagen.js', 'p.s <= kurz(p) - T.ecke_m && !verbot.has(p.id))', 'p.s <= kurz(p) - T.ecke_m)', 'V13'],
  ['E09 stehendes Taxi zählt beim Streifen nicht (Stand vor B1e)', 'verkehr.js', "if (bv !== 'fest' && bv !== 'taxi') continue;", "if (bv !== 'fest') continue;", 'V13'],
  // ---------- Fehlervarianten des zweiten Prüfers B1b–B1d, die grün blieben (Befund 13) ----------
  ['P01 G13: Nachlauf im Nachbarbogen sperrt nicht', 'verkehr.js', "if (sj.nachlauf && sj.nachlauf.some(x => !x.fort && this.sperrt13(a, bid, x, j, this.heckIm(x, sj) + x.l))) { this.grund = 'G13'; return false; }", '', 'V14'],
  ['P03 konflikt13: Gegenrichtung im Speicher nicht getauscht', 'verkehr.js', "this.k13.set(b + '|' + lb + '|' + a + '|' + la, K && [K[1], K[0]]);", "this.k13.set(b + '|' + lb + '|' + a + '|' + la, K);", 'V12,V14'],
  ['P05 G13: Kästen nur, bis die Nase aus dem Bogen ist', 'verkehr.js', "const pos = this.bahn13(bid), ende = this.seg.get('B' + bid).L.l + l;", "const pos = this.bahn13(bid), ende = this.seg.get('B' + bid).L.l;", 'V12,V14'],
  ['P06 G13: Schritt 3 m statt 0,5 m', 'verkehr.js', 'const G13_SCHRITT = 0.5, G13_RAND = 0.12;', 'const G13_SCHRITT = 3, G13_RAND = 0.12;', 'V12,V14'],
  ['P07 G12 nur die ersten 4 m', 'verkehr.js', 'for (let sb = 0; sb <= Math.min(12, bs.L.l + 4); sb += 2)', 'for (let sb = 0; sb <= Math.min(4, bs.L.l + 4); sb += 2)', 'V14'],
  ['P08 Nachlauf endet 4 m vor dem Bogenende', 'verkehr.js', PFLEGE, 'bs.nachlauf = bs.nachlauf.filter(x => !x.fort && this.heckIm(x, bs) < bs.L.l - 4);', 'V8,V14'],
  ['P09 G6-Nachlauf nur für Wagen über 10 m', 'verkehr.js', G6, G6.replace('if (!x.fort && this.heckIm', 'if (!x.fort && x.l > 10 && this.heckIm'), 'V8,V14'],
  ['P12 Parkverbot mit 9 cm Zugabe', 'verkehr.js', 'const PARK_SCHRITT = 0.25, PARK_RAND = 0.04;', 'const PARK_SCHRITT = 0.25, PARK_RAND = 0.09;', 'V13'],
  ['P16 Vortritt nur für Wagen über 10 m', 'verkehr.js', VOR, VOR.replace('(a.l > 6 || x.l > 6)', '(a.l > 10 || x.l > 10)'), 'V12,V14'],
  ['E12 Wartezeit für Regel 18 beim Rollen auf 0 (Fehlervariante m09 des zweiten Prüfers B1e/B2)', 'verkehr.js', 'a.haengt = Math.max(0, (a.haengt || 0) - dt * 2);', 'a.haengt = 0;', 'V15'],
  ['E13 an jeder Ampel-Zufahrt ausgenommen, Licht egal (m05)', 'verkehr.js', "seg.L.l - h.d < 40 && this.licht(bid) !== 'gruen'", 'seg.L.l - h.d < 40 && !!this.phasen[b.knoten]', 'V15'],
  ['E14 an Rot ohne 40-m-Grenze (m06)', 'verkehr.js', "seg.L.l - h.d < 40 && this.licht(bid) !== 'gruen'", "this.licht(bid) !== 'gruen'", 'V15'],
  // B1h (Lauf 13, 29.11.2026; Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md Abschnitt 6): Zone der Gegenrichtung (B1g) nur auf der Strecke
  ['H01 Zone bis an die Spurenden (ohne Abstand von der Kreuzung)', 'verkehr.js', 'z = z.map(q => [Math.max(q[0], l + GG.kreuz_m), Math.min(q[1], s.L.l - GG.kreuz_m)]).filter(q => q[1] >= q[0]);', '', 'V8'],
  ['H02 Abstand von der Kreuzung 0 m (nur ganzer Kasten auf der Spur)', 'verkehr.js', 'kreuz_m: 7.5', 'kreuz_m: 0', 'V8'],
  ['H03 Zone am Ende ungekürzt', 'verkehr.js', 'Math.min(q[1], s.L.l - GG.kreuz_m)', 'q[1]', 'V8'],
];
