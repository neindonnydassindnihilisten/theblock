// THE BLOCK – Arbeit: Anstellung bei Läden und Betrieben (Ausbau-Läufe der Spur A „Geld und Aufstieg“; Bauzettel docs/plan/bauzettel-arbeit-ab.md).
// Fassung 2 (Lauf 3, 28.11.2026, Auftrag 2026-11-28-0139-ausbau-a) – neu gefasst nach dem zweiten Prüfer (11 Fehler; Fassung 1: Lauf 2, 27.11.2026, Auftrag 2026-11-27-2122-ausbau-a).
// Paket A2: Stelle annehmen, Schicht arbeiten, Lohn je volle Viertelstunde, sauber. Der Lohn kommt aus dem Topf der Bewohner und läuft im selben Augenblick über die Kasse des Ladens
// (Topf → Kasse → Spieler): die Kasse ist an jedem Tag so, wie sie ohne den Spieler wäre. Zuverlässigkeit (Fehltage), Ereignisse an die Leute am Sichtpunkt des Ladens.
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–28.11., kippbar (docs/plan/wahlen-a.md). Alles Sichtbare ist Platzhalter. Kein Code aus alt/.
// Läuft ohne Bild in Node und im Browser; fester Spielschritt; rechnet aus der Spieluhr (jeder Zeitsprung ist erlaubt); Geld nur über geld.js; braucht keinen Zufall.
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
    // o: wirtschaft, geld, tabellen (daten/wirtschaft.json), daten (art/karte3/wirtschaft.json – für die Türen), sicht (art/karte3/npc-daten.json laeden: Sichtpunkt je Laden, dort liegen die Job-Ereignisse),
    //    betriebe (optional: Stand offen/leer, Pleiten, eigener Betrieb), fahndung () → Stufe, gewahrsam () → ja/nein, unterwegs () → ja/nein (der Spieler sitzt in Auto, Bus, Bahn oder Taxi),
    //    regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.T = o.tabellen; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.sicht = o.sicht || null;
      this.tuer = new Map(((o.daten && o.daten.laeden) || []).map(l => [l.id, l.tuer || null]));
      this.welt = null; this.tag = null; this.stelle = null; this.schicht = null;
      // gearbeitete Minuten je Spieltag (heute und, bei einer Schicht über Mitternacht, morgen); Monat: verdienter Lohn im laufenden Spielmonat (Deckel)
      this.min_tag = new Map(); this.monat = null; this.monat_pf = 0;
      // Sperre je Laden (bis zu welcher Spielzeit); zuletzt: Ergebnis der letzten Schicht und Grund, aus dem die Stelle weg ist – zum Nachlesen für die Anzeige (Ereignisse können beim Vorspulen verworfen werden)
      this.sperre = new Map(); this.zuletzt = { schicht: null, weg: null }; this.nr = 0;
      this.z = { angenommen: 0, abgewiesen: 0, schichten: 0, minuten: 0, lohn_pf: 0, gekuerzt_pf: 0, entlassen: 0, gekuendigt: 0, ereignisse: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    // ---------- Hilfen ----------
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { return { ok: false, grund }; }
    // Ort der Job-Ereignisse: der Sichtpunkt des Ladens, an dem NPC I auch die Ereignisse der Betriebe sieht; ohne Sichtpunkt Tür oder Mitte
    _ort(L) { const p = this.sicht && this.sicht[L.id]; return p ? [p[0], p[1]] : this.tuer.get(L.id) || [L.x, L.y]; }
    // Abstand zum Laden: Tür oder Ladenmitte, was näher ist (wie Betriebe)
    _abstand(L) { const p = this.welt && this.welt.spieler; if (!p) return Infinity; const t = this.tuer.get(L.id); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), t ? Math.hypot(t[0] - p.x, t[1] - p.y) : Infinity); }
    _zu(L) { const s = this.b && this.b.S.get(L.id); return !!(s && s.stand !== 'offen'); }
    _pleiten(id) { const s = this.b && this.b.S.get(id); return s ? s.pleiten : 0; }
    _eigen(id) { const s = this.b && this.b.S.get(id); return !!(s && s.eigen); }
    // am Arbeitsplatz: nicht im Gewahrsam, nicht in einem Wagen und höchstens weg_m vom Laden
    _da(L) { return !this.gewahrsam() && !this.unterwegs() && this._abstand(L) <= this.R.weg_m; }
    // Ende des Öffnungsfensters, in dem t liegt (Spielsekunde), oder null: heute offen, oder vom Vortag über Mitternacht (dieselbe Regel wie wirtschaft.offen)
    fenster(L, t) {
      if (!L.auf) return null; const tag = Math.floor(t / TAG), mi = (t - tag * TAG) / 60, typ = d => L.auf[TAGTYP(((d % 7) + 7) % 7)], a = typ(tag), v = typ(tag - 1);
      let e = null;
      if (a && mi >= a[0] && mi < a[1]) e = [tag, a[1]];
      else if (v && v[1] > 1440 && mi < v[1] - 1440) e = [tag - 1, v[1]];
      if (!e) return null;
      // rund um die Uhr offen: endet das Fenster genau um Mitternacht und öffnet der nächste Tag um 0 Uhr, ist Mitternacht kein Ladenschluss
      const n = typ(e[0] + 1); if (e[1] === 1440 && n && n[0] === 0) e = [e[0] + 1, n[1]];
      return e[0] * TAG + e[1] * 60;
    }
    _monat(tag) { const m = Math.floor(tag / this.T.monat_tage); if (m !== this.monat) { this.monat = m; this.monat_pf = 0; } }
    _min(tag) { return this.min_tag.get(tag) || 0; }
    // Minuten einer Schicht je Spieltag (eine Schicht reicht höchstens über eine Mitternacht): [[Tag, Minuten], [Tag + 1, Minuten]]
    _teile(von, bis) { const tag = Math.floor(von / TAG), alle = Math.floor((bis - von) / 60), erst = Math.min(alle, Math.floor((Math.min(bis, (tag + 1) * TAG) - von) / 60)); return [[tag, erst], [tag + 1, alle - erst]]; }
    // gezählt wird jede Meldung, auch wenn der Ereignis-Kanal sie verwirft (Grenze 200 je Spielminute)
    _melde(art, L, daten) {
      const o = this._ort(L); this.z.ereignisse++;
      this.welt.ereignisse.melde(art, { x: o[0], y: o[1], reichweite: this.R.ereignis[art] || 0, dauer: this.R.ereignis_s, von: 'arbeit', daten: Object.assign({ laden: L.id }, daten || {}) });
    }
    // ---------- Stelle ----------
    auskunft(id) {
      const L = this.w.laeden.get(id), t = this.jetzt(); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (this.stelle) return this._nein('hat_stelle');
      if (!this.R.ungelernt.includes(L.art)) return this._nein('keine_ausbildung');
      if (this._eigen(id)) return this._nein('eigener_betrieb');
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
      const t = this.jetzt(); this.stelle = { id, seit: t, seit_tag: Math.floor(t / TAG), schichten: 0, fehl: 0, pleiten: this._pleiten(id) }; this.zuletzt.weg = null; this.z.angenommen++;
      return r;
    }
    kuendigen() {
      if (!this.stelle) return this._nein('keine_stelle');
      if (this.schicht) this._ende('gekuendigt', this._bis());
      this.z.gekuendigt++; this._weg('gekuendigt'); return { ok: true };
    }
    _weg(grund) {
      const St = this.stelle; if (!St) return; const L = this.w.laeden.get(St.id);
      this.stelle = null; this.zuletzt.weg = { nr: ++this.nr, laden: St.id, grund, t: this.jetzt() };
      this.welt.ereignisse.melde('arbeit_stelle_weg', { x: L.x, y: L.y, reichweite: 0, dauer: this.R.ereignis_s, von: 'arbeit', daten: { laden: St.id, grund } });
    }
    // ---------- Schicht ----------
    beginnen() {
      const St = this.stelle, t = this.jetzt(), tag = Math.floor(t / TAG); if (!St) return this._nein('keine_stelle');
      if (this.schicht) return this._nein('laeuft');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('im_wagen');
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      const L = this.w.laeden.get(St.id), schluss = this.fenster(L, t);
      if (this._zu(L) || schluss === null) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      const heute = this._min(tag);
      if (heute >= this.R.tag_max_min) return this._nein('genug_fuer_heute');
      this._monat(tag); if (this.monat_pf >= this.R.monat_max_pf) return this._nein('monat_voll');
      // da: bis wann der Spieler zuletzt am Arbeitsplatz gesehen wurde – nur bis dahin wird bezahlt
      this.schicht = { seit: t, tag, schluss, ende: Math.min(schluss, t + (this.R.tag_max_min - heute) * 60), kund: t + this.R.kundschaft_min * 60, da: t };
      this._melde('job_schicht', L, { was: 'beginn' });
      return { ok: true, laden: St.id, bis: this.schicht.ende };
    }
    beenden() { if (!this.schicht) return this._nein('keine_schicht'); return this._ende('selbst', this._bis()); }
    // bis wann die laufende Schicht zählt, wenn sie jetzt endet: jetzt, wenn der Spieler am Arbeitsplatz ist, sonst bis er zuletzt dort gesehen wurde
    _bis() { const S = this.schicht, L = this.w.laeden.get(this.stelle.id); return this._da(L) ? this.jetzt() : S.da; }
    // beendet die Schicht zur Zeit t (nie nach ihrem Ende) und zahlt je volle Viertelstunde: Topf der Bewohner → Kasse des Ladens → Spieler, nur sauberes Geld.
    // Hat der Topf zu wenig sauberes Geld, gibt es nur, was da ist (gekuerzt_pf); nichts bleibt offen.
    _ende(grund, t) {
      const S = this.schicht, St = this.stelle, L = this.w.laeden.get(St.id), pid = this.w.pool.id; this.schicht = null;
      const bis = Math.max(S.seit, Math.min(t, S.ende)), teile = this._teile(S.seit, bis), min = teile[0][1] + teile[1][1];
      for (const [d, m] of teile) if (m > 0 && (this.tag === null || d >= this.tag)) this.min_tag.set(d, this._min(d) + m);
      this._monat(S.tag);
      const viertel = Math.floor(min / this.R.takt_min) * Math.round(this.R.stunde_pf * this.R.takt_min / 60), soll = Math.min(viertel, Math.max(0, this.R.monat_max_pf - this.monat_pf));
      const P = this.g.stand(pid), lohn = Math.min(soll, P ? P.s : 0); let gezahlt = 0;
      if (lohn > 0 && this.g.buche(pid, L.kasse, lohn, 'lohn_ausgleich', { wie: 'nur_sauber' }) && this.g.buche(L.kasse, 'sp:bar', lohn, 'lohn', { wie: 'nur_sauber' })) gezahlt = lohn;
      this.monat_pf += gezahlt; St.schichten++; this.z.schichten++; this.z.minuten += min; this.z.lohn_pf += gezahlt; this.z.gekuerzt_pf += soll - gezahlt;
      const erg = { ok: true, laden: St.id, grund, min, lohn_pf: gezahlt, gekuerzt_pf: soll - gezahlt };
      this.zuletzt.schicht = Object.assign({ nr: ++this.nr, t: bis }, erg);
      this.welt.ereignisse.melde('arbeit_schicht_ende', { x: L.x, y: L.y, reichweite: 0, dauer: this.R.ereignis_s, von: 'arbeit', daten: erg });
      // auf der Straße: das Ende sieht man am Laden; wer mitten in der Schicht geht, lässt den Laden unbesetzt; Festnahme und Pleite melden andere Kerne
      if (grund === 'verlassen') this._melde('job_unbesetzt', L, {}); else if (grund !== 'festnahme' && grund !== 'pleite') this._melde('job_schicht', L, { was: 'ende' });
      return erg;
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.welt = welt; const t = welt.uhr.t, tag = Math.floor(t / TAG), St = this.stelle;
      if (this.tag === null) this.tag = tag;
      if (St) {
        const L = this.w.laeden.get(St.id), S = this.schicht;
        // Pleite (auch wenn der Laden in einem Zeitsprung schon wieder eröffnet hat): Stelle weg, die Schicht zählt, bis der Spieler zuletzt am offenen Laden gesehen wurde
        if (this._zu(L) || this._pleiten(St.id) !== St.pleiten) { if (S) this._ende('pleite', S.da); this._weg('pleite'); }
        // keine Stelle im eigenen Betrieb: wer seinen Arbeitgeber kauft, ist nicht mehr angestellt
        else if (this._eigen(St.id)) { if (S) this._ende('eigener_betrieb', this._bis()); this._weg('eigener_betrieb'); }
        else if (S) {
          if (!this._da(L)) this._ende(this.gewahrsam() ? 'festnahme' : 'verlassen', S.da);
          else {
            S.da = Math.min(t, S.ende);
            if (t >= S.ende) this._ende(S.ende < S.schluss ? 'acht_stunden' : 'feierabend', S.ende);
            // höchstens ein Ereignis je halbe Stunde, auch nach einem Zeitsprung (Grenze des Kanals)
            else if (t >= S.kund) { S.kund = t + this.R.kundschaft_min * 60; this._melde('job_kundschaft', L, {}); }
          }
        }
      }
      while (this.tag < tag) this._tag(++this.tag);
    }
    // Tageswechsel auf den Spieltag d: bewertet den Tag davor (Arbeitstag = Montag bis Freitag, an dem der Laden öffnet; der Tag der Einstellung zählt nicht;
    // ein Tag, an dem der volle Monatslohn schon verdient ist, zählt nicht – dann darf der Spieler gar nicht arbeiten)
    _tag(d) {
      const St = this.stelle, e = d - 1;
      if (St && e > St.seit_tag) {
        const L = this.w.laeden.get(St.id), wt = ((e % 7) + 7) % 7, voll = this.monat === Math.floor(e / this.T.monat_tage) && this.monat_pf >= this.R.monat_max_pf;
        if (wt < 5 && L.auf && L.auf.werktag && !voll) {
          let min = this._min(e); const S = this.schicht;
          if (S) min += Math.max(0, Math.floor((Math.min(d * TAG, S.da) - Math.max(S.seit, e * TAG)) / 60));
          if (min >= this.R.arbeitstag_min) St.fehl = 0;
          else if (++St.fehl >= this.R.fehltage) { if (S) this._ende('entlassen', Math.min(d * TAG, S.da)); this.sperre.set(St.id, d * TAG + this.R.sperre_tage * TAG); this.z.entlassen++; this._weg('fehltage'); }
        }
      }
      // vergangene Tage und abgelaufene Sperren vergessen (nichts hängt für immer)
      for (const k of [...this.min_tag.keys()]) if (k < d) this.min_tag.delete(k);
      for (const [id, bis] of [...this.sperre]) if (bis <= d * TAG) this.sperre.delete(id);
    }
    // ---------- Prüfsumme und Selbstprüfung ----------
    pruefe() {
      let ueber = 0; for (const m of this.min_tag.values()) if (m > this.R.tag_max_min) ueber++;
      return { schicht_ohne_stelle: this.schicht && !this.stelle ? 1 : 0, lohn_ueber_deckel: this.monat_pf > this.R.monat_max_pf ? 1 : 0, minuten_ueber_tag: ueber };
    }
    zustand() {
      const St = this.stelle, S = this.schicht, z = Object.values(this.z), nr = id => +String(id).replace(/\D/g, '') || 0;
      z.push(St ? nr(St.id) : -1, St ? St.schichten : 0, St ? St.fehl : 0, St ? St.seit : -1, St ? St.pleiten : -1, S ? S.seit : -1, S ? S.ende : -1, S ? S.kund : -1, S ? S.da : -1, this.monat === null ? -1 : this.monat, this.monat_pf / 100, this.sperre.size);
      for (const [id, bis] of this.sperre) z.push(nr(id), bis);
      for (const [d, m] of this.min_tag) z.push(d, m);
      return z;
    }
  }

  // Probelauf für die Prüfung „Gleichlauf“: 45 Spieltage, an jedem Arbeitstag eine Schicht im ersten Kiosk, der eine Stelle hat; jede dritte Schicht bricht der Spieler nach 100 Minuten ab.
  // M: { K3, G3, W3, B3 }, D: { daten, tabellen, orte }
  function probelauf(M, D) {
    const W = new M.K3.Welt({ saat: 1, uhr: { start: 0, tempo: 1800 } }), g = new M.G3.Geld({ orte: D.orte }), w = new M.W3.Wirtschaft({ daten: D.daten, tabellen: D.tabellen, geld: g });
    W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
    const b = new M.B3.Betriebe({ wirtschaft: w, geld: g, tabellen: D.tabellen, daten: D.daten }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
    const a = new Arbeit({ wirtschaft: w, geld: g, betriebe: b, tabellen: D.tabellen, daten: D.daten, sicht: D.sicht || null }); W.melde_an('arbeit', 'folgen', a); a.verbinde(W);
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
