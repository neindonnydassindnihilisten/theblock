// THE BLOCK – Probe Leben im Motor (Ausbau-Lauf C 2, 27.11.2026, Auftrag 2026-11-27-2107-ausbau-c; Bauzettel docs/plan/bauzettel-leben-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach allen Gamedesign-Proben und hängt den Kern Leben
// mit derselben Verknüpfung wie die Prüfung (K3.Leben3.verknuepfe, F58) an Geld, Wirtschaft (Öffnungszeiten), Polizei I/II, Betriebe, Mitfahren, Straßenbahn und Taxi der Seite.
// Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Leben (Probe)“; das Tod-Wort ist „[Tod]“.
// Der Motor (tools/welt_motor.html) bleibt unverändert: die Probe legt sich um seinen Rechenschritt (window.schritt) und
//  - bremst die Figur zu Fuß auf tempo_faktor() des Kerns (0,75 verletzt; 0 im Liegen und im Krankenhaus),
//  - hält die Figur im Krankenhaus am Krankenhaus-Punkt fest (auch aus dem Auto heraus; die Bildschleife überschreibt sonst den Ort),
//  - lässt die Uhr 2 echte Sekunden nach dem Tod zur Entlassung springen (abschaltbar; wie „Bis morgen sitzen“ bei Polizei II; die 2 s sind eine Annahme der Probe,
//    damit man den Zettel „[Tod]“ lesen kann – Bauzettel Abschnitt 1.8).
// Fallhöhe und Anfahren misst die Probe nicht selbst (das bräuchte den Motor bzw. den Verkehr); dafür gibt es Knöpfe.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3();
  if (!k || !k.W || !window.K3 || !window.K3.Leben3 || !D.k3lb) { window.__leben = () => null; return; }
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const ge = teil('geld'), wi = teil('wirtschaft'), be = teil('betriebe'), pz = teil('polizei'), p2 = teil('polizei2'), mf = teil('mitfahren'), tx = teil('taxi'), sb = teil('strassenbahn');
  const W = k.W, G = ge && ge.g, Q = p2 && p2.Q, LD = D.k3lb;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const L = window.K3.Leben3.verknuepfe({ W, G, P: pz && pz.P, Q, Wi: wi && wi.w, Be: be && be.b, MB: mf && mf.M, MT: sb && sb.M, TX: tx && tx.T, daten: LD, im_auto: imWagen });
  const R = L.R;
  let meldung = '', vor = true, wartet = 0;
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const uhr = t => 'Tag ' + Math.floor(t / 86400) + ', ' + String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const ARTNAME = { sturz: 'Sturz', auto: 'angefahren', schlag: 'Schlag', schuss: 'Schuss', stich: 'Stich', entwickler: 'Entwickler' };
  const GRUND = { betrag: 'kein gültiger Betrag', art: 'unbekannte Art', kein_schaden: 'kein Schaden (unter 1 Punkt)', krankenhaus: 'du liegst im Krankenhaus', gewahrsam: 'du sitzt in Gewahrsam', liegt: 'du liegst noch (nach dem Sturz)', drin: 'du bist drinnen', fahrgast: 'du bist Fahrgast',
    im_auto: 'nur zu Fuß', zu_weit: 'zu weit weg vom Krankenhaus (bis ' + R.laden_m + ' m)', gesund: 'volles Leben', kein_geld: 'kein Geld-Kern', zu_wenig: 'zu wenig Bargeld', buchung: 'Buchung abgelehnt', kein_offener_laden: 'kein offener Laden bis ' + R.laden_m + ' m', satt: 'du bist noch satt' };
  W.ereignisse.hoere(e => { const d = e.daten;
    if (e.art === 'spieler_tot') meldung = '[Tod] (' + (ARTNAME[d.art] || d.art) + ') – Bargeld weg: ' + dm(d.verloren.s + d.verloren.w) + '; ' + d.waffen + ' Waffen und ' + d.ware + ' Ware weg; Krankenhaus bis ' + uhr(d.bis);
    else if (e.art === 'spieler_entlassen') meldung = 'entlassen: volles Leben, du stehst vor dem Krankenhaus';
  }, ['spieler_tot', 'spieler_entlassen']);
  // Figur festhalten: im Krankenhaus am Krankenhaus-Punkt, nicht im Auto
  const halte = () => { const s = window.__sp, K = L.krankenhaus; if (!s || !K) return;
    if (imWagen()) imAuto = null;
    if (Math.hypot(s.x - K.ort.x, s.z - K.ort.y) > 0.01) { s.x = K.ort.x; s.z = K.ort.y; } s.geht = 0; };
  // um den Rechenschritt des Motors gelegt (der Motor selbst bleibt unverändert)
  if (typeof window.schritt === 'function') {
    const motor = window.schritt;
    window.schritt = function (dt) {
      halte();
      const s = window.__sp, x0 = s.x, z0 = s.z, auto0 = imWagen();
      motor(dt);
      const f = L.tempo_faktor();
      if (f < 1 && !auto0 && !imWagen() && !(typeof kam !== 'undefined' && kam.modus === 3)) { s.x = x0 + (s.x - x0) * f; s.z = z0 + (s.z - z0) * f; if (f === 0) s.geht = 0; }
      halte();
      if (L.krankenhaus) { wartet += dt; if (vor && wartet >= 2) W.uhr.t = Math.max(W.uhr.t, L.krankenhaus.bis); } else wartet = 0;
    };
  }
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:300px;display:none;max-width:340px;font-size:12px;z-index:4'; zl.id = 'lbzettel'; document.body.appendChild(zl);
  const antwort = (r, gut) => { meldung = r && r.ok ? gut(r) : 'geht nicht: ' + (r ? (GRUND[r.grund] || r.grund) : '?'); };
  const treffer = (b, art) => antwort(L.schaden(b, art), r => r.tot ? '[Tod]' : (ARTNAME[art] + ': ' + r.schaden + ' Punkte Schaden, Leben ' + r.leben));
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Leben (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); halte(); e.blur(); zeichne(); }; box.appendChild(e); };
    // Beträge der Knöpfe: Faust 8, Schläger 21, Pistole 25 (re3-studie.md 28), Messer 10 (re3-studie.md 27) – die Kampf-Pakete C2/C3 legen ihre eigenen fest
    knopf('Schlag mit der Faust (8)', () => treffer(8, 'schlag'));
    knopf('Schlag mit dem Schläger (21)', () => treffer(21, 'schlag'));
    knopf('Stich mit dem Messer (10)', () => treffer(10, 'stich'));
    knopf('Schuss aus der Pistole (25)', () => treffer(25, 'schuss'));
    const sturz = h => antwort(L.sturz(h), r => r.tot ? '[Tod]' : ('Sturz aus ' + h + ' m: ' + r.schaden + ' Punkte Schaden, Leben ' + r.leben + (L.liegt() ? ' – du liegst ' + String(R.liegen_s).replace('.', ',') + ' s' : '')));
    knopf('Sturz aus 6 m', () => sturz(6));
    knopf('Sturz aus 12 m (bleibt liegen)', () => sturz(12));
    knopf('Sturz aus 45 m (tödlich)', () => sturz(45));
    const anf = kmh => antwort(L.angefahren(kmh / 3.6), r => r.tot ? '[Tod]' : ('angefahren mit ' + kmh + ' km/h: ' + r.schaden + ' Punkte Schaden, Leben ' + r.leben));
    knopf('Angefahren mit 30 km/h', () => anf(30));
    knopf('Angefahren mit 50 km/h', () => anf(50));
    knopf('Angefahren mit 65 km/h (tödlich)', () => anf(65));
    knopf('Behandlung im Krankenhaus (120 DM, bis 8 m)', () => antwort(L.behandeln(), r => 'behandelt: +' + r.um + ' Leben für ' + dm(r.kosten)));
    knopf('Verband kaufen (12 DM, vor einer offenen Apotheke)', () => antwort(L.kaufe_verband(), r => 'Verband angelegt: +' + r.um + ' Leben für ' + dm(r.kosten) + ' (Laden ' + r.laden + ')'));
    knopf('Essen (vor einem offenen Imbiss)', () => antwort(L.iss(), r => 'gegessen: +' + r.um + ' Leben für ' + dm(r.kosten) + ' (Laden ' + r.laden + '), satt bis ' + uhr(r.satt_bis)));
    knopf('200 DM bar dazu (Entwickler)', () => { if (G && G.schoepfe('sp:bar', 20000, 's', 'entwickler')) meldung = '200 DM dazu'; });
    knopf('Krankenhaus: bis zur Entlassung vorspulen', () => { if (!L.krankenhaus) { meldung = 'geht nicht: du liegst nicht im Krankenhaus'; return; } W.uhr.t = Math.max(W.uhr.t, L.krankenhaus.bis); meldung = 'vorgespult bis ' + uhr(W.uhr.t); });
    knopf('Krankenhaus: Zeit von selbst überspringen an/aus', () => { vor = !vor; meldung = 'nach dem Tod springt die Uhr ' + (vor ? 'nach 2 echten Sekunden zur Entlassung' : 'nicht von selbst (6 Spielstunden = 12 echte Minuten warten oder vorspulen)'); });
    knopf('Zettel Leben an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  // Zeile je Ladenart für den Zettel: ob der KERN hier verkaufen würde (naechster: offen laut Wirtschaft, nicht pleite, bis 8 m) – sonst der nächste Laden überhaupt und warum nicht
  const laden = (n, liste) => { const v = L.naechster(liste), s = W.spieler; if (v) return n + ' ' + v.id + ': ' + Math.round(Math.hypot(v.x - s.x, v.y - s.y)) + ' m, verkauft';
    let b = null, bd = Infinity; for (const o of liste) { const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < bd) { bd = d; b = o; } }
    return b ? n + ' ' + b.id + ': ' + Math.round(bd) + ' m, ' + (bd > R.laden_m ? 'zu weit' : 'zu (Öffnungszeit oder Pleite)') : n + ': keiner'; };
  function zeichne() {
    halte();
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const K = L.krankenhaus, g = L.gesperrt(), B = G ? G.stand('sp:bar') : null;
    let h = '<b>Leben (Probe)</b> <small>(Platzhalter)</small><br>Leben ' + L.leben + ' von ' + R.leben_max + ' · Stufe ' + L.stufe() + ' von ' + R.stufen + '<br>';
    h += 'Zustand: ' + (K ? '<b>[Tod]</b> – im Krankenhaus bis ' + uhr(K.bis) : L.liegt() ? '<b>liegt</b> (nach dem Sturz)' : L.verletzt() ? '<b>verletzt</b> – Tempo × ' + String(R.tempo_verletzt).replace('.', ',') : 'unverletzt')
      + (!K && g ? ' · geschützt (' + g + '): kein Schaden, kein Heilen' : '') + (imWagen() ? ' · im Auto: kein Heilen' : '') + '<br>';
    if (B) h += 'Bargeld: ' + dm(B.s + B.w) + (W.uhr.t < L.satt_bis ? ' · satt bis ' + uhr(L.satt_bis) : '') + '<br>';
    const kh = Math.hypot(LD.krankenhaus.x - W.spieler.x, LD.krankenhaus.y - W.spieler.y);
    h += '<small>Krankenhaus: ' + Math.round(kh) + ' m · ' + laden('Apotheke', LD.apotheken) + ' · ' + laden('Imbiss', LD.essen) + ' (alles bis ' + R.laden_m + ' m; ' + uhr(W.uhr.t) + ')</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__lebenZeichne = zeichne;
  window.__leben = () => ({ L, W, G, Q, meldung: () => meldung, vorspulen: v => { if (v !== undefined) vor = !!v; return vor; },
    probe: () => window.K3.Leben3.probelauf(window.K3, window.K3.Geld3, JSON.parse(JSON.stringify(D.k3lb)), JSON.parse(JSON.stringify(D.k3g))) });
})();
