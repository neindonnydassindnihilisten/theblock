// THE BLOCK – Arbeit: Anstellung bei Läden und Betrieben (Ausbau-Lauf 2 der Spur A „Geld und Aufstieg“, 27.11.2026, Auftrag 2026-11-27-2122-ausbau-a;
// Bauzettel docs/plan/bauzettel-arbeit-ab.md). Paket A2: Stelle annehmen, Schicht arbeiten, Lohn je volle Viertelstunde sauber aus der Kasse des Ladens,
// Ausgleich aus dem Topf der Bewohner vor der Lohnzahlung des Ladens (der Laden zahlt durch den Spieler nicht mehr), Zuverlässigkeit (Fehltage), Ereignisse an die Leute.
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–28.11., kippbar (docs/plan/wahlen-a.md). Alles Sichtbare ist Platzhalter. Kein Code aus alt/.
// Läuft ohne Bild in Node und im Browser; fester Spielschritt; rechnet aus der Spieluhr (jeder Zeitsprung ist erlaubt); Geld nur über geld.js; kein eigener Zufall nötig.
(function (wurzel) {
  'use strict';
  const TAG = 86400, pf = dm => Math.round(dm * 100);
  const TAGTYP = w => (w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag');
  const REGELN = {
    nah_m: 8,                // so nah an Tür oder Mitte des Ladens, um die Stelle anzunehmen oder die Schicht zu beginnen (wie Betriebe)
    weg_m: 25,               // weiter weg = Arbeitsplatz verlassen, die Schicht endet (A)
    stunde_pf: 960,          // Stundenlohn auf die Hand: 1 650 DM netto ÷ 172 Stunden, auf 10 Pfennig gerundet (daten/wirtschaft.json lohn_netto)
    takt_min: 15,            // bezahlt wird je volle Viertelstunde (A)
    tag_max_min: 480,        // höchstens 8 Stunden je Spieltag (A)
    monat_max_pf: 165000,    // ein Platz: höchstens lohn_netto im Spielmonat
    arbeitstag_min: 60,      // ein Arbeitstag zählt ab einer Stunde Schicht (A)
    fehltage: 3,             // so viele Arbeitstage in Folge ohne Schicht → Stelle weg (A)
    sperre_tage: 14,         // danach stellt derselbe Laden so lange nicht wieder ein (A)
    gesucht_ab: 1,           // ab dieser Fahndungsstufe keine Einstellung und kein Schichtbeginn (A)
    kundschaft_min: 30,      // während der Schicht alle 30 Spielminuten ein Ereignis „Kundschaft“ an der Tür (A)
    ereignis: { job_schicht: 12, job_kundschaft: 15, job_unbesetzt: 15 }, ereignis_s: 60,   // Reichweite (m) wie die Sicht der Art in npc.js
    // Arten, die Ungelernte nehmen (A; alle anderen verlangen eine Ausbildung)
    ungelernt: ['kiosk', 'spaeti', 'imbiss', 'currywurst', 'kneipe', 'hafenkneipe', 'cafe', 'baeckerei', 'fleischer', 'supermarkt', 'discounter', 'kaufhalle', 'getraenke', 'getraenkemarkt', 'tankstelle', 'videothek', 'waschsalon',
      'troedel', 'blumen', 'klamotten', 'schuhe', 'drogerie', 'baumarkt', 'fischhalle', 'spielhalle', 'club', 'hotel', 'lager', 'spedition', 'schrottplatz', 'werkstatt', 'reifen', 'bootswerft']
  };

  class Arbeit {
    // o: wirtschaft, geld, tabellen (daten/wirtschaft.json), daten (art/karte3/wirtschaft.json – für die Türen), betriebe (optional: Stand offen/leer, eigener Betrieb),
    //    fahndung () → Stufe, gewahrsam () → ja/nein, regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.T = o.tabellen; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false);
      this.tuer = new Map(((o.daten && o.daten.laeden) || []).map(l => [l.id, l.tuer || null]));
      this.welt = null; this.tag = null; this.stelle = null; this.schicht = null;
      // heute: gearbeitete Minuten des laufenden Spieltags; Monat: verdienter Lohn im laufenden Spielmonat (Deckel)
      this.heute = { tag: 0, min: 0 }; this.monat = null; this.monat_pf = 0;
      // Sperre je Laden (bis zu welcher Spielzeit); vorab: was ein Laden dem Spieler seit seiner letzten Lohnzahlung schon gezahlt hat
      this.sperre = new Map(); this.vorab = new Map();
      this.z = { angenommen: 0, abgewiesen: 0, schichten: 0, minuten: 0, lohn_pf: 0, gezahlt_pf: 0, ausgleich_pf: 0, entlassen: 0, gekuendigt: 0, ereignisse: 0 };
    }
    // ---------- Verbindung: Hülle um die Lohnzahlung jedes Ladens (wie Betriebe um minute_rechnen) ----------
    verbinde(welt) {
      this.welt = welt; const w = this.w;
      if (!w.__arbeit) { const orig = w.laden_monat.bind(w); w.laden_monat = (L, mon) => { this.vor_lohn(L); orig(L, mon); }; w.__arbeit = this; }
    }
    // Der Spieler besetzt einen der Plätze, deren Lohn sonst an den Topf der Bewohner geht: was er schon bekommen hat, fließt vor der Lohnzahlung aus diesem Topf in die Kasse zurück.
    vor_lohn(L) {
      const v = this.vorab.get(L.id); if (!v) return; this.vorab.delete(L.id);
      const platz = Math.max(0, L.ap - L.benannte.length) * pf(this.T.lohn_netto), P = this.g.stand(this.w.pool.id), r = Math.min(v, platz, P ? P.s + P.w : 0);
      if (r > 0 && this.g.buche(this.w.pool.id, L.kasse, r, 'lohn_ausgleich', { wie: 'sauber_zuerst' })) this.z.ausgleich_pf += r;
    }
    // ---------- Hilfen ----------
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { return { ok: false, grund }; }
    _ort(L) { return this.tuer.get(L.id) || [L.x, L.y]; }
    _abstand(L) { const p = this.welt && this.welt.spieler; if (!p) return Infinity; const t = this.tuer.get(L.id); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), t ? Math.hypot(t[0] - p.x, t[1] - p.y) : Infinity); }
    _zu(L) { const s = this.b && this.b.S.get(L.id); return !!(s && s.stand !== 'offen'); }
    // Ende des Öffnungsfensters, in dem t liegt (Spielsekunde), oder null: heute offen, oder vom Vortag über Mitternacht
    fenster(L, t) {
      if (!L.auf) return null; const tag = Math.floor(t / TAG), mi = (t - tag * TAG) / 60;
      const a = L.auf[TAGTYP(((tag % 7) + 7) % 7)], v = L.auf[TAGTYP((((tag - 1) % 7) + 7) % 7)];
      if (a && mi >= a[0] && mi < a[1]) return tag * TAG + a[1] * 60;
      if (v && v[1] > 1440 && mi < v[1] - 1440) return (tag - 1) * TAG + v[1] * 60;
      return null;
    }
    _monat(tag) { const m = Math.floor(tag / this.T.monat_tage); if (m !== this.monat) { this.monat = m; this.monat_pf = 0; } }
    _melde(art, L, daten) {
      const o = this._ort(L); this.z.ereignisse++;
      this.welt.ereignisse.melde(art, { x: o[0], y: o[1], reichweite: this.R.ereignis[art] || 0, dauer: this.R.ereignis_s, von: 'arbeit', daten: Object.assign({ laden: L.id }, daten || {}) });
    }
    // ---------- Stelle ----------
    auskunft(id) {
      const L = this.w.laeden.get(id), t = this.jetzt(); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.stelle) return this._nein('hat_stelle');
      if (!this.R.ungelernt.includes(L.art)) return this._nein('keine_ausbildung');
      const s = this.b && this.b.S.get(id);
      if (s && s.eigen) return this._nein('eigener_betrieb');
      if ((this.sperre.get(id) || 0) > t) return this._nein('gesperrt');
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      if (this._zu(L)) return this._nein('zu');
      if (L.ap - L.benannte.length < 1) return this._nein('kein_platz');
      if (this.fenster(L, t) === null) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      return { ok: true, laden: id, stunde_pf: this.R.stunde_pf };
    }
    annehmen(id) {
      const r = this.auskunft(id); if (!r.ok) { this.z.abgewiesen++; return r; }
      const t = this.jetzt(); this.stelle = { id, seit: t, seit_tag: Math.floor(t / TAG), schichten: 0, fehl: 0, offen_pf: 0 }; this.z.angenommen++;
      return r;
    }
    kuendigen() {
      if (!this.stelle) return this._nein('keine_stelle');
      if (this.schicht) this._ende('gekuendigt', this.jetzt());
      this.z.gekuendigt++; this._weg('gekuendigt'); return { ok: true };
    }
    _weg(grund) {
      const St = this.stelle; if (!St) return; const L = this.w.laeden.get(St.id);
      if (grund === 'pleite') this.vorab.delete(St.id);
      this.stelle = null; this.welt.ereignisse.melde('arbeit_stelle_weg', { x: L.x, y: L.y, reichweite: 0, dauer: this.R.ereignis_s, von: 'arbeit', daten: { laden: St.id, grund } });
    }
    // ---------- Schicht ----------
    beginnen() {
      const St = this.stelle, t = this.jetzt(), tag = Math.floor(t / TAG); if (!St) return this._nein('keine_stelle');
      if (this.schicht) return this._nein('laeuft');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      const L = this.w.laeden.get(St.id), schluss = this.fenster(L, t);
      if (this._zu(L) || schluss === null) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      if (this.heute.tag !== tag) this.heute = { tag, min: 0 };
      if (this.heute.min >= this.R.tag_max_min) return this._nein('genug_fuer_heute');
      this._monat(tag); if (this.monat_pf >= this.R.monat_max_pf) return this._nein('monat_voll');
      this.schicht = { seit: t, tag, schluss, ende: Math.min(schluss, t + (this.R.tag_max_min - this.heute.min) * 60), kund: t + this.R.kundschaft_min * 60 };
      this._melde('job_schicht', L, { was: 'beginn' });
      return { ok: true, laden: St.id, bis: this.schicht.ende };
    }
    beenden() { if (!this.schicht) return this._nein('keine_schicht'); return this._ende('selbst', this.jetzt()); }
    // beendet die Schicht zur Zeit t (nie nach ihrem Ende) und zahlt: je volle Viertelstunde, sauber, aus der Kasse; was die Kasse nicht hat, bleibt als Forderung stehen
    _ende(grund, t) {
      const S = this.schicht, St = this.stelle, L = this.w.laeden.get(St.id); this.schicht = null;
      const bis = Math.max(S.seit, Math.min(t, S.ende)), min = Math.floor((bis - S.seit) / 60);
      this._monat(S.tag);
      let lohn = Math.floor(min / this.R.takt_min) * Math.round(this.R.stunde_pf * this.R.takt_min / 60);
      lohn = Math.min(lohn, Math.max(0, this.R.monat_max_pf - this.monat_pf)); this.monat_pf += lohn;
      if (this.heute.tag === S.tag) this.heute.min += min; else if (this.heute.tag < S.tag) this.heute = { tag: S.tag, min };
      St.schichten++; this.z.schichten++; this.z.minuten += min; this.z.lohn_pf += lohn;
      const soll = lohn + St.offen_pf, K = this.g.stand(L.kasse), zahl = Math.min(soll, K ? K.s : 0); let gezahlt = 0;
      if (zahl > 0 && this.g.buche(L.kasse, 'sp:bar', zahl, 'lohn', { wie: 'nur_sauber' })) gezahlt = zahl;
      St.offen_pf = soll - gezahlt; this.z.gezahlt_pf += gezahlt; if (gezahlt) this.vorab.set(L.id, (this.vorab.get(L.id) || 0) + gezahlt);
      const erg = { ok: true, laden: St.id, grund, min, lohn_pf: lohn, gezahlt_pf: gezahlt, offen_pf: St.offen_pf };
      this.welt.ereignisse.melde('arbeit_schicht_ende', { x: L.x, y: L.y, reichweite: 0, dauer: this.R.ereignis_s, von: 'arbeit', daten: erg });
      // auf der Straße: das Ende sieht man an der Tür; wer mitten in der Schicht geht, lässt den Laden unbesetzt; Festnahme und Pleite melden andere Kerne
      if (grund === 'verlassen') this._melde('job_unbesetzt', L, {}); else if (grund !== 'festnahme' && grund !== 'pleite') this._melde('job_schicht', L, { was: 'ende' });
      return erg;
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.welt = welt; const t = welt.uhr.t, tag = Math.floor(t / TAG);
      if (this.tag === null) { this.tag = tag; this.heute = { tag, min: 0 }; }
      if (this.stelle) {
        const L = this.w.laeden.get(this.stelle.id), S = this.schicht;
        if (this._zu(L)) { if (S) this._ende('pleite', t); this._weg('pleite'); }
        else if (S) {
          if (this.gewahrsam()) this._ende('festnahme', t);
          else if (t >= S.ende) this._ende(S.ende < S.schluss ? 'acht_stunden' : 'feierabend', S.ende);
          else if (this._abstand(L) > this.R.weg_m) this._ende('verlassen', t);
          // höchstens ein Ereignis je Schritt, auch nach einem Zeitsprung (Grenze des Kanals)
          else if (t >= S.kund) { S.kund = t + this.R.kundschaft_min * 60; this._melde('job_kundschaft', L, {}); }
        }
      }
      while (this.tag < tag) this._tag(++this.tag);
    }
    // Tageswechsel auf den Spieltag d: bewertet den Tag davor (Arbeitstag = Montag bis Freitag, an dem der Laden öffnet; der Tag der Einstellung zählt nicht)
    _tag(d) {
      const St = this.stelle, e = d - 1;
      if (St && e > St.seit_tag) {
        const L = this.w.laeden.get(St.id), wt = ((e % 7) + 7) % 7;
        if (wt < 5 && L.auf && L.auf.werktag) {
          let min = this.heute.tag === e ? this.heute.min : 0; const S = this.schicht;
          if (S && S.tag === e) min += Math.floor((Math.min(d * TAG, S.ende) - S.seit) / 60);
          if (min >= this.R.arbeitstag_min) St.fehl = 0;
          else if (++St.fehl >= this.R.fehltage) { if (S) this._ende('entlassen', d * TAG); this.sperre.set(St.id, d * TAG + this.R.sperre_tage * TAG); this.z.entlassen++; this._weg('fehltage'); }
        }
      }
      if (this.heute.tag < d) this.heute = { tag: d, min: 0 };
      // abgelaufene Sperren vergessen (nichts hängt für immer)
      for (const [id, bis] of this.sperre) if (bis <= d * TAG) this.sperre.delete(id);
    }
    // ---------- Prüfsumme und Selbstprüfung ----------
    pruefe() {
      return { schicht_ohne_stelle: this.schicht && !this.stelle ? 1 : 0, lohn_ueber_deckel: this.monat_pf > this.R.monat_max_pf ? 1 : 0, forderung_negativ: this.stelle && this.stelle.offen_pf < 0 ? 1 : 0 };
    }
    zustand() {
      const St = this.stelle, z = Object.values(this.z); let v = 0; for (const x of this.vorab.values()) v += x;
      z.push(St ? 1 : 0, St ? St.schichten : 0, St ? St.fehl : 0, St ? St.offen_pf / 100 : 0, St ? St.seit : -1, this.schicht ? this.schicht.seit : -1, this.heute.min, this.monat_pf / 100, this.sperre.size, v / 100);
      return z;
    }
  }

  // Probelauf für die Prüfung „Gleichlauf“: 45 Spieltage, an jedem Arbeitstag eine Schicht im ersten Kiosk, der eine Stelle hat; jede dritte Schicht bricht der Spieler nach 100 Minuten ab.
  // M: { K3, G3, W3, B3 }, D: { daten, tabellen, orte }
  function probelauf(M, D) {
    const W = new M.K3.Welt({ saat: 1, uhr: { start: 0, tempo: 1800 } }), g = new M.G3.Geld({ orte: D.orte }), w = new M.W3.Wirtschaft({ daten: D.daten, tabellen: D.tabellen, geld: g });
    W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
    const b = new M.B3.Betriebe({ wirtschaft: w, geld: g, tabellen: D.tabellen, daten: D.daten }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
    const a = new Arbeit({ wirtschaft: w, geld: g, betriebe: b, tabellen: D.tabellen, daten: D.daten }); W.melde_an('arbeit', 'folgen', a); a.verbinde(W);
    const ki = D.daten.laeden.filter(l => l.art === 'kiosk').sort((x, y) => x.id < y.id ? -1 : 1), bis = z => { if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
    let fehler = 0, n = 0;
    for (let d = 0; d < 45; d++) {
      bis(d * TAG + 8 * 3600);
      if (d % 7 < 5) {
        if (!a.stelle) for (const l of ki) { const t = l.tuer || [l.x, l.y]; W.spieler = { x: t[0], y: t[1], blick: 0 }; if (a.annehmen(l.id).ok) break; }
        if (a.stelle) { const l = D.daten.laeden.find(x => x.id === a.stelle.id), t = l.tuer || [l.x, l.y]; W.spieler = { x: t[0], y: t[1], blick: 0 }; if (a.beginnen().ok) { n++; if (n % 3 === 0) { W.laufe(100 * 60); a.beenden(); } } }
      }
      bis((d + 1) * TAG);
      if (Object.values(g.pruefe()).some(x => x) || Object.values(w.pruefe()).some(x => x) || Object.values(a.pruefe()).some(x => x)) fehler++;
    }
    return { summe: W.pruefsumme(), schichten: a.z.schichten, lohn_pf: a.z.lohn_pf, fehler };
  }

  const AR = { Arbeit, REGELN, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = AR; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Arbeit3: AR });
})(typeof window !== 'undefined' ? window : globalThis);
