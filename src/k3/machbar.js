// THE BLOCK – Machbar: welche Handlung der Aktionsschicht geht JETZT (Strang M, Paket M1b; Auftrag 2026-12-10-0319-m1b; Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 10).
// Wunsch 10.12., 01:52: „Es sollten nur die Dinge angezeigt werden die möglich bzw. machbar sind“. Die Aktionsschicht (aktionen.js) findet Ort und Abstand;
// dieses Modul sagt je Handlung, ob der Kern sie in diesem Zustand annehmen würde: Ding dabei (Gitarre, Waffe, Ware), Zustand läuft (Schicht, Runde, Musik),
// Geld reicht für das Kleinste, offen/zu, Bus steht da. Es liest NUR Felder und reine Prüffunktionen der Kerne (auskunft, angebot, kann, preis, bus_am …),
// ruft nichts, das nachführt (LM32: z. B. nicht sucht.raucht(), nicht telefon.klingelnde() – die schreiben Zustand), und ändert nichts.
// Ob eine Handlung gelingt (Taxi kommt, Person gibt nach, Kunde kauft), bleibt Sache des Kerns beim Ausführen – das ist Ausgang, nicht Bedingung.
// Antwort je Handlung: null = machbar, sonst ein Grund (Text wie im Kern). arg = Wert einer Auswahl (Waffe, Sorte, Betrag in Pfennig); ohne arg: „geht irgendeine Auswahl“.
// Die Prüfung test/k3-machbar.cjs misst jede Antwort gegen den echten Kern (angeboten ⇒ Kern nimmt an; nicht angeboten ⇒ Kern lehnt ab). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const bar = T => { const B = T.G && T.G.stand('sp:bar'); return B ? B.s + B.w : 0; };
  const sauber = T => { const B = T.G && T.G.stand('sp:bar'); return B ? B.s : 0; };
  const schwarz = T => { const B = T.G && T.G.stand('sp:bar'); return B ? B.w : 0; };
  const konto = T => { const K = T.G && T.G.stand('sp:konto'); return K ? K.s : 0; };
  const topf = (T, id) => { try { const S = T.G.stand(id); return S ? S.s + S.w : 0; } catch (e) { return 0; } };
  const reicht = (T, pf) => (bar(T) >= pf ? null : 'kein_geld');
  const nein = (...g) => { for (const x of g) if (x) return x; return null; };
  const flohMarkt = () => (typeof window !== 'undefined' && window.K3 && window.K3.Flohmarkt3) || (typeof require === 'function' ? require('./flohmarkt.js') : null);
  const laden = (K, id) => (K && K.w && K.w.laeden ? K.w.laeden.get(id) : null);
  const zuL = (K, id) => { const L = laden(K, id); return !L ? 'nicht_moeglich' : K._zu(L) ? 'zu' : null; };
  const lebenSperre = T => (T.L ? T.L.darf_handeln() : null);
  const waffenSperre = K => (K && K.darf ? K.darf() : null);
  const imAuto = T => !!(T.auto);
  const ok = r => (r && r.ok ? null : (r && r.grund) || 'nein');

  const M = {
    // ---------- Taxi, Bus, Bahn ----------
    taxi_winken: T => { const X = T.TX, s = T.W.spieler; return nein(X.sperre(), X.ruf || X.taxis.some(t => t.quelle !== 'stand' && t.kunde && t.zustand !== 'weg') ? 'schon_gerufen' : null, X.platz_bei(s.x, s.y).length ? null : 'kein_platz'); },
    taxi_rufen: T => { const X = T.TX; return nein(X.sperre(), X.ruf || X.taxis.some(t => t.quelle !== 'stand' && t.kunde && t.zustand !== 'weg') ? 'schon_gerufen' : null); },
    taxi_einsteigen: T => T.TX.sperre(),
    taxi_ziel: (T, z, a) => { const f = T.TX.fahrt; return nein(!f ? 'keine_fahrt' : f.zustand !== 'steht' ? 'faehrt_schon' : null, T.G && bar(T) < T.TX.R.grund_pf ? 'kein_geld' : null); },
    taxi_vorspulen: T => { const f = T.TX.fahrt; return nein(!f || f.zustand !== 'faehrt' ? 'keine_fahrt' : null, T.TX.fahndung() > 0 ? 'fahndung' : null); },
    bus_schein: T => reicht(T, T.O.R.preis_pf),
    tram_schein: T => reicht(T, T.S.R.preis_pf),
    bus_einsteigen: T => einsteigen(T, T.MB, T.O, false),
    bus_schwarz: T => einsteigen(T, T.MB, T.O, true),
    tram_einsteigen: T => einsteigen(T, T.MT, T.S, false),
    tram_schwarz: T => einsteigen(T, T.MT, T.S, true),
    bus_vorspulen: T => (T.MB.fahndung() > 0 ? 'fahndung' : null),
    tram_vorspulen: T => (T.MT.fahndung() > 0 ? 'fahndung' : null),
    // ---------- Polizei ----------
    kleidung_kaufen: T => nein(T.Q.frei_fuer_handlung(), T.Q.auto() ? 'im_auto' : null, reicht(T, Math.round(T.Q.R.jacke * 100))),
    untertauchen: T => nein(T.Q.frei_fuer_handlung(), T.Q.auto() ? 'im_auto' : null),
    lackieren: T => nein(T.Q.frei_fuer_handlung(), T.Q.auto() ? null : 'zu_fuss', T.Q.auto() && T.Q.tempo() >= T.Q.R.steht_v ? 'faehrt' : null, reicht(T, Math.round(T.Q.R.lack * 100))),
    uniform: (T, z) => nein(T.Q.frei_fuer_handlung(), T.Q.auto() ? 'im_auto' : null, T.Q.kleidung === 'uniform' ? 'schon' : null, T.Q.P && T.Q.P.fahndung.stufe ? 'fahndung' : null),   // der einzige Uniform-Ort der Daten ist die Wache
    kaution: T => (T.Q.gewahrsam && bar(T) >= T.Q.gewahrsam.kaution ? null : 'zu_wenig'),
    // ---------- Geld ----------
    abheben: (T, z, a) => { const G = T.G, A = G.automaten.get(z), q = G.R.stueckelung * 100, b = a > 0 ? a : q, heute = G.abgehoben.tag === G.welt.uhr.tag ? G.abgehoben.pf : 0;
      return nein(A ? null : 'unbekannt', heute + b > G.R.tag_grenze * 100 ? 'tagesgrenze' : null, konto(T) < b + (A ? G.gebuehr(A, b) : 0) ? 'ungedeckt' : null); },
    einzahlen: (T, z, a) => nein(T.G.schalter_offen() ? null : 'geschlossen', sauber(T) >= (a > 0 ? a : 1) ? null : 'kein_sauberes'),
    ins_versteck: (T, z, a) => (bar(T) >= (a > 0 ? a : 1) ? null : 'nichts_dabei'),
    aus_versteck: (T, z, a) => (topf(T, 'sp:versteck:' + z) >= (a > 0 ? a : 1) ? null : 'leer'),
    // ---------- Wirtschaft ----------
    ueberfall: (T, z) => nein(offenBe(T, z), T.Be.lauf ? 'laeuft' : null),
    schutzgeld_fordern: (T, z) => nein(T.Be.S.get(z).schutz ? 'nicht_moeglich' : null, offenBe(T, z)),
    schutzgeld_abholen: (T, z) => { const s = T.Be.S.get(z); return nein(s && s.schutz ? null : 'nicht_moeglich', offenBe(T, z), s && s.schutz && Math.min(s.schutz.offen_pf, topf(T, s.L.kasse)) > 0 ? null : 'leer'); },
    betrieb_kaufen: (T, z) => nein(offenBe(T, z) === 'nicht_moeglich' ? 'nicht_moeglich' : null, bar(T) + konto(T) >= T.Be.preis(z) ? null : 'kein_geld'),
    einnahmen_abholen: (T, z) => (T.G.stand('fach:' + z) && T.Be.fach_pf(z) + (T.Be.S.get(z).eigen ? 0 : T.Be.wfach_pf(z)) > 0 ? null : 'leer'),
    waschen: (T, z, a) => (schwarz(T) >= (a > 0 ? a : 1) ? null : 'kein_schwarz'),
    // ---------- Leute ----------
    bestechen: (T, z, a) => reicht(T, (a > 0 ? a : 20) * 100),   // kleinster Betrag des Menüs 20 DM (aktionen_schicht VAR.bestechen); arg in DM wie npc2.bestechen
    // ---------- Jobs ----------
    stelle_annehmen: (T, z) => ok(T.Ar.auskunft(z)),
    schicht_beginnen: (T, z) => { const A = T.Ar; return nein(A.stelle ? null : 'keine_stelle', A.schicht ? 'laeuft' : null, A.gewahrsam() ? 'gewahrsam' : null, A.unterwegs() ? 'im_wagen' : null, A.fahndung() >= A.R.gesucht_ab ? 'gesucht' : null, zuL(A, z)); },
    schicht_beenden: T => (T.Ar.schicht ? null : 'keine_schicht'),
    kuendigen: T => (T.Ar.stelle ? null : 'keine_stelle'),
    kurier_annehmen: (T, z) => { const K = T.Ku; return nein(K.runde ? 'laeuft' : null, K.gewahrsam() ? 'gewahrsam' : null, K.unterwegs() ? 'unterwegs' : null, K.drin() ? 'drinnen' : null, K.beschaeftigt(), K.fahndung() >= K.R.gesucht_ab ? 'gesucht' : null, ok(K.angebot(z))); },
    kurier_aufgeben: T => (T.Ku.runde ? null : 'keine_runde'),
    pfand_abgeben: (T, z) => nein(T.Kk.beutel > 0 ? null : 'keine_flaschen', zuL(T.Kk, z)),
    gitarre_kaufen: (T, z) => nein(T.Kk.gitarre ? 'hat_gitarre' : null, zuL(T.Kk, z), reicht(T, T.Kk.R.gitarre_pf)),
    musik_spielen: T => { const K = T.Kk; return nein(K.gitarre ? null : 'keine_gitarre', K.gewahrsam() ? 'gewahrsam' : null, K.unterwegs() ? 'unterwegs' : null, K.musik ? 'spielt_schon' : null, K._schicht() ? 'bei_der_arbeit' : null, K.tagelohn ? 'tagelohn_laeuft' : null); },
    musik_aufhoeren: T => (T.Kk.musik ? null : 'spielt_nicht'),
    tagelohn: (T, z) => ok(T.Kk.tagelohn_auskunft(z)),
    tagelohn_aufgeben: T => (T.Kk.tagelohn ? null : 'kein_tagelohn'),
    // ---------- Unterwelt ----------
    wohnung_kaufen: (T, z) => { const I = T.Im, X = I.wohnungen.get(z); return nein(X.eigen ? 'gehoert_dir' : null, I.fahndung() >= I.R.gesucht_ab ? 'gesucht' : null, kaufgeld(T, I, X.preis_pf)); },
    wohnung_verkaufen: (T, z) => nein(T.Im.wohnungen.get(z).eigen ? null : 'nicht_deine', T.Im.drin() === z ? 'drinnen' : null),
    fach_einlegen: (T, z, a) => nein(T.Im.wohnungen.get(z).eigen ? null : 'nicht_deine', bar(T) >= (a > 0 ? a : 1) ? null : 'zu_wenig'),
    fach_heraus: (T, z, a) => nein(T.Im.wohnungen.get(z).eigen ? null : 'nicht_deine', topf(T, T.Im.fach(z)) >= (a > 0 ? a : 1) ? null : 'zu_wenig'),
    haus_kaufen: (T, z) => { const I = T.Im, X = I.haeuser.get(z), P = I.preis_haus(z); return nein(X.eigen ? 'gehoert_dir' : null, P > 0 ? null : 'nicht_moeglich', I.fahndung() >= I.R.gesucht_ab ? 'gesucht' : null, kaufgeld(T, I, P)); },
    haus_verkaufen: (T, z) => (T.Im.haeuser.get(z).eigen ? null : 'nicht_deine'),
    miete_abholen: (T, z) => nein(T.Im.haeuser.get(z).eigen ? null : 'nicht_deine', topf(T, T.Im.mietfach(z)) > 0 ? null : 'leer'),
    hehler_kaufen: (T, z, a) => { const W = T.Wa, s = a && a.sorte, n = (a && a.n) || 1, S = s ? [s] : Object.keys(W.R.sorten);
      return nein(zuL(W, z), W.in_tasche() + n > W.R.tasche_max ? 'tasche_voll' : null, S.some(x => bar(T) >= n * W.einkaufspreis(x)) ? null : 'kein_geld'); },
    ticken: (T, z, a) => { const W = T.Wa; return nein(W.drin() ? 'drinnen' : null, (a ? [a] : Object.keys(W.R.sorten)).some(s => W.tasche[s] > 0) ? null : 'keine_ware'); },
    labor_einrichten: (T, z) => { const La = T.La, X = La.im.wohnungen.get(z); return nein(X && X.eigen ? null : 'nicht_deine', X && La.R.schichten.includes(X.s) ? null : 'schicht', La.labore.has(z) ? 'schon_eins' : null, La.fahndung() >= La.im.R.gesucht_ab ? 'gesucht' : null, reicht(T, La.R.kosten_pf)); },
    labor_abholen: (T, z) => (T.La.labore.has(z) && T.Im.wohnungen.get(z).eigen ? null : 'kein_labor'),
    // ---------- Aktivitäten ----------
    telefon_abnehmen: T => nein(T.Tf._sperre(), T.Tf.auftrag ? 'laeuft' : null),
    auftrag_aufgeben: T => (T.Tf.auftrag ? null : 'kein_auftrag'),
    rennen_starten: T => { const N = T.RN, h = N.welt.uhr.stunde, w = N.spieler_auto(); return nein(N.phase ? 'laeuft' : null, N.aktiv() ? null : 'tag', h >= N.R.start_bis && h < N.R.nacht_bis ? 'zu_spaet' : null, w ? null : 'zu_fuss',
      N.frei(), w && Math.abs(N.wo().v) >= N.R.steht_v ? 'faehrt' : null, N.P && N.P.fahndung && N.P.fahndung.stufe > 0 ? 'fahndung' : null, w && (w.kaputt || (w.zustand !== undefined && w.zustand <= 0)) ? 'kaputt' : null, reicht(T, N.R.einsatz * 100)); },
    // ohne dinge()/_nahe() (die führen den Tag und den Sperrmüll nach – zweiter Prüfer M1b, Befund 8): gelesen am Stand der Liste; abgelaufene „leer“ zählen nicht
    wuehlen: (T, z) => { const F = T.Fd, p = T.W.spieler, t = F.jetzt(); if (F.drin()) return 'drinnen';
      const L = F.tonnen.concat(F.container, F.sperr || []).filter(d => Math.hypot(d.x - p.x, d.y - p.y) <= F.R.wuehl_m);
      return L.some(d => { const S = F.offen.get(d.id); return !S || (d.id[0] !== 'S' && t >= S.seit + F.R.leer_s) || S.rest.length || S.pf; }) ? null : 'leer'; },
    fund_verkaufen: (T, z) => nein(T.Fd.tasche.length ? null : 'nichts_zu_verkaufen', zuL(T.Fd, z)),
    floh_kaufen: (T, z, i) => flohHandel(T, z, i, v => v.preis_pf),
    floh_feilschen: (T, z, a) => flohHandel(T, z, a && a.i, v => (a && a.pf) || 1),
    floh_stand_auf: T => { const F = T.Fm, FM = flohMarkt(), Mk = FM && FM.markt(F.jetzt(), F.R); if (F.eigen) return null;
      return nein(F._sperre(), Mk && Mk.auf ? null : 'zu', F.fd.tasche.length ? null : 'nichts_anzubieten', Mk && F.jetzt() >= Mk.aufbau_bis ? 'zu_spaet' : null, sauber(T) >= F.R.gebuehr_pf ? null : 'kein_geld'); },
    floh_stand_zu: T => (T.Fm.eigen ? null : 'nicht_auf'),
    // ---------- Autos ----------
    auto_klauen: T => { const K = T.AK; return nein(K.spieler_auto() ? 'im_auto' : null, K.frei(), K.vorgang ? 'laeuft' : null, K.kandidat ? (K.kandidat().best ? null : 'nichts') : null); },
    reparieren: T => { const S = T.SC, w = S.spieler_auto(); if (!w) return 'zu_fuss'; const z = S.zustand_von(w);
      return nein(S.rep ? 'laeuft' : null, Math.abs(S.lage(w).v || 0) >= S.R.steht_v ? 'faehrt' : null, z >= 100 ? 'heil' : null, reicht(T, Math.max(S.R.min_dm, Math.round(S.R.werkstatt_dm * (100 - z) / 100 / S.R.auf_dm) * S.R.auf_dm) * 100)); },
    auto_kaufen: (T, z, m) => { const H = T.AH, A = m ? H.angebot.filter(a => a.modell === m) : H.angebot;
      return nein(H.frei(), H.spieler_auto() ? 'im_auto' : null, H.besitz.length >= H.R.max ? 'voll' : null, A.some(a => sauber(T) >= Math.round(a.preis_dm * 100)) ? null : 'zu_wenig'); },
    auto_holen: (T, z, id) => { const H = T.AH; return nein(H.frei(), (id ? H.besitz.filter(e => e.id === id) : H.besitz).some(e => H.spieler_auto() !== e.w) ? null : 'nichts_da'); },
    tunen: (T, z, art) => { const H = T.AH, w = H.spieler_auto(); if (!w) return 'zu_fuss'; const R = H.R;
      return nein(H.frei(), Math.abs(H.lage(w).v || 0) >= R.steht_v ? 'faehrt' : null, (art ? [art] : Object.keys(R.stufen)).some(a => { const st = (w.tuning && w.tuning[a]) || 0, P = H.preise_tuning[a] || []; return st < R.stufen[a] && st < P.length && bar(T) >= P[st] * 100; }) ? null : 'voll'); },
    // ---------- Technik, Sucht ----------
    speichern: T => ok(T.Sp.kann()),
    kippen_kaufen: (T, z) => { const S = T.Su, L = laden(S, z); return nein(S.auto() ? 'im_auto' : null, S.drin() ? 'drinnen' : null, S.b && S.b.S.get(z) && S.b.S.get(z).eigen ? 'eigener_laden' : null, zuL(S, z), S.kippen + S.R.stueck > S.R.max ? 'voll' : null, kippenDa(T, S, L)); },
    rauchen: T => { const S = T.Su, t = S.jetzt(); return nein(S.gewahrsam() ? 'gewahrsam' : null, S.unterwegs() ? 'unterwegs' : null, S.kippen < 1 ? 'keine_kippe' : null, S.letzte !== null && t >= S.letzte && t < S.letzte + S.R.kippe_s ? 'raucht_schon' : null); },
    ware_nehmen: (T, z, s) => nein(T.Ra.gewahrsam() ? 'gewahrsam' : null, T.Ra.auto() ? 'am_steuer' : null, (s ? [s] : Object.keys(T.Wa.R.sorten)).some(x => T.Wa.tasche[x] > 0) ? null : 'keine_ware'),
    // ---------- Körper, Kampf ----------
    essen: T => { const L = T.L, I = L.naechster(L.D.essen); return nein(lebenSperre(T), L.leben >= L.R.leben_max ? 'gesund' : null, L.jetzt() < L.satt_bis ? 'satt' : null, I ? reicht(T, Math.round(I.preis * 100)) : 'kein_offener_laden'); },
    krankenhaus: T => nein(lebenSperre(T), T.L.leben >= T.L.R.leben_max ? 'gesund' : null, reicht(T, Math.round(T.L.R.behandlung * 100))),
    verband: T => nein(lebenSperre(T), T.L.leben >= T.L.R.leben_max ? 'gesund' : null, reicht(T, Math.round(T.L.R.verband * 100))),
    schlagen: T => nein(waffenSperre(T.K), T.Sw && T.Sw.hand() ? 'schusswaffe' : null),
    schiessen: T => { const S = T.Sw, w = S.hand(), M_ = w && S.mun.get(w); return nein(waffenSperre(S), w ? null : 'keine_schusswaffe', w && S.lade_w === w ? 'laedt' : null, w && !(M_ && M_.mag > 0) ? 'keine_munition' : null); },
    nachladen: T => { const S = T.Sw, w = S.hand(), M_ = w && S.mun.get(w); return nein(waffenSperre(S), w ? null : 'keine_schusswaffe', w && S.lade_w === w ? 'laedt' : null, w && !(M_ && M_.vorrat > 0) ? 'keine_munition' : null, w && M_ && M_.mag >= S.R.waffen[w].magazin ? 'voll' : null); },
    werfen: T => nein(waffenSperre(T.Wf), T.Wf.hand() ? null : 'keine_wurfwaffe'),
    waffe_waehlen: (T, z, w) => { const jetzt = (T.Wf && T.Wf.hand()) || (T.Sw && T.Sw.hand()) || (T.K && T.K.hand()) || 'faust';
      const hat = x => x === 'faust' || (T.Wf.kennt(x) ? T.Wf.besitzt(x) : T.Sw.kennt(x) ? T.Sw.besitzt(x) : T.K.kennt(x) ? (T.K.besitzt ? T.K.besitzt(x) : true) : false);
      const L = w ? [w] : ['faust', ...Object.keys(T.K.R.waffen), ...Object.keys(T.Sw.R.waffen), ...Object.keys(T.Wf.R.waffen)];
      return L.some(x => x !== jetzt && hat(x)) ? null : 'nichts_zu_waehlen'; },
    waffe_kaufen: (T, z, w) => { const S = T.Sw, I = S.inventar(), H = S.haendler(); if (!H || !S.offen(H)) return 'zu';
      const L = w ? [w] : Object.keys(S.R.waffen); return nein(waffenSperre(S), L.some(x => S.kennt(x) && !(I && I.waffen.includes(x)) && bar(T) >= Math.round(S.R.waffen[x].preis_dm * 100)) ? null : 'kein_geld'); },
    munition_kaufen: (T, z, w) => { const S = T.Sw, H = S.haendler(); if (!H || !S.offen(H)) return 'zu';
      const L = w ? [w] : Object.keys(S.R.waffen); return nein(waffenSperre(S), L.some(x => S.besitzt(x) && bar(T) >= Math.round(S.R.waffen[x].packung_dm * 100)) ? null : 'nichts'); },
    wurf_kaufen: (T, z, w) => { const X = T.Wf, L = w ? [w] : Object.keys(X.R.waffen); return nein(waffenSperre(X), L.some(x => { const H = X.laden(x), W = X.R.waffen[x];
      return H && H.id === z && X.offen(H) && X.stueck(x) < W.max && bar(T) >= Math.round(W.preis_dm * 100) && !(X.I && X.I.gramm() + Math.round(W.kg * 1000) > Math.round(X.I.R.max_kg * 1000)); }) ? null : 'nichts'); },
    ausruestung: (T, z, d) => { const I = T.I, L = d ? [d] : Object.keys(I.DI).filter(x => I.DI[x].kaufbar !== false); return nein(I.darf(), L.some(x => { const H = I.laden(x);
      return H && H.id === z && I.offen(H) && !(x === 'tasche' && I.tasche) && bar(T) >= I.preis(H, x) && !I.passt(Math.round(I.DI[x].kg * 1000), x === 'tasche' ? 0 : 1, I.DI[x].gross ? 1 : 0); }) ? null : 'nichts'); },
    sturmhaube_auf: T => nein(T.I.darf(), T.I.hat('sturmhaube') ? null : 'keine_sturmhaube', T.I.auf ? 'hat_schon' : null),
    sturmhaube_ab: T => (T.I.auf ? null : 'nicht_auf'),
    // Ablage wie inventar.js lege_ab/hole (zweiter Prüfer M1b, Befund 2): darf, Lager voll, Platz, Tasche; je Ding (arg) oder irgendeins
    ablegen: (T, z, d) => { const I = T.I, A = I.ablage_hier(); return nein(I.darf_ablage(), A ? null : 'keine_ablage', A && (I.lagerung.get(A.id) || []).length >= I.R.ablage_max ? 'voll' : null,
      (d ? [d] : [...I.getragen.map(x => x.d), ...(I.tasche ? ['tasche'] : [])]).some(x => x === 'tasche' ? I.tasche && !(I.belegt() > I.R.plaetze || I.gross() > I.R.haende) && !I.getragen.some(y => I.gross_beute(y)) : I.getragen.some(y => y.d === x)) ? null : 'nichts_dabei'); },
    holen: (T, z, d) => { const I = T.I, A = I.ablage_hier(); if (!A) return 'keine_ablage'; const L = I.lagerung.get(A.id) || [];
      return nein(I.darf_ablage(), (d ? L.filter(x => x.d === d) : L).some(x => x.d === 'beute' ? true /* beute_dazu legt zur Probe dazu – nicht gerufen, der Kern entscheidet */
        : x.d === 'tasche' ? !I.tasche : !I.passt(Math.round((I.DI[x.d] ? I.DI[x.d].kg : 0) * 1000), 1, I.DI[x.d] && I.DI[x.d].gross ? 1 : 0)) ? null : 'nichts_da'); },
  };
  // Einsteigen in Bus oder Bahn: nur wenn er am Halt steht (der Kern sucht ihn mit bus_am), und mit Schein oder Geld beim Fahrer
  function einsteigen(T, MF, O, schwarz) {
    if (MF.fahrt) return 'schon_drin'; if (MF.im_auto()) return 'im_auto';
    const s = T.W.spieler, h = O.halt_bei(s.x, s.y, MF.R.ein_m); if (!h) return 'kein_halt'; if (!MF.bus_am(h)) return 'kein_bus';
    return schwarz || O.scheine > 0 ? null : reicht(T, O.R.preis_pf);
  }
  // wie betriebe.js: Handel, offen geführt, nicht der eigene (zweiter Prüfer M1b, Befund 1), und Öffnungszeit
  function offenBe(T, z) { const s = T.Be.S.get(z), j = T.Be._jetzt(); if (!s || !s.handel || s.stand !== 'offen' || s.eigen) return 'nicht_moeglich'; return T.Be.w.offen(s.L, j.tag, j.mi) ? null : 'zu'; }
  // Kauf mit Bargeld (schwarz, wenn erlaubt) und Konto – wie immobilien._kauf
  function kaufgeld(T, I, P) { const B = T.G.stand('sp:bar'), W = I.R.schwarz_kauf ? (B ? B.w : 0) : 0; return W + (B ? B.s : 0) + konto(T) >= P ? null : 'kein_geld'; }
  function kippenDa(T, S, L) { if (!L || !L.ware) return 'keine_kippen_hier'; const i = L.ware.findIndex(x => x.n === S.R.ware); if (i < 0) return 'keine_kippen_hier';
    if (L.ware[i].bestand <= 0) return 'leer'; return reicht(T, S.w.preis(L, i)); }
  // ohne _heute()/_haendler() (die legen Zwischenspeicher an, die im Spielstand stehen – zweiter Prüfer M1b, Befund 8): dieselben reinen Funktionen des Moduls
  function flohHeute(F, FM, tag) { return F.heute_tag === tag ? F.heute_set : new Set(FM.heute(F.saat, tag, F.R, F.plaetze.length)); }
  function flohHaendler(F, FM, p, tag) { const h = F.H_tag === tag && F.H ? F.H.get(p.id) : null; return h || { waren: F.FUm ? FM.angebot(F.saat, tag, p.nr, F.FUm, F.R).map(s => Object.assign(s, { weg: false })) : [], abgelehnt: 0 }; }
  function flohHandel(T, z, i, preis) { const F = T.Fm, FM = flohMarkt(), Mk = FM && FM.markt(F.jetzt(), F.R), p = F.platz.get(z); if (!p) return 'nicht_moeglich';
    const g = F._sperre(); if (g) return g; if (!Mk || !Mk.auf || !flohHeute(F, FM, Mk.tag).has(p.nr)) return 'zu';
    const h = flohHaendler(F, FM, p, Mk.tag); if (h.abgelehnt >= F.R.geduld) return 'veraergert';
    const W = h.waren.map((v, k) => Object.assign({ k }, v)).filter(v => !v.weg && (i == null || v.k === i)); return W.some(v => bar(T) >= preis(v)) ? null : (W.length ? 'kein_geld' : 'weg'); }

  // Antwort für eine Handlung; ohne Eintrag gilt sie als machbar, sobald Ort und Lage stimmen (aktionen.js ziele) – das sind die Handlungen ohne Zustandsbedingung
  // (ansprechen, bedrohen, berauben, aussteigen …) und die des Kesselhauses, die ihren Kern schon mit frage fragen (K1–K3).
  function warum_nicht(T, h, ziel, arg) {
    const f = M[h]; if (!f) return null;
    // fehlt ein Kern oder ein Feld (andere Fassung der Seite), wird nicht versteckt: angeboten wie vor M1b, der Kern sagt beim Ausführen nein; gezählt für die Prüfung (soll 0 sein)
    try { return f(T, ziel, arg) || null; } catch (e) { Machbar3.fehler.push(h + ': ' + e.message); if (Machbar3.fehler.length > 50) Machbar3.fehler.shift(); return null; }
  }
  const Machbar3 = { M, warum_nicht, ids: () => Object.keys(M), fehler: [] };
  if (typeof module !== 'undefined' && module.exports) module.exports = Machbar3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Machbar3 = Machbar3; }
})(typeof window !== 'undefined' ? window : globalThis);
