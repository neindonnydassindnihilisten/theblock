// THE BLOCK – Probe „Autos klauen“ im Motor (Spur B, Paket B6; Ausbau-Lauf B 8, 29.11.2026, Auftrag 2026-11-29-0349-ausbau-b; Bauzettel docs/plan/bauzettel-autoklau-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Hängt den Kern src/k3/autoklau.js an Verkehr, Läufer, NPC I und Polizei I der Probe (wie gesamt.js, markierte Stelle).
// Taste F zu Fuß: steht kein Wagen des Motors bis 3,4 m (den nimmt der Motor selbst), versucht der Kern zu klauen (geparkt: aufbrechen, im Verkehr: Fahrer herausziehen).
// Der geklaute Wagen wird ein Wagen des Motors (Eintrag in karren, Fahrwerk wie gewählt, Länge und Farbe wie vorher); fortgenommene Wagen legt die Probe weit weg (die Nummern der
// anderen Wagen bleiben, Polizei II kennt Wagen als „K<Nummer>/<Farbe>“). Steht ein stehengelassener Wagen als Wagen des Verkehrs auf der Spur, liegt der Wagen des Motors weit weg;
// F neben ihm steigt wieder ein (der Kern nimmt ihn aus dem Verkehr, die Probe stellt den Wagen des Motors dorthin). Alles Sichtbare ist PLATZHALTER: Zettel, Kästchen über dem Wagen beim Aufbrechen (gelb, mit Alarm rot blinkend).
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), np = window.__npc && window.__npc(), po = window.__polizei && window.__polizei(), p2 = window.__polizei2 && window.__polizei2();
  if (!k || !k.W || !k.V || !k.F || !window.K3 || !window.K3.Autoklau3 || typeof karren === 'undefined') { window.__autoklau = () => null; return; }
  const { Autoklau, REGELN } = window.K3.Autoklau3, W = k.W, V = k.V, F = k.F, N = np && np.n, P = po && po.P, Q = p2 && p2.Q;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  const FARBEN = typeof AFARBE !== 'undefined' ? AFARBE : null;
  const fahrphysik = () => typeof FZ !== 'undefined' && FZ && typeof WAHL !== 'undefined' && FZ.WAGEN[WAHL];
  // Lage eines Wagens des Motors in Karten-Richtung (vorwärts = (sin b, −cos b)); mit Fahrphysik deren Lage
  const lageK = c => { const z = c.fz, b = z ? z.b : c.b, fx = Math.sin(b), fy = -Math.cos(b); return { x: z ? z.x : c.x, y: z ? z.y : c.z, a: Math.atan2(fy, fx), v: z ? (z.vx * fx + z.vy * fy) : (c.v || 0) }; };
  let AK = null;
  const spielerAuto = () => { if (typeof imAuto === 'undefined' || !imAuto) return null; return (AK && AK.wagen.find(w => w.k === imAuto)) || { probe: true }; };
  // eingestiegen: der Wagen wird ein Wagen des Motors
  // den Wagen des Motors an die Lage des Kerns stellen (nach dem Stehen auf der Spur: dort, wo der Verkehr ihn hatte)
  const stelle = (c, w) => { c.x = w.x; c.z = w.y; c.b = w.a + Math.PI / 2; c.v = 0; if (c.fz) { FZ.setze(c.fz, c.x, c.z, c.b); if (c.lenker) { c.lenker.vorher = { x: c.x, y: c.z, b: c.b }; c.lenker.rest = 0; } } };
  const einsteigen = w => {
    let c = w.k;
    if (!c) { c = { x: w.x, z: w.y, b: w.a + Math.PI / 2, v: 0, lenk: 0, L: w.l, B: w.b, H: w.l > 6 ? 2.9 : 1.45, f: FARBEN ? FARBEN[w.farbe % FARBEN.length] : [0.5, 0.5, 0.5], n: '[geklaut]' };
      const d = fahrphysik(); if (d) { c.wagen = WAHL; c.fz = FZ.neuesAuto(d, c.x, c.z, c.b, c.L, c.B); c.lenker = new FZ.Lenker(c.fz); }
      karren.push(c); w.k = c; } else stelle(c, w);
    imAuto = c; if (typeof AL !== 'undefined') AL = null; if (c.fz) FZ.schalte(c.fz, 1);
  };
  // steht der Wagen als Wagen des Verkehrs auf der Spur, zeichnet ihn der Motor als Verkehr – der Wagen des Motors liegt so lange weit weg (die Nummer bleibt)
  const geist = (w, an) => { if (!w.k) return; if (an) { w.k.x = -100000; w.k.z = -100000; w.k.v = 0; if (w.k.fz) FZ.setze(w.k.fz, -100000, -100000, 0); } else stelle(w.k, w); };
  // Fahrgast im Bus, in der Bahn oder im Taxi: gesperrt wie in gesamt.js (zweiter Prüfer, Befund 9)
  const fahrgast = () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi(); return !!((m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); };
  AK = new Autoklau({ verkehr: V, fuss: F, npc: N, polizei: P, sichtbar: sicht, farben: FARBEN ? FARBEN.length : 10, spieler_auto: spielerAuto, einsteigen,
    lage: w => (w.k ? lageK(w.k) : w), geist,
    frei: () => (Q && Q.gewahrsam ? 'gewahrsam' : Q && Q.drin ? 'drin' : fahrgast() ? 'fahrgast' : null) });
  W.melde_an('autoklau', 'folgen', AK); W.melde_an('autoklau_vor', 'stadt', AK.vor_system()); AK.verbinde(W);
  // fortgenommene Wagen: weit weg legen (Nummern der übrigen bleiben)
  const nimm0 = AK.nimm.bind(AK); AK.nimm = w => { nimm0(w); if (w.k) { w.k.x = -100000; w.k.z = -100000; w.k.v = 0; if (w.k.fz) FZ.setze(w.k.fz, -100000, -100000, 0); } };
  let meldung = '';
  addEventListener('keydown', e => {
    if (e.code !== 'KeyF' || e.repeat) return;
    if (typeof imAuto !== 'undefined' && imAuto) return;                                 // aussteigen macht der Motor
    const sp = window.__sp; if (sp) for (const c of karren) if (Math.hypot(c.x - sp.x, c.z - sp.z) < 3.4) return;   // einsteigen in einen Wagen des Motors macht der Motor
    const r = AK.versuche(); meldung = r.ok ? r.art === 'eigen' ? 'eingestiegen' : (r.art === 'park' ? 'Aufbrechen … ' + r.dauer_s + ' s' + (r.alarm ? ' – ALARM' : '') : 'Fahrer herausziehen … ' + r.dauer_s + ' s') : (r.grund === 'nichts' ? '' : 'geht nicht: ' + r.grund);
  });
  W.ereignisse.hoere(e => {
    if (e.art === 'auto_geklaut') meldung = 'Geklaut (' + (e.daten.herkunft === 'park' ? 'geparkt' : 'aus dem Verkehr') + ') – du fährst ' + e.daten.wagen;
    else if (e.art === 'auto_angezeigt') meldung = 'Der Besitzer hat ' + e.daten.wagen + ' als gestohlen angezeigt – Sachfahndung';
    else if (e.art === 'auto_erkannt') meldung = 'Streife ' + e.daten.einheit + ' hat den gesuchten Wagen erkannt – Fahndung';
  }, ['auto_geklaut', 'auto_angezeigt', 'auto_erkannt']);
  // Kästchen über dem Wagen, solange aufgebrochen oder herausgezogen wird
  const vorher = window.__k3zeichne;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    const G = AK.vorgang; if (!G) return; let x, y; if (G.art === 'park') { x = G.p.x; y = G.p.y; } else if (V.autos.includes(G.a)) { const q = V.koerper(G.a); x = q.x; y = q.y; } else return;
    const an = Math.floor(performance.now() / 250) % 2 === 0, alarm = G.taten.length > 1;
    kasten(x, bodenY(x, y) + 2.2, y, 0, 0.3, 0.3, 0.3, alarm ? (an ? [0.95, 0.1, 0.1] : [1, 0.85, 0.8]) : [0.95, 0.85, 0.15]);
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:120px;display:none;max-width:340px;font-size:12px'; zl.id = 'akzettel'; document.body.appendChild(zl);
  function zeige() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const G = AK.vorgang; let h = '<b>Autos klauen (Probe)</b> <small>(F zu Fuß an einem geparkten oder stehenden Auto, bis 1,5 m)</small><br>';
    if (G) h += '<small>' + (G.art === 'park' ? 'Aufbrechen' : 'Fahrer herausziehen') + ': noch ' + Math.max(0, (G.bis - AK.runde) / 30).toFixed(1) + ' s' + (G.taten.length > 1 ? ' – Alarm' : '') + ' (bis 2,5 m am Wagen bleiben)</small><br>';
    for (const w of AK.wagen) h += '<small>' + w.id + ' ' + (w.herkunft === 'park' ? 'geparkt' : 'Verkehr') + (w.merkmal ? ' · ' + w.merkmal : '') + ' · ' + (w.gesucht ? 'GESUCHT' : w.anzeige_t !== null ? 'Anzeige in ' + Math.max(0, Math.round((w.anzeige_t - W.uhr.t) / 60)) + ' Spielmin' : 'nicht gesucht') + (spielerAuto() === w ? ' · du fährst' : '') + '</small><br>';
    h += '<small>geklaut ' + AK.z.geklaut + ', abgebrochen ' + AK.z.abgebrochen + ', Alarme ' + AK.z.alarme + ', Anzeigen ' + AK.z.anzeigen + ', erkannt ' + AK.z.erkannt + (P ? ' · Fahndung Stufe ' + P.fahndung.stufe : '') + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeige, 300);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Autos klauen (Probe)</b>';
    const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeige(); }; box.appendChild(b); };
    // Abkürzung: die Besitzer aller geklauten Wagen zeigen jetzt an (sonst 30–240 Spielminuten)
    knopf('Anzeige jetzt (alle geklauten)', () => { let n = 0; for (const w of AK.wagen) if (w.anzeige_t !== null || !w.gesucht) { w.anzeige_t = W.uhr.t; n++; } meldung = n + ' Wagen werden jetzt angezeigt'; });
    // Streife 25 m neben dich (steht dort): erkennt dich im gesuchten Wagen
    if (P) knopf('Streife 25 m neben dich (steht)', () => { const s = W.spieler, u = P.einheiten.find(e => e.art === 'streife') || P.einheiten[0]; let q = null;
      for (let w = 0; w < 6.3 && !q; w += 0.4) { const c = P.punkt_bei(s.x + Math.cos(w) * 25, s.y + Math.sin(w) * 25), d = Math.hypot(c.x - s.x, c.y - s.y); if (d > 12 && d < 35 && P.frei(c.x, c.y, s.x, s.y)) q = c; }
      if (u && q) { P.stelle(u, q.r, q.d, { halt: true }); meldung = u.id + ' steht ' + Math.round(Math.hypot(q.x - s.x, q.y - s.y)) + ' m neben dir'; } else meldung = 'keine Stelle mit freier Sicht gefunden'; });
    knopf('Zettel Autos klauen an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  window.__autoklau = () => ({ AK, W, V, meldung: () => meldung, REGELN });
})();
