// THE BLOCK – Waren: eine Preis- und Wirkungstabelle, ein Kauf (Strang M, Paket Ü3; Auftrag 2026-12-10-1140-ue3; Bauzettel docs/plan/bauzettel-waren-mh.md).
// Geschrieben nach der Prüfung test/k3-waren.cjs (Ausgangswert 0 von 5, art/karte3/ue3/waren-ausgangswert.txt).
// Die Tabelle ist daten/wirtschaft.json: Preis je Ware und Laden-Art in arten.<art>.waren (einzige Preisstelle), Wirkung je Warenname im Block „wirkung“
// (art essen/verband/kleidung, leben, satt_h). Ein Kauf für Theke (laden_theke.js) und Aktionen (aktionen.js): erst fragt der Kern der Wirkung (leben.js,
// polizei2.js: ware_darf), dann bucht die Wirtschaft (Preis nach Lager, Geld nur über geld.js: wirtschaft.spieler_kauft), dann wirkt die Ware (ware_wirkt).
// Kein Zufall, keine Rechneruhr, kein eigener Zustand. Läuft in Node und im Browser. Zahlen: Wahlen W-Ü3-1…3, entschieden nach Vorschlag, 09.–11.12., kippbar. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const TAG_S = 86400;
  // Wirkung einer Ware aus der Tabelle: { art, leben, satt_s } oder null (bezahlt und verbraucht, WH93)
  function wirkung(T, name) {
    const x = T && T.wirkung && T.wirkung[name]; if (!x || !x.art) return null;
    return { art: x.art, leben: +x.leben || 0, satt_s: Math.round((+x.satt_h || 0) * 3600), tabelle: true };   // tabelle: Werte gelten auch als 0 (zweiter Prüfer Befund 3)
  }
  // Waren eines Ladens der Wirtschaft mit Preis (nach Lager) und Wirkung; art filtert nach Wirkungsart
  function angebot(w, L, art) {
    if (!w || !L) return [];
    return L.ware.map((x, i) => ({ n: x.n, i, preis_pf: w.preis(L, i), leer: x.bestand <= 0, wirkung: wirkung(w.T, x.n) }))
      .filter(v => !art || (v.wirkung && v.wirkung.art === art));
  }
  // Kern der Wirkung (o.leben hält essen/verband, o.polizei2 hält kleidung); null = keine Wirkung (oder Kern nicht übergeben)
  function kern_der(Wk, o) {
    if (!Wk) return null;
    if (Wk.art === 'essen' || Wk.art === 'verband') return o.leben && o.leben.ware_darf ? o.leben : null;
    if (Wk.art === 'kleidung') return o.polizei2 && o.polizei2.ware_darf ? o.polizei2 : null;
    return null;
  }
  // Der eine Kauf: o = { wirtschaft, leben, polizei2 }, L = Laden der Wirtschaft, name = Ware. mut: Gegenproben der Theke (H2b3), unverändert übernommen.
  function kaufe(o, L, name, mut = '') {
    const w = o.wirtschaft; if (!w || !L) return { ok: false, grund: 'kein_laden' };
    let Wk = wirkung(w.T, name);
    if (mut === 'verbandessen' && Wk && Wk.art === 'verband') Wk = Object.assign({}, Wk, { art: 'essen' });
    if (mut === 'allesessen' && !Wk) Wk = { art: 'essen', leben: 0, satt_s: 0 };
    let K = kern_der(Wk, o);
    if (mut === 'wirkungohnekern' && Wk && !K) K = { ware_darf: () => null, ware_wirkt: () => null };
    if (!K) Wk = null;
    const darf = () => { const d = Wk.art === 'kleidung' ? K.ware_darf() : K.ware_darf(Wk.art); return mut === 'ohnesperre' && /im_auto|krankenhaus/.test(d || '') ? null : d; };
    if (Wk && mut !== 'vorbezahlt') { const d = darf(); if (d) return { ok: false, grund: d }; }
    const r = w.spieler_kauft(L, name); if (mut === 'kaufdoppelt' && r && r.ok) w.spieler_kauft(L, name);
    if (!r || !r.ok) return { ok: false, grund: (r && r.grund) || 'nein' };
    if (Wk && mut === 'vorbezahlt') { const d = darf(); if (d) return { ok: false, grund: d }; }
    const dat = mut === 'ohnedaten' ? {} : { laden: L.id, kosten: r.pf, ware: name, leben: Wk ? Wk.leben : 0, satt_s: Wk ? Wk.satt_s : 0, tabelle: !!(Wk && Wk.tabelle) };
    let wirkt = null, fehler = 0;
    // ware_wirkt bucht nichts; wirft es trotzdem, bleibt der Kauf gebucht und der Fehler steht in der Rückgabe (Befund 10, H2b3)
    if (Wk && mut !== 'wirkungweg' && !(mut === 'kleidungweg' && Wk.art === 'kleidung')) { try { wirkt = Wk.art === 'kleidung' ? K.ware_wirkt(dat) : K.ware_wirkt(Wk.art, dat); } catch (e) { fehler = 1; wirkt = { fehler: String(e).slice(0, 120) }; } }
    return { ok: true, pf: r.pf, ware: name, laden: L.id, wirkung: Wk ? Wk.art : null, wirkt, fehler };
  }
  // Ist der Laden für einen Kauf offen? (wie Theke._offen: Betriebe – Pleite, eigener; sonst Öffnungszeit der Wirtschaft)
  function offen(T, L) {
    const S = T.Be && T.Be.S && T.Be.S.get(L.id); if (S && S.stand !== 'offen') return false;
    const t = T.W && T.W.uhr ? T.W.uhr.t : 0, tag = Math.floor(t / TAG_S); return !!T.Wi.offen(L, tag, (t - tag * TAG_S) / 60);
  }
  // Aktion: Kauf einer Ware am Laden mit der Kennung id (Reichweite misst die Aktionsschicht). name fehlt → erste Ware der Wirkungsart, die nicht leer ist.
  function waehle(T, id, art, name) {
    const L = T.Wi && T.Wi.laeden.get(id); if (!L) return { L: null, name: null };
    if (name) return { L, name: L.ware.some(x => x.n === name) ? name : null };
    const v = angebot(T.Wi, L, art).find(x => !x.leer) || angebot(T.Wi, L, art)[0]; return { L, name: v ? v.n : null };
  }
  // Nähe wie die alten Kerne (zweiter Lauf k3-aktionen A2/A4): Punkt vor dem Laden aus den Daten des Wirkungs-Kerns, Reichweite dessen laden_m
  function nah(T, id, art) {
    const K = art === 'kleidung' ? T.Q : T.L; if (!K || !K.D || !K.R) return false;
    const liste = art === 'kleidung' ? K.D.klamotten : art === 'essen' ? K.D.essen : K.D.apotheken, s = T.W && T.W.spieler; if (!s || !liste) return false;
    return liste.some(o => o.id === id && Math.hypot(o.x - s.x, o.y - s.y) <= K.R.laden_m + 1e-9);
  }
  function aktion(T, id, art, name) {
    const { L, name: n } = waehle(T, id, art, name); if (!L) return { ok: false, grund: 'kein_laden' }; if (!n) return { ok: false, grund: 'keine_ware' };
    const Wk = wirkung(T.Wi.T, n); if (!Wk || Wk.art !== art) return { ok: false, grund: 'keine_ware' };
    if (!nah(T, id, art)) return { ok: false, grund: 'zu_weit' };
    if (!offen(T, L)) return { ok: false, grund: 'zu' };
    const S = T.Be && T.Be.S && T.Be.S.get(L.id); if (S && S.eigen) return { ok: false, grund: 'eigener_laden' };
    return kaufe({ wirtschaft: T.Wi, leben: T.L, polizei2: T.Q }, L, n);
  }
  // Machbar ohne Nebenwirkung (LM51): dieselben Bedingungen wie aktion() und der Kern der Wirkung, ohne zu buchen
  function warum_nicht(T, id, art, name, bar_pf) {
    const { L, name: n } = waehle(T, id, art, name); if (!L) return 'kein_laden'; if (!n) return 'keine_ware';
    const Wk = wirkung(T.Wi.T, n); if (!Wk || Wk.art !== art) return 'keine_ware';
    if (!nah(T, id, art)) return 'zu_weit';
    if (!offen(T, L)) return 'zu';
    const S = T.Be && T.Be.S && T.Be.S.get(L.id); if (S && S.eigen) return 'eigener_laden';
    const K = kern_der(Wk, { leben: T.L, polizei2: T.Q });
    if (K && K.ware_darf_frage) { const d = Wk.art === 'kleidung' ? K.ware_darf_frage() : K.ware_darf_frage(Wk.art); if (d) return d; }
    const i = L.ware.findIndex(x => x.n === n); if (L.ware[i].bestand <= 0) return 'leer';
    return bar_pf >= T.Wi.preis(L, i) ? null : 'kein_geld';
  }
  const Waren3 = { wirkung, angebot, kaufe, offen, nah, aktion, warum_nicht };
  if (typeof module !== 'undefined' && module.exports) module.exports = Waren3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Waren3 = Waren3; }
})(typeof window !== 'undefined' ? window : globalThis);
