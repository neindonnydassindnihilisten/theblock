// THE BLOCK – Basis-Schicht in der Spieldatei: das Kesselhaus als Anfang und Unterschlupf (Strang M, Paket K1b; Auftrag 2026-12-09-1819-k1b; Bauzettel docs/plan/bauzettel-basis-mh.md Abschnitt 7).
// Nur mit MH_M=1 (welt3.py, Block „MH-M K1b“), direkt nach der Aktionsschicht und vor der Menü-Schicht. Hängt den Kern src/k3/basis.js an dieselbe Welt T wie die Aktionsschicht
// (als letztes System, wie gesamt_c.js in Node – Gleichlauf F58), gibt ihm die Höhe der Figur aus dem Motor, zeigt die Ladebilder des Anfangs (Blatt, Platzhalter des Kerns),
// setzt das Ziel „Kesselhaus“, zeigt den Hinweis des geführten Einstiegs und bringt die Sprungpunkte „Test: Kesselhaus – …“ mit dem, was man zum Ansehen braucht.
// Keine eigene Regel: was geht, sagt der Kern. Texte nur als [Platzhalter] (namen-stellen.json). ?basisGegenprobe=<art> verfälscht absichtlich (nur test/k3-basis-welt.cjs).
(function () {
  'use strict';
  if (window.__basis) return;
  const a = window.__aktionen && window.__aktionen(), T = a && a.T;
  const hat = T && window.K3 && window.K3.Basis3 && typeof D !== 'undefined' && D.innen && (D.innen.raeume || []).some(r => r.id === 'kesselhaus');
  if (!hat) { window.__basis = () => null; return; }
  const Q_ = new URLSearchParams(location.search), GEGEN = Q_.get('basisGegenprobe') || '';
  const W = T.W, Ba = new window.K3.Basis3.Basis({ T, daten: D });
  T.Ba = Ba; W.melde_an('basis', 'folgen', Ba); Ba.verbinde(W);
  // der Spielstand der Probe A11 hat seine eigene Teile-Tabelle: die Kesselhaus-Freigabe beim Speichern (spielstand.js MH-M K1) fragt dort nach T.Ba
  if (T.Sp && T.Sp.T && T.Sp.T !== T && !T.Sp.T.Ba) T.Sp.T.Ba = Ba;
  const melde = (t, s) => { if (window.__anzeige) window.__anzeige.melde(t, s || 4); };
  const tn = c => (window.__tname ? window.__tname(c) : c);
  const SP = () => window.__spiel && window.__spiel();

  // ---------- Höhe der Figur aus dem Motor (Standhöhe + Sprunghöhe), vor und nach jedem Motorschritt ----------
  const hoehe = () => {
    const sp = window.__sp; if (!sp || GEGEN === 'hoehe') return;
    let st; try { st = typeof steht !== 'undefined' ? steht : undefined; } catch (e) { st = undefined; }   // eslint-disable-line no-undef
    if (st === undefined) { try { st = typeof bodenY === 'function' ? bodenY(sp.x, sp.z) : undefined; } catch (e) { st = undefined; } }   // eslint-disable-line no-undef
    if (typeof st === 'number' && isFinite(st)) W.spieler.h = st + (sp.y || 0);
  };
  if (typeof window.schritt === 'function') {
    const motor = window.schritt;
    window.schritt = function (dt) { hoehe(); const r = motor(dt); hoehe(); return r; };
    window.schritt.innen = motor;
  }

  // ---------- Blatt der Ladebilder (W-K1b-2) ----------
  const HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  const css = document.createElement('style');
  css.textContent = `#basisBlatt{position:fixed;inset:0;z-index:990;background:rgba(18,15,11,.82);display:none;font-family:${HAND};color:#2a2520}
#basisBlatt .b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(.5deg);width:min(520px,86vw);padding:34px 38px;background:#efe6d2;border:1px solid #c8b99a;box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:22px;line-height:1.35}
#basisBlatt .k{margin-top:18px;font-size:14px;color:#6b5f50}
#basisHinweis{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:40;display:none;padding:5px 14px;background:rgba(239,230,210,.92);border:1px solid #c8b99a;font:14px ${HAND};color:#2a2520;pointer-events:none}`;
  document.head.appendChild(css);
  const blatt = document.createElement('div'); blatt.id = 'basisBlatt'; blatt.innerHTML = '<div class="b"><div class="t"></div><div class="k"></div></div>'; document.body.appendChild(blatt);
  const zeile = document.createElement('div'); zeile.id = 'basisHinweis'; document.body.appendChild(zeile);
  let offen = false;
  const zeigeBlatt = () => {
    const t = Ba.text(); offen = true; window.__pause = true;
    blatt.querySelector('.t').textContent = t || ''; blatt.querySelector('.k').textContent = '[' + tn('Enter') + '] / [Leertaste] / Klick: weiter';
    blatt.style.display = 'block';
  };
  const schliesseBlatt = () => { offen = false; blatt.style.display = 'none'; const m = window.__menueSchicht; if (!(m && m.offen())) window.__pause = false; };
  function weiter() {
    const r = Ba.weiter(); if (!r.ok) { schliesseBlatt(); return; }
    if (Ba.anfang === 'unterwegs') {
      // der Kern hat W.spieler an den Bahnhofsvorplatz gestellt; die Figur des Motors folgt
      const sp = window.__sp; if (sp) { sp.x = W.spieler.x; sp.z = W.spieler.y; sp.y = 0; sp.vy = 0; try { steht = undefined; } catch (e) { /* Motor ohne steht */ } }   // eslint-disable-line no-undef
      schliesseBlatt(); melde(Ba.text(), 6); return;
    }
    zeigeBlatt();
  }
  function neuesSpiel() { Ba.neues_spiel(); zeigeBlatt(); }
  // vom Hauptmenü („Neues Spiel“, auch nach #menue-neu); unter Automatisierung nur mit ?anfang=1 (W-K1b-1: die alten Welttests drücken Enter im Hauptmenü)
  window.__basisNeu = () => { if (navigator.webdriver && !Q_.has('anfang')) return false; neuesSpiel(); return true; };
  addEventListener('keydown', e => {
    if (!offen) return;
    const m = window.__menueSchicht; if (m && m.offen()) return;
    if (e.code === 'Escape') return;                                      // Esc: Pause wie sonst (W-K1b-2: überspringt nicht)
    e.stopImmediatePropagation(); e.preventDefault();
    if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter')) weiter();
  }, true);
  blatt.addEventListener('mousedown', e => { e.stopPropagation(); e.preventDefault(); weiter(); });

  // ---------- Ziel und Hinweis (alle 250 ms; liest nur Felder des Kerns) ----------
  let meinZiel = null, erledigt0 = Ba.einstieg_erledigt().length, hw0 = null;
  const takt = () => {
    if (offen) { const m = window.__menueSchicht; if (!(m && m.offen())) window.__pause = true; }
    const S = SP();
    if (S && S.zielSetzen && GEGEN !== 'ziel') {
      const z = Ba.ziel(), jetzt = S.aktuellesZiel ? S.aktuellesZiel() : null;
      if (z) { if (!meinZiel) meinZiel = { name: z.text, x: z.x, y: z.y, art: 'basis' }; if (!jetzt) S.zielSetzen(meinZiel); }
      else if (meinZiel) { if (jetzt === meinZiel) S.zielSetzen(null); meinZiel = null; }
    }
    const er = Ba.einstieg_erledigt(); if (er.length > erledigt0) { for (const x of er.slice(erledigt0)) melde('[Erledigt: ' + x + ']', 4); } erledigt0 = er.length;
    const h = Ba.hinweis(), t = h ? h.text : '';
    if (t !== hw0) { hw0 = t; zeile.textContent = t; } zeile.style.display = t && !offen ? 'block' : 'none';
  };
  setInterval(takt, 250);

  // ---------- Sprungpunkte „Test: Kesselhaus – …“ (Werkzeug-Regel: bringen mit, was man zum Ansehen braucht) ----------
  if (typeof window.sprung === 'function') {
    const alt = window.sprung;
    window.sprung = function (i) {
      alt(i); const o = D.orte[i]; if (!o || !/^Test: Kesselhaus – /.test(o.n)) return;
      if (o.n === 'Test: Kesselhaus – Lager (Waffe und Ware)') {
        if (T.Sw && !T.Sw.besitzt('pistole') && !Ba.lager().waffen.includes('pistole')) T.Sw.gib('pistole', 2);
        const s = T.Wa && Object.keys(T.Wa.R.sorten)[0]; if (s && T.Wa.in_tasche() + 5 <= T.Wa.R.tasche_max) T.Wa.tasche[s] += 5;
        melde('[Test] Pistole und 5 Stück Ware dabei – ' + tn('KeyL') + ': ins Lager', 6);
      } else if (o.n === 'Test: Kesselhaus – Kleiderschrank') {
        const Q = T.Q; if (Q && Ba.kleider().length < 2) { const alt_k = Q.kleidung; Q.kleidung = 'k' + (++Q.n_kl); Ba.kleider(); Q.kleidung = alt_k; }
        melde('[Test] zweite Kleidung im Schrank – ' + tn('KeyL') + ': Kleidung wechseln', 6);
      } else if (o.n === 'Test: Kesselhaus – Bett (Schlafen, Speichern)') melde('[Test] am Bett – ' + tn('KeyL') + ': Schlafen oder Speichern', 6);
      else if (o.n === 'Test: Kesselhaus – Neues Spiel (Anfang)') neuesSpiel();
    };
  }
  window.__basis = () => Ba;
  window.__basisSchicht = { offen: () => offen, weiter, neuesSpiel };
  if (window.__basisNeuWunsch) { window.__basisNeuWunsch = false; window.__basisNeu(); }
})();
