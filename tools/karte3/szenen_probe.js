// THE BLOCK – Probe Szenen am Straßenrand im Motor (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1446-ausbau-c; Bauzettel docs/plan/bauzettel-szenen-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach der Probe Crews und hängt den Kern Szenen mit derselben Verknüpfung
// wie die Prüfung (K3.Szenen3.verknuepfe, F58) an Läufer, NPC I, Nahkampf und Crews der Seite. Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Szenen (Probe)“.
(function () {
  'use strict';
  const nk = window.__nahkampf && window.__nahkampf(), cr = window.__crews && window.__crews();
  if (!nk || !nk.K || !window.K3 || !window.K3.Szenen3) { window.__szenen = () => null; return; }
  const { W, N, K, F } = nk, C = cr && cr.C ? cr.C : null;
  const Z = window.K3.Szenen3.verknuepfe({ W, F, N, N2: nk.N2 || null, K, C });
  let meldung = '';
  const NAME = { pruegelei: 'Prügelei', raub: 'Handtaschenraub' };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:740px;top:640px;display:none;max-width:320px;font-size:12px;z-index:4'; zl.id = 'szzettel'; document.body.appendChild(zl);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Szenen (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    const hier = art => { nk.gleiche_ab(); const r = Z.starte(art, null, null); meldung = r.ok ? NAME[r.art] + ' beginnt' + (r.art === 'raub' ? ': Läufer ' + r.taeter + (r.anlauf ? ' rennt auf Läufer ' + r.opfer + ' zu (reißt bis ' + Z.R.raub.greif_m + ' m die Tasche weg, nach ' + Z.R.raub.anlauf_s + ' s entwischt)' : (r.grund === 'fertig' ? ' reißt Läufer ' + r.opfer + ' die Tasche weg' : ' – Anlauf gleich vorbei (' + r.grund + ')')) : ' zwischen Läufer ' + r.a + ' und ' + r.b) : (r.grund === 'laeuft' ? 'es läuft schon eine Szene' : (r.grund === 'kein_taeter' ? 'kein Krimineller im Paar' : (art === 'raub' ? 'kein Krimineller mit Opfer bis ' + Z.R.opfer_m + ' m' : 'kein Paar bis ' + Z.R.paar_m + ' m') + ' (beide bis ' + Z.R.ort_m + ' m von dir, freie Sicht, keine Alten)')); };
    knopf('Entwickler: Prügelei hier (sofort)', () => hier('pruegelei'));
    knopf('Entwickler: Handtaschenraub hier (sofort)', () => hier('raub'));
    knopf('Zettel Szenen an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const S = Z.szene, s = W.spieler; let h = '<b>Szenen (Probe)</b> <small>(Platzhalter)</small><br>';
    if (S) { const a = F.leute.find(m => m.nr === S.a), q = a ? F.lage(a) : { x: S.x, y: S.y }; h += 'Jetzt: <b>' + NAME[S.art] + '</b> zwischen Läufer ' + S.a + ' und ' + S.b + ', ' + Math.round(Math.hypot(q.x - s.x, q.y - s.y)) + ' m von dir, noch ' + Math.max(0, Math.ceil(S.bis - Z.echt)) + ' s<br>'; }
    else h += 'Gerade keine Szene · nächste in ' + Math.max(0, Math.ceil(Z.naechste - Z.echt)) + ' s<br>';
    h += 'Bisher: ' + Z.z.pruegeleien + ' Prügeleien, ' + Z.z.anlaeufe + ' Raub-Anläufe (' + Z.z.raube + ' vollendet, ' + Z.z.entwischt + ' entwischt), gestört ' + Z.z.gestoert + ', ohne Paar ' + Z.z.ohne_paar + '<br>';
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__szenenZeichne = zeichne;
  window.__szenen = () => ({ Z, W, meldung: () => meldung });
})();
