// THE BLOCK – Prüfung „Polizeiwagen“ (Spur B, Paket B5; Ausbau-Lauf B 7, 29.11.2026, Auftrag 2026-11-29-0112-ausbau-b; Bauzettel docs/plan/bauzettel-polizeiwagen-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b5-ausgangswert.txt.
// Gesamtwelt mit den Daten der Probe-Spieldatei der Spur (F58, F75): Verkehr, Läufer, NPC I/II, Polizei I/II, Verkehr ↔ Leute (B4), Polizeiwagen (B5) – gebaut mit gesamt.js wie das Spiel.
// Ein Beobachter läuft in jeder Runde jeder Welt mit (P1–P8, P14); dazu Szenen (P9–P12, P15) und P13 Unberührt. Sollwerte nur aus der eigenen Tabelle SOLL (F66);
// Sicht in eigener Rechnung (wie der Motor in der Schulter-Sicht: rundum 60 m, Kegel ± 60° bis 240 m), Umriss des Wagens wie verkehr.js (Punkte auf den Längsseiten).
// Fassung 2 (29.11., nach dem zweiten Prüfer B5, art/karte3/ausbau-b/b5-zweiter-pruefer.md): Abstände 245/255 m gemessen, Tempo mit Untergrenze auf freier Straße, Ausrücken ohne Blaulicht,
// Waise steht ohne Blaulicht, Blaulicht beim Stehen, ohne Ziel steht, unnötiger Spurwechsel, nie an Rot fort, Warten 60 s, Unfall in der Fahndung, Gleichlauf ohne Sicht, Abbruch zählt als rot.
// Aufruf: node test/k3-polizeiwagen.cjs [--ohne-gegenproben] [--nur P1,P9]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['P1 Erscheinen nur außer Sicht, und wenn möglich', 'P2 Lage der Einheit = Wagen', 'P3 Tempo wie die Einheit', 'P4 Blaulicht genau im Einsatz, Streife hält bei Rot',
  'P5 Weg der Einheit, Einsatzfahrt kommt an', 'P6 Übergabe fern ohne Sprung', 'P7 Verschwinden nur außer Sicht', 'P8 Ein Wagen je Einheit, keine Waisen',
  'P9 Stehen und wieder fahren, Versetzen', 'P10 Zugriff und Festnahme mit Wagen', 'P11 Unfall-Meldung: Streife fährt hin (B5b)', 'P12 Gleichlauf ohne Wagen, wiederholbar',
  'P13 Unberührt: polizei.js, polizei2.js, npc.js, fuss.js, fahren.js, Motor; verkehr.js im Stand', 'P14 Langlauf: keine Stöße, keine Fahrt ohne Freigabe, keine Einheit ohne Spur', 'P15 Spielstart'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Polizeiwagen B5 (test/k3-polizeiwagen.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
const AUSGANG = path.join(ROOT, 'art/karte3/ausbau-b/b5-ausgangswert.txt');
let K3, V3, GS;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); GS = require(path.join(DIR, 'gesamt.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
if (!fs.existsSync(path.join(DIR, 'polizeiwagen.js'))) {
  const z = ['Ausgangswert: src/k3/polizeiwagen.js fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !NUR && !fs.existsSync(AUSGANG)) fs.writeFileSync(AUSGANG, z.join('\n') + '\n'); process.exit(1);
}
let PW; try { PW = require(path.join(DIR, 'polizeiwagen.js')); } catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
// ein Abbruch (Fehler im Kern während eines Laufs) ist rot – in allen Prüfungen dieses Laufs (Befund: M12 „lädt nicht“ zählte als grün)
process.on('uncaughtException', e => { console.log('ABBRUCH: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); if (MUT) console.log('ROT: ' + PRUEF.map(p => p.split(' ')[0]).join(',')); process.exit(MUT ? 0 : 1); });

// ---------- Sollwerte (eigene Tabelle, F66; Zahlen: Bauzettel Abschnitt 2, Wahlen W34–W37) ----------
const SOLL = {
  erz_m: 245, weg_m: 255, halten_s: 60, laenge: { streife: 4.8, sperre: 4.8, sek: 5.5 },
  v_streife: 8, v_einsatz_mal: 1.2, v_einsatz_max: 17, v_rand: 0.1, v_gnade_s: 2,
  lage_m: 0.01, d_m: 1.0, sprung_m: 5, weiter_s: 2, weiter_m: 0.5, waise_runden: 30, folge_runden: 3,
  geist_anteil: 0.01, geist_m: 240, brems: 2.5, halt_rand_m: 5, steht_s: 60, los_s: 6,
  unfall_bleib_s: 1200, unfall_warte_s: 1800, unfall_m: 15, unfall_rand_s: 60,
  start_s: 2, festnahme_s: 300
};
const SPIELSEK = 30, RUNDEN = 30;
// Sicht wie der Motor (Schulter-Sicht): rundum 60 m, Kegel ± 60° (1,05 rad) bis 240 m – eigene Rechnung
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
// Umriss eines Kastens (Mitte, Richtung, Länge, Breite): Punkte auf beiden Längsseiten höchstens 1 m auseinander, Ecken dabei
function umriss(x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w), n = Math.max(1, Math.ceil(L)), P = []; for (let i = 0; i <= n; i++) { const t = -L / 2 + L * i / n; for (const q of [-B / 2, B / 2]) P.push({ x: x + c * t - s * q, y: y + s * t + c * q }); } return P; }
function wagenImBlick(V, a, sp, si) { const k = V.koerper(a), B = a.l > 6 ? 2.4 : 1.75; return umriss(k.x, k.y, k.a, a.l, B).some(p => (si || sicht)(p, sp)); }

// ---------- Daten und Welt ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR);
const ORT = n => { const o = D0.orte.find(q => q.n === n); if (!o) throw new Error('Sprungpunkt fehlt: ' + n); return { x: o.x, y: o.z, blick: o.blick || 0 }; };
const lade = n => require(path.join(DIR, n + '.js'));
const MOD = () => ({ K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3, FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
  OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), WT: lade('wagentypen'), VL: lade('verkehrsleute'), PW });
function welt(o = {}) {
  const M = MOD(); if (o.ohne) M.PW = null;
  const nur = ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'verkehrsleute', 'polizeiwagen'];
  const sp = Object.assign({ tempo: 0 }, o.ort || ORT('Test: Gesamt – Markt (alles zusammen, Messwerte)'));
  const si = o.sichtbar || sicht;
  const T = GS.baue(M, JSON.parse(DSTR), { saat: o.saat ?? 21, start: (o.stunde ?? 14) * 3600, nur, messen: false, dichte: o.dichte ?? 1, sichtbar: si, spieler: sp });
  T.si = si; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push({ art: e.art, nr: e.nr, t: T.W.uhr.t, x: e.x, y: e.y, d: e.daten || {} }));
  return T;
}
const wagenVon = (V, u) => V.autos.filter(a => a.typ === 'polizei' && a.einheit === u.id);
const tempoR = (V, r) => V.N.richtungen[r].tempo;
// Lage eines Wagens als Lage auf Spur 0 seiner Richtung (Mitte des Wagens; im Bogen: Ende der Richtung, aus der er kommt) – Bauzettel W34
function aufSpur0(P, V, a) { const s = V.seg.get(a.seg); if (s.art === 'spur') return { r: s.r, d: Math.max(0, a.d - a.l / 2) * P.RLEN[s.r] / s.L.l }; const b = V.N.boegen[s.b.id]; return { r: b.von[0], d: P.RLEN[b.von[0]] }; }
const richtungVon = (V, a) => { const s = V.seg.get(a.seg); return s.art === 'spur' ? s.r : V.N.boegen[s.b.id].von[0]; };
// Regeln des Bauzettels (W35): Blaulicht im Einsatz nach dem Ausrücken (Polizei I einsatz, B5b Unfall), im Zugriff; Balken blau auch beim Stehen am Unfall, im Zugriff und bei Sperre/SEK
function einsatzFahrt(u, t) { return u.modus === 'einsatz' && u.zr !== null && u.zr !== undefined && (u.zustand === 'zugriff' || ((u.zustand === 'unfall' || u.zustand === 'einsatz') && t >= u.ab)); }
const blaulicht = (u, t) => einsatzFahrt(u, t) || u.zustand === 'unfall' || u.zustand === 'zugriff' || (u.art !== 'streife' && u.zustand === 'steht');
const PAAR = new Set(D0.k3v.netz.boegen.map(b => b.von[0] + '_' + b.von[1] + '>' + b.nach[0]));
const faehrt = (u, t) => u.r !== null && u.zr !== null && u.zr !== undefined && ['streife', 'sucht', 'einsatz', 'zugriff', 'unfall'].includes(u.zustand) && !(u.zustand === 'einsatz' && t < u.ab);
// Fahndung: Tat am Spieler oder ab m Meter neben ihm (dann fährt die Einheit dorthin, nicht zum Spieler – Fall „Einsatzfahrt kommt an“)
function fahndung(T, art, quelle, ab) { const s = T.W.spieler, q = ab ? T.P.punkt_bei(s.x + ab, s.y) : s, Tt = T.P.tat({ nr: 'pt' + T.W.runde + art, art, x: q.x, y: q.y, daten: {} }); T.P.meldung(Tt, quelle || 'zeuge', true, null); }

// ---------- Beobachter (P1–P8, P14): läuft nach jeder Runde ----------
function beobachter(T) {
  const V = T.V, P = T.P, B = { f: {}, n: { erschienen: 0, entfernt: 0, einsatz_runden: 0, ankunft: 0, geist: 0, nah: 0, uebergaben: 0, rot_geprueft: 0, wagen_runden: 0, ausruecken: 0, rot_gewartet: 0, spurwechsel: 0 }, bekannt: new Set(), vorher: new Map(), sprung: false,
    uebergabe: [], waise: new Map(), weit: new Map(), schnell: new Map(), unstimmig: new Map(), ohne: new Map(), stoss0: V.z.zusammenstoss, ofg0: V.z.ohne_freigabe, flag: new Map(), modus: new Map(), blau: new Map() };
  const fehler = (k, s) => { (B.f[k] = B.f[k] || []); if (B.f[k].length < 6) B.f[k].push(s); };
  // P7: jedes Entfernen eines Polizeiwagens außer Sicht (außer beim Sprung des Spielers)
  const e0 = V.entferne.bind(V); V.entferne = (a, grund, si) => { if (a.typ === 'polizei' && !B.sprung && V.autos.includes(a)) { B.n.entfernt++;
    const sg = V.seg.get(a.seg); if (grund === 'polizeiwagen' && sg.art === 'spur' && V.amRot(sg) && a.v < 0.3 && P.einheiten.some(u => u.id === a.einheit)) fehler('P7', 'Wagen ' + a.nr + ' wartend an Rot entfernt'); if (wagenImBlick(V, a, T.W.spieler, T.si)) fehler('P7', 'Wagen ' + a.nr + ' (' + a.einheit + ') im Blick entfernt (Grund ' + (grund || '–') + ', ' + Math.round(Math.hypot(V.koerper(a).x - T.W.spieler.x, V.koerper(a).y - T.W.spieler.y)) + ' m)'); } return e0(a, grund, si); };
  B.runde = () => {
    const t = T.W.uhr.t, r = T.W.runde, sp = T.W.spieler, E = new Map(P.einheiten.map(u => [u.id, u])), jetzt = new Map();
    for (const a of V.autos) if (a.typ === 'polizei') {
      { const k = V.koerper(a), d = Math.hypot(k.x - sp.x, k.y - sp.y), sg = V.seg.get(a.seg); const n = d > SOLL.weg_m + 1 && sg.art === 'spur' && !wagenImBlick(V, a, sp, T.si) && !(V.amRot(sg) && a.v < 0.3) ? (B.weit.get(a.nr) || 0) + 1 : 0; B.weit.set(a.nr, n);
        if (n === 3) fehler('P7', 'Wagen ' + a.nr + ' ' + Math.round(d) + ' m weit außer Sicht nicht fort (Soll ab ' + SOLL.weg_m + ' m)');
        if (!B.bekannt.has(a.nr) && d > SOLL.erz_m + 6) fehler('P1', 'Wagen ' + a.nr + ' erscheint ' + Math.round(d) + ' m weit (Soll bis ' + SOLL.erz_m + ' m)'); }
      if (!B.bekannt.has(a.nr)) { B.bekannt.add(a.nr); B.n.erschienen++; if (wagenImBlick(V, a, sp, T.si)) fehler('P1', 'Wagen ' + a.nr + ' (' + a.einheit + ') erscheint im Blick (' + Math.round(Math.hypot(V.koerper(a).x - sp.x, V.koerper(a).y - sp.y)) + ' m)'); }
      const u = E.get(a.einheit); if (u) { if (jetzt.has(u.id)) fehler('P8', 'zwei Wagen für ' + u.id); jetzt.set(u.id, a); B.waise.delete(a.nr); }
      else { const n = wagenImBlick(V, a, sp, T.si) ? 0 : (B.waise.get(a.nr) || 0) + 1; B.waise.set(a.nr, n); if (n > SOLL.waise_runden) { fehler('P8', 'Wagen ' + a.nr + ' ohne Einheit (' + a.einheit + ') außer Sicht seit ' + n + ' Runden'); B.waise.set(a.nr, -1e9); } }
    }
    for (const u of P.einheiten) {
      const a = jetzt.get(u.id), q = P.lage(u);
      if (a) {
        B.n.wagen_runden++; if (q && faehrt(u, t) && Math.hypot(q.x - sp.x, q.y - sp.y) <= SOLL.geist_m) B.n.nah++;
        // P2 Lage
        const k = V.koerper(a); if (!q || Math.hypot(q.x - k.x, q.y - k.y) > SOLL.lage_m) fehler('P2', u.id + ': Lage ' + (q ? Math.hypot(q.x - k.x, q.y - k.y).toFixed(2) + ' m' : 'null') + ' neben dem Wagen');
        if (Math.abs(a.l - SOLL.laenge[u.art]) > 1e-9) fehler('P2', u.id + ': Wagen ' + a.l + ' m lang (Soll ' + SOLL.laenge[u.art] + ' m, ' + u.art + ')');
        const s0 = aufSpur0(P, V, a); if (u.r !== s0.r || Math.abs(u.d - s0.d) > SOLL.d_m) fehler('P2', u.id + ': r/d ' + u.r + '/' + (+u.d).toFixed(1) + ' statt ' + s0.r + '/' + s0.d.toFixed(1));
        // P3 Tempo: höchstens wie die Einheit (nach einem Wechsel zu langsamer SOLL.v_gnade_s Zeit zum Bremsen)
        const ein = einsatzFahrt(u, t), rr = richtungVon(V, a), grenze = ein ? Math.min(SOLL.v_einsatz_max, SOLL.v_einsatz_mal * tempoR(V, rr)) : Math.min(SOLL.v_streife, tempoR(V, rr));
        const z = a.v > grenze + SOLL.v_rand ? (B.schnell.get(u.id) || 0) + 1 : 0; B.schnell.set(u.id, z); if (z === SOLL.v_gnade_s * RUNDEN) fehler('P3', u.id + ': ' + a.v.toFixed(1) + ' m/s über ' + grenze.toFixed(1) + ' seit ' + SOLL.v_gnade_s + ' s (' + u.zustand + ')');
        // P4 Blaulicht (eine Runde Versatz erlaubt)
        if (!!a.einsatz !== ein) { const n = (B.flag.get(u.id) || 0) + 1; B.flag.set(u.id, n); if (n === 2) fehler('P4', u.id + ': einsatz=' + !!a.einsatz + ', Einheit ' + u.zustand + '/' + u.modus); } else B.flag.set(u.id, 0);
        if (a.einsatz) B.n.einsatz_runden++; if (u.zustand === 'einsatz' && t < u.ab) B.n.ausruecken++;
        if (!!a.blaulicht !== blaulicht(u, t)) { const n = (B.blau.get(u.id) || 0) + 1; B.blau.set(u.id, n); if (n === 2) fehler('P4', u.id + ': Balken blau=' + !!a.blaulicht + ', Einheit ' + u.zustand); } else B.blau.set(u.id, 0);
        { const sg0 = V.seg.get(a.seg); if (!a.einsatz && sg0.art === 'spur' && V.amRot(sg0) && a.v < 0.3 && sg0.L.l - a.d < 10) B.n.rot_gewartet++; }
        const vor = B.vorher.get(a.nr), sg = V.seg.get(a.seg);
        if (vor && vor.seg !== a.seg && sg.art === 'spur' && vor.seg[0] === 'S' && vor.seg.split('_')[0] === a.seg.split('_')[0] && u.weg.length) { B.n.spurwechsel++; if (PAAR.has(vor.seg.slice(1) + '>' + u.weg[0])) fehler('P5', u.id + ': Spurwechsel ' + vor.seg + ' → ' + a.seg + ', obwohl der Bogen nach ' + u.weg[0] + ' aus der alten Spur geht'); }
        if (vor && vor.seg !== a.seg && sg.art === 'bogen') { B.n.rot_geprueft++; if (!vor.einsatz && V.licht(sg.b.id) === 'rot' && vor.licht === 'rot') fehler('P4', u.id + ': ohne Blaulicht bei Rot in den Knoten (Bogen ' + sg.b.id + ')'); }
        // P5 Weg: der nächste Bogen des Wagens führt in die nächste Richtung der Einheit
        if (u.zr !== null && u.zr !== undefined && faehrt(u, t)) {
          let ok = true; const nx = sg.art === 'bogen' ? V.N.boegen[sg.b.id].nach[0] : a.frei !== null && a.frei !== undefined ? V.N.boegen[a.frei].nach[0] : a.weg.length ? V.N.boegen[a.weg[0]].nach[0] : null;
          if (u.weg.length) ok = nx === u.weg[0]; else ok = sg.art === 'spur' && sg.r === u.zr;
          const n = ok ? 0 : (B.unstimmig.get(u.id) || 0) + 1; B.unstimmig.set(u.id, n); if (n === SOLL.folge_runden + 1) fehler('P5', u.id + ': Wagen will nach ' + nx + ', Einheit nach ' + (u.weg[0] ?? u.zr) + ' (' + u.zustand + ')');
        }
        const m0 = B.modus.get(u.id); if (m0 && m0.z === 'einsatz' && m0.wagen && (u.zustand === 'sucht' || u.zustand === 'steht')) { B.n.ankunft++; const k = V.koerper(a), zp = P.punkt_bei(P.fahndung.ort ? P.fahndung.ort.x : k.x, P.fahndung.ort ? P.fahndung.ort.y : k.y); if (P.fahndung.ort && Math.hypot(k.x - zp.x, k.y - zp.y) > 15) fehler('P5', u.id + ': „angekommen“ ' + Math.round(Math.hypot(k.x - zp.x, k.y - zp.y)) + ' m vom Ziel'); }
      } else {
        // P1 Geist: fahrende Einheit ohne Wagen, ihr Punkt im Blick, bis 240 m; und außer Sicht bis 240 m ohne Wagen höchstens halten_s
        if (q && faehrt(u, t)) { const d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d <= SOLL.geist_m) { B.n.nah++; if ((T.si)(q, sp)) { B.n.geist++; B.ohne.set(u.id, 0); } else { const n = (B.ohne.get(u.id) || 0) + 1; B.ohne.set(u.id, n); if (n === (SOLL.halten_s + 1) * RUNDEN) fehler('P1', u.id + ': ' + Math.round(d) + ' m außer Sicht ohne Wagen seit ' + (SOLL.halten_s + 1) + ' s'); } } else B.ohne.set(u.id, 0); }
        // P6 Übergabe: der Wagen ist fort – Lage springt höchstens 5 m, die Einheit fährt weiter
        const w = B.vorher.get('u' + u.id); if (w && !B.sprung) { B.n.uebergaben++; if (!q || Math.hypot(q.x - w.k.x, q.y - w.k.y) > SOLL.sprung_m) fehler('P6', u.id + ': Lage springt ' + (q ? Math.hypot(q.x - w.k.x, q.y - w.k.y).toFixed(1) : 'null') + ' m beim Übergang fern');
          if (u.r !== null && !(Number.isInteger(u.r) && u.r >= 0 && u.r < P.RLEN.length)) fehler('P6', u.id + ': r ungültig ' + u.r);
          if (q) B.uebergabe.push({ u, q: { x: q.x, y: q.y }, r0: r }); }
      }
      if (u.r !== null && u.r !== undefined && !(Number.isInteger(u.r) && u.r >= 0 && u.r < P.RLEN.length)) fehler('P14', u.id + ': r ungültig ' + u.r);
      B.modus.set(u.id, { z: u.zustand, wagen: !!a });
    }
    for (const x of B.uebergabe.splice(0)) { if (r - x.r0 < SOLL.weiter_s * RUNDEN) { B.uebergabe.push(x); continue; } if (!P.einheiten.includes(x.u) || jetzt.has(x.u.id)) continue; const u = x.u, q = P.lage(u); if (faehrt(u, t) && q && Math.hypot(q.x - x.q.x, q.y - x.q.y) < SOLL.weiter_m) fehler('P6', u.id + ': fährt nach dem Übergang fern nicht weiter (' + u.zustand + ')'); }
    // Merken für die nächste Runde
    B.vorher = new Map(); for (const a of V.autos) if (a.typ === 'polizei') { const sg = V.seg.get(a.seg), nb = sg.art === 'spur' && (a.frei ?? null) !== null ? a.frei : null; B.vorher.set(a.nr, { seg: a.seg, einsatz: !!a.einsatz, licht: nb !== null ? V.licht(nb) : null }); const u = E.get(a.einheit); if (u) B.vorher.set('u' + u.id, { k: V.koerper(a) }); }
    // P14: Stöße mit Polizeiwagen, Fahrten ohne Freigabe, Einheit ohne Spur
    if (V.z.zusammenstoss > B.stoss0) { const pol = new Set(V.autos.filter(a => a.typ === 'polizei').map(a => a.nr)); for (const x of (V.stoesse || []).slice(-(V.z.zusammenstoss - B.stoss0))) if (pol.has(x.a[0]) || pol.has(x.b[0])) fehler('P14', 'Stoß mit Polizeiwagen ' + JSON.stringify([x.a[0], x.b[0]])); B.stoss0 = V.z.zusammenstoss; }
    if (V.z.ohne_freigabe > B.ofg0) { fehler('P14', 'Fahrt ohne Freigabe (' + (V.z.ohne_freigabe - B.ofg0) + ')'); B.ofg0 = V.z.ohne_freigabe; }
    const pz = P.pruefe(); if (pz.einheit_ohne_spur) fehler('P14', 'Einheit ohne Spur: ' + pz.einheit_ohne_spur);
    B.sprung = false;
  };
  return B;
}
const lauf = (T, B, s, jede) => { const n = Math.round(s * RUNDEN); for (let k = 0; k < n; k++) { if (jede && jede(k) === false) return k; T.W.schritt(); if (B) B.runde(); } return n; };

// Für Untersuchungen: B5_LIB=1 liefert die Hilfen, ohne zu prüfen
if (process.env.B5_LIB) { module.exports = { welt, ORT, beobachter, lauf, fahndung, wagenVon, sicht, einsatzFahrt, faehrt, aufSpur0, SOLL }; return; }
// ================= Langläufe (Beobachter: P1–P8, P14) =================
const LANG = [
  { ort: 'Test: Gesamt – Markt (alles zusammen, Messwerte)', saat: 21, stunde: 14, tat: [['raub_passant', 'zeuge', 150]], s: 120 },
  { ort: 'Test: Verkehr B – Hupen an der Ampel (Bahnhof)', saat: 22, stunde: 17, tat: [['ueberfall_laden', 'polizei']], s: 150 },
  { ort: 'Test: Polizei II – Festnahme (Streife kommt)', saat: 23, stunde: 22, tat: [['ueberfall_laden', 'polizei'], ['ueberfall_laden', 'polizei']], s: 150 },
  { ort: 'Test: Verkehr B – Wagentypen Hafen (Tag)', saat: 24, stunde: 9, tat: [['raub_passant', 'zeuge', -150]], s: 120, drehen: true },
  { ort: 'Test: Seitenstraße der Meile', saat: 25, stunde: 2, tat: [['ueberfall_laden', 'polizei']], s: 120, drehen: true },
  { ort: 'Test: Bus – Bahnhof (Linien 2 und 3)', saat: 26, stunde: 12, tat: [], s: 120, drehen: true }
];
const GESAMT = { erschienen: 0, entfernt: 0, einsatz_runden: 0, ankunft: 0, geist: 0, nah: 0, uebergaben: 0, rot_geprueft: 0, wagen_runden: 0, ausruecken: 0, rot_gewartet: 0, spurwechsel: 0 }, FEHL = {}, ZEILEN = [];
if (['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P14'].some(will)) {
  for (const L of LANG) {
    const T = welt({ ort: ORT(L.ort), saat: L.saat, stunde: L.stunde }), B = beobachter(T);
    lauf(T, B, 3); for (const [art, q, ab] of L.tat) fahndung(T, art, q, ab);
    lauf(T, B, L.s, k => { if (L.drehen) T.W.spieler.blick += 0.3 / RUNDEN; if (k === Math.round(L.s * RUNDEN / 2)) { B.sprung = true; T.sprung(); Object.assign(T.W.spieler, ORT(LANG[(LANG.indexOf(L) + 1) % LANG.length].ort)); } });
    for (const k of Object.keys(GESAMT)) GESAMT[k] += B.n[k]; for (const [k, l] of Object.entries(B.f)) FEHL[k] = (FEHL[k] || []).concat(l.map(x => L.ort.replace('Test: ', '') + ': ' + x));
    ZEILEN.push(L.ort.replace('Test: ', '') + ' ' + L.stunde + ' Uhr: Wagen ' + B.n.erschienen + ', entfernt ' + B.n.entfernt + ', Einsatz-Runden ' + B.n.einsatz_runden + ', Ankünfte ' + B.n.ankunft + ', Übergaben fern ' + B.n.uebergaben + ', Stufe ' + T.P.fahndung.stufe + ', Festnahmen ' + (T.Q ? T.Q.z.festnahmen : '–'));
  }
  const G = GESAMT, anteil = G.nah ? G.geist / G.nah : 0;
  const f1 = (FEHL.P1 || []).slice(); if (anteil > SOLL.geist_anteil) f1.push('Geist im Blick: ' + (100 * anteil).toFixed(2) + ' % der Einheits-Runden bis 240 m (Soll ≤ ' + 100 * SOLL.geist_anteil + ' %)'); if (!G.erschienen) f1.push('Fall leer: kein Polizeiwagen erschien');
  pruef(P_('P1'), !f1.length, f1.length ? f1 : ['Wagen erschienen ' + G.erschienen + ', alle außer Sicht; Geist im Blick ' + (100 * anteil).toFixed(2) + ' % von ' + G.nah + ' Einheits-Runden bis 240 m', ...ZEILEN]);
  const f2 = (FEHL.P2 || []).slice(); if (!G.wagen_runden) f2.push('Fall leer'); pruef(P_('P2'), !f2.length, f2.length ? f2 : ['Einheit = Wagen in ' + G.wagen_runden + ' Wagen-Runden']);
  const f3 = (FEHL.P3 || []).slice(); if (!G.einsatz_runden) f3.push('Fall leer: keine Einsatzfahrt mit Wagen'); pruef(P_('P3'), !f3.length, f3.length ? f3 : ['nie schneller als die Einheit (' + G.wagen_runden + ' Wagen-Runden, davon ' + G.einsatz_runden + ' im Einsatz)']);
  const f4 = (FEHL.P4 || []).slice(); if (!G.einsatz_runden) f4.push('Fall leer: kein Blaulicht'); if (!G.rot_gewartet) f4.push('Fall leer: keine Streife wartete an Rot');   // Ausrücken mit Wagen: Szene auf der freien 50er-Straße if (!G.rot_geprueft) f4.push('Fall leer: kein Polizeiwagen fuhr in einen Knoten'); pruef(P_('P4'), !f4.length, f4.length ? f4 : ['Blaulicht genau im Einsatz (nicht beim Ausrücken: ' + G.ausruecken + ' Runden), Balken nach Regel; ' + G.rot_geprueft + ' Einfahrten in Knoten geprüft, an Rot gewartet ' + G.rot_gewartet + ' Runden']);
  const f5 = (FEHL.P5 || []).slice(); if (!G.ankunft) f5.push('Fall leer: keine Einsatzfahrt mit Wagen kam an'); pruef(P_('P5'), !f5.length, f5.length ? f5 : ['Wagen folgt dem Weg der Einheit; Ankünfte mit Wagen ' + G.ankunft]);
  const f6 = (FEHL.P6 || []).slice(); if (!G.uebergaben) f6.push('Fall leer: keine Übergabe fern'); pruef(P_('P6'), !f6.length, f6.length ? f6 : ['Übergaben fern ' + G.uebergaben + ', Sprung ≤ ' + SOLL.sprung_m + ' m, fahren weiter']);
  const f7 = (FEHL.P7 || []).slice(); if (!G.entfernt) f7.push('Fall leer: kein Polizeiwagen entfernt'); pruef(P_('P7'), !f7.length, f7.length ? f7 : ['entfernt ' + G.entfernt + ', alle außer Sicht']);
  pruef(P_('P8'), !(FEHL.P8 || []).length, (FEHL.P8 || []).length ? FEHL.P8 : ['nie zwei Wagen je Einheit, keine Waise außer Sicht']);
  pruef(P_('P14'), !(FEHL.P14 || []).length, (FEHL.P14 || []).length ? FEHL.P14 : ['keine Stöße mit Polizeiwagen, keine Fahrt ohne Freigabe, keine Einheit ohne Spur (' + LANG.length + ' Läufe)']);
}

// Hilfen für die Szenen: Punkt der Polizei auf dem Spurnetz in Abstand dist hinter dem Spieler (außer Sicht), auf einer Straße mit Tempo ≥ 8 m/s
function punktHinter(T, dist) { const sp = T.W.spieler, P = T.P; for (const dd of [dist, dist + 20, dist - 20, dist + 40]) for (let w = 0; w < 6.28; w += 0.2) { const x = sp.x - Math.cos(sp.blick + w * 0.25 * (w > 3.14 ? -1 : 1)) * dd, y = sp.y - Math.sin(sp.blick + w * 0.25 * (w > 3.14 ? -1 : 1)) * dd, q = P.punkt_bei(x, y);
  if (Math.abs(Math.hypot(q.x - sp.x, q.y - sp.y) - dd) < 15 && !T.si(q, sp) && T.V.N.richtungen[q.r].tempo >= 8 && q.d > 30 && q.d < P.RLEN[q.r] - 30) return q; } return null; }

// ================= P3/P4 Szene: freie 50er-Straße (Richtung 525, 972 m), ohne anderen Verkehr, Sicht aus; der Spieler fährt 30 m hinter dem Wagen mit =================
// Streife: erreicht 8 m/s und nie mehr; Einsatz: beim Ausrücken (1 Spielminute) ohne Blaulicht, danach Blaulicht und 1,2 × 50 km/h (16,7 m/s) – Untergrenzen, damit „zu langsam“ auch auffällt
if (will('P3') || will('P4')) {
  const f3 = [], f4 = [], t3 = []; const T = welt({ saat: 81, dichte: 0, sichtbar: () => false, ort: { x: 0, y: 0, blick: 0 } }), V = T.V, P = T.P, R0 = 525; lauf(T, null, 0.5);
  const u = P.einheiten[0], q0 = P.punkt(R0, 100); Object.assign(T.W.spieler, { x: q0[0], y: q0[1] }); P.stelle(u, R0, 100); P.plane(u, R0, 450, 'streife');
  const mit = () => { const a = wagenVon(V, u)[0]; if (a) { const k = V.koerper(a); T.W.spieler.x = k.x - Math.cos(k.a) * 30; T.W.spieler.y = k.y - Math.sin(k.a) * 30; } return a; };
  let vs = 0, ws = 0; lauf(T, null, 40, () => { const a = mit(); if (a && V.seg.get(a.seg).r === R0 && u.zustand === 'streife') { vs = Math.max(vs, a.v); ws++; } if (u.zr === null) return false; });
  if (!ws) f3.push('Szene Streife: Fall leer – kein Wagen auf der Straße'); else if (vs > SOLL.v_streife + SOLL.v_rand || vs < SOLL.v_streife - 0.3) f3.push('Streife auf freier 50er-Straße höchstens ' + vs.toFixed(2) + ' m/s (Soll ' + SOLL.v_streife + ')');
  u.zustand = 'einsatz'; u.ab = T.W.uhr.t + 60; P.plane(u, R0, 900, 'einsatz'); const ab = u.ab; let blauVor = 0, vor = 0, ve = 0, we = 0, blau = 0;
  lauf(T, null, 40, () => { const a = mit(); if (!a) return; if (T.W.uhr.t < ab) { vor++; if (a.einsatz || a.blaulicht) blauVor++; } else if (V.seg.get(a.seg).r === R0 && u.zustand === 'einsatz') { we++; if (a.einsatz) blau++; ve = Math.max(ve, a.v); } if (u.zustand !== 'einsatz') return false; });
  const vsoll = Math.min(SOLL.v_einsatz_max, SOLL.v_einsatz_mal * 13.89);
  if (!vor) f4.push('Szene Einsatz: Fall leer – kein Ausrücken mit Wagen'); else if (blauVor) f4.push('Blaulicht schon beim Ausrücken (' + blauVor + ' Runden)');
  if (!we) f3.push('Szene Einsatz: Fall leer'); else { if (ve > vsoll + SOLL.v_rand || ve < vsoll - 0.5) f3.push('Einsatz auf freier 50er-Straße höchstens ' + ve.toFixed(2) + ' m/s (Soll ' + vsoll.toFixed(2) + ')'); if (blau < we) f4.push('Einsatz ohne Blaulicht in ' + (we - blau) + ' Runden'); }
  t3.push('freie 50er-Straße: Streife bis ' + vs.toFixed(2) + ' m/s, Einsatz bis ' + ve.toFixed(2) + ' m/s (Soll ' + vsoll.toFixed(2) + '), Ausrücken ' + vor + ' Runden ohne Blaulicht');
  if (will('P3')) pruef(P_('P3'), !f3.length, f3.length ? f3 : t3); if (will('P4')) pruef(P_('P4'), !f4.length, f4.length ? f4 : t3);
}

// ================= P5 Szene: der Verkehr legt den Wagen auf einen anderen Bogen (Freigabe schon erteilt) – die Einheit folgt ihm =================
// so plant der Verkehr um, wenn keine passende Spur mehr erreichbar ist; hier mit der Freigabe zugleich, damit die Nachplanung am Eintritt in die neue Richtung geprüft wird
if (will('P5')) {
  const f = [], t5 = []; const T = welt({ saat: 83, dichte: 0, sichtbar: () => false, ort: { x: 0, y: 0, blick: 0 } }), V = T.V, P = T.P; lauf(T, null, 0.5); const B = beobachter(T);
  const u = P.einheiten[0], R0 = 525, q0 = P.punkt(R0, 700); Object.assign(T.W.spieler, { x: q0[0], y: q0[1] }); P.stelle(u, R0, 700); const zq = P.punkt_bei(q0[0] + 900, q0[1] + 900); P.plane(u, zq.r, zq.d, 'streife');
  let getan = null; lauf(T, B, 60, () => { const a = wagenVon(V, u)[0]; if (!a) return; const k = V.koerper(a); T.W.spieler.x = k.x - 20; T.W.spieler.y = k.y; const sg = V.seg.get(a.seg);
    if (!getan && sg.art === 'spur' && a.frei !== null && a.frei !== undefined && a.weg[0] === a.frei) { const b = V.N.boegen[a.frei], alt = V.N.boegen.find(x => x.von[0] === b.von[0] && x.von[1] === b.von[1] && x.nach[0] !== b.nach[0] && x.art !== 'wende');
      if (alt) { a.weg = [alt.id]; a.frei = alt.id; getan = { r: alt.nach[0], runde: T.W.runde }; } }
    if (getan && T.W.runde > getan.runde + 30 * 10) return false; });
  if (!getan) f.push('Fall leer: kein Wagen mit Freigabe, kein anderer Bogen');
  // (b) neues Ziel mitten auf der Strecke (Polizei I plant um) und (c) der Verkehr legt den nächsten Bogen um, bevor er die Freigabe hat: in 3 Runden stimmt der Weg wieder (Beobachter)
  let neu = 0, um = 0; lauf(T, B, 90, () => { const a = wagenVon(V, u)[0]; if (!a) return; const k = V.koerper(a); T.W.spieler.x = k.x - 20; T.W.spieler.y = k.y; const sg = V.seg.get(a.seg);
    if (sg.art !== 'spur' || (a.frei !== null && a.frei !== undefined) || sg.L.l - a.d < 60 || u.zr === null) return;
    // neues Ziel hinter einem anderen Ausgang der nächsten Kreuzung (sonst bliebe der nächste Bogen derselbe, und es fiele nicht auf)
    if (!neu && a.weg.length) { const b = V.N.boegen[a.weg[0]], alt = V.N.boegen.find(x => x.von[0] === b.von[0] && x.nach[0] !== b.nach[0] && x.art !== 'wende'); if (alt && P.plane(u, alt.nach[0], Math.min(20, P.RLEN[alt.nach[0]]), 'streife') !== null && u.weg[0] === alt.nach[0]) neu = T.W.runde; return; }
    if (neu && !um && T.W.runde > neu + 90 && a.weg.length) { const b = V.N.boegen[a.weg[0]], alt = V.N.boegen.find(x => x.von[0] === b.von[0] && x.von[1] === b.von[1] && x.nach[0] !== b.nach[0] && x.art !== 'wende'); if (alt) { a.weg = [alt.id]; um = T.W.runde; } }
    if (um && T.W.runde > um + 90) return false; });
  if (!neu) f.push('Fall leer: kein neues Ziel mitten auf der Strecke'); if (!um) f.push('Fall leer: der Verkehr legte keinen Bogen um');
  f.push(...(B.f.P5 || []));
  t5.push(getan ? 'Wagen auf einen anderen Bogen gelegt (nach ' + getan.r + '): die Einheit plant von dort, Weg stimmig' : '–');
  pruef(P_('P5'), !f.length, f.length ? f : t5);
}

// ================= P8 Szene: Waise im Blick =================
// eine Streife mit Wagen 100 m vor dir im Blick; dann ist ihre Einheit fort: der Wagen bremst weich, steht ohne Blaulicht, bleibt, solange du hinsiehst; schaust du weg, ist er in 1 s fort
if (will('P8')) {
  const f = [], t8 = []; const T = welt({ ort: ORT('Test: Verkehr B – Hupen an der Ampel (Bahnhof)'), saat: 82 }), V = T.V, P = T.P; lauf(T, null, 1);
  const q = punktHinter(T, 120); const u = P.einheiten[0];
  if (!q) f.push('Waise: Fall leer – kein Punkt'); else { P.stelle(u, q.r, q.d); u.zustand = 'einsatz'; u.ab = 0; const zq = P.punkt_bei(q.x + 700, q.y - 700); P.plane(u, zq.r, zq.d, 'einsatz'); lauf(T, null, 1.5);
    const a = wagenVon(V, u)[0]; if (!a) f.push('Waise: Fall leer – kein Wagen'); else {
      lauf(T, null, 3); const k = V.koerper(a), sp = T.W.spieler; sp.blick = Math.atan2(k.y - sp.y, k.x - sp.x); const v0 = a.v; if (!a.blaulicht || u.zustand !== 'einsatz') f.push('Waise: Fall leer – vorher kein Blaulicht (' + u.zustand + ')');
      P.einheiten.splice(P.einheiten.indexOf(u), 1); let weg = 0, kv = V.koerper(a), blau = 0, im = true;
      lauf(T, null, 15, () => { if (!V.autos.includes(a)) return; const k2 = V.koerper(a); weg += Math.hypot(k2.x - kv.x, k2.y - kv.y); kv = k2; if (a.blaulicht || a.einsatz) blau++; sp.blick = Math.atan2(k2.y - sp.y, k2.x - sp.x); if (!wagenImBlick(V, a, sp, T.si)) im = false; });
      if (!im) f.push('Waise: Fall leer – Wagen nicht im Blick'); if (!V.autos.includes(a)) f.push('Waise im Blick entfernt'); else { if (a.v > 0.1) f.push('Waise steht nicht (' + a.v.toFixed(1) + ' m/s)'); if (weg > v0 * v0 / (2 * SOLL.brems) + SOLL.halt_rand_m) f.push('Waise hält erst nach ' + weg.toFixed(1) + ' m (aus ' + v0.toFixed(1) + ' m/s)'); }
      if (blau > 3) f.push('Waise mit Blaulicht (' + blau + ' Runden)');
      sp.blick += Math.PI; lauf(T, null, 1); if (V.autos.includes(a) && !wagenImBlick(V, a, sp, T.si)) f.push('Waise außer Sicht nach 1 s noch da');
      t8.push('Waise im Blick: hält aus ' + v0.toFixed(1) + ' m/s nach ' + weg.toFixed(1) + ' m, ohne Blaulicht, bleibt im Blick, fort nach dem Wegschauen'); P.einheiten.push(u); } }
  pruef(P_('P8'), !f.length, f.length ? f : t8);
}

// ================= P9 Stehen und wieder fahren, Versetzen =================
if (will('P9')) {
  const f = [], t9 = [];
  for (const [ort, saat] of [['Test: Verkehr B – Hupen an der Ampel (Bahnhof)', 31], ['Test: Gesamt – Markt (alles zusammen, Messwerte)', 32]]) {
    const T = welt({ ort: ORT(ort), saat }), V = T.V, P = T.P; lauf(T, null, 1);
    const q = punktHinter(T, 150); if (!q) { f.push(ort + ': Fall leer – kein Punkt hinter dem Spieler'); continue; }
    const u = P.einheiten[0]; P.stelle(u, q.r, q.d, { halt: true }); lauf(T, null, 1.5);
    // Versetzen: die Einheit steht jetzt 150 m hinter dir (Probe-Halt) – sie hat dort einen stehenden Wagen; dann fährt sie Streife
    let a = wagenVon(V, u)[0]; if (!a) { f.push(ort + ': nach dem Versetzen kein Wagen für die stehende Einheit (' + u.zustand + ')'); continue; } if (a.v > 0.05) f.push(ort + ': Wagen der stehenden Einheit fährt (' + a.v.toFixed(2) + ')'); u.zustand = 'streife';
    if (Math.hypot(V.koerper(a).x - q.x, V.koerper(a).y - q.y) > 12) f.push(ort + ': Wagen ' + Math.round(Math.hypot(V.koerper(a).x - q.x, V.koerper(a).y - q.y)) + ' m neben der Stelle');
    let n = 0; lauf(T, null, 20, () => !(a.v > 4 && u.zustand === 'streife' && V.autos.includes(a)) || n++ > 1e9 ? undefined : false);
    if (!(a.v > 4) || !V.autos.includes(a)) { f.push(ort + ': Fall leer – Wagen fährt nicht an (v ' + a.v.toFixed(1) + ')'); continue; }
    const v0 = a.v, k0 = V.koerper(a); u.zustand = 'halt'; let weg = 0, kv = k0, vv = a.v, bmax = 0, rr = 0; lauf(T, null, 20, () => { const k = V.koerper(a); weg += Math.hypot(k.x - kv.x, k.y - kv.y); kv = k; if (++rr % 3 === 0) { bmax = Math.max(bmax, (vv - a.v) * 10); vv = a.v; } });
    if (bmax > SOLL.brems + 1) f.push(ort + ': bremst mit ' + bmax.toFixed(1) + ' m/s² (Soll weich, ' + SOLL.brems + ' m/s²)');
    if (!V.autos.includes(a)) { f.push(ort + ': Wagen beim Halten verschwunden'); continue; }
    if (a.v > 0.1) f.push(ort + ': steht nach 20 s nicht (v ' + a.v.toFixed(2) + ')');
    const soll = v0 * v0 / (2 * SOLL.brems) + SOLL.halt_rand_m; if (weg > soll) f.push(ort + ': hält nach ' + weg.toFixed(1) + ' m (Soll ≤ ' + soll.toFixed(1) + ' m aus ' + v0.toFixed(1) + ' m/s)');
    const k1 = V.koerper(a); lauf(T, null, SOLL.steht_s); if (!V.autos.includes(a)) f.push(ort + ': stehender Wagen nach ' + SOLL.steht_s + ' s fort'); else if (Math.hypot(V.koerper(a).x - k1.x, V.koerper(a).y - k1.y) > 0.5) f.push(ort + ': stehender Wagen rollt');
    u.zustand = 'streife'; lauf(T, null, SOLL.los_s); const k2 = V.koerper(a); if (!V.autos.includes(a) || Math.hypot(k2.x - k1.x, k2.y - k1.y) < 3) f.push(ort + ': fährt nach dem Halten nicht wieder');
    // ohne Ziel (Polizei I wartet auf ein neues Streifenziel): der Wagen steht
    { lauf(T, null, 3, () => a.v > 3 ? false : undefined); const vz = a.v; u.zr = null; u.weg = []; u.warte = T.W.uhr.t + 1e6; lauf(T, null, 10); if (V.autos.includes(a) && a.v > 0.1) f.push(ort + ': ohne Ziel fährt der Wagen weiter (' + a.v.toFixed(1) + ' m/s aus ' + vz.toFixed(1) + ')'); u.warte = 0; lauf(T, null, 1); }
    // versetzt mit Wagen: an eine andere Stelle 150 m hinter dir – der alte Wagen ist fort, ein neuer steht dort
    T.W.spieler.blick += Math.PI / 2; const q2 = punktHinter(T, 150); let vs = '';
    if (!q2 || Math.hypot(q2.x - V.koerper(a).x, q2.y - V.koerper(a).y) < 40) f.push(ort + ': Fall leer – kein zweiter Punkt zum Versetzen'); else {
      // ist die Stelle gerade besetzt (Verkehr), wartet die Einheit dort (P15) – höchstens 10 s, bis ihr Wagen kommt
      P.stelle(u, q2.r, q2.d); lauf(T, null, 1.5); const pq = P.lage(u); lauf(T, null, 10, () => wagenVon(V, u).length ? false : undefined); const b = wagenVon(V, u);
      if (!b.length && Math.hypot(P.lage(u).x - pq.x, P.lage(u).y - pq.y) > 0.5) f.push(ort + ': versetzt ohne Wagen fährt die Einheit fern weiter');
      if (V.autos.includes(a) && a.einheit === u.id) f.push(ort + ': nach dem Versetzen fährt der alte Wagen weiter'); if (b.length !== 1 || Math.hypot(V.koerper(b[0]).x - q2.x, V.koerper(b[0]).y - q2.y) > 12) f.push(ort + ': nach dem Versetzen kein Wagen an der neuen Stelle');
      vs = ', versetzt mit Wagen'; }
    // die Einheit ist fort (wie Sperren und SEK am Ende der Fahndung): ihr Wagen außer Sicht in ≤ 1 s fort
    { const b = wagenVon(V, u)[0]; if (!b) f.push(ort + ': Fall leer – kein Wagen, dessen Einheit fort sein könnte'); else { P.einheiten.splice(P.einheiten.indexOf(u), 1); lauf(T, null, 1); if (V.autos.includes(b)) f.push(ort + ': Wagen ohne Einheit außer Sicht nach 1 s noch da'); P.einheiten.push(u); } }
    t9.push(ort.replace('Test: ', '') + ': versetzt 150 m hinter dich → Wagen, hält aus ' + v0.toFixed(1) + ' m/s nach ' + weg.toFixed(1) + ' m (Soll ≤ ' + soll.toFixed(1) + ', höchstens ' + bmax.toFixed(1) + ' m/s²), steht ' + SOLL.steht_s + ' s, fährt wieder' + vs + ', Wagen ohne Einheit fort');
  }
  pruef(P_('P9'), !f.length, f.length ? f : t9);
}

// ================= P10 Zugriff und Festnahme mit Wagen =================
if (will('P10')) {
  const f = [], t10 = [];
  const festnahme = (o) => { const T = welt(o); lauf(T, null, 2); fahndung(T, 'raub_passant', 'polizei'); let n = 0; lauf(T, null, SOLL.festnahme_s, k => { if (T.Q.z.festnahmen) { n = k; return false; } }); return { T, ok: T.Q.z.festnahmen > 0, s: n / RUNDEN }; };
  let mit = 0, ohne = 0;
  for (const saat of [41, 42, 43]) {
    const o = { ort: ORT('Test: Polizei II – Festnahme (Streife kommt)'), saat, stunde: 14 }, a = festnahme(o), b = festnahme(Object.assign({}, o, { ohne: true }));
    if (a.ok) mit++; if (b.ok) ohne++; if (b.ok && !a.ok) f.push('saat ' + saat + ': ohne Kern festgenommen nach ' + b.s.toFixed(0) + ' s, mit Kern nicht in ' + SOLL.festnahme_s + ' s');
    const wa = a.T.V.autos.some(x => x.typ === 'polizei') || a.T.PW && a.T.PW.z && a.T.PW.z.erschienen > 0;
    t10.push('saat ' + saat + ': mit Kern ' + (a.ok ? a.s.toFixed(0) + ' s' : 'nein') + (wa ? ' (mit Wagen)' : ' (ohne Wagen!)') + ', ohne Kern ' + (b.ok ? b.s.toFixed(0) + ' s' : 'nein'));
    if (a.ok && !wa) f.push('saat ' + saat + ': Fall leer – Festnahme ohne Polizeiwagen');
  }
  if (mit < 2) f.push('Fall leer: nur ' + mit + ' von 3 Festnahmen mit Kern');
  // Ziel hinter dem Wagen (Polizei II „kurz“): Sicht ausgeschaltet, damit der Wagen 25 m vor dir stehen darf; er fährt nicht rückwärts, kommt aber
  { const T = welt({ ort: ORT('Test: Polizei II – Festnahme (Streife kommt)'), saat: 44, sichtbar: () => false }), V = T.V, P = T.P; lauf(T, null, 1);
    // der Spieler steht auf der Fahrbahn (Punkt der Polizei), die Streife 25 m weiter auf derselben Richtung: Polizei II wählt das Ziel hinter ihr („kurz“, bis 40 m)
    const sp = T.W.spieler, q = P.punkt_bei(sp.x, sp.y), u = P.einheiten[0]; sp.x = q.x; sp.y = q.y; P.stelle(u, q.r, Math.min(P.RLEN[q.r] - 1, q.d + 25), { halt: true }); lauf(T, null, 1);
    const fz0 = T.Q.fahre_zu.bind(T.Q); let kurz_ = 0; T.Q.fahre_zu = (e, x, y) => { fz0(e, x, y); if (e === u && e.kurz !== null && e.kurz !== undefined) kurz_++; };
    const a = wagenVon(V, u)[0]; if (!a) f.push('kurz: Fall leer – kein Wagen am Platz');
    else { u.zustand = 'streife'; fahndung(T, 'raub_passant', 'polizei'); let rueck = 0, dmin = Infinity, d0 = null, s_ = 0; const vor = new Map();
      lauf(T, null, 180, k => { if (T.Q.z.festnahmen) return false; const b = wagenVon(V, u)[0]; if (b) { const sg = V.seg.get(b.seg), p = vor.get(b.nr); if (p && p.seg === b.seg && b.d < p.d - 0.01) rueck++; vor.set(b.nr, { seg: b.seg, d: b.d }); }
        if (u.kurz !== null && u.kurz !== undefined) s_++; });
      if (!kurz_) f.push('kurz: Fall leer – Polizei II wählte nie ein Ziel hinter dem Wagen');
      if (rueck) f.push('kurz: Wagen fährt ' + rueck + '-mal rückwärts'); if (!T.Q.z.festnahmen) f.push('kurz: keine Festnahme in 180 s (Zugriff ' + T.Q.z.zugriffe + ', kurz ' + kurz_ + '-mal gewählt)');
      t10.push('Ziel hinter dem Wagen (' + kurz_ + '-mal gewählt): ' + (T.Q.z.festnahmen ? 'festgenommen' : 'nein') + ', rückwärts ' + rueck); }
  }
  pruef(P_('P10'), !f.length, f.length ? f : t10);
}

// ================= P11 Unfall-Meldung (B5b) =================
if (will('P11')) {
  const f = [], t11 = []; let ohneStart = 0, mitWagenSpaeter = 0;
  const melde = (T, x, y) => { const nr = T.W.ereignisse.melde('unfall', { x, y, reichweite: 60, dauer: 60, von: 'test', daten: { wer: 'verkehr', autos: [] } }); T.W.ereignisse.melde('unfall_meldung', { x: x + 30, y, reichweite: 0, dauer: 1800, von: 'test', daten: { ereignis: nr, art: 'unfall', nr: 1 } }); return nr; };
  // (a) die nach Fahrzeit nächste freie Streife fährt hin, mit Blaulicht, steht 20 Spielminuten, dann wieder Streife; keine Fahndung
  for (const [ort, saat] of [['Test: Gesamt – Markt (alles zusammen, Messwerte)', 51], ['Test: Verkehr B – Hupen an der Ampel (Bahnhof)', 52]]) {
    const T = welt({ ort: ORT(ort), saat }), V = T.V, P = T.P; lauf(T, null, 2);
    const q = punktHinter(T, 120) || P.punkt_bei(T.W.spieler.x + 80, T.W.spieler.y), X = { x: q.x, y: q.y }, zp = P.punkt_bei(X.x, X.y);
    const kosten = P.einheiten.filter(u => u.art === 'streife' && u.zustand === 'streife' && u.r !== null).map(u => [P.plane(Object.assign({}, u, { weg: [] }), zp.r, zp.d, 'einsatz'), u]).filter(x => x[0] !== null).sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1));
    const t0 = T.W.uhr.t; melde(T, X.x, X.y); lauf(T, null, 0.2);
    const u = P.einheiten.find(e => e.zustand === 'unfall');
    if (!u) { f.push(ort + ': keine Streife fährt zum Unfall'); continue; }
    // Ausrücken (1 Spielminute = 2 echte s): so lange fährt sie nicht los und hat kein Blaulicht
    { const p0 = P.lage(u), mitW = !!wagenVon(V, u)[0]; let bl = 0; lauf(T, null, 1.6, () => { const a = wagenVon(V, u)[0]; if (a && a.einsatz) bl++; }); const p1 = P.lage(u);
      if (bl) f.push(ort + ': Blaulicht beim Ausrücken'); if (!mitW && Math.hypot(p1.x - p0.x, p1.y - p0.y) > 1) f.push(ort + ': fährt fern vor dem Ausrücken los'); ohneStart += !mitW; }
    if (kosten.length && u !== kosten[0][1]) f.push(ort + ': ' + u.id + ' fährt, nächste nach Fahrzeit wäre ' + kosten[0][1].id);
    let blau = 0, an = null, ende = null, stufe = 0; const zu = (kosten[0] ? kosten[0][0] : 600) * 1.5 + SOLL.unfall_rand_s;
    let wagenSpaeter = false, stehtBlau = 0, stehtOhne = 0; lauf(T, null, zu + SOLL.unfall_bleib_s / SPIELSEK + 20, k => { const a = wagenVon(V, u)[0]; if (a && u.zustand === 'unfall') wagenSpaeter = true; if (a && a.einsatz) blau++;
      if (a && an !== null && u.zustand === 'unfall') { if (a.blaulicht) stehtBlau++; else stehtOhne++; } stufe = Math.max(stufe, P.fahndung.stufe); const p = P.lage(u);
      if (an === null && u.zustand === 'unfall' && p && Math.hypot(p.x - zp.x, p.y - zp.y) <= SOLL.unfall_m && (!a || a.v < 0.1)) an = T.W.uhr.t;
      if (an !== null && ende === null && u.zustand !== 'unfall') { ende = T.W.uhr.t; return false; } });
    if (an === null) f.push(ort + ': ' + u.id + ' kommt nicht an (in ' + zu.toFixed(0) + ' s; ' + u.zustand + ')');
    else if (ende === null) f.push(ort + ': ' + u.id + ' bleibt am Unfall');
    else if (Math.abs(ende - an - SOLL.unfall_bleib_s) > 2 * SPIELSEK) f.push(ort + ': steht ' + ((ende - an) / 60).toFixed(1) + ' Spielminuten (Soll ' + SOLL.unfall_bleib_s / 60 + ')');
    if (ende !== null && u.zustand !== 'streife') f.push(ort + ': danach ' + u.zustand + ' statt streife');
    if (stufe || P.fahndung.punkte) f.push(ort + ': Fahndung aus dem Unfall (Stufe ' + stufe + ')'); if (stehtOhne) f.push(ort + ': am Unfall ohne blauen Balken (' + stehtOhne + ' Runden)'); else if (!stehtBlau && wagenSpaeter) f.push(ort + ': Fall leer – nie mit Wagen am Unfall gestanden');
    const mitWagen = blau > 0; if (wagenSpaeter) mitWagenSpaeter++; else f.push(ort + ': ' + u.id + ' kam ohne Wagen zum Unfall (' + Math.round(Math.hypot(X.x - T.W.spieler.x, X.y - T.W.spieler.y)) + ' m vor dir)'); t11.push(ort.replace('Test: ', '') + ': ' + u.id + ' (nächste nach Fahrzeit) ' + (an !== null ? 'kommt an nach ' + ((an - t0) / 60).toFixed(1) + ' Spielminuten' : 'nicht') + (mitWagen ? ', mit Blaulicht ' + (blau / RUNDEN).toFixed(0) + ' s' : ', ohne Wagen') + ', steht ' + (ende !== null && an !== null ? ((ende - an) / 60).toFixed(1) : '–') + ' Spielminuten');
  }
  if (!t11.some(x => /mit Blaulicht/.test(x))) f.push('Fall leer: keine Unfall-Fahrt mit Wagen und Blaulicht');
  if (!ohneStart) f.push('Fall leer: jede Unfall-Streife hatte schon beim Losfahren einen Wagen');
  // (d) während einer Fahndung: nur eine freie Streife (nicht eine im Einsatz); (f) endet die Fahndung während der Fahrt, fährt sie weiter zum Unfall
  { const T = welt({ saat: 55 }), P = T.P; lauf(T, null, 2); fahndung(T, 'ueberfall_laden', 'polizei'); lauf(T, null, 0.5); const ein = new Set(P.einheiten.filter(u => u.zustand === 'einsatz').map(u => u.id));
    const sp = T.W.spieler; melde(T, sp.x + 200, sp.y); lauf(T, null, 0.2); const u = P.einheiten.find(e => e.zustand === 'unfall');
    if (!ein.size) f.push('Fahndung: Fall leer – keine Streife im Einsatz'); if (!u) f.push('Fahndung: keine freie Streife fährt zum Unfall'); else if (ein.has(u.id)) f.push('Fahndung: ' + u.id + ' aus dem Einsatz zum Unfall geschickt');
    if (u) { P.ende(); lauf(T, null, 0.5); if (u.zustand !== 'unfall') f.push('Ende der Fahndung beendet den Unfall-Einsatz (' + u.zustand + ')'); t11.push('in der Fahndung: ' + u.id + ' (frei) fährt zum Unfall, Einsatz: ' + [...ein].join(', ') + '; Ende der Fahndung: ' + u.zustand); } }
  { const T = welt({ saat: 56 }), P = T.P; lauf(T, null, 1); for (const u of P.einheiten) u.zustand = 'halt'; melde(T, T.W.spieler.x + 60, T.W.spieler.y);
    lauf(T, null, 55); P.einheiten[1].zustand = 'streife'; lauf(T, null, 2); if (P.einheiten[1].zustand !== 'unfall') f.push('wartet: nach ' + (57 * SPIELSEK / 60).toFixed(1) + ' Spielminuten nicht mehr bedient (Soll bis ' + SOLL.unfall_warte_s / 60 + ')'); }
  // (b) keine Streife frei: die Meldung wartet; wird eine frei, fährt sie; (c) nach 30 Spielminuten verfällt die Meldung
  { const T = welt({ saat: 53 }), P = T.P; lauf(T, null, 1); for (const u of P.einheiten) u.zustand = 'halt';
    const sp = T.W.spieler; melde(T, sp.x + 60, sp.y); lauf(T, null, 10); if (P.einheiten.some(u => u.zustand === 'unfall')) f.push('wartet: Streife im Halt fährt doch');
    P.einheiten[1].zustand = 'streife'; lauf(T, null, 2); if (P.einheiten[1].zustand !== 'unfall') f.push('wartet: frei gewordene Streife fährt nicht (' + P.einheiten[1].zustand + ')');
    const T2 = welt({ saat: 54 }), P2 = T2.P; lauf(T2, null, 1); for (const u of P2.einheiten) u.zustand = 'halt'; melde(T2, T2.W.spieler.x + 60, T2.W.spieler.y);
    lauf(T2, null, SOLL.unfall_warte_s / SPIELSEK + 5); P2.einheiten[1].zustand = 'streife'; lauf(T2, null, 2); if (P2.einheiten[1].zustand === 'unfall') f.push('verfällt: Meldung nach ' + (SOLL.unfall_warte_s / 60 + 2.5) + ' Spielminuten noch bedient');
    t11.push('ohne freie Streife wartet die Meldung und wird bedient, sobald eine frei ist; nach ' + SOLL.unfall_warte_s / 60 + ' Spielminuten verfällt sie'); }
  pruef(P_('P11'), !f.length, f.length ? f : t11);
}

// ================= P12 Gleichlauf ohne Wagen, wiederholbar =================
if (will('P12')) {
  const f = [], t12 = [];
  const hash = T => { let h = 0x811C9DC5; const m = v => { h = Math.imul(h ^ (Math.round(v * 1000) | 0), 0x01000193) >>> 0; }; for (const v of T.P.zustand()) m(v); for (const u of T.P.einheiten) { m(u.d); m(u.r ?? -1); }
    for (const a of T.V.autos) { m(a.nr); m(a.d); m(a.v); } for (const x of T.F.leute) { m(x.nr); m(x.s); } return h; };
  // Spieler am Rand der Stadt (weit weg von den Streifen): bis zum ersten Polizeiwagen gleich wie ohne Kern
  let gleich = 0, erst = null;
  { const o = { ort: { x: -5000, y: -5000, blick: 0 }, saat: 61 }, A = welt(o), Bw = welt(Object.assign({}, o, { ohne: true }));   // erster Schritt weit außerhalb der Stadt
    // nach dem ersten Schritt (die Streifen stehen jetzt) der Ort, der am weitesten von allen Streifen weg ist – in beiden Welten derselbe
    A.W.schritt(); Bw.W.schritt(); let best = null, bd = -1; for (const x of D0.orte) { if (!/^Test: /.test(x.n)) continue; const m = Math.min(...A.P.einheiten.map(u => { const q = A.P.lage(u); return Math.hypot(q.x - x.x, q.y - x.z); })); if (m > bd) { bd = m; best = x; } }
    for (const T of [A, Bw]) Object.assign(T.W.spieler, { x: best.x, y: best.z, blick: best.blick || 0 }); t12.push('Ort ' + best.n.replace('Test: ', '') + ', nächste Streife ' + Math.round(bd) + ' m');
    for (let k = 0; k < 120 * RUNDEN; k++) { A.W.schritt(); Bw.W.schritt(); if (A.V.autos.some(a => a.typ === 'polizei')) { erst = k; break; } if (hash(A) !== hash(Bw)) { f.push('Runde ' + k + ': ohne Polizeiwagen anders als ohne Kern'); break; } gleich++; } }
  if (gleich < 300) f.push('Fall leer: nur ' + gleich + ' Runden ohne Polizeiwagen');
  t12.push(gleich + ' Runden gleich wie ohne Kern' + (erst !== null ? ' (erster Polizeiwagen in Runde ' + erst + ')' : ''));
  // ohne Sicht-Lücke (alles im Blick) entsteht nie ein Wagen: die ganze Welt mit Fahndung, Zugriff und Festnahme läuft wie ohne Kern (Befund 2.4)
  { const o = { ort: ORT('Test: Polizei II – Festnahme (Streife kommt)'), saat: 63, sichtbar: () => true }, A = welt(o), Bw = welt(Object.assign({}, o, { ohne: true })); let n = 0, zug = 0;
    for (let k = 0; k < 120 * RUNDEN; k++) { if (k === 60) for (const T of [A, Bw]) fahndung(T, 'raub_passant', 'polizei'); A.W.schritt(); Bw.W.schritt(); if (A.P.einheiten.some(u => u.zustand === 'zugriff')) zug++; if (hash(A) !== hash(Bw)) { f.push('alles im Blick: Runde ' + k + ' anders als ohne Kern'); break; } n++; }
    if (!zug) f.push('alles im Blick: Fall leer – kein Zugriff'); t12.push('alles im Blick: ' + n + ' Runden mit Fahndung gleich wie ohne Kern (Zugriff ' + zug + ' Runden, Festnahmen ' + A.Q.z.festnahmen + ')'); }
  { const o = { ort: ORT('Test: Polizei II – Festnahme (Streife kommt)'), saat: 62 }, A = welt(o), B2 = welt(o); for (const T of [A, B2]) { lauf(T, null, 2); fahndung(T, 'ueberfall_laden', 'polizei'); lauf(T, null, 40); }
    const pa = A.W.pruefsumme(), pb = B2.W.pruefsumme(), wa = A.V.autos.filter(a => a.typ === 'polizei').length; if (pa !== pb) f.push('zwei Läufe verschieden: ' + pa + ' / ' + pb); if (!wa && !(A.PW && A.PW.z && A.PW.z.erschienen)) f.push('Fall leer: kein Polizeiwagen im Wiederholungslauf');
    t12.push('zwei Läufe mit Fahndung gleich (Prüfsumme ' + pa + ', Polizeiwagen jetzt ' + wa + ')'); }
  pruef(P_('P12'), !f.length, f.length ? f : t12);
}

// ================= P13 Unberührt =================
if (will('P13')) {
  const f = [], crypto = require('crypto'), sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  const STAND_B = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/k3-stand-b.json'), 'utf8'));
  // Prüfsummen als Zahl, nicht als Commit (F78); npc, fuss, polizei, fahren, npc2, Motor wie in k3-verkehrsleute R7 (Stand 2aed1bf), polizei2.js Stand fc6f61a (29.11., 01:07)
  const SHA = { 'src/k3/npc.js': '544490488bfcbbc8b83f52ada5cb22f512372c38', 'src/k3/fuss.js': 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8', 'src/k3/polizei.js': 'e919e5afa62469149576e01684e65e407ba95f77',
    'src/k3/fahren.js': '9cdb3bd8afc8222ec7219df72c096a4c6b0b4c96', 'src/k3/npc2.js': 'd409eedc0629fca1dc7b73dcdbe4fbb2d05b82e0', 'tools/welt_motor.html': 'a933aeda99ab156f896248957b1170853621c544',
    'src/k3/polizei2.js': '355ffa61b8546734affdc08a336c404b5dc07f8a' };
  for (const [d, h] of Object.entries(SHA)) if (sha(d) !== h) f.push(d + ' geändert');
  if (!STAND_B['src/k3/verkehr.js'] || STAND_B['src/k3/verkehr.js'].sha1 !== sha('src/k3/verkehr.js')) f.push('src/k3/verkehr.js nicht im Stand der Spur');
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(P_('P13'), !f.length, f.length ? f : ['polizei.js, polizei2.js, npc.js, npc2.js, fuss.js, fahren.js, Motor unverändert; verkehr.js wie test/k3-stand-b.json']);
}

// ================= P15 Spielstart =================
if (will('P15')) {
  const f = [], t15 = []; let mit = 0, alle = 0;
  for (const saat of [71, 72, 73]) {
    const T = welt({ saat }), V = T.V, P = T.P; T.W.schritt();
    // der Spieler steht 150 m vor der ersten Streife und schaut von ihr weg (der Spielstart mit einer Einheit in der Nähe)
    const u = P.einheiten[saat % P.einheiten.length], q = P.lage(u); T.W.spieler.x = q.x + 150; T.W.spieler.y = q.y; T.W.spieler.blick = 0;
    lauf(T, null, SOLL.start_s); alle++;
    const a = wagenVon(V, u)[0], q2 = P.lage(u), d = Math.hypot(q2.x - T.W.spieler.x, q2.y - T.W.spieler.y);
    // nimmt ein anderer (Blase, Sprung) den Wagen weg, fährt die Einheit fern weiter und bekommt nah wieder einen Wagen
    if (a) { V.entferne(a); lauf(T, null, 1.5); const b = wagenVon(V, u)[0]; if (!b) f.push('saat ' + saat + ': nach dem Entfernen durch einen anderen kein neuer Wagen für ' + u.id); else if (b === a) f.push('saat ' + saat + ': entfernter Wagen gilt weiter'); }
    if (a) mit++; else if (d <= SOLL.erz_m - 10 && !T.si(q2, T.W.spieler) && !(T.PW && T.PW.wartet && T.PW.wartet(u))) f.push('saat ' + saat + ': ' + u.id + ' ' + Math.round(d) + ' m außer Sicht, nach ' + SOLL.start_s + ' s ohne Wagen');
    t15.push('saat ' + saat + ': ' + u.id + (a ? ' hat einen Wagen' : ' ohne Wagen') + ' (' + Math.round(d) + ' m)');
  }
  if (!mit) f.push('Fall leer: keine Einheit bekam beim Start einen Wagen');
  // Platz besetzt: ein stehender Wagen genau dort, wo der Polizeiwagen hin müsste – die Einheit wartet fern an der Stelle (höchstens 60 s), dann kommt ihr Wagen
  { const T = welt({ saat: 74 }), V = T.V, P = T.P; T.W.schritt(); const u = P.einheiten[0], q = P.lage(u); T.W.spieler.x = q.x + 150; T.W.spieler.y = q.y; T.W.spieler.blick = 0;
    const sg = V.seg.get('S' + u.r + '_0'), d = u.d * sg.L.l / P.RLEN[u.r], X = V.neu(sg.id, Math.min(sg.L.l, d + 3), { v: 0, klasse: 'normal', weg: [] }); const st = () => { if (V.autos.includes(X)) { X.v = 0; X.d = Math.min(sg.L.l, d + 3); X.steht = 0; X.warten = 0; } };
    const p0 = P.lage(u); let ohne = true; lauf(T, null, SOLL.halten_s - 1, () => { st(); if (wagenVon(V, u).length) ohne = false; }); const p1 = P.lage(u);
    if (!ohne) f.push('besetzt: Wagen trotz besetztem Platz'); if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 0.5) f.push('besetzt: Einheit fährt fern weiter (' + Math.hypot(p1.x - p0.x, p1.y - p0.y).toFixed(1) + ' m nach ' + (SOLL.halten_s - 1) + ' s), statt zu warten');
    // nach 60 s fährt sie fern weiter (nichts hängt für immer, verbindungen.md 2.12)
    lauf(T, null, 4, () => { st(); }); const p2 = P.lage(u); if (Math.hypot(p2.x - p1.x, p2.y - p1.y) < 1 && !wagenVon(V, u).length) f.push('besetzt: nach ' + (SOLL.halten_s + 3) + ' s wartet die Einheit noch');
    t15.push('Platz besetzt: Einheit wartet ' + (SOLL.halten_s - 1) + ' s an der Stelle und fährt danach fern weiter'); }
  { const T = welt({ saat: 75 }), V = T.V, P = T.P; T.W.schritt(); const u = P.einheiten[0], q = P.lage(u); T.W.spieler.x = q.x + 150; T.W.spieler.y = q.y; T.W.spieler.blick = 0;
    const sg = V.seg.get('S' + u.r + '_0'), d = u.d * sg.L.l / P.RLEN[u.r], X = V.neu(sg.id, Math.min(sg.L.l, d + 3), { v: 0, klasse: 'normal', weg: [] }); const st = () => { if (V.autos.includes(X)) { X.v = 0; X.d = Math.min(sg.L.l, d + 3); X.steht = 0; X.warten = 0; } };
    lauf(T, null, 5, st); V.entferne(X); lauf(T, null, 1); if (!wagenVon(V, u).length && Math.hypot(P.lage(u).x - T.W.spieler.x, P.lage(u).y - T.W.spieler.y) <= SOLL.erz_m - 10) f.push('besetzt: nach dem Freiwerden kein Wagen in 1 s'); t15.push('nach dem Freiwerden kommt der Wagen'); }
  pruef(P_('P15'), !f.length, f.length ? f : t15);
}

// ---------- Ergebnis ----------
let ok = 0; for (const p of PRUEF) { const g = erg.get(p) === true; if (g) ok++; log('  ' + (g ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' · ')); }
const rot = PRUEF.filter(p => erg.get(p) !== true).map(p => p.split(' ')[0]);
if (MUT) { console.log('ROT: ' + rot.join(',')); process.exit(0); }
log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen');
if (OHNE) process.exit(ok === PRUEF.length ? 0 : 1);
// Gegenproben (test/k3-polizeiwagen-mutationen.cjs): je Zeile eine Kopie von src/k3 mit einer verfälschten Stelle; muss in den genannten Prüfungen rot werden; der unveränderte Kern im selben Modus ROT leer (F73)
{
  const MU = require(path.join(ROOT, 'test/k3-polizeiwagen-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b5-'));
  const kopie = m => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]); for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', [__filename, '--kerne', d, '--mutation'].concat(nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER'));
    let rot = 0; const gr = [], z = new Array(MU.length); let i0 = 0;
    const arbeiter = async () => { while (i0 < MU.length) { const i = i0++, m = MU[i], d = kopie(m); if (!d) { z[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden'; gr.push(m[0]); continue; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : ''; if (!mm || /LÄDT NICHT/.test(o)) { z[i] = '  ✗ ' + m[0] + ' – lädt nicht'; gr.push(m[0]); } else if (r) { rot++; z[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { z[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gr.push(m[0]); } } };
    await Promise.all([arbeiter(), arbeiter(), arbeiter()]); console.log(z.join('\n'));
    const alle = ok === PRUEF.length && rot === MU.length && rot0 === '';
    console.log('ERGEBNIS: ' + ok + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gr.length ? ' (NICHT rot: ' + gr.join('; ') + ')' : '')); process.exit(alle ? 0 : 1);
  })();
}
