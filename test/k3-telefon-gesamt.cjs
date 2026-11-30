// THE BLOCK – Prüfung Telefon-Aufträge in der Gesamtwelt (Paket A9, Ausbau-Lauf 11 der Spur A, 29.11.2026, Auftrag 2026-11-29-0450-ausbau-a; Bauzettel docs/plan/bauzettel-telefon-ab.md).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „Auftrag läuft“ mit dem echten Geld, dem echten Aufstieg, Polizei I (Zellen, Fahndung),
// Polizei II (Festnahme, Gewahrsam, drinnen), dem eigenen Auto und den Fahrgast-Kernen in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Vor der Verknüpfung geschrieben; Ausgangswert am Zusammenbau ohne Telefon: art/karte3/telefon-gesamt-ausgangswert.txt. Daten: D der Probe-Spieldatei Gamedesign (F58) plus
// art/karte3/telefon-daten.json (k3tf), je Welt eine eigene Kopie (F71). Sollwerte in SOLL (F66). Aufruf: node test/k3-telefon-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GT1 Telefon in der Gesamtwelt', 'GT2 Festnahme, Gewahrsam und drinnen', 'GT3 im eigenen Auto und als Fahrgast', 'GT4 Fahndung der Polizei I', 'GT5 Gleichlauf und unberührt', 'GT6 Kontrolle am Ziel meldet der Polizei'];
const SOLL = { spielsek: 30, viertel: 7, ruf: 3, lohn_kurier_pf: 50000, lohn_fd_pf: 30000, nah_m: 3 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund'), FM: lade('flohmarkt') };
  if (fs.existsSync(path.join(DIR, 'telefon.js'))) M.TF = lade('telefon');
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const lies = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMD = lies('art/karte3/immobilien-daten.json'), FDS = lies('art/karte3/fund-daten.json'), FMS = lies('art/karte3/flohmarkt-daten.json'), TFS = lies('art/karte3/telefon-daten.json'), TFD = JSON.parse(TFS);
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS), k3tf: JSON.parse(TFS) }), D0 = neueD(), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Telefon-Aufträge in der Gesamtwelt (test/k3-telefon-gesamt.cjs) ===');
const tag0 = 1, saat = 7, START = tag0 * TAG + 10 * 3600;
function welt(o = {}) {
  const T = GS.baue(o.ohneTelefon ? Object.assign({}, M, { TF: undefined }) : M, neueD(), { saat, start: o.start ?? START });
  T.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 };
  return T;
}
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const an = (T, x, y) => { T.W.spieler.x = x; T.W.spieler.y = y; };
const fahndung_hier = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gt' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };
const nul = o => Object.values(o).every(v => v === 0);
const bar = T => ({ s: T.G.stand('sp:bar').s, w: T.G.stand('sp:bar').w });
const ok = r => !!(r && r.ok);
// klingelnde Zelle mit Angebot der Art (aus den reinen Funktionen des Kerns – hier wird die Verknüpfung geprüft, nicht die Regel)
const zelleMit = (T, art) => { if (!T.Tf) return null; const L = T.Tf.klingelnde(), f = M.TF.fenster(T.W.uhr.t); for (const z of L) if (M.TF.art_von(saat, z.id, f) === art) return z; return null; };
const nehme = (T, z) => { an(T, z.x + 1, z.y); const a = T.Tf.abnehmen(); return ok(a) && ok(T.Tf.annehmen()) ? a.angebot : null; };

// ---------- GT1 angemeldet, Zellen von Polizei I, Kurier mit echtem Geld und echtem Aufstieg ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Tf) f.push('Telefon ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.TF, D.k3tf)');
  else {
    if (!T.W.systeme.some(e => e.name === 'telefon' && e.s === T.Tf)) f.push('nicht in der Welt angemeldet (fehlt in Prüfsumme und Takt)');
    spielmin(T, 1); const L = T.Tf.klingelnde(); if (L.length !== SOLL.viertel) f.push('klingelnde Zellen ' + L.length + ' statt ' + SOLL.viertel);
    const tel = new Map(D0.k3p.telefone.map(t => [t[0], t])); if (L.some(z => !tel.has(z.id) || tel.get(z.id)[1] !== z.x || tel.get(z.id)[2] !== z.y)) f.push('Zelle nicht an der Lage von Polizei I');
    let z = zelleMit(T, 'kurier'); for (let i = 0; i < 12 && !z; i++) { T.W.laufe(6 * 3600); z = zelleMit(T, 'kurier'); }
    if (!z) f.push('Fall leer: kein Kurier'); else {
      const r0 = T.Au ? T.Au.ruf : NaN, b0 = bar(T), A = nehme(T, z); if (!A) f.push('Kurier nicht angenommen');
      else { an(T, A.a.x, A.a.y); spielmin(T, 0.2); an(T, A.b.x, A.b.y); spielmin(T, 0.2); const b1 = bar(T);
        if (!T.Tf.zuletzt || !T.Tf.zuletzt.ok || b1.w - b0.w !== SOLL.lohn_kurier_pf || b1.s !== b0.s) f.push('Kurier: ' + JSON.stringify(T.Tf.zuletzt) + ', bar +' + (b1.w - b0.w) + ' schwarz / +' + (b1.s - b0.s) + ' sauber');
        if (!T.Au || T.Au.ruf - r0 !== SOLL.ruf) f.push('Ruf des Aufstiegs der Welt +' + (T.Au ? T.Au.ruf - r0 : 'kein Aufstieg'));
        beleg = L.length + ' klingelnde Zellen an der Lage von Polizei I; Kurier ' + A.a.id + ' → ' + A.b.id + ': +' + (b1.w - b0.w) / 100 + ' DM schwarz, Ruf +' + (T.Au.ruf - r0); }
    }
    spielmin(T, 1); if (!nul(T.G.pruefe()) || !nul(T.Tf.pruefe())) f.push('Prüfung Geld/Telefon: ' + JSON.stringify([T.G.pruefe(), T.Tf.pruefe()]));
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GT2 Festnahme durch Polizei II beendet den Auftrag; im Gewahrsam und drinnen kein Abnehmen ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Tf || !T.Q || !T.P) f.push('Fall leer: ' + JSON.stringify([!!T.Tf, !!T.Q, !!T.P]));
  else {
    spielmin(T, 1); const z = T.Tf.klingelnde()[0], A = nehme(T, z); if (!A) f.push('Fall leer: nicht angenommen');
    else {
      fahndung_hier(T); spielmin(T, 1); const fn = T.Q.festnahme(); spielmin(T, 1);
      if (!T.Q.gewahrsam) f.push('Fall leer: Festnahme ' + JSON.stringify(fn));
      else {
        if (T.Tf.auftrag || !T.Tf.zuletzt || T.Tf.zuletzt.grund !== 'festnahme') f.push('nach der Festnahme: ' + JSON.stringify(T.Tf.zuletzt));
        // Fassung 2: nach dem angenommenen Auftrag klingelt im selben Fenster keine Zelle – die Uhr ohne Schritt ins nächste Fenster (der Gewahrsam bleibt)
        T.W.uhr.t = (M.TF.fenster(T.W.uhr.t) + 1) * M.TF.REGELN.fenster_s + 30; const L = T.Tf.klingelnde(); const z2 = L[0]; if (!z2) f.push('Fall leer: keine Zelle'); else { an(T, z2.x, z2.y); const a = T.Tf.abnehmen(); if (a.ok || a.grund !== 'gewahrsam') f.push('im Gewahrsam abnehmen: ' + JSON.stringify(a)); }
        const ag = T.Q.gewahrsam, ad = T.Q.drin; T.Q.gewahrsam = null; T.Q.drin = { art: 'unterschlupf', id: 'gt' }; const c = T.Tf.abnehmen(); T.Q.drin = ad; T.Q.gewahrsam = ag;
        if (c.ok || c.grund !== 'drinnen') f.push('drinnen abnehmen: ' + JSON.stringify(c));
        beleg = 'Festnahme der Polizei II beendet den Kurier (' + (T.Tf.zuletzt || {}).grund + '), im Gewahrsam und drinnen kein Abnehmen';
      }
    }
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GT3 im eigenen Auto und als Fahrgast kein Abnehmen; Fahrdienst mit dem eigenen Auto der Welt (T.auto) ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Tf) f.push('Fall leer');
  else {
    spielmin(T, 1); let z = zelleMit(T, 'fahrdienst'); for (let i = 0; i < 12 && !z; i++) { T.W.laufe(6 * 3600); z = zelleMit(T, 'fahrdienst'); }
    if (!z) f.push('Fall leer: kein Fahrdienst'); else {
      an(T, z.x, z.y); T.auto = { id: 'A1', farbe: 0, v: 0 }; const a = T.Tf.abnehmen(); T.auto = null; if (a.ok || a.grund !== 'im_auto') f.push('im Auto abnehmen: ' + JSON.stringify(a));
      for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k + ' fehlt'); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Tf.abnehmen(); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast abnehmen: ' + JSON.stringify(r)); }
      const b0 = bar(T), A = nehme(T, z); if (!A) f.push('Fahrdienst nicht angenommen');
      else { T.auto = { id: 'A1', farbe: 0, v: 4 }; an(T, A.a.x, A.a.y); spielmin(T, 0.2); if (T.Tf.auftrag.phase !== 'abholen') f.push('fahrendes Auto (4 m/s) nimmt den Fahrgast auf');
        T.auto.v = 0; spielmin(T, 0.2); if (!T.Tf.auftrag || T.Tf.auftrag.phase !== 'fahren') f.push('stehendes Auto nimmt den Fahrgast nicht auf');
        else { an(T, A.b.x, A.b.y); spielmin(T, 0.2); const b1 = bar(T); if (!T.Tf.zuletzt || !T.Tf.zuletzt.ok || b1.w - b0.w !== SOLL.lohn_fd_pf) f.push('Fahrdienst: ' + JSON.stringify(T.Tf.zuletzt) + ' +' + (b1.w - b0.w)); }
        T.auto = null; beleg = 'im Auto und als Fahrgast (Bus, Bahn, Taxi) kein Abnehmen; Fahrdienst mit T.auto: +' + (bar(T).w - b0.w) / 100 + ' DM'; }
      // aussteigen unterwegs (T.auto weg) → Fahrgast weg
      T.W.laufe(6 * 3600); let z2 = zelleMit(T, 'fahrdienst'); for (let i = 0; i < 12 && !z2; i++) { T.W.laufe(6 * 3600); z2 = zelleMit(T, 'fahrdienst'); }
      if (z2) { const A2 = nehme(T, z2); if (A2) { T.auto = { id: 'A1', farbe: 0, v: 0 }; an(T, A2.a.x, A2.a.y); spielmin(T, 0.2); T.auto = null; spielmin(T, 0.2); if (!T.Tf.zuletzt || T.Tf.zuletzt.grund !== 'ausgestiegen') f.push('aussteigen: ' + JSON.stringify(T.Tf.zuletzt)); } else f.push('Fall leer: zweiter Fahrdienst'); }
    }
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GT4 Fahndung der echten Polizei I: ab Stufe 2 kein Abnehmen, Stufe 1 geht ----------
{
  const f = [];
  const T = welt(); if (!T.Tf || !T.P) f.push('Fall leer');
  else {
    spielmin(T, 1); const z = T.Tf.klingelnde()[0]; an(T, z.x, z.y); const F = T.P.fahndung, s0 = F.stufe;
    F.stufe = 2; const a = T.Tf.abnehmen(); F.stufe = 1; const b = T.Tf.abnehmen(); F.stufe = s0;
    if (a.ok || a.grund !== 'fahndung') f.push('Stufe 2: ' + JSON.stringify(a)); if (!b.ok) f.push('Stufe 1: ' + JSON.stringify(b));
  }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'Stufe der Polizei I der Welt: 2 sperrt, 1 nicht');
}

// ---------- GT5 Gleichlauf (zwei gleiche Welten) und unberührt (ohne Handlung alle Töpfe wie in der Welt ohne Kern) ----------
{
  const f = []; let s1 = null;
  const lauf = o => { const T = welt(o); spielmin(T, 10); if (T.Tf && o.nehme) { const z = T.Tf.klingelnde()[0]; nehme(T, z); } spielmin(T, 5); return T; };
  const A = lauf({ nehme: true }), B = lauf({ nehme: true }); if (!A.Tf) f.push('Fall leer'); else { if (!A.Tf.auftrag) f.push('Fall leer: kein Auftrag'); s1 = A.W.pruefsumme(); if (s1 !== B.W.pruefsumme()) f.push('zwei gleiche Welten: ' + s1 + ' / ' + B.W.pruefsumme()); }
  const C = lauf({}), O = lauf({ ohneTelefon: true }); let ab = 0; for (const t of O.G.toepfe()) { const u = C.G.stand(t.id); if (!u || u.s !== t.s || u.w !== t.w) ab++; } if (ab) f.push(ab + ' Töpfe anders mit Telefon ohne Handlung');
  if (O.Tf) f.push('Welt ohne Kern hat ein Telefon');
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + s1 + '; ohne Handlung alle Töpfe wie ohne Kern');
}

// ---------- GT6 Kontrolle am Ziel (A12b, Entscheidung des Projektinhabers 29.11.): Abgabe unter Kontrolle → Polizei I meldet wie eine von einer Einheit gesehene Tat, Fahndung am Ziel ----------
// Soll: eine Meldung mit Quelle „polizei“ und Art auftrag_uebergabe, Fahndung ab Stufe 1 (Schwere 1 × 2 gesehen ≥ 1 Punkt), Ort der Fahndung am Ziel; ohne Kontrolle keine Meldung. Lohn bleibt.
{
  const f = []; let beleg = '';
  const lauf = mit => { const T = welt(); if (!T.Tf) return { T, A: null }; spielmin(T, 1); let z = null;
    for (let i = 0; i < 40 && !z; i++) { const ff = M.TF.fenster(T.W.uhr.t); z = T.Tf.klingelnde().find(q => M.TF.art_von(saat, q.id, ff) === 'kurier' && (M.TF.wurf(saat, 'tf-ko', q.id, ff) < 0.15) === mit) || null; if (!z) T.W.laufe(6 * 3600); }
    if (!z) return { T, A: null }; const b0 = bar(T), m0 = T.P.meldungen.length, A = nehme(T, z); if (!A) return { T, A: null };
    an(T, A.a.x, A.a.y); spielmin(T, 0.2); an(T, A.b.x, A.b.y); spielmin(T, 0.2); return { T, A, b0, M: T.P.meldungen.slice(m0) }; };
  { const { T, A, b0, M: L } = lauf(true); if (!A) f.push('Fall leer: kein Kurier mit Kontrolle'); else {
      const m = L.filter(q => q.art === 'auftrag_uebergabe'), Fa = T.P.fahndung;
      if (m.length !== 1 || m[0].quelle !== 'polizei') f.push('Meldungen ' + JSON.stringify(m));
      if (!(Fa.stufe >= 1) || !Fa.ort || Math.hypot(Fa.ort.x - A.b.x, Fa.ort.y - A.b.y) > 5) f.push('Fahndung ' + JSON.stringify({ stufe: Fa.stufe, ort: Fa.ort }) + ' statt am Ziel ' + A.b.x + ',' + A.b.y);
      if (!T.Tf.zuletzt || !T.Tf.zuletzt.ok || bar(T).w - b0.w !== SOLL.lohn_kurier_pf) f.push('Lohn unter Kontrolle ' + (bar(T).w - b0.w));
      // Lauf 19: die Tat liegt am Ziel (die Fahndung nimmt bei einer Einheit den Ort des Spielers – sie allein sah den Tatort nicht; Gegenprobe „GT6 Kontrolle am Ort der Zelle“ blieb grün)
      { const Ta = [...T.P.taten.values()].find(q => q.art === 'auftrag_uebergabe'); if (!Ta || Math.hypot(Ta.x - A.b.x, Ta.y - A.b.y) > 5) f.push('Tatort ' + (Ta ? Ta.x.toFixed(0) + ',' + Ta.y.toFixed(0) : '–') + ' statt am Ziel ' + A.b.x + ',' + A.b.y); }
      beleg = 'Kurier unter Kontrolle: Meldung ' + (m[0] ? m[0].quelle : '-') + ', Fahndung Stufe ' + Fa.stufe + ' am Ziel, Lohn ' + (bar(T).w - b0.w) / 100 + ' DM'; } }
  { const { T, A, M: L } = lauf(false); if (!A) f.push('Fall leer: kein Kurier ohne Kontrolle'); else { if (L.some(q => q.art === 'auftrag_uebergabe') || T.P.fahndung.stufe) f.push('ohne Kontrolle gemeldet: ' + JSON.stringify(L)); beleg += '; ohne Kontrolle keine Meldung'; } }
  pruef(PRUEF[5], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}
const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen des Telefons in gesamt.js (markierte Stelle AUSBAU-A, Paket A9)
const MU = [
  ['GT1 Telefon meldet sich nicht an', "W.melde_an('telefon', 'folgen', T.Tf); T.Tf.verbinde(W);", 'T.Tf.verbinde(W);'],
  ['GT1 ohne Aufstieg der Welt', 'T.Tf = new M.TF.Telefon({ geld: G, aufstieg: T.Au || null,', 'T.Tf = new M.TF.Telefon({ geld: G, aufstieg: null,'],
  // „Zellen ohne Polizei I“ ist keine Gegenprobe: telefon-daten.json trägt dieselbe Lage (gemessen Lauf 11, GT1 grün) – „Zelle ohne Telefon“ prüft der Kern selbst (T2)
  ['GT2 Festnahme nicht verbunden', 'festnahmen: () => (T.Q ? T.Q.z.festnahmen || 0 : 0),', 'festnahmen: () => 0,'],
  ['GT2 Gewahrsam nicht verbunden', '        gewahrsam: () => !!(T.Q && T.Q.gewahrsam), drin: () => !!(T.Q && T.Q.drin), fahndung: stufe, festnahmen:', '        gewahrsam: () => false, drin: () => !!(T.Q && T.Q.drin), fahndung: stufe, festnahmen:'],
  ['GT2 drinnen nicht verbunden', 'drin: () => !!(T.Q && T.Q.drin), fahndung: stufe, festnahmen:', 'drin: () => false, fahndung: stufe, festnahmen:'],
  ['GT4 Fahndung nicht verbunden', 'drin: () => !!(T.Q && T.Q.drin), fahndung: stufe, festnahmen:', 'drin: () => !!(T.Q && T.Q.drin), fahndung: () => 0, festnahmen:'],
  ['GT3 eigenes Auto nicht verbunden', 'auto: () => (T.auto ? { id: T.auto.id, v: Math.abs(T.auto.v || 0) } : null),', 'auto: () => null,'],
  ['GT3 Auto ohne Tempo', 'auto: () => (T.auto ? { id: T.auto.id, v: Math.abs(T.auto.v || 0) } : null),', 'auto: () => (T.auto ? { id: T.auto.id, v: 0 } : null),'],
  ['GT3 Fahrgast zählt nicht', 'unterwegs: () => !!((T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt)), saat: o.saat ?? 1,', 'unterwegs: () => false, saat: o.saat ?? 1,'],
  ['GT5 andere Saat', 'unterwegs: () => !!((T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt)), saat: o.saat ?? 1,', 'unterwegs: () => !!((T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || (T.TX && T.TX.fahrt)), saat: 99,'],
  // A12b (Lauf 15): Kontrolle am Ziel
  ['GT6 Kontrolle nicht an die Polizei', "if (!Ta.gemeldet) T.P.meldung(Ta, 'polizei', true, 'kontrolle'); } });", '} });'],
  ['GT6 Kontrolle als Zeuge statt Einheit', "if (!Ta.gemeldet) T.P.meldung(Ta, 'polizei', true, 'kontrolle'); } });", "if (!Ta.gemeldet) T.P.meldung(Ta, 'zeuge', true, 'kontrolle'); } });"],
  ['GT6 Kontrolle am Ort der Zelle', 'x: e.x, y: e.y, daten: {} }); if (!Ta.gemeldet)', 'x: 0, y: 0, daten: {} }); if (!Ta.gemeldet)']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'telefon-gesamt-mut-' + process.pid + '-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/telefon-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/telefon-gesamt-ausgangswert.txt'), 'Ausgangswert am Zusammenbau gesamt.js ohne Telefon (vor Paket A9):\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
