// THE BLOCK – Nahkampf für Karte 3: Fäuste, Schlag- und Stichwaffen, Umhauen, Geldbörse fällt (Ausbau-Lauf C 3, 28.11.2026, Auftrag 2026-11-28-0212-ausbau-c;
// Bauzettel docs/plan/bauzettel-nahkampf-ab.md). Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach den Läufern (fuss.js), NPC I und NPC II, eigener Zufallsstrang 'nahkampf'.
// Eine Wahrheit: Das Leben des Spielers steht in leben.js (Gegenschläge nur über schaden()), der Besitz von Waffen im Inventar von Polizei II (Rückruf inventar()),
// „was einer bei sich hat“ in der Regel von NPC II (Tabelle beute_dm, Feld leer_bis). Geld nur über geld.js. Abhängigkeiten kommen als Übergabe (F68).
// Arbeitet auf den Läufern von fuss.js, ohne die Datei zu ändern: setzt nur das Tempo (v) – als letztes System der Stufe, damit ein Liegender liegen bleibt –
// und hält das gemerkte Gehtempo (v0) laufender Reaktionen von NPC I und laufender Halte von NPC II richtig, damit danach niemand für immer steht.
// Vorbilder: GTA 3 (Faust 8, Schläger 21; „Angst gegen Jähzorn entscheidet über Zurückschlagen oder Flucht“ – re3-studie.md 7.2, 26, 28), San Andreas (Messer 10 – re3-studie.md 27),
// altes Spiel nur als Erfahrung (Takt, Verhältnis der Reichweiten, „Portemonnaie fällt manchmal, Betrag nach Schicht“ – erfahrungen.md 6). Kein Code aus alt/.
// Alle Zahlen: entschieden nach Vorschlag, 27.–28.11., kippbar (Bauzettel Abschnitt 4).
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    // je Waffe: Schaden, Takt (echte Sekunden zwischen zwei Schlägen), Reichweite (m, Mitte zu Mitte), Art des Schadens, stößt um
    waffen: {
      faust: { schaden: 8, takt_s: 0.3, reich_m: 1.2, art: 'schlag', stoss: false },
      schlagring: { schaden: 11, takt_s: 0.3, reich_m: 1.2, art: 'schlag', stoss: false },
      baseball: { schaden: 21, takt_s: 0.6, reich_m: 1.7, art: 'schlag', stoss: true },
      messer: { schaden: 10, takt_s: 0.2, reich_m: 1.3, art: 'stich', stoss: false },
      machete: { schaden: 26, takt_s: 0.5, reich_m: 1.6, art: 'stich', stoss: false }
    },
    blick_grad: 60,
    leben: 100, leben_alt: 40,
    gegner_schaden: 8, gegner_takt_s: 1, gegner_reich_m: 1.5, ablassen_s: 20, flieht_bis: 30,
    boden_s: 2, ko_s: 20, auf_leben: 30,
    boerse_p: 0.5, aufheben_m: 2,
    erinnerung: -60,
    ereignis_m: 30, ereignis_s: 60,
    gehtempo: 1.3
  };
  const WAFFEN = Object.keys(REGELN.waffen);

  class Nahkampf {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.F = o.fuss; this.N = o.npc; if (!this.F || !this.N) throw new Error('Nahkampf braucht die Läufer (fuss) und NPC I (npc)');
      this.N2 = o.npc2 || null; this.G = o.geld || null; this.L = o.leben || null;
      this.inventar = o.inventar || (() => null); this.im_auto = o.im_auto || (() => false);
      this.welt = null; this.echt = 0; this.waffe = 'faust'; this.frei_ab = 0;
      this.k = new Map();              // Läufer-Nummer → Stand im Kampf (Leben, Lage, Haltung)
      this.b = [];                     // Geldbörsen, die am Boden liegen
      this.z = { schlaege: 0, treffer: 0, luft: 0, abgewiesen: 0, umgehauen: 0, schwer: 0, boersen: 0, aufgehoben: 0, zurueck: 0, gegner_schlaege: 0, wehrt: 0, flieht: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    nein(grund) { this.z.abgewiesen++; return { ok: false, grund }; }
    melde(art, ort, daten) { this.welt.ereignisse.melde(art, { x: ort.x, y: ort.y, reichweite: this.R.ereignis_m, dauer: this.R.ereignis_s, von: 'spieler', daten }); }
    // ---------- Waffen: Besitz steht im Inventar (Festnahme und Tod leeren es), die Faust hat man immer ----------
    kennt(w) { return typeof w === 'string' && Object.prototype.hasOwnProperty.call(this.R.waffen, w); }
    besitzt(w) { if (w === 'faust') return true; const I = this.inventar(); return !!I && I.waffen.includes(w); }
    hand() { return this.besitzt(this.waffe) ? this.waffe : 'faust'; }
    nimm(w) {
      if (!this.kennt(w)) return this.nein('unbekannt');
      if (w === 'faust') return this.nein('hat_schon');
      const I = this.inventar(); if (!I) return this.nein('kein_inventar');
      if (I.waffen.includes(w)) return this.nein('hat_schon');
      I.waffen.push(w); return { ok: true, waffe: w };
    }
    waehle(w) {
      if (!this.kennt(w)) return this.nein('unbekannt');
      if (!this.besitzt(w)) return this.nein('nicht_im_besitz');
      this.waffe = w; return { ok: true, waffe: w };
    }
    // warum der Spieler gerade weder schlagen noch aufheben kann: gesperrt laut Leben (Krankenhaus, Gewahrsam, drinnen, Fahrgast), im Auto, im Liegen nach einem Sturz
    darf() { const g = this.L ? this.L.gesperrt() : null; if (g) return g; if (this.im_auto()) return 'im_auto'; if (this.L && this.L.liegt()) return 'liegt'; return null; }
    // ---------- Ziel: der nächste Läufer, der nicht umgehauen ist, in Reichweite der Waffe, im Blick, ohne Wand dazwischen ----------
    ziel(w = this.hand()) {
      const s = this.welt.spieler, reich = this.R.waffen[w].reich_m, gr = this.R.blick_grad * Math.PI / 180; let b = null, bd = Infinity;
      for (const m of this.F.leute) {
        const S = this.k.get(m.nr); if (S && (S.lage === 'umgehauen' || S.lage === 'schwer')) continue;
        const q = this.F.lage(m), dx = q.x - s.x, dy = q.y - s.y, d = Math.hypot(dx, dy); if (d > reich + 1e-9 || d >= bd) continue;
        if (d > 1e-6) { let a = Math.atan2(dy, dx) - s.blick; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > gr + 1e-9) continue; }
        if (!this.N.frei(s.x, s.y, q.x, q.y)) continue;
        bd = d; b = { m, d, q };
      }
      return b;
    }
    // ---------- Schlag ----------
    schlag() {
      const g = this.darf(); if (g) return this.nein(g);
      if (this.echt < this.frei_ab - 1e-9) return this.nein('takt');
      const w = this.hand(), W = this.R.waffen[w];
      this.frei_ab = this.echt + W.takt_s; this.z.schlaege++;
      const Z = this.ziel(w); if (!Z) { this.z.luft++; return { ok: true, treffer: false, waffe: w }; }
      return this.treffer(Z.m, Z.q, w, W);
    }
    halt_von(m) { const N2 = this.N2; return (N2 && N2.plausch && (N2.plausch.get(m.nr) || N2.steht.get(m.nr))) || null; }
    // erster Treffer: der Läufer bekommt einen Stand (Leben nach Alter, Gehtempo für später)
    neu(m) {
      const h = this.halt_von(m), lauf = this.N.r.get(m.nr); let v0 = lauf ? lauf.v0 : h ? h.v0 : m.v; if (!(v0 > 0)) v0 = this.R.gehtempo;
      const max = this.N.profil(m).alter === 'alt' ? this.R.leben_alt : this.R.leben;
      const S = { nr: m.nr, id: null, leben: max, max, lage: 'steht', bis: 0, haltung: null, aktiv_bis: 0, naechster: 0, v0, boerse: null };
      this.k.set(m.nr, S); return S;
    }
    treffer(m, q, w, W) {
      const R = this.R, t = this.welt.uhr.t; let S = this.k.get(m.nr); const erster = !S; if (!S) S = this.neu(m);
      const n = Math.min(W.schaden, S.leben); S.leben -= n; this.z.treffer++;
      if (erster) {
        // der Geschlagene wird eine Person mit Gedächtnis (NPC II), und er entscheidet einmal: wehren oder fliehen (Angst gegen Jähzorn; Alte fliehen)
        if (this.N2) { const r = this.N2.befoerdere(m, 'geschlagen'); if (r) { S.id = r.id; this.N2.vorfall(r, 'geschlagen', R.erinnerung, this.N2.viertel_von(q.x, q.y), true); } }
        const p = this.N.profil(m), summe = p.jaehzorn + p.angst;
        S.haltung = p.alter !== 'alt' && summe > 0 && this.zufall.zahl() < p.jaehzorn / summe ? 'wehrt' : 'flieht';
        this.z[S.haltung]++;
      }
      this.melde('nahkampf_treffer', q, { opfer: m.nr, waffe: w, schaden: n, leben: S.leben });
      let boerse = 0, boden = false;
      if (S.leben <= 0) boerse = this.umhauen(m, S, q, w, W, t);
      else {
        if (W.stoss) { S.lage = 'boden'; S.bis = this.echt + R.boden_s; boden = true; }
        if (S.haltung === 'wehrt' && S.leben <= R.flieht_bis) { S.haltung = 'flieht'; S.aktiv_bis = 0; }
        if (S.haltung === 'wehrt') { if (!(S.aktiv_bis > 0)) S.naechster = Math.max(S.naechster, this.echt + R.gegner_takt_s); S.aktiv_bis = this.echt + R.ablassen_s; }
        else if (S.lage === 'steht') this.fliehe(m, S);
      }
      this.halte(m, S);
      return { ok: true, treffer: true, waffe: w, opfer: m.nr, schaden: n, leben: S.leben, umgehauen: S.leben <= 0, schwer: S.lage === 'schwer', boden, haltung: S.haltung, boerse_pf: boerse };
    }
    // Leben 0: mit Schlagwaffe umgehauen (steht nach ko_s wieder auf), mit Stichwaffe schwer verletzt (bleibt liegen, bis er aus der Blase fällt)
    umhauen(m, S, q, w, W, t) {
      S.leben = 0; S.aktiv_bis = 0;
      if (W.art === 'stich') { S.lage = 'schwer'; S.bis = Infinity; this.z.schwer++; } else { S.lage = 'umgehauen'; S.bis = this.echt + this.R.ko_s; this.z.umgehauen++; }
      this.melde('nahkampf_umgehauen', q, { opfer: m.nr, schwer: S.lage === 'schwer', waffe: w });
      return this.boerse_faellt(m, S, q, t);
    }
    // ---------- Geldbörse: manchmal, Betrag nach Schicht wie beim Raub in NPC II, aus dem Topf des Haushalts in einen Topf am Boden ----------
    freier_topf() { for (let k = 1; ; k++) { const id = 'boerse:nk' + k; if (!this.b.some(b => b.topf === id)) return id; } }
    boerse_faellt(m, S, q, t) {
      if (!this.N2 || !this.G || !S.id) return 0;
      const r = this.N2.rec(S.id); if (!r || !r.haus || r.leer_bis > t) return 0;
      if (!(this.zufall.zahl() < this.R.boerse_p)) return 0;
      const von = r.neu ? 'hh:' + r.haus : 'p:' + r.id, T = this.G.stand(von), B = this.N2.R.beute_dm[r.schicht] || this.N2.R.beute_dm.einfach;
      const dm = B[0] + Math.floor(this.zufall.zahl() * (B[1] - B[0] + 1)), b = Math.min(dm * 100, T ? T.s + T.w : 0);
      if (!(b > 0)) return 0;
      const topf = this.freier_topf(); this.G.topf(topf, 'boerse', 'nahkampf');
      if (!this.G.buche(von, topf, b, 'geldboerse')) return 0;
      r.leer_bis = (Math.floor(t / TAG) + 1) * TAG;
      S.boerse = { topf, von, x: q.x, y: q.y, nr: m.nr, pf: b }; this.b.push(S.boerse); this.z.boersen++;
      this.melde('geldboerse_faellt', q, { opfer: m.nr, betrag: b });
      return b;
    }
    weg(B) { const i = this.b.indexOf(B); if (i >= 0) this.b.splice(i, 1); const S = this.k.get(B.nr); if (S && S.boerse === B) S.boerse = null; }
    // nicht aufgehoben: das Geld geht zurück in den Topf des Haushalts (der Besitzer steht auf oder verschwindet aus der Blase)
    zurueck(B) { const T = this.G.stand(B.topf), rest = T ? T.s + T.w : 0; if (rest > 0) this.G.buche(B.topf, B.von, rest, 'geldboerse_zurueck'); this.weg(B); this.z.zurueck++; }
    hebe_auf() {
      const g = this.darf(); if (g) return this.nein(g);
      const s = this.welt.spieler; let B = null, bd = Infinity;
      for (const x of this.b) { const d = Math.hypot(x.x - s.x, x.y - s.y); if (d <= this.R.aufheben_m + 1e-9 && d < bd) { bd = d; B = x; } }
      if (!B) return this.nein('keine_boerse');
      const T = this.G.stand(B.topf), pf = T ? T.s + T.w : 0;
      if (!(pf > 0) || !this.G.buche_schwarz(B.topf, 'sp:bar', pf, 'geldboerse')) return this.nein('buchung');
      this.weg(B); this.z.aufgehoben++;
      this.melde('geldboerse_genommen', B, { opfer: B.nr, betrag: pf });
      return { ok: true, betrag_pf: pf };
    }
    // ---------- Tempo der Läufer ----------
    kaempft(S) { return S.haltung === 'wehrt' && S.lage === 'steht' && this.echt < S.aktiv_bis - 1e-9; }
    // das gemerkte Gehtempo laufender Reaktionen (NPC I) und Halte (NPC II) richtigstellen: sie haben es sich vielleicht gemerkt, als der Läufer lag (Tempo 0)
    merke_tempo(m, S) { const lauf = this.N.r.get(m.nr), h = this.halt_von(m); if (lauf) lauf.v0 = S.v0; if (h) h.v0 = S.v0; return !!lauf || !!h; }
    // wer liegt oder sich wehrt, steht: Tempo 0 (jede Runde, nach NPC I und II)
    halte(m, S) { if (S.lage !== 'steht' || this.kaempft(S)) { this.merke_tempo(m, S); m.v = 0; } }
    // wieder gehen lassen: läuft eine Reaktion oder ein Halt, setzen NPC I und II das Tempo; sonst das Gehtempo von vorher
    lasse(m, S) { if (!this.merke_tempo(m, S)) m.v = S.v0; }
    fliehe(m, S) {
      const s = this.welt.spieler;
      if (this.N2 && this.N2.lass_halt && this.halt_von(m)) { this.halt_von(m).v0 = S.v0; this.N2.lass_halt(m); }
      const lauf = this.N.r.get(m.nr); if (lauf) lauf.v0 = S.v0; else m.v = S.v0;
      this.N.starte(m, 'fliehen', 2, [s.x, s.y], 0);
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      const R = this.R, s = welt.spieler, da = new Map(); for (const m of this.F.leute) da.set(m.nr, m);
      const sperre = this.L ? this.L.gesperrt() : null;
      for (const [nr, S] of [...this.k]) {
        const m = da.get(nr);
        // der Läufer ist weg (ins Haus, aus der Blase): Eintrag endet, eine liegende Börse geht zurück
        if (!m) { if (S.boerse) this.zurueck(S.boerse); this.k.delete(nr); continue; }
        // aufstehen: nach dem Umstoßen weiter wie zuvor; nach dem Umhauen mit wenig Leben, die Börse wieder eingesteckt, und weg
        if ((S.lage === 'boden' || S.lage === 'umgehauen') && this.echt >= S.bis - 1e-9) {
          if (S.lage === 'umgehauen') { S.leben = R.auf_leben; S.haltung = 'flieht'; if (S.boerse) this.zurueck(S.boerse); }
          S.lage = 'steht'; this.lasse(m, S);
          if (S.haltung === 'flieht') this.fliehe(m, S);
        }
        // Gegner: lässt ab, wenn der Spieler gesperrt ist (jede Runde, LC3) oder die Frist seit dem letzten Treffer um ist; sonst schlägt er im Takt, wenn der Spieler heran ist
        if (S.haltung === 'wehrt' && S.lage === 'steht' && S.aktiv_bis > 0) {
          if (sperre || this.echt >= S.aktiv_bis - 1e-9) { S.aktiv_bis = 0; this.lasse(m, S); }
          else if (this.L && !this.im_auto() && this.echt >= S.naechster - 1e-9) {
            const q = this.F.lage(m);
            if (Math.hypot(q.x - s.x, q.y - s.y) <= R.gegner_reich_m + 1e-9 && this.N.frei(q.x, q.y, s.x, s.y)) {
              const r = this.L.schaden(R.gegner_schaden, 'schlag', { von: nr });
              if (r && r.ok) { this.z.gegner_schlaege++; S.naechster = this.echt + R.gegner_takt_s; }
            }
          }
        }
        this.halte(m, S);
      }
    }
    // ---------- Auskunft ----------
    stand(x) {
      const nr = typeof x === 'number' ? x : x ? x.nr : null, S = this.k.get(nr); if (!S) return null;
      return { nr, id: S.id, leben: S.leben, max: S.max, lage: S.lage, haltung: S.haltung, kaempft: this.kaempft(S), boerse_pf: S.boerse ? S.boerse.pf : 0 };
    }
    boersen() { return this.b.map(b => ({ topf: b.topf, x: b.x, y: b.y, nr: b.nr, pf: b.pf })); }
    pruefe() {
      const da = new Map(); for (const m of this.F.leute) da.set(m.nr, m); let bewegt = 0, aussen = 0;
      for (const S of this.k.values()) { const m = da.get(S.nr); if (m && S.lage !== 'steht' && m.v !== 0) bewegt++; if (!Number.isInteger(S.leben) || S.leben < 0 || S.leben > S.max) aussen++; }
      return { boerse_ohne_opfer: this.b.filter(b => !this.k.has(b.nr)).length, liegt_bewegt: bewegt, leben_ausserhalb: aussen };
    }
    zustand() {
      let leben = 0, liegt = 0, kampf = 0, geld = 0; for (const S of this.k.values()) { leben += S.leben; if (S.lage !== 'steht') liegt++; if (this.kaempft(S)) kampf++; } for (const b of this.b) geld += b.pf;
      const z = this.z;
      return [WAFFEN.indexOf(this.waffe), this.k.size, leben, liegt, kampf, this.b.length, geld / 100, z.schlaege, z.treffer, z.luft, z.umgehauen, z.schwer, z.boersen, z.aufgehoben, z.zurueck, z.gegner_schlaege, z.wehrt, z.flieht];
    }
  }

  // Verknüpfung mit den übrigen Kernen – dieselbe für die Probe-Spieldatei und die Prüfung (F58): Läufer F, NPC I N, NPC II N2, Geld G, Leben L,
  // Inventar von Polizei II Q. Meldet den Kern als „nahkampf“ in Stufe leute an (nach allen, die schon angemeldet sind).
  function verknuepfe(q) {
    const Q = q.Q || null;
    const K = new Nahkampf({ fuss: q.F, npc: q.N, npc2: q.N2 || null, geld: q.G || null, leben: q.L || null, regeln: q.regeln,
      inventar: () => (Q ? Q.inventar : null), im_auto: q.im_auto || (() => false) });
    q.W.melde_an('nahkampf', 'leute', K); K.verbinde(q.W);
    return K;
  }

  // Probelauf: derselbe kurze Ablauf in Node und im Browser (Gleichlauf) – mit gestellten Läufern ohne Wegenetz: sechs Leute in einer Reihe,
  // jede Waffe einmal, Umstoßen, Umhauen, Geldbörse aufheben, Aufstehen
  function probelauf(K3, G3, orte) {
    const W = new K3.Welt({ saat: 13, uhr: { start: 12 * 3600 } }); W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 };
    const G = new G3.Geld({ orte }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
    G.topf('hh:probe', 'hh', 'probe'); G.schoepfe('hh:probe', 500000, 's', 'entwickler');
    const leute = []; for (let i = 0; i < 6; i++) leute.push({ nr: i + 1, x: 10 * i, y: 1, v: 1.3, npc: { alter: i % 2 ? 'alt' : 'mittel', angst: 20 * i, jaehzorn: 100 - 20 * i, gesetz: 50 } });
    const F = { leute, lage: m => ({ x: m.x, y: m.y, a: 0 }) };
    const N = { r: new Map(), profil: m => m.npc, frei: () => true, starte: m => { m.flieht = (m.flieht || 0) + 1; } };
    const recs = new Map();
    const N2 = { R: { beute_dm: { einfach: [20, 120] } }, plausch: new Map(), steht: new Map(), lass_halt: () => {}, vorfall: () => {}, viertel_von: () => 0, rec: id => recs.get(id) || null,
      befoerdere: m => { const id = 'N' + m.nr; if (!recs.has(id)) recs.set(id, { id, neu: true, haus: 'probe', schicht: 'einfach', leer_bis: -1 }); return recs.get(id); } };
    const inv = { waffen: [], ware: 0 };
    const K = new Nahkampf({ fuss: F, npc: N, npc2: N2, geld: G, inventar: () => inv }); W.melde_an('nahkampf', 'leute', K); K.verbinde(W);
    let treffer = 0, umgehauen = 0, genommen = 0;
    for (let i = 0; i < leute.length; i++) {
      const m = leute[i], w = WAFFEN[i % WAFFEN.length]; if (w !== 'faust') K.nimm(w); K.waehle(w);
      for (let k = 0; k < 14; k++) {
        W.spieler.x = m.x; W.spieler.y = 0; W.spieler.blick = Math.PI / 2;
        const r = K.schlag(); if (r.ok && r.treffer) { treffer++; if (r.umgehauen) { umgehauen++; if (K.hebe_auf().ok) genommen++; break; } }
        W.laufe_echt(0.6);
      }
    }
    W.laufe_echt(REGELN.ko_s + 1);
    const B = G.stand('sp:bar');
    return { summe: W.pruefsumme(), treffer, umgehauen, schwer: K.z.schwer, boersen: K.z.boersen, genommen, zurueck: K.z.zurueck, bar_s: B.s, bar_w: B.w, haushalt: G.stand('hh:probe').s, waffen: inv.waffen.length };
  }

  const NK3 = { Nahkampf, REGELN, WAFFEN, verknuepfe, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = NK3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Nahkampf3: NK3 });
})(typeof window !== 'undefined' ? window : globalThis);
