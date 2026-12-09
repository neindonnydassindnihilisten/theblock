// THE BLOCK – Anzeige (HUD) und Meldungen in der Spieldatei (Strang M, Paket U2; Auftrag 2026-12-09-1119-u2; Bauzettel docs/plan/bauzettel-anzeige-mh.md).
// Nur mit SPIEL=1 und MH_M=1 (welt3.py, Block „MH-M U2“). Zeichnet, was der Kern src/k3/anzeige.js sagt – keine eigene Regel:
// Geld nur kurz nach einer Änderung des Bargelds, Portemonnaie beim Blick (Taste I), Uhr beim Blick aufs Handgelenk (Taste Z, auf deutschen Tastaturen Y; X ist der Schnelllauf im Motor), Fahndung, Leben, Waffe, Wagen, Lage, Meldungen.
// Ersetzt Leiste, Handy und Waffen-Kasten der Spielschicht (spiel.js, die drei bleiben per CSS aus). Aussehen: Platzhalter im Look der Spielschicht (Papier, Bleistift), keine Bilder.
// ?anzeigeGegenprobe=<art> verfälscht absichtlich (nur für test/k3-anzeige-welt.cjs).
(function () {
  'use strict';
  if (window.__anzeige) return;
  const k = window.__k3 && window.__k3();
  if (!k || !k.W || !window.K3 || !window.K3.Anzeige3) return;
  const GEGEN = new URLSearchParams(location.search).get('anzeigeGegenprobe') || '';
  const Z3 = window.K3.Anzeige3, Z = new Z3.Anzeige({});
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const AK = teil('aktionen');
  // dieselben Kerne wie die Aktionsschicht (eine Wahrheit); ohne sie aus den Proben
  const T = (AK && AK.T) || (() => { const ge = teil('geld'), le = teil('leben'), pz = teil('polizei'), sw = teil('schuss'), wf = teil('wurf'), nk = teil('nahkampf');
    return { W: k.W, G: ge && ge.g, L: le && le.L, P: pz && pz.P, Sw: sw && sw.S, Wf: wf && wf.X, K: nk && nk.K }; })();
  const A_ = teil('ausbauA') || {}, be = teil('betriebe');
  const jetzt = () => performance.now() / 1000;
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const tn = c => (window.__tname ? window.__tname(c) : c.replace(/^Key|^Digit/, ''));
  const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  // ---------- Aussehen (Platzhalter: Karopapier-Kästen der Spielschicht; Handgelenk und Börse aus CSS) ----------
  const HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  const css = document.createElement('style');
  css.textContent = `body.az-an #spielLeiste,body.az-an #spielHandy,body.az-an:not(.az-kampf) #spielWaffe,body.az-an #spielMeldung,body.az-kampf #azWaffe{display:none!important}
.az{position:fixed;z-index:30;display:none}
#azGeld{top:12px;right:12px;text-align:right;transform:rotate(.6deg)}#azGeld .st{font:700 30px/1.1 ${HAND}}#azGeld .df{font:700 20px ${HAND}}#azGeld .df.plus{color:#2f6b2a}#azGeld .df.minus{color:#a3281c}
#azRechts{top:12px;right:12px;width:230px;display:flex;flex-direction:column;gap:6px;align-items:flex-end}#azRechts.unter{top:96px}
#azRechts>div{display:none}#azRechts .z{display:flex;align-items:center;gap:8px;width:100%}#azRechts .lab{font:15px ${HAND};min-width:58px}
#azRechts .balken{height:9px;border:1.5px solid #3a332b;border-radius:2px;background:#e8e1d2;flex:1}#azRechts .balken i{display:block;height:100%;background:#c0392b}#azRechts .balken.w i{background:#6f8aa8}
#azRechts .blau{display:inline-block;width:16px;height:14px;margin:0 2px;border:1.5px solid #3a332b;border-radius:8px 8px 2px 2px;background:#cfc9bc}#azRechts .blau.an{background:#d33b2c;animation:spBlink .6s infinite alternate}#azRechts .blau.an:nth-child(even){background:#2f6fd0}
#azRechts .klein{font-size:11px;color:#5a5248}
#azWaffe{right:12px;bottom:12px;width:190px;transform:rotate(-.8deg)}#azWaffe .n{font:700 20px ${HAND}}#azWaffe .m{font:15px ${HAND};color:#5a5248}
#azMeld{left:50%;top:68px;transform:translateX(-50%);display:flex;flex-direction:column;gap:5px;align-items:center;z-index:32;pointer-events:none}
#azMeld .sp-kasten{position:static;background-color:#f6e7a1;font:16px ${HAND};max-width:600px;text-align:center;transform:rotate(.4deg)}#azMeld .n{font-size:12px;color:#5a5248;margin-left:6px}
#azUhr{left:300px;bottom:18px;width:230px;height:120px;pointer-events:none}
#azUhr .arm{position:absolute;left:-40px;bottom:10px;width:260px;height:64px;background:#d9b08c;border:2px solid #3a332b;border-radius:30px 40px 40px 30px;transform:rotate(-14deg)}
#azUhr .aermel{position:absolute;left:-46px;bottom:4px;width:70px;height:80px;background:#5d6b52;border:2px solid #3a332b;border-radius:8px 20px 20px 8px;transform:rotate(-14deg)}
#azUhr .band{position:absolute;left:96px;bottom:6px;width:46px;height:86px;background:#3b3632;border:2px solid #1f1b18;border-radius:6px;transform:rotate(-14deg)}
#azUhr .gehaeuse{position:absolute;left:76px;bottom:22px;width:88px;height:62px;background:#9aa0a4;border:2.5px solid #2b2620;border-radius:12px;transform:rotate(-14deg);box-shadow:2px 3px 0 rgba(43,38,32,.35)}
#azUhr .lcd{position:absolute;left:8px;top:8px;right:8px;bottom:8px;background:#b9c79a;border:1.5px solid #2b2620;border-radius:4px;text-align:center;font:700 22px/1 "Courier New",monospace;color:#1f2a1a;padding-top:6px}#azUhr .lcd small{display:block;font-size:11px;margin-top:2px}
#azBoerse{left:50%;bottom:150px;transform:translateX(-50%) rotate(-1deg);width:260px;padding:14px 18px 12px;background:#7a4a2b;border:2.5px solid #2b1a10;border-radius:10px 14px 10px 14px;box-shadow:3px 4px 0 rgba(43,38,32,.4);color:#f4efe3}
#azBoerse .fach{background:#f4efe3;color:#2b2620;border:1.5px solid #3a332b;border-radius:4px;padding:6px 10px;font:700 24px ${HAND}}#azBoerse .fach small{display:block;font:13px ${HAND};color:#5a5248}
#azBoerse .naht{border-top:2px dashed #c9a27a;margin:0 0 8px}#azBoerse .t{font:13px ${HAND};margin-top:6px}
#azHilfe{left:12px;top:12px;font:13px ${HAND};color:#3a332b;background:rgba(244,239,227,.75);border:1.5px solid #3a332b;border-radius:4px;padding:2px 8px;display:block}
body.sp-drinnen .az:not(#azMeld){display:none!important}`;
  document.head.appendChild(css);
  const el = (id, cls) => { const d = document.createElement('div'); d.id = id; d.className = 'az' + (cls ? ' ' + cls : ''); document.body.appendChild(d); return d; };
  const GELD = el('azGeld', 'sp-kasten'), RE = el('azRechts'), WAF = el('azWaffe', 'sp-kasten'), MELD = el('azMeld'), UHR = el('azUhr'), BOE = el('azBoerse'), HILFE = el('azHilfe');
  RE.style.display = 'flex';
  RE.innerHTML = '<div id="azFahndung" class="sp-kasten"></div><div id="azLeben" class="sp-kasten"></div><div id="azWagen" class="sp-kasten"></div><div id="azLage" class="sp-kasten"></div>';
  const FA = RE.querySelector('#azFahndung'), LE = RE.querySelector('#azLeben'), WA = RE.querySelector('#azWagen'), LA = RE.querySelector('#azLage');
  for (const d of [FA, LE, WA, LA]) d.style.cssText = 'position:static;width:100%;box-sizing:border-box';
  UHR.innerHTML = '<div class="aermel"></div><div class="arm"></div><div class="band"></div><div class="gehaeuse"><div class="lcd"></div></div>';
  BOE.innerHTML = '<div class="naht"></div><div class="fach"></div><div class="t">[Platzhalter: Portemonnaie]</div>';
  document.body.classList.add('az-an');
  // Leiste und Handy der Spielschicht leeren (spiel.js zeichnet sie mit der Anzeige nicht mehr, MH-M U2) – so steht kein Betrag und keine Uhrzeit in der Seite (Befund 4)
  for (const id of ['spielLeiste', 'spielWaffe']) { const e = document.getElementById(id); if (e) e.innerHTML = ''; }
  { const e = document.querySelector('#spielHandy .lcd'); if (e) e.innerHTML = ''; }

  // ---------- Tasten: Blick (halten oder tippen). Die Codes sind die der Grundbelegung – der Wächter (menue_frueh.js) übersetzt umbelegte Tasten vorher ----------
  const BLICK = { KeyZ: 'uhr', KeyI: 'geld' };
  const offen = () => { const M = document.getElementById('spielMenue'); return !!(M && M.style.display === 'block'); };
  function taste(e, an) {
    const art = BLICK[e.code]; if (!art || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
    if (an && (offen() || window.__pause)) return;
    if (an && e.repeat) return;
    if (GEGEN === 'taste') return;
    Z.blick(art, jetzt(), an); zeichne();
  }
  addEventListener('keydown', e => taste(e, true)); addEventListener('keyup', e => taste(e, false));
  // Loslassen geht bei offenem Menü oder in der Pause nicht hier an (der Wächter schluckt es) – darum beides lösen, sobald Menü, Pause oder Fenster wechseln (zweiter Prüfer U2, Befund 2)
  const loesen = () => { Z.blick('uhr', jetzt(), false); Z.blick('geld', jetzt(), false); };
  addEventListener('blur', loesen);
  // Pause ereignisgetrieben: wer window.__pause setzt (Menü-Schicht U1), löst damit den Blick – auch wenn bis dahin kein Zeichentakt lief (ohne Grafikkarte gemessen, AW3)
  { const d0 = Object.getOwnPropertyDescriptor(window, '__pause'); let wert = window.__pause; if (!d0 || 'value' in d0) try { Object.defineProperty(window, '__pause', { configurable: true, get: () => wert, set: v => { wert = v; if (v) loesen(); } }); } catch (x) { } }

  // ---------- Zustand, den nur die Seite kennt: Wagen (Spielschicht __auto) und Lage ----------
  function zustand() {
    const s = Z3.lies(T);
    const c = window.__auto ? window.__auto() : null;
    s.auto = c ? { zustand: Math.round(Math.max(0, c.zustand !== undefined ? c.zustand : 100)), kmh: Math.round(Math.abs(c.v || 0) * 3.6), kaputt: !!c.kaputt } : null;
    const ku = A_.a7a && A_.a7a.ku && A_.a7a.ku.runde; if (ku) s.lage.push('Kurier: Päckchen ' + (ku.i + 1) + ' von ' + ku.ziele.length);
    if (be && be.b && be.b.lauf) s.lage.push('Überfall läuft – dableiben!');
    if (GEGEN === 'geld' && s.bar) s.bar = { s: 0, w: 0 };
    return s;
  }

  // ---------- Zeichnen ----------
  let bild = null;
  const kampf = () => { const K = window.__kampf && window.__kampf(); return !!(K && K.aktiv); };
  function zeichne() {
    if (offen() || window.__pause) loesen();
    const b = Z.schritt(jetzt(), zustand()); bild = b;
    // Kampfgelände der Kampfprobe (MH-H P): dort zeigt die Probe ihre eigene Waffe in #spielWaffe – die bleibt sichtbar, die Waffe der Anzeige aus (Befund 12)
    document.body.classList.toggle('az-kampf', kampf());
    // Geld (Einblendung) – zeigt der Kern nur nach einer Änderung
    const g = GEGEN === 'dauer' ? { stand_pf: zustand().bar.s + zustand().bar.w, diff_pf: 0 } : b.geld;
    if (g) { GELD.innerHTML = '<div class="st">DM ' + esc(Math.floor(g.stand_pf / 100).toLocaleString('de-DE')) + '</div>' + (g.diff_pf ? '<div class="df ' + (g.diff_pf > 0 ? 'plus' : 'minus') + '">' + (g.diff_pf > 0 ? '+' : '−') + esc(dm(Math.abs(g.diff_pf))) + '</div>' : '');
      GELD.dataset.pf = g.stand_pf; GELD.dataset.diff = g.diff_pf; GELD.style.display = 'block'; } else GELD.style.display = 'none';
    RE.classList.toggle('unter', !!g);
    // Portemonnaie
    if (b.portemonnaie) { const p = b.portemonnaie; BOE.querySelector('.fach').innerHTML = esc(dm(p.bar_pf)) + (p.w ? '<small>davon schwarz ' + esc(dm(p.w)) + '</small>' : '');
      BOE.dataset.pf = p.bar_pf; BOE.dataset.w = p.w; BOE.style.display = 'block'; } else BOE.style.display = 'none';
    // Uhr am Handgelenk
    if (b.uhr) { UHR.querySelector('.lcd').innerHTML = esc(b.uhr.text) + '<small>' + esc(TAGE[b.uhr.tag] || '') + '</small>'; UHR.dataset.zeit = b.uhr.text; UHR.style.display = 'block'; } else UHR.style.display = 'none';
    // Fahndung, Leben, Wagen, Lage
    if (b.fahndung) { let h = '<div class="z"><span class="lab">Fahndung</span><span>'; for (let i = 1; i <= b.fahndung.max; i++) h += '<i class="blau' + (i <= b.fahndung.stufe ? ' an' : '') + '"></i>'; FA.innerHTML = h + '</span></div>'; FA.dataset.stufe = b.fahndung.stufe; FA.style.display = 'block'; } else FA.style.display = 'none';
    if (b.leben) { LE.innerHTML = '<div class="z"><span class="lab">Leben</span><span class="balken"><i style="width:' + b.leben.proz + '%"></i></span></div>'; LE.dataset.wert = b.leben.wert; LE.style.display = 'block'; } else LE.style.display = 'none';
    if (b.auto) { WA.innerHTML = '<div class="z"><span class="lab">Wagen</span><span class="balken w"><i style="width:' + b.auto.zustand + '%"></i></span><span>' + b.auto.kmh + ' km/h</span></div>' + (b.auto.kaputt ? '<div class="klein">Motor aus</div>' : ''); WA.style.display = 'block'; } else WA.style.display = 'none';
    if (b.lage.length) { LA.innerHTML = b.lage.map(t => '<div class="klein">' + esc(t) + '</div>').join(''); LA.style.display = 'block'; } else LA.style.display = 'none';
    // Waffe
    if (b.waffe) { const w = b.waffe; WAF.innerHTML = '<div class="n">' + esc(w.name === 'faust' ? 'Fäuste' : '[' + w.name + ']') + '</div><div class="m">' + (w.mag != null ? w.mag + (w.vorrat != null ? ' / ' + w.vorrat : '') : '–') + '</div>'; WAF.dataset.name = w.name; WAF.style.display = 'block'; } else WAF.style.display = 'none';
    // Meldungen
    const mh = b.meldungen.map(m => '<div class="sp-kasten" data-nr="' + m.nr + '">' + esc(m.text) + (m.n > 1 ? '<span class="n">×' + m.n + '</span>' : '') + '</div>').join('');
    if (MELD.innerHTML !== mh) MELD.innerHTML = mh; MELD.style.display = mh ? 'flex' : 'none';
    // kleine Hilfe oben links, solange nichts anderes dort steht (Tasten aus der Belegung)
    const hl = '<b>' + esc(tn('KeyZ')) + '</b> Uhr · <b>' + esc(tn('KeyI')) + '</b> Portemonnaie · <b>' + esc(tn('KeyL')) + '</b> Handlungen';
    if (HILFE.innerHTML !== hl) HILFE.innerHTML = hl;
  }
  setInterval(zeichne, 250);

  // Meldung, die die Spielschicht vor dem Laden dieser Schicht zeigte (Begrüßung), übernehmen
  const alt = document.getElementById('spielMeldung');
  if (alt && alt.style.display === 'block' && alt.textContent) Z.melde(jetzt(), alt.textContent, 10);
  zeichne();

  window.__anzeige = { melde: (t, s) => { if (GEGEN !== 'meldung') Z.melde(jetzt(), t, s); zeichne(); }, bild: () => bild, Z, T, zeichne, blick: (art, an) => { Z.blick(art, jetzt(), an); zeichne(); } };
})();
