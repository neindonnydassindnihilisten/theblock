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
  // eindeutig: an der Tür nennt wi.hier genau diesen Laden – kein anderer Laden hat Tür oder Mitte näher als 14 m (wi.hier misst bis 12 m beides)
  const eindeutig = o => !o.L || !((D.k3w && D.k3w.laeden) || []).some(l => l.id !== o.L && Math.min(Math.hypot(l.x - o.x, l.y - o.y), l.tuer ? Math.hypot(l.tuer[0] - o.x, l.tuer[1] - o.y) : Infinity) < 14);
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
  // Look nach dem UI-Entwurf „Buntstift wie die Welt“ (UI-Entwurf 3 im Ordner „Generierte Visuals/art/ui“ des Projektinhabers; Auswahl des Kollegen 03.12.): Karopapier, Bleistiftrand, Handschrift – Platzhalter in Code, keine Bilder
  const HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  css.textContent = `.sp-kasten{position:fixed;z-index:30;background-color:#f4efe3;background-image:linear-gradient(rgba(110,130,160,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(110,130,160,.16) 1px,transparent 1px);background-size:13px 13px;
color:#2b2620;border:2px solid #3a332b;border-radius:5px 9px 6px 10px;box-shadow:2px 3px 0 rgba(43,38,32,.3);font:13px/1.35 system-ui,sans-serif;padding:6px 10px}
.sp-hand{font-family:${HAND}}
#spielLeiste{top:12px;right:12px;width:270px;transform:rotate(.6deg)}#spielLeiste .z{display:flex;justify-content:space-between;align-items:center;gap:8px}
#spielLeiste .geld{font:700 30px/1.1 ${HAND};letter-spacing:.02em}#spielLeiste .buendel{display:inline-block;width:34px;height:18px;margin-left:6px;vertical-align:middle;background:#a9b58a;border:1.5px solid #3a332b;border-radius:2px;box-shadow:2px -2px 0 #c4cca6,4px -4px 0 #a9b58a}
#spielLeiste .blau{display:inline-block;width:16px;height:14px;margin:0 2px;border:1.5px solid #3a332b;border-radius:8px 8px 2px 2px;background:#cfc9bc}#spielLeiste .blau.an{background:#d33b2c;animation:spBlink .6s infinite alternate}#spielLeiste .blau.an:nth-child(even){background:#2f6fd0}
@keyframes spBlink{from{opacity:1}to{opacity:.45}}
#spielLeiste .balken{height:9px;border:1.5px solid #3a332b;border-radius:2px;background:#e8e1d2;flex:1}#spielLeiste .balken i{display:block;height:100%;background:#c0392b}#spielLeiste .balken.w i{background:#6f8aa8}
#spielLeiste .klein{font-size:11px;color:#5a5248;margin-top:2px}#spielLeiste .lab{font:15px ${HAND};min-width:52px}
#spielHandy{top:12px;left:12px;width:92px;height:150px;padding:0;background:#4b4f52;background-image:none;border-radius:16px 16px 12px 12px;transform:rotate(-2deg)}
#spielHandy .lcd{margin:22px 10px 0;height:46px;background:#a9c08a;border:2px solid #2b2620;border-radius:4px;text-align:center;font:700 20px/1.2 ${HAND};color:#1f2a1a;padding-top:2px}#spielHandy .lcd small{display:block;font-size:12px;font-weight:400;line-height:1}
#spielHandy .tasten{margin:8px 14px 0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px}#spielHandy .tasten i{height:9px;background:#7b8084;border-radius:3px}
#spielZiel{top:172px;left:12px;max-width:330px;display:none;transform:rotate(-.5deg)}#spielZiel .pfeil{display:inline-block;font-weight:700;font-size:26px;width:28px;text-align:center;color:#c0392b;vertical-align:middle}#spielZiel .weit{font:700 18px ${HAND}}
#spielWaffe{right:12px;bottom:12px;width:190px;transform:rotate(-.8deg)}#spielWaffe .n{font:700 20px ${HAND}}#spielWaffe .m{font:15px ${HAND};color:#5a5248}
#spielMenue{left:50%;transform:translateX(-50%) rotate(-.4deg);bottom:150px;width:460px;max-height:52vh;overflow:auto;display:none;padding:6px 0}
#spielMenue .kopf{padding:2px 12px 4px;font:700 18px ${HAND};border-bottom:1.5px solid #3a332b}#spielMenue .gr{padding:5px 12px 0;font:13px ${HAND};color:#5a5248}
#spielMenue .e{padding:3px 12px;cursor:pointer}#spielMenue .e.an{background:#3a332b;color:#f4efe3}#spielMenue .fuss{padding:4px 12px 0;font-size:11px;color:#5a5248;border-top:1px solid #b9ae9a;margin-top:4px}
#spielMenue.drinnen{left:0;top:0;bottom:auto;width:100vw;height:100vh;max-height:none;transform:none;border:0;border-radius:0;box-shadow:none;padding:0;background-size:cover;background-position:center;overflow:hidden}
#spielMenue.drinnen .dr-liste{position:absolute;right:4vw;bottom:6vh;width:420px;max-height:60vh;overflow:auto;background:#f4efe3;border:2px solid #3a332b;border-radius:5px 9px 6px 10px;box-shadow:3px 4px 0 rgba(43,38,32,.35);padding:6px 0;transform:rotate(-.6deg)}
#spielMenue.drinnen .dr-blatt{position:absolute;left:10vw;top:30vh;font:700 46px "Bradley Hand","Segoe Print",cursive;color:#3a332b;transform:rotate(-2deg)}#spielMenue .leer{padding:3px 12px;color:#5a5248}
body.sp-drinnen #spielEingang,body.sp-drinnen #spielMarken,body.sp-drinnen #spielMini,body.sp-drinnen #spielHandy,body.sp-drinnen #spielWaffe,body.sp-drinnen #spielZiel,body.sp-drinnen #spielHand,body.sp-drinnen #spielTuerNamen{display:none!important}
#spielMeldung{left:50%;transform:translateX(-50%) rotate(.5deg);top:68px;max-width:600px;display:none;text-align:center;background-color:#f6e7a1;font:16px ${HAND}}
body:not(.sp-hilfe-an) #hilfe{display:none!important}body.sp-hilfe-an #hilfe{left:50%!important;top:70px!important;bottom:auto!important;transform:translateX(-50%);z-index:35}`;
  document.head.appendChild(css);
  const box = (id) => { const d = document.createElement('div'); d.id = id; d.className = 'sp-kasten'; document.body.appendChild(d); return d; };
  const LEISTE = box('spielLeiste'), ZIEL = box('spielZiel'), MENUE = box('spielMenue'), MELD = box('spielMeldung'), HANDY = box('spielHandy'), WAFFE = box('spielWaffe');
  HANDY.innerHTML = '<div class="lcd"></div><div class="tasten">' + '<i></i>'.repeat(9) + '</div>';
  let meldBis = 0;
  function melde(t, s = 5) { MELD.textContent = t; MELD.style.display = 'block'; meldBis = performance.now() + s * 1000; }

  // ---------- Entwickler-Fenster verstecken (Taste U) ----------
  const DEV_IDS = ['uiFenster', 'dev', 'kopf', 'ort', 'mess', 'soll'];   // Titel, Feld, Messwerte und Soll-Text der Sprungpunkte sind Entwickler-Angaben
  let devAn = false;
  const devCss = document.createElement('style'); devCss.textContent = 'body.sp-dev-aus ' + DEV_IDS.map(id => '#' + id).join(',body.sp-dev-aus ') + '{display:none!important}'; document.head.appendChild(devCss);   // gegen spätere Inline-Stile des Motors (z. B. Soll-Text nach einem Sprung)
  function devZeigen(an) { devAn = an; document.body.classList.toggle('sp-dev-aus', !an);
    const F = document.getElementById('uiFenster'); if (an && F) F.classList.remove('zu'); ZIEL.style.top = an ? '240px' : '172px'; }
  devZeigen(false);

  // ---------- Menü ----------
  const menue = { offen: false, eintraege: [], sel: 0, art: 'hier' };
  function hierEintraege() {
    // Laden-Knöpfe der Proben wirken auf den Laden, den die Wirtschaft „hier“ nennt (wi.hier, bis 12 m) – nur dieser Laden steht im Menü (eine Wahrheit)
    const H = wi && wi.hier ? wi.hier() : null;
    const E = [], gesehen = new Set(), naehe = ORTE.filter(o => o.L ? ((H && o.L === H.id) || (o.art === 'werkstatt' && abst(o) <= o.r)) : abst(o) <= o.r).sort((a, b) => abst(a) - abst(b));   // Laden: genau der, den wi.hier nennt (Tür oder Mitte bis 12 m)
    const dazu = (a, gruppe) => { for (const b of knoepfe(a.k)) { if (gesehen.has(b)) continue; gesehen.add(b); E.push({ t: (typeof a.k === 'string' ? (a.t || a.k) : b.textContent), knopf: b, gruppe }); } };
    const titel = []; let ortArt = null;
    for (const o of naehe) { const liste = [...(AN[o.art] || []), ...(o.waffen ? AN.waffen : []), ...(ueberfallbar(o) ? AN.laden : [])]; if (!liste.length) continue;
      if (!ortArt) ortArt = o.waffen ? 'waffen' : o.art;   // Ladenart für das Ladenbild (Bilder-Schicht)
      if (titel.length < 2) titel.push(o.name + (o.L && !offen(o) ? ' (zu)' : '')); for (const a of liste) dazu(a, 'Hier: ' + o.name); }
    for (const a of UNTERWEGS) if (!a.wenn || a.wenn()) dazu(a, 'Unterwegs');
    // MH-M M1c Anfang (Strang M, Auftrag 2026-12-09-0718-m1c): mit der Aktionsschicht (MH_M=1) stehen hier ihre Angebote statt der Entwickler-Knöpfe (Bauzettel M1, Abschnitt 1)
    if (window.__aktionenEintraege) { const AE = window.__aktionenEintraege(); if (AE) { E.length = 0; E.push(...AE); } }
    // MH-M M1c Ende
    E.push({ t: rundeAn ? 'Geführte Runde beenden' : 'Geführte Runde starten', tue: () => runde(!rundeAn), gruppe: 'Spiel' });
    E.push({ t: 'Ort suchen …', tue: () => suchMenue(), bleibt: true, gruppe: 'Spiel' });
    E.push({ t: document.body.classList.contains('sp-hilfe-an') ? 'Steuerung verbergen' : 'Steuerung zeigen', tue: () => { document.body.classList.toggle('sp-hilfe-an'); }, gruppe: 'Spiel' });
    // Schnellwahl (Bauzettel Spiel-UI, Punkt 7): die nächsten Orte je Art mit Metern – Wählen setzt das Ziel
    const SW = ['kiosk', 'werkstatt', 'waffen', 'apotheke', 'krankenhaus', 'haltestelle', 'autohaendler', 'telefon'].map(a => [a, naechster(a)]).filter(q => q[1]).sort((x, y) => abst(x[1]) - abst(y[1]));
    const sw = SW.map(([a, o]) => ({ t: ART_NAME[a] + ': ' + o.name + ' · ' + Math.round(abst(o)) + ' m', tue: () => zielSetzen(o), gruppe: 'Ziel setzen (nächster Ort)' }));
    const hier = E.filter(e => /^(Hier|Aktion)/.test(e.gruppe)).length;   /* MH-M M1c: auch Einträge der Aktionsschicht */ E.splice(0, 0, ...sw); E.sel0 = hier ? sw.length : 0;
    if (ziel) E.push({ t: 'Ziel löschen', tue: () => { ziel = null; }, gruppe: 'Spiel' });
    return { E, titel: titel.length ? titel.join(' · ') : 'Nichts in der Nähe', ortArt };
  }
  function suchMenue() { const E = ['kiosk', 'werkstatt', 'autohaendler', 'waffen', 'krankenhaus', 'apotheke', 'imbiss', 'klamotten', 'troedel', 'bank', 'telefon', 'haltestelle', 'bahnhalt', 'treff', 'innen']
    .map(a => ({ t: ART_NAME[a], tue: () => { const o = naechster(a); ziel = o ? { o, art: a } : null; melde(o ? 'Ziel: ' + ART_NAME[a] + ' – ' + o.name : 'Kein Ort gefunden'); }, gruppe: 'Nächsten Ort zeigen' }));
    menue.eintraege = E; menue.sel = 0; menue.titel = 'Ort suchen'; menue.ortArt = null; zeichneMenue(); }
  function menueAuf() { if (window.__taste) for (const k in window.__taste) window.__taste[k] = 0;
    const h = hierEintraege(); menue.eintraege = h.E; menue.titel = h.titel; menue.ortArt = h.ortArt; menue.sel = h.E.sel0 || 0; menue.offen = true; MENUE.style.display = 'block'; zeichneMenue(); }
  function menueZu() { menue.betrag = null; /* MH-M U1b */ menue.offen = false; MENUE.style.display = 'none'; if (menue.drinnen) { menue.drinnen = null; MENUE.classList.remove('drinnen'); document.body.classList.remove('sp-drinnen'); MENUE.style.backgroundImage = ''; delete MENUE.dataset.laden; delete MENUE.dataset.bild; } }
  // Drinnen-Ansicht (Auftrag 2026-12-03-2135-boden-zugaenge, Taste O in spiel_zugang.js): dieselben „Hier“-Einträge wie das Menü L – sie wirken auf den Laden, den wi.hier nennt;
  // spiel_zugang.js öffnet erst, wenn wi.hier genau diesen Laden nennt (F82: Menü und Knopf meinen denselben Laden)
  function drinnenAuf(L, art, name, bild) { if (window.__taste) for (const k in window.__taste) window.__taste[k] = 0;
    const h = hierEintraege(), o = ORTE.find(q => q.L === L), gr = 'Hier: ' + (o ? o.name : name); menue.eintraege = h.E.filter(e => e.gruppe === gr || (window.__aktionenEintraege && e.gruppe === 'Aktion · [Hier]' && e.ziel === L));   /* MH-M M1c: drinnen nur die Angebote der Aktionsschicht an genau diesem Laden (F82) */ menue.titel = name; menue.ortArt = null; menue.sel = 0; menue.offen = true;   // nur die Einträge dieses Ladens (nicht Telefon oder Haltestelle daneben)
    menue.drinnen = { L, bild, name }; MENUE.classList.add('drinnen'); document.body.classList.add('sp-drinnen'); MENUE.dataset.laden = L; MENUE.dataset.bild = bild;
    const B = typeof D !== 'undefined' && D.spielBild ? D.spielBild[bild] : null; MENUE.style.backgroundImage = B ? 'url(' + B + ')' : 'linear-gradient(rgba(110,130,160,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(110,130,160,.16) 1px,transparent 1px)';
    MENUE.style.backgroundColor = '#efe6d2'; if (!B) MENUE.style.backgroundSize = '13px 13px'; else MENUE.style.backgroundSize = '';
    MENUE.style.display = 'block'; zeichneMenue(); }
  // Bilder (Auftrag 2026-12-03-2003-bilder-einbauen): Ladenbild unter dem Kopf und kleine Bilder an Einträgen kommen aus spiel_bilder.js, wenn gebaut
  // MH-M U1b Anfang (Strang M, Auftrag 2026-12-09-1019-u1b, Bauzettel docs/plan/bauzettel-betrag-mh.md; Wunsch 09.12., 09:41: „simples Menü zum anpassen wäre gut“)
  // Betragszeile im Menü L: W/S bzw. Pfeile ± Schritt, A/D ± 100 DM, Q höchstens, Enter/L ausführen, Esc zurück zur Liste. Grenzen kommen aus der Aktionsschicht (Kerne), ob es geht, sagt der Kern.
  const BG_ = (() => { const q = new URLSearchParams(location.search).get('betragGegenprobe') || ''; return { art: q }; })();
  const dmB = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  function betragAuf(e) { const g = e.betrag.grenzen(); menue.betrag = { e, pf: g.start, start: g.start, g, liste: menue.eintraege, sel: menue.sel, titel: menue.titel }; zeichneMenue(); }
  function betragZu() { const b = menue.betrag; if (!b) return; menue.betrag = null; menue.sel = b.sel; menue.titel = b.titel; zeichneMenue(); }
  function betragSchritt(d) { const b = menue.betrag; if (!b) return; b.g = b.e.betrag.grenzen(); b.pf = Math.min(b.g.max, Math.max(b.g.min, b.pf + d)); zeichneMenue(); }
  function betragHoechst() { const b = menue.betrag; if (!b) return; b.g = b.e.betrag.grenzen(); b.pf = b.g.max; zeichneMenue(); }
  function betragOk() { const b = menue.betrag; if (!b) return; menue.betrag = null; menueZu(); b.e.betrag.tue(BG_.art === 'buchung' ? b.start : b.pf); }
  function zeichneBetrag() { const b = menue.betrag, g = b.g;
    const zeile = (k, t) => '<div class="bz" style="padding:3px 12px;cursor:pointer" data-b="' + k + '">' + esc(t) + '</div>';
    MENUE.innerHTML = '<div class="kopf">' + esc(b.e.betrag.titel) + '</div><div class="betrag" data-pf="' + b.pf + '" style="padding:6px 12px;font:700 26px ' + "'Bradley Hand','Segoe Print',cursive" + '">' + esc(dmB(b.pf)) + '</div>'
      + '<div class="gr">höchstens ' + esc(dmB(g.hoechst)) + ' · Schritt ' + esc(dmB(g.schritt)) + '</div>'
      + zeile('ok', 'Ausführen (Enter)') + zeile('+schritt', '+ ' + dmB(g.schritt) + ' (W)') + zeile('-schritt', '− ' + dmB(g.schritt) + ' (S)') + zeile('+gross', '+ ' + dmB(g.gross) + ' (D)') + zeile('-gross', '− ' + dmB(g.gross) + ' (A)')
      + zeile('max', 'Höchstens (Q)') + zeile('zurueck', 'Zurück (Esc)')
      + '<div class="fuss">W/S ± ' + esc(dmB(g.schritt)) + ' · A/D ± ' + esc(dmB(g.gross)) + ' · Q höchstens · Enter ausführen · Esc zurück</div>'; }
  function betragTaste(e) { const g = menue.betrag.g, c = e.code;
    if (c === 'KeyW' || c === 'ArrowUp') betragSchritt(g.schritt); else if (c === 'KeyS' || c === 'ArrowDown') betragSchritt(-g.schritt);
    else if (c === 'KeyD' || c === 'ArrowRight') betragSchritt(g.gross); else if (c === 'KeyA' || c === 'ArrowLeft') betragSchritt(-g.gross);
    else if (c === 'KeyQ' && !e.repeat) betragHoechst();
    else if (!e.repeat && (c === 'Enter' || c === 'KeyL' || c === 'Space')) betragOk();
    else if (!e.repeat && (c === 'Escape' || c === 'Backspace')) { if (BG_.art === 'esc') menueZu(); else betragZu(); } }
  MENUE.addEventListener('click', ev => { const z = ev.target.closest('.bz'); if (!z || !menue.betrag || BG_.art === 'maus') return; ev.stopPropagation(); const g = menue.betrag.g, k = z.dataset.b;
    if (k === 'ok') betragOk(); else if (k === 'max') betragHoechst(); else if (k === 'zurueck') betragZu(); else betragSchritt((k[0] === '+' ? 1 : -1) * (k.slice(1) === 'gross' ? g.gross : g.schritt)); }, true);
  // MH-M U1b Ende
  function zeichneMenue() { if (menue.betrag) return zeichneBetrag();   /* MH-M U1b */ let g = null, h = '<div class="kopf">' + esc(menue.titel) + '</div>' + (window.__spielBildKopf && menue.ortArt ? window.__spielBildKopf(menue.ortArt) : '');
    const bildE = e => (window.__spielBildEintrag && !e.tue ? window.__spielBildEintrag(e) : '');
    menue.eintraege.forEach((e, i) => { if (e.gruppe !== g) { g = e.gruppe; h += '<div class="gr">' + esc(g) + '</div>'; } h += '<div class="e' + (i === menue.sel ? ' an' : '') + '" data-i="' + i + '">' + bildE(e) + (i < 9 ? (i + 1) + ' · ' : '') + esc(e.t) + '</div>'; });
    if (menue.drinnen) { if (!menue.eintraege.length) h += '<div class="leer">Hier gibt es gerade nichts zu tun.</div>';
      h += '<div class="fuss">W/S wählen · Enter ausführen · Esc oder O: raus</div>'; MENUE.innerHTML = (MENUE.dataset.bild === 'blatt' ? '<div class="dr-blatt">' + esc(menue.drinnen.name) + '</div>' : '') + '<div class="dr-liste">' + h + '</div>'; }
    else { h += '<div class="fuss">W/S wählen · L oder Enter ausführen · Esc zu</div>'; MENUE.innerHTML = h; }
    const an = MENUE.querySelector('.e.an'); if (an) an.scrollIntoView({ block: 'nearest' }); }
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  MENUE.addEventListener('click', ev => { const e = ev.target.closest('.e'); if (e) { menue.sel = +e.dataset.i; waehle(); } });
  function waehle() { const e = menue.eintraege[menue.sel]; if (!e) return null; let r;
    if (e.betrag) { betragAuf(e); return { ok: true, betrag: true }; }   /* MH-M U1b: Eintrag mit Betrag öffnet die Betragszeile */
    if (e.tue) { r = e.tue(); if (!e.bleibt) menueZu(); return r || { ok: true, text: e.t }; }
    r = ausfuehren(e); menueZu(); return r; }
  addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.code === 'KeyU') { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) devZeigen(!devAn); return; }
    if (menue.offen && menue.betrag) { e.stopImmediatePropagation(); e.preventDefault(); betragTaste(e); return; }   /* MH-M U1b */
    if (menue.offen) { e.stopImmediatePropagation(); e.preventDefault(); const n = menue.eintraege.length;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { menue.sel = (menue.sel - 1 + n) % n; zeichneMenue(); }
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') { menue.sel = (menue.sel + 1) % n; zeichneMenue(); }
      else if (!e.repeat && (e.code === 'KeyL' || e.code === 'Enter' || e.code === 'Space')) waehle();
      else if (!e.repeat && /^Digit[1-9]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (i < n) { menue.sel = i; waehle(); } }
      else if (e.code === 'Escape' || e.code === 'Backspace' || (e.code === 'KeyO' && menue.drinnen)) menueZu();
      return; }
    if (e.code === 'KeyL' && !e.repeat) { e.stopImmediatePropagation(); e.preventDefault(); menueAuf(); }
  }, true);
  addEventListener('keyup', e => { if (menue.offen && window.__taste) window.__taste[e.code] = 0; }, true);

  // ---------- Geführte Runde (5 Schritte, Texte Platzhalter) ----------
  let rundeAn = false, schritt = 0, basis = null, fertig = false, ziel = null;
  function zielSetzen(o) { ziel = o ? { o, art: o.art } : null; if (o) melde('Ziel: ' + o.name); }
  function aktuellesZiel() { if (ziel) return ziel.o; const S = rundeAn && !fertig ? SCHRITTE[schritt] : null; return S ? S.ziel() : null; }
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
    HANDY.querySelector('.lcd').innerHTML = uhr() + '<small>' + tag + '</small>';
    const blau = n => '<i class="blau' + (n <= f ? ' an' : '') + '"></i>';
    let h = '<div class="z"><span class="geld">DM ' + (T ? Math.floor((T.s + T.w) / 100).toLocaleString('de-DE') : 0) + '<span class="buendel"></span></span></div>';
    h += '<div class="z"><span class="lab">Fahndung</span><span>' + [1, 2, 3].map(blau).join('') + '</span></div>';
    h += '<div class="z"><span class="lab">Leben</span><span class="balken"><i style="width:' + (leben === null ? 0 : leben) + '%"></i></span></div>';
    if (c) h += '<div class="z"><span class="lab">Wagen</span><span class="balken w"><i style="width:' + Math.round(Math.max(0, c.zustand !== undefined ? c.zustand : 100)) + '%"></i></span><span>' + Math.round(Math.abs(c.v || 0) * 3.6) + ' km/h</span></div>' + (c.kaputt ? '<div class="klein">Motor aus</div>' : '');
    if (K && K.s) h += '<div class="klein">Konto ' + dm(K.s) + '</div>';
    const ku = A && A.a7a && A.a7a.ku.runde; if (ku) h += '<div class="klein">Kurier: Päckchen ' + (ku.i + 1) + ' von ' + ku.ziele.length + '</div>';
    if (be && be.b.lauf) h += '<div class="klein">Überfall läuft – dableiben!</div>';
    const n = ORTE.filter(o => abst(o) <= o.r).sort((a, b) => abst(a) - abst(b))[0];
    h += '<div class="klein">' + (n ? '<b>L</b> – ' + esc(n.name) : '<b>L</b> Aktion · <b>M</b> Karte · <b>U</b> Entwickler') + '</div>';
    const sw = teil('schuss'), wf = sw && sw.S && sw.S.hand ? sw.S.hand() : null, mu = wf ? sw.S.munition(wf) : null;
    WAFFE.innerHTML = '<div class="n">' + esc(wf ? (wf.charAt(0).toUpperCase() + wf.slice(1)) : 'Fäuste') + '</div><div class="m">' + (mu ? mu.mag + ' / ' + mu.vorrat : '–') + '</div>';
    LEISTE.innerHTML = h;
    rundeSchritt();
    const S = rundeAn && !fertig ? SCHRITTE[schritt] : null, o = aktuellesZiel();
    if (S || o) { let z = S ? '<b>Runde ' + (schritt + 1) + '/' + SCHRITTE.length + '</b> ' + esc(S.t) : '';
      if (o) { const dx = o.x - W.spieler.x, dz = o.y - W.spieler.y, b = Math.atan2(dx, -dz), kam = window.__kam, rel = b - (kam ? kam.gier : 0);
        z += (z ? '<br>' : '') + 'Ziel: ' + esc(o.name) + ' · <span class="weit">' + Math.round(Math.hypot(dx, dz)) + ' m</span> <span class="pfeil" style="transform:rotate(' + rel.toFixed(3) + 'rad)">↑</span>'; }
      ZIEL.innerHTML = z; ZIEL.style.display = 'block'; } else ZIEL.style.display = 'none';
    if (MELD.style.display === 'block' && performance.now() > meldBis) MELD.style.display = 'none';
  }
  setInterval(zeichne, 250); zeichne();
  melde('[Platzhalter] Willkommen in der Stadt. L: Aktionen und geführte Runde · F: ein- und aussteigen · U: Entwickler', 10);

  // ---------- Schnittstelle (auch für den Test test/k3-spielfassung-welt.cjs) ----------
  const arten = () => { const c = {}; for (const a of ['kiosk', 'werkstatt', 'autohaendler', 'waffen', 'krankenhaus', 'apotheke', 'telefon', 'haltestelle', 'bahnhalt', 'innen', 'laden', 'treff']) c[a] = ORTE.filter(o => passt(o, a)).length; return c; };
  function hinTest(o, auto) { D.orte.push({ n: 'Test: Spielfassung – ' + o.name, x: o.x, z: o.y, blick: 0 }); window.__sprung(D.orte.length - 1); D.orte.pop(); if (auto && window.__autoHer) window.__autoHer(); }
  function tueTest(t) { menueAuf(); const i = menue.eintraege.findIndex(e => e.t.startsWith(t)); if (i < 0) { const alle = menue.eintraege.map(e => e.t); menueZu(); return { ok: false, text: 'kein Eintrag ' + t, alle }; } menue.sel = i; return waehle(); }
  const S = { ORTE, AN, UNTERWEGS, pruefeTabelle, arten, naechster, hinTest, tueTest, menueAuf, menueZu, runde, rundeStand: () => ({ an: rundeAn, i: schritt, fertig }), devZeigen, zeichne, zielSetzen, aktuellesZiel, devAn: () => devAn, melde, ART_NAME, drinnenAuf };
  window.__spiel = () => S;
})();
