// THE BLOCK – Betragszeile im Menü L (Strang M, Paket U1b; Auftrag 2026-12-09-1019-u1b; Bauzettel docs/plan/bauzettel-betrag-mh.md).
// Wunsch des Projektinhabers 09.12.2026, 09:41: „simples Menü zum anpassen wäre gut“ (Beträge am Geldautomaten, sinngemäß Einzahlen, Fach, Versteck).
// Nur in der Spielfassung mit MH_M=1 (welt3.py, Block „MH-M U1b“), vor spiel.js eingebaut. spiel.js ruft window.__betrag an vier markierten Stellen (MH-M U1b) und gibt
// mit MK den Zugang zum Menü L (menue, MENUE, menueZu, zeichneMenue, esc). Einträge mit „betrag“ kommen aus der Aktionsschicht (aktionen_schicht.js, BETRAG):
// grenzen() liefert Schritt, Höchstwert, Start, Hinweis; tue(pf) führt über den Kern aus. Keine eigene Regel: ob es geht, sagt der Kern.
// Tasten (Wahl W-U1b-1, kippbar): W/S bzw. ↑/↓ ± Schritt, A/D bzw. ←/→ ± 100 DM, Q höchstens, Enter ausführen (nicht L: dreimal L hätte sonst „alles“ gebucht – zweiter Prüfer, Befund 5),
// Esc/Rücktaste zurück zur Liste. Maus: Zeilen anklicken. ?betragGegenprobe=<art> verfälscht absichtlich (nur für test/k3-betrag-welt.cjs).
(function () {
  'use strict';
  const tn = c => (window.__tname ? window.__tname(c) : c.replace(/^Key|^Digit/, ''));   /* MH-M U2: Anzeigename der belegten Taste (menue_frueh.js) */
  if (window.__betrag) return;
  const GB = new URLSearchParams(location.search).get('betragGegenprobe') || '';
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  let mk = null;
  const B = () => (mk && mk.menue.betrag) || null;
  function auf(e, MK) { mk = MK; const g = e.betrag.grenzen(); MK.menue.betrag = { e, pf: g.start, start: g.start, g, sel: MK.menue.sel, titel: MK.menue.titel }; MK.zeichneMenue(); }
  function zurueck() { const b = B(); if (!b) return; mk.menue.betrag = null; mk.menue.sel = b.sel; mk.menue.titel = b.titel; mk.zeichneMenue(); }
  const klemme = (b, v) => Math.min(b.g.max, Math.max(b.g.min, v));
  function neu(b) { b.g = b.e.betrag.grenzen(); b.pf = klemme(b, b.pf); }                          // Grenzen frisch aus den Kernen (die Welt läuft weiter)
  function schritt(d) { const b = B(); if (!b) return; neu(b); b.pf = klemme(b, b.pf + d); mk.zeichneMenue(); }
  function hoechst() { const b = B(); if (!b) return; neu(b); b.pf = b.g.max; mk.zeichneMenue(); }
  // Ausführen: vorher die Grenzen frisch holen; passt der gezeigte Betrag nicht mehr (Tageswechsel, Raub …), wird nur angepasst und gezeigt, nicht gebucht (Befund 4)
  function ok() { const b = B(); if (!b) return; const v = b.pf; neu(b); if (b.pf !== v) { b.angepasst = true; mk.zeichneMenue(); return; }
    mk.menue.betrag = null; mk.menueZu(); b.e.betrag.tue(GB === 'buchung' ? b.start : b.pf); }
  function zeichne(MK) { mk = MK; const b = B(), g = b.g, esc = MK.esc;
    const zeile = (k, t) => '<div class="bz" style="padding:3px 12px;cursor:pointer" data-b="' + k + '">' + esc(t) + '</div>';
    const geb = g.gebuehr ? g.gebuehr(b.pf) : 0;
    const info = (g.leer ? 'nichts möglich – Enter fragt nach dem Grund' : 'höchstens ' + dm(g.hoechst)) + ' · Schritt ' + dm(g.schritt) + (g.hinweis ? ' · ' + g.hinweis : '');
    MK.MENUE.innerHTML = '<div class="kopf">' + esc(b.e.betrag.titel) + '</div>'
      + '<div class="betrag" data-pf="' + b.pf + '" data-gebuehr="' + geb + '" style="padding:6px 12px;font:700 26px \'Bradley Hand\',\'Segoe Print\',cursive">' + esc(dm(b.pf)) + '</div>'
      + (geb ? '<div class="gr geb">+ Gebühr ' + esc(dm(geb)) + ' vom Konto</div>' : '') + (b.angepasst ? '<div class="gr">Betrag angepasst – noch einmal Enter</div>' : '')
      + '<div class="gr">' + esc(info) + '</div>'
      + zeile('ok', 'Ausführen (Enter)') + zeile('+schritt', '+ ' + dm(g.schritt)) + zeile('-schritt', '− ' + dm(g.schritt)) + zeile('+gross', '+ ' + dm(g.gross)) + zeile('-gross', '− ' + dm(g.gross))
      + zeile('max', 'Höchstens') + zeile('zurueck', 'Zurück (Esc)')
      + '<div class="fuss">' + tn('KeyW') + '/' + tn('KeyS') + ' ± ' + esc(dm(g.schritt)) + ' · ' + tn('KeyA') + '/' + tn('KeyD') + ' ± ' + esc(dm(g.gross)) + ' · ' + tn('KeyQ') + ' höchstens · Enter ausführen · Esc zurück</div>';   /* MH-M U2: Tasten aus der Belegung */
    b.angepasst = false; }
  function taste(e, MK) { mk = MK; const b = B(); if (!b) return; const g = b.g, c = e.code;
    if (c === 'KeyW' || c === 'ArrowUp') schritt(g.schritt); else if (c === 'KeyS' || c === 'ArrowDown') schritt(-g.schritt);
    else if (c === 'KeyD' || c === 'ArrowRight') schritt(g.gross); else if (c === 'KeyA' || c === 'ArrowLeft') schritt(-g.gross);
    else if (c === 'KeyQ' && !e.repeat) hoechst();
    else if (!e.repeat && c === 'Enter') ok();
    else if (!e.repeat && (c === 'Escape' || c === 'Backspace')) { if (GB === 'esc') MK.menueZu(); else zurueck(); } }
  // Maus: Klicks auf Zeilen der Betragszeile; mousedown im Menü L geht nicht an die Kampfprobe weiter (sie horcht in der Erfassung am Fenster, LM17) –
  // dieser Wächter steht vor kampfprobe_schicht.js (Einbau vor spiel.js)
  addEventListener('mousedown', ev => { const M = document.getElementById('spielMenue'); if (GB !== 'mausfang' && M && M.style.display === 'block' && M.contains(ev.target)) ev.stopImmediatePropagation(); }, true);
  addEventListener('click', ev => { const z = ev.target && ev.target.closest && ev.target.closest('#spielMenue .bz'); const b = B(); if (!z || !b || GB === 'maus') return; ev.stopImmediatePropagation();
    const k = z.dataset.b, g = b.g;
    if (k === 'ok') ok(); else if (k === 'max') hoechst(); else if (k === 'zurueck') zurueck(); else schritt((k[0] === '+' ? 1 : -1) * (k.slice(1) === 'gross' ? g.gross : g.schritt)); }, true);
  // Höchstwert und Hinweis frisch halten, solange die Zeile offen ist (die Welt läuft weiter)
  setInterval(() => { const b = B(); if (b && mk.menue.offen) { const v = b.pf, h = b.g.hoechst; b.g = b.e.betrag.grenzen(); if (b.g.hoechst !== h) { b.pf = v; mk.zeichneMenue(); } } }, 1000);
  window.__betrag = { auf, zeichne, taste, offen: () => !!B() };
})();
