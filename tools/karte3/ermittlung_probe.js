// THE BLOCK – Probe Ermittlung im Motor (Ausbau-Lauf C 10, 30.11.2026, Auftrag 2026-11-30-0637-ausbau-c; Bauzettel docs/plan/bauzettel-ermittlung-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach den Proben Polizei, Leben, Nahkampf, Schusswaffen und Inventar und hängt den Kern
// Ermittlung mit derselben Verknüpfung wie die Prüfung (K3.Ermittlung3.verknuepfe, F58) an. Alles Sichtbare ist PLATZHALTER: ein Zettel mit dem Zeichen [E] vor den Sternen
// (Design vom Projektinhaber), Knöpfe im Entwickler-Menü „Ermittlung (Probe)“. Der Motor bleibt unverändert: die Probe legt sich um seinen Rechenschritt (window.schritt) und gibt
// dem Kern das Tempo der Figur zu Fuß (W.spieler.tempo, m/s aus der Bewegung der Figur), damit „davor warten“ (stehen) und „vorbeigehen“ zu unterscheiden sind.
(function () {
  'use strict';
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const k = teil('k3'), po = teil('polizei'), lb = teil('leben'), nk = teil('nahkampf'), sc = teil('schuss'), iv = teil('inventar'), wi = teil('wirtschaft'), wf = teil('wurf');
  if (!k || !k.W || !po || !po.P || !lb || !lb.L || !nk || !iv || !iv.I || !window.K3 || !window.K3.Ermittlung3) { window.__ermittlung = () => null; return; }
  const W = k.W, P = po.P, Q = lb.Q, L = lb.L, K = nk.K, S = sc ? sc.S : null, I = iv.I;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const E = window.K3.Ermittlung3.verknuepfe({ W, P, Q, I, K, S, Wf: wf && wf.X, L, Wi: wi && wi.w, N: nk.N, im_auto: imWagen });
  let meldung = '', hier = null;
  const ERG = { nichts: 'nichts gefunden – du kannst gehen', hinweis: 'Werkzeug oder Sturmhaube gefunden – Hinweis in der Akte', festnahme: 'Schusswaffe, Ware oder große Beute gefunden – Festnahme', entzogen: 'aus der Kontrolle entzogen – Fahndung Stufe 1', verdacht: 'verdächtig vor den Augen der Streife – Fahndung Stufe 1', abgebrochen: 'Kontrolle abgebrochen' };
  W.ereignisse.hoere(e => {
    if (e.art === 'verdaechtiges_verhalten') meldung = 'verdächtiges Verhalten (' + (e.daten.was === 'laden' ? 'vermummt vor Laden ' + e.daten.laden : e.daten.was === 'waffe' ? 'Waffe in der Hand: ' + e.daten.waffe : e.daten.was) + ') – Leute bis 20 m und Streifen können es melden';
    if (e.art === 'ermittlung_start') meldung = 'Ermittlung: ein Hinweis ist bei der Polizei – eine Streife kommt und schaut sich um';
    if (e.art === 'ermittlung_ende') meldung = 'Ermittlung zu Ende (' + e.daten.grund + ')';
    if (e.art === 'kontrolle_start') meldung = 'Kontrolle: die Beamten sprechen dich an (10 s, nicht weggehen)';
    if (e.art === 'kontrolle_ende') meldung = 'Kontrolle: ' + (ERG[e.daten.ergebnis] || e.daten.ergebnis);
  }, ['verdaechtiges_verhalten', 'ermittlung_start', 'ermittlung_ende', 'kontrolle_start', 'kontrolle_ende']);
  // um den Rechenschritt des Motors gelegt: Tempo der Figur zu Fuß (m/s) für den Kern
  if (typeof window.schritt === 'function') {
    const motor = window.schritt;
    let vor = null;   // Lage der Figur am Ende des letzten Schritts (auch eine Bewegung zwischen zwei Schritten zählt)
    window.schritt = function (dt) { motor(dt); const s = window.__sp; if (!s) return; if (vor && dt > 0) W.spieler.tempo = imWagen() ? 0 : Math.hypot(s.x - vor.x, s.z - vor.z) / dt; vor = { x: s.x, z: s.z }; };
    window.schritt.innen = motor;   // der Mantel darunter (Inventar: tempo_faktor) bleibt erreichbar – der Ladetest Inventar sucht ihn in der Kette
  }
  const stelle = (x, y) => { const s = window.__sp; if (!s) return; s.x = x; s.z = y; W.spieler.x = x; W.spieler.y = y; };
  // 1 m vor die Tür, mit freier Sicht zur Tür
  const vor_tuer = H => { for (let k = 0; k < 32; k++) { const w = k * Math.PI / 16, x = H.x + Math.cos(w), y = H.y + Math.sin(w); if (P.frei(x, y, H.x, H.y) && P.frei(H.x, H.y, x, y)) { stelle(x, y); return true; } } stelle(H.x, H.y); return true; };
  // die nächste Streife an den Punkt der Fahrbahn bei dir (sie sieht, was du tust); bis zur ersten Meldung hält die Probe sie dort (sonst fährt sie weiter)
  const streife_hier = () => { const s = W.spieler; let b = null, bd = Infinity; for (const u of P.einheiten) { if (u.art !== 'streife' || u.zustand !== 'streife' || u.r === null) continue; const q = P.lage(u), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; b = u; } }
    if (!b) return null; const z = P.punkt_bei(s.x, s.y); P.stelle(b, z.r, z.d); hier = b.id; return b; };
  const halte = () => { const u = P.einheiten.find(x => x.id === hier); if (u && u.zustand === 'streife' && !E.akte) { const z = P.punkt_bei(W.spieler.x, W.spieler.y); P.stelle(u, z.r, z.d); } };
  const laden = art => { let b = null, bd = Infinity; for (const H of E.laeden) { if (H.L.art !== art) continue; const d = Math.hypot(H.x - W.spieler.x, H.y - W.spieler.y); if (d < bd) { bd = d; b = H; } } return b; };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:380px;top:12px;display:none;max-width:340px;font-size:12px;z-index:4'; zl.id = 'erzettel'; document.body.appendChild(zl);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Ermittlung (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Entwickler: zum Kiosk', () => { const H = laden('kiosk'); if (!H) { meldung = 'kein Kiosk mit Tür'; return; } vor_tuer(H); meldung = 'vor dem Kiosk ' + H.id + ' (1 m vor der Tür)'; });
    knopf('Entwickler: zur Bank', () => { const H = laden('bank'); if (!H) { meldung = 'keine Bank mit Tür'; return; } vor_tuer(H); meldung = 'vor der Bank ' + H.id + ' (1 m vor der Tür)'; });
    knopf('Entwickler: Sturmhaube geben und aufsetzen', () => { if (!I.hat('sturmhaube')) I.getragen.push({ d: 'sturmhaube' }); const r = I.setze_auf(); meldung = r.ok ? 'Sturmhaube auf – vor einem offenen Laden 3 s stehen ist verdächtig' : 'geht nicht: ' + r.grund; });
    knopf('Entwickler: Sturmhaube ab', () => { const r = I.setze_ab(); meldung = r.ok ? 'Sturmhaube ab (sie bleibt in der Tasche)' : 'geht nicht: ' + r.grund; });
    knopf('Entwickler: Brecheisen dazu', () => { I.getragen.push({ d: 'brecheisen' }); meldung = 'Brecheisen in der Tasche'; });
    knopf('Entwickler: Pistole in die Hand', () => { if (!S) { meldung = 'keine Schusswaffen in der Probe'; return; } S.gib('pistole'); const r = S.waehle('pistole'); meldung = r.ok ? 'Pistole in der Hand – sichtbar, verdächtig' : 'geht nicht: ' + r.grund; });
    knopf('Entwickler: Streife hierher', () => { const u = streife_hier(); meldung = u ? 'Streife ' + u.id + ' neben dir – sie sieht, was du tust' : 'keine freie Streife'; });
    knopf('Entwickler: Akte schließen', () => { if (!E.akte) { meldung = 'keine Akte offen'; return; } E.ende_akte('entwickler'); meldung = 'Akte geschlossen (Entwickler)'; });
    knopf('Zettel Ermittlung an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const A = E.akte, St = E.streife, s = W.spieler, sterne = P.fahndung.stufe ? '★'.repeat(P.fahndung.stufe) : '';
    let h = '<b>Ermittlung (Probe)</b> <small>(Platzhalter)</small> <b style="font-size:15px">' + (A ? '[E] ' : '') + sterne + '</b><br>';
    if (A) { const rest = Math.max(0, A.ende - W.uhr.t); h += 'Akte: ' + A.hinweise.filter(x => x.art === 'verhalten').length + ' Hinweise, ' + A.hinweise.filter(x => x.art === 'fund').length + ' Funde · Ort ' + Math.round(Math.hypot(A.ort.x - s.x, A.ort.y - s.y)) + ' m von dir · endet in ' + Math.ceil(rest / 60) + ' Spielminuten<br>';
      h += 'Beschreibung: ' + (A.beschreibung ? ['Kleidung ' + A.beschreibung.kleidung, A.beschreibung.vermummt ? 'vermummt' : null].filter(Boolean).join(', ') : 'keine') + (A.kontrolliert ? ' · schon kontrolliert' : '') + '<br>'; }
    else h += 'Keine Ermittlung' + (sterne ? ' (Fahndung läuft)' : '') + '<br>';
    if (St) { const u = P.einheiten.find(x => x.id === St.id), q = u && P.lage(u); h += 'Streife ' + St.id + ': ' + ({ hin: 'fährt hin', schaut: 'schaut sich um', zu: 'hat dich erkannt, kommt', kontrolle: 'kontrolliert dich' })[St.phase] + (q ? ', ' + Math.round(E.abstand(u, s.x, s.y)) + ' m' : '') + '<br>'; }
    if (E.kontrolle) h += 'Kontrolle: noch ' + Math.max(0, Math.ceil(E.kontrolle.bis - E.echt)) + ' s – über 15 m weg oder wegfahren gibt Stufe 1<br>';
    h += 'Bisher: ' + E.z.verhalten + '-mal verdächtig, ' + E.z.hinweise + ' Hinweise, ' + E.z.kontrollen + ' Kontrollen, ' + E.z.festnahmen + ' Festnahmen<br>';
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__ermittlungZeichne = zeichne;
  window.__ermittlung = () => ({ E, W, P, Q, I, K, S, L, meldung: () => meldung, hier: () => hier, halte, stelle });
})();
