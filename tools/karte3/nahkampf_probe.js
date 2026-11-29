// THE BLOCK – Probe Nahkampf im Motor (Ausbau-Lauf C 3, 28.11.2026, Auftrag 2026-11-28-0212-ausbau-c; Bauzettel docs/plan/bauzettel-nahkampf-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach der Probe Leben und hängt den Kern Nahkampf
// mit derselben Verknüpfung wie die Prüfung (K3.Nahkampf3.verknuepfe, F58) an Läufer, NPC I, NPC II, Geld, Leben und das Inventar von Polizei II der Seite.
// Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Nahkampf (Probe)“. Tasten, Bewegungen und Trefferbilder gibt es nicht
// (Steuerung und Gefühl später mit dem Projektinhaber). Der Motor (tools/welt_motor.html) bleibt unverändert: Wer liegt, sieht aus wie jeder Läufer und steht nur still –
// der Zettel sagt, wer liegt.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3();
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const nn = teil('npc'), n2 = teil('npc2'), ge = teil('geld'), p2 = teil('polizei2'), lb = teil('leben');
  if (!k || !k.W || !k.F || !nn || !nn.n || !window.K3 || !window.K3.Nahkampf3) { window.__nahkampf = () => null; return; }
  const W = k.W, F = k.F, N = nn.n, N2 = n2 && n2.n2, G = ge && ge.g, Q = p2 && p2.Q, L = lb && lb.L;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const K = window.K3.Nahkampf3.verknuepfe({ W, F, N, N2, G, L, Q, im_auto: imWagen });
  const R = K.R;
  let meldung = '';
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const NAME = { faust: 'Faust', schlagring: 'Schlagring', baseball: 'Baseballschläger', messer: 'Messer', machete: 'Machete' };
  const LAGE = { steht: 'steht', boden: 'am Boden (umgestoßen)', umgehauen: 'umgehauen (liegt)', schwer: 'schwer verletzt (liegt)', tot: 'tot (liegt, Platzhalter)' };
  const GRUND = { krankenhaus: 'du liegst im Krankenhaus', gewahrsam: 'du sitzt in Gewahrsam', drin: 'du bist drinnen', fahrgast: 'du bist Fahrgast', im_auto: 'nur zu Fuß', liegt: 'du liegst noch (nach dem Sturz)',
    takt: 'noch im Schlag (Takt der Waffe)', keine_boerse: 'keine Geldbörse bis ' + R.aufheben_m + ' m', buchung: 'Buchung abgelehnt', unbekannt: 'unbekannte Waffe', hat_schon: 'hast du schon', kein_inventar: 'kein Inventar', nicht_im_besitz: 'hast du nicht', schusswaffe: 'Schusswaffe in der Hand – erst „Waffe weg (Faust)“' };
  // Ort und Blick des Spielers so an die Kerne geben, wie es der Motor in jedem Bild tut (verkehrSchritt): sonst gilt bis zum nächsten Bild der alte Stand
  const gleiche_ab = () => { const s = window.__sp; if (!s || (typeof kam !== 'undefined' && kam.modus === 3)) return; W.spieler.x = s.x; W.spieler.y = s.z; W.spieler.blick = (kam.modus === 0 ? s.blick : kam.gier) - Math.PI / 2; };
  const naechster = (nur_stehende) => { const s = W.spieler; let b = null, bd = 1e9; for (const m of F.leute) { const S = K.stand(m); if (nur_stehende && S && (S.lage === 'umgehauen' || S.lage === 'schwer')) continue; const q = F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; b = m; } } return b ? { m: b, d: bd } : null; };
  // an einen Läufer herantreten: 1 m vor ihn, aus einer Richtung ohne Wand, Blick auf ihn (die Figur wird versetzt – Platzhalter für Hinlaufen und Zielen)
  const tritt_an = m => { const q = F.lage(m), s = window.__sp; let phi = null; for (let i = 0; i < 8 && phi === null; i++) { const w = i * Math.PI / 4; if (N.frei(q.x + 3 * Math.cos(w), q.y + 3 * Math.sin(w), q.x, q.y)) phi = w; } if (phi === null) return false;
    if (imWagen()) return false; s.x = q.x + Math.cos(phi); s.z = q.y + Math.sin(phi); s.blick = kam.gier = phi + Math.PI + Math.PI / 2; gleiche_ab(); return true; };
  // einen Läufer auf dem nächsten Gehwegstück anlegen (wenn gerade keiner da ist)
  const stelle_hin = () => { const s = W.spieler; let g = null, gd = 1e9; for (const q of F.gehwege) { const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < gd) { gd = d; g = q; } } return g ? F.neu(g.i, g.l / 2, true) : null; };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:470px;display:none;max-width:340px;font-size:12px;z-index:4'; zl.id = 'nkzettel'; document.body.appendChild(zl);
  const zu = r => 'geht nicht: ' + (r ? (GRUND[r.grund] || r.grund) : '?');
  const schlag = () => { gleiche_ab(); const r = K.schlag(); if (!r.ok) { meldung = zu(r); return r; }
    if (!r.treffer) { meldung = NAME[r.waffe] + ': Luftschlag (niemand in Reichweite, im Blick und ohne Wand dazwischen)'; return r; }
    meldung = NAME[r.waffe] + ' trifft Läufer ' + r.opfer + ': ' + r.schaden + ' Punkte, Leben ' + r.leben + (r.umgehauen ? (r.schwer ? ' – schwer verletzt, wird nach ' + R.abholen_s + ' s abgeholt' : ' – umgehauen, liegt ' + R.ko_s + ' s') : r.boden ? ' – umgestoßen, ' + R.boden_s + ' s am Boden' : '')
      + (r.umgehauen ? '' : r.haltung === 'wehrt' ? ' – wehrt sich' : ' – flieht') + (r.boerse_pf ? ' · Geldbörse fällt: ' + dm(r.boerse_pf) : r.umgehauen ? ' · keine Geldbörse' : ''); return r; };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Nahkampf (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('An den nächsten Läufer herantreten (1 m, Blick auf ihn)', () => { gleiche_ab(); const x = naechster(true); if (!x || x.d > 60) { meldung = 'kein Läufer bis 60 m – „Läufer hinstellen“'; return; } meldung = tritt_an(x.m) ? 'du stehst 1 m vor Läufer ' + x.m.nr : 'geht nicht: kein freier Platz am Läufer oder du sitzt im Auto'; });
    knopf('Läufer hinstellen und herantreten', () => { gleiche_ab(); const m = stelle_hin(); meldung = m && tritt_an(m) ? 'Läufer ' + m.nr + ' steht vor dir' : 'geht nicht: kein Gehweg in der Nähe'; });
    knopf('Zuschlagen', schlag);
    knopf('Zuschlagen, bis er liegt (höchstens 20 Schläge im Takt)', () => { gleiche_ab(); const x = naechster(true); if (!x || x.d > R.waffen[K.hand()].reich_m + 0.5) { meldung = 'erst herantreten'; return; } let n = 0, r = null;
      for (let i = 0; i < 20; i++) { if (!F.leute.includes(x.m) || !tritt_an(x.m)) break; r = schlag(); if (!r.ok || !r.treffer) break; n++; if (r.umgehauen) break; if (typeof window.__schritt === 'function') window.__schritt(1 / 30, Math.round(R.waffen[r.waffe].takt_s * 30)); }
      meldung = n + ' Treffer · ' + meldung; });
    for (const w of Object.keys(R.waffen)) knopf(w === 'faust' ? 'Waffe: Faust' : 'Waffe: ' + NAME[w] + ' (nehmen und wählen)', () => { if (w !== 'faust') K.nimm(w); const r = K.waehle(w); meldung = r.ok ? NAME[w] + ' in der Hand' : zu(r); });
    knopf('Geldbörse aufheben (bis ' + R.aufheben_m + ' m)', () => { gleiche_ab(); const r = K.hebe_auf(); meldung = r.ok ? 'Geldbörse aufgehoben: ' + dm(r.betrag_pf) + ' (schwarz)' : zu(r); });
    knopf('Zur nächsten Geldbörse gehen', () => { gleiche_ab(); const s = W.spieler, B = K.boersen().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (!B || imWagen()) { meldung = 'keine Geldbörse am Boden'; return; } window.__sp.x = B.x + 1; window.__sp.z = B.y; gleiche_ab(); meldung = 'du stehst 1 m neben der Geldbörse von Läufer ' + B.nr; });
    knopf('Zettel Nahkampf an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const w = K.hand(), Wd = R.waffen[w], x = naechster(false), s = W.spieler;
    let h = '<b>Nahkampf (Probe)</b> <small>(Platzhalter)</small><br>In der Hand: <b>' + NAME[w] + '</b> – ' + Wd.schaden + ' Punkte, alle ' + String(Wd.takt_s).replace('.', ',') + ' s, bis ' + String(Wd.reich_m).replace('.', ',') + ' m' + (Wd.stoss ? ', stößt um' : '') + (Wd.art === 'stich' ? ', Stichwaffe' : '') + '<br>';
    const g = K.darf(); if (g) h += 'Du kannst gerade nicht schlagen: ' + (GRUND[g] || g) + '<br>';
    if (x && x.d < 30) { const S = K.stand(x.m), z = K.ziel();
      h += 'Nächster Läufer ' + x.m.nr + ': ' + x.d.toFixed(1).replace('.', ',') + ' m' + (z && z.m === x.m ? ' – <b>in Reichweite</b>' : '') + '<br>';
      h += S ? 'Leben ' + S.leben + ' von ' + S.max + ' · ' + LAGE[S.lage] + (S.lage === 'steht' ? (S.kaempft ? ' · <b>wehrt sich</b> (schlägt bis ' + String(Math.round(S.reich_m * 100) / 100).replace('.', ',') + ' m zurück, lässt ab über ' + R.ablassen_m + ' m)' : S.haltung === 'flieht' ? ' · flieht' : ' · hat abgelassen') : '') + '<br>' : '<small>noch nicht getroffen</small><br>'; }
    else h += '<small>kein Läufer bis 30 m</small><br>';
    const B = K.boersen(); if (B.length) { let bd = 1e9, b = null; for (const q of B) { const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; b = q; } } h += 'Geldbörsen am Boden: ' + B.length + ' · nächste ' + bd.toFixed(1).replace('.', ',') + ' m (' + dm(b.pf) + ')<br>'; }
    h += '<small>Treffer ' + K.z.treffer + ' · umgehauen ' + K.z.umgehauen + ' · schwer verletzt ' + K.z.schwer + ' · Börsen ' + K.z.boersen + ' (aufgehoben ' + K.z.aufgehoben + ') · Gegenschläge ' + K.z.gegner_schlaege + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__nahkampfZeichne = zeichne;
  window.__nahkampf = () => ({ K, W, F, N, N2, G, L, Q, meldung: () => meldung, tritt_an, stelle_hin, gleiche_ab, schlag,
    probe: () => window.K3.Nahkampf3.probelauf(window.K3, window.K3.Geld3, JSON.parse(JSON.stringify(D.k3g))) });
})();
