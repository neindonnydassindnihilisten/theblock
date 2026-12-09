// THE BLOCK – Beutel (Inventar in vier Reitern) und Hörer der Telefonzelle in der Spieldatei (Strang M, Paket U3b; Auftrag 2026-12-09-1418-u3b; Bauzettel docs/plan/bauzettel-beutel-mh.md).
// Nur mit SPIEL=1 und MH_M=1 (welt3.py, Block „MH-M U3b“), nach der Anzeige. Zeichnet, was der Kern src/k3/beutel.js sagt – keine eigene Regel:
//  – Taste Tab (Grundbelegung „Beutel öffnen“, umbelegbar) öffnet und schließt den Beutel; Reiter Waffen, Währung, Sammlung, Stand; Klick (oder Enter) rüstet aus –
//    ausgeführt über die Aktionsschicht (dieselbe Handlung wie im Menü L). Tasten und Maus gehören bei offenem Beutel nur ihm (Haken im ersten Skript menue_frueh.js).
//  – Hörer: Angebot nach dem Abnehmen, laufender Auftrag mit Restzeit; Ziel des Auftrags über das Ziel der Spielschicht (Karte und Minikarte); Meldungen über die Anzeige (U2).
// Aussehen: Platzhalter im Look der Spielschicht (Papier, Bleistift), keine Bilder; Namen der Dinge als [Kennung].
// ?beutelGegenprobe=<art> verfälscht absichtlich (nur für test/k3-beutel-welt.cjs).
(function () {
  'use strict';
  if (window.__beutel) return;
  const k = window.__k3 && window.__k3(), AKf = window.__aktionen, AK = AKf && AKf();
  if (!k || !k.W || !AK || !window.K3 || !window.K3.Beutel3) { window.__beutel = null; return; }
  const GEGEN = new URLSearchParams(location.search).get('beutelGegenprobe') || '';
  const B3 = window.K3.Beutel3, U = new B3.Beutel(), T = AK.T;
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const tn = c => (window.__tname ? window.__tname(c) : c.replace(/^Key|^Digit/, ''));
  const mm = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const melde = (t, s) => { const A = window.__anzeige; if (A && A.melde) A.melde(t, s); else { const S = window.__spiel && window.__spiel(); if (S && S.melde) S.melde(t, s || 3); } };
  const SP = () => window.__spiel && window.__spiel();

  // ---------- Aussehen ----------
  const HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  const css = document.createElement('style');
  css.textContent = `#beutel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-.4deg);width:520px;max-height:72vh;z-index:40;display:none;background:#f4efe3;border:2.5px solid #3a332b;border-radius:6px;box-shadow:4px 5px 0 rgba(43,38,32,.35);font:15px ${HAND};color:#2b2620;padding:0 0 8px}
#beutel .kopf{display:flex;border-bottom:2px solid #3a332b}#beutel .reiter{flex:1;text-align:center;padding:7px 4px;cursor:pointer;border-right:1.5px solid #3a332b;background:#e3dac6}#beutel .reiter:last-child{border-right:0}
#beutel .reiter.an{background:#f4efe3;font-weight:700}#beutel .liste{padding:8px 14px;max-height:52vh;overflow:auto}
#beutel .z{display:flex;justify-content:space-between;gap:10px;padding:4px 8px;border-radius:3px}#beutel .z.wahl{background:#f6e7a1}#beutel .z.klickbar{cursor:pointer}#beutel .z .r{color:#5a5248}
#beutel .z.hand b::after{content:" ✋"}#beutel .leer{color:#5a5248;padding:4px 8px}#beutel .fuss{font-size:12px;color:#5a5248;padding:2px 14px}
#hoerer{position:fixed;left:12px;top:44px;width:300px;z-index:31;display:none;background:#f6e7a1;border:2px solid #3a332b;border-radius:4px;padding:6px 10px;font:14px ${HAND};color:#2b2620;transform:rotate(-.6deg);box-shadow:2px 3px 0 rgba(43,38,32,.3)}
#hoerer .k{font-size:12px;color:#5a5248}`;
  document.head.appendChild(css);
  const BE = document.createElement('div'); BE.id = 'beutel'; document.body.appendChild(BE);
  const HO = document.createElement('div'); HO.id = 'hoerer'; document.body.appendChild(HO);
  const RT = { waffen: 'Waffen', waehrung: 'Währung', sammlung: 'Sammlung', stand: 'Stand' };

  // ---------- Beutel zeichnen ----------
  let bild = null;
  const lies = () => { bild = B3.lies(T); if (GEGEN === 'hand') { const h = merk; for (const w of bild.waffen) { w.hand = w.w === h; w.klick = w.hand ? null : { h: 'waffe_waehlen', arg: w.w }; } } return bild; };
  let merk = 'faust';   // nur Gegenprobe „hand“: eigene Merkliste statt Kern
  const zeile = (i, links, rechts, o = {}) => '<div class="z' + (o.wahl ? ' wahl' : '') + (o.klick ? ' klickbar' : '') + (o.hand ? ' hand' : '') + '" data-i="' + i + '"' + (o.w ? ' data-w="' + esc(o.w) + '"' : '') + '><span>' + links + '</span><span class="r">' + rechts + '</span></div>';
  let beH = '', hoH = null;
  function zeichne() {
    const z = U.zustand();
    BE.style.display = z.offen ? 'block' : 'none'; BE.dataset.offen = z.offen ? '1' : ''; BE.dataset.reiter = z.reiter;
    if (!z.offen) { beH = ''; return; }
    const b = lies(); let h = '<div class="kopf">' + B3.REITER.map(r => '<div class="reiter' + (r === z.reiter ? ' an' : '') + '" data-reiter="' + r + '">' + RT[r] + '</div>').join('') + '</div><div class="liste">';
    if (z.reiter === 'waffen') b.waffen.forEach((w, i) => { h += zeile(i, '<b>' + (w.w === 'faust' ? 'Fäuste' : '[' + esc(w.w) + ']') + '</b>', w.art === 'schuss' ? w.mag + ' / ' + w.vorrat : w.art === 'wurf' ? w.stueck + ' Stück' : w.hand ? 'in der Hand' : '', { wahl: i === z.wahl, klick: !!w.klick, hand: w.hand, w: w.w }); });
    else if (z.reiter === 'waehrung') { const q = b.waehrung; h += q ? zeile(0, '<b>Bargeld</b>', esc(dm(q.bar_pf))) + (q.w ? zeile(1, 'davon schwarz', esc(dm(q.w))) : '') : '<div class="leer">–</div>'; }
    else if (z.reiter === 'sammlung') {
      if (!b.sammlung.length) h += '<div class="leer">nichts dabei</div>';
      b.sammlung.forEach((x, i) => {
        const L = x.art === 'ware' ? '[Ware ' + esc(x.sorte) + ']' : x.art === 'fund' ? '[' + esc(x.fund) + (x.nr ? ' ' + x.nr : '') + ']' : x.art === 'pfand' ? 'Pfandflaschen' : x.art === 'tontraeger_sammlung' ? 'Tonträger gesammelt' : x.art === 'beute' ? '[Beute]' : '[' + esc(x.d) + ']' + (x.d === 'sturmhaube' ? (x.auf ? ' (auf)' : ' (ab)') : '');
        const Rt = x.art === 'ware' || x.art === 'pfand' ? x.n + ' Stück' : x.art === 'tontraeger_sammlung' ? x.n + ' von ' + x.von : x.art === 'beute' ? x.kg + ' kg · ' + dm(x.wert_pf) : x.art === 'fund' ? dm(x.wert_pf) : x.kg != null ? String(x.kg).replace('.', ',') + ' kg' : '';
        h += zeile(i, L, esc(Rt) + (x.klick ? ' · ' + (x.klick.h === 'sturmhaube_ab' ? 'absetzen' : 'aufsetzen') : ''), { wahl: i === z.wahl, klick: !!x.klick });
      });
    } else { const s = b.stand;
      h += zeile(0, 'Plätze', s.belegt + ' von ' + s.plaetze + (s.tasche ? ' (mit Tasche)' : '')) + zeile(1, 'Gewicht', String(Math.round(s.kg * 10) / 10).replace('.', ',') + ' von ' + s.max_kg + ' kg') + zeile(2, 'Tempo zu Fuß', s.tempo_proz + ' %')
        + zeile(3, 'Leben', s.leben + ' von ' + s.leben_max) + zeile(4, 'Vermummt', s.vermummt ? 'ja' : 'nein') + zeile(5, 'Sichtbar', s.sichtbar.length ? s.sichtbar.map(d => '[' + esc(d) + ']').join(', ') + ' – verdächtig' : 'nichts'); }
    h += '</div><div class="fuss"><b>' + esc(tn('Tab')) + '</b>/Esc zu · ←/→ Reiter · ↑/↓ wählen · Enter oder Klick: ausrüsten · das Spiel läuft weiter</div>';
    if (beH !== h) { beH = h; BE.innerHTML = h; }   // eigene Merkzeile: innerHTML der Seite ist anders geschrieben – sonst neu bei jedem Takt, und ein Klick verliert sein Ziel
  }
  // Klick des Kerns über die Aktionsschicht ausführen (eine Wahrheit; Meldung macht die Aktionsschicht)
  function fuehre(r) {
    if (!r || r.aktion !== 'klick') return null;
    if (GEGEN === 'hand') { if (r.klick.h === 'waffe_waehlen') merk = r.klick.arg; return null; }
    const e = AK.tue(r.klick.h, r.klick.arg === undefined ? null : { t: '[' + r.klick.arg + ']', arg: r.klick.arg }, null);
    return e;
  }

  // ---------- Eingabe (vom Haken im ersten Skript gerufen: Tasten und Maus kommen hier zuerst an) ----------
  const darfAuf = () => {
    if (window.__pause) return false;
    const M = document.getElementById('spielMenue'); if (M && M.style.display === 'block') return false;
    const Ui = window.__spielUI && window.__spielUI(); if (Ui && Ui.karteOffen && Ui.karteOffen()) return false;
    if (document.body.classList.contains('sp-drinnen')) return false;
    return true;
  };
  function taste(e) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return false;
    const offen = U.zustand().offen;
    if (!offen) {
      if (e.type !== 'keydown' || e.code !== 'Tab' || e.repeat || !darfAuf()) return false;
      if (window.__taste) for (const c in window.__taste) window.__taste[c] = 0;   // keine gedrückte Taste hängt im Motor (wie der Stadtplan)
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();   // Zeiger frei, sonst trifft jeder Klick die Leinwand (zweiter Prüfer, Befund 5; wie menue_schicht.js)
      lies(); U.taste('Tab', bild); zeichne(); return true;
    }
    if (GEGEN === 'esc' && e.code === 'Escape') return false;
    if (e.type === 'keydown') { lies(); const r = U.taste(e.code, bild); fuehre(r); zeichne(); }
    return true;   // offen: jede Taste gehört dem Beutel
  }
  function maus(e) {
    if (!U.zustand().offen || GEGEN === 'maus') return false;
    if (e.type === 'click') {
      const t = e.target && e.target.closest ? e.target : null, rt = t && t.closest('#beutel .reiter[data-reiter]'), zl = t && t.closest('#beutel .z');
      lies();
      if (rt) U.klick(rt.dataset.reiter, null, bild);
      else if (zl) fuehre(U.klick(U.zustand().reiter, +zl.dataset.i, bild));
      zeichne();
    }
    return true;
  }
  window.__beutel = { offen: () => U.zustand().offen, taste, maus, U, bild: () => bild, zeichne, zu: () => { if (U.zustand().offen) { U.taste('Escape', bild || lies()); zeichne(); } } };

  // ---------- Hörer und Ziel ----------
  let meinZiel = null, zl0 = T.Tf && T.Tf.zuletzt ? T.Tf.zuletzt.nr : 0; const gehoert = new Set();   // Zelle@Fenster, einmal je Zelle und Zeitfenster (W-U3b-5; Befund 4)
  const ART = { kurier: 'Kurier', fahrdienst: 'Fahrdienst' }, SCHRITT = { abholen: 'abholen', bringen: 'bringen', fahren: 'Fahrgast fahren' };
  function hoerer() {
    const h = B3.hoerer(T); if (!h) { HO.style.display = 'none'; return; }
    HO.dataset.zustand = h.zustand;
    // Ergebnis des letzten Auftrags einmal melden
    if (h.zuletzt && h.zuletzt.nr !== zl0) { zl0 = h.zuletzt.nr; melde(h.zuletzt.ok ? '[Auftrag erledigt] +' + dm(h.zuletzt.lohn_pf) : '[Auftrag gescheitert: ' + h.zuletzt.grund + ']', 5); }
    // klingelt in Hörweite: einmal je Zelle und Zeitfenster
    if (h.zustand === 'klingelt') { const kz = h.zelle + '@' + h.fenster; if (!gehoert.has(kz)) { gehoert.add(kz); melde('[Ein Telefon klingelt] (' + Math.round(h.d) + ' m)', 4); } }
    let t = '';
    if (h.zustand === 'angebot') t = '<b>[Hörer]</b> ' + ART[h.art] + (h.stufe ? ' (Stufe ' + h.stufe + ')' : '') + ': [Auftraggeber] – ' + (h.art === 'kurier' ? 'Paket abholen und bringen' : 'Fahrgast abholen und fahren') + '<br>Lohn ' + esc(dm(h.lohn_pf)) + ' · Zeit nach dem Abholen ' + mm(h.frist_s)
      + '<div class="k"><b>' + esc(tn('KeyE')) + '</b>/<b>' + esc(tn('KeyL')) + '</b>: Auftrag annehmen · weggehen: auflegen</div>';
    else if (h.zustand === 'auftrag') t = '<b>Auftrag ' + ART[h.art] + '</b>: ' + SCHRITT[h.phase] + ' – noch <span class="rest">' + mm(h.rest_s) + '</span><br><span class="k">Ziel auf Karte und Minikarte · Lohn ' + esc(dm(h.lohn_pf)) + '</span>'
      + (h.kontrolle ? '<br><b>[Am Ziel steht eine Kontrolle]</b>' : '');
    if (hoH !== t) { hoH = t; HO.innerHTML = t; } HO.style.display = t && !document.body.classList.contains('sp-drinnen') ? 'block' : 'none';
    // Ziel des Auftrags (W-U3b-7): nur setzen, wenn kein fremdes Ziel steht; nur das eigene löschen
    const S = SP(); if (!S || !S.zielSetzen || GEGEN === 'ziel') return;
    const z = B3.ziel(T), jetzt = S.aktuellesZiel ? S.aktuellesZiel() : null;
    // steht kein Ziel (auch nachdem der Spieler sein eigenes gelöscht hat) oder das eigene, aber veraltete: das Ziel des Auftrags setzen (Befund 8)
    if (z) { const neu = !meinZiel || meinZiel.nr !== z.nr || meinZiel.wo !== z.wo; if (!jetzt || (jetzt === meinZiel && neu)) { if (neu) meinZiel = { name: z.name, x: z.x, y: z.y, nr: z.nr, wo: z.wo, art: 'auftrag' }; S.zielSetzen(meinZiel); } }
    else if (meinZiel) { if (jetzt === meinZiel) S.zielSetzen(null); meinZiel = null; }
  }
  // Lage geändert, während der Beutel offen ist (Pause, Stadtplan, Menü L, drinnen, Gewahrsam, Krankenhaus): Beutel zu (Befund 7)
  const gesperrt = () => { const g = T.L && T.L.gesperrt ? T.L.gesperrt() : null; return g === 'gewahrsam' || g === 'krankenhaus' || g === 'drin'; };
  setInterval(() => { if (U.zustand().offen && (!darfAuf() || gesperrt())) U.taste('Escape', bild || lies()); zeichne(); hoerer(); }, 250);

  // ---------- Sprungpunkte „Test: Beutel – …“ und „Test: Telefon – …“: bringen mit, was man zum Ansehen braucht (Werkzeug-Regel, erfahrungen.md 15 [W]) ----------
  if (typeof window.sprung === 'function' && typeof D !== 'undefined') {
    const alt = window.sprung;
    window.sprung = function (i) {
      alt(i); const o = D.orte[i]; if (!o) return;
      if (o.n === 'Test: Beutel – Waffen und Ausrüstung') {
        if (T.Sw && !T.Sw.besitzt('pistole')) T.Sw.gib('pistole', 2); if (T.K && !T.K.besitzt('messer')) T.K.nimm('messer'); if (T.Wf && T.Wf.stueck('flasche') < 3) T.Wf.gib('flasche', 3 - T.Wf.stueck('flasche'));
        if (T.I && !T.I.getragen.some(x => x.d === 'sturmhaube') && !T.I.passt(Math.round(T.I.DI.sturmhaube.kg * 1000), 1, 0)) T.I.getragen.push({ d: 'sturmhaube' });   // nur, wenn der Kern Platz und Gewicht zulässt (Befund 3)
        melde('[Test] Pistole, Messer, 3 Flaschen und Sturmhaube in den Beutel gelegt – ' + tn('Tab') + ' öffnet ihn', 6);
      }
      if (o.n === 'Test: Telefon – klingelnde Zelle' && T.Tf) {
        const L = T.Tf.klingelnde(), s = window.__sp; if (!L.length || !s) { melde('[Test] gerade klingelt keine Zelle (nach einem angenommenen Auftrag erst im nächsten Zeitfenster)', 6); return; }
        let b = L[0], bd = Infinity; for (const z of L) { const d = Math.hypot(z.x - s.x, z.z !== undefined ? z.z - s.z : z.y - s.z); if (d < bd) { bd = d; b = z; } }
        s.x = b.x + 1.5; s.z = b.y; T.W.spieler.x = s.x; T.W.spieler.y = s.z;
        melde('[Test] an der klingelnden Zelle – ' + tn('KeyE') + ' nimmt ab', 6);
      }
    };
  }
  zeichne(); hoerer();
})();
