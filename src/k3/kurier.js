// THE BLOCK – Kurier vom Kiosk (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A7a, Lauf 18–19, 30.11.2026, Aufträge 2026-11-30-0108-ausbau-a und 2026-11-30-0558-ausbau-a; Bauzettel docs/plan/bauzettel-kurier-ab.md).
// Fassung 1 (Lauf 18), geschrieben nach der Prüfung test/k3-kurier.cjs (F73; Ausgangswert art/karte3/kurier-ausgangswert.txt).
// Fassung 2 (Lauf 19): beginnt während der Runde eine andere Tätigkeit, endet die Runde (E4); Haustüren an einer Stelle (tueren_aus; LA18).
// Fassung 3 (Lauf 19, nach dem zweiten Prüfer, Bauzettel Abschnitt 6, Wahl E6): Ziele als Kette – jedes nächste 35–110 m vom vorigen Punkt (altes Spiel door(f,35,110)), das erste also nie an der
// Kiosktür; Frist mit dem Tempo des Einstiegs (3,5 m/s zu Fuß wie Telefon-Stufe 0, 6,0 m/s im Auto nach dem Verhältnis des alten Spiels 5,5 : 3,2), Weg × 1,32 (gemessener Median Netz/Luftlinie,
// bauzettel-telefon-ab.md Annahme 4); schnell bis +50 % (altes Spiel: deliver und der Kommentar der Preistabelle „schnell bis +50 %“); höchstens 3 Runden je Spieltag für den Spieler (nicht je Kiosk);
// die Auskunft zählt nichts (Prüfsumme hängt nicht an der Anzeige); Tagesstand im Spielstand (spielstand.js Teil „kurier“).
// Am Kiosk eine Runde annehmen: 6 Päckchen an Haustüren von Wohnhäusern, der Reihe nach, jedes mit Frist. Übergabe zu Fuß bis 2 m an der Tür oder aus einem stehenden Auto bis 8 m
// (das alte Spiel erlaubte „alles, was fährt“; 8 m ist der Abstand Bordstein–Tür des Fahrdiensts, telefon.js fahrgast_m). Lohn je Päckchen 5 DM, jedes weitere geschaffte 1 DM mehr (seit 02.12.2026, E6; vorher 12 DM und 2 DM)
// (daten/preise.json „kurier“), sauber, im Augenblick der Übergabe aus dem Topf der Bewohner über die Kasse des Kiosks (die Empfänger zahlen die Zustellung; wie der Lohn in arbeit.js – LA6).
// Die Runde endet: alle übergeben, Frist verpasst, aufgegeben, Gewahrsam, Festnahme (am Zähler, LA7), Kiosk pleite, andere Tätigkeit.
// Regeln und Zahlen: entschieden nach Vorschlag, 30.11., kippbar (docs/plan/wahlen-a.md E3–E6). Alles Sichtbare ist Platzhalter. Kein Code aus alt/ (nur Zahlen und Logik).
// Läuft ohne Bild in Node und im Browser; fester Spielschritt; Geld nur über geld.js; eigener fester Zufall aus Saat, Kiosk, Spieltag, Runde und Päckchen.
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    n: 6,                    // Päckchen je Runde (erfahrungen.md 12)
    je_pf: 500, mehr_pf: 100,    // AUSBAU-GESAMT (Auftrag 2026-12-02-2104-kurier, Entscheidung des Projektinhabers 30.11., E6: „Etwa auf das Doppelte einer Anstellung (rund 200 DM je Stunde)“): 5 DM, jedes weitere 1 DM mehr (vorher 12 DM und 2 DM, gemessen 480 DM/h; daten/preise.json „kurier“)
    schnell: 0.5,            // schnell bis +50 % (altes Spiel: Lohn × (1 + 0,5 × Rest der Frist ÷ Frist))
    art: 'kiosk',            // Arbeitgeber (erfahrungen.md 12 „Kurier vom Kiosk“)
    nah_m: 8,                // so nah an Tür oder Mitte des Kiosks: annehmen (wie Arbeit und Kleinkram)
    schritt_min_m: 35, schritt_max_m: 110,   // jedes nächste Ziel so weit vom vorigen Punkt (Kiosktür, dann voriges Ziel; altes Spiel door(f,35,110))
    abstand_m: 30,           // je zwei Ziele der Runde mindestens so weit auseinander (A)
    tuer_m: 2,               // Übergabe zu Fuß so nah an der Haustür (telefon.js kurier_m)
    auto_m: 8, steht_v: 1,   // aus dem stehenden Auto so nah (Abstand Bordstein–Tür, telefon.js fahrgast_m, steht_v)
    umweg: 1.32, tempo_ms: 3.5, tempo_auto_ms: 6.0, plus_s: 24,   // Frist in echten Sekunden: Weg × 1,32 ÷ Tempo + 24 (Telefon-Kurier Stufe 0; im Auto 3,5 × 5,5 ÷ 3,2)
    runden_tag: 3,           // je Spieltag für den Spieler (A)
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
  const frist_s = (von, nach, R = REGELN, im_auto = false) => Math.hypot(nach.x - von.x, nach.y - von.y) * R.umweg / (im_auto ? R.tempo_auto_ms : R.tempo_ms) + R.plus_s;
  // Lohn eines Päckchens: Stufe nach den geschafften, dazu schnell bis +50 % nach dem Rest der Frist (rest, ganz in Spielsekunden), auf 10 Pfennig
  const lohn_schnell_pf = (i, rest, ganz, R = REGELN) => Math.round(lohn_pf(i, R) * (1 + R.schnell * Math.min(1, Math.max(0, ganz > 0 ? rest / ganz : 0))) / 10) * 10;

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
      // Tagesstand des Spielers: Spieltag und Zahl der Runden an diesem Tag (gespeichert im Spielstand, Teil „kurier“)
      this.runde = null; this.zuletzt = null; this.nr = 0; this.tag = -1; this.n_tag = 0;
      this.z = { runden: 0, abgewiesen: 0, uebergeben: 0, lohn_pf: 0, gekuerzt_pf: 0, zu_spaet: 0, aufgegeben: 0, fertig: 0, abgebrochen: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    _spieler() { return this.welt && this.welt.spieler; }
    _ab(x, y) { const p = this._spieler(); return p ? Math.hypot(x - p.x, y - p.y) : Infinity; }
    _zu(id) { const s = this.b && this.b.S && this.b.S.get(id); if (s && s.stand !== 'offen') return true; const L = this.w.laeden.get(id), t = this.jetzt(), tag = Math.floor(t / TAG); return !L || !this.w.offen(L, tag, (t - tag * TAG) / 60); }
    runden_heute(tag) { return tag === this.tag ? this.n_tag : 0; }
    // die 6 Ziele einer Runde als Kette: jedes nächste 35–110 m vom vorigen Punkt (zuerst die Kiosktür), mindestens 30 m von allen vorigen; gezogen nach festem Zufall
    ziele(id, tag, k) {
      const K = this.kioske.get(id); if (!K) return [];
      const Z = []; let von = { x: K.tx, y: K.ty };
      for (let i = 0; i < this.R.n; i++) {
        let best = null, bw = 2;
        for (const d of this.tueren) {
          const e = Math.hypot(d.x - von.x, d.y - von.y); if (e < this.R.schritt_min_m || e > this.R.schritt_max_m) continue;
          if (Z.some(z => z.haus === d.haus || Math.hypot(z.x - d.x, z.y - d.y) < this.R.abstand_m)) continue;
          const w = wurf(this.saat, 'ku-z', id, tag, k, i, d.haus); if (w < bw) { bw = w; best = d; }
        }
        if (!best) return [];
        Z.push({ haus: best.haus, x: best.x, y: best.y }); von = best;
      }
      return Z;
    }
    // Grund, warum es hier keine Runde gibt (zählt nichts), oder der Kiosk
    _vor(id) {
      const K = this.kioske.get(id);
      if (!K) return this.w.laeden.has(id) ? 'kein_kiosk' : 'nicht_moeglich';
      if (Math.min(this._ab(K.tx, K.ty), this._ab(K.x, K.y)) > this.R.nah_m) return 'zu_weit';
      if (this._zu(id)) return 'zu';
      return K;
    }
    // Auskunft am Kiosk (bucht nichts, zählt nichts – die Anzeige fragt sie in jedem Bild): die Ziele der nächsten Runde und der Lohn je Päckchen (ohne Zuschlag)
    angebot(id) {
      const K = this._vor(id); if (typeof K === 'string') return { ok: false, grund: K };
      const tag = Math.floor(this.jetzt() / TAG), k = this.runden_heute(tag); if (k >= this.R.runden_tag) return { ok: false, grund: 'genug_heute' };
      const Z = this.ziele(id, tag, k); if (!Z.length) return { ok: false, grund: 'keine_ziele' };
      return { ok: true, kiosk: id, ziele: Z, lohn_pf: Z.map((_, i) => lohn_pf(i, this.R)) };
    }
    annehmen(id) {
      if (this.runde) return this._nein('laeuft');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (this.drin()) return this._nein('drinnen');
      const b = this.beschaeftigt(); if (b) return this._nein(b);
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      const A = this.angebot(id); if (!A.ok) return this._nein(A.grund);
      const t = this.jetzt(), tag = Math.floor(t / TAG), K = this.kioske.get(id), tempo = this.welt ? this.welt.uhr.tempo : 1;
      this.n_tag = this.runden_heute(tag) + 1; this.tag = tag;
      const f0 = frist_s({ x: K.tx, y: K.ty }, A.ziele[0], this.R, !!this.auto());
      this.runde = { nr: ++this.nr, kiosk: id, tag, ziele: A.ziele, i: 0, geschafft: 0, lohn_pf: 0, seit: t, tempo, bis_t: t + f0 * tempo, festn0: this.festnahmen() };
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
      // eine Tätigkeit zur Zeit, auch umgekehrt (E4): beginnt eine Schicht, ein Tagelohn, die Musik, ein Telefon-Auftrag, der eigene Stand oder ein Überfall, gehen die Päckchen zurück
      if (this.beschaeftigt()) return this._ende('andere_taetigkeit');
      { const s = this.b && this.b.S && this.b.S.get(X.kiosk); if ((s && s.stand !== 'offen') || !this.w.laeden.has(X.kiosk)) return this._ende('kiosk_weg'); }
      const t = this.jetzt(); if (t > X.bis_t) { this.z.zu_spaet++; return this._ende('zu_spaet'); }
      const z = X.ziele[X.i], A = this.auto(), p = this._spieler(); if (!p || !z) return;
      const d = Math.hypot(z.x - p.x, z.y - p.y), da = A ? Math.abs(A.v || 0) < this.R.steht_v && d <= this.R.auto_m : d <= this.R.tuer_m;
      if (!da || this.unterwegs() || this.drin()) return;
      const soll = lohn_schnell_pf(X.geschafft, X.bis_t - t, X.bis_t - X.seit, this.R), g = this._zahle(X, soll);
      X.geschafft++; X.lohn_pf += g; X.i++; this.z.uebergeben++;
      welt.ereignisse.melde('job_kurier', { x: z.x, y: z.y, reichweite: this.R.ereignis_m, dauer: this.R.ereignis_s, von: 'kurier', daten: { nr: X.nr, i: X.i, haus: z.haus } });
      if (X.i >= X.ziele.length) { this.z.fertig++; return this._ende('fertig'); }
      // die Frist des nächsten Päckchens ab dieser Tür, mit dem Tempo, mit dem man jetzt unterwegs ist (zu Fuß oder im Auto)
      X.seit = t; X.bis_t = t + frist_s(z, X.ziele[X.i], this.R, !!A) * X.tempo;
    }
    // Zähler „soll 0“: eine Runde mit mehr geschafften als Zielen, Lohn über dem Höchstlohn (alle schnell), Runden über der Tagesgrenze
    pruefe() { const X = this.runde; return { runde_kaputt: X && (X.i !== X.geschafft || X.i >= X.ziele.length || X.lohn_pf > X.ziele.slice(0, X.i).reduce((a, _, i) => a + lohn_schnell_pf(i, 1, 1, this.R), 0)) ? 1 : 0, ueber_tag: this.n_tag > this.R.runden_tag ? 1 : 0 }; }
    zustand() {
      const z = Object.values(this.z), X = this.runde; z.push(X ? 1 : 0); if (X) z.push(X.nr, +String(X.kiosk).replace(/\D/g, ''), X.tag, X.i, X.geschafft, X.lohn_pf, X.seit, X.bis_t, X.festn0);
      z.push(this.tag, this.n_tag, this.nr); return z;
    }
  }

  const KU = { Kurier, REGELN, lohn_pf, lohn_schnell_pf, frist_s, wurf, tueren_aus };
  if (typeof module !== 'undefined' && module.exports) module.exports = KU; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Kurier3: KU });
})(typeof window !== 'undefined' ? window : globalThis);
