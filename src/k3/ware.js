// THE BLOCK – Ware und Ticken (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A6a; Bauzettel docs/plan/bauzettel-ware-ab.md).
// Fassung 1 (Lauf 6, 28.11.2026, Auftrag 2026-11-28-1753-ausbau-a), geschrieben nach der Prüfung test/k3-ware.cjs (Ausgangswert art/karte3/ware-ausgangswert.txt, F73).
// Beim Hehler (Hinterzimmer bestimmter Läden) Ware kaufen – das Geld verlässt die Stadt (Großhandel) –, sie in der Tasche tragen und an Läufer auf der Straße verkaufen („ticken“):
// ein Läufer bis 3 m, einmal je Spieltag gefragt, lehnt nach seiner Schicht ab oder nimmt 1–3 Stück zum Straßenpreis; er zahlt aus dem Topf seines Haushalts, beim Spieler kommt es
// schwarz an, im selben Augenblick (Lehre LA6). Jeder Verkauf meldet „ticken“ (Leute I: Zeugen, Polizei: Verbrechen) und gibt Ruf (höchstens 3 am Spieltag). Festnahme: Tasche leer
// (Zähler der Polizei II, nicht ihr Zustand – Lehre LA7). Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md).
// Sorten nur als Platzhalter; die Spannen stammen aus daten/preise.json „ware“. Kein Code aus alt/. Läuft ohne Bild in Node und im Browser; fester Spielschritt;
// eigener fester Zufall aus Saat, Spieltag und Läufer (keine Abhängigkeit über Pfade, F68); Geld nur über geld.js.
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    // Straßenpreis je Stück in DM (daten/preise.json „ware“, in der Reihenfolge der Datei); Namen: Platzhalter
    sorten: { w1: { name: '[Ware 1]', dm: [100, 150] }, w2: { name: '[Ware 2]', dm: [8, 15] }, w3: { name: '[Ware 3]', dm: [6, 10] }, w4: { name: '[Ware 4]', dm: [15, 30] },
      w5: { name: '[Ware 5]', dm: [12, 25] }, w6: { name: '[Ware 6]', dm: [7, 15] }, w7: { name: '[Ware 7]', dm: [90, 150] }, w8: { name: '[Ware 8]', dm: [90, 150] }, w9: { name: '[Ware 9]', dm: [120, 200] } },
    hehler_arten: ['pfandhaus', 'spielhalle', 'wettbuero', 'hafenkneipe'],   // Hinterzimmer (A)
    einkauf: 0.5,            // beim Hehler: halbe Mitte der Spanne je Stück (A)
    nah_m: 8,                // an Tür oder Mitte des Ladens (wie Betriebe, Arbeit)
    kunde_m: 3,              // so nah steht der Läufer (wie npc2.js kontakt_m)
    tasche_max: 30,          // Stück, alle Sorten zusammen (A)
    nein: { arm: 0.15, einfach: 0.25, wohlhabend: 0.40 },     // Ablehnung je Schicht (erfahrung-altes-spiel.json KLASSE.nein auf 3 Schichten)
    faktor: { arm: 0.7, einfach: 1.0, wohlhabend: 1.5 },      // Preis je Schicht (KLASSE.ware auf 3 Schichten)
    menge_max: 3,            // 1 bis 3 Stück (erfahrungen.md 10)
    ruf_tag_max: 3,          // Ruf aus Ticken höchstens so viel am Spieltag (A, wie Raub)
    ereignis_m: 10, ereignis_s: 60   // Ereignis „ticken“ am Kunden (A)
  };
  // fester Zufall ohne fremde Datei: FNV-1a über die Teile, danach gemischt (gleiche Teile → gleiche Zahl in [0, 1)) – wie kleinkram.js
  function wurf(...teile) {
    let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; }
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296;
  }
  // auf 50 Pfennig, mindestens 50 Pfennig
  const r50 = p => Math.max(50, Math.round(p / 50) * 50);
  const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  class Ware {
    // o: wirtschaft (laeden, offen), geld, betriebe (optional: Stand, pleite), aufstieg (optional: gib('ticken')), daten (art/karte3/wirtschaft.json – Türen),
    //    laeufer (x, y, r) → [{ nr, x, y, … }] im Umkreis, kunde (q) → { topf, schicht } (Haushalt des Läufers), festnahmen () → Zähler der Polizei II,
    //    gewahrsam () → ja/nein, unterwegs () → ja/nein (Auto, Bus, Bahn, Taxi), saat, regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.au = o.aufstieg || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.laeufer = o.laeufer || (() => []); this.kunde = o.kunde || (() => null); this.festnahmen = o.festnahmen || (() => 0);
      this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.saat = o.saat ?? 1;
      this.tuer = new Map(((o.daten && o.daten.laeden) || []).map(l => [l.id, l.tuer || null]));
      this.tasche = {}; for (const k of Object.keys(this.R.sorten)) this.tasche[k] = 0;
      this.welt = null; this.fest0 = null;
      this.gefragt = new Map();    // Läufer → Spieltag, an dem er zuletzt gefragt wurde
      this.ruf_tag = -1; this.ruf_heute = 0;
      this.zuletzt = null; this.nr = 0;
      this.z = { gekauft: 0, einkauf_pf: 0, verkauft: 0, stueck: 0, verkauf_pf: 0, gefragt: 0, abgelehnt: 0, kein_geld: 0, beschlagnahmt: 0, festnahmen: 0, ruf: 0, ereignisse: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    // ---------- Hilfen ----------
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _tag() { return Math.floor(this.jetzt() / TAG); }
    _nein(grund) { return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    _abstand(L) { const p = this._sp(); if (!p) return Infinity; const t = this.tuer.get(L.id); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), t ? Math.hypot(t[0] - p.x, t[1] - p.y) : Infinity); }
    _zu(L) { const s = this.b && this.b.S.get(L.id); if (s && s.stand !== 'offen') return true; const t = this.jetzt(), tag = Math.floor(t / TAG); return !this.w.offen(L, tag, (t - tag * TAG) / 60); }
    in_tasche() { let n = 0; for (const k in this.tasche) n += this.tasche[k]; return n; }
    sorte(id) { return hat(this.R.sorten, id) ? this.R.sorten[id] : null; }
    einkaufspreis(id) { const S = this.sorte(id); return S ? r50(this.R.einkauf * (S.dm[0] + S.dm[1]) / 2 * 100) : null; }
    // die Orte der Hehler: alle Läden der Arten aus REGELN (Ort: Tür, sonst Mitte)
    hehler() { const H = []; for (const L of this.w.laeden.values()) if (this.R.hehler_arten.includes(L.art)) { const t = this.tuer.get(L.id); H.push({ id: L.id, art: L.art, x: t ? t[0] : L.x, y: t ? t[1] : L.y }); } return H; }
    // der Hehler, an dem der Spieler gerade steht (für die Anzeige), sonst null
    hehler_hier() { for (const h of this.hehler()) { const L = this.w.laeden.get(h.id); if (this._abstand(L) <= this.R.nah_m) return Object.assign({ offen: !this._zu(L) }, h); } return null; }
    // ---------- beim Hehler kaufen ----------
    kaufe(id, sorte, n) {
      const L = this.w.laeden.get(id); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!this.R.hehler_arten.includes(L.art)) return this._nein('kein_hehler');
      if (!this.sorte(sorte)) return this._nein('unbekannt');
      if (!Number.isInteger(n) || n < 1) return this._nein('nicht_moeglich');
      if (this._zu(L)) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      if (this.in_tasche() + n > this.R.tasche_max) return this._nein('tasche_voll');
      const b = n * this.einkaufspreis(sorte);
      // alles oder nichts; das Geld verlässt die Stadt (Großhandel), Schwarzgeld zuerst – keine Kasse bekommt etwas
      if (!this.g.vernichte('sp:bar', b, 'auswaerts', { wie: 'schwarz_zuerst' })) return this._nein('kein_geld');
      this.tasche[sorte] += n; this.z.gekauft += n; this.z.einkauf_pf += b;
      return { ok: true, laden: id, sorte, n, pf: b };
    }
    // ---------- ticken ----------
    ticke(nr, sorte) {
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!this.sorte(sorte)) return this._nein('unbekannt');
      if (!(this.tasche[sorte] > 0)) return this._nein('keine_ware');
      const p = this._sp(); if (!p) return this._nein('nicht_moeglich');
      const q = (this.laeufer(p.x, p.y, this.R.kunde_m) || []).find(x => x.nr === nr && Math.hypot(x.x - p.x, x.y - p.y) <= this.R.kunde_m);
      if (!q) return this._nein('zu_weit');
      const tag = this._tag(); if (this.gefragt.get(nr) === tag) return this._nein('schon_gefragt');
      this.gefragt.set(nr, tag); this.z.gefragt++;
      if (this.gefragt.size > 5000) for (const [k, v] of this.gefragt) if (v < tag) this.gefragt.delete(k);
      const K = this.kunde(q) || {}, sch = hat(this.R.nein, K.schicht) ? K.schicht : 'einfach';
      if (wurf(this.saat, 'ware-nein', tag, nr) < this.R.nein[sch]) { this.z.abgelehnt++; return this._nein('lehnt_ab'); }
      const S = this.sorte(sorte), u = wurf(this.saat, 'ware-preis', tag, nr);
      const je = r50((S.dm[0] + (S.dm[1] - S.dm[0]) * u) * this.R.faktor[sch] * 100);
      const will = 1 + Math.floor(wurf(this.saat, 'ware-menge', tag, nr) * this.R.menge_max);
      const T = K.topf ? this.g.stand(K.topf) : null, da = T ? T.s + T.w : 0;
      const n = Math.min(will, this.tasche[sorte], Math.floor(da / je));
      if (n <= 0) { this.z.kein_geld++; return this._nein('kein_geld'); }
      const b = n * je;
      if (!this.g.buche_schwarz(K.topf, 'sp:bar', b, 'ticken')) { this.z.kein_geld++; return this._nein('kein_geld'); }
      this.tasche[sorte] -= n; this.z.verkauft++; this.z.stueck += n; this.z.verkauf_pf += b;
      // Ruf: höchstens ruf_tag_max am Spieltag
      if (this.ruf_tag !== tag) { this.ruf_tag = tag; this.ruf_heute = 0; }
      if (this.au && this.ruf_heute < this.R.ruf_tag_max) { const r = this.au.gib('ticken', { kunde: nr }); if (r && r.ok) { this.ruf_heute++; this.z.ruf++; } }
      this.z.ereignisse++;
      this.welt.ereignisse.melde('ticken', { x: q.x, y: q.y, reichweite: this.R.ereignis_m, dauer: this.R.ereignis_s, von: 'spieler', daten: { opfer: nr, sorte, n } });
      this.zuletzt = { nr: ++this.nr, kunde: nr, sorte, n, je_pf: je, pf: b, schicht: sch, t: this.jetzt() };
      return { ok: true, kunde: nr, sorte, n, je_pf: je, pf: b };
    }
    // ---------- fester Schritt: Festnahme am Zähler der Polizei II ----------
    schritt(dt, welt) {
      this.welt = welt; const f = this.festnahmen() || 0;
      if (this.fest0 === null) { this.fest0 = f; return; }
      if (f !== this.fest0) {
        this.fest0 = f; this.z.festnahmen++; const n = this.in_tasche();
        if (n > 0) { for (const k in this.tasche) this.tasche[k] = 0; this.z.beschlagnahmt += n; this.zuletzt = { nr: ++this.nr, beschlagnahmt: n, t: this.jetzt() }; }
      }
    }
    // ---------- Prüfsumme und Selbstprüfung ----------
    pruefe() {
      let neg = 0; for (const k in this.tasche) if (!(this.tasche[k] >= 0) || !Number.isInteger(this.tasche[k])) neg++;
      return { tasche: neg, tasche_ueber: this.in_tasche() > this.R.tasche_max ? 1 : 0, ruf_ueber: this.ruf_heute > this.R.ruf_tag_max ? 1 : 0 };
    }
    zustand() {
      const z = Object.values(this.z);
      for (const k of Object.keys(this.R.sorten)) z.push(this.tasche[k] || 0);
      z.push(this.fest0 === null ? -1 : this.fest0, this.ruf_tag, this.ruf_heute, this.gefragt.size);
      for (const [nr, tag] of this.gefragt) z.push(nr, tag);
      return z;
    }
  }

  const WA = { Ware, REGELN, wurf };
  if (typeof module !== 'undefined' && module.exports) module.exports = WA; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Ware3: WA });
})(typeof window !== 'undefined' ? window : globalThis);
