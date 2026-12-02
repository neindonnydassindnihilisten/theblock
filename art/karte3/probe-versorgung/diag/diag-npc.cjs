// THE BLOCK – Prüfung NPC I: Ereignisse, Wahrnehmung, Reaktionen, Zeugen (Gamedesign-Lauf 5, 25.11.2026, Auftrag 2026-11-25-2121-gamedesign; Bauzettel docs/plan/bauzettel-npc-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/npc-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-npc-mutationen.cjs.
// Sollwerte stehen in der Tabelle SOLL dieses Tests (F66); Sichtlinie, Blickfeld und Reichweiten rechnet der Test selbst nach (eigene Geometrie, nicht die des Kerns).
// Daten wie die Probe-Spieldatei (F58): Gehwegnetz genau so gerundet, wie tools/karte3/welt3.py es einbaut (D.k3f, über python), art/karte3/npc-daten.json, daten/belegung-sa.json, Viertel aus lage.json.
// Aufruf: node test/k3-npc.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = '/home/claude/theblock';
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')); const { Fuss } = require(path.join(ROOT, 'src/k3/fuss.js')); const { Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const A_ = process.argv, MUT = A_.includes('--mutation');
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const ND = lies('art/karte3/npc-daten.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json'), WD = lies('art/karte3/wirtschaft.json');
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/npc.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['N1 nur wer wahrnehmen kann', 'N2 Wände', 'N3 Reaktion je Typ', 'N4 Bewegung', 'N5 Rückkehr', 'N6 Zeugen', 'N7 Panik endet', 'N8 Auto', 'N9 Läufer unberührt', 'N10 Gleichlauf und Daten'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 und 5 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  arten: { ueberfall_laden: { hoeren: 25, sehen: 40, schwere: 3, klasse: 'verbrechen' }, schutzgeld_gefordert: { hoeren: 4, sehen: 12, schwere: 1, klasse: 'verbrechen' }, schutzgeld_abgeholt: { hoeren: 4, sehen: 12, schwere: 1, klasse: 'verbrechen' },
    geld_ueberfall_spieler: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' }, streit: { hoeren: 25, sehen: 30, schwere: 1, klasse: 'streit' }, gefahr: { hoeren: 150, sehen: 60, schwere: 3, klasse: 'gefahr' }, panik: { hoeren: 8, sehen: 20, schwere: 2, klasse: 'panik' } },
  blickfeld_grad: 100, rundum_m: 3, nacht: [21, 6], nacht_faktor: 0.6, wand_hoeren: 0.5, beschreibung_m: 25,
  angst_gesetz_flieh_melden_min: 0.70, angst_einmischen_max: 0.03, mutig_einmischen: [0.04, 0.12], angst_mehr_flucht: 1.5, streit_einmischen: [0.80, 0.95], streit_mind_sehende: 3,
  fliehen_v_min: 3.5, fliehen_v_alt_min: 2.0, blick_grad: 20, einmischen_nah_m: 6, umkehr_sprung_m: 0.2, dauer_max_s: 60, steht_max_s: 45,
  auto: { v_min: 4, test_v: 14, vorbei_m: 4, langsam_v: 2, nah_m: 2.5, hoeren_m: 12, seite_mehr_m: 0.3 }, dauer: { schauen: [2, 4], gaffen: [15, 40], fliehen: [8, 15], melden: [60, 60], einmischen: [20, 40], ausweichen: [3, 3] }, alt_angst: 15, gruppen_pp: 3, ziehungen: 5000, tuer_min_m: 10, tuer_anteil: [0.25, 0.55], panik_ab_schwere: 2, fuss_sha1: 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8'
};
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung NPC I (test/k3-npc.cjs) ===');
let N3; try { N3 = require(KERN); if (!N3.Npc) throw new Error('kein Npc im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/npc-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Gehwegnetz genau wie in der Spieldatei (welt3.py, D['k3f']) ----------
const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}','w'))"`, { cwd: ROOT });
const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8'));
const gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
// ---------- eigene Geometrie des Tests: Wände in einem 20-m-Gitter, Schnitt zweier Strecken ----------
const GIT = new Map(), Z = 20;
ND.waende.forEach((p, wi) => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length];
  for (let gx = Math.floor(Math.min(a[0], b[0]) / Z); gx <= Math.floor(Math.max(a[0], b[0]) / Z); gx++) for (let gy = Math.floor(Math.min(a[1], b[1]) / Z); gy <= Math.floor(Math.max(a[1], b[1]) / Z); gy++) {
    const k = gx + ',' + gy; (GIT.get(k) || GIT.set(k, []).get(k)).push([a[0], a[1], b[0], b[1]]); } } });
function schneidet(ax, ay, bx, by, c) {
  const rx = bx - ax, ry = by - ay, sx = c[2] - c[0], sy = c[3] - c[1], den = rx * sy - ry * sx; if (Math.abs(den) < 1e-12) return false;
  const t = ((c[0] - ax) * sy - (c[1] - ay) * sx) / den, u = ((c[0] - ax) * ry - (c[1] - ay) * rx) / den; return t > 1e-6 && t < 1 - 1e-6 && u >= 0 && u <= 1;
}
function frei(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 5) + 1, gesehen = new Set();
  for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const k = (Math.floor(x / Z) + dx) + ',' + (Math.floor(y / Z) + dy); if (gesehen.has(k)) continue; gesehen.add(k);
      for (const c of GIT.get(k) || []) if (schneidet(ax, ay, bx, by, c)) return false; } }
  return true;
}
const nacht = s => s >= SOLL.nacht[0] || s < SOLL.nacht[1];
// was der Test selbst für wahrnehmbar hält; „grenz“: zu nah an einer Grenze, um zu urteilen (1 cm, 0,5°)
function kann(art, q, ox, oy, stunde) {
  const A = SOLL.arten[art], d = Math.hypot(ox - q.x, oy - q.y), sw = A.sehen * (nacht(stunde) ? SOLL.nacht_faktor : 1);
  let w = Math.atan2(oy - q.y, ox - q.x) - q.a; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 180 / Math.PI;
  const f = frei(q.x, q.y, ox, oy), imFeld = d <= SOLL.rundum_m || w <= SOLL.blickfeld_grad, hw = A.hoeren * (f ? 1 : SOLL.wand_hoeren);
  const sah = d <= sw && imFeld && f, hoerte = d <= hw;
  const grenz = Math.abs(d - sw) < 0.01 || Math.abs(d - hw) < 0.01 || Math.abs(d - SOLL.rundum_m) < 0.01 || Math.abs(w - SOLL.blickfeld_grad) < 0.5;
  return { sah, hoerte, d, grenz };
}
// ---------- Welt mit Läufern um einen Punkt (Verkehr als Stub: keine Autos, Übergänge frei – wie im Probelauf des Kerns) ----------
const STELLEN = (() => { const O = n => LG.orte.find(o => o.n.startsWith(n)).p; return [['Markt', O('Markt')], ['Bahnhof', O('Bahnhof')], ['Meile', O('Meile')], ['Platte Ost', O('Endstelle')], ['Nordvorstadt', [1062, 642]]]; })();
const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
function welt(x, y, stunde, saat, mitNpc = true, o = {}) {
  const W = new K3.Welt({ saat }); W.uhr.stelle(stunde); W.spieler = { x, y, blick: 0 };
  const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: o.faktor ?? 1.5 });
  W.melde_an('fuss', 'leute', F);
  let n = null; const prot = [];
  if (mitNpc) { n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel, protokoll: (ev, ort, liste) => prot.push({ ev, ort, liste, vorher: liste.map(l => { const r = n.r.get(l.nr); return r ? r.schwere : 0; }), t: W.uhr.t, stunde: W.uhr.stunde, runde: W.runde, alle: F.leute.map(m => ({ nr: m.nr, q: F.lage(m) })) }) }); W.melde_an('npc', 'leute', n); n.verbinde(W); }
  const ev = []; W.ereignisse.hoere(e => ev.push(e));
  return { W, F, n, prot, ev };
}
const OFFEN = new Set(ND.offene_tueren);   // Häuser mit offenem Laden (npc-daten.json, aus haeuser.json)
const gehwegPunkt = (F, x, y, r, z) => { const c = F.gehwege.filter(g => Math.hypot(g.x - x, g.y - y) < r); const g = c[Math.floor(z() * c.length)]; return g ? [g.x, g.y] : [x, y]; };
const naechsterLaden = (x, y) => WD.laeden.filter(l => ND.laeden[l.id] && ND.laeden[l.id][2]).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];

// ---------- Langlauf: an jeder Stelle, tags und nachts, alle Arten von Ereignissen; je Runde Lage aller Läufer gemerkt ----------
const LL = { faelle: 0, fehlt_beim_kern: [], unmoeglich: [], grenz: 0, reak: {}, streit: [0, 0], zeugenFehler: [], beschrFehler: [], meldenFehler: [], ohneZeugen: [], panikDoppelt: 0, panikAusPanik: 0, nachher: 0,
  rang: [], tuer: [], tuerN: 0, panikKlein: 0, dauer: [], dauerN: 0, ortFehler: 0, fliehV: [0, 0], fliehWeg: [0, 0], gaffBlick: [0, 0], gaffSteht: [0, 0], misch: [0, 0], meldWeg: [0, 0], sprung: [], rueck: [], steht: 0, uebergangSteht: 0, startFaelle: 0 };
const LL_ARTEN = ['ueberfall_laden', 'streit', 'gefahr', 'geld_ueberfall_spieler', 'schutzgeld_gefordert', 'streit', 'ueberfall_laden', 'streit', 'schutzgeld_abgeholt', 'geld_ueberfall_spieler', 'streit', 'ueberfall_laden'];
for (const [name, [x, y]] of STELLEN) for (const stunde of [10, 17, 23]) {
  const T = welt(x, y, stunde, 3), { W, F, n } = T, z = new K3.Zufall(77 + stunde), vor = new Map(), vErst = new Map(), still = new Map(), beob = [], lauf = new Map(); let tEcht = 0;
  // Auswertung jedes Protokolls gleich nach der Runde, in der es entstand (Lage aller Läufer aus dem Moment der Wahrnehmung; Zeugen und Meldungen eine Runde später, F67: auch Panik und Folgen)
  const werte = P => {
        const A = SOLL.arten[P.ev.art]; if (!A) return; const ort = P.ort, seen = new Map(P.liste.map(l => [l.nr, l]));
        LL.faelle++;
      const L_ = P.ev.von === 'betriebe' && P.ev.daten && ND.laeden[P.ev.daten.laden], sollOrt = L_ ? [L_[0], L_[1]] : [P.ev.x, P.ev.y];   // Ort: Punkt vor der Ladentür (Bauzettel Annahme 7), sonst der Ort des Ereignisses
      if (Math.hypot(sollOrt[0] - ort[0], sollOrt[1] - ort[1]) > 0.01) LL.ortFehler++;
        for (const { nr: mn, q } of P.alle) {
        if (P.ev.art === 'panik' && P.ev.daten && P.ev.daten.nr === mn) continue;          // die fliehende Person selbst nimmt ihre Panik nicht wahr
          const kk = kann(P.ev.art, q, ort[0], ort[1], P.stunde); if (kk.grenz) { LL.grenz++; continue; }
          const l = seen.get(mn);
          if ((kk.sah || kk.hoerte) && !l) LL.fehlt_beim_kern.push([P.ev.art, mn, kk.d.toFixed(1), kk.sah, kk.hoerte]);
          if (l && (l.sah !== kk.sah || l.hoerte !== kk.hoerte)) LL.unmoeglich.push([P.ev.art, mn, kk.d.toFixed(1), 'Kern ' + l.sah + '/' + l.hoerte, 'Test ' + kk.sah + '/' + kk.hoerte]);
        }
        if (P.ev.art === 'streit') { const s = P.liste.filter(l => l.sah).length; if (s >= SOLL.streit_mind_sehende) { LL.streit[1]++; if (P.liste.some(l => l.reaktion === 'einmischen')) LL.streit[0]++; } }
        for (const l of P.liste) LL.reak[P.ev.art + ':' + l.reaktion] = (LL.reak[P.ev.art + ':' + l.reaktion] || 0) + 1;
      P.liste.forEach((l, i) => { if ((P.vorher[i] >= A.schwere) !== (l.reaktion === 'beschaeftigt')) LL.rang.push([P.ev.art, l.nr, P.vorher[i], l.reaktion]); });   // Rang: nur ein stärkeres Ereignis unterbricht
        // Zeugen (N6)
        const zl = n.zeugen.filter(q => q.ereignis === P.ev.nr);
        if (A.klasse === 'verbrechen') {
          const soll = new Set(P.liste.map(l => l.nr)), ist = new Set(zl.map(q => q.nr));
          if (soll.size !== ist.size || [...soll].some(v => !ist.has(v))) LL.zeugenFehler.push([P.ev.art, soll.size, ist.size]);
          for (const q of zl) { const l = P.liste.find(l => l.nr === q.nr); if (l && q.beschreibung !== (l.sah && l.d <= SOLL.beschreibung_m)) LL.beschrFehler.push([q.nr, l.sah, l.d]); }
          const melden = P.liste.filter(l => l.reaktion === 'melden').length, evM = T.ev.concat(W.ereignisse.neu).filter(e => e.art === 'zeuge_will_melden' && e.daten && e.daten.ereignis === P.ev.nr).length;
          if (melden !== evM && W.ereignisse.verworfen === 0) LL.meldenFehler.push([P.ev.art, melden, evM]);
        } else if (zl.length) LL.ohneZeugen.push([P.ev.art, zl.length]);
        // Bewegung (N4): je Reaktion eine Beobachtung über die nächsten Runden
        for (const l of P.liste) {
          const m = F.leute.find(q => q.nr === l.nr), a0 = P.alle.find(a => a.nr === l.nr); if (!m || !a0) continue; const d0 = Math.hypot(a0.q.x - ort[0], a0.q.y - ort[1]), a0e = m.e; let tt = 0, minD = d0, erledigt = false;
          beob.push(() => { if (erledigt) return; tt += 1 / 30; const mm = F.leute.find(q => q.nr === l.nr); if (!mm) { erledigt = true; return; } const q = F.lage(mm), d = Math.hypot(q.x - ort[0], q.y - ort[1]); minD = Math.min(minD, d);
            const r0 = n.r.get(l.nr), r = r0 && r0.ev === P.ev.nr ? r0 : null, kante = F.K[mm.e][2];          // nur die Reaktion auf dieses Ereignis (ein stärkeres kann sie ersetzt haben)
            if (l.reaktion === 'fliehen' && r && r.art === 'fliehen' && tt > 0.2 && tt < 3) { LL.fliehV[1]++; if (mm.v >= (n.profil(mm).alter === 'alt' ? SOLL.fliehen_v_alt_min : SOLL.fliehen_v_min)) LL.fliehV[0]++; }
            if ((l.reaktion === 'gaffen' || l.reaktion === 'schauen') && r && r.art === l.reaktion && tt > 0.2 && kante !== 'uebergang') {
              LL.gaffSteht[1]++; if (mm.v === 0) LL.gaffSteht[0]++;
              let w = Math.atan2(ort[1] - q.y, ort[0] - q.x) - q.a; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 180 / Math.PI; LL.gaffBlick[1]++; if (w <= SOLL.blick_grad || d < 1) LL.gaffBlick[0]++; else if (process.env.NPC_DEBUG) console.log('BLICK', l.nr, l.reaktion, w.toFixed(1), d.toFixed(2), JSON.stringify([ort, q, r.x, r.y, kante])); }
            if (Math.abs(tt - 4) < 1 / 60 && l.reaktion === 'fliehen') { LL.fliehWeg[1]++; if (d > d0) LL.fliehWeg[0]++; else if (process.env.NPC_DEBUG) console.log('FLIEH', P.ev.art, l.nr, d0.toFixed(1), d.toFixed(1), F.K[a0e][2], a0e, mm.e, l.d.toFixed(1)); }
            if (Math.abs(tt - 10) < 1 / 60 && l.reaktion === 'melden') { LL.meldWeg[1]++; if (d > d0) LL.meldWeg[0]++; else if (process.env.NPC_DEBUG) console.log('MELD', P.ev.art, l.nr, d0.toFixed(1), d.toFixed(1), JSON.stringify([ort, a0.q, F.K[a0e].slice(0,4), F.P[F.K[a0e][0]], F.P[F.K[a0e][1]], F.K[mm.e].slice(0,4), F.P[F.K[mm.e][0]], F.P[F.K[mm.e][1]]])); }
            if (tt >= 40 && l.reaktion === 'einmischen') { LL.misch[1]++; if (minD <= SOLL.einmischen_nah_m || minD < d0 - 5) LL.misch[0]++; erledigt = true; }
            if (tt > 45) erledigt = true; });
        }
  };
  let fertigP = 0;
  const runde = () => {
    W.schritt(); tEcht += 1 / 30;
    { const jetzt = new Set(F.leute.map(m => m.nr)); for (const [nr, a] of vor) if (!jetzt.has(nr)) { const k = F.K[a.e]; if (a.flieht && k[2] === 'tuer') { LL.tuerN++; const tp = F.P[k[0]]; if (!OFFEN.has(k[0]) || Math.hypot(tp[0] - a.flieht[0], tp[1] - a.flieht[1]) < SOLL.tuer_min_m) { LL.tuer.push([nr, k[0], OFFEN.has(k[0])]); console.log('DIAG verlauf', JSON.stringify(globalThis.__h)); console.log('DIAG tuer', nr, 'knoten', k[0], 'P', JSON.stringify(tp), 'offen', OFFEN.has(k[0]), 'ort', JSON.stringify(a.flieht), 'abst', Math.hypot(tp[0]-a.flieht[0], tp[1]-a.flieht[1]).toFixed(1), 'kante', JSON.stringify(k)); } } vor.delete(nr); } }
    // Dauer jeder Reaktion, die von selbst endet (nicht ersetzt, Läufer noch da), in echten Sekunden nach der eigenen Uhr des Tests
    const da = new Set(F.leute.map(m => m.nr));
    for (const [nr, r] of n.r) if (!lauf.has(r)) lauf.set(r, { nr, t0: tEcht });
    for (const [r, L0] of [...lauf]) { const jetzt = n.r.get(L0.nr); if (jetzt === r) continue; lauf.delete(r); if (jetzt || !da.has(L0.nr)) continue;
      const D = SOLL.dauer[r.art], d = tEcht - L0.t0; LL.dauerN++; if (!D || d < D[0] - 0.1 || d > D[1] + 0.1) LL.dauer.push([r.art, d.toFixed(2)]); }
    while (fertigP < T.prot.length && T.prot[fertigP].runde < W.runde) werte(T.prot[fertigP++]);
    for (const m of F.leute) {
      if (!vErst.has(m.nr)) { const r0 = n.r.get(m.nr); vErst.set(m.nr, r0 ? r0.v0 : m.v); }          // neu und im selben Schritt schon in einer Reaktion: das Tempo davor
      const q = F.lage(m), alt = vor.get(m.nr);
      if (alt && alt.e === m.e && alt.vor !== m.vor && m.s > 0.5 && m.s < F.K[m.e][3] - 0.5 && Math.hypot(q.x - alt.x, q.y - alt.y) > alt.v / 30 + SOLL.umkehr_sprung_m + 1e-6) LL.sprung.push([m.nr, Math.hypot(q.x - alt.x, q.y - alt.y).toFixed(2)]);
      const k = F.K[m.e]; if (k[2] === 'uebergang' && m.v === 0) LL.uebergangSteht++;
      const s0 = still.get(m.nr), rj = n.r.get(m.nr) || null;                                  // Stehen je Reaktion gezählt (eine neue Reaktion beginnt neu)
      if (alt && Math.hypot(q.x - alt.x, q.y - alt.y) < 1e-3 && s0 && s0.r === rj) { s0.t += 1 / 30; if (s0.t > SOLL.steht_max_s && k[2] !== 'uebergang') LL.steht++; } else still.set(m.nr, { t: 0, r: rj });
      const rr = n.r.get(m.nr); if (m.nr === 2) { globalThis.__h = globalThis.__h || []; const h = globalThis.__h, z = F.K[m.e][2] + ':' + m.e + (rr ? ':' + rr.art : '') + ':vor' + m.vor; if (h[h.length-1] !== z) { h.push(z); if (h.length > 40) h.shift(); } } vor.set(m.nr, { x: q.x, y: q.y, e: m.e, vor: m.vor, v: Math.max(m.v, alt ? alt.v : 0), flieht: rr && rr.art === 'fliehen' ? [rr.x, rr.y] : null });
    }
    for (const b of beob) b(W.uhr.t);
  };
  for (let i = 0; i < 16; i++) runde();                                                    // erste Füllung (Runde 15) – gleich danach das erste Ereignis (Spielstart, F67)
  for (let k = 0; k < LL_ARTEN.length; k++) {
    const art = LL_ARTEN[k], von = art === 'ueberfall_laden' || art.startsWith('schutzgeld') ? 'betriebe' : 'spieler';
    let ex, ey, daten = null;
    if (von === 'betriebe') { const L = naechsterLaden(x, y); ex = L.x; ey = L.y; daten = { laden: L.id }; W.spieler = { x: ND.laeden[L.id][0], y: ND.laeden[L.id][1], blick: 0 }; }
    else if (art === 'streit' && F.leute.length) { const m = F.leute[Math.floor(z.zahl() * F.leute.length)], q = F.lage(m); ex = q.x + 2; ey = q.y; W.spieler = { x: ex, y: ey, blick: 0 }; }   // Streit dort, wo Leute sind (neben einem Läufer)
    else { [ex, ey] = gehwegPunkt(F, x, y, 40, () => z.zahl()); W.spieler = { x: ex, y: ey, blick: 0 }; }
    const nr = W.ereignisse.melde(art, { x: ex, y: ey, reichweite: 40, dauer: 60, von, daten });
    runde();
    if (k === 0) LL.startFaelle++;
    for (let i = 0; i < 10 * 30; i++) runde();
  }
  // Panik (N7)
  const pan = T.ev.filter(e => e.art === 'panik'), ursp = new Map(T.ev.map(e => [e.nr, e])), jeNr = {};
  for (const e of pan) { const u = ursp.get(e.daten && e.daten.ursprung); if (u && u.art === 'panik') LL.panikAusPanik++; if (u && SOLL.arten[u.art] && SOLL.arten[u.art].schwere < SOLL.panik_ab_schwere) LL.panikKlein++; const k = e.daten.nr + ':' + e.daten.ursprung; jeNr[k] = (jeNr[k] || 0) + 1; }
  LL.panikDoppelt += Object.values(jeNr).filter(v => v > 1).length;
  // Rückkehr (N5) und Ruhe (N7): 60 s ohne neues Ereignis (vorher noch 25 s für die letzten Ketten)
  for (let i = 0; i < 25 * 30; i++) runde();
  const pr = T.prot.length;
  for (let i = 0; i < (SOLL.dauer_max_s + 5) * 30; i++) runde();
  LL.nachher += T.prot.slice(pr).filter(P => P.liste.some(l => l.reaktion !== 'ignorieren')).length;
  for (const m of F.leute) { const r = n.r.get(m.nr); if (r || (vErst.has(m.nr) && Math.abs(m.v - vErst.get(m.nr)) > 1e-9)) LL.rueck.push([name, stunde, m.nr, r && r.art, m.v.toFixed(2), (vErst.get(m.nr) || 0).toFixed(2)]); }
}
log('    Langlauf: ' + STELLEN.length + ' Stellen × 3 Uhrzeiten, ' + LL.faelle + ' Ereignisse ausgewertet (' + LL.grenz + ' Fälle auf einer Grenze übersprungen); Reaktionen: ' + JSON.stringify(LL.reak));

// ---------- N1 ----------
pruef('N1 nur wer wahrnehmen kann', LL.faelle > 50 && !LL.fehlt_beim_kern.length && !LL.unmoeglich.length && LL.startFaelle > 0,
  LL.faelle + ' Ereignisse, je Läufer nachgerechnet (Abstand, Blickfeld ±' + SOLL.blickfeld_grad + '°, Wand, Nacht): reagiert ohne wahrnehmen zu können ' + LL.unmoeglich.length + (LL.unmoeglich.length ? ' ' + JSON.stringify(LL.unmoeglich.slice(0, 3)) : '') +
  ', konnte wahrnehmen, fehlt beim Kern ' + LL.fehlt_beim_kern.length + (LL.fehlt_beim_kern.length ? ' ' + JSON.stringify(LL.fehlt_beim_kern.slice(0, 3)) : '') + '; davon gleich nach der ersten Füllung ' + LL.startFaelle + ' Stellen');

// ---------- N2 Wände: gebaute Fälle an echten Häusern ----------
{
  const T = welt(STELLEN[0][1][0], STELLEN[0][1][1], 12, 1), n = T.n; let f = [], faelle = 0;
  const gross = ND.waende.map(p => { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return [Math.abs(a) / 2, p]; }).filter(x => x[0] > 150 && x[0] < 900).slice(0, 400);
  for (const [, p] of gross) {
    let cx = 0, cy = 0; for (const q of p) { cx += q[0]; cy += q[1]; } cx /= p.length; cy /= p.length;
    // Punkt 2 m vor der Mitte der längsten Kante (außen), Gegenpunkt 2 m hinter der Mitte des Hauses auf der anderen Seite
    let best = null; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length], l = Math.hypot(v[0] - u[0], v[1] - u[1]); if (!best || l > best[0]) best = [l, u, v]; }
    const [l, u, v] = best, mx = (u[0] + v[0]) / 2, my = (u[1] + v[1]) / 2; let nx = -(v[1] - u[1]) / l, ny = (v[0] - u[0]) / l; if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
    const A = [mx + nx * 2, my + ny * 2], Bp = [cx - nx * (Math.hypot(mx - cx, my - cy) + 2), cy - ny * (Math.hypot(mx - cx, my - cy) + 2)], C = [mx + nx * 14, my + ny * 14];
    if (frei(A[0], A[1], Bp[0], Bp[1]) || !frei(A[0], A[1], C[0], C[1])) continue;     // nur Fälle, die der Test selbst eindeutig sieht
    const blick = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]), d = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); faelle++;
    for (const art of ['ueberfall_laden', 'streit']) {
      const w = n.nimmt_wahr({ x: A[0], y: A[1], a: blick }, Bp[0], Bp[1], art, 12), hSoll = d <= SOLL.arten[art].hoeren * SOLL.wand_hoeren;
      if (w.sah || w.hoerte !== hSoll) f.push([art, 'hinter Haus', d.toFixed(1), w]);
      const w2 = n.nimmt_wahr({ x: A[0], y: A[1], a: Math.atan2(ny, nx) }, C[0], C[1], art, 12); if (!w2.sah) f.push([art, 'freie Sicht 12 m', w2]);
      const w3 = n.nimmt_wahr({ x: A[0], y: A[1], a: Math.atan2(-ny, -nx) }, C[0], C[1], art, 12); if (w3.sah) f.push([art, 'hinter sich 12 m gesehen', w3]);
      for (const h of [5, 6, 20, 21, 23]) { const C2 = [mx + nx * 30, my + ny * 30]; if (!frei(A[0], A[1], C2[0], C2[1])) continue; const w4 = n.nimmt_wahr({ x: A[0], y: A[1], a: Math.atan2(ny, nx) }, C2[0], C2[1], art, h); if (w4.sah !== (28 <= SOLL.arten[art].sehen * (nacht(h) ? SOLL.nacht_faktor : 1))) f.push([art, 'um ' + h + ' Uhr', w4]); }
    }
    if (faelle >= 60) break;
  }
  pruef('N2 Wände', faelle >= 30 && !f.length, faelle + ' Häuser: hinter dem Haus nie gesehen, gehört nur bis zur halben Weite; freie Sicht 12 m gesehen, hinter sich nicht, nachts × ' + SOLL.nacht_faktor + (f.length ? ' · FEHLER ' + JSON.stringify(f.slice(0, 3)) : ''));
}

// ---------- N3 Reaktion je Typ ----------
{
  const T = welt(STELLEN[0][1][0], STELLEN[0][1][1], 12, 9), n = T.n, f = [];
  const anteil = (pr, art, w, N = 4000) => { const c = {}; for (let i = 0; i < N; i++) { const r = n.wahl(pr, art, w); c[r] = (c[r] || 0) + 1; } for (const k in c) c[k] /= N; return c; };
  const angst = anteil({ angst: 80, jaehzorn: 10, gesetz: 70, alter: 'mittel' }, 'ueberfall_laden', { sah: true, hoerte: true, d: 15 });
  const mutig = anteil({ angst: 20, jaehzorn: 70, gesetz: 50, alter: 'mittel' }, 'ueberfall_laden', { sah: true, hoerte: true, d: 15 });
  const alt = anteil({ angst: 20, jaehzorn: 70, gesetz: 50, alter: 'alt' }, 'streit', { sah: true, hoerte: true, d: 8 });
  const streit = anteil({ angst: 30, jaehzorn: 60, gesetz: 70, alter: 'mittel' }, 'streit', { sah: true, hoerte: true, d: 8 });
  const panik = anteil({ angst: 30, jaehzorn: 60, gesetz: 70, alter: 'mittel' }, 'panik', { sah: true, hoerte: true, d: 8 });
  if ((angst.fliehen || 0) + (angst.melden || 0) < SOLL.angst_gesetz_flieh_melden_min) f.push('ängstlich: fliehen+melden ' + JSON.stringify(angst));
  if ((angst.einmischen || 0) > SOLL.angst_einmischen_max) f.push('ängstlich mischt sich ein ' + angst.einmischen);
  if ((mutig.einmischen || 0) < SOLL.mutig_einmischen[0] || (mutig.einmischen || 0) > SOLL.mutig_einmischen[1]) f.push('mutig: einmischen ' + JSON.stringify(mutig));
  const gef = anteil({ angst: 20, jaehzorn: 90, gesetz: 90, alter: 'mittel' }, 'gefahr', { sah: true, hoerte: true, d: 10 }); if (gef.einmischen || gef.melden) f.push('Gefahr: einmischen/melden ' + JSON.stringify(gef));
  const nurH = anteil({ angst: 20, jaehzorn: 90, gesetz: 50, alter: 'mittel' }, 'streit', { sah: false, hoerte: true, d: 10 }); if (nurH.einmischen) f.push('Streit nur gehört: einmischen ' + nurH.einmischen);
  if (alt.einmischen) f.push('alt mischt sich ein ' + alt.einmischen);
  if (!((angst.fliehen || 0) >= SOLL.angst_mehr_flucht * (mutig.fliehen || 0))) f.push('Angst zählt nicht: fliehen ängstlich ' + angst.fliehen + ', mutig ' + mutig.fliehen);
  if (streit.melden || panik.melden || panik.einmischen) f.push('melden bei Streit/Panik ' + JSON.stringify([streit, panik]));
  // Messgröße Streit (Philpot 2019): eigener Langlauf, je Stelle, Uhrzeit und Saat 30 Streits neben einem Läufer, 45 s auseinander
  const SL = [0, 0, 0];
  for (const [, [x, y]] of STELLEN) for (const stunde of [10, 17, 23]) for (const saat of [11, 12, 13, 14]) {
    const U = welt(x, y, stunde, saat), z = new K3.Zufall(5 + stunde); for (let i = 0; i < 16; i++) U.W.schritt();
    for (let j = 0; j < 30; j++) { const m = U.F.leute[Math.floor(z.zahl() * U.F.leute.length)]; if (!m) break; const q = U.F.lage(m); U.W.spieler = { x: q.x + 2, y: q.y, blick: 0 };
      U.W.ereignisse.melde('streit', { x: q.x + 2, y: q.y, reichweite: 30, dauer: 60, von: 'spieler' }); U.W.laufe_echt(45); }
    for (const P of U.prot) if (P.ev.art === 'streit') { const s = P.liste.filter(l => l.sah).length; if (s >= SOLL.streit_mind_sehende) { SL[1]++; SL[2] += s; if (P.liste.some(l => l.reaktion === 'einmischen')) SL[0]++; } }
  }
  LL.streit = SL;
  const sq = LL.streit[1] ? LL.streit[0] / LL.streit[1] : 0;
  if (LL.streit[1] < 200 || sq < SOLL.streit_einmischen[0] || sq > SOLL.streit_einmischen[1]) f.push('Streit mit ≥ ' + SOLL.streit_mind_sehende + ' Sehenden: mindestens einer mischt sich ein in ' + (100 * sq).toFixed(0) + ' % von ' + LL.streit[1]);
  const r = o => Object.entries(o).map(([k, v]) => k + ' ' + Math.round(100 * v)).join(', ');
  pruef('N3 Reaktion je Typ', !f.length, 'ängstlich/gesetzestreu beim Überfall: ' + r(angst) + ' · jähzornig/mutig: ' + r(mutig) + ' · alt beim Streit: ' + r(alt) + ' · Streit (Langlauf, ≥ ' + SOLL.streit_mind_sehende + ' Sehende): mindestens einer mischt sich ein in ' + (100 * sq).toFixed(0) + ' % von ' + LL.streit[1] + ', im Mittel ' + (SL[2] / Math.max(1, SL[1])).toFixed(1) + ' Sehende (Philpot 2019: 91 %)' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}
// ---------- N4b Flucht durch eine Tür: gebaute Fälle an echten Türen (40 % in eine offene Tür, nie in eine verschlossene oder nahe am Ort) ----------
{
  const T = welt(STELLEN[0][1][0], STELLEN[0][1][1], 12, 6, true, { faktor: 0.0001 }), { W, F, n } = T; for (let i = 0; i < 16; i++) W.schritt();
  const tueren = F.K.map((e, i) => [e, i]).filter(([e]) => e[2] === 'tuer'), erg2 = { offen: [0, 0], zu: [0, 0], nah: [0, 0] };
  const versuch = (e, nah) => {
    const k = e[1], kanten = F.nb[k].filter(i => F.K[i][2] === 'gehweg' && F.K[i][3] > 6); if (!kanten.length) return null; const i = kanten[0], K = F.K[i];
    F.leute.length = 0; n.r.clear(); W.spieler = { x: F.P[k][0], y: F.P[k][1], blick: 0 }; let weg = null; F.o.abgang = (mm, grund) => { if (mm === m) weg = grund; };
    const m = F.neu(i, K[3] - 3, K[1] === k); m.v = 1.3; W.schritt(); const q = F.lage(m), P0 = F.P[k];
    const d = Math.hypot(q.x - P0[0], q.y - P0[1]) || 1, ort = nah ? [F.P[e[0]][0] + 1, F.P[e[0]][1]] : [q.x + (q.x - P0[0]) / d * 12, q.y + (q.y - P0[1]) / d * 12];
    n.starte(m, 'fliehen', 3, ort, 0); for (let t = 0; t < 90; t++) W.schritt(); return weg === 'haus';
  };
  for (const [e] of tueren) { const art = OFFEN.has(e[0]) ? 'offen' : 'zu'; if (erg2[art][1] >= 150) continue; const r = versuch(e, false); if (r === null) continue; erg2[art][1]++; if (r) erg2[art][0]++;
    if (art === 'offen' && erg2.nah[1] < 60) { const r2 = versuch(e, true); if (r2 !== null) { erg2.nah[1]++; if (r2) erg2.nah[0]++; } } if (erg2.offen[1] >= 150 && erg2.zu[1] >= 150) break; }
  LL.tuerFaelle = erg2;
}
// ---------- N4, N5 ----------
const q_ = a => a[1] ? (100 * a[0] / a[1]).toFixed(0) + ' % von ' + a[1] : '0 Fälle';
const TF = LL.tuerFaelle, tq = TF.offen[1] ? TF.offen[0] / TF.offen[1] : 0;
pruef('N4 Bewegung', !LL.tuer.length && TF.offen[1] >= 100 && tq >= SOLL.tuer_anteil[0] && tq <= SOLL.tuer_anteil[1] && !TF.zu[0] && !TF.nah[0] && LL.fliehV[1] && LL.fliehV[0] === LL.fliehV[1] && LL.fliehWeg[1] && LL.fliehWeg[0] / LL.fliehWeg[1] >= 0.8 && LL.gaffSteht[1] && LL.gaffSteht[0] === LL.gaffSteht[1] && LL.gaffBlick[0] === LL.gaffBlick[1] && LL.meldWeg[1] && LL.meldWeg[0] / LL.meldWeg[1] >= 0.8 && LL.misch[1] && LL.misch[0] / LL.misch[1] >= 0.7 && !LL.sprung.length,
  'fliehen schnell genug ' + q_(LL.fliehV) + ', weiter weg nach 4 s ' + q_(LL.fliehWeg) + ' · gaffen/schauen steht ' + q_(LL.gaffSteht) + ', Blick zum Ort ' + q_(LL.gaffBlick) + ' · Polizei rufen weiter weg nach 10 s ' + q_(LL.meldWeg) + ' · einmischen kommt heran ' + q_(LL.misch) + ' · Flucht an einer offenen Tür (Laden) hinein ' + (100 * tq).toFixed(0) + ' % von ' + TF.offen[1] + ', an einer verschlossenen ' + TF.zu[0] + ' von ' + TF.zu[1] + ', am Ort selbst ' + TF.nah[0] + ' von ' + TF.nah[1] + ' · im Langlauf durch eine Tür geflohen ' + LL.tuerN + ', davon in ein Haus ohne offenen Laden oder näher als ' + SOLL.tuer_min_m + ' m am Ort ' + LL.tuer.length + ' · Sprünge beim Umdrehen ' + LL.sprung.length + (LL.sprung.length ? ' ' + JSON.stringify(LL.sprung.slice(0, 3)) : ''));
pruef('N5 Rückkehr', !LL.rueck.length && !LL.steht && !LL.dauer.length && LL.dauerN > 100, SOLL.dauer_max_s + ' s nach dem letzten Ereignis noch in einer Reaktion oder mit fremdem Tempo: ' + LL.rueck.length + (LL.rueck.length ? ' ' + JSON.stringify(LL.rueck.slice(0, 3)) : '') + ' · länger als ' + SOLL.steht_max_s + ' s gestanden: ' + LL.steht + ' · Dauer je Reaktion wie im Bauzettel (' + LL.dauerN + ' von selbst beendet): Abweichungen ' + LL.dauer.length + (LL.dauer.length ? ' ' + JSON.stringify(LL.dauer.slice(0, 4)) : ''));
pruef('N6 Zeugen', !LL.ortFehler && !LL.zeugenFehler.length && !LL.beschrFehler.length && !LL.meldenFehler.length && !LL.ohneZeugen.length && Object.keys(LL.reak).some(k => k.endsWith(':melden')),
  'Ort der Ladenereignisse vor der Tür: Fehler ' + LL.ortFehler + ' · Zeugenliste = Wahrnehmende: Abweichungen ' + LL.zeugenFehler.length + (LL.zeugenFehler.length ? ' ' + JSON.stringify(LL.zeugenFehler.slice(0, 3)) : '') + ' · Beschreibung nur gesehen und ≤ ' + SOLL.beschreibung_m + ' m: Fehler ' + LL.beschrFehler.length + ' · „zeuge_will_melden“ je „Polizei rufen“: Fehler ' + LL.meldenFehler.length + (LL.meldenFehler.length ? ' ' + JSON.stringify(LL.meldenFehler.slice(0, 3)) : '') + ' · Zeugen bei Streit/Gefahr/Panik ' + LL.ohneZeugen.length);
pruef('N7 Panik endet', !LL.panikKlein && !LL.panikDoppelt && !LL.panikAusPanik && !LL.nachher && !LL.rang.length && Object.keys(LL.reak).some(k => k.endsWith(':beschaeftigt')) && Object.keys(LL.reak).some(k => k.startsWith('panik:')),
  'Panik aus Ereignissen unter Schwere ' + SOLL.panik_ab_schwere + ': ' + LL.panikKlein + ' · Panik doppelt je Fliehendem ' + LL.panikDoppelt + ', aus Panik ' + LL.panikAusPanik + ', Reaktionen in den letzten ' + SOLL.dauer_max_s + ' s ohne Ereignis ' + LL.nachher + ' · Rang (nur ein stärkeres Ereignis unterbricht): Fehler ' + LL.rang.length + (LL.rang.length ? ' ' + JSON.stringify(LL.rang.slice(0, 3)) : ''));

// ---------- N8 Auto ----------
{
  const f = [], [x0, y0] = STELLEN[4][1];
  // ein Läufer mitten auf einem langen Gehweg; das Auto des Spielers fährt auf einer Geraden (von vorn, von hinten, weg), springt oder steht; gaffer: er gafft gerade (Reaktion der Schwere 3)
  function fall({ v = SOLL.auto.test_v, versatz = 0.5, imAuto = true, von = 'vorn', start = 40, sprung = 0, gaffer = false, dauer = 6 }) {
    const T = welt(x0, y0, 12, 4, true, { faktor: 0.0001 }), { W, F, n } = T;
    for (let i = 0; i < 16; i++) W.schritt();
    F.leute.length = 0; const g = F.gehwege.filter(g => g.l > 60 && F.K[g.i][2] === 'gehweg').sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0))[0];
    const m = F.neu(g.i, F.K[g.i][3] / 2, true); m.v = 1.3; const q0 = F.lage(m);
    if (gaffer) { n.starte(m, 'gaffen', 3, [q0.x + 20, q0.y], 99); n.r.get(m.nr).dauer = 99; }
    const ux = Math.cos(q0.a), uy = Math.sin(q0.a), s0 = von === 'vorn' ? start : von === 'hinten' ? -start : 0, dir = von === 'vorn' ? -1 : 1;
    let px = q0.x + ux * s0 - uy * versatz, py = q0.y + uy * s0 + ux * versatz; const p0 = [px, py], dx = ux * dir, dy = uy * dir;
    const quer = q => Math.abs((q.x - p0[0]) * dy - (q.y - p0[1]) * dx);
    W.spieler = { x: px, y: py, blick: Math.atan2(dy, dx), auto: imAuto }; let reag = null, minD = 1e9, querMin = null;
    for (let i = 0; i < dauer * 30; i++) {
      if (sprung && i === 30) { px = q0.x + ux * sprung; py = q0.y + uy * sprung; } else if (!sprung || i > 30) { px += dx * v / 30; py += dy * v / 30; }
      W.spieler.x = px; W.spieler.y = py; W.schritt();
      const q = F.lage(m), d = Math.hypot(q.x - px, q.y - py); if (d < minD) { minD = d; querMin = quer(q); }
      const r = n.r.get(m.nr); if (r && r.art !== 'gaffen' && reag === null) reag = { d, art: r.art, quer: quer(q) };
    }
    return { reag, minD, querMin };
  }
  const T_ = { vorn: fall({}), vorbei: fall({ versatz: SOLL.auto.vorbei_m }), langsam: fall({ v: SOLL.auto.langsam_v }), fuss: fall({ imAuto: false }), hinten: fall({ von: 'hinten' }),
    weg: fall({ von: 'weg' }), sprung: fall({ v: 0, sprung: 12, dauer: 3 }), kurz: fall({ v: 0, start: 12, sprung: 9, dauer: 3 }), gaffer: fall({ gaffer: true }) };
  const a = T_.vorn;
  if (!a.reag || a.reag.d < SOLL.auto.nah_m || a.reag.art !== 'ausweichen' || !(a.querMin >= a.reag.quer + SOLL.auto.seite_mehr_m)) f.push('auf ihn zu: ' + JSON.stringify(a));
  for (const k of ['vorbei', 'langsam', 'fuss', 'weg', 'sprung', 'kurz']) if (T_[k].reag) f.push(k + ': ' + JSON.stringify(T_[k]));
  if (!T_.hinten.reag || T_.hinten.reag.d > SOLL.auto.hoeren_m + 0.5) f.push('von hinten (nur hören): ' + JSON.stringify(T_.hinten));
  if (!T_.gaffer.reag || T_.gaffer.reag.d < SOLL.auto.nah_m) f.push('Gaffer: ' + JSON.stringify(T_.gaffer));
  pruef('N8 Auto', !f.length, SOLL.auto.test_v * 3.6 + ' km/h auf ihn zu: weicht bei ' + (a.reag ? a.reag.d.toFixed(1) + ' m aus (' + a.reag.art + ', seitlich ' + a.reag.quer.toFixed(2) + ' → ' + (a.querMin || 0).toFixed(2) + ' m von der Bahn)' : '–') +
    ' · von hinten (nur gehört): bei ' + (T_.hinten.reag ? T_.hinten.reag.d.toFixed(1) + ' m' : '–') + ' · Gaffer weicht aus: ' + (T_.gaffer.reag ? 'ja' : 'nein') + ' · vorbei in ' + SOLL.auto.vorbei_m + ' m, ' + SOLL.auto.langsam_v + ' m/s, zu Fuß, wegfahrend, Sprung 28 m, Sprung 3 m (12 → 9 m vor ihm): ' +
    ['vorbei', 'langsam', 'fuss', 'weg', 'sprung', 'kurz'].map(k => T_[k].reag ? 'reagiert' : 'nichts').join(', ') + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}
// ---------- N9 Läufer unberührt ----------
{
  const [x, y] = STELLEN[1][1], A = welt(x, y, 17, 5, true), B = welt(x, y, 17, 5, false);
  for (let i = 0; i < 120 * 30; i++) { A.W.schritt(); B.W.schritt(); }
  const la = A.F.leute.map(m => { const q = Fuss.prototype.lage.call(A.F, m); return [m.nr, q.x.toFixed(4), q.y.toFixed(4), m.v]; }), lb = B.F.leute.map(m => { const q = B.F.lage(m); return [m.nr, q.x.toFixed(4), q.y.toFixed(4), m.v]; });
  const gleich = JSON.stringify(la) === JSON.stringify(lb) && la.length > 5;
  const unv = require('crypto').createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'src/k3/fuss.js'))).digest('hex') === SOLL.fuss_sha1;   // Stand von claude/karte3 (geprüft 25.11., Lauf 5) – hängt nicht daran, ob der Zweig im Klon liegt (zweiter Prüfer 5.7)
  pruef('N9 Läufer unberührt', gleich && unv && !LL.uebergangSteht, '120 s ohne Ereignis: ' + la.length + ' Läufer mit Kern = ohne: ' + gleich + '; src/k3/fuss.js unverändert: ' + unv + '; auf einem Übergang stillgestanden (Langlauf): ' + LL.uebergangSteht);
}
// ---------- N10 Gleichlauf und Daten ----------
{
  const f = [];
  const p1 = N3.probelauf(K3, N3, Fuss, Blase, K3FD, ND, BEL, LG.viertel, WD), p2 = N3.probelauf(K3, N3, Fuss, Blase, K3FD, ND, BEL, LG.viertel, WD);
  if (p1.summe !== p2.summe || !(p1.reaktionen > 5)) f.push('Probelauf ' + JSON.stringify([p1, p2]));
  if (!f.length && !MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/npc-probelauf.json'), JSON.stringify({ summe: p1.summe, reaktionen: p1.reaktionen, zeugen: p1.zeugen, stand: 'test/k3-npc.cjs' }) + '\n');
  const T = welt(0, 0, 12, 1), n = T.n; let maxpp = 0;
  for (const [geg, wt, fe] of [['Wohnen arm', true, 5], ['Vergnügen', false, 11], ['Einkauf', true, 6], ['Industrie', true, 3]]) {
    const z = BEL.gegenden[geg][wt ? 'werktag' : 'wochenende'][fe].slice(6), sum = z.reduce((a, b) => a + b, 0), c = {};
    for (let i = 0; i < SOLL.ziehungen; i++) { const g = n.ziehe_gruppe(geg, wt, fe, i); c[g] = (c[g] || 0) + 1; }
    BEL.gruppen.forEach((g, i) => { const pp = Math.abs(100 * (c[g] || 0) / SOLL.ziehungen - 100 * z[i] / sum); maxpp = Math.max(maxpp, pp); if (pp > SOLL.gruppen_pp) f.push(geg + ' ' + g + ' ' + pp.toFixed(1) + ' pp'); });
  }
  // Alter: alt = Angst + 15 (außer Parkleute, die schon die Werte der Alten haben); Mittel über viele gedachte Läufer an einem Gehweg
  const Fd = T.F, g0 = Fd.gehwege[0], mw = (gg, grp, alter) => { const N2 = new N3.Npc(Fd, { daten: ND, beleg: BEL, gegend: () => gg, wuerfel: K3.wuerfel }); N2.welt = T.W; N2.saat = 1; let s = 0, k = 0;
    for (let i = 1; i <= 6000; i++) { const p = N2.profil({ nr: 100000 + i, e: g0.i, vor: true, s: 1, seite: 0.5 }); if (p.gruppe === grp && p.alter === alter && !p.frau) { s += p.angst; k++; } } return k ? s / k : NaN; };
  const dN = mw('Wohnen normal', 'Normale', 'alt') - mw('Wohnen normal', 'Normale', 'mittel'), pk = mw('Park', 'Parkleute', 'alt');
  if (!(Math.abs(dN - SOLL.alt_angst) <= 3)) f.push('alt: Angst +' + dN.toFixed(1) + ' statt +' + SOLL.alt_angst);
  if (!(Math.abs(pk - 40) <= 3)) f.push('Parkleute (Mann): Angst ' + pk.toFixed(1) + ' statt 40 (OLD_GUY)');
  const tmp = path.join(os.tmpdir(), 'npc-daten-frisch.json'); cp.execSync('python3 tools/karte3/npc_daten.py ' + tmp, { cwd: ROOT, stdio: 'ignore' });
  if (fs.readFileSync(tmp, 'utf8') !== fs.readFileSync(path.join(ROOT, 'art/karte3/npc-daten.json'), 'utf8')) f.push('npc-daten.json nicht frisch');
  pruef('N10 Gleichlauf und Daten', !f.length, 'Probelauf zweimal: ' + p1.summe + ' = ' + p2.summe + ' (' + p1.reaktionen + ' Reaktionen, ' + p1.zeugen + ' Zeugen) · Gruppen je Gegend wie die Belegung, größte Abweichung ' + maxpp.toFixed(1) + ' pp · alt: Angst +' + dN.toFixed(1) + ', Parkleute (Mann) ' + pk.toFixed(1) + ' · npc-daten.json frisch' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-npc-mutationen.cjs'))) {
  const MU = require('./k3-npc-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npc-mut-'));
  log('Gegenproben (Mutationen, test/k3-npc-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    // ein Kern, der nicht lädt („Kern fehlt“), ist keine erkannte Mutation (F41; so in Lauf 5 zuerst geschehen: 24 Gegenproben „rot“, weil der Kern in der Kopie nicht lud)
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rot = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && (!m || +m[1] < +m[2]), (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + rot + ')' : out.split('\n').filter(Boolean).slice(-1)[0])]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));   // höchstens 2 gleichzeitig (Übergabe, Regel 1)
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length; const ok = rot === MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/npc-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
    process.exit(ok && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
