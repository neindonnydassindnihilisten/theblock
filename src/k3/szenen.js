// THE BLOCK – Szenen am Straßenrand für Karte 3: Prügelei und Handtaschenraub unter Leuten (Ausbau-Lauf C 4, 29.11.2026; Bauzettel docs/plan/bauzettel-szenen-ab.md).
// Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach den Crews, eigener Zufallsstrang 'szenen'. Szenen „passieren, ob man hinschaut oder nicht“ (erfahrungen.md 12):
// unter den Läufern in der Blase um den Spieler. Sie melden nur Arten, die NPC I schon kennt (streit, panik) – keine Zeugen, keine Polizei, kein Geld, kein Schaden unter Leuten.
// Abhängigkeiten kommen als Übergabe (F68): Fußgänger F, NPC I N, NPC II N2 (wer gerade steht), Nahkampf K (wer liegt oder kämpft), Crews C (wer angreift).
// Vorbilder: GTA 3 („Kriminelle … rauben jemanden aus“; „Angst gegen Jähzorn entscheidet über Zurückschlagen oder Flucht“ – re3-studie.md 7.2), San Andreas („panische Person gesehen“, re3-studie.md 12).
// Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar. Kein Code aus alt/.
// Fassung 2 (29.11.2026, zweiter Prüfer, Bauzettel Abschnitt 6): Paar höchstens 3 m; nur Kriminelle rauben; Verlierer nach Angst gegen Jähzorn; eine wichtigere Reaktion (Schuss, Auto, Flucht)
// oder ein Angriff, ein Sturz, ein Kampf mit dem Spieler beendet die Szene; wer bei Leute II steht oder sich gegen dich wehrt, macht nicht mit; stört der Spieler, reagieren beide wie alle Leute
// auf seine Tat; nach der Szene gehen beide in ihre alte Richtung weiter.
// Fassung 3 (Lauf 7): Ort bis 100 m. Fassung 4 (Lauf 8, 29.11.2026; Projektinhaber 29.11., 21:3x: „Krimineller sucht Opfer“): ein Krimineller nimmt sich ein Opfer bis
// opfer_m (statt nur im Paar bis 3 m), und findet sich für die Prügelei kein Paar, wird es ein Raub, wenn ein Krimineller ein Opfer hat (Bauzettel Abschnitt 6b).
// Fassung 5 (Lauf 9, 30.11.2026, Frage 12 nach Vorschlag, kippbar): der Täter läuft sichtbar hin – er rennt (NPC I „einmischen“ mit Renntempo) auf das Opfer zu und reißt
// die Tasche erst bis greif_m weg; entwischt das Opfer anlauf_s lang, endet die Szene ohne Raub (Bauzettel Abschnitt 6c).
// Fassung 6 (Lauf 10, 30.11.2026, nach dem zweiten Prüfer über Fassung 5; Bauzettel Abschnitt 6d): eine Anlauf-Reaktion mit Schwere 1 (jede Reaktion ab unterbricht_ab beendet
// den Anlauf wie die Prügelei), eine Reaktion je Anlauf (neu ausgerichtet wird ihr Ziel, nicht neu gestartet), nicht auf dem Übergang (jede Runde: Täter dort – unterbrochen,
// Opfer dort – entwischt), nach dem Abbruch alte Richtung.
(function (wurzel) {
  'use strict';
  const REGELN = {
    takt_s: 120, anteil_raub: 0.5, ort_m: 100, paar_m: 3, opfer_m: 10,   // opfer_m: Fassung 4 (A: ein paar Schritte, die der Täter heranrennt)
    pruegelei: { dauer_s: 30, streit_s: 5 }, flucht_schwere: 2, unterbricht_ab: 2, gehtempo: 1.3,
    raub: { greif_m: 2, anlauf_s: 15, renn_v: 3.5, neu_s: 1, hinter_m: 4, schwere: 1 },   // Fassung 5: Anlauf des Täters (A); schwere: Fassung 6 (unterbricht_ab − 1)
    ereignis: [0, 60]
  };
  const QUELLEN = ['nahkampf_treffer', 'schuss_treffer'];

  class Szenen {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.F = o.fuss; this.N = o.npc; this.N2 = o.npc2 || null; this.K = o.nahkampf || null; this.C = o.crews || null;
      this.welt = null; this.echt = 0; this.naechste = this.R.takt_s; this.warte = []; this.letzt = null;   // letzt: Grund des zuletzt beendeten Raubs (Rückgabe von starte)
      this.szene = null;   // { art: 'pruegelei', a, b (Nummern), seit, bis, streit (nächster Streit), v0: [a, b], x, y, ev (eigene Streit-Ereignisse), weg: [a, b] (Kante, Richtung, Stelle, Seite) }
      this.z = { pruegeleien: 0, raube: 0, gestoert: 0, unterbrochen: 0, abgebrochen: 0, ohne_paar: 0, ohne_taeter: 0, anlaeufe: 0, entwischt: 0 };
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.warte.push(e), QUELLEN); }
    melde(art, x, y, daten) { return this.welt.ereignisse.melde(art, { x, y, reichweite: this.R.ereignis[0], dauer: this.R.ereignis[1], von: 'szene', daten }); }
    // ---------- wer mitmachen kann ----------
    // nicht: Alte, wer liegt oder gerade gegen den Spieler kämpft (Nahkampf), wer als Crew-Mitglied angreift, wer bei Leute II steht (plaudert, angesprochen) – das gilt in jeder Runde der Szene
    darf(m) {
      if (this.N.profil(m).alter === 'alt') return false;
      if (this.K && (this.K.liegt(m) || ((this.K.stand(m) || {}).kaempft))) return false;
      if (this.C && this.C.angreifer && this.C.angreifer.has(m.nr)) return false;
      if (this.N2 && ((this.N2.plausch && this.N2.plausch.has(m.nr)) || (this.N2.steht && this.N2.steht.has(m.nr)))) return false;
      return true;
    }
    // beim Wählen dazu: keine laufende Reaktion (NPC I), nicht auf dem Übergang (Fahrbahn)
    frei(m) {
      if (!this.darf(m) || this.N.r.has(m.nr)) return false;
      const K = this.F.K && this.F.K[m.e]; if (K && K[2] === 'uebergang') return false;
      return true;
    }
    auf_uebergang(m) { const K = this.F.K && this.F.K[m.e]; return !!(K && K[2] === 'uebergang'); }
    krimi(m) { return this.N.profil(m).gruppe === 'Kriminelle'; }
    // alle Paare bis paar_m (Raub: bis opfer_m, einer von beiden aus der Gruppe Kriminelle) mit freier Sicht, beide bis ort_m vom Spieler; eines davon nach dem eigenen Zufall
    paare(art) {
      const s = this.welt.spieler, L = [];
      for (const m of this.F.leute) { const q = this.F.lage(m); if (Math.hypot(q.x - s.x, q.y - s.y) <= this.R.ort_m + 1e-9 && this.frei(m)) L.push([m, q]); }
      L.sort((a, b) => a[0].nr - b[0].nr);
      const P = [];
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const [a, qa] = L[i], [b, qb] = L[j];
        if (art === 'raub' && !this.krimi(a) && !this.krimi(b)) continue;
        if (Math.hypot(qa.x - qb.x, qa.y - qb.y) <= (art === 'raub' ? this.R.opfer_m : this.R.paar_m) + 1e-9 && this.N.frei(qa.x, qa.y, qb.x, qb.y) && this.N.frei(qb.x, qb.y, qa.x, qa.y)) P.push([a.nr, b.nr]);
      }
      return P;
    }
    waehle_paar(art = 'pruegelei') { const P = this.paare(art); return P.length ? P[Math.min(P.length - 1, Math.floor(this.zufall.zahl() * P.length))] : null; }
    finde(nr) { return this.F.leute.find(m => m.nr === nr) || null; }
    // ---------- eine Szene beginnen (Takt oder von Hand: art null = würfeln; a, b Läufer oder null = wählen) ----------
    starte(art, a, b) {
      if (this.szene) return { ok: false, grund: 'laeuft' };
      if (!art) { art = this.zufall.zahl() < this.R.anteil_raub ? 'raub' : 'pruegelei'; if (art === 'raub' && !a && !this.paare('raub').length) { this.z.ohne_taeter++; art = 'pruegelei'; }
        else if (art === 'pruegelei' && !a && !this.paare('pruegelei').length && this.paare('raub').length) art = 'raub'; }   // Fassung 4: der Kriminelle sucht sich ein Opfer
      if (!a || !b) { const w = this.waehle_paar(art); if (!w) { this.z.ohne_paar++; return { ok: false, grund: 'kein_paar' }; } a = this.finde(w[0]); b = this.finde(w[1]); }
      if (art === 'raub' && !this.krimi(a) && !this.krimi(b)) return { ok: false, grund: 'kein_taeter' };
      const qa = this.F.lage(a), qb = this.F.lage(b), x = (qa.x + qb.x) / 2, y = (qa.y + qb.y) / 2;
      this.melde('szene_start', x, y, { art, a: a.nr, b: b.nr });
      if (art === 'raub') {
        // Täter: wer zur Gruppe „Kriminelle“ gehört (GTA 3); sind es beide, der Jähzornigere, bei Gleichstand die kleinere Nummer
        const pa = this.N.profil(a), pb = this.N.profil(b), ka = this.krimi(a), kb = this.krimi(b);
        const t = ka !== kb ? (ka ? a : b) : pa.jaehzorn !== pb.jaehzorn ? (pa.jaehzorn > pb.jaehzorn ? a : b) : (a.nr < b.nr ? a : b), o = t === a ? b : a;
        // Fassung 5: der Täter läuft hin; ist er schon bis greif_m dran, greift er sofort zu
        const ort = m => ({ e: m.e, vor: m.vor, s: m.s, seite: m.seite });
        this.szene = { art, a: a.nr, b: b.nr, t: t.nr, o: o.nr, seit: this.echt, bis: this.echt + this.R.raub.anlauf_s, streit: this.echt, v0: [t.v > 0 ? t.v : this.R.gehtempo, o.v > 0 ? o.v : this.R.gehtempo], x, y, ev: [], weg: [ort(t), ort(o)] };
        this.z.anlaeufe++; this.naechste = this.echt + this.R.takt_s;
        if (!this.anlauf()) return { ok: true, art, taeter: t.nr, opfer: o.nr, anlauf: false, grund: this.letzt };
        return { ok: true, art, taeter: t.nr, opfer: o.nr, anlauf: true };
      }
      const P = this.R.pruegelei, ort = m => ({ e: m.e, vor: m.vor, s: m.s, seite: m.seite });
      this.szene = { art, a: a.nr, b: b.nr, seit: this.echt, bis: this.echt + P.dauer_s, streit: this.echt, v0: [a.v > 0 ? a.v : this.R.gehtempo, b.v > 0 ? b.v : this.R.gehtempo], x, y, ev: [], weg: [ort(a), ort(b)] };
      this.z.pruegeleien++; this.naechste = this.echt + this.R.takt_s;
      this.halte();
      return { ok: true, art, a: a.nr, b: b.nr };
    }
    // die beiden bleiben stehen: eine Reaktion von NPC I auf den eigenen Streit (oder eine kleinere als unterbricht_ab) endet sofort; eine wichtigere (Schuss, Auto, Flucht vor den Bullen) beendet die Szene
    halte() {
      const S = this.szene; if (!S) return true;
      for (const nr of [S.a, S.b]) { const m = this.finde(nr); if (!m) continue; const r = this.N.r.get(nr);
        if (r) { if (!S.ev.includes(r.ev) && r.schwere >= this.R.unterbricht_ab) { this.beende('unterbrochen'); return false; } this.N.ende(m, r); }
        if (!this.darf(m)) { this.beende('unterbrochen'); return false; }
        m.v = 0; }
      if (this.echt >= S.streit - 1e-9) { const ev = this.melde('streit', S.x, S.y, { szene: S.art, a: S.a, b: S.b }); if (ev !== null) S.ev.push(ev); if (S.ev.length > 12) S.ev.shift(); S.streit += this.R.pruegelei.streit_s; }
      return true;
    }
    // Fassung 5 – Anlauf des Täters: bis greif_m (freie Sicht) reißt er die Tasche weg (Panik am Opfer, beide fliehen voreinander); sonst rennt er auf einen Punkt hinter dem Opfer zu
    // (NPC I hält einmischen_nah_m vor dem Ziel an), alle neu_s neu; nach anlauf_s ist das Opfer entwischt. Gibt true zurück, solange der Anlauf läuft.
    anlauf() {
      const S = this.szene, R = this.R.raub, t = this.finde(S.t), o = this.finde(S.o);
      if (!t || !o) { this.beende('blase'); return false; }
      if (!this.darf(t) || !this.darf(o)) { this.beende('unterbrochen'); return false; }
      // Fassung 6: eine fremde Reaktion des Täters (auch das Ende der eigenen durch NPC I) beendet den Anlauf; nicht auf der Fahrbahn – in jeder Runde (LC3)
      const r = this.N.r.get(t.nr); if (S.r ? r !== S.r : !!r) { this.beende('unterbrochen'); return false; }
      if (this.auf_uebergang(t)) { this.beende('unterbrochen'); return false; }
      if (this.auf_uebergang(o)) { this.beende('entwischt'); return false; }   // das Opfer ist über die Straße entwischt (A)
      const qt = this.F.lage(t), qo = this.F.lage(o), d = Math.hypot(qo.x - qt.x, qo.y - qt.y);
      if (d <= R.greif_m + 1e-9 && this.N.frei(qt.x, qt.y, qo.x, qo.y)) {
        if (r) this.N.ende(t, r);
        this.szene = null; this.letzt = 'fertig';
        this.melde('panik', qo.x, qo.y, { nr: o.nr, taeter: t.nr, szene: 'raub' });
        this.N.starte(o, 'fliehen', this.R.flucht_schwere, [qt.x, qt.y], -1);
        this.N.starte(t, 'fliehen', this.R.flucht_schwere, [qo.x, qo.y], -1);
        this.melde('szene_ende', S.x, S.y, { art: 'raub', a: S.a, b: S.b, grund: 'fertig' });
        this.z.raube++; return false;
      }
      if (this.echt >= S.bis - 1e-9) { this.beende('entwischt'); return false; }
      // Ziel: ein Punkt hinter_m hinter dem Opfer auf der Linie vom Täter (NPC I hält einmischen_nah_m vor dem Ziel an); eine Reaktion je Anlauf, länger als der Anlauf
      const k = d > 0.01 ? R.hinter_m / d : 0, zx = qo.x + (qo.x - qt.x) * k, zy = qo.y + (qo.y - qt.y) * k;
      if (!S.r) { this.N.starte(t, 'einmischen', R.schwere, [zx, zy], -1, R.anlauf_s + R.neu_s); S.r = this.N.r.get(t.nr) || null; if (S.r) S.r.v = R.renn_v; t.v = R.renn_v; S.streit = this.echt + R.neu_s; }
      else if (this.echt >= S.streit - 1e-9) { S.r.x = zx; S.r.y = zy; S.r.da = false; S.streit = this.echt + R.neu_s; }
      return true;
    }
    // Ende: fertig (der Verlierer flieht vor dem Sieger, der Sieger geht weiter), gestört (beide reagieren wie alle Leute auf die Tat des Spielers), unterbrochen, Blase, test – alle anderen gehen weiter
    beende(grund) {
      const S = this.szene; if (!S) return; this.szene = null;
      if (S.art === 'raub') {
        // Anlauf abgebrochen: der Täter hört auf zu rennen und geht mit seinem Tempo von vorher weiter (eine fremde Reaktion bleibt)
        const t = this.finde(S.t), r = t && this.N.r.get(t.nr); if (r && r === S.r) this.N.ende(t, r); if (t && !this.N.r.has(t.nr)) t.v = S.v0[0];
        // Fassung 6: in die alte Richtung, wenn er noch auf derselben Kante ist (ortsgleich umdrehen: s = Länge − s, Seite gespiegelt wie in NPC I); auf einer anderen Kante geht er weiter, wie er läuft
        const w = S.weg[0], K = t && this.F.K && this.F.K[t.e]; if (t && K && t.e === w.e && t.vor !== w.vor && !this.N.r.has(t.nr)) { t.vor = w.vor; t.s = Math.max(0, K[3] - t.s); t.seite = -t.seite; }
        this.letzt = grund;
        if (grund === 'gestoert') this.z.gestoert++; else if (grund === 'unterbrochen') this.z.unterbrochen++; else if (grund === 'blase') this.z.abgebrochen++; else if (grund === 'entwischt') this.z.entwischt++;
        this.melde('szene_ende', S.x, S.y, { art: S.art, a: S.a, b: S.b, grund }); return;
      }
      const a = this.finde(S.a), b = this.finde(S.b);
      // zurück in die alte Richtung (eine Reaktion auf den eigenen Streit kann sie umgedreht haben) und mit dem Gehtempo von vorher
      [a, b].forEach((m, i) => { if (!m) return; const w = S.weg[i]; if (m.e === w.e && !this.N.r.has(m.nr)) { m.vor = w.vor; m.s = w.s; m.seite = w.seite; } m.v = S.v0[i]; });
      if (grund === 'fertig' && a && b) {
        // Verlierer: wer mehr Angst als Jähzorn hat (Angst gegen Jähzorn, GTA 3); bei Gleichstand der eigene Zufall
        const pa = this.N.profil(a), pb = this.N.profil(b), da = pa.angst - pa.jaehzorn, db = pb.angst - pb.jaehzorn;
        const verl = da !== db ? (da > db ? a : b) : (this.zufall.zahl() < 0.5 ? a : b), sieger = verl === a ? b : a, q = this.F.lage(sieger);
        this.N.starte(verl, 'fliehen', this.R.flucht_schwere, [q.x, q.y], -1);
      }
      if (grund === 'gestoert') this.z.gestoert++; else if (grund === 'unterbrochen') this.z.unterbrochen++; else if (grund === 'blase') this.z.abgebrochen++;
      this.melde('szene_ende', S.x, S.y, { art: S.art, a: S.a, b: S.b, grund });
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      const w = this.warte; this.warte = [];
      for (const e of w) { const S = this.szene, d = e.daten || {}; if (S && e.von === 'spieler' && (d.opfer === S.a || d.opfer === S.b)) this.beende('gestoert'); }
      const S = this.szene;
      if (S && S.art === 'raub') this.anlauf();
      else if (S) { if (!this.finde(S.a) || !this.finde(S.b)) this.beende('blase'); else if (this.echt >= S.bis - 1e-9) this.beende('fertig'); else this.halte(); }
      if (!this.szene && this.echt >= this.naechste - 1e-9) { const r = this.starte(null, null, null); if (!r.ok) this.naechste = this.echt + this.R.takt_s; }
    }
    pruefe() { const S = this.szene; return { szene_ohne_laeufer: S && (!this.finde(S.a) || !this.finde(S.b)) ? 1 : 0, szene_zu_lang: S && this.echt > S.bis + 1 ? 1 : 0 }; }   // zu lang: Fassung 6
    zustand() {
      const r3 = v => Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1, S = this.szene, z = this.z;
      const a = [r3(this.echt), r3(this.naechste), this.warte.length];
      if (S) { a.push(S.art === 'raub' ? 2 : 1, S.a, S.b, r3(S.seit), r3(S.bis), r3(S.streit), r3(S.v0[0]), r3(S.v0[1]), r3(S.x), r3(S.y), S.ev.length); for (const w of S.weg) a.push(w.e, w.vor ? 1 : 0, r3(w.s), r3(w.seite)); if (S.art === 'raub') a.push(S.t, S.o, S.r ? 1 : 0); } else a.push(0);   // Täter, Opfer, Anlauf-Reaktion: Fassung 6
      for (const k of Object.keys(z)) a.push(z[k]);
      return a;
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58). Meldet den Kern als „szenen“ in Stufe leute an (nach den Crews).
  function verknuepfe(q) {
    const Z = new Szenen({ fuss: q.F, npc: q.N, npc2: q.N2 || null, nahkampf: q.K || null, crews: q.C || null, regeln: q.regeln });
    q.W.melde_an('szenen', 'leute', Z); Z.verbinde(q.W);
    return Z;
  }

  const SZ3 = { Szenen, REGELN, QUELLEN, verknuepfe };
  if (typeof module !== 'undefined' && module.exports) module.exports = SZ3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Szenen3: SZ3 });
})(typeof window !== 'undefined' ? window : globalThis);
