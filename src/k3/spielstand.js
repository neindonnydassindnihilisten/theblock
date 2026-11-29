// THE BLOCK – Speichern und Laden, Teil A11a: Spieler und Besitz (Ausbau-Läufe der Spur A „Geld und Aufstieg“; Bauzettel docs/plan/bauzettel-spielstand-ab.md).
// Fassung 2 (Lauf 14, nach dem zweiten Prüfer: 16 Befunde, 18 von 18 Varianten grün): Siegel über den Spielstand; Laden nur vor dem ersten Schritt der frischen Welt (sonst rechnet sie
// die Zeit bis zum Spielstand nach); nach dem Vorspulen ein Schritt, damit die 6 Stunden in der alten Welt gerechnet sind; Tagesstände und Sperren (Arbeit, Kleinkram, Geld, Telefon, Flohmarkt),
// Kleidung (Polizei II) und Schutzgeld (Betriebe) im Spielstand; jeder Wert vor dem Schreiben geprüft (Töpfe gegen die Welt), leere Fächer verkaufter Wohnungen nicht im Stand; Überfall hält auf.
// Fassung 1 (Lauf 14, 29.11.2026, Auftrag 2026-11-29-0943-ausbau-a), geschrieben nach der Prüfung test/k3-spielstand.cjs (F73; Ausgangswert „Kern fehlt“).
// „Gespeichert wird wenig: Stadt-Zahlen je Ort, Erinnerung je Viertel, benannte Personen, Besitz. Nicht jede Figur.“ (verbindungen.md, Grundsatz 9). Hier: der Spieler und sein Besitz;
// die Stadt entsteht beim Laden neu aus der Saat (Stadt-Zahlen: Teil A11b). Speichern wie in GTA III bis San Andreas an oder in der eigenen Wohnung, danach 6 Spielstunden später.
// Ein Spielstand ist reines JSON. Laden nur in eine frische Welt gleicher Saat; erst wird jeder Teil geprüft, dann alles geschrieben (abgelehnt heißt: nichts geändert).
// Geld nur über geld.js: was fehlt, kommt als Startgeld (Quelle „start“), was zu viel ist (das Startgeld der frischen Welt), geht an den Entwickler-Abfluss – geld.pruefe() bleibt 0.
// Läuft nicht im Spielschritt. Kein Zufall, kein Code aus alt/. Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (wahlen-a.md).
(function (wurzel) {
  'use strict';
  const H = 3600, TAG = 86400;
  const FASSUNG = 1;
  const REGELN = { uhr_s: 6 * H };   // Speichern rückt die Uhr 6 Spielstunden vor (GTA III bis San Andreas)
  const TEILE = ['uhr', 'geld', 'immobilien', 'betriebe', 'labor', 'aufstieg', 'ware', 'fund', 'kleinkram', 'arbeit', 'sucht', 'rausch', 'telefon', 'flohmarkt', 'polizei'];
  const ganz = v => Number.isInteger(v) && v >= 0;
  const zahl = v => typeof v === 'number' && Number.isFinite(v);
  const hat = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const nach_id = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const zeit = (v, t) => zahl(v) && v <= t;
  const paare = (a, f) => Array.isArray(a) && a.every(x => Array.isArray(x) && x.length === 2 && f(x[0], x[1]));
  // Siegel: FNV-1a über den Spielstand ohne Siegel – ein kaputter oder von Hand geänderter Stand wird abgelehnt
  function siegel(stand) {
    const j = JSON.stringify({ fassung: stand.fassung, saat: stand.saat, t: stand.t, ort: stand.ort, teile: stand.teile }); let h = 0x811C9DC5;
    for (let i = 0; i < j.length; i++) h = Math.imul(h ^ j.charCodeAt(i), 0x01000193) >>> 0;
    return ('0000000' + h.toString(16)).slice(-8);
  }

  class Spielstand {
    // o: T (die Gesamtwelt aus gesamt.js baue oder ein gleich gebautes Objekt der Probe), saat, regeln
    constructor(o) {
      if (!o || !o.T || !o.T.W) throw new Error('Spielstand braucht die Welt T');
      this.T = o.T; this.saat = o.saat ?? 1; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.z = { gespeichert: 0, geladen: 0, abgelehnt: 0 };
    }
    _nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    _stufe() { const P = this.T.P; return P && P.fahndung ? P.fahndung.stufe || 0 : 0; }
    _unterwegs() { const T = this.T; return !!(T.auto || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt)); }
    // an oder in einer eigenen Wohnung: drinnen (Polizei II: Unterschlupf mit der Kennung der Wohnung) oder bis zum Abstand der Immobilien an der Haustür
    _wohnung() {
      const T = this.T, Im = T.Im; if (!Im) return null;
      const d = T.Q && T.Q.drin; if (d && Im.wohnungen.has(d.id) && Im.wohnungen.get(d.id).eigen) return d.id;
      const p = T.W.spieler; if (!p) return null;
      for (const X of Im.wohnungen.values()) if (X.eigen && Math.hypot(X.x - p.x, X.y - p.y) <= Im.R.nah_m) return X.id;
      return null;
    }
    kann(o = {}) {
      const T = this.T;
      if (T.Q && T.Q.gewahrsam) return this._nein('gewahrsam');
      if (this._unterwegs()) return this._nein('unterwegs');
      if (this._stufe() >= 1) return this._nein('gesucht');
      if (T.Ar && T.Ar.schicht) return this._nein('laeuft_schicht');
      if (T.Kk && T.Kk.tagelohn) return this._nein('laeuft_tagelohn');
      if (T.Kk && T.Kk.musik) return this._nein('laeuft_musik');
      if (T.Tf && T.Tf.auftrag) return this._nein('laeuft_auftrag');
      if (T.Fm && T.Fm.eigen) return this._nein('laeuft_stand');
      if (T.Be && T.Be.lauf) return this._nein('laeuft_ueberfall');
      if (!o.entwickler && !this._wohnung()) return this._nein('keine_wohnung');
      return { ok: true };
    }
    speichere(o = {}) {
      const r = this.kann(o); if (!r.ok) return r;
      // 6 Spielstunden vor, dann ein Schritt: die Kerne rechnen die Zeit nach (Mitternacht, Monat, Miete), bevor gelesen wird – die frische Welt beginnt genau dort
      this.T.W.uhr.t += this.R.uhr_s; this.T.W.schritt(); this.z.gespeichert++;
      return { ok: true, stand: this.lies() };
    }
    // ---------- lesen: je Teil die Daten des Spielers (null, wenn der Kern fehlt) ----------
    lies() {
      const T = this.T, p = T.W.spieler || { x: 0, y: 0 }, teile = {};
      for (const k of TEILE) teile[k] = this['_lies_' + k]();
      const S = { fassung: FASSUNG, saat: this.saat, t: T.W.uhr.t, ort: { x: p.x, y: p.y }, teile }; S.siegel = siegel(S); return S;
    }
    _lies_uhr() { return { t: this.T.W.uhr.t }; }
    _lies_geld() {
      const G = this.T.G, Im = this.T.Im; if (!G) return null; const r = [];
      // leere Fächer verkaufter Wohnungen und Häuser bleiben in der Welt stehen – sie gehören nicht in den Stand (zweiter Prüfer, Befund 1)
      const weg = t => Im && !(t.s + t.w) && ((t.id.startsWith('sp:wohnung:') && !Im.eigen(t.id.slice(11))) || (t.id.startsWith('sp:miete:') && !Im.haus_eigen(t.id.slice(9))));
      for (const t of G.toepfe()) if (t.besitzer === 'spieler' && !weg(t)) r.push({ id: t.id, art: t.art, s: t.s, w: t.w });
      const ids = new Set(r.map(t => t.id));
      return { toepfe: r.sort(nach_id), abgehoben: { tag: G.abgehoben.tag, pf: G.abgehoben.pf }, eingezahlt: [...G.eingezahlt.entries()].map(([b, v]) => [b, { tag: v.tag, pf: v.pf }]).sort(),
        rueck: [...G.rueck.entries()].filter(([id]) => ids.has(id)).sort() };
    }
    _lies_immobilien() {
      const Im = this.T.Im; if (!Im) return null;
      return { wohnungen: [...Im.wohnungen.values()].filter(X => X.eigen).map(X => ({ id: X.id, gezahlt_pf: X.gezahlt_pf, verkauft_n: X.verkauft_n || 0 })).sort(nach_id),
        haeuser: [...Im.haeuser.values()].filter(X => X.eigen).map(X => ({ id: X.id, gezahlt_pf: X.gezahlt_pf })).sort(nach_id) };
    }
    _lies_betriebe() { const Be = this.T.Be; if (!Be) return null; return { eigen: Be.eigene.map(s => s.id).sort(), schutz: [...Be.S.values()].filter(s => s.schutz).map(s => [s.id, Object.assign({}, s.schutz)]).sort((a, b) => (a[0] < b[0] ? -1 : 1)) }; }
    _lies_labor() { const La = this.T.La; if (!La) return null; return { labore: [...La.labore.values()].map(L => ({ wohnung: L.wohnung, sorte: L.sorte, lager: L.lager, seit: L.seit, verk: L.verk })).sort((a, b) => (a.wohnung < b.wohnung ? -1 : 1)) }; }
    _lies_aufstieg() {
      const Au = this.T.Au; if (!Au) return null;
      return { ruf: Au.ruf, laden: [...Au.laden.entries()].sort(), schutz: [...Au.schutz].sort(), raub_tag: Au.raub_tag, raub_heute: Au.raub_heute, geschafft: [...Au.geschafft_.entries()].sort() };
    }
    _lies_ware() { const Wa = this.T.Wa; if (!Wa) return null; return { tasche: Object.assign({}, Wa.tasche), ruf_tag: Wa.ruf_tag, ruf_heute: Wa.ruf_heute }; }
    _lies_fund() { const Fd = this.T.Fd; if (!Fd) return null; return { tasche: Fd.tasche.map(s => Object.assign({}, s)), sammlung: [...Fd.sammlung].sort((a, b) => a - b) }; }
    _lies_kleinkram() { const Kk = this.T.Kk; if (!Kk) return null; return { beutel: Kk.beutel, gitarre: !!Kk.gitarre, tagelohn_tag: Kk.tagelohn_tag, platz_tag: Kk.platz_tag, plaetze: Kk.plaetze.map(q => ({ x: q.x, y: q.y, n: q.n })) }; }
    _lies_arbeit() {
      const Ar = this.T.Ar; if (!Ar) return null; const S = Ar.stelle;
      return { stelle: S ? { id: S.id, seit: S.seit, seit_tag: S.seit_tag, schichten: S.schichten, fehl: S.fehl } : null, min_tag: [...Ar.min_tag.entries()].sort((a, b) => a[0] - b[0]), sperre: [...Ar.sperre.entries()].sort(), monat: Ar.monat, monat_pf: Ar.monat_pf };
    }
    _lies_sucht() { const Su = this.T.Su; if (!Su) return null; return { kippen: Su.kippen, letzte: Su.letzte, zaehlt: Su.zaehlt, gelegen: Su.gelegen.slice() }; }
    _lies_telefon() { const Tf = this.T.Tf; if (!Tf) return null; return { pause_f: Tf.pause_f }; }
    _lies_flohmarkt() { const Fm = this.T.Fm; if (!Fm) return null; return { gebuehr_tag: Fm.gebuehr_tag }; }
    _lies_polizei() { const Q = this.T.Q; if (!Q) return null; return { kleidung: Q.kleidung, eigene: Q.eigene, n_kl: Q.n_kl }; }
    _lies_rausch() { const Ra = this.T.Ra; if (!Ra) return null; const c = o => JSON.parse(JSON.stringify(o)); return { letzte: c(Ra.letzte), zeiten: c(Ra.zeiten), abh: c(Ra.abh) }; }
    // ---------- laden: erst alles prüfen, dann alles schreiben ----------
    _frisch() {
      const T = this.T;
      if (T.Im && ([...T.Im.wohnungen.values()].some(X => X.eigen) || [...T.Im.haeuser.values()].some(X => X.eigen))) return false;
      if (T.Be && T.Be.eigene.length) return false;
      if (T.La && T.La.labore.size) return false;
      // vor dem ersten Schritt: sonst rechnet die Welt beim Stellen der Uhr die Zeit bis zum Spielstand nach (Miete, Kassen, Kontoführung – zweiter Prüfer, Befund 3)
      return (T.W.runde || 0) === 0;
    }
    lade(stand) {
      if (!stand || typeof stand !== 'object' || stand.fassung !== FASSUNG) return this._nein('fassung');
      if (stand.saat !== this.saat) return this._nein('andere_welt');
      if (!this._frisch()) return this._nein('nicht_frisch');
      if (!stand.teile || typeof stand.teile !== 'object' || !zahl(stand.t) || !stand.ort || !zahl(stand.ort.x) || !zahl(stand.ort.y)) return this._nein('kaputt:kopf');
      for (const k of TEILE) if (!hat(stand.teile, k)) return this._nein('fehlt:' + k);
      // ein Teil ist null nur, wenn es den Kern in dieser Welt auch nicht gibt; jeder Wert wird vor dem Schreiben geprüft (abgelehnt heißt: nichts geändert)
      for (const k of TEILE) { const d = stand.teile[k]; if (d === null) { if (this['_lies_' + k]() !== null) return this._nein('kaputt:' + k); continue; } let gut = false; try { gut = !!this['_gut_' + k](d, stand); } catch (e) { gut = false; } if (!gut) return this._nein('kaputt:' + k); }
      if (stand.siegel !== siegel(stand)) return this._nein('kaputt:siegel');
      const T = this.T; T.W.uhr.t = stand.t; if (T.W.spieler) { T.W.spieler.x = stand.ort.x; T.W.spieler.y = stand.ort.y; }
      for (const k of TEILE) { const d = stand.teile[k]; if (d !== null) this['_schreibe_' + k](d, stand); }
      this.z.geladen++; return { ok: true };
    }
    // ----- Prüfen je Teil (ohne Seitenwirkung) -----
    _gut_uhr(d, S) { return !!d && d.t === S.t; }
    _gut_geld(d) {
      if (!this.T.G || !d || !Array.isArray(d.toepfe)) return false; const ids = new Set();
      const G = this.T.G, Be = this.T.Be;
      // neu anlegen dürfen sich nur Fächer (Wohnung, Mietshaus, Betrieb) – sonst muss der Topf in der Welt dem Spieler gehören und dieselbe Art haben
      const neu = { 'sp:wohnung:': 'versteck', 'sp:miete:': 'versteck', 'fach:': 'fach', 'wfach:': 'waschfach' };
      for (const t of d.toepfe) {
        if (!t || typeof t.id !== 'string' || typeof t.art !== 'string' || !ganz(t.s) || !ganz(t.w) || ids.has(t.id)) return false;
        const W = G.stand(t.id);
        if (W) { if (W.besitzer !== 'spieler' || W.art !== t.art) return false; }
        else { const v = Object.keys(neu).find(x => t.id.startsWith(x)); if (!v || neu[v] !== t.art) return false; if ((v === 'fach:' || v === 'wfach:') && !(Be && Be.S.has(t.id.slice(v.length)))) return false; }
        if (t.art === 'konto' && t.w) return false; ids.add(t.id);
      }
      if (!ids.has('sp:bar') || !d.abgehoben || !Number.isInteger(d.abgehoben.tag) || !ganz(d.abgehoben.pf)) return false;
      if (!paare(d.eingezahlt, (b, v) => typeof b === 'string' && !!v && Number.isInteger(v.tag) && ganz(v.pf))) return false;
      return paare(d.rueck, (id, pf) => ids.has(id) && ganz(pf));
    }
    _gut_immobilien(d, S) {
      const Im = this.T.Im; if (!Im || !d || !Array.isArray(d.wohnungen) || !Array.isArray(d.haeuser)) return false;
      for (const x of d.wohnungen) if (!x || !Im.wohnungen.has(x.id) || !(ganz(x.gezahlt_pf) && x.gezahlt_pf > 0) || !ganz(x.verkauft_n)) return false;
      for (const x of d.haeuser) if (!x || !Im.haeuser.has(x.id) || !(ganz(x.gezahlt_pf) && x.gezahlt_pf > 0)) return false;
      // jedes Fach gehört zu einer eigenen Wohnung, jedes Mietfach zu einem eigenen Haus
      const G = S.teile.geld; if (G) for (const t of G.toepfe) {
        if (t.id.startsWith('sp:wohnung:') && !d.wohnungen.some(x => 'sp:wohnung:' + x.id === t.id)) return false;
        if (t.id.startsWith('sp:miete:') && !d.haeuser.some(x => 'sp:miete:' + x.id === t.id)) return false; }
      return true;
    }
    _gut_betriebe(d) {
      const Be = this.T.Be; if (!Be || !d || !Array.isArray(d.eigen)) return false;
      if (!(d.eigen.every(id => Be.S.has(id) && Be.kaufbar(id)) && new Set(d.eigen).size === d.eigen.length)) return false;
      return paare(d.schutz, (id, v) => Be.S.has(id) && !d.eigen.includes(id) && !!v && ganz(v.woche_pf) && ganz(v.offen_pf) && Number.isInteger(v.seit));
    }
    _gut_labor(d, S) {
      const La = this.T.La, W = this.T.Wa; if (!La || !d || !Array.isArray(d.labore)) return false;
      const im = S.teile.immobilien; const eigen = new Map(((im && im.wohnungen) || []).map(x => [x.id, x]));
      for (const L of d.labore) { const X = L && eigen.get(L.wohnung); if (!X || L.verk !== X.verkauft_n || !(W && W.sorte(L.sorte)) || !ganz(L.lager) || L.lager > La.R.lager_max || !zahl(L.seit) || L.seit > S.t) return false; }
      return new Set(d.labore.map(L => L.wohnung)).size === d.labore.length;
    }
    _gut_aufstieg(d, S) {
      const Au = this.T.Au, Wi = this.T.Wi; if (!Au || !d || !ganz(d.ruf) || !Number.isInteger(d.raub_tag) || !ganz(d.raub_heute)) return false;
      if (!paare(d.laden, (id, t) => !!Wi && Wi.laeden.has(id) && zeit(t, S.t)) || !Array.isArray(d.schutz) || !d.schutz.every(id => !!Wi && Wi.laeden.has(id))) return false;
      // geschafft: nur bekannte Dinge, je mindestens einmal, und was ein Ding voraussetzt, ist auch geschafft
      const g = new Map(Array.isArray(d.geschafft) ? d.geschafft : []); if (!paare(d.geschafft, (k, n) => hat(Au.R.dinge, k) && ganz(n) && n >= 1)) return false;
      for (const k of g.keys()) { const D = Au.R.dinge[k]; if (D.nach && !g.get(D.nach)) return false; }
      return true;
    }
    _gut_ware(d) {
      const Wa = this.T.Wa; if (!Wa || !d || !d.tasche) return false; let n = 0;
      for (const k of Object.keys(d.tasche)) { if (!Wa.sorte(k) || !ganz(d.tasche[k])) return false; n += d.tasche[k]; }
      return n <= Wa.R.tasche_max && Number.isInteger(d.ruf_tag) && ganz(d.ruf_heute);
    }
    _gut_fund(d) {
      const Fd = this.T.Fd; if (!Fd || !d || !Array.isArray(d.tasche) || !Array.isArray(d.sammlung)) return false;
      return d.tasche.length <= Fd.R.tasche_max && d.tasche.every(s => s && (s.art === 'kram' || s.art === 'tontraeger') && ganz(s.wert_pf)) && d.sammlung.every(n => Number.isInteger(n) && n >= 1 && n <= Fd.R.ton_nr) && new Set(d.sammlung).size === d.sammlung.length;
    }
    _gut_kleinkram(d) {
      const Kk = this.T.Kk; if (!Kk || !d || !ganz(d.beutel) || d.beutel > Kk.R.beutel_max || typeof d.gitarre !== 'boolean' || !Number.isInteger(d.tagelohn_tag)) return false;
      return (d.platz_tag === null || Number.isInteger(d.platz_tag)) && Array.isArray(d.plaetze) && d.plaetze.every(q => q && zahl(q.x) && zahl(q.y) && ganz(q.n));
    }
    _gut_arbeit(d, St) {
      const Ar = this.T.Ar, Wi = this.T.Wi; if (!Ar || !d || !Wi) return false;
      if (!paare(d.min_tag, (tag, m) => Number.isInteger(tag) && ganz(m)) || !paare(d.sperre, (id, t) => Wi.laeden.has(id) && zahl(t)) || !(d.monat === null || Number.isInteger(d.monat)) || !ganz(d.monat_pf)) return false;
      const S = d.stelle; if (S === null) return true;
      const be = St.teile.betriebe; if (be && be.eigen.includes(S.id)) return false;
      return !!S && Wi.laeden.has(S.id) && zeit(S.seit, St.t) && S.seit_tag === Math.floor(S.seit / TAG) && ganz(S.schichten) && ganz(S.fehl);
    }
    _gut_sucht(d, S) {
      const Su = this.T.Su; if (!Su || !d || !ganz(d.kippen) || d.kippen > Su.R.max || !zeit(d.letzte, S.t) || !zahl(d.zaehlt) || d.zaehlt > d.letzte) return false;
      return Array.isArray(d.gelegen) && d.gelegen.every(x => zahl(x) && x <= d.letzte && d.letzte - x < Su.R.rueckfall_s);
    }
    _gut_rausch(d, S) {
      const Ra = this.T.Ra; if (!Ra || !d || !d.letzte || !d.zeiten || !d.abh) return false;
      for (const k of Object.keys(Ra.R.sorten)) {
        if (!hat(d.letzte, k) || !(d.letzte[k] === null || zeit(d.letzte[k], S.t)) || !Array.isArray(d.zeiten[k]) || typeof d.abh[k] !== 'boolean') return false;
        const Z = d.zeiten[k]; if (!Z.every((x, i) => zeit(x, S.t) && (i === 0 || x > Z[i - 1]))) return false;
        if ((d.abh[k] || Z.length) && !Ra.R.sorten[k].gew) return false;
      }
      return true;
    }
    _gut_telefon(d) { return !!this.T.Tf && !!d && (d.pause_f === null || zahl(d.pause_f)); }
    _gut_flohmarkt(d) { return !!this.T.Fm && !!d && (d.gebuehr_tag === null || Number.isInteger(d.gebuehr_tag)); }
    _gut_polizei(d) { return !!this.T.Q && !!d && typeof d.kleidung === 'string' && typeof d.eigene === 'string' && ganz(d.n_kl);
    }
    // ----- Schreiben je Teil -----
    _schreibe_uhr() {}
    _schreibe_geld(d) {
      const G = this.T.G, soll = new Map(d.toepfe.map(t => [t.id, t]));
      for (const t of d.toepfe) G.topf(t.id, t.art, 'spieler');
      for (const t of [...G.toepfe()].filter(x => x.besitzer === 'spieler')) {
        const z = soll.get(t.id) || { s: 0, w: 0 };
        if (t.s > z.s) G.vernichte(t.id, t.s - z.s, 'entwickler', { wie: 'nur_sauber' });
        if (t.w > z.w) G.vernichte(t.id, t.w - z.w, 'entwickler', { wie: 'nur_schwarz' });
        if (z.s > t.s) G.schoepfe(t.id, z.s - t.s, 's', 'start');
        if (z.w > t.w) G.schoepfe(t.id, z.w - t.w, 'w', 'start');
      }
      // Tagesstände am Automaten und am Schalter, Rückstand der Kontoführung
      G.abgehoben = { tag: d.abgehoben.tag, pf: d.abgehoben.pf }; G.eingezahlt = new Map(d.eingezahlt.map(([b, v]) => [b, { tag: v.tag, pf: v.pf }]));
      for (const [id, pf] of d.rueck) { if (pf) G.rueck.set(id, pf); else G.rueck.delete(id); }
    }
    _schreibe_immobilien(d) {
      const Im = this.T.Im;
      for (const x of d.wohnungen) { const X = Im.wohnungen.get(x.id); X.eigen = true; X.gezahlt_pf = x.gezahlt_pf; X.verkauft_n = x.verkauft_n; }
      for (const x of d.haeuser) { const X = Im.haeuser.get(x.id); X.eigen = true; X.gezahlt_pf = x.gezahlt_pf; Im.vermietet.set(X.haus, Im.mietfach(x.id)); }
    }
    _schreibe_betriebe(d) {
      const Be = this.T.Be, G = this.T.G;
      for (const id of d.eigen) { const s = Be.S.get(id); s.eigen = true; s.schutz = null; Be.eigene.push(s); if (G) G.betrieb_an(id); }
      for (const [id, v] of d.schutz) Be.S.get(id).schutz = Object.assign({}, v);
    }
    _schreibe_labor(d) { const La = this.T.La; for (const L of d.labore) La.labore.set(L.wohnung, { wohnung: L.wohnung, sorte: L.sorte, lager: L.lager, seit: L.seit, verk: L.verk }); }
    _schreibe_aufstieg(d) {
      const Au = this.T.Au; Au.ruf = d.ruf; Au.laden = new Map(d.laden); Au.schutz = new Set(d.schutz); Au.raub_tag = d.raub_tag; Au.raub_heute = d.raub_heute; Au.geschafft_ = new Map(d.geschafft);
      // Zähler fremder Kerne (Überfälle, Beute) gehören der neuen Welt: beim nächsten Schritt neu als Ausgangswert
      Au.beute0 = null; Au.ue0 = null; Au.ub0 = null; Au.um = null;
    }
    _schreibe_ware(d) { const Wa = this.T.Wa; for (const k of Object.keys(Wa.tasche)) Wa.tasche[k] = d.tasche[k] || 0; Wa.ruf_tag = d.ruf_tag; Wa.ruf_heute = d.ruf_heute; Wa.fest0 = null; }
    _schreibe_fund(d) { const Fd = this.T.Fd; Fd.tasche = d.tasche.map(s => Object.assign({}, s)); Fd.sammlung = new Set(d.sammlung); }
    _schreibe_kleinkram(d) { const Kk = this.T.Kk; Kk.beutel = d.beutel; Kk.gitarre = d.gitarre; Kk.tagelohn_tag = d.tagelohn_tag; Kk.platz_tag = d.platz_tag; Kk.plaetze = d.plaetze.map(q => ({ x: q.x, y: q.y, n: q.n })); }
    _schreibe_arbeit(d) {
      const Ar = this.T.Ar, S = d.stelle;
      // die Pleiten der neuen Welt als Ausgangswert (sonst gälte eine Pleite der alten Welt hier als neu)
      Ar.stelle = S ? { id: S.id, seit: S.seit, seit_tag: S.seit_tag, schichten: S.schichten, fehl: S.fehl, pleiten: Ar._pleiten(S.id) } : null;
      Ar.min_tag = new Map(d.min_tag); Ar.sperre = new Map(d.sperre); Ar.monat = d.monat; Ar.monat_pf = d.monat_pf;
    }
    _schreibe_telefon(d) { this.T.Tf.pause_f = d.pause_f; }
    _schreibe_flohmarkt(d) { this.T.Fm.gebuehr_tag = d.gebuehr_tag; }
    _schreibe_polizei(d) { const Q = this.T.Q; Q.kleidung = d.kleidung; Q.eigene = d.eigene; Q.n_kl = d.n_kl; }
    _schreibe_sucht(d) { const Su = this.T.Su; Su.kippen = d.kippen; Su.letzte = d.letzte; Su.zaehlt = d.zaehlt; Su.gelegen = d.gelegen.slice(); }
    _schreibe_rausch(d) {
      const Ra = this.T.Ra; for (const k of Object.keys(Ra.R.sorten)) { Ra.letzte[k] = d.letzte[k]; Ra.zeiten[k] = d.zeiten[k].slice(); Ra.abh[k] = d.abh[k]; }
    }
  }
  const SP = { Spielstand, FASSUNG, TEILE, REGELN, siegel };
  if (typeof module !== 'undefined' && module.exports) module.exports = SP; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Spielstand3: SP });
})(typeof window !== 'undefined' ? window : globalThis);
