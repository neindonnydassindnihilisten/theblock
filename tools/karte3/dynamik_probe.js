// THE BLOCK – Probe Verkehrsdynamik im Motor (Spur B, Paket B3; Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-dynamik-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Knöpfe im Entwickler-Menü: „Panne“ (das nächste Auto vor dir bleibt 40 s stehen – die anderen fahren vorbei, B3a)
// und „Einsatzwagen“ (das nächste Auto hinter dir fährt als Einsatzwagen: die anderen fahren rechts ran, Vorrang an Kreuzungen, B3b). Einen Einsatzwagen setzt sonst erst die Polizei (B5).
// Blaulicht und Horn zeichnet der Motor nicht (gesperrt): ein Zettel zeigt, wo der Einsatzwagen ist. Alles Sichtbare PLATZHALTER.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3();
  if (!k || !k.V || !k.W) { window.__dynamik = () => null; return; }
  const V = k.V, W = k.W, R = { panne: null, panne_d: 0, panne_bis: 0, einsatz: null };
  // die Panne steht fest wie ein Bus am Halt (oepnv.js): nach jedem Schritt des Verkehrs an ihre Stelle zurück, warten 0 (sonst nähme Regel 18 sie heraus).
  // Kein eigenes System der Welt (melde_an): das Werkzeug gibt es nur in dieser Probe, und k3-gesamt G1 vergleicht die Systeme der Welt mit gesamt.js (beim Bau gefunden: G1 rot)
  const schritt0 = V.schritt.bind(V);
  V.schritt = function (dt, welt) { const r = schritt0(dt, welt); const a = R.panne; if (a) { if (!V.autos.includes(a) || V.zeit > R.panne_bis) R.panne = null; else { a.v = 0; a.d = R.panne_d; a.warten = 0; a.haengt = 0; } } return r; };
  // das nächste Auto der Stadt (kein Bus, keine Bahn, kein Taxi, kein Lieferwagen) auf einer Spur, vor (vorn = 1) oder hinter (vorn = −1) dem Spieler, bis 120 m; linie: so weit mindestens vor der Linie
  const naechstes = (vorn, linie = 0) => { const sp = W.spieler, c = Math.cos(sp.blick), s = Math.sin(sp.blick); let best = null, bd = 120;
    for (const a of V.autos) { const sg = V.seg.get(a.seg); if (a.typ || a.einsatz || !sg || sg.art !== 'spur' || sg.L.l - a.d < linie) continue; const q = V.lage(a), dx = q.x - sp.x, dy = q.y - sp.y, d = Math.hypot(dx, dy);
      if ((dx * c + dy * s) * vorn > 5 && d < bd) { bd = d; best = a; } } return best; };
  const panne = (a0) => { const a = a0 || naechstes(1, 30); if (!a) return null; R.panne = a; R.panne_d = a.d; R.panne_bis = V.zeit + 40; a.v = 0; return a; };   // V.zeit: Sekunden des Verkehrs (die Uhr der Welt läuft schneller)
  const einsatz = () => { const a = naechstes(-1); if (!a) return null; if (R.einsatz) R.einsatz.einsatz = false; a.einsatz = true; a.wunsch = 1.3; R.einsatz = a; return a; };
  window.__dynamik = () => ({ R, panne, einsatz, naechstes });
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:135px;display:none;max-width:340px;font-size:12px'; zl.id = 'dynzettel'; document.body.appendChild(zl);
  const zeige = () => { const sp = W.spieler, t = []; if (R.panne && V.autos.includes(R.panne)) { const q = V.lage(R.panne); t.push('Panne: ' + Math.round(Math.hypot(q.x - sp.x, q.y - sp.y)) + ' m, noch ' + Math.max(0, Math.round(R.panne_bis - V.zeit)) + ' s'); }
    const e = R.einsatz; if (e && V.autos.includes(e)) { const q = V.lage(e); t.push('Einsatzwagen: ' + Math.round(Math.hypot(q.x - sp.x, q.y - sp.y)) + ' m, ' + Math.round(e.v * 3.6) + ' km/h; rechts ran: ' + V.autos.filter(a => a.platz).length + ' Wagen'); }
    else if (e) { R.einsatz = null; t.push('Einsatzwagen: aus dem Spiel'); }
    t.push('vorbeigefahren (seit Start): ' + (V.z.vorbei || 0) + ', Einsatz bei Rot: ' + (V.z.einsatz_rot || 0));
    zl.style.display = (R.panne || R.einsatz) ? 'block' : 'none'; zl.innerHTML = '<b>Verkehrsdynamik (Probe)</b><br>' + t.join('<br>'); };
  setInterval(zeige, 500);
  const dk = document.getElementById('devknoepfe');
  if (dk) { const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Verkehrsdynamik (Probe)</b>';
    for (const [txt, f] of [['Panne: Auto vor dir hält 40 s', panne], ['Einsatzwagen: Auto hinter dir', einsatz]]) { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px';
      b.onclick = () => { f(null); zeige(); }; box.appendChild(b); }
    dk.appendChild(box); }
})();
