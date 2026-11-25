// THE BLOCK – Probe NPC I im Motor (Gamedesign-Lauf 5, 25.11.2026, Auftrag 2026-11-25-2121-gamedesign; Bauzettel docs/plan/bauzettel-npc-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach den übrigen Proben und hängt den Kern NPC I an die Läufer des Motors (window.__k3().F).
// Alles Sichtbare ist PLATZHALTER: Farbkästchen über den Köpfen (rot flieht oder weicht aus, gelb gafft oder schaut, blau ruft die Polizei, orange mischt sich ein), Zettel mit Text, Knöpfe im Entwickler-Menü.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3();
  if (!k || !k.W || !k.F || !window.K3 || !window.K3.Npc3 || !D.k3n) { window.__npc = () => null; return; }
  const { Npc, probelauf, ARTEN } = window.K3.Npc3, W = k.W, F = k.F;
  const n = new Npc(F, { daten: D.k3n, beleg: D.k3v.beleg, gegend: (x, y) => k.B.gegend(x, y), wuerfel: window.K3.wuerfel, im_auto: () => typeof imAutoFlag === 'function' && imAutoFlag() });
  W.melde_an('npc', 'leute', n); n.verbinde(W);
  const FARBE = { fliehen: [0.85, 0.15, 0.1], ausweichen: [0.85, 0.15, 0.1], gaffen: [0.95, 0.85, 0.15], schauen: [0.95, 0.85, 0.15], melden: [0.15, 0.35, 0.9], einmischen: [1, 0.55, 0.1] };
  const NAME = { fliehen: 'flieht', ausweichen: 'weicht aus (zur Seite)', gaffen: 'gafft', schauen: 'schaut', melden: 'ruft Polizei (will melden)', einmischen: 'mischt sich ein', ignorieren: 'ignoriert', beschaeftigt: 'schon in einer Reaktion' };
  // Kästchen über den Köpfen: an den Zeichen-Haken der Proben anhängen (Lieferwagen zeichnet dort schon)
  const vorher = window.__k3zeichne; let gezeichnet = 0;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    gezeichnet = 0; const da = new Map(F.leute.map(m => [m.nr, m]));
    for (const [nr, r] of n.r) { const m = da.get(nr); if (!m) continue; const q = F.lage(m); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 200) continue;
      kasten(q.x, bodenY(q.x, q.y) + 2.05, q.y, 0, 0.32, 0.32, 0.32, FARBE[r.art] || [1, 1, 1]); gezeichnet++; }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;top:235px;display:none;max-width:320px;font-size:12px'; zl.id = 'nzettel'; document.body.appendChild(zl);
  let letzte = null, meldung = '';
  W.ereignisse.hoere(e => { if (ARTEN[e.art] && ARTEN[e.art].klasse === 'verbrechen') letzte = e; }, Object.keys(ARTEN));
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Leute (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    const hier = (art, r) => { const s = W.spieler; W.ereignisse.melde(art, { x: s.x, y: s.y, reichweite: r, dauer: 60, von: 'spieler' }); meldung = art + ' hier gemeldet'; };
    knopf('Streit hier (laut)', () => hier('streit', 30));
    knopf('Gefahr hier (Platzhalter für Schuss/Explosion)', () => hier('gefahr', 60));
    knopf('Zettel Leute an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const je = {}; for (const r of n.r.values()) je[r.art] = (je[r.art] || 0) + 1;
    let h = '<b>Leute (Probe)</b> <small>(Platzhalter-Zettel; Kästchen: rot flieht/weicht aus, gelb gafft/schaut, blau ruft Polizei, orange mischt sich ein)</small><br>';
    h += 'gerade: ' + (Object.keys(je).length ? Object.entries(je).map(([a, z]) => z + ' ' + (NAME[a] || a)).join(', ') : 'nichts') + ' · Läufer ' + F.leute.length + '<br>';
    h += '<small>bisher: ' + n.z.ereignisse + ' Ereignisse, ' + n.z.wahrgenommen + '× wahrgenommen, ' + n.z.reaktionen + ' Reaktionen, ' + n.z.ausweichen + '× vor deinem Auto ausgewichen, ' + n.z.panik + ' Panik</small><br>';
    if (letzte) {
      const z = n.zeugen.filter(q => q.ereignis === letzte.nr);
      h += 'letztes Verbrechen (' + letzte.art + '): <b>' + z.length + ' Zeugen</b>, ' + z.filter(q => q.sah).length + ' sahen es, ' + z.filter(q => q.beschreibung).length + ' können dich beschreiben, ' + z.filter(q => q.will_melden).length + ' wollen melden <small>(Melden selbst: Paket Polizei)</small><br>';
    }
    // nächster Läufer: Eigenschaften (je Typ verschieden)
    const s = W.spieler; let best = null, bd = 12;
    for (const m of F.leute) { const q = F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; best = m; } }
    if (best) { const p = n.profil(best), r = n.r.get(best.nr); h += '<small>nächster (' + bd.toFixed(0) + ' m): ' + p.gruppe + ', ' + (p.frau ? 'Frau' : 'Mann') + ', ' + p.alter + ' · Angst ' + p.angst + ', Jähzorn ' + p.jaehzorn + ', Gesetz ' + p.gesetz + (r ? ' · ' + NAME[r.art] : '') + '</small><br>'; }
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 250);
  window.__npcZeichne = zeichne;
  window.__npc = () => ({ n, W, F, gezeichnet: () => gezeichnet, probe: () => probelauf(window.K3, window.K3.Npc3, window.K3.Fuss, window.K3.Verkehr3.Blase, D.k3f, D.k3n, D.k3v.beleg, D.k3v.viertel, D.k3w) });
})();
