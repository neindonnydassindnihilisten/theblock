// THE BLOCK – Kleinkram: Pfand, Straßenmusik, Tagelohn (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A3; Bauzettel docs/plan/bauzettel-kleinkram-ab.md).
// Fassung 2 (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1335-ausbau-a) nach dem zweiten Prüfer: eine Schicht der Anstellung wird am Zähler der Arbeit erkannt (auch im Zeitsprung),
// Tagelohn und Musik nicht zugleich, kein Tagelohn im gekauften Betrieb, Plätze der Musik je Spieltag des Liedendes. Fassung 1 geschrieben nach der Prüfung test/k3-kleinkram.cjs (F73).
// Der untere Anfang der Leiter, ohne Stelle und ohne Papiere: Flaschen aufheben und abgeben, mit der Gitarre an einer Stelle spielen, morgens am Tor eines Betriebs mit Hof
// als Tagelöhner anheuern. Alles Geld kommt aus dem Topf der Bewohner (hh:lohn) im selben Augenblick, ohne Zwischenstand (Lehre LA6): Pfand über die Kasse des Ladens
// (Topf → Kasse → Spieler, die Kasse bleibt gleich), Münzen direkt (sauber), Tagelohn direkt als Schwarzgeld. Nur der Trödler bekommt beim Kauf der Gitarre Geld (ein Kauf).
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Alles Sichtbare ist Platzhalter. Kein Code aus alt/.
// Läuft ohne Bild in Node und im Browser; fester Spielschritt; rechnet aus der Spieluhr (jeder Zeitsprung ist erlaubt: Tage werden nachgeholt, bezahlt wird nur,
// solange der Spieler zuletzt am Platz gesehen wurde – Lehre LA7); Geld nur über geld.js; eigener fester Zufall aus Saat, Tag und Stelle (keine Abhängigkeit über Pfade).
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const TAGTYP = w => (w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag');
  const REGELN = {
    pfand_pf: 25,            // je Flasche (daten/preise.json „pfand“, altes Spiel)
    neu_gewicht: [50, 35, 15], // neue Flaschen je Stelle und Spieltag: 0 / 1 / 2 (A)
    liegen_max: 3,           // so viele Flaschen liegen höchstens an einer Stelle (A)
    heb_m: 2.5,              // zu Fuß so nah an der Stelle: aufheben (A)
    beutel_max: 20,          // Flaschen im Beutel (A)
    nah_m: 8,                // so nah an Tür oder Mitte des Ladens: abgeben, kaufen, anheuern (wie Betriebe und Arbeit)
    pfand_arten: ['kiosk', 'spaeti', 'supermarkt', 'kaufhalle', 'discounter', 'getraenkemarkt', 'getraenke', 'tankstelle'],
    trink_arten: ['kiosk', 'spaeti', 'imbiss', 'currywurst', 'kneipe', 'hafenkneipe'],   // davor liegen Flaschen
    gitarre_pf: 8000, gitarre_art: 'troedel',   // Gitarre beim Trödel, einmal (A, geschätzt)
    lied_s: 180,             // ein Lied: 3 Spielminuten (A)
    // AUSBAU-A Anfang (Paket A12 Geld-Leiter, Lauf 15, 29.11.2026): 25 statt 12 m – so weit hört man die Musik (job_musik 25 m unten); gemessen je eine Spielwoche mit Platzwechsel: 2 → 31 DM je echte Stunde mit der Gitarre (art/karte3/geldleiter-musik-vorher.txt, geldleiter-test.txt); kippbar
    zuhoerer_m: 25,          // wer am Liedende so nah steht, gibt vielleicht etwas (A)
    // AUSBAU-A Ende
    muenze_p: 0.10,          // je Zuhörer und Lied (A)
    muenzen: [[50, 60], [100, 30], [200, 10]],  // Pfennig und Gewicht (Spanne aus daten/preise.json „gitarre“)
    musik_von_h: 8, musik_bis_h: 22,            // Geld nur für Lieder, die in dieser Zeit enden (A)
    platz_m: 60, platz_lieder: 20,              // je Stelle (Umkreis) höchstens so viele Lieder mit Geld am Spieltag (A)
    musik_weg_m: 5,          // weiter vom Platz weg: die Musik endet (A)
    tagelohn_pf: 3200, tagelohn_min: 240,       // 4 Stunden am Stück, dann 32 DM bar, schwarz; alles oder nichts (A; taz 1992: 1–10 DM je Stunde)
    fenster_min: 120,        // anheuern in den ersten 2 Stunden nach dem Öffnen (A)
    tagelohn_arten: ['lager', 'spedition', 'schrottplatz', 'bootswerft', 'baumarkt', 'fischhalle'],
    weg_m: 25,               // weiter vom Betrieb weg: der Tagelohn ist verloren (wie Arbeit)
    gesucht_ab: 1,           // ab dieser Fahndungsstufe nimmt keiner einen Tagelöhner (wie Arbeit)
    ereignis: { job_pfand: 8, job_musik: 25, job_tagelohn: 12 }, ereignis_s: 60   // Reichweite (m) wie die größte Sicht oder das Hören der Art in npc.js
  };

  // fester Zufall ohne fremde Datei: FNV-1a über die Teile, danach gemischt (gleiche Teile → gleiche Zahl in [0, 1))
  function wurf(...teile) {
    let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; }
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296;
  }
  const waehle = (x, gew) => { const s = gew.reduce((a, b) => a + b, 0); let r = x * s; for (let i = 0; i < gew.length; i++) { if (r < gew[i]) return i; r -= gew[i]; } return gew.length - 1; };
  // neue Flaschen an einer Stelle an einem Spieltag (0, 1 oder 2)
  function neu_flaschen(saat, tag, id, gew = REGELN.neu_gewicht) { return waehle(wurf(saat, 'kk-flaschen', tag, id), gew); }
  // die Stellen, an denen Flaschen liegen: jedes Haltestellen-Schild einmal (Bus und Bahn am selben Schild zählen einmal) und der Sichtpunkt jedes Ladens, in dem getrunken wird
  // o: oepnv (art/karte3/oepnv-daten.json), tram (art/karte3/tram-daten.json), laeden (art/karte3/wirtschaft.json laeden), sicht (npc-daten.json laeden), trink_arten (optional)
  function stellen(o) {
    const S = [], gesehen = new Set(), arten = o.trink_arten || REGELN.trink_arten;
    for (const quelle of [o.oepnv, o.tram]) for (const l of (quelle && quelle.linien) || []) for (const h of l.halte || []) {
      const k = Math.round(h.sx) + '_' + Math.round(h.sy); if (gesehen.has(k)) continue; gesehen.add(k); S.push({ id: 'H' + k, art: 'halt', x: h.sx, y: h.sy, n: 0 });
    }
    for (const l of o.laeden || []) if (arten.includes(l.art)) { const p = (o.sicht && o.sicht[l.id]) || l.tuer || [l.x, l.y]; S.push({ id: l.id, art: 'laden', x: p[0], y: p[1], n: 0 }); }
    return S;
  }

  class Kleinkram {
    // o: wirtschaft, geld, daten (art/karte3/wirtschaft.json – Türen), sicht (npc-daten.json laeden – Ort der Ereignisse an Läden), stellen (aus stellen(), wird kopiert),
    //    leute (x, y, r) → Zahl der Passanten im Umkreis, betriebe (optional: Stand, Pleiten, eigener Betrieb), arbeit (optional: laufende Schicht der Anstellung),
    //    fahndung () → Stufe, gewahrsam () → ja/nein, unterwegs () → ja/nein (Auto, Bus, Bahn, Taxi), saat, gitarre (hat schon eine), regeln (überschreibt REGELN)
    constructor(o) {
      this.w = o.wirtschaft; this.g = o.geld; this.b = o.betriebe || null; this.ar = o.arbeit || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.leute = o.leute || (() => 0); this.fahndung = o.fahndung || (() => 0); this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false);
      this.sicht = o.sicht || null; this.saat = o.saat ?? 1;
      this.tuer = new Map(((o.daten && o.daten.laeden) || []).map(l => [l.id, l.tuer || null]));
      this.stellen = (o.stellen || []).map(q => ({ id: q.id, art: q.art, x: q.x, y: q.y, n: 0 }));
      this.welt = null; this.tag = null;
      this.beutel = 0; this.gitarre = !!o.gitarre;
      // laufende Musik { x, y, seit, lied_ende, lied }, Plätze des Spieltags [{ x, y, n }]; laufender Tagelohn { id, seit, ende, da, pleiten }; Tag des letzten Tagelohns
      this.musik = null; this.plaetze = []; this.platz_tag = null; this.lied_nr = 0; this.tagelohn = null; this.tagelohn_tag = -1;
      this.zuletzt = { pfand: null, lied: null, tagelohn: null }; this.nr = 0;
      this.z = { flaschen: 0, abgegeben: 0, pfand_pf: 0, lieder: 0, lieder_geld: 0, muenzen: 0, musik_pf: 0, tagelohn: 0, tagelohn_pf: 0, tagelohn_verloren: 0, gitarren: 0, gekuerzt_pf: 0, ereignisse: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    // ---------- Hilfen ----------
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    _zufuss() { return !this.gewahrsam() && !this.unterwegs(); }
    _abstand(L) { const p = this._sp(); if (!p) return Infinity; const t = this.tuer.get(L.id); return Math.min(Math.hypot(L.x - p.x, L.y - p.y), t ? Math.hypot(t[0] - p.x, t[1] - p.y) : Infinity); }
    _zu(L) { const s = this.b && this.b.S.get(L.id); if (s && s.stand !== 'offen') return true; const t = this.jetzt(), tag = Math.floor(t / TAG); return !this.w.offen(L, tag, (t - tag * TAG) / 60); }
    _pleiten(id) { const s = this.b && this.b.S.get(id); return s ? s.pleiten : 0; }
    _eigen(id) { const s = this.b && this.b.S.get(id); return !!(s && s.eigen); }
    _schicht() { return !!(this.ar && this.ar.schicht); }
    // Zahl der beendeten Schichten der Arbeit: ändert sie sich, lag eine Schicht dazwischen – auch wenn sie im selben Zeitsprung begann und endete (Lehre LA7: Zähler statt Zustand)
    _schichten() { return this.ar ? this.ar.z.schichten : 0; }
    _ort(L) { const p = this.sicht && this.sicht[L.id]; return p ? [p[0], p[1]] : this.tuer.get(L.id) || [L.x, L.y]; }
    _melde(art, x, y, daten) {
      this.z.ereignisse++;
      this.welt.ereignisse.melde(art, { x, y, reichweite: this.R.ereignis[art] || 0, dauer: this.R.ereignis_s, von: 'kleinkram', daten: daten || {} });
    }
    _topf_s() { const P = this.g.stand(this.w.pool.id); return P ? P.s : 0; }
    // ---------- Pfand ----------
    _aufheben() {
      const p = this._sp(); if (!p || !this._zufuss()) return;
      for (const q of this.stellen) {
        if (q.n <= 0 || this.beutel >= this.R.beutel_max || Math.hypot(q.x - p.x, q.y - p.y) > this.R.heb_m) continue;
        const n = Math.min(q.n, this.R.beutel_max - this.beutel); q.n -= n; this.beutel += n; this.z.flaschen += n;
        this.zuletzt.pfand = { nr: ++this.nr, stelle: q.id, n, t: this.jetzt() };
        this._melde('job_pfand', q.x, q.y, { stelle: q.id, n });
      }
    }
    abgeben(id) {
      const L = this.w.laeden.get(id); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!this.R.pfand_arten.includes(L.art)) return this._nein('kein_pfand');
      if (this.beutel <= 0) return this._nein('keine_flaschen');
      if (this._zu(L)) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      // nur so viele Flaschen, wie der Topf der Bewohner sauber bezahlen kann; der Rest bleibt im Beutel
      const pid = this.w.pool.id, n = Math.min(this.beutel, Math.floor(this._topf_s() / this.R.pfand_pf)), b = n * this.R.pfand_pf;
      if (n <= 0) return this._nein('kein_geld');
      if (!this.g.buche(pid, L.kasse, b, 'pfand_ausgleich', { wie: 'nur_sauber' })) return this._nein('kein_geld');
      if (!this.g.buche(L.kasse, 'sp:bar', b, 'pfand', { wie: 'nur_sauber' })) { this.g.buche(L.kasse, pid, b, 'pfand_ausgleich', { wie: 'nur_sauber' }); return this._nein('kein_geld'); }
      this.beutel -= n; this.z.abgegeben += n; this.z.pfand_pf += b;
      return { ok: true, laden: id, flaschen: n, pf: b };
    }
    // ---------- Gitarre und Straßenmusik ----------
    kaufe_gitarre(id) {
      const L = this.w.laeden.get(id); if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (L.art !== this.R.gitarre_art) return this._nein('keine_gitarre_hier');
      if (this.gitarre) return this._nein('hat_gitarre');
      if (this._zu(L)) return this._nein('zu');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      const B = this.g.stand('sp:bar'); if (!B || B.s + B.w < this.R.gitarre_pf) return this._nein('kein_geld');
      if (!this.g.bezahle(L.kasse, this.R.gitarre_pf, { grund: 'gitarre' })) return this._nein('kein_geld');
      this.gitarre = true; this.z.gitarren++; return { ok: true, laden: id, pf: this.R.gitarre_pf };
    }
    spiele() {
      if (!this.gitarre) return this._nein('keine_gitarre');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (this.musik) return this._nein('spielt_schon');
      if (this._schicht()) return this._nein('bei_der_arbeit');
      if (this.tagelohn) return this._nein('tagelohn_laeuft');
      const p = this._sp(); if (!p) return this._nein('nicht_moeglich');
      const t = this.jetzt(); this.musik = { x: p.x, y: p.y, seit: t, lied_ende: t + this.R.lied_s, lied: 1, sch: this._schichten() };
      this._melde('job_musik', p.x, p.y, { lied: 1 });
      return { ok: true, x: p.x, y: p.y };
    }
    hoere_auf() { if (!this.musik) return this._nein('spielt_nicht'); this.musik = null; return { ok: true }; }
    // die Plätze gelten für den Spieltag, an dem das Lied endet (auch wenn es erst nach Mitternacht abgerechnet wird)
    _platz(x, y, tag) { if (this.platz_tag !== tag) { this.platz_tag = tag; this.plaetze = []; } let P = this.plaetze.find(q => Math.hypot(q.x - x, q.y - y) <= this.R.platz_m); if (!P) { P = { x, y, n: 0 }; this.plaetze.push(P); } return P; }
    // ein Lied ist zu Ende (zur Spielzeit ende): wer bis zuhoerer_m (25 m) steht, gibt vielleicht eine Münze – nur 8 bis 22 Uhr und nur 20 Lieder je Stelle am Spieltag
    _lied_ende(M, ende) {
      const nr = ++this.lied_nr, tag = Math.floor(ende / TAG), h = (ende - tag * TAG) / 3600, P = this._platz(M.x, M.y, tag);
      let zuh = 0, muenzen = [], b = 0;
      if (h >= this.R.musik_von_h && h < this.R.musik_bis_h && P.n < this.R.platz_lieder) {
        P.n++; this.z.lieder_geld++; zuh = Math.max(0, Math.floor(this.leute(M.x, M.y, this.R.zuhoerer_m) || 0));
        const gew = this.R.muenzen.map(m => m[1]);
        for (let i = 0; i < zuh; i++) if (wurf(this.saat, 'kk-gibt', nr, i) < this.R.muenze_p) muenzen.push(this.R.muenzen[waehle(wurf(this.saat, 'kk-muenze', nr, i), gew)][0]);
        const soll = muenzen.reduce((a, c) => a + c, 0), da = Math.min(soll, this._topf_s());
        // hat der Topf zu wenig sauberes Geld, fallen die letzten Münzen weg
        while (muenzen.length && muenzen.reduce((a, c) => a + c, 0) > da) muenzen.pop();
        b = muenzen.reduce((a, c) => a + c, 0); this.z.gekuerzt_pf += soll - b;
        if (b > 0 && !this.g.buche(this.w.pool.id, 'sp:bar', b, 'strassenmusik', { wie: 'nur_sauber' })) { this.z.gekuerzt_pf += b; b = 0; muenzen = []; }
        this.z.muenzen += muenzen.length; this.z.musik_pf += b;
      }
      this.z.lieder++;
      const daten = { lied: nr, zuhoerer: zuh, muenzen, pf: b, t: ende };
      this.zuletzt.lied = Object.assign({ nr: ++this.nr }, daten);
      this.welt.ereignisse.melde('kleinkram_lied', { x: M.x, y: M.y, reichweite: 0, dauer: this.R.ereignis_s, von: 'kleinkram', daten });
    }
    _musik_schritt(t) {
      const M = this.musik, p = this._sp();
      if (!this._zufuss() || this._schicht() || this._schichten() !== M.sch || !p || Math.hypot(p.x - M.x, p.y - M.y) > this.R.musik_weg_m) { this.musik = null; return; }
      // höchstens ein Lied endet je Schritt – auch nach einem Zeitsprung (kein Geld für übersprungene Zeit); das nächste beginnt jetzt
      if (t >= M.lied_ende) { this._lied_ende(M, M.lied_ende); M.lied++; M.lied_ende = t + this.R.lied_s; this._melde('job_musik', M.x, M.y, { lied: M.lied }); }
    }
    // ---------- Tagelohn ----------
    tagelohn_auskunft(id) {
      const L = this.w.laeden.get(id), t = this.jetzt(), tag = Math.floor(t / TAG), mi = (t - tag * TAG) / 60; if (!L) return this._nein('nicht_moeglich');
      if (this.gewahrsam()) return this._nein('gewahrsam');
      if (this.unterwegs()) return this._nein('unterwegs');
      if (!this.R.tagelohn_arten.includes(L.art)) return this._nein('kein_tagelohn');
      if (this.tagelohn) return this._nein('laeuft');
      if (this.tagelohn_tag === tag) return this._nein('heute_schon');
      if (this.musik) return this._nein('spielt');
      if (this._schicht()) return this._nein('bei_der_arbeit');
      if (this._eigen(id)) return this._nein('eigener_betrieb');
      if (this.fahndung() >= this.R.gesucht_ab) return this._nein('gesucht');
      if (this._zu(L)) return this._nein('zu');
      const a = L.auf && L.auf[TAGTYP(((tag % 7) + 7) % 7)];
      if (!a || mi < a[0] || mi >= a[0] + this.R.fenster_min) return this._nein('zu_spaet');
      if (this._abstand(L) > this.R.nah_m) return this._nein('zu_weit');
      return { ok: true, betrieb: id, pf: this.R.tagelohn_pf, min: this.R.tagelohn_min };
    }
    anheuern(id) {
      const r = this.tagelohn_auskunft(id); if (!r.ok) return r;
      const t = this.jetzt(), L = this.w.laeden.get(id); this.tagelohn = { id, seit: t, ende: t + this.R.tagelohn_min * 60, da: t, pleiten: this._pleiten(id), sch: this._schichten() }; this.tagelohn_tag = Math.floor(t / TAG);
      const o = this._ort(L); this._melde('job_tagelohn', o[0], o[1], { betrieb: id, was: 'beginn' });
      return r;
    }
    aufgeben() { if (!this.tagelohn) return this._nein('kein_tagelohn'); this._tl_ende('aufgegeben', false); return { ok: true }; }
    _tl_ende(grund, zahlen) {
      const T = this.tagelohn, L = this.w.laeden.get(T.id); this.tagelohn = null; let b = 0;
      if (zahlen) { b = Math.min(this.R.tagelohn_pf, this._topf_s()); if (b > 0 && !this.g.buche_schwarz(this.w.pool.id, 'sp:bar', b, 'tagelohn')) b = 0; this.z.gekuerzt_pf += this.R.tagelohn_pf - b; this.z.tagelohn++; this.z.tagelohn_pf += b; }
      else this.z.tagelohn_verloren++;
      this.zuletzt.tagelohn = { nr: ++this.nr, betrieb: T.id, grund, pf: b, t: zahlen ? T.ende : T.da };
      if (zahlen) { const o = this._ort(L); this._melde('job_tagelohn', o[0], o[1], { betrieb: T.id, was: 'ende' }); }
    }
    _tl_schritt(t) {
      const T = this.tagelohn, L = this.w.laeden.get(T.id), s = this.b && this.b.S.get(T.id);
      if (this._schicht() || this._schichten() !== T.sch) return this._tl_ende('schicht', false);
      if (this._eigen(T.id)) return this._tl_ende('eigener_betrieb', false);
      if ((s && s.stand !== 'offen') || this._pleiten(T.id) !== T.pleiten) return this._tl_ende('betrieb_zu', false);
      // wer weggeht (auch in einen Wagen) oder festgenommen wird, bekommt nichts – auch wenn er zurückkommt; bezahlt wird nur, wenn er bis zum Ende am Betrieb war
      if (!this._zufuss() || this._abstand(L) > this.R.weg_m) return this._tl_ende(this.gewahrsam() ? 'festnahme' : 'gegangen', false);
      T.da = Math.min(t, T.ende);
      if (T.da >= T.ende) this._tl_ende('fertig', true);
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) {
      this.welt = welt; const t = welt.uhr.t, tag = Math.floor(t / TAG);
      if (this.tag === null) { this.tag = tag; for (const q of this.stellen) q.n = Math.min(this.R.liegen_max, neu_flaschen(this.saat, tag, q.id, this.R.neu_gewicht)); }
      // Tageswechsel (auch nach einem Zeitsprung: jeder Tag wird nachgeholt): neue Flaschen (die Plätze der Musik hängen am Tag des Liedendes, _platz)
      while (this.tag < tag) { this.tag++; for (const q of this.stellen) q.n = Math.min(this.R.liegen_max, q.n + neu_flaschen(this.saat, this.tag, q.id, this.R.neu_gewicht)); }
      if (this.tagelohn) this._tl_schritt(t);
      if (this.musik) this._musik_schritt(t);
      this._aufheben();
    }
    // ---------- Prüfsumme und Selbstprüfung ----------
    pruefe() {
      let liegen = 0; for (const q of this.stellen) if (q.n < 0 || q.n > this.R.liegen_max) liegen++;
      let plaetze = 0; for (const P of this.plaetze) if (P.n > this.R.platz_lieder) plaetze++;
      return { beutel: this.beutel < 0 || this.beutel > this.R.beutel_max ? 1 : 0, stellen: liegen, musik_ohne_gitarre: this.musik && !this.gitarre ? 1 : 0, platz_ueber: plaetze,
        tagelohn_und_schicht: this.tagelohn && this._schicht() ? 1 : 0 };
    }
    zustand() {
      const M = this.musik, T = this.tagelohn, nr = id => +String(id).replace(/\D/g, '') || 0;
      const z = Object.values(this.z);
      z.push(this.tag === null ? -1 : this.tag, this.beutel, this.gitarre ? 1 : 0, this.lied_nr, this.tagelohn_tag);
      z.push(M ? 1 : 0, M ? M.x : 0, M ? M.y : 0, M ? M.seit : -1, M ? M.lied_ende : -1, M ? M.lied : 0, M ? M.sch : -1, this.platz_tag === null ? -1 : this.platz_tag);
      z.push(T ? nr(T.id) : -1, T ? T.seit : -1, T ? T.ende : -1, T ? T.da : -1, T ? T.sch : -1, this.plaetze.length);
      for (const P of this.plaetze) z.push(P.x, P.y, P.n);
      for (const q of this.stellen) z.push(q.n);
      return z;
    }
  }

  // Probelauf für die Prüfung „Gleichlauf“: 14 Spieltage – an jedem Werktag und Samstag ein Tagelohn im ersten Lager, mittags eine Runde an 10 Stellen und abgeben am ersten Kiosk,
  // nachmittags eine halbe Stunde Musik an einem festen Ort (6 Zuhörer, fest). M: { K3, G3, W3, B3 }, D: { daten, tabellen, orte, sicht, oepnv, tram }
  function probelauf(M, D) {
    const W = new M.K3.Welt({ saat: 1, uhr: { start: 0, tempo: 1800 } }), g = new M.G3.Geld({ orte: D.orte }), w = new M.W3.Wirtschaft({ daten: D.daten, tabellen: D.tabellen, geld: g });
    W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
    const b = new M.B3.Betriebe({ wirtschaft: w, geld: g, tabellen: D.tabellen, daten: D.daten }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
    const S = stellen({ oepnv: D.oepnv, tram: D.tram, laeden: D.daten.laeden, sicht: D.sicht });
    const k = new Kleinkram({ wirtschaft: w, geld: g, betriebe: b, daten: D.daten, sicht: D.sicht, stellen: S, leute: () => 6, saat: 1 }); W.melde_an('kleinkram', 'folgen', k); k.verbinde(W);
    const nach = (a, c) => (a.id < c.id ? -1 : 1), tuer = l => l.tuer || [l.x, l.y], an = p => { W.spieler = { x: p[0], y: p[1], blick: 0 }; }, bis = z => { if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
    const lager = D.daten.laeden.filter(l => l.art === 'lager').sort(nach)[0], kiosk = D.daten.laeden.filter(l => l.art === 'kiosk').sort(nach)[0], troedel = D.daten.laeden.filter(l => l.art === 'troedel').sort(nach)[0];
    g.schoepfe('sp:bar', 10000, 's', 'entwickler');
    let fehler = 0;
    for (let d = 0; d < 14; d++) {
      if (d % 7 < 6 && lager && lager.auf && lager.auf[TAGTYP(d % 7)]) { bis(d * TAG + lager.auf[TAGTYP(d % 7)][0] * 60); an(tuer(lager)); k.anheuern(lager.id); W.laufe(250 * 60); }
      bis(d * TAG + 12 * 3600); for (const q of k.stellen.filter(q => q.n > 0).slice(0, 10)) { an([q.x, q.y]); W.laufe(60); }
      if (kiosk) { an(tuer(kiosk)); k.abgeben(kiosk.id); }
      if (!k.gitarre && troedel && d % 7 < 5) { an(tuer(troedel)); k.kaufe_gitarre(troedel.id); }
      bis(d * TAG + 15 * 3600); an([0, 0]); if (k.spiele().ok) { W.laufe(30 * 60); k.hoere_auf(); }
      bis((d + 1) * TAG);
      if (Object.values(g.pruefe()).some(x => x) || Object.values(w.pruefe()).some(x => x) || Object.values(k.pruefe()).some(x => x)) fehler++;
    }
    return { summe: W.pruefsumme(), flaschen: k.z.flaschen, pfand_pf: k.z.pfand_pf, musik_pf: k.z.musik_pf, tagelohn_pf: k.z.tagelohn_pf, fehler };
  }

  const KK = { Kleinkram, REGELN, stellen, neu_flaschen, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = KK; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Kleinkram3: KK });
})(typeof window !== 'undefined' ? window : globalThis);
