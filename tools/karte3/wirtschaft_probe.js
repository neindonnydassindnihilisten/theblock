// THE BLOCK – Probe Wirtschaft I im Motor (Gamedesign-Lauf 2, 25.11.2026, Auftrag 2026-11-25-1221-gamedesign; Bauzettel docs/plan/bauzettel-wirtschaft-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach geld_probe.js und nutzt dessen Geld-Kern (eine Wahrheit für alles Geld).
// Alles Sichtbare ist PLATZHALTER (Text in Zetteln). Läden sind die Häuser der Karte; ein Zettel erscheint, wenn man höchstens 12 m vor einem Laden steht.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), gd = window.__geld && window.__geld();
  if (!k || !gd || !window.K3 || !window.K3.Wirtschaft3 || !D.k3w) { window.__wirtschaft = () => null; return; }
  const { Wirtschaft, probelauf } = window.K3.Wirtschaft3, W = k.W, g = gd.g;
  const w = new Wirtschaft({ daten: D.k3w, tabellen: D.k3wt, geld: g }); W.melde_an('wirtschaft', 'stadt', w); w.verbinde(W);
  const dm = window.K3.Geld3.dm;
  const el = (css) => { const d = document.createElement('div'); d.className = 'zettel'; d.style.cssText = css; document.body.appendChild(d); return d; };
  const zl = el('right:12px;top:120px;display:none;max-width:320px;font-size:12px'), stadt = el('left:12px;top:300px;display:none;max-width:340px;font-size:12px');
  zl.id = 'wzettel'; let stadtAn = false, hier = null;
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Wirtschaft (Probe)</b>';
    const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeichne(); }; box.appendChild(b); };
    knopf('Stadt-Kennzahlen', () => { stadtAn = !stadtAn; });
    knopf('Lager dieses Ladens leeren', () => { if (hier) for (const x of hier.ware) x.bestand = 0; });
    knopf('1 Spieltag vorspulen', () => { W.uhr.t += 86400; });
    dk.appendChild(box);
  }
  function zeichne() {
    const sp = W.spieler; let best = null, bd = 12;
    for (const l of D.k3w.laeden) { const t = l.tuer || [l.x, l.y], d = Math.min(Math.hypot(t[0] - sp.x, t[1] - sp.y), Math.hypot(l.x - sp.x, l.y - sp.y)); if (d < bd) { bd = d; best = w.laeden.get(l.id); } }   // Tür oder Mitte des Ladens
    hier = best;
    if (best) {
      const L = best, K = g.stand(L.kasse), tag = Math.floor(W.uhr.t / 86400), mi = Math.floor(W.uhr.t / 60) % 1440;
      let h = '<b>' + (L.name || L.art) + '</b> <small>(' + L.art + (L.kette ? ', Kette' : '') + (L.gewerbe ? ', Gewerbe' : '') + ' · Platzhalter-Zettel)</small><br><small>' + (w.offen(L, tag, mi) ? 'offen' : 'zu') + ' · Kasse ' + dm(K.s + K.w) +
        ' · Umsatz bisher ' + dm(L.z.umsatz_pf) + (K.s + K.w < L.fix_pf ? ' · <b>in Not</b> (Kasse unter den Monatskosten ' + dm(L.fix_pf) + ')' : '') + '</small>';
      for (let i = 0; i < L.ware.length; i++) { const x = L.ware[i], f = w.faktor(L, i); h += '<br>' + x.n + ': ' + dm(w.preis(L, i)) + (f > 1 ? ' <b>(+' + Math.round((f - 1) * 100) + ' % Mangel)</b>' : '') + ' · Lager ' + x.bestand + ' / Soll ' + x.soll + (x.bestellt ? ' · Lieferung bestellt (' + x.bestellt + ', morgen 6–10 Uhr)' : ''); }
      if (L.dienst) h += '<br><small>Dienstleistung, kein Lager</small>';
      zl.innerHTML = h; zl.style.display = 'block';
    } else zl.style.display = 'none';
    stadt.style.display = stadtAn ? 'block' : 'none';
    if (stadtAn) { const q = w.kennzahlen(); stadt.innerHTML = '<b>Stadt (Probe)</b> · ' + W.uhr.text() + ' Uhr, Tag ' + (Math.floor(W.uhr.t / 86400) + 1) + '<br>Umsatz aller Läden ' + dm(q.umsatz_pf) + '<br>Läden in Not ' + q.in_not + ' von ' + w.laeden.size + ' · mit leerem Fach ' + q.laeden_mit_leerem_fach +
      '<br>Benannte: Käufe ' + w.z.kauf + ', kein Geld ' + w.z.kein_geld + ' · Lieferungen ' + w.z.geliefert + ' · Häuser ohne Geld ' + q.haeuser_ohne_geld + '<br><small>Zufluss von auswärts ' + q.zufluss_dm.toLocaleString('de-DE') + ' DM · Abfluss ' + q.abfluss_dm.toLocaleString('de-DE') + ' DM</small>'; }
  }
  setInterval(zeichne, 250);
  window.__wirtschaftZeichne = zeichne;
  window.__wirtschaft = () => ({ w, W, g, hier: () => hier, probe: () => probelauf(window.K3, window.K3.Geld3, D.k3w, D.k3wt, D.k3g, 7) });
})();
