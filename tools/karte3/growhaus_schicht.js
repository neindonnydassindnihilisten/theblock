// THE BLOCK – Growhaus-Schicht in der Spieldatei: anpflanzen im Kesselhaus (Strang M, Paket K2b; Auftrag 2026-12-09-2217-k2b; Bauzettel docs/plan/bauzettel-growhaus-mh.md Abschnitt 7).
// Nur mit MH_M=1 (welt3.py, Block „MH-M K2b“), direkt nach der Basis-Schicht und vor der Menü-Schicht. Hängt den Kern src/k3/growhaus.js an dieselbe Welt T wie die Aktionsschicht
// (als letztes System nach der Basis, wie gesamt_c.js in Node – Gleichlauf F58), zeigt am Lagerplatz eine kleine Tafel mit den Töpfen dieses Platzes (liest nur Felder des Kerns, LM32)
// und bringt die Sprungpunkte „Test: Growhaus – …“ mit dem, was man zum Ansehen braucht. Keine eigene Regel: was geht, sagt der Kern (Handlungen gh_* der Aktionsschicht, Menü L).
// Texte nur als [Platzhalter] (namen-stellen.json). ?growhausGegenprobe=<art> verfälscht absichtlich (nur test/k3-growhaus-welt.cjs).
(function () {
  'use strict';
  if (window.__growhaus) return;
  const a = window.__aktionen && window.__aktionen(), T = a && a.T;
  if (!(T && T.Ba && window.K3 && window.K3.Growhaus3 && typeof D !== 'undefined')) { window.__growhaus = () => null; return; }
  const GEGEN = new URLSearchParams(location.search).get('growhausGegenprobe') || '';
  const W = T.W, Gh = new window.K3.Growhaus3.Growhaus({ T, daten: D });
  T.Gh = Gh;
  if (GEGEN !== 'schritt') W.melde_an(GEGEN === 'letztes' ? 'growhaus_x' : 'growhaus', 'folgen', Gh);
  Gh.verbinde(W);
  const melde = (t, s) => { if (window.__anzeige) window.__anzeige.melde(t, s || 4); };
  const tn = c => (window.__tname ? window.__tname(c) : c);
  const H = 3600;

  // ---------- Tafel am Lagerplatz (alle 250 ms; liest nur Felder des Kerns und Ba.stelle) ----------
  const HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  const css = document.createElement('style');
  css.textContent = `#growhausTafel{position:fixed;right:14px;top:120px;z-index:38;display:none;min-width:220px;padding:8px 12px;background:rgba(239,230,210,.92);border:1px solid #c8b99a;font:14px ${HAND};color:#2a2520;pointer-events:none;transform:rotate(-.4deg)}
#growhausTafel .k{font-size:15px;margin-bottom:4px}#growhausTafel .f{margin-top:5px;font-size:12px;color:#6b5f50}#growhausTafel .reif{color:#3b6b2a}#growhausTafel .trocken{color:#8a4a2a}`;
  document.head.appendChild(css);
  const tafel = document.createElement('div'); tafel.id = 'growhausTafel'; document.body.appendChild(tafel);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let alt = '';
  const zeile = P => {
    if (!P.sorte) return '[leer]';
    const n = Gh.S[P.sorte].name, p = Math.floor(P.anteil * 100) + ' %';
    if (P.reif) return '<span class="reif">' + esc(n) + ' · ' + p + ' · [reif]</span>';
    return esc(n) + ' · ' + p + ' · ' + (P.feucht ? '[feucht]' : '<span class="trocken">[trocken]</span>');
  };
  const takt = () => {
    const B = T.Ba.stelle('lager'), m = window.__menueSchicht, bl = window.__basisSchicht;
    if (!B || (m && m.offen()) || (bl && bl.offen())) {   /* auch unter dem Ladeblatt der Basis aus (zweiter Prüfer K2b, Befund 3) */ if (tafel.style.display !== 'none') tafel.style.display = 'none'; return; }
    const L = Gh.toepfe().filter(P => GEGEN === 'tafel' || P.platz === B.id);
    let h = '<div class="k">[Growhaus] · [Lagerplatz ' + esc(B.id.replace(/^lager_/, '')) + ']</div>';
    for (const P of L) h += '<div data-topf="' + esc(P.id) + '">' + zeile(P) + '</div>';
    const sa = Object.keys(Gh.samen).filter(s => Gh.samen[s] > 0).map(s => Gh.S[s].name + ' ×' + Gh.samen[s]).join(', ') || '–';
    h += '<div class="f">[Samen] ' + esc(sa) + ' · [Wasser] ' + Gh.wasser + '/' + Gh.R.wasser_max + (Gh.presse ? ' · [Presse]' : '') + (Gh.platte ? ' · [Plattenspieler] ' + (Gh.an ? '[an]' : '[aus]') : '') + '<br>' + esc(tn('KeyL')) + ': [Growhaus-Handlungen]</div>';
    if (h !== alt) { alt = h; tafel.innerHTML = h; }
    if (tafel.style.display !== 'block') tafel.style.display = 'block';
  };
  setInterval(takt, 250);

  // ---------- Sprungpunkte „Test: Growhaus – …“ (Werkzeug-Regel: bringen mit, was man zum Ansehen braucht) ----------
  const reif_machen = platz => {
    // eine reife Pflanze [Sorte 1] an diesem Platz – über den Zustand des Kerns (zustand_schreibe prüft alles), nicht an ihm vorbei
    const z = Gh.zustand_lies(), t = W.uhr.t, S1 = Gh.S.s1;
    let P = z.toepfe.find(q => q.platz === platz && !q.sorte);
    if (!P && z.toepfe.filter(q => q.platz === platz).length < Gh.R.je_platz) {
      for (let k = 1; k <= Gh.R.je_platz; k++) if (!z.toepfe.some(q => q.id === 'topf_' + platz + '_' + k)) { P = { id: 'topf_' + platz + '_' + k, platz, sorte: null, wachs: 0, feucht_bis: 0, t: 0, rest: null }; z.toepfe.push(P); break; }
    }
    if (!P) P = z.toepfe.find(q => q.platz === platz && !(q.sorte && q.wachs >= Gh.S[q.sorte].h * H));   // alle vier besetzt: der erste nicht reife wird ersetzt (zweiter Prüfer K2b, Befund 2)
    if (P) Object.assign(P, { sorte: 's1', wachs: S1.h * H, feucht_bis: t, t, rest: null });
    z.presse = true; z.platte = true;
    const r = Gh.zustand_schreibe(z); return r.ok && !P && !z.toepfe.some(q => q.platz === platz && q.sorte && q.wachs >= Gh.S[q.sorte].h * H) ? { ok: false, grund: 'kein_topf' } : r;
  };
  if (typeof window.sprung === 'function') {
    const alt_s = window.sprung;
    window.sprung = function (i) {
      alt_s(i); const o = D.orte[i]; if (!o || !/^Test: Growhaus – /.test(o.n)) return;
      if (o.n === 'Test: Growhaus – Säen und gießen') {
        if (Gh.samen.s1 < 2) Gh.samen.s1 = 2; if (Gh.samen.s2 < 1) Gh.samen.s2 = 1; if (Gh.wasser < 4) Gh.wasser = 4;
        melde('[Test] Samen und 4 Flaschen Wasser dabei – ' + tn('KeyL') + ': säen, dann gießen', 6);
      } else if (o.n === 'Test: Growhaus – Ernte, Schoki und Musik') {
        const r = reif_machen(o.platz || 'lager_2');
        melde('[Test] reife Pflanze, Presse und Plattenspieler im Kesselhaus' + (r.ok ? '' : ' [' + r.grund + ']') + ' – ' + tn('KeyL') + ': ernten, Schoki pressen, Musik', 6);
      } else if (o.n === 'Test: Growhaus – Einkauf im Baumarkt') {
        const B = T.G && T.G.stand('sp:bar'); if (B && B.s + B.w < 20000) T.G.schoepfe('sp:bar', 20000 - (B.s + B.w), 's', 'entwickler');
        melde('[Test] 200 DM dabei – ' + tn('KeyL') + ': Topf oder Presse kaufen (Wasser in Getränke- und Lebensmittelläden, Samen beim Hehler)', 6);
      }
    };
  }
  window.__growhaus = () => Gh;
  window.__growhausSchicht = { neu: () => new window.K3.Growhaus3.Growhaus({ T, daten: D }).zustand_lies() };
})();
