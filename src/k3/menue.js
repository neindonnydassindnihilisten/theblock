// THE BLOCK – Menü-Kern: Hauptmenü, Pause, Einstellungen, Tastenbelegung, Seitenbuch der Spielstände (Strang M, Paket U1; Auftrag 2026-12-09-0818-u1;
// Bauzettel docs/plan/bauzettel-menue-mh.md). Geschrieben nach der Prüfung test/k3-menue.cjs (Ausgangswert „Kern fehlt“, art/karte3/menue-ausgangswert.txt).
// Plan U (mechaniken-plan.md Abschnitt 4; Wunsch 09.12., 00:19 „Ganz wichtig: UI und ein Hauptmenü“): Hauptmenü (Neues Spiel, Weiterspielen, Laden, Einstellungen,
// Beenden), Pause mit Einstellungen (Grafik, Ton, Tasten, Sicht); Speichern als abgerissene Seite, Reste aller Speicherungen bleiben am Rand (Entscheidung 09.12., 00:36).
// Simulation und Darstellung getrennt (mehrspieler.md Regel 1): der Kern kennt keine Seite, keinen Speicher des Browsers, keine Uhr des Rechners. Er liefert Einträge
// und Befehle ({ art: 'start' | 'weiter' | 'pause' | 'speichern' | 'laden' | 'neu_laden' | 'hauptmenue' | 'beenden' | 'einst' }); die Schicht
// (tools/karte3/menue_schicht.js) zeichnet und führt aus. Ob gespeichert werden darf, sagt spielstand.js (kann_speichern) – hier keine eigene Regel.
// Texte sind sachliche Platzhalter. Regeln und Zahlen: entschieden nach Vorschlag, 09.–12.12., kippbar (wahlen-m.md W-U1-…).
(function (wurzel) {
  'use strict';
  const REGELN = {
    voll_max: 4,                     // volle Seiten (ein Stand ≈ 0,58 MB, Speicher des Browsers ≈ 5 Mio. Zeichen; W-U1-4)
    aufl: [1, 0.75, 0.5],            // Auflösung des Zeichenpuffers
    ton_schritt: 0.1,
    sichten: [0, 1, 2],              // 0 von oben, 1 Schulter, 2 Brust (3 = Flug ist Werkzeug, keine Startsicht)
    gesperrt: ['Escape', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],   // Esc: Pause oder zurück; 1–4: Sicht und Gänge
    // KeyX: Schnelllauf im Motor (welt_motor.html, taste.KeyX; zweiter Prüfer U2, Befund 1)
    // von anderen Schichten belegt, nicht umbelegbar und nicht als neue Taste wählbar (zweiter Prüfer U1, Befund 3; gelesen 09.12.: welt_motor.html, spiel.js, spiel_zugang.js,
    // innen_motor.js, kampfprobe_schicht.js, geld_probe.js, Menü L mit Ziffern)
    belegt: ['KeyX', 'KeyH', 'KeyU', 'KeyO', 'KeyN', 'KeyR', 'KeyT', 'KeyB', 'KeyG', 'KeyK', 'KeyP', 'Digit0', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Enter', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
  };
  // Grundbelegung des Spiels (aus welt_motor.html, spiel.js, spiel_ui.js, aktionen_schicht.js gelesen, 09.12.); Bedeutung = sachlicher Text
  const GRUND = [
    { code: 'KeyW', t: 'Vorwärts / Gas' }, { code: 'KeyS', t: 'Zurück / Bremse' }, { code: 'KeyA', t: 'Links' }, { code: 'KeyD', t: 'Rechts' },
    { code: 'KeyQ', t: 'Kamera links drehen' }, { code: 'KeyE', t: 'Handlung / Kamera rechts drehen' }, { code: 'ShiftLeft', t: 'Rennen' }, { code: 'Space', t: 'Springen / Handbremse' },
    { code: 'KeyF', t: 'Einsteigen / Aussteigen' }, { code: 'KeyL', t: 'Menü der Handlungen' }, { code: 'KeyM', t: 'Stadtplan' }, { code: 'KeyC', t: 'Schulter wechseln' },
    { code: 'KeyV', t: 'Sicht wechseln' },
    { code: 'KeyZ', t: 'Auf die Uhr sehen' }, { code: 'KeyI', t: 'Ins Portemonnaie sehen' }, { code: 'Tab', t: 'Beutel öffnen' }   /* MH-M U3b (Auftrag 2026-12-09-1418-u3b): Beutel in vier Reitern (W-U3b-1); Tab war nur im Menü selbst benutzt (menue_schicht.js), nicht mehr „belegt“ */
       // U2 (Auftrag 2026-12-09-1119-u2): Blick aufs Handgelenk (KeyZ = Taste links unten, auf deutschen Tastaturen Y), Portemonnaie (W-U2-1)
  ];
  const GRUND_SET = new Set(GRUND.map(g => g.code));
  const REITER = ['grafik', 'ton', 'tasten', 'sicht'];
  const SICHT_T = ['Von oben', 'Schulter', 'Brust'];
  const GRUND_T = { keine_wohnung: 'nur an oder in der eigenen Wohnung', gesucht: 'nicht während der Fahndung', gewahrsam: 'nicht im Gewahrsam', im_auto: 'nur zu Fuß', fahrgast: 'nur zu Fuß',
    laeuft_schicht: 'erst die Schicht beenden', laeuft_tagelohn: 'erst den Tagelohn beenden', laeuft_musik: 'erst die Musik beenden', laeuft_auftrag: 'erst den Auftrag beenden',
    laeuft_stand: 'erst den Stand abbauen', laeuft_ueberfall: 'erst den Überfall beenden', nicht_frisch: 'die Stadt läuft schon – Seite neu laden', belegt: 'Taste gehört schon einer anderen Bedienung' };

  const kopie = o => JSON.parse(JSON.stringify(o));
  const vorgabe = () => ({ fassung: 1, grafik: { aufl: 1 }, ton: { gesamt: 0.8, stumm: false }, sicht: { start: 1 }, tasten: {}, pause_haelt_welt: true });
  const rund = x => Math.round(x * 10) / 10;
  const PRUEFE = {
    'grafik.aufl': w => REGELN.aufl.includes(w),
    'ton.gesamt': w => typeof w === 'number' && w >= 0 && w <= 1 && Math.abs(rund(w) - w) < 1e-9,
    'ton.stumm': w => typeof w === 'boolean',
    'sicht.start': w => REGELN.sichten.includes(w)
  };
  const ist_code = c => typeof c === 'string' && /^[A-Z][A-Za-z0-9]{1,20}$/.test(c);
  function tasten_gut(T) {
    if (!T || typeof T !== 'object' || Array.isArray(T)) return false;
    const neu = new Set();
    for (const [o, n] of Object.entries(T)) { if (!GRUND_SET.has(o) || !ist_code(n) || REGELN.gesperrt.includes(n) || REGELN.belegt.includes(n) || o === n || neu.has(n)) return false; neu.add(n); }
    return true;
  }
  function gueltig(e) {
    if (!e || typeof e !== 'object' || Array.isArray(e) || e.fassung !== 1) return false;
    for (const k of ['grafik', 'ton', 'sicht']) if (!e[k] || typeof e[k] !== 'object') return false;
    for (const [p, f] of Object.entries(PRUEFE)) { const [a, b] = p.split('.'); if (!f(e[a][b])) return false; }
    return tasten_gut(e.tasten) && typeof e.pause_haelt_welt === 'boolean';
  }
  function lies_einst(text) { try { const e = JSON.parse(text); return gueltig(e) ? e : vorgabe(); } catch (x) { return vorgabe(); } }
  function setze(e, pfad, wert) {
    const f = PRUEFE[pfad]; if (!f) return { ok: false, grund: 'unbekannt' };
    if (!f(wert)) return { ok: false, grund: 'ungueltig' };
    const n = kopie(e), [a, b] = pfad.split('.'); n[a][b] = wert; return { ok: true, einst: n };
  }
  // ---------- Tasten: tasten = { Grund-Code: neuer Code } ----------
  // neue Taste → Bedeutung (Grund-Code); eine Grund-Taste, deren Bedeutung woanders liegt und die keine andere Bedeutung bekommen hat, ist frei (null)
  function uebersetze(e, code) {
    const T = (e && e.tasten) || {};
    for (const [o, n] of Object.entries(T)) if (n === code) return o;
    if (Object.prototype.hasOwnProperty.call(T, code)) return null;
    return code;
  }
  const taste_von = (e, orig) => (e.tasten && e.tasten[orig]) || orig;   // welche Taste trägt diese Bedeutung jetzt
  function belege(e, orig, neu) {
    if (!GRUND_SET.has(orig)) return { ok: false, grund: 'unbekannt' };
    if (!ist_code(neu) || REGELN.gesperrt.includes(neu)) return { ok: false, grund: 'gesperrt' };
    if (REGELN.belegt.includes(neu)) return { ok: false, grund: 'belegt' };
    const n = kopie(e), alt = taste_von(n, orig);
    // wer trägt die neue Taste heute? → Tausch: diese Bedeutung bekommt die bisherige Taste von orig
    const anderer = uebersetze(n, neu);
    let getauscht = null;
    if (anderer && anderer !== orig && GRUND_SET.has(anderer)) { getauscht = anderer; if (alt === anderer) delete n.tasten[anderer]; else n.tasten[anderer] = alt; }
    if (neu === orig) delete n.tasten[orig]; else n.tasten[orig] = neu;
    if (getauscht && n.tasten[getauscht] === getauscht) delete n.tasten[getauscht];
    if (!tasten_gut(n.tasten)) return { ok: false, grund: 'ungueltig' };
    return { ok: true, einst: n, getauscht };
  }
  function tasten_zurueck(e) { const n = kopie(e); n.tasten = {}; return n; }

  // ---------- Seitenbuch: jede Speicherung eine Seite; alle Reste bleiben, nur die jüngsten voll_max tragen den Stand ----------
  const neues_buch = () => ({ fassung: 1, nr: 0, seiten: [], staende: {} });
  function seite_neu(buch, stand, meta = {}, voll_max = REGELN.voll_max) {
    const b = kopie(buch), nr = b.nr + 1; b.nr = nr;
    b.seiten.push({ nr, echt: meta.echt || '', t: stand.t, ort: { x: stand.ort.x, y: stand.ort.y }, bar_pf: meta.bar_pf ?? null, ruf: meta.ruf ?? null, wohnung: meta.wohnung ?? null, entw: !!meta.entw });
    if (meta.stat && typeof meta.stat === 'object') b.seiten[b.seiten.length - 1].stat = kopie(meta.stat);   // MH-M U3c: Grundstock der Taten (statistik.js) reist in der Seite
    if (meta.ba && typeof meta.ba === 'object') b.seiten[b.seiten.length - 1].ba = kopie(meta.ba);   // MH-M K1b: Zustand der Basis (basis.js) reist in der Seite (W-K1b-5)
    if (meta.gh && typeof meta.gh === 'object') b.seiten[b.seiten.length - 1].gh = kopie(meta.gh);   // MH-M K2b: Zustand des Growhauses (growhaus.js) reist in der Seite (W-K2b-3)
    if (meta.bau && typeof meta.bau === 'object') b.seiten[b.seiten.length - 1].bau = kopie(meta.bau);   // MH-M K3b: Zustand des Bausystems (bauen.js) reist in der Seite (W-K3b-4)
    b.staende[nr] = kopie(stand);
    const abgefallen = [], volle = Object.keys(b.staende).map(Number).sort((x, y) => x - y);
    while (volle.length > Math.max(0, voll_max)) { const a = volle.shift(); delete b.staende[a]; abgefallen.push(a); }
    return { buch: b, nr, abgefallen };
  }
  const voll = (buch, nr) => (buch && buch.staende && buch.staende[nr]) || null;
  function juengste_volle(buch) { const v = Object.keys((buch && buch.staende) || {}).map(Number); return v.length ? Math.max(...v) : null; }
  function lies_buch(text) {
    try {
      const b = JSON.parse(text);
      if (!b || b.fassung !== 1 || !Number.isInteger(b.nr) || !Array.isArray(b.seiten) || !b.staende || typeof b.staende !== 'object') return neues_buch();
      if (!b.seiten.every(s => s && Number.isInteger(s.nr) && s.nr <= b.nr && s.ort)) return neues_buch();
      return b;
    } catch (x) { return neues_buch(); }
  }

  // ---------- Menü-Automat ----------
  class Menue {
    constructor(o = {}) {
      this.zustand = o.zustand || 'haupt'; this.einst = o.einst || vorgabe(); this.reiter = 'grafik';
      this._frisch = o.frisch || (() => true); this._kann = o.kann_speichern || (() => ({ ok: false, grund: 'kein_spielstand' })); this._buch = o.buch || (() => neues_buch());
      this.zurueck_zu = []; this.frage_ziel = null; this.warte = null; this.seite_nr = null; this.aus_spiel = false;
    }
    reiter_liste() { return REITER.slice(); }
    _auf(z) { this.zurueck_zu.push(this.zustand); this.zustand = z; }
    _ab() { this.zustand = this.zurueck_zu.pop() || (this.zustand === 'haupt' ? 'haupt' : 'pause'); }
    eintraege() {
      const b = this._buch(), hatVoll = juengste_volle(b) !== null, hatSeite = b.seiten.length > 0, E = (id, t, an = true, grund = null) => ({ id, t, an, grund });
      switch (this.zustand) {
        case 'haupt': return [E('neu', 'Neues Spiel'), E('weiter', 'Weiterspielen', hatVoll, hatVoll ? null : 'kein_spielstand'), E('laden', 'Laden', hatSeite, hatSeite ? null : 'kein_spielstand'),
          E('einst', 'Einstellungen'), E('beenden', 'Beenden')];
        case 'pause': { const k = this._kann() || {}; return [E('weiter', 'Weiterspielen'), E('speichern', 'Speichern', !!k.ok, k.ok ? null : (k.grund || 'nein')), E('laden', 'Laden', hatSeite, hatSeite ? null : 'kein_spielstand'),
          E('fortschritt', 'Fortschritt') /* MH-M U3c */, E('einst', 'Einstellungen'), E('haupt', 'Hauptmenü'), E('beenden', 'Beenden')]; }
        case 'laden': return b.seiten.slice().reverse().map(s => E('seite:' + s.nr, 'Seite ' + s.nr, !!voll(b, s.nr), voll(b, s.nr) ? null : 'nur_rest'));
        case 'seite': return [E('zurueck', 'Zurück')];
        case 'fortschritt': return [E('zurueck', 'Zurück')];                       // MH-M U3c: Seite „Fortschritt“ (statistik.js)
        case 'frage': return [E('ja', 'Ja'), E('nein', 'Nein')];
        case 'beendet': return [E('haupt', 'Hauptmenü')];
        case 'warte_taste': return [];
        case 'einst': return this._einst_eintraege();
        default: return [];
      }
    }
    _einst_eintraege() {
      const e = this.einst, E = (id, t, an = true, wert = null) => ({ id, t, an, grund: null, wert });
      const R = REITER.map(r => E('reiter:' + r, '[' + r + ']', true, this.reiter === r));
      if (this.reiter === 'grafik') return R.concat(REGELN.aufl.map(a => E('aufl:' + a, 'Auflösung ' + Math.round(a * 100) + ' %', true, e.grafik.aufl === a)));
      if (this.reiter === 'ton') return R.concat([E('ton:-', 'Leiser', e.ton.gesamt > 0, Math.round(e.ton.gesamt * 100) + ' %'), E('ton:+', 'Lauter', e.ton.gesamt < 1, Math.round(e.ton.gesamt * 100) + ' %'), E('stumm', 'Stumm', true, e.ton.stumm)]);
      if (this.reiter === 'sicht') return R.concat(REGELN.sichten.map(s => E('sicht:' + s, 'Startsicht: ' + SICHT_T[s], true, e.sicht.start === s)));
      return R.concat(GRUND.map(g => E('taste:' + g.code, g.t, true, taste_von(e, g.code))), [E('tasten_zurueck', 'Alle Tasten zurücksetzen')]);
    }
    _einst(n) { this.einst = n; return { art: 'einst', einst: n }; }
    waehle(id) {
      const L = this.eintraege(), x = L.find(q => q.id === id);
      if (!x || !x.an) return null;
      const z = this.zustand;
      if (z === 'haupt') {
        if (id === 'neu') { if (this._frisch()) { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'start' }; } return { art: 'neu_laden', ziel: 'neu' }; }
        if (id === 'weiter') return this._laden(juengste_volle(this._buch()));
        if (id === 'laden') { this._auf('laden'); return null; }
        if (id === 'einst') { this._auf('einst'); return null; }
        if (id === 'beenden') { this.zustand = 'beendet'; this.zurueck_zu = []; return { art: 'beenden' }; }
      }
      if (z === 'pause') {
        if (id === 'weiter') { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'weiter' }; }
        if (id === 'speichern') return { art: 'speichern' };
        if (id === 'laden') { this._auf('laden'); return null; }
        if (id === 'fortschritt') { this._auf('fortschritt'); return null; }   // MH-M U3c
        if (id === 'einst') { this._auf('einst'); return null; }
        if (id === 'haupt' || id === 'beenden') { this.frage_ziel = id; this._auf('frage'); return null; }
      }
      if (z === 'frage') {
        if (id === 'nein') { this.frage_ziel = null; this._ab(); return null; }
        const ziel = this.frage_ziel; this.frage_ziel = null; this.zurueck_zu = [];
        if (ziel === 'haupt') { this.zustand = 'haupt'; return { art: 'hauptmenue' }; }
        if (ziel === 'beenden') { this.zustand = 'beendet'; return { art: 'beenden' }; }
        if (ziel && ziel.startsWith('seite:')) { this.zustand = 'pause'; return this._laden(+ziel.slice(6)); }
        return null;
      }
      if (z === 'laden' && id.startsWith('seite:')) {
        // aus der Pause in laufender Welt: erst nachfragen (ungespeicherter Fortschritt geht verloren; zweiter Prüfer U1, Befund 4)
        if (!this._frisch() && this.zurueck_zu.includes('pause')) { this.frage_ziel = id; this._auf('frage'); return null; }
        return this._laden(+id.slice(6));
      }
      if (z === 'seite') return this._seite_zu();
      if (z === 'fortschritt') { this._ab(); return null; }               // MH-M U3c: Zurück
      if (z === 'beendet' && id === 'haupt') { this.zustand = 'haupt'; this.zurueck_zu = []; return { art: 'hauptmenue' }; }
      if (z === 'einst') return this._waehle_einst(id);
      return null;
    }
    _laden(nr) {
      if (nr === null || !voll(this._buch(), nr)) return null;
      if (this._frisch()) { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'laden', nr }; }
      return { art: 'neu_laden', ziel: 'laden', nr };
    }
    _waehle_einst(id) {
      const e = this.einst;
      if (id.startsWith('reiter:')) { this.reiter = id.slice(7); return null; }
      if (id.startsWith('aufl:')) { const r = setze(e, 'grafik.aufl', +id.slice(5)); return r.ok ? this._einst(r.einst) : null; }
      if (id === 'ton:-' || id === 'ton:+') { const r = setze(e, 'ton.gesamt', rund(Math.min(1, Math.max(0, e.ton.gesamt + (id === 'ton:+' ? 1 : -1) * REGELN.ton_schritt)))); return r.ok ? this._einst(r.einst) : null; }
      if (id === 'stumm') return this._einst(setze(e, 'ton.stumm', !e.ton.stumm).einst);
      if (id.startsWith('sicht:')) { const r = setze(e, 'sicht.start', +id.slice(6)); return r.ok ? this._einst(r.einst) : null; }
      if (id.startsWith('taste:')) { this.warte = id.slice(6); this._auf('warte_taste'); return null; }
      if (id === 'tasten_zurueck') return this._einst(tasten_zurueck(e));
      return null;
    }
    // im Zustand warte_taste: die nächste gedrückte Taste (Code); Esc bricht ab
    taste(code) {
      if (this.zustand !== 'warte_taste') return null;
      const orig = this.warte; this.warte = null; this._ab();
      if (code === 'Escape') return null;
      const r = belege(this.einst, orig, code);
      return r.ok ? this._einst(r.einst) : { art: 'fehler', grund: r.grund };
    }
    // nach einer Speicherung: die Seite zeigen (aus dem Spiel heraus über die Pause; ist die Seite schon offen, nur die Nummer)
    // aus dem Spiel heraus (Handlung „Speichern“) führt „Zurück“ wieder ins Spiel, aus der Pause in die Pause (zweiter Prüfer U1, Befund 7)
    zeige_seite(nr) { this.seite_nr = nr; if (this.zustand === 'spiel') { this.aus_spiel = true; this.zustand = 'seite'; this.zurueck_zu = []; return; } if (this.zustand !== 'seite') { this.aus_spiel = false; this._auf('seite'); } }
    _seite_zu() { if (this.aus_spiel) { this.aus_spiel = false; this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'weiter' }; } this._ab(); return null; }
    // Esc
    zurueck() {
      const z = this.zustand;
      if (z === 'spiel') { this.zustand = 'pause'; this.zurueck_zu = []; return { art: 'pause' }; }
      if (z === 'pause') { this.zustand = 'spiel'; this.zurueck_zu = []; return { art: 'weiter' }; }
      if (z === 'warte_taste') return this.taste('Escape');
      if (z === 'frage') { this.frage_ziel = null; this._ab(); return null; }
      if (z === 'seite') return this._seite_zu();
      if (z === 'einst' || z === 'laden' || z === 'fortschritt') { this._ab(); return null; }   // MH-M U3c: fortschritt
      return null;                                                    // haupt, beendet: Esc tut nichts
    }
  }

  const Menue3 = { REGELN, GRUND, REITER, GRUND_T, Menue, vorgabe, gueltig, lies_einst, setze, belege, uebersetze, tasten_zurueck, neues_buch, seite_neu, voll, juengste_volle, lies_buch };
  if (typeof module !== 'undefined' && module.exports) module.exports = Menue3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Menue3 = Menue3; }
})(typeof window !== 'undefined' ? window : globalThis);
