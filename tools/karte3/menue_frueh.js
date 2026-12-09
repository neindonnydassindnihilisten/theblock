// THE BLOCK – Menü, früher Teil (Strang M, Paket U1; Auftrag 2026-12-09-0818-u1; Bauzettel docs/plan/bauzettel-menue-mh.md). Steht als erstes Skript direkt nach <body>
// (welt3.py, Block „MH-M U1“), vor dem Motor und allen Schichten, weil die anderen Schichten ihre Tasten in der Erfassung abfangen (Annahme 4):
//  – Tastenwächter: bei offenem Menü gehören alle Tasten dem Menü; sonst leitet er umbelegte Tasten auf die Taste der Grundbelegung um (Kern menue.js, uebersetze).
//  – Ton-Regler: jede Verbindung einer Klangquelle zum Ausgang läuft über einen Regler je AudioContext (Lautstärke, stumm; Pause hält den Ton an).
//  – Welt beim Start angehalten (window.__pause), solange das Menü an ist.
// Bei offenem Menü fängt er auch die Maus (Klicks gehen nur an das Menü).
// Menü an: ?menue=1 erzwingt, ?menue=0 schaltet aus; unter Automatisierung (navigator.webdriver) ohne ?menue=1 aus, damit die vorhandenen Welttests wie bisher laufen (W-U1-1).
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search), GEGEN = Q.get('menueGegenprobe') || '';
  const an = Q.get('menue') === '1' || (Q.get('menue') !== '0' && !navigator.webdriver);
  window.__menueAn = an;
  window.__menueGegen = GEGEN;
  /* MH-M U3 (Auftrag 2026-12-09-1318-u3a; zweiter Prüfer U3a, Befund 12): bei offenem Stadtplan gehört die rechte Taste dem Ping – die Kampfprobe hört mousedown
     in der Erfassung (Kontern, Zielen) und stand nach diesem Skript; contextmenu läuft weiter zur Karte. Gilt auch ohne Menü (Welttests). */
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) addEventListener(t, e => { if (e.button !== 2) return; const U = window.__spielUI && window.__spielUI(); if (U && U.karteOffen && U.karteOffen()) e.stopImmediatePropagation(); }, true);
  /* MH-M U3b (Auftrag 2026-12-09-1418-u3b; Bauzettel docs/plan/bauzettel-beutel-mh.md): Beutel (tools/karte3/beutel_schicht.js) bekommt Tasten und Maus zuerst – er steht nach der
     Pause-Schicht, Esc soll ihn schließen statt die Pause zu öffnen, und die Kampfprobe hört die Maus in der Erfassung (LM17/LM27). Eine Taste, die der Wächter umbelegt, lässt er
     durch: der Wächter schickt sie mit dem Code der Grundbelegung noch einmal, dann kommt sie hier wieder an. Gilt auch ohne Menü (Welttests). */
  /* MH-M K1b (Auftrag 2026-12-09-1819-k1b; zweiter Prüfer K1b, Befund 2): solange das Ladeblatt des Anfangs (tools/karte3/basis_schicht.js) offen ist, gehören Tasten und Maus ihm –
     vor dem Beutel und allen späteren Schichten (Menü L, Karte, Handlungen, Kampfprobe). Esc geht weiter an die Pause; bei offener Pause gehört alles dem Menü. Gilt auch ohne Menü. */
  const blattGegen = Q.get('basisGegenprobe') === 'blatt';   // nur test/k3-basis-welt.cjs
  const blattOffen = () => { const b = window.__basisSchicht, s = window.__menueSchicht; return !blattGegen && !!(b && b.offen() && !(s && s.offen())); };
  for (const t of ['keydown', 'keyup']) addEventListener(t, e => { if (!blattOffen() || e.code === 'Escape') return; e.stopImmediatePropagation(); e.preventDefault();
    if (t === 'keydown' && !e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter')) window.__basisSchicht.weiter(); }, true);
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) addEventListener(t, e => { if (!blattOffen()) return; e.stopImmediatePropagation(); e.preventDefault();
    if (t === 'pointerdown' && e.button === 0) window.__basisSchicht.weiter(); }, true);   // pointerdown: sein preventDefault unterdrückt das folgende mousedown
  for (const t of ['mousemove', 'wheel']) addEventListener(t, e => { if (blattOffen()) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  addEventListener('keydown', beutelTaste, true); addEventListener('keyup', beutelTaste, true);
  function beutelTaste(e) {
    const b = window.__beutel; if (!b) return;
    if (an && !e.__menue) { const s = window.__menueSchicht, M3 = window.K3 && window.K3.Menue3, ein = s && s.einst();
      if (s && s.offen()) return; if (M3 && ein && ein.tasten && Object.keys(ein.tasten).length && M3.uebersetze(ein, e.code) !== e.code) return; }
    if (b.taste(e)) { e.stopImmediatePropagation(); e.preventDefault(); }
  }
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) addEventListener(t, e => { const b = window.__beutel; if (b && b.maus(e)) { e.stopImmediatePropagation(); if (t === 'contextmenu') e.preventDefault(); } }, true);
  // Mausbewegung und Rad bei offenem Beutel: nicht an die Kamera (welt_motor.html dreht/zoomt über window); das Rad scrollt die Liste weiter, weil nur die Weitergabe angehalten wird (zweiter Prüfer U3b, Befund 6)
  for (const t of ['mousemove', 'wheel']) addEventListener(t, e => { const b = window.__beutel; if (b && GEGEN !== 'beutel' && b.offen()) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  // MH-M U3c: ebenso bei offenem Menü (Pause, Fortschritt …): das Rad scrollt das Blatt, nicht die Kamera dahinter (zweiter Prüfer U3c, Befund 12)
  for (const t of ['mousemove', 'wheel']) addEventListener(t, e => { const s = window.__menueSchicht; if (s && GEGEN !== 'rad' && s.offen()) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  if (!an) return;
  // Welt angehalten bis „Neues Spiel“/„Laden“; #menue-neu startet sofort (Neues Spiel aus laufender Welt)
  if (GEGEN === 'pause') Object.defineProperty(window, '__pause', { get: () => false, set() {}, configurable: true });
  else window.__pause = location.hash !== '#menue-neu';
  // Auflösung aus den gespeicherten Einstellungen schon vor dem ersten Bild (die Schicht prüft und setzt sie danach mit dem Kern)
  try { const e = JSON.parse(localStorage.getItem('theblock-menue-einst') || 'null'); const a = e && e.grafik && e.grafik.aufl; if (GEGEN !== 'aufl' && [1, 0.75, 0.5].includes(a)) window.__aufl = a; } catch (x) { }

  // ---------- Tastenwächter ----------
  const KEY = { Space: ' ', ShiftLeft: 'Shift', ShiftRight: 'Shift', Enter: 'Enter', Escape: 'Escape' };
  const keyVon = c => KEY[c] || (/^Key[A-Z]$/.test(c) ? c.slice(3).toLowerCase() : /^Digit\d$/.test(c) ? c.slice(5) : c);
  function waechter(e) {
    if (e.__menue || GEGEN === 'tasten') return;
    const s = window.__menueSchicht;
    if (!s) return;
    if (s.offen()) { e.stopImmediatePropagation(); e.preventDefault(); if (e.type === 'keydown') s.taste(e); return; }
    const M3 = window.K3 && window.K3.Menue3, ein = s.einst();
    if (!M3 || !ein || !ein.tasten || !Object.keys(ein.tasten).length) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const u = M3.uebersetze(ein, e.code);
    if (u === e.code) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (u === null) return;                                   // Taste ist frei geworden
    const n = new KeyboardEvent(e.type, { code: u, key: keyVon(u), bubbles: true, cancelable: true, repeat: e.repeat, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey });
    n.__menue = 1; (e.target || document).dispatchEvent(n);
  }
  addEventListener('keydown', waechter, true); addEventListener('keyup', waechter, true);
  // Maus: bei offenem Menü erreicht kein Klick den Motor oder eine andere Schicht (Kampfprobe hört mousedown in der Erfassung – zweiter Prüfer U1, Befund 1);
  // der Klick auf einen Eintrag geht direkt an die Menü-Schicht
  function maus(e) { const s = window.__menueSchicht; if (!s || !s.offen()) return; e.stopImmediatePropagation(); if (e.type === 'click') s.klick(e); }
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) addEventListener(t, maus, true);

  // ---------- Ton-Regler ----------
  const REG = new Map(); let laut = 0.8;
  try { const e = JSON.parse(localStorage.getItem('theblock-menue-einst') || 'null'); if (e && e.ton) laut = e.ton.stumm ? 0 : e.ton.gesamt; } catch (x) { }
  const AN = window.AudioNode && AudioNode.prototype.connect;
  if (AN && window.AudioDestinationNode) {
    AudioNode.prototype.connect = function (ziel, ...r) {
      if (ziel instanceof AudioDestinationNode && !this.__menueRegler) {
        const c = this.context; let g = REG.get(c);
        if (!g) { g = c.createGain(); g.__menueRegler = true; AN.call(g, c.destination); g.gain.value = laut; REG.set(c, g); if (window.__pause && c.state === 'running') c.suspend(); }
        AN.call(this, g, ...r); return ziel;
      }
      return AN.call(this, ziel, ...r);
    };
  }
  window.__menueTon = {
    regler: () => [...REG.values()],
    setze: v => { laut = v; for (const g of REG.values()) g.gain.value = v; },
    halt: an => { for (const c of REG.keys()) { try { if (an && c.state === 'running') c.suspend(); else if (!an && c.state === 'suspended') c.resume(); } catch (x) { } } }
  };

  // ---------- MH-M U2: Anzeigename der Taste, die jetzt die Bedeutung „code“ (Grundbelegung) trägt – für Hinweise und Fußzeilen (offener Befund U1b) ----------
  const NAME = { Space: 'Leertaste', Enter: 'Enter', Escape: 'Esc', ShiftLeft: 'Umschalt', ShiftRight: 'Umschalt', Backspace: 'Rücktaste', Tab: 'Tab',
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ControlLeft: 'Strg', AltLeft: 'Alt' };
  let LAYOUT = null;
  try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { LAYOUT = m; }).catch(() => { }); } catch (x) { }
  const zeichen = c => { if (NAME[c]) return NAME[c]; const l = LAYOUT && LAYOUT.get(c); if (l && l.trim()) return l.toUpperCase(); return /^Key[A-Z]$/.test(c) ? c.slice(3) : /^Digit\d$/.test(c) ? c.slice(5) : c; };
  // vor der Menü-Schicht (z. B. Begrüßung beim Laden) gilt die gespeicherte Belegung (zweiter Prüfer U2, Befund 3)
  const gespeichert = () => { try { return JSON.parse(localStorage.getItem('theblock-menue-einst') || 'null'); } catch (x) { return null; } };
  window.__tname = code => { let c = code; try { const s = window.__menueSchicht, e = s ? s.einst() : (window.__menueAn ? gespeichert() : null); if (e && e.tasten && e.tasten[code]) c = e.tasten[code]; } catch (x) { } return zeichen(c); };
})();
