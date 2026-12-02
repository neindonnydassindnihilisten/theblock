// THE BLOCK – Probe „Schaden, Unfälle, Werkstatt“ im Motor (Spur B, Paket B7; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0533-ausbau-b; Bauzettel docs/plan/bauzettel-schaden-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Hängt den Kern src/k3/schaden.js an Verkehr, Polizei I, Polizeiwagen (B5b) und Geld der Probe (wie gesamt.js, markierte Stelle).
// Der Zustand steht am Wagen des Motors (karren-Eintrag: auch geklaute Wagen aus B6). Wände: der Motor setzt am Wagen `stoss` (Tempo beim Anprall) – die Probe gibt es dem Kern und setzt es zurück.
// Motor aus (kaputt) und Reparatur: die Probe umhüllt fahren() der Seite und lässt den Wagen dann stehen. Alles Sichtbare ist PLATZHALTER: Kästchen über dem Wagen (grün heil, gelb beschädigt,
// orange raucht, schwarz kaputt, blau in der Werkstatt), orange blinkend über Unfallwagen; Zettel und Knöpfe im Entwickler-Menü.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), po = window.__polizei && window.__polizei(), pw = window.__polizeiwagen && window.__polizeiwagen(), ge = window.__geld && window.__geld();
  if (!k || !k.V || !k.W || !window.K3 || !window.K3.Schaden3 || typeof karren === 'undefined') { window.__schaden = () => null; return; }
  const { Schaden, REGELN } = window.K3.Schaden3, W = k.W, V = k.V, P = po && po.P;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  // B8 (Lauf 9): sitzt der Spieler in einem Wagen aus B6/B8, steht der Zustand an dessen Eintrag (wie gesamt.js: T.auto = Eintrag) – sonst am Wagen des Motors
  const karre = () => (typeof imAuto !== 'undefined' && imAuto) ? imAuto : null;
  const autoIst = () => { const c = karre(); if (!c) return null; const ak = window.__autoklau && window.__autoklau(); return (ak && ak.AK && ak.AK.wagen.find(w => w.k === c)) || c; };
  // Lage eines Wagens des Motors in Karten-Richtung (wie verkehrsleute_probe.js); ein Eintrag aus B6/B8 hat seinen Wagen des Motors in w.k
  const lageM = c => { const z = c.fz, b = z ? z.b : c.b, fx = Math.sin(b), fy = -Math.cos(b); return { x: z ? z.x : c.x, y: z ? z.y : c.z, a: Math.atan2(fy, fx), v: z ? (z.vx * fx + z.vy * fy) : (c.v || 0) }; };
  const lageK = c => lageM(c.k || c);
  const SC = new Schaden({ verkehr: V, polizei: P, polizeiwagen: pw && pw.PW, geld: ge && ge.g, werkstaetten: (D.k3p2 && D.k3p2.werkstaetten) || [], spieler_auto: autoIst, lage: lageK, sichtbar: sicht,
    // Fassung 2 (Befunde 4 und 5 des zweiten Prüfers): Besitzer eines Geist-Wagens aus B6 (Schaden landet am Wagen des Motors) und Masse je Modell aus dem Katalog (sonst 1 300 kg)
    besitzer: a => { const ak = window.__autoklau && window.__autoklau(); return ak && ak.AK ? ak.AK.wagen.find(w => w.geist === a) || null : null; },
    masse: w => { const f = w && w.modell && D.k3typ && (D.k3typ.fahrzeuge || []).find(x => x.id === w.modell); return f && f.masse_kg ? f.masse_kg : null; } });
  W.melde_an('schaden', 'folgen', SC); SC.verbinde(W);
  // Motor aus (kaputt) und in der Werkstatt: der Wagen steht; Wände: Stoß an den Kern
  if (typeof fahren === 'function') { const f0 = fahren; window.fahren = dt => { const c = karre(), a = autoIst();
      if (c && a && (a.kaputt || (SC.rep && SC.rep.w === a))) { c.v = 0; if (c.fz) { c.fz.vx = 0; c.fz.vy = 0; } return; }
      f0(dt); if (c && c.stoss) { SC.stoss(c.stoss); c.stoss = 0; } }; }
  let meldung = '';
  W.ereignisse.hoere(e => {
    if (e.art === 'auto_beschaedigt') meldung = 'Wagen beschädigt (unter ' + REGELN.beschaedigt + ' %)'; else if (e.art === 'auto_raucht') meldung = 'Wagen raucht (unter ' + REGELN.raucht + ' %)';
    else if (e.art === 'auto_kaputt') meldung = 'Totalschaden – Motor aus'; else if (e.art === 'auto_repariert') meldung = 'Repariert (' + e.daten.dm + ' DM)';
    else if (e.art === 'fahrerflucht') meldung = 'Fahrerflucht – wer es gesehen hat, ruft die Polizei'; else if (e.art === 'unfall_person') meldung = 'Jemanden angefahren – das ist eine Tat';
  }, ['auto_beschaedigt', 'auto_raucht', 'auto_kaputt', 'auto_repariert', 'fahrerflucht', 'unfall_person']);
  const FARBE = { heil: [0.2, 0.75, 0.3], beschaedigt: [0.95, 0.85, 0.15], raucht: [0.95, 0.5, 0.1], kaputt: [0.05, 0.05, 0.05] };
  const vorher = window.__k3zeichne;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    const c = autoIst(); if (c) { const q = lageK(c); kasten(q.x, bodenY(q.x, q.y) + 2.0, q.y, 0, 0.28, 0.28, 0.28, SC.rep && SC.rep.w === c ? [0.15, 0.35, 0.9] : FARBE[SC.stufe(c)]); }
    const an = Math.floor(performance.now() / 400) % 2 === 0;
    for (const [, U] of SC.unfallwagen) { const a = U.a; if (!V.autos.includes(a)) continue; const q = V.koerper(a); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 300) continue;
      kasten(q.x, bodenY(q.x, q.y) + 1.9, q.y, q.a + Math.PI / 2, 0.3, 1.2, 0.1, U.wrack ? [0.05, 0.05, 0.05] : an ? [1, 0.55, 0.05] : [0.4, 0.25, 0.05]); }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;top:120px;display:none;max-width:320px;font-size:12px'; zl.id = 'sczettel'; document.body.appendChild(zl);
  const NAME = { heil: 'heil', beschaedigt: 'beschädigt', raucht: 'raucht', kaputt: 'kaputt (Motor aus)' };
  function zeige() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const c = autoIst(); let h = '<b>Schaden (Probe)</b><br>';
    h += c ? '<small>Dein Wagen: ' + SC.zustand_von(c).toFixed(0) + ' % – ' + NAME[SC.stufe(c)] + (SC.rep && SC.rep.w === c ? ' · in der Werkstatt bis ' + Math.max(0, Math.round((SC.rep.bis - W.uhr.t) / 60)) + ' Spielmin' : '') + '</small><br>' : '<small>zu Fuß</small><br>';
    h += '<small>Unfallwagen ' + SC.unfallwagen.size + ' · Stöße ' + SC.z.stoesse + ', Wände ' + SC.z.waende + ', Unfälle ' + SC.z.unfaelle + ', Fahrerflucht ' + SC.z.fluchten + ', angefahren ' + SC.z.angefahren + (P ? ' · Fahndung Stufe ' + P.fahndung.stufe : '') + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeige, 300);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Schaden (Probe)</b>';
    const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeige(); }; box.appendChild(b); };
    knopf('Reparieren (Werkstatt bis 30 m)', () => { const r = SC.repariere(); meldung = r.ok ? 'In der Werkstatt: ' + r.dm + ' DM, ' + REGELN.werkstatt_s / 60 + ' Spielminuten' : 'geht nicht: ' + r.grund; });
    knopf('Schaden −30 % (Probe)', () => { const c = autoIst(); if (!c) { meldung = 'nur im Wagen'; return; } SC.treffe(c, Math.sqrt(30 / REGELN.k), true); meldung = 'Schaden: jetzt ' + SC.zustand_von(c).toFixed(0) + ' %'; });
    // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Wagen sofort heil – nur Probe, zum Testen des Fahrens; wie die Reparatur im Kern (schaden.js), ohne Werkstatt und ohne Geld
    knopf('Wagen heil (Probe)', () => { const c = autoIst(); if (!c) { meldung = 'nur im Wagen'; return; } c.zustand = 100; c.kaputt = false; if (SC.rep && SC.rep.w === c) SC.rep = null; meldung = 'Wagen heil: 100 %'; });
    knopf('Zettel Schaden an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  window.__schaden = () => ({ SC, W, V, meldung: () => meldung, REGELN });
})();
