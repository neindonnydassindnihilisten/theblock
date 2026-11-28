// THE BLOCK – Fundsachen: Sachen durchwühlen, Tasche, Sammlung, Ankauf beim Trödler (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A8a; Bauzettel docs/plan/bauzettel-fund-ab.md).
// Fassung 1 (Lauf 9, 29.11.2026, Auftrag 2026-11-29-0010-ausbau-a), geschrieben nach der Prüfung test/k3-fund.cjs (F73; Ausgangswert „Kern fehlt“).
// Fundregel (erfahrungen.md 10): auf Gehweg und Straße liegt nur Pfand (A3); alles andere steckt in Sachen – Tonnen an den Haustüren, Container an Betrieben mit Hof und großen
// Märkten, Sperrmüll vor einzelnen Häusern. Was drinsteckt, steht fest (fester Zufall aus Saat, Tag und Ort; der Ort entscheidet: Schicht des Hauses, Nähe zum Mixtape-Laden).
// Durchwühlte Sachen sind leer: Tonne und Container bis zum nächsten Spieltag, Sperrmüll bis er weg ist (er steht zwei Spieltage). Kleingeld kommt aus dem Topf der Bewohner
// (hh:lohn) direkt, sauber; der Trödler kauft Kram und Tonträger zu einem Drittel des Werts, das Geld läuft im selben Augenblick Topf → Kasse → Spieler (die Kasse bleibt gleich, LA6).
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Alles Sichtbare und alle Namen sind Platzhalter. Kein Code aus alt/.
// Läuft ohne Bild in Node und im Browser; fester Spielschritt; jeder Zeitsprung ist erlaubt (Inhalt und Leere hängen nur am Tag, nicht an der Zeit dazwischen – LA7);
// Geld nur über geld.js; was zählt (Geld, Tasche, Sammlung), steht im Kern, nicht in Ereignissen (LA10).
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    wuehl_m: 1.5,            // zu Fuß so nah am Ding: durchwühlen (A)
    tasche_max: 8,           // Stücke in der Tasche, Kram und Tonträger zusammen (A)
    nah_m: 8,                // so nah an Tür oder Mitte des Trödlers: verkaufen (wie A3)
    troedel_art: 'troedel',  // wer ankauft (A)
    tonne: { kram: 0.06, ton: 0.01, ton_mix: 0.03, geld: 0.02 },           // Inhalt einer Tonne je Tag (A)
    container: { kram: 0.12, ton: 0.01, ton_mix: 0.03, geld: 0.04 },       // Inhalt eines Containers je Tag (A)
    sperr_p: 0.01,           // je Spieltag steht vor so vielen Wohnhäusern Sperrmüll (A)
    sperr_tage: 2,           // so viele Spieltage steht er (der Tag und der nächste) (A)
    sperr_n: [50, 35, 15],   // 1 / 2 / 3 Stück Kram im Sperrmüll (Gewicht) (A)
    sperr_ton: 0.25, sperr_ton_mix: 0.50,                                  // dazu ein Tonträger (A)
    kram_von: 2, kram_spanne: 38, kram_hoch: 3,                            // Grundwert 2 + 38·x³ DM (daten/preise.json „fund“ [2, 40], umgedeutet)
    faktor: { arm: 0.6, einfach: 0.9, wohlhabend: 1.4 },                  // Schicht (erfahrung-altes-spiel.json KLASSE[].beute, umgedeutet)
    kram_sorten: 12,         // Platzhalter [Kram 1] … [Kram 12]
    ton: [['kassette', 50, 300], ['platte', 30, 1000], ['cd', 20, 800]],    // Sorte, Gewicht, Wert in Pfennig (A, geschätzt)
    ton_nr: 40,              // Platzhalter [Tonträger 1] … [Tonträger 40] (Sammlung)
    geld_von: 2, geld_bis: 10,                                             // Kleingeld in ganzen Mark (A)
    ankauf_teil: 3, ankauf_rund: 10,                                       // ein Drittel des Werts, abgerundet auf 10 Pf (taz 2012: „fürs Dreifache“)
    ereignis_s: 60
  };

  // fester Zufall ohne fremde Datei: FNV-1a über die Teile, danach gemischt (gleiche Teile → gleiche Zahl in [0, 1)) – wie kleinkram.js, eigener Strang „fu-…“
  function wurf(...teile) {
    let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; }
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296;
  }
  const waehle = (x, gew) => { const s = gew.reduce((a, b) => a + b, 0); let r = x * s; for (let i = 0; i < gew.length; i++) { if (r < gew[i]) return i; r -= gew[i]; } return gew.length - 1; };
  const zahl = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; };
  // ein Stück Kram: Wert nach Schicht des Orts, in ganzen Mark, mindestens 1 DM
  function kram(saat, tag, ding, i, R) {
    const x = wurf(saat, 'fu-wert', tag, ding.id, i), f = R.faktor[ding.s] ?? R.faktor.einfach;
    const dm = Math.max(1, Math.round((R.kram_von + R.kram_spanne * Math.pow(x, R.kram_hoch)) * f));
    return { art: 'kram', sorte: 1 + Math.floor(wurf(saat, 'fu-sorte', tag, ding.id, i) * R.kram_sorten), wert_pf: dm * 100 };
  }
  function tontraeger(saat, tag, ding, R) {
    const T = R.ton[waehle(wurf(saat, 'fu-tonart', tag, ding.id), R.ton.map(t => t[1]))];
    return { art: 'tontraeger', sorte: T[0], wert_pf: T[2], nr: 1 + Math.floor(wurf(saat, 'fu-nr', tag, ding.id) * R.ton_nr) };
  }
  // was in einem Ding an einem Tag steckt (für Sperrmüll: an seinem Starttag): { stuecke: [...], pf }
  function inhalt(saat, tag, ding, R = REGELN) {
    const I = { stuecke: [], pf: 0 };
    if (ding.art === 'sperrmuell') {
      const n = 1 + waehle(wurf(saat, 'fu-n', tag, ding.id), R.sperr_n);
      for (let i = 0; i < n; i++) I.stuecke.push(kram(saat, tag, ding, i, R));
      if (wurf(saat, 'fu-ton', tag, ding.id) < (ding.mix ? R.sperr_ton_mix : R.sperr_ton)) I.stuecke.push(tontraeger(saat, tag, ding, R));
      return I;
    }
    const P = ding.art === 'container' ? R.container : R.tonne, pt = ding.mix ? P.ton_mix : P.ton, x = wurf(saat, 'fu-was', tag, ding.id);
    if (x < P.kram) I.stuecke.push(kram(saat, tag, ding, 0, R));
    else if (x < P.kram + pt) I.stuecke.push(tontraeger(saat, tag, ding, R));
    else if (x < P.kram + pt + P.geld) I.pf = 100 * (R.geld_von + Math.floor(wurf(saat, 'fu-geld', tag, ding.id) * (R.geld_bis - R.geld_von + 1)));
    return I;
  }
  // vor welchen Häusern an diesem Tag neuer Sperrmüll steht (Kennungen der Häuser)
  function sperrmuell(saat, tag, tonnen, R = REGELN) { const H = []; for (const t of tonnen) if (wurf(saat, 'fu-sperr', tag, t.haus) < R.sperr_p) H.push(t.haus); return H; }
  function ankauf_pf(wert_pf, R = REGELN) { return Math.floor(wert_pf / R.ankauf_teil / R.ankauf_rund) * R.ankauf_rund; }

  class Fund {
    // o: wirtschaft, geld, daten (art/karte3/fund-daten.json), laeden (art/karte3/wirtschaft.json – Türen), betriebe (optional: Stand), gewahrsam () → ja/nein,
    //    unterwegs () → ja/nein (Auto, Bus, Bahn, Taxi), saat, regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.saat = o.saat ?? 1;
      const D = o.daten || {};
      this.tonnen = (D.tonnen || []).map(t => ({ id: t.id, art: 'tonne', haus: t.haus, s: t.s, mix: t.mix, x: t.x, y: t.y }));
      this.container = (D.container || []).map(c => ({ id: c.id, art: 'container', laden: c.laden, s: c.s, mix: c.mix, x: c.x, y: c.y }));
      this.tuer_haus = new Map(this.tonnen.map(t => [t.haus, t]));
      this.tuer = new Map(((o.laeden && o.laeden.laeden) || []).map(l => [l.id, l.tuer || null]));
      this.welt = null; this.tag = null; this.sperr = [];
      // angefangene Dinge: Kennung → { tag (Tag des Inhalts), rest: [Stücke], pf } – leer, wenn rest leer und pf 0
      this.offen = new Map();
      this.tasche = []; this.sammlung = new Set(); this.zuletzt = null; this.nr = 0;
      this.z = { gewuehlt: 0, nichts: 0, stuecke: 0, tontraeger: 0, geld_pf: 0, gekuerzt_pf: 0, verkauft: 0, verkauf_pf: 0, ereignisse: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    _heute() { return Math.floor(this.jetzt() / TAG); }
    // Sperrmüll des Tags: Start heute und gestern (sperr_tage = 2); angefangene Dinge, die nicht mehr gelten, fallen weg
    _tag_nach(tag) {
      if (this.tag === tag) return; this.tag = tag; this.sperr = [];
      for (let d = tag - this.R.sperr_tage + 1; d <= tag; d++) for (const h of sperrmuell(this.saat, d, this.tonnen, this.R)) { const t = this.tuer_haus.get(h); this.sperr.push({ id: 'S' + h + '_' + d, art: 'sperrmuell', haus: h, s: t.s, mix: t.mix, x: t.x, y: t.y, tag: d }); }
      const da = new Set(this.sperr.map(s => s.id));
      for (const [id, S] of this.offen) if (id[0] === 'S' ? !da.has(id) : S.tag !== tag) this.offen.delete(id);
    }
    dinge() { this._tag_nach(this._heute()); return this.tonnen.concat(this.container, this.sperr); }
    _leer(d) { const S = this.offen.get(d.id); return !!S && !S.rest.length && !S.pf; }
    _zustand_von(d) {
      let S = this.offen.get(d.id); if (S) return S;
      const tag = d.art === 'sperrmuell' ? d.tag : this.tag, I = inhalt(this.saat, tag, d, this.R);
      S = { tag: this.tag, rest: I.stuecke, pf: I.pf }; this.offen.set(d.id, S); return S;
    }
    // die Dinge in Reichweite: Sperrmüll zuerst, dann das nächste
    _nahe() {
      const p = this._sp(); if (!p) return [];
      const L = this.dinge().map(d => [d, Math.hypot(d.x - p.x, d.y - p.y)]).filter(([, a]) => a <= this.R.wuehl_m);
      L.sort((a, b) => (a[0].art === 'sperrmuell' ? 0 : 1) - (b[0].art === 'sperrmuell' ? 0 : 1) || a[1] - b[1]);
      return L.map(x => x[0]);
    }
    wuehle(id) {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      let L = this._nahe(); if (id != null) L = L.filter(d => d.id === id);
      if (!L.length) return this._nein('nichts_hier');
      const d = L.find(x => !this._leer(x)); if (!d) return this._nein('leer');
      const S = this._zustand_von(d);
      // mit voller Tasche bleibt ein Stück im Ding (es ist danach nicht leer); was nichts hat oder nur Kleingeld, wird trotzdem durchwühlt
      if (!S.pf && S.rest.length && this.tasche.length >= this.R.tasche_max) return this._nein('tasche_voll');
      let pf = 0;
      if (S.pf) {
        const P = this.g.stand(this.w.pool.id), da = Math.min(S.pf, P ? P.s : 0);
        if (da > 0 && this.g.buche(this.w.pool.id, 'sp:bar', da, 'fund_geld', { wie: 'nur_sauber' })) pf = da;
        this.z.gekuerzt_pf += S.pf - pf; this.z.geld_pf += pf; S.pf = 0;
      }
      const raus = [];
      while (S.rest.length && this.tasche.length < this.R.tasche_max) { const s = S.rest.shift(); raus.push(s); this.tasche.push(s); this.z.stuecke++; if (s.art === 'tontraeger') { this.z.tontraeger++; this.sammlung.add(s.nr); } }
      this.z.gewuehlt++; if (!raus.length && !pf) this.z.nichts++;
      this.zuletzt = { nr: ++this.nr, ding: d.id, art: d.art, stuecke: raus.slice(), pf, t: this.jetzt() };
      this.z.ereignisse++;
      this.welt.ereignisse.melde('fund_wuehlen', { x: d.x, y: d.y, reichweite: 0, dauer: this.R.ereignis_s, von: 'fund', daten: { ding: d.id, n: raus.length, pf } });
      return { ok: true, ding: d.id, stuecke: raus, pf };
    }
    // ---------- Verkaufen beim Trödler ----------
    _abstand(L) { const p = this._sp(); if (!p) return Infinity; const t = this.tuer.get(L.id); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), t ? Math.hypot(t[0] - p.x, t[1] - p.y) : Infinity); }
    _zu(L) { const s = this.b && this.b.S.get(L.id); if (s && s.stand !== 'offen') return true; const t = this.jetzt(), tag = Math.floor(t / TAG); return !this.w.offen(L, tag, (t - tag * TAG) / 60); }
    // was: 'alles' (Kram und Tonträger) oder 'kram' (Tonträger bleiben in der Tasche)
    verkaufe(id, was = 'alles') {
      const L = this.w.laeden.get(id); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (L.art !== this.R.troedel_art) return this._nein('kein_troedel');
      const liste = this.tasche.filter(s => was === 'kram' ? s.art === 'kram' : true);
      if (!liste.length) return this._nein('nichts_zu_verkaufen');
      if (this._zu(L)) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      const pid = this.w.pool.id; let n = 0, summe = 0;
      for (const s of liste) {
        const b = ankauf_pf(s.wert_pf, this.R), P = this.g.stand(pid);
        if (!P || P.s < b) break;
        if (b > 0) {
          if (!this.g.buche(pid, L.kasse, b, 'troedel_ausgleich', { wie: 'nur_sauber' })) break;
          if (!this.g.buche(L.kasse, 'sp:bar', b, 'troedel_ankauf', { wie: 'nur_sauber' })) { this.g.buche(L.kasse, pid, b, 'troedel_ausgleich', { wie: 'nur_sauber' }); break; }
        }
        this.tasche.splice(this.tasche.indexOf(s), 1); n++; summe += b;
      }
      if (!n) return this._nein('kein_geld');
      this.z.verkauft += n; this.z.verkauf_pf += summe;
      return { ok: true, laden: id, n, pf: summe };
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) { this.welt = welt; this._tag_nach(Math.floor(welt.uhr.t / TAG)); }
    // ---------- Prüfsumme und Selbstprüfung ----------
    pruefe() {
      let nr = 0; for (const n of this.sammlung) if (!Number.isInteger(n) || n < 1 || n > this.R.ton_nr) nr++;
      let rest = 0; for (const S of this.offen.values()) if (S.pf < 0) rest++;
      return { tasche: this.tasche.length > this.R.tasche_max ? 1 : 0, sammlung: nr, rest };
    }
    zustand() {
      const z = Object.values(this.z);
      z.push(this.tag === null ? -1 : this.tag, this.tasche.length, this.sammlung.size, this.offen.size);
      for (const s of this.tasche) z.push(s.art === 'kram' ? 1 : 2, s.wert_pf, s.nr || 0);
      for (const n of [...this.sammlung].sort((a, b) => a - b)) z.push(n);
      for (const id of [...this.offen.keys()].sort()) { const S = this.offen.get(id); z.push(zahl(id), S.tag, S.rest.length, S.pf); }
      return z;
    }
  }

  // Probelauf für die Prüfung „Gleichlauf“: 14 Spieltage – vormittags die 30 Tonnen nächst dem ersten Trödler und der Sperrmüll in 300 m, um 17 Uhr verkaufen (sonntags nicht).
  // M: { K3, G3, W3, B3 }, D: { daten (wirtschaft.json), tabellen, orte, fund (fund-daten.json) }
  function probelauf(M, D) {
    const W = new M.K3.Welt({ saat: 1, uhr: { start: 0, tempo: 1800 } }), g = new M.G3.Geld({ orte: D.orte }), w = new M.W3.Wirtschaft({ daten: JSON.parse(JSON.stringify(D.daten)), tabellen: D.tabellen, geld: g });
    W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
    const b = new M.B3.Betriebe({ wirtschaft: w, geld: g, tabellen: D.tabellen, daten: D.daten }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
    const k = new Fund({ wirtschaft: w, geld: g, betriebe: b, daten: D.fund, laeden: D.daten, saat: 1 }); W.melde_an('fund', 'folgen', k); k.verbinde(W);
    const tr = D.daten.laeden.filter(l => l.art === 'troedel').sort((a, c) => (a.id < c.id ? -1 : 1))[0], ort = tr.tuer || [tr.x, tr.y];
    const nah = k.tonnen.slice().sort((a, c) => Math.hypot(a.x - ort[0], a.y - ort[1]) - Math.hypot(c.x - ort[0], c.y - ort[1])).slice(0, 30);
    const an = p => { W.spieler = { x: p[0], y: p[1], blick: 0 }; }, bis = z => { if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
    let fehler = 0;
    for (let d = 0; d < 14; d++) {
      bis(d * TAG + 10 * 3600);
      for (const x of k.dinge().filter(x => x.art === 'sperrmuell' && Math.hypot(x.x - ort[0], x.y - ort[1]) < 300).concat(nah)) { an([x.x, x.y]); k.wuehle(x.id); }
      bis(d * TAG + 17 * 3600); if (d % 7 !== 6) { an([ort[0], ort[1]]); k.verkaufe(tr.id); }
      bis((d + 1) * TAG);
      if (Object.values(g.pruefe()).some(x => x) || Object.values(w.pruefe()).some(x => x) || Object.values(k.pruefe()).some(x => x)) fehler++;
    }
    return { summe: W.pruefsumme(), stuecke: k.z.stuecke, verkauf_pf: k.z.verkauf_pf, geld_pf: k.z.geld_pf, fehler };
  }

  const FU = { Fund, REGELN, inhalt, sperrmuell, ankauf_pf, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = FU; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Fund3: FU });
})(typeof window !== 'undefined' ? window : globalThis);
