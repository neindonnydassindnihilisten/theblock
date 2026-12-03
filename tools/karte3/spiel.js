// THE BLOCK – Spielfassung: Spiel-Schicht über den Kernen (Auftrag 2026-12-03-1353-spielfassung, Bauzettel docs/plan/bauzettel-spielfassung.md).
// Nur in der Spieldatei dist/der-block-spiel.html (welt3.py mit SPIEL=1). Bringt keine neue Regel: Jede Aktion drückt den vorhandenen Knopf der Probe
// (eine Wahrheit – die Kerne und ihre Prüfungen bleiben, wie sie sind). Dazu: Leiste (Geld, Uhr, Fahndung, Leben, Wagen), Ziel mit Pfeil,
// Aktionsmenü auf Taste L, geführte Runde mit 5 Schritten, Entwickler-Fenster versteckt (Taste U). Alle Texte sind PLATZHALTER.
(function () {
  'use strict';
  if (window.__spiel) return;
  const k3 = window.__k3 && window.__k3();
  if (!k3 || !k3.W) { window.__spiel = () => null; return; }
  const W = k3.W, GEGEN = new URLSearchParams(location.search).get('spielGegenprobe') || '';
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const ge = teil('geld'), wi = teil('wirtschaft'), pz = teil('polizei'), le = teil('leben'), A = teil('ausbauA'), ak = teil('autoklau'), sc = teil('schaden'), be = teil('betriebe');
  const IN = window.__innen || null;

  // ---------- Orte (aus denselben Daten wie die Kerne) ----------
  const ORTE = [];
  const ART_NAME = { kiosk: 'Kiosk', werkstatt: 'Werkstatt', autohaendler: 'Autohändler', waffen: 'Waffenhändler', krankenhaus: 'Krankenhaus', apotheke: 'Apotheke', imbiss: 'Imbiss', klamotten: 'Klamotten',
    telefon: 'Telefonzelle', haltestelle: 'Bushaltestelle', bahnhalt: 'Straßenbahn', treff: 'Treffpunkt (Rennen)', innen: 'Haus mit Innenraum', laden: 'Laden', troedel: 'Trödel', bank: 'Bank', spaeti: 'Späti' };
  const WAFFEN = new Set(((D.k3sw && D.k3sw.haendler) || []).map(h => h.id));
  const NICHT_UEBERFALL = new Set(['bank', 'amt', 'post', 'lager', 'spedition', 'bootswerft']);
  for (const l of (D.k3w && D.k3w.laeden) || []) {
    const t = l.tuer || [l.x, l.y], o = { art: l.art, name: (l.name || ART_NAME[l.art] || l.art), x: t[0], y: t[1], r: l.art === 'werkstatt' ? 25 : 12, L: l.id, waffen: WAFFEN.has(l.id) };
    ORTE.push(o);
  }
  if (D.k3lb && D.k3lb.krankenhaus) { const k = D.k3lb.krankenhaus; ORTE.push({ art: 'krankenhaus', name: 'Krankenhaus', x: k.x, y: k.y, r: 8 }); }
  for (const z of (D.k3tf && D.k3tf.zellen) || []) ORTE.push({ art: 'telefon', name: 'Telefonzelle', x: z.x, y: z.y, r: 3 });
  for (const t of (D.k3rn && D.k3rn.treffs) || []) ORTE.push({ art: 'treff', name: t.name, x: t.x, y: t.y, r: 15 });
  for (const o of (D.innen && D.innen.orte) || []) if (/vor der Tür/.test(o.n)) ORTE.push({ art: 'innen', name: o.n.replace(/^Test: Innen – /, '').replace(/ vor der Tür.*$/, ''), x: o.x, y: o.z, r: 6 });
  // Haltestellen am Schild (sx, sy) – dort steht der Automat, wie halt_bei im Kern
  const halte = (acc, art) => { const T = teil(acc), H = T && (T.O || T.S) && (T.O || T.S).halte; if (H) for (const h of H.values()) if (h && isFinite(h.x)) ORTE.push({ art, name: h.name || ART_NAME[art], x: isFinite(h.sx) ? h.sx : h.x, y: isFinite(h.sy) ? h.sy : h.y, r: 10, automat: !!h.automat }); };
  halte('oepnv', 'haltestelle'); halte('strassenbahn', 'bahnhalt');
  // Überfall nur, wo der Kern ihn zulässt (Betrieb mit Handel, offen geführt, nicht der eigene) – eine Wahrheit: betriebe.js
  const ueberfallbar = o => { if (!o.L || NICHT_UEBERFALL.has(o.art)) return false; const s = be && be.b.S && be.b.S.get(o.L); return !!(s && s.handel && s.stand === 'offen' && !s.eigen); };
  const passt = (o, art) => art === o.art || (art === 'waffen' && o.waffen) || (art === 'laden' && ueberfallbar(o));
  const uhrMin = () => Math.floor(W.uhr.t / 60);
  const offen = o => { if (!o.L || !wi) return true; const L = wi.w.laeden.get(o.L), m = uhrMin(); return !!(L && wi.w.offen(L, Math.floor(m / 1440), m % 1440)); };
  const abst = o => Math.hypot(o.x - W.spieler.x, o.y - W.spieler.y);
  const eindeutig = o => !o.L || !ORTE.some(q => q !== o && q.L && Math.hypot(q.x - o.x, q.y - o.y) < 14);   // kein zweiter Laden an derselben Tür (sonst nennt wi.hier vielleicht den Nachbarn)
  function naechster(art, opt = {}) { let b = null, bd = Infinity; for (const o of ORTE) { if (!passt(o, art) || (opt.offen && !offen(o)) || (opt.automat && !o.automat) || (opt.eindeutig && !eindeutig(o))) continue; const d = abst(o); if (d < bd) { bd = d; b = o; } } return b; }

  // ---------- Aktionen: Ortsart → vorhandene Knöpfe ----------
  // k: genauer Text des Knopfs oder { pre, block } für Knöpfe mit wechselndem Text; t: kurzer Text im Menü (sonst der Knopftext)
  const AN = {
    laden: [{ k: 'Stelle hier annehmen', t: 'Arbeit: Stelle annehmen' }, { k: 'Schicht beginnen', t: 'Arbeit: Schicht beginnen' }, { k: 'Schicht beenden', t: 'Arbeit: Schicht beenden' }, { k: 'Kündigen', t: 'Arbeit: kündigen' },
      { k: 'Überfall (7 s hierbleiben)' }, { k: 'Schutzgeld fordern' }, { k: 'Schutzgeld abholen' }, { k: 'Betrieb kaufen' }, { k: 'Einnahmen abholen' }],
    kiosk: [{ k: 'Kurier-Runde annehmen (Kiosk hier)', t: 'Kurier-Runde annehmen' }, { k: 'Kippen kaufen (Laden hier)', t: 'Kippen kaufen' }, { k: 'Flaschen abgeben (Laden hier)', t: 'Pfandflaschen abgeben' }],
    spaeti: [{ k: 'Flaschen abgeben (Laden hier)', t: 'Pfandflaschen abgeben' }, { k: { pre: 'Kaufen: ', block: 'Wurfwaffen' } }],
    getraenke: [{ k: 'Flaschen abgeben (Laden hier)', t: 'Pfandflaschen abgeben' }, { k: { pre: 'Kaufen: ', block: 'Wurfwaffen' } }],
    getraenkemarkt: [{ k: 'Flaschen abgeben (Laden hier)', t: 'Pfandflaschen abgeben' }],
    troedel: [{ k: 'Gitarre kaufen (Trödel hier)', t: 'Gitarre kaufen' }, { k: 'Alles verkaufen (Trödel hier)', t: 'Alles verkaufen' }],
    werkstatt: [{ k: 'Reparieren (Werkstatt bis 30 m)', t: 'Reparieren' }, { k: 'Lackieren (1 800 DM, im Auto vor der Werkstatt)', t: 'Lackieren (1 800 DM)' }],
    autohaendler: [{ k: { pre: 'Kaufen: ', block: 'Autohändler' } }, { k: 'Holen (nächster Eintrag der Reihe nach)', t: 'Eigenen Wagen holen' }, { k: { pre: 'Tuning: ', block: 'Autohändler' } }],
    waffen: [{ k: { pre: 'Kaufen: ', block: 'Schusswaffen' } }, { k: 'Munition für die Waffe in der Hand kaufen', t: 'Munition kaufen' }, { k: { pre: 'Kaufen: ', block: 'Wurfwaffen' } }],
    apotheke: [{ k: 'Verband kaufen (12 DM, vor einer offenen Apotheke)', t: 'Verband kaufen (12 DM)' }],
    imbiss: [{ k: 'Essen (vor einem offenen Imbiss)', t: 'Essen' }], currywurst: [{ k: 'Essen (vor einem offenen Imbiss)', t: 'Essen' }],
    krankenhaus: [{ k: 'Behandlung im Krankenhaus (120 DM, bis 8 m)', t: 'Behandeln lassen (120 DM)' }],
    klamotten: [{ k: 'Kleidung kaufen (139 DM, vor dem Laden)', t: 'Kleidung kaufen (139 DM)' }],
    telefon: [{ k: 'Abnehmen (Zelle hier)', t: 'Telefon abnehmen' }, { k: 'Annehmen', t: 'Auftrag annehmen' }, { k: 'Taxi rufen (an der Telefonzelle, bis 3 m)', t: 'Taxi rufen' }],
    haltestelle: [{ k: 'Fahrschein kaufen (3,20 DM, am Automaten)', t: 'Fahrschein kaufen (Bus, 3,20 DM)' }, { k: 'Einsteigen mit Fahrschein (entwerten, sonst beim Fahrer 3,20 DM)', t: 'In den Bus einsteigen' }, { k: 'Einsteigen ohne Fahrschein (schwarz)', t: 'Schwarz einsteigen' }],
    bahnhalt: [{ k: 'Fahrschein kaufen (Bahn-Automat, 3,20 DM)', t: 'Fahrschein kaufen (Bahn, 3,20 DM)' }, { k: 'Bahn: einsteigen mit Fahrschein (sonst im Wagen 3,20 DM)', t: 'In die Bahn einsteigen' }, { k: 'Bahn: einsteigen ohne Fahrschein (schwarz)', t: 'Schwarz einsteigen (Bahn)' }],
    treff: [{ k: 'Rennen starten (im Wagen am Treffpunkt, nachts)', t: 'Rennen starten (nachts, im Wagen)' }],
  };
  const fahrt = n => { const T = teil(n); return !!(T && ((T.M && T.M.fahrt) || (T.T && T.T.fahrt))); };
  const UNTERWEGS = [
    { k: 'Taxi winken (freies Taxi in Sicht, bis 120 m)', t: 'Taxi winken', wenn: () => !fahrt('taxi') },
    { k: 'Losfahren zum gewählten Ziel', t: 'Taxi: losfahren', wenn: () => fahrt('taxi') }, { k: 'Aussteigen (Taxi steht oder fährt langsam)', t: 'Taxi: aussteigen', wenn: () => fahrt('taxi') },
    { k: 'Aussteigen (Bus steht am Halt)', t: 'Bus: aussteigen', wenn: () => fahrt('mitfahren') }, { k: 'Bahn: aussteigen (steht am Halt)', t: 'Bahn: aussteigen', wenn: () => fahrt('strassenbahn') },
    { k: 'Kurier-Runde aufgeben', wenn: () => !!(A && A.a7a && A.a7a.ku.runde) }, { k: 'Aufgeben', t: 'Telefon-Auftrag aufgeben', wenn: () => !!(A && A.a9 && A.a9.tf.auftrag) },
    { k: 'Zuschlagen', t: 'Kampf: zuschlagen' }, { k: 'Schießen (in Blickrichtung)', t: 'Kampf: schießen' }, { k: 'Nachladen', t: 'Kampf: nachladen' }, { k: 'Werfen (in Blickrichtung)', t: 'Kampf: werfen' },
    { k: { pre: 'Wählen: ', block: 'Schusswaffen' } }, { k: { pre: 'Wählen: ', block: 'Wurfwaffen' } }, { k: 'Waffe weg (Faust)' },
    { k: { pre: 'Geldbörse aufheben', block: 'Nahkampf' } }, { k: 'Durchwühlen (Ding hier)', t: 'Durchwühlen' },
    { k: 'Sturmhaube auf' }, { k: 'Sturmhaube ab' }, { k: 'Eine rauchen' },
  ];
  const alleKnoepfe = () => [...document.querySelectorAll('#uiFenster button, #devknoepfe button')];
  const blockTitel = b => { for (let d = b.parentElement; d; d = d.parentElement) { const h = d.querySelector(':scope > b'); if (h) return h.textContent; } return ''; };
  function knoepfe(k) { const L = alleKnoepfe(); if (typeof k === 'string') { const b = L.find(x => x.textContent === k); return b ? [b] : []; }
    return L.filter(x => x.textContent.startsWith(k.pre) && (!k.block || blockTitel(x).includes(k.block))); }
  function pruefeTabelle() { const fehlt = []; for (const liste of [...Object.values(AN), UNTERWEGS]) for (const a of liste) if (!knoepfe(a.k).length) fehlt.push(typeof a.k === 'string' ? a.k : a.k.pre + '… (' + a.k.block + ')'); return [...new Set(fehlt)]; }

  // ---------- Rückmeldung: Meldungen der Proben vorher/nachher ----------
  function meldungen() { const r = {};
    for (const n of ['betriebe', 'schaden', 'autoklau', 'autohaendler', 'leben', 'nahkampf', 'schuss', 'wurf', 'inventar', 'polizei2', 'rennen', 'kampfreaktion']) { const T = teil(n); if (T && typeof T.meldung === 'function') try { r[n] = String(T.meldung() || ''); } catch (e) {} }
    if (A) for (const [k, v] of Object.entries(A)) if (v && typeof v.meldung === 'function') try { r['A' + k] = String(v.meldung() || ''); } catch (e) {}
    return r; }
  const bar = () => { const T = ge && ge.g.stand('sp:bar'); return T ? T.s + T.w : 0; };
  function ausfuehren(e) {
    const b = e.knopf; if (!b || !b.isConnected) return { ok: false, text: 'Knopf fehlt' };
    const m0 = meldungen(), g0 = bar(), seiteEl = b.closest('.ui-seite'), t0 = seiteEl ? seiteEl.innerText : '';
    if (GEGEN !== 'aktion') b.click();
    const m1 = meldungen(), g1 = bar(), neu = Object.keys(m1).filter(k => m1[k] && m1[k] !== m0[k]).map(k => m1[k]);
    let text = neu.join(' · ');
    if (!text && seiteEl) { const a = t0.split('\n'), z = seiteEl.innerText.split('\n').filter(l => l && !a.includes(l)); text = z.slice(-1)[0] || ''; }
    if (g1 !== g0) text = (text ? text + ' · ' : '') + (g1 > g0 ? '+' : '−') + dm(Math.abs(g1 - g0));
    melde(text || e.t + ' …');
    if (!text && seiteEl) setTimeout(() => { const a = t0.split('\n'), z = seiteEl.innerText.split('\n').filter(l => l && !a.includes(l)); if (z.length) melde(z.slice(-1)[0]); }, 400);   // Proben, die ihren Zettel erst beim nächsten Zeichnen schreiben
    return { ok: true, text, knopf: b.textContent };
  }

  // ---------- Oberfläche ----------
  const css = document.createElement('style');
  css.textContent = `.sp-kasten{position:fixed;z-index:30;background:rgba(239,233,220,.94);color:#2b2620;border:1.5px solid #2b2620;border-radius:3px;box-shadow:2px 3px 0 rgba(43,38,32,.35);font:13px/1.35 system-ui,sans-serif;padding:6px 9px}
#spielLeiste{top:12px;right:12px;width:300px}#spielLeiste .z{display:flex;justify-content:space-between;gap:8px}#spielLeiste .geld{font-size:20px;font-weight:700;letter-spacing:.02em}
#spielLeiste .stern{color:#b3261e;letter-spacing:.1em}#spielLeiste .klein{font-size:11px;color:#5a5248}
#spielZiel{top:12px;left:12px;max-width:340px;display:none}#spielZiel .pfeil{display:inline-block;font-weight:700;font-size:18px;width:20px;text-align:center}
#spielMenue{left:50%;transform:translateX(-50%);bottom:150px;width:440px;max-height:52vh;overflow:auto;display:none;padding:6px 0}
#spielMenue .kopf{padding:2px 10px 4px;font-weight:700;border-bottom:1px solid #b9ae9a}#spielMenue .gr{padding:4px 10px 0;font-size:11px;color:#5a5248;text-transform:uppercase;letter-spacing:.06em}
#spielMenue .e{padding:3px 10px;cursor:pointer}#spielMenue .e.an{background:#2b2620;color:#efe9dc}#spielMenue .fuss{padding:4px 10px 0;font-size:11px;color:#5a5248;border-top:1px solid #b9ae9a;margin-top:4px}
#spielMeldung{left:50%;transform:translateX(-50%);top:68px;max-width:600px;display:none;text-align:center}`;
  document.head.appendChild(css);
  const box = (id) => { const d = document.createElement('div'); d.id = id; d.className = 'sp-kasten'; document.body.appendChild(d); return d; };
  const LEISTE = box('spielLeiste'), ZIEL = box('spielZiel'), MENUE = box('spielMenue'), MELD = box('spielMeldung');
  let meldBis = 0;
  function melde(t, s = 5) { MELD.textContent = t; MELD.style.display = 'block'; meldBis = performance.now() + s * 1000; }

  // ---------- Entwickler-Fenster verstecken (Taste U) ----------
  const DEV_IDS = ['uiFenster', 'dev', 'kopf', 'ort', 'mess', 'soll'];   // Titel, Feld, Messwerte und Soll-Text der Sprungpunkte sind Entwickler-Angaben
  let devAn = false;
  const devCss = document.createElement('style'); devCss.textContent = 'body.sp-dev-aus ' + DEV_IDS.map(id => '#' + id).join(',body.sp-dev-aus ') + '{display:none!important}'; document.head.appendChild(devCss);   // gegen spätere Inline-Stile des Motors (z. B. Soll-Text nach einem Sprung)
  function devZeigen(an) { devAn = an; document.body.classList.toggle('sp-dev-aus', !an);
    const F = document.getElementById('uiFenster'); if (an && F) F.classList.remove('zu'); ZIEL.style.top = an ? '128px' : '12px'; }
  devZeigen(false);

  // ---------- Menü ----------
  const menue = { offen: false, eintraege: [], sel: 0, art: 'hier' };
  function hierEintraege() {
    // Laden-Knöpfe der Proben wirken auf den Laden, den die Wirtschaft „hier“ nennt (wi.hier, bis 12 m) – nur dieser Laden steht im Menü (eine Wahrheit)
    const H = wi && wi.hier ? wi.hier() : null;
    const E = [], gesehen = new Set(), naehe = ORTE.filter(o => abst(o) <= o.r && (!o.L || (H && o.L === H.id) || o.art === 'werkstatt')).sort((a, b) => abst(a) - abst(b));
    const dazu = (a, gruppe) => { for (const b of knoepfe(a.k)) { if (gesehen.has(b)) continue; gesehen.add(b); E.push({ t: (typeof a.k === 'string' ? (a.t || a.k) : b.textContent), knopf: b, gruppe }); } };
    const titel = [];
    for (const o of naehe) { const liste = [...(AN[o.art] || []), ...(o.waffen ? AN.waffen : []), ...(ueberfallbar(o) ? AN.laden : [])]; if (!liste.length) continue;
      if (titel.length < 2) titel.push(o.name + (o.L && !offen(o) ? ' (zu)' : '')); for (const a of liste) dazu(a, 'Hier: ' + o.name); }
    for (const a of UNTERWEGS) if (!a.wenn || a.wenn()) dazu(a, 'Unterwegs');
    E.push({ t: rundeAn ? 'Geführte Runde beenden' : 'Geführte Runde starten', tue: () => runde(!rundeAn), gruppe: 'Spiel' });
    E.push({ t: 'Ort suchen …', tue: () => suchMenue(), bleibt: true, gruppe: 'Spiel' });
    if (ziel && !rundeAn) E.push({ t: 'Ziel löschen', tue: () => { ziel = null; }, gruppe: 'Spiel' });
    return { E, titel: titel.length ? titel.join(' · ') : 'Nichts in der Nähe' };
  }
  function suchMenue() { const E = ['kiosk', 'werkstatt', 'autohaendler', 'waffen', 'krankenhaus', 'apotheke', 'imbiss', 'klamotten', 'troedel', 'bank', 'telefon', 'haltestelle', 'bahnhalt', 'treff', 'innen']
    .map(a => ({ t: ART_NAME[a], tue: () => { const o = naechster(a); ziel = o ? { o, art: a } : null; melde(o ? 'Ziel: ' + ART_NAME[a] + ' – ' + o.name : 'Kein Ort gefunden'); }, gruppe: 'Nächsten Ort zeigen' }));
    menue.eintraege = E; menue.sel = 0; menue.titel = 'Ort suchen'; zeichneMenue(); }
  function menueAuf() { if (window.__taste) for (const k in window.__taste) window.__taste[k] = 0;
    const h = hierEintraege(); menue.eintraege = h.E; menue.titel = h.titel; menue.sel = 0; menue.offen = true; MENUE.style.display = 'block'; zeichneMenue(); }
  function menueZu() { menue.offen = false; MENUE.style.display = 'none'; }
  function zeichneMenue() { let g = null, h = '<div class="kopf">' + esc(menue.titel) + '</div>';
    menue.eintraege.forEach((e, i) => { if (e.gruppe !== g) { g = e.gruppe; h += '<div class="gr">' + esc(g) + '</div>'; } h += '<div class="e' + (i === menue.sel ? ' an' : '') + '" data-i="' + i + '">' + (i < 9 ? (i + 1) + ' · ' : '') + esc(e.t) + '</div>'; });
    h += '<div class="fuss">W/S wählen · L oder Enter ausführen · Esc zu</div>'; MENUE.innerHTML = h;
    const an = MENUE.querySelector('.e.an'); if (an) an.scrollIntoView({ block: 'nearest' }); }
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  MENUE.addEventListener('click', ev => { const e = ev.target.closest('.e'); if (e) { menue.sel = +e.dataset.i; waehle(); } });
  function waehle() { const e = menue.eintraege[menue.sel]; if (!e) return null; let r;
    if (e.tue) { r = e.tue(); if (!e.bleibt) menueZu(); return r || { ok: true, text: e.t }; }
    r = ausfuehren(e); menueZu(); return r; }
  addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.code === 'KeyU') { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) devZeigen(!devAn); return; }
    if (menue.offen) { e.stopImmediatePropagation(); e.preventDefault(); const n = menue.eintraege.length;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { menue.sel = (menue.sel - 1 + n) % n; zeichneMenue(); }
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') { menue.sel = (menue.sel + 1) % n; zeichneMenue(); }
      else if (!e.repeat && (e.code === 'KeyL' || e.code === 'Enter' || e.code === 'Space')) waehle();
      else if (!e.repeat && /^Digit[1-9]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (i < n) { menue.sel = i; waehle(); } }
      else if (e.code === 'Escape' || e.code === 'Backspace') menueZu();
      return; }
    if (e.code === 'KeyL' && !e.repeat) { e.stopImmediatePropagation(); e.preventDefault(); menueAuf(); }
  }, true);
  addEventListener('keyup', e => { if (menue.offen && window.__taste) window.__taste[e.code] = 0; }, true);

  // ---------- Geführte Runde (5 Schritte, Texte Platzhalter) ----------
  let rundeAn = false, schritt = 0, basis = null, fertig = false, ziel = null;
  const zaehler = () => ({ kurier: A && A.a7a ? A.a7a.ku.z.fertig : 0, geklaut: ak ? ak.AK.z.geklaut : 0, rep: sc ? sc.SC.z.reparaturen : 0, ueberfall: be ? be.b.z.ueberfaelle : 0 });
  const fahndung = () => (pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0);
  const imAutoJetzt = () => (window.__auto ? window.__auto() : null);
  const SCHRITTE = [
    { t: '[Platzhalter] Hol dir am Kiosk eine Kurier-Runde (L) und bring alle Päckchen weg.', ziel: () => kurierZiel() || naechster('kiosk', { offen: true }), fertig: z => z.kurier > basis.kurier },
    { t: '[Platzhalter] Klau dir ein Auto: an einen parkenden Wagen gehen und F drücken.', ziel: () => null, fertig: z => z.geklaut > basis.geklaut },
    { t: '[Platzhalter] Bring den Wagen in die Werkstatt und lass ihn richten (L).', ziel: () => naechster('werkstatt', { offen: true }),
      fertig: z => z.rep > basis.rep || (() => { const c = imAutoJetzt(), o = naechster('werkstatt'); return !!(c && o && abst(o) <= 30 && (c.zustand === undefined || c.zustand >= 100)); })() },
    { t: '[Platzhalter] Überfall auf einen Laden (L, 7 s dableiben), dann der Polizei entkommen.', ziel: () => (basis.ueberfallDa ? null : naechster('laden', { offen: true, eindeutig: true })),
      fertig: z => { if (z.ueberfall > basis.ueberfall && !basis.ueberfallDa) { basis.ueberfallDa = performance.now(); basis.gesucht = false; }
        if (!basis.ueberfallDa) return false; if (fahndung() > 0) basis.gesucht = true; return fahndung() === 0 && (basis.gesucht || performance.now() - basis.ueberfallDa > 60000); } },
    { t: '[Platzhalter] Geh in ein Haus mit Innenraum.', ziel: () => naechster('innen'), fertig: () => !!(IN && IN.spielerDrinnen && IN.spielerDrinnen()) },
  ];
  function kurierZiel() { const R = A && A.a7a && A.a7a.ku.runde; if (!R || !R.ziele) return null; const z = R.ziele[R.i]; if (!z) return null;
    if (Array.isArray(z)) return { name: 'Kurier-Ziel ' + (R.i + 1) + '/' + R.ziele.length, x: z[1], y: z[2] };
    if (typeof z === 'object' && isFinite(z.x)) return { name: 'Kurier-Ziel ' + (R.i + 1) + '/' + R.ziele.length, x: z.x, y: z.y };
    const T = ((D.k3ku && D.k3ku.tueren) || []).find(t => t[0] === (z.tuer || z.id || z)); return T ? { name: 'Kurier-Ziel ' + (R.i + 1) + '/' + R.ziele.length, x: T[1], y: T[2] } : null; }
  function runde(an) { rundeAn = an; fertig = false; schritt = 0; basis = Object.assign(zaehler(), {}); if (an) { ziel = null; melde('Geführte Runde: Schritt 1 von ' + SCHRITTE.length); } else melde('Geführte Runde beendet'); }
  function rundeSchritt() { if (!rundeAn || fertig) return; const S = SCHRITTE[schritt]; if (!S) return;
    if (S.fertig(zaehler())) { schritt++; basis = Object.assign(zaehler(), {}); if (schritt >= SCHRITTE.length) { fertig = true; melde('[Platzhalter] Runde geschafft. Jetzt frei spielen.', 8); } else melde('Schritt ' + schritt + ' geschafft. Weiter mit Schritt ' + (schritt + 1) + '.'); } }

  // ---------- Leiste und Ziel zeichnen ----------
  const uhr = () => { const t = W.uhr.t; return String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0'); };
  const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  function zeichne() {
    const T = ge && ge.g.stand('sp:bar'), K = ge && ge.g.stand('sp:konto'), f = fahndung(), L = le && le.L;
    const leben = L ? Math.round(100 * L.leben / ((L.R && L.R.leben_max) || 100)) : null, c = imAutoJetzt();
    const tag = W.uhr.wochentag !== undefined ? TAGE[W.uhr.wochentag] : '';
    let h = '<div class="z"><span class="geld">' + dm(T ? T.s + T.w : 0) + '</span><span>' + tag + ' ' + uhr() + '</span></div>';
    h += '<div class="z"><span>Fahndung <span class="stern">' + (f ? '★'.repeat(f) : '–') + '</span></span><span>Leben ' + (leben === null ? '–' : leben + ' %') + '</span></div>';
    if (c) h += '<div class="z"><span>Wagen ' + Math.round(c.zustand !== undefined ? c.zustand : 100) + ' %' + (c.kaputt ? ' (Motor aus)' : '') + '</span><span>' + Math.round(Math.abs(c.v || 0) * 3.6) + ' km/h</span></div>';
    if (K && K.s) h += '<div class="klein">Konto ' + dm(K.s) + '</div>';
    const ku = A && A.a7a && A.a7a.ku.runde; if (ku) h += '<div class="klein">Kurier: Päckchen ' + (ku.i + 1) + ' von ' + ku.ziele.length + '</div>';
    if (be && be.b.lauf) h += '<div class="klein">Überfall läuft – dableiben!</div>';
    const n = ORTE.filter(o => abst(o) <= o.r).sort((a, b) => abst(a) - abst(b))[0];
    h += '<div class="klein">' + (n ? '<b>L</b> – ' + esc(n.name) : '<b>L</b> Aktion · <b>U</b> Entwickler') + '</div>';
    LEISTE.innerHTML = h;
    rundeSchritt();
    const S = rundeAn && !fertig ? SCHRITTE[schritt] : null, o = S ? S.ziel() : (ziel ? ziel.o : null);
    if (S || o) { let z = S ? '<b>Runde ' + (schritt + 1) + '/' + SCHRITTE.length + '</b> ' + esc(S.t) : '';
      if (o) { const dx = o.x - W.spieler.x, dz = o.y - W.spieler.y, b = Math.atan2(dx, -dz), kam = window.__kam, rel = b - (kam ? kam.gier : 0);
        z += (z ? '<br>' : '') + 'Ziel: ' + esc(o.name) + ' · ' + Math.round(Math.hypot(dx, dz)) + ' m <span class="pfeil" style="transform:rotate(' + rel.toFixed(3) + 'rad)">↑</span>'; }
      ZIEL.innerHTML = z; ZIEL.style.display = 'block'; } else ZIEL.style.display = 'none';
    if (MELD.style.display === 'block' && performance.now() > meldBis) MELD.style.display = 'none';
  }
  setInterval(zeichne, 250); zeichne();
  melde('[Platzhalter] Willkommen in der Stadt. L: Aktionen und geführte Runde · F: ein- und aussteigen · U: Entwickler', 10);

  // ---------- Schnittstelle (auch für den Test test/k3-spielfassung-welt.cjs) ----------
  const arten = () => { const c = {}; for (const a of ['kiosk', 'werkstatt', 'autohaendler', 'waffen', 'krankenhaus', 'apotheke', 'telefon', 'haltestelle', 'bahnhalt', 'innen', 'laden', 'treff']) c[a] = ORTE.filter(o => passt(o, a)).length; return c; };
  function hinTest(o, auto) { D.orte.push({ n: 'Test: Spielfassung – ' + o.name, x: o.x, z: o.y, blick: 0 }); window.__sprung(D.orte.length - 1); D.orte.pop(); if (auto && window.__autoHer) window.__autoHer(); }
  function tueTest(t) { menueAuf(); const i = menue.eintraege.findIndex(e => e.t.startsWith(t)); if (i < 0) { const alle = menue.eintraege.map(e => e.t); menueZu(); return { ok: false, text: 'kein Eintrag ' + t, alle }; } menue.sel = i; return waehle(); }
  const S = { ORTE, AN, UNTERWEGS, pruefeTabelle, arten, naechster, hinTest, tueTest, menueAuf, menueZu, runde, rundeStand: () => ({ an: rundeAn, i: schritt, fertig }), devZeigen, zeichne };
  window.__spiel = () => S;
})();
