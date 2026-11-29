// THE BLOCK – Probe Reaktionen auf Kampf im Motor (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1203-ausbau-c; Bauzettel docs/plan/bauzettel-kampfreaktion-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach den Proben Nahkampf und Schuss und hängt den Kern Kampfreaktion mit derselben
// Verknüpfung wie die Prüfung (K3.Kampfreaktion3.verknuepfe, F58) an Polizei I, Leben, NPC I, Nahkampf und Fußgänger der Seite (Liegende schweigen, wer sich einmischen will, flieht vor Schüssen). Leute und Polizei reagieren über NPC I und Polizei I der Seite.
// Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Reaktionen (Probe)“. Polizisten zu Fuß, Mündungsfeuer, Ton gibt es nicht – die Polizei schießt aus dem Wagen.
(function () {
  'use strict';
  const nk = window.__nahkampf && window.__nahkampf(), po = window.__polizei && window.__polizei();
  if (!nk || !nk.K || !window.K3 || !window.K3.Kampfreaktion3) { window.__kampfreaktion = () => null; return; }
  const { W, L, N } = nk, P = (po && (po.P || po.p)) || null;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const R = window.K3.Kampfreaktion3.verknuepfe({ W, P, L, N, K: nk.K, F: nk.F, im_auto: imWagen });
  let meldung = '', ent = 0;
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:640px;display:none;max-width:340px;font-size:12px;z-index:4'; zl.id = 'krzettel'; document.body.appendChild(zl);
  const NAME = { koerperverletzung: 'Körperverletzung', schuesse: 'Schüsse', toetung: 'Tötung' };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Reaktionen (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    // Entwickler: eine von der Polizei gesehene Tötung am eigenen Ort – Polizei I zählt sie wie jede Meldung (3 Punkte, gesehen doppelt = 6, Stufe 2; die Polizei hat dich damit erkannt)
    knopf('Entwickler: Fahndung auf Stufe 2 (eine gemeldete Tötung hier)', () => { if (!P) { meldung = 'keine Polizei in der Seite'; return; } nk.gleiche_ab(); const s = W.spieler, T = P.tat({ nr: 'probe' + (++ent), art: 'toetung', x: s.x, y: s.y, daten: {} });
      if (!T.gemeldet) P.meldung(T, 'polizei', true, null); meldung = 'Fahndung: Stufe ' + P.fahndung.stufe + ' (' + P.fahndung.punkte + ' Punkte)'; });
    knopf('Entwickler: nächste Streife hierher (steht 15 m entfernt)', () => { if (!P) { meldung = 'keine Polizei in der Seite'; return; } nk.gleiche_ab(); const s = W.spieler; let b = null, bd = Infinity;
      for (const u of P.einheiten) { const q = P.lage(u); if (!q) continue; const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; b = u; } }
      if (!b) { meldung = 'keine Einheit'; return; } let ziel = null; for (const q of P.nahe_punkte(s.x, s.y, 25)) { const d = Math.hypot(q.x - s.x, q.y - s.y); if (d >= 8 && d <= 20 && P.frei(q.x, q.y, s.x, s.y)) { ziel = q; break; } }
      if (!ziel) { meldung = 'keine Straße mit freier Sicht in 8–20 m'; return; } P.stelle(b, ziel.r, ziel.d); b.zustand = 'steht'; meldung = 'Einheit ' + b.id + ' steht ' + Math.round(Math.hypot(ziel.x - s.x, ziel.y - s.y)) + ' m entfernt (Zustand „steht“)'; });
    knopf('Fahndung beenden (Entwickler)', () => { if (!P) return; if (typeof P.ende === 'function') P.ende('probe'); else { P.fahndung.stufe = 0; P.fahndung.punkte = 0; } meldung = 'Fahndung beendet'; });
    knopf('Zettel Reaktionen an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const z = R.z, t = W.uhr.t; let h = '<b>Reaktionen (Probe)</b> <small>(Platzhalter)</small><br>';
    h += 'Taten: Körperverletzung ' + z.koerperverletzung + ' · Schüsse ' + z.schuesse + ' · Tötung ' + z.toetung + '<br>';
    const Z = N && N.zeugen ? N.zeugen.filter(q => NAME[q.art] && q.t >= t - 600) : []; h += 'Zeugen (letzte 10 Spielminuten): ' + Z.length + ' – melden wollen ' + Z.filter(q => q.will_melden).length + '<br>';
    if (P) { const F = P.fahndung; h += 'Fahndung: <b>Stufe ' + F.stufe + '</b> (' + F.punkte + ' Punkte) · Melder unterwegs ' + P.melder.size + '<br>';
      h += 'Polizei hat dich im Visier: ' + R.ziel.size + (F.stufe < R.R.polizei.ab_stufe ? ' <small>(schießt erst ab Stufe ' + R.R.polizei.ab_stufe + ')</small>' : '') + ' · Schüsse ' + z.polizei_schuesse + ', Treffer ' + z.polizei_treffer + '<br>'; }
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__kampfreaktionZeichne = zeichne;
  window.__kampfreaktion = () => ({ R, P, W, L, N, meldung: () => meldung });
})();
