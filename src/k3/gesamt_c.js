// THE BLOCK – Gesamtwelt, Teil C: die Kerne der Spur C (Leben, Nahkampf, Schuss, Kampfreaktion, Crews, Szenen, Inventar, Wurf, Ermittlung) an eine Welt aus gesamt.js baue hängen
// (Strang M, Paket M1b; Auftrag 2026-12-09-0519-m1b; Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 8).
// Dieselbe Reihenfolge und dieselben Übergaben wie die Probe-Dateien der Spieldatei (welt3.py → leben_probe.js … ermittlung_probe.js, F58): jeder Kern über sein eigenes verknuepfe().
// Keine neue Spielregel, kein Geld, keine Seite. Läuft in Node und im Browser. Die Namen in T sind die Kurznamen der Aktionsschicht (aktionen.js: „L.iss()“, „K.schlag()“ …):
// L Leben, K Nahkampf, Sw Schuss (S ist die Straßenbahn), KR Kampfreaktion, C Crews, Z Szenen, I Inventar, Wf Wurf, E Ermittlung. Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  // M: Module { K3, LB, NK, SK, KR, CR, SZ, IV, WF, ER } (fehlt eines, bleibt der Teil weg – wie in der Seite, wenn die Probe-Datei fehlt); D: Daten der Seite (k3lb, k3sw, k3cr, k3iv, k3wf)
  const kopie = x => JSON.parse(JSON.stringify(x));
  function haenge_an(M, D, T) {
    const W = T.W, im_auto = () => !!T.auto;
    // Leben (leben_probe.js): Geld, Polizei I/II, Wirtschaft (Öffnungszeiten), Betriebe, Mitfahren, Straßenbahn, Taxi
    if (M.LB && D.k3lb) T.L = M.LB.verknuepfe({ W, G: T.G, P: T.P, Q: T.Q, Wi: T.Wi, Be: T.Be, MB: T.MB, MT: T.MT, TX: T.TX, daten: D.k3lb, im_auto });
    // Nahkampf (nahkampf_probe.js): Läufer, NPC I, NPC II, Geld, Leben, Inventar von Polizei II
    if (M.NK && T.F && T.N) T.K = M.NK.verknuepfe({ W, F: T.F, N: T.N, N2: T.N2 || null, G: T.G, L: T.L || null, Q: T.Q, im_auto });
    // Schuss (schuss_probe.js): Nahkampf, Läufer, NPC I, Geld, Leben, Wirtschaft
    if (M.SK && T.K && D.k3sw) T.Sw = M.SK.verknuepfe({ W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L || null, Q: T.Q, Wi: T.Wi, daten: kopie(D.k3sw), im_auto });
    // Reaktionen auf Kampf (kampfreaktion_probe.js)
    if (M.KR && T.K) T.KR = M.KR.verknuepfe({ W, P: T.P || null, L: T.L || null, N: T.N, K: T.K, F: T.F, im_auto });
    // Crews (crews_probe.js); Würfel wie in der Seite (window.K3.wuerfel)
    if (M.CR && T.K && D.k3cr) T.C = M.CR.verknuepfe({ W, F: T.F, N: T.N, K: T.K, L: T.L || null, P: T.P || null, daten: kopie(D.k3cr), wuerfel: M.K3.wuerfel, im_auto });
    // Szenen (szenen_probe.js)
    if (M.SZ && T.K) T.Z = M.SZ.verknuepfe({ W, F: T.F, N: T.N, N2: T.N2 || null, K: T.K, C: T.C || null });
    // Inventar (inventar_probe.js): Geld, Wirtschaft, NPC I, Polizei I/II, Leben, Schuss; eigene Wohnungen gibt die Seite nicht (Haken fehlt) – hier ebenso nicht
    if (M.IV && T.L && T.K && D.k3iv) T.I = M.IV.verknuepfe({ W, G: T.G, Wi: T.Wi, N: T.N, Q: T.Q, L: T.L, P: T.P || null, S: T.Sw || null, daten: D.k3iv, im_auto });
    // Wurf (wurf_probe.js)
    if (M.WF && T.K && T.Sw && D.k3wf) T.Wf = M.WF.verknuepfe({ W, K: T.K, S: T.Sw, F: T.F, N: T.N, G: T.G, L: T.L || null, Q: T.Q, I: T.I || null, Wi: T.Wi, daten: kopie(D.k3wf), im_auto });
    // Ermittlung (ermittlung_probe.js). Unterschied: die Seite setzt in jedem Schritt W.spieler.tempo aus der Bewegung der Figur (Motor);
    // in Node setzt es, wer die Figur bewegt (Test, Bot) – sonst „steht“ die Figur für den Kern immer (zweiter Prüfer M1b, Befund 1; Wahl W-M1-6)
    if (M.ER && T.P && T.L && T.K && T.I) T.E = M.ER.verknuepfe({ W, P: T.P, Q: T.Q, I: T.I, K: T.K, S: T.Sw || null, Wf: T.Wf || null, L: T.L, Wi: T.Wi, N: T.N, im_auto });
    // MH-M K1b Anfang (Strang M, Auftrag 2026-12-09-1819-k1b, Bauzettel docs/plan/bauzettel-basis-mh.md Abschnitt 7): Basis (Kesselhaus) als letztes System –
    // dieselbe Stelle wie tools/karte3/basis_schicht.js in der Seite (nach der Aktionsschicht), Gleichlauf F58; nur mit dem Raum kesselhaus in D.innen
    if (M.BA && D.innen && (D.innen.raeume || []).some(r => r.id === 'kesselhaus')) { T.Ba = new M.BA.Basis({ T, daten: D }); W.melde_an('basis', 'folgen', T.Ba); T.Ba.verbinde(W); }
    // MH-M K1b Ende
    // MH-M K2 Anfang (Strang M, Auftrag 2026-12-09-2018-k2, Bauzettel docs/plan/bauzettel-growhaus-mh.md): Growhaus nach der Basis (Ort aus basis.js), letztes System
    if (M.GH && T.Ba) { T.Gh = new M.GH.Growhaus({ T, daten: D }); W.melde_an('growhaus', 'folgen', T.Gh); T.Gh.verbinde(W); }
    // MH-M K2 Ende
    // MH-M K3 Anfang (Strang M, Auftrag 2026-12-09-2319-k3, Bauzettel docs/plan/bauzettel-bauen-mh.md): Bauen am Grundstück des Kesselhauses nach dem Growhaus, letztes System; nur mit D.bau
    if (M.BAU && T.Ba && D.bau) { T.Bau = new M.BAU.Bauen({ T, daten: D, wuerfel: M.K3 ? M.K3.wuerfel : undefined }); W.melde_an('bauen', 'folgen', T.Bau); T.Bau.verbinde(W); }
    // MH-M K3 Ende
    // MH-M Ü1 (Auftrag 2026-12-10-0719-ue1): die Kerne mit Zustand (Leben, Basis, Growhaus, Bauen) am Spielstand anmelden – derselbe Aufruf wie menue_schicht.js in der Seite
    if (T.Sp && M.SP && typeof M.SP.melde_kerne_an === 'function') {
      M.SP.melde_kerne_an(T.Sp, T);
      // Fortschritt wie in der Seite (zweiter Prüfer Ü1, Befund 7), wenn das Modul statistik.js übergeben ist; die Basis liegt in T.StH
      if (M.ST) { T.StH = T.StH || { basis: {} }; T.Sp.anmelden('statistik', M.SP.teil_statistik(M.ST, T, T.StH)); }
    }
    return T;
  }
  // Module laden (Node): dieselben Dateien wie die Seite
  const DATEIEN = { LB: 'leben', NK: 'nahkampf', SK: 'schuss', KR: 'kampfreaktion', CR: 'crews', SZ: 'szenen', IV: 'inventar', WF: 'wurf', ER: 'ermittlung', BA: 'basis', GH: 'growhaus', BAU: 'bauen' };   // MH-M K1b: BA; MH-M K2: GH; MH-M K3: BAU
  const GesamtC3 = { haenge_an, DATEIEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = GesamtC3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.GesamtC3 = GesamtC3; }
})(typeof window !== 'undefined' ? window : globalThis);
