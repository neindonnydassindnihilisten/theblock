// THE BLOCK – Spielrunde: Kampf mit Maus und Taste gegen echte Leute in der ganzen Welt (Strang H, Lauf 21, 10.12.2026; Auftrag 2026-12-10-0350-schleife;
// Bauzettel docs/plan/bauzettel-spielrunde-mh.md). Nur mit MH_HS=1 (welt3.py, Block „MH-H S“). ?kampfwelt=0 schaltet sie ab (Gegenprobe der Prüfung).
// Vorher ging Kampf gegen Läufer nur über Knöpfe (Menü L „Kampf: schießen/zuschlagen“). Diese Schicht legt dieselben Kerne auf Maus und Taste:
//   Maus links auf der Bildfläche: Schusswaffe in der Hand → schuss.js schiesse() (gehalten: im Takt der Waffe weiter), sonst nahkampf.js schlag(); Taste R: nachladen.
// Eine Wahrheit: Treffer, Schaden, Munition, Taten und Meldungen rechnen nur die Kerne (schuss.js, nahkampf.js → Ereignisse → kampfreaktion.js, npc.js, polizei.js).
// Die Schicht zeichnet nur Fadenkreuz, Mündungsblitz und Treffermarke und macht einen Klang. Nicht aktiv im Auto, in der Flug-Kamera und im Testgelände des Kampf-Prototyps.
// Keine Namen, keine Sprüche.
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search); if (Q.get('kampfwelt') === '0') return;
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const frei = () => { if (imWagen() || kam.modus === 3) return false; const kp = window.__kampf && window.__kampf(); return !(kp && kp.aktiv); };
  const W = () => { const k = teil('k3'); return k && k.W; };
  // Ort und Blick des Spielers an die Kerne geben (wie die Proben: der Motor gleicht sonst erst im nächsten Bild ab)
  const gleiche_ab = w => { w.spieler.x = sp.x; w.spieler.y = sp.z; w.spieler.blick = (kam.modus === 0 ? sp.blick : kam.gier) - Math.PI / 2; };
  const z = { schuesse: 0, schlaege: 0, treffer: 0, nachladen: 0, abgelehnt: 0, fangen: 0 }; let gehalten = false, blitzBis = 0, markeBis = 0, letzte = '';
  function schusswaffe() { const sc = teil('schuss'); return sc && sc.S && sc.S.hand() ? sc : null; }
  function angriff(dauer) {
    const w = W(); if (!w || !frei()) return null; gleiche_ab(w);
    const sc = schusswaffe();
    if (sc) { const r = sc.S.schiesse(); if (!r.ok) { if (!dauer) { z.abgelehnt++; letzte = r.grund; } return r; }
      z.schuesse++; blitzBis = performance.now() + 60; klang('schuss'); if (r.treffer) { z.treffer++; markeBis = performance.now() + 160; } return r; }
    if (dauer) return null;
    const nk = teil('nahkampf'); if (!nk || !nk.K) return null; const r = nk.K.schlag(); if (!r.ok) { z.abgelehnt++; letzte = r.grund; return r; }
    z.schlaege++; klang(r.treffer ? 'schlag' : 'luft'); if (r.treffer) { z.treffer++; markeBis = performance.now() + 160; } return r;
  }
  // Lauf 22 (zweite Durchsicht): in Schulter- und Brust-Sicht fängt der erste Klick die Maus (Motor: requestPointerLock) und das Ziehen dreht die Kamera –
  // geschossen wird dort erst bei gefangener Maus, sonst würde jeder Klick zum Umsehen schießen. Von oben (keine gefangene Maus) schießt jeder Klick.
  const maus_frei = () => Q.get('kampfwelt') === 'gegenprobe' || kam.modus === 0 || document.pointerLockElement === cv;   // ?kampfwelt=gegenprobe: altes Verhalten (Gegenprobe SR3d)
  addEventListener('mousedown', e => { if (e.button !== 0 || e.target !== cv || !frei()) return; tonAn(); if (!maus_frei()) { z.fangen++; return; } gehalten = true; angriff(false); });
  addEventListener('mouseup', e => { if (e.button === 0) gehalten = false; });
  addEventListener('blur', () => { gehalten = false; });
  addEventListener('keydown', e => { if (e.code !== 'KeyR' || e.repeat || !frei()) return; const sc = schusswaffe(); if (!sc) return; const r = sc.S.lade(); if (r.ok) { z.nachladen++; klang('laden'); } });
  // gehaltene Maus: Schusswaffe feuert im Takt der Waffe weiter (der Kern lehnt vor dem Takt ab)
  const schrittAlt = schritt;
  schritt = function (dt) { schrittAlt(dt); if (gehalten) { if (frei() && maus_frei() && schusswaffe()) angriff(true); else if (!frei() || !maus_frei()) gehalten = false; } };
  // ---------- Zeichnen: Fadenkreuz, Mündungsblitz, Treffermarke (eigene Fläche) ----------
  const LW = document.createElement('canvas'); LW.id = 'kampfWeltLeinwand'; LW.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:5'; document.body.appendChild(LW);
  const C = LW.getContext('2d');
  function zeichne() {
    const Wd = innerWidth, H = innerHeight; if (LW.width !== Wd || LW.height !== H) { LW.width = Wd; LW.height = H; } C.clearRect(0, 0, Wd, H);
    if (!frei()) return; const jetzt = performance.now(), sc = schusswaffe(), cx = Wd / 2, cy = H / 2;
    if (sc && kam.modus !== 0) { C.strokeStyle = 'rgba(30,26,22,.8)'; C.lineWidth = 2; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { C.beginPath(); C.moveTo(cx + dx * 6, cy + dy * 6); C.lineTo(cx + dx * 14, cy + dy * 14); C.stroke(); } }
    if (blitzBis > jetzt) { C.fillStyle = 'rgba(255,236,170,.9)'; C.beginPath(); for (let k = 0; k < 10; k++) { const w = k * Math.PI / 5, r = k % 2 ? 7 : 16; C.lineTo(cx + Math.cos(w) * r, cy + 34 + Math.sin(w) * r); } C.fill(); }
    if (markeBis > jetzt) { C.strokeStyle = 'rgba(176,68,46,.95)'; C.lineWidth = 3; for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { C.beginPath(); C.moveTo(cx + dx * 8, cy + dy * 8); C.lineTo(cx + dx * 16, cy + dy * 16); C.stroke(); } }
  }
  (function schleife() { try { zeichne(); } catch (e) { window.__kampfWeltFehler = String(e); } requestAnimationFrame(schleife); })();
  // ---------- Klang aus Klangerzeugung (wie der Kampf-Prototyp) ----------
  let ton = null; function tonAn() { if (ton) return; try { ton = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ton = null; } }
  function klang(art) {
    if (!ton) return; const t = ton.currentTime, o = ton.createGain(); o.connect(ton.destination);
    const rauschen = (dauer, frq, typ, l) => { const n = Math.floor(ton.sampleRate * dauer), b = ton.createBuffer(1, n, ton.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = ton.createBufferSource(); s.buffer = b; const f = ton.createBiquadFilter(); f.type = typ; f.frequency.value = frq; const g = ton.createGain(); g.gain.value = l; s.connect(f); f.connect(g); g.connect(o); s.start(t); };
    if (art === 'schuss') rauschen(0.22, 1400, 'bandpass', 1.4); else if (art === 'schlag') rauschen(0.07, 900, 'lowpass', 0.9); else if (art === 'luft') rauschen(0.1, 500, 'bandpass', 0.15); else if (art === 'laden') rauschen(0.05, 3000, 'highpass', 0.3);
  }
  window.__kampfWelt = () => ({ z, gehalten: () => gehalten, frei, letzte: () => letzte, angriff });
})();
