// THE BLOCK – Probe Inventar und Ausrüstung im Motor (Ausbau-Lauf C 6, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c; Bauzettel docs/plan/bauzettel-inventar-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach den Proben Leben und Nahkampf und hängt den Kern Inventar mit derselben
// Verknüpfung wie die Prüfung (K3.Inventar3.verknuepfe, F58) an Geld, Wirtschaft, NPC I, Polizei II und Leben der Seite. Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text,
// Knöpfe im Entwickler-Menü „Inventar (Probe)“. Der Motor bleibt unverändert: die Probe legt sich um seinen Rechenschritt (window.schritt) und bremst die Figur zu Fuß auf
// tempo_faktor() des Kerns (wie die Probe Leben). Eigene Wohnungen kommen erst mit Spur A (Haken wohnungen): hier leer.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), lb = window.__leben && window.__leben(), nk = window.__nahkampf && window.__nahkampf();
  if (!k || !k.W || !lb || !lb.L || !nk || !window.K3 || !window.K3.Inventar3 || !D.k3iv) { window.__inventar = () => null; return; }
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const wi = teil('wirtschaft');
  const W = k.W, G = lb.G, Q = lb.Q, L = lb.L, N = nk.N;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  // Lauf 10 (F58): wie die Prüfung auch Polizei I (Merkmale mit „vermummt“) und Schusswaffen (Gewichtsgrenze beim Kauf) übergeben – vorher fehlten sie in der Probe
  const po = teil('polizei'), sc = teil('schuss');
  const I = window.K3.Inventar3.verknuepfe({ W, G, Wi: wi && wi.w, N, Q, L, P: po && po.P, S: sc && sc.S, daten: D.k3iv, im_auto: imWagen });
  let meldung = '', verdacht = 0;
  const NAME = { brecheisen: 'Brecheisen', bolzenschneider: 'Bolzenschneider', bohrmaschine: 'Bohrmaschine', sturmhaube: 'Sturmhaube', handschuhe: 'Handschuhe', seil: 'Seil', tasche: 'Tasche', beute: '[Beute]' };
  const GRUND = { unbekannt: 'unbekanntes Ding', kein_laden: 'kein Laden mit diesem Ding bis ' + I.R.laden_m + ' m (ohne Wand)', zu: 'der Laden hat zu', kein_geld: 'zu wenig Bargeld', kein_platz: 'kein Platz mehr', zu_schwer: 'zu schwer (höchstens ' + I.R.max_kg + ' kg)',
    hat_schon: 'hast du schon', im_auto: 'nur zu Fuß', krankenhaus: 'du liegst im Krankenhaus', gewahrsam: 'du sitzt in Gewahrsam', drin: 'du bist drinnen', fahrgast: 'du bist Fahrgast', liegt: 'du liegst',
    keine_ablage: 'kein Versteck bis ' + I.R.ablage_m + ' m', hat_nicht: 'trägst du nicht', nicht_da: 'liegt hier nicht', voll: 'Versteck voll (' + I.R.ablage_max + ')', keine_sturmhaube: 'keine Sturmhaube dabei', braucht_tasche: 'große Beute (ab 5 000 DM) nur mit Tasche', nicht_kaufbar: 'nur beim Spezialhändler über Kontakte (ruht mit den Heists)', haende_voll: 'Hände voll (ohne Tasche höchstens zwei große Dinge)', nicht_auf: 'nicht auf', buchung: 'Buchung abgelehnt', betrag: 'kein gültiger Betrag' };
  const dm = p => (p / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const antwort = (r, gut) => { meldung = r && r.ok ? gut(r) : 'geht nicht: ' + (r ? (GRUND[r.grund] || r.grund) : '?'); };
  W.ereignisse.hoere(e => { if (e.art === 'verdaechtig' || e.art === 'vermummt') { verdacht++; meldung = (e.art === 'vermummt' ? 'vermummt' : 'verdächtig') + ' gesehen (' + e.daten.was.map(d => NAME[d] || d).join(', ') + ') – Leute bis 20 m können es melden' + ', Polizei: nur bei laufender Fahndung (Fassung 4: auch die Sturmhaube allein bringt keine Fahndung; die Beschreibung behält deine Kleidung)'; }
    if (e.art === 'festnahme' && e.daten.eingezogen && e.daten.eingezogen.ausruestung) { const A = e.daten.eingezogen.ausruestung; meldung = 'Festnahme: eingezogen ' + (A.getragen.map(x => NAME[x.d] || x.d).join(', ') || 'nichts') + (A.tasche ? ', Tasche' : ''); } }, ['verdaechtig', 'vermummt', 'festnahme']);
  // um den Rechenschritt des Motors gelegt: Figur zu Fuß nach Gewicht bremsen (der Motor selbst bleibt unverändert)
  if (typeof window.schritt === 'function') {
    const motor = window.schritt;
    window.schritt = function (dt) {
      const s = window.__sp, x0 = s.x, z0 = s.z, auto0 = imWagen();
      motor(dt);
      const f = I.tempo_faktor();
      if (f < 1 && !auto0 && !imWagen() && !(typeof kam !== 'undefined' && kam.modus === 3)) { s.x = x0 + (s.x - x0) * f; s.z = z0 + (s.z - z0) * f; }
    };
  }
  // zum Laden / zum Versteck: Figur vor die Tür stellen (Sprung wie die Sprungpunkte)
  const stelle = (x, y) => { const s = window.__sp; if (!s) return; s.x = x; s.z = y; W.spieler.x = x; W.spieler.y = y; };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:560px;display:none;max-width:340px;font-size:12px;z-index:4'; zl.id = 'ivzettel'; document.body.appendChild(zl);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Inventar (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    const B = D.k3iv.laeden.find(l => l.art === 'baumarkt'), H = D.k3iv.laeden.find(l => l.art === 'pfandhaus'), S = (Q && Q.D && Q.D.unterschlupfe || [])[0];
    if (B) knopf('zum Baumarkt-Eingang', () => { stelle(B.x, B.y); meldung = 'vor dem Baumarkt ' + B.id + ' (werktags 7–18 Uhr, samstags 7–13 Uhr)'; });
    if (H) knopf('zum Hehler (Pfandhaus)', () => { stelle(H.x, H.y); meldung = 'vor dem Pfandhaus ' + H.id + ' (60 % des Ladenpreises, schwarz)'; });
    if (S) knopf('zum Versteck ' + S.id, () => { stelle(S.x, S.y); meldung = 'vor dem Versteck ' + S.id; });
    for (const d of Object.keys(I.DI)) knopf(NAME[d] + ' kaufen (' + I.DI[d].dm + ' DM)', () => antwort(I.kaufe(d), r => NAME[d] + ' gekauft für ' + dm(r.betrag_pf) + ' bei ' + r.laden));
    knopf('Sturmhaube auf', () => antwort(I.setze_auf(), () => 'Sturmhaube auf – jetzt bist du verdächtig'));
    knopf('Sturmhaube ab', () => antwort(I.setze_ab(), () => 'Sturmhaube ab'));
    knopf('Platzhalter-Beute 10 kg (6 000 DM) einpacken', () => antwort(I.packe_beute('platzhalter', 10, 600000), () => '[Beute] 10 kg eingepackt – du gehst langsamer'));   // ab 5 000 DM: nur mit Tasche (Fassung 3)
    knopf('alles hier ablegen', () => { let n = 0; for (const x of I.getragen.slice()) if (I.lege_ab(x.d).ok) n++; const r = n ? { ok: true } : I.lege_ab((I.getragen[0] || { d: 'beute' }).d); antwort(r, () => n + ' Stück abgelegt'); });
    knopf('alles hier holen', () => { const A = I.ablage_hier(); if (!A) { antwort({ ok: false, grund: 'keine_ablage' }); return; } let n = 0; for (const x of I.lager(A.id)) if (I.hole(x.d).ok) n++; meldung = n + ' Stück geholt'; });
    knopf('Entwickler: 500 DM bar dazu', () => { G.schoepfe('sp:bar', 50000, 's', 'entwickler'); meldung = '500 DM dazu'; });
    knopf('Zettel Inventar an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const S = I.sichtbar(), A = I.ablage_hier(); let h = '<b>Inventar (Probe)</b> <small>(Platzhalter)</small><br>';
    h += 'Plätze ' + I.belegt() + ' von ' + I.plaetze() + (I.tasche ? ' (mit Tasche)' : '') + ' · Gewicht ' + I.gewicht().toFixed(1).replace('.', ',') + ' von ' + I.R.max_kg + ' kg · Tempo ' + Math.round(I.tempo_faktor() * 100) + ' %<br>';
    h += 'Dabei: ' + (I.getragen.map(x => NAME[x.d] + (x.d === 'beute' ? ' ' + x.kg + ' kg' : '')).join(', ') || 'nichts') + (I.waffen().length ? ' · Waffen: ' + I.waffen().join(', ') : '') + '<br>';
    h += 'Sichtbar: ' + (S.length ? '<b>' + S.map(d => NAME[d]).join(', ') + '</b> (verdächtig, bisher ' + verdacht + '-mal gemeldet)' : 'nichts') + '<br>';
    if (A) h += 'Versteck ' + A.id + ': ' + (I.lager(A.id).map(x => NAME[x.d]).join(', ') || 'leer') + '<br>';
    h += 'Bargeld ' + dm((G.stand('sp:bar').s + G.stand('sp:bar').w)) + '<br>';
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__inventarZeichne = zeichne;
  window.__inventar = () => ({ I, W, G, Q, L, meldung: () => meldung, stelle });
})();
