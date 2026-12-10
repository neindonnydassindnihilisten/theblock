// THE BLOCK – Bau-Kern: Bausystem auf dem Grundstück des Kesselhauses (Strang M, Paket K3a; Auftrag 2026-12-09-2319-k3; Bauzettel docs/plan/bauzettel-bauen-mh.md).
// Geschrieben nach der Prüfung test/k3-bauen.cjs (Ausgangswert „Kern fehlt“, art/karte3/bauen-ausgangswert.txt).
// Quellen: bausystem.md Entwurf 2 (Entsch. 12.11., 1:17 und 2:23: Stellplatz 2, erweiterbar; erst selbst bauen, später die Crew; Material kaufen und liefern lassen, selbst holen
// oder klauen; Schwarzbau geht immer, das Amt kann kommen, Schmieren hilft; alle Bauteile in 2–3 Stufen; Fortschritt sichtbar in wenigen Zwischenständen), mechaniken-plan.md K3,
// geplant-nicht-im-plan.md Zeilen 18–20. Bauplätze als Daten-Ergänzung: art/karte3/bauplaetze.json (tools/karte3/bauplaetze_daten.py, keine Kartenänderung) → D.bau.
// Ohne Seite, fester Spielschritt (Stufe 'folgen'), Geld nur über geld.js, fester Zufall nur über K3.wuerfel (fundament.js). Eine Wahrheit: Läden und Öffnung aus wirtschaft.js,
// Bargeld aus geld.js, Uhr aus der Welt. Die Nutzen der Bauteile sind nur Werte (nutzen()) – andere Pakete lesen sie (M3/M4/K3b). Zahlen: entschieden nach Vorschlag,
// 09.–11.12., kippbar (W-K3-1…9, wahlen-m.md). Namen nur als [Platzhalter] (namen-stellen.json). mehrspieler.md: Zustand als JSON, feste Kennungen B1…B7 aus den Daten.
(function (wurzel) {
  'use strict';
  const H = 3600, TAG = 86400;
  const REGELN = {
    mat_pf: 1000, liefer_pf: 2500, liefer_s: 24 * H,          // W-K3-3
    ladung_max: 40, hof_max: 200,
    transporter: ['boombox_van', 'kastenwagen', 'pritsche', 'handwerker_kombi', 'lieferwagen_baecker', 'kleinlaster', 'pickup', 'bulli_alt', 'kipper'],   // fahrzeuge.json Klasse „arbeiter“ + bulli_alt, kipper
    klau_n: 10, klau_s: 24 * H,                                // W-K3-4
    arbeit_s: 2 * H,                                           // W-K3-5
    amt_p: 0.3, besuch_s: 48 * H, strafe_pf: 50000,            // W-K3-6 (preise.json strafe 500)
    schmier_pf: 30000, schmier_s: 30 * TAG,                    // W-K3-7
    laden_m: 8, platz_m: 2, such_m: 40, hof_m: 150,            // W-K3-11: Abstand zum Rand des Bauplatzes, Suchkreis der Aktionsschicht, Hof-Kreis (größer als das Grundstück; entscheidet auf_grund)
    baumarkt_arten: ['baumarkt'], amt_arten: ['amt'],
    crew: false                                                // W-K3-9: die Crew baut später
  };
  // W-K3-2: Bauteile und Stufen (bausystem.md 3) – Material in Einheiten, Arbeit in Spielstunden
  const STUFEN = {
    stellplatz: [{ n: '[Stellplatz]', mat: 6, h: 4 }, { n: '[Carport]', mat: 15, h: 10 }, { n: '[Garage]', mat: 40, h: 30 }],
    werkstatt: [{ n: '[Werkbank]', mat: 4, h: 3 }, { n: '[Werkstatt]', mat: 20, h: 16 }, { n: '[Werkstatt mit Grube]', mat: 35, h: 30 }],
    lager: [{ n: '[Schuppen]', mat: 10, h: 8 }, { n: '[Lager]', mat: 25, h: 20 }, { n: '[gesichertes Lager]', mat: 35, h: 24 }],
    anbau: [{ n: '[Beete]', mat: 3, h: 2 }, { n: '[Gewächshaus]', mat: 20, h: 16 }, { n: '[Gewächshaus mit Licht]', mat: 15, h: 8 }],
    einfriedung: [{ n: '[Zaun]', mat: 8, h: 6 }, { n: '[Mauer]', mat: 40, h: 40 }, { n: '[Mauer mit Tor]', mat: 15, h: 10 }],
    zwinger: [{ n: '[Hütte]', mat: 4, h: 3 }, { n: '[Zwinger]', mat: 12, h: 10 }],
    sitzplatz: [{ n: '[Sitzecke]', mat: 3, h: 2 }, { n: '[Grillplatz]', mat: 8, h: 6 }],
    sportecke: [{ n: '[Korb]', mat: 3, h: 2 }, { n: '[Korb und Hantelbank]', mat: 6, h: 3 }]
  };
  const LAGER = [0, 50, 150, 300];                             // W-K3-8: Stück je Lagerstufe
  const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const zahl = v => typeof v === 'number' && isFinite(v);
  const ganz0 = v => Number.isInteger(v) && v >= 0;
  const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function im_vieleck(P, x, y) { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
  function ab_vieleck(P, x, y) {
    if (im_vieleck(P, x, y)) return 0; let d = Infinity;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy; let t = l ? ((x - a[0]) * vx + (y - a[1]) * vy) / l : 0; t = Math.max(0, Math.min(1, t)); d = Math.min(d, Math.hypot(a[0] + t * vx - x, a[1] + t * vy - y)); }
    return d;
  }
  const WUERFEL = () => (wurzel.K3 && wurzel.K3.wuerfel) || (typeof require === 'function' ? require('./fundament.js').wuerfel : null);

  class Bauen {
    constructor(o) {
      this.T = o.T; const D = o.daten || {}; this.R = Object.assign({}, REGELN, o.regeln || {}); this.ST = STUFEN;
      const B = D.bau; if (!B || !Array.isArray(B.bauplaetze) || !B.grundstueck) throw new Error('Bauen: keine Bauplätze in D.bau');
      this.grund = B.grundstueck; this.daten = B.bauplaetze.map(b => ({ id: b.id, n: b.n, p: b.p, x: b.x, y: b.y, erlaubt: b.erlaubt.slice(), belegt: b.belegt || null }));
      this.laeden = new Map(((D.k3w && D.k3w.laeden) || []).map(l => [l.id, l]));
      this.wuerfel = o.wuerfel || WUERFEL(); if (typeof this.wuerfel !== 'function') throw new Error('Bauen: kein fester Zufall (K3.wuerfel)');   // zweiter Prüfer K3a, Befund 3
      this.S = {}; for (const b of this.daten) this.S[b.id] = { bauteil: b.belegt ? b.belegt.bauteil : null, stufe: b.belegt ? b.belegt.stufe : 0, baustelle: null };
      this.material = 0; this.ladung = null; this.traegt = 0; this.lieferungen = []; this.amt = []; this.schmier_bis = null; this.klau_bis = {};
      this.nr = 0; this.amt_nr = 0; this.welt = null; this.aus = [];
      this.z = { bestellt: 0, abgeholt: 0, geklaut: 0, stufen: 0, briefe: 0, strafen: 0, abrisse: 0, abgewendet: 0, geschmiert: 0, verloren: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    W() { return this.welt || this.T.W; }
    jetzt() { return this.W().uhr.t; }
    nein(grund) { return { ok: false, grund }; }
    sp() { return this.T.W.spieler; }
    // Ereignisse über einen Ausgang: fundament.js verwirft über 200 je Spielminute, und nach einem Zeitsprung füllen andere Kerne die Minute (gemessen: lieferwagen.js
    // rund 940 Meldungen in BU7) – was jetzt nicht passt, geht im ersten Schritt einer neuen Minute hinaus (verspätet höchstens eine Spielminute, nie verloren; Lehre LM42)
    _melde(art, x, y, daten) { this.aus.push({ art, e: { x, y, reichweite: 0, dauer: 60, von: art === 'verdaechtiges_verhalten' ? 'spieler' : 'bauen', daten } }); this._raus(); }
    _raus() { const W = this.W(), E = W && W.ereignisse; if (!E) return; while (this.aus.length && !(zahl(E.grenze) && E.inMinute >= E.grenze)) { const a = this.aus.shift(); E.melde(a.art, a.e); } }
    _frei() { const T = this.T; if (T.Q && T.Q.gewahrsam) return 'gewahrsam'; if (T.auto) return 'im_auto'; if (T.Wa && T.Wa.unterwegs && T.Wa.unterwegs()) return 'unterwegs'; return null; }
    _auto_lage() { const a = this.T.auto, s = this.sp(); return a && zahl(a.x) && zahl(a.y) ? { x: a.x, y: a.y } : { x: s.x, y: s.y }; }
    _transporter() { const a = this.T.auto; return !!(a && typeof a.modell === 'string' && this.R.transporter.includes(a.modell)); }
    auf_grund(p) { const q = p || this.sp(); return !!q && im_vieleck(this.grund.p, q.x, q.y); }
    // ---------- Orte (Aktionsschicht) ----------
    orte(art) {
      if (art === 'bau_platz') return this.daten.map(b => ({ id: b.id, pk: b.p.concat([[b.x, b.y]]) }));
      if (art === 'bau_hof') return [{ id: this.grund.id, pk: [this.grund.hof] }];
      return [];
    }
    platz_hier() { const s = this.sp(); let b = null, bd = Infinity; for (const q of this.daten) { const d = ab_vieleck(q.p, s.x, s.y); if (d <= this.R.platz_m + 1e-9 && d < bd) { bd = d; b = q; } } return b ? b.id : null; }
    hof_hier() { return this.T.auto && this.auf_grund(this._auto_lage()) ? this.grund.id : null; }
    // Angebote der Aktionsschicht (zweiter Prüfer K3a, Befund 17): nur, was der Kern jetzt annehmen würde (Art, Öffnung, Transporter, Baustelle)
    angebot(was) {
      const T = this.T, out = new Set(), frei = !this._frei(), laeden = arten => [...this.laeden.values()].filter(l => arten.includes(l.art));
      if (was === 'bestellen' && frei) for (const L of laeden(this.R.baumarkt_arten)) if (this._offen(L)) out.add(L.id);
      if (was === 'klauen' && frei && !this.traegt) for (const L of laeden(this.R.baumarkt_arten)) if (!this._offen(L)) out.add(L.id);
      if (was === 'abholen' && this._transporter() && !(T.Q && T.Q.gewahrsam)) for (const L of laeden(this.R.baumarkt_arten)) if (this._offen(L)) out.add(L.id);
      if (was === 'schmieren' && frei) for (const L of laeden(this.R.amt_arten)) if (this._offen(L)) out.add(L.id);
      return out;
    }
    platz_fuer(was) {
      const id = this.platz_hier(); if (!id) return null; const S = this.S[id];
      if (was === 'anfangen') return !S.baustelle && this.katalog(id).length ? id : null;
      if (was === 'arbeiten') return S.baustelle ? id : null;
      return id;
    }
    _am(id) { const q = this.daten.find(b => b.id === id), s = this.sp(); return !!q && ab_vieleck(q.p, s.x, s.y) <= this.R.platz_m + 1e-9; }
    // ---------- Plätze und Katalog ----------
    _stand(B) { const a = B.getan_s / B.soll_s; return a < 1 / 3 ? 'baugrube' : 'rohbau'; }
    plaetze() {
      return this.daten.map(b => { const S = this.S[b.id], B = S.baustelle;
        return { id: b.id, n: b.n, erlaubt: b.erlaubt.slice(), bauteil: S.bauteil, stufe: S.stufe, name: S.bauteil && S.stufe ? STUFEN[S.bauteil][S.stufe - 1].n : null,
          baustelle: B ? { bauteil: B.bauteil, stufe: B.stufe, anteil: B.getan_s / B.soll_s, stand: this._stand(B) } : null }; });
    }
    katalog(id) {
      const b = this.daten.find(q => q.id === id); if (!b) return []; const S = this.S[id], out = [];
      for (const t of b.erlaubt) {
        if (!hat(STUFEN, t) || (S.bauteil && S.bauteil !== t)) continue;
        const s = S.bauteil === t ? S.stufe : 0; if (s >= STUFEN[t].length) continue;
        const X = STUFEN[t][s]; out.push({ bauteil: t, stufe: s + 1, name: X.n, mat: X.mat, h: X.h, pf: X.mat * this.R.mat_pf });
      }
      return out;
    }
    // ---------- Material ----------
    _offen(L) {
      const T = this.T, Be = T.Be, s = Be && Be.S && Be.S.get(L.id); if (s && s.stand !== 'offen') return false;
      const W = T.Wi, Lw = W && W.laeden.get(L.id); if (!Lw) return false;
      const t = this.jetzt(), tag = Math.floor(t / TAG); return W.offen(Lw, tag, (t - tag * TAG) / 60);
    }
    _abstand(L, p) { return Math.min(Math.hypot(L.x - p.x, L.y - p.y), L.tuer ? Math.hypot(L.tuer[0] - p.x, L.tuer[1] - p.y) : Infinity); }
    _laden(id, arten, p) {
      const L = this.laeden.get(id); if (!L) return 'nicht_moeglich';
      if (!arten.includes(L.art)) return 'falscher_laden';
      if (this._abstand(L, p || this.sp()) > this.R.laden_m + 1e-9) return 'zu_weit';
      return null;
    }
    _bar() { const B = this.T.G && this.T.G.stand('sp:bar'); return B ? B.s + B.w : 0; }
    _zahle(nach, pf, grund) { const G = this.T.G; if (!G || this._bar() < pf) return false; return G.bezahle(nach, pf, { grund }); }
    _kasse(id) { this.T.G.topf('kasse:' + id, 'kasse', id); return 'kasse:' + id; }
    _unterwegs() { return this.lieferungen.reduce((a, l) => a + l.n, 0); }
    bestelle(id, n) {
      const g = this._frei(); if (g) return this.nein(g);
      const gl = this._laden(id, this.R.baumarkt_arten); if (gl) return this.nein(gl); if (!this._offen(this.laeden.get(id))) return this.nein('zu');
      if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge');
      if (this.material + this._unterwegs() + n > this.R.hof_max) return this.nein('hof_voll');
      const pf = n * this.R.mat_pf + this.R.liefer_pf; if (!this._zahle(this._kasse(id), pf, 'bau_material_liefern')) return this.nein('kein_geld');
      const t = this.jetzt() + this.R.liefer_s; this.lieferungen.push({ t, n }); this.z.bestellt += n;
      return { ok: true, n, pf, kommt: t };
    }
    hole_ab(id, n) {
      const T = this.T; if (T.Q && T.Q.gewahrsam) return this.nein('gewahrsam'); if (!this._transporter()) return this.nein('kein_transporter');
      const gl = this._laden(id, this.R.baumarkt_arten, this._auto_lage()); if (gl) return this.nein(gl); if (!this._offen(this.laeden.get(id))) return this.nein('zu');
      if (!(Number.isInteger(n) && n >= 1)) return this.nein('menge');
      // W-K3-10 (zweiter Prüfer K3a, Befund 4): Ladung in einem anderen Wagen gilt als verloren, wenn man in einem neuen Transporter abholt (der alte Wagen kann weg sein)
      if (this.ladung && this.ladung.auto !== T.auto.id) { this.z.verloren += this.ladung.n; this.ladung = null; }
      const da = this.ladung ? this.ladung.n : 0; if (da + n > this.R.ladung_max) return this.nein('zu_viel');
      const pf = n * this.R.mat_pf; if (!this._zahle(this._kasse(id), pf, 'bau_material')) return this.nein('kein_geld');
      this.ladung = { auto: T.auto.id, n: da + n }; this.z.abgeholt += n;
      return { ok: true, n, pf, ladung: this.ladung.n };
    }
    lade_ab() {
      const T = this.T; if (!T.auto || !this.ladung || this.ladung.auto !== T.auto.id) return this.nein('keine_ladung');
      if (!this.auf_grund(this._auto_lage())) return this.nein('nicht_auf_dem_grundstueck');
      const n = Math.min(this.ladung.n, this.R.hof_max - this.material - this._unterwegs()); if (n <= 0) return this.nein('hof_voll');
      this.material += n; this.ladung.n -= n; if (this.ladung.n <= 0) this.ladung = null;
      return { ok: true, n, material: this.material };
    }
    klaue(id) {
      const g = this._frei(); if (g) return this.nein(g);
      const gl = this._laden(id, this.R.baumarkt_arten); if (gl) return this.nein(gl);
      if (this._offen(this.laeden.get(id))) return this.nein('offen');
      if (this.traegt > 0) return this.nein('traegt_schon');
      if (this.material + this._unterwegs() + this.R.klau_n > this.R.hof_max) return this.nein('hof_voll');   // Befund 19
      const t = this.jetzt(); if (zahl(this.klau_bis[id]) && this.klau_bis[id] > t) return this.nein('gesperrt');
      this.traegt = this.R.klau_n; this.klau_bis[id] = t + this.R.klau_s; this.z.geklaut += this.R.klau_n;
      const s = this.sp(); this._melde('verdaechtiges_verhalten', s.x, s.y, { art: 'bau_klau', laden: id });
      return { ok: true, n: this.R.klau_n };
    }
    // ---------- Bauen ----------
    beginne(id, teil) {
      const g = this._frei(); if (g) return this.nein(g);
      const b = this.daten.find(q => q.id === id); if (!b) return this.nein('unbekannt');
      if (!b.erlaubt.includes(teil) || !hat(STUFEN, teil)) return this.nein('nicht_erlaubt');
      if (!this._am(id)) return this.nein('zu_weit');
      const S = this.S[id]; if (S.baustelle) return this.nein('baustelle');
      if (S.bauteil && S.bauteil !== teil) return this.nein('belegt');
      const s = S.bauteil === teil ? S.stufe : 0; if (s >= STUFEN[teil].length) return this.nein('hoechste_stufe');
      const X = STUFEN[teil][s]; if (this.material < X.mat) return this.nein('kein_material');
      this.material -= X.mat; S.baustelle = { bauteil: teil, stufe: s + 1, soll_s: X.h * H, getan_s: 0 };
      return { ok: true, bauteil: teil, stufe: s + 1, name: X.n, mat: X.mat };
    }
    arbeite(id) {
      const g = this._frei(); if (g) return this.nein(g);
      if (!this.S[id]) return this.nein('unbekannt'); if (!this._am(id)) return this.nein('zu_weit');
      const S = this.S[id], B = S.baustelle; if (!B) return this.nein('keine_baustelle');
      const T = this.T, W = this.W(), t0 = W.uhr.t;
      if (T.sprung) T.sprung();                               // wie Schlafen: Verkehr und Läufer aus der Blase
      B.getan_s += this.R.arbeit_s;
      const fertig = B.getan_s >= B.soll_s - 1e-9, dann = () => { if (fertig) this._fertig(id, B); };
      // MH-M Ü2b: über die Zeitsprung-Regel (Stufe fertig bei Uhr = Ende der Arbeit, vor dem Schritt – wie vorher)
      if (typeof W.springe === 'function') W.springe(this.R.arbeit_s, dann); else { W.uhr.t = t0 + this.R.arbeit_s; dann(); W.schritt(); }
      return { ok: true, fertig, von: t0, bis: W.uhr.t, stand: fertig ? 'fertig' : this._stand(B) };
    }
    _fertig(id, B) {
      const S = this.S[id], t = this.jetzt(); S.bauteil = B.bauteil; S.stufe = B.stufe; S.baustelle = null; this.nr++; this.z.stufen++;
      const b = this.daten.find(q => q.id === id); this._melde('bau_fertig', b.x, b.y, { platz: id, bauteil: B.bauteil, stufe: B.stufe });
      // Schwarzbau: Brief vom Amt mit festem Zufall – nicht, solange geschmiert
      if (this._geschmiert(t)) return;
      const w = this.wuerfel(this.W().saat, 'bau-amt', id, B.stufe, this.nr);
      if (w < this.R.amt_p) {
        const A = { nr: ++this.amt_nr, platz: id, bauteil: B.bauteil, stufe: B.stufe, brief_t: t, besuch_t: t + this.R.besuch_s, erledigt: null };
        this.amt.push(A); this.z.briefe++; this._melde('amt_brief', b.x, b.y, { nr: A.nr, platz: id, stufe: B.stufe, besuch: A.besuch_t });
      }
    }
    _geschmiert(t) { return this.schmier_bis !== null && this.schmier_bis >= t; }
    schmiere(id) {
      const g = this._frei(); if (g) return this.nein(g);
      const gl = this._laden(id, this.R.amt_arten); if (gl) return this.nein(gl); if (!this._offen(this.laeden.get(id))) return this.nein('zu');
      const G = this.T.G; if (!G || this._bar() < this.R.schmier_pf) return this.nein('kein_geld');
      G.topf('person:amt', 'person', 'amt'); if (!G.buche('sp:bar', 'person:amt', this.R.schmier_pf, 'schmieren', { wie: 'schwarz_zuerst' })) return this.nein('kein_geld');
      const t = this.jetzt(); this.schmier_bis = t + this.R.schmier_s; this.z.geschmiert++;
      return { ok: true, pf: this.R.schmier_pf, t, bis: this.schmier_bis };
    }
    _besuch(A) {
      const t = A.besuch_t, b = this.daten.find(q => q.id === A.platz), S = this.S[A.platz];
      if (this._geschmiert(t)) { A.erledigt = 'abgewendet'; this.z.abgewendet++; }
      else {
        const Am = [...this.laeden.values()].find(l => this.R.amt_arten.includes(l.art));
        if (Am && this._bar() >= this.R.strafe_pf && this._zahle(this._kasse(Am.id), this.R.strafe_pf, 'amt_strafe')) { A.erledigt = 'strafe'; this.z.strafen++; }
        else {
          A.erledigt = 'abriss'; this.z.abrisse++;
          // W-K3-6 (zweiter Prüfer K3a, Befunde 1/18): abgerissen wird nur die jüngste Stufe; eine Baustelle darauf endet, ihr Material liegt wieder auf dem Hof
          if (S.bauteil === A.bauteil && S.stufe >= A.stufe) {
            if (S.baustelle) { const m = STUFEN[S.baustelle.bauteil][S.baustelle.stufe - 1].mat; this.material = Math.min(this.R.hof_max, this.material + m); S.baustelle = null; }
            S.stufe -= 1; if (S.stufe === 0) S.bauteil = null;
          }
        }
      }
      this._melde('amt_besuch', this.grund.tor[0], this.grund.tor[1], { nr: A.nr, platz: A.platz, stufe: A.stufe, ausgang: A.erledigt });
      void b;
    }
    // ---------- Nutzen (nur Werte; W-K3-8) ----------
    nutzen() {
      const N = { stellplaetze: this.grund.stellplaetze, versteckt: 0, sicher: 0, werkstatt: 0, lager: 0, lager_schutz: false, ertrag: 0, schutz: 0, sichtschutz: false, hund: 0, treff: 0, training: 0 };
      for (const id of Object.keys(this.S)) {
        const { bauteil: t, stufe: s } = this.S[id]; if (!t || !s) continue;
        if (t === 'stellplatz') { N.stellplaetze++; if (s >= 2) N.versteckt++; if (s >= 3) N.sicher++; }
        if (t === 'werkstatt') N.werkstatt = Math.max(N.werkstatt, s);
        if (t === 'lager') { N.lager += LAGER[s]; if (s >= 3) N.lager_schutz = true; }
        if (t === 'anbau') N.ertrag = Math.max(N.ertrag, s);
        if (t === 'einfriedung') N.schutz = Math.max(N.schutz, s);
        if (t === 'zwinger' && s >= 2) N.hund = 1;
        if (t === 'sitzplatz') N.treff = Math.max(N.treff, s);
        if (t === 'sportecke') N.training = Math.max(N.training, s);
      }
      N.sichtschutz = N.schutz >= 2; return N;
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.welt = welt; const t = welt.uhr.t;
      if (this.lieferungen.some(l => l.t <= t)) {
        const da = this.lieferungen.filter(l => l.t <= t), n = da.reduce((a, l) => a + l.n, 0); this.lieferungen = this.lieferungen.filter(l => l.t > t);
        this.material += n; this._melde('bau_lieferung', this.grund.hof[0], this.grund.hof[1], { n });
      }
      if (this.traegt > 0 && !this.T.auto && this.auf_grund()) { const n = Math.min(this.traegt, this.R.hof_max - this.material - this._unterwegs()); if (n > 0) { this.material += n; this.traegt -= n; } }
      for (const A of this.amt) if (!A.erledigt && A.besuch_t <= t) this._besuch(A);
      this._raus();
    }
    // ---------- Zustand (Seite des Menüs, Übertragung) ----------
    zustand_lies() {
      const P = {}; for (const id of Object.keys(this.S)) { const S = this.S[id]; P[id] = { bauteil: S.bauteil, stufe: S.stufe, baustelle: S.baustelle ? Object.assign({}, S.baustelle) : null }; }
      return { plaetze: P, material: this.material, ladung: this.ladung ? Object.assign({}, this.ladung) : null, traegt: this.traegt, lieferungen: this.lieferungen.map(l => ({ t: l.t, n: l.n })),
        amt: this.amt.map(A => ({ nr: A.nr, platz: A.platz, bauteil: A.bauteil, stufe: A.stufe, brief_t: A.brief_t, besuch_t: A.besuch_t, erledigt: A.erledigt })),
        schmier_bis: zahl(this.schmier_bis) ? this.schmier_bis : null, klau_bis: Object.assign({}, this.klau_bis), nr: this.nr, amt_nr: this.amt_nr, aus: JSON.parse(JSON.stringify(this.aus)), z: Object.assign({}, this.z) };
    }
    // MH-M Ü1: Prüfen ohne Schreiben (spielstand.js prüft jeden Teil, bevor es schreibt)
    zustand_pruefe(d) {
      const ids = this.daten.map(b => b.id);
      return (() => {
        if (!obj(d) || !obj(d.plaetze)) return false;
        const k = Object.keys(d.plaetze); if (k.length !== ids.length || !ids.every(i => hat(d.plaetze, i))) return false;
        for (const id of ids) {
          const S = d.plaetze[id], b = this.daten.find(q => q.id === id); if (!obj(S) || !ganz0(S.stufe)) return false;
          if (S.bauteil === null) { if (S.stufe !== 0) return false; }
          else if (!hat(STUFEN, S.bauteil) || !b.erlaubt.includes(S.bauteil) || S.stufe < 1 || S.stufe > STUFEN[S.bauteil].length) return false;
          const B = S.baustelle; if (B === null) continue;
          if (!obj(B) || !hat(STUFEN, B.bauteil) || !b.erlaubt.includes(B.bauteil) || (S.bauteil && S.bauteil !== B.bauteil)) return false;
          if (B.stufe !== (S.bauteil ? S.stufe : 0) + 1 || B.stufe > STUFEN[B.bauteil].length) return false;
          if (B.soll_s !== STUFEN[B.bauteil][B.stufe - 1].h * H || !zahl(B.getan_s) || B.getan_s < 0 || B.getan_s >= B.soll_s) return false;
        }
        if (!ganz0(d.material) || d.material > this.R.hof_max || !ganz0(d.traegt) || d.traegt > this.R.klau_n) return false;
        if (!(d.ladung === null || (obj(d.ladung) && typeof d.ladung.auto === 'string' && Number.isInteger(d.ladung.n) && d.ladung.n >= 1 && d.ladung.n <= this.R.ladung_max))) return false;
        if (!Array.isArray(d.lieferungen) || !d.lieferungen.every(l => obj(l) && zahl(l.t) && Number.isInteger(l.n) && l.n >= 1 && l.n <= this.R.hof_max)) return false;
        if (d.material + d.lieferungen.reduce((a, l) => a + l.n, 0) > this.R.hof_max) return false;   // Befund 5
        if (!Array.isArray(d.amt) || !d.amt.every(A => obj(A) && ganz0(A.nr) && ids.includes(A.platz) && hat(STUFEN, A.bauteil) && Number.isInteger(A.stufe) && A.stufe >= 1 && A.stufe <= STUFEN[A.bauteil].length
          && zahl(A.brief_t) && zahl(A.besuch_t) && [null, 'strafe', 'abriss', 'abgewendet'].includes(A.erledigt))) return false;
        if (!(d.schmier_bis === null || zahl(d.schmier_bis))) return false;
        if (!obj(d.klau_bis) || !Object.entries(d.klau_bis).every(([k, v]) => this.laeden.has(k) && zahl(v))) return false;
        if (!ganz0(d.nr) || !ganz0(d.amt_nr)) return false;
        const nrn = d.amt.map(A => A.nr); if (new Set(nrn).size !== nrn.length || nrn.some(n => n < 1 || n > d.amt_nr)) return false;   // Befund 5: feste Nummern
        if (!Array.isArray(d.aus) || !d.aus.every(a => obj(a) && typeof a.art === 'string' && obj(a.e))) return false;   // Befund 7
        if (!obj(d.z) || !Object.keys(this.z).every(k => ganz0(d.z[k]))) return false;
        return true;
      })();
    }
    zustand_schreibe(d) {
      const ids = this.daten.map(b => b.id);
      const gut = this.zustand_pruefe(d);
      if (!gut) return this.nein('kaputt');
      for (const id of ids) { const S = d.plaetze[id]; this.S[id] = { bauteil: S.bauteil, stufe: S.stufe, baustelle: S.baustelle ? { bauteil: S.baustelle.bauteil, stufe: S.baustelle.stufe, soll_s: S.baustelle.soll_s, getan_s: S.baustelle.getan_s } : null }; }
      this.material = d.material; this.ladung = d.ladung ? { auto: d.ladung.auto, n: d.ladung.n } : null; this.traegt = d.traegt;
      this.lieferungen = d.lieferungen.map(l => ({ t: l.t, n: l.n }));
      this.amt = d.amt.map(A => ({ nr: A.nr, platz: A.platz, bauteil: A.bauteil, stufe: A.stufe, brief_t: A.brief_t, besuch_t: A.besuch_t, erledigt: A.erledigt }));
      this.schmier_bis = d.schmier_bis; this.klau_bis = Object.assign({}, d.klau_bis); this.nr = d.nr; this.amt_nr = d.amt_nr; this.aus = JSON.parse(JSON.stringify(d.aus));
      for (const k of Object.keys(this.z)) this.z[k] = d.z[k];
      return { ok: true };
    }
    zustand() {
      const z = Object.values(this.z); z.push(this.material, this.traegt, this.ladung ? this.ladung.n : 0, this.lieferungen.length, this.amt.length, this.nr);
      for (const id of Object.keys(this.S)) { const S = this.S[id]; z.push(S.bauteil ? Object.keys(STUFEN).indexOf(S.bauteil) + 1 : 0, S.stufe, S.baustelle ? S.baustelle.getan_s : -1); }
      // Befund 6: auch Schmieren, Klau-Sperren, Lieferzeiten, Amt-Fälle, Wagen der Ladung, Ausgang
      const code = x => { let h = 0; for (const c of String(x)) h = (h * 31 + c.charCodeAt(0)) % 1000003; return h; };
      z.push(zahl(this.schmier_bis) ? this.schmier_bis : -1, this.ladung ? code(this.ladung.auto) : -1, this.aus.length);
      for (const k of Object.keys(this.klau_bis).sort()) z.push(code(k), this.klau_bis[k]);
      for (const l of this.lieferungen) z.push(l.t, l.n);
      for (const A of this.amt) z.push(A.nr, A.besuch_t, ['', 'strafe', 'abriss', 'abgewendet'].indexOf(A.erledigt || ''));
      return z;
    }
    pruefe() { return { material: this.material < 0 || this.material > this.R.hof_max ? 1 : 0, stufe: Object.values(this.S).filter(S => S.bauteil && (S.stufe < 1 || S.stufe > STUFEN[S.bauteil].length)).length }; }
  }

  const Bauen3 = { Bauen, REGELN, STUFEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = Bauen3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Bauen3 = Bauen3; }
})(typeof window !== 'undefined' ? window : globalThis);
