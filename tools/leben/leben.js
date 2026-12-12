// THE BLOCK – Rechenkern „Leute“ für Stufe 2 (Auftrag 2026-12-12-0127-stufe2-leute, Bauzettel docs/plan/bauzettel-stufe2-leute.md, Runde 2).
// Okay: Auswahl „Stufe 2: lebende Stadt“ (Dudel, 12.12., 01:27).
// Benannte mit Tagesplan auf den drei Stufen des Fundaments. Läuft ohne Bild in Node und im Browser; kennt weder Zeichnen noch Tasten.
// Grundsätze (verbindungen.md Abschnitt 2): ein System, einmal angemeldet; eigener Takt und eigene Uhr gibt es nicht; fester Zufall je Person und Tag
// (ausgewählt, nicht ausgeführt); derselbe Ablauf auf allen Stufen, nur die Schrittweite ist anders; nichts hängt ewig.
// Zeit: Die Uhr läuft 30-mal schneller als echt. Fern reist eine Person in Spielzeit (1,4 m je Spielsekunde), nah und mittel geht sie in echtem Schritt
// (1,4 m je echter Sekunde) – sonst sähe man sie rasen. Wer in der Nähe des Spielers geht, kommt deshalb später an; der Plan fängt das ab.
// Nachtrag 12.12. (zweite Prüfung, 19 Befunde): „in der Nähe“ heißt Stufe nah oder mittel ODER näher als 450 m – bei vollem Kontingent bleibt mancher „fern“ und geht trotzdem
// in echtem Schritt. Wer in der Nähe geht, geht seinen Weg zu Ende (kehrt nicht mitten auf der Straße um) und bleibt am Ziel eine Mindestzeit (mindest_aufenthalt_min).
// Runde 4 (12.12., Festlegungen im Bauzettel): Leute hören die Taten des Fundaments. Einzelne Zeugen reagieren nach Temperament (daten/reaktionen.json), tragen das Gerücht weiter,
// und ein Namenloser, der Zeuge oder Opfer wird, wird ein Benannter mit derselben Kennung. Der Fundament-Kern bleibt dafür unverändert.
// Nachträge nach der zweiten Prüfung (12.12., Bauzettel Runde 4, Nachträge 10 bis 17): „in der Nähe“ heißt jetzt nur noch: näher als 450 m an einem Spieler (wen eine Tat weit weg auf Stufe mittel hebt,
// der reist weiter in Spielzeit); früher Namenlose zählen bei der Dichte mit; wer geht, steht mit dem ganzen Weg im Stand; alle Zahlen der Reaktionen stehen in daten/reaktionen.json.
// Alle Zahlen des Tagesablaufs stehen in daten/tagesablauf.json (Platzhalter), nicht hier.
(function (wurzel) {
  'use strict';
  const F = (typeof module === 'object' && module.exports) ? require('../fundament/fundament.js') : wurzel.Fundament;
  const AUSSEN = new Set(['platz', 'gruen', 'halt', 'taxistand', 'telefonzelle']);                 // hier steht man draußen und bleibt eine Figur
  const GAST = new Set(['kneipe', 'hafenkneipe', 'club', 'cafe', 'gaststaette_schale', 'imbiss', 'currywurst', 'kiosk', 'spaeti', 'spielhalle', 'wettbuero', 'fitness', 'boxkeller', 'jugendtreff']);
  const WEGE_JE_RUNDE = 6, SPEICHER_MAX = 30000, FAHRT_AUS = 12 * 60;                              // Wegsuchen je Runde; gemerkte Wege; Fahrt nach auswärts (Spielsekunden, Platzhalter)
  const wurzel2 = (dx, dz) => Math.sqrt(dx * dx + dz * dz);                                        // ohne Math.hypot (nicht überall bitgleich)
  const mix = (r, w) => r[0] + (r[1] - r[0]) * w;
  const tagart = (wt) => wt < 5 ? 'werktag' : wt === 5 ? 'samstag' : 'sonntag';

  function neu(W, o) {
    const B = o.bev, T = o.plan, NP = o.netz.punkte.slice(), nK = NP.length, V = T.gehen_m_je_s;   // NP: Netzpunkte, dahinter (ab nK) die Stehplätze der Orte im Freien
    // ---------- Orte ----------
    const O = B.orte.map((q, i) => ({ id: q.id, nr: i, art: q.art, x: q.x, y: q.y, k: q.k, v: q.v, pl: q.pl || 0, gast: GAST.has(q.art), aussen: AUSSEN.has(q.art) }));
    const AUS = O.length, ortNr = new Map(O.map(q => [q.id, q.nr])), bahnhof = ortNr.get('O:bahnhof'), halte = O.filter(q => q.art === 'halt');
    if (AUS >= 8192) throw new Error('Leute: mehr als 8191 Orte – der Wegspeicher (Schlüssel a * 8192 + b) reicht nicht');
    const bel = new Int32Array(AUS + 1), belPers = new Int32Array(AUS + 1);                        // Leute am Ort; davon Personal
    const luft = (a, b) => wurzel2(O[a].x - O[b].x, O[a].y - O[b].y);
    // ---------- Stehplätze im Freien: Platz, Grün, Haltestelle, Taxistand, Telefonzelle. Man geht vom Netzpunkt gerade zu seinem Platz (kein Sprung im Bild). ----------
    // Ein Stehplatz gilt nur, wenn der gerade Weg dorthin frei ist (die Spieldatei prüft Hauswände, Fahrbahn und Wasser); sonst steht man am Netzpunkt.
    const STEH = { platz: [24, 3, 12], gruen: [12, 2, 8], halt: [8, 1, 3], taxistand: [4, 1, 2], telefonzelle: [2, .8, .9] }, vk = [], freiGerade = o.frei || (() => true);   // Zahl, Radius von und bis (Platzhalter)
    for (const q of O) { q.steh = [q.k]; if (!q.aussen) continue; const S = STEH[q.art], kn = NP[q.k], liste = [];
      if (wurzel2(q.x - kn[0], q.y - kn[1]) <= 45) for (let i = 0; i < S[0]; i++) { const a = i * 2.399963, r = S[1] + (S[2] - S[1]) * Math.sqrt((i + .5) / S[0]), x = Math.round((q.x + Math.cos(a) * r) * 10) / 10, z = Math.round((q.y + Math.sin(a) * r) * 10) / 10;
        if (freiGerade(kn[0], kn[1], x, z)) { liste.push(NP.length); NP.push([x, z]); vk.push(q.k); } }
      if (!liste.length) for (let i = 0; i < Math.min(S[0], 8); i++) { const a = i * 2.399963, r = 0.6 + 1.4 * Math.sqrt((i + .5) / 8), x = Math.round((kn[0] + Math.cos(a) * r) * 10) / 10, z = Math.round((kn[1] + Math.sin(a) * r) * 10) / 10;   // sonst dicht um den Netzpunkt
        if (freiGerade(kn[0], kn[1], x, z)) { liste.push(NP.length); NP.push([x, z]); vk.push(q.k); } }
      if (liste.length) q.steh = liste; }
    const stehplatz = (p, k) => { const s = O[k].steh; return s.length === 1 ? s[0] : s[Math.floor(F.wuerfel('steh', p.id, k) * s.length)]; };
    // ---------- Gehwegnetz: Nachbarn je Punkt, kürzester Weg (A*) ----------
    const grad = new Int32Array(nK + 1); for (const e of o.netz.kanten) { grad[e[0] + 1]++; grad[e[1] + 1]++; } for (let i = 0; i < nK; i++) grad[i + 1] += grad[i];
    const nach = new Int32Array(grad[nK]), lang = new Float64Array(grad[nK]), fuell = grad.slice(0, nK);
    for (const e of o.netz.kanten) { const l = wurzel2(NP[e[0]][0] - NP[e[1]][0], NP[e[0]][1] - NP[e[1]][1]); nach[fuell[e[0]]] = e[1]; lang[fuell[e[0]]++] = l; nach[fuell[e[1]]] = e[0]; lang[fuell[e[1]]++] = l; }
    { const teil = new Uint8Array(nK), stapel = [O[0].k]; teil[O[0].k] = 1; while (stapel.length) { const k = stapel.pop(); for (let j = grad[k]; j < grad[k + 1]; j++) if (!teil[nach[j]]) { teil[nach[j]] = 1; stapel.push(nach[j]); } }
      const insel = O.filter(q => !teil[q.k]); if (insel.length) W.fehler('leute: ' + insel.length + ' Orte hängen nicht am Gehwegnetz (erster: ' + insel[0].id + ')'); }
    const gW = new Float64Array(nK), vor = new Int32Array(nK), marke = new Int32Array(nK), fertig = new Int32Array(nK), hk = [], hf = []; let stempel = 0;
    const messung = { wegsuchen: 0, wegMs: 0, gemerkt: 0 };
    function suche(a, b) {
      if (a === b) return [a];
      const t0 = (typeof performance !== 'undefined' ? performance.now() : 0); stempel++; const bx = NP[b][0], bz = NP[b][1]; let n = 0;
      const vorn = (i, j) => hf[i] < hf[j] || (hf[i] === hf[j] && hk[i] < hk[j]);
      const rein = (k, f) => { let i = n++; hk[i] = k; hf[i] = f; while (i > 0) { const e = (i - 1) >> 1; if (!vorn(i, e)) break; const tk = hk[i], tf = hf[i]; hk[i] = hk[e]; hf[i] = hf[e]; hk[e] = tk; hf[e] = tf; i = e; } };
      const raus = () => { const k = hk[0]; n--; if (n > 0) { hk[0] = hk[n]; hf[0] = hf[n]; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < n && vorn(l, m)) m = l; if (r < n && vorn(r, m)) m = r; if (m === i) break; const tk = hk[i], tf = hf[i]; hk[i] = hk[m]; hf[i] = hf[m]; hk[m] = tk; hf[m] = tf; i = m; } } return k; };
      gW[a] = 0; marke[a] = stempel; vor[a] = -1; rein(a, wurzel2(NP[a][0] - bx, NP[a][1] - bz)); let gefunden = false;
      while (n > 0) { const k = raus(); if (fertig[k] === stempel) continue; fertig[k] = stempel; if (k === b) { gefunden = true; break; }
        for (let j = grad[k]; j < grad[k + 1]; j++) { const m = nach[j]; if (fertig[m] === stempel) continue; const g = gW[k] + lang[j];
          if (marke[m] !== stempel || g < gW[m]) { marke[m] = stempel; gW[m] = g; vor[m] = k; rein(m, g + wurzel2(NP[m][0] - bx, NP[m][1] - bz)); } } }
      messung.wegsuchen++; if (t0) messung.wegMs += performance.now() - t0;
      if (!gefunden) return null; const w = []; for (let k = b; k !== -1; k = vor[k]) w.push(k); return w.reverse();
    }
    const gemerkt = new Map();
    function wegZwischen(a, b) {                                                                   // Ort → Ort, als Liste von Netzpunkten; gemerkt, hin wie zurück derselbe Weg
      const hin = a <= b, key = hin ? a * 8192 + b : b * 8192 + a; let w = gemerkt.get(key);
      if (!w) { w = suche(O[hin ? a : b].k, O[hin ? b : a].k) || [O[hin ? a : b].k, O[hin ? b : a].k]; if (gemerkt.size >= SPEICHER_MAX) gemerkt.clear(); gemerkt.set(key, w); messung.gemerkt = gemerkt.size; }
      return hin ? w.slice() : w.slice().reverse();
    }
    const wegLaenge = (w, ab = 0) => { let l = 0; for (let i = ab; i < w.length - 1; i++) l += wurzel2(NP[w[i + 1]][0] - NP[w[i]][0], NP[w[i + 1]][1] - NP[w[i]][1]); return l; };
    // ---------- Personen ----------
    const nrVon = (id) => (id === undefined || id === null) ? -1 : (ortNr.has(id) ? ortNr.get(id) : -1);
    function person(d, i) {                                                                         // rechnet nur; ändert nichts an der Welt (auch die Prüfung eines Spielstands ruft das)
      const heim = ortNr.get(d.h), p = { nr: i, id: d.id, d, heim, ort: heim, tun: 'zuhause', x: O[heim].x, z: O[heim].y, modus: null, weg: null, wi: 0, ws: 0, von: -1, ziel: -1, dann: -1, an: 0, r: 0, w: -1, tag: null, plan: null, ersatz: -1, ersatzBlock: -1, seit: 0, tor: -1, torAnfang: -1, bleib: 0, reak: null, zg: [] };
      p.ref = { h: heim, ek: nrVon(d.ek), ki: nrVon(d.ki), kn: nrVon(d.kn), gr: nrVon(d.gr), rv: nrVon(d.rv), ar: -1 };
      if (d.l === 'arbeit' && d.ar) { if (d.ar === 'aus:auto') p.ref.ar = AUS; else if (d.ar === 'aus:bahn') { p.ref.ar = AUS; p.tor = bahnhof; } else p.ref.ar = nrVon(d.ar); }
      else if (d.l === 'schule' && d.d) { p.ref.ar = AUS; p.tor = bahnhof;                           // Schulen stehen nicht in der Karte: unter 18 zur nächsten Haltestelle, sonst zum Bahnhof (Platzhalter)
        if (d.a < 18 && halte.length) { let best = Infinity; for (const h of halte) { const e = wurzel2(h.x - O[heim].x, h.y - O[heim].y); if (e < best) { best = e; p.tor = h.nr; } } } }
      p.torAnfang = p.tor; return p;
    }
    const P = B.personen.map(person), BASIS = P.length, nrVonId = new Map(P.map(p => [p.id, p.nr]));   // hinter BASIS stehen die benannten Namenlosen (Runde 4)
    const L = { personen: P, basis: BASIS, orte: O, AUS, messung, beobachte: null, wegZwischen, ortNr: (id) => nrVon(id), personal: (k) => belPers[k], belegung: (k) => bel[k] };
    const sag = (art, p, d) => { if (L.beobachte) L.beobachte(art, p, d || {}); };
    const NAH_M = W.stufen.grenzen.mittelRaus, nahe = (p) => naechster(p.x, p.z) <= NAH_M;   // in der Nähe eines Spielers: echter Schritt, Weg zu Ende, Mindestaufenthalt. Selbst gerechnet (nicht der Abstand der Stufen: der fehlt in der ersten Runde nach dem Laden)
    const naechster = (x, z) => { let m = Infinity; for (const s of W.stufen.spielerL.values()) { const a = (x - s.x) * (x - s.x) + (z - s.z) * (z - s.z); if (a < m) m = a; } return Math.sqrt(m); };   // Abstand zum nächsten Spieler
    const sichtbar = o.sichtbar || ((x, z) => W.stufen.imBild(x, z));                               // die Spieldatei gibt eine genauere Probe mit (im Bild und nicht hinter einem Haus)
    // ---------- Tagesplan: aus Person, Tag und Tabelle errechnet ----------
    const modusFuer = (p, von, ziel) => { const e = luft(von, ziel); if (O[ziel].aussen || O[von].aussen) return 'fuss'; if (p.d.auto && e >= T.auto_ab_m) return 'auto'; if (p.d.rad && e >= T.rad_ab_m) return 'rad'; return 'fuss'; };
    const reise = (von, ziel, m) => Math.max(120, luft(von, ziel) * T.umweg / (m === 'auto' ? T.auto_m_je_s : m === 'rad' ? T.rad_m_je_s : V));      // Spielsekunden
    function vorlauf(p, ziel) { if (ziel === AUS) return p.torAnfang < 0 ? 2 : Math.ceil(reise(p.heim, p.torAnfang, 'fuss') / 60) + 2;   /* das Tor des Plans, nicht das, über das jemand gerade ausweicht: der gemerkte Plan bliebe sonst hängen */ return Math.ceil(reise(p.heim, ziel, modusFuer(p, p.heim, ziel)) / 60) + 2; }
    const rolle = (p) => (p.d.g && T.rollen[p.d.g]) ? p.d.g : p.d.l;
    function zeilen(name, ta) { const r = T.rollen[name]; if (!r) return []; const eig = r[ta] || r.alle || []; return r.wie ? eig.concat(zeilen(r.wie, ta)) : eig; }
    function roh(p, tag) {                                                                          // Blöcke eines Tages in Minuten ab 0 Uhr; dürfen über 24 Uhr hinausgehen
      const wt = (((W.uhr.wochentag0 + tag) % 7) + 7) % 7, ta = tagart(wt), d = p.d, R = []; let dEnde = null, hatDienst = false;
      const frei = (a, b) => R.every(x => b <= x.a || a >= x.b);
      const Z = (d.korb ? T.rollen.korb.alle : []).concat(zeilen(rolle(p), ta)), eine = (e, k) => {
        if (e.was === 'dienst') { if (hatDienst) return; hatDienst = true; if (!d.d || p.ref.ar < 0 || !(wt < 5 || (wt === 5 && d.sa) || (wt === 6 && d.so))) return;
          let a = d.d[0], b = d.d[1]; if (b <= a) b += 1440; a -= vorlauf(p, p.ref.ar); if (!frei(a, b)) return; R.push({ a, b, was: p.ref.ar === AUS ? 'auswaerts' : 'dienst', ort: p.ref.ar }); dEnde = b; return; }
        const ort = e.ort.startsWith('O:') ? nrVon(e.ort) : p.ref[e.ort]; if (ort === undefined || ort < 0) return;
        if (!(F.wuerfel('plan', p.id, tag, k, 'p') < e.p)) return;
        let a; if (e.nach_dienst) { if (dEnde === null) return; a = dEnde + mix(e.nach_dienst, F.wuerfel('plan', p.id, tag, k, 'a')); } else a = mix(e.von, F.wuerfel('plan', p.id, tag, k, 'a'));
        a = Math.round(a); const b = a + Math.round(mix(e.dauer, F.wuerfel('plan', p.id, tag, k, 'd'))); if (b <= a || !frei(a - 5, b + 5)) return; R.push({ a, b, was: e.was, ort });
      };
      Z.forEach((e, k) => { if (e.was === 'dienst') eine(e, k); }); Z.forEach((e, k) => { if (e.was !== 'dienst') eine(e, k); });   // der Dienst zuerst: Korb oder Revier verdrängen keinen Arbeitstag; k bleibt die Zeile (gleiche Würfel)
      return R;
    }
    function planVon(p, tag) {
      const R = []; for (const x of roh(p, tag - 1)) if (x.b > 1440) R.push({ a: Math.max(0, x.a - 1440), b: Math.min(1440, x.b - 1440), was: x.was, ort: x.ort });
      for (const x of roh(p, tag)) { const a = Math.max(0, x.a), b = Math.min(1440, x.b); if (b > a && R.every(y => b <= y.a || a >= y.b)) R.push({ a, b, was: x.was, ort: x.ort }); }
      R.sort((u, v) => u.a - v.a); const r = T.rollen[rolle(p)], so = (r && r.sonst && p.ref[r.sonst] >= 0) ? p.ref[r.sonst] : p.heim, was = so === p.heim ? 'zuhause' : 'draussen', aus = []; let t = 0;
      for (const x of R) { if (x.a > t) aus.push({ a: t, b: x.a, was, ort: so }); aus.push(x); t = x.b; }
      if (t < 1440) aus.push({ a: t, b: 1440, was, ort: so }); return aus;
    }
    function planHeute(p, tag) { if (p.tag !== tag) { p.plan = planVon(p, tag); p.tag = tag; } return p.plan; }
    function blockBei(p, t) { const tag = Math.floor(t / 86400), min = Math.floor((t - tag * 86400) / 60), pl = planHeute(p, tag); let bi = pl.findIndex(b => min >= b.a && min < b.b); if (bi < 0) bi = pl.length - 1; return { tag, min, bi, b: pl[bi] }; }
    // ---------- Wecker: je Spielminute die Leute, bei denen sich etwas ändert ----------
    const wecker = new Map(); let letzte = Math.floor(W.uhr.t / 60); let geher = [], schlange = [];
    function stell(p, m) { m = Math.max(m, letzte + 1); p.w = m; let l = wecker.get(m); if (!l) wecker.set(m, l = []); l.push(p.nr); }
    // ---------- kommen, gehen, fahren ----------
    function stehe(p, k) { const q = O[k]; if (q.aussen) { const s = NP[stehplatz(p, k)]; p.x = s[0]; p.z = s[1]; } else { p.x = q.x; p.z = q.y; } }
    function wegFuer(p, a, b) { const w = wegZwischen(a, b), sa = stehplatz(p, a), sb = stehplatz(p, b); if (sa !== w[0]) w.unshift(sa); if (sb !== w[w.length - 1]) w.push(sb); return w; }   // mit dem eigenen Stehplatz an beiden Enden
    function betritt(p, k) { p.ort = k; p.modus = null; p.weg = null; p.von = -1; p.ziel = -1; p.an = 0; p.seit = 0; p.ws = 0; p.wi = 0; p.r = 0;
      if (k === AUS) { p.x = 0; p.z = 0; W.stufen.weg(p.id); return; } bel[k]++; if (p.ref.ar === k) belPers[k]++; stehe(p, k); if (O[k].aussen) W.stufen.figur(p.id, p.x, p.z); else W.stufen.weg(p.id); }
    function verlasse(p) { const k = p.ort; if (k >= 0 && k < AUS) { bel[k]--; if (p.ref.ar === k) belPers[k]--; } }
    function fahr(p, ziel, sek, modus) { const von = p.ort; verlasse(p); W.stufen.weg(p.id); p.von = von; p.ort = -1; p.modus = 'fahrt'; p.ziel = ziel; p.dann = -1; p.weg = null; p.r = 0; p.an = W.uhr.t + sek; sag('start', p, { modus: modus || 'fahrt', von, ziel }); }
    function gehLos(p, ziel, dann) { const von = p.ort; verlasse(p); p.von = von; p.ort = -1; p.modus = 'fuss'; p.ziel = ziel; p.dann = dann; p.weg = null; p.wi = 0; p.ws = 0; p.an = 0; p.seit = 0; p.r = W.runde;
      if (!O[von].aussen) { p.x = NP[O[von].k][0]; p.z = NP[O[von].k][1]; } W.stufen.figur(p.id, p.x, p.z);   /* aus dem Haus: an der Tür; im Freien: von dort, wo man steht */ geher.push(p.nr); schlange.push(p.nr); sag('start', p, { modus: 'fuss', von, ziel: dann === AUS ? AUS : ziel }); }
    function starte(p, ziel) {
      const von = p.ort;
      if (ziel === AUS) { if (p.tor < 0) return fahr(p, AUS, FAHRT_AUS, 'auto'); if (von === p.tor) return durchsTor(p); return gehLos(p, p.tor, AUS); }
      if (von === AUS) { if (p.tor < 0) return fahr(p, ziel, FAHRT_AUS, 'auto');
        let e = p.tor; if (O[e].aussen && sichtbar(O[e].x, O[e].y)) e = bahnhof;             // nie im Bild auftauchen: dann kommt man aus dem Bahnhof
        betritt(p, e); p.tor = p.torAnfang; if (e === ziel) return; return starte(p, ziel); }
      if (von === ziel) return;
      const m = modusFuer(p, von, ziel); if (m !== 'fuss') return fahr(p, ziel, reise(von, ziel, m), m); gehLos(p, ziel, -1);
    }
    function durchsTor(p) { verlasse(p); p.ort = -1; betritt(p, AUS); p.tun = 'auswaerts'; }
    function ersatzOrt(p, k) { let best = -1, e = Infinity; for (const q of O) if (q.art === O[k].art && q.nr !== k && bel[q.nr] - belPers[q.nr] < q.pl) { const a = luft(k, q.nr); if (a < e) { e = a; best = q.nr; } } return best < 0 ? p.heim : best; }
    function komm(p, k) {                                                                           // Ankunft zu Fuß oder nach einer Fahrt
      const dann = p.dann, nah = p.modus === 'fuss' && nahe(p), rk = p.reak; betritt(p, k); p.dann = -1; p.bleib = nah ? W.uhr.t + T.mindest_aufenthalt_min * 60 : 0; sag('ankunft', p, { ort: k });
      if (rk) angekommen(p, k, rk); if (k !== AUS && p.zg.length) trage(p, k, W.uhr.t);                // Runde 4: Reaktion endet am Ziel; das Gerücht kommt mit
      if (dann === AUS && k === p.tor) { if (O[k].aussen) { p.tun = 'wartet'; p.seit = W.uhr.t; stell(p, letzte + 1); return; } durchsTor(p); weck(p); return; }
      if (k !== AUS && O[k].gast && p.ref.ar !== k && bel[k] - belPers[k] > O[k].pl) { const c = blockBei(p, W.uhr.t), cb = c.tag * 100 + c.bi; p.bleib = 0; if ((p.ersatzBlock === cb ? p.ersatz : c.b.ort) === k) { p.ersatz = ersatzOrt(p, k); p.ersatzBlock = cb; } }   // kein Platz: nächster Ort derselben Art, sonst nach Hause – aber nur, wenn der Plan (oder der Ersatz) ihn jetzt noch hier haben will
      weck(p);
    }
    function weck(p) {
      const t = W.uhr.t; if (p.reak && t >= p.reak.bis) p.reak = null;
      if (p.modus === 'fahrt') { if (t < p.an) { stell(p, Math.ceil(p.an / 60)); return; } komm(p, p.ziel); return; }
      const c = blockBei(p, t), soll = (p.ersatzBlock === c.tag * 100 + c.bi) ? p.ersatz : c.b.ort, ende = c.tag * 1440 + c.b.b;
      if (p.modus === 'fuss') { const zielJetzt = p.dann === AUS ? AUS : p.ziel; if (zielJetzt !== soll && !nahe(p) && !p.reak) lenkUm(p, soll); stell(p, ende); return; }   // in der Nähe eines Spielers geht man seinen Weg zu Ende
      if (p.tun === 'wartet' && soll === AUS) {                                                     // an der Haltestelle: weg, sobald keiner hinsieht; nach langer Wartezeit weiter zum Bahnhof (bis Bahnen fahren)
        if (!sichtbar(p.x, p.z)) { durchsTor(p); stell(p, ende); return; }
        if (t - p.seit >= T.warten_am_halt_min * 60 && p.ort !== bahnhof) { gehLos(p, bahnhof, AUS); p.tor = bahnhof; stell(p, ende); return; }
        stell(p, letzte + 1); return; }
      if (p.ort !== soll && t < p.bleib && p.ersatzBlock !== c.tag * 100 + c.bi) { p.tun = 'kurz da'; stell(p, Math.ceil(p.bleib / 60)); return; }   // spät angekommen (echter Schritt): erst eine Mindestzeit bleiben
      if (p.ort === soll) p.tun = c.b.was; else { starte(p, soll); if (p.modus === 'fahrt') { stell(p, Math.ceil(p.an / 60)); return; } if (p.ort === soll) p.tun = c.b.was; }
      stell(p, ende);
    }
    function lenkUm(p, soll) {                                                                      // unterwegs und der Plan ist weiter: vom nächsten Netzpunkt aus neu
      const zielOrt = soll === AUS ? (p.tor < 0 ? p.heim : p.tor) : soll; p.ziel = zielOrt; p.dann = (soll === AUS && p.tor >= 0) ? AUS : -1;
      if (!p.weg) return; const i = Math.min(p.wi, p.weg.length - 1), j = Math.min(i + 1, p.weg.length - 1), s0 = p.weg[j], kn = s0 >= nK ? vk[s0 - nK] : s0, rest = suche(kn, O[zielOrt].k) || [kn], sb = stehplatz(p, zielOrt); if (kn !== s0) rest.unshift(s0); if (sb !== rest[rest.length - 1]) rest.push(sb);
      p.weg = i === j ? rest : [p.weg[i]].concat(rest); p.wi = 0; sag('weg', p, { laenge: wegLaenge(p.weg) - p.ws, umgelenkt: true });
    }
    function kehrUm(p) {                                                                            // auf der Stelle umdrehen (Flucht): den gegangenen Weg zurück, dorthin, wo man herkam
      const w = p.weg, i = Math.min(p.wi, w.length - 2), a = w[i], b = w[i + 1], l = wurzel2(NP[b][0] - NP[a][0], NP[b][1] - NP[a][1]), zur = w.slice(0, i + 1).reverse(), von = p.von, e = zur[zur.length - 1];
      if (e !== O[von].k && !O[von].steh.includes(e)) { const kn = e >= nK ? vk[e - nK] : e, rest = suche(kn, O[von].k) || [kn]; for (const k of rest) if (k !== zur[zur.length - 1]) zur.push(k); const sb = stehplatz(p, von); if (sb !== zur[zur.length - 1]) zur.push(sb); }   // wer mitten auf dem Weg entstand: weiter bis zum Ort
      p.weg = [b].concat(zur); p.wi = 0; p.ws = Math.max(0, l - p.ws); p.ziel = von; p.dann = -1; sag('weg', p, { laenge: wegLaenge(p.weg) - p.ws, umgelenkt: true });
    }
    function anflug(x, z, knoten, ex, ez, weit) {                                                   // um wie viele Meter kommt man der Stelle (ex, ez) näher, wenn man von (x, z) aus die nächsten „weit“ Meter über diese Wegpunkte geht?
      const d0 = wurzel2(x - ex, z - ez); let m = d0, rest = weit, ax = x, az = z;
      for (const k of knoten) { if (rest <= 0) break; let bx = NP[k][0], bz = NP[k][1]; const l = wurzel2(bx - ax, bz - az); if (l > rest) { bx = ax + (bx - ax) * rest / l; bz = az + (bz - az) * rest / l; }
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((ex - ax) * dx + (ez - az) * dz) / l2)) : 0, d = wurzel2(ax + dx * t - ex, az + dz * t - ez); if (d < m) m = d; rest -= l; ax = bx; az = bz; }
      return d0 - m;
    }
    function geh(p, m) {                                                                            // m Meter weiter auf dem Weg; true bei Ankunft
      const w = p.weg; let i = p.wi, s = p.ws + m;
      while (i < w.length - 1) { const a = NP[w[i]], b = NP[w[i + 1]], l = wurzel2(b[0] - a[0], b[1] - a[1]); if (s < l) { const f = s / l; p.x = a[0] + (b[0] - a[0]) * f; p.z = a[1] + (b[1] - a[1]) * f; p.wi = i; p.ws = s; return false; } s -= l; i++; }
      const e = NP[w[w.length - 1]]; p.x = e[0]; p.z = e[1]; p.wi = w.length - 1; p.ws = 0; return true;
    }
    // ---------- Namenlose um den Spieler (Runde 3): eine Dichte, kein Tagesplan ----------
    // Jedes Haus hat eine Zahl Namenloser (orte[].n). Wer draußen geht, fehlt so lange in seinem Haus: Haus + Unterwegs = immer dieselbe Summe.
    // Sie entstehen an einer Tür (nie näher als abstand_min_m; im Bild nur ab im_bild_ab_m, so weit weg tritt jemand aus einer Haustür), gehen in echtem Schritt
    // über das Gehwegnetz und verschwinden am Ziel in einer Tür.
    // Ist um den Spieler noch niemand, wird die Straße sofort gefüllt; dann stehen sie schon mitten auf ihrem Weg. Das geschieht nie im Bild – außer nach einem
    // Schnitt (Spielbeginn, Sprung des Spielers über 50 m, Zeitsprung): da wechselt das ganze Bild, und die Straße vor dem Spieler darf nicht leer sein.
    const BL = o.belegung || null, nlAnfang = Int32Array.from(B.orte, q => q.n || 0), nl = nlAnfang.slice(); let NL = [], nlNr = 0, nlSchnittBis = -1; const nlLetzt = new Map(), SCHNITT_M2 = 50 * 50, SCHNITT_RUNDEN = 12;
    const zn = BL ? W.zufall('namenlose') : null, GZ = 100, gitterH = new Map(), gitterZ = new Map();
    if (BL) for (const q of O) { const bew = B.orte[q.nr].b || 0, g = (q.art === 'haus') ? (bew > 0 ? gitterH : null) : (q.aussen ? null : gitterZ); if (!g) continue;                 // Ziele nur mit Tür: im Freien verschwände man vor aller Augen
      const k = Math.floor(q.x / GZ) * 4096 + Math.floor(q.y / GZ); let l = g.get(k); if (!l) g.set(k, l = []); l.push(q.nr); }
    function imUmkreis(g, x, y, r, fn) { const r2 = r * r; for (let i = Math.floor((x - r) / GZ); i <= Math.floor((x + r) / GZ); i++) for (let j = Math.floor((y - r) / GZ); j <= Math.floor((y + r) / GZ); j++) { const l = g.get(i * 4096 + j); if (!l) continue;
      for (const k of l) { const dx = O[k].x - x, dy = O[k].y - y, d2 = dx * dx + dy * dy; if (d2 <= r2) fn(k, d2); } } }
    function nlSoll(sx, sy) {                                                                       // so viele sollen um diesen Spieler zu Fuß unterwegs sein
      const h = (W.uhr.t % 86400) / 3600, h0 = Math.floor(h) % 24, f = h - Math.floor(h), tab = BL.je_1000[tagart(W.uhr.wochentag)], je = tab[h0] + (tab[(h0 + 1) % 24] - tab[h0]) * f;   // Stunde mit Bruchteil, Wochentag von heute
      const nv = BL.nacht_von_bis, nacht = nv[0] > nv[1] ? (h >= nv[0] || h < nv[1]) : (h >= nv[0] && h < nv[1]); let s = 0;
      imUmkreis(gitterH, sx, sy, BL.umkreis_m, (k) => { const v = O[k].v; s += B.orte[k].b * (BL.gebiet_faktor[v] || 1) * (nacht ? (BL.nacht_faktor[v] || 1) : 1); });
      return Math.min(BL.hoechstens, Math.round(s * je / 1000));
    }
    function nlNeu(sx, sy, erst, schnitt) {                                                                  // einer mehr; false, wenn sich kein passender Weg findet
      const H = [], Z = []; let summe = 0;
      imUmkreis(gitterH, sx, sy, BL.abstand_max_m, (k) => { if (nl[k] > 0) { H.push(k); summe += nl[k]; } }); if (!H.length) return false;
      H.sort((a, b) => a - b);
      for (let versuch = 0; versuch < 6; versuch++) {
        let r = zn.zahl() * summe, heim = H[H.length - 1]; for (const k of H) { r -= nl[k]; if (r < 0) { heim = k; break; } }
        const art = zn.zahl(), heimweg = art < BL.anteil_heimweg, besuch = !heimweg && art < BL.anteil_heimweg + BL.anteil_besuch;
        Z.length = 0; imUmkreis(besuch ? gitterH : gitterZ, O[heim].x, O[heim].y, BL.ziel_bis_m, (k) => { if (k !== heim) Z.push(k); }); if (!Z.length) continue;
        Z.sort((a, b) => a - b); const fremd = Z[zn.ganz(Z.length)], von = heimweg ? fremd : heim, ziel = heimweg ? heim : fremd, ort = zn.zahl();
        const dx = O[von].x - sx, dy = O[von].y - sy, d = wurzel2(dx, dy), dn = naechster(O[von].x, O[von].y);                      // d: zu dem Spieler, für den jemand entsteht; dn: zum nächsten aller Spieler
        if (!erst && (dn < BL.abstand_min_m || d > BL.abstand_max_m || (dn < BL.im_bild_ab_m && sichtbar(O[von].x, O[von].y)))) continue;   // aus einer Tür im Bild treten sie nur weit weg
        const weg = wegZwischen(von, ziel), lg = wegLaenge(weg); if (lg < BL.weg_min_m || lg > BL.weg_max_m) continue;
        const n = { nr: ++nlNr, id: '', heim, von, ziel, x: NP[weg[0]][0], z: NP[weg[0]][1], r: W.runde, ws: 0, wi: 0, weg }; n.id = 'n' + n.nr;
        if (erst) { geh(n, ort * lg * 0.9); if (naechster(n.x, n.z) < 12 || (!schnitt && sichtbar(n.x, n.z))) { nlNr--; continue; } const w = n.weg.slice(n.wi); n.weg = w; n.wi = 0; }
        nl[heim]--; NL.push(n); W.stufen.figur(n.id, n.x, n.z); sag('namenlos', n, { erst: !!erst }); return true;
      }
      return false;
    }
    function nlWeg(n, grund) { nl[n.heim]++; W.stufen.weg(n.id); sag('namenlos_weg', n, { grund }); }
    function nlTakt(nurErst) {                                                                      // einmal je Spielminute; dazwischen (nurErst) nur die erste Belegung nach einem Schnitt
      const schnitt = W.runde <= nlSchnittBis; if (nurErst && !schnitt) return;
      const S = [...W.stufen.spielerL].sort((a, b) => a[0] < b[0] ? -1 : 1);
      if (!S.length) { if (NL.length) { for (const n of NL) nlWeg(n, 'kein_spieler'); NL = []; } return; }
      for (const [, s] of S) { const r2 = (BL.abstand_max_m + 60) * (BL.abstand_max_m + 60); let da = 0; for (const n of NL) { const dx = n.x - s.x, dz = n.z - s.z; if (dx * dx + dz * dz <= r2) da++; }
        for (let i = BASIS; i < P.length; i++) { const p = P[i]; if (p.modus !== 'fuss') continue; const dx = p.x - s.x, dz = p.z - s.z; if (dx * dx + dz * dz <= r2) da++; }   // früher Namenlose zu Fuß zählen mit: dieselben Leute, nur mit Namen (Nachtrag 10)
        if (nurErst && da > 0) continue; const soll = nlSoll(s.x, s.z), erst = da === 0 && soll >= 8, deckel = BL.hoechstens * S.length; if (nurErst && !erst) continue; let gesetzt = 0;
        if (erst) for (let i = 0; i < soll && NL.length < deckel; i++) { if (!nlNeu(s.x, s.z, true, schnitt)) break; gesetzt++; }
        if (!nurErst && !gesetzt) for (let i = 0, n = Math.min(BL.neu_je_spielminute, soll - da); i < n && NL.length < deckel; i++) if (!nlNeu(s.x, s.z, false, false)) break; }   // auch wenn die erste Belegung nichts fand (alles im Bild): dann kommen sie aus den Türen
    }
    function nlSchnitt() {                                                                          // jede Runde: ist ein Spieler gesprungen oder neu da? Dann zählt die nächste erste Belegung als Schnitt
      let neu = false; for (const [id, s] of W.stufen.spielerL) { const a = nlLetzt.get(id); if (!a) { nlLetzt.set(id, [s.x, s.z]); neu = true; continue; } const dx = s.x - a[0], dz = s.z - a[1]; if (dx * dx + dz * dz > SCHNITT_M2) neu = true; a[0] = s.x; a[1] = s.z; }
      if (nlLetzt.size > W.stufen.spielerL.size) for (const id of [...nlLetzt.keys()]) if (!W.stufen.spielerL.has(id)) nlLetzt.delete(id);
      if (!neu) return; nlSchnittBis = W.runde + SCHNITT_RUNDEN; if (!NL.length) return;                // wer jetzt weit weg von allen Spielern ist, macht Platz
      const r2 = (BL.abstand_max_m + 60) * (BL.abstand_max_m + 60), S = [...W.stufen.spielerL.values()];
      NL = NL.filter(n => { if (S.some(s => (n.x - s.x) * (n.x - s.x) + (n.z - s.z) * (n.z - s.z) <= r2)) return true; nlWeg(n, 'schnitt'); return false; });
    }
    function nlSchritt() {                                                                          // gehen; am Ziel oder weit weg vom Spieler verschwinden
      let fort = 0;
      for (const n of NL) { const st = W.stufen.ist(n.id);
        if ((W.runde + n.nr) % 60 === 0) { const d = naechster(n.x, n.z);                              // einmal je Sekunde: weit weg und nicht zu sehen (oder jenseits der Zeichenweite) → macht Platz für einen näheren
          if (d > BL.weg_ab_m && (d > NAH_M + 20 || !sichtbar(n.x, n.z))) { n.fort = 'weit'; fort++; continue; } }
        if (st !== 'nah' && (W.runde + n.nr) % 6 !== 0) continue; const sek = Math.max(0, W.runde - n.r) * F.DT; n.r = W.runde;   /* immer echter Schritt; nah jede Runde, sonst jede sechste */
        if (geh(n, V * sek)) { n.fort = 'ziel'; fort++; } else W.stufen.figur(n.id, n.x, n.z); }
      if (fort) { NL = NL.filter(n => { if (n.fort) nlWeg(n, n.fort); return !n.fort; }); }
    }
    L.namenlose = () => NL; L.namenloseIm = (k) => nl[k]; L.namenloseSoll = (x, z) => BL ? nlSoll(x, z) : 0;
    // ---------- Runde 4: Zeugen, Reaktionen, Gerüchte; Namenlose werden benannt ----------
    const RK = o.reaktionen || null, ARTEN = ['fliehen', 'gaffen', 'melden', 'weiter'], nlBasis = nlAnfang.slice(), GER = new Map(), WOCHE = RK ? RK.geruecht.woche_std * 3600 : 1, datenMerk = new Map(); let zb = [];
    const meldeOrte = O.filter(q => q.art === 'telefonzelle' || q.id === 'O:wache').map(q => q.nr), schichtHaus = new Map(); for (const d of B.personen) if (!schichtHaus.has(d.h)) schichtHaus.set(d.h, d.s);
    const d2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz), KNEIPEN = ['kneipe', 'hafenkneipe', 'club', 'cafe', 'gaststaette_schale'], AUSGEHEN = ['Altstadt', 'Hafenvorstadt mit der Meile', 'Bahnhofsviertel'];
    const jeArt = new Map(); for (const q of O) { let l = jeArt.get(q.art); if (!l) jeArt.set(q.art, l = []); l.push(q); }
    function naheOrte(arten, x, z, n, w, gebiete) { const l = []; for (const a of arten) for (const q of jeArt.get(a) || []) if (!gebiete || gebiete.includes(q.v)) l.push([d2(q.x, q.y, x, z), q.nr]); if (!l.length) return undefined; l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return O[l[Math.floor(w * Math.min(n, l.length))][1]].id; }   // einer der n nächsten
    function datenFuer(id, heim) {                                                                  // Angaben eines benannten Namenlosen: aus Kennung und Haus errechnet (fester Zufall), nach den Regeln der Bevölkerung aus Runde 1
      const key = id + '|' + heim; let d = datenMerk.get(key); if (d) return d;
      const R = B.regeln, h = O[heim], w = (k) => F.wuerfel('benannt', id, k), s = schichtHaus.get(h.id) || (B.gebiete[h.v] || {}).schicht || 'einfach'; d = { id, n: 'Person ' + id, h: h.id, s, z: 1 };
      { let r = w('alter') * R.alter.reduce((x, y) => x + y[2], 0); d.a = R.alter[R.alter.length - 1][1]; for (const y of R.alter) { r -= y[2]; if (r < 0) { d.a = y[0] + Math.floor(w('jahr') * (y[1] - y[0] + 1)); break; } } }
      const kl = d.a < 18 ? '14-17' : d.a < 25 ? '18-24' : d.a < 55 ? '25-54' : d.a < 65 ? '55-64' : '65-85', lg = Object.entries(R.lage[kl]).map(([k, v]) => [k, k === 'ohne' ? v * R.ohne_arbeit_faktor[s] : v]);
      { let r = w('lage') * lg.reduce((x, y) => x + y[1], 0); d.l = lg[lg.length - 1][0]; for (const y of lg) { r -= y[1]; if (r < 0) { d.l = y[0]; break; } } }
      d.t = R.temperamente[Math.floor(w('wesen') * R.temperamente.length)]; if (d.a >= 18 && w('auto') < R.auto[s]) d.auto = 1; if (d.a < 70 && w('rad') < R.rad) d.rad = 1;
      if (d.l === 'arbeit') { const a = Math.round(410 + 90 * (w('dienst1') + w('dienst2')) / 2); d.ar = d.auto && (s === 'wohlhabend' || w('wagen') < .4) ? 'aus:auto' : 'aus:bahn'; d.d = [a, a + 540]; }   // Arbeit immer auswärts (die Arbeitsplätze der Stadt sind vergeben)
      else if (d.l === 'schule') d.d = d.a < 18 ? [465, 795] : [540, 960];
      if (d.a >= 18 && w('kneipe') < R.stammkneipe[s]) { const kn = s === 'einfach' ? naheOrte(KNEIPEN, h.x, h.y, 4, w('kn'), AUSGEHEN) : s === 'arm' ? naheOrte(['kneipe', 'hafenkneipe'], h.x, h.y, 3, w('kn')) : naheOrte(['cafe', 'gaststaette_schale'], h.x, h.y, 2, w('kn')); if (kn) d.kn = kn; }
      d.ek = naheOrte(['supermarkt', 'discounter', 'kaufhalle', 'eckladen'], h.x, h.y, 2, w('ek')); d.ki = naheOrte(['kiosk', 'imbiss', 'currywurst', 'spaeti'], h.x, h.y, 2, w('ki')); d.gr = naheOrte(['gruen', 'platz'], h.x, h.y, 3, w('gr'));
      if (datenMerk.size > 5000) datenMerk.clear(); datenMerk.set(key, d); return d;
    }
    function benenne(n) {                                                                           // der Namenlose wird ein Benannter: gleiche Kennung (die Figur der Stufen bleibt), sein Haus hat einen Namenlosen weniger, er geht seinen Weg zu Ende
      const p = person(datenFuer(n.id, n.heim), P.length); P.push(p); nrVonId.set(p.id, p.nr); zb.push([n.nr, n.heim]); nlAnfang[n.heim]--;
      p.ort = -1; p.modus = 'fuss'; p.von = n.von; p.ziel = n.ziel; p.weg = n.weg; p.wi = n.wi; p.ws = n.ws; p.x = n.x; p.z = n.z; p.r = n.r; p.tun = 'unterwegs';
      geher.push(p.nr); sag('benannt', p, {}); sicher(weck, p); return p;                                // aus der Liste der Namenlosen nimmt ihn aufTat (einmal je Tat)
    }
    // Gerüchte: je Spielstunde und Gebiet eine Zahl; jeder Beitrag sinkt gleichmäßig und ist eine Spielwoche nach dem Ende seiner Stunde bei 0
    const zahlOk = (x) => typeof x === 'number' && Number.isFinite(x), REAK_MAX = RK ? RK.reaktion_max_std * 3600 : 0, ZG_MAX = RK ? Math.max(1, Math.min(8, Math.floor(RK.geruecht.je_person_max || 8))) : 8;
    const gerAnteil = (h, t) => Math.max(0, Math.min(1, 1 - (t - (h + 1) * 3600) / WOCHE)), gerListe = () => [...GER].sort((a, b) => a[0] - b[0]);
    function geruecht(g, w, t) { if (!(w > 0) || g === null || g === undefined) return; g = String(g); const jetzt = W.uhr.t, h = Math.floor(Math.min(t, jetzt) / 3600); if (h < 0 || gerAnteil(h, jetzt) <= 0) return;   // Zukunft zählt als jetzt, älter als eine Woche zählt nicht (Nachtrag 13)
      let m = GER.get(h); if (!m) GER.set(h, m = new Map()); m.set(g, (m.get(g) || 0) + w); }
    function trage(p, k, t, von) { const g = W.gebietVon(O[k].x, O[k].y), rest = [], ab = von === undefined ? t : von; for (const c of p.zg) { if (ab > c[2]) continue; geruecht(g, c[0], Math.min(t, c[2])); if (--c[1] > 0) rest.push(c); } p.zg = rest; }   // der Zeuge trägt das Gerücht dorthin, wo er ankommt; beim Zeitsprung (von) zählt, ob die Frist bei seinem Beginn noch lief (Nachtrag 11)
    L.geruechte = () => { const t = W.uhr.t, s = {}; for (const [h, m] of gerListe()) { const f = gerAnteil(h, t); if (f > 0) for (const [g, w] of m) s[g] = (s[g] || 0) + w * f; } return s; };
    L.geruecht = (g) => { g = String(g); const t = W.uhr.t; let s = 0; for (const [h, m] of gerListe()) { const f = gerAnteil(h, t), w = m.get(g); if (w && f > 0) s += w * f; } return s; };
    function fluchtOrt(p, e) {                                                                      // Richtung zählt (Luftlinie): nach Hause, wenn das von der Tat wegführt (cos über fliehen_heim_cos); sonst der eigene Ort mit Tür (Einkauf, Kiosk, Kneipe, Arbeit, Zuhause), der am ehesten wegführt
      const wx = p.x - e.x, wz = p.z - e.z, wl = wurzel2(wx, wz) || 1; let best = p.heim, bw = -Infinity;
      for (const k of [p.heim, p.ref.ek, p.ref.ki, p.ref.kn, p.ref.ar]) { if (!(k >= 0) || k >= AUS || O[k].aussen || k === p.ort) continue; const dx = O[k].x - p.x, dz = O[k].y - p.z, c = (dx * wx + dz * wz) / ((wurzel2(dx, dz) || 1) * wl); if (k === p.heim && c > RK.fliehen_heim_cos) return k; if (c > bw) { bw = c; best = k; } }
      return best;
    }
    function angekommen(p, k, rk) { p.reak = null; const t = W.uhr.t;                                // am Ziel endet die Reaktion
      if (rk.art === 'melden') { if (k === rk.ort) { p.bleib = t + RK.melden_min * 60; sag('gemeldet', p, { tat: rk.tat, ort: k }); } }   // die Meldezeit aus der Tabelle, nicht der Mindestaufenthalt (Nachtrag 15)
      else if (rk.art === 'fliehen') p.bleib = Math.max(p.bleib, t + RK.fliehen_bleib_min * 60); }
    function reagiere(p, e, gesehen) {                                                              // ein einzelner Zeuge: Reaktion nach Temperament aus der Tabelle (fester Zufall je Person und Tat)
      const t = W.uhr.t; if (p.reak && t >= p.reak.bis) p.reak = null;
      const frei = p.modus === 'fuss' || (p.ort >= 0 && p.ort < AUS && O[p.ort].aussen), tab = ((RK.reaktion[gesehen ? 'gesehen' : 'gehoert'] || {})[p.d.t] || {})[e.staerke >= RK.hart_ab_staerke ? 'hart' : 'klein'];
      if (p.reak || !frei || !tab) { sag('zeuge', p, { tat: e.nr, gesehen, reaktion: null }); return; }   // wer schon reagiert, reagiert nicht noch einmal
      let r = F.wuerfel('reaktion', p.id, e.nr), art = 'weiter', ziel = -1; for (const k of ARTEN) { r -= tab[k] || 0; if (r < 0) { art = k; break; } }
      if (art === 'melden') { let best = Infinity; for (const k of meldeOrte) { const a = d2(O[k].x, O[k].y, p.x, p.z); if (a < best) { best = a; ziel = k; } } if (ziel < 0) art = 'weiter'; }   // nächste Telefonzelle oder Wache (Luftlinie)
      sag('zeuge', p, { tat: e.nr, gesehen, reaktion: art }); if (art === 'weiter') return;
      p.reak = { art, bis: t + REAK_MAX, tat: e.nr, ort: ziel, x: e.x, z: e.z };
      if (art === 'gaffen') { p.reak.bis = t + Math.round(mix(RK.gaffen_min, F.wuerfel('gaffen', p.id, e.nr))) * 60; if (p.modus !== 'fuss') { p.bleib = Math.max(p.bleib, p.reak.bis); const wm = Math.ceil(p.reak.bis / 60); if (wm < p.w) stell(p, wm); } }   // wer geht, bleibt stehen (Runde); wer steht, bleibt länger und wird zum Ende geweckt (Nachtrag 14)
      else if (art === 'fliehen') { p.tun = 'flieht';
        if (p.modus !== 'fuss') gehLos(p, fluchtOrt(p, e), -1);                                       // wer draußen steht, läuft nach Hause – oder zu einem anderen eigenen Ort, wenn es nach Hause auf die Tat zugeht
        else if (!p.weg) { p.ziel = p.heim; p.dann = -1; }
        else if (p.weg.length > 1 && p.von >= 0 && p.von < AUS) { const w = p.weg, i = Math.min(p.wi, w.length - 2), vor = anflug(p.x, p.z, w.slice(i + 1), e.x, e.z, RK.fliehen_blick_m);
          if (vor > RK.fliehen_schwelle_m && anflug(p.x, p.z, w.slice(0, i + 1).reverse(), e.x, e.z, RK.fliehen_blick_m) < vor) kehrUm(p); } }   // der eigene Weg führt auf die Tat zu: umdrehen und zurück, wo man herkam – wenn das weiter wegführt; sonst den eigenen Weg weiter, nur schneller
      else { p.tun = 'meldet'; if (p.modus === 'fuss') lenkUm(p, ziel); else if (p.ort === ziel) angekommen(p, ziel, p.reak); else gehLos(p, ziel, -1); }
    }
    function aufTat(e) {                                                                            // das Fundament verteilt eine Tat: e.zeugen sind die einzelnen Zeugen (nah und mittel), e.zeugenFern die übrigen als Zahl
      if (!e.tat) return; const zeugen = e.zeugen || [], fremd = [e.opfer].concat(zeugen.map(z => z.id)).filter(id => typeof id === 'string' && !nrVonId.has(id));
      if (fremd.length && NL.length) { const je = new Map(NL.map(n => [n.id, n])); let neu = 0; for (const id of fremd) { const n = je.get(id); if (n && !nrVonId.has(id)) { benenne(n); neu++; } } if (neu) NL = NL.filter(n => !nrVonId.has(n.id)); }
      if (!zeugen.length && !e.zeugenFern) return;
      geruecht(e.gebiet, e.staerke * RK.geruecht.je_staerke, e.t); const wz = e.staerke * RK.geruecht.je_zeuge, orte = Math.min(100, Math.floor(RK.geruecht.orte)), frist = Math.min(e.t, W.uhr.t) + RK.geruecht.bis_std * 3600;
      for (const z of zeugen) { const nr = nrVonId.get(z.id); if (nr === undefined) continue; const p = P[nr];
        if (wz > 0 && orte >= 1 && frist >= W.uhr.t && p.zg.length < ZG_MAX) p.zg.push([wz, orte, frist]); reagiere(p, e, !!z.gesehen); }   // ohne Gewicht, ohne Orte oder nach der Frist gibt es nichts zu tragen (Nachtrag 13)
    }
    L.reaktionen = RK;
    if (RK) for (const k of ['hart_ab_staerke', 'fliehen_tempo', 'fliehen_bleib_min', 'melden_min', 'reaktion_max_std', 'fliehen_blick_m', 'fliehen_schwelle_m', 'fliehen_heim_cos']) if (!zahlOk(RK[k])) throw new Error('Leute: in daten/reaktionen.json fehlt die Zahl „' + k + '“');
    // ---------- eine Runde ----------
    function sicher(fn, p, k) { try { fn(p, k); } catch (e) { W.fehler('leute ' + p.id + ': ' + (e && e.message)); if (!(p.w > letzte)) { p.w = -1; stell(p, letzte + 60); } } }   // ein Fehler bei einer Person hält die anderen nicht auf; sie wird in einer Stunde wieder geweckt
    function schritt(W) {
      const jetzt = Math.floor(W.uhr.t / 60), neueMinute = letzte < jetzt;
      if (jetzt < letzte || jetzt - letzte > 1440) { W.fehler('leute: Uhr und Weckerstand passen nicht (Minute ' + jetzt + ', Wecker ' + letzte + '); alle werden nach Plan gesetzt'); setze(W.uhr.t); }   // nur bei einem veränderten Spielstand
      while (letzte < jetzt) { letzte++; const l = wecker.get(letzte); if (!l) continue; wecker.delete(letzte); l.sort((a, b) => a - b); for (const nr of l) { const p = P[nr]; if (p.w === letzte) sicher(weck, p); } }
      if (neueMinute && jetzt % 60 === 0 && RK) { const t = W.uhr.t; for (const h of [...GER.keys()]) if (gerAnteil(h, t) <= 0) GER.delete(h);   // zur vollen Stunde: Gerüchte, die bei 0 sind, fallen weg; ebenso abgelaufene Reaktionen und Fristen (nichts hängt ewig)
        for (const p of P) { if (p.reak && t >= p.reak.bis) p.reak = null; if (p.zg.length && p.zg.some(c => t > c[2])) p.zg = p.zg.filter(c => t <= c[2]); } }
      let n = 0; while (schlange.length && n < WEGE_JE_RUNDE) { const p = P[schlange.shift()]; if (p.modus !== 'fuss' || p.weg) continue; n++; p.weg = wegFuer(p, p.von, p.ziel); p.wi = 0; p.ws = 0; p.r = W.runde; sag('weg', p, { laenge: wegLaenge(p.weg) }); }
      const da = [];
      for (const nr of geher) { const p = P[nr], st = W.stufen.ist(p.id); if (!st) { W.stufen.figur(p.id, p.x, p.z); continue; }
        const dran = W.stufen.istDran(p.id); if (!dran && !(st === 'fern' && (W.runde + nr) % 6 === 0)) continue;
        const nah = nahe(p); if (!dran && !nah) continue;                                            // in der Nähe eines Spielers: echter Schritt, auch wenn das Kontingent voll ist und die Figur „fern“ bleibt; weit weg Spielzeit, auch wenn eine Tat die Figur gehoben hat (Nachtrag 16)
        const sek = Math.max(0, W.runde - p.r) * F.DT; p.r = W.runde; if (!p.weg) continue;
        const rk = p.reak; if (rk && rk.art === 'gaffen') { if (W.uhr.t < rk.bis) continue; p.reak = null; }   // wer gafft, bleibt stehen
        if (geh(p, V * sek * (nah ? (rk && rk.art === 'fliehen' ? RK.fliehen_tempo : 1) : F.TEMPO))) da.push(p); else W.stufen.figur(p.id, p.x, p.z); }
      if (da.length) { const weg = new Set(da.map(p => p.nr)); geher = geher.filter(nr => !weg.has(nr)); for (const p of da) sicher(komm, p, p.ziel); }
      if (BL) { nlSchnitt(); if (neueMinute) nlTakt(false); else if (W.runde % 6 === 0) nlTakt(true); if (NL.length) nlSchritt(); }
    }
    // ---------- nach Plan setzen: Spielbeginn und Zeitsprung („ausgewählt, nicht ausgeführt“) ----------
    function setze(t, von) {
      wecker.clear(); geher = []; schlange = []; bel.fill(0); belPers.fill(0); letzte = Math.floor(t / 60);
      for (const n of NL) nlWeg(n, 'zeitsprung'); NL = []; nlSchnittBis = W.runde + SCHNITT_RUNDEN;                                                         // Zeitsprung: die Straße wird neu belegt
      for (const p of P) { W.stufen.weg(p.id); p.ort = -1; p.modus = null; p.weg = null; p.dann = -1; p.ersatz = -1; p.ersatzBlock = -1; p.bleib = 0; p.tor = p.torAnfang; p.reak = null; }
      for (const p of P) { const c = blockBei(p, t); let k = c.b.ort;
        if (k !== AUS && O[k].gast && p.ref.ar !== k && bel[k] - belPers[k] >= O[k].pl) { k = p.heim; p.ersatz = k; p.ersatzBlock = c.tag * 100 + c.bi; }
        betritt(p, k); p.tun = k === c.b.ort ? c.b.was : 'zuhause'; stell(p, c.tag * 1440 + c.b.b); if (k !== AUS && p.zg.length) trage(p, k, t, von); }   // Zeitsprung: der Ort danach zählt als eine Ankunft
    }
    // ---------- Auskunft ----------
    L.punkt = (i) => NP[i];
    L.planVon = (p, tag) => planVon(p, tag).map(b => ({ a: b.a, b: b.b, was: b.was, ort: b.ort }));
    L.lage = (p) => { const c = blockBei(p, W.uhr.t), wartet = p.tun === 'wartet'; return { block: c.bi, was: c.b.was, tun: p.tun, ort: (p.ort >= 0 && !wartet) ? p.ort : null, unterwegs: !!p.modus || wartet, von: wartet ? p.ort : p.von, ziel: (p.dann === AUS || wartet) ? AUS : p.ziel, ersatz: p.ersatzBlock === c.tag * 100 + c.bi, modus: p.modus }; };
    L.zaehle = () => { const z = { drin: 0, draussen: 0, fuss: 0, fahrt: 0, auswaerts: 0, tun: {} }; for (const p of P) { if (p.modus === 'fuss') z.fuss++; else if (p.modus === 'fahrt') z.fahrt++; else if (p.ort === AUS) z.auswaerts++; else if (O[p.ort].aussen) z.draussen++; else z.drin++; const k = p.modus || p.tun; z.tun[k] = (z.tun[k] || 0) + 1; } return z; };
    // ---------- Spielstand ----------
    const zahl = (x) => typeof x === 'number' && Number.isFinite(x), ganz = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
    // Person im Stand: kurz [ort, tun, wecker, ersatz, ersatzBlock, tor, bleib]; lang dazu [modus, von, ziel, dann, an, seit, x, z, r, ws, weg, wi] – der ganze Weg mit der Stelle darauf (Nachtrag 12: wer flieht, muss wissen, woher er kam) (zu Fuß, in einer Fahrt, im Freien)
    function personOk(a, i, d, inG, inS, p) {                                                          // passt die Person zu sich selbst und zu den Listen? (zweite Prüfung, Befund 3: ein veränderter Stand darf nichts hängen lassen)
      if (!Array.isArray(a) || (a.length !== 7 && a.length !== 19)) return false;
      if (!ganz(a[0], -1, AUS) || typeof a[1] !== 'string' || a[1].length > 40 || !ganz(a[2], d.letzte + 1, d.letzte + 200000) || !ganz(a[3], -1, AUS - 1) || !ganz(a[4], -1, 1e9) || (a[4] >= 0 && a[3] < 0)) return false;
      if (!(a[5] === p.torAnfang || (p.torAnfang >= 0 && a[5] === bahnhof)) || !zahl(a[6]) || a[6] < 0) return false;
      if (a.length === 7) return a[0] >= 0 && !inG.has(i);                                          // steht an einem Ort oder ist auswärts
      if (!ganz(a[7], 0, 2) || !ganz(a[8], -1, AUS) || !ganz(a[9], -1, AUS) || !(a[10] === -1 || a[10] === AUS) || !zahl(a[11]) || a[11] < 0 || !zahl(a[12]) || a[12] < 0 || !zahl(a[13]) || !zahl(a[14]) || !ganz(a[15], 0, 1e12) || !zahl(a[16]) || a[16] < 0) return false;
      const w = a[17]; if (w !== null && !(Array.isArray(w) && w.length >= 1 && w.length <= 5000 && w.every(k => ganz(k, 0, NP.length - 1)))) return false; if (!ganz(a[18], 0, w === null ? 0 : w.length - 1)) return false;
      if (a[7] === 0) return a[0] >= 0 && a[0] < AUS && w === null && !inG.has(i);                    // steht im Freien oder wartet
      if (a[0] !== -1) return false;
      if (a[7] === 2) return a[9] >= 0 && w === null && !inG.has(i);                                 // Fahrt: das Ziel ist ein Ort oder auswärts
      if (a[8] < 0 || a[8] >= AUS || a[9] < 0 || a[9] >= AUS || !inG.has(i) || (a[10] === AUS && a[9] !== a[5])) return false;   // zu Fuß: von Ort zu Ort; nach auswärts nur über das eigene Tor
      if (w === null) return inS.has(i);                                                            // Weg noch nicht gesucht: steht in der Schlange
      const e = w[w.length - 1]; return e === O[a[9]].k || O[a[9]].steh.includes(e);                // der Weg endet am Ziel
    }
    const zustand = {
      lies: () => ({ fassung: 3, letzte, geher: geher.slice(), schlange: schlange.slice(), nl: { nr: nlNr, sb: nlSchnittBis, sp: [...nlLetzt].map(([id, a]) => [id, a[0], a[1]]), l: NL.map(n => [n.nr, n.heim, n.ziel, n.x, n.z, n.r, n.ws, n.weg.slice(), n.von, n.wi]) },
        zb: zb.map(a => a.slice()), rk: P.filter(p => p.reak).map(p => [p.nr, p.reak.art, p.reak.bis, p.reak.tat, p.reak.ort, p.reak.x, p.reak.z]), zg: P.filter(p => p.zg.length).map(p => [p.nr, p.zg.map(c => c.slice())]), ger: gerListe().map(([h, m]) => [h, [...m]]),   // Runde 4: benannte Namenlose, Reaktionen, Gerüchte
        p: P.map(p => { const a = [p.ort, p.tun, p.w, p.ersatz, p.ersatzBlock, p.tor, p.bleib]; if (p.modus || p.tun === 'wartet' || (p.ort >= 0 && p.ort < AUS && O[p.ort].aussen)) a.push(p.modus === 'fuss' ? 1 : p.modus === 'fahrt' ? 2 : 0, p.von, p.ziel, p.dann, p.an, p.seit, p.x, p.z, p.r, p.ws, p.weg ? p.weg.slice() : null, p.weg ? p.wi : 0); return a; }) }),
      pruefe: (d) => { if (!d || d.fassung !== 3 || !ganz(d.letzte, 0, 1e9) || !Array.isArray(d.p) || !Array.isArray(d.geher) || !Array.isArray(d.schlange) || d.schlange.length > 4 * d.p.length || !Array.isArray(d.zb) || d.zb.length > 200000 || d.p.length !== BASIS + d.zb.length) return false;
        if (!d.nl || !ganz(d.nl.nr, 0, 1e12) || !ganz(d.nl.sb, -1, 1e12) || !Array.isArray(d.nl.sp) || !d.nl.sp.every(a => Array.isArray(a) && a.length === 3 && typeof a[0] === 'string' && zahl(a[1]) && zahl(a[2])) || !Array.isArray(d.nl.l) || d.nl.l.length > 10000) return false;
        if (!d.nl.l.every(a => Array.isArray(a) && a.length === 10 && ganz(a[0], 1, d.nl.nr) && ganz(a[1], 0, AUS - 1) && ganz(a[2], 0, AUS - 1) && zahl(a[3]) && zahl(a[4]) && ganz(a[5], 0, 1e12) && zahl(a[6]) && a[6] >= 0 && Array.isArray(a[7]) && a[7].length >= 1 && a[7].length <= 5000 && a[7].every(k => ganz(k, 0, nK - 1)) && ganz(a[8], 0, AUS - 1) && ganz(a[9], 0, a[7].length - 1))) return false;
        if (!d.zb.every(a => Array.isArray(a) && a.length === 2 && ganz(a[0], 1, d.nl.nr) && ganz(a[1], 0, AUS - 1))) return false;                                    // benannte Namenlose: jede Kennung einmal, je Haus nie mehr, als dort Namenlose wohnen
        const nrn = new Set(d.nl.l.map(a => a[0]).concat(d.zb.map(a => a[0]))), je = new Map(); if (nrn.size !== d.nl.l.length + d.zb.length) return false;
        for (const a of d.nl.l) je.set(a[1], (je.get(a[1]) || 0) + 1); for (const a of d.zb) je.set(a[1], (je.get(a[1]) || 0) + 1); for (const [k, n] of je) if (n > nlBasis[k]) return false;
        const N = d.p.length; if (!d.geher.every(n => ganz(n, 0, N - 1)) || !d.schlange.every(n => ganz(n, 0, N - 1))) return false; const inG = new Set(d.geher), inS = new Set(d.schlange); if (inG.size !== d.geher.length) return false;
        if (!d.p.every((a, i) => personOk(a, i, d, inG, inS, i < BASIS ? P[i] : person(datenFuer('n' + d.zb[i - BASIS][0], d.zb[i - BASIS][1]), i)))) return false;
        const jetzt = (d.letzte + 1) * 60; if (!Array.isArray(d.rk) || !d.rk.every(a => Array.isArray(a) && a.length === 7 && ganz(a[0], 0, N - 1) && ARTEN.includes(a[1]) && a[1] !== 'weiter' && zahl(a[2]) && a[2] <= jetzt + F.SPRUNG_MAX && ganz(a[3], 0, 1e12) && ganz(a[4], -1, AUS - 1) && (a[1] === 'melden' ? meldeOrte.includes(a[4]) : a[4] === -1) && zahl(a[5]) && zahl(a[6])) || new Set(d.rk.map(a => a[0])).size !== d.rk.length) return false;
        if (!Array.isArray(d.zg) || !d.zg.every(a => Array.isArray(a) && a.length === 2 && ganz(a[0], 0, N - 1) && Array.isArray(a[1]) && a[1].length >= 1 && a[1].length <= 8 && a[1].every(c => Array.isArray(c) && c.length === 3 && zahl(c[0]) && c[0] > 0 && c[0] <= 1e6 && ganz(c[1], 1, 100) && zahl(c[2]) && c[2] <= jetzt + F.SPRUNG_MAX)) || new Set(d.zg.map(a => a[0])).size !== d.zg.length) return false;
        return Array.isArray(d.ger) && d.ger.length <= 400 && d.ger.every(a => Array.isArray(a) && a.length === 2 && ganz(a[0], 0, Math.floor(jetzt / 3600)) && Array.isArray(a[1]) && a[1].length <= 500 && a[1].every(c => Array.isArray(c) && c.length === 2 && typeof c[0] === 'string' && c[0].length <= 80 && zahl(c[1]) && c[1] > 0 && c[1] <= 1e9)) && new Set(d.ger.map(a => a[0])).size === d.ger.length; },
      schreibe: (d) => {
        wecker.clear(); bel.fill(0); belPers.fill(0); letzte = d.letzte;   // die Figuren der Stufen stellt das Fundament selbst wieder her (Teil „stufen“)
        P.length = BASIS; nrVonId.clear(); for (const p of P) nrVonId.set(p.id, p.nr); nlAnfang.set(nlBasis); zb = d.zb.map(a => a.slice()); for (const a of zb) { const p = person(datenFuer('n' + a[0], a[1]), P.length); P.push(p); nrVonId.set(p.id, p.nr); nlAnfang[a[1]]--; }   // benannte Namenlose neu errechnen
        geher = d.geher.slice(); schlange = d.schlange.slice();
        nl.set(nlAnfang); nlNr = d.nl.nr; nlSchnittBis = d.nl.sb; nlLetzt.clear(); for (const a of d.nl.sp) nlLetzt.set(a[0], [a[1], a[2]]); NL = d.nl.l.map(a => { nl[a[1]]--; return { nr: a[0], id: 'n' + a[0], heim: a[1], von: a[8], ziel: a[2], x: a[3], z: a[4], r: a[5], ws: a[6], wi: a[9], weg: a[7].slice() }; });
        d.p.forEach((a, i) => { const p = P[i]; p.tag = null; p.reak = null; p.zg = []; p.ort = a[0]; p.tun = a[1]; p.ersatz = a[3]; p.ersatzBlock = a[4]; p.tor = a[5]; p.bleib = a[6]; p.modus = null; p.weg = null; p.von = -1; p.ziel = -1; p.dann = -1; p.an = 0; p.seit = 0; p.ws = 0; p.wi = 0; p.r = 0;
          if (a.length === 19) { p.modus = a[7] === 1 ? 'fuss' : a[7] === 2 ? 'fahrt' : null; p.von = a[8]; p.ziel = a[9]; p.dann = a[10]; p.an = a[11]; p.seit = a[12]; p.x = a[13]; p.z = a[14]; p.r = a[15]; p.ws = a[16]; p.weg = a[17] ? a[17].slice() : null; p.wi = a[18]; }
          else if (p.ort === AUS) { p.x = 0; p.z = 0; }
          if (p.ort >= 0 && p.ort < AUS) { bel[p.ort]++; if (p.ref.ar === p.ort) belPers[p.ort]++; if (a.length === 7) stehe(p, p.ort); }
          p.w = a[2]; let l = wecker.get(a[2]); if (!l) wecker.set(a[2], l = []); l.push(p.nr); });
        for (const a of d.rk) P[a[0]].reak = { art: a[1], bis: Math.min(a[2], (d.letzte + 1) * 60 + REAK_MAX), tat: a[3], ort: a[4], x: a[5], z: a[6] }; for (const a of d.zg) P[a[0]].zg = a[1].map(c => c.slice()); GER.clear(); for (const a of d.ger) GER.set(a[0], new Map(a[1]));
      }
    };
    W.anmelden('leute', { reihe: 'leute', schritt, springe: (von, bis) => setze(bis, von), zustand, hoere: RK ? { arten: null, fn: aufTat } : undefined });
    setze(W.uhr.t);
    return L;
  }
  const Leben = { neu };
  if (typeof module === 'object' && module.exports) module.exports = Leben; else wurzel.Leben = Leben;
})(typeof globalThis !== 'undefined' ? globalThis : this);
