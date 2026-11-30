// THE BLOCK – Kurier vom Kiosk (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A7a, Lauf 18, 30.11.2026, Auftrag 2026-11-30-0108-ausbau-a; Bauzettel docs/plan/bauzettel-kurier-ab.md).
// Fassung 1, geschrieben nach der Prüfung test/k3-kurier.cjs (F73; Ausgangswert art/karte3/kurier-ausgangswert.txt).
// Fassung 2 (Lauf 19, 30.11.2026, Auftrag 2026-11-30-0558-ausbau-a): beginnt während der Runde eine andere Tätigkeit, endet die Runde (E4); Prüfsumme kennt die verbrauchten Runden je Kiosk;
// Haustüren an einer Stelle (tueren_aus; LA18). Ausgangswert der neuen Fälle am Kern Fassung 1: art/karte3/kurier-lauf19-ausgangswert.txt (5 von 7).
// Am Kiosk eine Runde annehmen: 6 Päckchen an 6 Haustüren von Wohnhäusern bis 400 m, der Reihe nach, jedes mit Frist (Weg × 1,32 ÷ 4,25 m/s + 24 echte Sekunden, wie der Kurier
// der Telefon-Aufträge). Übergabe zu Fuß bis 2 m an der Tür oder im eigenen Auto bis 8 m und langsamer als 1 m/s. Lohn je Päckchen 12 DM, jedes weitere geschaffte 2 DM mehr
// (daten/preise.json „kurier“), sauber, im Augenblick der Übergabe aus dem Topf der Bewohner über die Kasse des Kiosks (wie der Lohn in arbeit.js – kein Zwischenstand, LA6).
// Die Runde endet: alle übergeben, Frist verpasst, aufgegeben, Gewahrsam, Festnahme (am Zähler, LA7), Kiosk pleite. Höchstens 3 Runden je Kiosk und Spieltag.
// Regeln und Zahlen: entschieden nach Vorschlag, 30.11., kippbar (docs/plan/wahlen-a.md E3). Alles Sichtbare ist Platzhalter. Kein Code aus alt/.
// Läuft ohne Bild in Node und im Browser; fester Spielschritt; Geld nur über geld.js; eigener fester Zufall aus Saat, Kiosk, Spieltag und Runde.
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    n: 6,                    // Päckchen je Runde (erfahrungen.md 12)
    je_pf: 1200, mehr_pf: 200,   // 12 DM, jedes weitere geschaffte 2 DM mehr (daten/preise.json „kurier“)
    art: 'kiosk',            // Arbeitgeber (erfahrungen.md 12 „Kurier vom Kiosk“)
    nah_m: 8,                // so nah an Tür oder Mitte des Kiosks: annehmen (wie Arbeit und Kleinkram)
    ziel_m: 400, abstand_m: 30,  // Ziele bis 400 m vom Kiosk, je zwei mindestens 30 m auseinander (A)
    tuer_m: 2,               // Übergabe zu Fuß so nah an der Haustür (telefon.js kurier_m)
    auto_m: 8, steht_v: 1,   // im eigenen Auto so nah und langsamer (telefon.js fahrgast_m, steht_v)
    umweg: 1.32, tempo_ms: 4.25, plus_s: 24,   // Frist in echten Sekunden: Weg × Umweg ÷ Tempo + 24 (telefon.js Kurier Stufe 1, Langlauf-Umweg)
    runden_tag: 3,           // je Kiosk und Spieltag (A)
    gesucht_ab: 1,           // ab dieser Fahndungsstufe beginnt keine Runde (wie Arbeit)
    ereignis_m: 12, ereignis_s: 60   // Ereignis job_kurier an der Tür (npc.js: sehen 12 m)
  };
  // fester Zufall ohne fremde Datei: FNV-1a über die Teile, danach gemischt – wie telefon.js, eigener Strang „ku-…“
  function wurf(...teile) {
    let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; }
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296;
  }
  const lohn_pf = (i, R = REGELN) => R.je_pf + i * R.mehr_pf;
  // Haustüren der Wohnhäuser als Liste [[haus, x, y], …] aus den Daten (Haus mit Bewohnern und Gehwegtür); die einzige Stelle dieser Regel (welt3.py rechnet dasselbe in Python, k3-kurier-gesamt GK1 vergleicht)
  const tueren_aus = (haeuser, gehwege) => { const T = (gehwege && gehwege.tueren) || {}, P = (gehwege && gehwege.punkte) || [], r = []; for (const h of haeuser || []) if (h.b > 0 && T[h.id] !== undefined && P[T[h.id]]) r.push([h.id, P[T[h.id]][0], P[T[h.id]][1]]); return r; };
  const frist_s = (von, nach, R = REGELN) => Math.hypot(nach.x - von.x, nach.y - von.y) * R.umweg / R.tempo_ms + R.plus_s;

  class Kurier {
    // o: wirtschaft, geld, betriebe (optional), laeden (Daten der Läden), haeuser (Daten der Häuser) und gehwege (tueren, punkte) – oder fertig tueren [[haus, x, y], …] (Probe, D.k3ku), saat,
    //    fahndung () → Stufe, gewahrsam () → ja/nein, unterwegs () → Fahrgast, drin () → drinnen, auto () → { id, v } oder null, beschaeftigt () → Grund oder null,
    //    festnahmen () → Zähler (Polizei II), regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.R = Object.assign({}, REGELN, o.regeln || {}); this.saat = o.saat ?? 1;
      this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.drin = o.drin || (() => false);
      this.auto = o.auto || (() => null); this.beschaeftigt = o.beschaeftigt || (() => null); this.festnahmen = o.festnahmen || (() => 0);
      // Haustüren der Wohnhäuser (Haus mit Bewohnern und Gehwegtür), nach Kennung
      this.tueren = (o.tueren || tueren_aus(o.haeuser, o.gehwege)).map(([haus, x, y]) => ({ haus, x, y })).sort((a, b) => (a.haus < b.haus ? -1 : a.haus > b.haus ? 1 : 0));
      this.kioske = new Map(); for (const l of (o.laeden || [])) if (l.art === this.R.art) this.kioske.set(l.id, { id: l.id, x: l.x, y: l.y, tx: l.tuer ? l.tuer[0] : l.x, ty: l.tuer ? l.tuer[1] : l.y });
      this.runde = null; this.zuletzt = null; this.nr = 0; this.heute = new Map();   // „Kiosk|Tag“ → Runden
      this.z = { runden: 0, abgewiesen: 0, uebergeben: 0, lohn_pf: 0, gekuerzt_pf: 0, zu_spaet: 0, aufgegeben: 0, fertig: 0, abgebrochen: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    _spieler() { return this.welt && this.welt.spieler; }
    _ab(x, y) { const p = this._spieler(); return p ? Math.hypot(x - p.x, y - p.y) : Infinity; }
    _zu(id) { const s = this.b && this.b.S && this.b.S.get(id); if (s && s.stand !== 'offen') return true; const L = this.w.laeden.get(id), t = this.jetzt(), tag = Math.floor(t / TAG); return !L || !this.w.offen(L, tag, (t - tag * TAG) / 60); }
    // die 6 Ziele eines Kiosks für Tag und Runde: Haustüren bis ziel_m, je zwei mindestens abstand_m auseinander; gezogen nach festem Zufall
    ziele(id, tag, k) {
      const K = this.kioske.get(id); if (!K) return [];
      const L = this.tueren.filter(d => Math.hypot(d.x - K.tx, d.y - K.ty) <= this.R.ziel_m).map(d => [wurf(this.saat, 'ku-z', id, tag, k, d.haus), d]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const Z = []; for (const d of L) { if (Z.every(z => Math.hypot(z.x - d.x, z.y - d.y) >= this.R.abstand_m)) Z.push({ haus: d.haus, x: d.x, y: d.y }); if (Z.length === this.R.n) break; }
      return Z.length === this.R.n ? Z : [];
    }
    _vor(id) {
      const K = this.kioske.get(id);
      if (!K) return this.w.laeden.has(id) ? this._nein('kein_kiosk') : this._nein('nicht_moeglich');
      if (Math.min(this._ab(K.tx, K.ty), this._ab(K.x, K.y)) > this.R.nah_m) return this._nein('zu_weit');
      if (this._zu(id)) return this._nein('zu');
      return K;
    }
    // Auskunft am Kiosk (bucht nichts): die Ziele der nächsten Runde und der Lohn je Päckchen
    angebot(id) {
      const K = this._vor(id); if (!K.id) return K;
      const tag = Math.floor(this.jetzt() / TAG), k = this.heute.get(id + '|' + tag) || 0; if (k >= this.R.runden_tag) return this._nein('genug_heute');
      const Z = this.ziele(id, tag, k); if (!Z.length) return this._nein('keine_ziele');
      return { ok: true, kiosk: id, ziele: Z, lohn_pf: Z.map((_, i) => lohn_pf(i, this.R)) };
    }
    annehmen(id) {
      if (this.runde) return this._nein('laeuft');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (this.drin()) return this._nein('drinnen');
      const b = this.beschaeftigt(); if (b) return this._nein(b);
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      const A = this.angebot(id); if (!A.ok) return A;
      const t = this.jetzt(), tag = Math.floor(t / TAG), K = this.kioske.get(id), tempo = this.welt ? this.welt.uhr.tempo : 1;
      this.heute.set(id + '|' + tag, (this.heute.get(id + '|' + tag) || 0) + 1);
      this.runde = { nr: ++this.nr, kiosk: id, tag, ziele: A.ziele, i: 0, geschafft: 0, lohn_pf: 0, seit: t, tempo, bis_t: t + frist_s({ x: K.tx, y: K.ty }, A.ziele[0], this.R) * tempo, festn0: this.festnahmen() };
      this.z.runden++;
      return { ok: true, kiosk: id, nr: this.runde.nr, ziele: A.ziele, bis_t: this.runde.bis_t };
    }
    aufgeben() { if (!this.runde) return this._nein('keine_runde'); this._ende('aufgegeben'); this.z.aufgegeben++; return { ok: true }; }
    _ende(wie) { const X = this.runde; this.runde = null; if (wie !== 'aufgegeben' && wie !== 'fertig') this.z.abgebrochen++; this.zuletzt = { nr: X.nr, ende: wie, kiosk: X.kiosk, geschafft: X.geschafft, lohn_pf: X.lohn_pf, t: this.jetzt() }; }
    // Lohn: Topf der Bewohner → Kasse des Kiosks → Bargeld, nur sauber, im selben Augenblick; fehlt sauberes Geld im Topf, wird gekürzt
    _zahle(X, soll) {
      const L = this.w.laeden.get(X.kiosk), pid = this.w.pool.id, P = this.g.stand(pid), b = Math.min(soll, P ? P.s : 0); let g = 0;
      if (L && b > 0 && this.g.buche(pid, L.kasse, b, 'lohn_ausgleich', { wie: 'nur_sauber' })) { if (this.g.buche(L.kasse, 'sp:bar', b, 'kurier', { wie: 'nur_sauber' })) g = b; else this.g.buche(L.kasse, pid, b, 'lohn_ausgleich', { wie: 'nur_sauber' }); }
      this.z.lohn_pf += g; this.z.gekuerzt_pf += soll - g; return g;
    }
    schritt(dt, welt) {
      this.welt = welt; const X = this.runde; if (!X) return;
      // Gewahrsam und Festnahme (am Zähler: auch eine Festnahme, deren Gewahrsam schon vorbei ist – LA7), Pleite des Kiosks
      if (this.gewahrsam()) return this._ende('gewahrsam');
      if (this.festnahmen() !== X.festn0) return this._ende('festnahme');
      // eine Tätigkeit zur Zeit, auch umgekehrt (E4): beginnt eine Schicht, ein Tagelohn, die Musik oder ein Telefon-Auftrag, gehen die Päckchen zurück
      if (this.beschaeftigt()) return this._ende('andere_taetigkeit');
      { const s = this.b && this.b.S && this.b.S.get(X.kiosk); if ((s && s.stand !== 'offen') || !this.w.laeden.has(X.kiosk)) return this._ende('kiosk_weg'); }
      const t = this.jetzt(); if (t > X.bis_t) { this.z.zu_spaet++; return this._ende('zu_spaet'); }
      const z = X.ziele[X.i], A = this.auto(), p = this._spieler(); if (!p || !z) return;
      const d = Math.hypot(z.x - p.x, z.y - p.y), da = A ? Math.abs(A.v || 0) < this.R.steht_v && d <= this.R.auto_m : d <= this.R.tuer_m;
      if (!da || this.unterwegs() || this.drin()) return;
      const soll = lohn_pf(X.geschafft, this.R), g = this._zahle(X, soll);
      X.geschafft++; X.lohn_pf += g; X.i++; this.z.uebergeben++;
      welt.ereignisse.melde('job_kurier', { x: z.x, y: z.y, reichweite: this.R.ereignis_m, dauer: this.R.ereignis_s, von: 'kurier', daten: { nr: X.nr, i: X.i, haus: z.haus } });
      if (X.i >= X.ziele.length) { this.z.fertig++; return this._ende('fertig'); }
      X.seit = t; X.bis_t = t + frist_s(z, X.ziele[X.i], this.R) * X.tempo;
    }
    // Zähler „soll 0“: eine Runde mit mehr geschafften als Zielen, Lohn ohne Übergabe
    pruefe() { const X = this.runde; return { runde_kaputt: X && (X.i !== X.geschafft || X.i >= X.ziele.length || X.lohn_pf > X.ziele.slice(0, X.i).reduce((a, _, i) => a + lohn_pf(i, this.R), 0)) ? 1 : 0 }; }
    zustand() {
      const z = Object.values(this.z), X = this.runde; z.push(X ? 1 : 0); if (X) z.push(X.nr, +String(X.kiosk).replace(/\D/g, ''), X.tag, X.i, X.geschafft, X.lohn_pf, X.seit, X.bis_t, X.festn0);
      for (const [k, n] of [...this.heute.entries()].sort()) { const [ki, tg] = k.split('|'); z.push(+String(ki).replace(/\D/g, ''), +tg, n); } return z;
    }
  }

  const KU = { Kurier, REGELN, lohn_pf, frist_s, wurf, tueren_aus };
  if (typeof module !== 'undefined' && module.exports) module.exports = KU; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Kurier3: KU });
})(typeof window !== 'undefined' ? window : globalThis);
