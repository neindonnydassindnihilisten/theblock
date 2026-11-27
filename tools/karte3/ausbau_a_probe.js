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
  window.__ausbauA = () => A;
})();
