// THE BLOCK – P Kampf-Prototyp: Nahkampf nach Sleeping Dogs im Kleinen, Schießen, Deckung, zwei Trefferzonen, Treffer-Gefühl als Daten
// (Strang H, Lauf 3, 09.12.2026; Auftrag 2026-12-09-0354-p; Bauzettel docs/plan/bauzettel-kampfprobe-mh.md). Läuft ohne Bild in Node und im Browser.
// Fester Schritt 1/60 s, eigener Zufall (mulberry32 wie fundament.js), Prüfsumme (Mehrspieler-Regeln: feste Nummern, fester Zufall, Zustand übertragbar).
// Eine Wahrheit: Schaden am Spieler nur über den Rückruf schaden() (im Spiel leben.js), Taten nur über melde() (im Spiel die Ereignisse der Welt → kampfreaktion.js).
// Welt nur über Rückrufe: frei(x, y, r) für Wege, strahl(a, b) = Abstand bis zum ersten Hindernis auf der Strecke a→b (Höhe h in m) oder Infinity.
// Koordinaten: x, y in m; Blick 0 schaut nach +y, vorn = (sin b, cos b). Die Schicht im Spiel rechnet y = −z des Motors.
// Zahlen: aus nahkampf.js (Faust 8 / 0,3 s / 1,2 m, Baseballschläger 21, Gegner 8 je 1 s bis 1,5 m, Leben 100), schuss.js (Pistole 25 / 0,3 s / 12 Schuss / 1,5 s / 30 m),
// kampfreaktion.js (Schütze wie die Streife: 1,5 s, 40 %, 15). Alles Übrige: entschieden nach Vorschlag, 09.12., kippbar (docs/plan/wahlen-h.md, P).
(function (wurzel) {
  'use strict';
  const DT = 1 / 60, GRAD = Math.PI / 180;
  const REGELN = {
    faust: { schaden: 8, takt_s: 0.3, reich_m: 1.2 },                 // nahkampf.js REGELN.waffen.faust
    leicht_treffer_s: 0.12, ansaug_m: 2.6, ansaug_grad: 70, ran_m: 0.9,  // Schlag „saugt“ an den nächsten Gegner (Sleeping Dogs), bis 0,9 m heran
    kette_max: 5, kette_plus: 0.15, kette_fenster_s: 0.7, kette_kopf_ab: 4,   // Kette bis fünf (Sleeping Dogs, entscheidungen.md „Recherche: Kampf“)
    schwer_s: 0.6, schwer_treffer_s: 0.3, schwer_faktor: 2.5,
    zone: { kopf: { nah: 1.5, schuss: 4, benommen_s: 1.2, ab_h: 1.45 }, koerper: { nah: 1, schuss: 1, kruemm_s: 0.35 } },   // Idee 09.12., 01:09
    gegner: { leben: 100, schaden: 8, takt_s: 1, reich_m: 1.5, tempo: 3, kreis_m: 3, kreis_tempo: 1.5 },   // nahkampf.js: leben, gegner_schaden, gegner_takt_s, gegner_reich_m
    baseball: 21, baseball_reich_m: 1.7,                                // nahkampf.js REGELN.waffen.baseball (Schaden, Reichweite) – Blocker
    ausholen_s: 0.7, schlag_s: 0.25, konter_fenster_s: 0.45, konter_schaden: 15, konter_s: 0.4, fehl_s: 0.4,
    ausweichen_s: 0.35, ausweichen_m: 2.2, ausweichen_pause_s: 0.5,
    griff_m: 1.4, griff_s: 3, griff_abstand: 0.8, knie: 14, wurf_m: 3, wurf_schaden: 10, wurf_breite: 1.2, umgebung: 40, umgebung_m: 1.8,
    boden_s: 2, eingabe_puffer_s: 0.25,
    halt_s: 0.06, halt_stark_s: 0.09,                                    // Hitstop 50–80 ms (motor-bewertung.md 2), stark für Kopf, schwer, Konter
    pistole: { schaden: 25, takt_s: 0.3, reich_m: 30, magazin: 12, nachladen_s: 1.5 },   // schuss.js REGELN.waffen.pistole
    streu: { ziel: 1, huefte: 4, blind: 3, rueck: 2, rueck_max: 10, erholung_ab_s: 0.35, erholung: 4, bewegt: 2 },   // Grad (ganzer Kegel)
    schuetze: { nah_m: 9, fern_m: 13, takt_s: 1.5, p: 0.4, schaden: 15, auge_h: 1.4 },   // kampfreaktion.js REGELN.polizei.streife
    hoehe: { steht: 1.3, geduckt: 0.75, schaut: 1.35, figur: 1.8, liegt: 0.4, radius: 0.3 }, deckung_m: 1.3
  };
  class Zufall { constructor(s) { this.s = (s >>> 0) || 1; } zahl() { let t = (this.s = (this.s + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } }
  const vorn = b => [Math.sin(b), Math.cos(b)], winkel = (dx, dy) => Math.atan2(dx, dy);
  const wdiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

  class Kampfprobe {
    constructor(o = {}) {
      this.R = JSON.parse(JSON.stringify(REGELN)); if (o.regeln) Object.assign(this.R, o.regeln);
      this.zufall = new Zufall(o.saat || 1); this.ki = o.ki !== false;
      this.frei = o.frei || (() => true); this.strahl = o.strahl || (() => Infinity); this.schaden_cb = o.schaden || (() => {}); this.melde_cb = o.melde || (() => {});
      this.umgebung = o.umgebung || [];
      this.t = 0; this.acc = 0; this.halt = 0; this.nr = 0; this.gegner = []; this.fx = []; this.angreifer = null;
      this.sp = { x: 0, y: 0, blick: 0, akt: null, kette: 0, kette_bis: -1, unverwundbar_bis: -1, ausweichen_ab: -1, griff: null, griff_bis: -1, deckung: null, zielt: false,
        waffe: 'faust', mag: this.R.pistole.magazin, takt_ab: 0, nachladen_bis: -1, rueck: 0, letzter_schuss: -9, bewegt: false, puffer: null, zug: [0, 0], zug_summe: 0 };
      this.z = { schlaege: 0, treffer: 0, kopf: 0, koerper: 0, geblockt: 0, konter: 0, konter_fehl: 0, ausgewichen: 0, griffe: 0, wuerfe: 0, umgebung: 0, schuesse: 0, schuss_treffer: 0,
        einschlaege: 0, gegner_schlaege: 0, gegner_treffer: 0, gegner_schuesse: 0, gegner_schuss_treffer: 0, ko: 0, tot: 0, entwaffnet: 0 };
    }
    // ---------- Aufstellung ----------
    setze(art, x, y) {
      const G = this.R.gegner, g = { id: 'kp-' + (++this.nr), art, x, y, blick: winkel(this.sp.x - x, this.sp.y - y), leben: G.leben, lage: 'steht', akt: null, boden_bis: -1,
        benommen_bis: -1, cd: 0.6 + 0.8 * this.zufall.zahl(), waffe: art === 'blocker' ? 'baseball' : art === 'schuetze' ? 'pistole' : null, s_cd: this.R.schuetze.takt_s, ziel: null };
      this.gegner.push(g); return g;
    }
    start(o) {      // drei Gegner vor dem Spieler: Schläger, Blocker (Baseballschläger), Schütze (Pistole)
      this.gegner = []; this.angreifer = null; this.nr = 0; this.sp.griff = null; this.sp.deckung = null; this.sp.akt = null; this.sp.puffer = null; this.spieler(o.x, o.y, o.blick);
      const [fx, fy] = vorn(o.blick), rx = fy, ry = -fx, plaetze = [['schlaeger', 4, 1.2], ['blocker', 4.5, -1.8], ['schuetze', 11, 0.5]];
      for (const [art, l, q] of plaetze) { let x = o.x + fx * l + rx * q, y = o.y + fy * l + ry * q; for (let k = 0; k < 8 && !this.frei(x, y, 0.35); k++) { x -= fx * 0.8; y -= fy * 0.8; } this.setze(art, x, y); }
    }
    spieler(x, y, blick) { const s = this.sp; s.bewegt = Math.hypot(x - s.x, y - s.y) > 0.02; s.x = x; s.y = y; if (!s.akt) s.blick = blick;
      if (s.deckung && Math.hypot(s.deckung.x - x, s.deckung.y - y) > this.R.deckung_m) s.deckung = null; }
    // ---------- Eingaben (mit Puffer: wer gerade beschäftigt ist, bekommt die Eingabe 0,25 s später) ----------
    eingabe(art, d) { const a = this.sp.akt, rest = a ? Math.max(0, a.dauer - a.t) : 0; this.sp.puffer = { art, d, bis: this.t + rest + this.R.eingabe_puffer_s }; this.pufferAus(); }
    leicht() { this.eingabe('leicht'); } schwer() { this.eingabe('schwer'); } greifen() { this.eingabe('greifen'); }
    kontern() { this.eingabe('kontern'); } ausweichen(dx, dy) { this.eingabe('ausweichen', [dx, dy]); }
    schiessen(auge, ziel) { this.eingabe('schuss', { auge, ziel }); }
    waffe(w) { if (w === 'faust' || w === 'pistole') { this.sp.waffe = w; if (w === 'faust') this.sp.zielt = false; } }
    zielen(an) { this.sp.zielt = !!an && this.sp.waffe === 'pistole'; }
    deckung(liste) {
      const s = this.sp; if (!liste || !liste.length) { s.deckung = null; return null; }
      let best = null, bd = this.R.deckung_m; for (const d of liste) { const a = Math.hypot(d.x - s.x, d.y - s.y); if (a <= bd) { bd = a; best = d; } }
      s.deckung = best; return best;
    }
    pufferAus() {
      const s = this.sp, p = s.puffer; if (!p) return; if (this.t > p.bis + 1e-9) { s.puffer = null; return; }
      if (p.art === 'schuss') { if (s.waffe !== 'pistole' || this.t < s.takt_ab - 1e-9 || this.t < s.nachladen_bis - 1e-9 || (s.akt && s.akt.art !== 'schuss')) return; s.puffer = null; this.schuss(p.d.auge, p.d.ziel); return; }
      if (s.akt) return;
      s.puffer = null;
      if (p.art === 'leicht') { if (s.griff) return this.starte('knie', 0.3); if (s.waffe !== 'faust') return; return this.schlagStart('leicht'); }
      if (p.art === 'schwer') { if (s.waffe !== 'faust' || s.griff) return; return this.schlagStart('schwer'); }
      if (p.art === 'kontern') return this.konter();
      if (p.art === 'ausweichen') return this.weichen(p.d);
      if (p.art === 'greifen') return s.griff ? this.werfen() : this.griff();
    }
    starte(art, dauer, extra) { this.sp.akt = Object.assign({ art, t: 0, dauer, getan: false }, extra || {}); }
    // ---------- Ziele ----------
    stehend(g) { return g.lage === 'steht'; }
    zielVorn(max, grad) {
      const s = this.sp; let best = null, bd = max + 1e-9;
      for (const g of this.gegner) { if (!this.stehend(g)) continue; const d = Math.hypot(g.x - s.x, g.y - s.y); if (d > bd) continue;
        if (Math.abs(wdiff(winkel(g.x - s.x, g.y - s.y), s.blick)) > grad * GRAD && d > 0.6) continue; best = g; bd = d; }
      return best;
    }
    zug(dx, dy) { const s = this.sp, nx = s.x + dx, ny = s.y + dy; if (!this.frei(nx, ny, 0.35)) return; s.x = nx; s.y = ny; s.zug[0] += dx; s.zug[1] += dy; s.zug_summe += Math.hypot(dx, dy); }
    schlagStart(art) {
      const s = this.sp, R = this.R; this.z.schlaege++;
      if (art === 'leicht') { if (this.t <= s.kette_bis + 1e-9 && s.kette < R.kette_max) s.kette++; else s.kette = 1; } else s.kette = 0;
      const g = this.zielVorn(R.ansaug_m, R.ansaug_grad);
      if (g) { s.blick = winkel(g.x - s.x, g.y - s.y); const d = Math.hypot(g.x - s.x, g.y - s.y); if (d > R.ran_m) { const [fx, fy] = vorn(s.blick); this.zug(fx * (d - R.ran_m), fy * (d - R.ran_m)); } }
      this.starte(art, art === 'leicht' ? R.faust.takt_s : R.schwer_s, { ziel: g ? g.id : null, glied: s.kette });
    }
    // ---------- Treffer ----------
    trifft(g, betrag, zone, art, o = {}) {
      const R = this.R; if (g.lage === 'tot' || g.lage === 'ko') return;
      const b = betrag * (art === 'schuss' ? R.zone[zone].schuss : R.zone[zone].nah);
      g.leben = Math.max(0, g.leben - b); this.z.treffer++; this.z[zone]++;
      const stark = zone === 'kopf' || o.stark; this.halt = Math.max(this.halt, stark ? R.halt_stark_s : R.halt_s);
      this.fx.push({ art: 'treffer', id: g.id, zone, betrag: b, halt: stark ? R.halt_stark_s : R.halt_s, x: g.x, y: g.y, h: zone === 'kopf' ? 1.62 : 1.1, mit: art, t: this.t });
      if (art === 'schuss') { this.melde('schuss_treffer', g, { opfer: g.id }); }
      else this.melde('nahkampf_treffer', g, { opfer: g.id, waffe: 'faust' });
      if (g.lage === 'gegriffen' && art !== 'knie') { this.sp.griff = null; g.lage = 'steht'; }
      if (g.leben <= 0) { g.lage = art === 'schuss' ? 'tot' : 'ko'; g.akt = null; this.z[art === 'schuss' ? 'tot' : 'ko']++; if (this.sp.griff === g.id) this.sp.griff = null;
        if (art === 'schuss') this.melde('person_tot', g, { opfer: g.id, waffe: 'pistole' }); if (this.angreifer === g.id) this.angreifer = null; return; }
      if (zone === 'kopf') g.benommen_bis = Math.max(g.benommen_bis, this.t + R.zone.kopf.benommen_s);
      if (o.um) { g.lage = 'boden'; g.boden_bis = this.t + R.boden_s; g.akt = null; if (this.angreifer === g.id) this.angreifer = null; }
      else if (g.lage === 'steht') { g.akt = { art: 'getroffen', zone, t: 0, dauer: zone === 'kopf' ? 0.45 : R.zone.koerper.kruemm_s }; g.cd = Math.max(g.cd, 0.6); }
      if (o.stoss) { const [fx, fy] = vorn(this.sp.blick), nx = g.x + fx * o.stoss, ny = g.y + fy * o.stoss; if (this.frei(nx, ny, 0.3)) { g.x = nx; g.y = ny; } }
      if (this.angreifer === g.id && g.akt && g.akt.art === 'getroffen') this.angreifer = null;
    }
    melde(art, g, d) { if (art === 'schuss_treffer') return; this.melde_cb(art, g.x, g.y, d); }
    schlagWirkt() {
      const s = this.sp, a = s.akt, R = this.R, g = this.gegner.find(q => q.id === a.ziel) || this.zielVorn(R.faust.reich_m + 0.3, 60);
      if (!g || !this.stehend(g) || Math.hypot(g.x - s.x, g.y - s.y) > R.faust.reich_m + 0.3) { this.fx.push({ art: 'luft', t: this.t }); return; }
      if (a.art === 'leicht' && g.art === 'blocker' && this.blockt(g)) { this.z.geblockt++; this.fx.push({ art: 'block', id: g.id, x: g.x, y: g.y, t: this.t }); return; }
      if (a.art === 'leicht') { const f = 1 + (a.glied - 1) * R.kette_plus; this.trifft(g, R.faust.schaden * f, a.glied >= R.kette_kopf_ab ? 'kopf' : 'koerper', 'nah', { stoss: 0.25, stark: a.glied === R.kette_max }); }
      else this.trifft(g, R.faust.schaden * R.schwer_faktor, 'kopf', 'nah', { um: true, stark: true });
    }
    blockt(g) { return g.lage === 'steht' && (!g.akt || g.akt.art === 'blockt') && this.t >= g.benommen_bis; }
    konter() {
      const s = this.sp, R = this.R; let g = null, bd = 2.0;
      for (const q of this.gegner) { if (!q.akt || q.akt.art !== 'ausholen') continue; const d = Math.hypot(q.x - s.x, q.y - s.y); if (d <= bd) { bd = d; g = q; } }
      if (!g || g.akt.gesperrt || g.akt.dauer - g.akt.t > R.konter_fenster_s + 1e-9) { this.z.konter_fehl++; this.starte('fehl', R.fehl_s); this.fx.push({ art: 'konter_fehl', t: this.t });
        for (const q of this.gegner) if (q.akt && q.akt.art === 'ausholen' && Math.hypot(q.x - s.x, q.y - s.y) <= 2.5) q.akt.gesperrt = true; return; }   // zu früh = dieses Ausholen trifft (kein zweiter Versuch)
      this.z.konter++; s.blick = winkel(g.x - s.x, g.y - s.y); this.starte('konter', R.konter_s, { ziel: g.id }); g.akt = null; g.cd = R.gegner.takt_s + 0.8 * this.zufall.zahl();
      if (g.waffe && g.art === 'blocker') { g.waffe = null; this.z.entwaffnet++; this.fx.push({ art: 'entwaffnet', id: g.id, x: g.x, y: g.y, t: this.t }); }
      this.fx.push({ art: 'konter', id: g.id, t: this.t }); this.trifft(g, R.konter_schaden, 'kopf', 'nah', { stark: true, stoss: 0.4 });
    }
    weichen(d) {
      const s = this.sp, R = this.R; if (this.t < s.ausweichen_ab - 1e-9) return;
      let [dx, dy] = d || [0, 0]; const l = Math.hypot(dx, dy); if (l < 1e-6) { const [fx, fy] = vorn(s.blick); dx = -fx; dy = -fy; } else { dx /= l; dy /= l; }
      this.starte('ausweichen', R.ausweichen_s, { r: [dx, dy] }); s.unverwundbar_bis = this.t + R.ausweichen_s; s.ausweichen_ab = this.t + R.ausweichen_s + R.ausweichen_pause_s; this.z.ausgewichen++;
    }
    griff() {
      const s = this.sp, R = this.R, g = s.waffe === 'faust' ? this.zielVorn(R.griff_m, 60) : null; if (!g) { this.starte('fehl', 0.25); return; }
      s.blick = winkel(g.x - s.x, g.y - s.y); g.lage = 'gegriffen'; g.akt = null; s.griff = g.id; s.griff_bis = this.t + R.griff_s; this.z.griffe++; if (this.angreifer === g.id) this.angreifer = null;
      this.griffHalten(); this.starte('griff', 0.2); this.fx.push({ art: 'griff', id: g.id, t: this.t });
    }
    griffHalten() { const s = this.sp, g = this.gegner.find(q => q.id === s.griff); if (!g) { s.griff = null; return; } const [fx, fy] = vorn(s.blick), nx = s.x + fx * this.R.griff_abstand, ny = s.y + fy * this.R.griff_abstand;
      if (this.frei(nx, ny, 0.25)) { g.x = nx; g.y = ny; } g.blick = s.blick + Math.PI; }
    werfen() {
      const s = this.sp, R = this.R, g = this.gegner.find(q => q.id === s.griff); s.griff = null; if (!g) return;
      g.lage = 'steht'; const u = this.umgebung.find(m => Math.hypot(m.x - g.x, m.y - g.y) <= R.umgebung_m);
      this.starte('wurf', 0.45);
      if (u) { this.z.umgebung++; this.fx.push({ art: 'umgebung', id: g.id, ding: u.art, x: u.x, y: u.y, t: this.t }); this.trifft(g, R.umgebung, 'kopf', 'nah', { um: true, stark: true }); return; }
      this.z.wuerfe++; const [fx, fy] = vorn(s.blick), x0 = g.x, y0 = g.y; let l = 0; for (; l < R.wurf_m; l += 0.1) if (!this.frei(x0 + fx * (l + 0.1), y0 + fy * (l + 0.1), 0.3)) break;
      g.x = x0 + fx * l; g.y = y0 + fy * l; this.fx.push({ art: 'wurf', id: g.id, t: this.t });
      for (const h of this.gegner) { if (h === g || !this.stehend(h)) continue; const px = h.x - x0, py = h.y - y0, a = px * fx + py * fy, q = Math.abs(px * fy - py * fx);
        if (a > 0 && a < l + 0.6 && q < R.wurf_breite) this.trifft(h, R.wurf_schaden, 'koerper', 'nah', { um: true }); }
      this.trifft(g, R.wurf_schaden, 'koerper', 'nah', { um: true });
    }
    // ---------- Schießen ----------
    streuung() { const s = this.sp, S = this.R.streu; let b = s.zielt ? S.ziel : S.huefte; if (s.deckung && !s.zielt) b *= S.blind; return b + s.rueck + (s.bewegt ? S.bewegt : 0); }
    hoeheSpieler() { const s = this.sp, H = this.R.hoehe; return s.deckung ? (s.zielt ? H.schaut : H.geduckt) : H.steht; }
    schuss(auge, ziel) {
      const s = this.sp, R = this.R, W = R.pistole; s.mag--; s.takt_ab = this.t + W.takt_s; s.letzter_schuss = this.t; this.z.schuesse++;
      let dx = ziel.x - auge.x, dy = ziel.y - auge.y, dh = ziel.h - auge.h; const hz = Math.hypot(dx, dy) || 1e-6;
      const st = this.streuung() / 2 * GRAD * Math.sqrt(this.zufall.zahl()), ph = 2 * Math.PI * this.zufall.zahl();
      const gier = Math.atan2(dx, dy) + st * Math.cos(ph), neig = Math.atan2(dh, hz) + st * Math.sin(ph);
      dx = Math.sin(gier) * Math.cos(neig); dy = Math.cos(gier) * Math.cos(neig); dh = Math.sin(neig);
      s.rueck = Math.min(R.streu.rueck_max, s.rueck + R.streu.rueck);
      const ende = { x: auge.x + dx * W.reich_m, y: auge.y + dy * W.reich_m, h: auge.h + dh * W.reich_m }; let wd = this.strahl(auge, ende);
      let treffer = null, ts = Math.min(wd, W.reich_m), zh = 0; const H = R.hoehe;
      for (const g of this.gegner) { if (g.lage === 'tot') continue; const oben = (g.lage === 'steht' || g.lage === 'gegriffen') ? H.figur : H.liegt;
        for (let q = 0; q < ts; q += 0.04) { const x = auge.x + dx * q, y = auge.y + dy * q, h = auge.h + dh * q; if (h < 0) break;
          if (Math.hypot(x - g.x, y - g.y) <= H.radius && h <= oben) { if (q < ts) { ts = q; treffer = g; zh = h; } break; } } }
      this.fx.push({ art: 'muendung', x: auge.x, y: auge.y, h: auge.h, t: this.t });
      this.melde_cb('schuss', s.x, s.y, { waffe: 'pistole', ziel: treffer ? treffer.id : undefined });
      if (treffer && treffer.lage === 'ko') { this.z.einschlaege++; this.fx.push({ art: 'einschlag', x: auge.x + dx * ts, y: auge.y + dy * ts, h: auge.h + dh * ts, t: this.t }); treffer = null; wd = 0; }
      if (treffer) { this.z.schuss_treffer++; this.trifft(treffer, W.schaden, zh >= R.zone.kopf.ab_h && (treffer.lage === 'steht' || treffer.lage === 'gegriffen') ? 'kopf' : 'koerper', 'schuss'); }
      else if (wd > 0 && wd < W.reich_m) { this.z.einschlaege++; this.fx.push({ art: 'einschlag', x: auge.x + dx * wd, y: auge.y + dy * wd, h: auge.h + dh * wd, t: this.t }); }
      if (s.mag <= 0) { s.nachladen_bis = this.t + W.nachladen_s; s.mag = W.magazin; this.fx.push({ art: 'nachladen', t: this.t }); }
      this.starte('schuss', 0.15);
    }
    // ---------- Gegner ----------
    angriff(g) { g.akt = { art: 'ausholen', t: 0, dauer: this.R.ausholen_s }; g.blick = winkel(this.sp.x - g.x, this.sp.y - g.y); this.fx.push({ art: 'ausholen', id: g.id, t: this.t }); }
    gegnerSchlag(g) {
      const s = this.sp, R = this.R; this.z.gegner_schlaege++; g.akt = { art: 'schlag', t: 0, dauer: R.schlag_s }; if (this.angreifer === g.id) this.angreifer = null; g.cd = R.gegner.takt_s + 0.8 * this.zufall.zahl();
      if (this.t < s.unverwundbar_bis - 1e-9 || Math.hypot(g.x - s.x, g.y - s.y) > (g.waffe === 'baseball' ? R.baseball_reich_m : R.gegner.reich_m) + 1e-9) { this.fx.push({ art: 'verfehlt', id: g.id, t: this.t }); return; }
      const b = g.waffe === 'baseball' ? R.baseball : R.gegner.schaden; this.z.gegner_treffer++; this.schaden_cb(b, 'schlag', { von: g.id }); this.halt = Math.max(this.halt, R.halt_s);
      this.fx.push({ art: 'spieler_getroffen', id: g.id, betrag: b, t: this.t });
      if (s.akt && (s.akt.art === 'leicht' || s.akt.art === 'schwer')) s.akt = null; if (s.griff) { const q = this.gegner.find(x => x.id === s.griff); if (q) q.lage = 'steht'; s.griff = null; }
    }
    gehe(g, zx, zy, v) { const dx = zx - g.x, dy = zy - g.y, d = Math.hypot(dx, dy); if (d < 0.05) return; const l = Math.min(d, v * DT), nx = g.x + dx / d * l, ny = g.y + dy / d * l;
      for (const h of this.gegner) if (h !== g && this.stehend(h) && Math.hypot(h.x - nx, h.y - ny) < 0.7 && Math.hypot(h.x - g.x, h.y - g.y) >= 0.7) return;
      if (this.frei(nx, ny, 0.3)) { g.x = nx; g.y = ny; } }
    gegnerSchritt(g) {
      const R = this.R, s = this.sp;
      if (g.lage === 'boden' && this.t >= g.boden_bis) { g.lage = 'steht'; g.akt = null; g.cd = 0.5 + 0.5 * this.zufall.zahl(); }
      if (g.lage !== 'steht') return;
      if (g.akt) { g.akt.t += DT; if (g.akt.art === 'ausholen' && g.akt.t >= g.akt.dauer - 1e-9) { this.gegnerSchlag(g); return; } if (g.akt.t >= g.akt.dauer - 1e-9) g.akt = null; else return; }
      if (!this.ki || this.t < g.benommen_bis) return;
      g.cd -= DT; const d = Math.hypot(g.x - s.x, g.y - s.y); g.blick = winkel(s.x - g.x, s.y - g.y);
      if (g.art === 'schuetze' && g.waffe) {
        const S = R.schuetze; if (d < S.nah_m) this.gehe(g, g.x + (g.x - s.x) / d, g.y + (g.y - s.y) / d, 2.5); else if (d > S.fern_m) this.gehe(g, s.x, s.y, 2.5);
        g.s_cd -= DT; if (g.s_cd <= 0 && d <= R.pistole.reich_m) { g.s_cd = S.takt_s; this.z.gegner_schuesse++;
          const a = { x: g.x, y: g.y, h: S.auge_h }, b = { x: s.x, y: s.y, h: this.hoeheSpieler() }, frei = this.strahl(a, b) >= Math.hypot(b.x - a.x, b.y - a.y, b.h - a.h) - 0.35;
          const trifft = frei && this.zufall.zahl() < S.p; this.fx.push({ art: 'gegnerschuss', id: g.id, x: g.x, y: g.y, trifft, frei, t: this.t });
          if (trifft) { this.z.gegner_schuss_treffer++; this.schaden_cb(S.schaden, 'schuss', { von: g.id }); this.halt = Math.max(this.halt, R.halt_s); } }
        return;
      }
      // Nahkampf: nur einer greift an (der „Angreifer“), die anderen kreisen
      const an = this.gegner.find(q => q.id === this.angreifer);
      if (!an || an.lage !== 'steht' || this.t < an.benommen_bis) this.angreifer = null;
      if (!this.angreifer && g.cd <= 0) this.angreifer = g.id;
      if (this.angreifer === g.id) { if (d > R.gegner.reich_m - 0.3) this.gehe(g, s.x, s.y, R.gegner.tempo); else if (g.cd <= 0) this.angriff(g); return; }   // das Zeichen bleibt beim Angreifer, bis sein Schlag fällt
      const nah = this.gegner.filter(q => q !== g && q.art !== 'schuetze' && this.stehend(q)), i = nah.length ? 1 : 0, w = winkel(g.x - s.x, g.y - s.y) + 0.35 * (+g.id.slice(3) < +(nah[0] || g).id.slice(3) ? 1 : -1) * i;
      const K = R.gegner.kreis_m; this.gehe(g, s.x + Math.sin(w) * K, s.y + Math.cos(w) * K, d < K - 0.8 || d > K + 0.8 ? R.gegner.tempo : R.gegner.kreis_tempo);
    }
    // ---------- Schritt ----------
    schritt(dt) { this.acc += dt; while (this.acc >= DT - 1e-9) { this.acc -= DT; if (this.halt > 1e-9) { this.halt -= DT; continue; } this.runde(); } }
    runde() {
      const s = this.sp, R = this.R; this.t += DT; s.zug = s.zug || [0, 0];
      if (s.akt) { const a = s.akt; a.t += DT;
        if ((a.art === 'leicht' && a.t >= R.leicht_treffer_s - 1e-9 && !a.getan) || (a.art === 'schwer' && a.t >= R.schwer_treffer_s - 1e-9 && !a.getan)) { a.getan = true; this.schlagWirkt(); }
        if (a.art === 'knie' && a.t >= 0.12 && !a.getan) { a.getan = true; const g = this.gegner.find(q => q.id === s.griff); if (g) this.trifft(g, R.knie, 'koerper', 'knie'); }
        if (a.art === 'ausweichen') { const v = R.ausweichen_m / R.ausweichen_s * DT; this.zug(a.r[0] * v, a.r[1] * v); }
        if (s.akt && a.t >= a.dauer - 1e-9) { if (a.art === 'leicht') s.kette_bis = this.t + R.kette_fenster_s; s.akt = null; } }
      if (s.griff) { if (this.t > s.griff_bis) { const g = this.gegner.find(q => q.id === s.griff); if (g) g.lage = 'steht'; s.griff = null; } else this.griffHalten(); }
      if (this.t - s.letzter_schuss > R.streu.erholung_ab_s) s.rueck = Math.max(0, s.rueck - R.streu.erholung * DT);
      this.pufferAus();
      for (const g of this.gegner) this.gegnerSchritt(g);
      if (this.fx.length > 200) this.fx.splice(0, this.fx.length - 200);
    }
    fertig() { return this.gegner.length > 0 && this.gegner.every(g => g.lage === 'ko' || g.lage === 'tot'); }
    pruefsumme() {
      const r = v => Math.round(v * 1000), a = [r(this.t), this.zufall.s, r(this.sp.x), r(this.sp.y), this.sp.kette, this.sp.mag];
      for (const g of this.gegner) a.push(g.id, r(g.x), r(g.y), r(g.leben), g.lage, g.akt ? g.akt.art : '-', g.waffe || '-');
      for (const k in this.z) a.push(this.z[k]);
      let h = 0x811C9DC5; const t = a.join('|'); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193) >>> 0; return h.toString(16);
    }
  }
  const KP3 = { Kampfprobe, REGELN, DT };
  if (typeof module !== 'undefined' && module.exports) module.exports = KP3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Kampfprobe3: KP3 });
})(typeof window !== 'undefined' ? window : globalThis);
