// THE BLOCK – Speichern und Laden, Teil A11a: Spieler und Besitz, Teil A11b: Stadt-Zahlen (Ausbau-Läufe der Spur A „Geld und Aufstieg“; Bauzettel docs/plan/bauzettel-spielstand-ab.md, bauzettel-stadtstand-ab.md).
// Fassung 3 (Lauf 15, 29.11.2026, Auftrag 2026-11-29-1248-ausbau-a), geschrieben nach der Prüfung test/k3-stadtstand.cjs (F73; Ausgangswert „Kern fehlt“): Block stand.stadt mit den Stadt-Zahlen
// (Geld der Stadt, Läden, Häuser, Benannte der Wirtschaft, Betriebe, Erinnerung je Viertel und feste Personen der Leute II, durchwühlte Tonnen, Flaschen, gefragte Benannte, Händler des Flohmarkts).
// Fassung 4 (Lauf 15, nach dem zweiten Prüfer: 20 Befunde, 20 Varianten): Stelle der Arbeit nach dem Laden der Stadt neu an den Pleiten gemessen; Lieferungen gegen „bestellt“, Markt-Topf gegen die Nachfrage,
// leerer Laden gegen seine Felder (ohne Plätze, Kosten, Angestellte, Schutzgeld), Tonträger mit Nummer, Profil mit den Feldern von NPC I, Ablehnungen bis zur Geduld, Tage nicht leer; Kassen, die Polizei II
// erst beim Kauf anlegt, dürfen neu entstehen; „gefragt“ nur von heute; Musik-Nummer (lied_nr) im Kleinkram. Ein Stand ohne stadt (Lauf 14) lädt wie vorher; das Siegel deckt stadt, wenn es da ist. Beförderte Namenlose, Läufer, Autos, Polizei I und Zufallsstränge werden nicht gespeichert („Nicht jede Figur“).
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
  // Lauf 17 (A5c, zweiter Prüfer Befund 17): Fassung 2 – die Kennungen der Wohnungen und Mietshäuser zeigen seit der neuen Verteilung auf andere Häuser; ein Stand von vorher wird abgelehnt
  // Lauf 18 (Befund 12 A12b, nach Vorschlag 30.11., kippbar): Fassung 3 – je Wohnung und Mietshaus der Schwarz-Anteil des Kaufs (der Verkauf zahlt ihn schwarz zurück)
  // Lauf 19 (A7a, zweiter Prüfer Befund 8): Fassung 4 – Teil „kurier“ (Tagesstand: Spieltag und Runden an diesem Tag, Nummer der letzten Runde); sonst gäbe Laden am selben Tag 3 neue Runden
  // MH-M Ü1 (Strang M, 10.12.2026, Auftrag 2026-12-10-0719-ue1, Bauzettel docs/plan/bauzettel-speicherweg-mh.md): Fassung 5 – Block „zusatz“ mit den angemeldeten Kernen
  // (lesen, prüfen, schreiben: Leben, Kesselhaus, Growhaus, Bauen, Fortschritt). Ein Stand der Fassung 4 (ohne zusatz) lädt weiter; die angemeldeten Kerne bleiben dann frisch (W-Ü1-2).
  const FASSUNG = 5, FASSUNGEN = [4, 5];
  // MH-M Ü3: gespeicherte Warenliste auf die heutige abbilden (je Eintrag Index oder -1)
  const warenIndex = (alt, neu) => alt.map((x, i) => (x && x.n !== undefined ? neu.findIndex(y => y.n === x.n) : alt.length === neu.length ? i : -1));
  const REGELN = { uhr_s: 6 * H };   // Speichern rückt die Uhr 6 Spielstunden vor (GTA III bis San Andreas)
  const TEILE = ['uhr', 'geld', 'immobilien', 'betriebe', 'labor', 'aufstieg', 'ware', 'fund', 'kleinkram', 'arbeit', 'sucht', 'rausch', 'telefon', 'kurier', 'flohmarkt', 'polizei'];
  // A11b: Teile des Blocks stadt (je null, wenn der Kern in der Welt fehlt)
  const STADT = ['geld', 'wirtschaft', 'betriebe', 'leute', 'fund', 'kleinkram', 'ware', 'flohmarkt'];
  const ganzab = (v, a) => Number.isInteger(v) && v >= a;
  const profil_gut = p => !!p && typeof p === 'object' && typeof p.gruppe === 'string' && typeof p.frau === 'boolean' && ['jung', 'mittel', 'alt'].includes(p.alter) && ['angst', 'jaehzorn', 'gesetz'].every(k => zahl(p[k]) && p[k] >= 0 && p[k] <= 100);
  const schl = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  const ganz = v => Number.isInteger(v) && v >= 0;
  const zahl = v => typeof v === 'number' && Number.isFinite(v);
  const hat = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const nach_id = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const zeit = (v, t) => zahl(v) && v <= t;
  const paare = (a, f) => Array.isArray(a) && a.every(x => Array.isArray(x) && x.length === 2 && f(x[0], x[1]));
  // Siegel: FNV-1a über den Spielstand ohne Siegel – ein kaputter oder von Hand geänderter Stand wird abgelehnt
  function siegel(stand) {
    const k = { fassung: stand.fassung, saat: stand.saat, t: stand.t, ort: stand.ort, teile: stand.teile };
    // A11b: die Stadt gehört zum Siegel, wenn der Stand sie trägt (Stände aus Lauf 14 ohne stadt behalten ihr Siegel)
    if (hat(stand, 'stadt')) k.stadt = stand.stadt;
    // MH-M Ü1: die angemeldeten Kerne gehören zum Siegel, wenn der Stand sie trägt
    if (hat(stand, 'zusatz') && !SP._siegel_ohne_zusatz) k.zusatz = stand.zusatz;
    const j = JSON.stringify(k); let h = 0x811C9DC5;
    for (let i = 0; i < j.length; i++) h = Math.imul(h ^ j.charCodeAt(i), 0x01000193) >>> 0;
    return ('0000000' + h.toString(16)).slice(-8);
  }

  class Spielstand {
    // o: T (die Gesamtwelt aus gesamt.js baue oder ein gleich gebautes Objekt der Probe), saat, regeln
    constructor(o) {
      if (!o || !o.T || !o.T.W) throw new Error('Spielstand braucht die Welt T');
      this.T = o.T; this.saat = o.saat ?? 1; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.z = { gespeichert: 0, geladen: 0, abgelehnt: 0 };
      this.zusatz = new Map();   // MH-M Ü1: name → { lies(), pruefe(d), schreibe(d), neu?(), quelle? }
    }
    // ---------- MH-M Ü1: Anmeldung der Kerne mit Zustand (ein Speicherweg) ----------
    anmelden(name, teil) {
      if (typeof name !== 'string' || !name || !teil || typeof teil.lies !== 'function' || typeof teil.pruefe !== 'function' || typeof teil.schreibe !== 'function') throw new Error('Spielstand.anmelden: name, lies, pruefe, schreibe');
      this.zusatz.set(name, teil); return this;
    }
    // ein Kern mit zustand_lies / zustand_pruefe / zustand_schreibe (basis.js, growhaus.js, bauen.js, leben.js)
    anmelden_kern(name, kern, neu) {
      return this.anmelden(name, { quelle: kern, lies: () => kern.zustand_lies(), pruefe: d => !!kern.zustand_pruefe(d), schreibe: d => kern.zustand_schreibe(d), neu: neu || null });
    }
    abmelden(name) { this.zusatz.delete(name); return this; }
    angemeldet() { return [...this.zusatz.keys()]; }
    // Kerne mit Zustand (zustand_lies) in der Welt T oder unter den Systemen der Welt, die nicht angemeldet sind – soll leer sein (Prüfung SW1, SW6)
    // streng (zweiter Prüfer Ü1, Befund 3): auch Kerne mit Spielerzustand ohne zustand_lies, die noch keinen Teil haben (OFFEN – Autos, Inventar)
    fehlende(o = {}) {
      const da = new Set([...this.zusatz.values()].map(t => t.quelle).filter(Boolean)), f = [], T = this.T, gesehen = new Set();
      for (const k of Object.keys(T)) { let o; try { o = T[k]; } catch (e) { continue; } if (o && typeof o === 'object' && typeof o.zustand_lies === 'function' && !gesehen.has(o)) { gesehen.add(o); if (!da.has(o)) f.push('T.' + k); } }
      for (const e of (T.W.systeme || [])) if (e.s && typeof e.s.zustand_lies === 'function' && !gesehen.has(e.s)) { gesehen.add(e.s); if (!da.has(e.s)) f.push('W.' + e.name); }
      if (o.streng) for (const [name, k] of OFFEN) if (T[k] && !this.zusatz.has(name)) f.push(name + ' (T.' + k + ')');
      return f;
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
      // AUSBAU-A (Lauf 18, A7a): eine Kurier-Runde läuft – erst zu Ende bringen oder aufgeben (wie der Telefon-Auftrag)
      if (T.Ku && T.Ku.runde) return this._nein('laeuft_kurier');
      if (T.Fm && T.Fm.eigen) return this._nein('laeuft_stand');
      if (T.Be && T.Be.lauf) return this._nein('laeuft_ueberfall');
      // MH-M K1 (Strang M, 09.12.2026, Auftrag 2026-12-09-1619-k1): im Kesselhaus (Basis, basis.js) am Bett gilt wie die eigene Wohnung (K1b: nur am Bett, W-K1-3; zweiter Prüfer K1b, Befund 6)
      if (!o.entwickler && !this._wohnung() && !(T.Ba && T.Ba.stelle('bett'))) return this._nein('keine_wohnung');
      return { ok: true };
    }
    speichere(o = {}) {
      const r = this.kann(o); if (!r.ok) return r;
      // 6 Spielstunden vor, dann ein Schritt: die Kerne rechnen die Zeit nach (Mitternacht, Monat, Miete), bevor gelesen wird – die frische Welt beginnt genau dort
      { const W = this.T.W; if (typeof W.springe === 'function') W.springe(this.R.uhr_s); else { W.uhr.t += this.R.uhr_s; W.schritt(); } } this.z.gespeichert++;   // MH-M Ü2: über die Zeitsprung-Regel
      return { ok: true, stand: this.lies() };
    }
    // ---------- lesen: je Teil die Daten des Spielers (null, wenn der Kern fehlt) ----------
    lies() {
      const T = this.T, p = T.W.spieler || { x: 0, y: 0 }, teile = {};
      for (const k of TEILE) teile[k] = this['_lies_' + k]();
      const S = { fassung: FASSUNG, saat: this.saat, t: T.W.uhr.t, ort: { x: p.x, y: p.y }, teile };
      // A11b: Stadt-Zahlen
      const stadt = {}; for (const k of STADT) stadt[k] = this['_sl_' + k](); S.stadt = stadt;
      // MH-M Ü1: angemeldete Kerne (Kopie über JSON: der Stand ist reines JSON)
      const zu = {}; for (const [k, t] of this.zusatz) zu[k] = JSON.parse(JSON.stringify(t.lies())); S.zusatz = zu;
      S.siegel = siegel(S); return S;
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
      return { wohnungen: [...Im.wohnungen.values()].filter(X => X.eigen).map(X => ({ id: X.id, gezahlt_pf: X.gezahlt_pf, schwarz_pf: X.schwarz_pf || 0, verkauft_n: X.verkauft_n || 0 })).sort(nach_id),
        haeuser: [...Im.haeuser.values()].filter(X => X.eigen).map(X => ({ id: X.id, gezahlt_pf: X.gezahlt_pf, schwarz_pf: X.schwarz_pf || 0 })).sort(nach_id) };
    }
    _lies_betriebe() { const Be = this.T.Be; if (!Be) return null; return { eigen: Be.eigene.map(s => s.id).sort(), schutz: [...Be.S.values()].filter(s => s.schutz).map(s => [s.id, Object.assign({}, s.schutz)]).sort((a, b) => (a[0] < b[0] ? -1 : 1)) }; }
    _lies_labor() { const La = this.T.La; if (!La) return null; return { labore: [...La.labore.values()].map(L => ({ wohnung: L.wohnung, sorte: L.sorte, lager: L.lager, seit: L.seit, verk: L.verk })).sort((a, b) => (a.wohnung < b.wohnung ? -1 : 1)) }; }
    _lies_aufstieg() {
      const Au = this.T.Au; if (!Au) return null;
      return { ruf: Au.ruf, laden: [...Au.laden.entries()].sort(), schutz: [...Au.schutz].sort(), raub_tag: Au.raub_tag, raub_heute: Au.raub_heute, geschafft: [...Au.geschafft_.entries()].sort(),
        // A12b (Lauf 15): Fenster der gleichen Taten und Arten mit Ruf (aufstieg.js Fassung 3); fehlen sie (älterer Kern), bleiben sie leer
        gleich: Au.gleich ? [...Au.gleich.entries()].map(([q, L]) => [q, L.slice()]).sort() : [], arten: Au.arten ? [...Au.arten].sort() : [] };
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
    _lies_kurier() { const Ku = this.T.Ku; if (!Ku) return null; return { tag: Ku.tag, n_tag: Ku.n_tag, nr: Ku.nr }; }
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
      // MH-M Ü1b (zweiter Prüfer Befund 5): schon geladene eigene Wagen oder Ausrüstung – dann ist die Welt nicht mehr frisch (kein zweites Laden in Runde 0)
      if (!SP._doppelt) for (const k of ['autos', 'inventar']) { const t = this.zusatz.get(k), q = t && t.quelle; if (q && ((q.besitz && q.besitz.length) || (q.getragen && (q.getragen.length || q.tasche || q.lagerung.size)))) return false; }
      return (T.W.runde || 0) === 0;
    }
    lade(stand) {
      if (!stand || typeof stand !== 'object' || !FASSUNGEN.includes(stand.fassung) || (SP._nur5 && stand.fassung !== FASSUNG)) return this._nein('fassung');
      if (stand.saat !== this.saat) return this._nein('andere_welt');
      if (!this._frisch()) return this._nein('nicht_frisch');
      if (!stand.teile || typeof stand.teile !== 'object' || !zahl(stand.t) || !stand.ort || !zahl(stand.ort.x) || !zahl(stand.ort.y)) return this._nein('kaputt:kopf');
      for (const k of TEILE) if (!hat(stand.teile, k)) return this._nein('fehlt:' + k);
      // ein Teil ist null nur, wenn es den Kern in dieser Welt auch nicht gibt; jeder Wert wird vor dem Schreiben geprüft (abgelehnt heißt: nichts geändert)
      for (const k of TEILE) { const d = stand.teile[k]; if (d === null) { if (this['_lies_' + k]() !== null) return this._nein('kaputt:' + k); continue; } let gut = false; try { gut = !!this['_gut_' + k](d, stand); } catch (e) { gut = false; } if (!gut) return this._nein('kaputt:' + k); }
      // A11b: die Stadt (wenn der Stand sie trägt) – ebenso erst ganz geprüft
      const mitStadt = hat(stand, 'stadt');
      if (mitStadt) {
        const Z = stand.stadt; if (!Z || typeof Z !== 'object' || Array.isArray(Z)) return this._nein('kaputt:stadt');
        for (const k of STADT) if (!hat(Z, k)) return this._nein('fehlt:stadt.' + k);
        for (const k of STADT) { const d = Z[k]; if (d === null) { if (this['_sl_' + k]() !== null) return this._nein('kaputt:stadt.' + k); continue; } let gut = false; try { gut = !!this['_sg_' + k](d, stand); } catch (e) { gut = false; } if (!gut) return this._nein('kaputt:stadt.' + k); }
        let gut = false; try { gut = this._sg_quer(Z, stand); } catch (e) { gut = false; } if (!gut) return this._nein('kaputt:stadt.quer');
      }
      // MH-M Ü1: angemeldete Kerne – Fassung 5 trägt jeden angemeldeten Kern und keinen fremden; jeder Teil erst geprüft (abgelehnt heißt: nichts geändert)
      const mitZusatz = stand.fassung >= 5;
      if (mitZusatz) {
        const Z = stand.zusatz; if (!Z || typeof Z !== 'object' || Array.isArray(Z)) return this._nein('kaputt:zusatz');
        for (const k of Object.keys(Z)) if (!this.zusatz.has(k)) return this._nein('kaputt:zusatz.' + k);
        for (const [k, t] of this.zusatz) if (!hat(Z, k) && !(t.nachgereicht && !SP._nachgereicht_aus)) return this._nein('fehlt:zusatz.' + k);   // MH-M Ü1b: später angemeldete Teile dürfen fehlen (W-Ü1b-2)
        for (const [k, t] of this.zusatz) { if (!hat(Z, k)) continue; let gut = false; try { gut = !!t.pruefe(Z[k]); } catch (e) { gut = false; } if (!gut) return this._nein('kaputt:zusatz.' + k); }
      } else if (hat(stand, 'zusatz')) return this._nein('kaputt:zusatz');
      if (stand.siegel !== siegel(stand)) return this._nein('kaputt:siegel');
      const T = this.T, auf0 = T.Wi ? new Map([...T.Wi.laeden.values()].map(L => [L.id, L.auf])) : new Map();
      T.W.uhr.t = stand.t; if (T.W.spieler) { T.W.spieler.x = stand.ort.x; T.W.spieler.y = stand.ort.y; }
      for (const k of TEILE) { const d = stand.teile[k]; if (d !== null) this['_schreibe_' + k](d, stand); }
      if (mitStadt) for (const k of STADT) { const d = stand.stadt[k]; if (d !== null) this['_ss_' + k](d, stand, auf0); }
      // die Stelle der Arbeit misst Pleiten an der Zahl der Betriebe – nach dem Laden der Stadt neu als Ausgangswert (sonst gälte eine gespeicherte Pleite als neu – zweiter Prüfer, Befund 1)
      if (mitStadt && T.Ar && T.Ar.stelle) T.Ar.stelle.pleiten = T.Ar._pleiten(T.Ar.stelle.id);
      // MH-M Ü1: zuletzt die angemeldeten Kerne (sie lesen Geld, Waffen, Ware der geladenen Welt); ohne zusatz (Fassung 4) bleiben sie frisch
      // zweiter Prüfer Ü1, Befund 10: lehnt ein Teil das Schreiben trotz bestandener Prüfung ab, steht es im Ergebnis (ok bleibt: die übrigen Teile sind geschrieben)
      const warn = [];
      for (const [k, t] of this.zusatz) { if (mitZusatz && hat(stand.zusatz, k)) { const w = t.schreibe(JSON.parse(JSON.stringify(stand.zusatz[k]))); if (w && w.ok === false) warn.push(k); } else if (t.neu) t.neu(); }
      if (warn.length) { this.z.geladen++; return { ok: true, warnung: warn }; }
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
      // Fassung 3: Schwarz-Anteil ganz, nicht negativ, höchstens der Preis
      const swok = x => ganz(x.schwarz_pf) && x.schwarz_pf <= x.gezahlt_pf;
      for (const x of d.wohnungen) if (!x || !Im.wohnungen.has(x.id) || !(ganz(x.gezahlt_pf) && x.gezahlt_pf > 0) || !swok(x) || !ganz(x.verkauft_n)) return false;
      for (const x of d.haeuser) if (!x || !Im.haeuser.has(x.id) || !(ganz(x.gezahlt_pf) && x.gezahlt_pf > 0) || !swok(x)) return false;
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
      // A12b: Fenster je Art (Zeiten bis zum Spielstand, aufsteigend) und Arten (Namen, keine doppelt); fehlen sie in einem Stand aus Lauf 14, gelten sie als leer
      const gl = d.gleich === undefined ? [] : d.gleich, ar = d.arten === undefined ? [] : d.arten;
      if (!paare(gl, (q, L) => typeof q === 'string' && Array.isArray(L) && L.every((x, i) => zeit(x, S.t) && (i === 0 || x >= L[i - 1]))) || !Array.isArray(ar) || !ar.every(q => typeof q === 'string') || new Set(ar).size !== ar.length) return false;
      // Lauf 17 (zweiter Prüfer A12b, Befund 9): nur Arten, die der Kern vergibt – die vier eigenen Namen (aufstieg.js _plus) und die Quellen aus den Regeln; Fenster nur für Arten mit Abnahme
      // (sonst schaltet ein erfundener Name die Vielfalt der Stufen frei)
      { const Q = new Set(['ueberfall', 'schutzgeld', 'raub', 'heist'].concat(Object.keys(Au.R.quellen || {}))), GQ = new Set(Au.R.gleich_quellen || []);
        if (!ar.every(q => Q.has(q)) || !gl.every(([q]) => GQ.has(q))) return false; }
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
    _gut_kurier(d) { const Ku = this.T.Ku; return !!Ku && !!d && Number.isInteger(d.tag) && d.tag >= -1 && Number.isInteger(d.n_tag) && d.n_tag >= 0 && d.n_tag <= Ku.R.runden_tag && ganz(d.nr); }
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
      for (const x of d.wohnungen) { const X = Im.wohnungen.get(x.id); X.eigen = true; X.gezahlt_pf = x.gezahlt_pf; X.schwarz_pf = x.schwarz_pf; X.verkauft_n = x.verkauft_n; }
      for (const x of d.haeuser) { const X = Im.haeuser.get(x.id); X.eigen = true; X.gezahlt_pf = x.gezahlt_pf; X.schwarz_pf = x.schwarz_pf; Im.vermietet.set(X.haus, Im.mietfach(x.id)); }
    }
    _schreibe_betriebe(d) {
      const Be = this.T.Be, G = this.T.G;
      for (const id of d.eigen) { const s = Be.S.get(id); s.eigen = true; s.schutz = null; Be.eigene.push(s); if (G) G.betrieb_an(id); }
      for (const [id, v] of d.schutz) Be.S.get(id).schutz = Object.assign({}, v);
    }
    _schreibe_labor(d) { const La = this.T.La; for (const L of d.labore) La.labore.set(L.wohnung, { wohnung: L.wohnung, sorte: L.sorte, lager: L.lager, seit: L.seit, verk: L.verk }); }
    _schreibe_aufstieg(d) {
      const Au = this.T.Au; Au.ruf = d.ruf; Au.laden = new Map(d.laden); Au.schutz = new Set(d.schutz); Au.raub_tag = d.raub_tag; Au.raub_heute = d.raub_heute; Au.geschafft_ = new Map(d.geschafft);
      if (Au.gleich) { Au.gleich = new Map((d.gleich || []).map(([q, L]) => [q, L.slice()])); Au.arten = new Set(d.arten || []); Au.fest0 = null; }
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
    _schreibe_kurier(d) { const Ku = this.T.Ku; Ku.tag = d.tag; Ku.n_tag = d.n_tag; Ku.nr = d.nr; }
    _schreibe_flohmarkt(d) { this.T.Fm.gebuehr_tag = d.gebuehr_tag; }
    _schreibe_polizei(d) { const Q = this.T.Q; Q.kleidung = d.kleidung; Q.eigene = d.eigene; Q.n_kl = d.n_kl; }
    _schreibe_sucht(d) { const Su = this.T.Su; Su.kippen = d.kippen; Su.letzte = d.letzte; Su.zaehlt = d.zaehlt; Su.gelegen = d.gelegen.slice(); }
    _schreibe_rausch(d) {
      const Ra = this.T.Ra; for (const k of Object.keys(Ra.R.sorten)) { Ra.letzte[k] = d.letzte[k]; Ra.zeiten[k] = d.zeiten[k].slice(); Ra.abh[k] = d.abh[k]; }
    }
    // ================= A11b: Stadt-Zahlen (Lauf 15) =================
    _heute() { return Math.floor(this.T.W.uhr.t / TAG); }
    // feste Personen der Leute II (ohne Leute II gibt es keine Benannten mit Kennung beim Ticken, ware.js kunde_aus_npc2)
    _fest() { const T = this.T; return T.N2 ? T.N2.pers : new Map(); }
    // ----- lesen -----
    _sl_geld() {
      const G = this.T.G; if (!G) return null; const r = [];
      for (const t of G.toepfe()) if (t.besitzer !== 'spieler') r.push([t.id, t.s, t.w]);
      return { toepfe: r.sort(schl), monat: G.monat };
    }
    _sl_wirtschaft() {
      const W = this.T.Wi; if (!W) return null;
      const laeden = [...W.laeden.values()].map(L => ({ id: L.id, auf: L.auf ? 1 : 0, ap: L.ap, miete_pf: L.miete_pf, fix_pf: L.fix_pf, nachfrage: L.nachfrage, tag: L.tag, mon: L.mon,
        z: { tage: L.z.tage, monate: L.z.monate, umsatz_pf: L.z.umsatz_pf, verpasst_pf: L.z.verpasst_pf, not: L.z.not },
        ware: L.ware.map(x => ({ n: x.n, bestand: x.bestand, soll: x.soll, absatz: x.absatz, verkauft: x.verkauft, bestellt: x.bestellt, heute: x.heute })), benannte: L.benannte.map(B => B.id) }));
      return { minute: W.minute, monat: W.monat, poolAnteil: W.poolAnteil, lieferungen: W.lieferungen.map(e => [e.mm, e.L.id, e.i, e.menge]), laeden,
        haeuser: W.haeuser.map(H_ => [H_.id, H_.tag, H_.mon, H_.z.tage, H_.z.monate]), benannte: W.benannte.map(B => ({ id: B.id, arbeit: B.arbeit ? B.arbeit.id : null, mon: B.mon, monate: B.z.monate })) };
    }
    _sl_betriebe() {
      const Be = this.T.Be; if (!Be) return null;
      return { tag: Be.tag, S: [...Be.S.values()].map(s => ({ id: s.id, stand: s.stand, not_tage: s.not_tage, leer_seit: s.leer_seit, pleiten: s.pleiten, vorsichtig_bis: s.vorsichtig_bis, ueberfall_mm: s.ueberfall_mm,
        u_vor: s.u_vor, u_basis: s.u_basis, t_basis: s.t_basis, orig: s.orig ? { ap: s.orig.ap, miete_pf: s.orig.miete_pf, fix_pf: s.orig.fix_pf, benannte: s.orig.benannte.map(B => B.id) } : null })) };
    }
    _sl_leute() {
      const N = this.T.N2; if (!N) return null; const c = o => JSON.parse(JSON.stringify(o));
      // nur feste Personen der Daten; Beförderte (N…) werden nach dem Laden wieder Namenlose – ihr Weitersagen fällt mit weg
      const personen = [...N.ben.values()].filter(r => !r.neu && N.pers.has(r.id)).map(r => ({ id: r.id, mag: r.mag, t_mag: r.t_mag, letzter: c(r.letzter), kennt: r.kennt, hoerensagen: r.hoerensagen,
        schweigt_bis: r.schweigt_bis, gruss_tag: r.gruss_tag, bezeugt: c(r.bezeugt), leer_bis: r.leer_bis, profil: c(r.profil) })).sort((a, b) => (a.id < b.id ? -1 : 1));
      return { tag: N.tag, geruecht: N.geruecht.slice(), weitersagen: N.weitersagen.filter(x => N.pers.has(x[0])).map(x => x.slice()), personen };
    }
    _sl_fund() { const Fd = this.T.Fd; if (!Fd) return null; return { offen: [...Fd.offen.entries()].map(([id, S]) => [id, JSON.parse(JSON.stringify(S))]).sort(schl) }; }
    _sl_kleinkram() { const Kk = this.T.Kk; if (!Kk) return null; return { tag: Kk.tag, lied_nr: Kk.lied_nr, stellen: Kk.stellen.map(q => [q.id, q.n]) }; }
    _sl_ware() { const Wa = this.T.Wa; if (!Wa) return null; const P = this._fest(); const h = this._heute(); return { gefragt: [...Wa.gefragt.entries()].filter(([k, t]) => P.has(k) && t === h).sort(schl) }; }
    _sl_flohmarkt() {
      const Fm = this.T.Fm; if (!Fm) return null;
      // Händler gelten nur am eigenen Tag (danach legt der Kern sie neu an) – ein Stand vom Vortag wird nicht gespeichert
      if (Fm.H_tag !== this._heute()) return { tag: null, H: [] };
      return { tag: Fm.H_tag, H: [...Fm.H.entries()].map(([id, h]) => [id, h.abgelehnt, h.waren.map(s => [s.preis_pf, !!s.weg])]).sort(schl) };
    }
    // ----- prüfen (ohne Seitenwirkung) -----
    _sg_geld(d) {
      const G = this.T.G; if (!G || !d || !Array.isArray(d.toepfe)) return false;
      // genau die Töpfe der Stadt in dieser Welt (alle entstehen beim Bau, Bauzettel Annahme 1), keiner doppelt, keiner des Spielers
      const soll = new Set(); for (const t of G.toepfe()) if (t.besitzer !== 'spieler') soll.add(t.id);
      // neu entstehen darf nur eine Kasse, die Polizei II erst beim Kauf anlegt (polizei2.js: Kleider, Lackierer – zweiter Prüfer, Befund 9); jeder Topf dieser Welt muss im Stand sein
      const Q = this.T.Q, ort = Q && Q.D ? new Set([...(Q.D.klamotten || []), ...(Q.D.werkstaetten || [])].map(x => x.id)) : new Set();
      // MH-M K3b: auch die Person beim Amt (bauen.js legt person:amt erst beim Schmieren an) – sonst ist jeder Stand nach dem Schmieren in einer frischen Welt „kaputt:stadt.geld“ (Welttest BW6)
      const SPAET = ['person:amt'];
      const neu = id => (id.startsWith('kasse:') && !G.stand(id) && ort.has(id.slice(6))) || (SPAET.includes(id) && !G.stand(id));
      const da = new Set();
      for (const x of d.toepfe) { if (!Array.isArray(x) || x.length !== 3 || !(soll.has(x[0]) || neu(x[0])) || da.has(x[0]) || !ganz(x[1]) || !ganz(x[2])) return false; const t = G.stand(x[0]); if (t && t.art === 'konto' && x[2]) return false; da.add(x[0]); }
      for (const id of soll) if (!da.has(id) && !SPAET.includes(id)) return false;   // MH-M K3b: ein Stand von vor dem Schmieren darf person:amt nicht kennen
      return Number.isInteger(d.monat);
    }
    _sg_wirtschaft(d, S) {
      const W = this.T.Wi; if (!W || !d || !Array.isArray(d.laeden) || !Array.isArray(d.haeuser) || !Array.isArray(d.benannte) || !Array.isArray(d.lieferungen)) return false;
      const mm = Math.floor(S.t / 60), heute = Math.floor(S.t / TAG), mon = Math.floor(heute / W.T.monat_tage);
      if (!(Number.isInteger(d.minute) && d.minute <= mm) || !(Number.isInteger(d.monat) && d.monat >= 0 && d.monat <= mon) || !(zahl(d.poolAnteil) && d.poolAnteil >= 0 && d.poolAnteil <= 1)) return false;
      const LL = [...W.laeden.values()]; if (d.laeden.length !== LL.length) return false;
      const BB = W.benannte; if (d.benannte.length !== BB.length) return false;
      const arbeit = new Map(); for (let i = 0; i < BB.length; i++) { const b = d.benannte[i]; if (!b || b.id !== BB[i].id || !(b.arbeit === null || W.laeden.has(b.arbeit)) || !ganzab(b.mon, 0) || b.mon > mon || !ganz(b.monate)) return false; arbeit.set(b.id, b.arbeit); }
      const gesehen = new Set();
      for (let i = 0; i < LL.length; i++) {
        const l = d.laeden[i], L = LL[i]; if (!l || l.id !== L.id || !(l.auf === 0 || l.auf === 1)) return false;
        for (const k of ['ap', 'miete_pf', 'fix_pf', 'nachfrage']) if (!ganz(l[k])) return false;
        if (!ganzab(l.tag, -1) || l.tag > heute || !ganzab(l.mon, 0) || l.mon > mon || !l.z) return false;
        for (const k of ['tage', 'monate', 'umsatz_pf', 'verpasst_pf', 'not']) if (!ganz(l.z[k])) return false;
        if (!Array.isArray(l.ware)) return false;   // MH-M Ü3: andere Warenliste (Stand vor Ü3) lädt über warenIndex (Name, sonst gleiche Länge; sonst bleibt die Ware frisch)
        for (const x of l.ware) { if (!x || !(zahl(x.absatz) && x.absatz >= 0)) return false; for (const k of ['bestand', 'soll', 'verkauft', 'bestellt', 'heute']) if (!ganz(x[k])) return false; }
        // Angestellte: jeder Benannte höchstens in einem Laden, und sein Arbeitsplatz ist genau dieser Laden
        if (!Array.isArray(l.benannte)) return false; for (const id of l.benannte) { if (!arbeit.has(id) || gesehen.has(id) || arbeit.get(id) !== L.id) return false; gesehen.add(id); }
      }
      for (const [id, a] of arbeit) if (a !== null && !gesehen.has(id)) return false;
      const HH = W.haeuser; if (d.haeuser.length !== HH.length) return false;
      for (let i = 0; i < HH.length; i++) { const h = d.haeuser[i]; if (!Array.isArray(h) || h.length !== 5 || h[0] !== HH[i].id || !ganzab(h[1], -1) || h[1] > heute || !ganzab(h[2], 0) || h[2] > mon || !ganz(h[3]) || !ganz(h[4])) return false; }
      // jede Lieferung gehört zu genau einer bestellten Ware (Menge = bestellt), jede bestellte Ware hat ihre Lieferung (wirtschaft.js: bestellt = Menge, beim Liefern 0 – zweiter Prüfer, Befund 2)
      { const offen = new Map(); for (const e of d.lieferungen) { if (!Array.isArray(e) || e.length !== 4) return false; const k = e[1] + '#' + e[2]; if (offen.has(k)) return false; offen.set(k, e[3]); }
        for (const l of d.laeden) for (let i = 0; i < l.ware.length; i++) { const m = offen.get(l.id + '#' + i); if (l.ware[i].bestellt ? m !== l.ware[i].bestellt : m !== undefined) return false; } }
      let vor = -Infinity; for (const e of d.lieferungen) { if (!Array.isArray(e) || e.length !== 4 || !Number.isInteger(e[0]) || e[0] < vor || !W.laeden.has(e[1]) || !(ganz(e[2]) && e[2] < ((d.laeden.find(l => l.id === e[1]) || W.laeden.get(e[1])).ware.length)) || !(ganz(e[3]) && e[3] > 0)) return false; vor = e[0]; }
      return true;
    }
    _sg_betriebe(d, S) {
      const Be = this.T.Be; if (!Be || !d || !Array.isArray(d.S) || !(Number.isInteger(d.tag) && d.tag <= Math.floor(S.t / TAG))) return false;
      const SS = [...Be.S.values()]; if (d.S.length !== SS.length) return false;
      const ben = this.T.Wi ? new Set(this.T.Wi.benannte.map(B => B.id)) : new Set(), mm = Math.floor(S.t / 60), heute = Math.floor(S.t / TAG);
      for (let i = 0; i < SS.length; i++) {
        const x = d.S[i], s = SS[i]; if (!x || x.id !== s.id || !(x.stand === 'offen' || x.stand === 'leer')) return false;
        if (!ganz(x.not_tage) || !ganzab(x.leer_seit, -1) || x.leer_seit > heute || !ganz(x.pleiten) || !ganzab(x.vorsichtig_bis, -1) || !ganzab(x.ueberfall_mm, -1) || x.ueberfall_mm > mm || !ganz(x.u_vor) || !ganz(x.u_basis) || !ganz(x.t_basis)) return false;
        // leer heißt: ein handelnder Laden nach einer Pleite (mit dem Zustand davor); offen hat keinen
        if (x.stand === 'leer' && (!s.handel || !x.orig || x.leer_seit < 0 || x.pleiten < 1)) return false;
        if (x.stand === 'offen' && x.orig !== null) return false;
        if (x.orig) { const o = x.orig; if (!ganz(o.ap) || !ganz(o.miete_pf) || !ganz(o.fix_pf) || !Array.isArray(o.benannte) || !o.benannte.every(id => ben.has(id)) || new Set(o.benannte).size !== o.benannte.length) return false; }
      }
      return true;
    }
    _sg_leute(d, S) {
      const N = this.T.N2; if (!N || !d || !Array.isArray(d.geruecht) || !Array.isArray(d.weitersagen) || !Array.isArray(d.personen)) return false;
      if (!(Number.isInteger(d.tag) && d.tag <= Math.floor(S.t / TAG))) return false;
      const gmax = N.R.geruecht.max, egr = N.R.erinnerung.grenze;
      if (d.geruecht.length !== N.geruecht.length || !d.geruecht.every(g => zahl(g) && g >= 0 && g <= gmax)) return false;
      if (!d.weitersagen.every(x => Array.isArray(x) && x.length === 3 && N.pers.has(x[0]) && zahl(x[1]) && typeof x[2] === 'string')) return false;
      const ids = new Set();
      for (const r of d.personen) {
        if (!r || !N.pers.has(r.id) || ids.has(r.id)) return false; ids.add(r.id);
        if (!(zahl(r.mag) && Math.abs(r.mag) <= egr) || !zeit(r.t_mag, S.t) || typeof r.kennt !== 'boolean' || typeof r.hoerensagen !== 'boolean' || !zahl(r.schweigt_bis) || !Number.isInteger(r.gruss_tag) || !zahl(r.leer_bis)) return false;
        if (!(r.letzter === null || (r.letzter && typeof r.letzter.art === 'string' && zeit(r.letzter.t, S.t) && Number.isInteger(r.letzter.viertel)))) return false;
        if (!Array.isArray(r.bezeugt) || !r.bezeugt.every(b => b && typeof b.art === 'string' && zeit(b.t, S.t))) return false;
        // Profil wie NPC I es anlegt (npc.js profil: gruppe, frau, alter, angst, jaehzorn, gesetz 0–100 – zweiter Prüfer, Befund 6)
        if (!(r.profil === null || profil_gut(r.profil))) return false;
      }
      return true;
    }
    _sg_fund(d, S) {
      const Fd = this.T.Fd; if (!Fd || !d || !Array.isArray(d.offen)) return false;
      const ids = new Set([...Fd.tonnen, ...Fd.container].map(x => x.id)), da = new Set();
      // Sperrmüll: Kennung „S<Haus>_<Tag>“ an einem bekannten Haus (der Kern legt die Liste aus der Saat neu an und räumt Fremdes ab)
      const sperr = id => { const m = /^S(.+)_(-?\d+)$/.exec(id); return !!m && Fd.tuer_haus.has(m[1]); };
      for (const x of d.offen) {
        if (!Array.isArray(x) || x.length !== 2 || typeof x[0] !== 'string' || da.has(x[0]) || !(ids.has(x[0]) || sperr(x[0]))) return false; da.add(x[0]);
        const o = x[1]; if (!o || !Number.isInteger(o.tag) || !zeit(o.seit, S.t) || !ganz(o.pf) || !Array.isArray(o.rest)) return false;
        // ein Tonträger trägt seine Nummer der Sammlung (fund.js; sonst kommt „undefined“ in die Sammlung – zweiter Prüfer, Befund 5)
        if (!o.rest.every(s => s && (s.art === 'kram' || (s.art === 'tontraeger' && Number.isInteger(s.nr) && s.nr >= 1 && s.nr <= Fd.R.ton_nr)) && ganz(s.wert_pf))) return false;
      }
      return true;
    }
    _sg_kleinkram(d, S) {
      const Kk = this.T.Kk; if (!Kk || !d || !Array.isArray(d.stellen) || d.stellen.length !== Kk.stellen.length || !(Number.isInteger(d.tag) && d.tag <= Math.floor(S.t / TAG)) || !ganz(d.lied_nr)) return false;
      return d.stellen.every((x, i) => Array.isArray(x) && x.length === 2 && x[0] === Kk.stellen[i].id && ganz(x[1]) && x[1] <= Kk.R.liegen_max);
    }
    _sg_ware(d, S) {
      const Wa = this.T.Wa; if (!Wa || !d || !Array.isArray(d.gefragt)) return false; const P = this._fest(), da = new Set();
      for (const x of d.gefragt) { if (!Array.isArray(x) || x.length !== 2 || !P.has(x[0]) || da.has(x[0]) || !Number.isInteger(x[1]) || x[1] > Math.floor(S.t / TAG)) return false; da.add(x[0]); }
      return true;
    }
    // das Angebot eines Stands an einem Tag, wie der Kern es anlegt (ohne Seitenwirkung: die Händler des Kerns werden davor gesichert und danach zurückgestellt)
    _fm_neu(p, tag) { const Fm = this.T.Fm, H0 = Fm.H, t0 = Fm.H_tag; try { Fm.H = new Map(); Fm.H_tag = tag; return Fm._haendler(p, tag); } finally { Fm.H = H0; Fm.H_tag = t0; } }
    _sg_flohmarkt(d, S) {
      const Fm = this.T.Fm; if (!Fm || !d || !Array.isArray(d.H)) return false;
      if (d.tag === null) return d.H.length === 0;
      if (d.tag !== Math.floor(S.t / TAG)) return false; const da = new Set();
      for (const x of d.H) {
        if (!Array.isArray(x) || x.length !== 3 || !Fm.platz.has(x[0]) || da.has(x[0]) || !ganz(x[1]) || x[1] > Fm.R.geduld || !Array.isArray(x[2])) return false; da.add(x[0]);
        const h = this._fm_neu(Fm.platz.get(x[0]), d.tag); if (x[2].length !== h.waren.length) return false;
        for (let i = 0; i < x[2].length; i++) { const w = x[2][i], s = h.waren[i]; if (!Array.isArray(w) || w.length !== 2 || !ganz(w[0]) || w[0] < s.unter_pf || w[0] > s.preis_pf || typeof w[1] !== 'boolean') return false; }
      }
      return true;
    }
    // quer über die Teile: Öffnungszeiten passen zum Stand des Betriebs; ein eigener Betrieb ist nicht leer
    _sg_quer(Z, S) {
      const W = this.T.Wi, Be = this.T.Be;
      if (Z.wirtschaft) for (let i = 0; i < Z.wirtschaft.laeden.length; i++) {
        const l = Z.wirtschaft.laeden[i], L = W.laeden.get(l.id), b = Z.betriebe ? Z.betriebe.S.find(x => x.id === l.id) : null;
        const soll = L.auf && !(b && b.stand === 'leer') ? 1 : 0; if (l.auf !== soll) return false;
      }
      if (Z.betriebe && S.teile.betriebe) for (const id of S.teile.betriebe.eigen) { const b = Z.betriebe.S.find(x => x.id === id); if (!b || b.stand !== 'offen') return false; }
      // ein leerer Laden hat keine Plätze, Kosten, Angestellten und kein Schutzgeld (betriebe.js pleite – zweiter Prüfer, Befund 4)
      if (Z.betriebe && Z.wirtschaft) for (const b of Z.betriebe.S) { if (b.stand !== 'leer') continue; const l = Z.wirtschaft.laeden.find(x => x.id === b.id);
        if (!l || l.ap || l.miete_pf || l.fix_pf || l.benannte.length) return false; if (S.teile.betriebe && S.teile.betriebe.schutz.some(x => x[0] === b.id)) return false; }
      // der Markt-Topf trägt genau die Nachfrage der Läden (wirtschaft.js pruefe markt_abweichung – zweiter Prüfer, Befund 3)
      if (Z.wirtschaft && Z.geld) { const m = Z.geld.toepfe.find(x => x[0] === W.markt.id); let nf = 0; for (const l of Z.wirtschaft.laeden) nf += l.nachfrage; if (!m || m[1] + m[2] !== nf) return false; }
      return !!Be || !Z.betriebe;
    }
    // ----- schreiben -----
    _ss_geld(d) {
      const G = this.T.G;
      for (const [id, s, w] of d.toepfe) { const t = G.stand(id) || (id === 'person:amt' ? G.topf(id, 'person', 'amt') : G.topf(id, 'kasse', id.slice(6)));   // MH-M K3b: Person beim Amt wie in bauen.js
        if (t.s > s) G.vernichte(id, t.s - s, 'entwickler', { wie: 'nur_sauber' });
        if (t.w > w) G.vernichte(id, t.w - w, 'entwickler', { wie: 'nur_schwarz' });
        if (s > t.s) G.schoepfe(id, s - t.s, 's', 'start');
        if (w > t.w) G.schoepfe(id, w - t.w, 'w', 'start'); }
      // MH-M K3b: Stand von vor dem Schmieren – die Person beim Amt hat dort nichts
      { const t = G.stand('person:amt'); if (t && !d.toepfe.some(x => x[0] === 'person:amt')) { if (t.s) G.vernichte('person:amt', t.s, 'entwickler', { wie: 'nur_sauber' }); if (t.w) G.vernichte('person:amt', t.w, 'entwickler', { wie: 'nur_schwarz' }); } }
      G.monat = d.monat;
    }
    _ss_wirtschaft(d, S, auf0) {
      const W = this.T.Wi, BB = new Map(W.benannte.map(B => [B.id, B]));
      W.minute = d.minute; W.monat = d.monat; W.poolAnteil = d.poolAnteil;
      // MH-M Ü3 (Auftrag 2026-12-10-1140-ue3): Index der gespeicherten Ware → Index heute (Name; ohne Namen nur bei gleicher Länge; sonst -1 = frisch, Lieferung verfällt)
      const idx = new Map(d.laeden.map(l => [l.id, warenIndex(l.ware, W.laeden.get(l.id).ware)]));
      W.lieferungen = d.lieferungen.map(e => ({ mm: e[0], L: W.laeden.get(e[1]), i: idx.has(e[1]) ? idx.get(e[1])[e[2]] : e[2], menge: e[3] })).filter(e => e.i >= 0);
      for (const l of d.laeden) { const L = W.laeden.get(l.id);
        L.auf = l.auf ? auf0.get(l.id) : null; L.ap = l.ap; L.miete_pf = l.miete_pf; L.fix_pf = l.fix_pf; L.nachfrage = l.nachfrage; L.tag = l.tag; L.mon = l.mon; Object.assign(L.z, l.z);
        { const m = idx.get(l.id); l.ware.forEach((x, i) => { if (m[i] >= 0) { const { n, ...rest } = x; Object.assign(L.ware[m[i]], rest); } }); } /* MH-M Ü3 */ L.benannte = l.benannte.map(id => BB.get(id)); }
      d.haeuser.forEach((h, i) => { const H_ = W.haeuser[i]; H_.tag = h[1]; H_.mon = h[2]; H_.z.tage = h[3]; H_.z.monate = h[4]; });
      for (const b of d.benannte) { const B = BB.get(b.id); B.arbeit = b.arbeit ? W.laeden.get(b.arbeit) : null; B.mon = b.mon; B.z.monate = b.monate; }
    }
    _ss_betriebe(d, S, auf0) {
      const Be = this.T.Be, BB = this.T.Wi ? new Map(this.T.Wi.benannte.map(B => [B.id, B])) : new Map(); Be.tag = d.tag;
      for (const x of d.S) { const s = Be.S.get(x.id);
        for (const k of ['stand', 'not_tage', 'leer_seit', 'pleiten', 'vorsichtig_bis', 'ueberfall_mm', 'u_vor', 'u_basis', 't_basis']) s[k] = x[k];
        s.orig = x.orig ? { auf: auf0.get(x.id) || null, ap: x.orig.ap, miete_pf: x.orig.miete_pf, fix_pf: x.orig.fix_pf, benannte: x.orig.benannte.map(id => BB.get(id)) } : null; }
    }
    _ss_leute(d) {
      const N = this.T.N2; N.tag = d.tag; d.geruecht.forEach((g, i) => { N.geruecht[i] = g; }); N.weitersagen = d.weitersagen.map(x => x.slice());
      const c = o => JSON.parse(JSON.stringify(o));
      for (const p of d.personen) { const r = N.rec(p.id); r.mag = p.mag; r.t_mag = p.t_mag; r.letzter = c(p.letzter); r.kennt = p.kennt; r.hoerensagen = p.hoerensagen; r.schweigt_bis = p.schweigt_bis;
        r.gruss_tag = p.gruss_tag; r.bezeugt = c(p.bezeugt); r.leer_bis = p.leer_bis; r.profil = c(p.profil); }
    }
    _ss_fund(d) { this.T.Fd.offen = new Map(d.offen.map(([id, o]) => [id, JSON.parse(JSON.stringify(o))])); }
    _ss_kleinkram(d) { const Kk = this.T.Kk; Kk.tag = d.tag; Kk.lied_nr = d.lied_nr; d.stellen.forEach((x, i) => { Kk.stellen[i].n = x[1]; }); }
    _ss_ware(d) { const Wa = this.T.Wa; for (const [k, t] of d.gefragt) Wa.gefragt.set(k, t); }
    _ss_flohmarkt(d) {
      const Fm = this.T.Fm; if (d.tag === null) return;
      Fm.H_tag = d.tag; Fm.H = new Map();
      for (const [id, abg, ws] of d.H) { const h = this._fm_neu(Fm.platz.get(id), d.tag); h.abgelehnt = abg; ws.forEach((w, i) => { h.waren[i].preis_pf = w[0]; h.waren[i].weg = w[1]; }); Fm.H.set(id, h); }
    }
  }
  // MH-M Ü1: die Kerne mit Zustand an einer Welt T anmelden (Node: gesamt_c.js; Seite: menue_schicht.js) – eine Stelle für beide (F58)
  const KERNE_MIT_ZUSTAND = [['leben', 'L'], ['basis', 'Ba'], ['growhaus', 'Gh'], ['bauen', 'Bau']];
  // Soll-Liste der Kerne mit Spielerzustand ohne zustand_lies (zweiter Prüfer Ü1, Befund 3; LM55): eigene Autos (autohaendler.js besitz), Getragenes und Abgelegtes (inventar.js) – seit Ü1b angemeldet
  const OFFEN = [['autos', 'AH'], ['inventar', 'I']];
  function melde_kerne_an(Sp, T, neu = {}) {
    for (const [name, k] of KERNE_MIT_ZUSTAND) { const K = T && T[k]; if (K && typeof K.zustand_lies === 'function') Sp.anmelden_kern(name, K, neu[name] || null); }
    // Waffen und Munition (zweiter Prüfer Ü1, Befund 3): Besitz in Polizei II (inventar.waffen, eine Wahrheit), Munition in schuss.js
    if (T && T.Q && T.Q.inventar && T.Sw) Sp.anmelden('waffen', SP.teil_waffen(T.Q, T.Sw, T.K || null));
    // MH-M Ü1b (Auftrag 2026-12-10-0818-ue1b): eigene Autos und Inventar; nachgereicht – ein Stand von Ü1 ohne sie lädt, sie bleiben frisch (W-Ü1b-2)
    if (T && T.AH) Sp.anmelden('autos', Object.assign(SP.teil_autos(T.AH), { nachgereicht: true }));
    if (T && T.I) Sp.anmelden('inventar', Object.assign(SP.teil_inventar(T.I, T.Im || null), { nachgereicht: true }));
    return Sp;
  }
  function teil_waffen(Q, Sw, K) {
    const kennt = w => typeof w === 'string' && ((Sw && Sw.kennt(w)) || (K && typeof K.kennt === 'function' && K.kennt(w)));
    return { quelle: null,
      lies: () => ({ waffen: Q.inventar.waffen.slice(), mun: [...Sw.mun.entries()].filter(([w]) => Q.inventar.waffen.includes(w)).map(([w, M]) => [w, { mag: M.mag, vorrat: M.vorrat }]).sort(schl) }),
      pruefe: d => !!d && Array.isArray(d.waffen) && d.waffen.every(kennt) && new Set(d.waffen).size === d.waffen.length
        && paare(d.mun, (w, M) => d.waffen.includes(w) && Sw.kennt(w) && !!M && ganz(M.mag) && M.mag <= Sw.R.waffen[w].magazin && ganz(M.vorrat)) && new Set(d.mun.map(x => x[0])).size === d.mun.length,
      schreibe: d => { Q.inventar.waffen = d.waffen.slice(); for (const w of [...Sw.mun.keys()]) if (!d.waffen.includes(w)) Sw.mun.delete(w); for (const [w, M] of d.mun) Sw.mun.set(w, { mag: M.mag, vorrat: M.vorrat }); return { ok: true }; },
      neu: null };
  }
  // MH-M Ü1b: eigene Autos (autohaendler.js). Gespeichert je Wagen: Kennung, Modell, Kaufpreis, Wrack ja/nein, Lage (über lage(): in der Seite der Wagen des Motors), Zustand, Tuning, Farbe, Maße.
  // Laden legt jeden heilen Wagen wie beim Kauf in Autoklau (aufnehmen, gestellt: einsteigbar, auf der Spur) – dort, wo er stand; ein Wrack bleibt in der Garage (W-Ü1b-1).
  function teil_autos(AH) {
    const R = AH.R, modelle = new Set(AH.angebot.map(a => a.modell)), ARTEN = ['motor', 'bremsen', 'reifen', 'panzer', 'nitro'];
    const r3 = v => Math.round(v * 1000) / 1000;
    // zweiter Prüfer Ü1b, Befund 1: Modell, Name, Preis und Maße wie im Angebot (kaufe()), Farbe in der Farbtafel, Zustand 0–100, ein Wrack hat Zustand 0 oder weniger (schritt())
    const A_ = m => AH.angebot.find(a => a.modell === m);
    const gut_e = (e, n) => !!e && typeof e === 'object' && typeof e.id === 'string' && /^E[1-9][0-9]*$/.test(e.id) && +e.id.slice(1) <= n && modelle.has(e.modell) && e.name === A_(e.modell).name
      && e.preis_dm === A_(e.modell).preis_dm && typeof e.kaputt === 'boolean' && zahl(e.x) && zahl(e.y) && zahl(e.a) && zahl(e.zustand) && e.zustand >= 0 && e.zustand <= 100 && (!e.kaputt || e.zustand <= 0)
      && ganz(e.farbe) && e.farbe < (AH.farben || 10) && e.l === A_(e.modell).laenge_m && zahl(e.b) && e.b > 0 && (A_(e.modell).breite_m === undefined || e.b === A_(e.modell).breite_m)
      && !!e.tuning && typeof e.tuning === 'object' && !Array.isArray(e.tuning) && Object.keys(e.tuning).every(k => ARTEN.includes(k) && ganz(e.tuning[k]) && e.tuning[k] <= R.stufen[k]);
    return { quelle: AH,
      lies: () => ({ n: AH.n, besitz: AH.besitz.map(e => { const w = e.w, l = AH.lage(w), q = l && zahl(l.x) && zahl(l.y) ? l : w;   /* ein Wrack nach dem Laden hat in der Seite keinen Wagen des Motors: dann die Lage am Eintrag (Welttest WB2) */ return { id: e.id, modell: e.modell, name: e.name, preis_dm: e.preis_dm, kaputt: !!e.kaputt,
        x: r3(q.x), y: r3(q.y), a: r3(q.a || 0), zustand: w.zustand ?? 100, tuning: Object.assign({}, w.tuning || {}), farbe: w.farbe, l: w.l, b: w.b }; }) }),
      pruefe: d => !!d && ganz(d.n) && Array.isArray(d.besitz) && d.besitz.length <= R.max && d.besitz.length <= d.n && d.besitz.every(e => gut_e(e, d.n)) && new Set(d.besitz.map(e => e.id)).size === d.besitz.length,
      schreibe: d => {
        for (const e of AH.besitz) if (AH.AK.wagen.includes(e.w)) AH.AK.nimm(e.w);
        AH.besitz = []; AH.n = d.n;
        for (const x of d.besitz) {
          const w = { id: x.id, x: x.x, y: x.y, a: x.a, v: 0, l: x.l, b: x.b, farbe: x.farbe, modell: x.modell, besitz: x.id, tuning: Object.assign({}, x.tuning), fahrwerte: null, zustand: x.zustand };
          w.fahrwerte = AH.fahrwerte(w.tuning); if (x.kaputt) w.kaputt = true;
          AH.besitz.push({ id: x.id, modell: x.modell, name: x.name, preis_dm: x.preis_dm, w, kaputt: x.kaputt });
          if (!x.kaputt) { AH.AK.aufnehmen(w); AH.gestellt(w); }
        }
        // zweiter Prüfer Befund 4: Bordsteinplätze unter den Wagen gleich sperren (wie autoklau.js schritt(), sonst erst im nächsten Schritt)
        const AK = AH.AK, sm = AK.R && AK.R.sperre_m; if (typeof AK.nahePlaetze === 'function' && zahl(sm)) for (const e of AH.besitz) { if (e.kaputt) continue; const w = e.w; for (const p of AK.nahePlaetze(w.x, w.y)) if (Math.hypot(w.x - p.x, w.y - p.y) < sm) AK.sperre_platz(p.id, w); }
        return { ok: true };
      }, neu: null };
  }
  // MH-M Ü1b: Inventar (inventar.js) – Getragenes (Dinge und Beute), Tasche, Sturmhaube auf, Ablagen (Verstecke von Polizei II, Wohnungen). Verdacht und Uhr des Kerns nicht (laufen neu an).
  // Geprüft wie inventar.js selbst: nur bekannte Dinge, Plätze, Gewicht (ohne Waffen – die tragen ihren eigenen Teil), große Beute nur mit Tasche, höchstens zwei große Dinge ohne Tasche, Ablage bekannt und nicht übervoll.
  function teil_inventar(I, Im) {
    const DI = I.DI, R = I.R;
    // zweiter Prüfer Ü1b, Befund 2: nicht kaufbare Platzhalter (Tresorbohrer, Sprengmittel) gibt es im Spiel noch nicht; Ablagen nur, die der Kern kennt (ablagen(): Verstecke und seine Wohnungen –
    // eine eigene Wohnung aus dem Teil „immobilien“ ist beim Prüfen noch nicht geschrieben, darum zählen zusätzlich die Wohnungen, die der Stand als eigen trägt, wenn der Kern Wohnungen liest: hier leer, W-Ü1b-3)
    const ding = (x, lager) => !!x && typeof x === 'object' && (x.d === 'beute' ? (Object.keys(x).length === 4 && typeof x.art === 'string' && x.art.length > 0 && zahl(x.kg) && x.kg > 0 && ganz(x.wert_pf))
      : (Object.keys(x).length === 1 && hat(DI, x.d) && DI[x.d].kaufbar !== false && (lager || x.d !== 'tasche')));
    const ablage = id => typeof id === 'string' && I.ablagen().some(a => a.id === id);
    return { quelle: I,
      lies: () => ({ getragen: JSON.parse(JSON.stringify(I.getragen)), tasche: !!I.tasche, auf: !!I.auf, lagerung: [...I.lagerung.entries()].filter(([, L]) => L.length).map(([id, L]) => [id, JSON.parse(JSON.stringify(L))]).sort(schl) }),
      pruefe: d => {
        if (!d || !Array.isArray(d.getragen) || typeof d.tasche !== 'boolean' || typeof d.auf !== 'boolean' || !Array.isArray(d.lagerung)) return false;
        if (!d.getragen.every(x => ding(x, false))) return false;
        if (!paare(d.lagerung, (id, L) => ablage(id) && Array.isArray(L) && L.length > 0 && L.length <= R.ablage_max && L.every(x => ding(x, true))) || new Set(d.lagerung.map(x => x[0])).size !== d.lagerung.length) return false;
        // dieselben Regeln wie der Kern, auf einer Kopie (nichts geändert): Plätze, Gewicht, große Beute nur mit Tasche, Sturmhaube auf nur mit Sturmhaube, zwei Hände
        const P = Object.create(I); P.getragen = d.getragen; P.tasche = d.tasche; P.auf = d.auf; P.lagerung = new Map();
        const f = P.pruefe(); if (Object.values(f).some(v => v)) return false;
        if (!d.tasche && P.gross() > R.haende) return false;
        return true;
      },
      schreibe: d => { I.getragen = JSON.parse(JSON.stringify(d.getragen)); I.tasche = d.tasche; I.auf = d.auf; I.lagerung = new Map(d.lagerung.map(([id, L]) => [id, JSON.parse(JSON.stringify(L))])); I.verdacht_bis = -Infinity; return { ok: true }; },
      neu: null };
  }
  // Fortschritt (statistik.js): die Taten sind Zähler der Kerne; gespeichert wird der Grundstock (Summe je Tat), nach dem Laden wird die Basis neu gerechnet.
  // halter.basis ist die Basis, mit der die Seite den Fortschritt liest (menue_schicht.js statBasis).
  function teil_statistik(St, T, halter) {
    const ids = St.IDS || St.TATEN.map(x => x.id);
    return { quelle: halter, lies: () => St.grundstock(T, halter.basis), pruefe: d => !!d && typeof d === 'object' && !Array.isArray(d) && Object.keys(d).every(k => ids.includes(k) && ganz(d[k])),
      schreibe: d => { halter.basis = St.basis_nach_laden(T, d); return { ok: true }; }, neu: () => { halter.basis = St.basis_nach_laden(T, null); } };
  }
  const SP = { Spielstand, FASSUNG, TEILE, STADT, REGELN, siegel, melde_kerne_an, teil_statistik, teil_waffen, teil_autos, teil_inventar, KERNE_MIT_ZUSTAND, OFFEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = SP; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Spielstand3: SP });
})(typeof window !== 'undefined' ? window : globalThis);
