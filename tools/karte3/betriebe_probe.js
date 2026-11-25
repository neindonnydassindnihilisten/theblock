// THE BLOCK – Probe Betriebe / Wirtschaft II im Motor (Gamedesign-Lauf 4, 25.11.2026, Auftrag 2026-11-25-1821-gamedesign; Bauzettel docs/plan/bauzettel-betriebe-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach wirtschaft_probe.js und nutzt deren Kern Wirtschaft und den Geld-Kern (eine Wahrheit).
// Alles Sichtbare ist PLATZHALTER: Zettel mit Text, Knöpfe im Entwickler-Menü. Überfall ohne Waffe und ohne Gegenwehr (Kampf ist nicht Teil dieser Läufe).
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), wi = window.__wirtschaft && window.__wirtschaft(), gd = window.__geld && window.__geld();
  if (!k || !wi || !gd || !window.K3 || !window.K3.Betriebe3) { window.__betriebe = () => null; return; }
  const { Betriebe, probelauf } = window.K3.Betriebe3, W = k.W, w = wi.w, g = gd.g, dm = window.K3.Geld3.dm;
  const b = new Betriebe({ wirtschaft: w, geld: g, tabellen: D.k3wt, daten: D.k3w }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:235px;display:none;max-width:330px;font-size:12px'; zl.id = 'bzettel'; document.body.appendChild(zl);
  let meldung = '';
  const GRUND = { zu_weit: 'zu weit weg (höchstens 8 m vor dem Laden)', zu: 'Laden ist gerade zu', nicht_moeglich: 'hier nicht möglich', kein_geld: 'zu wenig Bargeld', kein_schwarz: 'zu wenig Schwarzgeld im Bargeld', kein_sauberes: 'zu wenig sauberes Geld (Bargeld und Konto)', laeuft: 'läuft schon', unbekannt: 'kein Laden' };
  const tu = (name, fn) => { const L = wi.hier(); if (!L) { meldung = name + ': kein Laden in der Nähe'; return; } const r = fn(L.id); meldung = name + ': ' + (r.ok ? 'ok' + (r.betrag !== undefined ? ' (' + dm(r.betrag) + ')' : r.preis ? ' (' + dm(r.preis) + ')' : '') : GRUND[r.grund] || r.grund); };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Betriebe (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Überfall (7 s hierbleiben)', () => tu('Überfall', id => b.ueberfall(id)));
    knopf('Schutzgeld fordern', () => tu('Schutzgeld fordern', id => b.schutzgeld_fordern(id)));
    knopf('Schutzgeld abholen', () => tu('Schutzgeld abholen', id => b.schutzgeld_abholen(id)));
    knopf('Betrieb kaufen', () => tu('Betrieb kaufen', id => b.kaufen(id)));
    knopf('Einnahmen abholen', () => tu('Einnahmen abholen', id => b.abholen(id)));
    knopf('1 000 DM Schwarzgeld einlegen', () => tu('Einlegen', id => b.einlegen(id, 100000)));
    knopf('Pleite erzwingen', () => tu('Pleite', id => b.pleite_erzwingen(id)));
    knopf('1 Spielwoche vorspulen', () => { W.uhr.t += 7 * 86400; meldung = '1 Woche vorgespult'; });
    dk.appendChild(box);
  }
  W.ereignisse.hoere(e => { if (e.art === 'ueberfall_laden') meldung = 'Überfall: Beute ' + dm(e.daten.beute) + ' (Schwarzgeld)'; }, ['ueberfall_laden']);
  function zeichne() {
    const L = wi.hier(); if (!L) { zl.style.display = 'none'; return; }
    const s = b.S.get(L.id); if (!s) { zl.style.display = 'none'; return; }
    let h = '<b>Betrieb</b> <small>(Platzhalter-Zettel)</small><br>';
    if (s.stand === 'leer') h += '<b>ZU VERMIETEN</b> <small>(Platzhalter-Schild) · leer seit Tag ' + (s.leer_seit + 1) + ', neuer Laden nach ' + b.R.leer_tage + ' Tagen</small><br>';
    else {
      if (s.not_tage) h += '<b>in Not</b> seit ' + s.not_tage + ' Tagen (Pleite nach ' + b.R.not_tage + ')<br>';
      if (b.lauf && b.lauf.s === s) h += '<b>Überfall läuft</b> – noch ' + Math.max(0, Math.ceil(b.R.ueberfall_echt_s - b.lauf.echt)) + ' s hierbleiben<br>';
      if (s.handel && !s.eigen && !L.gewerbe) h += 'am Tresen jetzt ' + dm(b.tresen(L.id)) + (Math.floor(W.uhr.t / 86400) <= s.vorsichtig_bis ? ' <small>(vorsichtig nach Überfall bis Tag ' + (s.vorsichtig_bis + 1) + ')</small>' : '') + '<br>';
      if (s.schutz) h += 'Schutzgeld ' + dm(s.schutz.woche_pf) + '/Woche, offen ' + dm(s.schutz.offen_pf) + '<br>';
      else if (b.kaufbar(L.id) && !s.eigen) h += '<small>Schutzgeld wäre ' + dm(b.woche_pf(L.id)) + '/Woche · Kaufpreis ' + dm(b.preis(L.id)) + '</small><br>';
      else if (!b.kaufbar(L.id)) h += '<small>Kette oder Gewerbe: nicht kaufbar, kein Schutzgeld</small><br>';
    }
    if (s.eigen || g.stand('fach:' + L.id)) h += '<b>dein Betrieb</b>' + (s.eigen ? '' : ' (war)') + ' · Einnahmen-Fach ' + dm(b.fach_pf(L.id)) + ' · Wasch-Fach ' + dm(b.wfach_pf(L.id)) + ' <small>(je Tag höchstens die Hälfte des Vortagsumsatzes, davon 15 % Steuer)</small><br>';
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 250);
  window.__betriebeZeichne = zeichne;
  window.__betriebe = () => ({ b, W, w, g, meldung: () => meldung, probe: () => probelauf(window.K3, window.K3.Geld3, window.K3.Wirtschaft3, D.k3w, D.k3wt, D.k3g) });
})();
