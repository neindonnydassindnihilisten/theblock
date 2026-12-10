// THE BLOCK – Bilder in der Spielfassung: Ladenbild und Waren im Menü L, Autobilder beim Händler, Hände in der Ich-Sicht
// (Auftrag 2026-12-03-2003-bilder-einbauen, Bauzettel docs/plan/bauzettel-bilder-einbauen.md, Stufe 1). Nur mit SPIEL=1 und SPIEL_BILDER gebaut.
// Bilder: D.spielBild (Schlüssel → data-URL) aus art/spiel/ (Ordner „Generierte Visuals“ des Projektinhabers); Zuordnung: D.spielBildRegeln (welt3.py).
// Fassaden und Dächer zeichnet der Motor (Einsatz in welt3.py); hier steht nur die Liste FASSADEN für die Prüfung.
(function () {
  const DD = typeof D !== 'undefined' ? D : null, R = (DD && DD.spielBildRegeln) || null, B = (DD && DD.spielBild) || {};   // D ist eine Konstante des Motors, kein Feld von window
  if (!R) { window.__spielBilder = () => null; return; }
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const ladenBild = art => (R.LADEN[art] && B[R.LADEN[art]]) ? R.LADEN[art] : null;
  const autoBild = modell => (R.AUTO[modell] && B[R.AUTO[modell]]) ? R.AUTO[modell] : null;
  const wareBild = text => { for (const [re, k] of R.WARE) if (new RegExp(re).test(text) && B[k]) return k; return null; };
  const img = (k, kl) => k ? '<img class="' + kl + '" data-bild="' + k + '" src="' + B[k] + '" alt="">' : '';

  // ---------- Menü L: Haken in spiel.js (window.__spielBildKopf, window.__spielBildEintrag) ----------
  const css = document.createElement('style');
  css.textContent = '#spielMenue img.sp-ladenbild{display:block;width:calc(100% - 20px);margin:4px 10px 2px;border:1.5px solid #3a332b;border-radius:3px}' +
    '#spielMenue .e img{height:26px;vertical-align:middle;margin-right:6px}#spielMenue .e img.sp-auto{height:38px}' +
    '#spielHand{position:fixed;left:50%;bottom:-2vh;transform:translateX(-50%);width:min(62vw,980px);z-index:25;pointer-events:none;display:none}#spielHand img{width:100%;display:block}';
  document.head.appendChild(css);
  window.__spielBildKopf = art => img(ladenBild(art), 'sp-ladenbild');
  window.__spielBildEintrag = e => {
    const t = String(e.t || ''); const m = /^Kaufen: (.+?)( \(|$)/.exec(t);
    if (m) { const A = ((D.k3ah && D.k3ah.angebot) || []).find(a => a.name === m[1]); if (A) return img(autoBild(A.modell), 'sp-auto'); }
    return img(wareBild(t), 'sp-ware'); };

  // ---------- Hände in der Ich-Sicht ----------
  const HAND = document.createElement('div'); HAND.id = 'spielHand'; HAND.innerHTML = '<img alt="">'; document.body.appendChild(HAND);
  const HI = HAND.querySelector('img');
  let rauchenBis = 0;
  document.addEventListener('click', ev => { const b = ev.target && ev.target.closest && ev.target.closest('button'); if (b && /^Eine rauchen/.test(b.textContent)) rauchenBis = performance.now() + 8000; }, true);
  function waffe() {
    const sw = teil('schuss'), w = sw && sw.S && sw.S.hand ? sw.S.hand() : null; if (w) return w;
    const nk = teil('nahkampf'); return nk && nk.K && nk.K.hand ? nk.K.hand() : 'faust'; }
  // MH-M F2 (Auftrag 2026-12-10-0218-f2, Bauzettel docs/plan/bauzettel-lenkrad-mh.md): im Auto keine Hand – das Cockpit (src/k3/cockpit.js) zeichnet Lenkrad und Hände selbst;
  // vorher lag hier hand_lenkrad als zweites Lenkrad darüber. D.f2Gegenprobe (Bau mit F2_GEGENPROBE=1) stellt das alte Verhalten für die Gegenprobe her.
  function handBild() {
    if (window.__auto && window.__auto()) return DD && DD.f2Gegenprobe ? 'hand_lenkrad' : null;
    if (performance.now() < rauchenBis) return 'hand_kippe';
    const w = waffe(), k = 'hand_' + w; return B[k] ? k : 'hand_faust'; }
  function hand() {
    const kam = window.__kam, karte = document.getElementById('spielKarte'), menue = document.getElementById('spielMenue');
    const zeigen = !!(kam && kam.modus === 2) && !(karte && karte.style.display === 'block') && !(menue && menue.style.display === 'block');
    const k = zeigen ? handBild() : null;   /* MH-M F2: null = keine Hand (im Auto) */
    if (!k) { if (HAND.style.display !== 'none') HAND.style.display = 'none'; return; } if (HI.dataset.bild !== k) { HI.dataset.bild = k; HI.src = B[k]; }
    HAND.style.width = k === 'hand_lenkrad' ? 'min(44vw,700px)' : 'min(62vw,980px)';
    if (HAND.style.display !== 'block') HAND.style.display = 'block'; }
  setInterval(hand, 120);

  window.__spielBilder = () => ({ FASSADEN: R.FASSADEN, ladenBild, autoBild, wareBild, handBild, hand });
})();
