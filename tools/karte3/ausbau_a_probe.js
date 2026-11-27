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
  if (wi && gd && window.K3 && window.K3.Arbeit3) {
    const { Arbeit } = window.K3.Arbeit3, W = wi.W, dm = window.K3.Geld3.dm;
    const ar = new Arbeit({ wirtschaft: wi.w, geld: gd.g, betriebe: be ? be.b : null, tabellen: D.k3wt, daten: D.k3w,
      fahndung: () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0), gewahrsam: () => !!(p2 && p2.Q && p2.Q.gewahrsam) });
    W.melde_an('arbeit', 'folgen', ar); ar.verbinde(W);
    const G2 = gruppe('Ausbau A2 (Probe): Arbeit'); let m2 = '';
    const GRUND = { nicht_moeglich: 'hier nicht möglich', keine_ausbildung: 'hier braucht man eine Ausbildung', kein_platz: 'kein Platz frei', zu: 'der Laden ist gerade zu', zu_weit: 'zu weit weg (höchstens 8 m vor dem Laden)', hat_stelle: 'du hast schon eine Stelle',
      eigener_betrieb: 'das ist dein eigener Betrieb', gesperrt: 'hier stellen sie dich vorerst nicht wieder ein', gesucht: 'gesucht – keine Arbeit', gewahrsam: 'im Gewahrsam', keine_stelle: 'du hast keine Stelle', laeuft: 'die Schicht läuft schon',
      genug_fuer_heute: 'heute schon 8 Stunden gearbeitet', monat_voll: 'in diesem Monat ist der volle Lohn verdient', keine_schicht: 'es läuft keine Schicht' };
    const ENDE = { selbst: 'beendet', feierabend: 'Ladenschluss', acht_stunden: '8 Stunden voll', verlassen: 'Arbeitsplatz verlassen', festnahme: 'festgenommen', pleite: 'der Laden hat geschlossen', gekuendigt: 'gekündigt', entlassen: 'entlassen' };
    const WEG = { fehltage: 'drei Arbeitstage gefehlt – Stelle weg, 14 Spieltage gesperrt', pleite: 'der Laden ist pleite – Stelle weg', gekuendigt: 'gekündigt' };
    const uhr = t => { const s = ((t % 86400) + 86400) % 86400; return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0'); };
    const name = id => { const L = wi.w.laeden.get(id); return L ? (L.name || L.art) + ' (' + id + ', ' + L.art + ')' : id; };
    const sag2 = t => { m2 = t; zeichne(); };
    W.ereignisse.hoere(e => { const d = e.daten; if (e.art === 'arbeit_schicht_ende') m2 = 'Schicht zu Ende (' + (ENDE[d.grund] || d.grund) + '): ' + d.min + ' Minuten, Lohn ' + dm(d.lohn_pf) + ', ausgezahlt ' + dm(d.gezahlt_pf) + (d.offen_pf ? ', der Laden schuldet dir ' + dm(d.offen_pf) : '');
      else m2 = WEG[d.grund] || d.grund; }, ['arbeit_schicht_ende', 'arbeit_stelle_weg']);
    const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:12px;display:none;max-width:340px;font-size:12px'; zl.id = 'azettel'; document.body.appendChild(zl);
    const text = () => { const St = ar.stelle, S = ar.schicht, z = ['[Arbeit – Platzhalter]'];
      if (St) { z.push('Stelle: ' + name(St.id)); z.push('Lohn ' + dm(ar.R.stunde_pf) + ' je Stunde, bezahlt je volle Viertelstunde, höchstens 8 Stunden am Tag');
        z.push('Schichten bisher: ' + St.schichten + ' · Fehltage in Folge: ' + St.fehl + ' von ' + ar.R.fehltage + (St.offen_pf ? ' · der Laden schuldet dir ' + dm(St.offen_pf) : ''));
        z.push(S ? 'Schicht läuft seit ' + uhr(S.seit) + ' Uhr, Ende spätestens ' + uhr(S.ende) + ' Uhr – bleib am Laden (bis 25 m)' : 'keine Schicht · heute gearbeitet: ' + (ar.heute.tag === Math.floor(W.uhr.t / 86400) ? ar.heute.min : 0) + ' Minuten');
        z.push('Lohn in diesem Spielmonat: ' + dm(ar.monat_pf) + ' von höchstens ' + dm(ar.R.monat_max_pf)); }
      else if (!m2) return null; else z.push('keine Stelle');
      if (m2) z.push(m2); return z.join('\n'); };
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
  window.__ausbauA = () => A;
})();
