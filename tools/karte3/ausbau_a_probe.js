// THE BLOCK – Probe der Spur A „Geld und Aufstieg“ im Motor (Ausbau-Läufe 27.–28.11.2026; Paket A1: Auftrag 2026-11-27-1644-ausbau-a, Bauzettel docs/plan/bauzettel-offene-punkte-ab.md).
// Nur in der Probe-Spieldatei der Spur (welt3.py mit GAMEDESIGN=1 und AUSBAU_A=1 → dist/der-block-karte3-probe-a.html). Läuft nach allen Gamedesign-Proben.
// Alles Sichtbare ist PLATZHALTER: Knöpfe im Entwickler-Menü, Text im Zettel. Jedes Paket der Spur hängt hier seine Knöpfe an (eigene Gruppe je Paket).
(function () {
  'use strict';
  const n2p = window.__npc2 && window.__npc2(), dk = document.getElementById('devknoepfe');
  const A = { pakete: [], meldung: '' };
  const gruppe = titel => { const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">' + titel + '</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); }; box.appendChild(e); return e; };
    if (dk) dk.appendChild(box); return { box, knopf }; };
  // ---------- Paket A1: Bestechen und Einschüchtern, wenn die Obergrenze der Benannten erreicht ist ----------
  if (n2p && n2p.n2) {
    const n2 = n2p.n2, G = gruppe('Ausbau A1 (Probe): Benannte voll'), max0 = n2.R.max;
    const sag = t => { A.meldung = t; if (window.__npc2Zeichne) window.__npc2Zeichne(); };
    G.knopf('Benannte voll setzen (Obergrenze = jetzige Zahl)', () => { n2.R = Object.assign({}, n2.R, { max: n2.befoerderte.length }); sag('Obergrenze der Benannten auf ' + n2.befoerderte.length + ' gesetzt: neue Kontakte bekommen keine Akte mehr'); });
    G.knopf('Obergrenze wieder ' + max0, () => { n2.R = Object.assign({}, n2.R, { max: max0 }); sag('Obergrenze der Benannten wieder ' + max0); });
    A.pakete.push('A1');
    A.a1 = { voll: () => n2.befoerderte.length >= n2.R.max, schweigen_ohne_akte: () => n2.still_nr.size, max: () => n2.R.max };
  }
  // ---------- Paket A2: Anstellung bei Läden und Betrieben (Auftrag 2026-11-27-2122-ausbau-a, Bauzettel docs/plan/bauzettel-arbeit-ab.md) ----------
  // Kern src/k3/arbeit.js; nutzt Wirtschaft, Geld, Betriebe und die Polizei der Seite (eine Wahrheit). Zettel und Knöpfe sind Platzhalter.
  const wi = window.__wirtschaft && window.__wirtschaft(), gd = window.__geld && window.__geld(), be = window.__betriebe && window.__betriebe(), pz = window.__polizei && window.__polizei(), p2 = window.__polizei2 && window.__polizei2();
  // A12b: stiller Alarm der aufgerüsteten Läden an die Polizei I der Seite (wie gesamt.js)
  if (be && be.b && pz && pz.P) be.b.alarm = a => { const P = pz.P; if (!P.welt) return false; const Ta = P.taten.get(a.nr); if (!Ta) return false; if (!Ta.gemeldet) P.meldung(Ta, 'laden', true, 'alarm'); P.laden = P.laden.filter(q => q.key !== a.nr); return true; };
  if (wi && gd && window.K3 && window.K3.Arbeit3) {
    const { Arbeit } = window.K3.Arbeit3, W = wi.W, dm = window.K3.Geld3.dm;
    // Fassung 2 (Lauf 3, 28.11.2026): Sichtpunkte der Läden (D.k3n) für die Job-Ereignisse; die Anzeige liest das letzte Ergebnis aus dem Kern (ar.zuletzt), nicht aus Ereignissen (die beim Vorspulen verworfen werden können)
    const ar = new Arbeit({ wirtschaft: wi.w, geld: gd.g, betriebe: be ? be.b : null, tabellen: D.k3wt, daten: D.k3w, sicht: D.k3n ? D.k3n.laeden : null,
      fahndung: () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0), gewahrsam: () => !!(p2 && p2.Q && p2.Q.gewahrsam),
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((typeof imAuto !== 'undefined' && imAuto) || (m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); } });
    W.melde_an('arbeit', 'folgen', ar); ar.verbinde(W);
    const G2 = gruppe('Ausbau A2 (Probe): Arbeit'); let m2 = '', m2nr = 0;
    const GRUND = { nicht_moeglich: 'hier nicht möglich', keine_ausbildung: 'hier braucht man eine Ausbildung', kein_platz: 'kein Platz frei', zu: 'der Laden ist gerade zu', zu_weit: 'zu weit weg (höchstens 8 m vor dem Laden)', hat_stelle: 'du hast schon eine Stelle',
      eigener_betrieb: 'das ist dein eigener Betrieb', gesperrt: 'hier stellen sie dich vorerst nicht wieder ein', gesucht: 'gesucht – keine Arbeit', gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen', im_wagen: 'erst aussteigen', keine_stelle: 'du hast keine Stelle', laeuft: 'die Schicht läuft schon',
      genug_fuer_heute: 'heute schon 8 Stunden gearbeitet', monat_voll: 'in diesem Monat ist der volle Lohn verdient', keine_schicht: 'es läuft keine Schicht' };
    const ENDE = { selbst: 'beendet', feierabend: 'Ladenschluss', acht_stunden: '8 Stunden voll', verlassen: 'Arbeitsplatz verlassen', festnahme: 'festgenommen', pleite: 'der Laden hat geschlossen', gekuendigt: 'gekündigt', entlassen: 'entlassen', eigener_betrieb: 'der Laden gehört jetzt dir' };
    const WEG = { fehltage: 'drei Arbeitstage gefehlt – Stelle weg, 14 Spieltage gesperrt', pleite: 'der Laden ist pleite – Stelle weg', gekuendigt: 'gekündigt', eigener_betrieb: 'der Laden gehört jetzt dir – keine Stelle im eigenen Betrieb' };
    const uhr = t => { const s = ((t % 86400) + 86400) % 86400; return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0'); };
    const name = id => { const L = wi.w.laeden.get(id); return L ? (L.name || L.art) + ' (' + id + ', ' + L.art + ')' : id; };
    // die Meldung eines Knopfs gilt, bis der Kern etwas Neueres zu sagen hat (Schichtende, Stelle weg)
    const sag2 = t => { m2 = t; m2nr = ar.nr; zeichne(); };
    const letztes = () => { const z = ar.zuletzt, x = []; if (z.schicht) x.push([z.schicht.nr, 'Schicht zu Ende (' + (ENDE[z.schicht.grund] || z.schicht.grund) + '): ' + z.schicht.min + ' Minuten, Lohn ' + dm(z.schicht.lohn_pf) + (z.schicht.gekuerzt_pf ? ' (um ' + dm(z.schicht.gekuerzt_pf) + ' gekürzt: der Topf der Bewohner ist leer)' : '')]);
      if (z.weg) x.push([z.weg.nr, WEG[z.weg.grund] || z.weg.grund]); return x.sort((a, b) => a[0] - b[0]).map(a => a[1]); };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:12px;display:none;max-width:340px;font-size:12px'; zl.id = 'azettel'; document.body.appendChild(zl);
    const text = () => { const St = ar.stelle, S = ar.schicht, z = ['[Arbeit – Platzhalter]'];
      if (St) { z.push('Stelle: ' + name(St.id)); z.push('Lohn ' + dm(ar.R.stunde_pf) + ' je Stunde, bezahlt je volle Viertelstunde, höchstens 8 Stunden am Spieltag');
        z.push('Schichten bisher: ' + St.schichten + ' · Fehltage in Folge: ' + St.fehl + ' von ' + ar.R.fehltage);
        z.push(S ? 'Schicht läuft seit ' + uhr(S.seit) + ' Uhr, Ende spätestens ' + uhr(S.ende) + ' Uhr – bleib am Laden (bis 25 m)' : 'keine Schicht · heute gearbeitet: ' + ar._min(Math.floor(W.uhr.t / 86400)) + ' Minuten');
        z.push('Lohn in diesem Spielmonat: ' + dm(ar.monat_pf) + ' von höchstens ' + dm(ar.R.monat_max_pf)); }
      else if (!m2 && !letztes().length) return null; else z.push('keine Stelle');
      for (const l of letztes()) z.push(l); if (m2 && m2nr >= ar.nr) z.push(m2); return z.join('\n'); };
    const zeichne = () => { const t = text(); zl.style.display = t ? 'block' : 'none'; if (t) zl.textContent = t; zl.style.whiteSpace = 'pre-line'; };
    const tu = (was, fn) => { const r = fn(); sag2(was + ': ' + (r.ok ? 'ok' + (r.bis ? ' (Ende spätestens ' + uhr(r.bis) + ' Uhr)' : r.stunde_pf ? ' (' + dm(r.stunde_pf) + ' je Stunde)' : '') : GRUND[r.grund] || r.grund)); return r; };
    G2.knopf('Stelle hier annehmen', () => { const L = wi.hier(); if (!L) return sag2('Stelle annehmen: kein Laden in der Nähe'); tu('Stelle bei ' + name(L.id), () => ar.annehmen(L.id)); });
    G2.knopf('Schicht beginnen', () => tu('Schicht beginnen', () => ar.beginnen()));
    G2.knopf('Schicht beenden', () => { const r = ar.beenden(); if (!r.ok) sag2('Schicht beenden: ' + (GRUND[r.grund] || r.grund)); else zeichne(); });
    G2.knopf('Bis Schichtende vorspulen', () => { if (!ar.schicht) return sag2('Vorspulen: ' + GRUND.keine_schicht); W.uhr.t = Math.max(W.uhr.t, ar.schicht.ende); });
    G2.knopf('Kündigen', () => tu('Kündigen', () => ar.kuendigen()));
    G2.knopf('1 Spieltag vorspulen', () => { W.uhr.t += 86400; sag2('1 Spieltag vorgespult'); });
    setInterval(zeichne, 250); window.__ausbauAZeichne = zeichne;
    A.pakete.push('A2');
    A.a2 = { ar, W, meldung: () => m2, zettel: () => text() };
  }
  // ---------- Paket A3: Kleinkram – Pfand, Straßenmusik, Tagelohn (Auftrag 2026-11-28-1335-ausbau-a, Bauzettel docs/plan/bauzettel-kleinkram-ab.md) ----------
  // Kern src/k3/kleinkram.js; nutzt Wirtschaft, Geld, Betriebe, die Arbeit (A2), die Polizei der Seite und die Läufer des Motors (Zuhörer). Flaschen als grüne Kästchen, Zettel und Knöpfe: Platzhalter.
  const k3 = window.__k3 && window.__k3();
  if (wi && gd && window.K3 && window.K3.Kleinkram3 && D.k3oe) {
    const { Kleinkram, stellen } = window.K3.Kleinkram3, W = wi.W, dm = window.K3.Geld3.dm, F = k3 && k3.F, ar = A.a2 ? A.a2.ar : null;
    const leute = (x, y, r) => { if (!F) return 0; let c = 0; for (const m of F.leute) { const q = F.lage(m); if (Math.hypot(q.x - x, q.y - y) <= r) c++; } return c; };
    const kk = new Kleinkram({ wirtschaft: wi.w, geld: gd.g, betriebe: be ? be.b : null, arbeit: ar, daten: D.k3w, sicht: D.k3n ? D.k3n.laeden : null,
      stellen: stellen({ oepnv: D.k3oe, tram: D.k3sb, laeden: D.k3w.laeden, sicht: D.k3n ? D.k3n.laeden : null }), leute, saat: 1,
      fahndung: () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0), gewahrsam: () => !!(p2 && p2.Q && p2.Q.gewahrsam),
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((typeof imAuto !== 'undefined' && imAuto) || (m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); } });
    W.melde_an('kleinkram', 'folgen', kk); kk.verbinde(W);
    // Flaschen: ein grünes Kästchen je Flasche an der Stelle (Platzhalter), nur in der Nähe
    const vorher = window.__k3zeichne; let gezeichnet = 0;
    window.__k3zeichne = (kasten, bodenY, eye, AF) => {
      if (vorher) vorher(kasten, bodenY, eye, AF);
      gezeichnet = 0; for (const q of kk.stellen) { if (q.n <= 0 || Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 120) continue;
        for (let i = 0; i < q.n; i++) { kasten(q.x + 0.25 * i, bodenY(q.x, q.y) + 0.15, q.y, 0, 0.12, 0.12, 0.3, [0.2, 0.7, 0.25]); gezeichnet++; } }
    };
    const G3_ = gruppe('Ausbau A3 (Probe): Kleinkram'); let m3 = '', m3nr = 0;
    const GRUND = { nicht_moeglich: 'hier nicht möglich', gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen', kein_pfand: 'hier nehmen sie kein Pfand', keine_flaschen: 'keine Flaschen im Beutel', zu: 'gerade zu',
      zu_weit: 'zu weit weg (höchstens 8 m vor dem Laden)', kein_geld: 'nicht genug Geld', keine_gitarre_hier: 'hier gibt es keine Gitarre (beim Trödel)', hat_gitarre: 'du hast schon eine Gitarre', keine_gitarre: 'keine Gitarre (beim Trödel kaufen)',
      spielt_schon: 'du spielst schon', spielt_nicht: 'du spielst gerade nicht', bei_der_arbeit: 'erst die Schicht beenden', kein_tagelohn: 'hier nehmen sie keine Tagelöhner (Lager, Spedition, Schrottplatz, Bootswerft, Baumarkt, Fischhalle)',
      laeuft: 'der Tagelohn läuft schon', heute_schon: 'heute schon einen Tagelohn gehabt', eigener_betrieb: 'das ist dein eigener Betrieb', gesucht: 'gesucht – keiner nimmt dich', zu_spaet: 'zu spät – Tagelöhner nehmen sie nur in den ersten 2 Stunden nach dem Öffnen',
      tagelohn_laeuft: 'erst den Tagelohn aufgeben', spielt: 'erst mit der Musik aufhören' };
    const ENDE = { fertig: '4 Stunden voll', aufgegeben: 'aufgegeben', gegangen: 'weggegangen – nichts', festnahme: 'festgenommen – nichts', schicht: 'Schicht der Anstellung begonnen – nichts', betrieb_zu: 'der Betrieb hat zu – nichts', eigener_betrieb: 'der Betrieb gehört jetzt dir – nichts' };
    const uhr = t => { const s = ((t % 86400) + 86400) % 86400; return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0'); };
    const sag3 = t => { m3 = t; m3nr = kk.nr; zeichne3(); };
    const naechste = () => { const p = W.spieler; let b = null, bd = Infinity; for (const q of kk.stellen) { if (q.n <= 0) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } } return b ? [b, bd] : null; };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:370px;bottom:12px;display:none;max-width:330px;font-size:12px;white-space:pre-line'; zl.id = 'kzettel'; document.body.appendChild(zl);
    const text3 = () => { const z = ['[Kleinkram – Platzhalter]'], M = kk.musik, T = kk.tagelohn, zu = kk.zuletzt;
      z.push('Flaschen im Beutel: ' + kk.beutel + ' von ' + kk.R.beutel_max + ' (je ' + dm(kk.R.pfand_pf) + ' Pfand) · Gitarre: ' + (kk.gitarre ? 'ja' : 'nein'));
      const nq = naechste(); if (nq) z.push('nächste Flaschen: ' + Math.round(nq[1]) + ' m (' + nq[0].n + ')');
      if (M) z.push('Musik: Lied ' + M.lied + ', zu Ende um ' + uhr(M.lied_ende) + ' Uhr – bleib bis 5 m am Platz; Passanten bis 12 m jetzt: ' + leute(M.x, M.y, kk.R.zuhoerer_m));
      if (zu.lied && (M || m3nr < zu.lied.nr)) z.push('letztes Lied: ' + zu.lied.zuhoerer + ' Zuhörer, ' + zu.lied.muenzen.length + ' Münzen, ' + dm(zu.lied.pf) + (zu.lied.pf === 0 && zu.lied.zuhoerer === 0 ? ' (niemand da, vor 8 oder nach 22 Uhr, oder hier heute schon 20 Lieder)' : ''));
      if (T) z.push('Tagelohn bei ' + T.id + ' bis ' + uhr(T.ende) + ' Uhr – bleib am Betrieb (bis 25 m), sonst gibt es nichts');
      if (zu.tagelohn && m3nr < zu.tagelohn.nr) z.push('Tagelohn zu Ende (' + (ENDE[zu.tagelohn.grund] || zu.tagelohn.grund) + ')' + (zu.tagelohn.pf ? ': ' + dm(zu.tagelohn.pf) + ' schwarz' : ''));
      if (m3) z.push(m3); return z.join('\n'); };
    const zeichne3 = () => { const t = text3(); zl.style.display = 'block'; zl.textContent = t; };
    const tu3 = (was, fn) => { const r = fn(); sag3(was + ': ' + (r.ok ? 'ok' + (r.pf !== undefined ? ' (' + dm(r.pf) + (r.flaschen ? ' für ' + r.flaschen + ' Flaschen' : '') + ')' : '') : GRUND[r.grund] || r.grund)); return r; };
    const hier = (was, fn) => { const L = wi.hier(); if (!L) return sag3(was + ': kein Laden in der Nähe'); tu3(was + ' bei ' + (L.name || L.art) + ' (' + L.id + ', ' + L.art + ')', () => fn(L.id)); };
    G3_.knopf('Flaschen abgeben (Laden hier)', () => hier('Flaschen abgeben', id => kk.abgeben(id)));
    G3_.knopf('Gitarre kaufen (Trödel hier)', () => hier('Gitarre kaufen', id => kk.kaufe_gitarre(id)));
    G3_.knopf('Musik spielen', () => tu3('Musik', () => kk.spiele()));
    G3_.knopf('Musik aufhören', () => tu3('Aufhören', () => kk.hoere_auf()));
    G3_.knopf('Als Tagelöhner anheuern (Betrieb hier)', () => hier('Tagelohn', id => kk.anheuern(id)));
    G3_.knopf('Tagelohn aufgeben', () => tu3('Tagelohn aufgeben', () => kk.aufgeben()));
    G3_.knopf('Bis Tagelohn-Ende vorspulen', () => { if (!kk.tagelohn) return sag3('Vorspulen: kein Tagelohn'); W.uhr.t = Math.max(W.uhr.t, kk.tagelohn.ende); });
    setInterval(zeichne3, 250); window.__ausbauA3Zeichne = zeichne3;
    A.pakete.push('A3');
    A.a3 = { kk, W, meldung: () => m3, zettel: () => text3(), gezeichnet: () => gezeichnet, leute };
  }
  // ---------- Paket A4: Aufstieg – Ruf als Leiter (Auftrag 2026-11-28-1440-ausbau-a, Bauzettel docs/plan/bauzettel-aufstieg-ab.md) ----------
  // Kern src/k3/aufstieg.js; liest die Betriebe (Überfälle, Schutzgeld) und Leute II (Beute aus Raub) der Seite. Zettel und Knöpfe: Platzhalter.
  if (wi && window.K3 && window.K3.Aufstieg3) {
    const { Aufstieg } = window.K3.Aufstieg3, W = wi.W, au = new Aufstieg({ betriebe: be ? be.b : null, npc2: n2p ? n2p.n2 : null,
      // Lauf 15 (A12b): eine Festnahme kostet Ruf – Zähler von Polizei II
      festnahmen: () => (p2 && p2.Q ? p2.Q.z.festnahmen : 0) });
    W.melde_an('aufstieg', 'folgen', au); au.verbinde(W);
    const G4 = gruppe('Ausbau A4 (Probe): Ruf'); let m4 = '';
    const QUELLE = { ueberfall: 'Ladenüberfall', schutzgeld: 'erstes Schutzgeld', raub: 'Raub an einem Passanten', heist: 'größeres Ding', taxi_fahrt: 'Taxi-Fahrt', kurier: 'Kurier', ticken: 'Ticken', auftrag: 'Auftrag' };
    const DING = { juwelier: 'Juwelier', transporter: 'Geldtransporter', bank: 'Bank' };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:12px;display:block;max-width:300px;font-size:12px;white-space:pre-line'; zl.id = 'rzettel'; document.body.appendChild(zl);
    const text4 = () => { const z = ['[Ruf – Platzhalter]', 'Ruf: ' + au.ruf], zu = au.zuletzt, n = au.naechstes();
      if (zu) z.push('zuletzt: +' + zu.n + ' (' + (QUELLE[zu.quelle] || zu.quelle) + (zu.laden ? ', ' + zu.laden : '') + ')');
      if (n) z.push('nächstes größeres Ding: ' + (DING[n.ding] || n.ding) + ' ab ' + n.ab + (n.ok ? ' – möglich' : n.grund === 'ruf' ? ' – es fehlen ' + n.fehlt : ' – erst ' + (DING[n.vorher] || n.vorher)));
      z.push('heute aus Raub: ' + au.raub_heute + ' von ' + au.R.raub_tag_max); if (m4) z.push(m4); return z.join('\n'); };
    const zeichne4 = () => { zl.textContent = text4(); };
    G4.knopf('Was darf ich? (größere Dinger)', () => { m4 = Object.keys(au.R.dinge).map(d => { const r = au.darf(d); return (DING[d] || d) + ': ' + (r.ok ? 'ja' : r.grund === 'ruf' ? 'nein, es fehlen ' + r.fehlt + ' Ruf' : 'nein, erst ' + (DING[r.vorher] || r.vorher)); }).join(' · '); zeichne4(); });
    setInterval(zeichne4, 250); window.__ausbauA4Zeichne = zeichne4;
    A.pakete.push('A4');
    A.a4 = { au, W, zettel: () => text4(), meldung: () => m4 };
  }
  // ---------- Paket A5a: Immobilien – Wohnung kaufen, Unterschlupf, Fach, verkaufen (Auftrag 2026-11-28-1536-ausbau-a, Bauzettel docs/plan/bauzettel-immobilien-ab.md) ----------
  // Kern src/k3/immobilien.js; die eigenen Wohnungen werden Unterschlüpfe der Polizei II der Seite (Haken o.unterschlupfe). Schild-Kästchen, Zettel, Knöpfe: Platzhalter.
  if (wi && gd && window.K3 && window.K3.Immobilien3 && D.k3im) {
    const { Immobilien } = window.K3.Immobilien3, W = wi.W, dm = window.K3.Geld3.dm, Q = p2 && p2.Q;
    const im = new Immobilien({ wirtschaft: wi.w, geld: gd.g, daten: D.k3im, fahndung: () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0), gewahrsam: () => !!(Q && Q.gewahrsam),
      drin: () => (Q && Q.drin && Q.drin.art === 'unterschlupf' ? Q.drin.id : null),
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((typeof imAuto !== 'undefined' && imAuto) || (m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); } });
    W.melde_an('immobilien', 'folgen', im); im.verbinde(W);
    if (Q) Q.o.unterschlupfe = () => im.unterschlupfe();
    wi.w.vermieter = H => im.vermieter(H);   // A5b: Miete eigener Mietshäuser ins Mietfach
    // Schild „ZU VERKAUFEN“ (gelb) bzw. eigene Wohnung (grün) als Kästchen an der Haustür
    const vorher = window.__k3zeichne; let gezeichnet = 0;
    window.__k3zeichne = (kasten, bodenY, eye, AF) => { if (vorher) vorher(kasten, bodenY, eye, AF); gezeichnet = 0;
      for (const X of im.wohnungen.values()) { if (Math.abs(X.x - eye[0]) + Math.abs(X.y - eye[2]) > 160) continue; kasten(X.x, bodenY(X.x, X.y) + 2.4, X.y, 0, 0.9, 0.08, 0.5, X.eigen ? [0.25, 0.75, 0.3] : [0.95, 0.8, 0.15]); gezeichnet++; }
      for (const X of im.haeuser.values()) { if (Math.abs(X.x - eye[0]) + Math.abs(X.y - eye[2]) > 160) continue; kasten(X.x, bodenY(X.x, X.y) + 2.4, X.y, 0, 1.2, 0.08, 0.6, X.eigen ? [0.25, 0.75, 0.3] : [0.95, 0.5, 0.1]); gezeichnet++; } };
    const G5 = gruppe('Ausbau A5 (Probe): Immobilien'); let m5 = '';
    const GRUND = { nicht_moeglich: 'hier ist keine Wohnung zu verkaufen', gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen', nicht_deine: 'die Wohnung gehört dir nicht', gehoert_dir: 'die Wohnung gehört dir schon', zu_weit: 'zu weit weg (höchstens 5 m an der Haustür)',
      gesucht: 'gesucht – kein Kauf', kein_sauberes: 'nicht genug sauberes Geld (Bargeld und Konto; Schwarzgeld zählt nicht)', drinnen: 'erst rausgehen', fach_nicht_leer: 'erst das Fach leeren', zu_wenig: 'nicht genug Geld', kein_geld: 'zu wenig Geld (Schwarzgeld, Bargeld, Konto – A12b)', leer: 'das Mietfach ist leer' };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:330px;bottom:12px;display:none;max-width:300px;font-size:12px;white-space:pre-line'; zl.id = 'izettel'; document.body.appendChild(zl);
    const text5 = () => { const X = im.hier(), Hh = im.haus_hier(), z = ['[Immobilien – Platzhalter]']; const eig = [...im.wohnungen.values(), ...im.haeuser.values()].filter(w => w.eigen);
      if (Hh) { const F = gd.g.stand(im.mietfach(Hh.id)); z.push('Mietshaus ' + Hh.id + ' (' + Hh.viertel + ', ' + Hh.s + '): Miete ' + dm(im.miete(Hh.id)) + ' im Monat · ' + (Hh.eigen ? 'gehört dir – im Mietfach ' + dm(F ? F.s + F.w : 0) : 'ZU VERKAUFEN für ' + dm(im.preis_haus(Hh.id)) + ' (12 Jahresmieten; erst Schwarzgeld, dann sauberes Bargeld, dann Konto – A12b)')); }
      if (X) { z.push('Wohnung ' + X.id + ' (' + X.viertel + ', ' + X.s + '): ' + (X.eigen ? 'gehört dir – Unterschlupf (Polizei II: „Unterschlupf: rein“)' : 'ZU VERKAUFEN für ' + dm(X.preis_pf) + ' (erst Schwarzgeld, dann sauberes Bargeld, dann Konto – A12b)'));
        if (X.eigen) { const F = gd.g.stand(im.fach(X.id)); // Lauf 18 (Befund 12): der Verkauf zahlt den Schwarz-Anteil des Kaufs schwarz zurück
        const vk = Math.round(X.gezahlt_pf * im.R.verkauf), vw = X.gezahlt_pf > 0 ? Math.round(vk * (X.schwarz_pf || 0) / X.gezahlt_pf) : 0;
        z.push('Fach: ' + dm(F ? F.s : 0) + ' sauber, ' + dm(F ? F.w : 0) + ' schwarz · Verkauf bringt ' + dm(vk) + ' (' + dm(vw) + ' schwarz ins Bargeld, ' + dm(vk - vw) + ' sauber aufs Konto – so viel der Topf der Bewohner hat)'); } }
      else if (!Hh && !eig.length && !m5) return null;
      if (eig.length) z.push('deine Wohnungen: ' + eig.map(w => w.id).join(', ')); if (m5) z.push(m5); return z.join('\n'); };
    const zeichne5 = () => { const t = text5(); zl.style.display = t ? 'block' : 'none'; if (t) zl.textContent = t; };
    const tu5 = (was, fn) => { const X = im.hier(); if (!X) { m5 = was + ': keine Wohnung bis 5 m'; return zeichne5(); } const r = fn(X.id); m5 = was + ' (' + X.id + '): ' + (r.ok ? 'ok' + (r.preis_pf ? ' (' + dm(r.preis_pf) + ')' : r.erloes_pf !== undefined ? ' (' + dm(r.erloes_pf - (r.schwarz_pf || 0)) + ' sauber aufs Konto, ' + dm(r.schwarz_pf || 0) + ' schwarz ins Bargeld' + (r.gekuerzt_pf ? ', ' + dm(r.gekuerzt_pf) + ' gekürzt' : '') + ')' : r.pf ? ' (' + dm(r.pf) + ')' : '') : GRUND[r.grund] || r.grund); zeichne5(); };
    G5.knopf('Wohnung kaufen', () => tu5('Kaufen', id => im.kaufen(id)));
    G5.knopf('Wohnung verkaufen (60 %)', () => tu5('Verkaufen', id => im.verkaufen(id)));
    G5.knopf('100 DM ins Fach', () => tu5('Einlegen', id => im.einlegen(id, 10000)));
    G5.knopf('Fach leeren', () => tu5('Herausnehmen', id => { const F = gd.g.stand(im.fach(id)); return im.herausnehmen(id, F ? F.s + F.w : 0); }));
    const tuH = (was, fn) => { const X = im.haus_hier(); if (!X) { m5 = was + ': kein Mietshaus bis 5 m'; return zeichne5(); } const r = fn(X.id); m5 = was + ' (' + X.id + '): ' + (r.ok ? 'ok' + (r.preis_pf ? ' (' + dm(r.preis_pf) + ')' : r.erloes_pf !== undefined ? ' (' + dm(r.erloes_pf - (r.schwarz_pf || 0)) + ' sauber aufs Konto, ' + dm(r.schwarz_pf || 0) + ' schwarz ins Bargeld' + (r.gekuerzt_pf ? ', ' + dm(r.gekuerzt_pf) + ' gekürzt' : '') + ')' : r.pf ? ' (' + dm(r.pf) + ')' : '') : GRUND[r.grund] || r.grund); zeichne5(); };
    G5.knopf('Mietshaus kaufen', () => tuH('Haus kaufen', id => im.kaufe_haus(id)));
    G5.knopf('Miete abholen', () => tuH('Miete abholen', id => im.miete_abholen(id)));
    G5.knopf('Mietshaus verkaufen (60 %)', () => tuH('Haus verkaufen', id => im.verkaufe_haus(id)));
    // bis zum 2. Tag des nächsten Spielmonats, 0 Uhr: jedes Haus rechnet seinen Monat zu seiner eigenen Minute des Tages (Wirtschaft, Fächer je Minute), also erst nach einem ganzen Tag alle (Ladetest A5b, 28.11.)
    G5.knopf('Bis zum nächsten Spielmonat vorspulen', () => { const mt = wi.w.T.monat_tage, tag = Math.floor(W.uhr.t / 86400); W.uhr.t = ((Math.floor(tag / mt) + 1) * mt + 1) * 86400; m5 = 'vorgespult bis zum 2. Tag des nächsten Spielmonats, 0 Uhr'; zeichne5(); });
    G5.knopf('2 Mio. DM sauber aufs Konto (Entwickler)', () => { gd.g.schoepfe('sp:konto', 200000000, 's', 'entwickler'); m5 = '2 Mio. DM aufs Konto gebucht (Entwickler)'; zeichne5(); });
    // Lauf 18 (Befund 12): Schwarzgeld zum Probieren von Kauf und Verkauf
    G5.knopf('200 000 DM schwarz ins Bargeld (Entwickler)', () => { gd.g.schoepfe('sp:bar', 20000000, 'w', 'entwickler'); m5 = '200 000 DM schwarz ins Bargeld gebucht (Entwickler)'; zeichne5(); });
    // zweiter Prüfer Lauf 18 (Befund 1): zum Vergleich sauber kaufen – das Schwarzgeld aus dem Bargeld nehmen (der Kauf nähme es sonst zuerst)
    G5.knopf('Schwarzgeld aus dem Bargeld nehmen (Entwickler)', () => { const B = gd.g.stand('sp:bar'), w = B ? B.w : 0; if (w > 0) gd.g.vernichte('sp:bar', w, 'entwickler', { wie: 'nur_schwarz' }); m5 = dm(w) + ' Schwarzgeld aus dem Bargeld genommen (Entwickler)'; zeichne5(); });
    G5.knopf('200 000 DM sauber aufs Konto (Entwickler)', () => { gd.g.schoepfe('sp:konto', 20000000, 's', 'entwickler'); m5 = '200 000 DM aufs Konto gebucht (Entwickler)'; zeichne5(); });
    setInterval(zeichne5, 250); window.__ausbauA5Zeichne = zeichne5;
    A.pakete.push('A5');
    A.a5 = { im, W, zettel: () => text5(), meldung: () => m5, gezeichnet: () => gezeichnet };
  }
  // ---------- Paket A6a: Ware und Ticken – Hehler, Tasche, an Läufer verkaufen (Auftrag 2026-11-28-1753-ausbau-a, Bauzettel docs/plan/bauzettel-ware-ab.md) ----------
  // Kern src/k3/ware.js; Kunden sind die Läufer des Motors (bis 3 m), ihr Geld kommt aus dem Haushalt wie beim Raub in Leute II; Festnahme über Polizei II; Ruf über den Aufstieg (A4). Zettel und Knöpfe: Platzhalter.
  if (wi && gd && window.K3 && window.K3.Ware3) {
    const { Ware } = window.K3.Ware3, W = wi.W, dm = window.K3.Geld3.dm, F = k3 && k3.F, N2 = n2p ? n2p.n2 : null, Q = p2 && p2.Q;
    const laeufer = (x, y, r) => { const L = []; if (!F) return L; for (const m of F.leute) { const q = F.lage(m); if (Math.hypot(q.x - x, q.y - y) <= r) L.push({ nr: m.nr, x: q.x, y: q.y, m }); } return L; };
    // wie gesamt.js: der Kunde wie beim Raub in Leute II (ware.js kunde_aus_npc2, eine Wahrheit)
    const kunde = window.K3.Ware3.kunde_aus_npc2(N2, () => W.uhr.t);
    const wa = new Ware({ wirtschaft: wi.w, geld: gd.g, betriebe: be ? be.b : null, aufstieg: A.a4 ? A.a4.au : null, daten: D.k3w, laeufer, kunde, saat: 1,
      festnahmen: () => (Q ? Q.z.festnahmen : 0), gewahrsam: () => !!(Q && Q.gewahrsam), drin: () => !!(Q && Q.drin),
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((typeof imAuto !== 'undefined' && imAuto) || (m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); } });
    W.melde_an('ware', 'folgen', wa); wa.verbinde(W);
    if (Q) Q.o.ware_in_tasche = () => wa.in_tasche();
    const G6 = gruppe('Ausbau A6 (Probe): Ware'); let m6 = '', sorte = 'w2';
    const GRUND = { nicht_moeglich: 'hier nicht möglich', gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen', kein_hehler: 'hier ist kein Hehler', unbekannt: 'unbekannte Sorte', zu: 'der Laden ist gerade zu',
      zu_weit: 'zu weit weg', tasche_voll: 'die Tasche ist voll (höchstens 30 Stück)', kein_geld: 'nicht genug Geld', keine_ware: 'keine Ware dieser Sorte in der Tasche', schon_gefragt: 'den hast du heute schon gefragt', lehnt_ab: 'will nicht', kein_kunde: 'der will nichts (kein Haushalt)', drinnen: 'erst rausgehen' };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:200px;display:block;max-width:300px;font-size:12px;white-space:pre-line'; zl.id = 'warezettel'; document.body.appendChild(zl);   // nicht „wzettel“: den hat die Probe Wirtschaft (Lauf 6, Ladetest)
    const naechster = () => { const sp = W.spieler; let b = null, bd = Infinity; for (const q of laeufer(sp.x, sp.y, wa.R.kunde_m)) { const d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d < bd) { bd = d; b = q; } } return b; };
    const text6 = () => { const z = ['[Ware – Platzhalter]'], h = wa.hehler_hier(), S = wa.R.sorten[sorte];
      z.push('Sorte: ' + S.name + ' (Straße ' + S.dm[0] + '–' + S.dm[1] + ' DM, beim Hehler ' + dm(wa.einkaufspreis(sorte)) + ')');
      z.push('Tasche: ' + (Object.entries(wa.tasche).filter(e => e[1] > 0).map(e => wa.R.sorten[e[0]].name + ' ' + e[1]).join(', ') || 'leer') + ' (' + wa.in_tasche() + ' von ' + wa.R.tasche_max + ')');
      if (h) z.push('Hehler hier: ' + h.id + ' (' + h.art + ')' + (h.offen ? '' : ' – gerade zu'));
      const n = naechster(); z.push(n ? 'Läufer bis 3 m: Nr. ' + n.nr : 'kein Läufer bis 3 m');
      const zu = wa.zuletzt; if (zu && zu.beschlagnahmt) z.push('bei der Festnahme beschlagnahmt: ' + zu.beschlagnahmt + ' Stück'); else if (zu) z.push('zuletzt: ' + zu.n + ' × ' + wa.R.sorten[zu.sorte].name + ' für ' + dm(zu.pf) + ' (' + zu.schicht + ', schwarz)');
      z.push('verkauft: ' + wa.z.verkauft + ' · abgelehnt: ' + wa.z.abgelehnt + ' · Ruf heute: ' + wa.ruf_heute + ' von ' + wa.R.ruf_tag_max); if (m6) z.push(m6); return z.join('\n'); };
    const zeichne6 = () => { zl.textContent = text6(); };
    G6.knopf('Sorte wechseln', () => { const k = Object.keys(wa.R.sorten); sorte = k[(k.indexOf(sorte) + 1) % k.length]; m6 = 'Sorte: ' + wa.R.sorten[sorte].name; zeichne6(); });
    G6.knopf('Beim Hehler hier kaufen (10 Stück)', () => { const h = wa.hehler_hier(); if (!h) { m6 = 'kein Hehler bis 8 m'; return zeichne6(); } const r = wa.kaufe(h.id, sorte, 10); m6 = 'Kauf beim Hehler (' + h.id + '): ' + (r.ok ? 'ok, ' + r.n + ' × für ' + dm(r.pf) : GRUND[r.grund] || r.grund); zeichne6(); });
    G6.knopf('Nächsten Läufer ansprechen (ticken)', () => { const q = naechster(); if (!q) { m6 = 'kein Läufer bis 3 m'; return zeichne6(); } const r = wa.ticke(q.nr, sorte); m6 = 'Läufer Nr. ' + q.nr + ': ' + (r.ok ? 'kauft ' + r.n + ' × für ' + dm(r.pf) + ' (' + dm(r.je_pf) + ' je Stück)' : GRUND[r.grund] || r.grund); zeichne6(); });
    G6.knopf('1 000 DM bar (Entwickler)', () => { gd.g.schoepfe('sp:bar', 100000, 's', 'entwickler'); m6 = '1 000 DM bar gebucht (Entwickler)'; zeichne6(); });
    setInterval(zeichne6, 250); window.__ausbauA6Zeichne = zeichne6;
    A.pakete.push('A6');
    A.a6 = { wa, W, zettel: () => text6(), meldung: () => m6, sorte: s => { if (s) sorte = s; return sorte; }, naechster };
  }
  // ---------- Paket A6b: Labor in der eigenen Wohnung (Lauf 8, Auftrag 2026-11-28-2309-ausbau-a, Bauzettel docs/plan/bauzettel-ware-ab.md Abschnitt 7) ----------
  // Kern src/k3/labor.js; benutzt die Immobilien (A5a) und die Tasche der Ware (A6a) dieser Probe; Gewahrsam über Polizei II. Zettel und Knöpfe: Platzhalter.
  if (A.a5 && A.a6 && window.K3 && window.K3.Labor3) {
    const { Labor } = window.K3.Labor3, W = A.a5.W, im = A.a5.im, wa = A.a6.wa, dm = window.K3.Geld3.dm, Q = p2 && p2.Q, stufe = () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0);
    const la = new Labor({ immobilien: im, ware: wa, geld: gd.g, fahndung: stufe, gewahrsam: () => !!(Q && Q.gewahrsam),
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((typeof imAuto !== 'undefined' && imAuto) || (m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); } });
    W.melde_an('labor', 'folgen', la); la.verbinde(W);
    const G7 = gruppe('Ausbau A6b (Probe): Labor'); let m7 = '';
    const GRUND = { nicht_moeglich: 'hier ist keine Wohnung', gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen', nicht_deine: 'die Wohnung gehört dir nicht (erst kaufen, A5)', schicht: 'nur in Wohnungen der Schicht arm oder einfach',
      schon_eins: 'du hast schon ein Labor (höchstens eins)', unbekannt: 'unbekannte Sorte', gesucht: 'gesucht – kein Einrichten', zu_weit: 'zu weit weg (höchstens 5 m an der Haustür)', kein_geld: 'nicht genug Bargeld (45 000 DM)',
      kein_labor: 'hier ist kein Labor von dir', leer: 'das Lager ist leer', tasche_voll: 'die Tasche ist voll (höchstens 30 Stück)' };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:330px;bottom:200px;display:none;max-width:300px;font-size:12px;white-space:pre-line'; zl.id = 'laborzettel'; document.body.appendChild(zl);
    const uhr = s => { const m = Math.ceil(s / 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' Spielstunden'; };
    // Fassung 2 (Lauf 8, zweiter Prüfer Befund 8): erst aufräumen und herstellen (la.labor(id)), dann lesen – sonst zeigt der Zettel ein eben verkauftes Labor
    const text7 = () => { const X = im.hier(), z = ['[Labor – Platzhalter]'], L = X ? la.labor(X.id) : null;
      if (L) { const n = la.naechstes_s(X.id), S = wa.R.sorten[L.sorte]; z.push('Labor in Wohnung ' + L.wohnung + ': ' + (S ? S.name : L.sorte) + ', Lager ' + L.lager + ' von ' + la.R.lager_max + (n === null ? ' (voll – wartet)' : ' · nächstes Stück in ' + uhr(n))); }
      else if (X && X.eigen) z.push('Wohnung ' + X.id + ' (' + X.s + '): ' + (la.R.schichten.includes(X.s) ? 'Labor einrichten möglich (' + dm(la.R.kosten_pf) + ' bar, Sorte wie im Zettel „Ware“)' : 'kein Labor in dieser Schicht'));
      la.labor(null); if (la.labore.size) z.push('deine Labore: ' + [...la.labore.values()].map(l => l.wohnung + ' (' + l.lager + ')').join(', '));
      if (z.length === 1 && !m7) return null;
      if (m7) z.push(m7); return z.join('\n'); };
    const zeichne7 = () => { const t = text7(); zl.style.display = t ? 'block' : 'none'; if (t) zl.textContent = t; };
    G7.knopf('Labor einrichten (Wohnung hier)', () => { const X = im.hier(); if (!X) { m7 = 'Einrichten: keine Wohnung bis 5 m'; return zeichne7(); } const r = la.einrichte(X.id, A.a6.sorte());
      m7 = 'Einrichten (' + X.id + '): ' + (r.ok ? 'ok (' + dm(r.pf) + ', ' + wa.R.sorten[r.sorte].name + ')' : GRUND[r.grund] || r.grund); zeichne7(); });
    G7.knopf('Labor abholen', () => { const X = im.hier(); if (!X) { m7 = 'Abholen: keine Wohnung bis 5 m'; return zeichne7(); } const r = la.abhole(X.id);
      m7 = 'Abholen (' + X.id + '): ' + (r.ok ? r.n + ' Stück in die Tasche, ' + r.rest + ' bleiben im Lager' : GRUND[r.grund] || r.grund); zeichne7(); });
    G7.knopf('1 Spielstunde vorspulen', () => { W.uhr.t += la.R.takt_s; m7 = '1 Spielstunde vorgespult'; zeichne7(); });
    G7.knopf('50 000 DM bar (Entwickler)', () => { gd.g.schoepfe('sp:bar', 5000000, 's', 'entwickler'); m7 = '50 000 DM bar gebucht (Entwickler)'; zeichne7(); });
    setInterval(zeichne7, 250); window.__ausbauA6bZeichne = zeichne7;
    A.pakete.push('A6b');
    A.a6b = { la, W, zettel: () => text7(), meldung: () => m7 };
  }
  // ---------- Paket A8a: Fundsachen – Sachen durchwühlen, Tasche, Sammlung, Ankauf beim Trödler (Lauf 9, Auftrag 2026-11-29-0010-ausbau-a, Bauzettel docs/plan/bauzettel-fund-ab.md) ----------
  // Kern src/k3/fund.js; Orte aus D.k3fd (Tonnen an den Haustüren, Container, Sperrmüll); Wirtschaft, Geld, Betriebe, Gewahrsam der Seite. Dinge als Kästchen, Zettel und Knöpfe: Platzhalter.
  if (wi && gd && window.K3 && window.K3.Fund3 && D.k3fd) {
    const { Fund } = window.K3.Fund3, W = wi.W, dm = window.K3.Geld3.dm;
    const fd = new Fund({ wirtschaft: wi.w, geld: gd.g, betriebe: be ? be.b : null, daten: D.k3fd, laeden: D.k3w, saat: 1, gewahrsam: () => !!(p2 && p2.Q && p2.Q.gewahrsam), drin: () => !!(p2 && p2.Q && p2.Q.drin),
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((typeof imAuto !== 'undefined' && imAuto) || (m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); } });
    W.melde_an('fund', 'folgen', fd); fd.verbinde(W);
    // Dinge in der Nähe als Kästchen (Platzhalter): Tonne grau, Container blau, Sperrmüll braun; leer durchwühlte flacher
    const FARBE = { tonne: [0.45, 0.45, 0.45], container: [0.2, 0.35, 0.6], sperrmuell: [0.5, 0.33, 0.18] }, vorher8 = window.__k3zeichne; let gezeichnet8 = 0;
    window.__k3zeichne = (kasten, bodenY, eye, AF) => {
      if (vorher8) vorher8(kasten, bodenY, eye, AF);
      gezeichnet8 = 0; for (const d of fd.dinge()) { if (Math.abs(d.x - eye[0]) + Math.abs(d.y - eye[2]) > 80) continue; const h = fd._leer(d) ? 0.25 : d.art === 'container' ? 1.4 : 0.9, o = d.art === 'sperrmuell' && !(D.k3fd.tonnen[0] && D.k3fd.tonnen[0].sp) ? 0.9 : 0;   /* MH-H H1d: Lage neben der Tür und Drehung längs der Wand aus den Daten (r), Sperrmüll an sp */
        kasten(d.x + o, bodenY(d.x, d.y) + h / 2, d.y, d.r || 0, d.art === 'container' ? 0.9 : 0.35, d.art === 'container' ? 0.6 : 0.35, h, FARBE[d.art]); gezeichnet8++; }
    };
    const G8 = gruppe('Ausbau A8 (Probe): Fundsachen'); let m8 = '';
    const GRUND = { nichts_hier: 'hier ist nichts zum Durchwühlen (höchstens 1,5 m an Tonne, Container oder Sperrmüll)', leer: 'schon durchwühlt – leer (Tonne und Container 24 Spielstunden, Sperrmüll bis zur Abfuhr)', tasche_voll: 'die Tasche ist voll (höchstens 8 Stück) – erst verkaufen',
      gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen', drinnen: 'erst rausgehen', nicht_moeglich: 'hier nicht möglich', kein_troedel: 'hier kauft keiner an (nur beim Trödel)', nichts_zu_verkaufen: 'nichts zu verkaufen', zu: 'gerade zu',
      zu_weit: 'zu weit weg (höchstens 8 m vor dem Laden)', kein_geld: 'der Trödler hat gerade kein Geld' };
    const stueck = s => s.art === 'kram' ? '[Kram ' + s.sorte + '] (' + dm(s.wert_pf) + ')' : '[Tonträger ' + s.nr + ', ' + s.sorte + '] (' + dm(s.wert_pf) + ')';
    const naechstes = () => { const p = W.spieler; let b = null, bd = Infinity; for (const d of fd.dinge()) { if (fd._leer(d)) continue; const a = Math.hypot(d.x - p.x, d.y - p.y); if (a < bd) { bd = a; b = d; } } return b ? [b, bd] : null; };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:390px;display:none;max-width:320px;font-size:12px;white-space:pre-line'; zl.id = 'fundzettel'; document.body.appendChild(zl);
    const text8 = () => { const z = ['[Fundsachen – Platzhalter]'], n = naechstes();
      z.push('Tasche: ' + fd.tasche.length + ' von ' + fd.R.tasche_max + (fd.tasche.length ? ' – ' + fd.tasche.map(stueck).join(', ') : '') + ' · Sammlung Tonträger: ' + fd.sammlung.size + ' von ' + fd.R.ton_nr);
      if (n) z.push('nächstes Ding (nicht leer): ' + (n[0].art === 'sperrmuell' ? 'Sperrmüll' : n[0].art === 'container' ? 'Container' : 'Tonne') + ' in ' + Math.round(n[1]) + ' m');
      if (m8) z.push(m8); return z.join('\n'); };
    const zeichne8 = () => { zl.style.display = 'block'; zl.textContent = text8(); };
    G8.knopf('Durchwühlen (Ding hier)', () => { const r = fd.wuehle(); m8 = 'Durchwühlen: ' + (r.ok ? (r.stuecke.length || r.pf ? [...r.stuecke.map(stueck), r.pf ? dm(r.pf) + ' Kleingeld' : null].filter(Boolean).join(', ') : 'nichts drin') : GRUND[r.grund] || r.grund); zeichne8(); });
    const verk = was => { const L = wi.hier(); if (!L) { m8 = 'Verkaufen: kein Laden in der Nähe'; return zeichne8(); } const r = fd.verkaufe(L.id, was);
      m8 = 'Verkaufen bei ' + (L.name || L.art) + ' (' + L.id + ', ' + L.art + '): ' + (r.ok ? r.n + ' Stück für ' + dm(r.pf) + ' (ein Drittel des Werts)' : GRUND[r.grund] || r.grund); zeichne8(); };
    G8.knopf('Alles verkaufen (Trödel hier)', () => verk('alles'));
    G8.knopf('Nur Kram verkaufen (Tonträger behalten)', () => verk('kram'));
    G8.knopf('Zum nächsten vollen Ding', () => { const n = naechstes(); if (!n) { m8 = 'kein volles Ding'; return zeichne8(); } if (window.__sp) { window.__sp.x = n[0].x + 0.8; window.__sp.z = n[0].y; } m8 = 'zum nächsten Ding gesprungen (' + n[0].id + ')'; zeichne8(); });
    G8.knopf('Zum nächsten Sperrmüll', () => { const p = W.spieler; let b = null, bd = Infinity; for (const d of fd.dinge()) { if (d.art !== 'sperrmuell' || fd._leer(d)) continue; const a = Math.hypot(d.x - p.x, d.y - p.y); if (a < bd) { bd = a; b = d; } }
      if (!b) { m8 = 'gerade kein voller Sperrmüll (er steht am Termin des Viertels vom Vorabend 16 Uhr bis 9 Uhr)'; return zeichne8(); } if (window.__sp) { window.__sp.x = b.x + 0.8; window.__sp.z = b.y; } m8 = 'zum Sperrmüll gesprungen (' + b.id + ', ' + Math.round(bd) + ' m)'; zeichne8(); });
    G8.knopf('24 Spielstunden vorspulen', () => { W.uhr.t += 86400; m8 = '24 Spielstunden vorgespult – durchwühlte Tonnen und Container wieder voll'; zeichne8(); });
    G8.knopf('Zum nächsten Sperrmüll-Abend vorspulen (16:30)', () => { const t = W.uhr.t; for (let d = Math.floor(t / 86400) + 1; d < Math.floor(t / 86400) + 40; d++) { if (window.K3.Fund3.sperrmuell(fd.saat, d, fd.tonnen, fd.R).length && (d - 1) * 86400 + 16.5 * 3600 > t) { W.uhr.t = (d - 1) * 86400 + 16.5 * 3600; m8 = 'zum Vorabend des Sperrmüll-Termins (Tag ' + d + ') vorgespult'; return zeichne8(); } } m8 = 'kein Termin gefunden'; zeichne8(); });
    setInterval(zeichne8, 250); window.__ausbauA8Zeichne = zeichne8;
    A.pakete.push('A8a');
    A.a8 = { fd, W, zettel: () => text8(), meldung: () => m8, gezeichnet: () => gezeichnet8 };
  }
  // ---------- Paket A8b: Flohmarkt – Stände im Hof am Speicher, Feilschen, eigener Stand (Lauf 10, Auftrag 2026-11-29-0158-ausbau-a, Bauzettel docs/plan/bauzettel-fund-ab.md Abschnitt 7) ----------
  // Kern src/k3/flohmarkt.js; benutzt die Tasche des Funds der Probe (A.a8.fd) und dessen Sperren (eine Wahrheit), Stände aus D.k3fm. Stände als Kästchen, Zettel und Knöpfe: Platzhalter.
  if (A.a8 && window.K3 && window.K3.Flohmarkt3 && D.k3fm) {
    const FMK = window.K3.Flohmarkt3, fd = A.a8.fd, W = A.a8.W, dm = window.K3.Geld3.dm, TAG = 86400;
    const fm = new FMK.Flohmarkt({ fund: fd, fundmodul: window.K3.Fund3, geld: gd.g, wirtschaft: wi.w, daten: D.k3fm, saat: 1, gewahrsam: () => fd.gewahrsam(), unterwegs: () => fd.unterwegs(), drin: () => fd.drin() });
    W.melde_an('flohmarkt', 'folgen', fm); fm.verbinde(W);
    // Stände als Kästchen (Platzhalter): Tisch 3 × 1 m, nur wenn er heute zur Marktzeit steht; der eigene Platz grün, wenn offen, sonst grau und flach
    const vorher8b = window.__k3zeichne; let gezeichnet8b = 0;
    window.__k3zeichne = (kasten, bodenY, eye, AF) => {
      if (vorher8b) vorher8b(kasten, bodenY, eye, AF);
      gezeichnet8b = 0; if (Math.abs(D.k3fm.eigen.x - eye[0]) + Math.abs(D.k3fm.eigen.y - eye[2]) > 160) return;
      for (const s of fm.staende()) { if (!s.auf) continue; const quer = s.seite === 'west' || s.seite === 'ost'; kasten(s.x, bodenY(s.x, s.y) + 0.45, s.y, quer ? Math.PI / 2 : 0, 3.0, 1.0, 0.9, [0.55, 0.42, 0.3]); gezeichnet8b++; }
      const e = D.k3fm.eigen, h = fm.eigen ? 0.9 : 0.15; kasten(e.x, bodenY(e.x, e.y) + h / 2, e.y, Math.PI / 2, 3.0, 1.0, h, fm.eigen ? [0.3, 0.6, 0.3] : [0.5, 0.5, 0.5]); gezeichnet8b++;
    };
    const G8b = gruppe('Ausbau A8b (Probe): Flohmarkt'); let m8b = '';
    const GRUND = { gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen', drinnen: 'erst rausgehen', nicht_moeglich: 'hier nicht möglich', zu: 'gerade kein Markt an diesem Platz (Sa, So 8–16 Uhr alle Stände, werktags 10–18 Uhr vier)',
      zu_weit: 'zu weit weg (höchstens 2,5 m)', veraergert: 'der Händler handelt heute nicht mehr mit dir (3 Gebote abgelehnt)', weg: 'schon verkauft', tasche_voll: 'die Tasche ist voll (höchstens 8 Stück)',
      kein_geld: 'zu wenig sauberes Bargeld (Schwarzgeld nimmt der Flohmarkt nicht)', ungueltig: 'ungültig (Gebote in 50 Pf)', nichts_anzubieten: 'nichts in der Tasche', nicht_auf: 'dein Stand ist nicht offen',
      zu_spaet: 'zu spät – den eigenen Stand nur in den ersten 2 Marktstunden aufmachen' };
    const TAGNAME = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
    const stueck = s => (s.art === 'kram' ? '[Kram ' + s.sorte + ']' : '[Tonträger ' + s.nr + ', ' + s.sorte + ']') + ' ' + dm(s.preis_pf) + (s.weg ? ' (weg)' : '');
    // der Stand bis 2,5 m (nächster), der heute steht
    const hier = () => { const p = W.spieler; let b = null, bd = Infinity; for (const s of fm.staende()) { if (!s.auf) continue; const a = Math.hypot(s.x - p.x, s.y - p.y); if (a < bd) { bd = a; b = s; } } return b && bd <= fm.R.nah_m ? b : null; };
    const billig = id => { const L = fm.angebot(id); let k = -1; L.forEach((x, i) => { if (!x.weg && (k < 0 || x.preis_pf < L[k].preis_pf)) k = i; }); return k; };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:520px;display:none;max-width:340px;font-size:12px;white-space:pre-line'; zl.id = 'flohzettel'; document.body.appendChild(zl);
    const text8b = () => { const t = W.uhr.t, M = FMK.markt(t, fm.R), z = fm.R.zeiten[M.typ], tag = Math.floor(t / TAG), hh = Math.floor((t - tag * TAG) / 3600), mm = Math.floor((t - tag * TAG) / 60) % 60;
      const zz = ['[Flohmarkt – Platzhalter]', 'Spieltag ' + tag + ' (' + TAGNAME[((tag % 7) + 7) % 7] + '), ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ' – Markt ' + (M.auf ? 'offen' : 'zu') + ' (heute ' + z[0] + '–' + z[1] + ' Uhr, ' + (M.typ === 'wochenende' ? '24 Stände' : '4 Stände') + ')'];
      const s = hier(); if (s) zz.push('Stand ' + s.id + ': ' + fm.angebot(s.id).map(stueck).join(' · ')); else zz.push('kein Stand bis 2,5 m');
      zz.push('Tasche: ' + fd.tasche.length + ' von ' + fd.R.tasche_max + ' · Sammlung Tonträger: ' + fd.sammlung.size + ' von ' + fd.R.ton_nr);
      const teuer = fm.eigen ? fd.tasche.filter(x => fm.preis_eigen(x, fm.eigen.faktor) >= fm.R.p_max * x.wert_pf).length : 0;
      zz.push(fm.eigen ? 'Eigener Stand: offen, Faktor ' + String(fm.eigen.faktor).replace('.', ',') + ', verkauft ' + fm.eigen.n + ' für ' + dm(fm.eigen.pf) + (teuer ? ' – ' + teuer + ' Stück zu teuer (ab 70 % des Werts kauft keiner)' : '') : 'Eigener Stand: zu (Gebühr ' + dm(fm.R.gebuehr_pf) + ' je Markttag, aufmachen in den ersten 2 Marktstunden, Mitte der Westseite)');
      if (m8b) zz.push(m8b); return zz.join('\n'); };
    const zeichne8b = () => { zl.style.display = 'block'; zl.textContent = text8b(); };
    const sprungTag = (art, std) => { const t = W.uhr.t; for (let d = Math.floor(t / TAG); d < Math.floor(t / TAG) + 9; d++) { const w = ((d % 7) + 7) % 7; if ((art === 'samstag' ? w === 5 : w < 5) && d * TAG + std * 3600 > t) { W.uhr.t = d * TAG + std * 3600; return d; } } return null; };
    G8b.knopf('Zum nächsten Samstag, 9 Uhr, vorspulen', () => { const d = sprungTag('samstag', 9); m8b = 'vorgespult auf Spieltag ' + d + ' (Samstag), 9 Uhr'; zeichne8b(); });
    G8b.knopf('Zum nächsten Werktag, 11 Uhr, vorspulen', () => { const d = sprungTag('werktag', 11); m8b = 'vorgespult auf Spieltag ' + d + ' (' + TAGNAME[d % 7] + '), 11 Uhr'; zeichne8b(); });
    G8b.knopf('Zum nächsten Stand', () => { const p = W.spieler; let b = null, bd = Infinity; for (const s of fm.staende()) { if (!s.auf) continue; const a = Math.hypot(s.x - p.x, s.y - p.y); if (a < bd) { bd = a; b = s; } }
      if (!b) { m8b = 'gerade kein Stand (Markt zu)'; return zeichne8b(); } const o = { sued: [0, 1.5], nord: [0, -1.5], west: [-1.5, 0], ost: [1.5, 0] }[b.seite] || [0, 1.5];
      if (window.__sp) { window.__sp.x = b.x + o[0]; window.__sp.z = b.y + o[1]; } m8b = 'zum Stand ' + b.id + ' gesprungen'; zeichne8b(); });
    const handle = (was, fn) => { const s = hier(); if (!s) { m8b = was + ': kein Stand bis 2,5 m'; return zeichne8b(); } const k = billig(s.id); if (k < 0) { m8b = was + ': nichts mehr da'; return zeichne8b(); }
      const vor = fm.angebot(s.id)[k], r = fn(s.id, k, vor); m8b = was + ' (' + s.id + ', ' + stueck(vor) + '): ' + (r.ok ? 'gekauft für ' + dm(r.pf) : r.grund === 'zu_wenig' ? (r.gegen < vor.preis_pf ? 'abgelehnt – neuer Preis ' + dm(r.gegen) : 'abgelehnt – kein Entgegenkommen (Gebot unter der Hälfte), Preis ' + dm(r.gegen)) : GRUND[r.grund] || r.grund); zeichne8b(); };
    G8b.knopf('Billigstes Stück hier kaufen', () => handle('Kaufen', (id, k) => fm.kaufe(id, k)));
    const gebot = x => Math.max(50, Math.round(x / 50) * 50);
    G8b.knopf('Bieten: ein Drittel des Preises (billigstes Stück hier)', () => handle('Bieten', (id, k, v) => fm.biete(id, k, gebot(v.preis_pf / 3))));
    G8b.knopf('Bieten: drei Viertel des Preises (billigstes Stück hier)', () => handle('Bieten', (id, k, v) => fm.biete(id, k, gebot(v.preis_pf * 0.75))));
    G8b.knopf('Bieten: 1 DM unter dem Preis (billigstes Stück hier)', () => handle('Bieten', (id, k, v) => fm.biete(id, k, gebot(v.preis_pf - 100))));
    G8b.knopf('Tasche mit 8 Stück [Kram] füllen (Entwickler, je 10 DM Wert)', () => { while (fd.tasche.length < fd.R.tasche_max) fd.tasche.push({ art: 'kram', sorte: 1 + (fd.tasche.length % 12), wert_pf: 1000 }); m8b = 'Tasche gefüllt (Entwickler)'; zeichne8b(); });
    G8b.knopf('Zum eigenen Platz', () => { const e = D.k3fm.eigen; if (window.__sp) { window.__sp.x = e.x + 1.5; window.__sp.z = e.y; } m8b = 'zum eigenen Platz gesprungen'; zeichne8b(); });
    const auf = f => { const r = fm.stand_auf(f); m8b = 'Eigener Stand (Faktor ' + String(f).replace('.', ',') + '): ' + (r.ok ? 'offen' + (r.gebuehr ? ', Gebühr ' + dm(r.gebuehr) : ', Gebühr heute schon bezahlt') : GRUND[r.grund] || r.grund); zeichne8b(); };
    G8b.knopf('Eigenen Stand aufmachen (Faktor 0,5)', () => auf(0.5));
    G8b.knopf('Eigenen Stand aufmachen (Faktor 0,3)', () => auf(0.3));
    G8b.knopf('Eigenen Stand zumachen', () => { const r = fm.stand_zu(); m8b = 'Eigener Stand: ' + (r.ok ? 'zu – ' + r.n + ' verkauft für ' + dm(r.pf) : GRUND[r.grund] || r.grund); zeichne8b(); });
    G8b.knopf('1 Spielstunde vorspulen (Flohmarkt)', () => { W.uhr.t += 3600; m8b = '1 Spielstunde vorgespult'; zeichne8b(); });
    setInterval(zeichne8b, 250); window.__ausbauA8bZeichne = zeichne8b;
    A.pakete.push('A8b');
    A.a8b = { fm, W, hier, zettel: () => text8b(), meldung: () => m8b, gezeichnet: () => gezeichnet8b };
  }
  // ---------- Paket A9: Telefon-Aufträge – klingelnde Zellen, Kurier, Fahrdienst (Lauf 11, Auftrag 2026-11-29-0450-ausbau-a, Bauzettel docs/plan/bauzettel-telefon-ab.md) ----------
  // Kern src/k3/telefon.js; Zellen von Polizei I (D.k3p.telefone), Wege aus D.k3tf, Geld, Ruf (A4), Fahndung, Festnahme und Gewahrsam der Seite; Fahrdienst mit dem eigenen Auto (imAuto).
  // Zellen und Ziele als Kästchen, Zettel und Knöpfe: Platzhalter.
  if (gd && wi && window.K3 && window.K3.Telefon3 && D.k3tf) {
    const TFK = window.K3.Telefon3, W = wi.W, dm = window.K3.Geld3.dm, Q = p2 && p2.Q;
    const autoIst = () => (typeof imAuto !== 'undefined' && imAuto) ? imAuto : null;
    const tf = new TFK.Telefon({ geld: gd.g, aufstieg: A.a4 ? A.a4.au : null, telefone: D.k3p ? D.k3p.telefone : null, daten: D.k3tf, saat: 1,
      fahndung: () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0), festnahmen: () => (Q ? Q.z.festnahmen || 0 : 0), gewahrsam: () => !!(Q && Q.gewahrsam), drin: () => !!(Q && Q.drin),
      auto: () => { const a = autoIst(); return a ? { id: 'K' + (typeof karren !== 'undefined' ? karren.indexOf(a) : 0), v: Math.abs(a.v || 0) } : null; },
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); },
      // A12b: Übergabe unter Kontrolle am Ziel → Polizei I meldet wie eine gesehene Tat (wie gesamt.js)
      gesehen: e => { const P = pz && pz.P; if (!P || !P.welt) return; const Ta = P.tat({ nr: 'tf' + e.nr + '@' + Math.round(W.uhr.t), art: e.art, x: e.x, y: e.y, daten: {} }); if (!Ta.gemeldet) P.meldung(Ta, 'polizei', true, 'kontrolle'); } });
    W.melde_an('telefon', 'folgen', tf); tf.verbinde(W);
    // klingelnde Zellen als gelbe Säule (3 m, bis 400 m), Abholung rot, Ziel grün (nur im laufenden Auftrag, bis 2 km – das Ziel soll man von Weitem suchen können)
    const vorher9 = window.__k3zeichne; let gezeichnet9 = 0;
    window.__k3zeichne = (kasten, bodenY, eye, AF) => {
      if (vorher9) vorher9(kasten, bodenY, eye, AF);
      gezeichnet9 = 0; const nah = q => Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) < 400;
      for (const z of tf.klingelnde()) if (nah(z)) { kasten(z.x, bodenY(z.x, z.y) + 1.5, z.y, 0, 0.6, 0.6, 3.0, [0.95, 0.8, 0.15]); gezeichnet9++; }
      const X = tf.auftrag; if (X) { const q = X.phase === 'abholen' ? X.a : X.b; if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) < 2000) { kasten(q.x, bodenY(q.x, q.y) + 1.0, q.y, 0, 0.5, 0.5, 2.0, X.phase === 'abholen' ? [0.85, 0.2, 0.2] : [0.2, 0.75, 0.3]); gezeichnet9++; } 
        // A12b: Kontrolle am Ziel nach dem Abholen sichtbar – zwei blaue Kästen neben dem Ziel (Platzhalter für Polizei)
        if (X.kontrolle && X.phase !== 'abholen' && Math.abs(X.b.x - eye[0]) + Math.abs(X.b.y - eye[2]) < 400) { for (const d of [-4, 4]) kasten(X.b.x + d, bodenY(X.b.x + d, X.b.y + 3) + 0.9, X.b.y + 3, 0, 0.5, 0.5, 1.8, [0.15, 0.25, 0.8]); gezeichnet9 += 2; } }
    };
    const G9 = gruppe('Ausbau A9 (Probe): Telefon-Aufträge'); let m9 = '';
    const GRUND = { gewahrsam: 'im Gewahrsam', drinnen: 'erst rausgehen', unterwegs: 'erst aussteigen (Bus, Bahn, Taxi)', im_auto: 'erst aussteigen – abnehmen nur zu Fuß', fahndung: 'die Polizei sucht dich (ab Stufe 2 nimmt der [Auftraggeber] nichts an)',
      laeuft: 'du hast schon einen Auftrag', nichts_hier: 'hier klingelt keine Zelle (höchstens 3 m an einer klingelnden Zelle)', kein_angebot: 'erst abnehmen', zu_weit: 'zu weit von der Zelle (höchstens 3 m)', vorbei: 'das Angebot ist vorbei (neues Zeitfenster)',
      kein_auftrag: 'kein Auftrag', zeit: 'die Frist ist um', zu_spaet: 'zu spät abgeholt (5 echte Minuten)', festnahme: 'festgenommen', ausgestiegen: 'der [Fahrgast] ist weg (ausgestiegen oder anderes Auto)', aufgegeben: 'aufgegeben' };
    const ART = { kurier: 'Kurier (Paket an Haustür abholen, an anderer Haustür abgeben, zu Fuß bis 2 m)', fahrdienst: 'Fahrdienst ([Fahrgast] im eigenen Auto bis 8 m stehend aufnehmen und am Ziel absetzen)' };
    const PH = { abholen: 'abholen', bringen: 'Paket bringen', fahren: '[Fahrgast] fahren' };
    const echt = t => Math.max(0, Math.round(t / W.uhr.tempo));
    const naechste = art => { const p = W.spieler, f = TFK.fenster(W.uhr.t); let b = null, bd = Infinity; for (const z of tf.klingelnde()) { if (art && TFK.art_von(tf.saat, z.id, f) !== art) continue; const a = Math.hypot(z.x - p.x, z.y - p.y); if (a < bd) { bd = a; b = z; } } return b ? [b, bd] : null; };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:650px;display:none;max-width:340px;font-size:12px;white-space:pre-line'; zl.id = 'telzettel'; document.body.appendChild(zl);
    const text9 = () => { const p = W.spieler, z = ['[Telefon-Auftrag – Platzhalter]'], n = naechste(null), au = A.a4 ? A.a4.au : null, f = TFK.fenster(W.uhr.t);
      z.push('Ruf ' + (au ? au.ruf : 0) + ' → Stufe ' + TFK.stufe_nach_ruf(au ? au.ruf : 0, tf.R) + ' · Zeitfenster bis ' + String(Math.floor(((f + 1) * tf.R.fenster_s % 86400) / 3600)).padStart(2, '0') + ':00 · klingelnd: ' + tf.klingelnde().length);
      if (n && !tf.auftrag) z.push('nächste klingelnde Zelle: ' + n[0].id + ' (' + n[0].v + ') in ' + Math.round(n[1]) + ' m – Angebot: ' + TFK.art_von(tf.saat, n[0].id, f));
      if (tf.angebot && !tf.auftrag) { const a = tf.angebot; z.push('Angebot [Auftraggeber]: ' + ART[a.art] + ', Stufe ' + a.stufe + ', Lohn ' + dm(a.lohn_pf) + ' schwarz, Frist ' + Math.round(a.frist_s) + ' echte s ab der Abholung'); }
      const X = tf.auftrag; if (X) { const q = X.phase === 'abholen' ? X.a : X.b; z.push('Auftrag ' + X.art + ' (Stufe ' + X.stufe + ', ' + dm(X.lohn_pf) + '): ' + PH[X.phase] + ' – Ziel in ' + Math.round(Math.hypot(q.x - p.x, q.y - p.y)) + ' m, noch ' + echt(X.bis_t - W.uhr.t) + ' echte s'); if (X.kontrolle && X.phase !== 'abholen') z.push('Kontrolle am Ziel (blau): wer dort abgibt, wird gesehen – aufgeben geht'); }
      if (tf.zuletzt) { const L = tf.zuletzt; z.push('zuletzt: ' + L.art + ' – ' + (L.ok ? 'geschafft, ' + dm(L.lohn_pf) + ' schwarz' + (au ? ', Ruf +' + au.R.quellen.auftrag : '') : 'gescheitert: ' + (GRUND[L.grund] || L.grund))); }
      if (m9) z.push(m9); return z.join('\n'); };
    const zeichne9 = () => { zl.style.display = 'block'; zl.textContent = text9(); };
    const springe = (x, y) => { const a = autoIst(); if (a && typeof autoSetzen === 'function') autoSetzen(a, x, y, a.b); if (window.__sp) { window.__sp.x = x; window.__sp.z = y; } };
    G9.knopf('Abnehmen (Zelle hier)', () => { const r = tf.abnehmen(); m9 = 'Abnehmen: ' + (r.ok ? ART[r.angebot.art] + ', Lohn ' + dm(r.angebot.lohn_pf) : GRUND[r.grund] || r.grund); zeichne9(); });
    G9.knopf('Annehmen', () => { const r = tf.annehmen(); m9 = 'Annehmen: ' + (r.ok ? 'läuft – ' + PH.abholen + ' (5 echte Minuten)' : GRUND[r.grund] || r.grund); zeichne9(); });
    G9.knopf('Aufgeben', () => { const r = tf.aufgeben(); m9 = 'Aufgeben: ' + (r.ok ? 'aufgegeben' : GRUND[r.grund] || r.grund); zeichne9(); });
    const zuZelle = art => { const n = naechste(art); if (!n) { m9 = 'gerade keine klingelnde Zelle' + (art ? ' mit ' + art : '') + (tf.auftrag ? ' (es läuft ein Auftrag)' : ''); return zeichne9(); } springe(n[0].x + 1, n[0].y); m9 = 'zur Zelle ' + n[0].id + ' gesprungen (' + Math.round(n[1]) + ' m)'; zeichne9(); };
    G9.knopf('Zur nächsten klingelnden Zelle (Kurier)', () => zuZelle('kurier'));
    G9.knopf('Zur nächsten klingelnden Zelle (Fahrdienst)', () => zuZelle('fahrdienst'));
    G9.knopf('Zum Ziel des Auftrags springen (Entwickler)', () => { const X = tf.auftrag; if (!X) { m9 = 'kein Auftrag'; return zeichne9(); } const q = X.phase === 'abholen' ? X.a : X.b; springe(q.x + (X.art === 'kurier' ? 1 : 3), q.y); m9 = 'zum Ziel gesprungen (' + (X.phase === 'abholen' ? 'Abholung' : 'Abgabe') + ')'; zeichne9(); });
    G9.knopf('Zum nächsten Zeitfenster vorspulen', () => { if (tf.auftrag) { m9 = 'erst den Auftrag beenden oder aufgeben (die Frist liefe sonst ab)'; return zeichne9(); } W.uhr.t = (TFK.fenster(W.uhr.t) + 1) * tf.R.fenster_s + 60; m9 = 'zum nächsten Zeitfenster vorgespult (neu gelost)'; zeichne9(); });
    G9.knopf('Ruf auf 12 setzen (Entwickler, Stufe 1)', () => { if (A.a4) A.a4.au.ruf = Math.max(A.a4.au.ruf, 12); m9 = 'Ruf ' + (A.a4 ? A.a4.au.ruf : '–'); zeichne9(); });
    setInterval(zeichne9, 250); window.__ausbauA9Zeichne = zeichne9;
    A.pakete.push('A9');
    A.a9 = { tf, W, zettel: () => text9(), meldung: () => m9, gezeichnet: () => gezeichnet9 };
  }
  // ---------- Paket A10a: Rauchen, Entzug, Nüchternheit (Lauf 12, Auftrag 2026-11-29-0602-ausbau-a, Bauzettel docs/plan/bauzettel-sucht-ab.md) ----------
  // Kern src/k3/sucht.js; Kippen aus Läden der Wirtschaft (Kasse), Gewahrsam der Polizei II, Fahrgast aus Mitfahren/Taxi. Zettel und Knöpfe: Platzhalter; die Wirkung (Ruhe, Puste) wirkt noch nirgends.
  if (gd && wi && window.K3 && window.K3.Sucht3) {
    const SUK = window.K3.Sucht3, W = wi.W, dm = window.K3.Geld3.dm, Q = p2 && p2.Q;
    const su = new SUK.Sucht({ wirtschaft: wi.w, geld: gd.g, betriebe: be ? be.b : null, laeden: D.k3w, gewahrsam: () => !!(Q && Q.gewahrsam), drin: () => !!(Q && Q.drin), auto: () => typeof imAuto !== 'undefined' && !!imAuto,
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); } });
    W.melde_an('sucht', 'folgen', su); su.verbinde(W);
    const G10 = gruppe('Ausbau A10 (Probe): Rauchen'); let m10 = '';
    const GRUND = { gewahrsam: 'im Gewahrsam', unterwegs: 'als Fahrgast nicht (Bus, Bahn, Taxi)', keine_kippe: 'keine Kippe mehr – kaufen (Kiosk, Späti, Tankstelle)', raucht_schon: 'du rauchst gerade (5 Spielminuten)',
      nicht_moeglich: 'hier nicht möglich', keine_kippen_hier: 'hier gibt es keine Kippen', zu: 'gerade zu', zu_weit: 'zu weit weg (höchstens 8 m vor dem Laden)', voll: 'du hast genug dabei (höchstens 40)', kein_geld: 'zu wenig Bargeld', leer: 'ausverkauft (das Lager des Ladens ist leer)', im_auto: 'erst aussteigen', drinnen: 'erst rausgehen', eigener_laden: 'im eigenen Laden kaufst du nicht (sonst wüschest du Schwarzgeld)' };
    const STUFE = { raucher: '[Raucher]', entwoehnung: '[Entwöhnung]', nichtraucher: '[Nichtraucher]' }, ZU = { ruhig: 'ruhig', verlangen: 'Verlangen', entzug1: 'Entzug 1', entzug2: 'Entzug 2' };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:380px;bottom:12px;display:none;max-width:320px;font-size:12px;white-space:pre-line'; zl.id = 'rauchzettel'; document.body.appendChild(zl);
    const std = s => (s / 3600 >= 48 ? (s / 86400).toFixed(1).replace('.', ',') + ' Spieltage' : (s / 3600).toFixed(1).replace('.', ',') + ' Spielstunden');
    const text10 = () => { const L = su.lage(), w = su.wirkung(), z = ['[Rauchen – Platzhalter]'];
      z.push(STUFE[L.stufe] + ' – ' + ZU[L.zustand] + (su.raucht() ? ' (raucht gerade)' : '') + ' · letzte Kippe vor ' + std(L.seit_s) + ' · ' + su.kippen + ' Kippen dabei');
      z.push('Wirkung (noch ohne Folgen im Spiel): Ruhe ' + String(w.ruhe).replace('.', ',') + ', Puste ' + String(w.puste).replace('.', ','));
      if (m10) z.push(m10); return z.join('\n'); };
    const zeichne10 = () => { zl.style.display = 'block'; zl.textContent = text10(); };
    G10.knopf('Eine rauchen', () => { const r = su.rauche(); m10 = 'Rauchen: ' + (r.ok ? 'angezündet (noch ' + r.kippen + ' Kippen)' + (r.vorher !== 'raucher' ? (su.lage().stufe === 'raucher' ? ' – Rückfall, wieder ' + STUFE.raucher : ' – noch ' + STUFE.nichtraucher + ' (erst die 3. Kippe in 7 Tagen macht dich wieder zum Raucher)') : '') : GRUND[r.grund] || r.grund); zeichne10(); });
    G10.knopf('Kippen kaufen (Laden hier)', () => { const L = wi.hier(); if (!L) { m10 = 'Kaufen: kein Laden in der Nähe'; return zeichne10(); } const r = su.kaufe(L.id);
      m10 = 'Kaufen bei ' + (L.name || L.art) + ' (' + L.id + ', ' + L.art + '): ' + (r.ok ? 'eine Schachtel (19) für ' + dm(r.pf) + ' (Preis des Ladens, bei Mangel mehr), jetzt ' + r.kippen : GRUND[r.grund] || r.grund); zeichne10(); });
    G10.knopf('4 Spielstunden vorspulen', () => { W.uhr.t += 4 * 3600; m10 = '4 Spielstunden vorgespult'; zeichne10(); });
    G10.knopf('1 Spieltag vorspulen', () => { W.uhr.t += 86400; m10 = '1 Spieltag vorgespult'; zeichne10(); });
    G10.knopf('21 Spieltage vorspulen (Entwickler)', () => { W.uhr.t += 21 * 86400; m10 = '21 Spieltage vorgespult'; zeichne10(); });
    setInterval(zeichne10, 250); window.__ausbauA10Zeichne = zeichne10;
    A.pakete.push('A10a');
    A.a10 = { su, W, zettel: () => text10(), meldung: () => m10 };
  }
  // ---------- Paket A10b: Ware nehmen – Rausch, Absturz, Gewöhnung (Lauf 13, Auftrag 2026-11-29-0759-ausbau-a, Bauzettel docs/plan/bauzettel-sucht-ab.md Teil A10b) ----------
  // Kern src/k3/rausch.js; Stücke aus der Tasche der Ware (A6), Wirkung mit der Sucht (A10a); Gewahrsam der Polizei II, am Steuer (imAuto), Fahrgast aus Mitfahren/Bahn/Taxi. Zettel und Knöpfe: Platzhalter.
  if (A.a6 && window.K3 && window.K3.Rausch3) {
    const RAK = window.K3.Rausch3, W = A.a6.W, wa = A.a6.wa, Q = p2 && p2.Q;
    // Fassung 2: als Fahrgast erlaubt (altes Spiel: nur der Fahrersitz gesperrt)
    const ra = new RAK.Rausch({ ware: wa, sucht: A.a10 ? A.a10.su : null, gewahrsam: () => !!(Q && Q.gewahrsam), auto: () => typeof imAuto !== 'undefined' && !!imAuto });
    W.melde_an('rausch', 'folgen', ra); ra.verbinde(W);
    const G10b = gruppe('Ausbau A10b (Probe): Ware nehmen'); let m10b = '';
    const GRUND = { gewahrsam: 'im Gewahrsam', am_steuer: 'nicht am Steuer – erst aussteigen', unbekannt: 'unbekannte Sorte', keine_ware: 'davon hast du nichts in der Tasche (Hehler: A6)' };
    const PH = { rausch: 'Rausch', absturz: 'Absturz' }, ZU = { ruhig: 'ruhig', verlangen: 'Verlangen', entzug: 'Entzug' };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:380px;bottom:150px;display:none;max-width:320px;font-size:12px;white-space:pre-line'; zl.id = 'rauschzettel'; document.body.appendChild(zl);
    const min = s => (s / 60).toFixed(1).replace('.', ',') + ' Spielmin.', zahl = x => String(Math.round(x * 1000) / 1000).replace('.', ',');
    const text10b = () => { const z = ['[Ware nehmen – Platzhalter]'], S = wa.R.sorten;
      z.push('Sorte (A6): ' + S[A.a6.sorte()].name + ' · Tasche: ' + (Object.entries(wa.tasche).filter(e => e[1] > 0).map(e => S[e[0]].name + ' ' + e[1]).join(', ') || 'leer'));
      for (const k of Object.keys(ra.R.sorten)) { const L = ra.lage(k), R = ra.R.sorten[k]; if (!L.phase && !L.abhaengig) continue;
        z.push(S[k].name + ': ' + (L.phase ? PH[L.phase] + ' noch ' + min((L.phase === 'rausch' ? R.rausch_s : R.rausch_s + R.absturz_s) - L.seit_s) : 'vorbei') + (L.abhaengig ? ' · [abhängig] – ' + ZU[L.zustand] : '')); }
      const w = ra.wirkung(); z.push('Wirkung (noch ohne Folgen im Spiel): Tempo ' + zahl(w.tempo) + ', Puste ' + zahl(w.puste) + ', Schlag ' + zahl(w.schlag) + ', Schaden ' + zahl(w.schaden_ein) + ', Heilung ' + zahl(w.heilung) + ', Ruhe ' + zahl(w.ruhe));
      z.push(ra.ganz_nuechtern() ? '[ganz nüchtern] – Vorteil der Puste gilt' : ra.ohne_ware() ? '21 Tage ohne Ware – [ganz nüchtern] erst als [Nichtraucher]' : 'in den letzten 21 Tagen Ware genommen – kein Vorteil der Nüchternheit');
      if (m10b) z.push(m10b); return z.join('\n'); };
    const zeichne10b = () => { zl.style.display = 'block'; zl.textContent = text10b(); };
    G10b.knopf('Ein Stück nehmen (Sorte wie bei A6)', () => { const k = A.a6.sorte(), r = ra.nimm(k); m10b = 'Nehmen ' + wa.R.sorten[k].name + ': ' + (r.ok ? 'genommen (noch ' + r.rest + ' in der Tasche)' + (ra.lage(k).abhaengig ? ' – du bist davon [abhängig]' : '') : GRUND[r.grund] || r.grund); zeichne10b(); });
    G10b.knopf('Je Sorte 1 Stück in die Tasche (Entwickler)', () => { let n = 0; for (const k of Object.keys(wa.R.sorten)) n += wa.einlege(k, 1); m10b = n + ' Stück in die Tasche gelegt (Entwickler, höchstens 30)'; zeichne10b(); });
    G10b.knopf('30 Spielminuten vorspulen (Ware nehmen)', () => { W.uhr.t += 1800; m10b = '30 Spielminuten vorgespult'; zeichne10b(); });
    G10b.knopf('1 Spieltag vorspulen (Ware nehmen)', () => { W.uhr.t += 86400; m10b = '1 Spieltag vorgespult'; zeichne10b(); });
    G10b.knopf('21 Spieltage vorspulen (Ware nehmen, Entwickler)', () => { W.uhr.t += 21 * 86400; m10b = '21 Spieltage vorgespult'; zeichne10b(); });
    setInterval(zeichne10b, 250); window.__ausbauA10bZeichne = zeichne10b;
    A.pakete.push('A10b');
    A.a10b = { ra, W, zettel: () => text10b(), meldung: () => m10b };
  }
  // ---------- Paket A7a: Kurier vom Kiosk (Lauf 18, 30.11.2026, Auftrag 2026-11-30-0108-ausbau-a, Bauzettel docs/plan/bauzettel-kurier-ab.md) ----------
  // Kern src/k3/kurier.js; Haustüren aus D.k3ku, Lohn über Topf → Kasse → Bargeld; eine Tätigkeit zur Zeit (Schicht, Tagelohn, Musik, Telefon-Auftrag) wie gesamt.js. Zettel, Kästen, Knöpfe: Platzhalter.
  if (gd && wi && window.K3 && window.K3.Kurier3 && D.k3ku) {
    const KUK = window.K3.Kurier3, W = wi.W, dm = window.K3.Geld3.dm, Q = p2 && p2.Q;
    const autoIst = () => (typeof imAuto !== 'undefined' && imAuto) ? imAuto : null;
    const ku = new KUK.Kurier({ wirtschaft: wi.w, geld: gd.g, betriebe: be ? be.b : null, laeden: D.k3w.laeden, tueren: D.k3ku.tueren, saat: 1,
      fahndung: () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0), festnahmen: () => (Q ? Q.z.festnahmen || 0 : 0), gewahrsam: () => !!(Q && Q.gewahrsam), drin: () => !!(Q && Q.drin),
      auto: () => { const a = autoIst(); return a ? { id: 'K' + (typeof karren !== 'undefined' ? karren.indexOf(a) : 0), v: Math.abs(a.v || 0) } : null; },
      unterwegs: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi();
        return !!((m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); },
      beschaeftigt: () => (A.a2 && A.a2.ar.schicht ? 'schicht' : A.a3 && A.a3.kk.tagelohn ? 'tagelohn' : A.a3 && A.a3.kk.musik ? 'musik' : A.a9 && A.a9.tf.auftrag ? 'auftrag'
        : A.a8b && A.a8b.fm.eigen ? 'stand' : be && be.b && be.b.lauf ? 'ueberfall' : null) });
    W.melde_an('kurier', 'folgen', ku); ku.verbinde(W);
    // das nächste Ziel als grüner Kasten (bis 2 km, damit man es von Weitem sucht), die übrigen klein und blass
    const vorher7 = window.__k3zeichne; let gezeichnet7 = 0;
    window.__k3zeichne = (kasten, bodenY, eye, AF) => {
      if (vorher7) vorher7(kasten, bodenY, eye, AF);
      gezeichnet7 = 0; const X = ku.runde; if (!X) return;
      X.ziele.forEach((z, i) => { if (i < X.i) return; const d = Math.abs(z.x - eye[0]) + Math.abs(z.y - eye[2]); if (i === X.i ? d < 2000 : d < 400) { kasten(z.x, bodenY(z.x, z.y) + (i === X.i ? 1.0 : 0.4), z.y, 0, i === X.i ? 0.5 : 0.3, i === X.i ? 0.5 : 0.3, i === X.i ? 2.0 : 0.8, i === X.i ? [0.2, 0.75, 0.3] : [0.5, 0.65, 0.5]); gezeichnet7++; } });
    };
    const G7 = gruppe('Ausbau A7a (Probe): Kurier vom Kiosk'); let m7 = '';
    const GRUND = { nicht_moeglich: 'hier ist kein Laden', kein_kiosk: 'nur an einem Kiosk', zu_weit: 'zu weit vom Kiosk (höchstens 8 m)', zu: 'der Kiosk hat zu', genug_heute: 'heute schon 3 Runden',
      keine_ziele: 'keine 6 Haustüren in Reichweite (je 35–110 m)', laeuft: 'es läuft schon eine Runde', gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen (Bus, Bahn, Taxi)', drinnen: 'erst rausgehen', gesucht: 'die Polizei sucht dich',
      schicht: 'erst die Schicht beenden', tagelohn: 'erst den Tagelohn beenden', musik: 'erst aufhören zu spielen', auftrag: 'erst den Telefon-Auftrag beenden', stand: 'erst den Flohmarkt-Stand abbauen', ueberfall: 'erst den Überfall beenden', keine_runde: 'keine Runde',
      fertig: 'alle 6 Päckchen abgegeben', zu_spaet: 'zu spät – die übrigen Päckchen gehen zurück', aufgegeben: 'aufgegeben', festnahme: 'festgenommen', kiosk_weg: 'der Kiosk ist pleite', andere_taetigkeit: 'eine andere Tätigkeit begonnen – die Päckchen gehen zurück' };
    const echt = t => Math.max(0, Math.round(t / W.uhr.tempo));
    const kioskHier = () => { const p = W.spieler; let b = null, bd = Infinity; for (const l of D.k3w.laeden) if (l.art === ku.R.art) { const q = l.tuer || [l.x, l.y], d = Math.min(Math.hypot(q[0] - p.x, q[1] - p.y), Math.hypot(l.x - p.x, l.y - p.y)); if (d < bd) { bd = d; b = l; } } return b && bd <= ku.R.nah_m ? b : null; };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:820px;display:none;max-width:340px;font-size:12px;white-space:pre-line'; zl.id = 'kurierzettel'; document.body.appendChild(zl);
    const text7 = () => { const p = W.spieler, z = ['[Kurier vom Kiosk – Platzhalter]'], X = ku.runde, k = kioskHier();
      if (!X && k) { const a = ku.angebot(k.id); z.push('Kiosk ' + k.id + ': ' + (a.ok ? '6 Päckchen an Haustüren, Lohn ' + a.lohn_pf.map(dm).join(' / ') + ' (sauber, schnell bis +50 %)' : GRUND[a.grund] || a.grund)); }
      if (X) { const q = X.ziele[X.i]; z.push('Runde ' + X.nr + ' (' + X.kiosk + '): Päckchen ' + (X.i + 1) + ' von ' + X.ziele.length + ' an ' + q.haus + ' in ' + Math.round(Math.hypot(q.x - p.x, q.y - p.y)) + ' m, noch ' + echt(X.bis_t - W.uhr.t) + ' echte s · bisher ' + dm(X.lohn_pf)); }
      if (ku.zuletzt) { const L = ku.zuletzt; z.push('zuletzt: ' + (GRUND[L.ende] || L.ende) + ' – ' + L.geschafft + ' Päckchen, ' + dm(L.lohn_pf)); }
      if (m7) z.push(m7); return z.join('\n'); };
    const zeichne7 = () => { const t = text7(); zl.style.display = (ku.runde || kioskHier() || m7) ? 'block' : 'none'; zl.textContent = t; };
    const springe = (x, y) => { const a = autoIst(); if (a && typeof autoSetzen === 'function') autoSetzen(a, x, y, a.b); if (window.__sp) { window.__sp.x = x; window.__sp.z = y; } };
    G7.knopf('Kurier-Runde annehmen (Kiosk hier)', () => { const k = kioskHier(); if (!k) { m7 = 'Annehmen: kein Kiosk bis 8 m'; return zeichne7(); } const r = ku.annehmen(k.id); m7 = 'Annehmen: ' + (r.ok ? 'läuft – 6 Päckchen, das erste in ' + echt(r.bis_t - W.uhr.t) + ' echten s' : GRUND[r.grund] || r.grund); zeichne7(); });
    G7.knopf('Kurier-Runde aufgeben', () => { const r = ku.aufgeben(); m7 = 'Aufgeben: ' + (r.ok ? 'aufgegeben' : GRUND[r.grund] || r.grund); zeichne7(); });
    G7.knopf('Zum nächsten Kurier-Ziel springen (Entwickler)', () => { const X = ku.runde; if (!X) { m7 = 'keine Runde'; return zeichne7(); } const q = X.ziele[X.i]; springe(q.x + 1, q.y); m7 = 'zum Ziel ' + q.haus + ' gesprungen (1 m vor der Tür)'; zeichne7(); });
    setInterval(zeichne7, 250); window.__ausbauA7aZeichne = zeichne7;
    A.pakete.push('A7a');
    A.a7a = { ku, W, zettel: () => text7(), meldung: () => m7, gezeichnet: () => gezeichnet7 };
  }
  // ---------- Paket A11a: Speichern und Laden – Spieler und Besitz (Lauf 14, Auftrag 2026-11-29-0943-ausbau-a, Bauzettel docs/plan/bauzettel-spielstand-ab.md) ----------
  // Kern src/k3/spielstand.js auf einer Welt T wie gesamt.js, aus den Kernen dieser Probe; der Spielstand liegt im Speicher des Browsers (localStorage), „Laden“ lädt die Seite neu (#laden).
  if (gd && wi && window.K3 && window.K3.Spielstand3) {
    const SPK = window.K3.Spielstand3, W = wi.W, Q = p2 && p2.Q, SCHL = 'theblock-probe-a-spielstand';
    const fahrt = (f, k) => ({ get fahrt() { const x = f && f(); return x && x[k] ? x[k].fahrt : null; } });
    const T = { W, G: gd.g, Wi: wi.w, Be: be ? be.b : null, Im: A.a5 ? A.a5.im : null, La: A.a6b ? A.a6b.la : null, Au: A.a4 ? A.a4.au : null, Wa: A.a6 ? A.a6.wa : null, Fd: A.a8 ? A.a8.fd : null,
      Kk: A.a3 ? A.a3.kk : null, Ar: A.a2 ? A.a2.ar : null, Tf: A.a9 ? A.a9.tf : null, Fm: A.a8b ? A.a8b.fm : null, Su: A.a10 ? A.a10.su : null, Ra: A.a10b ? A.a10b.ra : null, Ku: A.a7a ? A.a7a.ku : null, Q, P: pz ? pz.P : null,
      // Lauf 15 (A11b): Leute II für die Erinnerung je Viertel und die festen Personen
      N2: window.__npc2 && window.__npc2() ? window.__npc2().n2 : null,
      get auto() { return typeof imAuto !== 'undefined' && imAuto ? imAuto : null; }, MB: fahrt(window.__mitfahren, 'M'), MT: fahrt(window.__strassenbahn, 'M'), TX: fahrt(window.__taxi, 'T') };
    const sp = new SPK.Spielstand({ T, saat: W.saat ?? 1 });
    const G11 = gruppe('Ausbau A11 (Probe): Speichern und Laden'); let m11 = '';
    const GRUND = { gewahrsam: 'im Gewahrsam', unterwegs: 'erst aussteigen (zu Fuß speichern)', gesucht: 'die Polizei sucht dich – erst entkommen', keine_wohnung: 'nur an oder in einer eigenen Wohnung (bis 5 m an der Haustür)',
      laeuft_schicht: 'erst die Schicht beenden', laeuft_tagelohn: 'erst den Tagelohn beenden', laeuft_musik: 'erst aufhören zu spielen', laeuft_auftrag: 'erst den Telefon-Auftrag beenden', laeuft_kurier: 'erst die Kurier-Runde beenden', laeuft_stand: 'erst den Flohmarkt-Stand abbauen',
      fassung: 'kein gültiger Spielstand', andere_welt: 'Spielstand einer anderen Stadt (Saat)', nicht_frisch: 'die Stadt läuft schon oder hat Besitz – Laden nur gleich nach dem Neuladen der Seite', laeuft_ueberfall: 'erst den Überfall beenden', 'kaputt:siegel': 'der Spielstand wurde verändert (Siegel)' };
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:200px;display:none;max-width:300px;font-size:12px;white-space:pre-line'; zl.id = 'spielstandzettel'; document.body.appendChild(zl);
    const gelesen = () => { try { const j = localStorage.getItem(SCHL); return j ? JSON.parse(j) : null; } catch (e) { return null; } };
    const uhr = t => { const d = Math.floor(t / 86400), m = Math.floor((t % 86400) / 60); return 'Tag ' + d + ', ' + String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
    const text11 = () => { const z = ['[Spielstand – Platzhalter]'], S = gelesen(), k = sp.kann();
      z.push(S ? 'gespeichert: ' + uhr(S.t) + ' · ' + (S.teile.immobilien ? S.teile.immobilien.wohnungen.length : 0) + ' Wohnung(en), Ruf ' + (S.teile.aufstieg ? S.teile.aufstieg.ruf : 0) : 'noch kein Spielstand');
      // Teil b: was von der Stadt im Stand ist (Läden leer, Kassen zusammen)
      if (S && S.stadt && S.stadt.betriebe && S.stadt.geld) { const leer = S.stadt.betriebe.S.filter(x => x.stand === 'leer').length; let k_ = 0; for (const t of S.stadt.geld.toepfe) if (t[0].startsWith('kasse:')) k_ += t[1] + t[2];
        z.push('Stadt im Stand: ' + leer + ' Läden leer, Kassen zusammen ' + (k_ / 100).toFixed(2) + ' DM'); }
      z.push(k.ok ? 'hier kannst du speichern' : 'speichern: ' + (GRUND[k.grund] || k.grund)); if (m11) z.push(m11); return z.join('\n'); };
    const zeichne11 = () => { zl.style.display = 'block'; zl.textContent = text11(); };
    const speichern = o => { const r = sp.speichere(o); if (!r.ok) { m11 = 'Speichern: ' + (GRUND[r.grund] || r.grund); return zeichne11(); }
      let ok = true; try { localStorage.setItem(SCHL, JSON.stringify(r.stand)); } catch (e) { ok = false; } window.__ausbauA11Stand = r.stand;
      m11 = 'Gespeichert (' + uhr(r.stand.t) + ', 6 Spielstunden später)' + (ok ? '' : ' – der Browser lässt hier nichts ablegen, der Stand gilt nur bis zum Neuladen'); zeichne11(); };
    G11.knopf('Speichern (eigene Wohnung)', () => speichern({}));
    G11.knopf('Speichern (Entwickler, ohne Wohnung)', () => speichern({ entwickler: true }));
    G11.knopf('Laden (Seite neu)', () => { if (!gelesen()) { m11 = 'Laden: noch kein Spielstand'; return zeichne11(); } location.hash = '#laden'; location.reload(); });
    // nach dem Neuladen mit #laden: den Spielstand in die frische Stadt schreiben und die Figur an ihren Ort stellen (LA11: die Figur, nicht W.spieler)
    // MH-M Ü1: mit der Menü-Schicht wartet das Laden, bis dort die Kerne am Spielstand angemeldet sind (sonst lehnt der Stand der Fassung 5 ab); Rückfall beim Ereignis load
    const a11Laden = () => { const S = gelesen(); let r; try { r = S ? sp.lade(S) : { ok: false, grund: 'fassung' }; } catch (e) { r = { ok: false, grund: 'Fehler beim Laden: ' + e.message }; }
      // die Figur entsteht im Motor erst nach dem Laden der Seite: warten, bis es sie gibt
      const stelle = (n = 0) => { if (window.__sp) { window.__sp.x = S.ort.x; window.__sp.z = S.ort.y; } else if (n < 100) setTimeout(() => stelle(n + 1), 100); }; if (r.ok) stelle();
      m11 = 'Laden: ' + (r.ok ? 'geladen (' + uhr(S.t) + ')' : GRUND[r.grund] || r.grund); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} };
    if (location.hash === '#laden') { if (window.__menueAn) { window.__a11LadeSpaet = a11Laden; window.addEventListener('load', () => { if (window.__a11LadeSpaet) { const f = window.__a11LadeSpaet; window.__a11LadeSpaet = null; f(); } }); } else a11Laden(); }
    setInterval(zeichne11, 500); window.__ausbauA11Zeichne = zeichne11;
    A.pakete.push('A11a', 'A11b');
    A.a11 = { sp, T, W, zettel: () => text11(), meldung: () => m11 };
  }
  window.__ausbauA = () => A;
})();
