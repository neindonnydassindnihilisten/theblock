// THE BLOCK – Probe Wagentypen im Motor (Spur B, Paket B2; Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-wagentypen-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Gibt der Blase des Motors die Wagentypen (D.k3typ, Katalog daten/fahrzeuge.json); der Motor zeichnet die Länge
// jedes Wagens (c.l), Breite und Höhe weiter nach der Länge (Motor nicht änderbar – Frage an den Projektinhaber). Zettel im Entwickler-Menü: Modelle in der Nähe. Alles Sichtbare PLATZHALTER.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3();
  if (!k || !k.B || !window.K3 || !window.K3.Wagentypen || !D.k3typ) { window.__wagentypen = () => null; return; }
  const T = new window.K3.Wagentypen(D.k3typ, { viertel: D.k3v.viertel });
  k.B.o.typen = T;
  const namen = new Map((D.k3typ.fahrzeuge || []).map(f => [f.id, f.name || f.id]));
  window.__wagentypen = () => ({ T, B: k.B, V: k.V });
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:135px;display:none;max-width:340px;font-size:12px'; zl.id = 'wtzettel'; document.body.appendChild(zl);
  let an = false;
  const zeige = () => { if (!an) return; const W = k.W, V = k.V, sp = W.spieler, n = new Map(); let ohne = 0;
    for (const a of V.autos) { const q = V.lage(a); if (Math.hypot(q.x - sp.x, q.y - sp.y) > 240) continue; if (a.typ) continue; if (!a.modell) { ohne++; continue; } n.set(a.modell, (n.get(a.modell) || 0) + 1); }
    zl.innerHTML = '<b>Wagentypen (Probe)</b> – Autos der Stadt bis 240 m, ' + T.zonen(sp.x, sp.y).join(', ') + (T.zonen(sp.x, sp.y).length ? ', ' : '') + W.uhr.text() + '<br>' +
      [...n].sort((a, b) => b[1] - a[1]).map(([id, c]) => c + '× ' + namen.get(id) + ' (' + (T.modell(id) || {}).laenge + ' m)').join('<br>') + (ohne ? '<br>ohne Modell: ' + ohne : ''); };
  setInterval(zeige, 1000);
  const dk = document.getElementById('devknoepfe');
  if (dk) { const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Wagentypen (Probe)</b>';
    const b = document.createElement('button'); b.textContent = 'Modelle in der Nähe zeigen'; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px';
    b.onclick = () => { an = !an; zl.style.display = an ? 'block' : 'none'; zeige(); }; box.appendChild(b);
    for (const [t, h] of [['Uhr auf 12:00 (Tag)', 12], ['Uhr auf 22:00 (Nacht)', 22]]) { const u = document.createElement('button'); u.textContent = t; u.style.cssText = b.style.cssText; u.onclick = () => { k.W.uhr.stelle(h); zeige(); }; box.appendChild(u); }
    dk.appendChild(box); }
})();
